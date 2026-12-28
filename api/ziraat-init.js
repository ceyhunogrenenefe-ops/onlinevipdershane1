const { postPanelWebhook } = require('./_lib/panel-webhook');
const { resolveChargedItems, releaseCoupon } = require('./_lib/checkout-amount');
const denemeForm = require('../assets/deneme-kayit-formu.js');
const {
  ziraatConfig,
  buildHostingPaymentForm,
  makeOrderId,
} = require('./_lib/ziraat');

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
      payment_provider: 'ziraat',
    }, { tag: 'ziraat-init' });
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

  const cfg = ziraatConfig();
  if (!cfg) {
    return res.status(500).json({
      error:
        'Ziraat Sanal POS yapılandırılmamış. Vercel ortam değişkenlerine ZIRAAT_CLIENT_ID ve ZIRAAT_STORE_KEY ekleyin.',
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
    const successUrl = `${origin}/api/ziraat-callback?result=ok`;
    const errorUrl = `${origin}/api/ziraat-callback?result=fail`;

    const form = buildHostingPaymentForm({
      cfg,
      orderId,
      amountKurus: paymentAmount,
      email,
      billToName: parentName,
      successUrl,
      errorUrl,
      installmentCount: installment,
      lang: 'tr',
    });

    console.log(
      '[ziraat-init] REQUEST',
      JSON.stringify({
        action: form.action,
        mode: cfg.mode,
        storeType: cfg.storeType,
        clientId: cfg.clientId,
        storeKeyLen: String(cfg.storeKey || '').length,
        orderId,
        amountKurus: paymentAmount,
        amountTl: form.fields.amount,
        hashLen: String(form.fields.HASH || '').length,
        fieldKeys: Object.keys(form.fields),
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
    }).catch((err) => console.warn('[ziraat-init] panel lead notify failed', err));

    return res.status(200).json({
      provider: 'ziraat',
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
    console.error('ziraat-init error', err);
    return res.status(400).json({ error: err.message || 'Ziraat ödeme başlatılamadı.' });
  }
};
