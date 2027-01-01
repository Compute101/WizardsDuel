// How the Stoneheart Delve's craft rooms are dressed: which props stand where in a workshop, a forge and so on,
// for the Delve's own screen (js/mine_art.js) and the finished hold you walk (js/delve_map.js), so that a room
// looks the same in both. Only for show: js/mine_engine.js knows nothing of it. Runs in Node too.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.DelveDressing = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const hash = (x, y, k) => {
    let h = (x * 374761393 + y * 668265263 + (k || 0) * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // back: stood against a wall behind; side: anywhere else beside a wall; bits: what litters the floor.
  // Each is [piece, how much of the tile's width]. Nothing here looks like loose goods waiting to be hauled
  const DRESS = {
    workshop: {
      back: [
        ['chainHoist', 1],
        ['amWeaponRack', 0.94]
      ],
      side: [
        ['blocks1', 0.92],
        ['crate5', 0.66],
        ['ropeCoils', 0.78],
        ['blocks1', 0.8],
        ['barrel3', 0.58]
      ],
      bits: ['#b9b0a4', '#8f867b']
    },
    carpentry: {
      back: [
        ['timberStack', 1],
        ['amWeaponRack', 0.94]
      ],
      side: [
        ['timberStack', 1],
        ['planksPile', 0.9],
        ['barrel3', 0.58],
        ['ropeCoils', 0.78],
        ['crate5', 0.66]
      ],
      bits: ['#d9a866', '#b8864a']
    },
    brewery: {
      back: [
        ['amAleTap', 0.86],
        ['jarShelf', 1],
        ['amAleBarrels', 0.98]
      ],
      side: [
        ['amAleBarrels', 0.98],
        ['sacks', 0.9],
        ['washtub', 0.88],
        ['barrel3', 0.6]
      ],
      bits: ['#cfa94e']
    },
    kitchen: {
      back: [
        ['cupboard', 0.86],
        ['herbs', 0.98],
        ['jarShelf', 1]
      ],
      side: [
        ['pantry', 1],
        ['washtub', 0.86],
        ['sacks', 0.88],
        ['barrel3', 0.58]
      ]
    },
    forge: {
      back: [
        ['bellowsGreat', 1],
        ['amWeaponRack', 0.96],
        ['crucibleHoist', 1]
      ],
      side: [
        ['amCartCoal', 0.94],
        ['slagHeap3', 0.9],
        ['amOreCrates', 0.84],
        ['barrel3', 0.58]
      ],
      bits: ['#1d1917', '#3a2a22']
    },
    runehall: {
      back: [
        ['amOreCabinet', 0.9],
        ['crystalDisplay', 1]
      ],
      side: [
        ['lectern', 0.72],
        ['bookPile', 0.7],
        ['strongbox', 0.8],
        ['readingDesk', 0.96]
      ]
    }
  };
  const ROUND = [
    [0, -1],
    [-1, 0],
    [1, 0],
    [0, 1]
  ];
  const key = (x, y) => x + ',' + y;
  // how many separate pieces a set of free tiles is in
  function pieces(free) {
    const left = new Set(free);
    let n = 0;
    for (const k0 of free) {
      if (!left.delete(k0)) continue;
      n++;
      const q = [k0];
      while (q.length) {
        const [x, y] = q.pop().split(',').map(Number);
        for (const [dx, dy] of ROUND) if (left.delete(key(x + dx, y + dy))) q.push(key(x + dx, y + dy));
      }
    }
    return n;
  }
  // nothing over what the player needs to see or is about to build
  const bare = t =>
    t.b || t.dr || t.wl || t.dn || t.pr || t.p || t.sr || t.cr || t.dm || t.lv || t.g || t.wa >= 0.05;
  // what stands on each tile of one craft room, into `out`: 'x,y' → 'type:back:n', 'type:side:n' or 'type:bits'.
  // tiles: its [x, y]s; at(x, y): any tile, or null. Every way in stays open, and the floor left free stays in one
  // piece with the bench beside it, so the room can always be walked
  function room(type, id, tiles, at, out) {
    const D = DRESS[type];
    if (!D || !tiles.some(([x, y]) => at(x, y).fb)) return;
    const mine = new Set(tiles.map(([x, y]) => key(x, y))),
      isFloor = (x, y) => !!at(x, y) && at(x, y).k === 'f',
      floor = tiles.filter(([x, y]) => isFloor(x, y)),
      free = new Set(floor.filter(([x, y]) => !at(x, y).fu).map(([x, y]) => key(x, y))),
      benches = floor.filter(([x, y]) => at(x, y).fu),
      reached = ([x, y]) => ROUND.some(([dx, dy]) => free.has(key(x + dx, y + dy)));
    const whole = pieces(free);
    let back = Math.floor(hash(id, 7, 1) * 97),
      side = Math.floor(hash(id, 7, 2) * 97);
    for (const [x, y] of floor) {
      const t = at(x, y),
        k = key(x, y);
      if (t.fu || bare(t)) continue;
      out.set(k, type + ':bits');
      const wall = ROUND.map(([dx, dy]) => !isFloor(x + dx, y + dy)),
        wayIn = ROUND.some(([dx, dy]) => isFloor(x + dx, y + dy) && !mine.has(key(x + dx, y + dy)));
      if (wayIn || !wall.includes(true)) continue;
      free.delete(k);
      if (!free.size || pieces(free) > whole || !benches.every(reached)) {
        free.add(k);
        continue;
      }
      if (wall[0]) out.set(k, type + ':back:' + (back++ % D.back.length));
      else out.set(k, type + ':side:' + (side++ % D.side.length));
    }
  }

  return { DRESS, room };
});
