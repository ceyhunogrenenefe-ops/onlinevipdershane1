/**
 * Deneme Kulübü — paketler ve kampanya (tek kaynak).
 *
 * Hem sunucu (api/*) hem tarayıcı bu dosyayı okur; fiyat iki yerde ayrı
 * yazılmaz. Deneme TAKVİMİ burada tutulmaz: takvim koçluk panelinde yönetilir
 * ve /api/public-exam-calendar üzerinden canlı okunur. Buradaki `denemeSayisi`
 * yalnız paket vaadidir (kart üzerinde yazan sayı); takvim dolunca gerçek
 * kayıt sayısıyla karşılaştırılır.
 *
 * KAMPANYA: indirimin geçerli olup olmadığına SUNUCU karar verir
 * (api/deneme-kulubu-config.js). Tarayıcı saati değiştirilebildiği için
 * istemcideki hesap yalnız ilk çizim içindir; sunucudan gelen cevap esastır.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.VIP_DenemeKulubu = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /** %50 kampanya — Ekim'de başladı, Kasım ve Aralık boyunca uzatıldı: Türkiye saati 31 Aralık 2026 23:59:59 */
  var CAMPAIGN = {
    id: 'aralik-2026',
    label: '%50 Aralık Kampanyası',
    shortLabel: '%50 İndirim',
    discountPercent: 50,
    startsAt: '2026-10-01T00:00:00+03:00',
    endsAt: '2026-12-31T23:59:59+03:00',
    deadlineText: "31 Aralık'a kadar"
  };

  /**
   * Kademeler. `level` değeri koçluk panelindeki takvim kademesiyle BİREBİR
   * aynı olmalı (EXAM_CALENDAR_LEVELS), yoksa takvim eşleşmez.
   */
  var PACKAGES = [
    {
      slug: '3-sinif', image: 'assets/img/deneme/ilkokul-card.jpg', level: '3', group: 'ilkokul', groupLabel: 'İlkokul',
      title: '3. Sınıf Deneme Kulübü', short: '3. Sınıf',
      denemeSayisi: null, normalPrice: 6000,
      desc: 'Sınav alışkanlığını erken kazandıran, kaygı yaratmayan düzenli deneme programı.'
    },
    {
      slug: '4-sinif', image: 'assets/img/deneme/ilkokul-card.jpg', level: '4', group: 'ilkokul', groupLabel: 'İlkokul',
      title: '4. Sınıf Deneme Kulübü', short: '4. Sınıf',
      denemeSayisi: null, normalPrice: 6000,
      desc: 'Temel derslerde eksikleri erkenden gösteren, gelişimi takip edilebilir deneme seti.'
    },
    {
      slug: '5-sinif', image: 'assets/img/deneme/ortaokul-card.jpg', level: '5', group: 'ortaokul', groupLabel: 'Ortaokul',
      title: '5. Sınıf Deneme Kulübü', short: '5. Sınıf',
      denemeSayisi: 21, normalPrice: 10000,
      desc: 'Ortaokula geçişte düzenli deneme disiplini ve ders bazlı net takibi.'
    },
    {
      slug: '6-sinif', image: 'assets/img/deneme/ortaokul-card.jpg', level: '6', group: 'ortaokul', groupLabel: 'Ortaokul',
      title: '6. Sınıf Deneme Kulübü', short: '6. Sınıf',
      denemeSayisi: 21, normalPrice: 10000,
      desc: 'Soru çözme hızını ve doğruluğunu artıran, analizle desteklenen deneme programı.'
    },
    {
      slug: '7-sinif', image: 'assets/img/deneme/ortaokul-card.jpg', level: '7', group: 'ortaokul', groupLabel: 'Ortaokul',
      title: '7. Sınıf Deneme Kulübü', short: '7. Sınıf',
      denemeSayisi: 21, normalPrice: 10000,
      desc: 'LGS formatına alışmayı sağlayan, kayıp puan analizli deneme seti.'
    },
    {
      slug: 'lgs', image: 'assets/img/deneme/lgs-card.jpg', level: 'lgs', group: 'lgs', groupLabel: 'LGS',
      title: 'LGS Deneme Kulübü', short: 'LGS (8. Sınıf)',
      denemeSayisi: 55, normalPrice: 16500, featured: true,
      desc: 'Sınav yılı için tam program: düzenli deneme takibi, canlı gözetim, net analizi ve gelişim raporları.'
    },
    {
      slug: '9-sinif', image: 'assets/img/deneme/lise-card.jpg', level: '9', group: 'lise', groupLabel: 'Lise',
      title: '9. Sınıf Deneme Kulübü', short: '9. Sınıf',
      denemeSayisi: 18, normalPrice: 11000,
      desc: 'Liseye güçlü başlangıç: okul müfredatına paralel denemeler ve TYT temeli.'
    },
    {
      slug: '10-sinif', image: 'assets/img/deneme/lise-card.jpg', level: '10', group: 'lise', groupLabel: 'Lise',
      title: '10. Sınıf Deneme Kulübü', short: '10. Sınıf',
      denemeSayisi: 18, normalPrice: 11000,
      desc: 'Alan seçimine giderken eksikleri gösteren, gelişimi ölçülebilir deneme programı.'
    },
    {
      slug: '11-sinif', image: 'assets/img/deneme/lise-card.jpg', level: '11', group: 'lise', groupLabel: 'Lise',
      title: '11. Sınıf Deneme Kulübü', short: '11. Sınıf',
      denemeSayisi: 27, normalPrice: 11000,
      desc: 'TYT ve AYT dengesini kuran, net takibiyle desteklenen yoğun deneme seti.'
    },
    {
      slug: 'yks', image: 'assets/img/deneme/yks-card.jpg', level: 'yks', group: 'yks', groupLabel: 'YKS',
      title: 'YKS Deneme Kulübü', short: 'YKS (12 / Mezun)',
      denemeSayisi: 54, normalPrice: 16500, featured: true,
      desc: 'TYT ve AYT denemelerini kapsayan tam program; kayıp puan, net ve gelişim analizi.'
    }
  ];

  var GROUPS = [
    { id: 'ilkokul', label: 'İlkokul', note: '3 ve 4. sınıf' },
    { id: 'ortaokul', label: 'Ortaokul', note: '5, 6 ve 7. sınıf' },
    { id: 'lgs', label: 'LGS', note: '8. sınıf' },
    { id: 'lise', label: 'Lise', note: '9, 10 ve 11. sınıf' },
    { id: 'yks', label: 'YKS', note: '12. sınıf ve mezun' }
  ];

  /**
   * YÖS denemeleri: her cumartesi 12.00 (Türkiye saati), 2027-TR-YÖS/1'e
   * (11 Nisan 2027) kadar. Tarih değişirse yalnız bu liste düzeltilir.
   */
  var YOS_DENEMELERI = [
    [2, '2027-01-02'],
    [3, '2027-01-09'], [4, '2027-01-16'], [5, '2027-01-23'], [6, '2027-01-30'],
    [7, '2027-02-06'], [8, '2027-02-13'], [9, '2027-02-20'], [10, '2027-02-27'],
    [11, '2027-03-06'], [12, '2027-03-13'], [13, '2027-03-20'], [14, '2027-03-27'],
    [15, '2027-04-03']
  ];
  /** Pakete dahil ilk deneme (önceki denemeler takvimde yalnız duyurulur) */
  var YOS_PAKET_ILK = 3;

  /**
   * YÖS paketi. PACKAGES'ta DEĞİL: euro fiyatlıdır, %50 kampanya ve YILBAŞI
   * kodu uygulanmaz, kitapçık kargolanmaz, takvimi panelden gelmez.
   * TL karşılığı ödeme anındaki kurla sunucuda hesaplanır (api/_lib/euro-kur.js).
   */
  var YOS_PAKET = {
    slug: 'yos', productId: 'yosDeneme', image: 'assets/img/deneme/yos-card.jpg', level: 'yos',
    group: 'yos', groupLabel: 'YÖS', title: 'YÖS Deneme Kulübü', short: 'YÖS',
    denemeSayisi: YOS_DENEMELERI.filter(function (d) { return d[0] >= YOS_PAKET_ILK; }).length,
    euroPrice: 199,
    desc: 'Nisan TR-YÖS’e kadar her cumartesi bir online deneme. Grup derslerimize kayıtlı olmayan öğrenciler de katılabilir.'
  };

  /**
   * Koçluk panelindeki takvimde YÖS kademesi yok; tarihleri buradan okunur.
   */
  var EK_TAKVIMLER = [
    {
      level: 'yos', short: 'YÖS',
      rows: YOS_DENEMELERI.map(function (d) {
        return {
          no: d[0] + '. Deneme', publisher: 'Online VIP YÖS Deneme ' + d[0], exam_date: d[1], exam_time: '12.00',
          content: '80 soru · 100 dakika · Saatler Türkiye saatidir'
        };
      })
    }
  ];

  function round(n) {
    return Math.round(Number(n) || 0);
  }

  /** Kampanya verilen ANDA geçerli mi? Zamanı çağıran verir (sunucu saati). */
  function campaignActiveAt(nowMs, campaign) {
    var c = campaign || CAMPAIGN;
    var t = Number(nowMs);
    if (!isFinite(t)) return false;
    var start = Date.parse(c.startsAt);
    var end = Date.parse(c.endsAt);
    if (!isFinite(start) || !isFinite(end)) return false;
    return t >= start && t <= end;
  }

  /** Kampanyalı fiyat. Kampanya geçersizse normal fiyata döner. */
  function priceFor(pkg, nowMs, campaign) {
    var c = campaign || CAMPAIGN;
    var normal = round(pkg && pkg.normalPrice);
    var active = campaignActiveAt(nowMs, c);
    if (!active) {
      return { normal: normal, current: normal, discounted: false, percent: 0 };
    }
    var pct = Math.max(0, Math.min(90, Number(c.discountPercent) || 0));
    return {
      normal: normal,
      current: round(normal * (100 - pct) / 100),
      discounted: pct > 0,
      percent: pct
    };
  }

  function bySlug(slug) {
    var s = String(slug || '').trim();
    if (s === YOS_PAKET.slug) return YOS_PAKET;
    for (var i = 0; i < PACKAGES.length; i += 1) {
      if (PACKAGES[i].slug === s) return PACKAGES[i];
    }
    return null;
  }

  function byLevel(level) {
    var s = String(level || '').trim().toLowerCase();
    for (var i = 0; i < PACKAGES.length; i += 1) {
      if (String(PACKAGES[i].level).toLowerCase() === s) return PACKAGES[i];
    }
    return null;
  }

  /** Euro fiyatın TL karşılığı, tam liraya yuvarlanır (sunucu ve sepet aynı hesabı yapar) */
  function euroTl(euro, kur) {
    return round(Number(euro) * Number(kur));
  }

  /** "16.500 ₺" */
  function formatTl(n) {
    return round(n).toLocaleString('tr-TR') + ' ₺';
  }

  return {
    CAMPAIGN: CAMPAIGN,
    PACKAGES: PACKAGES,
    GROUPS: GROUPS,
    EK_TAKVIMLER: EK_TAKVIMLER,
    YOS_PAKET: YOS_PAKET,
    euroTl: euroTl,
    campaignActiveAt: campaignActiveAt,
    priceFor: priceFor,
    bySlug: bySlug,
    byLevel: byLevel,
    formatTl: formatTl
  };
});
