// The state of a duel: who the characters are, the seats, the modes that are on, and a new battle's
// starting state.

const MAX_MANA = 20;

// ── Characters (characters.json) and fighters (fighters.json) ──
let CHAR_DEFS = {};
// Non-wizard fighters (fighters.json): Encounter mode only. They never show on the character screen.
let FIGHTER_DEFS = {};

function defOf(key) {
  return CHAR_DEFS[key] || FIGHTER_DEFS[key];
}

// a small face for the HUD: portraits/small/<key>.jpg, or a made wizard's own (Explore's hero carries `face`)
function faceSrc(key) {
  const d = defOf(key);
  return (d && d.face) || 'portraits/small/' + key + '.jpg';
}

// a seat's face: its own cfg.face (a fat Bulldog) before its character's
function seatFace(w) {
  const c = seatCfg(w);
  return (c && c.face) || faceSrc(seatKey(w));
}

let p1Key = 'eldrin',
  p2Key = 'mal';
let p1Cfg, p2Cfg;

// One-line pitch on the character detail screen (stats come from characters.json)
const CHAR_FLAVOUR = {
  eldrin: 'Outlast your foe with arcane endurance. Your Seal Ward binds every layer of your wards at once.',
  mal: 'Strike hard. Strike first. No mercy.',
  sylvara: "Sustain and control with nature's power.",
  aurelia: 'Bend time — foresee attacks and drain your foe.',
  gnash: 'Blood and bone. No magic — just fury.',
  cinder: 'Roll the dice. Fan the flames. Win big or burn together.',
  skadi: 'Glacial patience. Frozen fury. Every strike against her has a price.',
  zakkit: 'Hoard the warpstorm, then unleash it all at once. Let the fool-things come to you, yes-yes.',
  mary: 'Faith is the only shield that never breaks.',
  mordant: "The hex is already written. You just haven't felt it yet.",
  ponder: "Young but fierce — vanish from sight and plunder your foe's magic.",
  durin: 'The mountain endures. Outlast every spell — stone by stone.',
  weizan: 'Build blades slowly. Release all at once. Dispel kills your investment — protect it.',
  gretch:
    "Infect and drain. The Bone Totem heals you every round and soaks hits until it is smashed — Dispels can't touch it.",
  valdris:
    "On guard his skeletons stand braced in front of him and soak your damage; on the attack they strike every round. Dispels can't touch them, so batter through — or aim a strike at one. Cleanse Soul Tithe first, or each skeleton you kill costs you mana.",
  mirel: 'Simulacra strike every round until dispelled. Bewitch turns the next strike against its caster.',
  thessaly:
    'Enthral calls their next move — guess right and it is lost, its mana yours. Spellbind taxes their favourite move — strike her over and over, and it is your strikes that cost more. Weave wards her, then turns strikes into mana denial.',
  korvath:
    'A dragon-bonded sorcerer who endures and burns. Save Ancient Wrath for the killing blow — you only get one.',
  fizzwick:
    'A goblin alchemist whose kit is a gamble — Caustic Bomb wears them down, Volatile Tonic patches you up or arms your next hit, and Unstable Concoction can swing wildly either way.',
  daveron:
    "A necromancer guarded by a few elite graveguard. They soak your damage and dispels can't touch them, so batter through — and dispel Danse Macabre before it makes them deadly. Meditating won't escape Curse of the Years — cleanse it.",
  frederick:
    'A furious dark battle-wizard who lives to deal damage, and blasts straight through wards. Doom Bolt and Blue Fire each get part of their damage around a ward. Infernal Gate teleports him: whatever you aimed at him fizzles, and he comes out behind you in Infernal Mantle, ready to strike straight through your ward. Dispel the Mantle before he does.',
  nerissa:
    'A sea elf who fights alongside Fathom, her shark familiar, swimming through the air. Fathom circles her, takes the blows meant for her and bites every round; Blood in the Water sets him on you, and Undertow drags you under so you cannot ward.',
  nyxara:
    'A void sorceress whose damage scales with what remains — Gravity Well and Event Horizon hit hardest early and taper off as HP drops, while Singularity grinds them down over time.'
};

// ── Difficulty ──
let diffName = 'normal';
let aiDifficulty = 'normal';

// ── The battle being fought ──
let gs = {},
  aiTid = null;
let bW = 0,
  bH = 0;
let mazeRAF = null,
  mazeTid = null;
let retryCountdownId = null;

// ── Seats ──
// Seats in pick order. Everything round-based (picking, reveal, ticks, resolution)
// iterates this list so 3–4 player duels only need more seats here.
const PLAYERS = ['p1', 'p2'];
// A 3–4 seat duel: [{who,key,team}]. null = the usual two seats from the p1 / p2 picks.
// Seats sharing a team are allies; with no team every seat fights alone (free-for-all).
let seatSetup = null;

