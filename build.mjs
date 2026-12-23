// Sayfaları üretir: sayfalar/<slug>.html gövdelerini ortak şablona koyar, sitemap.xml yazar.
// Çalıştır: node build.mjs — çıktı (index.html, <slug>/index.html, 404.html, sitemap.xml) commit edilir; Cloudflare build yapmaz.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { toGokturk, V, PAIR, ONE, SUB, DIGER, AZ, TURKMEN } from './ceviri.js';
import { ORNEKLER, ayniYazilanlar } from './kelimeler.js';
import { BILGILER, bilgiHtml, esc } from './bilgiler.js';
import { harita, zamanCizelgesi, yazitListesi, anitlar, yuzler } from './yazitlar.js';

export const SITE = 'https://gokturk.miiirac.dev';
const KOK = dirname(fileURLToPath(import.meta.url));
// Cloudflare Web Analytics; boşsa betik eklenmez
const ANALYTICS_TOKEN = '';

// sayfalar/en.html ve sayfalar/en/ altındakiler İngilizcedir; öbürleri Türkçe
const DIL = {
  tr: {
    og: 'tr_TR', site: 'Göktürk çevirici', gezinme: 'Site',
    nav: [['index', 'Çevirici'], ['gokturk-alfabesi', 'Alfabe'], ['gokturkce-isim-yazma', 'İsim yazma'], ['orhun-yazitlari', 'Orhun Yazıtları']],
    dipnot: 'Bütün ünlüler yazılır; eski yazıtlardaki kısaltmalar uygulanmaz. Geri çeviri yaklaşık bir okumadır.',
    yan: 'Günün bilgisi ve imza', imza: "Mustafa Kemal Atatürk'ün imzası",
    etiket: 'Türkçe yaz ya da Göktürk metni yapıştır', ipucu: 'Adını ya da bir cümle yaz', rastgele: 'Rastgele örnek', sayi: 'Sayıları yazıya çevir',
    isimEtiketi: 'Adını yaz', isim: 'Zeynep',
    kopyala: 'Kopyala', paylas: 'Paylaş', indir: 'PNG indir', gorsel: 'Görseli kopyala', baglanti: 'Bağlantıyı kopyala', dinle: 'Dinle',
    unluler: 'Ünlüler', ciftler: 'Kalın ve ince ünsüzler', tekler: 'Tek biçimli ünsüzler', birlesik: 'Birleşik harfler',
    kalin: 'kalın', ince: 'ince', harfKopyala: 'kopyala', ayrinti: 'Ayrıntı', harfEtiketi: ses => `${ses} harfini kopyala`,
    kural: 'Kalın biçim a, ı, o, u ile; ince biçim e, i, ö, ü ile kullanılır.',
    yakin: 'Göktürkçede olmayan harfler en yakın sesle yazılır',
  },
  en: {
    og: 'en_US', site: 'Göktürk translator', gezinme: 'Site',
    nav: [['en', 'Translator'], ['en/alphabet', 'Alphabet']],
    dipnot: 'Every vowel is written; the abbreviations of the old inscriptions are not applied. Reading back to Latin letters is approximate.',
    yan: 'Signature', imza: 'Signature of Mustafa Kemal Atatürk',
    etiket: 'Type a name or a sentence, or paste Old Turkic text', ipucu: 'Type your name', rastgele: 'Random example',
    kopyala: 'Copy', paylas: 'Share', indir: 'Download PNG', gorsel: 'Copy image', baglanti: 'Copy link', dinle: 'Listen',
    unluler: 'Vowels', ciftler: 'Back and front consonants', tekler: 'Single-form consonants', birlesik: 'Combined letters',
    kalin: 'back', ince: 'front', harfKopyala: 'copy', ayrinti: 'Details', harfEtiketi: ses => `Copy the letter ${ses}`,
    kural: 'The back form goes with a, ı, o, u; the front form with e, i, ö, ü.',
  },
};
export const dilOf = slug => /^en(\/|$)/.test(slug) ? 'en' : 'tr';
// birbirinin çevirisi olan sayfalar: [Türkçe, İngilizce]
const CEVRILMIS = [['index', 'en'], ['gokturk-alfabesi', 'en/alphabet']];

