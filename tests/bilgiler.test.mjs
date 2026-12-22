// Günün bilgisi: liste kuralları, gün seçimi, kaçış
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BILGILER, gununBilgisi, bilgiHtml } from '../bilgiler.js';

test('her bilgi tam ve kısa', () => {
  assert.ok(BILGILER.length > 0);
  for (const b of BILGILER) {
    assert.ok(b.baslik && b.metin && b.kaynak, JSON.stringify(b));
    assert.ok(b.metin.length <= 320, b.baslik);
    if (b.sayfa) assert.ok(existsSync(`sayfalar/${b.sayfa}.html`), b.sayfa);
  }
});

test('aynı gün aynı bilgi, ertesi gün sıradaki', () => {
  assert.equal(gununBilgisi(new Date(2026, 11, 21, 0, 5)), gununBilgisi(new Date(2026, 11, 21, 23, 55)));
  const i = d => BILGILER.indexOf(gununBilgisi(d));
  assert.equal(i(new Date(2027, 0, 1)), (i(new Date(2026, 11, 31)) + 1) % BILGILER.length);
});

test('bilgiHtml kaçışlı', () => {
  assert.match(bilgiHtml({ baslik: 'a<b', metin: 'x & "y"', kaynak: 'k' }), /a&lt;b[\s\S]*x &amp; &quot;y&quot;/);
});
