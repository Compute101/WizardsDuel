# Corvanthe's district themes for the little explorer: the same tune in a major key, as marches and
# dances, for a child who found the real ones frightening. The adults' themes (corvanthe.py) are
# not touched (nor is battle_theme.py's, which 'battle' stands in for in his fights): this only borrows their tune and arranger.
#
#   python3 tools/music/corvanthe_junior.py [sector ...] [--out DIR]   -> audio/corvanthe/junior/<sector>.mp3
#
# Each loop is the 8-bar tune twice, the second time with another instrument leading and a fuller band.
# Left out on purpose: choir, organ, tolling bells, tremolo, thunder, timpani, drones and the grinding
# semitone in the bass. Kept: each district's own colour (Cindergate's anvil, Frostmarket's sleigh bells,
# the Collegium's clockwork). Not sweet either: it's an adventure, not a nursery.
#
# Needs: mido, numpy, fluidsynth, ffmpeg and FluidR3 (see render.py).
import os, subprocess, sys, tempfile, wave
import numpy as np
import corvanthe as cv
from corvanthe import ALL, EVEN, ODD, END, TOPS

SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
OUT = os.path.join(cv.OUT, 'junior')
SR = 44100
TAIL_BEATS = 8
TARGET_DB = -20.0

MAJOR = {3: 4, 5: 6, 10: 11}  # the Heights' mode: D major, with a C natural in passing
CHORDS = ['D', 'Em', 'D', 'C|A', 'Bm', 'G', 'Em', 'A']

FORGE = [(0, 0, 0.4, 92), (0.5, 2, 0.3, 62), (1, 3, 0.3, 66), (1.5, 0, 0.4, 88)] + [
    (2, 2, 0.3, 62),
    (2.5, 3, 0.3, 66),
    (3, 0, 0.4, 88),
    (3.5, 2, 0.3, 64),
]  # the forge rhythm, 3+3+2
CHOP = [(b, k, 0.25, v) for b in (0.5, 1.5, 2.5, 3.5) for k, v in ((3, 66), (4, 62), (5, 60))]  # off the beat
RUN = [(i * 0.5, k, 0.4, 76 if i % 4 == 0 else 60) for i, k in enumerate([0, 2, 3, 4, 5, 4, 3, 2])]
SPIN = [
    (i * 0.25, k, 0.18, 78 if i % 4 == 0 else 52)
    for i, k in enumerate([0, 2, 3, 2, 1, 2, 3, 2, 0, 2, 3, 2, 1, 2, 4, 3])
]
OOM = dict(beats=(0, 2), dur=0.6, vel=84)
WALK = dict(beats=(0, 1, 2, 3), dur=0.7, vel=74)

MARCH = [
    ('d', 36, 0, 0.3, 74, ALL),
    ('d', 36, 2, 0.3, 66, ALL),
    ('d', 38, 1, 0.2, 54, ALL),
    ('d', 38, 3, 0.2, 58, ALL),
    ('d', 38, 3.5, 0.1, 40, ODD),
]
ROLL = [('d', 38, 2 + i * 0.25, 0.1, 40 + 5 * i, lambda b: b == 7) for i in range(8)]
CLAP = [('d', 54, 1, 0.2, 46, ALL), ('d', 54, 3, 0.2, 52, ALL)]  # tambourine
CYM = [('d', 49, 0, 1, 58, TOPS)]


GALLOP = MARCH + [('d', 38, b + 0.75, 0.1, 40, ALL) for b in range(4)] + [('d', 47, 1.5, 0.2, 56, ALL)]
BATTLE = dict(
    bpm=144,
    shift=0,
    ost=dict(prog=48, oct=12, pat=[(b, k, 0.22, v) for b, k, _, v in FORGE]),
    bass=dict(prog=43, beats=(0, 1.5, 3), dur=0.4, vel=86),
    pad=dict(prog=61, vel=(34, 42), low=57),
)


def two(first, second):
    """The second time through: the same band, with what's different."""
    return [first, dict(first, **second)]


