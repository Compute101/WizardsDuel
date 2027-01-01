// Two players on one device, and training against a still target.

let twoPlayerMode = false;
let twoPlayerPhase = 1; // 1=p1 picking, 2=p2 picking
let matchRound = 0;
let p1MatchWins = 0,
  p2MatchWins = 0;

function resetTrainingRound(knockedOut) {
  if (gameEnded) return;
  gameEnded = true;
  gs.myTurn = false;
  gs.busy = true;
  if (aiTid) {
    clearTimeout(aiTid);
    aiTid = null;
  }
  gs[knockedOut + 'anim'] = 'death';

  setTimeout(() => {
    if (!battleRunning) return;
    gs.p1 = newSeat(p1Cfg, p1Key);
    gs.p2 = newSeat(p2Cfg, p2Key);
    gs.p1anim = 'idle';
    gs.p2anim = 'idle';
    gs.parts = [];
    gs.floats = [];
    gs.projs = [];
    gs.beams = [];
    gs.wardUnravels = [];
    gs.siphons = [];
    gs.fireballs = [];
    gs.explosions = [];
    gs.iceCrystals = [];
    gs.iceShards = [];
    gs.boulders = [];
    gs.storms = [];
    gs.elemFx = [];
    gs.tideFx = [];
    gs.counterArcs = [];
    gs.quake = null;
    gs.pending = {};
    const winner = knockedOut === 'p1' ? p2Cfg.name : p1Cfg.name;
    addFloat(bW * 0.5, bH * 0.35, '✨ ' + winner + ' wins — Reset!', '#f0cc6a', 14);
    gameEnded = false;
    gs.myTurn = true;
    gs.busy = false;
  }, 950);
}

// ── From one round of a match to the next ──
function startTwoPlayerMatch() {
  matchRound = 0;
  p1MatchWins = 0;
  p2MatchWins = 0;
  tournamentQueue = [];
  startNextTwoPlayerRound();
}

function startNextTwoPlayerRound() {
  matchRound++;
  startTwoPlayerBattle();
}

function startTwoPlayerBattle() {
  document.getElementById('btn-training-menu').style.display = 'none';
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name + ' (P1)';
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name + ' (P2)';
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  newState();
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

function showHandoffOverlay(toPlayer, callback) {
  const cfg = seatCfg(toPlayer);
  const num = PLAYERS.indexOf(toPlayer) + 1;
  document.getElementById('handoff-player-num').textContent = playerLabel(toPlayer);
  document.getElementById('handoff-char-name').textContent = cfg.name.toUpperCase();
  const portrait = document.getElementById('handoff-portrait');
  portrait.src = 'portraits/small/' + seatKey(toPlayer) + '.jpg';
  portrait.style.borderColor = cfg.col;
  const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
  const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
  const team = multiMode && seatSetup && seatSetup.find(st => st.who === toPlayer).team;
  document.getElementById('handoff-match-info').textContent = multiMode
    ? 'Round ' + gs.round + (team ? '  ·  Team ' + team : '')
    : 'Match Round ' + matchRound + ' of 3  ·  P1 ' + p1s + '  vs  P2 ' + p2s;
  const overlay = document.getElementById('handoff-overlay');
  const btn = document.getElementById('handoff-btn');
  btn.onclick = null;
  overlay.classList.add('active');
  btn.onclick = () => {
    overlay.classList.remove('active');
    if (callback) callback();
  };
}

function startTrainingBattle() {
  tournamentQueue = [];
  tournamentIndex = 0;
  twoPlayerMode = false;
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name;
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name;
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  const fightLbl = document.getElementById('fightlbl');
  if (fightLbl) fightLbl.textContent = 'Training';
  document.getElementById('btn-training-menu').style.display = 'block';
  newState();
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
}

// The Duel menu's 2 Player
function wireTwoPlayer() {
  document.getElementById('btn-duel-2player').addEventListener('click', () => {
    showDuelMenu(false);
    const go = () => {
      trainingMode = false;
      twoPlayerMode = true;
      twoPlayerPhase = 1;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p1') + ': Choose Your Wizard';
      lbl.style.display = '';
      showScreen('char-screen');
    };
    if (!hasProfiles()) {
      go();
      return;
    }
    Profiles.choosePlayers(
      ['Player 2'],
      ids => {
        Profiles.setSeats({ p1: activeProfileId(), p2: ids[0] });
        go();
      },
      () => {
        showDuelMenu(true);
      }
    );
  });
}

function exitTrainingToMenu() {
  if (aiTid) {
    clearTimeout(aiTid);
    aiTid = null;
  }
  if (mazeRAF) {
    cancelAnimationFrame(mazeRAF);
    mazeRAF = null;
  }
  if (mazeTid) {
    clearInterval(mazeTid);
    mazeTid = null;
  }
  battleRunning = false;
  gameEnded = false;
  trainingMode = false;
  document.getElementById('btn-training-menu').style.display = 'none';
  showScreen('title-screen');
}

// Practice: who stands on each side, and whether the other one fights back
function wireTraining() {
  document.getElementById('btn-practice').addEventListener('click', () => {
    trainingMode = true;
    trainingAI = true;
    trainingPickPhase = null;
    twoPlayerMode = false;
    // Initialise with defaults (updated once CHAR_DEFS loads)
    if (CHAR_DEFS[p1Key]) {
      document.getElementById('tp-p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
      document.getElementById('tp-p1-name').textContent = CHAR_DEFS[p1Key].name;
    }
    if (CHAR_DEFS[p2Key]) {
      document.getElementById('tp-p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
      document.getElementById('tp-p2-name').textContent = CHAR_DEFS[p2Key].name;
    }
    document.getElementById('tai-on').classList.add('active');
    document.getElementById('tai-off').classList.remove('active');
    document.getElementById('training-ai-hint').textContent =
      aiDifficulty === 'normal' ? 'Opponent plays smart combos' : 'Opponent plays normally';
    showScreen('training-screen');
  });
  document.getElementById('btn-training-back').addEventListener('click', () => {
    trainingMode = false;
    trainingPickPhase = null;
    showScreen('title-screen');
  });
  document.getElementById('tp-change-p1').addEventListener('click', () => {
    trainingPickPhase = 'p1';
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose Your Wizard';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('tp-change-p2').addEventListener('click', () => {
    trainingPickPhase = 'p2';
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose Your Opponent';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('tai-on').addEventListener('click', () => {
    trainingAI = true;
    document.getElementById('tai-on').classList.add('active');
    document.getElementById('tai-off').classList.remove('active');
    document.getElementById('training-ai-hint').textContent =
      aiDifficulty === 'normal' ? 'Opponent plays smart combos' : 'Opponent plays normally';
  });
  document.getElementById('tai-off').addEventListener('click', () => {
    trainingAI = false;
    document.getElementById('tai-on').classList.remove('active');
    document.getElementById('tai-off').classList.add('active');
    document.getElementById('training-ai-hint').textContent = 'Opponent only waits';
  });
  document.getElementById('btn-begin-training').addEventListener('click', () => {
    if (!CHAR_DEFS[p1Key] || !CHAR_DEFS[p2Key]) return;
    p1Cfg = CHAR_DEFS[p1Key];
    p2Cfg = CHAR_DEFS[p2Key];
    startTrainingBattle();
  });
  document.getElementById('btn-training-menu').addEventListener('click', exitTrainingToMenu);
  document.getElementById('btn-pz-exit').addEventListener('click', exitTrainingToMenu);
}
