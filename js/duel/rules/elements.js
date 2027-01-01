// The numbers of the duel: mana, the eight elements, the three categories and their rings, wards and
// riders.

// Protection beats Damage, Dispel beats Protection, Damage beats Dispel.
// Rounds resolve in stages — every Protection pick, then every Dispel, then every Damage —
// so a ward raised this round already stops this round's damage. See docs/rps-duel-design.md.
const ELEM_START_MANA = 6;
const ELEM_INCOME = 4; // mana every seat gains at the end of each round
// Wards have no round timer, as in tabletop mode: a ward lasts until it runs out. Like the tabletop
// ward losing 1 wink a round, it wears ELEM_WARD_WEAR HP at every round end (about one wink's worth),
// and strikes, ticks and dispels wear it too. Eldrin's Ward (holdWard) stops the round-end wear.
// (Set rounds to 3, decay to 0.75 and wear to 0 to bring back the old 3-round fading wards.)
const ELEM_WARD_ROUNDS = 0; // 0: no timer. Otherwise a ward lasts the round it is raised + n−1 more
const ELEM_WARD_DECAY = 1; // share of ward HP kept at each round end (1: none lost this way)
const ELEM_WARD_WEAR = 4; // flat ward HP lost at each round end

// Layered wards, built in steps behind switches so each can be balanced on its own
// (docs/rps-duel-design.md, "Layered wards"). tools/balance.html and tools/ward_compare.js flip these.
//   boost:    recasting a ward of the element already up tops it up instead of replacing it:
//             it gains the new cast's HP, up to boostCap × that cast's HP (never below what's there)
//   boostCap: the top-up ceiling, as a multiple of the recast's own HP (1: just refills to it)
//   layers:   how many wards a wizard can stack (1: a new element replaces the ward). A new element
//             goes on the outside; strikes, ticks and dispels hit the outermost first, and what breaks
//             it carries on into the next. Only a Greater dispel carries on: a lesser one stops at the
//             layer it breaks, and one that breaks every layer with power to spare strips buffs too.
//             Every layer wears ELEM_WARD_WEAR at round end. Blast / Infernal Mantle go around them all.
//   dispelStrips: a Greater dispel that breaks a stack of 2+ layers with power to spare strips buffs too
//             (false: it stops at the wards)
//   seals:    Seal Ward, a button on the Protection wheel like Cleanse Self on the Dispel wheel (a
//             Protection pick, self:true, SEAL.cost mana; cast with the inner-ring tile-match in the ward's
//             element): seals the outer ward. A sealed layer doesn't wear at round end. A dispel that meets a seal
//             breaks the seal and stops there, unless it's a Greater one, which breaks the seal and then
//             hits the ward as usual. Strikes ignore seals. A ward put on over a sealed one leaves the seal
//             on the layer beneath, so you can seal, layer and seal again. Topping up keeps the seal.
//   sealSoak: dispel power a seal soaks before it breaks (0: any dispel breaks it for free). A dispel
//             weaker than this (a curse's ward hit) leaves the seal standing.
//   sealBlocks: a seal stops the whole dispel, whatever its ring: it breaks the seal and goes no further,
//             so a sealed ward takes two dispels (a cheap one for the seal, then one for the ward).
//             false: a Greater dispel breaks the seal and goes on with what sealSoak leaves it.
const WARD_RULES = {
  boost: true,
  boostCap: 1.5,
  seals: true,
  layers: 2,
  dispelStrips: true,
  sealSoak: 10,
  sealBlocks: true,
  innerWear: true,
  dispelMatch: 2,
  layerDiscount: 0,
  stackGuard: false,
  stackSeal: true,
  stackTake: 0.5,
  stackDispel: false
};

// Seal Ward. A character's sealCostMod (characters.json) changes the cost; sealAll seals every layer
// at once (Eldrin's hook, now that everyone can brace a ward).
const SEAL = { cost: 1 };
let WARD_SEAL_AI = 1.0; // the AI's weight for sealing an unsealed ward (Normal; half on Easy)
let WARD_SEAL_AI_HP = 15; // ...of at least this many HP (a seal stops the 4-a-round wear for 1 mana)
let WARD_BOOST_AI_HP = 25; // the AI tops up its ward below this HP when boost is on (15 otherwise)
let WARD_LAYER_AI = 0.4; // the AI's Protection weight with a healthy ward and room for another layer (0.2 without)

