// The First Delve (Durin's quest, js/explore_durin.js, docs/companion-quests-design.md): the Stoneheart's first
// digging, sealed three hundred years ago with nine of its crew inside. Drawn here as a plan, a letter a Delve
// tile, and built by the walkable Delve's own builder (js/delve_map.js), so its stone, walls, doors and beds are
// the hold's; then dressed. The way out (the stair) leads wherever the quest found the way in (buildMap there).
//   # rock  . floor  W worked wall  E engraved wall  P pillar  D door  R rubble  ~ water  S the stair
//   c cracked roof (rocks come down if you linger)  b bed  t table  h hearth  n anvil  k keg
'use strict';
const { T } = require('./builder');
global.ExplorePieces = global.ExplorePieces || require('../../js/explore_pieces.js');
const D = require('../../js/delve_map.js');

const PLAN = [
  '######################################',
  '#############......###################',
  '###########...~~~~...####......#######',
  '######......~~~~~~~...###.......######',
  '######.####..~~~~~...###........######',
  '######.#####......####..........######',
  '#EWWWW.WWWE##.#######...........######',
  '#W...W.W..W##..########........#######',
  '#W...W.W..W###..#########.....########',
  '#W.S.D....W####..#########..##########',
  '#W...W.P..W#####..########..##########',
  '#W...W....WWDW###..#######..##########',
  '#EWWWW.P.....W####..#WEWWWDWWWEW######',
  '#####W.......W#####...D........W######',
  '#####W.P..P..D......##W.b.t.b..W######',
  '#####W.......W##...###W........W######',
  '#####WWWWDWWWW##.R.###E.b.h.b..E######',
  '#########cc###...#####W........W######',
  '########cccc##..######W.b...b..W######',
  '########.cccc..R######WWWWDWWWWW######',
  '#########cccc##########RR...R#########',
  '##########.c........##....R.##########',
  '###############............###########',
  '######################################'
];
const H = PLAN.length,
  W = PLAN[0].length;
const at = (x, y) => PLAN[y][x];
// Delve tile → world px (its middle)
const mid = (x, y) => [(x + 0.5) * 2 * T, (y + 0.5) * 2 * T];

const LORE = {
  rock: [
    'Living Rock',
    'Dug by hand, with picks that wanted sharpening every hour. You can count the strokes.'
  ],
  wall: [
    'An Old Wall',
    'Dressed in the old style, the long side out. Nobody has laid a wall this way in two hundred years.'
  ],
  engraved: [
    'A Carved Stone',
    'Knotwork, and in the middle of it a mason’s mark: a heart, with a stroke through the bottom like a root. Durin has the same one on his belt.'
  ],
  pillar: [
    'An Old Pillar',
    'Cut from the rock, not built. It has held up a mountain for three hundred years, and it isn’t tired.'
  ],
  rubble: [
    'A Fall',
    'The roof came down here a long time ago. Someone started to clear it, by hand, and stopped.'
  ],
  door: ['An Old Door', 'Stone, on a pivot. It still swings with one finger.'],
  crystal: [
    'A Crystal Seam',
    'Earth-quintessence, grown a hand deep over the old pick marks since anybody was last here.'
  ],
  prop: [
    'A Broken Prop',
    'Three hundred years old, and it went some time this week. There was a roof resting on it.'
  ],
  goods: [
    'Left Tidy',
    'Stacked by kind, square to the wall, for whoever came down next. Nobody came down next.'
  ],
  well: ['Their Well', 'Sunk by hand. The rope has gone to threads, but the water’s sweet.'],
  crack: [
    'Cracks',
    'Fresh ones, with dust still coming out of them. The roof is thinking about it. Don’t stand here.'
  ],
  water: ['Black Water', 'Quite still, and very cold. It wasn’t on any plan.'],
  bed: ['A Cot', 'Slate, and moss gone to dust. The blanket is folded at the foot, square as a book.'],
  table: ['The Table', 'Nine tallow cups on it, washed, upside down in a row.'],
  hearth: [
    'The Hearth',
    'Swept out. The last thing they burned was a chair, and there’s one leg left over, put by for tomorrow.'
  ],
  throne: ['Kael’s Seat', 'The rock has come up round it, slowly, the way it would round a tree.']
};

