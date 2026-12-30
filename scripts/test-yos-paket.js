/** YÖS Deneme Kulübü: takvim, euro fiyat, kampanya dışı kalma ve kargo adresi istenmemesi. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const dk = require('../assets/deneme-kulubu-data.js');
const prod = require('../api/_lib/products.js');
const yilbasi = require('../api/_lib/kupon-yilbasi.js');
const form = require('../assets/deneme-kayit-formu.js');
const { tcmbdenOku, gecerli } = require('../api/_lib/euro-kur.js');

const rows = dk.EK_TAKVIMLER.find((t) => t.level === 'yos').rows;
const pakette = rows.filter((r) => parseInt(r.no, 10) >= 3);
assert.strictEqual(pakette.length, 13);
assert.strictEqual(dk.YOS_PAKET.denemeSayisi, 13);
rows.forEach((r, i) => {
  assert.strictEqual(r.no, i + 2 + '. Deneme');
  assert.strictEqual(new Date(r.exam_date + 'T00:00:00Z').getUTCDay(), 6, r.exam_date + ' cumartesi degil');
  if (i) assert.strictEqual(Date.parse(r.exam_date) - Date.parse(rows[i - 1].exam_date), 7 * 864e5, r.no + ' bir hafta sonra olmali');
  assert.ok(r.exam_date < '2027-04-11', r.no + ' TR-YOS sonrasina kaliyor');
});

// Tutar: 199 euro x kur, tam lira; adet carpilir; kampanya ve YILBASI etkilemez
const sepet = [{ id: 'yosDeneme', qty: 1 }];
const aralik = new Date('2026-12-30T12:00:00+03:00');
const satir = prod.resolveLineItems(sepet, aralik, { euroKur: 54.8758 })[0];
assert.strictEqual(satir.unitAmount, 1092000);
assert.strictEqual(prod.resolveLineItems(sepet, aralik, { euroKur: 54.8758, coupon: { prices: yilbasi.priceMap() } })[0].unitAmount, 1092000);
[undefined, {}, { euroKur: 0 }, { euroKur: NaN }].forEach((ctx) => assert.throws(() => prod.resolveLineItems(sepet, aralik, ctx), /Euro kuru/));
assert.ok(!('yosDeneme' in yilbasi.priceMap()));

// Kur okuma: bozuk cevap odemeye yansimaz
assert.strictEqual(tcmbdenOku('<Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><ForexSelling>46.1</ForexSelling></Currency><Currency CrossOrder="9" Kod="EUR" CurrencyCode="EUR">\n<ForexSelling>54.8758</ForexSelling></Currency>'), 54.8758);
assert.ok(!gecerli(tcmbdenOku('')) && !gecerli(0) && !gecerli(5487.58) && gecerli(54.9));

// Tarayici katalogu sunucuyla ayni tutari gosterir, kur yokken 0 doner
const pencere = { VIP_DenemeKulubu: dk };
new Function('window', 'globalThis', fs.readFileSync(path.join(__dirname, '../assets/products.js'), 'utf8')).call(pencere, pencere, pencere);
assert.strictEqual(pencere.VIP_getCurrentPrice('yosDeneme'), 0);
pencere.VIP_EURO_KUR = 54.8758;
assert.strictEqual(pencere.VIP_getCurrentPrice('yosDeneme'), 10920);
assert.strictEqual(pencere.VIP_getProduct('yosDeneme').digital, true);

// Online paket: ogrenci/kargo formu istenmez
assert.strictEqual(form.check(null, sepet, 'Ad Soyad').ok, true);
assert.strictEqual(dk.bySlug('yos').title, 'YÖS Deneme Kulübü');
assert.ok(fs.readFileSync(path.join(__dirname, '../deneme-kulubu.html'), 'utf8').includes('href="/deneme-kulubu/yos"'));
// "Hemen Al" paketi sepete bir kez ekler: tıklama ekledikten sonra ?program= ile gidilmez
const dkJs = fs.readFileSync(path.join(__dirname, '../assets/deneme-kulubu.js'), 'utf8');
assert.ok(!/cart\.add\(urun, 1\);[\s\S]{0,250}getAttribute\('href'\)/.test(dkJs), 'Hemen Al iki kez ekliyor');
console.log('yos paketi: ok');
