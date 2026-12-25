"""Site simgesini logodaki kepli "vip" yazısından üretir.

Çalıştır: python scripts/build-favicon.py
Çıktı: favicon.ico (16/32/48), favicon-96.png, apple-touch-icon.png (180)
"""
from pathlib import Path

from PIL import Image, ImageDraw

KOK = Path(__file__).resolve().parents[1]
S = 1024
MAVI = (30, 72, 143, 255)


def vip():
    logo = Image.open(KOK / 'assets/img/ovd-logo.orig.png').convert('RGBA')
    c = logo.crop((675, 288, 995, 524))
    c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
    # Mavi harfler beyaza döner, kırmızı kep kalır.
    c.putdata([(255, 255, 255, a) if b > r else (r, g, b, a) for r, g, b, a in c.getdata()])
    w = int(S * .86)
    return c.resize((w, round(c.height * w / c.width)), Image.LANCZOS)


def simge(kose):
    g = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(g).rounded_rectangle((0, 0, S - 1, S - 1), int(S * kose), fill=MAVI)
    v = vip()
    g.alpha_composite(v, ((S - v.width) // 2, (S - v.height) // 2))
    return g


yuvarlak = simge(.2)
boy = lambda im, n: im.resize((n, n), Image.LANCZOS)
boy(yuvarlak, 48).save(KOK / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)],
                       append_images=[boy(yuvarlak, 16), boy(yuvarlak, 32)])
boy(yuvarlak, 96).save(KOK / 'favicon-96.png', optimize=True)
# iPhone köşeleri kendisi yuvarlar; saydam köşe siyah görünür.
boy(simge(0), 180).convert('RGB').save(KOK / 'apple-touch-icon.png', optimize=True)
