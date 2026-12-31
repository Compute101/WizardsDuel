#!/usr/bin/env python3
"""Stand-in art for the Brazen Dominion's towns until its own sheets arrive (docs/art-prompts.md, sheets 117-119).

  python3 tools/make_dominion_placeholders.py [--preview out.png]
recolours Gilden's and Wrenford's buildings (dark brick, green-brass roofs, red banners), draws a striped sentry
box and barrier, and writes sprites/ruins/dominion.png / .json. The pieces (dm*) have the names the real ones will
be cut under: a name already in one of the ruins<n>.json sheets is left out here, so after cutting a real sheet
run this again and that piece's stand-in is gone.
"""

import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RUINS = os.path.join(ROOT, 'sprites', 'ruins')

VERDIGRIS = (158, 0.42, 0.8)
BRASS = (42, 0.72, 1.12)
RED = (356, 0.8, 0.75)
BRICK = (0.66, 0.53, 0.48)  # over pale stone and plaster
IRON = (0.6, 0.6, 0.66)


def load():
    out = {}
    for f in sorted(glob.glob(os.path.join(RUINS, 'ruins*.json'))):
        for k, v in json.load(open(f)).items():
            out[k] = (f[:-4] + 'png', v)
    return out


SRC = load()


def get(k):
    f, (x, y, w, h) = SRC[k]
    return Image.open(f).convert('RGBA').crop((x, y, x + w, y + h))


def hsv_of(im):
    a = np.array(im.convert('RGB').convert('HSV')).astype(float)
    return a[..., 0] * 360 / 255, a[..., 1] / 255, a[..., 2] / 255


def paint(im, mask, hue, sat, val, flat_sat=None):
    """the masked pixels to a hue, keeping their shading"""
    H, S, V = hsv_of(im)
    H = np.where(mask, hue, H)
    S = np.where(mask, flat_sat if flat_sat is not None else np.clip(S * sat, 0, 1), S)
    V = np.where(mask, np.clip(V * val, 0, 1), V)
    rgb = Image.fromarray(np.dstack([H * 255 / 360, S * 255, V * 255]).astype(np.uint8), 'HSV').convert('RGB')
    a = np.array(im)
    a[..., :3][mask] = np.array(rgb)[mask]
    return Image.fromarray(a, 'RGBA')


def tint(im, mask, t):
    a = np.array(im).astype(float)
    a[..., :3][mask] *= np.array(t)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def rows(im):
    return (np.arange(im.height)[:, None] / im.height) * np.ones((1, im.width))


