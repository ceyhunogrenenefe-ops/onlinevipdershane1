/**
 * Öğretmen profili: /ozel-ders/ogretmen/<slug>
 *
 * Sayfanın kendisi ozel-ders-ogretmen.html'dir. Bu fonksiyon, öğretmenin adını, tanıtımını ve ücretini
 * sayfa açılırken metin olarak içine yazar; Google, yapay zekâ ve paylaşım önizlemeleri JavaScript
 * çalıştırmadan okuyabilir. Panelde kaydı olmayan kadro öğretmenleri assets/kadro.js'ten gösterilir.
 * /sitemap-ogretmenler.xml de buradan üretilir.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const teachersApi = require('./public-teachers.js');
const { kucukFoto } = require('./_lib/ogretmen-foto');

const SITE = 'https://onlinevipdershane.com';
const MIN_BIO = 80; // daha kısa tanıtımlı profil açılır ama dizine önerilmez

const file = (p) => {
  for (const base of [process.cwd(), path.join(__dirname, '..')]) {
    try { return fs.readFileSync(path.join(base, p), 'utf8'); } catch (_) { /* sonraki */ }
  }
  throw new Error(`${p} bulunamadı`);
};
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
/** Paragrafları koruyarak düz metne çevirir. */
const metin = (s) => String(s || '').split(/\n\s*\n/).map((p) => p.split('\n').map(clean).filter(Boolean)).filter((p) => p.length);
const parag = (s) => metin(s).map((p) => `<p class="mt-3 leading-relaxed">${p.map(esc).join('<br>')}</p>`).join('');
const abs = (u) => (/^https?:/i.test(u) ? u : `${SITE}/${String(u).replace(/^\//, '')}`);

function staticTeam() {
  const doc = { getElementById: () => null, addEventListener: () => {} };
  const ctx = { window: { document: doc }, document: doc };
  vm.createContext(ctx);
  vm.runInContext(file('assets/kadro.js'), ctx);
  return ctx.window.OVD_KADRO.team;
}

/** public-teachers fonksiyonunu ağ üzerinden değil doğrudan çağırır. */
function callApi(query) {
  return new Promise((resolve) => {
    const res = {
      code: 200,
      setHeader() {},
      status(c) { this.code = c; return this; },
      json(b) { resolve({ status: this.code, body: b }); },
      end() { resolve({ status: this.code, body: {} }); },
    };
    Promise.resolve(teachersApi({ method: 'GET', query, headers: {} }, res))
      .catch(() => resolve({ status: 502, body: {} }));
  });
}

const BRANCH_FIX = {
  'Matematik Öğretmeni': 'Matematik',
  'Tükçe ve Türk Dili ve Edebiyatı': 'Türkçe / Edebiyat',
  'Türkçe Edebiyat': 'Türkçe / Edebiyat',
  'Sınıf Öğretmeni': 'Sınıf',
  Diğer: '',
};
/** Branşın özel ders sayfası (scripts/build-ozel-ders-sayfalari.js). */
const DERS_SAYFASI = {
  Matematik: ['matematik', 'matematik'], Fizik: ['fizik', 'fizik'], Kimya: ['kimya', 'kimya'], Biyoloji: ['biyoloji', 'biyoloji'],
  'Fen Bilimleri': ['fen-bilimleri', 'fen bilimleri'], Türkçe: ['turkce', 'Türkçe'], 'Türkçe / Edebiyat': ['turkce', 'Türkçe'],
  İngilizce: ['ingilizce', 'İngilizce'], Coğrafya: ['sosyal-bilgiler', 'tarih, coğrafya ve sosyal bilgiler'],
  'Tarih ve Sosyal Bilgiler': ['sosyal-bilgiler', 'tarih, coğrafya ve sosyal bilgiler'],
  'Sosyal Bilgiler': ['sosyal-bilgiler', 'tarih, coğrafya ve sosyal bilgiler'], 'Fen Bilimleri ve Biyoloji': ['fen-bilimleri', 'fen bilimleri'],
};
const branchOf = (b) => (b in BRANCH_FIX ? BRANCH_FIX[b] : b || '');

function fromPanel(t) {
  return {
    slug: t.slug, name: t.name, branch: branchOf(t.branch), title: clean(t.title),
    ...(/Koç/.test(t.title || '') ? { job: clean(t.title) } : {}),
    bio: clean(t.short_bio || t.bio), photo: kucukFoto(t.photo_url), university: clean(t.university),
    deneyim: t.experience_label || '', grades: (t.grade_levels || []).map(clean).filter(Boolean),
    fee: Number(t.private_lesson_fee_tl) || 0, minutes: Number(t.private_lesson_duration_min) || 0,
  };
}
function fromKadro(k) {
  const [title] = k.role.split(' · ');
  return {
    slug: k.slug, name: k.name, branch: /Öğretmeni$/.test(title) ? title.replace(/\s*Öğretmeni$/, '') : '', title, job: title,
    bio: clean(k.bio), photo: k.photo, university: '', deneyim: '', grades: [], fee: k.ucret || 0, minutes: k.ucret ? 40 : 0,
  };
}

