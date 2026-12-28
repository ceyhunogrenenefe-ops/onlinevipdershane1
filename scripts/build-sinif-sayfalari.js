/**
 * Sınıf tanıtım sayfaları: 5, 6, 7, 8, 10, 11, 12. sınıf ve mezun.
 *   npm run sinif:build
 * Kalıp 9-sinif-online-ders.html'dir (menü, stil, alt bilgi). Ücretler assets/products.js'ten, ders saatleri
 * scripts/ders-programi.js'ten, yazılı konuları build-yazili-sorulari.js'ten gelir; biri değişince yeniden çalıştırın.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dersProgrami = require('./ders-programi.js');
const yazili = require('./build-yazili-sorulari.js');

const KOK = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com/';
const KALIP = '9-sinif-online-ders';
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');

const ctx = { window: {} };
vm.runInNewContext(oku('assets/products.js'), ctx);
const U = ctx.window.VIP_PRODUCTS;
const tl = (n) => `${Math.round(n).toLocaleString('tr-TR')}\u00a0₺`;
const ay = (id) => tl(U[id].price / U[id].educationMonths);
const a = (u, t) => `<a href="${u}">${t}</a>`;

/** Örnek programdaki 40 dakikalık ders sayısı; rehberlik, deneme ve etüt sayılmaz. */
function dersSaati(k) {
  let n = 0;
  for (const [, ...d] of dersProgrami.P[k].gun) for (const x of d) {
    const m = x.match(/^(\d+)\.(\d+)–(\d+)\.(\d+) (.+)$/);
    if (m && !/Rehberlik|Deneme|deneme|Etüt|etüt/.test(m[5])) n += Math.round((m[3] * 60 + +m[4] - m[1] * 60 - m[2] + 10) / 50);
  }
  return n;
}

const OZEL = ['Yalnız bir ders, birebir', a('/ozel-ders.html', 'Özel ders'), '40 dakika 1.100 ₺'];
const BRANS = ['Yalnız bir ders, grupla', a('/programlar/brans-dersleri.html', 'Branş dersleri'), `1 branş aylık ${ay('brans1')}`];
const KAMP = ['Yaklaşan yazılılar', a('/programlar/yazili.html', 'Yazılıya Hazırlık Kampı'), `${tl(U.yazili.price)} · 27 ders saati`];
const PARAGRAF = ['Paragraf netini artırmak', a('/programlar/paragraf-kampi.html', 'Paragraf Kampı'), `${tl(U.paragrafKampi.price)} · 8 ders saati`];
const LGSMAT = ['1. dönem matematiğini toparlamak', a('/programlar/lgs-matematik-kampi.html', 'LGS Matematik Kampı'), `${tl(U.araTatil8Matematik.price)} · 12 ders saati`];
const deneme = (yol, ad) => ['Yalnız deneme', a(`/deneme-kulubu/${yol}`, ad), 'Güncel ücret sayfasında'];
const ORTA = ['Bütün dersler ve yıl boyu takip', a('/programlar/ortaokul.html', '5-6-7. Sınıf VIP Paketi'), `Aylık ${ay('ortaokul')}`];
const LISE = ['Bütün dersler ve yıl boyu takip', a('/programlar/lise.html', '9-10-11. Sınıf Programı'), `Aylık ${ay('lise')}`];
const YKS = ['TYT ve AYT dersleri, yıl boyu takip', a('/programlar/yks.html', 'YKS TYT–AYT Programı'), `Aylık ${ay('yks')}`];
const MATGEO = ['Yalnız matematik ve geometri', a('/programlar/yks-matematik-geometri.html', 'YKS Matematik ve Geometri'), 'Aylık 4.990 ₺'];

const ORTADA = ['Dönem ortasında başlanır mı?', 'Evet. Yalnız haziran sonuna kadar kalan ayların ücretini ödersiniz.'];
const KACIRMA = ['Derse giremezse ne olur?', 'Dersler kaydedilir, öğrenci sonradan izler.'];
const DENE = ['Kayıt olmadan deneyebilir miyiz?', 'Evet. 3 günlük ücretsiz deneme var, kredi kartı istenmez.'];
const YKS_KAYNAK = a('https://osym.gov.tr/yks-19-20-haziran-2027de-yapilacak', 'ÖSYM duyurusu');

