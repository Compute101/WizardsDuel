// The Moriquende on foot: the preset maps its hexes are walked on (docs/companion-quests-design.md, "a map per
// hex"). A few for each terrain (IDS), about Wrenford's size, each with a way out on all six sides of the hex.
// js/wood_map.js picks a hex's preset from its key and paints your year on it at the places marked here:
//   slots.exits   { e, ne, nw, w, sw, se }: x, y, w, h of the way out, `at` where you arrive by it
//   slots.centre  the clearing where the paths meet: an ancient tree, or one of Elfhome's hamlets
//   slots.post    a sentry post (talan) beside a path
//   slots.lair    a hollow off the paths: a den, a warren or a camp
//   slots.herds   open ground deer graze on
//   slots.fell    stands of trees an axe would go for first
//   slots.road    the path tiles from the west side to the east, flagged where the West Road runs through
// Ground: L forest floor, J flowered grass, d stony ground, m a path, O water, K planks over it.
'use strict';
const { MapBuilder, T, P } = require('./builder');
const COLS = 58,
  ROWS = 47;
const DIRS = ['e', 'ne', 'nw', 'w', 'sw', 'se'];

// trees: how many tries; big: [least, most] scale of one; glades: open patches; hub: where the paths meet
const SPECS = {
  wd_wood_1: {
    t: 'wood',
    joins: { ne: ['e', 0.5] },
    name: 'Woodland',
    seed: 9101,
    trees: 1500,
    big: [0.62, 1],
    glades: 4,
    hub: [29, 24]
  },
  wd_wood_2: {
    t: 'wood',
    joins: { nw: ['w', 0.45], se: ['e', 0.6] },
    name: 'Woodland',
    seed: 9102,
    trees: 1350,
    big: [0.62, 0.95],
    glades: 3,
    hub: [26, 21],
    brook: 50
  },
  wd_wood_3: {
    t: 'wood',
    joins: { sw: ['w', 0.6], ne: ['e', 0.35] },
    name: 'Woodland',
    seed: 9103,
    trees: 1700,
    big: [0.7, 1.05],
    glades: 2,
    hub: [32, 26],
    stones: 14
  },
  wd_wood_4: {
    t: 'wood',
    joins: { se: ['e', 0.4], sw: ['w', 0.35] },
    name: 'Woodland',
    seed: 9104,
    trees: 1150,
    big: [0.62, 0.9],
    glades: 6,
    hub: [28, 27],
    ferns: 2
  },
  wd_old_1: {
    t: 'old',
    joins: { nw: ['w', 0.5], ne: ['nw', 0.55] },
    name: 'Old growth',
    seed: 9201,
    trees: 1500,
    big: [1.05, 1.6],
    glades: 1,
    hub: [29, 23],
    ferns: 3
  },
  wd_old_2: {
    t: 'old',
    joins: { sw: ['w', 0.4], se: ['sw', 0.5] },
    name: 'Old growth',
    seed: 9202,
    trees: 1700,
    big: [1, 1.7],
    glades: 1,
    hub: [25, 25],
    ferns: 3,
    brook: 6
  },
  wd_old_3: {
    t: 'old',
    joins: { ne: ['e', 0.55], se: ['e', 0.3] },
    name: 'Old growth',
    seed: 9203,
    trees: 1500,
    big: [1.1, 1.65],
    glades: 2,
    hub: [33, 22],
    ferns: 2,
    stones: 12
  },
  wd_glade_1: {
    t: 'glade',
    name: 'Glade',
    seed: 9301,
    trees: 620,
    big: [0.62, 0.95],
    glades: 3,
    hub: [29, 24],
    meadow: [19, 13]
  },
  wd_glade_2: {
    t: 'glade',
    joins: { se: ['e', 0.5] },
    name: 'Glade',
    seed: 9302,
    trees: 700,
    big: [0.62, 1],
    glades: 4,
    hub: [27, 22],
    meadow: [16, 12],
    ponds: 2
  },
  wd_hill_1: {
    t: 'hill',
    joins: { nw: ['w', 0.6], se: ['e', 0.4] },
    name: 'Hills',
    seed: 9401,
    trees: 620,
    big: [0.62, 0.9],
    glades: 4,
    hub: [29, 25],
    ridges: 13,
    stones: 60
  },
  wd_hill_2: {
    t: 'hill',
    joins: { ne: ['e', 0.4], sw: ['w', 0.5] },
    name: 'Hills',
    seed: 9402,
    trees: 760,
    big: [0.62, 0.95],
    glades: 3,
    hub: [31, 21],
    ridges: 17,
    stones: 45
  },
  wd_marsh_1: {
    t: 'marsh',
    joins: { ne: ['e', 0.5], sw: ['w', 0.5] },
    name: 'Marsh',
    seed: 9501,
    trees: 420,
    big: [0.62, 0.85],
    glades: 2,
    hub: [29, 24],
    ponds: 46,
    dead: 0.45,
    ferns: 3
  },
  wd_marsh_2: {
    t: 'marsh',
    joins: { nw: ['w', 0.35], se: ['e', 0.35] },
    name: 'Marsh',
    seed: 9502,
    trees: 340,
    big: [0.62, 0.8],
    glades: 2,
    hub: [26, 26],
    ponds: 60,
    dead: 0.6,
    ferns: 3
  },
  wd_crag_1: {
    t: 'crag',
    joins: { nw: ['w', 0.5] },
    name: 'Crags',
    seed: 9601,
    trees: 260,
    big: [0.62, 0.85],
    glades: 1,
    hub: [29, 23],
    ridges: 34,
    stones: 130,
    dead: 0.25
  },
  wd_crag_2: {
    t: 'crag',
    joins: { ne: ['e', 0.3], sw: ['w', 0.65] },
    name: 'Crags',
    seed: 9602,
    trees: 200,
    big: [0.62, 0.8],
    glades: 1,
    hub: [32, 26],
    ridges: 40,
    stones: 150,
    dead: 0.35
  }
};

