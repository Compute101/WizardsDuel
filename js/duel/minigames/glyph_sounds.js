// The glyphs' voices and chimes.

// Every glyph has its own sound, so the sequence can be heard as well as seen. Each sequence glyph
// sounds once as it appears in the watch phase (mgHear, called where a minigame first draws it;
// noise and Dispel's decoys stay silent), and a correct tap (or a tile turned in the tile match) plays its chime. GAME_OPTIONS.glyphSound
// (Options → Glyph sounds): 'wizard' / 'witch' say the glyph's Wrenford name (the primers' names,
// ExploreStudy NAMES) in a recorded magical voice (audio/glyphs/<voice>/<index>.mp3, made by
// tools/sfx/glyph_voices.py) over a soft chime; 'chime' plays the chime alone; 'off'. Until a
// voice's clips have loaded (mgVoiceLoad, at the first tap and when the option changes), the chime
// plays alone. The old 'voice' setting means 'wizard'.
// Chimes: one note of D minor pentatonic per glyph (MG_GLYPH_NOTE, semitones from D4, so any
// sequence sounds like a tune) in one of four timbres (MG_GLYPH_TONE).
const MG_GLYPH_WORDS = [
  'Bolt',
  'Peak',
  'Well',
  'Fork',
  'Arch',
  'Knot',
  'Moon',
  'Star',
  'Wheel',
  'Seal',
  'Eye',
  'Spindle'
];

const MG_GLYPH_NOTE = [24, 7, -5, 12, 0, 3, 15, 19, 10, -2, 17, 5];

const MG_GLYPH_TONE = [
  'zap',
  'pluck',
  'glass',
  'pluck',
  'bell',
  'glass',
  'glass',
  'bell',
  'bell',
  'pluck',
  'glass',
  'bell'
];

const MG_SOUND_VOL = 0.32;
const MG_VOICE_VOL = 0.9;
const MG_VOICES = ['wizard', 'witch'];
const mgSound = { ctx: null, bus: null, bufs: {}, loading: {}, playing: [] };

function mgSoundMode() {
  let m;
  try {
    m = GAME_OPTIONS.glyphSound;
  } catch (e) {} // not declared yet during load
  return m === 'off' || m === 'chime' || m === 'witch' ? m : 'wizard';
}

function mgAudio() {
  try {
    if (!mgSound.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      mgSound.ctx = new AC();
    }
    if (mgSound.ctx.state === 'suspended') mgSound.ctx.resume().catch(() => {});
    return mgSound.ctx;
  } catch (e) {
    return null;
  }
}

// Fetch and decode a voice's twelve clips (once).
function mgVoiceLoad(voice) {
  if (!MG_VOICES.includes(voice) || mgSound.loading[voice]) return;
  const ac = mgAudio();
  if (!ac || !window.fetch) return;
  mgSound.loading[voice] = true;
  const bufs = (mgSound.bufs[voice] = []);
  MG_GLYPH_WORDS.forEach((_, i) =>
    fetch('audio/glyphs/' + voice + '/' + i + '.mp3')
      .then(r => r.arrayBuffer())
      .then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no)))
      .then(b => (bufs[i] = b))
      .catch(() => {})
  );
}

// Phones only allow sound after a tap: open the audio on the first one and load the voice.
function mgSoundUnlock() {
  mgAudio();
  mgVoiceLoad(mgSoundMode());
}

