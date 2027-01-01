// Fire strikes: the charged fireball and its explosion.

const MANA_BURN_FIRE_COLS = ['#44aaff', '#66ccff', '#0088ff', '#aaddff', '#2299ee'];

function tickManaBurnFire() {
  const now = Date.now();
  gs.manaBurnFires = gs.manaBurnFires.filter(f => now < f.end);
  gs.manaBurnFires.forEach(f => {
    const n = 2 + (_rng() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const col = MANA_BURN_FIRE_COLS[Math.floor(_rng() * MANA_BURN_FIRE_COLS.length)];
      const spread = bW * 0.018;
      gs.parts.push({
        x: f.x + (_rng() - 0.5) * spread * 2,
        y: f.y + (_rng() - 0.5) * spread,
        col,
        vx: (_rng() - 0.5) * 1.2,
        vy: -(2.5 + _rng() * 3.5),
        sz: 1.5 + _rng() * 3,
        life: 1,
        dec: 0.018 + _rng() * 0.022
      });
    }
  });
}

// Column of blue mana-fire on a target (drawn by tickManaBurnFire)
function spawnManaBurnFire(x, y) {
  gs.manaBurnFires.push({ x, y, end: Date.now() + 2800 });
}

// Fire Strike fireball (plain Fire damage off the wheel), drawn by tickFireballs.
// Purely visual, so it uses Math.random, never the replayable _rng.
// Charge: it swells in front of the caster to a size set by the damage it will deal.
// Flight: it streaks across trailing flame. On arrival cb() runs the strike, whose
// impact (ELEM_IMPACT_VFX.fire) is spawnFireExplosion, scaled by the damage dealt.
const FIREBALL_CHARGE_MS = 900,
  FIREBALL_FLIGHT_MS = 420;

// Fireball colours. 'fire' is the plain Fire strike; Frederick's spells reuse the fireball in their own flame:
// Doom Bolt is the purple flame from his hand, Blue Fire a blue one. glow/edge are 'r,g,b' for rgba gradients.
const FIRE_PALETTES = {
  fire: {
    core: ['#ffffee', '#ffdd55', '#ff7711', '#cc2200'],
    glow: '255,170,40',
    edge: '255,60,0',
    shadow: '#ff5500',
    motes: ['#ffaa22', '#ff5511'],
    trail: ['#ffdd55', '#ff8822', '#ff4411', '#552211'],
    ring: '#ffcc66',
    ringGlow: '#ff8800',
    ball: ['255,255,220', '255,210,80', '255,100,20', '160,30,0'],
    embers: ['#ffffaa', '#ffcc33', '#ff7711', '#ff3300'],
    smoke: ['#443322', '#554433', '#332222']
  },
  doom: {
    core: ['#fbeaff', '#e0a0ff', '#9933ff', '#4a0f8a'],
    glow: '200,110,255',
    edge: '110,20,200',
    shadow: '#9933ff',
    motes: ['#cc77ff', '#7a22dd'],
    trail: ['#e0a0ff', '#b055ff', '#7a22dd', '#2a0a44'],
    ring: '#d9a0ff',
    ringGlow: '#9933ff',
    ball: ['250,235,255', '215,150,255', '140,50,240', '60,10,110'],
    embers: ['#f4ddff', '#d38bff', '#9b3dff', '#5a12aa'],
    smoke: ['#2a1838', '#3a2250', '#1e1028']
  },
  blue: {
    core: ['#f2fbff', '#9fe4ff', '#2f8cff', '#0a2e9a'],
    glow: '120,200,255',
    edge: '20,80,255',
    shadow: '#3399ff',
    motes: ['#88d4ff', '#2f6cff'],
    trail: ['#c8f0ff', '#66c2ff', '#2f6cff', '#10224a'],
    ring: '#aee6ff',
    ringGlow: '#3399ff',
    ball: ['240,252,255', '150,220,255', '40,130,255', '10,30,140'],
    embers: ['#eefbff', '#99e0ff', '#3d8bff', '#1236c0'],
    smoke: ['#1c2a3c', '#24364d', '#141e2c']
  }
};

