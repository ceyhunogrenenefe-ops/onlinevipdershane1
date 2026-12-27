var assert = require('assert');
var products = require('../api/_lib/products.js');
var yilbasi = require('../api/_lib/kupon-yilbasi.js');
var kupon = require('../api/_lib/kupon.js');
var dk = require('../assets/deneme-kulubu-data.js');

var icinde = Date.parse('2026-12-28T12:00:00+03:00');
var sepet = [{ id: 'deneme7', qty: 1 }];

(async function () {
  for (var yazim of ['YILBAŞI', 'YILBASI', 'yılbaşı', 'yilbasi', 'Yılbaşı ', 'yilbaşi', 'YİLBAŞİ', 'yılbas\u0327ı']) {
    var r = await yilbasi.quote({ code: yazim, items: sepet }, icinde);
    assert.strictEqual(r.ok, true, yazim);
  }

  var beklenen = {
    deneme3: 2400, deneme4: 2400, deneme5: 4000, deneme6: 4000, deneme7: 4000, denemeLgs: 6600,
    deneme9: 4400, deneme10: 4400, deneme11: 4400, denemeYks: 6600,
  };
  assert.deepStrictEqual(yilbasi.priceMap(), beklenen);
  dk.PACKAGES.forEach(function (p) {
    var id = products.denemeProductId(p);
    assert.strictEqual(products.PRODUCTS[id].price, p.normalPrice, id + ' katalog fiyati');
    assert.strictEqual(yilbasi.priceMap()[id], p.normalPrice * 0.4, id);
    var satir = products.resolveLineItems([{ id: id, qty: 1 }], new Date(icinde), { coupon: { prices: yilbasi.priceMap() } })[0];
    assert.strictEqual(satir.unitAmount, beklenen[id] * 100, id + ' tahsil edilen');
    var kodsuz = products.resolveLineItems([{ id: id, qty: 1 }], new Date(icinde))[0];
    assert.strictEqual(kodsuz.unitAmount, p.normalPrice * 50, id + ' kodsuz %50');
  });

  var son = await yilbasi.claim({ code: 'YILBASI', items: sepet }, Date.parse('2026-12-31T23:59:59+03:00'));
  assert.strictEqual(son.ok, true, 'son saniye gecerli');
  var gec = await yilbasi.claim({ code: 'YILBASI', items: sepet }, Date.parse('2027-01-01T00:00:00+03:00'));
  assert.strictEqual(gec.ok, false, 'yeni yilda gecersiz');

  var baska = await yilbasi.quote({ code: 'YILBASI', items: [{ id: 'kamplar', qty: 1 }] }, icinde);
  assert.strictEqual(baska.ok, false, 'deneme disi sepette gecersiz');

  var karma = products.resolveLineItems(
    [{ id: 'deneme5', qty: 1 }, { id: 'kamplar', qty: 1 }], new Date(icinde), { coupon: { prices: yilbasi.priceMap() } });
  var yalin = products.resolveLineItems([{ id: 'kamplar', qty: 1 }], new Date(icinde))[0];
  assert.strictEqual(karma[0].unitAmount, 400000);
  assert.strictEqual(karma[1].unitAmount, yalin.unitAmount, 'baska urunun fiyati degismez');

  var uydurma = await kupon.quote({ code: 'YILBASI2', items: sepet });
  assert.strictEqual(uydurma.ok, false);

  console.log('yilbasi kupon: ok');
})().catch(function (err) {
  console.error(err);
  process.exit(1);
});
