import { join } from './context.js';

export function navigation(v) {
  const {c,t,tt,url,serviceUrl} = v;
  return [
    ['home',tt('الرئيسية','Home'),url(),[]],
    ['about',tt('من نحن','About us'),url('about'),[[tt('عن مدار','About Madar'),url('about')],[tt('لماذا مدار','Why Madar'),url('about',null,'#why')],[tt('منهجية العمل','Our approach'),url('about',null,'#approach')],[tt('شركاء التقنية','Technology partners'),url('about',null,'#partners')]]],
    ['services',tt('الخدمات','Services'),url('services'),[...c('service_groups').map(g=>[t(g.title),url('services',null,'#'+g.id)]),[tt('جميع الخدمات','All services'),url('services')]]],
    ['products',tt('المنتجات','Products'),url('home',null,'#products'),c('home.products').map(p=>[t(p.title),serviceUrl(p.link)])],
    ['sectors',tt('القطاعات والمشاريع','Sectors & projects'),url('sectors'),[[tt('القطاعات','Sectors'),url('sectors')],[tt('العملاء','Clients'),url('sectors',null,'#clients')],[tt('المشاريع','Projects'),url('projects')]]],
    ['news',tt('المركز الإعلامي','Media center'),url('news'),[[tt('الأخبار والتحديثات','News & updates'),url('news')]]],
    ['contact',tt('تواصل معنا','Contact us'),url('contact'),[]],
  ];
}

export function header(v, page, title) {
  const {e,c,t,ct,tt,url,serviceUrl,ic,lang,state} = v;
  const alternate = lang === 'ar' ? 'en' : 'ar';
  const switchUrl = page === 'service' ? serviceUrl(state.currentService.slug,alternate) : url(page,alternate);
  const current = page === 'service' ? 'services' : page;
  return `<!doctype html><html lang="${lang}" dir="${tt('rtl','ltr')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><meta name="description" content="${ct('site.meta_description')}"><link rel="icon" href="assets/img/logo/madar-color-icon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/style.css"></head><body class="page-${page}"><a class="skip" href="#main">${tt('تخطَّ إلى المحتوى','Skip to content')}</a>
<div class="topbar"><div class="container topbar-in"><div class="tb-items"><span class="tb-item">${ic('pin',16)}<span>${ct('site.address_full')}</span></span><a class="tb-item" href="tel:${e(t(c('site.phone')).replace(/\s+/g,''))}">${ic('phone',16)}<span dir="ltr">${ct('site.phone')}</span></a><a class="tb-item" href="mailto:${ct('site.email')}">${ic('mail',16)}<span>${ct('site.email')}</span></a></div><div class="tb-items"><a class="tb-item" href="${e(url('contact',null,'#form'))}">${ct('site.talk_label')}</a><a class="tb-item tb-lang" href="${e(switchUrl)}" lang="${alternate}">${tt('English','عربي')}</a></div></div></div>
<header class="header" id="top"><div class="container header-in"><a class="brand" href="${e(url())}"><img src="assets/img/logo/madar-color-full.svg" alt="${ct('site.name')}" width="114" height="64"></a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mainnav" aria-label="${tt('القائمة','Menu')}">${ic('menu',26)}</button><nav class="mainnav" id="mainnav" aria-label="${tt('القائمة الرئيسية','Main menu')}"><ul>${join(navigation(v).map(([key,label,href,sub]) => {
    const active = key === current || current === 'projects' && key === 'sectors';
    return `<li class="${sub.length ? 'has-sub' : ''}${active ? ' active' : ''}"><a href="${e(href)}"${active ? ' aria-current="page"' : ''}>${e(label)}${sub.length ? ic('chevdown',16) : ''}</a>${sub.length ? `<ul class="sub">${join(sub.map(([label,href])=>`<li><a href="${e(href)}">${e(label)}</a></li>`))}</ul>` : ''}</li>`;
  }))}</ul><a class="btn btn-primary nav-cta" href="${e(url('contact',null,'#form'))}">${ct('site.cta_button')}</a></nav></div></header><main id="main">`;
}

export function footer(v) {
  const {e,c,t,ct,tt,url,serviceUrl,ic} = v;
  const links = [[tt('نبذة عن الشركة','About Madar'),url('about')],[tt('لماذا مدار','Why Madar'),url('about',null,'#why')],[tt('شركاء التقنية','Technology partners'),url('about',null,'#partners')],[tt('القطاعات والعملاء','Sectors & clients'),url('sectors')],[tt('المشاريع','Projects'),url('projects')],[tt('الأخبار والتحديثات','News & updates'),url('news')],[tt('تواصل معنا','Contact us'),url('contact')]];
  return `</main><footer class="footer"><div class="footer-deco" aria-hidden="true"></div><div class="container footer-grid"><div class="f-about"><img src="assets/img/logo/madar-dark-bg-full.svg" alt="${ct('site.name')}" width="142" height="80"><p>${ct('site.footer_about')}</p><p class="f-hours">${ic('clock',18)}<span>${ct('site.hours')}</span></p></div><div><h2 class="f-title">${tt('عن الشركة','Our company')}</h2><ul class="f-links">${join(links.map(([label,href])=>`<li><a href="${e(href)}">${e(label)}</a></li>`))}</ul></div><div><h2 class="f-title">${tt('خدماتنا','Our services')}</h2><ul class="f-links">${join(c('service_groups').map(g=>`<li><a href="${e(url('services',null,'#'+g.id))}">${e(t(g.title))}</a></li>`))}${join(c('home.products').map(p=>`<li><a href="${e(serviceUrl(p.link))}">${e(t(p.title))}</a></li>`))}</ul></div><div><h2 class="f-title">${tt('تواصل مع مدار','Get in touch')}</h2><ul class="f-contact"><li>${ic('phone',18)}<a dir="ltr" href="tel:${e(t(c('site.phone')).replace(/\s+/g,''))}">${ct('site.phone')}</a></li><li>${ic('mail',18)}<a href="mailto:${ct('site.email')}">${ct('site.email')}</a></li><li>${ic('pin',18)}<span>${ct('site.address_full')}</span></li></ul><div class="social">${join([['linkedin','LinkedIn'],['instagram','Instagram'],['x','X']].filter(([key])=>c('site.social.'+key)).map(([key,label])=>`<a href="${e(c('site.social.'+key))}" aria-label="${label}" rel="noopener">${ic(key === 'x' ? 'xlogo' : key,18)}</a>`))}</div></div></div><div class="footer-bottom"><div class="container fb-in"><span>© ${new Date().getFullYear()} ${ct('site.name')} · ${tt('جميع الحقوق محفوظة','All rights reserved')}</span><span>${tt('السجل التجاري','C.R.')} <span dir="ltr">${ct('site.cr')}</span></span></div></div></footer><script src="assets/js/site.js" defer></script></body></html>`;
}
