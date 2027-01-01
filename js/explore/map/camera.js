// The camera: zoom, and closing in while you talk.
'use strict';

// ── close-up zoom: on top of the fitted view (baseZoom, the most usable, and the default), so people
// can be seen more clearly. 🔍 / Z steps through zoomSteps(), the mouse wheel and a pinch zoom freely
// between 1 and zoomMax(); it eases there (zoomMul → zoomGoal). Remembered on this device.
// The limit is set by how big a person is drawn, not a fixed multiple of the fitted view: the user wanted
// to get right up close to the sprites (×2.4 left a person about a seventh of a phone's height). At the
// limit a person stands CLOSE_MAX of the screen's height.
const CLOSE_MAX = 0.6;
const zoomMax = () => Math.max(2.4, (Math.max(1, vh) * CLOSE_MAX) / WIZ_H / (baseZoom || 1));
function zoomSteps() {
  // ×1, ×1.5, ×2.1, then ×1.7 a step up to the limit
  const out = [1, 1.5, 2.1],
    max = zoomMax();
  for (let z = 2.1 * 1.7; z < max - 0.3; z *= 1.7) out.push(z);
  out.push(max);
  return out;
}
let zoomMul = 1,
  zoomGoal = 1,
  zoomT = 0;
try {
  zoomGoal = zoomMul = Math.max(1, Math.min(12, +localStorage.getItem('wd-explore-zoom') || 1));
} catch (e) {}
function setZoom(z, now) {
  zoomGoal = Math.max(1, Math.min(zoomMax(), z));
  if (now) zoomMul = zoomGoal;
  try {
    localStorage.setItem('wd-explore-zoom', zoomGoal.toFixed(2));
  } catch (e) {}
  renderZoom();
}
function stepZoom() {
  setZoom(zoomSteps().find(z => z > zoomGoal + 0.05) || 1);
}
function renderZoom() {
  if (el && el.zoom) {
    el.zoom.textContent = zoomGoal > 1.05 ? '🔍 ×' + Math.round(zoomGoal * 10) / 10 : '🔍';
    el.zoom.classList.toggle('on', zoomGoal > 1.05);
  }
}
// ── a close-up while you talk: the camera eases in on you and whoever you're talking to (talkFocus, set
// by inspect() / meetBand), framed above the dialog box, and back out when the box closes. It never
// changes your own zoom setting. It closes in until the two of you stand about TALK_PERSON of the screen's
// height (the user wanted to see who they're talking to close up), as far as both still fit across the
// screen and above the box; never further out than TALK_ZOOM × the fitted view (at least TALK_ABS drawn size).
const TALK_ZOOM = 2,
  TALK_ABS = 1.7,
  TALK_PERSON = 0.34;
function talkGoal() {
  const f = talkFocus,
    dx = Math.abs(f.x - wiz.x),
    dy = Math.abs(f.y - wiz.y),
    ph = WIZ_H * (MAP.people || 1);
  const fit = Math.min(
    (vh * TALK_PERSON) / ph, // a person this share of the screen's height
    (vw * 0.86) / (dx + ph * 0.9), // both across the screen
    (vh * 0.5) / (dy + ph * 1.1) // both above the box
  );
  const old = baseZoom * Math.min(3, Math.max(TALK_ZOOM, TALK_ABS / baseZoom));
  return Math.max(old, fit) / baseZoom;
}
let talkFocus = null,
  talkLast = null,
  talkBlend = 0;
function updateCam() {
  const t = performance.now(),
    dt = Math.min(0.1, (t - (zoomT || t)) / 1000);
  zoomT = t;
  if (talkFocus && el.say.hidden) talkFocus = null;
  if (talkFocus && talkFocus.who && talkFocus.who.gone) talkFocus = null;
  talkBlend += ((talkFocus ? 1 : 0) - talkBlend) * Math.min(1, dt * 6);
  if (talkBlend < 0.002) talkBlend = 0;
  const sc = scene && scene.cam ? scene.cam(vw, vh, baseZoom) : null;
  if (sc) sceneLast = sc;
  sceneBlend += ((sc ? 1 : 0) - sceneBlend) * Math.min(1, dt * 2.5);
  if (sceneBlend < 0.002) {
    sceneBlend = 0;
    if (!sc) sceneLast = null;
  }
  if (sceneBlend > 0.998 && sc) sceneBlend = 1;
  const goal = sc ? sc.zoom / baseZoom : talkFocus ? talkGoal() : Math.min(zoomGoal, zoomMax());
  zoomMul += (goal - zoomMul) * Math.min(1, dt * 6);
  if (Math.abs(goal - zoomMul) < 0.002) zoomMul = goal;
  zoom = baseZoom * zoomMul;
  const cw = vw / zoom,
    ch = vh / zoom;
  if (talkFocus) talkLast = talkFocus; // keep easing away from them after the box closes
  const b = talkLast ? talkBlend : 0,
    mx = talkLast ? (wiz.x + talkLast.x) / 2 : wiz.x,
    my = talkLast ? (wiz.y + talkLast.y) / 2 : wiz.y;
  if (!b) talkLast = null;
  const fx = wiz.x + (mx - wiz.x) * b,
    fy = wiz.y + (my - wiz.y) * b;
  let cx = fx - cw / 2,
    cy = fy - WIZ_H / 2 - ch * (0.5 - 0.14 * b); // the pair sits above the box
  if (sceneBlend) {
    const s = sceneLast;
    cx += (s.x - cw / 2 - cx) * sceneBlend;
    cy += (s.y - ch / 2 - cy) * sceneBlend;
  } // a scene frames itself
  if (scene) {
    if (!sceneDrag && !(scene.holdPan && scene.holdPan()) && t - scenePan.t > 3000) {
      const k = Math.min(1, dt * 2);
      scenePan.x -= scenePan.x * k;
      scenePan.y -= scenePan.y * k;
    }
    scenePan.x = Math.max(-cw - cx, Math.min(WORLD_W - cx, scenePan.x));
    scenePan.y = Math.max(-ch - cy, Math.min(WORLD_H - cy, scenePan.y));
    cx += scenePan.x;
    cy += scenePan.y;
  }
  cam.x = Math.max(0, Math.min(WORLD_W - cw, cx));
  cam.y = Math.max(0, Math.min(WORLD_H - ch, cy));
  if (cw > WORLD_W) cam.x = (WORLD_W - cw) / 2;
  if (ch > WORLD_H) cam.y = (WORLD_H - ch) / 2;
  if (scene && scene.shake) {
    const q = scene.shake();
    if (q) {
      cam.x += (Math.random() - 0.5) * q;
      cam.y += (Math.random() - 0.5) * q;
    }
  }
}
