const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { donemler, merkez, donemSayfasi, adres } = require('./build-yazili-sorulari.js');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const sitemap = read('sitemap.xml');
const sayfalar = [['yazili-sorulari/index.html', merkez(), '/yazili-sorulari']];
assert.strictEqual(new Set(donemler.map((d) => d.id)).size, donemler.length, 'tekrarlanan donem');

for (const d of donemler) {
  assert.strictEqual(d.id, `${d.yil}-${d.donem}-donem-${d.yazili}-yazili`, 'donem kimligi yil/donem/yazili ile uyusmuyor');
  sayfalar.push([`yazili-sorulari/${d.id}/index.html`, donemSayfasi(d), adres(d)]);
  const cevaplar = new Set();
  for (const s of d.setler) {
    const ad = `${d.id} ${s.sinif} ${s.ders}`;
    assert.ok(s.konular.length && s.soru > 0 && s.sayfa > 0, `${ad}: bilgi eksik`);
    assert.ok(!cevaplar.has(s.cevap), `${ad}: cevap adresi iki kez kullanilmis`);
    cevaplar.add(s.cevap);
    if (s.ozet) assert.ok(s.ozet.sayfa > 0 && s.ozet.pratik > 0 && s.ozet.dosya === s.dosya.replace(/sorulari$/, 'konu-ozeti'), `${ad}: ozet bilgisi hatali`);
    if (s.yuz) assert.ok(read(`cevap/${s.yuz.cevap}/index.html`).includes(`<h1>${s.sinif}. Sınıf ${s.ders} 100 Soruda ${d.donem}. Dönem ${d.yazili}. Yazılı: Çözümler</h1>`), `${ad}: 100 soruda cevap sayfasi baska sete ait`);
    // Soru ve cevap ayni sinif, ders ve yaziliya ait olmali
    const h1 = read(`cevap/${s.cevap}/index.html`).match(/<h1>(.*?)<\/h1>/)[1];
    assert.strictEqual(h1, `${s.sinif}. Sınıf ${s.ders} ${d.donem}. Dönem ${d.yazili}. Yazılı: Cevap Anahtarı`, ad);
  }
}

let baglanti = 0;
for (const [dosya, beklenen, url] of sayfalar) {
  const html = read(dosya);
  assert.strictEqual(html, beklenen.replace(/\r\n/g, '\n'), `${dosya} guncel degil: npm run yazili:build`);
  assert.ok(sitemap.includes(`<loc>https://onlinevipdershane.com${url}</loc>`), `${url} site haritasinda yok: npm run seo:build`);
  for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (u === '/' || u === '/blog' || u.startsWith('//')) continue;
    const p = path.join(ROOT, u);
    assert.ok(fs.existsSync(p) || fs.existsSync(`${p}.html`), `${dosya}: ${u} yok`);
    if (u.endsWith('.pdf')) assert.strictEqual(fs.readFileSync(p).subarray(0, 5).toString(), '%PDF-', u);
    baglanti += 1;
  }
}
console.log(`yazili sorulari testleri ok (${sayfalar.length} sayfa, ${baglanti} baglanti)`);
