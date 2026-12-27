/**
 * Blog: /blog (liste) ve /blog/<yazi-id> (tek yazi)
 *
 * Butun yazilar blog.html icinde durur; yeni yazi eklemek icin yine o dosya duzenlenir.
 * Bu fonksiyon liste sayfasinda yalniz kartlari, yazi sayfasinda yalniz o yaziyi gonderir.
 * Boylece her adresin icerigi, basligi ve paylasim gorseli kendine ozel olur.
 * Yazi eklenince: npm run seo:build (sitemap icin).
 */
const fs = require('fs');
const path = require('path');

const SITE = 'https://onlinevipdershane.com';
let cached = null;

async function loadBlogHtml() {
  if (cached) return cached;
  const candidates = [
    path.join(process.cwd(), 'blog.html'),
    path.join(__dirname, '..', 'blog.html')
  ];
  for (const p of candidates) {
    try {
      cached = fs.readFileSync(p, 'utf8');
      return cached;
    } catch (_) { /* sonraki aday */ }
  }
  throw new Error('blog.html bulunamadi');
}

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|’/g, '’')
    .replace(/\s+/g, ' ')
    .trim();
}

const ARTICLE_RE = /<article class="article-card" id="[^"]+"[\s\S]*?<\/article>/g;
const articles = (html) => html.match(ARTICLE_RE) || [];
const FULL = '<div class="full-article"';

/** Listede yazinin yalniz ozeti kalir; tam metin kendi sayfasindadir. */
function cardOnly(block) {
  const i = block.indexOf(FULL);
  return i < 0 ? block : block.slice(0, i) + '</article>';
}

function replaceArticles(html, content) {
  const all = articles(html);
  const start = html.indexOf(all[0]);
  const last = all[all.length - 1];
  const end = html.lastIndexOf(last) + last.length;
  return html.slice(0, start) + content + html.slice(end);
}

function absolutize(html) {
  // /blog altinda goreli yollar kirilmasin
  return html.replace(/(\s(?:src|href))="(?!https?:|\/|#|javascript:|mailto:|tel:|data:|\{)([^"]+)"/g, '$1="/$2"');
}

function send(res, html) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  return res.end(html);
}

