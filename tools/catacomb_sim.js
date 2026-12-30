#!/usr/bin/env node
// The Ossuary Crusade?: scripted squads play each mission many times (js/catacomb_engine.js).
//   node tools/catacomb_sim.js [games] [careless,careful]
// careless: everyone walks straight to the goal and never turns. careful: knights stop to bear down
// on what's in their light, turn to face what's at their side or back, the Censer burns ghosts that come
// close, and at the goal each knight faces his own corridor.
// Targets (docs/catacomb-design.md, Build order 5): careless loses missions 2+ most of the time, careful
// wins about 60-70%, with knights lost.
'use strict';
const E = require('../js/catacomb_engine.js');
const DT = 0.05;

// the way from a tile with the longest open run of floor (where a ghost would come from)
function openDir(S, x, y) {
  let best = 0,
    bl = -1;
  E.DIRS.forEach(([dx, dy], d) => {
    let n = 0;
    while (n < 12 && E.walkable(S, x + dx * (n + 1), y + dy * (n + 1))) n++;
    if (n > bl) {
      bl = n;
      best = d;
    }
  });
  return best;
}
// free floor tiles nearest a point, by walking distance
function nearTiles(S, x0, y0, n) {
  const W = S.W,
    out = [],
    q = [[x0, y0]],
    seen = new Set([y0 * W + x0]);
  for (let h = 0; h < q.length && out.length < n; h++) {
    const [x, y] = q[h];
    if (E.walkable(S, x, y)) out.push([x, y]);
    for (const [dx, dy] of E.DIRS) {
      const nx = x + dx,
        ny = y + dy;
      const t = E.tileAt(S, nx, ny);
      if (seen.has(ny * W + nx) || !(E.walkable(S, nx, ny) || t === 'O')) continue;
      seen.add(ny * W + nx);
      q.push([nx, ny]);
    }
  }
  return out;
}
// the Lamplit Way: the next brazier is the unlit one nearest the lance (or home once all burn)
function lightPosts(S, mem) {
  const order = ['halloran', 'cuthwin', 'ysmay', 'mary', 'you'];
  let tiles;
  if (S.translateAt != null) {
    const L = S.anchor;
    const cx = Math.round(L.reduce((s, p) => s + p[0], 0) / L.length),
      cy = Math.round(L.reduce((s, p) => s + p[1], 0) / L.length);
    tiles = nearTiles(S, cx, cy, 5).map(([x, y]) => [x, y, 0]);
  } else {
    let b = mem.b && !mem.b.lit ? mem.b : null;
    if (!b) {
      const live = E.living(S);
      const cx = live.reduce((s, k) => s + k.x, 0) / live.length,
        cy = live.reduce((s, k) => s + k.y, 0) / live.length;
      b = S.braziers
        .filter(b => !b.lit)
        .sort((a, c) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(c.x - cx, c.y - cy))[0];
      mem.b = b;
    }
    // the Censer beside it, the rest round him watching the ways in
    const t = nearTiles(S, b.x, b.y, 7).filter(([x, y]) => Math.abs(x - b.x) + Math.abs(y - b.y) >= 1);
    tiles = t.slice(0, 5).map(([x, y]) => [x, y, openDir(S, x, y)]);
  }
  const P = {};
  order.forEach((id, i) => (P[id] = tiles[Math.min(i, tiles.length - 1)]));
  return P;
}

