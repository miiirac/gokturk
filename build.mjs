// Sayfaları üretir: sayfalar/<slug>.html gövdelerini ortak şablona koyar, sitemap.xml yazar.
// Çalıştır: node build.mjs — çıktı (index.html, <slug>/index.html, 404.html, sitemap.xml) commit edilir; Cloudflare build yapmaz.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { toGokturk, V, PAIR, ONE, SUB } from './ceviri.js';
import { BILGILER, bilgiHtml, esc } from './bilgiler.js';

export const SITE = 'https://gokturk.miiirac.dev';
const KOK = dirname(fileURLToPath(import.meta.url));
// Cloudflare Web Analytics; boşsa betik eklenmez
const ANALYTICS_TOKEN = '';

const NAV = [['index', 'Çevirici'], ['gokturk-alfabesi', 'Alfabe'], ['gokturkce-isim-yazma', 'İsim yazma'], ['orhun-yazitlari', 'Orhun Yazıtları']];

const CEVIRICI = `<div>
  <label for="girdi">Türkçe yaz ya da Göktürk metni yapıştır</label>
  <textarea id="girdi" spellcheck="false" rows="1" placeholder="Adını ya da bir cümle yaz">Ey Türk gençliği</textarea>
</div>
<div class="tas">
  <output id="cikti" class="out" for="girdi" aria-live="polite"></output>
  <div class="actions">
    <button type="button" id="kopyala" class="ana">Kopyala</button>
    <button type="button" id="indir">PNG indir</button>
    <button type="button" id="paylas">Bağlantıyı kopyala</button>
  </div>
</div>`;

// süs: kaynaklı, özgün harfli yazıt metni bulunamadı (docs/kaynaklar.md)
const MOTIF = '𐱅𐰇𐰼𐰚 · 𐰏𐰇𐰚𐱅𐰇𐰼𐰚 · '.repeat(10).trim();

export const adres = slug => SITE + (slug === 'index' ? '/' : `/${slug}/`);

// aynı harfe giden sesler tek kartta; kalın/ince çiftleri yan yana
export function alfabeTablosu() {
  const grupla = o => [...o.reduce((m, [ses, h]) => m.set(h, [...(m.get(h) ?? []), ses]), new Map())];
  const harf = h => `<span class="ot" dir="rtl">${h}</span>`;
  const liste = (baslik, kartlar) => `<h3>${baslik}</h3>\n<ul class="harfler">\n  ${kartlar.join('\n  ')}\n</ul>`;
  const tek = ([h, s]) => `<li>${harf(h)} <strong>${s.join(', ')}</strong></li>`;
  const birler = Object.entries(ONE);
  return `<div class="alfabe">
${liste('Ünlüler', grupla(Object.entries(V)).map(tek))}
${liste('Kalın ve ince ünsüzler', Object.entries(PAIR).map(([s, [k, i]]) => `<li><span class="cift"><span>${harf(k)} <small>kalın</small></span> <span>${harf(i)} <small>ince</small></span></span> <strong>${s}</strong></li>`))}
<p>Kalın biçim a, ı, o, u ile; ince biçim e, i, ö, ü ile kullanılır.</p>
${liste('Tek biçimli ünsüzler', grupla(birler.filter(([s]) => s.length === 1)).map(tek))}
${liste('Birleşik harfler', grupla(birler.filter(([s]) => s.length === 2)).map(tek))}
<p>Göktürkçede olmayan harfler en yakın sesle yazılır: ${Object.entries(SUB).map(([a, b]) => `${a} → ${b}`).join(', ')}.</p>
</div>`;
}

export function parcala(metin, dosya) {
  const m = metin.match(/^<!-- baslik: (.+?) \| aciklama: (.+?) -->\r?\n/);
  if (!m) throw new Error(dosya + ': meta yorumu yok');
  return { baslik: m[1].trim(), aciklama: m[2].trim(), govde: metin.slice(m[0].length).trim() };
}

export function genislet(govde) {
  const cevirici = govde.includes('<!-- cevirici -->');
  const html = govde
    .replace('<!-- cevirici -->', CEVIRICI)
    .replace('<!-- alfabe-tablosu -->', () => alfabeTablosu())
    .replace(/\{\{gt:(.+?)\}\}/g, (_, t) => `<span class="ot" dir="rtl">${toGokturk(t).replaceAll(':', ':<wbr>')}</span>`);
  return { html, cevirici };
}

export function sayfa({ slug, baslik, aciklama, govde }) {
  const { html, cevirici } = genislet(govde);
  const title = slug === 'index' ? baslik : `${baslik} · Göktürk çevirici`;
  const nav = NAV.map(([s, ad]) => `<a href="${s === 'index' ? '/' : `/${s}/`}"${s === slug ? ' aria-current="page"' : ''}>${ad}</a>`).join('\n        ');
  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(aciklama)}">
  ${slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${adres(slug)}">`}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:url" content="${adres(slug)}">
  <meta property="og:title" content="${esc(baslik)}">
  <meta property="og:description" content="${esc(aciklama)}">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500&family=Noto+Sans+Old+Turkic&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="motif" aria-hidden="true">${MOTIF}</div>
  <div class="sayfa${cevirici ? ' genis' : ''}">
    <main>
      <nav aria-label="Site">
        ${nav}
      </nav>

${html.replace(/^(?=.)/gm, '      ')}

      <footer>
        Bütün ünlüler yazılır; eski yazıtlardaki kısaltmalar uygulanmaz. Geri çeviri yaklaşık bir okumadır.
        · <a href="https://miiirac.dev">miiirac.dev</a>
      </footer>
    </main>
    <aside aria-label="Günün bilgisi ve imza">
      <section class="bilgi" id="gunun-bilgisi">
${bilgiHtml(BILGILER[0]).replace(/^/gm, '        ')}
      </section>
      <figure class="imza">
        <img src="/imza.svg" alt="Mustafa Kemal Atatürk'ün imzası" width="572" height="205">
        <figcaption>Mustafa Kemal Atatürk</figcaption>
      </figure>
    </aside>
  </div>
  <script type="module" src="/gunun-bilgisi.js"></script>
${cevirici ? '  <script type="module" src="/app.js"></script>\n' : ''}${ANALYTICS_TOKEN ? `  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${ANALYTICS_TOKEN}"}'></script>\n` : ''}</body>
</html>
`;
}

export function build(cikis = KOK) {
  const dosyalar = readdirSync(join(KOK, 'sayfalar')).filter(f => f.endsWith('.html')).sort();
  // önce hepsini ayrıştır: bozuk bir parça varsa hiçbir şey yazılmasın
  const sayfalar = dosyalar.map(f => ({ slug: f.slice(0, -5), ...parcala(readFileSync(join(KOK, 'sayfalar', f), 'utf8'), f) }));
  const yazilan = sayfalar.map(s => {
    const yol = ['index', '404'].includes(s.slug) ? join(cikis, s.slug + '.html') : join(cikis, s.slug, 'index.html');
    mkdirSync(dirname(yol), { recursive: true });
    writeFileSync(yol, sayfa(s));
    return yol;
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
