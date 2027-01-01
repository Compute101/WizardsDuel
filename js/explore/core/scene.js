// A scene takes over the map for a while (a lecture, a cutscene, a field battle): you don't walk, and it
// draws its own actors.
'use strict';

// a scene: a little scripted play on the map (a lecture). While one runs you don't walk, the clock
// stops, taps and E go to it and Escape skips it; it adds its own actors, effects and camera.
// scene = {update(dt), actors() → [{y, draw(ctx,t)}], over(ctx,t,view), cam(vw,vh,baseZoom) → {x,y,zoom}, dim(), lights(), shake(), tap(), skip()}
let scene = null,
  sceneBlend = 0,
  sceneLast = null,
  sceneDrag = null,
  scenePan = { x: 0, y: 0, t: 0 }; // dragging looks around; it eases back to the action 3 s after you let go
function setScene(s) {
  scene = s || null;
  sceneDrag = null;
  scenePan = { x: 0, y: 0, t: 0 };
  busy = !!s;
  keys.clear();
  target = null;
  if (s) {
    hideSay();
    el.act.hidden = true;
    el.look.hidden = true;
    el.hint.classList.add('fade');
  } else {
    wiz.seated = false;
    wiz.hidden = false;
    wiz.lift = 0;
    wiz.standAt = null;
    sayFace = null;
    last = performance.now();
  }
}
