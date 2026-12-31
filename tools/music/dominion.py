# The Brazen Dominion's street music, for Brassmouth and the villages on the Brass Road; it loops.
#   python3 tools/music/dominion.py [--midi] [--check] [--x3]  -> audio/dominion/brassmouth.mid / .mp3
#
# One tune, two ways (docs/dominion-design.md): the march the Creed plays it as, and the slow old song it was
# before the Creed got hold of it, which people hum when they think nobody's listening. An original tune in
# G minor, 92 bpm: accordion, clarinet and an old upright bass, with a little town band behind them.
#
#   A  Harbour Street    bars 0-7    the tune on an accordion, oom-pah, all a bit too neat
#   P  On Parade         bars 8-15   the band has it: trumpets, tuba, a side drum, everybody in step
#   N  Netmenders' Row   bars 16-23  the same tune in B flat, slowly, on a clarinet, with the drum gone home
#   Q  Behind the Door   bars 24-31  accordion and clarinet together, a waltz trying to get out of a march
#   E  Five to Twelve    bars 32-35  a bell, twice; the tune stops halfway, and picks itself up again
from loopkit import Song, voice
import os

TUNE_H = ['Gm', 'Gm', 'Cm', 'D7', 'Gm', 'Eb', 'Cm|D7', 'Gm']
SOFT_H = ['Bb', 'Gm', 'Eb', 'F7', 'Bb', 'Eb|Cm', 'F7', 'Bb']
S = Song(
    'Brassmouth',
    'dominion/brassmouth',
    92,
    {
        'acc': (21, 92, 56, 70, (53, 84)),
        'cla': (71, 92, 74, 90, (50, 84)),
        'bass': (32, 108, 64, 50, (28, 55)),
        'tuba': (58, 108, 84, 65, (26, 52)),
        'tpt': (56, 96, 44, 80, (55, 82)),
        'horn': (60, 88, 36, 85, (41, 74)),
        'low': (48, 78, 88, 85, (36, 62)),
        'gtr': (24, 84, 40, 65, (45, 76)),
        'bell': (14, 96, 64, 105, (43, 67)),
    },
    [
        ('A', 'Harbour Street', TUNE_H),
        ('P', 'On Parade', TUNE_H),
        ('N', "Netmenders' Row", SOFT_H),
        ('Q', 'Behind the Door', TUNE_H),
        ('E', 'Five to Twelve', ['Gm', 'Cm', 'D7', 'D7']),
    ],
    target_db=-20.0,
    seed=31,
    kit=48,
    drum_vol=88,
)
S.tempo += [(S.start('N'), 76), (S.start('Q'), 86), (S.start('E'), 80), (S.end - 3, 92)]
S.trim = {'A': 1.0, 'P': 1.02, 'N': 0.78, 'Q': 1.02, 'E': 1.3}
SNARE, KICK = 38, 36

TUNE = (
    'G4:1 G4:.5 A4:.5 Bb4:1 G4:1  D5:1.5 C5:.5 Bb4:1 A4:1  C5:1 C5:.5 D5:.5 Eb5:1 C5:1  A4:3 D4:1  '
    'G4:1 G4:.5 A4:.5 Bb4:1 D5:1  G5:1.5 F5:.5 Eb5:1 Bb4:1  C5:1 Eb5:1 D5:1 F#4:1  G4:3 r:1'
)
SONG = (
    'D5:1.5 C5:.5 Bb4:1 F4:1  D5:1.5 C5:.5 Bb4:2  G4:1 Bb4:1 Eb5:1 D5:1  C5:4  '
    'D5:1.5 Eb5:.5 F5:1 D5:1  G5:1.5 F5:.5 Eb5:1 C5:1  Bb4:1 A4:1 C5:1 A4:1  Bb4:3 r:1'
)


def oompah(bar, tr, vel, chop='acc', lo=55, hi=70, cv=46):
    q = bar * 4
    pv = None
    for k in (0, 2):
        c = S.at(q + k)
        n = c.low(28)
        if k == 2 and not S.split(bar):
            n += 7 if n + 7 <= 47 else -5
        S.note(tr, max(28, n), q + k, 0.9, vel + (6 if k == 0 else 0), art=0.7)
        if chop:
            pv = voice(pv, c, lo, hi, 3)
            for p in pv:
                S.note(chop, p, q + k + 1, 0.4, cv, art=0.7)


