// The walkable Delve's crew (docs/companion-quests-design.md, job 4): the dwarves of the hold that was, by
// name and trade, walking the layers js/delve_map.js builds. By day each works at their own spots (the miners
// at the faces, the mason at the bench, the brewer at the still…) with now and then a walk to the dining hall;
// from SHIFT.end to SHIFT.start they go to bed and sleep there (a dwarf with no bed curls up by their work).
// One whose shift is on another layer walks to the stair and goes; one coming the other way walks in from it.
// Each is a map person (role 'delve_crew', `dw` the crew entry) that js/explore.js draws and talks to; this
// file moves them and gives them a line from the Ledger: their newest grudge, else something of their trade.
(function (root) {
  'use strict';
  const dlg = Dialogue.book('delve-crew'); // the words: dialogue/delve-crew.md
  const DT = 128; // a Delve tile in world px (DelveMap.TILE × 64)
  const SHIFT = { start: 6 * 60, end: 22 * 60 }; // the day shift, in minutes since midnight
  const SPEED = [34, 46];
  const WORK_S = [5, 12]; // seconds at one spot before moving to the next
  const MEAL = 0.15; // the chance the next walk is to the dining hall

  const TRADE = {
    miner: 'Miner',
    mason: 'Mason',
    farmer: 'Farmer',
    brewer: 'Brewer',
    smith: 'Smith',
    keeper: 'Tavern keeper',
    soldier: "Thane's soldier",
    bonesetter: 'Bonesetter',
    runesmith: 'Runesmith',
    engraver: 'Engraver',
    carpenter: 'Carpenter'
  };
  const SAY = {
    miner: dlg.list('SAY.miner'),
    mason: dlg.list('SAY.mason'),
    farmer: dlg.list('SAY.farmer'),
    brewer: dlg.list('SAY.brewer'),
    smith: dlg.list('SAY.smith'),
    keeper: dlg.list('SAY.keeper'),
    soldier: dlg.list('SAY.soldier'),
    bonesetter: dlg.list('SAY.bonesetter'),
    runesmith: dlg.list('SAY.runesmith'),
    engraver: dlg.list('SAY.engraver'),
    carpenter: dlg.list('SAY.carpenter')
  };
  const GRUDGE = {
    'Went hungry': dlg('GRUDGE.Went_hungry'),
    'Not a drop of ale in the hold': dlg('GRUDGE.Not_a_drop_of_ale_in_the_hold'),
    'Slept on the cold floor': dlg('GRUDGE.Slept_on_the_cold_floor'),
    'Ate off the floor like a goblin': dlg('GRUDGE.Ate_off_the_floor_like_a_goblin'),
    'The roof came down': dlg('GRUDGE.The_roof_came_down'),
    'Saw Durin struck down': dlg('GRUDGE.Saw_Durin_struck_down'),
    'Nursed a wound with nobody to tend it': dlg('GRUDGE.Nursed_a_wound_with_nobody_to_tend_it')
  };
  const ASLEEP = dlg.list('ASLEEP.snores');

  const hash = s => {
    let h = 0;
    for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
  };
  const dayShift = clock => clock >= SHIFT.start && clock < SHIFT.end;
  // where a crew entry belongs on this layer now: a spot, or null (on another layer)
  function want(d, z, day) {
    if (day) return d.day === z && d.work.length ? d.work[0] : null;
    return d.night === z ? d.bed : null;
  }

  // the map's people: one per crew entry on this layer (shown or not)
  function place(map, api) {
    if (!map.crew || !map.delve) return [];
    const z = map.delve.z,
      day = dayShift(api.clock());
    return map.crew.map(d => {
      const at = want(d, z, day),
        n = {
          role: 'delve_crew',
          dw: d,
          src: null, // not drawn until their figure is painted (below)
          scale: 0.72,
          x: at ? at[0] : 0,
          y: at ? at[1] : 0,
          face: hash(d.name) & 1 ? 1 : -1,
          path: [],
          wait: Math.random() * WORK_S[1],
          speed: SPEED[0] + Math.random() * (SPEED[1] - SPEED[0]),
          walk: 0,
          moving: false,
          fade: 1,
          spot: 0,
          gone: !at,
          asleep: !day && !!at
        };
      Promise.resolve(api.dwarfSprite(d)).then(src => (n.src = src));
      return n;
    });
  }

  // a path along the hold's floor (Delve tiles, BFS) from (x0, y0) to (x1, y1), in world px
  function path(map, x0, y0, x1, y1) {
    const F = map.delve.floor,
      W = F[0].length,
      H = F.length;
    const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && F[y][x] === '1';
    const s = [Math.floor(x0 / DT), Math.floor(y0 / DT)],
      e = [Math.floor(x1 / DT), Math.floor(y1 / DT)];
    if (!ok(...s) || !ok(...e)) return [{ x: x1, y: y1 }];
    const prev = new Map([[s[1] * W + s[0], -1]]),
      q = [s];
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      if (x === e[0] && y === e[1]) break;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const nx = x + dx,
          ny = y + dy;
        if (ok(nx, ny) && !prev.has(ny * W + nx)) {
          prev.set(ny * W + nx, y * W + x);
          q.push([nx, ny]);
        }
      }
    }
    if (!prev.has(e[1] * W + e[0])) return [{ x: x1, y: y1 }];
    const out = [{ x: x1, y: y1 }];
    for (let c = prev.get(e[1] * W + e[0]); c !== -1 && c !== s[1] * W + s[0]; c = prev.get(c))
      out.unshift({
        x: ((c % W) + 0.5) * DT + (Math.random() - 0.5) * 40,
        y: (Math.floor(c / W) + 0.5) * DT + (Math.random() - 0.5) * 30
      });
    return out;
  }
  // the way to another layer: the stair down or up towards it (else the gate, else any way out)
  function wayTo(map, n, z) {
    const E = map.delve.exits;
    if (!E.length) return null;
    const best =
      E.find(e => e[2] === z) ||
      E.find(e => (z > map.delve.z ? e[2] > map.delve.z : e[2] < map.delve.z && e[2] >= 0)) ||
      E[0];
    return [best[0], best[1]];
  }

  let lastDay = null,
    lastClock = null;
  // the clock jumped (a night's sleep, a load, a story's evening): everyone straight to where they'd be now
  function settle(npcs, map, z, day) {
    for (const n of npcs) {
      if (!n.dw) continue;
      const at = want(n.dw, z, day);
      Object.assign(n, { path: [], leaving: false, moving: false, gone: !at, asleep: !day && !!at, fade: 1 });
      if (at) [n.x, n.y] = at;
    }
  }
  // move everyone: called every frame by js/explore.js with this layer's people
  function tick(dt, npcs, map, api) {
    if (!map || !map.delve) return;
    const z = map.delve.z,
      day = dayShift(api.clock());
    const c = api.clock(),
      jump = lastClock !== null && (c - lastClock + 1440) % 1440 > 60;
    lastClock = c;
    if (jump) {
      settle(npcs, map, z, day);
      lastDay = day;
      return;
    }
    const turned = lastDay !== null && lastDay !== day;
    lastDay = day;
    for (const n of npcs) {
      if (!n.dw) continue;
      const d = n.dw,
        at = want(d, z, day);
      if (turned) {
        n.asleep = false;
        n.hurry = 1.6; // the shift's over (or starting): off they go, briskly
        n.spot = 0;
        if (at && n.gone) {
          // coming in from where they were: the stair from that layer, or the gate
          const from = wayTo(map, n, day ? d.night : d.day) || at;
          Object.assign(n, { gone: false, x: from[0], y: from[1], fade: 0 });
          n.path = path(map, n.x, n.y, at[0], at[1]);
        } else if (at) n.path = path(map, n.x, n.y, at[0], at[1]);
        else if (!n.gone) {
          const to = wayTo(map, n, day ? d.day : d.night);
          n.path = to ? path(map, n.x, n.y, to[0], to[1]) : [];
          n.leaving = true;
        }
      }
      if (n.gone) continue;
      n.fade = Math.min(1, n.fade + dt * 1.5);
      if (!n.path.length) {
        n.moving = false;
        if (n.leaving) {
          n.leaving = false;
          n.gone = true;
          continue;
        }
        n.hurry = 0;
        if (!day) {
          n.asleep = !!at; // in bed (or curled up by the work)
          continue;
        }
        if (n.talking) continue;
        n.wait -= dt;
        if (n.wait > 0) continue;
        n.wait = WORK_S[0] + Math.random() * (WORK_S[1] - WORK_S[0]);
        const meals = map.delve.meals || [];
        let to;
        if (meals.length && Math.random() < MEAL) to = meals[Math.floor(Math.random() * meals.length)];
        else {
          n.spot = (n.spot + 1) % d.work.length;
          to = d.work[n.spot];
        }
        if (to) n.path = path(map, n.x, n.y, to[0] + (Math.random() - 0.5) * 20, to[1]);
        continue;
      }
      const p = n.path[0],
        dx = p.x - n.x,
        dy = p.y - n.y,
        len = Math.hypot(dx, dy);
      if (len < 5) {
        n.path.shift();
        continue;
      }
      const step = Math.min(len, n.speed * (n.hurry || 1) * dt);
      n.x += (dx / len) * step;
      n.y += (dy / len) * step;
      n.moving = true;
      n.walk += dt * 5;
      if (Math.abs(dx) > 2) n.face = dx > 0 ? 1 : -1;
      if (n.leaving && n.path.length === 1 && len < 40) n.fade = Math.min(n.fade, len / 40);
    }
  }
  function reset() {
    lastDay = null;
    lastClock = null;
  }

  function title(n) {
    return n.dw.name + ', ' + (TRADE[n.dw.trade] || 'Delver');
  }
  // what they say: asleep, a snore; else their newest grudge in their own words, or a line of their trade
  function line(n) {
    const d = n.dw,
      h = hash(d.name);
    if (n.asleep) return ASLEEP[h % ASLEEP.length];
    const g = d.grudges.length && d.grudges[(h >> 3) % d.grudges.length];
    if (g && h % 2) {
      if (GRUDGE[g]) return GRUDGE[g];
      if (/^Mourning /.test(g)) return dlg('line.i-still-think-of-their', { g: g.slice(9) });
      return dlg('line.its-in-the-ledger', { g });
    }
    const L = SAY[d.trade] || SAY.miner;
    return L[h % L.length];
  }
  function talk(n, api) {
    n.talking = true;
    n.moving = false;
    api.showDialog(title(n), line(n), [
      ...(/smith$/.test(n.dw.trade) && !n.asleep && api.mendChoices ? api.mendChoices() : []), // broken armour
      { label: n.asleep ? dlg('talk.let-them-sleep') : dlg('talk.good-day'), fn: () => (n.talking = false) }
    ]);
    setTimeout(() => (n.talking = false), 15000);
  }

  root.DelveCrew = { place, tick, talk, title, line, reset, SHIFT, dayShift };
})(typeof window !== 'undefined' ? window : globalThis);
