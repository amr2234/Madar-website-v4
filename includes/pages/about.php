<?php $A = c('about'); page_banner(t(c('pages.about_title')), [[tt('من نحن','About us'), '']]); ?>
<section class="sec">
  <div class="container media-split">
    <div class="ms-media"><div class="orbit" aria-hidden="true"><i></i></div><img src="<?=e(img_src((string)c('pages.about_image')))?>" alt=""></div>
    <div class="ms-text">
      <?=section_head(t($A['who_label']), t($A['who_title']), '', 'start')?>
      <p><?=e(t($A['who_p1']))?></p><p><?=e(t($A['who_p2']))?></p>
      <div class="btn-row"><?=btn(t(c('site.cta_button')), url('contact',null,'#form'), 'primary', true)?></div>
    </div>
  </div>
</section>
<section class="sec sec-gray">
  <div class="container">
    <div class="vm-grid">
      <div class="vm-card vm-navy"><span class="vm-ic"><?=ic('target',28)?></span><h2><?=e(t($A['vision_label']))?></h2><p><?=e(t($A['vision']))?></p></div>
      <div class="vm-card vm-blue"><span class="vm-ic"><?=ic('spark',28)?></span><h2><?=e(t($A['mission_label']))?></h2><p><?=e(t($A['mission']))?></p></div>
    </div>
    <?=section_head(t($A['values_eyebrow']), t($A['values_title']))?>
    <div class="values-grid"><?php foreach ((array)$A['values'] as $v): ?><div class="value-card"><span class="feat-ic"><?=ic((string)$v['icon'],28)?></span><h3><?=e(t($v['title']))?></h3><p><?=e(t($v['text']))?></p></div><?php endforeach; ?></div>
  </div>
</section>
<section class="sec" id="why">
  <div class="container">
    <?=section_head(t(c('home.why_eyebrow')), t(c('home.why_title')), t(c('home.why_text')))?>
    <?=why_grid()?>
  </div>
</section>
<section class="sec sec-gray" id="approach">
  <div class="container"><?=section_head(t(c('home.process_eyebrow')), t(c('home.process_title')), t(c('home.process_text')))?><?=process_steps()?></div>
</section>
<section class="sec partners-sec" id="partners">
  <div class="container partners-grid">
    <div class="partners-big"><b dir="ltr"><?=e((string)c('home.partners_number'))?></b><h2><?=ct('home.partners_label')?></h2><p><?=ct('home.partners_text')?></p></div>
    <div class="partners-logos"><?php foreach ((array)c('partners') as $p): if (empty($p['logo'])) continue; ?><div class="logo-box"><img src="<?=e($p['logo'])?>" alt="<?=e(t($p['name']))?>"></div><?php endforeach; ?></div>
  </div>
</section>
<section class="sec sec-gray">
  <div class="container vision-box"><div><h2 class="sec-title sm"><?=ct('home.vision_title')?></h2><p><?=ct('home.vision_text')?></p></div><img src="assets/img/vision2030.png" alt="<?=tt('شعار رؤية السعودية 2030','Saudi Vision 2030 logo')?>" width="220" height="150"></div>
</section>
<?php cta_band(); ?>
