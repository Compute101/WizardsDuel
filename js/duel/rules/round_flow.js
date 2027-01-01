// A round: secret picks, the reveal, resolution in stages, then the round-end ticks.

// Every round: each seat picks in secret → all picks are revealed together →
// the round resolves on the shared screen → round-end ticks → next pick phase.

function beginPickPhase() {
  if (fieldHooks) return fieldHooks.roundEnd();
  if (!battleRunning || gameEnded) return;
  gs.pending = {};
  promptNextPicker();
}

// Hand over to the next seat that hasn't picked; reveal once everyone has.
function promptNextPicker() {
  if (!battleRunning || gameEnded) return;
  const who = activeSeats().find(w => !gs.pending[w]);
  if (!who) {
    showReveal();
    return;
  }
  if (!isHumanSeat(who)) {
    gs.pending[who] = aiChooseSync(who);
    promptNextPicker();
  } else if (passPhone()) {
    showHandoffOverlay(who, () => startPlayerTurn(who));
  } else {
    startPlayerTurn(who);
  }
}

function startPlayerTurn(who) {
  if (!battleRunning || gameEnded) return;
  gs.turnPlayer = who;
  updateActionBar(seatCfg(who));
  gs.myTurn = true;
  gs.busy = false;
}

function commitPick(who, action) {
  gs.pending[who] = action;
  gs.myTurn = false;
  gs.busy = true;
  // Short beat so the picker sees their choice register before the handoff covers it
  setTimeout(promptNextPicker, passPhone() ? 500 : 0);
}

// Resolve every committed action. Seats are grouped into ACTION_PRIORITY tiers
// (lower acts first); actions within a tier are simultaneous, so win checks wait
// until the whole tier has acted (double KO → draw).
function resolveSimRound() {
  if (activeSeats().some(w => !gs.pending[w])) return;
  const acts = gs.pending;
  gs.roundActs = acts; // this round's picks, for Actions that answer each other (Guard, Grapple)
  gs.standBy = {}; // Stand By Me's guards last the round they're cast (guardianOf)
  gs.pending = {};
  gs.myTurn = false;
  gs.busy = true;
  const seatsIn = activeSeats();
  gs.roundDmg = {};
  seatsIn.forEach(w => {
    gs[w].hpAtRoundStart = gs[w].hp;
  });
  // What each seat could see before this round: was it ganged, could it phase, did it?
  seatsIn.forEach(w => {
    const st = gs[w];
    if (phaseReady(w)) {
      st.phaseChances = (st.phaseChances || 0) + 1;
      if (acts[w].cat === 'phase') st.phaseUses = (st.phaseUses || 0) + 1;
    }
  });
  // Phasing seats step out of the round before anything, even a quick spell, can reach them
  seatsIn.forEach(w => {
    if (acts[w].cat === 'phase') {
      gs[w].phasedRound = gs.round;
      gs[w].phasedCount = 0;
    }
  });
  // No striking from hiding: a Vanished wizard who picks Damage is revealed for the whole round
  seatsIn.forEach(w => {
    // (a spelljack's Hide: an Attack or a Grapple shows them, and what it was worth is settled here, before anyone moves
    // on: an opening they have as the round starts can let the blow land first)
    if (isHid(w)) {
      if (acts[w].act === 'attack' || acts[w].act === 'grapple') {
        gs[w].fromHide = gs.round;
        gs[w].effects = gs[w].effects.filter(e => e.id !== 'hide');
      }
    } else if (acts[w].cat === 'damage') revealVanished(w);
    if (acts[w].act === 'attack' && mavStep(w, 'ambush') >= 2 && openingOn(w, acts[w].target))
      acts[w].swift = true;
  });
  // Who aims at whom this round (a Greater strike at every foe isn't focusing on anyone); the AI reads it next round
  gs.focus = {};
  seatsIn.forEach(w => {
    const a = acts[w];
    if (needsTarget(w, a) && a.target && a.target !== w && !hitsAllFoes(w, a))
      (gs.focus[a.target] = gs.focus[a.target] || []).push(w);
  });
  // How many aimed at each seat, round by round — what a wizard can read before betting on Phase Shift
  seatsIn.forEach(w => {
    (gs[w].aimHistory || (gs[w].aimHistory = [])).push((gs.focus[w] || []).length);
  });
  // Long grudges (Durin's aiStyle): every time a foe aims at you
  seatsIn.forEach(w => {
    const g = gs[w].grudges || (gs[w].grudges = {});
    (gs.focus[w] || []).forEach(f => {
      g[f] = (g[f] || 0) + 1;
    });
  });
  // Quick spells (Mana Siphon) are paid and steal first, so their target pays from what's left
  const isQuick = w => {
    const a = acts[w],
      sp = a.sig && sigById(w, a.sig);
    return !!(sp && sp.el.quick);
  };
  seatsIn.filter(isQuick).forEach(w => {
    payForAction(w, acts[w]);
    if (acts[w].outcome === 'cast') quickSteal(w, acts[w]);
  });
  seatsIn.filter(w => !isQuick(w)).forEach(w => payForAction(w, acts[w]));

  const tiers = [];
  seatsIn.forEach(who => {
    const pri = actionPriority(acts[who]);
    let tier = tiers.find(t => t.pri === pri);
    if (!tier) {
      tier = { pri, seats: [] };
      tiers.push(tier);
    }
    tier.seats.push(who);
  });
  tiers.sort((a, b) => a.pri - b.pri);

  let ti = 0;
  const runTier = () => {
    if (!battleRunning || gameEnded) return;
    if (ti >= tiers.length) {
      endSimRound();
      return;
    }
    const tier = tiers[ti++],
      seats = tier.seats;
    if (ELEM_STAGE_BANNERS[tier.pri])
      addFloat(bW * 0.5, bH * 0.14, ELEM_STAGE_BANNERS[tier.pri], '#f0cc6a', 15);
    let si = 0;
    deferWinCheck = true;
    const next = () => {
      if (!battleRunning) return;
      // An effect still playing out (Counter's arc) holds the round until it lands
      const hold = simMode ? 0 : (gs.fxHold || 0) - Date.now();
      if (hold > 0) {
        setTimeout(next, hold);
        return;
      }
      if (si >= seats.length) {
        settleWin();
        runTier();
        return;
      }
      const who = seats[si++];
      if (gs[who].out) {
        next();
        return;
      } // knocked out earlier this round
      executeElemental(who, acts[who], next);
    };
    next();
  };
  runTier();
}