def building(k, roof=0.3, roof_col=VERDIGRIS, wall=BRICK, flip=False, shape=None, banners=None):
    """a Gilden building as the Dominion would have it: `roof` is how far down (0-1) red or blue is roof"""
    im = get(k)
    H, S, V = hsv_of(im)
    yy = rows(im)
    red = ((H < 24) | (H > 340)) & (S > 0.42) & (V > 0.25)
    blue = (H > 195) & (H < 255) & (S > 0.3)
    green = (H > 60) & (H < 170) & (S > 0.3)
    pale = ((S < 0.42) & (V > 0.3)) & ~blue
    plaster = (H >= 24) & (H < 60) & (S < 0.55) & (V > 0.6) & (S > 0.1)  # not the lit windows, deep yellow
    top = yy < roof
    if shape:
        top = top & shape(np.arange(im.width)[None, :] / im.width, yy)
    im = tint(im, pale | (plaster & ~pale), wall)
    r = roof_col
    im = paint(im, (red | blue) & top, r[0], 0, r[2], r[1])
    im = paint(im, red & ~top, 12, 0.55, 0.52)  # brick
    if banners:  # red already, and staying so
        im = paint(im, red & (yy > banners[0]) & (yy < banners[1]) & (S > 0.7), RED[0], 0, 1.7, RED[1])
    im = paint(im, (blue | green) & ~top, RED[0], 0, RED[2] * 0.9, RED[1])
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def house(k, flip=False, door=None):
    im = building(k, roof=0.0, flip=False)
    # the flower boxes: nobody has flowers here
    src = get(k)
    H, S, V = hsv_of(src)
    yy = rows(src)
    box = (((H > 60) & (H < 170)) | ((H > 335) | (H < 14)) & (S > 0.55)) & (yy > 0.45) & (yy < 0.78)
    if k == 'gdHouse3':
        im = tint(im, box, (0.4, 0.3, 0.3))
    else:
        im = tint(im, box & (H > 60) & (H < 170), (0.4, 0.3, 0.3))
    # the gable steps' coping gone green, a brass-roofed country
    im = tint(im, (yy < 0.36) & (hsv_of(im)[1] < 0.4) & (hsv_of(im)[2] > 0.42), (0.72, 1.02, 0.9))
    if door:
        im = paint(im, ((H > 190) & (H < 260) & (S > 0.3)) & (yy > 0.75), *door)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def cottage(k, wall, flip=False):
    im = get(k)
    H, S, V = hsv_of(im)
    im = tint(im, (S < 0.32) & (V > 0.3) & (rows(im) > 0.38), wall)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def tavern():
    im = building('saltPurse', roof=0.4, roof_col=(20, 0.18, 0.7), wall=(0.72, 0.6, 0.52))
    d = ImageDraw.Draw(im)  # the salt sack on the sign becomes one big brass coin
    cx, cy, r = int(im.width * 0.925), int(im.height * 0.545), int(im.width * 0.04)
    d.ellipse([cx - r - 9, cy - r - 14, cx + r + 9, cy + r + 16], fill=(44, 30, 26, 255))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(206, 152, 58, 255), outline=(96, 62, 22, 255), width=3)
    d.ellipse([cx - r + 6, cy - r + 6, cx + r - 6, cy + r - 6], outline=(244, 206, 112, 255), width=2)
    return im


