// Çeviri kuralları: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGokturk, toLatin, AYRAC } from '../ceviri.js';

test('kalın/ince ünsüz yanındaki ünlüye göre seçilir', () => {
  assert.equal(toGokturk('türk'), '𐱅𐰇𐰼𐰚');
  assert.equal(toGokturk('kitap'), '𐰚𐰃𐱃𐰀𐰯', 'uyuma uymayan kelime hece hece');
});

test('Türkçe büyük harf: İ→i, I→ı', () => {
  assert.equal(toGokturk('İSTANBUL'), '𐰃𐰾𐱃𐰀𐰣𐰉𐰆𐰞');
  assert.equal(toGokturk('ILIK'), '𐰃𐰞𐰃𐰴');
  assert.equal(toGokturk('tu\u0308rk'), '𐱅𐰇𐰼𐰚', 'ayrışık ü (NFD)');
});

test('ikili harfler: nd/nt, lt/ld, nç, ng', () => {
  assert.equal(toGokturk('kendi'), '𐰚𐰀𐰦𐰃');
  assert.equal(toGokturk('altın'), '𐰀𐰡𐰃𐰣');
  assert.equal(toGokturk('ençok'), '𐰀𐰨𐰆𐰴');
  assert.equal(toGokturk('ang'), '𐰀𐰭');
});

test('karşılığı olmayan harfler en yakın sese yazılır', () => {
  assert.equal(toGokturk('cami'), '𐰲𐰀𐰢𐰃');
  assert.equal(toGokturk('hava'), '𐰴𐰀𐰉𐰀');
  assert.equal(toGokturk('dağ'), '𐰑𐰀𐰍');
});

test('kelime ayracı, rakam ve noktalama', () => {
  assert.equal(toGokturk('türk bilge'), '𐱅𐰇𐰼𐰚:𐰋𐰃𐰠𐰏𐰀');
  assert.equal(toGokturk('1923, türk.'), '1923,:𐱅𐰇𐰼𐰚.');
  assert.equal(toGokturk('a\nb'), '𐰀\n𐰉', 'satır sonu korunur');
});

test('geri çeviri: ünsüzün biçimi ünlüyü belirler', () => {
  assert.equal(toLatin(toGokturk('Türk bilge kağan')), 'türk bilge kagan');
  assert.equal(toLatin(toGokturk('istanbul kitap')), 'istanbul kitap');
});

test('saat korunur, yazılan iki nokta ayracı ikilemez', () => {
  assert.equal(toLatin(toGokturk('saat 12:30')), 'saat 12:30');
  assert.equal(toLatin(toGokturk('1923 1938')), '1923 1938', 'iki sayı saate dönüşmez');
  assert.equal(toGokturk('at: at'), toGokturk('at at'));
  assert.equal(toGokturk('at : at'), toGokturk('at at'));
});

test('ayraç saati bölmez: satır 12:30 ortasından kırılmaz', () => {
  assert.deepEqual('at:12:30:at'.split(AYRAC), ['at', '12:30', 'at']);
});

test('uzun boşluk dizisi sayfayı dondurmaz', () => {
  const t = performance.now();
  toGokturk(' '.repeat(100_000));
  assert.ok(performance.now() - t < 1000);
});
