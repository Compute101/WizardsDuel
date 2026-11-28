#!/usr/bin/env python3
"""Wrenford's way-pointers (`FOLK.guide_*` in js/explore_folk.js): the user's eight townsfolk on flat
green (sprites/folk/source/guide_<name>.png), keyed out like the hero figures (tools/cut_hero_figures.py's
key_out / drop_specks), cropped, 768 px tall, facing right, feet on the bottom edge, into
sprites/folk/guide_<name>.png; plus each one's face for the dialog box (portraits/small/guide_<name>.jpg,
256 x 256, from FACES).

    python3 tools/cut_guides.py                    # writes the sprites and faces
    python3 tools/cut_guides.py --preview out.png  # all of them side by side, with their face boxes
"""

import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/folk/source')
OUT = os.path.join(ROOT, 'sprites/folk')
FACE_OUT = os.path.join(ROOT, 'portraits/small')
HEIGHT = 768

# face square (x, y, size) in the 768-tall cut-out, set by hand (check with --preview)
FACES = {
    'tull': (165, 15, 150),
    'dilly': (102, 18, 140),
    'nan': (98, 138, 128),
    'hob': (140, 20, 140),
    'sparrow': (140, 16, 140),
    'wat': (110, 16, 140),
    'kettle': (114, 18, 140),
    'ned': (110, 14, 140),
}


def cut(name):
    im = drop_specks(key_out(Image.open(os.path.join(SRC, 'guide_' + name + '.png'))))
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    return im


def face(im, box):
    x, y, s = box
    bg = Image.new('RGBA', im.size, (34, 30, 26, 255))
    bg.alpha_composite(im)
    return bg.crop((x, y, x + s, y + s)).convert('RGB').resize((256, 256), Image.LANCZOS)


def main():
    outs = []
    for name, box in FACES.items():
        im = cut(name)
        im.save(os.path.join(OUT, 'guide_' + name + '.png'), optimize=True)
        face(im, box).save(os.path.join(FACE_OUT, 'guide_' + name + '.jpg'), quality=88)
        outs.append((im, box))
        print('guide_' + name, im.size)
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        W = sum(o.width for o, _ in outs)
        sheet = Image.new('RGBA', (W, HEIGHT), (60, 70, 60, 255))
        d = ImageDraw.Draw(sheet)
        x = 0
        for o, (fx, fy, fs) in outs:
            sheet.alpha_composite(o, (x, 0))
            d.rectangle((x + fx, fy, x + fx + fs, fy + fs), outline=(255, 0, 0, 255), width=3)
            x += o.width
        sheet.convert('RGB').resize((W // 2, HEIGHT // 2)).save(out)


if __name__ == '__main__':
    main()
