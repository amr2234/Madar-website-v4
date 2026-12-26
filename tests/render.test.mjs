import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile,readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import content from '../data/content.json' with {type:'json'};
import hashes from './fixtures/design-hashes.json' with {type:'json'};
import assets from '../src/generated/assets.json' with {type:'json'};
import { renderPage } from '../src/render/pages.js';
import { escape } from '../src/render/context.js';
import { renderAdmin } from '../src/admin/views.js';
import { validateContent,sanitizeLike } from '../src/admin/schema.js';

test('original design styles and browser scripts remain byte-for-byte identical',async()=>{
  for(const [path,hash] of Object.entries(hashes)) {
    assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'),hash,path);
    assert.equal(createHash('sha256').update(await readFile('dist/'+path)).digest('hex'),hash,'built '+path);
  }
});

for(const language of ['ar','en']) {
  for(const page of ['home','about','services','sectors','projects','news','contact',...content.services.map(s=>'service&s='+s.slug)]) {
    test(`${language} ${page} renders the current content, layout, and valid assets`,()=>{
      const {html,status}=renderPage(content,new URL(`https://madar.test/index.php?page=${page}&lang=${language}`));
      assert.equal(status,200);
      assert.ok(html.startsWith(`<!doctype html><html lang="${language}" dir="${language==='ar' ? 'rtl' : 'ltr'}">`));
      assert.match(html,/<header class="header" id="top">/);
      assert.match(html,/<footer class="footer">/);
      assert.match(html,/<link rel="stylesheet" href="assets\/css\/style.css">/);
      assert.ok(!html.includes('undefined') && !html.includes('[object Object]'));
      for(const [,source] of html.matchAll(/(?:src|poster)="([^"#]+)"/g)) if(!source.startsWith('http')) assert.ok(assets.includes(source),source);
      if(page.startsWith('service&')) {
        const service=content.services.find(s=>page.endsWith(s.slug));
        assert.ok(html.includes(escape(service.name[language])));
        assert.ok(html.includes('&amp;s='+service.slug));
      }
    });
  }
}

test('homepage section order matches the PHP template',()=>{
  const html=renderPage(content,new URL('https://madar.test')).html;
  const sections=['hero hero-video','clients-strip','intro','stats-band','sec sec-gray" id="services','sec" id="products','sec testi-sec','sec partners-sec','sec sec-gray" id="approach','cta-band','sec sec-gray" id="projects','sec" id="news','contact-sec'];
  let position=-1;
  for(const section of sections) {const index=html.indexOf('<section class="'+section);assert.ok(index>position,section);position=index;}
});
test('invalid routes preserve the current 404 fallback',()=>{
  assert.equal(renderPage(content,new URL('https://madar.test/?page=invalid')).status,404);
  assert.equal(renderPage(content,new URL('https://madar.test/?page=service&s=invalid')).status,404);
});
test('admin renders all existing content sections with original styles and serializer hooks',()=>{
  for(const tab of ['site','home','services','about','sectors','projects','news','pages','clients','partners','images','messages','account']) {
    const html=renderAdmin({authenticated:true,content,tab,assets,csrf:'test-token'});
    assert.match(html,/<link rel="stylesheet" href="admin.css">/);
    assert.match(html,/<script src="admin.js"><\/script>/);
    assert.ok(!html.includes('undefined'),tab);
    assert.ok(html.includes('name="csrf" value="test-token"'),tab);
  }
});
test('content validation catches broken relationships and unsafe social URLs',()=>{
  validateContent(content);
  const modified=structuredClone(content);
  modified.services[0].slug=modified.services[1].slug;
  assert.throws(()=>validateContent(modified));
  modified.services=structuredClone(content.services);
  modified.site.social.x='javascript:alert(1)';
  assert.throws(()=>validateContent(modified));
  assert.deepEqual(sanitizeLike({ar:'',en:''},{ar:' a ',en:'b',extra:'x'}),{ar:'a',en:'b'});
});
test('build output excludes server source, private records, and PHP',async()=>{
  async function walk(path) {for(const entry of await readdir(path,{withFileTypes:true})) {const full=path+'/'+entry.name;if(entry.isDirectory()) await walk(full);else assert.ok(!/\.(php|json|sql|mjs)$|\/\./.test(full),full);}}
  await walk('dist');
});
