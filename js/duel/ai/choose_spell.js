// Which spell a wizard casts from the wheel it has settled on: its target, the sector, then the ring.
// `c` is described in wizard.js. A sector is {elem, sp}: a plain spell of its element, or the signature
// spell sp that sits there.

function aiSpellPick(c, wheel, ok) {
  const { who, me, smart, oppWard, oppBuffs } = c,
    { cat, aim } = aiAroundPhase(c, wheel),
    { sectors, plain, sigs } = aiSectors(c, cat);
  if (c.allBlows && cat === 'protect' && !sigs.length)
    return { type: 'el', cat: 'protect', act: 'guard', target: c.tgt, ok: true };

  const canClear = cat === 'dispel' && c.myCurses && canCleanse(who, 1);
  if (canClear && ((smart && effectsOf(me, 'bewitch').length) || (!oppWard && !oppBuffs)) && _rng() < 0.7)
    return aiCleansePick(c, ok);

  const choice = aiChooseSector(c, cat, sectors, plain, sigs);
  if (!choice && canClear) return aiCleansePick(c, ok);
  // a wizard who hasn't learnt this wheel's magic (the hero's held-back sparring partners) uses its Action
  if (!choice)
    return knownOf(who) && ACTIONS[cat]
      ? { type: 'el', cat, act: ACTIONS[cat].id, target: c.tgt, ok: true }
      : { type: 'el', cat: 'pass', ok: true };

  const { elem, sp } = choice,
    tier = aiChooseRing(c, cat, choice, aim),
    pick = sp
      ? { type: 'el', cat, elem, tier, sig: sp.id, target: aim, ok }
      : { type: 'el', cat, elem, tier, self: false, target: aim, ok };
  if (sigEffect(sp) === 'enthral') pick.call = aiEnthralCall(who, aim, smart);
  if (cat === 'protect' && canShareProtection(who, pick)) {
    const mate = aiMateInNeed(who);
    if (mate && _rng() < (smart ? 0.75 : 0.4)) pick.ally = mate;
  }
  return pick;
}

// A signature's effect type (undefined for a plain spell, or a signature with none)
function sigEffect(sp) {
  return sp && sp.el.effect ? sp.el.effect.type : undefined;
}

// Aiming at a wizard who can phase: if they usually do, hold off — hit someone else, or ward up instead
function aiAroundPhase({ who, tgt, smart }, cat) {
  if (!PHASE.smartAI || !phaseReady(tgt) || (cat !== 'damage' && cat !== 'dispel')) return { cat, aim: tgt };
  const ts = gs[tgt],
    rate = ((ts.phaseUses || 0) + 0.5) / ((ts.phaseChances || 0) + 4);
  if (_rng() >= rate * (smart ? 1.5 : 0.7)) return { cat, aim: tgt };
  const others = foesOf(who).filter(f => f !== tgt && !phaseReady(f));
  if (others.length) return { cat, aim: aiWeakestOf(others) };
  return { cat: elemCanPick(who, 'protect') ? 'protect' : cat, aim: tgt };
}

// What it could cast: the wheel's sectors, its plain ones, and the signatures worth casting now (the hide,
// Cleanse and Seal sectors are weighed through their own picks)
function aiSectors({ who, tgt, allBlows }, cat) {
  const sectors = ELEMENTS.map(e => ({ elem: e.id, slot: slotAt(who, cat, e.id) }))
    .filter(x => (!x.slot || x.slot.kind === 'sig') && sectorOk(who, cat, x.elem, 1))
    .map(x => ({ elem: x.elem, sp: x.slot ? x.slot.sp : null }));
  const plain = sectors.filter(x => !x.sp),
    sigs = sectors.filter(x => x.sp && aiSigSensible(who, x.sp, tgt));
  if (!allBlows || cat !== 'protect') return { sectors, plain, sigs };
  // no magic wards against fighters: keep only signatures that help against blows
  const helps = ({ sp: { el } }) =>
    el.kind !== 'ward' && !el.ward && !(el.effect && (el.effect.magicOnly || el.effect.type === 'counter'));
  return { sectors, plain: [], sigs: sigs.filter(helps) };
}

// Cleanse at the ring that clears what's on us (1 / 2 / all), or the biggest we can afford
function aiCleansePick({ who, me, smart }, ok) {
  let tier = smart ? Math.min(3, cursesOf(me).length) : 1;
  while (tier > 1 && elemCost(who, 'dispel', tier) > me.mana) tier--;
  return { type: 'el', cat: 'dispel', elem: slotOf(who, 'cleanse'), tier, self: true, target: who, ok };
}

// ── The sector ──

