#!/usr/bin/env python3
"""Which pixels of the Stoneheart Delve's crew are hair and which are skin, so js/crew_looks.js can give each
dwarf colours of their own. The user painted them by hand over the finished figures (colour alone can't tell a
beard from leather or straw): sprites/mine/source/marks/<trade>_<m|f>.png, red hair, green skin, at the crew
file's own size. The brush left dark shading and bright glints unmarked, so each mark is grown a few pixels
into those here, giving sprites/mine/crew/<trade>_<m|f>_look.png (same colours).

    python3 tools/cut_crew_masks.py                      # all of them
    python3 tools/cut_crew_masks.py --marks list.jsonl   # first take new marks from the painting page's
                                                         # database (one document a line: id, data {w, h, hair, skin})

If a crew figure is cut again (tools/cut_mine_crew.py) at another size, its marks have to be painted again.
"""

import base64, glob, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
CREW = os.path.join(ROOT, 'sprites/mine/crew')
MARKS = os.path.join(ROOT, 'sprites/mine/source/marks')
GROW = {'hair': 3, 'skin': 6}  # how far a mark may spread into its own shading, px


def save(path, hair, skin):
    out = np.zeros(hair.shape, np.uint8)
    out[hair], out[skin] = 1, 2
    im = Image.fromarray(out, 'P')
    im.putpalette([0, 0, 0, 255, 0, 0, 0, 255, 0])
    im.save(path, optimize=True, transparency=0)


def take(path):
    """The painting page's documents: 1 bit a pixel, row by row, the highest bit first."""
    os.makedirs(MARKS, exist_ok=True)
    for line in open(path):
        if not line.startswith('{'):
            continue
        d = json.loads(line)
        if 'hair' not in d.get('data', {}):
            continue
        name, q = os.path.basename(d['id']), d['data']
        w, h = q['w'], q['h']
        bits = [
            np.unpackbits(np.frombuffer(base64.b64decode(q[k]), np.uint8))[: w * h].reshape(h, w) > 0
            for k in ('hair', 'skin')
        ]
        save(os.path.join(MARKS, name + '.png'), *bits)


def around(m):
    """How many of a pixel's eight neighbours are in the mask."""
    p = np.pad(m.astype(np.uint8), 1)
    h, w = m.shape
    return sum(
        p[1 + dy : 1 + dy + h, 1 + dx : 1 + dx + w] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy
    )


def specks(m, most):
    """The patches of a mask of up to `most` pixels, each a list of (y, x)."""
    left = set(zip(*(v.tolist() for v in np.nonzero(m))))
    while left:
        patch = [left.pop()]
        for y, x in patch:
            for q in ((y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)):
                if q in left:
                    left.remove(q)
                    patch.append(q)
        if len(patch) <= most:
            yield patch


def grow(name):
    a = np.array(Image.open(os.path.join(CREW, name + '.png')).convert('RGBA'))
    marks = np.array(Image.open(os.path.join(MARKS, name + '.png')).convert('RGB'))
    if marks.shape[:2] != a.shape[:2]:
        sys.exit(f'{name}: the marks are {marks.shape[:2]}, the figure {a.shape[:2]}: paint it again')
    hair, skin = marks[..., 0] > 128, marks[..., 1] > 128
    solid = a[..., 3] > 0
    rgb = a[..., :3].astype(float) / 255
    hi, lo = rgb.max(2), rgb.min(2)
    sat = (hi - lo) / np.maximum(hi, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where((r >= g) & (g >= b) & (hi > lo), 60 * (g - b) / np.maximum(hi - lo, 1e-6), 999)
    # skin in shadow is a deep, strong orange-brown; the figures' black outlines stop it spreading further
    shade = solid & (hue > 6) & (hue < 33) & (sat > 0.35) & (hi > 0.24)
    for _ in range(GROW['skin']):
        skin |= shade & ~hair & (around(skin) >= 2)
    strand = solid & (hue > 4) & (hue < 36) & (sat > 0.4) & (hi > 0.12)
    for _ in range(GROW['hair']):
        hair |= strand & ~skin & (around(hair) >= 3)
    # glints and specks inside a mark: whatever is nearly surrounded by it (not the eyes: they're bigger)
    for _ in range(2):
        hair |= solid & ~skin & (around(hair) >= 6)
        skin |= solid & ~hair & (around(skin) >= 6) & (hi > 0.3)
    # the painted glints are pale gold: a small patch with a mark nearly all round it is part of that mark
    for patch in specks(solid & ~hair & ~skin & (hue < 60) & (sat > 0.12) & (hi > 0.5), 45):
        ring = {(y + dy, x + dx) for y, x in patch for dy in (-1, 0, 1) for dx in (-1, 0, 1)} - set(patch)
        ring = [q for q in ring if 0 <= q[0] < a.shape[0] and 0 <= q[1] < a.shape[1]]
        for m in (hair, skin):
            if sum(m[q] for q in ring) >= 0.75 * len(ring):
                for q in patch:
                    m[q] = True
    save(os.path.join(CREW, name + '_look.png'), hair, skin)
    print(f'{name}: hair {hair.sum()}, skin {skin.sum()}')


if __name__ == '__main__':
    if '--marks' in sys.argv:
        take(sys.argv[sys.argv.index('--marks') + 1])
    for f in sorted(glob.glob(os.path.join(MARKS, '*.png'))):
        grow(os.path.basename(f)[:-4])
