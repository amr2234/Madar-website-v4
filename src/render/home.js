import { join } from './context.js';
import { contact } from './contact.js';

export function home(v) {
  const {e,c,t,ct,tt,url,img,video,ic,btn,head,inGroup,serviceCard,productCard,projectCard,newsCard,marquee,stats,steps,cta} = v;
  const h=c('home'), slides=h.slides;
  const animated = !h.hero_video || h.hero_video === 'animation';
  const source = animated ? '' : video(h.hero_video);
  const poster = img(h.hero_poster || 'assets/img/hero-tech-poster.jpg');
  const dots = items => join(items.map((_,i)=>`<button type="button" aria-label="${i+1}"${i === 0 ? ' aria-current="true"' : ''}></button>`));
  return `<section class="hero hero-video" aria-roledescription="carousel" aria-label="${tt('عرض رئيسي','Highlights')}">
  <div class="hero-bg" aria-hidden="true"><img class="hero-vid hero-poster" src="${e(poster)}" alt="">${animated ? '<canvas class="hero-vid hero-anim"></canvas>' : source ? `<video class="hero-vid" autoplay muted loop playsinline preload="auto" poster="${e(poster)}"><source src="${e(source)}" type="video/${source.endsWith('.webm') ? 'webm' : 'mp4'}"></video>` : ''}<div class="hero-shade"></div></div>
  ${source || animated ? `<button type="button" class="vid-toggle" aria-pressed="false" aria-label="${tt('إيقاف الفيديو مؤقتًا','Pause background video')}" data-pause="${tt('إيقاف الفيديو مؤقتًا','Pause background video')}" data-play="${tt('تشغيل الفيديو','Play background video')}"><span class="vt-pause" aria-hidden="true"></span></button>` : ''}
  <div class="container"><div class="slides" data-slider>${join(slides.map((s,i)=>`<div class="slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${slides.length}"${i ? ' hidden' : ''}><div class="slide-text"><span class="eyebrow">${e(t(s.eyebrow))}</span><h2 class="hero-title">${e(t(s.title))}</h2><p class="lead">${e(t(s.text))}</p><div class="btn-row">${btn(t(s.button),i === 0 ? url('services') : url('contact',null,'#form'),'primary',true)}${btn(t(c('site.talk_label')),url('contact'),'ghost')}</div></div></div>`))}${slides.length > 1 ? `<div class="slider-ctrl"><button type="button" class="sl-prev" aria-label="${tt('السابق','Previous')}">${ic('arrowback',20)}</button><div class="sl-dots">${dots(slides)}</div><button type="button" class="sl-next" aria-label="${tt('التالي','Next')}">${ic('arrow',20)}</button></div>` : ''}</div></div></section>
<section class="clients-strip" aria-label="${ct('home.clients_title')}"><div class="container clients-in"><div class="cs-label"><span class="eyebrow">${ct('home.clients_eyebrow')}</span><b>${ct('home.clients_title')}</b></div>${marquee('clients',t(c('home.clients_title')))}</div></section>
<section class="intro"><div class="container intro-grid"><div class="intro-panel"><h1>${ct('home.intro_title')}</h1><p>${ct('home.intro_text')}</p><div class="rings">${join(h.rings.map((r,i)=>`<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="r-bg"/><circle cx="60" cy="60" r="52" class="r-fg" style="--p:${i ? 0.6 : 0.82}"/></svg><b data-count="${e(r.value)}">${e(r.value)}</b><span>${e(t(r.label))}</span></div>`))}</div></div><div class="intro-features">${join(h.features.map(f=>`<div class="feat"><span class="feat-ic">${ic(f.icon,30)}</span><h3>${e(t(f.title))}</h3><p>${e(t(f.text))}</p></div>`))}</div></div></section>
<section class="stats-band"><div class="container">${stats(h.stats)}</div></section>
<section class="sec sec-gray" id="services"><div class="container">${head(t(h.services_eyebrow),t(h.services_title),t(h.services_text))}<div class="grid-3">${join(c('service_groups').flatMap(g=>inGroup(g.id).slice(0,3)).map(serviceCard))}</div><div class="center-btn">${btn(t(h.all_services),url('services'))}</div></div></section>
<section class="sec" id="products"><div class="deco-chevron" aria-hidden="true"></div><div class="container">${head(t(h.products_eyebrow),t(h.products_title),t(h.products_text))}<div class="grid-3">${join(h.products.map(productCard))}</div></div></section>
<section class="sec testi-sec"><div class="container">${head(t(h.testimonials_eyebrow),t(h.testimonials_title),'','center',true)}<div class="testi" data-slider>${join(h.testimonials.map((q,i)=>`<figure class="slide testi-card${i === 0 ? ' is-active' : ''}"${i ? ' hidden' : ''}><div class="stars" aria-label="${tt('تقييم 5 من 5','Rated 5 out of 5')}">${ic('star',20,'#F58A1F').repeat(5)}</div><blockquote>${ic('quote',34,'#1F8FE8')}<p>${e(t(q.text))}</p></blockquote><figcaption><b>${e(t(q.name))}</b><span>${e(t(q.role))}</span></figcaption></figure>`))}${h.testimonials.length > 1 ? `<div class="slider-ctrl center"><div class="sl-dots">${dots(h.testimonials)}</div></div>` : ''}</div></div></section>
${partners(v)}
<section class="sec sec-gray" id="approach"><div class="container">${head(t(h.process_eyebrow),t(h.process_title),t(h.process_text))}${steps()}</div></section>
${cta()}
<section class="sec sec-gray" id="projects"><div class="container"><div class="split-head">${head(t(h.projects_eyebrow),t(h.projects_title),'','start')}<div class="split-side"><p>${ct('home.projects_text')}</p>${btn(t(h.all_projects),url('projects'))}</div></div><div class="grid-3">${join(c('projects').slice(0,6).map(projectCard))}</div></div></section>
<section class="sec" id="news"><div class="container">${head(t(h.news_eyebrow),t(h.news_title))}<div class="grid-3">${join(c('news').slice(0,3).map((n,i)=>newsCard(n,i)))}</div><div class="center-btn">${btn(t(h.all_news),url('news'))}</div></div></section>
${contact(v)}${animated ? '<script src="assets/js/hero-anim.js" defer></script>' : ''}`;
}

export function partners(v) {
  const {e,c,t,ct,img} = v;
  return `<section class="sec partners-sec" id="partners"><div class="container partners-grid"><div class="partners-big"><b dir="ltr">${e(c('home.partners_number'))}</b><h2>${ct('home.partners_label')}</h2><p>${ct('home.partners_text')}</p></div><div class="partners-logos">${join(c('partners').filter(p=>p.logo).map(p=>`<div class="logo-box"><img src="${e(img(p.logo))}" alt="${e(t(p.name))}"></div>`))}</div></div></section>`;
}
