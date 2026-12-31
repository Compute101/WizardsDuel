#!/usr/bin/env node
// Builds the Explore maps: runs each generator in tools/mapgen/ and writes maps/<id>.json,
// which js/explore.js loads. Re-run after changing a generator or re-cutting the tilesets
// (piece sizes come from sprites/ruins/ruins*.json).
//
//   node tools/build_maps.js            # every map
//   node tools/build_maps.js hollowmere # just one
// MAPS_OUT=<folder> writes them there instead (tools/qa/checks.js compares them with maps/).
'use strict';
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..');

const rects = {};
for (const f of fs
  .readdirSync(path.join(ROOT, 'sprites/ruins'))
  .filter(f => /^(ruins\d*|sector_\w+|briar|dominion)\.json$/.test(f))
  .sort())
  Object.assign(rects, JSON.parse(fs.readFileSync(path.join(ROOT, 'sprites/ruins', f), 'utf8')));

const GENERATORS = {
  hollowmere: require('./mapgen/hollowmere'),
  corvanthe_road: require('./mapgen/corvanthe_road'),
  cindergate: require('./mapgen/cindergate'),
  heights: rects => require('./mapgen/sector')(rects, 'heights'),
  spirewatch: rects => require('./mapgen/sector')(rects, 'spirewatch'),
  collegium: rects => require('./mapgen/sector')(rects, 'collegium'),
  drowned_quarter: rects => require('./mapgen/sector')(rects, 'drowned_quarter'),
  quarry_ward: rects => require('./mapgen/sector')(rects, 'quarry_ward'),
  frostmarket: rects => require('./mapgen/sector')(rects, 'frostmarket'),
  gloamside: rects => require('./mapgen/sector')(rects, 'gloamside'),
  wrenford: require('./mapgen/wrenford'),
  elfhome: require('./mapgen/elfhome'),
  anvilmoot: require('./mapgen/anvilmoot'),
  xangar_pit: require('./mapgen/xangar_pit'),
  gilden: require('./mapgen/gilden'),
  brassmouth: require('./mapgen/brassmouth'), // the Mainland: the Brazen Dominion's port
  tusk_mire: require('./mapgen/tusk_mire'),
  tusk_scrub: require('./mapgen/tusk_scrub'),
  tusk_march: require('./mapgen/tusk_march'),
  hallow_march: require('./mapgen/hallow_march'),
  hallow_gaol: require('./mapgen/hallow_gaol'),
  spine_pass: rects => require('./mapgen/spine')(rects, 'spine_pass'),
  spine_gorge: rects => require('./mapgen/spine')(rects, 'spine_gorge'),
  // battle maps for fights with no Explore map under them (js/explore.js fightAway)
  ...Object.fromEntries(
    require('./mapgen/battle').IDS.map(id => [id, rects => require('./mapgen/battle')(rects, id)])
  ),
  // the Moriquende's hexes, a few presets a terrain (js/wood_map.js paints your year on them)
  ...Object.fromEntries(
    require('./mapgen/wood_hex').IDS.map(id => [id, rects => require('./mapgen/wood_hex')(rects, id)])
  ),
  // Sylvara's quest: the felling camp (and overrun), and Ysbail's grove
  ...Object.fromEntries(
    require('./mapgen/galewood').IDS.map(id => [id, rects => require('./mapgen/galewood')(rects, id)])
  ),
  first_delve: require('./mapgen/first_delve'), // Durin's quest: the Stoneheart's first digging
  // the wayside inns between the towns: one layout, small changes per inn
  ...Object.fromEntries(
    Object.keys(require('./mapgen/wayside').INNS).map(k => [
      'inn_' + k,
      rects => require('./mapgen/wayside')(rects, k)
    ])
  ),
  // the inner districts, between each sector's north barrier and the Wound
  ...Object.fromEntries(
    Object.entries(require('./mapgen/inner').INNER_IDS).map(([outer, id]) => [
      id,
      rects => require('./mapgen/inner')(rects, outer)
    ])
  )
};
const only = process.argv[2];
const OUT_DIR = process.env.MAPS_OUT || path.join(ROOT, 'maps');
fs.mkdirSync(OUT_DIR, { recursive: true });
for (const [id, gen] of Object.entries(GENERATORS)) {
  if (only && only !== id) continue;
  const map = gen(rects).toJSON();
  const out = path.join(OUT_DIR, id + '.json');
  // one object per line keeps diffs readable
  const txt = JSON.stringify(Object.assign({}, map, { objects: '@@OBJ@@', ground: '@@GROUND@@' }), null, 1)
    .replace('"@@GROUND@@"', '[\n' + map.ground.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n ]')
    .replace('"@@OBJ@@"', '[\n' + map.objects.map(o => '  ' + JSON.stringify(o)).join(',\n') + '\n ]');
  fs.writeFileSync(out, txt + '\n');
  console.log(
    id.padEnd(16),
    map.cols + 'x' + map.rows,
    String(map.objects.length).padStart(4),
    'pieces ->',
    path.relative(ROOT, out)
  );
}
