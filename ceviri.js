// Türkçe ⇄ Göktürk (Orhun) harf çevirisi. DOM'a dokunmaz; sayfa ve testler bunu kullanır.
const BACK = 'aıou', FRONT = 'eiöü', VOWELS = BACK + FRONT;
const V = { a: '𐰀', e: '𐰀', ı: '𐰃', i: '𐰃', o: '𐰆', u: '𐰆', ö: '𐰇', ü: '𐰇' };
// [kalın, ince]: kalın ünlüyle (a ı o u) ve ince ünlüyle (e i ö ü) yazılan biçim
const PAIR = {
  b: ['𐰉', '𐰋'], d: ['𐰑', '𐰓'], g: ['𐰍', '𐰏'], k: ['𐰴', '𐰚'], l: ['𐰞', '𐰠'],
  n: ['𐰣', '𐰤'], r: ['𐰺', '𐰼'], s: ['𐰽', '𐰾'], t: ['𐱃', '𐱅'], y: ['𐰖', '𐰘'],
};
// sıra önemli: geri çeviride ilk gelen kazanır (𐰦→nt, 𐰡→lt)
const ONE = { ç: '𐰲', m: '𐰢', p: '𐰯', ş: '𐱁', z: '𐰔', ng: '𐰭', nç: '𐰨', nt: '𐰦', nd: '𐰦', lt: '𐰡', ld: '𐰡' };
// Göktürkçede karşılığı olmayan harfler en yakın sese yazılır
const SUB = { c: 'ç', f: 'p', h: 'k', v: 'b', j: 'ş', ğ: 'g', q: 'k', w: 'b', x: 'ks', â: 'a', î: 'i', û: 'u' };

// Ünsüzün biçimini hemen arkasındaki ünlü, yoksa öndeki en yakın ünlü, o da yoksa arkadaki ilk ünlü belirler.
function front(w, i) {
  const near = VOWELS.includes(w[i + 1]) ? w[i + 1]
    : [...w.slice(0, i)].reverse().find(c => VOWELS.includes(c)) ?? [...w.slice(i + 1)].find(c => VOWELS.includes(c));
  return FRONT.includes(near);
}

function word(w) {
  w = [...w].map(c => SUB[c] ?? c).join('');
  let out = '';
  for (let i = 0; i < w.length; i++) {
    const c = w[i], two = w.slice(i, i + 2);
    if (two.length === 2 && ONE[two]) { out += ONE[two]; i++; }
    else if (V[c]) out += V[c];
    else if (PAIR[c]) out += PAIR[c][front(w, i) ? 1 : 0];
    else out += ONE[c] ?? c;
  }
  return out;
}

// NFC: ayrışık yazılmış ü/ö (u + ¨) tek harfe birleşsin, yoksa kelime ortadan bölünür
export const toGokturk = text => text.normalize('NFC').toLocaleLowerCase('tr')
  .replace(/\p{L}+/gu, word)
  .replace(/:[ \t]+/g, ':').replace(/(?<![ \t])[ \t]+:/g, ':') // yazılan iki nokta zaten ayraç, yanındaki boşluk ikincisini eklemesin
  .replace(/(?<=[^\s:])[ \t]+(?=\S)(?!(?<=\d[ \t]+)\d)/g, ':'); // iki sayının arası boşluk kalır: 12:30 saattir

// harf → [Latin, biçim]; biçim 0 kalın, 1 ince, yoksa tanımsız
const LAT = { '𐰶': ['ık', 0], '𐰸': ['uk', 0], '𐰜': ['ük', 1], '𐰪': ['ny'] };
for (const [c, [k, i]] of Object.entries(PAIR)) { LAT[k] = [c, 0]; LAT[i] = [c, 1]; }
for (const [c, g] of Object.entries(ONE)) LAT[g] ??= [c];
const VL = { '𐰀': 'ae', '𐰃': 'ıi', '𐰆': 'uu', '𐰇': 'üü' };

// shortcut: 𐰀/𐰃 için a-e, ı-i seçimi yandaki ünsüzden tahmin edilir; 𐰆/𐰇 hep u/ü okunur (o/ö ayrımı yazıda yok). Yaklaşık okuma.
function latinWord(w) {
  const cs = [...w], cls = j => LAT[cs[j]]?.[1];
  return cs.map((c, j) => {
    if (!VL[c]) return LAT[c]?.[0] ?? c;
    let k = cls(j - 1) ?? cls(j + 1);
    for (let d = j - 2; k === undefined && d >= 0; d--) k = cls(d);
    for (let d = j + 2; k === undefined && d < cs.length; d++) k = cls(d);
    return VL[c][k ?? 0];
  }).join('');
}

// kelime ayracı olan iki nokta; 12:30'daki değil
export const AYRAC = /(?<!\d):|:(?!\d)/g;

export const toLatin = text => text.replace(/[\u{10C00}-\u{10C4F}]+/gu, latinWord).replace(AYRAC, ' ');

// build.mjs'teki alfabe tablosu için
export { V, PAIR, ONE, SUB };
