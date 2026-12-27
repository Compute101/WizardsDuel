# The Front Lines: one theme an act, each a seamless loop, played on that act's maps.
#   python3 tools/music/front_lines.py [tusk|still|spine ...] [--midi] [--check] [--x3]
#     -> audio/front_lines/<act>.mid / .mp3
#
# Two tunes run through all three. THE CREED is the Brazen Dominion's: brass, square, hammering one note.
# THE HOME SONG is the Tuskholders', a pentatonic tune about a smallholding, and it's the one to feel for.
#
#   tusk   Act I, the Tusk March (E minor and G, 84 bpm): rain on the trench, the Creed on parade, the Home
#          Song over the fields, then the two at once across the line, and the song alone in the smoke.
#   still  Act II, the Stillmark war (C minor, 72 bpm): the Still Flame's hymn on organ and choir; the wards,
#          where a phrase starts and is silenced by a knock; Nettle's lullaby on a music box in E flat; the
#          Gaol, the hymn in full with the Creed's drum marching under it.
#   spine  Act III, the Greatspine (B minor, 100 bpm): horns and echoes in the pass, the Rune Stair a step up
#          a bar, the deep dwarves' chant, the quake that breaks the Creed, and the Home Song from the far
#          side of the mountains.
import sys
from loopkit import Song

CREED = 'E3:1.5 E3:.5 E3:1 B2:1  E3:1.5 F#3:.5 G3:2  '
CREED_ON = 'C3:1.5 C3:.5 E3:1 G3:1  F#3:1.5 E3:.5 D3:2  '
CREED_END = 'A3:1.5 A3:.5 G3:1 E3:1  G3:1.5 E3:.5 F#3:1 D3:1  E3:4'
HOME = (
    'D4:1 G4:1.5 A4:.5 B4:1  A4:1 G4:.5 E4:.5 D4:2  E4:1 G4:1.5 A4:.5 B4:1  A4:3 r:1  '
    'B4:1 D5:1.5 B4:.5 A4:1  G4:1 A4:.5 G4:.5 E4:2  D4:1 G4:1 A4:1.5 F#4:.5  G4:4'
)
HYMN = (
    'C5:2 Bb4:1 Ab4:1  G4:3 r:1  Ab4:1 Bb4:1 C5:1 Eb5:1  D5:3 r:1  '
    'Eb5:2 D5:1 C5:1  Bb4:1 Ab4:1 G4:2  F4:1 G4:1 Ab4:1 F4:1  G4:4'
)
HYMN_H = ['Cm|Fm', 'Cm', 'Ab|Cm', 'Gsus|G', 'Cm|Bb', 'Ab|Eb', 'Fm', 'G']
SNARE, SIDE, KICK, TOM, CRASH = 38, 37, 36, 41, 49


def parade(S, bar, vel):
    """The Dominion's field drum: the Creed's own rhythm, and a drag into the next bar."""
    q = bar * 4
    for k, v in ((0, 0), (1.5, -14), (2, -4), (3, -8), (3.5, -20), (3.75, -16)):
        S.hit(SNARE, q + k, vel + v)
    S.hit(KICK, q, vel)
    S.hit(KICK, q + 2, vel - 10)


def bass(S, tr, bar, vel, beats=(0, 2), dur=1.6, lo=28):
    for h in beats:
        S.note(tr, S.at(bar * 4 + h).low(lo), bar * 4 + h, dur, vel, art=0.9)


