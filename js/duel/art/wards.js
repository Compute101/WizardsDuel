// Drawing a ward: its inner rings, its elemental orbiters and its seal.

// A ward's elemental "electrons": one object per 10 ward HP left (rounded up, max 9) orbits the
// wizard on three tilted rings like an atom. Slots are fixed (ring = i%3, place on ring = i/3),
// so losing HP removes the last orbiter without the others jumping. Objects on the far side of
// a ring are drawn behind the sprite ('back' layer), the near side in front ('front' layer).
const WARD_ORBIT_MAX = 9,
  WARD_ORBIT_TILTS = [0, -1.05, 1.05];

const WARD_ORBIT_SPEED = {
  air: 1 / 600,
  water: 1 / 1400,
  earth: 1 / 1500,
  ice: 1 / 1150,
  dark: 1 / 1300,
  fire: 1 / 1000,
  lightning: 1 / 330,
  arcane: 1 / 1250
};

const DARK_ORBIT_RUNES = ['☽', '⊗', '∇', 'Ω'];

// Cheap deterministic noise (keeps the replay RNG untouched)
function orbNoise(n) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

// Layered wards: each layer beneath the outer one orbits closer in (share of the outer ward's size)
const WARD_INNER_SCALE = [0.72, 0.52];

// Each layer beneath is a thin, slowly turning dashed ring in its element's colour, drawn in front of
// the sprite (a filled bubble that small would hide behind the wizard) in the same upright oval
function drawInnerWardRings(x, y, sz, layers, fade, t) {
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  layers.forEach((l, i) => {
    const ic = hexToRgb(l.wardCol),
      gv = 0.45 + 0.2 * Math.sin(t / 340 + i * 1.7);
    bx.globalAlpha = fade * gv;
    bx.beginPath();
    bx.arc(x, y - sz * 0.5, sz * 0.75 * (WARD_INNER_SCALE[i] || 0.4), 0, Math.PI * 2);
    bx.shadowColor = `rgb(${ic})`;
    bx.shadowBlur = 8;
    bx.strokeStyle = `rgb(${ic})`;
    bx.lineWidth = 1.6;
    bx.setLineDash([8, 6]);
    bx.lineDashOffset = -(t / 40) % 14;
    bx.stroke();
  });
  bx.restore();
}

function wardOrbitCount(hp) {
  return hp > 0 ? Math.min(WARD_ORBIT_MAX, Math.ceil(hp / 10)) : 0;
}

// Point on ring `ring` at angle th around (cx,cy). z>0 = near side.
function orbitPt(cx, cy, sz, ring, th) {
  const A = sz * 0.8,
    B = A * 0.3,
    px = Math.cos(th) * A,
    py = Math.sin(th) * B,
    tl = WARD_ORBIT_TILTS[ring];
  const c = Math.cos(tl),
    s = Math.sin(tl);
  return { x: cx + (px * c - py * s) * 0.85, y: cy + (px * s + py * c) * 1.05, z: Math.sin(th) };
}

