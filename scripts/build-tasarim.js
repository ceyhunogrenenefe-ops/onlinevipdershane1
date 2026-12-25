/**
 * Özel Ders, öğretmen profili, Kitap Atölyesi ve Premium Paketler sayfalarının stil dosyasını üretir.
 *
 * Bu sayfalarda sınıf adı eklenince ya da değişince çalıştırın:  npm run tasarim:build
 * (scripts/test-tasarim.js unutulursa hata verir.) Tailwind sürümü bilerek sabittir.
 */
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = path.join(__dirname, '..');
const SURUM = '3.4.17';

const renk = {
  navy: { DEFAULT: '#1a3fad', 2: '#0f2a7a', 3: '#0d1f5c', 4: '#071236' },
  accent: { DEFAULT: '#e8232a', 2: '#c8191f' },
  ink: '#1a1f36',
  mute: '#64748b',
  soft: '#f4f7ff',
};
const yazi = {
  display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
  sans: ['Nunito', 'system-ui', 'sans-serif'],
};
const hareket = {
  keyframes: {
    fadeUp: { '0%': { opacity: '0', transform: 'translateY(22px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
    float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
    pulseSoft: { '0%,100%': { opacity: '.55' }, '50%': { opacity: '1' } },
  },
  animation: {
    fadeUp: 'fadeUp .7s ease forwards',
    float: 'float 5s ease-in-out infinite',
    pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
  },
};
const ORTAK = ['assets/cart.js', 'assets/wa-float.js', 'assets/teacher-video.js'];

const DOSYALAR = [
  {
    css: 'assets/tasarim.css',
    sayfalar: ['ozel-ders.html', 'ozel-ders-ogretmen.html', 'kitap-atolyesi.html'],
    betikler: [...ORTAK, 'assets/premium-packages-ui.js', 'assets/premium-teachers-ui.js', 'assets/ozel-ders-hero-teachers.js', 'assets/teacher-detail-ui.js', 'api/ogretmen.js'],
    golge: { soft: '0 12px 40px rgba(26,63,173,.12)', lift: '0 20px 50px rgba(13,31,92,.18)' },
  },
  {
    css: 'assets/tasarim-paket.css',
    sayfalar: ['premium-paketler.html'],
    betikler: [...ORTAK, 'assets/premium-packages-ui.js'],
    golge: { soft: '0 10px 32px rgba(26,63,173,.10)', lift: '0 20px 50px rgba(13,31,92,.16)' },
  },
];

const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');

/** Kaynaklardaki sınıf adlarının özeti: değiştiyse stil dosyası yeniden üretilmelidir. */
function ozet(d) {
  const ad = new Set();
  for (const f of [...d.sayfalar, ...d.betikler]) {
    for (const m of oku(f).matchAll(/(?:class|className)\s*=\s*\\?(["'])(.*?)\1|classList\.\w+\(([^)]*)\)/g)) {
      (m[2] || m[3] || '').split(/[\s"',]+/).forEach((x) => x && ad.add(x));
    }
  }
  return crypto.createHash('sha1').update(JSON.stringify([SURUM, renk, yazi, hareket, d.golge, [...ad].sort()])).digest('hex').slice(0, 10);
}

function uret() {
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'tasarim-'));
  const giris = path.join(gecici, 'giris.css');
  fs.writeFileSync(giris, '@tailwind base;@tailwind components;@tailwind utilities;');
  for (const d of DOSYALAR) {
    const ayar = path.join(gecici, 'ayar.js');
    fs.writeFileSync(ayar, `module.exports=${JSON.stringify({
      content: [...d.sayfalar, ...d.betikler].map((f) => path.join(KOK, f).replace(/\\/g, '/')),
      theme: { extend: { colors: renk, fontFamily: yazi, boxShadow: d.golge, ...hareket } },
    })}`);
    const cikti = path.join(gecici, 'cikti.css');
    execFileSync(`npx --yes tailwindcss@${SURUM} -c "${ayar}" -i "${giris}" -o "${cikti}" --minify`, { shell: true, stdio: ['ignore', 'ignore', 'inherit'] });
    const css = `/* npm run tasarim:build ile üretilir; elle değiştirmeyin. ${ozet(d)} */\n${fs.readFileSync(cikti, 'utf8').trim()}\n`;
    fs.writeFileSync(path.join(KOK, d.css), css);
    const surum = crypto.createHash('sha1').update(css).digest('hex').slice(0, 8);
    for (const f of d.sayfalar) {
      fs.writeFileSync(path.join(KOK, f), oku(f).replace(new RegExp(`${d.css.replace('.', '\\.')}\\?v=\\w+`), `${d.css}?v=${surum}`));
    }
    console.log(d.css, Math.round(css.length / 1024), 'KB');
  }
  fs.rmSync(gecici, { recursive: true, force: true });
}

module.exports = { DOSYALAR, ozet };
if (require.main === module) uret();
