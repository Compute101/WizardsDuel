# The Red Wallow: the Xangar fighting pit's drums (maps/xangar_pit.json), a seamless loop.
#   python3 tools/music/xangar_pit.py           -> audio/xangar_pit.mid / .mp3
#   python3 tools/music/xangar_pit.py --check   -> also print ranges, loudness and the seam
#   python3 tools/music/xangar_pit.py --x3      -> also xangar_pit_x3.mp3 (the loop three times)
#
# The user's brief: the pit's own drum music (it borrowed the tavern jigs). The Xangar are the red, fight-loving
# older orc tribe: fair fights to the finish, a crowd on the stands, a healer after every bout. So it's drums
# first, an original groove (not the Corvanthe theme, and not its 3+3+2 forge rhythm): a heavy stomp in 4/4 at
# 108 with the off-beat "and-a" kick that makes it lurch, hand drums, the crowd's claps and stamps, war-horns
# (trombones and tuba) calling on E with a flat second (F) and a flat fifth (B flat), and the stands grunting.
#
#   A  Gathering    bars 0-7    one great drum, then the stamp and the claps; a low drone
#   B  The Call     bars 8-15   the full stomp; the horns call and the crowd grunts "Hu!" on four
#   C  Blood-call   bars 16-23  taiko and tom rolls, the snare doubles, the stands chant on two notes
#   D  The Bout     bars 24-31  everything; the horns a step up, a crash every four bars
#   E  Breath       bars 32-39  the healer's moment: the big drum and hand drums alone, building back to A
import os, random, subprocess, sys, tempfile, wave
import numpy as np
import mido

HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(HERE, '..', '..', 'audio')
NAME = 'xangar_pit'
SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
TPB = 480
BPM = 108
TAIL_BEATS = 8
rnd = random.Random(4417)

# track -> (GM program, volume, pan, reverb, playable range); 'kit' is the percussion channel (10)
PARTS = {
    'kit': (0, 118, 64, 60, (35, 81)),
    'taiko': (116, 112, 54, 70, (33, 60)),
    'toms': (117, 100, 76, 60, (36, 60)),
    'timp': (47, 104, 64, 70, (38, 55)),
    'horn': (57, 100, 46, 80, (40, 70)),  # trombones: the war-horn call
    'tuba': (58, 100, 72, 70, (28, 55)),
    'choir': (52, 92, 64, 90, (40, 64)),  # the stands: low "aah" grunts and a chant
    'drone': (89, 70, 64, 90, (28, 56)),  # a low warm pad under it all
}
ev, chans, LEVEL = {}, {}, {}


def ch(tr):
    if tr not in chans:
        if tr == 'kit':
            c = 9
        else:
            used = set(chans.values())
            c = next(i for i in range(16) if i != 9 and i not in used)
        chans[tr] = c
        prog, vol, pan, rev, _ = PARTS[tr]
        LEVEL[tr] = 100
        ev[tr] = [
            (0, mido.Message('program_change', channel=c, program=prog)),
            (0, mido.Message('control_change', channel=c, control=7, value=vol)),
            (0, mido.Message('control_change', channel=c, control=10, value=pan)),
            (0, mido.Message('control_change', channel=c, control=11, value=100)),
            (0, mido.Message('control_change', channel=c, control=91, value=rev)),
            (0, mido.Message('control_change', channel=c, control=93, value=0)),
        ]
    return chans[tr]


def cc(tr, beat, val, ctl=11):
    ev[tr].append(
        (
            int(beat * TPB),
            mido.Message('control_change', channel=ch(tr), control=ctl, value=max(0, min(127, int(val)))),
        )
    )


def cresc(tr, b0, b1, v0, v1):
    ch(tr)
    steps = max(2, int((b1 - b0) * 4))
    for k in range(steps + 1):
        cc(tr, b0 + (b1 - b0) * k / steps, v0 + (v1 - v0) * k / steps)
    LEVEL[tr] = v1


