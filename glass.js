/* glass.js — light in the glass follows the pointer, and a bead follows the page. Needs studio.js first. */
(function () {
  'use strict';
  var S = window.studio, $$ = S.$$, last = null;
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; var b = e.target.closest && e.target.closest('.btn, .s-cta');
    if (last && last !== b) { last.style.removeProperty('--mx'); last.style.removeProperty('--ra'); } last = b; if (!b) return;
    var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; b.style.setProperty('--mx', x * 100 + '%'); b.style.setProperty('--ra', 120 + x * 90 + 'deg');
  }, { passive: true });
  /* the bead under the current link */
  S.bead = function (nav) {
    var a = nav.querySelector('[aria-current]'); if (!a) return;
    nav.style.setProperty('--w', a.offsetWidth + 'px'); nav.style.setProperty('--x', a.offsetLeft + 'px');
    if (nav.scrollWidth > nav.clientWidth + 2) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: S.RM ? 'auto' : 'smooth' });
  };
  /* .toc: links to parts of a long page. nav.onpart(i) hears about each change */
  $$('.toc').forEach(function (nav) {
    var ls = $$('a', nav), ss = ls.map(function (a) { return document.getElementById(a.hash.slice(1)); }), now = -2, head = document.querySelector('.s-head');
    nav.classList.add('off');
    S.onScroll(function (h) {
      var at = -1; ss.forEach(function (s, i) { if (s.getBoundingClientRect().top < h * .5) at = i; });
      if (at === ss.length - 1 && ss[at].getBoundingClientRect().bottom < h * .6) at = -1;
      if (at === now) return; now = at; nav.classList.toggle('off', at < 0);
      ls.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); S.bead(nav); if (nav.onpart) nav.onpart(at);
    });
    ls.forEach(function (a, i) { a.addEventListener('click', function () { a.dataset.scrollOffset = ss[i].getBoundingClientRect().top < 0 ? -20 : head.offsetHeight - 2; }, true); });
    if (document.fonts) document.fonts.ready.then(function () { S.bead(nav); }); addEventListener('resize', function () { S.bead(nav); });
  });
})();
