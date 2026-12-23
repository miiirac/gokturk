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

// Orhun sayfasındaki çizimler. Ölçüler Thomsen 1896 (Kül Tigin) ve docs/kaynaklar.md; 1 birim = 1 cm.
const TAS = 'M4 1000 L8 700 L5 688 L15 250 L16 192 C16 88 98 7 200 7 C262 7 312 33 345 77 L351 92 L371 128 C380 148 384 170 384 192 L386 318 L380 333 L388 420 L391 640 L396 1000 Z';
export const anitlar = () => {
  const buyuk = (x, boy) => `<g transform="translate(${x} ${400 - boy}) scale(${boy / 1000})"><path class="govde" d="${TAS}"/><path class="cizgi" d="M134 340V198L200 146L266 198V340M60 380V960M107 380V960M154 380V960M200 380V960M246 380V960M293 380V960M340 380V960"/></g>`;
  const ad = (x, metin, boy) => `<text x="${x}" y="446">${metin}</text><text class="olcu" x="${x}" y="484">${boy}</text>`;
  return `<svg class="anitlar" viewBox="0 0 900 500" role="img" aria-label="Üç yazıtın boyları bir insanla yan yana: Kül Tigin yaklaşık 3,3 metre, Bilge Kağan yaklaşık 3,7 metre, Tonyukuk'un iki taşı yaklaşık 2,4 ve 2,2 metre, insan 1,7 metre.">
${buyuk(50, 332)}${buyuk(264, 370)}
<path class="govde" d="M510 400L513 176L530 160L556 157L574 168L578 400ZM606 400L608 196L622 186L650 183L664 200L667 400Z"/><path class="cizgi ince" d="M527 180V392M544 176V392M561 180V392M622 204V392M637 202V392M652 206V392"/>
<path class="insan" d="M800 230a12 12 0 1 0 .1 0M800 254V330M800 330L787 400M800 330L813 400M800 270L780 318M800 270L820 318"/>
<path class="zemin" d="M0 400H900"/>
${ad(116, 'Kül Tigin', '3,3 m')}${ad(338, 'Bilge Kağan', '3,7 m')}${ad(588, 'Tonyukuk', '2,4 ve 2,2 m')}${ad(800, 'insan', '1,7 m')}
</svg>`;
};

// Kül Tigin'in dört yüzü yan yana açılmış; her dikey çizgi bir satır (toplam 71)
export const yuzler = () => {
  const BOY = 231, parcalar = [];
  let x = 0;
  const yuz = (en, satir, ad) => {
    const adim = en / satir;
    parcalar.push(`<rect class="govde" x="${x}" width="${en}" height="${BOY}"/>`
      + Array.from({ length: satir }, (_, i) => `<path class="satir" stroke-dashoffset="${(i * 37) % 61}" d="M${(x + adim * (i + .5)).toFixed(1)} 5V${BOY - 5}"/>`).join('')
      + (ad ? `<text x="${x + en / 2}" y="${BOY + 19}">${ad}</text><text class="olcu" x="${x + en / 2}" y="${BOY + 35}">${satir} satır</text>` : ''));
    x += en + 5;
  };
  // taşın çevresinde dönerken görülen sıra: doğuya bakanın sağında kuzey kalır
  yuz(132, 40, 'Doğu'); yuz(4, 1); yuz(46, 13, 'Kuzey');
  parcalar.push(`<rect class="govde" x="${x}" width="132" height="${BOY}"/><rect class="cerceve" x="${x + 12}" y="8" width="108" height="${BOY - 16}"/><text class="cince" x="${x + 66}" y="${BOY / 2 + 5}">Çince metin</text>`
    + [3.5, 8].map(d => `<path class="satir" d="M${x + 132 - d} 5V${BOY - 5}"/>`).join('')
    + `<text x="${x + 66}" y="${BOY + 19}">Batı</text><text class="olcu" x="${x + 66}" y="${BOY + 35}">2 satır</text>`);
  x += 137;
  yuz(4, 1); yuz(46, 13, 'Güney'); yuz(4, 1);
  return `<svg class="yuzler" viewBox="-2 -2 ${x - 1} ${BOY + 42}" role="img" aria-label="Kül Tigin Yazıtı'nın yüzleri ve Göktürk harfli satır sayıları: doğu 40, güney 13, kuzey 13, batıda Çince metnin yanında 2, üç köşede birer satır.">
${parcalar.join('\n')}
</svg>`;
};
