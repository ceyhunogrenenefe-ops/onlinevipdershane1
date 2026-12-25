/** Ölçüm kodları: reklam ziyaretinde beklemeden, diğerlerinde ilk dokunuşta ya da en geç 6 sn'de, yalnız bir kez yüklenmeli. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'assets', f), 'utf8');

function ac(pathname, search = '', readyState = 'interactive') {
  const kodlar = [];
  const dinle = {};
  const zaman = [];
  const bosta = [];
  const ekle = (s) => kodlar.push(s.src);
  const win = {
    addEventListener: (t, fn) => { (dinle[t] = dinle[t] || []).push(fn); },
    removeEventListener: (t, fn) => { dinle[t] = (dinle[t] || []).filter((x) => x !== fn); },
    requestIdleCallback: (fn) => bosta.push(fn),
  };
  win.window = win;
  Object.assign(win, {
    location: { pathname, search },
    document: { readyState, createElement: () => ({}), head: { appendChild: ekle }, getElementsByTagName: () => [{ parentNode: { insertBefore: ekle } }] },
    setTimeout: (fn, ms) => zaman.push([fn, ms]),
  });
  vm.createContext(win);
  vm.runInContext(read('analytics-config.js'), win);
  vm.runInContext(read('perf-analytics.js'), win);
  return { kodlar, zaman, bosta, win, olay: (t) => (dinle[t] || []).slice().forEach((f) => f({ type: t })) };
}

const HEPSI = ['googletagmanager.com/gtm.js', 'clarity.ms', 'connect.facebook.net', 'analytics.tiktok.com'];
const tam = (s, ad) => {
  assert.strictEqual(s.kodlar.length, 4, `${ad}: her kod bir kez yüklenmeli`);
  for (const k of HEPSI) assert.ok(s.kodlar.some((x) => x.includes(k)), `${ad}: ${k} yok`);
  assert.deepStrictEqual(Array.from(s.win.fbq.queue, (x) => x[1]), ['2470509843418190', 'PageView'], `${ad}: Meta sayfa görüntüleme bir kez`);
};

for (const q of ['?gclid=a', '?x=1&fbclid=b', '?utm_source=google', '?ttclid=c', '?gbraid=d']) {
  const s = ac('/', q);
  assert.strictEqual(s.bosta.length, 1, `${q}: reklam ziyareti beklememeli`);
  s.bosta[0]();
  tam(s, q);
}
for (const p of ['/kayit-tamamlandi.html', '/odeme-tamamlandi.html', '/odeme.html']) assert.strictEqual(ac(p).bosta.length, 1, `${p}: beklememeli`);

for (const t of ['pointerdown', 'touchstart', 'scroll', 'keydown', 'mousemove']) {
  const s = ac('/');
  assert.strictEqual(s.kodlar.length + s.bosta.length, 0, 'normal ziyaret açılışta yüklememeli');
  s.olay(t);
  tam(s, t);
  s.olay('scroll');
  s.olay('load');
  s.zaman.forEach(([fn]) => fn());
  tam(s, `${t} sonrası`);
}
const s = ac('/');
s.olay('load');
assert.strictEqual(s.zaman[0][1], 6000);
s.zaman[0][0]();
tam(s, 'süre dolunca');
assert.strictEqual(ac('/', '', 'complete').zaman.length, 1, 'geç çalışırsa da süre başlamalı');
console.log('test-olcum-yukleme: OK');
