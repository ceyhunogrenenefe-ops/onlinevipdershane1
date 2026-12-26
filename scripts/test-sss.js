/** Sık Sorulan Sorular, "sayfa bulunamadı" ekranı ve cevap sayfalarının hafifliği. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { build, FILE, SORULAR, duz } = require('./build-sss');

const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');
const vercel = JSON.parse(oku('vercel.json'));
const kaynak = new Set([...(vercel.redirects || []), ...(vercel.rewrites || [])].map((r) => r.source));

// Sayfadaki soru, cevap ve ücretler listeyle ve ürün ücretleriyle aynı olmalı.
const sss = oku('sss.html');
assert.strictEqual(sss, build(sss), 'sss.html güncel değil; npm run sss:build çalıştırın');
assert.ok(SORULAR.length >= 25 && SORULAR.length <= 30, `${SORULAR.length} soru`);
assert.strictEqual(new Set(SORULAR.map(([q]) => q)).size, SORULAR.length, 'aynı soru iki kez yazılmış');
for (const [q, c] of SORULAR) {
  assert.ok(q.endsWith('?'), `soru işareti yok: ${q}`);
  assert.ok(!/undefined|NaN/.test(c), `ücret okunamadı: ${q}`);
  assert.ok(duz(c).length <= 420, `cevap uzun: ${q}`);
}
const ld = JSON.parse(sss.match(/id="sss-ld">([\s\S]*?)<\/script>/)[1]);
assert.strictEqual(ld['@type'], 'FAQPage');
assert.strictEqual(ld.mainEntity.length, SORULAR.length);

// İki sayfadaki site içi bağlantılar açılmalı.
const yok = oku('404.html');
for (const [ad, s] of [['sss.html', sss], ['404.html', yok]]) {
  for (const [, u] of s.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    const p = u.split(/[?#]/)[0];
    if (p === '/' || kaynak.has(p)) continue;
    const d = path.join(KOK, p);
    assert.ok(fs.existsSync(d) && (fs.statSync(d).isFile() || fs.existsSync(path.join(d, 'index.html'))), `${ad}: açılmayan bağlantı ${u}`);
  }
}
// 404 ekranı her derinlikte açılır: dosya yolları kökten başlamalı, sayfa aramaya kapalı olmalı.
assert.ok(!/(?:href|src)="(?!\/|https?:|#|tel:|mailto:)/.test(yok), '404.html: göreli bağlantı var');
assert.ok(/name="robots" content="noindex"/.test(yok));
for (const r of vercel.redirects.filter((x) => /^\/sss\/?$/.test(x.source))) assert.strictEqual(r.destination, '/sss.html');

// Cevap sayfalarına görsel gömülmez (python scripts/hafiflet-cevap.py ayırır) ve görselleri yerinde olur.
let gorsel = 0;
const klasor = fs.readdirSync(path.join(KOK, 'cevap'));
for (const k of klasor) {
  const f = `cevap/${k}/index.html`;
  const s = oku(f);
  assert.ok(!s.includes('data:image/'), `${f}: gömülü görsel var`);
  assert.ok(s.length < 150 * 1024, `${f}: ${Math.round(s.length / 1024)} KB`);
  for (const [, u] of s.matchAll(/<img[^>]*?\ssrc="(\/[^"?]+)/g)) {
    assert.ok(fs.existsSync(path.join(KOK, u)), `${f}: görsel yok ${u}`);
    gorsel += 1;
  }
}
assert.ok(gorsel > 300);
console.log(`test-sss: OK (${SORULAR.length} soru, ${klasor.length} cevap sayfası, ${gorsel} görsel)`);
