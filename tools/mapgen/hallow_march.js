// The Hale Marches: Stillmark's eastern border, where the Front Lines' second act begins (js/front_lines.js,
// docs/frontlines-design.md, "Act II: the Stillmark war"). The Brazen Dominion, flush from the Tusk March, has
// broken its truce and marches west. A tidy, pious border village (Sedgecombe): slate-roofed houses along the
// Hale Road, a green with a well, the Chapel of the Still Flame, and at the crossroads the witch-finders' gallows
// and their notice board. Grain fields round it, woods at the edges, and the Dominion's camp in the east.
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  road: [
    'The Hale Road',
    'West to Hale, Stillmark’s capital. Milestones every mile, each carved with a snuffed candle: the sign of the Still Flame.'
  ],
  village: [
    'Sedgecombe',
    'A neat village, shutters closed. Every door has a little iron nail driven in above it, against witchcraft.'
  ],
  chapel: [
    'The Chapel of the Still Flame',
    'Stillmark’s faith: magic is a fire that eats whoever holds it, and the faithful keep their candles snuffed. Inside, a candle that has never been lit, under glass. Over the door, half chiselled away, an older name for the land: HALLOWMARK. The Still Flame renamed it when it rose to rule the region.'
  ],
  gallows: [
    'The Witch-Finders’ Gallows',
    'Newer than anything else in Sedgecombe. The rope is gone. Under it a stone, worn by knees.'
  ],
  notice: [
    'A Witch-Finders’ Notice',
    'BY ORDER OF THE WARDENS OF THE HALE. Any person showing the Taint (fevers that light the room, a touch that frosts the cup, dreams that come true) is to be brought to the Wardens. They will be cared for at Stillwater. Reward: ten marks.'
  ],
  well: ['The Village Well', 'A notice nailed to the winch: no water to be drawn by the Tainted.'],
  field: [
    'Barley',
    'Stillmark grows grain, field on field of it, and feeds itself and the Pale with it. Not a sack has ever gone east. This autumn the Dominion has come to take it.'
  ],
  hedgewitch: [
    'A Shuttered Cottage',
    'Bundles of herbs drying under the eaves, and a sprig of rowan over the door. Someone in this house knows more than they should about fevers.'
  ],
  camp: [
    'The Dominion Camp',
    'Brass and canvas. The Prefect’s tent has a press in it: he prints a new broadsheet every morning. Today’s says STILLMARK HARBOURS WITCHES.'
  ],
  standard: [
    'A Dominion Standard',
    'The crossed hammers. Six months ago the Dominion and Stillmark signed a truce under this banner.'
  ]
};

