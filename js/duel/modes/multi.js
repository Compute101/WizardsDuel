// Three and four wizards.

// 3–4 wizard duels on one device: multiSetup is chosen on the setup screen, multiPicks on the character screen
let multiMode = false,
  multiPicks = [];
// aiPick 'random': AI seats get a random wizard (none picked twice); 'choose': the player picks them too
const multiSetup = { n: 4, format: 'ffa', human: [true, true, false, false], aiPick: 'random' };

// 3–4 seats: knock out every seat at 0 HP; the duel ends when one team (or nobody) is left
function eliminateSeats() {
  dmgSource = null;
  exploreBind();
  const down = activeSeats().filter(w => gs[w].hp <= 0);
  down.forEach((w, i) => {
    const st = gs[w];
    st.out = true;
    st.effects = [];
    st.wardInner = [];
    st.wardSealed = false;
    st.shield = 0;
    st.shieldHp = 0;
    st.shieldType = null;
    syncMinionVisuals(st);
    gs[w + 'anim'] = st.calmed ? 'idle' : 'death';
    (gs.outOrder || (gs.outOrder = [])).push({ who: w, round: gs.round });
    if (st.calmed)
      addFloat(seatX(w), bH * (0.2 + 0.06 * i), '🌿 ' + seatCfg(w).name + ' settles down', '#9be8a8', 16);
    else addFloat(seatX(w), bH * (0.2 + 0.06 * i), '☠ ' + seatCfg(w).name + ' is out!', '#ff6677', 15);
  });
  down.forEach(w => {
    const by = (gs.roundDmg || {})[w] || {},
      most = Math.max(0, ...Object.values(by));
    const top = Object.keys(by).filter(src => by[src] === most && most > 0 && gs[src] && !gs[src].out);
    const k = top.length ? top[Math.floor(_rng() * top.length)] : null,
      ks = k && gs[k];
    if (!ks || ks.out || ks.hp <= 0 || (!ELEM_KO_BOUNTY.hp && !ELEM_KO_BOUNTY.mana)) return;
    if (seatCfg(w).fighter || seatCfg(k).fighter) return; // encounters: no bounty either way
    if (gs[w].bound) return;
    const hp0 = ks.hp,
      mana0 = ks.mana;
    ks.hp = Math.min(ks.maxHp, ks.hp + ELEM_KO_BOUNTY.hp);
    ks.mana = Math.min(MAX_MANA, ks.mana + ELEM_KO_BOUNTY.mana);
    (gs.koBy || (gs.koBy = {}))[w] = k;
    // Name the fallen wizard so the reward isn't mistaken for whatever spell was resolving
    const kx = seatX(k),
      gain = [
        ks.hp > hp0 ? '+' + (ks.hp - hp0) + ' HP' : '',
        ks.mana > mana0 ? '+' + (ks.mana - mana0) + ' Mana' : ''
      ]
        .filter(Boolean)
        .join(' ');
    addFloat(kx, bH * 0.2, "🏆 KO'd " + seatCfg(w).name + '!', '#f0cc6a', 15);
    if (gain) addFloat(kx, bH * 0.27, 'Bounty: ' + gain, '#f0cc6a', 12);
    if (!simMode) {
      vfxRing(kx, wizFeetY(), ['#f0cc6a', '#fff2b0', '#ffffff'], 22, {
        r: 0.09,
        ry: 0.025,
        spd: 0.6,
        lift: -0.6,
        out: true,
        noGrav: true,
        dec: 0.015
      });
      vfxFountain(kx, wizMidY(kx), ['#f0cc6a', '#ffe27a', '#ffffff'], 18, {
        spread: 0.5,
        min: 0.8,
        var: 1.6,
        w: 0.08,
        lift: -0.3,
        sz: 2.5,
        dec: 0.012
      });
    }
  });
  const teams = [...new Set(activeSeats().map(seatTeam))];
  if (teams.length > 1) return;
  if (survival && teams[0] === 'A' && waveCleared()) return; // Survival: on to the next wave
  if (simMode) {
    gameEnded = true;
    simOutcome = teams.length ? teams[0] : 'draw';
    return;
  }
  if (multiMode) showMultiEnd(teams[0] || null);
  else endGame(teams.length ? teams[0] === seatTeam('p1') : 'draw');
}

