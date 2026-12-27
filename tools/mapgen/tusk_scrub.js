// The Hollin Scrub: forest and scrubland behind the Tuskhold line, where the Front Lines push the orcs' soldiers
// back (js/front_lines.js). A winding track east through thorn, bracken and birch-scrub, glades for fighting
// in, the Hollin hunters' stand, and the Greywater with its old orc stone bridge (the ford skirmish). The
// Tuskholders' boar-skull way-markers go in once their art exists (`has`).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  track: [
    'The Hunters’ Track',
    'Narrow and well kept: someone clears the brambles every spring. Boar tracks everywhere, and the prints of orc boots beside them.'
  ],
  bridge: [
    'The Greywater Bridge',
    'Old orc stonework, older than the Dominion: every keystone is carved with a little spiral. A Dominion surveyor has chalked a number on the parapet.'
  ],
  glade: [
    'A Glade',
    'Bracken and foxgloves. A boar wallow, the mud still wet. Whoever was here left in a hurry.'
  ],
  marker: [
    'A Way-Marker',
    'A boar’s skull on a post, painted with a red spiral: the Hollin hunters’ sign that this is Hollin land.'
  ]
};

module.exports = function tuskScrub(rects) {
  const m = new MapBuilder(rects, {
    id: 'tusk_scrub',
    name: 'The Hollin Scrub',
    cols: 54,
    rows: 38,
    seed: 8844
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];
  const RIV = { c0: 38, c1: 40 };

  // ── ground: grass, worn patches, a winding track, the Greywater ──
  m.wornPatches(30);
  let y = 22;
  const trackY = [];
  for (let x = 0; x < m.cols; x++) {
    if (x % 5 === 0 && x > 2 && x < m.cols - 3)
      y = Math.max(8, Math.min(28, y + Math.round((m.r() - 0.5) * 4)));
    if (x >= RIV.c0 - 3 && x <= RIV.c1 + 3) y = 18; // straight across the bridge
    m.fill(x, y, x, y + 1, 'D');
    trackY.push(y);
  }
  // join the steps of the track so it's continuous
  for (let x = 1; x < m.cols; x++) {
    const a = trackY[x - 1],
      b = trackY[x];
    if (a !== b) m.fill(x, Math.min(a, b), x, Math.max(a, b) + 1, 'D');
  }
  m.fill(RIV.c0, 0, RIV.c1, m.rows - 1, 'W');
  m.flow = 'S';
  m.placeBridge('bridgeTopStone', RIV.c0, RIV.c1, 19 * T, 'bridge');

  // the glades where the fights happen, kept open
  const GLADES = [
    [10, 14, 9, 9],
    [22, 9, 10, 9],
    [24, 22, 9, 8],
    [31, 14, 6, 10],
    [43, 13, 8, 12]
  ];
  for (const [gx, gy, gw, gh] of GLADES)
    for (let yy = gy; yy < gy + gh; yy++)
      for (let xx = gx; xx < gx + gw; xx++) if (m.k[yy][xx] === 'G' && m.r() < 0.06) m.k[yy][xx] = 'd';
  const keep = GLADES.map(([x, y, w, h]) => ({ x: x * T, y: y * T, w: w * T, h: h * T })).concat(
    trackY.map((ty, x) => ({ x: x * T, y: ty * T - 10, w: T, h: 2 * T + 20 }))
  );
  // a few things in the glades: stumps, fallen logs, a boulder (cover)
  for (const [gx, gy, gw, gh] of GLADES)
    for (let i = 0; i < 3; i++)
      m.tryPlace(
        ['efLog', 'stump', 'boulder3', 'rocks1', 'bush'][Math.floor(m.r() * 5)],
        (gx + 1 + m.r() * (gw - 2)) * T,
        (gy + 1 + m.r() * (gh - 2)) * T,
        40
      ) && (m.objs[m.objs.length - 1].lore = 'glade');
  if (has('tuskMarker'))
    for (const x of [6, 30, 47]) m.place('tuskMarker', x * T, (trackY[x] - 0.4) * T, { lore: 'marker' });

  // ── the scrub and the wood: thick between the glades ──
  m.blocks.push(...keep);
  m.edgeWoods(1400, T * 3.4, () => (m.r() < 0.9 ? 'tree' : 'deadtree'));
  m.scatter(520, [
    ['tree', 6],
    ['bush', 6],
    ['flowerbush', 2],
    ['efFern1', 3],
    ['efFern2', 3],
    ['efFernBig', 2],
    ['efFoxgloves', 1],
    ['stump', 2],
    ['rocks2', 1],
    ['efLog', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  m.spawns = {
    west: [2 * T, (trackY[2] + 1) * T],
    ford: [34 * T, 19 * T],
    east: [50 * T, (trackY[50] + 1) * T]
  };
  m.exits = [];
  m.music = 'audio/front_lines/tusk.mp3'; // the act's theme: python3 tools/music/front_lines.py tusk
  return m;
};