// the Sealed Ossuary: work the ways nearest the lance first. The cracked one is Halloran's (Holy Fire from the
// gallery), the rest get a sealer in the doorway's corridor and guards in the gallery facing along it
function homePosts(S) {
  const L = S.anchor;
  const cx = Math.round(L.reduce((s, p) => s + p[0], 0) / L.length),
    cy = Math.round(L.reduce((s, p) => s + p[1], 0) / L.length);
  return nearTiles(S, cx, cy, 5).map(([x, y]) => [x, y, 0]);
}
const SEALERS = ['cuthwin', 'ysmay', 'you', 'mary'];
function wardPosts(S, mem) {
  const order = ['halloran', 'cuthwin', 'ysmay', 'mary', 'you'];
  const P = {};
  if (S.translateAt != null) {
    const t = homePosts(S);
    order.forEach((id, i) => (P[id] = t[i]));
    return P;
  }
  const live = E.living(S);
  const hal = live.find(k => k.role === 'censer' && k.charges > 0);
  let w = mem.w && !mem.w.closed && !(mem.w.cracked && !hal && S.seals) ? mem.w : null;
  if (!w) {
    const cx = live.reduce((s, k) => s + k.x, 0) / live.length,
      cy = live.reduce((s, k) => s + k.y, 0) / live.length;
    // a door only if there's a seal for it (the cracked one needs fire, or else it's the one to hold)
    const open = S.ways.filter(w => !w.closed && (w.cracked ? hal || !S.seals : S.seals));
    const pool = open.length ? open : S.ways.filter(w => !w.closed);
    w = pool.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0];
    mem.w = w;
  }
  mem.sealer = SEALERS.find(id => live.some(k => k.id === id));
  const gy = w.y + 3; // the gallery under the doorway's corridor
  const g = [
    [w.x - 1, gy, 3],
    [w.x + 1, gy, 1],
    [w.x, gy, 0],
    [w.x - 2, gy, 3],
    [w.x + 2, gy, 1]
  ].filter(([x, y]) => E.walkable(S, x, y));
  const burn = w.cracked && hal;
  const work = burn ? null : [w.x, w.y + 1, 0];
  let gi = 0;
  for (const id of order) {
    if (burn && id === 'halloran') P[id] = [w.x, gy, 0];
    else if (!burn && id === mem.sealer) P[id] = work;
    else P[id] = g[gi++ % g.length];
  }
  // the cracked one burnt from the gallery: nobody stands at its foot
  if (burn)
    for (const id of order)
      if (id !== 'halloran' && P[id][0] === w.x && P[id][1] === gy) P[id] = g[gi++ % g.length];
  mem.burn = burn ? w : null;
  return P;
}

