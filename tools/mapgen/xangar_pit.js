// The Red Wallow: the Xangar fighting pit in the Mire (the Arena, js/arena.js; docs/arena-design.md). A ring of
// painted mud inside a stake wall, the stands and the shut champion's gate along the north, the open gate in the
// south wall, and outside it the Pit-Mother's tent, Yuxx'pukk's book stall, Mother Lagg'virr's hut, the cauldron
// and the feast tables, among the Xangar's huts and the marsh. Built from the user's sheet 51 (pieces xg*).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  ring: [
    'The Ring',
    'A spiral and a ring painted in red ochre on the mud, renewed after every rain. Whoever leaves the ring standing has won. Whoever is carried out of it is mended and bought a drink.'
  ],
  gate: [
    "The Champion's Gate",
    'Barred, with a red handprint banner over it. Only the Red Tusk and his warband come out this way, and only for someone the Pit-Mother thinks is worth it.'
  ],
  entry: ['The Sand Gate', 'Anyone may walk in. Walking out is a matter of how the bout went.'],
  stands: [
    'The Stands',
    'Rough plank benches, worn smooth. On a bout night every Xangar in the Mire is up there, and most of them are shouting advice.'
  ],
  smithy: [
    "The Pit-Smith's Patch",
    'A brazier, a rack and a very large hammer. The weapons on the rack are the ones that lost.'
  ],
  gong: [
    'The Pit Gong',
    'Struck once to start a bout, three times when a champion falls. It has not been struck three times in years.'
  ],
  rack: [
    'The Weapon Rack',
    'Spears, axes, nets with iron weights. All blunted? No. None of them are blunted.'
  ],
  bones: [
    'A Heap of Trophies',
    'Skulls, a split shield, the jawbone of something large. The Xangar keep score.'
  ],
  cauldron: [
    'The Cauldron',
    'Boar and turnip, and something else. It has been simmering since before you were born.'
  ],
  table: [
    'The Feast Table',
    'Mugs, a keg, a bowl of roasted roots. After a bout, both fighters drink here. That is the law.'
  ],
  tent: [
    "The Pit-Mother's Tent",
    "Hide and red cloth, the horned sign of the Wallow on it. Tugg'rurr keeps the ledger of respect in there."
  ],
  stall: [
    "Yuxx'pukk's Stall",
    'A slate of chalked odds, a strongbox and a keg. The chalk is cheap; the odds are not.'
  ],
  hut: [
    "Lagg'virr's Hut",
    'Bundles of herbs hang under the eaves, and a red cross is stitched on the curtain. Everyone is mended here.'
  ],
  home: ['A Xangar Hut', 'Reed thatch and driftwood. Somebody inside is singing about a fight, badly.'],
  banner: ['A Xangar Banner', 'The red spiral of the old ways, and the shields of fighters who lost here.'],
  brazier: ['A Brazier', 'Bog-oak and pitch. It hisses in the drizzle.']
};