def note(tr, n, start, dur, vel, jitter=4, art=0.9):
    c = ch(tr)
    vel = max(1, min(127, int(vel + rnd.randint(-jitter, jitter))))
    s = int((start + rnd.uniform(-0.008, 0.008)) * TPB) if tr == 'kit' else int(start * TPB)
    s = max(0, s)
    e = min(int((start + dur * art) * TPB), END_BEATS * TPB - 8)
    ev[tr].append((s, mido.Message('note_on', channel=c, note=int(n), velocity=vel)))
    ev[tr].append((max(s + 10, e), mido.Message('note_off', channel=c, note=int(n), velocity=0)))


NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def N(s):
    pc, i = NAMES[s[0]], 1
    while s[i] in '#b':
        pc += 1 if s[i] == '#' else -1
        i += 1
    return pc + 12 * (int(s[i:]) + 1)


def line(tr, bar, s, vel, shift=0, art=0.92):
    """'E3:1.5 F3:.5 r:2' from the start of a bar."""
    t = bar * 4
    for tok in s.split():
        nm, d = tok.split(':')
        d = float(d)
        if nm != 'r':
            note(tr, N(nm) + shift, t, d, vel + (4 if d >= 2 else 0), art=art if d >= 0.5 else min(art, 0.8))
        t += d


# ---- the drums: 16 steps a bar; 'X' loud, 'x' normal, 'o' soft, '.' rest --------------------------
KIT = {
    'kick': 36,
    'kick2': 35,
    'snare': 38,
    'rim': 37,
    'clap': 39,
    'tomlo': 41,
    'tommid': 45,
    'tomhi': 48,
    'crash': 49,
    'china': 52,
    'ride': 51,
    'tamb': 54,
    'cabasa': 69,
    'bongolo': 61,
    'bongohi': 60,
    'congalo': 64,
    'congahi': 63,
    'stamp': 41,  # the stands stamping: a low floor tom, doubled with the kick
}
VEL = {'X': 118, 'x': 96, 'o': 66, '.': 0}


def grid(tr, bar, pat, pitch, scale=1.0, swing=0.0):
    """One bar of 16 steps; swing nudges every second sixteenth late (the lurch)."""
    for i, c in enumerate(pat.replace(' ', '')):
        v = VEL[c]
        if not v:
            continue
        t = bar * 4 + i * 0.25 + (swing * 0.25 if i % 2 else 0)
        note(tr, pitch, t, 0.25, v * scale)


def kit(bar, name, pat, scale=1.0, swing=0.08):
    grid('kit', bar, pat, KIT[name], scale, swing)


# the stomp: BOOM . . boom | BOOM . boom . with the "and-a" kick that lurches into the next bar
STOMP = 'X..x X.x. X..x X.ox'
STOMP_B = 'X..x X.x. X..x XxXo'  # every fourth bar: the run into the downbeat
CLAPS = '.... x... .... x...'
CLAPS2 = '.... x..o .... x.o.'
TAMB = 'o.o. o.o. o.o. o.oo'
BONGO = '..o. .ox. ..o. .oxo'
CONGA = 'x..o ..x. x..o ..xo'


