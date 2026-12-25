/**
 * Öğretmen fotoğrafı: ağır olan küçültülür, açılmayan gösterilmez.
 * Kendi depomuzdaki (Supabase) fotoğraflar 640 px'e küçültülerek istenir; asıl dosya değişmez.
 */
const SURE_MS = 2500;
const SAKLA_MS = 60 * 60 * 1000;
const durum = new Map();

function kucukFoto(url) {
  const u = String(url || '').trim();
  if (!/supabase\.co\/storage\/v1\/object\/public\//i.test(u)) return u;
  return `${u.split('?')[0].replace('/storage/v1/object/public/', '/storage/v1/render/image/public/')}?width=640&quality=75&resize=contain`;
}

/** Yalnız başka sitelerdeki fotoğraflar denetlenir; kendi dosyalarımız ve Google profil resimleri değil. */
const disAdres = (u) => /^https?:\/\//i.test(u) && !/^https:\/\/([a-z0-9-]+\.supabase\.co|[a-z0-9-]+\.(ggpht|googleusercontent)\.com|(www\.)?onlinevipdershane\.com)\//i.test(u);

/** Kesin olarak açılmıyorsa false. Zaman aşımı veya geçici hata fotoğrafı gizletmez. */
async function acilir(url) {
  const eski = durum.get(url);
  if (eski && Date.now() - eski.zaman < SAKLA_MS) return eski.tamam;
  let tamam = true;
  try {
    const r = await fetch(url, { headers: { Accept: 'image/*' }, signal: AbortSignal.timeout(SURE_MS) });
    const tur = String(r.headers.get('content-type') || '');
    tamam = r.ok ? !/^text\//i.test(tur) : ![401, 403, 404, 410].includes(r.status);
    if (r.body && r.body.cancel) r.body.cancel().catch(() => {});
  } catch (_) {
    return true;
  }
  durum.set(url, { tamam, zaman: Date.now() });
  return tamam;
}

/** Öğretmen kayıtlarında açılmayan dış fotoğraf adresini boşaltır. */
async function bozuklariAyikla(ogretmenler) {
  await Promise.all(ogretmenler.map(async (t) => {
    if (t && disAdres(String(t.photo_url || '')) && !(await acilir(t.photo_url))) t.photo_url = '';
  }));
}

module.exports = { kucukFoto, bozuklariAyikla };
