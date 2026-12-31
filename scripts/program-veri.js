/**
 * Program sayfalarının Course yapısal verisi: ücret, dönem, ders biçimi.
 *   npm run program:build
 * Ücret assets/products.js'ten, haftalık ders sayısı scripts/ders-programi.js'ten gelir. products.js değişince
 * test-program-veri.js bu komut çalıştırılana ve sayfadaki görünen ücret düzeltilene kadar geçmez.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { dersSaati } = require('./build-sinif-sayfalari.js');

const KOK = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com';
const DONEM_SONU = '2027-06-30';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(KOK, 'assets/products.js'), 'utf8'), ctx);
const U = ctx.window.VIP_PRODUCTS;
const sure = (dk) => `PT${Math.floor(dk / 60) ? `${Math.floor(dk / 60)}H` : ''}${dk % 60 ? `${dk % 60}M` : ''}`;
/** Haftalık dakikadan aylık (4 hafta) ders süresi */
const haftada = (dk) => ({ dk: dk * 4 });
const ders = (k) => haftada(dersSaati(k) * 40);

// urunler: products.js anahtarları. ay: ücretin bölündüğü ay sayısı ürünün educationMonths alanından gelir.
const PROGRAM = {
  'programlar/lgs.html': { ad: 'LGS Hazırlık Programı', urunler: ['lgs'], duzey: '8. sınıf', plan: ders(8) },
  'programlar/yks.html': { ad: 'YKS TYT–AYT Hazırlık Programı', urunler: ['yks'], duzey: '12. sınıf ve mezun', plan: ders('yks') },
  'programlar/yks-matematik-geometri.html': { ad: 'YKS Matematik ve Geometri Grup Dersleri', urunler: ['yksMatGeo'], duzey: '12. sınıf ve mezun', plan: haftada(240) },
  'programlar/brans-dersleri.html': { ad: 'Branş Dersleri', urunler: ['brans1', 'brans2', 'brans3'] },
  'programlar/ortaokul.html': { ad: '5, 6 ve 7. Sınıf Programı', urunler: ['ortaokul'], duzey: '5, 6 ve 7. sınıf', plan: ders(5) },
  'programlar/lise.html': { ad: '9, 10 ve 11. Sınıf Programı', urunler: ['lise'], duzey: '9, 10 ve 11. sınıf', plan: ders(9) },
  'programlar/ilkokul.html': { ad: '3 ve 4. Sınıf Programı', urunler: ['ilkokul'], duzey: '3 ve 4. sınıf' },
  'programlar/sinif-2.html': { ad: '2. Sınıf Canlı Dönem Programı', urunler: ['sinif2'], duzey: '2. sınıf', plan: haftada(360) },
  'programlar/yazili.html': { ad: 'Yazılıya Hazırlık Kampı', urunler: ['yazili', 'yaziliOrtaokulPaket', 'yaziliLisePaket'], duzey: '5–11. sınıf', toplam: 27 * 40, bas: '2026-12-28' },
  'programlar/ara-tatil-kamplari.html': { ad: 'Ara Tatil Kampları', urunler: ['araTatil7Paragraf', 'araTatil8Paragraf', 'araTatil8Matematik', 'araTatilLiseMatematik', 'yksParagrafSifreleri', 'yksProblemSifreleri', 'yksSifrelerPaket'], bas: '2027-01-22', son: '2027-02-07' },
  'programlar/paragraf-kampi.html': { ad: 'Paragraf Kampı', urunler: ['paragrafKampi'], toplam: 8 * 40 },
  'programlar/lgs-matematik-kampi.html': { ad: 'LGS Matematik Kampı', urunler: ['araTatil8Matematik'], duzey: '8. sınıf', toplam: 12 * 40, bas: '2027-01-22', son: '2027-02-07' },
  'programlar/start.html': { ad: 'VIP Start Eğitim Paketi', urunler: ['start'] },
  'programlar/kocluk.html': { ad: 'Yıllık Eğitim Koçluğu', urunler: ['kocluk'], ay: 7 },
  'programlar/yos-koclugu.html': { ad: 'YÖS Eğitim Koçluğu', urunler: ['yosKocluk'], ay: 4, bas: '2027-01-01', son: '2027-04-30' },
};

/** Sayfada öne çıkan tutar: aylık programda aylık, diğerlerinde toplam ücret */
const tutar = (id) => (U[id].educationMonths ? Math.round(U[id].price / U[id].educationMonths / (U[id].monthlyRoundTo || 1)) * (U[id].monthlyRoundTo || 1) : U[id].price);

function kurs(dosya, aciklama) {
  const p = PROGRAM[dosya];
  const url = `${SITE}/${dosya}`;
  const aylik = Boolean(U[p.urunler[0]].educationMonths);
  const ay = p.ay || U[p.urunler[0]].educationMonths;
  const teklif = p.urunler.map((id) => ({
    '@type': 'Offer', ...(p.urunler.length > 1 ? { name: U[id].name || U[id].title } : {}), category: 'Paid', price: tutar(id), priceCurrency: 'TRY', url, availability: 'https://schema.org/InStock',
    ...(aylik ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: tutar(id), priceCurrency: 'TRY', unitCode: 'MON', unitText: 'ay' } } : {}),
  }));
  const plan = p.toplam ? { courseWorkload: sure(p.toplam) }
    : ay ? { courseSchedule: { '@type': 'Schedule', repeatFrequency: 'Monthly', repeatCount: ay, ...(p.plan ? { duration: sure(p.plan.dk) } : {}) } } : {};
  const son = p.son || (ay ? DONEM_SONU : '');
  return {
    '@type': 'Course', name: p.ad, description: aciklama, url, inLanguage: 'tr-TR', provider: { '@id': `${SITE}/#kurum` },
    ...(p.duzey ? { educationalLevel: p.duzey } : {}),
    offers: teklif.length > 1 ? teklif : teklif[0],
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', inLanguage: 'tr-TR', location: { '@type': 'VirtualLocation', url }, ...(p.bas ? { startDate: p.bas } : {}), ...(son ? { endDate: son } : {}), ...plan },
  };
}

/** Sayfadaki ovd-ld bloğunun Course düğümünü yeniler */
function yenile(dosya, html) {
  const aciklama = html.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
  let sayi = 0;
  const yeni = html.replace(/(id="ovd-ld">)([\s\S]*?)(<\/script>)/, (_, a, j, b) => {
    const ld = JSON.parse(j);
    ld['@graph'] = ld['@graph'].map((x) => (x['@type'] === 'Course' ? (sayi += 1, kurs(dosya, aciklama)) : x));
    return a + JSON.stringify(ld).replace(/</g, '\\u003c') + b;
  });
  if (sayi !== 1) throw new Error(`${dosya}: ${sayi} Course düğümü`);
  return yeni;
}

module.exports = { PROGRAM, U, tutar, kurs, yenile };

if (require.main === module) {
  let n = 0;
  for (const f of Object.keys(PROGRAM)) {
    const p = path.join(KOK, f);
    const eski = fs.readFileSync(p, 'utf8');
    const yeni = yenile(f, eski);
    if (yeni !== eski) { fs.writeFileSync(p, yeni); n += 1; }
  }
  console.log(`program verisi: ${n} sayfa yenilendi`);
}