// Round-end effects on `who`: DoTs, regen, the foe's minions, durations, then mana income.
// Callers defer win checks so simultaneous tick deaths resolve as a draw.
function tickRound(who) {
  // In the Infernal Gate this round: nothing reaches him, and his effects wait for him (income still comes)
  const g = gs[who].gate;
  if (!(g && g.until >= gs.round - 1)) elemTickEffects(who);
  secondWind(who);
  easeOf(who);
  gs[who].mana = isSpelljack(who)
    ? Math.min(SPELLJACK.cap, gs[who].mana + Math.max(0, SPELLJACK.income - incomeDrainOf(who)))
    : Math.min(MAX_MANA, gs[who].mana + elemIncome(who));
  briarRegrow(who);
  skinUpkeep(who);
  spellUpkeep(who);
}

function runRoundTicks() {
  if (fieldHooks) fieldHooks.acting(null);
  deferWinCheck = true;
  activeSeats().forEach(tickRound);
  dropFallenUpkeep();
  activeSeats().forEach(w => {
    const st = gs[w];
    st.lastRoundLoss = Math.max(0, (st.hpAtRoundStart ?? st.hp) - st.hp);
  });
  settleWin();
}

// End-of-round cleanup, then round-end ticks on the shared screen, then the next pick phase.
function endSimRound() {
  if (!battleRunning || gameEnded) return;
  gs.myTurn = false;
  gs.busy = true;
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (ELEM_WARD_ROUNDS && st.shield > 0) {
      st.shield--;
      if (st.shield <= 0) clearAllWards(st);
    }
    // Eldrin's Ward (holdWard) braces the ward: it doesn't wear away while the Ward lasts
    const braced = (st.effects || []).some(e => e.holdWard);
    if (ELEM_WARD_DECAY < 1 && st.shield > 0 && !braced)
      st.shieldHp = Math.max(1, Math.round(st.shieldHp * ELEM_WARD_DECAY));
    if (ELEM_WARD_WEAR && hasWard(st) && !braced) {
      // Every layer wears, so stacking costs upkeep and a stack can't sit untouched for good
      // A sealed layer doesn't wear
      // (innerWear false: only the outer layer wears; the ones beneath wait untouched)
      // Bedrock (a holdWear signature ward) doesn't wear either
      // A Water ward ebbs and flows: it regains its tide (up to what it was raised with) instead of wearing
      const tide = ELEM_WARD_TRAITS.tide;
      if (WARD_RULES.innerWear !== false)
        st.wardInner = (st.wardInner || []).filter(l => {
          if (l.type === 'water' && tide) {
            l.hp = Math.min(l.top || l.hp, l.hp + tide);
            return true;
          }
          return l.sealed || sigHoldsWear(l.sig) || (l.hp -= ELEM_WARD_WEAR) > 0;
        });
      if (st.shieldType === 'water' && tide)
        st.shieldHp = Math.min(st.wardTop || st.shieldHp, st.shieldHp + tide);
      else if (!st.wardSealed && !sigHoldsWear(st.wardSig)) {
        st.shieldHp -= ELEM_WARD_WEAR;
        if (st.shieldHp <= 0) clearOuterWard(st);
      }
    }
  });
  gs.round++;
  if (GAME_OPTIONS.longDuels === 'draw' && gs.round > GAME_OPTIONS.roundLimit) {
    timeUp();
    return;
  }
  if (suddenDeathLevel() === 1 && !simMode) {
    addFloat(bW * 0.5, bH * 0.22, '⚡ SUDDEN DEATH ⚡', '#ff5566', 22);
    flash('#ff3344');
  }
  if (simMode) {
    runRoundTicks();
    if (battleRunning && !gameEnded) gateExits(() => {});
    return;
  }

  const delay = Math.max(0, (gs.lastAnimEnd || 0) - Date.now()) + 600;
  if (aiTid) clearTimeout(aiTid);
  aiTid = setTimeout(() => {
    if (!battleRunning || gameEnded) return;
    const floatsBefore = gs.floats.length;
    runRoundTicks();
    if (!battleRunning || gameEnded) return;
    // Give any tick numbers time to be read before the screen is handed over
    gateExits(() => {
      aiTid = setTimeout(beginPickPhase, gs.floats.length > floatsBefore ? 1300 : 200);
    });
  }, delay);
}