def side_drum(bar, vel):
    q = bar * 4
    for k, v in ((0, 0), (1, -12), (1.5, -20), (1.75, -18), (2, -4), (3, -12), (3.25, -22), (3.5, -18)):
        S.hit(SNARE, q + k, vel + v)
    S.hit(KICK, q, vel)
    S.hit(KICK, q + 2, vel - 6)


# ---- A  Harbour Street
b, t = S.sec['A'], S.start('A')
S.dyn(t, acc=100, bass=92, gtr=88)
S.line('acc', t, TUNE, 82, art=0.86, bars=8)
for i in range(8):
    oompah(b + i, 'bass', 78, chop='gtr', lo=52, hi=69, cv=52)
    if i >= 4:
        side_drum(b + i, 34 + i * 2)

# ---- P  On Parade
b, t = S.sec['P'], S.start('P')
S.dyn(t, tpt=96, tuba=96, horn=88, low=76)
S.line('tpt', t, TUNE, 86, art=0.8, bars=8)
S.line(
    'horn',
    t,
    'D4:2 G4:2  Bb4:2 G4:2  Eb4:2 G4:2  F#4:3 D4:1  D4:2 G4:2  Bb4:2 G4:2  Eb4:2 F#4:2  D4:3 r:1',
    70,
    bars=8,
)
for i in range(8):
    oompah(b + i, 'tuba', 86, chop='acc', cv=44)
    side_drum(b + i, 66 + (6 if i == 3 or i == 7 else 0))

# ---- N  Netmenders' Row
b, t = S.sec['N'], S.start('N')
S.dyn(t, cla=100, gtr=92, bass=76, low=62)
S.line('cla', t, SONG, 74, swell=12, bars=8)
S.pad('low', b, b + 8, 46, 62, 3, 44)
for i in range(8):
    for j, k in enumerate((0, 2, 1, 3, 2, 4, 3, 1)):
        q = (b + i) * 4 + j * 0.5
        S.note('gtr', S.at(q).tone(k, 48), q, 1.3, 50 + (8 if j == 0 else 0))
    S.note('bass', S.at((b + i) * 4).low(28), (b + i) * 4, 3, 58)

# ---- Q  Behind the Door
b, t = S.sec['Q'], S.start('Q')
S.dyn(t, acc=94, cla=88, bass=88, gtr=84)
S.line('acc', t, TUNE, 70, art=0.95, bars=8)
S.line(
    'cla',
    t,
    'Bb4:3 D5:1  F5:2 D5:2  G5:2 Eb5:2  D5:1 C5:1 A4:2  Bb4:3 A4:1  G4:2 Bb4:2  Eb4:2 D4:2  G4:3 r:1',
    62,
    swell=10,
    bars=8,
)
for i in range(8):
    q = (b + i) * 4
    pv = voice(None, S.at(q), 52, 69, 3)
    S.note('bass', S.at(q).low(28), q, 1.4, 72, art=0.8)
    for k in (1.5, 3):  # three beats leaning on four
        for p in voice(pv, S.at(q + k), 52, 69, 3):
            S.note('gtr', p, q + k, 0.6, 48)

# ---- E  Five to Twelve
b, t = S.sec['E'], S.start('E')
S.dyn(t, bell=100, acc=84, low=56, bass=80)
S.note('bell', 'G2', t, 7, 82)
S.note('bell', 'G2', t + 8, 6, 68)
S.line('acc', t + 2, 'G4:1 G4:.5 A4:.5  Bb4:1 r:3', 54, art=0.85)
S.line('cla', t + 10, 'A4:1 C5:1  Bb4:1 A4:1 F#4:1 D4:1', 54)
S.pad('low', b, b + 4, 43, 62, 3, 40)
for k in range(4):
    S.hit(SNARE, t + 14 + k * 0.5, 26 + k * 6)

if __name__ == '__main__':
    os.makedirs(os.path.join(os.path.dirname(__file__), '..', '..', 'audio', 'dominion'), exist_ok=True)
    S.main(tunes=('acc', 'tpt', 'cla', 'horn'))
