import seed from '../../data/content.json' with {type:'json'};
import assets from '../generated/assets.json' with {type:'json'};
import { html,redirect,sameOrigin,boundedForm } from '../http.js';
import { getDocument,saveContent,saveDocument,listMessages } from '../storage/documents.js';
import { upload } from '../storage/media.js';
import { session,login,cookie,verifyPassword,passwordHash } from './auth.js';
import { renderAdmin } from './views.js';
import { sections,sanitizeLike,validateContent } from './schema.js';

export async function admin(request,env) {
  if(!['GET','HEAD','POST'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD, POST'}});
  const url=new URL(request.url);
  let auth=await session(request,env.DB),flash='',error=false,status=200;
  if(request.method==='POST') {
    try {
      if(!sameOrigin(request)) return html('Invalid origin',403);
      // Media forms are bounded to 5 MiB plus multipart overhead.
      const form=await boundedForm(request,6*1024*1024),action=form.get('action');
      if(action==='login') {
        const setCookie=await login(request,env,form);
        return redirect('/admin/',{'Set-Cookie':setCookie});
      }
      if(!auth) return redirect('/admin/');
      if(form.get('csrf')!==auth.csrf) return html('Invalid request token. Please reload the page.',403);
      if(action==='logout') {
        await env.DB.prepare('DELETE FROM sessions WHERE token=?').bind(auth.token).run();
        return redirect('/admin/',{'Set-Cookie':cookie(request)});
      }
      await perform(action,form,env,auth);
      const tab=String(form.get('section') || form.get('list') || (['upload_image','upload_video','delete_media'].includes(action) ? 'images' : action==='msg' ? 'messages' : 'account'));
      return redirect('/admin/?tab='+encodeURIComponent(tab)+'&saved=1');
    } catch(exception) {
      // Known validation messages contain no database internals or secrets.
      flash=exception instanceof UserError ? exception.message : safeError(exception);
      error=true; status=400;
    }
  }
  if(!auth) {
    if(!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length<12) {flash='لم يتم إعداد حساب المدير بعد. راجع إعدادات النشر.';status=503;error=true;}
    return html(renderAdmin({flash,error}),status,{'X-Frame-Options':'DENY'});
  }
  const [document,messages,media,backups,settings]=await Promise.all([
    getDocument(env.DB),listMessages(env.DB),env.DB.prepare('SELECT id,path,mime,size FROM media ORDER BY created_at DESC').all(),
    env.DB.prepare('SELECT id,created_at FROM backups ORDER BY created_at DESC,rowid DESC LIMIT 30').all(),getDocument(env.DB,'settings',{}),
  ]);
  if(url.searchParams.has('export')) return exportMessages(messages);
  return html(renderAdmin({authenticated:true,csrf:auth.csrf,content:document.body,revision:document.revision,tab:url.searchParams.get('tab') || 'site',flash:flash || (url.searchParams.has('saved') ? 'تم حفظ التعديلات.' : ''),error,messages,assets:[...assets,...media.results.map(m=>m.path)],media:media.results,backups:backups.results,settings:settings.body}),status,{'X-Frame-Options':'DENY'});
}

class UserError extends Error {}
function safeError(error) {
  if(/[\u0600-\u06ff]/.test(error.message) && !/D1_|SQLITE|SELECT |INSERT /i.test(error.message)) return error.message;
  console.error('Admin request failed',error.stack);
  return 'تعذر حفظ التغييرات. حاول مرة أخرى.';
}
async function perform(action,form,env,auth) {
  const {DB:db}=env;
  const doc=await getDocument(db),content=doc.body;
  const revision=Number(form.get('revision'));
  const payload=()=>JSON.parse(String(form.get('payload') || '{}'));
  if(['save_section','save_logos','restore'].includes(action) && (!form.has('revision') || revision!==doc.revision)) throw new UserError('تم تعديل المحتوى في نافذة أخرى. أعد تحميل الصفحة قبل الحفظ.');
  if(action==='save_section') {
    const section=sections[form.get('section')];
    if(!section) throw new UserError('قسم غير معروف.');
    const posted=payload();
    for(const key of section[1]) {
      // The original content supplies stable schemas even after a list is emptied.
      content[key]=sanitizeLike(seed[key],posted[key]);
    }
    validateContent(content);
    await saveContent(db,content,revision);
  } else if(action==='save_logos') {
    const key=form.get('list');
    if(!['clients','partners'].includes(key)) throw new UserError('قائمة غير صحيحة.');
    const rows=payload();
    if(!Array.isArray(rows) || rows.length>100) throw new UserError('قائمة الشعارات غير صحيحة.');
    const output=[];
    for(const row of rows) {
      const file=form.get('file_'+row.fi);
      let path=String(row.logo || '');
      if(file?.size) path=await upload(db,file,'logo');
      if(path && !/^(uploads\/logos\/|media\/logo-)[a-zA-Z0-9_.-]+$/.test(path)) throw new UserError('مسار الشعار غير صحيح.');
      if(path) output.push({logo:path,name:{ar:String(row.ar || '').trim().slice(0,200),en:String(row.en || '').trim().slice(0,200)}});
    }
    content[key]=output;
    await saveContent(db,content,revision);
  } else if(action==='upload_image' || action==='upload_video') {
    const kind=action==='upload_image' ? 'image' : 'video';
    await upload(db,form.get(kind),kind);
  } else if(action==='delete_media') {
    const path=String(form.get('file'));
    if(JSON.stringify(content).includes(JSON.stringify(path))) throw new UserError('هذا الملف مستخدم في الموقع. غيّره في المحتوى أولًا.');
    await db.prepare('DELETE FROM media WHERE path=?').bind(path).run();
  } else if(action==='msg') {
    const id=String(form.get('id')),op=form.get('op');
    if(op==='delete') await db.prepare('DELETE FROM messages WHERE id=?').bind(id).run();
    else if(['read','unread'].includes(op)) await db.prepare('UPDATE messages SET is_read=? WHERE id=?').bind(op==='read' ? 1 : 0,id).run();
    else throw new UserError('عملية غير صحيحة.');
  } else if(action==='account') {
    if(!await verifyPassword(env,String(form.get('current') || ''))) throw new UserError('كلمة المرور الحالية غير صحيحة.');
    const email=String(form.get('notify_email') || '').trim();
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError('بريد الإشعارات غير صحيح.');
    if(email && !(env.RESEND_API_KEY && env.MAIL_FROM)) throw new UserError('فعّل خدمة البريد في إعدادات Cloudflare قبل تفعيل الإشعارات.');
    const password=String(form.get('pass') || '');
    if(password && (password.length<12 || password!==form.get('pass2'))) throw new UserError('كلمة المرور الجديدة يجب ألا تقل عن 12 حرفًا وأن تتطابق مع التأكيد.');
    if(password) {
      await saveDocument(db,'account',await passwordHash(password));
      await db.prepare('DELETE FROM sessions').run();
    }
    await saveDocument(db,'settings',{notify_email:email});
  } else if(action==='restore') {
    const backup=await db.prepare('SELECT body FROM backups WHERE id=?').bind(String(form.get('file'))).first();
    if(!backup) throw new UserError('النسخة غير موجودة.');
    const restored=JSON.parse(backup.body); validateContent(restored);
    await saveContent(db,restored,revision);
  } else throw new UserError('عملية غير معروفة.');
}

function exportMessages(messages) {
  const cell=value=>'"'+String(value ?? '').replace(/^[\s]*[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const rows=[['التاريخ','الاسم','المنشأة','البريد','الجوال','الموضوع','الخدمة','الرسالة'],...messages.map(m=>[new Date(m.time*1000).toISOString(),m.name,m.company,m.email,m.phone,m.subject,m.service,m.message])];
  return new Response('\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="madar-messages.csv"','Cache-Control':'no-store'}});
}
