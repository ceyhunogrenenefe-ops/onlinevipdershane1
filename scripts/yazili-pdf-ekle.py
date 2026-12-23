"""Yazili Sorulari bolumune PDF ekler ya da var olani yeniler.

  python scripts/yazili-pdf-ekle.py <donem> <sinif> <ders> <cevap-adresi> <sorular.pdf> <soru sayisi> "konu 1; konu 2; ..." [--yildiz "not"]
  python scripts/yazili-pdf-ekle.py --ozet <donem> <sinif> <ders> <konu-ozeti.pdf> <pratik soru sayisi>   # set eklendikten sonra
  python scripts/yazili-pdf-ekle.py --yuz <donem> <sinif> <ders> <cevap-adresi> <100-soruda-sorular.pdf>        # set eklendikten sonra
  python scripts/yazili-pdf-ekle.py --video <donem> <sinif> <ders> <youtube-baglantisi> "1=0:00; 5=3:20; 9=7:45"   # soru=baslangic; "sil" videoyu kaldirir
  python scripts/yazili-pdf-ekle.py --paylasim <donem>      # WhatsApp/Instagram paylasim gorselini uretir

Ornek donem: 2026-2027-1-donem-2-yazili (once yazili-sorulari/veri.json icinde tanimli olmali)
Sonra: npm run yazili:build && npm run seo:build && npm test
"""
import io, json, re, shutil, sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont, ImageFilter

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / 'yazili-sorulari' / 'veri.json'
TR = str.maketrans('çğıöşüâîÇĞİÖŞÜ', 'cgiosuaiCGIOSU')


def ad(s):
    return s.translate(TR).lower().replace(' ', '-')


def donem_bul(veri, kimlik):
    for d in veri['donemler']:
        if d['id'] == kimlik:
            return d
    sys.exit(f'{kimlik} veri.json icinde yok; once donemi ekleyin')


def sayfa(doc, no, en):
    s = doc[no]
    p = s.get_pixmap(matrix=pymupdf.Matrix(en / s.rect.width, en / s.rect.width))
    return Image.open(io.BytesIO(p.tobytes('png'))).convert('RGB')


def ekle(kimlik, sinif, ders, cevap, pdf, soru, konular, yildiz=None):
    veri = json.loads(VERI.read_text(encoding='utf-8'))
    d = donem_bul(veri, kimlik)
    kok = KOK / 'assets' / 'yazili-sorulari' / kimlik
    kok.mkdir(parents=True, exist_ok=True)
    temel = f'{sinif}-sinif-{ad(ders)}-{d["donem"]}-donem-{d["yazili"]}-yazili-sorulari'
    shutil.copyfile(pdf, kok / f'{temel}.pdf')
    doc = pymupdf.open(pdf)
    sayfa(doc, 1, 480).save(kok / f'{temel}.webp', quality=82, method=6)
    kayit = {'sinif': int(sinif), 'ders': ders, 'cevap': cevap, 'dosya': temel, 'soru': int(soru),
             'sayfa': len(doc), 'konular': [k.strip() for k in konular.split(';') if k.strip()]}
    if yildiz:
        kayit['not'] = yildiz
    eski = next((s for s in d['setler'] if (s['sinif'], s['ders']) == (int(sinif), ders)), {})
    for alan in ('ozet', 'yuz', 'video'):
        if alan in eski:
            kayit[alan] = eski[alan]
    d['setler'] = [s for s in d['setler'] if (s['sinif'], s['ders']) != (int(sinif), ders)] + [kayit]
    VERI.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f'{sinif}. sinif {ders}: {len(doc)} sayfa, {soru} soru')


def ozet_ekle(kimlik, sinif, ders, pdf, pratik):
    veri = json.loads(VERI.read_text(encoding='utf-8'))
    d = donem_bul(veri, kimlik)
    kayit = next((s for s in d['setler'] if (s['sinif'], s['ders']) == (int(sinif), ders)), None)
    if not kayit:
        sys.exit(f'{sinif}. sinif {ders} seti yok; once sorulari ekleyin')
    temel = f'{sinif}-sinif-{ad(ders)}-{d["donem"]}-donem-{d["yazili"]}-yazili-konu-ozeti'
    shutil.copyfile(pdf, KOK / 'assets' / 'yazili-sorulari' / kimlik / f'{temel}.pdf')
    kayit['ozet'] = {'dosya': temel, 'sayfa': len(pymupdf.open(pdf)), 'pratik': int(pratik)}
    VERI.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f'{sinif}. sinif {ders} ozeti: {kayit["ozet"]["sayfa"]} sayfa, {pratik} pratik soru')


