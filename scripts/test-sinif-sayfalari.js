/** Sınıf sayfaları: üreticiyle aynı olmalı, bağlantıları açılmalı, her sınıfa birbirinden ulaşılmalı, metinler birbirinin kopyası olmamalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ADLAR, SINIFLAR, sayfa, dokuz, KALIP } = require('./build-sinif-sayfalari');

const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');
const blog = oku('blog.html');
const acilir = (u) => {
  const p = u.split(/[?#]/)[0];
  if (p.startsWith('/blog/')) return blog.includes(`id="${p.slice(6)}"`);
  if (/^\/ozel-ders\/ogretmen\/[a-z0-9-]+$/.test(p)) return true; // api/ogretmen.js
  return p === '/' || [p, `${p}.html`, `${p}/index.html`].some((x) => fs.existsSync(path.join(KOK, x)) && fs.statSync(path.join(KOK, x)).isFile());
};

const harita = oku('sitemap.xml');
const dokuzuncu = oku(`${KALIP}.html`);
assert.strictEqual(dokuzuncu, dokuz(dokuzuncu), '9. sınıf sayfası güncel değil; npm run sinif:build');
const paragraf = new Map();
for (const s of SINIFLAR) {
  const h = oku(`${s.dosya}.html`);
  assert.strictEqual(h, sayfa(s), `${s.dosya}: güncel değil; npm run sinif:build`);
  assert.ok(harita.includes(`/${s.dosya}.html</loc>`), `${s.dosya}: site haritasında yok`);
  assert.strictEqual((h.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(!/undefined|NaN|\[object/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), `${s.dosya}: boş değer`);
  const govde = h.slice(h.indexOf('<main>'), h.indexOf('</main>'));
  assert.ok(!/9\. sınıf (program|online|için)/.test(govde), `${s.dosya}: kalıptan 9. sınıf metni kalmış`);
  for (const [, u] of govde.matchAll(/href="(\/[^"]*)"/g)) assert.ok(acilir(u), `${s.dosya}: açılmayan bağlantı ${u}`);
  for (const d of [...ADLAR, KALIP]) if (d !== s.dosya) assert.ok(govde.includes(`href="/${d}.html"`), `${s.dosya}: ${d} bağlantısı yok`);
  for (const [, ps] of s.bolumler) for (const p of ps) if (typeof p === 'string') {
    assert.ok(!paragraf.has(p), `${s.dosya} ile ${paragraf.get(p)} aynı paragrafı taşıyor`);
    paragraf.set(p, s.dosya);
  }
}
console.log(`test-sinif-sayfalari: OK (${SINIFLAR.length} sayfa)`);
