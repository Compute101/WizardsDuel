#!/usr/bin/env python3
"""Ability icons for the spell wheels, from the user's image-generator pictures.

One picture per wizard, sprites/icons/abilities/source/<wizard key>.png: that wizard's three abilities
as three emblems in a row on a flat background (pure green, or magenta for a wizard whose
abilities are green), left to right in the order of their spells in characters.json
(docs/art-prompts.md, "Ability icons", has a prompt per wizard). This keys out the green (and pulls its
spill back off the edges), splits the row at its empty columns, crops each emblem, centres it on a
transparent square and writes sprites/icons/abilities/<spell id>.png (ICON px), then index.json: the
ids that have an icon. The wheels (WheelArt in js/wheel_art.js, slotLook / the spell book in js/duel/ui/wheel.js)
show an icon as soon as its id is in index.json; until then the element's line icon with a gold star.

    python3 tools/cut_ability_icons.py [wizard ...] [--preview out.png] [--src DIR] [--out DIR]
"""

import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
ICON = 128  # px square; drawn at about 26 px on the wheel, 2× and more on high-density screens
PAD = 0.06  # empty margin round the emblem, as a share of the square


def args():
    a = sys.argv[1:]
    opt = {
        'preview': None,
        'src': os.path.join(ROOT, 'sprites/icons/abilities/source'),
        'out': os.path.join(ROOT, 'sprites/icons/abilities'),
        'only': [],
    }
    i = 0
    while i < len(a):
        if a[i] in ('--preview', '--src', '--out'):
            opt[a[i][2:]] = a[i + 1]
            i += 2
        else:
            opt['only'].append(a[i])
            i += 1
    return opt


def spells_of(key):
    chars = json.load(open(os.path.join(ROOT, 'characters.json')))
    c = chars.get(key)
    if not c:
        return None
    return [s['id'] for s in c.get('spells', []) if 'el' in s]


def key_out(im):
    """Keys out the flat background, whatever its colour: green for most sheets, magenta for wizards whose
    abilities are green (BG_MAGENTA in the prompts). The colour is read from the four corners."""
    a = np.asarray(im.convert('RGBA')).astype(np.int32)
    H, W = a.shape[:2]
    k = max(4, min(H, W) // 40)
    corners = np.concatenate(
        [
            a[:k, :k, :3].reshape(-1, 3),
            a[:k, -k:, :3].reshape(-1, 3),
            a[-k:, :k, :3].reshape(-1, 3),
            a[-k:, -k:, :3].reshape(-1, 3),
        ]
    )
    bg = np.median(corners, axis=0)
    dist = np.sqrt(((a[..., :3] - bg) ** 2).sum(axis=-1))
    a[..., 3] = np.where(dist < 90, 0, np.where(dist < 140, (dist - 90) * 255 // 50, a[..., 3]))
    # spill: an edge pixel tinted by the background loses that tint
    edge = (dist >= 90) & (dist < 180)
    if bg[1] > bg[0] and bg[1] > bg[2]:  # green background
        a[..., 1] = np.where(edge, np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2])), a[..., 1])
    elif bg[0] > bg[1] and bg[2] > bg[1]:  # magenta background
        lim = a[..., 1] + 30
        a[..., 0] = np.where(edge, np.minimum(a[..., 0], np.maximum(lim, a[..., 2] - 40)), a[..., 0])
    return a.astype(np.uint8)


