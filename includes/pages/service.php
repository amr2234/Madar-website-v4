<?php
$s = $GLOBALS['current_service'];
$g = group_by_id((string)($s['group'] ?? '')) ?? ['id'=>'','title'=>'','icon'=>'grid'];
page_banner(t($s['name']), [[tt('الخدمات','Services'), url('services')], [t($g['title']), url('services',null,'#'.$g['id'])], [t($s['name']), '']]);
$blocks = [['objectives','target','objectives_label'],['value','award','value_label'],['deliverables','clipboard','deliverables_label']];
$alt = other_lang($s['name']);
?>
<section class="sec">
  <div class="container detail-grid">
    <article class="detail-main">
      <div class="detail-head"><span class="feat-ic lg"><?=ic((string)($s['icon']??'check'),34)?></span><div><span class="eyebrow"><?=e(t($g['title']))?></span><h2 class="sec-title sm"><?=e(t($s['name']))?></h2><?php if ($alt): ?><span class="alt-name" dir="<?=lang()==='ar'?'ltr':'rtl'?>"><?=e($alt)?></span><?php endif; ?></div></div>
      <p class="lead"><?=e(t($s['summary']??''))?></p>
      <?php foreach ($blocks as [$key,$icon,$label]): ?>
      <div class="detail-block"><h3><?=ic($icon,22)?><?=ct('services_page.'.$label)?></h3><ul class="check-list"><?php foreach ((array)($s[$key]??[]) as $it): ?><li><?=ic('check',18)?><span><?=e(t($it))?></span></li><?php endforeach; ?></ul></div>
      <?php endforeach; ?>
    </article>
    <aside class="detail-side">
      <div class="side-card"><h3><?=ct('services_page.related_label')?></h3><ul class="side-list">
        <?php foreach (services_in_group((string)$g['id']) as $r): ?><li<?= $r['slug']===$s['slug']?' class="current"':'' ?>><a href="<?=e(service_url((string)$r['slug']))?>"<?= $r['slug']===$s['slug']?' aria-current="page"':'' ?>><?=ic((string)$r['icon'],18)?><span><?=e(t($r['name']))?></span></a></li><?php endforeach; ?>
      </ul></div>
      <div class="side-card side-cta"><h3><?=ct('services_page.cta_title')?></h3><p><?=ct('services_page.cta_text')?></p><?=btn(t(c('services_page.request')), request_url((string)$s['slug']), 'primary', true)?></div>
    </aside>
  </div>
</section>
<?php cta_band(); ?>
