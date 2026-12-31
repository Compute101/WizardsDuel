#!/usr/bin/env python3
"""The Arena's Xangar (the fighting pit in the Mire), drawn by the user, one figure a picture on flat
green (sprites/arena/source/<id>.png): the Red Tusk, the Pit-Mother, the healer, the bookmaker, the
brawler, the berserker, the gladiator and the blood-caller. Keyed out like the Front Lines' figures
(tools/cut_frontline.py), cropped, 768 px tall, facing right, feet on the bottom edge, into
sprites/arena/<id>.png (the files js/placeholders.js names), plus each one's HUD face
(portraits/small/<id>.jpg, 256 x 256, from FACES).

They were painted grey-green in red cloth; the Xangar are red-skinned (the user's, from the old game), so
`redden` turns their bare skin red (found by hue inside the hand-set boxes in SKIN) and their red cloth and war
paint black, or red skin would be lost in red rags. The pictures in source/ keep the colours they came with.

All eight have since been painted again, red already, the men with their horns (source/horned/, HORNED): those are what
the game uses. Their old pictures in source/ are kept for generic orcs of any tribe (TRIBES).

    python3 tools/cut_arena.py [id ...]           # writes the sprites and faces (all, or those named)
    python3 tools/cut_arena.py --preview out.png  # side by side, with their face boxes
    python3 tools/cut_arena.py --as-painted       # in the colours they were painted in
    python3 tools/cut_arena.py --crowd            # the generic orcs of the other tribes (CROWD) the game fights and hires
    python3 tools/cut_arena.py --tribes out.png   # every figure in every orc tribe's colours (TRIBES), to look at
"""

import os, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from cut_frontline import cut as _cut, face
import cut_frontline

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/arena/source')
OUT = os.path.join(ROOT, 'sprites/arena')
FACE_OUT = os.path.join(ROOT, 'portraits/small')
FACES = {  # x, y, size in the 768-tall still
    'xg_champion': (192, 22, 150),
    'xg_pitboss': (180, 40, 150),
    'xg_healer': (200, 40, 150),
    'xg_bookie': (200, 10, 150),
    'xg_brawler': (205, 20, 150),
    'xg_berserker': (242, 30, 150),
    'xg_gladiator': (190, 20, 150),
    'xg_bloodcaller': (160, 40, 150),
}
HORNED = {  # the new art, sprites/arena/source/horned/<id>.png, and its face boxes
    'xg_champion': (185, 5, 190),
    'xg_bookie': (180, 0, 170),
    'xg_brawler': (275, 15, 185),
    'xg_gladiator': (180, 0, 195),
    'xg_bloodcaller': (135, 25, 200),
    'xg_pitboss': (185, 25, 180),
    'xg_healer': (165, 5, 170),
    'xg_berserker': (220, 15, 180),
}
BOXES = {**FACES, **HORNED}

