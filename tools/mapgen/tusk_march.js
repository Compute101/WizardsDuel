// The Tusk March: the border country between the Brazen Dominion and the Tuskholds, where the Front Lines
// skirmishes are fought (js/front_lines.js). The Dominion's camp is on the west bank of the Greywater; over
// the stone bridge are the Tuskhold farms: fenced fields, the harvest stacked by the lanes, a well, and on the
// rise to the south-east the spiral shrine of the ancestors. The March Road runs on east to Hollin Hold.
//
// The orcs here are settled farmers with walled towns and their own faith, not raiders, so the farmland
// matters. Their own buildings (farmhouses, a granary, the spiral shrine, the hold's palisade and gate) wait
// for art (docs/art-prompts.md, "The Tusk March"; js/placeholders.js): each goes in once its piece is in the
// atlases (`has`). Until then the shrine stands in with the wayside shrine (it's the third skirmish's
// centrepiece) and the rest is left out, by the user's rule (no borrowed art that doesn't fit).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  bridge: [
    'The Greywater Bridge',
    'Old orc stonework, older than the Dominion: every keystone is carved with a little spiral. A Dominion surveyor has chalked a number on the parapet.'
  ],
  camp: [
    'The Dominion Camp',
    'Brass-hammer standards, wagons of salt pork, a quartermaster who counts everything twice. Conscripts sleep in the wagons; the officers have tents back over the hill.'
  ],
  standard: [
    'A Dominion Standard',
    'The crossed hammers of the Brazen Dominion on a field of brass. "WHAT WE STRIKE, WE OWN," it says underneath.'
  ],
  field: [
    'A Tuskhold Field',
    'Barley, cut and stooked. The furrows are dead straight and every field has a little spiral stone at its corner, for the ancestors who broke the ground.'
  ],
  harvest: [
    'The Harvest',
    "Sacks of barley and baskets of apples, waiting for a cart that hasn't come. Someone has tied a red rag to the sacks: the mark that they're spoken for, by a family."
  ],
  well: ['A Farm Well', 'A bucket on a chain and a ladle carved like a boar. The water is sweet.'],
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
  granary: ['The Granary', 'Raised on stones against the rats, and full. The winter depends on it.'],
  palisade: ['The Hold Wall', 'Oak stakes as thick as a man, and a walkway behind them. Faces watch you.']
};