// Element riders on strikes. Plain strikes never lock (hard locks are for signature spells); a
// chance roll waits for the target's next pick, so neither side can plan around it.
//   Lightning burns mana (even through a ward) · Ice frostbites and Dark dreads (a Damage / Protection
//   pick next round may be lost) · Fire scorches (a burn) · Physical crushes wards (no off-element
//   resistance) · Arcane unweaves buffs (frays them; twice frayed, a buff unravels).
// The riders that need HP reached also need ELEM_RIDER_MIN_TIER or more. ELEM_RIDERS switches each off.
const ELEM_RIDERS = {
  frostbite: true,
  dread: true,
  scorch: true,
  crush: true,
  unweave: true,
  gust: true,
  drench: true
};

// Air and Water (Phase 2). Gust: an Air strike blows over minion screens (skeletons, graveguard, totems
// don't soak it). Drench: a Water strike that lands leaves the target Drenched (DRENCH): their next Lightning
// strike taken hits harder, their next Fire strike taken is doused.
const DRENCH = { rounds: 2, lightning: 1.3, fire: 0.7 };
// Ward traits: an Air ward may turn a magic strike aside (deflect, a chance per strike, outer layer only);
// a Water ward ebbs and flows: at round end it regains `tide` (up to what it was raised with) instead of wearing
const ELEM_WARD_TRAITS = { deflect: 0.2, tide: 1 };
const ELEM_RIDER_MIN_TIER = 2;
const ELEM_CHILL_MIN_TIER = 2; // Ice Lance (el.chill) chills (a hard lock) at this strength or more
const ELEM_RISK_PCT = { frostbite: 0.5, dread: 0.5 }; // chance the covered pick next round is lost
const ELEM_SCORCH = [null, { dmg: 2, rounds: 2 }, { dmg: 3, rounds: 2 }]; // burn by tier (inner ring: none)
const ELEM_UNWEAVE_FRAYS = 2; // Arcane unweave: frays it takes to unravel an (untimed) buff
const ELEM_LIGHTNING_BURN = [1, 2, 3]; // mana burned by Lightning per tier, ward or not
const ELEM_LOCK_ROUNDS = 2; // a lock applied this round blocks the target's next pick
const ELEM_DISPEL_ALL_TIER = 3;
const ELEM_CURSE_DISPEL = 0.5;
// Share of a strike's damage a ward loses: match = a strike in the ward's own element, off = any other element
const ELEM_WARD_TAKE = { opposed: 1.5, off: 0.75, crush: 1 }; // magic wards resist every element but their opposite, which unravels them; crush: a physical hit

// Eight elements: the classical four (Fire, Air, Water, Earth) and Lightning, Ice, Arcane, Dark.
// Ordered so each sits across the wheel from its opposite (index + 4): Fire ↔ Water, Air ↔ Earth,
// Lightning ↔ Ice, Arcane ↔ Dark. A ward's opposite element unravels it (strikes ELEM_WARD_TAKE.opposed,
// dispels WARD_RULES.dispelMatch); every other element, its own included, is resisted (off).
const ELEMENTS = [
  { id: 'fire', name: 'Fire', icon: '🔥', col: '#ff6622' },
  { id: 'air', name: 'Air', icon: '💨', col: '#c8f4ec' },
  { id: 'lightning', name: 'Lightning', icon: '⚡', col: '#ffee44' },
  { id: 'arcane', name: 'Arcane', icon: '🌀', col: '#cc88ff' },
  { id: 'water', name: 'Water', icon: '🌊', col: '#3a8cff' },
  { id: 'earth', name: 'Earth', icon: '🪨', col: '#d0a060' },
  { id: 'ice', name: 'Ice', icon: '❄️', col: '#88ddff' },
  { id: 'dark', name: 'Dark', icon: '💀', col: '#9944cc' }
];