SKIN = {  # where each one's skin is bare: x0, y0, x1, y1 in the 768-tall still (gold and bone pass for it elsewhere)
    'xg_berserker': [
        (65, 95, 125, 155),
        (65, 180, 215, 300),
        (265, 80, 385, 240),
        (295, 235, 330, 300),
        (325, 245, 385, 405),
        (205, 320, 270, 358),
        (435, 285, 495, 355),
        (325, 485, 405, 585),
    ],
    'xg_bloodcaller': [
        (0, 225, 85, 330),
        (85, 300, 140, 365),
        (130, 215, 215, 350),
        (175, 112, 300, 240),
        (375, 255, 440, 325),
        (75, 732, 145, 765),
        (315, 732, 360, 765),
    ],
    'xg_bookie': [
        (150, 35, 300, 195),
        (10, 155, 136, 310),
        (75, 295, 155, 375),
        (200, 205, 252, 325),
        (275, 200, 310, 260),
        (300, 230, 355, 310),
        (362, 140, 478, 235),
    ],
    'xg_brawler': [(0, 40, 370, 350), (355, 115, 435, 200), (355, 225, 425, 350), (30, 575, 120, 620)],
    'xg_champion': [
        (210, 90, 330, 300),
        (350, 150, 450, 240),
        (355, 240, 440, 350),
        (50, 290, 150, 365),
        (70, 440, 150, 525),
    ],
    'xg_gladiator': [
        (200, 80, 400, 325),
        (45, 225, 200, 330),
        (330, 260, 385, 385),
        (410, 245, 470, 325),
        (30, 425, 115, 500),
        (125, 495, 210, 575),
        (295, 495, 365, 620),
        (100, 735, 175, 765),
        (375, 730, 425, 765),
    ],
    'xg_healer': [(195, 60, 295, 195), (50, 235, 98, 295), (380, 190, 475, 232), (355, 275, 382, 305)],
    'xg_pitboss': [
        (165, 70, 305, 215),
        (70, 295, 135, 370),
        (145, 330, 226, 402),
        (368, 300, 395, 350),
        (400, 215, 462, 300),
    ],
}
KEEP = {  # what stays red: the blood-caller's fire, the blood on the Red Tusk's axe, the healer's crosses and apron
    'xg_bloodcaller': [(370, 0, 510, 85)],
    'xg_champion': [(0, 0, 215, 112)],
    'xg_healer': [(215, 360, 335, 610), (125, 465, 200, 550), (135, 385, 180, 430)],
}
# each tribe's skin, then its cloth and war paint, dark to light (the user's, from the old game; docs/tuskholds-design.md)
TRIBES = {
    'xangar': (
        [(14, 3, 6), (74, 8, 10), (128, 14, 12), (172, 32, 24), (222, 92, 66)],
        [(6, 5, 8), (30, 26, 32), (56, 50, 58), (84, 76, 84), (126, 116, 120)],
    ),
    'urth': (
        [(6, 12, 4), (26, 48, 12), (48, 88, 20), (80, 130, 38), (150, 190, 84)],
        [(14, 8, 4), (52, 32, 18), (92, 60, 34), (136, 96, 58), (190, 150, 102)],
    ),
    'kold': (
        [(4, 12, 16), (12, 44, 52), (24, 78, 86), (48, 118, 124), (124, 182, 180)],
        [(14, 18, 24), (62, 72, 84), (112, 124, 136), (160, 172, 182), (212, 220, 226)],
    ),
    'xanthus': (
        [(18, 12, 8), (70, 54, 40), (122, 100, 80), (166, 142, 116), (214, 194, 164)],
        [(20, 12, 2), (92, 62, 10), (154, 110, 20), (200, 152, 40), (236, 200, 96)],
    ),
    'nekro': (
        [(28, 22, 22), (112, 98, 92), (178, 164, 152), (218, 206, 192), (246, 238, 226)],
        [(18, 16, 14), (70, 64, 56), (122, 112, 98), (170, 158, 138), (216, 204, 180)],
    ),
    'nekrovamp': (
        [(6, 5, 6), (22, 20, 22), (40, 36, 40), (64, 58, 64), (112, 104, 110)],
        [(28, 22, 18), (104, 94, 82), (164, 152, 134), (206, 194, 172), (240, 230, 210)],
    ),
    'daimon': (
        [(14, 4, 24), (52, 16, 84), (88, 32, 142), (126, 62, 184), (184, 130, 226)],
        [(22, 4, 14), (92, 14, 58), (148, 28, 92), (192, 60, 128), (232, 130, 180)],
    ),
}


def near(mask, r):
    """How many of the pixels within r (a square) are in the mask."""
    k = 2 * r + 1
    p = np.pad(mask * 1.0, ((r + 1, r), (r + 1, r))).cumsum(0).cumsum(1)
    return p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]


def ramp(light, cols):
    at = np.linspace(0, 1, len(cols))
    return np.stack([np.interp(light, at, [c[i] for c in cols]) for i in range(3)], -1)