function elemTickEffects(who) {
  const st = gs[who],
    x = seatX(who);
  effectsOf(st, 'dot').forEach(e => {
    dmgSource = e.from;
    e.tick = (e.tick || 0) + 1;
    if (foreseeBlock(who, e.icon)) return;
    const dmg = Math.round(
      (e.ramp ? e.ramp[Math.min(e.tick, e.ramp.length) - 1] : e.dmg) *
        suddenDeathMult() *
        ((e.dmgKind === 'physical' || e.bypassWard) && knows(who, 'stomach') ? BASICS.stomach.mult : 1)
    );
    // Ticks hit a ward first, like any damage — unless the effect isn't magic and seeps past wards (bypassWard: Caustic Bomb's poison)
    if (
      e.bypassWard ||
      (!hasWard(st) && !guardingFor(who).length && !(e.dmgKind === 'physical' && skinOn(st)))
    ) {
      if (e.bypassWard && hasWard(st)) addFloat(x, bH * 0.3, e.icon + ' Seeps past the ward!', '#99dd55', 11);
      elemFloatDmg(who, dmg, e.icon, e.dmgKind === 'physical' ? PHYSICAL_LOOK.col : '#cc88ff');
    } else
      elemIncoming(
        who,
        dmg,
        e.elem || 'arcane',
        e.icon,
        e.dmgKind === 'physical' ? PHYSICAL_LOOK.col : '#cc88ff',
        true,
        null,
        false,
        0,
        e.dmgKind || 'magic',
        true
      ); // ticks are magic unless the effect says (Vine Whip's vines are physical)
    const tick = TICK_VFX[e.id] || TICK_VFX[e.elem];
    if (tick) tick(x, wizMidY(x));
    if (e.manaDrain) {
      const d = Math.min(st.mana, e.manaDrain);
      st.mana -= d;
      if (d) addFloat(x, bH * 0.46, '−' + d + ' Mana', '#88aaff', 11);
    }
  });
  effectsOf(st, 'regen').forEach(e => {
    if (st.hp <= 0) return;
    elemHeal(who, e.perRound, e.icon);
    (TICK_VFX[e.id] || TICK_VFX.regen)(x, wizMidY(x));
  });
  // Rootsong (Sylvara's, js/explore_sylvara.js): everyone on her side mends while she stands and sings
  effectsOf(st, 'rootsong').forEach(e => {
    if (st.hp <= 0) return;
    [who]
      .concat(alliesOf(who))
      .filter(w => gs[w] && !gs[w].out && gs[w].hp > 0)
      .forEach(w => {
        elemHeal(w, e.perRound, e.icon);
        TICK_VFX.regen(seatX(w), wizMidY(seatX(w)));
      });
  });
  // Healing minions (Gretch's Bone Totem): heal their owner every round while they stand
  effectsOf(st, 'minion')
    .filter(m => m.heal)
    .forEach(m => {
      if (st.hp <= 0) return;
      elemHeal(who, Math.round(m.heal * suddenDeathMult()), m.icon);
      (TICK_VFX[m.id] || TICK_VFX.regen)(x, wizMidY(x));
    });
  activeSeats()
    .filter(o => o !== who && minionTarget(o) === who)
    .forEach(owner => {
      // Danse Macabre (Daveron): every skeleton strikes harder while it lasts
      const danse = effectsOf(gs[owner], 'danse').reduce((a, e) => a + e.bonus, 0);
      const guarding = stanceOf(owner).mode === 'guard';
      effectsOf(gs[owner], 'minion')
        .filter(m => m.dmg && !(guarding && isBody(m)))
        .forEach(m => {
          // a totem doesn't strike; guarding bodies don't either
          const el = hitLook(m.elem, 'physical');
          dmgSource = owner;
          const bonus = m.minion === 'skeleton' ? danse : 0;
          // A minion's strike is a strike: Vanish, Blink's dodge, Foresight, resistance and vulnerability all
          // meet it as they meet the owner's own (strikeResolve). Retaliation and element riders don't.
          // It's a blow (physical): a Guard blocks it, Steelhide soaks it, a ward doesn't stop it.
          if (MINION_STRIKES_ARE_STRIKES) {
            const mo = { power: m.dmg + bonus, elem: m.elem || 'earth', dmgKind: 'physical' };
            const r = strikeResolve(owner, who, mo, { mult: 1, bonus: 0 });
            if (r.miss) {
              if (!simMode) strikeMiss(owner, r, mo);
              return;
            }
            elemIncoming(who, r.dmg, mo.elem, m.icon, el.col, true, null, false, 0, 'physical');
          } else {
            if (foreseeBlock(who, m.icon)) return;
            elemIncoming(
              who,
              Math.round((m.dmg + bonus) * suddenDeathMult()),
              m.elem || 'earth',
              m.icon,
              el.col,
              true,
              null,
              false,
              0,
              'physical'
            ); // minions hit physically
          }
          if (bonus && TICK_VFX.dansemacabre) TICK_VFX.dansemacabre(x, wizMidY(x));
          if (MINION_VFX[m.minion]) MINION_VFX[m.minion](x, wizMidY(x));
        });
    });
  const expired = [];
  st.effects.forEach(e => {
    if (e.rounds != null && --e.rounds <= 0) expired.push(e);
  });
  if (expired.length) {
    st.effects = st.effects.filter(e => !expired.includes(e));
    syncMinionVisuals(st);
  }
}
