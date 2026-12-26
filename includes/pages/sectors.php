<?php page_banner(t(c('pages.sectors_title')), [[tt('القطاعات والمشاريع','Sectors & projects'), '']]); ?>
<section class="sec">
  <div class="container">
    <?=section_head(t(c('home.industries_eyebrow')), t(c('home.industries_title')), t(c('home.industries_text')))?>
    <div class="grid-3"><?php foreach ((array)c('industries') as $d): ?>
      <div class="ind-card"><span class="feat-ic"><?=ic((string)$d['icon'],28)?></span><h3><?=e(t($d['title']))?></h3><p><?=e(t($d['text']))?></p>
      <ul class="chips"><?php foreach ((array)($d['services']??[]) as $sl): $sv = service_by_slug((string)$sl); if (!$sv) continue; ?><li><a href="<?=e(service_url($sl))?>"><?=e(t($sv['name']))?></a></li><?php endforeach; ?></ul></div>
    <?php endforeach; ?></div>
  </div>
</section>
<section class="sec sec-gray" id="clients">
  <div class="container">
    <?=section_head(t(c('home.clients_eyebrow')), t(c('home.clients_title')), t(c('home.clients_text')))?>
    <div class="logos-grid"><?php foreach ((array)c('clients') as $p): if (empty($p['logo'])) continue; ?><figure class="logo-box tall"><img src="<?=e($p['logo'])?>" alt=""><figcaption><?=e(t($p['name']))?></figcaption></figure><?php endforeach; ?></div>
  </div>
</section>
<?php cta_band(); ?>
