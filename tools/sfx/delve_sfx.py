# The Stoneheart Delve's sound effects, synthesised from scratch (numpy only, no samples or soundfont),
# with the same building blocks as the Moriquende's (tools/sfx/forest_sfx.py).
#   python3 tools/sfx/delve_sfx.py [name ...]      → audio/sfx/delve/<name>.mp3
#   python3 tools/sfx/delve_sfx.py --wav [name]    also keeps the .wav next to it, to listen closely
# Played by js/mine.js (MINE_SFX): the engine queues events (S.snd, `sound` in js/mine_engine.js) and the
# screen plays them; picks, chisels and the anvil are the screen's own ambience while someone works.
# Everything happens underground, so the rooms are stone: short, dark, close reverbs.
import os, sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import forest_sfx as F

SR = F.SR
F.OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'audio', 'sfx', 'delve')
T, filt, env, place, glide, osc, finish, drum, bell = (
    F.T,
    F.filt,
    F.env,
    F.place,
    F.glide,
    F.osc,
    F.finish,
    F.drum,
    F.bell,
)


def noise(sec):
    return F.noise(sec)


def rng():
    return F.rng


def cave(x, rt=1.1, wet=0.32, dark=2600):
    """A tunnel: short and dark."""
    return F.reverb(x, rt=rt, wet=wet, dark=dark, pre=0.012)


def ring(fs, sec, damp=1.0):
    """Struck metal or stone: inharmonic partials (freq, amp, decay)."""
    t = T(sec)
    x = sum(a * np.sin(2 * np.pi * f * t + rng().uniform(0, 6)) * np.exp(-t / (d * damp)) for f, a, d in fs)
    return x * np.minimum(1, t / 0.0006)  # a hair of attack, or it clicks


def tick(sec, lo, hi, d):
    return filt(noise(sec), lo, hi) * env(int(sec * SR), 0.0003, d)


def pebbles(out, at, span, n, gain=0.3, lo=1200, hi=6000):
    """Grit and small stones skittering down after a blow."""
    for _ in range(n):
        L = rng().uniform(0.008, 0.03)
        place(out, tick(L, lo, hi, L / 3), at + rng().uniform(0, span) ** 1.4, gain * rng().uniform(0.3, 1))


# ── work ───────────────────────────────────────────────────────────────
def pick():
    """A pick bites rock: a bright chink, the thud of the blow, a little grit."""
    out = np.zeros(int(0.9 * SR))
    f0 = rng().uniform(1900, 2300)
    place(out, ring(((f0, 1, 0.05), (f0 * 1.73, 0.5, 0.03), (f0 * 2.9, 0.25, 0.015)), 0.3), 0, 0.5)
    place(out, tick(0.02, 1500, 9000, 0.004), 0, 0.9)
    place(out, drum(110, 0.06, drop=0.6, body=0.3, click=0.9, sec=0.25), 0.002, 0.55)
    pebbles(out, 0.03, 0.35, 7, 0.18)
    return finish(cave(filt(out, 90, 9000), rt=0.9, wet=0.28))


def dig():
    """A face of rock gives way: a crack, then stones tumbling to the floor."""
    out = np.zeros(int(1.6 * SR))
    place(out, tick(0.05, 400, 5000, 0.012), 0, 1.0)
    for k in range(7):
        at = 0.04 + k * rng().uniform(0.05, 0.12)
        place(
            out,
            drum(rng().uniform(70, 140), 0.08, drop=0.5, body=0.6, click=0.6, sec=0.3),
            at,
            0.7 - 0.07 * k,
        )
    pebbles(out, 0.06, 0.8, 22, 0.25, 900, 5000)
    out += filt(noise(len(out) / SR), 60, 400) * np.exp(-T(len(out) / SR) / 0.25) * 0.15  # the dust
    return finish(cave(filt(out, 50, 7000)))


def chisel():
    """The mason dressing a block: mallet on chisel, two taps, a scrape."""
    out = np.zeros(int(0.9 * SR))
    for k, at in enumerate((0, 0.21)):
        f0 = 2700 + 150 * k
        place(out, ring(((f0, 1, 0.03), (f0 * 2.3, 0.4, 0.015)), 0.2), at, 0.4)
        place(out, drum(230, 0.04, drop=0.4, body=0.4, click=0.8, sec=0.15), at, 0.45)  # the wooden mallet
        pebbles(out, at + 0.01, 0.12, 4, 0.12, 2500, 8000)
    sc = filt(noise(0.18), 2000, 6000) * np.sin(np.linspace(0, np.pi, int(0.18 * SR))) ** 2
    place(out, sc, 0.5, 0.12)
    return finish(cave(out, rt=0.8, wet=0.25))


