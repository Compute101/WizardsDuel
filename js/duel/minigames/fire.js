// Fire: Ember Rune Rising. White runes rise through flame, among red ones that only distract. The model the
// other glyph games were made from.

const EMBER_COLS = ['#bb1100', '#991100', '#cc2200', '#aa1500', '#881000'];
const EMBER_RISE = 0.054, // px/ms: by time, so a faster screen doesn't speed it up
  EMBER_FADE_IN = 300;

function launchPatternEcho(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'fire',
    title: 'Ember Rune Rising',
    watchText: 'Watch the white runes rise!',
    label: '#ffcc00',
    inputLabel: '#ff8844',
    canon: [0, 1, 4, 8], // ϟ Δ Ω ⊕
    keys: {
      dark: '#1a0400',
      cols: [
        { col: '#cc3300', lit: '#ff6622' },
        { col: '#991100', lit: '#ff5533' },
        { col: '#880000', lit: '#cc2200' },
        { col: '#aa7700', lit: '#ffcc00' }
      ]
    },
    init: g => ({
      noise: Array.from({ length: 44 }, () => ({
        x: _rng() * g.cw,
        y: _rng() * g.ch,
        spd: 0.6 + _rng() * 1.4,
        sz: 9 + _rng() * 13,
        ai: Math.floor(_rng() * 12),
        col: EMBER_COLS[Math.floor(_rng() * 5)],
        ph: _rng() * Math.PI * 2,
        alpha: 0.1 + _rng() * 0.28
      })),
      xs: mgSpread(g.seq.length, 28, 22)
    }),
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.55, g.cw * 0.9, [
        [0, '#2a0800'],
        [0.6, '#140300'],
        [1, '#050000']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      s.noise.forEach(f => {
        f.y -= f.spd;
        if (f.y < -24) {
          f.y = g.ch + 10;
          f.x = _rng() * g.cw;
          f.ai = Math.floor(_rng() * 12);
        }
        mgNoiseRune(f, f.alpha * (0.55 + 0.45 * Math.abs(Math.sin(t / 650 + f.ph))), { glow: 7 });
      });
      g.seq.forEach((ai, i) => {
        const age = elapsed - g.spawnAt[i];
        if (age < 0) return;
        const x = s.xs[i],
          y = g.ch - 20 - age * EMBER_RISE;
        let alpha = Math.min(1, age / EMBER_FADE_IN);
        if (y < 55) alpha = Math.min(alpha, Math.max(0, y / 55)); // gone by the top
        if (alpha <= 0.01) return;
        mgSeqRune(ai, x, y, { alpha, rot: Math.sin(t / 900 + i * 1.3) * 0.12 });
        mgOrderBadge(i, x, y, '#ffcc00', { alpha });
      });
    },
    // a few flames still rise behind the keys
    drawInputBg: (g, s) =>
      s.noise.slice(0, 14).forEach(f => {
        f.y -= f.spd * 0.35;
        if (f.y < -24) {
          f.y = g.ch + 10;
          f.x = _rng() * g.cw;
        }
        mgNoiseRune(f, f.alpha * 0.22);
      })
  });
}
