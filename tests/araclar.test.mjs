// Araç sayfalarının hesapları ve hazır kelime listeleri
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yaziVar, topluCevir, satirlar, tsv, csv, kodla, coz, denetle, basHarfler, MESAJ_SINIRI } from '../araclar.js';
import { ORNEKLER, KELIMELER, ayniYazilanlar, harfOrnekleri } from '../kelimeler.js';
import { toGokturk, V, PAIR, ONE } from '../ceviri.js';

test('liste: boş satırlar atlanır, Windows satır sonu', () => {
  assert.deepEqual(satirlar(' Ayşe \r\n\r\nAli\n'), ['Ayşe', 'Ali']);
});

test('toplu çeviride ə kuralı bütün listeye uygulanır', () => {
  assert.equal(topluCevir(['Xədicə', 'Xalid'])[1][1], toGokturk('kalid'));
  assert.equal(topluCevir(['Ayşe', 'at: et'])[1][0], 'at: et');
  assert.equal(topluCevir(['Yusuf Kaya', 'Aýna'])[0][1], toGokturk('Yusuf Kaya'), 'Türkmence ad öbür satırları bozmaz');
});

test('CSV: BOM, tırnak kaçışı, formül çalışmaz', () => {
  assert.equal(csv([['a"b', '=1+1']]), '\ufeff"a""b";"\'=1+1"');
  assert.equal(tsv([['a\tb', '@x']]), "a b\t'@x");
});

test('gizli mesaj gidip gelir, bozuk bağlantı null', () => {
  for (const t of ['Göktürk şifresi?', '😀 ğüşıöç', 'a']) {
    assert.equal(coz(kodla(t)), t);
    assert.match(kodla(t), /^[\w-]+$/);
  }
  for (const k of ['', '%', 'G', '_w', kodla('   '), kodla('a'.repeat(MESAJ_SINIRI + 1))]) assert.equal(coz(k), null, k.slice(0, 9));
});

test('tahmin: aynı yazılan doğru sayılır, eksik ya da fazla kelime sayılmaz', () => {
  assert.ok(denetle('Göl kenarında, 5 gün!', 'gül KENARINDA 5 gün').dogru);
  assert.deepEqual(denetle('gel bana', 'gel sana'), { sonuc: [true, false], dogru: false });
  assert.deepEqual(denetle('gel bana', 'gel'), { sonuc: [true, false], dogru: false });
  assert.equal(denetle('gel', 'gel bana').dogru, false);
  assert.equal(denetle('gel', '').dogru, false);
  assert.ok(denetle("Ankara'da", 'ankarada').dogru);
  assert.ok(denetle('Xan və Qız', 'kan ve gız').dogru, 'ə kuralı bütün mesaja uygulanır');
  assert.ok(denetle('Xan və Qız', 'xan ve qız').dogru, 'tahminde ə yok');
  assert.equal(denetle('😀!!', '').dogru, false, 'harfsiz mesaj boş tahminle çözülmez');
  assert.equal(yaziVar('😀!!'), false);
});

test('baş harfler en çok üç, tek Göktürk harfi', () => {
  assert.deepEqual(basHarfler('Mustafa Kemal Atatürk Bey'), ['𐰢', '𐰚', '𐰀']);
  assert.deepEqual(basHarfler(' '), []);
  assert.equal(basHarfler('Qurban Məmmədov')[0], [...toGokturk('Qurban Məmmədov')][0], 'mühür kartla aynı harfi kullanır');
});

test('aynı yazılanlar gerçekten aynı yazılır, her öbekte en az iki kelime', () => {
  const o = ayniYazilanlar();
  assert.ok(o.length >= 20);
  for (const [g, k] of o) { assert.ok(k.length > 1); for (const x of k) assert.equal(toGokturk(x), g); }
  assert.ok(o.some(([, k]) => k.includes('Cem') && k.includes('cam')));
});

test('alfabedeki her harfin örnek kelimesi var', () => {
  for (const h of [...Object.values(V), ...Object.values(PAIR).flat(), ...Object.values(ONE)]) assert.ok(harfOrnekleri(h).length >= 2, h);
});

test('örnekler ve kelimeler yinelenmez, hepsi çevrilir', () => {
  for (const l of [KELIMELER, ...Object.values(ORNEKLER)]) assert.equal(new Set(l).size, l.length);
  for (const t of [...ORNEKLER.tr, ...KELIMELER]) assert.doesNotMatch(toGokturk(t), /\p{Script=Latin}/u, t);
  for (const t of ORNEKLER.en) assert.doesNotMatch(toGokturk(t, 'en'), /\p{Script=Latin}/u, t);
});
