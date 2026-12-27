// The Hollin Holdings: the Tuskholders' farmland, the last ground of the Front Lines (js/front_lines.js; map id
// tusk_march, kept from the first version). Small family holdings, not great grain fields: the orcs here are
// vegetable and pig farmers. Each holding is a tilled plot with the season's greens and apples by it, a pig pen,
// a well or a washing line; the spiral shrine of the ancestors stands on the rise to the south-east, and the
// March Road runs on east to Hollin Hold.
//
// The Tuskholders' own buildings and beasts (farmhouses, pigsties, boars and pigs, the spiral shrine, the hold's
// palisade and gate) wait for art (docs/art-prompts.md, "The Tusk March"; js/placeholders.js): each goes in once
// its piece is in the atlases (`has`). Until then the shrine stands in with the wayside shrine (a skirmish is
// fought round it) and the rest is left out, by the user's rule (no borrowed art that doesn't fit).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  plot: [
    'A Kitchen Plot',
    'Turnips, leeks, kale, beans on hazel poles, all in dead straight rows. A little spiral stone at the corner, for the ancestors who broke the ground.'
  ],
  harvest: [
    'The Harvest',
    'Baskets of apples, crates of greens, a sack of turnips. A red rag tied round them: the mark that they’re spoken for, by a family.'
  ],
  pen: [
    'A Pig Pen',
    'Mud, a trough, a rubbing post worn smooth. The pigs have been driven off east ahead of the Dominion, all but the smell.'
  ],
  well: ['A Farm Well', 'A bucket on a chain and a ladle carved like a boar. The water is sweet.'],
  washing: [
    'A Washing Line',
    'Small smocks, big smocks, a baby’s blanket. Left out in a hurry. Someone will come back for them, they must have thought.'
  ],
  shrine: [
    'The Spiral Shrine',
    'Where the Tuskholders speak to their ancestors: a cairn, a spiral cut deep into the stone, and offerings left on it: bread, a child’s carved boar, a lock of grey hair.'
  ],
  stones: [
    'Ancestor Stones',
    'Standing stones, each with a name cut into it in the orcs’ angular letters. Some are very old. Some are new.'
  ],
  road: [
    'The March Road',
    'East to Hollin Hold, the nearest of the Tuskholds’ walled towns. The Dominion’s map calls it "the Hollin Salient".'
  ],
  farmhouse: [
    'A Tuskhold Farmhouse',
    'Turf-roofed and thick-walled, with a carved boar over the door. The hearth is still warm.'
  ],
  sty: ['A Pigsty', 'Stone-built, warm and dry: better than the conscripts’ billets.'],
  pigs: ['Pigs', 'A sow and her litter, and a boar who watches you with small clever eyes.'],
  palisade: ['The Hold Wall', 'Oak stakes as thick as a man, and a walkway behind them. Faces watch you.']
};

