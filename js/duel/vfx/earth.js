// Earth strikes: the boulder.

// Physical Strike boulder (plain Physical damage off the wheel), drawn by tickBoulders.
// Purely visual, so it uses Math.random, never the replayable _rng.
// Form: grit and pebbles spiral in above the caster's head and pack into a boulder
// sized by the damage. Flight: it heaves up and over, then drops near-vertically onto
// the target under gravity. On arrival cb() runs the strike, whose impact
// (ELEM_IMPACT_VFX.physical) is spawnBoulderImpact: shattering rock, dust and a quake.
const BOULDER_FORM_MS = 950,
  BOULDER_FLIGHT_MS = 620;

function boulderRadius(dmg) {
  return bH * Math.min(0.09, 0.024 + 0.0018 * Math.max(1, dmg));
}

function spawnBoulder(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const x1 = seatX(who),
    y1 = wizFeetY() - wizSize(who) * 1.25;
  anim(who, 'cast', BOULDER_FORM_MS + BOULDER_FLIGHT_MS);
  const verts = [];
  for (let j = 0; j < 9; j++) verts.push(0.74 + 0.3 * Math.random());
  gs.boulders.push({
    x1,
    y1,
    x2: seatX(tgt),
    y2: wizMidY(tgt),
    R: boulderRadius(dmg),
    start: Date.now(),
    cb,
    done: false,
    verts,
    spin: (seatX(tgt) >= x1 ? 1 : -1) * (0.004 + Math.random() * 0.002),
    rot: Math.random() * 6.3,
    lx: x1,
    ly: y1
  });
}

function drawBoulderCore(x, y, r, rot, verts, alpha) {
  bx.save();
  bx.translate(x, y);
  bx.rotate(rot);
  bx.globalAlpha = alpha;
  const g = bx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r * 1.15);
  g.addColorStop(0, '#d4b488');
  g.addColorStop(0.55, '#8b6b45');
  g.addColorStop(1, '#3e2e1a');
  bx.fillStyle = g;
  bx.shadowColor = 'rgba(0,0,0,.55)';
  bx.shadowBlur = r * 0.5;
  bx.beginPath();
  verts.forEach((v, j) => {
    const a = (j / verts.length) * Math.PI * 2,
      vr = r * v;
    j ? bx.lineTo(Math.cos(a) * vr, Math.sin(a) * vr) : bx.moveTo(Math.cos(a) * vr, Math.sin(a) * vr);
  });
  bx.closePath();
  bx.fill();
  bx.shadowBlur = 0;
  // Cracks and a glowing rune scar of the earth magic holding it together
  bx.strokeStyle = 'rgba(50,32,16,.7)';
  bx.lineWidth = Math.max(1, r * 0.06);
  bx.beginPath();
  bx.moveTo(-r * 0.45, -r * 0.15);
  bx.lineTo(-r * 0.05, r * 0.2);
  bx.lineTo(r * 0.4, r * 0.05);
  bx.moveTo(-r * 0.05, r * 0.2);
  bx.lineTo(r * 0.05, r * 0.55);
  bx.stroke();
  bx.strokeStyle = 'rgba(255,200,110,.55)';
  bx.lineWidth = Math.max(1, r * 0.05);
  bx.beginPath();
  bx.moveTo(r * 0.1, -r * 0.5);
  bx.lineTo(r * 0.3, -r * 0.2);
  bx.lineTo(r * 0.15, -r * 0.05);
  bx.stroke();
  bx.restore();
  bx.globalAlpha = 1;
}

function tickBoulders() {
  const now = Date.now();
  gs.boulders = gs.boulders.filter(b => !b.done);
  gs.boulders.forEach(b => {
    const el = now - b.start;
    let x,
      y,
      r = b.R,
      a = 1;
    if (el < BOULDER_FORM_MS) {
      // Forming: grows (ease-out) and fades in, with earth motes spiralling in
      const k = el / BOULDER_FORM_MS,
        e = 1 - Math.pow(1 - k, 2);
      x = b.x1 + Math.sin(el / 90) * r * 0.04 * k;
      y = b.y1;
      r = b.R * (0.2 + 0.8 * e);
      a = 0.35 + 0.65 * e;
      if (Math.random() < 0.8 * fk) {
        const ang = Math.random() * Math.PI * 2,
          d = b.R * (2 + Math.random() * 1.6);
        gs.parts.push({
          x: x + Math.cos(ang) * d,
          y: y + Math.sin(ang) * d,
          col: ['#c8a878', '#8b6b45', '#6b5235'][Math.floor(Math.random() * 3)],
          vx: (-Math.cos(ang) * d) / 13,
          vy: (-Math.sin(ang) * d) / 13,
          sz: 1.5 + Math.random() * 2.5,
          life: 1,
          dec: 0.075,
          noGrav: true
        });
      }
      b.rot += b.spin * 0.4 * 16 * fk;
    } else {
      // Flight: across fast (done by 70%), height on a high lob that ends in a heavy drop
      const k = Math.min(1, (el - BOULDER_FORM_MS) / BOULDER_FLIGHT_MS);
      const kx = Math.min(1, k / 0.7),
        ex = 1 - Math.pow(1 - kx, 2);
      x = b.x1 + (b.x2 - b.x1) * ex;
      const apex = Math.max(b.R * 2.6, Math.min(b.y1, b.y2) - bH * 0.09); // high, but kept inside the scene
      // Rise to the apex in the first 45%, then fall with gravity (quadratic) onto the target
      y =
        k < 0.45
          ? b.y1 + (apex - b.y1) * (1 - Math.pow(1 - k / 0.45, 2))
          : apex + (b.y2 - apex) * Math.pow((k - 0.45) / 0.55, 2);
      b.rot += b.spin * 16 * fk;
      // Dust trail while falling
      if (k > 0.45 && Math.random() < 0.9 * fk)
        gs.parts.push({
          x: x + (Math.random() - 0.5) * r,
          y: y - r * 0.6,
          col: '#9b8060',
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.3,
          sz: r * (0.15 + Math.random() * 0.2),
          life: 0.8,
          dec: 0.04,
          noGrav: true
        });
      if (k >= 1) {
        b.done = true;
        if (b.cb) b.cb();
        return;
      }
    }
    b.lx = x;
    b.ly = y;
    drawBoulderCore(x, y, r, b.rot, b.verts, a);
  });
}

// Boulder impact on a target, sized by the damage: rock shards flying, a dust cloud and a quake
function spawnBoulderImpact(x, y, dmg) {
  if (simMode) return;
  const R = boulderRadius(dmg),
    n = Math.round(10 + dmg * 0.7);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.05 + 0.9 * Math.random()),
      sp = (2 + Math.random() * 4) * (R / (bH * 0.05));
    gs.parts.push({
      x: x + (Math.random() - 0.5) * R,
      y,
      col: ['#e0c498', '#c8a878', '#a08058', '#8b6b45'][Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      sz: 2.5 + Math.random() * R * 0.3,
      life: 1,
      dec: 0.016 + Math.random() * 0.02
    });
  }
  vfxDrift(x, y, ['#9b8060', '#7a6448', '#b09878'], Math.round(8 + dmg * 0.35), {
    w: 0.1,
    lift: -0.6,
    dec: 0.012
  });
  quake(Math.min(14, 4 + dmg * 0.3), 380 + dmg * 8);
}
