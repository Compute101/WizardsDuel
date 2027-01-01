// A strike from start to finish: does it land, what does it do, what answers it.

// o: {elem,tier,power, lifesteal, dot, manaburn, recoil, arc, name, vfx (signature impact)}
// tgts: one seat, or several — a Greater strike in a 3–4 seat duel hits every foe (strikeTargets).
// Bewitch, the caster's boosts (Empower, Frenzy, Weave) and recoil apply once for the whole cast.
function elemStrike(who, tgts, o) {
  const p = strikePrep(who, tgts, o);
  const res = p.tgts.map(t => strikeOne(who, t, o, p.b)); // how each landed: {tgt, miss} or {tgt, dmg}
  if (o.recoil) elemFloatDmg(who, o.recoil, '💥', '#ff6644');
  return res;
}

// An arcane strike: resolved up front (dodge, Vanish, resistances — once for the whole strike),
// then each target's damage arrives as a volley of ARCANE_ORB_DMG-point hits, one per orb.
// Wards wear as from one hit, and the riders (mana burn, lifesteal, DoTs, retaliation) apply
// once, after the last orb. A Deathless save or a knock-out ends that target's volley.
function elemStrikeVolley(who, tgts, o, cb) {
  const p = strikePrep(who, tgts, o),
    x = seatX(who),
    y = wizMidY(who);
  let left = p.tgts.length;
  p.tgts.forEach(t => {
    const r = strikeResolve(who, t, o, p.b),
      ts = gs[t];
    const n = r.miss ? 1 : Math.max(1, Math.ceil(r.dmg / ARCANE_ORB_DMG));
    const wear = { blocked: 0, worn: 0 },
      hit = { hp: 0, warded: false };
    let dealt = 0,
      stopped = false;
    ts.deathlessSaved = false;
    spawnArcaneVolley(
      ...castFrom(who, x, y),
      seatX(t),
      wizMidY(t),
      n,
      i => {
        if (r.miss || stopped) return;
        const chunk = Math.min(ARCANE_ORB_DMG, r.dmg - dealt);
        dealt += chunk;
        if (chunk <= 0) return;
        dmgSource = who;
        const h = strikeChunk(who, r, o, chunk, wear);
        hit.hp += h.hp;
        hit.warded = hit.warded || h.warded;
        if (ts.hp <= 0 || ts.deathlessSaved) stopped = true;
        if (i < n - 1 && !stopped) anim(t, 'hit', 250);
      },
      () => {
        dmgSource = who;
        if (r.miss) strikeMiss(who, r, o);
        else strikeFinish(who, r, o, p.b, hit);
        if (--left === 0) {
          if (o.recoil) elemFloatDmg(who, o.recoil, '💥', '#ff6644');
          cb();
        }
      }
    );
  });
}

// Bewitch and the caster's boosts (Empower, Frenzy, Weave): once per cast
function strikePrep(who, tgts, o) {
  const st = gs[who];
  tgts = [].concat(tgts);
  if (takeEffect(st, 'bewitch')) {
    addFloat(seatX(who), bH * 0.24, '🪞 Bewitched — it rebounds!', '#cc88ff', 13);
    VFX.bewitched(who);
    tgts = [who];
  }
  const b = { mult: seatCfg(who).dmgMult || 1, bonus: 0, burn: o.manaburn || 0, emp: false };
  const emp = takeEffect(st, 'empower', e => !e.elem || e.elem === o.elem);
  if (emp) {
    b.mult *= emp.mult;
    b.emp = true;
    b.pierce = !!emp.pierce;
    addFloat(
      seatX(who),
      bH * 0.24,
      emp.pierce ? '🔥 Infernal Mantle — through the ward!' : '💪 Empowered!',
      emp.pierce ? '#ff7733' : '#ffcc44',
      11
    );
  }
  const ember = effectsOf(st, 'ember')[0]; // the Ember Tonic: the whole fight, not used up
  if (ember) b.mult *= ember.mult;
  const weak = effectsOf(st, 'weak')[0]; // a Vial of Weakness (POISON)
  if (weak) b.mult *= weak.mult;
  const frenzy = effectsOf(st, 'frenzy')[0];
  if (frenzy) {
    b.mult *= frenzy.mult;
    elemFloatDmg(who, frenzy.selfDmg, '💢', '#dd8822');
  }
  const weave = effectsOf(st, 'weave')[0];
  if (weave) {
    b.bonus += weave.bonus;
    b.burn += weave.burn;
    if (--weave.charges <= 0) st.effects = st.effects.filter(e => e !== weave);
  }
  return { tgts, b };
}

