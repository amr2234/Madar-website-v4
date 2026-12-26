<?php page_banner(t(c('pages.news_title')), [[tt('المركز الإعلامي','Media center'), '']]); ?>
<section class="sec">
  <div class="container"><?=section_head(t(c('home.news_eyebrow')), t(c('home.news_title')))?>
    <div class="grid-3"><?php foreach ((array)c('news') as $i => $n) echo news_card($n, $i, true); ?></div></div>
</section>
