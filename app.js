(function () {
  'use strict';
  var KEY = 'murabba.v1';
  var canvas = document.getElementById('qrCanvas');
  var ctx = canvas.getContext('2d');
  var note = document.getElementById('mNote');
  var mode = 'text';
  var current = null;

  if (window.qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  }

  var els = {
    text: document.getElementById('tText'),
    ssid: document.getElementById('wSsid'),
    pass: document.getElementById('wPass'),
    enc: document.getElementById('wEnc'),
    hidden: document.getElementById('wHidden'),
    name: document.getElementById('cName'),
    phone: document.getElementById('cPhone'),
    email: document.getElementById('cEmail'),
    ec: document.getElementById('ec')
  };

  function esc(s) { return String(s).replace(/([\\;,":])/g, '\\$1'); }

  function payload() {
    if (mode === 'text') return els.text.value.trim();
    if (mode === 'wifi') {
      var ssid = els.ssid.value.trim();
      if (!ssid) return '';
      var enc = els.enc.value;
      var p = 'WIFI:T:' + enc + ';S:' + esc(ssid) + ';';
      if (enc !== 'nopass' && els.pass.value) p += 'P:' + esc(els.pass.value) + ';';
      if (els.hidden.checked) p += 'H:true;';
      return p + ';';
    }
    var name = els.name.value.trim(), phone = els.phone.value.trim(), email = els.email.value.trim();
    if (!name && !phone && !email) return '';
    var v = 'BEGIN:VCARD\nVERSION:3.0\nFN:' + name + '\n';
    if (phone) v += 'TEL;TYPE=CELL:' + phone + '\n';
    if (email) v += 'EMAIL:' + email + '\n';
    return v + 'END:VCARD';
  }

  function draw(qr) {
    var n = qr.getModuleCount();
    var quiet = 4;
    var total = n + quiet * 2;
    var px = Math.max(1, Math.floor(512 / total));
    var size = px * total;
    canvas.width = size;
    canvas.height = size;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#111111';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * px, (r + quiet) * px, px, px);
      }
    }
  }

  function clearCanvas() {
    canvas.width = 512;
    canvas.height = 512;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#c9c3ba';
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('اكتب حاجة الأول', 256, 264);
    current = null;
  }

  function render() {
    var data = payload();
    note.hidden = true;
    if (!data) { clearCanvas(); save(); return; }
    try {
      var qr = qrcode(0, els.ec.value);
      qr.addData(data);
      qr.make();
      draw(qr);
      current = { qr: qr, data: data };
    } catch (e) {
      clearCanvas();
      note.textContent = 'النص طويل جدًا على رمز QR. قصّره شوية أو خفّض درجة التصحيح.';
      note.hidden = false;
    }
    save();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        mode: mode,
        text: els.text.value, ssid: els.ssid.value, pass: els.pass.value, enc: els.enc.value,
        hidden: els.hidden.checked, name: els.name.value, phone: els.phone.value, email: els.email.value,
        ec: els.ec.value
      }));
    } catch (e) {}
  }

  function load() {
    var d;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d) return;
    els.text.value = d.text || '';
    els.ssid.value = d.ssid || '';
    els.pass.value = d.pass || '';
    els.enc.value = d.enc || 'WPA';
    els.hidden.checked = !!d.hidden;
    els.name.value = d.name || '';
    els.phone.value = d.phone || '';
    els.email.value = d.email || '';
    els.ec.value = d.ec || 'M';
    if (d.mode) setMode(d.mode);
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll('.m-tabs button').forEach(function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-mode') === m));
    });
    document.querySelectorAll('.m-fields').forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== m;
    });
  }

  document.querySelectorAll('.m-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); render(); });
  });
  Object.keys(els).forEach(function (k) {
    els[k].addEventListener('input', render);
    els[k].addEventListener('change', render);
  });

  document.getElementById('dlPng').addEventListener('click', function () {
    if (!current) { note.textContent = 'مفيش رمز تتنزّله لسه.'; note.hidden = false; return; }
    var a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'murabba-qr.png';
    a.click();
  });

  document.getElementById('dlSvg').addEventListener('click', function () {
    if (!current) { note.textContent = 'مفيش رمز تتنزّله لسه.'; note.hidden = false; return; }
    var n = current.qr.getModuleCount(), quiet = 4, total = n + quiet * 2;
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">',
      '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>'];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (current.qr.isDark(r, c)) parts.push('<rect x="' + (c + quiet) + '" y="' + (r + quiet) + '" width="1" height="1" fill="#111111"/>');
    }
    parts.push('</svg>');
    var blob = new Blob([parts.join('')], { type: 'image/svg+xml' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'murabba-qr.svg';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });

  var theme = document.querySelector('[data-theme-toggle]');
  if (theme) theme.addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
    theme.setAttribute('aria-pressed', String(!dark));
  });

  load();
  render();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