function drawWardOrbiters(x, cy, sz, state, layer, fade, t) {
  const elem = state && state.wardElem,
    n = wardOrbitCount(state && state.wardHp);
  if (!elem || !n || fade <= 0) return;
  const speed = WARD_ORBIT_SPEED[elem] || 1 / 1300,
    front = layer === 'front';
  bx.save();
  // Lightning: the faint "wires" the sparks run along, split into near and far halves
  if (elem === 'lightning') {
    bx.lineWidth = 1;
    bx.strokeStyle = `rgba(255,238,68,${0.16 * fade})`;
    for (let ring = 0; ring < Math.min(3, n); ring++) {
      bx.beginPath();
      const th0 = front ? 0 : Math.PI;
      for (let k = 0; k <= 24; k++) {
        const p = orbitPt(x, cy, sz, ring, th0 + (k / 24) * Math.PI);
        k ? bx.lineTo(p.x, p.y) : bx.moveTo(p.x, p.y);
      }
      bx.stroke();
    }
  }
  for (let i = 0; i < n; i++) {
    const ring = i % 3,
      slot = Math.floor(i / 3);
    const dir = ring === 1 ? -1 : 1;
    const th = dir * t * speed * (1 + ring * 0.12) + (slot * Math.PI * 2) / 3 + ring * 0.9;
    const p = orbitPt(x, cy, sz, ring, th);
    if (p.z >= 0 !== front) continue;
    const depth = 1 + 0.2 * p.z,
      a = fade * (0.6 + (0.4 * (p.z + 1)) / 2);
    // Direction of travel, for shapes that point or trail
    const q = orbitPt(x, cy, sz, ring, th + dir * 0.05),
      ang = Math.atan2(q.y - p.y, q.x - p.x);
    bx.globalAlpha = a;
    if (elem === 'earth') {
      // Boulder: lumpy rock tumbling as it goes
      const r = sz * 0.09 * depth;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(spinAngle(t, 700) * dir + i * 1.7);
      const g = bx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
      g.addColorStop(0, '#c8a878');
      g.addColorStop(0.6, '#8b6b45');
      g.addColorStop(1, '#4a3820');
      bx.fillStyle = g;
      bx.shadowColor = 'rgba(0,0,0,.5)';
      bx.shadowBlur = 4;
      bx.beginPath();
      for (let j = 0; j < 7; j++) {
        const va = (j / 7) * Math.PI * 2,
          vr = r * (0.72 + 0.32 * orbNoise(i * 7 + j));
        j ? bx.lineTo(Math.cos(va) * vr, Math.sin(va) * vr) : bx.moveTo(Math.cos(va) * vr, Math.sin(va) * vr);
      }
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.strokeStyle = 'rgba(60,40,20,.6)';
      bx.lineWidth = 1;
      bx.beginPath();
      bx.moveTo(-r * 0.3, -r * 0.1);
      bx.lineTo(r * 0.1, r * 0.2);
      bx.lineTo(r * 0.35, r * 0.05);
      bx.stroke();
      bx.restore();
    } else if (elem === 'ice') {
      // Ice shard: a long crystal pointing the way it flies, glinting
      const L = sz * 0.14 * depth,
        W = sz * 0.04 * depth,
        glint = 0.5 + 0.5 * Math.sin(t / 180 + i * 2.3);
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(ang);
      bx.shadowColor = '#aaeeff';
      bx.shadowBlur = 8;
      bx.fillStyle = 'rgba(170,230,255,.85)';
      bx.beginPath();
      bx.moveTo(L, 0);
      bx.lineTo(L * 0.1, -W);
      bx.lineTo(-L * 0.7, 0);
      bx.lineTo(L * 0.1, W);
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * glint})`;
      bx.lineWidth = 1;
      bx.beginPath();
      bx.moveTo(L, 0);
      bx.lineTo(-L * 0.7, 0);
      bx.stroke();
      bx.restore();
    } else if (elem === 'dark') {
      // Glowing runes from the Dark set, pulsing as they circle
      const pulse = 0.65 + 0.35 * Math.sin(t / 260 + i * 1.9);
      bx.globalAlpha = a * pulse;
      bx.font = `bold ${Math.round(sz * 0.16 * depth)}px serif`;
      bx.textAlign = 'center';
      bx.textBaseline = 'middle';
      bx.shadowColor = '#bb55ff';
      bx.shadowBlur = 12;
      bx.fillStyle = '#e6c8ff';
      bx.fillText(DARK_ORBIT_RUNES[i % 4], p.x, p.y);
      bx.shadowBlur = 0;
    } else if (elem === 'fire') {
      // Flame: a flickering teardrop whose tip streams back along the orbit and up
      const fl = 1 + 0.25 * Math.sin(t / 55 + i * 3.1) + 0.15 * Math.sin(t / 31 + i),
        r = sz * 0.055 * depth;
      const back = ang + Math.PI,
        tipA = Math.atan2(Math.sin(back) * 0.6 - 0.8, Math.cos(back) * 0.6);
      // Embers left in its wake
      for (let k = 1; k <= 3; k++) {
        const e = orbitPt(x, cy, sz, ring, th - dir * k * 0.09);
        bx.globalAlpha = a * (0.5 - k * 0.13);
        bx.fillStyle = k % 2 ? '#ffaa33' : '#ff5500';
        bx.beginPath();
        bx.arc(e.x + Math.sin(t / 90 + k + i) * 1.5, e.y - k * 1.5, r * (0.45 - k * 0.09), 0, Math.PI * 2);
        bx.fill();
      }
      bx.globalAlpha = a;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(tipA + Math.PI / 2);
      const h = r * 2.6 * fl,
        wob = Math.sin(t / 70 + i * 2) * r * 0.25;
      bx.shadowColor = '#ff4400';
      bx.shadowBlur = 10;
      bx.fillStyle = '#ff5a10';
      bx.beginPath();
      bx.moveTo(0, -h);
      bx.quadraticCurveTo(r * 1.1 + wob, -h * 0.3, r, 0);
      bx.arc(0, 0, r, 0, Math.PI);
      bx.quadraticCurveTo(-r * 1.1 + wob, -h * 0.3, 0, -h);
      bx.fill();
      bx.shadowBlur = 0;
      bx.fillStyle = '#ffd040';
      bx.beginPath();
      bx.moveTo(0, -h * 0.55);
      bx.quadraticCurveTo(r * 0.55, -h * 0.15, r * 0.5, 0);
      bx.arc(0, 0, r * 0.5, 0, Math.PI);
      bx.quadraticCurveTo(-r * 0.55, -h * 0.15, 0, -h * 0.55);
      bx.fill();
      bx.restore();
    } else if (elem === 'lightning') {
      // Spark zipping along its wire: bright head, fading trail, a crackle of tiny forks
      for (let k = 8; k >= 1; k--) {
        const e = orbitPt(x, cy, sz, ring, th - dir * k * 0.05);
        bx.globalAlpha = a * (1 - k / 9) * 0.8;
        bx.fillStyle = '#ffee44';
        bx.beginPath();
        bx.arc(e.x, e.y, sz * 0.022 * (1 - k / 10) * depth, 0, Math.PI * 2);
        bx.fill();
      }
      bx.globalAlpha = a;
      bx.shadowColor = '#ffee44';
      bx.shadowBlur = 14;
      bx.fillStyle = '#ffffff';
      bx.beginPath();
      bx.arc(p.x, p.y, sz * 0.032 * depth, 0, Math.PI * 2);
      bx.fill();
      const tick = Math.floor(t / 45);
      bx.strokeStyle = '#fff6aa';
      bx.lineWidth = 1.2;
      for (let f = 0; f < 2; f++) {
        const seed = tick * 31 + i * 7 + f * 13,
          fa = orbNoise(seed) * Math.PI * 2,
          fr = sz * (0.05 + 0.05 * orbNoise(seed + 1));
        bx.beginPath();
        bx.moveTo(p.x, p.y);
        bx.lineTo(p.x + Math.cos(fa + 0.5) * fr * 0.5, p.y + Math.sin(fa + 0.5) * fr * 0.5);
        bx.lineTo(p.x + Math.cos(fa) * fr, p.y + Math.sin(fa) * fr);
        bx.stroke();
      }
      bx.shadowBlur = 0;
    } else if (elem === 'air') {
      // A wisp of wind: a short pale arc trailing along its path
      const r = sz * 0.07 * depth;
      bx.strokeStyle = 'rgba(220,255,248,.85)';
      bx.lineWidth = 1.6 * depth;
      bx.lineCap = 'round';
      bx.beginPath();
      bx.arc(p.x, p.y, r, ang - dir * 0.4, ang + dir * 1.9, dir < 0);
      bx.stroke();
      bx.fillStyle = 'rgba(200,244,236,.6)';
      bx.beginPath();
      bx.arc(p.x, p.y, 1.3 * depth, 0, 6.28);
      bx.fill();
    } else if (elem === 'water') {
      // A droplet, pointed the way it travels
      const r = sz * 0.045 * depth;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(ang + Math.PI / 2);
      const g = bx.createRadialGradient(-r * 0.3, r * 0.2, r * 0.1, 0, r * 0.3, r * 1.3);
      g.addColorStop(0, '#e0f0ff');
      g.addColorStop(0.5, '#5aa8ff');
      g.addColorStop(1, '#1d5fb8');
      bx.fillStyle = g;
      bx.beginPath();
      bx.moveTo(0, -r * 1.5);
      bx.quadraticCurveTo(r * 1.1, r * 0.2, 0, r * 1.05);
      bx.quadraticCurveTo(-r * 1.1, r * 0.2, 0, -r * 1.5);
      bx.fill();
      bx.restore();
    } else if (elem === 'arcane') {
      // Glowing blue sphere, pulsing
      const pulse = 0.8 + 0.3 * Math.sin(t / 240 + i * 1.6),
        r = sz * 0.05 * depth * pulse;
      const g = bx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4);
      g.addColorStop(0, 'rgba(220,240,255,1)');
      g.addColorStop(0.3, 'rgba(90,160,255,.9)');
      g.addColorStop(0.6, 'rgba(50,100,255,.35)');
      g.addColorStop(1, 'rgba(40,80,255,0)');
      bx.fillStyle = g;
      bx.beginPath();
      bx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
      bx.fill();
    }
  }
  bx.restore();
}

// Draws the seal: a slowly turning ring of gold Arcana glyphs around a ward (scale: that layer's size)
const SEAL_GLYPHS = ['⊕', 'θ', 'Φ', '∞', 'Ω', '✸'];

function drawWardSeal(x, y, sz, scale, fade, t) {
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  const R = sz * 0.75 * scale,
    cy = y - sz * 0.5,
    a0 = spinAngle(t, 24000),
    pulse = 0.7 + 0.3 * Math.sin(t / 500);
  bx.globalAlpha = fade * 0.55 * pulse;
  bx.strokeStyle = '#ffd75a';
  bx.lineWidth = 1.2;
  bx.shadowColor = '#ffcc44';
  bx.shadowBlur = 8;
  bx.beginPath();
  bx.arc(x, cy, R, 0, Math.PI * 2);
  bx.stroke();
  bx.globalAlpha = fade * pulse;
  bx.fillStyle = '#ffe9a8';
  bx.font = `bold ${Math.round(sz * 0.11 * Math.max(0.7, scale))}px serif`;
  bx.textAlign = 'center';
  bx.textBaseline = 'middle';
  SEAL_GLYPHS.forEach((g, i) => {
    const a = a0 + (i / SEAL_GLYPHS.length) * Math.PI * 2;
    bx.fillText(g, x + Math.cos(a) * R, cy + Math.sin(a) * R);
  });
  bx.restore();
}

// A ward's bubble (gold while Counter is up)
function drawWardBubble({ state, x, y, sz, t, fShield }) {
  const boosted = state && state.counter,
    wc = hexToRgb((state && state.wardCol) || '#4af0ff');
  const gv = 0.08 + 0.05 * Math.sin(t / 300);
  bx.globalAlpha = fShield;
  bx.beginPath();
  bx.arc(x, y - sz * 0.5, sz * (0.6 + 0.15 * fShield), 0, Math.PI * 2);
  if (boosted) {
    // Gold-cyan blend fill with higher opacity when counter is active
    bx.fillStyle = `rgba(180,240,120,${gv * 2.5})`;
    bx.fill();
    bx.shadowColor = '#ffd700';
    bx.shadowBlur = 18;
    bx.strokeStyle = `rgba(255,215,0,${0.55 + 0.35 * Math.sin(t / 200)})`;
    bx.lineWidth = 3;
    bx.stroke();
    bx.shadowBlur = 0;
    // Second inner ring for depth
    bx.beginPath();
    bx.arc(x, y - sz * 0.5, sz * 0.6, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(${wc},${gv * 4})`;
    bx.lineWidth = 1.5;
    bx.stroke();
  } else {
    bx.fillStyle = `rgba(${wc},${gv * 1.3})`;
    bx.fill();
    bx.shadowColor = `rgb(${wc})`;
    bx.shadowBlur = 10;
    bx.strokeStyle = `rgba(${wc},${gv * 6})`;
    bx.lineWidth = 1.8;
    bx.stroke();
    bx.shadowBlur = 0;
  }
  bx.globalAlpha = 1;
}

