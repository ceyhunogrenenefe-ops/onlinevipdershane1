/**
 * Premium paket kartları — sepete ekle → PayTR ödeme (odeme.html)
 */
(function (global) {
  var FALLBACK_PACKAGES = [
    {
      id: 'ders-1',
      lessons: 1,
      title: '1 Ders',
      price: 1100,
      unitPrice: 1100,
      featured: false,
      perks: ['Canlı birebir ders', 'Ders kaydı', '7 gün tekrar izleme'],
      available: true,
    },
    {
      id: 'ders-3',
      lessons: 3,
      title: '3 Ders',
      price: 3000,
      unitPrice: 1000,
      featured: false,
      perks: ['3 canlı birebir ders', 'Ders kayıtları', 'Haftalık mini takip'],
      available: true,
    },
    {
      id: 'ders-5',
      lessons: 5,
      title: '5 Ders',
      price: 4900,
      unitPrice: 980,
      featured: false,
      perks: ['5 canlı birebir ders', 'AI koçluk özeti', 'Veli bilgilendirme'],
      available: true,
    },
    {
      id: 'ders-10',
      lessons: 10,
      title: '10 Ders',
      price: 9500,
      unitPrice: 950,
      featured: true,
      badge: 'En avantajlı',
      perks: ['10 canlı birebir ders', 'AI koçluk + haftalık rapor', 'Öncelikli saat', '1M+ soru havuzu'],
      available: true,
    },
  ];

  function qs(name) {
    return new URLSearchParams(global.location.search).get(name) || '';
  }

  function formatPrice(n) {
    return Number(n).toLocaleString('tr-TR') + ' ₺';
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function odemeHref(packageId, teacher) {
    var params = new URLSearchParams({ paket: packageId });
    if (teacher) params.set('ogretmen', teacher);
    return 'odeme.html?' + params.toString();
  }

  function cardHtml(pkg) {
    var featured = pkg.featured;
    var wrap =
      'group relative flex h-full flex-col rounded-2xl p-6 sm:p-7 transition duration-300 ' +
      (featured
        ? 'border-2 border-accent bg-white text-ink shadow-lift ring-2 ring-accent/15'
        : 'border border-slate-200/80 bg-white text-ink shadow-soft hover:-translate-y-1 hover:shadow-lift');

    var badge = pkg.badge
      ? '<span class="absolute left-1/2 top-0 z-[1] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">' +
        escapeHtml(pkg.badge) +
        '</span>'
      : '';

    var perks = (pkg.perks || [])
      .map(function (p) {
        return (
          '<li class="flex gap-2 text-sm ' +
          (featured ? 'text-ink/80' : 'text-mute') +
          '"><span class="text-emerald-500 font-bold">✔</span><span>' +
          escapeHtml(p) +
          '</span></li>'
        );
      })
      .join('');

    // Tasarruf, listedeki TEK DERS fiyatina gore hesaplanir; 1100 sabiti
    // ogretmen bazli fiyatlamada yanlis yuzde gosteriyordu.
    var tekDers = (cardHtml._tekDers > 0 ? cardHtml._tekDers : 1100);
    var savings =
      pkg.unitPrice < tekDers
        ? '<p class="mt-1 text-xs font-bold text-emerald-600">Ders başı ' +
          formatPrice(pkg.unitPrice) +
          ' · %' +
          Math.round((1 - pkg.unitPrice / tekDers) * 100) +
          ' tasarruf</p>'
        : '';

    var btnClass = featured
      ? 'mt-8 inline-flex w-full items-center justify-center rounded-xl bg-accent px-5 py-3.5 text-sm font-bold text-white transition hover:bg-accent-2'
      : 'mt-8 inline-flex w-full items-center justify-center rounded-xl border-2 border-navy bg-white px-5 py-3.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white';

    return (
      '<article class="' +
      wrap +
      '" data-package="' +
      escapeHtml(pkg.id) +
      '">' +
      badge +
      '<div class="flex items-start justify-between gap-3' +
      (featured ? ' pt-2' : '') +
      '">' +
      '<div>' +
      '<p class="text-xs font-bold uppercase tracking-wider text-navy">' +
      pkg.lessons +
      ' ders paketi</p>' +
      '<h3 class="mt-1 font-display text-2xl font-extrabold text-ink">' +
      escapeHtml(pkg.title) +
      '</h3>' +
      savings +
      '</div>' +
      '<div class="rounded-xl bg-soft px-3 py-2 text-right">' +
      '<p class="font-display text-3xl font-extrabold leading-none text-navy">' +
      formatPrice(pkg.price) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<ul class="mt-6 flex flex-1 flex-col gap-2.5">' +
      perks +
      '</ul>' +
      '<button type="button" class="pkg-buy ' +
      btnClass +
      '" data-package="' +
      escapeHtml(pkg.id) +
      '">Eğitimi Al</button>' +
      '</article>'
    );
  }

  /** Kartların HTML'i; sayfaya önceden yazmak için scripts/build-premium-paketler.js de kullanır. */
  function gridHtml(packages) {
    // Tek ders paketinin guncel fiyati: tasarruf yuzdesi buna gore
    try {
      var tek = (packages || []).filter(function (x) { return x.lessons === 1; })[0];
      cardHtml._tekDers = tek ? tek.unitPrice : 1100;
    } catch (_) { cardHtml._tekDers = 1100; }
    return packages.map(cardHtml).join('');
  }

  function renderGrid(el, packages) {
    if (el) el.innerHTML = gridHtml(packages);
  }

  function buyPackage(packageId, teacher) {
    if (!global.OVD_CART || !global.VIP_getProduct) {
      throw new Error('Sepet sistemi yüklenemedi. Sayfayı yenileyin.');
    }
    if (!global.VIP_getProduct(packageId)) {
      throw new Error('Geçersiz paket.');
    }
    // Slug sepete yazilir; TUTAR sunucuda bu slug'in ucretiyle hesaplanir
    global.OVD_CART.write([{ id: packageId, qty: 1, teacher: teacher || undefined }]);
    if (teacher) {
      try {
        sessionStorage.setItem('ovd_premium_teacher', teacher);
      } catch (_) {}
    }
    global.location.href = odemeHref(packageId, teacher);
  }

  function bindClicks(root, teacher) {
    if (!root || root._pkgBound) return;
    root._pkgBound = true;
    root.addEventListener('click', function (e) {
      var btn = e.target.closest('.pkg-buy');
      if (!btn) return;
      var id = btn.getAttribute('data-package');
      btn.disabled = true;
      var old = btn.textContent;
      btn.textContent = 'Ödemeye gidiliyor…';
      try {
        buyPackage(id, teacher);
      } catch (err) {
        alert(err.message || 'Bir hata oluştu.');
        btn.disabled = false;
        btn.textContent = old;
      }
    });
  }

  async function init(opts) {
    opts = opts || {};
    var grid = document.getElementById(opts.gridId || 'premiumPackageGrid');
    var teacher = opts.teacher || qs('ogretmen') || qs('teacher') || '';

    // Sayfadaki hazır kartların düğmeleri hemen çalışır. Öğretmen seçiliyse kartlar,
    // o öğretmenin ücreti gelene kadar gizlenir; yanlış tutar bir an bile görünmez.
    if (grid && teacher) grid.innerHTML = '';
    bindClicks(grid, teacher);

    var packages = FALLBACK_PACKAGES;
    try {
      var res = await fetch('/api/premium-packages');
      var data = await res.json();
      if (data.ok && data.packages && data.packages.length) packages = data.packages;
    } catch (_) {}

    /**
     * Ogretmen secilerek gelindiyse paket fiyatlari O OGRETMENIN ucretine
     * gore gosterilir. Indirim ORANI korunur: ucreti 1100 olan ogretmende
     * fiyatlar bugunkuyle birebir ayni kalir.
     * Gosterim bilgidir; odenecek tutari sunucu yeniden hesaplar.
     */
    var ogretmenAdi = '';
    if (teacher) {
      try {
        var tr = await fetch('/api/public-teachers?slug=' + encodeURIComponent(teacher));
        var tj = await tr.json();
        var t = tj && tj.teacher ? tj.teacher : null;
        var ucret = t && t.private_lesson_fee_tl != null ? Number(t.private_lesson_fee_tl) : null;
        if (!(ucret > 0) && tj && tj.kadro_ucret_tl) ucret = Number(tj.kadro_ucret_tl); // panelde kaydı olmayan öğretmen
        ogretmenAdi = (t && t.name) || '';
        if (ucret > 0) {
          packages = packages.map(function (pkg) {
            var oran = pkg.unitPrice / 1100;
            var birim = Math.round(ucret * oran);
            return Object.assign({}, pkg, { unitPrice: birim, price: birim * pkg.lessons });
          });
          var bilgi = document.getElementById('premiumTeacherNote');
          if (bilgi) {
            bilgi.textContent =
              (ogretmenAdi || 'Seçilen öğretmen') +
              ' · ' +
              ((t && t.private_lesson_duration_min) || 40) +
              ' dakikalık ders ' +
              formatPrice(ucret) +
              ' — paket fiyatları bu ücrete göre hesaplandı.';
            bilgi.hidden = false;
          }
        }
      } catch (_) {}
    }

    renderGrid(grid, packages);
  }

  global.OVD_PREMIUM_PACKAGES = { init: init, gridHtml: gridHtml, formatPrice: formatPrice, buyPackage: buyPackage };
})(typeof window !== 'undefined' ? window : global);
