# Shared kit for the town and road loops (corvanthe_road.py, hollowmere.py): a Song holds the parts, the
# harmony and the events, and renders them to a seamless MP3 loop (FluidSynth + FluidR3_GM, the reverb tail
# folded onto the start, a limiter worked round the loop). Grown from gilden.py's own helpers.
# Needs: mido, numpy, fluidsynth, ffmpeg (apt-get install fluidsynth fluid-soundfont-gm).
import itertools, os, random, subprocess, sys, tempfile, wave
import numpy as np
import mido

HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(HERE, '..', '..', 'audio')
SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
TPB = 480
TAIL_BEATS = 8
DRUMS = 'drums'
ORDER = {'set_tempo': 0, 'program_change': 0, 'control_change': 1, 'note_off': 2, 'note_on': 3}
LETTER = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
PCS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def pitch_class(s):
    """'Bb4' -> (10, '4')"""
    pc, i = LETTER[s[0]], 1
    while i < len(s) and s[i] in '#b':
        pc += 1 if s[i] == '#' else -1
        i += 1
    return pc % 12, s[i:]


def N(s):
    pc, octave = pitch_class(s)
    return pc + 12 * (int(octave) + 1)


def name_of(n):
    return '%s%d' % (PCS[n % 12], n // 12 - 1)


class Chord:
    QUAL = {
        '': [0, 4, 7],
        'm': [0, 3, 7],
        'sus': [0, 5, 7],
        '5': [0, 7, 12],
        '7': [0, 4, 7, 10],
        'm7': [0, 3, 7, 10],
    }

    def __init__(self, nm):
        main, _, slash = nm.partition('/')
        self.name = nm
        self.root, q = pitch_class(main)
        self.iv = self.QUAL[q]
        self.bass = pitch_class(slash)[0] if slash else self.root
        self.pcs = sorted({(self.root + i) % 12 for i in self.iv})

    def low(self, lo=33):
        return lo + (self.bass - lo) % 12

    def tone(self, k, lo):
        return lo + (self.root - lo) % 12 + self.iv[k % 3] + 12 * (k // 3)


def voice(prev, c, lo, hi, n):
    """n-part voicing of chord c in lo..hi that moves least from prev."""
    cand = [p for p in range(lo, hi + 1) if p % 12 in c.pcs]
    want = c.pcs if len(c.pcs) < 3 else [(c.root + i) % 12 for i in c.iv[1:2] + c.iv[3:]]
    best, bc = None, 1e9
    for combo in itertools.combinations(cand, n):
        if any(b - a < 3 for a, b in zip(combo, combo[1:])) or combo[-1] - combo[0] > 17:
            continue
        have = {p % 12 for p in combo}
        cost = 8 * sum(w not in have for w in want) + 4 * max(0, min(n, len(c.pcs)) - len(have))
        cost += sum(abs(a - b) for a, b in zip(combo, prev)) if prev else abs(combo[n // 2] - (lo + hi) / 2)
        if cost < bc:
            best, bc = combo, cost
    return list(best)


class Song:
    def __init__(self, title, file, bpm, parts, sections, target_db, seed=1, kit=48, drum_vol=96):
        """parts: track -> (GM program, volume, pan, reverb, (lowest, highest)), 15 at most.
        sections: (key, title, [a chord a bar, or 'X|Y' for two halves])."""
        assert len(parts) <= 15, 'one MIDI channel a part'
        self.title, self.file, self.parts, self.sections = title, file, parts, sections
        self.target = target_db
        self.rnd = random.Random(seed)
        self.harm, self.sec = [], {}
        for key, _, names in sections:
            self.sec[key] = len(self.harm)
            for nm in names:
                h = [Chord(x) for x in nm.split('|')]
                self.harm.append(h if len(h) == 2 else h * 2)
        self.nbars = len(self.harm)
        self.end = self.nbars * 4
        self.tempo = [(0, bpm)]
        self.ev, self.chan, self.level = {}, {}, {}
        self.trim = {}  # section key -> how hard everyone plays there, to balance the sections
        for i, (tr, (prog, vol, pan, rev, _)) in enumerate(parts.items()):
            self._part(tr, i + (i >= 9), prog, vol, pan, rev)
        self._part(DRUMS, 9, kit, drum_vol, 64, 75)

    def _part(self, tr, c, prog, vol, pan, rev):
        self.chan[tr], self.level[tr] = c, 100
        cc = lambda k, v: (0, mido.Message('control_change', channel=c, control=k, value=v))
        self.ev[tr] = [(0, mido.Message('program_change', channel=c, program=prog))]
        self.ev[tr] += [cc(7, vol), cc(10, pan), cc(91, rev), cc(11, 100)]

    # ---- time and harmony
    def start(self, key):
        return self.sec[key] * 4

    def seconds(self, beat):
        t, last, bpm = 0.0, 0.0, self.tempo[0][1]
        for b, v in sorted(self.tempo):
            if b >= beat:
                break
            t += (b - last) * 60 / bpm
            last, bpm = b, v
        return t + (beat - last) * 60 / bpm

    def at(self, beat):
        return self.harm[int(beat // 4) % self.nbars][0 if beat % 4 < 2 else 1]

    def split(self, bar):
        return self.harm[bar][0].name != self.harm[bar][1].name

    # ---- events
    def cc(self, tr, beat, val, ctl=11):
        v = max(0, min(127, int(val)))
        m = mido.Message('control_change', channel=self.chan[tr], control=ctl, value=v)
        self.ev[tr].append((int(beat * TPB), m))

    def dyn(self, beat, **levels):
        for tr, v in levels.items():
            self.level[tr] = v
            self.cc(tr, beat, v)

    def cresc(self, tr, b0, b1, v0, v1):
        steps = max(2, int((b1 - b0) * 4))
        for k in range(steps + 1):
            self.cc(tr, b0 + (b1 - b0) * k / steps, v0 + (v1 - v0) * k / steps)
        self.level[tr] = v1

    def note(self, tr, n, start, dur, vel, art=0.98, jitter=3):
        n = N(n) if isinstance(n, str) else int(n)
        here = max((k for k in self.sec if self.start(k) <= start + 0.01), key=self.sec.get)
        vel *= self.trim.get(here, 1)
        vel = max(1, min(127, int(vel + self.rnd.randint(-jitter, jitter))))
        s = int(start * TPB)
        e = max(s + 10, min(int((start + dur * art) * TPB), self.end * TPB - 8))
        c = self.chan[tr]
        self.ev[tr].append((s, mido.Message('note_on', channel=c, note=n, velocity=vel)))
        self.ev[tr].append((e, mido.Message('note_off', channel=c, note=n, velocity=0)))

    def hit(self, n, beat, vel, dur=0.25):
        self.note(DRUMS, n, beat, dur, vel, jitter=4)

    def roll(self, tr, n, b0, b1, v0, v1, step=0.125):
        steps = int((b1 - b0) / step)
        for k in range(steps):
            self.note(tr, n, b0 + k * step, step, v0 + (v1 - v0) * k / steps, jitter=2, art=1)

    def line(self, tr, start, s, vel, shift=0, art=0.94, swell=0, bars=None):
        """'D4:1 F4:.5 r:2.5': notes and rests with their beats; bars checks the length."""
        t = start
        for tok in s.split():
            nm, d = tok.split(':')
            d = float(d)
            if nm != 'r':
                self.note(tr, N(nm) + shift, t, d, vel + (3 if d >= 2 else 0), art=art if d >= 0.5 else 0.8)
                if swell and d >= 1.5:
                    L = self.level[tr]
                    for k in range(9):
                        x = k / 8
                        self.cc(tr, t + d * x, L + swell * (x * 2 if x < 0.5 else 1 - (x - 0.5) * 1.2))
                    self.cc(tr, t + d, L)
            t += d
        assert bars is None or abs(t - start - bars * 4) < 0.02, '%s: %.2f beats, not %d bars' % (
            tr,
            t - start,
            bars,
        )

    def pad(self, tr, b0, b1, lo, hi, n, vel, prev=None, art=0.98):
        for b in range(b0, b1):
            for h in (0, 1) if self.split(b) else (0,):
                prev = voice(prev, self.harm[b][h], lo, hi, n)
                for p in prev:
                    self.note(tr, p, b * 4 + h * 2, 2 if self.split(b) else 4, vel, art=art)
        return prev

    # ---- output
    def save(self, path, tail=0):
        mid = mido.MidiFile(ticks_per_beat=TPB)
        tempo = [
            (int(b * TPB), mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(v))) for b, v in self.tempo
        ]
        for name, lst in [(self.title, tempo)] + list(self.ev.items()):
            tr = mido.MidiTrack()
            mid.tracks.append(tr)
            tr.append(mido.MetaMessage('track_name', name=name))
            last = 0
            for a, msg in sorted(lst, key=lambda x: (x[0], ORDER[x[1].type])):
                tr.append(msg.copy(time=a - last))
                last = a
            tr.append(mido.MetaMessage('end_of_track', time=max(0, int((self.end + tail) * TPB) - last)))
        mid.save(path)

    def master(self, a, sr):
        """Bring the loop to the target RMS, then a look-ahead limiter, in 64-sample blocks, worked round
        the loop so the seam is limited too."""
        m = a / 32767
        m *= 10 ** (self.target / 20) / np.sqrt((m**2).mean())
        B = 64
        nb = -(-len(m) // B)
        pk = np.abs(m).max(axis=1)
        pk = np.pad(pk, (0, nb * B - len(pk))).reshape(nb, B).max(axis=1)
        pk = np.max([np.roll(pk, k) for k in range(-4, 5)], axis=0)
        want = np.minimum(1, 0.93 / np.maximum(pk, 1e-9))
        g, cur, rel = np.empty(nb), 1.0, B / (0.05 * sr)
        for _ in range(2):  # twice round, so the start knows how the end left it
            for i, x in enumerate(want):
                cur = x if x < cur else min(x, cur + rel)
                g[i] = cur
        x = np.arange(len(m)) / B - 0.5
        fine = np.interp(x, np.arange(-1, nb + 1), np.concatenate([g[-1:], g, g[:1]]))
        return m * fine[:, None] * 32767, (g < 0.999).mean()

    def render(self, x3=False):
        base = os.path.join(OUTDIR, self.file)
        ff = ['ffmpeg', '-y', '-loglevel', 'error']
        with tempfile.TemporaryDirectory() as tmp:
            mpath, raw, loop = (os.path.join(tmp, f) for f in ('t.mid', 'raw.wav', 'loop.wav'))
            self.save(mpath, TAIL_BEATS)
            gain = 0.6
            while True:
                cmd = ['fluidsynth', '-ni', '-g', str(gain), '-r', '44100', '-F', raw, SF2, mpath]
                subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                with wave.open(raw) as w:
                    chn, sr = w.getnchannels(), w.getframerate()
                    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
                a = a.reshape(-1, chn).astype(np.float64)
                if np.abs(a).max() < 32000:
                    break
                gain *= 0.75
            L = int(round(self.seconds(self.end) * sr))
            out, tail = a[:L].copy(), a[L:][:L]
            out[: len(tail)] += tail  # fold the reverb tail onto the start
            out, limited = self.master(out, sr)
            with wave.open(loop, 'wb') as o:
                o.setnchannels(chn)
                o.setsampwidth(2)
                o.setframerate(sr)
                o.writeframes(np.clip(out, -32767, 32767).astype(np.int16).tobytes())
            subprocess.run(ff + ['-i', loop, '-b:a', '128k', base + '.mp3'], check=True)
            if x3:
                subprocess.run(
                    ff + ['-stream_loop', '2', '-i', loop, '-b:a', '128k', base + '_x3.mp3'], check=True
                )
        print('%s: %.1f s, %d bars; limiter on %.1f%%' % (self.title, L / sr, self.nbars, limited * 100))
        return out, sr

    def clashes(self, tunes):
        """Long or on-the-beat tune notes (a beat or more) a semitone from a chord note they don't belong to."""
        for tr in tunes:
            on = {}
            for a, m in sorted(self.ev[tr], key=lambda x: (x[0], ORDER[x[1].type])):
                if m.type == 'note_on':
                    on[m.note] = a / TPB
                elif m.type == 'note_off' and m.note in on:
                    s = on.pop(m.note)
                    c = self.at(s)
                    if a / TPB - s < 0.85 or m.note % 12 in c.pcs:
                        continue
                    if any((m.note - p) % 12 in (1, 11) for p in c.pcs):
                        print(
                            '  clash? %-6s bar %d beat %.2f: %s over %s'
                            % (tr, s // 4, s % 4, name_of(m.note), c.name)
                        )

    def check(self, a, sr, tunes=()):
        m = a.mean(axis=1) / 32767
        rms = lambda seg: 20 * np.log10(max(1e-6, np.sqrt((seg**2).mean())))
        for key, title, chords in self.sections:
            s, e = self.seconds(self.start(key)), self.seconds(self.start(key) + 4 * len(chords))
            print(
                '  %5.1f s  bar %2d  %-22s %6.1f dB  %s'
                % (s, self.sec[key], title, rms(m[int(s * sr) : int(e * sr)]), ' '.join(chords))
            )
        for tr, lst in self.ev.items():
            ns = [x.note for _, x in lst if x.type == 'note_on']
            if tr == DRUMS or not ns:
                print('  %-6s %d notes' % (tr, len(ns)))
                continue
            lo, hi = self.parts[tr][4]
            bad = '' if lo <= min(ns) and max(ns) <= hi else '   <-- OUT OF RANGE'
            print('  %-6s %-4s - %-4s %4d notes%s' % (tr, name_of(min(ns)), name_of(max(ns)), len(ns), bad))
        self.clashes(tunes)
        print(
            '  peak %.3f, RMS %.1f dB; seam: last 1 s %.1f dB, first 1 s %.1f dB, step %.4f (99th pct %.4f)'
            % (
                np.abs(a).max() / 32767,
                rms(m),
                rms(m[-sr:]),
                rms(m[:sr]),
                abs(m[0] - m[-1]),
                np.percentile(np.abs(np.diff(m)), 99),
            )
        )

    def main(self, tunes=()):
        """--midi: the MIDI only; --check: ranges, loudness, clashes, the seam; --x3: three times round."""
        self.save(os.path.join(OUTDIR, self.file + '.mid'))
        if '--midi' not in sys.argv:
            a, sr = self.render('--x3' in sys.argv)
            if '--check' in sys.argv:
                self.check(a, sr, tunes)
