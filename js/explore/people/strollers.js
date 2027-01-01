// Strollers: townsfolk who walk a safe town's streets by day.
'use strict';

// ── Strollers: townsfolk who walk a safe town's streets by day (Wrenford), for bustle ──
// Peasants (sprites/folk/peasant_*.png, cut by tools/cut_peasants.py) come out of house doors in the
// morning, wander the streets (roadPath, like the warbands) with the odd stop to look about, and as
// dusk falls make for the nearest door and go in; at dawn they come out again. They don't block you;
// pass close and one may greet you (a speech bubble: the map's `greet` lines, else GREET). Count by daylight: STROLL.n × (1 − darkness).
const STROLL = { n: 16, speed: [34, 48], greetR: 70, greetGap: 9000 };
const STROLL_SPRITES = ['man_1', 'man_2', 'man_3', 'man_4', 'woman_1', 'woman_2', 'woman_3', 'woman_4'].map(
  k => 'sprites/folk/peasant_' + k + '.png'
);
const GREET = dlg.list('GREET.morning'); // a map's own `greet` lines replace these
// Who walks a map: the peasants, unless its stroll.folk names a crowd here. A dwarf is one of the Delve crew's
// figures by trade (js/crew_looks.js), each with hair and skin of their own; the Varg are placeholders
// (js/placeholders.js) that use their real art once it's drawn, till then a stand-in sprite.
// `h` is their height against a wizard's (dwarves stand as tall as Durin); `w` how common each one is.
const STROLL_FOLK = {
  dwarf: {
    h: 0.72,
    people: [
      { trade: 'miner', sex: 'm', w: 2 },
      { trade: 'miner', sex: 'f', w: 2 },
      { trade: 'soldier', sex: 'm', w: 1 },
      { trade: 'soldier', sex: 'f', w: 1 },
      { trade: 'smith', sex: 'm', w: 1 },
      { trade: 'smith', sex: 'f', w: 2 },
      { trade: 'mason', sex: 'm', w: 2 },
      { trade: 'farmer', sex: 'f', w: 2 },
      { trade: 'brewer', sex: 'm', w: 1 },
      { trade: 'engraver', sex: 'f', w: 1 },
      // Varg up from Varg's Delve below the hold, a head taller than a man (Hollowmere's Varg stand in)
      { ph: 'am_walk_varg_miner', standIn: 'sprites/folk/hm_furs.png', w: 2, h: 1.1 },
      { ph: 'am_walk_varg_carter', standIn: 'sprites/folk/hm_fish.png', w: 1, h: 1.05 }
    ]
  }
};
const strollCrowd = {}; // folk kind → [{src, w}] once ready (prepStrollFolk)
async function prepStrollFolk(kind) {
  const F = STROLL_FOLK[kind];
  if (!F || strollCrowd[kind]) return;
  const PH = window.Placeholders;
  if (PH) await PH.probe(F.people.filter(p => p.ph).map(p => p.ph)).catch(() => {});
  strollCrowd[kind] = await Promise.all(
    F.people.map(async p => ({
      // a name out of the air: a new crowd each time the game's opened
      src: p.trade
        ? await CrewLooks.url({ trade: p.trade, sex: p.sex, name: p.trade + Math.random() })
        : (PH && PH.real(p.ph)) || p.standIn,
      w: p.w || 1,
      h: p.h || F.h
    }))
  );
}
// who walks next: {src, h} (h their height against a wizard's)
function strollPick() {
  const kind = MAP.stroll && MAP.stroll.folk,
    L = kind && strollCrowd[kind];
  if (!L || !L.length)
    return { src: STROLL_SPRITES[Math.floor(Math.random() * STROLL_SPRITES.length)], h: 1 };
  let q = Math.random() * L.reduce((a, p) => a + p.w, 0);
  for (const p of L) if ((q -= p.w) < 0) return p;
  return L[0];
}
// the walkable Delve's crew (js/delve_crew.js): the man or woman of their trade in their own hair and skin
// (js/crew_looks.js, a promise of an address). A trade with no figure of its own dresses as a mason
const dwarfSprite = d => CrewLooks.url(CrewLooks.has(d) ? d : Object.assign({}, d, { trade: 'mason' }));
const crewApi = {
  clock: () => clock,
  dwarfSprite,
  showDialog: (t, x, c) => showDialog(t, x, c),
  mendChoices: () => mendChoices()
};
let strollers = [],
  strollT = 0;
