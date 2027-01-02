"""The Delve's craft-room props: copies the pieces js/mine_art.js dresses its workshops with (DRESS) out of Explore's
big sheets into one small one, sprites/mine/dressing.png + .json (name -> [x, y, w, h]), so that opening the Delve
doesn't fetch seven whole sheets for them. Re-run after adding a piece here or re-cutting its sheet:
    python3 tools/pack_mine_dressing.py
"""

import json
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RUINS = os.path.join(ROOT, 'sprites', 'ruins')
OUT = os.path.join(ROOT, 'sprites', 'mine', 'dressing')
MAX = 200  # the longest side kept: a tile is never drawn much bigger than this
WIDE = 1000
PIECES = {
    'ruins2': ['sacks', 'barrel3', 'planksPile', 'blocks1', 'crate5'],
    'ruins11': ['cupboard', 'washtub', 'pantry'],
    'ruins12': ['jarShelf', 'herbs', 'crystalDisplay', 'bookPile', 'readingDesk', 'lectern', 'strongbox'],
    'ruins23': ['bellowsGreat', 'chainHoist', 'crucibleHoist', 'slagHeap3'],
    'ruins32': ['timberStack', 'ropeCoils'],
    'ruins42': ['amCartCoal', 'amAleBarrels', 'amOreCrates'],
    'ruins44': ['amWeaponRack', 'amAleTap', 'amOreCabinet'],
}


def main():
    cut = []
    for sheet, names in PIECES.items():
        im = Image.open(os.path.join(RUINS, sheet + '.png')).convert('RGBA')
        with open(os.path.join(RUINS, sheet + '.json')) as f:
            rects = json.load(f)
        for n in names:
            x, y, w, h = rects[n][:4]
            c = im.crop((x, y, x + w, y + h))
            c.thumbnail((MAX, MAX), Image.LANCZOS)
            cut.append((n, c))
    cut.sort(key=lambda q: -q[1].height)
    at, x, y, row = {}, 0, 0, 0
    for n, c in cut:
        if x + c.width > WIDE:
            x, y, row = 0, y + row + 2, 0
        at[n] = [x, y, c.width, c.height]
        x += c.width + 2
        row = max(row, c.height)
    sheet = Image.new('RGBA', (WIDE, y + row), (0, 0, 0, 0))
    for n, c in cut:
        sheet.paste(c, tuple(at[n][:2]))
    sheet.quantize(256, method=Image.Quantize.FASTOCTREE).save(OUT + '.png', optimize=True)
    with open(OUT + '.json', 'w') as f:
        json.dump(at, f, indent=0)
        f.write('\n')
    print(len(at), 'pieces,', sheet.size, os.path.getsize(OUT + '.png') // 1024, 'KB')


main()
