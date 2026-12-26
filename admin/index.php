<?php
/* Madar Smart Technologies – Control panel */
declare(strict_types=1);
require dirname(__DIR__) . '/includes/bootstrap.php';

ini_set('session.use_strict_mode', '1');
session_name('madar_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

const ADMIN_FILE = DATA . '/admin.json';
const CONTENT_FILE = DATA . '/content.json';
const MSG_FILE = DATA . '/messages.json';
const SETTINGS_FILE = DATA . '/settings.json';
const ATTEMPTS_FILE = DATA . '/login_attempts.json';
const BACKUP_DIR = DATA . '/backups';
const LOGO_DIR = ROOT . '/uploads/logos';
const IMAGE_DIR = ROOT . '/uploads/images';
const VIDEO_DIR = ROOT . '/uploads/videos';

function csrf(): string { if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32)); return $_SESSION['csrf']; }
function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . csrf() . '">'; }
function check_csrf(): void { if (!hash_equals($_SESSION['csrf'] ?? '', (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Invalid request token. Please reload the page.'); } }
function flash(string $msg, string $type = 'ok'): void { $_SESSION['flash'] = [$msg, $type]; }
function go(string $q): void { header('Location: index.php' . ($q ? '?' . $q : ''), true, 303); exit; }
function logged_in(): bool { return !empty($_SESSION['admin']) && ($_SESSION['ua'] ?? '') === hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? ''); }
function ip_key(): string { return hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''); }

/* ---------- labels for the content editor ---------- */
const LABELS = [
 'site'=>'بيانات الشركة','name'=>'اسم الشركة','short_name'=>'الاسم المختصر (في الشعار)','subtitle'=>'السطر الثاني في الشعار','footer_about'=>'نبذة التذييل',
 'phone'=>'رقم الهاتف','email'=>'البريد الإلكتروني','address'=>'العنوان (مختصر)','address_full'=>'العنوان (كامل)','hours'=>'أوقات العمل','cr'=>'رقم السجل التجاري',
 'cta_button'=>'زر «اطلب استشارة»','meta_description'=>'وصف الموقع لمحركات البحث',
 'hero_badge'=>'الشارة أعلى العنوان','hero_title'=>'العنوان الرئيسي (الجزء الأول)','hero_title_highlight'=>'العنوان الرئيسي (الجزء الملوّن)','hero_text'=>'النص تحت العنوان','hero_secondary'=>'الزر الثاني',
 'values'=>'القيم','clients_eyebrow'=>'عنوان صغير: العملاء','clients_title'=>'عنوان قسم العملاء','clients_text'=>'نص قسم العملاء',
 'services_eyebrow'=>'عنوان صغير: الخدمات','services_title'=>'عنوان قسم الخدمات','services_text'=>'نص قسم الخدمات','learn_more'=>'رابط «اعرف المزيد»',
 'partners_eyebrow'=>'عنوان صغير: الشركاء','partners_title'=>'عنوان قسم الشركاء','partners_text'=>'نص قسم الشركاء',
 'why_eyebrow'=>'عنوان صغير: لماذا مدار','why_title'=>'عنوان «لماذا مدار»','why_text'=>'نص «لماذا مدار»','why_points'=>'أسباب «لماذا مدار»',
 'steps_eyebrow'=>'عنوان صغير: كيف نعمل','steps_title'=>'عنوان «كيف نعمل»','steps'=>'خطوات العمل',
 'sectors_eyebrow'=>'عنوان صغير: القطاعات','sectors_title'=>'عنوان القطاعات','sectors_text'=>'نص القطاعات','sectors'=>'القطاعات',
 'vision_title'=>'عنوان قسم الرؤية','vision_text'=>'نص قسم الرؤية','title'=>'العنوان','text'=>'النص','primary'=>'الزر الأول','secondary'=>'الزر الثاني',
 'deliver_label'=>'عنوان «ما نقدمه»','request_label'=>'رابط «اطلب هذه الخدمة»','icon'=>'الأيقونة','summary'=>'الوصف','items'=>'ما نقدمه (بنود)',
 'story_eyebrow'=>'عنوان صغير: القصة','story_title'=>'عنوان القصة','story_p1'=>'الفقرة الأولى','story_p2'=>'الفقرة الثانية','vision_label'=>'عنوان الرؤية','vision'=>'نص الرؤية',
 'mission_label'=>'عنوان الرسالة','mission'=>'نص الرسالة','values_eyebrow'=>'عنوان صغير: القيم','values_title'=>'عنوان القيم',
 'service_groups'=>'مجموعات الخدمات','services_page'=>'نصوص صفحة الخدمات','services'=>'الخدمات','slug'=>'المعرّف في الرابط (حروف إنجليزية وشرطات)','group'=>'المجموعة',
 'objectives'=>'الأهداف الرئيسية','value'=>'القيمة المضافة','deliverables'=>'المخرجات والحلول','id'=>'معرّف المجموعة',
 'view_details'=>'زر «عرض التفاصيل»','request'=>'زر «اطلب الخدمة»','objectives_label'=>'عنوان «الأهداف»','value_label'=>'عنوان «القيمة المضافة»','deliverables_label'=>'عنوان «المخرجات»',
 'related_label'=>'عنوان «خدمات أخرى»','services_count'=>'كلمة «خدمات»','back'=>'رابط «كل الخدمات»','cta_title'=>'عنوان دعوة الطلب','cta_text'=>'نص دعوة الطلب',
 'all_services'=>'زر «عرض كل الخدمات»','industries_eyebrow'=>'عنوان صغير: القطاعات','industries_title'=>'عنوان القطاعات','industries_text'=>'نص القطاعات','industries'=>'القطاعات المستهدفة',
 'why'=>'مزايا «لماذا تختار مدار؟»','who_label'=>'عنوان صغير: من نحن','who_title'=>'عنوان «من نحن»','who_p1'=>'الفقرة الأولى','who_p2'=>'الفقرة الثانية',
 'what_label'=>'عنوان صغير: ماذا نقدم','what_title'=>'عنوان «ماذا نقدم»','what_text'=>'نص «ماذا نقدم»','approach_label'=>'عنوان صغير: المنهجية','approach_title'=>'عنوان المنهجية','approach'=>'خطوات المنهجية',
 'value_points'=>'نقاط القيمة المضافة','vmv_label'=>'عنوان قسم الرؤية والرسالة والقيم','cta'=>'الشريط السفلي (دعوة للتواصل)',
 'form_title'=>'عنوان النموذج',
 'talk_label'=>'رابط «تحدث معنا»','social'=>'روابط التواصل الاجتماعي','linkedin'=>'رابط LinkedIn','x'=>'رابط X (تويتر)','instagram'=>'رابط Instagram',
 'slides'=>'شرائح العرض الرئيسي','hero_video'=>'فيديو خلفية العرض الرئيسي','hero_poster'=>'صورة تظهر قبل تحميل الفيديو','eyebrow'=>'العنوان الصغير','button'=>'نص الزر','image'=>'الصورة',
 'intro_title'=>'عنوان قسم المقدمة (العنوان الرئيسي للصفحة)','intro_text'=>'نص المقدمة','rings'=>'الدوائر الرقمية','label'=>'الوصف','features'=>'المزايا الأربع',
 'stats'=>'الأرقام والإحصاءات','suffix'=>'اللاحقة (مثل +)','products_eyebrow'=>'عنوان صغير: المنتجات','products_title'=>'عنوان المنتجات','products_text'=>'نص المنتجات','products'=>'المنتجات',
 'tag'=>'التصنيف','chips'=>'الوسوم','link'=>'صفحة الخدمة المرتبطة','all_products'=>'زر «كل الحلول»',
 'testimonials_eyebrow'=>'عنوان صغير: آراء العملاء','testimonials_title'=>'عنوان آراء العملاء','testimonials'=>'آراء العملاء','role'=>'الاسم والمنصب',
 'partners_number'=>'رقم الشركاء الكبير','partners_label'=>'عنوان الشركاء',
 'process_eyebrow'=>'عنوان صغير: المنهجية','process_title'=>'عنوان المنهجية','process_text'=>'نص المنهجية',
 'cta_title'=>'عنوان شريط الدعوة','cta_text'=>'نص شريط الدعوة','projects_eyebrow'=>'عنوان صغير: المشاريع','projects_title'=>'عنوان المشاريع','projects_text'=>'نص المشاريع','all_projects'=>'زر «كل المشاريع»',
 'news_eyebrow'=>'عنوان صغير: الأخبار','news_title'=>'عنوان الأخبار','read_more'=>'رابط «اقرأ المزيد»','all_news'=>'زر «كل الأخبار»','date'=>'التاريخ (YYYY-MM-DD)',
 'projects'=>'المشاريع','news'=>'الأخبار','pages'=>'عناوين الصفحات وصورها','about_title'=>'عنوان صفحة «من نحن»','services_title'=>'عنوان صفحة الخدمات','sectors_title'=>'عنوان صفحة القطاعات',
 'contact_title'=>'عنوان صفحة التواصل','about_image'=>'صورة «من نحن»','value_image'=>'صورة إضافية','info_text'=>'نص معلومات التواصل','form_eyebrow'=>'العنوان الصغير فوق النموذج','contact'=>'نصوص التواصل','name'=>'الاسم','success_title'=>'عنوان رسالة النجاح','success_text'=>'نص رسالة النجاح','info_title'=>'عنوان بطاقة التواصل',
];
const ICON_CHOICES = ['transform'=>'تحول','layers'=>'طبقات','infinity'=>'تطوير مستمر','gear'=>'ترس','clipboard'=>'لوحة مهام','target'=>'هدف','shield'=>'درع','shieldcheck'=>'درع وعلامة صح','lock'=>'قفل','bulb'=>'فكرة','smile'=>'رضا','database'=>'بيانات','cart'=>'عربة تسوق','grid'=>'منصة','spark'=>'ذكاء اصطناعي','userplus'=>'توظيف','usercheck'=>'تقييم مرشحين','users'=>'فريق','graduation'=>'تعليم','city'=>'مدينة ذكية','building'=>'مبنى','robot'=>'روبوت','pulse'=>'مراقبة','sparkles'=>'تنظيف','sun'=>'طاقة شمسية','briefcase'=>'حقيبة أعمال','landmark'=>'جهة حكومية','server'=>'خوادم','cloud'=>'سحابة','headset'=>'دعم فني','code'=>'برمجة','puzzle'=>'تكامل','globe'=>'عالمي','chart'=>'نتائج','handshake'=>'شراكة','award'=>'تميز','check'=>'علامة صح'];
const SECTIONS = [
 'site'=>['بيانات الشركة',['site']],
 'home'=>['الصفحة الرئيسية',['home']],
 'services'=>['الخدمات والحلول',['service_groups','services','services_page']],
 'about'=>['من نحن ولماذا مدار',['about','why']],
 'sectors'=>['القطاعات',['industries']],
 'projects'=>['المشاريع',['projects']],
 'news'=>['الأخبار',['news']],
 'pages'=>['عناوين الصفحات والتواصل',['pages','contact']],
];
const PREVIEW = ['site'=>'contact','home'=>'','services'=>'services','about'=>'about','sectors'=>'sectors','projects'=>'projects','news'=>'news','pages'=>'contact'];
function video_choices(): array {
    $out = ['animation' => 'رسوم متحركة خفيفة (الافتراضي، بدون ملف فيديو)'];
    foreach (glob(ROOT . '/uploads/videos/*.{mp4,webm}', GLOB_BRACE) ?: [] as $f) $out['uploads/videos/' . basename($f)] = 'مرفوع: ' . basename($f);
    foreach (glob(ROOT . '/assets/video/*.{mp4,webm}', GLOB_BRACE) ?: [] as $f) $out['assets/video/' . basename($f)] = 'الفيديو الافتراضي: ' . basename($f);
    return $out;
}
function image_choices(): array {
    $out = [];
    foreach (glob(ROOT . '/uploads/images/*.{png,jpg,jpeg,webp,gif}', GLOB_BRACE) ?: [] as $f) $out['uploads/images/' . basename($f)] = 'مرفوعة: ' . basename($f);
    foreach (glob(ROOT . '/assets/img/stock/*.svg') ?: [] as $f) $out['assets/img/stock/' . basename($f)] = 'مؤقتة: ' . basename($f, '.svg');
    return $out;
}
function label(string $k): string { return LABELS[$k] ?? $k; }
function is_lang(array $v): bool { return array_key_exists('ar', $v) && array_key_exists('en', $v) && count($v) === 2 && !is_array($v['ar']); }
function is_list(array $v): bool { return $v === [] || array_keys($v) === range(0, count($v) - 1); }
function long_field(string $k, string $val): bool { return mb_strlen($val) > 70 || in_array($k, ['text','summary','hero_text','footer_about','meta_description','story_p1','story_p2','vision','mission','vision_text','why_text'], true); }

function lang_inputs(string $k, array $v): string {
    $long = long_field($k, (string)$v['ar'] . (string)$v['en']);
    $h = '<div class="pair">';
    foreach (['ar' => 'عربي', 'en' => 'English'] as $l => $lab) {
        $val = e((string)$v[$l]);
        $dir = $l === 'ar' ? 'rtl' : 'ltr';
        $h .= '<label class="lang"><span class="tag">' . $lab . '</span>' . ($long
            ? '<textarea data-k="' . $l . '" dir="' . $dir . '" rows="3">' . $val . '</textarea>'
            : '<input type="text" data-k="' . $l . '" dir="' . $dir . '" value="' . $val . '">') . '</label>';
    }
    return $h . '</div>';
}
function render_value(string $k, $v, bool $inList = false): string {
    $lab = $inList ? '' : '<div class="lbl">' . e(label($k)) . '</div>';
    if (is_array($v) && is_lang($v)) {
        return '<div class="field" data-k="' . e($k) . '">' . $lab . lang_inputs($k, $v) . '</div>';
    }
    if (is_array($v) && is_list($v)) {
        $sample = $v[0] ?? ['ar' => '', 'en' => ''];
        $blank = blank_like($sample);
        $h = '<div class="field rep" data-k="' . e($k) . '">' . $lab . '<div class="rep-items">';
        foreach ($v as $item) $h .= rep_item($item, $k);
        $h .= '</div><template>' . rep_item($blank, $k) . '</template><button type="button" class="btn ghost add">+ إضافة</button></div>';
        return $h;
    }
    if (is_array($v)) {
        $h = '<div class="group" data-k="' . e($k) . '">' . ($inList ? '' : '<h3>' . e(label($k)) . '</h3>');
        foreach ($v as $kk => $vv) $h .= render_value((string)$kk, $vv);
        return $h . '</div>';
    }
    if ($k === 'group') {
        $h = '<div class="field">' . $lab . '<select data-k="group">';
        foreach ((array)(content()['service_groups'] ?? []) as $g) $h .= '<option value="' . e($g['id']) . '"' . ($g['id'] === $v ? ' selected' : '') . '>' . e($g['title']['ar'] ?? $g['id']) . '</option>';
        return $h . '</select></div>';
    }
    if ($k === '_slug') {
        $h = '<div class="field"><select data-k="_">';
        foreach ((array)(content()['services'] ?? []) as $sv) $h .= '<option value="' . e($sv['slug']) . '"' . ($sv['slug'] === $v ? ' selected' : '') . '>' . e($sv['name']['ar'] ?? $sv['slug']) . '</option>';
        return $h . '</select></div>';
    }
    if ($k === 'hero_video') {
        $h = '<div class="field">' . $lab . '<select data-k="hero_video">';
        $ch = video_choices(); if (!isset($ch[(string)$v])) $ch = [(string)$v => (string)$v] + $ch;
        foreach ($ch as $p => $l) $h .= '<option value="' . e($p) . '"' . ($p === $v ? ' selected' : '') . '>' . e($l) . '</option>';
        return $h . '</select><span class="muted small">ارفع فيديو جديدًا من «مكتبة الصور والفيديو» ثم اختره هنا.</span></div>';
    }
    if ($k === 'image' || str_ends_with($k, '_image') || $k === 'hero_poster') {
        $h = '<div class="field">' . $lab . '<div class="img-pick"><img src="../' . e((string)$v) . '" alt=""><select data-k="' . e($k) . '">';
        $ch = image_choices(); if (!isset($ch[(string)$v])) $ch = [(string)$v => (string)$v] + $ch;
        foreach ($ch as $p => $l) $h .= '<option value="' . e($p) . '"' . ($p === $v ? ' selected' : '') . '>' . e($l) . '</option>';
        return $h . '</select></div><span class="muted small">ارفع صورك من صفحة «مكتبة الصور» ثم اخترها هنا.</span></div>';
    }
    if ($k === 'link') {
        $h = '<div class="field">' . $lab . '<select data-k="link">';
        foreach ((array)(content()['services'] ?? []) as $sv) $h .= '<option value="' . e($sv['slug']) . '"' . ($sv['slug'] === $v ? ' selected' : '') . '>' . e($sv['name']['ar'] ?? $sv['slug']) . '</option>';
        return $h . '</select></div>';
    }
    if ($k === 'icon') {
        $h = '<div class="field" >' . $lab . '<select data-k="icon">';
        foreach (ICON_CHOICES as $ik => $il) $h .= '<option value="' . $ik . '"' . ($ik === $v ? ' selected' : '') . '>' . e($il) . '</option>';
        return $h . '</select></div>';
    }
    $dir = in_array($k, ['phone','email','cr','date','value','suffix','partners_number','linkedin','x','instagram'], true) ? ' dir="ltr"' : '';
    return '<div class="field">' . $lab . '<input type="text" data-k="' . e($k) . '"' . $dir . ' value="' . e((string)$v) . '"></div>';
}
function rep_item($item, string $parent = ''): string {
    if (!is_array($item) && $parent === 'services') $inner = render_value('_slug', (string)$item, true);
    else $inner = (is_array($item) && is_lang($item)) ? '<div data-k="_">' . lang_inputs('x', $item) . '</div>' : render_value('_', $item, true);
    return '<div class="rep-item"><div class="rep-tools"><button type="button" class="up" title="أعلى">▲</button><button type="button" class="down" title="أسفل">▼</button><button type="button" class="del" title="حذف">✕</button></div>' . $inner . '</div>';
}
function blank_like($v) {
    if (is_array($v)) { if (is_list($v)) return [blank_like($v[0] ?? '')]; $o = []; foreach ($v as $k => $x) $o[$k] = blank_like($x); return $o; }
    return '';
}
/* Merge posted values onto the existing shape so unknown keys cannot be injected */
function sanitize_like($shape, $posted) {
    if (is_array($shape) && is_lang($shape)) {
        return ['ar' => mb_substr(trim((string)($posted['ar'] ?? '')), 0, 5000), 'en' => mb_substr(trim((string)($posted['en'] ?? '')), 0, 5000)];
    }
    if (is_array($shape) && is_list($shape)) {
        $tpl = $shape[0] ?? ['ar' => '', 'en' => ''];
        $out = [];
        foreach ((array)$posted as $p) { $out[] = sanitize_like($tpl, is_array($p) && array_key_exists('_', $p) ? $p['_'] : $p); }
        return $out;
    }
    if (is_array($shape)) {
        $out = [];
        foreach ($shape as $k => $v) $out[$k] = sanitize_like($v, is_array($posted) ? ($posted[$k] ?? null) : null);
        return $out;
    }
    $s = mb_substr(trim((string)($posted ?? '')), 0, 2000);
    return $s;
}
function backup_content(): void {
    if (!is_dir(BACKUP_DIR)) @mkdir(BACKUP_DIR, 0755, true);
    @copy(CONTENT_FILE, BACKUP_DIR . '/content-' . date('Ymd-His') . '.json');
    $files = glob(BACKUP_DIR . '/content-*.json') ?: [];
    rsort($files);
    foreach (array_slice($files, 30) as $old) @unlink($old);
}
function save_logo_upload(array $f): ?string {
    if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) return null;
    if ($f['size'] > 3 * 1024 * 1024) throw new RuntimeException('حجم الصورة أكبر من 3 ميجابايت.');
    $info = @getimagesize($f['tmp_name']);
    $types = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
    if (!$info || !isset($types[$info[2]])) throw new RuntimeException('صيغة الصورة غير مدعومة. استخدم PNG أو JPG أو WEBP.');
    if (!is_dir(LOGO_DIR)) @mkdir(LOGO_DIR, 0755, true);
    $name = 'logo-' . bin2hex(random_bytes(8)) . '.' . $types[$info[2]];
    if (!move_uploaded_file($f['tmp_name'], LOGO_DIR . '/' . $name)) throw new RuntimeException('تعذر حفظ الصورة. تحقق من صلاحيات مجلد uploads.');
    return 'uploads/logos/' . $name;
}

/* ---------- actions ---------- */
$action = $_POST['action'] ?? '';
$admin = json_read(ADMIN_FILE);

if (!$admin) {                                 // first run: create the admin account (only when data/allow_setup exists)
    if ($action === 'setup' && is_file(DATA . '/allow_setup')) {
        check_csrf();
        $u = trim((string)($_POST['user'] ?? '')); $p = (string)($_POST['pass'] ?? ''); $p2 = (string)($_POST['pass2'] ?? '');
        if ($u === '' || mb_strlen($p) < 10 || $p !== $p2) { flash('اكتب اسم مستخدم، وكلمة مرور لا تقل عن 10 أحرف، وأعد كتابتها مطابقة.', 'err'); go(''); }
        json_write(ADMIN_FILE, ['user' => $u, 'hash' => password_hash($p, PASSWORD_DEFAULT), 'created' => time()]);
        @unlink(DATA . '/allow_setup');
        session_regenerate_id(true); $_SESSION['admin'] = $u; $_SESSION['ua'] = hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? '');
        flash('تم إنشاء حساب المدير. مرحبًا بك في لوحة التحكم.'); go('');
    }
} elseif ($action === 'login') {
    check_csrf();
    $att = json_read(ATTEMPTS_FILE); $k = ip_key();
    $att = array_filter($att, fn($a) => time() - (int)$a['t'] < 900);
    $mine = array_filter($att, fn($a) => $a['ip'] === $k);
    if (count($mine) >= 5) { flash('محاولات دخول كثيرة. حاول بعد 15 دقيقة.', 'err'); go(''); }
    $ok = hash_equals((string)$admin['user'], trim((string)($_POST['user'] ?? ''))) && password_verify((string)($_POST['pass'] ?? ''), (string)$admin['hash']);
    if (!$ok) { $att[] = ['ip' => $k, 't' => time()]; json_write(ATTEMPTS_FILE, array_values($att)); usleep(400000); flash('اسم المستخدم أو كلمة المرور غير صحيحة.', 'err'); go(''); }
    json_write(ATTEMPTS_FILE, array_values(array_filter($att, fn($a) => $a['ip'] !== $k)));
    session_regenerate_id(true); $_SESSION['admin'] = $admin['user']; $_SESSION['ua'] = hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? '');
    go('');
} elseif ($action === 'logout') {
    check_csrf(); $_SESSION = []; session_destroy(); go('');
} elseif (logged_in() && $action !== '') {
    check_csrf();
    $content = content();
    try {
        switch ($action) {
            case 'save_section':
                $sec = (string)($_POST['section'] ?? '');
                if (!isset(SECTIONS[$sec])) throw new RuntimeException('قسم غير معروف.');
                $posted = json_decode((string)($_POST['payload'] ?? ''), true);
                if (!is_array($posted)) throw new RuntimeException('تعذر قراءة البيانات المرسلة.');
                backup_content();
                foreach (SECTIONS[$sec][1] as $key) {
                    if (isset($posted[$key]) && isset($content[$key])) $content[$key] = sanitize_like($content[$key], $posted[$key]);
                }
                if (isset($content['services']) && is_array($content['services'])) {      // keep service links valid
                    $seen = [];
                    foreach ($content['services'] as $i => $sv) {
                        $slug = strtolower(trim((string)($sv['slug'] ?? '')));
                        if ($slug === '') $slug = strtolower((string)($sv['name']['en'] ?? ''));
                        $slug = trim(preg_replace('/[^a-z0-9]+/', '-', $slug), '-');
                        if ($slug === '') $slug = 'service-' . ($i + 1);
                        $base = $slug; $n = 2; while (isset($seen[$slug])) $slug = $base . '-' . $n++;
                        $seen[$slug] = true; $content['services'][$i]['slug'] = $slug;
                    }
                }
                json_write(CONTENT_FILE, $content);
                flash('تم حفظ التعديلات ونشرها على الموقع.'); go('tab=' . $sec);
            case 'save_logos':
                $list = ($_POST['list'] ?? '') === 'partners' ? 'partners' : 'clients';
                $rows = json_decode((string)($_POST['payload'] ?? ''), true);
                if (!is_array($rows)) throw new RuntimeException('تعذر قراءة البيانات المرسلة.');
                $out = [];
                foreach ($rows as $i => $r) {
                    $logo = (string)($r['logo'] ?? '');
                    if (isset($_FILES['file_' . (int)($r['fi'] ?? -1)])) { $new = save_logo_upload($_FILES['file_' . (int)$r['fi']]); if ($new) $logo = $new; }
                    if (!preg_match('#^uploads/logos/[A-Za-z0-9._-]+$#', $logo)) continue;   // a logo is required
                    $out[] = ['name' => ['ar' => mb_substr(trim((string)($r['ar'] ?? '')), 0, 200), 'en' => mb_substr(trim((string)($r['en'] ?? '')), 0, 200)], 'logo' => $logo];
                }
                backup_content();
                $content[$list] = $out;
                json_write(CONTENT_FILE, $content);
                flash('تم حفظ الشعارات.'); go('tab=' . $list);
            case 'upload_image':
                $f = $_FILES['image'] ?? null;
                if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) throw new RuntimeException('اختر صورة لرفعها.');
                if ($f['size'] > 5 * 1024 * 1024) throw new RuntimeException('حجم الصورة أكبر من 5 ميجابايت.');
                $info = @getimagesize($f['tmp_name']);
                $types = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
                if (!$info || !isset($types[$info[2]])) throw new RuntimeException('صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WEBP.');
                if (!is_dir(IMAGE_DIR)) @mkdir(IMAGE_DIR, 0755, true);
                $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo((string)$f['name'], PATHINFO_FILENAME))), '-') ?: 'image';
                $name = substr($base, 0, 40) . '-' . bin2hex(random_bytes(3)) . '.' . $types[$info[2]];
                if (!move_uploaded_file($f['tmp_name'], IMAGE_DIR . '/' . $name)) throw new RuntimeException('تعذر حفظ الصورة. تحقق من صلاحيات مجلد uploads.');
                flash('تم رفع الصورة. اخترها الآن من حقل «الصورة» في القسم المطلوب.'); go('tab=images');
            case 'upload_video':
                $f = $_FILES['video'] ?? null;
                if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) throw new RuntimeException(($f['error'] ?? 0) === UPLOAD_ERR_INI_SIZE ? 'حجم الفيديو أكبر من الحد الذي تسمح به الاستضافة.' : 'اختر فيديو لرفعه.');
                if ($f['size'] > 30 * 1024 * 1024) throw new RuntimeException('حجم الفيديو أكبر من 30 ميجابايت. يُفضّل فيديو قصير (10–20 ثانية) بحجم أقل من 5 ميجابايت.');
                $head = (string)file_get_contents($f['tmp_name'], false, null, 0, 16);
                $ext = substr($head, 4, 4) === 'ftyp' ? 'mp4' : (substr($head, 0, 4) === "\x1A\x45\xDF\xA3" ? 'webm' : '');
                if ($ext === '') throw new RuntimeException('صيغة الفيديو غير مدعومة. استخدم MP4 أو WEBM.');
                if (!is_dir(VIDEO_DIR)) @mkdir(VIDEO_DIR, 0755, true);
                $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo((string)$f['name'], PATHINFO_FILENAME))), '-') ?: 'video';
                $name = substr($base, 0, 40) . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
                if (!move_uploaded_file($f['tmp_name'], VIDEO_DIR . '/' . $name)) throw new RuntimeException('تعذر حفظ الفيديو. تحقق من صلاحيات مجلد uploads/videos.');
                flash('تم رفع الفيديو. اختره الآن من حقل «فيديو خلفية العرض الرئيسي» في الصفحة الرئيسية.'); go('tab=images');
            case 'delete_video':
                $n = basename((string)($_POST['file'] ?? ''));
                if (preg_match('/^[a-z0-9-]+\.(mp4|webm)$/', $n) && is_file(VIDEO_DIR . '/' . $n)) @unlink(VIDEO_DIR . '/' . $n);
                flash('تم حذف الفيديو.'); go('tab=images');
            case 'delete_image':
                $n = basename((string)($_POST['file'] ?? ''));
                if (preg_match('/^[a-z0-9-]+\.(png|jpg|webp|gif)$/', $n) && is_file(IMAGE_DIR . '/' . $n)) @unlink(IMAGE_DIR . '/' . $n);
                flash('تم حذف الصورة.'); go('tab=images');
            case 'msg':
                $msgs = json_read(MSG_FILE); $id = (string)($_POST['id'] ?? ''); $op = (string)($_POST['op'] ?? '');
                foreach ($msgs as $i => $m) {
                    if (($m['id'] ?? '') !== $id) continue;
                    if ($op === 'delete') unset($msgs[$i]); else $msgs[$i]['read'] = ($op === 'read');
                }
                json_write(MSG_FILE, array_values($msgs)); go('tab=messages');
            case 'account':
                if (!password_verify((string)($_POST['current'] ?? ''), (string)$admin['hash'])) throw new RuntimeException('كلمة المرور الحالية غير صحيحة.');
                $settings = json_read(SETTINGS_FILE);
                $n = trim((string)($_POST['notify_email'] ?? ''));
                if ($n !== '' && !filter_var($n, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('بريد الإشعارات غير صحيح.');
                $settings['notify_email'] = $n; json_write(SETTINGS_FILE, $settings);
                $p = (string)($_POST['pass'] ?? '');
                if ($p !== '') {
                    if (mb_strlen($p) < 10 || $p !== (string)($_POST['pass2'] ?? '')) throw new RuntimeException('كلمة المرور الجديدة يجب ألا تقل عن 10 أحرف وأن تتطابق مع التأكيد.');
                    $admin['hash'] = password_hash($p, PASSWORD_DEFAULT); json_write(ADMIN_FILE, $admin);
                    session_regenerate_id(true);
                }
                flash('تم حفظ إعدادات الحساب.'); go('tab=account');
            case 'restore':
                $f = basename((string)($_POST['file'] ?? ''));
                $path = BACKUP_DIR . '/' . $f;
                if (!preg_match('/^content-\d{8}-\d{6}\.json$/', $f) || !is_file($path)) throw new RuntimeException('النسخة غير موجودة.');
                $d = json_decode((string)file_get_contents($path), true);
                if (!is_array($d)) throw new RuntimeException('النسخة تالفة.');
                backup_content(); json_write(CONTENT_FILE, $d);
                flash('تمت استعادة النسخة ' . $f . '.'); go('tab=account');
        }
    } catch (Throwable $ex) {
        flash($ex instanceof RuntimeException ? $ex->getMessage() : 'حدث خطأ غير متوقع.', 'err');
        go('tab=' . urlencode((string)($_GET['tab'] ?? $_POST['section'] ?? $_POST['list'] ?? '')));
    }
}

