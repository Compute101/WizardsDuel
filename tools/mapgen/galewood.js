// The two places Sylvara's quest goes beyond the Moriquende's hexes (js/explore_sylvara.js,
// docs/companion-quests-design.md): west of the wood's western rim, reached from the hex the crew is felling in.
//   galewood_camp        the felling camp: galewood stumps, sawpits, tents, the timber slide down to the river
//   galewood_camp_briar  the same camp the night after, with the briar come up through the stumps
//   briar_heart          Ysbail's grove in the Wildwood: a dead ring of galewood round the oldest tree
// Exits are put on by the quest (js/explore_sylvara.js, buildMap), as where they lead depends on it; the maps
// keep them open. Briar pieces are sheet 55's (`wdBriar…`) once it's cut, else the stand-ins (`phBriar…`).
'use strict';
const { MapBuilder, T, P } = require('./builder');
const IDS = ['galewood_camp', 'galewood_camp_briar', 'briar_heart'];

const CAMP_LORE = {
  galestump: [
    'A Galewood Stump',
    'Wider than a cart, and cut flat. The sap is still coming, a week on: dark, slow, and warmer than it ought to be.'
  ],
  galewood: [
    'Galewood',
    'It grew where the wind never stops, and every year of it is wound round the last like rope. Somebody has chalked a number on it.'
  ],
  sawpit: [
    'A Sawpit',
    'One man on top and one underneath, and the one underneath gets the sawdust. There’s a queue of trunks waiting their turn.'
  ],
  slide: [
    'The Timber Slide',
    'Greased logs, all the way down the bank. A trunk goes in at the top and the river has it before you’ve finished saying so.'
  ],
  tent: [
    'An Orc Tent',
    'Hides over poles, laced tight. Inside it’s swept. Harrow folk travel light, and tidily.'
  ],
  survey: [
    'The Surveyor’s Station',
    'A brass gauge that counts the wind, a very small folding stool, and a banner: the airship of House Quarrender, of Gilden.'
  ],
  stores: ['Stores', 'Flour, rope, axe-heads in oil, and a barrel marked NOT FOR GOBLINS in two languages.'],
  river: ['The Galewater', 'Cold and quick, and off to the Sunset Ocean with whatever you give it.'],
  wild: [
    'Toward the Wildwood',
    'The trees over there aren’t the Moriquende’s. Nobody has pruned them, or thanked them, for three hundred years.'
  ],
  briar: ['Briar', 'It came up through the stumps, all in one night. The tents are in there somewhere.']
};
const HEART_LORE = {
  oldest: [
    'The Oldest Tree',
    'It was a galewood once. There’s a hollow in it the shape of someone standing very straight.'
  ],
  dead: [
    'Dead Galewood',
    'Grey, upright and quite dry, in a ring too even to have grown that way. Not a leaf on the ground. Somebody has cleared them up.'
  ],
  briar: ['Briar', 'Every cane is trained the same way round, like hair that’s been brushed.'],
  stone: [
    'A Waystone',
    'A single leaf, cut into it. The Moriquende has the same ones. So this was somewhere people walked to, and were meant to find.'
  ],
  bench: [
    'Two Seats',
    'Two log seats, side by side under the thorns, worn on both. One of them has been dusted.'
  ]
};