def tusk():
    S = Song(
        'The Tusk March',
        'front_lines/tusk',
        84,
        {
            'flute': (73, 104, 52, 90, (60, 91)),
            'reed': (71, 96, 74, 85, (50, 84)),  # clarinet
            'pipe': (109, 46, 90, 80, (43, 74)),  # a bagpipe's drone, well back
            'gtr': (24, 96, 84, 65, (40, 79)),
            'harp': (46, 90, 30, 90, (36, 96)),
            'bone': (57, 100, 88, 75, (38, 70)),  # trombones
            'tuba': (58, 96, 72, 70, (26, 55)),
            'horn': (60, 96, 40, 85, (40, 76)),
            'str': (48, 102, 46, 85, (52, 91)),
            'low': (48, 96, 82, 85, (31, 64)),
            'timp': (47, 104, 64, 80, (33, 55)),
            'hand': (116, 86, 58, 70, (36, 60)),
        },
        [
            ('T', 'Rain on the Trench', ['Em', 'Em', 'C', 'B']),
            ('K', 'The Creed', ['Em', 'Em', 'C', 'D', 'Am', 'C|D', 'Em', 'Em']),
            ('H', 'Smallholdings', ['G', 'C|G', 'Em', 'D', 'G', 'Em|C', 'G|D', 'G']),
            ('L', 'Across the Line', ['Em', 'C|G', 'Em', 'D', 'G', 'Em|C', 'G|D', 'Em']),
            ('S', 'Smoke', ['G', 'C|G', 'Em', 'D', 'Am', 'B']),
        ],
        target_db=-20.5,
        seed=31,
        drum_vol=88,
    )
    S.tempo += [(S.start('H'), 78), (S.start('L'), 84), (S.start('S'), 76)]
    S.trim = {'T': 1.2, 'K': 0.92, 'H': 0.97, 'L': 0.95, 'S': 1.22}

    b, t = S.sec['T'], S.start('T')
    S.dyn(t, low=80, harp=84, reed=88, timp=90)
    S.pad('low', b, b + 4, 40, 60, 3, 52)
    drops = S.rnd
    for k in range(4 * 6):  # the rain, never quite in time
        q = t + k * 2 / 3 + drops.choice((0, 0, 0.17))
        S.note('harp', S.at(q).tone(drops.randrange(2, 7), 60), q, 0.8, 34 + drops.randrange(14))
    S.line('reed', t, 'r:1 E4:1 G4:1 B4:1  A4:1.5 G4:.5 E4:2  r:1 E4:1 G4:1 C5:1  B4:4', 70, swell=10, bars=4)
    for lb in range(4):
        S.note('timp', 'E2' if lb < 3 else 'B1', t + lb * 4, 2, 58)
        S.note('timp', 'E2' if lb < 3 else 'B1', t + lb * 4 + 2.5, 1, 40)
    S.roll('timp', 35, t + 14, t + 16, 30, 72)

    b, t = S.sec['K'], S.start('K')
    S.dyn(t, bone=100, tuba=98, low=88, horn=92, timp=104)
    creed = CREED + CREED_ON + CREED_END + '  B3:1.5 B3:.5 E3:2'
    S.line('bone', t, creed, 92, art=0.72, bars=8)
    S.line('horn', t + 16, 'E4:2 C4:2  E4:2 F#4:2  G4:3 F#4:1  E4:3 r:1', 84, swell=8, bars=4)
    S.pad('low', b, b + 8, 43, 62, 3, 64, art=0.6)
    for lb in range(8):
        parade(S, b + lb, 66)
        bass(S, 'tuba', b + lb, 84, dur=0.9)
        S.note('timp', S.at((b + lb) * 4).low(33), t + lb * 4, 1, 78)
    S.hit(CRASH, t, 56, 2)

    b, t = S.sec['H'], S.start('H')
    S.dyn(t, flute=100, gtr=96, pipe=80, str=66, hand=84)
    S.line('flute', t, HOME, 84, shift=12, swell=8, bars=8)
    S.pad('str', b + 4, b + 8, 55, 72, 3, 50)
    for lb in range(8):
        q = t + lb * 4
        for i, k in enumerate((0, 2, 3, 2, 4, 3, 2, 1)):
            S.note('gtr', S.at(q + i / 2).tone(k, 43), q + i / 2, 1.2, 62 + (10 if i in (0, 4) else 0))
        for k, v in ((0, 58), (1.5, 40), (2, 50), (3, 42)):
            S.note('hand', 43 if k in (0, 2) else 48, q + k, 0.5, v)
    for h in range(4):  # G and D under it all, changing nothing
        S.note('pipe', 'G2', t + h * 8, 8, 60)
        S.note('pipe', 'D3', t + h * 8, 8, 56)

    b, t = S.sec['L'], S.start('L')
    S.dyn(t, str=100, flute=92, bone=92, tuba=98, low=90, horn=92, timp=104, hand=90)
    S.line('str', t, HOME, 92, shift=12, swell=8, bars=8)
    S.line('flute', t, HOME, 72, shift=12, bars=8)
    for lb in range(8):  # the Creed worn down to its rhythm on the chord beneath
        q = t + lb * 4
        for k, d in ((0, 1.5), (1.5, 0.5), (2, 1), (3, 1)):
            c = S.at(q + k)
            S.note('bone', c.tone(0, 43), q + k, d, 78 if k != 1.5 else 66, art=0.7)
            S.note('bone', c.tone(2, 43), q + k, d, 70 if k != 1.5 else 58, art=0.7)
        parade(S, b + lb, 60)
        bass(S, 'tuba', b + lb, 84)
        S.note('timp', S.at(q).low(33), q, 1, 80)
        S.note('hand', 43, q + 1, 0.5, 60)
        S.note('hand', 48, q + 3, 0.5, 58)
    S.pad('low', b, b + 8, 45, 63, 3, 66)
    S.line('horn', t + 16, 'D4:2 B3:2  G4:2 E4:2  D4:2 F#4:2  G4:4', 80, swell=8, bars=4)
    S.hit(CRASH, t, 58, 2)
    S.hit(CRASH, t + 16, 52, 2)

    b, t = S.sec['S'], S.start('S')
    S.dyn(t, reed=88, low=70, harp=80, flute=80)
    first = HOME.split('  ')
    S.line('reed', t, '  '.join(first[:4]), 74, swell=10, bars=4)
    S.line('reed', t + 16, 'C5:1.5 B4:.5 A4:1 E4:1  F#4:3 r:1', 68, swell=8, bars=2)
    S.pad('low', b, b + 6, 45, 62, 3, 46)
    for lb in range(6):
        q = t + lb * 4
        for i, k in enumerate((0, 2, 4)):
            S.note('harp', S.at(q).tone(k, 43), q + i * 0.5, 3, 52 - i * 4)
        S.hit(SNARE, q + 3.5, 22)  # the drum, going away
        S.hit(SNARE, q + 3.75, 24)
    return S, ('flute', 'reed', 'str', 'horn', 'bone')