function block(t) {
  const rows = [
    ['Branş', t.branch || t.title],
    ['Üniversite', [t.university, t.bolum].filter(Boolean).join(', ')],
    ['Mezuniyet yılı', t.mezun || ''],
    ['Deneyim', t.deneyim],
    ['Sınıflar', t.grades.join(', ')],
    ['Birebir ders', t.fee ? `${t.minutes ? `${t.minutes} dakika · ` : ''}${t.fee.toLocaleString('tr-TR')} ₺` : ''],
  ].filter((r) => r[1]);
  const wa = `https://wa.me/905061877494?text=${encodeURIComponent(`Merhaba, ${t.name} ile ders hakkında bilgi almak istiyorum.`)}`;
  return `<section class="grid gap-8 md:grid-cols-[280px_1fr]">
${t.photo ? `<img src="${esc(/^https?:/i.test(t.photo) ? t.photo : `/${t.photo.replace(/^\//, '')}`)}" alt="${esc(t.name)}" width="280" height="350" class="w-full max-w-[280px] rounded-2xl object-cover" style="aspect-ratio:4/5">` : ''}
<div>
<h1 class="font-display text-3xl font-extrabold text-ink">${esc(t.name)}</h1>
<p class="mt-1 font-semibold text-navy">${esc(t.title || t.branch)}</p>
${t.uzun ? `<h2 class="mt-5 font-display text-lg font-bold">Hakkında</h2>${parag(t.uzun)}` : t.bio ? `<p class="mt-4 leading-relaxed">${esc(t.bio)}</p>` : ''}
${t.yaklasim ? `<h2 class="mt-6 font-display text-lg font-bold">Öğretim yaklaşımı</h2>${parag(t.yaklasim)}` : ''}
<dl class="mt-5 space-y-1">${rows.map(([a, b]) => `<div><dt class="inline font-bold">${a}: </dt><dd class="inline">${esc(b)}</dd></div>`).join('')}</dl>
<a href="${esc(wa)}" target="_blank" rel="noopener" class="mt-6 inline-flex rounded-xl px-5 py-3 text-sm font-bold text-white" style="background:#0b7a43">WhatsApp’tan Sor</a>
</div>
</section>`;
}

function othersHtml(t, others) {
  if (!others.length) return '';
  return `<nav class="mt-12 border-t border-slate-200 pt-8" aria-label="Diğer öğretmenler">
<h2 class="font-display text-xl font-extrabold text-ink">Diğer ${esc(t.branch)} öğretmenleri</h2>
<ul class="mt-3 flex flex-wrap gap-2">${others.map((o) => `<li><a class="inline-flex rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy" href="/ozel-ders/ogretmen/${esc(o.slug)}">${esc(o.name)}</a></li>`).join('')}</ul>
</nav>`;
}

function dersHtml(t) {
  const d = DERS_SAYFASI[t.branch || t.title]; // unvanı yalnız "Sosyal Bilgiler" olanın branşı boş gelir
  return d ? `<p class="mt-8"><a class="font-bold text-navy underline" href="/online-${d[0]}-ozel-ders.html">Online ${d[1]} özel ders: ücretler ve sık sorulanlar</a></p>` : '';
}

/** Her profil bütün öğretmenlere bağlanır; branşında tek olan öğretmen de bağlantısız kalmaz. */
function allHtml(t, all) {
  const rows = all.filter((o) => o.slug !== t.slug && o.bio.length >= MIN_BIO)
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (!rows.length) return '';
  const is = (o) => o.branch || o.title.replace(/^Diğer.*/, '');
  return `<details class="mt-8 border-t border-slate-200 pt-6">
<summary class="cursor-pointer font-bold text-navy">Bütün öğretmenler (${rows.length + 1})</summary>
<ul class="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">${rows.map((o) => `<li><a class="font-semibold text-navy" href="/ozel-ders/ogretmen/${esc(o.slug)}">${esc(o.name)}</a>${is(o) ? ` · ${esc(is(o))}` : ''}</li>`).join('')}</ul>
</details>`;
}

