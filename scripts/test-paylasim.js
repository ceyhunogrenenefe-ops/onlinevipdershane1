/** Paylaşım kartları: arama motoruna açık her sayfada başlık, açıklama, görsel ve X kartı tam olmalı. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://onlinevipdershane.com/';
const GEREKLI = ['og:type', 'og:url', 'og:title', 'og:description', 'og:locale', 'og:image', 'og:image:width', 'og:image:height', 'twitter:card'];

/** Görselin dosyadaki gerçek ölçüsü (JPEG / PNG). */
function olcu(dosya) {
  const b = fs.readFileSync(dosya);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`ölçü okunamadı: ${dosya}`);
}

function sayfalar(dir = '') {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const p = path.posix.join(dir, e.name);
    if (e.isDirectory()) return /^(node_modules|\.|assets|api|scripts)/.test(e.name) ? [] : sayfalar(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

// Yönlendirilen sayfalar ziyaretçiye açılmaz; öğretmen şablonunun etiketlerini api/ogretmen.js yazar.
const yonlenen = new Set((JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).redirects || []).map((r) => r.source.replace(/^\//, '')));
let n = 0;
for (const f of sayfalar()) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  if (/<meta name="robots"[^>]*noindex/.test(head) || f === 'ozel-ders-ogretmen.html') continue;
  if (f !== 'blog.html' && yonlenen.has(f)) continue;
  const m = {};
  for (const [, k, v] of head.matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)"/g)) {
    assert.ok(!(k in m), `${f}: ${k} iki kez yazılmış`);
    m[k] = v;
  }
  for (const k of GEREKLI) assert.ok(m[k], `${f}: ${k} eksik; python scripts/build-paylasim-kartlari.py`);
  const canon = (head.match(/rel="canonical" href="([^"]+)"/) || [])[1];
  if (canon) assert.strictEqual(m['og:url'], canon, `${f}: og:url ile canonical farklı`);
  assert.ok(m['og:image'].startsWith(SITE), `${f}: görsel adresi tam olmalı`);
  const dosya = path.join(ROOT, m['og:image'].slice(SITE.length).split('?')[0]);
  const [w, h] = olcu(dosya);
  assert.deepStrictEqual([m['og:image:width'], m['og:image:height']], [String(w), String(h)], `${f}: yazan ölçü görselle uyuşmuyor`);
  assert.ok(w / h > 1.7 && w / h < 2, `${f}: görsel yatay kart değil (${w}x${h})`);
  assert.ok(fs.statSync(dosya).size < 600 * 1024, `${f}: görsel WhatsApp için ağır`);
  n += 1;
}
assert.ok(n > 100, `yalnız ${n} sayfa denetlendi`);
console.log(`test-paylasim: OK (${n} sayfa)`);
