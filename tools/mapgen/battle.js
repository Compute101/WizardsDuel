// Battle maps: small battlescape maps for fights with no Explore map under them (rollout phase 4,
// docs/field-rollout-plan.md). js/explore.js fights on one (fightAway) and puts you back where you were.
//   bt_road     — the Ore Road in open country (Gilden's charter ambushes)
//   bt_woodroad — the road through a wooded bend (the same, half the time; the wild's roads)
//   bt_pass     — a mountain road among boulders and rock spires (the roads through the mountains)
//   bt_glade    — a clearing in the Moriquende (leading a fight in the forest year)
//   bt_palisade — Elfhome's fence line, your side behind it (a fight at home)
//   bt_cavern   — a dark cavern of raw rock (the Stoneheart Delve)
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
  cargo: ['Cargo', 'Lashed down, mostly. The Kittiwake’s hold was full when you sailed.']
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
      bt_deck: 'At Sea'
    }[which],
    ...SIZE,
    seed: {
      bt_road: 7101,
      bt_woodroad: 7102,
      bt_pass: 7107,
      bt_glade: 7103,
      bt_palisade: 7104,
      bt_cavern: 7105,
      bt_deck: 7106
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
    // The two decks are flat art laid on the water (decals), and `walk` says which tiles of them you can stand
    // on. Everything here is in the sheet's own pixels (tileset50_source.png), 50 to a tile: `at` puts the
    // Kittiwake's on the map, `rd` the raider's, moved over and up until she lies two tiles off, rail to rail.
    const PX = 50,
      SC = T / PX,
      OX = 200,
      OY = 101; // the first row of deck starts at y 99 on the sheet, row 4 on the map
    const at = (x, y) => [(x + OX) * SC, (y + OY) * SC],
      rd = (x, y) => at(x + 50, y - 70);
    // a piece cut from sheet box [x0, y0, x1, y1], put back exactly where it was drawn
    const lay = (k, f, [x0, , x1, y1], o) =>
      m.place(k, ...f((x0 + x1) / 2, y1), Object.assign({ scale: SC }, o));
    // n columns of deck from the tile at sheet x, on deck row r (0–4 the Kittiwake, 5–6 between, 7–11 the raider)
    const deck = (r, x, n = 1) => m.walk.push({ x: (x + OX) * SC, y: (4 + r) * T, w: n * T, h: T });
    lay('deckMerchant', at, [21, 7, 1223, 427], { decal: true });
    lay('deckRaider', rd, [19, 464, 1192, 921], { decal: true });
    // the Kittiwake: the quarterdeck, its two stairs, then the main deck round the masts, hatch and cargo
    for (const r of [0, 1, 2]) deck(r, 150, 3);
    deck(0, 300, 2);
    deck(3, 250, 3);
    deck(4, 350);
    deck(0, 500, 6);
    deck(0, 900, 2);
    deck(1, 350, 14);
    deck(2, 350, 5);
    deck(2, 700, 4);
    deck(2, 1000);
    deck(3, 400, 4);
    deck(3, 700, 2);
    deck(3, 900, 3);
    deck(4, 400, 3);
    deck(4, 650, 3);
    // the raider: over the rowers' benches, round the mast and the barrels, up to the fire at the stern
    deck(7, 350, 11);
    deck(8, 250, 14);
    deck(9, 250, 3);
    deck(9, 500);
    deck(9, 650, 6);
    deck(10, 250, 3);
    deck(10, 500);
    deck(10, 650, 6);
    deck(11, 400, 10);
    // what stands up on the decks, drawn again over whoever's behind it
    lay('deckMast1', at, [590, 114, 697, 294], { lore: 'mast' });
    lay('deckMast2', at, [911, 147, 992, 278], { lore: 'mast' });
    lay('deckWheel', at, [170, 106, 271, 227], { lore: 'helm' });
    lay('deckMast3', rd, [557, 494, 648, 722], { lore: 'mast' });
    lay('deckBarrels', rd, [413, 646, 495, 712], { lore: 'cargo' });
    // the Varg's hooks over the Kittiwake's rail, and two gangways across
    for (const [k, x] of [
      ['grapple1', 400],
      ['grapple2', 625],
      ['grapple3', 860]
    ])
      m.place(k, ...at(x, 462), { decal: true, scale: 0.72 });
    for (const x of [450, 700]) {
      m.place('gangway', ...at(x + 48, 474), { decal: true, scale: 1.05 });
      deck(5, x, 2);
      deck(6, x, 2);
    }
    // the fight's wreckage, and what the crews left lying
    m.place('fallenSpar', ...at(1010, 462), { decal: true, scale: 0.8 });
    m.place('ropeSmoking', ...rd(390, 632), { decal: true, scale: 0.42 });
    m.place('seaChest', ...at(1027, 226), { lore: 'cargo' });
    m.place('barrelSpilled', ...rd(872, 668), { lore: 'cargo' });
    m.place('deckLantern', ...at(735, 126), { lore: 'cargo' });
    m.glows.push(
      ...[
        [at(92, 330), 90, '255,205,110'],
        [at(208, 345), 130, '255,205,110'], // the stern cabin's windows
        [rd(235, 690), 190, '255,140,60'] // the raider's brazier
      ].map(([[x, y], r, c]) => ({ x: Math.round(x), y: Math.round(y), r, c }))
    );
    m.spawns.a = at(425, 217);
    m.spawns.b = rd(775, 687);
  }
  m.exits = [];
  return m;
};
module.exports.IDS = ['bt_road', 'bt_woodroad', 'bt_pass', 'bt_glade', 'bt_palisade', 'bt_cavern', 'bt_deck'];
