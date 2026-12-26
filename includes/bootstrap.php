<?php
// Madar Smart Technologies – shared bootstrap
declare(strict_types=1);
define('ROOT', dirname(__DIR__));
define('DATA', ROOT . '/data');
date_default_timezone_set('Asia/Riyadh');
mb_internal_encoding('UTF-8');

function content(): array {
    static $c = null;
    if ($c === null) {
        $raw = @file_get_contents(DATA . '/content.json');
        $c = $raw ? json_decode($raw, true) : [];
        if (!is_array($c)) $c = [];
    }
    return $c;
}
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function lang(): string {
    static $l = null;
    if ($l === null) { $l = (isset($_GET['lang']) && $_GET['lang'] === 'en') ? 'en' : 'ar'; }
    return $l;
}
function t($v): string {            // pick language from {ar,en} or return plain string
    if (is_array($v)) { return (string)($v[lang()] ?? ($v['ar'] ?? '')); }
    return (string)$v;
}
function c(string $path) {          // dotted path lookup into content
    $cur = content();
    foreach (explode('.', $path) as $k) {
        if (is_array($cur) && array_key_exists($k, $cur)) { $cur = $cur[$k]; } else { return ''; }
    }
    return $cur;
}
function ct(string $path): string { return e(t(c($path))); }
function url(string $page = 'home', ?string $l = null, string $hash = ''): string {
    $l = $l ?? lang();
    $q = [];
    if ($page !== 'home') $q['page'] = $page;
    if ($l === 'en') $q['lang'] = 'en';
    return 'index.php' . ($q ? '?' . http_build_query($q) : '') . $hash;
}
function json_write(string $file, array $data): bool {
    $tmp = $file . '.tmp';
    $ok = file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    return $ok !== false && rename($tmp, $file);
}
function json_read(string $file): array {
    $raw = @file_get_contents($file);
    $d = $raw ? json_decode($raw, true) : [];
    return is_array($d) ? $d : [];
}
