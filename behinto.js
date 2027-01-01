/* behinto.js — the Behinto case. Needs studio.js first. */
(function () {
  'use strict';
  var S = window.studio, $ = S.$, $$ = S.$$, RM = S.RM, T = S.t, N = S.num, FA = S.FA;
  function press(list, n) { list.forEach(function (b, j) { b.setAttribute('aria-pressed', j === n); }); }
  function fly(els, change) { // move between two lists without a jump
    var a = els.map(function (e) { return e.getBoundingClientRect(); }); change(); if (RM) return;
    els.forEach(function (e, j) { var b = e.getBoundingClientRect(), x = a[j].left - b.left, y = a[j].top - b.top; if (x || y) e.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + x / 2 + 'px,' + (y / 2 - (x ? 34 : 0)) + 'px)' + (x ? ' rotate(' + (x < 0 ? 4 : -4) + 'deg)' : ''), offset: .5 }, { transform: 'none' }], { duration: 560 + j * 40, easing: 'cubic-bezier(.4,0,.15,1)' }); });
  }

  /* 1. the ball rolls to whoever you pick */
  var who = $$('.who'), roll = $('.roll'), says = $$('.bh-say p'), scr = $('.bh .scr'), spin = 0, at = 0, X = FA ? [86, 57, 28] : [14, 43, 72], off = FA ? -13 : 13;
  function pick(n) { press(who, n); spin += (X[n] - X[at]) * 9; at = n; roll.style.setProperty('--b', X[n] + off + '%'); roll.style.setProperty('--spin', spin + 'deg'); says.forEach(function (p, j) { p.classList.toggle('on', j === n); }); S.swap(scr, n); }
  who.forEach(function (b, n) { b.addEventListener('click', function () { pick(n); }); }); roll.style.setProperty('--b', X[0] + off + '%');

  /* 2. words light up as you read down */
  var from = $('.from'), ws = [];
  $$('p', from).forEach(function (p) { [].slice.call(p.childNodes).forEach(function (n) { var em = n.nodeType === 1, f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (t) { if (!t.trim()) { f.appendChild(document.createTextNode(t)); return; } var s = document.createElement(em ? 'em' : 'span'); s.className = 'w'; s.textContent = t; ws.push(s); f.appendChild(s); }); p.replaceChild(f, n); }); });
  if (RM) ws.forEach(function (w) { w.classList.add('lit'); }); else S.onScroll(function (h) { var r = from.getBoundingClientRect(); if (r.top > h || r.bottom < -h) return; var n = S.clamp((h * .78 - r.top) / (r.height * .82), 0, 1) * ws.length; ws.forEach(function (w, j) { w.classList.toggle('lit', j < n); }); });

  /* 3. who decides */
  var qs = $$('.asks-l button'), seats = $$('.seats li'), ans = $('.asks-a');
  function ask(n) { press(qs, n); var on = qs[n].dataset.on.split(' '); seats.forEach(function (s, j) { s.classList.toggle('on', on.indexOf(String(j)) > -1); s.style.transitionDelay = RM ? '0s' : j * .05 + 's'; }); ans.innerHTML = S.rich(qs[n].dataset.a); }
  qs.forEach(function (b, n) { b.addEventListener('click', function () { ask(n); }); }); ask(0);

  /* 4. scope: you cut it, then see what I cut */
  var v1 = $('#v1'), later = $('#later'), items = $$('.scope li'), note = $('#scope-note'), cmp = $('#scope-cmp'), c1 = $('#c1'), c2 = $('#c2'), done = false;
  function count() { c1.textContent = N(v1.children.length); c2.textContent = N(later.children.length); $$('.scope li button').forEach(function (b) { var inV1 = v1.contains(b); b.setAttribute('aria-label', b.textContent + (inV1 ? T('. In version one. Move to later', '. در نسخهٔ اول. ببر به بعداً') : T('. Later. Move to version one', '. بعداً. بیاور به نسخهٔ اول'))); }); }
  items.forEach(function (li) { $('button', li).addEventListener('click', function () { var b = this; fly(items, function () { (v1.contains(li) ? later : v1).appendChild(li); }); b.focus({ preventScroll: true }); count(); if (done) { done = false; cmp.hidden = false; } var n = v1.children.length; note.textContent = n ? T(n + (n === 1 ? ' thing' : ' things') + ' to design, build and explain before anyone can start.', N(n) + ' چیز که باید طراحی، ساخته و توضیح داده شود تا کسی بتواند شروع کند.') : T('Nothing in it yet. What would someone need on the first day?', 'هنوز خالی است. روز اول، یک نفر واقعاً به چه چیزی نیاز دارد؟'); }); });
  cmp.addEventListener('click', function () {
    var n = v1.children.length, same = n === 1 && v1.contains(items[0]);
    fly(items, function () { items.forEach(function (li, j) { (j ? later : v1).appendChild(li); }); }); count(); done = true;
    note.innerHTML = S.rich(FA ? (same ? 'همان انتخاب من. ' : 'شما ' + N(n) + ' مورد نگه داشتید، **من یکی.** ') + 'می‌توانید **پدرتان را اضافه کنید**، بدون اینکه تصمیم بگیرید چه کس دیگری دسترسی داشته باشد. تماس با دستیار هوشمند هم ماند برای بعد، چون برای نسخهٔ اول گران و زمان‌بر بود.' : (same ? 'Same answer as mine. ' : 'You had ' + n + '. **I kept one.** ') + 'You can **add your father** without deciding who else gets in or what they may change. Calls with the AI assistant wait too: they cost too much and take too long to build for a first version.');
  }); count();

  /* 5. two doors */
  var doors = $$('.door'); function cut(v) { doors.forEach(function (d) { var on = v === 'after'; d.classList.toggle('cut', on); $('b', d).textContent = on ? d.dataset.to : d.dataset.was; }); }
  $$('.steps i').forEach(function (i, n) { i.style.transitionDelay = RM ? '0s' : (n % 12) * .04 + 's'; }); var dp = $('.doors-sw .pill'), dt = false;
  S.pill(dp, function (v) { dt = true; cut(v); });
  new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(function () { if (dt) return; var a = $('input[value=after]', dp); a.checked = true; a.dispatchEvent(new Event('change')); }, RM ? 0 : 1100); }, { threshold: .55 }).observe($('.doors'));

  /* 6. one press or two */
  var mode = 'two', stepN = 0, go = $('#go'), day = $('#day'), say = $('.try-say');
  function paint() {
    day.classList.remove('in'); go.disabled = false;
    if (mode === 'two') { go.textContent = stepN === 0 ? T('Confirm', 'تأیید') : stepN === 1 ? T('Add to calendar', 'افزودن به تقویم') : T('In your calendar', 'در تقویم شماست'); say.textContent = ['', T('Confirmed. But look at Tuesday: it isn’t there yet.', 'تأیید شد. ولی سه‌شنبه را ببینید، هنوز خالی است.'), T('Now it is. It took a second press you had to notice.', 'حالا ثبت شد، با دکمهٔ دومی که باید متوجهش می‌شدید.')][stepN]; if (stepN === 2) { day.classList.add('in'); go.disabled = true; } }
    else { go.textContent = stepN ? T('In your calendar', 'در تقویم شماست') : T('Confirm and add to calendar', 'تأیید و افزودن به تقویم'); say.textContent = stepN ? T('One press, and the button says what it does.', 'یک بار زدن کافی بود و دکمه گفت چه می‌کند.') : ''; if (stepN) { day.classList.add('in'); go.disabled = true; } }
  }
  go.addEventListener('click', function () { stepN++; paint(); }); S.pill($('.once .pill'), function (v) { mode = v; stepN = 0; paint(); }); paint();

  /* 7. the hospital's side */
  var ds = $('#desk-say'), D = FA ? { today: '**نمای صبح:** چه کسی چکاپ داده، چه کسی رسیدگی می‌خواهد و هشدار قرمز چقدر منتظر مانده.', list: '**کسانی که باید اول با آن‌ها تماس گرفت.** اورژانسی‌ها بالا هستند، همراه جوابی که هشدار داده.', ideas: 'الگوهایی که دستیار می‌تواند پیدا کند. هر کدام مبنایش را نشان می‌دهد و **تیم درمان آن را می‌پذیرد یا رد می‌کند.**' } : { today: '**The morning view:** who checked in, who needs care, and how long a red alert waited.', list: '**The people to call first.** Urgent at the top, with the answer that raised it.', ideas: 'Patterns the assistant could spot. Each one shows what it’s based on, and **the care team accepts it or says no.**' };
  ds.innerHTML = S.rich(D.today);
  S.pill($('.desk-g .pill'), function (v) { S.swap($('.desk .view'), v); ds.innerHTML = S.rich(D[v]); });

  /* 9. light and dark are one system */
  var cm = $('.cmp'), ci = $('input', cm); ci.addEventListener('input', function () { cm.style.setProperty('--p', ci.value + '%'); });

  /* 10. the site scrolls inside its window as the page scrolls */
  var v = $('.web .view'), vi = $('img', v); if (!RM) S.onScroll(function (h) { var r = v.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; var p = S.clamp((h * .8 - r.top) / (h * .8 + r.height * .6), 0, 1); vi.style.transform = 'translateY(' + -p * Math.max(0, vi.offsetHeight - r.height) * .62 + 'px)'; });
})();