def anvil():
    """The smith at the forge: hammer on hot bronze, a ringing anvil, and the hiss of the quench."""
    out = np.zeros(int(2.2 * SR))
    for k, at in enumerate((0, 0.38, 0.62)):
        f0 = 980 * (1 + 0.02 * k)
        place(
            out,
            ring(((f0, 1, 0.5), (f0 * 2.43, 0.55, 0.25), (f0 * 3.9, 0.3, 0.12), (f0 * 5.6, 0.15, 0.06)), 1.0),
            at,
            0.4 - 0.08 * k,
        )
        place(out, tick(0.015, 1200, 9000, 0.003), at, 0.8)
    hiss = filt(noise(0.9), 3000, 11000) * env(int(0.9 * SR), 0.01, 0.3)
    place(out, hiss, 1.15, 0.18)
    return finish(cave(out, rt=1.2, wet=0.3, dark=4500))


def build():
    """A dressed block set in place: a heavy stone thud and a settling grind."""
    out = np.zeros(int(1.0 * SR))
    place(out, drum(62, 0.16, drop=0.9, body=0.8, click=0.5, sec=0.6), 0, 1.0)
    place(out, tick(0.04, 300, 3000, 0.01), 0, 0.6)
    gr = filt(noise(0.25), 200, 1500) * np.sin(np.linspace(0, np.pi, int(0.25 * SR)))
    place(out, gr, 0.1, 0.2)
    return finish(cave(filt(out, 35, 5000)))


# ── the mountain ───────────────────────────────────────────────────────
def creak():
    """The roof complains: a slow groan of strained stone and a trickle of grit."""
    sec = 2.0
    t = T(sec)
    u = t / sec
    groan = osc(glide(48, 41, sec), [(1, 1), (2, 0.6), (3, 0.35), (5, 0.15)], vib=0.03, vib_hz=7)
    groan *= np.sin(np.pi * u) ** 2 * (0.6 + 0.4 * filt(noise(sec), None, 12) * 6)
    out = np.zeros(int(2.6 * SR))
    place(out, filt(groan, 30, 900), 0, 0.6)
    for at in (0.5, 1.1, 1.4):
        place(out, tick(0.03, 800, 4000, 0.006), at, 0.4)  # little cracks
    pebbles(out, 1.0, 1.0, 14, 0.12, 1500, 6000)
    return finish(cave(out, rt=1.4, wet=0.35, dark=1800))


def cavein():
    """The roof comes down: a crack like a shot, a roar of falling rock, boulders, then the dust."""
    sec = 4.5
    out = np.zeros(int(sec * SR))
    place(out, tick(0.08, 200, 6000, 0.02), 0, 1.0)
    L = 3.2
    u = T(L) / L
    roar = filt(noise(L), 25, 700) * np.minimum(1, u / 0.06) * np.exp(-u * 2.4)
    place(out, roar, 0.05, 0.9)
    for k in range(18):
        at = 0.08 + rng().uniform(0, 1.8) ** 1.3
        place(
            out,
            drum(rng().uniform(38, 90), 0.25, drop=0.6, body=0.9, click=0.4, sec=0.8),
            at,
            rng().uniform(0.4, 0.9),
        )
    pebbles(out, 0.3, 3.0, 60, 0.18, 800, 5000)
    return finish(cave(filt(out, 25, 6000), rt=2.0, wet=0.4, dark=1500))


def tremor():
    """Something moving in the deep rock: a low rumble that swells and passes, grit shaking loose."""
    sec = 3.6
    t = T(sec)
    u = t / sec
    rum = filt(noise(sec), 22, 110) * np.sin(np.pi * u) ** 1.5 * (1 + 0.5 * np.sin(2 * np.pi * 2.3 * t))
    rum += osc(np.full(len(t), 31.0), [(1, 1), (2, 0.4)]) * np.sin(np.pi * u) ** 2 * 0.3
    out = np.zeros(int(4.0 * SR))
    place(out, rum, 0, 1.0)
    pebbles(out, 0.8, 2.2, 24, 0.07, 1500, 6000)
    return finish(cave(out, rt=1.6, wet=0.3, dark=1200))


