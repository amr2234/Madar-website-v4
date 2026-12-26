import labels from './labels.json' with { type:'json' };
import iconChoices from './icon_choices.json' with { type:'json' };
import { escape as e,join } from '../render/context.js';
import { isLanguage,blankLike } from './schema.js';

const longField = (key,value) => value.length>70 || ['text','summary','hero_text','footer_about','meta_description','story_p1','story_p2','vision','mission','vision_text','why_text'].includes(key);
export function languageInputs(key,value) {
  const long=longField(key,String(value.ar)+String(value.en));
  return `<div class="pair">${join([['ar','عربي'],['en','English']].map(([language,label])=>`<label class="lang"><span class="tag">${label}</span>${long ? `<textarea data-k="${language}" dir="${language==='ar' ? 'rtl' : 'ltr'}" rows="3">${e(value[language])}</textarea>` : `<input type="text" data-k="${language}" dir="${language==='ar' ? 'rtl' : 'ltr'}" value="${e(value[language])}">`}</label>`))}</div>`;
}
export function fields(content,assets) {
  const select=(key,value,choices)=>`<select data-k="${e(key)}">${join(Object.entries(choices).map(([path,label])=>`<option value="${e(path)}"${path===value ? ' selected' : ''}>${e(label)}</option>`))}</select>`;
  function repeater(item,parent='') {
    const inner=typeof item!=='object' && parent==='services' ? render('_slug',item,true) : isLanguage(item) ? `<div data-k="_">${languageInputs('x',item)}</div>` : render('_',item,true);
    return `<div class="rep-item"><div class="rep-tools"><button type="button" class="up" title="أعلى">▲</button><button type="button" class="down" title="أسفل">▼</button><button type="button" class="del" title="حذف">✕</button></div>${inner}</div>`;
  }
  function render(key,value,inList=false) {
    const label=inList ? '' : `<div class="lbl">${e(labels[key] ?? key)}</div>`;
    if(isLanguage(value)) return `<div class="field" data-k="${e(key)}">${label}${languageInputs(key,value)}</div>`;
    if(Array.isArray(value)) return `<div class="field rep" data-k="${e(key)}">${label}<div class="rep-items">${join(value.map(item=>repeater(item,key)))}</div><template>${repeater(blankLike(value[0] ?? {ar:'',en:''}),key)}</template><button type="button" class="btn ghost add">+ إضافة</button></div>`;
    if(value && typeof value==='object') return `<div class="group" data-k="${e(key)}">${inList ? '' : `<h3>${e(labels[key] ?? key)}</h3>`}${join(Object.entries(value).map(([key,value])=>render(key,value)))}</div>`;
    const services=Object.fromEntries(content.services.map(s=>[s.slug,s.name.ar]));
    if(key==='group') return `<div class="field">${label}${select(key,value,Object.fromEntries(content.service_groups.map(g=>[g.id,g.title.ar])))}</div>`;
    if(key==='_slug') return `<div class="field">${select('_',value,services)}</div>`;
    if(key==='link') return `<div class="field">${label}${select(key,value,services)}</div>`;
    if(key==='icon') return `<div class="field" >${label}${select(key,value,iconChoices)}</div>`;
    if(key==='hero_video') return `<div class="field">${label}${select(key,value,{[value]:value,animation:'رسوم متحركة خفيفة (الافتراضي، بدون ملف فيديو)',...Object.fromEntries(assets.filter(a=>/\.(mp4|webm)$/.test(a)).map(a=>[a,a]))})}<span class="muted small">ارفع فيديو جديدًا من «مكتبة الصور والفيديو» ثم اختره هنا.</span></div>`;
    if(key==='image' || key.endsWith('_image') || key==='hero_poster') return `<div class="field">${label}<div class="img-pick"><img src="../${e(value)}" alt="">${select(key,value,{[value]:value,...Object.fromEntries(assets.filter(a=>/\.(svg|png|jpe?g|webp|gif)$/.test(a)).map(a=>[a,a]))})}</div><span class="muted small">ارفع صورك من صفحة «مكتبة الصور» ثم اخترها هنا.</span></div>`;
    return `<div class="field">${label}<input type="text" data-k="${e(key)}"${['phone','email','cr','date','value','suffix','partners_number','linkedin','x','instagram'].includes(key) ? ' dir="ltr"' : ''} value="${e(value)}"></div>`;
  }
  return render;
}
