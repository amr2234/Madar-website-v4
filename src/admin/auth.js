import { now,digest,rateLimit } from '../http.js';
import { getDocument } from '../storage/documents.js';

export function cookie(request,token='',maxAge=0) {
  return `madar_admin=${token}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
}
export async function session(request,db) {
  const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)madar_admin=([^;]+)/)?.[1];
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    return await db.prepare('SELECT token,csrf,expires_at FROM sessions WHERE token=? AND expires_at>?').bind(await digest(token),now()).first();
  } catch(cause) {
    throw Object.assign(new Error('Admin session lookup failed',{cause}),{stage:'admin_session'});
  }
}
export async function passwordHash(password,salt=crypto.randomUUID()) {
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const hash=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},key,256);
  return {salt,hash:[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('')};
}
export async function verifyPassword(env,password) {
  const account=await getDocument(env.DB,'account',{});
  if (account.body.hash) {
    const result=await passwordHash(password,account.body.salt);
    return result.hash===account.body.hash;
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length<12) return false;
  return await digest(password)===await digest(env.ADMIN_PASSWORD);
}
export async function login(request,env,form) {
  const ip=await digest(request.headers.get('CF-Connecting-IP') || 'local');
  const [ipAllowed,globalAllowed]=await Promise.all([
    rateLimit(env.DB,'login:'+ip,10,600),rateLimit(env.DB,'login:global',100,600),
  ]);
  if (!ipAllowed || !globalAllowed) throw new Error('محاولات كثيرة. حاول لاحقًا.');
  if (String(form.get('user'))!==(env.ADMIN_USER || 'admin') || !await verifyPassword(env,String(form.get('pass') || ''))) throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة.');
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  const token=[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(now()),
    env.DB.prepare('INSERT INTO sessions(token,csrf,expires_at) VALUES (?,?,?)').bind(await digest(token),crypto.randomUUID(),now()+28800),
    env.DB.prepare('DELETE FROM rate_limits WHERE expires_at<=?').bind(now()),
  ]);
  return cookie(request,token,28800);
}
