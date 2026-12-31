"""Paylaşım kartları: sayfaların og/twitter etiketleri ve 1200x630 görselleri.

  python scripts/build-paylasim-kartlari.py            # yalnız etiketler (başlık/açıklama değişince)
  python scripts/build-paylasim-kartlari.py --gorsel   # görselleri de yeniden çizer (Chrome + playwright + pillow)

Kart görseline fiyat ve tarih yazılmaz; eskir. Görseli değişen kartta SURUM artırılır (önbellek 1 yıl).
Yazılı soruları, blog yazıları ve öğretmen profilleri kendi üreticilerinden etiket alır.
"""
import html, io, pathlib, re, sys
from PIL import Image

KOK = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://onlinevipdershane.com/'
SURUM = '20261225'
HERO = 'assets/img/hero/slide-'
GENEL = 'index'

# sayfa: (etiket, başlık, alt satır, fotoğraf, fotoğrafın yatay odağı %)
KART = {
    'index': ('Canlı online dershane', 'Evden canlı ders, küçük gruplarda gerçek takip', '2. sınıftan YKS’ye, en fazla 10 kişilik sınıflar', 'ana', 62),
    'hakkimizda': ('Hakkımızda', 'Online VIP Dershane nedir?', 'Canlı sınıflar ve haftalık birebir koçluk', 'ana', 62),
    'sss': ('Sık sorulanlar', 'Sık sorulan sorular', 'Ücret, deneme dersi, iade, koçluk ve özel ders', 'ortaokul', 55),
    'basarilarimiz': ('Başarılarımız', 'Öğrencilerimiz konuşuyor', 'Öğrenci yorumları ve başarı videoları', 'ana', 62),
    'blog': ('Blog', 'Eğitimde başarının sırları', 'LGS, YKS ve okul için rehber yazılar', 'lgs', 45),
    'iletisim': ('İletişim', 'Size nasıl yardımcı olabiliriz?', 'Programlar ve ücretsiz deneme için bize yazın', 'ana', 62),
    'kadromuz': ('Kadromuz', 'Öğretmen kadromuz', 'Branşları ve deneyimleriyle tanıyın', 'ana', 62),
    'kariyer': ('Kariyer', 'Ekibimize katılın', 'Tamamen uzaktan öğretmenlik', 'ortaokul', 55),
    'ogretmen-basvuru': ('Kariyer', 'Özel ders öğretmeni başvurusu', 'Tanıtım ve ders videonuzla başvurun', 'ortaokul', 55),
    'kayit': ('Kayıt', 'Kayıt formu', 'LGS, YKS ve okul programları', 'yazili-kampi', 30),
    'videolar': ('Videolar', 'Online VIP Dershane nasıl çalışır?', 'Tanıtım ve örnek ders videoları', 'ortaokul', 55),
    'ucretsiz-ogrenci-analizi': ('Ücretsiz', 'Ücretsiz öğrenci analizi', '3 dakikalık akademik ön değerlendirme', 'lgs', 45),
    'kitap-atolyesi': ('Atölye', 'Kitap Okuma Atölyesi', '2. sınıftan 11. sınıfa 10 seviye', 'kitap', 45),
    'ozel-ders': ('Özel ders', 'Premium online özel ders', 'Canlı birebir ders, takip ve veli raporu', 'vip-start', 25),
    'premium-paketler': ('Özel ders', 'Online özel ders paketleri', '1, 3, 5 ve 10 derslik paketler', 'vip-start', 25),
    'online-matematik-ozel-ders': ('Özel ders', 'Online matematik özel ders', 'LGS, TYT, AYT ve okul dersleri', 'erken-kayit', 60),
    'online-fizik-ozel-ders': ('Özel ders', 'Online fizik özel ders', 'TYT, AYT ve okul yazılıları', 'vip-start', 25),
    'online-kimya-ozel-ders': ('Özel ders', 'Online kimya özel ders', '9–12. sınıf, TYT ve AYT', 'vip-start', 25),
    'online-biyoloji-ozel-ders': ('Özel ders', 'Online biyoloji özel ders', 'Lise, TYT ve AYT', 'vip-start', 25),
    'online-fen-bilimleri-ozel-ders': ('Özel ders', 'Online fen bilimleri özel ders', 'Ortaokul ve LGS', 'ortaokul', 55),
    'online-turkce-ozel-ders': ('Özel ders', 'Online Türkçe özel ders', 'Paragraf, dil bilgisi, LGS ve TYT', 'ortaokul', 55),
    'online-edebiyat-ozel-ders': ('Özel ders', 'Online edebiyat özel ders', 'Lise yazılıları ve AYT', 'erken-kayit', 60),
    'online-ingilizce-ozel-ders': ('Özel ders', 'Online İngilizce özel ders', 'Okul, LGS ve YDT', 'ortaokul', 55),
    'online-sosyal-bilgiler-ozel-ders': ('Özel ders', 'Tarih, coğrafya ve sosyal özel ders', 'Ortaokul, LGS, TYT ve AYT', 'erken-kayit', 60),
    'online-dershane-mi-yuz-yuze-mi': ('Karar rehberi', 'Online dershane mi, yüz yüze mi?', 'Farkları ve kime uygun olduğu', 'ana', 62),
    'online-dershane-fiyatlari': ('Ücret rehberi', 'Online dershane fiyatları', 'Ders başına maliyet nasıl hesaplanır?', 'ortaokul', 55),
    'dershane-secerken-sorulacak-sorular': ('Karar rehberi', 'Dershane seçerken sorulacak 12 soru', 'Ders, öğretmen, takip, ücret ve iade', 'ana', 62),
    'lgs-2027-rehberi': ('LGS 2027', 'LGS 2027 rehberi', 'Takvim, konular, net hesaplama ve çalışma planı', 'lgs', 45),
    'yks-2027-rehberi': ('YKS 2027', 'YKS 2027 rehberi', 'Takvim, ağırlıklar, net ve OBP hesaplama', 'erken-kayit', 60),
    '9-sinif-online-ders': ('9. sınıf', '9. sınıf online ders ve dershane', 'Canlı dersler, koçluk, deneme ve yazılı hazırlığı', 'erken-kayit', 60),
    '5-sinif-online-ders': ('5. sınıf', '5. sınıf online ders ve dershane', 'Beş ders canlı, ödev saati ve haftalık koçluk', 'ortaokul', 55),
    '6-sinif-online-ders': ('6. sınıf', '6. sınıf online ders ve dershane', 'Canlı dersler, ödev saati ve haftalık koçluk', 'ortaokul', 55),
    '7-sinif-online-ders': ('7. sınıf', '7. sınıf online ders ve dershane', 'LGS öncesi yıl: canlı dersler, deneme ve koçluk', 'ortaokul', 55),
    '8-sinif-online-ders': ('8. sınıf', '8. sınıf online ders ve dershane', 'Altı LGS dersi canlı, cumartesi denemesi', 'lgs', 45),
    '10-sinif-online-ders': ('10. sınıf', '10. sınıf online ders ve dershane', 'Canlı dersler, deneme ve haftalık koçluk', 'erken-kayit', 60),
    '11-sinif-online-ders': ('11. sınıf', '11. sınıf online ders ve dershane', 'Okul dersleri, AYT temeli ve haftalık koçluk', 'erken-kayit', 60),
    '12-sinif-online-ders': ('12. sınıf', '12. sınıf online ders ve dershane', 'TYT ve AYT dersleri, hafta sonu denemeleri', 'vip-start', 25),
    'mezun-online-yks': ('Mezun', 'Mezunlar için online YKS dershanesi', 'Canlı TYT–AYT dersleri, deneme ve koçluk', 'vip-start', 25),
    'programlar/index': ('Programlar', 'Seviyenize uygun programı seçin', '2. sınıftan YKS’ye canlı online dersler', 'ana', 62),
    'programlar/sinif-2': ('2. sınıf', '2. sınıf canlı dönem programı', 'Matematik, robotik kodlama ve İngilizce', 'ilkokul', 20),
    'programlar/ilkokul': ('3 ve 4. sınıf', '3-4. sınıf destek programı', 'Canlı matematik, Türkçe ve İngilizce', 'ilkokul', 20),
    'programlar/ortaokul': ('5, 6 ve 7. sınıf', '5-6-7. sınıf VIP paketi', 'Canlı okul dersleri, yazılı hazırlığı ve koçluk', 'ortaokul', 55),
    'programlar/lgs': ('8. sınıf', 'LGS hazırlık programı', 'Canlı dersler, haftalık deneme ve koçluk', 'lgs', 45),
    'programlar/lise': ('9, 10 ve 11. sınıf', '9-10-11. sınıf programı', 'Canlı lise dersleri, deneme ve haftalık koçluk', 'erken-kayit', 60),
    'programlar/yks': ('12. sınıf ve mezun', 'YKS TYT-AYT hazırlık programı', 'Canlı sınıflar, haftalık deneme ve koçluk', 'vip-start', 25),
    'programlar/yks-matematik-geometri': ('YKS', 'YKS matematik ve geometri grup dersleri', 'Haftada 2 saat matematik, 2 saat geometri', 'erken-kayit', 60),
    'programlar/brans-dersleri': ('Branş dersleri', 'VIP Branş Dersleri', 'İhtiyacın olan dersi seç, ona odaklan', 'yazili-kampi', 30),
    'programlar/yazili': ('Yazılı hazırlığı', 'Yazılıya Hazırlık Kampı', '3 haftada 27 ders saati', 'yazili-kampi', 30),
    'programlar/ara-tatil-kamplari': ('Ara tatil', 'Ara Tatil Kampları', '7. sınıf, LGS, lise ve YKS', 'ana', 62),
    'programlar/paragraf-kampi': ('LGS ve YKS', 'Paragraf Kampı', '8 ders saati, 10 kişilik gruplar', 'lgs', 45),
    'programlar/lgs-matematik-kampi': ('8. sınıf LGS', 'LGS Matematik Kampı', '1. dönem konuları, 12 ders saati', 'lgs', 45),
    'programlar/start': ('VIP Start', 'VIP Start Eğitim Paketi', 'Yazılı hazırlığı, deneme, etüt ve koçluk', 'vip-start', 25),
    'programlar/kocluk': ('Koçluk', 'Yıllık Premium Eğitim Koçluğu', 'Yıl boyunca birebir takip ve rehberlik', 'erken-kayit', 60),
    'programlar/yos-koclugu': ('YÖS', 'YÖS Eğitim Koçluğu', 'Haftalık plan, birebir görüşme ve başvuru desteği', 'erken-kayit', 60),
    'programlar/kitap': ('Etüt ve okuma', 'Kitap Okuma Atölyesi ve Gece Etüdü', 'Sınıf seviyesine göre kitap listesi', 'kitap', 45),
}
# Kendi kartı olmayanlar genel kartı kullanır.
SOZLESME = ['cerez', 'gizlilik', 'iade', 'kullanici', 'satis']
# Yatay görseli hazır olan sayfalar: görsel aynı kalır, etiketler tamamlanır.
HAZIR = ['deneme-kulubu'] + sorted(f'deneme-kulubu/{p.stem}' for p in (KOK / 'deneme-kulubu').glob('*.html'))

