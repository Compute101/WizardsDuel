// The end of a duel: knockouts, the result screen, retrying.

function showRetryScreen() {
  if (retryCountdownId) {
    clearInterval(retryCountdownId);
    retryCountdownId = null;
  }
  const overlay = document.getElementById('retry-overlay');
  const cdEl = document.getElementById('retry-countdown');
  const btn = document.getElementById('retry-btn');
  let timeLeft = 10;

  // Populate opponent taunt
  if (p2Cfg && p2Cfg.taunts && p2Cfg.taunts.length) {
    const taunt = p2Cfg.taunts[Math.floor(_rng() * p2Cfg.taunts.length)];
    document.getElementById('retry-portrait').src = 'portraits/small/' + p2Key + '.jpg';
    document.getElementById('retry-portrait').alt = p2Cfg.name;
    document.getElementById('retry-taunt-text').textContent = '“' + taunt + '”';
    document.getElementById('retry-taunt-attr').textContent = '— ' + p2Cfg.name + ', ' + p2Cfg.title;
    document.getElementById('retry-taunt-attr').style.color = p2Cfg.col || '#f0cc6a';
    document.getElementById('retry-taunt-bubble').style.borderColor = p2Cfg.col || '#f0cc6a';
  }

  overlay.style.animation = 'none';
  overlay.offsetHeight; // force reflow to restart CSS animation
  overlay.classList.add('active');
  cdEl.textContent = timeLeft;
  cdEl.classList.remove('urgent');

  retryCountdownId = setInterval(() => {
    timeLeft--;
    cdEl.textContent = timeLeft;
    if (timeLeft <= 3) cdEl.classList.add('urgent');
    if (timeLeft <= 0) {
      clearInterval(retryCountdownId);
      retryCountdownId = null;
      onRetryExpired(overlay);
    }
  }, 1000);

  btn.onclick = () => {
    clearInterval(retryCountdownId);
    retryCountdownId = null;
    onRetryContinue(overlay);
  };
}

function onRetryContinue(overlay) {
  overlay.classList.remove('active');
  anim('p1', 'cast', 1200);
  const px = seatX('p1'),
    py = bH * 0.65;
  spawnParts(px, py, p1Cfg.col, 28);
  spawnParts(px, py - bH * 0.06, '#ffffff', 14);
  addFloat(px, py, '✨ CONTINUE!', '#f0cc6a', 14);
  setTimeout(() => {
    battleRunning = false;
    startNextBattle();
  }, 1400);
}

function onRetryExpired(overlay) {
  if (aiTid) {
    clearTimeout(aiTid);
    aiTid = null;
  }
  overlay.style.transition = 'background 0.8s ease-in';
  overlay.style.background = 'rgba(0,0,0,0.96)';
  setTimeout(() => {
    battleRunning = false;
    gameEnded = false;
    overlay.classList.remove('active');
    overlay.style.transition = '';
    overlay.style.background = '';
    showScreen('title-screen');
  }, 900);
}

// The round limit is reached (long duels set to Draw): nobody wins
function timeUp() {
  gs.timeUp = true;
  if (simMode) {
    gameEnded = true;
    simOutcome = 'draw';
    return;
  }
  if (PLAYERS.length > 2) showMultiEnd(null);
  else endGame('draw');
}

// 3–4 seats: whoever lands a knock-out claims a bounty, so allies race each other for the kill
const ELEM_KO_BOUNTY = { hp: 12, mana: 5 };

function checkWin() {
  if (PLAYERS.length > 2) {
    if (!deferWinCheck) eliminateSeats();
    return;
  }
  const p1Dead = gs.p1.hp <= 0,
    p2Dead = gs.p2.hp <= 0;
  if (!p1Dead && !p2Dead) return;
  // Deferred: remember every KO seen until settleWin (a later heal doesn't undo it)
  if (deferWinCheck) {
    pendingWin = {
      p1Dead: p1Dead || !!(pendingWin && pendingWin.p1Dead),
      p2Dead: p2Dead || !!(pendingWin && pendingWin.p2Dead)
    };
    return;
  }
  declareKO(p1Dead, p2Dead);
}

// End a deferred-win window (simultaneous tier or round ticks) and apply any KOs.
function settleWin() {
  deferWinCheck = false;
  if (PLAYERS.length > 2) {
    eliminateSeats();
    return;
  }
  const pw = pendingWin;
  pendingWin = null;
  if (pw) declareKO(pw.p1Dead || gs.p1.hp <= 0, pw.p2Dead || gs.p2.hp <= 0);
  else checkWin();
}

function declareKO(p1Dead, p2Dead) {
  if (simMode) {
    gameEnded = true;
    simOutcome = p1Dead && p2Dead ? 'draw' : p1Dead ? 'p2' : 'p1';
    return;
  }
  if (p1Dead && p2Dead) {
    endGame('draw');
    return;
  }
  if (p1Dead) {
    if (trainingMode) {
      resetTrainingRound('p1');
      return;
    }
    endGame(false);
  } else {
    if (trainingMode) {
      resetTrainingRound('p2');
      return;
    }
    endGame(true);
  }
}

