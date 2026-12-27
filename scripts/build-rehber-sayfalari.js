/**
 * Rehber sayfaları: online / yüz yüze farkı, ücret rehberi, dershane seçme soruları, LGS 2027 ve YKS 2027.
 *   npm run rehber:build
 * Kalıp 9-sinif-online-ders.html'dir (menü, stil, alt bilgi). Ücretler assets/products.js'ten, haftalık ders sayısı
 * scripts/ders-programi.js'ten gelir. Sınav bilgileri MEB 2026 LGS ve ÖSYM 2026-YKS kılavuzlarındandır;
 * 2027 kılavuzları çıkınca SINAV_2026 notları ve tablolar yenilenir.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { dersSaati } = require('./build-sinif-sayfalari.js');

const KOK = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com/';
const KALIP = '9-sinif-online-ders';
const GUNCEL = '2026-12-26';
const GUNCEL_YAZI = '26 Aralık 2026';
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');

const ctx = { window: {} };
vm.runInNewContext(oku('assets/products.js'), ctx);
const U = ctx.window.VIP_PRODUCTS;
const tl = (n) => `${Math.round(n).toLocaleString('tr-TR')}\u00a0₺`;
const aylik = (id) => U[id].price / U[id].educationMonths;
const ay = (id) => tl(aylik(id));
const a = (u, t) => `<a href="${u}">${t}</a>`;
const dis = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
/** Ayda 4 hafta sayılarak bir canlı dersin yaklaşık bedeli, 5 ₺'ye yuvarlanır. */
const dersBasi = (id, k) => `yaklaşık ${tl(Math.round(aylik(id) / (dersSaati(k) * 4) / 5) * 5)}`;

const LGS_KILAVUZ = dis('https://www.meb.gov.tr/meb_iys_dosyalar/2026_04/03170012_LGS_Basvuru_ve_Uygulama_Kilavuzu_2026_.pdf', 'MEB 2026 kılavuzu');
const LGS_TARIH = dis('https://www.meb.gov.tr/lgs-kapsamindaki-merkezi-sinavin-tarihi-belli-oldu/haber/42348/tr', 'MEB duyurusu');
const YKS_KILAVUZ = dis('https://dokuman.osym.gov.tr/pdfdokuman/2026/YKS/basvuru_kilavuz06022026.pdf', 'ÖSYM 2026-YKS kılavuzu');
const YKS_TARIH = dis('https://osym.gov.tr/yks-19-20-haziran-2027de-yapilacak', 'ÖSYM duyurusu');

/** Net hesaplayıcı: her satır bir test; [ad, soru sayısı]. bolen: kaç yanlış bir doğruyu götürür. */
const netAraci = (id, testler, bolen) => ({ ham: `<div class="arac" id="${id}" data-bolen="${bolen}">
      <div class="about-table"><table>
        <thead><tr><th>Test</th><th>Doğru</th><th>Yanlış</th><th>Net</th></tr></thead>
        <tbody>
${testler.map(([ad, n], i) => `          <tr data-soru="${n}"><td>${ad} (${n})</td><td><input type="number" inputmode="numeric" min="0" max="${n}" id="${id}-d${i}" aria-label="${ad} doğru sayısı"></td><td><input type="number" inputmode="numeric" min="0" max="${n}" id="${id}-y${i}" aria-label="${ad} yanlış sayısı"></td><td class="net">0</td></tr>`).join('\n')}
        </tbody>
      </table></div>
      <p class="toplam" role="status">Toplam net: <b>0</b></p>
    </div>` });

const ARAC_STIL = `<style>
.arac{border:1px solid var(--border);border-radius:14px;padding:6px 16px 14px;margin:14px 0;}
.arac input{width:74px;min-height:44px;border:1.5px solid #8a94a8;border-radius:8px;padding:0 8px;font:700 16px 'Nunito',sans-serif;color:var(--text);background:#fff;}
.arac input:focus-visible{outline:3px solid #1a3fad;outline-offset:1px;}
.arac td.net{font-weight:800;font-variant-numeric:tabular-nums;}
.arac .toplam{font-size:17px;}
.arac tr.hata input{border-color:#c4161c;}
@media(max-width:480px){.arac{padding:4px 10px 12px;}.arac input{width:58px;}}
</style>`;
const ARAC_KOD = `<script>
document.querySelectorAll('.arac[data-bolen]').forEach(function(k){
  var b=+k.dataset.bolen,yaz=function(n){return n.toLocaleString('tr-TR',{maximumFractionDigits:2})};
  k.addEventListener('input',function(){
    var t=0,h=false;
    k.querySelectorAll('tr[data-soru]').forEach(function(r){
      var i=r.querySelectorAll('input'),d=Math.max(0,+i[0].value||0),y=Math.max(0,+i[1].value||0),f=d+y>+r.dataset.soru;
      r.classList.toggle('hata',f);h=h||f;var n=f?0:d-y/b;t+=n;r.querySelector('.net').textContent=f?'–':yaz(n);
    });
    k.querySelector('.toplam').innerHTML=h?'Kırmızı satırda doğru ve yanlış toplamı soru sayısını geçiyor.':'Toplam net: <b>'+yaz(t)+'</b>';
  });
});
</script>`;



