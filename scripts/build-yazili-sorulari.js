/**
 * Ücretsiz Yazılı Soruları bölümünü üretir: /yazili-sorulari ve /yazili-sorulari/<dönem>
 *
 * Yeni dönem ekleme:
 *   1. yazili-sorulari/veri.json içine dönemi ekleyin (en yeni en üstte)
 *   2. her set için: python scripts/yazili-pdf-ekle.py ...
 *      konu özeti varsa: python scripts/yazili-pdf-ekle.py --ozet ...
 *      100 soruluk set varsa: python scripts/yazili-pdf-ekle.py --yuz ...
 *      video çözüm geldiyse: python scripts/yazili-pdf-ekle.py --video ...  (cevap sayfasındaki düğmeleri 4. adım koyar)
 *      MEB örnek soruları: döneme "meb" alanı; dosya kopyalanmaz, resmî PDF adresine bağlantı verilir
 *        (önceki yılın kitapçıkları meb.arsiv içine, yalnız programı değişmeyen sınıflar için;
 *        MEB'in dönem çalışma kitapları meb.kitaplar içine)
 *   3. python scripts/yazili-pdf-ekle.py --paylasim <dönem>
 *   4. npm run yazili:build && npm run seo:build && npm test
 *
 * Menü ve alt bilgi programlar/yazili.html sayfasından alınır; orada değişince yeniden üretin.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const { donemler } = JSON.parse(read('yazili-sorulari/veri.json'));
const SIRA = ['Türkçe', 'Edebiyat', 'Matematik', 'Fen Bilimleri', 'Fizik', 'Kimya', 'Biyoloji', 'Sosyal Bilgiler', 'İnkılap Tarihi', 'Tarih', 'Coğrafya', 'Felsefe', 'İngilizce', 'Din Kültürü'];

// ---------- ortak menü ve alt bilgi
const kaynak = read('programlar/yazili.html');
function parca(re, ad) {
  const m = kaynak.match(re);
  if (!m) throw new Error(`programlar/yazili.html: ${ad} bulunamadı`);
  return m[0].replace(/(href|src)="\.\.\//g, '$1="/').replace(/href="([a-z0-9-]+\.html)/g, 'href="/programlar/$1');
}
const NAV = parca(/<nav style=[\s\S]*?<\/nav>\s*<script>[\s\S]*?<\/script>/, 'menü');
const FOOTER = parca(/<footer[\s\S]*?<\/footer>/, 'alt bilgi');

// ---------- yardımcılar
const adi = (d) => `${d.donem}. Dönem ${d.yazili}. Yazılı`;
const adres = (d) => `/yazili-sorulari/${d.id}`;
const siniflar = (d) => [...new Set(d.setler.map((s) => s.sinif))].sort((a, b) => a - b);
const setleri = (d, n) => d.setler.filter((s) => s.sinif === n).sort((a, b) => SIRA.indexOf(a.ders) - SIRA.indexOf(b.ders));
const boyut = (p) => `${Math.round(fs.statSync(path.join(ROOT, p)).size / 1024)} KB`;
const surum = (p) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, p))).digest('hex').slice(0, 8);
const liste = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a[a.length - 1]}`);

/** Cevap anahtarının güncel PDF'i: assets/cevap/<adres>/v<en yüksek>/ */
function cevapPdf(slug) {
  const kok = `assets/cevap/${slug}`;
  const v = fs.readdirSync(path.join(ROOT, kok)).filter((x) => /^v\d+$/.test(x)).sort((a, b) => b.slice(1) - a.slice(1))[0];
  const f = fs.readdirSync(path.join(ROOT, kok, v)).find((x) => x.endsWith('.pdf'));
  if (!f) throw new Error(`${kok}/${v}: PDF yok`);
  return `${kok}/${v}/${f}`;
}

