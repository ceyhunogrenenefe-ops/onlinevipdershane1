/** Öğretmen profili: ad, tanıtım ve ücret sayfanın ham metninde olmalı; hatalı durumlar dizine girmemeli. */
const assert = require('assert');
process.env.KOCLUK_PANEL_URL = 'https://panel.test';
const handler = require('../api/ogretmen.js');
const T = { slug: 'ornek-kisi', name: 'örnek kişi', title: 'Matematik Öğretmeni', branch: 'Matematik', short_bio: 'x "tırnak" <b>k</b> '.repeat(12), university: 'Ege Üniversitesi', experience_years: 9, grade_levels: ['LGS'], private_lesson_fee_tl: 1100, private_lesson_duration_min: 40 };
let up = { ok: true, status: 200, json: async () => ({ teachers: [T, { ...T, slug: 'kisa', short_bio: 'Kısa.' }, { ...T, slug: 'tek-brans', name: 'Tek Branş', branch: 'Coğrafya' }], managed_slugs: ['ornek-kisi', 'kisa'] }) };
global.fetch = async () => up;
const get = (query) => new Promise((r) => { const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, end(b) { r({ s: this.statusCode, b: b || '', h: this.h }); } }; handler({ query }, res); });
// Özel Ders sayfası açılırken video yüklenmemeli; yalnız dokununca ya da fare kartın üstünde durunca yüklenir.
const oku = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8');
for (const f of ['assets/premium-teachers-ui.js', 'assets/ozel-ders-hero-teachers.js', 'assets/teacher-video.js']) {
  assert.ok(!/preloadHoverMedia/.test(oku(f)), `${f}: video sayfa açılışında yüklenmemeli`);
}
const izleyici = oku('assets/premium-teachers-ui.js').match(/grid\._videoIO = new IntersectionObserver\(([\s\S]*?)\n        \);/);
assert.ok(izleyici && !/startHoverVideo/.test(izleyici[1]), 'kaydırınca video kendiliğinden başlamamalı');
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
  // Panelde şehir yerine açık adres yazılıysa siteye yalnız il çıkmalı.
  const ilAdi = require('../api/_lib/il-adi');
  assert.strictEqual(ilAdi.ILLER.length, 81);
  for (const [k, il] of [
    ['Örnek Mah. Deneme Cad. Ankara Apt. No: 5/3 Selçuklu / KONYA', 'Konya'], ['İstanbul Küçükçekmece', 'İstanbul'], ['ISTANBUL', 'İstanbul'],
    ['çanakkale', 'Çanakkale'], ['Aydın Sokak No 4', null], ['Deneme Sitesi A Blok 7', null], ['Online', null], ['', null], [null, null],
  ]) assert.strictEqual(ilAdi(k), il, `il adı: ${k}`);
  const api = require('../api/public-teachers.js');
  const ham = (query) => new Promise((r) => api({ method: 'GET', query }, { setHeader() {}, status() { return this; }, json: r, end: r }));
  const adresli = { ...T, city: 'Gizli Mah. Saklı Cad. No: 12 Çankaya/Ankara' };
  up = { ok: true, status: 200, json: async () => ({ teachers: [adresli], teacher: adresli }) };
  for (const q of [{}, { slug: 'ornek-kisi' }]) {
    const j = JSON.stringify(await ham(q));
    assert.ok(j.includes('"city":"Ankara"') && !/Saklı|Gizli|Çankaya/.test(j), 'açık adres dışarı çıkmamalı');
  }
  // Uzun özgeçmiş ve öğretim yaklaşımı Google'ın okuduğu metinde de olmalı; başvuru ekleri ve iletişim bilgisi hiçbir yerde görünmemeli.
  const uzunlu = {
    ...T, short_bio: 'Kısa tanıtım cümlesi burada duruyor. '.repeat(3), experience_years: 10, institutions_worked: '10 yıl ve üzeri', graduation_year: 2009, department: 'Matematik Bölümü',
    full_bio: `İlk paragraf ${'uzun özgeçmiş '.repeat(12)}\n\n**İkinci** paragraf <script>x</script> 0532 111 22 33 a.b@c.com @hocam\n\n--- Başvuru ekleri ---\nInstagram: https://instagram.com/x\nDeneyim: 10 yıl ve üzeri`,
    teaching_approach: '# Yaklaşımım\n\nÖnce seviyeyi belirlerim.',
  };
  up = { ok: true, status: 200, json: async () => ({ teachers: [uzunlu], teacher: uzunlu }) };
  const u = (await get({ slug: 'ornek-kisi' })).b;
  const ssr = u.slice(u.indexOf('id="teacherSsr"'), u.indexOf('id="teacherDetail"'));
  for (const x of ['İlk paragraf', 'İkinci paragraf', 'Önce seviyeyi belirlerim.', 'Öğretim yaklaşımı', '2009', 'Matematik Bölümü', '10 yıl ve üzeri']) assert.ok(ssr.includes(x), `profil metninde olmalı: ${x}`);
  assert.ok(u.includes('content="Kısa tanıtım'), 'arama açıklaması kısa tanıtımdan gelmeli');
  for (const m of [ssr, JSON.stringify((await ham({ slug: 'ornek-kisi' })).teacher)]) assert.ok(!/Başvuru ekleri|instagram|0532|c\.com|@hocam|\*\*|# Yakla|<script/.test(m), 'ek, bağlantı ve iletişim bilgisi görünmemeli');
  // Paneldeki tanıtım yeterliyse kadro.js'teki eski ve daha uzun metin onun yerine geçmemeli; panel kısaysa kadro metni kullanılmalı.
  for (const [short_bio, bekle, olmasin] of [['Panelde onaylanan yeni tanıtım metni burada durur. '.repeat(2), 'Panelde onaylanan', 'Süleyman Demirel'], ['Kısa.', 'Süleyman Demirel', 'Panelde onaylanan']]) {
    up = { ok: true, status: 200, json: async () => ({ teachers: [{ ...T, slug: 'ali-aktas', title: 'tarih VE sosyal bilgiler öğretmeni', short_bio }] }) };
    const p = (await get({ slug: 'ali-aktas' })).b;
    assert.ok(p.includes(bekle) && !p.includes(olmasin) && p.includes('Tarih ve Sosyal Bilgiler Öğretmeni'), bekle);
  }
  // Başlıkta "Sınıf Öğretmeni Öğretmeni" ya da "Eğitim Koçluğu Öğretmeni" yazmamalı.
  for (const [branch, title, bekle] of [['Sınıf Öğretmeni', 'Sınıf Öğretmeni', 'Örnek Kişi — Sınıf Öğretmeni |'], ['Eğitim Koçluğu', 'Eğitim Koçu', 'Örnek Kişi — Eğitim Koçu |']]) {
    up = { ok: true, status: 200, json: async () => ({ teachers: [{ ...T, branch, title }] }) };
    assert.ok((await get({ slug: 'ornek-kisi' })).b.includes(`<title>${bekle}`), `başlık: ${bekle}`);
  }
  up = { ok: true, status: 200, json: async () => ({ teachers: [adresli], teacher: adresli }) };

  // Ağır fotoğraf küçültülerek istenir; açılmayan dış fotoğraf boş gelir, geçici hata fotoğrafı gizletmez.
  const DEPO = 'https://x.supabase.co/storage/v1/object/public/f/a b.jpg';
  const foto = { depo: DEPO, izinsiz: 'https://dis.test/izinsiz.jpg', html: 'https://dis.test/html', iyi: 'https://dis.test/iyi.jpg', yavas: 'https://dis.test/yavas.jpg' };
  const kayit = Object.entries(foto).map(([slug, photo_url]) => ({ ...T, slug, photo_url }));
  const cevap = (status, tur) => ({ ok: status < 400, status, headers: { get: () => tur } });
  let disIstek = 0;
  global.fetch = async (u) => {
    if (u.startsWith('https://panel.test')) return { ok: true, status: 200, json: async () => ({ teachers: kayit.map((x) => ({ ...x })) }) };
    disIstek += 1;
    if (u === foto.yavas) throw new Error('zaman aşımı');
    return u === foto.izinsiz ? cevap(403, 'image/jpeg') : u === foto.html ? cevap(200, 'text/html') : cevap(200, 'image/jpeg');
  };
  const gelen = Object.fromEntries((await ham({})).teachers.map((x) => [x.slug, x.photo_url]));
  assert.deepStrictEqual(gelen, { ...foto, izinsiz: '', html: '' });
  await ham({});
  assert.strictEqual(disIstek, 5, 'sonuç saklanmalı; yalnız geçici hata yeniden denenir');
  const dp = (await get({ slug: 'depo' })).b;
  assert.ok(dp.includes('/render/image/public/f/a b.jpg?width=640') && !dp.includes('/object/public/') && dp.includes('content="summary"'));
  const ip = (await get({ slug: 'izinsiz' })).b;
  assert.ok(ip.includes('paylasim/index.jpg') && !ip.includes('dis.test/izinsiz') && ip.includes('summary_large_image'));
  global.fetch = async () => up;

  up = { ok: false, status: 500, json: async () => ({}) };
  assert.strictEqual((await get({ slug: 'ornek-kisi' })).s, 503);
  console.log('test-ogretmen: OK');
})().catch((e) => { console.error(e); process.exit(1); });
