#!/usr/bin/env python3
"""The Front Lines' Tuskholders, drawn by the user, one figure a picture on flat green
(sprites/frontline/source/<id>.png): the Tuskholders (warrior, spearman, hunter, Hold-Warden,
smallholder militia, the war-boar), Stillmark's warden, captain and crossbowman, the deep dwarves
(warden, bolter, delver and the Thane-Warden in a noble's tricorn hood) and Prefect Sallow. Keyed out like the hero figures (tools/cut_hero_figures.py's key_out /
drop_specks), cropped, 768 px tall, facing right, feet on the bottom edge, into
sprites/frontline/<id>.png (the files js/placeholders.js names), plus each one's HUD face
(portraits/small/<id>.jpg, 256 x 256, from FACES). Urzog's source is already cut out and isn't
handled here; the Prefect's head-and-shoulders portrait (portraits/prefect.png) goes through
tools/make_portrait_thumbs.py, and his HUD face comes from it, not from here (`OWN_FACE`).

    python3 tools/cut_frontline.py [id ...]           # writes the sprites and faces (all, or those named)
    python3 tools/cut_frontline.py --preview out.png  # side by side, with their face boxes
"""

import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/frontline/source')
OUT = os.path.join(ROOT, 'sprites/frontline')
FACE_OUT = os.path.join(ROOT, 'portraits/small')
HEIGHT = 768
FACES = {  # x, y, size in the 768-tall still
    'tusk_warrior': (225, 15, 150),
    'tusk_spear': (200, 15, 150),
    'tusk_hunter': (180, 90, 140),
    'tusk_guard': (215, 45, 140),
    'tusk_militia': (160, 45, 140),
    'tusk_boar': (920, 250, 330),
    'hm_warden': (170, 20, 140),
    'hm_captain': (135, 0, 140),
    'hm_crossbow': (160, 0, 140),
    'deep_warden': (290, 70, 200),
    'deep_bolter': (300, 60, 220),
    'deep_delver': (260, 40, 220),
    'deep_thane': (265, 70, 200),
    'prefect': (230, 0, 140),
    'fl_speaker': (200, 70, 165),
    'fl_staffmaker_gaol': (190, 40, 160),
    'fl_staffmaker': (190, 40, 160),
    'fl_hedgewitch': (160, 90, 160),
}


OWN_FACE = {'prefect'}  # portraits/small/<id>.jpg made from a painted portrait instead


def cut(name):
    im = drop_specks(key_out(Image.open(os.path.join(SRC, name + '.png'))))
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
    only = [a for a in sys.argv[1:] if not a.startswith('-') and a in FACES]
    for name, box in FACES.items():
        if only and name not in only:
            continue
        im = cut(name)
        im.save(os.path.join(OUT, name + '.png'), optimize=True)
        if name not in OWN_FACE:
            face(im, box).save(os.path.join(FACE_OUT, name + '.jpg'), quality=88)
        outs.append((im, box))
        print(name, im.size)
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
