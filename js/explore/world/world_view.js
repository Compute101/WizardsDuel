// Panning, zooming and tapping the world map.
'use strict';

function worldXY(e) {
  const b = el.worldCv.getBoundingClientRect(),
    f = worldFit();
  return { x: (e.clientX - b.left - f.ox) / f.s, y: (e.clientY - b.top - f.oy) / f.s };
}
// The parchment (world.w × world.h) is drawn at the scale WORLD_VIEW of it would fit the screen, so it's
// bigger than the screen: drag it (or wheel it) about. worldView is the world point at the screen's centre.
let worldView = null,
  worldDrag = null,
  worldZoom = 1; // × the usual fit: pinch, wheel or the + / − buttons; reset each time the map opens
const WORLD_ZOOM_MAX = 2.5,
  worldPtrs = new Map(); // fingers down on the map, for the pinch
const worldDims = () => [world.w || 1000, world.h || 700];
const WORLD_VIEW = [800, 560]; // how much of the parchment fills the screen (the rest scrolls)
function worldFit() {
  const w = el.worldCv.clientWidth,
    h = el.worldCv.clientHeight,
    [WW, WH] = worldDims();
  const base = Math.max(Math.min(w / WORLD_VIEW[0], h / WORLD_VIEW[1]), Math.min(w / WW, h / WH)),
    sMin = Math.min(w / WW, h / WH),
    s = Math.max(sMin, Math.min(base * WORLD_ZOOM_MAX, base * worldZoom));
  if (!worldView) worldView = { cx: WW / 2, cy: WH / 2 };
  const axis = (len, full, c) => {
    const m = full * s;
    return m <= len ? (len - m) / 2 : Math.min(0, Math.max(len - m, len / 2 - c * s));
  };
  return { s, ox: axis(w, WW, worldView.cx), oy: axis(h, WH, worldView.cy), w, h };
}
function worldPan(dx, dy) {
  // by screen px; kept to where there's map
  const f = worldFit(),
    [WW, WH] = worldDims();
  worldView.cx = Math.max(f.w / 2 / f.s, Math.min(WW - f.w / 2 / f.s, worldView.cx - dx / f.s));
  worldView.cy = Math.max(f.h / 2 / f.s, Math.min(WH - f.h / 2 / f.s, worldView.cy - dy / f.s));
}
// zoom by `k` about a point on screen (client px), keeping the parchment under it still
function worldZoomAt(k, cx, cy) {
  const f0 = worldFit(),
    b = el.worldCv.getBoundingClientRect(),
    sx = cx == null ? f0.w / 2 : cx - b.left,
    sy = cy == null ? f0.h / 2 : cy - b.top,
    px = (sx - f0.ox) / f0.s,
    py = (sy - f0.oy) / f0.s;
  const base = f0.s / worldZoom,
    [WW, WH] = worldDims(),
    sMin = Math.min(f0.w / WW, f0.h / WH);
  worldZoom = Math.max(sMin / base, Math.min(WORLD_ZOOM_MAX, worldZoom * k));
  const s = Math.max(sMin, Math.min(base * WORLD_ZOOM_MAX, base * worldZoom));
  worldView.cx = px - (sx - f0.w / 2) / s;
  worldView.cy = py - (sy - f0.h / 2) / s;
  worldPan(0, 0);
}
function worldDown(e) {
  worldPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try {
    el.worldCv.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (worldPtrs.size === 1) worldDrag = { x: e.clientX, y: e.clientY, moved: false };
  else {
    // a second finger: a pinch, never a tap
    const [p, q] = [...worldPtrs.values()];
    worldDrag = {
      pinch: Math.hypot(q.x - p.x, q.y - p.y) || 1,
      x: (p.x + q.x) / 2,
      y: (p.y + q.y) / 2,
      moved: true
    };
  }
}
function worldMove(e) {
  if (!worldPtrs.has(e.pointerId)) return;
  worldPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!worldDrag) return;
  if (worldPtrs.size >= 2 && worldDrag.pinch) {
    const [p, q] = [...worldPtrs.values()],
      d = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      mx = (p.x + q.x) / 2,
      my = (p.y + q.y) / 2;
    worldPan(mx - worldDrag.x, my - worldDrag.y);
    worldZoomAt(d / worldDrag.pinch, mx, my);
    worldDrag.pinch = d;
    worldDrag.x = mx;
    worldDrag.y = my;
    return;
  }
  const dx = e.clientX - worldDrag.x,
    dy = e.clientY - worldDrag.y;
  if (!worldDrag.moved && Math.hypot(dx, dy) < 8) return;
  worldDrag.moved = true;
  worldPan(dx, dy);
  worldDrag.x = e.clientX;
  worldDrag.y = e.clientY;
}
function worldUp(e) {
  if (!worldPtrs.has(e.pointerId)) return;
  worldPtrs.delete(e.pointerId);
  const d = worldDrag;
  if (worldPtrs.size === 1) {
    // one finger left after a pinch: carry on dragging from it, no tap
    const [p] = [...worldPtrs.values()];
    worldDrag = { x: p.x, y: p.y, moved: true };
    return;
  }
  if (worldPtrs.size) return;
  worldDrag = null;
  if (d && !d.moved && !d.pinch) worldClick(e);
}
function worldCancel(e) {
  worldPtrs.delete(e.pointerId);
  if (!worldPtrs.size) worldDrag = null;
}
function worldClick(e) {
  const p = worldXY(e),
    f = worldFit();
  let best = null,
    bd = Math.max(40, 30 / f.s); // at least a fingertip on screen
  for (const l of world.locations) {
    if (!visible(l)) continue;
    let d = Math.hypot(l.x - p.x, l.y - p.y);
    // its name counts too (laid out as in drawWorld)
    const sz = l.kind === 'city' ? 22 : l.kind === 'inn' ? 15 : l.kind === 'port' ? 23 : 20,
      ly = l.y + (l.labelDy != null ? l.labelDy : l.kind === 'city' ? 60 : 30),
      lx = l.x + (l.labelDx || 0),
      hw = (l.name.length * sz * 0.5) / 2 + 6;
    if (Math.abs(p.x - lx) <= hw && p.y >= ly - sz - 6 && p.y <= ly + 8) d = Math.min(d, 10);
    if (d < bd) {
      bd = d;
      best = l;
    }
  }
  if (best) {
    worldSel = best;
    showWorldPanel();
    return;
  }
  const M = WorldInk.moonAt(world, p.x, p.y);
  if (M && darkness() > 0.5) toast(M.tap || 'Moon-letters: Arcana glyphs that show only by moonlight.');
}
