// Sayfa betiklerinin ortak parçaları: düğme bildirimi, panoya kopyalama, PNG çizme, indirme ve paylaşma
import { AYRAC } from '/ceviri.js';
import { kaydir, tasaDiz } from '/araclar.js';

export const $ = s => document.querySelector(s);
export const dil = document.documentElement.lang;
export const YAZI = dil === 'en'
  ? { kopyalandi: 'Copied', kopyalanamadi: 'Could not copy', uzun: 'Text too long', paylasilamadi: 'Could not share', tekrar: 'Tap again', sesYok: 'No voice found', durdur: 'Stop' }
  : { kopyalandi: 'Kopyalandı', kopyalanamadi: 'Kopyalanamadı', uzun: 'Metin çok uzun', paylasilamadi: 'Paylaşılamadı', tekrar: 'Yeniden dokun', sesYok: 'Türkçe ses yok', durdur: 'Durdur' };

export const flash = (btn, text) => {
  btn.dataset.ad ??= btn.textContent; // asıl yazı bir kez saklanır; peş peşe tıklama geçici yazıyı kalıcı yapmasın
  btn.textContent = text;
  clearTimeout(btn.zaman);
  btn.zaman = setTimeout(() => (btn.textContent = btn.dataset.ad), 1500);
};
const panoya = async (btn, yaz) => {
  try { await yaz(); flash(btn, YAZI.kopyalandi); } catch { flash(btn, YAZI.kopyalanamadi); } // güvenli olmayan sayfada navigator.clipboard yok
};
export const kopyalaBtn = (btn, metin) => panoya(btn, () => navigator.clipboard.writeText(metin));

// Göktürk metnini yazar: satır ayraçtan sonra kırılsın, kelime ortadan bölünmesin; <wbr> metne ve kopyaya karışmaz
export const ayracliYaz = (el, metin) => el.replaceChildren(...metin.split(AYRAC).flatMap((p, i) => i ? [':', document.createElement('wbr'), p] : [p]));

export function indirDosya(blob, ad) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: ad });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const renk = ad => getComputedStyle(document.documentElement).getPropertyValue(ad);
export const otYazi = boy => `${boy}px "Noto Sans Old Turkic", Inter, sans-serif`;
export const latinYazi = boy => `600 ${boy}px Fraunces, Georgia, serif`;
const olcum = document.createElement('canvas').getContext('2d');
// 1 px'lik yazının genişliği; büyük ölçülüp bölünür, küçük boyda yuvarlanmasın.
// Fraunces küçük boyda daha geniş çizilir (opsz ekseni): Latin yazı, çizileceği en küçük boyda ölçülmeli.
export const olcucu = (yazi, boy = 100) => metin => { olcum.font = yazi(boy); return olcum.measureText(metin).width / boy; };
const png = canvas => new Promise((tamam, hata) => canvas.toBlob(b => b ? tamam(b) : hata(new Error('canvas boyut sınırı')), 'image/png'));

// İndir / görseli kopyala / paylaş düğmeleri; ciz() bir canvas (ya da sözünü) verir. Tarayıcının yapamadığı düğme gizli kalır.
export function gorselDugmeleri({ indir, gorsel, paylas }, ciz) {
  const blob = async () => png(await ciz());
  indir.addEventListener('click', async () => {
    try { indirDosya(await blob(), 'gokturk.png'); } catch { flash(indir, YAZI.uzun); }
  });
  if (navigator.clipboard?.write && window.ClipboardItem) {
    gorsel.hidden = false;
    // öğeye söz verilir: Safari, blob beklenirken dokunuşu unutup izni geri alıyor
    gorsel.addEventListener('click', () => panoya(gorsel, () => navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })])));
  }
  if (navigator.canShare?.({ files: [new File([''], 'gokturk.png', { type: 'image/png' })] })) {
    paylas.hidden = false;
    let hazir = null;
    addEventListener('input', () => (hazir = null)); // metin değiştiyse eski görsel paylaşılmasın
    paylas.addEventListener('click', async () => {
      try {
        const dosya = hazir ?? new File([await blob()], 'gokturk.png', { type: 'image/png' });
        hazir = dosya;
        await navigator.share({ files: [dosya] });
        hazir = null;
      } catch (e) {
        // çizim uzun sürerse dokunuş izni düşer: dosya kısa süre hazır bekler, ikinci dokunuş hemen paylaşır
        if (e.name === 'NotAllowedError' && hazir) { flash(paylas, YAZI.tekrar); setTimeout(() => (hazir = null), 4000); return; }
        hazir = null;
        if (e.name !== 'AbortError') flash(paylas, YAZI.paylasilamadi); // AbortError: kullanıcı vazgeçti
      }
    });
  }
}