def still():
    S = Song(
        'The Still Flame',
        'front_lines/still',
        72,
        {
            'organ': (19, 88, 64, 95, (36, 84)),
            'choir': (52, 96, 60, 100, (48, 84)),
            'oohs': (53, 84, 72, 100, (48, 79)),
            'pizz': (45, 108, 46, 75, (40, 84)),
            'low': (48, 98, 84, 85, (31, 64)),
            'str': (48, 100, 44, 90, (55, 89)),
            'bell': (14, 84, 90, 95, (48, 79)),
            'block': (115, 84, 84, 95, (55, 72)),  # the knock of a silence staff
            'box': (10, 104, 38, 90, (60, 96)),  # music box
            'rec': (74, 84, 78, 90, (65, 91)),  # recorder
            'bone': (57, 92, 90, 80, (36, 67)),
            'timp': (47, 104, 64, 85, (33, 55)),
            'harp': (46, 88, 28, 90, (36, 91)),
        },
        [
            ('Q', 'The Still Flame', HYMN_H),
            ('W', 'Ward-stones', ['Cm', 'Cm', 'Db', 'Cm', 'Ab', 'G']),
            ('N', "Nettle's Lullaby", ['Eb', 'Ab|Eb', 'Ab', 'Eb', 'Eb', 'Eb|Ab', 'Ab|Bb', 'Eb']),
            ('G', 'The Gaol', HYMN_H),
            ('X', 'A Light in a Window', ['Fm', 'G']),
        ],
        target_db=-21.0,
        seed=17,
        drum_vol=84,
    )
    S.tempo += [(S.start('N'), 68), (S.start('G'), 72), (S.start('X'), 66)]
    S.trim = {'Q': 1.06, 'W': 0.98, 'N': 1.16, 'G': 0.9, 'X': 1.45}

    b, t = S.sec['Q'], S.start('Q')
    S.dyn(t, organ=84, choir=88, low=70, bell=90)
    S.line('choir', t, HYMN, 82, art=0.97, bars=8)
    S.line('organ', t + 16, '  '.join(HYMN.split('  ')[4:]), 60, art=0.97, bars=4)
    S.pad('organ', b, b + 8, 48, 66, 3, 58)
    for lb in range(8):
        bass(S, 'low', b + lb, 60, dur=2, lo=31)
    for k in (4, 12, 28):
        S.note('bell', 'G4', t + k, 4, 54)

    b, t = S.sec['W'], S.start('W')
    S.dyn(t, pizz=104, block=100, low=74, oohs=84, bell=80)
    for lb in range(6):
        q = t + lb * 4
        for i, k in enumerate((0, 1, 2, 1, 3, 2, 1)):
            S.note('pizz', S.at(q).tone(k, 48), q + i / 2, 0.4, 66 + (10 if i in (0, 4) else 0))
        S.note('low', S.at(q).low(31), q, 4, 60)
    # each phrase of the hymn begins, and the staff comes down on it
    cut = ('C5:2 Bb4:1 r:1', 'Eb5:1.5 D5:.5 C5:1 r:1', 'F5:2 Eb5:1 r:1', 'Eb5:1 D5:.5 r:2.5')
    for lb, ph in enumerate(cut):
        S.line('oohs', t + lb * 4, ph, 74, art=0.97, bars=1)
        knock = 1.5 if lb == 3 else 3
        S.note('block', 62, t + lb * 4 + knock, 0.4, 88)
        S.note('timp', 'C2', t + lb * 4 + knock, 1, 66)
    S.note('block', 62, t + 18, 0.4, 60)
    S.note('block', 62, t + 22, 0.4, 44)
    S.note('bell', 'Ab4', t + 16, 4, 46)
    S.note('bell', 'G4', t + 20, 4, 46)

    LULL = (
        'G4:1 Bb4:1 Eb5:1.5 D5:.5  C5:1 Bb4:3  Ab4:1 C5:1 Eb5:1 C5:1  Bb4:4  '
        'G4:1 Bb4:1 Eb5:1.5 F5:.5  G5:1 Eb5:1 C5:2  Ab4:1 C5:1 Bb4:1 F4:1  Eb4:4'
    )
    b, t = S.sec['N'], S.start('N')
    S.dyn(t, box=100, rec=84, harp=80, str=60, low=62)
    S.line('box', t, LULL, 80, shift=12, bars=8)
    S.line('rec', t + 16, '  '.join(LULL.split('  ')[4:]), 66, shift=12, swell=8, bars=4)
    for lb in range(8):
        for i, k in enumerate((0, 2, 3, 4, 3, 2)):
            q = t + lb * 4 + i * 2 / 3
            S.note('harp', S.at(q).tone(k, 51), q, 1.6, 48 + (8 if i == 0 else 0))
    S.pad('str', b + 2, b + 8, 58, 75, 3, 42)
    S.pad('low', b + 4, b + 8, 43, 58, 2, 42)

    b, t = S.sec['G'], S.start('G')
    S.dyn(t, organ=96, choir=100, str=100, low=94, bone=88, timp=104, bell=96)
    S.line('choir', t, HYMN, 94, art=0.97, bars=8)
    S.line('str', t, HYMN, 86, shift=12, art=0.97, bars=8)
    S.pad('organ', b, b + 8, 48, 67, 3, 72)
    for lb in range(8):
        q = t + lb * 4
        parade(S, b + lb, 48 + lb * 2)
        bass(S, 'low', b + lb, 82, dur=2, lo=31)
        for k, d in ((0, 1.5), (1.5, 0.5), (2, 1), (3, 1)):
            S.note('bone', S.at(q + k).low(36), q + k, d, 74 if k != 1.5 else 60, art=0.7)
        S.note('timp', S.at(q).low(33), q, 1, 80)
        if lb % 2 == 0:
            S.note('bell', 'G4', q, 4, 60)
    S.roll('timp', 43, t + 28, t + 31, 46, 92)

    b, t = S.sec['X'], S.start('X')
    S.dyn(t, box=92, low=60)
    S.line('box', t, 'Ab4:1 C5:1 F5:1.5 Eb5:.5  D5:2 B4:2', 70, shift=12, bars=2)
    S.pad('low', b, b + 2, 43, 60, 3, 44)
    return S, ('choir', 'oohs', 'box', 'rec', 'str')


