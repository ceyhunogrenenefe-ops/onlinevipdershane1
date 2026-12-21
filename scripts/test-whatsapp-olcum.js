/** WhatsApp tıklaması: raporun GA4 mülküne bir, Google Ads'e bir olay gitmeli. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'assets', f), 'utf8');

function load(pathname) {
  let onClick;
  let now = 100000;
  const win = { open: () => null };
  const ctx = {
    window: win,
    location: { pathname },
    document: { body: { getAttribute: () => null, textContent: '' }, addEventListener: (t, fn) => { if (t === 'click') onClick = fn; } },
    Date: class extends Date { static now() { return now; } },
  };
  // Tarayıcıda window alanları globaldir
  Object.defineProperty(ctx, 'dataLayer', { get: () => win.dataLayer });
  vm.createContext(ctx);
  vm.runInContext(read('analytics-config.js'), ctx);
  vm.runInContext(read('gtag-init.js'), ctx);
  const click = (href) => onClick({ target: { tagName: 'A', textContent: 'WhatsApp', getAttribute: (k) => (k === 'href' ? href : null) } });
  const events = () => win.dataLayer.map((x) => Array.from(x)).filter((x) => x[0] === 'event');
  return { click, events, win, tick: (ms) => { now += ms; } };
}

const WA = 'https://wa.me/905061877494?text=Merhaba';

let s = load('/programlar/yazili.html');
s.click(WA);
let e = s.events();
assert.strictEqual(e.length, 2, 'bir tıklama = iki olay (GA4 + Ads)');
assert.strictEqual(e[0][1], 'whatsapp_click');
assert.strictEqual(e[0][2].send_to, 'G-TMGC2X38VW');
assert.strictEqual(e[0][2].wa_page_path, '/programlar/yazili.html');
assert.strictEqual(e[1][1], 'conversion');
assert.ok(e[1][2].send_to.startsWith('AW-17235832134/'));
assert.ok(!s.win.dataLayer.some((x) => x.event === 'whatsapp_click'), 'ayrı dataLayer.push olmamalı');

s.click(WA);
assert.strictEqual(s.events().length, 2, 'çift tıklama tek sayılır');
s.tick(1000);
s.click(WA);
assert.strictEqual(s.events().length, 4, 'sonraki tıklama sayılır');
s.tick(1000);
s.win.open(WA);
assert.strictEqual(s.events().length, 6, 'window.open sayılır');
s.tick(1000);
s.click('https://onlinevipdershane.com/kayit.html');
assert.strictEqual(s.events().length, 6, 'diğer bağlantılar sayılmaz');

s = load('/kariyer.html');
s.click(WA);
assert.strictEqual(s.events().length, 0, 'öğretmen başvurusu sayfaları sayılmaz');

console.log('test-whatsapp-olcum: OK');
