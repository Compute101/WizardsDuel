// Anvilmoot: the greatest of the three Anvilfells holds, and the one the range is named for. Outsiders see only
// what stands outside the Great Gate (Torvi: "Nobody sees Anvilmoot. You see the gatehouse"): Gate Square under the
// cliff, with the houses and the Moot-Hall cut into the rock, the ore line looping in front of it, the smithy and the
// ore market, the cart yard, and to the west the King Badger pens (docs/badger-design.md): the stable and its
// paddock, the cub stalls, the Badgermaster's lodge and the worm farm. Up the mountain path from Copperhythe.
// The user's sheets 42–47 (pieces am*, ground g granite paving, n snowy scree, m the mountain path), cut by
// tools/cut_ruins_tileset.py; who stands where is FOLK in js/explore_folk.js.
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  gate: [
    'The Great Gate',
    'Two stone dwarves taller than a house lean on their hammers either side of a door of bronze-bound oak, worked all over in knots that never end. Braziers burn at their feet day and night. The gate is shut. Behind it, they say, the halls go down a mile.'
  ],
  moot: [
    'The Moot-Hall',
    "Where the clans of Anvilmoot meet when they can't agree, which is often. The rose window over the door is cut from a single slice of amber. Every clan's banner hangs inside, and every one is the same red."
  ],
  house: [
    'A House in the Rock',
    "A front of dressed stone on a house that goes back into the mountain. The door is a dwarf's height and a bit, and the step is worn into a dip."
  ],
  smithy: [
    'The Gate Smithy',
    "Open on three sides so the smoke can find its own way out. The anvil is older than the smith, and the smith is older than she looks. Hinges, horseshoes, and shoes for something with much bigger feet than a horse's."
  ],
  founders: [
    "The Founders' Stone",
    'Two bearded faces cut deep in a standing stone, over an anvil. The first two to strike rock here, a brother and a sister. Nobody agrees which is which, and the stone has been re-cut twice to settle it.'
  ],
  well: ['The Gate Well', "Cold enough to make your teeth ache. The rope is new; the bucket isn't."],
  stall: [
    'A Market Stall',
    'Apples from the valley, mutton pies, cheese wrapped in leaves. Everything up here comes up the mountain path on a cart, and costs it.'
  ],
  barrels: [
    'Ale',
    'Anvilmoot dark, brewed with deepcaps. It tastes of the mountain, which is to say of stone.'
  ],
  ingots: [
    'Ingots',
    'Copper and tin from the hold, stamped with the anvil, waiting for the carts down to Hollowmere.'
  ],
  crates: [
    'Ore Crates',
    'Coal in one, gold-flecked quartz in the other. Nobody is guarding them, which tells you something.'
  ],
  oreline: [
    'The Ore Line',
    'Rails of iron on oak sleepers, looping from the cart yard round in front of the gate and down the mountain. The carts run down full on their own, and come back up behind badgers.'
  ],
  cartshed: [
    'The Cart Shed',
    'Three tracks run in under the roof. The carts wait there in a row, and a board on the wall lists which seam each one is for.'
  ],
  turntable: [
    'The Turntable',
    "A great wheel of oak and iron that turns a loaded cart round, worked by a winch a dwarf can turn with one hand. You try it. You can't."
  ],
  stable: [
    'The Badger Stable',
    'Arched doors tall enough for something much bigger than a pony. Straw, a warm animal smell, and somewhere inside a deep, contented grunting.'
  ],
  stalls: [
    'The Cub Stalls',
    'Loose boxes for the sows and their cubs. A slate on each door: a name, a coat, a date, and the words "fed", "watered", "mucked" with tally marks under them.'
  ],
  lodge: [
    "The Badgermaster's Lodge",
    "A carved badger's head over the door, black and white, and a smell of liniment. Inside, the breeding book: every King Badger in Anvilmoot back nine generations."
  ],
  records: [
    'The Breeding Board',
    'Notices pinned up: "Smoke sow, two cubs, both Bluesmoke. DO NOT feed the grey one worms after dark." "Tinder boar for stud, apply at the lodge." "Who left the paddock gate open. AGAIN."'
  ],
  pen: [
    'The Paddock',
    "Stone posts and oak rails, chest-high to you and knee-high to a King Badger. They know they could walk through it. They don't."
  ],
  pool: [
    "The Badgers' Pool",
    'A spring led into a stone basin. King Badgers like to wallow. The water is full of hair.'
  ],
  trough: ['A Trough', "Scrubbed clean. A badger's tongue is as long as your arm and very thorough."],
  hay: ['A Hay Rack', 'For bedding, not eating: King Badgers eat worms. Lots of worms.'],
  muck: [
    'The Muck Heap',
    'It is exactly what it looks like. The groom has a fork in it, and an opinion about it.'
  ],
  bales: ['Straw Bales', 'Bedding for the stalls, carted up from the valley.'],
  saddle: [
    'A Saddle Frame',
    'Built for a King Badger: wide as a door, with a high back and straps for a crossbow. It weighs as much as you do.'
  ],
  harness: ['Harness', 'Collars, traces and bridles, oiled and hung. One collar is the size of a cartwheel.'],
  potions: [
    'Potions',
    'Bottles in a crate by the lodge door. The labels say things like "Cub, colic" and "Sow, temper".'
  ],
  wormshed: [
    'The Worm Shed',
    'Beds of dark earth under a roof, and in them, worms as thick as your wrist. Giant worms are what a King Badger eats. Anvilmoot farms them.'
  ],
  wormbed: [
    'A Worm Bed',
    'The earth moves. Something pink and as long as your arm turns over and goes back down.'
  ],
  bucket: ['A Bucket of Worms', "It's full. It's moving."],
  'herb:deepcap': [
    'Deepcaps',
    "Pale mushrooms come up in the spoil from the worm beds, where the earth is rich and dark. A groom's sign: PICK ONE, NOT THE LOT."
  ],
  banner: ['The Anvil Banner', 'The anvil of Anvilmoot, gold on red.'],
  terrace: [
    'The Gate Terrace',
    'A carved balustrade along the edge of Gate Square. Children sit on it and drop things on the carts.'
  ],
  pine: ['A Mountain Pine', 'Snow on its branches, and the smell of resin.']
};