// A 1v1 duel (Arcade or 2 Player): won is true / false / 'draw' from p1's side
function recordDuel(won) {
  if (!hasProfiles()) return;
  if (trainingMode || simMode) {
    Profiles.showSummary([]);
    return;
  }
  const ids = Profiles.seats,
    rounds = gs.round || 0;
  const res = w => (won === 'draw' ? 'draw' : (w === 'p1') === !!won ? 'win' : 'loss');
  const mode = twoPlayerMode ? 'versus' : tournamentQueue.length ? 'arcade' : 'duel';
  const out = ['p1', 'p2']
    .filter(w => ids[w] && (w === 'p1' || twoPlayerMode))
    .map(w => {
      const foe = w === 'p1' ? 'p2' : 'p1';
      const o = {
        mode,
        char: w === 'p1' ? p1Key : p2Key,
        result: res(w),
        rounds,
        foes: [{ char: w === 'p1' ? p2Key : p1Key, pid: twoPlayerMode ? ids[foe] : null }]
      };
      if (mode === 'arcade') {
        o.arcadeStage = tournamentIndex + 1;
        o.arcadeClear = won === true && tournamentIndex >= tournamentQueue.length - 1;
      }
      return Profiles.recordGame(ids[w], o);
    });
  Profiles.showSummary(out);
}

// A 3–4 wizard duel or an Encounter: team is the winning team (null for a draw)
function recordMulti(team, winners) {
  if (!hasProfiles()) return;
  if (simMode) {
    Profiles.showSummary([]);
    return;
  }
  const ids = Profiles.seats,
    rounds = gs.round || 0;
  const out = PLAYERS.filter(w => ids[w] && isHumanSeat(w)).map(w => {
    const result = !team ? 'draw' : seatTeam(w) === team ? 'win' : 'loss';
    // Survival: a run counts as a win only when every wave falls; the profile keeps the waves cleared
    if (survival) {
      const waves = team === seatTeam('p1') ? SURVIVAL_WAVES.length : survival.wave;
      return Profiles.recordGame(ids[w], {
        mode: 'encounter',
        char: seatKey(w),
        result: waves >= SURVIVAL_WAVES.length ? 'win' : 'loss',
        rounds,
        waves,
        foes: []
      });
    }
    // A loss counts against the winners only, not the others who fell too
    const foes = PLAYERS.filter(
      f => seatTeam(f) !== seatTeam(w) && (result !== 'loss' || winners.includes(f))
    ).map(f => ({ char: seatKey(f), pid: ids[f] || null }));
    // Place: the winners share 1st; everyone else by when they fell
    const order = (gs.outOrder || [])
      .slice()
      .reverse()
      .map(o => o.who)
      .filter(x => !winners.includes(x));
    const place = result === 'win' ? 1 : winners.length + order.indexOf(w) + 1;
    return Profiles.recordGame(ids[w], {
      mode: 'multi',
      char: seatKey(w),
      result,
      rounds,
      foes,
      place: place > 0 ? place : null
    });
  });
  Profiles.showSummary(out);
}