const blobFill = (m, cx, cy, rx, ry, c, on = 'LJd') => {
  const a = m.r() * 6.28;
  for (let y = Math.floor(cy - ry * 1.2); y <= cy + ry * 1.2; y++)
    for (let x = Math.floor(cx - rx * 1.2); x <= cx + rx * 1.2; x++) {
      const dx = (x + 0.5 - cx) / rx,
        dy = (y + 0.5 - cy) / ry;
      if (
        Math.hypot(dx, dy) <= 1 + 0.13 * Math.sin(Math.atan2(dy, dx) * 3 + a) &&
        on.includes(m.at(x, y) || '-')
      )
        m.k[y][x] = c;
    }
};
// a path two tiles wide through these tile points
const path = (m, pts) => {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1],
      [bx, by] = pts[i],
      n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
    for (let j = 0; j <= n; j++) {
      const x = Math.round(ax + ((bx - ax) * j) / n),
        y = Math.round(ay + ((by - ay) * j) / n);
      m.fill(x, y, x + 1, y + 1, 'm');
    }
  }
};
// what the pieces must keep off: every path tile, and any clearings given
const keepOff = (m, more) => {
  const out = more.map(([x, y, w, h]) => ({ x: x * T, y: y * T, w: w * T, h: h * T }));
  m.k.forEach((row, y) =>
    row.forEach((c, x) => c === 'm' && out.push({ x: x * T, y: y * T - 8, w: T, h: T + 16 }))
  );
  return out;
};
const brier = (m, name) => (m.rects['wd' + name] ? 'wd' + name : 'ph' + name);

