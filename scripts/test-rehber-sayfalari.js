/** Rehber sayfaları: üreticiyle aynı, bağlantıları açılır, birbirine bağlı, sınav sayıları kendi içinde tutarlı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ADLAR, SAYFALAR, sayfa } = require('./build-rehber-sayfalari');

const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');
const acilir = (u) => {
  const p = u.split(/[?#]/)[0];
  return p === '/' || [p, `${p}.html`, `${p}/index.html`].some((x) => fs.existsSync(path.join(KOK, x)) && fs.statSync(path.join(KOK, x)).isFile());
};
const harita = oku('sitemap.xml');
const ana = oku('index.html');
for (const s of SAYFALAR) {
  const h = oku(`${s.dosya}.html`);
  assert.strictEqual(h, sayfa(s), `${s.dosya}: güncel değil; npm run rehber:build`);
  assert.ok(harita.includes(`/${s.dosya}.html</loc>`), `${s.dosya}: site haritasında yok`);
  assert.ok(ana.includes(`href="/${s.dosya}.html"`), `${s.dosya}: ana sayfadan bağlantı yok`);
  assert.ok(fs.existsSync(path.join(KOK, `assets/img/paylasim/${s.dosya}.jpg`)), `${s.dosya}: paylaşım kartı yok`);
  assert.ok(s.baslik.length <= 65 && s.aciklama.length <= 160, `${s.dosya}: başlık ya da açıklama uzun`);
  assert.strictEqual((h.match(/<h1[ >]/g) || []).length, 1);
  const govde = h.slice(h.indexOf('<main>'), h.indexOf('</main>'));
  assert.ok(!/undefined|NaN|\[object/.test(govde.replace(/<script[\s\S]*?<\/script>/g, '')), `${s.dosya}: boş değer`);
  assert.ok(!/9\. sınıf online ders/.test(h.slice(0, h.indexOf('<main>'))), `${s.dosya}: kalıptan 9. sınıf metni kalmış`);
  for (const [, u] of govde.matchAll(/href="(\/[^"]*)"/g)) assert.ok(acilir(u), `${s.dosya}: açılmayan bağlantı ${u}`);
  for (const d of ADLAR) if (d !== s.dosya) assert.ok(govde.includes(`href="/${d}.html"`), `${s.dosya}: ${d} bağlantısı yok`);
  for (const b of s.bolumler) for (const p of b[1]) if (p.tablo) for (const r of p.tablo) assert.strictEqual(r.length, p.tablo[0].length, `${s.dosya}: ${b[0]} tablosunda eksik hücre`);
}
const soru = (d) => [...oku(`${d}.html`).matchAll(/data-soru="(\d+)"/g)].reduce((t, m) => t + +m[1], 0);
assert.strictEqual(soru('lgs-2027-rehberi'), 90);
assert.strictEqual(soru('yks-2027-rehberi'), 120);
console.log(`test-rehber-sayfalari: OK (${SAYFALAR.length} sayfa)`);
