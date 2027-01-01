// What answers a spell: life drained, wards unravelling, Clemency's wave, and a cast that is blocked.

// Lifesteal siphon (drawn by tickSiphons): blood motes are torn out of the target's body and
// stream across to the caster along gently curving paths, each with a fading trail, and soak
// into the caster with a soft red glow as they arrive. More healing, more motes.
const SIPHON_MS = 1500,
  SIPHON_TRAVEL_MS = 750;
const SIPHON_BLOOD = { cols: ['#ff6666', '#aa0000', '#dd1a1a'], glow: '#ff1111', core: '#ffd0d0' };

// pal: {cols:[light, dark, mid], glow, core}; a spell sets it as SPELL_VFX[id].siphon
function spawnSiphon(who, tgt, heal, pal) {
  pal = pal || SIPHON_BLOOD;
  if (!tgt || tgt === who) return;
  const sx = seatX(tgt),
    sy = wizMidY(tgt),
    ex = seatX(who),
    ey = wizMidY(who);
  const ssz = wizSize(tgt),
    esz = wizSize(who),
    n = Math.max(16, Math.min(44, 12 + (heal || 0) * 3));
  const motes = [];
  for (let i = 0; i < n; i++) {
    const delay = (i / n) * (SIPHON_MS - SIPHON_TRAVEL_MS) + _rng() * 80;
    motes.push({
      delay,
      ms: SIPHON_TRAVEL_MS * (0.8 + _rng() * 0.4),
      ox: (_rng() - 0.5) * ssz * 0.35,
      oy: (_rng() - 0.5) * ssz * 0.45, // where in the target's body it's pulled from
      lx: (_rng() - 0.5) * esz * 0.2,
      ly: (_rng() - 0.5) * esz * 0.25, // where it lands on the caster
      bend: (_rng() - 0.5) * bH * 0.32 - bH * 0.06, // curve of its path (mostly arcing upward)
      wob: _rng() * Math.PI * 2,
      sz: 2.2 + _rng() * 2.2,
      col: _rng() < 0.25 ? pal.cols[0] : _rng() < 0.5 ? pal.cols[1] : pal.cols[2]
    });
  }
  gs.siphons.push({ sx, sy, ex, ey, motes, pal, start: Date.now(), ms: SIPHON_MS + SIPHON_TRAVEL_MS * 0.3 });
}

function tickSiphons() {
  if (!gs.siphons || !gs.siphons.length) return;
  const now = Date.now();
  gs.siphons = gs.siphons.filter(s => now - s.start < s.ms);
  bx.save();
  gs.siphons.forEach(s => {
    const el = now - s.start;
    const at = (m, k) => {
      // k: 0 leaving the target → 1 reaching the caster
      const x0 = s.sx + m.ox,
        y0 = s.sy + m.oy,
        x1 = s.ex + m.lx,
        y1 = s.ey + m.ly;
      const mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2 + m.bend,
        u = 1 - k;
      const w = Math.sin(k * Math.PI) * Math.sin(m.wob + k * 9) * bH * 0.012;
      return [u * u * x0 + 2 * u * k * mx + k * k * x1, u * u * y0 + 2 * u * k * my + k * k * y1 + w];
    };
    s.motes.forEach(m => {
      const t = (el - m.delay) / m.ms;
      if (t < 0 || t > 1.15) return;
      if (t > 1) {
        // arrived: a brief red glow soaking into the caster
        const g = 1 - (t - 1) / 0.15,
          [x, y] = at(m, 1);
        bx.globalAlpha = g * 0.6;
        bx.fillStyle = s.pal.cols[0];
        bx.shadowColor = s.pal.glow;
        bx.shadowBlur = 14;
        bx.beginPath();
        bx.arc(x, y, m.sz * (1.5 + (1 - g) * 2), 0, Math.PI * 2);
        bx.fill();
        return;
      }
      const k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out: torn loose, rushes across, slows to soak in
      const fadeIn = Math.min(1, t / 0.15);
      // Trail: a few fading points behind the mote
      for (let j = 4; j >= 1; j--) {
        const kk = Math.max(0, k - j * 0.035),
          [x, y] = at(m, kk);
        bx.globalAlpha = fadeIn * (0.5 - j * 0.1);
        bx.fillStyle = m.col;
        bx.shadowBlur = 0;
        bx.beginPath();
        bx.arc(x, y, m.sz * (1 - j * 0.15), 0, Math.PI * 2);
        bx.fill();
      }
      const [x, y] = at(m, k);
      bx.globalAlpha = fadeIn;
      bx.fillStyle = m.col;
      bx.shadowColor = s.pal.glow;
      bx.shadowBlur = 10;
      bx.beginPath();
      bx.arc(x, y, m.sz, 0, Math.PI * 2);
      bx.fill();
      bx.globalAlpha = fadeIn * 0.8;
      bx.fillStyle = s.pal.core;
      bx.shadowBlur = 0;
      bx.beginPath();
      bx.arc(x, y, m.sz * 0.4, 0, Math.PI * 2);
      bx.fill();
    });
  });
  bx.shadowBlur = 0;
  bx.globalAlpha = 1;
  bx.restore();
}