function endGame(won) {
  if (gameEnded) return;
  // an Explore fight with two seats (a spar, a lone Echo) ends here, not in eliminateSeats: hand it to
  // the Explore result screen, which sets exploreFight.won for "Back to the Map" (and records nothing)
  if (exploreFight) {
    if (won === 'draw') {
      gs.p1anim = 'death';
      gs.p2anim = 'death';
    } else gs[won ? 'p2anim' : 'p1anim'] = 'death';
    showMultiEnd(won === 'draw' ? null : seatTeam(won ? 'p1' : 'p2'));
    return;
  }
  gameEnded = true;
  recordDuel(won);
  const isDraw = won === 'draw';
  gs.myTurn = false;
  gs.busy = true;
  if (isDraw) {
    gs.p1anim = 'death';
    gs.p2anim = 'death';
  } else {
    gs[won ? 'p2anim' : 'p1anim'] = 'death';
  }

  setTimeout(() => {
    if (twoPlayerMode) {
      battleRunning = false;
      if (isDraw) {
        /* no win points on draw */
      } else {
        if (won) p1MatchWins++;
        else p2MatchWins++;
      }
      const isMatchOver = isDraw || p1MatchWins >= 2 || p2MatchWins >= 2 || matchRound >= 3;
      const winnerCfg = isDraw ? null : won ? p1Cfg : p2Cfg;
      const winnerNum = isDraw ? 0 : won ? 1 : 2;
      const continueBtn = document.getElementById('btn-continue');
      document.getElementById('ovico').textContent = isMatchOver ? '🏆' : '⚔️';
      if (isDraw) {
        document.getElementById('ovtitle').textContent = gs.timeUp
          ? "⌛ Time's Up — A Draw!"
          : '⚡ Double Knock-Out!';
        document.getElementById('ovtitle').style.color = '#ff8844';
      } else {
        document.getElementById('ovtitle').textContent = isMatchOver
          ? playerLabel('p' + winnerNum) + ' Wins the Match!'
          : playerLabel('p' + winnerNum) + ' Wins Round ' + matchRound + '!';
        document.getElementById('ovtitle').style.color = winnerCfg.col;
      }
      const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
      const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
      document.getElementById('ovdesc').textContent =
        p1Cfg.name +
        ' (' +
        playerLabel('p1') +
        '): ' +
        p1s +
        '  vs  ' +
        p2Cfg.name +
        ' (' +
        playerLabel('p2') +
        '): ' +
        p2s;
      continueBtn.textContent = isMatchOver ? 'Back to Title' : 'Fight Round ' + (matchRound + 1) + ' →';
      document.getElementById('overlay').classList.add('active');
      return;
    }
    const inTournament = tournamentQueue.length > 0;
    const isLastFight = tournamentIndex >= tournamentQueue.length - 1;
    const continueBtn = document.getElementById('btn-continue');
    if ((!won || isDraw) && inTournament) {
      // a draw doesn't advance the Arcade: fight again
      showRetryScreen();
      return;
    }
    battleRunning = false;
    if (isDraw) {
      document.getElementById('ovico').textContent = gs.timeUp ? '⌛' : '⚡';
      document.getElementById('ovtitle').textContent = gs.timeUp
        ? "Time's Up — A Draw!"
        : 'Double Knock-Out!';
      document.getElementById('ovtitle').style.color = '#ff8844';
      document.getElementById('ovdesc').textContent = 'Neither wizard could finish the other.';
      continueBtn.textContent = 'Back to Title';
    } else if (!won) {
      document.getElementById('ovico').textContent = '💀';
      document.getElementById('ovtitle').textContent = 'Defeated!';
      document.getElementById('ovtitle').style.color = '#ff4a6e';
      document.getElementById('ovdesc').textContent = 'Your magic was not enough. Study and return!';
      continueBtn.textContent = 'Back to Title';
    } else if (inTournament && isLastFight) {
      document.getElementById('ovico').textContent = '🏆';
      document.getElementById('ovtitle').textContent = 'Arcade Champion!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent =
        'You defeated all challengers and claimed the Arcade trophy!';
      continueBtn.textContent = 'Back to Title';
    } else if (inTournament) {
      const nextKey = tournamentQueue[tournamentIndex + 1];
      const nextName = CHAR_DEFS[nextKey].name;
      document.getElementById('ovico').textContent = '⚔️';
      document.getElementById('ovtitle').textContent = 'Victory!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent = p2Cfg.name + ' falls! Up next: ' + nextName;
      continueBtn.textContent = 'Fight ' + nextName + ' →';
    } else {
      document.getElementById('ovico').textContent = '🏆';
      document.getElementById('ovtitle').textContent = 'Victory!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent = p2Cfg.name + ' falls before your arcane might!';
      continueBtn.textContent = 'Continue';
    }
    document.getElementById('overlay').classList.add('active');
  }, 900);
}

// Continue, under the result: back to whatever the duel was part of
function wireResults() {
  document.getElementById('btn-continue').addEventListener('click', () => {
    document.getElementById('overlay').classList.remove('active');
    if (exploreFight) {
      const f = exploreFight;
      exploreFight = null;
      if (f.easy) aiDifficulty = f.aiWas;
      battleRunning = false;
      gameEnded = false;
      endMultiMode();
      showScreen('title-screen');
      if (f.onEnd)
        f.onEnd(
          !!f.won,
          f.low,
          f.allyHp || [],
          f.info || {},
          f.allyGuards || [],
          f.allyArmour || [],
          f.allySpent || []
        );
      return;
    }
    if (multiMode) {
      battleRunning = false;
      gameEnded = false;
      endMultiMode();
      showScreen('title-screen');
      return;
    }
    if (twoPlayerMode) {
      const isMatchOver = p1MatchWins >= 2 || p2MatchWins >= 2 || matchRound >= 3;
      if (isMatchOver) {
        battleRunning = false;
        gameEnded = false;
        twoPlayerMode = false;
        twoPlayerPhase = 1;
        document.getElementById('btn-continue').textContent = 'Continue';
        showScreen('title-screen');
      } else {
        startNextTwoPlayerRound();
      }
      return;
    }
    const advancing = document.getElementById('btn-continue').textContent.startsWith('Fight');
    if (advancing) {
      tournamentIndex++;
      p2Key = tournamentQueue[tournamentIndex];
      p2Cfg = CHAR_DEFS[p2Key];
      showBracket(true);
    } else {
      battleRunning = false;
      document.getElementById('btn-continue').textContent = 'Continue';
      showScreen('title-screen');
    }
  });
}
