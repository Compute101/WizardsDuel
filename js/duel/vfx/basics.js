// The building blocks every effect is made from: beams, lunges, rings, drifts, quakes and flashes.

function anim(who, state, ms) {
  if (simMode) return;
  gs[who + 'anim'] = state;
  gs.lastAnimEnd = Math.max(gs.lastAnimEnd || 0, Date.now() + ms);
  setTimeout(() => {
    if (gs[who + 'anim'] !== 'death') gs[who + 'anim'] = 'idle';
  }, ms);
}

// Every effect from the original per-spell code, kept as reusable pieces. The full original
// spell code (with these effects in context) is archived in js/legacy/classic_spells.js.

// Beam flash between two points (Drain, Radiant, curses, Counter, Chain Lightning)
function spawnBeam(x1, y1, x2, y2, col) {
  gs.beams.push({ x1, y1, x2, y2, col, ttl: 8 });
}

function tickBeams() {
  gs.beams = gs.beams.filter(b => b.ttl > 0);
  gs.beams.forEach(b => {
    b.ttl -= fk;
    bx.globalAlpha = Math.max(0, b.ttl / 8);
    bx.strokeStyle = b.col;
    bx.lineWidth = 2.5;
    bx.shadowColor = b.col;
    bx.shadowBlur = 12;
    bx.beginPath();
    bx.moveTo(b.x1, b.y1);
    bx.lineTo(b.x2, b.y2);
    bx.stroke();
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}

// Step toward the foe and back (melee strikes)
function lunge(who, amt, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const dir = seatFacesRight(who) ? 1 : -1;
  gs[who + 'xOff'] = dir * bW * amt * (PLAYERS.length > 2 ? 0.5 : 1);
  anim(who, 'cast', 300);
  setTimeout(() => {
    gs[who + 'xOff'] = 0;
    if (cb) cb();
  }, 180);
}

// Brief screen shake (the battle loop offsets the whole scene by quakeOffset())
function quake(amp, ms) {
  if (simMode) return;
  gs.quake = { start: Date.now(), amp, ms };
}

function quakeOffset() {
  const q = gs.quake;
  if (!q) return { x: 0, y: 0 };
  const el = Date.now() - q.start;
  if (el >= q.ms) {
    gs.quake = null;
    return { x: 0, y: 0 };
  }
  const a = q.amp * Math.pow(1 - el / q.ms, 2);
  return { x: a * Math.sin(el * 0.09), y: a * 0.6 * Math.cos(el * 0.13) };
}

function holdFx(ms) {
  gs.fxHold = Math.max(gs.fxHold || 0, Date.now() + ms);
  gs.lastAnimEnd = Math.max(gs.lastAnimEnd || 0, gs.fxHold);
}

// Particles on an ellipse around (x,y). o.out flies outward (auras), otherwise inward (impacts).
function vfxRing(x, y, cols, n, o = {}) {
  const r = bH * (o.r || 0.06),
    ry = bH * (o.ry || 0.04),
    spd = o.spd || 1.2,
    dir = o.out ? 0 : Math.PI;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    gs.parts.push({
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * ry,
      col: cols[i % cols.length],
      vx: Math.cos(a + dir) * spd,
      vy: Math.sin(a + dir) * spd + (o.lift || 0),
      sz: 2 + _rng() * (o.sz || 2.5),
      life: 1,
      dec: o.dec || 0.02,
      noGrav: !!o.noGrav
    });
  }
}

// Upward spray (heals, drain siphon, tick bursts)
function vfxFountain(x, y, cols, n, o = {}) {
  const spread = o.spread || 0.8;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (-spread + _rng() * spread * 2),
      sp = (o.min || 1) + _rng() * (o.var || 2.5);
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * (o.w || 0.05),
      y: y + (o.h ? (_rng() - 0.5) * bH * o.h : 0),
      col: cols[i % cols.length],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp + (o.lift || 0),
      sz: 1.5 + _rng() * (o.sz || 3),
      life: 1,
      dec: (o.dec || 0.014) + _rng() * (o.decVar || 0),
      noGrav: !o.grav
    });
  }
}

// Slow drift in random directions with a lift (curse clouds, embers, sparks)
function vfxDrift(x, y, cols, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = _rng() * Math.PI * 2,
      spd = o.spd || 0.8;
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * (o.w || 0.06),
      y,
      col: cols[i % cols.length],
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd + (o.lift || -1),
      sz: 1.5 + _rng() * (o.sz || 2),
      life: 1,
      dec: o.dec || 0.016,
      noGrav: o.grav ? false : true
    });
  }
}

// Falling drops (blood)
function vfxDrip(x, y, col, n, o = {}) {
  for (let i = 0; i < n; i++)
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * 0.05,
      y,
      col,
      vx: (_rng() - 0.5) * (o.vx || 1),
      vy: (o.vy || 1.5) + _rng() * (o.vyVar || 3),
      sz: 2 + _rng() * 2,
      life: 1,
      dec: o.dec || 0.02
    });
}

// Motes that fade in around the wizard and drift slowly inward to settle (wards and buffs).
// No burst, gravity or flash, so it never reads like a hit.
function vfxPhaseIn(x, y, cols, n, o = {}) {
  // Spread over the whole wizard (y is the usual chest-height effect point)
  const k = PLAYERS.length > 2 ? 0.68 : 1,
    rx = bH * (o.r || 0.15) * k,
    ry = bH * (o.ry || 0.19) * k,
    cy = y + bH * 0.12 * k,
    dec = o.dec || 0.014;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + _rng() * 0.6,
      d = 0.6 + _rng() * 0.5,
      sx = Math.cos(a) * rx * d,
      sy = Math.sin(a) * ry * d;
    gs.parts.push({
      x: x + sx,
      y: cy + sy,
      col: cols[i % cols.length],
      vx: -sx * dec * 0.75,
      vy: -sy * dec * 0.75 - (o.lift || 0.25),
      sz: 1.5 + _rng() * (o.sz || 2),
      life: 1,
      dec: dec * (0.85 + _rng() * 0.3),
      fin: 0.4,
      noGrav: true
    });
  }
}

function vfxStrikeAnim(who, tgt, ms = 800) {
  anim(who, 'cast', ms);
  if (tgt && tgt !== who) anim(tgt, 'hit', ms);
}

function flash(col) {
  if (simMode) return;
  const el = document.getElementById('flash');
  el.style.background = col;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 120);
}
