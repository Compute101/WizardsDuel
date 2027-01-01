// Wounds: HP carries from fight to fight, for you and everyone with you.
'use strict';

// ── wounds: each wizard's HP carries from fight to fight; healing in battle only buys time (after a
//    win you keep the lowest you fell to). A night's sleep mends only a little (SLEEP_HEAL, the user's rule:
//    resting shouldn't undo a hard road); healers (Canon Marrow in Wrenford, the Healing House) make you whole,
//    and potions do the rest (docs/potions-design.md). Corvanthe sells no healing: bring it, or find it.
let vit = {}; // key → hp
const SLEEP_HEAL = { bed: 0.1, camp: 0.05 }; // a share of max HP a night mends: a bed, a camp by a cold fire
const REST = {
  hollowmere: {
    tavern: [SLEEP_HEAL.bed, 'You take a room at the Drowned Crow and sleep. The chairs still face the door.']
  },
  corvanthe_road: { camp: [SLEEP_HEAL.camp, "You sleep by the gleaners' cold firepit, one eye open."] },
  cindergate: {
    camp: [SLEEP_HEAL.camp, "You rest in the gate's shadow. The pot on the fire is still warm."]
  },
  gilden: {
    saltpurse: [
      SLEEP_HEAL.bed,
      'You take a bed above the Salt Purse and sleep to the creak of rigging. Someone below is singing about a drowned purser, every verse.'
    ]
  },
  wrenford: {
    inn: [
      SLEEP_HEAL.bed,
      "You take a room at the Wren's Nest and sleep. Somewhere a bell is ringing, a long time, for the Absent."
    ]
  }
};
// a wizard's HP in the main game: MAIN_WIZ_HP of their duel HP (mainWizHp in js/duel/modes/explore_battle.js), as their seat has it
const wizHpOf = hp => (window.mainWizHp ? window.mainWizHp(hp) : hp);
function maxHp(key) {
  return wizHpOf((chars[key] && chars[key].hp) || 50);
}
// anyone in the party hurt (you, a companion, a guard): what the healers look at
function partyHurt() {
  const key = wizKeys[wizIdx];
  return (
    hpOf(key) < maxHp(key) ||
    isPoisoned() ||
    allies.some(a => (a.hp != null && a.hp < allyMax(a)) || !!a.guards || !!a.poison)
  );
}
function hpOf(key) {
  if (isKid()) return maxHp(key); // a little explorer keeps no wounds
  return vit[key] == null ? maxHp(key) : Math.min(vit[key], maxHp(key));
}
function renderHp() {
  if (!el.hp || !chars) return;
  fullDressed();
  const key = wizKeys[wizIdx],
    hp = hpOf(key),
    mx = maxHp(key),
    f = hp / mx;
  el.hp.querySelector('i').style.width = Math.round(f * 100) + '%';
  el.hp.querySelector('i').style.background = f > 0.6 ? '#4caf50' : f > 0.3 ? '#e0a030' : '#d04040';
  el.hp.querySelector('b').textContent = hp + '/' + mx;
  // a remedy at work: a faint green ghost of what it still has to mend
  const m = mending[key],
    ghost = el.hp.querySelector('u');
  if (ghost) ghost.style.width = Math.round(Math.min(1, (hp + mendLeft(m)) / mx) * 100) + '%';
  el.hp.title =
    'HP ' +
    hp +
    ' of ' +
    mx +
    (!mendDone(m)
      ? ': a ' +
        m.name.toLowerCase() +
        ' is mending ' +
        mendLeft(m) +
        ' more over about ' +
        mendHours(m) +
        ' h'
      : hp < mx
        ? ": rest at the Wren's Nest in Wrenford, the Drowned Crow in Hollowmere, or a gleaner camp"
        : '');
}
function restFull() {
  const key = wizKeys[wizIdx];
  cureAllPoison(); // a healer draws the poison too
  vit[key] = maxHp(key);
  allies.forEach(a => {
    a.hp = null;
    a.guards = null;
  });
  clearDressed();
}
function allyMax(a) {
  if (a.wizard && chars[a.key]) {
    const lv =
      isCompanion(a) && a.level && typeof SURVIVAL_LEVELS !== 'undefined' && SURVIVAL_LEVELS[a.level];
    const base = chars[a.key].hp,
      g = chars[a.key].compGrow == null ? 1 : chars[a.key].compGrow; // as exploreWizardCfg (js/duel/modes/explore_battle.js)
    return wizHpOf(lv ? Math.round(base * (1 + (lv.hp - 1) * g)) : base);
  }
  const k = bodyKey(a),
    f = fighters[k];
  if (f && a.level && typeof trainedCfg === 'function') return trainedCfg(k, a.level, basicsOf(a)).hp; // a fighter grows by level
  return f ? f.hp : 30;
}
