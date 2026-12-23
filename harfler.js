// Alfabe kartları: harfe dokununca kopyalanır, "Ayrıntı" harfin kodunu ve örnek kelimelerini açar
import { toGokturk } from '/ceviri.js';
import { harfOrnekleri } from '/kelimeler.js';
import { dil, YAZI, flash, kopyalaBtn } from '/ortak.js';

const M = dil === 'en'
  ? { kod: 'Code point', html: 'HTML', ornek: 'Examples', kapat: 'Close', kopyala: 'Copy letter' }
  : { kod: 'Kod noktası', html: 'HTML kodu', ornek: 'Örnekler', kapat: 'Kapat', kopyala: 'Harfi kopyala' };
const el = (ad, ozellik = {}, ...ic) => { const e = Object.assign(document.createElement(ad), ozellik); e.append(...ic); return e; };
const ot = (metin, etiket = 'span') => el(etiket, { className: 'ot', dir: 'rtl' }, metin);

const baslik = el('h2', { id: 'harf-baslik' }), icerik = el('div', { className: 'harf-icerik' });
const kapat = el('button', { type: 'button' }, M.kapat);
const pencere = el('dialog', { className: 'harf-pencere' }, baslik, icerik, kapat);
pencere.setAttribute('aria-labelledby', 'harf-baslik');
kapat.addEventListener('click', () => pencere.close());
pencere.addEventListener('click', e => { if (e.target === pencere) pencere.close(); }); // dışına dokununca
const okuyucu = el('p', { className: 'gorunmez' }); // ekran okuyucuya kopyalama sonucu
okuyucu.setAttribute('role', 'status');
document.body.append(pencere, okuyucu);

function harfBilgisi(harf, tur) {
  const kod = harf.codePointAt(0).toString(16).toUpperCase();
  const kopyala = el('button', { type: 'button' }, M.kopyala);
  kopyala.addEventListener('click', () => kopyalaBtn(kopyala, harf));
  const ornekler = harfOrnekleri(harf).flatMap(k => [el('li', {}, ot(toGokturk(k)), ' ', k)]);
  return el('section', {}, el('p', { className: 'buyuk' }, ot(harf), tur ? ` ${tur}` : ''),
    el('dl', {}, el('dt', {}, M.kod), el('dd', {}, `U+${kod}`), el('dt', {}, M.html), el('dd', {}, el('code', {}, `&#x${kod};`)),
      el('dt', {}, M.ornek), el('dd', {}, el('ul', {}, ...ornekler))),
    kopyala);
}

for (const kart of document.querySelectorAll('.alfabe .harfler li')) {
  const harfler = [...kart.querySelectorAll('.harf')];
  for (const h of harfler) {
    const harf = h.textContent, durum = h.nextElementSibling; // bildirim harfin kendisini değil altındaki yazıyı değiştirir
    h.addEventListener('click', async () => {
      const oldu = await navigator.clipboard?.writeText(harf).then(() => true, () => false);
      flash(durum, oldu ? '✓' : '✗'); // karta sığan kısa işaret; uzun hâlini ekran okuyucu söyler
      okuyucu.textContent = `${harf} ${oldu ? YAZI.kopyalandi : YAZI.kopyalanamadi}`;
    });
  }
  kart.querySelector('.ayrinti').addEventListener('click', () => {
    baslik.textContent = kart.querySelector('strong').textContent;
    icerik.replaceChildren(...harfler.map(h => harfBilgisi(h.textContent, h.dataset.tur)));
    pencere.showModal();
  });
}
