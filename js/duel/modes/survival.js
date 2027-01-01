// Survival: a ladder of waves against one wizard.

// Your wizard alone against wave after wave of fighters. A wizard swats the early waves; each one adds
// fighters or levels them up (SURVIVAL_LEVELS: HP × hp, Attack + atk), and the last is brutal. Between waves
// you catch your breath (SURVIVAL_BREATHER: heal a share of max HP, some mana, curses cleared); HP, wards,
// skins, buffs and minions carry on. The score is how many waves you clear; clearing all of them wins.
// Tuned with tools/encounter_sim.js (survival runs per wizard, Normal AI).
const SURVIVAL_WAVES = [
  { name: 'Road Patrol', members: ['soldier', 'soldier'], level: 0 },
  { name: 'Poachers', members: ['archer', 'archer'], level: 0 },
  { name: 'Scouting Party', members: ['soldier', 'archer', 'archer'], level: 0 },
  { name: 'Shield Line', members: ['soldier', 'soldier', 'soldier'], level: 1 },
  { name: 'Volley', members: ['archer', 'archer', 'archer'], level: 1 },
  { name: 'Vanguard', members: ['soldier', 'soldier', 'archer'], level: 1 },
  { name: 'Warband', members: ['soldier', 'archer', 'archer'], level: 2 },
  { name: 'Iron Wall', members: ['soldier', 'soldier', 'soldier'], level: 2 },
  { name: 'Rain of Arrows', members: ['knight', 'archer', 'archer'], level: 3 },
  { name: "Champion's Guard", members: ['knight', 'soldier', 'archer'], level: 3 }
];

const SURVIVAL_BREATHER = { heal: 0.25, mana: 4, cleanse: true };

// Seats for one wave: the wizard (p1) on team A, the wave on team B
function waveSeats(wizKey, wave, human) {
  const w = SURVIVAL_WAVES[wave],
    seen = {},
    many = k => w.members.filter(m => m === k).length > 1;
  return [{ key: wizKey, human: human !== false, team: 'A' }].concat(
    w.members.map(k => {
      const cfg = fighterCfg(k, w.level);
      seen[k] = (seen[k] || 0) + 1;
      if (many(k)) cfg.name += ' ' + ['I', 'II', 'III', 'IV'][seen[k] - 1]; // Soldier I, Soldier II
      return { key: k, cfg, human: false, team: 'B' };
    })
  );
}

// The run in progress: {wizKey, human, wave} (null outside Survival). encounterBand is its old name.
let survival = null,
  encounterPending = false; // encounterPending: Survival chosen, waiting for the wizard pick

// Best wave cleared per wizard (this browser only)
function survivalBest() {
  try {
    return JSON.parse(localStorage.getItem('wd-survival-best') || '{}');
  } catch (e) {
    return {};
  }
}

function saveSurvivalBest(key, cleared) {
  try {
    const b = survivalBest();
    if (!(b[key] >= cleared)) {
      b[key] = cleared;
      localStorage.setItem('wd-survival-best', JSON.stringify(b));
    }
  } catch (e) {}
}

function renderEncounterSetup() {
  const best = survivalBest(),
    bestList = Object.entries(best)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  document.getElementById('enc-bands').innerHTML =
    '<ol class="enc-waves">' +
    SURVIVAL_WAVES.map((w, i) => {
      const counts = {};
      w.members.forEach(k => (counts[k] = (counts[k] || 0) + 1));
      const L = SURVIVAL_LEVELS[w.level].name;
      const list = Object.keys(counts)
        .map(
          k =>
            (counts[k] > 1 ? counts[k] + ' × ' : '') +
            (L ? L + ' ' : '') +
            (FIGHTER_DEFS[k] ? FIGHTER_DEFS[k].name[0] + FIGHTER_DEFS[k].name.slice(1).toLowerCase() : k)
        )
        .join(', ');
      return `<li><b>${w.name}</b> <span class="enc-who">${list}</span></li>`;
    }).join('') +
    '</ol>' +
    (bestList.length
      ? '<div class="enc-best">🏆 Best runs: ' +
        bestList
          .map(
            ([k, n]) =>
              `${CHAR_DEFS[k] ? CHAR_DEFS[k].name : k} ${n === SURVIVAL_WAVES.length ? 'all ' + n : n}`
          )
          .join(' · ') +
        '</div>'
      : '') +
    '<button class="btn" id="btn-enc-go">Choose Your Wizard →</button>' +
    '<div class="enc-traits">' +
    Object.keys(FIGHTER_DEFS)
      .filter(k => !FIGHTER_DEFS[k].echo && !FIGHTER_DEFS[k].explore)
      .map(k => {
        const f = FIGHTER_DEFS[k],
          t = FIGHTER_TRAITS[f.trait] || {};
        return `<div class="enc-trait"><b>${t.icon || ''} ${f.title}</b> — ${f.desc}</div>`;
      })
      .join('') +
    '</div>';
}

