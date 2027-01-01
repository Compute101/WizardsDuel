// The walkable Delve (docs/companion-quests-design.md, job 3): a kept hold (MineEngine.canon, saved as
// quests.mine.canon) turned into one Explore map per layer, built at runtime by js/explore/'s
// runtimeMap('delve', …) as `delve:<z>`. Every Delve tile is 2 × 2 Explore tiles (TILE), so a layer is
// 72 × 52. Raw rock is void, walled off, with its ore along its faces; dug floor is rough rock, a room's floor
// granite flags, soil bare earth, standing water a pool. Worked walls, pillars, wells, drains, rubble,
// lava, built furniture, the stair between layers (exits to the layer above or below), the gate out to the
// world (layer 0), the Wall of Remembrance with the names of the dead, and the Mountain's Heart (Heartstone).
// Loads in Node too (needs tools/mapgen/builder.js) for tests.
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const m = node
    ? factory(require('../tools/mapgen/builder.js'), require('./delve_dressing.js'))
    : factory(root.MapBuilder, root.DelveDressing);
  if (node) module.exports = m;
  else root.DelveMap = m;
})(this, function (MB, Dressing) {
  'use strict';
  const { MapBuilder, T } = MB;
  const TILE = 2; // Explore tiles a side per Delve tile
  const DT = TILE * T; // a Delve tile in world px

  // what each piece of the Delve's furniture is drawn as: [piece, width in px, lore]
  const FURN = {
    bed: ['bed', 84],
    cot: ['cot', 68],
    table: ['roundTable', 92],
    bench: ['masonBench', 96],
    sawbench: ['workbench', 104],
    still: ['alembic', 100],
    hearth: ['hearthPot', 118],
    anvil: ['anvil', 88],
    keg: ['amAleBarrels', 74],
    rack: ['weaponRack', 100],
    runeanvil: ['anvilBlock', 88],
    plaque: ['spWarnStone', 70]
  };
  const BIG_TABLE = { dining: 1, greathall: 1, tavern: 1 };
  const ROOM_LORE = {
    stockpile: "Crates and sacks in rows, every one chalked with what's in it and who carried it down.",
    bedroom: 'A dwarf’s own room. The bed is made, mostly.',
    workshop: 'Stone dust in drifts. The mason’s chisels hang in order of size.',
    dorm: 'Bunks in a row, and the smell of boots.',
    dining: 'Long tables scarred by knives and tankards.',
    farm: 'Deepcaps in rows on dark soil, pale as candles.',
    grove: 'Timbercaps taller than a dwarf, their gills dripping.',
    carpentry: 'Planks stacked to dry and capwood shavings underfoot.',
    brewery: 'The still ticks as it cools. It smells of barley and something stronger.',
    kitchen: 'The hearth is never quite out.',
    forge: 'The anvil rings when you touch it.',
    tavern: 'Kegs on the wall and a bar worn smooth by elbows.',
    taproom: 'A plain tap and a plainer bench. It does the job.',
    infirmary: 'Clean cots and a shelf of bandages.',
    barracks: 'Weapon racks, and a floor worn by drill.',
    runehall: 'Runes glow faintly on the walls, half finished.',
    memorial: '',
    greathall: 'The hold’s pride: a hall long enough to feast the whole crew at once.'
  };
  const ROOM_NAME = {
    stockpile: 'The Stockpile',
    bedroom: 'A Bedroom',
    workshop: "The Mason's Workshop",
    dorm: 'The Dormitory',
    dining: 'The Dining Hall',
    farm: 'A Mushroom Farm',
    grove: 'A Timbercap Grove',
    carpentry: "The Carpenter's Shop",
    brewery: 'The Brewery',
    kitchen: 'The Kitchen',
    forge: 'The Forge',
    tavern: 'The Tavern',
    taproom: 'The Taproom',
    infirmary: 'The Infirmary',
    barracks: 'The Barracks',
    runehall: "The Runesmith's Hall",
    memorial: 'The Wall of Remembrance',
    greathall: 'The Great Hall'
  };
  const HEART_LORE = {
    sleep: ['The Mountain’s Heart', 'Something vast sleeps in the stone here. You can feel it breathe.'],
    seal: [
      'The Sealed Heart',
      'A ring of worked stone with no door. Behind it, the Mountain’s Heart sleeps on, shut in for good.'
    ],
    bind: [
      'The Bound Heart',
      'The Heart sits in its engraved ring, bound by silver runes. It hums when a dwarf walks past.'
    ],
    slay: [
      'Where the Heart Was',
      'Shards of heartsilver in the floor, and a silence the stone never had before.'
    ]
  };
  // the Delve's own art (docs/art-prompts.md, "The walkable Delve"; registered in js/placeholders.js as
  // piece_dv_*): each is used as soon as it's cut into the atlases, else the stand-in named beside it
  const STONES = ['Granite', 'Basalt', 'Quartz', 'Hot', 'Living']; // by layer: the rock face pieces dvFace<Stone>1 to 5
  const ART = {
    wall: 'dvWall',
    engraved: 'dvWallEngraved',
    pillar: 'dvPillar',
    down: 'dvStairDown',
    up: 'dvStairUp',
    door: 'dvDoor',
    wooddoor: 'dvDoorWood',
    doorside: 'dvDoorSide', // folded back against its north wall, in a doorway walked through east–west
    wooddoorside: 'dvDoorWoodSide',
    bed: 'dvBed',
    bunk: 'dvBunk',
    table: 'dvTable',
    longtable: 'dvLongTable',
    bench: 'dvMasonBench',
    sawbench: 'dvSawbench',
    still: 'dvStill',
    hearth: 'dvHearth',
    anvil: 'dvAnvil',
    keg: 'dvKegs',
    cot: 'dvCot',
    rack: 'dvRack',
    runeanvil: 'dvRuneAnvil',
    plaque: 'dvPlaque',
    timbercap: 'dvTimbercap',
    deepcap: 'dvDeepcaps'
  };
  // how wide the Delve's own pieces are drawn, world px (a wizard stands 62, a dwarf about 45)
  const WIDTH = {
    pillar: 56,
    bed: 74,
    bunk: 122,
    table: 84,
    longtable: 120,
    bench: 82,
    sawbench: 90,
    still: 88,
    hearth: 104,
    anvil: 116,
    keg: 84,
    cot: 62,
    rack: 76,
    runeanvil: 62,
    plaque: 76,
    timbercap: 60,
    deepcap: 54
  };
  const DRESS_W = 94; // a craft room's prop a whole Delve tile wide (js/delve_dressing.js), beside WIDTH's benches
  // what's in the rock, by the engine's ids: [its vein, laid over the rock face; name; what you make of it]
  const ORES = {
    cu: ['Copper', 'A Copper Vein', 'Orange, with a green crust where the damp gets at it.'],
    sn: [
      'Tin',
      'A Tin Vein',
      'Silvery and dull. Half of every bronze pick in the hold came out of rock like this.'
    ],
    c: ['Coal', 'A Coal Seam', 'Black and shiny. It comes off on your hands, and then on everything else.'],
    fe: ['Iron', 'An Iron Vein', 'Rust-red, and heavy even to look at.'],
    li: ['Limestone', 'Limestone', 'Chalky, pale, and full of very small shells.'],
    ag: ['Silver', 'A Silver Vein', 'Bright threads in dark rock.'],
    gm: ['Gems', 'Gemstones', 'Green, red and violet, still in the wall. Somebody’s saving them.'],
    ga: [
      'Galestone',
      'Galestone',
      'Blue, with a swirl in it that you’d swear was somewhere else a moment ago.'
    ],
    au: [
      'Gold',
      'A Gold Vein',
      'It doesn’t rust, it doesn’t tarnish, and it’s a poor thing to make a pick from.'
    ],
    hs: ['Heartsilver', 'Heartsilver', 'It shines by itself, a slow violet, like something asleep.']
  };
  // what's piled in a stockpile, and how wide it's drawn
  const GOODS = [
    ['dvItemBlock', 46],
    ['dvItemStone', 46],
    ['dvItemCopper', 44],
    ['dvItemTin', 44],
    ['dvItemIron', 44],
    ['dvItemCoal', 44],
    ['dvItemPlank', 46],
    ['dvItemBarley', 36],
    ['dvItemFood', 32],
    ['dvItemAle', 40],
    ['crate1', 46],
    ['barrel', 36]
  ];
  // bare rock takes a little of its layer's stone
  const WASH = ['', 'rgba(24,30,48,.34)', 'rgba(70,62,96,.3)', 'rgba(70,14,6,.36)', 'rgba(16,40,36,.42)'];
  const ROCKS = ['boulder1', 'boulder2', 'boulder4', 'boulder5', 'rockSpire1', 'rockSpire2', 'rockSpire3'];

  // the floor that's part of the hold on layer z: joined to the gate (the Topstone) or to a stair, as a Set of
  // x + y * W. A hollow that was never broken into stays rock, and a layer nobody reached has none
  function openOf(canon, z) {
    const W = canon.W,
      LH = canon.LH,
      top = z * canon.STRIDE;
    const raw = (x, y) => (x < 0 || y < 0 || x >= W || y >= LH ? null : canon.tiles[(top + y) * W + x]);
    const open = new Set(),
      q = [];
    const seed = c => {
      const x = c % W,
        y = Math.floor(c / W) - top;
      if (y >= 0 && y < LH && raw(x, y) && raw(x, y).k === 'f' && !open.has(x + y * W)) {
        open.add(x + y * W);
        q.push([x, y]);
      }
    };
    if (z === 0) (canon.gate || []).forEach(seed);
    (canon.links || []).forEach(l => l.forEach(seed));
    while (q.length) {
      const [x, y] = q.pop();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const t = raw(x + dx, y + dy);
        if (t && t.k === 'f' && !open.has(x + dx + (y + dy) * W)) {
          open.add(x + dx + (y + dy) * W);
          q.push([x + dx, y + dy]);
        }
      }
    }
    return open;
  }
  // where the crew are: by day at their trade's rooms (TRADE_ROOMS) on one layer, the miners at the faces of
  // the deepest layers, at night in their beds (a dwarf with no bed sleeps by their work). One layer each, by
  // day and by night (crewLayers)
  const TRADE_ROOMS = {
    mason: ['workshop'],
    farmer: ['farm', 'grove'],
    brewer: ['brewery'],
    smith: ['forge'],
    keeper: ['tavern', 'taproom'],
    soldier: ['barracks'],
    bonesetter: ['infirmary'],
    runesmith: ['runehall'],
    engraver: ['greathall', 'dining', 'memorial', 'tavern', 'bedroom'],
    carpenter: ['carpentry', 'grove']
  };
  const layerOfIdx = (canon, c) => Math.floor(c / canon.W / canon.STRIDE);
  function crewLayers(canon) {
    const reached = [];
    for (let z = 0; z < canon.layers.length; z++) if (openOf(canon, z).size) reached.push(z);
    const roomLayers = {};
    for (const rm of canon.rooms || []) {
      const z = Math.floor(rm.y0 / canon.STRIDE);
      if (reached.includes(z)) (roomLayers[rm.type] = roomLayers[rm.type] || new Set()).add(z);
    }
    let miners = 0;
    return (canon.crew || []).map(d => {
      const bed = d.bed >= 0 ? layerOfIdx(canon, d.bed) : -1;
      let day;
      if (d.trade === 'miner') day = reached[reached.length - 1 - (miners++ % reached.length)];
      else {
        const zs = [];
        for (const t of TRADE_ROOMS[d.trade] || []) for (const z of roomLayers[t] || []) zs.push(z);
        day = zs.includes(bed) ? bed : zs.length ? Math.min(...zs) : bed >= 0 ? bed : 0;
      }
      return { day, night: reached.includes(bed) ? bed : day };
    });
  }

  function build(canon, z, rects) {
    if (!canon || z < 0 || z >= canon.layers.length) return null;
    const W = canon.W,
      LH = canon.LH,
      top = z * canon.STRIDE;
    const tile = (x, y) =>
      x < 0 || y < 0 || x >= W || y >= LH
        ? null
        : Object.assign({ _i: x + y * W }, canon.tiles[(top + y) * W + x]);
    const open = openOf(canon, z);
    if (!open.size) return null;
    const floor = t => t && t.k === 'f' && open.has(t._i);
    const m = new MapBuilder(rects, {
      id: 'delve:' + z,
      name: canon.layers[z],
      cols: W * TILE,
      rows: LH * TILE,
      seed: (canon.seed || 1) * 7 + z
    });
    const r = m.r,
      has = k => !!rects[k],
      art = (id, standIn) => (has(ART[id]) ? ART[id] : standIn); // the real piece once it's cut
    const faceArt = [1, 2, 3, 4, 5]
      .map(i => 'dvFace' + STONES[Math.min(z, STONES.length - 1)] + i)
      .filter(has);
    m.noStroll = true;
    m.fx = 'dust';
    m.haze = z >= 3 ? '40,18,10,0.2' : '30,22,14,0.18';
    m.dark = 0.75;
    m.arena = 'mine';
    m.music = z >= 2 ? 'audio/delve/deep.mp3' : 'audio/delve/work.mp3';
    m.lore = {
      rock: ['Raw Rock', 'Unworked stone. Things move through it as you move through water.'],
      wall: ['A Worked Wall', 'Dressed stone, set true. The Mason’s Eye would approve.'],
      engraved: ['An Engraved Wall', 'Knotwork and the hold’s story, cut into the stone by an engraver.'],
      pillar: ['A Pillar', 'It holds up the roof. Nobody here leans on it.'],
      well: ['A Well', 'Cold water from deep in the rock.'],
      drain: ['A Drain', 'It gurgles. The floods go down it now.'],
      rubble: ['Rubble', 'A cave-in. Nobody has cleared it yet.'],
      lava: ['Cooling Magma', 'It glows through a black crust, and the air above it shimmers.'],
      soil: ['Bare Earth', 'A pocket of soil, with roots in it from somewhere a long way up.'],
      obsidian: ['Obsidian', 'Magma that stopped. Black glass, with a little violet left in it.'],
      prop: ['A Prop', 'Timbercap, and a wedge. It’s only meant to last till somebody cuts a pillar.'],
      door: ['A Door', 'It stands open. The Mason’s Eye likes a room with a door on every way in.']
    };
    for (const o in ORES) m.lore['ore:' + o] = ORES[o].slice(1);
    const cx = x => (x + 0.5) * DT,
      cy = y => (y + 0.5) * DT;
    const fit = (k, w, x, y, opts) => {
      if (!has(k)) return null;
      return m.place(k, x, y, Object.assign({ scale: w / rects[k][2] }, opts || {}));
    };

    const nextToFloor = (x, y) =>
      floor(tile(x - 1, y)) || floor(tile(x + 1, y)) || floor(tile(x, y - 1)) || floor(tile(x, y + 1));
    // a pillar with the hold's floor beside it: only its own foot is in the way, not its whole tile
    const pillar = (t, x, y) => t && t.p && has(ART.pillar) && nextToFloor(x, y);

    // ── ground, and the rock walled off ──
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < W; x++) {
        const t = tile(x, y);
        let g = 'v';
        if (floor(t)) {
          g = t.r ? 'h' : 'r';
          if (t.o === 'soil') g = 's';
          if (t.wa) g = 't';
        } else if (pillar(t, x, y))
          g = t.r ? 'h' : 'r'; // a pillar stands on the floor round it
        else if (t && t.lv) g = 'x';
        m.fill(x * TILE, y * TILE, x * TILE + TILE - 1, y * TILE + TILE - 1, g);
      }
    for (let y = 0; y < LH; y++) {
      let x0 = -1;
      for (let x = 0; x <= W; x++) {
        const solid = x < W && !floor(tile(x, y)) && !pillar(tile(x, y), x, y);
        if (solid && x0 < 0) x0 = x;
        if (!solid && x0 >= 0) {
          m.blocks.push({ x: x0 * DT, y: y * DT, w: (x - x0) * DT, h: DT });
          x0 = -1;
        }
      }
    }

    // ── rock faces, worked walls, pillars, rubble ──
    const atCorner = (x, y) =>
      floor(tile(x - 1, y - 1)) ||
      floor(tile(x + 1, y - 1)) ||
      floor(tile(x - 1, y + 1)) ||
      floor(tile(x + 1, y + 1));
    const ownFace = (x, y) => {
      // the layer's own rock face, a whole Delve tile wide so the faces join up; never the same twice running
      const left = faceAt[x - 1 + y * W],
        up = faceAt[x + (y - 1) * W];
      const L = faceArt.filter(k => k !== left && k !== up),
        k = (L.length ? L : faceArt)[Math.floor(r() * (L.length || faceArt.length))];
      faceAt[x + y * W] = k;
      fit(k, DT, cx(x), (y + 1) * DT, { lore: 'rock' });
    };
    const faceAt = {};
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < W; x++) {
        const t = tile(x, y);
        if (floor(t)) continue;
        if (!nextToFloor(x, y)) {
          // round a corner, so the rock has no black notches
          if (faceArt.length && atCorner(x, y) && !t.w) ownFace(x, y);
          else if (faceArt.length && atCorner(x, y) && has(ART.wall))
            fit(t.en && has(ART.engraved) ? ART.engraved : ART.wall, DT, cx(x), (y + 1) * DT, {
              lore: 'wall'
            });
          continue;
        }
        if (t.p)
          fit(art('pillar', 'pillar1'), has(ART.pillar) ? WIDTH.pillar : 40, cx(x), (y + 1) * DT - 30, {
            lore: 'pillar'
          });
        else if (t.w) {
          const k = t.en
            ? art('engraved', has('amWallNiche') ? 'amWallNiche' : 'wallStone')
            : art('wall', 'wallStone');
          fit(k, DT, cx(x), (y + 1) * DT, { lore: t.en ? 'engraved' : 'wall' });
        } else if (t.rb) fit('rubble3', 110, cx(x), cy(y) + 30, { lore: 'rubble' });
        else if (t.lv) m.glows.push({ x: cx(x), y: cy(y), r: 170, c: '255,120,40' });
        else if (t.o === 'soil' || t.o === 'ob')
          fit((t.o === 'soil' ? 'dvSoil' : 'dvObsidian') + (r() < 0.5 ? 1 : 2), DT, cx(x), (y + 1) * DT, {
            lore: t.o === 'soil' ? 'soil' : 'obsidian'
          });
        else if (ORES[t.o]) {
          ownFace(x, y);
          fit('dvOre' + ORES[t.o][0], 92, cx(x), (y + 1) * DT + 0.5, { lore: 'ore:' + t.o }); // (just in front of its face)
          if (t.o === 'hs') m.glows.push({ x: cx(x), y: cy(y), r: 150, c: '190,150,255' });
        } else if (faceArt.length) {
          ownFace(x, y);
        } else if (r() < 0.75) {
          const k = ROCKS[Math.floor(r() * ROCKS.length)];
          fit(k, 90 + r() * 40, cx(x) + (r() - 0.5) * 40, cy(y) + 20 + r() * 30, { lore: 'rock' });
        }
      }

    // ── rooms: their lore, and what's built in them ──
    const rooms = {};
    for (const rm of canon.rooms || []) if (Math.floor(rm.y0 / canon.STRIDE) === z) rooms[rm.id] = rm;
    for (const id in rooms) {
      const rm = rooms[id];
      let text = ROOM_LORE[rm.type] || '';
      if (rm.type === 'memorial') {
        const dead = canon.dead || [];
        text = dead.length
          ? 'Their names are cut into the stone: ' +
            dead.map(d => d.name + (d.day ? ', day ' + d.day : '')).join('; ') +
            '. The candles are kept lit.'
          : 'The stone is smooth and waiting. Nobody has had to be remembered here yet.';
      }
      m.lore['rm' + id] = [
        (ROOM_NAME[rm.type] || 'A Room') + (rm.stars ? ' ' + '★'.repeat(rm.stars) : ''),
        text
      ];
    }
    // the craft rooms' props, the same ones as on the Delve's own screen
    const dressing = new Map();
    for (const id in rooms) {
      const ts = [];
      for (let y = 0; y < LH; y++)
        for (let x = 0; x < W; x++) {
          const t = tile(x, y);
          if (floor(t) && t.r === rooms[id].id) ts.push([x, y]);
        }
      if (ts.length) Dressing.room(rooms[id].type, rooms[id].id, ts, tile, dressing);
    }
    const lit = {},
      busy = new Set(); // tiles with something in the way: no one arrives on them
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < W; x++) {
        const t = tile(x, y);
        if (!floor(t)) continue;
        const rm = t.r && rooms[t.r];
        const lore = rm ? 'rm' + rm.id : undefined;
        if ((t.fu && t.fb) || t.wl || (rm && (rm.type === 'grove' || rm.type === 'stockpile')))
          busy.add(x + ',' + y);
        if (t.fu && t.fb && FURN[t.fu]) {
          let [k, w] = FURN[t.fu];
          if (has(ART[t.fu])) [k, w] = [ART[t.fu], WIDTH[t.fu]];
          if (t.fu === 'table' && rm && BIG_TABLE[rm.type])
            [k, w] = has(ART.longtable)
              ? [ART.longtable, WIDTH.longtable]
              : has('amFeastTable')
                ? ['amFeastTable', 118]
                : [k, w];
          if (t.fu === 'bed' && rm && rm.type === 'dorm')
            [k, w] = has(ART.bunk) ? [ART.bunk, WIDTH.bunk] : has('bedrolls') ? ['bedrolls', 96] : [k, w];
          fit(k, w, cx(x), cy(y) + DT * 0.3, { lore });
          if (t.fu === 'hearth' || t.fu === 'anvil' || t.fu === 'runeanvil')
            m.glows.push({ x: cx(x), y: cy(y), r: 160, c: '255,150,60' });
          if (t.fu === 'plaque' && !has(ART.plaque) && has('candles'))
            fit('candles', 50, cx(x) + 40, cy(y) + DT * 0.4, { lore });
          continue;
        }
        if (t.wl) {
          fit('dvWell', 92, cx(x), cy(y) + 40, { lore: 'well' });
          continue;
        }
        if (t.dn) {
          fit('dvDrain', 84, cx(x), cy(y) + 42, { lore: 'drain', decal: 1 });
          continue;
        }
        if (t.pr) {
          fit(t.prw ? 'dvPropOld' : 'dvProp', 104, cx(x), cy(y) + 50, { lore: 'prop' });
          continue;
        }
        if (t.sr) continue;
        if (t.dr) {
          // a door stands open in its doorway: an arch to walk through going north or south, the leaf folded
          // back against the north wall going east or west (no stand-in: plain floor without the art)
          const wall = (dx, dy) => !floor(tile(x + dx, y + dy)) || tile(x + dx, y + dy).dr;
          const across = !(wall(-1, 0) && wall(1, 0)) && wall(0, -1);
          const side = across && !floor(tile(x, y - 1));
          if (across && !side) continue; // the lower half of a wide side doorway: the one door is enough
          const k = ART[(t.wd ? 'wooddoor' : 'door') + (side ? 'side' : '')];
          if (side) fit(k, 66, cx(x), y * DT + 12, { lore: 'door' });
          else fit(k, DT, cx(x), (y + 1) * DT - 8, { lore: 'door' });
          continue;
        }
        if (rm && (rm.type === 'farm' || rm.type === 'grove') && (t.crop || t.g || rm.type === 'grove')) {
          const grove = rm.type === 'grove',
            crop = t.crop || (grove ? 'timber' : 'cap');
          if (t.g !== 2 && t.crop) {
            const k = { barley: 'dvBarleyYoung', timber: 'dvTimbercapYoung' }[crop] || 'dvDeepcapsYoung';
            fit(k, DT, cx(x), (y + 1) * DT, { lore, decal: 1 });
          } else if (crop === 'barley') fit('dvBarley', DT, cx(x), (y + 1) * DT, { lore, decal: 1 });
          else if (grove && (x + y) % 2)
            continue; // a way through the grove
          else
            for (let i = 0; i < 2; i++)
              fit(
                grove ? ART.timbercap : ART.deepcap,
                WIDTH[grove ? 'timbercap' : 'deepcap'],
                cx(x) + (r() - 0.5) * 70,
                cy(y) + (r() - 0.2) * 50,
                { lore, decal: grove ? undefined : 1 }
              );
          continue;
        }
        if (rm && rm.type === 'stockpile' && r() < 0.5) {
          const [k, w] = GOODS[Math.floor(r() * GOODS.length)];
          fit(k, w + r() * 6, cx(x) + (r() - 0.5) * 50, cy(y) + (r() - 0.2) * 40, { lore });
          continue;
        }
        // a lantern in every room and here and there along the tunnels
        const key = rm ? 'r' + rm.id : 'c' + Math.floor(x / 6) + ',' + Math.floor(y / 6);
        const [type, list, n] = (dressing.get(x + ',' + y) || '').split(':');
        if (!n && !lit[key] && (rm || r() < 0.5) && nextToRock(x, y)) {
          lit[key] = 1;
          fit('amLanternPost', 34, cx(x) + (r() - 0.5) * 40, cy(y) + 20, { lore });
          continue;
        }
        if (!n) continue; // (chips and sawdust are only on the Delve's own screen)
        const [k, w] = Dressing.DRESS[type][list][n];
        fit(k, w * DRESS_W, cx(x), list === 'back' ? y * DT + 66 : cy(y) + DT * 0.3, { lore });
        busy.add(x + ',' + y);
        if (k === 'slagHeap3' || k === 'crucibleHoist')
          m.glows.push({ x: cx(x), y: cy(y), r: 90, c: '255,130,50' });
      }
    function nextToRock(x, y) {
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ])
        if (!floor(tile(x + dx, y + dy))) return true;
      return false;
    }

    // ── the stair between layers: an exit up or down from each end of a link ──
    m.spawns = {};
    (canon.links || []).forEach(([a, b], i) => {
      for (const [c, other, dir] of [
        [a, b, 'down'],
        [b, a, 'up']
      ]) {
        if (Math.floor(c / W / canon.STRIDE) !== z) continue;
        const x = c % W,
          y = Math.floor(c / W) - top,
          oz = Math.floor(other / W / canon.STRIDE);
        fit(art(dir, 'amStair'), DT * 2.2, cx(x), (y + 1.5) * DT, { decal: 1 });
        m.exits.push({
          x: x * DT + 24,
          y: y * DT + 24,
          w: DT - 48,
          h: DT - 48,
          label: (dir === 'down' ? 'Down to ' : 'Up to ') + canon.layers[oz],
          to: { map: 'delve:' + oz, spawn: 'st' + i + (dir === 'down' ? 'b' : 'a') }
        });
        // arrive beside the stair: the nearest floor tile off its 3 × 3 well
        let sp = [cx(x), cy(y) + DT * 0.6];
        find: for (let d = 1; d <= 6; d++)
          for (let dy = -d; dy <= d; dy++)
            for (let dx = -d; dx <= d; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
              const n = tile(x + dx, y + dy);
              if (floor(n) && !n.sr && !busy.has(x + dx + ',' + (y + dy))) {
                sp = [cx(x + dx), cy(y + dy)];
                break find;
              }
            }
        m.spawns['st' + i + (dir === 'down' ? 'a' : 'b')] = sp;
      }
    });

    // ── the gate out (the Topstone) ──
    if (z === 0 && canon.gate && canon.gate.length) {
      const g = canon.gate.map(c => [c % W, Math.floor(c / W) - top]);
      const xs = g.map(p => p[0]),
        ys = g.map(p => p[1]);
      const x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      const west = x0 === 0,
        east = x1 === W - 1,
        north = y0 === 0;
      const label = 'The gate (out onto the mountain)';
      if (west || east) {
        const ex = west ? 0 : W * DT - 48;
        m.exits.push({ x: ex, y: y0 * DT, w: 48, h: (y1 - y0 + 1) * DT, label, to: 'world' });
        m.spawns.gate = [west ? (x0 + 1.2) * DT : (x1 - 0.2) * DT, ((y0 + y1 + 1) / 2) * DT];
      } else {
        const ey = north ? 0 : LH * DT - 48;
        m.exits.push({ x: x0 * DT, y: ey, w: (x1 - x0 + 1) * DT, h: 48, label, to: 'world' });
        m.spawns.gate = [((x0 + x1 + 1) / 2) * DT, north ? (y0 + 1.2) * DT : (y1 - 0.2) * DT];
      }
      m.lore.gate = ['The Gate', 'Daylight, and the wind off the Anvilfells.'];
    }

    // ── the Mountain's Heart ──
    const h = canon.heart;
    if (h && Math.floor(h.c / W / canon.STRIDE) === z) {
      const x = h.c % W,
        y = Math.floor(h.c / W) - top;
      m.lore.heart = HEART_LORE[h.state] || HEART_LORE.sleep;
      if (h.state !== 'slay') {
        fit('crystalEarth', 120, cx(x), cy(y) + 50, { lore: 'heart' });
        m.glows.push({ x: cx(x), y: cy(y), r: 240, c: h.state === 'bind' ? '200,220,255' : '255,180,90' });
      } else fit('rubble1', 90, cx(x), cy(y) + 30, { lore: 'heart' });
    }

    // somewhere to stand if nothing else gave one: the first floor tile
    if (!Object.keys(m.spawns).length)
      for (let y = 0; y < LH && !m.spawns.start; y++)
        for (let x = 0; x < W; x++)
          if (floor(tile(x, y)) && !tile(x, y).fu) {
            m.spawns.start = [cx(x), cy(y)];
            break;
          }
    if (!m.spawns.start) m.spawns.start = m.spawns.gate || Object.values(m.spawns)[0];
    // ── the crew on this layer (js/delve_crew.js walks them): their work spots and beds, in world px ──
    const spotsOf = types => {
      const out = [];
      for (let y = 0; y < LH; y++)
        for (let x = 0; x < W; x++) {
          const t = tile(x, y),
            rm = floor(t) && t.r && rooms[t.r];
          if (!rm || !types.includes(rm.type)) continue;
          if (!busy.has(x + ',' + y)) out.push([cx(x), cy(y) + 20]);
          else if (t.fu && t.fb)
            for (const [dx, dy] of [
              [0, 1],
              [1, 0],
              [-1, 0]
            ]) {
              const n = tile(x + dx, y + dy);
              if (floor(n) && !n.sr && !busy.has(x + dx + ',' + (y + dy))) {
                out.push([cx(x + dx) - dx * 30, cy(y + dy) - dy * 30 + 20]); // at the bench, by the bed
                break;
              }
            }
        }
      return out;
    };
    const faces = [];
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < W; x++) {
        const t = tile(x, y);
        if (floor(t) && !t.r && !t.sr && nextToRock(x, y)) faces.push([cx(x), cy(y) + 20]);
      }
    const thin = (L, n) => (L.length <= n ? L : L.filter((_, i) => i % Math.ceil(L.length / n) === 0));
    const meals = spotsOf(['dining', 'greathall', 'tavern', 'taproom']);
    const where = crewLayers(canon);
    const crew = [];
    (canon.crew || []).forEach((d, i) => {
      const L = where[i];
      if (L.day !== z && L.night !== z) return;
      let work = [];
      if (L.day === z) {
        work = d.trade === 'miner' ? faces : spotsOf(TRADE_ROOMS[d.trade] || []);
        if (!work.length) work = faces.length ? faces : spotsOf(['stockpile', 'dining', 'greathall']);
        // pick a few, by the name, so each dwarf keeps to their own corner
        let h = 0;
        for (const ch of d.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        const k = Math.min(work.length, 4),
          pick = [];
        for (let j = 0; j < k; j++) pick.push(work[(h + j * 7) % work.length]);
        work = pick;
      }
      let bed = null,
        bedKind = null;
      if (L.night === z) {
        if (d.bed >= 0 && layerOfIdx(canon, d.bed) === z) {
          const bx = d.bed % W,
            by = Math.floor(d.bed / W) - top;
          const brm = rooms[(tile(bx, by) || {}).r];
          bedKind = brm && brm.type === 'dorm' ? ART.bunk : ART.bed;
          if (!has(bedKind)) bedKind = null; // (which bed, so the sleeper lies along it)
          bed = [cx(bx), cy(by) + DT * 0.3 + 40]; // (in front of the bed, so they draw over it: js/explore/ lifts them onto it)
        } else bed = work[0] || faces[0] || null; // no bed: curled up by their work
      }
      crew.push({
        name: d.name,
        sex: d.sex,
        trade: d.trade,
        grudges: (d.grudges || []).map(g => g.why),
        day: L.day,
        night: L.night,
        work,
        bed,
        bedKind,
        hasBed: d.bed >= 0
      });
    });
    const exitsAt = m.exits.map(e => [
      e.x + e.w / 2,
      e.y + e.h / 2,
      e.to && e.to.map ? +e.to.map.slice(6) : -1
    ]);
    const fl = [];
    for (let y = 0; y < LH; y++) {
      let row = '';
      for (let x = 0; x < W; x++) row += floor(tile(x, y)) ? '1' : '0';
      fl.push(row);
    }
    const out = m.toJSON();
    out.delve = { z, layers: canon.layers.length, floor: fl, exits: exitsAt, meals: thin(meals, 8) };
    out.crew = crew;
    if (WASH[z]) out.wash = WASH[z];
    return out;
  }

  return { build, TILE, crewLayers, openOf, ART, STONES };
});
