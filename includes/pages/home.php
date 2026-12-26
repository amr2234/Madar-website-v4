<?php
$H = c('home');
$slides = (array)$H['slides'];
?>
<section class="hero hero-video" aria-roledescription="carousel" aria-label="<?=tt('عرض رئيسي','Highlights')?>">
  <?php $hv = (string)($H['hero_video'] ?? 'animation'); $anim = ($hv === 'animation' || $hv === ''); $vid = $anim ? '' : vid_src($hv); $poster = img_src((string)($H['hero_poster'] ?? 'assets/img/hero-tech-poster.jpg')); ?>
  <div class="hero-bg" aria-hidden="true">
    <img class="hero-vid hero-poster" src="<?=e($poster)?>" alt="">
    <?php if ($anim): ?><canvas class="hero-vid hero-anim"></canvas>
    <?php elseif ($vid): ?><video class="hero-vid" autoplay muted loop playsinline preload="auto" poster="<?=e($poster)?>"><source src="<?=e($vid)?>" type="video/<?= str_ends_with($vid, '.webm') ? 'webm' : 'mp4' ?>"></video><?php endif; ?>
    <div class="hero-shade"></div>
  </div>
  <?php if ($vid || $anim): ?><button type="button" class="vid-toggle" aria-pressed="false" aria-label="<?=tt('إيقاف الفيديو مؤقتًا','Pause background video')?>" data-pause="<?=tt('إيقاف الفيديو مؤقتًا','Pause background video')?>" data-play="<?=tt('تشغيل الفيديو','Play background video')?>"><span class="vt-pause" aria-hidden="true"></span></button><?php endif; ?>
  <div class="container">
    <div class="slides" data-slider>
      <?php foreach ($slides as $i => $s): ?>
      <div class="slide<?= $i===0?' is-active':'' ?>" role="group" aria-roledescription="slide" aria-label="<?=($i+1).' / '.count($slides)?>"<?= $i? ' hidden':'' ?>>
        <div class="slide-text">
          <span class="eyebrow"><?=e(t($s['eyebrow']))?></span>
          <h2 class="hero-title"><?=e(t($s['title']))?></h2>
          <p class="lead"><?=e(t($s['text']))?></p>
          <div class="btn-row"><?=btn(t($s['button']), $i===0 ? url('services') : url('contact',null,'#form'), 'primary', true)?><?=btn(t(c('site.talk_label')), url('contact'), 'ghost')?></div>
        </div>
      </div>
      <?php endforeach; ?>
      <?php if (count($slides) > 1): ?>
      <div class="slider-ctrl">
        <button type="button" class="sl-prev" aria-label="<?=tt('السابق','Previous')?>"><?=ic('arrowback',20)?></button>
        <div class="sl-dots"><?php foreach ($slides as $i => $s): ?><button type="button" aria-label="<?=($i+1)?>"<?= $i===0?' aria-current="true"':'' ?>></button><?php endforeach; ?></div>
        <button type="button" class="sl-next" aria-label="<?=tt('التالي','Next')?>"><?=ic('arrow',20)?></button>
      </div>
      <?php endif; ?>
    </div>
  </div>
</section>

<section class="clients-strip" aria-label="<?=ct('home.clients_title')?>">
  <div class="container clients-in"><div class="cs-label"><span class="eyebrow"><?=ct('home.clients_eyebrow')?></span><b><?=ct('home.clients_title')?></b></div><?=logo_marquee('clients', t(c('home.clients_title')))?></div>
</section>

<section class="intro">
  <div class="container intro-grid">
    <div class="intro-panel">
      <h1><?=ct('home.intro_title')?></h1>
      <p><?=ct('home.intro_text')?></p>
      <div class="rings">
        <?php foreach ((array)$H['rings'] as $k => $r): ?>
        <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="r-bg"/><circle cx="60" cy="60" r="52" class="r-fg" style="--p:<?= $k? 0.6 : 0.82 ?>"/></svg><b data-count="<?=e($r['value'])?>"><?=e($r['value'])?></b><span><?=e(t($r['label']))?></span></div>
        <?php endforeach; ?>
      </div>
    </div>
    <div class="intro-features">
      <?php foreach ((array)$H['features'] as $f): ?>
      <div class="feat"><span class="feat-ic"><?=ic((string)$f['icon'],30)?></span><h3><?=e(t($f['title']))?></h3><p><?=e(t($f['text']))?></p></div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="stats-band"><div class="container"><?=stats_row((array)$H['stats'])?></div></section>