function postPage(html, post, url, image, desc) {
  const others = articles(html)
    .map((b) => findPost(html, (b.match(/id="([^"]+)"/) || [])[1]))
    .filter((p) => p && p.id !== post.id)
    .slice(0, 5);
  const article = post.block
    .replace(/<h2 class="article-title"([^>]*)>([\s\S]*?)<\/h2>/, '<h1 class="article-title"$1>$2</h1>')
    .replace(/\s*<a href="[^"]*" class="read-more"[^>]*>[\s\S]*?<\/a>/, '')
    .replace(FULL, '<div class="full-article open"');
  const more =
    '<nav class="other-posts" aria-label="Diğer yazılar"><h2>Diğer yazılar</h2><ul>' +
    others.map((p) => `<li><a href="/blog/${p.id}">${esc(p.title)}</a></li>`).join('') +
    '</ul><a class="all-posts" href="/blog">Tüm yazılar</a></nav>';
  let out = replaceArticles(html, `<p class="post-crumb"><a href="/">Ana Sayfa</a> › <a href="/blog">Blog</a></p>\n${article}\n${more}`);
  // Yazi sayfasinda tek h1 yazinin basligidir; blog ust bandi gosterilmez
  out = out.replace(/<div class="blog-hero"[\s\S]*?<\/div>\s*(?=<div class="blog-container">)/, '');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: desc,
    image,
    url,
    mainEntityOfPage: url,
    inLanguage: 'tr-TR',
    author: { '@type': 'Organization', name: 'Online VIP Dershane', url: `${SITE}/` },
    publisher: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', logo: `${SITE}/assets/img/ovd-logo.png` },
  };
  if (post.date) ld.datePublished = post.date;
  if (post.modified || post.date) ld.dateModified = post.modified || post.date;
  return out.replace('</head>', () => `<style>.post-crumb{font-size:14px;margin-bottom:14px;color:#5b6170}.post-crumb a,.other-posts a{color:#1a3fad;text-decoration:underline}.other-posts{margin:28px 0;font-size:16px;line-height:1.6}.other-posts h2{font-size:20px;margin-bottom:8px}.other-posts ul{padding-left:20px;margin-bottom:12px}.other-posts li{margin-bottom:6px}h1.article-title{font-size:clamp(24px,4vw,34px)}</style>\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
}

function findPost(html, id) {
  const block = articles(html).find((a) => a.startsWith(`<article class="article-card" id="${id}"`));
  if (!block) return null;
  const title = stripTags((block.match(/<h2 class="article-title"[^>]*>([\s\S]*?)<\/h2>/) || [])[1]);
  const excerpt = stripTags((block.match(/<p class="article-excerpt">([\s\S]*?)<\/p>/) || [])[1]);
  const date = (block.match(/itemprop="datePublished" content="([^"]+)"/) || [])[1] || '';
  const modified = (block.match(/itemprop="dateModified" content="([^"]+)"/) || [])[1] || '';
  if (!title) return null;
  return { id, block, title, excerpt, date, modified };
}

function setMeta(html, attr, key, value) {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*">`);
  const tag = `<meta ${attr}="${key}" content="${esc(value)}">`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}\n</head>`);
}

/** Arama sonucunda görünen kısa başlık ve açıklamalar. Sayfadaki asıl başlık değişmez; listede olmayan yazı kendi başlığını kullanır. */
const ARAMA = {
  'yazilida-senaryo-ne-demek': ['Yazılıda Senaryo Ne Demek? 1., 2. ve 3. Senaryo', 'Sınavlarda 1., 2. ve 3. senaryo ne demek? Senaryo, hangi konudan kaç soru çıkacağını gösterir. Kim seçer, nasıl öğrenirsin: örnek tabloyla.'],
  'ara-tatil-bulteni-2026': ['Ara Tatil Bülteni 2026: Ortaokul ve Lise (Ücretsiz PDF)', 'Ara tatil için iki ücretsiz bülten: ortaokul ve lise. Kitap ve film önerileri, evde yapılacak deneyler, LGS ve YKS öğrencisi için tatil planı.'],
  'yazililara-son-bir-hafta': ['Yazılılara Son Bir Hafta: Gün Gün Çalışma Planı', 'Yazılılara bir hafta kala ne yapmalı? Eksik listesinden provaya gün gün çalışma planı ve kaçınılması gereken hatalar.'],
  'oyss-ortak-yazili-sinav-sistemi': ['OYSS Nedir? Ortak Yazılı Sınav Sisteminde Ne Değişiyor?', 'MEB Ortak Yazılı Sınav Sistemi (OYSS) nedir, kimleri kapsar? Soru havuzu, e-Okul’a soru soru puan girişi ve veliler için anlamı.'],
  'yazililara-nasil-calisilir': ['Yazılılara Nasıl Çalışılır? Senaryo Soruları ve OBP', 'Senaryo temelli ve açık uçlu yazılılara nasıl çalışılır? Ortak yazılıların yapısı ve notların OBP üzerinden üniversite puanına etkisi.'],
  '10-11-maarif-tyt': ['10. Sınıftan 11. Sınıfa Geçerken Maarif Model ve TYT', '11. sınıfa geçmeden önce TYT durumunu değerlendir: net, konu hakimiyeti ve hata tipi üzerinden adım adım kontrol.'],
  '9-sinifa-baslarken': ['9. Sınıfa Başlarken Neler Yapmalısın? Hazırlık Rehberi', 'Ortaokuldan liseye geçişte çalışma düzeni, ders sistemi ve TYT altyapısı için adım adım 9. sınıf yol haritası.'],
  'lgs-hazirlik': ['LGS’de Yüksek Net İçin 5 Kural (LGS 2027)', 'LGS 2027’ye kalan ayları iyi kullanmanın 5 yolu: aralıklı tekrar, deneme analizi, katsayıya göre süre, okuma ve haftalık takip.'],
  'online-egitim': ['Online Eğitim ile Klasik Dershane Arasındaki 7 Fark', 'Evden ders olur mu? Sınıf mevcudu, ders kaydı, koçluk ve masraf açısından online dershane ile klasik dershanenin farkları.'],
  maarif: ['Maarif Modeli Nedir? LGS ve YKS’yi Ne Zaman Etkiler?', '2026–2027’de 8 ve 12. sınıflar Maarif Modeli’nde değil. MEB yeni soru modelini 2028’de başlatıyor. Hangi sınıf neye göre çalışmalı?'],
  'yks-son-ay': ['YKS’ye 1 Ay Kala Ne Yapmalı? 2027 İçin Gün Gün Plan', 'YKS 2027 için son bir ay planı: 20 Mayıs’tan 18 Haziran’a hafta hafta çalışma, deneme sayısı ve sınavdan önceki üç gün.'],
};

module.exports = async function handler(req, res) {
  const id = String(req.query?.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  let html;
  try {
    html = await loadBlogHtml();
  } catch (e) {
    console.error('[blog-post]', e);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('Blog şu an açılamıyor. Lütfen birazdan tekrar deneyin.');
  }

  if (!id) {
    return send(res, absolutize(replaceArticles(html, articles(html).map(cardOnly).join('\n\n'))));
  }

  const post = findPost(html, id);
  if (!post) {
    res.statusCode = 302;
    res.setHeader('Location', '/blog');
    return res.end();
  }

  const url = `${SITE}/blog/${id}`;
  const image = `${SITE}/assets/img/blog/og/${id}.jpg`;
  const desc = post.excerpt.length > 200 ? post.excerpt.slice(0, 197).replace(/\s+\S*$/, '') + '…' : post.excerpt;

  let out = absolutize(postPage(html, post, url, image, desc));
  const [kisaBaslik, kisaAciklama] = ARAMA[id] || [post.title, desc];
  out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(kisaBaslik)}</title>`);
  out = out.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  out = setMeta(out, 'name', 'description', kisaAciklama);
  out = setMeta(out, 'property', 'og:title', post.title);
  out = setMeta(out, 'property', 'og:description', desc);
  out = setMeta(out, 'property', 'og:url', url);
  out = setMeta(out, 'property', 'og:type', 'article');
  out = setMeta(out, 'property', 'og:image', image);
  out = setMeta(out, 'property', 'og:image:width', '1200');
  out = setMeta(out, 'property', 'og:image:height', '630');
  out = setMeta(out, 'property', 'og:site_name', 'Online VIP Dershane');
  out = setMeta(out, 'property', 'og:locale', 'tr_TR');
  out = setMeta(out, 'name', 'twitter:card', 'summary_large_image');
  out = setMeta(out, 'name', 'twitter:image', image);
  if (post.date) out = setMeta(out, 'property', 'article:published_time', post.date);
  if (post.modified) out = setMeta(out, 'property', 'article:modified_time', post.modified);
  out = out.replace('</head>', `<script>window.__BLOG_POST_ID=${JSON.stringify(id)};</script>\n</head>`);

  return send(res, out);
};
