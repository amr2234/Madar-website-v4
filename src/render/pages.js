import { context, join } from './context.js';
import { header, footer } from './layout.js';
import { home, partners } from './home.js';
import { contact } from './contact.js';

export const pages = ['home','about','services','service','sectors','projects','news','contact'];

export function renderPage(content, requestUrl, state = {}) {
  const v = context(content, requestUrl, state);
  let page = requestUrl.searchParams.get('page') || 'home', status = 200;
  if (!pages.includes(page)) { status=404; page='home'; }
  if (page === 'service') {
    state.currentService = v.service(requestUrl.searchParams.get('s'));
    if (!state.currentService) { status=404; page='services'; }
  }
  const title = page === 'home' ? v.t(content.site.name) : (page === 'service' ? v.t(state.currentService.name) : v.t(v.c('pages.'+page+'_title'))) + ' | ' + v.t(content.site.name);
  const html = header(v,page,title) + renderBody(v,page) + footer(v);
  return { html, status };
}

function renderBody(v,page) {
  const {e,c,t,ct,tt,url,img,ic,btn,head,banner,serviceUrl,requestUrlFor,inGroup,service,group,serviceCard,projectCard,newsCard,steps,cta,why,state,lang}=v;
  if (page === 'home') return home(v);
  if (page === 'contact') return banner(t(c('pages.contact_title')),[[t(c('pages.contact_title')),'']]) + contact(v);
  if (page === 'about') {
    const a = c('about');
    return banner(t(c('pages.about_title')),[[tt('من نحن','About us'),'']]) + `<section class="sec"><div class="container media-split"><div class="ms-media"><div class="orbit" aria-hidden="true"><i></i></div><img src="${e(img(c('pages.about_image')))}" alt=""></div><div class="ms-text">${head(t(a.who_label),t(a.who_title),'','start')}<p>${e(t(a.who_p1))}</p><p>${e(t(a.who_p2))}</p><div class="btn-row">${btn(t(c('site.cta_button')),url('contact',null,'#form'),'primary',true)}</div></div></div></section>
<section class="sec sec-gray"><div class="container"><div class="vm-grid"><div class="vm-card vm-navy"><span class="vm-ic">${ic('target',28)}</span><h2>${e(t(a.vision_label))}</h2><p>${e(t(a.vision))}</p></div><div class="vm-card vm-blue"><span class="vm-ic">${ic('spark',28)}</span><h2>${e(t(a.mission_label))}</h2><p>${e(t(a.mission))}</p></div></div>${head(t(a.values_eyebrow),t(a.values_title))}<div class="values-grid">${join(a.values.map(item=>`<div class="value-card"><span class="feat-ic">${ic(item.icon,28)}</span><h3>${e(t(item.title))}</h3><p>${e(t(item.text))}</p></div>`))}</div></div></section>
<section class="sec" id="why"><div class="container">${head(t(c('home.why_eyebrow')),t(c('home.why_title')),t(c('home.why_text')))}${why()}</div></section><section class="sec sec-gray" id="approach"><div class="container">${head(t(c('home.process_eyebrow')),t(c('home.process_title')),t(c('home.process_text')))}${steps()}</div></section>${partners(v)}<section class="sec sec-gray"><div class="container vision-box"><div><h2 class="sec-title sm">${ct('home.vision_title')}</h2><p>${ct('home.vision_text')}</p></div><img src="assets/img/vision2030.png" alt="${tt('شعار رؤية السعودية 2030','Saudi Vision 2030 logo')}" width="220" height="150"></div></section>${cta()}`;
  }
  if (page === 'services') return banner(t(c('pages.services_title')),[[tt('الخدمات','Services'),'']]) + `<section class="sec"><div class="container">${head(t(c('home.services_eyebrow')),t(c('services_page.title')),t(c('services_page.text')))}<div class="group-pills">${join(c('service_groups').map(g=>`<a href="#${e(g.id)}">${ic(g.icon,20)}<span>${e(t(g.title))}</span><b>${inGroup(g.id).length}</b></a>`))}</div></div></section>${join(c('service_groups').map((g,i)=>`<section class="sec ${i%2===0 ? 'sec-gray' : ''}" id="${e(g.id)}"><div class="container"><div class="group-head"><span class="group-no">${String(i+1).padStart(2,'0')}</span><div><h2 class="sec-title sm">${e(t(g.title))}</h2><p class="sec-text">${e(t(g.text))}</p></div></div><div class="grid-3">${join(inGroup(g.id).map(serviceCard))}</div></div></section>`))}${cta()}`;
  if (page === 'service') {
    const s = state.currentService, g = group(s.group) ?? {title:'',id:''};
    const alternate = s.name[lang === 'ar' ? 'en' : 'ar'];
    return banner(t(s.name),[[tt('الخدمات','Services'),url('services')],[t(g.title),url('services',null,'#'+g.id)],[t(s.name),'']]) + `<section class="sec"><div class="container detail-grid"><article class="detail-main"><div class="detail-head"><span class="feat-ic lg">${ic(s.icon ?? 'check',34)}</span><div><span class="eyebrow">${e(t(g.title))}</span><h2 class="sec-title sm">${e(t(s.name))}</h2>${alternate ? `<span class="alt-name" dir="${tt('ltr','rtl')}">${e(alternate)}</span>` : ''}</div></div><p class="lead">${e(t(s.summary))}</p>${join([['objectives','target','objectives_label'],['value','award','value_label'],['deliverables','clipboard','deliverables_label']].map(([key,icon,label])=>`<div class="detail-block"><h3>${ic(icon,22)}${ct('services_page.'+label)}</h3><ul class="check-list">${join((s[key] ?? []).map(item=>`<li>${ic('check',18)}<span>${e(t(item))}</span></li>`))}</ul></div>`))}</article><aside class="detail-side"><div class="side-card"><h3>${ct('services_page.related_label')}</h3><ul class="side-list">${join(inGroup(g.id).map(r=>`<li${r.slug===s.slug ? ' class="current"' : ''}><a href="${e(serviceUrl(r.slug))}"${r.slug===s.slug ? ' aria-current="page"' : ''}>${ic(r.icon,18)}<span>${e(t(r.name))}</span></a></li>`))}</ul></div><div class="side-card side-cta"><h3>${ct('services_page.cta_title')}</h3><p>${ct('services_page.cta_text')}</p>${btn(t(c('services_page.request')),requestUrlFor(s.slug),'primary',true)}</div></aside></div></section>${cta()}`;
  }
  if (page === 'projects') return banner(t(c('pages.projects_title')),[[tt('القطاعات والمشاريع','Sectors & projects'),url('sectors')],[t(c('pages.projects_title')),'']])+`<section class="sec"><div class="container">${head(t(c('home.projects_eyebrow')),t(c('home.projects_title')),t(c('home.projects_text')))}<div class="grid-3">${join(c('projects').map(projectCard))}</div></div></section>${cta()}`;
  if (page === 'news') return banner(t(c('pages.news_title')),[[tt('المركز الإعلامي','Media center'),'']])+`<section class="sec"><div class="container">${head(t(c('home.news_eyebrow')),t(c('home.news_title')))}<div class="grid-3">${join(c('news').map((item,i)=>newsCard(item,i,true)))}</div></div></section>`;
  if (page === 'sectors') return banner(t(c('pages.sectors_title')),[[tt('القطاعات والمشاريع','Sectors & projects'),'']])+`<section class="sec"><div class="container">${head(t(c('home.industries_eyebrow')),t(c('home.industries_title')),t(c('home.industries_text')))}<div class="grid-3">${join(c('industries').map(d=>`<div class="ind-card"><span class="feat-ic">${ic(d.icon,28)}</span><h3>${e(t(d.title))}</h3><p>${e(t(d.text))}</p><ul class="chips">${join((d.services ?? []).filter(slug=>service(slug)).map(slug=>`<li><a href="${e(serviceUrl(slug))}">${e(t(service(slug).name))}</a></li>`))}</ul></div>`))}</div></div></section><section class="sec sec-gray" id="clients"><div class="container">${head(t(c('home.clients_eyebrow')),t(c('home.clients_title')),t(c('home.clients_text')))}<div class="logos-grid">${join(c('clients').filter(p=>p.logo).map(p=>`<figure class="logo-box tall"><img src="${e(img(p.logo))}" alt=""><figcaption>${e(t(p.name))}</figcaption></figure>`))}</div></div></section>${cta()}`;
}
