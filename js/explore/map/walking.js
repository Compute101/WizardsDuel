// Where you can walk: water, footprints, finding a way round walls, and ways out.
'use strict';

// something that stops a line of sight: a house, a wall, a big prop (water and the map's edge don't)
function solid(x, y) {
  const b = { x: x - 3, y: y - 3, w: 6, h: 6 };
  for (const c of boxes) if (!c.low && overlap(b, c)) return true;
  for (const c of MAP.blocks || []) if (overlap(b, c)) return true;
  return false;
}
// water you can't stand in: rivers less whatever a bridge spans, and ponds less their grassy rim
function wet(px, py) {
  const t = tileAt(px, py);
  if (t === 'O' || t === 't') {
    const tx = Math.floor(px / T),
      ty = Math.floor(py / T),
      fx = px - tx * T,
      fy = py - ty * T,
      R = T * POOL_RIM;
    const dry = (xx, yy) => (groundKind[yy] || [])[xx] !== t;
    return !(
      (dry(tx - 1, ty) && fx < R) ||
      (dry(tx + 1, ty) && fx > T - R) ||
      (dry(tx, ty - 1) && fy < R) ||
      (dry(tx, ty + 1) && fy > T - R)
    );
  }
  if (t === 'q') return true; // the Undercroft's channel: no bridge crosses it
  if (t !== 'W' && t !== 'X') return false; // X: a hole onto the Wound (inner districts), crossed by rope bridges
  for (const b of bridges) for (const w of b.fb) if (inside(px, py, w)) return false;
  for (const w of MAP.walk || []) if (inside(px, py, w)) return false;
  return true;
}

// ═══ LOOP ══════════════════════════════════════════════════════════
// a room with foes still in it can't be left: they're between you and the door (no slipping in
// and out to dodge a fight; losing still throws you out, through takeExit directly)
function roomLocked() {
  return !!(MAP && MAP.interior && actors.length);
}
let lockToastT = 0;
function blocked(x, y) {
  const b = { x: x - 12, y: y - 9, w: 24, h: 9 };
  if (roomLocked())
    for (const e of MAP.exits || [])
      if (overlap(b, { x: e.x, y: e.y - 14, w: e.w, h: e.h + 14 })) return true;
  if (b.x < T * 0.3 || b.y < T * 0.5 || b.x + b.w > WORLD_W - T * 0.3 || b.y + b.h > WORLD_H - 4) return true;
  for (const c of boxes) if (overlap(b, c)) return true;
  for (const c of MAP.blocks || []) if (overlap(b, c)) return true;
  if (wet(b.x, b.y) || wet(b.x + b.w, b.y) || wet(b.x, b.y + b.h) || wet(b.x + b.w, b.y + b.h)) return true;
  return false;
}
// Indoors, interior walls split the rooms: anything walking somewhere (you by tap, a charging Echo)
// finds its way round them on a coarse grid (NAV px cells, worked out once per room), then heads for
// the farthest point along the way it can walk straight to.
const NAV = 24;
let navGrid = null;
function navOpen() {
  if (navGrid) return navGrid;
  const nc = Math.ceil(WORLD_W / NAV),
    nr = Math.ceil(WORLD_H / NAV),
    g = new Uint8Array(nc * nr);
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < nc; i++) g[j * nc + i] = blocked(i * NAV + NAV / 2, j * NAV + NAV / 2) ? 0 : 1;
  return (navGrid = { nc, nr, g });
}
function clearLine(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
  for (let k = 1; k <= n; k++) if (blocked(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n)) return false;
  return true;
}
function navPath(x0, y0, x1, y1) {
  const { nc, nr, g } = navOpen(),
    cl = (v, m) => Math.max(0, Math.min(m - 1, v));
  const s = cl(Math.floor(y0 / NAV), nr) * nc + cl(Math.floor(x0 / NAV), nc),
    e = cl(Math.floor(y1 / NAV), nr) * nc + cl(Math.floor(x1 / NAV), nc);
  const prev = new Int32Array(nc * nr).fill(-1),
    q = [s];
  prev[s] = s;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if (c === e) break;
    const cx = c % nc;
    for (const n of [c - nc, c + nc, cx > 0 ? c - 1 : -1, cx < nc - 1 ? c + 1 : -1])
      if (n >= 0 && n < nc * nr && prev[n] < 0 && (g[n] || n === e)) {
        prev[n] = c;
        q.push(n);
      }
  }
  if (prev[e] < 0) return null;
  const out = [{ x: x1, y: y1 }];
  for (let c = prev[e]; c !== s; c = prev[c])
    out.unshift({ x: (c % nc) * NAV + NAV / 2, y: Math.floor(c / nc) * NAV + NAV / 2 });
  return out;
}
function routeStep(m, tx, ty) {
  // m = a mover with x, y; where it should head next to reach (tx, ty)
  if (!MAP.interior || clearLine(m.x, m.y, tx, ty)) {
    m.path = null;
    return { x: tx, y: ty };
  }
  const now = performance.now();
  if (!m.path || now - (m.pathT || 0) > 300) {
    m.path = navPath(m.x, m.y, tx, ty);
    m.pathT = now;
  }
  if (!m.path) return { x: tx, y: ty };
  while (m.path.length > 1 && Math.hypot(m.path[0].x - m.x, m.path[0].y - m.y) < 8) m.path.shift();
  for (let k = Math.min(m.path.length - 1, 10); k > 0; k--)
    if (clearLine(m.x, m.y, m.path[k].x, m.path[k].y)) return m.path[k];
  return m.path[0];
}
// an exit reaches a little past the map's edge, where you can't walk, so test generously
function exitAt(x, y) {
  for (const e of MAP.exits || []) if (overlap({ x: x - 14, y: y - 10, w: 28, h: 10 }, e)) return e;
  return null;
}
