# The Ossuary Crusade: two loops of exactly the same length, played together (js/catacomb.js).
#   python3 tools/music/crusade.py [vigil|cold ...] [--midi] [--check] [--x3]   -> audio/crusade/<name>.mid / .mp3
#
#   vigil  always there: the lance in the dark. A plainchant for low men over an organ pedal and a slow
#          heartbeat; dry bones (xylophone and bassoon); the Order's Litany, whose tune falls like a shooting
#          star; and the Unquiet, a voice that can't settle on its note.
#   cold   faded in as the cold spots close on the lance: low strings running in 8ths, drums, tremolo and
#          trombones over the same harmony. It can come in at any bar, so it never has a quiet stretch.
# G minor with a Phrygian A flat, 66 bpm, 28 bars. Both must keep the same bpm and FORM, or they drift apart.
# The little explorer has his own march instead (corvanthe_junior.py crusade).
import sys
from loopkit import Song

BPM = 66
FORM = [
    ('L', 'The Long Dark', ['Gm', 'Gm', 'Ab', 'Gm', 'Cm', 'Gm', 'Ab', 'Dsus|D']),
    ('B', 'Dry Bones', ['Gm', 'Ab', 'Gm', 'Ebm', 'Cm', 'D']),
    ('H', "The Order's Litany", ['Gm', 'D', 'Eb', 'Bb', 'Cm|Gm', 'Eb|F', 'Gm|D', 'G']),
    ('U', 'The Unquiet', ['Gm', 'Ebm', 'Gm', 'Ab', 'Cm', 'Dsus|D']),
]
CHANT = (
    'G3:1.5 A3:.5 Bb3:1 A3:1  G3:3 r:1  Ab3:1 C4:1 Bb3:.5 Ab3:1.5  G3:3 r:1  '
    'C4:1.5 Bb3:.5 C4:1 Eb4:1  D4:1.5 C4:.5 Bb3:2  C4:1 Bb3:1 Ab3:1 C4:1  G3:2 F#3:2'
)
LITANY = (
    'D5:1.5 C5:.5 Bb4:1 G4:1  A4:3 r:1  G4:1 Bb4:1 Eb5:1.5 D5:.5  D5:3 r:1  '
    'Eb5:1.5 C5:.5 D5:1 Bb4:1  G4:1 Bb4:1 C5:1 A4:1  Bb4:1 G4:1 A4:1 F#4:1  G4:4'
)
KICK, TOM, LOWTOM, RIM = 36, 45, 41, 37


def star(S, beat, vel):
    """A shooting star: five quick notes falling on the celesta."""
    chord = S.at(beat)
    for i, k in enumerate((6, 5, 4, 3, 2)):
        S.note('cel', chord.tone(k, 74), beat + i * 0.125, 1.2, vel - i * 5)


