/**
 * GTM, Clarity, Meta ve TikTok kodları.
 *
 * Bu kodlar telefonda ekranı 1 saniyeden uzun kilitliyor; bu yüzden sayfa açılışını beklerler:
 *  - Reklamdan gelen ziyaret ve sonuç sayfaları: sayfa yüklenince, beklemeden.
 *  - Diğer ziyaretler: ilk dokunma / kaydırma / tuşta, en geç sayfa yüklendikten 6 sn sonra.
 * Google Ads kodu (gtag.js) sayfanın başında ayrıca yüklenir ve bundan etkilenmez.
 */
(function () {
  var cfg = window.OVD_ANALYTICS || {};
  var REKLAM = /[?&](gclid|gbraid|wbraid|fbclid|ttclid|msclkid|utm_[a-z]+)=/i;
  var SONUC = /(tamamlandi|odeme|sepet)/i;
  var BEKLE_MS = 6000;
  window.dataLayer = window.dataLayer || [];

  function load(src, cb) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    if (cb) s.onload = cb;
    document.head.appendChild(s);
  }

  function run() {
    if (cfg.gtm) {
      load('https://www.googletagmanager.com/gtm.js?id=' + cfg.gtm);
    }

    if (cfg.clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r);
        t.async = 1;
        t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', cfg.clarity);
    }

    if (cfg.metaPixel) {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = !0;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = !0;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', cfg.metaPixel);
      window.fbq('track', 'PageView');
    }

    if (cfg.tiktokPixel) {
      !(function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        var ttq = (w[t] = w[t] || []);
        ttq.methods = [
          'page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready',
          'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent',
        ];
        ttq.setAndDefer = function (o, e) {
          o[e] = function () {
            o.push([e].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
        ttq.load = function (e, n) {
          var r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
          ttq._i = ttq._i || {};
          ttq._i[e] = [];
          ttq._i[e]._u = r;
          ttq._t = ttq._t || {};
          ttq._t[e] = +new Date();
          ttq._o = ttq._o || {};
          ttq._o[e] = n || {};
          var s = d.createElement('script');
          s.type = 'text/javascript';
          s.async = true;
          s.src = r + '?sdkid=' + e + '&lib=' + t;
          var x = d.getElementsByTagName('script')[0];
          x.parentNode.insertBefore(s, x);
        };
        ttq.load(cfg.tiktokPixel);
        ttq.page();
      })(window, document, 'ttq');
    }
  }

  var basladi = false;
  function basla() {
    if (basladi) return;
    basladi = true;
    OLAYLAR.forEach(function (o) { window.removeEventListener(o, basla, true); });
    run();
  }
  var OLAYLAR = ['pointerdown', 'touchstart', 'keydown', 'scroll', 'mousemove'];

  function bosta() {
    if ('requestIdleCallback' in window) requestIdleCallback(basla, { timeout: 3000 });
    else setTimeout(basla, 1500);
  }

  if (REKLAM.test(location.search) || SONUC.test(location.pathname)) {
    bosta();
    return;
  }
  OLAYLAR.forEach(function (o) { window.addEventListener(o, basla, { capture: true, passive: true }); });
  function say() { setTimeout(basla, BEKLE_MS); }
  if (document.readyState === 'complete') say();
  else window.addEventListener('load', say);
})();
