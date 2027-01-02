// The Stoneheart Delve in Node: plays a scripted plan and prints how the crew got on.
// node tools/mine_sim.js [days] [seed]
const M = require('../js/mine_engine.js');
const days = +process.argv[2] || 6,
  seed = +process.argv[3] || 7;
const S = M.newGame(seed),
  gy = Math.floor(M.LH / 2);
// HARD=1: the stern Delve (adults); the crew is let grow, the levy paid, and a warrior posted at the gate
const HARD = process.env.HARD === '1';
M.setHard(S, HARD);
// A main gallery east from the gate, with every room set back from it behind a one-tile doorway (where the
// script hangs its doors): north, a pillared dining hall, a kitchen, a forge and a tavern, the Great Hall and
// the barracks behind them; south, four bedrooms and a dormitory, a stockpile, a brewery, the mason's
// workshop and an infirmary.
const dig = (x0, y0, x1 = x0, y1 = y0) => M.designate(S, 'dig', x0, y0, x1, y1);
dig(3, gy - 1, 31, gy);
dig(6, gy - 7, 14, gy - 3); // dining hall
dig(10, gy - 2, 10, gy - 2);
for (const [x, y] of [
  [8, gy - 6],
  [12, gy - 6],
  [8, gy - 4],
  [12, gy - 4]
])
  M.designate(S, 'pillar', x, y, x, y);
