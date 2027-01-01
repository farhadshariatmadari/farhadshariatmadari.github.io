/* studio.js — shared behaviour of the plain HTML pages. Exposes window.studio. */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* one rAF loop for everything that follows the scroll */
  var subs = [], queued = false;
  function run() { queued = false; var h = innerHeight; for (var i = 0; i < subs.length; i++) subs[i](h); }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  var synced = -1; addEventListener('lenis:ready', function () { window.lenis.on('scroll', function () { synced = scrollY; run(); }); });
  addEventListener('scroll', function () { if (scrollY !== synced) ask(); }, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);
  function onScroll(fn) { subs.push(fn); ask(); }

  /* header: colour of the section under it; leaves on the way down, returns on the way up */
  var head = $('.s-head'), last = scrollY;
  // once the page has moved, the header takes the section's own colour, so text never runs under the links
  var painted = '';
  function paint(at, y) {
    var c = 'transparent', e = at, hold = $('.hold', at), beh = hold && $('.beh', hold), pinned = hold && getComputedStyle(hold).position === 'sticky'; // the pinned stage fills the screen: nothing scrolls under the header
    if (beh && beh.getBoundingClientRect().top <= head.offsetHeight + 4) e = beh;
    if (y > 40 && !pinned) { if (at.dataset.navBg) c = at.dataset.navBg; else { while (e && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(c = getComputedStyle(e).backgroundColor)) e = e.parentElement; } }
    if (c !== painted) head.style.backgroundColor = painted = c;
  }
  if (head) onScroll(function () {
    var y = scrollY, at = null, line = head.offsetHeight + 4; // an anchor lands right under the header
    $$('[data-nav]').forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line && !s.hidden) at = s; });
    if (at) { head.classList.toggle('on-light', (at.dataset.navNow || at.dataset.nav) === 'light'); paint(at, y); }
    if (Math.abs(y - last) > 8) { head.classList.toggle('away', y > last && y > innerHeight * .6 && !head.contains(document.activeElement)); last = y; }
  });
  if (head) head.addEventListener('focusin', function () { head.classList.remove('away'); });

  /* pill: real radios. fn(value, index) on change; also places the slider */
  function pill(el, fn) {
    if (!el) return;
    var ins = $$('input', el);
    function place() { var c = ins.filter(function (i) { return i.checked; })[0] || ins[0], l = c.parentNode; el.style.setProperty('--w', l.offsetWidth + 'px'); el.style.setProperty('--x', l.offsetLeft + 'px'); }
    ins.forEach(function (i, n) { i.addEventListener('change', function () { place(); fn(i.value, n); }); });
    place(); new ResizeObserver(place).observe(el); if (document.fonts) document.fonts.ready.then(place);
  }

  /* swap stacked screens: the new one wipes up over the old one */
  function swap(box, key) {
    var next = $('img.sw[data-k="' + key + '"]', box), on = $('img.sw.on', box); if (!next || next === on) return;
    $$('img.sw.was', box).forEach(function (i) { i.classList.remove('was'); });
    if (next.loading === 'lazy') next.loading = 'eager';
    if (on) { on.classList.remove('on'); on.classList.add('was'); } next.classList.remove('was'); next.classList.add('on');
  }

  /* strips: native scroll, plus pull with a mouse */
  $$('.strip').forEach(function (s) {
    var x = 0, from = 0, down = false, moved = 0, v = 0, raf;
    s.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = 0; x = e.clientX; from = s.scrollLeft; v = 0; cancelAnimationFrame(raf); });
    addEventListener('pointermove', function (e) { if (!down) return; var nx = from - (e.clientX - x); v = nx - s.scrollLeft; moved = Math.max(moved, Math.abs(e.clientX - x)); if (moved > 4) s.classList.add('drag'); s.scrollLeft = nx; });
    addEventListener('pointerup', function () { if (!down) return; down = false; s.classList.remove('drag'); if (RM) return; (function glide() { v *= .94; if (Math.abs(v) < .4) return; s.scrollLeft += v; raf = requestAnimationFrame(glide); })(); });
    s.addEventListener('dragstart', function (e) { e.preventDefault(); }); s.addEventListener('click', function (e) { if (moved > 6) e.preventDefault(); }, true);
  });

  /* reveals. data-lines: heading rises line by line. data-in: one element, data-in="kids": its children in turn */
  function reveals() {
    if (RM || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText);
    $$('[data-lines]').forEach(function (h) {
      if (!window.SplitText) return;
      var sp = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'sl' });
      gsap.from(sp.lines, { yPercent: 112, rotate: 2, transformOrigin: document.dir === 'rtl' ? '100% 100%' : '0 100%', duration: 1.05, ease: 'power4.out', stagger: .09, delay: +h.dataset.lines || 0, scrollTrigger: { trigger: h, start: 'top 88%' }, onComplete: function () { sp.revert(); } });
    });
    $$('[data-in]').forEach(function (e) {
      var t = e.dataset.in === 'kids' ? [].slice.call(e.children) : e;
      gsap.from(t, { y: 44, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .09, clearProps: 'all', scrollTrigger: { trigger: e, start: 'top 90%' } });
    });
    $$('[data-drift]').forEach(function (e) { gsap.fromTo(e, { yPercent: +e.dataset.drift }, { yPercent: -e.dataset.drift, ease: 'none', scrollTrigger: { trigger: e.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
  /* a project's card grows into its page: the card that was pressed takes the hero's name for the trip */
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return; var to = new URL(e.activation.entry.url).pathname.split('/').pop(), hero = $('.cs'), c = null;
    $$('a[href="' + to + '"]').forEach(function (a) { var b = a.closest('.pc, .next, .wk'); if (!c && b) { var r = b.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) c = b; } });
    if (c && to) { if (hero) hero.style.viewTransitionName = 'none'; c.style.viewTransitionName = 'case'; }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) $$('.pc, .next, .wk, .cs').forEach(function (b) { b.style.viewTransitionName = ''; }); });
  var FA = document.documentElement.lang === 'fa';
  function t(en, fa) { return FA ? fa : en; }
  function num(n) { return FA ? String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) : String(n); }
  function rich(s) { return s.replace(/\*\*(.+?)\*\*/g, '<b class="k">$1</b>'); } // our own copy only: **word** is a word that carries the sentence
  window.studio = { FA: FA, rich: rich, t: t, num: num, $: $, $$: $$, RM: RM, clamp: clamp, onScroll: onScroll, ask: ask, pill: pill, swap: swap };
  if (document.fonts) document.fonts.ready.then(reveals); else reveals();
})();