['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, mgSoundUnlock, { passive: true }));

function mgChime(ai, vol) {
  const ac = mgAudio();
  if (!ac || ac.state !== 'running') return;
  const f = 293.66 * Math.pow(2, MG_GLYPH_NOTE[ai] / 12),
    t = ac.currentTime + 0.01,
    v = (vol == null ? 1 : vol) * MG_SOUND_VOL,
    tone = MG_GLYPH_TONE[ai];
  const out = ac.createGain();
  out.connect(ac.destination);
  const osc = (type, freq) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    return o;
  };
  const env = (g, peak, len, atk) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + (atk || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  };
  let len = 0.9;
  if (tone === 'bell') {
    // FM bell: a sine carrier rung by an inharmonic modulator
    const c = osc('sine', f),
      m = osc('sine', f * 3.5),
      mg = ac.createGain();
    mg.gain.setValueAtTime(f * 2.2, t);
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.7);
    m.connect(mg).connect(c.frequency);
    c.connect(out);
    env(out, v, (len = 1.1));
    [c, m].forEach(o => (o.start(t), o.stop(t + len)));
  } else if (tone === 'glass') {
    // glass: the note with a high, quickly fading partial
    const a = osc('sine', f),
      b = osc('sine', f * 2.76),
      bg = ac.createGain();
    env(bg, 0.5, 0.35);
    a.connect(out);
    b.connect(bg).connect(out);
    env(out, v * 0.9, (len = 0.95), 0.02);
    [a, b].forEach(o => (o.start(t), o.stop(t + len)));
  } else if (tone === 'pluck') {
    const a = osc('triangle', f),
      lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 8, t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.4);
    a.connect(lp).connect(out);
    env(out, v * 1.1, (len = 0.55), 0.004);
    a.start(t);
    a.stop(t + len);
  } else {
    // zap: a crackling saw that drops onto the note
    const a = osc('sawtooth', f * 2),
      lp = ac.createBiquadFilter();
    a.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 6, t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.45);
    a.connect(lp).connect(out);
    env(out, v * 0.55, (len = 0.5), 0.003);
    a.start(t);
    a.stop(t + len);
  }
}

// Say a glyph's name in the chosen voice; false if its clip isn't loaded yet.
function mgSpeak(ai, voice) {
  const ac = mgAudio(),
    b = (mgSound.bufs[voice] || [])[ai];
  if (!ac || ac.state !== 'running' || !b) {
    mgVoiceLoad(voice);
    return false;
  }
  try {
    if (!mgSound.bus) {
      mgSound.bus = ac.createGain();
      mgSound.bus.connect(ac.destination);
    }
    mgSound.bus.gain.cancelScheduledValues(ac.currentTime);
    mgSound.bus.gain.setValueAtTime(MG_VOICE_VOL, ac.currentTime);
    const src = ac.createBufferSource();
    src.buffer = b;
    src.connect(mgSound.bus);
    src.onended = () => (mgSound.playing = mgSound.playing.filter(x => x !== src));
    src.start();
    mgSound.playing.push(src);
    return true;
  } catch (e) {
    return false;
  }
}

// A glyph of the sequence appearing: its sound, once per glyph (o is the glyph's state object).
function mgHear(o, ai) {
  if (!o || o._heard) return;
  o._heard = true;
  const mode = mgSoundMode();
  if (mode === 'off') return;
  if (typeof CastSounds !== 'undefined') CastSounds.dip(MG_VOICES.includes(mode) ? 1.1 : 0.8); // the soundscape steps back for it
  if (MG_VOICES.includes(mode) && mgSpeak(ai, mode)) mgChime(ai, 0.3);
  else mgChime(ai);
}

// A correct tap in the input phase: its chime.
function mgTapSound(ai) {
  if (mgSoundMode() !== 'off') mgChime(ai, 0.8);
}

// The minigame is over: fade out any name still sounding.
function mgSoundStop() {
  const ac = mgSound.ctx;
  if (!ac || !mgSound.bus || !mgSound.playing.length) return;
  try {
    const t = ac.currentTime;
    mgSound.bus.gain.cancelScheduledValues(t);
    mgSound.bus.gain.setValueAtTime(mgSound.bus.gain.value, t);
    mgSound.bus.gain.linearRampToValueAtTime(0, t + 0.25);
    mgSound.playing.forEach(src => src.stop(t + 0.3));
    mgSound.playing = [];
  } catch (e) {}
}