// Ward unravelling (a dispel or curse wearing at a ward, drawn by tickWardUnravels): threads of
// the ward's own colour and dispel pink peel off the bubble's edge and spiral outward, shedding
// motes as they unwind. No flash, burst or hit animation, so it never reads as anyone being hurt.
// big: the ward is fully unravelled (more threads, flung further).
const WARD_UNRAVEL_MS = 1300;

function wardBubble(x) {
  const sz = wizSize(x);
  return { cy: wizFeetY() - sz * 0.62, rx: sz * 0.75 * AURA_SX, ry: sz * 0.75 * AURA_SY };
}

function spawnWardUnravel(x, col, big) {
  const b = wardBubble(x);
  gs.wardUnravels.push({
    x,
    y: b.cy,
    rx: b.rx,
    ry: b.ry,
    col,
    big: !!big,
    start: Date.now(),
    base: _rng() * Math.PI * 2,
    dir: _rng() < 0.5 ? -1 : 1,
    ms: WARD_UNRAVEL_MS * (big ? 1.25 : 1)
  });
}

function tickWardUnravels() {
  const now = Date.now();
  gs.wardUnravels = gs.wardUnravels.filter(u => now - u.start < u.ms);
  gs.wardUnravels.forEach(u => {
    const t = (now - u.start) / u.ms,
      ease = 1 - Math.pow(1 - t, 2);
    const arms = u.big ? 6 : 3,
      sweep = Math.PI * 1.4,
      out = (u.big ? 0.75 : 0.45) * ease,
      SEG = 22;
    const alpha = Math.min(1, t / 0.1) * (1 - Math.pow(t, 3));
    const cols = [u.col, '#ffaaff'];
    bx.save();
    bx.lineCap = 'round';
    for (let i = 0; i < arms; i++) {
      const head = u.base + (i / arms) * Math.PI * 2 + u.dir * t * Math.PI * 1.6;
      const col = cols[i % 2];
      const pt = k => {
        // k: 0 tail (still on the bubble) → 1 head (flung outward)
        const a = head - u.dir * (1 - k) * sweep,
          rf = 1 + out * (k * k + t * 0.4);
        return [u.x + Math.cos(a) * u.rx * rf, u.y + Math.sin(a) * u.ry * rf];
      };
      bx.strokeStyle = col;
      bx.shadowColor = col;
      bx.shadowBlur = 10;
      let [px, py] = pt(0);
      for (let s = 1; s <= SEG; s++) {
        const k = s / SEG,
          [nx, ny] = pt(k);
        bx.globalAlpha = alpha * k;
        bx.lineWidth = 0.8 + k * 2.2 * (u.big ? 1.2 : 1);
        bx.beginPath();
        bx.moveTo(px, py);
        bx.lineTo(nx, ny);
        bx.stroke();
        px = nx;
        py = ny;
      }
      // A bright mote at the loose end, shedding sparks along the spiral
      bx.globalAlpha = alpha;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = col;
      bx.shadowBlur = 14;
      bx.beginPath();
      bx.arc(px, py, 2.2 * (u.big ? 1.3 : 1), 0, Math.PI * 2);
      bx.fill();
      if (t < 0.85 && _rng() < 0.5 * fk) {
        const [qx, qy] = pt(0.97),
          tx = px - qx,
          ty = py - qy,
          d = Math.hypot(tx, ty) || 1;
        gs.parts.push({
          x: px,
          y: py,
          col: _rng() < 0.5 ? col : '#ffffff',
          vx: (tx / d) * 1.2,
          vy: (ty / d) * 1.2,
          sz: 1 + _rng() * 1.6,
          life: 1,
          dec: 0.03 + _rng() * 0.02,
          noGrav: true
        });
      }
    }
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.restore();
  });
}

// The Enthral call plays out: the spell it named is lost, or the call is shown as a misread
function showEnthral(who, action) {
  const en = action.enthral,
    x = seatX(who),
    c = ELEM_CATS[en.call];
  if (action.outcome === 'enthralled') {
    addFloat(x, bH * 0.3, '🌀 Called it! ' + c.icon + ' ' + c.name + ' lost', '#cc88ff', 14);
    spawnParts(x, wizMidY(x), '#cc88ff', 18);
    spawnParts(x, wizMidY(x), '#ffdd88', 6);
    if (en.gain) addFloat(seatX(en.from), bH * 0.3, '+' + en.gain + ' Mana 🌀', '#ffdd88', 13);
  } else addFloat(x, bH * 0.24, '🌀 Enthral called ' + c.icon + ' ' + c.name + ' — misread', '#aaaacc', 11);
}

