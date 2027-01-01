/* ways.js — "what do you need": each tile opens its own dialog, and the dialog sends
   a short message through Web3Forms (same public key as the Contact page). */
(function () {
  'use strict';
  var S = window.studio, $$ = S.$$, T = S.t, KEY = '01bddd18-8c7c-4116-89d3-fbb96326f1c3', MAIL = 'farhadshariatmadari@gmail.com', from = null;
  function latin(s) { return s.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); }
  function morph(tile, d, change) { // the tile grows into the dialog where the browser can do it
    if (S.RM || !document.startViewTransition || !tile) { d.classList.remove('vt'); change(); return; }
    var opening = !d.open; d.classList.add('vt'); if (opening) tile.style.viewTransitionName = 'way';
    document.startViewTransition(function () { change(); tile.style.viewTransitionName = opening ? '' : 'way'; }).finished.finally(function () { tile.style.viewTransitionName = ''; });
  }
  function open(d, tile) {
    from = tile; morph(tile, d, function () { d.showModal(); d.scrollTop = 0; document.documentElement.classList.add('modal'); if (window.lenis) window.lenis.stop(); });
  }
  function shut(d) { if (d.open) morph(from, d, function () { d.close(); }); }
  $$('.wt').forEach(function (a) { var d = document.getElementById(a.dataset.open); a.addEventListener('click', function (e) { e.preventDefault(); open(d, a); }); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); open(d, a); } }); });
  $$('.wd').forEach(function (d) {
    d.addEventListener('close', function () { document.documentElement.classList.remove('modal'); if (window.lenis) window.lenis.start(); if (from) from.focus({ preventScroll: true }); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); shut(d); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.wd-x')) shut(d); });
    var f = d.querySelector('form'), c = f.elements.contact, err = d.querySelector('.wd-err'), b = f.querySelector('.btn'), lab = b.querySelector('span'), rest = lab.textContent;
    function bad(html) { err.innerHTML = html; c.setAttribute('aria-invalid', 'true'); }
    c.addEventListener('input', function () { err.textContent = ''; c.removeAttribute('aria-invalid'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (b.disabled) return;
      var v = latin(c.value.trim()), mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), tel = /^\+?[\d\s().-]{8,20}$/.test(v) && v.replace(/\D/g, '').length >= 8;
      if (!mail && !tel) { bad(v ? T('That doesn’t look like an email or a phone number.', 'این شبیه ایمیل یا شمارهٔ موبایل نیست.') : T('Leave an email or a mobile number so I can reply.', 'یک ایمیل یا شمارهٔ موبایل بنویسید تا جواب بدهم.')); c.focus(); return; }
      var text = f.elements.message.value.trim(), subject = d.dataset.topic + ' — ' + v, data = new FormData();
      data.append('access_key', KEY); data.append('subject', subject); data.append('from_name', 'Portfolio, ' + d.id); data.append(mail ? 'email' : 'phone', v); data.append('topic', d.dataset.topic); data.append('language', document.documentElement.lang); if (text) data.append('message', text); if (f.elements.botcheck.checked) data.append('botcheck', 'on');
      b.disabled = true; lab.textContent = T('Sending…', 'در حال فرستادن…'); var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 15000);
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: stop.signal }).then(function (r) { return r.json(); }).then(function (r) { if (!r.success) throw 0; f.hidden = true; var ok = d.querySelector('.wd-ok'), p = ok.querySelector('p'); p.textContent = T('I’ll reply to ', 'جواب را به این نشانی می‌فرستم: '); var i = document.createElement('bdi'); i.dir = 'ltr'; i.textContent = v; p.appendChild(i); ok.hidden = false; ok.focus(); })
        .catch(function () { var h = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); bad(T('It didn’t send. What you wrote is still here. ', 'فرستاده نشد. نوشته‌تان همین‌جاست. ') + '<a class="link" href="' + h + '">' + T('Send it by email', 'با ایمیل بفرستید') + '</a>'); })
        .finally(function () { clearTimeout(timer); b.disabled = false; lab.textContent = rest; });
    });
  });
  // a link such as fa#website lands on its tile and opens it
  function hash() { var d = document.getElementById(location.hash.slice(1)); if (d && d.classList.contains('wd') && !d.open) { var a = document.querySelector('.wt[data-open="' + d.id + '"]'); a.scrollIntoView({ block: 'center' }); open(d, a); } }
  addEventListener('hashchange', hash); if (document.readyState === 'complete') hash(); else addEventListener('load', hash);
})();
