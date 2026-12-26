import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

let runtime,db;
const origin='https://madar.test';
before(async()=>{
  await mkdir('.wrangler/tests',{recursive:true});
  await build({entryPoints:['src/worker.js'],outfile:'.wrangler/tests/worker.mjs',bundle:true,format:'esm',platform:'browser',target:'es2022'});
  runtime=new Miniflare(convertV4MiniflareOptions({modules:true,scriptPath:'.wrangler/tests/worker.mjs',compatibilityDate:'2026-05-01',d1Databases:{DB:'madar'},bindings:{ADMIN_PASSWORD:'local-test-password-123',ADMIN_USER:'admin'},serviceBindings:{ASSETS:async()=>new Response('asset',{status:404})}}));
  db=await runtime.getD1Database('DB');
  const migration=await readFile('migrations/0001_initial.sql','utf8');
  // D1 exec expects one statement per line.
  const sql=migration.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean);
  for(const statement of sql) await db.prepare(statement).run();
});
after(async()=>{await runtime?.dispose();});
const get=(path,options={})=>runtime.dispatchFetch(origin+path,options);
const post=async(path,body,cookie='',extra={})=>{
  const request=new Request(origin+path,{method:'POST',headers:{Origin:origin,...(cookie ? {Cookie:cookie} : {}),...extra},body:body instanceof FormData ? body : new URLSearchParams(body)});
  return get(path,{method:'POST',headers:request.headers,body:await request.arrayBuffer(),redirect:'manual'});
};
let cookie,csrf,revision;

test('Worker serves both languages and blocks private paths',async()=>{
  for(const path of ['/','/index.php?lang=en','/index.php?page=services']) assert.equal((await get(path)).status,200);
  assert.equal((await get('/data/admin.json')).status,404);
  assert.equal((await get('/includes/bootstrap.php')).status,404);
  assert.equal((await get('/admin/')).status,200);
});
test('contact validates input, persists inquiries, and enforces rate limiting',async()=>{
  const body={name:'Test',email:'test@example.com',message:'Hello',ts:String(Math.floor(Date.now()/1000)-10)};
  assert.equal((await post('/index.php?page=contact',{...body,email:'invalid'})).status,422);
  const sent=await post('/index.php?page=contact',body);
  assert.equal(sent.status,303);
  assert.match(sent.headers.get('Location'),/sent=1/);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM messages').first()).n,1);
  for(let i=0;i<4;i++) await post('/index.php?page=contact',body);
  assert.equal((await post('/index.php?page=contact',body)).status,422);
});
test('admin rejects cross-origin login and creates an authenticated session',async()=>{
  assert.equal((await post('/admin/',{action:'login',user:'admin',pass:'local-test-password-123'},'',{Origin:'https://other.test'})).status,403);
  const response=await post('/admin/',{action:'login',user:'admin',pass:'local-test-password-123'});
  assert.equal(response.status,303);
  cookie=response.headers.get('Set-Cookie').split(';')[0];
  assert.match(response.headers.get('Set-Cookie'),/HttpOnly/);
  const html=await (await get('/admin/',{headers:{Cookie:cookie}})).text();
  csrf=html.match(/name="csrf" value="([^"]+)"/)[1];
  revision=html.match(/name="revision" value="([^"]+)"/)[1];
});
test('admin persists edits, creates backups, rejects stale edits and invalid CSRF',async()=>{
  const seed=JSON.parse(await readFile('data/content.json','utf8'));
  seed.site.name.en='Updated Madar';
  const body={action:'save_section',section:'site',csrf,revision,payload:JSON.stringify({site:seed.site})};
  assert.equal((await post('/admin/',{...body,csrf:'invalid'},cookie)).status,403);
  assert.equal((await post('/admin/',body,cookie)).status,303);
  assert.match(await (await get('/?lang=en')).text(),/Updated Madar/);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM backups').first()).n,1);
  assert.equal((await post('/admin/',body,cookie)).status,400);
  const backup=await db.prepare('SELECT id FROM backups LIMIT 1').first();
  assert.equal((await post('/admin/',{action:'restore',csrf,revision:'1',file:backup.id},cookie)).status,303);
  assert.ok(!(await (await get('/?lang=en')).text()).includes('Updated Madar'));
});
test('admin uploads and serves media, including ranges, without exposing storage',async()=>{
  const form=new FormData();form.set('action','upload_image');form.set('csrf',csrf);
  const image=await readFile('assets/img/vision2030.png');
  form.set('image',new File([image],'image.png',{type:'image/png'}));
  assert.equal((await post('/admin/',form,cookie)).status,303);
  const file=await db.prepare('SELECT path FROM media LIMIT 1').first();
  const response=await get('/'+file.path);
  assert.equal(response.status,200);assert.equal(response.headers.get('Content-Type'),'image/png');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),image);
  const range=await get('/'+file.path,{headers:{Range:'bytes=1-7'}});
  assert.equal(range.status,206);assert.deepEqual(Buffer.from(await range.arrayBuffer()),image.subarray(1,8));
  assert.equal((await get('/'+file.path,{headers:{Range:'bytes=9999999-'}})).status,416);
});
test('CSV export is authenticated and logout revokes the session',async()=>{
  assert.match((await get('/admin/?export=1',{headers:{Cookie:cookie}})).headers.get('Content-Type'),/text\/csv/);
  assert.equal((await post('/admin/',{action:'logout',csrf},cookie)).status,303);
  const response=await get('/admin/',{headers:{Cookie:cookie}});
  assert.match(await response.text(),/name="action" value="login"/);
});

test('missing media tables reproduce the admin failure and schema repair preserves content',async()=>{
  // This is the disposable in-memory test database, never the production D1.
  const before=await db.prepare("SELECT body FROM documents WHERE id='content'").first();
  const inquiries=await db.prepare('SELECT COUNT(*) AS n FROM messages').first();
  await db.prepare('DROP TABLE media_chunks').run();
  await db.prepare('DROP TABLE media').run();
  const loginResponse=await post('/admin/',{action:'login',user:'admin',pass:'local-test-password-123'});
  const authenticatedCookie=loginResponse.headers.get('Set-Cookie').split(';')[0];
  assert.equal((await get('/admin/',{headers:{Cookie:authenticatedCookie}})).status,503);
  const migration=await readFile('migrations/0001_initial.sql','utf8');
  const statements=migration.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(s=>/^CREATE TABLE IF NOT EXISTS media(?:_chunks)? \(/.test(s));
  assert.equal(statements.length,2);
  for(const statement of statements) await db.prepare(statement).run();
  assert.equal((await get('/admin/',{headers:{Cookie:authenticatedCookie}})).status,200);
  assert.equal((await db.prepare("SELECT body FROM documents WHERE id='content'").first()).body,before.body);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM messages').first()).n,inquiries.n);
});
