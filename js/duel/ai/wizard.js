// A wizard's pick each round.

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
  // Several foes aimed at me last round: hit back at the weakest of them, and turtle
  const gangers = ((gs.focus && gs.focus[who]) || []).filter(f => foesOf(who).includes(f));
  const ganged = GANG_AWARE_AI && gangers.length >= 2;
  const gangedBy = unveiled(gangers, who); // hit back at one of them, looking past a Siren's Veil
  // Phase Shift: bet on it when you expect two or more spells your way — read from how many aimed at you
  // lately, capped by how many foes can afford to — and more readily when hurt
  if (phaseReady(who) && !hasFreeSpell(who)) {
    const st = gs[who],
      h = (st.aimHistory || []).slice(-3);
    const armed = foesOf(who).filter(f => gs[f].mana >= elemCost(f, 'dispel', 1)).length;
    const expected = Math.min(armed, h.length ? h.reduce((a, b) => a + b, 0) / h.length : 0);
    const hurt = 1.3 - (0.6 * st.hp) / st.maxHp;
    const p = PHASE.smartAI ? Math.min(0.8, Math.max(0, (expected - 1) * 0.9 * hurt)) : 0.15;
    if (_rng() < p) return { type: 'el', cat: 'phase', ok: true, target: who };
  }
  const me = gs[who],
    tgt = ganged ? gangedBy.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b)) : aiPickTarget(who),
    opp = gs[tgt];
  const smart = aiDifficulty === 'normal';
  const oppWard = hasWard(opp),
    oppBuffs = buffsOf(opp).length,
    myCurses = cleansableCurses(me).length;
  // Meditate when short of mana, more readily when the foe can't afford a strike or my ward, buffs
  // and curses are doing the work for me — and less when I'm close to dying
  // Income drains shrink the gain, and Candle burns a wizard who meditates
  const medGain = meditateGain(who);
  // Agony bites anything but a Meditate: rest through it whenever allowed (not two rounds running).
  // Even a light Agony is worth it — the rest dodges the hit and banks mana (tested in the sim)
  // (only an escapable one: Curse of the Years bites a Meditate too)
  const agonyOn = effectsOf(me, 'agony').find(e => !agonyBites(who, { cat: 'meditate' }, e));
  if (agonyOn && canMeditate(who) && _rng() < (smart ? 0.7 : 0.35))
    return { type: 'el', cat: 'meditate', ok: true };
  // Combo lines for a kit built around Vanish (Ponder): see aiComboPick
  const comboPick = smart ? aiComboPick(who, tgt) : null;
  if (comboPick) return comboPick;
  // Fortress wizards (aiWard "fortress" in characters.json): ward, seal it, layer over it (a Bulwark), seal again
  const fort = foesOf(who).every(isFighter) ? null : aiFortress(who, smart); // no fortress against blows
  if (fort) return fort;
  if (canMeditate(who) && medGain > 0 && me.mana < elemCost(who, 'damage', 2)) {
    let p = ((me.mana < elemCost(who, 'damage', 1) ? 0.4 : 0.2) * medGain) / MEDITATE.gain;
    if (!foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 1))) p += 0.3;
    if (hasWard(me) && me.shieldHp >= 15) p += 0.15;
    p += Math.min(0.2, 0.1 * (buffsOf(me).length + cursesOf(opp).length));
    if (me.hp < me.maxHp * 0.3) p *= 0.5;
    if (effectsOf(me, 'candle').length) p *= smart ? 0.2 : 0.5;
    if (!smart) p *= 0.6;
    if (_rng() < p) return { type: 'el', cat: 'meditate', ok: true };
  }
  const w = { damage: 1.0, protect: 0.55, dispel: 0.08 };
  // Seal a ward that isn't sealed yet: more readily over a layered stack (a seal on each is the
  // whole point), when hurt (the ward is all that stands between me and the foe), and on a big ward.
  // No discount for a foe who can afford a Greater dispel: the seal soaks sealSoak of it.
  if (sealTargetable(who) && me.shieldHp >= WARD_SEAL_AI_HP) {
    w.seal = WARD_SEAL_AI * (smart ? 1 : 0.5);
    if (smart && wardLayers(me) > 1) w.seal += 0.3;
    if (smart && me.hp < me.maxHp * 0.5) w.seal += 0.3;
    if (wardTotal(me) >= 45) w.seal += 0.2;
  }
  // Untimed buffs never wear off by themselves, so stripping them is worth more
  const buffPull = Math.min(3, buffsOf(opp).filter(e => e.rounds == null).length) * (smart ? 0.25 : 0.1);
  // A foe's ward only stops its own kind: with a hole (a kind I can strike with that it doesn't cover), strike
  const oppHole = oppWard && !skinOn(opp); // blows walk through a ward unless they've a skin
  if (oppWard && !(smart && oppHole)) {
    w.dispel = (smart ? 1.7 : 1.0) + buffPull;
    w.damage = 0.5;
  } else if (oppWard) {
    w.dispel = 0.6 + buffPull;
  }
  // A guarded stack (Stack Guard) only yields to a Greater dispel: strike it instead unless I can afford one
  const guardedFoe = smart && oppWard && stackGuarded(opp);
  if (guardedFoe && elemCost(who, 'dispel', 3) > me.mana) {
    w.dispel = 0.15 + buffPull * 0.5;
    w.damage = 1.0;
  } else if (oppBuffs) w.dispel += (smart ? 0.9 : 0.4) + buffPull * 2;
  if (myCurses) w.dispel += 0.5;
  // Cash in a pending strike boost (Empower, Galvanize, Frenzy, Arcane Weave)
  const boost = me.effects.find(e => e.type === 'empower' || e.type === 'frenzy' || e.type === 'weave');
  if (boost) w.damage += 0.9;
  // Infernal Mantle burns through wards until it's used (or dispelled): strike now
  const mantle = me.effects.find(e => e.pierce);
  if (mantle) w.damage += smart ? 1.5 : 0.6;
  // Curse-casters open the Dispel wheel for their hexes, not only to break wards
  const hexes = sigSpells(who, 'dispel').filter(
    sp => sp.el.kind === 'curse' && !sigBlocked(who, sp, 1) && aiSigSensible(who, sp, tgt)
  ).length;
  if (hexes) w.dispel += (smart ? 0.35 : 0.2) * hexes;
  // Called shots (Enthral) are easiest while my ward invites a dispel, or a Spellbind already steers their pick
  const callShot =
    smart &&
    sigSpells(who, 'dispel').some(
      sp =>
        sp.el.effect &&
        sp.el.effect.type === 'enthral' &&
        !sigBlocked(who, sp, 1) &&
        aiSigSensible(who, sp, tgt)
    );
  if (callShot && (hasWard(me) || effectsOf(opp, 'spellbind').length)) w.dispel += 0.5;
  // The foe has Vanished: strikes at them only miss, so dispel it or do something else
  if (effectsOf(opp, 'absorbNext').some(e => e.keep)) {
    w.damage *= smart ? 0.2 : 0.6;
    w.dispel += smart ? 0.6 : 0.2;
  }
  // With ward boost on, a worn ward (under WARD_BOOST_AI_HP) is worth topping up rather than left alone
  // With layers, a healthy ward with room for another layer still invites one (WARD_LAYER_AI)
  const roomForLayer = layersOfKind(me, 'magic') < WARD_RULES.layers;
  if (wardHpOfKind(me, 'magic') >= (WARD_RULES.boost ? WARD_BOOST_AI_HP : 15)) {
    w.protect = roomForLayer ? WARD_LAYER_AI : 0.2;
    // a stack with no ward against one kind of the foe's damage: cover it
    if (smart && roomForLayer && !hasWardOfKind(me, 'magic')) w.protect += 0.4;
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
  // Siphon a foe who has saved up: the steal can leave them short of the spell they saved for
  const siphon = sigSpells(who, 'dispel').find(
    sp => sp.el.action && sp.el.action.type === 'siphon' && !sigBlocked(who, sp, 1)
  );
  const siphonNow = smart && siphon && opp.mana >= elemCost(tgt, 'damage', 3) && me.mana <= MAX_MANA - 3;
  if (siphonNow) w.dispel += 0.6;
  // Last round of my miss/dodge cover: spend it on a Siphon or a strike — the foe's strike would be wasted
  const cover = me.effects.filter(e => e.type === 'dodge' || (e.type === 'absorbNext' && !e.keep));
  // Vanished: a strike would reveal me, so siphon, ward up or rest instead
  // Strike from hiding: picks are secret, and a foe facing a Vanish rarely picks a strike, so the reveal
  // seldom costs anything (strikeLast: only in the Vanish's last round; strikeAny: any round of it)
  const veilOn = effectsOf(me, 'absorbNext').find(e => e.keep);
  const hideStrike =
    smart &&
    veilOn &&
    (!COMBO_LINES ||
      COMBO_LINES.includes('strikeAny') ||
      (COMBO_LINES.includes('strikeLast') && veilOn.rounds <= 1));
  if (hideStrike) w.damage += 0.8;
  else if (veilOn) {
    w.damage *= smart ? 0.3 : 0.7;
    w.dispel += smart ? 0.4 : 0.1;
  }
  if (smart && cover.length && cover.every(e => e.rounds === 1)) {
    w.protect *= 0.3;
    w.damage += 0.5;
    if (siphon) w.dispel += 0.6;
  }
  // Keep a screen of skeletons up; batter through the foe's (dispels can't touch them)
  const guardSp = guardSpell(who),
    myGuards = guardCount(me),
    oppGuards = guardCount(opp);
  if (guardSp && guardLow(who)) w.protect += smart ? 1.2 : 0.6;
  if (oppGuards) {
    w.damage += (smart ? 0.25 : 0.1) * oppGuards;
    if (!oppWard) w.dispel *= 0.5;
  }
  if (ganged) {
    w.protect += hasWard(me) && me.shieldHp >= 25 ? 0.4 : 1.2;
    w.damage *= 0.8;
  }
  // An encounter: every foe is a fighter, all blows, so magic wards and seals are wasted. Protection means
  // Steelhide (kept topped up), a body screen, a non-ward signature (Blink, Stonesoul…) or a Guard
  const allBlows = smart && foesOf(who).every(isFighter);
  if (allBlows) {
    const skinWant = canSkin(who) && skinWorn(who, 0.5);
    delete w.seal;
    w.protect = skinWant ? AI_ENCOUNTER.skin : AI_ENCOUNTER.protect;
    if (bladeFoes(who).length && wardHpOfKind(me, 'magic') < AI_ENCOUNTER.bladeWardHp)
      w.protect += AI_ENCOUNTER.bladeWard;
    if (guardSp && guardLow(who)) w.protect += 1.2;
    if (me.hp < me.maxHp * 0.35) w.protect += 0.3;
    w.dispel = myCurses ? 0.5 : hexes ? 0.25 * hexes : 0;
  }
  if (seatCfg(who).aiBrawler) {
    w.damage += AI_BRAWLER.damageW;
    w.protect += AI_BRAWLER.protectW;
    if (!effectsOf(me, 'forgefist').length) w.protect += 0.5;
  }
  const free = hasFreeSpell(who);
  if (free) w.damage += 1.2; // a free spell: make it a big strike
  // Siren's Veil (Thessaly): turn to it when foes are coming for her and there's someone else on her side to look at
  if (smart && w.protect > 0 && !effectsOf(me, 'veil').length && alliesOf(who).length) {
    const g = ELEMENTS.map(e => ({ e: e.id, s: slotAt(who, 'protect', e.id) })).find(
      x => x.s && x.s.kind === 'sig' && x.s.sp.el.effect && x.s.sp.el.effect.type === 'veil'
    );
    if (g && sectorOk(who, 'protect', g.e, 1) && sigCost(who, g.s.sp, 1) <= me.mana) {
      const aimed = (me.aimHistory || []).slice(-1)[0] || 0;
      if (aimed) w.protect += AI_VEIL.aimed * aimed;
    }
  }
  // Bewitched: my next strike would hit me, so don't strike — cleanse it, or play around it
  if (effectsOf(me, 'bewitch').length) {
    w.damage *= smart ? 0.15 : 0.6;
    w.dispel += smart ? 0.8 : 0.3;
  }
  const cats = Object.keys(w).filter(c => (c === 'seal' ? canSeal(who) : elemCanPick(who, c)) && w[c] > 0);
  if (!cats.length) return { type: 'el', cat: 'pass', ok: true };
  let r = _rng() * cats.reduce((sum, c) => sum + w[c], 0),
    cat = cats[0];
  for (const c of cats) {
    r -= w[c];
    if (r <= 0) {
      cat = c;
      break;
    }
  }
  const ok = _rng() < (smart ? 0.9 : 0.78);
  if (cat === 'seal')
    return { type: 'el', cat: 'protect', elem: me.shieldType, tier: 1, self: true, target: who, ok };
  if (allBlows && cat === 'protect') {
    const ep = aiEncounterProtect(who, tgt, ok);
    if (ep) return ep;
  }
  const physAct = aiPhysAction(who, cat, tgt, smart);
  if (physAct) return physAct;
  // Aiming at a wizard who can phase: if they usually do, hold off — hit someone else, or ward up instead
  let aimTgt = tgt;
  if (PHASE.smartAI && phaseReady(tgt) && (cat === 'damage' || cat === 'dispel')) {
    const ts = gs[tgt],
      rate = ((ts.phaseUses || 0) + 0.5) / ((ts.phaseChances || 0) + 4);
    if (_rng() < rate * (smart ? 1.5 : 0.7)) {
      const others = foesOf(who).filter(f => f !== tgt && !phaseReady(f));
      if (others.length) aimTgt = others.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b));
      else if (elemCanPick(who, 'protect')) cat = 'protect';
    }
  }

  // Each sector of the wheel is a plain element or one of this character's signature spells (the hide,
  // Cleanse and Seal sectors are weighed above, through their own picks)
  const sectors = ELEMENTS.map(e => ({ elem: e.id, slot: slotAt(who, cat, e.id) }))
    .filter(x => (!x.slot || x.slot.kind === 'sig') && sectorOk(who, cat, x.elem, 1))
    .map(x => ({ elem: x.elem, sp: x.slot ? x.slot.sp : null }));
  let plain = sectors.filter(x => !x.sp);
  let sigs = sectors.filter(x => x.sp && aiSigSensible(who, x.sp, tgt));
  if (allBlows && cat === 'protect') {
    // no magic wards against fighters: keep only signatures that help against blows
    plain = [];
    sigs = sigs.filter(
      x =>
        x.sp.el.kind !== 'ward' &&
        !x.sp.el.ward &&
        !(x.sp.el.effect && (x.sp.el.effect.magicOnly || x.sp.el.effect.type === 'counter'))
    );
    if (!sigs.length) return { type: 'el', cat: 'protect', act: 'guard', target: tgt, ok: true };
  }
  const cleanseOk = cat === 'dispel' && myCurses && canCleanse(who, 1);
  // Cleanse at the ring that clears what's on us (1 / 2 / all), or the biggest we can afford
  const cleanse = () => {
    let tier = smart ? Math.min(3, cursesOf(me).length) : 1;
    while (tier > 1 && elemCost(who, 'dispel', tier) > me.mana) tier--;
    return { type: 'el', cat, elem: slotOf(who, 'cleanse'), tier, self: true, target: who, ok };
  };
  if (cleanseOk && ((smart && effectsOf(me, 'bewitch').length) || (!oppWard && !oppBuffs)) && _rng() < 0.7)
    return cleanse();
  // Combos: a pending miss behind a dodge survives the strikes it dodges (Blink, then Vanish),
  // and a buff that raises a ward shields the buffs already up from Dispel (Vanish, then Blink)
  const sigWeight = sp => {
    if (!smart) return 1;
    const e = sp.el.effect || {};
    let v = 1;
    if (e.type === 'absorbNext' && !e.keep && effectsOf(me, 'dodge').length) v += 2;
    if (sp.el.ward && buffsOf(me).length && !hasWard(me)) v += 2;
    if (e.type === 'warding' && hasWard(me) && !effectsOf(me, 'warding').length) v += 2;
    if (ELEM_WARD_ROUNDS && e.extend && hasWard(me)) v += 2; // Ward holds a standing ward up longer
    if (sp === siphon && (siphonNow || cover.length)) v += 2;
    if (e.type === 'enthral' && (hasWard(me) || effectsOf(opp, 'spellbind').length)) v += 2;
    if (e.type === 'danse') v += guardCount(me); // more dancers, more worth it
    // Siren's Veil: worth it once foes are coming for her, or she's worse off than an ally they could go for instead
    if (e.type === 'veil') {
      const mine = me.hp / me.maxHp;
      if (gangers.length || alliesOf(who).some(a => gs[a].hp / gs[a].maxHp > mine + 0.1)) v += 2;
    }
    // Infernal Gate: worth opening when the foe can afford to strike; with the Mantle on, hit hardest
    if (e.type === 'gate' && foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 2))) v += 1.5;
    if (mantle && sp.el.kind === 'strike') v += (sp.el.power || 0) >= 20 ? 3 : 1;
    return v;
  };
  const combo = sigs.some(x => sigWeight(x.sp) > 1);
  let choice = null;
  // A plain dispel with no ward or buff to hit does nothing: cast a curse instead when there's one to cast
  const idleDispel = cat === 'dispel' && !oppWard && !oppBuffs;
  const guardSec = cat === 'protect' && guardLow(who) && sigs.find(x => x.sp === guardSp);
  // Danse Macabre: set the dead dancing while there are dancers — more readily the more there are
  const danseSec =
    cat === 'protect' && myGuards > 0 && sigs.find(x => x.sp.el.effect && x.sp.el.effect.type === 'danse');
  if (danseSec && _rng() < (smart ? 0.35 + 0.15 * myGuards : 0.25)) choice = danseSec;
  else if (guardSec && _rng() < (smart ? 0.85 : 0.5)) choice = guardSec;
  else if (sigs.length && (!plain.length || idleDispel || _rng() < (smart ? (combo ? 0.8 : 0.45) : 0.3))) {
    let r = _rng() * sigs.reduce((a, x) => a + sigWeight(x.sp), 0);
    choice = sigs.find(x => (r -= sigWeight(x.sp)) <= 0) || sigs[0];
  } else if (plain.length) {
    const pickFrom = list => list[Math.floor(_rng() * list.length)];
    const has = id => plain.find(x => x.elem === id);
    choice = pickFrom(plain);
    if (cat === 'dispel' && oppWard && has(opposedElem(opp.shieldType)) && _rng() < (smart ? 0.8 : 0.4))
      choice = has(opposedElem(opp.shieldType));
    // Strike with whichever element the foe's ward takes more from
    if (cat === 'damage' && oppWard && smart) {
      // A ward stops only its own kind: strike through a hole if there is one
      const holeP = !hasWardOfKind(opp, 'physical'),
        holeM = !hasWardOfKind(opp, 'magic');
      const phys = plain.filter(x => strikeKind(x) === 'physical'),
        mag = plain.filter(x => strikeKind(x) !== 'physical');
      if (holeP && phys.length && _rng() < 0.85) choice = pickFrom(phys);
      else if (holeM && mag.length && _rng() < 0.85) choice = pickFrom(mag);
      else {
        const best = plain.filter(x => x.elem === opposedElem(opp.shieldType)); // the ward's opposite unravels it
        if (best.length) choice = pickFrom(best);
      }
    }
    if (cat === 'protect') {
      const roll = _rng();
      // A ward whose opposite the foe can't cast can't be unravelled by them; else avoid the one they just used
      const safe = plain.filter(x => foesCantCast(who, opposedElem(x.elem)));
      if (safe.length && roll < (smart ? 0.7 : 0.25)) choice = pickFrom(safe);
      else if (opp.lastElem && roll < (smart ? 0.8 : 0.4)) {
        const off = plain.filter(x => opposedElem(x.elem) !== opp.lastElem);
        if (off.length) choice = pickFrom(off);
      }
      // Layered wards, step 1: top up my own ward rather than throw it away — unless the foe just
      // used its element (they're set up to unravel it)
      // With room for another layer and a healthy ward, a new element (the pick above) layers instead
      const same = WARD_RULES.boost && hasWard(me) && has(me.shieldType);
      const layering =
        layersOfKind(me, 'magic') < WARD_RULES.layers && wardHpOfKind(me, 'magic') >= WARD_BOOST_AI_HP;
      if (layering && choice && choice.elem === me.shieldType) {
        const off = plain.filter(x => x.elem !== me.shieldType);
        if (off.length) choice = pickFrom(off);
      } else if (
        same &&
        !layering &&
        opp.lastElem !== opposedElem(me.shieldType) &&
        _rng() < (smart ? 0.75 : 0.4)
      )
        choice = same;
      // Physical or magic: raise (or layer) the kind of ward the foe's damage calls for
      if (smart && choice && !(choice === same && !layering)) {
        const want = aiWantWardKind(who, tgt);
        if (wardKind(choice.elem) !== want) {
          const alt = plain.filter(x => wardKind(x.elem) === want && !(layering && x.elem === me.shieldType));
          if (alt.length) choice = pickFrom(alt);
        }
      }
    }
  } else if (sectors.length) choice = sectors[Math.floor(_rng() * sectors.length)]; // anything beats waiting
  if (cat === 'damage' && boost && boost.elem) {
    const s = sectors.find(x => x.elem === boost.elem);
    if (s) choice = s;
  }
  if (!choice && cleanseOk) return cleanse();
  // a wizard who hasn't learnt this wheel's magic (the hero's held-back sparring partners) uses its Action
  if (!choice)
    return knownOf(who) && ACTIONS[cat]
      ? { type: 'el', cat, act: ACTIONS[cat].id, target: tgt, ok: true }
      : { type: 'el', cat: 'pass', ok: true };

  let tier = 3;
  while (tier > 1 && !sectorOk(who, cat, choice.elem, tier)) tier--;
  // Sometimes hold mana back — but not when ganged up on: big wards, and Greater strikes that hit them all
  // A sealed ward: with sealBlocks, any dispel only breaks the seal, so break it with the cheapest ring
  // that's strong enough; without, only a Greater one gets through, so don't hold back
  const sealedFoe = cat === 'dispel' && smart && opp.wardSealed && !choice.sp;
  if (cat === 'dispel' && guardedFoe && !choice.sp && sectorOk(who, cat, choice.elem, 3)) tier = 3; // only a Greater one gets through
  if (sealedFoe && WARD_RULES.sealBlocks) {
    const p = ELEM_CATS.dispel.power,
      t = [1, 2, 3].find(t => p[t - 1] >= (WARD_RULES.sealSoak || 0) && sectorOk(who, cat, choice.elem, t));
    if (t) tier = t;
  } else if (
    tier > 1 &&
    !free &&
    !(sealedFoe && tier === 3) &&
    !(guardedFoe && cat === 'dispel' && tier === 3) &&
    !(ganged && cat !== 'dispel') &&
    _rng() < 0.4
  )
    tier--;
  // Control's inner ring only stops the foe: if it has friends to turn on, reach for the ring that turns it,
  // a ring further for every ring of the foe's resistance (controlResist), as far as she can
  const ctlSp = choice.sp && choice.sp.el.effect && choice.sp.el.effect.type === 'control';
  if (ctlSp) {
    const want = Math.min(3, (alliesOf(aimTgt).length ? 2 : 1) + controlResist(aimTgt));
    for (let t = want; t > tier; t--)
      if (sectorOk(who, cat, choice.elem, t) && sigCost(who, choice.sp, t) <= gs[who].mana) {
        tier = t;
        break;
      }
  }
  const elem = choice.elem;
  const pick = choice.sp
    ? { type: 'el', cat, elem, tier, sig: choice.sp.id, target: aimTgt, ok }
    : { type: 'el', cat, elem, tier, self: false, target: aimTgt, ok };
  if (choice.sp && choice.sp.el.effect && choice.sp.el.effect.type === 'enthral')
    pick.call = aiEnthralCall(who, aimTgt, smart);
  // Team games: shield a team-mate who's worse off — lower on HP, unwarded, or the one the foes went for
  if (cat === 'protect' && canShareProtection(who, pick)) {
    const need = w =>
      gs[w].hp / gs[w].maxHp -
      (hasWard(gs[w]) ? 0.2 : 0) -
      (((gs.focus && gs.focus[w]) || []).length >= 2 ? 0.25 : 0);
    const mate = alliesOf(who)
      .filter(a => need(a) < need(who) - 0.15)
      .sort((a, b) => need(a) - need(b))[0];
    if (mate && _rng() < (smart ? 0.75 : 0.4)) pick.ally = mate;
  }
  return pick;
}

// Returns committed action object for AI without executing — used by simultaneous resolution
function aiChooseSync(who) {
  if (trainingMode && !trainingAI) return { type: 'el', cat: 'pass', ok: true };
  return elemAIChoose(who);
}
