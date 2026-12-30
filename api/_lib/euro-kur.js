/**
 * Euro fiyatlı paketlerin TL karşılığı.
 *
 * Sanal POS'larımız TL çeker; euro ile satılan paketin (YÖS) TL tutarı burada
 * okunan kurla SUNUCUDA hesaplanır. Önce TCMB döviz satış kuru, ulaşılamazsa
 * Avrupa Merkez Bankası kuru kullanılır. İkisi de yoksa ödeme başlatılmaz:
 * tahminî kurla para çekilmez.
 */
const TCMB = 'https://www.tcmb.gov.tr/kurlar/today.xml';
const YEDEK = 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=TRY';
const SAKLA_MS = 30 * 60 * 1000;

let bellek = null;

/** Bozuk cevap (0, virgül kayması) ödemeye yansımasın. */
function gecerli(kur) {
  return Number.isFinite(kur) && kur > 30 && kur < 300;
}

function tcmbdenOku(xml) {
  const blok = /<Currency[^>]*CurrencyCode="EUR"[^>]*>([\s\S]*?)<\/Currency>/.exec(String(xml || ''));
  const m = blok && /<ForexSelling>([\d.]+)<\/ForexSelling>/.exec(blok[1]);
  return m ? Number(m[1]) : NaN;
}

async function getir(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined });
  if (!res.ok) throw new Error('kur ' + res.status);
  return res;
}

async function euroKuru() {
  if (bellek && Date.now() - bellek.zaman < SAKLA_MS) return bellek;
  const kaynaklar = [
    ['TCMB', async () => tcmbdenOku(await (await getir(TCMB)).text())],
    ['ECB', async () => Number((await (await getir(YEDEK)).json()).rates.TRY)],
  ];
  for (const [kaynak, oku] of kaynaklar) {
    try {
      const kur = await oku();
      if (gecerli(kur)) {
        bellek = { kur, kaynak, zaman: Date.now() };
        return bellek;
      }
    } catch (err) {
      console.warn('[euro-kur]', kaynak, err.message);
    }
  }
  throw new Error('Euro kuru şu an alınamadı. Lütfen birkaç dakika sonra tekrar deneyin.');
}

module.exports = { euroKuru, tcmbdenOku, gecerli };
