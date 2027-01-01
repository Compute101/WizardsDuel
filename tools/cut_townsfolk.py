#!/usr/bin/env python3
"""Townsfolk drawn by the user, one figure a picture on flat green (sprites/folk/source/<id>.png):
Wrenford's way-pointers (`FOLK.guide_*`), the ostler, Hollowmere's market folk (`hm_*`), and the
University Year's people (Wil and Nell Ashby, Dr Ashgrove, the hooded figure, the Boxing
Club's four boxers, the townie, the college porter, Mrs Pegg, Squop and the Senior Proctor) and Anvilmoot's badger folk (`am_*`: the Badgermaster, a groom, a
badger rider, the Thane) and Gilden's householders (`gd_h_*`). Keyed out like
the hero figures (tools/cut_hero_figures.py's key_out / drop_specks), cropped, 768 px tall, facing right,
feet on the bottom edge, into sprites/folk/<id>.png; plus each one's face for the dialog box
(portraits/small/<id>.jpg, 256 x 256, from FACES).

    python3 tools/cut_townsfolk.py [id ...]           # writes the sprites and faces (all, or those named)
    python3 tools/cut_townsfolk.py --preview out.png  # side by side, with their face boxes
"""

import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/folk/source')
OUT = os.path.join(ROOT, 'sprites/folk')
FACE_OUT = os.path.join(ROOT, 'portraits/small')
HEIGHT = 768

# face square (x, y, size) in the 768-tall cut-out, set by hand (check with --preview)
FACES = {
    'guide_tull': (165, 15, 150),
    'guide_dilly': (102, 18, 140),
    'guide_nan': (98, 138, 128),
    'guide_hob': (140, 20, 140),
    'guide_sparrow': (140, 16, 140),
    'guide_wat': (110, 16, 140),
    'guide_kettle': (114, 18, 140),
    'guide_ned': (110, 14, 140),
    'ostler': (92, 0, 130),
    'hm_factor': (124, 0, 130),
    'hm_carter': (164, 0, 130),
    'hm_pies': (100, 4, 130),
    'hm_smith': (190, 10, 150),
    'hm_tin': (225, 28, 150),
    'wil': (115, 6, 130),
    'nell': (108, 8, 130),
    'ashgrove': (97, 0, 130),
    'hooded': (320, 60, 190),
    'boxer_horace': (257, 0, 140),
    'boxer_meg': (170, 0, 130),
    'boxer_tolley': (132, 0, 130),
    'boxer_jem': (100, 0, 130),
    'townie': (192, 5, 130),
    'college_porter': (209, 120, 140),
    'landlady': (156, 0, 140),
    'squop': (172, 34, 140),
    'proctor': (141, 6, 140),
    'am_badgermaster': (240, 18, 180),
    'am_groom': (210, 25, 180),
    'am_rider': (250, 35, 175),
    'am_thane': (300, 20, 175),
    'gd_h_gavell': (198, 0, 140),
    'gd_h_fipps': (128, 0, 155),
    'gd_h_tallow': (80, 0, 150),
    'gd_h_bell': (70, 0, 150),
    'gd_h_tench': (162, 0, 152),
    'gd_h_nance': (92, 0, 168),
    'gd_h_kit': (178, 0, 152),
    'gd_h_love': (120, 0, 156),
    'gd_h_daube': (96, 0, 190),
    'gd_h_tansy': (112, 0, 190),
    'gd_h_quibley': (92, 0, 196),
    'gd_h_penn': (73, 0, 172),
    'gd_h_boy': (93, 0, 155),
    'gd_h_annis': (70, 0, 184),
    'gd_h_noll': (176, 0, 199),
    'gd_h_pinch': (54, 0, 180),
    'gd_h_dot': (138, 0, 188),
    'gd_h_tib': (43, 0, 216),
    'gd_h_pry': (172, 0, 212),
}

# a ghost painted see-through lets the green background show in him: there green is brought down to the
# level of his blue
GHOSTS = {'gd_h_tallow'}


def ungreen(im):
    r, g, b, a = im.split()
    return Image.merge('RGBA', (r, ImageChops.darker(g, b), b, a))


# loose curls and stray hairs, a pixel or two wide, take up the green behind them: near the outline, olive
# there is brought back to brown
STRAYS = {
    'gd_h_kit',
    'gd_h_nance',
    'gd_h_love',
    'gd_h_daube',
    'gd_h_tansy',
    'gd_h_penn',
    'gd_h_boy',
    'gd_h_annis',
    'gd_h_dot',
}


WHITE_STRAYS = {
    'gd_h_quibley',
    'gd_h_noll',
    'gd_h_pry',
}  # the same for white hair, back to the cream of the rest
BLACK_STRAYS = {'gd_h_tib'}  # and for black hair


def white_strays(im):
    near = im.getchannel('A').filter(ImageFilter.MinFilter(9)).load()
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and not near[x, y] and g > 0.93 * r and g > 1.25 * b and g > 30:
                v = max(r, g)
                px[x, y] = (v, round(v * 0.91), round(v * 0.77), a)
    return im


def black_strays(im):
    near = im.getchannel('A').filter(ImageFilter.MinFilter(9)).load()
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and not near[x, y] and g > r and g > b and g < 110:
                v = min(r, g)
                px[x, y] = (v, round(v * 0.9), round(v * 0.9), a)
    return im


def brown_strays(im):
    near = im.getchannel('A').filter(ImageFilter.MinFilter(9)).load()  # 0 within 4 px of the outline
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and not near[x, y] and g > 0.8 * r and g > 1.5 * b and g > 30:
                r = max(r, g)
                px[x, y] = (r, round(r * 0.6), min(b, round(r * 0.4)), a)
    return im


# pale cloth the background has soaked into, which keying out would eat holes in: its outline on the source
# picture, inside which green is painted back to cream first (the end of Ottoline's headscarf)
GREENED = {'gd_h_daube': [(287, 259), (315, 257), (307, 269), (313, 273), (303, 283), (273, 292), (277, 282)]}


def cream(im, outline):
    im = im.convert('RGBA')
    inside = Image.new('L', im.size)
    ImageDraw.Draw(inside).polygon(outline, fill=255)
    x0, y0, x1, y1 = inside.getbbox()
    px, within = im.load(), inside.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if within[x, y] and g > 0.9 * r and g > 1.2 * b:
                v = max(r, g)
                px[x, y] = (v, round(v * 0.84), round(v * 0.68), a)
    return im


# teal clothes: keying out takes the green out of them too, so away from the outline they're put back
TEALS = {'gd_h_tansy'}


def teal_back(keyed, source):
    inside = keyed.getchannel('A').filter(ImageFilter.MinFilter(9)).load()  # over 4 px from the outline
    px, was = keyed.load(), source.convert('RGB').load()
    for y in range(keyed.height):
        for x in range(keyed.width):
            r, g, b = was[x, y]
            if inside[x, y] and b > 0.7 * g:  # the background's own green has no blue in it
                px[x, y] = (r, g, b, 255)
    return keyed


def cut(name):
    im = Image.open(os.path.join(SRC, name + '.png'))
    if name in GREENED:
        im = cream(im, GREENED[name])
    source = im
    im = drop_specks(key_out(im))
    if name in TEALS:
        im = teal_back(im, source)
    if name in GHOSTS:
        im = ungreen(im)
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    if name in STRAYS:
        im = brown_strays(im)
    if name in WHITE_STRAYS:
        im = white_strays(im)
    if name in BLACK_STRAYS:
        im = black_strays(im)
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