// Results of a 3–4 wizard duel: the winner(s), then everyone else by when they were knocked out
function showMultiEnd(team) {
  if (fieldHooks) return fieldHooks.battleEnd(team);
  if (gameEnded) return;
  gameEnded = true;
  gs.myTurn = false;
  gs.busy = true;
  const winners = team ? PLAYERS.filter(w => seatTeam(w) === team) : [];
  if (exploreFight) {
    const won = team === seatTeam('p1');
    exploreFight.won = won;
    trackLows();
    const faded = PLAYERS.some(w => tempHp(w) > 0);
    exploreFight.allyHp = [...Array(exploreFight.allies)].map((_, i) => {
      const w = 'p' + (i + 2);
      return gs[w] && !gs[w].out
        ? Math.max(0, gs[w].lowHp != null ? Math.min(gs[w].hp, gs[w].lowHp) : gs[w].hp)
        : 0;
    });
    exploreFight.allyArmour = [...Array(exploreFight.allies)].map(
      (_, i) => !!gs['p' + (i + 2)] && armourBrokeFor('p' + (i + 2))
    );
    exploreFight.allySpent = [...Array(exploreFight.allies)].map(
      (_, i) => !!(gs['p' + (i + 2)] && gs['p' + (i + 2)].spent)
    );
    exploreFight.allyGuards = [...Array(exploreFight.allies)].map((_, i) =>
      gs['p' + (i + 2)] ? guardsLeft('p' + (i + 2)) : null
    );
    // what's left of the other side, and of you (the Moriquende turns a lost fight into losses on both sides)
    const foeSeats = PLAYERS.filter(w => seatTeam(w) !== seatTeam('p1'));
    const foeMax = foeSeats.reduce((t, w) => t + gs[w].maxHp, 0) || 1;
    exploreFight.info = {
      foeLeft: foeSeats.reduce((t, w) => t + (gs[w].out ? 0 : Math.max(0, gs[w].hp)), 0) / foeMax,
      hpEnd: Math.max(
        0,
        carriesWounds('p1') && gs.p1.lowHp != null ? Math.min(gs.p1.hp, gs.p1.lowHp) : gs.p1.hp
      ),
      maxHp: gs.p1.maxHp,
      rounds: gs.round,
      // each foe seat's HP left (as a share of its max), and the ones Durin bound (by foe index)
      foeHp: foeSeats.map(w => (gs[w].out ? 0 : Math.max(0, gs[w].hp) / gs[w].maxHp)),
      bound: exploreFight.bind ? exploreFight.bind.bound.slice() : [],
      runesUsed: exploreFight.bind ? Object.assign({}, exploreFight.bind.used) : {}
    };
    // the temporary healing fades off the bars before the result comes up
    if (faded)
      setTimeout(() => {
        settleLows();
        refreshMultiHUD();
      }, 700);
    setTimeout(() => {
      battleRunning = false;
      document.getElementById('ovico').textContent = won ? '✦' : '☠';
      const title = document.getElementById('ovtitle');
      const T = exploreFight.text || {};
      title.textContent = won
        ? T.winTitle || 'The Echoes Scatter'
        : T.loseTitle || (gs.timeUp ? 'Driven Back' : 'Overcome');
      title.style.color = won ? seatCfg('p1').col : '#ff6677';
      document.getElementById('ovdesc').textContent = won
        ? T.win || 'They will gather again at the Wound, in time. For now, the street is yours.'
        : T.lose || seatCfg('p1').name + ' falls back, burnt and bruised, to the last safe place.';
      if (faded && won)
        document.getElementById('ovdesc').textContent += ' The healing of the fight fades with it.';
      document.getElementById('btn-continue').textContent = 'Back to the Map';
      document.getElementById('overlay').classList.add('active');
    }, 1800);
    return;
  }
  recordMulti(team, winners);
  const names = ws => ws.map(w => seatCfg(w).name).join(' & ');
  if (survival) {
    // The end of a Survival run: every wave cleared, or how far the wizard got
    const won = team === seatTeam('p1'),
      n = SURVIVAL_WAVES.length,
      wv = SURVIVAL_WAVES[survival.wave];
    const cleared = won ? n : survival.wave,
      prev = survivalBest()[survival.wizKey] || 0;
    saveSurvivalBest(survival.wizKey, cleared);
    setTimeout(() => {
      battleRunning = false;
      document.getElementById('ovico').textContent = won ? '🏆' : '☠';
      const title = document.getElementById('ovtitle');
      title.textContent = won
        ? 'Survived Every Wave!'
        : gs.timeUp
          ? 'Held to a Standstill'
          : 'Fell on Wave ' + (survival.wave + 1);
      title.style.color = won ? seatCfg('p1').col : '#ff6677';
      const name = seatCfg('p1').name;
      document.getElementById('ovdesc').textContent =
        (won
          ? `${name} cut through all ${n} waves, ${wv.name} last.`
          : `${name} cleared ${cleared} of ${n} waves before the ${wv.name} won.`) +
        (cleared > prev ? '  ·  New best!' : prev ? `  ·  Best: ${prev}` : '');
      document.getElementById('btn-continue').textContent = 'Back to Title';
      document.getElementById('overlay').classList.add('active');
    }, 1800);
    return;
  }
  const out = (gs.outOrder || [])
    .slice()
    .reverse()
    .filter(o => !winners.includes(o.who));
  const places = [];
  if (winners.length) places.push(names(winners));
  else if (gs.timeUp) places.push(names(activeSeats())); // everyone still standing shares first
  out.forEach((o, i) => {
    if (i && o.round === out[i - 1].round) places[places.length - 1] += ' & ' + seatCfg(o.who).name;
    else places.push(seatCfg(o.who).name);
  });
  setTimeout(() => {
    battleRunning = false;
    document.getElementById('ovico').textContent = winners.length ? '🏆' : '⚡';
    const title = document.getElementById('ovtitle');
    title.textContent = !winners.length
      ? gs.timeUp
        ? "⌛ Time's Up — A Draw!"
        : 'Everyone Fell — A Draw!'
      : team.length === 1
        ? 'Team ' + team + ' Wins!'
        : names(winners) + (winners.length > 1 ? ' Win!' : ' Wins!');
    title.style.color = winners.length ? seatCfg(winners[0]).col : '#ff8844';
    document.getElementById('ovdesc').textContent = places
      .map((n, i) => ['1st', '2nd', '3rd', '4th'][i] + ' ' + n)
      .join('  ·  ');
    document.getElementById('btn-continue').textContent = 'Back to Title';
    document.getElementById('overlay').classList.add('active');
  }, 1800);
}

