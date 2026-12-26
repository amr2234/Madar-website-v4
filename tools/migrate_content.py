# One-off: reshape content.json for the new (namaatec-style) layout. Keeps all existing company data.
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = ROOT + '/data/content.json'
c = json.load(open(F))
L = lambda ar, en: {'ar': ar, 'en': en}
IMG = lambda n: f'assets/img/stock/{n}.svg'

c['site'].pop('short_name', None); c['site'].pop('subtitle', None)
c['site']['talk_label'] = L('تحدث معنا', 'Talk to us')
c['site']['social'] = {'linkedin': '#', 'x': '#', 'instagram': '#'}

old = c['home']
c['home'] = {
    'slides': [
        {'eyebrow': L('شريكك في التحول الرقمي', 'Your digital transformation partner'),
         'title': L('تقنيات ذكية تدور حول أعمالك', 'Smart technologies that orbit your business'),
         'text': old['hero_text'], 'button': L('اكتشف خدماتنا', 'Discover our services'), 'image': IMG('hero-1')},
        {'eyebrow': L('حلول متكاملة من الاستشارة إلى التشغيل', 'From advisory to operations'),
         'title': L('شريك تقنية المعلومات المفضل لعملائنا', 'The IT partner of choice for our clients'),
         'text': L('نجمع الخبرة الاستشارية والقدرة التقنية في فريق واحد، لنقدم حلولًا موثوقة تعزز الكفاءة وتدعم نمو أعمالك.',
                   'We combine advisory expertise and technical capability in one team, delivering reliable solutions that improve efficiency and support your growth.'),
         'button': L('اطلب استشارة', 'Request a consultation'), 'image': IMG('hero-2')},
    ],
    'intro_title': L('خدمات تقنية المعلومات والتحول الرقمي في المملكة', 'IT services and digital transformation in Saudi Arabia'),
    'intro_text': L('نلتزم بتقديم حلول تقنية متقدمة وآمنة وموثوقة تمكّن عملاءنا من تحقيق أهدافهم، بالجمع بين الابتكار والخبرة والالتزام بأعلى معايير الجودة.',
                    'We deliver advanced, secure and reliable technology solutions that help our clients reach their goals, combining innovation, expertise and the highest quality standards.'),
    'rings': [{'value': '23', 'label': L('خدمة تقنية', 'Technology services')}, {'value': '6', 'label': L('قطاعات نخدمها', 'Sectors we serve')}],
    'features': [
        {'icon': 'puzzle', 'title': L('حلول متكاملة', 'Integrated solutions'), 'text': L('من الاستشارة إلى التنفيذ والتشغيل، جهة واحدة تربط كل الأجزاء.', 'From advisory to delivery and operations, one partner connecting every part.')},
        {'icon': 'globe', 'title': L('معايير عالمية', 'Global standards'), 'text': L('نعمل وفق أطر معروفة عالميًا مثل TOGAF وITIL وCMMI.', 'We work to recognised frameworks such as TOGAF, ITIL and CMMI.')},
        {'icon': 'users', 'title': L('خبرات متخصصة', 'Specialist expertise'), 'text': L('فرق تجمع الخبرة الاستشارية والتقنية في كل مجال نعمل فيه.', 'Teams that combine advisory and technical depth in every field.')},
        {'icon': 'landmark', 'title': L('معرفة بالقطاعات', 'Sector knowledge'), 'text': L('خبرة في العمل مع الجهات الحكومية والأكاديمية والشركات.', 'Experience working with government, academic and private organisations.')},
    ],
    'stats': [
        {'value': '23', 'suffix': '+', 'label': L('خدمة وحل تقني', 'Services & solutions')},
        {'value': '8', 'suffix': '+', 'label': L('جهات حكومية وأكاديمية', 'Government & academic clients')},
        {'value': '8', 'suffix': '+', 'label': L('شركاء تقنيون عالميون', 'Global technology partners')},
    ],
    'services_eyebrow': L('خدماتنا', 'Our services'), 'services_title': L('الخدمات التي نقدمها', 'Services we offer'),
    'services_text': old['services_text'], 'learn_more': L('اعرف المزيد', 'Learn more'), 'all_services': L('تصفح جميع خدماتنا', 'Explore all our services'),
    'products_eyebrow': L('منتجاتنا', 'Our products'), 'products_title': L('منصات رقمية جاهزة لأعمالك', 'Digital platforms ready for your business'),
    'products_text': L('منصات طوّرناها لتسريع التحول الرقمي، قابلة للتخصيص حسب احتياج كل جهة.', 'Platforms we built to speed up digital transformation, tailored to each organisation.'),
    'products': [
        {'tag': L('التحول الرقمي', 'Digital transformation'), 'title': L('المنصة المتكاملة', 'Integrated Platform'),
         'text': L('منصة واحدة تجمع الخدمات والإجراءات والبيانات، وتربط الأنظمة الداخلية في تجربة موحدة.', 'One platform that brings services, workflows and data together and connects internal systems in a single experience.'),
         'chips': [L('بوابة خدمات', 'Service portal'), L('إدارة الإجراءات', 'Workflow management'), L('لوحات مؤشرات', 'Dashboards')], 'image': IMG('platform'), 'link': 'integrated-platform'},
        {'tag': L('التدريب والتأهيل', 'Training'), 'title': L('منصة التدريب عن بُعد', 'Online Training Platform'),
         'text': L('بيئة تدريب رقمية لإدارة البرامج والمتدربين والاختبارات والشهادات من مكان واحد.', 'A digital learning environment to manage programmes, trainees, assessments and certificates in one place.'),
         'chips': [L('برامج تدريبية', 'Programmes'), L('اختبارات', 'Assessments'), L('شهادات', 'Certificates')], 'image': IMG('training'), 'link': 'online-training'},
        {'tag': L('المرافق الذكية', 'Smart facilities'), 'title': L('منصة إدارة المرافق', 'Facility Management Platform'),
         'text': L('إدارة الأصول وطلبات الصيانة والعقود ومؤشرات الأداء للمباني والمرافق رقميًا.', 'Digitally manage assets, maintenance requests, contracts and KPIs for buildings and facilities.'),
         'chips': [L('الأصول', 'Assets'), L('الصيانة', 'Maintenance'), L('مؤشرات الأداء', 'KPIs')], 'image': IMG('facility'), 'link': 'facility-management'},
    ],
    'view_details': L('عرض التفاصيل', 'View details'), 'all_products': L('تصفح جميع الحلول', 'Explore all solutions'),
    'testimonials_eyebrow': L('آراء العملاء', 'Testimonials'), 'testimonials_title': L('ماذا يقول عملاؤنا', 'What our clients say'),
    'testimonials': [
        {'name': L('[اسم الجهة]', '[Organisation name]'), 'role': L('[اسم ومنصب صاحب الرأي]', '[Name and title]'),
         'text': L('[نص تجريبي: يُستبدل برأي عميل حقيقي من لوحة التحكم. اكتب هنا ما قاله العميل عن تجربته في العمل مع مدار وجودة الخدمة والنتائج.]', '[Sample text: replace with a real client testimonial from the control panel.]')},
        {'name': L('[اسم الجهة]', '[Organisation name]'), 'role': L('[اسم ومنصب صاحب الرأي]', '[Name and title]'),
         'text': L('[نص تجريبي: يُستبدل برأي عميل حقيقي من لوحة التحكم. يمكن إضافة أكثر من رأي، وسيظهر كل رأي في شريحة مستقلة.]', '[Sample text: replace with a real client testimonial. You can add as many as you like.]')},
    ],
    'partners_number': '8+', 'partners_label': L('شركاء تقنيون موثوقون', 'Trusted technology partners'),
    'partners_text': L('نعمل مع كبرى الشركات التقنية العالمية لنقدم لعملائنا أفضل الحلول.', 'We work with leading global technology companies to bring our clients the best solutions.'),
    'process_eyebrow': L('منهجية العمل', 'Our approach'), 'process_title': L('إطار عمل متكامل للتنفيذ', 'A structured delivery framework'),
    'process_text': L('نطبق منهجية واضحة في كل مشروع، متوافقة مع متطلبات الهيئة الوطنية للأمن السيبراني وهيئة الحكومة الرقمية.', 'We follow a clear method on every project, aligned with NCA and DGA requirements.'),
    'cta_title': L('تبحث عن شراكة تقنية من الطراز الأول؟', 'Looking for a first-class technology partner?'),
    'cta_text': L('تحدث مع فريقنا، ونقترح عليك الحل المناسب وخطة واضحة للتنفيذ.', 'Talk to our team and we will propose the right solution with a clear plan.'),
    'cta_button': L('اطلب مكالمة', 'Request a call'),
    'projects_eyebrow': L('أحدث المشاريع', 'Latest projects'), 'projects_title': L('أحدث المشاريع المنجزة', 'Recently completed projects'),
    'projects_text': L('نماذج من المشاريع التي نفذناها في القطاعات الحكومية والتعليمية والخاصة.', 'Examples of projects we delivered across government, education and the private sector.'),
    'all_projects': L('عرض جميع المشاريع', 'View all projects'),
    'news_eyebrow': L('أحدث المستجدات', 'Latest updates'), 'news_title': L('الأخبار والتحديثات', 'News & updates'),
    'read_more': L('اقرأ المزيد', 'Read more'), 'all_news': L('عرض جميع الأخبار', 'View all news'),
    'vision_title': old['vision_title'], 'vision_text': old['vision_text'],
    'industries_eyebrow': old['industries_eyebrow'], 'industries_title': old['industries_title'], 'industries_text': old['industries_text'],
    'why_eyebrow': old['why_eyebrow'], 'why_title': old['why_title'], 'why_text': old['why_text'],
    'clients_eyebrow': old['clients_eyebrow'], 'clients_title': old['clients_title'], 'clients_text': old['clients_text'],
}
P = lambda tag_ar, tag_en, t_ar, t_en, x_ar, x_en, img: {'tag': L(tag_ar, tag_en), 'title': L(t_ar, t_en), 'text': L(x_ar, x_en), 'image': IMG(img)}
c['projects'] = [
    P('قطاع حكومي', 'Government', '[مشروع تجريبي] بوابة خدمات إلكترونية', '[Sample] E-services portal', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'platform'),
    P('قطاع التعليم', 'Education', '[مشروع تجريبي] منصة تدريب وتأهيل رقمية', '[Sample] Digital training platform', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'training'),
    P('مراكز البيانات', 'Data centers', '[مشروع تجريبي] مراقبة ذكية لمركز بيانات', '[Sample] Smart data center monitoring', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'datacenter'),
    P('الأمن السيبراني', 'Cybersecurity', '[مشروع تجريبي] تقييم وضبط الأمن السيبراني', '[Sample] Cybersecurity assessment', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'security'),
    P('البيانات', 'Data', '[مشروع تجريبي] تأسيس مكتب البيانات', '[Sample] Data office setup', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'data'),
    P('المدن الذكية', 'Smart cities', '[مشروع تجريبي] حلول مبانٍ ذكية', '[Sample] Smart building solutions', 'وصف مختصر للمشروع ونطاق العمل والنتائج. يُستبدل من لوحة التحكم.', 'Short description of scope and results. Replace from the control panel.', 'city'),
]
N = lambda d, t_ar, t_en, x_ar, x_en, img: {'date': d, 'title': L(t_ar, t_en), 'text': L(x_ar, x_en), 'image': IMG(img)}
c['news'] = [
    N('2026-12-20', 'مدار التقنيات الذكية تطلق هويتها وموقعها الجديد', 'Madar Smart Technologies launches its new identity and website',
      'أطلقت الشركة هويتها البصرية الجديدة وموقعها الإلكتروني، ليعكسا رؤيتها في تقديم تقنيات ذكية تدور حول أعمال عملائها. [نص تجريبي]', 'The company launched its new visual identity and website. [Sample text]', 'news-1'),
    N('2026-11-15', '[خبر تجريبي] مشاركة مدار في معرض تقني', '[Sample] Madar at a technology exhibition',
      'نص تجريبي للخبر يُستبدل من لوحة التحكم بتفاصيل الحدث والصور. [نص تجريبي]', 'Sample news text to replace from the control panel.', 'news-2'),
    N('2026-10-01', '[خبر تجريبي] توقيع اتفاقية شراكة تقنية', '[Sample] Technology partnership agreement',
      'نص تجريبي للخبر يُستبدل من لوحة التحكم بتفاصيل الاتفاقية والجهات المشاركة. [نص تجريبي]', 'Sample news text to replace from the control panel.', 'news-3'),
]
c['pages'] = {
    'about_title': L('عن مدار', 'About Madar'), 'services_title': L('خدماتنا', 'Our services'), 'sectors_title': L('القطاعات والعملاء', 'Sectors & clients'),
    'projects_title': L('المشاريع', 'Projects'), 'news_title': L('الأخبار والتحديثات', 'News & updates'), 'contact_title': L('تواصل معنا', 'Contact us'),
    'about_image': IMG('about'), 'value_image': IMG('value'),
}
c['contact']['info_text'] = L('يسعدنا تواصلك معنا للاستفسار عن خدماتنا أو طلب عرض. فريقنا جاهز للرد خلال أوقات العمل.', 'We are happy to hear from you about our services or a proposal. Our team replies during working hours.')
c['contact']['form_eyebrow'] = L('هل لديك استفسار؟', 'Have a question?')
c['contact']['form_title'] = L('أرسل لنا رسالة', 'Send us a message')
for k in ['hero_badge']: pass
json.dump(c, open(F, 'w'), ensure_ascii=False, indent=2)
print('ok', list(c.keys()))
