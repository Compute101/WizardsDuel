// Choosing a wizard: their stats and details.

function showWizardDetail(key) {
  const cfg = CHAR_DEFS[key] || {};
  const col = cfg.col || '#f0cc6a';
  const portrait = document.getElementById('wd-portrait');
  portrait.style.display = '';
  portrait.src = 'portraits/medium/' + key + '.jpg';
  const nameEl = document.getElementById('wd-name');
  nameEl.textContent = cfg.name || key.toUpperCase();
  nameEl.style.color = col;
  document.getElementById('wd-epithet').textContent = cfg.title || '';
  document.getElementById('wd-stats').innerHTML = elemCharStats(cfg)
    .map(
      ([l, r]) =>
        `<div class="cstat"><span class="cstat-l">${l}</span><span class="cstat-r">${r}</span></div>`
    )
    .join('');
  document.getElementById('wd-flavour').textContent = CHAR_FLAVOUR[key] || '';
  const chooseBtn = document.getElementById('wd-choose');
  chooseBtn.style.borderColor = col;
  chooseBtn.style.color = col;
  chooseBtn.dataset.key = key;
  document.getElementById('wizard-detail').classList.add('active');
}

function pickCharacter(key) {
  if (trainingMode) {
    if (trainingPickPhase === 'p1') {
      p1Key = key;
      p1Cfg = CHAR_DEFS[key];
      document.getElementById('tp-p1-portrait').src = 'portraits/small/' + key + '.jpg';
      document.getElementById('tp-p1-name').textContent = p1Cfg.name;
    } else if (trainingPickPhase === 'p2') {
      p2Key = key;
      p2Cfg = CHAR_DEFS[key];
      document.getElementById('tp-p2-portrait').src = 'portraits/small/' + key + '.jpg';
      document.getElementById('tp-p2-name').textContent = p2Cfg.name;
    }
    trainingPickPhase = null;
    document.getElementById('char-player-label').style.display = 'none';
    showScreen('training-screen');
    return;
  }
  if (encounterPending && !multiMode) {
    encounterPending = false;
    document.getElementById('char-player-label').style.display = 'none';
    multiMode = true;
    startEncounter(key);
    return;
  }
  if (multiMode) {
    multiPicks.push(key);
    fillRandomAISeats();
    if (multiPicks.length < multiSetup.n) {
      labelMultiPick();
      return;
    }
    document.getElementById('char-player-label').style.display = 'none';
    startMultiBattle();
    return;
  }
  if (twoPlayerMode) {
    if (twoPlayerPhase === 1) {
      p1Key = key;
      p1Cfg = CHAR_DEFS[key];
      twoPlayerPhase = 2;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p2') + ': Choose Your Wizard';
      lbl.style.display = '';
      return;
    } else {
      p2Key = key;
      p2Cfg = CHAR_DEFS[key];
      twoPlayerPhase = 1;
      document.getElementById('char-player-label').style.display = 'none';
      startTwoPlayerMatch();
      return;
    }
  }
  p1Key = key;
  p1Cfg = CHAR_DEFS[key];
  // Arcade: 4 random non-boss opponents, then 4 fixed bosses in order
  const pool = Object.keys(CHAR_DEFS).filter(k => k !== key && !ARCADE_BOSSES.includes(k));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(_rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const earlyFoes = pool.slice(0, 4);
  const bossList = ARCADE_BOSSES.filter(k => k !== key);
  tournamentQueue = [...earlyFoes, ...bossList];
  tournamentIndex = 0;
  if (hasProfiles()) Profiles.arcadeRun(Profiles.seats.p1);
  p2Key = tournamentQueue[0];
  p2Cfg = CHAR_DEFS[p2Key];
  showBracket(false);
}

// Character select stats, from each spell's `el` block
function elemCharStats(cfg) {
  const rows = [['❤ HP', String(cfg.hp)]];
  if (cfg.bodyguards) {
    const b = cfg.bodyguards;
    rows.push([
      (b.icon || '💂') + ' ' + (b.count || 1) + ' ' + (b.name || 'Bodyguard') + 's',
      'Start the duel at her side, ' +
        b.soak +
        ' HP each: on guard they soak hits for her (braced), on the attack each strikes for ' +
        b.dmg +
        " a round; once they fall they're gone"
    ]);
  }
  if (cfg.forbidden && cfg.forbidden.length)
    rows.push([
      "⛔ Can't cast",
      cfg.forbidden
        .map(id => {
          const e = elemById(id);
          return e.icon + ' ' + e.name;
        })
        .join(', ')
    ]);
  (cfg.spells || [])
    .filter(s => s.el)
    .forEach(s => {
      const el = s.el,
        e = elemById(el.elem),
        cat = ELEM_CATS[el.cat];
      rows.push([(el.icon || s.icon) + ' ' + (el.name || s.name), cat.icon + ' ' + e.name + ' · ' + el.desc]);
    });
  return rows;
}

// The cards, a wizard's details, and Back (which undoes one pick at a time)
function wireCharacterSelect() {
  document
    .querySelectorAll('[id^="pick-"]')
    .forEach(card => card.addEventListener('click', () => showWizardDetail(card.id.slice('pick-'.length))));
  document
    .getElementById('wd-book')
    .addEventListener('click', () => openSpellbook(document.getElementById('wd-choose').dataset.key));
  document.getElementById('wd-back').addEventListener('click', () => {
    document.getElementById('wizard-detail').classList.remove('active');
  });
  document.getElementById('wd-choose').addEventListener('click', () => {
    const key = document.getElementById('wd-choose').dataset.key;
    document.getElementById('wizard-detail').classList.remove('active');
    pickCharacter(key);
  });
  document.getElementById('btn-back').addEventListener('click', () => {
    if (multiMode) {
      // Back past any random AI seats to the last wizard a player chose
      while (multiPicks.length && randomAISeat(multiPicks.length - 1)) multiPicks.pop();
      if (multiPicks.length) {
        multiPicks.pop();
        labelMultiPick();
        return;
      }
      multiMode = false;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('title-screen');
      document.getElementById('multi-overlay').classList.add('show');
      return;
    }
    if (trainingMode) {
      trainingPickPhase = null;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('training-screen');
    } else if (twoPlayerMode && twoPlayerPhase === 2) {
      twoPlayerPhase = 1;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p1') + ': Choose Your Wizard';
    } else {
      twoPlayerMode = false;
      twoPlayerPhase = 1;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('title-screen');
    }
  });
}
