# Yirmi özellik: tasarım ve uygulama planı

Tarih: 2026-12-23 · Dal: `yirmi-ozellik` · Durum: kullanıcı "her birini planla ve eklemeye başla" dedi

## Ortak kararlar

- Bağımlılık yok, sunucu yok, palet aynı. `node build.mjs` çıktısı commit edilir. `main`'e push yalnız kullanıcı isteyince.
- Çeviri kuralı yalnız `ceviri.js`'te. Yeni betikler DOM'a dokunan ince modüllerdir; hesap yapan kısım test edilebilir saf işlev olarak dışa açılır.
- Üst gezinme 4 bağlantıda kalır. Yeni sayfalar her sayfanın altındaki "Araçlar" ve "Öğren" listesinden açılır.
- Desteklenmeyen tarayıcı özelliğinin düğmesi görünmez (paylaşma, görsel panosu, ses).
- Olgular `docs/kaynaklar.md` kuralına uyar: okunmuş kaynak yoksa yazılmaz, çelişki varsa söylenir.
- Kullanıcı metni DOM'a yalnız `textContent`/`value` ile girer. Metin sunucuya gitmez; bağlantılarda `#` sonrasında durur.

## Dosyalar

| Dosya | İş |
|---|---|
| `ceviri.js` | + başka Türk dillerinin harfleri, İngilizce okuma seçeneği, `sayiyiYaz` |
| `ortak.js` (yeni) | düğme bildirimi, PNG çizimi, indirme, panoya kopyalama, paylaşma; bütün sayfalar kullanır |
| `app.js` | yeni düğmeler; çizim `ortak.js`'e taşınır |
| `araclar.js` (yeni) | araç sayfalarının hesapları (liste, CSV, gizli mesaj, baş harf); DOM'a dokunmaz |
| `harfler.js` (yeni) | alfabe kartında kopyalama ve ayrıntı penceresi |
| `kelimeler.js` (yeni) | örnek metinler, kelime listesi, aynı yazılan öbekler |
| `toplu.js`, `gizli.js`, `kart.js`, `ayni.js`, `calisma.js` (yeni) | birer sayfanın betiği |
| `yazitlar.js` (yeni) | harita noktaları ve zaman çizelgesi verisi (build kullanır) |
| `build.mjs` | yeni yer tutucular, sayfa betikleri, alt bağlantılar, İngilizce şablon |

## Özellikler

### Çevirici
1. **Telefondan paylaş.** `navigator.canShare({files})` varsa "Paylaş" düğmesi; PNG'yi sistem paylaşım penceresine verir. Vazgeçmek hata sayılmaz.
2. **Görseli kopyala.** `ClipboardItem` ile PNG panoya. Safari için öğeye blob değil Promise verilir; kullanıcı dokunuşu kaybolmaz.
3. **Rastgele örnek.** Kutu etiketinin yanında düğme; `kelimeler.js`'teki örneklerden, eldekinden farklı birini yazar.
4. **Sayıları yazıya çevir.** Metinde sayı varsa düğme görünür ve kutudaki metni değiştirir (`1071` → `bin yetmiş bir`). Ayar değil, metin değiştiği için paylaşılan bağlantı da doğru kalır. `12:30`, `3,5`, `007` ve 15 basamaktan uzun sayılar olduğu gibi kalır; `1.000` bin okunur.
5. **Başka Türk dilleri.** ə, ä → e; ñ, ň, ŋ → ng; ý → y; ž → ş. Metinde ə varsa Azerbaycan Türkçesi sayılır: x → k, q → g. ý ya da ň geçen kelimede y → ı (Türkmence); bütün metne uygulanmaz, yabancı bir ad Türkçe kelimeleri bozmasın. Alfabe sayfasına kısa bölüm.
6. **Toplu çevirme** `/toplu-ceviri/`. Her satır bir isim; tablo, "Tabloyu kopyala" (sekme ayrılmış) ve CSV indirme. CSV: BOM'lu UTF-8, tırnak kaçışı, `= + - @` ile başlayan hücreye kesme işareti. Sınır 500 satır, aşılırsa söylenir.
7. **Dinle** (yayından sonra kaldırıldı). `speechSynthesis`, `tr-TR`; Göktürk girilmişse yaklaşık Latin okunuşu okur. İkinci dokunuş durdurur. Türkçe ses yoksa düğmede söylenir.

