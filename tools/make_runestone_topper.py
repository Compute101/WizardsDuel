#!/usr/bin/env python3
"""The rune-stone staff topper's stand-in (Durin's quest, js/explore_durin.js), until the user's art: the middle of
the First Delve's door, a chipped round of dark stone with the Stoneheart's mark cut in it (a heart with a stroke
through the bottom like a root) and blue light in the cut, held by an iron claw on a wooden neck. Drawn on flat
green as a one-topper sheet, sprites/hero/toppers/source/runestone.png, which tools/cut_toppers.py cuts like the
rest. The real art goes to the same file; then run the cutter, not this.

    python3 tools/make_runestone_topper.py && python3 tools/cut_toppers.py
"""

import math, os, random
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), '..', 'sprites/hero/toppers/source/runestone.png')
S = 2  # drawn at twice the size
W, H = 420 * S, 700 * S
CX, CY, R = W // 2, 230 * S, 168 * S
random.seed(9)
im = Image.new('RGB', (W, H), (0, 255, 0))
d = ImageDraw.Draw(im)

# the neck
d.rectangle((CX - 34 * S, CY + R - 30 * S, CX + 34 * S, H - 24 * S), fill=(58, 30, 14))
d.rectangle((CX - 26 * S, CY + R - 30 * S, CX + 20 * S, H - 30 * S), fill=(126, 66, 30))
d.rectangle((CX - 20 * S, CY + R - 30 * S, CX - 6 * S, H - 30 * S), fill=(168, 94, 44))


# the stone: broken out of a door, so its edge is all flat chips
def chips(k):
    random.seed(9)
    return [
        (
            CX + math.cos(i / 13 * 6.2832) * R * k * (0.9 + 0.12 * random.random()),
            CY + math.sin(i / 13 * 6.2832) * R * k * (0.94 + 0.12 * random.random()),
        )
        for i in range(13)
    ]


d.polygon(chips(1), fill=(26, 25, 32))
d.polygon(chips(0.95), fill=(70, 68, 80))
d.polygon([(x - 7 * S, y - 9 * S) for x, y in chips(0.84)], fill=(104, 101, 116))
random.seed(3)
for _ in range(150):
    a, r = random.uniform(0, 6.2832), R * 0.74 * math.sqrt(random.random())
    x, y, w = CX - 7 * S + math.cos(a) * r, CY - 9 * S + math.sin(a) * r, random.randint(3, 9) * S
    k = random.choice((-16, -9, 9, 15))
    d.rectangle((x, y, x + w, y + w // 2), fill=(104 + k, 101 + k, 116 + k))


# the mark, cut deep, with light in the cut
def heart(k):
    pts = []
    for i in range(80):
        t = i / 80 * 6.2832
        pts.append(
            (
                CX - 6 * S + 16 * math.sin(t) ** 3 * k * S,
                CY
                - 26 * S
                - (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * k * S,
            )
        )
    return pts + pts[:2]


for w, col in ((30, (30, 28, 38)), (18, (26, 70, 190)), (11, (44, 116, 240)), (5, (190, 226, 255))):
    d.line(heart(5.0), fill=col, width=w * S, joint='curve')
    x = CX - 6 * S
    d.line((x, CY - 40 * S, x, CY + 112 * S), fill=col, width=w * S)
    for s in (-1, 1):
        d.line((x, CY + 74 * S, x + s * 26 * S, CY + 104 * S), fill=col, width=max(2, w * 2 // 3) * S)

# an iron claw, three-fingered, round the bottom of it
for s in (-1, 1):
    pts = []
    for i in range(40):
        a = math.pi / 2 - s * (0.05 + i / 39 * 1.3)
        r = R + (6 - i * 0.1) * S
        pts.append((CX + math.cos(a) * r, CY + math.sin(a) * r, (24 - i * 0.45) * S))
    for col, k in (((22, 22, 28), 1.25), ((86, 88, 100), 0.95), ((150, 152, 166), 0.4)):
        for x, y, w in pts:
            d.ellipse((x - w * k, y - w * k, x + w * k, y + w * k), fill=col)
# a gold band round the neck
d.rectangle((CX - 46 * S, CY + R + 26 * S, CX + 46 * S, CY + R + 62 * S), fill=(110, 78, 14))
d.rectangle((CX - 42 * S, CY + R + 30 * S, CX + 42 * S, CY + R + 54 * S), fill=(232, 186, 62))
im.resize((W // S, H // S), Image.LANCZOS).save(OUT)
print(OUT)