def tower():
    im = get('wrTower')
    im = im.crop((0, int(im.height * 0.2), im.width, im.height))
    im = tint(im, np.array(im)[..., 3] > 0, (0.56, 0.44, 0.42))
    w, h = im.size
    out = Image.new('RGBA', (w, h + 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    c = w / 2
    # an open belfry and its green cap over the old battlements
    d.rectangle([c - 44, 52, c + 44, 122], fill=(24, 18, 22, 255))
    d.polygon([(c - 20, 104), (c - 12, 72), (c + 12, 72), (c + 20, 104)], fill=(190, 138, 56, 255))
    d.ellipse([c - 23, 98, c + 23, 110], fill=(132, 90, 34, 255))
    for x in (-46, 34):
        d.rectangle([c + x, 50, c + x + 12, 122], fill=(82, 62, 58, 255), outline=(34, 24, 26, 255), width=2)
    d.polygon([(c, 0), (c - 60, 56), (c + 60, 56)], fill=(74, 122, 104, 255), outline=(26, 40, 38, 255))
    d.polygon([(c, 4), (c - 52, 53), (c - 6, 53)], fill=(104, 156, 132, 255))
    out.alpha_composite(im, (0, 96))
    return out


def statue():
    im = get('wrMemorial')
    H, S, V = hsv_of(im)
    a = np.array(im).astype(float)
    a[: int(im.height * 0.21), int(im.width * 0.66) :, 3] = 0  # not Wrenford's orrery on his staff
    top = (rows(im) < 0.665) & (a[..., 3] > 0)
    v = V[..., None]
    lo, hi = np.array([30, 34, 34.0]), np.array([168, 150, 98.0])
    a[..., :3] = np.where(top[..., None], lo + (hi - lo) * v**1.2, a[..., :3] * np.array([0.6, 0.6, 0.64]))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def dark(k, t=(0.7, 0.66, 0.68), flip=False):
    im = get(k)
    im = tint(im, np.array(im)[..., 3] > 0, t)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def reds(k, t=(0.85, 0.85, 0.85)):
    """the notice board, its ivy gone"""
    im = get(k)
    H, S, V = hsv_of(im)
    im = tint(im, np.array(im)[..., 3] > 0, t)
    return tint(im, (H > 48) & (H < 170) & (S > 0.3), (0.45, 0.32, 0.34))


def stripes(d, box, n, slant):
    x0, y0, x1, y1 = box
    step = (x1 - x0) / n
    for i in range(-3, n + 3):
        a = x0 + i * step
        poly = [(a, y1), (a + step, y1), (a + step + slant, y0), (a + slant, y0)]
        poly = [(max(x0, min(x1, px)), py) for px, py in poly]
        d.polygon(poly, fill=(168, 38, 36, 255) if i % 2 else (30, 28, 32, 255))


def sentry():
    S = 4
    w, h = 104, 178
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = lambda *p: [q * S for q in p]
    for i in range(14):  # the diagonal stripes, a band at a time
        y = 34 + i * 10
        d.polygon(
            [(12 * S, (y + 14) * S), (92 * S, (y - 6) * S), (92 * S, (y + 4) * S), (12 * S, (y + 24) * S)],
            fill=(160, 40, 38, 255) if i % 2 else (34, 30, 34, 255),
        )
    keep = Image.new('L', im.size, 0)
    ImageDraw.Draw(keep).rectangle(s(12, 40, 92, 172), fill=255)
    im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), keep))
    d = ImageDraw.Draw(im)
    d.rectangle(s(12, 40, 92, 172), outline=(14, 12, 16, 255), width=3 * S)
    d.rounded_rectangle(
        s(32, 66, 72, 172), 16 * S, fill=(18, 14, 18, 255), outline=(98, 78, 60, 255), width=3 * S
    )
    d.polygon(
        [(52 * S, 4 * S), (2 * S, 44 * S), (102 * S, 44 * S)],
        fill=(70, 116, 100, 255),
        outline=(14, 12, 16, 255),
    )
    d.polygon([(52 * S, 9 * S), (12 * S, 41 * S), (46 * S, 41 * S)], fill=(104, 154, 132, 255))
    d.ellipse(s(47, 0, 57, 10), fill=(214, 160, 66, 255))
    d.rectangle(s(6, 170, 98, 177), fill=(84, 80, 88, 255), outline=(14, 12, 16, 255), width=S)
    return im.resize((w, h), Image.LANCZOS)


def barrier():
    S = 4
    w, h = 220, 84
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    stripes(d, (20 * S, 26 * S, 214 * S, 38 * S), 13, 6 * S)
    d.rectangle([20 * S, 26 * S, 214 * S, 38 * S], outline=(14, 12, 16, 255), width=2 * S)
    for x in (12, 200):
        d.rectangle(
            [x * S, 18 * S, (x + 12) * S, 80 * S],
            fill=(74, 66, 70, 255),
            outline=(14, 12, 16, 255),
            width=2 * S,
        )
        d.ellipse(
            [(x - 1) * S, 8 * S, (x + 13) * S, 22 * S],
            fill=(206, 152, 58, 255),
            outline=(60, 40, 16, 255),
            width=S,
        )
    d.rectangle([0, 30 * S, 14 * S, 50 * S], fill=(60, 58, 66, 255), outline=(14, 12, 16, 255), width=2 * S)
    return im.resize((w, h), Image.LANCZOS)


