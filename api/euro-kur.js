/** Euro fiyatlı paketlerin TL karşılığını göstermek için güncel kur. */
const { euroKuru } = require('./_lib/euro-kur');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  try {
    const { kur, kaynak } = await euroKuru();
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    return res.status(200).json({ ok: true, kur, kaynak });
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ ok: false, error: err.message });
  }
};
