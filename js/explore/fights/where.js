// The backdrop a fight on the battle screen has, by place.
'use strict';

// the battle backdrop (backgrounds/<name>.jpg) for a fight here: a story room's own, else the place's
// (a room fights on its town's ground), Wrenford's by the time of day; anywhere else the ruined streets
const ARENA_ROOMS = {
  undercroft: 'wren_undercroft',
  undercroft2: 'wren_orrery',
  lectures: 'wren_schools',
  library: 'library',
  remnant: 'library',
  cabinet: 'library'
};
const ARENA_MAPS = {
  xangar_pit: 'arena', // the Xangar pit (the user's painting)
  hollowmere: 'hollowmere',
  gilden: 'gilden', // the user's painting of the Long Quay at dusk
  corvanthe_road: 'road',
  elfhome: 'forest',
  anvilmoot: 'anvilmoot', // the user's painting of the Great Gate and the badger pens
  spirewatch: 'spirewatch',
  conductory: 'spirewatch',
  collegium: 'collegium',
  old_schools: 'collegium',
  cindergate: 'cindergate',
  crucible: 'cindergate',
  heights: 'heights',
  drift: 'heights',
  drowned_quarter: 'drowned',
  sunken_harbour: 'drowned',
  quarry_ward: 'quarry',
  deep_cut: 'quarry',
  frostmarket: 'frost',
  winter_fair: 'frost',
  gloamside: 'gloam',
  necropolis: 'gloam'
};
function arenaHere() {
  if (MAP.interior && ARENA_ROOMS[MAP.type]) return ARENA_ROOMS[MAP.type];
  const id = MAP.id.startsWith('room:') ? MAP.id.slice(5).split('#')[0] : MAP.id;
  if (id === 'wrenford') return darkness() > 0.5 ? 'wren_quad' : 'wren_schools';
  if (id.startsWith('wood:')) return 'forest';
  // a backdrop still standing in (js/placeholders.js) gives way once its own painting is in
  return (window.Placeholders && Placeholders.arena(id)) || ARENA_MAPS[id] || 'ruins';
}
