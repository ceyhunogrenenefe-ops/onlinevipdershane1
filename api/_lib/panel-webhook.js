/**
 * Koçluk paneline (Smart Koçluk CRM) özel ders sipariş bildirimi.
 *
 * Önceki sürümde bildirim "fire-and-forget" (await edilmeden) gönderiliyordu.
 * Vercel fonksiyonu yanıtı döndürünce dondurulduğu için istek çoğu zaman
 * yarıda kesiliyor (ECONNRESET / "socket disconnected before secure TLS") ve
 * sipariş ya da ödeme bilgisi CRM'e hiç ulaşmıyordu.
 *
 * Bu yardımcı isteği bekler, zaman aşımı koyar ve başarısızsa birkaç kez dener.
 * Asla hata fırlatmaz: ödeme akışını bozmamak için sonucu döndürür.
 */

const DEFAULT_RETRIES = 3;
const DEFAULT_TIMEOUT_MS = 5000;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function postPanelWebhook(payload, opts = {}) {
  const url = process.env.KOCLUK_PANEL_URL;
  const secret = process.env.OZEL_DERS_WEBHOOK_SECRET;
  if (!url || !secret) return { ok: false, skipped: true };

  const retries = opts.retries || DEFAULT_RETRIES;
  const timeoutMs = opts.timeoutMs || DEFAULT_TIMEOUT_MS;
  const tag = opts.tag || 'panel-webhook';
  const endpoint = `${String(url).replace(/\/$/, '')}/api/ozel-ders-talepleri?op=webhook`;

  let lastErr = null;
  for (let attempt = 1; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        if (attempt > 1) console.log(`[${tag}] panel webhook ok (deneme ${attempt})`, payload.event, payload.merchant_oid);
        return { ok: true, attempt };
      }
      const text = await res.text().catch(() => '');
      lastErr = new Error(`HTTP ${res.status} ${text.slice(0, 200)}`);
      // 4xx: tekrar denemek işe yaramaz (yetki / eksik alan)
      if (res.status >= 400 && res.status < 500) break;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
    }
    if (attempt < retries) await sleep(400 * attempt);
  }
  console.warn(`[${tag}] panel webhook FAILED`, payload.event, payload.merchant_oid, lastErr && (lastErr.message || lastErr));
  return { ok: false, error: lastErr };
}

module.exports = { postPanelWebhook };
