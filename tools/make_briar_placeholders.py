#!/usr/bin/env python3
"""Stand-in art for the Briar (Sylvara's quest) until the real pieces arrive (docs/art-prompts.md, "The Briar").

  python3 tools/make_briar_placeholders.py [--preview out.png]
draws thorny canes with PIL and writes
  sprites/ruins/briar.png / .json   the map pieces, named phBriar* (the real ones, wdBriar*, come on sheet 55 and
                                    js/wood_map.js uses each as soon as it's cut)
  sprites/briar/<key>.png           thornling and briar_hulk, a Goblin and an Orc Brute recoloured and grown over,
  portraits/small/<key>.jpg         and their faces; left alone once sprites/fighters/source/<key>.png is there
"""

import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S = 3  # drawn this much bigger, then shrunk
CANE = [(58, 34, 44), (74, 42, 50), (46, 30, 36), (88, 52, 52)]
THORN = (196, 168, 140)
LEAF = [(64, 78, 44), (52, 64, 40), (84, 62, 48), (110, 40, 52)]


def canes(d, rnd, x0, y0, x1, h, n, thick=5.0):
    """n arching canes rooted along x0..x1 at y0, up to h high"""
    for _ in range(n):
        a = rnd.uniform(x0, x1)
        b = max(x0, min(x1, a + rnd.uniform(-0.9, 0.9) * (x1 - x0)))
        top = y0 - h * rnd.uniform(0.35, 1.0)
        col = rnd.choice(CANE)
        w0 = thick * rnd.uniform(0.6, 1.15)
        pts = []
        bend = rnd.uniform(-0.25, 0.25) * (x1 - x0)
        for i in range(41):
            t = i / 40
            x = (1 - t) ** 2 * a + 2 * t * (1 - t) * ((a + b) / 2 + bend) + t * t * b
            y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (2 * top - y0) + t * t * (y0 - rnd.uniform(0, 1))
            pts.append((x, y))
        for i in range(40):
            w = w0 * (1 - 0.55 * i / 40)
            (ax, ay), (bx, by) = pts[i], pts[i + 1]
            d.line([ax * S, ay * S, bx * S, by * S], fill=(20, 12, 18, 255), width=int((w + 2.4) * S))
        for i in range(40):
            w = w0 * (1 - 0.55 * i / 40)
            (ax, ay), (bx, by) = pts[i], pts[i + 1]
            d.line([ax * S, ay * S, bx * S, by * S], fill=col + (255,), width=max(1, int(w * S)))
            d.line(
                [(ax - w * 0.2) * S, (ay - w * 0.25) * S, (bx - w * 0.2) * S, (by - w * 0.25) * S],
                fill=tuple(min(255, c + 34) for c in col) + (255,),
                width=max(1, int(w * 0.3 * S)),
            )
            if i % 5 == 2:
                ang = math.atan2(by - ay, bx - ax) + rnd.choice([-1, 1]) * 1.35
                L = w + rnd.uniform(4, 8)
                nx, ny = math.cos(ang), math.sin(ang)
                tx, ty = -ny * 1.8, nx * 1.8
                d.polygon(
                    [
                        ((ax + tx) * S, (ay + ty) * S),
                        ((ax - tx) * S, (ay - ty) * S),
                        ((ax + nx * L) * S, (ay + ny * L) * S),
                    ],
                    fill=THORN + (255,),
                )
            elif i % 7 == 4 and rnd.random() < 0.6:
                r = rnd.uniform(3, 5.5)
                lx, ly = ax + rnd.uniform(-6, 6), ay + rnd.uniform(-6, 4)
                d.ellipse(
                    [(lx - r) * S, (ly - r * 0.6) * S, (lx + r) * S, (ly + r * 0.6) * S],
                    fill=rnd.choice(LEAF) + (255,),
                )


def piece(w, h, draw, seed):
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    draw(ImageDraw.Draw(im), random.Random(seed), w, h, im)
    return im.resize((w, h), Image.LANCZOS)


