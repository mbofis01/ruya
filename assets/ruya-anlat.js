/* Hero kayan yazı kartları, YAZ / Sesli anlat formları ve ses kaydının e-postaya gönderilmesi */
(function () {
  'use strict';
  var MAIL = 'info@hayirdirinsallah.com';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxdvTVo9tO4essngSUYjIuUn4KfU45vDsj7BI2kT2H9fMV9m0eNlNdkklG_JAhkgU4W/exec';
  var TIMEOUT_MS = 60000;
  var MAX_SEC = 15 * 60;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kayan kartlar: 3-4-5. kartlar her açılışta rastgele ---------- */
  var car = document.getElementById('heroCar');
  if (car && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { car.classList.toggle('off', !e.isIntersecting); }); }).observe(car);
  }
  /* Şerit hareketi JS ile: otomatik kayma + parmak/fare ile sürükleme,
     tek dokunuş durdur/başlat, çift dokunuş karta git */
  (function () {
    var sc = car && car.querySelector('.as-scroll'), tr = sc && sc.querySelector('.as-track');
    if (!sc || !tr || !window.requestAnimationFrame) return;
    sc.classList.add('js');
    var pill = document.createElement('span'); pill.className = 'as-pill'; pill.setAttribute('aria-hidden', 'true');
    pill.innerHTML = '❚❚ Durdu · <b>kaydırın</b> · açmak için <b>çift dokunun</b>';
    sc.appendChild(pill);
    var cards = tr.querySelectorAll('.as-card'), half = cards.length / 2;
    var x = 0, loop = 1, last = 0, vel = 0;
    var held = false, hover = false, focus = false, drag = null, lastTap = { t: 0, card: null };
    function measure() { loop = (cards[half] && cards[0]) ? cards[half].offsetLeft - cards[0].offsetLeft : tr.scrollWidth / 2; if (loop <= 0) loop = tr.scrollWidth / 2 || 1; }
    function speed() { return loop / (window.innerWidth <= 640 ? 30 : 38); }
    function wrap() { while (x <= -loop) x += loop; while (x > 0) x -= loop; }
    function setHeld(v) { held = v; sc.classList.toggle('held', v); }
    function frame(t) {
      var dt = last ? Math.min((t - last) / 1000, .05) : 0; last = t;
      if (!drag) {
        if (Math.abs(vel) > 5) { x += vel * dt; vel *= Math.pow(.04, dt); }
        else { vel = 0; if (!held && !hover && !focus && !reduce && !car.classList.contains('off') && !document.hidden) x -= speed() * dt; }
        wrap();
        tr.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      }
      requestAnimationFrame(frame);
    }
    measure(); window.addEventListener('resize', measure);
    tr.querySelectorAll('img').forEach(function (im) { im.addEventListener('load', measure); im.setAttribute('draggable', 'false'); });
    // Tarayıcının kendi "bağlantıyı/resmi sürükle" davranışını kapat (fare ile kaydırma için)
    cards.forEach(function (c) { c.setAttribute('draggable', 'false'); });
    sc.addEventListener('dragstart', function (e) { e.preventDefault(); });
    requestAnimationFrame(frame);

    sc.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, lx: e.clientX, lt: performance.now(), moved: false, horiz: null, type: e.pointerType, card: e.target.closest('.as-card') };
      vel = 0;
    });
    sc.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (drag.horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        drag.horiz = Math.abs(dx) > Math.abs(dy);
        if (!drag.horiz) { drag = null; return; } // dikey: sayfa kaydırması
        drag.moved = true; sc.classList.add('drag');
        try { sc.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!drag.horiz) return;
      var now = performance.now(), ddt = (now - drag.lt) / 1000;
      if (ddt > 0) vel = vel * .6 + ((e.clientX - drag.lx) / ddt) * .4;
      drag.lx = e.clientX; drag.lt = now;
      x = drag.x0 + dx; wrap(); drag.x0 = x - dx;
      tr.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null; sc.classList.remove('drag');
      if (d.moved) { if (performance.now() - d.lt > 120) vel = 0; vel = Math.max(-2500, Math.min(2500, vel)); sc._suppress = true; setTimeout(function () { sc._suppress = false; }, 50); return; }
      vel = 0;
      if (d.type === 'mouse' || e.type === 'pointercancel') return; // fare: normal tıklama ile gider
      // dokunuş: tek = durdur/başlat, çift = karta git
      var now = performance.now();
      if (d.card && lastTap.card === d.card && now - lastTap.t < 350) {
        lastTap = { t: 0, card: null };
        setHeld(true);
        window.location.href = d.card.getAttribute('href');
        return;
      }
      lastTap = { t: now, card: d.card };
      setHeld(!held);
    }
    sc.addEventListener('pointerup', end);
    sc.addEventListener('pointercancel', end);
    // Dokunmatikte tek tıklamanın sayfayı açmasını engelle; farede sürükleme sonrası tıklamayı engelle
    sc.addEventListener('click', function (e) {
      var a = e.target.closest('.as-card'); if (!a) return;
      if (sc._suppress || sc._touch) e.preventDefault();
    }, true);
    sc.addEventListener('touchstart', function () { sc._touch = true; }, { passive: true });
    sc.addEventListener('mouseenter', function (e) { if (!sc._touch) hover = true; });
    sc.addEventListener('mouseleave', function () { hover = false; });
    sc.addEventListener('focusin', function () { focus = true; });
    sc.addEventListener('focusout', function () { focus = false; });
    // Klavye: ok tuşlarıyla kaydırma
    sc.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { vel = e.key === 'ArrowLeft' ? 900 : -900; }
    });
  })();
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

  function toBase64(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result).split(',')[1] || ''); };
      fr.onerror = function () { rej(fr.error); };
      fr.readAsDataURL(file);
    });
  }
  /* Google Apps Script web uygulamasına gönderir (Gmail + Drive).
     Content-Type text/plain: tarayıcı ön-kontrol (preflight) yapmasın diye. */
  function send(fields, file) {
    var alanlar = {};
    Object.keys(fields).forEach(function (k) { if (k.charAt(0) !== '_' && fields[k] !== '' && fields[k] != null) alanlar[k] = fields[k]; });
    var payload = { konu: fields._subject || 'Yeni rüya', alanlar: alanlar };
    var prep = file
      ? toBase64(file).then(function (b64) { payload.ses = b64; payload.sesAdi = file.name; payload.sesTur = file.type || 'audio/webm'; })
      : Promise.resolve();
    return prep.then(function () {
      var ac = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ac) ac.abort(); }, TIMEOUT_MS);
      return fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ac ? ac.signal : undefined })
        .then(function (r) { clearTimeout(to); return r; }, function (e) { clearTimeout(to); throw e; })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.durum !== 'ok') throw new Error(j.mesaj || 'Gönderilemedi'); return j; }); });
    });
  }
  /* ---------- Yedek yol: otomatik gönderim çalışmazsa e-posta ile gönder ---------- */
  function mailText(fields) {
    var lines = ['Sevgili Bünyamin Hoca,', ''];
    Object.keys(fields).forEach(function (k) {
      if (k.charAt(0) === '_' || fields[k] === '' || fields[k] == null) return;
      if (k === 'Rüya') { lines.push('', 'Gördüğüm rüya:', fields[k], ''); return; }
      lines.push(k + ': ' + fields[k]);
    });
    return lines.join('\n');
  }
  function fallbackBox(fields, file) {
    var text = mailText(fields), subject = fields._subject || 'Rüya';
    var body = text;
    if (file) body += '\n\n(Ses kaydım bu e-postanın ekindedir.)';
    if (body.length > 1800) body = body.slice(0, 1500) + '\n\n[Metin uzun olduğu için kısaltıldı. Lütfen "Metni kopyala" ile kopyaladığınız tam metni buraya yapıştırın.]';
    var box = document.createElement('div'); box.className = 'fallback'; box.setAttribute('role', 'alert');
    var h = '<p class="fb-title"><b>Otomatik gönderim şu an yapılamıyor.</b> Rüyanız kaybolmasın; e-posta ile gönderebilirsiniz:</p><div class="fb-acts">';
    if (file) h += '<a class="fb-btn" data-fb="dl">1. Ses kaydını indir</a>';
    h += '<a class="fb-btn fb-main" data-fb="mail">' + (file ? '2. ' : '') + 'E-posta ile gönder</a>';
    h += '<button type="button" class="fb-btn" data-fb="copy">Metni kopyala</button></div>';
    h += '<p class="fb-note">' + (file ? 'İndirdiğiniz ses dosyasını e-postaya ek olarak eklemeyi unutmayın. ' : '') + 'E-posta programınız açılmazsa metni kopyalayıp <a href="mailto:' + MAIL + '">' + MAIL + '</a> adresine gönderin.</p>';
    box.innerHTML = h;
    box.querySelector('[data-fb="mail"]').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (file) { var dl = box.querySelector('[data-fb="dl"]'); dl.href = URL.createObjectURL(file); dl.download = file.name; }
    var cp = box.querySelector('[data-fb="copy"]');
    cp.addEventListener('click', function () {
      var done = function () { cp.textContent = 'Kopyalandı ✓'; setTimeout(function () { cp.textContent = 'Metni kopyala'; }, 2500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { legacy(); });
      else legacy();
      function legacy() { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
    });
    return box;
  }
  function putFallback(after, box) {
    var old = after.parentNode.querySelector(':scope > .fallback'); if (old) old.remove();
    after.parentNode.insertBefore(box, after.nextSibling);
  }
  function dropFallback(scope) { var old = scope && scope.querySelector('.fallback'); if (old) old.remove(); }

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
      dropFallback(box);
      return send(fields, file).then(function () {
        clear(); view('gonderildi');
        say('Teşekkürler! Sesli rüyanız Bünyamin Hoca\'ya ulaştı.', 'ok');
        if (opts.onSent) opts.onSent();
        return true;
      }).catch(function () {
        say('Gönderim başarısız oldu. Biraz sonra tekrar "Gönder"e basabilir ya da aşağıdaki yolla e-posta ile gönderebilirsiniz.', 'err');
        putFallback(status, fallbackBox(fields, file));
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
      dropFallback(box); clear(); view('bos'); say('Kayıt silindi. Yeniden kaydetmek için "Kaydı başlat"a basın.');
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
      dropFallback(lf.parentNode);
      send(fields, null).then(function () { lMsg('Teşekkürler! Rüyanız Bünyamin Hoca\'ya ulaştı.'); lf.reset(); })
        .catch(function () { lMsg('Gönderim başarısız oldu. Biraz sonra tekrar deneyebilir ya da aşağıdaki yolla e-posta ile gönderebilirsiniz.', true); putFallback(msg, fallbackBox(fields, null)); })
        .then(function () { seal.disabled = false; });
    });
    lf.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
    lf.addEventListener('change', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
  }
})();