// Bells for the Living: the leader (whoever the villagers follow) walks them home up the middle a step at a
// time, waiting for the slowest; two knights hold the side passages at each junction the column passes, one walks
// behind the last villager facing back, and the Censer behind him
function distFrom(S, from) {
  const W = S.W,
    d = new Int32Array(W * S.H).fill(1e6),
    q = [];
  for (const [x, y] of from) {
    d[y * W + x] = 0;
    q.push([x, y]);
  }
  for (let h = 0; h < q.length; h++) {
    const [x, y] = q[h];
    for (const [dx, dy] of E.DIRS) {
      const nx = x + dx,
        ny = y + dy;
      if (!E.walkable(S, nx, ny) || d[ny * W + nx] <= d[y * W + x] + 1) continue;
      d[ny * W + nx] = d[y * W + x] + 1;
      q.push([nx, ny]);
    }
  }
  return d;
}
const landDist = S => distFrom(S, S.anchor);
// give each slot the nearest free knight (so nobody walks through the others to get there)
function assign(S, ids, slots, P) {
  const free = ids.slice();
  for (const sl of slots) {
    if (!free.length) break;
    const k = free
      .map(id => E.living(S).find(k => k.id === id))
      .sort(
        (a, b) =>
          Math.abs(a.x - sl[0]) + Math.abs(a.y - sl[1]) - Math.abs(b.x - sl[0]) - Math.abs(b.y - sl[1])
      )[0];
    P[k.id] = sl;
    free.splice(free.indexOf(k.id), 1);
  }
  for (const id of free) P[id] = slots[slots.length - 1];
}
function rescuePosts(S, mem, bot) {
  const live = E.living(S);
  const P = {};
  const ids = live.map(k => k.id);
  if (S.translateAt != null) {
    // the landing tiles furthest from its mouth that no villager has taken
    const taken = new Set(S.folk.filter(f => f.state === 'safe').map(f => (f.target || [f.x, f.y]).join()));
    const ls = S.anchor.filter(p => !taken.has(p.join()));
    const dm = p => Math.abs(p[0] - 15) + Math.abs(p[1] - 17);
    ls.sort((a, b) => dm(b) - dm(a));
    assign(
      S,
      ids,
      ls.slice(0, ids.length).map(([x, y]) => [x, y, 0]),
      P
    );
    return P;
  }
  const act = E.activeFolk(S);
  if (bot === 'careless') {
    const t = S.found ? homePosts(S) : nearTiles(S, 15, 6, 6);
    ids.forEach((id, i) => (P[id] = t[i % t.length]));
    return P;
  }
  const W = S.W;
  if (!mem.dl) mem.dl = landDist(S);
  if (!mem.dc) mem.dc = distFrom(S, [[15, 6]]);
  const dl = mem.dl,
    dc = mem.dc;
  const count = {};
  for (const f of act) count[f.lead] = (count[f.lead] || 0) + 1;
  let leader = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  if (!leader || !ids.includes(leader)) {
    // not found yet (or their knight fell): whoever's nearest the crypt goes for them
    leader = live.slice().sort((a, b) => dc[a.y * W + a.x] - dc[b.y * W + b.x])[0].id;
  }
  const rest = ids.filter(id => id !== leader);
  const L = live.find(k => k.id === leader);
  // two hold the way ahead (the junction by the landing), two the way behind (the crypt, then the column's tail)
  if (!mem.roles || mem.roles.lead !== leader) {
    const byCrypt = rest.slice().sort((a, b) => {
      const ka = live.find(k => k.id === a),
        kb = live.find(k => k.id === b);
      return dc[ka.y * W + ka.x] - dc[kb.y * W + kb.x];
    });
    mem.roles = { lead: leader, back: byCrypt.slice(0, 2), front: byCrypt.slice(2) };
  }
  const back = mem.roles.back.filter(id => ids.includes(id)),
    front = mem.roles.front.filter(id => ids.includes(id));
  const put = (list, slots) => list.forEach((id, i) => (P[id] = slots[Math.min(i, slots.length - 1)]));
  const allPast = act.every(f => f.y >= 17);
  put(
    front,
    allPast
      ? homePosts(S).slice(3)
      : [
          [14, 16, 3],
          [16, 16, 1]
        ]
  );
  if (!S.found) {
    P[leader] = [15, 6, 0];
    put(back, [
      [14, 8, 3],
      [16, 8, 1]
    ]);
    return P;
  }
  // the leader: a step toward the landing once the last villager is close behind him
  const far = Math.max(0, ...act.map(f => Math.abs(f.x - L.x) + Math.abs(f.y - L.y)));
  const end = [17, 18, 0];
  if (L.x === end[0] && L.y === end[1]) P[leader] = end;
  else if (far > act.length + 2) P[leader] = [L.x, L.y, L.dir];
  else {
    const nb = E.DIRS.map(([dx, dy], d) => [L.x + dx, L.y + dy, d])
      .filter(([x, y]) => E.walkable(S, x, y) && x >= 14 && x <= 17)
      .sort((a, b) => dl[a[1] * W + a[0]] - dl[b[1] * W + b[0]])[0];
    P[leader] = dl[L.y * W + L.x] <= 1 || !nb ? end : [nb[0], nb[1], 2];
  }
  // the way behind: the crypt's side passages while they're in it, the first junction while they pass it, then
  // the tiles behind the last of them, facing back
  if (act.some(f => f.y <= 7))
    put(back, [
      [12, 4, 3],
      [18, 4, 1]
    ]);
  else if (act.some(f => f.y <= 9))
    put(back, [
      [14, 8, 3],
      [16, 8, 1]
    ]);
  else {
    const last = act.slice().sort((a, b) => dl[b.y * W + b.x] - dl[a.y * W + a.x])[0];
    const slots = [];
    let at = last ? [last.x, last.y] : [L.x, L.y];
    for (let n = 0; n < 2; n++) {
      const nb = E.DIRS.map(([dx, dy], d) => [at[0] + dx, at[1] + dy, d]).filter(
        ([x, y]) => E.walkable(S, x, y) && !E.folkAt(S, x, y) && dl[y * W + x] > dl[at[1] * W + at[0]]
      )[0];
      if (!nb) break;
      slots.push([nb[0], nb[1], nb[2]]);
      at = nb;
    }
    put(back, slots.length ? slots : homePosts(S).slice(3));
  }
  return P;
}

