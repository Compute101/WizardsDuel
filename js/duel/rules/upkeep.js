// What a round costs and pays: income, spell and skin upkeep, and sudden death.

// Sudden death: from a set round, every round ramps up — more mana, and every hit and tick lands harder
// (wards don't grow) — so long duels come to an end
const SUDDEN_DEATH = { round: { duel: 30, multi: 20 }, manaPerRound: 1, maxMana: 5, dmgPerRound: 0.15 };

function suddenDeathLevel() {
  if (!gs || !gs.round || GAME_OPTIONS.longDuels !== 'sudden') return 0;
  return Math.max(0, gs.round - SUDDEN_DEATH.round[PLAYERS.length > 2 ? 'multi' : 'duel'] + 1);
}

function suddenDeathMult() {
  return 1 + SUDDEN_DEATH.dmgPerRound * suddenDeathLevel();
}

function suddenDeathMana() {
  return Math.min(SUDDEN_DEATH.maxMana, SUDDEN_DEATH.manaPerRound * suddenDeathLevel());
}

function incomeDrainOf(who) {
  return effectsOf(gs[who], 'incomeDrain').reduce((a, e) => a + e.n, 0);
}

// Skins need upkeep (SKIN_UPKEEP mana at every round end, after income) or they fade: against a wizard
// who rarely throws blows it isn't worth it, so you stay with magic; against fighters or minions it pays.
let SKIN_UPKEEP = 1;

// The caster pays for every skin of theirs still up (an Oakhide on each of three allies is 3 a round);
// their own first, and any they can't pay for fades.
function skinUpkeep(who) {
  const st = gs[who];
  if (!SKIN_UPKEEP) return;
  skinsCastBy(who)
    .sort((a, b) => (a.w === who ? -1 : 0) - (b.w === who ? -1 : 0))
    .forEach(({ w, e }) => {
      if (st.mana >= SKIN_UPKEEP) {
        st.mana -= SKIN_UPKEEP;
        return;
      }
      gs[w].effects = gs[w].effects.filter(f => f !== e);
      if (!simMode)
        addFloat(seatX(w), bH * 0.24, '🛡 ' + (e.name || 'Steelhide') + ' fades (no upkeep)', '#b8c4d4', 12);
    });
}

// Every lasting spell needs upkeep (the user's rule): a buff, a curse or a summoning stays in play only
// while its caster pays SPELL_UPKEEP mana for it at every round end, after income, like a skin. Regen on an
// ally, Entangle on a foe and Valdris's skeletons are all paid for by whoever cast them; a band of minions
// from one spell is one upkeep. The caster's own come first; whatever they can't pay for fades. A caster who
// falls can't keep anything up: it all fades with them (dropFallenUpkeep). Strike riders (scorch, drench,
// a DoT from a strike), hired bodyguards, Infernal Mantle and skins (which have SKIN_UPKEEP) aren't spells
// kept in play this way.
let SPELL_UPKEEP = 1;

// What `who` is keeping up: [{w, list}], one per spell (all of one summoning's minions together)
function upkeepOf(who) {
  const out = [];
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (!st || st.out) return;
    (st.effects || []).forEach(e => {
      if (!e.upkeep || e.from !== who) return;
      const g = e.type === 'minion' && out.find(o => o.w === w && o.list[0].id === e.id);
      if (g) g.list.push(e);
      else out.push({ w, list: [e] });
    });
  });
  return out;
}

function upkeepLoad(who) {
  return SPELL_UPKEEP ? upkeepOf(who).length * SPELL_UPKEEP : 0;
}

function dropUpkept(w, list, why) {
  const st = gs[w],
    ids = list.map(e => e.id);
  st.effects = st.effects.filter(
    e => !list.includes(e) && !(e.tied && ids.includes(e.tied) && e.from === list[0].from)
  );
  syncMinionVisuals(st);
  if (!simMode)
    addFloat(
      seatX(w),
      bH * 0.24,
      (list[0].icon || '✦') + ' ' + (list[0].name || 'Spell') + ' fades (' + why + ')',
      '#b8c4d4',
      12
    );
}

function spellUpkeep(who) {
  const st = gs[who];
  if (!SPELL_UPKEEP) return;
  upkeepOf(who)
    .sort((a, b) => (a.w === who ? -1 : 0) - (b.w === who ? -1 : 0))
    .forEach(({ w, list }) => {
      if (st.mana >= SPELL_UPKEEP) {
        st.mana -= SPELL_UPKEEP;
        return;
      }
      dropUpkept(w, list, 'no upkeep');
    });
}

// Spells kept up by a wizard who's down fade with them
function dropFallenUpkeep() {
  if (!SPELL_UPKEEP) return;
  PLAYERS.forEach(c => {
    if (!gs[c] || !gs[c].out) return;
    upkeepOf(c).forEach(({ w, list }) => dropUpkept(w, list, 'its caster fell'));
  });
}

function elemIncome(who) {
  return Math.max(0, ELEM_INCOME - incomeDrainOf(who)) + suddenDeathMana();
}
