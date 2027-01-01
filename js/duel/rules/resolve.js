// Carrying out a pick: paying for it, then the Action, wheel spell or signature itself.

// Every seat pays for its pick as the round begins, before anything resolves: the picks were
// simultaneous, so nobody's mana can be burned or drained before they pay. Sets action.outcome.
function payForAction(who, action) {
  const st = gs[who];
  const ent = takeEffect(st, 'enthral');
  if (ent) action.enthral = { call: ent.call, from: ent.from };
  if (action.cat === 'pass') return;
  if (action.cat === 'meditate') {
    st.meditatedRound = gs.round;
    return;
  }
  // Sleep-sap (a thrown vial, POISON): one roll on their next pick, whatever it is; they may nod off
  const sap = takeEffect(st, 'sap');
  if (sap && _rng() < sap.pct) {
    action.outcome = 'sapped';
    st.noddedRound = gs.round; // an opening, for a spelljack
    action.paid = 0;
    st.lastPick = { act: action.act || null, cat: action.cat, target: action.target };
    return;
  }
  const sp = action.sig ? sigById(who, action.sig) : null;
  const cost = action.act
    ? 0
    : action.gift
      ? GIFT_PICKS[action.gift].cost
      : action.skin
        ? skinOf(who).cost
        : action.cat === 'phase'
          ? PHASE.cost
          : isSeal(action)
            ? sealCost(who)
            : sp
              ? sigCost(who, sp, action.tier)
              : elemCost(who, action.cat, action.tier, action.self ? null : action.elem);
  const silence = effectsOf(st, 'silence')[0];
  const risk = action.act ? null : effectsOf(st, 'risk').find(e => e.cat === action.cat); // Frostbite / Dread (spells only)
  if (risk) st.effects = st.effects.filter(e => e !== risk); // one roll, on the next pick it covers
  if (action.act) {
    action.outcome = 'cast';
    action.paid = 0;
  } // an Action is free and needs no casting
  else if (!action.ok) {
    st.mana = Math.max(0, st.mana - 1);
    action.outcome = 'fizzle';
  } else if (silence && _rng() < silence.pct) action.outcome = 'silenced';
  else if (risk && _rng() < risk.pct) {
    action.outcome = 'risked';
    action.riskId = risk.id;
  } else if (cost > st.mana) action.outcome = 'nomana';
  else {
    st.mana -= cost;
    action.outcome = 'cast';
    action.paid = cost;
    // Harry: a harried wizard's next spell goes off a ring weaker than they paid for
    const harried = action.tier && !action.skin && !isSeal(action) && takeEffect(st, 'harry');
    if (harried) {
      if (action.tier > 1) action.tier--;
      addFloat(seatX(who), bH * 0.24, '🪶 Harried', '#c9b8e8', 13);
    }
  }
  st.lastPick = {
    act: action.taunt && action.act === 'guard' ? 'stand' : action.act || null,
    cat: action.cat,
    target: action.target
  }; // what the AI reads next round
  if (ent && action.outcome === 'cast' && action.cat === ent.call && !gs[ent.from].out) {
    const gain = Math.min(action.paid, ent.steal, MAX_MANA - gs[ent.from].mana);
    gs[ent.from].mana += gain;
    action.outcome = 'enthralled';
    action.enthral.gain = gain;
  }
}

function quickSteal(who, action) {
  const a = sigAtTier(sigById(who, action.sig), action.tier).action,
    ts = gs[action.target],
    st = gs[who];
  if (!a || a.type !== 'siphon' || isPhased(action.target)) return;
  const n = Math.min(ts.mana, a.amt);
  ts.mana -= n;
  st.mana = Math.min(MAX_MANA, st.mana + n);
  action.stolen = n;
}

// Agony bites whatever the foe does: casting, failing, waiting or shifting. Meditate is the one
// escape, unless Corruption has spoiled it too. An `inescapable` one (Curse of the Years) bites even then.
function agonyBites(who, action, agony) {
  if (action.cat !== 'meditate' || (agony && agony.inescapable)) return true;
  return effectsOf(gs[who], 'incomeDrain').some(e => e.id === 'corruption');
}

