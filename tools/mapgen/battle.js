// Battle maps: small battlescape maps for fights with no Explore map under them (rollout phase 4,
// docs/field-rollout-plan.md). js/explore.js fights on one (fightAway) and puts you back where you were.
//   bt_road     — the Ore Road in open country (Gilden's charter ambushes)
//   bt_woodroad — the road through a wooded bend (the same, half the time; the wild's roads)
//   bt_pass     — a mountain road among boulders and rock spires (the roads through the mountains)
//   bt_glade    — a clearing in the Moriquende (leading a fight in the forest year)
//   bt_palisade — Elfhome's fence line, your side behind it (a fight at home)
//   bt_cavern   — a dark cavern of raw rock (the Stoneheart Delve)
//   bt_pit      — the Red Wallow's ring inside its stake wall (the Arena's bouts, js/arena.js): sheet 51
//   bt_deck     — two ships' decks grappled broadside at sea (Running the Narrows: a boarding): the user's
//                 sheet 50, the Kittiwake to the north, the Varg raider to the south, two gangways between
// Every map has spawns `a` (your side, west or north) and `b` (the foes, east or south), and is noStroll: nobody
// lives here, nothing roams.
'use strict';
const { MapBuilder, T } = require('./builder');

const SIZE = { cols: 32, rows: 22 };
const LORE = {
  road: [
    'The Ore Road',
    'Rutted by ore-carts, the verges trampled. A good place for an ambush, and someone knew it.'
  ],
  wood: [
    'A Wooded Bend',
    'The trees come right down to the road here. You can’t see more than a cart’s length ahead.'
  ],
  glade: ['A Clearing', 'Ferns, toadstools and old stumps. The birds have gone quiet.'],
  fence: ['The Palisade', 'Elfhome’s fence: stakes of living wood, bound with rope. It has held before.'],
  pass: ['A Mountain Pass', 'The road squeezes between fallen rock. Every boulder could hide someone.'],
  rock: ['Raw Rock', 'Unworked stone. Things move through it as you move through water.'],
  crystal: ['A Crystal Seam', 'Earth-quintessence grown through the rock, glowing faintly.'],
  mast: ['A Mast', 'Thick as a man, and the only cover on the deck.'],
  helm: ['The Wheel', 'Lashed. Nobody is steering anything until this is settled.'],
  cargo: ['Cargo', 'Lashed down, mostly. The Kittiwake’s hold was full when you sailed.'],
  ring: [
    'The Ring',
    'A spiral and a ring painted in red ochre on the mud. Whoever leaves the ring standing has won.'
  ],
  stands: [
    'The Stands',
    'Every Xangar in the Mire is up there tonight, and most of them are shouting advice.'
  ],
  pitgate: ["The Champion's Gate", 'Barred. Only the Red Tusk and his warband come out this way.'],
  stakes: ['The Stake Wall', 'Sharpened stakes, lashed tight. Nobody leaves the pit until the bout is done.'],
  brazier: ['A Brazier', 'Bog-oak and pitch. It hisses in the drizzle.'],
  gong: ['The Pit Gong', 'Struck once to start a bout. Someone has just struck it.'],
  rack: ['The Weapon Rack', 'Spears, axes, nets with iron weights. None of them are blunted.'],
  bones: [
    'A Heap of Trophies',
    'Skulls, a split shield, the jawbone of something large. The Xangar keep score.'
  ]
};

