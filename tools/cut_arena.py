#!/usr/bin/env python3
"""The Arena's Xangar (the fighting pit in the Mire), drawn by the user, one figure a picture on flat
green (sprites/arena/source/<id>.png): the Red Tusk, the Pit-Mother, the healer, the bookmaker, the
brawler, the berserker, the gladiator and the blood-caller. Keyed out like the Front Lines' figures
(tools/cut_frontline.py), cropped, 768 px tall, facing right, feet on the bottom edge, into
sprites/arena/<id>.png (the files js/placeholders.js names), plus each one's HUD face
(portraits/small/<id>.jpg, 256 x 256, from FACES).

    python3 tools/cut_arena.py [id ...]           # writes the sprites and faces (all, or those named)
    python3 tools/cut_arena.py --preview out.png  # side by side, with their face boxes
"""

import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from cut_frontline import cut as _cut, face
import cut_frontline

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/arena/source')
OUT = os.path.join(ROOT, 'sprites/arena')
FACE_OUT = os.path.join(ROOT, 'portraits/small')
FACES = {  # x, y, size in the 768-tall still
    'xg_champion': (230, 30, 150),
    'xg_pitboss': (180, 40, 150),
    'xg_healer': (200, 40, 150),
    'xg_bookie': (200, 10, 150),
    'xg_brawler': (230, 20, 150),
    'xg_berserker': (220, 30, 150),
    'xg_gladiator': (170, 20, 150),
    'xg_bloodcaller': (160, 40, 150),
}


def cut(name):
    cut_frontline.SRC = SRC
    return _cut(name)


def main():
    outs = []
    only = [a for a in sys.argv[1:] if not a.startswith('-') and a in FACES]
    for name, box in FACES.items():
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