function setupSeats(list) {
  seatSetup = list ? list.map((st, i) => Object.assign({ who: 'p' + (i + 1) }, st)) : null;
  PLAYERS.length = 0;
  (seatSetup || [{ who: 'p1' }, { who: 'p2' }]).forEach(st => PLAYERS.push(st.who));
}

let _rng = Math.random; // replaceable RNG for deterministic replay
let deferWinCheck = false; // suppress checkWin during double-KO resolution
let pendingWin = null; // {won} accumulated during deferred win check

// ── Training, and a new battle ──
let trainingMode = false;
let trainingAI = true;
let trainingPickPhase = null; // 'p1' or 'p2' — which side is being chosen

function newSeat(cfg, key) {
  return {
    key,
    cfg,
    hp: cfg.hp,
    maxHp: cfg.hp,
    mana: cfg.tracks ? SPELLJACK.mana : ELEM_START_MANA,
    shield: 0,
    shieldHp: 0,
    shieldType: null,
    wardRetaliate: 0,
    wardSig: null, // ward (shield = rounds left)
    wardInner: [], // layered wards beneath the outer one, innermost first: {hp,type,retaliate,sig,sealed}
    wardSealed: false, // the outer ward's seal (WARD_RULES.seals)
    wardStats: { raised: 0, boosted: 0, layered: 0, peak: 0, sealed: 0, sealsBroken: 0 }, // for the balance sim
    effects: [],
    usedSig: {},
    lastElem: null,
    catCounts: {},
    lastLockedRound: null,
    lastRoundLoss: 0,
    blades: 0,
    skeletons: [],
    simulacra: []
  }; // minion counts mirrored for drawWiz
}

function newState() {
  gs = {
    round: 1,
    myTurn: true,
    busy: false,
    p1anim: 'idle',
    p2anim: 'idle',
    p1xOff: 0,
    p2xOff: 0,
    parts: [],
    floats: [],
    projs: [],
    beams: [],
    manaBurnFires: [],
    shadowCircles: [],
    darkRituals: [],
    wardUnravels: [],
    siphons: [],
    fireballs: [],
    explosions: [],
    iceCrystals: [],
    iceShards: [],
    boulders: [],
    storms: [],
    counterArcs: [],
    quake: null,
    pending: {}, // who → committed action {type:'el',cat,elem,tier,sig?,self?,target,ok}, hidden until reveal
    turnPlayer: 'p1',
    lastAnimEnd: 0
  };
  const seats = seatSetup || [
    { who: 'p1', cfg: p1Cfg, key: p1Key },
    { who: 'p2', cfg: p2Cfg, key: p2Key }
  ];
  seats.forEach(st => {
    gs[st.who] = newSeat(st.cfg || defOf(st.key), st.key);
    gs[st.who].team = st.team || st.who;
    if (st.hp != null) gs[st.who].hp = Math.max(1, Math.min(gs[st.who].maxHp, st.hp)); // Explore: wounds carry over
    addStartingMinions(st.who);
    addStartingGear(st.who);
    addStartingArmour(st.who);
    if (st.cfg && st.cfg.spent) gs[st.who].spent = true; // Endurance or Grit, used since they last rested
    if (st.belt) beltUp(st.who, st.belt, st.onDrink, st.heals); // Explore: the draughts on their belt
    if (st.manaDraughts) {
      gs[st.who].manaDraughts = st.manaDraughts; // Explore: mana draughts on their belt
      gs[st.who].onMana = st.onMana || null;
    }
    if (st.vials && st.vials.length) {
      gs[st.who].vials = st.vials.slice(); // Explore: thrown vials on their belt (POISON)
      gs[st.who].onVial = st.onVial || null;
    }
    if (st.onPoison) gs[st.who].onPoison = st.onPoison; // Explore: a bleed of venom leaves a poisoned wound
    if (st.elixirs && st.elixirs.length) applyElixirs(st.who, st.elixirs, st.onElixirs);
    if (gs[st.who + 'anim'] == null) {
      gs[st.who + 'anim'] = 'idle';
      gs[st.who + 'xOff'] = 0;
    }
  });
}

// ── Flags the whole game reads ──
let battleRunning = false,
  gameEnded = false;

// Who is dealing the damage right now, so a knock-out can pay its bounty to the right wizard
let dmgSource = null;

// Balance simulator (tools/balance.html): when true, rounds resolve instantly with no animation or UI
let simMode = false,
  simOutcome = null;

function combatTimeout(fn, delay) {
  if (simMode) fn();
  else setTimeout(fn, delay);
}
