// ═══════════════════════════════════════════════════════════════════════
// THE SHARED TOWN BUILDER for the Mainland (docs/mainland-design.md, "The town builder"). A country is a KIT: its
// houses, its landmarks, its ground, its trees, what stands about in its streets and what's written on it. Every
// town and village of that country is laid out from the one kit, so they look like one country.
//   KITS[land]            the kits (a country's roadside villages open on the chart once it has one: js/explore.js)
//   village(rects, o)     a whole village on the road, from its stop's id: o = {id, land, name, old, danger}.
//                         Built at runtime (map 'way:<stop id>', js/explore_villages.js): 200 of them as files
//                         would be megabytes of nothing much
//   town(rects, o)        a MapBuilder with a City on it and the helpers a hand-made town's own generator wants
//                         (tools/mapgen/brassmouth.js): put, drop, road, reserve, lamps, build
// Loads in Node and in the browser (window.TownKit, after builder.js and city.js).
// ═══════════════════════════════════════════════════════════════════════
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const m = factory(node ? require('./builder') : root.MapBuilder, node ? require('./city') : root.TownCity);
  if (node) module.exports = m;
  else root.TownKit = m;
})(this, function (B, C) {
  'use strict';
  const { MapBuilder, T, P } = B;
  const all = (...a) => ({ 0: a, 1: a, 2: a });

  const KITS = {
    // ── the Brazen Dominion: dark brick, green brass, everything in a line ──
    dominion: {
      street: 'R',
      square: 'P',
      exact: true, // roads don't wander, and trees stand in ranks
      sets: {
        fronts: all('dmHouse1', 'dmHouse2', 'dmHouse3', 'dmHouse4'),
        backs: all('dmBack1', 'dmBack2'),
        sides: all('dmSide1', 'dmSide2'),
        yard: all('barrel', 'crate1', 'logs', 'dmCrates', 'barrel2', 'crate2')
      },
      inn: 'dmTavern',
      smithy: 'dmSmithy',
      stable: 'dmSide1',
      well: 'gdWell',
      lamp: 'dmLamp',
      // what stands in a village street, and what it says
      street_: [
        ['dmBanner', 'banner'],
        ['dmBoard', 'board'],
        ['dmSentry', 'sentry']
      ],
      gate: ['dmBarrier', 'barrier'], // across half the road at each end
      tree: 'tree',
      scatter: [
        ['bush', 2],
        ['stone', 1],
        ['stump', 1]
      ],
      crowd: 'dominion',
      music: 'audio/dominion/brassmouth.mp3',
      greet: [
        'Keep left.',
        'Papers in order?',
        'One Brass, One Will.',
        'You’re a day early.',
        'Nobody stops here twice.',
        'Lovely weather. It’s allowed.',
        'Mind the paint.'
      ],
      lore: {
        inn: [
          'The Posthouse',
          'The number is over the door in brass, as high as your arm. Under it, where a sign used to hang, are two empty hooks.'
        ],
        smithy: [
          'The Post Smithy',
          'Forty horseshoes on forty nails, all the same size. The horses are not all the same size. That’s the horses’ problem.'
        ],
        stable: [
          'The Post Stables',
          'A brass number over every stall. The horses have numbers too, and names, and only answer to the names.'
        ],
        well: [
          'The Village Well',
          'Older than the posthouse, and older than the Creed. Somebody has been oiling the handle.'
        ],
        banner: [
          'A Hammer Banner',
          'It goes up at dawn and down at dusk. In between, somebody has to make sure it isn’t touching the ground. Today it’s somebody very small, and he’s asleep.'
        ],
        board: [
          'The Notice Board',
          'BY ORDER: no loitering, no whistling after the bell, no washing hung on a street side. Under it, in pencil, a shopping list.'
        ],
        sentry: [
          'A Sentry Box',
          'Red and black stripes, freshly painted. There’s nobody in it. There’s a hat in it.'
        ],
        barrier: [
          'The Barrier',
          'It comes down at the bell. Until then it’s only a very well painted stick.'
        ],
        field: [
          'Cabbages',
          'In ranks, at arm’s length, dressed by the right. One is out of line and will probably be spoken to.'
        ],
        poplars: [
          'Poplars',
          'Planted on the same day, cut to the same height. A crow has nested in the ninth.'
        ]
      },
      // the village's old name, from before the road had numbers: only said indoors (js/explore_villages.js)
      old: [
        'Krummfeld',
        'Gänsemoor',
        'Alt Weiden',
        'Honigbach',
        'Sieben Linden',
        'Pfannkuch',
        'Dreierlei',
        'Mückenloh',
        'Großkatz',
        'Kleinkatz',
        'Butterhorst',
        'Schlafen am See',
        'Eulenruh',
        'Hinterdorn',
        'Spätherbst',
        'Rübenau'
      ]
    }
  };

  // what each country draws that another hasn't: its pieces must be cut (or standing in) before it opens
  const ready = (rects, land) => {
    const K = KITS[land];
    return !!K && [K.inn, K.sets.fronts[0][0], K.sets.backs[0][0]].every(k => rects[k]);
  };

  const hash = s => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };

  // ── the helpers a town's generator works with ──
  function town(rects, { id, name, cols, rows, seed, land }) {
    const K = KITS[land],
      m = new MapBuilder(rects, { id, name, cols, rows, seed }),
      city = new C.City(m, { street: K.street, square: K.square });
    m.lore = Object.assign({}, K.lore);
    m.safe = true;
    m.music = K.music;
    m.greet = K.greet.slice();
    m.stroll = { n: 8, folk: K.crowd };
    const opts = (lore, o) => Object.assign(lore ? { lore } : {}, o || {});
    const H = {
      K,
      m,
      city,
      T,
      // a piece at tile coordinates: its middle, and its foot
      put: (k, tx, ty, lore, o) => m.place(k, tx * T, ty * T, opts(lore, o)),
      // the same, if it clears what's already down and isn't standing in water
      drop(k, tx, ty, lore, o) {
        for (const b of P.footBoxes(m.rects, Object.assign({ kind: k, x: tx * T, y: ty * T }, o || {}))) {
          if (b.x < 4 || b.y < 4 || b.x + b.w > m.W - 4 || b.y + b.h > m.H - 4) return false;
          if (m.boxes.some(c => P.overlap(b, c, 4))) return false;
          if ('WO'.includes(m.tileAt(b.x + b.w / 2, b.y + b.h / 2))) return false;
        }
        return H.put(k, tx, ty, lore, o);
      },
      road: (pts, w = 2) => city.road(pts, K.exact ? { w, bend: 0 } : { w }),
      reserve: (x0, x1, y0, y1) => city.reserve(x0 * T, x1 * T, y0 * T, y1 * T),
      lamps(list) {
        for (const [x, y] of list)
          if (H.drop(K.lamp, x, y)) m.glows.push({ x: x * T, y: y * T - 90, r: 190 });
      },
      // a row of trees in a straight line, evenly spaced
      rank(x0, y0, x1, y1, step, kind = K.tree, lore) {
        const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / step);
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            y = y0 + ((y1 - y0) * i) / n;
          if (m.tryPlace(kind, x * T, y * T, 2) && lore) m.objs[m.objs.length - 1].lore = lore;
        }
      },
      terraces: o => city.build(Object.assign({ sets: K.sets, gap: 0.05, yards: 0.2 }, o || {}))
    };
    return H;
  }

  // ── a village on the road ──
  // The road runs through west to east, the inn with its yard on one side of it and the smithy and the stables
  // by it, a terrace or two, fields and trees; which side, how long the street is, and what else the village has
  // (a lane north to a green, a lane south to a pond, a square with its market) come from its id. Exits at both
  // ends open the chart; `wayside` makes the inn's door the taproom, as at Albra's inns.
  function village(rects, { id, land, name, danger = 1 }) {
    const seed = hash(id),
      r = P.rng(seed ^ 0x5bd1),
      plan = Math.floor(r() * 3),
      long = Math.floor(r() * 4), // how much more street
      flip = r() < 0.5,
      COLS = 34 + long * 2,
      ROWS = 26,
      Y = 12 + Math.floor(r() * 2); // the road's two rows: Y, Y + 1
    const H = town(rects, { id, name, cols: COLS, rows: ROWS, seed, land }),
      { m, K, put, drop, reserve } = H,
      mid = COLS / 2;
    m.wayside = id;
    m.land = land;
    m.stroll = { n: 5, folk: K.crowd };
    const at = d => mid + (flip ? -d : d), // mirrored left to right for half of them
      x0 = 5,
      x1 = COLS - 6; // the built-up part; beyond it's country

    H.road([
      [0, Y],
      [COLS - 1, Y]
    ]);
    // the inn's yard, paved
    const inn = at(-3.5);
    m.fill(Math.round(inn) - 4, Y - 2, Math.round(inn) + 3, Y - 1, K.square);
    // the lane or the square
    const lane = Math.round(at(5));
    if (plan === 0) {
      H.road(
        [
          [lane, 3],
          [lane, Y]
        ],
        1
      );
      m.fill(lane - 2, 4, lane + 2, 5, K.square);
    } else if (plan === 1) {
      H.road(
        [
          [lane, Y],
          [lane, ROWS - 4]
        ],
        1
      );
      m.fill(lane - 5, ROWS - 6, lane - 2, ROWS - 4, 'O');
    } else m.fill(lane - 3, Y + 2, lane + 3, Y + 4, K.square);

    // ── the inn, the stables beside it, the smithy across the way ──
    const base = Y - 2 - 0.06;
    put(K.inn, inn, base, 'tavern');
    m.lore.tavern = K.lore.inn;
    m.glows.push({ x: inn * T, y: base * T - 40, r: 200, c: '255,190,110' });
    const iw = m.size(K.inn).w / T / 2;
    reserve(inn - iw - 0.2, inn + iw + 0.2, base - 4, Y);
    const stable = inn + (flip ? 1 : -1) * (iw + 1.6);
    put(K.stable, stable, base, 'stable');
    drop('cart', stable + (flip ? 1.9 : -1.9), base + 0.3);
    drop('sacks', stable + (flip ? 1 : -1), base + 1);
    reserve(stable - 2.8, stable + 2.8, base - 4, Y);
    const smithX = at(plan === 2 ? -5.5 : 1.2),
      smithY = plan === 2 ? Y + 5 : Y - 0.06;
    // north of the road when there's room, else on a pull-in south of it
    if (plan === 2) m.fill(Math.round(smithX) - 2, Y + 2, Math.round(smithX) + 1, Y + 4, K.street);
    put(K.smithy, smithX, smithY, 'smithy');
    reserve(smithX - 2, smithX + 2, smithY - 3.5, smithY + 0.1);

    // ── what stands about ──
    put(K.well, plan === 2 ? lane : inn + (flip ? -1.8 : 1.8), plan === 2 ? Y + 3.6 : Y - 0.25, 'well');
    const bits = K.street_.slice(Math.floor(r() * K.street_.length)).concat(K.street_);
    drop(bits[0][0], inn + (flip ? 2.2 : -2.2), Y - 0.35, bits[0][1]);
    if (plan === 2) {
      drop('stallCloth', lane - 2, Y + 4.2);
      drop(bits[1][0], lane + 2.4, Y + 3.9, bits[1][1]);
    }
    if (K.gate) {
      put(K.gate[0], 3.1, Y + 0.35, K.gate[1]);
      put(K.gate[0], COLS - 3.1, Y + 0.35, K.gate[1]);
    }
    H.lamps([
      [inn + (flip ? iw : -iw) * 0.86, base + 0.35],
      [at(8), Y + 2.2],
      [at(-9), Y + 2.2]
    ]);

    // ── the houses: only along the middle of the street ──
    const ends = [
      { x0: 0, x1: x0 * T, y0: 0, y1: m.H },
      { x0: x1 * T, x1: m.W, y0: 0, y1: m.H }
    ];
    H.city.reserved.push(...ends);
    if (plan === 1) reserve(lane - 6, lane - 1.4, ROWS - 7.4, ROWS - 2);
    H.terraces({ gap: 0.2, yards: 0 });
    if (plan !== 2) {
      const [bk, bl] = bits[1];
      drop(bk, lane + (plan ? -0.7 : 1.7), plan ? Y + 2.35 : 5.4, bl);
    }
    // what's kept out of the way, behind the houses
    for (const o of m.objs.slice())
      if (/house/i.test(o.kind) && r() < 0.6)
        m.tryPlace(
          P.pick(r, K.sets.yard[0]),
          o.x + (r() - 0.5) * 50,
          o.y - m.size(o.kind).h * 0.42 - r() * 30,
          4
        );

    // ── the fields: ranks of whatever grows, fenced ──
    const field = (fx, fy, w, h) => {
      for (let y = fy; y < fy + h; y++) for (let x = fx; x < fx + w; x++) if (m.at(x, y) !== 'G') return;
      if (m.boxes.some(b => P.overlap(b, { x: fx * T, y: fy * T, w: w * T, h: h * T }))) return;
      m.fill(fx, fy, fx + w - 1, fy + h - 1, 'D');
      for (let y = fy; y < fy + h; y++)
        for (let x = fx * 2; x < (fx + w) * 2; x++)
          if (K.exact || r() < 0.8) put('bush', x / 2 + 0.25, y + 0.72, 'field', { scale: 0.3 });
    };
    field(1, 2, 5, 3);
    field(COLS - 7, 3, 5, 3);
    field(COLS - 7, ROWS - 7, 5, 3);
    field(2, ROWS - 6, 6, 3);
    field(Math.round(mid) - 3, ROWS - 4, 6, 2);

    // ── trees: along the road in ranks, and round the edge ──
    if (K.exact) {
      H.rank(0.8, Y - 0.4, x0 - 0.2, Y - 0.4, 1.5, K.tree, 'poplars');
      H.rank(x1 + 1, Y - 0.4, COLS - 0.8, Y - 0.4, 1.5, K.tree, 'poplars');
      H.rank(0.8, Y + 3.1, x0 - 0.2, Y + 3.1, 1.5);
      H.rank(x1 + 1, Y + 3.1, COLS - 0.8, Y + 3.1, 1.5);
      H.rank(1, 1.5, COLS - 1, 1.5, 1.7);
      H.rank(1, ROWS - 0.2, COLS - 1, ROWS - 0.2, 1.7);
    } else m.edgeWoods(260, T * 2, () => K.tree);
    m.wornPatches(26);
    m.scatter(50, K.scatter);

    // ── who's outside (indoors: the taproom's three, js/explore_rooms.js) ──
    const y = (Y + 1) * T;
    m.npcs = [
      { role: 'way_smith', x: (smithX - 1.5) * T, y: (smithY + 0.5) * T },
      { role: 'way_ostler', x: (stable + (flip ? 1.3 : -1.3)) * T, y: (base + 0.75) * T },
      { role: 'way_local1', x: at(7) * T, y: y + T * 0.62 },
      { role: 'way_local2', x: at(-8.5) * T, y: y + T * 0.62 }
    ];
    if (danger >= 3) m.npcs.pop(); // nobody loiters on the worst roads
    m.spawns = { west: [100, y + 8], east: [m.W - 100, y + 8], start: [inn * T, y + 8] };
    m.exits = [
      { x: 0, y: Y * T, w: 48, h: 2 * T, label: 'The road west', to: 'world' },
      { x: m.W - 48, y: Y * T, w: 48, h: 2 * T, label: 'The road east', to: 'world' }
    ];
    return m;
  }

  return { KITS, ready, village, town, hash };
});
