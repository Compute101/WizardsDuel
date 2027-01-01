// Arcane: the Ether Drift Sigil. White runes drift across to the right, through lilac ones going every way.

const ETHER_COLS = ['#bb88dd', '#cc99ee', '#aa77cc', '#cc88ee', '#b080d8'];
const ETHER_BANDS = [0.12, 0.3, 0.48, 0.22, 0.4, 0.55, 0.18]; // the runes' heights
const ETHER_DRIFT = 0.05, // px/ms
  ETHER_FADE_IN = 400;

// Move a lilac rune on, wrapping round at the edges
function driftEther(f, g, k) {
  f.x += f.dx * k;
  f.y += f.dy * k;
  if (f.x < -20) f.x = g.cw + 20;
  else if (f.x > g.cw + 20) f.x = -20;
  if (f.y < -20) f.y = g.ch + 20;
  else if (f.y > g.ch + 20) f.y = -20;
}

function launchArcanePattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'arcane',
    title: 'Ether Drift Sigil',
    watchText: 'Watch the arcane runes drift!',
    label: '#cc99ff',
    slotAccent: '#cc99ff',
    canon: [4, 5, 3, 10], // Ω ∞ Ψ θ
    keys: {
      dark: '#050010',
      cols: [
        { col: '#1a0035', lit: '#cc44ff' }, // Ω — radiant purple
        { col: '#0d0025', lit: '#aa66ff' }, // ∞ — soft violet
        { col: '#14002a', lit: '#dd55ff' }, // Ψ — magenta-purple
        { col: '#100020', lit: '#9955ee' } // θ — deep violet
      ],
      hard: { bg: '#1a0035', dark: '#090015', edge: '#3a106588', text: '#8844cc' },
      ghost: { bg: '#0d0020', dark: '#040008', edge: '#1e1030', text: '#2d1545' }
    },
    init: g => ({
      noise: Array.from({ length: 44 }, () => {
        const angle = _rng() * Math.PI * 2;
        const spd = 0.35 + _rng() * 0.7;
        return {
          x: _rng() * g.cw,
          y: _rng() * g.ch,
          dx: Math.cos(angle) * spd,
          dy: Math.sin(angle) * spd,
          sz: 8 + _rng() * 13,
          ai: Math.floor(_rng() * 12),
          col: ETHER_COLS[Math.floor(_rng() * 5)],
          ph: _rng() * Math.PI * 2,
          alpha: 0.1 + _rng() * 0.25
        };
      }),
      ys: mgBands(g.seq.length, ETHER_BANDS, 30, g.ch * 0.72, 25)
    }),
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.45, g.cw * 0.9, [
        [0, '#1a0030'],
        [0.6, '#0d0020'],
        [1, '#050010']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      s.noise.forEach(f => {
        driftEther(f, g, 1);
        mgNoiseRune(f, f.alpha * (0.5 + 0.5 * Math.abs(Math.sin(t / 800 + f.ph))), { glow: 6 });
      });
      g.seq.forEach((ai, i) => {
        const age = elapsed - g.spawnAt[i];
        if (age < 0) return;
        const x = 10 + age * ETHER_DRIFT,
          y = s.ys[i];
        let alpha = Math.min(1, age / ETHER_FADE_IN);
        if (x > g.cw - 50) alpha = Math.min(alpha, Math.max(0, (g.cw + 30 - x) / 80)); // away off the right
        if (alpha <= 0.01) return;
        mgSeqRune(ai, x, y, { alpha, rot: Math.sin(t / 1100 + i * 1.7) * 0.07, glow: 35 });
        mgOrderBadge(i, x, y, '#dd99ff', { alpha });
      });
    },
    drawInputBg: (g, s) =>
      s.noise.slice(0, 14).forEach(f => {
        driftEther(f, g, 0.4);
        mgNoiseRune(f, f.alpha * 0.18);
      })
  });
}