META = r'[ \t]*<meta (?:property|name)="(?:og:|twitter:)[^>]*>[ \t]*\r?\n?'


def kart_yolu(ad):
    return f'assets/img/paylasim/{ad.replace("/", "-")}.jpg'


def oku(t, anahtar):
    m = re.search(rf'<meta (?:property|name)="{re.escape(anahtar)}" content="([^"]*)"', t)
    return m and m.group(1)


def etiketle(ad):
    p = KOK / f'{ad}.html'
    ham = p.read_bytes().decode('utf8')
    crlf, t = '\r\n' in ham, ham.replace('\r\n', '\n')
    i = t.index('</head>')
    h, govde = t[:i], t[i:]
    if ad in HAZIR:
        gorsel = oku(h, 'og:image').replace(SITE, '')
    else:
        gorsel = f'{kart_yolu(ad if ad in KART else GENEL)}?v={SURUM}'
    w, y = Image.open(KOK / gorsel.split('?')[0]).size
    kanonik = re.search(r'rel="canonical" href="([^"]+)"', h)
    satir = [
        ('property', 'og:type', 'website'), ('property', 'og:site_name', 'Online VIP Dershane'), ('property', 'og:locale', 'tr_TR'),
        ('property', 'og:url', kanonik.group(1) if kanonik else f'{SITE}{ad}.html'),
        ('property', 'og:title', oku(h, 'og:title') or re.search(r'<title>([^<]*)</title>', h).group(1).strip()),
        ('property', 'og:description', oku(h, 'og:description') or oku(h, 'description')),
        ('property', 'og:image', SITE + gorsel), ('property', 'og:image:width', w), ('property', 'og:image:height', y),
        ('name', 'twitter:card', 'summary_large_image'),
    ]
    blok = ''.join(f'<meta {a}="{k}" content="{v}">\n' for a, k, v in satir)
    ilk = re.search(META, h)
    if ilk:
        yer = ilk.start()
    else:
        m = re.search(r'<meta name="description"[^>]*>[ \t]*\n?', h)
        yer = m.end()
    h = h[:yer] + '\x00' + h[yer:]
    h = re.sub(META, '', h)
    once, sonra = h.split('\x00')
    if once and not once.endswith('\n'):
        once += '\n'
    yeni = once + blok + sonra + govde
    if yeni != t:
        p.write_bytes((yeni.replace('\n', '\r\n') if crlf else yeni).encode('utf8'))
        return True
    return False