module.exports = function anvilmoot(rects) {
  const m = new MapBuilder(rects, { id: 'anvilmoot', name: 'Anvilmoot', cols: 56, rows: 44, seed: 4242 });
  const { W, H } = m;
  m.lore = LORE;
  const GX = 27.5 * T; // the Great Gate's middle, and the road's

  // ── ground: alpine grass, snowy scree under the cliff, Gate Square paved in granite, the mountain path ──
  m.fill(0, 0, m.cols - 1, 5, 'n');
  m.fill(20, 7, 35, 14, 'g'); // Gate Square
  const path = (x0, y0, x1, y1) =>
    m.fill(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), 'm');
  path(27, 15, 28, m.rows - 1); // the mountain path, down to Copperhythe
  path(6, 17, 28, 18); // west, to the badger pens
  path(28, 17, 50, 18); // east, to the cart yard
  path(4, 22, 15, 29); // the paddock
  path(16, 19, 18, 22); // to the lodge
  path(11, 30, 12, 36); // down to the stalls and the worm farm
  path(4, 33, 15, 34);
  path(5, 37, 16, 42); // the worm farm
  path(41, 19, 53, 30); // the cart yard
  path(24, 19, 26, 24); // the ore market, by the path
  // snowy scree in drifts round the edge
  for (let i = 0; i < 26; i++) {
    const edge = Math.floor(m.r() * 3),
      cx =
        edge === 0
          ? Math.floor(m.r() * 4)
          : edge === 1
            ? m.cols - 1 - Math.floor(m.r() * 4)
            : Math.floor(m.r() * m.cols),
      cy = edge === 2 ? m.rows - 1 - Math.floor(m.r() * 4) : 6 + Math.floor(m.r() * (m.rows - 6)),
      rad = 1 + m.r() * 1.8;
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
      for (let x = Math.floor(cx - rad); x <= cx + rad; x++)
        if (m.at(x, y) === 'G' && (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) m.k[y][x] = 'n';
  }

  // ── the mountain: three rows of cliff behind the hold's face ──
  for (const [row, y, off] of [
    [3, 1.4 * T, 0],
    [2, 3.2 * T, 125],
    [1, 5 * T, 0],
    [0, 6.9 * T, 125]
  ]) {
    for (let x = -60 + off; x < W + 140; x += 250) {
      const k =
        row <= 1 && m.r() < 0.3 ? 'amCliffWindows' : row === 3 && m.r() < 0.2 ? 'amCliffCorner' : 'amCliff';
      m.place(k, x, y);
    }
  }
  const HY = 7.3 * T; // where the hold's face meets the ground
  m.place('amGreatGate', GX, HY + 4, { lore: 'gate' });
  m.place('amBannerPole', GX - 360, 8.3 * T, { lore: 'banner' });
  m.place('amBannerPole', GX + 360, 8.3 * T, { lore: 'banner' });
  // houses cut into the rock, and the Moot-Hall
  for (const [k, x, lore] of [
    ['amHouse1', 2.2 * T, 'house'],
    ['amHouse2', 5.8 * T, 'house'],
    ['amHouse3', 9.4 * T, 'house'],
    ['amMootHall', 14.6 * T, 'moot'],
    ['amHouse3', 39.4 * T, 'house'],
    ['amHouse1', 43 * T, 'house'],
    ['amHouse2', 46.6 * T, 'house'],
    ['amHouse3', 50.2 * T, 'house'],
    ['amHouse1', 53.8 * T, 'house']
  ])
    m.place(k, x, HY, { lore });

  // ── Gate Square ──
  m.place('amFounders', GX, 12.4 * T, { lore: 'founders' });
  m.place('amWell', 33.4 * T, 11.6 * T, { lore: 'well' });
  for (const [x, y] of [
    [20.6 * T, 9 * T],
    [34.8 * T, 9 * T],
    [20.6 * T, 14.6 * T],
    [34.8 * T, 14.6 * T]
  ])
    m.place('amLanternPost', x, y);
  m.place('amStall', 22.4 * T, 11.2 * T, { lore: 'stall' });
  m.place('amStall', 22.4 * T, 13.8 * T, { lore: 'stall' });
  m.place('amAleBarrels', 24.4 * T, 13.9 * T, { lore: 'barrels' });
  m.place('amOreCrates', 31.4 * T, 9.4 * T, { lore: 'crates' });
  m.place('amIngots', 32.6 * T, 9.3 * T, { lore: 'ingots' });
  // the terrace along its south edge, open where the path comes up
  for (const x of [21.7 * T, 25.4 * T, 29.6 * T, 33.3 * T])
    m.place('amTerrace', x, 15.4 * T, { lore: 'terrace' });

  // ── the ore line: up from the valley, round in front of the square, and back down ──
  // (track centrelines measured off the pieces: the curves' legs sit off their middles)
  const s = 0.48,
    sz = k => ({ w: rects[k][2] * s, h: rects[k][3] * s });
  const V = sz('amTrackV'),
    Hh = sz('amTrackH'),
    SE = sz('amTrackCurveSE'),
    WS = sz('amTrackCurveWS');
  const XL = 21.5 * T,
    YT = 16.5 * T,
    runs = 5;
  const seLeft = XL - 0.219 * SE.w,
    seTop = YT - 0.195 * SE.h;
  const XR = seLeft + SE.w + runs * Hh.w + 0.771 * WS.w;
  const deco = (k, x, y, lore) => m.place(k, x, y, { decal: true, scale: s, lore: lore || 'oreline' });
  deco('amTrackCurveSE', seLeft + SE.w / 2, seTop + SE.h);
  for (let i = 0; i < runs; i++) deco('amTrackH', seLeft + SE.w + (i + 0.5) * Hh.w, YT - 0.483 * Hh.h + Hh.h);
  const wsLeft = XR - 0.771 * WS.w,
    wsTop = YT - 0.225 * WS.h;
  deco('amTrackCurveWS', wsLeft + WS.w / 2, wsTop + WS.h);
  for (let y = seTop + SE.h; y < H; y += V.h) deco('amTrackV', XL, y + V.h);
  for (let y = wsTop + WS.h; y < H; y += V.h) deco('amTrackV', XR, y + V.h);
  m.place('amCartCoal', XL + 4.2 * T, YT + 14, { lore: 'oreline' });
  m.place('amCartGold', XL + 6 * T, YT + 14, { lore: 'oreline' });
  m.place('amCartCoal', XR, 24 * T, { lore: 'oreline' });

  // ── the ore market and the smithy, inside the loop ──
  m.place('amStall', 24.6 * T, 20.4 * T, { lore: 'stall' });
  m.place('amStall', 24.6 * T, 23.4 * T, { lore: 'stall' });
  m.place('amAleBarrels', 25.9 * T, 24.6 * T, { lore: 'barrels' });
  m.place('amSmithy', 34 * T, 21.4 * T, { lore: 'smithy' });
  m.place('amIngots', 31.6 * T, 22.4 * T, { lore: 'ingots' });
  m.place('amOreCrates', 36.6 * T, 22.4 * T, { lore: 'crates' });
  m.place('amBarrow', 30.6 * T, 21.8 * T);

  // ── the cart yard ──
  const shed = m.place('amCartShed', 48.5 * T, 22.5 * T, { lore: 'cartshed' });
  const ttS = rects.amTurntable[2] * 0.58,
    ttY = 28.6 * T; // the turntable's base
  m.place('amTurntable', shed.x, ttY, { decal: true, lore: 'turntable' });
  const ttRail = ttY - rects.amTurntable[3] * 0.58 * (1 - 0.519); // its rails' line
  for (const dx of [-1, 1])
    deco('amTrackH', shed.x + dx * (ttS / 2 + Hh.w / 2), ttRail - 0.483 * Hh.h + Hh.h);
  m.place('amCartGold', shed.x - ttS / 2 - Hh.w / 2, ttRail + 12, { lore: 'oreline' });
  m.place('amOreCrates', 44.6 * T, 21.6 * T, { lore: 'crates' });
  m.place('amIngots', 52.6 * T, 21.8 * T, { lore: 'ingots' });
  m.place('amBoulder2', 53.4 * T, 27 * T);

  // ── the badger pens ──
  m.place('amStable', 9.6 * T, 21.4 * T, { lore: 'stable' });
  m.place('amLodge', 17.4 * T, 21.6 * T, { lore: 'lodge' });
  m.place('amRecords', 20.2 * T, 22 * T, { lore: 'records' });
  m.place('amPotions', 15.2 * T, 22.6 * T, { lore: 'potions' });
  m.place('amBadgerPool', 5.8 * T, 24.6 * T, { lore: 'pool' });
  m.place('amWaterTrough', 9.2 * T, 23.6 * T, { lore: 'trough' });
  m.place('amFeedTrough', 12 * T, 23.6 * T, { lore: 'trough' });
  m.place('amHayRack', 14.4 * T, 25.6 * T, { lore: 'hay' });
  m.place('amBales', 5.2 * T, 28.2 * T, { lore: 'bales' });
  m.place('amMuckHeap', 14.6 * T, 28.4 * T, { lore: 'muck' });
  // the paddock's front fence, with its gate standing open
  const PY = 30 * T,
    pw = rects.amPaddock[2] * 0.62;
  for (const x of [4.6 * T, 4.6 * T + pw, 4.6 * T + 2 * pw]) m.place('amPaddock', x, PY, { lore: 'pen' });
  m.place('amPaddockGateL', 4.6 * T + 2.5 * pw + 18, PY);
  m.place('amPaddockGateR', 4.6 * T + 2.5 * pw + 150, PY);
  m.place('amPaddock', 4.6 * T + 3 * pw + 168, PY);
  m.place('amPaddockCorner', 4.6 * T + 3.5 * pw + 168 + 40, PY);
  // its sides: the wood on the west, a hedge of posts on the east (no side-on fence in the art)
  m.blocks.push({ x: 3.4 * T, y: 21.4 * T, w: 0.6 * T, h: PY - 21.4 * T });
  m.blocks.push({ x: 4.6 * T + 3.5 * pw + 168 + 60, y: 21.6 * T, w: 0.4 * T, h: PY - 21.6 * T - 20 });
  // the cub stalls, each with a pen of straw or mud in front
  [
    ['amStallShut', 5 * T],
    ['amStallOpen', 7.9 * T],
    ['amStallShut', 10.8 * T],
    ['amStallOpen', 13.7 * T]
  ].forEach(([k, x], i) => {
    m.place(k, x, 33 * T, { lore: 'stalls' });
    for (const dx of [-0.5, 0.5])
      for (const row of [33, 34])
        m.place(i % 2 ? 'amPenMud' : 'amPenStraw', x + dx * T, (row + 1) * T, { decal: true });
  });
  m.place('amSaddleRack', 17 * T, 32.6 * T, { lore: 'saddle' });
  m.place('amHarness', 17.4 * T, 29.4 * T, { lore: 'harness' });
  // the worm farm
  m.place('amWormShed', 10.6 * T, 38.6 * T, { lore: 'wormshed' });
  [
    ['amWormBed1', 6.6 * T],
    ['amWormBed2', 9.4 * T],
    ['amWormBedDug', 12.2 * T],
    ['amWormBed1', 15 * T]
  ].forEach(([k, x]) => m.place(k, x, 41.6 * T, { lore: 'wormbed' }));
  m.place('amWormBucket', 16.2 * T, 38.6 * T, { lore: 'bucket' });
  // a rare herb (docs/potions-design.md): deepcaps come up in the worm beds' spoil
  m.place('dvDeepcaps', 13.6 * T, 39.4 * T, { lore: 'herb:deepcap', scale: 0.5 });
  m.place('amBarrow', 4.6 * T, 38.4 * T);

  // ── Lower Anvilmoot: houses cut into two rocky outcrops below the square ──
  const outcrop = (xs, base, houses) => {
    xs.forEach((x, i) => m.place(i % 2 ? 'amCliffCorner' : 'amCliff', x + 125, base - 1.7 * T));
    xs.forEach(x => m.place('amCliff', x, base));
    for (const [k, x] of houses) m.place(k, x, base + 0.3 * T, { lore: 'house' });
    m.place('amBoulder2', xs[0] - 2.2 * T, base + 0.2 * T);
    m.place('amBoulder1', xs[xs.length - 1] + 2.4 * T, base + 0.1 * T);
  };
  outcrop([31 * T, 35 * T], 31 * T, [
    ['amHouse2', 31.4 * T],
    ['amHouse1', 35 * T]
  ]);
  outcrop([45.4 * T, 49.4 * T], 36 * T, [
    ['amHouse3', 45.6 * T],
    ['amHouse2', 49.2 * T]
  ]);
  path(31, 31, 36, 32);
  path(29, 32, 30, 32);
  path(44, 36, 51, 37);
  path(41, 31, 42, 37);
  m.place('amLanternPost', 33.2 * T, 32.8 * T);
  m.place('amLanternPost', 47.4 * T, 37.8 * T);
  m.place('amAleBarrels', 37 * T, 31.8 * T, { lore: 'barrels' });
  m.place('amBannerPole', 26.4 * T, 19.4 * T, { lore: 'banner' });
  m.place('amLanternPost', 19.4 * T, 18.6 * T);
  m.place('amLanternPost', 40.4 * T, 18.6 * T);

  // ── pines and boulders round the rest ──
  const keep = [
    [0, 0, W, 7.6 * T],
    [19 * T, 7 * T, 18 * T, 9 * T],
    [3 * T, 19 * T, 18 * T, 12 * T],
    [3 * T, 31 * T, 16 * T, 5 * T],
    [4 * T, 36 * T, 14 * T, 7 * T],
    [23 * T, 18 * T, 16 * T, 8 * T],
    [40 * T, 18 * T, 15 * T, 13 * T],
    [XL - T, 16 * T, 1.6 * T, H],
    [XR - 0.8 * T, 16 * T, 1.6 * T, H],
    [26 * T, 15 * T, 4 * T, H],
    [XL - T, 15.4 * T, XR - XL + 2 * T, 2.2 * T],
    [29 * T, 28 * T, 10 * T, 6 * T],
    [41 * T, 33 * T, 12 * T, 6 * T]
  ].map(([x, y, w, h]) => ({ x, y, w, h }));
  m.blocks.push(...keep);
  m.edgeWoods(500, T * 3, () => (m.r() < 0.85 ? (m.r() < 0.5 ? 'amPine1' : 'amPine2') : 'amDeadPine'));
  m.scatter(320, [
    ['amPine1', 4],
    ['amPine2', 4],
    ['amDeadPine', 1],
    ['amBoulder1', 3],
    ['amBoulder2', 2],
    ['bush', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);
  m.blocks.push({ x: 0, y: 0, w: W, h: 6.9 * T }); // the mountain itself

  // ── who stands where (FOLK in js/explore_folk.js) ──
  m.npcs = [
    { role: 'am_thane', x: GX - 1.6 * T, y: 10.4 * T },
    { role: 'am_badgermaster', x: 18.6 * T, y: 23 * T },
    { role: 'am_groom', x: 12.8 * T, y: 27 * T },
    { role: 'am_rider', x: 18.2 * T, y: 34 * T },
    // Varg traders up from Varg's Delve, at the ore market inside the loop
    { role: 'am_varg_ore', x: 26.4 * T, y: 21.2 * T },
    { role: 'am_varg_coal', x: 26.4 * T, y: 24.2 * T },
    // the runesmith, by the smithy inside the loop (teaches companions the hide and Earth)
    { role: 'am_runesmith', x: 32.2 * T, y: 22.8 * T }
  ];
  m.safe = 1;
  // hold-folk on the streets for bustle (STROLL_FOLK.dwarf in js/explore.js): miners, guards, merchants…
  m.stroll = { n: 14, folk: 'dwarf' };
  m.greet = [
    'Stone keep you.',
    'Mind the ore line!',
    'Good day, tall one.',
    'Hammer and hold!',
    'Fine weather for the mountain.',
    'Keep clear of the badger pens, wizard.',
    'You look lost. The Gate is north.',
    'Ale at the Moot-Hall tonight.'
  ];
  m.music = 'audio/delve/hammer.mp3';
  m.spawns = { road: [GX, H - 2 * T], gate: [GX, 10.5 * T] };
  m.exits = [
    { x: 26 * T, y: H - 48, w: 4 * T, h: 48, label: 'The mountain path (Copperhythe)', to: 'world' }
  ];
  return m;
};
