/** Program sayfaları: yapısal verideki ücret products.js ile aynı ve sayfada görünüyor olmalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { PROGRAM, U, tutar, yenile } = require('./program-veri');

for (const [f, p] of Object.entries(PROGRAM)) {
  const h = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.strictEqual(yenile(f, h), h, `${f}: yapısal veri güncel değil; npm run program:build`);
  const govde = h.slice(h.indexOf('<body')).replace(/<script(?![^>]*src)[\s\S]*?<\/script>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
  for (const id of p.urunler) {
    assert.ok(U[id], `${f}: ${id} products.js'te yok`);
    assert.ok(govde.includes(tutar(id).toLocaleString('tr-TR')), `${f}: ${id} ücreti (${tutar(id)}) sayfada görünmüyor`);
  }
}
console.log(`test-program-veri: OK (${Object.keys(PROGRAM).length} program)`);
