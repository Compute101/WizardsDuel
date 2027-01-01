// The AI's choice of target: styles, rivals and grudges.

// The AI is a weighted mixed strategy so it can't be read every round
// Which foe to aim at: the weakest-looking (HP plus ward), with some noise so it can't be read.
// Free-for-all is different: see ffaPickTarget.
let GANG_AWARE_AI = true; // the simulator switches it off to compare

function aiPickTarget(who) {
  const foes = aimableFoes(who);
  if (foes.length <= 1) return foes[0];
  if (isFreeForAll()) return ffaPickTarget(who, foes);
  const noise = aiDifficulty === 'normal' ? 10 : 40;
  const score = Object.fromEntries(foes.map(w => [w, gs[w].hp + wardTotal(gs[w]) + _rng() * noise]));
  return foes.reduce((a, b) => (score[a] <= score[b] ? a : b));
}

// Every wizard still standing fights alone (no team-mates left anywhere)
function isFreeForAll() {
  return activeSeats().length > 2 && activeSeats().every(w => alliesOf(w).length === 0);
}

// Free-for-all: every AI chasing the weakest-looking wizard made them all gang up on one seat (usually
// the player) and never fight each other. Instead each AI picks a weighted-random foe. Each wizard's
// `aiStyle` (characters.json) sets the weights, its personality:
//   weak     how much low HP + ward draws it (1 likes the weak, 0 doesn't care, −1 picks on the strong)
//   finish   × for a foe at or below finishAt HP + ward (one it can knock out)
//   grudge   × for a foe that aimed at it last round
//   memory   × (1 + memory × times that foe ever aimed at it, up to 6): a long grudge
//   rich     × (1 + rich × (mana/10 + buffs/2)): goes for the foe with the most to spend
//   pileOn   ÷ (1 + pileOn × others who aimed at that foe last round): spreads the hits
// Its `rivals` (characters.json, foe key → taunt) pull it toward those foes by RIVAL_PULL.
const AI_STYLES = {
  default: { weak: 1, finish: 2.5, grudge: 2, pileOn: 0.7 },
  vulture: { weak: 1.5, finish: 5, grudge: 1.5, pileOn: 0.4 }, // Malachar, Frederick
  grudge: { weak: 0.5, finish: 2, grudge: 2, pileOn: 0.7, memory: 0.6 }, // Durin
  chivalrous: { weak: -1, finish: 0.5, grudge: 2, pileOn: 0.7 }, // Eldrin, Mary
  chaotic: { weak: 0, finish: 1, grudge: 1, pileOn: 0 }, // Cinder, Fizzwick
  calculating: { weak: 0.5, finish: 2.5, grudge: 1.5, pileOn: 0.7, rich: 1 } // Thessaly, Zakkit
};

const FFA_FINISH_AT = 15,
  RIVAL_PULL = 2;

function aiStyleOf(who) {
  return AI_STYLES[seatCfg(who).aiStyle] || AI_STYLES.default;
}

function isRival(who, foe) {
  const r = seatCfg(who).rivals;
  return !!(r && foe && r[seatKey(foe)]);
}

function ffaPickTarget(who, foes) {
  const S = aiStyleOf(who),
    focus = gs.focus || {},
    grudges = gs[who].grudges || {};
  const eff = f => Math.max(1, gs[f].hp + wardTotal(gs[f]));
  const avg = foes.reduce((a, f) => a + eff(f), 0) / foes.length;
  const w = foes.map(f => {
    let v = Math.pow(avg / eff(f), S.weak);
    if (eff(f) <= FFA_FINISH_AT) v *= S.finish;
    if ((focus[who] || []).includes(f)) v *= S.grudge;
    if (S.memory) v *= 1 + S.memory * Math.min(6, grudges[f] || 0);
    if (S.rich) v *= 1 + S.rich * (gs[f].mana / 10 + buffsOf(gs[f]).length / 2);
    if (isRival(who, f)) v *= RIVAL_PULL;
    v /= 1 + S.pileOn * (focus[f] || []).filter(x => x !== who).length;
    return aiDifficulty === 'normal' ? v : Math.sqrt(v); // Easy aims more at random
  });
  let r = _rng() * w.reduce((a, b) => a + b, 0);
  return foes.find((f, i) => (r -= w[i]) <= 0) || foes[foes.length - 1];
}

// A rival's taunt for the reveal card, when a spell is aimed at one — not more than once every
// RIVAL_TAUNT_GAP rounds per wizard, so it stays a treat
const RIVAL_TAUNT_GAP = 3;

function rivalTaunt(who, act) {
  if (!act || !needsTarget(who, act) || !isRival(who, act.target)) return '';
  const st = gs[who];
  if (st.rivalTauntRound != null && gs.round - st.rivalTauntRound < RIVAL_TAUNT_GAP) return '';
  st.rivalTauntRound = gs.round;
  return seatCfg(who).rivals[seatKey(act.target)];
}