SABLON = '''<div class="k" id="k{n}"><div class="sol"><img class="logo" src="{logo}"><span class="et">{etiket}</span>
<h1 style="font-size:{px}px">{baslik}</h1><p>{alt}</p><b>onlinevipdershane.com</b></div>
<div class="sag" style="background-image:url('{foto}');background-position:{x}% 50%"></div><i></i></div>'''
CSS = '''*{margin:0;box-sizing:border-box}.k{position:relative;width:1200px;height:630px;display:flex;background:#f4f7fd;overflow:hidden}
.sol{width:700px;padding:44px 48px 56px 64px;display:flex;flex-direction:column;align-items:flex-start}
.logo{width:176px;height:92px;object-fit:cover;margin-left:-8px}
.et{margin-top:34px;background:#e8232a;color:#fff;font:800 24px Nunito;padding:8px 22px;border-radius:99px}
h1{margin-top:22px;font-family:"Bricolage Grotesque";font-weight:800;line-height:1.08;letter-spacing:-.02em;color:#0a1a4e;text-wrap:balance}
p{margin-top:20px;font:700 29px/1.3 Nunito;color:#3f4a66;text-wrap:balance}b{margin-top:auto;font:800 25px Nunito;color:#1a3fad}
.sag{flex:1;background-size:cover}i{position:absolute;left:0;bottom:0;width:100%;height:12px;background:linear-gradient(90deg,#e8232a 350px,#1a3fad 350px)}'''