function camp(rects, id) {
  const over = id === 'galewood_camp_briar';
  const m = new MapBuilder(rects, {
    id,
    name: over ? 'The Felling Camp, Overrun' : 'The Felling Camp',
    cols: 54,
    rows: 42,
    seed: 9701
  });
  const { W, H } = m;
  m.lore = CAMP_LORE;
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'L');
  for (let i = 0; i < 16; i++) blobFill(m, m.r() * 54, m.r() * 40, 2 + m.r() * 4, 1.5 + m.r() * 2.5, 'J');
  // the ground they've worked bare, and the river along the south
  blobFill(m, 27, 19, 17, 10, 'd');
  for (let x = 0; x < m.cols; x++) {
    const y = 36 + Math.round(1.4 * Math.sin(x / 7));
    m.fill(x, y, x, y + 3, 'O');
  }
  path(m, [
    [53, 20],
    [44, 20],
    [36, 21],
    [27, 20],
    [16, 20],
    [8, 19],
    [0, 19]
  ]);
  path(m, [
    [27, 20],
    [26, 27],
    [28, 33]
  ]);
  path(m, [
    [36, 21],
    [38, 13]
  ]);

  // the surveyor's station up the bank, the tents, the sawpits by the slide
  m.place('wagonCovered', 40 * T, 11.8 * T, { lore: 'survey' });
  m.place('windGauge', 36.4 * T, 12 * T, { lore: 'survey', scale: 0.45 });
  m.place('bannerQuarrender', 43.4 * T, 12.4 * T, { lore: 'survey', scale: 0.45 });
  for (const [x, y] of [
    [17, 12.4],
    [23.5, 11.4],
    [30, 12]
  ])
    m.place('tuskTent', x * T, y * T, { lore: 'tent' });
  m.place('rocks3', 24 * T, 15 * T, { lore: 'tent' });
  m.glows.push({ x: 24 * T, y: 15 * T, r: 170, c: '255,160,70' });
  for (const [k, x, y] of [
    ['crate3', 33.6, 12.6],
    ['sacks', 34.8, 13.2],
    ['barrel3', 33.2, 13.4]
  ])
    m.place(k, x * T, y * T, { lore: 'stores' });
  for (const [x, y] of [
    [20, 27],
    [33.5, 27.4]
  ]) {
    m.place('logs', x * T, y * T, { lore: 'sawpit', scale: 1.4 });
    m.place('logs', (x - 1.9) * T, (y + 1) * T, { lore: 'sawpit', scale: 1.1 });
    m.place('planksPile', (x + 2.1) * T, (y + 0.4) * T, { lore: 'sawpit' });
  }
  m.place('wagon', 46.4 * T, 18.4 * T, { lore: 'stores' });
  for (const y of [30.4, 32, 33.6]) {
    m.place('logs', 25.4 * T, y * T, { lore: 'slide', scale: 1.1 });
    m.place('logs', 31.2 * T, y * T, { lore: 'slide', scale: 1.1 });
  }
  // galewood: the stumps of what's gone, thickest to the west, and a last few standing with numbers on
  const stumps = [];
  for (let n = 0; n < 900 && stumps.length < 26; n++) {
    const x = 4 + m.r() * 34,
      y = 14 + m.r() * 18;
    if (stumps.some(s => Math.hypot(s[0] - x, s[1] - y) < 3.1)) continue;
    const c = m.at(Math.floor(x), Math.floor(y));
    if (c === 'm' || c === 'O' || (Math.hypot(x - 27, (y - 20) * 1.3) < 4.5 && !over)) continue;
    const o = { kind: 'efStump', x: x * T, y: y * T, scale: 0.72 };
    const b = P.footBoxes(rects, o)[0];
    if (!b || m.boxes.some(q => P.overlap(b, q, 26))) continue;
    if (keepOff(m, []).some(q => P.overlap(b, q, 4))) continue;
    m.place('efStump', o.x, o.y, { scale: 0.72, lore: 'galestump' });
    stumps.push([x, y]);
  }
  const clearings = [
    [21, 17, 14, 8],
    [36, 12, 6, 4],
    [24, 27, 7, 5]
  ];
  const keep = keepOff(m, clearings);
  m.blocks.push(...keep);
  for (const [x, y] of [
    [5, 12],
    [9, 9],
    [12.5, 30],
    [6, 28],
    [14, 7]
  ])
    if (m.tryPlace('tree', x * T, y * T, 8))
      Object.assign(m.objs[m.objs.length - 1], { scale: 1.5, lore: 'galewood' });
  if (over) {
    // up through every stump, and over the tents
    for (const [x, y] of stumps) {
      m.place(brier(m, 'BriarStain' + (m.r() < 0.5 ? 1 : 2)), x * T, y * T + 40, { decal: true });
      for (let i = 0; i < 6; i++)
        if (
          m.tryPlace(
            brier(m, 'Briar' + (1 + Math.floor(m.r() * 3))),
            (x + (m.r() - 0.5) * 3.4) * T,
            (y + (m.r() - 0.4) * 2.6) * T,
            0,
            true
          )
        )
          m.objs[m.objs.length - 1].lore = 'briar';
    }
    for (const [x, y] of [
      [17, 13],
      [23.5, 12.2],
      [30, 12.8],
      [40, 12.4]
    ])
      m.place(brier(m, 'BriarWall'), x * T, y * T + 6, { lore: 'briar' });
    m.fx = 'shade';
    m.haze = '60,16,44,0.16';
    m.dark = 0.25;
  }
  m.edgeWoods(1300, T * 4.6, (x, y) => (over && x < 20 * T && m.r() < 0.6 ? 'deadtree' : 'tree'));
  m.scatter(over ? 120 : 200, [
    ['tree', 5],
    ['bush', 3],
    ['efFern1', 3],
    ['efFern2', 3],
    ['efFernBig', 2],
    ['efFoxgloves', 1],
    ['rocks2', 1]
  ]);
  m.blocks.splice(m.blocks.length - keep.length, keep.length);
  m.blocks.push({ x: 0, y: 0, w: W, h: 1.6 * T }, { x: 0, y: H - 1.4 * T, w: W, h: 1.4 * T });
  m.spawns = {
    start: [51 * T, 21 * T],
    e: [51 * T, 21 * T],
    w: [3 * T, 20 * T],
    middle: [29 * T, 20.6 * T],
    grunna: [24.5 * T, 17.4 * T],
    gusk: [38.6 * T, 13.4 * T],
    feller1: [20.6 * T, 24.6 * T],
    feller2: [32 * T, 24.4 * T],
    goblin: [35 * T, 15.6 * T]
  };
  return m;
}