def section_drums(b, n, **on):
    for k in range(n):
        bar = b + k
        last = k % 4 == 3
        if on.get('heart'):
            # the lone great drum: two beats, like a heart, the second one quieter
            note('taiko', N('A1'), bar * 4, 1, 112)
            note('taiko', N('A1'), bar * 4 + 0.75, 1, 80)
            note('taiko', N('A1'), bar * 4 + 2, 1, 104)
            if k >= 4:
                note('taiko', N('A1'), bar * 4 + 2.75, 1, 74)
        if on.get('stomp'):
            kit(bar, 'kick', STOMP_B if last else STOMP, on.get('stomp'))
            kit(bar, 'stamp', 'x... x... x... x...', 0.7 * on.get('stomp'))
        if on.get('claps'):
            kit(bar, 'clap', CLAPS2 if k % 2 else CLAPS, on.get('claps'))
        if on.get('snare'):
            kit(
                bar,
                'snare',
                '.... X... .... X..o' if not on.get('double') else '..o. X..o ..o. X.xo',
                on['snare'],
            )
        if on.get('tamb'):
            kit(bar, 'tamb', TAMB, on['tamb'])
        if on.get('hands'):
            kit(bar, 'bongohi', BONGO, on['hands'])
            kit(bar, 'congalo', CONGA, on['hands'] * 0.9)
        if on.get('taiko'):
            note('taiko', N('E2'), bar * 4, 1.5, 120)
            note('taiko', N('E2'), bar * 4 + 2.5, 1, 96)
            if last:
                for i, t in enumerate((3, 3.25, 3.5, 3.75)):
                    note('taiko', N('E2') - (0 if i < 2 else 5), bar * 4 + t, 0.25, 90 + i * 8)
        if on.get('rolls') and last:
            # a tom roll down the kit into the next bar
            for i, (p, t) in enumerate(
                ((52, 2), (52, 2.25), (48, 2.5), (48, 2.75), (45, 3), (43, 3.25), (40, 3.5), (40, 3.75))
            ):
                note('toms', p, bar * 4 + t, 0.25, 84 + i * 5)
        if on.get('crash') and k % 4 == 0:
            kit(bar, 'crash', 'X... .... .... ....', 0.9)
        if on.get('china') and k % 2 == 1:
            kit(bar, 'china', '.... .... .... x...', 0.75)
        if on.get('timp') and last:
            for i in range(8):
                note('timp', N('E2'), bar * 4 + 2 + i * 0.25, 0.25, 70 + i * 6)


# ---- the sections --------------------------------------------------------------------------------
SECTIONS = [('A', 'Gathering'), ('B', 'The Call'), ('C', 'Blood-call'), ('D', 'The Bout'), ('E', 'Breath')]
SEC = {k: i * 8 for i, (k, _) in enumerate(SECTIONS)}
NBARS = 8 * len(SECTIONS)
END_BEATS = NBARS * 4
A, B, C, D, E = (SEC[k] for k in 'ABCDE')

# the drone: E with a fifth, low and warm; it drops to F for a bar now and then (the flat second)
DRONE = ['E', 'E', 'E', 'F', 'E', 'E', 'Bb', 'E']


def drone(b, n, vel=70):
    for k in range(n):
        r = DRONE[k % 8]
        note('drone', N(r + '2'), (b + k) * 4, 4, vel, art=1.0)
        note('drone', N(r + '2') + 7, (b + k) * 4, 4, vel - 14, art=1.0)


# the war-horn call (trombones; the tuba doubles an octave down): E, a flat second, a flat fifth
CALL = [
    'E3:1.5 E3:.5 F3:1 E3:1',
    'G3:1 F3:.5 E3:.5 Bb2:2',
    'E3:1.5 E3:.5 F3:1 G3:1',
    'A3:1 Bb3:1 A3:.5 G3:.5 E3:1',
]