def roar():
    """An elemental breaks out of the rock: grinding stone that rises into a deep, hollow bellow."""
    sec = 2.4
    t = T(sec)
    u = t / sec
    grind = filt(noise(sec), 80, 1400) * (np.abs(np.sin(2 * np.pi * 9 * t)) ** 3) * np.minimum(1, u * 4)
    voice = osc(
        glide(55, 78, sec, 0.6) * (1 - 0.15 * u**2),
        [(1, 1), (2, 0.8), (3, 0.6), (4, 0.4), (6, 0.2)],
        vib=0.02,
        vib_hz=6,
    )
    voice = filt(voice, 40, 1100) * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.2
    out = np.zeros(int(3.2 * SR))
    place(out, grind, 0, 0.45)
    place(out, voice, 0.2, 0.8)
    place(out, tick(0.06, 300, 4000, 0.015), 0, 0.8)  # the rock splits
    pebbles(out, 0.0, 1.5, 30, 0.2, 900, 5000)
    return finish(cave(out, rt=1.7, wet=0.38, dark=2000))


def clash():
    """A war-hammer on stone hide: a deep crack, a bronze ring, chips flying."""
    out = np.zeros(int(1.2 * SR))
    place(out, drum(85, 0.12, drop=1.0, body=0.8, click=1.0, sec=0.5), 0, 1.0)
    f0 = rng().uniform(620, 720)
    place(out, ring(((f0, 1, 0.22), (f0 * 2.7, 0.5, 0.1), (f0 * 4.4, 0.3, 0.05)), 0.7), 0.003, 0.3)
    place(out, tick(0.04, 600, 7000, 0.008), 0, 0.9)
    pebbles(out, 0.02, 0.4, 12, 0.3, 1200, 7000)
    return finish(cave(out))


def flood():
    """Water breaks in: rock splits, a rushing gush that settles into a running stream, a few gurgles."""
    sec = 4.0
    t = T(sec)
    u = t / sec
    out = np.zeros(int(4.6 * SR))
    place(out, tick(0.06, 300, 5000, 0.015), 0, 0.9)
    rush = filt(noise(sec), 200, 3500) * np.minimum(1, u / 0.05) * (0.35 + 0.65 * np.exp(-u * 3))
    rush *= 1 + 0.3 * filt(noise(sec), None, 6) * 8
    place(out, rush, 0.03, 0.8)
    for k in range(9):  # bubbles: little rising blips
        L = 0.07
        f0 = rng().uniform(300, 700)
        place(
            out,
            osc(glide(f0, f0 * 1.8, L), [(1, 1)]) * np.sin(np.linspace(0, np.pi, int(L * SR))),
            0.4 + k * 0.33 + rng().uniform(0, 0.1),
            0.25,
        )
    return finish(cave(out, rt=1.3, wet=0.35, dark=3000))


def magma():
    """Magma breaks in: a deep rumble, thick slow bubbles bursting, and the hiss of rock scorching."""
    sec = 4.2
    t = T(sec)
    u = t / sec
    out = np.zeros(int(4.8 * SR))
    rum = filt(noise(sec), 20, 120) * np.sin(np.pi * np.minimum(1, u * 1.3)) * 1.2
    place(out, rum, 0, 1.0)
    for k in range(7):  # thick bubbles: a low thump and a pop
        at = 0.3 + k * 0.52 + rng().uniform(0, 0.15)
        place(out, drum(rng().uniform(60, 95), 0.12, drop=0.4, body=0.5, click=0.2, sec=0.4), at, 0.55)
        place(out, tick(0.02, 600, 3000, 0.005), at + 0.08, 0.3)
    hiss = filt(noise(sec), 2500, 9000) * np.sin(np.pi * u) ** 2
    place(out, hiss, 0.2, 0.12)
    return finish(cave(out, rt=1.6, wet=0.35, dark=1800))


# ── the crew ───────────────────────────────────────────────────────────
def toll():
    """A death: one low bell, tolled twice, far up at the hold."""
    out = np.zeros(int(6.0 * SR))
    for at in (0, 2.4):
        place(out, bell(110, sec=3.6), at, 0.7)
        place(out, bell(220.5, sec=2.0), at, 0.15)
    return finish(cave(out, rt=2.8, wet=0.45, dark=2200))


def knock(gain=1.0):
    """A knuckle on a heavy oak door: the door's low boom, a woody knock, the rap of the knuckle."""
    sec = 0.35
    t = T(sec)
    boom = np.sin(2 * np.pi * 95 * t * (1 + 0.15 * np.exp(-t / 0.01))) * np.exp(-t / 0.07)
    wood = filt(noise(sec), 250, 1400) * np.exp(-t / 0.025)
    mode = np.sin(2 * np.pi * rng().uniform(330, 370) * t) * np.exp(-t / 0.04) * 0.35
    rap = filt(noise(sec), 1500, 5000) * np.exp(-t / 0.004) * 0.5
    return (boom * 0.9 + wood * 0.8 + mode + rap) * np.minimum(1, t / 0.0008) * gain


