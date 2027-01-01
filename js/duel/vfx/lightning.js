// Lightning strikes: the storm cloud and its bolt, and Counter's arc.

// Lightning Strike (plain Lightning damage off the wheel), drawn by tickStorms: no projectile.
// Form: a dark storm cloud swirls together over the target's head (puffs spiral inward and
// spin, sparks flicker inside it), sized by the damage. Discharge: cb() runs the strike and a
// jagged, branching bolt cracks down from the cloud into the target, its width and branches
// set by the damage; it flickers twice, then the cloud breaks up. The impact
// (ELEM_IMPACT_VFX.lightning) is spawnLightningImpact. Purely visual, so it uses Math.random.
const STORM_FORM_MS = 1050,
  STORM_BOLT_MS = 420,
  STORM_FADE_MS = 520;

function stormScale(dmg) {
  return 0.7 + Math.min(0.7, Math.max(1, dmg) / 40);
}

function boltWidth(dmg) {
  return Math.max(1.5, bH * Math.min(0.016, 0.004 + 0.0003 * Math.max(1, dmg)));
}

function spawnStormCloud(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    s = stormScale(dmg),
    R = sz * 0.28 * s;
  // Just above the hat; a big storm may spill off the top of the scene, like a real sky
  const cx = seatX(tgt),
    cy = Math.max(bH * 0.05, wizFeetY() - sz * 1.2 - R * 0.3);
  const np = Math.round(9 + s * 5);
  const puffs = Array.from({ length: np }, (_, i) => ({
    a: (i / np) * Math.PI * 2 + Math.random() * 0.4,
    d: 0.2 + Math.random() * 0.7,
    r: 0.28 + Math.random() * 0.22,
    shade: Math.random()
  }));
  anim(who, 'cast', STORM_FORM_MS);
  gs.storms.push({
    cx,
    cy,
    R,
    s,
    dmg,
    puffs,
    tx: cx,
    ty: wizMidY(tgt),
    start: Date.now(),
    cb,
    fired: false,
    spin: Math.random() < 0.5 ? -1 : 1,
    bolt: null,
    flick: 0
  });
}

// A jagged line by midpoint displacement: [[x,y],…]
function boltPath(x1, y1, x2, y2, rough, depth) {
  let pts = [
    [x1, y1],
    [x2, y2]
  ];
  const len = Math.hypot(x2 - x1, y2 - y1),
    nx = -(y2 - y1) / len,
    ny = (x2 - x1) / len;
  let amp = len * rough;
  for (let d = 0; d < depth; d++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx2, by2] = pts[i],
        o = (Math.random() - 0.5) * amp;
      out.push([(ax + bx2) / 2 + nx * o, (ay + by2) / 2 + ny * o], pts[i]);
    }
    pts = out;
    amp *= 0.55;
  }
  return pts;
}

function makeBolt(f) {
  const x1 = f.cx + (Math.random() - 0.5) * f.R * 0.3,
    y1 = f.cy + f.R * 0.15;
  const main = boltPath(x1, y1, f.tx, f.ty, 0.18, 6);
  const branches = [],
    nb = Math.min(6, 1 + Math.round(f.dmg / 8));
  for (let i = 0; i < nb; i++) {
    const at = Math.floor(main.length * (0.15 + Math.random() * 0.55)),
      [bx1, by1] = main[at];
    const side = Math.random() < 0.5 ? -1 : 1,
      L = (f.ty - f.cy) * (0.2 + Math.random() * 0.25);
    branches.push(boltPath(bx1, by1, bx1 + side * L * (0.5 + Math.random() * 0.6), by1 + L, 0.25, 4));
  }
  return { main, branches };
}

function strokeBolt(pts, w, col, alpha) {
  bx.beginPath();
  pts.forEach(([x, y], i) => (i ? bx.lineTo(x, y) : bx.moveTo(x, y)));
  bx.globalAlpha = alpha * 0.45;
  bx.strokeStyle = col;
  bx.lineWidth = w * 3.2;
  bx.shadowColor = col;
  bx.shadowBlur = w * 6;
  bx.stroke();
  bx.globalAlpha = alpha;
  bx.strokeStyle = '#ffffff';
  bx.lineWidth = w;
  bx.shadowBlur = w * 3;
  bx.stroke();
}

