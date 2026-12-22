/* Açılışta kısa gizlilik kartı: "Anladım" ile hemen kapanır, aynı tarayıcıda bir daha çıkmaz */
(function () {
  'use strict';
  var KEY = 'ayd-ok-1';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var box = document.createElement('div');
  box.className = 'ayd-card';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Gizlilik bilgilendirmesi');
  box.innerHTML = '<p class="ayd-t">Gizliliğiniz önemli</p>' +
    '<p class="ayd-p">Rüyanızı paylaşırsanız bilgileriniz yalnızca rüyanızı yorumlamak için kullanılır; yayında sadece rumuzunuz geçer. ' +
    '<a href="aydinlatma/">Aydınlatma metni</a></p>' +
    '<button type="button" class="ayd-ok">Anladım</button>';
  function close() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    box.classList.remove('on');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 300);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  box.querySelector('.ayd-ok').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
  setTimeout(function () { box.classList.add('on'); }, 700);
})();