def clump(n, thick):
    return lambda d, r, w, h, im: canes(d, r, w * 0.1, h - 7, w * 0.9, h - 16, n, thick)


def heart(d, r, w, h, im):
    canes(d, r, w * 0.12, h - 8, w * 0.88, h * 0.5, 9, 6)
    glow = Image.new('RGBA', im.size, (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    cx, cy = w / 2, h * 0.46
    g.ellipse([(cx - 44) * S, (cy - 50) * S, (cx + 44) * S, (cy + 50) * S], fill=(230, 40, 80, 120))
    im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(12 * S)))
    for k, col in enumerate([(52, 14, 28), (120, 22, 44), (176, 34, 58), (232, 84, 92)]):
        rx, ry = 34 - k * 8, 42 - k * 9
        d.ellipse(
            [(cx - rx - k) * S, (cy - ry - 3 * k) * S, (cx + rx - k) * S, (cy + ry - 3 * k) * S],
            fill=col + (255,),
        )
    for a in (-0.7, -0.2, 0.35, 0.8):  # veins
        d.line(
            [cx * S, (cy + 40) * S, (cx + 30 * a) * S, cy * S, (cx + 20 * a) * S, (cy - 34) * S],
            fill=(64, 16, 30, 255),
            width=2 * S,
        )
    canes(d, r, w * 0.2, h - 6, w * 0.8, h * 0.62, 6, 5)


def roots(d, r, w, h, im):
    for _ in range(11):
        x, y, a = w * r.uniform(0.3, 0.7), h * r.uniform(0.35, 0.65), r.uniform(0, 6.28)
        col = r.choice(CANE)
        wd = r.uniform(3, 6)
        for i in range(26):
            a += r.uniform(-0.35, 0.35)
            nx, ny = x + math.cos(a) * 4.6, y + math.sin(a) * 2.6
            if not (6 < nx < w - 6 and 5 < ny < h - 5):
                break
            ww = max(1, wd * (1 - i / 28))
            d.line([x * S, y * S, nx * S, ny * S], fill=(24, 14, 20, 210), width=int((ww + 2) * S))
            d.line([x * S, y * S, nx * S, ny * S], fill=col + (235,), width=max(1, int(ww * S)))
            x, y = nx, ny


def stain(d, r, w, h, im):
    """soured ground: a dark blotch with no edge to it, and dead leaves"""
    m = Image.new('L', im.size, 0)
    g = ImageDraw.Draw(m)
    for _ in range(16):
        x, y, q = w * r.uniform(0.26, 0.74), h * r.uniform(0.3, 0.7), r.uniform(0.1, 0.2)
        g.ellipse(
            [(x - w * q) * S, (y - h * q) * S, (x + w * q) * S, (y + h * q) * S], fill=r.randint(120, 185)
        )
    m = m.filter(ImageFilter.GaussianBlur(9 * S))
    im.paste(Image.merge('RGBA', [Image.new('L', im.size, c) for c in (34, 20, 26)] + [m]))
    for _ in range(26):
        x, y = w * r.uniform(0.2, 0.8), h * r.uniform(0.22, 0.78)
        q = r.uniform(1.5, 3.4)
        d.ellipse(
            [(x - q) * S, (y - q * 0.6) * S, (x + q) * S, (y + q * 0.6) * S], fill=r.choice(LEAF) + (200,)
        )


PIECES = {
    'phBriar1': (190, 130, clump(15, 5)),
    'phBriar2': (150, 170, clump(14, 5.5)),
    'phBriar3': (230, 150, clump(20, 5.5)),
    'phBriarWall': (300, 230, clump(34, 8)),
    'phBriarHeart': (200, 220, heart),
    'phBriarRoots1': (230, 130, roots),
    'phBriarRoots2': (190, 110, roots),
    'phBriarStain1': (250, 170, stain),
    'phBriarStain2': (210, 150, stain),
}


