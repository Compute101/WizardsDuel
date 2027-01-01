// Walking with the keys, a tap or a held finger, and fitting the screen.
'use strict';

let dragging = false;
function setTarget(e) {
  if (busy) return;
  const b = el.cv.getBoundingClientRect();
  target = { x: cam.x + (e.clientX - b.left) / zoom, y: cam.y + (e.clientY - b.top) / zoom };
  stuckT = 0;
}
function onKey(e) {
  if (!running) return;
  const k = e.key.toLowerCase();
  if (creating) return;
  if (scene) {
    if (k === 'e' || k === ' ' || k === 'enter') {
      if (el.say.hidden && scene.tap) scene.tap();
      else return;
      e.preventDefault();
    } else if (k === 'escape') {
      if (scene.skip) scene.skip();
      e.preventDefault();
    }
    return;
  }
  if (Wood && Wood.mapOpen()) {
    if (k === 'escape' || k === 'm') Wood.closeMap();
    e.preventDefault();
    return;
  }
  if (chart) {
    if (k === 'escape' || k === 'e') {
      closeChart();
      e.preventDefault();
    } else if (k === '+' || k === '=') {
      chart.setZ(chart.z * 1.5);
    } else if (k === '-') {
      chart.setZ(chart.z / 1.5);
    }
    return;
  }
  if (bagOpen) {
    if (k === 'escape' || k === 'i') {
      closeBag();
      e.preventDefault();
    }
    return;
  }
  if (worldOpen) {
    if (k === 'escape') {
      closeWorld();
      e.preventDefault();
    } else if (k === 'enter' && !el.wpGo.disabled) {
      worldGo(false);
      e.preventDefault();
    }
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
    keys.add(k);
    target = null;
    hideSay();
    e.preventDefault();
  } else if (k === 'e' || k === ' ' || k === 'enter') {
    if (!el.say.hidden) sayNext();
    else if (near) inspect();
    else if (nearDoor) enterDoor(nearDoor);
    e.preventDefault();
  } else if (k === 'q') {
    if (!el.say.hidden) hideSay();
    else lookAtDoor();
    e.preventDefault();
  } else if (k === 'm') {
    if (!busy && MAP) openMapView();
  } else if (k === 'z') {
    stepZoom();
  } else if (k === 'i') {
    if (!busy && MAP) openBag();
  } else if (k === 'escape') {
    if (!el.say.hidden) hideSay();
    else closeExplore();
  }
}
function resize() {
  if (!running) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  vw = window.innerWidth;
  vh = window.innerHeight;
  for (const c of [el.cv, dark]) {
    c.width = Math.round(vw * dpr);
    c.height = Math.round(vh * dpr);
  }
  el.cv.style.width = vw + 'px';
  el.cv.style.height = vh + 'px';
  // outdoors: close enough to see the character art (was / 620, capped at 1.35, which drew the
  // wizard small; the user asked for it a little closer)
  baseZoom = Math.max(0.8, Math.min(1.75, Math.min(vw / 480, vh / 480)));
  // a room fits the screen, walls and all
  if (MAP && MAP.interior)
    baseZoom = Math.max(0.55, Math.min(1.6, Math.min(vw / (WORLD_W + 20), (vh - 70) / (WORLD_H - T * 0.6))));
  // a wide room on a narrow screen (the lecture theatre on a phone): fit its height and follow the wizard
  if (MAP && MAP.fitTall && vw < vh)
    baseZoom = Math.max(baseZoom, Math.min(1.6, (vh - 70) / (WORLD_H - T * 0.6)));
  zoom = baseZoom * zoomMul;
  if (el.mini) el.mini.style.display = MAP && MAP.interior ? 'none' : '';
  sizeMini();
}
