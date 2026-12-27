/**
 * Yeni ya da değişen sayfaları Bing, Yandex ve diğer IndexNow üyelerine bildirir (Google üye değildir).
 * Yayına aldıktan SONRA çalıştırın:
 *   npm run indexnow               son 2 günde değişen sayfalar (site haritasındaki lastmod)
 *   npm run indexnow -- --hepsi    bütün sayfalar
 *   npm run indexnow -- --dene     göndermeden listeler
 * Anahtar gizli değildir: alan adının bize ait olduğunu gösteren, kökteki açık .txt dosyasıdır.
 */
const SITE = 'https://onlinevipdershane.com';
const ANAHTAR = '420585fb6811cf73ee6a1dd1d4bb4666';

/** Site haritası metninden, verilen günden (YYYY-MM-DD) bu yana değişen adresler. */
function adresler(xml, gunden) {
  return [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)]
    .filter(([, , tarih]) => !gunden || !tarih || tarih.slice(0, 10) >= gunden)
    .map(([, adres]) => adres.replace(/&amp;/g, '&').trim());
}

async function oku(yol) {
  const r = await fetch(SITE + yol);
  if (!r.ok) throw new Error(yol + ' açılmadı: ' + r.status);
  return r.text();
}

async function calistir(secenekler) {
  const hepsi = secenekler.includes('--hepsi');
  const gunden = hepsi ? null : new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const haritalar = await Promise.all(['/sitemap.xml', '/sitemap-ogretmenler.xml'].map(oku));
  const liste = [...new Set(haritalar.flatMap((x) => adresler(x, gunden)))];
  console.log(liste.length + ' adres' + (hepsi ? '' : ' (' + gunden + ' ve sonrası)'));
  if (secenekler.includes('--dene') || !liste.length) return console.log(liste.join('\n'));
  if ((await oku('/' + ANAHTAR + '.txt')).trim() !== ANAHTAR) throw new Error('Anahtar dosyası canlıda yok; önce yayına alın.');
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: ANAHTAR, keyLocation: SITE + '/' + ANAHTAR + '.txt', urlList: liste }),
  });
  if (r.status !== 200 && r.status !== 202) throw new Error('IndexNow ' + r.status + ': ' + (await r.text()).slice(0, 300));
  console.log('Bildirildi (' + r.status + ').');
}

module.exports = { ANAHTAR, adresler };
if (require.main === module) calistir(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
