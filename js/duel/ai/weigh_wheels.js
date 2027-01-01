// How much a wizard wants each wheel this round: Damage, Protection, Dispel, or sealing its ward.
// Each step below nudges the weights w {damage, protect, dispel, seal?}; they run in the order they're
// listed, which matters, as some add and some multiply. `c` is described in wizard.js.

const AI_WHEEL_STEPS = [
  weighSeal,
  weighFoesDefences,
  weighStrikeBoosts,
  weighHexes,
  weighVanishedFoe,
  weighProtection,
  weighSiphon,
  weighOwnCover,
  weighBodies,
  weighGanged,
  weighFighters,
  weighBrawler,
  weighFreeSpell,
  weighVeil,
  weighBewitched
];

function aiWeighWheels(c) {
  const w = { damage: 1.0, protect: 0.55, dispel: 0.08 };
  AI_WHEEL_STEPS.forEach(step => step(c, w));
  return w;
}

// Seal a ward that isn't sealed yet: more readily over a layered stack (a seal on each is the whole point),
// when hurt (the ward is all that stands between me and the foe), and on a big ward. No discount for a foe
// who can afford a Greater dispel: the seal soaks sealSoak of it.
function weighSeal({ who, me, smart }, w) {
  if (!sealTargetable(who) || me.shieldHp < WARD_SEAL_AI_HP) return;
  w.seal = WARD_SEAL_AI * (smart ? 1 : 0.5);
  if (smart && wardLayers(me) > 1) w.seal += 0.3;
  if (smart && me.hp < me.maxHp * 0.5) w.seal += 0.3;
  if (wardTotal(me) >= 45) w.seal += 0.2;
}

// Dispel a foe's ward and buffs, or strike through them; and curses of my own to cleanse
function weighFoesDefences(c, w) {
  const { who, me, opp, smart, oppWard } = c;
  // Untimed buffs never wear off by themselves, so stripping them is worth more
  const buffPull = Math.min(3, buffsOf(opp).filter(e => e.rounds == null).length) * (smart ? 0.25 : 0.1);
  // A ward only stops its own kind: blows walk through it unless they've a skin, so strike
  const hole = oppWard && !skinOn(opp);
  if (oppWard && !(smart && hole)) {
    w.dispel = (smart ? 1.7 : 1.0) + buffPull;
    w.damage = 0.5;
  } else if (oppWard) w.dispel = 0.6 + buffPull;
  // A guarded stack (Stack Guard) only yields to a Greater dispel: strike it instead unless I can afford one
  c.guardedFoe = smart && oppWard && stackGuarded(opp);
  if (c.guardedFoe && elemCost(who, 'dispel', 3) > me.mana) {
    w.dispel = 0.15 + buffPull * 0.5;
    w.damage = 1.0;
  } else if (c.oppBuffs) w.dispel += (smart ? 0.9 : 0.4) + buffPull * 2;
  if (c.myCurses) w.dispel += 0.5;
}

// Cash in a pending strike boost (Empower, Galvanize, Frenzy, Arcane Weave), and Infernal Mantle, which
// burns through wards until it's used (or dispelled)
function weighStrikeBoosts(c, w) {
  const { me, smart } = c;
  c.boost = me.effects.find(e => e.type === 'empower' || e.type === 'frenzy' || e.type === 'weave');
  if (c.boost) w.damage += 0.9;
  c.mantle = me.effects.find(e => e.pierce);
  if (c.mantle) w.damage += smart ? 1.5 : 0.6;
}

// Curse-casters open the Dispel wheel for their hexes, not only to break wards
function weighHexes(c, w) {
  const { who, me, opp, tgt, smart } = c,
    castable = sp => !sigBlocked(who, sp, 1) && aiSigSensible(who, sp, tgt);
  c.hexes = sigSpells(who, 'dispel').filter(sp => sp.el.kind === 'curse' && castable(sp)).length;
  if (c.hexes) w.dispel += (smart ? 0.35 : 0.2) * c.hexes;
  // Called shots (Enthral) are easiest while my ward invites a dispel, or a Spellbind already steers their pick
  const callShot =
    smart &&
    sigSpells(who, 'dispel').some(sp => sp.el.effect && sp.el.effect.type === 'enthral' && castable(sp));
  if (callShot && (hasWard(me) || effectsOf(opp, 'spellbind').length)) w.dispel += 0.5;
}

// The foe has Vanished: strikes at them only miss, so dispel it or do something else
function weighVanishedFoe({ opp, smart }, w) {
  if (!effectsOf(opp, 'absorbNext').some(e => e.keep)) return;
  w.damage *= smart ? 0.2 : 0.6;
  w.dispel += smart ? 0.6 : 0.2;
}

function weighProtection({ who, me, tgt, smart }, w) {
  // With ward boost on, a worn ward (under WARD_BOOST_AI_HP) is worth topping up rather than left alone;
  // a healthy one with room for another layer still invites one (WARD_LAYER_AI)
  const room = layersOfKind(me, 'magic') < WARD_RULES.layers;
  if (wardHpOfKind(me, 'magic') >= (WARD_RULES.boost ? WARD_BOOST_AI_HP : 15)) {
    w.protect = room ? WARD_LAYER_AI : 0.2;
    // a stack with no ward against one kind of the foe's damage: cover it
    if (smart && room && !hasWardOfKind(me, 'magic')) w.protect += 0.4;
  }
  // A real physical threat and no skin yet: Steelhide is worth a Protection pick
  if (smart && !skinOn(me) && canSkin(who) && !skinLent(who) && physThreat(tgt) >= AI_ACTIONS.skinThreat)
    w.protect += AI_ACTIONS.skinWeight;
  else {
    if (foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 2))) w.protect += 0.35;
    if (me.hp < me.maxHp * 0.35) w.protect += 0.35;
  }
  // A pending miss (Vanish, Foresight) already covers the next strike: protecting again is mostly wasted
  if (smart && effectsOf(me, 'absorbNext').length) w.protect *= 0.45;
}

