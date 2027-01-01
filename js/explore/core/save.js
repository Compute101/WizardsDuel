// Save slots: each profile keeps a save for each wizard it has made. Writing one, reading one, and bringing
// old ones up to date.
'use strict';

// Save slots: each player profile (js/profiles.js, Guest included) keeps one save per wizard it has made,
// wd-explore-save:<profile id>:<slot>, holding where you are, what you carry, what you've found and done.
// New Game makes a slot; Load Game lists them. The older single save per profile (wd-explore-save:<id>)
// and the device-wide one before that (wd-explore-state) become slots the first time the list is read.
const LEGACY_SAVE = 'wd-explore-state';
const saveKeyFor = id => 'wd-explore-save:' + id;
const slotPrefix = id => 'wd-explore-save:' + id + ':';
const newSlotKey = id => slotPrefix(id) + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function slotsOf(id) {
  try {
    for (const old of [saveKeyFor(id), LEGACY_SAVE]) {
      const v = localStorage.getItem(old);
      if (v) {
        localStorage.setItem(newSlotKey(id), v);
        localStorage.removeItem(old);
      }
    }
  } catch (e) {}
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(slotPrefix(id))) continue;
      try {
        const v = JSON.parse(localStorage.getItem(k));
        if (v && v.map) out.push({ key: k, s: v });
      } catch (e) {}
    }
  } catch (e) {}
  return out.sort((a, b) => (b.s.t || 0) - (a.s.t || 0));
}
function profileNow() {
  try {
    const p = typeof Profiles !== 'undefined' && Profiles.active();
    return p ? { id: p.id, name: p.name } : { id: 'guest', name: 'Guest' };
  } catch (e) {
    return { id: 'guest', name: 'Guest' };
  }
}
function save() {
  if (!MAP || !saveKey || !hero) return; // nothing is kept until the wizard has been made
  if (!MAP.interior && MAP.name && !away) lastPlace = MAP.name; // a room is listed under the town it's in
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        v: 2,
        t: Date.now(),
        place: lastPlace,
        // away on a battle map (fightAway), keep where you really are
        map: away && away.prev ? away.prev.map : MAP.id,
        // seated in a scene (a lecture), keep where you stood before sitting, not the bench
        x: Math.round(away && away.prev ? away.prev.x : wiz.seated && wiz.standAt ? wiz.standAt.x : wiz.x),
        y: Math.round(away && away.prev ? away.prev.y : wiz.seated && wiz.standAt ? wiz.standAt.y : wiz.y),
        found: [...found],
        inked: inked ? [...inked] : undefined,
        visited: [...visited],
        spill,
        cleared,
        clock: Math.round(clock),
        days,
        stock,
        awake: Math.round(awake),
        road: roadAt,
        trip: trip || undefined,
        horse,
        lightMode,
        vit,
        dressed,
        mending,
        primed,
        elixirFx,
        poisoned,
        purse,
        money: 1, // purse counts pennies (older saves counted 'gold', each now a shilling)
        pack,
        belt,
        allies,
        waiting,
        deeds,
        leading,
        regard,
        talked,
        overheard,
        gifted,
        rescues,
        rooms,
        booksRead,
        quests,
        bands: bandState,
        hero,
        magic,
        book,
        toppers,
        roomSpec: (away && away.prev ? away.prev.interior : MAP.interior) ? roomSpec : null,
        wiz: wizKeys[wizIdx]
      })
    );
  } catch (e) {}
}
function loadSave(key) {
  try {
    return key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
  } catch (e) {
    return null;
  }
}
// A save's money in pennies. Saves from before the three coins (js/money.js) counted 'gold'; each of those
// is a shilling now, so a hard-won purse keeps its worth against the new prices.
const savedPurse = s => (s.money ? s.purse || 0 : Money.fromOldGold(s.gold));
// the rest of an old save's money: the crews' purses, a road event waiting to play, the room you stood in
function oldGoldToPennies(s) {
  for (const id in s.bands || {}) {
    const b = s.bands[id];
    if (b && b.purse == null) b.purse = Money.fromOldGold(b.gold);
  }
  [s.trip && s.trip.ev, s.trip && s.trip.pend, s.roomSpec && s.roomSpec.ev].forEach(ev => {
    if (ev && ev.gold != null && ev.purse == null) ev.purse = Money.fromOldGold(ev.gold);
  });
}
// everything a save holds, from a save (or a fresh start with none)
function applySave(s) {
  s = s || {};
  found = new Set(s.found || []);
  inked = s.inked ? new Set(s.inked) : s.t ? null : new Set();
  inkStart = new Map();
  visited = new Set(s.visited || []);
  spill = s.spill || {};
  cleared = s.cleared || {};
  clock = s.clock != null ? s.clock : 9 * 60;
  days = s.days || 0;
  stock = s.stock || {};
  lightMode = s.lightMode || 'auto';
  vit = s.vit || {};
  dressed = s.dressed || {};
  mending = s.mending || {};
  primed = Array.isArray(s.primed) ? s.primed : [];
  elixirFx = s.elixirFx || {};
  poisoned = s.poisoned || {};
  awake = s.awake != null ? s.awake : clock >= 7 * 60 ? clock - 7 * 60 : clock + 17 * 60;
  drainAcc = 0;
  roadAt = s.road || null;
  trip = s.trip || null; // a journey that was on the road (picked up by resumeTrip once the map is up)
  roadPos = null;
  worldBusy = false;
  if (el && el.root) el.root.classList.remove('on-road');
  horse = s.horse || null; // older saves: up since 07:00
  purse = savedPurse(s);
  if (!s.money) oldGoldToPennies(s);
  allies = s.allies || [];
  // wizards' HP was cut for the main game (MAIN_WIZ_HP): an older save's wounds can't be above the new most
  allies.forEach(al => {
    if (al.wizard && al.hp != null) al.hp = Math.min(al.hp, allyMax(al));
  });
  loadPack(s);
  // a save from when Blade Venom was put on you: it goes on a companion's blade or arrows now, so the bottle
  // comes back to the backpack
  if (primed.includes('venom')) {
    primed = primed.filter(k => k !== 'venom');
    addItem('bladeVenom', 1);
  }
  waiting = s.waiting || [];
  // before recovering at home existed, someone sent home Wounded was mended by your next sleep
  waiting.forEach(a => {
    if (a.wounded && !a.study) delete a.wounded;
  });
  deeds = s.deeds || [];
  leading = s.leading || {};
  regard = s.regard || {};
  talked = s.talked || {};
  overheard = s.overheard || [];
  gifted = s.gifted || {};
  banter = null;
  banterT = BANTER.first;
  party = [];
  trail = [];
  rescues = s.rescues || [];
  rooms = s.rooms || {};
  booksRead = s.booksRead || [];
  quests = s.quests || {};
  hero = s.hero || null;
  magic = hero ? s.magic || fullMagic(hero.elem) : freshMagic();
  roomSpec = s.roomSpec || null;
  bandState = s.bands || {};
  lastPlace = s.place || '';
  toppers = s.toppers || [];
  book = s.book || null;
  if (s.map && !/^(room|wood):/.test(s.map)) visited.add(s.map);
  for (const id of found) {
    const l = world && world.locations.find(x => x.id === id);
    if (l && l.map) visited.add(l.map);
  } // older saves knew only world-map places
}
