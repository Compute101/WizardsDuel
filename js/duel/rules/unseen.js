// Ways of not being there: Phase, the Infernal Gate, Vanish and the Siren's Veil, and who sees through
// them.

// At the end of his round in the Infernal Gate the camera swings round, he and a foe trade sides, and he
// steps out behind them wreathed in Infernal Mantle (it lasts through the next round)
function gateExits(done) {
  const out = activeSeats().filter(w => gs[w].gate && gs[w].gate.until < gs.round);
  let i = 0;
  const step = () => {
    if (!battleRunning || gameEnded) return;
    if (i >= out.length) {
      done();
      return;
    }
    const who = out[i++],
      g = gs[who].gate;
    const tgt = weakestFoe(who);
    if (!tgt) {
      gs[who].gate = null;
      step();
      return;
    }
    swapSides(who, tgt, () => {
      gs[who].gate = null;
      const x = seatX(who);
      if (!simMode) {
        vfxRing(x, wizFeetY(), ['#ff7733', '#ff3300', '#ffcc66'], 24, { spd: 1.6, lift: -1.2, sz: 3 });
        vfxPhaseIn(x, wizMidY(who), ['#ff7733', '#cc2200', '#ffffff'], 22);
        addFloat(x, bH * 0.3, '🌀 Out of the Gate!', '#ff7733', 15);
      }
      addEffect(who, Object.assign({}, INFERNAL_MANTLE), who);
      if (!simMode) addFloat(x, bH * 0.22, '🔥 Infernal Mantle', '#ff7733', 13);
      combatTimeout(step, simMode ? 0 : 700);
    });
  };
  step();
}

// Phase Shift (3–4 seats): a bet that you're about to be targeted. Everything aimed at you this round misses,
// and you gain the mana each caster spent on it. Priced near the cost of a typical aimed spell, so one
// attacker is roughly break-even, nobody is a loss (mana and your turn), and a gang pays you.
const PHASE = { enabled: true, cost: 4, smartAI: true, freeAt: 2 };

function phaseReady(who) {
  return PHASE.enabled && PLAYERS.length > 2 && !isEncounter() && gs[who].mana >= PHASE.cost;
}

// An encounter (a wizard against fighters): Phase Shift is a wizard brawl's bet, and fighters aim at you every
// round, so it isn't offered
function isEncounter() {
  return !!gs && PLAYERS.some(w => isFighter(w));
}

function phaseCaught(who) {
  const st = gs[who];
  if (++st.phasedCount === PHASE.freeAt && PHASE.freeAt) {
    st.freeSpellRound = gs.round + 1;
    addFloat(seatX(who), bH * 0.18, '✨ Free spell next round!', '#f0cc6a', 13);
  }
}

function phaseGain(who, n) {
  if (n <= 0) return;
  const st = gs[who];
  n = Math.min(n, MAX_MANA - st.mana);
  st.mana += n;
  st.phaseGained = (st.phaseGained || 0) + n;
  if (n > 0) addFloat(seatX(who), bH * 0.44, '🌀 +' + n + ' Mana', '#b8a0e8', 12);
}

function isPhased(who) {
  return gs[who] && gs[who].phasedRound === gs.round;
}

// Infernal Gate (Frederick): a Protection spell, so it resolves before any Dispel or Damage. He steps
// through the Gate and is gone for the rest of the round: off the screen and untouchable, so anything aimed
// at him fizzles and nothing ticks on him. At round end the screen pans, he comes out on the far side, behind
// the foe (they trade places), wreathed in Infernal Mantle (gateExits). gs[who].gate = {until: this round}.
function inGate(who) {
  const g = gs && gs[who] && gs[who].gate;
  return !!g && gs.round <= g.until;
}

