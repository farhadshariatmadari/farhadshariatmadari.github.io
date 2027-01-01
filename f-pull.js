/* f-pull.js — the chapter F as soft glass you can pull. Needs studio.js; runs before home-e.js.
   The logo's three strokes hang on eight small weights joined by springs. Pull one and its neighbours follow; let go and the
   whole mark swings home. The cards below hang from the same mark, so they feel the pull too. Each piece says which part it is. */
(function () {
  'use strict';
  var S = window.studio, $ = S.$, $$ = S.$$, RM = S.RM, T = S.t, uid = 0;
  var R = [[13.5, 70.5], [13.5, 42], [13.5, 13.5], [30.5, 13.5], [47.5, 13.5], [13.5, 46], [24, 46], [34, 46]]; // foot, mid, corner, mid, arm tip, bar root, mid, bar tip
  var LINK = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7]], OWN = [1, 1, 1, 2, 2, 1, 3, 3];
  var NAME = ['', T('Path', 'مسیر'), T('Platform', 'پلتفرم'), T('Team', 'تیم'), T('Product', 'محصول')];
  var LINE = { 1: [2, 1, 0], 2: [2, 3, 4], 3: [5, 6, 7] }; // each stroke: root, middle, end
  $$('.ch-f').forEach(function (svg) {
    var n = +svg.dataset.n, names = svg.dataset.names ? [''].concat(svg.dataset.names.split('|')) : NAME, box = svg.parentNode, sec = svg.closest('.ch'), cards = $('.cards', sec), tag = $('.fx-tag', box), id = 'fm' + uid++;
    function st(c, dx, dy, w, more) { return '<path class="l" data-w="' + w + '" ' + (dx || dy ? 'transform="translate(' + dx + ' ' + dy + ')" ' : '') + 'pathLength="100" style="stroke:' + c + '" ' + (more || '') + '/>'; }
    function tube(c, k) { return '<g class="q q' + k + '" data-k="' + (k === 4 ? 3 : k) + '">' + st(c, 0, 0, 27) + '<g filter="url(#' + id + 's)">' + st('rgba(20,8,90,.34)', 2.6, 3.4, 19.5) + st(c, -.6, -1, 18) + st('rgba(255,255,255,.34)', -4.4, -5, 7.5) + st('rgba(232,222,255,.4)', 7, 7.6, 2.6) + '</g><g filter="url(#' + id + 'h)">' + st('rgba(255,255,255,.9)', -6.6, -7.4, 1.7) + '</g>' + '</g>'; }
    svg.innerHTML = '<defs><filter id="' + id + 's" x="-100" y="-100" width="280" height="300" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="1.5"/></filter><filter id="' + id + 'd" x="-100" y="-100" width="280" height="300" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="4.5"/></filter>' +
      '<filter id="' + id + 'h" x="-100" y="-100" width="280" height="300" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation=".42"/></filter><mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="-100" y="-100" width="280" height="300"><path data-k="1" class="l" data-w="27" style="stroke:#fff"/></mask></defs>' +
      '<g class="gh"><path d="M13.5 70.5V13.5H47.5"/><path d="M13.5 46H34"/></g><g class="gh in"><path d="M13.5 70.5V13.5H47.5"/><path d="M13.5 46H34"/></g>' +
      '<g filter="url(#' + id + 'd)" transform="translate(3 9)" class="dr">' + [1, 2, 3].map(function (k) { return '<g class="q q' + k + '" data-k="' + k + '">' + st('var(--drop, rgba(30,16,110,.34))', 0, 0, 24) + '</g>'; }).join('') + '</g>' +
      tube('url(#g1)', 1) + tube('url(#g3)', 3) + tube('url(#g1)', 2) + '<g mask="url(#' + id + 'm)">' + tube('url(#g4)', 4) + '</g>';
    var ls = $$('.l', svg).map(function (p) { return [p, +(p.dataset.k || p.closest('[data-k]').dataset.k), +p.dataset.w]; });
    var P = R.map(function (r) { return [r[0], r[1]]; }), V = R.map(function () { return [0, 0]; }), held = -1, aim = null, near = null, raf = 0, t0 = 0, seen = false;
    function d2(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    function draw() {
      var d = {}, w = {};
      [1, 2, 3].forEach(function (k) { var a = P[LINE[k][0]], m = P[LINE[k][1]], e = P[LINE[k][2]], ra = R[LINE[k][0]], re = R[LINE[k][2]], f = function (v) { return v.toFixed(2); };
        d[k] = 'M' + f(a[0]) + ' ' + f(a[1]) + 'Q' + f(2 * m[0] - (a[0] + e[0]) / 2) + ' ' + f(2 * m[1] - (a[1] + e[1]) / 2) + ' ' + f(e[0]) + ' ' + f(e[1]); w[k] = S.clamp(Math.pow(d2(ra, re) / Math.max(4, d2(a, m) + d2(m, e)), .4), .6, 1.14); });
      ls.forEach(function (l) { l[0].setAttribute('d', d[l[1]]); l[0].style.strokeWidth = l[2] * (l[2] > 4 ? w[l[1]] : 1); });
      if (cards && !RM) { var x = 0, y = 0; P.forEach(function (p, i) { x += p[0] - R[i][0]; y += p[1] - R[i][1]; }); cards.style.setProperty('--px', (x * .17).toFixed(2) + 'px'); cards.style.setProperty('--py', (y * .17).toFixed(2) + 'px'); cards.style.setProperty('--pr', S.clamp(x * .012, -1.4, 1.4).toFixed(3) + 'deg'); }
    }
    function step(dt) {
      var A = P.map(function (p, i) { return [(R[i][0] - p[0]) * 85, (R[i][1] - p[1]) * 85]; });
      LINK.forEach(function (l) { var a = l[0], b = l[1]; for (var j = 0; j < 2; j++) { var f = ((P[b][j] - P[a][j]) - (R[b][j] - R[a][j])) * 360; A[a][j] += f; A[b][j] -= f; } });
      if (near && held < 0) { var i0 = near[0]; A[i0][0] += near[1] * 300; A[i0][1] += near[2] * 300; }
      var c = RM ? 26 : held >= 0 ? 15 : 6.5, e = 0;
      P.forEach(function (p, i) { if (i === held) { for (var q = 0; q < 2; q++) { var to = aim[q]; V[i][q] = (to - p[q]) * 22; p[q] += V[i][q] * dt; } return; } for (var j = 0; j < 2; j++) { V[i][j] += (A[i][j] - V[i][j] * c) * dt; p[j] += V[i][j] * dt; e += Math.abs(V[i][j]) + Math.abs(p[j] - R[i][j]) * 4; } });
      return e;
    }
    function loop(t) { var dt = Math.min(.034, (t - t0) / 1000 || .016); t0 = t; var e = 0, k = 4; for (var i = 0; i < k; i++) e = step(dt / k); draw(); if (e > .6 || held >= 0 || near) raf = requestAnimationFrame(loop); else { raf = 0; P = R.map(function (r) { return [r[0], r[1]]; }); V = R.map(function () { return [0, 0]; }); draw(); } }
    function wake() { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(loop); } }
    function at(e) { var r = svg.getBoundingClientRect(), k = 61 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
    function hit(p, slack) { var best = -1, bd = 1e9; P.forEach(function (q, i) { if (OWN[i] > n) return; var d = d2(p, q); if (d < bd) { bd = d; best = i; } }); return bd < 15 + slack ? best : -1; }
    function part(i, p) { return n === 4 && Math.abs(p[0] - 13.5) < 14 && Math.abs(p[1] - 46) < 14 ? 4 : OWN[i]; }
    function soft(p, r) { var x = p[0] - r[0], y = p[1] - r[1], l = Math.hypot(x, y) || 1, m = 58 * (1 - Math.exp(-l / 58)); return [r[0] + x / l * m, r[1] + y / l * m]; }
    function move(e) { var p = at(e); aim = soft([p[0] - grab[0], p[1] - grab[1]], R[held]); var r = box.getBoundingClientRect(); tag.style.translate = (e.clientX - r.left) + 'px ' + (e.clientY - r.top) + 'px'; wake(); }
    var grab = [0, 0];
    function down(e) {
      if (e.button || sec.classList.contains('armed')) return; var p = at(e), i = hit(p, e.pointerType === 'mouse' ? 0 : 5); if (i < 0) return;
      e.preventDefault(); held = i; near = null; grab = [p[0] - P[i][0], p[1] - P[i][1]]; aim = [P[i][0], P[i][1]]; try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      tag.textContent = names[part(i, p)]; box.classList.add('held'); document.documentElement.classList.add('pulled'); move(e);
    }
    function up() { if (held < 0) return; held = -1; aim = null; box.classList.remove('held'); wake(); }
    svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', function (e) {
      if (held >= 0) { move(e); return; } if (e.pointerType !== 'mouse' || RM) return;
      var p = at(e), i = hit(p, 4); svg.style.cursor = i < 0 ? '' : 'grab'; near = i < 0 ? null : [i, S.clamp((p[0] - R[i][0]) * .3, -4, 4), S.clamp((p[1] - R[i][1]) * .3, -4, 4)]; if (near) wake();
    });
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', function () { near = null; if (held < 0) wake(); });
    // a finger on the glass holds it; a finger beside it scrolls
    svg.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (e.touches.length === 1 && hit(at(t), 5) >= 0 && !sec.classList.contains('armed')) e.preventDefault(); }, { passive: false });
    svg.nudge = function () { if (RM) return; var i = n === 1 ? 0 : n === 2 ? 4 : n === 3 ? 7 : 5; V[i][0] += n === 1 ? 130 : 190; V[i][1] += n === 1 ? 60 : -150; wake(); };
    draw();
  });
})();
