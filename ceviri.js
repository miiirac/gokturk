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
// öbür Türk dillerinin Latin harfleri; ñ/ň/ŋ sesinin Göktürkçede kendi harfi var (𐰭)
const DIGER = { ə: 'e', ä: 'e', ñ: 'ng', ň: 'ng', ŋ: 'ng', ý: 'y', ž: 'ş' };
// Azerbaycan Türkçesi: ə geçen metnin bütününde. Türkmence: yalnız ý ya da ň geçen kelimede y ünlüdür (ı);
// bütün metne uygulansaydı tek bir yabancı ad (Novotný) Türkçe kelimelerin y'sini de bozardı.
const AZ = { x: 'k', q: 'g' }, TURKMEN = { y: 'ı' };

// Ünsüzün biçimini hemen arkasındaki ünlü, yoksa öndeki en yakın ünlü, o da yoksa arkadaki ilk ünlü belirler.
function front(w, i) {
  const near = VOWELS.includes(w[i + 1]) ? w[i + 1]
    : [...w.slice(0, i)].reverse().find(c => VOWELS.includes(c)) ?? [...w.slice(i + 1)].find(c => VOWELS.includes(c));
  return FRONT.includes(near);
}

function word(w, harfler) {
  w = [...w].map(c => harfler[c] ?? c).join('');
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

// İngilizce yazımı Türkçe harflere yaklaştırır; İ önce i olur, yoksa küçülürken i + ayrı nokta çıkar
const ingilizce = t => t.replace(/İ/g, 'i').toLowerCase()
  .replace(/sh/g, 'ş').replace(/ch/g, 'ç').replace(/th/g, 't').replace(/ph/g, 'p').replace(/ck/g, 'k')
  .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/j/g, 'c')
  .replace(/(?<=[bdfghklmnpqrstvwxzçş])y(?![aeiou])/g, 'i');

// NFC: ayrışık yazılmış ü/ö (u + ¨) tek harfe birleşsin, yoksa kelime ortadan bölünür
export function toGokturk(text, dil = 'tr') {
  text = text.normalize('NFC');
  text = dil === 'en' ? ingilizce(text) : text.toLocaleLowerCase('tr');
  const harfler = { ...SUB, ...DIGER, ...(text.includes('ə') && AZ) };
  return ayir(text.replace(/\p{L}+/gu, w => word(w, /[ýň]/.test(w) ? { ...harfler, ...TURKMEN } : harfler)));
}

const ayir = text => text
  .replace(/:[ \t]+/g, ':').replace(/(?<![ \t])[ \t]+:/g, ':') // yazılan iki nokta zaten ayraç, yanındaki boşluk ikincisini eklemesin
  .replace(/(?<=[^\s:])[ \t]+(?=\S)(?!(?<=\d[ \t]+)\d)/g, ':'); // iki sayının arası boşluk kalır: 12:30 saattir

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const BASAMAK = ['', 'bin', 'milyon', 'milyar', 'trilyon'];

function sayiOku(rakamlar) {
  const ucluler = rakamlar.padStart(Math.ceil(rakamlar.length / 3) * 3, '0').match(/\d{3}/g);
  return ucluler.flatMap((u, i) => {
    const [y, o, b] = [...u].map(Number), basamak = BASAMAK[ucluler.length - 1 - i];
    if (!+u) return [];
    if (+u === 1 && basamak === 'bin') return ['bin']; // "bir bin" denmez
    return [y > 1 && BIR[y], y && 'yüz', ON[o], BIR[b], basamak];
  }).filter(Boolean).join(' ') || 'sıfır';
}

// Tek başına duran tam sayılar; 12:30, 3,5, 23.12.2026, 5km, 007, "8. yüzyıl" ve telefon gibi boşlukla dizilenler olduğu gibi kalır. Nokta yalnız binlik ayırır (1.000).
export const sayiyiYaz = text => text.replace(
  /(?<![\d\p{L}+]|\d[.,:/ \t\u00a0-])(?:\d{1,3}(?:\.\d{3})+|\d+)(?![\d\p{L}]|[.,:/ \t\u00a0-]\d|\.[ \t]+\p{L})/gu,
  s => { const r = s.replaceAll('.', ''); return r.length > 15 || /^0\d/.test(r) ? s : sayiOku(r); });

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
export { V, PAIR, ONE, SUB, DIGER, AZ, TURKMEN };
