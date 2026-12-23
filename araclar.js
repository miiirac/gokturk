// Araç sayfalarının hesapları: liste/CSV, gizli mesaj, baş harfler. DOM'a dokunmaz; testler bunu kullanır.
import { toGokturk, AYRAC } from './ceviri.js';

export const SATIR_SINIRI = 500, MESAJ_SINIRI = 300;

export const satirlar = metin => metin.split(/\r?\n/).map(s => s.trim()).filter(Boolean);

// = + - @ ile başlayan hücreyi tablo programı formül sanıp çalıştırmasın
const hucre = s => (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/\t/g, ' ');
export const tsv = tablo => tablo.map(r => r.map(hucre).join('\t')).join('\n');
// noktalı virgül: Türkçe Excel'in ayracı. Baştaki BOM olmadan Excel harfleri bozar.
export const csv = tablo => '\ufeff' + tablo.map(r => r.map(h => `"${hucre(h).replaceAll('"', '""')}"`).join(';')).join('\r\n');

// Gizli mesaj bağlantısı: base64url. Şifre değildir, yalnız bakınca okunmasın diye.
export const kodla = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function coz(kod) {
  try {
    const t = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(kod.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
    return t.trim() && t.length <= MESAJ_SINIRI ? t : null;
  } catch { return null; } // yarım kopyalanmış ya da başka bir bağlantı
}

const kelimeler = t => t.normalize('NFC').replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [];
export const yaziVar = t => kelimeler(t).length > 0;
// ə kuralı bütün metne bakar: kelimeler ayrılmadan çevrilir
const yazimlar = t => kelimeler(toGokturk(kelimeler(t).join(' ')));
// Göktürk yazımı aynı olan tahmin doğrudur: yazı o ile u'yu ayırmaz, okuyan da ayıramaz
export function denetle(mesaj, tahmin) {
  const m = yazimlar(mesaj), t = yazimlar(tahmin);
  // tahminde ə yazmayan da x ve q'yu mesajdaki gibi okutabilsin
  const az = /ə/i.test(mesaj) ? yazimlar(tahmin + ' ə') : t;
  const sonuc = m.map((k, i) => k === t[i] || (i < t.length && k === az[i]));
  return { sonuc, dogru: m.length > 0 && m.length === t.length && sonuc.every(Boolean) };
}

// liste tek metin olarak çevrilir: bir satırdaki ə, öbür satırlardaki x'in okunuşunu da belirler
export const topluCevir = liste => { const g = toGokturk(liste.join('\n')).split('\n'); return liste.map((s, i) => [s, g[i]]); };

export const basHarfler = ad => yazimlar(ad).slice(0, 3).map(k => [...k][0]);

// Taşa dizme. olc(metin): 1 px boyundaki yazının genişliği. Satır yalnız kelime arasından kırılır; Göktürk ayracı satırın sonunda kalır.
export function kaydir(metin, sigan, olc, rtl) {
  return metin.split('\n').flatMap(p => {
    const kelimeler = p.split(rtl ? AYRAC : ' ');
    return kelimeler.map((k, i) => i < kelimeler.length - 1 ? k + (rtl ? ':' : ' ') : k).reduce((ls, k) => {
      if (!ls.at(-1) || olc((ls.at(-1) + k).trimEnd()) <= sigan) ls[ls.length - 1] += k; else ls.push(k);
      return ls;
    }, ['']);
  });
}

// satıra sığmayan kelime harf harf bölünür
const kir = (satir, sigan, olc) => [...satir].reduce((ls, h) => {
  if (!ls.at(-1) || olc(ls.at(-1) + h) <= sigan) ls[ls.length - 1] += h; else ls.push(h);
  return ls;
}, ['']);

// Taş n eşit satıra bölünür, yazı satırın 'oran' kadarı olur; metnin sığdığı en büyük yazı seçilir.
// Kelime yalnız tek başına hiçbir boyda satıra sığmıyorsa bölünür.
const ORANLAR = [.66, .58, .5, .43, .37];
export function tasaDiz(metin, en, boy, olc, { rtl = true, enKucuk = 15 } = {}) {
  const enCok = Math.max(1, Math.floor(boy * ORANLAR[0] / enKucuk)), uzunluk = olc(metin);
  const adaylar = Array.from({ length: enCok }, (_, i) => ORANLAR.map(oran => ({ n: i + 1, oran, yazi: boy / (i + 1) * oran }))).flat()
    .filter(a => a.yazi >= enKucuk && uzunluk * a.yazi <= en * a.n).sort((a, b) => b.yazi - a.yazi);
  for (const bol of [false, true]) for (const a of adaylar) {
    const satirlar = kaydir(metin, en / a.yazi, olc, rtl).flatMap(s => bol ? kir(s, en / a.yazi, olc) : s);
    if (satirlar.length <= a.n && satirlar.every(s => olc(s) * a.yazi <= en)) return { ...a, satirlar, tasti: false };
  }
  // sığmıyor: en küçük yazıyla baştan başlayan bölümü
  const yazi = boy / enCok * ORANLAR[0];
  return { n: enCok, oran: ORANLAR[0], yazi, satirlar: kaydir(metin, en / yazi, olc, rtl).flatMap(s => kir(s, en / yazi, olc)).slice(0, enCok), tasti: true };
}
