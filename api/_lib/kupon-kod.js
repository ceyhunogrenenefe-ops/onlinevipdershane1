/** Kupon kodunu karşılaştırılabilir hâle getirir: "yılbaşı", "YILBASI" ve "YILBAŞI" aynıdır. */
const TR = { ı: 'I', i: 'I', İ: 'I', ş: 'S', Ş: 'S', ğ: 'G', Ğ: 'G', ü: 'U', Ü: 'U', ö: 'O', Ö: 'O', ç: 'C', Ç: 'C' };

function normCode(raw) {
  return String(raw || '')
    .normalize('NFC')
    .replace(/[ıiİşŞğĞüÜöÖçÇ]/g, (ch) => TR[ch])
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

module.exports = { normCode: normCode };
