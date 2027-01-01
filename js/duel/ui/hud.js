// The panels round a battle: HP, mana, status tags and the action bar.

function refreshStatusBar() {
  document.getElementById('statusbar').innerHTML = elemStatusTags().join('');
}

function refreshHUD() {
  if (PLAYERS.length > 2 || multiMode) {
    refreshMultiHUD();
    refreshActionBar();
    return;
  }
  document.getElementById('p1hpf').style.height = Math.max(0, (gs.p1.hp / gs.p1.maxHp) * 100) + '%';
  document.getElementById('p2hpf').style.height = Math.max(0, (gs.p2.hp / gs.p2.maxHp) * 100) + '%';
  document.getElementById('sh1').style.opacity = hasWard(gs.p1) ? '1' : '0.18';
  document.getElementById('sh2').style.opacity = hasWard(gs.p2) ? '1' : '0.18';
  const fs2 = document.getElementById('fs2');
  if (fs2) fs2.style.opacity = effectsOf(gs.p2, 'absorbNext').length ? '1' : '0';
  const ct1 = document.getElementById('ct1');
  if (ct1) ct1.classList.toggle('active', effectsOf(gs.p1, 'counter').length > 0);
  const ct2 = document.getElementById('ct2');
  if (ct2) ct2.classList.toggle('active', effectsOf(gs.p2, 'counter').length > 0);
  document.getElementById('roundlbl').textContent = 'Round ' + gs.round;
  if (twoPlayerMode) {
    const fightLbl = document.getElementById('fightlbl');
    if (fightLbl) {
      const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
      const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
      fightLbl.textContent = 'P1 ' + p1s + ' vs P2 ' + p2s;
    }
  }
  refreshMana('mfill1', 'mval1', gs.p1.mana);
  refreshMana('mfill2', 'mval2', gs.p2.mana);
  refreshActionBar();
}

// 3–4 wizards: one compact card per seat (built by buildMultiHUD when the duel starts)
function buildMultiHUD() {
  const wv = survival && SURVIVAL_WAVES[survival.wave];
  document.getElementById('mhud').innerHTML =
    (wv
      ? `<div class="mh-wave">Wave ${survival.wave + 1} / ${SURVIVAL_WAVES.length} · ${wv.name}</div>`
      : '') +
    PLAYERS.map(w => {
      const cfg = seatCfg(w),
        team = !survival && seatSetup && seatSetup.find(st => st.who === w).team;
      return (
        `<div class="mh-card${cfg.fighter ? ' fighter' : ''}" id="mh-${w}" style="--mh-col:${cfg.col}">` +
        `<img class="mh-img" src="${seatFace(w)}" alt=""><span class="mh-name">${cfg.name}</span>` +
        (team ? `<span class="mh-team">Team ${team}</span>` : '') +
        `<div class="mh-bar mh-hp"><div class="mh-fill"></div><div class="mh-temp" title="Temporary healing: it fades when the fight is over"></div></div><div class="mh-bar mh-mana"><div class="mh-fill"></div></div>` +
        `<div class="mh-nums"><span class="mh-hpn"></span><span class="mh-mn"></span><span class="mh-ward"></span></div></div>`
      );
    }).join('');
}

function refreshMultiHUD() {
  PLAYERS.forEach(w => {
    const card = document.getElementById('mh-' + w),
      st = gs[w];
    if (!card) return;
    card.classList.toggle('out', !!st.out);
    card.classList.toggle('turn', gs.myTurn && gs.turnPlayer === w);
    // temporary healing (Explore fights): the real HP in green, what's above the low in its own hatched shade
    const tmp = tempHp(w),
      real = Math.max(0, st.hp - tmp);
    card.querySelector('.mh-hp .mh-fill').style.width = (real / st.maxHp) * 100 + '%';
    const tEl = card.querySelector('.mh-temp');
    if (tEl) {
      tEl.style.left = (real / st.maxHp) * 100 + '%';
      tEl.style.width = (tmp / st.maxHp) * 100 + '%';
    }
    card.querySelector('.mh-mana .mh-fill').style.width = (st.mana / MAX_MANA) * 100 + '%';
    card.querySelector('.mh-hpn').textContent = '❤' + (tmp ? real + '+' + tmp : st.hp);
    card.querySelector('.mh-mn').textContent = st.cfg && st.cfg.fighter ? '' : '✦' + st.mana;
    card.querySelector('.mh-ward').textContent = hasWard(st) ? '🛡' + wardLabel(st) : '';
  });
}

function refreshMana(fillId, valId, val) {
  document.getElementById(fillId).style.height = (val / MAX_MANA) * 100 + '%';
  document.getElementById(valId).textContent = val;
}

