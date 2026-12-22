// Çevirici sayfası: index ve isim yazma sayfası bunu yükler
import { toGokturk, toLatin, AYRAC } from '/ceviri.js';
const $ = s => document.querySelector(s);
const girdi = $('#girdi'), cikti = $('#cikti'), kopyala = $('#kopyala'), indir = $('#indir'), paylas = $('#paylas');
const OT = /[\u{10C00}-\u{10C4F}]/u;

// paylaşılan bağlantı: metin # sonrasında durur, sunucuya gitmez
function baglantiyiOku() {
  if (location.hash.length > 1) try { girdi.value = decodeURIComponent(location.hash.slice(1)); } catch {} // bozuk bağlantıda metin değişmez
}

function cevir() {
  const geri = OT.test(girdi.value);
  const sonuc = geri ? toLatin(girdi.value) : toGokturk(girdi.value);
  // satır ayraçtan sonra kırılsın, kelime ortadan bölünmesin; <wbr> cikti.value'ya ve kopyaya karışmaz
  cikti.replaceChildren(...sonuc.split(AYRAC).flatMap((p, i) => i ? [':', document.createElement('wbr'), p] : [p]));
  cikti.dir = geri ? 'ltr' : 'rtl';
  cikti.classList.toggle('ot', !geri);
  cikti.classList.toggle('uzun', sonuc.length > 45);
  kopyala.disabled = indir.disabled = paylas.disabled = !cikti.value.trim();
}
girdi.addEventListener('input', () => {
  history.replaceState(null, '', girdi.value ? '#' + encodeURIComponent(girdi.value) : location.pathname);
  cevir();
});
addEventListener('hashchange', () => { baglantiyiOku(); cevir(); }); // site açıkken başka bir bağlantıya gidilirse
baglantiyiOku();
cevir();

const flash = (btn, text) => {
  btn.dataset.ad ??= btn.textContent; // asıl yazı bir kez saklanır; peş peşe tıklama geçici yazıyı kalıcı yapmasın
  btn.textContent = text;
  clearTimeout(btn.zaman);
  btn.zaman = setTimeout(() => (btn.textContent = btn.dataset.ad), 1500);
};
const kopyalaBtn = (btn, metin) => navigator.clipboard.writeText(metin)
  .then(() => flash(btn, 'Kopyalandı'), () => flash(btn, 'Kopyalanamadı'));

kopyala.addEventListener('click', () => kopyalaBtn(kopyala, cikti.value));
paylas.addEventListener('click', () => kopyalaBtn(paylas, location.origin + location.pathname + '#' + encodeURIComponent(girdi.value)));

indir.addEventListener('click', async () => {
  const css = getComputedStyle(document.documentElement);
  const W = 1200, P = 64, yazi = boy => `${boy}px "Noto Sans Old Turkic", Inter, sans-serif`;
  let font = yazi(56), LH = 84;
  await document.fonts.load(font, cikti.value);
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const rtl = cikti.dir === 'rtl', sep = rtl ? ':' : ' ';
  x.font = font;
  // satırları kelime kelime kaydır
  const lines = cikti.value.split('\n').flatMap(p => p.split(rtl ? AYRAC : ' ').reduce((ls, w) => {
    const t = ls.at(-1) ? ls.at(-1) + sep + w : w;
    if (!ls.at(-1) || x.measureText(t).width <= W - 2 * P) ls[ls.length - 1] = t; else ls.push(w);
    return ls;
  }, ['']));
  // tek başına sığmayan kelime varsa bütün yazı ona göre küçülür
  const oran = Math.min(1, (W - 2 * P) / Math.max(...lines.map(l => x.measureText(l).width)));
  font = yazi(56 * oran); LH *= oran;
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