function drawStormCloud(f, el, k, a) {
  // Puffs spiral in from wide to packed while forming, and the whole cloud keeps turning
  const gather = 1.7 - 0.7 * k,
    rot = f.spin * el * 0.0032;
  bx.save();
  bx.translate(f.cx, f.cy);
  const glow = bx.createRadialGradient(0, 0, 0, 0, 0, f.R * 1.4);
  glow.addColorStop(0, `rgba(90,80,140,${0.3 * a * k})`);
  glow.addColorStop(1, 'rgba(40,40,80,0)');
  bx.fillStyle = glow;
  bx.beginPath();
  bx.ellipse(0, 0, f.R * 1.5, f.R * 0.6, 0, 0, Math.PI * 2);
  bx.fill();
  f.puffs.forEach(p => {
    const ang = p.a + rot * (1.4 - p.d * 0.6),
      d = f.R * p.d * gather;
    const x = Math.cos(ang) * d,
      y = Math.sin(ang) * d * 0.3,
      r = f.R * p.r * (0.5 + 0.5 * k);
    const c = Math.round(22 + p.shade * 28);
    const g = bx.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(${c + 28},${c + 26},${c + 55},${a})`);
    g.addColorStop(0.7, `rgba(${c},${c},${c + 22},${a * 0.95})`);
    g.addColorStop(1, `rgba(${c},${c},${c + 22},0)`);
    bx.fillStyle = g;
    bx.beginPath();
    bx.arc(x, y, r, 0, Math.PI * 2);
    bx.fill();
  });
  // Lit from inside: flickers more and more as it charges
  if (f.flick > 0) {
    const g = bx.createRadialGradient(0, f.R * 0.1, 0, 0, f.R * 0.1, f.R * 1.1);
    g.addColorStop(0, `rgba(255,255,240,${0.6 * f.flick * a})`);
    g.addColorStop(0.5, `rgba(200,190,255,${0.22 * f.flick * a})`);
    g.addColorStop(1, 'rgba(200,190,255,0)');
    bx.fillStyle = g;
    bx.beginPath();
    bx.ellipse(0, f.R * 0.1, f.R * 1.2, f.R * 0.45, 0, 0, Math.PI * 2);
    bx.fill();
  }
  bx.restore();
}

function tickStorms() {
  const now = Date.now();
  gs.storms = gs.storms.filter(
    f => !f.fired || now - f.start < STORM_FORM_MS + Math.max(STORM_FADE_MS, STORM_BOLT_MS)
  ); // never drop one before its strike lands
  gs.storms.forEach(f => {
    const el = now - f.start,
      k = Math.min(1, el / STORM_FORM_MS),
      e = 1 - Math.pow(1 - k, 2);
    const after = el - STORM_FORM_MS;
    // Inner flicker: rare at first, near-constant just before the discharge
    if (after < 0 && Math.random() < (0.03 + 0.3 * k * k) * fk) f.flick = 0.5 + Math.random() * 0.5;
    else f.flick = Math.max(0, f.flick - 0.18 * fk);
    if (after < 0) {
      // Wind and sparks drawn into the swirl
      if (Math.random() < 0.7 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.R * (1.6 + Math.random() * 0.8);
        gs.parts.push({
          x: f.cx + Math.cos(a) * d,
          y: f.cy + Math.sin(a) * d * 0.45,
          col: Math.random() < 0.25 ? '#ffee44' : '#8a8aa8',
          vx: (-Math.cos(a) * d) / 16 + f.spin * Math.sin(a) * 2,
          vy: (-Math.sin(a) * d * 0.45) / 16,
          sz: 1 + Math.random() * 1.8,
          life: 1,
          dec: 0.06,
          noGrav: true
        });
      }
      // Tiny arcs crackling inside the cloud as it charges
      if (k > 0.55 && Math.random() < 0.35 * fk) {
        const ax = f.cx + (Math.random() - 0.5) * f.R * 1.4,
          ay = f.cy + (Math.random() - 0.4) * f.R * 0.5;
        bx.save();
        strokeBolt(
          boltPath(
            ax,
            ay,
            ax + (Math.random() - 0.5) * f.R * 0.8,
            ay + f.R * (0.1 + Math.random() * 0.3),
            0.3,
            3
          ),
          1,
          '#ffee44',
          0.8
        );
        bx.restore();
      }
      drawStormCloud(f, el, e, 0.35 + 0.65 * e);
      return;
    }
    // Discharge: the strike lands as the bolt hits
    if (!f.fired) {
      f.fired = true;
      f.bolt = makeBolt(f);
      f.flick = 1;
      if (f.cb) f.cb();
    }
    const fade = Math.max(0, 1 - after / STORM_FADE_MS);
    drawStormCloud(f, el, 1 + (after / STORM_FADE_MS) * 0.5, fade);
    if (after < STORM_BOLT_MS) {
      const bk = after / STORM_BOLT_MS;
      // Two flashes, re-forking for the second, then it fades
      if (bk > 0.3 && !f.rebolt) {
        f.rebolt = true;
        f.bolt = makeBolt(f);
      }
      const alpha = bk < 0.18 ? 1 : bk < 0.3 ? 0.25 : bk < 0.5 ? 1 : Math.max(0, 1 - (bk - 0.5) / 0.5);
      const w = boltWidth(f.dmg);
      bx.save();
      bx.lineCap = 'round';
      bx.lineJoin = 'round';
      f.bolt.branches.forEach(b => strokeBolt(b, w * 0.45, '#ffee44', alpha * 0.8));
      strokeBolt(f.bolt.main, w, '#ffee44', alpha);
      // Light thrown on the target where it strikes
      const gl = bx.createRadialGradient(f.tx, f.ty, 0, f.tx, f.ty, f.R * 1.3);
      gl.addColorStop(0, `rgba(255,255,230,${0.6 * alpha})`);
      gl.addColorStop(1, 'rgba(255,238,68,0)');
      bx.globalAlpha = 1;
      bx.shadowBlur = 0;
      bx.fillStyle = gl;
      bx.beginPath();
      bx.arc(f.tx, f.ty, f.R * 1.3, 0, Math.PI * 2);
      bx.fill();
      bx.restore();
      bx.globalAlpha = 1;
    }
  });
}

// The bolt's impact, sized by the damage: a burst of sparks, a crackling ring and, for big hits, a jolt
function spawnLightningImpact(x, y, dmg) {
  if (simMode) return;
  const s = stormScale(dmg),
    n = Math.round(12 + Math.max(1, dmg) * 0.8);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 5) * s;
    gs.parts.push({
      x,
      y,
      col: ['#ffffff', '#ffffaa', '#ffee44', '#ccccff'][Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1,
      sz: 1 + Math.random() * 2.2,
      life: 1,
      dec: 0.03 + Math.random() * 0.03
    });
  }
  vfxRing(x, y, ['#ffffff', '#ffee44'], Math.round(12 * s), {
    r: 0.05 * s,
    ry: 0.03 * s,
    out: true,
    noGrav: true,
    spd: 1.6,
    dec: 0.03
  });
  if (dmg >= 18) quake(Math.min(8, 2 + dmg * 0.15), 220 + dmg * 4);
}

// Counter's retaliation (drawn by tickCounterArcs). A short pause lets the strike that set it off
// be seen; then sparks crawl over the holder's ward bubble (or Counter's gold ring with no ward)
// and gather into a crackling ball on the side facing the striker; then it discharges as an
// arcing, forked bolt over to the striker, flickering twice. cb() (the damage) runs as it lands.
// Holds the round (holdFx) until then. Purely visual, so it uses Math.random.
const COUNTER_WAIT_MS = 450,
  COUNTER_CHARGE_MS = 950,
  COUNTER_BOLT_MS = 480;

function spawnCounterArc(from, to, dmg, cb) {
  const sz = wizSize(from),
    x = seatX(from),
    cy = wizFeetY() - sz * 0.62;
  const rx = sz * 0.75 * AURA_SX,
    ry = sz * 0.75 * AURA_SY,
    dir = seatX(to) > x ? 1 : -1,
    a0 = -0.45;
  const ex = x + dir * rx * Math.cos(a0),
    ey = cy + ry * Math.sin(a0);
  gs.counterArcs.push({
    x,
    cy,
    rx,
    ry,
    ex,
    ey,
    tx: seatX(to),
    ty: wizMidY(to),
    dir,
    dmg,
    from,
    cb,
    start: Date.now(),
    fired: false,
    bolt: null,
    rebolt: false
  });
  holdFx(COUNTER_WAIT_MS + COUNTER_CHARGE_MS + 150);
}

// A jagged bolt along a curve that bows upward between the two points
function makeArcBolt(f) {
  const mx = (f.ex + f.tx) / 2,
    my = Math.min(f.ey, f.ty) - Math.abs(f.tx - f.ex) * (0.18 + Math.random() * 0.1);
  const N = 7,
    curve = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      v = 1 - u;
    curve.push([v * v * f.ex + 2 * u * v * mx + u * u * f.tx, v * v * f.ey + 2 * u * v * my + u * u * f.ty]);
  }
  let main = [curve[0]];
  for (let i = 1; i < curve.length; i++)
    main = main.concat(
      boltPath(curve[i - 1][0], curve[i - 1][1], curve[i][0], curve[i][1], 0.22, 3).slice(1)
    );
  const branches = [],
    nb = Math.min(4, 1 + Math.round(f.dmg / 6));
  for (let i = 0; i < nb; i++) {
    const [bx1, by1] = main[Math.floor(main.length * (0.2 + Math.random() * 0.6))];
    const L = Math.abs(f.tx - f.ex) * (0.08 + Math.random() * 0.1),
      a = Math.random() * Math.PI * 2;
    branches.push(boltPath(bx1, by1, bx1 + Math.cos(a) * L, by1 + Math.abs(Math.sin(a)) * L, 0.3, 3));
  }
  return { main, branches };
}

function tickCounterArcs() {
  const now = Date.now(),
    T = COUNTER_WAIT_MS + COUNTER_CHARGE_MS;
  gs.counterArcs = gs.counterArcs.filter(f => !f.fired || now - f.start < T + COUNTER_BOLT_MS);
  gs.counterArcs.forEach(f => {
    const el = now - f.start;
    if (el < COUNTER_WAIT_MS) return;
    bx.save();
    bx.lineCap = 'round';
    bx.lineJoin = 'round';
    if (el < T) {
      const k = (el - COUNTER_WAIT_MS) / COUNTER_CHARGE_MS;
      if (!f.casting) {
        f.casting = true;
        anim(f.from, 'cast', COUNTER_CHARGE_MS);
      }
      // Sparks crawling over the bubble, more and more as it charges
      const n = Math.random() < (0.4 + 1.6 * k) * fk ? 1 + Math.floor(k * 3) : 0;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2,
          da = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3);
        const p1 = [f.x + f.rx * Math.cos(a), f.cy + f.ry * Math.sin(a)],
          p2 = [f.x + f.rx * Math.cos(a + da), f.cy + f.ry * Math.sin(a + da)];
        strokeBolt(boltPath(p1[0], p1[1], p2[0], p2[1], 0.35, 3), 1.2, '#ffee44', 0.6 + 0.4 * k);
      }
      // Arcs reaching in from the bubble to the gathering point
      if (k > 0.35 && Math.random() < 0.5 * fk) {
        const a = a0Rand(f),
          p = [f.x + f.rx * Math.cos(a), f.cy + f.ry * Math.sin(a)];
        strokeBolt(boltPath(p[0], p[1], f.ex, f.ey, 0.3, 3), 1, '#ffee44', 0.7);
      }
      // The charge itself: a crackling ball growing on the striker's side
      const r = f.rx * (0.06 + 0.16 * k) * (0.85 + Math.random() * 0.3);
      const g = bx.createRadialGradient(f.ex, f.ey, 0, f.ex, f.ey, r * 2.4);
      g.addColorStop(0, `rgba(255,255,255,${0.5 + 0.5 * k})`);
      g.addColorStop(0.35, `rgba(255,238,68,${0.5 * k + 0.2})`);
      g.addColorStop(1, 'rgba(255,238,68,0)');
      bx.fillStyle = g;
      bx.beginPath();
      bx.arc(f.ex, f.ey, r * 2.4, 0, Math.PI * 2);
      bx.fill();
      if (Math.random() < 0.6 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.rx * (0.3 + Math.random() * 0.3);
        gs.parts.push({
          x: f.ex + Math.cos(a) * d,
          y: f.ey + Math.sin(a) * d,
          col: Math.random() < 0.5 ? '#ffffff' : '#ffee44',
          vx: (-Math.cos(a) * d) / 10,
          vy: (-Math.sin(a) * d) / 10,
          sz: 1 + Math.random() * 1.5,
          life: 1,
          dec: 0.09,
          noGrav: true
        });
      }
      bx.restore();
      return;
    }
    // Discharge
    if (!f.fired) {
      f.fired = true;
      f.bolt = makeArcBolt(f);
      if (f.cb) f.cb();
    }
    const bk = (el - T) / COUNTER_BOLT_MS;
    if (bk > 0.3 && !f.rebolt) {
      f.rebolt = true;
      f.bolt = makeArcBolt(f);
    }
    const alpha = bk < 0.18 ? 1 : bk < 0.3 ? 0.25 : bk < 0.5 ? 1 : Math.max(0, 1 - (bk - 0.5) / 0.5);
    const w = boltWidth(f.dmg) * 1.1;
    f.bolt.branches.forEach(b => strokeBolt(b, w * 0.45, '#ffee44', alpha * 0.8));
    strokeBolt(f.bolt.main, w, '#ffee44', alpha);
    bx.restore();
    bx.globalAlpha = 1;
  });
}

function a0Rand(f) {
  return (f.dir > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * Math.PI * 1.2;
}

// Counter's retaliation: a charged electrical arc from the holder's ward bubble back at the
// striker (spawnCounterArc). The damage lands with the bolt; the round waits for it (holdFx).
function counterArc(from, to, n) {
  const hit = () => {
    const src = dmgSource;
    dmgSource = from;
    elemFloatDmg(to, n, '⚡', '#ffee44');
    dmgSource = src;
  };
  if (simMode) {
    hit();
    return;
  }
  spawnCounterArc(from, to, n, () => {
    hit();
    spawnLightningImpact(seatX(to), wizMidY(to), n);
    anim(to, 'hit', 700);
  });
}