function nearestRoad(x, y) {
  let best = null,
    bd = 1e9;
  for (const r of roadList) {
    const d = Math.hypot((r % COLS) * T + T / 2 - x, Math.floor(r / COLS) * T + T / 2 - y);
    if (d < bd) {
      bd = d;
      best = r;
    }
  }
  return best;
}
// strollers walk a safe town's streets, or any map with stroll:{maxX, n} (Hollowmere: only its busy west bank)
const strolls = () => (MAP.safe || MAP.stroll) && !MAP.interior && !MAP.noStroll;
const strollMax = () => (MAP.stroll && MAP.stroll.maxX != null ? MAP.stroll.maxX : Infinity);
const strollN = () => (MAP.stroll && MAP.stroll.n) || STROLL.n;
let strollRoads = [];
function strollDoors() {
  const mx = strollMax();
  return doors.filter(d => (!d.spec || !d.spec.fixed) && d.x < mx);
}
function newStroller(atDoor) {
  const ds = strollDoors(),
    who = strollPick();
  let x,
    y,
    door = null;
  if (atDoor && ds.length) {
    door = ds[Math.floor(Math.random() * ds.length)];
    x = door.x;
    y = door.y;
  } else {
    const r = strollRoads[Math.floor(Math.random() * strollRoads.length)];
    x = (r % COLS) * T + T / 2 + (Math.random() - 0.5) * 30;
    y = Math.floor(r / COLS) * T + T / 2 + (Math.random() - 0.5) * 20;
  }
  const s = {
    x,
    y,
    img: imgOf(who.src),
    face: Math.random() < 0.5 ? 1 : -1,
    walk: Math.random() * 6,
    moving: false,
    path: null,
    wait: Math.random() * 2,
    speed: STROLL.speed[0] + Math.random() * (STROLL.speed[1] - STROLL.speed[0]),
    h: WIZ_H * who.h * (0.92 + Math.random() * 0.1),
    home: null,
    fade: atDoor ? 0 : 1,
    greet: null,
    greetAt: 0
  };
  if (door) {
    const r = nearestRoad(door.x, door.y);
    s.path = r == null ? null : [{ x: (r % COLS) * T + T / 2, y: Math.floor(r / COLS) * T + T / 2 }];
  }
  return s;
}
function spawnStrollers() {
  strollers = [];
  if (!strolls()) return; // (Elfhome has its own people, not Wrenford's peasants)
  roadsOf();
  const mx = strollMax();
  strollRoads = roadList.filter(r => (r % COLS) * T + T / 2 < mx);
  if (!strollRoads.length) return;
  strollDark = darkness();
  const n = strollWant();
  for (let i = 0; i < n; i++) strollers.push(newStroller(false));
}
// how many should be out: all by day, none once it's properly dark (indoors by about half past seven,
// out again from about a quarter to six); the old 1 − darkness left some walking about well into the night
const strollWant = () => Math.round(strollN() * Math.max(0, Math.min(1, 1 - darkness() * 1.6)));
const STROLL_HOME_MS = 20000; // one still out this long after being sent home slips away (fades out)
let strollDark = 0; // darkness when the crowd was last counted: a jump (sleep, a story's clock) recounts at once
function updateStrollers(dt) {
  if (!strolls() || !strollRoads.length) {
    strollers = [];
    return;
  }
  // how many should be out: fewer as the light goes; the extra ones head home, new ones come out of doors
  if (Math.abs(darkness() - strollDark) > 0.3 && !(FieldB && FieldB.active())) {
    spawnStrollers(); // the clock jumped (a night's sleep, a story's evening): the street as it should be now
    return;
  }
  strollT -= dt;
  if (strollT <= 0) {
    strollT = 1.5 + Math.random() * 2;
    strollDark = darkness();
    const want = strollWant(),
      out = strollers.filter(s => !s.home);
    // everyone over the count heads home at once (one at a time left the street busy long after dark)
    for (let k = out.length - want; k > 0; k--) {
      const s = out.splice(Math.floor(Math.random() * out.length), 1)[0],
        ds = strollDoors();
      s.homeBy = performance.now() + STROLL_HOME_MS;
      s.speed *= 1.3; // hurrying home
      if (ds.length) {
        const d = ds.sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
        s.home = d;
        const from = roadIdx(s.x, s.y),
          to = nearestRoad(d.x, d.y);
        s.path = (roadSet.has(from) && to != null && roadPath(from, to)) || [];
        s.path.push({ x: d.x, y: d.y });
        s.wait = 0;
      } else s.home = { x: s.x, y: s.y };
    }
    if (out.length < want && !(FieldB && FieldB.active())) strollers.push(newStroller(true));
  }
  const now = performance.now();
  for (const s of strollers) {
    if (s.home && now > s.homeBy) {
      s.fade -= dt * 1.5; // too far from a door: slips away down a side lane
      if (s.fade <= 0) s.gone = true;
      continue;
    }
    s.fade = Math.min(1, s.fade + dt * 1.5);
    if (s.greet && now - s.greetAt > 2600) s.greet = null;
    const dw = Math.hypot(wiz.x - s.x, (wiz.y - s.y) * 1.3);
    if (
      !s.greet &&
      dw < STROLL.greetR &&
      now - s.greetAt > STROLL.greetGap &&
      !strollers.some(o => o.greet) &&
      !busy &&
      el.say.hidden &&
      Math.random() < dt * 1.2
    ) {
      const L = MAP.greet && MAP.greet.length ? MAP.greet : GREET;
      s.greet = L[Math.floor(Math.random() * L.length)];
      s.greetAt = now;
      if (!s.moving) s.face = wiz.x > s.x ? 1 : -1;
    }
    if (!s.path || !s.path.length) {
      if (s.home) {
        s.gone = true;
        continue;
      } // in through the door
      s.moving = false;
      s.wait -= dt;
      if (s.wait > 0) continue;
      s.wait = Math.random() < 0.35 ? 2 + Math.random() * 5 : 0.3 + Math.random(); // now and then a longer stop, to look about
      const from = roadIdx(s.x, s.y);
      const near = strollRoads.filter(r => {
        const d = Math.hypot((r % COLS) * T - s.x, Math.floor(r / COLS) * T - s.y);
        return d > T * 4 && d < T * 16;
      });
      const to = near[Math.floor(Math.random() * near.length)];
      s.path = roadSet.has(from) && to != null ? roadPath(from, to) : null;
      if (!s.path) {
        const r = nearestRoad(s.x, s.y);
        s.path = r == null ? [] : [{ x: (r % COLS) * T + T / 2, y: Math.floor(r / COLS) * T + T / 2 }];
      }
      continue;
    }
    const p = s.path[0],
      dx = p.x - s.x,
      dy = p.y - s.y,
      len = Math.hypot(dx, dy);
    if (len < 6) {
      s.path.shift();
      continue;
    }
    const step = Math.min(len, s.speed * dt);
    s.x += (dx / len) * step;
    s.y += (dy / len) * step;
    s.moving = true;
    s.walk += dt * 5;
    if (Math.abs(dx) > 3) s.face = dx > 0 ? 1 : -1;
    if (s.home && s.path.length === 1 && len < 30) s.fade = Math.min(s.fade, len / 30); // stepping indoors
  }
  strollers = strollers.filter(s => !s.gone);
}
function drawStroller(s, t) {
  const img = s.img;
  if (!img.complete || !img.naturalWidth) return;
  const h = s.h,
    w = (h * img.naturalWidth) / img.naturalHeight,
    bob = s.moving ? Math.abs(Math.sin(s.walk)) * 2.5 : 0;
  ctx.save();
  ctx.globalAlpha = s.fade;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(s.x, s.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(s.x, s.y - bob);
  if (s.face < 0) ctx.scale(-1, 1);
  if (s.moving) ctx.rotate(Math.sin(s.walk) * 0.025); // a little sway as they walk
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
}
// greetings are drawn last (over buildings and the night) at a fixed size on screen, not in world
// pixels: zoomed out on a phone a 9 px world font came out about 5 px and couldn't be read
const GREET_PX = 15; // the bubble's text size on screen
function drawGreetings(cw) {
  for (const s of strollers) {
    if (!s.greet || !s.img.naturalWidth) continue;
    const a = Math.max(0, Math.min(1, (2600 - (performance.now() - s.greetAt)) / 400)) * s.fade;
    if (a <= 0) continue;
    const k = 1 / zoom,
      fs = GREET_PX * k; // screen px → world units
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `${fs.toFixed(2)}px Cinzel, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(s.greet).width + 12 * k,
      bh = fs + 10 * k;
    const bx = Math.max(cam.x + tw / 2 + 4 * k, Math.min(cam.x + cw - tw / 2 - 4 * k, s.x)),
      by = Math.max(cam.y + bh + 4 * k, s.y - s.h - 6 * k); // keep it on screen
    ctx.fillStyle = 'rgba(250,240,215,0.95)';
    ctx.strokeStyle = 'rgba(60,40,20,0.85)';
    ctx.lineWidth = 1.5 * k;
    ctx.beginPath();
    ctx.rect(bx - tw / 2, by - bh, tw, bh);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5 * k, by);
    ctx.lineTo(bx + 5 * k, by);
    ctx.lineTo(bx, by + 6 * k);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2810';
    ctx.fillText(s.greet, bx, by - bh / 2);
    ctx.restore();
  }
}
