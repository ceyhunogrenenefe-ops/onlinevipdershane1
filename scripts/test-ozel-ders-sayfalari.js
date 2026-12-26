/** Özel ders sayfaları: üreticiyle aynı olmalı, bağlantıları açılmalı, dersler birbirine bağlı olmalı, metinler kopya olmamalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ADLAR, DERSLER, sayfa, matematik, kadro, duzey, KALIP } = require('./build-ozel-ders-sayfalari');
const { DERS_SAYFASI } = require('../api/ogretmen.js');

const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8').replace(/\r\n/g, '\n');
const acilir = (u) => {
  const p = u.split(/[?#]/)[0];
  if (/^\/ozel-ders\/ogretmen\/[a-z0-9-]+$/.test(p)) return true; // api/ogretmen.js
  return p === '/' || [p, `${p}.html`, `${p}/index.html`].some((x) => fs.existsSync(path.join(KOK, x)) && fs.statSync(path.join(KOK, x)).isFile());
};

assert.strictEqual(duzey(['yks', 'lgs', 'ortaokul', '3-4. sınıf']), 'İlkokul, 5–8. sınıf, LGS, TYT–AYT');
const harita = oku('sitemap.xml');
const mat = oku(`${KALIP}.html`);
assert.strictEqual(mat, matematik(mat), 'matematik sayfası güncel değil; npm run ozelders:build');
assert.ok(mat.includes('<!--dersler-->'), 'matematik sayfasında ders satırı yok');
const ozel = oku('ozel-ders.html');
const paragraf = new Map();
for (const d of DERSLER) {
  const h = oku(`${d.dosya}.html`);
  assert.strictEqual(h, sayfa(d), `${d.dosya}: güncel değil; npm run ozelders:build`);
  assert.ok(harita.includes(`/${d.dosya}.html</loc>`), `${d.dosya}: site haritasında yok`);
  assert.ok(ozel.includes(`href="/${d.dosya}.html"`), `${d.dosya}: Özel Ders sayfasından bağlantı yok`);
  assert.strictEqual((h.match(/<h1[ >]/g) || []).length, 1);
  const govde = h.slice(h.indexOf('<main>'), h.indexOf('</main>'));
  assert.ok(!/undefined|NaN|null|\[object/.test(govde), `${d.dosya}: boş değer`);
  assert.ok(!/online matematik özel ders/i.test(govde), `${d.dosya}: kalıptan matematik metni kalmış`);
  for (const t of kadro(d)) assert.ok(govde.includes(`/ozel-ders/ogretmen/${t.slug}"`) && t.duzey && (t.ucret > 0 || t.ucret === null), `${d.dosya}: ${t.ad}`);
  for (const [, u] of govde.matchAll(/href="(\/[^"]*)"/g)) assert.ok(acilir(u), `${d.dosya}: açılmayan bağlantı ${u}`);
  for (const x of [...ADLAR, KALIP]) if (x !== d.dosya) assert.ok(govde.includes(`href="/${x}.html"`), `${d.dosya}: ${x} bağlantısı yok`);
  for (const [, ps] of d.bolumler) for (const p of ps) if (typeof p === 'string' && !/^Sayılar 2026/.test(p)) {
    assert.ok(!paragraf.has(p), `${d.dosya} ile ${paragraf.get(p)} aynı paragrafı taşıyor`);
    paragraf.set(p, d.dosya);
  }
}
for (const [f] of Object.values(DERS_SAYFASI)) assert.ok(acilir(`/online-${f}-ozel-ders.html`), `profil sayfasındaki ders adresi yok: ${f}`);
console.log(`test-ozel-ders-sayfalari: OK (${DERSLER.length} sayfa)`);
