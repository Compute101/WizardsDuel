// The wayside inns on Albra's roads (js/explore_road.js has their people): one layout for all four, the
// user's idea, with small changes per inn. A road runs west to east through a hamlet; the inn stands on its
// north side with its yard, sign and well in front, a gable-end stable and paddock to one side (the side
// changes), cottages beside it and the backs of more across the road. Each inn adds its own touch:
//   eynham       the Swan: a bridge town on the Hollow (the river crosses the east end, a stone bridge over it)
//   lantern      the Last Lantern: deep woods on every side, the great lantern by the door, a dirt road
//   copperhythe  the Smelter's Arms: slag heaps and ore carts, smelter glow, ash-grey ground
//   chepstead    the Wheatsheaf: a market town's yard full of other people's wagons, a stall, cobbles
//   vargsdelve   the Delvers' Hall: a Varg mining town under Anvilmoot, a pithead crane, ore carts and spoil
//                heaps, the foot of the Moot Stair (the road east climbs to the hold)
// Exits at both ends of the road open the world map (to:'world'); spawns west / east (js/explore.js
// tripArrive picks the side you came from). The map is `safe` (no Echoes, no fights in its rooms) with a
// few strollers, and `wayside` names the inn, so js/explore.js makes its tavern's door the taproom
// (the fixed room 'wayInn').
'use strict';
const { MapBuilder, T, P } = require('./builder');

const INNS = {
  eynham: {
    name: 'Eynham',
    seed: 4411,
    road: 'R',
    style: 'slate',
    stable: 'W',
    river: true,
    lore: [
      'The Swan',
      "A long, low inn with a white swan painted on the board, and a toll-keeper's bell by the bridge that rings whenever anyone crosses without paying. Abner Pruett keeps it; the beds are clean and the ale comes downriver from Wrenford."
    ]
  },
  lantern: {
    name: 'The Last Lantern',
    seed: 5523,
    road: 'D',
    style: 'moss',
    stable: 'E',
    woods: true,
    lore: [
      'The Last Lantern',
      "The last roof on the West Road before the elf-wood. A great brass lantern hangs by the door and burns all night, every night; the landlady says it's for travellers, and for whatever else walks the road after dark, so it knows someone is awake."
    ]
  },
  copperhythe: {
    name: 'Copperhythe',
    seed: 6637,
    road: 'D',
    style: 'char',
    stable: 'W',
    slag: true,
    lore: [
      "The Smelter's Arms",
      "Soot on every sill and a smelter's roar from up the valley that never stops. The Smelter's Arms keeps beds for the ore carters and for anyone bound up the Anvil Path to the holds, and its fire, like the smelters', hasn't gone out in thirty years."
    ]
  },
  chepstead: {
    name: 'Chepstead',
    seed: 7741,
    road: 'R',
    style: 'sand',
    stable: 'E',
    market: true,
    lore: [
      'The Wheatsheaf',
      "A big coaching inn where the Ore Road meets the spill road, its yard full of other people's wagons and other people's guards. A sheaf of wheat over the door, a ledger on the bar, and Gilden money in every pocket."
    ]
  },
  vargsdelve: {
    name: "Varg's Delve",
    seed: 8853,
    road: 'D',
    style: 'slate',
    stable: 'E',
    pit: true,
    lore: [
      "The Delvers' Hall",
      'A Varg longhouse turned inn, its roof-beams carved with wolves and picks. Miners off the shift sit three to a bench and dice for the next round; the keeper is a grey-muzzled Varg who came over the Wolf Sea forty years ago and never went back. The beds are wolfskin and warm.'
    ]
  }
};