function page(t, others, all) {
  const url = `${SITE}/ozel-ders/ogretmen/${t.slug}`;
  const what = t.job || (t.branch ? `${t.branch} Öğretmeni` : 'Öğretmen');
  // Uzun ad ve branşta kurum adı düşer; arama sonucunda öğretmenin branşı kesilmesin
  const ad = `${t.name} — ${what}`;
  const title = ad.length > 42 ? ad : `${ad} | Online VIP Dershane`;
  const desc = clip(t.bio || `${t.name}, ${what}. Online VIP Dershane’de canlı ders veriyor.`, 155);
  const img = t.photo ? abs(t.photo) : `${SITE}/assets/img/paylasim/index.jpg?v=20261225`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person', name: t.name, jobTitle: what, url, image: img,
        ...(t.bio ? { description: clip(t.bio, 300) } : {}),
        ...(t.university ? { alumniOf: { '@type': 'CollegeOrUniversity', name: t.university } } : {}),
        worksFor: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [['Ana Sayfa', '/'], ['Özel Ders', '/ozel-ders.html'], [t.name, `/ozel-ders/ogretmen/${t.slug}`]]
          .map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })),
      },
    ],
  };
  const head = `<link rel="canonical" href="${url}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Online VIP Dershane">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="${t.photo ? 'summary' : 'summary_large_image'}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>`;
  return file('ozel-ders-ogretmen.html')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(desc)}">`)
    .replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${t.bio.length >= MIN_BIO ? 'index' : 'noindex'},follow">`)
    .replace('</head>', () => head)
    // Yükleniyor ve "bulunamadı" metinleri profili olan sayfada hiç yer almaz; botlar gerçek metin sanabilir.
    .replace(/<p id="teacherStatus"[\s\S]*?<\/p>\s*/, '')
    .replace(/<div id="teacherMissing"[\s\S]*?<\/div>\s*/, '')
    .replace('<div id="teacherDetail"', () => `<div id="teacherSsr">${block(t)}</div>\n  <div id="teacherDetail"`)
    .replace('</main>', () => `${othersHtml(t, others)}${dersHtml(t)}${allHtml(t, all)}</main>`);
}

function send(res, code, type, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', code === 200 ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' : 'public, max-age=60');
  res.end(body);
}

module.exports = async function handler(req, res) {
  const q = req.query || {};
  const slug = String(q.slug || '').trim().toLowerCase();
  // Uzun özgeçmiş ve öğretim yaklaşımı yalnız tek öğretmenlik istekte gelir; gelmezse kısa tanıtım yazılır.
  const [list, tek] = await Promise.all([callApi({}), slug && !q.sitemap ? callApi({ slug }) : null]);
  const panel = ((list.body && list.body.teachers) || []).map(fromPanel);
  const ok = panel.length > 0;
  // Kadromuz sayfasında görünen herkesin profili açılır; paneldeki tanıtım yeterliyse o, değilse kadro metni kullanılır.
  const team = staticTeam();
  for (const p of panel) {
    const k = team.find((x) => x.slug === p.slug);
    if (k && p.bio.length < MIN_BIO && clean(k.bio).length > p.bio.length) p.bio = clean(k.bio);
  }
  const extra = team.filter((k) => !panel.some((p) => p.slug === k.slug)).map(fromKadro);
  const all = panel.concat(extra);

  if (q.sitemap) {
    const rows = all.filter((t) => t.bio.length >= MIN_BIO);
    if (!ok) { res.statusCode = 503; res.setHeader('Retry-After', '3600'); return res.end(); }
    return send(res, 200, 'application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows
      .map((t) => `<url><loc>${SITE}/ozel-ders/ogretmen/${encodeURIComponent(t.slug)}</loc></url>`).join('\n')}\n</urlset>\n`);
  }

  const t = all.find((x) => x.slug === slug);
  if (!t) {
    // Panel yanıt vermediyse öğretmen "yok" denmez; sayfa eski usulle kendi yüklenir.
    return send(res, ok ? 404 : 503, 'text/html; charset=utf-8',
      file('ozel-ders-ogretmen.html').replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,follow">'));
  }
  const ek = tek && tek.body && tek.body.teacher;
  if (ek && ek.slug === slug) {
    const uzun = String(ek.full_bio || '');
    if (clean(uzun).length > t.bio.length) t.uzun = uzun;
    if (clean(ek.teaching_approach) !== clean(uzun)) t.yaklasim = String(ek.teaching_approach || '');
    t.bolum = clean(ek.department);
    t.mezun = Number(ek.graduation_year) || '';
  }
  const others = t.branch ? all.filter((x) => x.slug !== t.slug && x.branch === t.branch).slice(0, 8) : [];
  return send(res, 200, 'text/html; charset=utf-8', page(t, others, all));
};
module.exports.DERS_SAYFASI = DERS_SAYFASI;
