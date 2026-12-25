/** Tasarım dosyaları güncel mi, sayfalara doğru yerde bağlı mı? */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { DOSYALAR, ozet } = require('./build-tasarim');

const KOK = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');

for (const d of DOSYALAR) {
  const css = oku(d.css);
  assert.ok(css.slice(0, 120).includes(ozet(d)), `${d.css} eski: npm run tasarim:build çalıştırın`);
  assert.ok(css.includes('.bg-navy') && css.includes('.font-display'), `${d.css} eksik üretilmiş`);
  for (const f of d.sayfalar) {
    const head = oku(f).split('</head>')[0];
    const yer = head.search(new RegExp(`<link rel="stylesheet" href="/?${d.css.replace('.', '\\.')}\\?v=[0-9a-f]{8}">`));
    assert.ok(yer > 0, `${f}: ${d.css} bağlı değil`);
    assert.ok(yer > head.lastIndexOf('</style>'), `${f}: stil dosyası sayfanın kendi <style> bölümünden sonra gelmeli`);
  }
}
const html = execFileSync('git', ['ls-files', '*.html'], { cwd: KOK, encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of html) assert.ok(!/cdn\.tailwindcss\.com/.test(oku(f)), `${f}: dışarıdan stil üreten araç geri gelmiş`);
console.log('test-tasarim: OK');