function executeElemental(who, action, cb) {
  if (fieldHooks) fieldHooks.acting(who, action);
  const st = gs[who],
    x = seatX(who);
  if (inGate(who)) {
    combatTimeout(cb, 200);
    return;
  } // stepped through the Infernal Gate: off the field
  const agonies = effectsOf(st, 'agony');
  agonies.forEach(agony => {
    const bite = agony.dmg;
    if (agony.taper) agony.dmg = Math.max(1, agony.dmg - agony.taper); // a tapering curse eases every round, bitten or escaped
    if (st.hp <= 0 || !agonyBites(who, action, agony)) return;
    // The bite hits skeletons and wards first, like any tick (bypassWard on the effect lets it seep past)
    dmgSource = agony.from;
    if (!agony.bypassWard && (hasWard(st) || guardingFor(who).length))
      elemIncoming(who, bite, agony.elem || 'dark', agony.icon, '#9944cc', true);
    else elemFloatDmg(who, bite, agony.icon + ' ' + agony.name, '#9944cc');
    if (TICK_VFX[agony.id]) TICK_VFX[agony.id](x, wizMidY(x));
    else VFX.agony(x);
    dmgSource = who;
  });
  if (agonies.length && st.hp <= 0) {
    combatTimeout(cb, 700);
    return;
  } // Agony knocked them out before they could act
  if (action.controlled && action.cat !== 'pass')
    addFloat(x, bH * 0.24, '🎭 Turns on its own side!', '#ffcc66', 13);
  if (action.enthral) {
    showEnthral(who, action);
    if (action.outcome === 'enthralled') {
      anim(who, 'cast', 600);
      combatTimeout(cb, 1000);
      return;
    }
  }
  if (action.cat !== 'pass') veilPierced(who, action);
  if (action.cat === 'pass') {
    if (action.controlled) addFloat(x, bH * 0.33, '🎭 Stands idle, puppet-still', '#ffcc66', 12);
    else addFloat(x, bH * 0.33, '… Waits', '#aaaacc', 12);
    combatTimeout(cb, 500);
    return;
  }
  if (action.cat === 'meditate') {
    const n = Math.min(meditateGain(who), MAX_MANA - st.mana);
    st.mana += n;
    anim(who, 'cast', 600);
    vfxFountain(x, wizMidY(x), ['#7fb2ff', '#b8d4ff', '#ffffff'], 14, {
      spread: 0.35,
      min: 0.6,
      var: 1.4,
      w: 0.08,
      lift: -0.3,
      sz: 2.5,
      dec: 0.01
    });
    const drains = effectsOf(st, 'incomeDrain')
      .map(e => e.icon)
      .join('');
    addFloat(
      x,
      bH * 0.33,
      '🧘 Meditates' + (n > 0 ? ' +' + n + ' Mana' : '') + (drains ? ' · ' + drains + ' Drained' : ''),
      '#7fb2ff',
      13
    );
    if (calmFight() && seatTeam(who) === 'A' && calmFoe() && !gs[calmFoe()].riled)
      badgerSoothe(calmFoe(), BADGER_CALM.meditate, '🎶 You hum to it');
    // Candle: resting by the flame sets you alight, as warding does
    const candle = effectsOf(st, 'candle')[0];
    if (candle) {
      dmgSource = candle.from;
      elemFloatDmg(who, candle.dmg, '🕯️', '#ff6622');
      VFX.candle(x);
      dmgSource = who;
    }
    combatTimeout(cb, 700);
    return;
  }
  const sp = action.sig ? sigById(who, action.sig) : null;
  // A foe knocked out earlier in the round: the spell goes to another foe instead
  if (action.target && action.target !== who && gs[action.target].out) {
    const t = weakestFoe(who);
    if (t) action.target = t;
  }
  if (action.target && action.target !== who && needsTarget(who, action)) st.lastTarget = action.target;
  if (action.cat === 'phase') {
    addFloat(x, bH * 0.3, '🌀 Phase Shift', '#b8a0e8', 15);
    VFX.vanished(x);
    combatTimeout(cb, 700);
    return;
  }
  // Aimed into the Infernal Gate: it fizzles. A spell that hits every foe goes on to the ones still here.
  if (
    action.outcome === 'cast' &&
    needsTarget(who, action) &&
    action.target !== who &&
    inGate(action.target)
  ) {
    const rest = hitsAllFoes(who, action) ? targetableFoes(who) : [];
    if (rest.length) action.target = rest[0];
    else {
      addFloat(seatX(action.target), bH * 0.3, '🌀 Into the Gate — fizzles', '#ff7733', 14);
      anim(who, 'cast', 600);
      combatTimeout(cb, 700);
      return;
    }
  }
  // Aimed at a wizard who phased out: it misses and they gain what it cost. A Greater strike still hits
  // everyone else, and each phased foe gains their share of its cost.
  if (action.outcome === 'cast' && needsTarget(who, action) && action.target !== who) {
    if (hitsAllFoes(who, action)) {
      const all = foesOf(who),
        ph = all.filter(isPhased);
      ph.forEach(p => {
        addFloat(seatX(p), bH * 0.3, '💨 Phased!', '#b8a0e8', 14);
        phaseGain(p, Math.round((action.paid || 0) / all.length));
        phaseCaught(p);
      });
      if (ph.length === all.length) {
        anim(who, 'cast', 600);
        combatTimeout(cb, 700);
        return;
      }
    } else if (isPhased(action.target)) {
      addFloat(seatX(action.target), bH * 0.3, '💨 Phased!', '#b8a0e8', 14);
      phaseGain(action.target, action.paid || 0);
      phaseCaught(action.target);
      anim(who, 'cast', 600);
      combatTimeout(cb, 700);
      return;
    }
  }

  dmgSource = who;
  // Paid (or not) when the round began — see payForAction
  if (action.outcome === 'fizzle') {
    addFloat(x, bH * 0.33, 'Fizzled!', '#ff8844', 13);
    combatTimeout(cb, 700);
    return;
  }
  if (action.outcome === 'sapped') {
    addFloat(x, bH * 0.33, '💤 Nods off', '#9fb4ff', 13);
    combatTimeout(cb, 800);
    return;
  }
  if (action.outcome === 'silenced') {
    showSilenceBlock(x, bH * 0.33);
    combatTimeout(cb, 900);
    return;
  }
  if (action.outcome === 'risked') {
    showRiskBlock(x, bH * 0.33, action.riskId);
    combatTimeout(cb, 900);
    return;
  }
  if (action.outcome === 'nomana') {
    addFloat(x, bH * 0.33, 'Out of mana!', '#ff8844', 13);
    combatTimeout(cb, 700);
    return;
  }
  if (isSeal(action)) {
    executeSeal(who);
    combatTimeout(cb, 900);
    return;
  }
  anim(who, 'cast', 600);
  st.catCounts[action.cat] = (st.catCounts[action.cat] || 0) + 1; // what Spellbind binds, and what Enthral reads
  if (sp) {
    st.usedSig[sp.id] = true;
    const hpCost = sigAtTier(sp, action.tier).hpCost;
    if (hpCost) elemFloatDmg(who, hpCost, '🩸', '#ff4444');
  }

  if (calmFight() && seatTeam(who) === 'A' && badgerHears(who, action, cb)) return;
  if (action.minion != null) {
    const m = effectsOf(gs[action.target], 'minion').find(e => e.uid === action.minion);
    if (m) {
      executeAtMinion(who, action, m, sp, cb);
      return;
    }
    addFloat(
      seatX(action.target),
      bH * 0.36,
      'Already down — it goes for ' + seatCfg(action.target).name,
      '#cccccc',
      12
    );
    delete action.minion;
  }
  if (action.act) {
    executeAction(who, action, cb);
    return;
  }
  if (action.gift) {
    castGift(who, action);
    combatTimeout(cb, 900);
    return;
  }
  if (action.skin) {
    executeSkin(who, action);
    combatTimeout(cb, 900);
    return;
  }
  const isWard = sp ? sp.el.kind === 'ward' : action.cat === 'protect';
  const candle = effectsOf(st, 'candle')[0];
  if (isWard && candle) {
    dmgSource = candle.from;
    elemFloatDmg(who, candle.dmg, '🕯️', '#ff6622');
    VFX.candle(x);
    dmgSource = who;
  }

  if (sp) executeSignature(who, sp, action, cb);
  else executeWheel(who, action, cb);
}

