# gokturk

- Türkçe ⇄ Göktürk (Orhun) çevirici, `https://gokturk.miiirac.dev`. Statik site, bağımlılık yok; Cloudflare build yapmaz.
- Cloudflare Pages: `main`'e her push Production deploy'u başlatır (build komutu boş, çıktı dizini `/`).
- Çeviri kuralları `ceviri.js`'de (DOM'a dokunmaz), çevirici sayfası kodu `app.js`'te.
- Sayfalar `sayfalar/<slug>.html` gövdelerinden `node build.mjs` ile üretilir (`index.html`, `<slug>/index.html`, `404.html`, `sitemap.xml`); üretilen dosyaları elle düzenleme, build çıktısını da commit et. CI güncelliğini denetler.
- Test: `node --test`. Yerelde bakmak için: `python3 -m http.server` (module script `file://` ile çalışmaz).
- Görünüm miiirac.dev'in "gece kâğıdı" paletini kopyalar; renk değişirse iki repoda da değiştir.