function opposedElem(id) {
  const i = ELEMENTS.findIndex(e => e.id === id);
  return i < 0 ? null : ELEMENTS[(i + ELEMENTS.length / 2) % ELEMENTS.length].id;
}

const ELEM_CATS = {
  //       cost / power per tier (inner, middle, outer ring); stage = resolution order
  protect: {
    name: 'Protection',
    verb: 'Ward',
    icon: '🛡️',
    cost: [5, 8, 12],
    power: [25, 45, 70],
    stage: 1,
    unit: 'ward HP'
  },
  dispel: {
    name: 'Dispel',
    verb: 'Dispel',
    icon: '✨',
    cost: [1, 2, 4],
    power: [10, 20, 35],
    stage: 2,
    unit: 'vs ward'
  },
  damage: {
    name: 'Damage',
    verb: 'Strike',
    icon: '⚔️',
    cost: [3, 5, 8],
    power: [8, 15, 26],
    stage: 3,
    unit: 'dmg'
  }
};

const ELEM_TIER_NAMES = ['Lesser ', '', 'Greater '];
const CLEANSE_NAMES = ['Lesser Cleanse', 'Cleanse', 'Greater Cleanse']; // clears 1 / 2 / every curse
const ELEM_STAGE_BANNERS = { 1: '🛡️ Protection', 2: '✨ Dispel', 3: '⚔️ Damage' };

// Casting minigame per element
const ELEM_MINIGAME = {
  fire: launchPatternEcho,
  ice: launchIcePattern,
  lightning: launchLightningPattern,
  arcane: launchArcanePattern,
  earth: launchRockfallPattern,
  dark: launchShadowCirclePattern,
  air: launchGalePattern,
  water: launchTidePattern
};

// Δ ∇ Ψ ⊕ (stone) / ☽ ⊗ ∇ Ω (necromancy) / Δ ϟ ✸ Φ (rising, gust, burst, axis) / ∇ ∞ Ω Φ (descent, flow, depths, tide)
const ELEM_GLYPHS = { earth: [1, 2, 3, 8], dark: [6, 9, 2, 4], air: [1, 0, 7, 11], water: [2, 5, 4, 11] };

const ELEM_WARD_THEME = {
  fire: 'flameshield',
  ice: 'frostarmor',
  lightning: 'shield',
  arcane: 'foresight',
  earth: 'stoneskin',
  dark: 'warpaint',
  air: 'airward',
  water: 'waterward'
};

const ELEM_PROJ = {
  fire: 'fire',
  ice: 'ice',
  lightning: 'lightning',
  arcane: 'arcane',
  earth: 'physical',
  dark: 'dark',
  air: 'air',
  water: 'water'
};

// Elements a character can't cast at all (characters.json "forbidden"): their sectors are locked
// on every wheel. Never one of the character's own signature sectors.
// A banned element can't be cast in any category (bans are magic only: every wizard can Attack, Guard and Grapple)
function elemForbidden(who, elem, cat) {
  return (seatCfg(who).forbidden || []).includes(elem) || elemUnlearnt(who, elem, cat);
}

// No foe can strike or dispel in this element: banned, or its sectors given to other spells (an
// ability of that element counts wherever it sits)
function foesCantCast(who, elem) {
  return foesOf(who).every(
    w =>
      elemForbidden(w, elem) ||
      !(
        ['damage', 'dispel'].some(c => !slotAt(w, c, elem)) ||
        sigSpells(w).some(sp => sp.el.elem === elem && sp.el.cat !== 'protect')
      )
  );
}

function elemById(id) {
  return ELEMENTS.find(e => e.id === id) || ELEMENTS.find(e => e.id === 'arcane');
}

// Physical blows (Attacks, shots, minion bites, physical signatures) are drawn as physical, never as their
// element (many carry elem 'earth' only as an engine stand-in; Caustic Bomb is Dark, Blood in the Water Water):
// a ward doesn't stop them, so showing an element would tempt a player to ward against it.
const PHYSICAL_LOOK = { id: 'physical', name: 'Physical', icon: '⚔️', col: '#e8e8f0' };

function hitLook(elem, kind) {
  return kind === 'physical' ? PHYSICAL_LOOK : elemById(elem);
}
