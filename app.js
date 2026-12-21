// Çevirici sayfası: index ve isim yazma sayfası bunu yükler
import { toGokturk, toLatin } from '/ceviri.js';
const $ = s => document.querySelector(s);
const girdi = $('#girdi'), cikti = $('#cikti'), kopyala = $('#kopyala'), indir = $('#indir'), paylas = $('#paylas');
const OT = /[\u{10C00}-\u{10C4F}]/u;

// paylaşılan bağlantı: metin # sonrasında durur, sunucuya gitmez
if (location.hash.length > 1) try { girdi.value = decodeURIComponent(location.hash.slice(1)); } catch {} // bozuk bağlantıda örnek metin kalır

function cevir() {
  const geri = OT.test(girdi.value);
  cikti.value = geri ? toLatin(girdi.value) : toGokturk(girdi.value);
  cikti.dir = geri ? 'ltr' : 'rtl';
  cikti.classList.toggle('ot', !geri);
  kopyala.disabled = indir.disabled = paylas.disabled = !cikti.value.trim();
}
girdi.addEventListener('input', () => {
  history.replaceState(null, '', girdi.value ? '#' + encodeURIComponent(girdi.value) : location.pathname);
  cevir();
});
cevir();

const flash = (btn, text) => { const old = btn.textContent; btn.textContent = text; setTimeout(() => (btn.textContent = old), 1500); };
const kopyalaBtn = (btn, metin) => navigator.clipboard.writeText(metin)
  .then(() => flash(btn, 'Kopyalandı'), () => flash(btn, 'Kopyalanamadı'));

kopyala.addEventListener('click', () => kopyalaBtn(kopyala, cikti.value));
paylas.addEventListener('click', () => kopyalaBtn(paylas, location.origin + location.pathname + '#' + encodeURIComponent(girdi.value)));

indir.addEventListener('click', async () => {
  const css = getComputedStyle(document.documentElement);
  const font = '56px "Noto Sans Old Turkic", Inter, sans-serif', W = 1200, P = 64, LH = 84;
  await document.fonts.load(font, cikti.value);
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const rtl = cikti.dir === 'rtl', sep = rtl ? ':' : ' ';
  x.font = font;
  // satırları kelime kelime kaydır; sığmayan tek kelime kendi satırında taşar
  const lines = cikti.value.split('\n').flatMap(p => p.split(sep).reduce((ls, w) => {
    const t = ls.at(-1) ? ls.at(-1) + sep + w : w;
    if (!ls.at(-1) || x.measureText(t).width <= W - 2 * P) ls[ls.length - 1] = t; else ls.push(w);
    return ls;
  }, ['']));
  c.width = W; c.height = 2 * P + lines.length * LH; // boyut değişince bağlam sıfırlanır, ayarlar aşağıda
  x.fillStyle = css.getPropertyValue('--bg'); x.fillRect(0, 0, W, c.height);
  Object.assign(x, { font, fillStyle: css.getPropertyValue('--ink'), direction: rtl ? 'rtl' : 'ltr', textAlign: 'start', textBaseline: 'middle' });
  lines.forEach((l, i) => x.fillText(l, rtl ? W - P : P, P + LH * i + LH / 2));
  c.toBlob(b => {
    if (!b) return flash(indir, 'Metin çok uzun'); // canvas boyut sınırı aşıldı
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'gokturk.png' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
});