const STIL = `
*{margin:0;padding:0;box-sizing:border-box}html{scroll-behavior:smooth}
body{font-family:"Nunito",sans-serif;background:#fff;color:#1a1f36;font-size:16px;line-height:1.6}
a{text-decoration:none;color:inherit}
.ys-in{max-width:1100px;margin:0 auto}
.ys-hero{background:#f3f6fd;padding:36px 5% 40px}
.ys-yol{font-size:14px;color:#565d70;margin-bottom:14px}.ys-yol a{color:#1a3fad}
h1,h2,h3{font-family:"Bricolage Grotesque",sans-serif;line-height:1.2;letter-spacing:-.02em;text-wrap:balance}
h1{font-size:clamp(28px,4.4vw,44px);font-weight:800;margin-bottom:12px}
.ys-hero p{max-width:640px;color:#434a5e;font-size:17px}
.ys-sinif{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.ys-sinif a{background:#fff;border:1.5px solid #c9d5f3;color:#1a3fad;font-weight:700;padding:10px 20px;border-radius:10px}
.ys-sinif a:hover{background:#1a3fad;border-color:#1a3fad;color:#fff}
.ys-sec{padding:40px 5% 8px;scroll-margin-top:68px}
.ys-sec h2{font-size:clamp(22px,2.8vw,30px);font-weight:800;margin-bottom:18px}
.ys-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,480px),1fr));gap:18px}
.ys-kart{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;border:1px solid #dfe4f0;border-radius:14px;padding:16px;align-items:start}
.ys-kart>img{width:100%;aspect-ratio:3/4;height:auto;object-fit:cover;object-position:top;border:1px solid #dfe4f0;border-radius:8px;background:#fff}
.ys-kart h3{font-size:20px;font-weight:800;margin-bottom:2px}
.ys-bilgi{font-size:14px;color:#565d70}.ys-not{font-size:14px;color:#1a3fad;font-weight:700}
.ys-kart details{margin-top:8px;font-size:14px}.ys-kart summary{cursor:pointer;color:#1a3fad;font-weight:700;padding:4px 0}
.ys-kart li{margin:3px 0 3px 18px;color:#434a5e}
.ys-dugme{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.ys-b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 16px;border-radius:10px;font-weight:700;font-size:15px;border:1.5px solid #1a3fad;color:#1a3fad;background:#fff}
.ys-b:hover{background:#eef3ff}.ys-b.ana{background:#1a3fad;color:#fff}.ys-b.ana:hover{background:#15338c}
.ys-ekran{display:inline-block;margin-top:8px;padding:4px 0;font-size:14px;color:#1a3fad;text-decoration:underline;text-underline-offset:3px}
.ys-yuz{margin-top:8px;font-size:14px;color:#434a5e}.ys-yuz a{display:inline-block;padding:4px 0;color:#1a3fad;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.ys-meb p{max-width:720px;color:#434a5e;margin-bottom:18px}.ys-meb p a{color:#1a3fad;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.ys-mg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-bottom:18px;align-items:start}
.ys-mg>div{border:1px solid #dfe4f0;border-radius:14px;padding:16px 18px}.ys-mg h3{font-size:20px;font-weight:800;margin-bottom:6px}.ys-mg ul{list-style:none}
.ys-mg li+li{border-top:1px solid #e9edf6}.ys-mg li a{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:46px;color:#1a3fad;font-weight:700}
.ys-mg .ys-bilgi{margin-bottom:6px}.ys-mg .ys-bilgi a{display:inline-block;padding:4px 0}.ys-mg ul+.ys-bilgi,.ys-mg .ys-b+.ys-bilgi{margin-top:16px}
.ys-mg li a:hover{text-decoration:underline}.ys-mg li span{font-size:14px;font-weight:400;color:#565d70;white-space:nowrap}
.ys-nasil{padding:44px 5% 8px}.ys-nasil h2{font-size:clamp(22px,2.8vw,28px);margin-bottom:12px}
.ys-nasil p{max-width:720px;margin-bottom:10px;color:#434a5e}
.ys-kamp{margin:44px 5% 56px}.ys-kamp>div{background:#0a1a4e;color:#fff;border-radius:18px;padding:30px;display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between}
.ys-kamp h2{font-size:clamp(20px,2.6vw,26px);margin-bottom:6px}.ys-kamp p{color:#d3daf0;max-width:560px}
.ys-kamp .ys-dugme{margin:0}.ys-kamp .ys-b{border-color:#fff}.ys-kamp .ys-b.ana{background:#d91f26;border-color:#d91f26}
.ys-donem{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:28px;align-items:center;border:1px solid #dfe4f0;border-radius:16px;padding:22px;margin-bottom:18px}
.ys-donem img{width:100%;height:auto;border-radius:10px;display:block}
.ys-donem h2{margin-bottom:6px}.ys-donem dl{margin:12px 0 4px;display:grid;gap:8px}
.ys-donem dl a{color:#1a3fad;font-weight:700;text-decoration:underline;text-underline-offset:3px}.ys-donem dt{display:inline}.ys-donem dd{display:inline;color:#434a5e}
a:focus-visible,summary:focus-visible{outline:3px solid #e8232a;outline-offset:2px}
@media(max-width:760px){.ys-donem{grid-template-columns:1fr}.ys-donem img{order:-1}}
@media(max-width:520px){.ys-sinif{gap:8px}.ys-sinif a{padding:10px 0;flex:1 1 70px;text-align:center;font-size:15px}.ys-kart{grid-template-columns:92px minmax(0,1fr);gap:14px;padding:14px}.ys-dugme .ys-b{flex:1 1 100%}.ys-kart .ys-dugme,.ys-kart details,.ys-kart .ys-ekran,.ys-kart .ys-yuz{grid-column:1/-1}.ys-metin{display:contents}.ys-kart .ys-dugme,.ys-kart details{margin-top:0}}
`;

