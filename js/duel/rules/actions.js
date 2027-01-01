// Attack, Guard, Grapple and Meditate: what anyone can do without a spell.

// ── ACTIONS: plain physical moves anyone can make, wizard or not (docs/rps-duel-design.md, "Plan of record:
// Actions and Magic"). Free, no minigame, no element, and they last only the round they're made — melee,
// not magic. They answer each other like rock-paper-scissors (ACT_RULES):
//   Attack vs Guard:   blocked, and the guard counters for its own atk
//   Grapple vs Guard:  a guard can't stop a grapple: it lands in full
//   Attack vs Grapple: caught mid-grab: the attack hits for attackVsGrapple × atk and the grapple fails
//   otherwise an Attack hits for atk, a Grapple for grappleOther × atk, and a Guard does nothing
// A Guard also blocks any physical strike aimed at you that round (no counter for those).
// Lasting physical protection is a spell: Steelhide (SKIN_DEFAULT; a character's `skin` overrides it).
const ACTIONS = {
  damage: { id: 'attack', name: 'Attack', icon: '⚔️' },
  protect: { id: 'guard', name: 'Guard', icon: '🛡️' },
  dispel: { id: 'grapple', name: 'Grapple', icon: '🤼' }
};

const ACT_RULES = { counterMult: 1, attackVsGrapple: 1.5, grappleOther: 0.5 };
const PHYS_DEFAULT = { atk: 4 };

function physOf(who) {
  return Object.assign({}, PHYS_DEFAULT, seatCfg(who).phys || {});
}

// The Action a seat chose this round (null for spells), and whether it's guarding
function roundAct(w) {
  const a = gs.roundActs && gs.roundActs[w];
  return a && a.act ? a : null;
}

function isGuarding(w) {
  const a = roundAct(w);
  return !!(a && a.act === 'guard' && !a.taunt && !gs[w].out);
}

// Stand By Me (Wil / Nell's, a companion's ward on an ally): the friend guarding `w` this round, if they're
// still standing (and, in a field battle, next to them: fieldHooks.near); null otherwise. Set by the cast
// (gs.standBy, ally → guardian), cleared as each round's picks resolve.
function guardianOf(w) {
  const g = gs.standBy && gs.standBy[w];
  if (!g || !gs[g] || gs[g].out || gs[g].hp <= 0) return null;
  if (fieldHooks && fieldHooks.near && !fieldHooks.near(g, w)) return null;
  return g;
}

// Meditate: skip your spell to gain mana on top of income, a bet that the foe won't strike this round.
// It resolves after every Damage, so this round's mana burns can't touch it. Not two rounds in a row.
// Income-drain curses (Time Drain, Corruption, Maggot Cloud) cut the gain too, as they cut Channel in Classic.
const MEDITATE = { gain: 3 };

function meditateGain(who) {
  return Math.max(0, MEDITATE.gain - incomeDrainOf(who));
}

function canMeditate(who) {
  const st = gs[who];
  return st.meditatedRound !== gs.round - 1 && st.mana < MAX_MANA && !hasFreeSpell(who);
}

function actionPriority(action) {
  if (action.swift) return ELEM_CATS.damage.stage - 0.6; // From Nowhere, from its second step: before every other blow
  if (action.tech === 'brace') return ELEM_CATS.damage.stage - 0.5; // Set Spear: before anyone else's blow
  return action.cat === 'phase' ? 0 : ELEM_CATS[action.cat] ? ELEM_CATS[action.cat].stage : 4;
}
