"""Sayfalardaki küçük boy WebP görsellerini asıl jpg/png dosyasından üretir.

Sayfada `lgs-480.webp` yazıyorsa, aynı klasördeki lgs.jpg ya da lgs.png dosyasından 480 piksel
genişliğinde üretilir. Asıl dosyalar paylaşım kartları ve yapısal veri için yerinde kalır.

  python scripts/build-webp.py          yalnız eksikleri üretir
  python scripts/build-webp.py --hepsi  hepsini yeniden üretir (görsel değişince adresteki ?v= de artırılmalı)
"""
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

KOK = Path(__file__).resolve().parent.parent
AD = re.compile(r'assets/img/[\w./-]+?-\d+\.webp')
KADRO = 'assets/img/kadro/thumbs'


def istenenler():
    dosyalar = subprocess.run(['git', 'ls-files', '*.html', 'assets/*.js'], cwd=KOK, capture_output=True, text=True, encoding='utf8').stdout.split()
    ad = set()
    for f in dosyalar:
        ad |= set(AD.findall((KOK / f).read_text(encoding='utf8')))
    # assets/kadro.js küçük öğretmen fotoğrafının adresini dosya adından kurar
    ad |= {f'{KADRO}/{p.stem}-240.webp' for p in (KOK / KADRO).glob('*.jpg')}
    return sorted(ad)


def uret(ad):
    hedef = KOK / ad
    if hedef.exists() and '--hepsi' not in sys.argv:
        return 0
    kok, en = re.fullmatch(r'(.+)-(\d+)\.webp', ad).groups()
    asil = next((KOK / f'{kok}{u}' for u in ('.jpg', '.png') if (KOK / f'{kok}{u}').exists()), None)
    if not asil:
        sys.exit(f'Asıl görsel yok: {ad}')
    with Image.open(asil) as im:
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        en = int(en)
        if en > im.width:
            sys.exit(f'{ad}: asıl görsel yalnız {im.width} piksel')
        if en < im.width:
            im = im.resize((en, round(im.height * en / im.width)), Image.LANCZOS)
        im.save(hedef, 'WEBP', quality=82, method=6)
    return 1


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as x:
        print('üretilen:', sum(x.map(uret, istenenler())))
