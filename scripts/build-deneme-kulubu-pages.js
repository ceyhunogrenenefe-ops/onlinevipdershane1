/**
 * Deneme Kulübü sınıf sayfalarını üretir: /deneme-kulubu/<slug>.html
 *
 * 10 sayfa elle tutulmaz — SEO başlığı, açıklaması ve kanonik adresi dışında
 * hepsi aynı iskelet. Paket eklenince/çıkınca betik yeniden çalıştırılır:
 *
 *   node scripts/build-deneme-kulubu-pages.js        bütün sayfalar
 *   node scripts/build-deneme-kulubu-pages.js yos    yalnız bir sayfa
 *
 * Fiyat ve takvim sayfaya GÖMÜLMEZ; çalışma anında /api/deneme-kulubu-config
 * ve koçluk panelindeki takvim ucundan okunur. Böylece kampanya bitince ya da
 * takvim değişince sayfaları yeniden üretmek gerekmez.
 */
const fs = require('fs');
const path = require('path');
const dk = require('../assets/deneme-kulubu-data.js');

const OUT_DIR = path.join(__dirname, '..', 'deneme-kulubu');

/** Paket slug'i -> katalog urun kimligi; api/_lib/products.js ile ayni kural. */
function productId(pkg) {
  if (pkg.productId) return pkg.productId;
  const s = String(pkg.slug);
  if (s === 'lgs') return 'denemeLgs';
  if (s === 'yks') return 'denemeYks';
  return 'deneme' + s.replace('-sinif', '');
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function seoDescription(pkg) {
  const adet = pkg.denemeSayisi ? `${pkg.denemeSayisi} deneme sınavı, ` : '';
  return `${pkg.short} Deneme Kulübü: ${adet}canlı gözetimli sınavlar, düzenli takvim ve dijital analiz karnesi. ${pkg.desc}`;
}

/** Sayfadan sayfaya değişen metinler. YÖS paketi online: kargo yok. */
function metinler(pkg) {
  if (pkg.slug === 'yos') {
    return {
      title: 'YÖS Deneme Kulübü 2027: 13 Online Deneme | Online VIP Dershane',
      description: `Nisan 2027 TR-YÖS'e kadar her cumartesi bir online YÖS denemesi: ${pkg.denemeSayisi} deneme, 80 özgün soru, canlı sınav, video çözüm, konu bazlı sonuç. ${dk.formatTl(pkg.price)}.`,
      badge: 'YÖS · Her cumartesi online deneme',
      feats: [
        [`${pkg.denemeSayisi} online deneme`, '3. Deneme’den 15. Deneme’ye, 9 Ocak - 3 Nisan 2027 arasında her cumartesi saat 12.00’de (Türkiye saati).'],
        ['TR-YÖS düzeninde özgün sorular', 'Her denemenin sorularını biz hazırlarız: 40 Sayısal Yetenek + 40 Temel Matematik sorusu, 100 dakika. Soru kökleri Türkçe ve İngilizce.'],
        ['Canlı sınav', 'Deneme günü çevrim içi oturumda, bizim karşımızda sınava girersiniz.'],
        ['Sanal optik', 'Kitapçık ekranda açılır, cevaplar sanal optik forma kodlanır. Kargo beklemezsiniz.'],
        ['Video çözüm', 'Sınavdan sonra soruların video çözümlerini izlersiniz.'],
        ['Değerlendirme', 'Ders ve konu bazlı doğru, yanlış, boş ve net; hangi konuya dönmeniz gerektiği görünür.']
      ],
      ekstra: `
<section class="dk-sec">
  <div class="dk-wrap">
    <h2 class="dk-h2">Merak edilenler</h2>
    <div class="dk-faq">
      <details><summary>YÖS grup derslerinize kayıtlı değilim, alabilir miyim?</summary><p>Evet. Bu paket derslerimize katılmayan adaylara da açıktır.</p></details>
      <details><summary>Ödedikten sonra denemelere nasıl gireceğim?</summary><p>Ödemenizden sonra ekibimiz sizinle iletişime geçer, sınav sistemindeki hesabınızı açar ve giriş bilgilerinizi iletir.</p></details>
      <details><summary>2. Deneme pakete dahil mi?</summary><p>Hayır. Paket 9 Ocak 2027’deki 3. Deneme ile başlar, 3 Nisan 2027’deki 15. Deneme ile biter.</p></details>
    </div>
  </div>
</section>
`,
      takvimLead: 'Saatler Türkiye saatidir. Pakete 3. Deneme ve sonrası dahildir. 2027-TR-YÖS/1 sınavı 11 Nisan 2027’dedir.',
      adEtiketi: 'Ad soyad',
      telefon: 'Yurt dışındaysanız ülke koduyla: +49…',
      liste: ['YÖS deneme takvimini anlatalım', 'Sınav sistemine nasıl girileceğini gösterelim', 'Örnek sonuç raporunu paylaşalım']
    };
  }
  return {
    title: `${pkg.short} Deneme Kulübü 2026–2027 | Online VIP Dershane`,
    description: seoDescription(pkg),
    badge: `${pkg.groupLabel} · Canlı gözetimli deneme`,
    feats: [
      ['Canlı gözetimli sınavlar', 'Belirlenen gün ve saatte çevrim içi oturum; gözetmenler katılımı takip eder.'],
      ['Düzenli takvim', 'Hangi denemenin ne zaman çözüleceği baştan bellidir.'],
      ['Dijital analiz karnesi', 'Ders bazlı doğru/yanlış/boş, net, konu bazlı eksik ve gelişim grafiği.'],
      ['Gelişim takibi', 'Önceki denemelerle karşılaştırma; sezon boyunca gelişim eğrisi.']
    ],
    ekstra: '',
    takvimLead: 'Takvim eğitim sistemimizden canlı okunur; tarih değiştiğinde burası da güncellenir.',
    adEtiketi: 'Veli adı soyadı',
    telefon: '05XX XXX XX XX',
    liste: [`${pkg.short} takvimini anlatalım`, 'Gönderim planını paylaşalım', 'Analiz karnesini örnekle gösterelim']
  };
}

function page(pkg) {
  const m = metinler(pkg);
  const gorsel = `/${pkg.image.replace(/\.jpg$/, '')}`;
  const url = `https://onlinevipdershane.com/deneme-kulubu/${pkg.slug}`;
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(m.title)}</title>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon-96.png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="description" content="${esc(m.description)}">
<meta property="og:title" content="${esc(pkg.title)} — Online VIP Dershane">
<meta property="og:description" content="${esc(pkg.desc)}">
<meta property="og:image" content="https://onlinevipdershane.com/${pkg.image}">
<!-- Kalan paylaşım etiketleri: python scripts/build-paylasim-kartlari.py -->
<link rel="canonical" href="${url}">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/icons.css">
<link rel="stylesheet" href="../assets/nav-logo.css">
<link rel="stylesheet" href="../assets/cart.css?v=4">
<link rel="stylesheet" href="../assets/deneme-kulubu.css?v=6">
<style>
:root{--navy:#1a3fad;--navy2:#0f2a7a;--navy3:#0a1a4e;--accent:#e8232a;--accent2:#c8191f;--gold:#f5c542;--light:#f5f5f7;--border:#e5e5e7;--text:#1a1f36;--muted:#6e6e73;--shadow:0 4px 24px rgba(26,63,173,.08);}
*{box-sizing:border-box;}
body{margin:0;font-family:'Nunito',system-ui,-apple-system,sans-serif;color:var(--text);background:#fff;-webkit-font-smoothing:antialiased;}
a{color:inherit;}
.dk-nav{position:sticky;top:0;z-index:200;background:rgba(255,255,255,.97);border-bottom:1px solid var(--border);backdrop-filter:blur(12px);}
.dk-nav-in{max-width:1200px;margin:0 auto;padding:0 5%;display:flex;align-items:center;gap:14px;height:68px;}
.dk-nav-in img{height:50px;width:auto;object-fit:contain;}
.dk-nav-mid{flex:1;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;}
.dk-nav-mid a{font-size:14px;font-weight:600;color:var(--muted);padding:7px 12px;border-radius:9px;text-decoration:none;}
.dk-nav-mid a.on{color:var(--navy);font-weight:800;background:#f0f5ff;}
.dk-nav-cta{padding:9px 16px;border-radius:10px;font-size:13px;font-weight:800;background:var(--accent);color:#fff;white-space:nowrap;text-decoration:none;}
@media(max-width:760px){.dk-nav-mid{display:none;}}
footer.dk-foot{background:var(--navy3);color:rgba(255,255,255,.82);padding:34px 0;}
footer.dk-foot .dk-wrap{display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:center;}
footer.dk-foot a{color:#fff;text-decoration:none;font-size:14px;}
</style>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-17235832134"></script>
<script src="../assets/analytics-config.js"></script>
<script src="../assets/gtag-init.js"></script>
</head>
<body>

<nav class="dk-nav">
  <div class="dk-nav-in">
    <a href="/"><img src="../assets/img/ovd-logo-200.webp" alt="Online VIP Dershane"></a>
    <div class="dk-nav-mid">
      <a href="/">Ana Sayfa</a>
      <a href="/deneme-kulubu" class="on">Deneme Kulübü</a>
      <a href="/kitap-atolyesi.html">Kitap Atölyesi</a>
      <a href="/iletisim.html">İletişim</a>
    </div>
    <a class="dk-nav-cta" href="#kayit">Kayıt Ol</a>
  </div>
</nav>

<header class="dk-detail-hero">
  <div class="dk-wrap">
    <div class="dk-breadcrumb"><a href="/">Ana Sayfa</a> › <a href="/deneme-kulubu">Deneme Kulübü</a> › ${esc(pkg.short)}</div>
    <span class="dk-badge">${esc(m.badge)}</span>
    <h1>${esc(pkg.title)}</h1>
    <p style="max-width:640px;line-height:1.65;color:rgba(255,255,255,.9);margin:0 0 6px;">${esc(pkg.desc)}</p>
    <p style="font-weight:800;color:var(--gold);margin:0;" id="dkDetailCount"></p>
    <div class="dk-detail-price" id="dkDetailPrice" data-slug="${esc(pkg.slug)}"></div>
    <div class="dk-deadline" style="color:#ffd9a8;" id="dkDetailDeadline"></div>
    <div class="dk-hero-img" style="max-width:560px;">
      <img src="${gorsel}-1280.webp" srcset="${gorsel}-480.webp 480w, ${gorsel}-720.webp 720w, ${gorsel}-1280.webp 1280w" sizes="(max-width:600px) 90vw, 560px" alt="${esc(pkg.short)} Deneme Kulübü" width="1280" height="720" loading="eager">
    </div>
    <div class="dk-cta-row" style="margin-top:18px;">
      <a class="dk-btn dk-btn--primary dk-buy" data-urun="${productId(pkg)}" href="/sepet.html?program=${productId(pkg)}">Kredi Kartıyla Hemen Al</a>
      <a class="dk-btn dk-btn--ghost dk-buy" data-urun="${productId(pkg)}" href="/sepet.html?program=${productId(pkg)}">Sepete Ekle</a>
      <a class="dk-btn dk-btn--ghost" href="#kayit">Önce Bilgi Alayım</a>
      <a class="dk-btn dk-btn--ghost" href="#takvim">Takvimi Gör</a>
    </div>
  </div>
</header>

<section class="dk-sec">
  <div class="dk-wrap">
    <h2 class="dk-h2">Bu pakette neler var?</h2>
    <div class="dk-feats">
${m.feats.map((f) => `      <div class="dk-feat"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('\n')}
    </div>
  </div>
</section>

<section class="dk-sec dk-sec--alt" id="takvim">
  <div class="dk-wrap">
    <h2 class="dk-h2">${esc(pkg.short)} deneme takvimi</h2>
    <p class="dk-lead">${esc(m.takvimLead)}</p>
    <div id="dkCalendar" data-level="${esc(pkg.level)}"></div>
  </div>
</section>
${m.ekstra}
<section class="dk-sec" id="kayit">
  <div class="dk-wrap">
    <h2 class="dk-h2">${esc(pkg.short)} için kayıt</h2>
    <p class="dk-lead">Formu doldurun, size uygun saatte arayalım.</p>
    <div class="dk-form-grid">
      <form class="dk-form" id="dkForm" data-paket="${esc(pkg.slug)}" novalidate>
        <div class="dk-field">
          <label for="dkVeli">${esc(m.adEtiketi)}</label>
          <input id="dkVeli" name="veli" type="text" autocomplete="name" required placeholder="Ad Soyad">
        </div>
        <div class="dk-field">
          <label for="dkTel">Telefon numarası</label>
          <input id="dkTel" name="telefon" type="tel" inputmode="tel" autocomplete="tel" required placeholder="${esc(m.telefon)}">
        </div>
        <div class="dk-field">
          <label for="dkPaket">İlgilenilen paket</label>
          <select id="dkPaket" name="paket" required></select>
        </div>
        <div class="dk-field">
          <label for="dkAranma">Tercih edilen aranma zamanı</label>
          <select id="dkAranma" name="aranma">
            <option>Fark etmez</option>
            <option>Sabah (09-12)</option>
            <option>Öğleden sonra (12-17)</option>
            <option>Akşam (17-21)</option>
          </select>
        </div>
        <div class="dk-field">
          <label for="dkNot">Eklemek istedikleriniz <span style="font-weight:400;color:#6e6e73">(isteğe bağlı)</span></label>
          <textarea id="dkNot" name="not" placeholder="Varsa sorularınız"></textarea>
        </div>
        <label class="dk-check">
          <input type="checkbox" name="kvkk" required>
          <span>Kişisel verilerimin, başvurumun değerlendirilmesi ve tarafımla iletişime geçilmesi amacıyla işlenmesine onay veriyorum. <a href="/gizlilik.html" target="_blank" rel="noopener">Aydınlatma metni</a></span>
        </label>
        <button type="submit" class="dk-btn dk-btn--primary dk-btn--wide">Başvurumu Gönder</button>
        <div class="dk-msg" id="dkFormMsg" role="status" aria-live="polite"></div>
      </form>
      <aside class="dk-side">
        <h3>Hemen konuşalım</h3>
        <ul>
${m.liste.map((l) => `          <li>${esc(l)}</li>`).join('\n')}
        </ul>
        <a class="dk-wa" href="https://wa.me/905061877494?text=${encodeURIComponent('Merhaba, ' + pkg.title + ' hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp'tan yazın</a>
      </aside>
    </div>
    <p style="text-align:center;margin-top:26px;"><a href="/deneme-kulubu" style="color:var(--navy);font-weight:700;">← Bütün sınıfları gör</a></p>
  </div>
</section>

<footer class="dk-foot">
  <div class="dk-wrap">
    <span>© <span id="dkYear"></span> Online VIP Dershane · Olduğunuz yerden, olmak istediğiniz yere.</span>
    <span><a href="/">Ana Sayfa</a> · <a href="/deneme-kulubu">Deneme Kulübü</a> · <a href="/gizlilik.html">Gizlilik</a></span>
  </div>
</footer>

<script>document.getElementById('dkYear').textContent=new Date().getFullYear();</script>
<script src="../assets/deneme-kulubu-data.js?v=20261230c"></script>
<script src="../assets/products.js?v=20261230c"></script>
<script src="../assets/cart.js?v=20261230c"></script>
<script src="../assets/deneme-kulubu.js?v=8"></script>
<script src="../assets/perf-analytics.js" defer></script>
</body>
</html>
`;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const written = [];
  const istenen = process.argv[2];
  for (const pkg of dk.PACKAGES.concat(dk.YOS_PAKET).filter((p) => !istenen || p.slug === istenen)) {
    const file = path.join(OUT_DIR, `${pkg.slug}.html`);
    fs.writeFileSync(file, page(pkg), 'utf8');
    written.push(`${pkg.slug}.html`);
  }
  console.log(`deneme kulubu sayfalari uretildi (${written.length}): ${written.join(', ')}`);
}

main();
