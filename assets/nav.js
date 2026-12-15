(function () {
  var header = document.getElementById('siteHeader');
  if (!header) return;
  var toggle = header.querySelector('.nav-toggle');
  var dd = header.querySelector('.nav-dd');
  var ddBtn = dd.querySelector('.nav-dd-btn');
  function setDd(open) { dd.classList.toggle('open', open); ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function setMenu(open) { header.classList.toggle('menu-open', open); toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); if (!open) setDd(false); }
  toggle.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
  ddBtn.addEventListener('click', function (e) { e.stopPropagation(); setDd(!dd.classList.contains('open')); });
  header.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setDd(false); setMenu(false); }); });
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDd(false); });
})();

/* YouTube ikonu: "SSS" ile "Rüyanı Anlat" arasına (tüm sayfalarda) + footer YouTube bağlantısı */
(function () {
  var YT = 'https://www.youtube.com/@Hay%C4%B1rd%C4%B1r%C4%B0n%C5%9FallahR%C3%BCyaYorumlar%C4%B1';
  var links = document.querySelector('#siteHeader .nav-links');
  if (links && !links.querySelector('.nav-yt')) {
    var a = document.createElement('a');
    a.className = 'nav-yt'; a.href = YT; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'YouTube kanalımız (yeni sekmede açılır)'); a.title = 'YouTube kanalımız';
    a.innerHTML = '<svg class="nav-yt-ico" viewBox="0 0 28 20" width="30" height="21" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11 5.5v9l7.8-4.5z" fill="#fff"/></svg><span class="nav-yt-txt">YouTube</span>';
    var cta = links.querySelector('.btn-primary');
    if (cta) links.insertBefore(a, cta); else links.appendChild(a);
  }
  document.querySelectorAll('a[href="https://www.youtube.com/"]').forEach(function (f) { f.href = YT; f.target = '_blank'; f.rel = 'noopener'; });
})();
/* İletişim e-postası: tüm sayfaların alt kısmına */
(function () {
  var MAIL = 'info@hayirdirinsallah.com';
  var fl = document.querySelector('.site-footer .footer-links');
  if (fl && !fl.querySelector('a[href^="mailto:"]')) {
    var a = document.createElement('a');
    a.className = 'footer-mail'; a.href = 'mailto:' + MAIL;
    a.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>' + MAIL;
    fl.appendChild(a);
  }
})();
