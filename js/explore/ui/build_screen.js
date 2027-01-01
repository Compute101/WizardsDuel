// Building Explore's screen: its bars, buttons and panels.
'use strict';

// ═══ UI ════════════════════════════════════════════════════════════
function buildDom() {
  const d = document.createElement('div');
  d.id = 'explore-screen';
  d.innerHTML = `
    <canvas id="ex-canvas"></canvas>
    <div class="ex-top">
      <button class="ex-btn" id="ex-back" type="button">← Back</button>
      <div class="ex-title" id="ex-title"></div>
      <div class="ex-wiz">
        <button class="ex-btn ex-arrow" id="ex-prev" type="button" aria-label="Previous wizard">◀</button>
        <img id="ex-face" alt=""><span class="ex-who"><span id="ex-name"></span><span class="ex-hp" id="ex-hp"><u></u><i></i><b></b></span><span class="ex-tired" id="ex-tired" hidden></span></span>
        <button class="ex-btn ex-arrow" id="ex-next" type="button" aria-label="Next wizard">▶</button>
      </div>
      <div class="ex-spill" id="ex-spill" hidden></div>
      <button class="ex-btn" id="ex-games" type="button" title="Games" hidden>🎮</button>
      <button class="ex-btn" id="ex-cards" type="button" title="My cards" hidden>🃏</button>
      <button class="ex-btn" id="ex-bagbtn" type="button" title="Satchel (I)">🎒</button>
      <button class="ex-btn" id="ex-mapbtn" type="button" title="World map">🗺</button>
      <button class="ex-btn" id="ex-zoom" type="button" title="Zoom in for a closer look (Z, mouse wheel or pinch)">🔍</button>
      <button class="ex-btn" id="ex-night" type="button" title="Time of day: auto / day / night"></button>
    </div>
    <canvas id="ex-mini" aria-hidden="true"></canvas>
    <div class="ex-hint" id="ex-hint">WASD / arrows to walk · tap or click to walk there · E to inspect or enter · Q to inspect a building at its door · Z, wheel or pinch to zoom · walk off a road to travel</div>
    <button class="ex-btn ex-act" id="ex-act" type="button" hidden>✋ Inspect</button>
    <button class="ex-btn ex-look" id="ex-look" type="button" hidden>✋ Inspect</button>
    <div class="ex-say" id="ex-say" hidden><img class="ex-say-face" alt="" hidden><div class="ex-say-name"></div><div class="ex-say-text"></div></div>
    <div class="ex-toast" id="ex-toast" hidden></div>
    <div class="ex-world" id="ex-world" hidden>
      <div class="ex-world-head"><span id="ex-world-title"></span><button class="ex-btn" id="ex-world-close" type="button">✕ Close</button></div>
      <div class="ex-world-map"><canvas id="ex-world-cv"></canvas><div class="ex-world-zoom"><button class="ex-btn" id="ex-world-zin" type="button" aria-label="Zoom in">+</button><button class="ex-btn" id="ex-world-zout" type="button" aria-label="Zoom out">−</button></div></div>
      <div class="ex-world-panel"><div class="ex-wp-name" id="ex-wp-name"></div><div class="ex-wp-text" id="ex-wp-text"></div>
        <div class="ex-wp-btns"><button class="ex-btn ex-wp-go" id="ex-wp-go" type="button">Travel</button><button class="ex-btn ex-wp-inn" id="ex-wp-inn" type="button" hidden></button><button class="ex-btn ex-wp-inn" id="ex-wp-more" type="button" hidden></button><button class="ex-btn ex-wp-inn" id="ex-wp-walk" type="button" hidden>⛏ Walk your hold</button></div></div>
    </div>
    <div class="ex-bag" id="ex-bag" hidden>
      <div class="ex-bag-box">
        <div class="ex-bag-head"><span class="ex-bag-title">Satchel</span><span class="ex-bag-who" id="ex-bag-who"></span><button class="ex-btn" id="ex-bag-close" type="button">✕</button></div>
        <div class="ex-bag-tabs" id="ex-bag-tabs"></div>
        <div class="ex-bag-body" id="ex-bag-body"></div>
      </div>
    </div>
    <div class="ex-fade" id="ex-fade"></div>
    <div class="ex-loading" id="ex-loading"><img class="exl-pic" id="exl-pic" alt="">
      <div class="exl-name" id="exl-name"></div>
      <div class="exl-foot"><div class="exl-bar"><i id="exl-fill"></i></div><div class="exl-tip" id="exl-tip"></div></div></div>`;
  document.getElementById('app').appendChild(d);
  const $ = s => d.querySelector(s);
  el = {
    root: d,
    cv: $('#ex-canvas'),
    mini: $('#ex-mini'),
    say: $('#ex-say'),
    act: $('#ex-act'),
    look: $('#ex-look'),
    hint: $('#ex-hint'),
    face: $('#ex-face'),
    name: $('#ex-name'),
    night: $('#ex-night'),
    zoom: $('#ex-zoom'),
    loading: $('#ex-loading'),
    lPic: $('#exl-pic'),
    lName: $('#exl-name'),
    lFill: $('#exl-fill'),
    lTip: $('#exl-tip'),
    title: $('#ex-title'),
    fade: $('#ex-fade'),
    toast: $('#ex-toast'),
    world: $('#ex-world'),
    worldCv: $('#ex-world-cv'),
    worldTitle: $('#ex-world-title'),
    hp: $('#ex-hp'),
    tired: $('#ex-tired'),
    spill: $('#ex-spill'),
    bag: $('#ex-bag'),
    bagBody: $('#ex-bag-body'),
    bagTabs: $('#ex-bag-tabs'),
    bagWho: $('#ex-bag-who'),
    wpName: $('#ex-wp-name'),
    wpText: $('#ex-wp-text'),
    wpGo: $('#ex-wp-go'),
    wpInn: $('#ex-wp-inn'),
    wpMore: $('#ex-wp-more'),
    wpWalk: $('#ex-wp-walk')
  };
  ctx = el.cv.getContext('2d');
  dark = document.createElement('canvas');
  dctx = dark.getContext('2d');
  $('#ex-back').onclick = closeExplore;
  // a little explorer's games and trading cards, from anywhere
  const kidBtn = fn => () => {
    if (busy || scene || worldOpen || creating || (FieldB && FieldB.active()) || !Kids()) return;
    hideSay();
    fn();
  };
  $('#ex-games').onclick = kidBtn(() => Kids().menu(folkApi));
  $('#ex-cards').onclick = kidBtn(() => window.Cards.open(folkApi, 'album'));
  // the top bar grows a row when gold or the tiredness chip shows: keep the minimap below it
  if (window.ResizeObserver) new ResizeObserver(placeMini).observe($('.ex-top'));
  el.toast.onclick = e => {
    e.stopPropagation();
    toastNext();
  };
  $('#ex-prev').onclick = () => setWizard(wizIdx - 1);
  $('#ex-next').onclick = () => setWizard(wizIdx + 1);
  $('#ex-mapbtn').onclick = () => {
    if (!busy && MAP) openMapView();
  };
  $('#ex-world-close').onclick = closeWorld;
  el.wpGo.onclick = () => worldGo(false);
  el.wpInn.onclick = () => worldGo(true);
  el.wpMore.onclick = () => worldMore();
  el.wpWalk.onclick = () => walkHold();
  el.tired.onclick = e => {
    e.stopPropagation();
    toast(el.tired.title);
  };
  el.worldCv.addEventListener('pointerdown', worldDown);
  el.worldCv.addEventListener('pointermove', worldMove);
  el.worldCv.addEventListener('pointerup', worldUp);
  el.worldCv.addEventListener('pointercancel', worldCancel);
  el.worldCv.addEventListener('lostpointercapture', worldCancel);
  el.worldCv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      // the wheel (or a trackpad pinch) zooms about the pointer; with Shift it scrolls
      if (e.shiftKey) worldPan(-e.deltaY, -e.deltaX);
      else worldZoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
    },
    { passive: false }
  );
  $('#ex-world-zin').onclick = () => worldZoomAt(1.4);
  $('#ex-world-zout').onclick = () => worldZoomAt(1 / 1.4);
  el.worldCv.style.touchAction = 'none';
  el.night.onclick = () => {
    lightMode = { auto: 'day', day: 'night', night: 'auto' }[lightMode];
    renderClock();
    save();
  };
  el.spill.onclick = () => {
    if (!busy) openBag('pack');
  };
  $('#ex-bagbtn').onclick = () => {
    if (!busy && MAP) openBag();
  };
  $('#ex-bag-close').onclick = closeBag;
  el.bag.addEventListener('click', e => {
    if (e.target === el.bag) closeBag();
    else bagClick(e);
  });
  el.look.onclick = () => {
    lookAtDoor();
    dropFocus();
  };
  el.act.onclick = () => {
    if (near) inspect();
    else if (nearDoor && !busy) enterDoor(nearDoor);
    else if (nearExit && !busy && !roomLocked()) takeExit(nearExit);
    dropFocus();
  };
  el.say.onclick = sayNext;
  el.zoom.onclick = () => stepZoom();
  renderZoom();
  // two fingers pinch the zoom instead of walking
  const touches = new Map();
  let pinch = null;
  const spread = () => {
    const [a, b] = [...touches.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  };
  el.cv.addEventListener('pointerdown', e => {
    if (scene) {
      el.cv.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // two fingers in a scene that zooms (a field battle): a pinch, not a drag or a tap
      if (touches.size === 2 && scene.zoomBy) {
        pinch = { d: spread(), scene: true };
        sceneDrag = null;
        return;
      }
      sceneDrag = { x: e.clientX, y: e.clientY, moved: 0 };
      return;
    }
    el.cv.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) {
      pinch = { d: spread(), z: zoomGoal };
      dragging = false;
      target = null;
      return;
    }
    if (touches.size > 2) return;
    if (touches.size === 1) {
      const b = el.cv.getBoundingClientRect(),
        hit = partyAt(cam.x + (e.clientX - b.left) / zoom, cam.y + (e.clientY - b.top) / zoom);
      if (hit) {
        touches.delete(e.pointerId);
        talkAlly(hit.al);
        return;
      }
    }
    setTarget(e);
    hideSay();
    dragging = true;
  });
  el.cv.addEventListener('pointermove', e => {
    if (scene && pinch && pinch.scene) {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2 && scene.zoomBy) {
        const d = spread();
        scene.zoomBy(d / pinch.d);
        pinch.d = d;
      }
      return;
    }
    if (scene && sceneDrag) {
      const dx = e.clientX - sceneDrag.x,
        dy = e.clientY - sceneDrag.y;
      sceneDrag.moved += Math.abs(dx) + Math.abs(dy);
      if (sceneDrag.moved > 10) {
        scenePan.x -= dx / zoom;
        scenePan.y -= dy / zoom;
        scenePan.t = performance.now();
      }
      sceneDrag.x = e.clientX;
      sceneDrag.y = e.clientY;
      return;
    }
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && touches.size === 2) {
      setZoom((pinch.z * spread()) / pinch.d, true);
      return;
    }
    if (dragging) setTarget(e);
  });
  el.cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (scene && scene.zoomBy) scene.zoomBy(Math.exp(-e.deltaY * 0.0015));
      else setZoom(zoomGoal * Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false }
  );
  const up = e => {
    if (scene && pinch && pinch.scene) {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
      return;
    }
    if (scene) touches.delete(e.pointerId);
    if (scene && sceneDrag) {
      if (sceneDrag.moved <= 10 && scene.tap) {
        const b = el.cv.getBoundingClientRect();
        scene.tap(cam.x + (e.clientX - b.left) / zoom, cam.y + (e.clientY - b.top) / zoom); // where, for a field battle
      }
      sceneDrag = null;
      return;
    }
    touches.delete(e.pointerId);
    if (touches.size < 2) pinch = null;
    dragging = false;
  };
  el.cv.addEventListener('pointerup', up);
  el.cv.addEventListener('pointercancel', up);
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  window.addEventListener('resize', resize);
}