def drop_specks(alpha, min_px):
    """Columns are split on what's left, so stray dots of unkeyed green-ish noise go first. Worked on a
    quarter-size mask (pure Python is slow on a whole picture), then scaled back up."""
    from collections import deque

    F = 4
    H, W = alpha.shape
    h, w = (H + F - 1) // F, (W + F - 1) // F
    padded = np.zeros((h * F, w * F), dtype=bool)
    padded[:H, :W] = alpha > 40
    on = padded.reshape(h, F, w, F).any(axis=(1, 3))
    seen = np.zeros_like(on)
    keep = np.zeros_like(on)
    small = max(2, min_px // (F * F))
    for y in range(h):
        for x in range(w):
            if on[y, x] and not seen[y, x]:
                q = deque([(y, x)])
                seen[y, x] = True
                blob = []
                while q:
                    cy, cx = q.popleft()
                    blob.append((cy, cx))
                    for ny in (cy - 1, cy, cy + 1):
                        for nx in (cx - 1, cx, cx + 1):
                            if 0 <= ny < h and 0 <= nx < w and on[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True
                                q.append((ny, nx))
                if len(blob) >= small:
                    ys, xs = zip(*blob)
                    keep[list(ys), list(xs)] = True
    return np.repeat(np.repeat(keep, F, axis=0), F, axis=1)[:H, :W]


def split_runs(cols, n):
    """Runs of filled columns; small or extra runs merge into their nearest neighbour until there are n."""
    runs, start = [], None
    for x, v in enumerate(cols):
        if v and start is None:
            start = x
        if not v and start is not None:
            runs.append([start, x])
            start = None
    if start is not None:
        runs.append([start, len(cols)])
    while len(runs) > n:  # merge across the smallest gap
        gaps = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]
        i = gaps.index(min(gaps))
        runs[i] = [runs[i][0], runs[i + 1][1]]
        del runs[i + 1]
    if len(runs) < n and runs:  # touching emblems: cut the whole span evenly
        x0, x1 = runs[0][0], runs[-1][1]
        w = (x1 - x0) / n
        runs = [[int(x0 + i * w), int(x0 + (i + 1) * w)] for i in range(n)]
    return runs


def square(part):
    ys, xs = np.nonzero(part[..., 3] > 10)
    if not len(ys):
        return None
    crop = part[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    h, w = crop.shape[:2]
    side = int(max(h, w) / (1 - 2 * PAD))
    canvas = np.zeros((side, side, 4), dtype=np.uint8)
    oy, ox = (side - h) // 2, (side - w) // 2
    canvas[oy : oy + h, ox : ox + w] = crop
    return Image.fromarray(canvas, 'RGBA').resize((ICON, ICON), Image.LANCZOS)


def cut(path, ids, out):
    a = key_out(Image.open(path))
    H, W = a.shape[:2]
    keep = drop_specks(
        a[..., 3], max(200, (H * W) // 2000)
    )  # anything under 1/2000 of the picture is a speck
    a[..., 3] = np.where(keep, a[..., 3], 0)
    cols = (a[..., 3] > 10).sum(axis=0) > max(2, H // 200)
    runs = split_runs(list(cols), len(ids))
    made = []
    for sid, (x0, x1) in zip(ids, runs):
        im = square(a[:, x0:x1])
        if im is None:
            print('  ', sid, ': nothing found')
            continue
        im.save(os.path.join(out, sid + '.png'))
        made.append(sid)
    return made


def main():
    o = args()
    os.makedirs(o['out'], exist_ok=True)
    if not os.path.isdir(o['src']):
        print('no source folder', o['src'])
        return
    for f in sorted(os.listdir(o['src'])):
        key, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp') or (o['only'] and key not in o['only']):
            continue
        ids = spells_of(key)
        if not ids:
            print(f, ': not a wizard in characters.json, skipped')
            continue
        made = cut(os.path.join(o['src'], f), ids, o['out'])
        print(key, '→', ', '.join(made))
    have = sorted(os.path.splitext(f)[0] for f in os.listdir(o['out']) if f.endswith('.png'))
    json.dump(have, open(os.path.join(o['out'], 'index.json'), 'w'), indent=1)
    print(len(have), 'icons in index.json')
    if o['preview'] and have:
        n = len(have)
        per = 8
        sheet = Image.new('RGBA', (per * (ICON + 8), ((n + per - 1) // per) * (ICON + 8)), (24, 16, 40, 255))
        for i, sid in enumerate(have):
            im = Image.open(os.path.join(o['out'], sid + '.png'))
            sheet.alpha_composite(im, ((i % per) * (ICON + 8) + 4, (i // per) * (ICON + 8) + 4))
        sheet.save(o['preview'])
        print('preview', o['preview'])


if __name__ == '__main__':
    main()