def spine():
    PASS = ['Bm', 'Bm', 'G', 'D', 'Em', 'Bm', 'G', 'F#']
    S = Song(
        'The Greatspine',
        'front_lines/spine',
        100,
        {
            'horn': (60, 106, 42, 100, (41, 77)),
            'echo': (60, 52, 100, 120, (41, 77)),  # the same call, back off the far wall
            'trem': (44, 92, 50, 95, (47, 86)),
            'str': (48, 104, 46, 90, (52, 91)),
            'cel': (48, 104, 82, 80, (31, 67)),
            'pizz': (45, 104, 56, 80, (36, 84)),
            'bsn': (70, 104, 78, 80, (34, 70)),
            'men': (52, 108, 62, 100, (40, 67)),  # the deep dwarves
            'bone': (57, 100, 88, 85, (34, 68)),
            'tuba': (58, 100, 74, 80, (24, 52)),
            'timp': (47, 108, 64, 90, (33, 57)),
            'taiko': (116, 104, 60, 85, (33, 60)),
            'knock': (115, 78, 96, 110, (50, 76)),
            'flute': (73, 96, 54, 100, (60, 93)),
            'harp': (46, 92, 28, 95, (36, 96)),
        },
        [
            ('P', 'The Low Pass', PASS),
            ('R', 'The Rune Stair', ['Bm', 'A/C#', 'D', 'Em', 'F#', 'G', 'A', 'F#']),
            ('D', 'Deepgate', ['Bm', 'C', 'Bm', 'Am', 'Bm', 'C', 'Em|C', 'Bm']),
            ('Q', 'The Mountain Turns Over', ['Em', 'C', 'G', 'F#']),
            ('E', 'The Far Side', ['D', 'G|D', 'Bm', 'A', 'D', 'Bm|G', 'D|A', 'D']),
            ('V', 'The Wind Again', ['G', 'Em', 'F#sus', 'F#']),
        ],
        target_db=-20.0,
        seed=23,
        drum_vol=92,
    )
    S.tempo += [(S.start('D'), 96), (S.start('Q'), 104), (S.start('E'), 88), (S.start('V'), 92)]
    S.trim = {'P': 0.98, 'R': 1.14, 'D': 0.99, 'Q': 0.9, 'E': 1.0, 'V': 1.22}

    def climb(bar, vel, lo=43):
        """Up and slipping back, never resting: the road."""
        for i, k in enumerate((0, 1, 2, 1, 2, 3, 2, 1)):
            q = bar * 4 + i / 2
            S.note('cel', S.at(q).tone(k, lo), q, 0.5, vel + (12 if i in (0, 4) else 0), art=0.8)

    b, t = S.sec['P'], S.start('P')
    S.dyn(t, horn=100, echo=90, trem=74, cel=94, timp=90)
    call = (
        'r:1 F#4:.5 B4:.5 D5:2  C#5:1.5 A4:.5 B4:2  r:1 D4:.5 G4:.5 B4:2  A4:4  '
        'r:1 E4:.5 G4:.5 B4:2  D5:1.5 C#5:.5 B4:2  B4:1.5 A4:.5 G4:2  F#4:3 r:1'
    )
    S.line('horn', t, call, 88, swell=8, bars=8)
    S.line('echo', t + 2, '  '.join(call.split('  ')[:7]), 58, bars=7)
    S.pad('trem', b, b + 8, 59, 78, 3, 50)
    for lb in range(8):
        climb(b + lb, 64)
        S.note('timp', S.at(t + lb * 4).low(33), t + lb * 4, 1.5, 58)

    b, t = S.sec['R'], S.start('R')
    S.dyn(t, pizz=104, bsn=98, knock=96, trem=62, cel=80)
    S.line(
        'bsn',
        t,
        'B2:1.5 C#3:.5 D3:1 B2:1  C#3:1.5 D3:.5 E3:1 C#3:1  D3:1.5 E3:.5 F#3:1 D3:1  E3:1.5 F#3:.5 G3:2  '
        'F#3:1.5 G3:.5 A#3:1 F#3:1  G3:1.5 A3:.5 B3:1 G3:1  A3:1.5 B3:.5 C#4:1 A3:1  A#3:1 C#4:1 F#3:2',
        88,
        art=0.8,
        bars=8,
    )
    for lb in range(8):
        q = t + lb * 4
        for i in range(8):  # careful feet
            S.note(
                'pizz', S.at(q).tone((0, 2, 1, 3)[i % 4], 59), q + i / 2, 0.4, 58 + (12 if i % 4 == 0 else 0)
            )
        S.note('knock', 55 if lb % 2 else 60, q + 2.5, 0.4, 52 + lb * 3)
        S.note('taiko', 40, q, 0.5, 56 + lb * 3)
    S.pad('trem', b + 4, b + 8, 59, 78, 3, 48)
    S.cresc('trem', t + 16, t + 32, 56, 104)
    S.roll('timp', 42, t + 29, t + 32, 34, 92)

    b, t = S.sec['D'], S.start('D')
    S.dyn(t, men=106, bone=88, tuba=96, taiko=106, timp=104, knock=90, cel=92)
    chant = (
        'B2:1 B2:.5 B2:.5 D3:1 B2:1  C3:1 C3:.5 E3:.5 G3:2  F#3:1 F#3:.5 E3:.5 D3:1 B2:1  E3:1.5 C3:.5 A2:2  '
        'B2:1 B2:.5 B2:.5 D3:1 F#3:1  G3:1 G3:.5 E3:.5 C3:2  E3:1 G3:1 E3:1 C3:1  B2:3 r:1'
    )
    S.line('men', t, chant, 100, art=0.9, bars=8)
    S.line('bone', t + 16, '  '.join(chant.split('  ')[4:]), 74, art=0.85, bars=4)
    S.line('men', t + 16, '  '.join(chant.split('  ')[4:]), 82, shift=12, art=0.9, bars=4)
    S.pad('cel', b, b + 8, 42, 60, 2, 62)
    for lb in range(8):
        q = t + lb * 4
        bass(S, 'tuba', b + lb, 80, beats=(0,), dur=3.4, lo=26)
        for k, v in ((0, 92), (1, 62), (2, 80), (2.5, 56), (3, 64)):
            S.note('taiko', 38 if k in (0, 2) else 45, q + k, 0.5, v)
        S.note('knock', 57, q + 1, 0.3, 66)
        S.note('knock', 57, q + 3, 0.3, 66)

    b, t = S.sec['Q'], S.start('Q')
    S.dyn(t, bone=104, tuba=104, str=96, taiko=108, timp=108, horn=100)
    # the Creed, shouted, and losing its footing
    S.line(
        'bone',
        t,
        'E3:1.5 E3:.5 E3:1 B2:1  E3:1.5 E3:.5 C3:1 r:1  D3:1.5 D3:.5 B2:1 r:1  A#2:1 r:3',
        98,
        art=0.72,
        bars=4,
    )
    S.line(
        'str',
        t,
        'B5:1 A5:1 G5:1 F#5:1  E5:1 D5:1 C5:1 B4:1  D5:1 C5:1 B4:1 G4:1  F#4:4',
        88,
        art=0.95,
        bars=4,
    )
    for lb in range(4):
        q = t + lb * 4
        bass(S, 'tuba', b + lb, 92, beats=(0,), dur=3.5, lo=26)
        S.roll('timp', S.at(q).low(33), q, q + 4, 88 - lb * 12, 60 - lb * 8)
        for k in (0, 0.75, 1.5, 2.25, 3) if lb < 3 else (0, 1.5):  # out of step with everything
            S.note('taiko', 36, q + k, 0.6, 94 - lb * 10)
    S.hit(CRASH, t, 76, 3)
    S.hit(CRASH, t + 8, 62, 3)

    b, t = S.sec['E'], S.start('E')
    S.dyn(t, horn=100, str=88, flute=92, harp=92, cel=80, tuba=70, timp=80)
    tune = HOME.split('  ')
    S.line('horn', t, '  '.join(tune[:4]), 86, shift=-5, swell=10, bars=4)
    S.line('str', t + 16, '  '.join(tune[4:]), 90, shift=7, swell=10, bars=4)
    S.line('flute', t + 16, '  '.join(tune[4:]), 74, shift=7, bars=4)
    S.pad('str', b, b + 4, 57, 76, 3, 50)
    S.pad('horn', b + 4, b + 8, 50, 66, 2, 62)
    S.pad('cel', b, b + 8, 40, 59, 3, 58)
    for lb in range(8):
        for i, k in enumerate((0, 2, 3, 4, 5, 4, 3, 2)):
            q = t + lb * 4 + i / 2
            S.note('harp', S.at(q).tone(k, 50), q, 1.5, 52 + (8 if i == 0 else 0))
    S.note('timp', 'D2', t + 16, 2, 60)

    b, t = S.sec['V'], S.start('V')
    S.dyn(t, trem=84, horn=84, echo=84, cel=88)
    S.pad('trem', b, b + 4, 59, 78, 3, 48)
    S.line('horn', t, 'r:1 D4:.5 G4:.5 B4:2  A4:1.5 G4:.5 E4:2  F#4:4  r:4', 70, swell=8, bars=4)
    S.line('echo', t + 2, 'r:1 D4:.5 G4:.5 B4:2  A4:1.5 G4:.5 E4:2', 48, bars=2)
    for lb in range(1, 4):
        climb(b + lb, 48 + lb * 5)
    S.roll('timp', 42, t + 13, t + 16, 24, 54)
    return S, ('horn', 'str', 'flute', 'bsn', 'men', 'bone')


ACTS = {'tusk': tusk, 'still': still, 'spine': spine}
if __name__ == '__main__':
    for name in [a for a in sys.argv[1:] if a in ACTS] or list(ACTS):
        song, tunes = ACTS[name]()
        song.main(tunes=tunes)
