#!/usr/bin/env python3
"""Glyph voices: the twelve Arcana glyphs' names, spoken by a wizard and a witch.

Each name (the Wrenford primers' names: Bolt, Peak, Well, ...) is read by a Piper neural voice
(offline text to speech), slowly and intoned, then made magical with numpy:

  wizard  a deep British man: pitched down, a quiet voice an octave below for gravitas,
          a breathy whisper of the same word, a long dark hall reverb
  witch   a British woman: an airy shimmer an octave above, a slow chorus, a whisper,
          a bright shimmering reverb

Out: audio/glyphs/<voice>/<n>.mp3 (n = the glyph's index 0-11, MG_SYMS order), mono, ~1.6 s each.
Played by the "GLYPH SOUNDS" section of js/game.js (mgVoiceBuf / mgHear).

Usage:
  python tools/sfx/glyph_voices.py [wizard|witch] [--wav] [--models DIR]
Needs piper-tts, numpy and scipy (pip), ffmpeg, and the Piper voice models (VOICES below) in
--models (default ~/.cache/piper), from huggingface.co/rhasspy/piper-voices. With faster-whisper
(pip) it records --takes takes of each word (default 6) and keeps the one a speech recogniser
hears most clearly; the octave layers are pitch-shifted copies of that take (pv_shift), and the
hall is held back until the word is over, so the word itself stays as clear as the chosen take.
"""

import argparse
import json
import os
import subprocess
import sys
import wave
import io

import numpy as np
from scipy import signal

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'audio', 'glyphs')
SR = 44100
WORDS = ['Bolt', 'Peak', 'Well', 'Fork', 'Arch', 'Knot', 'Moon', 'Star', 'Wheel', 'Seal', 'Eye', 'Spindle']

# Piper model, how slowly to speak (length_scale), pitch shift in semitones, and the effect mix.
# Both are declaimed like stage actors (the user asked for something more Shakespearean): `hold`
# holds the stressed vowel, `intone` sweeps the pitch and adds a vibrato; `hold_for` overrides
# `hold` per word. The user chose Spike (a Semaine speaker recorded to sound fierce) and Cori from
# six declaimed candidates; the game plays the 'arcane' style of them (the default --style).
DECLAIM = dict(hold=3, intone=dict(rise=2.5, fall=-2.5, vib=0.35))
VOICES = {
    'wizard': dict(
        DECLAIM,
        model='en_GB-semaine-medium#1',  # Spike; was en_GB-alan-medium
        slow=1.35,
        semis=-1.5,  # -3 turned Moon into "me" and Star into "stall"
        sub=0.5,  # the octave-below voice, low-passed
        shimmer=0.0,  # the octave-above voice
        whisper=0.25,
        chorus=0.0,
        verb=dict(len_s=1.8, mix=0.28, bright=0.35, pre=0.03),
    ),
    'witch': dict(
        DECLAIM,
        model='en_GB-cori-high',  # with the clearest of 6 takes: 12/12 words heard right (jenny_dioco 10/12)
        hold_for={'Spindle': 0},  # a held short i made her say "sitindle" (a recogniser: 0/4 held, 4/4 not)
        slow=1.35,
        semis=0.0,
        sub=0.0,
        shimmer=0.14,
        whisper=0.25,
        chorus=0.3,
        verb=dict(len_s=1.8, mix=0.3, bright=0.8, pre=0.02),
    ),
}
LEN = 1.7  # seconds a clip may last, tail included

# Bolder takes on the same voices, for the user to judge by ear (--style): overrides of VOICES
# (verb merged), plus `len` for a longer clip. 'clear' is VOICES as written; the game uses 'arcane'.
STYLES = {
    'clear': {},
    # the hall rings through the word, deeper and more layered
    'mystic': {
        'len': 2.2,
        'wizard': dict(semis=-2.5, sub=0.7, whisper=0.35, verb=dict(len_s=2.4, mix=0.45, duck=0.5)),
        'witch': dict(shimmer=0.25, chorus=0.5, whisper=0.35, verb=dict(len_s=2.4, mix=0.5, duck=0.5)),
    },
    # otherworldly: a reversed echo breathes in before the word, a cathedral after it
    'arcane': {
        'len': 2.6,
        'wizard': dict(semis=-3.5, sub=0.9, whisper=0.45, swell=0.6, verb=dict(len_s=3.0, mix=0.6, duck=0.2)),
        'witch': dict(
            shimmer=0.35, chorus=0.7, whisper=0.45, swell=0.6, verb=dict(len_s=3.0, mix=0.65, duck=0.2)
        ),
    },
}
SWELL_S = 0.35  # how long the reversed echo rises before the word
TARGET_DB = -16.0  # peak-ish loudness (RMS of the loudest 50 ms)