function fireballRadius(dmg) {
  return bH * Math.min(0.085, 0.012 + 0.0016 * Math.max(1, dmg));
}

// The damage a strike is about to deal, before the target's defences — for sizing the fireball
function previewStrikeDmg(who, elem, power) {
  const st = gs[who];
  let m = seatCfg(who).dmgMult || 1;
  const emp = effectsOf(st, 'empower').find(e => !e.elem || e.elem === elem);
  if (emp) m *= emp.mult;
  const fr = effectsOf(st, 'frenzy')[0];
  if (fr) m *= fr.mult;
  const wv = effectsOf(st, 'weave')[0];
  return Math.round((power * m + (wv ? wv.bonus : 0)) * suddenDeathMult());
}

function spawnFireball(who, tgt, dmg, cb, pal) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const P = FIRE_PALETTES[pal] || FIRE_PALETTES.fire;
  const dir = seatX(tgt) >= seatX(who) ? 1 : -1;
  const [x1, y1] = castFrom(who, seatX(who) + dir * wizSize(who) * 0.28, wizMidY(who) - bH * 0.02);
  anim(who, 'cast', FIREBALL_CHARGE_MS + FIREBALL_FLIGHT_MS);
  gs.fireballs.push({
    x1,
    y1,
    x2: seatX(tgt),
    y2: wizMidY(tgt),
    R: fireballRadius(dmg),
    start: Date.now(),
    cb,
    done: false,
    lx: x1,
    ly: y1,
    P
  });
}

function drawFireballCore(x, y, r, t, P = FIRE_PALETTES.fire) {
  const flick = 1 + 0.08 * Math.sin(t / 45) + 0.05 * Math.sin(t / 23);
  const rr = r * flick;
  const g = bx.createRadialGradient(x, y, 0, x, y, rr * 1.9);
  g.addColorStop(0, `rgba(${P.glow},.55)`);
  g.addColorStop(1, `rgba(${P.edge},0)`);
  bx.fillStyle = g;
  bx.beginPath();
  bx.arc(x, y, rr * 1.9, 0, Math.PI * 2);
  bx.fill();
  const c = bx.createRadialGradient(x - rr * 0.2, y - rr * 0.2, 0, x, y, rr);
  c.addColorStop(0, P.core[0]);
  c.addColorStop(0.3, P.core[1]);
  c.addColorStop(0.7, P.core[2]);
  c.addColorStop(1, P.core[3]);
  bx.fillStyle = c;
  bx.shadowColor = P.shadow;
  bx.shadowBlur = rr * 1.2;
  bx.beginPath();
  bx.arc(x, y, rr, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
}

function tickFireballs() {
  const now = Date.now();
  gs.fireballs = gs.fireballs.filter(f => !f.done);
  gs.fireballs.forEach(f => {
    const el = now - f.start;
    let x, y, r;
    if (el < FIREBALL_CHARGE_MS) {
      // Charging: grows (ease-out) with flame motes spiralling in
      const k = el / FIREBALL_CHARGE_MS,
        e = 1 - Math.pow(1 - k, 2);
      x = f.x1;
      y = f.y1;
      r = f.R * (0.15 + 0.85 * e);
      if (Math.random() < 0.7 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.R * (2.2 + Math.random() * 1.5);
        gs.parts.push({
          x: x + Math.cos(a) * d,
          y: y + Math.sin(a) * d,
          col: f.P.motes[Math.random() < 0.5 ? 0 : 1],
          vx: (-Math.cos(a) * d) / 14,
          vy: (-Math.sin(a) * d) / 14,
          sz: 1.5 + Math.random() * 2,
          life: 1,
          dec: 0.07,
          noGrav: true
        });
      }
    } else {
      const k = Math.min(1, (el - FIREBALL_CHARGE_MS) / FIREBALL_FLIGHT_MS),
        e = k * k; // accelerates away
      x = f.x1 + (f.x2 - f.x1) * e;
      y = f.y1 + (f.y2 - f.y1) * e - Math.sin(k * Math.PI) * bH * 0.03;
      r = f.R;
      // Flame trail along the path travelled since last frame
      const steps = Math.max(1, Math.ceil(Math.hypot(x - f.lx, y - f.ly) / (r * 0.5)));
      for (let i = 0; i < steps; i++) {
        const s = i / steps,
          tx = f.lx + (x - f.lx) * s,
          ty = f.ly + (y - f.ly) * s;
        gs.parts.push({
          x: tx + (Math.random() - 0.5) * r,
          y: ty + (Math.random() - 0.5) * r,
          col: f.P.trail[Math.floor(Math.random() * 4)],
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.4 - Math.random() * 0.8,
          sz: r * (0.25 + Math.random() * 0.35),
          life: 1,
          dec: 0.05 + Math.random() * 0.04,
          noGrav: true
        });
      }
      if (k >= 1) {
        f.done = true;
        if (f.cb) f.cb();
        return;
      }
    }
    f.lx = x;
    f.ly = y;
    drawFireballCore(x, y, r, now, f.P);
  });
}

// Fiery explosion on a target, sized by the damage: a white-hot flash, an expanding
// shockwave ring, a billowing fireball and flying embers, then rising smoke
const FIRE_EXPLOSION_MS = 750;

// pal: a FIRE_PALETTES key; scale: a bigger blast for the same damage (Blue Fire)
function spawnFireExplosion(x, y, dmg, pal, scale = 1) {
  if (simMode) return;
  const P = FIRE_PALETTES[pal] || FIRE_PALETTES.fire;
  const R = fireballRadius(dmg) * 2.6 * scale;
  gs.explosions.push({ x, y, R, start: Date.now(), P });
  const n = Math.round(14 + dmg * 0.9);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 4.5) * (R / (bH * 0.09));
    gs.parts.push({
      x,
      y,
      col: P.embers[Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.5,
      sz: 1.5 + Math.random() * 3,
      life: 1,
      dec: 0.018 + Math.random() * 0.025
    });
  }
  vfxDrift(x, y, P.smoke, Math.round(6 + dmg * 0.3), { w: 0.08, lift: -1.2, dec: 0.012 });
}

