/**
 * Ödeme formundan gelen fatura bilgilerini temizler (e-Arşiv için CRM'e gönderilir).
 * Hepsi isteğe bağlıdır; geçersiz TC/VKN gönderilmez (fatura 11111111111 ile kesilir).
 */
function clean(v, max) {
  const s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, max) : null;
}

function sanitizeBilling(customer) {
  const c = customer || {};
  const b = c.billing && typeof c.billing === 'object' ? c.billing : {};
  const digits = String(b.tax_id || '').replace(/\D/g, '');
  const out = {
    tax_id: digits.length === 10 || digits.length === 11 ? digits : null,
    tax_office: digits.length === 10 ? clean(b.tax_office, 80) : null,
    address: clean(b.address || c.address_line1, 300),
    district: clean(b.district || c.district, 80),
    city: clean(b.city || c.city, 80),
  };
  Object.keys(out).forEach((k) => out[k] == null && delete out[k]);
  return Object.keys(out).length ? out : undefined;
}

module.exports = { sanitizeBilling };