function aiChooseSector(c, cat, sectors, plain, sigs) {
  const choice = aiSigChoice(c, cat, plain, sigs) || aiPlainOrAny(c, cat, sectors, plain);
  // a boost to one element: strike with that one
  const boosted = cat === 'damage' && c.boost && c.boost.elem;
  return (boosted && sectors.find(x => x.elem === c.boost.elem)) || choice;
}

// A signature, if it fancies one over a plain spell
function aiSigChoice(c, cat, plain, sigs) {
  const { who, smart, myGuards } = c;
  // Danse Macabre: set the dead dancing while there are dancers — more readily the more there are
  const danse = cat === 'protect' && myGuards > 0 && sigs.find(x => sigEffect(x.sp) === 'danse');
  if (danse && _rng() < (smart ? 0.35 + 0.15 * myGuards : 0.25)) return danse;
  const guard = cat === 'protect' && guardLow(who) && sigs.find(x => x.sp === c.guardSp);
  if (guard && _rng() < (smart ? 0.85 : 0.5)) return guard;
  if (!sigs.length) return null;
  // A plain dispel with no ward or buff to hit does nothing: cast a curse instead when there's one to cast
  const idleDispel = cat === 'dispel' && !c.oppWard && !c.oppBuffs,
    combo = sigs.some(x => aiSigWeight(c, x.sp) > 1);
  if (plain.length && !idleDispel && _rng() >= (smart ? (combo ? 0.8 : 0.45) : 0.3)) return null;
  let r = _rng() * sigs.reduce((sum, x) => sum + aiSigWeight(c, x.sp), 0);
  return sigs.find(x => (r -= aiSigWeight(c, x.sp)) <= 0) || sigs[0];
}

// How much it wants one signature against its others (1 is nothing special about it now)
function aiSigWeight(c, sp) {
  const { who, me, opp, smart } = c;
  if (!smart) return 1;
  const e = sp.el.effect || {};
  let v = 1;
  // Combos: a pending miss behind a dodge survives the strikes it dodges (Blink, then Vanish),
  // and a buff that raises a ward shields the buffs already up from Dispel (Vanish, then Blink)
  if (e.type === 'absorbNext' && !e.keep && effectsOf(me, 'dodge').length) v += 2;
  if (sp.el.ward && buffsOf(me).length && !hasWard(me)) v += 2;
  if (e.type === 'warding' && hasWard(me) && !effectsOf(me, 'warding').length) v += 2;
  if (ELEM_WARD_ROUNDS && e.extend && hasWard(me)) v += 2; // Ward holds a standing ward up longer
  if (sp === c.siphon && (c.siphonNow || c.cover.length)) v += 2;
  if (e.type === 'enthral' && (hasWard(me) || effectsOf(opp, 'spellbind').length)) v += 2;
  if (e.type === 'danse') v += c.myGuards; // more dancers, more worth it
  // Siren's Veil: worth it once foes are coming for her, or she's worse off than an ally they could go for
  if (e.type === 'veil') {
    const mine = me.hp / me.maxHp;
    if (c.gangers.length || alliesOf(who).some(a => gs[a].hp / gs[a].maxHp > mine + 0.1)) v += 2;
  }
  // Infernal Gate: worth opening when the foe can afford to strike; with the Mantle on, hit hardest
  if (e.type === 'gate' && foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 2))) v += 1.5;
  if (c.mantle && sp.el.kind === 'strike') v += (sp.el.power || 0) >= 20 ? 3 : 1;
  return v;
}

function aiOneOf(list) {
  return list[Math.floor(_rng() * list.length)];
}

// A plain spell in the element that suits; with none, anything beats waiting
function aiPlainOrAny(c, cat, sectors, plain) {
  if (!plain.length) return sectors.length ? aiOneOf(sectors) : null;
  const any = aiOneOf(plain);
  if (cat === 'dispel') return aiDispelElem(c, plain) || any;
  if (cat === 'damage') return aiStrikeElem(c, plain) || any;
  return aiWardElem(c, plain, any);
}

// A ward's opposite element unravels it
function aiDispelElem({ opp, oppWard, smart }, plain) {
  const opposite = oppWard && plain.find(x => x.elem === opposedElem(opp.shieldType));
  return opposite && _rng() < (smart ? 0.8 : 0.4) ? opposite : null;
}

