export const sections = {
  site:['بيانات الشركة',['site']],
  home:['الصفحة الرئيسية',['home']],
  services:['الخدمات والحلول',['service_groups','services','services_page']],
  about:['من نحن ولماذا مدار',['about','why']],
  sectors:['القطاعات',['industries']],
  projects:['المشاريع',['projects']],
  news:['الأخبار',['news']],
  pages:['عناوين الصفحات والتواصل',['pages','contact']],
};
export const previews = {site:'contact',home:'',services:'services',about:'about',sectors:'sectors',projects:'projects',news:'news',pages:'contact'};
export const isLanguage = value => value && !Array.isArray(value) && typeof value === 'object' && Object.keys(value).length===2 && 'ar' in value && 'en' in value;
export function blankLike(value) {
  if (Array.isArray(value)) return [blankLike(value[0] ?? '')];
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,blankLike(item)]));
  return '';
}
export function sanitizeLike(shape,posted,depth=0) {
  if(depth>20) throw new Error('المحتوى متداخل أكثر من المسموح.');
  if (isLanguage(shape)) return {ar:String(posted?.ar ?? '').trim().slice(0,5000),en:String(posted?.en ?? '').trim().slice(0,5000)};
  if (Array.isArray(shape)) {
    if(!Array.isArray(posted) || posted.length>200) throw new Error('قائمة غير صحيحة أو أكبر من المسموح.');
    return posted.map(value=>sanitizeLike(shape[0] ?? {ar:'',en:''}, value && typeof value === 'object' && '_' in value ? value._ : value,depth+1));
  }
  if (shape && typeof shape === 'object') return Object.fromEntries(Object.entries(shape).map(([key,value])=>[key,sanitizeLike(value,posted?.[key],depth+1)]));
  return String(posted ?? '').trim().slice(0,2000);
}
export function validateContent(content) {
  const slugs=new Set(),groups=new Set();
  for(const group of content.service_groups) {
    if(!/^[a-z0-9-]+$/.test(group.id) || groups.has(group.id)) throw new Error('معرّف مجموعة مكرر أو غير صحيح.');
    groups.add(group.id);
  }
  for(const service of content.services) {
    if(!/^[a-z0-9-]+$/.test(service.slug) || slugs.has(service.slug)) throw new Error('معرّف خدمة مكرر أو غير صحيح.');
    if(!groups.has(service.group)) throw new Error('مجموعة الخدمة غير موجودة.');
    slugs.add(service.slug);
  }
  for(const product of content.home.products) if(!slugs.has(product.link)) throw new Error('خدمة مرتبطة بمنتج غير موجودة.');
  for(const industry of content.industries) for(const slug of industry.services) if(!slugs.has(slug)) throw new Error('خدمة مرتبطة بقطاع غير موجودة.');
  for(const value of Object.values(content.site.social)) if(value && value!=='#' && !/^https?:\/\//i.test(value)) throw new Error('رابط التواصل يجب أن يبدأ بـ https:// أو http://');
  for(const news of content.news) if(!/^\d{4}-\d{2}-\d{2}$/.test(news.date) || !Number.isFinite(Date.parse(news.date))) throw new Error('تاريخ الخبر غير صحيح.');
}
