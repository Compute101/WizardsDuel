// The Mire: no-man's land on the Tusk March, where the Front Lines begin (js/front_lines.js). The Dominion's
// trench in the west (planks, sacks, barricades, the crossed-hammer standards), the Tuskholders' dug-in line in
// the east (earthworks of logs, stones and boulders), and between them a churned waste of mud, puddles, stumps and
// dead trees, under the rain. The Tuskholders' own works (bone-and-hide palisades, stake lines, boar-skull
// totems, hide tents) go in once their art exists (`has`; docs/art-prompts.md, "The Tusk March").
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  trench: [
    'The Dominion Trench',
    'Duckboards over the mud, sandbags, a brass plaque nailed to a post: ONE BRASS, ONE WILL. Someone has scratched underneath it, small: "one more week".'
  ],
  standard: [
    'A Dominion Standard',
    'The crossed hammers on a field of brass. "WHAT WE STRIKE, WE OWN." The pole is planted in the mud as deep as it will go.'
  ],
  orcline: [
    'The Tuskhold Line',
    'Earthworks of logs and stone, built well and kept well. Behind them, a cookfire’s smoke, and a boar grunting somewhere.'
  ],
  mud: [
    'No-Man’s Land',
    'Mud to the ankle, then to the knee. Old boot prints, Dominion and orc, filling with rain.'
  ],
  wreck: ['A Wrecked Wagon', 'Dominion supply. Whatever it carried, someone carried it off.'],
  deadtree: ['A Dead Tree', 'It was an orchard once. You can still tell which way the rows ran.']
};

module.exports = function tuskMire(rects) {
  const m = new MapBuilder(rects, { id: 'tusk_mire', name: 'The Mire', cols: 52, rows: 36, seed: 7311 });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];

  // ── ground: mud (dirt, churned ash-dark dirt), a few worn grass tussocks, puddles ──
  // (mud: bare dirt, with a few tussocks of worn grass; props stand on it through tryPlace's anyGround)
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'D');
  for (let i = 0; i < 0; i++) {
    const x = Math.floor(m.r() * m.cols),
      y = Math.floor(m.r() * m.rows);
    if (Math.abs(y - 17.5) > 1.5) m.k[y][x] = 'd';
  }
  // the edges are grass going over to mud
  for (let y = 0; y < m.rows; y++)
    for (let x = 0; x < m.cols; x++)
      if ((y < 3 || y > m.rows - 4) && m.r() < 0.7) m.k[y][x] = m.r() < 0.6 ? 'G' : 'd';
  // puddles: small pools in no-man's land (you go round them)
  const pools = [];
  for (let i = 0; i < 9; i++) {
    const x = 14 + Math.floor(m.r() * 22),
      y = 5 + Math.floor(m.r() * 26);
    if (pools.some(([px, py]) => Math.abs(px - x) < 4 && Math.abs(py - y) < 4)) continue;
    if (Math.abs(y - 18) < 2) continue; // keep the old track open
    pools.push([x, y]);
    m.fill(x, y, x + (m.r() < 0.5 ? 1 : 2), y + 1, 'O');
  }

  // ── the Dominion trench (west) ──
  const TX = 6 * T;
  for (let y = 4 * T; y < H - 3 * T; y += 2 * T) {
    if (Math.abs(y - 18 * T) < T) continue; // the sally gap
    m.place(m.r() < 0.5 ? 'planksPile' : 'crate4', TX, y + 40, { lore: 'trench' });
    m.place('sacks', TX + 40, y + 70, { lore: 'trench' });
    if (m.r() < 0.6) m.place('logs', TX - 40, y + 100, { lore: 'trench' });
  }
  for (const y of [7, 15, 23, 30]) m.place('bannerHammers', 3 * T, y * T, { lore: 'standard' });
  m.place('wagonCovered', 2 * T + 20, 11 * T, { lore: 'trench' });
  m.place('crate4', 3 * T, 26 * T);
  m.place('barrelsTrio', 2 * T + 30, 20 * T + 40);

  // ── the Tuskhold line (east): earthworks, and their own palisade once its art exists ──
  const OX = 44 * T;
  if (has('tuskStakes')) {
    // stake-and-hide breastworks two tiles apart, staggered, so the line can be crossed only by winding through it
    let i = 0;
    for (let y = 3 * T; y < H - 3 * T; y += 2 * T, i++) {
      if (Math.abs(y - 18 * T) < 1.5 * T) continue;
      m.place('tuskStakes', OX + (i % 2 ? 60 : -60) + (m.r() - 0.5) * 20, y + 40, { lore: 'orcline' });
    }
  } else
    for (let y = 3 * T; y < H - 3 * T; y += 56) {
      if (Math.abs(y - 18 * T) < T) continue;
      const k = ['logs', 'efLog', 'rocks1', 'rocks2', 'boulder2'][Math.floor(m.r() * 5)];
      m.place(k, OX + (m.r() - 0.5) * 40, y + 40, { lore: 'orcline' });
    }
  if (has('tuskTotem'))
    for (const y of [12, 30]) m.place('tuskTotem', OX + 3 * T, y * T, { lore: 'orcline' });
  if (has('tuskTent'))
    for (const [x, y] of [
      [48, 8],
      [49, 15],
      [48, 25]
    ])
      m.place('tuskTent', x * T, y * T, { lore: 'orcline' });

  // ── no-man's land: what's left of an orchard, and the wreckage of the last push ──
  const keep = [
    [0, 17 * T - 10, W, 2 * T + 20], // the old track through the middle
    [TX - 80, 0, 160, H], // the trench
    [OX - 80, 0, 220, H] // the orc line
  ].map(([x, y, w, h]) => ({ x, y, w, h }));
  m.blocks.push(...keep);
  for (let i = 0; i < 40; i++) {
    const k = ['deadtree', 'deadtree', 'stump', 'stump', 'rocks2', 'cartWrecked', 'brokenCart', 'logs'][
      Math.floor(m.r() * 8)
    ];
    const x = 9 * T + m.r() * 33 * T,
      y = 3 * T + m.r() * 30 * T;
    if (m.tryPlace(k, x, y, 30, true)) {
      const o = m.objs[m.objs.length - 1];
      if (/tree/.test(k)) o.lore = 'deadtree';
      else if (/Cart|cart/.test(k)) o.lore = 'wreck';
    }
  }
  m.edgeWoods(300, T * 1.6, () => (m.r() < 0.75 ? 'deadtree' : 'tree'));
  m.blocks.splice(m.blocks.length - keep.length, keep.length);

  m.fx = 'rain';
  m.haze = '45,36,28,0.3';
  m.spawns = { camp: [3 * T, 18 * T], trench: [8 * T, 18 * T], line: [42 * T, 18 * T] };
  m.exits = [];
  m.music = 'audio/front_lines/tusk.mp3'; // the act's theme: python3 tools/music/front_lines.py tusk
  return m;
};
