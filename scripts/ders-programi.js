/**
 * Program sayfalarındaki örnek haftalık ders programları.
 * Kaynak: ders ve koçluk sistemi, Aralık 2026'da işlenen dersler. Saat değişince aşağıyı düzeltip
 * `npm run seo:build` ve `npm run sinif:build` çalıştırın; tablolar <!--ders-programi--> işaretlerinin arasına yeniden yazılır.
 */
const fs = require('fs');
const path = require('path');

const P = {
  4: { ad: '4. sınıf', gun: [
    ['Pazartesi', '19.00–20.30 Matematik'], ['Çarşamba', '19.00–20.30 İngilizce'],
    ['Perşembe', '19.00–20.30 Sınıf dersi'], ['Cumartesi', 'Sabah deneme sınavı'],
    ['Hafta içi', '17.00–17.40 Ödev ve kitap okuma']] },
  5: { ad: '5. sınıf', gun: [
    ['Pazartesi', '17.50–18.30 Rehberlik', '19.00–20.30 Türkçe'], ['Çarşamba', '19.00–20.30 Fen Bilimleri'],
    ['Perşembe', '19.00–19.40 Sosyal Bilgiler'], ['Cuma', '19.00–20.30 Matematik'],
    ['Cumartesi', 'Sabah deneme sınavı', '18.00–19.30 İngilizce'],
    ['Hafta içi', '17.00–18.30 Ödev, etüt ve kitap okuma']] },
  6: { ad: '6. sınıf', gun: [
    ['Pazartesi', '17.50–18.30 Rehberlik', '19.00–19.40 Sosyal Bilgiler'], ['Çarşamba', '19.00–20.30 Türkçe'],
    ['Perşembe', '19.00–20.30 Fen Bilimleri'],
    ['Cumartesi', 'Sabah deneme sınavı', '16.00–17.30 İngilizce', '18.00–19.30 Matematik'],
    ['Hafta içi', '17.00–18.30 Ödev, etüt ve kitap okuma']] },
  7: { ad: '7. sınıf', gun: [
    ['Pazartesi', '19.00–19.40 Rehberlik'], ['Salı', '19.00–20.30 Fen Bilimleri', '20.40–21.20 Sosyal Bilgiler'],
    ['Perşembe', '19.00–20.30 Matematik'],
    ['Cumartesi', '10.00–12.00 Deneme sınavı', '16.00–17.30 İngilizce', '18.00–19.30 Türkçe'],
    ['Hafta içi', '17.00–18.30 Etüt']] },
  8: { ad: '8. sınıf · LGS', gun: [
    ['Pazartesi', '19.00–19.40 Rehberlik', '19.50–21.20 İngilizce'],
    ['Perşembe', '19.00–19.40 Matematik', '19.50–20.30 Din Kültürü', '20.40–21.20 İnkılap Tarihi'],
    ['Cuma', '19.50–21.20 Türkçe'],
    ['Cumartesi', '10.00–12.50 LGS denemesi', '16.00–17.30 Fen Bilimleri', '18.00–19.30 Matematik'],
    ['Pazar', '10.00–12.50 Deneme tekrarı'], ['Hafta içi', '17.00–18.30 Etüt']] },
  9: { ad: '9. sınıf', gun: [
    ['Salı', '18.40–20.10 Matematik'], ['Çarşamba', '18.40–19.20 Edebiyat', '19.30–21.10 Fizik'],
    ['Perşembe', '18.40–20.10 Biyoloji'], ['Cuma', '18.40–20.10 Kimya'], ['Cumartesi', '10.00–12.45 Deneme sınavı'],
    ['Pzt, Sal, Cum', '20.30–22.00 Etüt']] },
  10: { ad: '10. sınıf', gun: [
    ['Pazartesi', '20.30–22.00 Biyoloji'], ['Çarşamba', '20.30–22.00 Matematik'], ['Cuma', '20.30–22.00 Fizik'],
    ['Cumartesi', '10.00–12.45 Deneme sınavı', '19.30–21.10 Kimya', '21.20–22.00 Edebiyat'],
    ['Ayrıca', 'Hafta içi akşam etütleri']] },
  11: { ad: '11. sınıf', gun: [
    ['Çarşamba', '18.40–20.10 Matematik', '20.30–21.10 Edebiyat'],
    ['Perşembe', '18.40–20.10 Fizik', '20.30–21.10 Edebiyat'],
    ['Cumartesi', '10.00–12.45 Deneme sınavı', '17.50–19.20 Kimya', '19.40–21.10 Biyoloji'],
    ['Pzt, Sal, Cum', '20.30–22.00 Etüt']] },
  yks: { ad: 'YKS · Sayısal grup', gun: [
    ['Pazartesi', '17.50–18.30 TYT Biyoloji', '18.40–20.10 AYT Fizik'],
    ['Salı', '17.50–18.30 AYT Kimya', '18.40–20.10 TYT Matematik'],
    ['Çarşamba', '17.50–18.30 Türkçe', '18.40–20.10 AYT Matematik'],
    ['Perşembe', '17.50–18.30 TYT Biyoloji', '18.40–20.10 Geometri'],
    ['Cuma', '17.50–18.30 Türkçe', '18.40–20.10 TYT Kimya'],
    ['Cumartesi', '10.00–12.45 Deneme', '13.30–14.10 Deneme analizi', '15.30–17.00 TYT Fizik', '17.10–17.50 AYT Biyoloji'],
    ['Pazar', '10.00–12.45 Deneme', '13.30–14.10 Deneme analizi'],
    ['Hafta içi', '20.30–22.00 Etüt']] },
};
const PAGES = {
  'programlar/ilkokul.html': [4], 'programlar/ortaokul.html': [5, 6, 7], 'programlar/lgs.html': [8],
  'programlar/lise.html': [9, 10, 11], 'programlar/yks.html': ['yks'], '9-sinif-online-ders.html': [9],
};