def vigil():
    S = Song(
        'The Vigil',
        'crusade/vigil',
        BPM,
        {
            'men': (52, 104, 58, 100, (43, 67)),
            'choir': (52, 96, 70, 105, (55, 84)),
            'ooh': (53, 92, 44, 115, (60, 86)),
            'organ': (19, 84, 64, 100, (43, 79)),
            'pedal': (19, 92, 64, 90, (24, 48)),
            'low': (48, 88, 82, 90, (31, 62)),
            'bsn': (70, 100, 50, 85, (34, 67)),
            'bones': (13, 84, 88, 90, (55, 91)),  # xylophone
            'bell': (14, 74, 92, 105, (43, 74)),
            'cel': (8, 88, 36, 105, (62, 108)),
            'horn': (60, 90, 78, 95, (41, 74)),
            'timp': (47, 96, 64, 90, (33, 55)),
        },
        FORM,
        target_db=-21.5,
        seed=31,
        drum_vol=80,
    )
    S.trim = {'L': 1.09, 'B': 0.95, 'H': 1.04, 'U': 1.13}

    def heart(b0, b1, vel):
        for bar in range(b0, b1):
            for k, v in ((0, 0), (0.5, -14)):
                S.note('timp', 'G2' if S.at(bar * 4).root in (7, 0, 3) else 'D2', bar * 4 + k, 0.6, vel + v)

    b, t = S.sec['L'], S.start('L')
    S.dyn(t, men=100, pedal=88, organ=70, low=60)
    S.line('men', t, CHANT, 82, art=0.98, swell=8, bars=8)
    for lb in range(8):
        for h in (0, 2) if S.split(b + lb) else (0,):
            S.note('pedal', S.at(t + lb * 4 + h).low(31), t + lb * 4 + h, 2 if S.split(b + lb) else 4, 60)
    S.pad('organ', b + 4, b + 8, 55, 72, 3, 42)
    heart(b, b + 8, 62)
    S.note('bell', 'G3', t, 4, 56)
    S.note('bell', 'G3', t + 12, 4, 46)
    star(S, t + 7, 50)
    star(S, t + 23, 54)

    b, t = S.sec['B'], S.start('B')
    S.dyn(t, bsn=100, bones=96, low=66, pedal=70)
    S.line(
        'bsn',
        t,
        'G2:1 Bb2:.5 D3:.5 G3:1 F#3:.5 r:.5  Ab3:1.5 G3:.5 Eb3:1 C3:1  D3:1 G3:.5 A3:.5 Bb3:1 A3:.5 r:.5  '
        'Bb3:1.5 Ab3:.5 Gb3:1 Eb3:1  C3:1 Eb3:1 G3:1.5 Eb3:.5  D3:2 F#3:1 A3:1',
        82,
        shift=0,
        bars=6,
    )
    rattle = ((0.5, 0), (0.75, 2), (1.5, 1), (2.5, 3), (2.75, 2), (3.25, 1), (3.5, 0))
    for lb in range(6):
        q = t + lb * 4
        for k, tone in rattle if lb % 2 == 0 else rattle[2:]:
            S.note('bones', S.at(q + k).tone(tone, 67), q + k, 0.2, 62 - (lb % 2) * 8)
        S.hit(RIM, q + 1, 40)
        S.hit(RIM, q + 3.75, 32)
    S.pad('low', b, b + 6, 43, 60, 2, 50)
    heart(b, b + 6, 56)

    b, t = S.sec['H'], S.start('H')
    S.dyn(t, choir=88, men=88, organ=92, pedal=100, low=84, horn=84)
    S.line('choir', t, LITANY, 84, art=0.98, swell=8, bars=8)
    S.line('horn', t + 16, '  '.join(LITANY.split('  ')[4:]), 72, shift=-12, bars=4)
    S.pad('organ', b, b + 8, 50, 70, 3, 58)
    S.pad('men', b + 2, b + 8, 48, 65, 2, 62)
    S.pad('low', b + 4, b + 8, 43, 60, 2, 60)
    for lb in range(8):
        for h in (0, 2):
            S.note('pedal', S.at(t + lb * 4 + h).low(31), t + lb * 4 + h, 2, 70)
    heart(b, b + 7, 60)
    for lb in (1, 3, 7):  # the star falls in each rest of the tune
        star(S, t + lb * 4 + (3 if lb < 7 else 1.5), 62)
    S.note('bell', 'G3', t, 4, 60)
    S.note('bell', 'G3', t + 28, 4, 54)
    S.roll('timp', 38, t + 24, t + 28, 26, 58)

    b, t = S.sec['U'], S.start('U')
    S.dyn(t, ooh=92, low=66, pedal=72, cel=92)
    S.line(
        'ooh',
        t,
        'D5:2.5 Eb5:.5 D5:1  Bb4:1.5 B4:.5 Bb4:2  D5:1 F#5:.5 G5:1.5 D5:1  Eb5:1.5 D5:.5 C5:2  '
        'G5:1.5 F#5:.5 G5:1 Eb5:1  D5:2 A4:2',
        72,
        art=1,
        swell=14,
        bars=6,
    )
    S.pad('low', b, b + 6, 43, 62, 3, 50)
    for lb in range(6):
        S.note('pedal', S.at(t + lb * 4).low(31), t + lb * 4, 4, 50)
        for i, k in enumerate((3, 4, 3, 5)):
            S.note('cel', S.at(t + lb * 4 + i).tone(k, 62), t + lb * 4 + i + 0.5, 1.2, 46 - i * 3)
    heart(b, b + 6, 58)
    S.note('bell', 'G3', t + 8, 4, 48)
    return S, ('men', 'choir', 'bsn', 'ooh')


def cold():
    S = Song(
        'The Cold Closes',
        'crusade/cold',
        BPM,
        {
            'spic': (48, 110, 74, 65, (36, 62)),  # low strings, short
            'bass': (43, 104, 80, 60, (24, 50)),
            'trem': (44, 90, 44, 90, (62, 84)),
            'bone': (57, 88, 88, 80, (38, 65)),
            'taiko': (116, 104, 60, 80, (28, 48)),
            'tick': (45, 84, 34, 70, (67, 93)),  # plucked strings, the Reliquary's pulse
        },
        FORM,
        target_db=-21.0,
        seed=37,
        drum_vol=84,
    )
    prev = None
    for bar in range(S.nbars):
        q = bar * 4
        for i in range(8):  # G G Ab G: the bass line leans on the note above and falls back
            c = S.at(q + i / 2)
            n = c.low(36) + (12 if i in (3, 6) else 1 if i == 5 else 0)
            for j in (0, 0.25) if i % 4 != 3 else (0,):
                S.note('spic', n, q + i / 2 + j, 0.2, (84 if i % 4 == 0 else 66) - (14 if j else 0), art=0.85)
        for h in (0, 1.5, 3):  # 3+3+2, as the battle theme's forge
            S.note('bass', S.at(q + h).low(28), q + h, 0.8, 84 if h == 0 else 70)
            S.note('taiko', 36, q + h, 0.5, 86 if h == 0 else 68)
        for k, n, v in ((2, LOWTOM, 58), (2.5, LOWTOM, 44), (3.5, TOM, 56), (3.75, TOM, 48)):
            S.hit(n, q + k, v)
        prev = S.pad('trem', bar, bar + 1, 62, 79, 3, 56, prev)
        S.cresc('trem', q, q + 3.5, 62, 100)
        for i in range(8):
            S.note(
                'tick',
                S.at(q + i / 2).tone(3 if i % 2 == 0 else 4, 67),
                q + i / 2,
                0.2,
                56 if i % 2 == 0 else 42,
            )
        if bar % 2:  # the trombones answer every second bar
            r = S.at(q + 2).low(43)
            S.note('bone', r + 1, q + 2, 0.5, 76)
            S.note('bone', r, q + 2.5, 1.4, 82)
    return S, ()


LOOPS = {'vigil': vigil, 'cold': cold}
if __name__ == '__main__':
    for name in [a for a in sys.argv[1:] if a in LOOPS] or list(LOOPS):
        song, tunes = LOOPS[name]()
        song.main(tunes=tunes)