module.exports = function tuskMarch(rects) {
  const m = new MapBuilder(rects, {
    id: 'tusk_march',
    name: 'The Tusk March',
    cols: 56,
    rows: 40,
    seed: 6620
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];
  const RIV = { c0: 27, c1: 29 },
    ROAD = 20; // the March Road's rows ROAD..ROAD+1

  // ── ground: grass, worn patches, the March Road, lanes, the fields, the Greywater ──
  m.wornPatches(90);
  m.fill(0, ROAD, m.cols - 1, ROAD + 1, 'D'); // a dirt road out here
  m.fill(3, 15, 13, 26, 'D'); // the camp's trodden ground
  m.fill(40, 4, 40, ROAD - 1, 'D'); // the lane north, between the fields
  m.fill(31, 10, 50, 10, 'D'); // and across them
  m.fill(44, ROAD + 2, 44, 32, 'D'); // the lane south, up to the shrine
  m.fill(40, 33, 50, 36, 'd'); // the shrine's rise, worn by feet
  // the fields: worn grass where the barley was cut, each in its fence
  const FIELDS = [
    [32, 4, 38, 8],
    [42, 4, 50, 8],
    [32, 12, 38, 17],
    [42, 12, 50, 17],
    [31, 24, 41, 30]
  ];
  for (const [x0, y0, x1, y1] of FIELDS) m.fill(x0, y0, x1, y1, 'd');
  m.fill(RIV.c0, 0, RIV.c1, m.rows - 1, 'W');
  m.flow = 'S';
  m.placeBridge('bridgeTopStone', RIV.c0, RIV.c1, (ROAD + 1) * T, 'bridge');

  // ── the Dominion's camp, west of the river ──
  for (const [x, y] of [
    [4 * T, 15 * T + 40],
    [13 * T, 15 * T + 40],
    [4 * T, 26 * T],
    [13 * T, 26 * T]
  ])
    m.place('bannerHammers', x, y, { lore: 'standard' });
  m.place('wagonCovered', 6 * T, 17 * T, { lore: 'camp' });
  m.place('wagonCovered', 10 * T, 17 * T, { lore: 'camp' });
  m.place('wagon', 6 * T, 25 * T + 20);
  m.place('barrelsTrio', 11 * T, 24 * T + 40);
  m.place('crate4', 8 * T, 24 * T + 50);
  m.place('sacks', 12 * T + 30, 18 * T + 30);
  m.place('logs', 3 * T + 20, 22 * T + 50);
  m.place('noticeBoard', 9 * T + 30, 19 * T + 20, { lore: 'standard' });

  // ── the farms over the bridge ──
  for (const [x0, y0, x1, y1] of FIELDS) {
    // fence the field's north and south edges, with a gap toward the lane
    const fw = m.size('fence').w - 4;
    for (const fy of [y0 * T + 8, (y1 + 1) * T - 4])
      for (let x = x0 * T + fw / 2; x < (x1 + 1) * T - fw / 2; x += fw) {
        if (Math.abs(x - 40 * T - T / 2) < fw || m.r() < 0.08) continue; // the gate to the lane, and the odd gap
        m.place(m.r() < 0.12 ? 'brokenFence' : 'fence', x, fy, { lore: 'field' });
      }
    // the harvest stacked at the field's corner
    m.place(m.r() < 0.5 ? 'sacksGrain' : 'cratesProduce', (x0 + 1) * T, (y0 + 2) * T, { lore: 'harvest' });
  }
  m.place('handcartGreens', 39 * T, 11 * T + 30, { lore: 'harvest' });
  m.place('basketApples', 41 * T + 30, 18 * T + 20, { lore: 'harvest' });
  m.place('cart', 46 * T, 19 * T + 10);
  m.place('well', 36 * T, 19 * T + 30, { lore: 'well' });
  // the farmsteads, the granary, the hold's palisade: once their art exists
  if (has('tuskFarmhouse')) {
    m.place('tuskFarmhouse', 35 * T, 11 * T, { lore: 'farmhouse' });
    m.place('tuskFarmhouse', 47 * T, 11 * T, { lore: 'farmhouse' });
  }
  if (has('tuskGranary')) m.place('tuskGranary', 34 * T, 23 * T, { lore: 'granary' });
  if (has('tuskPalisade'))
    for (let y = 2 * T; y < m.H - T; y += 2 * T)
      if (Math.abs(y - (ROAD + 1) * T) > 2 * T) m.place('tuskPalisade', 54 * T + 30, y, { lore: 'palisade' });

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

  // keep the battle grounds clear of the woods and scatter
  const keep = [
    [2 * T, 14 * T, 13 * T, 14 * T], // the camp
    [20 * T, 17 * T, 16 * T, 8 * T], // both ends of the bridge
    [30 * T, 3 * T, 22 * T, 16 * T], // the fields
    [30 * T, 22 * T, 13 * T, 10 * T], // the south field
    [38 * T, 31 * T, 14 * T, 7 * T], // the shrine
    [48 * T, 17 * T, 8 * T, 8 * T], // the road east
    [0, ROAD * T - 20, W, 2 * T + 40] // the March Road
  ].map(([x, y, w, h]) => ({ x, y, w, h }));
  m.blocks.push(...keep);
  m.edgeWoods(900, T * 3, () => (m.r() < 0.9 ? 'tree' : 'deadtree'));
  m.scatter(230, [
    ['tree', 6],
    ['bush', 4],
    ['flowerbush', 2],
    ['rocks2', 1],
    ['stump', 2],
    ['logs', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  // where each skirmish starts (js/front_lines.js uses tiles; these are for walking in)
  m.spawns = {
    camp: [8 * T, 21 * T],
    bridge: [24 * T, 21 * T],
    fields: [36 * T, 21 * T],
    shrine: [44 * T, 30 * T],
    road: [49 * T, 21 * T]
  };
  m.exits = [];
  return m;
};
