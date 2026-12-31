(function (global) {
  var PRODUCTS = {
    lgs: {
      id: 'lgs',
      dynamicAcademicPricing: true,
      name: 'LGS Hazırlık',
      subtitle: '8. Sınıf · Yıllık program',
      price: 120000,
      listPrice: 171429,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/lgs.html',
    },
    yks: {
      id: 'yks',
      dynamicAcademicPricing: true,
      name: 'YKS TYT-AYT Hazırlık',
      subtitle: 'Üniversite · Yıllık program',
      price: 119000,
      listPrice: 170000,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/yks.html',
    },
    ortaokul: {
      id: 'ortaokul',
      dynamicAcademicPricing: true,
      name: '5-6-7. Sınıf VIP Paketi',
      subtitle: 'Ortaokul · Yıllık program',
      price: 98000,
      listPrice: 140000,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/ortaokul.html',
    },
    lise: {
      id: 'lise',
      dynamicAcademicPricing: true,
      name: '9-10-11. Sınıf Programı',
      subtitle: 'Lise · Yıllık program',
      price: 112000,
      listPrice: 160000,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/lise.html',
    },
    ilkokul: {
      id: 'ilkokul',
      dynamicAcademicPricing: true,
      name: '3-4. Sınıf Programı',
      subtitle: 'İlkokul · Yıllık program',
      price: 84000,
      listPrice: 120000,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/ilkokul.html',
    },
    sinif2: {
      id: 'sinif2',
      dynamicAcademicPricing: true,
      name: '2. Sınıf Canlı Dönem Programı',
      subtitle: 'İlkokul 2. Sınıf · Yıllık paket',
      price: 59900,
      period: 'yıl',
      educationMonths: 10,
      slug: 'programlar/sinif-2.html',
    },
    yksMatGeo: {
      id: 'yksMatGeo',
      name: 'YKS Matematik & Geometri VIP Grup',
      subtitle: 'YKS 2027 · 4 saat/hafta · Sınava kadar',
      price: 44900,
      period: 'dönem',
      educationMonths: 9,
      // 44.900 / 9 = 4.988,9 → aylık 4.990₺ gösterilir; toplam 44.900₺ kalır
      monthlyRoundTo: 10,
      slug: 'programlar/yks-matematik-geometri.html',
    },
    brans1: {
      id: 'brans1',
      dynamicAcademicPricing: true,
      name: 'VIP Branş Dersleri — 1 Branş',
      subtitle: '10 aylık eğitim programı · 1 branş',
      price: 25000,
      period: 'yıl',
      educationMonths: 10,
      branchCount: 1,
      slug: 'programlar/brans-dersleri.html',
    },
    brans2: {
      id: 'brans2',
      dynamicAcademicPricing: true,
      name: 'VIP Branş Dersleri — 2 Branş',
      subtitle: '10 aylık eğitim programı · 2 branş',
      price: 40000,
      period: 'yıl',
      educationMonths: 10,
      branchCount: 2,
      slug: 'programlar/brans-dersleri.html',
    },
    brans3: {
      id: 'brans3',
      dynamicAcademicPricing: true,
      name: 'VIP Branş Dersleri — 3 Branş',
      subtitle: '10 aylık eğitim programı · 3 branş',
      price: 50000,
      period: 'yıl',
      educationMonths: 10,
      branchCount: 3,
      slug: 'programlar/brans-dersleri.html',
    },
    kamplar: {
      id: 'kamplar',
      name: 'Yaz Kampları',
      subtitle: 'Temmuz-Ağustos · Kamp programı',
      price: 5000,
      period: 'kamp',
      slug: 'programlar/kamplar.html',
    },
    kamp9Hazirlik: {
      id: 'kamp9Hazirlik',
      name: '9. Sınıfa Hazırlık Kampı',
      subtitle: '4 hafta · 20 saat matematik · 3 Ağustos',
      price: 5000,
      period: 'kamp',
      slug: 'programlar/kamp-9-hazirlik.html',
    },
    kampLgs: {
      id: 'kampLgs',
      name: 'LGS Yaz Kampı',
      subtitle: '8. Sınıf · 9 haftalık kamp',
      price: 24000,
      period: 'kamp',
      slug: 'programlar/kamp-lgs.html',
    },
    kamp56: {
      id: 'kamp56',
      name: "5'ten 6. Sınıfa Geçenler Yaz Kampı",
      subtitle: '5-6. Sınıf · 9 haftalık kamp',
      price: 24000,
      period: 'kamp',
      slug: 'programlar/kamp-56.html',
    },
    kamp910: {
      id: 'kamp910',
      name: "9'dan 10'a Geçenler Yaz Kampı",
      subtitle: 'Lise geçiş · 9 haftalık kamp',
      price: 24000,
      period: 'kamp',
      slug: 'programlar/kamp-910.html',
    },
    kampMaarifTyt: {
      id: 'kampMaarifTyt',
      name: "Maarif Model TYT Yaz Kampı",
      subtitle: '10-11. sınıf · 9 haftalık kamp',
      price: 24000,
      period: 'kamp',
      slug: 'programlar/kamp-maarif-tyt.html',
    },
    kampTyt: {
      id: 'kampTyt',
      name: "11'den 12'ye TYT Yaz Kampı",
      subtitle: 'TYT hızlandırma · 9 haftalık kamp',
      price: 24000,
      period: 'kamp',
      slug: 'programlar/kamp-tyt.html',
    },
    // Yazılıya Hazırlık Kampı. 'yazili' id'si eski sepetlerde duruyor olabilir;
    // kaldırılirsa odeme 'Gecersiz urun' hatasi verir, lise tek donem olarak korunuyor.
    yazili: {
      id: 'yazili',
      name: 'Yazılıya Hazırlık Kampı — Lise',
      subtitle: '9-10-11. Sınıf · tek dönem · 27 ders saati',
      price: 3500,
      period: 'dönem',
      slug: 'programlar/yazili.html',
      chooseOnPage: 'programlar/yazili.html#fiyatlar',
    },
    paragrafKampi: {
      id: 'paragrafKampi',
      name: 'Paragraf Kampı',
      subtitle: 'LGS · YKS · 8 ders saati · 10 kişilik grup',
      price: 5000,
      listPrice: 7500,
      period: 'kamp',
      slug: 'programlar/paragraf-kampi.html',
    },
    araTatilMatematik: {
      id: 'araTatilMatematik',
      name: 'Ara Tatil Matematik Kampı',
      subtitle: '17-21 Kasım · 10 ders · 4 deneme',
      price: 7500,
      listPrice: 10000,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    araTatilParagraf: {
      id: 'araTatilParagraf',
      name: 'Ara Tatil Paragraf Teknikleri Kampı',
      subtitle: '17-20 Kasım · 7-8. Sınıf · 8 ders',
      price: 7500,
      listPrice: 10000,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    yksParagrafSifreleri: {
      id: 'yksParagrafSifreleri',
      name: 'YKS Paragrafın Şifreleri Kampı',
      subtitle: '22-31 Ocak · 8 saat · en fazla 10 kişi',
      price: 7500,
      listPrice: 10000,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    yksProblemSifreleri: {
      id: 'yksProblemSifreleri',
      name: 'YKS Problemlerin Şifreleri Kampı',
      subtitle: '22 Ocak - 7 Şubat · 12 saat · en fazla 10 kişi',
      price: 7500,
      listPrice: 10000,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    yksSifrelerPaket: {
      id: 'yksSifrelerPaket',
      name: 'YKS Şifreler Paketi (2 kamp)',
      subtitle: 'Paragraf + Problemler · 22 Ocak - 7 Şubat · 20 saat',
      price: 10000,
      listPrice: 15000,
      period: 'paket',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    araTatil7Paragraf: {
      id: 'araTatil7Paragraf',
      name: '7. Sınıf Paragraf Kampı',
      subtitle: '22-31 Ocak · 8 ders saati · en fazla 10 kişi',
      price: 5000,
      listPrice: 7500,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    araTatil8Paragraf: {
      id: 'araTatil8Paragraf',
      name: '8. Sınıf LGS Paragraf Kampı',
      subtitle: '22-31 Ocak · 8 ders saati · en fazla 10 kişi',
      price: 5000,
      listPrice: 7500,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    araTatil8Matematik: {
      id: 'araTatil8Matematik',
      name: '8. Sınıf LGS Matematik Kampı',
      subtitle: '22 Ocak - 7 Şubat · 12 ders saati · en fazla 10 kişi',
      price: 6000,
      listPrice: 9000,
      period: 'kamp',
      slug: 'programlar/lgs-matematik-kampi.html',
      chooseOnPage: 'programlar/lgs-matematik-kampi.html#fiyatlar',
    },
    araTatilLiseMatematik: {
      id: 'araTatilLiseMatematik',
      name: '9-10-11. Sınıf Matematik Kampı',
      subtitle: '22-31 Ocak · 6-8 ders saati · en fazla 10 kişi',
      price: 5000,
      listPrice: 7500,
      period: 'kamp',
      slug: 'programlar/ara-tatil-kamplari.html',
      chooseOnPage: 'programlar/ara-tatil-kamplari.html#fiyatlar',
    },
    yaziliOrtaokul: {
      id: 'yaziliOrtaokul',
      name: 'Yazılıya Hazırlık Kampı — Ortaokul',
      subtitle: '5-6-7. Sınıf · tek dönem · 27 ders saati',
      price: 3500,
      period: 'dönem',
      slug: 'programlar/yazili.html',
      chooseOnPage: 'programlar/yazili.html#fiyatlar',
    },
    yaziliLisePaket: {
      id: 'yaziliLisePaket',
      name: 'Yazılıya Hazırlık Kampı — Lise · 3 Dönem',
      subtitle: '9-10-11. Sınıf · üç yazılı dönemi',
      price: 7990,
      period: 'paket',
      slug: 'programlar/yazili.html',
      chooseOnPage: 'programlar/yazili.html#fiyatlar',
    },
    yaziliOrtaokulPaket: {
      id: 'yaziliOrtaokulPaket',
      name: 'Yazılıya Hazırlık Kampı — Ortaokul · 3 Dönem',
      subtitle: '5-6-7-8. Sınıf · üç yazılı dönemi',
      price: 7990,
      period: 'paket',
      slug: 'programlar/yazili.html',
      chooseOnPage: 'programlar/yazili.html#fiyatlar',
    },
    deneme3: {
      id: 'deneme3',
      name: '3. Sınıf Deneme Kulübü',
      subtitle: 'Canlı gözetimli deneme · 2026-2027',
      price: 6000,
      period: 'sezon',
      slug: 'deneme-kulubu/3-sinif.html',
    },
    deneme4: {
      id: 'deneme4',
      name: '4. Sınıf Deneme Kulübü',
      subtitle: 'Canlı gözetimli deneme · 2026-2027',
      price: 6000,
      period: 'sezon',
      slug: 'deneme-kulubu/4-sinif.html',
    },
    deneme5: {
      id: 'deneme5',
      name: '5. Sınıf Deneme Kulübü',
      subtitle: '21 deneme · canlı gözetimli',
      price: 10000,
      period: 'sezon',
      slug: 'deneme-kulubu/5-sinif.html',
    },
    deneme6: {
      id: 'deneme6',
      name: '6. Sınıf Deneme Kulübü',
      subtitle: '21 deneme · canlı gözetimli',
      price: 10000,
      period: 'sezon',
      slug: 'deneme-kulubu/6-sinif.html',
    },
    deneme7: {
      id: 'deneme7',
      name: '7. Sınıf Deneme Kulübü',
      subtitle: '21 deneme · canlı gözetimli',
      price: 10000,
      period: 'sezon',
      slug: 'deneme-kulubu/7-sinif.html',
    },
    denemeLgs: {
      id: 'denemeLgs',
      name: 'LGS Deneme Kulübü',
      subtitle: '55 deneme · canlı gözetimli',
      price: 16500,
      period: 'sezon',
      slug: 'deneme-kulubu/lgs.html',
    },
    deneme9: {
      id: 'deneme9',
      name: '9. Sınıf Deneme Kulübü',
      subtitle: '18 deneme · canlı gözetimli',
      price: 11000,
      period: 'sezon',
      slug: 'deneme-kulubu/9-sinif.html',
    },
    deneme10: {
      id: 'deneme10',
      name: '10. Sınıf Deneme Kulübü',
      subtitle: '18 deneme · canlı gözetimli',
      price: 11000,
      period: 'sezon',
      slug: 'deneme-kulubu/10-sinif.html',
    },
    deneme11: {
      id: 'deneme11',
      name: '11. Sınıf Deneme Kulübü',
      subtitle: '27 deneme · canlı gözetimli',
      price: 11000,
      period: 'sezon',
      slug: 'deneme-kulubu/11-sinif.html',
    },
    denemeYks: {
      id: 'denemeYks',
      name: 'YKS Deneme Kulübü',
      subtitle: '54 deneme · TYT ve AYT',
      price: 16500,
      period: 'sezon',
      slug: 'deneme-kulubu/yks.html',
    },
    // digital: online paket, kargo adresi istenmez
    yosDeneme: {
      id: 'yosDeneme',
      name: 'YÖS Deneme Kulübü',
      subtitle: '13 online deneme · 9 Ocak - 3 Nisan',
      price: 5500,
      digital: true,
      period: 'paket',
      slug: 'deneme-kulubu/yos.html',
    },
    kitap: {
      id: 'kitap',
      name: 'Kitap Atölyesi',
      subtitle: '8 haftalık program',
      price: 12000,
      period: 'program',
      slug: 'kitap-atolyesi.html',
    },
    start: {
      id: 'start',
      name: 'VIP Start Paketi',
      subtitle: 'Yıl boyu tam entegre',
      price: 28000,
      period: 'paket',
      slug: 'programlar/start.html',
    },
    kocluk: {
      id: 'kocluk',
      name: 'Yıllık Premium Eğitim Koçluğu',
      subtitle: 'Aralık–Haziran (7 ay) birebir koçluk · Tek çekim veya taksit',
      price: 27930,
      period: '7 ay',
      slug: 'programlar/kocluk.html',
    },
    yosKocluk: {
      id: 'yosKocluk',
      name: 'YÖS Eğitim Koçluğu',
      subtitle: 'Ocak–Nisan (4 ay) birebir koçluk · Başvuru desteği dahil',
      price: 10000,
      period: '4 ay',
      slug: 'programlar/yos-koclugu.html',
    },
    'ders-1': {
      id: 'ders-1',
      name: 'Premium Özel Ders — 1 Ders',
      subtitle: 'Birebir canlı özel ders',
      price: 1100,
      period: 'paket',
      slug: 'premium-paketler.html',
    },
    'ders-3': {
      id: 'ders-3',
      name: 'Premium Özel Ders — 3 Ders',
      subtitle: 'Birebir canlı özel ders paketi',
      price: 3000,
      period: 'paket',
      slug: 'premium-paketler.html',
    },
    'ders-5': {
      id: 'ders-5',
      name: 'Premium Özel Ders — 5 Ders',
      subtitle: 'Birebir canlı özel ders paketi',
      price: 4900,
      period: 'paket',
      slug: 'premium-paketler.html',
    },
    'ders-10': {
      id: 'ders-10',
      name: 'Premium Özel Ders — 10 Ders',
      subtitle: 'En avantajlı birebir paket',
      price: 9500,
      period: 'paket',
      slug: 'premium-paketler.html',
    },
  };

  var PATH_TO_ID = {
    'lgs.html': 'lgs',
    'yks.html': 'yks',
    'ortaokul.html': 'ortaokul',
    'lise.html': 'lise',
    'ilkokul.html': 'ilkokul',
    'sinif-2.html': 'sinif2',
    'yks-matematik-geometri.html': 'yksMatGeo',
    'kamplar.html': 'kamplar',
    'kamp-9-hazirlik.html': 'kamp9Hazirlik',
    'kamp-lgs.html': 'kampLgs',
    'kamp-56.html': 'kamp56',
    'kamp-910.html': 'kamp910',
    'kamp-maarif-tyt.html': 'kampMaarifTyt',
    'kamp-tyt.html': 'kampTyt',
    'yazili.html': 'yazili',
    'paragraf-kampi.html': 'paragrafKampi',
    'lgs-matematik-kampi.html': 'araTatil8Matematik',
    'ara-tatil-kamplari.html': 'yksSifrelerPaket',
    'kitap.html': 'kitap',
    'kitap-atolyesi.html': 'kitap',
    'start.html': 'start',
    'kocluk.html': 'kocluk',
    'yos-koclugu.html': 'yosKocluk',
  };

  /** Sezon disi yaz kamplari: sepette onerilmez. Yazin bu listeyi bosaltin. */
  var YAZ_KAMPI = { kamplar: 1, kamp9Hazirlik: 1, kampLgs: 1, kamp56: 1, kamp910: 1, kampMaarifTyt: 1, kampTyt: 1 };

  /** Sepetteki urunlere gore onerilecek ilgili programlar */
  var RELATED = {
    lgs: ['kampLgs', 'kamp9Hazirlik', 'yazili'],
    kampLgs: ['lgs', 'kamp9Hazirlik', 'kamplar'],
    kamp9Hazirlik: ['lise', 'kamp910', 'kampLgs'],
    yks: ['kampTyt', 'kampMaarifTyt', 'yazili'],
    kampTyt: ['yks', 'kampMaarifTyt', 'lise'],
    kampMaarifTyt: ['yks', 'kampTyt', 'lise'],
    ortaokul: ['kamp56', 'yazili', 'ilkokul'],
    kamp56: ['ortaokul', 'kampLgs', 'yazili'],
    lise: ['kamp9Hazirlik', 'kamp910', 'kampMaarifTyt'],
    kamp910: ['lise', 'kamp9Hazirlik', 'kampTyt'],
    ilkokul: ['sinif2', 'ortaokul', 'kamp56'],
    sinif2: ['ilkokul', 'start'],
    yksMatGeo: ['yks', 'kocluk', 'start'],
    brans1: ['kocluk', 'start', 'yazili'],
    brans2: ['kocluk', 'start', 'yazili'],
    brans3: ['kocluk', 'start', 'yazili'],
    yazili: ['kitap', 'lgs', 'ortaokul', 'lise'],
    paragrafKampi: ['lgs', 'yks', 'yazili'],
    araTatilMatematik: ['araTatilParagraf', 'lgs', 'ortaokul'],
    araTatilParagraf: ['araTatilMatematik', 'lgs', 'yazili'],
    yksParagrafSifreleri: ['yksSifrelerPaket', 'yksProblemSifreleri', 'yks'],
    yksProblemSifreleri: ['yksSifrelerPaket', 'yksParagrafSifreleri', 'yks'],
    yksSifrelerPaket: ['yks', 'kampTyt', 'kocluk'],
    araTatil7Paragraf: ['ortaokul', 'yaziliOrtaokul', 'kitap'],
    araTatil8Paragraf: ['araTatil8Matematik', 'lgs', 'kitap'],
    araTatil8Matematik: ['araTatil8Paragraf', 'lgs', 'kitap'],
    araTatilLiseMatematik: ['lise', 'yazili', 'kocluk'],
    yaziliOrtaokul: ['ortaokul', 'lgs', 'kitap'],
    yaziliLisePaket: ['lise', 'kitap', 'kocluk'],
    yaziliOrtaokulPaket: ['ortaokul', 'lgs', 'kitap'],
    kitap: ['yazili', 'start', 'lgs'],
    start: ['yks', 'lgs', 'kocluk'],
    kocluk: ['start', 'lgs', 'yks'],
    yosKocluk: ['yosDeneme'],
    yosDeneme: ['yosKocluk'],
    kamplar: ['kamp9Hazirlik', 'kampLgs', 'kamp56', 'kamp910'],
  };

  function formatPrice(amount) {
    return amount.toLocaleString('tr-TR') + '₺';
  }

  function getProduct(id) {
    return PRODUCTS[id] || null;
  }

  /** Eğitim dönemi fiyat motoru — sunucuyla aynı dosya. */
  function academicPricing() {
    return (typeof global !== 'undefined' && global.VIP_AcademicPricing) || null;
  }

  /**
   * Ürünün BUGÜNKÜ fiyatı.
   *
   * Dönemlik paketlerde katalogdaki fiyat Eylül'deki tam dönem bedelidir;
   * kalan aya göre düşen güncel bedel burada hesaplanır. Sepet, özet ve
   * ödeme aynı değeri kullansın diye tek giriş noktası budur.
   */
  /** Deneme Kulübü paketinin kampanyalı fiyatı; modül yoksa katalog fiyatı. */
  function denemePrice(product) {
    var dk = (typeof window !== 'undefined' && window.VIP_DenemeKulubu) || null;
    if (!dk || !product || String(product.id).indexOf('deneme') !== 0) return null;
    for (var i = 0; i < dk.PACKAGES.length; i += 1) {
      var pkg = dk.PACKAGES[i];
      var slug = String(pkg.slug);
      var id = slug === 'lgs' ? 'denemeLgs' : slug === 'yks' ? 'denemeYks' : 'deneme' + slug.replace('-sinif', '');
      if (id === product.id) return dk.priceFor(pkg, Date.now()).current;
    }
    return null;
  }

  function getCurrentPrice(idOrProduct) {
    var p = typeof idOrProduct === 'string' ? PRODUCTS[idOrProduct] : idOrProduct;
    if (!p) return 0;
    // Deneme Kulübü kendi kampanyasını kullanır; sepette sunucuyla aynı tutar görünsün
    var dkPrice = denemePrice(p);
    if (dkPrice !== null) return dkPrice;
    var engine = academicPricing();
    // Motor yüklenmediyse katalog fiyatına düşülür; ekran boş kalmaz
    if (!engine) return p.price;
    return engine.productPrice(p, new Date());
  }

  function getEducationPricing(id) {
    var p = PRODUCTS[id];
    if (!p || !p.educationMonths) return null;
    var months = p.educationMonths;
    var roundTo = p.monthlyRoundTo || 1;
    var engine = academicPricing();
    var term = engine && p.dynamicAcademicPricing ? engine.priceFor(p.price, new Date()) : null;

    // Dönemlik pakette aylık bedel yıl boyunca sabit kalır; değişen yalnız
    // kalan ay sayısı ve dolayısıyla toplam
    var monthly = term ? term.monthly : Math.round(p.price / months / roundTo) * roundTo;
    var total = term ? term.total : p.price;
    var remaining = term ? term.remaining : months;

    return {
      months: months,
      monthly: monthly,
      remaining: remaining,
      // Dönem ilerlediyse "kalan ay" ifadesi gösterilir
      partialTerm: Boolean(term && term.discounted),
      offSeason: Boolean(term && term.offSeason),
      exactSplit: monthly * remaining === total,
      total: total,
      basePrice: p.price,
      listPrice: p.listPrice || null,
      monthlyFormatted: formatPrice(monthly),
      totalFormatted: formatPrice(total),
      listFormatted: p.listPrice ? formatPrice(p.listPrice) : null,
    };
  }

  function getProductByPath(pathname) {
    var file = pathname.split('/').pop() || '';
    var id = PATH_TO_ID[file];
    return id ? PRODUCTS[id] : null;
  }

  function getRelatedProducts(cartIds, limit) {
    limit = limit || 4;
    var inCart = {};
    (cartIds || []).forEach(function (id) {
      inCart[id] = true;
    });
    var scores = {};
    (cartIds || []).forEach(function (id) {
      var related = RELATED[id] || [];
      related.forEach(function (relId, index) {
        if (inCart[relId] || !PRODUCTS[relId] || YAZ_KAMPI[relId]) return;
        scores[relId] = (scores[relId] || 0) + (related.length - index);
      });
    });
    return Object.keys(scores)
      .sort(function (a, b) {
        return scores[b] - scores[a];
      })
      .slice(0, limit)
      .map(function (id) {
        return PRODUCTS[id];
      });
  }

  function educationDiscountPct(listPrice, price) {
    if (!listPrice || listPrice <= price) return null;
    return Math.round((1 - price / listPrice) * 100);
  }

  function renderEducationPricingHtml(pricing, compact) {
    var html = '<div class="price-edu' + (compact ? ' price-edu--compact' : '') + '">';
    html +=
      '<span class="price-edu-badge">' +
      (pricing.partialTerm
        ? 'Kalan ' + pricing.remaining + ' Ay · Dönem İçi Kayıt'
        : pricing.months + ' Aylık Kapsamlı Program') +
      '</span>';

    if (pricing.listFormatted) {
      var pct = educationDiscountPct(pricing.listPrice, pricing.total);
      html += '<div class="price-edu-top">';
      html += '<s class="price-edu-old">' + pricing.listFormatted + '</s>';
      if (pct) html += '<span class="price-edu-discount">%' + pct + ' indirim</span>';
      html += '</div>';
    }

    html += '<div class="price-edu-hero">' + pricing.monthlyFormatted + ' <span class="price-edu-per">/ ay</span></div>';
    // Yuvarlanmış aylıkta çarpım toplamı tutmaz → çarpım yerine ödeme planı yazılır
    html +=
      '<div class="price-edu-sub">' +
      (pricing.exactSplit === false
        ? pricing.remaining + ' aylık ödeme planı'
        : pricing.remaining + ' Ay × ' + pricing.monthlyFormatted) +
      '</div>';
    // Dönem başladıysa toplam, kalan aya göre düşer; başlık bunu açıkça söylesin
    html +=
      '<div class="price-edu-total">' +
      (pricing.partialTerm
        ? 'Güncel Dönem Ücreti (kalan ' + pricing.remaining + ' ay): ' + pricing.totalFormatted
        : pricing.months + ' Aylık Toplam Eğitim Bedeli: ' + pricing.totalFormatted) +
      '</div>';
    html += '</div>';
    return html;
  }

  function hydrateEducationPrices() {
    if (typeof document === 'undefined') return;

    document.querySelectorAll('[data-vip-education-price]').forEach(function (el) {
      var id = el.getAttribute('data-vip-education-price');
      var pricing = getEducationPricing(id);
      if (!pricing) return;

      var isPriceBox = el.classList.contains('price-box');
      var html = renderEducationPricingHtml(pricing, !isPriceBox);
      var mount = el.querySelector('.price-edu-mount');

      if (mount) {
        var tmp = document.createElement('div');
        tmp.innerHTML = html;
        var block = tmp.firstElementChild;
        if (block) {
          mount.className = 'price-edu-mount ' + block.className;
          mount.innerHTML = block.innerHTML;
        }
      } else if (isPriceBox) {
        var actions = [];
        Array.from(el.children).forEach(function (child) {
          actions.push(child);
        });
        var wrapper = document.createElement('div');
        wrapper.className = 'price-edu-mount';
        wrapper.innerHTML = html;
        el.insertBefore(wrapper, el.firstChild);
      } else {
        el.innerHTML = html;
        el.classList.add('prog-price--education');
      }

      if (isPriceBox) {
        var kayit = el.querySelector('.btn-kayit');
        if (kayit && !kayit.dataset.eduCta) {
          kayit.textContent = '📋 Programa Başvur';
          kayit.dataset.eduCta = '1';
        }
      }
    });
  }

  /** VIP Branş Dersleri: seçilebilir branşlar (sunucu listesiyle aynı olmalı) */
  global.VIP_BRANS_BRANCHES = ['Matematik', 'Geometri', 'Fen Bilimleri', 'Fizik', 'Kimya', 'Biyoloji', 'Türkçe', 'Sosyal Bilimler', 'İngilizce'];
  global.VIP_PRODUCTS = PRODUCTS;
  global.VIP_getProduct = getProduct;
  global.VIP_getEducationPricing = getEducationPricing;
  global.VIP_getCurrentPrice = getCurrentPrice;
  global.VIP_getProductByPath = getProductByPath;
  global.VIP_getRelatedProducts = getRelatedProducts;
  global.VIP_formatPrice = formatPrice;
  global.VIP_renderEducationPricingHtml = renderEducationPricingHtml;
  global.VIP_hydrateEducationPrices = hydrateEducationPrices;

  if (typeof document !== 'undefined') {
    function scheduleEducationPricing() {
      hydrateEducationPrices();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scheduleEducationPricing);
    } else {
      scheduleEducationPricing();
    }
  }
})(typeof window !== 'undefined' ? window : global);
