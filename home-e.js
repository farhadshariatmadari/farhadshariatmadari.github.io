/* home-e.js — home page E. Needs studio.js first. */
(function () {
  'use strict';
  var S = window.studio, $ = S.$, $$ = S.$$, RM = S.RM;

  /* 1. the F: the logo's 61 x 84 construction on a 9 x 11 grid is 68 cells. 67 show a screen, one shows him.
     Each product: [name, cells of f-atlas.webp]. Numbers repeat where a product has fewer screens than tiles. -1 is Safes, which has none. */
  var F = ['.#######.', '#########', '#########', '########.', '####.....', '#######..', '#######..', '######...', '####.....', '####.....', '.###.....'];
  var P = [['trio', [30, 31, 32, 33, 30, 31, 32]], ['mehr', [18, 19, 20, 21, 22, 18, 20, 21, 22]], ['behinto', [0, 11, 3, 5, 8, 14, 2]], ['sharif', [23, 24, 25, 26, 27, 28, 29, 24]], ['safes', [-1, -1, -1, -1]], ['zeero', [34, 35, 36, 37, 38, 39, 34]], ['him', [-2]], ['vendora', [49, 50, 51, 52, 53, 54, 55]], ['medio', [40, 41, 42, 43, 44, 45, 46, 47, 48]], ['agrino', [56, 57, 58, 59, 60, 61, 62, 63, 57]]];
  var fm = $('.fm'), rail = $('.rail'), tip = $('.tip'), links = {}, tiles = [], open = false, him, tap = null, cells = [], k = 0;
  $$('a[data-p]', rail).forEach(function (a) { links[a.dataset.p] = a; });
  F.forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c === '#') cells.push([x, y]); }); });
  P.forEach(function (p) {
    p[1].forEach(function (s) {
      var c = cells[k++], t = document.createElement('div');
      t.className = 'ft' + (s === -1 ? ' txt' : s === -2 ? ' him' : ''); t.innerHTML = '<i class="a"></i><i class="b">' + (s === -1 ? 'Safes' : '') + '</i>';
      t.style.cssText = '--x:' + c[0] + ';--y:' + c[1] + ';--c:' + Math.max(s, 0) % 8 + ';--r:' + Math.floor(Math.max(s, 0) / 8);
      t.style.setProperty('--tint', 'hsl(' + (232 + c[1] * 2.6 - c[0]) + ' 100% ' + (80 + c[1] * .9 - c[0] * .5) + '%)');
      t.p = p[0]; t.x = c[0]; t.y = c[1]; fm.appendChild(t); tiles.push(t); if (s === -2) him = t;
    });
  });
  function show(t, on, wait) { t.style.transitionDelay = (RM ? 0 : wait || 0) + 'ms'; t.classList.toggle('on', on); }
  /* the caption: one fixed place in the letter's empty corner */
  var rest = tip.innerHTML, shown = null;
  function caption(p) {
    if (p === shown) return; shown = p; var a = links[p];
    tip.innerHTML = a ? '<b>' + a.firstChild.nodeValue + '</b>' + a.dataset.say : p === 'him' ? him.dataset.say : rest;
    if (a) tip.href = a.href; else if (p === 'him') tip.href = '#me'; else tip.removeAttribute('href');
    if (!RM) tip.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  // 68 turning tiles are 136 layers. At rest they are flat pictures, so the rest of the page moves freely
  var nap; function calm(on) { clearTimeout(nap); if (on) { nap = setTimeout(function () { fm.classList.add('still'); }, RM ? 0 : 1000); return; } if (!fm.classList.contains('still')) return; fm.classList.add('snap'); fm.classList.remove('still'); void fm.offsetWidth; fm.classList.remove('snap'); }
  function pick(p) {
    if (!open) return; calm(false); if (!p || p === 'him') calm(true); caption(p); if (p === 'him') p = null; tiles.forEach(function (t) { show(t, !p || t.p === p, (t.x + t.y) * 9); });
    Object.keys(links).forEach(function (i) { links[i].classList.toggle('hot', i === p); });
    fm.classList.toggle('hot', !!p);
  }
  him.dataset.say = tip.dataset.him;
  // the screens first, his tile last
  setTimeout(function () { fm.classList.add('open'); tiles.forEach(function (t) { show(t, true, t === him ? 1500 : (t.x + t.y) * 62); }); setTimeout(function () { open = true; if (want) pick(want); else calm(true); }, RM ? 0 : 2200); }, RM ? 0 : 800);
  var idle, want = null; function later(p) { if (p === want) return; want = p; clearTimeout(idle); idle = setTimeout(function () { pick(p); }, p ? 90 : 240); }
  Object.keys(links).forEach(function (p) { links[p].addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') later(p); }); links[p].addEventListener('focus', function () { later(p); }); links[p].addEventListener('blur', function () { later(null); }); });
  rail.addEventListener('pointerleave', function () { later(null); });
  // which tile: read from the pointer's place on the grid, never from the tile itself, because a turning tile slips out from under the pointer
  var grid = {}; tiles.forEach(function (t) { grid[t.x + ',' + t.y] = t; });
  function tileAt(e) { var r = fm.getBoundingClientRect(); return grid[Math.floor((e.clientX - r.left) / r.width * 9) + ',' + Math.floor((e.clientY - r.top) / r.height * 11)]; }
  var over = null; function mark(t) { if (t === over) return; if (over) over.classList.remove('over'); over = t; if (t) t.classList.add('over'); fm.style.cursor = t ? 'pointer' : ''; }
  fm.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var t = tileAt(e); mark(t || null); later(t ? t.p : null); });
  fm.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { mark(null); later(null); } });
  // mouse: a tile opens its case. finger: first touch names it, second opens it. His tile goes to him
  fm.addEventListener('click', function (e) {
    var t = tileAt(e); if (!t) return;
    if (t === him) { if (wide.matches) { if (window.lenis) window.lenis.scrollTo(room(), { duration: 1.2 }); else scrollTo(0, room()); } else if (window.smoothScroll) window.smoothScroll.to('#me'); return; }
    if (matchMedia('(hover: hover)').matches || tap === t.p) location.href = links[t.p].href; else { tap = t.p; want = null; pick(t.p); }
  });
  var hd = $('.s-head'); S.onScroll(function (h) { hd.classList.toggle('top', scrollY < h * .3); });

  /* 2. the door: his tile grows until it is the room. The first touch of the scroll opens it and it finishes by itself, on a spring;
     scrolling back closes it. The photo starts in exactly the tile's crop, so nothing jumps. Only transform, opacity and the clip
     move, and every size is measured once, not per frame. */
  var stage = $('.stage'), hold = $('.hold'), me = $('.me'), hero = $('.hero'), img = $('.me-i'), pic = $('.me-p'), eff = $('.me-f'), txt = $('.me-t');
  var wide = matchMedia('(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
  var g = 0, v = 0, goal = 0, low = 0, turn = 0, loop = 0, last = 0, D = null, top0 = 0;
  function measure() {
    if (!wide.matches) { D = null; [me, pic, eff, txt].forEach(function (e) { e.removeAttribute('style'); }); hero.inert = false; return; }
    var H = hold.getBoundingClientRect(), f = fm.getBoundingClientRect(), tw = f.width / 9, th = f.height / 11, bw = tw - 3, bh = th - 3, iw = bw * 1.3, ih = iw * img.offsetHeight / img.offsetWidth;
    var x = f.left - H.left + him.x * tw + 1.5, y = f.top - H.top + him.y * th + 1.5; pic.style.transformOrigin = img.offsetLeft + 'px ' + img.offsetTop + 'px'; top0 = stage.offsetTop;
    D = { l: x, t: y, r: H.width - x - bw, b: H.height - y - bh, ix: pic.offsetLeft + img.offsetLeft, iy: pic.offsetTop + img.offsetTop, k: iw / img.offsetWidth, fx: x + (bw - iw) * .19, fy: y + (bh - ih) * .18 }; // the tile's background is 130% wide at 19% 18%
    draw();
  }
  function draw() {
    if (!D) return; var e = Math.pow(Math.min(1, g / .985), 1.6), q = 1 - e, px = function (n) { return n.toFixed(2) + 'px'; }, o;
    me.style.opacity = g > .0015 ? 1 : 0; me.style.pointerEvents = g < .8 ? 'none' : 'auto'; hero.inert = g > .8;
    me.style.clipPath = e === 1 ? 'none' : 'inset(' + px(D.t * q) + ' ' + px(D.r * q) + ' ' + px(D.b * q) + ' ' + px(D.l * q) + ' round ' + px(4 * q + 36 * Math.sin(Math.PI * e)) + ')';
    pic.style.transform = 'translate(' + px((D.fx - D.ix) * q) + ',' + px((D.fy - D.iy) * q) + ') scale(' + (D.k + (1 - D.k) * e).toFixed(5) + ')';
    eff.style.opacity = S.clamp((g - .06) / .3, 0, 1);
    o = S.clamp((g - .8) / .19, 0, 1); txt.style.opacity = o; txt.style.transform = 'translateY(' + px((1 - o) * 26) + ')';
  }
  function tick(t) {
    var dt = Math.min(.064, (t - last) / 1000 || .016) / 4; last = t;
    for (var i = 0; i < 4; i++) { v += (54 * (goal - g) - 14.7 * v) * dt; g += v * dt; } // critically damped: under a second, no bounce
    if (g < low) { g = low; v = Math.max(v, 0); }
    if (Math.abs(goal - g) < .0008 && Math.abs(v) < .004) { g = goal; v = 0; loop = 0; draw(); return; }
    draw(); loop = requestAnimationFrame(tick);
  }
  S.onScroll(function (h) {
    if (!D) return; var s = (scrollY - top0) / h, was = goal;
    if (s < .004) { goal = 0; turn = s; } else if (s > .4) { goal = 1; turn = s; }
    else if (goal) { turn = Math.max(turn, s); if (turn - s > .02) { goal = 0; turn = s; } }
    else { turn = Math.min(turn, s); if (s - turn > .003) { goal = 1; turn = s; } }
    low = goal ? S.clamp((s - .55) / .3, 0, 1) : 0; // a hard flick never leaves a half-open door behind
    if ((goal !== was || g < low) && !loop) { last = performance.now(); loop = requestAnimationFrame(tick); }
  });
  measure(); new ResizeObserver(measure).observe(fm); new ResizeObserver(measure).observe(hold); addEventListener('load', measure); if (document.fonts) document.fonts.ready.then(measure); wide.addEventListener('change', measure);
  if (D && scrollY > innerHeight * .4) { g = goal = 1; draw(); }
  function room() { return stage.offsetTop + innerHeight * .6; }
  // tabbing into the room opens the door first
  me.addEventListener('focusin', function () { if (D && scrollY < room() - 4) { scrollTo(0, room()); } });

  /* 3 to 6. a chapter starts: its piece of the F is drawn, the ground floods from there, the cards are dealt from there */
  var chs = $$('.ch'), steps = $('.toc');
  function pieces(f, n) { $$('.q', f).forEach(function (q) { q.classList.toggle('on', +q.classList[1].slice(1) <= n); }); }
  function settle(c) { c.dataset.navNow = c.dataset.flood; c.dataset.navBg = getComputedStyle(c).getPropertyValue('--g').trim(); S.ask(); }
  function aim(c) {
    var f = $('.ch-f', c).getBoundingClientRect(), r = c.getBoundingClientRect(), fx = f.left + f.width / 2, fy = f.top + f.height / 2;
    c.style.setProperty('--fx', fx - r.left + 'px'); c.style.setProperty('--fy', fy - r.top + 'px');
    var g = $('.cards', c).getBoundingClientRect(), left = 0, tot = $$('.pc', c).length;
    $$('.pc', c).forEach(function (p, i) { var cx = g.left + p.offsetLeft + p.offsetWidth / 2, cy = g.top + p.offsetTop + p.offsetHeight / 2; p.style.setProperty('--dx', fx - cx + 'px'); p.style.setProperty('--dy', fy - cy + 'px'); p.style.setProperty('--ro', 26 - i * 12 + 'deg'); p.style.setProperty('--k', tot - 1 - i); });
  }
  chs.forEach(function (c) {
    var n = +c.dataset.n, f = $('.ch-f', c);
    if (RM || c.getBoundingClientRect().top < innerHeight * .5) { pieces(f, n); settle(c); return; }
    pieces(f, n - 1); c.classList.add('armed'); c.wait = true;
  });
  function go(c) { c.wait = false; aim(c); void c.offsetWidth; c.classList.remove('armed'); pieces($('.ch-f', c), +c.dataset.n); settle(c); setTimeout($('.ch-f', c).nudge, 950); }
  S.onScroll(function (h) { chs.forEach(function (c) { if (c.wait && c.getBoundingClientRect().top < h * .56) go(c); }); });
  steps.onpart = function (at) { if (at >= 0) pieces(steps, at + 1); };
  $$('a[href^="#"]', hero).forEach(function (a) { a.addEventListener('click', function () { a.dataset.scrollOffset = hd.offsetHeight - 2; }, true); });
  // a card that gets the focus must be on the table
  chs.forEach(function (c) { c.addEventListener('focusin', function () { if (c.wait) go(c); }); });
  var calls = $('.calls'); if (!RM) { calls.classList.add('wait'); new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); calls.classList.remove('wait'); calls.classList.add('hit'); }, { threshold: .45 }).observe($('ul', calls)); }

  /* 7. people */
  var faces = $$('.ppl-faces button'), qs = $$('.ppl-q figure');
  faces.forEach(function (b, n) { b.addEventListener('click', function () { faces.forEach(function (f, j) { f.setAttribute('aria-pressed', j === n); qs[j].classList.toggle('on', j === n); }); }); });
})();
