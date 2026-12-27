# Hollowmere: the last safe market before Corvanthe, a town theme that loops.
#   python3 tools/music/hollowmere.py [--midi] [--check] [--x3]  -> audio/hollowmere_theme.mid / .mp3
#
# A boom town with a dead half: the west bank is all stalls, carts and traders, the east bank empty houses.
# An original tune in C with a flat seventh (C mixolydian), 112 bpm, for street instruments: a hammered
# dulcimer, fiddle, whistle, squeezebox and guitar, not Gilden's brass and harpsichord.
#
#   M  Setting Out Stalls  bars 0-7    dulcimer and guitar, the tune on a whistle
#   D  Market Day          bars 8-15   fiddle and squeezebox take it up, hand drums and tambourine
#   N  Traders' Row        bars 16-23  A minor: the Anvilfells dwarves stamp it out on bassoon and tuba over
#                                      an anvil; the Varg answer on horn over a drone
#   E  Over the River      bars 24-31  the dead bank: the crowd stops, the harp is the water, and a cor
#                                      anglais plays the opening of the Corvanthe theme
#   B  The Banner Bridge   bars 32-35  strings climb back towards the noise
#   F  Full Market         bars 36-43  everyone, a counter-tune in the horn
#   C  Shutters            bars 44-47  the dulcimer alone, G to turn back to the top
from loopkit import Song, voice

TUNE_H = ['C', 'Bb|F', 'C', 'Am|G', 'C', 'Bb|F', 'Am|G', 'C']
S = Song(
    'Hollowmere',
    'hollowmere_theme',
    112,
    {
        'dulc': (15, 100, 40, 70, (48, 88)),  # hammered dulcimer
        'gtr': (25, 92, 86, 55, (40, 76)),
        'whis': (78, 60, 58, 80, (67, 98)),  # the GM whistle: loud, so kept down
        'fid': (40, 104, 46, 70, (55, 91)),
        'sqz': (21, 84, 76, 65, (53, 84)),  # squeezebox
        'bass': (43, 112, 66, 55, (28, 55)),
        'bod': (116, 92, 60, 60, (36, 60)),  # a big hand drum
        'bsn': (70, 112, 80, 70, (34, 68)),
        'tuba': (58, 90, 88, 65, (26, 52)),
        'horn': (60, 100, 38, 85, (41, 76)),
        'cor': (69, 106, 70, 95, (52, 81)),
        'str': (48, 98, 50, 85, (48, 91)),
        'low': (48, 90, 84, 85, (33, 62)),
        'harp': (46, 104, 24, 90, (36, 96)),
        'anvil': (14, 80, 100, 60, (72, 79)),  # tubular bell struck short
    },
    [
        ('M', 'Setting Out Stalls', TUNE_H),
        ('D', 'Market Day', TUNE_H),
        ('N', "Traders' Row", ['Am', 'Am|G', 'Am', 'Em', 'Am', 'G', 'F|G', 'Am']),
        ('E', 'Over the River', ['Am', 'Bb', 'Am', 'G|E', 'F', 'Dm', 'Bb', 'E']),
        ('B', 'The Banner Bridge', ['F', 'G', 'Am|F', 'G']),
        ('F', 'Full Market', TUNE_H),
        ('C', 'Shutters', ['F', 'C/E', 'Bb', 'Gsus|G']),
    ],
    target_db=-20.0,
    seed=12,
    kit=0,
    drum_vol=84,
)
S.tempo += [(S.start('E'), 100), (S.start('B'), 106), (S.start('F'), 112), (S.end - 2, 108)]
S.trim = {'M': 1.22, 'N': 0.9, 'E': 1.12, 'B': 1.05, 'F': 0.88, 'C': 1.32}
TAMB, SHAKE, CLAP, CRASH = 54, 70, 39, 49

TUNE = (
    'G4:.5 C5:.5 C5:.5 D5:.5 E5:1 G5:1  F5:.5 D5:.5 Bb4:.5 D5:.5 C5:1 A4:1  '
    'G4:.5 C5:.5 C5:.5 D5:.5 E5:.5 D5:.5 E5:.5 G5:.5  A5:1 E5:1 D5:2  '
    'G5:.75 A5:.25 G5:.5 E5:.5 C5:1 E5:1  F5:.5 G5:.5 F5:.5 D5:.5 C5:.5 A4:.5 C5:1  '
    'E5:.5 D5:.5 C5:.5 A4:.5 B4:.5 C5:.5 D5:1  C5:1.5 G4:.5 C5:2'
)


