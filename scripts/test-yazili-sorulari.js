const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { yaklasan, yaklasanSayfasi, donemler, videolu, yuzlu, yuzVeri, merkez, donemSayfasi, adres, dersler, dersAdres, dersSayfasi, icerik } = require('./build-yazili-sorulari.js');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const SITE = 'https://onlinevipdershane.com';
const duz = (h) => h.replace(/<[^>]+>/g, '').trim();
const sitemap = read('sitemap.xml');
const sayfalar = [['yazili-sorulari/index.html', merkez(), '/yazili-sorulari']];
assert.strictEqual(new Set([...donemler, ...yaklasan].map((d) => d.id)).size, donemler.length + yaklasan.length, 'tekrarlanan donem');
for (const y of yaklasan) {
  assert.strictEqual(y.id, `${y.yil}-${y.donem}-donem-${y.yazili}-yazili`, 'yaklasan donem kimligi hatali');
  for (const u of [y.takvimKaynak, y.gecenKilavuz]) assert.match(u, /^https:\/\/www\.meb\.gov\.tr\//, 'takvim yalniz resmi adrese baglanir');
  sayfalar.push([`yazili-sorulari/${y.id}/index.html`, yaklasanSayfasi(y), adres(y)]);
}

for (const d of donemler) {
  assert.strictEqual(d.id, `${d.yil}-${d.donem}-donem-${d.yazili}-yazili`, 'donem kimligi yil/donem/yazili ile uyusmuyor');
  sayfalar.push([`yazili-sorulari/${d.id}/index.html`, donemSayfasi(d), adres(d)]);
  for (const s of dersler(d)) {
    const ad = `${d.id} ${s.cevap}`;
    const c = icerik(s);
    const url = dersAdres(d, s);
    assert.match(url, /^\/yazili-sorulari\/[a-z0-9-]+\/[a-z0-9-]+$/, `${ad}: adres hatali`);
    sayfalar.push([`${url.slice(1)}/index.html`, dersSayfasi(d, s), url]);
    // Tablo ile senaryo soru listesi birbirini tutmali
    assert.ok(c.kapsam.every((k) => k[2].length === c.plan.length), `${ad}: senaryo sayisi`);
    c.plan.forEach((p, i) => {
      assert.strictEqual(c.kapsam.reduce((t, k) => t + k[2][i], 0), p.length, `${ad}: ${i + 1}. senaryo toplami`);
      assert.ok(new Set(p).size === p.length && p.every((n) => n >= 1 && n <= s.soru), `${ad}: ${i + 1}. senaryo sorulari`);
    });
    if (c.kilavuz) {
      const kl = c.kilavuz;
      assert.strictEqual(kl.dagilim.reduce((t, k) => t + k[1], 0), kl.soru, `${ad}: kilavuz toplami`);
      assert.match(kl.pdf, /^https:\/\/www\.meb\.gov\.tr\/.+\.pdf$/, `${ad}: kilavuz yalniz resmi adrese baglanir`);
      for (const p of kl.denemeler) assert.ok(p.length <= kl.soru && new Set(p).size === p.length && p.every((n) => n >= 1 && n <= s.soru), `${ad}: kilavuz denemesi`);
    }
    assert.ok(c.sorular.length >= 3 && c.hatalar.length >= 3 && c.hatirla.startsWith('<ul>'), `${ad}: icerik eksik`);
    for (const q of c.sorular) {
      assert.ok(q.sik.length === q.cevap.length && q.sik.length === q.puan.length, `${ad} ${q.no}: sik ve cevap sayisi`);
      assert.strictEqual(q.puan.reduce((a, b) => a + b, 0), 10, `${ad} ${q.no}: puan toplami`);
    }
    const metin = JSON.stringify(c);
    assert.ok(!/alt=\\"\\"/.test(metin), `${ad}: sekil aciklamasi bos`);
  }
  if (d.meb) {
    const a = d.meb.arsiv ? d.meb.arsiv.dersler : [];
    const k = d.meb.kitaplar ? d.meb.kitaplar.dersler : [];
    const m = [...d.meb.dersler, ...a, ...k];
    assert.ok(k.every((x) => /^https:\/\/odsgm\.meb\.gov\.tr\//.test(d.meb.kitaplar.kaynak[x.sinif])), `${d.id}: MEB kitap kaynagi eksik`);
    assert.ok(a.every((x) => /^https:\/\/meb\.ai\//.test(d.meb.arsiv.cozum[x.sinif])), `${d.id}: MEB cozum baglantisi eksik`);
    assert.ok(m.length && m.every((x) => x.sinif && x.ders && x.sayfa > 0), `${d.id}: MEB bilgisi eksik`);
    assert.ok(m.every((x) => /^https:\/\/[a-z0-9.-]+\.(eba|meb)\.gov\.tr\/.+\.pdf$/.test(x.pdf)), `${d.id}: MEB sorulari yalniz resmi adrese baglanir`);
    assert.strictEqual(new Set(m.map((x) => x.pdf)).size, m.length, `${d.id}: MEB adresi iki kez kullanilmis`);
    assert.strictEqual(new Set(m.map((x) => `${x.sinif} ${x.ders}`)).size, m.length, `${d.id}: MEB dersi iki kez yazilmis`);
  }
  const cevaplar = new Set();
  for (const s of d.setler) {
    const ad = `${d.id} ${s.sinif} ${s.ders}`;
    assert.ok(s.konular.length && s.soru > 0 && s.sayfa > 0, `${ad}: bilgi eksik`);
    assert.ok(!cevaplar.has(s.cevap), `${ad}: cevap adresi iki kez kullanilmis`);
    cevaplar.add(s.cevap);
    if (s.ozet) assert.ok(s.ozet.sayfa > 0 && s.ozet.pratik > 0 && s.ozet.dosya === s.dosya.replace(/sorulari$/, 'konu-ozeti'), `${ad}: ozet bilgisi hatali`);
    if (s.yuz) assert.ok(read(`cevap/${s.yuz.cevap}/index.html`).includes(`<h1>${s.sinif}. Sınıf ${s.ders} 100 Soruda ${d.donem}. Dönem ${d.yazili}. Yazılı: ${yuzVeri(s) ? 'Sorular ve Çözümler' : 'Çözümler'}</h1>`), `${ad}: 100 soruda cevap sayfasi baska sete ait`);
    const yv = yuzVeri(s);
    if (yv) {
      const h = read(`cevap/${s.yuz.cevap}/index.html`);
      const url = `${SITE}/cevap/${s.yuz.cevap}`;
      assert.ok(h === yuzlu(h, d, s), `${ad}: 100 soruda sayfasi guncel degil: npm run yazili:build`);
      assert.ok(yv.cevap === s.yuz.cevap && yv.sorular.length === 100 && yv.sorular.every((q) => duz(q).length > 12), `${ad}: 100 soru eksik`);
      assert.deepStrictEqual([...h.matchAll(/<h2 id="k(\d+)">/g)].map((x) => Number(x[1])), yv.konular.map((k) => k.bas), `${ad}: 100 soruda konulari sayfayla uyusmuyor`);
      assert.strictEqual((h.match(/<summary>Çözümü göster<\/summary>/g) || []).length, 100, `${ad}: cozum dugmesi eksik`);
      assert.ok(!/noindex/.test(h) && h.includes(`<link rel="canonical" href="${url}">`), `${ad}: 100 soruda sayfasi aramaya kapali`);
      assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`), `${ad}: 100 soruda sayfasi site haritasinda yok`);
      const img = [...h.matchAll(/<img src="\/([^"?]+)\?v=\w+" alt="([^"]*)" width="\d+" height="\d+"/g)];
      assert.ok(img.length === (h.match(/<img /g) || []).length && img.every((x) => x[2].length > 4 && fs.existsSync(path.join(ROOT, x[1]))), `${ad}: 100 soruda sekil eksik`);
      assert.ok(!/\{S\}|\[\[|undefined/.test(h), `${ad}: 100 soruda sayfasinda artik yazi`);
      assert.doesNotThrow(() => h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/).slice(1).map((x) => JSON.parse(x)), `${ad}: yapisal veri hatali`);
    }
    if (s.video) {
      assert.match(s.video.youtube, /^[\w-]{11}$/, `${ad}: YouTube kimligi hatali`);
      const t = Object.values(s.video.sureler);
      assert.ok(t.length && t.every((x) => Number.isInteger(x) && x >= 0) && new Set(t).size === t.length, `${ad}: video sureleri hatali`);
    }
    const cevapHtml = read(`cevap/${s.cevap}/index.html`);
    assert.ok(cevapHtml === videolu(cevapHtml, s.video), `${ad}: video dugmeleri guncel degil: npm run yazili:build`);
    // Soru ve cevap ayni sinif, ders ve yaziliya ait olmali
    const h1 = read(`cevap/${s.cevap}/index.html`).match(/<h1>(.*?)<\/h1>/)[1];
    assert.strictEqual(h1, `${s.sinif}. Sınıf ${s.ders} ${d.donem}. Dönem ${d.yazili}. Yazılı: Cevap Anahtarı`, ad);
  }
}

// Video dugmeleri: konur, iki kez konmaz, kaldirilinca sayfa eski haline doner
for (const e of ['figure', 'article']) {
  const ham = `<head></head><body><header></header><${e} id="s1"></${e}><${e} id="s12"></${e}></body>`;
  const v = videolu(ham, { youtube: 'aaaaaaaaaaa', sureler: { 1: 90, 12: 0 } });
  assert.ok(v.includes('start=0&end=90&') && v.includes('start=90&autoplay'), 'video araligi hatali');
  assert.strictEqual(videolu(v, { youtube: 'aaaaaaaaaaa', sureler: { 1: 90, 12: 0 } }), v);
  assert.strictEqual(videolu(v), ham);
  assert.throws(() => videolu(ham, { youtube: 'aaaaaaaaaaa', sureler: { 3: 0 } }));
}

// Sınav günleri: MEB takvimindeki gün ders sayfasında yazar; takvimde olmayan ders için gün uydurulmaz
for (const [dosya, metin] of [
  ['9-sinif-fizik', 'yazılısı 4 Ocak 2027 Pazartesi günü yapılır'], ['5-sinif-turkce', 'yazılısı 8 Ocak 2027 Cuma günü yapılır'],
  ['7-sinif-turkce', 'yazılısı 5 Ocak 2027 Salı günü bütün ülkede'], ['9-sinif-matematik', 'yazılısı 6 Ocak 2027 Çarşamba günü bütün ülkede'],
  ['8-sinif-matematik', 'gününü okulun belirler'], ['7-sinif-ingilizce', 'gününü okulun belirler'],
]) assert.ok(read(`yazili-sorulari/2026-2027-1-donem-2-yazili/${dosya}/index.html`).includes(metin), `${dosya}: sınav günü yanlış`);

let baglanti = 0;
for (const [dosya, beklenen, url] of sayfalar) {
  const html = read(dosya);
  assert.strictEqual(html, beklenen.replace(/\r\n/g, '\n'), `${dosya} guncel degil: npm run yazili:build`);
  assert.ok(sitemap.includes(`<loc>https://onlinevipdershane.com${url}</loc>`), `${url} site haritasinda yok: npm run seo:build`);
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
  assert.strictEqual((html.match(/<h1[ >]/g) || []).length, 1, `${dosya}: tek h1 olmali`);
  for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (u === '/' || u === '/blog' || u.startsWith('//')) continue;
    const yazi = u.match(/^\/blog\/([a-z0-9-]+)$/); // blog yazıları dosya değil, blog.html içindeki bölümlerdir
    if (yazi) { assert.ok(read('blog.html').includes(`<article class="article-card" id="${yazi[1]}"`), `${dosya}: ${u} yok`); baglanti += 1; continue; }
    const p = path.join(ROOT, u);
    assert.ok(fs.existsSync(p) || fs.existsSync(`${p}.html`), `${dosya}: ${u} yok`);
    if (u.endsWith('.pdf')) assert.strictEqual(fs.readFileSync(p).subarray(0, 5).toString(), '%PDF-', u);
    baglanti += 1;
  }
}
console.log(`yazili sorulari testleri ok (${sayfalar.length} sayfa, ${baglanti} baglanti)`);