function strikeOne(who, tgt, o, b) {
  const r = strikeResolve(who, tgt, o, b);
  if (r.miss) {
    strikeMiss(who, r, o);
    return r;
  }
  strikeFinish(who, r, o, b, strikeChunk(who, r, o, r.dmg));
  // Bodyguard: from Elite she strikes back at the first blade she stops each round
  if (r.stepped && o.melee && standing(r.tgt) && fighterLevel(r.tgt) >= PERKS.bodyguard.riposte)
    riposte(r.tgt, who, Math.ceil(physOf(r.tgt).atk / 2), '🪓 Strikes back');
  return r;
}

// How much a strike deals this target, or how it misses. Rolls and spends, but draws nothing.
function strikeResolve(who, tgt, o, b, moved) {
  const ts = gs[tgt];
  // Bodyguard (Ponn): a blow at you lands on her instead
  const bg = !moved && tgt !== who && strikeKind(o) === 'physical' && !isGuarding(tgt) && bodyguardOf(tgt);
  if (bg && bg !== who) {
    if (!simMode) addFloat(seatX(bg), bH * 0.36, '🪓 Steps in', '#ffd75a', 13);
    const gst = gs[bg];
    if (gst.stepsRound !== gs.round) Object.assign(gst, { stepsRound: gs.round, steps: 0 });
    gst.steps++;
    return Object.assign(strikeResolve(who, bg, o, b, true), { stepped: gst.steps === 1 });
  }
  // Protect (any trained fighter): a blow at a friend they stand by lands on them instead
  const cv =
    !moved &&
    tgt !== who &&
    strikeKind(o) === 'physical' &&
    !isGuarding(tgt) &&
    !guardianOf(tgt) &&
    coverOf(tgt);
  if (cv && cv !== who) {
    if (!simMode) addFloat(seatX(cv), bH * 0.36, '🛡 Takes the blow', '#ffd75a', 13);
    const cst = gs[cv];
    if (cst.coverRound !== gs.round) Object.assign(cst, { coverRound: gs.round, covers: 0 });
    cst.covers++;
    return strikeResolve(who, cv, o, b, 'cover');
  }
  // Interpose (the Oath): the first blow of the round at a friend beside them lands on them instead
  const ip =
    !moved &&
    tgt !== who &&
    strikeKind(o) === 'physical' &&
    !isGuarding(tgt) &&
    !guardianOf(tgt) &&
    !cv &&
    interposerOf(tgt);
  if (ip && ip !== who) {
    if (!simMode) addFloat(seatX(ip), bH * 0.36, '🛡 Steps between', '#ffe9a0', 13);
    gs[ip].interposed = gs.round;
    return strikeResolve(who, ip, Object.assign({}, o, { power: o.power * CRAFTS.oath.take }), b, 'cover');
  }
  let base = o.power;
  if (o.mine && tgt !== who) base += mavBonus(who, tgt); // a song, or a hunter's quarry
  if (o.pctHp) base = Math.max(base, Math.round(ts.hp * o.pctHp)); // Nyxara: a share of this target's HP
  let dmg = (base * b.mult + b.bonus) * suddenDeathMult();
  if (tgt !== who) {
    // Vanish (keep:true): every strike misses while it lasts, and none uses it up
    // (mage sight finds someone hidden, though never a Vanished wizard)
    if (effectsOf(ts, 'absorbNext').some(e => e.keep && !(e.id === 'hide' && seesThrough(who, tgt))))
      return { tgt, miss: 'vanish' };
    // Dodge rolls first, so a dodged strike leaves Foresight waiting for the next one
    const dodge = effectsOf(ts, 'dodge')[0];
    if (dodge && _rng() < dodge.pct) return { tgt, miss: 'dodge' };
    // Foresight: each blocked strike uses a charge (1 / 2 / 3 by ring)
    const absorb = effectsOf(ts, 'absorbNext').find(e => !e.keep);
    if (absorb && !(absorb.charges > 1)) takeEffect(ts, 'absorbNext', e => e === absorb);
    else if (absorb) absorb.charges--;
    if (absorb) return { tgt, miss: absorb.id === 'vanish' ? 'vanish' : 'absorb' };
  }
  // A Guard this round turns aside a physical strike (and counters an Attack, in strikeMiss); an archer's
  // shot (o.ranged) slips past it
  // (a blow they've stepped into for a friend gets past their own guard: Protect)
  // (a Crushing Blow goes half through it)
  const crushed = g => {
    dmg *= TECHS.crush.past;
    if (!simMode) addFloat(seatX(g), bH * 0.42, '🔨 Through the guard', '#ffd75a', 13);
  };
  if (strikeKind(o) === 'physical' && isGuarding(tgt) && !o.ranged && moved !== 'cover') {
    if (!o.crush) return { tgt, miss: 'guard' };
    crushed(tgt);
  }
  // Stand By Me: a friend guarding them this round turns it aside the same way, and ripostes
  const sb = strikeKind(o) === 'physical' && !o.ranged && guardianOf(tgt);
  if (sb) {
    if (!o.crush) return { tgt, miss: 'guard', by: sb };
    crushed(tgt);
  }
  // a hammer swings wide (after the Guard: a blow at one is turned and answered whatever it's swung with)
  if ((o.melee || o.hafted) && swingsWide(who)) return { tgt, miss: 'wide' };
  // dazzled (Light): their blows and shots may go anywhere
  if (o.mine && effectsOf(gs[who], 'dazzle').length && _rng() < GIFTS.light.miss)
    return { tgt, miss: 'wide' };
  // Hold the Line (Kazt): a friend beside him takes less of a blow, and of a spell once he's Elite
  const cover = tgt !== who && lineBeside(tgt),
    take = cover ? perkAt(cover, strikeKind(o) === 'physical' ? 'take' : 'magic') : 1;
  if (take < 1) {
    dmg *= take;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '🛡 Behind his shield', '#d8dde8', 12);
  }
  if (tgt !== who && strikeKind(o) === 'physical') {
    // Taunt: a goaded foe's blow at anyone else
    const tn = tauntedBy(who);
    if (tn && tn !== tgt) {
      dmg *= TECHS.taunt.weak;
      if (!simMode) addFloat(seatX(who), bH * 0.36, '📢 Distracted', '#ffb070', 12);
    }
    // Charge: whoever has run at a foe this round is wide open; a Fighting Retreat gives ground
    if (ts.chargeRound === gs.round) dmg *= TECHS.charge.open;
    if ((roundAct(tgt) || {}).tech === 'retreat') dmg *= TECHS.retreat.take;
    // Off balance: bashed, pinned or taken down, by anyone
    const off = effectsOf(ts, 'offbalance')[0];
    // From Nowhere: a spelljack's blow into an opening (instead of that, where it's better)
    const nowhere = o.mine ? takeOpening(who, tgt, o.ranged) : 1;
    dmg *= Math.max(off ? off.open : 1, nowhere);
  }
  // Covering Shot: someone keeping their head down shoots and casts at half
  if (tgt !== who && (strikeKind(o) !== 'physical' || o.ranged) && effectsOf(gs[who], 'suppressed').length) {
    dmg *= TECHS.suppress.weak;
    if (!simMode) addFloat(seatX(who), bH * 0.36, '🎯 Head down', '#c8c0b0', 12);
  }
  // Shield Wall: a guarding soldier's shield halves a spell too
  if (strikeKind(o) !== 'physical' && isGuarding(tgt) && traitOf(tgt) === 'shieldwall') {
    dmg *= FIGHTER_TRAITS.shieldwall.magicTake;
    b.shieldWall = tgt;
  }
  // An Air ward may turn a magic strike aside (b.pierce burns straight through it)
  if (
    tgt !== who &&
    strikeKind(o) !== 'physical' &&
    !b.pierce &&
    hasWard(ts) &&
    ts.shieldType === 'air' &&
    _rng() < ELEM_WARD_TRAITS.deflect
  )
    return { tgt, miss: 'deflect' };
  // Drenched: the next Lightning strike conducts, the next Fire strike is doused (either uses it up)
  const wet =
    (o.elem === 'lightning' || o.elem === 'fire') &&
    strikeKind(o) !== 'physical' &&
    effectsOf(ts, 'drenched')[0];
  if (wet) {
    dmg *= DRENCH[o.elem];
    ts.effects = ts.effects.filter(e => e !== wet);
    b.drenchHit = o.elem;
  }
  const echo = tgt !== who && strikeKind(o) !== 'physical' && seatCfg(tgt).echo;
  if (echo && o.elem === echo) {
    dmg *= ECHO_RULES.own;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '✦ Drinks the ' + elemById(echo).name, '#c8c0b0', 12);
  } else if (echo && o.elem === opposedElem(echo)) {
    dmg *= ECHO_RULES.opposite;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '✦ Unravels!', '#ffd75a', 13);
  }
  if (tgt !== who && traitOf(tgt) === 'spine') dmg *= spineTakes(tgt, o);
  if (tgt !== who && isBriar(tgt)) dmg *= briarTakes(who, tgt, o);
  effectsOf(ts, 'vuln').forEach(e => {
    dmg *= 1 + e.pct;
  });
  // magicOnly resists skip blows; physOnly ones (Stonesoul, Iron Patience, Dragon Scales: physical defence) skip magic
  const resist = effectsOf(ts, 'resist')
    .filter(
      e =>
        !(e.magicOnly && strikeKind(o) === 'physical') &&
        !(e.physOnly && strikeKind(o) !== 'physical') &&
        !(e.elem && e.elem !== o.elem) // an element's own resist (the Frost Tonic: Fire)
    )
    .reduce(
      (m, e) => Math.max(m, e.pct),
      strikeKind(o) !== 'physical' && knows(tgt, 'soul') ? BASICS.soul.pct : 0
    );
  // First Blood: the first blow or shot of theirs to land this fight
  if ((o.melee || o.hafted || o.ranged) && !gs[who].blooded) {
    gs[who].blooded = true;
    if (knows(who, 'first')) {
      dmg += BASICS.first.atk;
      if (!simMode) addFloat(seatX(who), bH * 0.42, BASICS.first.icon + ' First blood', '#ffd75a', 12);
    }
  }
  return { tgt, dmg: Math.round(dmg * (1 - resist)), pierce: b.pierce };
}