if (logged_in() && isset($_GET['export'])) {
    $msgs = json_read(MSG_FILE);
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="madar-messages-' . date('Ymd') . '.csv"');
    $out = fopen('php://output', 'w'); fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, ['التاريخ', 'الاسم', 'المنشأة', 'البريد', 'الجوال', 'الموضوع', 'الخدمة', 'الرسالة']);
    foreach (array_reverse($msgs) as $m) {
        $row = [date('Y-m-d H:i', (int)$m['time']), $m['name'] ?? '', $m['company'] ?? '', $m['email'] ?? '', $m['phone'] ?? '', $m['subject'] ?? '', $m['service'] ?? '', $m['message'] ?? ''];
        $row = array_map(fn($v) => preg_match('/^[=+\-@]/', (string)$v) ? "'" . $v : $v, $row);   // avoid spreadsheet formula injection
        fputcsv($out, $row);
    }
    exit;
}

/* ---------- views ---------- */
$tab = (string)($_GET['tab'] ?? 'site');
$flash = $_SESSION['flash'] ?? null; unset($_SESSION['flash']);
$unread = count(array_filter(json_read(MSG_FILE), fn($m) => empty($m['read'])));
?><!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>لوحة التحكم – مدار التقنيات الذكية</title>
<link rel="icon" href="../assets/img/logo/madar-color-icon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="admin.css">
</head><body>
<?php if (!$admin || !logged_in()): ?>
<main class="auth"><div class="auth-card">
<img src="../assets/img/logo/madar-color-full.svg" alt="" width="140" height="79">
<h1><?= $admin ? 'تسجيل الدخول' : 'إنشاء حساب المدير' ?></h1>
<p class="muted"><?= $admin ? 'لوحة تحكم موقع مدار التقنيات الذكية' : 'هذه أول مرة تفتح فيها لوحة التحكم. أنشئ اسم مستخدم وكلمة مرور قوية للمدير.' ?></p>
<?php if (!$admin && !is_file(DATA . '/allow_setup')): ?><div class="flash err">لإنشاء حساب مدير جديد، أنشئ ملفًا فارغًا باسم allow_setup داخل مجلد data على الاستضافة، ثم أعد تحميل هذه الصفحة.</div><?php endif; ?>
<?php if ($flash): ?><div class="flash <?= e($flash[1]) ?>"><?= e($flash[0]) ?></div><?php endif; ?>
<form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="<?= $admin ? 'login' : 'setup' ?>">
<label>اسم المستخدم<input type="text" name="user" required autocomplete="username"></label>
<label>كلمة المرور<input type="password" name="pass" required autocomplete="<?= $admin ? 'current-password' : 'new-password' ?>" <?= $admin ? '' : 'minlength="10"' ?>></label>
<?php if (!$admin): ?><label>تأكيد كلمة المرور<input type="password" name="pass2" required minlength="10" autocomplete="new-password"></label><?php endif; ?>
<button class="btn primary" type="submit"><?= $admin ? 'دخول' : 'إنشاء الحساب' ?></button>
</form></div></main>
<?php else: ?>
<div class="layout">
<aside class="side">
<div class="brand"><img src="../assets/img/logo/madar-white-icon.svg" alt="" width="38" height="38"><div><strong>مدار</strong><span>لوحة التحكم</span></div></div>
<nav>
<?php foreach (SECTIONS as $k => $s): ?><a href="?tab=<?= $k ?>" class="<?= $tab === $k ? 'on' : '' ?>"><?= e($s[0]) ?></a><?php endforeach; ?>
<a href="?tab=images" class="<?= $tab === 'images' ? 'on' : '' ?>">مكتبة الصور والفيديو</a>
<a href="?tab=clients" class="<?= $tab === 'clients' ? 'on' : '' ?>">شعارات العملاء</a>
<a href="?tab=partners" class="<?= $tab === 'partners' ? 'on' : '' ?>">شعارات الشركاء</a>
<a href="?tab=messages" class="<?= $tab === 'messages' ? 'on' : '' ?>">الرسائل<?= $unread ? ' <b class="badge">' . $unread . '</b>' : '' ?></a>
<a href="?tab=account" class="<?= $tab === 'account' ? 'on' : '' ?>">الحساب والنسخ الاحتياطية</a>
</nav>
<div class="side-foot"><a href="../index.php" target="_blank" rel="noopener">عرض الموقع ↗</a>
<form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="logout"><button type="submit" class="link">تسجيل الخروج</button></form></div>
</aside>
<main class="main">
<?php if ($flash): ?><div class="flash <?= e($flash[1]) ?>" role="status"><?= e($flash[0]) ?></div><?php endif; ?>
<?php
$content = content();
if (isset(SECTIONS[$tab])):
    [$title, $keys] = SECTIONS[$tab]; ?>
