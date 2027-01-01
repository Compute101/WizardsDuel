// Arcade: the ladder of duels.

const ARCADE_BOSSES = ['gnash', 'zakkit', 'mal', 'mordant']; // fixed final-4 in arcade mode
let tournamentQueue = []; // ordered opponent keys
let tournamentIndex = 0; // index of current opponent in queue

function buildBracket() {
  const track = document.getElementById('bracket-track');
  track.innerHTML = '';
  tournamentQueue.forEach((oppKey, i) => {
    const oppCfg = CHAR_DEFS[oppKey];
    const isFinal = i === tournamentQueue.length - 1;
    const isBossRound = ARCADE_BOSSES.includes(oppKey);
    const col = document.createElement('div');
    col.className = 'bracket-round';
    col.dataset.round = i;
    if (isFinal) col.classList.add('is-final');
    let rlabel;
    if (isFinal) rlabel = '☆ FINAL ☆';
    else if (isBossRound) {
      const bossIdx = i - (tournamentQueue.length - ARCADE_BOSSES.length) + 1;
      rlabel = 'Boss ' + bossIdx;
    } else rlabel = 'Round ' + (i + 1);
    col.innerHTML =
      '<div class="bracket-rlabel">' +
      rlabel +
      '</div>' +
      '<div class="bracket-slot bslot-player"><img src="portraits/small/' +
      p1Key +
      '.jpg" alt="' +
      p1Cfg.name +
      '"></div>' +
      '<div class="bracket-cross">⚔</div>' +
      '<div class="bracket-slot bslot-opp" id="bopp-' +
      i +
      '">' +
      '<img src="portraits/small/' +
      oppKey +
      '.jpg" alt="' +
      oppCfg.name +
      '">' +
      '<div class="bslot-name">' +
      oppCfg.name +
      '</div>' +
      (isBossRound || isFinal
        ? '<div class="bslot-boss">' + (isFinal ? 'FINAL BOSS' : 'BOSS') + '</div>'
        : '') +
      '</div>';
    track.appendChild(col);
    if (i < tournamentQueue.length - 1) {
      const arr = document.createElement('div');
      arr.className = 'bracket-arrow';
      arr.textContent = '▲';
      track.appendChild(arr);
    }
  });
}

function showBracket(animate) {
  buildBracket();
  const nextKey = tournamentQueue[tournamentIndex];
  const nextCfg = CHAR_DEFS[nextKey];
  const btn = document.getElementById('bracket-btn');
  btn.textContent = animate ? '⚔ Fight ' + nextCfg.name + ' →' : '⚔ Begin Arcade';
  btn.style.borderColor = nextCfg.col || '#c9a84c';
  btn.style.color = nextCfg.col || '#c9a84c';

  tournamentQueue.forEach((oppKey, i) => {
    const col = document.querySelector('#bracket-track .bracket-round[data-round="' + i + '"]');
    if (!col) return;
    if (i < tournamentIndex) {
      col.classList.add('br-won');
    } else if (i === tournamentIndex) {
      const oppSlot = col.querySelector('.bslot-opp');
      oppSlot.style.borderColor = CHAR_DEFS[oppKey].col || '#c9a84c';
      if (animate) {
        col.classList.add('br-upcoming');
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            col.classList.remove('br-upcoming');
            col.classList.add('br-active', 'br-arrive');
            setTimeout(() => col.classList.remove('br-arrive'), 650);
          })
        );
      } else {
        col.classList.add('br-active');
      }
    } else {
      col.classList.add('br-upcoming');
    }
  });

  showScreen('tournament-screen');

  if (animate) {
    setTimeout(() => {
      const activeCol = document.querySelector('#bracket-track .bracket-round.br-active');
      if (activeCol) activeCol.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }, 400);
  }
}

function startNextBattle() {
  document.getElementById('btn-training-menu').style.display = 'none';
  p2Cfg = CHAR_DEFS[p2Key];
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name;
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name;
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  // Show fight progress in HUD
  const fightLbl = document.getElementById('fightlbl');
  if (fightLbl) {
    if (tournamentQueue.length > 1)
      fightLbl.textContent = 'Fight ' + (tournamentIndex + 1) + ' / ' + tournamentQueue.length;
    else fightLbl.textContent = '';
  }
  newState();
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
}

// The Duel menu itself, its Arcade button and the ladder's
function wireArcade() {
  document.getElementById('btn-duel').addEventListener('click', () => {
    showDuelMenu(true);
  });
  document.getElementById('btn-duel-back').addEventListener('click', () => {
    showDuelMenu(false);
  });
  document.getElementById('btn-duel-arcade').addEventListener('click', () => {
    showDuelMenu(false);
    if (hasProfiles()) Profiles.setSeats({ p1: activeProfileId() });
    trainingMode = false;
    twoPlayerMode = false;
    twoPlayerPhase = 1;
    document.getElementById('char-player-label').style.display = 'none';
    showScreen('char-screen');
  });
  document.getElementById('btn-duel-book').addEventListener('click', () => openSpellbook(p1Key));
  document.getElementById('bracket-btn').addEventListener('click', () => {
    startNextBattle();
  });
}
