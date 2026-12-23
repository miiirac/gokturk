// Toplu çeviri sayfası: her satır bir isim
import { satirlar, topluCevir, csv, tsv, SATIR_SINIRI } from '/araclar.js';
import { $, kopyalaBtn, indirDosya, ayracliYaz } from '/ortak.js';
const liste = $('#liste'), govde = $('#sonuc tbody'), durum = $('#durum'), kopyala = $('#kopyala'), indir = $('#indir');
let tablo = [];

function cevir() {
  const hepsi = satirlar(liste.value);
  tablo = topluCevir(hepsi.slice(0, SATIR_SINIRI));
  govde.replaceChildren(...tablo.map(([s, g]) => {
    const tr = document.createElement('tr'), a = tr.insertCell(), b = tr.insertCell();
    a.textContent = s;
    const y = document.createElement('span');
    Object.assign(y, { className: 'ot', dir: 'rtl' });
    ayracliYaz(y, g);
    b.append(y);
    return tr;
  }));
  durum.textContent = hepsi.length > SATIR_SINIRI ? `İlk ${SATIR_SINIRI} satır çevrildi; ${hepsi.length - SATIR_SINIRI} satır dışarıda kaldı.` : `${tablo.length} satır`;
  kopyala.disabled = indir.disabled = !tablo.length;
}
liste.addEventListener('input', cevir);
cevir();
kopyala.addEventListener('click', () => kopyalaBtn(kopyala, tsv(tablo)));
indir.addEventListener('click', () => indirDosya(new Blob([csv([['Türkçe', 'Göktürk'], ...tablo])], { type: 'text/csv' }), 'gokturk-liste.csv'));
