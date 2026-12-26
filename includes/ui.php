<?php
// Madar Smart Technologies – shared layout components (namaatec-style structure, Madar identity)
require __DIR__ . '/icons.php';

function ic(string $n, int $s = 24, string $col = 'currentColor', float $w = 1.8): string {
    if ($n === 'arrow') $n = lang() === 'ar' ? 'arrowl' : 'arrowr';
    if ($n === 'arrowback') $n = lang() === 'ar' ? 'arrowr' : 'arrowl';
    $p = ICONS[$n] ?? ICONS['check'];
    return '<svg class="ic" viewBox="0 0 24 24" width="' . $s . '" height="' . $s . '" fill="none" stroke="' . $col . '" stroke-width="' . $w . '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $p . '</svg>';
}
function tt(string $ar, string $en): string { return lang() === 'ar' ? $ar : $en; }
function other_lang($v): string { if (!is_array($v)) return ''; return (string)($v[lang() === 'ar' ? 'en' : 'ar'] ?? ''); }
function img_src(string $p): string { return preg_match('#^(assets/img/[A-Za-z0-9/_.-]+|uploads/[A-Za-z0-9/_.-]+)$#', $p) ? $p : 'assets/img/stock/hero-1.svg'; }
function num(string $n): string { return $n; }
function vid_src(string $p): string { return preg_match('#^(assets/video|uploads/videos)/[A-Za-z0-9_.-]+\.(mp4|webm)$#', $p) ? $p : ''; }
function fmt_date(string $d): array {
    $ts = strtotime($d) ?: time();
    $ar = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    $m = (int)date('n', $ts) - 1;
    return [date('d', $ts), lang() === 'ar' ? $ar[$m] : date('M', $ts), date('Y', $ts)];
}

/* ---------- services helpers ---------- */
function all_services(): array { return array_values(array_filter((array)c('services'), 'is_array')); }
function service_by_slug(string $slug): ?array { foreach (all_services() as $s) if (($s['slug'] ?? '') === $slug) return $s; return null; }
function group_by_id(string $id): ?array { foreach ((array)c('service_groups') as $g) if (($g['id'] ?? '') === $id) return $g; return null; }
function services_in_group(string $id): array { return array_values(array_filter(all_services(), fn($s) => ($s['group'] ?? '') === $id)); }
function service_url(string $slug, ?string $l = null): string { return url('service', $l) . (str_contains(url('service', $l), '?') ? '&' : '?') . 's=' . rawurlencode($slug); }
function request_url(string $slug = ''): string { $u = url('contact'); return $u . ($slug !== '' ? (str_contains($u, '?') ? '&' : '?') . 'service=' . rawurlencode($slug) : '') . '#form'; }

