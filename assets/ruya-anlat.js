/* Hero karuseli, YAZ / Sesli anlat formları ve ses kaydının e-postaya gönderilmesi */
(function () {
  'use strict';
  var MAIL = 'ruyaalemiyorum@gmail.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + MAIL;
  var ENDPOINT_FORM = 'https://formsubmit.co/' + MAIL;
  var MAX_SEC = 15 * 60;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Karusel ---------- */
  var car = document.getElementById('heroCar');
  if (car) {
    var track = car.querySelector('.hc-track');
    var slides = car.querySelectorAll('.hc-slide');
    var dots = car.querySelectorAll('.hc-dot');
    var page = 0, timer = null, paused = false;
    function go(i) {
      page = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * page) + '%)';
      slides.forEach(function (s, k) {
        var on = k === page;
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        s.querySelectorAll('a').forEach(function (a) { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
      });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === page); if (k === page) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function start() { stop(); if (!reduce && !paused) timer = setInterval(function () { go(page + 1); }, 6000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    car.querySelectorAll('.hc-arrow').forEach(function (b) { b.addEventListener('click', function () { go(page + (+b.getAttribute('data-dir'))); start(); }); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-i')); start(); }); });
    car.addEventListener('mouseenter', function () { paused = true; stop(); });
    car.addEventListener('mouseleave', function () { paused = false; start(); });
    car.addEventListener('focusin', function () { paused = true; stop(); });
    car.addEventListener('focusout', function () { paused = false; start(); });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(page - 1); if (e.key === 'ArrowRight') go(page + 1); });
    var vp = car.querySelector('.hc-viewport'), sx = null, sy = null;
    vp.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    vp.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(page + (dx < 0 ? 1 : -1)); start(); }
      sx = null;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    go(0); start();
  }

  /* ---------- Yardımcılar ---------- */
  var REQ = ['rumuz', 'yas', 'cinsiyet', 'medeni'];
  var LABEL = { rumuz: 'Rumuz', yas: 'Yaş', cinsiyet: 'Cinsiyet', medeni: 'Medeni durum', izin: 'Yayın izni' };
  function val(form, n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }
  function checkRequired(form, names) {
    var missing = [];
    names.forEach(function (n) {
      var el = form.elements[n]; if (!el) return;
      var ok = el.type === 'checkbox' ? el.checked : String(el.value || '').trim() !== '';
      if (n === 'yas' && ok) { var y = +el.value; ok = y >= 1 && y <= 120; }
      el.classList.toggle('bad', !ok);
      if (!ok) missing.push(LABEL[n] || n);
    });
    return missing;
  }
  function stamp() { var d = new Date(); function p(x) { return (x < 10 ? '0' : '') + x; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()); }
  function slug(t) { return (t || 'rumuz').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'rumuz'; }

  function send(fields, file) {
    var fd = new FormData();
    Object.keys(fields).forEach(function (k) { if (fields[k] !== '' && fields[k] != null) fd.append(k, fields[k]); });
    fd.append('_template', 'table');
    fd.append('_captcha', 'false');
    if (file) fd.append('attachment', file, file.name);
    return fetch(ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'Gönderilemedi'); return j; }); })
      .catch(function (err) { if (file) return sendViaForm(fields, file); throw err; });
  }
  // Yedek yol: klasik multipart form, gizli iframe içine gönderilir
  function sendViaForm(fields, file) {
    return new Promise(function (res, rej) {
      try {
        var name = 'fs' + Date.now(), ifr = document.createElement('iframe');
        ifr.name = name; ifr.hidden = true; document.body.appendChild(ifr);
        var f = document.createElement('form');
        f.action = ENDPOINT_FORM; f.method = 'POST'; f.enctype = 'multipart/form-data'; f.target = name; f.hidden = true;
        var all = Object.assign({ _template: 'table', _captcha: 'false' }, fields);
        Object.keys(all).forEach(function (k) { var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = all[k] == null ? '' : all[k]; f.appendChild(i); });
        var fi = document.createElement('input'); fi.type = 'file'; fi.name = 'attachment';
        var dt = new DataTransfer(); dt.items.add(file); fi.files = dt.files; f.appendChild(fi);
        document.body.appendChild(f);
        ifr.addEventListener('load', function () { res({}); setTimeout(function () { f.remove(); ifr.remove(); }, 1000); });
        f.submit();
      } catch (e) { rej(e); }
    });
  }

  /* ---------- Ses kaydedici ---------- */
  function pickType() {
    var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported(c[i])) return c[i];
    return '';
  }
  function ext(t) { return /mp4/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : 'webm'; }

  function Recorder(box, opts) {
    var btn = box.querySelector('[data-act="toggle"]'), lbl = box.querySelector('.rec-lbl'), time = box.querySelector('.rec-time');
    var audio = box.querySelector('.rec-audio'), status = box.querySelector('.rec-status'), retry = box.querySelector('[data-act="retry"]');
    var mr = null, chunks = [], stream = null, t0 = 0, tick = null, lastFile = null, lastFields = null, busy = false;
    function say(msg, cls) { status.textContent = msg; status.className = 'rec-status' + (cls ? ' ' + cls : ''); }
    function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    function deliver() {
      busy = true; btn.disabled = true; retry.hidden = true;
      say('Ses kaydınız gönderiliyor…');
      send(lastFields, lastFile).then(function () {
        say('Teşekkürler! Sesli rüyanız Bünyamin Hoca\'ya ulaştı.', 'ok');
        lbl.textContent = 'Yeni kayıt başlat'; if (opts.onSent) opts.onSent();
      }).catch(function () {
        say('Gönderim başarısız oldu. İnternet bağlantınızı kontrol edip tekrar deneyin.', 'err'); retry.hidden = false;
      }).then(function () { busy = false; btn.disabled = false; });
    }
    function finish() {
      clearInterval(tick); box.classList.remove('live');
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      var type = (mr && mr.mimeType) || pickType() || 'audio/webm';
      var blob = new Blob(chunks, { type: type.split(';')[0] });
      if (!blob.size) { say('Kayıt alınamadı, lütfen tekrar deneyin.', 'err'); lbl.textContent = 'Kaydı başlat'; return; }
      var fields = opts.fields();
      lastFile = new File([blob], 'ruya-' + slug(fields.Rumuz) + '-' + stamp() + '.' + ext(type), { type: blob.type });
      lastFields = Object.assign(fields, { 'Kayıt süresi': fmt((Date.now() - t0) / 1000), _subject: 'Sesli rüya · ' + (fields.Rumuz || '') });
      audio.src = URL.createObjectURL(blob); audio.hidden = false;
      lbl.textContent = 'Kaydı başlat';
      deliver();
    }
    btn.addEventListener('click', function () {
      if (busy) return;
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      if (!opts.validate()) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { say('Tarayıcınız ses kaydını desteklemiyor. Lütfen "YAZ" seçeneğini kullanın.', 'err'); return; }
      say('Mikrofon izni bekleniyor…');
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
        stream = s; chunks = []; var type = pickType();
        mr = new MediaRecorder(s, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined);
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = finish;
        mr.start(1000); t0 = Date.now(); box.classList.add('live'); audio.hidden = true;
        lbl.textContent = 'Kaydı bitir ve gönder'; say('Kayıt yapılıyor… Rüyanızı anlatın.');
        time.textContent = '00:00';
        tick = setInterval(function () { var s = (Date.now() - t0) / 1000; time.textContent = fmt(s); if (s >= MAX_SEC && mr.state === 'recording') mr.stop(); }, 250);
      }).catch(function () { say('Mikrofona erişilemedi. Tarayıcı izinlerini kontrol edin.', 'err'); });
    });
    retry.addEventListener('click', function () { if (lastFile && !busy) deliver(); });
    this.recording = function () { return mr && mr.state === 'recording'; };
    this.stop = function () { if (mr && mr.state === 'recording') mr.stop(); };
  }

  function setMode(scope, mode) {
    scope.querySelectorAll('.mode-btn').forEach(function (b) { var on = b.getAttribute('data-mode') === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }

  /* ---------- Hero hızlı formu ---------- */
  var qf = document.getElementById('quickForm');
  var lf = document.getElementById('letterForm');
  var letterMode = document.querySelector('.letter-mode');

  function copyToLetter() {
    if (!lf) return;
    REQ.forEach(function (n) { var a = qf.elements[n], b = lf.elements[n]; if (a && b && a.value) b.value = a.value; });
    if (qf.elements.izin && qf.elements.izin.checked && lf.elements.izin) lf.elements.izin.checked = true;
  }

  if (qf) {
    var qErr = qf.querySelector('.qf-err'), qRec = qf.querySelector('[data-rec]'), qNext = qf.querySelector('.qf-next');
    function qValidate(names) {
      var miss = checkRequired(qf, names);
      qErr.hidden = !miss.length; qErr.textContent = miss.length ? 'Lütfen doldurun: ' + miss.join(', ') : '';
      return !miss.length;
    }
    qf.querySelectorAll('.mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mode'); setMode(qf, m); qRec.hidden = m !== 'ses';
        qErr.hidden = true;
      });
    });
    new Recorder(qRec, {
      validate: function () { return qValidate(REQ.concat('izin')); },
      fields: function () { return { Rumuz: val(qf, 'rumuz'), 'Yaş': val(qf, 'yas'), Cinsiyet: val(qf, 'cinsiyet'), 'Medeni durum': val(qf, 'medeni'), 'Yayın izni': 'Evet', Kaynak: 'Ana sayfa · Sesli anlat' }; }
    });
    qNext.addEventListener('click', function (e) {
      if (!qValidate(REQ)) { e.preventDefault(); return; }
      copyToLetter();
      if (lf && letterMode) { var sesOn = qf.querySelector('.mode-btn.on').getAttribute('data-mode') === 'ses'; applyLetterMode(sesOn ? 'ses' : 'yaz'); }
      setTimeout(function () { var t = lf && (lf.classList.contains('voice') ? lf.querySelector('.rec-btn') : lf.elements.ruya); if (t) t.focus({ preventScroll: true }); }, 700);
    });
    qf.addEventListener('submit', function (e) { e.preventDefault(); qNext.click(); });
    qf.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
  }

  /* ---------- Mektup formu ---------- */
  var applyLetterMode = function () {};
  if (lf) {
    var lRec = lf.querySelector('[data-rec]');
    var msg = document.createElement('p'); msg.className = 'form-msg'; msg.setAttribute('role', 'status'); msg.hidden = true;
    lf.parentNode.insertBefore(msg, lf.nextSibling);
    function lMsg(t, err) { msg.hidden = !t; msg.textContent = t || ''; msg.classList.toggle('err', !!err); }
    applyLetterMode = function (m) {
      if (letterMode) setMode(letterMode, m);
      var voice = m === 'ses'; lf.classList.toggle('voice', voice); lRec.hidden = !voice;
      lf.elements.ruya.required = !voice;
    };
    if (letterMode) letterMode.querySelectorAll('.mode-btn').forEach(function (b) { b.addEventListener('click', function () { applyLetterMode(b.getAttribute('data-mode')); }); });
    function letterFields(src) {
      var g = function (n) { return val(lf, n); };
      var film = lf.querySelector('input[name="film"]:checked');
      return { Rumuz: g('rumuz'), 'Yaş': g('yas'), Cinsiyet: g('cinsiyet'), 'Medeni durum': g('medeni'), Memleket: g('memleket'), 'Yaşadığı ülke': g('ulke'), Meslek: g('meslek'), Din: g('din'), 'Alışkanlıklar ve hobiler': g('hobiler'), Fobiler: g('fobiler'), 'Film/belgesel izledi mi': film ? film.value : '', 'Film/belgesel adı': g('film_adi'), 'Yayın izni': lf.elements.izin.checked ? 'Evet' : 'Hayır', Kaynak: src };
    }
    function lValidate(withDream) {
      var miss = checkRequired(lf, REQ.concat(withDream ? ['ruya', 'izin'] : ['izin']));
      if (miss.length) { lMsg('Lütfen doldurun: ' + miss.join(', ').replace('ruya', 'Rüya'), true); var f = lf.querySelector('.bad'); if (f) f.focus(); return false; }
      lMsg(''); return true;
    }
    LABEL.ruya = 'Rüya';
    new Recorder(lRec, {
      validate: function () { return lValidate(false); },
      fields: function () { return letterFields('Mektup · Sesli anlat'); },
      onSent: function () { lMsg('Sesli rüyanız gönderildi. Teşekkür ederiz!'); }
    });
    lf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (lf.classList.contains('voice')) { var b = lRec.querySelector('.rec-btn'); lMsg('Sesli anlatım için önce kaydı başlatın; kaydı bitirdiğinizde rüyanız otomatik gönderilir.'); b.focus(); return; }
      if (!lValidate(true)) return;
      var seal = lf.querySelector('.seal'); seal.disabled = true; lMsg('Rüyanız gönderiliyor…');
      var fields = letterFields('Mektup · Yazılı'); fields['Rüya'] = val(lf, 'ruya'); fields._subject = 'Yazılı rüya · ' + fields.Rumuz;
      send(fields, null).then(function () { lMsg('Teşekkürler! Rüyanız Bünyamin Hoca\'ya ulaştı.'); lf.reset(); })
        .catch(function () { lMsg('Gönderim başarısız oldu. Lütfen biraz sonra tekrar deneyin.', true); })
        .then(function () { seal.disabled = false; });
    });
    lf.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
    lf.addEventListener('change', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
  }
})();
