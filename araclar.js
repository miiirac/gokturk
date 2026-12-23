// Araç sayfalarının hesapları: liste/CSV, gizli mesaj, baş harfler. DOM'a dokunmaz; testler bunu kullanır.
import { toGokturk } from './ceviri.js';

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
