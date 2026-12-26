/**
 * Öğretmenin panele yazdığı uzun metni siteye uygun hâle getirir.
 * Başvuru formu bu metnin sonuna "--- Başvuru ekleri ---" başlığıyla video ve sosyal medya bağlantılarını
 * ekliyor; bağlantı, e-posta, telefon ve kullanıcı adı ziyaretçiye gösterilmez.
 */
const TEL = /(?:\+?90[\s().-]*)?0?[\s(]*5\d{2}[\s().-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}(?!\d)/g;

module.exports = function ogretmenMetni(s) {
  return String(s == null ? '' : s)
    .replace(/\r\n?/g, '\n')
    .split(/^\s*-{2,}\s*Başvuru ekleri\b/im)[0]
    .replace(/<[^>]+>/g, ' ')
    .replace(/(?:https?:\/\/|www\.)\S+/gi, '')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '')
    .replace(/(^|\s)@[\w.]+/g, '$1')
    .replace(TEL, '')
    // Yapay zekâ çıktısından kalan markdown işaretleri
    .replace(/\*\*/g, '')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/** Başvuru formundaki "10 yıl ve üzeri" seçeneği panele 10 diye yazılıyor; gerçek süre daha uzun olabilir. */
module.exports.deneyim = (t) => {
  const yil = Number(t.experience_years) || 0;
  if (!yil) return '';
  return yil === 10 && /^\s*10 yıl ve üzeri\s*$/i.test(t.institutions_worked || '') ? '10 yıl ve üzeri' : `${yil} yıl`;
};