<section class="sec sec-gray" id="services">
  <div class="container">
    <?=section_head(t($H['services_eyebrow']), t($H['services_title']), t($H['services_text']))?>
    <div class="grid-3">
      <?php foreach ((array)c('service_groups') as $g) foreach (array_slice(services_in_group((string)$g['id']), 0, 3) as $s) echo service_card($s); ?>
    </div>
    <div class="center-btn"><?=btn(t($H['all_services']), url('services'), 'primary')?></div>
  </div>
</section>

<section class="sec" id="products">
  <div class="deco-chevron" aria-hidden="true"></div>
  <div class="container">
    <?=section_head(t($H['products_eyebrow']), t($H['products_title']), t($H['products_text']))?>
    <div class="grid-3"><?php foreach ((array)$H['products'] as $p) echo product_card($p); ?></div>
  </div>
</section>

<section class="sec testi-sec">
  <div class="container">
    <?=section_head(t($H['testimonials_eyebrow']), t($H['testimonials_title']), '', 'center', true)?>
    <div class="testi" data-slider>
      <?php foreach ((array)$H['testimonials'] as $i => $q): ?>
      <figure class="slide testi-card<?= $i===0?' is-active':'' ?>"<?= $i?' hidden':'' ?>>
        <div class="stars" aria-label="<?=tt('تقييم 5 من 5','Rated 5 out of 5')?>"><?php for($k=0;$k<5;$k++) echo ic('star',20,'#F58A1F'); ?></div>
        <blockquote><?=ic('quote',34,'#1F8FE8')?><p><?=e(t($q['text']))?></p></blockquote>
        <figcaption><b><?=e(t($q['name']))?></b><span><?=e(t($q['role']))?></span></figcaption>
      </figure>
      <?php endforeach; ?>
      <?php if (count((array)$H['testimonials']) > 1): ?><div class="slider-ctrl center"><div class="sl-dots"><?php foreach ((array)$H['testimonials'] as $i => $q): ?><button type="button" aria-label="<?=($i+1)?>"<?= $i===0?' aria-current="true"':'' ?>></button><?php endforeach; ?></div></div><?php endif; ?>
    </div>
  </div>
</section>

<section class="sec partners-sec" id="partners">
  <div class="container partners-grid">
    <div class="partners-big"><b dir="ltr"><?=e((string)$H['partners_number'])?></b><h2><?=ct('home.partners_label')?></h2><p><?=ct('home.partners_text')?></p></div>
    <div class="partners-logos"><?php foreach ((array)c('partners') as $p): if (empty($p['logo'])) continue; ?><div class="logo-box"><img src="<?=e($p['logo'])?>" alt="<?=e(t($p['name']))?>"></div><?php endforeach; ?></div>
  </div>
</section>

<section class="sec sec-gray" id="approach">
  <div class="container">
    <?=section_head(t($H['process_eyebrow']), t($H['process_title']), t($H['process_text']))?>
    <?=process_steps()?>
  </div>
</section>

<?php cta_band(); ?>

<section class="sec sec-gray" id="projects">
  <div class="container">
    <div class="split-head">
      <?=section_head(t($H['projects_eyebrow']), t($H['projects_title']), '', 'start')?>
      <div class="split-side"><p><?=ct('home.projects_text')?></p><?=btn(t($H['all_projects']), url('projects'), 'primary')?></div>
    </div>
    <div class="grid-3"><?php foreach (array_slice((array)c('projects'), 0, 6) as $i => $p) echo project_card($p, $i); ?></div>
  </div>
</section>

<section class="sec" id="news">
  <div class="container">
    <?=section_head(t($H['news_eyebrow']), t($H['news_title']))?>
    <div class="grid-3"><?php foreach (array_slice((array)c('news'), 0, 3) as $i => $n) echo news_card($n, $i); ?></div>
    <div class="center-btn"><?=btn(t($H['all_news']), url('news'), 'primary')?></div>
  </div>
</section>

<?php contact_block(); ?>
<?php if ($anim): ?><script src="assets/js/hero-anim.js" defer></script><?php endif; ?>
