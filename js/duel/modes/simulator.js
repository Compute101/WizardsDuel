// AI against AI, with nothing drawn: what the balance tools run (tools/balance.html).

// Used by tools/balance.html: AI vs AI duels on the real rules, resolved instantly.
// Returns {winner:'p1'|'p2'|'draw'|'timeout', rounds, hp:{p1,p2}, picks:{p1:{key:count},p2:{…}}}
// where pick keys are a signature spell id, or 'damage' / 'protect' / 'dispel' / 'cleanse' / 'seal' / 'meditate' / 'pass'.
const SIM_MAX_ROUNDS = 60;

// The tool page reads the game through an iframe, where only function declarations are visible
function simInfo() {
  return {
    options: GAME_OPTIONS,
    suddenDeath: SUDDEN_DEATH,
    chars: CHAR_DEFS,
    maxRounds: SIM_MAX_ROUNDS,
    wardTake: ELEM_WARD_TAKE,
    bounty: ELEM_KO_BOUNTY,
    phase: PHASE,
    setGangAware: v => {
      GANG_AWARE_AI = v;
    },
    wardRules: { ...WARD_RULES },
    wardAiHp: WARD_BOOST_AI_HP,
    wardLayerAi: WARD_LAYER_AI,
    wardSealAi: WARD_SEAL_AI,
    wardSealAiHp: WARD_SEAL_AI_HP,
    sealCost: SEAL.cost,
    setWardRules: o => {
      const r = { ...o };
      if (r.aiHp != null) WARD_BOOST_AI_HP = r.aiHp;
      if (r.layerAi != null) WARD_LAYER_AI = r.layerAi;
      if (r.sealAi != null) WARD_SEAL_AI = r.sealAi;
      if (r.sealAiHp != null) WARD_SEAL_AI_HP = r.sealAiHp;
      if (r.sealCost != null) SEAL.cost = r.sealCost;
      // Character tweaks for this run only: undo the last run's first
      (simInfo.undo || []).forEach(([k, f, v]) => {
        if (v === undefined) delete CHAR_DEFS[k][f];
        else CHAR_DEFS[k][f] = v;
      });
      simInfo.undo = [];
      if (r.charMods)
        Object.entries(r.charMods).forEach(([k, m]) =>
          Object.entries(m).forEach(([f, v]) => {
            simInfo.undo.push([k, f, CHAR_DEFS[k][f]]);
            CHAR_DEFS[k][f] = v;
          })
        );
      ['aiHp', 'layerAi', 'sealAi', 'sealAiHp', 'sealCost', 'charMods'].forEach(k => delete r[k]);
      Object.assign(WARD_RULES, r);
    }
  };
}

function simMatch(k1, k2, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  p1Key = k1;
  p1Cfg = CHAR_DEFS[k1];
  p2Key = k2;
  p2Cfg = CHAR_DEFS[k2];
  newState();
  if (!bW) {
    bW = 400;
    bH = 300;
  }
  battleRunning = true;
  gameEnded = false;
  const picks = { p1: {}, p2: {} };
  while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
    PLAYERS.forEach(w => {
      const a = elemAIChoose(w);
      gs.pending[w] = a;
      const key =
        a.act ||
        (a.skin ? 'skin' : null) ||
        a.sig ||
        (a.self ? (a.cat === 'protect' ? 'seal' : 'cleanse') : a.cat);
      picks[w][key] = (picks[w][key] || 0) + 1;
    });
    resolveSimRound();
    gs.parts = [];
    gs.floats = [];
    gs.beams = [];
    gs.manaBurnFires = [];
    gs.shadowCircles = [];
    gs.darkRituals = [];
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
  }
  const out = {
    winner: simOutcome || 'timeout',
    rounds: gs.round - 1,
    hp: { p1: gs.p1.hp, p2: gs.p2.hp },
    picks,
    wards: { p1: { ...gs.p1.wardStats }, p2: { ...gs.p2.wardStats } }
  };
  battleRunning = false;
  simMode = false;
  return out;
}

// Survival sim: one run for wizKey. Returns {cleared, won, rounds}: waves cleared, all of them, rounds played.
function simSurvival(wizKey, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  survival = { wizKey, human: false, wave: 0 };
  setupSeats(waveSeats(wizKey, 0, false));
  let rounds = 0;
  try {
    newState();
    if (!bW) {
      bW = 400;
      bH = 300;
    }
    battleRunning = true;
    gameEnded = false;
    for (;;) {
      while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
        activeSeats().forEach(w => {
          gs.pending[w] = elemAIChoose(w);
        });
        resolveSimRound();
        rounds++;
        gs.parts = [];
        gs.floats = [];
        gs.beams = [];
        gs.manaBurnFires = [];
        gs.shadowCircles = [];
        gs.darkRituals = [];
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
      }
      if (gs.waveCleared) {
        survivalBreather();
        nextWave();
        gameEnded = false;
        continue;
      }
      const won = simOutcome === 'A';
      return { cleared: won ? SURVIVAL_WAVES.length : survival.wave, won, rounds };
    }
  } finally {
    battleRunning = false;
    simMode = false;
    survival = null;
    setupSeats(null);
  }
}

// 3–4 seat version: seats [{key,team?}]. Returns the winning team ('p1'… for free-for-all), 'draw' or 'timeout'.
function simMatchN(seats, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  setupSeats(seats);
  try {
    newState();
    if (!bW) {
      bW = 400;
      bH = 300;
    }
    battleRunning = true;
    gameEnded = false;
    const outRound = {};
    while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
      activeSeats().forEach(w => {
        gs.pending[w] = elemAIChoose(w);
      });
      resolveSimRound();
      PLAYERS.forEach(w => {
        if (gs[w].out && outRound[w] == null) outRound[w] = gs.round - 1;
      });
      gs.parts = [];
      gs.floats = [];
      gs.beams = [];
      gs.manaBurnFires = [];
      gs.shadowCircles = [];
      gs.darkRituals = [];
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
    }
    return {
      winner: simOutcome || 'timeout',
      rounds: gs.round - 1,
      outRound,
      koBy: gs.koBy || {},
      hp: Object.fromEntries(PLAYERS.map(w => [w, gs[w].hp]))
    };
  } finally {
    battleRunning = false;
    simMode = false;
    setupSeats(null);
  }
}
