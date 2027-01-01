// Dark strikes: the ritual circle.

// Shadow circle on a target (Dark strikes, drawn by tickShadowCircles): a purple ring opens,
// the Dark runes ☽ ⊗ ∇ Ω rise from its centre one by one and orbit it, then collapse inward
// into a burst — the battle-screen version of the Shadow Circle minigame's watch phase.
const DARK_RUNES = [
  { sym: '☽', glow: '#aaddff' },
  { sym: '⊗', glow: '#ff44aa' },
  { sym: '∇', glow: '#44aaff' },
  { sym: 'Ω', glow: '#ff4444' }
];

const SHADOW_CIRCLE_MS = 1500;

function spawnShadowCircle(x, y, big) {
  gs.shadowCircles.push({ x, y, start: Date.now(), big: !!big, base: _rng() * Math.PI * 2, burst: false });
  vfxDrift(x, y + bH * 0.06, ['#5a2280', '#6a2a90', '#cc88ff'], big ? 16 : 10, {
    w: 0.1,
    lift: -1.2,
    dec: 0.014
  });
}

function tickShadowCircles() {
  const now = Date.now();
  gs.shadowCircles = gs.shadowCircles.filter(c => now - c.start < SHADOW_CIRCLE_MS);
  gs.shadowCircles.forEach(c => {
    const el = now - c.start,
      t = el / SHADOW_CIRCLE_MS;
    const R = bH * 0.11 * (c.big ? 1.25 : 1),
      RY = R * 0.5;
    const COLLAPSE = 0.72,
      k = t < COLLAPSE ? 0 : (t - COLLAPSE) / (1 - COLLAPSE); // 0 → 1 as the runes fall in
    const alpha = Math.min(1, t / 0.12) * (1 - k);
    bx.save();
    bx.translate(c.x, c.y);
    // The circle: dark fill, two glowing rings and a slow-turning dashed band between them
    bx.globalAlpha = alpha * 0.35;
    bx.fillStyle = '#1a0628';
    bx.beginPath();
    bx.ellipse(0, 0, R * 1.1, RY * 1.1, 0, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = alpha;
    bx.strokeStyle = '#aa66ee';
    bx.shadowColor = '#aa44ff';
    bx.shadowBlur = 14;
    bx.lineWidth = 2;
    bx.beginPath();
    bx.ellipse(0, 0, R * 1.15, RY * 1.15, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.lineWidth = 1.2;
    bx.beginPath();
    bx.ellipse(0, 0, R * 0.55, RY * 0.55, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.setLineDash([4, 6]);
    bx.lineDashOffset = -el / 40;
    bx.strokeStyle = '#6a2a90';
    bx.beginPath();
    bx.ellipse(0, 0, R * 0.95, RY * 0.95, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.setLineDash([]);
    // The runes: rise from the centre in turn, orbit, then spiral in
    bx.font = `bold ${Math.round(bH * 0.048 * (c.big ? 1.15 : 1))}px serif`;
    bx.textAlign = 'center';
    bx.textBaseline = 'middle';
    DARK_RUNES.forEach((g, i) => {
      const rise = Math.max(0, Math.min(1, (el - i * 120) / 300));
      if (rise <= 0) return;
      const a = c.base + (i / 4) * Math.PI * 2 + (el / 350) * (1 + k * 2);
      const r = rise * (1 - k);
      const depth = 0.65 + 0.35 * Math.sin(a); // runes on the far side of the ring are dimmer
      bx.globalAlpha = rise * (1 - k * 0.6) * depth;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = g.glow;
      bx.shadowBlur = 14;
      bx.fillText(g.sym, Math.cos(a) * R * r, Math.sin(a) * RY * r);
    });
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.textBaseline = 'alphabetic';
    bx.restore();
    if (k >= 0.85 && !c.burst) {
      c.burst = true;
      spawnParts(c.x, c.y, '#cc44ff', c.big ? 22 : 14);
      spawnParts(c.x, c.y, '#ffffff', 6);
    }
  });
}

// Dark ritual circle (Dark strikes, drawn by tickDarkRituals). No projectile: a ring of Dark
// runes appears on the ground at the target's feet and whirls around them, fast at first and slowing to a stop;
// the stilled runes then glow white-hot and burn out in purple embers, and the damage lands
// as they burn (cb). big: a heavier strike (bigger runes, longer spin).
const DARK_RITUAL_SPIN_MS = 1150,
  DARK_RITUAL_GLOW_MS = 380,
  DARK_RITUAL_BURN_MS = 420,
  DARK_RITUAL_TURNS = 1.25; // opening speed is 3×TURNS per spin, ~3.3 turns/s

function spawnDarkRitual(who, tgt, big, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    x = seatX(tgt);
  gs.darkRituals.push({
    x,
    y: wizFeetY() - sz * 0.02,
    rx: sz * 0.55 * AURA_SX,
    ry: sz * 0.12,
    big: !!big,
    start: Date.now(),
    base: _rng() * Math.PI * 2,
    dir: _rng() < 0.5 ? -1 : 1,
    spin: DARK_RITUAL_SPIN_MS * (big ? 1.15 : 1),
    cb,
    fired: false
  });
  anim(who, 'cast', 900);
  vfxDrift(seatX(who), wizMidY(who), ['#5a2280', '#cc88ff'], 8, { w: 0.05, lift: -1, dec: 0.02 });
}

function tickDarkRituals() {
  const now = Date.now();
  gs.darkRituals.forEach(c => {
    const el = now - c.start,
      spinEnd = c.spin,
      glowEnd = spinEnd + DARK_RITUAL_GLOW_MS,
      end = glowEnd + DARK_RITUAL_BURN_MS;
    if (el >= end) {
      c.done = true;
      return;
    }
    // Spin: angular speed falls off as (1-s)², so the runes whirl, slow and settle with no jolt
    const s = Math.min(1, el / spinEnd);
    const rot = c.base + c.dir * DARK_RITUAL_TURNS * Math.PI * 2 * (1 - Math.pow(1 - s, 3));
    const glow = el < spinEnd ? 0 : Math.min(1, (el - spinEnd) / DARK_RITUAL_GLOW_MS); // 0 → 1 once stopped
    const burn = el < glowEnd ? 0 : (el - glowEnd) / DARK_RITUAL_BURN_MS; // 0 → 1 as it burns out
    if (burn > 0 && !c.fired) {
      c.fired = true;
      spawnParts(c.x, c.y, '#cc44ff', c.big ? 24 : 16);
      spawnParts(c.x, c.y, '#ffffff', c.big ? 10 : 6);
      vfxDrift(c.x, c.y, ['#cc88ff', '#6a2a90', '#ffffff'], c.big ? 18 : 12, {
        w: 0.14,
        lift: -1.6,
        dec: 0.014
      });
      if (c.cb) c.cb();
    }
    const appear = Math.min(1, el / 180),
      alpha = appear * (1 - burn);
    const spinBlur = 1 - s; // fast runes leave a smear behind them
    bx.save();
    bx.translate(c.x, c.y);
    // The circle itself: a faint dark disc and two rings that brighten as the spin stops
    bx.globalAlpha = alpha * (0.25 + 0.2 * glow);
    bx.fillStyle = '#1a0628';
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 1.05, c.ry * 1.05, 0, 0, Math.PI * 2);
    bx.fill();
    const ringCol = glow > 0.5 ? '#e6c8ff' : '#aa66ee';
    bx.globalAlpha = alpha * (0.6 + 0.4 * glow);
    bx.strokeStyle = ringCol;
    bx.shadowColor = '#aa44ff';
    bx.shadowBlur = 10 + 26 * glow;
    bx.lineWidth = 1.5 + 2 * glow;
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 1.12, c.ry * 1.12, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.lineWidth = 1 + glow;
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 0.82, c.ry * 0.82, 0, 0, Math.PI * 2);
    bx.stroke();
    // The runes: the four Dark runes twice over, evenly spaced on the ring
    const N = 8,
      fs = bH * 0.05 * (c.big ? 1.2 : 1) * (1 + 0.25 * glow + 0.35 * burn) * (1 - 0.6 * burn);
    bx.font = `bold ${Math.round(fs)}px serif`;
    bx.textAlign = 'center';
    bx.textBaseline = 'middle';
    for (let i = 0; i < N; i++) {
      const g = DARK_RUNES[i % 4],
        a = rot + (i / N) * Math.PI * 2;
      const depth = 0.55 + 0.45 * Math.sin(a); // the far side of the ring is dimmer and smaller
      // Motion smear: a few fading copies trailing the way it came
      if (spinBlur > 0.15) {
        for (let k = 1; k <= 3; k++) {
          const ta = a - c.dir * k * 0.13 * spinBlur;
          bx.globalAlpha = alpha * depth * spinBlur * (0.35 - k * 0.09);
          bx.fillStyle = '#bb55ff';
          bx.shadowBlur = 0;
          bx.fillText(g.sym, Math.cos(ta) * c.rx, Math.sin(ta) * c.ry);
        }
      }
      bx.globalAlpha = alpha * (depth + (1 - depth) * glow);
      bx.fillStyle = glow > 0 ? '#ffffff' : '#e6c8ff';
      bx.shadowColor = glow > 0.4 ? '#ffffff' : g.glow;
      bx.shadowBlur = 12 + 30 * glow;
      bx.save();
      bx.translate(Math.cos(a) * c.rx, Math.sin(a) * c.ry);
      bx.scale(0.75 + 0.25 * depth, 0.75 + 0.25 * depth);
      bx.fillText(g.sym, 0, 0);
      if (glow > 0) {
        bx.globalAlpha *= 0.6 * glow;
        bx.shadowColor = '#cc44ff';
        bx.shadowBlur = 40;
        bx.fillText(g.sym, 0, 0);
      }
      bx.restore();
      // Burning out: each rune sheds an ember or two
      if (burn > 0 && _rng() < 0.35)
        gs.parts.push({
          x: c.x + Math.cos(a) * c.rx,
          y: c.y + Math.sin(a) * c.ry,
          vx: (_rng() - 0.5) * 0.8,
          vy: -0.6 - _rng() * 1.2,
          life: 1,
          dec: 0.03,
          col: _rng() < 0.5 ? '#cc88ff' : '#ffffff',
          sz: 2,
          noGrav: true
        });
    }
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.textBaseline = 'alphabetic';
    bx.restore();
  });
  gs.darkRituals = gs.darkRituals.filter(c => !c.done);
}
