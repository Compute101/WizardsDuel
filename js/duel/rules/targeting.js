// Who can be aimed at, and who a strike reaches.

// Does this pick aim at a foe? Strikes, dispels, curses and Mana Siphon do; wards, buffs and heals don't.
function needsTarget(who, action) {
  if (action.self || action.cat === 'pass' || action.cat === 'meditate') return false;
  if (action.act) return action.act !== 'guard';
  if (action.gift) return !!GIFT_PICKS[action.gift].foe;
  if (action.skin) return false;
  const sp = action.sig && sigById(who, action.sig);
  if (!sp) return action.cat === 'damage' || action.cat === 'dispel';
  if (sp.el.kind === 'tide') return !action.ally; // Clemency's Tide on a friend aims at no foe
  return (
    sp.el.kind === 'strike' || sp.el.kind === 'curse' || !!(sp.el.action && sp.el.action.type === 'siphon')
  );
}

// Team games: a ward, buff or heal can go on an ally instead. Not minions (they serve their owner),
// Blood Pact or Purge.
function canShareProtection(who, action) {
  if (action.cat !== 'protect' || action.self) return false;
  if (action.act) return false; // a Guard is your own
  if (action.gift)
    return (
      action.gift === 'hands' || (action.gift === 'hide' && mavStep(who, 'shadow') >= GIFTS.shadow.friend)
    );
  if (action.skin) return skinOf(who).share !== 'self'; // Stonehide is his own; Steelhide and Oakhide aren't
  const sp = action.sig && sigById(who, action.sig);
  if (!sp) return true;
  const el = sp.el;
  if (el.kind === 'ward') return true;
  if (el.kind === 'buff') return !['minion', 'rootsong'].includes(el.effect.type); // Rootsong is for everyone
  if (el.kind === 'instant') return ['heal', 'tonic'].includes(el.action.type);
  return false;
}

// Who a Protection pick lands on: the chosen ally while they're still standing, else the caster
function protectTarget(who, action) {
  const a = action.ally;
  return a && a !== who && gs[a] && !gs[a].out ? a : who;
}

// The foe with the least HP (ties go to a random one, so no seat is everyone's default)
function weakestFoe(who) {
  const foes = aimableFoes(who);
  if (foes.length <= 1) return foes[0];
  const low = Math.min(...foes.map(w => gs[w].hp)),
    tied = foes.filter(w => gs[w].hp === low);
  return tied[Math.floor(_rng() * tied.length)];
}

// Minions attack whoever their owner last aimed at, else the weakest foe
function minionTarget(owner) {
  const last = gs[owner].lastTarget;
  return foesOf(owner).includes(last) && aimableFoes(owner).includes(last) ? last : weakestFoe(owner);
}

// Foes that can be aimed at right now (not in the Gate)
function targetableFoes(who) {
  return foesOf(who).filter(w => !inGate(w));
}

// A Greater (outer ring) strike hits every foe once there's more than one
const ELEM_GREATER_HITS_ALL_TIER = 3;

// A blast signature (Frederick's Doom Bolt / Blue Fire, el.blast) catches every foe at any ring
function hitsAllFoes(who, action) {
  const sp = action.sig && sigById(who, action.sig);
  return (
    action.cat === 'damage' &&
    needsTarget(who, action) &&
    (action.tier >= ELEM_GREATER_HITS_ALL_TIER || !!(sp && sp.el.blast)) &&
    foesOf(who).length > 1
  );
}

// Who a strike lands on: its target, then (for a Greater strike) every other foe
function strikeTargets(who, action) {
  const r = duelStrikeTargets(who, action);
  return fieldHooks ? fieldHooks.strikeTargets(who, action, r) : r;
}

function duelStrikeTargets(who, action) {
  const foes = foesOf(who);
  if (!hitsAllFoes(who, action) || !foes.includes(action.target)) return [action.target];
  return [action.target]
    .concat(foes.filter(w => w !== action.target))
    .filter(w => !isPhased(w) && !inGate(w));
}

// Extra projectiles, for show, toward every target after the first
function fanOut(who, tgts, proj, col) {
  const x = seatX(who),
    y = wizMidY(who);
  tgts.slice(1).forEach(t => spawnProj(x, y, seatX(t), wizMidY(t), proj, col, () => {}));
}
