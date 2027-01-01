#!/usr/bin/env python3
"""Gilden's people from the user's pictures on flat green (sprites/gilden/source/, and the Bedel in
sprites/folk/source/bedel.png), keyed out like the hero figures (tools/cut_hero_figures.py's key_out /
drop_specks), cropped, 768 px tall, feet on the bottom edge, into the files js/placeholders.js names, so
the game picks them up in place of the stand-ins; plus 256 px dialog / HUD faces (the square is set by
hand in FACES, in pixels of the 768-tall cut-out).

    python3 tools/cut_gilden_people.py                    # writes the sprites and faces
    python3 tools/cut_gilden_people.py --preview out.png  # every figure with its face square
"""

import os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
HEIGHT = 768

# id: (source picture, x range of the picture to take or None, sprite path)
PEOPLE = {
    'gd_magus_varenne': ('sprites/gilden/source/gd_magus_varenne.png', None, 'sprites/gd_magus_varenne.png'),
    'gd_magus_ashcombe': ('sprites/gilden/source/gd_magus_ashcombe.png', None, 'sprites/gd_magus_ashcombe.png'),
    'gd_magus_quarrender': ('sprites/gilden/source/gd_magus_quarrender.png', None, 'sprites/gd_magus_quarrender.png'),
    'gd_guard1': ('sprites/gilden/source/gd_guards.png', (0, 760), 'sprites/gilden/gd_guard1.png'),
    'gd_guard2': ('sprites/gilden/source/gd_guards.png', (760, 1536), 'sprites/gilden/gd_guard2.png'),
    'gd_sky': ('sprites/gilden/source/gd_sky.png', None, 'sprites/gilden/gd_sky.png'),
    'gd_charter': ('sprites/gilden/source/gd_charter.png', None, 'sprites/gilden/gd_charter.png'),
    'gd_ashcombe': ('sprites/gilden/source/gd_ashcombe.png', None, 'sprites/gilden/gd_ashcombe.png'),
    'gd_varenne': ('sprites/gilden/source/gd_varenne.png', None, 'sprites/gilden/gd_varenne.png'),
    'gd_quarrender': ('sprites/gilden/source/gd_quarrender.png', None, 'sprites/gilden/gd_quarrender.png'),
    'gd_harbour': ('sprites/gilden/source/gd_harbour.png', None, 'sprites/gilden/gd_harbour.png'),
    'gd_fishwife': ('sprites/gilden/source/gd_fishwife.png', None, 'sprites/gilden/gd_fishwife.png'),
    'gd_crake': ('sprites/gilden/source/gd_crake.png', None, 'sprites/gilden/gd_crake.png'),
    'gd_apothecary': ('sprites/gilden/source/gd_apothecary.png', None, 'sprites/gilden/gd_apothecary.png'),
    'gd_clerk': ('sprites/gilden/source/gd_clerk.png', None, 'sprites/gilden/gd_clerk.png'),
    'gd_hire_vellacourt': ('sprites/gilden/source/gd_hire_vellacourt.png', None, 'sprites/gilden/gd_hire_vellacourt.png'),
    'gd_hire_ashcombe': ('sprites/gilden/source/gd_hire_ashcombe.png', None, 'sprites/gilden/gd_hire_ashcombe.png'),
    'gd_hire_varenne': ('sprites/gilden/source/gd_hire_varenne.png', None, 'sprites/gilden/gd_hire_varenne.png'),
    'gd_hire_quarrender': ('sprites/gilden/source/gd_hire_quarrender.png', None, 'sprites/gilden/gd_hire_quarrender.png'),
    'bedel': ('sprites/folk/source/bedel.png', None, 'sprites/folk/bedel.png'),
}
FACE_PATH = {'bedel': 'sprites/folk/bedel_face.png'}  # the Year's people keep their faces by their sprites
FACES = {  # (x, y, size) on the 768-tall cut-out
    'gd_magus_varenne': (205, 15, 135),
    'gd_magus_ashcombe': (212, 12, 135),
    'gd_magus_quarrender': (160, 40, 200),
    'gd_guard1': (180, 5, 150),
    'gd_guard2': (250, 12, 110),
    'gd_sky': (150, 10, 200),
    'bedel': (100, 22, 118),
    'gd_charter': (125, 10, 135),
    'gd_ashcombe': (110, 15, 135),
    'gd_varenne': (125, 5, 130),
    'gd_quarrender': (115, 10, 130),
    'gd_harbour': (145, 10, 125),
    'gd_fishwife': (135, 15, 125),
    'gd_crake': (130, 8, 120),
    'gd_apothecary': (86, 5, 130),
    'gd_clerk': (152, 0, 140),
    'gd_hire_vellacourt': (110, 0, 140),
    'gd_hire_ashcombe': (112, 0, 135),
    'gd_hire_varenne': (125, 0, 140),
    'gd_hire_quarrender': (128, 0, 140),
}
# painted magic glowing in a hand: (x, y, x2, y2) in the source picture. Its soft edge blends into the green
# background and comes out teal, so there anything greener than it is red goes
MAGIC = {'gd_hire_vellacourt': (690, 95, 950, 345)}

# the same for pale blue magic, whose wisps are too thin to trim: its edges are turned back from green to blue
COOL = {'gd_hire_quarrender': (690, 50, 965, 320)}


def cool_edges(im, box):
    px = im.load()
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = px[x, y]
            if a and b >= r and g > (r + b) // 2:
                px[x, y] = (r, (r + b) // 2, b, a)
    return im


def strip_halo(im, box):
    px = im.load()
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = px[x, y]
            if a and g > r + 4 and max(r, g, b) > 60:
                px[x, y] = (0, 0, 0, 0)
    return im


def cut(name):
    src, xr, _ = PEOPLE[name]
    im = Image.open(os.path.join(ROOT, src))
    if xr:
        im = im.crop((xr[0], 0, xr[1], im.height))
    im = drop_specks(key_out(im))
    if name in MAGIC:
        im = drop_specks(strip_halo(im, MAGIC[name]))
    if name in COOL:
        im = cool_edges(im, COOL[name])
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    return im


def face_of(fig, name):
    x, y, n = FACES[name]
    face = Image.new('RGBA', (n, n), (24, 20, 30, 255))
    face.alpha_composite(fig.crop((x, y, x + n, y + n)))
    return face.convert('RGB').resize((256, 256), Image.LANCZOS)


def main():
    only = [a for a in sys.argv[1:] if a in PEOPLE]
    figs = {n: cut(n) for n in (only or PEOPLE)}
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        W = sum(f.width for f in figs.values()) + 20 * len(figs)
        sheet = Image.new('RGBA', (W, HEIGHT), (60, 60, 70, 255))
        d = ImageDraw.Draw(sheet)
        x = 0
        for n, f in figs.items():
            sheet.alpha_composite(f, (x, 0))
            fx, fy, s = FACES[n]
            d.rectangle((x + fx, fy, x + fx + s, fy + s), outline=(255, 0, 255), width=3)
            d.text((x + 4, HEIGHT - 14), n, fill=(255, 255, 0))
            x += f.width + 20
        sheet.save(out)
        return
    for n, f in figs.items():
        f.save(os.path.join(ROOT, PEOPLE[n][2]), optimize=True)
        fp = FACE_PATH.get(n)
        if fp:
            face_of(f, n).save(os.path.join(ROOT, fp))
        else:
            face_of(f, n).save(os.path.join(ROOT, 'portraits/small', n + '.jpg'), quality=90)
        print(n, f.size)


if __name__ == '__main__':
    main()
