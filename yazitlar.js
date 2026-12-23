// Yazıt haritası ve zaman çizelgesi: veri ve HTML. Yalnız build.mjs kullanır; kaynaklar docs/kaynaklar.md'de.

// n: haritadaki numara; [x, y]: numaranın noktaya uzaklığı (birbirine binmesin)
const NOKTALAR = [
  { n: 1, ad: 'Kül Tigin ve Bilge Kağan yazıtları', yer: 'Orhun Vadisi, Moğolistan', enlem: 47.5606, boylam: 102.8411, etiket: [-24, -8], not: '732 ve 735. İkisi birbirine çok yakındır; haritada tek nokta.' },
  { n: 2, ad: 'Tonyukuk Yazıtı', yer: 'Nalayh, Ulan Batur yakını, Moğolistan', enlem: 47.6945, boylam: 107.4759, etiket: [16, 26], not: 'Kaynaklar 716 ile 726 arasında farklı tarihler verir.' },
  { n: 3, ad: 'Ongi Yazıtı', yer: 'Övörhangay, Moğolistan', enlem: 46.3389, boylam: 102.184, etiket: [-32, 14], not: 'Nokta, ilk bulunduğu yeri gösterir.' },
  { n: 4, ad: 'Küli Çor Yazıtı', yer: 'Töv, Moğolistan', enlem: 46.9, boylam: 104.55, etiket: [14, 24], not: 'Yeri yaklaşıktır: kaynaklar arasında yaklaşık 16 km fark var.' },
  { n: 5, ad: 'Yenisey yazıtları', yer: 'Hakasya, Tuva ve Altay, Rusya', bolge: true, enlem: 51.9, boylam: 91, etiket: [-70, 12], not: 'Tek bir yer değil, geniş bir bölge; çoğu kısa mezar taşı.' },
  { n: 6, ad: 'Talas yazıtları', yer: 'Talas Vadisi, Kırgızistan', enlem: 42.517, boylam: 72.233, etiket: [14, -12], not: 'Nokta Talas şehrini gösterir; yazıtlar vadiye dağılmıştır.' },
  { n: 7, ad: 'Irk Bitig', yer: 'Dunhuang yakınındaki Mogao Mağaraları, Çin', enlem: 40.0372, boylam: 94.8042, etiket: [14, -12], not: 'Taş değil, 9. yüzyıldan el yazması bir kitap; bugün Londra\'da, British Library\'de.' },
];
const SEHIRLER = [
  { ad: 'Ulan Batur', enlem: 47.9219, boylam: 106.9153, etiket: [70, -18], sagda: true },
  { ad: 'Kızıl', enlem: 51.717, boylam: 94.45, etiket: [12, 24] },
  { ad: 'Minusinsk', enlem: 53.7, boylam: 91.683, etiket: [12, -10] },
  { ad: 'Almatı', enlem: 43.233, boylam: 76.95, etiket: [12, -10] },
  { ad: 'Bişkek', enlem: 42.8747, boylam: 74.6122, etiket: [0, 30] },
];
const ZAMAN = [
  ['552', 'Bumin Kağan, Birinci Göktürk Kağanlığı\'nı kurar.'],
  ['630', 'Doğu Göktürkleri, Tang hanedanına karşı bağımsızlığını kaybeder.'],
  ['682', 'İlteriş Kağan, İkinci Göktürk Kağanlığı\'nı kurar.'],
  ['716–726', 'Tonyukuk kendi yazıtını diktirir. Kesin yılı tartışmalıdır.'],
  ['732', 'Kül Tigin Yazıtı dikilir.'],
  ['735', 'Bilge Kağan Yazıtı dikilir.'],
  ['744–745', 'İkinci Göktürk Kağanlığı yıkılır.'],
  ['9. yüzyıl', 'Irk Bitig yazılır.'],
  ['1889', 'Nikolay Yadrintsev\'in gezisinde Orhun Vadisi\'ndeki yazıtlar bulunur.'],
  ['1893', 'Vilhelm Thomsen yazıyı çözer.'],
  ['2009', 'Göktürk harfleri Unicode\'a eklenir.'],
];

const BATI = 70, DOGU = 110, GUNEY = 38, KUZEY = 56, EN = 1000;
// eş aralıklı izdüşüm; boylamlar bölgenin ortasında (47° K) gerçek oranına daralır
const OLCEK = EN / (DOGU - BATI), DIKEY = OLCEK / Math.cos(47 * Math.PI / 180);
export const BOY = Math.round((KUZEY - GUNEY) * DIKEY);
export const konum = ({ enlem, boylam }) => [Math.round((boylam - BATI) * OLCEK), Math.round((KUZEY - enlem) * DIKEY)];

export function harita() {
  const cizgiler = [];
  for (let b = 75; b < DOGU; b += 5) { const [x] = konum({ enlem: 0, boylam: b }); cizgiler.push(`<path d="M${x} 0V${BOY}"/><text x="${x + 6}" y="${BOY - 10}">${b}° D</text>`); }
  for (let e = 40; e < KUZEY; e += 5) { const [, y] = konum({ enlem: e, boylam: BATI }); cizgiler.push(`<path d="M0 ${y}H${EN}"/><text x="8" y="${y - 8}">${e}° K</text>`); }
  const nokta = p => {
    const [x, y] = konum(p), [dx, dy] = p.etiket;
    return p.bolge ? `<ellipse cx="${x}" cy="${y}" rx="170" ry="110"/><text x="${x + dx}" y="${y + dy}">${p.n}</text>`
      : `<circle cx="${x}" cy="${y}" r="8"/><text x="${x + dx}" y="${y + dy}">${p.n}</text>`;
  };
  const sehir = s => { const [x, y] = konum(s), [dx, dy] = s.etiket; return `<rect x="${x - 4}" y="${y - 4}" width="8" height="8"/><text x="${x + dx}" y="${y + dy}"${s.sagda ? ' text-anchor="end"' : ''}>${s.ad}</text>`; };
  return `<svg class="harita" viewBox="0 0 ${EN} ${BOY}" role="img" aria-label="Yazıtların yerlerini gösteren şema; aynı yerler aşağıdaki listede yazar.">
<g class="izgara">${cizgiler.join('')}</g>
<g class="sehir">${SEHIRLER.map(sehir).join('')}</g>
<g class="nokta">${NOKTALAR.map(nokta).join('')}</g>
</svg>`;
}

export const yazitListesi = () => NOKTALAR.map(p => `<li value="${p.n}"><strong>${p.ad}</strong>, ${p.yer}. ${p.not}${p.bolge ? '' : ` <a href="https://www.openstreetmap.org/?mlat=${p.enlem}&amp;mlon=${p.boylam}#map=7/${p.enlem}/${p.boylam}" rel="noopener">Haritada aç</a>`}</li>`).join('\n');
export const zamanCizelgesi = () => ZAMAN.map(([yil, olay]) => `<li><strong>${yil}</strong> <span>${olay}</span></li>`).join('\n');
