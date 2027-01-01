/* case.js — the project cases. studio.js first. One generic piece (steps), then one piece per product; each looks for its own markup. */
(function () {
  'use strict';
  var S = window.studio, $ = S.$, $$ = S.$$, RM = S.RM;
  function press(bs, on) { bs.forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }

  /* steps: radios on one side, [data-k] pictures on the other */
  $$('.st').forEach(function (st) {
    $$('.st-l input', st).forEach(function (i) { i.addEventListener('change', function () { $$('.st-v > *', st).forEach(function (v) { v.classList.toggle('on', v.dataset.k === i.value); }); }); });
  });

  /* Trio: the team, from one to five and on without me */
  var tm = $('#tm'); if (tm) S.pill($('.pill', tm), function (v) { tm.dataset.at = v; $$('.tm-say p', tm).forEach(function (p) { p.classList.toggle('on', p.dataset.k === v); }); });

  /* Digikala Mehr: a thousand carts */
  var dots = $('#dots');
  if (dots) {
    var all = [], paid = [], html = ''; for (var n = 0; n < 1000; n++) html += '<i></i>'; dots.innerHTML = html; all = $$('i', dots);
    for (var k = 0, seed = 17; paid.length < 28; k++) { seed = (seed * 421 + 173) % 1000; if (paid.indexOf(seed) < 0) paid.push(seed); }
    var num = $('#dots-n'), cur = 4, tw;
    var show = function (to) {
      paid.forEach(function (p, i) { all[p].style.transitionDelay = (i < 4 ? 0 : (i - 4) * 26) + 'ms'; all[p].classList.toggle('on', i < to); });
      cancelAnimationFrame(tw); var from = cur, t0 = performance.now(); (function step(t) { var q = RM ? 1 : S.clamp((t - t0) / 700, 0, 1); cur = Math.round(from + (to - from) * q); num.textContent = cur; if (q < 1) tw = requestAnimationFrame(step); })(t0);
    };
    show(4); S.pill($('#dots-p'), function (v) { show(+v); });
  }

  /* Zeero: one ride, four stops */
  var ride = $('#ride');
  if (ride) {
    var path = $('.rt-on', ride), me = $('.rt-me', ride), r = $('input[type=range]', ride), L = path.getTotalLength(), ph = $('.scr', ride), bs = $$('.rt-b button', ride), says = $$('.rt-say p', ride), at = 0, raf;
    path.style.strokeDasharray = L;
    var draw = function (v) { var p = path.getPointAtLength(L * v / 3); me.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')'); path.style.strokeDashoffset = L * (1 - v / 3); var s = Math.round(v); if (s !== at) { at = s; S.swap(ph, s); press(bs, bs[s]); says.forEach(function (q, i) { q.classList.toggle('on', i === s); }); } r.setAttribute('aria-valuetext', bs[s].textContent); };
    var go = function (to) { cancelAnimationFrame(raf); var from = +r.value, t0 = performance.now(), d = RM ? 1 : 420 + Math.abs(to - from) * 260; (function step(t) { var q = S.clamp((t - t0) / d, 0, 1), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; r.value = from + (to - from) * e; draw(+r.value); if (q < 1) raf = requestAnimationFrame(step); })(t0); };
    r.addEventListener('input', function () { cancelAnimationFrame(raf); draw(+r.value); }); r.addEventListener('change', function () { go(Math.round(r.value)); });
    r.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); go(S.clamp(Math.round(r.value) + d, 0, 3)); } });
    bs.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); }); draw(0);
  }

  /* Safes: twelve switches by hand, or one age */
  var sf = $('#sf');
  if (sf) {
    var sw = $$('.sf-g input', sf), say = $('#sf-say'), ages = $$('.sf-age input', sf), count = function () { var c = sw.filter(function (s) { return s.checked; }).length; return c; };
    var tell = function (auto) { var c = count(); say.innerHTML = auto ? S.rich('**One choice**, and all twelve rules are set.') : c === 12 ? S.rich('All twelve, by hand. **Many parents had left by now.**') : S.rich('**' + c + ' of 12** rules set' + (c ? '.' : '. Try it, or pick an age.')); };
    sw.forEach(function (s, i) { s.parentNode.style.setProperty('--n', i); s.addEventListener('change', function () { sf.classList.remove('wave'); ages.forEach(function (a) { a.checked = false; }); tell(false); }); });
    ages.forEach(function (a) { a.addEventListener('change', function () { sf.classList.add('wave'); sw.forEach(function (s) { s.checked = false; }); sf.offsetWidth; sw.forEach(function (s) { s.checked = true; }); tell(true); }); });
    $('#sf-off').addEventListener('click', function () { sf.classList.remove('wave'); sw.forEach(function (s) { s.checked = false; }); ages.forEach(function (a) { a.checked = false; }); tell(false); }); tell(false);
  }

  /* Agrino: post an ad without a form */
  var ch = $('#chat');
  if (ch) {
    var log = $('.ch-log', ch), chips = $('.ch-c', ch), got = [], Q = [['What are you selling?', ['Wheat', 'Rice', 'Corn']], ['How much do you have?', ['1 ton', '5 tons', '20 tons']], ['What price do you want?', ['Today’s average', 'Open to offers']]];
    var add = function (txt, who) { var p = document.createElement('p'); p.className = who; p.textContent = txt; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; };
    var offer = function (list, fn) { chips.innerHTML = ''; list.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { fn(t); }); chips.appendChild(b); }); };
    var later = function (fn) { chips.innerHTML = ''; setTimeout(function () { fn(); var b = $('button', chips); if (b) b.focus({ preventScroll: true }); }, RM ? 0 : 520); };
    var start = function (again) { log.innerHTML = ''; got = []; add(Q[0][0], 'bot'); ask(); };
    var ask = function () { offer(Q[got.length][1], function (t) { add(t, 'me'); got.push(t); later(function () { if (got.length < 3) { add(Q[got.length][0], 'bot'); ask(); } else { var p = add('', 'bot sumup'); p.innerHTML = '<span>Is this right?</span><b>' + got[0] + ', ' + got[1] + '</b><span>Price: ' + got[2].toLowerCase() + '</span>'; offer(['Post it', 'Start again'], function (x) { if (x === 'Post it') { add(x, 'me'); later(function () { add('Your ad is up. Three answers, no form.', 'bot'); offer(['Sell something else'], start); }); } else start(); }); log.scrollTop = log.scrollHeight; } }); }); };
    start();
  }

  /* Vendora: filters that sit in the search field */
  var vf = $('#vf');
  if (vf) {
    var tags = $('.vf-tags', vf), rows = $$('tbody tr', vf), on = {}, save = $('.vf-save', vf), views = $('.vf-views', vf), cnt = $('#vf-n');
    var paint = function () {
      tags.innerHTML = ''; var keys = Object.keys(on);
      keys.forEach(function (f) { var s = document.createElement('span'); s.className = 'vf-tag'; s.innerHTML = '<span>' + f + '</span><button type="button" class="vf-is" aria-label="' + f + ' ' + (on[f].not ? 'is not' : 'is') + ' ' + on[f].v + '. Press to switch">' + (on[f].not ? 'is not' : 'is') + '</button><span>' + on[f].v + '</span><button type="button" class="vf-x" aria-label="Remove ' + f + ' filter">×</button>'; $('.vf-is', s).addEventListener('click', function () { on[f].not = !on[f].not; paint(); var b = $$('.vf-is', tags)[keys.indexOf(f)]; b && b.focus(); }); $('.vf-x', s).addEventListener('click', function () { delete on[f]; paint(); $('.vf-o button', vf).focus(); }); tags.appendChild(s); });
      if (!keys.length) tags.innerHTML = '<span class="vf-ph">Pick a filter below</span>';
      var left = 0; rows.forEach(function (tr) { var ok = keys.every(function (f) { return (tr.dataset[f.toLowerCase()] === on[f].v) !== !!on[f].not; }); tr.hidden = !ok; left += ok; }); cnt.textContent = left + ' of ' + rows.length + ' orders'; save.disabled = !keys.length;
      $$('.vf-o button', vf).forEach(function (b) { var f = b.dataset.f; b.setAttribute('aria-pressed', !!on[f] && on[f].v === b.dataset.v); });
    };
    $$('.vf-o button', vf).forEach(function (b) { b.addEventListener('click', function () { var f = b.dataset.f; if (on[f] && on[f].v === b.dataset.v) delete on[f]; else on[f] = { v: b.dataset.v, not: false }; paint(); }); });
    save.addEventListener('click', function () { var copy = JSON.stringify(on), name = Object.keys(on).map(function (f) { return (on[f].not ? 'not ' : '') + on[f].v.toLowerCase(); }).join(', '); name = name.charAt(0).toUpperCase() + name.slice(1); if ($$('button', views).some(function (b) { return b.textContent === name; })) return; var b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', function () { on = JSON.parse(copy); paint(); }); views.appendChild(b); });
    $('.vf-all', vf).addEventListener('click', function () { on = {}; paint(); });
    on = { Payment: { v: 'Paid', not: false } }; paint();
  }

  /* National AI Platform: where do you belong */
  var og = $('#og');
  if (og) { var sync = function () { $$('.og-l input', og).forEach(function (i) { $$('[data-o="' + i.value + '"]', og).forEach(function (e) { e.classList.toggle('in', i.checked); }); }); og.classList.toggle('none', !$('.og-l input:checked', og)); }; $$('.og-l input', og).forEach(function (i) { i.addEventListener('change', sync); }); sync(); }
})();
