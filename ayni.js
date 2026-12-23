// Aynı yazılanlar sayfası: iki kelimenin Göktürk yazımını karşılaştırır
import { toGokturk } from '/ceviri.js';
import { $ } from '/ortak.js';
const a = $('#kelime1'), b = $('#kelime2'), sonuc = $('#sonuc');

function karsilastir() {
  const [g, h] = [a, b].map(k => toGokturk(k.value.trim()));
  $('#yazim1').textContent = g;
  $('#yazim2').textContent = h;
  sonuc.textContent = !g || !h ? 'İki kelime yaz.' : g === h ? 'Aynı yazılıyor.' : 'Farklı yazılıyor.';
}
for (const k of [a, b]) k.addEventListener('input', karsilastir);
karsilastir();
