/**
 * Arama motorları için üretilen parçalar: öğretmen kartları, yapısal veri (JSON-LD), sitemap.
 * Öğretmen, sayfa ya da blog yazısı eklenince çalıştırın:  npm run seo:build
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');

require('./ders-programi.js').yaz();
const SINIF_SAYFALARI = require('./build-sinif-sayfalari.js').ADLAR;
const { ADLAR: REHBER_SAYFALARI } = require('./build-rehber-sayfalari.js');
const { ADLAR: OZEL_DERS_SAYFALARI } = require('./build-ozel-ders-sayfalari.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => { if (!fs.existsSync(path.join(ROOT, p)) || read(p) !== s) fs.writeFileSync(path.join(ROOT, p), s); };

// ---------- öğretmenler
const mounts = {};
const noop = () => {};
const el = (id) => (mounts[id] = mounts[id] || { innerHTML: '', querySelectorAll: () => [], addEventListener: noop });
const doc = { getElementById: el, addEventListener: noop };
const ctx = { window: { document: doc }, document: doc };
vm.createContext(ctx);
vm.runInContext(read('assets/kadro.js'), ctx);
const kadro = ctx.window.OVD_KADRO;
kadro.renderHome();
kadro.renderPage();

function fillGrid(file, id) {
  const s = read(file);
  const re = new RegExp(`(<div class="team-grid[^"]*" id="${id}">)(?:<!--kadro-->[\\s\\S]*?<!--/kadro-->)?(</div>)`);
  if (!re.test(s)) throw new Error(`${file}: ${id} bulunamadı`);
  write(file, s.replace(re, (m, a, b) => `${a}<!--kadro-->${mounts[id].innerHTML}<!--/kadro-->${b}`));
}
fillGrid('kadromuz.html', 'teamGridFull');
fillGrid('index.html', 'teamGridHome');

// ---------- yapısal veri
const ORG_ID = `${SITE}/#kurum`;
const ORG = {
  '@type': 'EducationalOrganization',
  '@id': ORG_ID,
  name: 'Online VIP Dershane',
  url: `${SITE}/`,
  logo: `${SITE}/assets/img/ovd-logo.png`,
  image: `${SITE}/assets/img/hero/slide-ana.jpg`,
  description: '2. sınıftan YKS’ye en fazla 10 kişilik canlı sınıflar ve haftalık birebir koçluk veren online dershane.',
  email: 'info@onlinevipdershane.com',
  telephone: '+908503034014',
  // Saatler iletisim.html'deki kartla aynı olmalı.
  contactPoint: [
    {
      '@type': 'ContactPoint', contactType: 'customer service', telephone: '+908503034014', email: 'info@onlinevipdershane.com', areaServed: 'TR', availableLanguage: 'tr',
      hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '20:00' },
    },
    { '@type': 'ContactPoint', contactType: 'WhatsApp', telephone: '+905061877494', url: 'https://wa.me/905061877494', areaServed: 'TR', availableLanguage: 'tr' },
  ],
  areaServed: 'TR',
  founder: { '@type': 'Person', name: 'Zeynep Özcan' },
  sameAs: ['https://www.instagram.com/onlinevipdershane/', 'https://www.youtube.com/@OnlineVipDershane'],
};
const ref = { '@id': ORG_ID };
const pick = (s, re) => ((s.match(re) || [])[1] || '').replace(/&amp;/g, '&').replace(/&#39;/g, '’').trim();

function setLd(file, graph) {
  const tag = `<script type="application/ld+json" id="ovd-ld">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
  let s = read(file).replace(/<script type="application\/ld\+json" id="ovd-ld">[\s\S]*?<\/script>\n?/, '');
  s = s.replace('</head>', () => `${tag}\n</head>`);
  write(file, s);
}
const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});

setLd('index.html', [ORG, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Online VIP Dershane', inLanguage: 'tr-TR', publisher: ref }]);
setLd('iletisim.html', [ORG, { '@type': 'ContactPage', url: `${SITE}/iletisim.html`, name: 'İletişim', about: ref, inLanguage: 'tr-TR' }, crumbs([['Ana Sayfa', '/'], ['İletişim', '/iletisim.html']])]);
setLd('hakkimizda.html', [ORG, { '@type': 'AboutPage', url: `${SITE}/hakkimizda.html`, name: 'Hakkımızda', about: ref, inLanguage: 'tr-TR' }, crumbs([['Ana Sayfa', '/'], ['Hakkımızda', '/hakkimizda.html']])]);
for (const [f, name] of [['online-matematik-ozel-ders.html', 'Online matematik özel ders'], ['9-sinif-online-ders.html', '9. sınıf online ders']]) {
  setLd(f, [ORG, { '@type': 'WebPage', url: `${SITE}/${f}`, name, description: pick(read(f), /<meta name="description" content="([^"]*)"/), inLanguage: 'tr-TR', publisher: ref }, crumbs([['Ana Sayfa', '/'], [name, `/${f}`]])]);
}
setLd('kadromuz.html', [
  ORG,
  ...kadro.team.map((t) => ({ '@type': 'Person', name: t.name, jobTitle: t.role.split(' · ')[0], description: t.short, image: `${SITE}/${t.photo}`, worksFor: ref })),
  crumbs([['Ana Sayfa', '/'], ['Kadromuz', '/kadromuz.html']]),
]);

const COURSES = {
  'programlar/lgs.html': 'LGS Hazırlık Programı',
  'programlar/yks.html': 'YKS TYT–AYT Hazırlık Programı',
  'programlar/yks-matematik-geometri.html': 'YKS Matematik ve Geometri Grup Dersleri',
  'programlar/brans-dersleri.html': 'Branş Dersleri',
  'programlar/ortaokul.html': '5, 6 ve 7. Sınıf Programı',
  'programlar/lise.html': '9, 10 ve 11. Sınıf Programı',
  'programlar/ilkokul.html': '3 ve 4. Sınıf Programı',
  'programlar/sinif-2.html': '2. Sınıf Canlı Dönem Programı',
  'programlar/yazili.html': 'Yazılıya Hazırlık Kampı',
  'programlar/ara-tatil-kamplari.html': 'Ara Tatil Kampları',
  'programlar/paragraf-kampi.html': 'Paragraf Kampı',
  'programlar/start.html': 'VIP Start Eğitim Paketi',
  'programlar/kocluk.html': 'Yıllık Eğitim Koçluğu',
};
for (const [file, name] of Object.entries(COURSES)) {
  setLd(file, [
    ORG,
    { '@type': 'Course', name, description: pick(read(file), /<meta name="description" content="([^"]*)"/), url: `${SITE}/${file}`, inLanguage: 'tr-TR', provider: ref },
    crumbs([['Ana Sayfa', '/'], ['Programlar', '/programlar/index.html'], [name, `/${file}`]]),
  ]);
}

// ---------- sitemap: yalnız doğrudan açılan, dizine girmesi istenen adresler
const lastmod = (file) => {
  try {
    if (execSync(`git status --porcelain -- "${file}"`, { cwd: ROOT }).toString().trim()) return new Date().toISOString().slice(0, 10);
    return execSync(`git log -1 --format=%cs -- "${file}"`, { cwd: ROOT }).toString().trim();
  } catch (_) { return ''; }
};
const pages = [['/', 'index.html']];
for (const f of ['hakkimizda', 'sss', 'kadromuz', 'ozel-ders', 'online-matematik-ozel-ders', ...OZEL_DERS_SAYFALARI, ...REHBER_SAYFALARI, '9-sinif-online-ders', ...SINIF_SAYFALARI, 'premium-paketler', 'basarilarimiz', 'videolar', 'iletisim', 'kayit', 'ucretsiz-ogrenci-analizi', 'kitap-atolyesi', 'kariyer', 'gizlilik', 'cerez', 'satis', 'iade', 'kullanici']) pages.push([`/${f}.html`, `${f}.html`]);
// Yaz kampı sayfaları sezon dışında kapalı (vercel.json /programlar'a yönlendirir); yazın bu süzgeci ve yönlendirmeleri kaldırın.
const YAZ_KAMPI = /^(kamplar|kamp-.+)\.html$/;
for (const f of fs.readdirSync(path.join(ROOT, 'programlar')).sort()) if (f.endsWith('.html') && !YAZ_KAMPI.test(f)) pages.push([`/programlar/${f}`, `programlar/${f}`]);
pages.push(['/deneme-kulubu', 'deneme-kulubu.html']);
for (const f of fs.readdirSync(path.join(ROOT, 'deneme-kulubu')).sort()) if (f.endsWith('.html')) pages.push([`/deneme-kulubu/${f.replace('.html', '')}`, `deneme-kulubu/${f}`]);
pages.push(['/yazili-sorulari', 'yazili-sorulari/index.html']);
const yazili = require('./build-yazili-sorulari.js');
for (const d of yazili.donemler) {
  for (const u of [yazili.adres(d), ...yazili.dersler(d).map((s) => yazili.dersAdres(d, s))]) pages.push([u, `${u.slice(1)}/index.html`]);
}
const blog = read('blog.html');
const rows = pages.map(([u, f]) => [u, lastmod(f)]);
rows.push(['/blog', lastmod('blog.html')]);
for (const m of blog.matchAll(/<article class="article-card" id="([^"]+)"[\s\S]*?<\/article>/g)) {
  rows.push([`/blog/${m[1]}`, pick(m[0], /itemprop="datePublished" content="([^"]+)"/)]);
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows
  .map(([u, d]) => `<url><loc>${SITE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
console.log(`seo: ${kadro.team.length} öğretmen, ${Object.keys(COURSES).length} program, ${rows.length} adres`);