function sayfa({ url, title, desc, image, ld, body }) {
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<!-- Bu sayfa scripts/build-yazili-sorulari.js ile üretilir; elle değiştirmeyin. -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/img/ovd-logo.png">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/icons.css">
<link rel="stylesheet" href="/assets/nav-logo.css">
<link rel="stylesheet" href="/assets/program-nav.css?v=20260922d">
<link rel="stylesheet" href="/assets/free-trial.css?v=20261221b" id="ovd-ft-css">
<style>${STIL}</style>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-17235832134"></script>
<script src="/assets/analytics-config.js"></script>
<script src="/assets/gtag-init.js"></script>
<script type="application/ld+json">${jsonld}</script>
</head>
<body>
${NAV}
<main>
${body}
<section class="ys-kamp"><div class="ys-in">
  <div><h2>Yazılıya öğretmenle hazırlan</h2><p>Yazılıya Hazırlık Kampı’nda canlı dersler, etütler ve soru odası var. En fazla 10 kişilik sınıflarda, 5–11. sınıflar için.</p></div>
  <div class="ys-dugme"><a class="ys-b ana" href="/programlar/yazili.html">Kampı incele</a><a class="ys-b" href="https://wa.me/905061877494?text=${encodeURIComponent('Merhaba, Yazılıya Hazırlık Kampı hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp’tan sor</a></div>
</div></section>
</main>
${FOOTER}
<script src="/assets/program-nav.js?v=20260922d" defer></script>
<script src="/assets/icons.js" defer></script>
<script src="/assets/wa-float.js" defer></script>
<script src="/assets/perf-analytics.js" defer></script>
</body>
</html>
`;
}

const yol = (...a) => ({ '@type': 'BreadcrumbList', itemListElement: a.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) });

function kart(d, s, ilk) {
  const kok = `assets/yazili-sorulari/${d.id}/${s.dosya}`;
  const cevap = cevapPdf(s.cevap);
  const ad = `${s.sinif}. sınıf ${s.ders}`;
  const ozet = s.ozet && `assets/yazili-sorulari/${d.id}/${s.ozet.dosya}.pdf`;
  return `<article class="ys-kart">
<img src="/${kok}.webp?v=${surum(`${kok}.webp`)}" width="480" height="679" alt="${esc(ad)} ${adi(d).toLowerCase()} sorularından bir sayfa"${ilk ? '' : ' loading="lazy"'}>
<div class="ys-metin">
<div><h3>${esc(s.ders)}</h3>
<p class="ys-bilgi">${s.soru} açık uçlu soru · ${s.sayfa} sayfa · ${boyut(`${kok}.pdf`).replace(" ", "&nbsp;")}</p>${s.ozet ? `\n<p class="ys-bilgi">${s.ozet.sayfa} sayfa konu özeti · ${s.ozet.pratik} pratik soru</p>` : ''}${s.video ? `\n<p class="ys-bilgi">${Object.keys(s.video.sureler).length} soruda video çözüm</p>` : ''}${s.not ? `\n<p class="ys-not">${esc(s.not)}</p>` : ''}</div>
<details><summary>Konular</summary><ul>${s.konular.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></details>
<div class="ys-dugme">${ozet ? `<a class="ys-b" href="/${ozet}" download aria-label="${esc(ad)} konu özetini indir">Konu özeti</a>` : ''}<a class="ys-b ana" href="/${kok}.pdf" download aria-label="${esc(ad)} sorularını indir">Sorular</a><a class="ys-b" href="/${cevap}" download aria-label="${esc(ad)} cevap anahtarını indir">Cevaplar</a></div>
<a class="ys-ekran" href="/cevap/${s.cevap}" aria-label="${esc(ad)} çözümlerine ekrandan bak">${s.video ? 'Çözümlere ve videolara bak' : 'Çözümlere ekrandan bak'}</a>${s.yuz ? `
<p class="ys-yuz">100 soruluk çalışma: <a href="/assets/yazili-sorulari/${d.id}/${s.yuz.dosya}.pdf" download aria-label="${esc(ad)} 100 soruluk seti indir">Sorular</a> · <a href="/cevap/${s.yuz.cevap}" aria-label="${esc(ad)} 100 soruluk setin çözümleri">Çözümler</a></p>` : ''}
</div>
</article>`;
}

/**
 * MEB'in kendi örnek soruları: PDF'ler MEB'in sunucusunda durur, buradan yalnız bağlantı verilir.
 * dersler: bu yılın açık PDF'leri. girisli: bu yılın soruları yalnız MEBİ'de (giriş ister) olan sınıflar.
 * arsiv: MEB'in önceki yıl kitapçıkları; yalnız öğretim programı değişmemiş sınıflar eklenir.
 */
const mebArsiv = (m) => (m.arsiv ? m.arsiv.dersler : []);
const mebKitap = (m) => (m.kitaplar ? m.kitaplar.dersler : []);
const mebSiniflar = (m) => [...new Set([...m.dersler.map((x) => x.sinif), ...(m.girisli || []), ...mebArsiv(m).map((x) => x.sinif), ...mebKitap(m).map((x) => x.sinif)])].sort((a, b) => a - b);
const mebListe = (dersler, n, tur = 'örnek soruları') => `<ul>${dersler.filter((x) => x.sinif === n).sort((a, b) => SIRA.indexOf(a.ders) - SIRA.indexOf(b.ders)).map((x) => `<li><a href="${esc(x.pdf)}" target="_blank" rel="noopener" aria-label="MEB ${n}. sınıf ${esc(x.ders)} ${esc(tur)}, PDF, yeni sekmede açılır">${esc(x.ders)} <span>PDF · ${x.sayfa} sayfa</span></a></li>`).join('')}</ul>`;
function mebKarti(d, n) {
  const m = d.meb;
  const p = [`<h3>${n}. sınıf</h3>`];
  if (m.dersler.some((x) => x.sinif === n)) p.push(`<p class="ys-bilgi">${d.yil} · cevaplar ve puanlama dosyanın sonunda</p>`, mebListe(m.dersler, n));
  if (mebKitap(m).some((x) => x.sinif === n)) p.push(`<p class="ys-bilgi">${d.yil} · ${esc(m.kitaplar.ad)}</p>`, mebListe(mebKitap(m), n, m.kitaplar.ad));
  if ((m.girisli || []).includes(n)) p.push(`<p class="ys-bilgi">${adi(d)} örnek soruları <a href="https://mebi.eba.gov.tr/" target="_blank" rel="noopener" aria-label="${n}. sınıf ${adi(d).toLowerCase()} örnek soruları için MEBİ’yi aç, yeni sekmede açılır">MEBİ’de</a>, giriş ister.</p>`);
  if (mebArsiv(m).some((x) => x.sinif === n)) p.push(`<p class="ys-bilgi">${m.arsiv.yil} kitapçıkları · <a href="${esc(m.arsiv.cozum[n])}" target="_blank" rel="noopener" aria-label="MEB ${n}. sınıf çözüm videoları, yeni sekmede açılır">çözüm videoları</a></p>`, mebListe(mebArsiv(m), n));
  return `<div>${p.join('')}</div>`;
}
function mebBolumu(d) {
  if (!d.meb) return '';
  const m = d.meb;
  const kitap = [...new Set(mebKitap(m).map((x) => x.sinif))];
  const eski = [...new Set(mebArsiv(m).map((x) => x.sinif))];
  return `<section class="ys-sec ys-meb" id="meb-ornek-sorular"><div class="ys-in">
<h2>MEB’in ${adi(d).toLowerCase()} örnek soruları</h2>
<p>Millî Eğitim Bakanlığının yayımladığı sorular. Derse dokun, PDF açılsın.</p>
${kitap.length ? `<p>${liste(kitap.map((n) => `${n}.`))} sınıf dosyaları MEB’in bütün dönemi kapsayan çalışma kitaplarıdır. Yazılının konularını kitabın içinden seç.</p>
` : ''}${eski.length ? `<p>${liste(eski.map((n) => `${n}.`))} sınıf PDF’leri ${m.arsiv.yil} yılına ait. Soru tarzını görmek için çöz, konuları öğretmeninin verdiği senaryodan kontrol et.</p>
` : ''}<div class="ys-mg">
${mebSiniflar(m).map((n) => mebKarti(d, n)).join('\n')}
</div>
<p>Kaynak: <a href="${esc(m.kaynak)}" target="_blank" rel="noopener">MEB Ortaöğretim Genel Müdürlüğü, OGM Materyal</a>${m.kitaplar || m.arsiv ? ` ve MEB Ölçme, Değerlendirme ve Sınav Hizmetleri Genel Müdürlüğü (${[...Object.entries(m.kitaplar ? m.kitaplar.kaynak : {}).map(([n, u]) => [`${n}. sınıf`, u]), ...(m.arsiv ? [[m.arsiv.yil, m.arsiv.kaynak]] : [])].map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')})` : ''}. Bu soruları Online VIP Dershane hazırlamadı, dosyalar MEB’in sitesinden açılır.</p>
</div></section>
`;
}

function donemSayfasi(d) {
  const sn = siniflar(d);
  const url = adres(d);
  const dersler = [...new Set(d.setler.map((s) => s.ders))].sort((a, b) => SIRA.indexOf(a) - SIRA.indexOf(b));
  return sayfa({
    url,
    title: `${adi(d)} Soruları ve Cevapları ${d.yil} (PDF) | Online VIP Dershane`,
    desc: `${d.yil} ${adi(d).toLowerCase()} soruları: ${liste(sn.map((n) => `${n}.`))} sınıf ${liste(dersler)}. ${d.setler.some((s) => s.ozet) ? 'Konu özeti, açık' : 'Açık'} uçlu sorular, adım adım cevap anahtarı, ücretsiz PDF.`,
    image: `assets/yazili-sorulari/${d.id}/paylasim.jpg`,
    ld: [
      yol(['Ana Sayfa', '/'], ['Yazılı Soruları', '/yazili-sorulari'], [`${d.yil} ${adi(d)}`, url]),
      { '@type': 'CollectionPage', name: `${d.yil} ${adi(d)} Soruları`, url: SITE + url, inLanguage: 'tr-TR', isAccessibleForFree: true, datePublished: d.yayin,
        publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` },
        hasPart: d.setler.map((s) => ({ '@type': 'LearningResource', name: `${s.sinif}. Sınıf ${s.ders} ${adi(d)} Soruları`, educationalLevel: `${s.sinif}. sınıf`, learningResourceType: 'Yazılıya hazırlık soruları', teaches: s.konular, inLanguage: 'tr-TR', isAccessibleForFree: true, url: `${SITE}/assets/yazili-sorulari/${d.id}/${s.dosya}.pdf` })) },
    ],
    body: `<header class="ys-hero"><div class="ys-in">
<p class="ys-yol"><a href="/">Ana Sayfa</a> › <a href="/yazili-sorulari">Yazılı Soruları</a> › ${d.yil}</p>
<h1>${d.yil} ${adi(d)} Soruları</h1>
<p>Sınıfını seç, dersinin ${d.setler.some((s) => s.ozet) ? 'konu özetini ve sorularını' : 'PDF’ini'} ücretsiz indir. Her setin adım adım puanlanmış cevap anahtarı var.${d.tarih ? ` Yazılılar ${esc(d.tarih)} tarihlerinde.` : ''}</p>
<nav class="ys-sinif" aria-label="Sınıflar">${sn.map((n) => `<a href="#${n}-sinif">${n}. sınıf</a>`).join('')}${d.meb ? '<a href="#meb-ornek-sorular">MEB örnek soruları</a>' : ''}</nav>
</div></header>
${sn.map((n, i) => `<section class="ys-sec" id="${n}-sinif"><div class="ys-in">
<h2>${n}. sınıf ${adi(d).toLowerCase()} soruları</h2>
<div class="ys-grid">
${setleri(d, n).map((s) => kart(d, s, i === 0)).join('\n')}
</div></div></section>`).join('\n')}
${mebBolumu(d)}<section class="ys-nasil"><div class="ys-in">
<h2>Nasıl çalışmalısın?</h2>
${d.setler.some((s) => s.ozet) ? `<p>Önce konu özetini oku ve sonundaki pratik soruları çöz. Zorlandığın konuya özetten geri dön, sonra yazılı setine geç.</p>
` : ''}<p>Setlerin ilk sayfasında, hangi senaryoda hangi soruları çözeceğini gösteren bir tablo var. Okulunun hangi senaryoyu uygulayacağını öğretmenine sor, önce o soruları çöz.</p>
<p>Soruları cevaplara bakmadan çöz. Sonra PDF’teki karekodu okut ya da cevap anahtarını indir; her adımın kaç puan ettiğini görürsün.</p>
<p>${d.meb ? 'Setlerimizdeki sorular' : 'Sorular'} Online VIP Dershane’nin hazırladığı özgün çalışma sorularıdır, okulunun yazılısındaki sorular değildir.</p>
</div></section>`,
  });
}