const LORE = {
  stone: [
    'A Waystone',
    'A single leaf, cut so long ago that moss has filled it. The elves set these where paths meet, so that nobody, in any century, need be lost here twice.'
  ],
  giant: [
    'A Fallen Giant',
    'It came down before you were born, and it isn’t dead: nine kinds of moss, a row of saplings along its back, and something small that stops scuttling when you lean close.'
  ],
  ring: [
    'A Ring of Toadstools',
    'A perfect circle. Your grandmother would have walked round it. So would every deer in the wood, from the tracks.'
  ],
  spring: [
    'A Spring',
    'Clear enough to count the pebbles. A wooden cup hangs beside it on a string, for anybody.'
  ],
  crag: [
    'Weathered Stone',
    'Older than the wood. Long scratches run down it at the height of your shoulder, where something has been sharpening its claws for years.'
  ]
};

function woodHex(rects, id) {
  const S = SPECS[id];
  const m = new MapBuilder(rects, { id, name: S.name, cols: COLS, rows: ROWS, seed: S.seed });
  const { W, H } = m,
    r = m.r,
    ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  m.lore = LORE;
  const rock = S.t === 'crag' || S.t === 'hill';

  // ── ground ──
  m.fill(0, 0, COLS - 1, ROWS - 1, S.t === 'crag' ? 'd' : S.t === 'hill' || S.t === 'glade' ? 'J' : 'L');
  const blob = (cx, cy, rx, ry, c, on) => {
    const a0 = r() * 6.28,
      a1 = r() * 6.28;
    for (let y = Math.floor(cy - ry * 1.3); y <= cy + ry * 1.3; y++)
      for (let x = Math.floor(cx - rx * 1.3); x <= cx + rx * 1.3; x++) {
        const dx = (x + 0.5 - cx) / rx,
          dy = (y + 0.5 - cy) / ry,
          a = Math.atan2(dy, dx),
          edge = 1 + 0.16 * Math.sin(a * 3 + a0) + 0.1 * Math.sin(a * 5 + a1);
        if (Math.hypot(dx, dy) <= edge && m.at(x, y) && (!on || on(x, y))) m.k[y][x] = c;
      }
  };
  // patches of the terrain's other ground
  const second = { wood: 'J', old: 'J', glade: 'L', hill: 'L', marsh: 'J', crag: 'J' }[S.t];
  for (let i = 0; i < (S.t === 'old' ? 4 : 11); i++)
    blob(r() * COLS, r() * ROWS, 2 + r() * 4, 1.5 + r() * 3, second);
  if (S.t === 'hill')
    for (let i = 0; i < 9; i++) blob(r() * COLS, r() * ROWS, 2 + r() * 3, 1.5 + r() * 2, 'd');
  if (S.t === 'crag')
    for (let i = 0; i < 26; i++)
      blob(r() * COLS, r() * ROWS, 1.5 + r() * 4, 1 + r() * 2.6, i % 2 ? 'L' : 'J');
  // the trees round a glade stand on forest floor
  if (S.meadow)
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const d = Math.hypot((x - S.hub[0]) / (S.meadow[0] + 2), (y - S.hub[1]) / (S.meadow[1] + 2));
        if (d > 1 + 0.12 * Math.sin(x * 0.7) * Math.cos(y * 0.6)) m.k[y][x] = 'L';
      }

  // ── what stays open: paths, clearings, ways out ──
  const open = Array.from({ length: ROWS }, () => new Uint8Array(COLS));
  const clear = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (open[y] && x >= 0 && x < COLS && Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) open[y][x] = 1;
  };
  const hub = S.hub;
  const qx = COLS / 4,
    mid = Math.floor(ROWS / 2) - 1;
  const MOUTH = {
    e: [COLS - 1, mid],
    w: [0, mid],
    ne: [Math.round(3 * qx) - 1, 0],
    nw: [Math.round(qx) - 1, 0],
    se: [Math.round(3 * qx) - 1, ROWS - 1],
    sw: [Math.round(qx) - 1, ROWS - 1]
  };
  const paths = {};
  // a path two tiles wide from a to b, wandering
  const walk = (a, b, wander, list) => {
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)),
      len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / len,
      ny = (b[0] - a[0]) / len,
      p1 = (r() - 0.5) * 2 * wander,
      p2 = (r() - 0.5) * 2 * wander;
    const pt = f => {
      const o = Math.sin(f * Math.PI) * p1 + Math.sin(f * Math.PI * 2) * p2 * 0.6;
      return [a[0] + (b[0] - a[0]) * f + nx * o, a[1] + (b[1] - a[1]) * f + ny * o];
    };
    for (let i = 0; i <= n * 14; i++) {
      const [x, y] = pt(i / (n * 14)).map(Math.round);
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          const X = Math.max(0, Math.min(COLS - 1, x + dx)),
            Y = Math.max(0, Math.min(ROWS - 1, y + dy));
          m.k[Y][X] = 'm';
          open[Y][X] = 1;
          if (list) list.set(Y * COLS + X, 1);
        }
    }
    return pt;
  };
  const road = new Map(),
    ins = {};
  for (const d of DIRS) {
    const [x, y] = MOUTH[d],
      // straight in for a few tiles, so a way out is square to its side
      inn = [x + (d === 'e' ? -4 : d === 'w' ? 4 : 0), y + (d[0] === 'n' ? 4 : d[0] === 's' ? -4 : 0)],
      list = d === 'e' || d === 'w' ? road : null;
    walk([x, y], inn, 0, list);
    ins[d] = inn;
  }
  // the way across from west to east runs through the hub; the other four each make for the hub or for some
  // point along a path already laid (S.joins), so no two presets branch alike
  for (const d of ['e', 'w']) paths[d] = walk(ins[d], hub, 5, road);
  for (const d of ['nw', 'ne', 'sw', 'se']) {
    const j = (S.joins || {})[d];
    paths[d] = walk(ins[d], j ? paths[j[0]](j[1]).map(Math.round) : hub, 4.5);
  }
  // a by-way joining two neighbouring paths halfway along, so there's more than one way round
  const byAt = ri(0, 5);
  for (const i of [byAt, (byAt + 3) % 6])
    walk(paths[DIRS[i]](0.35).map(Math.round), paths[DIRS[(i + 1) % 6]](0.35).map(Math.round), 2);
  clear(hub[0] + 0.5, hub[1] + 0.5, 7, 5);

  // the places the year is painted at, each off one of the paths, on ground nothing else has claimed
  const slots = { centre: [(hub[0] + 0.5) * T, (hub[1] - 1) * T], herds: [], fell: [], exits: {} };
  const claimed = [[hub[0], hub[1], 8]];
  const spot = (rad, margin) => {
    for (let i = 0; i < 4000; i++) {
      const x = ri(7, COLS - 8),
        y = ri(8, ROWS - 7);
      if (claimed.some(c => Math.hypot(c[0] - x, (c[1] - y) * 1.15) < c[2] + rad)) continue;
      // not on a path, but near one
      let near = 99;
      for (let yy = Math.max(0, y - 9); yy <= Math.min(ROWS - 1, y + 9); yy++)
        for (let xx = Math.max(0, x - 9); xx <= Math.min(COLS - 1, x + 9); xx++)
          if (m.k[yy][xx] === 'm') near = Math.min(near, Math.hypot(xx - x, yy - y));
      if (near < margin || near > margin + 3.5) continue;
      claimed.push([x, y, rad]);
      return [x, y];
    }
    throw new Error(id + ': no room for a spot of ' + rad);
  };
  const nearestPath = ([x, y]) => {
    let best = null,
      bd = 1e9;
    for (let yy = 0; yy < ROWS; yy++)
      for (let xx = 0; xx < COLS; xx++) {
        const d = Math.hypot(xx - x, yy - y);
        if (m.k[yy][xx] === 'm' && d < bd) {
          bd = d;
          best = [xx, yy];
        }
      }
    return best;
  };
  const lair = spot(5, 5);
  walk(nearestPath(lair), lair, 0.8);
  clear(lair[0] + 0.5, lair[1] + 0.5, 5, 3.6);
  blob(lair[0] + 0.5, lair[1] + 0.5, 4.2, 2.9, 'd');
  slots.lair = [(lair[0] + 0.5) * T, (lair[1] + 0.5) * T];
  const post = spot(2.5, 2.5);
  clear(post[0] + 0.5, post[1] + 0.5, 2.6, 2.4);
  slots.post = [(post[0] + 0.5) * T, (post[1] + 0.5) * T];
  const notPath = (x, y) => m.k[y][x] !== 'm';
  for (let i = 0; i < 2; i++) {
    const g = spot(4, 4);
    blob(g[0] + 0.5, g[1] + 0.5, 4.6, 3.4, S.t === 'crag' ? 'd' : 'J', notPath);
    clear(g[0] + 0.5, g[1] + 0.5, 4, 2.8);
    slots.herds.push([(g[0] + 0.5) * T, (g[1] + 0.5) * T]);
  }
  for (let i = 0; i < S.glades; i++) {
    const x = ri(6, COLS - 7),
      y = ri(6, ROWS - 7);
    blob(x, y, 3 + r() * 2, 2.4 + r() * 1.4, S.t === 'crag' ? 'd' : 'J', notPath);
    clear(x, y, 2.6, 1.8);
  }
  if (S.meadow) clear(hub[0] + 0.5, hub[1] + 0.5, S.meadow[0] - 2, S.meadow[1] - 2);

  // ── water ──
  const water = (x, y) => {
    if (!m.at(x, y) || (m.k[y][x] !== 'm' && open[y][x])) return; // never over a clearing
    m.k[y][x] = m.k[y][x] === 'm' || m.k[y][x] === 'K' ? 'K' : 'O';
  };
  if (S.brook) {
    let x = S.brook;
    const a = r() * 6;
    for (let y = 0; y < ROWS; y++) {
      x = S.brook + Math.round(2.2 * Math.sin(y / 6 + a));
      // straight where the path crosses, and never through a clearing
      for (let dx = 0; dx < 3; dx++) water(x + dx, y);
    }
  }
  for (let i = 0; i < (S.ponds || 0); i++) {
    const cx = ri(4, COLS - 5),
      cy = ri(4, ROWS - 5),
      rx = 1.6 + r() * 3,
      ry = 1.3 + r() * 1.8;
    if (Object.values(MOUTH).some(([x, y]) => Math.hypot(x - cx, y - cy) < 8)) continue;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) water(x, y);
  }
  // a pool one tile wide reads as a ditch: fill those in (planks go back to path)
  for (let pass = 0; pass < 3; pass++)
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const w = (xx, yy) => 'OK'.includes(m.at(xx, yy) || '-');
        if (m.k[y][x] === 'O' && !((w(x - 1, y) || w(x + 1, y)) && (w(x, y - 1) || w(x, y + 1))))
          m.k[y][x] = S.t === 'marsh' ? 'L' : S.t === 'glade' ? 'J' : 'L';
        // planks only where there's water beside them
        if (m.k[y][x] === 'K') {
          let n = 0;
          for (let yy = y - 2; yy <= y + 2; yy++)
            for (let xx = x - 2; xx <= x + 2; xx++) if (m.at(xx, yy) === 'O') n++;
          if (n < 3) m.k[y][x] = 'm';
        }
      }

  // ── what grows ──
  const G = {}; // footprints by coarse cell, so thousands of tries stay quick
  const cellsOf = (b, f) => {
    for (let gy = Math.floor((b.y - 8) / 128); gy <= Math.floor((b.y + b.h + 8) / 128); gy++)
      for (let gx = Math.floor((b.x - 8) / 128); gx <= Math.floor((b.x + b.w + 8) / 128); gx++)
        if (f(gx + ',' + gy)) return true;
    return false;
  };
  const put = (kind, x, y, scale, opts = {}) => {
    const o = { kind, x, y, scale },
      fb = P.footBoxes(rects, o),
      gap = opts.gap ?? 6;
    for (const b of fb) {
      if (b.x < 2 || b.y < 6 || b.x + b.w > W - 2 || b.y + b.h > H - 2) return null;
      for (let py = b.y - 5; ; py = Math.min(py + 32, b.y + b.h + 5)) {
        for (let px = b.x - 9; ; px = Math.min(px + 32, b.x + b.w + 9)) {
          const tx = Math.floor(px / T),
            ty = Math.floor(py / T);
          if ('OK'.includes(m.at(tx, ty) || '-')) return null;
          if (!opts.anywhere && open[ty] && open[ty][tx]) return null;
          if (px >= b.x + b.w + 9) break;
        }
        if (py >= b.y + b.h + 5) break;
      }
      if (cellsOf(b, k => (G[k] || []).some(c => P.overlap(b, c, gap)))) return null;
    }
    const got = m.place(kind, x, y, Object.assign({ scale }, opts.lore ? { lore: opts.lore } : {}));
    for (const b of fb) cellsOf(b, k => void (G[k] = G[k] || []).push(b));
    return got;
  };
  const any = (kind, sc, lore, tries = 400) => {
    for (let i = 0; i < tries; i++)
      if (put(kind, (3 + r() * (COLS - 6)) * T, (4 + r() * (ROWS - 7)) * T, sc, { gap: 24, lore }))
        return true;
    return false;
  };
  // the things worth stopping at, first, while there's room
  put('efStone', (hub[0] - 4) * T, (hub[1] + 3.4) * T, null, { anywhere: true, lore: 'stone' });
  if (S.t !== 'crag') any('efLog', S.t === 'old' ? 1 : 0.75, 'giant');
  if (S.t === 'wood' || S.t === 'old') any('efToadstools1', 0.7, 'ring');
  if (S.t === 'glade' || S.t === 'hill') any('efSpring', 0.55, 'spring');
  if (S.t === 'crag') for (let i = 0; i < 2; i++) any('boulder1', 0.85, 'crag');
  // ridges: rows of great stones, bent, broken wherever a path goes through
  const STONES = ['boulder1', 'boulder1', 'boulder2', 'boulder4'];
  for (let i = 0; i < (S.ridges || 0); i++) {
    let x = r() * W,
      y = T * 3 + r() * (H - 5 * T),
      a = (r() - 0.5) * 1.2 + (r() < 0.5 ? Math.PI : 0);
    for (let n = ri(5, 11); n > 0; n--) {
      const k = P.pick(r, STONES),
        sc = 0.5 + r() * (S.t === 'crag' ? 0.5 : 0.3),
        step = P.sizeOf(rects, k, sc).w * 0.8;
      put(k, x, y, Math.round(sc * 100) / 100, {
        gap: -16,
        lore: rock && r() < 0.08 ? 'crag' : null
      });
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step * 0.6;
    }
  }
  const treeAt = (x, y) => {
    const dead = r() < (S.dead ?? 0.05);
    let sc = S.big[0] + (S.big[1] - S.big[0]) * r() * r() * (S.t === 'old' ? 1 : 1);
    if (S.t === 'old') sc = S.big[0] + (S.big[1] - S.big[0]) * r();
    return put(dead ? 'deadtree' : 'tree', x, y, Math.round(sc * 100) / 100, {
      gap: S.t === 'old' ? 26 : 13
    });
  };
  // a hedge of trees round the edge, so the ways out are the ways out
  for (let i = 0; i < (rock ? 900 : 1500); i++) {
    const side = ri(0, 3),
      d = r() * r() * T * 5;
    treeAt(side === 0 ? d : side === 1 ? W - d : r() * W, side === 2 ? T + d : side === 3 ? H - d : r() * H);
  }
  for (let i = 0; i < S.trees; i++) treeAt(r() * W, T + r() * (H - T));
  for (let i = 0; i < (S.stones || 5); i++)
    put(P.pick(r, ['rocks1', 'rocks2', 'boulder3', 'boulder5', 'boulder4']), r() * W, r() * H, null, {
      gap: 10
    });
  // undergrowth
  const LOW = [
    ['efFern1', 4, 0.5],
    ['efFern2', 4, 0.5],
    ['efFernBig', 2, 0.55],
    ['bush', 3, null],
    ['efBlossom', 2, 0.45],
    ['efFoxgloves', 2, 0.45],
    ['efToadstools1', 1, 0.42],
    ['efToadstools2', 1.5, 0.42],
    ['efStump', 0.6, 0.5],
    ['efLog', 0.5, 0.6],
    ['flowerbush', S.t === 'glade' ? 3 : 0.5, null]
  ];
  const tot = LOW.reduce((a, q) => a + q[1], 0);
  const low = opts => {
    let q = r() * tot;
    const [k, , sc] = LOW.find(l => (q -= l[1]) < 0) || LOW[0];
    return put(k, r() * W, r() * H, sc && Math.round(sc * (0.8 + r() * 0.4) * 100) / 100, opts);
  };
  for (let i = 0; i < (S.t === 'crag' ? 90 : 150) * (S.ferns || 1); i++) low({ gap: 10 });

  // ── marks for the painter ──
  // the stands an axe goes for: big blocks of the map with the most trees in them, clear of the hub
  const stands = [];
  for (let y = 4; y < ROWS - 10; y += 6)
    for (let x = 3; x < COLS - 13; x += 6) {
      const b = { x: x * T, y: y * T, w: 13 * T, h: 9 * T };
      const n = m.objs.filter(
        o => o.kind === 'tree' && o.x > b.x && o.x < b.x + b.w && o.y > b.y && o.y < b.y + b.h
      ).length;
      stands.push([n, b]);
    }
  stands.sort((a, b) => b[0] - a[0]);
  for (const [, b] of stands)
    if (slots.fell.length < 4 && !slots.fell.some(c => P.overlap(b, c))) slots.fell.push(b);
  for (const d of DIRS) {
    const [x, y] = MOUTH[d],
      side = d === 'e' || d === 'w';
    slots.exits[d] = side
      ? {
          x: d === 'e' ? W - 48 : 0,
          y: (y - 0.5) * T,
          w: 48,
          h: 3 * T,
          at: [d === 'e' ? W - 1.6 * T : 1.6 * T, (y + 1.2) * T]
        }
      : {
          x: (x - 0.5) * T,
          y: d[0] === 'n' ? 0 : H - 48,
          w: 3 * T,
          h: 48,
          at: [(x + 1) * T, d[0] === 'n' ? 1.9 * T : H - 1.4 * T]
        };
  }
  slots.road = [...road.keys()]
    .filter(i => m.k[Math.floor(i / COLS)][i % COLS] === 'm')
    .sort((a, b) => a - b);
  m.slots = slots;
  m.wood = S.t;
  m.noStroll = 1;
  m.music = 'audio/moriquende_theme.mp3';
  m.arena = 'forest';
  m.spawns = Object.assign(
    { centre: [(hub[0] + 1) * T, (hub[1] + 2) * T] },
    Object.fromEntries(DIRS.map(d => [d, slots.exits[d].at]))
  );
  return m;
}
module.exports = woodHex;
module.exports.IDS = Object.keys(SPECS);