def dulcimer(bar, vel, lo=60):
    """Rolling hammers, 3+3+2 inside the bar."""
    for i, k in enumerate((0, 2, 3, 1, 2, 3, 2, 4)):
        q = bar * 4 + i * 0.5
        S.note('dulc', S.at(q).tone(k, lo), q, 0.9, vel + (10 if i in (0, 3, 6) else 0))


def strum(bar, vel, pv):
    for k in (1, 2.5, 3):
        pv = voice(pv, S.at(bar * 4 + k), 52, 69, 3)
        for i, p in enumerate(pv):
            S.note('gtr', p, bar * 4 + k + i * 0.015, 0.45, vel + (6 if k != 2.5 else -6))
    return pv


def bass(bar, vel):
    for h in (0, 2):
        c = S.at(bar * 4 + h)
        n = c.low(28)
        if h == 2 and not S.split(bar) and c.bass == c.root:
            n += 7 if n + 7 <= 45 else -5
        S.note('bass', n, bar * 4 + h, 1.5, vel + (6 if h == 0 else 0), art=0.8)


def drums(bar, vel, full=False):
    q = bar * 4
    for k, v in ((0, 0), (1.5, -16), (2, -8), (3.5, -18)):
        S.note('bod', 43 if k in (0, 2) else 48, q + k, 0.5, vel + v)
    for k in range(8):
        S.hit(SHAKE, q + k / 2, vel - 34 + (8 if k % 2 else 0))
    for k in (1, 3):
        S.hit(TAMB, q + k, vel - 18)
        if full:
            S.hit(CLAP, q + k, vel - 26)


# ---- M  Setting Out Stalls
b, t = S.sec['M'], S.start('M')
S.dyn(t, dulc=100, gtr=88, whis=92, bass=88)
S.line('whis', t, TUNE, 74, shift=12, art=0.88, bars=8)
pv = None
for lb in range(8):
    dulcimer(b + lb, 62)
    if lb >= 2:
        pv = strum(b + lb, 52, pv)
    if lb >= 4:
        bass(b + lb, 72)
        for k in range(8):
            S.hit(SHAKE, t + lb * 4 + k / 2, 28 + 8 * (k % 2))

# ---- D  Market Day
b, t = S.sec['D'], S.start('D')
S.dyn(t, fid=100, sqz=84, dulc=88, bass=100, bod=96)
S.line('fid', t, TUNE, 88, art=0.88, bars=8)
S.line('sqz', t + 16, TUNE[TUNE.index('G5:.75') :], 66, bars=4)
S.pad('sqz', b, b + 4, 57, 72, 3, 50, art=0.9)
for lb in range(8):
    dulcimer(b + lb, 54)
    pv = strum(b + lb, 58, pv)
    bass(b + lb, 82)
    drums(b + lb, 74)

# ---- N  Traders' Row
b, t = S.sec['N'], S.start('N')
S.dyn(t, bsn=104, tuba=88, horn=92, low=70, fid=90, gtr=80)
STAMP = 'A2:.5 A2:.5 C3:.5 D3:.5 E3:1 A2:1  C3:.5 D3:.5 E3:.5 C3:.5 D3:1 B2:1  '
S.line(
    'bsn', t, STAMP + 'A2:.5 A2:.5 C3:.5 D3:.5 E3:1 G3:1  E3:.5 D3:.5 B2:.5 D3:.5 E3:2', 96, art=0.75, bars=4
)
S.line('fid', t + 8, 'r:3 G4:1  E4:.5 D4:.5 B3:.5 D4:.5 E4:2', 70, shift=12, art=0.8, bars=2)
S.line(
    'horn',
    t + 16,
    'E4:1.5 D4:.5 C4:1 A3:1  B3:1 D4:1 G4:2  A4:1.5 G4:.5 G4:1 D4:1  E4:3 r:1',
    88,
    swell=10,
    bars=4,
)
S.line('bsn', t + 16, 'A2:4 G2:4 F2:2 G2:2 A2:4', 78, bars=4)
for lb in range(8):
    q = t + lb * 4
    for h in (0, 2):
        S.note('tuba', S.at(q + h).low(29), q + h, 1, 72 if lb < 4 else 58, art=0.7)
        S.note('bod', 41, q + h, 0.5, 84 if h == 0 else 72)
    S.note('bod', 48, q + 3.5, 0.5, 58)
    if lb < 4:
        S.note('anvil', 'E5', q + 1, 0.3, 62, art=0.5)
        S.note('anvil', 'E5', q + 3, 0.3, 54, art=0.5)
    pv = strum(b + lb, 48, pv)
    S.hit(TAMB, q + 1, 46)
    S.hit(TAMB, q + 3, 46)