const table = (p) => `<table class="dp-tablo"><tbody>${p.gun
  .map(([g, ...d]) => `<tr><th scope="row">${g}</th><td>${d.map((x) => `<span>${x}</span>`).join('')}</td></tr>`).join('')}</tbody></table>`;
const CSS = '<style>.dp-tablo{width:100%;border-collapse:collapse;font-size:15px;line-height:1.55;}.dp-tablo th{width:112px;text-align:left;vertical-align:top;padding:10px 8px 10px 0;font-size:15px;font-weight:800;color:#1a1f36;border-bottom:1px solid #e5e5e7;}.dp-tablo td{padding:10px 0;border-bottom:1px solid #e5e5e7;color:#3a4a6b;}.dp-tablo td span{display:block;}.dp-sinif{border-bottom:1px solid #e5e5e7;}.dp-sinif summary{cursor:pointer;padding:14px 0;min-height:48px;font-size:16px;font-weight:800;color:#1a3fad;}.dp-not{font-size:14px;line-height:1.6;color:#5b6478;margin:0 0 12px;}</style>';

function html(keys) {
  const one = keys.length === 1;
  const body = one ? table(P[keys[0]]) : keys.map((k, i) => `<details class="dp-sinif"${i ? '' : ' open'}><summary>${P[k].ad}</summary>${table(P[k])}</details>`).join('\n');
  return `${CSS}
<h2>Haftalık ders programı</h2>
<p class="dp-not">${one ? `${P[keys[0]].ad} için örnek program. ` : ''}Aralık 2026’da bir grubumuzun derslerinden alınmıştır; gün ve saatler gruba göre değişir.</p>
${body}`;
}

function yaz() {
  for (const [file, keys] of Object.entries(PAGES)) {
    const f = path.join(__dirname, '..', file);
    const s = fs.readFileSync(f, 'utf8');
    const re = /<!--ders-programi-->[\s\S]*?<!--\/ders-programi-->/;
    if (!re.test(s)) throw new Error(`${file}: ders-programi işareti yok`);
    const t = s.replace(re, () => `<!--ders-programi-->${html(keys)}<!--/ders-programi-->`);
    if (t !== s) fs.writeFileSync(f, t);
  }
}

module.exports = { P, html, yaz };

if (require.main === module) yaz();