function executeAction(who, action, cb) {
  if (action.vial) return throwVial(who, action, cb);
  const ph = physOf(who),
    x = seatX(who);
  if (action.taunt) tauntFoes(who);
  if (action.act === 'guard' && action.taunt) {
    combatTimeout(cb, 700);
    return;
  }
  if (action.act === 'guard') {
    // A stance for this round only: no bubble, no layer
    addFloat(
      x,
      bH * 0.3,
      action.line ? '🛡 Holds the line' : action.cover ? '🛡 Protects a friend' : '🛡 Guards',
      '#d8dde8',
      14
    );
    spawnParts(x, wizMidY(who), '#c8d0dc', 6);
    const st = gs[who];
    if (action.potion && st.potions > 0) {
      // a Stillmark potion, drunk behind his guard
      st.potions--;
      const g = gearOf(who) || {};
      addFloat(x, bH * 0.22, '🧪 Drinks a potion', '#88ffcc', 13);
      const h =
        (st.beltHeals && st.beltHeals.shift()) || st.potionHeal || g.potionHeal || HALLOW_GEAR.potionHeal;
      elemHeal(who, Math.round(st.maxHp * h), '🧪');
      if (st.onDrink)
        try {
          st.onDrink(h); // off their belt in Explore
        } catch (e) {}
      vfxFountain(x, wizMidY(who), ['#88ffcc', '#c8fff0'], 10);
    }
    if (action.manaDraught && st.manaDraughts > 0) {
      st.manaDraughts--;
      st.mana = Math.min(MAX_MANA, st.mana + MANA_DRAUGHT);
      addFloat(x, bH * 0.22, '🧪 +' + MANA_DRAUGHT + ' Mana', '#88aaff', 13);
      if (st.onMana)
        try {
          st.onMana();
        } catch (e) {}
      vfxFountain(x, wizMidY(who), ['#88aaff', '#d0dcff'], 10);
    }
    combatTimeout(cb, 600);
    return;
  }
  const tgt = action.target,
    ta = roundAct(tgt);
  if (action.act === 'grapple') {
    const caught = ta && ta.act === 'attack' && ta.target === who;
    if (caught) {
      addFloat(seatX(tgt), bH * 0.3, '🤼 The grapple fails', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (traitOf(tgt) === 'ranged') {
      addFloat(seatX(tgt), bH * 0.3, '🏹 Keeps his distance', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (traitOf(tgt) === 'reach') {
      addFloat(seatX(tgt), bH * 0.3, '🪓 Held off by the halberd', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (isVanished(tgt)) {
      addFloat(seatX(tgt), bH * 0.3, '👻 Grasps at nothing', '#b8a0e8', 12);
      combatTimeout(cb, 700);
      return;
    } // Vanish: nothing to hold
    const full = isGuarding(tgt) || fullGrip(who),
      hard = action.tech === 'takedown' ? TECHS.takedown.mult : 1,
      dmg = Math.max(
        1,
        Math.round(
          ph.atk * (full ? 1 : ACT_RULES.grappleOther) * (gs[who].stirred || 1) * hard * staggered(who)
        )
      );
    lunge(who, 0.2, () => {
      addFloat(
        seatX(tgt),
        bH * 0.3,
        full ? '🤼 Grappled through the guard!' : '🤼 Grappled',
        full ? '#ffd75a' : '#e8dcc0',
        14
      );
      elemIncoming(tgt, dmg, 'earth', '🤼', '#e8dcc0', true, null, true, 0, 'physical', true);
      if (action.tech === 'takedown') pinDown(who, tgt, true);
      spawnParts(seatX(tgt), wizMidY(tgt), '#c8a070', 8);
      venomHit(who, tgt, true);
    });
    combatTimeout(cb, 1000);
    return;
  }
  // Attack: a plain blow (Empower-style strike buffs still apply); harder into someone grappling you
  const intoGrapple = ta && ta.act === 'grapple' && ta.target === who;
  let power = Math.round(ph.atk * (intoGrapple ? ACT_RULES.attackVsGrapple : 1));
  if (action.over && action.stops) power = Math.round(power * perkAt(who, 'mult')); // Overwatch, someone came
  if (knows(who, 'bloodup') && belowHalf(who)) {
    power += BASICS.bloodup.atk;
    addFloat(seatX(who), bH * 0.42, BASICS.bloodup.icon + ' Blood up', '#ff9a8a', 12);
  }
  const tech = TECHS[action.tech];
  if (tech) power = Math.max(1, Math.round(power * tech.mult));
  if (action.tech === 'breaker' && magicOn(tgt)) {
    power = Math.round(power * tech.hit);
    addFloat(seatX(tgt), bH * 0.42, '✴ Spellbreaker', '#bfe6ff', 12);
  }
  if (action.tech === 'brace') addFloat(seatX(tgt), bH * 0.42, '🔱 Onto the point', '#ffd75a', 13);
  const weak = staggered(who);
  if (weak < 1) {
    power = Math.max(1, Math.round(power * weak));
    addFloat(seatX(who), bH * 0.36, '🔨 Staggered', '#c8c0b0', 12);
  }
  if (gs[who].stirred) power = Math.max(1, Math.round(power * gs[who].stirred)); // your badger's favourite element
  const tr = traitOf(who);
  if (tr === 'pack' && gs[tgt] && gs[tgt].hp < gs[tgt].maxHp / 2) {
    power = Math.round(power * FIGHTER_TRAITS.pack.mult);
    addFloat(seatX(tgt), bH * 0.42, '🐺 The pack smells blood', '#d8c8b8', 12);
  }
  if (tr === 'spine' && gs[who].bellowed) power += SPINE_KING.furyAtk;
  if (tr === 'swarm')
    power +=
      FIGHTER_TRAITS.swarm.per *
      PLAYERS.filter(w => w !== who && !gs[w].out && seatTeam(w) === seatTeam(who) && traitOf(w) === 'swarm')
        .length;
  if (intoGrapple) addFloat(seatX(tgt), bH * 0.36, '⚔️ Caught mid-grapple!', '#ffd75a', 13);
  const echo = seatCfg(who).echo;
  if (echo) {
    // An Echo's blow: an inner-ring strike of its element, with that element's own look
    executeWheel(who, { cat: 'damage', elem: echo, tier: 1, power, target: tgt }, cb);
    return;
  }
  if (traitOf(who) === 'ranged') {
    // An archer's shot: an arrow flies (it slips past a Guard, in strikeResolve)
    // (a second one, at another foe, for a Twin Shot or an Overwatch that stops two)
    const loose = tgt => {
      anim(who, 'cast', 500);
      spawnProj(
        seatX(who),
        wizMidY(who),
        seatX(tgt),
        wizMidY(tgt),
        'arrow',
        gearOf(who) && gearOf(who).unravel ? '#bfe6ff' : '#d8c8a0',
        () => {
          // Steady Aim: this one may find the gap (armourAgainst reads it)
          gs[who].keen = action.tech === 'aim' && !!armourOn(gs[tgt]) && _rng() < tech.gap;
          if (gs[who].keen) power = Math.round(power * tech.hit);
          if (gs[who].keen) addFloat(seatX(tgt), bH * 0.2, '🎯 Finds the gap', '#ffd75a', 13);
          const res = elemStrike(who, [tgt], {
            elem: 'earth',
            tier: 2,
            power,
            dmgKind: 'physical',
            ranged: true,
            name: 'Shot',
            mine: true,
            noRiders: true,
            vfx: c => {
              spawnParts(c.tx, c.ty, '#d8c8a0', 8);
            }
          });
          gs[who].keen = false;
          // Stillmark's enchanted bolts: a bolt that lands also unravels a magic ward
          const g = gearOf(who),
            r = res && res[0],
            hit = r && !r.miss ? r.tgt : null;
          if (g && g.unravel && hit && !gs[hit].out && hasWardOfKind(gs[hit], 'magic')) {
            addFloat(seatX(hit), bH * 0.34, '✴ Warded bolt', '#bfe6ff', 12);
            elemWardDispel(hit, 'arcane', g.unravel, 1);
          }
          if (hit) silenceStaffHit(who, hit);
          if (hit) blowLanded(who, hit);
          if (hit && action.tech === 'pin') pinDown(who, hit);
          if (hit && action.tech === 'suppress')
            techMark(who, hit, {
              id: 'suppressed',
              type: 'suppressed',
              name: 'Head down',
              icon: '🎯'
            });
        },
        { arc: 0.06 }
      );
    };
    loose(tgt);
    const second = (action.over || action.tech === 'twin') && action.also;
    if (second) combatTimeout(() => gs[second] && !gs[second].out && loose(second), 450);
    combatTimeout(cb, second ? 1550 : 1100);
    return;
  }
  // Forge-fists (`forgefist` buff, a forge mage's): every Attack that lands also burns for `fire` magic fire
  // damage, after the blow, on whoever the blow landed on (so a Guard, a dodge or Foresight that stops the blow
  // stops the fire too, and a ward stops the fire but not the blow)
  const forge = effectsOf(gs[who], 'forgefist')[0];
  lunge(who, 0.24, () => {
    const res = elemStrike(who, action.tech === 'cleave' && action.also ? [tgt, action.also] : [tgt], {
      elem: 'earth',
      tier: 2,
      power,
      dmgKind: 'physical',
      // from the second rank, or off a set spear, no counter reaches back
      melee: action.tech !== 'rank' && action.tech !== 'brace',
      crush: action.tech === 'crush',
      hafted: true,
      name: tech ? tech.name : 'Attack',
      mine: true,
      noRiders: true,
      vfx: c => {
        spawnParts(c.tx, c.ty, '#e8e8f0', 12);
        spawnParts(c.tx, c.ty, '#c8a070', 6);
      }
    });
    const r = res && res[0],
      hit = r && !r.miss ? r.tgt : null;
    if (hit) silenceStaffHit(who, hit);
    if (hit) venomHit(who, hit);
    if (hit) briarRootHit(who, hit);
    if (hit && action.tech === 'brace') offBalance(who, hit, TECHS.brace.open);
    if (hit && action.tech === 'bash') shieldBash(who, hit);
    if (hit) blowLanded(who, hit);
    if (hit && action.tech === 'stagger')
      techMark(who, hit, { id: 'stagger', type: 'stagger', name: 'Staggered', icon: '🔨' });
    if (hit && action.tech === 'harry' && (!seatCfg(hit).fighter || isSpelljack(hit)))
      techMark(who, hit, {
        id: 'harry',
        type: 'harry',
        name: 'Harried',
        icon: '🪶'
      });
    // whether or not it landed
    if (
      action.tech === 'retreat' &&
      standing(who) &&
      fieldHooks &&
      fieldHooks.slip &&
      fieldHooks.slip(who, tgt)
    )
      addFloat(x, bH * 0.36, '🗡 Steps back', '#d8dde8', 12);
    runedBladeHit(who, r);
    if (forge && hit && !isVanished(hit) && !gs[hit].out && gs[hit].hp > 0) {
      spawnParts(seatX(hit), wizMidY(hit), '#ff8a3a', 14);
      elemIncoming(hit, forge.fire, 'fire', '🔥', '#ff8a3a', false, null, true, 0, 'magic');
    }
  });
  combatTimeout(cb, 1000);
}

// Spellfist (Wil / Nell Ashby's, docs/companion-growth-design.md): one pick, a blow and a spell together. A punch for
// the caster's atk (physical: a Guard or a hide stops it, a ward doesn't) and, as it lands, a strike of the spell's
// element for its `power` (magic: a ward stops it, a Guard doesn't). In a field battle it reaches only a foe next
// to them (`melee`, reachOf in js/field_battle.js).
function executeSpellfist(who, sp, el, tgt, cb) {
  const e = elemById(el.elem || 'fire'),
    power = Math.round(physOf(who).atk * (el.fistMult || 1));
  gs[who].lastElem = el.elem;
  if (!simMode) addFloat(seatX(who), bH * 0.3, '👊 ' + sigName(sp), e.col, 14);
  lunge(who, 0.24, () => {
    elemStrike(who, [tgt], {
      elem: 'earth',
      tier: 2,
      power,
      dmgKind: 'physical',
      melee: true,
      name: sigName(sp),
      noRiders: true,
      vfx: c => {
        spawnParts(c.tx, c.ty, '#e8e8f0', 10);
      }
    });
    if (!gs[tgt] || gs[tgt].out || gs[tgt].hp <= 0) return;
    elemStrike(who, [tgt], {
      elem: el.elem,
      tier: el.tier,
      power: el.power,
      dmgKind: 'magic',
      name: sigName(sp),
      vfx: c => {
        spawnParts(c.tx, c.ty, e.col, 16);
        vfxRing(c.tx, c.ty, [e.col, '#ffffff'], 12);
      }
    });
  });
  combatTimeout(cb, 1100);
}

// Clemency's Tide (Wil / Nell Ashby's, learnt from their sister's Echo in The Slow Way): a Dispel-wheel
// ability that goes either way. On a friend (`action.ally`, or the caster) it washes off curses (as a
// Cleanse of its ring) and raises a Water ward; on a foe it's a Water strike that always leaves them
// Drenched and, on the battlescape, knocks them back a tile (fieldHooks.knock). Clemency's Echo rises
// beside the caster as it's cast (spawnClemency), so you can see it's her.
function isTide(who, action) {
  const sp = action && action.sig && sigById(who, action.sig);
  return !!(sp && sp.el.kind === 'tide');
}

function executeTide(who, sp, el, action, cb) {
  gs[who].lastElem = 'water';
  if (!simMode) addFloat(seatX(who), bH * 0.3, '🌊 ' + sigName(sp), '#7fd8ff', 14);
  const friend = action.ally && gs[action.ally] && !gs[action.ally].out ? action.ally : null;
  spawnClemency(who, friend || action.target, () => {
    if (friend) {
      elemCleanse(friend, el.tier >= 3, el.tier);
      raiseWard(friend, 'water', el.ward, 0, false, sp.id);
      vfxFountain(seatX(friend), wizMidY(friend), ['#7fd8ff', '#e8fbff'], 12);
      combatTimeout(cb, 700);
      return;
    }
    const tgt = action.target;
    if (!gs[tgt] || gs[tgt].out) {
      combatTimeout(cb, 500);
      return;
    }
    const dmg = previewStrikeDmg(who, 'water', el.power);
    spawnWave(who, tgt, dmg, () => {
      elemStrike(who, [tgt], { elem: 'water', tier: el.tier, power: el.power, name: sigName(sp) });
      const ts = gs[tgt];
      if (ts && !ts.out && ts.hp > 0) {
        if (!effectsOf(ts, 'drenched').length)
          addEffect(
            tgt,
            {
              id: 'drenched',
              type: 'drenched',
              kind: 'curse',
              name: 'Drenched',
              icon: '💧',
              rounds: DRENCH.rounds
            },
            who
          );
        if (fieldHooks && fieldHooks.knock) fieldHooks.knock(who, tgt);
      }
      combatTimeout(cb, 600);
    });
  });
}

function executeWheel(who, action, cb) {
  const st = gs[who],
    x = seatX(who),
    y = wizMidY(who);
  const cat = ELEM_CATS[action.cat],
    el = elemById(action.elem);
  const power = action.power || cat.power[action.tier - 1]; // action.power: an Echo's blow
  if (action.cat === 'protect') {
    const ally = protectTarget(who, action);
    raiseWard(ally, action.elem, power, 0);
    anim(ally, 'shield', 700);
    combatTimeout(cb, 900);
    return;
  }
  if (action.self) {
    elemCleanse(who, false, action.tier);
    combatTimeout(cb, 800);
    return;
  }
  const tgt = action.target,
    tx = seatX(tgt);
  if (action.cat === 'damage') st.lastElem = action.elem;
  const tgts = action.cat === 'damage' ? strikeTargets(who, action) : [tgt];
  if (action.cat === 'damage' && action.elem === 'arcane') {
    elemStrikeVolley(who, tgts, { elem: action.elem, tier: action.tier, power }, () =>
      combatTimeout(cb, 600)
    );
    return;
  }
  const land = () => {
    if (action.cat === 'dispel') elemDispelHit(tgt, action.elem, power, action.tier);
    else elemStrike(who, tgts, { elem: action.elem, tier: action.tier, power });
    combatTimeout(cb, 600);
  };
  if (action.cat === 'damage' && action.elem === 'fire') {
    // Fire Strike: a fireball swells in the caster's hands (bigger for more damage), then flies
    const dmg = previewStrikeDmg(who, 'fire', power);
    tgts.slice(1).forEach(t => spawnFireball(who, t, dmg, () => {}));
    spawnFireball(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'earth') {
    // Physical Strike: a boulder forms above the caster (bigger for more damage), then drops on the target
    const dmg = previewStrikeDmg(who, 'earth', power);
    tgts.slice(1).forEach(t => spawnBoulder(who, t, dmg, () => {}));
    spawnBoulder(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'ice') {
    // Ice Strike: crystals freeze over each target (bigger for more damage), then shatter
    const dmg = previewStrikeDmg(who, 'ice', power);
    tgts.slice(1).forEach(t => spawnIceCrystals(who, t, dmg, () => {}));
    spawnIceCrystals(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'lightning') {
    // Lightning Strike: a storm swirls up over each target (bigger for more damage), then a bolt
    // discharges into them, as thick and forked as the damage is high
    const dmg = previewStrikeDmg(who, 'lightning', power);
    tgts.slice(1).forEach(t => spawnStormCloud(who, t, dmg, () => {}));
    spawnStormCloud(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && (action.elem === 'air' || action.elem === 'water')) {
    // Air Strike: a cyclone around each target; Water Strike: a wave that crashes over them
    const dmg = previewStrikeDmg(who, action.elem, power),
      fx = action.elem === 'air' ? spawnCyclone : spawnWave;
    tgts.slice(1).forEach(t => fx(who, t, dmg, () => {}));
    fx(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'dark') {
    // Dark Strike: no projectile — a ritual circle of runes spins around each target, stops,
    // glows and burns out, and the damage lands as it burns
    const big = previewStrikeDmg(who, 'dark', power) >= 20;
    tgts.slice(1).forEach(t => spawnDarkRitual(who, t, big, () => {}));
    spawnDarkRitual(who, tgt, big, land);
    return;
  }
  fanOut(who, tgts, ELEM_PROJ[action.elem], el.col);
  spawnProj(
    ...castFrom(who, x, y),
    tx,
    wizMidY(tx),
    action.cat === 'dispel' ? 'dispel' : ELEM_PROJ[action.elem],
    el.col,
    land
  );
}

function executeSignature(who, sp, action, cb) {
  const st = gs[who],
    x = seatX(who),
    y = wizMidY(who),
    el = sigAtTier(sp, action.tier);
  const tgt = action.target,
    ts = gs[tgt],
    tx = seatX(tgt);
  const e = elemById(el.elem || 'arcane');
  const fx = SPELL_VFX[sp.id] || {},
    ctx = vfxCtx(who, tgt);
  const effect = overrides =>
    Object.assign({ id: sp.id, name: sigName(sp), icon: sigIcon(sp), tier: el.tier }, el.effect, overrides);
  if (el.spellfist) {
    executeSpellfist(who, sp, el, tgt, cb);
    return;
  }
  if (el.kind === 'tide') {
    executeTide(who, sp, el, action, cb);
    return;
  }
  if (el.kind === 'strike') {
    st.lastElem = el.elem;
    let power = el.power || 0;
    if (el.variance) power = el.variance[0] + Math.round(_rng() * (el.variance[1] - el.variance[0]));
    const tgts = strikeTargets(who, action);
    const blades = countMinions(st, 'blade');
    if (el.perBlade) {
      power = el.perBlade * blades;
      removeEffects(
        who,
        effectsOf(st, 'minion').filter(m => m.minion === 'blade'),
        'Launched'
      );
    }
    const d = fx.delivery;
    // Arcane strikes fly as an orb volley that deals the damage in ARCANE_ORB_DMG-point hits
    if (el.elem === 'arcane' && !d) {
      elemStrikeVolley(
        who,
        tgts,
        Object.assign({}, el, { power, name: sigName(sp), vfx: fx.hit, siphon: fx.siphon }),
        () => combatTimeout(cb, 600)
      );
      return;
    }
    // Dark strikes are a ritual circle of runes around each target, not a projectile
    const ritual = el.elem === 'dark' && !d;
    // A fireball in the spell's own colours (Frederick): swells in his hand, sized by the damage, then flies
    const ball = d && d.fireball;
    if (!ritual && !ball) fanOut(who, tgts, ELEM_PROJ[el.elem], e.col);
    // A volley's own per-projectile effects stand in for the default impact burst
    const vfx = fx.hit || (d && d.volley ? () => {} : null);
    const land = () => {
      elemStrike(who, tgts, Object.assign({}, el, { power, name: sigName(sp), vfx, siphon: fx.siphon }));
      combatTimeout(cb, 600);
    };
    if (d === 'lunge') {
      lunge(who, 0.12, land);
      return;
    }
    if (ball) {
      const dmg = previewStrikeDmg(who, el.elem, power);
      tgts.slice(1).forEach(t => spawnFireball(who, t, dmg, () => {}, d.fireball));
      spawnFireball(who, tgt, dmg, land, d.fireball);
      return;
    }
    if (d && d.volley) {
      const n = Math.max(1, d.volley === 'blades' ? blades : d.volley);
      if (fx.pre) fx.pre(ctx);
      let i = 0;
      const fire = () => {
        const yOff = bH * [-0.04, 0, 0.04][i % 3];
        spawnProj(x, y + yOff, tx, wizMidY(tx) + yOff, d.proj || ELEM_PROJ[el.elem], d.col || e.col, () => {
          if (fx.each) fx.each(Object.assign({}, ctx, { y: y + yOff }));
          if (++i < n) combatTimeout(fire, d.gap);
          else land();
        });
      };
      fire();
      return;
    }
    if (ritual) {
      const big = previewStrikeDmg(who, 'dark', power) >= 20;
      tgts.slice(1).forEach(t => spawnDarkRitual(who, t, big, () => {}));
      spawnDarkRitual(who, tgt, big, land);
      return;
    }
    spawnProj(...castFrom(who, x, y), tx, wizMidY(tx), ELEM_PROJ[el.elem], e.col, land);
    return;
  }
  const ally = protectTarget(who, action),
    as = gs[ally],
    actx = ally === who ? ctx : vfxCtx(ally, ally);
  if (el.kind === 'ward') {
    let power = el.power;
    if (el.perSkeleton) power += el.perSkeleton * countMinions(st, 'skeleton');
    raiseWard(ally, el.elem, power, el.retaliate || 0, false, sp.id);
    if (fx.self) fx.self(actx);
    else anim(ally, 'shield', 700);
    if (el.standBy && ally !== who) {
      // Stand By Me: the caster also guards them this round (blows at them are blocked and riposted)
      (gs.standBy = gs.standBy || {})[ally] = who;
      if (!simMode) {
        addFloat(seatX(who), bH * 0.3, '🤝 ' + sigName(sp), '#ffd75a', 14);
        spawnParts(seatX(ally), wizMidY(ally), '#ffd75a', 10);
      }
    }
    if (el.rewind) {
      const back = Math.min(el.rewind, as.lastRoundLoss || 0);
      if (back > 0) elemHeal(ally, back, '⏪');
    }
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'buff' && el.effect.type === 'gate') {
    if (fx.self) fx.self(ctx);
    enterGate(who);
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'buff') {
    const mine = el.effect.type === 'minion'; // minions always serve their owner
    // a lasting spell: its caster pays SPELL_UPKEEP for it at every round end (spellUpkeep)
    addEffect(mine ? who : ally, effect({ kind: el.effect.kind || 'buff', upkeep: true }), who);
    // A buff that also raises a light ward (Blink) — never replaces a stronger ward already up
    if (el.ward && !(hasWard(as) && as.shieldHp >= el.ward)) {
      raiseWard(ally, el.elem, el.ward, 0, true, sp.id);
    }
    // A buff that holds up a ward already standing (Ward): it lasts longer
    if (ELEM_WARD_ROUNDS && el.effect.extend && hasWard(as)) {
      as.shield += el.effect.extend;
      addFloat(
        seatX(ally),
        bH * 0.34,
        '🛡 Ward +' + el.effect.extend + ' round' + (el.effect.extend > 1 ? 's' : ''),
        wardCol(as),
        12
      );
    }
    if (fx.self) fx.self(mine ? ctx : actx);
    else {
      vfxPhaseIn(seatX(mine ? who : ally), wizMidY(mine ? who : ally), [e.col], 14);
      anim(mine ? who : ally, 'shield', 700);
    }
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'curse') {
    // `holds` 2 (Ysbail's Strangleroot): it goes on to someone else on their side, standing next to them on the
    // battlescape (keep apart!), or anyone in a duel
    if (el.holds > 1 && !action.second) {
      const near = fieldHooks && fieldHooks.near,
        o = foesOf(who).find(w => w !== tgt && !gs[w].out && gs[w].hp > 0 && (!near || near(tgt, w))),
        done = cb;
      if (o)
        cb = () => executeSignature(who, sp, Object.assign({}, action, { target: o, second: true }), done);
    }
    spawnProj(...castFrom(who, x, y), tx, wizMidY(tx), ELEM_PROJ[el.elem || 'arcane'], e.col, () => {
      if (VANISH_STOPS_CURSES && isVanished(tgt)) {
        if (!simMode) {
          addFloat(tx, bH * 0.3, '👻 ' + sigName(sp) + ' finds nothing', '#b8a0e8', 13);
          VFX.vanished(tx);
        }
        combatTimeout(cb, 700);
        return;
      }
      if (el.chance != null && _rng() > el.chance) {
        addFloat(tx, bH * 0.3, sigIcon(sp) + ' Resisted', '#cccccc', 12);
        VFX.resisted(tx);
      } else if (knows(tgt, 'headstrong') && _rng() < BASICS.headstrong.pct) {
        addFloat(tx, bH * 0.3, BASICS.headstrong.icon + ' Headstrong!', '#ffd75a', 13);
        VFX.resisted(tx);
      } else if (el.effect.type === 'control' && _rng() < mageSightOf(tgt)) {
        // Siren's Song: a magical being may see through it, as through her Veil (mage sight)
        addFloat(tx, bH * 0.3, '👁 Sees through ' + sigName(sp), '#9fe8e0', 12);
        VFX.resisted(tx);
      } else {
        // a lasting spell: its caster keeps it up (spellUpkeep); Control lasts a turn and needs none
        const eff = effect({ kind: 'curse', upkeep: el.effect.type !== 'control' });
        if (!eff.elem) eff.elem = el.elem; // a curse's ticks meet wards as its element
        if (eff.type === 'spellbind') {
          eff.cat = mostUsedCat(ts);
          eff.name += ' ' + ELEM_CATS[eff.cat].icon;
        }
        if (eff.type === 'enthral') eff.call = action.call || 'damage';
        if (addEffect(tgt, eff, who)) {
          if (fx.hit) fx.hit(ctx);
          else spawnParts(tx, wizMidY(tx), e.col, 16);
          // `also`: more effects that land with this curse (Drown: water damage and a silence), each its own id
          for (const x of el.also || [])
            addEffect(
              tgt,
              Object.assign({ name: sigName(sp), icon: sigIcon(sp), tier: el.tier, elem: el.elem }, x, {
                id: sp.id + '-' + x.type,
                kind: 'curse',
                tied: sp.id // goes when the curse it came with goes (its upkeep is the curse's)
              }),
              who
            );
        }
      }
      if (el.drainNow) {
        const d = Math.min(ts.mana, el.drainNow);
        ts.mana -= d;
        if (d) addFloat(tx, bH * 0.42, '−' + d + ' Mana', '#88aaff', 12);
      }
      // A curse is a weak dispel too: it wears at the foe's ward (never strips buffs)
      // Warding stops that wear too, and isn't used up by it
      if (hasWardOfKind(ts, 'magic') && !effectsOf(ts, 'warding').length)
        elemWardDispel(tgt, el.elem, Math.round(ELEM_CATS.dispel.power[action.tier - 1] * ELEM_CURSE_DISPEL));
      combatTimeout(cb, 700);
    });
    return;
  }
  // Instants
  const a = el.action;
  if (a.type === 'heal') elemHeal(ally, a.amt);
  else if (a.type === 'bloodpact') {
    st.mana = Math.min(MAX_MANA, st.mana + a.mana);
    addFloat(x, bH * 0.3, '+' + a.mana + ' Mana', '#88aaff', 13);
  } else if (a.type === 'cleanse') {
    elemCleanse(who, true);
    if (a.heal) elemHeal(who, a.heal);
  } else if (a.type === 'rewind') {
    elemHeal(who, Math.min(a.max, st.lastRoundLoss || 0), '⏪');
    if (!st.lastRoundLoss) addFloat(x, bH * 0.3, '⏪ Nothing to undo', '#cccccc', 12);
  } else if (a.type === 'siphon') {
    // A quick siphon already stole as the round began (quickSteal); this only shows it
    const n = action.stolen != null ? action.stolen : Math.min(ts.mana, a.amt);
    if (action.stolen == null) {
      ts.mana -= n;
      st.mana = Math.min(MAX_MANA, st.mana + n);
    }
    addFloat(tx, bH * 0.42, '🌀 −' + n + ' Mana', '#88aaff', 12);
    addFloat(x, bH * 0.42, '+' + n + ' Mana', '#88aaff', 12);
  } else if (a.type === 'tonic') {
    // Volatile Tonic reads the drinker: hurt (below TONIC_HURT of max HP) it heals, healthy it empowers
    ctx.healed = as.hp < as.maxHp * TONIC_HURT;
    if (ctx.healed) elemHeal(ally, a.heal, '⚗️');
    else
      addEffect(
        ally,
        {
          id: sp.id,
          type: 'empower',
          kind: 'buff',
          name: 'Empowered',
          icon: '💪',
          mult: a.mult,
          rounds: null
        },
        who
      );
  }
  if (fx.self) fx.self(['heal', 'tonic'].includes(a.type) ? actx : ctx);
  else {
    spawnParts(x, y, e.col, 12);
    anim(who, 'cast', 700);
  }
  combatTimeout(cb, 900);
}
