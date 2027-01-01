// Companions: who they are, where they live, joining you and waiting for you.
'use strict';

// Companions (docs/companions-design.md, steps 1 and 3): named story characters who never die. Struck down in a
// fight, they're `wounded`: once whatever the fight led to has played out they leave you for home and recover
// there for days or weeks, by how bad it is (INJURIES; a `study` with `heal`, so it's kept and shown like a lesson). One who isn't in your party waits at one of their homes (`at`), standing there in person: talk to them
// to bring them along or swap them for someone in your party. Everyone else who joins you (gleaners, the lent
// badger) is a hireling and can die, as before.
const HOMES = {
  wrenford: { name: 'the Wren’s Nest in Wrenford', room: 'wrenInn', map: 'wrenford' }, // the inn's taproom
  elfhome: { name: 'Elfhome', map: 'elfhome', spot: ['centre', -4, 1] }, // under the Heart Tree
  anvilmoot: { name: 'Anvilmoot', map: 'anvilmoot', spot: ['gate', 3, 3] }, // Gate Square (Stonedeep has no map yet)
  camp: { name: 'the Dominion camp on the Tusk March', map: 'tusk_mire', spot: ['camp', 2, 0] }, // the Front Lines (step 5)
  gilden: { name: 'Vellacourt House in Gilden', map: 'gilden', tile: [28, 13] }, // Thessaly's chained gate on the Hill
  pit: { name: 'the Red Wallow', map: 'xangar_pit', spot: ['sand', 2, -2] }, // the Xangar pit (the Red Tusk)
  chepstead: { name: 'the Wheatsheaf at Chepstead', room: 'wayInn', map: 'inn_chepstead' }, // Kazt
  quay: { name: 'the Long Quay in Gilden', map: 'gilden', spot: ['quay', -4, 0] } // Ponn's bollard
};
// their own home first: where they go when sent home from anywhere else
const COMPANIONS = {
  sylvara: { homes: ['elfhome', 'wrenford'] },
  durin: { homes: ['anvilmoot', 'wrenford'] },
  partner: { homes: ['wrenford'] },
  thessaly: { homes: ['gilden', 'wrenford'] }, // joins at her gate once a great house trusts you (js/explore_gilden.js)
  // the Xangar pit's champion (js/explore_pit.js): beat his warband on the respect ladder, then ask him; a fighter
  // (`base` xg_champion) who grows by wins like the Mainland's companions
  red_tusk: { homes: ['pit'] },
  // Albra's named fighters (js/explore_fighters.js, docs/companion-fighters-design.md)
  kazt: { homes: ['chepstead', 'wrenford'] },
  ponn: { homes: ['quay', 'wrenford'] },
  iestyn: { homes: ['elfhome', 'wrenford'] },
  my_badger: { homes: ['anvilmoot'] }
};
const Fighters = window.ExploreFighters || null;
// the Front Lines' companions (step 5, js/front_lines.js): Mainland folk who stay on the Mainland, so the camp
// is their only home
if (window.FrontLines && FrontLines.COMPANIONS)
  FrontLines.COMPANIONS.forEach(k => (COMPANIONS[k] = { homes: ['camp'] }));
