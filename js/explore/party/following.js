// Your party walking behind you on the map.
'use strict';

// a story's escort (the Schools' field trip, js/explore_year.js): people who walk with you and fight beside you
// for a while without joining your party. Not saved: the story sets it again from its own state on each map
// (api.setEscort). Each entry is {key, name, wizard, known, talk()}; they come at full strength to every fight.
let escort = [];
const PARTY_GAP = 46, // px of your trail between each follower
  PARTY_LIMP = 28; // a Wounded one hangs this much further back
let party = [], // {al, x, y, face, walk, moving, map}
  trail = []; // where you've walked, newest first
const partyImgs = {};
// a fighter companion (a hold-warden, your sergeant) has a key of its own and its fighter in `base`
const bodyKey = al => al.base || al.key;
// Thessaly's bodyguards go everywhere with her: Brask and Oddny walk behind her on the map (not party members:
// they fight as her bodyguards, `bodyguards` in characters.json), grumble in the banter and talk when tapped
const GUARDS = {
  brask: {
    key: 'brask',
    guard: true,
    name: 'Brask',
    sprite: 'sprites/gilden/gd_guard1.png',
    face: 'portraits/small/gd_guard1.jpg'
  },
  oddny: {
    key: 'oddny',
    guard: true,
    name: 'Oddny',
    sprite: 'sprites/gilden/gd_guard2.png',
    face: 'portraits/small/gd_guard2.jpg'
  }
};
const guardsHere = () => allies.some(a => a.key === 'thessaly');
const allyDef = al => (al.guard ? al : (al.wizard ? chars[al.key] : fighters[bodyKey(al)]) || null);
// a badger's own coat (js/explore_fighters.js), once it's painted
const coatOf = al => (al.coat && Fighters && Fighters.artOf(al)) || null;
const allyFace = al =>
  al.guard
    ? al.face
    : al.wizard
      ? exploreFaceSrc(al.key)
      : (coatOf(al) || {}).face ||
        (isCompanion(al) && (fighters[bodyKey(al)] || {}).face) ||
        'portraits/small/' + bodyKey(al) + '.jpg';
function allyImg(al) {
  const c = allyDef(al),
    src = (coatOf(al) || c || {}).sprite;
  if (!src) return null;
  let im = partyImgs[src];
  if (!im) {
    im = partyImgs[src] = new Image();
    im.src = src;
  }
  return im.complete && im.naturalWidth ? im : null;
}
const partyShown = () =>
  !scene && !wiz.hidden && !wiz.seated && MAP && !/^bt_/.test(MAP.id || '') && party.length > 0;
// the point `dist` px back along your trail, or null if you haven't walked that far yet
function trailAt(dist) {
  let acc = 0;
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1],
      b = trail[i],
      d = Math.hypot(b.x - a.x, b.y - a.y);
    if (acc + d >= dist) {
      const k = (dist - acc) / (d || 1);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    acc += d;
  }
  return null;
}
// a free spot beside you, for a follower arriving on a new map
function besideYou(i) {
  const f = wiz.face || 1,
    r = 34 + i * 30;
  for (const [dx, dy] of [
    [-f * r, 0],
    [-f * r * 0.8, 20],
    [-f * r * 0.8, -20],
    [f * r, 0],
    [0, 26],
    [0, -26]
  ])
    if (!blocked(wiz.x + dx, wiz.y + dy)) return { x: wiz.x + dx, y: wiz.y + dy };
  return { x: wiz.x, y: wiz.y };
}
function updateParty(dt) {
  const last = trail[0],
    gone = last ? Math.hypot(last.x - wiz.x, last.y - wiz.y) : Infinity;
  if (gone > 120)
    trail = [{ x: wiz.x, y: wiz.y }]; // a jump (a door, an exit): start the trail afresh
  else if (gone >= 6) {
    trail.unshift({ x: wiz.x, y: wiz.y });
    if (trail.length > 160) trail.pop();
  }
  const walkers = [];
  allies.forEach(al => {
    walkers.push(al);
    if (al.key === 'thessaly') walkers.push(GUARDS.brask, GUARDS.oddny); // her guards walk behind her
  });
  party = walkers
    .concat(escort)
    .map(
      al => party.find(p => p.al === al) || { al, x: NaN, y: NaN, face: wiz.face, walk: 0, moving: false }
    );
  let gap = 0;
  party.forEach((p, i) => {
    gap += PARTY_GAP + (p.al.wounded ? PARTY_LIMP : 0);
    if (!isFinite(p.x) || p.map !== MAP.id || Math.hypot(p.x - wiz.x, p.y - wiz.y) > 420) {
      Object.assign(p, besideYou(i));
      p.map = MAP.id;
    }
    const goal = trailAt(gap) || p,
      dx = goal.x - p.x,
      dy = goal.y - p.y,
      d = Math.hypot(dx, dy),
      step = SPEED * (p.al.wounded ? 0.95 : 1.3) * dt;
    p.moving = d > 3;
    if (p.moving) {
      const k = Math.min(1, step / d);
      p.x += dx * k;
      p.y += dy * k;
      p.walk += dt * 10 * (p.al.wounded ? 0.7 : 1);
      if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1;
    } else if (Math.abs(wiz.x - p.x) > 10) p.face = wiz.x > p.x ? 1 : -1;
  });
}
function drawAlly(p, t, i) {
  const im = allyImg(p.al),
    c = allyDef(p.al) || {};
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 2, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!im) return;
  const sheet = im.naturalWidth === 192 && im.naturalHeight === 320;
  const sw = sheet ? 48 : im.naturalWidth,
    sh = sheet ? 64 : im.naturalHeight;
  const h = WIZ_H * (c.spriteHeight || 1) * (MAP.people || 1) * (p.al.wizard ? 1 : 0.96),
    w = ((h * sw) / sh) * (c.spriteWidth || 1);
  const limp = p.al.wounded,
    bob = p.moving
      ? limp
        ? Math.sin(p.walk) > 0
          ? 4
          : 0.5
        : Math.abs(Math.sin(p.walk)) * 3.5
      : Math.sin(t / 600 + i * 1.7) * 0.8,
    tilt = p.moving ? (limp ? 0.07 * Math.sign(Math.sin(p.walk)) : Math.sin(p.walk) * 0.05) : limp ? 0.04 : 0;
  ctx.save();
  ctx.translate(p.x, p.y - bob);
  ctx.rotate(tilt);
  const flip = sheet ? p.face > 0 : p.face < 0;
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, 0, 0, sw, sh, -w / 2, -h, w, h);
  const g = c.glow;
  if (g && !sheet && window.StaffGlow)
    StaffGlow.draw(ctx, -w / 2 + g.x * w, -h + g.y * h, Math.max(g.r * h, h * 0.03), g.col, g.elem, t, 0.8);
  ctx.restore();
}
// the follower under a tap (world px), if any
function partyAt(x, y) {
  if (!partyShown()) return null;
  for (const p of party) if (Math.abs(x - p.x) < 20 && y < p.y + 6 && y > p.y - WIZ_H) return p;
  return null;
}
