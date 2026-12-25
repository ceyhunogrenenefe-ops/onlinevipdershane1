/** Aramaya açık sayfaların başlık ve açıklaması var, sonuçta kesilmeyecek uzunlukta ve birbirinden farklı olmalı; ana adres etiketi bulunmalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = path.join(__dirname, '..');
const duz = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const harita = new Set([...fs.readFileSync(path.join(KOK, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/onlinevipdershane\.com\/?([^<]*)<\/loc>/g)].map((m) => m[1]));
const gorulen = new Map();
const html = execFileSync('git', ['ls-files', '*.html'], { cwd: KOK, encoding: 'utf8' }).split('\n').filter(Boolean);
let n = 0;
for (const f of html) {
  const s = fs.readFileSync(path.join(KOK, f), 'utf8');
  // programlar/ içindeki "index.html" Programlar sayfasıdır; diğer bütün "index.html" bağlantıları ana sayfayı gösterir
  const ana = f.includes('/') ? /href="(\/|(\.\.\/)+)index\.html/ : /href="\/?index\.html/;
  assert.ok(!ana.test(s), `${f}: ana sayfaya "/" diye bağlanmalı`);
  const yol = f === 'index.html' ? '' : f.replace(/\/index\.html$/, '');
  if (![yol, f, yol.replace(/\.html$/, ''), `${yol}/`].some((x) => harita.has(x))) continue;
  const head = s.split('</head>')[0];
  if (/name="robots"[^>]*noindex/.test(head)) continue;
  const baslik = duz((head.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const acik = duz((head.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  assert.ok(baslik.length >= 15 && baslik.length <= 65, `${f}: başlık ${baslik.length} karakter`);
  assert.ok(acik.length >= 50 && acik.length <= 165, `${f}: açıklama ${acik.length} karakter`);
  assert.ok(/<link rel="canonical" href="https:\/\/onlinevipdershane\.com/.test(head), `${f}: ana adres (canonical) etiketi yok`);
  assert.ok(!gorulen.has(baslik), `${f} ile ${gorulen.get(baslik)} aynı başlığı taşıyor`);
  gorulen.set(baslik, f);
  n += 1;
}
assert.ok(n >= 105, `yalnız ${n} sayfa denetlendi`);
console.log(`test-basliklar: OK (${n} sayfa)`);
