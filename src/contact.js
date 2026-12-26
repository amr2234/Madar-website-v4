import { boundedForm,digest,now,rateLimit,sameOrigin,redirect } from './http.js';
import { getDocument } from './storage/documents.js';

export async function submitContact(request,env) {
  const en=new URL(request.url).searchParams.get('lang')==='en';
  const fail=(ar,english,old={})=>({formError:en ? english : ar,formOld:old});
  if(!sameOrigin(request)) return fail('تعذر إرسال الطلب. أعد تحميل الصفحة.','Unable to submit. Reload the page.');
  let form;
  try { form=await boundedForm(request,32*1024); } catch { return fail('الرسالة أكبر من المسموح.','Message is too large.'); }
  const old=Object.fromEntries(Object.entries({name:120,company:160,email:160,phone:40,subject:200,service:200,message:4000}).map(([key,length])=>[key,String(form.get(key) || '').trim().slice(0,length)]));
  if(!old.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(old.email) || !old.message) return fail('يرجى كتابة الاسم وبريد إلكتروني صحيح والرسالة.','Please enter your name, a valid email address, and a message.',old);
  const ip=await digest(request.headers.get('CF-Connecting-IP') || 'local');
  if(!await rateLimit(env.DB,'contact:'+ip,5,600)) return fail('تم استلام عدة رسائل منك، حاول مرة أخرى لاحقًا.','Too many messages. Please try again later.',old);
  const timestamp=Number(form.get('ts'));
  const bot=form.get('website') || !Number.isFinite(timestamp) || timestamp>now() || now()-timestamp<3;
  if(!bot) {
    const id=crypto.randomUUID(),body={...old,lang:en ? 'en' : 'ar'};
    await env.DB.prepare('INSERT INTO messages(id,body,ip) VALUES (?,?,?)').bind(id,JSON.stringify(body),ip).run();
    // Saving the inquiry succeeds independently of optional email delivery.
    if(env.RESEND_API_KEY && env.MAIL_FROM) {
      const settings=await getDocument(env.DB,'settings',{});
      if(settings.body.notify_email) {
        try {
          const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.MAIL_FROM,to:[settings.body.notify_email],reply_to:old.email,subject:'رسالة جديدة من موقع مدار',text:Object.entries(old).map(([key,value])=>key+'\n'+value).join('\n\n')})});
          if(!response.ok) console.error('Inquiry email delivery failed',response.status);
        } catch {console.error('Inquiry email provider unavailable');}
      }
    }
  }
  return redirect('/index.php?page=contact&sent=1'+(en ? '&lang=en' : ''));
}
