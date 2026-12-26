<?php
require __DIR__ . '/includes/bootstrap.php';
require __DIR__ . '/includes/ui.php';

$pages = ['home', 'about', 'services', 'service', 'sectors', 'projects', 'news', 'contact'];
$page = $_GET['page'] ?? 'home';
if (!in_array($page, $pages, true)) { http_response_code(404); $page = 'home'; }
if ($page === 'service') {
    $GLOBALS['current_service'] = service_by_slug((string)($_GET['s'] ?? ''));
    if (!$GLOBALS['current_service']) { http_response_code(404); $page = 'services'; }
}

// Contact form submission (Post/Redirect/Get)
if ($page === 'contact' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $f = fn($k, $max) => mb_substr(trim((string)($_POST[$k] ?? '')), 0, $max);
    $old = ['name'=>$f('name',120),'company'=>$f('company',160),'email'=>$f('email',160),'phone'=>$f('phone',40),'subject'=>$f('subject',200),'service'=>$f('service',200),'message'=>$f('message',4000)];
    $bot = ($_POST['website'] ?? '') !== '' || (time() - (int)($_POST['ts'] ?? 0)) < 3;
    $error = '';
    if ($old['name'] === '' || !filter_var($old['email'], FILTER_VALIDATE_EMAIL)) {
        $error = lang()==='ar' ? 'يرجى كتابة الاسم وبريد إلكتروني صحيح.' : 'Please enter your name and a valid email address.';
    }
    $file = DATA . '/messages.json';
    $msgs = json_read($file);
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $recent = array_filter($msgs, fn($m) => ($m['ip'] ?? '') === hash('sha256', $ip) && (time() - (int)($m['time'] ?? 0)) < 600);
    if (!$error && count($recent) >= 5) {
        $error = lang()==='ar' ? 'تم استلام عدة رسائل منك، حاول مرة أخرى لاحقًا.' : 'Too many messages. Please try again later.';
    }
    if (!$error) {
        if (!$bot) {
            $msgs[] = $old + ['id'=>bin2hex(random_bytes(6)), 'time'=>time(), 'lang'=>lang(), 'read'=>false, 'ip'=>hash('sha256', $ip)];
            json_write($file, $msgs);
            $settings = json_read(DATA . '/settings.json');
            $to = trim((string)($settings['notify_email'] ?? ''));
            if ($to !== '' && filter_var($to, FILTER_VALIDATE_EMAIL)) {
                $body = "Name: {$old['name']}\nCompany: {$old['company']}\nEmail: {$old['email']}\nPhone: {$old['phone']}\nSubject: {$old['subject']}\nService: {$old['service']}\n\n{$old['message']}\n";
                $headers = "Content-Type: text/plain; charset=UTF-8\r\nReply-To: " . str_replace(["\r","\n"], '', $old['email']);
                @mail($to, '=?UTF-8?B?' . base64_encode('رسالة جديدة من موقع مدار') . '?=', $body, $headers);
            }
        }
        $q = ['page'=>'contact','sent'=>1]; if (lang()==='en') $q['lang']='en';
        header('Location: index.php?' . http_build_query($q), true, 303);
        exit;
    }
    $GLOBALS['form_error'] = $error; $GLOBALS['form_old'] = $old;
}

$pt = fn($k) => t(c('pages.' . $k)) . ' | ' . t(c('site.name'));
$titles = [
  'home' => t(c('site.name')),
  'about' => $pt('about_title'), 'services' => $pt('services_title'), 'sectors' => $pt('sectors_title'),
  'projects' => $pt('projects_title'), 'news' => $pt('news_title'), 'contact' => $pt('contact_title'),
  'service' => ($page==='service' ? t($GLOBALS['current_service']['name']) : '') . ' | ' . t(c('site.name')),
];
header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
page_head($titles[$page], $page);
topbar($page);
site_nav($page === 'service' ? 'services' : $page);
require __DIR__ . '/includes/pages/' . $page . '.php';
site_footer();