// Clemency's Echo, a girl of water in a gown, rises out of a pool beside the caster, lifts her hands
// towards whoever the tide is for, then sinks back into it. `cb` fires as she lifts her hands.
const CLEMENCY_IMG = new Image();
CLEMENCY_IMG.src = 'sprites/echoes/clemency.png';
const CLEM_RISE_MS = 650,
  CLEM_HOLD_MS = 500,
  CLEM_FADE_MS = 700;

function spawnClemency(who, toward, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.tideFx = gs.tideFx || [];
  const h = wizSize(who) * 0.95,
    x0 = seatX(who),
    feet = wizFeetY(),
    tx = toward != null && toward !== who ? seatX(toward) : x0 + 1,
    dir = tx >= x0 ? 1 : -1;
  anim(who, 'cast', CLEM_RISE_MS + CLEM_HOLD_MS);
  gs.tideFx.push({ x: x0 + dir * h * 0.42, feet, h, dir, start: Date.now(), cb, fired: false });
}

function tickTideFx() {
  const now = Date.now(),
    life = CLEM_RISE_MS + CLEM_HOLD_MS + CLEM_FADE_MS;
  gs.tideFx = (gs.tideFx || []).filter(f => !f.fired || now - f.start < life);
  gs.tideFx.forEach(f => {
    const age = now - f.start;
    if (!f.fired && age >= CLEM_RISE_MS) {
      f.fired = true;
      if (f.cb) f.cb();
    }
    const rise = Math.min(1, age / CLEM_RISE_MS),
      fade =
        age > CLEM_RISE_MS + CLEM_HOLD_MS
          ? Math.min(1, (age - CLEM_RISE_MS - CLEM_HOLD_MS) / CLEM_FADE_MS)
          : 0,
      a = Math.max(0, Math.min(1, rise * 1.4) * (1 - fade)),
      pool = f.h * 0.38;
    bx.save();
    // the pool she rises from
    bx.globalAlpha = 0.55 * (1 - fade);
    const g = bx.createRadialGradient(f.x, f.feet, 2, f.x, f.feet, pool);
    g.addColorStop(0, 'rgba(190,240,255,0.9)');
    g.addColorStop(1, 'rgba(60,150,220,0)');
    bx.fillStyle = g;
    bx.beginPath();
    bx.ellipse(f.x, f.feet, pool, pool * 0.28, 0, 0, Math.PI * 2);
    bx.fill();
    // ripples
    bx.strokeStyle = 'rgba(200,245,255,0.7)';
    bx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const k = ((age / 900 + i * 0.5) % 1) * (1 - fade);
      bx.globalAlpha = 0.6 * (1 - k) * (1 - fade);
      bx.beginPath();
      bx.ellipse(f.x, f.feet, pool * (0.4 + k), pool * (0.4 + k) * 0.28, 0, 0, Math.PI * 2);
      bx.stroke();
    }
    // Clemency: risen to her full height, then sinking back as she fades
    const shown = f.h * (fade ? 1 - fade * 0.6 : rise),
      top = f.feet - shown;
    bx.globalAlpha = a * 0.92;
    bx.beginPath();
    bx.rect(f.x - f.h, top - 4, f.h * 2, shown + 4);
    bx.clip();
    if (CLEMENCY_IMG.complete && CLEMENCY_IMG.naturalWidth) {
      const w = (f.h * CLEMENCY_IMG.naturalWidth) / CLEMENCY_IMG.naturalHeight;
      bx.translate(f.x, 0);
      bx.scale(f.dir, 1);
      bx.drawImage(CLEMENCY_IMG, -w / 2, top, w, f.h);
    } else {
      bx.fillStyle = 'rgba(140,215,255,0.8)';
      bx.beginPath();
      bx.ellipse(f.x, f.feet - shown / 2, f.h * 0.16, shown / 2, 0, 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
    // drips falling from her as she rises
    if (!fade && Math.random() < 0.4)
      spawnParts(f.x + (Math.random() - 0.5) * f.h * 0.3, top + Math.random() * shown, '#9fe4ff', 1);
  });
}

// Frostbite's or Dread's coin flip came up: the pick is lost before it's cast (no mana spent)
function showRiskBlock(cx, y, id) {
  const [title, sub, c1, c2] =
    id === 'dread'
      ? ['😱 FALTERED!', 'Spell lost', '#bb66ee', '#2a0840']
      : ['🥶 FROZEN!', 'Strike lost', '#aaddff', '#ffffff'];
  addFloat(cx, y, title, c1, 22);
  addFloat(cx, y + bH * 0.07, sub, c1, 13);
  spawnParts(cx, wizMidY(cx), c1, 16);
  spawnParts(cx, wizMidY(cx), c2, 8);
}

function showSilenceBlock(cx, y) {
  addFloat(cx, y, '🔇 SILENCED!', '#cc44ff', 22);
  addFloat(cx, y + bH * 0.07, 'Spell Blocked', '#9944cc', 13);
  spawnParts(cx, y, '#cc44ff', 18);
  spawnParts(cx, y, '#440066', 12);
  flash('#1a0033');
}