// where each knight stands at the goal, and which way he faces
function posts(S, mem, bot) {
  if (S.M.kind === 'rescue') return rescuePosts(S, mem || {}, bot);
  if (S.M.kind === 'light') return lightPosts(S, mem || {});
  if (S.M.kind === 'ward') return wardPosts(S, mem || {});
  if (S.M.kind === 'hold') {
    const [cx, cy] = [15, 15];
    return {
      mary: [cx, cy - 1, 0],
      cuthwin: [cx + 1, cy, 1],
      ysmay: [cx - 1, cy, 3],
      you: [cx, cy + 1, 2],
      halloran: [cx, cy, 0]
    };
  }
  const [sx, sy] = S.shrineAt;
  return {
    cuthwin: [sx, sy, 3],
    mary: [sx + 1, sy - 1, 3],
    you: [sx + 1, sy + 1, 3],
    ysmay: [sx - 1, sy, 3],
    halloran: [sx + 2, sy, 3]
  };
}

// the way a knight should face for the nearest threat within 6 steps that no other knight's light covers
function threatDir(S, k, reach) {
  reach = reach || 6;
  const things = E.coldSpots(S)
    .map(s => [s.x, s.y])
    .concat(S.ghosts.map(g => [g.x, g.y]));
  if (!things.length) return null;
  const W = S.W,
    first = new Map(),
    q = [[k.x, k.y, -1, 0]],
    seen = new Set([k.y * W + k.x]);
  for (let h = 0; h < q.length; h++) {
    const [x, y, d0, n] = q[h];
    if (n > reach) break;
    if (n > 0 && things.some(([tx, ty]) => tx === x && ty === y)) {
      const covered = E.living(S).some(o => o !== k && o.cone && o.cone.includes(y * W + x));
      if (!covered) return d0;
    }
    E.DIRS.forEach(([dx, dy], d) => {
      const nx = x + dx,
        ny = y + dy,
        t = E.tileAt(S, nx, ny);
      if (t === '#' || E.solid(S, nx, ny) || seen.has(ny * W + nx)) return;
      if (t === 'B' && n > 0) return;
      seen.add(ny * W + nx);
      q.push([nx, ny, d0 < 0 ? d : d0, n + 1]);
    });
  }
  return null;
}

function think(S, bot, mem) {
  const P = posts(S, mem, bot);
  for (const k of E.living(S)) {
    const [px, py, pf] = P[k.id];
    const there = k.x === px && k.y === py;
    if (bot === 'careless') {
      // everyone heads for the middle of the goal and stops wherever he ends up
      if (S.M.kind === 'light' || S.M.kind === 'ward' || S.M.kind === 'rescue') {
        if (k.script) continue;
        if (S.M.kind === 'ward') wardWork(S, k, mem, there);
        if (!there && !k.path.length && !k.mv && !k.turn) go(S, k, px, py);
        continue;
      }
      const [gx, gy] = S.M.kind === 'hold' ? [15, 15] : S.shrineAt;
      if (!mem['went' + k.id]) mem['went' + k.id] = E.order(S, k.id, { type: 'move', x: gx, y: gy });
      continue;
    }
    if (k.script) continue;
    // careful: turn to what's touching you from the side or back
    const near = S.ghosts.find(g => Math.abs(g.x - k.x) + Math.abs(g.y - k.y) === 1);
    if (near) {
      const d = E.DIRS.findIndex(([dx, dy]) => dx === near.x - k.x && dy === near.y - k.y);
      if (d !== k.dir && !k.turn) {
        E.order(S, k.id, { type: 'stop' });
        E.order(S, k.id, { type: 'face', dir: d });
      }
      continue;
    }
    // mark a Wailer in his light to lay it first
    if (k.role !== 'censer') {
      const w = S.ghosts.find(g => g.kind === 'wailer' && k.cone && k.cone.includes(g.y * S.W + g.x));
      if (w && k.mark !== w.id) E.order(S, k.id, { type: 'mark', ghost: w.id });
    }
    // the Censer burns ghosts that come close to anyone
    // (in the Sealed Ossuary he keeps a charge for the cracked roof)
    const spare = S.ways.some(w => w.cracked && !w.closed) ? 1 : 0;
    if (k.role === 'censer' && k.charges > spare) {
      const g = S.ghosts.find(
        g =>
          E.living(S).some(o => Math.abs(o.x - g.x) + Math.abs(o.y - g.y) <= 3) &&
          E.holyFireOk(S, k, g.x, g.y) &&
          !S.fires.some(f => Math.abs(f.x - g.x) + Math.abs(f.y - g.y) <= 1)
      );
      if (g) E.order(S, k.id, { type: 'holyfire', x: g.x, y: g.y });
    }
    // hold still and bear down while something's in the light
    if (k.target != null && k.role !== 'censer' && !(S.translateAt != null && !E.inAnchor(S, k))) {
      if (k.path.length) {
        mem[k.id] = 1;
        E.order(S, k.id, { type: 'stop' });
      }
      continue;
    }
    // a cold spot or ghost closing on a corridor nobody's watching: face it (what the Reliquary is for)
    const threat = threatDir(S, k, S.M.kind === 'light' && !there ? 4 : 6);
    const homeward = S.translateAt != null && !E.inAnchor(S, k);
    if (threat != null && !homeward && (there || S.M.kind === 'light' || mem['halt' + k.id] > S.t)) {
      if (k.path.length) E.order(S, k.id, { type: 'stop' });
      if (threat !== k.dir && !k.turn) E.order(S, k.id, { type: 'face', dir: threat });
      mem['halt' + k.id] = S.t + 1.5;
      continue;
    }
    if (S.M.kind === 'ward' && wardWork(S, k, mem, there)) continue;
    if (!there) {
      // a new post (the next brazier, or home) sends him there even mid-walk
      const goal = k.path.length ? k.path[k.path.length - 1] : -1;
      if ((!k.path.length && !k.mv && !k.turn) || (goal >= 0 && goal !== py * S.W + px)) go(S, k, px, py, pf);
    } else if (k.dir !== pf && !k.turn && !k.target) E.order(S, k.id, { type: 'face', dir: pf });
  }
  // Mary: Radiant when ghosts are close and unseen, Rally when the bar's low (the bot never pauses, so never)
  const m = S.knights.find(k => k.role === 'preceptor' && k.alive && !k.home);
  if (
    bot === 'careful' &&
    m &&
    m.radiant &&
    E.coldSpots(S).filter(s => Math.hypot(s.x - m.x, s.y - m.y) < 5).length >= 2
  )
    E.order(S, 'mary', { type: 'radiant' });
}