<header class="top"><h1><?= e($title) ?></h1><p class="muted">عدّل النص بالعربية والإنجليزية ثم اضغط «حفظ ونشر». التعديلات تظهر على الموقع فورًا.</p></header>
<form method="post" class="editor" data-editor><?= csrf_field() ?><input type="hidden" name="action" value="save_section"><input type="hidden" name="section" value="<?= e($tab) ?>"><input type="hidden" name="payload">
<div data-root>
<?php foreach ($keys as $key) echo render_value($key, $content[$key] ?? []); ?>
</div>
<div class="savebar"><button class="btn primary" type="submit">حفظ ونشر</button><a class="btn ghost" href="../index.php<?= PREVIEW[$tab] ? '?page=' . PREVIEW[$tab] : '' ?>" target="_blank" rel="noopener">معاينة الصفحة ↗</a></div>
</form>
<?php elseif ($tab === 'clients' || $tab === 'partners'):
    $items = $content[$tab] ?? []; ?>
<header class="top"><h1><?= $tab === 'clients' ? 'شعارات العملاء' : 'شعارات الشركاء' ?></h1><p class="muted">أضف شعارًا أو غيّره أو احذفه أو رتّبه. الشعارات تظهر في الشريط المتحرك بنفس هذا الترتيب. الأفضل صورة PNG بخلفية شفافة، بحد أقصى 3 ميجابايت.</p></header>
<form method="post" enctype="multipart/form-data" class="editor" data-logos><?= csrf_field() ?><input type="hidden" name="action" value="save_logos"><input type="hidden" name="list" value="<?= e($tab) ?>"><input type="hidden" name="payload">
<div class="rep" data-logo-rep><div class="rep-items">
<?php foreach ($items as $it): ?>
<div class="rep-item logo-row"><div class="rep-tools"><button type="button" class="up">▲</button><button type="button" class="down">▼</button><button type="button" class="del">✕</button></div>
<div class="logo-grid"><div class="thumb"><img src="../<?= e($it['logo']) ?>" alt=""></div>
<div class="logo-fields"><input type="hidden" data-l="logo" value="<?= e($it['logo']) ?>">
<label class="lang"><span class="tag">الاسم بالعربية</span><input type="text" data-l="ar" value="<?= e($it['name']['ar'] ?? '') ?>"></label>
<label class="lang"><span class="tag">Name in English</span><input type="text" data-l="en" dir="ltr" value="<?= e($it['name']['en'] ?? '') ?>"></label>
<label class="file">تغيير الصورة<input type="file" data-l="file" accept="image/png,image/jpeg,image/webp,image/gif"></label></div></div></div>
<?php endforeach; ?>
</div>
<template><div class="rep-item logo-row"><div class="rep-tools"><button type="button" class="up">▲</button><button type="button" class="down">▼</button><button type="button" class="del">✕</button></div>
<div class="logo-grid"><div class="thumb"><span>صورة جديدة</span></div><div class="logo-fields"><input type="hidden" data-l="logo" value="">
<label class="lang"><span class="tag">الاسم بالعربية</span><input type="text" data-l="ar"></label>
<label class="lang"><span class="tag">Name in English</span><input type="text" data-l="en" dir="ltr"></label>
<label class="file">اختر صورة الشعار<input type="file" data-l="file" accept="image/png,image/jpeg,image/webp,image/gif" required></label></div></div></div></template>
<button type="button" class="btn ghost add">+ إضافة شعار</button></div>
<div class="savebar"><button class="btn primary" type="submit">حفظ ونشر</button><a class="btn ghost" href="../index.php" target="_blank" rel="noopener">معاينة الموقع ↗</a></div>
</form>
<?php elseif ($tab === 'images'):
    $imgs = glob(IMAGE_DIR . '/*.{png,jpg,jpeg,webp,gif}', GLOB_BRACE) ?: []; ?>