function tickExplosions() {
  const now = Date.now();
  gs.explosions = gs.explosions.filter(e => now - e.start < FIRE_EXPLOSION_MS);
  gs.explosions.forEach(e => {
    const k = (now - e.start) / FIRE_EXPLOSION_MS,
      out = 1 - Math.pow(1 - k, 3);
    bx.save();
    // Shockwave ring
    const P = e.P || FIRE_PALETTES.fire;
    bx.globalAlpha = (1 - k) * 0.8;
    bx.strokeStyle = P.ring;
    bx.lineWidth = Math.max(1, e.R * 0.12 * (1 - k));
    bx.shadowColor = P.ringGlow;
    bx.shadowBlur = 16;
    bx.beginPath();
    bx.ellipse(e.x, e.y, e.R * 1.5 * out, e.R * 1.1 * out, 0, 0, Math.PI * 2);
    bx.stroke();
    // Billowing fireball: swells fast, then fades and darkens
    const r = e.R * (0.4 + 0.8 * out),
      a = Math.max(0, 1 - k * 1.15);
    const g = bx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
    g.addColorStop(0, `rgba(${P.ball[0]},${a})`);
    g.addColorStop(0.25, `rgba(${P.ball[1]},${a})`);
    g.addColorStop(0.6, `rgba(${P.ball[2]},${a * 0.85})`);
    g.addColorStop(1, `rgba(${P.ball[3]},0)`);
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
    bx.fillStyle = g;
    bx.beginPath();
    bx.arc(e.x, e.y, r, 0, Math.PI * 2);
    bx.fill();
    // Initial white-hot flash
    if (k < 0.2) {
      bx.globalAlpha = 1 - k / 0.2;
      bx.fillStyle = '#ffffff';
      bx.beginPath();
      bx.arc(e.x, e.y, e.R * 0.5, 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
  });
}