// `g` answers `who`'s blow with one of their own
function riposte(g, who, dmg, words) {
  lunge(g, 0.18, () => {
    dmgSource = g;
    addFloat(seatX(who), bH * 0.3, words, '#ffd75a', 14);
    elemIncoming(who, dmg, 'earth', '⚔️', '#e8e8f0', true, null, true, 0, 'physical');
    dmgSource = who;
  });
}

function strikeMiss(who, r, o) {
  const tx = seatX(r.tgt);
  if (r.miss === 'guard') {
    addFloat(tx, bH * 0.28, '🛡 Blocked!', '#d8dde8', 15);
    spawnParts(tx, wizMidY(r.tgt), '#e8e8f0', 10);
    const g = r.by || r.tgt; // Stand By Me: the friend who stood by them
    if (r.by) addFloat(seatX(g), bH * 0.36, '🤝 Stands by them', '#ffd75a', 13);
    // (there's nobody to answer when the blow came out of hiding)
    if (o.melee && !strikesUnseen(who, g)) {
      // the guard ripostes
      const mult = ACT_RULES.counterMult * (knows(g, 'riposte') ? BASICS.riposte.mult : 1);
      riposte(g, who, Math.round(physOf(g).atk * mult), '⚔️ Counter!');
    }
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'wide') {
    addFloat(tx, bH * 0.28, '💨 Swings wide!', '#c8c0b0', 14);
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'deflect') {
    addFloat(tx, bH * 0.28, '💨 Deflected!', '#c8f4ec', 15);
    spawnParts(tx, wizMidY(r.tgt), '#e8fffa', 12);
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'dodge') {
    addFloat(tx, bH * 0.28, '💫 Dodged!', '#b8a0e8', 15);
    VFX.dodged(tx);
  } else {
    addFloat(tx, bH * 0.28, r.miss === 'vanish' ? '👻 Missed!' : '🔮 Absorbed!', '#ffcc44', 15);
    if (r.miss === 'vanish') VFX.vanished(tx);
    else VFX.absorbed(tx, hitLook(o.elem, strikeKind(o)).col);
  }
  anim(who, 'cast', 600);
}

