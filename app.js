// Çevirici sayfası: index, isim yazma ve /en/ bunu yükler
import { toGokturk, toLatin, sayiyiYaz } from '/ceviri.js';
import { ORNEKLER } from '/kelimeler.js';
import { tasaDiz } from '/araclar.js';
import { $, dil, YAZI, flash, kopyalaBtn, gorselDugmeleri, metinCiz, ayracliYaz, olcucu, otYazi } from '/ortak.js';
const girdi = $('#girdi'), cikti = $('#cikti'), kopyala = $('#kopyala'), baglanti = $('#baglanti'), dinle = $('#dinle');
const alan = $('#cevir'), tasYazi = $('#tas-yazi'), yuz = tasYazi.parentElement;
const rastgele = $('#rastgele'), sayi = $('#sayi');
const OT = /[\u{10C00}-\u{10C4F}]/u, ornekler = ORNEKLER[dil];
// kullanıcının yazmadığı metinler: örnek düğmesi bunların üzerine yazabilir
const hazir = new Set([...ornekler, girdi.defaultValue, ...[...document.querySelectorAll('.ornek')].map(o => o.value)]);

// paylaşılan bağlantı: metin # sonrasında durur, sunucuya gitmez
function baglantiyiOku() {
  if (location.hash.length > 1) try { girdi.value = decodeURIComponent(location.hash.slice(1)); } catch {} // bozuk bağlantıda metin değişmez
}

// Taşa her zaman Göktürk harfleri kazınır; yapıştırılan Göktürk metni de. Taş geniş ekranda ana sayfada dik, başka yerde yatıktır.
const olc = olcucu(otYazi);
function taslaYaz() {
  const dik = getComputedStyle(tasYazi).writingMode !== 'horizontal-tb', { clientWidth: g, clientHeight: y } = yuz;
  if (!g) return; // taş görünmüyor (yazdırma, yüksek karşıtlık)
  const [en, boy] = dik ? [y, g] : [g, y];
  const d = tasaDiz(toGokturk(girdi.value.trim(), dil), en * .95, boy, olc);
  yuz.style.setProperty('--n', d.n);
  yuz.style.setProperty('--oran', d.oran);
  tasYazi.textContent = d.satirlar.join('\n');
  tasYazi.classList.toggle('ince', d.yazi < 48);
  // yatık taşta yazı düz okunur: sonuç satırı onu yinelemesin (gizlenir ama ekran okuyucuya kalır).
  // Tarayıcı yazısını büyütene taş ufak kalır, satır görünür durur.
  const okunur = d.yazi >= 1.1 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  alan.classList.toggle('tasta', !dik && !d.tasti && okunur && cikti.dir === 'rtl');
}
new ResizeObserver(taslaYaz).observe(yuz);
document.fonts.load(otYazi(100), '𐰀').then(taslaYaz); // font gelmeden yapılan ölçü yanlıştır

function cevir() {
  const geri = OT.test(girdi.value);
  const sonuc = geri ? toLatin(girdi.value) : toGokturk(girdi.value, dil);
  ayracliYaz(cikti, sonuc);
  cikti.dir = geri ? 'ltr' : 'rtl';
  cikti.classList.toggle('ot', !geri);
  cikti.classList.toggle('uzun', [...sonuc].length > 24);
  taslaYaz();
  for (const b of document.querySelectorAll('.cevir .actions button')) b.disabled = !cikti.value.trim();
  rastgele.hidden = !!girdi.value.trim() && !hazir.has(girdi.value); // kullanıcının yazdığını silmesin
  if (sayi) sayi.hidden = sayiyiYaz(girdi.value) === girdi.value;
}
// düğmenin değiştirdiği metin yeni geçmiş kaydıdır: Geri tuşu öncekini getirir
function yaz(metin) {
  if (metin === girdi.value) return;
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

// örnek isimler: dokununca kutuya yazılır
for (const o of document.querySelectorAll('.ornek')) o.addEventListener('click', () => {
  yaz(o.value);
  alan.scrollIntoView({ block: 'start' });
  girdi.focus({ preventScroll: true });
});

rastgele.addEventListener('click', () => {
  const digerleri = ornekler.filter(o => o !== girdi.value);
  yaz(digerleri[Math.floor(Math.random() * digerleri.length)]);
});
// düğme gizlenince odak kaybolmasın
sayi?.addEventListener('click', () => { yaz(sayiyiYaz(girdi.value)); girdi.focus(); });

kopyala.addEventListener('click', () => kopyalaBtn(kopyala, cikti.value));
baglanti.addEventListener('click', () => kopyalaBtn(baglanti, location.origin + location.pathname + '#' + encodeURIComponent(girdi.value)));
gorselDugmeleri({ indir: $('#indir'), gorsel: $('#gorsel'), paylas: $('#paylas') }, () => metinCiz(cikti.value.trim(), cikti.dir === 'rtl'));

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