# shift: the key, in semitones above D
JUNIOR = {
    'cindergate': two(  # Fire: the forge at work on a good day. Horn, anvil on the off-beat.
        dict(
            bpm=108,
            shift=0,
            ost=dict(prog=45, oct=12, pat=FORGE),
            bass=dict(prog=32, **OOM),
            pad=dict(prog=48, vel=(40, 48), low=57),
            mel=dict(prog=60, oct=(0, 0), vel=88),
            perc=MARCH + [('p', 14, 74, 3, 0.25, 58, ALL), ('d', 80, 1.5, 0.2, 44, ALL)],
        ),
        dict(
            mel=dict(prog=56, oct=(0, 0), vel=78),
            dbl=dict(prog=60, oct=0, vel=-12, bars=ALL),
            perc=MARCH + ROLL + CYM + [('d', 80, 1.5, 0.2, 50, ALL), ('d', 80, 3.5, 0.2, 44, ALL)],
        ),
    ),
    'heights': two(  # Air: the open sky. Flute over the harp, then the whistle and a skipping drum.
        dict(
            bpm=112,
            shift=0,
            ost=dict(prog=46, oct=24, pat=RUN),
            bass=dict(prog=32, **OOM),
            pad=dict(prog=48, vel=(32, 40), low=60),
            mel=dict(prog=73, oct=(12, 12), vel=86, artic=0.9),
            perc=CLAP,
        ),
        dict(
            mel=dict(prog=40, oct=(12, 0), vel=86),
            dbl=dict(prog=73, oct=12, vel=-10, bars=ALL),
            perc=MARCH + CLAP + CYM,
        ),
    ),
    'spirewatch': two(  # Lightning: a chase. Quick strings, trumpet, snare.
        dict(
            bpm=128,
            shift=3,
            ost=dict(prog=45, oct=24, pat=SPIN),
            bass=dict(prog=32, beats=(0, 1.5, 2, 3.5), dur=0.4, vel=82),
            pad=dict(prog=48, vel=(38, 46), low=57),
            mel=dict(prog=56, oct=(0, 0), vel=80, artic=0.7),
            perc=MARCH + [('d', 42, i + 0.5, 0.1, 36, ALL) for i in range(4)],
        ),
        dict(
            mel=dict(prog=40, oct=(12, 0), vel=88, artic=0.85),
            dbl=dict(prog=56, oct=0, vel=-14, bars=END),
            perc=MARCH + ROLL + CYM + CLAP,
        ),
    ),
    'collegium': two(  # Arcane: the great clock. Wood-block ticks, clarinet, then glockenspiel.
        dict(
            bpm=100,
            shift=-2,
            ost=dict(prog=45, oct=24, pat=RUN),
            bass=dict(prog=32, **OOM),
            pad=dict(prog=48, vel=(34, 42), low=57),
            mel=dict(prog=71, oct=(12, 0), vel=90),
            perc=[
                ('d', 76 if i % 2 == 0 else 77, i * 0.5, 0.1, 46 if i % 2 == 0 else 34, ALL) for i in range(8)
            ],
        ),
        dict(
            mel=dict(prog=60, oct=(0, 0), vel=84),
            dbl=dict(prog=9, oct=12, vel=-18, bars=ALL),
            perc=[('d', 76 if i % 2 == 0 else 77, i * 0.5, 0.1, 44, ALL) for i in range(8)] + MARCH[:4] + CYM,
        ),
    ),
    'drowned': two(  # Water: a shanty. Squeezebox and whistle over a stamping deck.
        dict(
            bpm=112,
            shift=5,
            ost=dict(prog=25, oct=12, pat=CHOP),
            bass=dict(prog=32, **OOM),
            mel=dict(prog=21, oct=(0, 0), vel=84),
            perc=MARCH[:2] + CLAP,
        ),
        dict(
            mel=dict(prog=40, oct=(0, 0), vel=88),
            dbl=dict(prog=72, oct=12, vel=-14, bars=ALL),
            pad=dict(prog=21, vel=(34, 38), low=57),
            perc=MARCH[:2] + CLAP + [('d', 39, 1, 0.2, 40, ALL), ('d', 39, 3, 0.2, 44, ALL)],
        ),
    ),
    'quarry': two(  # Earth: big boots. Tuba and trombone, a pick on stone.
        dict(
            bpm=96,
            shift=-4,
            ost=dict(prog=45, oct=24, pat=CHOP),
            bass=dict(prog=58, **OOM),
            pad=dict(prog=60, vel=(34, 42), low=54),
            mel=dict(prog=57, oct=(0, -12), vel=88, artic=0.85),
            perc=MARCH + [('d', 75, 1, 0.1, 58, ALL), ('d', 75, 3, 0.1, 62, ALL)],
        ),
        dict(
            mel=dict(prog=61, oct=(0, 0), vel=80, artic=0.9),
            perc=MARCH
            + ROLL
            + CYM
            + [('d', 47, 0, 0.3, 62, ALL), ('d', 45, 2, 0.3, 62, ALL), ('d', 75, 3, 0.1, 60, ALL)],
        ),
    ),
    'frostmarket': two(  # Ice: a sleigh ride. Fiddle, plucked strings, sleigh bells.
        dict(
            bpm=116,
            shift=2,
            ost=dict(prog=45, oct=24, pat=RUN),
            bass=dict(prog=32, **OOM),
            pad=dict(prog=48, vel=(34, 42), low=60),
            mel=dict(prog=40, oct=(12, 0), vel=88),
            perc=[('d', 83, i, 0.2, 58 if i % 2 == 0 else 44, ALL) for i in range(4)] + MARCH[:2],
        ),
        dict(
            mel=dict(prog=60, oct=(0, 0), vel=84),
            dbl=dict(prog=73, oct=12, vel=-14, bars=ALL),
            perc=[('d', 83, i * 0.5, 0.2, 56 if i % 2 == 0 else 38, ALL) for i in range(8)] + MARCH[:4] + CYM,
        ),
    ),
    'gloamside': two(  # Dark: creeping about by lamplight, up to no good. Bassoon and plucked strings.
        dict(
            bpm=104,
            shift=-2,
            ost=dict(prog=45, oct=24, pat=CHOP),
            bass=dict(prog=32, **WALK),
            mel=dict(prog=70, oct=(0, -12), vel=94, artic=0.65),
            perc=[('d', 42, i, 0.1, 34, ODD) for i in range(4)]
            + [('d', 37, 1, 0.1, 50, ALL), ('d', 37, 3, 0.1, 54, ALL)],
        ),
        dict(
            mel=dict(prog=71, oct=(12, 0), vel=88, artic=0.8),
            dbl=dict(prog=70, oct=-12, vel=-8, bars=ALL),
            pad=dict(prog=48, vel=(34, 42), low=57),
            perc=MARCH[:2] + [('d', 37, 1, 0.1, 54, ALL), ('d', 37, 3, 0.1, 58, ALL)] + CLAP,
        ),
    ),
    # Star Knights (the Ossuary Crusade, js/catacomb.js): a bold march of brass and snare for the lance, then a
    # sneaking verse by lantern, then everybody.
    'crusade': [
        dict(
            bpm=112,
            shift=3,
            ost=dict(prog=45, oct=12, pat=FORGE),
            bass=dict(prog=58, **OOM),
            pad=dict(prog=48, vel=(36, 44), low=57),
            mel=dict(prog=56, oct=(0, 0), vel=84, artic=0.85),
            perc=MARCH + CYM,
        ),
        dict(
            bpm=112,
            shift=3,
            ost=dict(prog=45, oct=24, pat=CHOP),
            bass=dict(prog=32, **WALK),
            mel=dict(prog=71, oct=(12, 0), vel=92, artic=0.75),
            perc=[('d', 37, 1, 0.1, 50, ALL), ('d', 37, 3, 0.1, 54, ALL)] + CLAP + ROLL,
        ),
        dict(
            bpm=112,
            shift=5,
            ost=dict(prog=45, oct=24, pat=RUN),
            bass=dict(prog=58, **OOM),
            pad=dict(prog=61, vel=(34, 42), low=57),
            mel=dict(prog=60, oct=(0, 0), vel=90),
            dbl=dict(prog=9, oct=12, vel=-18, bars=ALL),
            perc=MARCH + ROLL + CYM + CLAP,
        ),
    ],
    # his fights, everywhere: the battle theme's job (the forge rhythm, horns, trumpets, snare), as a gallop. In
    # place of its choir, tremolo and lone great drum, a light-footed turn on fiddle and plucked strings.
    'battle': [
        dict(  # the horns ride in
            BATTLE,
            mel=dict(prog=60, oct=(0, 0), vel=94),
            perc=GALLOP + CYM,
        ),
        dict(  # the trumpets join them
            BATTLE,
            mel=dict(prog=56, oct=(0, 0), vel=86, artic=0.85),
            dbl=dict(prog=40, oct=12, vel=-8, bars=ALL),
            perc=GALLOP + ROLL + CYM,
        ),
        dict(  # on tiptoe
            BATTLE,
            shift=3,
            ost=dict(prog=45, oct=24, pat=RUN),
            pad=None,
            mel=dict(prog=40, oct=(0, 0), vel=94, artic=0.8),
            perc=MARCH[:2] + CLAP + ROLL,
        ),
        dict(  # everybody
            BATTLE,
            shift=5,
            mel=dict(prog=61, oct=(0, 0), vel=88, artic=0.92),
            dbl=dict(prog=40, oct=12, vel=-8, bars=ALL),
            perc=GALLOP + ROLL + CYM + CLAP,
        ),
    ],
}


