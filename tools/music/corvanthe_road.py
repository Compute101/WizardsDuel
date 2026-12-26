# The Corvanthe Road: the empty road from Hollowmere to the Wardgate, a loop.
#   python3 tools/music/corvanthe_road.py [--midi] [--check] [--x3]  -> audio/corvanthe_road_theme.mid / .mp3
#
# The Corvanthe theme (corvanthe.py's THEME) heard from a long way off: D minor with its Phrygian Eb, 72 bpm,
# sparse and uneasy, coming together only as the city wall rises ahead.
#
#   R  The Empty Road     bars 0-5    a bare fifth in the low strings, slow footfalls (pizzicato and a soft
#                                     drum), the theme's first question on a lone cor anglais, wind
#   H  Ruined Houses      bars 6-13   the whole theme, hushed: clarinet, then flute, over a slow harp;
#                                     a far bell from the city
#   G  Gleaners' Camp     bars 14-17  the one warm place: F major, a tired fiddle tune over a guitar
#   P  The Purple Glow    bars 18-21  tremolo strings, voices and celesta sliding between D minor and Eb
#   W  The Wardgate       bars 22-29  the theme on horn and cellos, then violins, over the forge rhythm
#                                     (3+3+2) in the drums and basses: the city is still beating
#   L  The Wall           bars 30-31  it stops short: the bare fifth again, the bell, back to the road
from loopkit import Song, DRUMS

S = Song(
    'The Corvanthe Road',
    'corvanthe_road_theme',
    72,
    {
        'cor': (69, 108, 74, 95, (52, 81)),  # cor anglais
        'clar': (71, 100, 52, 90, (50, 86)),
        'flute': (73, 94, 44, 95, (60, 96)),
        'fid': (40, 98, 46, 80, (55, 88)),  # the gleaner's fiddle
        'gtr': (24, 104, 82, 65, (40, 76)),
        'horn': (60, 108, 40, 95, (41, 77)),
        'vln': (48, 108, 36, 95, (55, 96)),
        'low': (48, 98, 78, 90, (36, 69)),  # low strings, the drone
        'trem': (44, 92, 56, 100, (48, 88)),
        'choir': (52, 84, 64, 110, (48, 79)),
        'cello': (42, 108, 86, 85, (36, 72)),
        'pizz': (45, 108, 90, 80, (28, 62)),
        'harp': (46, 104, 26, 95, (31, 98)),
        'cel': (8, 92, 34, 105, (67, 103)),  # celesta
        'bell': (14, 92, 20, 120, (50, 77)),  # a bell in the city
    },
    [
        ('R', 'The Empty Road', ['D5', 'D5', 'D5', 'D5', 'D5', 'A5']),
        ('H', 'Ruined Houses', ['Dm', 'Eb', 'Dm', 'C|A', 'Bb', 'Gm', 'Eb', 'A']),
        ('G', "Gleaners' Camp", ['F', 'C/E|Dm', 'Bb|F/A', 'Gm|C']),
        ('P', 'The Purple Glow', ['Dm', 'Eb', 'Dm', 'Eb|A']),
        ('W', 'The Wardgate', ['Dm', 'Eb', 'Dm', 'C|A', 'Bb', 'Gm', 'Eb', 'A']),
        ('L', 'The Wall', ['D5', 'A5']),
    ],
    target_db=-21.5,
    seed=31,
)
S.tempo += [(S.start('P'), 69), (S.start('W'), 74), (S.start('L'), 70)]
S.trim = {'R': 1.12, 'H': 1.05, 'G': 1.08, 'P': 1.05, 'W': 0.86, 'L': 1.2}
KICK, SNARE, CRASH, BIGDRUM = 35, 38, 49, 41

T1 = 'D4:1 F4:1 A4:2  Bb4:1.5 G4:.5 Eb4:2  D4:1 F4:1 A4:1 D5:1  C5:1.5 Bb4:.5 A4:2'
T2 = 'D5:1.5 C5:.5 Bb4:2  G4:1 Bb4:1 D5:2  Eb5:1.5 D5:.5 Bb4:1 G4:1  C#5:2 A4:2'


def drone(t, beats, level):
    """D and A, breathing in and out."""
    S.dyn(t, low=level * 0.6)
    for n in ('D2', 'A2', 'D3'):
        S.note('low', n, t, beats, 58)
    S.cresc('low', t, t + beats / 2, level * 0.6, level)
    S.cresc('low', t + beats / 2, t + beats, level, level * 0.65)


def steps(bar, vel, root=None):
    """Footfalls: one foot heavier than the other."""
    t = bar * 4
    r = S.at(t).low(33) if root is None else root
    S.note('pizz', r, t, 1, vel, art=0.8)
    S.note('pizz', S.at(t + 2).low(33), t + 2, 1, vel - 14, art=0.8)
    S.hit(KICK, t, vel - 26)
    S.hit(KICK, t + 2, vel - 38)


# ---- R  The Empty Road
b, t = S.sec['R'], S.start('R')
S.dyn(t, cor=88, pizz=92, harp=90, bell=80)
drone(t, 8, 84)
drone(t + 8, 8, 90)
S.dyn(t + 16, low=60)
S.line('low', t + 16, 'D2:4 A2:4', 58)
S.line('low', t + 16, 'A2:4 E3:4', 54)
for lb in range(6):
    steps(b + lb, 72)
S.line('cor', t + 4, 'D4:1 F4:1 A4:4 r:2', 82, swell=14, bars=2)
S.line('cor', t + 12, 'Bb4:1.5 A4:.5 F4:2  E4:1 F4:1 D4:3 r:3', 80, swell=12, bars=3)
S.note('harp', 'D3', t + 2, 3, 48)
S.note('harp', 'A5', t + 10.5, 3, 44)
S.note('harp', 'E5', t + 22, 2, 42)
S.note('bell', 'D4', t + 9, 5, 44)