def pieces():
    out, x, H = {}, 4, max(h for _, h, _ in PIECES.values()) + 8
    W = sum(w + 6 for w, _, _ in PIECES.values()) + 8
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for i, (k, (w, h, f)) in enumerate(PIECES.items()):
        sheet.paste(piece(w, h, f, 40 + i), (x, 4))
        out[k] = [x, 4, w, h]
        x += w + 6
    sheet.save(os.path.join(ROOT, 'sprites/ruins/briar.png'), optimize=True)
    json.dump(out, open(os.path.join(ROOT, 'sprites/ruins/briar.json'), 'w'))
    return sheet


def overgrown(src, face, key, tint, k, n, thick, box):
    """a creature of the wood, turned to bark and grown over with thorns"""
    if os.path.exists(os.path.join(ROOT, 'sprites/fighters/source', key + '.png')):
        print('real art for', key, '(tools/cut_fighters.py): left alone')
        return None

    def bark(im):
        im = im.convert('RGBA')
        a = im.getchannel('A')
        g = im.convert('L')
        lo, hi = tint
        lut = [[int(lo[c] + (hi[c] - lo[c]) * min(1, v / 190)) for v in range(256)] for c in range(3)]
        t = Image.merge('RGB', [g.point(lut[c]) for c in range(3)])
        t = Image.blend(im.convert('RGB'), t, k).convert('RGBA')
        t.putalpha(a)
        return t

    im = bark(Image.open(os.path.join(ROOT, 'sprites/forest', src + '.png')))
    w, h = im.size
    lay = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))
    d, r = ImageDraw.Draw(lay), random.Random(key)
    for _ in range(n):  # canes wound over the body
        x, y = w * r.uniform(box[0], box[2]), h * r.uniform(box[1], box[3])
        canes(d, r, x - w * 0.13, y, x + w * 0.13, h * r.uniform(0.05, 0.12), 2, thick)
    lay = lay.resize((w, h), Image.LANCZOS)
    # only over the creature and a little past its outline
    grown = im.getchannel('A').filter(ImageFilter.MaxFilter(13)).point(lambda v: 255 if v > 90 else 0)
    la = Image.composite(lay.getchannel('A'), Image.new('L', (w, h), 0), grown)
    lay.putalpha(la)
    im.alpha_composite(lay)
    im.save(os.path.join(ROOT, 'sprites/briar', key + '.png'), optimize=True)
    f = bark(Image.open(os.path.join(ROOT, 'portraits/small', face + '.jpg'))).convert('RGBA')
    fl = Image.new('RGBA', (f.width * S, f.height * S), (0, 0, 0, 0))
    canes(ImageDraw.Draw(fl), r, 0, f.height + 4, f.width, f.height * 0.3, 6, 7)
    f.alpha_composite(fl.resize(f.size, Image.LANCZOS))
    f.convert('RGB').save(os.path.join(ROOT, 'portraits/small', key + '.jpg'), quality=88)
    return im


def main():
    os.makedirs(os.path.join(ROOT, 'sprites/briar'), exist_ok=True)
    out = [pieces()]
    out.append(
        overgrown(
            'goblin', 'goblin', 'thornling', ((48, 26, 34), (232, 190, 140)), 0.8, 7, 9, (0.2, 0.15, 0.8, 0.9)
        )
    )
    out.append(
        overgrown(
            'orc_bigun',
            'orc_bigun',
            'briar_hulk',
            ((44, 22, 30), (206, 146, 122)),
            0.82,
            13,
            11,
            (0.15, 0.08, 0.85, 0.95),
        )
    )
    if '--preview' in sys.argv:
        ims = [i for i in out if i]
        W = max(ims[0].width, sum(i.width // 2 + 20 for i in ims[1:]))
        p = Image.new('RGB', (W, ims[0].height + 420), (66, 92, 52))
        p.paste(ims[0], (0, 0), ims[0])
        x = 0
        for i in ims[1:]:
            j = i.resize((i.width // 2, i.height // 2))
            p.paste(j, (x, ims[0].height + 10), j)
            x += j.width + 20
        p.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
