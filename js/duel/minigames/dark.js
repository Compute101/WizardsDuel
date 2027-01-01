// Dark: the Shadow Circle. Runes rise out of the heart of a slowly turning purple moon circle, then orbit it.

const SHADE_COLS = ['#5a2280', '#4a1a6a', '#6a2a90', '#442066', '#3a1258'];
const MOON_X = MG_BOARD.cw / 2,
  MOON_Y = MG_BOARD.ch * 0.5,
  MOON_OUTER = 104, // the circle's rings (radii)
  MOON_ORBIT = 80,
  MOON_INNER = 50;
const MOON_SPIN = (Math.PI * 2) / 24000, // the circle turns once in 24 s (rad/ms)
  RUNE_ORBIT = (Math.PI * 2) / 7000, // the runes go round once in 7 s
  RUNE_RISE_MS = 650; // from the heart out to the orbit

// Moon phase k (0 new … 4 full … 7 waning): a lit disc with a shadow slid across it
function drawMoonPhase(x, y, r, k) {
  mx.fillStyle = '#e6d0ff';
  mx.beginPath();
  mx.arc(x, y, r, 0, Math.PI * 2);
  mx.fill();
  const off = r * 2 * (1 - Math.abs(k - 4) / 4) * (k < 4 ? -1 : 1);
  mx.fillStyle = '#14081f';
  mx.beginPath();
  mx.arc(x + off, y, r * 1.02, 0, Math.PI * 2);
  mx.fill();
  mx.strokeStyle = '#7a44aa';
  mx.lineWidth = 0.8;
  mx.beginPath();
  mx.arc(x, y, r, 0, Math.PI * 2);
  mx.stroke();
}

// The circle: two outer rings with tick marks, a ring of moon phases, a crescent at the heart. It pulses as
// each rune rises (pulseAt)
function drawMoonCircle(elapsed, pulseAt, strength) {
  const rot = elapsed * MOON_SPIN,
    since = elapsed - pulseAt,
    pulse = since < 500 ? 1 - since / 500 : 0,
    throb = 0.75 + 0.25 * Math.sin(elapsed / 600);
  const ring = r => {
    mx.beginPath();
    mx.arc(0, 0, r, 0, Math.PI * 2);
    mx.stroke();
  };
  mx.save();
  mx.translate(MOON_X, MOON_Y);
  mx.globalAlpha = strength * (throb + pulse * 0.6);
  mx.shadowColor = '#bb66ff';
  mx.shadowBlur = 10 + pulse * 18;
  mx.strokeStyle = '#9944cc';
  mx.lineWidth = 2;
  ring(MOON_OUTER + 12);
  mx.lineWidth = 1;
  ring(MOON_OUTER - 12);
  mx.rotate(rot);
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2,
      end = MOON_OUTER + (k % 3 === 0 ? 2 : 7);
    mx.beginPath();
    mx.moveTo(Math.cos(a) * (MOON_OUTER + 12), Math.sin(a) * (MOON_OUTER + 12));
    mx.lineTo(Math.cos(a) * end, Math.sin(a) * end);
    mx.stroke();
  }
  mx.rotate(-rot * 2.5); // the moons turn the other way
  mx.strokeStyle = '#7a33aa';
  mx.lineWidth = 1.3;
  ring(MOON_INNER);
  mx.shadowBlur = 6 + pulse * 10;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    drawMoonPhase(Math.cos(a) * MOON_INNER, Math.sin(a) * MOON_INNER, 6, k);
  }
  mx.rotate(rot * 2.5);
  mx.shadowColor = '#cc99ff';
  mx.shadowBlur = 14 + pulse * 16;
  mx.fillStyle = '#e6d0ff';
  mx.beginPath();
  mx.arc(0, 0, 14, 0, Math.PI * 2);
  mx.fill();
  mx.shadowBlur = 0;
  mx.fillStyle = '#14081f';
  mx.beginPath();
  mx.arc(6, -3, 12.5, 0, Math.PI * 2);
  mx.fill();
  mx.restore();

  const glow = mx.createRadialGradient(MOON_X, MOON_Y, 0, MOON_X, MOON_Y, MOON_INNER);
  glow.addColorStop(0, `rgba(150,70,210,${(0.22 + pulse * 0.4) * strength})`);
  glow.addColorStop(1, 'rgba(150,70,210,0)');
  mx.fillStyle = glow;
  mx.fillRect(MOON_X - MOON_INNER, MOON_Y - MOON_INNER, MOON_INNER * 2, MOON_INNER * 2);
}

// Faint runes orbiting the other way, on the outer ring and inside the moons
function newShades() {
  const ring = (n, r, jitter, ms, more) =>
    Array.from({ length: n }, (_, i) => ({
      r: r + (_rng() - 0.5) * jitter,
      a: (i / n) * Math.PI * 2,
      w: (-Math.PI * 2) / (ms + _rng() * more)
    }));
  return [...ring(16, MOON_OUTER, 10, 9000, 3000), ...ring(8, MOON_INNER - 14, 8, 5000, 2000)].map(n => ({
    ...n,
    sz: 9 + _rng() * 8,
    ai: Math.floor(_rng() * 12),
    col: SHADE_COLS[Math.floor(_rng() * 5)],
    ph: _rng() * Math.PI * 2,
    alpha: 0.4 + _rng() * 0.35
  }));
}

