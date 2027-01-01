// Lightning: the Thunderstrike Glyph. A bolt strikes each rune into place, and it fades as an afterglow.

const STORM_COLS = ['#aaccff', '#88bbff', '#ccddff', '#7799dd', '#99bbff'];
const STRIKE_BANDS = [0.38, 0.55, 0.42, 0.6, 0.48, 0.52, 0.45]; // the runes' heights
const STRIKE_BOLT = 300, // ms the bolt shows
  STRIKE_HOLD = 1500, // the rune at full brightness
  STRIKE_FADE = 1000; // then fading (hold and fade add up to MG_GLYPH_MS)

// A jagged path from one point down to another
function jaggedPath(x1, y1, x2, y2) {
  const pts = [{ x: x1, y: y1 }],
    segs = 7 + Math.floor(_rng() * 4);
  for (let i = 1; i < segs; i++) {
    const k = i / segs;
    pts.push({ x: x1 + (x2 - x1) * k + (_rng() - 0.5) * 28, y: y1 + (y2 - y1) * k });
  }
  pts.push({ x: x2, y: y2 });
  return pts;
}

// The bolt: on, a dip, a second flash, then away
function drawStrikeBolt(path, ai, age) {
  const fade = 1 - (age - 170) / (STRIKE_BOLT - 170);
  mx.save();
  mx.globalAlpha = age < 70 ? 1 : age < 120 ? 0.25 : age < 170 ? 0.9 : fade;
  mx.strokeStyle = '#cceeff';
  mx.lineWidth = 2.5;
  mx.shadowColor = MG_ALPHA_GLOW[ai];
  mx.shadowBlur = 20;
  mx.beginPath();
  path.forEach((p, k) => (k ? mx.lineTo(p.x, p.y) : mx.moveTo(p.x, p.y)));
  mx.stroke();
  mx.shadowBlur = 0; // its bright core
  mx.strokeStyle = '#ffffff';
  mx.lineWidth = 1;
  mx.stroke();
  mx.restore();
}

function strikeAlpha(age, i) {
  if (age < STRIKE_HOLD) return 1;
  const fading = age - STRIKE_HOLD;
  if (fading < STRIKE_FADE) return 1 - fading / STRIKE_FADE;
  return 0.08 + 0.05 * Math.abs(Math.sin((fading - STRIKE_FADE) / 3000 + i)); // an echo that stays
}

// Far-off flashes: each lights a glyph for a moment, then waits for its next turn
function drawStormFlash(f, g, t, strength, glow, moves) {
  const age = t - f.flashAt;
  if (age < 0) return;
  if (age < f.flashDur) return mgNoiseRune(f, (1 - age / f.flashDur) * strength, { glow });
  f.flashAt = t + f.interval + _rng() * 1000;
  f.ai = Math.floor(_rng() * 12);
  if (!moves) return;
  f.x = _rng() * g.cw;
  f.y = _rng() * g.ch;
}

function launchLightningPattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'lightning',
    title: 'Thunderstrike Glyph',
    watchText: 'Watch the lightning runes strike!',
    label: '#88ccff',
    slotAccent: '#88ccff',
    canon: [3, 2, 9, 7], // Ψ ∇ ⊗ ✸
    keys: {
      dark: '#010208',
      cols: [
        { col: '#05092a', lit: '#55aaff' }, // Ψ — electric blue
        { col: '#040818', lit: '#4488dd' }, // ∇ — storm blue
        { col: '#160010', lit: '#ff55bb' }, // ⊗ — impact pink
        { col: '#141200', lit: '#ffdd44' } // ✸ — burst yellow
      ],
      hard: { bg: '#0d1020', dark: '#05080f', edge: '#1a2a4088', text: '#3355aa' },
      ghost: { bg: '#080a0e', dark: '#030408', edge: '#111522', text: '#1a2030' }
    },
    init: g => {
      const n = g.seq.length,
        xs = mgSpread(n, 28, 22),
        ys = mgBands(n, STRIKE_BANDS, 50, g.ch - 60, 28),
        bolts = xs.map((x, i) => jaggedPath(x + (_rng() - 0.5) * 30, 0, x, ys[i]));
      const noise = Array.from({ length: 32 }, () => ({
        x: _rng() * g.cw,
        y: _rng() * g.ch,
        sz: 8 + _rng() * 12,
        ai: Math.floor(_rng() * 12),
        col: STORM_COLS[Math.floor(_rng() * 5)],
        flashAt: g.startTime + _rng() * 4000 + 300,
        flashDur: 80 + _rng() * 160,
        interval: 1500 + _rng() * 4000
      }));
      return { xs, ys, bolts, noise };
    },
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.5, g.cw * 0.9, [
        [0, '#060810'],
        [0.6, '#030509'],
        [1, '#010204']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      s.noise.forEach(f => drawStormFlash(f, g, t, 0.65, 9, true));
      g.seq.forEach((ai, i) => {
        const age = elapsed - g.spawnAt[i];
        if (age < 0) return;
        if (age < STRIKE_BOLT) drawStrikeBolt(s.bolts[i], ai, age);
        const alpha = strikeAlpha(age, i),
          x = s.xs[i],
          y = s.ys[i];
        if (alpha <= 0.01) return;
        mgSeqRune(ai, x, y, { alpha, glow: alpha > 0.5 ? 42 : 18 });
        if (alpha > 0.35 && age < STRIKE_HOLD + 600)
          mgOrderBadge(i, x, y, '#88ccff', { alpha: Math.min(alpha, 0.9), glow: 8 });
      });
    },
    drawInputBg: (g, s, t) => s.noise.slice(0, 10).forEach(f => drawStormFlash(f, g, t, 0.07, 0, false))
  });
}
