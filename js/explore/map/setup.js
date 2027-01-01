// Getting a map ready to walk on: its tiles, pieces, footprints, lights and people.
'use strict';

// ═══ MAP SETUP ═════════════════════════════════════════════════════
// A map file holds ground kinds and placed pieces (format in tools/mapgen/builder.js);
// which grass or cobble drawing each tile gets is picked here, from the map's seed.
function setupMap(data) {
  MAP = data;
  COLS = data.cols;
  ROWS = data.rows;
  WORLD_W = COLS * T;
  WORLD_H = ROWS * T;
  navGrid = null;
  groundKind = data.ground.map(row => row.split(''));
  const r = P.rng(data.seed * 7 + 13);
  quarterCache.clear();
  ground = groundKind.map((row, y) =>
    row.map((c, x) => {
      switch (c) {
        case 'G':
          return r() < 0.8 ? 'grass' : 'grass2';
        case 'd':
          return 'dirtGrass';
        case 'D':
          return 'tr_dirt_11';
        case 'P':
          return r() < 0.7 ? 'flagCracked' : 'flagMoss';
        case 'W':
          return 'tr_quay_11';
        case 'O':
          return 'tr_shore_11';
        case 'K': {
          const q = r();
          return q < 0.06 ? 'planksBroken' : q < 0.09 ? 'planksHole' : y % 2 ? 'planksH' : 'planksV';
        }
        // roads use the transition set's cobble throughout, so edges and junctions match
        case 'R':
          return r() < 0.03 ? (r() < 0.5 ? 'grate1' : 'grate2') : 'tr_cobble_11'; // the odd drain
        case 'M':
          return 'tr_cobble_11';
        // burnt ground (Cindergate)
        case 'a':
          r();
          return 'grass_ash'; // (grass2 burns paler and reads as patches)
        case 'e':
          return 'dirtGrass_ash';
        case 'c':
          return 'tr_cobble_11_ash';
        case 'f':
          return r() < 0.7 ? 'flagCracked_ash' : 'flagMoss_ash';
        // inner districts: snow (the Winter Fair), flooded streets you wade through (the Sunken Harbour), the Wound's edge
        case 'S':
          return 'tr_snow_11';
        case 'F':
          return 'tr_flood_11';
        case 'X':
          return 'tr_wound_21';
        // interiors (js/explore_rooms.js): floors, and the dark beyond the walls
        case 'w':
          return 'floorWood' + (1 + Math.floor(r() * 4));
        case 'l':
          return 'floorFlag' + (1 + Math.floor(r() * 4));
        case 'y':
          return 'floorTerra' + (1 + Math.floor(r() * 4));
        case 'b':
          return r() < 0.3
            ? 'floorBroken' + (1 + Math.floor(r() * 3))
            : 'floorWood' + (1 + Math.floor(r() * 4));
        // the Undercroft (sheet 24): sewer brick, wet in places, and its water channel
        case 'u':
          return r() < 0.12 ? 'floorSewerWet' : 'floorSewer';
        case 'q':
          return 'sewerChannel';
        // the Hall of the Thane (sheet 44): granite flags, knotwork panels down the aisle
        case 'h':
          return 'amFloorQ' + ((x & 1) + 2 * (y & 1));
        case 'j': // a knotwork panel's left half, then its right
        case 'k':
          return 'amFloorKnotQ' + ((c === 'k' ? 1 : 0) + 2 * (y & 1));
        // Elfhome (sheet 28): mossy forest floor, flowered grass, the mossy flagstone path
        case 'L':
          return 'elfFloor';
        case 'J':
          return 'elfGrass';
        // the Xangar pit (sheet 51): churned mud, marsh grass in the wet
        case 'U':
          return 'xgMud';
        case 'Z':
          return 'xgMarsh';
        case 'Y':
          return 'tr_elfpath_11';
        // Anvilmoot (sheet 45): granite paving, snowy scree, the mountain path
        case 'g':
          return 'tr_granite_11';
        case 'n':
          return 'tr_snowrock_11';
        case 'm':
          return 'tr_mpath_11';
        // the Delve (sheet 57): rough rock floor, soil, standing water, cooling magma
        case 'r':
        case 's':
        case 't':
        case 'x':
          return delveTile(c, x, y);
        case 'v':
          return null;
        default:
          return 'grass';
      }
    })
  );
  // a sector's palette: every ground tile that has a recolour in its atlas uses it
  PAL = data.palette && rects['grass_' + data.palette] ? '_' + data.palette : '';
  if (PAL) ground = ground.map(row => row.map(n => (rects[n + PAL] ? n + PAL : n)));
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const set = EDGE_SET[groundKind[y][x]];
      if (!set) continue;
      const t = edgeTile(set, x, y, r);
      if (t) ground[y][x] = t;
    }
  objs = [];
  boxes = [];
  bridges = [];
  data.objects.forEach(([kind, x, y, e], i) => {
    if (!rects[kind]) {
      console.warn('explore: no piece', kind);
      return;
    }
    const o = { kind, x, y, id: i, lore: e && e.lore, scale: e && e.scale, decal: !!(e && e.decal) };
    if (e && e.lb) o.lb = e.lb;
    if (e && e.float) o.float = e.float;
    if (e && e.heart != null) o.heart = e.heart; // which of a hex's briar hearts
    if (o.lore && Folk && Folk.hidden(o, folkApi)) return; // a quest item you already took
    if (o.decal) {
      o.fb = P.BRIDGE[kind] ? P.bridgeDeck(rects, o) : [];
      bridges.push(o);
    } // a bridge, or flat ground art (a crack, glazed cobbles)
    else
      for (const b of P.footBoxes(rects, o)) {
        // small things in a room (books, crockery, a chest) are in the way but don't stop a spell (solid)
        if (data.interior && window.ExploreRooms && ExploreRooms.ITEM_SCALE[kind]) b.low = true;
        boxes.push(b);
      }
    objs.push(o);
  });
  fireflies = [];
  if (!data.fx)
    for (let i = 0; i < Math.round((COLS * ROWS) / 23); i++)
      fireflies.push({ x: r() * WORLD_W, y: r() * WORLD_H, a: r() * 6.28, s: 8 + r() * 14, p: r() * 6.28 });
  embers = [];
  const FX = FX_TYPES[data.fx];
  if (FX)
    for (let i = 0; i < Math.round(COLS * ROWS * FX.n); i++)
      embers.push({
        x: r() * WORLD_W,
        y: r() * WORLD_H,
        v: FX.v[0] + r() * FX.v[1],
        p: r(),
        w: r() * 6.28,
        s: 1 + r() * 1.6
      });
  findDoors();
  npcs = (data.npcs || []).map(n => Object.assign({}, n));
  if (data.crew && window.DelveCrew) {
    DelveCrew.reset();
    npcs.push(...DelveCrew.place(data, crewApi)); // the hold that was: its dwarves at work or abed
  }
  placeWaiting(); // companions waiting at their home stand there in person
  placeHires(); // and sellswords drink at the inns
  checkStudies(); // a lesson that finished while you were away
  applyRoomState();
  spawnEchoes();
  spawnBands();
  spawnStrollers();
  buildMinimap();
  if (el.title) {
    el.title.textContent = data.name;
    sizeMini();
  }
}
