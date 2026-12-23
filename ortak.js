// Sayfa betiklerinin ortak parçaları: düğme bildirimi, panoya kopyalama, PNG çizme, indirme ve paylaşma
import { AYRAC } from '/ceviri.js';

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

// çeviri sonucunun görseli
export async function metinCiz(metin, rtl) {
  const W = 1200, P = 64;
  let font = otYazi(56), LH = 84;
  await document.fonts.load(font, metin);
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const sep = rtl ? ':' : ' ';
  x.font = font;
  // satırları kelime kelime kaydır
  const lines = metin.split('\n').flatMap(p => p.split(rtl ? AYRAC : ' ').reduce((ls, w) => {
    const t = ls.at(-1) ? ls.at(-1) + sep + w : w;
    if (!ls.at(-1) || x.measureText(t).width <= W - 2 * P) ls[ls.length - 1] = t; else ls.push(w);
    return ls;
  }, ['']));
  // tek başına sığmayan kelime varsa bütün yazı ona göre küçülür
  const oran = Math.min(1, (W - 2 * P) / Math.max(...lines.map(l => x.measureText(l).width)));
  font = otYazi(56 * oran); LH *= oran;
  c.width = W; c.height = 2 * P + lines.length * LH; // boyut değişince bağlam sıfırlanır, ayarlar aşağıda
  x.fillStyle = renk('--bg'); x.fillRect(0, 0, W, c.height);
  Object.assign(x, { font, fillStyle: renk('--ink'), direction: rtl ? 'rtl' : 'ltr', textAlign: 'start', textBaseline: 'middle' });
  lines.forEach((l, i) => x.fillText(l, rtl ? W - P : P, P + LH * i + LH / 2));
  return c;
}
