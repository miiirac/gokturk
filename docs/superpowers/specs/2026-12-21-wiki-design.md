# Wiki bölümü: tasarım

Tarih: 2026-12-21 · Durum: onay bekliyor

## Amaç

Aramadan ziyaretçi getirmek. Çevirici tek sayfa; "göktürk alfabesi", "göktürkçe isim yazma", "orhun yazıtları" gibi aramalara cevap veren sayfası yok. Wiki bu aramalara doğrudan cevap veren sayfalar ekler ve ziyaretçiyi çeviriciye yönlendirir.

## Hedefler

- Üç yeni sayfa: `/gokturkce-isim-yazma`, `/gokturk-alfabesi`, `/orhun-yazitlari`.
- Her sayfanın metni HTML'in içinde hazır (arama motoru JavaScript çalıştırmadan okur); kendi başlığı, açıklaması, canonical adresi ve paylaşım (og:) etiketleri var.
- Bütün sayfalar aynı üst kısmı, gezinmeyi ve alt kısmı paylaşır; bir yerde değişir.
- `sitemap.xml` ve `robots.txt`.
- Ölçüm: Google Search Console ve Cloudflare Web Analytics (çerezsiz).

## Hedef dışı

- Sözlük, dövme, klavye, "Türk" yazılışı sayfaları: Search Console verisi gelince seçilecek.
- Çeviri kurallarında değişiklik (ok/uk ligatürleri, ünlü düşürme). Alfabe sayfası çeviricinin sadeleştirmelerini açıkça yazar, kuralları değiştirmez.
- Arama, etiket, kategori gibi wiki altyapısı.

## Başarısızlık sayılacaklar (çalışsa bile)

- Yanlış tarihî bilgi ya da çeviriciyle çelişen anlatım.
- Yayımlanmış çevirilerden (ör. Talat Tekin) kopyalanmış metin. Metin bizim; kaynakça verilir.
- İnce içerik: sırf anahtar kelime için doldurulmuş, okuyana bir şey vermeyen sayfa.
- Ana sayfanın bozulması ya da yavaşlaması.
- Aynı içeriğin iki adreste yayınlanması (yinelenen içerik).

## Kısıtlar

- Cloudflare Pages: build komutu boş, çıktı dizini `/`. Ayar değişmeyecek (bugün Git bağlantısı koptu; Cloudflare tarafını oynatmamak tercih).
- Bağımlılık yok; Node 24 standart kütüphanesi yeter.
- Görünüm miiirac.dev "gece kâğıdı" paleti (`style.css`).

## Yaklaşımlar

1. **Düz HTML sayfaları**: her sayfa elle, üst/alt kısım kopyalanır. Basit; sayfa sayısı artınca tekrar yorar.
2. **Küçük build betiği** ✅ seçildi: içerik ayrı dosyalarda, bir Node betiği ortak şablona yerleştirip sayfaları üretir. Sayfa sayısı artınca yönetimi kolay.
3. **Markdown'ı tarayıcıda çevirmek**: elendi; arama motorları metni zor görür, amaca ters.

Seçim kullanıcının: sayfa sayısı büyüyeceği için 2.

## Tasarım (2. yaklaşım içinde benim kararlarım)

- **İçerik biçimi: HTML parçaları, Markdown değil.** Markdown için bir kütüphane (bağımlılık) gerekir; Node'da yerleşik yok. İçerik `sayfalar/<slug>.html` dosyalarında, sadece `<main>` içeriği olarak durur. Sayfanın başlığı ve açıklaması dosyanın başındaki tek satırlık yorumdan okunur:
  `<!-- baslik: Göktürk Alfabesi | aciklama: ... -->`
  Kullanıcı Markdown isterse ileride `marked` eklenebilir; şablon aynı kalır.
- **Ana sayfa da üretilir.** `index.html` de `sayfalar/index.html` parçasından üretilir; böylece dört sayfa aynı şablonu kullanır. Çevirici kodu `index.html` içindeki module script'ten `app.js`'e taşınır; ana sayfa ve isim yazma sayfası aynı `app.js`'i yükler.
- **Çıktı repoya commit edilir.** `node build.mjs` üretilen dosyaları yerinde yazar: `index.html`, `gokturk-alfabesi/index.html`, ..., `sitemap.xml`. Cloudflare ayarı değişmez. CI, build'i çalıştırıp `git diff --exit-code` ile commit edilen çıktının güncel olduğunu denetler.
- **Şablon** `build.mjs` içinde: `<head>` (başlık, açıklama, canonical, og:, font, `/style.css`), gezinme (Çevirici · Alfabe · İsim yazma · Orhun Yazıtları), `<main>`, alt kısım, Web Analytics betiği. Yollar mutlak (`/style.css`), çünkü sayfalar alt klasörde.
- **Alfabe tablosu** build sırasında `ceviri.js`'deki `V`/`PAIR`/`ONE`/`SUB`'dan üretilip sayfanın HTML'ine gömülür (`<!-- alfabe-tablosu -->` yer tutucusu). Ana sayfadaki JavaScript'le üretilen tablo da aynı yönteme geçer.
- **Yayınlanmaması gerekenler** `_redirects`'e eklenir: `/sayfalar/*`, `/docs/*`, `/build.mjs` (parçalar ayrı adreste yayınlanırsa yinelenen içerik olur).
- **sitemap.xml** build'de sayfa listesinden üretilir. **robots.txt** elle, sitemap adresini verir.
- **Ölçüm:** Web Analytics betiğinin token'ı ve Search Console'un DNS doğrulaması kullanıcının hesabından gelir; bu adımları kullanıcı yapar, ben yerlerini hazırlarım.

## İçerik

Metni ben yazarım, kaynakları araştırıp kaynakça veririm; kullanıcı yayından önce okur.

- **Göktürkçe isim yazma:** sayfanın başında çevirici; altında 8–10 yaygın isim örneği (build'de `toGokturk` ile üretilir, elle yazılmaz), isim yazarken dikkat edilecekler (c/f/h/v gibi harflerin karşılığı, ünlü uyumu), alfabe sayfasına bağlantı.
- **Göktürk Alfabesi:** harf tablosu, kalın/ince ünsüz kuralı, sağdan sola yazım, `:` kelime ayracı, tarihî yazımda ünlülerin düşmesi ve ligatür harfler; "Bu çevirici nasıl yazar" bölümü (bütün ünlüleri yazar, ligatür kullanmaz, geri çeviri yaklaşık).
- **Orhun Yazıtları:** ne, nerede, ne zaman (Kül Tigin, Bilge Kağan, Tonyukuk), keşif ve çözümleme (Thomsen 1893), birkaç satır özgün metin + okunuş + bizim günümüz Türkçesi aktarımımız, kaynakça.

## Testler

- `node --test`: build sonrası her sayfada başlık, açıklama, canonical ve tek `<h1>` var; sitemap bütün sayfaları içeriyor; alfabe tablosu `ceviri.js` ile uyumlu.
- CI: `node build.mjs && git diff --exit-code`.
- Tarayıcıda: dört sayfa, gezinme, mobil görünüm, ana sayfadaki çevirici, paylaşım bağlantısı ve PNG hâlâ çalışıyor.

## Yapanın kararına kalanlar

- Şablonun tam HTML'i ve gezinmenin görünümü (palete uygun, sade).
- İsim örneklerinin seçimi.
- Sayfa metinlerinin uzunluğu (okuyana yetecek kadar; doldurma yok).
