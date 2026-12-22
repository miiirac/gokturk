// Yan sütundaki kutuya bugünün bilgisini koyar; build ilk bilgiyi yazdığı için JavaScript'siz de dolu kalır.
import { gununBilgisi, bilgiHtml } from '/bilgiler.js';

const bugun = new Date();
document.getElementById('gunun-bilgisi').innerHTML = bilgiHtml(gununBilgisi(bugun), bugun.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }));