function heart(rects, id) {
  const m = new MapBuilder(rects, { id, name: 'The Heart of the Briar', cols: 46, rows: 40, seed: 9777 });
  const { W, H } = m;
  m.lore = HEART_LORE;
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'L');
  for (let i = 0; i < 26; i++)
    blobFill(m, m.r() * 46, m.r() * 40, 2 + m.r() * 4, 1.4 + m.r() * 2.4, 'e', 'L');
  // the grove: a swept ring of bare earth
  blobFill(m, 20, 19, 12, 8.6, 'e', 'Le');
  blobFill(m, 20, 19, 9, 6.2, 'd', 'Le');
  path(m, [
    [45, 21],
    [38, 22],
    [31, 20],
    [26, 20]
  ]);
  m.place('deadtree', 20 * T, 16.6 * T, { scale: 3.4, lore: 'oldest' });
  m.place(brier(m, 'BriarWall'), 17.4 * T, 17 * T, { lore: 'briar' });
  m.place(brier(m, 'BriarWall'), 22.8 * T, 16.8 * T, { lore: 'briar' });
  m.place(brier(m, 'BriarHeart'), 14.6 * T, 15.4 * T, { lore: 'briar' });
  m.place(brier(m, 'BriarHeart'), 25.6 * T, 15 * T, { lore: 'briar' });
  for (const x of [14.6, 25.6]) m.glows.push({ x: x * T, y: 14.4 * T, r: 190, c: '255,60,90' });
  m.glows.push({ x: 20 * T, y: 16 * T, r: 260, c: '190,120,200' });
  m.place('efStone', 30.6 * T, 17.6 * T, { scale: 0.45, lore: 'stone' });
  m.place('efLog', 13.4 * T, 24.6 * T, { scale: 0.4, lore: 'bench' });
  m.place('efLog', 16 * T, 24.9 * T, { scale: 0.4, lore: 'bench' });
  const keep = keepOff(m, [[12, 16, 17, 8]]);
  // the ring of dead galewood, too even to have grown, open where the path comes in
  for (let a = 0; a < 6.28; a += 0.29) {
    const x = (20 + Math.cos(a) * 12.6) * T,
      y = (19.6 + Math.sin(a) * 9.4) * T,
      b = P.footBoxes(rects, { kind: 'deadtree', x, y, scale: 1.5 });
    if (b.some(q => keep.some(k => P.overlap(q, k, 6)))) continue;
    m.place('deadtree', x, y, { scale: 1.5, lore: 'dead' });
  }
  for (let i = 0; i < 26; i++)
    m.place(brier(m, 'BriarRoots' + (1 + (i & 1))), (8 + m.r() * 26) * T, (12 + m.r() * 16) * T, {
      decal: true
    });
  m.blocks.push(...keep);
  for (let i = 0; i < 900; i++) {
    const x = m.r() * W,
      y = 2 * T + m.r() * (H - 3 * T),
      d = Math.hypot(x / T - 20, (y / T - 19.6) * 1.32);
    if (d < 13.4) continue;
    const q = m.r();
    const k = q < 0.5 ? brier(m, 'Briar' + (1 + Math.floor(m.r() * 3))) : 'deadtree';
    if (m.tryPlace(k, x, y, 4, true)) m.objs[m.objs.length - 1].lore = q < 0.5 ? 'briar' : 'dead';
  }
  m.blocks.splice(m.blocks.length - keep.length, keep.length);
  m.blocks.push(
    { x: 0, y: 0, w: W, h: 1.6 * T },
    { x: 0, y: H - 1.4 * T, w: W, h: 1.4 * T },
    { x: 0, y: 0, w: 1.4 * T, h: H }
  );
  m.fx = 'shade';
  m.haze = '60,16,44,0.18';
  m.dark = 0.42;
  m.spawns = {
    start: [43 * T, 22 * T],
    e: [43 * T, 22 * T],
    middle: [26 * T, 21 * T],
    ysbail: [20.4 * T, 18.6 * T]
  };
  return m;
}

module.exports = (rects, id) => {
  const m = id === 'briar_heart' ? heart(rects, id) : camp(rects, id);
  m.music = 'audio/moriquende_theme.mp3';
  m.arena = 'forest';
  return m;
};
module.exports.IDS = IDS;
