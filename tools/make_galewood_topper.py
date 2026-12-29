#!/usr/bin/env python3
"""The galewood staff topper's stand-in (Sylvara's quest, js/explore_sylvara.js), until the user's art: a slice
of the wood, its rings wound fine as thread, held in a gold ring on a wooden neck, with a blue light at the heart.
Drawn on flat green as a one-topper sheet, sprites/hero/toppers/source/galewood.png, which tools/cut_toppers.py
cuts like the rest. The real art goes to the same file; then run the cutter, not this.

    python3 tools/make_galewood_topper.py && python3 tools/cut_toppers.py
"""

import math, os, random
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), '..', 'sprites/hero/toppers/source/galewood.png')
S = 2  # drawn at twice the size
W, H = 420 * S, 700 * S
CX, CY, R = W // 2, 230 * S, 168 * S
random.seed(4)
im = Image.new('RGB', (W, H), (0, 255, 0))
d = ImageDraw.Draw(im)


def blob(r, wob, seed):
    n = 120
    return [
        (
            CX + math.cos(i / n * 6.2832) * r * (1 + wob * math.sin(i / n * 6.2832 * 3 + seed)),
            CY + math.sin(i / n * 6.2832) * r * (1 + wob * math.cos(i / n * 6.2832 * 2 + seed)),
        )
        for i in range(n)
    ]


# the neck, and two roots of it curling up round the slice
d.rectangle((CX - 34 * S, CY + R - 30 * S, CX + 34 * S, H - 24 * S), fill=(58, 30, 14))
d.rectangle((CX - 26 * S, CY + R - 30 * S, CX + 20 * S, H - 30 * S), fill=(126, 66, 30))
d.rectangle((CX - 20 * S, CY + R - 30 * S, CX - 6 * S, H - 30 * S), fill=(168, 94, 44))
for s in (-1, 1):
    pts = []
    for i in range(40):
        a = math.pi / 2 - s * (0.05 + i / 39 * 1.75)
        r = R + (20 - i * 0.12) * S
        pts.append((CX + math.cos(a) * r, CY + math.sin(a) * r, (25 - i * 0.5) * S))
    for col, k in (((58, 30, 14), 1.25), ((140, 76, 34), 0.95), ((176, 102, 50), 0.4)):
        for x, y, w in pts:
            d.ellipse((x - w * k, y - w * k, x + w * k, y + w * k), fill=col)
# the slice: bark, then the heartwood, dark gold, ring on ring
d.polygon(blob(R, 0.02, 1), fill=(44, 26, 16))
d.polygon(blob(R - 10 * S, 0.02, 1), fill=(96, 56, 26))
for i in range(30):
    r = (R - 18 * S) * (1 - i / 30)
    k = 0.5 + 0.5 * math.sin(i * 2.1)
    base = (214, 158, 74) if i % 2 else (158, 100, 40)
    d.polygon(blob(r, 0.028, 1 + i * 0.05), fill=tuple(int(c * (0.86 + 0.18 * k)) for c in base))
# the wind's in it: a few splits running out from the heart
for a in (0.7, 2.4, 4.3):
    x, y = CX, CY
    for i in range(16):
        a += random.uniform(-0.12, 0.12)
        nx, ny = x + math.cos(a) * 8 * S, y + math.sin(a) * 8 * S
        d.line((x, y, nx, ny), fill=(86, 50, 22), width=3 * S)
        x, y = nx, ny
# the light at its heart
for r, col in ((52, (26, 70, 190)), (42, (44, 116, 240)), (30, (96, 170, 255)), (16, (214, 240, 255))):
    d.ellipse((CX - r * S, CY - r * S, CX + r * S, CY + r * S), fill=col)
# a gold band round the neck
d.rectangle((CX - 46 * S, CY + R + 26 * S, CX + 46 * S, CY + R + 62 * S), fill=(110, 78, 14))
d.rectangle((CX - 42 * S, CY + R + 30 * S, CX + 42 * S, CY + R + 54 * S), fill=(232, 186, 62))
im.resize((W // S, H // S), Image.LANCZOS).save(OUT)
print(OUT)
