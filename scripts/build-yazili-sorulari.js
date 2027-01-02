/**
 * Ücretsiz Yazılı Soruları bölümünü üretir: /yazili-sorulari, /yazili-sorulari/<dönem> ve
 * içeriği olan setler için /yazili-sorulari/<dönem>/<sınıf>-sinif-<ders>
 *
 * Yeni dönem ekleme:
 *   1. yazili-sorulari/veri.json içine dönemi ekleyin (en yeni en üstte)
 *      (setleri daha hazır olmayan dönem "yaklasan" listesinde durur: tarih sayfası çıkar; setler gelince
 *      aynı kimlikle "donemler"e taşıyın, adres değişmez)
 *   2. her set için: python scripts/yazili-pdf-ekle.py ...
 *      konu özeti varsa: python scripts/yazili-pdf-ekle.py --ozet ...
 *      100 soruluk set varsa: python scripts/yazili-pdf-ekle.py --yuz ...
 *      video çözüm geldiyse: python scripts/yazili-pdf-ekle.py --video ...  (cevap sayfasındaki düğmeleri 4. adım koyar)
 *      MEB örnek soruları: döneme "meb" alanı; dosya kopyalanmaz, resmî PDF adresine bağlantı verilir
 *        (önceki yılın kitapçıkları meb.arsiv içine, yalnız programı değişmeyen sınıflar için;
 *        MEB'in dönem çalışma kitapları meb.kitaplar içine)
 *   3. python scripts/yazili-pdf-ekle.py --paylasim <dönem>
 *      Ders sayfası (konu tablosu, çözümlü sorular): yazili-sorulari/icerik/<cevap adresi>.json dosyasını ve
 *      assets/yazili-sorulari/<dönem>/soru/ içindeki şekilleri ekleyin; sayfa kendiliğinden oluşur.
 *      100 soruluk setin ekrandan çözülen soruları: yazili-sorulari/yuz/<cevap adresi>.json dosyasını ve
 *      assets/yazili-sorulari/<dönem>/soru100/ içindeki şekilleri ekleyin; soruları çözüm sayfasına bu betik koyar.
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
const { donemler, yaklasan = [] } = JSON.parse(read('yazili-sorulari/veri.json'));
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
// Satır sonu işletim sistemine göre değişmesin diye metin dosyaları LF ile özetlenir
const surum = (p) => {
  const b = fs.readFileSync(path.join(ROOT, p));
  return crypto.createHash('md5').update(/\.(svg|css|js)$/.test(p) ? b.toString('utf8').replace(/\r\n/g, '\n') : b).digest('hex').slice(0, 8);
};
const liste = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a[a.length - 1]}`);

/** Cevap anahtarının güncel PDF'i: assets/cevap/<adres>/v<en yüksek>/ */
function cevapPdf(slug) {
  const kok = `assets/cevap/${slug}`;
  const v = fs.readdirSync(path.join(ROOT, kok)).filter((x) => /^v\d+$/.test(x)).sort((a, b) => b.slice(1) - a.slice(1))[0];
  const f = fs.readdirSync(path.join(ROOT, kok, v)).find((x) => x.endsWith('.pdf'));
  if (!f) throw new Error(`${kok}/${v}: PDF yok`);
  return `${kok}/${v}/${f}`;
}

