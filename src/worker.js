import { html,redirect } from './http.js';
import { renderPage } from './render/pages.js';
import { getDocument } from './storage/documents.js';
import { serveMedia } from './storage/media.js';
import { admin } from './admin/handler.js';
import { submitContact } from './contact.js';
import { requestDiagnostic } from './diagnostics.js';

export default {
  async fetch(request,env) {
    const url=new URL(request.url),path=url.pathname;
    try {
      if(/^\/(data|includes|src|migrations|tools|scripts|tests|node_modules)(\/|$)/.test(path) || /\/\./.test(path)) return new Response('Not found',{status:404});
      if(path==='/admin') return redirect('/admin/');
      if(['/admin/','/admin/index.php'].includes(path)) {
        if(!env.DB) return html('Database binding is not configured.',503);
        return await admin(request,env);
      }
      if(path.startsWith('/media/')) {
        if(!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405});
        return await serveMedia(request,env.DB);
      }
      if(path!=='/' && path!=='/index.php') return await env.ASSETS.fetch(request);
      if(!['GET','HEAD','POST'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD, POST'}});
      if(!env.DB) return html('Database binding is not configured.',503);
      let state={};
      if(request.method==='POST') {
        if(url.searchParams.get('page')!=='contact') return new Response('Method not allowed',{status:405});
        const submission=await submitContact(request,env);
        if(submission instanceof Response) return submission;
        state=submission;
      }
      const document=await getDocument(env.DB);
      const rendered=renderPage(document.body,url,state);
      return html(request.method==='HEAD' ? null : rendered.html,state.formError ? 422 : rendered.status);
    } catch(error) {
      console.error('Request failed',requestDiagnostic(error,path));
      return html('<!doctype html><html><head><meta charset="utf-8"><title>Madar</title></head><body><p>تعذر تحميل الصفحة مؤقتًا. يرجى المحاولة لاحقًا.</p><p>Temporarily unavailable. Please try again later.</p></body></html>',503);
    }
  },
};
