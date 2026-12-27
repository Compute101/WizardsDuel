// The Greatspine: the mountains south of the Brazen Dominion, the deep dwarves' country, where the Front Lines'
// Act III happens (js/front_lines.js, docs/frontlines-design.md, "Act III: the Greatspine"). Two maps, both a
// way south through rock and snow, north to south (the Dominion comes down from the north, the Concord lies
// beyond the south edge):
//   spine_pass  — the Low Pass: the scree where stonewakes and mountain goblins come out of the rock, and the
//                 Rune Stair, an open shelf the deep dwarves have sown with rune-traps.
//   spine_gorge — the Deepgate Gorge: the track along the lip of a ravine with the Spinewater far below, where
//                 the deep dwarves spring their ambush and their earthquake-trap, and the ledge beyond.
// Built from natural rock pieces (boulders, rock spires, rifts, snowdrifts) that fit a mountain. The deep
// dwarves' own works (carved gate-stones, trap-runes, their hold's door) wait for art (docs/art-prompts.md 1f,
// `piece_sp_*` in js/placeholders.js) and go in once they're in the atlases (`has`).
'use strict';
const { MapBuilder, T } = require('./builder');

const LORE = {
  pass: [
    'The Greatspine',
    'Snow on the tops all year. The Dominion’s maps show nothing south of here but a line of little skulls: the deep dwarves’ country.'
  ],
  scree: ['The Scree', 'Loose stone the size of fists, sliding. Some of it moves on its own.'],
  stair: [
    'The Rune Stair',
    'A flat shelf of rock, swept clean. Too clean. Here and there, under the dust, the edge of a carved line.'
  ],
  spire: [
    'A Rock Spire',
    'Wind-cut. A raven’s nest on top, and old scratches at the foot, in no letters you know.'
  ],
  boulder: ['Boulders', 'Fallen from the tops. Or pushed.'],
  rift: [
    'A Crack in the Rock',
    'You can hear water at the bottom, a long way down, and feel warm air coming up.'
  ],
  ravine: [
    'The Spinewater',
    'A river at the bottom of a ravine so deep it’s dusk down there at noon. Nothing that falls in is ever found.'
  ],
  ledge: [
    'The Ledge',
    'Past the gorge the track drops south, and far below, through the cloud, a flat country of straight canals and smoke: the Concord.'
  ],
  camp: [
    'The Sortie’s Camp',
    'Tents pitched on snow, a brass standard, mules. The Prefect has had a broadsheet printed: THE GREATSPINE IS OURS.'
  ],
  warning: [
    'A Standing Stone',
    'The same words cut in four languages, Dominion among them: TURN BACK. THE MOUNTAIN IS SPOKEN FOR. THIS IS THE ONLY WARNING.'
  ],
  door: [
    'A Seam in the Rock',
    'A line in the rock face, too straight to be natural. No handle. Cold air breathes out of it.'
  ],
  trap: [
    'A Carved Plate',
    'A ring of stone set flush in the path, its grooves still faintly blue. This one has already gone off: the rock round it is scorched and split. There will be others.'
  ],
  standard: ['A Dominion Standard', 'The crossed hammers, planted in the snow. Already it leans.']
};

