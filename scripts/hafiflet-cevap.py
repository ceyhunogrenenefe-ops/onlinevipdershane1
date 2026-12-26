"""Cevap sayfalarının içine gömülü görselleri ayrı dosyaya çıkarır.

Kullanım: python scripts/hafiflet-cevap.py
Görsel yeniden sıkıştırılmaz, aynı baytlar yazılır. Dosya adında içerik özeti
vardır; /assets altındaki webp dosyaları bir yıl önbellekte kaldığı için görsel
değişince ad da değişir. Gömülü görsel yoksa sayfaya dokunmaz.
"""
import base64
import glob
import hashlib
import os
import re

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
GOMULU = re.compile(r'<img src="data:image/webp;base64,([A-Za-z0-9+/=]+)"')

for sayfa in sorted(glob.glob(os.path.join(KOK, "cevap", "*", "index.html"))):
    with open(sayfa, encoding="utf-8", newline="") as f:
        s = f.read()
    if "data:image/" not in s:
        continue
    ad = os.path.basename(os.path.dirname(sayfa))
    sira = [0]

    def yaz(m):
        veri = base64.b64decode(m.group(1), validate=True)
        if veri[:4] != b"RIFF" or veri[8:12] != b"WEBP":
            raise SystemExit(f"{ad}: gömülü dosya WebP değil")
        oz = hashlib.sha256(veri).hexdigest()[:8]
        # İlk görsel başlıktaki logo; 18 sayfada aynı dosya
        yol = f"assets/cevap/logo-{oz}.webp" if sira[0] == 0 else f"assets/cevap/{ad}/g/s{sira[0]}-{oz}.webp"
        sira[0] += 1
        tam = os.path.join(KOK, yol)
        os.makedirs(os.path.dirname(tam), exist_ok=True)
        with open(tam, "wb") as g:
            g.write(veri)
        return f'<img src="/{yol}"'

    y = GOMULU.sub(yaz, s)
    if "data:image/" in y:
        raise SystemExit(f"{ad}: tanınmayan gömülü görsel kaldı")
    with open(sayfa, "w", encoding="utf-8", newline="") as f:
        f.write(y)
    print(f"{ad}: {len(s) // 1024} KB -> {len(y.encode()) // 1024} KB, {sira[0]} görsel")
