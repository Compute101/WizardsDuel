// The Stillwater Gaol: Stillmark's warded prison on an island in a mere, the end of the Front Lines' second
// act (js/front_lines.js). Stillmark outlaws magic and shuts away every wizard it finds; here they're made to
// craft the weapons Stillmark fights magic with (silence staffs, warded plate, enchanted bolts, potions) in
// the Workhouse, behind ward-stones they made themselves. A causeway from the south to the gate, the curtain
// wall, the yard, the chapel, the cell blocks, the Workhouse, the wardens' lodge.
//
// Stillmark's own gaol pieces (curtain wall, gatehouse, cell blocks, ward-stones, the Workhouse) are the user's
// sheet 40 (`ruins40`); each is used when it's in the atlases (`has`), else the old stand-ins (low walls, an arch,
// slate house backs, barrow stones, a slate house).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  causeway: [
    'The Causeway',
    'The only way to Stillwater: a stone causeway across the mere, with a chain across it at night.'
  ],
  mere: [
    'Stillwater Mere',
    'Black, flat, very cold. They say a wizard can’t swim it: the wards run under the water too.'
  ],
  wall: [
    'The Curtain Wall',
    'Grey stone, and in every tenth block a silver rune. Prisoners cut them. Stillmark doesn’t trust a mason with a wizard’s work.'
  ],
  gate: [
    'The Gate of Stillwater',
    'Over the arch: LET THE FLAME BE STILL. Under it, scratched small by somebody being marched in: "it isn’t".'
  ],
  wardstone: [
    'A Ward-Stone',
    'It hums when you get near it, and your magic goes quiet and heavy, like a limb gone to sleep. A wizard made this, to keep wizards in.'
  ],
  cells: [
    'The Cell Block',
    'Narrow windows, every bar wrapped in silver. Names scratched on the sills, and tallies. Some of the tallies are very long.'
  ],
  workhouse: [
    'The Workhouse',
    'Where the prisoners work: benches, anvils, an alembic, a rack of staves of black wood waiting for their silver. A chalk board: STAFFS 40, BOLTS 600, PLATE 6, DRAUGHTS 200. QUOTA BY THE NEW MOON.'
  ],
  lodge: ['The Wardens’ Lodge', 'Warm, with a good fire. A ledger of every prisoner, and what they made.'],
  chapel: [
    'The Gaol Chapel',
    'The prisoners are brought here each evening to pray that their gift be taken from them. Somebody has carved a tiny flame, burning, under the pew.'
  ],
  yard: ['The Yard', 'An hour a day in it, walking in a ring. The flagstones are worn into a groove.'],
  gallows: ['The Gaol Gallows', 'For those whose gift could not be stilled, says the plaque.'],
  shore: [
    'The Shore',
    'The Dominion forms up here, out of crossbow range. Behind its lines, a wagon full of empty shackles.'
  ]
};