module.exports = function battleMap(rects, which) {
  const m = new MapBuilder(rects, {
    id: which,
    name: {
      bt_road: 'The Ore Road',
      bt_woodroad: 'A Wooded Bend',
      bt_pass: 'A Mountain Pass',
      bt_glade: 'A Clearing in the Moriquende',
      bt_palisade: 'The Palisade',
      bt_cavern: 'A Cavern',
      bt_deck: 'At Sea',
      bt_pit: 'The Red Wallow'
    }[which],
    ...SIZE,
    seed: {
      bt_road: 7101,
      bt_woodroad: 7102,
      bt_pass: 7107,
      bt_glade: 7103,
      bt_palisade: 7104,
      bt_cavern: 7105,
      bt_deck: 7106,
      bt_pit: 7108
    }[which]
  });
  m.lore = LORE;
  m.noStroll = true;
  const has = k => !!rects[k];
  const { cols, rows } = m;
  const midY = Math.floor(rows / 2);
  // the open ground the fight needs: kept clear of scatter (blocks while placing)
  const keepOpen = (x0, y0, x1, y1) => ({ x: x0 * T, y: y0 * T, w: (x1 - x0 + 1) * T, h: (y1 - y0 + 1) * T });
  const scatterAround = (keep, n, table, anyGround) => {
    m.blocks.push(...keep);
    if (anyGround) {
      const tot = table.reduce((a, s) => a + s[1], 0);
      for (let i = 0; i < n; i++) {
        let q = m.r() * tot,
          k = table[0][0];
        for (const [nm, w] of table)
          if ((q -= w) < 0) {
            k = nm;
            break;
          }
        m.tryPlace(k, T + m.r() * (m.W - 2 * T), T * 2 + m.r() * (m.H - 3 * T), 18, true);
      }
    } else m.scatter(n, table);
    m.blocks.splice(m.blocks.length - keep.length, keep.length);
  };
  m.spawns = { a: [7 * T, (midY + 0.5) * T], b: [24 * T, (midY + 0.5) * T] };

  if (which === 'bt_road' || which === 'bt_woodroad' || which === 'bt_pass') {
    const wood = which === 'bt_woodroad',
      pass = which === 'bt_pass';
    const crag = () =>
      ['boulder1', 'boulder2', 'boulder4', 'boulder5', 'rockSpire1', 'rockSpire2', 'rockSpire3'][
        Math.floor(m.r() * 7)
      ];
    m.wornPatches(40);
    // the road, west to east, bending (more in the wood)
    const ys = [];
    let y = midY;
    for (let x = 0; x < cols; x++) {
      if (x % 4 === 0 && x > 1)
        y = Math.max(
          midY - (wood ? 4 : 2),
          Math.min(midY + (wood ? 4 : 2), y + Math.round((m.r() - 0.5) * 3))
        );
      ys.push(y);
    }
    for (let x = 0; x < cols; x++) {
      const a = ys[Math.max(0, x - 1)],
        b = ys[x];
      m.fill(x, Math.min(a, b) - 1, x, Math.max(a, b) + 1, 'D');
    }
    m.spawns.a = [6 * T, (ys[6] + 0.5) * T];
    m.spawns.b = [25 * T, (ys[25] + 0.5) * T];
    m.place(has('cartLoaded') ? 'cartLoaded' : 'cart', 15 * T, (ys[15] - 1.6) * T, { lore: 'road' });
    if (has('sacks')) m.tryPlace('sacks', 17 * T, (ys[17] - 1.4) * T, 4);
    const keep = [keepOpen(3, midY - (wood ? 7 : 6), cols - 4, midY + (wood ? 7 : 6))];
    m.edgeWoods(
      wood ? 900 : pass ? 700 : 260,
      T * (wood ? 5 : pass ? 4.5 : 2.6),
      pass ? crag : () => (m.r() < 0.92 ? 'tree' : 'deadtree')
    );
    scatterAround(keep, wood ? 260 : 120, [
      ['tree', wood ? 8 : pass ? 0.4 : 2],
      ['rocks2', pass ? 4 : 0],
      ['boulder2', pass ? 3 : 0],
      ['bush', 4],
      ['flowerbush', 1],
      ['stump', 2],
      ['rocks1', 1],
      ['boulder3', 1]
    ]);
    // cover by the road, a little
    for (let i = 0; i < (wood ? 7 : pass ? 9 : 4); i++) {
      const x = 5 + Math.floor(m.r() * (cols - 10)),
        side = m.r() < 0.5 ? -1 : 1;
      m.tryPlace(
        pass ? crag() : ['bush', 'tree', 'boulder3', 'stump'][Math.floor(m.r() * 4)],
        (x + 0.5) * T,
        (ys[x] + side * (3 + m.r() * 2)) * T,
        30
      );
    }
    m.objs.forEach(o => !o.lore && (o.lore = wood ? 'wood' : pass ? 'pass' : 'road'));
  } else if (which === 'bt_glade' || which === 'bt_palisade') {
    m.fill(0, 0, cols - 1, rows - 1, 'L');
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(m.r() * cols),
        y = Math.floor(m.r() * rows);
      m.fill(x, y, x + 1, y, m.r() < 0.6 ? 'J' : 'G');
    }
    if (which === 'bt_palisade') {
      // the fence across the map with two gaps; you're north of it, they come from the south
      m.spawns.a = [16 * T, 5.5 * T];
      m.spawns.b = [16 * T, 17.5 * T];
      const gaps = [
        [9 * T, 11 * T],
        [21 * T, 23 * T]
      ];
      m.wallRun(10 * T, 2 * T, (cols - 2) * T, gaps, ['fence', 'fence2', 'fence3', 'fence4'].filter(has));
      m.objs.forEach(o => (o.lore = 'fence'));
      for (const [k, x, y] of [
        ['efLantern', 8, 8],
        ['efBowRack', 14, 6],
        ['efTarget', 22, 4],
        ['efLanternBlue', 25, 8]
      ])
        if (has(k)) m.tryPlace(k, x * T, y * T, 10, true);
    }
    const keep =
      which === 'bt_palisade'
        ? [keepOpen(3, 2, cols - 4, rows - 3)]
        : [keepOpen(4, midY - 6, cols - 5, midY + 6)];
    m.edgeWoods(1100, T * 4.2, () => 'tree');
    scatterAround(
      keep,
      220,
      [
        ['tree', 6],
        ['efFern1', 3],
        ['efFern2', 3],
        ['efFernBig', 2],
        ['efFoxgloves', 1],
        ['efStump', 1]
      ].filter(([k]) => has(k))
    );
    // cover in the open: stumps, logs, a standing stone, a tree or two
    for (let i = 0; i < 8; i++)
      m.tryPlace(
        ['efLog', 'efStump', 'efStone', 'tree', 'efToadstools1', 'efFernBig'][Math.floor(m.r() * 6)],
        (5 + m.r() * (cols - 10)) * T,
        (4 + m.r() * (rows - 8)) * T,
        40
      );
    m.objs.forEach(o => !o.lore && (o.lore = 'glade'));
  } else if (which === 'bt_cavern') {
    m.fill(0, 0, cols - 1, rows - 1, 'e');
    m.fx = 'dust';
    m.haze = '30,22,14,0.18';
    m.dark = 0.7; // underground: always dim, lit by its crystals
    const rock = () =>
      ['boulder1', 'boulder2', 'boulder4', 'boulder5', 'rockSpire1', 'rockSpire2', 'rockSpire3'][
        Math.floor(m.r() * 7)
      ];
    // crystal seams that light the dark
    for (const [x, y] of [
      [10, 5],
      [21, 17],
      [27, 6],
      [4, 16]
    ])
      if (m.tryPlace(has('crystalEarth') ? 'crystalEarth' : 'arcCrystal1', x * T, y * T, 20)) {
        m.objs[m.objs.length - 1].lore = 'crystal';
        m.glows.push({ x: x * T, y: y * T - 30, r: 170, c: '230,170,90' });
      }
    if (has('mineCart')) m.tryPlace('mineCart', 13 * T, (midY + 4) * T, 20);
    const keep = [keepOpen(3, midY - 5, cols - 4, midY + 5)];
    m.edgeWoods(900, T * 3.6, rock);
    scatterAround(keep, 140, [
      ['boulder3', 3],
      ['rocks1', 3],
      ['rocks2', 3],
      ['rocks3', 2],
      ['rubble1', 1],
      ['rockSpire2', 2]
    ]);
    // pillars of raw rock in the open: cover, and lines of sight to work round
    for (let i = 0; i < 9; i++)
      m.tryPlace(rock(), (6 + m.r() * (cols - 12)) * T, (midY - 4 + m.r() * 8) * T, 50);
    m.objs.forEach(o => !o.lore && (o.lore = 'rock'));
  } else if (which === 'bt_deck') {
    m.fill(0, 0, cols - 1, rows - 1, 'W');
    // The two decks are flat art laid on the water (decals) at the sheet's own size (tileset50_source.png): any
    // bigger and the wheel and the barrels dwarf the crew. Everything here is in the sheet's pixels: `at` puts the
    // Kittiwake's on the map, `rd` the raider's, moved over and up until she lies hard against her.
    const OX = 433,
      OY = 224,
      RX = 50,
      RY = -98;
    const at = (x, y) => [x + OX, y + OY],
      rd = (x, y) => at(x + RX, y + RY);
    // a piece cut from sheet box [x0, y0, x1, y1], put back exactly where it was drawn
    const lay = (k, f, [x0, , x1, y1], o) =>
      m.place(k, ...f((x0 + x1) / 2, y1), Object.assign({ scale: 1 }, o));
    lay('deckMerchant', at, [21, 7, 1223, 427], { decal: true });
    lay('deckRaider', rd, [19, 464, 1192, 921], { decal: true });
    // where you can stand: a tile counts if a fighter's feet there land on a `floor` (a polygon) and clear of
    // everything `up` on the deck (boxes [x0, y0, x1, y1])
    const SHIPS = [
      {
        dx: 0,
        dy: 0,
        floor: [
          [130, 110, 290, 110, 290, 275, 130, 275], // the quarterdeck
          [285, 105, 385, 105, 385, 205, 285, 205], // its two stairs
          [285, 262, 385, 262, 385, 355, 285, 355],
          [355, 132, 910, 132, 1000, 170, 1000, 310, 950, 320, 900, 345, 355, 345] // the main deck
        ],
        up: [
          [196, 195, 246, 226], // the wheel
          [435, 130, 472, 165], // the bell
          [598, 215, 690, 292], // the masts
          [916, 215, 988, 278],
          [828, 125, 908, 180], // barrels, crate, chest
          [820, 290, 905, 342],
          [568, 320, 642, 357]
        ]
      },
      {
        dx: RX,
        dy: RY,
        floor: [
          [178, 590, 300, 590, 300, 740, 178, 740], // the stern, by the fire
          [300, 552, 900, 552, 940, 590, 940, 720, 880, 765, 360, 765, 300, 700]
        ],
        up: [
          [565, 655, 640, 720], // the mast
          [415, 670, 492, 712], // barrels
          [198, 555, 262, 636], // spears
          [205, 690, 264, 742] // the brazier
        ]
      }
    ];
    const inside = (P, x, y) => {
      let c = false;
      for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2)
        if (P[i + 1] > y !== P[j + 1] > y)
          if (x < ((P[j] - P[i]) * (y - P[i + 1])) / (P[j + 1] - P[i + 1]) + P[i]) c = !c;
      return c;
    };
    const FEET = 0.72, // how far down a tile a fighter's feet are (js/field_battle.js, feet)
      BODY = 14; // half a fighter's width at the feet
    const stand = (tx, ty) => m.walk.push({ x: tx * T, y: ty * T, w: T, h: T });
    for (let ty = 0; ty < rows; ty++)
      for (let tx = 0; tx < cols; tx++)
        for (const s of SHIPS) {
          const x = (tx + 0.5) * T - OX - s.dx,
            y = (ty + FEET) * T - OY - s.dy;
          if (!s.floor.some(p => inside(p, x, y))) continue;
          if (s.up.some(b => x > b[0] - BODY && x < b[2] + BODY && y > b[1] && y < b[3])) continue;
          stand(tx, ty);
        }
    // what stands up on the decks, drawn again over whoever's behind it
    lay('deckMast1', at, [590, 114, 697, 294], { lore: 'mast' });
    lay('deckMast2', at, [911, 147, 992, 278], { lore: 'mast' });
    lay('deckWheel', at, [170, 106, 271, 227], { lore: 'helm' });
    lay('deckMast3', rd, [557, 494, 648, 722], { lore: 'mast' });
    lay('deckBarrels', rd, [413, 646, 495, 712], { lore: 'cargo' });
    // the Varg's hooks over the Kittiwake's rail, and two gangways across, two tiles wide
    for (const [k, x] of [
      ['grapple1', 335],
      ['grapple2', 590],
      ['grapple3', 860]
    ])
      m.place(k, ...at(x, 455), { decal: true, scale: 0.56 });
    for (const tx of [13, 17]) {
      m.place('gangway', (tx + 1) * T, at(0, 484)[1], { decal: true, scale: 1 });
      stand(tx, 9);
      stand(tx + 1, 9);
    }
    // the fight's wreckage, and what the crews left lying
    m.place('fallenSpar', ...at(1020, 440), { decal: true, scale: 0.62 });
    m.place('ropeSmoking', ...rd(400, 640), { decal: true, scale: 0.36 });
    m.place('seaChest', ...at(1010, 226), { lore: 'cargo' });
    m.place('barrelSpilled', ...rd(872, 668), { lore: 'cargo' });
    m.place('deckLantern', ...at(735, 126), { lore: 'cargo' });
    m.glows.push(
      ...[
        [at(92, 330), 75, '255,205,110'],
        [at(208, 345), 105, '255,205,110'], // the stern cabin's windows
        [rd(235, 690), 160, '255,140,60'] // the raider's brazier
      ].map(([[x, y], r, c]) => ({ x: Math.round(x), y: Math.round(y), r, c }))
    );
    m.spawns.a = at(431, 206);
    m.spawns.b = rd(829, 688);
  } else if (which === 'bt_pit') {
    // the Red Wallow's pit (tools/mapgen/xangar_pit.js) as it stands round a bout: the ring, the stands and the
    // shut Champion's Gate to the north, the stake wall round the rest, and the marsh outside it
    if (!has('xgGate'))
      throw new Error('sheet 51 (ruins51) is not cut: run tools/cut_ruins_tileset.py --sheet 51');
    m.fill(0, 0, cols - 1, rows - 1, 'U');
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const edge = Math.min(x, y, cols - 1 - x, rows - 1 - y);
        if (edge < 3 && m.r() < 0.7 - edge * 0.2) m.k[y][x] = 'Z';
      }
    m.fx = 'rain';
    const CX = 16 * T,
      CY = 11.3 * T,
      RT = 2.5 * T,
      RS = RT / 118;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        m.place('xgRing' + r + c, CX + (c - 1) * RT, CY + (r - 0.5) * RT + 2, {
          decal: true,
          scale: RS,
          lore: r === 1 && c === 1 ? 'ring' : undefined
        });
    const NY = 4.4 * T,
      SY = 18.8 * T,
      WX = 7.1,
      EX = 24.9;
    for (const [k, x, lore] of [
      ['xgStands', 8.8, 'stands'],
      ['xgStandsSteps', 12.4, 'stands'],
      ['xgGate', 16, 'pitgate'],
      ['xgStandsSteps', 19.6, 'stands'],
      ['xgStands', 23.2, 'stands']
    ])
      m.place(k, x * T, NY, { lore });
    for (const x of [8.1, 10.3, 12.4, 14.5, 17.5, 19.6, 21.7, 23.9])
      m.place('xgWall', x * T, SY, { lore: 'stakes' });
    m.place('xgWall', 16 * T, SY, { lore: 'stakes' });
    for (let y = 5.6; y <= 18.6; y += 1.2) {
      m.place('xgWallCorner', WX * T, y * T, { lore: 'stakes' });
      m.place('xgWallCorner', EX * T, y * T, { lore: 'stakes' });
    }
    for (const [x, y] of [
      [8.8, 6.6],
      [23.2, 6.6],
      [8.8, 17.4],
      [23.2, 17.4]
    ]) {
      m.place('xgBrazier', x * T, y * T, { lore: 'brazier' });
      m.glows.push({ x: x * T, y: y * T - 30, r: 150, c: '255,140,60' });
    }
    m.place('xgGong', 10.4 * T, 8.6 * T, { lore: 'gong' });
    m.place('xgRack', 21.6 * T, 8.6 * T, { lore: 'rack' });
    m.place('xgBones', 21.4 * T, 16.6 * T, { lore: 'bones' });
    // nobody leaves the pit: outside the stake wall is out of the fight
    m.blocks.push(
      { x: 0, y: 0, w: (WX - 0.5) * T, h: rows * T },
      { x: (EX + 0.5) * T, y: 0, w: (cols - EX) * T, h: rows * T },
      { x: 0, y: 0, w: cols * T, h: 5 * T },
      { x: 0, y: SY - 8, w: cols * T, h: rows * T - SY + 8 }
    );
    // the Xangar's huts and the dead wood of the Mire beyond the wall
    for (const [k, x, y] of [
      ['xgHut1', 3, 7],
      ['xgHut3', 3, 14],
      ['xgHut2', 29, 8],
      ['xgHut1', 29, 15],
      ['xgBanner', 12.4, 21.2],
      ['xgBanner', 19.6, 21.2]
    ])
      m.place(k, x * T, y * T);
    m.spawns.a = [10.5 * T, 11.5 * T];
    m.spawns.b = [21.5 * T, 11.5 * T];
  }
  m.exits = [];
  return m;
};
module.exports.IDS = [
  'bt_road',
  'bt_woodroad',
  'bt_pass',
  'bt_glade',
  'bt_palisade',
  'bt_cavern',
  'bt_deck',
  'bt_pit'
];
