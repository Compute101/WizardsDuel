// Doors: which buildings open, and what is behind them.
'use strict';

// ═══ DOORS AND ROOMS ═══════════════════════════════════════════════
// Every house front, tavern, chapel and the like can be entered (js/explore_rooms.js builds the room
// from its seed). Some are always the same place (FIXED_DOORS).
const DOOR_BASES = [
  'house1',
  'house2',
  'house3',
  'house4',
  'house5',
  'house6',
  'tavern',
  'chapel',
  'hall',
  'temple',
  'townhouse',
  'forge',
  'tiltedHouse',
  'sunkHouse',
  'mausoleum',
  'tower',
  'tomb',
  'tombGrand',
  'spireTower',
  'foundry',
  'palace',
  'warehouse',
  'gdHouse1',
  'gdHouse2',
  'gdHouse3',
  'gdHouse4',
  'gdHouse5',
  'countingHouse',
  'exchange',
  'customsHouse',
  'guildhall'
];
const FIXED_LABEL = {
  safehouse: "Enter the Gleaners' Rest",
  inn: 'Enter the Drowned Crow',
  library: 'Enter the Collegium Library',
  wrenInn: "Enter the Wren's Nest",
  remnant: 'Enter the Remnant Library',
  lab: 'Enter the Warded Laboratory',
  lectures: 'Enter the Examination Schools',
  tutorRooms: "Up Staircase III (Dr Penhallow's rooms)",
  wenna: "Knock at Wenna's Bakehouse",
  lamplighter: "Knock at the Lamplighter's House",
  pennywater: "Mrs Ottery's Lodgings",
  thaneHall: 'Enter the Great Gate'
};
// Corvanthe: its sectors, its inner districts and their rooms (a room's map has `city`)
const inCorvanthe = () =>
  !!MAP &&
  (CITY_MAPS.includes(MAP.id) ||
    !!MAP.city ||
    CITY_MAPS.includes(
      String(MAP.id)
        .replace(/^room:/, '')
        .split(/[#/]/)[0]
    ));
const CITY_MAPS = [
  'cindergate',
  'heights',
  'spirewatch',
  'collegium',
  'drowned_quarter',
  'quarry_ward',
  'frostmarket',
  'gloamside'
];
const wayInnName = () => {
  const I = window.ExploreRoad && ExploreRoad.INNS[MAP.wayside];
  return I ? I.inn : 'the Inn';
};
function findDoors() {
  doors = [];
  if (MAP.interior) return;
  const bases = MAP.safe ? DOOR_BASES.concat('watchTower') : DOOR_BASES; // a safe town's towers have doors too
  const fronts = objs.filter(
    o => !o.decal && bases.includes(P.doorBase(o.kind)) && !(kidCity() && KID_SWAP[P.doorBase(o.kind)])
  );
  const fixed = {};
  const nearestTo = (x, y, test) =>
    fronts.filter(test).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  const tav = fronts.find(o => o.lore === 'tavern');
  if (MAP.id === 'hollowmere' && tav) fixed[tav.id] = 'inn';
  if (MAP.id === 'cindergate' && tav) fixed[tav.id] = 'safehouse';
  if (MAP.wayside && tav) fixed[tav.id] = 'wayInn'; // a wayside inn's taproom (js/explore_road.js)
  if (MAP.id === 'cindergate') {
    const w = nearestTo(28 * T, 38 * T, o => /^house/.test(o.kind) && o !== tav);
    if (w) fixed[w.id] = 'wenna';
  }
  if (MAP.id === 'collegium') {
    const h = fronts.find(o => P.doorBase(o.kind) === 'hall');
    if (h) fixed[h.id] = 'library';
  }
  if (MAP.id === 'wrenford')
    for (const o of fronts) {
      const f = { inn: 'wrenInn', library: 'remnant', lab: 'lab' }[o.lore];
      if (f) fixed[o.id] = f;
    }
  if (MAP.id === 'drowned_quarter') {
    // Mrs Ottery's lodgings on Pennywater Row, by the old harbour: the house nearest the lower jetty
    // (The Slow Way, js/explore_clemency.js)
    const j = objs.filter(o => /^jetty/.test(o.kind)).sort((a, b) => b.y - a.y)[0],
      h = j && nearestTo(j.x, j.y, o => /^house/.test(o.kind));
    if (h) fixed[h.id] = 'pennywater';
  }
  if (MAP.id === 'gloamside') {
    const sp = MAP.spawns.west || [0, 0],
      l = nearestTo(sp[0], sp[1], o => /^house/.test(o.kind));
    if (l) fixed[l.id] = 'lamplighter';
  }
  const els = {};
  for (const e of MAP.echoes || []) els[e.el] = (els[e.el] || 0) + 1;
  const el = Object.keys(els).sort((a, b) => els[b] - els[a])[0] || 'fire';
  if (MAP.id === 'wrenford')
    for (const o of fronts) {
      if (o.lore === 'schools') fixed[o.id] = 'lectures';
    }
  objs = objs.filter(o => !o.yearDoor);
  bridges = bridges.filter(o => !o.yearDoor);
  if (Year)
    for (const d of isKid()
      ? []
      : Year.doors(folkApi).concat(window.ExploreColleges ? ExploreColleges.doors(folkApi) : [])) {
      const mark = {
        kind: 'trapdoor',
        x: d.x,
        y: d.y - 6,
        id: 'yd:' + d.id,
        decal: true,
        fb: [],
        scale: d.scale || 0.45, // big enough to spot from across a square
        yearDoor: true
      };
      if (rects.trapdoor && !d.noMark) {
        loadAtlas(rects.trapdoor[4]); // its sheet isn't one the map itself uses, so it was never drawn
        objs.push(mark);
        bridges.push(mark);
      }
      doors.push({
        x: d.x,
        y: d.y,
        label: d.label,
        spec: {
          id: 'room:' + MAP.id + '#' + d.id,
          base: 'crypt',
          outside: { map: MAP.id, x: d.x, y: d.y - 8 },
          el: d.el || 'dark',
          depth: 0,
          city: false,
          ruined: false,
          fixed: d.type,
          ev: d.ev || null,
          label: d.name,
          wizards: [],
          safe: true
        }
      });
    }
  // a town's hand-made houses, each with its own people (js/town_houses.js)
  const homes = window.TownHouses ? TownHouses.doors(folkApi, objs) : [];
  doors.push(...homes);
  // Anvilmoot's Great Gate, open once the hold calls you Welcome (js/explore_badgers.js): the Thane's hall
  const gate = MAP.id === 'anvilmoot' && objs.find(o => o.kind === 'amGreatGate');
  if (gate && window.ExploreBadgers && ExploreBadgers.hallOpen(folkApi))
    doors.push({
      x: gate.x,
      y: gate.y + 14,
      obj: gate,
      label: FIXED_LABEL.thaneHall,
      spec: {
        id: 'room:anvilmoot#hall',
        base: 'hall',
        outside: { map: MAP.id, x: gate.x, y: gate.y + 46 },
        el: 'earth',
        depth: 0,
        city: false,
        ruined: false,
        fixed: 'thaneHall',
        wizards: [],
        safe: true
      }
    });
  for (const o of fronts) {
    if (homes.some(d => d.obj === o)) continue;
    const shut = window.TownHouses && TownHouses.knock(MAP.id, o);
    if (shut) {
      doors.push({ x: o.x, y: o.y + 14, obj: o, label: shut.label, shut: shut.text });
      continue;
    }
    // Gilden's Salt Purse is a tavern inside whatever house it's drawn as
    const base = o.lore === 'saltpurse' ? 'tavern' : P.doorBase(o.kind),
      f = fixed[o.id];
    // how near the Wound: by height on the map, within the map's own range (an inner district's is 0.55–1)
    const dr = MAP.depth || [0, 1],
      depth = dr[0] + (dr[1] - dr[0]) * Math.max(0, Math.min(1, (1 - o.y / WORLD_H) * 1.15 - 0.12));
    const ruined =
      /_(burnt|char)$/.test(o.kind) || ['house5', 'house6', 'tiltedHouse', 'sunkHouse'].includes(base);
    const spec = {
      id: 'room:' + MAP.id + '#' + o.id,
      base,
      outside: { map: MAP.id, x: o.x, y: o.y + 6 },
      el,
      depth,
      city: CITY_MAPS.includes(MAP.id) || !!MAP.city,
      ruined,
      fixed: f || null,
      wizards: wizKeys.filter(k => k !== 'hero'),
      safe: !!MAP.safe
    };
    if (kidCity()) {
      spec.ruined = false;
      if (!f) spec.ev = kidRoomEv(spec.id, el);
    }
    const innName = f === 'wayInn' ? wayInnName() : null;
    if (innName) spec.label = innName;
    const label = innName
      ? 'Enter ' + innName
      : f
        ? FIXED_LABEL[f]
        : o.lore === 'saltpurse'
          ? 'Enter the Salt Purse'
          : 'Enter';
    doors.push({ x: o.x, y: o.y + 14, spec, obj: o, label });
  }
}
// a room's stair (js/explore_rooms.js: the Remnant Library's up to the Geological Cabinet): the floor
// above is a room of its own, built from a spec that keeps the one below, so the way down and a load find it
function climb(dir) {
  if (busy || !roomSpec) return;
  const was = roomSpec;
  if (dir === 'up')
    roomSpec = Object.assign({}, roomSpec, {
      id: roomSpec.id + '/up',
      fixed: 'cabinet',
      label: null,
      below: roomSpec
    });
  else if (roomSpec.below) roomSpec = roomSpec.below;
  else return;
  const want = roomSpec;
  // if the floor couldn't be built, stay on this one: a save must never pair this room with the other's spec
  enterMap(want.id, dir === 'up' ? 'door' : 'stairs').then(() => {
    if (roomSpec === want && (!MAP || MAP.id !== want.id)) roomSpec = was;
  });
}
function enterDoor(dr) {
  if (dr.shut) return showDialog('A Shut Door', dr.shut); // it only answers (js/town_houses.js, knock)
  roomSpec = Object.assign({}, dr.spec, {
    wizards: Object.keys(chars).filter(k => k.startsWith('rogue_'))
  }); // a rival crew in a room is led by a bandit mage
  enterMap(roomSpec.id, 'door').then(() => {
    grace = 1.5;
  });
}
function roomState() {
  return rooms[MAP.id] || (rooms[MAP.id] = {});
}
function removeObj(o) {
  objs = objs.filter(x => x !== o);
  boxes = boxes.filter(b => !o.lb || !o.lb.includes(b));
}
// a room's state: what you already took, who you already met
function applyRoomState() {
  if (!MAP.interior) return;
  const st = roomState();
  if (st.done) {
    objs.filter(o => o.lore === 'ev').forEach(removeObj);
    npcs.forEach(n => {
      if (n.role === 'party' || n.role === 'wounded') n.gone = true;
    });
  }
  if (st.taken) objs.filter(o => o.lore === 'ev').forEach(removeObj);
}
