// Water: the Tide of Runes. Runes surface through ripples, bob on the swell while waves wash them sideways, then sink.
// Noise glyphs drift deep in the current; wave bands roll across the surface.
const TIDE_RISE_MS = 500,
  TIDE_SINK_MS = 500;

function launchTidePattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'water',
    title: 'Tide of Runes',
    watchText: 'Watch the white runes surface!',
    label: '#9fd0ff',
    canon: [2, 5, 4, 11],
    keys: {
      dark: '#020a1c',
      cols: [
        { col: '#1d5fb8', lit: '#9fd0ff' },
        { col: '#2a78c8', lit: '#cfe6ff' },
        { col: '#14468c', lit: '#7fb8ff' },
        { col: '#3a8cff', lit: '#e0f0ff' }
      ]
    },
    init: g => {
      const surf = g.ch * 0.42;
      return {
        surf,
        ripples: [],
        noise: Array.from({ length: 30 }, () => ({
          x: Math.random() * g.cw,
          y: surf + 30 + Math.random() * (g.ch - surf - 40),
          spd: (Math.random() < 0.5 ? -1 : 1) * (0.02 + Math.random() * 0.06),
          ai: Math.floor(Math.random() * 12),
          col: '#1e4f9a',
          sz: 10 + Math.random() * 12,
          ph: Math.random() * 6.28,
          a: 0.1 + Math.random() * 0.2
        })),
        cols: g.seq.map((_, i) =>
          Math.max(30, Math.min(g.cw - 30, g.cw * ((i + 0.5) / g.seq.length) + (Math.random() - 0.5) * 20))
        ),
        surfaced: g.seq.map(() => false)
      };
    },
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#0a1a33');
      bg.addColorStop(0.42, '#0a2a55');
      bg.addColorStop(1, '#020814');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      // rolling wave bands
      mx.save();
      [
        [s.surf, 'rgba(120,180,255,.35)', 2],
        [s.surf + 26, 'rgba(90,150,240,.18)', 1.4],
        [s.surf + 64, 'rgba(60,120,220,.12)', 1.2]
      ].forEach(([y0, col, lw], k) => {
        mx.strokeStyle = col;
        mx.lineWidth = lw;
        mx.beginPath();
        for (let x = 0; x <= g.cw; x += 6) {
          const y =
            y0 + Math.sin(x / 34 + t / (520 + k * 160) + k) * (4 - k) + Math.sin(x / 13 - t / 400) * 1.2;
          x ? mx.lineTo(x, y) : mx.moveTo(x, y);
        }
        mx.stroke();
      });
      // ripple rings where runes broke the surface
      s.ripples = s.ripples.filter(r => t - r.t < 1200);
      s.ripples.forEach(r => {
        const u = (t - r.t) / 1200;
        mx.strokeStyle = `rgba(180,220,255,${0.6 * (1 - u)})`;
        mx.lineWidth = 1.5;
        mx.beginPath();
        mx.ellipse(r.x, r.y, 8 + u * 46, (8 + u * 46) * 0.28, 0, 0, Math.PI * 2);
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) f.x = -20;
        if (f.x < -20) f.x = g.cw + 20;
        mgNoiseRune(f, f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 800 + f.ph))), {
          y: f.y + Math.sin(t / 900 + f.ph) * 5,
          glow: 6,
          glowCol: '#3a8cff'
        });
      });
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const hold = MG_GLYPH_MS,
          life = TIDE_RISE_MS + hold + TIDE_SINK_MS;
        if (age > life) return;
        const floatY = s.surf - 14 + (g.seq.length > 4 ? (i % 2) * 46 : 0); // a long sequence bobs at two depths
        let y, alpha;
        if (age < TIDE_RISE_MS) {
          const u = age / TIDE_RISE_MS;
          y = g.ch - 10 - (g.ch - 10 - floatY) * (1 - Math.pow(1 - u, 2));
          alpha = u;
        } else if (age < TIDE_RISE_MS + hold) {
          if (!s.surfaced[i]) {
            s.surfaced[i] = true;
            s.ripples.push({ x: s.cols[i], y: s.surf, t });
          }
          y = floatY + Math.sin((age - TIDE_RISE_MS) / 330 + i) * 6;
          alpha = 1;
        } else {
          const u = (age - TIDE_RISE_MS - hold) / TIDE_SINK_MS;
          y = floatY + u * 60;
          alpha = 1 - u;
        }
        const x = s.cols[i] + Math.sin(age / 600 + i * 1.7) * 16; // washed sideways by the waves
        if (alpha <= 0.01) return;
        mgSeqRune(ai, x, y, { alpha, rot: Math.sin(age / 700 + i) * 0.15 });
        mgOrderBadge(i, x, y, '#9fd0ff', { alpha });
      });
    },
    drawInputBg: (g, s) => s.noise.slice(0, 10).forEach(f => mgNoiseRune(f, f.a * 0.25))
  });
}