def redden(im, name, tribe='xangar'):
    a = np.array(im).astype(float)
    rgb = a[..., :3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    top, d = rgb.max(-1), np.maximum(rgb.max(-1) - rgb.min(-1), 1)
    hue = np.where(
        top == r, 60 * (g - b) / d, np.where(top == g, 60 * (b - r) / d + 120, 240 + 60 * (r - g) / d)
    )
    hue = hue % 360
    sat, val = (top - rgb.min(-1)) / np.maximum(top, 1), top / 255
    solid = a[..., 3] > 0
    bare = np.zeros(solid.shape, bool)
    for x0, y0, x1, y1 in SKIN[name]:
        bare[y0:y1, x0:x1] = True
    lit = solid & (val > 0.2)
    green = lit & (hue > 33) & (hue < 52) & (sat > np.where(val > 0.72, 0.38, 0.25)) & (sat < 0.85)
    red = solid & ((hue < 20) | (hue > 345)) & (sat > 0.55)
    flesh = green & bare & (near(green, 3) > 0.6 * np.maximum(near(lit & ~red, 3), 1))
    # the creases, shadows and outlines in and round it
    inside = flesh | (near(near(flesh, 4) > 0, 4) > 80)
    edge = (
        (near(flesh, 3) > 0) & (hue > 22) & (hue < 75) & (sat > np.where(val > 0.6, 0.38, 0.2)) & (val > 0.06)
    )
    shade = (near(flesh, 9) > 0) & (hue > 36) & (hue < 80) & (sat > 0.25) & (val < 0.55)
    skin = flesh | (bare & solid & ~red & (edge | shade | (inside & (val <= 0.3))))
    cloth = solid & ((hue < 17) | (hue > 345)) & (sat > 0.6) & (val > 0.12) & ~skin
    cloth &= (near(cloth, 3) > 12) | inside
    for x0, y0, x1, y1 in KEEP.get(name, []):
        cloth[y0:y1, x0:x1] = False
    light = (rgb * [0.299, 0.587, 0.114]).sum(-1) / 255
    rgb[skin] = ramp(light[skin] / 0.72, TRIBES[tribe][0])
    rgb[cloth] = ramp(light[cloth] / 0.55, TRIBES[tribe][1])
    return Image.fromarray(a.round().clip(0, 255).astype(np.uint8))


LIGHT = {'xg_healer': (365, 0, 480, 132)}  # painted light the green screen shone through


def unspill(im, name):
    """The green screen's last traces: flecks at the edges, and an olive fringe round a painted light."""
    a = np.array(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    out = a[..., 3] == 0
    lime = (g > 1.04 * r) & (g > 1.4 * b)
    if name not in LIGHT:  # (her herbs are meant to be yellow)
        lime |= (g > 0.84 * r) & (b < 0.35 * r) & (r > 100)
    fleck = ~out & (near(out, 5) > 0) & lime
    a[fleck, 0], a[fleck, 1] = g[fleck], 0.72 * g[fleck]
    if name in LIGHT:
        x0, y0, x1, y1 = LIGHT[name]
        box = np.zeros(out.shape, bool)
        box[y0:y1, x0:x1] = True
        glow = box & ~out & (g > 0.93 * r) & (b < 0.55 * g)
        a[glow & (g < 205), 3] = 0
        a[glow, 0] = 255
        a[glow, 1] = np.minimum(g[glow], 238) * 0.94
    return Image.fromarray(a.round().clip(0, 255).astype(np.uint8))


def _cut_plain(name):
    cut_frontline.SRC = SRC
    return _cut(name)


def cut(name):
    if name in HORNED:
        cut_frontline.SRC = os.path.join(SRC, 'horned')
        return unspill(_cut(name), name)
    im = _cut_plain(name)
    return im if '--as-painted' in sys.argv else redden(im, name)


def tribes(out):
    """Every figure in every tribe's colours, a tribe a row."""
    figs = [(n, _cut_plain(n)) for n in FACES]
    sheet = Image.new('RGB', (270 * len(figs), 390 * len(TRIBES)), (92, 90, 92))
    for y, tribe in enumerate(TRIBES):
        for x, (n, im) in enumerate(figs):
            f = redden(im, n, tribe)
            f = f.resize((round(f.width * 380 / f.height), 380), Image.LANCZOS)
            sheet.paste(f, (x * 270 + (270 - f.width) // 2, y * 390 + 5), f)
    sheet.save(out)


CROWD = {  # the first pictures as generic orcs, sprites/orcs/<tribe>_<kind>.webp (fighters.json, orc_<tribe>_<kind>)
    'fist': 'xg_brawler',
    'axe': 'xg_berserker',
    'net': 'xg_gladiator',
    'great': 'xg_champion',
    'speaker': 'xg_bloodcaller',
}


def crowd():
    """Every tribe but the Xangar, who have their own pictures, in the CROWD's five trades."""
    out = os.path.join(ROOT, 'sprites/orcs')
    os.makedirs(out, exist_ok=True)
    for kind, name in CROWD.items():
        plain = _cut_plain(name)
        for tribe in TRIBES:
            if tribe == 'xangar':
                continue
            im = redden(plain, name, tribe)
            im.save(os.path.join(out, f'{tribe}_{kind}.webp'), quality=88, method=6)
            f = face(im, FACES[name])
            f.save(os.path.join(FACE_OUT, f'orc_{tribe}_{kind}.jpg'), quality=88)
        print(kind, plain.size)


def main():
    if '--crowd' in sys.argv:
        return crowd()
    if '--tribes' in sys.argv:
        return tribes(sys.argv[sys.argv.index('--tribes') + 1])
    outs = []
    only = [a for a in sys.argv[1:] if not a.startswith('-') and a in FACES]
    for name, box in BOXES.items():
        if only and name not in only:
            continue
        im = cut(name)
        im.save(os.path.join(OUT, name + '.png'), optimize=True)
        face(im, box).save(os.path.join(FACE_OUT, name + '.jpg'), quality=88)
        outs.append((im, box))
        print(name, im.size)
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        w = sum(im.width for im, _ in outs) + 20 * len(outs)
        sheet = Image.new('RGBA', (w, 768), (60, 50, 45, 255))
        d = ImageDraw.Draw(sheet)
        x = 0
        for im, (fx, fy, s) in outs:
            sheet.alpha_composite(im, (x, 0))
            d.rectangle((x + fx, fy, x + fx + s, fy + s), outline=(255, 255, 0, 255), width=3)
            x += im.width + 20
        sheet.convert('RGB').save(out)


if __name__ == '__main__':
    main()