// her Türkçe sayfanın altındaki liste; üst gezinme kısa kalsın diye araçlar ve yazılar burada
const ALT = [
  ['Araçlar', [['toplu-ceviri', 'Toplu çeviri'], ['gizli-mesaj', 'Gizli mesaj'], ['isim-karti', 'İsim kartı ve mühür'], ['ayni-yazilanlar', 'Aynı yazılanlar'], ['calisma-kagidi', 'Çalışma kâğıdı']]],
  ['Öğren', [['gokturk-yazisi-nasil-cozuldu', 'Yazı nasıl çözüldü?'], ['dogru-bilinen-yanlislar', 'Doğru bilinen yanlışlar'], ['yazit-haritasi', 'Yazıt haritası'], ['gokturk-bilgileri', 'Bütün bilgiler'], ['harfler-kutu-gorunuyor', 'Harfler kutu mu görünüyor?']]],
];

// kendi betiği olan sayfalar
const BETIK = { 'toplu-ceviri': 'toplu', 'gizli-mesaj': 'gizli', 'isim-karti': 'kart', 'ayni-yazilanlar': 'ayni', 'calisma-kagidi': 'calisma' };

const yol = slug => slug === 'index' ? '/' : `/${slug}/`;

const gorselDugmeleri = t => `<button type="button" id="paylas" hidden>${t.paylas}</button>
    <button type="button" id="indir">${t.indir}</button>
    <button type="button" id="gorsel" hidden>${t.gorsel}</button>`;

// taş: üstündeki yazı #cikti'nin aynısıdır, ekran okuyucuya bir kez okunsun diye gizli. Harfleri app.js dizer.
const anit = (ic = '<div class="ot" id="tas-yazi" dir="rtl"></div>') => `<div class="anit" aria-hidden="true"><div class="yuz">${ic}</div></div>`;

const cevirici = (dil, isim) => {
  const t = DIL[dil];
  return `<div class="cevir" id="cevir">
  <div class="giris">
    <div class="ust">
      <label for="girdi">${isim ? t.isimEtiketi : t.etiket}</label>
      <span class="ust-dugmeler${isim ? ' isim' : ''}">
        ${t.sayi ? `<button type="button" id="sayi" class="yazi" hidden>${t.sayi}</button>\n        ` : ''}<button type="button" id="rastgele" class="yazi">${t.rastgele}</button>
      </span>
    </div>
    <textarea id="girdi" spellcheck="false" rows="1" placeholder="${t.ipucu}">${isim ? t.isim : ORNEKLER[dil][0]}</textarea>
  </div>
  <output id="cikti" class="out" for="girdi" aria-live="polite"></output>
  ${anit()}
  <div class="actions">
    <button type="button" id="kopyala" class="ana">${t.kopyala}</button>
    ${gorselDugmeleri(t)}
    <button type="button" id="baglanti">${t.baglanti}</button>
    <button type="button" id="dinle" hidden>${t.dinle}</button>
  </div>
</div>`;
};

// süs: alfabenin kendisi. Kaynaklı, özgün harfli yazıt metni bulunamadı (docs/kaynaklar.md)
const MOTIF = [...new Set([...Object.values(V), ...Object.values(PAIR).flat(), ...Object.values(ONE)])].map(h => `<i>${h}</i>`).join('');

export const adres = slug => SITE + yol(slug);

const oklar = o => Object.entries(o).map(([a, b]) => `${a} → ${b}`).join(', ');
const ot = (metin, etiket = 'span') => `<${etiket} class="ot" dir="rtl">${metin.replaceAll(':', ':<wbr>')}</${etiket}>`;