function endMultiMode() {
  multiMode = false;
  multiPicks = [];
  survival = null;
  encounterPending = false;
  setupSeats(null);
  document.getElementById('battle-screen').classList.remove('multi');
  document.getElementById('hud').classList.remove('multi');
  document.getElementById('btn-continue').textContent = 'Continue';
}

function startMultiBattle(list) {
  const seats =
    list ||
    multiPicks.map((key, i) => ({
      key,
      human: multiSetup.human[i],
      team: multiSetup.format === '2v2' ? (i < 2 ? 'A' : 'B') : undefined
    }));
  setupSeats(seats);
  p1Key = seats[0].key;
  p1Cfg = seats[0].cfg || defOf(p1Key);
  p2Key = seats[1].key;
  p2Cfg = seats[1].cfg || defOf(p2Key);
  tournamentQueue = [];
  twoPlayerMode = false;
  trainingMode = false;
  document.getElementById('btn-training-menu').style.display = 'none';
  document.getElementById('battle-screen').classList.add('multi');
  document.getElementById('hud').classList.add('multi');
  loadSprites();
  newState();
  buildMultiHUD();
  updateActionBar(seatCfg('p1'));
  gs.myTurn = false;
  gs.busy = true;
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
  setTimeout(beginPickPhase, 200);
}

