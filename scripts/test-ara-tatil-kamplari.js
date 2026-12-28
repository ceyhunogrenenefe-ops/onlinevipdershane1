var assert = require('assert');
var fs = require('fs');
var path = require('path');
var products = require('../api/_lib/products.js');

var html = fs.readFileSync(path.join(__dirname, '..', 'programlar', 'ara-tatil-kamplari.html'), 'utf8');
var index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
var when = new Date('2026-12-20T12:00:00+03:00');

/** YKS ara tatil kamplari (Paragraf 22-31 Ocak, Problemler 22 Ocak - 7 Subat 2027): her kamp 10.000 yerine 7.500 TL, ikisi birlikte 10.000 TL */
[['yksParagrafSifreleri', 750000], ['yksProblemSifreleri', 750000], ['yksSifrelerPaket', 1000000],
  ['araTatil7Paragraf', 500000], ['araTatil8Paragraf', 500000], ['araTatil8Matematik', 600000], ['araTatilLiseMatematik', 500000]].forEach(function (c) {
  var p = products.PRODUCTS[c[0]];
  assert.ok(p, c[0] + ' katalogda yok');
  var satir = products.resolveLineItems([{ id: c[0], qty: 1 }], when)[0];
  assert.strictEqual(satir.unitAmount, c[1], c[0] + ' odenecek tutar');
  assert.ok(html.indexOf("ykSepet('" + c[0] + "')") !== -1, c[0] + ' satin al butonu yok');
});

assert.ok(html.indexOf('22–31 Ocak') !== -1, 'paragraf tarihi sayfada yok');
assert.ok(html.indexOf('22 Ocak – 7 Şubat') !== -1, 'problemler tarihi sayfada yok');
[html, index].forEach(function (s) { assert.ok(!/16[-–]31 Ocak/.test(s), 'eski 16-31 Ocak tarihi kalmis'); });
assert.ok(html.indexOf('En fazla 10 kişi') !== -1, 'kontenjan sayfada yok');
assert.ok(html.indexOf('7.500 &#8378;') !== -1 && html.indexOf('10.000 &#8378;') !== -1, 'fiyatlar sayfada yok');
assert.ok(html.indexOf('Kasım') === -1, 'eski Kasim kampi sayfada kalmis');
assert.ok(html.indexOf('905061877494') !== -1, 'WhatsApp numarasi 0506 olmali');
assert.ok(html.indexOf('wa.me/90') === html.indexOf('wa.me/905061877494'), 'baska WhatsApp numarasi var');
['yks-sifreleri-paragraf.jpg', 'yks-sifreleri-matematik.jpg', 'ara-tatil-7-paragraf.jpg', 'ara-tatil-8-paragraf.jpg', 'ara-tatil-8-matematik.jpg', 'ara-tatil-lise-matematik.jpg'].forEach(function (img) {
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'img', 'programlar', img)), img + ' yok');
  assert.ok(index.indexOf(img.replace('.jpg', '-720.webp')) !== -1, img + ' ana sayfada yok');
});
assert.ok(index.indexOf('17-21 Kasım') === -1, 'ana sayfada eski Kasim kampi kalmis');

/** 7, 8 ve lise kamplari: ustu cizili liste fiyati ve %33 indirim, uc yerde de ayni */
var ctx = { window: {} };
require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'products.js'), 'utf8'), ctx);
var tl = function (n) { return n.toLocaleString('tr-TR'); };
[['araTatil7Paragraf', 'sinif7-paragraf'], ['araTatil8Paragraf', 'lgs-paragraf'], ['araTatil8Matematik', 'lgs-matematik'], ['araTatilLiseMatematik', 'lise-matematik']].forEach(function (c) {
  var p = products.PRODUCTS[c[0]];
  var w = ctx.window.VIP_PRODUCTS[c[0]];
  assert.deepStrictEqual([w.price, w.listPrice], [p.price, p.listPrice], c[0] + ' site ve odeme fiyati farkli');
  assert.strictEqual(Math.round((1 - p.price / p.listPrice) * 100), 33, c[0] + ' indirim orani');
  var kart = html.slice(html.indexOf('id="' + c[1] + '"')).split('</article>')[0];
  assert.ok(kart.indexOf('<s class="at-old">' + tl(p.listPrice) + ' &#8378;</s>') !== -1 && kart.indexOf('<strong>' + tl(p.price) + ' &#8378;</strong>') !== -1, c[0] + ' kart fiyati');
});
var mat = fs.readFileSync(path.join(__dirname, '..', 'programlar', 'lgs-matematik-kampi.html'), 'utf8');
assert.ok(mat.indexOf("ykSepet('araTatil8Matematik')") !== -1 && mat.indexOf('6.000 &#8378;') !== -1, 'LGS matematik sayfasi fiyat/sepet');

console.log('ara tatil kamplari: ok');
