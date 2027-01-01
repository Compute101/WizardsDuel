#!/usr/bin/env python3
"""Cut the Survival fighters' battle stills from the artist's sheets.

Sources in sprites/fighters/source/ (flat black background, facing right, a black
outline round the figure and a loose dashed halo outside it). The figure's
silhouette is its coloured pixels, minus specks (the halo), closed by CLOSE px so
the black outline and inner lines stay part of it; background is what's left
joined to the border, plus any hole wide enough to be daylight (between bow and
string, between the legs). Cropped with the feet on the bottom edge and scaled to
768 px tall, like the character stills, and writes the HUD faces (`FACES`).

    python3 tools/cut_fighters.py [key ...]    # all, or those named (kazt, beacon, ...)
"""

import os
import sys
from collections import deque
from PIL import Image, ImageFilter, ImageDraw, ImageChops

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites', 'fighters', 'source')
OUT = os.path.join(ROOT, 'sprites')
CUTS = {  # source -> output still
    'soldier.png': 'soldier.png',  # sword and shield (Shield Wall)
    'archer.png': 'archer.png',
    'halberdier.png': 'halberdier.png',  # Thessaly's hired bodyguards
    'halberdier_fat.png': 'halberdier_fat.png',  # a fat Bulldog (Wrenford's town guards)
    'knight.png': 'knight.png',  # a knight in plate (not used in the game yet)
    # the Moriquende's creatures (docs/art-prompts.md, "The Moriquende's battle figures"); until a source
    # arrives the game uses tools/make_forest_placeholders.py's recolours, which never overwrite these
    'goblin.png': 'forest/goblin.png',
    'varg.png': 'forest/varg.png',
    'varg_alpha.png': 'forest/varg_alpha.png',
    'orc.png': 'forest/orc.png',
    'orc_bigun.png': 'forest/orc_bigun.png',
    'orc_warboss.png': 'forest/orc_warboss.png',
    'elf_talon.png': 'forest/elf_talon.png',
    # the Stoneheart Delve's elementals and warrior (docs/art-prompts.md 1c)
    'mine_wight.png': 'mine/mine_wight.png',
    'mine_stonewake.png': 'mine/mine_stonewake.png',
    'mine_crystal.png': 'mine/mine_crystal.png',
    'mine_ember.png': 'mine/mine_ember.png',
    'mine_heart.png': 'mine/mine_heart.png',
    'mine_warrior.png': 'mine/mine_warrior.png',
    # Albra's companion fighters (docs/companion-fighters-design.md)
    'kazt.png': 'fighters/kazt.png',
    'ponn.png': 'fighters/ponn.png',
    'iestyn.png': 'fighters/iestyn.png',
    # the Spelljacks (docs/spelljacks-design.md); the Beacon's last step of Oath puts him in brigandine
    'quietblade.png': 'fighters/quietblade.png',
    'balladeer.png': 'fighters/balladeer.png',
    'beacon.png': 'fighters/beacon.png',
    'beacon_brigandine.png': 'fighters/beacon_brigandine.png',
}
DARK = 22  # max channel at or below this is black (background or outline)
DARK_FOR = {'knight.png': 4}  # the knight's cloak shadow is near-black (10-15) on a pure black background
# these came on a true black background, so their own deep shadow (under a cloak, between the legs) can be kept
DARK_FOR.update(
    {k + '.png': 2 for k in ('kazt', 'ponn', 'iestyn', 'quietblade', 'beacon', 'beacon_brigandine')}
)
DARK_FOR['balladeer.png'] = 12  # a little higher, to see through his crossbow
# a light painted on the black: its darkness becomes transparency, so it glows on any background
# (x0, y0, x1, y1 in the source picture; the hand below it is brighter than GLOW_SOLID, and stays solid)
GLOW = {'beacon.png': (820, 150, 965, 290), 'beacon_brigandine.png': (820, 150, 965, 290)}
GLOW_SOLID = 150
SPECK = 600  # coloured bits smaller than this are the halo, not the figure
# no halo on these: their small bits are falling grit, crystal flecks and molten drips, part of the look
SPECK_FOR = {
    k: 12
    for k in (
        'mine_wight.png',
        'mine_stonewake.png',
        'mine_crystal.png',
        'mine_ember.png',
        'mine_heart.png',
        'mine_warrior.png',
    )
}
CLOSE = 9  # closing size: black lines up to about this wide stay in the figure
NO_HOLES = {'knight.png'}  # nothing to see through: his cloak is behind every gap, so they stay black
HOLE = 25  # an enclosed black patch that survives a min-filter this wide is daylight
HEIGHT = 768
FACES = {  # HUD face (portraits/small/<key>.jpg): x, y, size in the 768-tall still
    'soldier': (248, 50, 135),
    'archer': (205, 82, 135),
    'halberdier': (200, 72, 140),
    'halberdier_fat': (205, 80, 140),
    'knight': (250, 40, 150),
    # the Moriquende's creatures (sprites/forest/<key>.png)
    'goblin': (402, 112, 114),
    'varg': (404, 39, 131),
    'varg_alpha': (413, 59, 131),
    'orc': (369, 71, 113),
    'orc_bigun': (364, 58, 119),
    'orc_warboss': (377, 116, 119),
    'elf_talon': (264, 83, 101),
    # the Stoneheart Delve (sprites/mine/<key>.png)
    'mine_wight': (446, 145, 122),
    'mine_stonewake': (383, 24, 114),
    'mine_crystal': (407, 29, 107),
    'mine_ember': (455, 111, 126),
    'mine_heart': (453, 31, 138),
    'mine_warrior': (272, 30, 165),
    # the companion fighters and the Spelljacks (sprites/fighters/<key>.png)
    'kazt': (215, 0, 180),
    'ponn': (150, 5, 145),
    'iestyn': (130, 0, 130),
    'quietblade': (130, 0, 155),
    'balladeer': (150, 0, 160),
    'beacon': (118, 0, 135),
}
NO_FACE = {'beacon_brigandine'}  # the same face as the Beacon's
PAD = 6