// A turning wheel of gold spokes: a ward of the old kind, with a round timer
function drawWardSpokes({ x, y, sz, t, fWard }) {
  const gv = 0.06 + 0.04 * Math.sin(t / 280);
  bx.save();
  bx.translate(x, y - sz * 0.5);
  bx.rotate(spinAngle(t, 1200));
  bx.globalAlpha = fWard;
  bx.scale(0.8 + 0.2 * fWard, 0.8 + 0.2 * fWard);
  bx.strokeStyle = `rgba(255,204,68,${gv * 6})`;
  bx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    bx.beginPath();
    bx.moveTo(Math.cos(a) * sz * 0.5, Math.sin(a) * sz * 0.5);
    bx.lineTo(Math.cos(a) * sz * 0.75, Math.sin(a) * sz * 0.75);
    bx.stroke();
  }
  bx.beginPath();
  bx.arc(0, 0, sz * 0.75, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(255,204,68,${gv * 4})`;
  bx.stroke();
  bx.restore();
}

// What orbits each layer of the ward: the far side goes behind the sprite, the near side in front of it
function drawWardsBehind({ state, x, y, sz, t, fShield }) {
  drawWardOrbiters(x, y - sz * 0.62, sz, state, 'back', fShield, t);
  if (state && state.wardInner)
    state.wardInner.forEach((l, i) =>
      drawWardOrbiters(
        x,
        y - sz * 0.62,
        sz * (WARD_INNER_SCALE[i] || 0.4),
        l,
        'back',
        fShield,
        t + 7000 * (i + 1)
      )
    );
}
function drawWardsInFront({ state, x, y, sz, t, fShield }) {
  if (state && state.wardInner) {
    drawInnerWardRings(x, y, sz, state.wardInner, fShield, t);
    state.wardInner.forEach((l, i) => {
      if (l.sealed) drawWardSeal(x, y, sz, WARD_INNER_SCALE[i] || 0.4, fShield, t + 5000 * (i + 1));
    });
    state.wardInner.forEach((l, i) =>
      drawWardOrbiters(
        x,
        y - sz * 0.62,
        sz * (WARD_INNER_SCALE[i] || 0.4),
        l,
        'front',
        fShield,
        t + 7000 * (i + 1)
      )
    );
  }
  drawWardOrbiters(x, y - sz * 0.62, sz, state, 'front', fShield, t);
  if (state && state.wardSealed) drawWardSeal(x, y, sz, 1.06, fShield, t);
}