const SAYFALAR = [
  {
    dosya: 'online-dershane-mi-yuz-yuze-mi', kisa: 'Online mı, yüz yüze mi?', etiket: 'Karar rehberi',
    baslik: 'Online Dershane mi, Yüz Yüze Dershane mi? Farkları',
    aciklama: 'Online dershane ile yüz yüze dershanenin farkları: yol, ders kaydı, dikkat, ücret ve takip. Hangisi kime uygun, kime uygun değil, nasıl denenir?',
    h1: 'Online dershane mi, yüz yüze dershane mi?',
    giris: 'Öğrenci evde sessiz bir yerde derse oturabiliyorsa canlı online dershane yol süresini geri verir ve kaçan dersi tekrar izletir. Evde çalışma ortamı yoksa ya da öğrenci ekran başında kopuyorsa yüz yüze dershane daha doğru olur. İki seçenekte de önce sınıf mevcuduna, öğretmene ve takibe bakın.',
    bolumler: [
      ['Temel farklar', [{ tablo: [['Konu', 'Yüz yüze dershane', 'Canlı online dershane'],
        ['Yol', 'Gidiş dönüş süresi ve servis gerekir', 'Yol yok; öğrenci evden bağlanır'],
        ['Kaçırılan ders', 'Çoğunlukla telafi dersi ya da not gerekir', 'Ders kaydı varsa sonradan izlenir'],
        ['Dikkat', 'Öğretmen sınıfı görür, telefon ortada değildir', 'Ev düzenine ve öğrencinin alışkanlığına bağlıdır'],
        ['Öğretmen seçimi', 'Oturduğunuz çevredeki kurumlarla sınırlıdır', 'Şehirden bağımsızdır'],
        ['Arkadaş ortamı', 'Teneffüs ve sınıf arkadaşlığı vardır', 'Küçük grupla sınırlıdır'],
        ['Ek giderler', 'Ulaşım ve yemek', 'Bilgisayar ya da tablet, düzgün internet']] },
        'Tablodaki farklar geneldir. Yüz yüze dershanede ders kaydı veren, online dershanede 40 kişilik sınıf açan kurumlar da var. O yüzden kurumun kendisine sormadan karar vermeyin.']],
      ['“Online” denince iki ayrı şey anlaşılıyor', [
        'Canlı online derste öğretmen o anda karşınızdadır, öğrenci sözünü kesip soru sorar. Video ders ise önceden çekilmiştir; öğrenci tek başına izler. Fiyatları da sonuçları da farklıdır. Bir teklif aldığınızda ilk sorunuz “Haftada kaç saat canlı ders var?” olsun.',
        'Bizde dersler canlıdır ve sınıflar en fazla 10 kişiliktir. Kayıtlar yalnız tekrar içindir.']],
      ['Online dershane kime uygun?', [{ liste: [
        'Okuldan geç çıkan, akşam yola vakit ayırmak istemeyen öğrenciye',
        'Oturduğu yerde istediği branşta öğretmen bulamayan aileye',
        'Dersi ikinci kez izleyince daha iyi anlayan öğrenciye',
        'Kalabalık sınıfta soru sormaktan çekinen öğrenciye']}]],
      ['Kime uygun değil?', [{ liste: [
        'Evde ders saatinde sessiz bir yer ayrılamıyorsa',
        'Öğrenci ders sırasında telefona ya da oyuna geçiyorsa ve evde bunu takip edecek kimse yoksa',
        'Okul dışında asıl ihtiyacı arkadaş ortamıysa',
        'İnternet bağlantısı sık kopuyorsa'] },
        `Bizim kurumumuz için bir sınır daha var: YKS’de canlı grubumuz yalnız sayısaldır. Eşit ağırlık ya da sözel hazırlanan öğrenciye tam program öneremiyoruz; ${a('/programlar/brans-dersleri.html', 'branş dersi')} veya ${a('/ozel-ders.html', 'birebir özel ders')} alabilir.`]],
      ['Üç günde nasıl karar verilir?', [
        'Karar vermenin en iyi yolu denemektir. Bizde 3 günlük ücretsiz deneme var, kredi kartı istenmez. Hangi kurumu denerseniz deneyin, üç günde şunlara bakın:',
        { liste: ['1. gün: Öğrenci derse kendi başına ve zamanında girdi mi?', '2. gün: Derste en az bir kez soru sordu mu, cevap alabildi mi?', '3. gün: Dersten sonra konuyu size iki cümleyle anlatabildi mi?'] },
        'Üçüne de “evet” diyorsanız online ders bu öğrenciyle yürür. İkisi “hayır”sa yüz yüze seçeneğe de bakın.']],
      ['İkisi birlikte olur mu?', [
        `Olur. Dershaneye giden öğrenci yalnız zorlandığı ders için online destek alabilir. ${a('/programlar/brans-dersleri.html', 'Branş derslerinde')} bir ders aylık ${ay('brans1')}. Aynı konuyu iki kurumdan birden dinletmek ise öğrencinin çalışma saatini yer; iki tam programı aynı anda önermiyoruz.`]],
    ],
    sss: [
      ['Online dershane verimli mi?', 'Öğrenciye göre değişir. Derse düzenli giren, soru soran ve ödevini yapan öğrencide verimlidir. Yalnız kayıt izleyip soru çözmeyen öğrencide verim düşer.'],
      ['Online dershane daha mı ucuz?', `Yol ve yemek gideri olmadığı için toplam masraf çoğunlukla azalır. Yine de her kurum farklıdır. Karşılaştırma yöntemi ve kendi ücretlerimiz ${a('/online-dershane-fiyatlari.html', 'ücret rehberinde')}.`],
      ['Telefondan derse girilir mi?', 'Girilir ama önermeyiz. Tahtadaki yazı ve şekiller küçük kalır; bilgisayar ya da tablet daha rahattır.'],
      ['Dönem ortasında yüz yüze dershaneden online’a geçilir mi?', `Geçilir. Bizde yalnız kalan ayların ücreti ödenir. Önce eski kurumunuzun iade koşulunu okuyun; bizimki ${a('/iade.html', 'İade ve İptal Politikası')} sayfasında.`],
    ],
    wa: 'Merhaba, online dershanenin çocuğuma uygun olup olmadığını sormak istiyorum.',
  },
  {
    dosya: 'online-dershane-fiyatlari', kisa: 'Online dershane fiyatları', etiket: 'Ücret rehberi',
    baslik: 'Online Dershane Fiyatları 2026–2027: LGS, YKS, Ara Sınıf',
    aciklama: `2026–2027 online dershane ücretlerimiz: LGS aylık ${ay('lgs')}, YKS ${ay('yks')}, ortaokul ${ay('ortaokul')}, lise ${ay('lise')}. Ders başına maliyet ve teklif karşılaştırma yöntemi.`,
    h1: 'Online dershane fiyatları 2026–2027',
    giris: `Online VIP Dershane’de 2026–2027 aylık ücretler: LGS ${ay('lgs')}, YKS ${ay('yks')}, 9-10-11. sınıf ${ay('lise')}, 5-6-7. sınıf ${ay('ortaokul')}, 3-4. sınıf ${ay('ilkokul')}, 2. sınıf ${ay('sinif2')}. Dönem içinde kayıt olan yalnız haziran sonuna kadar kalan ayları öder.`,
    bolumler: [
      ['Aylık ücret ve ders başına maliyet', [{ tablo: [['Program', 'Aylık', 'Haftada canlı ders', 'Ders başına'],
        [a('/programlar/ortaokul.html', '5-6-7. sınıf'), ay('ortaokul'), `${dersSaati(5)} ders`, dersBasi('ortaokul', 5)],
        [a('/programlar/lgs.html', '8. sınıf (LGS)'), ay('lgs'), `${dersSaati(8)} ders`, dersBasi('lgs', 8)],
        [a('/programlar/lise.html', '9 ve 10. sınıf'), ay('lise'), `${dersSaati(9)} ders`, dersBasi('lise', 9)],
        [a('/programlar/lise.html', '11. sınıf'), ay('lise'), `${dersSaati(11)} ders`, dersBasi('lise', 11)],
        [a('/programlar/yks.html', '12. sınıf ve mezun (YKS sayısal)'), ay('yks'), `${dersSaati('yks')} ders`, dersBasi('yks', 'yks')]] },
        'Bir ders 40 dakikadır. Ders sayıları Aralık 2026’daki örnek programlarımızdan, ders başına tutar ayda 4 hafta sayılarak hesaplandı. Rehberlik, etüt, deneme ve haftalık birebir koçluk bu sayıya katılmadı ama ücrete dahildir.',
        `${a('/programlar/ilkokul.html', '3-4. sınıf')} aylık ${ay('ilkokul')}, ${a('/programlar/sinif-2.html', '2. sınıf')} aylık ${ay('sinif2')}.`]],
      ['Yalnız bir ders ya da kısa süreli destek', [{ tablo: [['İhtiyaç', 'Seçenek', 'Ücret'],
        ['Bir ders, grupla', a('/programlar/brans-dersleri.html', 'Branş dersleri'), `1 branş aylık ${ay('brans1')}, 2 branş ${ay('brans2')}, 3 branş ${ay('brans3')}`],
        ['Bir ders, birebir', a('/ozel-ders.html', 'Özel ders'), `40 dakika ${tl(U['ders-1'].price)}; öğretmene göre değişir`],
        ['Yaklaşan yazılılar', a('/programlar/yazili.html', 'Yazılıya Hazırlık Kampı'), `${tl(U.yazili.price)} · 27 ders saati`],
        ['Paragraf netini artırmak', a('/programlar/paragraf-kampi.html', 'Paragraf Kampı'), `${tl(U.paragrafKampi.price)} · 8 ders saati`],
        ['Yalnız deneme', a('/deneme-kulubu', 'Deneme Kulübü'), 'Sınıfa göre değişir, sayfasında yazar']] }]],
      ['Dönem ortasında kaç para ödenir?', [
        `Dönem eylülde başlar, haziran sonunda biter: 10 ay. Ocakta başlayan LGS öğrencisi 6 ay öder, toplam ${tl(aylik('lgs') * 6)}. Geçmiş ayların ücreti istenmez. Taksit seçenekleri kartınızın bankasına göre değişir.`]],
      ['İki teklifi nasıl karşılaştırırsınız?', [
        'Yıllık toplam tek başına bir şey söylemez. Bir kurum 100 bin liraya haftada 6 saat, öteki 120 bin liraya haftada 12 saat ders veriyor olabilir. Şu üç adımı izleyin:',
        { liste: ['Yıllık toplamı, yıl boyunca yapılacak canlı ders sayısına bölün. Video kayıtlarını sayıya katmayın.',
          'Sınıf mevcudunu yanına yazın. Aynı ders ücretiyle 10 kişilik sınıf ile 30 kişilik sınıf aynı şey değildir.',
          'Dahil olmayanları ekleyin: kitap, deneme, koçluk, servis, yemek.'] },
        `Kitap ve yayın ücreti kurumdan kuruma değişir; bize kayıt olurken de sorun. Sorulacakların tam listesi ${a('/dershane-secerken-sorulacak-sorular.html', '12 soruda')}.`]],
      ['Neden başka kurumların fiyatını yazmadık?', [
        'Bağımsız ve güncel bir fiyat listesi bulamadık. İnternette yayımlanan aralıklar birbirini tutmuyor, çoğu da bir kurumun kendi derlemesi. Yanlış rakam vermek yerine yalnız kendi ücretimizi yazdık. Başka kurumun fiyatını yazılı teklif olarak kendisinden isteyin.']],
    ],
    sss: [
      ['LGS online dershane ücreti ne kadar?', `Bizde aylık ${ay('lgs')}. Haftada ${dersSaati(8)} canlı ders, cumartesi denemesi, pazar deneme tekrarı ve birebir koçluk dahildir.`],
      ['YKS online dershane ücreti ne kadar?', `Bizde aylık ${ay('yks')}. Sayısal grupta haftada ${dersSaati('yks')} canlı ders, hafta sonu iki deneme ve koçluk dahildir. Yalnız matematik ve geometri almak isteyenler için ${a('/programlar/yks-matematik-geometri.html', 'ayrı grup')} var.`],
      ['Ücretsiz denenebiliyor mu?', 'Evet. 3 gün ücretsizdir, kredi kartı istenmez.'],
      ['Vazgeçersek para iadesi var mı?', `Program başlamadan iptalde tamamı iade edilir. İlk hafta içinde kullanılan ders kadar kesinti yapılır. İlk haftadan sonra kalan süre üzerinden %20 idari kesinti yapılır, programın yarısından sonra iade yapılmaz. Ayrıntılar ${a('/iade.html', 'İade ve İptal Politikası')} sayfasında; yasal tüketici haklarınız saklıdır.`],
    ],
    wa: 'Merhaba, 2026–2027 ücretleri hakkında bilgi almak istiyorum.',
  },
  {
    dosya: 'dershane-secerken-sorulacak-sorular', kisa: 'Dershane seçerken 12 soru', etiket: 'Karar rehberi',
    baslik: 'Dershane Seçerken Sorulacak 12 Soru ve Cevaplarımız',
    aciklama: 'Dershane seçerken kuruma sorulacak 12 soru: sınıf mevcudu, canlı ders saati, öğretmen, koçluk, deneme, toplam ücret ve iade. Her soruda kendi cevabımız da var.',
    h1: 'Dershane seçerken sorulacak 12 soru',
    giris: 'Görüşmede reklam cümlesi değil, sayı isteyin: sınıfta kaç kişi var, haftada kaç saat canlı ders yapılıyor, vazgeçerseniz ne kadarı iade ediliyor? Aşağıdaki 12 soruyu görüştüğünüz her kuruma sorun. Her sorunun altında bizim cevabımız da yazıyor.',
    bolumler: [
      ['Ders ve öğretmen', [{ sorular: [
        ['1. Sınıfta en fazla kaç öğrenci olacak?', '“Küçük gruplar” yetmez; üst sınırı sorun.', 'En fazla 10 öğrenci.'],
        ['2. Haftada kaç saat canlı ders var?', 'Etüt, video ve deneme saatlerini ayrı söylemelerini isteyin.', `5-6-7. sınıfta ${dersSaati(5)}, LGS’de ${dersSaati(8)}, 9-10. sınıfta ${dersSaati(9)}, 11. sınıfta ${dersSaati(11)}, YKS sayısalda ${dersSaati('yks')} ders. Bir ders 40 dakika.`],
        ['3. Derse kim girecek?', 'Öğretmenin adını ve deneyimini kayıttan önce öğrenin.', `Öğretmenlerimizin adı, branşı ve deneyimi ${a('/kadromuz.html', 'Kadromuz')} sayfasında.`],
        ['4. Kaçırılan ders ne oluyor?', 'Kayıt mı var, telafi dersi mi, yalnız not mu?', 'Ders kaydedilir, öğrenci sonradan izler.']] }]],
      ['Takip', [{ sorular: [
        ['5. Koçluk görüşmesi ne sıklıkla ve birebir mi?', 'Toplu yapılan rehberlik dersi ile birebir görüşme farklıdır.', 'Her hafta, birebir.'],
        ['6. Deneme sonucu ile ne yapılıyor?', 'Yalnız puan listesi gönderiliyorsa öğrenci yanlışından bir şey öğrenmez.', 'LGS’de pazar günü deneme tekrarı, YKS’de aynı gün deneme analizi var. Sonuç koç görüşmesinde de ele alınır.'],
        ['7. Ders dışında takılınan soru sorulabiliyor mu?', 'Kime, nereden, hangi saatlerde sorulduğunu öğrenin.', 'LGS, lise ve YKS programlarında soru çözüm desteği var.'],
        ['8. Veli neyi, ne sıklıkla öğreniyor?', 'Devamsızlık, ödev ve deneme sonucu ayrı ayrı bildiriliyor mu?', 'Veliler düzenli bilgilendirilir; koça ve ekibe doğrudan yazabilirsiniz.']] }]],
      ['Ücret ve sözleşme', [{ sorular: [
        ['9. Toplam ücret ne kadar, neler dahil değil?', 'Kitap, deneme ve servis ayrı mı? Yazılı isteyin.', `Aylık ücretlerimiz ${a('/online-dershane-fiyatlari.html', 'ücret rehberinde')}. Kitap ve yayın için kayıt görüşmesinde bilgi isteyin.`],
        ['10. Vazgeçersek ne kadarı iade ediliyor?', 'Sözlü sözle yetinmeyin, sözleşmedeki maddeyi okuyun.', `Başlamadan önce tamamı iade edilir. İlk hafta içinde kullanılan ders kadar, ilk haftadan sonra kalan süreden %20 kesinti yapılır; programın yarısından sonra iade yapılmaz. Tam metin ${a('/iade.html', 'burada')}.`],
        ['11. Kayıttan önce derse girip deneyebilir miyiz?', 'Tanıtım toplantısı değil, gerçek bir ders isteyin.', '3 gün ücretsiz deneme var, kredi kartı istenmez.'],
        ['12. Bu program hangi öğrenciye uygun değil?', 'Bu soruya cevap veremeyen kurum herkesi kaydediyor demektir.', `Evde sessiz bir ders yeri olmayan ya da ekran başında kopan öğrenciye önermeyiz. YKS’de eşit ağırlık ve sözel grubumuz yok. Ayrıntısı ${a('/online-dershane-mi-yuz-yuze-mi.html', 'online ve yüz yüze karşılaştırmasında')}.`]] }]],
      ['Bu cümleleri duyunca durun', [{ liste: [
        '“Derece garantisi veriyoruz.” Sınav sonucunu hiçbir kurum garanti edemez.',
        '“Mevcut şu an az, sonra bakarız.” Üst sınır yazılı olmalı.',
        '“İade konusunda sorun çıkarmayız.” Sözleşmede yazmıyorsa geçerli saymayın.',
        '“Öğretmenimizi başlayınca tanırsınız.” Kim olduğunu önceden bilmek hakkınız.'] }]],
      ['Cevapları nasıl karşılaştırırsınız?', [
        'Her kurum için bir sayfa açın, 12 cevabı kısa yazın. Boş kalan ya da “değişir” diye geçiştirilen satırları sayın. İki kurum arasında kaldıysanız öğrencinin deneme dersinden sonra söylediğine bakın; derse girecek olan odur.']],
    ],
    sss: [
      ['Dershane seçimine ne zaman başlanmalı?', 'Dönem eylülde başladığı için yaz ayları en rahat zamandır. Dönem içinde de geçiş yapılabilir; o zaman kalan ay ücretini ve konu eksiğini sorun.'],
      ['Dershane mi, özel ders mi?', `Birden çok derste eksik varsa ve düzenli takip gerekiyorsa grup programı uygundur. Eksik tek derste toplanıyorsa ${a('/ozel-ders.html', 'özel ders')} daha hızlı sonuç verir.`],
      ['Çocuk istemiyorsa ne yapmalı?', 'Önce neyi istemediğini sorun: yorgunluk mu, kalabalık mı, öğretmen mi? Karara onu da katın. Deneme dersine birlikte girip sonra konuşmak ikna etmeye çalışmaktan iyidir.'],
    ],
    wa: 'Merhaba, dershane seçiyoruz. Sorularım var.',
  },
  {
    dosya: 'lgs-2027-rehberi', kisa: 'LGS 2027 rehberi', etiket: 'LGS 2027', arac: true,
    baslik: 'LGS 2027 Rehberi: Tarih, Konular, Net Hesaplama, Plan',
    aciklama: 'LGS 2027 ne zaman, kaç soru, hangi ders kaç katsayı? Sınav takvimi, 8. sınıf konuları, net hesaplama aracı ve hazirana kadar aylık çalışma planı.',
    h1: 'LGS 2027 rehberi: tarih, konular, net hesaplama ve çalışma planı',
    giris: `LGS 13 Haziran 2027 Pazar günü yapılacak (${LGS_TARIH}). 2026’da sınav 90 soruydu ve üç yanlış bir doğruyu götürüyordu. Türkçe, matematik ve fenin katsayısı 4, diğer üç dersin 1’di. 2027 kılavuzu ${GUNCEL_YAZI} itibarıyla yayımlanmadı; yayımlanınca bu sayfayı yenileyeceğiz.`,
    bolumler: [
      ['LGS 2027 takvimi', [{ tablo: [['Adım', '2027', '2026’da ne zamandı?'],
        ['Başvuru', 'Henüz açıklanmadı', '23 Mart – 10 Nisan'], ['Giriş belgesi', 'Henüz açıklanmadı', '3 Haziran'],
        ['Sınav', '13 Haziran 2027 Pazar', '13 Haziran Cumartesi'], ['Sonuç', 'Henüz açıklanmadı', '10 Temmuz']] },
        `Sağdaki sütun geçen yılın takvimidir, tahmin değildir (${LGS_KILAVUZ}). Başvuru isteğe bağlıdır; sınavla öğrenci alan liseleri düşünmeyen öğrenci girmek zorunda değildir.`]],
      ['Hangi dersten kaç soru var, katsayısı kaç?', [{ tablo: [['Oturum', 'Ders', 'Soru', 'Katsayı'],
        ['1. oturum, 75 dakika', 'Türkçe', '20', '4'], ['1. oturum', 'T.C. İnkılap Tarihi ve Atatürkçülük', '10', '1'], ['1. oturum', 'Din Kültürü ve Ahlak Bilgisi', '10', '1'], ['1. oturum', 'Yabancı Dil', '10', '1'],
        ['2. oturum, 80 dakika', 'Matematik', '20', '4'], ['2. oturum', 'Fen Bilimleri', '20', '4']] },
        'Katsayıların toplamı 15. Bunun 12’si Türkçe, matematik ve fenden gelir. Çalışma saatinin çoğunu bu üç derse ayırmak doğrudur. Öteki üç dersi bırakmak ise değildir: 30 soru oradan gelir.']],
      ['LGS net hesaplama', [
        'Doğru ve yanlış sayılarını yazın. Net, doğru sayısından yanlışın üçte biri çıkarılarak bulunur. Boş bırakılan soru neti değiştirmez.',
        netAraci('lgs-net', [['Türkçe', 20], ['İnkılap Tarihi', 10], ['Din Kültürü', 10], ['Yabancı Dil', 10], ['Matematik', 20], ['Fen Bilimleri', 20]], 3),
        'Bu araç puan vermez. LGS puanı, netinizin o yıl sınava giren bütün öğrencilerin ortalamasına göre nerede durduğuna bakılarak 100 ile 500 arasında hesaplanır. Ortalama sınavdan önce bilinmez. Sınavdan önce “şu net şu puan eder” diyen her hesap tahmindir.']],
      ['8. sınıf LGS konuları', [
        'Sorular 8. sınıf öğretim programından gelir. Üniteler okulda işlendikleri sırayla şöyle:',
        { tablo: [['Ders', 'Konular'],
          ['Türkçe', 'Sözcükte, cümlede ve paragrafta anlam; fiilimsiler, cümlenin ögeleri, cümle türleri, fiilde çatı, anlatım bozukluğu; söz sanatları, yazım ve noktalama'],
          ['Matematik', 'Çarpanlar ve katlar, üslü ifadeler, kareköklü ifadeler, veri analizi, olasılık, cebirsel ifadeler ve özdeşlikler, doğrusal denklemler, eşitsizlikler, üçgenler, eşlik ve benzerlik, dönüşüm geometrisi, geometrik cisimler'],
          ['Fen Bilimleri', 'Mevsimler ve iklim, DNA ve genetik kod, basınç, madde ve endüstri, basit makineler, enerji dönüşümleri ve çevre bilimi, elektrik yükleri ve elektrik enerjisi'],
          ['İnkılap Tarihi', 'Bir Kahraman Doğuyor, Millî Uyanış, Ya İstiklal Ya Ölüm, Atatürkçülük ve Çağdaşlaşan Türkiye, Demokratikleşme Çabaları, Atatürk Dönemi Dış Politika, Atatürk’ün Ölümü ve Sonrası'],
          ['Din Kültürü', 'Kader inancı, zekât ve sadaka, din ve hayat, Hz. Muhammed’in örnekliği, Kur’an-ı Kerim ve özellikleri'],
          ['İngilizce', 'Friendship, Teen Life, In the Kitchen, On the Phone, The Internet, Adventures, Tourism, Chores, Science, Natural Forces']] },
        `Bu konulardan hazırladığımız cevap anahtarlı ${a('/yazili-sorulari', '8. sınıf yazılı soruları')} ücretsiz.`]],
      ['Hazirana kadar çalışma planı', [{ tablo: [['Dönem', 'Ne yapılır?'],
        ['Ocak – şubat', 'Birinci dönem konularının eksik listesi çıkarılır. Yarıyıl tatilinde her gün bir eksik konu bitirilir. Haftada 1 deneme.'],
        ['Mart – nisan', 'İkinci dönem konuları okulla birlikte yürür. Her hafta iki eski konu soru çözerek tekrar edilir. Haftada 1 deneme ve yanlış defteri.'],
        ['Mayıs', 'Bütün konulardan karışık soru. Haftada 2 deneme; biri gerçek sınav saatinde, 09.30’da.'],
        ['Haziranın ilk iki haftası', 'Yeni kaynak açılmaz. Yanlış defteri ve çıkmış sorular. Uyku saati sınav gününe göre ayarlanır.']] },
        'Plan herkese aynı uymaz. Matematikte 5 neti olan öğrenciyle 15 neti olan öğrencinin ocak ayı farklı geçer. Son iki denemede en çok yanlış yapılan üç konuyu yazmak iyi bir başlangıçtır.']],
      ['LGS’ye bizimle hazırlanmak', [
        `${a('/programlar/lgs.html', 'LGS Hazırlık Programı')} altı dersin hepsini canlı işler: haftada ${dersSaati(8)} ders, cumartesi deneme, pazar deneme tekrarı ve haftalık birebir koçluk. Sınıf en fazla 10 kişi, ücret aylık ${ay('lgs')}. Yalnız deneme çözmek isteyenler için ${a('/deneme-kulubu/lgs', 'LGS Deneme Kulübü')} var. Ders saatleri ${a('/8-sinif-online-ders.html', '8. sınıf sayfasında')}.`]],
    ],
    sss: [
      ['LGS’ye girmek zorunlu mu?', 'Hayır, başvuru isteğe bağlıdır. Sınav yalnız sınavla öğrenci alan liselere yerleşmek için gerekir.'],
      ['LGS’de kaç yanlış bir doğruyu götürür?', '2026 kılavuzuna göre üç yanlış bir doğruyu götürür. Hesap her ders için ayrı yapılır.'],
      ['Okul notları LGS puanını etkiler mi?', '2026 kılavuzunda merkezî sınav puanı yalnız sınavdaki testlerden hesaplanıyor. Yine de yazılılar aynı konulardan geldiği için sınav hazırlığının parçasıdır.'],
      ['LGS 2027 Maarif Modeli’ne göre mi olacak?', '2026–2027’de 8. sınıflar Maarif Modeli’ne geçmedi; önceki öğretim programını kullanıyor.'],
      ['Bir oturuma girmezsem ne olur?', '2026 kılavuzuna göre iki oturumdan birine katılmayan öğrencinin merkezî sınav puanı hesaplanmaz.'],
    ],
    wa: 'Merhaba, LGS 2027 hazırlığı hakkında bilgi almak istiyorum.',
  },
  {
    dosya: 'yks-2027-rehberi', kisa: 'YKS 2027 rehberi', etiket: 'YKS 2027', arac: true,
    baslik: 'YKS 2027 Rehberi: Takvim, TYT–AYT, Net ve OBP Hesaplama',
    aciklama: 'YKS 2027 başvuru, sınav ve sonuç tarihleri; TYT ve AYT soru sayıları, puan türü ağırlıkları, TYT net ve OBP hesaplama, hazirana kadar çalışma planı.',
    h1: 'YKS 2027 rehberi: takvim, soru sayıları, net ve OBP hesaplama',
    giris: `YKS 2027’de TYT 19 Haziran Cumartesi, AYT ve YDT 20 Haziran Pazar günü yapılacak. Başvurular 4 Şubat – 2 Mart arasında, sonuçlar 21 Temmuz’da (${YKS_TARIH}). Aşağıdaki soru sayıları ve ağırlıklar 2026 kılavuzundandır; 2027 kılavuzu çıkınca yenileyeceğiz.`,
    bolumler: [
      ['YKS 2027 takvimi', [{ tablo: [['Adım', 'Tarih'], ['Başvuru', '4 Şubat – 2 Mart 2027'], ['TYT', '19 Haziran 2027 Cumartesi'], ['AYT ve YDT', '20 Haziran 2027 Pazar'], ['Sonuçlar', '21 Temmuz 2027']] },
        'Başvuru ücreti, oturum saatleri ve geç başvuru günleri için kılavuzu bekleyin.']],
      ['Oturumlar, soru sayıları ve süre', [{ tablo: [['Oturum', 'Testler', 'Soru', 'Süre'],
        ['TYT', 'Türkçe 40, sosyal 20, temel matematik 40, fen 20', '120', '165 dakika'],
        ['AYT', 'Edebiyat–sosyal 1: 40, sosyal 2: 40, matematik 40, fen 40', '160', '180 dakika'],
        ['YDT', 'Yabancı dil', '80', '120 dakika']] },
        'AYT’de bütün testler çözülmez. Sayısal öğrencisi matematik ve fen testlerini, yani 80 soruyu cevaplar. TYT feni 7 fizik, 7 kimya, 6 biyoloji; AYT feni 14 fizik, 13 kimya, 13 biyoloji sorusudur.']],
      ['Hangi test puanın yüzde kaçı?', [{ tablo: [['Puan', 'TYT', 'AYT / YDT'],
        ['TYT', 'Türkçe 33, matematik 33, sosyal 17, fen 17', '–'],
        ['Sayısal', '40', 'Matematik 30, fizik 10, kimya 10, biyoloji 10'],
        ['Eşit ağırlık', '40', 'Matematik 30, edebiyat 18, tarih-1 7, coğrafya-1 5'],
        ['Sözel', '40', 'Edebiyat 18, tarih-1 7, coğrafya-1 5, tarih-2 8, coğrafya-2 8, felsefe grubu 9, din kültürü 5'],
        ['Dil', '40', 'Yabancı dil 60']] },
        `Kaynak: ${YKS_KILAVUZ}, Tablo 1C ve 1E. Sayısalda AYT matematik tek başına, üç fen dersinin toplamı kadar ağırlık taşır. TYT de puanın yüzde 40’ıdır; AYT’ye geçince TYT denemesini bırakmayın.`]],
      ['TYT net hesaplama', [
        'YKS’de dört yanlış bir doğruyu götürür. Doğru ve yanlış sayılarınızı yazın:',
        netAraci('tyt-net', [['Türkçe', 40], ['Sosyal Bilimler', 20], ['Temel Matematik', 40], ['Fen Bilimleri', 20]], 4),
        'TYT puanının hesaplanması için Türkçe veya temel matematikten en az 0,5 net gerekir. Kesin puanı bu araç söylemez, çünkü puan o yıl sınava giren son sınıf öğrencilerinin ortalamasına göre hesaplanır.']],
      ['OBP hesaplama: okul notu kaç puan getirir?', [
        'Diploma notunuz 5 ile çarpılır, okul puanı (OBP) bulunur. Onun da 0,12 katı sınav puanınıza eklenir. Kısacası diploma notunun her 1 puanı yerleştirme puanına 0,6 katar.',
        { tablo: [['Diploma notu', 'OBP', 'Eklenen puan'], ['70', '350', '42'], ['80', '400', '48'], ['90', '450', '54'], ['100', '500', '60']] },
        'Geçen yıl YKS puanıyla bir programa yerleşenlerde bu katsayı yarıya iner. 2027 için kılavuzu kontrol edin.']],
      ['Hazirana kadar çalışma planı (sayısal)', [{ tablo: [['Dönem', 'Ne yapılır?'],
        ['Ocak – şubat', 'TYT eksik listesi kapatılır. AYT matematik ve fizikte haftada en az iki yeni konu. Haftada 1 TYT denemesi. 2 Mart’a kadar başvuru yapılır.'],
        ['Mart – nisan', 'AYT konuları bitirilir. Haftada 1 TYT, 1 AYT denemesi. Her denemeden sonra aynı gün yanlış analizi.'],
        ['Mayıs', 'Çıkmış sorular ve karışık test. Haftada 2 TYT, 1–2 AYT; biri gerçek sınav saatinde.'],
        ['Haziranın ilk iki haftası', 'Yeni kaynak açılmaz. Formül ve yanlış tekrarı, son hafta deneme sayısı azaltılır.']] },
        `Mezunsanız planın başlangıcı farklıdır; geçen yılın sonuç belgesinden başlayın. Ayrıntısı ${a('/mezun-online-yks.html', 'mezun sayfasında')}.`]],
      ['YKS’ye bizimle hazırlanmak', [
        `${a('/programlar/yks.html', 'YKS TYT–AYT Programı')} sayısal öğrenciler içindir: haftada ${dersSaati('yks')} canlı ders, hafta sonu iki deneme ve analizi, haftalık birebir koçluk. Sınıf en fazla 10 kişi, ücret aylık ${ay('yks')}. Eşit ağırlık ve sözel için şu an grubumuz yok; bu alanlarda ${a('/programlar/brans-dersleri.html', 'branş dersi')} ve ${a('/ozel-ders.html', 'özel ders')} veriyoruz. Örnek ders saatleri ${a('/12-sinif-online-ders.html', '12. sınıf sayfasında')}.`]],
    ],
    sss: [
      ['YKS’de kaç yanlış bir doğruyu götürür?', '2026 kılavuzuna göre dört yanlış bir doğruyu götürür. Hesap her test için ayrı yapılır.'],
      ['YKS’de baraj var mı?', '2026 kılavuzunda lisans tercihi için ilgili puanın hesaplanmış olması yetiyor. Tıp ve hukuk gibi bazı programlarda ayrıca başarı sırası koşulu var; tercih kılavuzundan kontrol edin.'],
      ['AYT’ye girmeden üniversiteye yerleşilir mi?', 'TYT puanıyla ön lisans programlarını tercih edebilirsiniz. Merkezî yerleştirmeyle öğrenci alan lisans programları için AYT ya da YDT gerekir.'],
      ['TYT’siz AYT geçerli mi?', 'Hayır. TYT puanı hesaplanmayan adayın sayısal, eşit ağırlık, sözel ve dil puanı da hesaplanmaz.'],
      ['Ocakta başlamak geç mi?', 'Geç değil ama bütün konular bitmeyebilir. Önce en çok puan getirecek eksikler seçilir. Kimse size bütün konuları yetiştirme sözü vermemeli.'],
    ],
    wa: 'Merhaba, YKS 2027 hazırlığı hakkında bilgi almak istiyorum.',
  },
];
for (const s of SAYFALAR) s.aciklama = s.aciklama.replace(/\u00a0/g, ' ');
const ADLAR = SAYFALAR.map((s) => s.dosya);