module.exports = function xangarPit(rects) {
  const m = new MapBuilder(rects, {
    id: 'xangar_pit',
    name: 'The Red Wallow',
    cols: 40,
    rows: 36,
    seed: 5157
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];
  if (!has('xgGate'))
    throw new Error('sheet 51 (ruins51) is not cut: run tools/cut_ruins_tileset.py --sheet 51');

  // ── ground: churned mud, grass at the edges, marsh pools ──
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'U');
  for (let y = 0; y < m.rows; y++)
    for (let x = 0; x < m.cols; x++) {
      const edge = Math.min(x, y, m.cols - 1 - x, m.rows - 1 - y);
      if (edge < 3 && m.r() < 0.7 - edge * 0.2) m.k[y][x] = 'Z';
    }
  for (const [x, y, w, h] of [
    [2, 3, 3, 2],
    [34, 4, 3, 2],
    [3, 29, 2, 2],
    [35, 30, 2, 2],
    [33, 17, 2, 2]
  ])
    m.fill(x, y, x + w - 1, y + h - 1, 'O');

  // ── the pit: the painted ring at its heart (3 × 3 decals) ──
  const CX = 20 * T,
    CY = 15.3 * T,
    RT = 2.5 * T, // each decal's width
    RS = RT / 118;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      m.place('xgRing' + r + c, CX + (c - 1) * RT, CY + (r - 0.5) * RT + 2, {
        decal: true,
        scale: RS,
        lore: r === 1 && c === 1 ? 'ring' : undefined
      });

  // north: stands either side of the shut Champion's Gate
  const NY = 8.4 * T;
  for (const [k, x, lore] of [
    ['xgStands', 12.8, 'stands'],
    ['xgStandsSteps', 16.4, 'stands'],
    ['xgGate', 20, 'gate'],
    ['xgStandsSteps', 23.6, 'stands'],
    ['xgStands', 27.2, 'stands']
  ])
    m.place(k, x * T, NY, { lore });
  // south: the stake wall with the open Sand Gate in the middle
  const SY = 22.6 * T;
  for (const x of [12.1, 14.3, 16.4, 23.6, 25.7, 27.9]) m.place('xgWall', x * T, SY);
  m.place('xgGateOpen', 20 * T, SY + 4, { lore: 'entry' });
  // east and west: the stake wall's ends, a run of posts
  for (let y = 9.6; y <= 22.4; y += 1.2) {
    m.place('xgWallCorner', 11.1 * T, y * T);
    m.place('xgWallCorner', 28.9 * T, y * T);
  }
  // inside: braziers at the corners, the gong, the rack and a heap of trophies by the walls
  for (const [x, y] of [
    [12.8, 10.6],
    [27.2, 10.6],
    [12.8, 21.4],
    [27.2, 21.4]
  ])
    m.place('xgBrazier', x * T, y * T, { lore: 'brazier' });
  m.place('xgGong', 14.4 * T, 13.2 * T, { lore: 'gong' });
  m.place('xgRack', 25.6 * T, 13.2 * T, { lore: 'rack' });
  m.place('xgBones', 25.4 * T, 20.4 * T, { lore: 'bones' });

  // ── outside the Sand Gate: the camp ──
  m.place('xgBanner', 16.6 * T, 25 * T, { lore: 'banner' });
  m.place('xgBanner', 23.4 * T, 25 * T, { lore: 'banner' });
  m.place('xgTent', 10.6 * T, 30.6 * T, { lore: 'tent' });
  m.place('xgBookStall', 25.8 * T, 28.8 * T, { lore: 'stall' });
  m.place('xgHealerHut', 32 * T, 32.4 * T, { lore: 'hut' });
  m.place('xgCauldron', 15.8 * T, 32 * T, { lore: 'cauldron' });
  m.place('xgTable', 24.2 * T, 33.2 * T, { lore: 'table' });
  // the pit-smith's patch: a brazier for a forge, and a rack for whoever isn't fighting
  m.place('xgBrazier', 30.7 * T, 28.3 * T, { lore: 'smithy' });
  m.place('xgRack', 28.8 * T, 28 * T, { lore: 'smithy' });
  // the Xangar's huts round the edges
  for (const [k, x, y] of [
    ['xgHut1', 5, 9.4],
    ['xgHut3', 5, 16.2],
    ['xgHut2', 5, 23],
    ['xgHut2', 35, 9.6],
    ['xgHut1', 35, 16],
    ['xgHut3', 35, 24.2],
    ['xgHut1', 4.6, 34.4]
  ])
    m.place(k, x * T, y * T, { lore: 'home' });
  // dead trees and stumps about the marsh, kept off the pit and the path to its gate
  for (let i = 0; i < 26; i++) {
    const k = ['deadtree', 'deadtree', 'stump', 'logs', 'rocks2'][Math.floor(m.r() * 5)],
      x = 1.5 * T + m.r() * (W - 3 * T),
      y = 2 * T + m.r() * (H - 3 * T);
    if (x > 9 * T && x < 31 * T && y < 26 * T) continue; // the pit
    if (Math.abs(x - 20 * T) < 4 * T && y > 24 * T) continue; // the way in
    if (m.tryPlace(k, x, y, 30, true) && /tree/.test(k)) m.objs[m.objs.length - 1].lore = undefined;
  }
  // dead wood round the edges, kept off the causeway
  const keep = { x: 16 * T, y: H - 6 * T, w: 8 * T, h: 6 * T };
  m.blocks.push(keep);
  m.edgeWoods(260, T * 1.4, () => 'deadtree');
  m.blocks.splice(m.blocks.indexOf(keep), 1);

  // ── who stands where (js/explore_pit.js) ──
  m.npcs = [
    { role: 'xg_smith', x: 29.8 * T, y: 28.7 * T, scale: 1.05 },
    { role: 'xg_pitboss', x: 14 * T, y: 31.8 * T, scale: 1.1 },
    { role: 'xg_bookie', x: 23.2 * T, y: 29.6 * T, scale: 1 },
    { role: 'xg_healer', x: 29.2 * T, y: 33.2 * T, scale: 1.05 },
    { role: 'xg_champion', x: 20 * T, y: 10.6 * T, scale: 1.25 },
    { role: 'xg_brawler', x: 17.2 * T, y: 13.8 * T, scale: 0.98 },
    { role: 'xg_gladiator', x: 23 * T, y: 18.4 * T, scale: 1.1 },
    { role: 'xg_berserker', x: 18.6 * T, y: 26.8 * T, scale: 1.05 },
    { role: 'xg_bloodcaller', x: 7.6 * T, y: 19.4 * T, scale: 1.05 }
  ];
  m.safe = 1;
  m.noStroll = 1;
  m.fx = 'rain';
  m.music = 'audio/xangar_pit.mp3'; // the pit's own drums: python3 tools/music/xangar_pit.py
  m.spawns = { gate: [20 * T, H - 1.5 * T], sand: [20 * T, 24.6 * T] };
  m.exits = [
    {
      x: 18 * T,
      y: H - 48,
      w: 4 * T,
      h: 48,
      label: 'The causeway into the Mire',
      to: { map: 'tusk_mire', spawn: 'camp' }
    }
  ];
  return m;
};