// aynı harfe giden sesler tek kartta; kalın/ince çiftleri yan yana. Düğmelere harfler.js can verir.
export function alfabeTablosu(dil = 'tr') {
  const t = DIL[dil];
  const grupla = o => [...o.reduce((m, [ses, h]) => m.set(h, [...(m.get(h) ?? []), ses]), new Map())];
  const harf = (h, ses, tur) => `<span class="tek"><button type="button" class="harf"${tur ? ` data-tur="${tur}"` : ''} aria-label="${t.harfEtiketi(tur ? `${tur} ${ses}` : ses)}">${ot(h)}</button><small>${tur ?? t.harfKopyala}</small></span>`;
  const kart = (ses, harfler) => `<li><span class="cift">${harfler}</span> <strong>${ses}</strong> <button type="button" class="ayrinti yazi" aria-label="${ses}: ${t.ayrinti}">${t.ayrinti}</button></li>`;
  const liste = (baslik, sinif, kartlar) => `<h3>${baslik}</h3>\n<ul class="harfler ${sinif}">\n  ${kartlar.join('\n  ')}\n</ul>`;
  const tek = ([h, s]) => kart(s.join(', '), harf(h, s.join(', ')));
  const birler = Object.entries(ONE);
  return `<div class="alfabe">
${liste(t.unluler, 'dort', grupla(Object.entries(V)).map(tek))}
${liste(t.ciftler, 'ciftler', Object.entries(PAIR).map(([s, [k, i]]) => kart(s, harf(k, s, t.kalin) + harf(i, s, t.ince))))}
<p>${t.kural}</p>
${liste(t.tekler, 'bes', grupla(birler.filter(([s]) => s.length === 1)).map(tek))}
${liste(t.birlesik, 'dort', grupla(birler.filter(([s]) => s.length === 2)).map(tek))}
${t.yakin ? `<p>${t.yakin}: ${oklar(SUB)}.</p>\n` : ''}</div>`;
}

// çalışma kâğıdı satırı: örnek, üstünden geçilecek silik harfler, boş kutular
const kareler = (harf, adet, dolu) => Array.from({ length: adet }, (_, i) => `<span${i && i < dolu ? ' class="silik"' : ''}>${i < dolu ? ot(harf) : ''}</span>`).join('');
const calismaSatiri = (harf, ses) => `<li class="satir"><strong>${ses}</strong><span class="kareler" dir="rtl">${kareler(harf, 10, 4)}</span></li>`;
const calismaSatirlari = () => [
  ...Object.entries({ 'a, e': V.a, 'ı, i': V.ı, 'o, u': V.o, 'ö, ü': V.ö }).map(([s, h]) => calismaSatiri(h, s)),
  ...Object.entries(PAIR).flatMap(([s, [k, i]]) => [calismaSatiri(k, `${s} kalın`), calismaSatiri(i, `${s} ince`)]),
  ...Object.entries(ONE).filter(([s]) => !['nd', 'ld'].includes(s)).map(([s, h]) => calismaSatiri(h, { nt: 'nt, nd', lt: 'lt, ld' }[s] ?? s)),
  // çeviricinin yazmadığı, yazıtlarda geçen harfler
  ...Object.entries({ ny: '𐰪', 'ok, uk': '𐰸', 'ök, ük': '𐰜', ık: '𐰶' }).map(([s, h]) => calismaSatiri(h, s)),
].join('\n');

const bilgiArsivi = () => BILGILER.map(b => `<article>
  <h2>${esc(b.baslik)}</h2>
  <p>${esc(b.metin)}</p>
  <p class="kaynak">Kaynak: <a href="${esc(b.kaynakUrl)}" rel="noopener">${esc(b.kaynak)}</a>${b.sayfa ? ` · <a href="/${esc(b.sayfa)}/">Devamı →</a>` : ''}</p>
</article>`).join('\n');

const ayniListesi = () => ayniYazilanlar().map(([g, k]) => `<li>${ot(g)} <strong>${k.join(', ')}</strong></li>`).join('\n');

