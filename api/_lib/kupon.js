/** Kuponların tek giriş kapısı: kodu tanıyan kupona yönlendirir. */
const lgskasim = require('./kupon-lgskasim');
const yilbasi = require('./kupon-yilbasi');

function pick(input) {
  return yilbasi.matches(input && input.code) ? yilbasi : lgskasim;
}

module.exports = {
  quote: function (input) {
    return pick(input).quote(input);
  },
  claim: function (input) {
    return pick(input).claim(input);
  },
  /** Yalnız LGSKASIM yer ayırır; YILBASI siparişlerinde eşleşen kayıt bulunmaz. */
  confirm: lgskasim.confirm,
  release: lgskasim.release,
};
