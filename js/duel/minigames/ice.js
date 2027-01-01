// Ice: the Frost Crystal Glyph. Each rune crystallises out of the dark, holds, then melts to a faint echo.

const FROST_COLS = ['#336688', '#2a5577', '#224466', '#1a3355', '#2a4466'];
const FROST_BANDS = [0.18, 0.38, 0.58, 0.28, 0.48, 0.68, 0.22]; // the runes' heights
const FROST_IN = 400,
  FROST_HOLD = 1600,
  FROST_OUT = 500; // these add up to MG_GLYPH_MS

// How a rune looks at `age` ms: fading and growing in, held, melting, then an echo that stays
function frostLook(age, i) {
  if (age < FROST_IN) {
    const p = age / FROST_IN;
    return { alpha: p, scale: 0.75 + 0.25 * p };
  }
  if (age < FROST_IN + FROST_HOLD) return { alpha: 1, scale: 1 };
  const melt = (age - FROST_IN - FROST_HOLD) / FROST_OUT;
  if (melt < 1) return { alpha: 1 - melt, scale: 1 - 0.15 * melt };
  const echo = age - FROST_IN - FROST_HOLD - FROST_OUT;
  return { alpha: 0.15 + 0.08 * Math.abs(Math.sin(echo / 2500 + i)), scale: 0.9 };
}

// A background rune's slow cycle from nothing to full and back (0–1)
function frostCycle(f, t) {
  const cycle = (t / f.period + f.ph / (Math.PI * 2)) % 1;
  return cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
}

function launchIcePattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'ice',
    title: 'Frost Crystal Glyph',
    watchText: 'Watch the frost runes crystallize!',
    label: '#88ddff',
    slotAccent: '#88ddff',
    canon: [10, 11, 6, 5], // θ Φ ☽ ∞
    keys: {
      dark: '#000810',
      cols: [
        { col: '#062e20', lit: '#55ffcc' }, // θ — teal ice crystal
        { col: '#14082a', lit: '#cc88ff' }, // Φ — violet frost
        { col: '#091828', lit: '#aaddff' }, // ☽ — ice-blue moon
        { col: '#082820', lit: '#44ffcc' } // ∞ — eternal teal
      ],
      hard: { bg: '#0a1825', dark: '#030810', edge: '#1a3a5888', text: '#2a6888' },
      ghost: { bg: '#070e16', dark: '#02050a', edge: '#0f1e2a', text: '#162230' }
    },
    init: g => ({
      noise: Array.from({ length: 40 }, () => ({
        x: _rng() * g.cw,
        y: _rng() * g.ch,
        sz: 8 + _rng() * 14,
        ai: Math.floor(_rng() * 12),
        col: FROST_COLS[Math.floor(_rng() * 5)],
        ph: _rng() * Math.PI * 2,
        period: 5000 + _rng() * 7000
      })),
      xs: mgSpread(g.seq.length, 30, 22),
      ys: mgBands(g.seq.length, FROST_BANDS, 35, g.ch - 50, 35)
    }),
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.45, g.cw * 0.9, [
        [0, '#020b14'],
        [0.6, '#010508'],
        [1, '#000304']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      s.noise.forEach(f => mgNoiseRune(f, frostCycle(f, t) * 0.14, { glow: 5 }));
      g.seq.forEach((ai, i) => {
        const age = elapsed - g.spawnAt[i];
        if (age < 0) return;
        const { alpha, scale } = frostLook(age, i),
          x = s.xs[i],
          y = s.ys[i];
        if (alpha <= 0.01) return;
        // a slight drift, like frost under breath
        const driftX = Math.sin(t / 2000 + i * 2.3) * 1.8,
          driftY = Math.cos(t / 2600 + i * 1.8) * 1.2;
        mgSeqRune(ai, x + driftX, y + driftY, { alpha, scale, glow: 30, col: '#dff4ff' });
        if (alpha > 0.3 && age < FROST_IN + FROST_HOLD + 300)
          mgOrderBadge(i, x, y, '#88ddff', { alpha: Math.min(alpha, 0.95), glow: 8 });
      });
    },
    drawInputBg: (g, s, t) => s.noise.slice(0, 10).forEach(f => mgNoiseRune(f, frostCycle(f, t) * 0.06))
  });
}