// Thessaly's Siren's Veil (a companion's ability, compSpells): while it lasts, a foe choosing whom to aim at looks
// past her as long as anyone else on her side is a viable target. Only the AI's choice: it doesn't shield her from
// a burst, a blast that hits every foe or a human's own aim.
// Mage sight: magical beings may see through it. A seat's chance is its `mageSight` (characters.json /
// fighters.json), else MAGE_SIGHT by kind: a wizard, an Echo (or an elemental, trait 'echo'), anyone else none.
// Rolled once a round per viewer and veiled foe (gs.sight), so every choice it makes that round agrees.
const MAGE_SIGHT = { wizard: 0.35, echo: 0.55, other: 0 };

function mageSightOf(who) {
  const cfg = (gs[who] && seatCfg(who)) || {};
  if (typeof cfg.mageSight === 'number') return cfg.mageSight;
  if (cfg.trait === 'echo') return MAGE_SIGHT.echo;
  return isFighter(who) ? MAGE_SIGHT.other : MAGE_SIGHT.wizard;
}

function isVeiled(w) {
  return !!(gs[w] && effectsOf(gs[w], 'veil').length);
}

// does `viewer` see through w's veil this round?
function seesThrough(viewer, w) {
  if (!viewer || !gs[viewer]) return false;
  const p = mageSightOf(viewer);
  if (p <= 0) return false;
  if (p >= 1) return true;
  if (!gs.sight || gs.sight.round !== gs.round) gs.sight = { round: gs.round, seen: {} };
  const k = viewer + '>' + w;
  if (!(k in gs.sight.seen)) gs.sight.seen[k] = _rng() < p;
  return gs.sight.seen[k];
}

// veiled from this viewer (no viewer: veiled from everyone)
function hiddenFrom(viewer, w) {
  return (isVeiled(w) || isHid(w)) && !seesThrough(viewer, w);
}

function unveiled(list, viewer) {
  const rest = list.filter(w => !hiddenFrom(viewer, w));
  return rest.length ? rest : list;
}

// the foes an AI may pick from: those it can reach, then not the veiled while there's anyone else
function aimableFoes(who) {
  const t = targetableFoes(who);
  return unveiled(t.length ? t : foesOf(who), who);
}

// a foe that saw through a Siren's Veil and aimed at her says so as it acts (only an AI's roll is recorded)
function veilPierced(who, action) {
  const t = action && action.target;
  if (!t || t === who || !gs[t] || !isVeiled(t) || !gs.sight || gs.sight.round !== gs.round) return;
  if (gs.sight.seen[who + '>' + t]) addFloat(seatX(t), bH * 0.2, '👁 Sees through the Veil', '#7fe8d8', 12);
}

function enterGate(who) {
  gs[who].gate = { until: gs.round };
  gs[who].lastGateRound = gs.round;
  if (!simMode) {
    VFX.gateSlip(who, null);
    addFloat(seatX(who), bH * 0.3, '🌀 Into the Gate!', '#ff7733', 15);
  }
}

// Infernal Mantle: the hellfire he comes out of the Gate in. His next strike burns straight through the foe's
// ward (an empower with pierce, so it's used up by that strike and a Dispel can strip it first).
const INFERNAL_MANTLE = {
  id: 'infernalmantle',
  type: 'empower',
  mult: 1,
  pierce: true,
  kind: 'buff',
  name: 'Infernal Mantle',
  icon: '🔥',
  rounds: 1
}; // rounds only with BUFF_TIMERS

const TONIC_HURT = 0.5; // Volatile Tonic heals below this share of max HP, empowers at or above it (0.7 put Fizzwick at 54%)

// Vanish (Ponder): picking a Damage spell reveals him, before anything resolves that round
function isVanished(who) {
  return effectsOf(gs[who], 'absorbNext').some(e => e.keep);
}

function revealVanished(who) {
  const veil = effectsOf(gs[who], 'absorbNext').filter(e => e.keep);
  if (!veil.length) return;
  gs[who].effects = gs[who].effects.filter(e => !veil.includes(e));
  if (!simMode) addFloat(seatX(who), bH * 0.3, '👻 Revealed!', '#b8a0e8', 14);
}