// çeviri sonucunun görseli: ekrandaki yatık taş. Taşa sığmayan uzun metin düz zemine yazılır.
export async function metinCiz(metin, rtl) {
  const yazi = rtl ? otYazi : latinYazi;
  await document.fonts.load(yazi(100), metin);
  const c = document.createElement('canvas'), x = c.getContext('2d'), olc = olcucu(yazi, rtl ? 100 : 40);
  const hizala = font => Object.assign(x, { font, direction: rtl ? 'rtl' : 'ltr', textAlign: 'start', textBaseline: 'middle' });
  // yazı alanı style.css'teki .yuz ile aynı oranlarda
  const W = 1600, H = 800, T = { x: 80, y: 112, en: 1440, boy: 576 };
  const Y = { x: T.x + T.en * .035, y: T.y + T.boy * .08, en: T.en * .63, boy: T.boy * .84 }, PAY = Y.en * .025;
  const d = tasaDiz(metin, Y.en - 2 * PAY, Y.boy, olc, { rtl, enKucuk: 40 });
  const tas = d.tasti ? null : await tasResmi().catch(() => null);
  if (tas) {
    c.width = W; c.height = H;
    x.fillStyle = renk('--bg'); x.fillRect(0, 0, W, H);
    x.save();
    Object.assign(x, { shadowColor: 'rgb(0 0 0 / .6)', shadowBlur: 40, shadowOffsetY: 24 });
    x.drawImage(tas, T.x, T.y, T.en, T.boy);
    x.restore();
    const adim = Y.boy / d.n;
    for (let i = 0; i <= d.n; i++) {
      x.fillStyle = renk('--oyuk'); x.fillRect(Y.x, Y.y + i * adim, Y.en, 2);
      x.fillStyle = 'rgb(143 136 116 / .33)'; x.fillRect(Y.x, Y.y + i * adim + 2, Y.en, 2);
    }
    hizala(yazi(d.yazi));
    const k = Math.max(1, d.yazi / 50);
    for (const [kay, dolgu] of [[k, '#8a836f'], [-k, renk('--oyuk')], [0, renk('--kazi')]]) {
      x.fillStyle = dolgu;
      d.satirlar.forEach((s, i) => x.fillText(s.trimEnd(), (rtl ? Y.x + Y.en - PAY : Y.x + PAY) + kay, Y.y + adim * (i + .5) + kay));
    }
    return c;
  }
  const P = 64, G = 1200;
  let boy = 56, LH = 84;
  const lines = kaydir(metin, (G - 2 * P) / boy, olc, rtl);
  // tek başına sığmayan kelime varsa bütün yazı ona göre küçülür
  const sigan = (G - 2 * P) / boy;
  const oran = lines.every(l => olc(l) <= sigan) ? 1 : sigan / Math.max(...lines.map(rtl ? olc : olcucu(yazi, 9)));
  boy *= oran; LH *= oran;
  c.width = G; c.height = 2 * P + lines.length * LH; // boyut değişince bağlam sıfırlanır, ayarlar aşağıda
  x.fillStyle = renk('--bg'); x.fillRect(0, 0, G, c.height);
  hizala(yazi(boy)); x.fillStyle = renk('--ink');
  lines.forEach((l, i) => x.fillText(l, rtl ? G - P : P, P + LH * i + LH / 2));
  return c;
}
const tasResmi = async () => { const r = new Image(); r.src = '/tas-yatik.webp'; await r.decode(); return r; };
