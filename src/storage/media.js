import { now } from '../http.js';

export function fileType(bytes) {
  const start=Array.from(bytes.slice(0,12)),ascii=(a,b)=>new TextDecoder().decode(bytes.slice(a,b));
  if(start.slice(0,8).join(',')==='137,80,78,71,13,10,26,10') return ['png','image/png'];
  if(start[0]===255 && start[1]===216 && start[2]===255) return ['jpg','image/jpeg'];
  if(['GIF87a','GIF89a'].includes(ascii(0,6))) return ['gif','image/gif'];
  if(ascii(0,4)==='RIFF' && ascii(8,12)==='WEBP') return ['webp','image/webp'];
  if(ascii(4,8)==='ftyp') return ['mp4','video/mp4'];
  if(start.slice(0,4).join(',')==='26,69,223,163') return ['webm','video/webm'];
  return null;
}

export async function upload(db,file,kind) {
  const max=kind==='logo' ? 3*1024*1024 : 5*1024*1024;
  if(!file || typeof file.arrayBuffer!=='function' || !file.size || file.size>max) throw new Error(`اختر ملفًا بحجم أقل من ${max/1024/1024} ميجابايت.`);
  const bytes=new Uint8Array(await file.arrayBuffer()),type=fileType(bytes);
  if(!type || (kind==='video')!==type[1].startsWith('video/')) throw new Error('صيغة الملف غير مدعومة.');
  const id=crypto.randomUUID(),path=`media/${kind}-${id}.${type[0]}`;
  const chunkSize=256*1024;
  const insert=db.prepare('INSERT INTO media(id,path,mime,size) SELECT ?,?,?,? WHERE (SELECT COALESCE(SUM(size),0) FROM media)+? <= ?').bind(id,path,type[1],bytes.length,bytes.length,50*1024*1024);
  const chunks=[];
  for(let offset=0;offset<bytes.length;offset+=chunkSize) chunks.push(db.prepare('INSERT INTO media_chunks(media_id,position,bytes) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM media WHERE id=?)').bind(id,offset/chunkSize,bytes.slice(offset,offset+chunkSize).buffer,id));
  const result=await db.batch([insert,...chunks]);
  if(!result[0].meta.changes) throw new Error('مكتبة الوسائط وصلت إلى 50 ميجابايت. احذف ملفات غير مستخدمة.');
  return path;
}

export async function serveMedia(request,db) {
  const path=new URL(request.url).pathname.slice(1);
  const file=await db.prepare('SELECT * FROM media WHERE path=?').bind(path).first();
  if(!file) return new Response('Not found',{status:404});
  const headers={'Content-Type':file.mime,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=31536000, immutable',ETag:`"${file.id}"`,'Accept-Ranges':'bytes','Content-Length':String(file.size)};
  if(request.headers.get('If-None-Match')===headers.ETag) return new Response(null,{status:304,headers});
  if(request.method==='HEAD') return new Response(null,{headers});
  let start=0,end=file.size-1,status=200;
  const range=request.headers.get('Range');
  if(range) {
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!match || (!match[1] && !match[2])) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${file.size}`}});
    start=match[1] ? Number(match[1]) : Math.max(0,file.size-Number(match[2]));
    end=match[1] && match[2] ? Math.min(Number(match[2]),file.size-1) : file.size-1;
    if(start>end || start>=file.size) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${file.size}`}});
    status=206; headers['Content-Range']=`bytes ${start}-${end}/${file.size}`; headers['Content-Length']=String(end-start+1);
  }
  const chunkSize=256*1024;
  const {results}=await db.prepare('SELECT position,bytes FROM media_chunks WHERE media_id=? AND position BETWEEN ? AND ? ORDER BY position').bind(file.id,Math.floor(start/chunkSize),Math.floor(end/chunkSize)).all();
  const bytes=new Uint8Array(end-start+1);
  for(const row of results) {
    const chunk=new Uint8Array(row.bytes),offset=row.position*chunkSize;
    const from=Math.max(start,offset),to=Math.min(end+1,offset+chunk.length);
    bytes.set(chunk.subarray(from-offset,to-offset),from-start);
  }
  return new Response(bytes,{status,headers});
}
