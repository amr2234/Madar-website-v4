import icons from './icons.json' with { type: 'json' };

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;' })[char]);
export const join = values => values.join('');

export function context(content, requestUrl, state = {}) {
  const lang = requestUrl.searchParams.get('lang') === 'en' ? 'en' : 'ar';
  const e = escape;
  const c = path => path.split('.').reduce((value, key) => value?.[key], content) ?? '';
  const t = value => typeof value === 'object' && value !== null ? String(value[lang] ?? value.ar ?? '') : String(value ?? '');
  const ct = path => e(t(c(path)));
  const tt = (ar, en) => lang === 'ar' ? ar : en;
  const url = (page = 'home', language = lang, hash = '') => {
    const params = new URLSearchParams();
    if (page !== 'home') params.set('page', page);
    if ((language ?? lang) === 'en') params.set('lang', 'en');
    return 'index.php' + (params.size ? '?' + params : '') + hash;
  };
  const serviceUrl = (slug, language = lang) => url('service', language) + '&s=' + encodeURIComponent(slug);
  const requestUrlFor = (slug = '') => url('contact') + (slug ? '&service=' + encodeURIComponent(slug) : '') + '#form';
  const services = c('services');
  const service = slug => services.find(item => item.slug === slug);
  const group = id => c('service_groups').find(item => item.id === id);
  const inGroup = id => services.filter(item => item.group === id);
  const img = path => /^(assets\/img\/[A-Za-z0-9/_.-]+|uploads\/[A-Za-z0-9/_.-]+|media\/[A-Za-z0-9_.-]+)$/.test(path) ? path : 'assets/img/stock/hero-1.svg';
  const video = path => /^(assets\/video|uploads\/videos|media)\/[A-Za-z0-9_.-]+\.(mp4|webm)$/.test(path) ? path : '';
  const ic = (name, size = 24, color = 'currentColor', width = 1.8) => {
    if (name === 'arrow') name = tt('arrowl','arrowr');
    if (name === 'arrowback') name = tt('arrowr','arrowl');
    return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${e(color)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? icons.check}</svg>`;
  };
  const btn = (label, href, kind = 'primary', arrow = false) => `<a class="btn btn-${kind}" href="${e(href)}">${e(label)}${arrow ? ic('arrow',18) : ''}</a>`;
  const head = (eyebrow, title, text = '', align = 'center', dark = false, tag = 'h2') => `<div class="sec-head ${align === 'center' ? 'center' : 'start'}${dark ? ' dark' : ''}">${eyebrow ? `<span class="eyebrow">${e(eyebrow)}</span>` : ''}<${tag} class="sec-title">${e(title)}</${tag}>${align === 'center' ? '<span class="sec-line" aria-hidden="true"><i></i><b></b></span>' : ''}${text ? `<p class="sec-text">${e(text)}</p>` : ''}</div>`;
  const banner = (title, crumbs = []) => `<section class="banner"><div class="banner-orbit" aria-hidden="true"></div><div class="container"><h1>${e(title)}</h1><nav class="crumbs" aria-label="${tt('مسار التنقل','Breadcrumb')}"><a href="${e(url())}">${tt('الرئيسية','Home')}</a>${join(crumbs.map(([label, href]) => `<span aria-hidden="true">/</span>${href ? `<a href="${e(href)}">${e(label)}</a>` : `<span>${e(label)}</span>`}`))}</nav></div></section>`;
  const serviceCard = item => `<article class="svc-card"><span class="svc-tab">${ic(item.icon ?? 'check',18)}<span>${e(t(group(item.group)?.title))}</span></span><h3><a href="${e(serviceUrl(item.slug))}">${e(t(item.name))}</a></h3><p>${e(t(item.summary))}</p><a class="svc-link" href="${e(serviceUrl(item.slug))}"><span>${ct('home.learn_more')}</span><i aria-hidden="true"></i>${ic('arrow',18)}</a></article>`;
  const productCard = item => `<article class="prod-card"><div class="prod-img"><img src="${e(img(item.image))}" alt=""></div><div class="prod-body"><span class="pill">${e(t(item.tag))}</span><h3>${e(t(item.title))}</h3><p>${e(t(item.text))}</p><ul class="chips">${join((item.chips ?? []).map(chip => `<li>${e(t(chip))}</li>`))}</ul><a class="text-link" href="${e(serviceUrl(item.link))}">${ct('home.view_details')}${ic('arrow',18)}</a></div></article>`;
  const projectCard = (item, index) => `<article class="proj-card" id="p${index + 1}"><div class="proj-img"><img src="${e(img(item.image))}" alt=""><span class="pill pill-on">${e(t(item.tag))}</span></div><div class="proj-body"><h3>${e(t(item.title))}</h3><p>${e(t(item.text))}</p></div></article>`;
  const newsCard = (item, index, full = false) => {
    const date = new Date(item.date + 'T12:00:00Z');
    const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    const month = lang === 'ar' ? months[date.getUTCMonth()] : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getUTCMonth()];
    return `<article class="news-card" id="n${index + 1}"><div class="news-img"><img src="${e(img(item.image))}" alt=""><span class="date-badge"><b>${String(date.getUTCDate()).padStart(2,'0')}</b><span>${e(month)} ${date.getUTCFullYear()}</span></span></div><div class="news-body"><h3>${e(t(item.title))}</h3><p${full ? '' : ' class="clamp"'}>${e(t(item.text))}</p>${full ? '' : `<a class="text-link" href="${e(url('news',null,'#n' + (index + 1)))}">${ct('home.read_more')}${ic('arrow',18)}</a>`}</div></article>`;
  };
  const marquee = (key, label) => {
    const items = c(key).filter(item => item.logo);
    if (!items.length) return '';
    const html = join(items.map(item => `<li><img src="${e(img(item.logo))}" alt="${e(t(item.name))}" title="${e(t(item.name))}"></li>`));
    return `<div class="marquee" data-marquee aria-label="${e(label)}"><ul class="mq-track">${html}</ul><ul class="mq-track" aria-hidden="true">${html}</ul></div>`;
  };
  const stats = (items, cls = '') => `<div class="stats ${cls}">${join(items.map(item => `<div class="stat"><b dir="ltr"><span data-count="${e(item.value)}">${e(item.value)}</span>${e(item.suffix)}</b><span>${e(t(item.label))}</span></div>`))}</div>`;
  const steps = () => `<ol class="steps">${join(c('about.approach').map((item,i) => `<li class="step"><span class="step-no">${String(i+1).padStart(2,'0')}</span><h3>${e(t(item.title))}</h3><p>${e(t(item.text))}</p></li>`))}</ol>`;
  const cta = () => `<section class="cta-band"><div class="container cta-in"><div class="cta-text"><h2>${ct('home.cta_title')}</h2><p>${ct('home.cta_text')}</p>${btn(t(c('home.cta_button')),url('contact',null,'#form'),'primary',true)}</div>${stats(c('home.stats').slice(0,2),'stats-light')}</div></section>`;
  const why = () => `<div class="why-grid">${join(c('why').map(item => `<div class="why-item"><span class="why-ic">${ic(item.icon,26)}</span><div><h3>${e(t(item.title))}</h3><p>${e(t(item.text))}</p></div></div>`))}</div>`;
  return { content, requestUrl, state, lang, e,c,t,ct,tt,url,serviceUrl,requestUrlFor,services,service,group,inGroup,img,video,ic,btn,head,banner,serviceCard,productCard,projectCard,newsCard,marquee,stats,steps,cta,why };
}
