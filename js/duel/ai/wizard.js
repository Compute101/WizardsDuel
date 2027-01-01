// A wizard's pick each round: read the duel, take an obvious pick if there is one, else weigh the three
// wheels (weigh_wheels.js), choose one, and choose a spell on it (choose_spell.js).
//
// The steps share `c`, what the wizard knows this round:
//   who, me (its state), smart (the Normal AI)
//   gangers (foes who aimed at it last round), ganged (two or more did)
//   tgt, opp (the foe it has in mind, and that foe's state), oppWard, oppBuffs, myCurses
// The weighing adds: hexes, boost, mantle, siphon, siphonNow, cover, guardSp, myGuards, guardedFoe,
// allBlows, free. Each is explained where it's set.

function elemAIChoose(who) {
  const ctl = controlledPick(who); // under Thessaly's Control: she makes this turn's pick
  if (ctl) return ctl;
  const drink = gs[who] && gs[who].belt && beltDrinkPick(who); // a companion drinks from their belt
  if (drink) return drink;
  if (isFighter(who)) return fighterAIChoose(who);
  aiSetStance(who);
  return aiRootsong(who, aiTide(who, aiMaybeTargetMinion(who, elemAIChooseCore(who))));
}

function elemAIChooseCore(who) {
  const c = aiReadSelf(who);
  if (aiWillPhase(c)) return { type: 'el', cat: 'phase', ok: true, target: who };
  aiReadFoe(c);
  const obvious = aiObviousPick(c);
  if (obvious) return obvious;

  const weights = aiWeighWheels(c),
    cats = Object.keys(weights).filter(
      cat => (cat === 'seal' ? canSeal(who) : elemCanPick(who, cat)) && weights[cat] > 0
    );
  if (!cats.length) return { type: 'el', cat: 'pass', ok: true };
  const cat = aiRollWheel(cats, weights),
    ok = _rng() < (c.smart ? 0.9 : 0.78); // does its casting come off?
  if (cat === 'seal')
    return { type: 'el', cat: 'protect', elem: c.me.shieldType, tier: 1, self: true, target: who, ok };
  return (
    (c.allBlows && cat === 'protect' && aiEncounterProtect(who, c.tgt, ok)) ||
    aiPhysAction(who, cat, c.tgt, c.smart) ||
    aiSpellPick(c, cat, ok)
  );
}

// ── Reading the duel ──

function aiReadSelf(who) {
  const gangers = ((gs.focus && gs.focus[who]) || []).filter(f => foesOf(who).includes(f));
  return {
    who,
    me: gs[who],
    smart: aiDifficulty === 'normal',
    gangers,
    ganged: GANG_AWARE_AI && gangers.length >= 2,
    gangedBy: unveiled(gangers, who) // looking past a Siren's Veil
  };
}

// The foe it has in mind. Several came at me last round: hit back at the weakest of them
function aiReadFoe(c) {
  c.tgt = c.ganged ? aiWeakestOf(c.gangedBy) : aiPickTarget(c.who);
  c.opp = gs[c.tgt];
  c.oppWard = hasWard(c.opp);
  c.oppBuffs = buffsOf(c.opp).length;
  c.myCurses = cleansableCurses(c.me).length;
}

function aiWeakestOf(seats) {
  return seats.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b));
}

function aiRollWheel(cats, weights) {
  let r = _rng() * cats.reduce((sum, cat) => sum + weights[cat], 0);
  for (const cat of cats) {
    r -= weights[cat];
    if (r <= 0) return cat;
  }
  return cats[0];
}

// ── Picks made before any weighing ──

// Phase Shift: bet on it when you expect two or more spells your way — read from how many aimed at you
// lately, capped by how many foes can afford to — and more readily when hurt
function aiWillPhase({ who, me }) {
  if (!phaseReady(who) || hasFreeSpell(who)) return false;
  const recent = (me.aimHistory || []).slice(-3),
    armed = foesOf(who).filter(f => gs[f].mana >= elemCost(f, 'dispel', 1)).length,
    expected = Math.min(armed, recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0),
    hurt = 1.3 - (0.6 * me.hp) / me.maxHp;
  return _rng() < (PHASE.smartAI ? Math.min(0.8, Math.max(0, (expected - 1) * 0.9 * hurt)) : 0.15);
}

function aiObviousPick(c) {
  const { who, me, smart, tgt } = c;
  // Agony bites anything but a Meditate: rest through it whenever allowed (not two rounds running).
  // Even a light Agony is worth it — the rest dodges the hit and banks mana (tested in the sim)
  // (only an escapable one: Curse of the Years bites a Meditate too)
  const agony = effectsOf(me, 'agony').find(e => !agonyBites(who, { cat: 'meditate' }, e));
  if (agony && canMeditate(who) && _rng() < (smart ? 0.7 : 0.35))
    return { type: 'el', cat: 'meditate', ok: true };
  // Combo lines for a kit built around Vanish (Ponder): see aiComboPick
  const combo = smart && aiComboPick(who, tgt);
  if (combo) return combo;
  // Fortress wizards (aiWard "fortress" in characters.json): ward, seal it, layer over it (a Bulwark), seal
  // again. Not against fighters: a ward is no use against blows
  const fort = !foesOf(who).every(isFighter) && aiFortress(who, smart);
  if (fort) return fort;
  return aiWillMeditate(c) ? { type: 'el', cat: 'meditate', ok: true } : null;
}

// Meditate when short of mana, more readily when the foe can't afford a strike or my ward, buffs and curses
// are doing the work for me — and less when I'm close to dying. Income drains shrink the gain, and Candle
// burns a wizard who meditates
function aiWillMeditate({ who, me, opp, smart }) {
  const gain = meditateGain(who);
  if (!canMeditate(who) || gain <= 0 || me.mana >= elemCost(who, 'damage', 2)) return false;
  let p = ((me.mana < elemCost(who, 'damage', 1) ? 0.4 : 0.2) * gain) / MEDITATE.gain;
  if (!foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 1))) p += 0.3;
  if (hasWard(me) && me.shieldHp >= 15) p += 0.15;
  p += Math.min(0.2, 0.1 * (buffsOf(me).length + cursesOf(opp).length));
  if (me.hp < me.maxHp * 0.3) p *= 0.5;
  if (effectsOf(me, 'candle').length) p *= smart ? 0.2 : 0.5;
  if (!smart) p *= 0.6;
  return _rng() < p;
}

// Returns committed action object for AI without executing — used by simultaneous resolution
function aiChooseSync(who) {
  if (trainingMode && !trainingAI) return { type: 'el', cat: 'pass', ok: true };
  return elemAIChoose(who);
}
