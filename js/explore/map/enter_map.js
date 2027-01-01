// Going from map to map: fetching a map, maps built while you play (the Delve, the wood), and walking in.
'use strict';

const MAP_NAMES = {
  wrenford: 'Wrenford',
  hollowmere: 'Hollowmere',
  corvanthe_road: 'the Corvanthe Road',
  cindergate: 'Cindergate',
  heights: 'the Heights',
  spirewatch: 'Spirewatch',
  collegium: 'the Collegium',
  drowned_quarter: 'the Drowned Quarter',
  quarry_ward: 'the Quarry Ward',
  frostmarket: 'Frostmarket',
  gloamside: 'Gloamside'
};
const RING_ELS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // the spell wheel's order, as the sectors lie
function locationOfMap(id) {
  if (world && id && id.startsWith('delve:')) return world.locations.find(l => l.mine); // the hold that was is Stonedeep's
  if (id && id.startsWith('wood:')) id = 'elfhome'; // a hex of the Moriquende
  return world && world.locations.find(l => l.map === id);
}
// ── maps built at runtime from the save, by id prefix ('delve:2'): build(id, rects) gives a map object like
// a maps/*.json file (tools/mapgen/builder.js loads in the browser for it). Built once and kept in mapCache;
// forgetMaps(prefix) drops them when what they're built from changes.
const RUNTIME_MAPS = {};
function runtimeMap(prefix, build) {
  RUNTIME_MAPS[prefix] = build;
}
function runtimeOf(id) {
  const i = id.indexOf(':');
  return i > 0 ? RUNTIME_MAPS[id.slice(0, i)] || null : null;
}
function forgetMaps(prefix) {
  for (const k in mapCache) if (k.startsWith(prefix + ':')) delete mapCache[k];
}
// the walkable Delve: a layer of the hold that was (quests.mine.canon), 'delve:0' (the Topstone) … 'delve:4' (the Heartstone) (js/delve_map.js)
// and 'delve:old', the First Delve below it (js/explore_durin.js)
runtimeMap('delve', (id, rects) => {
  const c = (quests.mine || {}).canon,
    Q = window.DurinQuest;
  if (Q && Q.special(id.slice(6))) return c && Q.buildMap(folkApi, getMap);
  return c && window.DelveMap ? window.DelveMap.build(c, +id.slice(6), rects) : null;
});
// the walkable Moriquende: a hex of the wood you kept (quests.forest.canon), 'wood:<q>,<r>', painted on its
// terrain's preset (js/wood_map.js); who's there and its map: js/explore_wood.js
const Wood = window.ExploreWood || null;
const Briar_ = window.ExploreBriar || null; // Ysbail's thorns, coming through it (js/explore_briar.js)
runtimeMap('wood', async (id, rects) => {
  const c = (quests.forest || {}).canon,
    k = id.slice(5),
    Q = window.SylvaraQuest; // her quest's two maps west of the wood, and its way to them
  if (Q && Q.special(k)) return c && Q.buildMap(folkApi, k, getMap);
  const opts = Q && Q.hexOpts(folkApi, k),
    p = c && window.WoodMap && window.WoodMap.presetOf(c, k);
  return p
    ? window.WoodMap.build(c, k, await getMap(p.id), rects, Briar_ && Briar_.onHex(folkApi, k), opts) // … and how far the Briar has come into it
    : null;
});
const inWood = () => !!(Wood && MAP && Wood.isWood(MAP.id));
async function getMap(id) {
  const rt = runtimeOf(id);
  if (rt) {
    if (!mapCache[id]) {
      const m = await rt(id, rects);
      if (!m) throw new Error('map ' + id);
      mapCache[id] = m;
    }
    return mapCache[id];
  }
  if (id.startsWith('room:')) {
    const spec = roomSpec && roomSpec.id === id ? roomSpec : null;
    if (!spec) throw new Error('no room ' + id);
    return window.ExploreRooms.build(spec, rects);
  }
  if (!mapCache[id])
    mapCache[id] = await LoadBar.json('maps/' + id + '.json', NC, MAP_EST).catch(() => {
      throw new Error('map ' + id);
    });
  return kidMap(mapCache[id]);
}
function fade(on) {
  el.fade.classList.toggle('on', on);
  return new Promise(res => setTimeout(res, on ? FADE_MS : 0));
}
const INNER_MAPS = [
  'crucible',
  'drift',
  'conductory',
  'old_schools',
  'sunken_harbour',
  'deep_cut',
  'winter_fair',
  'necropolis'
];
// go to a map; at = a spawn name or [x, y]
async function enterMap(id, at, instant) {
  closeChart();
  if (Wood) Wood.closeMap();
  if (busy) return;
  if (isKid() && kidBarredMap(id) && !instant) {
    toast("🚫 That way's too scary for now. Let's explore somewhere else!");
    return;
  }
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  // a map that isn't cached (or is slow) gets a loading painting over the fade; rooms are built at once
  let slow = null;
  const room = id.startsWith('room:');
  try {
    if (!instant) await fade(true);
    if (!room && el.loading.hidden) {
      if (!mapCache[id]) showLoading(id);
      else
        slow = setTimeout(() => {
          showLoading(id, null, [1, sheetsEst(mapCache[id])]);
          LoadBar.next();
        }, LOADING_SLOW_MS);
    } else if (instant) LoadBar.next(); // opening Explore: its plan's map stage
    // a town's house: its people painted, before the room is laid out round them
    if (window.TownHouses) await TownHouses.prep(folkApi, id);
    if (window.ExploreTravellers) await ExploreTravellers.prep(folkApi, id); // whoever's here from the Mainland
    const data = await getMap(id);
    if (id === 'elfhome' && Wood) Wood.gates(data, folkApi); // its ways into the wood, by the year you kept
    if ((!room || instant) && !el.loading.hidden) LoadBar.next(sheetsEst(data));
    if (!room && !el.loading.hidden && data.name) el.lName.textContent = data.name;
    if (data.interior && roomSpec && roomSpec.outside) await getMap(roomSpec.outside.map).catch(() => {}); // a room plays its town's theme
    await Promise.all([loadPalette(data.palette), atlasesFor(data)]); // this map's sheets, before anything draws from them
    if (window.ExplorePit) await ExplorePit.prep(folkApi, id); // the pit-smith's own art, once it's in
    if (id === 'elfhome' && window.ExploreElfhome) await window.ExploreElfhome.prep(folkApi); // paint Elfhome's people
    if (id === 'gilden' && window.ExploreGilden) await window.ExploreGilden.prep(folkApi); // and Gilden's
    if (id === 'anvilmoot' && window.ExploreBadgers) await window.ExploreBadgers.prep(folkApi); // the King Badgers' days
    if (window.ExploreRoad && ExploreRoad.innOf(id)) await window.ExploreRoad.prep(folkApi); // a wayside inn's
    if (Wood && Wood.isWood(id)) await Wood.prep(folkApi, data.npcs); // the wood's elves
    if (window.SylvaraQuest && (id === 'elfhome' || (Wood && Wood.isWood(id))))
      await SylvaraQuest.prep(folkApi);
    if (window.DurinQuest && /^delve:|^room:anvilmoot#hall$/.test(id)) await DurinQuest.prep(folkApi);
    if (Folk && Folk.prep) await Folk.prep(data.npcs); // townsfolk still standing in: is their art in yet?
    if (data.stroll && data.stroll.folk) await prepStrollFolk(data.stroll.folk); // its own crowd (Anvilmoot's dwarves)
    setupMap(data);
    prefetchAround(data);
    {
      const im = new Image();
      im.src = 'backgrounds/' + arenaHere() + '.jpg';
    } // this place's battle backdrop, so a fight opens on it
    resize();
    const p = Array.isArray(at) ? at : data.spawns[at] || data.spawns.start || Object.values(data.spawns)[0];
    wiz.x = p[0];
    wiz.y = p[1];
    wiz.face = 1;
    unstick(); // never set down inside a wall (a stall's crates by the Undercroft's trapdoor)
    // a saved spot indoors that the door can't reach (a pocket behind furniture, a lecture bench
    // from an older save) would trap you: start at the door instead
    if (Array.isArray(at) && MAP.interior) {
      const d = data.spawns.door || data.spawns.start;
      if (d && !navPath(d[0], d[1], wiz.x, wiz.y)) {
        wiz.x = d[0];
        wiz.y = d[1];
        unstick();
      }
    }
    exitArmed = false; // arriving in an exit doesn't send you straight back
    const loc = locationOfMap(id);
    if (loc) found.add(loc.id);
    const btl = id.startsWith('bt_'); // a battle map (fightAway) is nowhere: not visited, no story hooks
    if (!/^(room|wood):/.test(id) && !btl) visited.add(id); // (hexes walked: quests.forest.walked)
    if (!isKid() && !btl) {
      if (Year) Year.onMap(folkApi);
      if (window.ExploreElfhome) window.ExploreElfhome.onMap(folkApi);
      if (window.ExploreGilden) window.ExploreGilden.onMap(folkApi);
      if (window.ExploreColleges) window.ExploreColleges.onMap(folkApi); // the lecturers' quests in Corvanthe
      if (window.ClemencyQuest) window.ClemencyQuest.onMap(folkApi); // The Slow Way (Wil / Nell's)
      if (Wood) Wood.onMap(folkApi); // the walkable Moriquende
      if (Briar_) Briar_.onMap(folkApi);
      if (window.SylvaraQuest) window.SylvaraQuest.onMap(folkApi); // Galewood and Briar
      if (window.DurinQuest) window.DurinQuest.onMap(folkApi); // The Ledger of Grudges
      if (Fighters) Fighters.onMap(folkApi); // Ponn on the quay, Iestyn by the Heart Tree
    }
    if (window.TownHouses && !btl) TownHouses.onMap(folkApi); // who's in, who's asleep, and what's been missed
    if (window.ExploreTravellers && !btl) ExploreTravellers.onMap(folkApi);
    if (window.ExploreBadgers) window.ExploreBadgers.onMap(folkApi); // Anvilmoot's badgers in their stalls (little explorers see them too)
    save();
    syncMusic();
  } catch (err) {
    console.error(err);
    toast('That way is blocked.');
  } finally {
    clearTimeout(slow);
    if (!instant) await hideLoading();
    busy = false;
    fade(false);
  }
}
// if you're standing somewhere you can't move from (a footprint, water), step to the nearest open spot
function unstick() {
  if (!blocked(wiz.x, wiz.y)) return;
  for (let r = 8; r <= 6 * T; r += 8) {
    const n = Math.max(8, Math.round(r / 4));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        x = wiz.x + Math.cos(a) * r,
        y = wiz.y + Math.sin(a) * r;
      if (!blocked(x, y)) {
        wiz.x = x;
        wiz.y = y;
        return;
      }
    }
  }
}
function takeExit(x) {
  if (Year && !MAP.interior && !isKid()) {
    const no = Year.blockExit(folkApi, x);
    if (no) {
      if (typeof no === 'string') toast(no); // true: the story said so itself (a dialog)
      return;
    }
  }
  if (x.to && x.to.stairs) {
    climb(x.to.stairs);
    return;
  }
  if (x.to === 'shut') {
    toast(Wood.shutWhy(folkApi)); // Elfhome's ways into the wood, before the year's kept
    return;
  }
  if (x.to === 'out') {
    const o = roomSpec.outside;
    enterMap(o.map, [o.x, o.y + 30]);
    return;
  }
  if (x.to === 'world') {
    // out of the walkable Delve's gate: you stand at Stonedeep on the world map, as if you'd come by road
    if (MAP && MAP.id.startsWith('delve:')) {
      const sd = world.locations.find(l => l.mine);
      if (sd) roadAt = sd.id;
      save();
    }
    openWorld('travel');
  } else enterMap(x.to.map, x.to.spawn);
}
