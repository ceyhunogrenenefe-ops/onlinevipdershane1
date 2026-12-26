/**
 * Sık Sorulan Sorular: sss.html içindeki soru-cevaplar ve FAQPage verisi tek listeden yazılır.
 *   npm run sss:build
 * Ücretler assets/products.js'ten gelir; ücret ya da cevap değişince bu komut yeniden çalıştırılır.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const KOK = path.join(__dirname, '..');
const FILE = path.join(KOK, 'sss.html');

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(KOK, 'assets/products.js'), 'utf8'), ctx);
const P = ctx.window.VIP_PRODUCTS;
const tl = (n) => `${Math.round(n).toLocaleString('tr-TR')}\u00a0₺`;
const ay = (id) => tl(P[id].price / P[id].educationMonths);
const a = (u, t) => `<a href="${u}">${t}</a>`;

const BOLUMLER = [
  ['genel', 'Genel', [
    ['Online VIP Dershane nedir?', `Online VIP Dershane, 2. sınıftan YKS’ye kadar öğrencilere en fazla 10 kişilik sınıflarda canlı ders ve haftalık birebir koçluk veren bir online dershanedir. Ayrıntısı ${a('/hakkimizda.html', 'Hakkımızda')} sayfasında.`],
    ['Hangi sınıflar için program var?', `2. sınıftan 12. sınıfa kadar bütün sınıflar ve mezunlar için program var. 8. sınıflar ${a('/programlar/lgs.html', 'LGS')}, 12. sınıflar ve mezunlar ${a('/programlar/yks.html', 'YKS')} programına katılır. Hepsi ${a('/programlar/index.html', 'Programlar')} sayfasında.`],
    ['Sınıflar kaç kişilik?', 'Grup derslerinde en fazla 10 öğrenci olur. Özel dersler birebirdir.'],
    ['Dersler canlı mı, kayıttan mı?', 'Dersler canlıdır; öğrenci derste öğretmene soru sorabilir. Dersler ayrıca kaydedilir.'],
    ['Dersler hangi gün ve saatlerde?', `Grup derslerinin çoğu hafta içi akşam saatlerinde ve cumartesi günü yapılır. Gün ve saatler gruba göre değişir; örnek haftalık programlar ${a('/programlar/ortaokul.html', 'ortaokul')}, ${a('/programlar/lgs.html', 'LGS')}, ${a('/programlar/lise.html', 'lise')} ve ${a('/programlar/yks.html', 'YKS')} sayfalarında.`],
    ['Başka şehirden katılabilir miyiz?', 'Evet. Dersler internet üzerinden yapılır, öğrenciler Türkiye’nin her yerinden evden bağlanır.'],
  ]],
  ['ucret', 'Ücret ve ödeme', [
    ['Aylık ücretler ne kadar?', `2. sınıf ${ay('sinif2')}, 3-4. sınıf ${ay('ilkokul')}, 5-6-7. sınıf ${ay('ortaokul')}, 8. sınıf (LGS) ${ay('lgs')}, 9-10-11. sınıf ${ay('lise')}, 12. sınıf ve mezun (YKS) ${ay('yks')}. Bunlar aylık ücretlerdir. Ders başına maliyet hesabı ${a('/online-dershane-fiyatlari.html', 'ücret rehberinde')}.`],
    ['Dönem ortasında kayıt olursak ne öderiz?', 'Yalnızca kalan ayların ücretini ödersiniz. Dönem eylülde başlar, haziran sonunda biter.'],
    ['Yalnız bir ders alabilir miyiz?', `Evet. ${a('/programlar/brans-dersleri.html', 'Branş derslerinde')} yalnız ihtiyacınız olan dersi seçersiniz: 1 branş aylık ${ay('brans1')}, 2 branş ${ay('brans2')}, 3 branş ${ay('brans3')}.`],
    ['Özel ders ücreti ne kadar?', `Ders ücreti öğretmene göre değişir ve ${a('/ozel-ders.html', 'öğretmenin profilinde')} yazar. 3, 5 ve 10 derslik paketlerde ders başına ücret düşer; ayrıntısı ${a('/premium-paketler.html', 'özel ders paketleri')} sayfasında.`],
    ['Nasıl ödeme yapılır, taksit var mı?', 'Kredi kartıyla, güvenli ödeme sayfasından ödenir. Visa, Mastercard ve Troy geçerlidir. Taksit seçenekleri kartınızın bankasına göre değişir.'],
  ]],
  ['kayit', 'Deneme, kayıt ve iade', [
    ['Kayıt olmadan deneyebilir miyiz?', `Evet. 3 günlük ücretsiz deneme var, kredi kartı istenmez. ${a('/kayit.html', 'Kayıt formunu')} doldurmanız ya da WhatsApp’tan yazmanız yeterli. Kararsızsanız ${a('/online-dershane-mi-yuz-yuze-mi.html', 'online ve yüz yüze karşılaştırmasına')} bakın.`],
    ['Nasıl kayıt oluruz?', `${a('/kayit.html', 'Kayıt formuna')} ad, telefon, sınıf ve program yazmanız yeterli. Ekibimiz sizi arar.`],
    ['Hangi programın uygun olduğunu nasıl anlarız?', `${a('/ucretsiz-ogrenci-analizi.html', 'Ücretsiz öğrenci analizi')} yaklaşık 3 dakika sürer ve bir ön değerlendirme verir. İsterseniz eğitim danışmanımızla da görüşebilirsiniz.`],
    ['Vazgeçersek ücret iadesi var mı?', `Program başlamadan önce iptal ederseniz ödemenin tamamı iade edilir. İlk haftada kullanılan ders sayısına göre kesinti yapılır. İlk haftadan sonra kalan süre üzerinden %20 idari kesintiyle iade yapılır. Programın yarısından sonra iade yapılmaz. Tüm koşullar ${a('/iade.html', 'İade ve İptal Politikası')} sayfasında; 6502 sayılı Kanun’daki tüketici hakları saklıdır.`],
    ['İptal veya iade talebini nereye iletiriz?', `Talebinizi ${a('mailto:info@onlinevipdershane.com', 'info@onlinevipdershane.com')} adresine ya da ${a('tel:08503034014', '0850 303 40 14')} numarasına iletebilirsiniz. İade, ödemenin yapıldığı yöntemle yapılır.`],
  ]],
  ['takip', 'Dersler ve takip', [
    ['Derse katılamayan öğrenci ne yapar?', 'Dersler kaydedilir, öğrenci kaçırdığı dersi sonradan izler.'],
    ['Ders dışında soru sorabilir mi?', 'Evet. LGS, lise ve YKS programlarında soru çözüm desteği var; öğrenci takıldığı soruyu ders dışında da sorabilir.'],
    ['Haftalık koçlukta ne yapılıyor?', `Öğrenci her hafta koçuyla birebir görüşür. Görüşmede çalışma planı, ödevler ve deneme sonuçları ele alınır. Koçluğu ayrı almak isteyenler için ${a('/programlar/kocluk.html', 'Premium Eğitim Koçluğu')} var.`],
    ['Veli gelişimi nasıl takip eder?', 'Veliler öğrencinin gelişimi hakkında düzenli bilgilendirilir. Sorularınız için koçumuza ve ekibimize ulaşabilirsiniz.'],
    ['Deneme sınavı yapılıyor mu?', 'Evet. LGS, lise ve YKS programlarında haftalık deneme sınavı ve sonuç analizi var.'],
  ]],
  ['ogretmen', 'Öğretmenler ve özel ders', [
    ['Dersleri kim veriyor?', `Dersleri kendi öğretmen kadromuz verir. Öğretmenlerin branş ve deneyimlerini ${a('/kadromuz.html', 'Kadromuz')} sayfasında okuyabilirsiniz.`],
    ['Özel derste öğretmeni kendimiz seçebilir miyiz?', `Evet. ${a('/ozel-ders.html', 'Öğretmen listesinden')} branşa ve sınıfa göre seçim yapabilirsiniz.`],
    ['Özel ders almadan önce öğretmenle tanışabilir miyiz?', 'Evet. Ücretsiz tanışma dersinde öğrencinin seviyesine ve öğretmenle uyumuna bakılır. Zorunlu değildir ama öneririz.'],
  ]],
  ['yazili', 'Yazılılar ve denemeler', [
    ['Yazılılara hazırlık için ne var?', `${a('/programlar/yazili.html', 'Yazılıya Hazırlık Kampı')} 5–11. sınıflar içindir. Bir yazılı dönemi 27 ders saatidir ve ${tl(P.yazili.price)}’dir.`],
    ['Yazılı sorularını ücretsiz indirebilir miyiz?', `Evet. 5–11. sınıflar için cevap anahtarlı yazılı soruları ${a('/yazili-sorulari', 'Yazılı Soruları')} sayfasında ücretsiz.`],
    ['Deneme Kulübü nedir?', `${a('/deneme-kulubu', 'Deneme Kulübü')}, 3. sınıftan YKS’ye kadar canlı gözetimli deneme programıdır. Kitapçıklar adresinize gönderilir, her denemeden sonra analiz karnesi hazırlanır.`],
    ['Dershaneye kayıtlı olmayan Deneme Kulübü’ne katılabilir mi?', 'Evet. Diğer programlarımıza kayıtlı olmadan da katılabilirsiniz.'],
  ]],
  ['iletisim', 'İletişim', [
    ['Size nasıl ulaşırız?', `Telefon: ${a('tel:08503034014', '0850 303 40 14')} (Pazartesi–Cumartesi, 09.00–20.00). WhatsApp: <a href="https://wa.me/905061877494?text=Merhaba%2C%20bir%20sorum%20var." target="_blank" rel="noopener">0506 187 74 94</a>. E\u2011posta: ${a('mailto:info@onlinevipdershane.com', 'info@onlinevipdershane.com')}.`],
  ]],
];

const duz = (h) => h.replace(/<[^>]+>/g, '');
const SORULAR = BOLUMLER.flatMap(([, , s]) => s);

function build(html) {
  const s = html.replace(/\r\n/g, '\n');
  const nav = `<p class="sss-nav">${BOLUMLER.map(([id, ad]) => a(`#${id}`, ad)).join('\n')}</p>`;
  const govde = BOLUMLER.map(([id, ad, liste]) => `<h2 id="${id}">${ad}</h2>\n${liste.map(([q, c]) => `<h3>${q}</h3>\n<p>${c}</p>`).join('\n')}`).join('\n');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': 'https://onlinevipdershane.com/sss.html#sss',
    url: 'https://onlinevipdershane.com/sss.html',
    inLanguage: 'tr-TR',
    mainEntity: SORULAR.map(([q, c]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: duz(c) } })),
  };
  return s
    .replace(/<!--sss-->[\s\S]*?<!--\/sss-->/, () => `<!--sss-->\n${nav}\n${govde}\n<!--/sss-->`)
    .replace(/(<script type="application\/ld\+json" id="sss-ld">)[\s\S]*?(<\/script>)/, (_, x, y) => x + JSON.stringify(ld) + y);
}

module.exports = { build, FILE, SORULAR, duz };

if (require.main === module) {
  const eski = fs.readFileSync(FILE, 'utf8');
  const yeni = build(eski);
  fs.writeFileSync(FILE, eski.includes('\r\n') ? yeni.replace(/\n/g, '\r\n') : yeni);
  console.log(`sss.html: ${SORULAR.length} soru yazıldı`);
}
