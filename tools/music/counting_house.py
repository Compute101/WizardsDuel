# The Counting House: the Free Ports' trading game, a loop.
#   python3 tools/music/counting_house.py [--midi] [--check] [--x3]  -> audio/counting_house.mid / .mp3
#
# Two bands on opposite quays playing the same tune against each other (docs/freeports-design.md, "Music"):
# squeezebox, plucked bass, hand-claps, warm and quick; and, this being the clerk's office, an abacus clicking
# under it all. An original tune in G, 104 bpm, kept light and quiet so it can go round while you do your sums.
#
#   A  Narrowgate      bars 0-7    the tune on the squeezebox, bass and guitar, the abacus
#   B  Eastgate        bars 8-15   the other quay has it on a mandolin, half a bar behind, and the claps come in
#   C  Out on the tide bars 16-23  E minor: a clarinet, long notes, the sea under it. Somebody's a long way off
#   D  The bridge shut bars 24-31  both bands together at last, the tune in thirds
#   E  Sums            bars 32-35  just the bass, the abacus and a bit of the tune, back round to the top
from loopkit import Song, DRUMS

S = Song(
    'The Counting House',
    'counting_house',
    104,
    {
        'box': (21, 100, 48, 70, (55, 88)),  # the squeezebox on this quay
        'mand': (25, 96, 88, 70, (55, 91)),  # the mandolin on the other
        'gtr': (24, 92, 74, 60, (40, 76)),
        'bass': (32, 112, 62, 40, (28, 55)),
        'clar': (71, 96, 58, 90, (50, 86)),
        'str': (48, 84, 70, 95, (43, 84)),
        'aba': (115, 74, 100, 30, (60, 96)),  # woodblock: the beads
    },
    [
        ('A', 'Narrowgate', ['G', 'C', 'G', 'D', 'G', 'C', 'G/D|D', 'G']),
        ('B', 'Eastgate', ['G', 'C', 'G', 'D', 'G', 'C', 'G/D|D', 'G']),
        ('C', 'Out on the tide', ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D']),
        ('D', 'The bridge shut', ['G', 'C', 'G', 'D', 'G', 'C', 'G/D|D', 'G']),
        ('E', 'Sums', ['G', 'C', 'Am', 'D']),
    ],
    target_db=-22,
    seed=12,
    drum_vol=84,
)
S.trim = {'A': 1.0, 'B': 0.95, 'C': 0.86, 'D': 0.94, 'E': 1.15}
CLAP = 39

T1 = 'D5:.5 B4:.5 G4:.5 B4:.5 D5:1 E5:.5 D5:.5  C5:1 E5:.5 G5:.5 E5:1.5 r:.5  D5:.5 B4:.5 G4:.5 B4:.5 D5:1 B4:.5 G4:.5  A4:1 F#4:.5 A4:.5 D5:1.5 r:.5'
T2 = 'D5:.5 B4:.5 G4:.5 B4:.5 D5:1 G5:.5 F#5:.5  E5:1 C5:.5 E5:.5 G5:1.5 E5:.5  D5:.5 E5:.5 D5:.5 B4:.5 A4:.5 B4:.5 C5:.5 A4:.5  G4:2.5 r:1.5'
LONG1 = 'B4:3 A4:.5 G4:.5  E5:4  D5:2.5 B4:1.5  A4:4'
LONG2 = 'B4:3 D5:.5 E5:.5  G5:3 E5:1  C5:2 E5:1 D5:1  D5:3 r:1'
# the same tune a third or so under, for when the two bands agree
H1 = 'B4:.5 G4:.5 D4:.5 G4:.5 B4:1 C5:.5 B4:.5  G4:1 C5:.5 E5:.5 C5:1.5 r:.5  B4:.5 G4:.5 D4:.5 G4:.5 B4:1 G4:.5 D4:.5  F#4:1 D4:.5 F#4:.5 A4:1.5 r:.5'
H2 = 'B4:.5 G4:.5 D4:.5 G4:.5 B4:1 D5:.5 D5:.5  C5:1 G4:.5 C5:.5 E5:1.5 C5:.5  B4:.5 C5:.5 B4:.5 G4:.5 F#4:.5 G4:.5 A4:.5 F#4:.5  D4:2.5 r:1.5'


def groove(b0, b1, bass=84, gtr=58, claps=0, walk=False):
    for bar in range(b0, b1):
        t = bar * 4
        for k, (q, ln) in enumerate(((0, 1.2), (1.5, 0.4), (2, 1.4))):
            c = S.at(t + q)
            n = c.low(31) if k != 1 else c.low(31) + 7
            while n > 55:
                n -= 12
            S.note('bass', n, t + q, ln, bass - (12 if k == 1 else 0), art=0.8)
        if walk:
            S.note('bass', S.at(t + 3.5).low(31), t + 3.5, 0.4, bass - 16, art=0.8)
        if gtr:
            for q in (1, 2.5, 3):
                c = S.at(t + q)
                for i, k in enumerate((1, 2, 3)):
                    S.note('gtr', c.tone(k, 50), t + q + i * 0.02, 0.45, gtr - i * 3, art=0.7)
        if claps:
            S.hit(CLAP, t + 1, claps)
            S.hit(CLAP, t + 2.5, claps - 14)
            S.hit(CLAP, t + 3, claps - 4)


def abacus(b0, b1, vel=46):
    """Beads: three quick ones and a stop, never quite the same."""
    pats = ((0.5, 0.75, 1, 2.5), (0.25, 0.5, 2, 2.25, 3.5), (1.5, 1.75, 2, 3), (0.5, 1, 1.25, 2.75, 3.25))
    for bar in range(b0, b1):
        for i, q in enumerate(pats[bar % 4]):
            S.note('aba', (88, 84, 91, 86, 79)[(i + bar) % 5], bar * 4 + q, 0.12, vel - (i % 2) * 9)


# ---- A
b, t = S.sec['A'], S.start('A')
S.dyn(t, box=84, bass=92, gtr=78, aba=76)
groove(b, b + 8)
abacus(b, b + 8)
S.line('box', t, T1, 78, bars=4)
S.line('box', t + 16, T2, 80, bars=4)

# ---- B  half a bar behind, as if across the water
b, t = S.sec['B'], S.start('B')
S.dyn(t, mand=92, box=60, bass=94, gtr=74)
groove(b, b + 8, claps=54)
abacus(b, b + 8, 38)
S.line('mand', t, T1, 82, bars=4)
S.line('mand', t + 16, T2, 84, bars=4)
S.line('box', t + 6, 'E5:.5 G5:.5 E5:1', 56)
S.line('box', t + 14, 'D5:.5 A4:.5 F#4:1', 56)
S.line('box', t + 22, 'G5:.5 E5:.5 C5:1', 56)
S.line('box', t + 29, 'G4:.5 B4:.5 D5:.5 G5:1.5', 60)

# ---- C
b, t = S.sec['C'], S.start('C')
S.dyn(t, clar=84, str=58, bass=84, gtr=66, aba=60)
groove(b, b + 8, bass=74, gtr=48)
S.pad('str', b, b + 8, 50, 74, 3, 50)
S.line('clar', t, LONG1, 78, swell=10, bars=4)
S.line('clar', t + 16, LONG2, 80, swell=12, bars=4)
S.cresc('str', t + 16, t + 32, 56, 78)

# ---- D
b, t = S.sec['D'], S.start('D')
S.dyn(t, box=88, mand=86, bass=98, gtr=80, str=56, aba=70)
groove(b, b + 8, bass=88, claps=60, walk=True)
abacus(b, b + 8, 40)
S.line('box', t, T1, 82, bars=4)
S.line('mand', t, H1, 76, bars=4)
S.line('box', t + 16, T2, 84, bars=4)
S.line('mand', t + 16, H2, 78, bars=4)
S.pad('str', b + 4, b + 8, 50, 74, 3, 42)

# ---- E
b, t = S.sec['E'], S.start('E')
S.dyn(t, box=70, bass=88, aba=84, gtr=66, clar=70)
groove(b, b + 4, bass=78, gtr=0)
abacus(b, b + 4, 54)
S.line('box', t + 4, 'E5:.5 G5:.5 E5:2 r:1', 58)
S.line('clar', t + 8, 'C5:1 A4:.5 C5:.5 E5:2  D5:2 F#4:1 A4:1', 58, bars=2)

if __name__ == '__main__':
    S.main(tunes=('box', 'mand', 'clar'))