const LORE_COMMON = {
  well: ['The Well', 'Deep and cold. A tin cup hangs from the windlass on a chain, for anyone passing.'],
  stable: [
    'The Stable',
    "Stalls for a dozen horses, a hayloft over them and an ostler's boy asleep in the straw. A night's stabling is sixpence."
  ],
  milestone: ['Milestone', ''],
  cross: [
    'The Market Cross',
    "Worn smooth by a thousand market days. Eynham's tolls and fair days are cut into its base, and someone has added, more recently, NO SPILL SOLD HERE."
  ],
  lantern: [
    'The Great Lantern',
    'Brass and thick old glass, taller than you, its wick trimmed every evening by the landlady herself. Moths batter it all night. So, she says, do other things.'
  ],
  slag: ['Slag Heap', 'Glassy black waste from the smelters, still warm on the side that faces the sun.'],
  wagons: [
    'Wagons in the Yard',
    "Ore carts from Hollowmere, spill wagons with iron-bound strongboxes, a Gilden factor's covered wagon with the house mark painted over. Each has a guard who watches the others."
  ],
  bridge: [
    'Eynham Bridge',
    'Stone, old, and tolled: a copper a foot, a silver a wheel. The Hollow runs under it, slow and black, down from Wrenford toward Hollowmere.'
  ],
  river: [
    'The Hollow',
    'Slow, black water, wide here and quiet, on its way east to Hollowmere and the dead city.'
  ]
};
// Varg's Delve's own (only on its map)
const PIT_LORE = {
  pithead: [
    'The Pithead',
    'A crane over the shaft, a winding drum and a bell. The Varg dig copper and tin for the dwarves above and sell it to them by the cartload; the dwarves say the Varg dig like badgers, and mean it kindly.'
  ],
  spoil: [
    'Spoil Heap',
    'Grey rock from the levels below, picked over twice for ore and once more by the children.'
  ],
  stair: [
    'The Moot Stair',
    'The road east climbs out of the town in cut steps and hairpins, up the mountain to Anvilmoot. Badger riders come down it at a trot; carters go up it at a crawl.'
  ]
};
const MILESTONE = {
  eynham: '"WRENFORD 9 · HOLLOWMERE 10." Someone has chalked a swan under it.',
  lantern: '"WRENFORD 9 · MORIQUENDE 9." Below, in fresh chalk: "STAY ON THE ROAD."',
  copperhythe: '"HOLLOWMERE 11 · STONEDEEP 5, BY THE ANVIL PATH." The last word is underlined twice.',
  chepstead: '"HOLLOWMERE 9 · GILDEN 10." Someone has scratched a little purse beside Gilden.',
  vargsdelve:
    '"COPPERHYTHE 4 · ANVILMOOT 4, BY THE MOOT STAIR." A wolf\'s head is cut beside it, and a badger\'s under that.'
};