// Siphon a foe who has saved up: the steal can leave them short of the spell they saved for
function weighSiphon(c, w) {
  const { who, me, opp, tgt, smart } = c;
  c.siphon = sigSpells(who, 'dispel').find(
    sp => sp.el.action && sp.el.action.type === 'siphon' && !sigBlocked(who, sp, 1)
  );
  c.siphonNow = smart && c.siphon && opp.mana >= elemCost(tgt, 'damage', 3) && me.mana <= MAX_MANA - 3;
  if (c.siphonNow) w.dispel += 0.6;
}

function weighOwnCover(c, w) {
  const { me, smart } = c;
  // Vanished: a strike would reveal me, so siphon, ward up or rest instead. Or strike from hiding: picks are
  // secret, and a foe facing a Vanish rarely picks a strike, so the reveal seldom costs anything
  // (strikeLast: only in the Vanish's last round; strikeAny: any round of it)
  const hidden = effectsOf(me, 'absorbNext').find(e => e.keep);
  const strikeOut =
    smart &&
    hidden &&
    (!COMBO_LINES ||
      COMBO_LINES.includes('strikeAny') ||
      (COMBO_LINES.includes('strikeLast') && hidden.rounds <= 1));
  if (strikeOut) w.damage += 0.8;
  else if (hidden) {
    w.damage *= smart ? 0.3 : 0.7;
    w.dispel += smart ? 0.4 : 0.1;
  }
  // The last round of my miss / dodge cover: spend it on a Siphon or a strike — theirs would be wasted
  c.cover = me.effects.filter(e => e.type === 'dodge' || (e.type === 'absorbNext' && !e.keep));
  if (smart && c.cover.length && c.cover.every(e => e.rounds === 1)) {
    w.protect *= 0.3;
    w.damage += 0.5;
    if (c.siphon) w.dispel += 0.6;
  }
}

// Keep a screen of skeletons up; batter through the foe's (dispels can't touch them)
function weighBodies(c, w) {
  const { who, me, opp, smart } = c;
  c.guardSp = guardSpell(who);
  c.myGuards = guardCount(me);
  const theirs = guardCount(opp);
  if (c.guardSp && guardLow(who)) w.protect += smart ? 1.2 : 0.6;
  if (!theirs) return;
  w.damage += (smart ? 0.25 : 0.1) * theirs;
  if (!c.oppWard) w.dispel *= 0.5;
}

// Several foes aimed at me last round: turtle
function weighGanged({ me, ganged }, w) {
  if (!ganged) return;
  w.protect += hasWard(me) && me.shieldHp >= 25 ? 0.4 : 1.2;
  w.damage *= 0.8;
}

// An encounter: every foe is a fighter, all blows, so magic wards and seals are wasted. Protection means
// Steelhide (kept topped up), a body screen, a non-ward signature (Blink, Stonesoul…) or a Guard
function weighFighters(c, w) {
  const { who, me, smart } = c;
  c.allBlows = smart && foesOf(who).every(isFighter);
  if (!c.allBlows) return;
  delete w.seal;
  w.protect = canSkin(who) && skinWorn(who, 0.5) ? AI_ENCOUNTER.skin : AI_ENCOUNTER.protect;
  if (bladeFoes(who).length && wardHpOfKind(me, 'magic') < AI_ENCOUNTER.bladeWardHp)
    w.protect += AI_ENCOUNTER.bladeWard;
  if (c.guardSp && guardLow(who)) w.protect += 1.2;
  if (me.hp < me.maxHp * 0.35) w.protect += 0.3;
  w.dispel = c.myCurses ? 0.5 : c.hexes ? 0.25 * c.hexes : 0;
}

// Grozdak fights with his fists
function weighBrawler({ who, me }, w) {
  if (!seatCfg(who).aiBrawler) return;
  w.damage += AI_BRAWLER.damageW;
  w.protect += AI_BRAWLER.protectW;
  if (!effectsOf(me, 'forgefist').length) w.protect += 0.5;
}

// A free spell: make it a big strike
function weighFreeSpell(c, w) {
  c.free = hasFreeSpell(c.who);
  if (c.free) w.damage += 1.2;
}

// Siren's Veil (Thessaly): turn to it when foes are coming for her and there's someone else on her side to
// look at
function weighVeil({ who, me, smart }, w) {
  if (!smart || w.protect <= 0 || effectsOf(me, 'veil').length || !alliesOf(who).length) return;
  const veil = ELEMENTS.map(e => ({ elem: e.id, slot: slotAt(who, 'protect', e.id) })).find(
    x => x.slot && x.slot.kind === 'sig' && x.slot.sp.el.effect && x.slot.sp.el.effect.type === 'veil'
  );
  if (!veil || !sectorOk(who, 'protect', veil.elem, 1) || sigCost(who, veil.slot.sp, 1) > me.mana) return;
  const aimed = (me.aimHistory || []).slice(-1)[0] || 0;
  if (aimed) w.protect += AI_VEIL.aimed * aimed;
}

// Bewitched: my next strike would hit me, so don't strike — cleanse it, or play around it
function weighBewitched({ me, smart }, w) {
  if (!effectsOf(me, 'bewitch').length) return;
  w.damage *= smart ? 0.15 : 0.6;
  w.dispel += smart ? 0.8 : 0.3;
}
