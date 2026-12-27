/**
 * Ders ders özel ders sayfaları: fizik, kimya, biyoloji, fen, Türkçe, edebiyat, İngilizce, tarih–coğrafya–sosyal.
 *   npm run ozelders:build                 → sayfaları yazar (ağ kullanmaz)
 *   npm run ozelders:build -- --ogretmen   → önce öğretmen listesini canlı siteden yeniler
 * Panelde bir profil açılınca, kapanınca ya da ücreti değişince ikinci komutu çalıştırın; kapanan profilin sayfası 404 verir.
 * Kalıp online-matematik-ozel-ders.html'dir. Ücretler assets/products.js'ten, yazılı setleri build-yazili-sorulari.js'ten gelir.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const yazili = require('./build-yazili-sorulari.js');

const KOK = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com/';
const KALIP = 'online-matematik-ozel-ders';
const VERI = path.join(__dirname, 'ozel-ders-ogretmenler.json');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');

const ctx = { window: {} };
vm.runInNewContext(oku('assets/products.js'), ctx);
const U = ctx.window.VIP_PRODUCTS;
const tl = (n) => `${Math.round(n).toLocaleString('tr-TR')}\u00a0₺`;
const a = (u, t) => `<a href="${u}">${t}</a>`;
const TEK = tl(U['ders-1'].price);
const ON = tl(U['ders-10'].price / 10);

const YKS_KILAVUZ = a('https://dokuman.osym.gov.tr/pdfdokuman/2026/YKS/basvuru_kilavuz06022026.pdf', 'ÖSYM 2026-YKS kılavuzu');
const LGS_KILAVUZ = a('https://www.meb.gov.tr/meb_iys_dosyalar/2026_04/03170012_LGS_Basvuru_ve_Uygulama_Kilavuzu_2026_.pdf', 'MEB 2026 LGS kılavuzu');
const YKS_NOT = `Sayılar 2026 sınavına aittir (${YKS_KILAVUZ}). 2027 kılavuzu çıkınca kontrol edin.`;
const LGS_NOT = `Sayılar 2026 sınavına aittir (${LGS_KILAVUZ}). 2027 kılavuzu çıkınca kontrol edin.`;

const BRANS = (ad) => `Birebir yerine küçük grup isterseniz ${a('/programlar/brans-dersleri.html', 'branş dersleri')} var: ${ad} için aylık ${tl(U.brans1.price / U.brans1.educationMonths)}.`;

const TANISMA = ['Önce öğretmeni tanıyabilir miyiz?', 'Evet. Ücretsiz tanışma dersinde seviyeye ve öğretmenle uyuma bakılır.'];
const KAYIT = ['Dersler kaydediliyor mu?', 'Evet. Öğrenci anlamadığı yeri kayıttan yeniden izleyebilir.'];

const DERSLER = [
  {
    ad: 'Fizik', dosya: 'online-fizik-ozel-ders', brans: ['Fizik'], yazili: ['Fizik'], kim: 'Fizik öğretmenlerimiz',
    aciklama: `TYT, AYT ve okul için birebir online fizik dersi. Öğretmenler, çalıştıkları sınıflar ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `TYT, AYT ve okul yazılıları için birebir canlı fizik dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner. Bazı öğretmenlerin ücreti farklıdır, aşağıdaki tabloda yazar.`,
    bolumler: [
      ['Formülü biliyor ama soruyu çözemiyor', [
        'Fizikte sık rastlanan bir durumdur. Eksik olan formül değil, sorudaki olayı şekle dökmek olabilir: cisme hangi kuvvetler etki ediyor, hız hangi aralıkta değişiyor, akım hangi koldan geçiyor?',
        'Birebir derste öğrenci çizimi kendisi yapar. Öğretmen nerede yanlış yola saptığını o anda görür. Aynı hata üç soruda çıkıyorsa konuya geri dönülür, çıkmıyorsa ilerlenir.',
        `Çizimle anlatımın nasıl olduğuna örnek: ${a('https://youtu.be/fcevvi0FyNM', '11. sınıf çembersel hareket videomuz')}.`]],
      ['TYT ve AYT’de kaç fizik sorusu var?', [
        { tablo: [['Sınav', 'Fizik sorusu', 'Bulunduğu test'], ['TYT', '7', 'Fen Bilimleri (20 soru)'], ['AYT', '14', 'Fen Bilimleri (40 soru)']] },
        `Fizik, AYT fen testinde en çok sorusu olan derstir. ${YKS_NOT}`]],
    ],
    grup: BRANS('fizik'),
    sss: [
      ['9. sınıf öğrencisi için fizik özel dersi gerekir mi?', 'Yazılı notu iyiyse gerekmez. Vektör ve kuvvet konularında zorlanıyorsa birkaç dersle kapatmak daha kolaydır, çünkü 10 ve 11. sınıf konuları bunların üstüne kurulur.'],
      ['Matematiği zayıf olan öğrenci fizikte ilerler mi?', 'İlerler ama denklem çözme ve grafik okuma eksiği önce fark edilmelidir. Öğretmen ilk derslerde buna da bakar.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'Kimya', dosya: 'online-kimya-ozel-ders', brans: ['Kimya'], yazili: ['Kimya'], kim: 'Kimya öğretmenlerimiz',
    aciklama: `9–12. sınıf, TYT ve AYT için birebir online kimya dersi. Öğretmenler, soru sayıları ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Lise öğrencileri ile TYT ve AYT’ye hazırlananlar için birebir canlı kimya dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Kimyada konular birbirinin üstüne kurulur', [
        'Mol kavramı oturmadan tepkime hesabı, tepkime hesabı oturmadan gazlar ve çözeltiler yürümez. 11. sınıfta notu düşen öğrencinin eksiği bu yüzden 10. sınıfta olabilir.',
        'Özel derste ilk iş zincirin koptuğu yeri bulmaktır. Öğretmen birkaç kısa soruyla geriye doğru gider ve dersi oradan başlatır. Sınıfın o hafta hangi konuda olduğu ikinci sıradadır.']],
      ['Sınavda kimya', [
        { tablo: [['Sınav', 'Kimya sorusu', 'Bulunduğu test'], ['TYT', '7', 'Fen Bilimleri (20 soru)'], ['AYT', '13', 'Fen Bilimleri (40 soru)']] },
        YKS_NOT]],
    ],
    grup: BRANS('kimya'),
    sss: [
      ['Yazılıya bir hafta kaldı, ders almak işe yarar mı?', 'Konu listesi belliyse yarar. Öğretmene yazılı konularını gönderin; dersler o konulardaki eksiklere ayrılır. Bütün dönemi bir haftada toparlamak ise gerçekçi değildir.'],
      ['Kimyaya sıfırdan başlayabilir miyim?', 'Evet. Mezun ya da 12. sınıf olmanız fark etmez; atom ve periyodik sistemden başlanır, tempo sınava kalan süreye göre ayarlanır.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'Biyoloji', dosya: 'online-biyoloji-ozel-ders', brans: ['Biyoloji'], yazili: ['Biyoloji'], kim: 'Biyoloji öğretmenlerimiz',
    aciklama: `Lise, TYT ve AYT için birebir online biyoloji dersi. Öğretmenler, soru sayıları ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Lise yazılıları, TYT ve AYT için birebir canlı biyoloji dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Okuyor, anlıyor, sonra unutuyor', [
        'Biyolojide terim çoktur ve konular birbirine benzer: mitoz ile mayoz, fotosentez ile solunum, hormon ile sinir. Konuyu bir kez dinlemek anladım duygusu verir, bir hafta sonra ayrıntılar karışır.',
        'Bu yüzden derste yalnız öğretmen anlatmaz. Öğrenci süreci kendi cümleleriyle ve kendi çizimiyle baştan anlatır; karıştırdığı yer orada ortaya çıkar. Sonraki ders kısa bir tekrarla açılır.']],
      ['TYT ve AYT’de biyoloji', [
        { tablo: [['Sınav', 'Biyoloji sorusu', 'Bulunduğu test'], ['TYT', '6', 'Fen Bilimleri (20 soru)'], ['AYT', '13', 'Fen Bilimleri (40 soru)']] },
        YKS_NOT]],
    ],
    grup: BRANS('biyoloji'),
    sss: [
      ['Biyoloji ezber dersi mi?', 'Terimleri bilmek gerekir ama yetmez. Sorularda grafik, tablo ve deney düzeneği yorumlatılır. Derste bu soru türlerine ayrıca çalışılır.'],
      ['Yalnız bir ünite için ders alabilir miyiz?', 'Evet. Tek ders de alabilirsiniz, 3 veya 5 derslik paket de. Hangi üniteden kaç ders gerektiğini öğretmenle konuşursunuz.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'Fen Bilimleri', dosya: 'online-fen-bilimleri-ozel-ders', brans: ['Fen Bilimleri'], ek: { 'muzaffer-ayaydin': '3, 4 ve 5. sınıf' }, yazili: ['Fen Bilimleri'], kim: 'Fen bilimleri öğretmenlerimiz',
    baslik: 'Online Fen Bilimleri Özel Ders Fiyatları | Online VIP Dershane',
    aciklama: `Ortaokul ve LGS için birebir online fen bilimleri dersi. Öğretmenler, yazılı soruları ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Ortaokul öğrencileri ve LGS’ye hazırlananlar için birebir canlı fen bilimleri dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Yeni nesil fen soruları neden zor geliyor?', [
        'LGS’deki fen sorularında uzun bir metin, bir deney düzeneği ya da bir grafik verilir. Konuyu bilen çocuk bile neyin sorulduğunu bulamadığı için yanlış yapabilir.',
        'Birebir derste soru önce parçalanır: deneyde ne değiştirilmiş, ne aynı bırakılmış, ne ölçülmüş? Öğrenci bunu sesli söylemeye alışınca benzer sorularda kendi başına da ayırır.']],
      ['LGS’de fen bilimleri', [
        { tablo: [['Bilgi', '2026 LGS'], ['Fen bilimleri sorusu', '20'], ['Oturum', 'İkinci oturum, matematikle birlikte'], ['Oturum süresi', '40 soru için 80 dakika'], ['Ağırlık katsayısı', '4 (Türkçe ve matematikle aynı)'], ['Yanlış cevabın etkisi', '3 yanlış 1 doğruyu götürür']] },
        LGS_NOT]],
    ],
    grup: BRANS('fen bilimleri'),
    sss: [
      ['Lise öğrencisi fen dersi alabilir mi?', `Lisede fen; ${a('/online-fizik-ozel-ders.html', 'fizik')}, ${a('/online-kimya-ozel-ders.html', 'kimya')} ve ${a('/online-biyoloji-ozel-ders.html', 'biyoloji')} olarak ayrılır. Her birinin öğretmeni ayrıdır.`],
      ['Okul yazılısı ile LGS birlikte çalışılır mı?', 'Evet. Yazılı haftasında açık uçlu sorulara, diğer haftalarda test sorularına ağırlık verilebilir. Yazılı tarihlerini öğretmene baştan söyleyin.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'Türkçe', dosya: 'online-turkce-ozel-ders', brans: ['Türkçe', 'Türkçe / Edebiyat'], yazili: ['Türkçe'], kim: 'Türkçe öğretmenlerimiz',
    aciklama: `Paragraf, dil bilgisi, LGS ve TYT için birebir online Türkçe dersi. Öğretmenler ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Paragraf, dil bilgisi ve yazılı hazırlığı için birebir canlı Türkçe dersi. İlkokuldan TYT’ye kadar her düzeyde öğretmenimiz var. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Paragrafta süre yetmiyorsa', [
        'Çok soru çözmek tek başına yetmeyebilir. Önce sürenin nereye gittiğine bakılır: öğrenci metni iki kez mi okuyor, iki şık arasında mı kalıyor, yoksa bilmediği sözcüklere mi takılıyor? Üçünün çözümü ayrıdır.',
        'Derste öğrenci paragrafı sesli çözer ve bir şıkkı neden elediğini söyler. Bu, test sonucunun göstermediği bilgidir.']],
      ['LGS ve TYT’de Türkçe', [
        { tablo: [['Sınav', 'Türkçe sorusu', 'Ayrıntı'], ['LGS', '20', 'Birinci oturum: 50 soru, 75 dakika. Ağırlık katsayısı 4'], ['TYT', '40', 'TYT’de matematikle birlikte en çok sorusu olan test']] },
        `Sayılar 2026 sınavlarına aittir (${LGS_KILAVUZ}, ${YKS_KILAVUZ}). 2027 kılavuzları çıkınca kontrol edin.`]],
    ],
    grup: BRANS('Türkçe'),
    sss: [
      ['İlkokul öğrencisi için Türkçe dersi var mı?', 'Evet. Tabloda ilkokul yazan öğretmenler okuma, anlama ve yazma üzerine çalışır.'],
      ['Lise edebiyatı için hangi sayfaya bakmalıyım?', `Lise dersi ve AYT için ${a('/online-edebiyat-ozel-ders.html', 'edebiyat özel ders')} sayfasına bakın.`],
      TANISMA, KAYIT],
  },
  {
    ad: 'Edebiyat', dosya: 'online-edebiyat-ozel-ders', brans: ['Türkçe / Edebiyat'], sinav: /TYT|9–12/, yazili: ['Edebiyat'], kim: 'Edebiyat öğretmenlerimiz', haric: ['buket-kaboglu-2'],
    aciklama: `9–12. sınıf ve AYT için birebir online edebiyat dersi. Öğretmenler, soru sayıları ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Lise yazılıları ve AYT için birebir canlı Türk dili ve edebiyatı dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Yazar ve eser listesi ezberlemek yeter mi?', [
        'Liste akılda kalmaz, çünkü isimler birbirine bağlanmamıştır. Dönemin özelliği bilinince yazar da eser de yerini bulur: Servetifünun romanı neden öyle yazılmıştı, Millî Edebiyat neye karşı çıktı?',
        'Derste dönemler sırayla değil, karşılaştırılarak işlenir. Öğrenci verilen bir metnin hangi döneme ait olabileceğini gerekçesiyle söylemeye çalışır.']],
      ['Lise yazılılarında metin çözümleme', [
        'Yazılılarda öğrenciden bir şiiri ya da hikâyeyi okuyup yorumunu yazması istenir. Bilgi doğru olsa da cevap eksik yazılınca puan gider. Birebir derste cevap birlikte yazılır, eksik kalan gerekçe gösterilir.']],
      ['AYT’de edebiyat', [
        { tablo: [['Test', 'Edebiyat sorusu', 'Testteki diğer dersler'], ['Türk Dili ve Edebiyatı–Sosyal Bilimler-1', '24', 'Tarih-1 (10), Coğrafya-1 (6)']] },
        `Bu testi eşit ağırlık ve sözel adayları çözer. ${YKS_NOT}`]],
    ],
    grup: BRANS('Türkçe'),
    sss: [
      ['Sayısal öğrencisi edebiyat dersi almalı mı?', `Sınav için gerekmez; sayısal puanında edebiyat testi yoktur. Okul notu için birkaç ders alınabilir. TYT Türkçe için ${a('/online-turkce-ozel-ders.html', 'Türkçe özel ders')} sayfasına bakın.`],
      ['Aynı öğretmenle hem TYT Türkçe hem AYT edebiyat çalışılır mı?', 'Evet. Tablodaki öğretmenler iki dersi de verir. Haftalık saatleri aranızda bölebilirsiniz.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'İngilizce', dosya: 'online-ingilizce-ozel-ders', brans: ['İngilizce'], yazili: ['İngilizce'], kim: 'İngilizce öğretmenlerimiz',
    aciklama: `İlkokuldan LGS ve YDT’ye birebir online İngilizce dersi. Öğretmenler, sınıflar ve ücretler. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Okul dersi, LGS ve YDT için birebir canlı İngilizce dersi. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    bolumler: [
      ['Önce hedefi netleştirin', [
        'İngilizce dersi isteyenlerin ihtiyacı aynı değildir. Yazılıdan düşük alan 6. sınıf öğrencisi, LGS’de on soruyu tam yapmak isteyen 8. sınıf öğrencisi ve dil bölümü hedefleyen lise öğrencisi farklı derslere girmelidir.',
        { tablo: [['Hedef', 'Derste ağırlık'], ['Okul yazılısı', 'Ünite sözcükleri, okuma ve kısa yazma'], ['LGS', 'Diyalog tamamlama, metin ve görsel yorumlama'], ['YDT', 'Sözcük, dil bilgisi, çeviri ve uzun metin'], ['Konuşma', 'Dersin çoğunda öğrencinin konuşması']] }]],
      ['LGS ve YDT’de kaç soru var?', [
        `2026 LGS’de yabancı dil testi 10 soruydu ve birinci oturumda çözüldü; ağırlık katsayısı 1’di (${LGS_KILAVUZ}). 2026 YDT’de ise 80 soru vardı (${YKS_KILAVUZ}). TYT ve AYT’de İngilizce sorusu yoktur. 2027 kılavuzları çıkınca sayıları kontrol edin.`]],
    ],
    grup: BRANS('İngilizce'),
    sss: [
      ['Çocuğum derste hiç konuşmuyor, birebir ders fark eder mi?', 'Birebir derste sıra beklemez, sınıf önünde hata yapma kaygısı da olmaz. Çekingen öğrenci için ilk hedef kısa ve doğru cümle kurmaktır.'],
      ['Haftada kaç ders gerekir?', 'Hedefe göre değişir. Sözcükler arada unutulmasın diye dersleri aynı güne toplamak yerine haftaya yaymak daha rahattır. Sayıyı tanışma dersinden sonra birlikte belirleriz.'],
      TANISMA, KAYIT],
  },
  {
    ad: 'Tarih, Coğrafya ve Sosyal Bilgiler', kisa: 'Sosyal', dosya: 'online-sosyal-bilgiler-ozel-ders', brans: ['Tarih ve Sosyal Bilgiler', 'Coğrafya'], bransGoster: true, yazili: ['Sosyal Bilgiler', 'İnkılap Tarihi'], kim: 'Tarih, coğrafya ve sosyal bilgiler öğretmenlerimiz',
    baslik: 'Online Tarih, Coğrafya, Sosyal Özel Ders | Online VIP Dershane',
    h1: 'Online tarih, coğrafya ve sosyal bilgiler özel dersi',
    aciklama: `Ortaokul sosyal, LGS inkılap tarihi, TYT ve AYT tarih–coğrafya için birebir online ders. 40 dakika ${TEK}, 10 derslik pakette ${ON}.`,
    giris: `Ortaokulda sosyal bilgiler ve inkılap tarihi, lisede tarih ve coğrafya için birebir canlı ders. Ders 40 dakikadır ve ${TEK}’dir; 10 derslik pakette ders başı ${ON}’ye iner.`,
    wa: 'tarih, coğrafya veya sosyal bilgiler',
    bolumler: [
      ['Tarih: olaylar arasındaki bağ', [
        'Tek tek ezberlenen antlaşmalar karışır. Derste bir olayın nedeni, sonucu ve bir sonrakine etkisi birlikte konuşulur. 8. sınıfta Millî Mücadele konuları için bu özellikle işe yarar: Mondros bilinmeden cemiyetler, cemiyetler bilinmeden kongreler anlaşılmaz.']],
      ['Coğrafya: haritayla çalışmak', [
        'Coğrafyada bilgi haritada yerini bulunca kalıcı olur. Öğrenci derste iklimi, yer şeklini ve nüfusu aynı harita üzerinde eşleştirir; sonra grafik ve tablo sorularına geçilir.']],
      ['Sınavlarda kaç soru var?', [
        { tablo: [['Sınav', 'Tarih', 'Coğrafya'], ['LGS', '10 (T.C. inkılap tarihi)', '—'], ['TYT', '5', '5'], ['AYT Sosyal Bilimler-1', '10', '6'], ['AYT Sosyal Bilimler-2', '11', '11']] },
        `Sayılar 2026 sınavlarına aittir (${LGS_KILAVUZ}, ${YKS_KILAVUZ}). 2027 kılavuzları çıkınca kontrol edin.`]],
    ],
    grup: BRANS('sosyal bilimler'),
    sss: [
      ['Felsefe veya din kültürü dersi veriyor musunuz?', 'Bu iki ders için şu an özel ders kadromuzda öğretmen yok. Kadroya katılan olup olmadığını WhatsApp’tan sorabilirsiniz.'],
      ['Sayısal öğrencisi tarih ve coğrafya çalışmalı mı?', 'Evet, TYT için. Sosyal testindeki 20 sorunun 10’u tarih ve coğrafyadır ve TYT’yi bütün adaylar çözer.'],
      TANISMA, KAYIT],
  },
];
for (const d of DERSLER) {
  d.kisa = d.kisa || d.ad;
  d.baslik = d.baslik || `Online ${d.ad} Özel Ders ve Fiyatları | Online VIP Dershane`;
  d.h1 = d.h1 || `Online ${d.ad === 'Fen Bilimleri' ? 'fen bilimleri' : d.ad === 'Türkçe' || d.ad === 'İngilizce' ? d.ad : d.ad.toLocaleLowerCase('tr')} özel ders`;
  d.aciklama = d.aciklama.replace(/\u00a0/g, ' ');
}
const ADLAR = DERSLER.map((d) => d.dosya);

// ---------- öğretmenler
const BRANS_DUZELT = { 'Türkçe Edebiyat': 'Türkçe / Edebiyat', 'Tükçe ve Türk Dili ve Edebiyatı': 'Türkçe / Edebiyat', 'Matematik Öğretmeni': 'Matematik' };
/** Paneldeki karışık sınıf etiketlerini tek sıraya getirir. */
function duzey(g) {
  const v = g.map((x) => x.toLocaleLowerCase('tr'));
  const var_ = (...k) => k.some((x) => v.includes(x));
  return [var_('ilkokul', '3-4. sınıf') && 'İlkokul', var_('ortaokul', '5-8. sınıf') && '5–8. sınıf', var_('lise', '9-12. sınıf') && '9–12. sınıf',
    var_('lgs') && 'LGS', var_('tyt', 'ayt', 'yks', 'tyt-ayt') && 'TYT–AYT', var_('kpss') && 'KPSS'].filter(Boolean).join(', ');
}
async function ogretmenleriYenile() {
  const r = await fetch(`${SITE}api/public-teachers?t=${Date.now()}`);
  if (!r.ok) throw new Error(`öğretmen listesi alınamadı: ${r.status}`);
  const b = await r.json();
  const l = (b.teachers || b).filter((t) => t.private_lesson_enabled && t.accepting_students).map((t) => ({
    slug: t.slug, ad: t.name, brans: BRANS_DUZELT[t.branch] || t.branch, duzey: duzey(t.grade_levels || []),
    yil: t.experience_years > 0 ? t.experience_years : null, ucret: t.private_lesson_fee_tl,
  })).sort((x, y) => x.ad.localeCompare(y.ad, 'tr'));
  if (l.length < 20) throw new Error(`yalnız ${l.length} öğretmen geldi, dosya değiştirilmedi`);
  fs.writeFileSync(VERI, `[\n${l.map((t) => `  ${JSON.stringify(t)}`).join(',\n')}\n]\n`);
  console.log(`${l.length} öğretmen yazıldı`);
}
/** Özel ders veren ama paneldeki profili tamamlanmamış öğretmenler (kadro.js'te tanıtımları var). Panelde profil yayına girince buradan silinir. */
const PANEL_DISI = {
  'online-biyoloji-ozel-ders': [
    { slug: 'gonul-cavusoglu', ad: 'Gönül Çavuşoğlu', brans: 'Fen Bilimleri ve Biyoloji', duzey: '9–12. sınıf, TYT–AYT', yil: 12, ucret: 1100 },
    { slug: 'tayyibe-ogrenenefe', ad: 'Tayyibe Öğrenenefe', brans: 'Biyoloji', duzey: '9–12. sınıf, TYT–AYT', yil: 16, ucret: 1100 },
  ],
  'online-fen-bilimleri-ozel-ders': [
    { slug: 'gonul-cavusoglu', ad: 'Gönül Çavuşoğlu', brans: 'Fen Bilimleri ve Biyoloji', duzey: '5–8. sınıf, LGS', yil: 12, ucret: 1100 },
    { slug: 'tayyibe-ogrenenefe', ad: 'Tayyibe Öğrenenefe', brans: 'Biyoloji', duzey: '5–8. sınıf, LGS', yil: 16, ucret: 1100 },
  ],
  'online-sosyal-bilgiler-ozel-ders': [
    { slug: 'nadide-akturk', ad: 'Nadide Aktürk', brans: 'Sosyal Bilgiler', duzey: '5–7. sınıf', yil: 15, ucret: 1100 },
  ],
};
const kadro = (d) => {
  const l = JSON.parse(fs.readFileSync(VERI, 'utf8')).filter((t) => (d.ek || {})[t.slug]
    || (d.brans.includes(t.brans) && !(d.haric || []).includes(t.slug) && (!d.sinav || d.sinav.test(t.duzey))));
  return [...l, ...(PANEL_DISI[d.dosya] || []).filter((t) => !l.some((x) => x.slug === t.slug))].sort((x, y) => x.ad.localeCompare(y.ad, 'tr'));
};

