// Gizli mesaj sayfası: bağlantıda mesaj varsa tahmin ekranı, yoksa yazma ekranı
import { toGokturk } from '/ceviri.js';
import { kodla, coz, denetle, yaziVar } from '/araclar.js';
import { $, kopyalaBtn, ayracliYaz } from '/ortak.js';
const yazma = $('#yazma'), okuma = $('#okuma'), mesaj = $('#mesaj'), onizleme = $('#onizleme'), baglanti = $('#baglanti');
const gizli = $('#gizli'), tahmin = $('#tahmin'), sonuc = $('#sonuc'), kelimeler = $('#kelimeler'), cevap = $('#cevap');
let gelen = null;

function ac() {
  gelen = coz(location.hash.slice(1));
  yazma.hidden = !!gelen;
  okuma.hidden = !gelen;
  $('#bozuk').hidden = !!gelen || location.hash.length < 2;
  if (gelen) ayracliYaz(gizli, toGokturk(gelen));
  tahmin.value = sonuc.textContent = cevap.textContent = '';
  kelimeler.replaceChildren();
}
addEventListener('hashchange', ac);
ac();

function onizle() {
  ayracliYaz(onizleme, toGokturk(mesaj.value));
  baglanti.disabled = !yaziVar(mesaj.value);
}
mesaj.addEventListener('input', onizle);
onizle();
baglanti.addEventListener('click', () => kopyalaBtn(baglanti, location.origin + location.pathname + '#' + kodla(mesaj.value.trim())));

$('#tahmin-formu').addEventListener('submit', e => {
  e.preventDefault();
  const d = denetle(gelen, tahmin.value);
  sonuc.textContent = d.dogru ? 'Doğru, çözdün!' : `${d.sonuc.length} kelimeden ${d.sonuc.filter(Boolean).length} tanesi yerinde.`;
  kelimeler.replaceChildren(...d.sonuc.map((iyi, i) => {
    const li = document.createElement('li');
    li.className = iyi ? 'iyi' : 'kotu';
    li.textContent = `${i + 1}. kelime ${iyi ? 'doğru' : 'yanlış'}`;
    return li;
  }));
  if (d.dogru) cevap.textContent = gelen;
});
$('#cevabi-goster').addEventListener('click', () => (cevap.textContent = gelen));
$('#yeni').addEventListener('click', () => { history.pushState(null, '', location.pathname); ac(); mesaj.focus(); });
addEventListener('popstate', ac);