module.exports = function spine(rects, which) {
  const gorge = which === 'spine_gorge';
  const m = new MapBuilder(rects, {
    id: which,
    name: gorge ? 'The Deepgate Gorge' : 'The Greatspine Pass',
    cols: 52,
    rows: 44,
    seed: gorge ? 9133 : 9017
  });
  const { W, H } = m;
  m.lore = LORE;
  const has = k => !!rects[k];

  // ── ground: snow, alpine turf, the track winding south (and in the gorge, the ravine to its east) ──
  m.fill(0, 0, m.cols - 1, m.rows - 1, 'S');
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(m.r() * m.cols),
      y = Math.floor(m.r() * m.rows);
    m.fill(x, y, x + 1, y, m.r() < 0.6 ? 'd' : 'G');
  }
  // the track's middle at each row, and its half-width
  const mid = y => Math.round((gorge ? 18 : 26) + (gorge ? 4 : 7) * Math.sin(y / 7));
  const OPEN = gorge
    ? [
        [7, 15, 11], // the gorge mouth (the camp)
        [21, 31, 9], // the ambush ground
        [36, 43, 10] // the ledge
      ]
    : [
        [5, 16, 12], // the scree
        [24, 36, 13] // the Rune Stair
      ];
  const half = y => {
    const o = OPEN.find(([a, b]) => y >= a && y <= b);
    return o ? o[2] : 3;
  };
  for (let y = 0; y < m.rows; y++) {
    const c = mid(y),
      h = half(y);
    for (let x = c - h; x <= c + h; x++) if (x >= 0 && x < m.cols) m.k[y][x] = m.r() < 0.3 ? 'd' : 'S';
    for (let x = c - 1; x <= c + 1; x++) m.k[y][x] = 'D';
  }
  // the ravine (the gorge): the Spinewater far below, east of the track, with the lip broken by rifts
  if (gorge) {
    m.flow = 'S';
    for (let y = 0; y < m.rows; y++) {
      const c = mid(y) + half(y) + 4 + Math.round(2 * Math.sin(y / 3));
      m.fill(c, y, Math.min(m.cols - 1, c + 5), y, 'W');
    }
    for (let y = 3; y < m.rows - 2; y += 4) {
      const c = mid(y) + half(y) + 3;
      m.place('rift', c * T, y * T + 30, { lore: 'ravine', decal: true });
    }
  }

  // ── landmarks ──
  if (gorge) {
    m.place('furTent', (mid(9) - 7) * T, 9 * T + 40, { lore: 'camp' });
    for (const y of [8, 13]) m.place('bannerHammers', (mid(y) + 6) * T, y * T, { lore: 'standard' });
    m.place('wagonCovered', (mid(12) - 6) * T, 13 * T + 20, { lore: 'camp' });
    m.place('crate4', (mid(14) - 3) * T, 14 * T + 40, { lore: 'camp' });
    m.place('snowdrift', (mid(40) - 6) * T, 40 * T, { lore: 'ledge' });
  } else {
    m.place('rift', (mid(29) + 6) * T, 29 * T, { lore: 'stair', decal: true });
    m.place('rift', (mid(33) - 8) * T, 33 * T, { lore: 'stair', decal: true });
    for (const y of [3, 41]) m.place('bannerHammers', (mid(y) + 4) * T, y * T, { lore: 'standard' });
    if (has('spWarnStone')) m.place('spWarnStone', (mid(37) + 3) * T, 37 * T, { lore: 'warning' });
    // old trap-plates set into the Rune Stair, long sprung: a warning of what's still live under the dust
    if (has('spTrapRune'))
      for (const [y, dx] of [
        [27, -3],
        [31, 3],
        [35, -2]
      ])
        m.place('spTrapRune', (mid(y) + dx) * T, y * T + 20, { lore: 'trap', decal: true });
  }
  if (gorge && has('spHoldDoor')) m.place('spHoldDoor', (mid(41) - 5) * T, 41 * T, { lore: 'door' });

  // ── the rock walls: boulders, spires and drifts everywhere off the track ──
  const keep = [];
  for (let y = 0; y < m.rows; y++) {
    const c = mid(y),
      h = half(y);
    keep.push({ x: (c - h) * T - 10, y: y * T, w: (2 * h + 1) * T + 20, h: T });
  }
  m.blocks.push(...keep);
  const rocks = [
    'boulder1',
    'boulder2',
    'boulder3',
    'boulder4',
    'boulder5',
    'rockSpire1',
    'rockSpire2',
    'rockSpire3'
  ];
  for (let i = 0; i < 2600; i++) {
    const x = m.r() * W,
      y = T + m.r() * (H - T);
    const k =
      m.r() < 0.12 ? 'snowdrift' : m.r() < 0.06 ? 'deadtree' : rocks[Math.floor(m.r() * rocks.length)];
    if (m.tryPlace(k, x, y, 2, true)) {
      const o = m.objs[m.objs.length - 1];
      o.lore = /Spire/.test(k) ? 'spire' : /boulder/.test(k) ? 'boulder' : 'pass';
    }
  }
  m.blocks.splice(m.blocks.length - keep.length, keep.length);
  // the rock walls are walls: nobody climbs out of the track (a band either side of it)
  for (let y = 0; y < m.rows; y++) {
    const c = mid(y),
      h = half(y);
    m.blocks.push({ x: 0, y: y * T, w: Math.max(0, (c - h - 1) * T), h: T });
    if (!gorge) m.blocks.push({ x: (c + h + 2) * T, y: y * T, w: W, h: T });
  }
  // a few loose stones on the track itself (cover, and the scree)
  for (let i = 0; i < (gorge ? 14 : 26); i++) {
    const y = 2 + Math.floor(m.r() * (m.rows - 4)),
      x = mid(y) + Math.round((m.r() - 0.5) * 2 * half(y));
    if (m.tryPlace(m.r() < 0.5 ? 'rocks1' : 'rocks2', x * T + 32, y * T + 40, 20, true))
      m.objs[m.objs.length - 1].lore = gorge ? 'pass' : y < 20 ? 'scree' : 'stair';
  }

  m.fx = 'snow';
  m.haze = gorge ? '40,46,60,0.25' : '60,70,90,0.18';
  m.spawns = gorge
    ? { camp: [mid(10) * T, 10 * T], ambush: [mid(25) * T, 25 * T], ledge: [mid(40) * T, 40 * T] }
    : { north: [mid(2) * T, 2 * T], scree: [mid(10) * T, 10 * T], stair: [mid(30) * T, 30 * T] };
  m.exits = [];
  // where the track runs, for the campaign's skirmish layouts (front_lines.js reads the map's own spawns)
  m.track = Array.from({ length: m.rows }, (_, y) => [mid(y), half(y)]);
  m.music = 'audio/front_lines/spine.mp3'; // the act's theme: python3 tools/music/front_lines.py spine
  return m;
};
