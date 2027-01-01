// Drawing the map and everyone on it, each frame.
'use strict';

function drawPiece(kind, x, y, alpha, sc) {
  sc = P.scaleOf(kind, sc);
  const q = rects[kind],
    w = q[2] * sc,
    h = q[3] * sc;
  let A = atlases[q[4]];
  if (A && MAP.daylight && MAP.palette && kind.endsWith('_' + MAP.palette)) A = brightAtlas(A, MAP.daylight);
  if (!A) return; // its sheet is still on the way
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.drawImage(A, q[0], q[1], q[2], q[3], x - w / 2, y - h, w, h);
  ctx.globalAlpha = 1;
}
const SEAT_CROP = 0.6; // seated on a bench (a lecture): the upper body, the bench hides the rest
function drawWizard(t) {
  if (wiz.hidden) return;
  if (!wiz.seated) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(wiz.x, wiz.y - 2, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!wizImg) return;
  const c = chars[wizKeys[wizIdx]];
  const sheet = wizImg.width === 192 && wizImg.height === 320;
  const sw = sheet ? 48 : wizImg.width,
    sh = sheet ? 64 : wizImg.height;
  const h = WIZ_H * (c.spriteHeight || 1) * (wiz.seated ? wiz.seatScale || 1 : MAP.people || 1),
    w = ((h * sw) / sh) * (c.spriteWidth || 1);
  const bob = wiz.moving ? Math.abs(Math.sin(wiz.walk)) * 3.5 : Math.sin(t / 600) * 0.8,
    k = wiz.seated ? wiz.seatCrop || SEAT_CROP : 1;
  const tilt = wiz.moving ? Math.sin(wiz.walk) * 0.05 : 0;
  ctx.save();
  ctx.translate(wiz.x, wiz.y - bob - (wiz.seated ? wiz.seatLift || 0 : 0) - (wiz.lift || 0));
  ctx.rotate(tilt);
  const flip = sheet ? wiz.face > 0 : wiz.face < 0; // stills face right, the old sheets face left
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(wizImg, 0, 0, sw, sh * k, -w / 2, -h * k, w, h * k);
  const g = c.glow;
  wizGlow = null;
  if (g && !sheet && window.StaffGlow && g.y < k) {
    // a made wizard's staff light (js/staff_glow.js)
    const lx = -w / 2 + g.x * w,
      ly = -h * k + g.y * h;
    StaffGlow.draw(ctx, lx, ly, Math.max(g.r * h, h * 0.03), g.col, g.elem, t, 1);
    wizGlow = {
      x: wiz.x + (flip ? -lx : lx),
      y: wiz.y - bob - (wiz.seated ? wiz.seatLift || 0 : 0) - (wiz.lift || 0) + ly,
      c: StaffGlow.rgb(g.col).join(','),
      lamp: g.lamp
    };
  }
  ctx.restore();
}
let wizGlow = null; // where the hero's staff light was drawn this frame (world px), for the night (drawNight)
function draw(t) {
  updateCam();
  const cw = vw / zoom,
    ch = vh / zoom;
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -cam.x * dpr * zoom, -cam.y * dpr * zoom);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#10131a';
  ctx.fillRect(cam.x, cam.y, cw, ch);
  // ground
  const x0 = Math.max(0, Math.floor(cam.x / T)),
    x1 = Math.min(COLS - 1, Math.floor((cam.x + cw) / T));
  const y0 = Math.max(0, Math.floor(cam.y / T)),
    y1 = Math.min(ROWS - 1, Math.floor((cam.y + ch) / T));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const g = ground[y][x];
      if (!g) continue;
      if (typeof g === 'object') {
        ctx.drawImage(quarterTile(g), x * T, y * T, T + 0.6, T + 0.6);
        continue;
      }
      const q = rects[g];
      if (!atlases[q[4]]) continue;
      ctx.drawImage(atlases[q[4]], q[0] + 1, q[1] + 1, q[2] - 2, q[3] - 2, x * T, y * T, T + 0.6, T + 0.6);
    }
  drawCurrent(t, x0, x1, y0, y1);
  if (MAP.daylight) brighten(ctx, MAP.daylight, cam.x, cam.y, cw, ch); // the ground; its houses in drawPiece
  for (const b of bridges) {
    const s = sizeOf(b.kind, b.scale);
    if (b.y < cam.y || b.y - s.h > cam.y + ch) continue;
    drawPiece(b.kind, b.x, b.y, undefined, b.scale);
  }
  for (const d of MAP.decor || []) if (d.z < 0) HomeArt.draw(ctx, d, drawPiece);
  if (MAP.theatre && Lecture) Lecture.under(ctx, t, MAP, drawPiece); // the theatre's tiers and the stage's edge
  if (!scene) drawExits(t);
  // walk-to marker
  if (target) {
    ctx.strokeStyle = 'rgba(201,168,76,0.8)';
    ctx.lineWidth = 2;
    const r = 8 + Math.sin(t / 120) * 2;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // props and wizard, back to front
  const wizBox = { x: wiz.x - 16, y: wiz.y - WIZ_H, w: 32, h: WIZ_H };
  const list = [];
  for (const o of objs) {
    if (o.decal) continue;
    const s = sizeOf(o.kind, o.scale);
    if (o.x + s.w / 2 < cam.x || o.x - s.w / 2 > cam.x + cw || o.y - s.h > cam.y + ch || o.y < cam.y)
      continue;
    list.push(o);
  }
  for (const d of MAP.decor || []) if (d.z >= 0) list.push({ decor: d, y: d.z });
  list.push({ wiz: true, y: wiz.y });
  if (partyShown()) party.forEach((p, i) => list.push({ ally: p, i, y: p.y }));
  for (const a of actors)
    if (!a.inFight && a.x > cam.x - 80 && a.x < cam.x + cw + 80 && a.y > cam.y && a.y < cam.y + ch + 120)
      list.push({ actor: a, y: a.y });
  for (const c of crews)
    if (!c.inFight && c.x > cam.x - 120 && c.x < cam.x + cw + 120 && c.y > cam.y && c.y < cam.y + ch + 160)
      list.push({ crew: c, y: c.y });
  for (const n of npcs) if (present(n)) list.push({ npc: n, y: n.y });
  for (const s of strollers)
    if (s.x > cam.x - 80 && s.x < cam.x + cw + 80 && s.y > cam.y && s.y < cam.y + ch + 120)
      list.push({ stroll: s, y: s.y });
  if (MAP.theatre && Lecture)
    for (const a of Lecture.props(MAP, !!scene, drawPiece)) list.push({ sc: a, y: a.y });
  const fighting = []; // who's in a field battle, for what hides them
  if (scene)
    for (const a of scene.actors()) {
      list.push({ sc: a, y: a.y });
      if (a.at) fighting.push(a.at);
    }
  list.sort((a, b) => a.y - b.y);
  for (const o of list) {
    if (o.sc) {
      o.sc.draw(ctx, t);
      continue;
    }
    if (o.decor) {
      HomeArt.draw(ctx, o.decor, drawPiece);
      continue;
    }
    if (o.wiz) {
      drawWizard(t);
      continue;
    }
    if (o.ally) {
      drawAlly(o.ally, t, o.i);
      continue;
    }
    if (o.actor) {
      drawEcho(o.actor, t);
      continue;
    }
    if (o.crew) {
      drawCrew(o.crew, t);
      continue;
    }
    if (o.npc) {
      drawNpc(o.npc, t);
      continue;
    }
    if (o.stroll) {
      drawStroller(o.stroll, t);
      continue;
    }
    const s = sizeOf(o.kind, o.scale);
    // a tall piece in front of the wizard turns see-through
    // (and in a field battle, one in front of anybody fighting)
    const box = s.h > 90 && { x: o.x - s.w / 2, y: o.y - s.h, w: s.w, h: s.h - 12 },
      hides =
        box &&
        ((o.y > wiz.y && overlap(wizBox, box)) ||
          fighting.some(u => o.y > u.y && overlap({ x: u.x - 16, y: u.y - 60, w: 32, h: 60 }, box)));
    // something that floats (js/gilden_houses.js) bobs over its shadow
    const lift = o.float ? o.float + Math.sin(t / 700 + o.x) * 5 : 0;
    if (lift) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(o.x, o.y - 3, s.w * 0.4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPiece(o.kind, o.x, o.y - lift, hides ? (fighting.length ? 0.22 : 0.5) : undefined, o.scale);
  }
  drawClashes(t);
  if (window.DurinQuest) window.DurinQuest.draw(ctx, folkApi); // rock coming down in the First Delve
  if (!scene) drawWay(t); // over the props, so a wall or a roof edge can't hide the trail
  // inspect marker
  if (near && el.say.hidden && !scene) {
    const s = near.npc ? { h: WIZ_H } : near.decal ? { h: 40 } : sizeOf(near.kind, near.scale),
      bob = Math.sin(t / 250) * 3;
    ctx.fillStyle = '#ffd866';
    ctx.strokeStyle = '#3a2a08';
    ctx.lineWidth = 2;
    ctx.font = 'bold 18px Cinzel, serif';
    ctx.textAlign = 'center';
    const my = (near.decal && near.fb && near.fb[0] ? near.fb[0].y : near.y - Math.min(s.h, 120)) - 8 + bob;
    ctx.strokeText('?', near.x, my);
    ctx.fillText('?', near.x, my);
  }
  if (MAP.haze) {
    const [r, g, b, a] = MAP.haze.split(',');
    ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
    ctx.fillRect(cam.x, cam.y, cw, ch);
  }
  const D = scene && scene.dim ? scene.dim() : MAP.interior ? roomDim() : Math.max(MAP.dark || 0, darkness());
  if (D > 0) drawNight(t, cw, ch, D);
  else if (MAP.storm) drawNight(t, cw, ch, 0.25); // Spirewatch is never quite light
  if (!scene) drawGlints(t);
  if (embers.length) drawEmbers(t, cw, ch);
  if (scene) scene.over(ctx, t, { x: cam.x, y: cam.y, w: cw, h: ch, zoom });
  drawGreetings(cw);
  drawBanter(cw);
  drawExitLabel();
  drawMini();
}
// ways out: gold chevrons on the ground pointing off the map
function exitDir(e) {
  if (e.dir) return { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[e.dir];
  if (e.x <= 1) return [-1, 0];
  if (e.x + e.w >= WORLD_W - 1) return [1, 0];
  if (e.y <= 1) return [0, -1];
  return [0, 1];
}
function drawExits(t) {
  for (const e of MAP.exits || []) {
    const [dx, dy] = exitDir(e),
      cx = e.x + e.w / 2 - dx * 40,
      cy = e.y + e.h / 2 - dy * 40;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(dy, dx));
    for (let i = 0; i < 3; i++) {
      const a = 0.25 + 0.55 * Math.max(0, Math.sin(t / 300 - i * 0.9));
      ctx.strokeStyle = `rgba(255,216,102,${a})`;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const ox = -20 + i * 16;
      ctx.beginPath();
      ctx.moveTo(ox - 6, -12);
      ctx.lineTo(ox + 6, 0);
      ctx.lineTo(ox - 6, 12);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function drawExitLabel() {
  const e = nearExit;
  if (!e || MAP.interior) return;
  const [dx, dy] = exitDir(e),
    x = e.x + e.w / 2 - dx * 90,
    y = e.y + e.h / 2 - dy * 70 - 28;
  ctx.font = 'bold 15px Cinzel, serif';
  ctx.textAlign = 'center';
  const text = e.to === 'world' ? '⟶ ' + (e.label || 'Travel') + ' (world map)' : '⟶ ' + e.label;
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(14,10,30,0.82)';
  ctx.fillRect(x - w / 2, y - 17, w, 24);
  ctx.strokeStyle = 'rgba(201,168,76,0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - w / 2 + 0.5, y - 16.5, w - 1, 23);
  ctx.fillStyle = '#f0e0b0';
  ctx.fillText(text, x, y);
}