// sayfalar/*.html içindeki <!-- ad --> yer tutucuları
const YER = {
  cevirici: dil => cevirici(dil), 'cevirici-isim': dil => cevirici(dil, true), 'alfabe-tablosu': alfabeTablosu,
  'devrik-tas': () => anit(`<div class="ot" dir="rtl">${toGokturk('yol yok')}</div>`),
  'gorsel-dugmeleri': dil => gorselDugmeleri(DIL[dil]),
  'diger-harfler': () => oklar(DIGER), 'azerbaycan-harfleri': () => oklar(AZ), 'turkmen-harfleri': () => oklar(TURKMEN),
  'calisma-satirlari': calismaSatirlari, 'kelime-satirlari': () => kareler('', 10, 4), // harfleri calisma.js yazar
  'bilgi-arsivi': bilgiArsivi, 'ayni-yazilanlar': ayniListesi,
  anitlar, yuzler, harita, 'zaman-cizelgesi': zamanCizelgesi, 'yazit-listesi': yazitListesi,
};

export function parcala(metin, dosya) {
  const m = metin.match(/^<!-- baslik: (.+?) \| aciklama: (.+?) -->\r?\n/);
  if (!m) throw new Error(dosya + ': meta yorumu yok');
  return { baslik: m[1].trim(), aciklama: m[2].trim(), govde: metin.slice(m[0].length).trim() };
}

export function genislet(govde, dil = 'tr') {
  return { html: govde
    .replace(/<!-- ([a-z-]+) -->/g, (_, ad) => {
      if (!YER[ad]) throw new Error('bilinmeyen yer tutucu: ' + ad);
      return YER[ad](dil);
    })
    .replace(/\{\{gt:(.+?)\}\}/g, (_, m) => ot(toGokturk(m, dil))) };
}

// kazıma: harfin sol üst kenarı gölgede, sağ alt kenarı ışıkta. Canlı metne uygulanır, metin seçilebilir kalır.
const OYMA = `<svg width="0" height="0" class="gorunmez" aria-hidden="true"><filter id="oyma" x="-5%" y="-10%" width="110%" height="120%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="2" dy="2.5"/><feGaussianBlur stdDeviation="1.2" result="b"/><feComposite in="SourceAlpha" in2="b" operator="out" result="i"/><feFlood flood-color="#0b0a08" flood-opacity=".95"/><feComposite in2="i" operator="in" result="golge"/><feOffset in="SourceAlpha" dx="1" dy="1.4" result="d"/><feFlood flood-color="#b8ad94" flood-opacity=".6"/><feComposite in2="d" operator="in" result="dudak"/><feMerge><feMergeNode in="dudak"/><feMergeNode in="SourceGraphic"/><feMergeNode in="golge"/></feMerge></filter></svg>`;
// Kül Tigin Yazıtı'nın tepesindeki kağan damgası; genellikle dağ keçisi diye yorumlanır
const DAMGA = '<svg viewBox="10 -8 215 290" aria-hidden="true"><path d="M140 22C118 4 84 12 72 48C62 80 68 124 40 138C62 136 72 156 75 178L178 167L209 264M75 178L55 268L26 265M172 38L170 168"/></svg>';