VOWELS = set('aeiouɑɒɔəɛɜɪʊʌæɐː')


def synth(voice, text, length_scale, hold=0):
    """Piper -> float mono at SR. `voice` is a model name, with '#n' for a speaker of a
    many-speaker model (en_GB-semaine-medium#2 is Obadiah). `hold` repeats the stressed
    syllable's vowel phonemes that many extra times, so the actor holds it ("Boooolt")."""
    from piper import PiperVoice
    from piper.config import SynthesisConfig

    model, _, spk = voice.partition('#')
    v = synth.cache.get(model)
    if v is None:
        v = synth.cache[model] = PiperVoice.load(os.path.join(ARGS.models, model + '.onnx'))
    cfg = SynthesisConfig(
        length_scale=length_scale,
        noise_scale=0.55,
        noise_w_scale=0.7,
        speaker_id=int(spk) if spk else None,
    )
    if hold:
        out = []
        for sent in v.phonemize(text):
            ph, seen = [], False
            for i, p in enumerate(sent):
                ph.append(p)
                if p == 'ˈ':
                    seen = True
                elif seen and p in VOWELS and p != 'ː':
                    ph.extend([p] * hold)  # the start of the stressed vowel ("aaah-ee", not "ah-eeee")
                    seen = False
            out.append(ph)
        sr = v.config.sample_rate
        x = np.concatenate(
            [v.phoneme_ids_to_audio(v.phonemes_to_ids(ph), syn_config=cfg) for ph in out]
        ).astype(np.float32)
        if np.abs(x).max() > 1.5:  # int16-scaled output
            x = x / 32768
    else:
        buf = io.BytesIO()
        with wave.open(buf, 'wb') as w:
            v.synthesize_wav(text, w, syn_config=cfg)
        buf.seek(0)
        with wave.open(buf) as w:
            sr = w.getframerate()
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    x = signal.resample_poly(x, SR, sr)
    x = x / (np.abs(x).max() + 1e-9) * 0.9  # the phoneme path can come out quiet
    return trim(x)


def intone(x, rise=2.5, fall=-2.0, vib=0.35, rate=5.2, vib_at=0.18):
    """A stage actor's delivery: the pitch climbs `rise` semitones toward the stressed middle of
    the word and falls `fall` by its end, with a slow vibrato of `vib` semitones that starts
    `vib_at` s in (a held vowel, not the consonant). Done by reading the take at a varying speed,
    which moves the formants a little too; the word's length changes by a few per cent."""
    loud = np.where(np.abs(x) > 0.02 * np.abs(x).max())[0]
    if not len(loud):
        return x
    a, b = loud[0], loud[-1]
    n = np.arange(len(x))
    u = np.clip((n - a) / max(1, b - a), 0, 1)
    contour = np.where(
        u < 0.4,
        rise * np.sin(u / 0.4 * np.pi / 2),
        rise + (fall - rise) * (np.clip(u - 0.4, 0, None) / 0.6) ** 1.3,
    )
    t = (n - a) / SR
    vibr = vib * np.sin(2 * np.pi * rate * np.maximum(t - vib_at, 0)) * np.clip((t - vib_at) / 0.15, 0, 1)
    ratio = 2 ** ((contour + vibr) / 12)
    pos = np.cumsum(ratio)
    pos = pos[pos < len(x) - 1]
    return np.interp(pos, n, x).astype(np.float32)


synth.cache = {}


def trim(x, thr=0.01):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    a, b = max(0, idx[0] - 200), min(len(x), idx[-1] + 2000)
    return x[a:b]


def shift(voice, text, slow, semis, hold=0):
    """Speak `text` and shift it `semis` semitones while keeping the length: synthesise at a
    speed that the resample (which shifts the pitch) brings back to `slow`."""
    r = 2 ** (-semis / 12)  # >1 lowers the pitch and lengthens
    x = synth(voice, text, slow / r, hold)
    if abs(r - 1) < 1e-3:
        return x
    up, down = int(round(r * 1000)), 1000
    return signal.resample_poly(x, up, down)