dig(16, gy - 4, 18, gy - 3); // kitchen
dig(17, gy - 2);
dig(22, gy - 4, 25, gy - 3); // forge
dig(23, gy - 2);
dig(27, gy - 4, 31, gy - 3); // tavern
dig(29, gy - 2);
dig(17, gy - 12, 26, gy - 7); // the Great Hall (10 × 6, 60 tiles, enough for its second star), up a passage from the gallery
dig(20, gy - 6, 20, gy - 2);
dig(28, gy - 12, 30, gy - 7); // barracks, through a door from the Great Hall
dig(27, gy - 8);
for (let k = 0; k < 4; k++) {
  const x = 3 + k * 4;
  dig(x, gy + 2, x + 2, gy + 3); // bedrooms
  dig(x + 1, gy + 1);
}
dig(4, gy + 4); // the dormitory, behind the first bedroom
dig(3, gy + 5, 13, gy + 6);
dig(19, gy + 1, 22, gy + 6); // stockpile (open to the gallery: it needs no door)
dig(24, gy + 2, 27, gy + 3); // brewery
dig(25, gy + 1);
dig(24, gy + 5, 27, gy + 7); // workshop, through a door from the stockpile
dig(23, gy + 6);
dig(29, gy + 2, 31, gy + 4); // infirmary
dig(30, gy + 1);
dig(3, gy - 4, 4, gy - 3); // a carpenter's shop, off the gallery by the gate
dig(3, gy - 2);
const plan = [
  [0.8, () => M.designate(S, 'room:carpentry', 3, gy - 4, 4, gy - 3)],
  [0.4, () => M.designate(S, 'room:workshop', 24, gy + 5, 27, gy + 7)],
  [0.6, () => M.designate(S, 'room:stockpile', 19, gy + 1, 22, gy + 6)],
  ...[0, 1, 2, 3].map(k => [0.9, () => M.designate(S, 'room:bedroom', 3 + k * 4, gy + 2, 5 + k * 4, gy + 3)]),
  [1.0, () => M.designate(S, 'room:dorm', 3, gy + 5, 13, gy + 6)],
  [1.1, () => M.designate(S, 'room:dining', 6, gy - 7, 14, gy - 3)],
  [1.2, () => M.designate(S, 'smooth', 5, gy - 8, 15, gy - 2)],
  [1.3, () => M.designate(S, 'room:brewery', 24, gy + 2, 27, gy + 3)],
  [1.4, () => M.designate(S, 'room:kitchen', 16, gy - 4, 18, gy - 3)],
  [1.5, () => M.designate(S, 'room:forge', 22, gy - 4, 25, gy - 3)],
  [1.6, () => M.designate(S, 'room:tavern', 27, gy - 4, 31, gy - 3)],
  [1.7, () => M.designate(S, 'room:infirmary', 29, gy + 2, 31, gy + 4)],
  [2.0, () => M.designate(S, 'room:greathall', 17, gy - 12, 26, gy - 7)],
  [2.2, () => M.designate(S, 'room:barracks', 28, gy - 12, 30, gy - 7)]
];
// every room the plan will make, read back from its calls, so the farms keep off them
const planned = [];
for (const p of plan) {
  const m = /room:\w+', ([^)]*)\)/.exec(p[1].toString());
  if (m) planned.push(m[1].split(',').map(v => eval(v.replace(/k/g, '0'))));
}
for (let k = 0; k < 4; k++) planned.push([3 + k * 4, gy + 2, 5 + k * 4, gy + 3]);
// a planned room the stair has come up through (the deep spot can lie under the plan): a player would put
// it somewhere else, so it's dug fresh off the gallery further east, the gallery run on to reach it
let spareX = 33;
function elsewhere(f) {
  const m = /room:(\w+)', ([^)]*)\)/.exec(f.toString()),
    [x0, y0, x1, y1] = m[2].split(',').map(v => eval(v.replace(/k/g, '0'))),
    w = Math.abs(x1 - x0) + 1,
    h = Math.abs(y1 - y0) + 1,
    nx = spareX;
  spareX += w + 1;
  dig(31, gy - 1, nx + w, gy);
  dig(nx, gy + 2, nx + w - 1, gy + 1 + h);
  dig(nx, gy + 1);
  planned.push([nx, gy + 2, nx + w - 1, gy + 1 + h]);
  return () => M.designate(S, 'room:' + m[1], nx, gy + 2, nx + w - 1, gy + 1 + h);
}
const deepCut = {};
const noWell = process.env.NOWELL === '1';
const noArms = process.env.NOARMS === '1'; // NOARMS=1: the Thane's soldiers never come; DRAFT=1: two miners are drafted too // NOWELL=1: never sink a well (meltwater only)
if (noArms) S.soldiersCame = true;
let readyDay = null;
let logged = 0;
for (let s = 0; s < days * M.DAY; s += 1) {
  for (const p of plan)
    if (!p.done && s >= p[0] * M.DAY && s % 20 === 0) {
      const r = p[1]();
      if (!r || r.ok !== false) p.done = 1;
      else if (/stair/.test(r.why || '')) p[1] = elsewhere(p[1]);
    }
  // like a player: follow any ore in sight, cut a passage to the deep spot once it's known (or to where
  // Durin will find it), and the stair down as soon as the quota allows; then the same on the next layer
  if (s % 30 === 5) {
    const z = S.depth;
    S.tiles.forEach((t, i) => {
      // ore in sight, and loam too until there's a farm
      const want = t.o && (t.o !== 'soil' || !S.rooms.some(r => r.type === 'farm'));
      if (t.s && t.k === 'r' && want && !t.d && !t.sr && M.layerOf((i / M.W) | 0) >= 0) {
        const x = i % M.W,
          y = (i / M.W) | 0;
        if (
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ].some(([a, b]) => M.isFloor(S, x + a, y + b))
        )
          M.designate(S, 'dig', x, y, x, y);
      }
    });
    // a well: dig out damp stone in sight beside the workings, then sink one on the first damp floor
    if (!noWell && !S.tiles.some(t => t.wl || t.b === 'well')) {
      // damp floor the crew can walk to (a sleeping hollow's floor is damp sometimes too, but out of reach)
      const g = S.gate[0],
        reach = M.distMap(S, g % M.W, (g / M.W) | 0).dist;
      const wet = S.tiles.findIndex(
        (t, i) => t.k === 'f' && t.s && t.dm && !t.vd && !t.fu && reach[i] >= 0 && !S.gate.includes(i)
      );
      if (wet >= 0) M.designate(S, 'build:well', wet % M.W, (wet / M.W) | 0, wet % M.W, (wet / M.W) | 0);
      else
        S.tiles.forEach((t, i) => {
          const x = i % M.W,
            y = (i / M.W) | 0;
          if (
            t.s &&
            t.k === 'r' &&
            t.dm &&
            !t.d &&
            !t.sr &&
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ].some(([a, b]) => M.isFloor(S, x + a, y + b))
          )
            M.designate(S, 'dig', x, y, x, y);
        });
    }
    const dc = S.deep[z];
    if (dc != null && !deepCut[z] && (z > 0 || s > M.DAY * 2.5)) {
      deepCut[z] = 1;
      const dx = dc % M.W,
        dy = (dc / M.W) | 0,
        from = z ? S.links[z - 1][1] : M.idx(3, gy),
        fx = from % M.W,
        fy = (from / M.W) | 0;
      // an L: along the row, then up or down to the spot's side
      M.designate(S, 'dig', Math.min(fx, dx), fy, Math.max(fx, dx), fy);
      M.designate(S, 'dig', dx, Math.min(fy, dy + 2), dx, Math.max(fy, dy + 2));
    }
    if (!M.stairWhy(S, z) && !M.stairOf(S, z)) M.cutStair(S, z);
  }
  // like a player who has seen the blue shimmer: early on day 1, a passage to the nearest damp patch on
  // the Topstone, for the well (an L from the main gallery, along its row and then up or down)
  if (!noWell && s === Math.round(M.DAY * 0.3)) {
    let best = -1,
      bd = 1e9;
    S.tiles.forEach((t, i) => {
      const x = i % M.W,
        y = (i / M.W) | 0;
      if (!t.dm || M.layerOf(y) !== 0 || t.vd || t.pk) return;
      const d = Math.abs(y - gy) + Math.max(0, x - 31) + Math.max(0, 3 - x);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) {
      const bx = best % M.W,
        by = (best / M.W) | 0,
        cx = Math.max(3, Math.min(31, bx));
      M.designate(S, 'dig', Math.min(cx, bx), by, Math.max(cx, bx), by);
      M.designate(S, 'dig', cx, Math.min(gy, by), cx, Math.max(gy, by));
    }
  }
  // with DRAFT=1, two miners take up arms on day 1 as well (the smith forges their hammers once there's bronze)
  if (
    process.env.DRAFT === '1' &&
    s === Math.round(M.DAY) &&
    !S.dwarves.some(d => d.drafted && d.trade !== 'soldier')
  )
    for (const d of S.dwarves.filter(d => d.trade === 'miner').slice(0, 2)) M.draft(S, d.id, true);
  // Durin binds whatever's awake and within his reach, when he can (NOBIND=1: never)
  if (process.env.NOBIND !== '1' && s % 10 === 5 && !S.durin.bind && !S.durin.down) {
    const f = S.foes.find(q => q.state === 'awake' && q.hp > 0 && !M.bindWhy(S, q));
    if (f) M.bind(S, f.id);
  }
  // answer the letters: take every specialist and kin, and others while the crew is under 16 (NOAPPS=1: none)
  if (process.env.NOAPPS !== '1' && S.apps && S.apps.length && s % 20 === 10)
    for (const a of S.apps.slice())
      if (
        a.kin ||
        M.SPECIAL[a.trade] ||
        S.dwarves.length + (S.coming || []).length < (HARD ? M.crewMax(S) : 16)
      )
        M.acceptApp(S, a.id);
  if (HARD && s % 60 === 30) {
    if (M.levyReady(S)) M.payLevy(S);
    const w = S.dwarves.filter(d => d.drafted);
    if (w.length > 2 && !w.some(M.posted)) M.post(S, w[0].id, S.gate[0]);
  }
  // trade with a caravan: sell gems, gold, silver and spare gear; buy food and ale when short
  if (S.caravan && s % 30 === 20) {
    for (const k of ['gems', 'gold', 'silver', 'heartsilver'])
      while ((S.stock[k] || 0) > 2 && M.trade(S, k, 1).ok);
    for (const k of ['copper', 'tin']) while ((S.stock[k] || 0) > 12 && M.trade(S, k, 1).ok);
    const crew = S.dwarves.length;
    while ((S.stock.food || 0) < crew * 3 && M.trade(S, 'food', 1, true).ok);
    while ((S.stock.ale || 0) < crew * 2 && M.trade(S, 'ale', 1, true).ok);
  }
  // a door on every way into a room (the way a player would, before it can earn a second star)
  if (s % 30 === 15)
    for (const r of S.rooms)
      for (const i of M.roomOpenings(S, r))
        M.designate(S, 'build:door', i % M.W, (i / M.W) | 0, i % M.W, (i / M.W) | 0);
  // a farm wherever soil got dug out, and a brewery once there's room
  if (s % 30 === 0) {
    S.tiles.forEach((t, i) => {
      if (t.k === 'f' && t.o === 'soil' && !t.r) {
        const x = i % M.W,
          y = (i / M.W) | 0;
        // not where the plan's own rooms are meant to go
        if (!planned.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1))
          M.designate(S, 'room:farm', x, y, x, y);
      }
    });
  }
  // timber: a grove on any damp floor that isn't spoken for; props under a cracking roof; a flood or a
  // breach: do what Durin says
  if (s % 30 === 25) {
    S.tiles.forEach((t, i) => {
      const x = i % M.W,
        y = (i / M.W) | 0;
      if (t.k === 'f' && t.dm && !t.r && !t.wl && !t.b && !S.gate.includes(i) && S.tiles.some(u => u.wl))
        if (!planned.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1))
          M.designate(S, 'room:grove', x, y, x, y);
      if (t.k === 'f' && t.cr > 0 && !t.b && !t.pr && !t.fu) M.designate(S, 'build:prop', x, y, x, y);
    });
    if (S.alert && !S.alert.asked) M.durinSays(S);
  }
  M.tick(S, 1);
  // when the hold could feed soldiers (they may have come sooner, if a hollow woke)
  if (s % 30 === 0 && readyDay == null) {
    const R = M.soldiersReady(S);
    if (R.farm && R.well && R.brewery) readyDay = M.dayOf(S);
  }
}
const eye = M.notePatterns(S).eye;
const dug = S.tiles.filter(t => t.k === 'f').length,
  left = S.tiles.filter(t => t.d).length;
