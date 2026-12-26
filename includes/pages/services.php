<?php page_banner(t(c('pages.services_title')), [[tt('الخدمات','Services'), '']]); $groups = (array)c('service_groups'); ?>
<section class="sec">
  <div class="container">
    <?=section_head(t(c('home.services_eyebrow')), t(c('services_page.title')), t(c('services_page.text')))?>
    <div class="group-pills"><?php foreach ($groups as $g): ?><a href="#<?=e($g['id'])?>"><?=ic((string)$g['icon'],20)?><span><?=e(t($g['title']))?></span><b><?=count(services_in_group((string)$g['id']))?></b></a><?php endforeach; ?></div>
  </div>
</section>
<?php foreach ($groups as $i => $g): ?>
<section class="sec <?= $i%2===0 ? 'sec-gray' : '' ?>" id="<?=e($g['id'])?>">
  <div class="container">
    <div class="group-head"><span class="group-no"><?=sprintf('%02d',$i+1)?></span><div><h2 class="sec-title sm"><?=e(t($g['title']))?></h2><p class="sec-text"><?=e(t($g['text']))?></p></div></div>
    <div class="grid-3"><?php foreach (services_in_group((string)$g['id']) as $s) echo service_card($s); ?></div>
  </div>
</section>
<?php endforeach; ?>
<?php cta_band(); ?>