// Setup screen: how many wizards, the format, and who is played by a person
function renderMultiSetup() {
  const ov = document.getElementById('multi-overlay');
  if (multiSetup.n < 4) multiSetup.format = 'ffa';
  ov.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === multiSetup.n));
  ov.querySelectorAll('[data-format]').forEach(b => {
    b.classList.toggle('on', b.dataset.format === multiSetup.format);
    b.disabled = b.dataset.format === '2v2' && multiSetup.n < 4;
  });
  let html = '';
  for (let i = 0; i < multiSetup.n; i++) {
    const team = multiSetup.format === '2v2' ? (i < 2 ? 'Team A' : 'Team B') : '';
    html +=
      `<div class="mo-row"><span class="mo-lbl">Wizard ${i + 1}</span><span class="mo-seat-team">${team}</span>` +
      `<button class="mo-opt${multiSetup.human[i] ? ' on' : ''}" data-seat="${i}" data-human="1">Player</button>` +
      `<button class="mo-opt${multiSetup.human[i] ? '' : ' on'}" data-seat="${i}" data-human="0"${i === 0 ? ' disabled' : ''}>AI</button></div>`;
  }
  document.getElementById('mo-seats').innerHTML = html;
  const anyAI = multiSetup.human.slice(0, multiSetup.n).some(h => !h);
  ov.querySelectorAll('[data-aipick]').forEach(b => {
    b.classList.toggle('on', b.dataset.aipick === multiSetup.aiPick);
    b.disabled = !anyAI;
  });
}

// Random AI wizards: fill every AI seat from the current pick up to the next player's seat
function randomAISeat(i) {
  return multiSetup.aiPick === 'random' && !multiSetup.human[i];
}

function fillRandomAISeats() {
  while (multiPicks.length < multiSetup.n && randomAISeat(multiPicks.length)) {
    const pool = Object.keys(CHAR_DEFS).filter(k => !multiPicks.includes(k));
    multiPicks.push(pool[Math.floor(Math.random() * pool.length)]);
  }
}

function labelMultiPick() {
  const i = multiPicks.length,
    lbl = document.getElementById('char-player-label');
  const team = multiSetup.format === '2v2' ? ' · Team ' + (i < 2 ? 'A' : 'B') : '';
  const who = hasProfiles() && multiSetup.human[i] && Profiles.nameOf('p' + (i + 1));
  lbl.textContent = (who || 'Wizard ' + (i + 1)) + (multiSetup.human[i] ? '' : ' (AI)') + team + ': Choose';
  lbl.style.display = '';
}

// The Duel menu's 3–4 Wizards: who plays each seat, then the picks
function wireMulti() {
  document.getElementById('btn-duel-multi').addEventListener('click', () => {
    showDuelMenu(false);
    renderMultiSetup();
    document.getElementById('multi-overlay').classList.add('show');
  });
  document.getElementById('multi-overlay').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.n) multiSetup.n = +b.dataset.n;
    else if (b.dataset.format) multiSetup.format = b.dataset.format;
    else if (b.dataset.seat) multiSetup.human[+b.dataset.seat] = b.dataset.human === '1';
    else if (b.dataset.aipick) multiSetup.aiPick = b.dataset.aipick;
    else return;
    renderMultiSetup();
  });
  document.getElementById('btn-multi-back').addEventListener('click', () => {
    document.getElementById('multi-overlay').classList.remove('show');
    showDuelMenu(true);
  });
  document.getElementById('btn-multi-go').addEventListener('click', () => {
    document.getElementById('multi-overlay').classList.remove('show');
    const go = () => {
      trainingMode = false;
      twoPlayerMode = false;
      multiMode = true;
      multiPicks = [];
      labelMultiPick();
      showScreen('char-screen');
    };
    if (!hasProfiles()) {
      go();
      return;
    }
    // Every player seat after the first says who's playing it (seat 1 is the active profile)
    const extra = [];
    for (let i = 1; i < multiSetup.n; i++) if (multiSetup.human[i]) extra.push(i);
    Profiles.choosePlayers(
      extra.map(i => 'Wizard ' + (i + 1)),
      ids => {
        const map = { p1: activeProfileId() };
        extra.forEach((i, j) => (map['p' + (i + 1)] = ids[j]));
        Profiles.setSeats(map);
        go();
      },
      () => document.getElementById('multi-overlay').classList.add('show')
    );
  });
}
