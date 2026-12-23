// Günün bilgisi: liste, gün seçimi ve kutunun HTML'i. Build ve tarayıcı ikisi de kullanır; DOM'a dokunmaz.
// Her bilginin kaynağı docs/kaynaklar.md'de; metin ≤ 320 karakter (testte).

const w = (ad, yol) => [`Wikipedia, "${ad}"`, `https://en.wikipedia.org/wiki/${yol}`];
const OI = w('Orkhon inscriptions', 'Orkhon_inscriptions'), OT = w('Old Turkic script', 'Old_Turkic_script'),
  GT = w('Göktürks', 'G%C3%B6kt%C3%BCrks'), F1 = w('First Turkic Khaganate', 'First_Turkic_Khaganate'),
  F2 = w('Second Turkic Khaganate', 'Second_Turkic_Khaganate'), TI = w('Tonyukuk inscriptions', 'Tonyukuk_inscriptions'),
  YI = w('Yenisei inscriptions', 'Yenisei_inscriptions'), BQ = w('Bilge Qaghan', 'Bilge_Qaghan'),
  KT = w('Kül Tigin', 'K%C3%BCl_Tigin'), TO = w('Tonyukuk', 'Tonyukuk'),
  IS = w('Istämi', 'Ist%C3%A4mi'), OU = w('Ötüken', '%C3%96t%C3%BCken'), TE = w('Tengri', 'Tengri');

const b = (baslik, metin, [kaynak, kaynakUrl], sayfa) => ({ baslik, metin, kaynak, kaynakUrl, sayfa });
const O = 'orhun-yazitlari', A = 'gokturk-alfabesi';