console.log(`day ${M.dayOf(S)}: dug ${dug}, still marked ${left}, items lying ${S.items.length}`);
console.log('stock', JSON.stringify(S.stock));
console.log('rooms', S.rooms.map(r => r.type + ':' + M.roomStars(S, r) + '★').join(' '));
console.log(
  'depth',
  S.depth + 1,
  'quota',
  M.quotaOf(S, S.depth)
    .map(q => q.kind + ' ' + q.got + '/' + q.need)
    .join(', '),
  'well',
  S.tiles.some(t => t.wl),
  'bound',
  S.bound || 0,
  'runes',
  (S.stock.rune || 0) + '/' + (S.stock.silverrune || 0),
  'cave-ins',
  S.caveIns || 0,
  'dead',
  S.dead
    .map(
      d =>
        d.name + (d.warrior ? ' ⚔' : '') + ' ' + d.trade + ' d' + d.day + ' (' + d.how.split(' on ')[0] + ')'
    )
    .join(', ') || 'none',
  'elementals slain',
  S.foeKills || 0,
  'props',
  S.tiles.filter(t => t.pr > S.t).length,
  'floods',
  (S.pockets || [])
    .filter(p => p.open)
    .map(p => p.kind)
    .join(',') || 'none',
  'wet',
  (S.wet || []).length,
  'reliefs',
  S.reliefs || 0,
  'rallies',
  S.rallies || 0
);
console.log(
  'doors',
  S.tiles.filter(t => t.dr).length,
  'open ways in',
  S.rooms.reduce((n, r) => n + M.roomOpenings(S, r).length, 0)
);
console.log(
  'eye',
  eye.score,
  JSON.stringify(Object.fromEntries(Object.entries(eye.parts).map(([k, v]) => [k, +v.toFixed(2)]))),
  'waste',
  eye.waste,
  'patterns',
  eye.patterns.join(',')
);
for (const d of S.dwarves)
  console.log(
    ' ',
    d.name.padEnd(22),
    d.trade.padEnd(7),
    M.levelOf(d).name.padEnd(10),
    'grudges',
    d.grudges.length,
    'needs',
    Object.values(d.needs)
      .map(v => v | 0)
      .join('/'),
    '|',
    d.act,
    d.pick ? '| ' + d.pick.kind + ' pick ' + d.pick.uses : '',
    d.hurt ? '| hurt' : ''
  );
