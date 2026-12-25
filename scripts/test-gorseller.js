/** Sayfalardaki görseller var mı, küçük boyları doğru yazılmış mı, ağır jpg/png kalmış mı? */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = path.join(__dirname, '..');
const html = execFileSync('git', ['ls-files', '*.html'], { cwd: KOK, encoding: 'utf8' }).split('\n').filter(Boolean);
const yer = (f, u) => { const p = u.split(/[?#]/)[0]; return p.startsWith('/') ? path.join(KOK, p) : path.join(KOK, path.dirname(f), p); };

/** WebP dosyasının gerçek genişliği */
function en(p) {
  const b = fs.readFileSync(p);
  const tur = b.toString('latin1', 12, 16);
  if (tur === 'VP8X') return 1 + b.readUIntLE(24, 3);
  if (tur === 'VP8L') return 1 + (b.readUInt16LE(21) & 0x3fff);
  return b.readUInt16LE(26) & 0x3fff;
}

let n = 0;
for (const f of html) {
  const s = fs.readFileSync(path.join(KOK, f), 'utf8');
  for (const [etiket] of s.matchAll(/<(?:img|link)\b[^>]*>/g)) {
    const src = (etiket.match(/^<img[^>]*?\ssrc="([^"]*assets\/img\/[^"]+)"/) || [])[1];
    const set = (etiket.match(/(?:image)?srcset="([^"]+)"/) || [])[1];
    if (src && !/[+${]/.test(src)) {
      assert.ok(fs.existsSync(yer(f, src)), `${f}: görsel yok ${src}`);
      if (/\.(jpe?g|png)(\?|$)/.test(src)) assert.ok(fs.statSync(yer(f, src)).size < 60 * 1024, `${f}: ağır görsel ${src} (scripts/build-webp.py ile küçük boy üretin)`);
      n += 1;
    }
    if (set) {
      assert.ok(/sizes="[^"]+"/.test(etiket), `${f}: sizes eksik ${set.slice(0, 60)}`);
      for (const parca of set.split(', ')) {
        const [u, w] = parca.trim().split(' ');
        assert.ok(fs.existsSync(yer(f, u)), `${f}: görsel yok ${u}`);
        assert.strictEqual(`${en(yer(f, u))}w`, w, `${f}: genişlik yanlış ${u}`);
      }
    }
  }
}
const kart = ['ilkokul', 'ortaokul', 'lgs', 'lise', 'yks'];
for (const k of kart) for (const w of [480, 720]) assert.ok(fs.existsSync(path.join(KOK, `assets/img/deneme/${k}-card-${w}.webp`)), `deneme-kulubu.js görseli yok: ${k} ${w}`);
for (const f of fs.readdirSync(path.join(KOK, 'assets/img/kadro/thumbs')).filter((x) => x.endsWith('.jpg'))) {
  assert.ok(fs.existsSync(path.join(KOK, 'assets/img/kadro/thumbs', f.replace('.jpg', '-240.webp'))), `kadro.js görseli yok: ${f}`);
}
console.log(`test-gorseller: OK (${n} görsel)`);
