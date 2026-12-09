#!/usr/bin/env python3
"""King Badgers and the deep dwarves' giant mole, drawn by the user on flat green
(sprites/badgers/source/<id>.png: soot, smoke, tinder, cub, wild, mole; docs/badger-design.md).

Keyed out like the hero figures (tools/cut_hero_figures.py's key_out / drop_specks) and cropped, facing right,
feet on the bottom edge, into sprites/badgers/<id>.png. They are NOT resized to one height: all six sources were
drawn on the same 1536 x 1024 canvas, so they're kept at one common scale (`SCALE`) and a cub stays smaller than a
grown badger. sprites/badgers/badgers.json gives each one's size and `rel`, its height against a grown Soot's
(for drawing them to scale beside each other).

    python3 tools/cut_badgers.py [id ...]           # writes the sprites and badgers.json (all, or those named)
    python3 tools/cut_badgers.py --preview out.png  # side by side on one baseline
"""

import json, os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/badgers/source')
OUT = os.path.join(ROOT, 'sprites/badgers')
SCALE = 0.75  # one scale for all, so their sizes stay true to each other

# what each picture is (the three patterns are drawn in greys for recolouring by coat; docs/badger-design.md)
WHAT = {
    'soot': 'King Badger, Soot pattern (strong: work)',
    'smoke': 'King Badger, Smoke pattern (swift: battle)',
    'tinder': 'King Badger, Tinder pattern (clever: a noble mount)',
    'cub': 'King Badger cub',
    'wild': 'wild Spine King Badger (a boss)',
    'mole': "the deep dwarves' giant mole, with a rider",
}


def cut(name):
    im = drop_specks(key_out(Image.open(os.path.join(SRC, name + '.png'))), keep=12)
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    return im.crop(im.getbbox())


def main():
    only = [a for a in sys.argv[1:] if not a.startswith('-') and a in WHAT]
    idx_path = os.path.join(OUT, 'badgers.json')
    idx = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
    outs = []
    for name in WHAT:
        if only and name not in only:
            continue
        im = cut(name)
        im.save(os.path.join(OUT, name + '.png'), optimize=True)
        idx[name] = {'w': im.width, 'h': im.height, 'what': WHAT[name]}
        outs.append(im)
        print(name, im.size)
    ref = idx.get('soot', {}).get('h')
    if ref:
        for v in idx.values():
            v['rel'] = round(v['h'] / ref, 3)
    with open(idx_path, 'w') as f:
        json.dump(idx, f, indent=1)
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        W = sum(o.width + 20 for o in outs)
        H = max(o.height for o in outs)
        sheet = Image.new('RGBA', (W, H), (60, 70, 60, 255))
        x = 0
        for o in outs:
            sheet.alpha_composite(o, (x, H - o.height))
            x += o.width + 20
        sheet.convert('RGB').resize((W // 3, H // 3)).save(out)


if __name__ == '__main__':
    main()