module.exports = function tuskHoldings(rects) {
  const m = new MapBuilder(rects, {
    id: 'tusk_march',
    name: 'The Hollin Holdings',
    cols: 56,
    rows: 40,
    seed: 6620
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];
  const ROAD = 20; // the March Road's rows ROAD..ROAD+1

  // ── ground: grass, worn patches, the March Road, lanes to the holdings ──
  m.wornPatches(20);
  m.fill(0, ROAD, m.cols - 1, ROAD + 1, 'D');
  m.fill(16, 4, 16, ROAD - 1, 'D');
  m.fill(32, 4, 32, ROAD - 1, 'D');
  m.fill(24, ROAD + 2, 24, 33, 'D');
  m.fill(44, ROAD + 2, 44, 32, 'D');
  m.fill(40, 33, 50, 36, 'd'); // the shrine's rise, worn by feet

  // ── the holdings: a tilled plot (bare dirt), its harvest, a pig pen, a well or a washing line ──
  // [plot x0, y0, w, h, pen side (−1 left / 1 right), extra]
  const HOLDINGS = [
    [8, 6, 6, 4, 1, 'well'],
    [19, 5, 6, 4, -1, 'washLine1'],
    [35, 6, 6, 4, 1, 'washLine2'],
    [45, 5, 6, 4, -1, 'well'],
    [8, 25, 6, 4, 1, 'washLine1'],
    [27, 25, 7, 4, 1, 'well'],
    [34, 13, 6, 4, -1, null]
  ];
  const fw = m.size('fence').w - 4;
  const fenceRow = (x0, x1, fy) => {
    for (let x = x0 + fw / 2; x <= x1 - fw / 2 + 1; x += fw)
      m.place(m.r() < 0.1 ? 'brokenFence' : 'fence', x, fy, { lore: 'pen' });
  };
  for (const [x0, y0, w, h, side, extra] of HOLDINGS) {
    m.fill(x0, y0, x0 + w - 1, y0 + h - 1, 'D'); // tilled
    m.place(
      ['handcartGreens', 'basketApples', 'cratesProduce', 'sacksGrain'][Math.floor(m.r() * 4)],
      (x0 + 0.5) * T,
      (y0 + h + 0.7) * T,
      {
        lore: 'harvest'
      }
    );
    // the pen: a small fenced square beside the plot
    const px = side > 0 ? x0 + w + 1 : x0 - 4,
      py = y0 + 1;
    fenceRow(px * T, (px + 3) * T, py * T + 8);
    fenceRow(px * T, (px + 3) * T, (py + 3) * T - 4);
    if (has('tuskPigs')) m.place('tuskPigs', (px + 1.5) * T, (py + 2) * T, { lore: 'pigs' });
    if (has('tuskSty')) m.place('tuskSty', (px + 1.5) * T, (py + 1.2) * T, { lore: 'sty' });
    if (extra)
      m.place(extra, (side > 0 ? x0 - 1 : x0 + w + 1) * T, (y0 + 2.5) * T, {
        lore: extra === 'well' ? 'well' : 'washing'
      });
    if (has('tuskFarmhouse'))
      m.place('tuskFarmhouse', (x0 + w / 2) * T, (y0 - 0.2) * T, { lore: 'farmhouse' });
    // the plot itself, for ✋
    m.place('stone', (x0 + w - 0.5) * T, (y0 + 0.6) * T, { lore: 'plot' });
  }
  if (has('tuskBoar'))
    for (const [x, y] of [
      [22, 16],
      [41, 24],
      [12, 31]
    ])
      m.place('tuskBoar', x * T, y * T, { lore: 'pigs' });
  m.place('cart', 46 * T, 19 * T + 10);
  m.place('handcartSacks', 13 * T, 19 * T + 20, { lore: 'harvest' });
  if (has('tuskPalisade'))
    for (let y = 2 * T; y < m.H - T; y += 2 * T)
      if (Math.abs(y - (ROAD + 1) * T) > 2 * T) m.place('tuskPalisade', 54 * T + 30, y, { lore: 'palisade' });
  // Hollin Hold's gate across the March Road, shut against the Dominion
  if (has('tuskGate')) m.place('tuskGate', 53 * T, (ROAD + 2) * T + 10, { lore: 'palisade' });

  // ── the spiral shrine on the rise, ringed by the ancestor stones ──
  const SX = 45 * T,
    SY = 35 * T;
  m.place(has('tuskSpiralShrine') ? 'tuskSpiralShrine' : 'shrine', SX, SY, { lore: 'shrine' });
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    m.place(i % 2 ? 'stone' : 'rocks1', SX + Math.cos(a) * 3.4 * T, SY + Math.sin(a) * 1.6 * T + 30, {
      lore: 'stones'
    });
  }

  // keep the holdings, the lanes and the road clear of the woods and scatter
  const keep = HOLDINGS.map(([x0, y0, w, h]) => ({
    x: (x0 - 5) * T,
    y: (y0 - 1) * T,
    w: (w + 10) * T,
    h: (h + 3) * T
  })).concat(
    [
      [38 * T, 31 * T, 14 * T, 7 * T],
      [48 * T, 17 * T, 8 * T, 8 * T],
      [0, ROAD * T - 20, W, 2 * T + 40],
      [15 * T, 3 * T, 3 * T, 17 * T],
      [31 * T, 3 * T, 3 * T, 17 * T]
    ].map(([x, y, w, h]) => ({ x, y, w, h }))
  );
  m.blocks.push(...keep);
  m.edgeWoods(900, T * 3, () => (m.r() < 0.9 ? 'tree' : 'deadtree'));
  m.scatter(200, [
    ['tree', 5],
    ['bush', 4],
    ['flowerbush', 3],
    ['stump', 1],
    ['logs', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  m.spawns = {
    west: [3 * T, 21 * T],
    holdings: [20 * T, 21 * T],
    shrine: [44 * T, 30 * T],
    road: [49 * T, 21 * T],
    camp: [3 * T, 21 * T]
  };
  m.exits = [];
  m.music = 'audio/front_lines/tusk.mp3'; // the act's theme: python3 tools/music/front_lines.py tusk
  return m;
};