<header class="top"><h1>مكتبة الصور والفيديو</h1><p class="muted">ارفع صور الموقع هنا (JPG أو PNG أو WEBP، حتى 5 ميجابايت). بعد الرفع اختر الصورة من حقل «الصورة» في الشريحة أو المنتج أو المشروع أو الخبر. المقاس المناسب: عرض 1200 وارتفاع 800 بكسل.</p></header>
<form method="post" enctype="multipart/form-data" class="card"><?= csrf_field() ?><input type="hidden" name="action" value="upload_image">
<label class="file">اختر صورة<input type="file" name="image" accept="image/png,image/jpeg,image/webp,image/gif" required></label>
<button class="btn primary" type="submit">رفع الصورة</button></form>
<?php if (!$imgs): ?><div class="empty">لم تُرفع صور بعد. الموقع يستخدم حاليًا صورًا مؤقتة.</div><?php endif; ?>
<div class="img-lib"><?php foreach ($imgs as $im): $bn = basename($im); ?>
<figure><img src="../uploads/images/<?= e($bn) ?>" alt=""><figcaption dir="ltr"><?= e($bn) ?></figcaption>
<form method="post" onsubmit="return confirm('حذف هذه الصورة؟ تأكد أنها غير مستخدمة في الموقع.')"><?= csrf_field() ?><input type="hidden" name="action" value="delete_image"><input type="hidden" name="file" value="<?= e($bn) ?>"><button class="link danger" type="submit">حذف</button></form></figure>
<?php endforeach; ?></div>
<?php $vids = glob(VIDEO_DIR . '/*.{mp4,webm}', GLOB_BRACE) ?: []; ?>
<h2 class="sub-h">فيديو خلفية العرض الرئيسي</h2>
<p class="muted">MP4 أو WEBM، يُفضّل 10–20 ثانية بدون صوت وبحجم أقل من 5 ميجابايت، ومقاس 1280×720 أو 1920×1080. بعد الرفع اختره من «الصفحة الرئيسية» ← «فيديو خلفية العرض الرئيسي».</p>
<form method="post" enctype="multipart/form-data" class="card"><?= csrf_field() ?><input type="hidden" name="action" value="upload_video">
<label class="file">اختر فيديو<input type="file" name="video" accept="video/mp4,video/webm" required></label>
<button class="btn primary" type="submit">رفع الفيديو</button></form>
<div class="img-lib"><?php foreach ($vids as $vf): $bn = basename($vf); ?>
<figure><video src="../uploads/videos/<?= e($bn) ?>" muted playsinline preload="metadata" controls></video><figcaption dir="ltr"><?= e($bn) ?></figcaption>
<form method="post" onsubmit="return confirm('حذف هذا الفيديو؟ تأكد أنه غير مستخدم في الموقع.')"><?= csrf_field() ?><input type="hidden" name="action" value="delete_video"><input type="hidden" name="file" value="<?= e($bn) ?>"><button class="link danger" type="submit">حذف</button></form></figure>
<?php endforeach; ?></div>
<?php elseif ($tab === 'messages'):
    $msgs = array_reverse(json_read(MSG_FILE)); ?>