def yuz_ekle(kimlik, sinif, ders, cevap, pdf):
    veri = json.loads(VERI.read_text(encoding='utf-8'))
    d = donem_bul(veri, kimlik)
    kayit = next((s for s in d['setler'] if (s['sinif'], s['ders']) == (int(sinif), ders)), None)
    if not kayit:
        sys.exit(f'{sinif}. sinif {ders} seti yok; once sorulari ekleyin')
    if not (KOK / 'cevap' / cevap / 'index.html').exists():
        sys.exit(f'cevap/{cevap} sayfasi yok')
    temel = f'{sinif}-sinif-{ad(ders)}-{d["donem"]}-donem-{d["yazili"]}-yazili-100-soruda'
    shutil.copyfile(pdf, KOK / 'assets' / 'yazili-sorulari' / kimlik / f'{temel}.pdf')
    kayit['yuz'] = {'dosya': temel, 'cevap': cevap}
    VERI.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f'{sinif}. sinif {ders}: 100 soruda eklendi')


def video_ekle(kimlik, sinif, ders, baglanti, sureler):
    veri = json.loads(VERI.read_text(encoding='utf-8'))
    d = donem_bul(veri, kimlik)
    kayit = next((s for s in d['setler'] if (s['sinif'], s['ders']) == (int(sinif), ders)), None)
    if not kayit:
        sys.exit(f'{sinif}. sinif {ders} seti yok; once sorulari ekleyin')
    if sureler == 'sil':
        kayit.pop('video', None)
    else:
        m = re.search(r'(?:youtu\.be/|[?&]v=|/(?:shorts|embed|live)/)([\w-]{11})(?![\w-])', baglanti)
        if not m:
            sys.exit('YouTube baglantisi anlasilamadi')
        sure = {}
        for parca in filter(None, (p.strip() for p in sureler.split(';'))):
            x = re.fullmatch(r'(\d+)\s*=\s*((?:\d+:)?\d+:[0-5]\d)', parca)
            if not x or x[1] in sure:
                sys.exit(f'sure hatali: {parca} (ornek: 5=3:20)')
            sn = 0
            for b in x[2].split(':'):
                sn = sn * 60 + int(b)
            sure[x[1]] = sn
        html = (KOK / 'cevap' / kayit['cevap'] / 'index.html').read_text(encoding='utf-8')
        yok = [n for n in sure if f'id="s{n}"' not in html]
        if yok or not sure:
            sys.exit(f'cevap sayfasinda olmayan soru: {", ".join(yok)}')
        kayit['video'] = {'youtube': m[1], 'sureler': sure}
    VERI.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f'{sinif}. sinif {ders} video: {kayit.get("video", "yok")}')


def paylasim(kimlik):
    d = donem_bul(json.loads(VERI.read_text(encoding='utf-8')), kimlik)
    kok = KOK / 'assets' / 'yazili-sorulari' / kimlik
    g = Image.new('RGB', (1200, 630), '#EEF3FB')
    yazi = lambda b, kalin=True: ImageFont.truetype('segoeuib.ttf' if kalin else 'segoeui.ttf', b)
    setler = d['setler']
    secim = [setler[i * (len(setler) - 1) // 2] for i in range(3)] if len(setler) > 2 else setler
    for s, (x, y, a) in zip(secim, [(610, 150, 7), (730, 95, 0), (860, 130, -7)]):
        k = Image.open(kok / f'{s["dosya"]}.webp').convert('RGBA').resize((330, 467))
        cerceve = Image.new('RGBA', (334, 471), '#C9D5EA')
        cerceve.paste(k, (2, 2))
        k = cerceve.rotate(a, expand=True, resample=Image.BICUBIC)
        golge = Image.new('RGBA', g.size, (0, 0, 0, 0))
        golge.paste((20, 40, 90, 70), (x + 6, y + 12), k.getchannel('A'))
        g.paste(Image.new('RGB', g.size, '#1B2536'), (0, 0), golge.filter(ImageFilter.GaussianBlur(12)).getchannel('A'))
        g.paste(k, (x, y), k)
    c = ImageDraw.Draw(g)
    logo = Image.open(KOK / 'assets/img/ovd-logo.png').convert('RGBA')
    logo.thumbnail((250, 110))
    g.paste(logo, (60, 56), logo)
    c.text((60, 205), f'{d["donem"]}. Dönem {d["yazili"]}. Yazılı', font=yazi(58), fill='#1F478F')
    c.text((60, 275), 'Soruları', font=yazi(58), fill='#1F478F')
    c.rectangle((60, 362, 180, 368), fill='#E8322F')
    c.text((60, 392), 'Konu özeti ve cevap anahtarı', font=yazi(34), fill='#1B2536')
    c.text((60, 440), 'Ücretsiz indir', font=yazi(34), fill='#1B2536')
    c.text((60, 548), 'onlinevipdershane.com/yazili-sorulari', font=yazi(24, False), fill='#1F478F')
    g.save(kok / 'paylasim.jpg', quality=88)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == '--paylasim':
        paylasim(a[1])
    elif len(a) == 6 and a[0] == '--ozet':
        ozet_ekle(*a[1:])
    elif len(a) == 6 and a[0] == '--video':
        video_ekle(*a[1:])
    elif len(a) == 6 and a[0] == '--yuz':
        yuz_ekle(*a[1:])
    elif len(a) == 7 or (len(a) == 9 and a[7] == '--yildiz'):
        ekle(*a[:7], *(a[8:]))
    else:
        sys.exit(__doc__)
