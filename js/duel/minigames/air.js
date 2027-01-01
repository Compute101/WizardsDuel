// Air: the Gale of Runes. Runes ride gusts in from the left, loop once in an eddy mid-screen, and blow away right.
// Noise glyphs streak sideways on the wind; thin wind lines curl across a pale sky.
const GALE_TRAVEL_MS = MG_GLYPH_MS * 1.15; // left edge to right edge

function launchGalePattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'air',
    title: 'Gale of Runes',
    watchText: 'Catch the white runes on the wind!',
    label: '#e8fff8',
    canon: [1, 0, 7, 11],
    keys: {
      dark: '#061a1c',
      cols: [
        { col: '#5fb8b0', lit: '#e8fff8' },
        { col: '#4aa0a8', lit: '#d8fbff' },
        { col: '#7ac8c0', lit: '#ffffff' },
        { col: '#3f8c96', lit: '#c8f4ec' }
      ]
    },
    init: g => ({
      gusts: Array.from({ length: 9 }, () => ({
        y: Math.random() * g.ch,
        len: 40 + Math.random() * 90,
        spd: 0.18 + Math.random() * 0.25,
        ph: Math.random() * 6.28,
        x: Math.random() * g.cw
      })),
      noise: Array.from({ length: 38 }, () => ({
        x: Math.random() * g.cw,
        y: Math.random() * g.ch,
        spd: 0.08 + Math.random() * 0.18,
        ai: Math.floor(Math.random() * 12),
        col: '#7aa8a4',
        sz: 9 + Math.random() * 12,
        ph: Math.random() * 6.28,
        a: 0.12 + Math.random() * 0.22
      })),
      rows: g.seq.map((_, i) => g.ch * (0.24 + 0.5 * ((i + 0.5) / g.seq.length)) + (Math.random() - 0.5) * 18)
    }),
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#123236');
      bg.addColorStop(0.55, '#0a2024');
      bg.addColorStop(1, '#040d10');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      // wind lines: thin curved streaks drifting right
      mx.save();
      mx.lineCap = 'round';
      s.gusts.forEach(w => {
        w.x += w.spd * g.dt;
        if (w.x - w.len > g.cw) {
          w.x = -10;
          w.y = Math.random() * g.ch;
        }
        mx.strokeStyle = 'rgba(200,244,236,.16)';
        mx.lineWidth = 1.4;
        mx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const px = w.x - w.len + (k / 12) * w.len,
            py = w.y + Math.sin(px / 38 + w.ph + t / 700) * 5;
          k ? mx.lineTo(px, py) : mx.moveTo(px, py);
        }
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      // noise runes blown sideways along wavy paths
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) {
          f.x = -20;
          f.y = Math.random() * g.ch;
          f.ai = Math.floor(Math.random() * 12);
        }
        mgNoiseRune(f, f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 600 + f.ph))), {
          y: f.y + Math.sin(f.x / 30 + f.ph) * 8,
          glow: 5,
          glowCol: '#9fe8dc'
        });
      });
      // sequence runes: across on a gust, one eddy loop in the middle
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const u = age / GALE_TRAVEL_MS;
        if (u > 1.05) return;
        let x = -20 + u * (g.cw + 40),
          y = s.rows[i] + Math.sin(u * 9 + i) * 7;
        const L0 = 0.38,
          L1 = 0.62; // the eddy: a full small loop
        if (u > L0 && u < L1) {
          const a = ((u - L0) / (L1 - L0)) * Math.PI * 2;
          x = -20 + L0 * (g.cw + 40) + ((u - L0) / (L1 - L0)) * (L1 - L0) * (g.cw + 40) + Math.sin(a) * 22;
          y += -Math.cos(a) * 22 + 22;
        }
        const alpha = Math.min(1, age / 300) * Math.min(1, (1.05 - u) / 0.12);
        if (alpha <= 0.01) return;
        mgSeqRune(ai, x, y, { alpha, rot: Math.sin(t / 500 + i) * 0.18 });
        mgOrderBadge(i, x, y, '#e8fff8', { alpha });
      });
    },
    drawInputBg: (g, s) => {
      s.noise.slice(0, 12).forEach(f => {
        f.x += f.spd * 6;
        if (f.x > g.cw + 20) f.x = -20;
        mgNoiseRune(f, f.a * 0.22);
      });
    }
  });
}
