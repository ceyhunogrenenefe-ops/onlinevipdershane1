(function () {
  var STORAGE_KEY = 'ovd_cart_v1';

  /**
   * Sepette gosterilen fiyat.
   *
   * Donemlik paketlerde katalog fiyati Eylul'deki tam donem bedelidir; kalan
   * aya gore dusen guncel bedel products.js uzerinden gelir. Sunucu da
   * odemede ayni hesabi yapar, iki taraf ayrismaz.
   */
  function currentPrice(product) {
    if (!product) return 0;
    if (typeof window.VIP_getCurrentPrice === 'function') {
      return window.VIP_getCurrentPrice(product);
    }
    return product.price || 0;
  }

  /**
   * Özel ders paketinde öğretmen seçiliyse ödenecek tutar o öğretmenin ücretine
   * göredir. Sunucu aynı hesabı api/_lib/ozel-ders-paket-fiyat.js ile yapar;
   * burada yalnız gösterilir. Ücret bilinmiyorken tutar yazılmaz (priceText).
   */
  var ogretmenUcret = {};
  var ucretArandi = false;

  /** Euro fiyatlı ürün (YÖS Deneme Kulübü): kur gelmeden TL tutar yazılmaz. */
  function kurBekliyor(item) {
    var p = item && window.VIP_getProduct(item.id);
    return Boolean(p && p.euroPrice && !(window.VIP_EURO_KUR > 0));
  }

  function loadEuroKur() {
    if (!readCart().some(kurBekliyor)) return Promise.resolve(false);
    return fetch('/api/euro-kur')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.kur > 0) window.VIP_EURO_KUR = j.kur;
        return true;
      })
      .catch(function () { return true; });
  }

  function dersSayisi(item) {
    var m = item && item.teacher && /^ders-(\d+)$/.exec(item.id);
    return m ? Number(m[1]) : 0;
  }

  function itemPrice(item) {
    var product = item && window.VIP_getProduct(item.id);
    if (!product) return 0;
    var n = dersSayisi(item);
    var ucret = n ? Number(ogretmenUcret[item.teacher]) : 0;
    if (!(ucret > 0)) return currentPrice(product);
    return Math.round(ucret * (product.price / n / 1100)) * n;
  }

  /** Tutarın yazısı: öğretmenin ücreti gelmeden yanlış tutar gösterilmez. */
  function priceText(amount, items) {
    var eksik = (items || readCart()).some(function (item) {
      return kurBekliyor(item) || (dersSayisi(item) && !(item.teacher in ogretmenUcret));
    });
    if (!eksik) return window.VIP_formatPrice(amount);
    return ucretArandi ? '\u00d6deme ad\u0131m\u0131nda g\u00f6r\u00fcn\u00fcr' : 'Hesaplan\u0131yor\u2026';
  }

  /** Sepetteki öğretmenlerin ücretini ve gerekiyorsa euro kurunu okur; bitince ekran yeniden çizilir. */
  function loadTeacherFees() {
    var eksik = {};
    readCart().forEach(function (item) {
      if (dersSayisi(item) && !(item.teacher in ogretmenUcret)) eksik[item.teacher] = 1;
    });
    return Promise.all(
      Object.keys(eksik).map(function (slug) {
        return fetch('/api/public-teachers?slug=' + encodeURIComponent(slug))
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var t = j && j.teacher;
            ogretmenUcret[slug] = Number((t && t.private_lesson_fee_tl) || (j && j.kadro_ucret_tl)) || 0;
            return true;
          })
          .catch(function () { return false; });
      })
    ).then(function (l) {
      return loadEuroKur().then(function (kur) { ucretArandi = true; return kur || l.length > 0; });
    });
  }

  function assetBase() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('assets/cart.js') !== -1) {
        return src.replace(/assets\/cart\.js.*$/, '');
      }
    }
    return '/';
  }

  function pageBase() {
    var path = String(location.pathname || '').replace(/\\/g, '/');
    if (path.indexOf('/programlar/') !== -1) return '../';
    return '';
  }

  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadge();
    window.dispatchEvent(new CustomEvent('ovd-cart-updated', { detail: items }));
  }

  function cartCount(items) {
    items = items || readCart();
    return items.reduce(function (sum, item) {
      return sum + (item.qty || 1);
    }, 0);
  }

  function cartTotal(items) {
    items = items || readCart();
    return items.reduce(function (sum, item) {
      var product = window.VIP_getProduct(item.id);
      if (!product) return sum;
      return sum + itemPrice(item) * (item.qty || 1);
    }, 0);
  }

  function addToCart(productId, qty, extra) {
    var product = window.VIP_getProduct(productId);
    if (!product) return false;
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var items = readCart();
    // Branş paketi: sepette tek branş paketi olur; yenisi (seçilen branşlarla) eskisinin yerine geçer
    if (product.branchCount) {
      items = items.filter(function (item) {
        var p = window.VIP_getProduct(item.id);
        return !(p && p.branchCount);
      });
      items.push({ id: productId, qty: 1, branches: (extra && extra.branches) || [] });
      writeCart(items);
      showToast(product.name + ' sepete eklendi');
      return true;
    }
    var found = false;
    items = items.map(function (item) {
      if (item.id === productId) {
        found = true;
        return { id: productId, qty: (item.qty || 1) + qty };
      }
      return item;
    });
    if (!found) items.push({ id: productId, qty: qty });
    writeCart(items);
    showToast(product.name + ' sepete eklendi');
    return true;
  }

  function setQty(productId, qty) {
    qty = parseInt(qty, 10);
    var items = readCart().filter(function (item) {
      if (item.id !== productId) return true;
      return qty > 0;
    }).map(function (item) {
      if (item.id === productId) {
        var next = {};
        for (var k in item) next[k] = item[k];
        next.qty = qty;
        return next;
      }
      return item;
    });
    writeCart(items);
  }

  function removeFromCart(productId) {
    writeCart(readCart().filter(function (item) {
      return item.id !== productId;
    }));
  }

  function clearCart() {
    writeCart([]);
  }

  function showToast(message) {
    var toast = document.getElementById('cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  function updateBadge() {
    var badge = document.getElementById('cart-nav-badge');
    if (!badge) return;
    var count = cartCount();
    badge.textContent = String(count);
    badge.classList.toggle('show', count > 0);
  }

  function injectNavCart() {
    if (document.getElementById('cart-nav-btn')) return;
    var host =
      document.querySelector('.nav-right') ||
      document.querySelector('nav .nav-in > div:last-child') ||
      document.querySelector('nav > div > div:last-child');
    if (!host) return;

    var link = document.createElement('a');
    link.id = 'cart-nav-btn';
    link.className = 'cart-nav-btn';
    link.href = pageBase() + 'sepet.html';
    link.setAttribute('aria-label', 'Sepet');
    link.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
      '<span class="cart-nav-badge" id="cart-nav-badge">0</span>';

    var login = host.querySelector('a[href*="login"], a.btn-login');
    if (login) host.insertBefore(link, login);
    else host.insertBefore(link, host.firstChild);
    updateBadge();
  }

  function makeAddButton(productId, className) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-add-cart' + (className ? ' ' + className : '');
    btn.textContent = '🛒 Sepete Ekle';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      addToCart(productId, 1);
    });
    return btn;
  }

  function makeEducationLink(productId, className) {
    var link = document.createElement('a');
    link.className = 'btn-education-al' + (className ? ' ' + className : '');
    // Birden fazla kademe/paket secenegi olan urunlerde dogrudan sepete atmak yanlis
    // tutar ekliyor (kartta "3.000TL'den" yazarken sepete 3.500TL dusuyordu);
    // bu urunlerde ziyaretciyi kendi fiyat bolumune gonderiyoruz.
    var p = window.VIP_getProduct(productId);
    if (p && p.chooseOnPage) {
      link.href = pageBase() + p.chooseOnPage;
      link.innerHTML = 'İncele ve Seç';
      link.addEventListener('click', function (e) { e.stopPropagation(); });
      return link;
    }
    link.href = pageBase() + 'sepet.html?program=' + productId;
    link.innerHTML = '🛒 Eğitim Al';
    link.addEventListener('click', function (e) {
      e.stopPropagation();
    });
    return link;
  }

  function enhanceProgramPage() {
    var priceBox = document.querySelector('.price-box');
    if (!priceBox) return;

    var product = window.VIP_getProductByPath(location.pathname);
    if (product && !priceBox.querySelector('.btn-add-cart, .btn-education-al')) {
      var kayitBtn = priceBox.querySelector('.btn-kayit');
      var addBtn = makeEducationLink(product.id);
      if (kayitBtn) priceBox.insertBefore(addBtn, kayitBtn);
      else priceBox.appendChild(addBtn);
    }

    if (!priceBox.querySelector('.btn-basarilarimiz')) {
      var basari = document.createElement('a');
      basari.className = 'btn-basarilarimiz';
      basari.href = pageBase() + 'basarilarimiz.html';
      basari.innerHTML = '🏆 Başarılarımız';
      var shareBtn = priceBox.querySelector('.btn-share');
      var waBtn = priceBox.querySelector('.btn-wa');
      if (shareBtn) priceBox.insertBefore(basari, shareBtn);
      else if (waBtn && waBtn.nextSibling) priceBox.insertBefore(basari, waBtn.nextSibling);
      else priceBox.appendChild(basari);
    }
  }

  function productIdFromHref(href) {
    if (!href) return null;
    var file = href.split('?')[0].split('/').pop() || '';
    var names = {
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
      'kitap.html': 'kitap',
      'kitap-atolyesi.html': 'kitap',
      'start.html': 'start',
      'kocluk.html': 'kocluk',
    };
    return names[file] || null;
  }

  function enhanceHomeCards() {
    document.querySelectorAll('a.prog-card').forEach(function (card) {
      if (card.dataset.cartEnhanced === '1') return;
      var href = card.getAttribute('href') || '';
      var productId = productIdFromHref(href);
      if (!productId) return;

      card.dataset.cartEnhanced = '1';
      card.removeAttribute('href');
      card.style.cursor = 'default';

      var wrap = document.createElement('div');
      wrap.className = 'prog-card prog-card-wrap ' + card.className.replace(/\bprog-card\b/g, '').replace(/\s+/g, ' ').trim();
      wrap.innerHTML = card.innerHTML;

      var actions = document.createElement('div');
      actions.className = 'prog-card-actions';
      var detail = document.createElement('a');
      detail.className = 'btn-detail';
      // Kök yollu linkler (/programlar/..., /kitap-atolyesi.html) zaten tam adres;
      // başına programlar/ eklemek /programlar/kitap-atolyesi.html gibi 404 üretiyordu.
      detail.href = href;
      detail.textContent = 'Detaylar →';
      actions.appendChild(detail);
      actions.appendChild(makeEducationLink(productId));
      wrap.appendChild(actions);

      card.replaceWith(wrap);
    });
  }

  function handleQueryAdd() {
    var params = new URLSearchParams(location.search);
    var id = params.get('program') || params.get('sepete') || params.get('add');
    if (!id || !window.VIP_getProduct(id)) return;
    addToCart(id, 1);
    params.delete('program');
    params.delete('sepete');
    params.delete('add');
    var next = location.pathname + (params.toString() ? '?' + params.toString() : '');
    history.replaceState({}, '', next);
  }

  function escHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCartPage() {
    var root = document.getElementById('cart-root');
    if (!root) return;

    try {
      var items = readCart();
      if (!items.length) {
        root.innerHTML =
          '<div class="cart-empty">' +
          '<p class="cart-empty-text">Sepetiniz \u015fu an bo\u015f.</p>' +
          '<a href="' +
          pageBase() +
          'programlar/index.html" class="btn-education-al cart-empty-cta">Programlar\u0131 \u0130ncele</a>' +
          '</div>';
        return;
      }

      var cartIds = items.map(function (item) {
        return item.id;
      });
      var related =
        window.VIP_getRelatedProducts && window.VIP_getRelatedProducts(cartIds, 4);

      var html = '<div class="cart-layout">';
      html += '<div class="cart-main">';
      html += '<div class="cart-list">';

      items.forEach(function (item) {
        var p = window.VIP_getProduct && window.VIP_getProduct(item.id);
        if (!p) return;
        var line = itemPrice(item) * (item.qty || 1);
        html += '<article class="cart-item" data-id="' + escHtml(p.id) + '">';
        html += '<div class="cart-item-info">';
        html += '<div class="cart-item-name">' + escHtml(p.name) + '</div>';
        html += '<div class="cart-item-sub">' + escHtml(p.subtitle) + '</div>';
        if (item.branches && item.branches.length) {
          html += '<div class="cart-item-sub"><strong>Branşlar:</strong> ' + escHtml(item.branches.join(', ')) + '</div>';
        }
        html +=
          '<button type="button" class="btn-remove" data-remove="' +
          escHtml(p.id) +
          '">Kald\u0131r</button>';
        html += '</div>';
        if (!p.branchCount) {
        html += '<div class="qty-wrap">';
        html +=
          '<button type="button" class="qty-btn" data-qty="' +
          escHtml(p.id) +
          '" data-delta="-1" aria-label="Azalt">\u2212</button>';
        html += '<span class="qty-val">' + (item.qty || 1) + '</span>';
        html +=
          '<button type="button" class="qty-btn" data-qty="' +
          escHtml(p.id) +
          '" data-delta="1" aria-label="Artir">+</button>';
        html += '</div>';
        }
        var priceHtml = priceText(line, [item]);
        if (p.listPrice && p.listPrice > line) {
          priceHtml =
            '<span style="text-decoration:line-through;color:#8e8e93;font-weight:600;font-size:12px;margin-right:6px;">' +
            window.VIP_formatPrice(p.listPrice) +
            '</span>' +
            priceHtml;
        }
        html += '<div class="cart-item-price">' + priceHtml + '</div>';
        html += '</article>';
      });

      html += '</div>';

      if (related && related.length) {
        html += '<section class="cart-related" aria-label="Ilgili programlar">';
        html += '<h2 class="cart-related-title">Size \u00f6zel \u00f6neriler</h2>';
        html +=
          '<p class="cart-related-lead">Sepetinizdeki programlarla uyumlu di\u011fer kurslar</p>';
        html += '<div class="cart-related-grid">';
        related.forEach(function (p) {
          html += '<article class="cart-related-card">';
          html += '<h3>' + escHtml(p.name) + '</h3>';
          html += '<p>' + escHtml(p.subtitle) + '</p>';
          html += '<div class="cart-related-footer">';
          html +=
            '<span class="cart-related-price">' + window.VIP_formatPrice(currentPrice(p)) + '</span>';
          html += '<div class="cart-related-actions">';
          html +=
            '<a class="btn-related-detail" href="' +
            pageBase() +
            escHtml(p.slug) +
            '">Detay</a>';
          html +=
            '<button type="button" class="btn-related-add" data-add-related="' +
            escHtml(p.id) +
            '">Sepete Ekle</button>';
          html += '</div></div></article>';
        });
        html += '</div></section>';
      }

      html += '</div>';

      html += '<aside class="cart-summary">';
      html += '<div class="summary">';
      html += '<h2 class="summary-title">Sipari\u015f \u00d6zeti</h2>';
      html +=
        '<div class="summary-row"><span>Ara Toplam</span><strong>' +
        priceText(cartTotal(items), items) +
        '</strong></div>';
      html +=
        '<div class="summary-row summary-row-total"><span>Toplam</span><span class="summary-total">' +
        priceText(cartTotal(items), items) +
        '</span></div>';
      html +=
        '<a href="' +
        pageBase() +
        'odeme.html" class="btn-checkout">\u00d6demeye Ge\u00e7</a>';
      html +=
        '<p class="note">\u00d6deme Stripe g\u00fcvenli \u00f6deme altyap\u0131s\u0131 ile kredi/banka kart\u0131 \u00fczerinden al\u0131n\u0131r.</p>';
      html += '</div></aside></div>';

      root.innerHTML = html;
    } catch (err) {
      root.innerHTML =
        '<div class="cart-empty"><p class="cart-empty-text">Sepet y\u00fcklenemedi. Sayfay\u0131 yenileyin.</p></div>';
      if (typeof console !== 'undefined' && console.error) console.error(err);
    }
  }

  function bindCartPage() {
    var root = document.getElementById('cart-root');
    if (!root || root.dataset.bound === '1') return;
    root.dataset.bound = '1';

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.dataset.remove) {
        removeFromCart(t.dataset.remove);
        renderCartPage();
        return;
      }
      if (t.dataset.qty) {
        var id = t.dataset.qty;
        var delta = parseInt(t.dataset.delta, 10);
        var cur = readCart().find(function (x) {
          return x.id === id;
        });
        if (cur) setQty(id, Math.max(1, Math.min(5, (cur.qty || 1) + delta)));
        renderCartPage();
        return;
      }
      if (t.dataset.addRelated) {
        addToCart(t.dataset.addRelated, 1);
        renderCartPage();
      }
    });

    window.addEventListener('ovd-cart-updated', renderCartPage);
  }

  window.OVD_CART = {
    read: readCart,
    write: writeCart,
    add: addToCart,
    setQty: setQty,
    remove: removeFromCart,
    clear: clearCart,
    count: cartCount,
    total: cartTotal,
    itemPrice: itemPrice,
    priceText: priceText,
    loadTeacherFees: loadTeacherFees,
    pageBase: pageBase,
    assetBase: assetBase,
    showToast: showToast,
    renderPage: renderCartPage,
  };

  function bootCart() {
    injectNavCart();
    enhanceProgramPage();
    enhanceHomeCards();
    handleQueryAdd();
    if (document.getElementById('cart-root')) {
      bindCartPage();
      renderCartPage();
      loadTeacherFees().then(function (yeni) { if (yeni) renderCartPage(); });
    }
    if (window.OVD_ICONS && window.OVD_ICONS.hydrate) {
      window.OVD_ICONS.hydrate();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCart);
  } else {
    bootCart();
  }
})();