def pv_shift(x, semis, n=2048, hop=256):
    """Shift the pitch by `semis` keeping the length and timing exactly (a phase vocoder stretch,
    then a resample back), so an octave layer lines up with the word it doubles. Separate Piper
    takes were each timed differently and smeared the word."""
    r = 2 ** (semis / 12)
    win = np.hanning(n)
    frames = np.array([np.fft.rfft(win * x[i : i + n]) for i in range(0, len(x) - n, hop)])
    if len(frames) < 2:
        return x
    steps = np.arange(0, len(frames) - 1, 1 / r)
    omega = 2 * np.pi * hop * np.arange(n // 2 + 1) / n
    phase = np.angle(frames[0])
    out = np.zeros(int(len(steps) * hop + n))
    for k, st in enumerate(steps):
        i = int(st)
        a, b = frames[i], frames[i + 1]
        mag = (1 - (st - i)) * np.abs(a) + (st - i) * np.abs(b)
        out[k * hop : k * hop + n] += win * np.fft.irfft(mag * np.exp(1j * phase), n)
        dp = np.angle(b) - np.angle(a) - omega
        phase += omega + (dp - 2 * np.pi * np.round(dp / (2 * np.pi)))
    out *= hop / (np.sum(win**2) / n * n)  # overlap-add gain
    y = signal.resample(out, int(len(out) / r))
    return np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)]


def best_take(V, word):
    """Record ARGS.takes takes of the word and keep the one a speech recogniser (faster-whisper,
    if installed) hears as the word most surely; Piper reads a word differently each time."""
    takes = [
        shift(
            V['model'],
            V.get('say', {}).get(word, word + '.'),
            V['slow'],
            V['semis'],
            V.get('hold_for', {}).get(word, V.get('hold', 0)),
        )
        for _ in range(ARGS.takes)
    ]
    if ARGS.takes == 1:
        return takes[0]
    asr = best_take.model
    if asr is None:
        try:
            from faster_whisper import WhisperModel

            asr = best_take.model = WhisperModel('small.en', device='cpu', compute_type='int8')
        except Exception:
            return takes[0]
    same = {'knot': ('not', 'knot'), 'eye': ('i', 'eye', 'aye'), 'peak': ('peak', 'peek')}

    def score(x):
        segs, _ = asr.transcribe(
            signal.resample_poly(x, 16000, SR).astype(np.float32), beam_size=5, language='en'
        )
        segs = list(segs)
        heard = ''.join(sg.text for sg in segs).lower()
        words = heard.replace('.', ' ').replace('!', ' ').replace(',', ' ').split()
        ok = any(w in words for w in same.get(word.lower(), (word.lower(),)))
        lp = np.mean([sg.avg_logprob for sg in segs]) if segs else -9
        return (ok and len(words) == 1) * 10 + ok * 5 + lp

    scores = [score(x) for x in takes]
    return takes[int(np.argmax(scores))]


best_take.model = None


def whisper(x):
    """The same word as breath: keep the spectrum's shape, randomise the phase."""
    f, t, Z = signal.stft(x, SR, nperseg=1024, noverlap=768)
    mag = np.abs(Z)
    mag *= np.clip(f / 2500, 0.15, 1.0)[:, None]  # breath is airy, not boomy
    ph = np.exp(2j * np.pi * np.random.default_rng(7).random(Z.shape))
    _, y = signal.istft(mag * ph, SR, nperseg=1024, noverlap=768)
    return y[: len(x)]


def chorus(x, depth=0.006, rate=0.6, voices=3):
    """A slow chorus: copies on gently wandering delays."""
    n = np.arange(len(x))
    out = x.copy()
    for k in range(voices):
        d = (0.012 + depth * (1 + np.sin(2 * np.pi * rate * (k + 1) * 0.7 * n / SR + k * 2.1))) * SR
        idx = np.clip(n - d, 0, len(x) - 1)
        out += np.interp(idx, n, x) * 0.55
    return out / (1 + 0.55 * voices) * 1.6


