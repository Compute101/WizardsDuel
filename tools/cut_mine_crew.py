#!/usr/bin/env python3
"""The Stoneheart Delve's crew, drawn by the user: a man (left) and a woman (right) of one trade to a picture,
on flat green (sprites/mine/source/crew_<trade>.png). Keyed out like the hero figures, split at the empty
columns between the two, and scaled together so she stays a little shorter than he is: each is HEIGHT tall
with the feet on the bottom edge, in 256 colours (a crew is up to twenty dwarves, so the files are kept
small), into sprites/mine/crew/<trade>_<m|f>.png.

    python3 tools/cut_mine_crew.py [trade ...]        # all, or those named
    python3 tools/cut_mine_crew.py --preview out.png  # and a sheet of every one, on grey
"""

import glob, os, sys
from multiprocessing import Pool
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from cut_hero_figures import key_out, drop_specks

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'sprites/mine/source')
OUT = os.path.join(ROOT, 'sprites/mine/crew')
HEIGHT = 512


def split_at(im):
    """The middle of the widest run of empty columns in the picture's middle half."""
    a = im.getchannel('A')
    best, run = (0, im.width // 2), 0
    for x in range(im.width // 4, im.width * 3 // 4):
        run = run + 1 if not a.crop((x, 0, x + 1, im.height)).getbbox() else 0
        best = max(best, (run, x - run // 2))
    return best[1]


def cut(trade):
    im = drop_specks(key_out(Image.open(os.path.join(SRC, f'crew_{trade}.png'))), keep=40)
    x = split_at(im)
    pair = [
        p.crop(p.getbbox()) for p in (im.crop((0, 0, x, im.height)), im.crop((x, 0, im.width, im.height)))
    ]
    k = HEIGHT / max(p.height for p in pair)
    for sex, p in zip('mf', pair):
        p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        hard = p.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
        out = Image.new('RGBA', (p.width, HEIGHT), (0, 0, 0, 0))
        out.paste(p, (0, HEIGHT - p.height), hard)
        out.putalpha(out.getchannel('A').point(lambda v: 255 if v else 0))
        out.quantize(256, Image.Quantize.FASTOCTREE).save(
            os.path.join(OUT, f'{trade}_{sex}.png'), optimize=True
        )
    return trade


def main():
    args = sys.argv[1:]
    preview = None
    if '--preview' in args:
        i = args.index('--preview')
        preview = args[i + 1]
        del args[i : i + 2]
    trades = args or sorted(os.path.basename(f)[5:-4] for f in glob.glob(os.path.join(SRC, 'crew_*.png')))
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as pool:
        for t in pool.imap(cut, trades):
            print(t)
    if preview:
        ims = [Image.open(os.path.join(OUT, f'{t}_{s}.png')).convert('RGBA') for t in trades for s in 'mf']
        w, cols = max(i.width for i in ims) + 10, 8
        sheet = Image.new('RGBA', (w * cols, HEIGHT * -(-len(ims) // cols)), (90, 90, 100, 255))
        for n, i in enumerate(ims):
            sheet.alpha_composite(i, (n % cols * w, n // cols * HEIGHT))
        sheet.convert('RGB').resize((sheet.width // 2, sheet.height // 2)).save(preview)


if __name__ == '__main__':
    main()
