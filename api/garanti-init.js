const { postPanelWebhook } = require('./_lib/panel-webhook');
const { resolveChargedItems, releaseCoupon } = require('./_lib/checkout-amount');
const denemeForm = require('../assets/deneme-kayit-formu.js');
const {
  garantiConfig,
  buildCommonPaymentForm,
  makeOrderId,
  clientIp,
} = require('./_lib/garanti');

function normalizeTeacherSlug(raw) {
  const slug = String(raw || '')
    .trim()
    .toLowerCase();
  if (!slug) return null;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return slug;
}

async function notifyPanelLead({
  merchantOid,
  parentName,
  phone,
  email,
  studentInfo,
  teacherSlug,
  productIds,
  packageTitle,
  amountKurus,
  clubDetails,
}) {
  const url = process.env.KOCLUK_PANEL_URL;
  const secret = process.env.OZEL_DERS_WEBHOOK_SECRET;
  if (!url || !secret) return;

  let slug = normalizeTeacherSlug(teacherSlug);
  if (!slug) {
    const teacherMatch = (studentInfo || '').match(/[öo][ğg]retmen[:\s]+([a-z0-9]+(?:-[a-z0-9]+)*)/i);
    slug = teacherMatch ? normalizeTeacherSlug(teacherMatch[1]) : null;
  }

  const packageId = productIds ? productIds.split(',')[0] : null;

  return postPanelWebhook({
      event: 'order_created',
      merchant_oid: merchantOid,
      parent_name: parentName,
      phone,
      email,
      student_info: studentInfo,
      teacher_slug: slug,
      package_id: packageId,
      package_title: packageTitle,
      amount_kurus: amountKurus,
      ...(clubDetails ? { club_details: clubDetails } : {}),
      source: 'onlinevipdershane.com',
      payment_provider: 'garanti',
    }, { tag: 'garanti-init' });
}

function getOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const cfg = garantiConfig();
  if (!cfg) {
    return res.status(500).json({
      error:
        'Garanti Bonus POS yapılandırılmamış. Vercel ortam değişkenlerine GARANTI_MERCHANT_ID, GARANTI_TERMINAL_ID, GARANTI_PROV_PASSWORD ve GARANTI_STORE_KEY ekleyin.',
    });
  }

  const couponHold = { code: '', oid: '' };
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const customer = body.customer || {};
    const parentName = String(customer.parentName || '').trim();
    const phone = String(customer.phone || '').trim();
    const email = String(customer.email || '').trim().toLowerCase();
    const studentInfo = String(customer.studentInfo || '').trim();
    const teacherSlug = String(customer.teacherSlug || customer.teacher_slug || '').trim();
    const installment = String(body.installment || '').replace(/\D/g, '');

    if (!parentName || parentName.length < 3) {
      return res.status(400).json({ error: 'Veli adı soyadı en az 3 karakter olmalıdır.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Geçerli bir e-posta adresi girin.' });
    }
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ error: 'Geçerli bir telefon numarası girin.' });
    }
    // Deneme Kulübü: öğrenci ve kargo bilgisi eksikse ödeme başlatılmaz.
    const club = denemeForm.check(customer.club, body.items, parentName);
    if (!club.ok) return res.status(400).json({ error: club.error });

    // Ucret istemciden GELMEZ: sepet yalniz ogretmen slug'ini tasir,
    // tutar panelden okunan ucretle sunucuda hesaplanir.
    const origin = getOrigin(req);
    const orderId = makeOrderId();
    couponHold.code = String(body.coupon || body.couponCode || '').trim();
    couponHold.oid = orderId;
    const priced = await resolveChargedItems(body, orderId);
    const resolved = priced.resolved;
    const paymentAmount = priced.paymentAmount;
    if (paymentAmount < 100) {
      throw new Error('Ödeme tutarı geçersiz.');
    }
    const userIp = clientIp(req);
    const callbackUrl = `${origin}/api/garanti-callback?oid=${encodeURIComponent(orderId)}`;

    const form = buildCommonPaymentForm({
      cfg,
      orderId,
      amountKurus: paymentAmount,
      email,
      userIp,
      successUrl: callbackUrl,
      errorUrl: callbackUrl,
      installmentCount: installment,
      lang: 'tr',
    });

    // Garanti e-ticaret destek için request kaydı (şifre/storeKey formda yok)
    console.log(
      '[garanti-init] REQUEST',
      JSON.stringify({
        action: form.action,
        mode: cfg.mode,
        securityLevel: cfg.securityLevel,
        provUserId: cfg.provUserId,
        terminalUserId: cfg.terminalUserId,
        terminalId: cfg.terminalId,
        merchantId: cfg.merchantId,
        passwordSource: cfg.passwordSource,
        passwordLen: String(cfg.provPassword || '').length,
        storeKeyLen: String(cfg.storeKey || '').length,
        storeKeyIs24Hex:
          String(cfg.storeKey || '').length === 24 &&
          /^[0-9a-fA-F]+$/.test(String(cfg.storeKey || '')),
        orderId,
        amountKurus: paymentAmount,
        installmentForm: form.fields.txninstallmentcount,
        hashLen: String(form.fields.secure3dhash || '').length,
        fields: form.fields,
      })
    );

    await notifyPanelLead({
      merchantOid: orderId,
      parentName,
      phone,
      email,
      studentInfo,
      teacherSlug,
      productIds: resolved.map((r) => r.product.id).join(','),
      packageTitle: resolved.map((r) => r.product.name).join(', '),
      amountKurus: paymentAmount,
      clubDetails: club.details,
    }).catch((err) => console.warn('[garanti-init] panel lead notify failed', err));

    return res.status(200).json({
      provider: 'garanti',
      orderId,
      paymentAmount,
      action: form.action,
      fields: form.fields,
      mode: cfg.mode,
      metadata: {
        parent_name: parentName,
        phone,
        student_info: studentInfo,
        teacher_slug: normalizeTeacherSlug(teacherSlug),
        product_ids: resolved.map((r) => r.product.id).join(','),
      },
    });
  } catch (err) {
    if (couponHold.code && couponHold.oid) await releaseCoupon(couponHold.oid);
    console.error('garanti-init error', err);
    return res.status(400).json({ error: err.message || 'Garanti ödeme başlatılamadı.' });
  }
};