function refreshActionBar() {
  const who = gs.turnPlayer || 'p1';
  const busy = !gs.myTurn || gs.busy;
  Object.keys(ELEM_CATS).forEach(cat => {
    const btn = document.getElementById('bel-' + cat);
    if (btn) btn.classList.toggle('off', busy || !elemCanPick(who, cat));
  });
  const ph = document.getElementById('bel-phase');
  if (ph) {
    ph.style.display = PHASE.enabled && PLAYERS.length > 2 && !isEncounter() ? '' : 'none';
    document.getElementById('bel-phase-cost').textContent = PHASE.cost + ' Mana';
    ph.classList.toggle('off', busy || !phaseReady(who) || hasFreeSpell(who));
  }
  const sc = document.getElementById('bel-stance');
  if (sc) {
    const has = gs[who] && bodiesOf(gs[who]).length > 0 && isHumanSeat(who);
    sc.style.display = has ? '' : 'none';
    if (has) {
      sc.textContent = stanceLabel(who);
      sc.classList.toggle('guarding', stanceOf(who).mode === 'guard');
      sc.disabled = !gs.myTurn;
    }
  }
  const dr = document.getElementById('bel-drink');
  if (dr) {
    const has = !!(gs[who] && gs[who].belt && isHumanSeat(who));
    dr.style.display = has ? '' : 'none';
    if (has) {
      document.getElementById('bel-drink-cost').textContent = gs[who].potions + ' on belt';
      dr.classList.toggle('off', busy || !canDrink(who));
    }
  }
  const mn = document.getElementById('bel-mana');
  if (mn) {
    const has = !!(gs[who] && gs[who].manaDraughts && isHumanSeat(who));
    mn.style.display = has ? '' : 'none';
    if (has) {
      document.getElementById('bel-mana-cost').textContent = gs[who].manaDraughts + ' on belt';
      mn.classList.toggle('off', busy || !canDrinkMana(who));
    }
  }
  ['weak', 'sap'].forEach(k => {
    const v = document.getElementById('bel-vial-' + k);
    if (!v) return;
    const has = vialsOf(who).includes(k) && isHumanSeat(who);
    v.style.display = has ? '' : 'none';
    if (has) v.classList.toggle('off', busy || !canThrow(who, k));
  });
  const med = document.getElementById('bel-meditate');
  if (med) {
    document.getElementById('bel-meditate-cost').textContent =
      gs[who].meditatedRound === gs.round - 1 ? 'Rested' : '+' + meditateGain(who) + ' Mana';
    med.classList.toggle('off', busy || !canMeditate(who));
  }
}

function updateActionBar(cfg) {
  const who = (gs && gs.turnPlayer) || 'p1';
  Object.keys(ELEM_CATS).forEach(cat => {
    const btn = document.getElementById('bel-' + cat);
    btn.style.borderColor = cfg.col;
    btn.style.color = cfg.col;
    // the free Action's line icon (js/wheel_art.js), then the wheel's ring costs
    document.getElementById('bel-' + cat + '-cost').innerHTML = hasFreeSpell(who)
      ? '✨ Free!'
      : `<svg class="abtn-act" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${ACTIONS[cat].id}"/></svg> free · ` +
        elemCost(who, cat, 1) +
        '–' +
        elemCost(who, cat, 3) +
        ' Mana';
  });
}

// The buttons under a battle: the picks, and the free ones that need no minigame
function wireActionBar() {
  // Phase Shift needs no ritual: it's a bet on being targeted, committed straight away
  document.getElementById('bel-phase').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy) return;
    gs.busy = true;
    commitPick(who, { type: 'el', cat: 'phase', ok: true, target: who });
  });
  // a draught from your belt (Explore): a Guard and a drink, committed straight away
  document.getElementById('bel-drink').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy || !canDrink(who)) return;
    gs.busy = true;
    commitPick(who, drinkPick(who));
  });
  // a mana draught from your belt (Explore): a Guard and +MANA_DRAUGHT mana
  document.getElementById('bel-mana').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy || !canDrinkMana(who)) return;
    gs.busy = true;
    commitPick(who, manaPick(who));
  });
  // a thrown vial (Explore, POISON): free, aimed at a foe, no minigame
  ['weak', 'sap'].forEach(k =>
    document.getElementById('bel-vial-' + k).addEventListener('click', e => {
      if (e.currentTarget.classList.contains('off')) return;
      castVial(k);
    })
  );
  // Meditate is a plain choice too: no ritual, no target
  document.getElementById('bel-meditate').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy) return;
    gs.busy = true;
    commitPick(who, { type: 'el', cat: 'meditate', ok: true });
  });
  document.querySelectorAll('.abtn-elem').forEach(btn => {
    btn.addEventListener('click', () => openElemWheel(btn.dataset.cat));
  });
  document.getElementById('bel-stance').addEventListener('click', () => {
    const who = gs.turnPlayer || 'p1';
    if (!gs.myTurn || !bodiesOf(gs[who]).length) return;
    gs[who].minionStance = nextStance(who); // free: no turn spent
    refreshActionBar();
    refreshStatusBar();
  });
}