// ilki build'de HTML'e yazılır (JavaScript'siz görünen bilgi)
export const BILGILER = [
  b('Orhun Yazıtları ne zaman çözüldü?', 'Yazıtlar 1889\'da Nikolay Yadrintsev\'in seferinde bulundu. Harfleri 1893\'te Danimarkalı dil bilimci Vilhelm Thomsen çözdü.', OI, O),
  b('Kül Tigin Yazıtı', 'Kül Tigin Yazıtı 732\'de, Bilge Kağan\'ın kardeşi komutan Kül Tigin için Moğolistan\'daki Orhun Vadisi\'nde dikildi.', OI, O),
  b('Bumin Kağan', '552\'de Bumin, Juan-juan (Rouran) kağanı Anagui\'yi yendi ve Ötüken\'de kendini İl Kağan ilan etti. Birinci Göktürk Kağanlığı\'nın kurucusu, bundan yalnızca birkaç ay sonra öldü.', F1),
  b('"Demirci kölem"', 'Juan-juan kağanı, Bumin\'in bir isteğine "Sen benim demirci kölemsin" diye karşılık verdi. Göktürklerin Juan-juanlar için demircilik yaptığı söylenir; sözün gerçek bir kölelik mi yoksa bağımlılık mı anlattığı tartışmalıdır.', F1),
  b('Aşina soyu', 'Göktürk hükümdarları Aşina soyundandı. Bu soy kayıtlarda ilk kez 439 yılında geçer.', GT),
  b('"Kök" ne demek?', 'Kök Türk adındaki "kök" kelimesi tek bir yerde geçtiği için anlamı tartışmalıdır: "büyük" ya da "mavi" önerilir. "Göktürk" biçimi, kelimenin bugünkü Türkçede "gök" diye okunmasından gelir.', GT),
  b('Kül Tigin\'in ölümü', 'Kül Tigin 27 Şubat 731\'de ansızın öldü. Cenaze töreni aynı yılın 1 Kasım\'ında yapıldı; yazıtı bir yıl sonra, 732\'de dikildi.', KT, O),
  b('Batının yabgusu', 'Bumin\'in kardeşi İstemi, kağanlığın batı kanadını "yabgu" unvanıyla yönetti. Pers ve Bizans imparatorluklarıyla diplomatik ilişki kurdu.', IS),
  b('Akhunlara karşı ittifak', '557\'de İstemi, Sasani hükümdarı I. Hüsrev ile ittifak kurdu ve Akhunları (Eftalitleri) yendi. Bu savaş, Aşina soyunun İpek Yolu üzerindeki gücünü artırdı.', F1),
  b('İstanbul\'a giden elçiler', 'İstemi\'nin gönderdiği, Soğdlu Maniah\'ın öncülük ettiği Göktürk elçileri 568\'de Konstantinopolis\'e vardı. İmparator II. Justinus\'a ipek sundular ve Sasanilere karşı ittifak önerdiler.', IS),
  b('Tengri', 'Tengri, Göktürklerin ulusal tanrısıydı. Kağanlar genellikle Tengri\'nin oğulları ve onun yeryüzündeki temsilcileri sayılırdı.', TE),
  b('Çince adları', 'Çin kaynakları Türklere Tūjué der. Rivayete göre bu ad "savaş miğferi" anlamındadır, çünkü yaşadıkları Altay Dağları bir miğfere benzer.', GT),
  b('Çin\'e bağlı yıllar', 'Tang hanedanı 630\'da Doğu Göktürk kağanını esir aldı. Doğu Göktürkleri bundan sonra Çin\'e bağlı kaldı; bu dönem 682\'ye kadar sürdü.', F2),
  b('İlteriş Kağan', 'Kutluk 680\'de İlteriş Kağan adını aldı. Önderliğinde Göktürkler bağımsızlığını yeniden kazandı ve İkinci Göktürk Kağanlığı 682\'de kuruldu.', F2),
  b('Bilge Tonyukuk', 'Tonyukuk 679\'da Tang hanedanından kaçtı ve 681\'de İlteriş Kağan\'a katıldı. Dört Türk kağanına danışmanlık yaptı.', TO, O),
  b('Kendi yazıtını diktiren bilge', 'Orhun anıtları, adına dikildikleri kişiler öldükten sonra yapıldı. Tonyukuk ise yazıtını 716 dolayında kendisi diktirdi.', TI, O),
  b('Tonyukuk Yazıtı', 'Tonyukuk Yazıtı, Ulan Batur yakınlarındaki Nalayh\'tadır ve iki taştan oluşur: birinde 35, ötekinde 27 satır vardır. Orhun Yazıtları\'ndan yaklaşık 360 km uzaktadır.', TI, O),
  b('Bilge Kağan tahta çıkıyor', 'Kül Tigin ve Tonyukuk, İnel Kağan\'a karşı darbe yapıp Bilge\'yi tahta çıkardı. Bilge Kağan 716\'dan 734\'e kadar hüküm sürdü.', BQ, O),
  b('İki dilli anıtlar', 'Kül Tigin ve Bilge Kağan anıtları iki dillidir: Göktürkçe metnin yanında Çince metin de vardır.', OI, O),
  b('Taş kaplumbağalar', 'Orhun anıtları, oyulmuş taş kaplumbağaların üzerine dikilmiş taş levhalardır ve dört yüzlerinde de yazı vardır. Kül Tigin taşı yaklaşık 3,3 metre yüksekliğindedir.', OI, O),
  b('Ötüken', 'Ötüken; Birinci ve İkinci Göktürk kağanlıklarının ve Uygur Kağanlığı\'nın merkeziydi. Bugünkü Moğolistan\'dadır, ama sınırları hiçbir zaman tam belirlenemedi.', OU),
  b('Kül Tigin\'in taş başı', 'Kül Tigin\'in taştan başı, 1957–58\'de Çek arkeolog Lumír Jisl\'in kazısında bulundu. Baş, kuzgunu simgeleyen bir kuş figürü taşır.', KT, O),
  b('Kül mü, Köl mü?', 'Adın okunuşu tartışmalıdır: Bazin ve Hamilton "Köl" okumayı önerdi. Çin kaynaklarına dayanan görüş ise "Kül" okur.', KT),
  b('Yazı nereden geldi?', 'Thomsen\'den bu yana birçok bilim insanı Göktürk yazısını Arami alfabesinden, Pehlevi ve Soğd yazıları aracılığıyla türetir. Damgalardan doğduğu görüşü ise doğrulanamadığı için yaygın olarak reddedilir.', OT, A),
  b('Sağdan sola', 'Göktürk yazısında kelimeler genellikle sağdan sola yazılır ve iki nokta (⁚) ile birbirinden ayrılır.', OT, A),
  b('Çin kaynakları çelişiyor', '6. yüzyılda Türklerin yazısı var mıydı? Zhou Kitabı vardı der; Sui Kitabı ve Kuzey Hanedanlar Tarihi yoktu der. Çağdaş Çin kaynakları bu konuda birbirini tutmaz.', OT, A),
  b('Yenisey yazıtları', 'Sibirya\'da, Hakasya, Tuva ve Altay\'da bulunan Yenisey yazıtları 8.–10. yüzyıllara tarihlenir; kesin tarihleri tartışmalıdır. 2013\'e kadar 225 yazıt bulundu; çoğu 5–10 satırlık mezar taşıdır.', YI),
  b('Irk Bitig', 'Irk Bitig, Göktürk harfleriyle yazılmış 9. yüzyıldan kalma bir fal kitabıdır. Yazıtlardan farklı olarak taşa kazınmamış, el yazması bir kitaptır.', OT, A),
  b('En eski Türkçe metinler', 'Orhun Yazıtları ile Tonyukuk Yazıtı, Eski Türkçenin günümüze ulaşan en eski yazılı belgeleri sayılır.', OI, O),
  b('Göktürk harfleri Unicode\'da', 'Göktürk harfleri Ekim 2009\'da Unicode 5.2 ile standarda eklendi (U+10C00–10C4F). Bu sitedeki Göktürk harfleri de bu kod noktalarıyla yazılır.', OT, A),
];

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// yerel takvim günü: aynı gün aynı bilgi, ertesi gün sıradaki (yıl değişiminde de)
export const gununBilgisi = t => BILGILER[Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000) % BILGILER.length];

export function bilgiHtml(b, tarihEtiketi = '') {
  const kaynak = b.kaynakUrl ? `<a href="${esc(b.kaynakUrl)}" rel="noopener">${esc(b.kaynak)}</a>` : esc(b.kaynak);
  return `<div class="etiket"><span>Günün bilgisi</span><span>${esc(tarihEtiketi)}</span></div>
<h2>${esc(b.baslik)}</h2>
<p>${esc(b.metin)}</p>
<p class="kaynak">Kaynak: ${kaynak}</p>
<p class="daha">${b.sayfa ? `<a href="/${esc(b.sayfa)}/">Devamı →</a> ` : ''}<a href="/gokturk-bilgileri/">Bütün bilgiler</a></p>`;
}