const duz = (h) => h.replace(/<[^>]+>/g, '');
const wa = (t) => `https://wa.me/905061877494?text=${encodeURIComponent(t)}`;
const tablo = ([bas, ...sat]) => `<div class="about-table"><table>
      <thead><tr>${bas.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
      <tbody>
${sat.map((r) => `        <tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table></div>`;
const parca = (p) => {
  if (typeof p === 'string') return `<p>${p}</p>`;
  if (p.tablo) return tablo(p.tablo);
  if (p.liste) return `<ul>\n${p.liste.map((x) => `      <li>${x}</li>`).join('\n')}\n    </ul>`;
  if (p.sorular) return p.sorular.map(([q, neden, biz]) => `<h3>${q}</h3>\n    <p>${neden}</p>\n    <p><b>Bizim cevabımız:</b> ${biz}</p>`).join('\n    ');
  return p.ham;
};

function sayfa(s) {
  const url = `${SITE}${s.dosya}.html`;
  const kalip = oku(`${KALIP}.html`);
  let bas = kalip.slice(0, kalip.indexOf('<main>'));
  const son = kalip.slice(kalip.indexOf('</main>'));
  const eslesen = (re, y) => { if (!re.test(bas)) throw new Error(`${s.dosya}: kalıpta yok ${re}`); bas = bas.replace(re, () => y); };
  eslesen(/<title>[^<]*<\/title>/, `<title>${s.baslik}</title>`);
  eslesen(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${s.aciklama}">`);
  eslesen(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  eslesen(/(?<=<meta property="og:url" content=")[^"]*/, url);
  eslesen(/(?<=<meta property="og:title" content=")[^"]*/, s.baslik);
  eslesen(/(?<=<meta property="og:description" content=")[^"]*/, s.aciklama);
  eslesen(/(?<=<meta property="og:image" content=")[^"]*/, `${SITE}assets/img/paylasim/${s.dosya}.jpg?v=20261225`);
  const ld = JSON.parse(bas.match(/id="ovd-ld">([\s\S]*?)<\/script>/)[1]);
  const kurum = ld['@graph'][0];
  const ref = { '@id': kurum['@id'] };
  ld['@graph'] = [kurum,
    { '@type': 'Article', headline: s.h1, description: s.aciklama, mainEntityOfPage: url, url, inLanguage: 'tr-TR', image: `${SITE}assets/img/paylasim/${s.dosya}.jpg`, datePublished: GUNCEL, dateModified: GUNCEL, author: ref, publisher: ref },
    { '@type': 'FAQPage', '@id': `${url}#sss`, inLanguage: 'tr-TR', mainEntity: s.sss.map(([q, c]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: duz(c) } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['Ana Sayfa', SITE], [s.kisa, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  eslesen(/(?<=id="ovd-ld">)[\s\S]*?(?=<\/script>)/, JSON.stringify(ld).replace(/</g, '\\u003c'));
  bas = bas.replace('</head>', () => '<style>.about-lead a{color:var(--navy);text-decoration:underline;}</style>\n</head>');
  if (s.arac) bas = bas.replace('</head>', () => `${ARAC_STIL}\n</head>`);

  const dugme = `<p class="topic-cta"><a class="btn-primary" style="background:#0b7a43" href="${wa(s.wa)}" target="_blank" rel="noopener">WhatsApp’tan Sor</a> <a class="btn-primary" href="/?deneme=1">Ücretsiz Dene</a></p>`;
  return `${bas}<main>
<section class="hero">
  <div class="container">
    <div class="sec-label">${s.etiket}</div>
    <h1>${s.h1}</h1>
    <p class="lead about-lead">${s.giris}</p>
    <p class="lead">Son güncelleme: <time datetime="${GUNCEL}">${GUNCEL_YAZI}</time></p>
  </div>
</section>
<section class="section about">
  <div class="container">
    ${s.bolumler.map(([b, ps]) => `<h2>${b}</h2>\n    ${ps.map(parca).join('\n    ')}`).join('\n    ')}
    <h2>Sık sorulan sorular</h2>
    ${s.sss.map(([q, c]) => `<h3>${q}</h3>\n    <p>${c}</p>`).join('\n    ')}
    ${dugme}
    <p style="margin-top:28px;">Diğer rehberler: ${SAYFALAR.filter((x) => x !== s).map((x) => a(`/${x.dosya}.html`, x.kisa)).join(' · ')}</p>
  </div>
</section>
${s.arac ? `${ARAC_KOD}\n` : ''}${son}`;
}

module.exports = { ADLAR, SAYFALAR, sayfa, duz };

if (require.main === module) {
  for (const s of SAYFALAR) {
    const p = path.join(KOK, `${s.dosya}.html`);
    const crlf = fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('\r\n');
    const h = sayfa(s);
    fs.writeFileSync(p, crlf ? h.replace(/\n/g, '\r\n') : h);
  }
  console.log(`${SAYFALAR.length} rehber sayfası yazıldı`);
}