def letter():
    """A letter from Stonedeep: a messenger knocks at the gate door (knock-knock, knock), the seal snaps,
    the paper unfolds."""
    out = np.zeros(int(2.0 * SR))
    for at, g in ((0.0, 0.9), (0.17, 1.0), (0.5, 1.0)):
        place(out, knock(g * rng().uniform(0.92, 1.0)), max(0, at + rng().uniform(-0.01, 0.01)), 0.8)
    place(out, tick(0.03, 1500, 6000, 0.006), 1.0, 0.55)  # the wax seal snaps
    for k in range(3):  # paper unfolding
        L = 0.12
        place(
            out, filt(noise(L), 1800, 8000) * np.sin(np.linspace(0, np.pi, int(L * SR))), 1.1 + k * 0.13, 0.2
        )
    return finish(cave(out, rt=0.9, wet=0.22, dark=4000))


def horn_note(f, sec, bright=1.0):
    t = T(sec)
    tr = f * (0.96 + 0.04 * np.minimum(1, t / 0.08))
    x = osc(
        tr,
        [(1, 1), (2, 0.6 * bright), (3, 0.4 * bright), (4, 0.2 * bright), (5, 0.1 * bright)],
        vib=0.004,
        vib_hz=5,
    )
    return filt(x, 60, 2600) * np.minimum(1, t / 0.06) * np.minimum(1, (sec - t) / 0.25)


def arrive():
    """Newcomers at the gate: a short dwarf horn call, two notes, the second held."""
    out = np.zeros(int(2.6 * SR))
    place(out, horn_note(146.8, 0.35), 0, 0.6)  # D3
    place(out, horn_note(220.0, 1.1), 0.4, 0.7)  # A3
    return finish(cave(out, rt=1.8, wet=0.35, dark=3000))


def caravan():
    """A caravan from Anvilmoot: ox-cart wheels on stone, harness bells, a horn at the gate."""
    sec = 3.4
    out = np.zeros(int(sec * SR))
    at = 0.0
    while at < 2.4:  # iron tyres over the flags
        place(out, drum(rng().uniform(140, 180), 0.05, drop=0.3, body=0.3, click=0.7, sec=0.2), at, 0.3)
        at += rng().uniform(0.17, 0.26)
    for k in range(9):  # harness bells
        place(
            out,
            bell(rng().choice([1760, 1975.5, 2349.3]), sec=0.6),
            0.1 + k * 0.27 + rng().uniform(0, 0.05),
            0.1,
        )
    place(out, horn_note(196.0, 0.3), 2.0, 0.55)
    place(out, horn_note(293.7, 0.9), 2.32, 0.6)
    w = T(sec)
    out *= np.minimum(1, w / 0.6)
    return finish(cave(out, rt=1.4, wet=0.3, dark=3500))


def coins():
    """A trade struck: coins counted onto the table."""
    out = np.zeros(int(1.1 * SR))
    for k in range(6):
        f0 = rng().uniform(3200, 4600)
        place(
            out,
            ring(((f0, 1, 0.08), (f0 * 1.52, 0.6, 0.05), (f0 * 2.2, 0.3, 0.03)), 0.25),
            k * rng().uniform(0.07, 0.11),
            0.3,
        )
    return finish(cave(out, rt=0.7, wet=0.2, dark=7000))


# ── Durin's art ────────────────────────────────────────────────────────
def chant():
    """Durin binds: a low sung drone on D in fifths, rune-stones ringing softly on it."""
    sec = 3.2
    t = T(sec)
    u = t / sec
    sh = np.sin(np.pi * u) ** 1.2
    voice = sum(
        osc(np.full(len(t), f), [(1, 1), (2, 0.5), (3, 0.35), (4, 0.2), (5, 0.12)], vib=0.006, vib_hz=4.5) * a
        for f, a in ((73.4, 1), (110.0, 0.6), (146.8, 0.3))
    )
    voice = filt(voice, 50, 1600) * sh * (1 + 0.25 * np.sin(2 * np.pi * 0.9 * t))
    out = np.zeros(int(4.2 * SR))
    place(out, voice, 0, 0.6)
    for k, f in enumerate((587.3, 880.0, 1174.7)):
        place(out, ring(((f, 1, 0.9), (f * 2.76, 0.3, 0.3)), 1.8), 0.5 + 0.8 * k, 0.12)
    return finish(cave(out, rt=2.0, wet=0.4, dark=3000))


