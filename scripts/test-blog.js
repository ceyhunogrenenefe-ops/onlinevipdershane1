/** Blog: her yazı adresi yalnız kendi yazısını, liste yalnız kartları göndermeli. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const handler = require('../api/blog-post.js');

function get(slug) {
  return new Promise((resolve) => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, headers: this.headers, body: b || '' }); } };
    handler({ query: slug ? { slug } : {}, headers: {} }, res);
  });
}

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'blog.html'), 'utf8');
  const ids = [...src.matchAll(/<article class="article-card" id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 10);
  const count = (s, re) => (s.match(re) || []).length;

  const list = await get('');
  assert.strictEqual(list.status, 200);
  assert.strictEqual(count(list.body, /<article /g), ids.length);
  assert.strictEqual(count(list.body, /<div class="full-article/g), 0, 'listede tam metin olmamalı');
  assert.strictEqual(count(list.body, /<h1[ >]/g), 1);

  for (const id of ids) {
    const r = await get(id);
    assert.strictEqual(r.status, 200, id);
    assert.strictEqual(count(r.body, /<article /g), 1, id);
    assert.strictEqual(count(r.body, /<h1[ >]/g), 1, `${id}: tek h1`);
    assert.ok(r.body.includes('<div class="full-article open"'), `${id}: metin açık`);
    assert.ok(r.body.includes(`rel="canonical" href="https://onlinevipdershane.com/blog/${id}"`), id);
    JSON.parse(r.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const baslik = r.body.match(/<title>([^<]*)<\/title>/)[1];
    const aciklama = r.body.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.ok(baslik.length <= 65, `${id}: başlık ${baslik.length} karakter; api/blog-post.js içindeki ARAMA listesine kısa başlık ekleyin`);
    assert.ok(aciklama.length >= 80 && aciklama.length <= 165, `${id}: açıklama ${aciklama.length} karakter; ARAMA listesine kısa açıklama ekleyin`);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets/img/blog/og', `${id}.jpg`)), `${id}: görsel`);
    assert.ok(list.body.includes(`href="/blog/${id}"`), `${id}: listede bağlantı`);
  }
  const none = await get('olmayan-yazi');
  assert.strictEqual(none.status, 302);
  assert.strictEqual(none.headers.Location, '/blog');
  console.log(`test-blog: OK (${ids.length} yazı)`);
})().catch((e) => { console.error(e); process.exit(1); });