console.log(
  'soldiers',
  S.soldiersCame ? 'came day ' + (S.soldiersT / M.DAY + 1).toFixed(1) : 'not yet',
  '· farm, well and brewery ready',
  readyDay ? 'day ' + readyDay : 'never'
);
const ren = M.renown(S);
console.log(
  'crew',
  S.dwarves.length,
  'arrived',
  S.arrived || 0,
  'owed',
  (S.owed || []).length,
  'trades',
  Object.entries(S.dwarves.reduce((m, d) => ((m[d.trade] = (m[d.trade] || 0) + 1), m), {}))
    .map(([k, n]) => k + ' ' + n)
    .join(', '),
  'renown',
  ren.total,
  'tier',
  ren.tier,
  ren.parts.map(p => p[0] + ' ' + p[1]).join('; ')
);
console.log(
  'assays',
  Object.entries(S.assays || {})
    .map(([z, a]) => 'L' + (+z + 1) + ' ' + a.total + '★ ' + JSON.stringify(a.stars))
    .join(' | ') || 'none',
  'traded',
  S.traded || 0,
  'credit',
  S.credit || 0
);
console.log('log tail:');
S.log.slice(-14).forEach(l => console.log('  d' + (Math.floor(l.t / M.DAY) + 1), l.msg));
// --canon <file>: write the finished hold's canon snapshot (what js/delve_map.js builds the walkable Delve from)
const ci = process.argv.indexOf('--canon');
if (ci > 0) {
  const c = M.canon(S),
    txt = JSON.stringify(c);
  require('fs').writeFileSync(process.argv[ci + 1], txt);
  console.log(
    'canon',
    Object.keys(c.tiles).length,
    'tiles,',
    c.rooms.length,
    'rooms,',
    (txt.length / 1024).toFixed(1),
    'KB',
    '(the live save',
    (JSON.stringify(S).length / 1024).toFixed(1),
    'KB)'
  );
}
if (HARD)
  console.log(
    'hard: crew',
    S.dwarves.length + '/' + M.crewMax(S),
    'renown',
    M.renown(S).total,
    'threat',
    M.threat(S),
    'sent',
    S.sent || 0,
    'levies',
    S.levies || 0,
    'missed',
    S.levyMiss || 0,
    'thieves slain',
    S.thieves || 0,
    'got away',
    S.stolen || 0
  );
