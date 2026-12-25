/**
 * Premium Paketler sayfasındaki kartları ve ücret verisini sayfanın kendi metnine yazar.
 * Kaynak: api/_lib/premium-packages.js. Ücret değişince çalıştır: npm run paket:build
 */
const fs = require('fs');
const path = require('path');
const { publicPackages } = require('../api/_lib/premium-packages');
require('../assets/premium-packages-ui.js');

const FILE = path.join(__dirname, '..', 'premium-paketler.html');
const SITE = 'https://onlinevipdershane.com';
const URL_ = `${SITE}/premium-paketler.html`;

function build(html) {
  const packages = publicPackages();
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Premium birebir online özel ders',
        serviceType: 'Online özel ders',
        url: URL_,
        areaServed: 'TR',
        provider: { '@type': 'EducationalOrganization', '@id': `${SITE}/#kurum`, name: 'Online VIP Dershane', url: `${SITE}/` },
        offers: packages.map((p) => ({ '@type': 'Offer', name: `${p.title} paketi`, price: p.price, priceCurrency: 'TRY', url: URL_ })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [['Ana Sayfa', '/'], ['Özel Ders', '/ozel-ders.html'], ['Premium Paketler', '/premium-paketler.html']]
          .map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })),
      },
    ],
  };
  const swap = (s, re, body) => {
    if (!re.test(s)) throw new Error(`premium-paketler.html: ${re} bulunamadı`);
    return s.replace(re, body);
  };
  let out = swap(html, /<!--paketler-->[\s\S]*?<!--\/paketler-->/, () => `<!--paketler-->${global.OVD_PREMIUM_PACKAGES.gridHtml(packages)}<!--/paketler-->`);
  out = swap(out, /<script type="application\/ld\+json" id="ovd-ld">[\s\S]*?<\/script>/, () => `<script type="application/ld+json" id="ovd-ld">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  return out;
}

module.exports = { build, FILE };
if (require.main === module) {
  fs.writeFileSync(FILE, build(fs.readFileSync(FILE, 'utf8')));
  console.log('premium-paketler.html yazıldı');
}