# ---- H  Ruined Houses
b, t = S.sec['H'], S.start('H')
S.dyn(t, clar=86, flute=80, low=62, harp=92)
S.line('clar', t, T1, 80, swell=10, bars=4)
S.line('flute', t + 16, T2, 74, swell=10, bars=4)
S.line('clar', t + 16, 'F4:4 D4:4 G4:4 E4:4', 60, bars=4)
S.pad('low', b, b + 8, 45, 64, 3, 50)
for lb in range(8):
    steps(b + lb, 64)
    for i, k in enumerate((1, 2, 3, 4)):
        q = t + lb * 4 + i
        S.note('harp', S.at(q).tone(k, 50), q + 0.5, 1.6, 52 - i * 3)
S.note('bell', 'D4', t, 5, 46)
S.note('bell', 'A4', t + 28, 4, 42)
S.cresc('low', t + 24, t + 32, 62, 78)

# ---- G  Gleaners' Camp
b, t = S.sec['G'], S.start('G')
S.dyn(t, fid=82, gtr=96, low=50)
S.line(
    'fid',
    t,
    'A4:1 C5:.5 D5:.5 C5:2  G4:.5 A4:.5 C5:1 A4:.5 G4:.5 F4:1  '
    'F4:.5 G4:.5 Bb4:1 A4:1.5 F4:.5  G4:1 A4:.5 Bb4:.5 G4:2',
    82,
    swell=10,
    bars=4,
)
for lb in range(4):
    for i, k in enumerate((0, 2, 3, 4, 0, 2, 3, 2)):
        q = t + lb * 4 + i * 0.5
        c = S.at(q)
        S.note('gtr', c.low(40) if k == 0 else c.tone(k, 45), q, 1.2, 66 if k == 0 else 52)
S.pad('low', b, b + 4, 48, 65, 3, 44)

# ---- P  The Purple Glow
b, t = S.sec['P'], S.start('P')
S.dyn(t, trem=60, choir=60, cel=88, pizz=90)
S.pad('trem', b, b + 4, 57, 76, 3, 56)
S.pad('choir', b, b + 4, 53, 72, 3, 56)
S.cresc('trem', t, t + 8, 50, 84)
S.cresc('trem', t + 8, t + 16, 62, 104)
S.cresc('choir', t, t + 16, 54, 92)
S.line('cel', t, 'A5:.5 D6:.5 F6:.5 E6:2.5  Bb5:.5 Eb6:.5 G6:.5 F6:2.5', 60, bars=2)
S.line('cel', t + 8, 'A5:.5 D6:.5 F6:.5 A6:2.5  G6:.5 Eb6:.5 Bb5:1 A5:.5 C#6:.5 E6:1', 62, bars=2)
S.note('cello', 'D2', t, 8, 62)
S.note('cello', 'D2', t + 8, 6, 66)
S.note('cello', 'A2', t + 14, 2, 70)
S.note('bell', 'D4', t + 8, 6, 52)
S.roll(DRUMS, BIGDRUM, t + 12, t + 16, 14, 58, step=0.25)

# ---- W  The Wardgate
b, t = S.sec['W'], S.start('W')
S.dyn(t, horn=100, cello=96, vln=94, low=78, choir=70, trem=70)
S.line('horn', t, T1, 88, swell=10, bars=4)
S.line('cello', t, T1, 78, shift=-12, bars=4)
S.line('vln', t + 16, T2, 90, shift=12, swell=8, bars=4)
S.line('horn', t + 16, 'F4:2 D4:2  Bb3:2 G3:2  G3:2 Bb3:2  E4:2 C#4:2', 84, bars=4)
S.pad('low', b, b + 8, 45, 65, 3, 58)
S.pad('choir', b + 4, b + 8, 55, 74, 3, 58)
for lb in range(8):
    q = t + lb * 4
    for k, v in ((0, 0), (1.5, -12), (3, -6)):  # 3+3+2, half as fast as Cindergate's hammer
        r = S.at(q + k).low(31)
        S.note('pizz', r, q + k, 1, 84 + lb * 2 + v, art=0.85)
        S.hit(BIGDRUM, q + k, 52 + lb * 4 + v)
    if lb >= 4:
        for i in range(8):
            c = S.at(q + i / 2)
            S.note(
                'cello', c.tone((0, 0, 2, 0, 0, 2, 3, 2)[i], 38), q + i / 2, 0.45, 66 + 4 * (i in (0, 3, 6))
            )
S.cresc('low', t + 12, t + 28, 78, 108)
S.cresc('vln', t + 24, t + 32, 96, 118)
S.note('bell', 'D4', t, 5, 58)
S.note('bell', 'D4', t + 16, 5, 62)
S.roll(DRUMS, SNARE, t + 29, t + 32, 10, 44)
S.hit(CRASH, t + 16, 44, 3)

# ---- L  The Wall
b, t = S.sec['L'], S.start('L')
S.dyn(t, low=80, pizz=90)
S.hit(BIGDRUM, t, 84)
S.note('bell', 'D4', t, 7, 64)
for n in ('D2', 'A2', 'D3'):
    S.note('low', n, t, 4, 60)
for n in ('A2', 'E3'):
    S.note('low', n, t + 4, 4, 54)
S.cresc('low', t, t + 8, 84, 52)
S.line('cor', t + 2, 'A4:1 G4:.5 F4:.5 E4:3 r:1', 72, swell=8)
steps(b + 1, 68)

if __name__ == '__main__':
    S.main(tunes=('cor', 'clar', 'flute', 'fid', 'horn', 'vln', 'cel'))
