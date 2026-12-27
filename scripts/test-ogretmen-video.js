/** Ziyaretçiye kapalı Drive videosunda Google'ın izin sayfası değil öğretmenin fotoğrafı görünmeli. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const oku = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

async function dene(durum) {
  const siniflar = new Set(['has-video', 'is-playing', 'is-muted']);
  const rozet = { silindi: false, remove() { this.silindi = true; } };
  const box = {
    data: 'x', classList: { remove: (...a) => a.forEach((x) => siniflar.delete(x)), contains: (x) => siniflar.has(x) },
    querySelector: () => null, querySelectorAll: () => [rozet], removeAttribute() { this.data = null; },
  };
  let hata;
  const video = { setAttribute() {}, addEventListener(ad, fn) { if (ad === 'error') hata = fn; }, play: () => Promise.resolve() };
  const layer = { parentNode: box, style: {}, innerHTML: '', querySelector: (s) => (s === 'video' ? video : null) };
  const istekler = [];
  const window = {};
  vm.runInContext(oku('assets/teacher-video.js'), vm.createContext({
    window, URL, setTimeout, clearTimeout, encodeURIComponent,
    fetch: (u, o) => { istekler.push(o.method); return durum === 'hata' ? Promise.reject(new Error('ağ')) : Promise.resolve({ status: durum }); },
  }));
  window.OVD_TEACHER_VIDEO.injectHoverMedia(layer, 'https://drive.google.com/file/d/abcdefghijkl/view', true);
  assert.ok(layer.innerHTML.includes('/api/teacher-media?drive=abcdefghijkl') && !istekler.length, 'açık videoda ek istek olmamalı');
  hata();
  await new Promise((r) => setTimeout(r, 5));
  return { layer, box, rozet, siniflar };
}

(async () => {
  for (const durum of [403, 404]) {
    const k = await dene(durum);
    assert.ok(!k.layer.innerHTML && !k.siniflar.has('has-video') && !k.siniflar.has('is-playing') && k.rozet.silindi && k.box.data === null, `${durum}: kart fotoğrafa dönmeli`);
  }
  for (const durum of [206, 502, 'hata']) {
    const a = await dene(durum);
    assert.ok(a.layer.innerHTML.includes('/preview') && a.siniflar.has('has-video'), `${durum}: Drive oynatıcısı denenmeli`);
  }
  const profil = oku('assets/teacher-detail-ui.js');
  assert.ok(!/<iframe src="https:\/\/drive\.google/.test(profil) && /bindDriveVideos\(\);/.test(profil), 'profilde Drive videosu denetlenmeden yüklenmemeli');
  console.log('öğretmen videosu: tamam');
})();