function merkez() {
  const url = '/yazili-sorulari';
  return sayfa({
    url,
    title: 'Yazılı Soruları ve Cevap Anahtarları (Ücretsiz PDF) | Online VIP Dershane',
    desc: 'Ortaokul ve lise yazılı soruları, dönem dönem ve ders ders. Konu özetleri, açık uçlu sorular ve adım adım cevap anahtarları ücretsiz PDF.',
    image: `assets/yazili-sorulari/${donemler[0].id}/paylasim.jpg`,
    ld: [
      yol(['Ana Sayfa', '/'], ['Yazılı Soruları', url]),
      { '@type': 'CollectionPage', name: 'Yazılı Soruları', url: SITE + url, inLanguage: 'tr-TR', isAccessibleForFree: true, hasPart: donemler.map((d) => ({ '@type': 'CollectionPage', name: `${d.yil} ${adi(d)} Soruları`, url: SITE + adres(d) })) },
    ],
    body: `<header class="ys-hero"><div class="ys-in">
<p class="ys-yol"><a href="/">Ana Sayfa</a> › Yazılı Soruları</p>
<h1>Yazılı Soruları</h1>
<p>Konu özetleri, açık uçlu yazılı soruları ve cevap anahtarları. Hepsi ücretsiz, indirip yazdırabilirsin.</p>
</div></header>
<section class="ys-sec"><div class="ys-in">
${donemler.map((d) => {
    const g = `assets/yazili-sorulari/${d.id}/paylasim.jpg`;
    return `<article class="ys-donem"><div>
<h2><a href="${adres(d)}">${d.yil} ${adi(d)}</a></h2>
<dl>${siniflar(d).map((n) => `<div><dt><a href="${adres(d)}#${n}-sinif">${n}. sınıf</a></dt> <dd>${esc(liste(setleri(d, n).map((s) => s.ders)))}</dd></div>`).join('')}${d.meb ? `<div><dt><a href="${adres(d)}#meb-ornek-sorular">MEB örnek soruları</a></dt> <dd>${liste(mebSiniflar(d.meb).map((n) => `${n}.`))} sınıf</dd></div>` : ''}</dl>
<div class="ys-dugme"><a class="ys-b ana" href="${adres(d)}">Soruları gör</a></div>
</div><img src="/${g}?v=${surum(g)}" width="1200" height="630" alt=""></article>`;
  }).join('\n')}
</div></section>`,
  });
}

