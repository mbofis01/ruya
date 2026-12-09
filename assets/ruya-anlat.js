/* Hero kayan yazı kartları, YAZ / Sesli anlat formları ve ses kaydının e-postaya gönderilmesi */
(function () {
  'use strict';
  var MAIL = 'ruyaalemiyorum@gmail.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + MAIL;
  var ENDPOINT_FORM = 'https://formsubmit.co/' + MAIL;
  var MAX_SEC = 15 * 60;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kayan kartlar: 3-4-5. kartlar her açılışta rastgele ---------- */
  var car = document.getElementById('heroCar');
  if (car && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { car.classList.toggle('off', !e.isIntersecting); }); }).observe(car);
  }
  (function () {
    if (!car) return;
    function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
    function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
    function firstSentence(t, max) { if (t.length <= max) return t; var c = t.slice(0, max); var k = c.lastIndexOf('. '); return k > 40 ? c.slice(0, k + 1) : c.replace(/\s+\S*$/, '') + '…'; }
    function capTr(t) { return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1); }
    var pick = {};
    // Tarihte görülen önemli rüyalar
    var tCards = Array.prototype.slice.call(document.querySelectorAll('#tarih .enc-card'));
    if (tCards.length) {
      var ti = Math.floor(Math.random() * tCards.length), tc = tCards[ti];
      pick.tarih = { href: '#tarih', img: 'assets/kayan/tarih-' + (ti + 1) + '.jpg', title: txt(tc.querySelector('h3')), desc: firstSentence(txt(tc.querySelector('p')), 120) };
    }
    // Rüya yorumcuları ve düşünürler
    var aCards = Array.prototype.slice.call(document.querySelectorAll('#alimler .enc-card'));
    if (aCards.length) {
      var ai = Math.floor(Math.random() * aCards.length), ac = aCards[ai];
      pick.alim = { href: '#alimler', img: 'assets/kayan/alim-' + (ai + 1) + '.jpg', title: txt(ac.querySelector('h3')), desc: firstSentence(txt(ac.querySelector('p')), 120) };
    }
    // A'dan Z'ye rüya sembolleri
    var syms = Array.prototype.slice.call(document.querySelectorAll('#semboller a.symbol'));
    if (syms.length) {
      var sy = rnd(syms), name = txt(sy.querySelector('strong')), href = sy.getAttribute('href') || '#semboller';
      var slug = (href.match(/ruya-sembolleri\/([^\/]+)/) || [])[1] || '';
      var low = name.toLocaleLowerCase('tr');
      var q = (sy.getAttribute('data-q') || '').replace(/i\u0307/g, 'i');
      pick.sembol = { href: href, img: 'assets/kayan/sembol-' + slug + '.jpg', title: 'Rüyada ' + (sy.getAttribute('data-cat') === 'Diğer' && /(mak|mek)$/.test(low) ? low : low + ' görmek'), desc: firstSentence(capTr(q), 120) };
    }
    car.querySelectorAll('.as-card[data-slot]').forEach(function (c) {
      var d = pick[c.getAttribute('data-slot')]; if (!d || !d.title) return;
      c.setAttribute('href', d.href);
      c.querySelector('.as-title').textContent = d.title;
      c.querySelector('.as-desc').textContent = d.desc;
      var im = c.querySelector('.as-bg');
      im.onerror = function () { im.onerror = null; im.src = 'assets/hero-bg.jpg'; };
      im.src = d.img;
    });
  })();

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
    var audio = box.querySelector('.rec-audio'), status = box.querySelector('.rec-status');
    var acts = box.querySelector('.rec-acts'), delBtn = box.querySelector('[data-act="del"]'), sendBtn = box.querySelector('[data-act="send"]');
    var mr = null, chunks = [], stream = null, t0 = 0, tick = null, blob = null, dur = '', busy = false, url = null;
    function say(msg, cls) { status.textContent = msg; status.className = 'rec-status' + (cls ? ' ' + cls : ''); }
    function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    // Görünüm durumları: bos | kayit | hazir | gonderildi
    function view(st) {
      box.setAttribute('data-state', st);
      btn.hidden = st === 'hazir';
      acts.hidden = st !== 'hazir';
      audio.hidden = st !== 'hazir';
      lbl.textContent = st === 'kayit' ? 'Kaydı bitir' : st === 'gonderildi' ? 'Yeni kayıt başlat' : 'Kaydı başlat';
      if (st === 'bos' || st === 'gonderildi') time.textContent = '00:00';
    }
    function clear() {
      if (url) URL.revokeObjectURL(url);
      url = null; blob = null; dur = ''; audio.removeAttribute('src'); try { audio.load(); } catch (e) {}
    }
    function finish() {
      clearInterval(tick); box.classList.remove('live');
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      var type = (mr && mr.mimeType) || pickType() || 'audio/webm';
      var b = new Blob(chunks, { type: type.split(';')[0] });
      if (!b.size) { say('Kayıt alınamadı, lütfen tekrar deneyin.', 'err'); view('bos'); return; }
      blob = b; blob._ext = ext(type); dur = fmt((Date.now() - t0) / 1000);
      url = URL.createObjectURL(blob); audio.src = url;
      view('hazir');
      say('Kaydınız hazır (' + dur + '). Dinleyebilir, silip yeniden kaydedebilir ya da gönderebilirsiniz.');
    }
    function doSend() {
      if (!blob || busy) return Promise.resolve(false);
      if (!opts.validate()) return Promise.resolve(false);
      var fields = opts.fields();
      var file = new File([blob], 'ruya-' + slug(fields.Rumuz) + '-' + stamp() + '.' + blob._ext, { type: blob.type });
      fields['Kayıt süresi'] = dur; fields._subject = 'Sesli rüya · ' + (fields.Rumuz || '');
      busy = true; sendBtn.disabled = true; delBtn.disabled = true; sendBtn.textContent = 'Gönderiliyor…';
      say('Ses kaydınız gönderiliyor…');
      return send(fields, file).then(function () {
        clear(); view('gonderildi');
        say('Teşekkürler! Sesli rüyanız Bünyamin Hoca\'ya ulaştı.', 'ok');
        if (opts.onSent) opts.onSent();
        return true;
      }).catch(function () {
        say('Gönderim başarısız oldu. İnternet bağlantınızı kontrol edip tekrar "Gönder"e basın.', 'err');
        return false;
      }).then(function (r) { busy = false; sendBtn.disabled = false; delBtn.disabled = false; sendBtn.innerHTML = SEND_HTML; return r; });
    }
    var SEND_HTML = sendBtn.innerHTML;
    btn.addEventListener('click', function () {
      if (busy) return;
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      if (!opts.validate()) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { say('Tarayıcınız ses kaydını desteklemiyor. Lütfen "YAZ" seçeneğini kullanın.', 'err'); return; }
      say('Mikrofon izni bekleniyor…');
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
        clear();
        stream = s; chunks = []; var type = pickType();
        mr = new MediaRecorder(s, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined);
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = finish;
        mr.start(1000); t0 = Date.now(); box.classList.add('live');
        view('kayit'); say('Kayıt yapılıyor… Rüyanızı anlatın.');
        time.textContent = '00:00';
        tick = setInterval(function () { var s = (Date.now() - t0) / 1000; time.textContent = fmt(s); if (s >= MAX_SEC && mr.state === 'recording') mr.stop(); }, 250);
      }).catch(function () { say('Mikrofona erişilemedi. Tarayıcı izinlerini kontrol edin.', 'err'); });
    });
    delBtn.addEventListener('click', function () {
      if (busy) return;
      clear(); view('bos'); say('Kayıt silindi. Yeniden kaydetmek için "Kaydı başlat"a basın.');
      btn.focus();
    });
    sendBtn.addEventListener('click', function () { doSend(); });
    view('bos');
    this.hasRecording = function () { return !!blob; };
    this.recording = function () { return !!(mr && mr.state === 'recording'); };
    this.send = doSend;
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
    var lRecorder = new Recorder(lRec, {
      validate: function () { return lValidate(false); },
      fields: function () { return letterFields('Mektup · Sesli anlat'); },
      onSent: function () { lMsg('Sesli rüyanız gönderildi. Teşekkür ederiz!'); }
    });
    lf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (lf.classList.contains('voice')) {
        if (lRecorder.recording()) { lMsg('Önce "Kaydı bitir"e basın, sonra gönderin.', true); return; }
        if (!lRecorder.hasRecording()) { lMsg('Sesli anlatım için önce kaydı başlatın ve bitirin.', true); lRec.querySelector('.rec-btn').focus(); return; }
        lRecorder.send(); return;
      }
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
