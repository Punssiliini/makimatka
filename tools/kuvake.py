"""Piirtää pelin kotivalikkokuvakkeen pikselitaiteena (32×32, suurennetaan ilman pehmennystä).

python tools/kuvake.py  → kuvake/kuvake-180.png, -192.png, -512.png
Muokkaa kuvaa muuttamalla alla olevaa ruudukkoa tai värejä.
"""
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'kuvake'
N = 32
img = Image.new('RGB', (N, N))
px = img.load()

def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

# taivas: yö ylhäällä, kirkkaampi horisontissa (porrastettu, ei liukuväriä)
top, bot = (11, 35, 66), (58, 104, 160)
for y in range(N):
    c = mix(top, bot, round(y / (N - 1) * 5) / 5)
    for x in range(N):
        px[x, y] = c

# tähtiä
for x, y in [(4, 3), (11, 6), (27, 4), (20, 2), (2, 10), (15, 3)]:
    px[x, y] = (200, 220, 245)
# kuu
for y in range(3, 9):
    for x in range(22, 28):
        if (x - 24.6) ** 2 + (y - 5.6) ** 2 < 7.5:
            px[x, y] = (255, 214, 110)

# kaukovuoret
for x in range(N):
    h = 20 + round(3 * abs(((x * 7) % 13) - 6) / 6)
    for y in range(h, N):
        px[x, y] = (40, 72, 112)

# alastulorinne (lumi) vasemmalta ylhäältä oikealle alas
snow, shade = (240, 246, 252), (170, 200, 230)
for x in range(N):
    g = round(22 + (x / N) ** 1.4 * 9)
    for y in range(g, N):
        px[x, y] = snow if y > g else shade
# hyppyrin nokka vasemmalla: ohut laskeva rata ja tolpat
for x in range(0, 7):
    y0 = 15 + round(x * 0.5)
    px[x, y0] = (230, 236, 244)
    px[x, y0 + 1] = (120, 150, 190)
for x in (1, 5):
    for y in range(18, 24):
        px[x, y] = (24, 48, 82)

# kuuset rinteen reunalla
pine = (24, 74, 56)
for bx in (24, 29):
    by = round(22 + (bx / N) ** 1.4 * 9)
    for i in range(4):
        for dx in range(-i // 2 - 0, i // 2 + 1):
            px[min(N - 1, bx + dx), by - 4 + i] = pine

# hyppääjä lentää oikealle V-asennossa: kaksi suksea haarautuu jaloista eteen,
# vartalo makaa niiden päällä, kypärä edessä
red, dark, helm, ski = (230, 57, 70), (150, 30, 44), (244, 248, 252), (255, 197, 61)
def line(x0, y0, x1, y1, c):
    n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(n + 1):
        px[round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)] = c
line(10, 19, 26, 12, ski)          # ylempi suksi
line(10, 20, 26, 16, ski)          # alempi suksi
line(12, 17, 19, 13, red)          # vartalo
line(12, 18, 19, 14, red)
line(11, 18, 12, 19, dark)         # jalat
line(13, 18, 18, 15, dark)         # käsi kylkeä pitkin
for x, y in [(20, 11), (21, 11), (20, 12), (21, 12), (19, 12)]:
    px[x, y] = helm
px[21, 12] = (40, 40, 60)          # lasit

OUT.mkdir(exist_ok=True)
for s in (180, 192, 512):
    img.resize((s, s), Image.NEAREST).save(OUT / f'kuvake-{s}.png')
print('Valmis:', OUT)
