// Çalışma kâğıdı: kendi kelimen için satır üretir, yazdırır
import { toGokturk } from '/ceviri.js';
import { $ } from '/ortak.js';
const kelime = $('#kelime'), satirlar = $('#kelime-satirlari'), alfabe = $('#alfabe-satirlari');

kelime.addEventListener('input', () => {
  const g = toGokturk(kelime.value.trim());
  satirlar.hidden = !g;
  alfabe.hidden = !!g;
  for (const s of satirlar.querySelectorAll('.ot')) s.textContent = g;
});
$('#yazdir').addEventListener('click', () => print());