module.exports = function hallowGaol(rects) {
  const m = new MapBuilder(rects, {
    id: 'hallow_gaol',
    name: 'The Stillwater Gaol',
    cols: 50,
    rows: 42,
    seed: 5150
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];
  const WALL = 27, // the curtain wall's row (south side of the compound)
    GX = 25; // the gate's column

  // ── the mere round the island, the causeway from the south shore ──
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'W');
  m.fill(9, 4, 41, WALL + 4, 'G'); // the island
  m.fill(0, 37, m.cols - 1, m.rows - 1, 'G'); // the south shore
  m.fill(GX - 1, WALL + 1, GX + 1, 37, 'R'); // the causeway
  m.fill(16, 12, 34, 23, 'P'); // the yard
  m.fill(GX - 1, 23, GX + 1, WALL, 'P'); // from the yard to the gate
  m.flow = 'E';

  // ── the curtain wall along the south, with the gate; ward-stones at the corners and along the shore ──
  const wallBits = has('hmGaolWall') ? ['hmGaolWall'] : ['wallLow1', 'wallLow2', 'wallLow1', 'lowwall'];
  m.place(has('hmGaolGate') ? 'hmGaolGate' : 'arch', GX * T + T / 2, (WALL + 1) * T, { lore: 'gate' });
  // an unbroken run either side of the gate (MapBuilder.wallRun leaves gaps: this wall is kept)
  for (const [a, b] of [
    [10 * T, (GX - 1) * T],
    [(GX + 2) * T, 41 * T]
  ])
    for (let x = a, j = 0; x < b - 20; j++) {
      const k = wallBits[j % wallBits.length],
        s = m.size(k);
      m.place(k, Math.min(x + s.w / 2, b - s.w / 2), (WALL + 1) * T - 4, { lore: 'wall' });
      x += s.w - 8;
    }
  m.blocks.push({ x: 9 * T, y: (WALL + 1) * T - 30, w: (GX - 10) * T + 10, h: 40 });
  m.blocks.push({ x: (GX + 2) * T - 10, y: (WALL + 1) * T - 30, w: (41 - GX - 2) * T, h: 40 });
  const stone = has('hmWardStone') ? 'hmWardStone' : 'stone';
  for (const [sx, sy] of [
    [10, 6],
    [40, 6],
    [10, 25],
    [40, 25],
    [10, 15],
    [40, 15],
    [GX - 3, WALL + 2],
    [GX + 4, WALL + 2]
  ]) {
    m.place(stone, sx * T + T / 2, sy * T + 50, { lore: 'wardstone' });
    m.glows.push({ x: sx * T + T / 2, y: sy * T + 10, r: 150, c: '150,200,255' });
  }

  // ── inside: the cell blocks along the north, the chapel, the Workhouse and the lodge either side of the yard ──
  const cell = has('hmCellBlock') ? 'hmCellBlock' : 'backSlate';
  let x = 11 * T;
  while (x < 39 * T) {
    const s = m.size(cell);
    if (Math.abs(x + s.w / 2 - GX * T) < 2 * T) {
      x += s.w + 10;
      continue; // the chapel stands there
    }
    m.place(cell, x + s.w / 2, 10 * T + 10, { lore: 'cells' });
    x += s.w + 10;
  }
  m.place('chapel', GX * T + T / 2, 11 * T + 20, { lore: 'chapel' });
  if (has('hmWorkhouse')) m.place('hmWorkhouse', 13 * T, 19 * T, { lore: 'workhouse' });
  else {
    m.place('house2_slate', 13 * T, 19 * T, { lore: 'workhouse' });
    m.place('signSmith', 15 * T + 20, 18 * T + 20, { lore: 'workhouse' });
  }
  m.place('crateBooks', 14 * T + 10, 21 * T + 10, { lore: 'workhouse' });
  m.place('cartPotions', 12 * T, 22 * T + 40, { lore: 'workhouse' });
  m.place('house4_slate', 37 * T, 19 * T, { lore: 'lodge' });
  m.place('barrelsTrio', 36 * T, 21 * T + 20, { lore: 'lodge' });
  m.place('gallows', 31 * T, 15 * T, { lore: 'gallows' });
  m.place('well', 20 * T, 15 * T + 20, { lore: 'yard' });
  m.place('benchPlain', 29 * T, 21 * T + 40, { lore: 'yard' });
  for (const lx of [17, 33]) m.place('lanternPost', lx * T, 22 * T + 40, { lore: 'yard' });
  for (const lx of [GX - 2, GX + 3]) m.place('lanternPost', lx * T, (WALL + 4) * T, { lore: 'causeway' });

  // ── the south shore: where the Dominion forms up ──
  for (const bx of [16, 34]) m.place('bannerHammers', bx * T, 39 * T + 20, { lore: 'shore' });
  m.place('wagonCovered', 40 * T, 40 * T, { lore: 'shore' });
  m.place('crate4', 12 * T, 40 * T, { lore: 'shore' });

  // a few trees and bushes on the island and the shore, kept off the yard, the buildings and the causeway
  const keep = [
    [14 * T, 5 * T, 22 * T, 23 * T],
    [10 * T, 16 * T, 7 * T, 9 * T],
    [33 * T, 16 * T, 7 * T, 8 * T],
    [(GX - 2) * T, WALL * T, 5 * T, 12 * T],
    [10 * T, 37 * T, 32 * T, 5 * T]
  ].map(([x, y, w, h]) => ({ x, y, w, h }));
  m.blocks.push(...keep);
  m.scatter(140, [
    ['tree', 3],
    ['bush', 4],
    ['deadtree', 2],
    ['rocks1', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  m.spawns = {
    shore: [GX * T + T / 2, 39 * T],
    gate: [GX * T + T / 2, (WALL + 3) * T],
    yard: [GX * T + T / 2, 20 * T]
  };
  m.exits = [];
  m.music = 'audio/front_lines/still.mp3'; // the act's theme: python3 tools/music/front_lines.py still
  return m;
};
