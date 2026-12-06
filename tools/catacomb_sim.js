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

// where each knight stands at the goal, and which way he faces
function posts(S) {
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
function threatDir(S, k) {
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
    if (n > 6) break;
    if (n > 0 && things.some(([tx, ty]) => tx === x && ty === y)) {
      const covered = E.living(S).some(o => o !== k && o.cone && o.cone.includes(y * W + x));
      if (!covered) return d0;
    }
    E.DIRS.forEach(([dx, dy], d) => {
      const nx = x + dx,
        ny = y + dy,
        t = E.tileAt(S, nx, ny);
      if (t === '#' || seen.has(ny * W + nx)) return;
      if (t === 'B' && n > 0) return;
      seen.add(ny * W + nx);
      q.push([nx, ny, d0 < 0 ? d : d0, n + 1]);
    });
  }
  return null;
}

function think(S, bot, mem) {
  const P = posts(S);
  for (const k of E.living(S)) {
    const [px, py, pf] = P[k.id];
    const there = k.x === px && k.y === py;
    if (bot === 'careless') {
      // everyone heads for the middle of the goal and stops wherever he ends up
      const [gx, gy] = S.M.kind === 'hold' ? [15, 15] : S.shrineAt;
      if (!mem['went' + k.id]) mem['went' + k.id] = E.order(S, k.id, { type: 'move', x: gx, y: gy });
      continue;
    }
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
    // the Censer burns ghosts that come close to anyone
    if (k.role === 'censer') {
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
    const threat = threatDir(S, k);
    if (threat != null && (there || mem['halt' + k.id] > S.t)) {
      if (k.path.length) E.order(S, k.id, { type: 'stop' });
      if (threat !== k.dir && !k.turn) E.order(S, k.id, { type: 'face', dir: threat });
      mem['halt' + k.id] = S.t + 1.5;
      continue;
    }
    if (!there) {
      if (!k.path.length && !k.mv && !k.turn) E.order(S, k.id, { type: 'move', x: px, y: py, face: pf });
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