def drop_specks(m, w, h, speck=SPECK):
    mp, seen = m.load(), bytearray(w * h)
    for y0 in range(h):
        for x0 in range(w):
            if seen[y0 * w + x0] or not mp[x0, y0]:
                continue
            seen[y0 * w + x0] = 1
            comp, q = [], deque([(x0, y0)])
            while q:
                x, y = q.popleft()
                comp.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and mp[nx, ny]:
                        seen[ny * w + nx] = 1
                        q.append((nx, ny))
            if len(comp) < speck:
                for p in comp:
                    mp[p] = 0


def unglow(im, box):
    px = im.load()
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = px[x, y]
            m = max(r, g, b)
            if a and m < GLOW_SOLID:
                k = m / GLOW_SOLID
                px[x, y] = (round(r / k), round(g / k), round(b / k), round(a * k)) if m else (0, 0, 0, 0)


def cut(src, dst):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA')
    w, h = im.size
    r, g, b, a = im.split()
    mx = ImageChops.lighter(ImageChops.lighter(r, g), b)
    fg = ImageChops.multiply(
        mx.point(lambda v, d=DARK_FOR.get(src, DARK): 255 if v > d else 0),
        a.point(lambda v: 255 if v >= 40 else 0),
    )
    drop_specks(fg, w, h, SPECK_FOR.get(src, SPECK))
    fg = fg.filter(ImageFilter.MaxFilter(CLOSE)).filter(ImageFilter.MinFilter(CLOSE))
    bg = ImageChops.invert(fg)  # 255 = black, not yet decided
    seeds = bg.filter(ImageFilter.MinFilter(HOLE)).load()
    bp = bg.load()
    starts = (
        [(x, 0) for x in range(w)]
        + [(x, h - 1) for x in range(w)]
        + [(0, y) for y in range(h)]
        + [(w - 1, y) for y in range(h)]
    )
    if src not in NO_HOLES:
        starts += [(x, y) for y in range(0, h, 4) for x in range(0, w, 4) if seeds[x, y] == 255]
    for s in starts:
        if bp[s] == 255:
            ImageDraw.floodfill(bg, s, 128)
    alpha = bg.point(lambda v: 0 if v == 128 else 255)
    im.putalpha(ImageChops.multiply(alpha, a))
    if src in GLOW:
        unglow(im, GLOW[src])
    l, t, rr, bb = alpha.getbbox()
    im = im.crop((max(0, l - PAD), max(0, t - PAD), min(w, rr + PAD), bb))  # feet on the bottom edge
    s = HEIGHT / im.height
    im = im.resize((round(im.width * s), HEIGHT), Image.LANCZOS)
    im.save(os.path.join(OUT, dst), optimize=True)
    print(dst, im.size)
    key = os.path.splitext(os.path.basename(dst))[0]
    # a face crop set by hand in FACES, else a first guess (the top middle) to tune by hand
    x, y, n = FACES.get(key) or (max(0, im.width // 2 - 80), 30, 160)
    if key not in NO_FACE:
        face = Image.new('RGBA', (n, n), (24, 20, 30, 255))
        face.alpha_composite(im.crop((x, y, x + n, y + n)))
        face.convert('RGB').resize((256, 256), Image.LANCZOS).save(
            os.path.join(ROOT, 'portraits', 'small', key + '.jpg'), quality=90
        )


if __name__ == '__main__':
    for s, d in CUTS.items():
        if sys.argv[1:] and os.path.splitext(s)[0] not in sys.argv[1:]:
            continue
        if not os.path.exists(os.path.join(SRC, s)):
            print('waiting for', s)
            continue
        cut(s, d)