module.exports = function hallowMarch(rects) {
  const m = new MapBuilder(rects, {
    id: 'hallow_march',
    name: 'The Hale Marches',
    cols: 54,
    rows: 38,
    seed: 4417
  });
  const { W, H } = m;
  m.lore = LORE;
  const ROAD = 19; // the Hale Road's rows ROAD..ROAD+1

  // ── ground: grass, the road, the green, lanes, fields of barley (tilled) ──
  m.wornPatches(25);
  m.fill(0, ROAD, m.cols - 1, ROAD + 1, 'R');
  m.fill(19, 14, 27, ROAD - 1, 'P'); // the green
  m.fill(23, 6, 23, 13, 'D'); // the lane up to the chapel
  m.fill(12, ROAD + 2, 12, 33, 'D'); // a lane south to the fields
  m.fill(36, 4, 36, ROAD - 1, 'D'); // a lane north to the fields
  const FIELDS = [
    [3, 4, 8, 5],
    [38, 4, 9, 5],
    [4, 28, 7, 5],
    [15, 28, 9, 5],
    [30, 27, 8, 6]
  ];
  for (const [x, y, w, h] of FIELDS) m.fill(x, y, x + w - 1, y + h - 1, 'D');

  // ── the village: houses facing the road on its north side, backs on its south side ──
  const fronts = [
    'house1_slate',
    'house2_slate',
    'house4',
    'house4_slate',
    'house6',
    'house6_slate',
    'house1'
  ];
  let x = 4 * T;
  let i = 0;
  const hedge = 2; // the third house on the north side is the hedge-witch's
  while (x < 17 * T) {
    const k = fronts[i % fronts.length],
      s = m.size(k);
    m.place(k, x + s.w / 2, ROAD * T - 4, { lore: i === hedge ? 'hedgewitch' : 'village' });
    x += s.w + 18;
    i++;
  }
  x = 29 * T;
  while (x < 41 * T) {
    const k = fronts[i % fronts.length],
      s = m.size(k);
    m.place(k, x + s.w / 2, ROAD * T - 4, { lore: 'village' });
    x += s.w + 18;
    i++;
  }
  const backs = ['backSlate', 'backTerra1', 'backTerra2', 'backSlate'];
  x = 3 * T;
  i = 0;
  while (x < 40 * T) {
    const k = backs[i % backs.length],
      s = m.size(k);
    if (x + s.w > 10.5 * T && x < 14 * T) {
      x = 14 * T; // the lane south
      continue;
    }
    m.place(k, x + s.w / 2, (ROAD + 2) * T + s.h * 0.62, { lore: 'village' });
    x += s.w + 30;
    i++;
  }
  // the chapel above the green, the well on it, the gallows at the crossroads
  m.place('chapel', 23 * T, 13 * T + 20, { lore: 'chapel' });
  m.place('well', 21 * T, 16 * T + 30, { lore: 'well' });
  m.place('benchPlain', 25 * T + 20, 15 * T + 40, { lore: 'village' });
  m.place('gallows', 18 * T - 10, 17 * T + 40, { lore: 'gallows' });
  m.place('noticeBoard', 19 * T + 40, ROAD * T - 6, { lore: 'notice' });
  for (const lx of [8, 17, 28, 34, 44]) m.place('lanternPost', lx * T, ROAD * T - 2, { lore: 'road' });

  // the fields: barley sheaves and sacks, fences along the road side
  const fw = m.size('fence').w - 4;
  for (const [fx, fy, w, h] of FIELDS) {
    for (let px = fx * T + fw / 2; px <= (fx + w) * T - fw / 2; px += fw)
      m.place(m.r() < 0.1 ? 'brokenFence' : 'fence', px, (fy + h) * T + 14, { lore: 'field' });
    m.place(m.r() < 0.5 ? 'sacksGrain' : 'handcartSacks', (fx + 1) * T, (fy + 1.5) * T, { lore: 'field' });
  }

  // ── the Dominion's camp in the east ──
  for (const y of [9, 15, 25, 31]) m.place('bannerHammers', 48 * T, y * T, { lore: 'standard' });
  m.place('wagonCovered', 50 * T, 13 * T, { lore: 'camp' });
  m.place('wagonCovered', 50 * T + 20, 26 * T, { lore: 'camp' });
  m.place('crate4', 46 * T, 24 * T, { lore: 'camp' });
  m.place('sacks', 47 * T, 17 * T + 30, { lore: 'camp' });
  m.place('barrelsTrio', 46 * T, 23 * T + 10, { lore: 'camp' });

  // woods round the edges, trees and bushes about, kept off the road, the green and the camp
  const keep = [
    [0, ROAD * T - 30, W, 2 * T + 60],
    [17 * T, 12 * T, 12 * T, 8 * T],
    [44 * T, 6 * T, 10 * T, 28 * T],
    [11 * T, (ROAD + 2) * T, 3 * T, 13 * T],
    [35 * T, 3 * T, 3 * T, 16 * T]
  ]
    .map(([x, y, w, h]) => ({ x, y, w, h }))
    .concat(FIELDS.map(([x, y, w, h]) => ({ x: x * T - 20, y: y * T - 20, w: w * T + 40, h: h * T + 60 })));
  m.blocks.push(...keep);
  m.edgeWoods(900, T * 2.6, () => (m.r() < 0.92 ? 'tree' : 'deadtree'));
  m.scatter(160, [
    ['tree', 5],
    ['bush', 4],
    ['flowerbush', 3],
    ['stump', 1],
    ['rocks1', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  m.spawns = {
    camp: [49 * T, 20 * T],
    village: [24 * T, 20 * T],
    west: [3 * T, 20 * T]
  };
  m.exits = [];
  m.music = 'audio/front_lines/still.mp3'; // the act's theme: python3 tools/music/front_lines.py still
  return m;
};