<header class="top"><h1>رسائل نموذج التواصل</h1><p class="muted"><?= count($msgs) ?> رسالة<?= $unread ? '، منها ' . $unread . ' غير مقروءة' : '' ?>.</p><?php if ($msgs): ?><a class="btn ghost" href="?export=1">تنزيل الرسائل (Excel/CSV)</a><?php endif; ?></header>
<?php if (!$msgs): ?><div class="empty">لا توجد رسائل بعد.</div><?php endif; ?>
<?php foreach ($msgs as $m): ?>
<article class="msg <?= empty($m['read']) ? 'unread' : '' ?>">
<div class="msg-head"><strong><?= e($m['name'] ?? '') ?></strong><?php if (!empty($m['company'])): ?><span class="muted"> · <?= e($m['company']) ?></span><?php endif; ?><time><?= e(date('Y-m-d H:i', (int)$m['time'])) ?></time></div>
<div class="msg-meta"><a href="mailto:<?= e($m['email'] ?? '') ?>" dir="ltr"><?= e($m['email'] ?? '') ?></a><?php if (!empty($m['phone'])): ?> · <a href="tel:<?= e(preg_replace('/[^0-9+]/', '', $m['phone'])) ?>" dir="ltr"><?= e($m['phone']) ?></a><?php endif; ?><?php if (!empty($m['service'])): ?> · <?= e($m['service']) ?><?php endif; ?></div><?php if (!empty($m['subject'])): ?><div class="msg-meta"><strong><?= e($m['subject']) ?></strong></div><?php endif; ?>
<p><?= nl2br(e($m['message'] ?? '')) ?></p>
<div class="msg-actions">
<form method="post"><?= csrf_field() ?><input type="hidden" name="action" value="msg"><input type="hidden" name="id" value="<?= e($m['id']) ?>"><input type="hidden" name="op" value="<?= empty($m['read']) ? 'read' : 'unread' ?>"><button class="link" type="submit"><?= empty($m['read']) ? 'تعليم كمقروءة' : 'تعليم كغير مقروءة' ?></button></form>
<form method="post" onsubmit="return confirm('حذف هذه الرسالة نهائيًا؟')"><?= csrf_field() ?><input type="hidden" name="action" value="msg"><input type="hidden" name="id" value="<?= e($m['id']) ?>"><input type="hidden" name="op" value="delete"><button class="link danger" type="submit">حذف</button></form>
</div></article>
<?php endforeach; ?>
<?php elseif ($tab === 'account'):
    $settings = json_read(SETTINGS_FILE);
    $backups = glob(BACKUP_DIR . '/content-*.json') ?: []; rsort($backups); ?>
