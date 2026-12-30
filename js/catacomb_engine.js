// ═══════════════════════════════════════════════════════════════════════
// THE OSSUARY CRUSADE? (rules). Pure: no DOM, runs in Node (tools/catacomb_sim.js). The screen is
// js/catacomb.js; the design is docs/catacomb-design.md. Every number is at the top.
// A lance of five Star-Knights in reliquary plate, landed uninvited in the catacombs under Barrowcourt,
// against the Unquiet (ghosts). Real time on a tile grid; the screen pauses it (the Stillness).
// Built so far: build step 1 (knights, facing, light cones, Move / Face / Vigil, staff fire with bearing
// down, shades, the Reliquary's cold spots, Seep through ossuary walls, the Censer's Holy Fire, Mary's
// Radiant and Rally, the landing and the anchor; missions 1 and 2), build step 2 so far (braziers and Wailers,
// mission 3; doors, seals, a cracked roof brought down with Holy Fire, holding a way, Mary's handover, mission 4).
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';

  // ── Numbers ──
  const N = {
    WALK: 1.0, // s a knight takes to walk a tile (heavy plate)
    TURN: 0.6, // s a knight takes to turn 90°
    SHADE_STEP: 0.36, // s a shade takes to cover a tile
    SEEP_STEP: 2.0, // s an Unquiet takes to seep through a tile of ossuary wall
    LIGHT: 8, // tiles a staff's light reaches
    CONE: 42, // degrees either side of the facing that the light covers
    FIRE_GAP: 0.65, // s between shots
    VIGIL_GAP: 0.55, // s between shots on Vigil
    REACT: 0.45, // s before a knight not on Vigil fires at something new in his light
    VIGIL_REACT: 0.12, // s on Vigil
    HIT: 0.5, // a shot's chance to lay a shade, at short range
    BEAR: 0.07, // + each shot fired without moving or turning (bearing down)
    BEAR_MAX: 0.8, // the best a shot can be
    RANGE_PEN: 0.025, // - a tile beyond 2
    MOVE_PEN: 0.15, // - while walking
    VIGIL_PEN: 0.08, // - on Vigil (quick, not careful)
    MELEE_GAP: 0.9, // s between exchanges when a ghost is at a knight
    // a ghost's touch against the knight's Guard, by where it comes from: [ghost wins, knight lays it]
    MELEE: { front: [0.35, 0.45], side: [0.6, 0.15], back: [0.8, 0.05] },
    PRECEPTOR_GUARD: 0.14, // Mary is better at it: + to laying it, - to being touched
    KNIGHT_HP: 2, // plate is about two touches
    PRECEPTOR_HP: 3,
    STILL_MAX: 100, // the Stillness bar
    STILL_DRAIN: 7, // a second while stopped (about 14 s of thinking from full)
    STILL_FILL: 1.25, // a second while time runs
    STILL_MIN: 33, // run dry and you can't stop again until it's back to this
    RELIQUARY: 99, // tiles round the Preceptor in which the Reliquary feels cold spots (99: the whole map, like a
    // scanner showing every blip; a later mission can jam it)
    FADE: 4, // s out of the light before a seen ghost fades back to a cold spot
    LIT_COST: 5, // how much a ghost dislikes a lit tile (path cost)
    FIRE_COST: 25, // and a burning one
    CENSER: { charges: 6, range: 4, burn: 6, kill: 0.8 }, // Holy Fire: tiles, s, chance a second to lay a ghost in it
    RADIANT: { radius: 6, secs: 5 }, // Mary's once a mission
    TRANSLATE: 15, // s from calling the Translation to it opening
    KINDLE: 5, // s a knight standing beside an unlit brazier takes to kindle it (his hands busy: no firing)
    KINDLE_CENSER: 2, // the Censer-bearer carries fire already
    KINDLE_MEND: 1, // touches of plate a kindled brazier mends for each knight in its light
    BRAZIER_R: 3.6, // tiles a lit brazier lights for good (round it, where it can see)
    // Wailers: hang back out of reach and wail; every knight in earshot who can see it is shaken a while
    WAILER: { hp: 2, step: 0.6, keep: 4, range: 6, gap: 7, first: 2.5, secs: 3.5, pen: 0.3, still: 8 },
    SEAL: 4, // s a knight standing beside a door takes to seal it (his hands busy: no firing)
    HOLD_WAY: 45,
    // villagers (Bells for the Living): half a knight's pace; they wake when a knight comes near, follow him,
    // and panic and run from a ghost that comes close; a ghost's touch kills one
    FOLK: { walk: 2.0, run: 0.8, wake: 3, fear: 3, panic: 3, touch: 0.5 }, // s a knight must hold the last open way, its doorway in his light, if it can't be closed
    REPATH: 0.25 // s between ghosts' path fields
  };

  // ── Tiles ──
  // '#' solid rock, 'B' ossuary wall (bone niches: the Unquiet seep through), '.' floor, 'S' grave shaft (the
  // Unquiet rise here; knights can't stand in it), 'L' landing (floor), 'A' the anchor (floor where the
  // Translation home opens), 'X' the shrine (floor), 'O' an old brazier of the Hierarchy's (stone: nobody walks
  // through it, light passes over it), 'D' a doorway (open: a knight beside it can seal it), 'C' a doorway under
  // a cracked roof (seal it, or bring the roof down on it with Holy Fire), '=' a sealed door and 'R' a roof-fall
  // (both solid to everyone, ghosts too), 'M' Mary's post at the handover (floor),
  // 'V' where a villager hides (floor)
  const FLOOR = { '.': 1, L: 1, A: 1, X: 1, D: 1, C: 1, M: 1, V: 1 };
  const DIRS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0]
  ]; // facing 0 N, 1 E, 2 S, 3 W
  const DIR_NAME = ['north', 'east', 'south', 'west'];

  // ── The lance ──
  // `face` is the portrait key; the screen swaps in the real art from js/placeholders.js once it's there
  const LANCE = [
    { id: 'you', name: 'You', role: 'confessor', title: 'Confessor', face: null },
    { id: 'mary', name: 'Mary the Devoted', role: 'preceptor', title: 'Preceptor', face: 'mary' },
    { id: 'cuthwin', name: 'Brother Cuthwin', role: 'star', title: 'Star-Knight', face: 'cc_cuthwin' },
    { id: 'ysmay', name: 'Sister Ysmay', role: 'star', title: 'Star-Knight', face: 'cc_ysmay' },
    { id: 'halloran', name: 'Brother Halloran', role: 'censer', title: 'Censer-bearer', face: 'cc_halloran' }
  ];

  // Act II (missions 5 on): Mary has gone home to mend; you lead as the lance's sergeant, with the Reliquary and
  // Rally, and a green knight takes her place
  const LANCE2 = [
    { id: 'you', name: 'You', role: 'confessor', title: 'Sergeant', face: null },
    { id: 'aveline', name: 'Sister Aveline', role: 'star', title: 'Star-Knight', face: 'cc_aveline' },
    LANCE[2],
    LANCE[3],
    LANCE[4]
  ];
  const FOLK_NAMES = [
    'Goody Margery',
    'Piers the reeve',
    'little Wyn',
    'Old Brice',
    'Agnes',
    'Colm the thatcher'
  ];

  // ── Missions ──
  const MISSIONS = [
    {
      id: 'bonegate',
      name: 'The Bone Gate',
      brief:
        "We're through. Lumen didn't ask Barrowcourt's leave, so nobody's coming to help us. The old shrine of the " +
        'Hierarchy lies at the end of this corridor: get a knight onto it and I can call the Translation home. ' +
        'Keep your staves on the corridor and hold still when they come: a knight who bears down hits. They ' +
        'come up the shafts and down the side passages, so keep a staff on each passage as we pass it.',
      goal: 'Reach the shrine, then hold the anchor until the Translation opens.',
      kind: 'reach',
      spawn: { first: 6, gap: [11, 16], gapAfter: [5, 8], n: [1, 2], nAfter: [1, 3], falseChill: 0.18 },
      map: [
        '####################################',
        '#######S###########S################',
        '#######.###########.########S#######',
        '#######.###.....###.########.#######',
        '#######.###.....###.########.#######',
        '#######.#####.#####..........#AAAAA#',
        '##LLL##.#####.#####.##########AAAAA#',
        '##LLL.........................AAXAA#',
        '##LLL#######.############.####AAAAA#',
        '############.##########.....##AAAAA#',
        '############.##########.....########',
        '############.##########.....########',
        '############S############S##########',
        '####################################'
      ]
    },
    {
      id: 'crossing',
      name: 'Consecrate the Crossing',
      brief:
        "Eight doorways open onto the crossing ahead. While we hold it it's being hallowed, three minutes of it, and then " +
        "it'll carry the Translation home. They'll come up the shafts on every side. There are more doors than staves, " +
        'so watch the Reliquary and turn to the door the cold is coming to.',
      goal: 'Hold the crossing (a knight inside it) for 3 minutes.',
      kind: 'hold',
      hold: 180,
      spawn: { first: 10, gap: [8, 11], gapEnd: [2.5, 4], n: [1, 2], nEnd: [2, 3], falseChill: 0.15 },
      map: [
        '###############################',
        '###############S###############',
        '###############.###############',
        '#########S#####.###############',
        '#########.......######S########',
        '#####S#########.######.########',
        '#####.#########.######.########',
        '#####.#########.######.########',
        '#####.........#.######.########',
        '#############.#.######.########',
        '#############.#.######.########',
        '#############.#.######.########',
        '#############AAAAA.....########',
        '#############AAAAA#############',
        '#S...........AAAAA...........S#',
        '#############AAAAA#############',
        '########.....AAAAA#############',
        '########.######.#.#############',
        '########.######.#.#############',
        '########.######.#.#############',
        '########.######.#.......#######',
        '########.######.#######.#######',
        '########.######.#######.#######',
        '########S######.....###.#######',
        '###############.###.###.#######',
        '###############.###S###S#######',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '###############################',
        '###############################'
      ]
    },
    {
      id: 'lamplit',
      name: 'The Lamplit Way',
      brief:
        'These halls were ours once. The Hierarchy built them before Barrowcourt was a name, and six of its braziers ' +
        "are still here. Stand a knight beside one and he'll kindle it; Brother Halloran carries fire and does it " +
        'quickest. A kindled brazier lights its hall for good, and nothing rises in the light. A knight kindling ' +
        "can't fire, so guard him. Light all six and the Translation opens on the landing. And listen: there are " +
        'Wailers here. They hang back and cry, and a knight who hears one shakes. Tap a Wailer to mark it, and lay it first.',
      goal: 'Kindle all six braziers, then get back to the landing.',
      kind: 'light',
      translate: 45,
      rush: true, // the Unquiet keep coming while you walk home
      spawn: {
        first: 9,
        gap: [18, 22],
        gapEnd: [11, 14],
        n: [1, 1],
        nEnd: [1, 2],
        falseChill: 0.15,
        wailer: 0.3
      },
      map: [
        '###############################',
        '#############....S#############',
        '#############..O..#############',
        '##.....######.....######....S##',
        '##..O..###S##.....##S###..O..##',
        '##.....###.####.####.###.....##',
        '##.....###.####.####.###.....##',
        '####.......................####',
        '####.##########.##########.####',
        '####.########.....########.####',
        '####.########..O..########.####',
        '####.########.....########.####',
        '####.########.....########.####',
        '##.....########.########.....##',
        '##..O..########.########..O..##',
        '##...........................##',
        '##S....##.#####.#####.##....S##',
        '#########.#####.#####.#########',
        '#########.###LLLLL###.#########',
        '#########.###LLLLL###.#########',
        '#########S###LLLLL###S#########',
        '###############################',
        '###############################'
      ]
    },
    {
      id: 'ossuary',
      name: 'The Sealed Ossuary',
      brief:
        'North of us is the old ossuary, and most of the cold in this catacomb comes up its shafts. Four ways lead ' +
        'out of it into the gallery. Close all four and the rest of the catacomb is quiet enough to carry us home. ' +
        'We have wax and glyphs for three seals: stand a knight beside a doorway and tell him to seal it, and ' +
        "guard him while he works. The fourth way is under a cracked roof. Brother Halloran's fire will bring " +
        "that down on it; if we can't, someone holds it until the Translation's ready. And mind the way home: " +
        'it runs between two short bone walls, the charnel niches, and the Unquiet seep through bone.',
      goal: 'Close the four ways out of the ossuary (3 seals and the cracked roof), then get back to the landing.',
      kind: 'ward',
      seals: 3,
      translate: 40,
      rush: true,
      handover: true, // Mary holds the last door alone and hands you the lance
      spawn: {
        first: 8,
        gap: [9, 12],
        gapEnd: [6, 8],
        n: [1, 2],
        nEnd: [1, 2],
        falseChill: 0.15,
        wailer: 0.2,
        wing: 0.7 // how often the cold comes up a shaft inside the ossuary while a way out is open
      },
      map: [
        '###############################',
        '######S#########S#########S####',
        '######.#########.#########.####',
        '##S.........##.........##...###',
        '##..........##.........##...###',
        '##.....##.......##..........###',
        '####.#######.#######.#####.####',
        '####D#######D#######C#####D####',
        '####.#######.#######.#####.####',
        '####.#######.#######.#####.####',
        '#S.........................S###',
        '###############.###############',
        '###########S..B.B..S###########',
        '###########...B.B...###########',
        '###############.###############',
        '###############.###############',
        '#############.....#############',
        '#############..M..#############',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '###############################'
      ]
    },
    {
      id: 'bells',
      name: 'Bells for the Living',
      act: 2,
      brief:
        "Mary's gone home to mend, and the lance is mine. We heard bells under the hill: villagers from Barrowcourt's " +
        "fields who hid down here from their lord's levy, and now the Unquiet have them penned in the old chapel " +
        "crypt. Six of them. We'll bring them back to the landing and the Translation will carry them to Lumen with us. " +
        "Walk into the crypt and they'll come out to whoever reaches them first, and they'll follow him, slowly. " +
        "They'll panic and run if a ghost comes near, and a ghost's touch kills them, so keep the staves between. " +
        'The quick way home runs between two bone walls; the long way round the west or east passage is quieter.',
      goal: 'Find the villagers in the chapel crypt and bring four of them to the landing.',
      kind: 'rescue',
      need: 4,
      translate: 30,
      startDir: 0,
      spawn: {
        first: 10,
        gap: [14, 18],
        gapEnd: [9, 12],
        n: [1, 2],
        nEnd: [1, 2],
        falseChill: 0.15,
        wailer: 0.15
      },
      map: [
        '###############################',
        '#########S###########S#########',
        '#########.###########.#########',
        '#########.##.......##.#########',
        '#########....V.V.V....#########',
        '############.V.V.V.############',
        '############.......############',
        '###############.###############',
        '##S.........................S##',
        '#######.#######.#######.#######',
        '#######.#######.#######.#######',
        '#######.#####SB.BS#####.#######',
        '#######.#####.B.B.#####.#######',
        '#######.#####.B.B.#####.#######',
        '#######.#######.#######.#######',
        '###S....#######.#######....S###',
        '#######.................#######',
        '###############.###############',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '#############LLLLL#############',
        '###############################'
      ]
    }
  ];

  // ── Small helpers ──
  function rngOf(seed) {
    let a = seed >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const between = (S, [a, b]) => a + S.rng() * (b - a);
  const ibetween = (S, [a, b]) => a + Math.floor(S.rng() * (b - a + 1));
  const tileAt = (S, x, y) => (x < 0 || y < 0 || x >= S.W || y >= S.H ? '#' : S.map[y][x]);
  const walkable = (S, x, y) => !!FLOOR[tileAt(S, x, y)];
  const idx = (S, x, y) => y * S.W + x;
  // what nothing can enter: rock and the braziers (ossuary walls only the Unquiet seep through)
  const solid = (S, x, y) => {
    const t = tileAt(S, x, y);
    return t === '#' || t === 'O' || t === '=' || t === 'R';
  };
  const opaque = (S, x, y) => {
    const t = tileAt(S, x, y);
    return t === '#' || t === 'B' || t === '=' || t === 'R';
  };
  const setTile = (S, x, y, c) => (S.map[y] = S.map[y].slice(0, x) + c + S.map[y].slice(x + 1));

  function newGame(missionIx, opts) {
    opts = opts || {};
    const M = MISSIONS[missionIx];
    const S = {
      v: 1,
      mission: missionIx,
      M,
      map: M.map.slice(),
      W: M.map[0].length,
      H: M.map.length,
      seed: opts.seed == null ? (Math.random() * 1e9) | 0 : opts.seed,
      t: 0,
      still: N.STILL_MAX,
      stillDry: false,
      knights: [],
      ghosts: [],
      spots: [],
      fires: [],
      fx: [], // events for the screen: {type, …}; the screen empties it
      log: [],
      phase: 'play', // play → won / lost
      translateAt: null, // when the Translation opens
      held: 0, // seconds the crossing has been held
      shrine: false,
      nextSpawn: M.spawn.first,
      uid: 1,
      radiant: null, // {x, y, until}
      field: null,
      fieldAt: -1,
      lit: null,
      braziers: [], // {x, y, lit, tiles}: the Lamplit Way's
      kindled: 0,
      ways: [], // the Sealed Ossuary's ways out of the ossuary: {x, y, cracked, closed, held}
      seals: M.seals || 0,
      closed: 0,
      relic: M.act === 2 ? 'you' : 'mary', // who carries the Reliquary
      folk: [], // Bells for the Living's villagers: {id, name, x, y, mv, state, lead, panic, target}
      saved: 0,
      found: false,
      post: null, // Mary's post at the handover
      result: null
    };
    S.rng = rngOf(S.seed);
    const landing = [];
    const anchor = [];
    S.shafts = [];
    for (let y = 0; y < S.H; y++)
      for (let x = 0; x < S.W; x++) {
        const c = S.map[y][x];
        if (c === 'L') landing.push([x, y]);
        if (c === 'A' || c === 'X') anchor.push([x, y]);
        if (c === 'X') S.shrineAt = [x, y];
        if (c === 'S') S.shafts.push([x, y]);
        if (c === 'O') S.braziers.push({ x, y, lit: false, tiles: [] });
        if (c === 'D' || c === 'C') S.ways.push({ x, y, cracked: c === 'C', closed: null, held: 0 });
        if (c === 'M') S.post = [x, y];
        if (c === 'V')
          S.folk.push({
            id: 'f' + S.folk.length,
            name: FOLK_NAMES[S.folk.length % FOLK_NAMES.length],
            x,
            y,
            mv: null,
            state: 'hiding', // hiding → follow ⇄ panic / wait → safe, or dead
            lead: null,
            panic: 0,
            target: null
          });
      }
    // the shafts inside the wing the ways close off: their passages (doors and bone shut) touch a door, not the landing
    S.wing = [];
    if (S.ways.length)
      for (const sh of S.shafts) {
        const seen = new Set([idx(S, sh[0], sh[1])]),
          q = [sh];
        let door = false,
          home = false;
        for (let h = 0; h < q.length; h++)
          for (const [dx, dy] of DIRS) {
            const nx = q[h][0] + dx,
              ny = q[h][1] + dy;
            const t = tileAt(S, nx, ny);
            if (t === 'D' || t === 'C') door = true;
            if (t === 'L') home = true;
            if (seen.has(idx(S, nx, ny)) || !(FLOOR[t] || t === 'S') || t === 'D' || t === 'C') continue;
            seen.add(idx(S, nx, ny));
            q.push([nx, ny]);
          }
        if (door && !home) S.wing.push(sh);
      }
    // with no anchor drawn, the Translation home opens on the landing
    S.anchor = anchor.length ? anchor : landing.slice();
    // the tiles each brazier lights once kindled: round it, within reach, where it can see
    const R = N.BRAZIER_R;
    for (const b of S.braziers)
      for (let y = b.y - 4; y <= b.y + 4; y++)
        for (let x = b.x - 4; x <= b.x + 4; x++)
          if (
            x >= 0 &&
            y >= 0 &&
            x < S.W &&
            y < S.H &&
            Math.hypot(x - b.x, y - b.y) <= R &&
            tileAt(S, x, y) !== '#' &&
            lineClear(S, b.x, b.y, x, y)
          )
            b.tiles.push(idx(S, x, y));
    // the landing: the lance in a block, all facing away from the landing's wall
    const cx = landing.reduce((s, p) => s + p[0], 0) / landing.length;
    const cy = landing.reduce((s, p) => s + p[1], 0) / landing.length;
    landing.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    const startDir = M.startDir != null ? M.startDir : M.id === 'crossing' ? 0 : 1;
    (M.act === 2 ? LANCE2 : LANCE).forEach((d, i) => {
      const [x, y] = landing[i];
      const k = {
        id: d.id,
        name: d.id === 'you' ? opts.youName || 'You' : d.name,
        role: d.role,
        title: d.title,
        face: d.id === 'you' ? opts.youKey || null : d.face,
        x,
        y,
        dir: startDir,
        hp: d.role === 'preceptor' ? N.PRECEPTOR_HP : N.KNIGHT_HP,
        max: d.role === 'preceptor' ? N.PRECEPTOR_HP : N.KNIGHT_HP,
        alive: true,
        home: false,
        path: [],
        want: null, // the facing to take once he's there
        mv: null, // {fx, fy, p, dur}
        turn: null, // {to, left, dur, from}
        vigil: false,
        bear: 0,
        cool: 0,
        react: 0,
        target: null,
        melee: 0,
        blocked: 0,
        charges: d.role === 'censer' ? N.CENSER.charges : 0,
        radiant: d.role === 'preceptor' ? 1 : 0,
        rally: d.role === 'preceptor' || (M.act === 2 && d.id === 'you') ? 1 : 0,
        touched: 0,
        kindle: null, // {b, left, dur}: kindling a brazier
        mark: null, // the ghost he's told to shoot first
        shaken: 0, // until when a Wailer's cry has him shaking
        sealAt: null, // the way he's going to seal
        seal: null, // {w, left, dur}: sealing it
        script: null // 'hold': Mary at the handover, holding the last door (she takes no orders)
      };
      S.knights.push(k);
    });
    // "sometimes not quite together": a knight now and then lands a few tiles off, facing anywhere
    if (S.rng() < 0.45) {
      const k = S.knights[1 + Math.floor(S.rng() * 4)];
      const spots = [];
      for (let y = 0; y < S.H; y++)
        for (let x = 0; x < S.W; x++)
          if (
            walkable(S, x, y) &&
            tileAt(S, x, y) !== 'L' &&
            Math.abs(x - k.x) + Math.abs(y - k.y) <= 5 &&
            !S.knights.some(o => o.x === x && o.y === y)
          )
            spots.push([x, y]);
      if (spots.length) {
        const [x, y] = spots[Math.floor(S.rng() * spots.length)];
        k.x = x;
        k.y = y;
        k.dir = Math.floor(S.rng() * 4);
        note(S, k.name + ' landed off the mark, facing ' + DIR_NAME[k.dir] + '.', 'warn');
      }
    }
    note(S, 'The Translation sets the lance down in a flash of blue glyphs.');
    S.fx.push({ type: 'landing' });
    computeLight(S);
    return S;
  }

  function note(S, text, kind) {
    S.log.push({ t: S.t, text, kind: kind || '' });
    if (S.log.length > 80) S.log.shift();
    S.fx.push({ type: 'note', text, kind: kind || '' });
  }

  // ── Where things are ──
  const living = S => S.knights.filter(k => k.alive && !k.home);
  const knightAt = (S, x, y) => S.knights.find(k => k.alive && !k.home && k.x === x && k.y === y);
  const ghostAt = (S, x, y) => S.ghosts.find(g => g.x === x && g.y === y);
  // villagers: those out and about (the ghosts hunt them), and whoever stands on a tile
  const ACTIVE = { follow: 1, panic: 1, wait: 1 };
  const activeFolk = S => S.folk.filter(f => ACTIVE[f.state]);
  const folkAt = (S, x, y) => S.folk.find(f => f.state !== 'dead' && f.x === x && f.y === y);
  // a moving thing's drawn position (between its tiles)
  function posOf(o) {
    if (!o.mv) return [o.x, o.y];
    const p = Math.min(1, o.mv.p);
    return [o.mv.fx + (o.x - o.mv.fx) * p, o.mv.fy + (o.y - o.mv.fy) * p];
  }
  // a knight's facing as an angle (radians, 0 = east), turning smoothly
  function angleOf(k) {
    const a = d => ((d + 3) % 4) * (Math.PI / 2); // N → -90°
    const base = d => a(d) - (d === 0 ? 2 * Math.PI : 0);
    if (!k.turn) return base(k.dir);
    let from = base(k.turn.from),
      to = base(k.turn.to);
    let d = to - from;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return from + d * (1 - k.turn.left / k.turn.dur);
  }

  // ── Light ──
  function lineClear(S, x0, y0, x1, y1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3;
    for (let i = 1; i < n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n),
        y = Math.round(y0 + ((y1 - y0) * i) / n);
      if ((x !== x1 || y !== y1) && (x !== x0 || y !== y0) && opaque(S, x, y)) return false;
    }
    return true;
  }
  // the tiles a knight's staff lights: a cone ahead, blocked by walls
  function coneOf(S, k) {
    const out = [];
    const [dx, dy] = DIRS[k.dir];
    const cos = Math.cos((N.CONE * Math.PI) / 180);
    out.push(idx(S, k.x, k.y));
    for (let y = k.y - N.LIGHT; y <= k.y + N.LIGHT; y++)
      for (let x = k.x - N.LIGHT; x <= k.x + N.LIGHT; x++) {
        if ((x === k.x && y === k.y) || x < 0 || y < 0 || x >= S.W || y >= S.H) continue;
        const ox = x - k.x,
          oy = y - k.y;
        const d = Math.hypot(ox, oy);
        if (d > N.LIGHT + 0.3) continue;
        const along = (ox * dx + oy * dy) / d;
        if (along < cos && !(d < 1.1 && along >= 0)) continue;
        if (opaque(S, x, y)) {
          // a wall face catches the light (drawn), but nothing beyond
          if (lineClear(S, k.x, k.y, x, y)) out.push(idx(S, x, y));
          continue;
        }
        if (lineClear(S, k.x, k.y, x, y)) out.push(idx(S, x, y));
      }
    return out;
  }
  function computeLight(S) {
    const lit = new Uint8Array(S.W * S.H);
    for (const k of living(S)) {
      if (k.role === 'censer') {
        // the censer glows round him, a little: no cone
        for (let y = k.y - 1; y <= k.y + 1; y++)
          for (let x = k.x - 1; x <= k.x + 1; x++)
            if (x >= 0 && y >= 0 && x < S.W && y < S.H) lit[idx(S, x, y)] = Math.max(lit[idx(S, x, y)], 1);
        continue;
      }
      k.cone = coneOf(S, k);
      for (const i of k.cone) lit[i] = 2;
    }
    if (S.radiant && S.t < S.radiant.until) {
      const r = N.RADIANT.radius;
      for (let y = S.radiant.y - r; y <= S.radiant.y + r; y++)
        for (let x = S.radiant.x - r; x <= S.radiant.x + r; x++)
          if (
            x >= 0 &&
            y >= 0 &&
            x < S.W &&
            y < S.H &&
            Math.hypot(x - S.radiant.x, y - S.radiant.y) <= r &&
            lineClear(S, S.radiant.x, S.radiant.y, x, y)
          )
            lit[idx(S, x, y)] = 2;
    }
    for (const f of S.fires) if (S.t < f.until) for (const i of f.tiles) lit[i] = 2;
    for (const b of S.braziers) if (b.lit) for (const i of b.tiles) lit[i] = 2;
    S.lit = lit;
  }
  const isLit = (S, x, y) => !!(S.lit && S.lit[idx(S, x, y)] === 2);

  // ── Orders (from the screen or a bot) ──
  function order(S, id, o) {
    const k = S.knights.find(k => k.id === id);
    if (!k || !k.alive || k.home || S.phase !== 'play' || k.script) return false;
    if (o.type === 'seal') return sealOrder(S, k, o.x, o.y);
    if (o.type === 'move') {
      const p = pathFor(S, k, o.x, o.y);
      if (!p) return false;
      k.path = p;
      k.want = o.face == null ? null : o.face;
      k.vigil = false;
      k.kindle = null;
      k.sealAt = null;
      k.seal = null;
      return true;
    }
    if (o.type === 'face') {
      if (k.path.length || k.mv) k.want = o.dir;
      else {
        k.want = null;
        startTurn(k, o.dir);
      }
      return true;
    }
    if (o.type === 'faceAt') {
      // face toward a tile (the nearest of the four facings)
      const dx = o.x - k.x,
        dy = o.y - k.y;
      if (!dx && !dy) return false;
      const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
      return order(S, id, { type: 'face', dir });
    }
    if (o.type === 'vigil') {
      k.vigil = o.on == null ? !k.vigil : !!o.on;
      if (k.vigil) {
        k.path = [];
        k.want = null;
      }
      return true;
    }
    if (o.type === 'stop') {
      k.path = [];
      k.want = null;
      k.kindle = null;
      k.sealAt = null;
      k.seal = null;
      return true;
    }
    if (o.type === 'mark') {
      // shoot this one first whenever it's ahead of him in his light
      const g = S.ghosts.find(g => g.id === o.ghost);
      k.mark = g ? g.id : null;
      return !!g;
    }
    if (o.type === 'holyfire') return holyFire(S, k, o.x, o.y);
    if (o.type === 'radiant') {
      if (!k.radiant) return false;
      k.radiant = 0;
      S.radiant = { x: k.x, y: k.y, until: S.t + N.RADIANT.secs };
      note(S, k.name + ' raises the Reliquary: Radiant! Every ghost near her shows.', 'good');
      S.fx.push({ type: 'radiant', x: k.x, y: k.y });
      computeLight(S);
      return true;
    }
    if (o.type === 'rally') {
      if (!k.rally) return false;
      k.rally = 0;
      S.still = N.STILL_MAX;
      S.stillDry = false;
      note(S, k.name + ' leads a prayer: the Stillness is full again.', 'good');
      S.fx.push({ type: 'rally', x: k.x, y: k.y });
      return true;
    }
    return false;
  }
  function startTurn(k, to) {
    if (k.turn) {
      // mid-turn: he's as good as there, turn on from it
      k.dir = k.turn.to;
      k.turn = null;
    }
    if (to === k.dir) return;
    const turns = (to - k.dir + 4) % 4 === 2 ? 2 : 1;
    k.turn = { from: k.dir, to, dur: N.TURN * turns, left: N.TURN * turns };
    k.bear = 0;
  }
  // a knight's path over floor, round other knights where it can
  // (if standing knights wall him in, a path through them: he'll squeeze past when he gets there). He keeps out
  // of the doorways of a place being shut off (the Sealed Ossuary's ways) unless there's no other way, so a brother
  // in the gallery doesn't send him the long way round through the ossuary
  function pathFor(S, k, tx, ty, mode) {
    if (mode == null) {
      for (let m = 0; m < 4; m++) {
        if (m >= 2 && !S.ways.length) break;
        const p = pathFor(S, k, tx, ty, m);
        if (p) return p;
      }
      return null;
    }
    const through = mode === 1 || mode === 3,
      doors = mode >= 2 || !S.ways.length;
    if (!walkable(S, tx, ty)) return null;
    const prev = new Int32Array(S.W * S.H).fill(-2);
    const q = [idx(S, k.x, k.y)];
    prev[q[0]] = -1;
    const goal = idx(S, tx, ty);
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c === goal) break;
      const cx = c % S.W,
        cy = (c / S.W) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx,
          ny = cy + dy;
        if (!walkable(S, nx, ny)) continue;
        const n = idx(S, nx, ny);
        if (prev[n] !== -2) continue;
        if (!doors && n !== goal && (tileAt(S, nx, ny) === 'D' || tileAt(S, nx, ny) === 'C')) continue;
        const o = knightAt(S, nx, ny);
        if (!through && o && o !== k && n !== goal && !o.path.length) continue; // stand-still knights are in the way
        prev[n] = c;
        q.push(n);
      }
    }
    if (prev[goal] === -2) return null;
    const out = [];
    for (let c = goal; c !== idx(S, k.x, k.y); c = prev[c]) out.unshift(c);
    return out;
  }

  // ── Holy Fire ──
  function holyFire(S, k, x, y) {
    if (k.role !== 'censer' || !k.charges) return false;
    if (!walkable(S, x, y) && tileAt(S, x, y) !== 'S') return false;
    if (Math.abs(x - k.x) + Math.abs(y - k.y) > N.CENSER.range) return false;
    if (!lineClear(S, k.x, k.y, x, y)) return false;
    const tiles = [idx(S, x, y)];
    for (const [dx, dy] of DIRS) {
      const t = tileAt(S, x + dx, y + dy);
      if (FLOOR[t] || t === 'S') tiles.push(idx(S, x + dx, y + dy));
    }
    k.charges--;
    S.fires.push({ x, y, tiles, until: S.t + N.CENSER.burn });
    note(S, k.name + ' swings the censer: Holy Fire (' + k.charges + ' left).', 'good');
    S.fx.push({ type: 'holyfire', x, y, from: [k.x, k.y] });
    // the fire on a cracked roof brings it down on the doorway (unless a knight is standing in it)
    for (const w of S.ways)
      if (w.cracked && !w.closed && tiles.includes(idx(S, w.x, w.y)) && !knightAt(S, w.x, w.y)) {
        for (const g of S.ghosts.slice()) if (g.x === w.x && g.y === w.y) layGhost(S, g, 'fire');
        S.spots = S.spots.filter(s => s.x !== w.x || s.y !== w.y);
        setTile(S, w.x, w.y, 'R');
        closeWay(S, w, 'fallen');
        note(S, 'The cracked roof comes down in the fire: rubble fills the way. It is closed.', 'good');
        S.fx.push({ type: 'rooffall', x: w.x, y: w.y });
      }
    computeLight(S);
    return true;
  }

  // ── Doors and seals (the Sealed Ossuary) ──
  const wayAt = (S, x, y) => S.ways.find(w => w.x === x && w.y === y);
  const besideWay = (k, w) => Math.abs(k.x - w.x) + Math.abs(k.y - w.y) === 1;
  const facingTo = (x0, y0, x1, y1) => {
    const dx = x1 - x0,
      dy = y1 - y0;
    return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
  };
  // why a knight can't seal a way (or null if he can)
  function sealWhy(S, w) {
    if (!w) return 'That is not a doorway.';
    if (w.closed) return 'That way is already closed.';
    if (!S.seals) return 'The lance has no seals left.';
    return null;
  }
  // seal order: he walks to the nearest tile beside the doorway, faces it, and seals it
  function sealOrder(S, k, x, y) {
    const w = wayAt(S, x, y);
    if (sealWhy(S, w)) return false;
    let best = null;
    if (besideWay(k, w)) best = [];
    else
      for (const [dx, dy] of DIRS) {
        const p = pathFor(S, k, w.x + dx, w.y + dy);
        if (p && !p.includes(idx(S, w.x, w.y)) && (!best || p.length < best.length)) best = p;
      }
    if (!best) return false;
    k.path = best;
    k.vigil = false;
    k.kindle = null;
    k.seal = null;
    k.sealAt = w;
    const end = best.length ? best[best.length - 1] : idx(S, k.x, k.y);
    k.want = facingTo(end % S.W, (end / S.W) | 0, w.x, w.y);
    if (!best.length) {
      k.want = null;
      startTurn(k, facingTo(k.x, k.y, w.x, w.y));
    }
    return true;
  }
  function closeWay(S, w, how) {
    w.closed = how;
    S.closed++;
    for (const o of S.knights) if (o.sealAt === w) ((o.sealAt = null), (o.seal = null));
  }
  function sealStep(S, dt) {
    for (const k of living(S)) {
      const w = k.sealAt;
      if (!w) continue;
      if (k.path.length || k.mv || k.turn || k.want != null) continue;
      const why = sealWhy(S, w) || (besideWay(k, w) ? null : 'He is not beside the doorway.');
      if (why) {
        k.sealAt = null;
        k.seal = null;
        if (!w.closed) note(S, k.name + " can't seal it: " + why.toLowerCase(), 'warn');
        continue;
      }
      if (!k.seal) {
        k.seal = { w, left: N.SEAL, dur: N.SEAL, paused: false };
        S.fx.push({ type: 'sealing', id: k.id, x: w.x, y: w.y });
      }
      // nothing can be standing in the doorway while the seal goes on, and with a ghost ahead of him he stops to
      // fight it (and goes back to the seal after)
      const cone = k.cone || [];
      k.seal.paused = !!(
        ghostAt(S, w.x, w.y) ||
        knightAt(S, w.x, w.y) ||
        S.ghosts.some(g => cone.includes(idx(S, g.x, g.y)) && ahead(k, g.x, g.y))
      );
      if (k.seal.paused) continue;
      k.seal.left -= dt;
      if (k.seal.left > 0) continue;
      S.seals--;
      S.spots = S.spots.filter(s => s.x !== w.x || s.y !== w.y);
      setTile(S, w.x, w.y, '=');
      k.sealed = (k.sealed || 0) + 1;
      closeWay(S, w, 'sealed');
      const left = S.ways.length - S.closed;
      note(
        S,
        k.name +
          ' seals the door: the glyphs take hold' +
          (left
            ? ' (' +
              left +
              ' way' +
              (left > 1 ? 's' : '') +
              ' still open, ' +
              S.seals +
              ' seal' +
              (S.seals === 1 ? '' : 's') +
              ' left).'
            : '. That was the last way!'),
        'good'
      );
      S.fx.push({ type: 'seal', x: w.x, y: w.y });
      computeLight(S);
    }
  }
  // the last way, if it can't be closed, can be held: a knight beside it with the doorway in his light
  function holdStep(S, dt) {
    if (S.translateAt != null || S.closed !== S.ways.length - 1) return;
    const w = S.ways.find(w => !w.closed);
    const k = living(S).find(
      k => besideWay(k, w) && !k.seal && !k.turn && !k.mv && k.cone && k.cone.includes(idx(S, w.x, w.y))
    );
    if (!k) return;
    if (!w.held) note(S, k.name + ' stands to hold the last way open against them.', 'warn');
    w.held += dt;
    w.by = [k.x, k.y];
    if (w.held >= N.HOLD_WAY) {
      closeWay(S, w, 'held');
      note(S, 'The last way is held long enough.', 'good');
    }
  }
  const burning = (S, i) => S.fires.some(f => S.t < f.until && f.tiles.includes(i));

  // ── The Stillness ──
  const canPause = S => S.phase === 'play' && !S.stillDry && S.still > 0;
  // call every frame while the world is stopped; returns false when the bar's run dry (the screen resumes)
  function pauseTick(S, dt) {
    S.still = Math.max(0, S.still - N.STILL_DRAIN * dt);
    if (S.still <= 0) {
      S.stillDry = true;
      note(S, 'The Stillness runs dry. Time runs on.', 'bad');
      return false;
    }
    return true;
  }

  // ── The ghosts' path field: how far each tile is from a knight, for things that hunt ──
  function buildField(S) {
    const W = S.W,
      H = S.H;
    const dist = new Float32Array(W * H).fill(1e9);
    // a small binary heap (Dijkstra)
    const hp = [],
      hv = [];
    const push = (i, d) => {
      hp.push(i);
      hv.push(d);
      let c = hp.length - 1;
      while (c) {
        const p = (c - 1) >> 1;
        if (hv[p] <= hv[c]) break;
        [hp[p], hp[c]] = [hp[c], hp[p]];
        [hv[p], hv[c]] = [hv[c], hv[p]];
        c = p;
      }
    };
    const pop = () => {
      const i = hp[0],
        d = hv[0];
      const li = hp.pop(),
        lv = hv.pop();
      if (hp.length) {
        hp[0] = li;
        hv[0] = lv;
        let c = 0;
        for (;;) {
          const l = 2 * c + 1,
            r = l + 1;
          let m = c;
          if (l < hp.length && hv[l] < hv[m]) m = l;
          if (r < hp.length && hv[r] < hv[m]) m = r;
          if (m === c) break;
          [hp[m], hp[c]] = [hp[c], hp[m]];
          [hv[m], hv[c]] = [hv[c], hv[m]];
          c = m;
        }
      }
      return [i, d];
    };
    for (const k of [...living(S), ...activeFolk(S)]) {
      const i = idx(S, k.x, k.y);
      dist[i] = 0;
      push(i, 0);
    }
    while (hp.length) {
      const [c, d] = pop();
      if (d > dist[c]) continue;
      const cx = c % W,
        cy = (c / W) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx,
          ny = cy + dy;
        const t = tileAt(S, nx, ny);
        if (solid(S, nx, ny)) continue;
        const n = idx(S, nx, ny);
        let cost = t === 'B' ? N.SEEP_STEP / N.SHADE_STEP : 1;
        if (d > 0.5) {
          // near a knight a ghost doesn't care any more
          if (S.lit[n] === 2) cost += N.LIT_COST;
          if (burning(S, n)) cost += N.FIRE_COST;
        }
        const nd = d + cost;
        if (nd < dist[n]) {
          dist[n] = nd;
          push(n, nd);
        }
      }
    }
    S.field = dist;
    S.fieldAt = S.t;
  }
  // the best next tile for a hunter at (x, y), or null
  function nextStep(S, x, y, self) {
    let best = null,
      bv = S.field[idx(S, x, y)];
    for (const [dx, dy] of DIRS) {
      const nx = x + dx,
        ny = y + dy;
      if (solid(S, nx, ny)) continue;
      if (knightAt(S, nx, ny) || folkAt(S, nx, ny)) continue;
      const g = ghostAt(S, nx, ny);
      if (g && g !== self) continue;
      if (S.ghosts.some(o => o !== self && o.mv && o.x === nx && o.y === ny)) continue;
      const v = S.field[idx(S, nx, ny)] + S.rng() * 0.4;
      if (v < bv) {
        bv = v;
        best = [nx, ny];
      }
    }
    return best;
  }

  // ── Spawning: cold spots come up the shafts ──
  function spawn(S) {
    const sp = S.M.spawn;
    const late =
      S.M.kind === 'reach'
        ? S.shrine
        : S.M.kind === 'light'
          ? S.translateAt != null
            ? 1
            : S.kindled / S.braziers.length
          : S.M.kind === 'ward'
            ? S.translateAt != null
              ? 1
              : S.closed / S.ways.length
            : S.M.kind === 'rescue'
              ? S.translateAt != null
                ? 1
                : (S.found ? 0.35 : 0) + (0.65 * S.saved) / S.M.need
              : S.held / S.M.hold;
    let gap, nr;
    if (S.M.kind === 'reach') {
      gap = late ? sp.gapAfter : sp.gap;
      nr = late ? sp.nAfter : sp.n;
    } else {
      const f = Math.min(1, late);
      gap = [sp.gap[0] + (sp.gapEnd[0] - sp.gap[0]) * f, sp.gap[1] + (sp.gapEnd[1] - sp.gap[1]) * f];
      nr = f > 0.5 ? sp.nEnd : sp.n;
    }
    S.nextSpawn = S.t + between(S, gap);
    // a shaft no knight is standing over and none can see
    let free = S.shafts.filter(([x, y]) => !isLit(S, x, y) && !S.spots.some(s => s.x === x && s.y === y));
    // only where the cold can still reach the lance (not behind a sealed door)
    const reach = free.filter(([x, y]) => S.field && S.field[idx(S, x, y)] < 1e8);
    if (reach.length) free = reach;
    if (!free.length) return;
    // while the ossuary's ways are open, most of it comes from inside
    if (sp.wing) {
      const wing = free.filter(([x, y]) => S.wing.some(w => w[0] === x && w[1] === y));
      const out = free.filter(f => !wing.includes(f));
      if (wing.length && out.length) free = S.rng() < sp.wing ? wing : out;
    }
    const [x, y] = free[Math.floor(S.rng() * free.length)];
    const n = S.rng() < sp.falseChill ? 0 : ibetween(S, nr);
    const kind = n && sp.wailer && S.rng() < sp.wailer ? 'wailer' : 'shade';
    S.spots.push({ id: S.uid++, x, y, n, kind, mv: null, born: S.t });
  }

  // ── A ghost made real, and laid ──
  function reveal(S, s) {
    S.spots.splice(S.spots.indexOf(s), 1);
    if (!s.n) {
      note(S, 'A false chill: only spill drifting.', '');
      S.fx.push({ type: 'falsechill', x: s.x, y: s.y });
      return;
    }
    // the first stands where the cold was, the rest on the nearest free tiles behind it
    const tiles = [[s.x, s.y]];
    const seen = new Set([idx(S, s.x, s.y)]);
    for (let h = 0; h < tiles.length && tiles.length < s.n + 8; h++)
      for (const [dx, dy] of DIRS) {
        const nx = tiles[h][0] + dx,
          ny = tiles[h][1] + dy;
        const t = tileAt(S, nx, ny);
        if (t === 'B' || solid(S, nx, ny) || seen.has(idx(S, nx, ny))) continue;
        seen.add(idx(S, nx, ny));
        tiles.push([nx, ny]);
      }
    const put = tiles.filter(([x, y]) => !knightAt(S, x, y) && !ghostAt(S, x, y) && !folkAt(S, x, y));
    const n = Math.min(s.n, put.length);
    // the ones further from the light go first
    put.sort((a, b) => (isLit(S, a[0], a[1]) ? 1 : 0) - (isLit(S, b[0], b[1]) ? 1 : 0));
    // a Wailer comes up with the rest and keeps to the back of them
    const wailer = s.kind === 'wailer';
    for (let i = 0; i < n; i++) {
      const w = wailer && i === n - 1;
      S.ghosts.push({
        id: S.uid++,
        kind: w ? 'wailer' : 'shade',
        x: put[i][0],
        y: put[i][1],
        hp: w ? N.WAILER.hp : 1,
        mv: null,
        seen: S.t,
        melee: N.MELEE_GAP * 0.6,
        wail: w ? N.WAILER.first : 0,
        wait: 0
      });
    }
    S.fx.push({ type: 'reveal', x: s.x, y: s.y, n });
    const what =
      n === 1 ? (wailer ? 'a Wailer' : 'a shade') : n + ' shades' + (wailer ? ', one a Wailer' : '');
    note(S, 'The cold spot is ' + what + '!', 'warn');
  }
  function layGhost(S, g, how) {
    const i = S.ghosts.indexOf(g);
    if (i < 0) return;
    S.ghosts.splice(i, 1);
    const [x, y] = posOf(g);
    S.fx.push({ type: 'laid', x, y, how });
    S.laid = (S.laid || 0) + 1;
  }
  function fall(S, k) {
    k.alive = false;
    k.path = [];
    k.mv = null;
    k.turn = null;
    note(
      S,
      k.id === 'you'
        ? 'You fall. The lance is pulled home without you finishing it.'
        : k.name +
            ' falls, ' +
            (k.role === 'preceptor' ? 'and is carried home wounded.' : 'and does not rise.'),
      'bad'
    );
    S.fx.push({ type: 'fall', id: k.id, x: k.x, y: k.y });
  }

  // ── One step of the world ──
  function step(S, dt) {
    if (S.phase !== 'play') return;
    S.t += dt;
    if (S.stillDry && S.still >= N.STILL_MIN) S.stillDry = false;
    S.still = Math.min(N.STILL_MAX, S.still + N.STILL_FILL * dt);
    if (S.radiant && S.t >= S.radiant.until) S.radiant = null;
    S.fires = S.fires.filter(f => S.t < f.until);

    moveKnights(S, dt);
    computeLight(S);
    if (S.t - S.fieldAt >= N.REPATH || !S.field) buildField(S);

    // cold spots: lit ones turn real; the rest creep toward the knights unseen
    for (const s of S.spots.slice()) {
      if (s.mv) {
        s.mv.p += dt / s.mv.dur;
        if (s.mv.p >= 1) s.mv = null;
      }
      if (isLit(S, s.x, s.y) || living(S).some(k => Math.abs(k.x - s.x) + Math.abs(k.y - s.y) <= 1)) {
        reveal(S, s);
        continue;
      }
      if (!s.mv) {
        const n = nextStep(S, s.x, s.y, null);
        if (n && !S.spots.some(o => o !== s && o.x === n[0] && o.y === n[1])) {
          const seep = tileAt(S, n[0], n[1]) === 'B';
          s.mv = { fx: s.x, fy: s.y, p: 0, dur: seep ? N.SEEP_STEP : N.SHADE_STEP * 1.3 };
          s.x = n[0];
          s.y = n[1];
        }
      }
    }

    moveGhosts(S, dt);
    kindleStep(S, dt);
    sealStep(S, dt);
    holdStep(S, dt);
    scriptStep(S);
    folkStep(S, dt);
    wail(S, dt);
    fight(S, dt);
    burn(S, dt);
    objectives(S, dt);
    if (S.phase === 'play' && S.t >= S.nextSpawn && (S.translateAt == null || S.M.rush)) spawn(S);
    else if (S.phase === 'play' && S.t >= S.nextSpawn) S.nextSpawn = S.t + 3; // a last rush as it opens
  }

  function moveKnights(S, dt) {
    for (const k of living(S)) {
      k.cool = Math.max(0, k.cool - dt);
      if (k.turn) {
        k.turn.left -= dt;
        if (k.turn.left <= 0) {
          k.dir = k.turn.to;
          k.turn = null;
        }
        continue;
      }
      if (k.mv) {
        k.mv.p += dt / k.mv.dur;
        if (k.mv.p >= 1) k.mv = null;
        else continue;
      }
      if (k.path.length) {
        const n = k.path[0];
        const nx = n % S.W,
          ny = (n / S.W) | 0;
        const need = DIRS.findIndex(([dx, dy]) => dx === nx - k.x && dy === ny - k.y);
        if (need < 0) {
          k.path = [];
          continue;
        }
        if (need !== k.dir) {
          startTurn(k, need);
          continue;
        }
        const o = knightAt(S, nx, ny);
        const f = !o && folkAt(S, nx, ny);
        if (f && !f.mv) {
          // a villager in the way: he edges past, and the villager steps back to where he was
          f.mv = { fx: f.x, fy: f.y, p: 0, dur: N.WALK };
          f.x = k.x;
          f.y = k.y;
          k.blocked = 0;
          k.path.shift();
          k.mv = { fx: k.x, fy: k.y, p: 0, dur: N.WALK };
          k.x = nx;
          k.y = ny;
          k.bear = 0;
          continue;
        }
        if (o || f || ghostAt(S, nx, ny)) {
          // someone in the way: wait, then find another way round
          k.blocked += dt;
          if (k.blocked > 1.5 && o) {
            const goal = k.path[k.path.length - 1];
            const p = pathFor(S, k, goal % S.W, (goal / S.W) | 0);
            k.blocked = 0;
            const headOn = o.path.length && o.path[0] === idx(S, k.x, k.y) && !o.mv && !o.turn;
            if (p && p[0] !== n && !headOn) k.path = p;
            else if (headOn) {
              // two brothers meeting head-on in a passage: they turn sideways and edge past each other
              o.path.shift();
              o.mv = { fx: o.x, fy: o.y, p: 0, dur: N.WALK };
              o.x = k.x;
              o.y = k.y;
              k.path.shift();
              k.mv = { fx: k.x, fy: k.y, p: 0, dur: N.WALK };
              k.x = nx;
              k.y = ny;
              k.bear = 0;
              o.bear = 0;
              o.blocked = 0;
            } else if (goal === n)
              k.path = []; // a brother is standing where he was going: stop short
            else if (!o.path.length && !o.mv && !o.turn) {
              // no way round a brother standing still: squeeze past him, trading places
              o.mv = { fx: o.x, fy: o.y, p: 0, dur: N.WALK };
              o.x = k.x;
              o.y = k.y;
              k.path.shift();
              k.mv = { fx: k.x, fy: k.y, p: 0, dur: N.WALK };
              k.x = nx;
              k.y = ny;
              k.bear = 0;
              o.bear = 0;
            } else k.path = [];
          }
          continue;
        }
        k.blocked = 0;
        k.path.shift();
        k.mv = { fx: k.x, fy: k.y, p: 0, dur: N.WALK };
        k.x = nx;
        k.y = ny;
        k.bear = 0;
        continue;
      }
      if (k.want != null) {
        const w = k.want;
        k.want = null;
        startTurn(k, w);
      }
    }
  }

  function moveGhosts(S, dt) {
    for (const g of S.ghosts.slice()) {
      if (g.mv) {
        g.mv.p += dt / g.mv.dur;
        if (g.mv.p >= 1) g.mv = null;
      }
      const lit = isLit(S, g.x, g.y);
      const atKnight = living(S).some(k => Math.abs(k.x - g.x) + Math.abs(k.y - g.y) === 1);
      if (lit || atKnight) g.seen = S.t;
      else if (S.t - g.seen > N.FADE && !g.mv) {
        // out of the light too long: it fades back into a cold spot
        S.ghosts.splice(S.ghosts.indexOf(g), 1);
        S.spots.push({ id: S.uid++, x: g.x, y: g.y, n: 1, kind: g.kind, mv: null, born: S.t });
        continue;
      }
      if (g.mv || atKnight) continue;
      // a Wailer stops once it's in earshot of a knight it can see, out of the reach of his hands
      if (g.kind === 'wailer' && S.field[idx(S, g.x, g.y)] <= N.WAILER.keep && hearers(S, g).length) continue;
      const n = nextStep(S, g.x, g.y, g);
      if (!n) continue;
      const seep = tileAt(S, n[0], n[1]) === 'B';
      const stepT = g.kind === 'wailer' ? N.WAILER.step : N.SHADE_STEP;
      g.mv = { fx: g.x, fy: g.y, p: 0, dur: seep ? N.SEEP_STEP : stepT };
      g.x = n[0];
      g.y = n[1];
    }
  }

  // the knights a Wailer's cry reaches: near enough, and with nothing solid between
  const hearers = (S, g) =>
    living(S).filter(
      k => Math.hypot(k.x - g.x, k.y - g.y) <= N.WAILER.range && lineClear(S, g.x, g.y, k.x, k.y)
    );
  function wail(S, dt) {
    for (const g of S.ghosts) {
      if (g.kind !== 'wailer' || g.mv) continue;
      g.wail -= dt;
      if (g.wail > 0) continue;
      const hit = hearers(S, g);
      if (!hit.length) continue;
      g.wail = N.WAILER.gap;
      g.seen = S.t; // its cry gives it away
      for (const k of hit) {
        k.shaken = S.t + N.WAILER.secs;
        k.bear = 0;
      }
      S.still = Math.max(0, S.still - N.WAILER.still);
      S.fx.push({ type: 'wail', x: g.x, y: g.y, ids: hit.map(k => k.id) });
      note(
        S,
        'A Wailer cries! ' +
          (hit.length === 1 ? hit[0].name + ' shakes' : hit.length + ' knights shake') +
          ', and the Stillness thins.',
        'bad'
      );
    }
  }

  // kindling: a knight standing still beside an unlit brazier, with nothing ahead of him to shoot, kindles it
  function kindleStep(S, dt) {
    for (const k of living(S)) {
      if (k.path.length || k.mv || k.turn) {
        k.kindle = null;
        continue;
      }
      if (!k.kindle) {
        if (k.target != null) continue;
        const b = S.braziers.find(b => !b.lit && Math.abs(b.x - k.x) + Math.abs(b.y - k.y) === 1);
        if (!b || S.knights.some(o => o !== k && o.kindle && o.kindle.b === b)) continue;
        const dur = k.role === 'censer' ? N.KINDLE_CENSER : N.KINDLE;
        k.kindle = { b, left: dur, dur };
        S.fx.push({ type: 'kindling', id: k.id, x: b.x, y: b.y });
        continue;
      }
      k.kindle.left -= dt;
      if (k.kindle.left > 0) continue;
      const b = k.kindle.b;
      k.kindle = null;
      if (b.lit) continue;
      b.lit = true;
      S.kindled++;
      k.kindled = (k.kindled || 0) + 1;
      const left = S.braziers.length - S.kindled;
      note(
        S,
        k.name +
          ' kindles the brazier. Its hall is lit for good' +
          (left ? ' (' + left + ' to go).' : '. That was the last!'),
        'good'
      );
      S.fx.push({ type: 'kindle', x: b.x, y: b.y });
      computeLight(S);
      // the old fire hallows the plate of every knight in its light
      const mended = living(S).filter(
        o => o.hp < o.max && S.lit[idx(S, o.x, o.y)] === 2 && b.tiles.includes(idx(S, o.x, o.y))
      );
      for (const o of mended) o.hp = Math.min(o.max, o.hp + N.KINDLE_MEND);
      if (mended.length)
        note(S, 'The fire mends ' + mended.map(o => o.name).join(' and ') + "'s plate.", 'good');
    }
  }

  // where a ghost at (gx, gy) is, seen from a knight: 'front', 'side' or 'back'
  function sideOf(k, gx, gy) {
    const d = DIRS.findIndex(([dx, dy]) => dx === gx - k.x && dy === gy - k.y);
    if (d === k.dir) return 'front';
    if (d === (k.dir + 2) % 4) return 'back';
    return 'side';
  }

  // is a tile inside the cone ahead (not just the glow at his sides)?
  function ahead(k, x, y) {
    const [dx, dy] = DIRS[k.dir];
    const ox = x - k.x,
      oy = y - k.y,
      d = Math.hypot(ox, oy);
    return d > 0 && (ox * dx + oy * dy) / d >= Math.cos((N.CONE * Math.PI) / 180) - 1e-9;
  }
  // no other knight standing between a knight and a tile
  function clearOfKnights(S, k, x1, y1) {
    const n = Math.max(Math.abs(x1 - k.x), Math.abs(y1 - k.y)) * 3;
    for (let i = 1; i < n; i++) {
      const x = Math.round(k.x + ((x1 - k.x) * i) / n),
        y = Math.round(k.y + ((y1 - k.y) * i) / n);
      if ((x !== x1 || y !== y1) && (x !== k.x || y !== k.y) && (knightAt(S, x, y) || folkAt(S, x, y)))
        return false;
    }
    return true;
  }
  function chance(S, k, g) {
    const [gx, gy] = posOf(g);
    const d = Math.hypot(gx - k.x, gy - k.y);
    let p = N.HIT + Math.min(5, k.bear) * N.BEAR - Math.max(0, d - 2) * N.RANGE_PEN;
    if (k.mv) p -= N.MOVE_PEN;
    if (k.vigil) p -= N.VIGIL_PEN;
    if (k.shaken > S.t) p -= N.WAILER.pen;
    return Math.max(0.05, Math.min(N.BEAR_MAX, p));
  }

  function fight(S, dt) {
    // staves: each knight fires at the nearest ghost in his light
    for (const k of living(S)) {
      if (k.role === 'censer' || k.turn || k.kindle || (k.seal && !k.seal.paused)) continue;
      const cone = new Set(k.cone || []);
      let best = null,
        bd = 1e9;
      if (k.mark != null && !S.ghosts.some(g => g.id === k.mark)) k.mark = null;
      for (const g of S.ghosts) {
        if (!cone.has(idx(S, g.x, g.y))) continue;
        if (!clearOfKnights(S, k, g.x, g.y)) continue; // no shooting through a brother's back
        if (!ahead(k, g.x, g.y)) continue; // the glow at his elbows lights a ghost at his side, but he can't aim there
        const d = Math.abs(g.x - k.x) + Math.abs(g.y - k.y) - (g.id === k.mark ? 100 : 0);
        if (d < bd) {
          bd = d;
          best = g;
        }
      }
      if (!best) {
        k.target = null;
        continue;
      }
      if (k.target !== best.id) {
        if (k.target == null) k.react = k.vigil ? N.VIGIL_REACT : N.REACT;
        k.target = best.id;
      }
      if (k.react > 0) {
        k.react -= dt;
        continue;
      }
      if (k.cool > 0) continue;
      const p = chance(S, k, best);
      const hit = S.rng() < p;
      k.cool = k.vigil ? N.VIGIL_GAP : N.FIRE_GAP;
      k.shots = (k.shots || 0) + 1;
      const [tx, ty] = posOf(best);
      S.fx.push({ type: 'shot', id: k.id, x0: k.x, y0: k.y, x1: tx, y1: ty, hit, p });
      if (hit) {
        best.hp--;
        if (best.hp <= 0) {
          k.laid = (k.laid || 0) + 1;
          layGhost(S, best, 'bolt');
        }
      }
      if (!k.mv) k.bear++;
    }
    // touches: a ghost at a knight wrestles him
    for (const g of S.ghosts.slice()) {
      if (g.mv) continue;
      const k = living(S).find(k => Math.abs(k.x - g.x) + Math.abs(k.y - g.y) === 1);
      const f = !k && activeFolk(S).find(f => !f.mv && Math.abs(f.x - g.x) + Math.abs(f.y - g.y) === 1);
      if (f) {
        g.melee -= dt;
        if (g.melee > 0) continue;
        g.melee = N.MELEE_GAP;
        if (S.rng() < N.FOLK.touch) {
          f.state = 'dead';
          S.fx.push({ type: 'folkdie', x: f.x, y: f.y });
          note(S, 'A shade reaches ' + f.name + '. The cold takes them.', 'bad');
        }
        continue;
      }
      if (!k) {
        g.melee = N.MELEE_GAP * 0.6;
        continue;
      }
      g.melee -= dt;
      if (g.melee > 0) continue;
      g.melee = N.MELEE_GAP;
      const side = sideOf(k, g.x, g.y);
      let [win, lay] = N.MELEE[side];
      if (k.role === 'preceptor') {
        win -= N.PRECEPTOR_GUARD;
        lay += N.PRECEPTOR_GUARD;
      }
      const r = S.rng();
      if (r < win) {
        k.hp--;
        k.touched = S.t;
        S.fx.push({ type: 'touch', id: k.id, x: k.x, y: k.y, side });
        if (k.hp <= 0) fall(S, k);
        else
          note(
            S,
            'A shade gets its hand through ' +
              k.name +
              "'s plate" +
              (side !== 'front' ? ' from the ' + side : '') +
              '!',
            'bad'
          );
      } else if (r < win + lay) {
        S.fx.push({ type: 'parry', id: k.id, x: k.x, y: k.y });
        k.laid = (k.laid || 0) + 1;
        layGhost(S, g, 'staff');
      }
    }
  }

  function burn(S, dt) {
    if (!S.fires.length) return;
    for (const g of S.ghosts.slice())
      if (burning(S, idx(S, g.x, g.y)) && S.rng() < N.CENSER.kill * dt) layGhost(S, g, 'fire');
    for (const s of S.spots.slice())
      if (burning(S, idx(S, s.x, s.y))) {
        // fire shows them up
        reveal(S, s);
      }
  }

  const inAnchor = (S, k) => S.anchor.some(([x, y]) => x === k.x && y === k.y);
  function objectives(S, dt) {
    const you = S.knights.find(k => k.id === 'you');
    if (!you.alive) return end(S, false, 'You fell. The lance is pulled home, the catacomb not cleansed.');
    if (!living(S).length) return end(S, false, 'The whole lance is lost.');
    const M = S.M;
    if (M.kind === 'reach' && !S.shrine && living(S).some(k => tileAt(S, k.x, k.y) === 'X')) {
      S.shrine = true;
      S.translateAt = S.t + N.TRANSLATE;
      note(
        S,
        "The shrine wakes under a knight's hand. The Translation opens in " +
          N.TRANSLATE +
          ' s: get everyone into the chamber!',
        'good'
      );
      S.fx.push({ type: 'shrine' });
    }
    if (M.kind === 'light' && S.translateAt == null && S.kindled >= S.braziers.length) {
      S.translateAt = S.t + (M.translate || N.TRANSLATE);
      note(
        S,
        'All six burn. The old halls remember the Hierarchy, and the Translation opens on the landing in ' +
          (M.translate || N.TRANSLATE) +
          ' s. Back to the landing, everyone!',
        'good'
      );
      S.fx.push({ type: 'shrine' });
    }
    if (M.kind === 'ward' && S.translateAt == null && S.closed >= S.ways.length) {
      S.translateAt = S.t + (M.translate || N.TRANSLATE);
      note(
        S,
        'The ossuary is shut. The catacomb quietens, and the Translation opens on the landing in ' +
          (M.translate || N.TRANSLATE) +
          ' s. Back to the landing!',
        'good'
      );
      S.fx.push({ type: 'shrine' });
      if (M.handover) handover(S);
    }
    if (M.kind === 'rescue' && S.translateAt == null) {
      const dead = S.folk.filter(f => f.state === 'dead').length;
      if (S.folk.length - dead < M.need)
        return end(
          S,
          false,
          'Too few of the villagers are left alive to call it a rescue. The bells are silent.'
        );
      if (S.saved >= M.need) {
        S.translateAt = S.t + (M.translate || N.TRANSLATE);
        note(
          S,
          S.saved +
            ' are safe on the landing. The Translation opens in ' +
            (M.translate || N.TRANSLATE) +
            ' s: bring in anyone still out there, and get onto the landing!',
          'good'
        );
        S.fx.push({ type: 'shrine' });
      }
    }
    if (M.kind === 'hold' && S.translateAt == null) {
      if (living(S).some(k => inAnchor(S, k))) {
        S.held += dt;
        if (S.held >= M.hold) {
          S.translateAt = S.t + 5;
          note(
            S,
            'The crossing is hallowed. The Translation opens in 5 s: into the crossing, everyone!',
            'good'
          );
          S.fx.push({ type: 'shrine' });
        }
      }
    }
    if (S.translateAt != null && S.t >= S.translateAt) {
      const home = [],
        left = [];
      // Mary holds the door to the last and comes through as it closes, wounded (carried, if she fell)
      const mary = M.handover && S.knights.find(k => k.role === 'preceptor');
      if (mary && !mary.lost) {
        mary.home = true;
        mary.wounded = true;
        if (mary.alive) mary.hp = Math.min(mary.hp, 1);
      }
      for (const k of living(S)) (inAnchor(S, k) || k.home ? home : left).push(k);
      // the villagers on the landing go with them (one who stepped on as it opened counts too)
      for (const f of S.folk)
        if (ACTIVE[f.state] && tileAt(S, f.x, f.y) === 'L') ((f.state = 'safe'), S.saved++);
      for (const f of S.folk) if (ACTIVE[f.state]) f.state = 'lost';
      for (const k of home) k.home = true;
      for (const k of left) {
        k.alive = false;
        k.lost = true;
      }
      S.fx.push({ type: 'translate' });
      if (!you.home)
        return end(
          S,
          false,
          'The Translation closes without you. You are left in the dark under Barrowcourt.'
        );
      return end(
        S,
        true,
        'The Translation folds the lance home to Lumen' +
          (left.length ? ', leaving ' + left.map(k => k.name).join(' and ') + ' behind.' : '.') +
          (S.folk.length
            ? ' ' +
              S.saved +
              ' of the ' +
              S.folk.length +
              " villagers come with you, blinking in Lumen's light."
            : '') +
          (mary
            ? ' Mary comes through last, ' +
              (mary.alive ? 'her plate torn, still holding the door' : 'carried by the light') +
              '. Lumen sends her home to mend, and the lance is yours, sergeant.'
            : '')
      );
    }
  }

  // ── Villagers (Bells for the Living) ──
  // a villager's next tile toward (tx, ty) over floor, or null (others in the way count as floor for the route,
  // but he won't step onto them)
  function folkRoute(S, f, tx, ty) {
    const prev = new Int32Array(S.W * S.H).fill(-2);
    const start = idx(S, f.x, f.y),
      goal = idx(S, tx, ty);
    prev[start] = -1;
    const q = [start];
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c === goal) break;
      const cx = c % S.W,
        cy = (c / S.W) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx,
          ny = cy + dy;
        if (!walkable(S, nx, ny)) continue;
        const n = idx(S, nx, ny);
        if (prev[n] !== -2) continue;
        prev[n] = c;
        q.push(n);
      }
    }
    if (prev[goal] === -2) return null;
    let c = goal,
      len = 0;
    while (prev[c] !== start && prev[c] !== -1) {
      c = prev[c];
      len++;
    }
    return { x: c % S.W, y: (c / S.W) | 0, len: len + 1 };
  }
  const freeFor = (S, x, y) =>
    walkable(S, x, y) &&
    !knightAt(S, x, y) &&
    !ghostAt(S, x, y) &&
    !folkAt(S, x, y) &&
    !S.knights.some(k => k.alive && !k.home && k.path.length && k.path[0] === idx(S, x, y));
  function folkMove(S, f, x, y, dur) {
    f.mv = { fx: f.x, fy: f.y, p: 0, dur };
    f.x = x;
    f.y = y;
  }
  function folkStep(S, dt) {
    if (!S.folk.length) return;
    for (const f of S.folk) {
      if (f.state === 'dead') continue;
      if (f.mv) {
        f.mv.p += dt / f.mv.dur;
        if (f.mv.p >= 1) f.mv = null;
      }
      if (f.state === 'safe') {
        if (!f.mv && f.target && (f.x !== f.target[0] || f.y !== f.target[1])) {
          const n = folkRoute(S, f, f.target[0], f.target[1]);
          if (n && freeFor(S, n.x, n.y)) folkMove(S, f, n.x, n.y, N.FOLK.walk);
        }
        continue;
      }
      // found: a knight comes near enough to be seen and called to
      if (f.state === 'hiding' || f.state === 'wait') {
        const k = living(S)
          .filter(k => Math.hypot(k.x - f.x, k.y - f.y) <= N.FOLK.wake && lineClear(S, k.x, k.y, f.x, f.y))
          .sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
        if (!k) continue;
        if (!S.found) {
          S.found = true;
          note(
            S,
            'Villagers! They creep out from behind the altar, grey with fear, and cling to the knights.',
            'good'
          );
          S.fx.push({ type: 'found', x: f.x, y: f.y });
        }
        if (f.state === 'wait') note(S, f.name + ' finds ' + k.name + ' again.', '');
        f.state = 'follow';
        f.lead = k.id;
        // the others hiding with him come out too, and follow the same knight
        for (const o of S.folk)
          if (o.state === 'hiding' && Math.hypot(o.x - f.x, o.y - f.y) <= 4) {
            o.state = 'follow';
            o.lead = k.id;
          }
      }
      if (tileAt(S, f.x, f.y) === 'L' && !f.mv) {
        // the landing: in the Translation's glow, out of the ghosts' reach
        f.state = 'safe';
        S.saved++;
        // somewhere at the back of the landing, out of the knights' way
        const ls = [];
        for (let y = 0; y < S.H; y++)
          for (let x = 0; x < S.W; x++) if (tileAt(S, x, y) === 'L') ls.push([x, y]);
        const taken = S.folk.filter(o => o !== f && o.state === 'safe' && o.target).map(o => o.target.join());
        // deepest first: furthest from where the passage comes onto the landing
        const mouth = ls.flatMap(([x, y]) =>
          DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(
            ([a, b]) => walkable(S, a, b) && tileAt(S, a, b) !== 'L'
          )
        );
        const dep = ([x, y]) => Math.min(...mouth.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y)));
        ls.sort((a, b) => dep(b) - dep(a));
        f.target = ls.find(p => !taken.includes(p.join())) || [f.x, f.y];
        note(S, f.name + ' reaches the landing (' + S.saved + ' safe).', 'good');
        S.fx.push({ type: 'folksafe', x: f.x, y: f.y });
        continue;
      }
      // a ghost close by: they panic and run
      const near = S.ghosts.filter(
        g => Math.hypot(g.x - f.x, g.y - f.y) <= N.FOLK.fear && lineClear(S, g.x, g.y, f.x, f.y)
      );
      if (near.length) {
        if (f.state !== 'panic') {
          // one line for everyone who bolts at once
          if (S.panicNote !== S.t) note(S, f.name + ' panics and runs!', 'warn');
          S.panicNote = S.t;
          S.fx.push({ type: 'panic', x: f.x, y: f.y });
        }
        f.state = 'panic';
        f.panic = S.t + N.FOLK.panic;
      }
      if (f.state === 'panic') {
        if (S.t >= f.panic) f.state = 'follow';
        else if (!f.mv) {
          const away = (x, y) => Math.min(...S.ghosts.map(g => Math.hypot(g.x - x, g.y - y)), 99);
          let best = null,
            bv = away(f.x, f.y);
          for (const [dx, dy] of DIRS)
            if (freeFor(S, f.x + dx, f.y + dy) && away(f.x + dx, f.y + dy) > bv) {
              bv = away(f.x + dx, f.y + dy);
              best = [f.x + dx, f.y + dy];
            }
          if (best) folkMove(S, f, best[0], best[1], N.FOLK.run);
          continue;
        }
      }
      if (f.state !== 'follow' || f.mv) continue;
      // follow: whoever found him, or the nearest knight if he's gone
      let k = S.knights.find(k => k.id === f.lead && k.alive && !k.home);
      if (!k) {
        k = living(S)
          .filter(k => Math.hypot(k.x - f.x, k.y - f.y) <= 6 && lineClear(S, k.x, k.y, f.x, f.y))
          .sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
        if (!k) {
          f.state = 'wait';
          f.lead = null;
          continue;
        }
        f.lead = k.id;
      }
      if (Math.abs(k.x - f.x) + Math.abs(k.y - f.y) <= 1) continue;
      const n = folkRoute(S, f, k.x, k.y);
      if (!n) continue;
      if (freeFor(S, n.x, n.y)) folkMove(S, f, n.x, n.y, N.FOLK.walk);
      else {
        // a knight standing in the passage (not his own): he squeezes past, and the knight shuffles back a tile
        const o = knightAt(S, n.x, n.y);
        if (o && o !== k && !o.path.length && !o.mv && !o.turn && !o.seal && !o.kindle && !o.script) {
          o.mv = { fx: o.x, fy: o.y, p: 0, dur: N.WALK };
          o.x = f.x;
          o.y = f.y;
          o.bear = 0;
          folkMove(S, f, n.x, n.y, N.FOLK.walk);
        }
      }
    }
  }

  // the handover: Mary gives you the Reliquary and holds the last door alone while the lance gets home
  function handover(S) {
    const m = S.knights.find(k => k.role === 'preceptor' && k.alive && !k.home);
    const you = S.knights.find(k => k.id === 'you');
    if (!m || !you.alive) return;
    S.relic = 'you';
    const held = S.ways.find(w => w.closed === 'held' && w.by);
    const [px, py] = held ? held.by : S.post || [m.x, m.y];
    const face = held ? facingTo(px, py, held.x, held.y) : 0;
    m.sealAt = m.seal = m.kindle = null;
    m.script = 'hold';
    m.vigil = false;
    m.post = [px, py, face];
    const p = m.x === px && m.y === py ? [] : pathFor(S, m, px, py);
    m.path = p || [];
    m.want = face;
    if (!m.path.length) startTurn(m, face);
    note(
      S,
      '"Take the Reliquary, sergeant. I\'ll hold the door. Get them home." Mary turns to face what\'s coming.',
      'good'
    );
    S.fx.push({ type: 'handover', id: m.id, x: px, y: py });
  }
  function scriptStep(S) {
    for (const k of living(S)) {
      if (k.script !== 'hold' || k.path.length || k.mv || k.turn) continue;
      if (k.dir !== k.post[2]) startTurn(k, k.post[2]);
      else k.vigil = true;
    }
  }

  function end(S, won, text) {
    if (S.phase !== 'play') return;
    S.phase = won ? 'won' : 'lost';
    const lost = S.knights.filter(k => !k.home && k.id !== 'you').length;
    S.result = {
      won,
      text,
      time: S.t,
      lost,
      laid: S.laid || 0,
      saved: S.saved,
      folk: S.folk.length,
      still: Math.round(S.still),
      score: won
        ? Math.max(
            0,
            Math.round(1000 - lost * 180 - S.t * 1.2 + S.still * 2 + (S.laid || 0) * 10 + S.saved * 120)
          )
        : 0
    };
    note(S, text, won ? 'good' : 'bad');
    S.fx.push({ type: 'end', won });
  }

  const ENGINE = {
    N,
    LANCE,
    MISSIONS,
    DIRS,
    DIR_NAME,
    newGame,
    step,
    order,
    pauseTick,
    canPause,
    tileAt,
    walkable,
    isLit,
    posOf,
    angleOf,
    living,
    knightAt,
    ghostAt,
    inAnchor,
    hearers,
    activeFolk,
    folkAt,
    solid,
    wayAt: (S, x, y) => S.ways.find(w => w.x === x && w.y === y),
    sealOk: (S, x, y) => {
      const w = S.ways.find(w => w.x === x && w.y === y);
      return !!w && !w.closed && S.seals > 0;
    },
    chance,
    reliquaryRange: N.RELIQUARY,
    // what the Reliquary feels: the cold spots within range of the Preceptor (none if she's gone)
    coldSpots: S => {
      const m = S.knights.find(k => k.id === S.relic && k.alive && !k.home);
      if (!m) return [];
      return S.spots.filter(s => Math.hypot(s.x - m.x, s.y - m.y) <= N.RELIQUARY);
    },
    holyFireOk: (S, k, x, y) =>
      k &&
      k.role === 'censer' &&
      k.charges > 0 &&
      (walkable(S, x, y) || tileAt(S, x, y) === 'S') &&
      Math.abs(x - k.x) + Math.abs(y - k.y) <= N.CENSER.range &&
      lineClear(S, k.x, k.y, x, y)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
  else root.CatacombEngine = ENGINE;
})(typeof window !== 'undefined' ? window : this);