// walk somewhere
const go = (S, k, x, y, face) => E.order(S, k.id, { type: 'move', x, y, face });

// the Sealed Ossuary's work at a post: the sealer seals, Halloran brings the cracked roof down
function wardWork(S, k, mem, there) {
  if (S.translateAt != null || !there) return false;
  if (mem.burn && k.role === 'censer') {
    if (E.holyFireOk(S, k, mem.burn.x, mem.burn.y) && !E.ghostAt(S, mem.burn.x, mem.burn.y) && !k.target)
      E.order(S, k.id, { type: 'holyfire', x: mem.burn.x, y: mem.burn.y });
    return false;
  }
  if (k.id === mem.sealer && mem.w && !mem.w.closed && S.seals && !mem.w.cracked) {
    if (!k.sealAt) E.order(S, k.id, { type: 'seal', x: mem.w.x, y: mem.w.y });
    return true;
  }
  return false;
}

// play one game with a bot; returns the finished state
function play(mi, bot, seed, onStep) {
  const S = E.newGame(mi, { seed });
  const mem = {};
  let next = 0;
  while (S.phase === 'play' && S.t < 900) {
    if (S.t >= next) {
      think(S, bot, mem);
      next = S.t + 0.25;
    }
    E.step(S, DT);
    if (onStep) onStep(S);
  }
  return S;
}
module.exports = { play, think, posts };
if (require.main !== module) return;

const games = +process.argv[2] || 200;
const bots = (process.argv[3] || 'careless,careful').split(',');
for (let mi = 0; mi < E.MISSIONS.length; mi++)
  for (const bot of bots) {
    let won = 0,
      lost = 0,
      time = 0,
      timeouts = 0,
      laid = 0;
    for (let g = 0; g < games; g++) {
      const S = play(mi, bot, 1000 + g);
      if (S.phase === 'play') timeouts++;
      if (S.phase === 'won') {
        won++;
        lost += S.result.lost;
      }
      time += S.t;
      laid += S.laid || 0;
    }
    console.log(
      (E.MISSIONS[mi].name + ' / ' + bot).padEnd(36),
      'won ' + ((100 * won) / games).toFixed(1) + '%',
      ' knights lost in a win ' + (won ? (lost / won).toFixed(2) : '-'),
      ' time ' + (time / games).toFixed(0) + ' s',
      ' laid ' + (laid / games).toFixed(1),
      timeouts ? ' (' + timeouts + ' ran out of time)' : ''
    );
  }