function startEncounter(wizKey) {
  survival = { wizKey, human: true, wave: 0 };
  startMultiBattle(waveSeats(wizKey, 0, true));
  waveBanner();
}

// The breather between waves: heal, mana, curses gone (the rest carries on)
function survivalBreather() {
  const st = gs.p1,
    B = SURVIVAL_BREATHER,
    hp0 = st.hp,
    mana0 = st.mana;
  st.hp = Math.min(st.maxHp, st.hp + Math.ceil(st.maxHp * B.heal));
  st.mana = Math.min(MAX_MANA, st.mana + B.mana);
  if (B.cleanse) st.effects = st.effects.filter(e => e.kind !== 'curse' || e.poison);
  return { hp: st.hp - hp0, mana: st.mana - mana0 };
}

// Bring on the next wave: the wizard's seat is kept, the fighters are new
function nextWave() {
  const keep = gs.p1;
  survival.wave++;
  setupSeats(waveSeats(survival.wizKey, survival.wave, survival.human));
  newState();
  gs.p1 = Object.assign(keep, { out: false, lastTarget: null, lastPick: null, grudges: null });
  gs.wave = survival.wave;
}

function waveBanner() {
  if (simMode || !survival) return;
  const w = SURVIVAL_WAVES[survival.wave];
  addFloat(
    bW * 0.5,
    bH * 0.16,
    'Wave ' + (survival.wave + 1) + ' of ' + SURVIVAL_WAVES.length + ': ' + w.name,
    '#f0cc6a',
    18
  );
}

// A wave falls: the run is won after the last one; otherwise breathe and bring on the next
function waveCleared() {
  if (survival.wave >= SURVIVAL_WAVES.length - 1) return false; // the last wave: the run ends in victory
  gameEnded = true; // stops the round in progress
  if (simMode) {
    gs.waveCleared = true;
    return true;
  }
  gs.myTurn = false;
  gs.busy = true;
  const got = survivalBreather();
  addFloat(seatX('p1'), bH * 0.2, 'Wave ' + (survival.wave + 1) + ' cleared!', '#f0cc6a', 17);
  addFloat(
    seatX('p1'),
    bH * 0.27,
    'Breather: +' +
      got.hp +
      ' HP, +' +
      got.mana +
      ' Mana' +
      (SURVIVAL_BREATHER.cleanse ? ', curses gone' : ''),
    '#9be8a8',
    13
  );
  setTimeout(() => {
    if (!battleRunning || !survival) return;
    nextWave();
    loadSprites();
    buildMultiHUD();
    resizeBC();
    gameEnded = false;
    waveBanner();
    setTimeout(beginPickPhase, 600);
  }, 2800);
  return true;
}

// The Duel menu's Survival: its screen, then your pick of wizard
function wireSurvival() {
  document.getElementById('btn-duel-encounter').addEventListener('click', () => {
    showDuelMenu(false);
    renderEncounterSetup();
    document.getElementById('encounter-overlay').classList.add('show');
  });
  document.getElementById('encounter-overlay').addEventListener('click', e => {
    if (!e.target.closest('#btn-enc-go')) return;
    encounterPending = true;
    if (hasProfiles()) Profiles.setSeats({ p1: activeProfileId() });
    document.getElementById('encounter-overlay').classList.remove('show');
    trainingMode = false;
    twoPlayerMode = false;
    multiMode = false;
    multiPicks = [];
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose a wizard to survive the waves';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('btn-enc-back').addEventListener('click', () => {
    document.getElementById('encounter-overlay').classList.remove('show');
    showDuelMenu(true);
  });
}