const COMPANION_UP = 0.25; // struck down: the HP they limp home with
const isCompanion = a => !!(a && COMPANIONS[a.key]);
// ── What a companion knows (docs/companion-growth-design.md, step 1) ──
// Albra's companions start with two elements (all three categories, inner and middle rings) and one ability,
// and learn the rest. `magic` on their party entry (saved) is what they know; the first time it's needed it's
// their starting kit, so a companion who joined before this is trimmed to it too (the user's call). Wil / Nell
// start from what they knew at the Year's finale: their own element and one elective. Mainland companions
// aren't trimmed yet.
const COMP_KITS = {
  sylvara: { elems: ['earth', 'air'], sigs: ['heal'] },
  durin: { elems: ['earth', 'fire'], sigs: ['bedrock'] },
  // Thessaly is no great mage (the user's: her guards make up for it): she starts with Siren's Veil alone and
  // never learns the outer ring (`maxRings`); her path (PATHS) is Timberhide, Siren's Song (id `control`),
  // Enthral, Cleanse, the Dark element, Spellbind
  thessaly: { elems: ['arcane', 'water'], sigs: ['veil'], maxRings: 2 },
  partner: { fromYear: true, sigs: ['spellfist'] } // Spellfist (compSpells, js/explore_year.js); Stand By Me to learn
};
const ALL_CATS = ['damage', 'protect', 'dispel'];
function compMagic(al) {
  const kit = COMP_KITS[al.key];
  if (!kit) return null;
  if (!al.magic) {
    let elems = kit.elems,
      rings = 2;
    if (kit.fromYear) {
      const k = Year && Year.allyKnown(al, folkApi);
      elems = k ? k.elems.slice(0, 2) : [];
      rings = k ? Math.min(2, k.rings || 1) : 1;
    }
    al.magic = {
      elems: elems.slice(),
      rings,
      sigs: kit.sigs.slice(),
      skin: false,
      cleanse: false,
      lessons: 0
    };
  }
  // Siren's Veil was called Glamour (id 'glamour') in older saves
  const gi = al.magic.sigs ? al.magic.sigs.indexOf('glamour') : -1;
  if (gi >= 0) al.magic.sigs[gi] = 'veil';
  // before any lesson she knows only her kit (Thessaly joined with Control and the Veil before her path)
  if (!al.magic.lessons && !kit.fromYear) al.magic.sigs = al.magic.sigs.filter(id => kit.sigs.includes(id));
  if (kit.maxRings) al.magic.rings = Math.min(al.magic.rings, kit.maxRings);
  // a kit's own abilities, for saves from before one existed (Wil / Nell's Spellfist)
  kit.sigs.forEach(id => {
    if (!al.magic.sigs.includes(id)) al.magic.sigs.push(id);
  });
  return al.magic;
}
// the `known` a companion's seat fights with (js/duel gates the wheel and the AI by it); Seal Ward comes
// free with any Protection element, as it's part of how wards work
function allyKnownFor(al) {
  if (!al.wizard) return undefined;
  const m = compMagic(al);
  if (!m) return Year ? Year.allyKnown(al, folkApi) : undefined;
  return {
    glyphs: Array.from({ length: 12 }, (_, i) => i),
    elems: m.elems.slice(),
    cats: ALL_CATS.slice(),
    rings: m.rings,
    skin: !!m.skin,
    cleanse: !!m.cleanse,
    sigs: m.sigs.slice()
  };
}
const homesOf = a => (COMPANIONS[a.key] || { homes: ['wrenford'] }).homes;
// the homes where you're standing (Gilden has two: Vellacourt House and the quay)
function homesHere() {
  if (!MAP) return [];
  return Object.keys(HOMES).filter(h => {
    const H = HOMES[h];
    return H.room
      ? MAP.interior && MAP.type === H.room && (MAP.id || '').startsWith('room:' + H.map + '#')
      : MAP.id === H.map;
  });
}
// where a companion leaving your party goes: here if this is one of their homes, else their own home
function homeFor(a) {
  return homesHere().find(h => homesOf(a).includes(h)) || homesOf(a)[0];
}
const waitAt = a => a.at || homesOf(a)[0]; // saves from before step 3 have no `at`
const homeName = a => HOMES[waitAt(a)].name;
// who can fight: one struck down who hasn't left for home yet sits it out, and so does Ponn while her wage is
// owing
const fitAllies = () => allies.filter(a => !a.wounded && !(Fighters && Fighters.unpaid(a)));
const atHome = a => homesHere().includes(waitAt(a));
// a waiting companion falls in beside you again
function bringAlong(al) {
  waiting = waiting.filter(x => x !== al);
  delete al.at;
  allies.push(al);
  toast(dlg('bringAlong.picks-up-their-pack-and', { companion: al.name }));
  placeWaiting();
}
// the companions waiting where you stand, in person (npcs with `comp`)
function placeWaiting() {
  if (!MAP || !npcs) return;
  const here = waiting.filter(atHome);
  npcs = npcs.filter(n => !n.comp || here.some(a => a.key === n.comp));
  const taken = new Set();
  npcs.filter(present).forEach(n => taken.add(Math.floor(n.x / T) + ',' + Math.floor(n.y / T)));
  here.forEach((a, i) => {
    if (npcs.some(n => n.comp === a.key)) return;
    let tx, ty;
    const H = HOMES[waitAt(a)],
      sp = H.spot && MAP.spawns && MAP.spawns[H.spot[0]];
    if (H.tile) {
      tx = H.tile[0] + i; // a fixed tile (Thessaly's gate)
      ty = H.tile[1];
    } else if (sp) {
      tx = Math.floor(sp[0] / T) + H.spot[1] + i;
      ty = Math.floor(sp[1] / T) + H.spot[2];
    } else {
      tx = Math.floor(COLS / 2) + i * 2 - 1; // a room: about the middle of the floor
      ty = Math.floor(ROWS / 2);
    }
    const f = freeTile(tx, ty, taken);
    npcs.push({ role: 'comp_' + a.key, comp: a.key, x: (f.tx + 0.5) * T, y: (f.ty + 0.7) * T });
  });
}
const waitingOf = n => waiting.find(a => a.key === n.comp);
// join the party, or, a companion when the party's full, wait at their home
function joinParty(a) {
  if (allies.some(x => x.key === a.key)) return;
  waiting = waiting.filter(x => x.key !== a.key);
  const al = Object.assign({ level: 0, hp: null }, a);
  const wait = isCompanion(al) && al.wait; // joins you, but not today
  delete al.wait;
  if (isCompanion(al) && (wait || allies.length >= MAX_ALLIES)) {
    al.at = homeFor(al);
    waiting.push(al);
    toast(dlg('joinParty.will-wait-for-you-at', { companion: al.name, homes: HOMES[al.at].name }));
    placeWaiting();
  } else allies.push(al);
}
// ── your party on the map (step 2): your allies walk behind you on your trail, stop when you stop, come
// indoors with you (one just struck down limps further back), and a tap on one talks to them (js/explore_party.js).
// Hidden in scenes (a field battle draws them itself, a lecture seats you), on battle maps and while you sit.
const Party = window.ExploreParty || null;
// how Thessaly's guards' back wages were settled at her quest's end (js/explore_thessaly.js): 'you', 'her',
// 'ride' or nothing yet; their grumbles follow it
const guardWages = () => {
  const g = folkApi.quest('gilden');
  return (g && g.thess && g.thess.wages) || null;
};
let deeds = []; // the big things you've done, newest last (saved), for your companions to speak of
// Lead or Trust (field battles): which companions you lead yourself, remembered between fights (saved)
let leading = {};
function noteDeed(id) {
  deeds = deeds.filter(d => d !== id);
  deeds.push(id);
  if (deeds.length > 12) deeds.shift();
  approve(id);
  partyXp(COMP_XP.deed);
}