// ---------- video çözümler: cevap sayfalarına soru soru düğme
const V = (s) => `<!--video-->${s}<!--/video-->`;
const V_STIL = V('<style>.vc{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 14px;margin:0 0 10px;background:#1F478F;color:#fff;font-weight:700;text-decoration:none}figure .vc{margin:0}article .vc{border-radius:8px}.vc:hover{background:#173870}.vc[hidden]{display:none}.vk{display:block;width:100%;aspect-ratio:16/9;border:0;margin-bottom:10px}.vl{margin:12px 0 0!important}.vl a{color:#1F478F;font-weight:700;display:inline-block;padding:4px 5px}</style>');
const V_KOD = V('<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a.vc");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();document.querySelectorAll("iframe.vk").forEach(function(f){f.previousElementSibling.hidden=false;f.remove()});var f=document.createElement("iframe");f.className="vk";f.title=a.textContent;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.src=a.dataset.v;a.after(f);a.hidden=true;f.focus()})</script>');

/** Cevap sayfasındaki eski video düğmelerini siler, video varsa yenilerini koyar. */
function videolu(html, video) {
  let h = html.replace(/<!--video-->[\s\S]*?<!--\/video-->/g, '');
  if (!video) return h;
  const koy = (aranan, yeni) => {
    if (h.split(aranan).length !== 2) throw new Error(`cevap sayfasında "${aranan}" bir kez geçmeli`);
    h = h.replace(aranan, () => yeni);
  };
  const sirali = Object.entries(video.sureler).map(([n, t]) => [Number(n), t]).sort((a, b) => a[1] - b[1]);
  sirali.forEach(([n, t], i) => {
    const etiket = h.includes(`<figure id="s${n}">`) ? `<figure id="s${n}">` : `<article id="s${n}">`;
    const son = sirali[i + 1] ? `&end=${sirali[i + 1][1]}` : '';
    koy(etiket, etiket + V(`<a class="vc" href="https://youtu.be/${video.youtube}?t=${t}" target="_blank" rel="noopener" data-v="https://www.youtube-nocookie.com/embed/${video.youtube}?start=${t}${son}&autoplay=1&rel=0&playsinline=1"><span aria-hidden="true">▶</span> ${n}. sorunun video çözümü</a>`));
  });
  koy('</head>', `${V_STIL}</head>`);
  koy('</header>', `${V(`<p class="vl">Video çözümü olan sorular: ${sirali.map(([n]) => n).sort((a, b) => a - b).map((n) => `<a href="#s${n}">${n}</a>`).join(' ')}</p>`)}</header>`);
  koy('</body>', `${V_KOD}</body>`);
  return h;
}

function yaz(p, s) {
  fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, p), s, 'utf8');
}
if (require.main === module) {
  yaz('yazili-sorulari/index.html', merkez());
  for (const d of donemler) yaz(`yazili-sorulari/${d.id}/index.html`, donemSayfasi(d));
  for (const s of donemler.flatMap((d) => d.setler)) {
    const p = `cevap/${s.cevap}/index.html`;
    const eski = read(p);
    const yeni = videolu(eski, s.video);
    if (yeni !== eski) yaz(p, yeni);
  }
  console.log(`yazili sorulari: ${donemler.length} donem, ${donemler.reduce((t, d) => t + d.setler.length, 0)} set`);
}
module.exports = { videolu, donemler, cevapPdf, merkez, donemSayfasi, adres };