def horns(b, n, shift=0, vel=96, every=2):
    for k in range(0, n, every):
        s = CALL[(k // every) % 4]
        line('horn', b + k, s, vel, shift)
        line('tuba', b + k, s, vel - 10, shift - 12)


def grunts(b, n, vel=96):
    # the stands: a short low "Hu!" on beat four (and on the "and" of three in the second bar of each pair)
    for k in range(n):
        bar = b + k
        for p in (N('E3'), N('B2')):
            note('choir', p, bar * 4 + 3, 0.35, vel, art=0.6)
            if k % 2:
                note('choir', p, bar * 4 + 2.5, 0.3, vel - 16, art=0.6)


def chant(b, n, vel=88):
    # two notes, a fourth apart, like a crowd chanting a fighter's name: "HAXX-rikk, HAXX-rikk"
    for k in range(n):
        bar = b + k
        for p, t, d in ((N('A3'), 0, 1), (N('E3'), 1, 1), (N('A3'), 2, 1), (N('E3'), 3, 0.75)):
            note('choir', p, bar * 4 + t, d, vel + (8 if t in (0, 2) else 0), art=0.8)
            note('choir', p - 12, bar * 4 + t, d, vel - 12, art=0.8)


# A  Gathering: one great drum, then the stamp; claps from bar 4; a low drone
section_drums(A, 8, heart=True)
section_drums(A + 2, 6, stomp=0.75)
section_drums(A + 4, 4, claps=0.8, hands=0.6)
drone(A, 8, 64)
cresc('drone', A * 4, A * 4 + 16, 60, 100)
cresc('kit', A * 4, (A + 8) * 4, 84, 108)
for b in (A + 6, A + 7):
    grunts(b, 1, 80)

# B  The Call: the full stomp, horns calling every two bars, the stands grunting
section_drums(B, 8, stomp=1.0, claps=1.0, snare=0.85, tamb=0.7, hands=0.75, taiko=True)
horns(B, 8)
grunts(B, 8)
drone(B, 8, 72)

# C  Blood-call: taiko and tom rolls, the snare doubles, the chant
section_drums(
    C,
    8,
    stomp=1.0,
    claps=0.9,
    snare=0.95,
    double=True,
    tamb=0.8,
    hands=0.9,
    taiko=True,
    rolls=True,
    china=True,
)
chant(C, 8)
drone(C, 8, 74)
for b in range(C + 4, C + 8, 2):
    line('tuba', b, 'E1:2 F1:1 E1:1', 100)

# D  The Bout: everything, horns a whole step up, a crash every four bars
section_drums(
    D,
    8,
    stomp=1.1,
    claps=1.0,
    snare=1.0,
    double=True,
    tamb=0.9,
    hands=1.0,
    taiko=True,
    rolls=True,
    crash=True,
    timp=True,
)
horns(D, 8, shift=2, vel=104, every=2)
grunts(D, 8, 104)
drone(D, 8, 78)

# E  Breath: the healer's moment, the big drum and the hand drums alone, building back toward A's heartbeat
section_drums(E, 8, heart=True)
section_drums(E, 8, hands=0.55)
section_drums(E + 4, 4, claps=0.6)
section_drums(E + 6, 2, stomp=0.6, timp=True)
drone(E, 8, 62)
cresc('drone', E * 4, E * 4 + 8, 100, 72)
cresc('drone', END_BEATS - 8, END_BEATS - 0.1, 72, 60)
cresc('kit', E * 4, E * 4 + 4, 108, 88)
cresc('kit', END_BEATS - 4, END_BEATS - 0.1, 88, 84)
line('horn', E + 7, 'r:2 E3:1 E3:1', 80)  # one horn, far off, calling them back


# ---- output ----------------------------------------------------------------
ORDER = {'program_change': 0, 'control_change': 0, 'note_off': 1, 'note_on': 2}


def seconds(beat):
    return beat * 60 / BPM


def save(path, tail=0):
    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('track_name', name='The Red Wallow'))
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM), time=0))
    for name, lst in ev.items():
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        tr.append(mido.MetaMessage('track_name', name=name))
        last = 0
        for at_, msg in sorted(lst, key=lambda x: (max(0, x[0]), ORDER[x[1].type])):
            at_ = max(0, at_)
            tr.append(msg.copy(time=at_ - last))
            last = at_
        tr.append(mido.MetaMessage('end_of_track', time=max(0, int((END_BEATS + tail) * TPB) - last)))
    mid.save(path)


def write_wav(path, a, sr):
    o = wave.open(path, 'wb')
    o.setnchannels(a.shape[1])
    o.setsampwidth(2)
    o.setframerate(sr)
    o.writeframes(a.astype(np.int16).tobytes())
    o.close()


TARGET_DB = -19.0  # overall RMS: under the towns' themes (about -16); drums carry, so it needn't be loud
CEIL = 0.89  # the limiter's ceiling (of full scale)


def level(out, sr):
    """Bring the loop to TARGET_DB, with a smooth look-ahead limiter so the drum hits don't clip.
    The gain envelope is worked out round the loop (wrapped), so the seam isn't touched by it."""
    x = out / 32767
    x *= 10 ** ((TARGET_DB - 20 * np.log10(np.sqrt((x.mean(axis=1) ** 2).mean()))) / 20)
    blk = sr // 100  # 10 ms blocks
    n = len(x) // blk + 1
    pad = np.concatenate([x, x[: n * blk - len(x)]])
    peak = np.abs(pad).reshape(n, blk, -1).max(axis=(1, 2))
    g = np.minimum(1, CEIL / np.maximum(peak, 1e-6))
    g = np.minimum.reduce([np.roll(g, -k) for k in range(4)])  # 40 ms look-ahead
    for _ in range(2):  # release: ease back up over about 300 ms
        for i in range(-60, 2 * n):
            g[i % n] = min(g[i % n], g[(i - 1) % n] + 0.004)
    g = np.convolve(np.concatenate([g[-5:], g, g[:5]]), np.ones(5) / 5, 'same')[5:-5]
    gs = np.repeat(g, blk)[: len(x)]
    x = np.clip(x * gs[:, None], -CEIL, CEIL)
    print(
        'levelled to %.1f dB RMS; limiter took up to %.1f dB off the loudest moments'
        % (TARGET_DB, -20 * np.log10(g.min()))
    )
    return x * 32767


