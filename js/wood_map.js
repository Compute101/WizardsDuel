// ═══════════════════════════════════════════════════════════════════════
// THE WALKABLE MORIQUENDE (docs/companion-quests-design.md, "a map per hex"): every hex of the wood is a map of
// its own, 'wood:<q>,<r>'. A hex's map is one of a few presets for its terrain (tools/mapgen/wood_hex.js,
// maps/wd_*.json), picked from its key and sometimes mirrored, so nothing is saved for it; the year you kept
// (quests.forest.canon, ForestEngine.canon) is painted on at the places the preset marks (its `slots`).
//   WoodMap.presetOf(canon, k)               → { id, flip }
//   WoodMap.build(canon, k, preset, rects, briar)   → a map like a maps/*.json file; `briar` is how far
//     Ysbail's thorns have come into it (Briar.onHex, js/briar.js), or nothing
// No DOM; runs in Node too (tools/qa/wood.js). Who lives there and what they say is js/explore_wood.js.
// ═══════════════════════════════════════════════════════════════════════
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const m = factory(node ? require('./explore_pieces.js') : root.ExplorePieces);
  if (node) module.exports = m;
  else root.WoodMap = m;
})(this, function (P) {
  'use strict';
  const { T } = P;
  const PRESETS = {
    wood: ['wd_wood_1', 'wd_wood_2', 'wd_wood_3', 'wd_wood_4'],
    old: ['wd_old_1', 'wd_old_2', 'wd_old_3'],
    glade: ['wd_glade_1', 'wd_glade_2'],
    hill: ['wd_hill_1', 'wd_hill_2'],
    marsh: ['wd_marsh_1', 'wd_marsh_2'],
    crag: ['wd_crag_1', 'wd_crag_2']
  };
  const TERRAIN = {
    home: 'Elfhome',
    wood: 'Woodland',
    old: 'Old growth',
    glade: 'A glade',
    hill: 'Hills',
    marsh: 'Marsh',
    crag: 'Crags',
    lake: 'A lake'
  };
  // the six sides, and the hex across each (axial, pointy-top, as in js/forest_engine.js)
  const SIDES = {
    e: [1, 0, 'East'],
    ne: [1, -1, 'North-east'],
    nw: [0, -1, 'North-west'],
    w: [-1, 0, 'West'],
    sw: [-1, 1, 'South-west'],
    se: [0, 1, 'South-east']
  };
  const BACK = { e: 'w', w: 'e', ne: 'sw', sw: 'ne', nw: 'se', se: 'nw' };
  const MIRROR = { e: 'w', w: 'e', ne: 'nw', nw: 'ne', se: 'sw', sw: 'se' };
  const HOME = '0,0',
    R = 5; // Elfhome's hex; how many hexes out the wood goes
  const xy = k => k.split(',').map(Number);
  const across = (k, side) => {
    const [q, r] = xy(k);
    return q + SIDES[side][0] + ',' + (r + SIDES[side][1]);
  };
  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h ^= h >>> 13;
    return Math.imul(h, 0x5bd1e995) >>> 0;
  }
  const distHome = k => {
    const [q, r] = xy(k);
    return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
  };
  // which way k lies from Elfhome, as a side
  function sideOf(k) {
    const [q, r] = xy(k),
      a = Math.atan2(-1.5 * r, Math.sqrt(3) * (q + r / 2));
    return ['e', 'ne', 'nw', 'w', 'sw', 'se'][(Math.round(a / (Math.PI / 3)) + 6) % 6];
  }
  function presetOf(canon, k) {
    const list = PRESETS[(canon.hexes[k] || {}).t];
    if (!list) return null;
    // neighbours along a row never share a preset the same way round, where there's more than one to pick from
    const [q, r] = xy(k),
      h = hash('wood' + canon.seed + ':' + r);
    return { id: list[(h + q + R) % list.length], flip: ((h >>> 8) + ((q + R) >> 1)) % 2 === 1 };
  }
  function nameOf(canon, k) {
    const h = canon.hexes[k];
    if (!h) return '';
    if (h.tree != null) return cap(canon.trees[h.tree].name);
    if (h.hamlet) return cap(h.hamlet);
    return TERRAIN[h.t];
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function fullName(canon, k) {
    const n = nameOf(canon, k);
    return k === HOME ? n : n + ', ' + SIDES[sideOf(k)][2].toLowerCase() + ' of Elfhome';
  }
  // the West Road crosses the wood from its eastern edge to Elfhome
  const onRoad = k => {
    const [q, r] = xy(k);
    return r === 0 && q > 0;
  };

  // ── how far a spot is from each side of its hex, 0 (on it) to 1 (right across): the briar comes in by it ──
  function edgeDist(map, side, x, y) {
    const w = map.cols * T,
      h = map.rows * T,
      e = map.slots.exits[side];
    // from the strip of the map's rim that side owns: a third of the top or bottom, or a whole left or right
    const cx = side === 'e' ? w : side === 'w' ? 0 : e.x + e.w / 2,
      cy = side[0] === 'n' ? 0 : side[0] === 's' ? h : h / 2,
      half = side === 'e' || side === 'w' ? h / 4 : w / 4;
    const dx = side === 'e' || side === 'w' ? Math.abs(x - cx) : Math.max(0, Math.abs(x - cx) - half),
      dy = side === 'e' || side === 'w' ? Math.max(0, Math.abs(y - cy) - half) : Math.abs(y - cy);
    return Math.min(1, Math.hypot(dx / w, dy / h));
  }

  // ── the preset the other way round ──
  function mirrored(M) {
    const W = M.cols * T,
      fx = r => ({ ...r, x: W - r.x - r.w }),
      pt = p => [W - p[0], p[1]],
      exits = {},
      spawns = {};
    for (const s in M.slots.exits) {
      const e = M.slots.exits[s];
      exits[MIRROR[s]] = { ...fx(e), at: pt(e.at) };
    }
    for (const s in M.spawns) spawns[MIRROR[s] || s] = pt(M.spawns[s]);
    return {
      ...M,
      ground: M.ground.map(r => [...r].reverse().join('')),
      objects: M.objects.map(([k, x, y, e]) => (e ? [k, W - x, y, e] : [k, W - x, y])),
      blocks: M.blocks.map(fx),
      glows: M.glows.map(g => ({ ...g, x: W - g.x })),
      spawns,
      slots: {
        ...M.slots,
        exits,
        centre: pt(M.slots.centre),
        post: pt(M.slots.post),
        lair: pt(M.slots.lair),
        herds: M.slots.herds.map(pt),
        fell: M.slots.fell.map(fx),
        road: M.slots.road.map(i => i - (i % M.cols) + (M.cols - 1 - (i % M.cols)))
      }
    };
  }

  const LORE = {
    stump: [
      'A Felled Tree',
      'An orc axe, by the bite of it. You can count the rings if you like. You lose your place at four hundred.'
    ],
    burnt: [
      'Burnt Wood',
      'Black trunks and grey ash, and already, if you look, the first green points of something coming up.'
    ],
    hedge: ['A Thorn Hedge', 'Grown in a week, by asking. It still has a scrap of goblin trouser in it.'],
    talan: [
      'A Sentry Post',
      'A platform in the branches, and a ladder. Somebody up there has been watching you since you were a noise in the bracken.'
    ],
    warren: [
      'A Goblin Warren',
      'Holes under the stones, and a smell. Eyes, in one of the holes; then no eyes.'
    ],
    fetish: ['A Goblin Fetish', 'Bones, feathers, and somebody’s spoon. It hums if you look away from it.'],
    camp: [
      'An Orc Camp',
      'Hides, ashes, a rack of drying venison. Whoever pitched it means to stay the week.'
    ],
    totem: [
      'A War-Totem',
      'Skulls and red cloth on a pole. There’s a drum at the foot of it, face up and dry.'
    ],
    den: [
      'A Varg Den',
      'Deer bones, neatly stacked. The Varg are tidier than people think, and they’d like you to know it.'
    ],
    lake: [
      'The Lake',
      'Too wide to wade and too cold to try. The path gives up here, and so does everybody.'
    ],
    closed: ['The Edge of the Wood', 'The path goes into the thicket and doesn’t come out.'],
    wild: [
      'Toward the Wildwood',
      'The path is grown over. The trees beyond aren’t the Moriquende’s: nobody has pruned them, or thanked them, for three hundred years.'
    ],
    waste: [
      'The Edge of the Wood',
      'Beyond the last trees the hills run on, open and empty, with the wind going over them.'
    ],
    garden: [
      'The Herb Garden',
      'Feverfew, comfrey, woundwort, in rows. A hare is sitting in the rows, and nobody minds.'
    ],
    shrine: [
      'The Shrine',
      'Six stone seats, a table, and a bowl of clean water. You feel you ought to say something, and then that you needn’t.'
    ],
    lodge: [
      'The Lodge',
      'The Talons’ lodge in the wood: bows on the wall, boots by the door, a stew that has been going since spring.'
    ],
    cottage: ['An Elven Cottage', 'Leaf-shingled and very small. There’s washing out.'],
    // the Briar (js/explore_briar.js takes these up: what you can do about them)
    briar: ['Briar', 'Canes as thick as a wrist, and none of it was here last week.'],
    briarWall: ['A Wall of Briar', 'It has grown straight across the path, on purpose.'],
    briarHeart: ['A Briar Heart', 'A red bulb the size of a cider barrel, hung in the thorns. It beats.'],
    briarShut: [
      'The Way Is Grown Shut',
      'Thorns from the ground to the branches, and thorns behind them. Nobody is getting through there.'
    ]
  };
  // what each of the four says of itself, by its place in the year's list
  const TREE_LORE = [
    'Twelve people couldn’t join hands round it. It was old when the first elf sat down under it, and it let them stay.',
    'Its bark is pale as a coin and cold to the touch. The birds that nest in it don’t fly south.',
    'Its branches hang to the ground, and it drips on dry days. The elves say it’s remembering, and leave it be.',
    'By day it’s only a beech, though a great one. By night, every leaf of it holds a little of the moon.'
  ];

  const GROW = /^(tree|deadtree|bush|flowerbush|ef(Fern|Blossom|Foxgloves|Toadstools|Stump|Log))/;

  // ── the Briar (js/briar.js): how far into a hex it has come at each stage, by edgeDist from its sides ──
  const BRIAR = {
    reach: [0, 0.25, 0.5, 9], // stage 1, 2, 3
    hearts: [
      [0.08, 0.22],
      [0.3, 0.46]
    ], // a heart a stage, each this deep
    clump: [0, 0.2, 0.3, 0.42] // the share of open tiles with a clump on them
  };
  // The feet box, footprints and water, near enough to js/explore.js `blocked`, on a 16 px grid: can everywhere in
  // `want` still be walked to from `from`? (tools/qa/wood.js checks it again, finer)
  function reaches(m, rects, from, want) {
    const G = 16,
      nc = (m.cols * T) / G,
      nr = (m.rows * T) / G,
      no = new Uint8Array(nc * nr);
    const mark = b => {
      // a cell is shut if feet standing at its middle would touch the box
      for (let y = Math.max(0, Math.floor((b.y - 7) / G)); y <= Math.min(nr - 1, (b.y + b.h + 9) / G); y++)
        for (
          let x = Math.max(0, Math.floor((b.x - 20) / G));
          x <= Math.min(nc - 1, (b.x + b.w + 12) / G);
          x++
        ) {
          const cx = x * G + G / 2,
            cy = y * G + G / 2;
          if (cx + 14 > b.x && cx - 14 < b.x + b.w && cy + 2 > b.y && cy - 11 < b.y + b.h) no[y * nc + x] = 1;
        }
    };
    m.blocks.forEach(mark);
    for (const [kind, x, y, e] of m.objects)
      if (!(e && e.decal)) P.footBoxes(rects, { kind, x, y, scale: e && e.scale }).forEach(mark);
    m.ground.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] === 'O' || row[x] === 'W') mark({ x: x * T, y: y * T, w: T, h: T });
    });
    for (let x = 0; x < nc; x++) no[x] = 1;
    const cell = p => Math.min(nr - 1, Math.floor(p[1] / G)) * nc + Math.min(nc - 1, Math.floor(p[0] / G));
    const seen = new Uint8Array(nc * nr),
      q = [cell(from)];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop(),
        x = i % nc;
      for (const j of [x ? i - 1 : -1, x < nc - 1 ? i + 1 : -1, i - nc, i + nc])
        if (j >= 0 && j < nc * nr && !seen[j] && !no[j]) {
          seen[j] = 1;
          q.push(j);
        }
    }
    return want.every(p => {
      const i = cell(p);
      return [i, i - 1, i + 1, i - nc, i + nc, i + 2 * nc].some(j => seen[j]);
    });
  }

  // `opts`, from a quest (js/explore_sylvara.js hexOpts): `west` {label, to}, a way out of a western hex into the
  // Wildwood; `calm`, the wild bands ('goblins', 'orcs') that let you be
  function build(canon, k, preset, rects, briar, opts) {
    const h = canon.hexes[k],
      pick0 = presetOf(canon, k);
    if (!h || !pick0 || !preset) return null;
    const S = pick0.flip ? mirrored(preset) : preset,
      { cols, rows, slots } = S,
      W = cols * T,
      H = rows * T,
      r = P.rng(hash(canon.seed + ':' + k));
    const g = S.ground.map(row => [...row]);
    let objs = S.objects.map(o => o.slice());
    const m = {
      ...S,
      id: 'wood:' + k,
      name: fullName(canon, k),
      seed: hash(k) % 100000,
      hex: k,
      exits: [],
      blocks: S.blocks.slice(),
      glows: S.glows.slice(),
      echoes: [],
      npcs: [],
      lore: { ...S.lore, ...LORE }
    };
    const near = (n, d) => (r() * 2 - 1) * d + n;
    const has = kind => !!rects[kind];
    const put = (kind, x, y, e) => objs.push(e ? [kind, x, y, e] : [kind, x, y]);
    // take out whatever grows where something is to stand
    const clear = (x0, y0, x1, y1) => {
      objs = objs.filter(o => !(o[1] > x0 && o[1] < x1 && o[2] > y0 && o[2] < y1));
    };
    const tiles = (x0, y0, x1, y1, f) => {
      for (let y = Math.max(0, Math.floor(y0 / T)); y <= Math.min(rows - 1, Math.floor(y1 / T)); y++)
        for (let x = Math.max(0, Math.floor(x0 / T)); x <= Math.min(cols - 1, Math.floor(x1 / T)); x++) {
          const c = f(g[y][x], x, y);
          if (c) g[y][x] = c;
        }
    };

    // ── the Briar: thorn ground and canes from its sides inward, dying trees, its hearts and its creatures ──
    const thorns = [], // the canes that could be spared, should they shut you out of anywhere
      hearts = [];
    function overgrow() {
      const { stage, sides, dead, scorch } = briar,
        rb = P.rng(hash('briar' + canon.seed + ':' + k + ':' + stage)),
        deep = (x, y) => Math.min(...sides.map(s => edgeDist(S, s, x, y))),
        art = name => (has('wd' + name) ? 'wd' + name : 'ph' + name),
        far = BRIAR.reach[stage || briar.scar || 0], // where it was, once it's gone: dead trees and stumps
        burnt = scorch * 0.25; // where you burnt a heart out: ash, as deep as it went
      const inIt = (x, y) => deep(x, y) < far;
      // whoever lived here has gone: the wild things too, once it's half the way in
      if (stage >= 2) {
        m.npcs = [];
        m.echoes = [];
      } else if (stage) {
        m.npcs = m.npcs.filter(n => !inIt(n.x, n.y));
        m.echoes = m.echoes.filter(e => !inIt(e.x, e.y));
      }
      // and those from the hexes it has taken are here
      if (stage < 2) {
        const lived = f =>
          (canon.posts || {})[f] || canon.hexes[f].hamlet || (canon.varg || []).some(v => v.k === f);
        briar.from
          .filter(lived)
          .slice(-2)
          .forEach((f, i) => {
            const fh = canon.hexes[f],
              [x, y] = [slots.centre, slots.post][i].map((v, j) => v + (j ? 130 : i ? -40 : -120)),
              who = (canon.posts || {})[f],
              pack = (canon.varg || []).find(v => v.k === f),
              add = (role, dx, dy, o) =>
                m.npcs.push({ role, x: x + dx, y: y + dy, face: i ? 1 : -1, fled: f, ...o });
            if (who) add(who.role === 'talon' ? 'wood_talon' : 'wood_seer', 0, 0, { name: who.name });
            if (fh.hamlet) add('wood_elf', 54, 20, { spot: fh.hamlet });
            if (pack) {
              add('wood_alpha', -70, 30, { pack: pack.n });
              add('wood_varg', -130, 48, { pack: pack.n });
            }
          });
      }
      if (stage || burnt)
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++) {
            const d = deep((x + 0.5) * T, (y + 0.5) * T),
              c = g[y][x];
            if (d < burnt) g[y][x] = { L: 'e', J: 'a', G: 'a', d: 'e' }[c] || c;
          }
      // what grew here is dying
      objs = objs.flatMap(o => {
        if (!GROW.test(o[0]) || (o[3] && o[3].lore === 'ancient')) return [o];
        const d = deep(o[1], o[2]);
        if (d < burnt)
          return /^tree$/.test(o[0]) && rb() < 0.7 ? [['deadtree', o[1], o[2], { lore: 'burnt' }]] : [];
        if (d >= far) return [o];
        if (o[0] === 'tree') return rb() < 0.4 + 0.12 * stage ? [['deadtree', o[1], o[2], o[3] || {}]] : [o];
        return rb() < 0.25 ? [o] : [];
      });
      if (!stage) {
        for (let i = 0; briar.scar && i < 26 * briar.scar; i++) {
          const x = (1 + rb() * (cols - 2)) * T,
            y = (3 + rb() * (rows - 5)) * T;
          if (inIt(x, y) && !'mYKO'.includes((g[Math.floor(y / T)] || [])[Math.floor(x / T)] || 'm'))
            put(art('BriarRoots' + (i % 2 ? 1 : 2)), x, y, { decal: true });
        }
        return;
      }
      const busy = [slots.centre, ...Object.values(m.spawns), ...m.echoes.map(e => [e.x, e.y])];
      const clearOf = (x, y, d) => busy.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
      const isPath = (x, y) => 'mYKO'.includes((g[y] || [])[x] || 'm');
      const nearPath = (x, y, n) => {
        for (let dy = -n; dy <= n; dy++)
          for (let dx = -n; dx <= n; dx++) if (isPath(x + dx, y + dy)) return true;
        return false;
      };
      const add = (kind, x, y, lore, e) => {
        const o = [art(kind), x, y, { lore, ...e }];
        objs.push(o);
        thorns.push(o);
      };
      // its hearts, one a stage, hung well in from the edge, a few steps off the path
      const beds = [];
      if (stage < 3)
        for (let i = 0; i < stage; i++) {
          const [d0, d1] = BRIAR.hearts[i];
          let best = null;
          for (let n = 0; n < 500 && !best; n++) {
            const x = (3 + rb() * (cols - 6)) * T,
              y = (4 + rb() * (rows - 7)) * T,
              d = deep(x, y),
              tx = Math.floor(x / T),
              ty = Math.floor(y / T);
            if (d < d0 || d > d1 || nearPath(tx, ty, 1) || (n < 350 && !nearPath(tx, ty, 4))) continue;
            if (!clearOf(x, y, 170) || beds.some(b => Math.hypot(b[0] - x, b[1] - y) < 420)) continue;
            best = [x, y];
          }
          if (!best) best = [slots.lair[0] + i * 200, slots.lair[1]];
          beds.push(best);
          const [x, y] = best;
          clear(x - 120, y - 80, x + 120, y + 90);
          if (dead.includes(i)) {
            put('deadtree', x, y, { scale: 0.45 });
            continue;
          }
          objs.push([art('BriarHeart'), x, y, { lore: 'briarHeart', heart: i }]);
          hearts.push([x, y]);
          m.glows.push({ x, y: y - 60, r: 170, c: '255,60,90' });
        }
      // walls of it across the paths, half the way in and more: there's a way round, or you make one
      if (stage === 2)
        for (const s in SIDES) {
          const e = slots.exits[s];
          if (!sides.includes(s)) continue;
          for (const f of [0.34, 0.8]) {
            const x = e.x + e.w / 2 + (slots.centre[0] - e.x - e.w / 2) * f,
              y = e.y + e.h / 2 + (slots.centre[1] - e.y - e.h / 2) * f;
            // the nearest bit of path to there
            let at = null,
              bd = 6 * T;
            for (let ty = 2; ty < rows - 1; ty++)
              for (let tx = 1; tx < cols - 1; tx++)
                if ('mY'.includes(g[ty][tx])) {
                  const d = Math.hypot((tx + 0.5) * T - x, (ty + 0.5) * T - y);
                  if (d < bd) {
                    bd = d;
                    at = [(tx + 0.5) * T, (ty + 0.9) * T];
                  }
                }
            if (at && inIt(...at) && clearOf(...at, 150)) add('BriarWall', at[0], at[1], 'briarWall');
          }
        }
      const stains = [];
      // and the canes, thickest at the edge it came by; the path itself is let be
      for (let y = 2; y < rows - 1; y++)
        for (let x = 1; x < cols - 1; x++) {
          const px = (x + 0.2 + rb() * 0.6) * T,
            py = (y + 0.5 + rb() * 0.4) * T,
            d = deep(px, py),
            q = rb(),
            what = rb();
          if (d >= far || isPath(x, y) || beds.some(b => Math.hypot(b[0] - px, b[1] - py) < 130)) continue;
          const thick = BRIAR.clump[stage] * (stage === 3 ? 1 : 1.3 - d / far);
          // the ground under it, gone dark and sour
          if (rb() < 0.34)
            stains.push([
              art('BriarStain' + (rb() < 0.5 ? 1 : 2)),
              px,
              py + 30,
              { decal: true, scale: 0.8 + rb() * 0.5 }
            ]);
          if (q > thick + 0.12) continue;
          if (q > thick) {
            put(art('BriarRoots' + (what < 0.5 ? 1 : 2)), px, py, { decal: true });
            continue;
          }
          if (!clearOf(px, py, 110) || (nearPath(x, y, 1) && what < 0.55)) continue;
          add('Briar' + (1 + Math.floor(what * 2.99)), px, py, 'briar');
        }
      objs.unshift(...stains); // under everything else that's flat
      // and what comes with it
      // (they lie up on the paths, where you'll meet them)
      const spots = [],
        lanes = [];
      for (let y = 4; y < rows - 4; y++)
        for (let x = 3; x < cols - 3; x++)
          if ('mY'.includes(g[y][x]) && inIt((x + 0.5) * T, (y + 0.5) * T))
            lanes.push([(x + 0.5) * T, (y + 0.6) * T]);
      for (let n = 0; n < 400 && lanes.length && spots.length < [0, 1, 2, 4][stage]; n++) {
        const [x, y] = lanes[Math.floor(rb() * lanes.length)],
          apart = n < 250 ? 560 : 300;
        if (!clearOf(x, y, n < 250 ? 420 : 240)) continue;
        if (spots.some(s => Math.hypot(s[0] - x, s[1] - y) < apart)) continue;
        spots.push([x, y]);
      }
      spots.forEach(([x, y], i) => {
        const hulk = stage === 3 ? i % 2 === 0 : stage === 2 && i === 0,
          few = Array.from({ length: hulk ? 2 : stage === 1 ? 2 : 3 }, () => [
            'thornling',
            stage === 3 ? 1 : 0
          ]);
        clear(x - 60, y - 50, x + 60, y + 40);
        band(
          'thorn' + stage + i + ':',
          'thornlings',
          hulk ? [['briar_hulk', stage === 3 ? 1 : 0], ...few] : few,
          x,
          y,
          170
        );
      });
      m.fx = 'shade';
      m.haze = ['', '70,24,52,0.05', '70,24,52,0.1', '60,16,44,0.2'][stage];
      if (stage === 3) m.dark = 0.3;
    }

    // ── axes and fire ──
    if (h.felled)
      for (const b of slots.fell) {
        objs = objs.flatMap(o => {
          if (
            !/^(tree|deadtree)$/.test(o[0]) ||
            o[1] < b.x ||
            o[1] > b.x + b.w ||
            o[2] < b.y ||
            o[2] > b.y + b.h
          )
            return [o];
          const q = r();
          if (q < 0.62) return [['efStump', o[1], o[2], { scale: 0.42, lore: 'stump' }]];
          return q < 0.7 ? [['logs', o[1], o[2]]] : [];
        });
        tiles(b.x, b.y, b.x + b.w, b.y + b.h, (c, x, y) =>
          'LJ'.includes(c) && hash(x * 7 + ',' + y) % 5 < 2 ? 'd' : null
        );
      }
    if (h.burnt) {
      tiles(0, 0, W, H, c => ({ L: 'e', J: 'a', G: 'a', d: 'e' })[c]);
      objs = objs.flatMap(o => {
        if (!GROW.test(o[0])) return [o];
        if (/^tree$/.test(o[0]))
          return r() < 0.72 ? [['deadtree', o[1], o[2], { ...(o[3] || {}), lore: 'burnt' }]] : [];
        return o[0] === 'deadtree' || r() < 0.12 ? [o] : [];
      });
      for (let i = 0; i < 14; i++)
        m.glows.push({ x: r() * W, y: r() * H, r: 60 + r() * 60, c: '255,120,40' });
      m.fx = 'embers';
    }

    // ── the West Road, flagged ──
    if (onRoad(k))
      for (const i of slots.road)
        if (g[Math.floor(i / cols)][i % cols] === 'm') g[Math.floor(i / cols)][i % cols] = 'Y';

    // ── the six ways out ──
    for (const s in SIDES) {
      const e = slots.exits[s],
        n = across(k, s),
        nh = canon.hexes[n],
        rect = { x: e.x, y: e.y, w: e.w, h: e.h };
      const lost = !!briar && briar.shut.includes(s); // the briar has closed this way
      if (nh && nh.t !== 'lake' && !lost) {
        m.exits.push({
          ...rect,
          label: SIDES[s][2] + ': ' + (n === HOME ? 'Elfhome' : nameOf(canon, n)),
          to: n === HOME ? { map: 'elfhome', spawn: 'wood_' + BACK[s] } : { map: 'wood:' + n, spawn: BACK[s] }
        });
        continue;
      }
      if (!nh && s === 'e' && onRoad(k)) {
        m.exits.push({ ...rect, label: 'The West Road (Wrenford)', to: 'world' });
        continue;
      }
      if (!nh && s === 'w' && opts && opts.west) {
        m.exits.push({ ...rect, ...opts.west });
        continue;
      }
      delete m.spawns[s];
      const horiz = s === 'e' || s === 'w',
        cx = e.x + e.w / 2,
        cy = e.y + e.h / 2;
      if (nh && !lost) {
        // a lake: its near shore, across the end of the path
        const a = horiz ? 3.4 : 7.5,
          b = horiz ? 6.5 : 3.4;
        const wet = (x, y) => Math.hypot((x + 0.5 - cx / T) / a, (y + 0.5 - cy / T) / b) <= 1;
        tiles(cx - a * T, cy - b * T, cx + a * T, cy + b * T, (c, x, y) => (wet(x, y) ? 'O' : null));
        objs = objs.filter(o => Math.hypot((o[1] - cx) / T / (a + 0.9), (o[2] - cy) / T / (b + 0.9)) > 1);
        put(
          'rocks1',
          horiz ? cx + (s === 'e' ? -1 : 1) * 4.6 * T : cx + 90,
          horiz ? cy + 70 : cy + (s[0] === 'n' ? 5 : -4.4) * T,
          { lore: 'lake' }
        );
        continue;
      }
      // nothing that way that's yours to walk: the path is grown over
      const lore = lost
        ? 'briarShut'
        : s === 'w' || s === 'sw' || (s === 'nw' && xy(k)[0] < 0)
          ? 'wild'
          : s === 'e'
            ? 'waste'
            : 'closed';
      const [ix, iy] = [s === 'e' ? -1 : s === 'w' ? 1 : 0, s[0] === 'n' ? 1 : s[0] === 's' ? -1 : 0];
      m.blocks.push(
        horiz
          ? { x: s === 'e' ? W - 2.2 * T : 0, y: e.y - T, w: 2.2 * T, h: e.h + 2 * T }
          : { x: e.x - T, y: s[0] === 'n' ? 0 : H - 2.2 * T, w: e.w + 2 * T, h: 2.2 * T }
      );
      const [tx, ty] = [horiz ? 3 : 4, horiz ? 4 : 3];
      tiles(cx - tx * T, cy - ty * T, cx + tx * T, cy + ty * T, (c, x, y) =>
        (horiz ? (s === 'e' ? x > cols - 4 : x < 3) : s[0] === 'n' ? y < 3 : y > rows - 4) && 'mY'.includes(c)
          ? h.burnt
            ? 'e'
            : 'L'
          : null
      );
      for (let i = 0; i < 3; i++)
        for (let j = -1; j <= 1; j++) {
          const d = 26 + i * 48,
            o = j * 58 + (i % 2 ? 28 : 0);
          put(
            lost
              ? has('wdBriarWall')
                ? 'wdBriarWall'
                : 'phBriarWall'
              : h.burnt
                ? 'deadtree'
                : i === 2
                  ? 'bush'
                  : 'tree',
            horiz ? cx + ix * d : cx + o,
            horiz ? cy + 20 + o : Math.min(H - 4, cy + 44 + iy * d),
            { lore }
          );
        }
    }

    // ── what stands in it ──
    const [cx, cy] = slots.centre;
    const lawn = (x, y, a, b) =>
      tiles(x - a * T, y - b * T, x + a * T, y + b * T, (c, tx, ty) =>
        Math.hypot((tx + 0.5 - x / T) / a, (ty + 0.5 - y / T) / b) <= 1 && 'mLdae'.includes(c) ? 'J' : null
      );
    if (h.tree != null) {
      const t = canon.trees[h.tree],
        own = 'wdTree' + (h.tree + 1);
      clear(cx - 330, cy - 60, cx + 330, cy + 150);
      lawn(cx, cy + 10, 4.6, 3);
      if (t.dead) put('deadtree', cx, cy, { scale: 3, lore: 'ancient' });
      else
        put(has(own) ? own : 'efHeartTree', cx, cy, {
          ...(has(own) ? {} : { scale: 0.95 }),
          lore: 'ancient'
        });
      m.lore.ancient = [
        cap(t.name),
        TREE_LORE[h.tree] +
          (t.dead ? ' It died with the year.' : ' Sylvara tended it, the year you kept the watch.')
      ];
      for (const [k2, dx, dy] of [
        ['efBlossom', -190, 60],
        ['efFoxgloves', 200, 74],
        ['efToadstools2', -120, 96],
        ['efFern2', 150, 118]
      ])
        put(k2, cx + dx, cy + dy, { scale: 0.45 });
      if (!t.dead)
        m.glows.push({
          x: cx,
          y: cy - 150,
          r: 260,
          c: ['150,255,170', '210,230,255', '140,220,255', '235,235,190'][h.tree]
        });
    } else if (h.hamlet) {
      const [main, key, extra] = {
        'the Herb Garden': ['efHealing', 'garden', ['efHerbRack', 'efBeehive', 'efHerbRack']],
        'the Shrine': ['efElders', 'shrine', ['efStone', 'efLanternBlue', 'efStone']],
        'the Lodge': ['efLodge', 'lodge', ['efTarget', 'efBowRack', 'efRope']]
      }[h.hamlet];
      clear(cx - 520, cy - 190, cx + 520, cy + 60);
      lawn(cx, cy - 10, 5.5, 2.4);
      put(main, cx, cy - 20, { lore: key });
      put('efCottage1', cx - 360, cy - 10, { lore: 'cottage' });
      put('efCottage2', cx + 370, cy - 24, { lore: 'cottage' });
      extra.forEach((k2, i) => put(k2, cx - 230 + i * 230, cy + 54 - (i === 1 ? -20 : 0), { lore: key }));
      put('efLantern', cx - 160, cy + 20);
      put('efLantern', cx + 190, cy + 26);
      m.npcs.push({ role: 'wood_elf', x: cx + 90, y: cy + 74, spot: h.hamlet, face: -1 });
    }
    if (h.talan) {
      const [x, y] = slots.post,
        who = (canon.posts || {})[k];
      clear(x - 90, y - 50, x + 90, y + 60);
      put('efTalan', x, y, { scale: 0.75, lore: 'talan' });
      if (who)
        m.npcs.push({
          role: who.role === 'talon' ? 'wood_talon' : 'wood_seer',
          name: who.name,
          x: x + 66,
          y: y + 34,
          face: -1
        });
    }
    // a thorn hedge: an arc of it round the clearing, open where the paths go through
    if (h.thicket) {
      const own = has('wdThorns');
      for (let a = 0; a < 6.28; a += own ? 0.13 : 0.085) {
        const x = cx + Math.cos(a) * 9.4 * T,
          y = cy + T + Math.sin(a) * 6.6 * T,
          tx = Math.floor(x / T),
          ty = Math.floor(y / T);
        let ok = x > T && y > 2 * T && x < W - T && y < H - T;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (!g[ty + dy] || 'mYKO'.includes(g[ty + dy][tx + dx] || 'm')) ok = false;
        if (!ok) continue;
        clear(x - 34, y - 20, x + 34, y + 16);
        put(own ? 'wdThorns' : 'bush', x, y, { ...(own ? {} : { scale: 0.85 }), lore: 'hedge' });
      }
    }

    // ── who lives in it: each lair takes the next open spot ──
    const spots = [slots.lair, slots.herds[1], slots.herds[0]];
    const merge = list => {
      const xs = (list || []).filter(x => x.k === k);
      return xs.length
        ? xs.reduce((a, b) => ({
            ...a,
            n: a.n + b.n,
            totem: a.totem | b.totem,
            shaman: a.shaman | b.shaman,
            fetish: a.fetish | b.fetish
          }))
        : null;
    };
    const varg = merge(canon.varg),
      warren = merge(canon.warrens),
      orcs = merge(canon.orcs),
      deer = merge(canon.herds);
    const band = (id, who, foes, x, y, rad) =>
      !(opts && (opts.calm || []).includes(who)) &&
      m.echoes.push({ id: id + k, wild: who, foes, x, y, r: rad });
    if (varg) {
      const [x, y] = spots.shift();
      clear(x - 200, y - 130, x + 200, y + 70);
      if (has('wdDen')) put('wdDen', x, y - 30, { lore: 'den' });
      else {
        put('boulder1', x - 74, y - 46, { scale: 0.8, lore: 'den' });
        put('boulder2', x + 58, y - 52, { scale: 0.85, lore: 'den' });
        put('boulder4', x + 150, y - 14, { lore: 'den' });
        put('boulder3', x - 170, y - 6, { lore: 'den' });
      }
      const n = Math.min(4, varg.n);
      for (let i = 0; i < n; i++)
        m.npcs.push({
          role: i ? 'wood_varg' : 'wood_alpha',
          x: x + [0, -110, 120, 40][i],
          y: y + [34, 40, 52, 92][i],
          face: i % 2 ? 1 : -1,
          pack: varg.n
        });
    }
    if (warren) {
      const [x, y] = spots.shift();
      clear(x - 200, y - 130, x + 200, y + 70);
      if (has('wdWarren')) put('wdWarren', x, y - 30, { lore: 'warren' });
      else {
        put('boulder2', x - 60, y - 40, { scale: 0.8, lore: 'warren' });
        put('boulder1', x + 50, y - 50, { scale: 0.62, lore: 'warren' });
        put('efStump', x + 140, y - 4, { scale: 0.5, lore: 'warren' });
        put('rocks2', x - 150, y + 6, { lore: 'warren' });
      }
      if (warren.fetish) put(has('wdFetish') ? 'wdFetish' : 'tuskMarker', x - 10, y + 6, { lore: 'fetish' });
      // the bigger the warren, the more of them are about, and the bolder
      const lots = Math.min(3, 1 + Math.floor(warren.n / 6));
      for (let i = 0; i < lots; i++)
        band(
          'gob' + i + ':',
          'goblins',
          Array.from({ length: warren.n > 8 ? 4 : 3 }, (_, j) => ['goblin', j === 0 && warren.n > 8 ? 1 : 0]),
          x + [0, -260, 260][i],
          y + [50, 20, 60][i],
          190 + 60 * i
        );
    }
    if (orcs) {
      const [x, y] = spots.shift();
      clear(x - 230, y - 150, x + 230, y + 80);
      put(has('wdTent') ? 'wdTent' : 'tuskTent', x - 60, y - 24, { lore: 'camp' });
      put('logs', x + 90, y - 20, { lore: 'camp' });
      put('rocks3', x + 60, y + 34, { lore: 'camp' });
      m.glows.push({ x: x + 60, y: y + 30, r: 150, c: '255,160,70' });
      if (orcs.totem) put(has('wdTotem') ? 'wdTotem' : 'tuskTotem', x + 150, y - 30, { lore: 'totem' });
      band(
        'orc:',
        'orcs',
        orcs.n > 5
          ? [
              ['orc_bigun', 0],
              ['orc', 1],
              ['orc', 0]
            ]
          : orcs.n > 2
            ? [
                ['orc', 0],
                ['orc', 0]
              ]
            : [['orc', 0]],
        x,
        y + 60,
        170
      );
    }
    if (deer && spots.length) {
      const [x, y] = spots.pop();
      for (let i = 0; i < Math.min(7, deer.n); i++)
        m.npcs.push({
          role: 'wood_deer',
          beast: 1,
          x: near(x, 190),
          y: near(y, 110),
          face: r() < 0.5 ? 1 : -1,
          hx: x,
          hy: y
        });
    }

    if (briar) overgrow();

    // you come to on the side nearest Elfhome
    const homeward = Object.keys(SIDES)
      .filter(s => m.spawns[s])
      .sort((a, b) => distHome(across(k, a)) - distHome(across(k, b)))[0];
    m.spawns = { start: m.spawns[homeward] || m.spawns.centre, ...m.spawns };
    m.ground = g.map(row => row.join(''));
    // the painter's work is done over the preset: nothing may stand off the map
    const onMap = o => o[1] > 0 && o[1] < W && o[2] > 0 && o[2] <= H;
    m.objects = objs.filter(onMap);
    // thorns are thick enough to close a wood that was only just open: thin them till everywhere can be walked to
    if (thorns.length) {
      const from = m.spawns.start,
        want = m.exits
          .map(e => [e.x + e.w / 2, e.y + e.h / 2])
          .concat(m.echoes.concat(m.npcs).map(e => [e.x, e.y]))
          .concat(hearts.map(([x, y]) => [x, y + 30]))
          .concat(Object.values(m.spawns));
      for (const keep of [1, 0.7, 0.45, 0.2, 0]) {
        const cut = new Set(thorns.filter((o, i) => (hash(k + 'thin' + i) % 1000) / 1000 >= keep));
        m.objects = objs.filter(o => onMap(o) && !cut.has(o));
        m.thinned = keep;
        if (reaches(m, rects, from, want)) break;
      }
    }
    return m;
  }

  return {
    PRESETS,
    SIDES,
    BACK,
    HOME,
    R,
    TERRAIN,
    presetOf,
    build,
    nameOf,
    fullName,
    across,
    sideOf,
    edgeDist,
    BRIAR,
    onRoad,
    distHome,
    mirrored
  };
});
