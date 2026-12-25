/** Öğretmen profili: ad, tanıtım ve ücret sayfanın ham metninde olmalı; hatalı durumlar dizine girmemeli. */
const assert = require('assert');
process.env.KOCLUK_PANEL_URL = 'https://panel.test';
const handler = require('../api/ogretmen.js');
const T = { slug: 'ornek-kisi', name: 'örnek kişi', title: 'Matematik Öğretmeni', branch: 'Matematik', short_bio: 'x "tırnak" <b>k</b> '.repeat(12), university: 'Ege Üniversitesi', experience_years: 9, grade_levels: ['LGS'], private_lesson_fee_tl: 1100, private_lesson_duration_min: 40 };
let up = { ok: true, status: 200, json: async () => ({ teachers: [T, { ...T, slug: 'kisa', short_bio: 'Kısa.' }, { ...T, slug: 'tek-brans', name: 'Tek Branş', branch: 'Coğrafya' }], managed_slugs: ['ornek-kisi', 'kisa'] }) };
global.fetch = async () => up;
const get = (query) => new Promise((r) => { const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, end(b) { r({ s: this.statusCode, b: b || '', h: this.h }); } }; handler({ query }, res); });
(async () => {
  const a = await get({ slug: 'ornek-kisi' });
  assert.strictEqual(a.s, 200);
  assert.strictEqual((a.b.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(a.b.includes('40 dakika · 1.100 ₺') && a.b.includes('index,follow') && a.b.includes('/ozel-ders/ogretmen/kisa"'));
  assert.ok(a.b.includes('/ozel-ders/ogretmen/tek-brans"'), 'branşında tek olan öğretmen de bağlı olmalı');
  JSON.parse(a.b.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok((await get({ slug: 'kisa' })).b.includes('noindex,follow'));
  const k = await get({ slug: 'tayyibe-ogrenenefe' });
  assert.ok(k.s === 200 && k.b.includes('Dicle Üniversitesi'), 'panelde olmayan kadro öğretmeni açılmalı');
  assert.ok((await get({ slug: 'eda-akturk' })).b.includes('Eda Aktürk — Psikoterapist |'));
  assert.ok((await get({ slug: 'kaan-inaltekin' })).b.includes('İnaltekin — Öğretmen |'));
  for (const p of [a, k]) assert.ok(!/bulunamadı|yükleniyor/i.test(p.b), 'profilde hata veya bekleme metni kalmamalı');
  const yok = await get({ slug: 'yok' });
  assert.ok(yok.s === 404 && yok.b.includes('Öğretmen bulunamadı') && yok.b.includes('noindex,follow'));
  const m = await get({ sitemap: '1' });
  assert.ok(m.b.includes('/ornek-kisi<') && !m.b.includes('/kisa<'));
  up = { ok: false, status: 500, json: async () => ({}) };
  assert.strictEqual((await get({ slug: 'ornek-kisi' })).s, 503);
  console.log('test-ogretmen: OK');
})().catch((e) => { console.error(e); process.exit(1); });
