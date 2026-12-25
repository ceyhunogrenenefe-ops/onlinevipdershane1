/** Premium Paketler ve Öğrenci Analizi: başlık, paket ve ücretler JavaScript çalışmadan da okunmalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { build, FILE } = require('./build-premium-paketler');
const { publicPackages } = require('../api/_lib/premium-packages');

const lf = (s) => s.replace(/\r\n/g, '\n');
const text = (s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const premium = lf(fs.readFileSync(FILE, 'utf8'));
assert.strictEqual(premium, lf(build(premium)), 'paket ücretleri sayfayla uyuşmuyor; npm run paket:build çalıştırın');
for (const p of publicPackages()) assert.ok(text(premium).includes(`${p.price.toLocaleString('tr-TR')} ₺`), `${p.id} ücreti sayfada yok`);

const analiz = lf(fs.readFileSync(path.join(__dirname, '..', 'ucretsiz-ogrenci-analizi.html'), 'utf8'));
assert.strictEqual((analiz.match(/<h1[ >]/g) || []).length, 1);
assert.ok(!analiz.includes('Hazırlanıyor'));
// Sayfadaki ilk adım, formun çizdiği ilk adımla aynı olmalı (açılışta yer değiştirme olmaz).
const ui = fs.readFileSync(path.join(__dirname, '..', 'assets', 'assessment-ui.js'), 'utf8');
const first = ui.match(/var steps = \[\s*\{\s*title: '([^']+)'/)[1];
assert.ok(analiz.includes(`data-title>${first}<`), 'ilk soru sayfada yok');
const count = (ui.slice(ui.indexOf('var steps = ['), ui.indexOf('function restoreFields')).match(/^ {8}title: /gm) || []).length;
assert.ok(analiz.includes(`Adım 1 / ${count}<`) && analiz.includes(`${count - 1} kısa soru`), 'adım sayısı güncel değil');
console.log('test-sayfa-metni: OK');
