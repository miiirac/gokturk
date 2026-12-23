// Çeviri kuralları: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGokturk, toLatin, sayiyiYaz, AYRAC } from '../ceviri.js';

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

test('başka Türk dillerinin harfleri', () => {
  assert.equal(toGokturk('sən'), toGokturk('sen'));
  assert.equal(toGokturk('Əli'), toGokturk('eli'));
  assert.equal(toGokturk('yañı'), toGokturk('yangı'), 'ñ tek harfe (𐰭) gider');
  assert.equal(toGokturk('ýyldyz ýaňy'), toGokturk('yıldız yangı'), 'Türkmencede y ünlü, ý ünsüz');
  assert.equal(toGokturk('qız gözəl'), toGokturk('gız gözel'), 'ə varsa Azerbaycan Türkçesi: q → g');
  assert.equal(toGokturk('yaxşı, gözəl'), toGokturk('yakşı, gözel'), 'x → k');
  assert.equal(toGokturk('taxi'), toGokturk('taksi'), 'ə yoksa x eskisi gibi ks');
  assert.ok(toGokturk('Žižek, Novotný, Aýna ve Ayşe yeni yazı').endsWith(toGokturk('ve Ayşe yeni yazı')), "yabancı ad Türkçe kelimelerin y'sini bozmaz");
});

test('İngilizce okuma: I → i, sh/ch/th/ph ve c', () => {
  assert.equal(toGokturk('IAN', 'en'), toGokturk('ian'));
  assert.equal(toGokturk('İ', 'en'), toGokturk('i'));
  assert.equal(toGokturk('Charlotte', 'en'), toGokturk('çarlotte'));
  assert.equal(toGokturk('Alice Carl', 'en'), toGokturk('alise karl'));
  assert.equal(toGokturk('Emily', 'en'), toGokturk('emili'));
  assert.equal(toGokturk('Yolanda', 'en'), toGokturk('yolanda'));
  assert.equal(toGokturk('Roxy Wynn Wyatt', 'en'), toGokturk('roksi vinn vyatt'));
});

test('sayılar yazıya çevrilir', () => {
  for (const [a, b] of [
    ['1071', 'bin yetmiş bir'], ['0', 'sıfır'], ['100', 'yüz'], ['2026', 'iki bin yirmi altı'], ['1.000', 'bin'],
    ['21000', 'yirmi bir bin'], ['1.001.000', 'bir milyon bin'], ["1923'te", "bin dokuz yüz yirmi üç'te"], ['10, 20.', 'on, yirmi.'], ['1071\n1453', 'bin yetmiş bir\nbin dört yüz elli üç'],
    ['999999999999999', 'dokuz yüz doksan dokuz trilyon dokuz yüz doksan dokuz milyar dokuz yüz doksan dokuz milyon dokuz yüz doksan dokuz bin dokuz yüz doksan dokuz'],
  ]) assert.equal(sayiyiYaz(a), b, a);
});

test('saat, ondalık, tarih, kod ve çok uzun sayı olduğu gibi kalır', () => {
  for (const s of ['12:30', '3,5', '1.000,50', '007', '23.12.2026', '1923-1938', '1/2', '5km', 'A4', '1.0000', '1234567890123456', '0532 123 45 67', '+90 555 123', '12 000', '+90', '8. yüzyıl', '1. Dünya'])
    assert.equal(sayiyiYaz(s), s);
});
