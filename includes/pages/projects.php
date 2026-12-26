<?php page_banner(t(c('pages.projects_title')), [[tt('القطاعات والمشاريع','Sectors & projects'), url('sectors')], [t(c('pages.projects_title')), '']]); ?>
<section class="sec">
  <div class="container"><?=section_head(t(c('home.projects_eyebrow')), t(c('home.projects_title')), t(c('home.projects_text')))?>
    <div class="grid-3"><?php foreach ((array)c('projects') as $i => $p) echo project_card($p, $i); ?></div></div>
</section>
<?php cta_band(); ?>
