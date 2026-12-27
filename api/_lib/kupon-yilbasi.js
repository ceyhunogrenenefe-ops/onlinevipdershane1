/**
 * YILBASI — Deneme Kulübü paketlerinde liste fiyatından toplam %60 indirim.
 * Sitedeki %50 kampanyanın üstüne eklenir (10.000 liste: 5.000 yerine 4.000).
 * Kontenjan yoktur; süreyi sunucu saati belirler.
 */
const { normCode } = require('./kupon-kod');
const denemeKulubu = require('../../assets/deneme-kulubu-data.js');

const CODE = 'YILBASI';
const LABEL = 'YILBAŞI';
const DISCOUNT_PERCENT = 60;
const ENDS_AT = '2026-12-31T23:59:59+03:00';

function productId(pkg) {
  const s = pkg.slug;
  if (s === 'lgs') return 'denemeLgs';
  if (s === 'yks') return 'denemeYks';
  return 'deneme' + s.replace('-sinif', '');
}

function priceMap() {
  const prices = {};
  denemeKulubu.PACKAGES.forEach((pkg) => {
    prices[productId(pkg)] = Math.round((pkg.normalPrice * (100 - DISCOUNT_PERCENT)) / 100);
  });
  return prices;
}

function matches(code) {
  return normCode(code) === CODE;
}

function check(input, now) {
  const t = now == null ? Date.now() : now;
  if (!matches(input && input.code)) return { ok: false, error: 'Kupon kodu geçersiz.' };
  if (t > Date.parse(ENDS_AT)) {
    return { ok: false, error: 'YILBAŞI kodunun süresi 31 Aralık 2026 gecesi doldu.' };
  }
  const prices = priceMap();
  const items = Array.isArray(input && input.items) ? input.items : [];
  if (!items.some((item) => item && Object.prototype.hasOwnProperty.call(prices, item.id))) {
    return { ok: false, error: 'YILBAŞI kodu yalnızca Deneme Kulübü paketlerinde geçerlidir.' };
  }
  return {
    ok: true,
    code: CODE,
    prices: prices,
    message: 'YILBAŞI uygulandı. Deneme Kulübü liste fiyatından toplam %60 indirim.',
  };
}

module.exports = {
  CODE: CODE,
  LABEL: LABEL,
  ENDS_AT: ENDS_AT,
  matches: matches,
  priceMap: priceMap,
  quote: async function (input, now) {
    return check(input, now);
  },
  claim: async function (input, now) {
    return check(input, now);
  },
};