BLUE_DOOR = (24, 0, 0.55, 0.45)
PIECES = {
    'dmHouse1': lambda: house('gdHouse1', door=(356, 0, 0.6, 0.6)),
    'dmHouse2': lambda: house('gdHouse3'),
    'dmHouse3': lambda: house('gdHouse1', flip=True, door=BLUE_DOOR),
    'dmHouse4': lambda: house('gdHouse3', flip=True),
    'dmBack1': lambda: building('gdBack1', roof=0.36),
    'dmBack2': lambda: building('gdBack1', roof=0.36, roof_col=(20, 0.2, 0.6), flip=True),
    'dmSide1': lambda: building('gdSide1', roof=0.0),
    'dmSide2': lambda: building('gdSide1', roof=0.0, flip=True),
    'dmSmithy': lambda: building('forge', roof=0.62, shape=lambda x, y: y < 0.62),
    'dmBarracks': lambda: building('warehouse', roof=0.4, shape=lambda x, y: (x < 0.6) | (y < 0.16)),
    'dmTavern': tavern,
    'dmCustoms': lambda: building('customsHouse', roof=0.49, shape=lambda x, y: abs(x - 0.5) > 0.13),
    'dmRecruit': lambda: building('guildhall', roof=0.4, banners=(0.5, 0.8)),
    'dmPrefecture': lambda: building('countingHouse', roof=0.34, roof_col=BRASS),
    'dmBellTower': tower,
    'dmGate': lambda: building('oreGate', roof=0.3),
    'dmCottage1': lambda: cottage('house1', (0.62, 0.8, 1.05)),
    'dmCottage2': lambda: cottage('house1', (1.14, 0.9, 0.52), flip=True),
    'dmCottage3': lambda: cottage('house1', (1.1, 0.68, 0.62)),
    'dmCottageBack': lambda: cottage('backTerra1', (1.1, 0.9, 0.6)),
    'dmSentry': sentry,
    'dmBarrier': barrier,
    'dmBanner': lambda: get('bannerAshcombe'),
    'dmLamp': lambda: dark('wrLampPost', (0.85, 0.85, 0.9)),
    'dmStatue': statue,
    'dmBoard': lambda: reds('noticeBoard'),
    'dmFence': lambda: dark('railing', (0.55, 0.55, 0.62)),
    'dmHull': lambda: dark('slipHull', (0.78, 0.72, 0.72)),
    'dmTimber': lambda: dark('timberStack', (0.85, 0.8, 0.78)),
    'dmCrane': lambda: dark('dockCrane', (0.55, 0.52, 0.58)),
    'dmCrates': lambda: dark('crateForge', (0.8, 0.74, 0.74)),
    'dmNets': lambda: get('netRack'),
    'dmBoat': lambda: get('lighterBlue'),
}


def main():
    pieces = {k: f() for k, f in PIECES.items() if k not in SRC}
    if not pieces:
        for e in ('png', 'json'):
            p = os.path.join(RUINS, 'dominion.' + e)
            if os.path.exists(p):
                os.remove(p)
        print('every piece has its real art: no stand-ins left (take dominion out of ATLAS_NAMES)')
        return
    W, pos, x, y, row = 2048, {}, 2, 2, 0
    for k, im in sorted(pieces.items(), key=lambda q: -q[1].height):
        if x + im.width + 2 > W:
            x, y, row = 2, y + row + 2, 0
        pos[k] = [x, y, im.width, im.height]
        x += im.width + 2
        row = max(row, im.height)
    sheet = Image.new('RGBA', (W, y + row + 2), (0, 0, 0, 0))
    for k, (a, b, _, _) in pos.items():
        sheet.paste(pieces[k], (a, b))
    # 255 colours and one for clear, so near-black pixels stay solid
    solid = np.array(sheet)[..., 3] > 127
    q = sheet.convert('RGB').quantize(255, method=Image.MEDIANCUT, dither=Image.Dither.NONE)
    a = np.array(q)
    a[~solid] = 255
    pal = (q.getpalette() + [0] * 768)[:765] + [0, 0, 0]
    q = Image.fromarray(a, 'P')
    q.putpalette(pal)
    q.save(os.path.join(RUINS, 'dominion.png'), optimize=True, transparency=255)
    q = Image.open(os.path.join(RUINS, 'dominion.png'))
    json.dump(dict(sorted(pos.items())), open(os.path.join(RUINS, 'dominion.json'), 'w'))
    print(len(pos), 'stand-ins', sheet.size)
    if '--preview' in sys.argv:
        bg = Image.new('RGBA', sheet.size, (70, 74, 80, 255))
        bg.alpha_composite(q.convert('RGBA'))
        bg.save(sys.argv[sys.argv.index('--preview') + 1])


main()