S.pad('low', b + 4, b + 8, 45, 62, 3, 54)

# ---- E  Over the River
b, t = S.sec['E'], S.start('E')
S.dyn(t, cor=94, low=60, harp=92, str=62)
# the Corvanthe theme's first half, a fifth up, in A with its Phrygian Bb, then a turn of its own
S.line(
    'cor',
    t,
    'A4:1 C5:1 E5:2  F5:1.5 D5:.5 Bb4:2  A4:1 C5:1 E5:1 A5:1  G5:1.5 F5:.5 E5:2',
    84,
    shift=-12,
    swell=12,
    bars=4,
)
S.line(
    'cor', t + 16, 'A4:1.5 G4:.5 F4:2  D4:1 F4:1 A4:2  Bb4:1.5 A4:.5 F4:1 D4:1  E4:4', 80, swell=12, bars=4
)
S.pad('low', b, b + 8, 45, 62, 3, 48)
S.pad('str', b + 4, b + 8, 60, 77, 2, 46)
for lb in range(8):
    for i, k in enumerate((0, 1, 2, 3, 4, 3, 2, 1)):  # the Hollow going by
        q = t + lb * 4 + i * 0.5
        S.note('harp', S.at(q).tone(k, 52), q, 1.4, 50 + (8 if i == 0 else 0) - i)
S.note('anvil', 'E5', t + 14, 1, 26)  # a hammer, back across the water
S.note('anvil', 'E5', t + 15, 1, 22)

# ---- B  The Banner Bridge
b, t = S.sec['B'], S.start('B')
S.dyn(t, str=74, horn=80, low=74, bass=90, dulc=80, bod=80)
S.line('str', t, 'A4:1.5 Bb4:.5 C5:2  B4:1.5 C5:.5 D5:2  C5:1 E5:1 F5:1 A5:1  G5:2 F5:1 D5:1', 80, bars=4)
S.pad('low', b, b + 4, 45, 62, 3, 56)
S.cresc('str', t, t + 16, 72, 112)
S.cresc('low', t, t + 16, 66, 100)
S.line('horn', t + 8, 'E4:2 F4:2 D4:1 G4:3', 74, bars=2)
for lb in range(4):
    bass(b + lb, 70 + lb * 4)
    if lb >= 1:
        dulcimer(b + lb, 44 + lb * 6)
    if lb >= 2:
        drums(b + lb, 54 + lb * 7)
S.roll('bod', 45, t + 14, t + 16, 34, 80, step=0.25)

# ---- F  Full Market
b, t = S.sec['F'], S.start('F')
S.dyn(t, fid=108, whis=96, sqz=88, str=84, horn=92, dulc=92, bass=106, bod=104)
S.line('fid', t, TUNE, 94, art=0.88, bars=8)
S.line('whis', t, TUNE, 72, shift=12, art=0.86, bars=8)
S.line(
    'horn',
    t,
    'C4:2 E4:2  D4:2 C4:2  E4:2 G4:2  A4:1 C5:1 B4:2  G4:2 C4:2  D4:2 F4:2  E4:2 D4:2  E4:4',
    78,
    swell=6,
    bars=8,
)
S.pad('sqz', b, b + 8, 57, 72, 3, 54, art=0.9)
S.pad('str', b, b + 8, 60, 79, 3, 58)
for lb in range(8):
    dulcimer(b + lb, 58)
    pv = strum(b + lb, 64, pv)
    bass(b + lb, 90)
    drums(b + lb, 84, full=True)
S.hit(CRASH, t, 60, 2)
S.hit(CRASH, t + 16, 52, 2)

# ---- C  Shutters
b, t = S.sec['C'], S.start('C')
S.dyn(t, whis=84, str=62, bass=84)
S.line(
    'whis', t + 4, 'E5:.5 D5:.5 C5:1 G4:2  F5:.5 D5:.5 Bb4:1 F5:1 D5:1  C5:2 B4:1 r:1', 62, shift=12, bars=3
)
S.pad('str', b, b + 4, 60, 76, 3, 44)
for lb in range(4):
    dulcimer(b + lb, 60 - lb * 2)
    if lb < 3:
        pv = strum(b + lb, 46, pv)
    bass(b + lb, 68)

if __name__ == '__main__':
    S.main(tunes=('whis', 'fid', 'horn', 'cor', 'str', 'bsn'))
