// Ice strikes: the snowflake that crystallises and shatters.

// Ice Strike (plain Ice damage off the wheel), drawn by tickIceCrystals: no projectile.
// A snowflake crystallises over the target: six arms grow out from a hexagonal core,
// sprouting side branches as they pass, while it turns slowly. Then cracks run along
// the arms, cb() runs the strike, and its impact (ELEM_IMPACT_VFX.ice) is spawnIceShatter,
// scaled by the damage dealt. Purely visual, so it uses Math.random.
const ICE_FORM_MS = 1000,
  ICE_CRACK_MS = 240,
  ICE_SHARD_MS = 900;

function iceScale(dmg) {
  return 0.7 + Math.min(0.6, Math.max(1, dmg) / 50);
}

function spawnIceCrystals(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    s = iceScale(dmg);
  // Branches along each arm: position on the arm, length, and when they start growing
  const nb = s > 1.05 ? 3 : 2;
  const branches = Array.from({ length: nb }, (_, i) => {
    const at = 0.35 + i * (0.45 / nb) + Math.random() * 0.05;
    return { at, len: (0.42 - i * 0.09) * (0.9 + Math.random() * 0.2) };
  });
  anim(who, 'cast', ICE_FORM_MS + ICE_CRACK_MS);
  gs.iceCrystals.push({
    cx: seatX(tgt),
    cy: wizMidY(tgt) + sz * 0.05,
    R: sz * 0.36 * s,
    s,
    branches,
    rot: (Math.random() * Math.PI) / 3,
    spin: (Math.random() < 0.5 ? -1 : 1) * 0.00035,
    start: Date.now(),
    cb,
    done: false
  });
}

// One arm of the snowflake along +x, grown to g (0..1)
function snowflakeArm(R, g, branches) {
  const L = R * g;
  bx.moveTo(0, 0);
  bx.lineTo(L, 0);
  branches.forEach(b => {
    const p = R * b.at;
    if (L <= p) return;
    const bl = R * b.len * Math.min(1, (L - p) / (R * 0.25));
    const dx = Math.cos(Math.PI / 3) * bl,
      dy = Math.sin(Math.PI / 3) * bl;
    bx.moveTo(p, 0);
    bx.lineTo(p + dx, -dy);
    bx.moveTo(p, 0);
    bx.lineTo(p + dx, dy);
  });
  if (g >= 0.98) {
    // little diamond at the tip once the arm is complete
    const d = R * 0.06;
    bx.moveTo(L, 0);
    bx.lineTo(L - d, -d * 0.7);
    bx.lineTo(L - d * 2, 0);
    bx.lineTo(L - d, d * 0.7);
    bx.closePath();
  }
}