def reverb(x, len_s, mix, bright, pre, duck=1.0):
    """Convolve with a decaying noise impulse: a stone hall. bright 0..1 sets how much high end
    the tail keeps. The hall is held back (to 1 - `duck`) until the word has been said and blooms
    after it, so the word itself is heard as dry as it was spoken: a plain hall took a speech
    recogniser from 12/12 words to 3/12, one ducked under the voice's loudness still lost the
    quiet final consonants (the t of Bolt, the l of Seal)."""
    rng = np.random.default_rng(11)
    n = int(len_s * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-6.9 * t / len_s)  # -60 dB at len_s
    cut = 1200 + 7000 * bright
    b, a = signal.butter(2, min(cut, SR / 2 - 100) / (SR / 2))
    ir = signal.lfilter(b, a, ir)
    ir[: int(pre * SR)] = 0  # pre-delay
    ir /= np.sqrt(np.sum(ir**2)) + 1e-9
    wet = signal.fftconvolve(x, ir)[: len(x)]
    b, a = signal.butter(2, 300 / (SR / 2), 'high')  # keep the hall off the low mids
    wet = signal.lfilter(b, a, wet)
    # held back until the word is said (its last consonant included), then it blooms
    loud = np.where(np.abs(x) > 0.02 * np.abs(x).max())[0]
    end = loud[-1] if len(loud) else 0
    gate = np.clip((np.arange(len(x)) - end + 0.04 * SR) / (0.15 * SR), 0, 1) ** 1.5
    wet *= np.maximum(gate, 1 - duck)
    return x + wet * mix * 2.6


def level(x):
    w = int(0.05 * SR)
    rms = np.sqrt(np.convolve(x**2, np.ones(w) / w, 'same')).max() + 1e-9
    x = x * (10 ** (TARGET_DB / 20) / rms)
    return np.tanh(x * 1.1) / np.tanh(1.1)  # soft-limit the peaks


def render(name, i):
    V = VOICES[name]
    word = WORDS[i]
    dry = best_take(V, word)
    if V.get('intone'):
        dry = intone(dry, **V['intone'])
    N = int(LEN * SR)
    pad = lambda y: np.pad(y, (0, max(0, N - len(y))))[:N]
    mix = pad(dry)
    if V['sub']:
        # an octave below, only its low end: depth without muddying the word
        sub = pad(pv_shift(dry, -12))
        b, a = signal.butter(3, 450 / (SR / 2))
        mix += signal.lfilter(b, a, sub) * V['sub']
    if V['shimmer']:
        sh = pad(pv_shift(dry, 12))
        b, a = signal.butter(2, 1500 / (SR / 2), 'high')
        mix += signal.lfilter(b, a, sh) * V['shimmer']
    if V['chorus']:
        mix = mix * (1 - V['chorus']) + chorus(mix) * V['chorus']
    if V['whisper']:
        mix += pad(whisper(dry)) * V['whisper']
    if V.get('swell'):
        # a reversed echo: the word's own reverb played backwards, rising into the word
        lead = int(SWELL_S * SR)
        rev = reverb(np.pad(mix[::-1], (0, lead)), 1.2, 1.0, 0.6, 0.0, duck=0.0) - np.pad(
            mix[::-1], (0, lead)
        )
        rev = rev[::-1]
        mix = np.pad(mix, (lead, 0))[:N] + rev[:N] * V['swell']
    mix = reverb(mix, **V['verb'])
    fade = int(0.25 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade) ** 2
    return level(mix)


def write(name, i, x):
    d = os.path.join(ARGS.out or OUT, name)
    os.makedirs(d, exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    wav = os.path.join(d, f'{i}.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    mp3 = os.path.join(d, f'{i}.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '80k', mp3],
        check=True,
    )
    if not ARGS.wav:
        os.remove(wav)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('voice', nargs='*', default=list(VOICES))
    ap.add_argument('--wav', action='store_true', help='keep the .wav files too')
    ap.add_argument('--models', default=os.path.expanduser('~/.cache/piper'))
    ap.add_argument(
        '--takes', type=int, default=6, help='takes a word; the clearest is kept (needs faster-whisper)'
    )
    ap.add_argument('--style', default='arcane', choices=list(STYLES), help='a bolder take (STYLES)')
    ap.add_argument('--out', help='write here instead of audio/glyphs (for trying a style)')
    ARGS = ap.parse_args()
    st = STYLES[ARGS.style]
    LEN = st.get('len', LEN)
    for name in VOICES:
        o = dict(st.get(name, {}))
        VOICES[name]['verb'] = dict(VOICES[name]['verb'], **o.pop('verb', {}))
        VOICES[name].update(o)
    for name in ARGS.voice:
        for i in range(len(WORDS)):
            write(name, i, render(name, i))
        print(name, 'done')
