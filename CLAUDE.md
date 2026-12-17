# gokturk

- Türkçe ⇄ Göktürk (Orhun) çevirici, `https://gokturk.miiirac.dev`. Statik site, build ve bağımlılık yok.
- Cloudflare Pages: `main`'e her push Production deploy'u başlatır (build komutu boş, çıktı dizini `/`).
- Çeviri kuralları `ceviri.js`'de (DOM'a dokunmaz), sayfa bağlantısı `index.html` içindeki module script'te.
- Test: `node --test tests/`. Yerelde bakmak için: `python3 -m http.server` (module script `file://` ile çalışmaz).
- Görünüm miiirac.dev'in "gece kâğıdı" paletini kopyalar; renk değişirse iki repoda da değiştir.
