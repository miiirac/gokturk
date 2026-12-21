# Site tasarımı: yan sütun, günün bilgisi, imza, motif

Tarih: 2026-12-21 · Durum: onay bekliyor · Boyut: orta (kısa tasarım)

## Amaç

Kullanıcı: site "çok sade", biraz daha dolu ve kimlikli olsun. Türklük ve Türk kültürüyle ilgili her gün değişen bir bilgi, sağda ya da solda bir Atatürk imzası, "o tarz şeyler". Taslak (`.superpowers/taslak/tasarim-1.html`) gösterildi, kullanıcı bu yönle devam dedi.

## Hedefler

- Bütün sayfalarda (ortak şablon) geniş ekranda sağda yan sütun; dar ekranda (< 62rem) içeriğin altına iner. Taslaktaki gibi kaydırınca yerinde durur (sticky).
- **Günün bilgisi** kutusu: tarih, başlık, 2–3 cümle, kaynak, varsa ilgili wiki sayfasına bağlantı. Her gün değişir.
- **Atatürk imzası** kutunun altında, krem tonda, altında "Mustafa Kemal Atatürk".
- **Motif şeridi** en üstte, silik Göktürk harfleri.
- Taslaktaki "sola/sağa al" düğmesi kalkar; sütun sağda sabit.

## Hedef dışı

- Bilgi ekleme paneli, sunucu, veritabanı.
- Renk paletinin değişmesi (miiirac.dev ile ortak kalır).

## Başarısızlık sayılacaklar

- Yanlış ya da kaynaksız bilgi (wiki'deki kural geçerli).
- Yan sütunun çeviriciyi sıkıştırması ya da telefonda taşma.
- Bilgi kutusunun boş görünmesi (JavaScript yoksa ya da yüklenmezse).

## Yaklaşımlar

1. **Bilgiyi build'de seçmek:** basit ama yalnız push olunca değişir; "her gün" olmaz. Elendi.
2. **Tarayıcıda tarihe göre seçmek** ✅: bilgiler bir JS dosyasında; sayfa yılın gününe göre birini gösterir. Build, JavaScript çalışmazsa boş kalmasın diye ilk bilgiyi HTML'e koyar.
3. **Dışarıdan çekmek (API):** kaynak denetimi yok, bağımlılık. Elendi.

## Tasarım (benim kararlarım, düzeltilebilir)

- **Konu genişliği: dar.** Göktürkler, Orhun Yazıtları, eski Türk tarihi ve yazısı. Gerekçe: siteyle bağlantılı, kaynağı bulunur, ziyaretçiyi wiki'ye götürür. Kullanıcı sormuştu, cevaplamadı; geniş konuya sonra geçilebilir.
- **İlk liste 30 bilgi**, her biri kaynaklı (`docs/kaynaklar.md` kuralı). Yayından önce kullanıcı okur.
- `bilgiler.js`: `export const BILGILER = [{ baslik, metin, kaynak, kaynakUrl, sayfa? }]`. `gununBilgisi(tarih)` yılın gününe göre sırayla seçer.
- İmza: Wikimedia Commons "Signature of Mustafa Kemal Atatürk.svg" (kamu malı, 13,5 KB) repoya `imza.svg` olarak indirilir (**indirmek için kullanıcı onayı gerekir**); başka siteden yüklenmez. Kaynak ve lisans `docs/kaynaklar.md`'ye yazılır.
- **"Tüm yazıtı alalım":** anlamı netleşmedi. Kararım: motif şeridi Kül Tigin yazıtının gerçek metnini taşısın, ancak özgün harfli güvenilir ve lisansı açık bir dijital metin bulunursa. Bulunamazsa şerit "Türk · Göktürk" tekrarıyla kalır (wiki'deki "harf kurmayız" kuralı). Kullanıcı bunu Orhun sayfasına tam metin olarak istediyse ayrı iş.

## Testler

- `bilgiler.js`: her bilgide başlık, metin, kaynak var; metin 320 karakteri geçmez; `sayfa` verilmişse `sayfalar/`'da var.
- `gununBilgisi`: aynı gün aynı bilgi, ardışık günler farklı bilgi, yıl sonunda taşmaz.
- Build: her sayfada yan sütun ve imza var; ilk bilgi HTML'de.
- Tarayıcı: dört sayfa masaüstü ve 375 px, konsol temiz.