function drawShades(shades, t, dt, strength) {
  shades.forEach(n => {
    n.a += n.w * dt;
    mgNoiseRune(n, n.alpha * (0.55 + 0.45 * Math.abs(Math.sin(t / 700 + n.ph))) * strength, {
      x: MOON_X + Math.cos(n.a) * n.r,
      y: MOON_Y + Math.sin(n.a) * n.r,
      glow: 6
    });
  });
}

// Motes of shadow drifting up out of the circle
function drawWisps(wisps, g, t) {
  const strength = g.phase === 'watch' ? 0.35 : 0.15;
  mx.save();
  mx.fillStyle = '#b077ff';
  mx.shadowColor = '#b077ff';
  mx.shadowBlur = 8;
  wisps.forEach(w => {
    w.y -= w.vy * g.dt;
    if (w.y < -6) {
      w.y = g.ch + 6;
      w.x = MOON_X + (_rng() - 0.5) * MOON_OUTER * 2;
    }
    mx.globalAlpha = strength * (0.5 + 0.5 * Math.sin(t / 500 + w.ph));
    mx.beginPath();
    mx.arc(w.x + Math.sin(t / 900 + w.ph) * 6, w.y, w.sz, 0, Math.PI * 2);
    mx.fill();
  });
  mx.restore();
}

// A rune on its dark disc
function drawOrbitRune(ai, x, y, alpha, scale) {
  mx.save();
  mx.globalAlpha = alpha;
  mx.translate(x, y);
  mx.scale(scale, scale);
  mx.shadowColor = '#aa55ff';
  mx.shadowBlur = 26;
  mx.fillStyle = 'rgba(60,15,95,0.6)';
  mx.beginPath();
  mx.arc(0, 0, 22, 0, Math.PI * 2);
  mx.fill();
  mgSeqRune(ai, 0, 1, { alpha, glow: 28, size: 36 });
  mx.restore();
}

function launchShadowCirclePattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'dark',
    title: 'Shadow Circle',
    watchText: 'Watch the runes rise from the circle!',
    label: '#cc99ff',
    canon: [6, 9, 2, 4], // ☽ ⊗ ∇ Ω
    keys: {
      dark: '#0a0412',
      cols: [
        { col: '#4a1a6a', lit: '#cc88ff' },
        { col: '#3a1a5a', lit: '#aa88ff' },
        { col: '#552070', lit: '#dd99ff' },
        { col: '#2e1a55', lit: '#9999ff' }
      ]
    },
    init: g => {
      const shades = newShades(),
        wisps = Array.from({ length: 22 }, () => ({
          x: MOON_X + (_rng() - 0.5) * MOON_OUTER * 2,
          y: _rng() * g.ch,
          vy: 0.008 + _rng() * 0.02,
          sz: 1.5 + _rng() * 2.5,
          ph: _rng() * Math.PI * 2
        }));
      // evenly spaced round the orbit but shuffled, so the order is read from when each one rises (and the
      // badges), not from where it is
      const n = g.seq.length,
        angles = mgShuffle(g.seq.map((_, i) => (i / n) * Math.PI * 2 - Math.PI / 2));
      return { shades, wisps, angles, risen: 0, pulseAt: -1e9 };
    },
    drawBg: (g, s, t) => {
      mgGlowBg(MOON_X, MOON_Y, g.cw * 0.9, [
        [0, '#1e0a2e'],
        [0.55, '#0c0416'],
        [1, '#030106']
      ]);
      drawWisps(s.wisps, g, t);
    },
    drawWatch: (g, s, t, elapsed) => {
      drawMoonCircle(elapsed, s.pulseAt, 1);
      drawShades(s.shades, t, g.dt, 1);
      g.seq.forEach((ai, i) => {
        const age = elapsed - g.spawnAt[i];
        if (age < 0) return;
        if (i >= s.risen) {
          s.risen = i + 1;
          s.pulseAt = elapsed;
        }
        const p = Math.min(1, age / RUNE_RISE_MS),
          out = 1 - Math.pow(1 - p, 3),
          a = s.angles[i] + elapsed * RUNE_ORBIT,
          x = MOON_X + Math.cos(a) * MOON_ORBIT * out,
          y = MOON_Y + Math.sin(a) * MOON_ORBIT * out;
        drawOrbitRune(ai, x, y, Math.min(1, age / 300), 0.5 + 0.5 * out);
        if (p >= 1) mgOrderBadge(i, x, y, '#ffcc00', { dx: 21, dy: -21 });
      });
    },
    // the circle smoulders on behind the keys
    drawInputBg: (g, s, t) => {
      drawMoonCircle(t - g.startTime, s.pulseAt, 0.25);
      drawShades(s.shades, t, g.dt, 0.3);
    }
  });
}