// ---------- ders sayfası içeriği: sablon/web/aktar.py ile soru setlerinin kaynağından üretilir
const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const kucuk = (s) => s.toLocaleLowerCase('tr');
// Cümle içinde ders adı: dil adları büyük harfle başlar (7. sınıf Türkçe, 7. sınıf İngilizce)
const dersKucuk = (s) => (/^(Türkçe|İngilizce)$/.test(s) ? s : kucuk(s));
const dersAdres = (d, s) => `${adres(d)}/${s.sinif}-sinif-${kucuk(s.ders).replace(/[çğıöşü]/g, (c) => TR[c]).replace(/ /g, '-')}`;
const icerikler = {};
const dersler = (d) => d.setler.filter((s) => icerik(s));
function icerik(s) {
  if (!(s.cevap in icerikler)) {
    const p = `yazili-sorulari/icerik/${s.cevap}.json`;
    icerikler[s.cevap] = fs.existsSync(path.join(ROOT, p)) ? JSON.parse(read(p)) : null;
  }
  return icerikler[s.cevap];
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
.ys-kart h3{font-size:20px;font-weight:800;margin-bottom:2px}.ys-kart h3 a{display:inline-block;padding:4px 0}.ys-kart h3 a:hover{color:#1a3fad;text-decoration:underline;text-underline-offset:3px}
.ys-hero a[href="#takvim"]{color:#1a3fad;font-weight:700;text-decoration:underline}.ys-takvim{overflow-x:auto;margin:14px 0 16px}.ys-takvim table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.45}.ys-takvim th,.ys-takvim td{border:1px solid #dfe4f0;padding:9px 10px;text-align:left;vertical-align:top}.ys-takvim thead th{background:#eef3fb}.ys-takvim small{color:#565d70}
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

function sayfa({ url, title, desc, image, ld, body, bas = '', son = '' }) {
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
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon-96.png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/icons.css">
<link rel="stylesheet" href="/assets/nav-logo.css">
<link rel="stylesheet" href="/assets/program-nav.css?v=20261227">
<link rel="stylesheet" href="/assets/free-trial.css?v=20261221b" id="ovd-ft-css">
<style>${STIL}</style>
${bas}<!-- Google tag (gtag.js) -->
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
${son}</body>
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
<div><h3>${icerik(s) ? `<a href="${dersAdres(d, s)}">${esc(s.ders)}</a>` : esc(s.ders)}</h3>
<p class="ys-bilgi">${s.soru} açık uçlu soru · ${s.sayfa} sayfa · ${boyut(`${kok}.pdf`).replace(" ", "&nbsp;")}</p>${s.ozet ? `\n<p class="ys-bilgi">${s.ozet.sayfa} sayfa konu özeti · ${s.ozet.pratik} pratik soru</p>` : ''}${s.video ? `\n<p class="ys-bilgi">${Object.keys(s.video.sureler).length} soruda video çözüm</p>` : ''}${s.not ? `\n<p class="ys-not">${esc(s.not)}</p>` : ''}</div>
${icerik(s) ? `<a class="ys-ekran" href="${dersAdres(d, s)}" aria-label="${esc(ad)} senaryoları ve çözümlü sorular">Senaryolar ve çözümlü sorular</a>` : ''}<details><summary>Konular</summary><ul>${s.konular.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></details>
<div class="ys-dugme">${ozet ? `<a class="ys-b" href="/${ozet}" download aria-label="${esc(ad)} konu özetini indir">Konu özeti</a>` : ''}<a class="ys-b ana" href="/${kok}.pdf" download aria-label="${esc(ad)} sorularını indir">Sorular</a><a class="ys-b" href="/${cevap}" download aria-label="${esc(ad)} cevap anahtarını indir">Cevaplar</a></div>
<a class="ys-ekran" href="/cevap/${s.cevap}" aria-label="${esc(ad)} çözümlerine ekrandan bak">${s.video ? 'Çözümlere ve videolara bak' : 'Çözümlere ekrandan bak'}</a>${s.yuz ? `
<p class="ys-yuz">100 soruluk çalışma: <a href="/assets/yazili-sorulari/${d.id}/${s.yuz.dosya}.pdf" download aria-label="${esc(ad)} 100 soruluk seti indir">PDF</a> · <a href="/cevap/${s.yuz.cevap}" aria-label="${esc(ad)} 100 soru ve çözümü">Sorular ve çözümler</a></p>` : ''}${s.senaryolu ? `
<p class="ys-yuz">${s.senaryolu.senaryo} senaryo, ${s.senaryolu.soru} soru: <a href="/${s.senaryolu.dosya}" download aria-label="${esc(ad)} ${s.senaryolu.senaryo} senaryo ${s.senaryolu.soru} soruluk kitapçığı indir">PDF</a> · <a href="/cevap/${s.senaryolu.cevap}" aria-label="${esc(ad)} ${s.senaryolu.senaryo} senaryo çözümleri">Çözümler</a></p>` : ''}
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

/** MEB takviminde bu sınıf ve dersin sınav günü; takvimde olmayan ders (8. sınıf, 7 ve 11. sınıf İngilizce) için null: günü okul belirler. */
const sinavGunu = (d, sinif, ders) => (d.gunler || []).find((g) => g.siniflar.includes(sinif) && g.dersler.includes(ders)) || null;

/** Dönem sayfasındaki gün gün takvim: ortaokul ve lise yan yana. */
function takvimBolumu(d) {
  if (!d.gunler) return '';
  const ad = (x) => (x === 'Edebiyat' ? 'Türk dili ve edebiyatı' : /^(Tür|İng)/.test(x) ? x : x[0] + kucuk(x.slice(1)));
  const hucre = (t, lise) => d.gunler.filter((g) => g.tarih === t && (g.siniflar[0] > 8) === lise).map((g) => `${g.dersler.map((x, i) => (i && !/^(Tür|İng|Edeb)/.test(x) ? kucuk(x) : ad(x))).join(', ')}${g.siniflar.length < 3 || g.ulkeGeneli ? ` <small>(${g.siniflar.join(' ve ')}. sınıf${g.ulkeGeneli ? ', ülke geneli' : ''})</small>` : ''}`).join('<br>');
  const gunler = [...new Set(d.gunler.map((g) => g.tarih))];
  return `<section class="ys-sec" id="takvim"><div class="ys-in">
<h2>${adi(d)} takvimi: hangi ders hangi gün?</h2>
<div class="ys-takvim"><table><thead><tr><th scope="col">Tarih</th><th scope="col">Ortaokul (5, 6, 7)</th><th scope="col">Lise (9, 10, 11)</th></tr></thead><tbody>
${gunler.map((t) => `<tr><th scope="row">${t.replace(/ \d{4} /, ' ')}</th><td>${hucre(t, false)}</td><td>${hucre(t, true)}</td></tr>`).join('\n')}
</tbody></table></div>
<p>8. sınıfın, 7 ve 11. sınıf İngilizcenin ve tabloda olmayan derslerin gününü okulun belirler. Sınav saatini de okulundan öğren. Okul geneli mazeret sınavları 11–19 Ocak’ta. Kaynak: <a href="${esc(d.takvimKaynak)}" target="_blank" rel="noopener">MEB duyurusu</a>.</p>
</div></section>
`;
}

function donemSayfasi(d) {
  const sn = siniflar(d);
  const url = adres(d);
  const dersler = [...new Set(d.setler.map((s) => s.ders))].sort((a, b) => SIRA.indexOf(a) - SIRA.indexOf(b));
  return sayfa({
    url,
    title: `${adi(d)} Soruları ve Cevapları ${d.yil} (PDF)`,
    desc: `${d.yil} ${adi(d).toLowerCase()} soruları: ${sn[0]}–${sn[sn.length - 1]}. sınıf için ${d.setler.length} set. ${d.setler.some((s) => s.ozet) ? 'Konu özeti, açık' : 'Açık'} uçlu sorular, adım adım cevap anahtarı, ücretsiz PDF.`,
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
<p>Sınıfını seç, dersinin ${d.setler.some((s) => s.ozet) ? 'konu özetini ve sorularını' : 'PDF’ini'} ücretsiz indir. Her setin adım adım puanlanmış cevap anahtarı var.${d.tarih ? ` Okul geneli yazılılar ${esc(d.tarih)} tarihlerinde.${d.gunler ? ' <a href="#takvim">Hangi ders hangi gün?</a>' : ''}` : ''}</p>
<nav class="ys-sinif" aria-label="Sınıflar">${sn.map((n) => `<a href="#${n}-sinif">${n}. sınıf</a>`).join('')}${d.meb ? '<a href="#meb-ornek-sorular">MEB örnek soruları</a>' : ''}</nav>
</div></header>
${takvimBolumu(d)}${sn.map((n, i) => `<section class="ys-sec" id="${n}-sinif"><div class="ys-in">
<h2>${n}. sınıf ${adi(d).toLowerCase()} soruları</h2>
<div class="ys-grid">
${setleri(d, n).map((s) => kart(d, s, i === 0)).join('\n')}
</div></div></section>`).join('\n')}
${mebBolumu(d)}<section class="ys-nasil"><div class="ys-in">
<h2>Nasıl çalışmalısın?</h2>
${d.setler.some((s) => s.ozet) ? `<p>Önce konu özetini oku ve sonundaki pratik soruları çöz. Zorlandığın konuya özetten geri dön, sonra yazılı setine geç.</p>
` : ''}<p>Setlerin ilk sayfasında, hangi senaryoda hangi soruları çözeceğini gösteren bir tablo var. Okulunun hangi senaryoyu uygulayacağını öğretmenine sor, önce o soruları çöz. <a href="/blog/yazilida-senaryo-ne-demek">Senaryo ne demek?</a></p>
<p>Soruları cevaplara bakmadan çöz. Sonra PDF’teki karekodu okut ya da cevap anahtarını indir; her adımın kaç puan ettiğini görürsün.</p>
<p>${d.meb ? 'Setlerimizdeki sorular' : 'Sorular'} Online VIP Dershane’nin hazırladığı özgün çalışma sorularıdır, okulunun yazılısındaki sorular değildir.</p>
</div></section>`,
  });
}

// Setleri daha hazır olmayan dönem: yalnız MEB'in açıkladığı tarihler ve hazırlık yolu; konu tahmini yazılmaz
function yaklasanSayfasi(y) {
  const url = adres(y);
  const bu = donemler[0];
  const ad = `${y.donem}. Dönem ${y.yazili}. Yazılı`;
  const ilk = y.takvim.filter((x) => x.yazili === y.yazili);
  const gun = (x) => `${x.tarih}: ${x.sinif}. sınıf ${/^Tür/.test(x.ders) ? x.ders : kucuk(x.ders)}`;
  const sss = [
    [`${y.donem}. dönem ${y.yazili}. yazılılar ne zaman?`, `Ülke geneli ortak yazılılar iki gün yapılır. ${ilk.map(gun).join('. ')}. Öbür derslerin gününü okulun duyurur.`],
    ['8 ve 12. sınıfların ülke geneli ortak yazılısı var mı?', 'Hayır. MEB’in bu yılki takviminde 6, 7, 9 ve 10. sınıflar var. 5, 8, 11 ve 12. sınıfların yazılı günlerini okulundan öğrenebilirsin.'],
    [`${y.donem}. dönem ${y.yazili}. yazılı konuları belli mi?`, `Henüz değil. MEB, ${y.yil} ${y.donem}. dönem için konu ve soru dağılımını yayımlamadı. Yayımlayınca bu sayfaya ekleyeceğiz.`],
    ['Sorular test mi, açık uçlu mu?', 'Ülke geneli ortak yazılılarda sorular açık uçludur, cevabını kendin yazarsın. Ocaktaki sınavların süresi 40 dakika.'],
  ];
  return sayfa({
    url,
    title: `${ad} Ne Zaman? ${y.yil} Tarihleri ve Hazırlık`,
    desc: `${y.yil} ${ad.toLowerCase()} tarihleri: ${ilk.map((x) => `${x.sinif}. sınıf ${/^Tür/.test(x.ders) ? x.ders : kucuk(x.ders)} ${x.tarih.replace(/ 2027 .*/, '')}`).join(', ')}. MEB takvimi ve ücretsiz açık uçlu sorular.`,
    image: `assets/yazili-sorulari/${bu.id}/paylasim.jpg`,
    bas: DERS_STIL,
    ld: [
      yol(['Ana Sayfa', '/'], ['Yazılı Soruları', '/yazili-sorulari'], [`${y.yil} ${ad}`, url]),
      { '@type': 'WebPage', name: `${y.yil} ${ad} Tarihleri`, url: SITE + url, inLanguage: 'tr-TR', dateModified: y.guncel, publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` } },
      { '@type': 'FAQPage', mainEntity: sss.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) },
    ],
    body: `<header class="ys-hero"><div class="ys-in"><div class="yd-ust">
<p class="ys-yol"><a href="/">Ana Sayfa</a> › <a href="/yazili-sorulari">Yazılı Soruları</a> › ${y.yil} ${ad}</p>
<h1>${y.yil} ${ad} Ne Zaman?</h1>
<p>Ülke geneli ortak yazılılar ${ilk.map((x) => `<b>${x.tarih}</b> (${x.sinif}. sınıf ${/^Tür/.test(x.ders) ? x.ders : kucuk(x.ders)})`).join(' ve ')} günü yapılır. Öbür derslerin gününü okulun duyurur.</p>
</div></div></header>
<section class="yd-sec"><div class="yd">
<h2>${y.donem}. dönem ülke geneli yazılı takvimi</h2>
<div class="yd-tablo"><table class="yd-sen"><thead><tr><th scope="col">Tarih</th><th scope="col">Sınıf ve ders</th><th scope="col">Yazılı</th></tr></thead><tbody>
${y.takvim.map((x) => `<tr><th scope="row">${x.tarih}</th><td>${x.sinif}. sınıf ${esc(/^Tür/.test(x.ders) ? x.ders : kucuk(x.ders))}</td><td>${x.yazili}. yazılı</td></tr>`).join('\n')}
</tbody></table></div>
<p>Takvimi MEB duyurdu: <a href="${esc(y.takvimKaynak)}" target="_blank" rel="noopener">MEB’in ülke geneli yazılı takvimi</a>. Bu dört sınavda bütün Türkiye aynı gün yazılı olur.</p>
</div></section>
<section class="yd-sec"><div class="yd">
<h2>Konular açıklandı mı?</h2>
<p>MEB, ${y.donem}. dönemin konu ve soru dağılımını henüz yayımlamadı (27 Aralık 2026). Geçen yıl bu sınavın kılavuzu 16 Mart’ta çıkmıştı: <a href="${esc(y.gecenKilavuz)}" target="_blank" rel="noopener">2025-2026 duyurusu</a>. Bu yılın dağılımı farklı olabilir, o yüzden yeni tabloyu bekle.</p>
<p>Dağılım yayımlanınca konu tablosunu, soruları ve cevap anahtarlarını bu sayfaya ekleyeceğiz.</p>
</div></section>
<section class="yd-sec"><div class="yd">
<h2>Şimdiden nasıl hazırlanırsın?</h2>
<ol class="yd-liste">
<li><b>Yarıyıl tatilinde (25 Ocak–5 Şubat) eksiğini kapat.</b> 1. dönem yazılılarında puan kaybettiğin soruları yeniden çöz.</li>
<li><b>Açık uçlu soruya alış.</b> Cevabını adım adım yaz, sonra puanlı cevap anahtarıyla kendin puanla.</li>
<li><b>Konuyu işlendiği hafta tekrar et.</b> 2. dönem 8 Şubat’ta başlıyor; nisana yaklaşık sekiz hafta var.</li>
<li><b>Kılavuz çıkınca planını ona göre daralt.</b> Soru gelmeyecek konuları sona bırak.</li>
</ol>
<p>Alıştırma için ${bu.donem}. dönem ${bu.yazili}. yazılı setlerimizi kullanabilirsin. Soruları açık uçludur, cevap anahtarları puanlıdır ve ücretsizdir:</p>
<ul class="yd-diger">${siniflar(bu).map((n) => `<li><a href="${adres(bu)}#${n}-sinif">${n}. sınıf</a></li>`).join('')}</ul>
</div></section>
<section class="yd-sec yd-sss" id="sss"><div class="yd">
<h2>Sık sorulan sorular</h2>
${sss.map(([a, b]) => `<h3>${esc(a)}</h3>\n<p>${esc(b)}</p>`).join('\n')}
</div></section>`,
  });
}

function merkez() {
  const url = '/yazili-sorulari';
  return sayfa({
    url,
    title: 'Yazılı Soruları ve Cevapları (Ücretsiz PDF) | Online VIP Dershane',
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
${yaklasan.map((y) => `<p class="ys-bilgi">Sıradaki: <a href="${adres(y)}">${y.yil} ${y.donem}. dönem ${y.yazili}. yazılı tarihleri</a></p>`).join('\n')}
</div></section>`,
  });
}

// ---------- video çözümler: cevap sayfalarına soru soru düğme
const V = (s) => `<!--video-->${s}<!--/video-->`;
const V_STIL = V('<style>.vc{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 14px;margin:0 0 10px;background:#1F478F;color:#fff;font-weight:700;text-decoration:none}figure .vc{margin:0}article .vc{border-radius:8px}.vc:hover{background:#173870}.vc[hidden]{display:none}.vk{display:block;width:100%;aspect-ratio:16/9;border:0;margin-bottom:10px}.vl{margin:12px 0 0!important}.vl a{color:#1F478F;font-weight:700;display:inline-block;padding:4px 5px}</style>');
const V_KOD = V('<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a.vc");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();document.querySelectorAll("iframe.vk").forEach(function(f){f.previousElementSibling.hidden=false;f.remove()});var f=document.createElement("iframe");f.className="vk";f.title=a.textContent;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.src=a.dataset.v;a.after(f);a.hidden=true;f.focus()})</script>');

/** Videodaki sorular zaman sırasıyla: [soru no, başlangıç, bitiş] (saniye) */
const bolumler = (video) => Object.entries(video.sureler).map(([n, t]) => [Number(n), t]).sort((a, b) => a[1] - b[1]).map(([n, t], i, d) => [n, t, d[i + 1] ? d[i + 1][1] : video.uzunluk]);
// Ders sayfası: soru numarası ya da Google'dan gelen ?t=saniye, videoyu o sorudan açar
const ATLA_KOD = '<script>(function(){var v=document.querySelector("a.yd-video");if(!v)return;var k=v.dataset.v;function git(t){v.dataset.v=k.replace("?","?start="+t+"&");v.click();v.parentNode.scrollIntoView({block:"start",behavior:"instant"})}document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(".yd-sn a");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();git(+a.dataset.t)});var m=/[?&]t=(\\d+)/.exec(location.search);if(m)addEventListener("load",function(){git(+m[1])})})()</script>';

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

// ---------- 100 soruda: çözüm sayfasına soruların kendisi
const Y = (s) => `<!--yuz-->${s}<!--/yuz-->`;
const Y_STIL = Y(`<style>
header p.yol{font-size:.85rem;margin:8px 0 0;color:#5B6677}header p.yol a{color:#1F478F;display:inline-block;padding:4px 0}.pdf{margin:0 8px 8px 0}
#hepsi{display:block;border:2px solid #1F478F;background:#fff;color:#1F478F;font:inherit;font-weight:700;border-radius:8px;min-height:46px;padding:8px 18px;cursor:pointer}#hepsi[hidden]{display:none}
.q p{margin:0 0 8px}.q ol,.q ul{margin:0 0 8px}.q small{color:#5B6677;font-size:.85rem;white-space:nowrap}.q ul{padding-left:22px}
summary{cursor:pointer;color:#1F478F;font-weight:700;padding:9px 0}summary:focus-visible{outline:3px solid #E8322F;outline-offset:2px}details[open]>summary{border-top:1px solid #C9D5EA;margin-bottom:4px}
.ok,.nt{border-radius:8px;padding:12px 14px;margin:0 0 10px;background:#EEF3FB}.nt{background:#FFF6DC}main>.nt{font-size:.95rem;margin-bottom:12px}.ok>:last-child,.nt>:last-child{margin-bottom:0}.kb{display:block;color:#1F478F;margin-bottom:4px}
.mt{background:#fff;border:1px solid #C9D5EA;border-left:4px solid #1F478F;border-radius:10px;padding:14px 16px;margin:0 0 12px}.mt>:last-child{margin-bottom:0}.mt>.mb{margin:0 0 8px;font-weight:700;color:#1F478F}.mt p{margin:0 0 8px}.gm a{display:inline-block;padding:6px 0;color:#1F478F;font-size:.9rem;font-weight:600}
.tb{overflow-x:auto;margin:0 0 10px}table{border-collapse:collapse;width:100%;font-size:.95rem}th,td{border:1px solid #C9D5EA;padding:7px 9px;text-align:left;height:36px}th{background:#1F478F;color:#fff}
.q img,.mt img{display:block;max-width:100%;height:auto;margin:0 auto 10px}.or{text-align:center}.ky{color:#5B6677;font-size:.85rem}ol.nk{list-style:decimal}
.kz span{display:inline-block;background:#EEF3FB;border:1px solid #C9D5EA;border-radius:8px;padding:3px 10px;margin:0 4px 6px 0}
math{font-family:"Noto Sans Math","Cambria Math","STIX Two Math",math;font-size:1.05em;math-style:normal}
.dv{border-top:1.5px solid;line-height:1;display:inline-block}.q p,.q li,.mt p,details li,details p{overflow-wrap:anywhere}@media(max-width:520px){table{font-size:.88rem}th,td{padding:6px}}
.dg ul{list-style:none;padding:0;margin:0 0 16px;display:flex;flex-wrap:wrap;gap:8px}.dg a{display:inline-flex;align-items:center;min-height:44px;background:#fff;border:1px solid #C9D5EA;border-radius:8px;padding:8px 14px;color:#1F478F;font-weight:600;text-decoration:none}
</style>`);
// Karekodla (#s12) gelen kâğıttaki soruyu çözmüştür: bütün çözümler açık başlar. Sayfa içinde "Git" yalnız o soruyu açar.
const Y_KOD = Y(`<script>(function(){var D=[].slice.call(document.querySelectorAll("article details")),b=document.getElementById("hepsi"),acik=false;function hep(v){acik=v;D.forEach(function(d){d.open=v});b.textContent=v?"Bütün çözümleri kapat":"Bütün çözümleri aç"}function git(ilk){var m=/^#([sk]\\d+)$/.exec(location.hash),a=m&&document.getElementById(m[1]);if(!a)return;var d=a.querySelector("details");if(ilk)hep(true);else if(d)d.open=true;a.scrollIntoView({behavior:"instant"})}b.hidden=false;b.onclick=function(){hep(!acik)};addEventListener("hashchange",function(){git(false)});git(true);var el=false;["wheel","touchstart","keydown"].forEach(function(t){addEventListener(t,function(){el=true},{passive:true,once:true})});addEventListener("load",function(){if(!el)git(true)})})()</script>`);
const yuzVeri = (s) => { const p = s.yuz && `yazili-sorulari/yuz/${s.yuz.cevap}.json`; return p && fs.existsSync(path.join(ROOT, p)) ? JSON.parse(read(p)) : null; };
const yuzleri = (d) => d.setler.filter((s) => yuzVeri(s));

/** 100 soruluk setin çözüm sayfasına soruları koyar ve sayfayı aramaya açar; veri yoksa sayfaya dokunmaz. */
function yuzlu(html, d, s, c = yuzVeri(s)) {
  if (!c) return html;
  let h = html.replace(/<!--yuz-->[\s\S]*?<!--\/yuz-->/g, '').replace(/<meta name="robots"[^>]*>\n?/, '');
  const koy = (aranan, yeni) => {
    if (h.split(aranan).length !== 2) throw new Error(`cevap/${s.yuz.cevap}: "${aranan}" bir kez geçmeli`);
    h = h.replace(aranan, () => yeni);
  };
  const kok = `assets/yazili-sorulari/${d.id}`;
  const SD = `${s.sinif}. Sınıf ${s.ders}`;
  const sd = `${s.sinif}. sınıf ${dersKucuk(s.ders)}`;
  const url = `/cevap/${s.yuz.cevap}`;
  const govde = (x) => x.replace(/\{S\}\/([^"]+)" alt="([^"]*)" width="(\d+)" height="(\d+)"/g, (_, f, alt, w, b) => `/${kok}/soru100/${f}?v=${surum(`${kok}/soru100/${f}`)}" alt="${alt}" width="${Math.round(w * 1.6)}" height="${Math.round(b * 1.6)}"`)
    .replace(/<table>/g, '<div class="tb"><table>').replace(/<\/table>/g, '</table></div>');
  const title = `${SD} ${adi(d)} 100 Soru ${d.yil}`;
  let konu = '';
  const bas = `${SD} ${adi(d).toLowerCase()} için 100 açık uçlu soru ve puanlı çözümü. `;
  for (const k of c.konular) { const y = konu ? `${konu}, ${k.ad}` : k.ad; if ((bas + y).length > 138) break; konu = y; }
  const desc = `${bas}${konu ? `Konular: ${konu}${konu.split(', ').length < c.konular.length ? '…' : '.'} ` : ''}Ücretsiz.`;
  const grup = (m) => (m.ilk === m.son ? `${m.ilk}. soru` : `${m.ilk}${m.son - m.ilk > 1 ? '–' : ' ve '}${m.son}. sorular`);
  h = h.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<h1>(.*?): (?:Sorular ve )?Çözümler<\/h1>/, (_, a) => `<h1>${a}: Sorular ve Çözümler</h1>`)
    .replace(/(<a class="pdf"[^>]*>)(?:PDF olarak aç|Çözümler \(PDF\))</, (_, a) => `${a}Çözümler (PDF)<`);
  const ld = { '@context': 'https://schema.org', '@graph': [
    yol(['Ana Sayfa', '/'], ['Yazılı Soruları', '/yazili-sorulari'], [`${d.yil} ${adi(d)}`, adres(d)], ...(icerik(s) ? [[SD, dersAdres(d, s)]] : []), ['100 Soruda', url]),
    { '@type': 'LearningResource', '@id': `${SITE}${url}#set`, name: `${SD} 100 Soruda ${adi(d)}: Sorular ve Çözümler`, url: SITE + url, inLanguage: 'tr-TR', isAccessibleForFree: true,
      learningResourceType: 'Yazılıya hazırlık soruları', educationalLevel: `${s.sinif}. sınıf`, about: s.ders, teaches: c.konular.map((k) => duz(k.ad)),
      publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` },
      associatedMedia: [[`${kok}/${s.yuz.dosya}.pdf`, 'Sorular'], [cevapPdf(s.yuz.cevap), 'Çözümler']].map(([p, ad]) => ({ '@type': 'MediaObject', name: `${SD} 100 Soruda ${ad}`, contentUrl: `${SITE}/${p}`, encodingFormat: 'application/pdf' })) },
  ] };
  const veri = JSON.stringify(c);
  koy('</head>', `${Y_STIL}${Y(`${veri.includes('<math') ? mathFont(veri) : ''}<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/${kok}/paylasim.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon-96.png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
`)}</head>`);
  koy('<h1>', `${Y(`<p class="yol"><a href="/yazili-sorulari">Yazılı Soruları</a> › <a href="${adres(d)}">${adi(d)}</a>${icerik(s) ? ` › <a href="${dersAdres(d, s)}">${esc(sd)}</a>` : ''} › 100 Soruda</p>`)}<h1>`);
  koy('</h1>', `</h1>${Y(`<p>${esc(sd)} ${d.donem}. dönem ${d.yazili}. yazılısı için ${c.konular.length} konuda 100 soru. Her sorunun altında puanlı çözümü var.</p>`)}`);
  koy('<a class="pdf"', `${Y(`<a class="pdf" href="/${kok}/${s.yuz.dosya}.pdf" aria-label="${esc(sd)} 100 soruluk setin sorularını PDF olarak aç">Sorular (PDF)</a>`)}<a class="pdf"`);
  koy('</header>', `${Y('<button type="button" id="hepsi" hidden>Bütün çözümleri aç</button>')}</header>`);
  c.sorular.forEach((q, i) => {
    const n = i + 1;
    const m = c.metinler.find((x) => x.ilk <= n && n <= x.son);
    const k = c.konular.find((x) => x.bas === n);
    const re = new RegExp(`<article id="s${n}">(<h3>.*?</h3>)([\\s\\S]*?)</article>`);
    const e = h.match(re);
    if (!e) throw new Error(`cevap/${s.yuz.cevap}: ${n}. çözüm yok`);
    const once = `${k && k.hatirla ? `<div class="nt">${govde(k.hatirla)}</div>` : ''}${m && m.ilk === n ? `<section class="mt" id="m${n}"><p class="mb">${grup(m)} için</p>${govde(m.html)}</section>` : ''}`;
    const don = m && m.ilk !== n ? `<p class="gm"><a href="#m${m.ilk}">↑ ${grup(m)} için verilen bölüm</a></p>` : '';
    h = h.replace(re, () => `${once ? Y(once) : ''}<article id="s${n}">${e[1]}${Y(`<div class="q">${govde(q)}${don}</div><details><summary>Çözümü göster</summary>`)}${e[2]}${Y('</details>')}</article>`);
  });
  const diger = yuzleri(d).filter((x) => x !== s && (x.sinif === s.sinif || x.ders === s.ders));
  koy('</main>', `${Y(`<section class="dg"><h2>Diğer yazılı çalışmaları</h2><ul>${icerik(s) ? `<li><a href="${dersAdres(d, s)}">${esc(sd)} konuları ve senaryoları</a></li>` : ''}${diger.map((x) => `<li><a href="/cevap/${x.yuz.cevap}">${x.sinif}. sınıf ${esc(dersKucuk(x.ders))}, 100 soru</a></li>`).join('')}<li><a href="${adres(d)}">Bütün sınıflar ve dersler</a></li></ul></section>`)}</main>`);
  koy('</body>', `${Y_KOD}</body>`);
  return h;
}

// ---------- ders sayfası
const DERS_STIL = `<style>
.yd{max-width:820px;margin:0 auto}.yd-sec{padding:36px 5% 4px;scroll-margin-top:68px}.yd h2{font-size:clamp(22px,2.8vw,30px);font-weight:800;margin-bottom:12px}
.yd p,.yd li{color:#2c3347}.yd>p{margin-bottom:12px}.yd a:not(.ys-b){color:#1a3fad;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.ys-hero .ys-dugme{margin-top:20px}.ys-hero p+p{margin-top:10px}
.yd-tablo{overflow-x:auto;margin:14px 0 16px}.yd table{border-collapse:collapse;width:100%;font-size:15px}
.yd th,.yd td{border:1px solid #d3dbec;padding:8px 10px;text-align:left;vertical-align:middle}.yd th{background:#1f478f;color:#fff;font-weight:700}
.yd-sen th:not(:first-child),.yd-sen td:not(:first-child){text-align:center;font-variant-numeric:tabular-nums}.yd-sen tbody th{background:#fff;color:#1a1f36;font-weight:600}.yd-sen td b{color:#1a3fad}.yd-sen tr.top>*{background:#eef3fb;color:#1a1f36;font-weight:700}
.yd-gizli{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.yd-tablo{position:relative}.yd-plan{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:8px 18px;margin-bottom:12px}.yd-plan b{color:#1a1f36}
.yd-liste{display:grid;gap:8px;margin:0 0 12px 20px}.yd-liste li::marker{color:#d91f26}
.yd-soru{border:1px solid #dfe4f0;border-radius:14px;padding:20px;margin:0 0 18px;scroll-margin-top:80px}.yd-soru h3{font-size:20px;font-weight:800;margin-bottom:2px}.yd-soru>.ys-bilgi{margin-bottom:12px}
.yd-m{margin-bottom:12px}.yd-sekil{margin:14px 0;text-align:center}.yd-sekil img,.yansekil img{max-width:100%;height:auto}
.yd-sik{list-style:none;counter-reset:s;display:grid;gap:10px;margin:12px 0}.yd-sik>li{counter-increment:s;position:relative;padding-left:28px}.yd-sik>li::before{content:counter(s,lower-alpha) ")";position:absolute;left:0;color:#1a3fad;font-weight:700}
.yd-puan{color:#565d70;font-size:14px;white-space:nowrap}.yd small{color:#565d70;font-size:14px}
.yd-soru details{border-top:1px solid #e3e8f3;margin-top:14px}.yd-soru summary{cursor:pointer;color:#1a3fad;font-weight:700;padding:12px 0;min-height:44px}
.yd-hata{background:#fdf0ef;border-radius:8px;padding:10px 14px;margin:12px 0 4px;font-size:15px}.yd-hata b{color:#b3161c}
.okuma{background:#f7f9fd;border-radius:10px;padding:16px 18px;margin-bottom:14px}.okuma figcaption{font-weight:800;color:#1f478f;margin-bottom:8px;font-size:17px}.okuma p{margin-bottom:10px}.okuma .kaynak{font-size:14px;color:#565d70;margin:8px 0 0}.okuma .kim{font-weight:700;margin-bottom:4px}
.yansekil{float:right;margin:0 0 10px 16px}.okuma::after{content:"";display:block;clear:both}.yd-sozluk{font-size:15px}
.yd-sss h3{font-size:18px;font-weight:800;margin:16px 0 4px}
.yd-diger{display:flex;flex-wrap:wrap;gap:8px 10px;margin-bottom:16px;list-style:none}.yd-diger a{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1.5px solid #c9d5f3;border-radius:10px;text-decoration:none!important}.yd-diger a:hover{background:#eef3ff}
math{font-family:"Noto Sans Math","Cambria Math","STIX Two Math",math;font-size:1.02em;math-style:normal}math .k{font-weight:700}
.vc{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 14px;margin:12px 0 0;background:#1F478F;color:#fff!important;font-weight:700;text-decoration:none!important;border-radius:8px}.vc:hover{background:#173870}.vc[hidden]{display:none}.vk{display:block;width:100%;aspect-ratio:16/9;border:0;margin:12px 0 0;border-radius:8px}
.yd-video{position:relative;display:block;border-radius:12px;overflow:hidden;padding:0;margin:0 0 12px;background:#0a1a4e}.yd-video img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}.yd-video span{position:absolute;left:14px;bottom:14px;background:#d91f26;color:#fff;border-radius:8px;padding:10px 16px}
.yd-sn{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0 0 12px}.yd-sn a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:4px 10px;border:1.5px solid #c9d5f3;border-radius:10px;font-weight:700;text-decoration:none!important}.yd-sn a:hover{background:#eef3ff}
.ys-hero .yd-ust{max-width:820px}
@media(max-width:520px){.yd-soru{padding:16px 14px}.yd th,.yd td{padding:7px 6px;font-size:14px}.yansekil{float:none;margin:0 0 10px;text-align:center}}
@media(max-width:360px){.yd-sik>li{min-width:0;overflow-x:auto}}
</style>
`;
// Google Fonts yalnız sayfadaki formüllerde geçen işaretleri gönderir (Android'de matematik yazı tipi yok)
function mathFont(html) {
  const harf = new Set('()[]|√');
  for (const [m] of html.matchAll(/<math[\s\S]*?<\/math>/g)) {
    for (const h of duz(m).replace(/\s/g, '')) harf.add(h);
    // Tek harfli değişkenler eğik çizilir: eğik karşılıkları ayrı işaretlerdir
    for (const [, h] of m.matchAll(/<mi[^>]*>([A-Za-zα-ω])<\/mi>/g)) {
      const k = h.charCodeAt(0);
      harf.add(h === 'h' ? 'ℎ' : String.fromCodePoint(k > 900 ? 0x1d6fc + k - 0x3b1 : k > 96 ? 0x1d44e + k - 97 : 0x1d434 + k - 65));
    }
  }
  return `<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Math&display=swap&text=${encodeURIComponent([...harf].sort().join(''))}" rel="stylesheet">\n`;
}
const duz = (h) => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const saat = (n) => `PT${Math.floor(n / 60)}M${n % 60}S`;
const aralik = (a) => { const x = Math.min(...a), y = Math.max(...a); return x === y ? `${x}` : `${x} ile ${y} arasında`; };

function soruKarti(d, s, c, q, sira) {
  const sekil = (h) => h.replace(/data-svg="([^"]+)"/g, (_, f) => { const p = `assets/yazili-sorulari/${d.id}/soru/${f}`; return `src="/${p}?v=${surum(p)}" loading="lazy"`; });
  const sen = c.plan.map((p, i) => (p.includes(q.no) ? i + 1 : 0)).filter(Boolean);
  const v = s.video && s.video.sureler[q.no] !== undefined ? s.video.sureler[q.no] : null;
  const sonra = v === null ? null : Object.values(s.video.sureler).filter((t) => t > v).sort((a, b) => a - b)[0];
  return `<article class="yd-soru" id="soru-${sira}">
<h3>Soru ${sira}: ${esc(q.ad)}</h3>
<p class="ys-bilgi">${c.ulkeGeneli ? '' : `Senaryo ${liste(sen.map(String))} · `}10 puan · setteki ${q.no}. soru${c.kilavuz && c.kilavuz.disi.includes(q.no) ? ' · bu konu MEB’in bu sınav için yayımladığı dağılımda yok' : ''}</p>
${q.on ? `${sekil(q.on)}\n` : ''}${q.metin ? `<div class="yd-m">${q.metin}</div>
` : ''}${q.sekil ? `<div class="yd-sekil">${sekil(q.sekil)}</div>\n` : ''}${q.tablo ? `<div class="yd-tablo">${q.tablo}</div>\n` : ''}<ol class="yd-sik">${q.sik.map((x, i) => `<li>${x.replace(/^<p>([^]*?)<\/p>$/, '$1')} <span class="yd-puan">(${q.puan[i]} puan)</span></li>`).join('')}</ol>
<details><summary>Çözümü göster</summary>
${q.csekil ? `<div class="yd-sekil">${sekil(q.csekil)}</div>\n` : ''}<ol class="yd-sik">${q.cevap.map((x) => `<li>${x}</li>`).join('')}</ol>
<p class="yd-hata"><b>Sık yapılan hata:</b> ${q.hata}</p>
</details>${v === null ? '' : `
<a class="vc" href="https://youtu.be/${s.video.youtube}?t=${v}" target="_blank" rel="noopener" data-v="https://www.youtube-nocookie.com/embed/${s.video.youtube}?start=${v}${sonra ? `&end=${sonra}` : ''}&autoplay=1&rel=0&playsinline=1"><span aria-hidden="true">▶</span> Bu sorunun video çözümü</a>`}
</article>`;
}

function kilavuzBolumu(kl) {
  return `<p>MEB, bu sınavın kılavuzunu 25 Aralık 2026’da yayımladı. Tablo o kılavuzdaki dağılımdır: <a href="${esc(kl.pdf)}" target="_blank" rel="noopener">MEB kılavuzunu aç (PDF)</a>. ${esc(kl.puan)}.</p>
<div class="yd-tablo"><table class="yd-sen"><thead><tr><th scope="col">Konu</th><th scope="col">Soru</th></tr></thead><tbody>
${kl.dagilim.map(([k, x]) => `<tr><th scope="row">${esc(k)}</th><td><b>${x}</b></td></tr>`).join('\n')}
<tr class="top"><th scope="row">Toplam soru</th><td>${kl.soru}</td></tr>
</tbody></table></div>
<p>Setimizden bu dağılıma göre çözeceğin sorular:</p>
<ul class="yd-plan">${kl.denemeler.map((p, i) => `<li><b>Deneme ${i + 1}:</b> ${p.join(', ')}</li>`).join('')}</ul>
<p>${esc(kl.not)}</p>
<p class="ys-bilgi">PDF’in ilk sayfasındaki tablo kılavuzdan önce hazırlandı. Güncel olan bu sayfadaki tablodur.</p>`;
}

function dersSayfasi(d, s) {
  const c = icerik(s);
  const url = dersAdres(d, s);
  const sd = `${s.sinif}. sınıf ${dersKucuk(s.ders)}`;
  const SD = `${s.sinif}. Sınıf ${s.ders}`;
  const kok = `assets/yazili-sorulari/${d.id}`;
  const n = c.plan.length;
  const kl = c.kilavuz; // MEB ülke geneli sınavın kılavuzunu yayımladıysa: gerçek dağılım, soru sayısı, puanlar
  const adet = c.plan.map((p) => p.length);
  const mebBul = (l) => l.find((x) => x.sinif === s.sinif && x.ders === s.ders);
  const meb = d.meb && mebBul(d.meb.dersler);
  const eskiMeb = d.meb && !meb && mebBul(mebArsiv(d.meb));
  const girisli = d.meb && !meb && !eskiMeb && (d.meb.girisli || []).includes(s.sinif);
  // deneme: ülke geneli sınavın MEB dağılımı yok, tablo setimizden kurduğumuz denemeleri gösterir
  const SEN = c.deneme ? 'Deneme' : 'Senaryo';
  const gun = sinavGunu(d, s.sinif, s.ders);
  if (c.tarih && gun && gun.tarih !== c.tarih) throw new Error(`${s.sinif}. sınıf ${s.ders}: içerik ve takvim tarihi farklı`);
  const tarih = c.tarih ? `${c.tarih} günü bütün ülkede aynı sorularla yapılır` : gun ? `${gun.tarih} günü yapılır` : d.gunler ? `${d.tarih.split(' ').slice(-2).join(' ')} içinde yapılır, gününü okulun belirler` : `${d.tarih} tarihlerinde yapılır`;
  // "Şiir (2); kısa metin (7)": ayraçtaki senaryo numarası yalnız tabloda anlamlı
  const konuAdlari = kl ? kl.dagilim.map((k) => k[0]) : c.kapsam.map((k) => k[1].replace(/ \(\d[\d, ]*\)/g, ''));
  const sss = [
    [`${sd} ${d.yazili}. yazılı ne zaman?`, c.tarih ? `${d.yil} eğitim öğretim yılında ${d.donem}. dönem ${d.yazili}. yazılı ${esc(tarih)}.` : `${d.yil} eğitim öğretim yılında ${d.donem}. dönem ${d.yazili}. yazılı ${gun ? `MEB takvimine göre ${esc(tarih)}. Saatini okulun duyurur.` : d.gunler ? `${esc(tarih)}. Bu ders MEB’in ortak sınav takviminde yok.` : `${esc(tarih)}. Kesin günü ve saati okulun duyurur.`}`],
    [`${sd} ${d.donem}. dönem ${d.yazili}. yazılı konuları neler?`, `${kl ? 'MEB’in kılavuzuna göre: ' : c.deneme ? 'MEB konu dağılımını henüz açıklamadı. Setimizde şu konular var: ' : c.ulkeGeneli ? 'MEB’in 2025-2026 dağılımında şu konular vardı: ' : ''}${kl ? esc(kl.dagilim.map(([k, x]) => `${kucuk(k)} (${x} soru)`).join(', ')) : esc(konuAdlari.join('; '))}.`],
    ...(kl ? [
      [`${sd} ${d.yazili}. yazılıda kaç soru çıkacak?`, `${kl.soru} açık uçlu soru çıkacak, süre 40 dakika. ${esc(kl.puan)}, toplam 100.`],
      ['Sınav saat kaçta?', 'Tam gün eğitimde ve sabahçı grupta 10.30’da, öğlenci grupta 14.30’da başlar.'],
      ['Sınava giremezsem ne olur?', 'Okulun mazeretini kabul ederse 15 Ocak 2027 Cuma günü mazeret sınavına girersin. Velin, mazereti sınavdan sonraki 5 iş günü içinde okul müdürlüğüne yazılı bildirmeli.'],
    ] : []),
    c.ulkeGeneli
      ? ['Bu yazılıda senaryo var mı?', `Hayır. Ülke geneli ortak sınavda okullar senaryo seçmez, ${kl ? 'dağılım herkes için aynıdır. Sabahçı ve öğlenci gruplara aynı dağılımda, farklı sorular sorulur.' : 'herkes aynı soruları çözer.'}${kl ? '' : ' '}${kl ? '' : c.deneme ? `Tablodaki ${n} deneme bizim hazırladığımız dağılımdır, MEB’in dağılımı değildir.` : `Tablodaki dağılım MEB’in 2025-2026’da yayımladığı ${n} senaryoya aittir ve yalnız fikir verir.`}`]
      : ['Okulum hangi senaryoyu uygulayacak?', `MEB bu yazılı için ${n} senaryo yayımladı. Okul bunlardan birini seçer ve sorular o senaryoya göre hazırlanır. Hangisinin seçildiğini ders öğretmenine sor.`],
    ...(c.ulkeGeneli ? [] : [[`${sd} ${d.yazili}. yazılıda kaç soru çıkar?`, `MEB’in senaryolarında ${aralik(adet)} soru var. Sayı, okulunun seçtiği senaryoya göre değişir.`]]),
    ['Bu sorular okuldaki yazılıda çıkar mı?', `Bunlar Online VIP Dershane’nin hazırladığı özgün çalışma sorularıdır, okulunun yazılısındaki sorular değildir. ${c.ulkeGeneli ? 'Aynı konuları ve açık uçlu soru tarzını' : 'MEB senaryolarındaki konuları ve açık uçlu soru tarzını'} çalışman için hazırlandı.`],
    ['PDF ücretsiz mi?', `Evet. ${s.soru} soruluk set, ${s.ozet ? `${s.ozet.sayfa} sayfalık konu özeti ve` : ''} puanlı cevap anahtarı ücretsizdir, üyelik gerekmez.`],
  ];
  const ayniSinif = setleri(d, s.sinif).filter((x) => x !== s && icerik(x));
  const ayniDers = d.setler.filter((x) => x.ders === s.ders && x !== s && icerik(x)).sort((a, b) => a.sinif - b.sinif);
  const video = s.video && s.video.yayin ? s.video : null;
  const kapak = `${kok}/${s.dosya}.webp`;
  // Arama sonucunda kesilmesin: başlık 65, açıklama 160 karakteri geçmez (scripts/test-basliklar.js)
  const kisa = `${SD} ${adi(d)} Soruları ${d.yil}`;
  const title = kisa.length > 59 ? kisa : `${kisa} (PDF)`;
  const descTemel = `${SD} ${adi(d).toLowerCase()} soruları ve cevapları ${d.yil}: ${kl ? 'MEB soru dağılımı' : c.deneme ? `${n} deneme` : c.ulkeGeneli ? 'soru dağılımı' : `${n} MEB senaryosu`}, konular, ${c.sorular.length} çözümlü örnek soru, ${s.soru} soruluk ücretsiz PDF.`;
  const sinavTarihi = (c.tarih || (gun && gun.tarih) || '').split(' ').slice(0, 2).join(' ');
  const descTarihli = `${descTemel} Sınav ${sinavTarihi}.`;
  const desc = sinavTarihi && descTarihli.length <= 160 ? descTarihli : descTemel;
  const dagilimBolumu = () => `${c.giris ? `<p>${c.giris}</p>` : `<p>Sütunlar MEB’in ${n} senaryosunu, sayılar o senaryoda konudan gelecek soru sayısını gösterir. Okulunun senaryosunda çizgi olan konudan soru gelmez. <a href="/blog/yazilida-senaryo-ne-demek">Senaryo ne demek?</a></p>`}
<div class="yd-tablo"><table class="yd-sen"><thead><tr><th scope="col">Konu</th>${c.plan.map((_, i) => `<th scope="col"><span aria-hidden="true">${n > 5 ? '' : 'S'}${i + 1}</span><span class="yd-gizli">${SEN} ${i + 1}</span></th>`).join('')}</tr></thead><tbody>
${c.kapsam.map((k) => `<tr><th scope="row">${esc(k[1])}</th>${k[2].map((x) => `<td>${x ? `<b>${x}</b>` : '–'}</td>`).join('')}</tr>`).join('\n')}
<tr class="top"><th scope="row">Toplam soru</th>${adet.map((x) => `<td>${x}</td>`).join('')}</tr>
</tbody></table></div>
<p>Setimizde her ${kucuk(SEN)} için çözeceğin sorular:</p>
<ul class="yd-plan">${c.plan.map((p, i) => `<li><b>${SEN} ${i + 1}:</b> ${p.join(', ')}</li>`).join('')}</ul>`;
  const html = JSON.stringify(c);
  return sayfa({
    url, title, desc,
    image: `assets/yazili-sorulari/${d.id}/paylasim.jpg`,
    bas: (html.includes('<math') ? mathFont(html) : '') + DERS_STIL,
    son: s.video ? `${V_KOD.replace(/<!--\/?video-->/g, '')}\n${video ? `${ATLA_KOD}\n` : ''}` : '',
    ld: [
      yol(['Ana Sayfa', '/'], ['Yazılı Soruları', '/yazili-sorulari'], [`${d.yil} ${adi(d)}`, adres(d)], [SD, url]),
      { '@type': 'LearningResource', '@id': `${SITE}${url}#set`, name: `${SD} ${adi(d)} Soruları ve Cevapları`, url: SITE + url, inLanguage: 'tr-TR', isAccessibleForFree: true, datePublished: c.yayin, ...(kl ? { dateModified: kl.guncel } : {}),
        learningResourceType: 'Yazılıya hazırlık soruları', educationalLevel: `${s.sinif}. sınıf`, about: s.ders, teaches: konuAdlari, image: `${SITE}/${kapak}`,
        publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` },
        associatedMedia: [[`${kok}/${s.dosya}.pdf`, 'Sorular'], [cevapPdf(s.cevap), 'Cevap anahtarı'], ...(s.ozet ? [[`${kok}/${s.ozet.dosya}.pdf`, 'Konu özeti']] : []), ...(s.senaryolu ? [[s.senaryolu.dosya, `${s.senaryolu.senaryo} Senaryo ${s.senaryolu.soru} Soru`]] : [])].map(([p, ad]) => ({ '@type': 'MediaObject', name: `${SD} ${adi(d)} ${ad}`, contentUrl: `${SITE}/${p}`, encodingFormat: 'application/pdf' })) },
      { '@type': 'FAQPage', mainEntity: sss.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: duz(b) } })) },
      ...(video ? [{ '@type': 'VideoObject', name: `${SD} ${adi(d)} Soruları ve Çözümleri`, description: `${SD} ${adi(d).toLowerCase()} setindeki ${Object.keys(video.sureler).length} açık uçlu sorunun adım adım çözümü.`, thumbnailUrl: `https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`, uploadDate: video.yayin, duration: saat(video.uzunluk), embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtube}`, inLanguage: 'tr-TR',
        hasPart: bolumler(video).map(([no, bas, son]) => ({ '@type': 'Clip', name: `${no}. sorunun çözümü`, startOffset: bas, endOffset: son, url: `${SITE}${url}?t=${bas}` })) }] : []),
    ],
    body: `<header class="ys-hero"><div class="yd-ust ys-in">
<p class="ys-yol"><a href="/">Ana Sayfa</a> › <a href="/yazili-sorulari">Yazılı Soruları</a> › <a href="${adres(d)}">${d.yil} ${adi(d)}</a> › ${esc(sd)}</p>
<h1>${esc(SD)} ${adi(d)} Soruları ve Cevapları</h1>
<p>${esc(sd)}${s.ders === 'Edebiyat' ? ' (Türk dili ve edebiyatı)' : ''} ${d.donem}. dönem ${d.yazili}. yazılısı ${esc(tarih)}. ${kl ? `MEB kılavuzuna göre ${kl.soru} açık uçlu soru çıkacak, süre 40 dakika.` : c.ulkeGeneli ? 'MEB soru dağılımını sınavdan önce kılavuzla duyuracak.' : `MEB ${n} senaryo yayımladı, okulun bunlardan birini uygular.`} Aşağıda konuları, ${kl ? 'hangi konudan kaç soru geleceğini' : c.deneme ? 'hazırladığımız denemelerin soru dağılımını' : c.ulkeGeneli ? 'geçen yılın soru dağılımını' : 'her senaryoda hangi konudan kaç soru geleceğini'} ve ${c.sorular.length} çözümlü soruyu bulacaksın.</p>
${s.senaryolu ? `<p>${s.senaryolu.senaryo} senaryoluk, ${s.senaryolu.soru} soruluk kitapçık ve ${s.soru} soruluk set ücretsiz PDF.</p>` : `<p>${s.soru} soruluk setin tamamı ücretsiz PDF.</p>`}
<div class="ys-dugme">${s.senaryolu ? `<a class="ys-b ana" href="/${s.senaryolu.dosya}" download aria-label="${esc(sd)} ${s.senaryolu.senaryo} senaryo ${s.senaryolu.soru} soruluk kitapçığı indir">${s.senaryolu.senaryo} senaryo, ${s.senaryolu.soru} soru (PDF)</a>` : ''}<a class="ys-b${s.senaryolu ? '' : ' ana'}" href="/${kok}/${s.dosya}.pdf" download aria-label="${esc(sd)} sorularını indir">${s.senaryolu ? `${s.soru} soru` : 'Sorular'} (PDF)</a>${s.ozet ? `<a class="ys-b" href="/${kok}/${s.ozet.dosya}.pdf" download aria-label="${esc(sd)} konu özetini indir">Konu özeti (PDF)</a>` : ''}<a class="ys-b" href="/${cevapPdf(s.cevap)}" download aria-label="${esc(sd)} cevap anahtarını indir">${s.senaryolu ? `${s.soru} sorunun cevapları` : 'Cevap anahtarı'} (PDF)</a></div>${s.senaryolu ? `<p class="ys-yuz"><a href="/cevap/${s.senaryolu.cevap}">${s.senaryolu.soru} soruluk kitapçığın çözümlerine ekrandan bak</a></p>` : ''}
</div></header>
<section class="yd-sec" id="konular"><div class="yd">
<h2>Yazılı konuları ve ${c.ulkeGeneli ? 'soru dağılımı' : 'MEB senaryoları'}</h2>
${kl ? kilavuzBolumu(kl) : dagilimBolumu()}${meb ? `
<p>MEB’in kendi hazırladığı sorulara da bak: <a href="${esc(meb.pdf)}" target="_blank" rel="noopener">MEB ${esc(sd)} örnek soruları (PDF, ${meb.sayfa} sayfa)</a></p>` : ''}${eskiMeb ? `
<p>MEB’in ${d.meb.arsiv.yil} yılında yayımladığı sorulara da bak: <a href="${esc(eskiMeb.pdf)}" target="_blank" rel="noopener">MEB ${esc(sd)} örnek soruları (PDF, ${eskiMeb.sayfa} sayfa)</a></p>` : ''}${girisli ? `
<p>MEB’in bu yıl hazırladığı ${esc(sd)} örnek soruları <a href="https://mebi.eba.gov.tr/" target="_blank" rel="noopener">MEBİ’de</a>, giriş ister.</p>` : ''}
</div></section>
<section class="yd-sec" id="hatirla"><div class="yd">
<h2>Yazılıdan önce hatırla</h2>
${c.hatirla.replace('<ul>', '<ul class="yd-liste">')}${s.ozet ? `
<p>Konuların tamamı ${s.ozet.sayfa} sayfalık özette, ${s.ozet.pratik} pratik soruyla: <a href="/${kok}/${s.ozet.dosya}.pdf" download>${esc(sd)} konu özetini indir</a></p>` : ''}
</div></section>
<section class="yd-sec" id="sorular"><div class="yd">
<h2>Çözümlü örnek sorular</h2>
<p>Setimizden ${c.sorular.length} soru. Önce kendin çöz, sonra çözümü açıp puanını hesapla.</p>
${(kl ? [...c.sorular].sort((x, y) => kl.disi.includes(x.no) - kl.disi.includes(y.no)) : c.sorular).map((q, i) => soruKarti(d, s, c, q, i + 1)).join('\n')}
<p>Setteki ${s.soru} sorunun tamamı: <a href="/${kok}/${s.dosya}.pdf" download>soruları indir</a>, <a href="/cevap/${s.cevap}">çözümlere ekrandan bak</a>.</p>${yuzVeri(s) ? `
<p>Daha çok soru çözmek istersen: <a href="/cevap/${s.yuz.cevap}">${esc(sd)} 100 soru ve çözümü</a>.</p>` : ''}
</div></section>
${video ? `<section class="yd-sec" id="video"><div class="yd">
<h2>Video çözümler</h2>
<p>Setteki ${Object.keys(video.sureler).length} sorunun çözümünü ${video.yapaySes ? '' : 'öğretmenimizle '}adım adım izle.</p>
<a class="vc yd-video" href="https://youtu.be/${video.youtube}" target="_blank" rel="noopener" data-v="https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&rel=0&playsinline=1"><img src="https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg" width="480" height="360" loading="lazy" alt=""><span>▶ ${esc(sd)} video çözümlerini aç</span></a>
<p>İstediğin soruya git:</p>
<ul class="yd-sn">${bolumler(video).sort((x, y) => x[0] - y[0]).map(([no, bas]) => `<li><a href="?t=${bas}#video" data-t="${bas}" aria-label="${no}. sorunun video çözümü">${no}</a></li>`).join('')}</ul>
</div></section>
` : ''}<section class="yd-sec" id="hatalar"><div class="yd">
<h2>En çok puan kaybettiren hatalar</h2>
<ul class="yd-liste">${c.hatalar.map((h) => `<li>${h}</li>`).join('')}</ul>
</div></section>
<section class="yd-sec yd-sss" id="sss"><div class="yd">
<h2>Sık sorulan sorular</h2>
${sss.map(([a, b]) => `<h3>${esc(a)}</h3>\n<p>${b}</p>`).join('\n')}
</div></section>
<section class="yd-sec"><div class="yd">
<h2>Diğer yazılı soruları</h2>
<ul class="yd-diger">${[...ayniSinif, ...ayniDers].map((x) => `<li><a href="${dersAdres(d, x)}">${x.sinif}. sınıf ${esc(dersKucuk(x.ders))}</a></li>`).join('')}<li><a href="${adres(d)}">Bütün sınıflar ve dersler</a></li></ul>
</div></section>`,
  });
}

function yaz(p, s) {
  fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, p), s, 'utf8');
}
if (require.main === module) {
  yaz('yazili-sorulari/index.html', merkez());
  for (const y of yaklasan) yaz(`yazili-sorulari/${y.id}/index.html`, yaklasanSayfasi(y));
  for (const d of donemler) {
    yaz(`yazili-sorulari/${d.id}/index.html`, donemSayfasi(d));
    for (const s of dersler(d)) yaz(`${dersAdres(d, s).slice(1)}/index.html`, dersSayfasi(d, s));
  }
  for (const s of donemler.flatMap((d) => d.setler)) {
    const p = `cevap/${s.cevap}/index.html`;
    const eski = read(p);
    const yeni = videolu(eski, s.video);
    if (yeni !== eski) yaz(p, yeni);
  }
  for (const d of donemler) {
    for (const s of yuzleri(d)) {
      const p = `cevap/${s.yuz.cevap}/index.html`;
      const eski = read(p);
      const yeni = yuzlu(eski, d, s);
      if (yeni !== eski) yaz(p, yeni);
    }
  }
  console.log(`yazili sorulari: ${donemler.length} donem, ${donemler.reduce((t, d) => t + d.setler.length, 0)} set`);
}
module.exports = { yaklasan, yaklasanSayfasi, videolu, yuzlu, yuzVeri, yuzleri, donemler, cevapPdf, merkez, donemSayfasi, adres, dersler, dersAdres, dersSayfasi, icerik };