// ---------- sayfa
const wa = (t) => `https://wa.me/905061877494?text=${encodeURIComponent(t)}`;
const tablo = ([bas, ...sat]) => `<div class="about-table"><table>
      <thead><tr>${bas.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
      <tbody>
${sat.map((r) => `        <tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table></div>`;

function ogretmenTablo(d) {
  const l = kadro(d);
  if (!l.length) throw new Error(`${d.dosya}: öğretmen yok`);
  return `<h2>${d.kim}</h2>
    ${tablo([['Öğretmen', 'Çalıştığı sınıflar', 'Ders ücreti'], ...l.map((t) => [
    `${a(`/ozel-ders/ogretmen/${t.slug}`, t.ad)}${d.bransGoster ? `<br>${t.brans}` : ''}${(d.ek || {})[t.slug] ? `<br>${t.brans}` : ''}${t.yil ? `<br>${t.yil} yıl deneyim`.replace(/ /g, '\u00a0') : ''}`, ((d.ek || {})[t.slug] || t.duzey).replace(/\. sınıf/g, '.\u00a0sınıf').replace(/–/g, '–\u2060'), t.ucret ? tl(t.ucret) : 'WhatsApp’tan sorun'])])}
    <p>Öğretmenin tanıtımı için adına dokunun. Karar veremezseniz sınıfı ve konuyu WhatsApp’tan yazın, birlikte seçelim.</p>`;
}

function paketTablo() {
  return `<h2>Paket ücretleri</h2>
    ${tablo([['Paket', 'Toplam', 'Ders başı'], ...[1, 3, 5, 10].map((n) => [`${n} ders`, tl(U[`ders-${n}`].price), tl(U[`ders-${n}`].price / n)])])}
    <p>Ücreti farklı olan öğretmende paket tutarı onun ders ücretine göre hesaplanır. Güncel seçenekler ${a('/premium-paketler.html', 'paketler sayfasında')}.</p>`;
}

function yaziliListe(d) {
  const son = new Map();
  for (const y of yazili.donemler) for (const s of yazili.dersler(y)) if (d.yazili.includes(s.ders)) son.set(`${s.sinif}-${s.ders}`, [y, s]);
  if (!son.size) return '';
  const l = [...son.values()].sort((x, y) => x[1].sinif - y[1].sinif);
  return `<h2>Ders öncesi ücretsiz yazılı soruları</h2>
    <p>Öğrencinin nerede takıldığını görmek için bir yazılı çözdürüp sonucu ilk derste öğretmene gösterebilirsiniz. Hepsi cevap anahtarlı.</p>
    ${tablo([['Yazılı', 'Konulardan bazıları'], ...l.map(([y, s]) => [a(yazili.dersAdres(y, s), `${s.sinif}.\u00a0sınıf ${s.ders}`), [...new Set(s.konular.map((k) => (s.ders === 'İngilizce' ? k.split(':')[0] : k)))].slice(0, 3).join(' · ')])])}\n    `;
}

function digerDersler(dosya) {
  const hepsi = [[KALIP, 'Matematik'], ...DERSLER.map((d) => [d.dosya, d.ad])];
  return `<!--dersler--><p style="margin-top:28px;">Diğer özel ders sayfaları: ${hepsi.filter(([f]) => f !== dosya).map(([f, t]) => a(`/${f}.html`, t)).join(' · ')}</p><!--/dersler-->`;
}

function sayfa(d) {
  const url = `${SITE}${d.dosya}.html`;
  const kalip = oku(`${KALIP}.html`);
  let bas = kalip.slice(0, kalip.indexOf('<main>'));
  const son = kalip.slice(kalip.indexOf('</main>'));
  const eslesen = (re, y) => { if (!re.test(bas)) throw new Error(`${d.dosya}: kalıpta yok ${re}`); bas = bas.replace(re, () => y); };
  eslesen(/<title>[^<]*<\/title>/, `<title>${d.baslik}</title>`);
  eslesen(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d.aciklama}">`);
  eslesen(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  eslesen(/(?<=<meta property="og:url" content=")[^"]*/, url);
  eslesen(/(?<=<meta property="og:title" content=")[^"]*/, d.baslik);
  eslesen(/(?<=<meta property="og:description" content=")[^"]*/, d.aciklama);
  eslesen(/(?<=<meta property="og:image" content=")[^"]*/, `${SITE}assets/img/paylasim/${d.dosya}.jpg?v=20261226`);
  const ld = JSON.parse(bas.match(/id="ovd-ld">([\s\S]*?)<\/script>/)[1]);
  const kurum = ld['@graph'][0];
  ld['@graph'] = [kurum,
    { '@type': 'WebPage', url, name: d.h1, description: d.aciklama, inLanguage: 'tr-TR', publisher: { '@id': kurum['@id'] } },
    { '@type': 'BreadcrumbList', itemListElement: [['Ana Sayfa', SITE], ['Özel Ders', `${SITE}ozel-ders.html`], [d.h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  eslesen(/(?<=id="ovd-ld">)[\s\S]*?(?=<\/script>)/, JSON.stringify(ld).replace(/</g, '\\u003c'));

  const konu = d.wa || (/^(Türkçe|İngilizce)$/.test(d.ad) ? d.ad : d.ad.toLocaleLowerCase('tr'));
  const dugme = `<p class="topic-cta"><a class="btn-primary" style="background:#0b7a43" href="${wa(`Merhaba, online ${konu} özel dersi hakkında bilgi almak istiyorum.`)}" target="_blank" rel="noopener">WhatsApp’tan Sor</a> <a class="btn-primary ghost" href="/ozel-ders.html">Bütün Öğretmenler</a></p>`;
  const bolum = ([b, ps]) => `<h2>${b}</h2>\n    ${ps.map((p) => (p.tablo ? tablo(p.tablo) : `<p>${p}</p>`)).join('\n    ')}`;
  return `${bas}<main>
<section class="hero">
  <div class="container">
    <div class="sec-label">Birebir özel ders</div>
    <h1>${d.h1}</h1>
    <p class="lead about-lead">${d.giris}</p>
    ${dugme}
  </div>
</section>
<section class="section about">
  <div class="container">
    ${ogretmenTablo(d)}
    ${paketTablo()}
    <p>${d.grup}</p>
    ${d.bolumler.map(bolum).join('\n    ')}
    ${yaziliListe(d)}<h2>Sık sorulan sorular</h2>
    ${d.sss.map(([q, c]) => `<h3>${q}</h3>\n    <p>${c}</p>`).join('\n    ')}
    ${dugme}
    ${digerDersler(d.dosya)}
  </div>
</section>
${son}`;
}

/** Matematik sayfası elle yazılır; yalnız "Diğer özel ders sayfaları" satırı buradan gelir. */
const matematik = (h) => h.replace(/<!--dersler-->[\s\S]*?<!--\/dersler-->/, () => digerDersler(KALIP));

module.exports = { ADLAR, DERSLER, sayfa, matematik, kadro, duzey, KALIP };

if (require.main === module) (async () => {
  if (process.argv.includes('--ogretmen')) await ogretmenleriYenile();
  const yaz = (f, h) => {
    const p = path.join(KOK, f);
    const crlf = fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('\r\n');
    fs.writeFileSync(p, crlf ? h.replace(/\n/g, '\r\n') : h);
  };
  yaz(`${KALIP}.html`, matematik(oku(`${KALIP}.html`)));
  for (const d of DERSLER) yaz(`${d.dosya}.html`, sayfa(d));
  console.log(`${DERSLER.length} özel ders sayfası yazıldı`);
})().catch((e) => { console.error(e.message); process.exit(1); });