def bound():
    """An elemental bound: a deep gong of stone that settles, and every rune ringing at once."""
    out = np.zeros(int(4.5 * SR))
    place(out, drum(46, 1.2, drop=0.3, body=1.0, click=0.3, sec=3.0), 0, 0.9)
    place(
        out,
        ring(((92, 1, 1.6), (92 * 2.32, 0.5, 0.9), (92 * 4.1, 0.25, 0.4), (92 * 6.3, 0.12, 0.2)), 3.0),
        0,
        0.5,
    )
    for k, f in enumerate((587.3, 740.0, 880.0, 1174.7)):  # D major, opening up
        place(out, bell(f, sec=2.4), 0.25 + 0.09 * k, 0.16)
    return finish(cave(out, rt=2.4, wet=0.42, dark=3500))


def heart():
    """The Mountain's Heart wakes: three staff blows on the stone, then a slow, huge heartbeat and a groan."""
    out = np.zeros(int(7.0 * SR))
    for k in range(3):
        place(out, drum(70, 0.18, drop=1.0, body=0.6, click=1.0, sec=0.6), k * 0.5, 0.6)
    for k in range(4):
        at = 2.0 + k * 1.05
        place(out, drum(34, 0.35, drop=0.8, body=1.0, click=0.15, sec=1.2), at, 0.9)
        place(out, drum(30, 0.3, drop=0.8, body=1.0, click=0.1, sec=1.0), at + 0.26, 0.6)
    sec = 4.0
    t = T(sec)
    u = t / sec
    groan = osc(glide(36, 44, sec, 0.7), [(1, 1), (2, 0.7), (3, 0.5), (4, 0.3)], vib=0.015, vib_hz=3)
    place(out, filt(groan, 25, 700) * np.sin(np.pi * u) ** 1.5, 2.2, 0.5)
    pebbles(out, 2.0, 4.5, 40, 0.1, 900, 5000)
    return finish(cave(filt(out, 22, 6000), rt=2.6, wet=0.42, dark=1600))


# ── milestones ─────────────────────────────────────────────────────────
def pattern():
    """The Mason's Eye names a pattern: a bright little rising arpeggio on struck stone and bell."""
    out = np.zeros(int(2.0 * SR))
    for k, f in enumerate((587.3, 740.0, 880.0, 1174.7)):  # D F# A D
        place(out, bell(f, sec=1.4), k * 0.09, 0.3)
    return finish(cave(out, rt=1.3, wet=0.3, dark=6000))


def stair():
    """The stair is cut: a horn call down the shaft (D A D') over a drum, answered from below."""
    out = np.zeros(int(4.5 * SR))
    place(out, drum(55, 0.6, click=0.3), 0, 0.6)
    for at, f, L in ((0, 146.8, 0.4), (0.45, 220.0, 0.4), (0.9, 293.7, 1.3)):
        place(out, horn_note(f, L), at, 0.6)
    place(out, filt(horn_note(146.8, 1.2, 0.6), None, 900), 2.5, 0.35)  # the echo from below
    return finish(cave(out, rt=2.2, wet=0.4, dark=2600))


def assay():
    """The Thane's Assay: two horns in the forge rhythm 3+3+2, then a held D major chord."""
    out = np.zeros(int(4.5 * SR))
    e = 60 / 120 / 2
    for i, h in enumerate((0, 3, 6)):
        place(out, horn_note(146.8, 0.28), h * e, 0.5)
        place(out, horn_note(220.0, 0.28), h * e, 0.35)
        place(out, drum(58, 0.4, click=0.3), h * e, 0.45)
    for f in (146.8, 185.0, 220.0, 293.7):
        place(out, horn_note(f, 1.8), 8 * e, 0.3)
    place(out, drum(50, 0.9, click=0.3, sec=2.0), 8 * e, 0.6)
    return finish(cave(out, rt=2.2, wet=0.38, dark=3000))


SOUNDS = {
    'pick': pick,
    'dig': dig,
    'chisel': chisel,
    'anvil': anvil,
    'build': build,
    'creak': creak,
    'cavein': cavein,
    'tremor': tremor,
    'roar': roar,
    'flood': flood,
    'magma': magma,
    'clash': clash,
    'toll': toll,
    'letter': letter,
    'arrive': arrive,
    'caravan': caravan,
    'coins': coins,
    'chant': chant,
    'bound': bound,
    'heart': heart,
    'pattern': pattern,
    'stair': stair,
    'assay': assay,
}

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SOUNDS)
    for n in names:
        F.rng = np.random.default_rng(sum(map(ord, n)) + 101)  # each sound its own fixed stream
        F.write(n, SOUNDS[n](), '--wav' in sys.argv)
