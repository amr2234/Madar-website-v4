(function () {
  'use strict';
  var rtl = document.documentElement.dir === 'rtl';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sticky header shadow
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  var toggle = document.querySelector('.nav-toggle'), nav = document.getElementById('mainnav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.has-sub > a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.innerWidth > 980) return;
        var li = a.parentElement;
        if (!li.classList.contains('open')) { e.preventDefault(); li.classList.add('open'); }
      });
    });
    nav.querySelectorAll('a[href*="#"]').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // sliders (hero + testimonials)
  document.querySelectorAll('[data-slider]').forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll(':scope > .slide'));
    if (slides.length < 2) return;
    var dots = Array.prototype.slice.call(root.querySelectorAll('.sl-dots button'));
    var i = 0, timer = null;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.hidden = k !== i; s.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function play() { if (reduce) return; stop(); timer = setInterval(function () { show(i + 1); }, 7000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); play(); }); });
    var prev = root.querySelector('.sl-prev'), next = root.querySelector('.sl-next');
    if (prev) prev.addEventListener('click', function () { show(i - 1); play(); });
    if (next) next.addEventListener('click', function () { show(i + 1); play(); });
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', play);
    root.addEventListener('focusin', stop);
    play();
  });

  // count-up numbers and rings when visible
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target) || reduce) return;
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0'; requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  var rings = document.querySelectorAll('.r-fg');
  rings.forEach(function (r) { r.dataset.p = getComputedStyle(r).getPropertyValue('--p'); if (!reduce) r.style.setProperty('--p', '0'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-count')) countUp(el); else el.style.setProperty('--p', el.dataset.p);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
    rings.forEach(function (r) { io.observe(r); });
  } else {
    rings.forEach(function (r) { r.style.setProperty('--p', r.dataset.p); });
  }

  // logo marquee: moves right-to-left (in Arabic), pauses on hover
  document.querySelectorAll('[data-marquee]').forEach(function (mq) {
    var tracks = mq.querySelectorAll('.mq-track');
    if (tracks.length < 2) return;
    tracks.forEach(function (t) { t.style.animation = 'none'; });
    var x = 0, paused = false, last = null, speed = 40; // px per second
    mq.addEventListener('mouseenter', function () { paused = true; });
    mq.addEventListener('mouseleave', function () { paused = false; });
    mq.addEventListener('focusin', function () { paused = true; });
    mq.addEventListener('focusout', function () { paused = false; });
    function frame(ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var w = tracks[0].offsetWidth;
      if (!paused && !reduce && w > 0) {
        x += speed * dt;
        if (x >= w) x -= w;
      }
      tracks.forEach(function (t) { t.style.transform = 'translateX(' + (-x) + 'px)'; });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
// background video: pause button, respects reduced-motion
(function () {
  var v = document.querySelector('.hero-vid'), b = document.querySelector('.vid-toggle');
  if (!v || v.tagName !== 'VIDEO') return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(paused) {
    if (paused) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if (b) { b.setAttribute('aria-pressed', paused ? 'true' : 'false'); b.setAttribute('aria-label', b.getAttribute(paused ? 'data-play' : 'data-pause')); }
  }
  if (reduce) set(true);
  if (b) b.addEventListener('click', function () { set(!v.paused); });
})();