// Strike with whichever element the foe's ward takes more from. A ward stops only its own kind: strike
// through a hole if there is one
function aiStrikeElem({ opp, oppWard, smart }, plain) {
  if (!oppWard || !smart) return null;
  const phys = plain.filter(x => strikeKind(x) === 'physical'),
    magic = plain.filter(x => strikeKind(x) !== 'physical');
  if (!hasWardOfKind(opp, 'physical') && phys.length && _rng() < 0.85) return aiOneOf(phys);
  if (!hasWardOfKind(opp, 'magic') && magic.length && _rng() < 0.85) return aiOneOf(magic);
  const best = plain.filter(x => x.elem === opposedElem(opp.shieldType));
  return best.length ? aiOneOf(best) : null;
}

function aiWardElem({ who, me, opp, tgt, smart }, plain, any) {
  let choice = any;
  const roll = _rng();
  // A ward whose opposite the foe can't cast can't be unravelled by them; else avoid the one they just used
  const safe = plain.filter(x => foesCantCast(who, opposedElem(x.elem)));
  if (safe.length && roll < (smart ? 0.7 : 0.25)) choice = aiOneOf(safe);
  else if (opp.lastElem && roll < (smart ? 0.8 : 0.4)) {
    const off = plain.filter(x => opposedElem(x.elem) !== opp.lastElem);
    if (off.length) choice = aiOneOf(off);
  }
  // With room for another layer over a healthy ward, a new element layers. Otherwise top up my own ward
  // rather than throw it away — unless the foe just used its element (they're set up to unravel it)
  const same = WARD_RULES.boost && hasWard(me) && plain.find(x => x.elem === me.shieldType),
    layering = layersOfKind(me, 'magic') < WARD_RULES.layers && wardHpOfKind(me, 'magic') >= WARD_BOOST_AI_HP;
  if (layering && choice.elem === me.shieldType) {
    const off = plain.filter(x => x.elem !== me.shieldType);
    if (off.length) choice = aiOneOf(off);
  } else if (
    same &&
    !layering &&
    opp.lastElem !== opposedElem(me.shieldType) &&
    _rng() < (smart ? 0.75 : 0.4)
  )
    choice = same;
  // Physical or magic: raise (or layer) the kind of ward the foe's damage calls for
  if (smart && (choice !== same || layering)) {
    const want = aiWantWardKind(who, tgt);
    if (wardKind(choice.elem) !== want) {
      const alt = plain.filter(x => wardKind(x.elem) === want && !(layering && x.elem === me.shieldType));
      if (alt.length) choice = aiOneOf(alt);
    }
  }
  return choice;
}

// ── The ring, and who a ward goes on ──

function aiChooseRing(c, cat, { elem, sp }, aim) {
  const { who, me, opp, smart } = c,
    can = t => sectorOk(who, cat, elem, t);
  let tier = 3;
  while (tier > 1 && !can(tier)) tier--;
  const plainDispel = cat === 'dispel' && !sp;
  if (plainDispel && c.guardedFoe && can(3)) tier = 3; // only a Greater one gets through
  // A sealed ward: with sealBlocks, any dispel only breaks the seal, so break it with the cheapest ring
  // that's strong enough; without, only a Greater one gets through, so don't hold back
  const sealedFoe = plainDispel && smart && opp.wardSealed;
  if (sealedFoe && WARD_RULES.sealBlocks) {
    const power = ELEM_CATS.dispel.power;
    tier = [1, 2, 3].find(t => power[t - 1] >= (WARD_RULES.sealSoak || 0) && can(t)) || tier;
  } else if (
    // Sometimes hold mana back — but not when ganged up on: big wards, and Greater strikes that hit them all
    tier > 1 &&
    !c.free &&
    !(sealedFoe && tier === 3) &&
    !(c.guardedFoe && cat === 'dispel' && tier === 3) &&
    !(c.ganged && cat !== 'dispel') &&
    _rng() < 0.4
  )
    tier--;
  // Control's inner ring only stops the foe: if it has friends to turn on, reach for the ring that turns it,
  // a ring further for every ring of the foe's resistance (controlResist), as far as she can
  if (sigEffect(sp) === 'control') {
    const want = Math.min(3, (alliesOf(aim).length ? 2 : 1) + controlResist(aim));
    for (let t = want; t > tier; t--) if (can(t) && sigCost(who, sp, t) <= me.mana) return t;
  }
  return tier;
}

// Team games: shield a team-mate who's worse off — lower on HP, unwarded, or the one the foes went for
function aiMateInNeed(who) {
  const need = w =>
    gs[w].hp / gs[w].maxHp -
    (hasWard(gs[w]) ? 0.2 : 0) -
    (((gs.focus && gs.focus[w]) || []).length >= 2 ? 0.25 : 0);
  return alliesOf(who)
    .filter(a => need(a) < need(who) - 0.15)
    .sort((a, b) => need(a) - need(b))[0];
}