function wayside(rects, id) {
  const I = INNS[id];
  const m = new MapBuilder(rects, { id: 'inn_' + id, name: I.name, cols: 32, rows: 22, seed: I.seed });
  const { W, H, cols: COLS, rows: ROWS } = m;
  m.wayside = id;
  m.safe = true;
  m.stroll = { n: 4 };
  m.flow = 'S';
  m.lore = Object.assign({ tavern: I.lore }, LORE_COMMON, {
    milestone: ['Milestone', MILESTONE[id]]
  });
  const RIVER = I.river ? { c0: 25, c1: 26 } : null;
  const ROAD0 = 12; // the road's two rows, 12 and 13
  const road = I.road;

  // ── ground ──
  m.fill(0, ROAD0, COLS - 1, ROAD0 + 1, road);
  m.fill(10, 9, 21, ROAD0 - 1, 'D'); // the inn yard
  if (I.slag) m.wornPatches(40);
  m.wornPatches(20);
  if (I.slag)
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(m.r() * COLS),
        y = Math.floor(m.r() * ROWS);
      if (m.k[y][x] === 'G' || m.k[y][x] === 'd') m.k[y][x] = m.r() < 0.6 ? 'e' : 'a';
    }
  if (RIVER) m.fill(RIVER.c0, 0, RIVER.c1, ROWS - 1, 'W');

  // ── the inn and its yard ──
  const STREET_N = ROAD0 * T - 6,
    STREET_S = (ROAD0 + 2) * T + 4,
    INN_X = 16 * T;
  m.place('tavern', INN_X, 9 * T - 6, { lore: 'tavern' });
  m.place('signTavern', INN_X + 170, 9 * T + 20);
  m.place('well', INN_X - 220, 10 * T + 40, { lore: 'well' });
  m.place('benchPlain', INN_X + 120, 10 * T + 30);
  m.place('barrelsTrio', INN_X + 230, 9 * T + 40);
  if (I.woods) m.place('lanternPost', INN_X - 120, 9 * T + 30, { lore: 'lantern' });
  else m.place('lamp3', INN_X - 120, 9 * T + 20);
  // the great lantern's light, and a hearth glow at the inn's door
  m.glows.push({ x: INN_X, y: 9 * T - 40, r: 200, c: '255,190,110' });
  if (I.woods) m.glows.push({ x: INN_X - 120, y: 9 * T - 20, r: 320, c: '255,210,130' });

  // the stable: a gable end, a paddock fence, a cart or a wagon
  const sx = I.stable === 'W' ? 5 * T : 27 * T - (RIVER ? 7 * T : 0),
    sdir = I.stable === 'W' ? 1 : -1;
  m.place('side' + (I.style === 'slate' ? 'Slate' : 'Terra'), sx, 10 * T, { lore: 'stable' });
  for (let i = 0; i < 4; i++) m.place('fence3', sx + sdir * (90 + i * 70), 10 * T + 60);
  m.place('cart', sx + sdir * 150, 9 * T + 10);
  m.place('logs', sx - sdir * 90, 10 * T + 20);

  // cottages beside the inn, north of the road, facing it
  const front = I.stable === 'W' ? [9 * T, 23 * T] : [8 * T, 22 * T];
  const style = k => (I.style ? k + '_' + I.style : k);
  front.forEach((x, j) => {
    if (RIVER && x > (RIVER.c0 - 2) * T) return;
    m.place(style(['house1', 'house2'][j]), x, STREET_N);
  });
  // and the backs of more across the road, south of it
  const BACK_Y = STREET_S + 80;
  const backs =
    I.style === 'slate'
      ? ['backSlate', 'backTerra1', 'backSlate']
      : ['backTerra1', 'backTerra2', 'backTerra1'];
  [5 * T, 12 * T, 19 * T].forEach((x, j) => m.place(backs[j], x, BACK_Y));

  // the milestone by the road
  m.place('post', 2 * T, STREET_N + 10, { lore: 'milestone' });

  // ── each inn's own touch ──
  if (RIVER) {
    m.placeBridge('bridgeTopStone', RIVER.c0, RIVER.c1, (ROAD0 + 1) * T, 'bridge');
    m.place('shrine', 22 * T, STREET_S + 40, { lore: 'cross' });
    m.lore.river = LORE_COMMON.river;
  }
  if (I.slag) {
    for (const [k, x, y] of [
      ['rubble9', 24 * T, 5 * T],
      ['rubble10', 26 * T, 4 * T + 30],
      ['rocks3', 28 * T, 6 * T],
      ['blocks2', 25 * T, 6 * T + 40],
      ['rubble7', 29 * T, 4 * T],
      ['gravel', 23 * T, 6 * T + 30]
    ])
      m.place(k, x, y, k === 'rubble9' ? { lore: 'slag' } : undefined);
    m.place('cartLoaded', 13 * T, 10 * T + 50);
    m.place('barrowStone', 19 * T + 40, 10 * T + 60);
    for (const x of [24 * T, 27 * T]) m.glows.push({ x, y: 4 * T, r: 260, c: '255,120,50' });
  }
  if (I.pit) {
    Object.assign(m.lore, PIT_LORE);
    // the pithead east of the inn, spoil heaps behind it, ore carts in the yard; the Moot Stair's foot
    m.place('crane', 25 * T, 6 * T + 20, { lore: 'pithead' });
    for (const [k, x, y] of [
      ['rubble9', 28 * T, 5 * T + 20],
      ['rocks3', 22 * T + 30, 5 * T],
      ['gravel', 27 * T, 7 * T + 20],
      ['rubble7', 23 * T, 7 * T]
    ])
      m.place(k, x, y, k === 'rubble9' ? { lore: 'spoil' } : undefined);
    m.place('cartLoaded', 13 * T, 10 * T + 50);
    m.place('cartLoaded', 20 * T, 10 * T + 60);
    m.place('crate3', 13 * T + 60, 9 * T + 30);
    m.place('rocks2', 29 * T, STREET_S + 40, { lore: 'stair' });
    m.glows.push({ x: 25 * T, y: 6 * T, r: 220, c: '255,200,120' });
  }
  if (I.market) {
    m.place('wagonCovered', 12 * T, 10 * T + 50, { lore: 'wagons' });
    m.place('cartLoaded', 19 * T + 40, 10 * T + 60);
    m.place('wagon', 22 * T, 9 * T + 30);
    m.place('sacksGrain', 13 * T + 70, 9 * T + 20);
    m.place('stallTools', 24 * T, STREET_S + 70);
  } else if (!I.slag && !I.pit) {
    m.place('wagon', 12 * T + 20, 10 * T + 40);
  }
  m.place('washLine1', (I.stable === 'W' ? 25 : 6) * T, BACK_Y + 120);

  // ── woods and scrub round the edge ──
  const dead = I.slag || I.pit;
  m.edgeWoods(I.woods ? 900 : 420, T * (I.woods ? 3.6 : 2.2), () =>
    dead && m.r() < 0.6 ? 'deadtree' : 'tree'
  );
  m.scatter(
    I.woods ? 160 : 110,
    [
      ['bush', 3],
      ['flowerbush', dead ? 0 : 2],
      ['stump', 2],
      ['rocks1', dead ? 4 : 1],
      ['stone', 1],
      ['tree', I.woods ? 3 : 1]
    ],
    (k, x, y) => (Math.abs(y - (ROAD0 + 1) * T) < 3 * T ? 'stone' : k)
  );

  // ── arrivals and ways out: both ends of the road lead onto the world map ──
  const ry = (ROAD0 + 1) * T + 10;
  m.spawns = { west: [100, ry], east: [W - 100, ry], start: [INN_X, ry] };
  m.exits = [
    { x: 0, y: ROAD0 * T, w: 48, h: 2 * T, label: 'The road west', to: 'world' },
    { x: W - 48, y: ROAD0 * T, w: 48, h: 2 * T, label: 'The road east', to: 'world' }
  ];
  m.greet = [
    'Mind the road after dark.',
    'Good day to you.',
    'Room at the inn, if you want it.',
    'Off to the city? Rather you than me.',
    'Fine weather for walking.'
  ];
  return m;
}
wayside.INNS = INNS;
module.exports = wayside;