def ciz():
    from playwright.sync_api import sync_playwright
    (KOK / 'assets/img/paylasim').mkdir(exist_ok=True)
    kutu = []
    for n, (ad, (et, bas, alt, foto, x)) in enumerate(KART.items()):
        px = 72 if len(bas) <= 24 else 62 if len(bas) <= 34 else 54
        kutu.append(SABLON.format(n=n, logo=(KOK / 'assets/img/ovd-logo.png').as_uri(), etiket=html.escape(et), baslik=html.escape(bas),
                                  alt=html.escape(alt), foto=(KOK / f'{HERO}{foto}.jpg').as_uri(), x=x, px=px))
    gecici = KOK / 'assets/img/paylasim/_gecici.html'
    gecici.write_text('<meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800'
                      f'&family=Nunito:wght@700;800&display=block"><style>{CSS}</style>' + ''.join(kutu), encoding='utf8')
    try:
        with sync_playwright() as pw:
            tar = pw.chromium.launch(channel='chrome')
            s = tar.new_page(viewport={'width': 1200, 'height': 630})
            s.goto(gecici.as_uri(), wait_until='networkidle')
            assert s.evaluate('document.fonts.ready.then(()=>document.fonts.check("800 60px \\"Bricolage Grotesque\\"")&&[...document.fonts].some(f=>f.status=="loaded"))'), 'yazı tipi yüklenmedi'
            tasan = s.evaluate('[...document.querySelectorAll(".sol")].filter(e=>e.scrollHeight>e.clientHeight||e.scrollWidth>e.clientWidth).map(e=>e.innerText)')
            assert not tasan, tasan
            for n, ad in enumerate(KART):
                im = Image.open(io.BytesIO(s.locator(f'#k{n}').screenshot())).convert('RGB')
                im.save(KOK / kart_yolu(ad), quality=84, optimize=True, progressive=True)
            tar.close()
    finally:
        gecici.unlink()


if __name__ == '__main__':
    if '--gorsel' in sys.argv:
        ciz()
    degisen = [ad for ad in [*KART, *SOZLESME, *HAZIR] if etiketle(ad)]
    print(len(degisen), 'sayfanın etiketi yenilendi')
