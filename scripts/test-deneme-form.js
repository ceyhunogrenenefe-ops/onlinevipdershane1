var assert = require('assert');
var fs = require('fs');
var path = require('path');
var form = require('../assets/deneme-kayit-formu.js');
var products = require('../api/_lib/products.js');
var dk = require('../assets/deneme-kulubu-data.js');

function raw(students, over) {
  return Object.assign({
    address: { neighborhood: 'Sümer', line1: 'Atatürk Cad. No: 12 D: 5', district: 'Kocasinan', city: 'Kayseri' },
    students: students
  }, over);
}
var ali = { name: 'Ali Kaya', grade: '5' };
var sepet5 = [{ id: 'deneme5', qty: 1 }];

// Satıştaki her deneme paketinin formda sınıfı var
assert.strictEqual(form.GRADES.length, dk.PACKAGES.length);
form.GRADES.forEach(function (g) {
  products.resolveLineItems([{ id: g.productId, qty: 1 }]);
});

// Deneme kulübü yoksa hiçbir ek bilgi istenmez
assert.deepStrictEqual(form.check(undefined, [{ id: 'yazili', qty: 1 }], 'Veli'), { ok: true, details: null, error: '', field: '' });

var ok = form.check(raw([ali]), sepet5, 'Ayşe Kaya');
assert.ok(ok.ok, ok.error);
assert.strictEqual(ok.details.students[0].product_id, 'deneme5');
assert.strictEqual(form.studentText(ok.details), 'Öğrenci: Ali Kaya (5. sınıf)');

// Eksikler
assert.strictEqual(form.check(undefined, sepet5, 'Ayşe Kaya').ok, false, 'eski sayfa');
assert.strictEqual(form.check(raw([ali]), sepet5, 'Ayşe').field, 'parentName');
assert.strictEqual(form.check(raw([{ name: 'Ali', grade: '5' }]), sepet5, 'Ayşe Kaya').field, 'studentName0');
assert.strictEqual(form.check(raw([{ name: 'Ali Kaya' }]), sepet5, 'Ayşe Kaya').field, 'studentGrade0');
assert.ok(/aynı değil/.test(form.check(raw([{ name: 'Ali Kaya', grade: '6' }]), sepet5, 'Ayşe Kaya').error));
['neighborhood', 'district', 'city'].forEach(function (k) {
  var r = raw([ali]);
  r.address[k] = ' ';
  assert.strictEqual(form.check(r, sepet5, 'Ayşe Kaya').field, k);
});
var noNo = raw([ali]);
noNo.address.line1 = 'Atatürk Caddesi';
assert.strictEqual(form.check(noNo, sepet5, 'Ayşe Kaya').field, 'addressLine1');
assert.strictEqual(form.check(raw([ali], { alt_phone: '0532' }), sepet5, 'Ayşe Kaya').field, 'altPhone');

// Kardeşler: her adet için ayrı öğrenci
var iki = [{ id: 'deneme5', qty: 2 }, { id: 'denemeLgs', qty: 1 }];
assert.strictEqual(form.clubUnits(iki).length, 3);
assert.strictEqual(form.check(raw([ali]), iki, 'Ayşe Kaya').ok, false);
assert.ok(form.check(raw([ali, { name: 'Can Kaya', grade: '5' }, { name: 'Ece Kaya', grade: '8' }]), iki, 'Ayşe Kaya').ok);

// Üç banka ucu da: eksik formda ödeme başlatmaz, tam formda bilgiyi panele yollar
var ENV = {
  ZIRAAT_CLIENT_ID: '1', ZIRAAT_STORE_KEY: 'test', GARANTI_MERCHANT_ID: '1', GARANTI_TERMINAL_ID: '1',
  GARANTI_PROV_PASSWORD: 'test', GARANTI_STORE_KEY: 'test', PAYTR_MERCHANT_ID: '1', PAYTR_MERCHANT_KEY: 'test',
  PAYTR_MERCHANT_SALT: 'test', KOCLUK_PANEL_URL: 'http://panel.invalid', OZEL_DERS_WEBHOOK_SECRET: 'test'
};
Object.assign(process.env, ENV);
var sent = [];
global.fetch = async function (url, opts) {
  var u = String(url);
  if (u.indexOf('panel.invalid') !== -1 && opts && opts.body) {
    sent.push(JSON.parse(opts.body));
    return { ok: true, status: 200, json: async function () { return { ok: true }; }, text: async function () { return '{}'; } };
  }
  if (u.indexOf('paytr.com') !== -1) return { ok: true, json: async function () { return { status: 'success', token: 't' }; } };
  throw new Error('beklenmeyen adres: ' + u);
};
function call(file, body) {
  return new Promise(function (resolve, reject) {
    var res = {
      setHeader: function () {},
      status: function (c) { this.code = c; return this; },
      json: function (d) { resolve({ code: this.code, data: d }); },
      end: function () { resolve({ code: this.code }); }
    };
    require('../api/' + file)({ method: 'POST', headers: { host: 'localhost' }, body: body, socket: {} }, res).catch(reject);
  });
}
(async function () {
  var log = console.log;
  for (var file of ['ziraat-init.js', 'garanti-init.js', 'paytr-token.js']) {
    var customer = { parentName: 'Ayşe Kaya', phone: '05320000000', email: 'veli@example.com', studentInfo: 'x' };
    console.log = function () {};
    var bad = await call(file, { items: sepet5, customer: customer });
    var before = sent.length;
    var good = await call(file, { items: sepet5, customer: Object.assign({ club: raw([ali]) }, customer) });
    var clubLead = sent[sent.length - 1];
    var other = await call(file, { items: [{ id: 'yazili', qty: 1 }], customer: customer });
    console.log = log;
    assert.strictEqual(bad.code, 400, file);
    assert.strictEqual(before + 2, sent.length, file + ' panel bildirimi');
    assert.strictEqual(good.code, 200, file + ' ' + JSON.stringify(good.data));
    assert.strictEqual(clubLead.club_details.students[0].name, 'Ali Kaya', file);
    assert.strictEqual(clubLead.club_details.address.neighborhood, 'Sümer', file);
    assert.strictEqual(other.code, 200, file + ' ' + JSON.stringify(other.data));
    assert.ok(!('club_details' in sent[sent.length - 1]), file + ' diğer ürün');
    sent.length = 0;
  }
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'odeme.html'), 'utf8').indexOf('assets/deneme-kayit-formu.js') !== -1);
  console.log('deneme form testleri tamam');
})().catch(function (e) { console.error(e); process.exit(1); });