// One hit of a strike's damage (the whole of it, or one orb's share of an arcane volley)
function strikeChunk(who, r, o, dmg, wear) {
  const el = hitLook(o.elem, strikeKind(o));
  // Infernal Mantle: the whole hit goes around the ward; otherwise a blast strike's blast does
  return elemIncoming(
    r.tgt,
    dmg,
    o.elem,
    el.icon,
    el.col,
    true,
    wear,
    true,
    r.pierce ? dmg : wear ? 0 : o.blast,
    strikeKind(o)
  );
}

// The element riders of a strike that reached HP (see ELEM_RIDERS). Signature strikes get them too,
// except that one with its own DoT doesn't also scorch.
function elemStrikeRiders(who, tgt, o) {
  if (o.noRiders) return; // an Attack carries no element
  const tier = o.tier || 2,
    ts = gs[tgt];
  if (o.elem === 'ice' && o.chill && tier >= ELEM_CHILL_MIN_TIER) {
    addEffect(
      tgt,
      {
        id: 'chill',
        type: 'lock',
        cat: 'damage',
        kind: 'curse',
        name: 'Chilled',
        icon: '❄️',
        rounds: ELEM_LOCK_ROUNDS
      },
      who
    );
    return;
  }
  if (tier < ELEM_RIDER_MIN_TIER) return;
  const risk = (id, cat, name, icon) => {
    if (ELEM_RIDERS[id] && !catLocked(tgt, cat))
      addEffect(
        tgt,
        {
          id,
          type: 'risk',
          cat,
          pct: ELEM_RISK_PCT[id],
          kind: 'curse',
          name,
          icon,
          rounds: ELEM_LOCK_ROUNDS
        },
        who
      );
  };
  if (o.elem === 'ice') risk('frostbite', 'damage', 'Frostbitten', '🥶');
  if (o.elem === 'dark') risk('dread', 'protect', 'Dread', '😱');
  if (o.elem === 'water' && ELEM_RIDERS.drench && tgt !== who && !effectsOf(ts, 'drenched').length)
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
  if (o.elem === 'fire' && ELEM_RIDERS.scorch && !o.dot)
    addEffect(
      tgt,
      Object.assign(
        { id: 'dot-scorch', type: 'dot', kind: 'curse', elem: 'fire', name: 'Scorched', icon: '🔥' },
        ELEM_SCORCH[Math.min(3, tier) - 1]
      ),
      who
    );
  if (o.elem === 'arcane' && ELEM_RIDERS.unweave && tgt !== who) {
    // Middle ring: the newest buff; outer ring: every one. A timed buff loses a round; an untimed one
    // frays, and unravels once frayed ELEM_UNWEAVE_FRAYS times ("next strike" buffs too). With
    // BUFF_TIMERS on, buffs with no timer at all (Empower, blades) are immune, as before.
    const bs = buffsOf(ts).filter(e => (e.rounds != null ? e.rounds > 0 : !BUFF_TIMERS));
    const hit = tier >= 3 ? bs : bs.slice(-1);
    if (hit.length) {
      hit.forEach(e => {
        if (e.rounds != null) e.rounds--;
        else e.frayed = (e.frayed || 0) + 1;
      });
      const gone = hit.filter(e => (e.rounds != null ? e.rounds <= 0 : e.frayed >= ELEM_UNWEAVE_FRAYS));
      ts.effects = ts.effects.filter(e => !gone.includes(e));
      if (gone.length) syncMinionVisuals(ts);
      addFloat(
        seatX(tgt),
        bH * 0.3,
        '🌀 Unweave: ' + hit.map(e => e.icon + (e.rounds != null ? ' −1' : '')).join(' '),
        '#cc88ff',
        12
      );
      VFX.stripped(seatX(tgt));
    }
  }
}