module.exports = rects => {
  PLAN.forEach((r, y) => {
    if (r.length !== W) throw new Error('first_delve: row ' + y + ' is ' + r.length + ' long, not ' + W);
  });
  // the plan as a kept hold of two layers, this one the lower: the builder's basalt
  const tiles = {},
    top = H + 1;
  let stair = null;
  PLAN.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '#') return;
      const t = { k: 'f' };
      if (c === 'W' || c === 'E') Object.assign(t, { k: 'w', w: 1 }, c === 'E' ? { en: 1 } : {});
      else if (c === 'P') Object.assign(t, { k: 'p', p: 1 });
      else if (c === 'R') Object.assign(t, { k: 'r', rb: 1 });
      else if (c === '~') t.wa = 1;
      else if (c === 'D') t.dr = 1;
      else if (c === 'S') stair = [x, y];
      const fu = { b: 'cot', t: 'table', h: 'hearth' }[c];
      if (fu) Object.assign(t, { fu, fb: 1 });
      tiles[(top + y) * W + x] = t;
    })
  );
  const sx = stair[0],
    sy = stair[1];
  for (let y = sy - 1; y <= sy + 1; y++)
    for (let x = sx - 1; x <= sx + 1; x++) if (tiles[(top + y) * W + x]) tiles[(top + y) * W + x].sr = 1;
  const M = D.build(
    {
      W,
      LH: H,
      STRIDE: top,
      layers: ['', 'The First Delve'],
      seed: 9311,
      tiles,
      gate: [],
      links: [[sy * W + sx, (top + sy) * W + sx]],
      rooms: [],
      crew: []
    },
    1,
    rects
  );
  const has = k => !!rects[k];
  const put = (kind, x, y, w, e) => {
    if (!has(kind)) return;
    M.objects.push([
      kind,
      Math.round(x),
      Math.round(y),
      Object.assign({ scale: +(w / rects[kind][2]).toFixed(3) }, e || {})
    ]);
  };
  // the camp's own words for its things
  for (const o of M.objects) {
    if (!o[3]) continue;
    if (/Cot|^cot/.test(o[0])) o[3].lore = 'bed';
    else if (/Table/.test(o[0])) o[3].lore = 'table';
    else if (/Hearth/.test(o[0])) o[3].lore = 'hearth';
  }
  // nobody has lit a lantern here, or the hearth, in three hundred years
  M.objects = M.objects.filter(o => o[0] !== 'amLanternPost');
  M.glows = M.glows.filter(g => g.c !== '255,150,60');
  // a fall lies on the floor it came down on
  PLAN.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === 'R')
        for (const j of [0, 1]) {
          const g = M.ground[y * 2 + j];
          M.ground[y * 2 + j] = g.slice(0, x * 2) + 'rr' + g.slice(x * 2 + 2);
        }
    })
  );
  // the cracked roof: its cracks on the floor under it (js/explore_durin.js brings it down)
  const cracks = [];
  let n = 0;
  PLAN.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const [px, py] = mid(x, y);
      if (c === 'c') {
        cracks.push([x, y]);
        put(n++ % 2 ? 'crackSmall' : 'crackWide', px, py + 34, 96, { lore: 'crack', decal: 1 });
      }
    })
  );
  // the props that were holding it, given out: the warning you can see from the door
  for (const [x, y, dx, dy] of [
    [9, 17, -40, 40],
    [11, 18, 30, 30],
    [12, 20, 34, 46]
  ]) {
    const [px, py] = mid(x, y);
    put('dvPropOld', px + dx, py + dy, 100, { lore: 'prop' });
  }
  // what the nine left, put away tidily
  for (const [k, x, y, dx, dy, w] of [
    ['dvItemBlock', 2, 7, -34, -10, 48],
    ['dvItemBlock', 2, 7, 22, -14, 44],
    ['dvItemPick', 4, 11, 36, 30, 34],
    ['dvItemPlank', 6, 14, -36, 36, 46],
    ['dvItemBucket', 30, 16, 34, 0, 32],
    ['dvItemRune', 23, 17, -40, 34, 28]
  ]) {
    const [px, py] = mid(x, y);
    put(k, px + dx, py + dy, w, { lore: 'goods' });
  }
  {
    const [px, py] = mid(9, 13);
    put('dvWell', px, py + 40, 92, { lore: 'well' });
  }
  // seams of earth-crystal light the way, thick round Kael's hollow
  for (const [x, y, dx, w] of [
    [12, 2, -30, 54],
    [21, 3, 30, 50],
    [6, 4, -36, 40],
    [15, 8, 34, 46],
    [19, 14, 10, 44],
    [25, 2, -20, 74],
    [31, 4, 30, 84],
    [23, 5, -30, 66],
    [29, 7, 34, 70],
    [30, 3, 20, 60],
    [10, 21, -20, 50],
    [24, 21, 10, 48],
    [12, 13, 30, 40]
  ]) {
    const [px, py] = mid(x, y);
    put('crystalEarth', px + dx, py - 26, w, { lore: 'crystal' });
    M.glows.push({ x: Math.round(px + dx), y: Math.round(py - 50), r: 150 + w, c: '230,170,90' });
  }
  M.lore = Object.assign(M.lore, LORE);
  M.id = 'first_delve';
  M.name = 'The First Delve';
  M.exits = []; // the quest's (buildMap)
  M.dark = 0.72;
  M.haze = '16,20,26,0.22';
  M.music = 'audio/delve/deep.mp3';
  const [stx, sty] = mid(sx, sy);
  M.spawns = {
    start: [stx + 150, sty + 10],
    stair: [stx, sty],
    camp: mid(24, 13),
    bones1: mid(23, 15),
    bones2: mid(29, 15),
    bones3: mid(26, 17),
    ledger: [mid(26, 15)[0], mid(26, 15)[1] - 20],
    tap: [mid(30, 13)[0] + 34, mid(30, 13)[1] - 34],
    kael: mid(28, 4),
    before: mid(27, 7)
  };
  // what walks here: [spot, roam in tiles, who]
  M.echoes = [
    [[8, 14], 2, [['mine_wight', 0]]],
    [
      [16, 1],
      2,
      [
        ['mine_wight', 1],
        ['mine_wight', 0]
      ]
    ],
    [[17, 14], 2, [['mine_stonewake', 0]]],
    [
      [12, 21],
      2,
      [
        ['mine_wight', 1],
        ['mine_wight', 1]
      ]
    ],
    [
      [21, 22],
      2,
      [
        ['mine_stonewake', 0],
        ['mine_wight', 0]
      ]
    ]
  ].map(([[x, y], r, foes], i) => ({
    id: 'fd' + i,
    el: 'earth',
    wild: foes[0][0] === 'mine_wight' ? 'shard-wights' : 'a stonewake',
    foes,
    x: mid(x, y)[0],
    y: mid(x, y)[1],
    r: r * 2 * T
  }));
  M.cracks = cracks;
  // the nine paved what they lived in: the stair hall, the pillared hall and the last camp
  for (const [x0, y0, x1, y1] of [
    [2, 7, 4, 11],
    [6, 7, 12, 15],
    [22, 13, 30, 18]
  ])
    for (let y = y0 * 2; y < y1 * 2 + 2; y++)
      M.ground[y] = [...M.ground[y]]
        .map((c, x) => (c === 'r' && x >= x0 * 2 && x < x1 * 2 + 2 ? 'h' : c))
        .join('');
  delete M.delve;
  delete M.crew;
  return { toJSON: () => M, ...M };
};