/* ---------- head, top bar, header ---------- */
function page_head(string $title, string $page): void {
    $l = lang(); $dir = $l === 'ar' ? 'rtl' : 'ltr';
    echo '<!doctype html><html lang="' . $l . '" dir="' . $dir . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<title>' . e($title) . '</title><meta name="description" content="' . ct('site.meta_description') . '">';
    echo '<link rel="icon" href="assets/img/logo/madar-color-icon.svg" type="image/svg+xml">';
    echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>';
    echo '<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet">';
    echo '<link rel="stylesheet" href="assets/css/style.css"></head><body class="page-' . e($page) . '">';
    echo '<a class="skip" href="#main">' . tt('تخطَّ إلى المحتوى', 'Skip to content') . '</a>';
}
function lang_switch_url(string $page): string {
    $alt = lang() === 'ar' ? 'en' : 'ar';
    if ($page === 'service' && !empty($GLOBALS['current_service'])) return service_url((string)$GLOBALS['current_service']['slug'], $alt);
    return url($page, $alt);
}
function topbar(string $page): void {
    echo '<div class="topbar"><div class="container topbar-in">';
    echo '<div class="tb-items"><span class="tb-item">' . ic('pin', 16) . '<span>' . ct('site.address_full') . '</span></span>';
    echo '<a class="tb-item" href="tel:' . e(preg_replace('/\s+/', '', t(c('site.phone')))) . '">' . ic('phone', 16) . '<span dir="ltr">' . ct('site.phone') . '</span></a>';
    echo '<a class="tb-item" href="mailto:' . ct('site.email') . '">' . ic('mail', 16) . '<span>' . ct('site.email') . '</span></a></div>';
    echo '<div class="tb-items"><a class="tb-item" href="' . e(url('contact', null, '#form')) . '">' . ct('site.talk_label') . '</a>';
    echo '<a class="tb-item tb-lang" href="' . e(lang_switch_url($page)) . '" lang="' . (lang() === 'ar' ? 'en' : 'ar') . '">' . (lang() === 'ar' ? 'English' : 'عربي') . '</a></div>';
    echo '</div></div>';
}
function nav_items(): array {
    $groups = [];
    foreach ((array)c('service_groups') as $g) $groups[] = [t($g['title']), url('services', null, '#' . $g['id'])];
    $groups[] = [tt('جميع الخدمات', 'All services'), url('services')];
    $prods = [];
    foreach ((array)c('home.products') as $p) $prods[] = [t($p['title']), service_url((string)$p['link'])];
    return [
        ['home', tt('الرئيسية', 'Home'), url('home'), []],
        ['about', tt('من نحن', 'About us'), url('about'), [[tt('عن مدار', 'About Madar'), url('about')], [tt('لماذا مدار', 'Why Madar'), url('about', null, '#why')], [tt('منهجية العمل', 'Our approach'), url('about', null, '#approach')], [tt('شركاء التقنية', 'Technology partners'), url('about', null, '#partners')]]],
        ['services', tt('الخدمات', 'Services'), url('services'), $groups],
        ['products', tt('المنتجات', 'Products'), url('home', null, '#products'), $prods],
        ['sectors', tt('القطاعات والمشاريع', 'Sectors & projects'), url('sectors'), [[tt('القطاعات', 'Sectors'), url('sectors')], [tt('العملاء', 'Clients'), url('sectors', null, '#clients')], [tt('المشاريع', 'Projects'), url('projects')]]],
        ['news', tt('المركز الإعلامي', 'Media center'), url('news'), [[tt('الأخبار والتحديثات', 'News & updates'), url('news')]]],
        ['contact', tt('تواصل معنا', 'Contact us'), url('contact'), []],
    ];
}
function site_nav(string $cur): void {
    $logo = 'assets/img/logo/madar-color-full.svg';
    echo '<header class="header" id="top"><div class="container header-in">';
    echo '<a class="brand" href="' . e(url('home')) . '"><img src="' . $logo . '" alt="' . ct('site.name') . '" width="114" height="64"></a>';
    echo '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mainnav" aria-label="' . tt('القائمة', 'Menu') . '">' . ic('menu', 26) . '</button>';
    echo '<nav class="mainnav" id="mainnav" aria-label="' . tt('القائمة الرئيسية', 'Main menu') . '"><ul>';
    foreach (nav_items() as [$key, $label, $href, $sub]) {
        $active = $key === $cur || ($cur === 'projects' && $key === 'sectors');
        echo '<li class="' . ($sub ? 'has-sub' : '') . ($active ? ' active' : '') . '"><a href="' . e($href) . '"' . ($active ? ' aria-current="page"' : '') . '>' . e($label) . ($sub ? ic('chevdown', 16) : '') . '</a>';
        if ($sub) {
            echo '<ul class="sub">';
            foreach ($sub as [$sl, $sh]) echo '<li><a href="' . e($sh) . '">' . e($sl) . '</a></li>';
            echo '</ul>';
        }
        echo '</li>';
    }
    echo '</ul><a class="btn btn-primary nav-cta" href="' . e(url('contact', null, '#form')) . '">' . ct('site.cta_button') . '</a></nav>';
    echo '</div></header><main id="main">';
}

