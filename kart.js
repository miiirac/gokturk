// İsim kartı sayfası: çift isim kartı ve baş harf mührü, kare PNG
import { toGokturk } from '/ceviri.js';
import { basHarfler, yaziVar } from '/araclar.js';
import { $, renk, otYazi, gorselDugmeleri } from '/ortak.js';
const form = $('#kart-formu'), tuval = $('#tuval'), x = tuval.getContext('2d'), B = tuval.width;
const dugmeler = { indir: $('#indir'), gorsel: $('#gorsel'), paylas: $('#paylas') };

// genişliğe sığana dek küçült
function yaz(metin, y, boy, en, yazi, dolgu, rtl) {
  Object.assign(x, { font: yazi(boy), fillStyle: dolgu, direction: rtl ? 'rtl' : 'ltr', textAlign: 'center', textBaseline: 'middle' });
  const w = x.measureText(metin).width;
  if (w > en) x.font = yazi(boy * en / w);
  x.fillText(metin, B / 2, y);
}
const latin = boy => `500 ${boy}px Inter, sans-serif`;

function cift(a, b) {
  const G = B - 200;
  x.strokeStyle = renk('--motif'); x.lineWidth = 6; x.strokeRect(50, 50, B - 100, B - 100);
  yaz(toGokturk(a), 340, 190, G, otYazi, renk('--ink'), true);
  yaz(a, 490, 48, G, latin, renk('--mute'));
  if (a && b) { x.fillStyle = renk('--acc'); x.save(); x.translate(B / 2, B / 2); x.rotate(Math.PI / 4); x.fillRect(-16, -16, 32, 32); x.restore(); }
  yaz(toGokturk(b), 780, 190, G, otYazi, renk('--ink'), true);
  yaz(b, 930, 48, G, latin, renk('--mute'));
}

function muhur(ad) {
  const daire = (r, kalinlik, r2) => { x.beginPath(); x.arc(B / 2, B / 2, r, 0, 2 * Math.PI); x.strokeStyle = renk(r2); x.lineWidth = kalinlik; x.stroke(); };
  daire(500, 22, '--ink'); daire(455, 6, '--acc');
  yaz(basHarfler(ad).join(''), B / 2, 420, 760, otYazi, renk('--ink'), true);
}

function ciz() {
  const tur = form.elements.tur.value, a = $('#ad1').value.trim(), b = $('#ad2').value.trim();
  $('#ikinci').hidden = tur === 'muhur';
  x.fillStyle = renk('--bg'); x.fillRect(0, 0, B, B);
  if (tur === 'muhur') muhur(a); else cift(a, b);
  tuval.setAttribute('aria-label', tur === 'muhur' ? `${a} için baş harf mührü` : `${[a, b].filter(Boolean).join(' ve ')} için isim kartı`);
  for (const d of Object.values(dugmeler)) d.disabled = !(yaziVar(a) || (tur === 'cift' && yaziVar(b)));
}
form.addEventListener('input', ciz);
form.addEventListener('submit', e => e.preventDefault());
gorselDugmeleri(dugmeler, () => tuval);
ciz();
Promise.all([document.fonts.load(otYazi(100), '𐰀'), document.fonts.load(latin(48), 'aş')]).then(ciz); // font gelince yeniden