const SINIFLAR = [
  {
    ad: '5. sınıf', dosya: '5-sinif-online-ders', no: 5, program: 5, ucret: 'ortaokul', kadro: 'ortaokul',
    baslik: '5. Sınıf Online Ders ve Ücretler 2026–2027 | Online VIP Dershane',
    aciklama: `5. sınıf canlı online dersler: Türkçe, matematik, fen, sosyal ve İngilizce. En fazla 10 kişilik sınıf, ödev saati ve koçluk. Aylık ${ay('ortaokul')}.`,
    h1: '5. sınıf online ders ve dershane',
    giris: `5. sınıf öğrencisi Türkçe, matematik, fen, sosyal bilgiler ve İngilizceyi en fazla 10 kişilik canlı sınıfta görür. Hafta içi ödev ve kitap okuma saati vardır. Ücret aylık ${ay('ortaokul')}’dir; dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: [`Beş derste haftada ${dersSaati(5)} saat canlı ders`, 'Hafta içi ödev, etüt ve kitap okuma saati', 'Haftalık birebir koçluk ve veli bilgilendirmesi', 'Cumartesi deneme sınavı', 'Okul yazılılarına hazırlık ve ders kayıtları'],
    bolumler: [
      ['5. sınıfta ne değişiyor?', [
        'İlkokulda derslerin çoğuna aynı öğretmen girer. 5. sınıfta her dersin öğretmeni ayrıdır; ödevler, projeler ve yazılılar ders ders takip edilir. Not düşünce akla önce konu eksiği gelir, oysa bu yaşta sorun sık sık düzendir: hangi gün hangi ödev, hangi hafta hangi yazılı.',
        'Bu yüzden örnek programda hafta içi 17.00–18.30 arası ödeve ve kitap okumaya ayrılır. Akşam dersleri en geç 20.30’da biter.']],
      ['Yazılılarda ne isteniyor?', [
        'Yazılılarda açık uçlu sorular var. Öğrenci şık işaretlemez, cevabını cümleyle yazar. Konuyu bilen çocuk da ilk yazılılarda bu yüzden puan kaybedebilir. Aşağıdaki ücretsiz sorularla evde bir yazılı denemesi yapabilirsiniz; hepsinin cevap anahtarı var.']],
    ],
    secenek: [ORTA, KAMP, BRANS, OZEL, deneme('5-sinif', '5. Sınıf Deneme Kulübü')],
    sss: [
      ['5. sınıf için online ders erken mi?', 'Çocuğun ekran başında dersi takip edip edemediğine bağlı. Dersler 40 dakikadır. 3 günlük ücretsiz denemede canlı derse katılır, siz de nasıl takip ettiğini görürsünüz.'],
      ['LGS’ye bu yıldan hazırlanmak gerekir mi?', 'LGS sorusu çözmek için erken. Bu yıl okuduğunu anlama, dört işlem ve düzenli çalışma oturursa 8. sınıfın yükü azalır.'],
      ORTADA, DENE],
  },
  {
    ad: '6. sınıf', dosya: '6-sinif-online-ders', no: 6, program: 6, ucret: 'ortaokul', kadro: 'ortaokul',
    baslik: '6. Sınıf Online Dersler, Program ve Ücret | Online VIP Dershane',
    aciklama: `6. sınıf canlı online ders programı: haftada ${dersSaati(6)} saat ders, ödev saati, deneme ve birebir koçluk. En fazla 10 kişi. Aylık ${ay('ortaokul')}.`,
    h1: '6. sınıf online ders ve dershane',
    giris: `6. sınıf programında haftada ${dersSaati(6)} saat canlı ders, hafta içi ödev saati ve birebir koçluk görüşmesi var. Sınıflar en fazla 10 kişilik. Ücret aylık ${ay('ortaokul')}’dir; dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['Türkçe, matematik, fen bilimleri, sosyal bilgiler ve İngilizce canlı dersleri', 'Üç akşam ders, matematik ve İngilizce cumartesi', 'Hafta içi ödev, etüt ve kitap okuma saati', 'Cumartesi sabahı deneme sınavı', 'Haftalık birebir koçluk ve ders kayıtları'],
    bolumler: [
      ['6. sınıfta nereye dikkat etmeli?', [
        'Önce matematiğe. Kesir, ondalık gösterim ve yüzde aynı sorunun içinde karşısına çıkar. 5. sınıfta kesirlerle işlem oturmadıysa öğrenci yüzde problemini anlasa da çözemez. Derste geride kalan öğrenci için ilk iş, hangi konuda koptuğunu bulmaktır.',
        'Fende konu sayısı artar: gezegenler, bileşke kuvvet, üreme ve sinir sistemi aynı yılın içindedir. Türkçede metinde açıkça yazmayan bilgiyi bulmak, yani çıkarım yapmak öne çıkar.']],
      ['Koç bu yaşta ne işe yarar?', [
        'Koç öğrenciyle her hafta birebir görüşür. Ödevlere, haftanın yazılılarına ve cumartesi denemesine birlikte bakarlar. Veli de gelişim hakkında bilgilendirilir.']],
    ],
    secenek: [ORTA, KAMP, BRANS, OZEL, deneme('6-sinif', '6. Sınıf Deneme Kulübü')],
    sss: [
      ['Hafta içi kaç akşam ders var?', 'Örnek programda üç akşam: pazartesi, çarşamba ve perşembe. Matematik ve İngilizce cumartesi öğleden sonradır.'],
      ['Yalnız matematik alabilir miyiz?', `Evet. Grupla almak isterseniz ${a('/programlar/brans-dersleri.html', 'branş dersleri')}, birebir isterseniz ${a('/ozel-ders.html', 'özel ders')} var.`],
      KACIRMA, ORTADA, DENE],
  },
  {
    ad: '7. sınıf', dosya: '7-sinif-online-ders', no: 7, program: 7, ucret: 'ortaokul', kadro: 'ortaokul',
    baslik: '7. Sınıf Online Ders: LGS Öncesi Yıl | Online VIP Dershane',
    aciklama: `7. sınıf canlı online dersler: okul dersleri, yazılı hazırlığı ve 8. sınıfa temel. En fazla 10 kişilik sınıf, haftalık koçluk. Aylık ${ay('ortaokul')}.`,
    h1: '7. sınıf online ders ve dershane',
    giris: `7. sınıf, LGS yılından önceki son yıldır. Programda haftada ${dersSaati(7)} saat canlı ders, cumartesi denemesi ve birebir koçluk var; sınıflar en fazla 10 kişilik. Ücret aylık ${ay('ortaokul')}’dir, dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['Türkçe, matematik, fen bilimleri, sosyal bilgiler ve İngilizce canlı dersleri', 'Cumartesi 10.00’da deneme sınavı', 'Hafta içi 17.00–18.30 etüt', 'Haftalık birebir koçluk ve veli bilgilendirmesi', 'Okul yazılılarına hazırlık ve ders kayıtları'],
    bolumler: [
      ['7. sınıf LGS’yi nasıl etkiliyor?', [
        'LGS soruları 8. sınıf öğretim programından hazırlanır. Yine de 8. sınıf konuları 7. sınıfın üstüne kurulur. Rasyonel sayılarla işlemde zorlanan öğrenci 8. sınıfta kareköklü ifadelere geldiğinde iki konuyu birden çalışmak zorunda kalır.',
        'Bu yılın işi eksikleri küçükken kapatmaktır. 8. sınıfta her hafta yeni konu ve LGS denemesi varken geriye dönmek zorlaşır.']],
      ['Deneme bu yıl ne için çözülür?', [
        'Süreyle çalışmaya alışmak ve eksik konuyu bulmak için. Öğrenci her cumartesi deneme çözer; hangi konuya döneceğine koçuyla birlikte bakar.']],
    ],
    secenek: [ORTA, KAMP, BRANS, OZEL, deneme('7-sinif', '7. Sınıf Deneme Kulübü')],
    sss: [
      ['7. sınıfta LGS kitabı çözülmeli mi?', 'Önce 7. sınıf konuları bitmeli. LGS soruları 8. sınıf konularını içerdiği için çoğu bu yıl çözülemez. Paragraf çalışması ise bu yıldan başlayabilir.'],
      ['Seneye LGS programına geçilir mi?', `Evet. 8. sınıfta öğrenci ${a('/programlar/lgs.html', 'LGS Hazırlık Programı')} ile devam eder. ${a('/8-sinif-online-ders.html', '8. sınıf sayfasında')} neyin değiştiğini okuyabilirsiniz.`],
      KACIRMA, ORTADA, DENE],
  },
  {
    ad: '8. sınıf', dosya: '8-sinif-online-ders', no: 8, program: 8, ucret: 'lgs', kadro: 'lgs',
    baslik: '8. Sınıf Online Dershane: Okul ve LGS 2027 | Online VIP Dershane',
    aciklama: `8. sınıf online dershane: altı LGS dersi canlı, cumartesi LGS denemesi, pazar tekrarı ve haftalık koçluk. LGS 13 Haziran 2027. Aylık ${ay('lgs')}.`,
    h1: '8. sınıf online ders ve dershane',
    giris: `8. sınıf programında LGS’de sorulan altı dersin hepsi canlı işlenir. Cumartesi LGS denemesi, pazar deneme tekrarı var; sınıflar en fazla 10 kişilik. Ücret aylık ${ay('lgs')}’dir, dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['Türkçe, matematik, fen, inkılap tarihi, din kültürü ve İngilizce canlı dersleri', `Haftada ${dersSaati(8)} saat ders; matematik haftada iki ayrı gün`, 'Cumartesi LGS denemesi, pazar deneme tekrarı', 'Haftalık birebir koçluk ve veli bilgilendirmesi', 'Soru çözüm desteği ve ders kayıtları'],
    bolumler: [
      ['LGS 2027 ne zaman, nasıl bir sınav?', [
        `LGS 13 Haziran 2027 Pazar günü yapılacak (${a('https://www.meb.gov.tr/lgs-kapsamindaki-merkezi-sinavin-tarihi-belli-oldu/haber/42348/tr', 'MEB duyurusu')}). Aşağıdaki oturum bilgileri 2026 sınavına aittir. 2027 kılavuzu Aralık 2026 itibarıyla yayımlanmadı. Takvim ve net hesaplama aracı ${a('/lgs-2027-rehberi.html', 'LGS 2027 rehberinde')}.`,
        { tablo: [['Oturum', 'Dersler', 'Soru', 'Süre'],
          ['1. oturum', 'Türkçe, inkılap tarihi, din kültürü, yabancı dil', '50', '75 dakika'],
          ['2. oturum', 'Matematik, fen bilimleri', '40', '80 dakika']] }]],
      ['Okul yazılıları ile LGS birlikte yürür mü?', [
        'Yürür, çünkü ikisi de aynı konulardan gelir. Farkı soru biçimidir: yazılıda öğrenci cevabını yazar, LGS’de seçenek işaretler. Yazılı haftalarında önce okul konuları tekrar edilir. Diğer haftalarda ağırlık denemededir.',
        'Deneme çözmek tek başına neti artırmaz. Pazar günü yanlışlara geri dönülür, koç görüşmesinde de bir sonraki haftanın konuları seçilir.']],
    ],
    secenek: [['Bütün LGS dersleri ve yıl boyu takip', a('/programlar/lgs.html', 'LGS Hazırlık Programı'), `Aylık ${ay('lgs')}`], ['Yaklaşan yazılılar', a('/programlar/yazili.html', 'Yazılıya Hazırlık Kampı'), 'Güncel ücret sayfasında'], PARAGRAF, LGSMAT, BRANS, OZEL, deneme('lgs', 'LGS Deneme Kulübü')],
    sss: [
      ['İkinci dönem başlamak için geç mi?', 'Geç değil, ama plan değişir. Önce öğrencinin eksik konuları çıkarılır, kalan haftalara göre öncelik verilir. İkinci dönemin konuları grupla birlikte işlenir.'],
      ['LGS’ye girmeyecek öğrenci için uygun mu?', `LGS’ye girmek zorunlu değil. Amaç yalnız okul derslerini desteklemekse ${a('/programlar/brans-dersleri.html', 'branş dersleri')} ya da ${a('/ozel-ders.html', 'özel ders')} daha uygun olabilir.`],
      KACIRMA, ORTADA, DENE],
  },
  {
    ad: '10. sınıf', dosya: '10-sinif-online-ders', no: 10, program: 10, ucret: 'lise', kadro: 'lise',
    baslik: '10. Sınıf Online Ders ve Ücretler 2026–27 | Online VIP Dershane',
    aciklama: `10. sınıf canlı online dersler: matematik, fizik, kimya, biyoloji ve edebiyat. En fazla 10 kişilik sınıf, deneme ve koçluk. Aylık ${ay('lise')}.`,
    h1: '10. sınıf online ders ve dershane',
    giris: `10. sınıf programında matematik, fizik, kimya, biyoloji ve edebiyat canlı işlenir; haftada ${dersSaati(10)} saat ders, bir deneme ve bir koç görüşmesi var. Sınıflar en fazla 10 kişilik. Ücret aylık ${ay('lise')}’dir, dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['Beş derste canlı anlatım ve soru çözümü', 'Hafta içi dersler 20.30’da başlar', 'Cumartesi sabahı deneme sınavı ve sonuç analizi', 'Haftalık birebir koçluk', 'Okul yazılılarına hazırlık, soru çözüm desteği ve ders kayıtları'],
    bolumler: [
      ['10. sınıf hangi kararların yılı?', [
        '11. sınıfta alan dersleri ağırlık kazanır ve öğrenci seçmeli derslerini buna göre seçer. 10. sınıfta fizik, kimya ve matematikteki durumunu bilen öğrenci bu seçimi arkadaşına bakarak yapmaz. Koçuyla deneme sonuçlarına bakar, sayısal mı eşit ağırlık mı sorusunu yıl içinde konuşur.',
        'Not ortalaması da önemlidir. Dört yılın notları diploma notunu, diploma notu da üniversite yerleştirme puanını etkiler.']],
      ['10. sınıfta hangi konular zorlar?', [
        'Matematikte trigonometri ve fonksiyonlar, fizikte ivmeli hareket ve enerji, kimyada mol hesapları işlem yükü fazla konulardır. Bu konularda dersi dinlemek yetmez, öğrencinin soruyu kendi eliyle çözmesi gerekir. Canlı derste takıldığı yerde öğretmene sorar.']],
    ],
    secenek: [LISE, KAMP, BRANS, OZEL, deneme('10-sinif', '10. Sınıf Deneme Kulübü')],
    sss: [
      ['Okuldan geç dönen öğrenci yetişir mi?', 'Örnek programda hafta içi dersler 20.30–22.00 arasındadır. Yetişemediği gün dersin kaydını izler.'],
      ['10. sınıfta TYT çalışılır mı?', `9 ve 10. sınıf konuları TYT’nin temelidir. Bu yıl okul konusunu zamanında bitirmek zaten TYT hazırlığıdır. Ayrıntısı ${a('/blog/10-11-maarif-tyt', '10. sınıftan 11’e geçiş yazımızda')}.`],
      ORTADA, DENE],
  },
  {
    ad: '11. sınıf', dosya: '11-sinif-online-ders', no: 11, program: 11, ucret: 'lise', kadro: 'lise',
    baslik: '11. Sınıf Online Ders: Okul ve AYT Temeli | Online VIP Dershane',
    aciklama: `11. sınıf canlı online dersler: matematik, fizik, kimya, biyoloji, edebiyat. AYT temeli, haftalık deneme ve koçluk. En fazla 10 kişi. Aylık ${ay('lise')}.`,
    h1: '11. sınıf online ders ve dershane',
    giris: `11. sınıfta okul konuları AYT’nin konularıyla birleşir. Programda haftada ${dersSaati(11)} saat canlı ders, cumartesi denemesi ve birebir koçluk var; sınıflar en fazla 10 kişilik. Ücret aylık ${ay('lise')}’dir, dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['Matematik, fizik, kimya, biyoloji ve edebiyat canlı dersleri', 'Haftada üç akşam etüt', 'Cumartesi deneme sınavı ve sonuç analizi', 'Haftalık birebir koçluk', 'Okul yazılılarına hazırlık, soru çözüm desteği ve ders kayıtları'],
    bolumler: [
      ['Bu yıl 11. sınıflar için ne yeni?', [
        `Türkiye Yüzyılı Maarif Modeli 11. sınıflarda ilk kez bu yıl uygulanıyor (${a('https://tymm.meb.gov.tr/taslak-cerceve-planlari/ortaogretim', 'MEB')}). Geçen yıldan kalan 11. sınıf kitapları ve notları bu yılın konularıyla birebir örtüşmeyebilir. Kaynak alırken 2026–2027 programına göre hazırlandığına bakın.`,
        'Sitedeki 11. sınıf yazılı soruları bu yılın konularına göre hazırlandı.']],
      ['TYT mi, AYT mi?', [
        '11. sınıfta öncelik okulda işlenen konudur, çünkü bu konuların büyük bölümü AYT’de karşınıza çıkar. TYT için haftada bir deneme ve eksik konu tekrarı yeter. 12. sınıfa 9 ve 10. sınıf eksiğiyle geçen öğrenci son yılda iki sınava birden baştan başlar.']],
    ],
    secenek: [LISE, KAMP, BRANS, OZEL, deneme('11-sinif', '11. Sınıf Deneme Kulübü')],
    sss: [
      ['Eşit ağırlık öğrencisi katılabilir mi?', 'Grubumuzun programı fen ağırlıklıdır. Eşit ağırlık ve sözel için şu an grubumuz yok. Bu alanlarda hazırlanan öğrenci <a href="/programlar/brans-dersleri.html">branş dersi</a> veya <a href="/ozel-ders.html">birebir özel ders</a> alabilir.'],
      ['9 ve 10. sınıftan eksiği olan ne yapmalı?', `Eksik bir iki dersteyse o ders için ${a('/ozel-ders.html', 'özel ders')} grup programına eklenebilir. Hangi konudan başlanacağını koçu belirler.`],
      KACIRMA, ORTADA, DENE],
  },
  {
    ad: '12. sınıf', dosya: '12-sinif-online-ders', no: 12, program: 'yks', ucret: 'yks', kadro: 'yks',
    baslik: '12. Sınıf Online Dershane: Okul ve YKS 2027 | Online VIP Dershane',
    aciklama: `12. sınıf online dershane: TYT ve AYT canlı dersleri, hafta sonu iki deneme, deneme analizi ve koçluk. YKS 19-20 Haziran 2027. Aylık ${ay('yks')}.`,
    h1: '12. sınıf online ders ve dershane',
    giris: `12. sınıf öğrencisi okul devam ederken TYT ve AYT’ye hazırlanır. Örnek programımızda haftada ${dersSaati('yks')} saat canlı ders, hafta sonu iki deneme ve deneme analizi var. Ücret aylık ${ay('yks')}’dir; dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: ['En fazla 10 kişilik sınıfta TYT ve AYT alan dersleri', 'Cumartesi ve pazar deneme, aynı gün deneme analizi', 'Hafta içi 20.30–22.00 etüt', 'Haftalık birebir koçluk ve tercih danışmanlığı', 'Soru çözüm desteği ve ders kayıtları'],
    bolumler: [
      ['YKS 2027 takvimi ve sınavın yapısı', [
        `YKS 19-20 Haziran 2027’de yapılacak, başvurular 4 Şubat–2 Mart arasında alınacak (${YKS_KAYNAK}). Süreler 2026 kılavuzuna göredir; 2027 kılavuzu çıkınca kontrol edin. Net ve OBP hesaplama ${a('/yks-2027-rehberi.html', 'YKS 2027 rehberinde')}.`,
        { tablo: [['Oturum', 'Testler', 'Süre'],
          ['TYT', 'Türkçe, sosyal bilimler, temel matematik, fen bilimleri', '165 dakika'],
          ['AYT', 'Edebiyat–sosyal 1, sosyal 2, matematik, fen bilimleri', '180 dakika']] }]],
      ['Okul notu hâlâ önemli mi?', [
        'Evet. Diploma notu 5 ile çarpılır ve okul puanı (OBP) bulunur. OBP’nin 0,12 katı sınav puanına eklenir. Diploma notu 80 olana 48, 90 olana 54 puan gelir. 12. sınıf yazılıları bu yüzden bırakılmaz.',
        'Hafta içi okul, akşam ders varken yeni kaynak eklemek kolay değildir. Koç görüşmesinde haftanın yazılıları ve deneme sonucu birlikte değerlendirilir, çalışılacak konu sayısı buna göre belirlenir.']],
    ],
    secenek: [YKS, MATGEO, PARAGRAF, BRANS, OZEL, deneme('yks', 'YKS Deneme Kulübü')],
    sss: [
      ['Dönem ortasında başlayan YKS’ye yetişir mi?', 'Kalan süreye ve eksik konulara bağlı, bütün konuları bitirme sözü vermiyoruz. Önce deneme sonucuna bakılır, puan getirecek konular öne alınır. Yalnız kalan ayların ücretini ödersiniz.'],
      ['Eşit ağırlık ve sözel grubu var mı?', 'YKS grubumuz sayısaldır. Eşit ağırlık ve sözel için şu an grubumuz yok. Bu alanlarda hazırlanan öğrenci <a href="/programlar/brans-dersleri.html">branş dersi</a> veya <a href="/ozel-ders.html">birebir özel ders</a> alabilir.'],
      ['Mezunlarla aynı programda mıyız?', `Evet, program ortaktır. Mezunların farklı soruları için ${a('/mezun-online-yks.html', 'mezun sayfasına')} bakabilirsiniz.`],
      KACIRMA, DENE],
  },
  {
    ad: 'Mezun', dosya: 'mezun-online-yks', program: 'yks', ucret: 'yks', kadro: 'yks',
    baslik: 'Mezunlar İçin Online YKS Dershanesi 2027 | Online VIP Dershane',
    aciklama: `YKS’ye yeniden hazırlanan mezunlar için canlı TYT–AYT dersleri, hafta sonu denemeleri ve birebir koçluk. En fazla 10 kişi. Aylık ${ay('yks')}.`,
    h1: 'Mezunlar için online YKS dershanesi',
    giris: `YKS’ye yeniden hazırlanan mezunlar evden canlı TYT ve AYT derslerine katılır, hafta sonu deneme çözer, gündüz saatlerini koçuyla planlar. Sınıflar en fazla 10 kişilik. Ücret aylık ${ay('yks')}’dir; dönem içinde kayıt olan yalnız kalan ayları öder.`,
    var: [`Haftada ${dersSaati('yks')} saat TYT ve AYT canlı dersi (örnek sayısal grup)`, 'Hafta sonu iki deneme ve deneme analizi', 'Gündüz çalışma saatleri için birebir koçluk', 'Soru çözüm desteği ve ders kayıtları', 'Üniversite tercih danışmanlığı'],
    bolumler: [
      ['İkinci yıl nereden başlamalı?', [
        'Geçen yılın sonuç belgesinden. Her testte kaç net yaptığınız ve hangi konularda boş bıraktığınız, bu yılın planının ilk sayfasıdır. Bütün konulara baştan başlamak güven verir ama bildiğiniz konulara haftalar harcatır.',
        'Dersler hafta içi 17.50’de başlar. Gündüz size kalır; mezun yılında zorlanılan yer de burasıdır. Sabah hangi derse, öğleden sonra kaç soruya çalışacağınızı her hafta koçunuzla yazarsınız.']],
      ['Mezunların okul puanı düşer mi?', [
        `Diploma notunuz aynı kalır. 2026-YKS kılavuzuna göre OBP katsayısı, bir önceki yıl YKS puanıyla bir programa yerleşen adaylarda yarıya iner. Yerleşmeyen mezunun katsayısı düşmez (${a('https://dokuman.osym.gov.tr/pdfdokuman/2026/YKS/basvuru_kilavuz06022026.pdf', 'ÖSYM 2026-YKS kılavuzu')}). Bu yıl için 2027 kılavuzunu kontrol edin.`,
        `YKS 19-20 Haziran 2027’de. Başvurular 4 Şubat–2 Mart arasında (${YKS_KAYNAK}). Net ve OBP hesaplama ${a('/yks-2027-rehberi.html', 'YKS 2027 rehberinde')}.`]],
    ],
    secenek: [YKS, MATGEO, ['Yalnız takip ve planlama', a('/programlar/kocluk.html', 'Yıllık Premium Koçluk'), 'Güncel ücret sayfasında'], PARAGRAF, BRANS, OZEL, deneme('yks', 'YKS Deneme Kulübü')],
    sss: [
      ['Mezunlara ayrı sınıf var mı?', `Mezunlar ve 12. sınıflar aynı YKS programına katılır. Sınavın yapısını ${a('/12-sinif-online-ders.html', '12. sınıf sayfasında')} bulabilirsiniz.`],
      ['Çalışıyorum, derslere yetişemezsem?', 'Dersler kaydedilir, sonradan izleyebilirsiniz. Haftalık planı iş saatlerinize göre koçunuzla yaparsınız.'],
      ['Eşit ağırlık veya sözel hazırlanıyorum, uygun mu?', 'Canlı grubumuz sayısal öğrencileri içindir. Eşit ağırlık ve sözel için şu an grubumuz yok. Bu alanlarda hazırlanan öğrenci <a href="/programlar/brans-dersleri.html">branş dersi</a> veya <a href="/ozel-ders.html">birebir özel ders</a> alabilir.'],
      ORTADA, DENE],
  },
];
for (const s of SINIFLAR) s.aciklama = s.aciklama.replace(/\u00a0/g, ' ');
const ADLAR = SINIFLAR.map((s) => s.dosya);

const wa = (t) => `https://wa.me/905061877494?text=${encodeURIComponent(t)}`;
const tablo = ([bas, ...sat]) => `<div class="about-table"><table>
      <thead><tr>${bas.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
      <tbody>
${sat.map((r) => `        <tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table></div>`;

/** Program sayfasındaki öğretmen satırı (stil bilgisi çıkarılır). */
function kadro(program) {
  const m = oku(`programlar/${program}.html`).match(/<h2>Bu alandaki öğretmenlerimizden bazıları<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/);
  if (!m) throw new Error(`programlar/${program}.html: öğretmen satırı yok`);
  return `<h2>Bu alandaki öğretmenlerimizden bazıları</h2>
    <p>${m[1].replace(/ style="[^"]*"/g, '')}. ${a('/kadromuz.html', 'Bütün kadroyu görün')}.</p>`;
}

function yaziliListe(no) {
  const d = yazili.donemler.filter((x) => yazili.dersler(x).some((s) => s.sinif === no)).pop();
  if (!d) return '';
  const satir = yazili.dersler(d).filter((s) => s.sinif === no)
    .map((s) => [a(yazili.dersAdres(d, s), s.ders), s.konular.slice(0, 3).join(' · ')]);
  return `<h2>Ücretsiz ${no}. sınıf yazılı soruları</h2>
    <p>Cevap anahtarlı PDF’leri indirebilirsiniz. Tabloda her dersin son yazılı konularından bazıları var.</p>
    ${tablo([['Ders', 'Konulardan bazıları'], ...satir])}\n    `;
}

function siniflar(dosya) {
  const hepsi = [...SINIFLAR.map((s) => [s.dosya, s.ad]), [KALIP, '9. sınıf']]
    .sort((x, y) => (parseInt(x[1], 10) || 99) - (parseInt(y[1], 10) || 99));
  return `<!--siniflar--><p style="margin-top:28px;">Diğer sınıflar: ${hepsi.filter(([d]) => d !== dosya).map(([d, t]) => a(`/${d}.html`, t.replace(' ', '\u00a0'))).join(' · ')}</p><!--/siniflar-->`;
}

function sayfa(s) {
  const url = `${SITE}${s.dosya}.html`;
  const kalip = oku(`${KALIP}.html`);
  const eslesen = (re, y) => { if (!re.test(bas)) throw new Error(`${s.dosya}: kalıpta yok ${re}`); bas = bas.replace(re, () => y); };
  let bas = kalip.slice(0, kalip.indexOf('<main>'));
  const son = kalip.slice(kalip.indexOf('</main>'));
  eslesen(/<title>[^<]*<\/title>/, `<title>${s.baslik}</title>`);
  eslesen(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${s.aciklama}">`);
  eslesen(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  eslesen(/(?<=<meta property="og:url" content=")[^"]*/, url);
  eslesen(/(?<=<meta property="og:title" content=")[^"]*/, s.baslik);
  eslesen(/(?<=<meta property="og:description" content=")[^"]*/, s.aciklama);
  eslesen(/(?<=<meta property="og:image" content=")[^"]*/, `${SITE}assets/img/paylasim/${s.dosya}.jpg?v=20261226`);
  const ld = JSON.parse(bas.match(/id="ovd-ld">([\s\S]*?)<\/script>/)[1]);
  const kurum = ld['@graph'][0];
  ld['@graph'] = [kurum,
    { '@type': 'WebPage', url, name: s.h1, description: s.aciklama, inLanguage: 'tr-TR', publisher: { '@id': kurum['@id'] } },
    { '@type': 'BreadcrumbList', itemListElement: [['Ana Sayfa', SITE], [s.h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  eslesen(/(?<=id="ovd-ld">)[\s\S]*?(?=<\/script>)/, JSON.stringify(ld).replace(/</g, '\\u003c'));

  const dugme = `<p class="topic-cta"><a class="btn-primary" style="background:#0b7a43" href="${wa(s.no ? `Merhaba, ${s.ad} online ders programı hakkında bilgi almak istiyorum.` : 'Merhaba, mezunlar için YKS programı hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp’tan Sor</a> <a class="btn-primary" href="/?deneme=1">Ücretsiz Dene</a></p>`;
  const bolum = ([b, ps]) => `<h2>${b}</h2>\n    ${ps.map((p) => (p.tablo ? tablo(p.tablo) : `<p>${p}</p>`)).join('\n    ')}`;
  return `${bas}<main>
<section class="hero">
  <div class="container">
    <div class="sec-label">${s.ad}</div>
    <h1>${s.h1}</h1>
    <p class="lead about-lead">${s.giris}</p>
    ${dugme}
  </div>
</section>
<section class="section about">
  <div class="container">
    <h2>Neler var?</h2>
    <ul>
${s.var.map((x) => `      <li>${x}</li>`).join('\n')}
    </ul>
    <div id="ders-programi">${dersProgrami.html([s.program])}</div>
    ${s.bolumler.map(bolum).join('\n    ')}
    <h2>Hangi seçenek size uygun?</h2>
    ${tablo([['İhtiyaç', 'Program', 'Ücret'], ...s.secenek])}
    ${s.no ? yaziliListe(s.no) : ''}${kadro(s.kadro)}
    <h2>Sık sorulan sorular</h2>
    ${s.sss.map(([q, c]) => `<h3>${q}</h3>\n    <p>${c}</p>`).join('\n    ')}
    ${dugme}
    ${siniflar(s.dosya)}
  </div>
</section>
${son}`;
}

/** 9. sınıf sayfası elle yazılır; yalnız "Diğer sınıflar" satırı buradan gelir. */
const dokuz = (h) => h.replace(/<!--siniflar-->[\s\S]*?<!--\/siniflar-->/, () => siniflar(KALIP));

module.exports = { ADLAR, SINIFLAR, sayfa, dokuz, dersSaati, KALIP };

if (require.main === module) {
  const yaz = (f, h) => {
    const p = path.join(KOK, f);
    const crlf = fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('\r\n');
    fs.writeFileSync(p, crlf ? h.replace(/\n/g, '\r\n') : h);
  };
  yaz(`${KALIP}.html`, dokuz(oku(`${KALIP}.html`)));
  for (const s of SINIFLAR) yaz(`${s.dosya}.html`, sayfa(s));
  console.log(`${SINIFLAR.length} sınıf sayfası yazıldı`);
}
