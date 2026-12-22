// Günün bilgisi: liste, gün seçimi ve kutunun HTML'i. Build ve tarayıcı ikisi de kullanır; DOM'a dokunmaz.
// Her bilginin kaynağı docs/kaynaklar.md'de; metin ≤ 320 karakter (testte).

const W1 = ['Wikipedia, "Orkhon inscriptions"', 'https://en.wikipedia.org/wiki/Orkhon_inscriptions'];

const b = (baslik, metin, [kaynak, kaynakUrl], sayfa) => ({ baslik, metin, kaynak, kaynakUrl, sayfa });

export const BILGILER = [
  b('Orhun Yazıtları ne zaman çözüldü?', 'Yazıtlar 1889\'da Nikolay Yadrintsev\'in seferinde bulundu. Harfleri 1893\'te Danimarkalı dil bilimci Vilhelm Thomsen çözdü.', W1, 'orhun-yazitlari'),
  b('Kül Tigin Yazıtı', 'Kül Tigin Yazıtı 732\'de, Bilge Kağan\'ın kardeşi komutan Kül Tigin için Moğolistan\'daki Orhun Vadisi\'nde dikildi.', W1, 'orhun-yazitlari'),
];

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// yerel takvim günü: aynı gün aynı bilgi, ertesi gün sıradaki (yıl değişiminde de)
export const gununBilgisi = t => BILGILER[Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000) % BILGILER.length];

export function bilgiHtml(b, tarihEtiketi = '') {
  const kaynak = b.kaynakUrl ? `<a href="${esc(b.kaynakUrl)}" rel="noopener">${esc(b.kaynak)}</a>` : esc(b.kaynak);
  return `<div class="etiket"><span>Günün bilgisi</span><span>${esc(tarihEtiketi)}</span></div>
<h3>${esc(b.baslik)}</h3>
<p>${esc(b.metin)}</p>
<p class="kaynak">Kaynak: ${kaynak}</p>${b.sayfa ? `\n<a href="/${esc(b.sayfa)}/">Devamı →</a>` : ''}`;
}