/* ---------- building blocks ---------- */
function section_head(string $eyebrow, string $title, string $text = '', string $align = 'center', bool $dark = false, string $tag = 'h2'): string {
    $h = '<div class="sec-head ' . ($align === 'center' ? 'center' : 'start') . ($dark ? ' dark' : '') . '">';
    if ($eyebrow !== '') $h .= '<span class="eyebrow">' . e($eyebrow) . '</span>';
    $h .= '<' . $tag . ' class="sec-title">' . e($title) . '</' . $tag . '>';
    if ($align === 'center') $h .= '<span class="sec-line" aria-hidden="true"><i></i><b></b></span>';
    if ($text !== '') $h .= '<p class="sec-text">' . e($text) . '</p>';
    return $h . '</div>';
}
function page_banner(string $title, array $crumbs = []): void {
    echo '<section class="banner"><div class="banner-orbit" aria-hidden="true"></div><div class="container"><h1>' . e($title) . '</h1>';
    echo '<nav class="crumbs" aria-label="' . tt('مسار التنقل', 'Breadcrumb') . '"><a href="' . e(url('home')) . '">' . tt('الرئيسية', 'Home') . '</a>';
    foreach ($crumbs as [$l, $h]) echo '<span aria-hidden="true">/</span>' . ($h ? '<a href="' . e($h) . '">' . e($l) . '</a>' : '<span>' . e($l) . '</span>');
    echo '</nav></div></section>';
}
function btn(string $label, string $href, string $kind = 'primary', bool $arrow = false): string {
    return '<a class="btn btn-' . $kind . '" href="' . e($href) . '">' . e($label) . ($arrow ? ic('arrow', 18) : '') . '</a>';
}
function service_card(array $s): string {
    $g = group_by_id((string)($s['group'] ?? '')) ?? ['title' => ''];
    return '<article class="svc-card"><span class="svc-tab">' . ic((string)($s['icon'] ?? 'check'), 18) . '<span>' . e(t($g['title'])) . '</span></span>'
        . '<h3><a href="' . e(service_url((string)$s['slug'])) . '">' . e(t($s['name'])) . '</a></h3>'
        . '<p>' . e(t($s['summary'] ?? '')) . '</p>'
        . '<a class="svc-link" href="' . e(service_url((string)$s['slug'])) . '"><span>' . ct('home.learn_more') . '</span><i aria-hidden="true"></i>' . ic('arrow', 18) . '</a></article>';
}
function product_card(array $p): string {
    $h = '<article class="prod-card"><div class="prod-img"><img src="' . e(img_src((string)$p['image'])) . '" alt=""></div><div class="prod-body">';
    $h .= '<span class="pill">' . e(t($p['tag'])) . '</span><h3>' . e(t($p['title'])) . '</h3><p>' . e(t($p['text'])) . '</p><ul class="chips">';
    foreach ((array)($p['chips'] ?? []) as $ch) $h .= '<li>' . e(t($ch)) . '</li>';
    return $h . '</ul><a class="text-link" href="' . e(service_url((string)$p['link'])) . '">' . ct('home.view_details') . ic('arrow', 18) . '</a></div></article>';
}
function project_card(array $p, int $i): string {
    return '<article class="proj-card" id="p' . ($i + 1) . '"><div class="proj-img"><img src="' . e(img_src((string)$p['image'])) . '" alt=""><span class="pill pill-on">' . e(t($p['tag'])) . '</span></div>'
        . '<div class="proj-body"><h3>' . e(t($p['title'])) . '</h3><p>' . e(t($p['text'])) . '</p></div></article>';
}
function news_card(array $n, int $i, bool $full = false): string {
    [$d, $m, $y] = fmt_date((string)$n['date']);
    $h = '<article class="news-card" id="n' . ($i + 1) . '"><div class="news-img"><img src="' . e(img_src((string)$n['image'])) . '" alt=""><span class="date-badge"><b>' . e($d) . '</b><span>' . e($m) . ' ' . e($y) . '</span></span></div>';
    $h .= '<div class="news-body"><h3>' . e(t($n['title'])) . '</h3><p' . ($full ? '' : ' class="clamp"') . '>' . e(t($n['text'])) . '</p>';
    if (!$full) $h .= '<a class="text-link" href="' . e(url('news', null, '#n' . ($i + 1))) . '">' . ct('home.read_more') . ic('arrow', 18) . '</a>';
    return $h . '</div></article>';
}
function logo_marquee(string $key, string $label): string {
    $items = array_values(array_filter((array)c($key), fn($x) => is_array($x) && !empty($x['logo'])));
    if (!$items) return '';
    $one = '';
    foreach ($items as $it) $one .= '<li><img src="' . e($it['logo']) . '" alt="' . e(t($it['name'])) . '" title="' . e(t($it['name'])) . '"></li>';
    return '<div class="marquee" data-marquee aria-label="' . e($label) . '"><ul class="mq-track">' . $one . '</ul><ul class="mq-track" aria-hidden="true">' . $one . '</ul></div>';
}
function stats_row(array $stats, string $cls = ''): string {
    $h = '<div class="stats ' . $cls . '">';
    foreach ($stats as $s) $h .= '<div class="stat"><b dir="ltr"><span data-count="' . e((string)$s['value']) . '">' . e((string)$s['value']) . '</span>' . e((string)($s['suffix'] ?? '')) . '</b><span>' . e(t($s['label'])) . '</span></div>';
    return $h . '</div>';
}
function process_steps(): string {
    $h = '<ol class="steps">';
    foreach ((array)c('about.approach') as $i => $s) {
        $h .= '<li class="step"><span class="step-no">' . sprintf('%02d', $i + 1) . '</span><h3>' . e(t($s['title'])) . '</h3><p>' . e(t($s['text'])) . '</p></li>';
    }
    return $h . '</ol>';
}
function cta_band(): void {
    $stats = array_slice((array)c('home.stats'), 0, 2);
    echo '<section class="cta-band"><div class="container cta-in"><div class="cta-text"><h2>' . ct('home.cta_title') . '</h2><p>' . ct('home.cta_text') . '</p>'
        . btn(t(c('home.cta_button')), url('contact', null, '#form'), 'primary', true) . '</div>' . stats_row($stats, 'stats-light') . '</div></section>';
}
function why_grid(): string {
    $h = '<div class="why-grid">';
    foreach ((array)c('why') as $i => $w) {
        $h .= '<div class="why-item"><span class="why-ic">' . ic((string)$w['icon'], 26) . '</span><div><h3>' . e(t($w['title'])) . '</h3><p>' . e(t($w['text'])) . '</p></div></div>';
    }
    return $h . '</div>';
}
function contact_block(bool $withHead = true): void {
    $old = $GLOBALS['form_old'] ?? [];
    $err = $GLOBALS['form_error'] ?? '';
    $sent = isset($_GET['sent']);
    $pre = $old['service'] ?? '';
    if ($pre === '' && isset($_GET['service'])) { $ps = service_by_slug((string)$_GET['service']); if ($ps) $pre = t($ps['name']); }
    $v = fn($k) => e($old[$k] ?? '');
    echo '<section class="contact-sec" id="contact"><div class="container contact-grid">';
    echo '<div class="contact-info">' . section_head(tt('تواصل معنا', 'Contact'), t(c('contact.info_title')) ?: tt('معلومات التواصل', 'Contact information'), t(c('contact.info_text')), 'start');
    $items = [['phone', tt('اتصل بنا', 'Call us'), '<a dir="ltr" href="tel:' . e(preg_replace('/\s+/', '', t(c('site.phone')))) . '">' . ct('site.phone') . '</a>'],
              ['pin', tt('موقعنا', 'Our location'), ct('site.address_full')],
              ['mail', tt('راسلنا', 'Email us'), '<a href="mailto:' . ct('site.email') . '">' . ct('site.email') . '</a>'],
              ['clock', tt('أوقات العمل', 'Working hours'), ct('site.hours')]];
    echo '<ul class="info-list">';
    foreach ($items as [$icn, $lab, $val]) echo '<li><span class="info-ic">' . ic($icn, 22) . '</span><div><span class="info-lab">' . e($lab) . '</span><span class="info-val">' . $val . '</span></div></li>';
    echo '</ul></div>';
    echo '<div class="form-card" id="form"><span class="eyebrow">' . ct('contact.form_eyebrow') . '</span><h2 class="form-title">' . ct('contact.form_title') . '</h2>';
    if ($sent) echo '<div class="alert ok" role="status"><b>' . ct('contact.success_title') . '</b><span>' . ct('contact.success_text') . '</span></div>';
    if ($err) echo '<div class="alert err" role="alert">' . e($err) . '</div>';
    echo '<form method="post" action="' . e(url('contact')) . '#form" class="cform" novalidate>';
    echo '<input type="hidden" name="ts" value="' . time() . '"><div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>';
    $f = function ($name, $label, $type = 'text', $req = false, $auto = '') use ($v) {
        return '<label class="fld"><span>' . e($label) . ($req ? ' <i aria-hidden="true">*</i>' : '') . '</span><input type="' . $type . '" name="' . $name . '" value="' . $v($name) . '"' . ($req ? ' required' : '') . ($auto ? ' autocomplete="' . $auto . '"' : '') . ($type === 'tel' || $type === 'email' ? ' dir="ltr"' : '') . '></label>';
    };
    echo '<div class="frow">' . $f('name', tt('الاسم', 'Name'), 'text', true, 'name') . $f('email', tt('البريد الإلكتروني', 'Email'), 'email', true, 'email') . '</div>';
    echo '<div class="frow">' . $f('phone', tt('رقم الجوال', 'Phone'), 'tel', false, 'tel') . $f('company', tt('الجهة / الشركة', 'Organisation'), 'text', false, 'organization') . '</div>';
    echo '<div class="frow">' . $f('subject', tt('الموضوع', 'Subject')) . '<label class="fld"><span>' . tt('الخدمة أو المنتج المطلوب', 'Service or product of interest') . '</span><select name="service"><option value="">' . tt('اختر', 'Select') . '</option>';
    foreach ((array)c('service_groups') as $g) {
        echo '<optgroup label="' . e(t($g['title'])) . '">';
        foreach (services_in_group((string)$g['id']) as $s) { $sv = t($s['name']); echo '<option value="' . e($sv) . '"' . ($pre === $sv ? ' selected' : '') . '>' . e($sv) . '</option>'; }
        echo '</optgroup>';
    }
    echo '<option value="' . tt('أخرى', 'Other') . '">' . tt('أخرى', 'Other') . '</option></select></label></div>';
    echo '<label class="fld"><span>' . tt('الرسالة', 'Message') . ' <i aria-hidden="true">*</i></span><textarea name="message" rows="5" required>' . $v('message') . '</textarea></label>';
    echo '<button class="btn btn-primary btn-block" type="submit">' . ic('send', 18) . tt('تواصل معنا', 'Get in touch') . '</button></form></div>';
    echo '</div></section>';
}
function site_footer(): void {
    echo '</main><footer class="footer"><div class="footer-deco" aria-hidden="true"></div><div class="container footer-grid">';
    echo '<div class="f-about"><img src="assets/img/logo/madar-dark-bg-full.svg" alt="' . ct('site.name') . '" width="142" height="80"><p>' . ct('site.footer_about') . '</p>';
    echo '<p class="f-hours">' . ic('clock', 18) . '<span>' . ct('site.hours') . '</span></p></div>';
    echo '<div><h2 class="f-title">' . tt('عن الشركة', 'Our company') . '</h2><ul class="f-links">';
    foreach ([[tt('نبذة عن الشركة', 'About Madar'), url('about')], [tt('لماذا مدار', 'Why Madar'), url('about', null, '#why')], [tt('شركاء التقنية', 'Technology partners'), url('about', null, '#partners')], [tt('القطاعات والعملاء', 'Sectors & clients'), url('sectors')], [tt('المشاريع', 'Projects'), url('projects')], [tt('الأخبار والتحديثات', 'News & updates'), url('news')], [tt('تواصل معنا', 'Contact us'), url('contact')]] as [$l, $h]) echo '<li><a href="' . e($h) . '">' . e($l) . '</a></li>';
    echo '</ul></div><div><h2 class="f-title">' . tt('خدماتنا', 'Our services') . '</h2><ul class="f-links">';
    foreach ((array)c('service_groups') as $g) echo '<li><a href="' . e(url('services', null, '#' . $g['id'])) . '">' . e(t($g['title'])) . '</a></li>';
    foreach ((array)c('home.products') as $p) echo '<li><a href="' . e(service_url((string)$p['link'])) . '">' . e(t($p['title'])) . '</a></li>';
    echo '</ul></div><div><h2 class="f-title">' . tt('تواصل مع مدار', 'Get in touch') . '</h2><ul class="f-contact">';
    echo '<li>' . ic('phone', 18) . '<a dir="ltr" href="tel:' . e(preg_replace('/\s+/', '', t(c('site.phone')))) . '">' . ct('site.phone') . '</a></li>';
    echo '<li>' . ic('mail', 18) . '<a href="mailto:' . ct('site.email') . '">' . ct('site.email') . '</a></li>';
    echo '<li>' . ic('pin', 18) . '<span>' . ct('site.address_full') . '</span></li></ul><div class="social">';
    foreach (['linkedin' => 'LinkedIn', 'instagram' => 'Instagram', 'x' => 'X'] as $k => $n) {
        $href = (string)c('site.social.' . $k);
        if ($href === '') continue;
        echo '<a href="' . e($href) . '" aria-label="' . $n . '" rel="noopener">' . ic($k === 'x' ? 'xlogo' : $k, 18) . '</a>';
    }
    echo '</div></div></div><div class="footer-bottom"><div class="container fb-in"><span>© ' . date('Y') . ' ' . ct('site.name') . ' · ' . tt('جميع الحقوق محفوظة', 'All rights reserved') . '</span><span>' . tt('السجل التجاري', 'C.R.') . ' <span dir="ltr">' . ct('site.cr') . '</span></span></div></div></footer>';
    echo '<script src="assets/js/site.js" defer></script></body></html>';
}