### Eğlence ve paylaşım
8. **Gizli mesaj** `/gizli-mesaj/`. Gönderen yazar, bağlantı alır (`#` + base64url). Açan kişi taşta yalnız Göktürk harflerini görür, tahmin yazar. Tahmin, aynı Göktürk yazımını veriyorsa doğrudur; böylece o/u ayrımı haksızlık yapmaz. Kelime kelime doğru/yanlış, "Cevabı göster". Sayfada "şifre değil, oyun" uyarısı. Bozuk bağlantı yeni mesaj ekranını açar.
9. **Çift isim kartı** `/isim-karti/`. İki isim, altlarında Latin yazılışları, kare 1200×1200 PNG.
10. **Baş harf mührü.** Aynı sayfada ikinci seçenek: en çok 3 kelimenin ilk harfi, yuvarlak çerçevede. "Tarihî damga değil, süs" notu.
11. **Aynı yazılanlar** `/ayni-yazilanlar/`. İki kelimeyi karşılaştıran kutu ve `kelimeler.js`'ten build'de hesaplanan hazır öbekler (Cem = cam).

### Öğrenme
12. **Dokununca kopyala.** Alfabe kartındaki harf düğme olur.
13. **Harf ayrıntısı.** Karttaki "Ayrıntı" düğmesi `<dialog>` açar: ses, kod noktası, HTML kodu, örnek kelimeler.
14. **Çalışma kâğıdı** `/calisma-kagidi/`. Harf başına bir satır: örnek, silik harfler, boş kutular. İstenirse kendi kelimen. A4 yazdırma stili gezinmeyi ve koyu zemini kaldırır.

### İçerik
15. **Bilgi arşivi** `/gokturk-bilgileri/`. `BILGILER`'in tamamı; günün bilgisi kutusundan bağlantı.
16. **Yazı nasıl çözüldü?** `/gokturk-yazisi-nasil-cozuldu/`.
17. **Doğru bilinen yanlışlar** `/dogru-bilinen-yanlislar/`.
18. **Yazıt haritası ve zaman çizelgesi** `/yazit-haritasi/`. Build'de koordinattan çizilen SVG; sınır çizgisi yok, enlem/boylam ızgarası ve bilinen şehirler var. Aynı bilgi liste olarak da yazılır.

### Erişim
19. **Harfler kutu mu görünüyor?** `/harfler-kutu-gorunuyor/`. Cihazın kendi fontuyla deneme satırı, neden, çözüm (PNG ya da font).
20. **İngilizce sürüm** `/en/` ve `/en/alphabet/`. Çevirici, alfabe ve kısa açıklamalar; öbür sayfalar yalnız Türkçe. İngilizce küçük harf kuralı (I → i) ve sh, ch, th, ph okunuşu. `hreflang` iki yönlü. Günün bilgisi kutusu yok, çünkü metinler Türkçe.

## Testler

- `ceviri`: sayılar (sınırlar dahil), ə/ñ harfleri, İngilizce seçeneği, eski davranışın değişmediği.
- Saf işlevler: CSV kaçışı, gizli mesajın gidiş dönüşü ve bozuk bağlantı, tahmin denetimi, baş harfler, aynı yazılan öbekler.
- Build: her sayfa ve betiği üretilir, iç bağlantıların hepsi var olan sayfaya gider, `hreflang` çifti tamdır.
- Tarayıcı: her sayfa masaüstü ve 375 px; taşma ve konsol hatası yok; yazdırma görünümü.
