export const now = () => Math.floor(Date.now()/1000);
export function html(body,status=200,headers={}) {
  return new Response(body,{status,headers:{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-store',...headers}});
}
export function redirect(location,headers={}) { return new Response(null,{status:303,headers:{Location:location,'Cache-Control':'no-store',...headers}}); }
export function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  return origin === new URL(request.url).origin;
}
export async function boundedForm(request,max=256*1024) {
  if (Number(request.headers.get('Content-Length') || 0)>max) throw new Error('حجم البيانات أكبر من المسموح.');
  const reader=request.body?.getReader(), chunks=[]; let length=0;
  if (reader) {
    while (true) {
      const {done,value}=await reader.read(); if(done) break;
      length+=value.byteLength;
      if(length>max) { await reader.cancel(); throw new Error('حجم البيانات أكبر من المسموح.'); }
      chunks.push(value);
    }
  }
  return new Response(new Blob(chunks),{headers:{'Content-Type':request.headers.get('Content-Type') || ''}}).formData();
}
export async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export async function rateLimit(db,id,limit,seconds) {
  const result = await db.prepare('INSERT INTO rate_limits(id,attempts,expires_at) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END, expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts').bind(id,now()+seconds,now(),now()).first();
  return result.attempts<=limit;
}