def render(mp3_path, x3=False):
    """A seamless loop: the reverb tail past the loop's end is folded back onto its start."""
    tmp = tempfile.mkdtemp()
    mpath, raw, loop = (os.path.join(tmp, f) for f in ('t.mid', 'raw.wav', 'loop.wav'))
    save(mpath, TAIL_BEATS)
    gain = 0.6
    while True:
        subprocess.run(
            ['fluidsynth', '-ni', '-g', str(gain), '-r', '44100', '-F', raw, SF2, mpath],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        w = wave.open(raw)
        chn, sr = w.getnchannels(), w.getframerate()
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, chn).astype(np.float32)
        if np.abs(a).max() < 32000:
            break
        gain *= 0.75
    L = int(round(seconds(END_BEATS) * sr))
    out = a[:L].copy()
    tail = a[L:][:L]
    out[: len(tail)] += tail
    out = level(out, sr)
    write_wav(loop, out, sr)
    ff = ['ffmpeg', '-y', '-loglevel', 'error']
    subprocess.run(ff + ['-i', loop, '-b:a', '128k', mp3_path], check=True)
    if x3:
        subprocess.run(
            ff + ['-stream_loop', '2', '-i', loop, '-b:a', '128k', mp3_path[:-4] + '_x3.mp3'], check=True
        )
    print('The Red Wallow: loop %.1f s, %d bars at %d bpm; synth gain %.2f' % (L / sr, NBARS, BPM, gain))
    return out, sr


def check(a, sr):
    names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
    nm = lambda n: '%s%d' % (names[n % 12], n // 12 - 1)
    print('\nSections')
    for key, title in SECTIONS:
        print('  %5.1f s  bar %2d  %s' % (seconds(SEC[key] * 4), SEC[key], title))
    print('  %5.1f s  loop point' % seconds(END_BEATS))
    print('\nRanges')
    for tr, lst in ev.items():
        ns = [m.note for _, m in lst if m.type == 'note_on']
        if not ns:
            continue
        lo, hi = PARTS[tr][4]
        flag = '' if lo <= min(ns) and max(ns) <= hi else '   <-- OUT OF RANGE'
        print('  %-6s %-4s - %-4s %4d notes%s' % (tr, nm(min(ns)), nm(max(ns)), len(ns), flag))
    m = a.mean(axis=1) / 32767
    rms = lambda seg: 20 * np.log10(max(1e-6, np.sqrt((seg**2).mean())))
    win = 5 * sr
    print('\nLoudness, RMS per 5 s (dBFS)')
    for i in range(0, len(m) - sr, win):
        v = rms(m[i : i + win])
        print(
            '  %3d-%3d s %6.1f dB  %s'
            % (i / sr, min(len(m), i + win) / sr, v, '#' * max(0, int((v + 48) * 1.2)))
        )
    print('  overall %.1f dB' % rms(m))
    print(
        '\nSeam: last 1 s %.1f dB, first 1 s %.1f dB, sample step %.4f'
        % (rms(m[-sr:]), rms(m[:sr]), abs(m[0] - m[-1]))
    )


if __name__ == '__main__':
    os.makedirs(OUTDIR, exist_ok=True)
    save(os.path.join(OUTDIR, NAME + '.mid'))
    if '--midi' not in sys.argv:
        a, sr = render(os.path.join(OUTDIR, NAME + '.mp3'), '--x3' in sys.argv)
        if '--check' in sys.argv:
            check(a, sr)
