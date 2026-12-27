/** Arama motoru bildirimi: anahtar dosyası kökte olmalı, yalnız değişen adresler seçilmeli. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ANAHTAR, adresler } = require('./indexnow.js');
const kok = path.join(__dirname, '..');
assert.strictEqual(fs.readFileSync(path.join(kok, `${ANAHTAR}.txt`), 'utf8').trim(), ANAHTAR);
const xml = '<url><loc>https://x/a</loc><lastmod>2026-12-26</lastmod></url><url><loc>https://x/b?c=1&amp;d=2</loc><lastmod>2026-12-01</lastmod></url><url><loc>https://x/c</loc></url>';
assert.deepStrictEqual(adresler(xml, '2026-12-25'), ['https://x/a', 'https://x/c']);
assert.deepStrictEqual(adresler(xml, null), ['https://x/a', 'https://x/b?c=1&d=2', 'https://x/c']);
assert.ok(adresler(fs.readFileSync(path.join(kok, 'sitemap.xml'), 'utf8'), null).length > 100);
console.log('indexnow: tamam');
