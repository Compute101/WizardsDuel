// Drawing the world map, and inking in what you find (js/world_ink.js draws the land).
'use strict';

function drawWorldLoop(t) {
  if (!worldOpen) return;
  drawWorld(t);
  requestAnimationFrame(drawWorldLoop);
}
// ── inking in what you find ──
// `inked` (saved) holds the places already drawn on your map. A place that has come into view since
// is drawn in the next time the map is open: its country clears, its road is drawn out to it with the
// quill, then its mark and name. One after another, nearest first. Older saves start with everything inked.
const INK_MS = 2400,
  INK_GAP = 750,
  INK_WAIT = 400;
const INK_REACH = {
  city: 360,
  port: 340,
  town: 330,
  university: 350,
  forest: 340,
  inn: 240,
  road: 180,
  hold: 260
}; // how much country a place clears
function inkProgress(shown, here, t) {
  if (!inked) inked = new Set(shown.map(l => l.id));
  const fresh = shown.filter(l => !inked.has(l.id) && !inkStart.has(l.id));
  if (fresh.length) {
    const from = here ||
      shown.find(l => inked.has(l.id)) || { x: (world.w || 1000) / 2, y: (world.h || 700) / 2 };
    fresh.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
    let at = Math.max(t + INK_WAIT, ...[...inkStart.values()].map(v => v + INK_GAP));
    for (const l of fresh) {
      inkStart.set(l.id, at);
      at += INK_GAP;
    }
  }
  let done = false;
  for (const [id, st] of inkStart)
    if (t - st >= INK_MS) {
      inked.add(id);
      inkStart.delete(id);
      done = true;
    }
  if (done) save();
  return l =>
    inked.has(l.id)
      ? 1
      : inkStart.has(l.id)
        ? Math.max(0, Math.min(1, (t - inkStart.get(l.id)) / INK_MS))
        : 0;
}
function drawWorld(t) {
  const cv = el.worldCv,
    d = Math.min(window.devicePixelRatio || 1, 2);
  const W = cv.clientWidth,
    H = cv.clientHeight;
  if (cv.width !== Math.round(W * d)) {
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
  }
  const g = cv.getContext('2d'),
    f = worldFit();
  g.setTransform(d, 0, 0, d, 0, 0);
  g.fillStyle = '#120e08';
  g.fillRect(0, 0, W, H);
  g.setTransform(d * f.s, 0, 0, d * f.s, d * f.ox, d * f.oy);
  // the parchment and the land, inked once and cached (js/world_ink.js), then the names over it
  WorldInk.loadFonts();
  WorldInk.drawBase(g, world, f.s * d);
  // the unfinished map: what you know is inked, the rest only pencilled in; new places ink themselves in
  const here = hereLoc(),
    shown = world.locations.filter(visible),
    P = inkProgress(shown, here, t);
  const L = id => world.locations.find(l => l.id === id),
    routes = [];
  for (const [a, b] of world.roads) {
    const A = L(a),
      B = L(b);
    if (!visible(A) || !visible(B)) continue;
    // a new road is drawn out from the end you already know
    const pa = P(A),
      pb = P(B),
      [S, E, pr] = pa >= 1 ? [A, B, pb] : pb >= 1 ? [B, A, pa] : [A, B, Math.min(pa, pb)];
    routes.push([S, E, pr]);
  }
  const holes = [];
  for (const l of shown) {
    const p = P(l);
    if (p > 0) holes.push({ x: l.x, y: l.y, r: (INK_REACH[l.kind] || 300) * (0.25 + 0.75 * p) });
  }
  for (const [S, E, pr] of routes) {
    if (pr <= 0) continue;
    const n = Math.max(1, Math.round(Math.hypot(E.x - S.x, E.y - S.y) / 45));
    for (let i = 0; i <= n * pr; i++)
      holes.push({ x: S.x + ((E.x - S.x) * i) / n, y: S.y + ((E.y - S.y) * i) / n, r: 150 });
  }
  WorldInk.drawFog(
    g,
    world,
    holes,
    holes.map(h => Math.round(h.x) + ',' + Math.round(h.y) + ',' + Math.round(h.r / 12)).join(';')
  );
  WorldInk.drawLetters(g, world, holes);
  WorldInk.drawMoon(g, world, darkness(), t);
  for (const [S, E, pr] of routes) WorldInk.road(g, S, E, pr);
  // places
  for (const l of shown) {
    const ink = P(l);
    if (ink <= 0) continue;
    g.save();
    g.globalAlpha = Math.min(1, ink * 1.6);
    if (l.kind === 'city') {
      // the Wound's light over the dead city
      const pulse = 0.75 + 0.25 * Math.sin(t / 700);
      const gl = g.createRadialGradient(l.x, l.y, 6, l.x, l.y, 110);
      gl.addColorStop(0, `rgba(170,110,255,${0.55 * pulse})`);
      gl.addColorStop(1, 'rgba(170,110,255,0)');
      g.fillStyle = gl;
      g.fillRect(l.x - 110, l.y - 110, 220, 220);
      g.strokeStyle = '#3a2810';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(l.x, l.y, 34, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        g.beginPath();
        g.moveTo(l.x + Math.cos(a) * 34, l.y + Math.sin(a) * 34);
        g.lineTo(l.x + Math.cos(a) * 40, l.y + Math.sin(a) * 40);
        g.stroke();
      }
      g.fillStyle = '#3a2810';
      for (let i = 0; i < 6; i++) {
        const x = l.x - 20 + i * 8,
          h = 8 + ((i * 37) % 14);
        g.fillRect(x, l.y - h / 2, 5, h);
      }
    } else if (l.kind === 'university') {
      // dreaming spires: a ring of towers, standing, with a warm light among them
      const gl = g.createRadialGradient(l.x, l.y, 4, l.x, l.y, 60);
      gl.addColorStop(0, 'rgba(255,215,130,0.45)');
      gl.addColorStop(1, 'rgba(255,215,130,0)');
      g.fillStyle = gl;
      g.fillRect(l.x - 60, l.y - 60, 120, 120);
      g.fillStyle = '#3a2810';
      for (const [dx, h, w] of [
        [-18, 16, 6],
        [-9, 24, 5],
        [0, 30, 6],
        [9, 20, 5],
        [18, 14, 6]
      ]) {
        g.fillRect(l.x + dx - w / 2, l.y + 8 - h, w, h);
        g.beginPath();
        g.moveTo(l.x + dx - w / 2 - 1, l.y + 8 - h);
        g.lineTo(l.x + dx, l.y + 8 - h - 9);
        g.lineTo(l.x + dx + w / 2 + 1, l.y + 8 - h);
        g.fill();
      }
      g.fillRect(l.x - 24, l.y + 6, 48, 5);
    } else if (l.kind === 'forest') {
      g.fillStyle = '#2f4a1c';
      for (const [dx, dy, r] of [
        [-16, 6, 9],
        [0, -4, 11],
        [15, 5, 9],
        [-6, 14, 7],
        [9, 15, 7]
      ]) {
        g.beginPath();
        g.moveTo(l.x + dx, l.y + dy - r * 1.6);
        g.lineTo(l.x + dx + r, l.y + dy + r * 0.6);
        g.lineTo(l.x + dx - r, l.y + dy + r * 0.6);
        g.fill();
      }
    } else if (l.kind === 'town') {
      g.fillStyle = '#3a2810';
      for (const [dx, dy] of [
        [-10, 4],
        [2, -6],
        [12, 6]
      ]) {
        g.fillRect(l.x + dx - 5, l.y + dy - 3, 10, 8);
        g.beginPath();
        g.moveTo(l.x + dx - 7, l.y + dy - 3);
        g.lineTo(l.x + dx, l.y + dy - 10);
        g.lineTo(l.x + dx + 7, l.y + dy - 3);
        g.fill();
      }
    } else if (l.kind === 'port') {
      // a rich harbour city: a ring wall, towers and a dome, an anchor on the water side, a golden glow
      const gl = g.createRadialGradient(l.x, l.y, 4, l.x, l.y, 64);
      gl.addColorStop(0, 'rgba(255,205,90,0.42)');
      gl.addColorStop(1, 'rgba(255,205,90,0)');
      g.fillStyle = gl;
      g.fillRect(l.x - 64, l.y - 64, 128, 128);
      g.strokeStyle = '#3a2810';
      g.fillStyle = '#3a2810';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(l.x, l.y, 22, Math.PI * 0.95, Math.PI * 2.05);
      g.stroke();
      for (const [dx, h] of [
        [-15, 12],
        [-6, 18],
        [6, 15],
        [15, 10]
      ])
        g.fillRect(l.x + dx - 3, l.y + 2 - h, 6, h);
      g.beginPath();
      g.arc(l.x, l.y - 16, 6, Math.PI, 0);
      g.fill();
      g.fillRect(l.x - 22, l.y + 1, 44, 4);
      // the anchor below the quay line
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(l.x, l.y + 8);
      g.lineTo(l.x, l.y + 22);
      g.moveTo(l.x - 5, l.y + 11);
      g.lineTo(l.x + 5, l.y + 11);
      g.moveTo(l.x - 7, l.y + 17);
      g.quadraticCurveTo(l.x, l.y + 26, l.x + 7, l.y + 17);
      g.stroke();
    } else if (l.kind === 'inn') {
      // a wayside inn: one house, a hanging sign and a lit lantern
      g.fillStyle = '#3a2810';
      g.fillRect(l.x - 7, l.y - 3, 14, 10);
      g.beginPath();
      g.moveTo(l.x - 9, l.y - 3);
      g.lineTo(l.x, l.y - 11);
      g.lineTo(l.x + 9, l.y - 3);
      g.fill();
      g.strokeStyle = '#3a2810';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(l.x + 9, l.y - 1);
      g.lineTo(l.x + 15, l.y - 1);
      g.stroke();
      g.fillRect(l.x + 12, l.y, 5, 5);
      const gl = g.createRadialGradient(l.x - 3, l.y + 2, 1, l.x - 3, l.y + 2, 14);
      gl.addColorStop(0, 'rgba(255,200,110,0.7)');
      gl.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = gl;
      g.fillRect(l.x - 17, l.y - 12, 28, 28);
    } else if (l.kind === 'abroad') {
      // somewhere over the sea (the Red Wallow): a dotted sea-lane from its port, and a little ship off the edge
      const from = world.locations.find(o => o.id === l.sea);
      g.save();
      g.strokeStyle = 'rgba(58,40,16,0.75)';
      g.lineWidth = 1.6;
      g.setLineDash([2, 6]);
      if (from && visible(from)) {
        g.beginPath();
        g.moveTo(from.x + 18, from.y + 14);
        g.quadraticCurveTo((from.x + l.x) / 2 + 30, (from.y + l.y) / 2 + 20, l.x, l.y - 10);
        g.stroke();
      }
      g.setLineDash([]);
      g.fillStyle = '#3a2810';
      g.beginPath(); // the hull
      g.moveTo(l.x - 13, l.y - 4);
      g.lineTo(l.x + 13, l.y - 4);
      g.lineTo(l.x + 8, l.y + 3);
      g.lineTo(l.x - 8, l.y + 3);
      g.closePath();
      g.fill();
      g.fillRect(l.x - 1, l.y - 20, 2, 16); // the mast
      g.fillStyle = '#9a2a1a'; // a red Xangar sail
      g.beginPath();
      g.moveTo(l.x + 1, l.y - 19);
      g.lineTo(l.x + 11, l.y - 8);
      g.lineTo(l.x + 1, l.y - 6);
      g.closePath();
      g.fill();
      g.restore();
    } else if (l.kind === 'hold') {
      // a dwarf hold: a great door cut in the mountain's flank, with a lit lamp over it
      g.fillStyle = '#3a2810';
      g.beginPath();
      g.moveTo(l.x - 16, l.y + 8);
      g.lineTo(l.x - 6, l.y - 14);
      g.lineTo(l.x + 2, l.y - 6);
      g.lineTo(l.x + 9, l.y - 16);
      g.lineTo(l.x + 18, l.y + 8);
      g.closePath();
      g.fill();
      g.fillStyle = '#f0e2c0';
      g.fillRect(l.x - 4, l.y - 2, 8, 10);
      g.fillStyle = '#3a2810';
      g.beginPath();
      g.arc(l.x, l.y - 2, 4, Math.PI, 0);
      g.fill();
      const gl = g.createRadialGradient(l.x, l.y - 8, 1, l.x, l.y - 8, 12);
      gl.addColorStop(0, 'rgba(255,200,110,0.7)');
      gl.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = gl;
      g.fillRect(l.x - 12, l.y - 20, 24, 24);
    } else {
      g.fillStyle = '#3a2810';
      g.beginPath();
      g.arc(l.x, l.y, 6, 0, Math.PI * 2);
      g.fill();
    }
    // names in an old hand: towns upright, inns small italic, the ruined city in red capitals
    const ly = l.y + (l.labelDy != null ? l.labelDy : l.kind === 'city' ? 60 : 30),
      lx = l.x + (l.labelDx || 0);
    // while it inks in, the name is lettered in from the left (laid out as if whole, so it doesn't slide)
    const name =
      ink >= 1 ? l.name : l.name.slice(0, Math.floor(l.name.length * Math.max(0, (ink - 0.35) / 0.65)));
    if (l.kind === 'city') {
      if (name)
        WorldInk.label(g, { text: l.name, x: lx, y: ly, style: 'danger', size: 22, upto: name.length });
    } else if (name) {
      g.font =
        l.kind === 'inn'
          ? `italic 15px ${WorldInk.FELL}`
          : l.kind === 'port'
            ? `23px ${WorldInk.FELL}`
            : `20px ${WorldInk.FELL}`;
      g.textAlign = 'left';
      const x0 = lx - g.measureText(l.name).width / 2;
      g.strokeStyle = 'rgba(228,212,168,0.85)';
      g.lineWidth = 3.5;
      g.lineJoin = 'round';
      g.strokeText(name, x0, ly);
      g.fillStyle = l.locked ? 'rgba(58,40,16,0.7)' : '#2a1c08';
      g.fillText(name, x0, ly);
      g.textAlign = 'center';
    }
    g.restore();
    if (ink < 1) continue;
    if (worldSel === l) {
      g.strokeStyle = '#9a2a1a';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(l.x, l.y, l.kind === 'city' ? 48 : 22, 0, Math.PI * 2);
      g.stroke();
    }
    if (here === l && !roadPos) {
      const pr = 16 + 4 * Math.sin(t / 250);
      g.strokeStyle = 'rgba(201,140,40,0.95)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(l.x, l.y, pr, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // on the road: your mark, a pulsing ring with a dot, where you've got to
  if (roadPos) {
    const pr = 11 + 3 * Math.sin(t / 220);
    g.fillStyle = 'rgba(201,140,40,0.95)';
    g.beginPath();
    g.arc(roadPos.x, roadPos.y, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(120,60,20,0.9)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(roadPos.x, roadPos.y, pr, 0, Math.PI * 2);
    g.stroke();
  }
}
