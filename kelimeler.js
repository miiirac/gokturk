// Hazır metinler: rastgele örnekler, harf ayrıntısındaki örnek kelimeler, aynı yazılan kelimeler. DOM'a dokunmaz.
import { toGokturk } from './ceviri.js';

// ilki sayfanın açılıştaki metni (build.mjs)
export const ORNEKLER = {
  tr: ['Ey Türk gençliği', 'Ne mutlu Türküm diyene', 'Damlaya damlaya göl olur', 'Ağaç yaşken eğilir', 'Birlikten kuvvet doğar',
    'Dost kara günde belli olur', 'İşleyen demir ışıldar', 'Sakla samanı, gelir zamanı', 'Güneş balçıkla sıvanmaz',
    'Üzüm üzüme baka baka kararır', 'Bir elin nesi var, iki elin sesi var', 'Mustafa Kemal', 'Elif', 'Yağmur', 'Alparslan', 'Gökçe', 'Umut'],
  en: ['Hello world', 'Emily', 'Charlotte', 'William', 'Time will tell', 'Home sweet home', 'Alexander', 'Still water runs deep', 'Sophia'],
};

export const KELIMELER = `
  acı açı altı aldı ana ata at et ay ayı baba bal balık bar var bay vay bir bilge bol bul boz buz boran buran bulut börü bölük can çan cam çam Cem cay çay
  cin çin dağ dal deniz demir deri dil dolu dost dön dün döş düş ev el er eş ezgi fil pil genç gece gemi gök göl gül göz güz gör gür gün güneş güç
  hal kal han kan har kar hala kala halk kalk hasım kasım hat kat hava kaba hayır kayır haz kaz hız kız hoş koş kuş hol kol kul hor kor kur hem kem Hale kale
  iki il inci iz ışık ırmak kağan kapı kara kart kaya kendi kenti kılıç kılınç kırk kır koca koru kuru kök köy kum kuzu kör kür maç meç mama meme
  nar ne nine nur on un ok ordu orman ot ut oy uy oyma uyma ön ün öç üç öz söz süz Ozan uzan pas para saç sarı sel ses sınıf sır siz sol solu sulu su Suna sona
  taş tan tat ten toprak tok toz tuz Koray Kuray Türk tuğ tüy uç ulu ulus umut us uzun üst yağmur yay yaz yel yer yıl yıldız yol yurt yüz zaman zeytin
  altın yeltek bengi yeni yengeç bin binici inanç kazanç sevinç güvenç ant kent dört kurt mart ilk halı ülkü aba ebe oba
`.trim().split(/\s+/);

// aynı Göktürk yazımını paylaşan kelimeler: [yazım, kelimeler]
export function ayniYazilanlar(kelimeler = KELIMELER) {
  const m = new Map();
  for (const k of new Set(kelimeler)) {
    const g = toGokturk(k);
    m.set(g, [...(m.get(g) ?? []), k]);
  }
  return [...m].filter(([, k]) => k.length > 1);
}

export const harfOrnekleri = (harf, adet = 4) => KELIMELER.filter(k => toGokturk(k).includes(harf)).slice(0, adet);
