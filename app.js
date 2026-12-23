// Çevirici sayfası: index, isim yazma ve /en/ bunu yükler
import { toGokturk, toLatin, sayiyiYaz } from '/ceviri.js';
import { ORNEKLER } from '/kelimeler.js';
import { $, dil, YAZI, flash, kopyalaBtn, gorselDugmeleri, metinCiz, ayracliYaz } from '/ortak.js';
const girdi = $('#girdi'), cikti = $('#cikti'), kopyala = $('#kopyala'), baglanti = $('#baglanti'), dinle = $('#dinle');
const rastgele = $('#rastgele'), sayi = $('#sayi');
const OT = /[\u{10C00}-\u{10C4F}]/u, ornekler = ORNEKLER[dil];

// paylaşılan bağlantı: metin # sonrasında durur, sunucuya gitmez
function baglantiyiOku() {
  if (location.hash.length > 1) try { girdi.value = decodeURIComponent(location.hash.slice(1)); } catch {} // bozuk bağlantıda metin değişmez
}

function cevir() {
  const geri = OT.test(girdi.value);
  const sonuc = geri ? toLatin(girdi.value) : toGokturk(girdi.value, dil);
  ayracliYaz(cikti, sonuc);
  cikti.dir = geri ? 'ltr' : 'rtl';
  cikti.classList.toggle('ot', !geri);
  cikti.classList.toggle('uzun', sonuc.length > 45);
  for (const b of document.querySelectorAll('.tas .actions button')) b.disabled = !cikti.value.trim();
  rastgele.hidden = !!girdi.value.trim() && !ornekler.includes(girdi.value); // kullanıcının yazdığını silmesin
  if (sayi) sayi.hidden = sayiyiYaz(girdi.value) === girdi.value;
}
// düğmenin değiştirdiği metin yeni geçmiş kaydıdır: Geri tuşu öncekini getirir
function yaz(metin) {
  history.replaceState(null, '', '#' + encodeURIComponent(girdi.value));
  history.pushState(null, '', '#' + encodeURIComponent(metin));
  girdi.value = metin;
  window.speechSynthesis?.cancel();
  cevir();
}
girdi.addEventListener('input', () => {
  history.replaceState(null, '', girdi.value ? '#' + encodeURIComponent(girdi.value) : location.pathname);
  window.speechSynthesis?.cancel();
  cevir();
});
addEventListener('hashchange', () => { // site açıkken başka bir bağlantıya gidilirse ya da Geri'ye basılırsa
  if (location.hash.length > 1) baglantiyiOku(); else girdi.value = '';
  cevir();
});
baglantiyiOku();
cevir();

rastgele.addEventListener('click', () => {
  const digerleri = ornekler.filter(o => o !== girdi.value);
  yaz(digerleri[Math.floor(Math.random() * digerleri.length)]);
});
// düğme gizlenince odak kaybolmasın
sayi?.addEventListener('click', () => { yaz(sayiyiYaz(girdi.value)); girdi.focus(); });

kopyala.addEventListener('click', () => kopyalaBtn(kopyala, cikti.value));
baglanti.addEventListener('click', () => kopyalaBtn(baglanti, location.origin + location.pathname + '#' + encodeURIComponent(girdi.value)));
gorselDugmeleri({ indir: $('#indir'), gorsel: $('#gorsel'), paylas: $('#paylas') }, () => metinCiz(cikti.value, cikti.dir === 'rtl'));

if (window.speechSynthesis) {
  const ad = dinle.textContent;
  dinle.hidden = false;
  speechSynthesis.getVoices(); // liste bazı tarayıcılarda ilk istekten sonra dolar
  addEventListener('pagehide', () => speechSynthesis.cancel());
  dinle.addEventListener('click', () => {
    if (speechSynthesis.speaking || speechSynthesis.pending) return speechSynthesis.cancel();
    const sesler = speechSynthesis.getVoices();
    const ses = sesler.find(s => s.lang.toLowerCase().split(/[-_]/)[0] === dil);
    if (sesler.length && !ses) return flash(dinle, YAZI.sesYok);
    const geri = cikti.dir === 'ltr';
    const s = Object.assign(new SpeechSynthesisUtterance(geri ? cikti.value : girdi.value), { lang: dil === 'en' ? 'en-US' : 'tr-TR', voice: ses ?? null });
    s.onstart = () => (dinle.textContent = YAZI.durdur);
    s.onend = s.onerror = () => (dinle.textContent = ad);
    speechSynthesis.speak(s);
  });
}
