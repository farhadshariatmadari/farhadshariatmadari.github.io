/* pages.js — Work, About, How I work and Contact. Needs studio.js. */
(function () {
  'use strict';
  var S = window.studio, $ = S.$, $$ = S.$$;

  /* Work: the page takes the colour of the name you point at. On touch and small screens the same list is nine cards */
  var wx = $('.wx');
  if (wx) {
    var li = $$('li', wx), big = matchMedia('(min-width: 1000px) and (min-height: 560px) and (hover: hover)'), wait = 0;
    var show = function (l) { if (!big.matches) return; li.forEach(function (x) { x.classList.toggle('on', x === l); }); wx.style.setProperty('--c', l.style.getPropertyValue('--c')); wx.style.setProperty('--i', l.style.getPropertyValue('--i')); wx.dataset.navNow = l.dataset.g; S.ask(); };
    var fit = function () {
      wx.classList.toggle('wk', big.matches);
      li.forEach(function (l) { l.classList.toggle('wk', !big.matches); if (big.matches) delete l.dataset.nav; else l.dataset.nav = l.dataset.g; });
      if (big.matches) show($('li.on', wx)); else { wx.style.setProperty('--c', '#f6f7f9'); wx.style.setProperty('--i', '#0e121b'); wx.dataset.navNow = 'light'; S.ask(); }
    };
    li.forEach(function (l) { l.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(show, 50, l); }); l.addEventListener('focusin', function () { if ($('a', l).matches(':focus-visible')) show(l); }); });
    wx.addEventListener('pointerleave', function () { clearTimeout(wait); });
    wx.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowUp: -1 }[e.key], n = li.indexOf(document.activeElement.closest('li')); if (!k || n < 0) return; e.preventDefault(); $('a', li[(n + k + li.length) % li.length]).focus(); });
    big.addEventListener('change', fit); fit();
  }

  /* How I work: the step in the middle of the screen draws the F up to its own piece */
  var hw = $('.hw');
  if (hw) {
    var st = $$('.hs', hw), q = $$('.hf .q', hw), now = -1;
    S.onScroll(function (h) {
      var n = 0; st.forEach(function (s, i) { if (s.getBoundingClientRect().top < h * .55) n = i; }); if (n === now) return; now = n;
      q.forEach(function (p) { p.classList.toggle('on', +/q(\d)/.exec(p.getAttribute('class'))[1] <= n + 1); }); hw.style.setProperty('--hb', st[n].style.getPropertyValue('--sc')); hw.classList.toggle('dk', st[n].dataset.nav === 'dark'); st.forEach(function (s) { s.dataset.navNow = st[n].dataset.nav; s.dataset.navBg = st[n].style.getPropertyValue('--sc'); });
    });
  }

  /* Contact: same key and rules as the home page's dialogs. Success shows only when the service says so */
  var f = $('#cform');
  if (f) {
    var c = f.elements.contact, err = $('#c-e'), b = $('.btn', f), lab = $('span', b), rest = lab.textContent, ok = $('#cok'), MAIL = 'farhadshariatmadari@gmail.com';
    var latin = function (s) { return s.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); };
    c.addEventListener('input', function () { err.textContent = ''; c.removeAttribute('aria-invalid'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (b.disabled) return;
      var v = latin(c.value.trim()), mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), tel = /^\+?[\d\s().-]{8,20}$/.test(v) && v.replace(/\D/g, '').length >= 8;
      if (!mail && !tel) { err.textContent = v ? 'That doesn’t look like an email or a phone number.' : 'Leave an email or a mobile number so I can reply.'; c.setAttribute('aria-invalid', 'true'); c.focus(); return; }
      var name = f.elements.name.value.trim(), text = f.elements.message.value.trim(), how = f.elements.engagement.value, subject = 'Portfolio message — ' + (name || v) + (tel && name ? ' — ' + v : ''), data = new FormData();
      data.append('access_key', f.elements.access_key.value); data.append('subject', subject); data.append('from_name', name || 'Portfolio, Contact'); if (name) data.append('name', name); data.append(mail ? 'email' : 'phone', v); data.append('engagement', how); if (text) data.append('message', text); if (f.elements.botcheck.checked) data.append('botcheck', 'on');
      b.disabled = true; lab.textContent = 'Sending…'; var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 15000);
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: stop.signal }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.success) throw 0; f.hidden = true; err.textContent = ''; var p = $('p', ok); p.textContent = 'I’ll reply to '; var i = document.createElement('bdi'); i.dir = 'ltr'; i.textContent = v; p.appendChild(i); p.appendChild(document.createTextNode(', usually within a day or two.')); ok.hidden = false; ok.focus();
        $$('.q', ok).forEach(function (s, n) { s.classList.remove('on'); setTimeout(function () { s.classList.add('on'); }, S.RM ? 0 : 200 + n * 260); });
      }).catch(function () { err.textContent = 'It didn’t send. What you wrote is still here. '; var a = document.createElement('a'); a.className = 'link'; a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); a.textContent = 'Send it by email'; err.appendChild(a); })
        .finally(function () { clearTimeout(timer); b.disabled = false; lab.textContent = rest; });
    });
    $('#cagain').addEventListener('click', function () { ok.hidden = true; f.hidden = false; f.elements.message.value = ''; f.elements.message.focus(); });
  }
})();