export function sayfa({ slug, baslik, aciklama, govde }) {
  const dil = dilOf(slug), t = DIL[dil], { html } = genislet(govde, dil);
  const cevirici = html.includes('id="girdi"'), genis = cevirici || html.includes('class="eksen"'), betikler = [];
  if (dil === 'tr') betikler.push('gunun-bilgisi');
  if (cevirici) betikler.push('app');
  if (html.includes('class="harf"')) betikler.push('harfler');
  if (BETIK[slug]) betikler.push(BETIK[slug]);
  const title = ['index', 'en'].includes(slug) ? baslik : `${baslik} · ${t.site}`;
  const nav = t.nav.map(([s, ad]) => `<a href="${yol(s)}"${s === slug ? ' aria-current="page"' : ''}>${ad}</a>`).join('\n      ');
  const cift = CEVRILMIS.find(c => c.includes(slug));
  const cevrilmis = cift ? '\n  ' + [['tr', cift[0]], ['en', cift[1]], ['x-default', cift[0]]].map(([d, s]) => `<link rel="alternate" hreflang="${d}" href="${adres(s)}">`).join('\n  ') : '';
  const alt = dil === 'en' ? '' : `
    <nav class="alt" aria-label="Araçlar ve yazılar">
      ${ALT.map(([baslik, l]) => `<div><p>${baslik}</p><ul>${l.map(([s, ad]) => `<li><a href="${yol(s)}"${s === slug ? ' aria-current="page"' : ''}>${ad}</a></li>`).join('')}</ul></div>`).join('\n      ')}
    </nav>`;
  return `<!doctype html>
<html lang="${dil}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(aciklama)}">
  ${slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${adres(slug)}">`}${cevrilmis}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${t.og}">
  <meta property="og:url" content="${adres(slug)}">
  <meta property="og:title" content="${esc(baslik)}">
  <meta property="og:description" content="${esc(aciklama)}">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Sans+Old+Turkic&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  ${OYMA}
  <header class="bas">
    <a class="ad" href="${yol(t.nav[0][0])}">${DAMGA}<span>Göktürk</span></a>
    <nav aria-label="${t.gezinme}">
      ${nav}${dil === 'en' ? `
      <a href="${yol(cift[0])}" lang="tr" hreflang="tr">Türkçe</a>` : ''}
    </nav>
  </header>
  <div class="sayfa${genis ? ' genis' : ''}${['index', 'en'].includes(slug) ? ' ev' : ''}${slug === '404' ? ' yok' : ''}">
    <main>
${html.replace(/^(?=.)/gm, '      ')}
    </main>
    <aside aria-label="${t.yan}">${dil === 'en' ? '' : `
      <section class="bilgi" id="gunun-bilgisi">
${bilgiHtml(BILGILER[0]).replace(/^/gm, '        ')}
      </section>`}
      <figure class="imza">
        <img src="/imza.svg" alt="${t.imza}" width="572" height="205">
        <figcaption>Mustafa Kemal Atatürk</figcaption>
      </figure>
    </aside>
  </div>
  <footer>${alt}
    <p>${t.dipnot}</p>
    <p>${dil === 'tr' ? `<a href="${yol(cift?.[1] ?? 'en')}" lang="en" hreflang="en">English</a> ` : ''}<a href="https://miiirac.dev">miiirac.dev</a></p>
    <div class="motif" aria-hidden="true">${MOTIF}</div>
  </footer>
${betikler.map(b => `  <script type="module" src="/${b}.js"></script>\n`).join('')}${ANALYTICS_TOKEN ? `  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${ANALYTICS_TOKEN}"}'></script>\n` : ''}</body>
</html>
`;
}

export function build(cikis = KOK) {
  const dosyalar = readdirSync(join(KOK, 'sayfalar'), { recursive: true }).filter(f => f.endsWith('.html')).sort();
  // önce hepsini ayrıştır: bozuk bir parça varsa hiçbir şey yazılmasın
  const sayfalar = dosyalar.map(f => ({ slug: f.slice(0, -5), ...parcala(readFileSync(join(KOK, 'sayfalar', f), 'utf8'), f) }));
  const yazilan = sayfalar.map(s => {
    const dosya = ['index', '404'].includes(s.slug) ? join(cikis, s.slug + '.html') : join(cikis, s.slug, 'index.html');
    mkdirSync(dirname(dosya), { recursive: true });
    writeFileSync(dosya, sayfa(s));
    return dosya;
  });
  const sitemap = join(cikis, 'sitemap.xml');
  writeFileSync(sitemap, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sayfalar.filter(s => s.slug !== '404').map(s => `  <url><loc>${adres(s.slug)}</loc></url>`).join('\n')}
</urlset>
`);
  return [...yazilan, sitemap];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(build().map(f => f.replace(KOK + '/', '')).join('\n'));