function tickIceCrystals() {
  const now = Date.now();
  gs.iceCrystals = gs.iceCrystals.filter(f => !f.done);
  gs.iceCrystals.forEach(f => {
    const el = now - f.start,
      k = Math.min(1, el / ICE_FORM_MS);
    const crack = el < ICE_FORM_MS ? 0 : Math.min(1, (el - ICE_FORM_MS) / ICE_CRACK_MS);
    if (crack >= 1) {
      f.done = true;
      if (f.cb) f.cb();
      return;
    }
    // Frost motes drawn in toward the flake while it forms
    if (k < 1 && Math.random() < 0.8 * fk) {
      const a = Math.random() * Math.PI * 2,
        d = f.R * (1.1 + Math.random() * 0.5);
      gs.parts.push({
        x: f.cx + Math.cos(a) * d,
        y: f.cy + Math.sin(a) * d,
        col: Math.random() < 0.5 ? '#ddf6ff' : '#88ddff',
        vx: (-Math.cos(a) * d) / 18,
        vy: (-Math.sin(a) * d) / 18,
        sz: 1 + Math.random() * 2,
        life: 1,
        dec: 0.06,
        noGrav: true
      });
    }
    const g = 1 - Math.pow(1 - Math.min(1, k / 0.85), 3); // arms grow ease-out, done just before the crack
    const shake = crack * f.R * 0.03;
    bx.save();
    bx.translate(f.cx + (Math.random() - 0.5) * shake, f.cy + (Math.random() - 0.5) * shake);
    bx.rotate(f.rot + el * f.spin);
    // Soft cold glow behind it
    const gl = bx.createRadialGradient(0, 0, 0, 0, 0, f.R * 1.15);
    gl.addColorStop(0, `rgba(190,235,255,${0.3 * k})`);
    gl.addColorStop(1, 'rgba(120,200,255,0)');
    bx.fillStyle = gl;
    bx.beginPath();
    bx.arc(0, 0, f.R * 1.15, 0, Math.PI * 2);
    bx.fill();
    bx.lineCap = 'round';
    bx.lineJoin = 'round';
    const path = () => {
      bx.beginPath();
      for (let i = 0; i < 6; i++) {
        bx.save();
        bx.rotate((i * Math.PI) / 3);
        snowflakeArm(f.R, g, f.branches);
        bx.restore();
      }
      // Hexagonal core
      const hr = f.R * 0.13 * Math.min(1, k * 3);
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        i ? bx.lineTo(Math.cos(a) * hr, Math.sin(a) * hr) : bx.moveTo(Math.cos(a) * hr, Math.sin(a) * hr);
      }
    };
    // Thick blue body, then a thin white-hot core line
    path();
    bx.strokeStyle = 'rgba(120,200,255,.75)';
    bx.shadowColor = '#66ccff';
    bx.shadowBlur = 14;
    bx.lineWidth = Math.max(2, f.R * 0.07);
    bx.stroke();
    path();
    bx.strokeStyle = crack > 0 ? '#ffffff' : 'rgba(240,252,255,.95)';
    bx.shadowBlur = 6;
    bx.lineWidth = Math.max(1, f.R * 0.025 * (1 + crack * 1.5));
    bx.stroke();
    // Bright flare at the centre as it is about to burst
    if (crack > 0) {
      bx.globalAlpha = crack;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = '#bbeeff';
      bx.shadowBlur = 20;
      bx.beginPath();
      bx.arc(0, 0, f.R * 0.12 * (1 + crack), 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
  });
}

// The snowflake bursts: spinning ice shards fly out and fall, a cold flash and drifting frost mist
function spawnIceShatter(x, y, dmg) {
  if (simMode) return;
  const s = iceScale(dmg),
    sz = wizSize(x);
  const n = Math.round(12 + Math.max(1, dmg) * 0.7);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 5) * s;
    const d = Math.random() * sz * 0.36 * s; // spread over the snowflake
    gs.iceShards.push({
      x: x + Math.cos(a) * d,
      y: y + sz * 0.05 + Math.sin(a) * d,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.5,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.4,
      L: sz * (0.03 + Math.random() * 0.06) * s,
      start: Date.now(),
      ms: ICE_SHARD_MS * (0.6 + Math.random() * 0.4)
    });
  }
  vfxRing(x, y, ['#ffffff', '#aaddff'], Math.round(14 * s), {
    r: 0.06 * s,
    ry: 0.04 * s,
    out: true,
    noGrav: true
  });
  vfxDrift(x, y, ['#cceeff', '#aaddff', '#ffffff'], Math.round(8 + dmg * 0.3), {
    w: 0.08,
    lift: -0.6,
    dec: 0.014
  });
}

function tickIceShards() {
  const now = Date.now();
  gs.iceShards = gs.iceShards.filter(p => now - p.start < p.ms);
  gs.iceShards.forEach(p => {
    p.x += p.vx * fk;
    p.y += p.vy * fk;
    p.vy += 0.22 * fk;
    p.rot += p.spin * fk;
    const a = 1 - (now - p.start) / p.ms;
    bx.save();
    bx.translate(p.x, p.y);
    bx.rotate(p.rot);
    bx.globalAlpha = a;
    // A broken-off piece of a snowflake arm: a stem with one pair of side branches
    const h = p.L * 0.5,
      b = p.L * 0.28;
    bx.beginPath();
    bx.moveTo(-h, 0);
    bx.lineTo(h, 0);
    bx.moveTo(0, 0);
    bx.lineTo(b * 0.5, -b * 0.87);
    bx.moveTo(0, 0);
    bx.lineTo(b * 0.5, b * 0.87);
    bx.lineCap = 'round';
    bx.shadowColor = '#66ccff';
    bx.shadowBlur = 10;
    bx.strokeStyle = 'rgba(120,200,255,.8)';
    bx.lineWidth = Math.max(2, p.L * 0.14);
    bx.stroke();
    bx.strokeStyle = '#ffffff';
    bx.lineWidth = Math.max(1, p.L * 0.05);
    bx.stroke();
    bx.restore();
  });
}