// After the damage: impact look, riders, mana burn, arcs and retaliation — once per strike
function strikeFinish(who, r, o, b, hit) {
  const tgt = r.tgt,
    ts = gs[tgt],
    tx = seatX(tgt),
    el = hitLook(o.elem, strikeKind(o));
  const burn = (o.elem === 'lightning' ? ELEM_LIGHTNING_BURN[(o.tier || 2) - 1] : 0) + b.burn;
  const ctx = vfxCtx(who, tgt);
  ctx.dmg = r.dmg;
  if (o.vfx) o.vfx(ctx);
  else {
    ELEM_IMPACT_VFX[o.elem](ctx, b.emp ? 38 : 22, r.dmg);
    vfxStrikeAnim(who, tgt);
  }
  if (hit.hp > 0) {
    if (o.lifesteal) {
      // only what got past skeletons and the ward feeds the drain
      const heal = Math.round(hit.hp * o.lifesteal);
      if (heal > 0) {
        elemHeal(who, heal, '🩸');
        VFX.lifesteal(who, tgt, heal, o.siphon);
      }
    }
    if (o.dot)
      addEffect(
        tgt,
        Object.assign(
          {
            id: 'dot-' + (o.name || o.elem),
            type: 'dot',
            kind: 'curse',
            elem: o.elem,
            name: o.name || el.name,
            icon: el.icon
          },
          o.dot
        ),
        who
      );
    elemStrikeRiders(who, tgt, o);
  }
  if (burn > 0) {
    const n = Math.min(ts.mana, burn);
    if (n > 0) {
      ts.mana -= n;
      addFloat(tx, bH * 0.42, '⚡ −' + n + ' Mana', '#ffee44', 12);
    }
  }
  if (o.arc && _rng() < o.arc.chance) {
    addFloat(tx, bH * 0.2, '⚡ Arcs!', '#ffee44', 13);
    elemIncoming(tgt, o.arc.dmg, o.elem, el.icon, el.col, true);
    VFX.arc(tx, seatCfg(who).col);
  }
  if (tgt !== who) {
    // Retaliation from the target's ward and enchantments, each with its own look
    const sources = [];
    if (hit.warded && ts.wardRetaliate) sources.push({ id: ts.wardSig, n: ts.wardRetaliate });
    effectsOf(ts, 'resist')
      .concat(effectsOf(ts, 'counter'))
      .forEach(e => {
        if (e.retaliate) sources.push({ id: e.id, n: e.retaliate });
      });
    let back = 0,
      orbs = 0;
    sources.forEach(r => {
      // Counter hits back with a charged lightning arc from the ward bubble, so the striker sees it land
      if (r.id === 'counter') {
        orbs += r.n;
        return;
      }
      back += r.n;
      const f = VFX.retaliate[r.id];
      if (f) f(tx, seatX(who));
    });
    if (back > 0) {
      const src = dmgSource;
      dmgSource = tgt;
      elemFloatDmg(who, back, '↩️', '#ff8844');
      dmgSource = src;
    }
    if (orbs > 0) counterArc(tgt, who, orbs);
  }
}

// Round-end effects on `who` (Elemental rules): DoTs, regen, the foe's minions, then durations tick down
// Foresight (absorbNext without keep) also blocks a damage-over-time tick or a minion's strike, using a charge
function foreseeBlock(who, icon) {
  const st = gs[who],
    f = effectsOf(st, 'absorbNext').find(e => !e.keep);
  if (!f) return false;
  if (f.charges > 1) f.charges--;
  else st.effects = st.effects.filter(e => e !== f);
  if (!simMode) {
    addFloat(seatX(who), bH * 0.28, '🔮 ' + (icon || '') + ' Absorbed!', '#ffcc44', 13);
    VFX.absorbed(seatX(who), '#ffcc44');
  }
  return true;
}