<header class="top"><h1>الحساب والنسخ الاحتياطية</h1></header>
<form method="post" class="card"><?= csrf_field() ?><input type="hidden" name="action" value="account">
<h3>الإشعارات وكلمة المرور</h3>
<label>بريد استلام إشعارات الرسائل<input type="email" name="notify_email" dir="ltr" value="<?= e($settings['notify_email'] ?? '') ?>"></label>
<p class="muted small">يرسل الموقع نسخة من كل رسالة جديدة إلى هذا البريد، إذا كانت الاستضافة تدعم إرسال البريد. اتركه فارغًا لإيقاف الإشعارات.</p>
<label>كلمة مرور جديدة (اتركها فارغة إن لم تُرد تغييرها)<input type="password" name="pass" minlength="10" autocomplete="new-password"></label>
<label>تأكيد كلمة المرور الجديدة<input type="password" name="pass2" autocomplete="new-password"></label>
<label>كلمة المرور الحالية (مطلوبة للحفظ)<input type="password" name="current" required autocomplete="current-password"></label>
<button class="btn primary" type="submit">حفظ</button></form>
<div class="card"><h3>النسخ الاحتياطية للمحتوى</h3><p class="muted small">تُحفظ نسخة تلقائيًا قبل كل تعديل (آخر 30 نسخة). استعد أي نسخة إذا حدث خطأ.</p>
<?php if (!$backups): ?><p class="muted">لا توجد نسخ بعد.</p><?php endif; ?>
<?php foreach (array_slice($backups, 0, 30) as $b): $bn = basename($b); ?>
<form method="post" class="backup" onsubmit="return confirm('استعادة هذه النسخة؟ سيُحفظ المحتوى الحالي كنسخة أيضًا.')"><?= csrf_field() ?><input type="hidden" name="action" value="restore"><input type="hidden" name="file" value="<?= e($bn) ?>"><span dir="ltr"><?= e(preg_replace('/^content-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)\.json$/', '$1-$2-$3 $4:$5:$6', $bn)) ?></span><button class="link" type="submit">استعادة</button></form>
<?php endforeach; ?></div>
<?php else: ?><div class="empty">الصفحة غير موجودة.</div><?php endif; ?>
</main></div>
<script src="admin.js"></script>
<?php endif; ?>
</body></html>
