/* ZEVARO STUDIO - animations.js : reveal, hero slider, announcement bar, parallax, carousel */
(function () {
  'use strict';

  var Z = window.Zevaro;
  var U = Z.utils;
  var $ = U.$, $$ = U.$$;
  var REDUCED = Z.reducedMotion;
  var root = document.documentElement;

  /* kamzor device / data saver: heavy effects band */
  var conn = navigator.connection || {};
  var lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
                 (navigator.deviceMemory && navigator.deviceMemory <= 2) || conn.saveData === true;
  if (lowPower) root.classList.add('lite-motion');

  /* ---------- scroll reveal ---------- */
  function setupReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (REDUCED || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    // safety net: kuch bhi galat ho jaye to 4s baad sab dikha do
    setTimeout(function () { els.forEach(function (el) { el.classList.add('is-visible'); }); }, 4000);
  }

  /* ---------- announcement bar ---------- */
  function setupAnnouncements() {
    var items = $$('.announce__item');
    if (items.length < 2) { if (items[0]) items[0].classList.add('is-active'); return; }
    var i = 0;
    items[0].classList.add('is-active');
    if (REDUCED) return;
    var paused = false;
    var bar = $('.announce');
    bar.addEventListener('mouseenter', function () { paused = true; });
    bar.addEventListener('mouseleave', function () { paused = false; });
    bar.addEventListener('focusin', function () { paused = true; });
    bar.addEventListener('focusout', function () { paused = false; });
    setInterval(function () {
      if (paused || document.hidden) return;
      items[i].classList.remove('is-active');
      i = (i + 1) % items.length;
      items[i].classList.add('is-active');
    }, 4200);
  }

  /* ---------- hero slider ---------- */
  function setupHero() {
    var hero = $('.hero');
    if (!hero) return;
    var slides = $$('.hero__slide', hero);
    var dots = $$('.hero__dot', hero);
    var interval = 7000;
    var current = 0, timer = null;
    hero.style.setProperty('--hero-interval', interval + 'ms');

    function show(n) {
      current = (n + slides.length) % slides.length;
      slides.forEach(function (s, idx) {
        var on = idx === current;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        $$('a,button', s).forEach(function (el) { el.tabIndex = on ? 0 : -1; });
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle('is-active', idx === current);
        d.setAttribute('aria-current', idx === current ? 'true' : 'false');
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (REDUCED || slides.length < 2) return;
      timer = setTimeout(function () { if (!document.hidden && !hero.classList.contains('is-paused')) show(current + 1); schedule(); }, interval);
    }
    dots.forEach(function (d, idx) {
      d.addEventListener('click', function () { show(idx); schedule(); });
    });
    hero.addEventListener('mouseenter', function () { hero.classList.add('is-paused'); });
    hero.addEventListener('mouseleave', function () { hero.classList.remove('is-paused'); });
    hero.addEventListener('focusin', function () { hero.classList.add('is-paused'); });
    hero.addEventListener('focusout', function () { hero.classList.remove('is-paused'); });
    if (REDUCED) hero.classList.add('hero--static');
    show(0);
    schedule();
  }

  /* ---------- subtle parallax (sirf bade, hover wale screens par) ---------- */
  function setupParallax() {
    var els = $$('.parallax');
    if (!els.length || REDUCED || lowPower) return;
    var enabled = window.matchMedia('(min-width:1024px) and (hover:hover)');
    if (!enabled.matches) { els.forEach(function (el) { el.style.transform = 'none'; }); return; }
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 100) return;
        var progress = (box.top + box.height / 2 - vh / 2) / vh;   // -1 .. 1
        el.style.transform = 'translate3d(0,' + (progress * -7).toFixed(2) + '%,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- horizontal carousel ---------- */
  function setupCarousels() {
    $$('[data-carousel]').forEach(function (car) {
      var track = $('.carousel__track', car);
      var prev = $('[data-carousel-prev]', car.parentElement);
      var next = $('[data-carousel-next]', car.parentElement);
      if (!track) return;
      function step() { var first = track.firstElementChild; return first ? first.getBoundingClientRect().width + 14 : 300; }
      function sync() {
        if (prev) prev.disabled = track.scrollLeft <= 4;
        if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      }
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: REDUCED ? 'auto' : 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: REDUCED ? 'auto' : 'smooth' }); });
      track.addEventListener('scroll', U.debounce(sync, 60), { passive: true });
      window.addEventListener('resize', U.debounce(sync, 150));
      sync();
    });
  }

  /* dynamic content ke baad reveal dobara chalane ke liye */
  Z.motion = { reveal: setupReveal };

  function boot() {
    setupReveal();
    setupAnnouncements();
    setupHero();
    setupParallax();
    setupCarousels();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