def midi(cfg, seed):
    """One time through, by corvanthe.py's own arranger, moved into its key."""
    cv.SECTORS['_junior'] = dict(dict(pc=MAJOR, chords=CHORDS, sparkle=None), **cfg)
    mid = cv.build('_junior', seed)
    del cv.SECTORS['_junior']
    for tr in mid.tracks:
        for m in tr:
            if m.type in ('note_on', 'note_off') and m.channel != 9:
                m.note = max(0, min(127, m.note + cfg['shift']))
        tr[-1].time += TAIL_BEATS * cv.TPB
    return mid


def play(mid, tmp):
    mpath, raw = os.path.join(tmp, 't.mid'), os.path.join(tmp, 'raw.wav')
    mid.save(mpath)
    subprocess.run(
        ['fluidsynth', '-ni', '-g', '0.5', '-r', str(SR), '-F', raw, SF2, mpath],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    w = wave.open(raw)
    return (
        np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768
    )


def render(name, out_dir):
    cfgs = JUNIOR[name]
    one = int(round(cv.BARS * 4 * 60 / cfgs[0]['bpm'] * SR))
    out = np.zeros((one * len(cfgs), 2), np.float32)
    with tempfile.TemporaryDirectory() as tmp:
        for i, cfg in enumerate(cfgs):
            a = play(midi(cfg, 7 + i), tmp)[: len(out)]
            # each time's echo runs on into the next, and the last one's into the start: no seam
            np.add.at(out, (i * one + np.arange(len(a))) % len(out), a)
        out *= 10 ** (TARGET_DB / 20) / np.sqrt((out**2).mean())
        out = np.where(
            np.abs(out) > 0.7, np.sign(out) * (0.7 + 0.2 * np.tanh((np.abs(out) - 0.7) / 0.2)), out
        )
        loop = os.path.join(tmp, 'loop.wav')
        o = wave.open(loop, 'wb')
        o.setnchannels(2)
        o.setsampwidth(2)
        o.setframerate(SR)
        o.writeframes((out * 32767).astype(np.int16).tobytes())
        o.close()
        os.makedirs(out_dir, exist_ok=True)
        path = os.path.join(out_dir, name + '.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', loop, '-b:a', '128k', path], check=True)
    print('%-12s %5.1f s  peak %.2f' % (name, len(out) / SR, np.abs(out).max()))


if __name__ == '__main__':
    args = sys.argv[1:]
    out_dir = OUT
    if '--out' in args:
        i = args.index('--out')
        out_dir = args[i + 1]
        del args[i : i + 2]
    for n in args or JUNIOR:
        render(n, out_dir)
