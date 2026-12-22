// Build betiği: şablon, yer tutucular, üretilen sayfalar
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parcala, genislet, sayfa, build, alfabeTablosu } from '../build.mjs';
import { V, PAIR, ONE } from '../ceviri.js';

const geciciBuild = () => { const d = mkdtempSync(join(tmpdir(), 'gt-')); return [d, build(d)]; };

test('parcala meta yorumunu okur, yoksa atar', () => {
  assert.deepEqual(parcala('<!-- baslik: A | aciklama: B -->\n<p>x</p>', 'a.html'), { baslik: 'A', aciklama: 'B', govde: '<p>x</p>' });
  assert.throws(() => parcala('<p>x</p>', 'a.html'), /a\.html: meta yorumu yok/);
});

test('meta değerleri kaçışlı', () => {
  const h = sayfa({ slug: 'x', baslik: 'A & "B"', aciklama: '<c>', govde: '<h1>A</h1>' });
  assert.match(h, /<title>A &amp; &quot;B&quot;/);
  assert.match(h, /content="&lt;c&gt;"/);
});

test('{{gt:…}} Göktürkçeye çevrilir', () => {
  assert.equal(genislet('{{gt:türk}}').html, '<span class="ot" dir="rtl">𐱅𐰇𐰼𐰚</span>');
});

test('build: her sayfada tek h1, başlık, açıklama, canonical; sitemap hepsini içerir', () => {
  const [d, yazilan] = geciciBuild(), html = yazilan.filter(f => f.endsWith('.html'));
  assert.ok(html.length > 0);
  for (const f of html) {
    const h = readFileSync(f, 'utf8');
    assert.equal(h.match(/<h1[ >]/g)?.length, 1, f);
    assert.match(h, /<link rel="canonical" href="https:\/\/gokturk\.miiirac\.dev\//, f);
    assert.match(h, /<meta name="description" content="[^"]+">/, f);
  }
  assert.equal(readFileSync(join(d, 'sitemap.xml'), 'utf8').match(/<loc>/g).length, html.length);
});

test("ana sayfa çeviriciyi ve app.js'i taşır", () => {
  const [d] = geciciBuild(), h = readFileSync(join(d, 'index.html'), 'utf8');
  for (const s of ['id="girdi"', 'id="paylas"', 'src="/app.js"']) assert.ok(h.includes(s), s);
});

test('alfabe tablosu ceviri.js harflerinin hepsini içerir', () => {
  const t = alfabeTablosu();
  for (const h of [...Object.values(V), ...Object.values(PAIR).flat(), ...Object.values(ONE)]) assert.ok(t.includes(h), h);
  assert.match(t, /c → ç/);
});

test('<!-- alfabe-tablosu --> yer tutucusu tabloyla değişir', () => {
  assert.equal(genislet('<!-- alfabe-tablosu -->').html, alfabeTablosu());
});

test('içerik sayfaları üretilir; isim yazma sayfası çeviriciyi taşır', () => {
  const [d] = geciciBuild();
  for (const s of ['gokturk-alfabesi', 'gokturkce-isim-yazma', 'orhun-yazitlari'])
    assert.ok(existsSync(join(d, s, 'index.html')), s);
  assert.ok(readFileSync(join(d, 'gokturkce-isim-yazma/index.html'), 'utf8').includes('src="/app.js"'));
});

test('her sayfada yan sütun ve imza var', () => {
  const [, yazilan] = geciciBuild();
  for (const f of yazilan.filter(f => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    for (const parca of ['<aside', 'src="/imza.svg"', 'class="motif"']) assert.ok(h.includes(parca), `${f}: ${parca}`);
  }
});

test('ilk bilgi HTML\'de, günün bilgisi betiği yüklenir', async () => {
  const { BILGILER, esc } = await import('../bilgiler.js');
  const [, yazilan] = geciciBuild();
  for (const f of yazilan.filter(f => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    assert.ok(h.includes(esc(BILGILER[0].baslik)), f);
    assert.ok(h.includes('src="/gunun-bilgisi.js"'), f);
  }
});
