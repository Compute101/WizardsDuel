// Skins (Steelhide and its like): who wears one and what it soaks.

// A skin's `share` says who it can go on: 'self' (Stonehide), 'one' (Steelhide: yourself or one ally, one
// at a time, so casting it on someone new moves it) or 'many' (Oakhide: yourself and any allies, one each).
// The caster pays SKIN_UPKEEP for every one of theirs still up. A wizard wears one skin at a time.
// How hard a skin's tile match is: the ring it plays as (3 = the outer ring's 4 pairs)
const SKIN_MG_TIER = 3;

const SKIN_DEFAULT = {
  id: 'ironskin',
  name: 'Steelhide',
  share: 'one',
  icon: '🛡️',
  cost: 2,
  soak: 20,
  col: '#b8c4d4',
  alpha: 0.4
}; // alpha: how strongly the sheen tints the sprite

function skinOf(who) {
  return Object.assign({}, SKIN_DEFAULT, seatCfg(who).skin || {});
}

// the skin that's soaking this wizard's own blows (Timberhide can outlive its wearer's own bark while her
// guards still have theirs: skinEff finds it either way)
function skinOn(st) {
  return effectsOf(st, 'skin').find(e => e.hp > 0) || null;
}

function skinEff(st) {
  return effectsOf(st, 'skin')[0] || null;
}

// the AI's "is my hide worn down?": below `frac` of what a fresh cast gives, counting Timberhide's bark on the
// guards still standing (none on at all is worn)
function skinWorn(who, frac) {
  const st = gs[who],
    e = skinEff(st),
    full = skinOf(who).soak;
  if (!e) return true;
  if (!e.guards || e.shared) return e.hp < full * frac;
  const guards = bodiesOf(st).filter(m => m.minion === 'guard');
  const left = Math.max(0, e.hp) + guards.reduce((a, m) => a + Math.max(0, (e.bark || {})[m.uid] || 0), 0);
  return left < full * (1 + guards.length) * frac;
}

// Every skin `who` cast that's still up, on anyone: [{w, e}] (upkeep is paid per one)
function skinsCastBy(who) {
  const out = [];
  PLAYERS.forEach(w => {
    if (gs[w] && !gs[w].out) effectsOf(gs[w], 'skin').forEach(e => e.from === who && out.push({ w, e }));
  });
  return out;
}

function canSkin(who) {
  const st = gs[who],
    k = knownOf(who);
  return (
    !(k && !k.skin) && !!slotOf(who, 'skin') && !catLocked(who, 'protect') && st.mana >= skinOf(who).cost
  );
}

// Timberhide's bark on each of the wearer's guards: a full hide's worth apiece (uid → HP), topped up on a recast
function guardBarks(who, soak, was) {
  const out = Object.assign({}, was || {});
  bodiesOf(gs[who])
    .filter(m => m.minion === 'guard')
    .forEach(m => (out[m.uid] = Math.max(out[m.uid] || 0, soak)));
  return out;
}

function executeSkin(who, action) {
  const sk = skinOf(who),
    to = sk.share === 'self' ? who : protectTarget(who, action || {}),
    st = gs[to],
    on = skinEff(st),
    x = seatX(to);
  // Steelhide is one at a time: casting it on someone new takes it off whoever had it
  if (sk.share === 'one')
    skinsCastBy(who)
      .filter(s => s.w !== to)
      .forEach(s => (gs[s.w].effects = gs[s.w].effects.filter(e => e !== s.e)));
  if (on && on.id === sk.id && on.from === who) {
    on.hp = Math.max(on.hp, sk.soak); // recasting refreshes it (one of a kind on a wizard: no stacking)
    if (sk.guards && !sk.shared) on.bark = guardBarks(to, sk.soak, on.bark);
  } else {
    if (on) st.effects = st.effects.filter(e => e !== on); // one skin a wizard: the new one replaces it
    addEffect(
      to,
      {
        id: sk.id,
        type: 'skin',
        kind: 'buff',
        name: sk.name,
        icon: sk.icon,
        col: sk.col,
        alpha: sk.alpha,
        shine: sk.shine,
        hp: sk.soak,
        guards: !!sk.guards,
        shared: !!sk.shared,
        bark: sk.guards && !sk.shared ? guardBarks(to, sk.soak) : undefined,
        rounds: null
      },
      who
    );
  }
  addFloat(
    x,
    bH * 0.3,
    sk.icon +
      ' ' +
      sk.name +
      ' ' +
      sk.soak +
      (sk.guards ? (sk.shared ? ' (shared with her guards)' : ' (and each guard)') : ''),
    sk.col,
    14
  );
  vfxPhaseIn(x, wizMidY(to), [sk.col, sk.col, '#ffffff'], 14);
}

// Soak minions (Valdris's skeletons) stand in front of the ward: damage wears them down, oldest
// first, before anything reaches the ward. Dispels can't touch them (kind 'minion', not a buff).
// Soul Tithe: whoever kills them while cursed by their owner loses mana for each one.
// A hide with `guards` (Thessaly's Timberhide) puts a bark of its own on each of its wearer's guards (the
// skin's `bark`, uid → HP, set by guardBarks): a blow at a guard comes out of that guard's bark first
// (physical only), so her hired guards last (for her sake, not theirs). The hide stays up while any bark is left.
function barkOf(owner, m) {
  const sk = gs[owner] && skinEff(gs[owner]);
  if (!sk || !sk.guards) return 0;
  if (sk.shared) return Math.max(0, sk.hp); // one pool for her and her guards (`shared` on the hide)
  return sk.bark ? Math.max(0, sk.bark[m.uid] || 0) : 0;
}

function barkTakes(owner, m, loss) {
  const sk = gs[owner] && skinEff(gs[owner]),
    has = barkOf(owner, m);
  if (!has || loss <= 0) return loss;
  const took = Math.min(loss, has);
  if (sk.shared) {
    sk.hp -= took;
    if (sk.hp <= 0)
      addFloat(seatX(owner), bH * 0.18, sk.icon + ' ' + sk.name + ' cracks away', sk.col || '#7a5a34', 13);
    skinSpent(owner, sk);
    return loss - took;
  }
  sk.bark[m.uid] = has - took;
  if (sk.bark[m.uid] <= 0) {
    const pos = minionPos(owner);
    addFloat(pos.x, bH * 0.22, sk.icon + ' ' + minionName(m) + "'s bark cracks", sk.col || '#7a5a34', 12);
  }
  skinSpent(owner, sk);
  return loss - took;
}

// a skin with nothing left on anyone goes
function skinSpent(who, sk) {
  const barkLeft = sk.guards && sk.bark && bodiesOf(gs[who]).some(m => (sk.bark[m.uid] || 0) > 0);
  if (sk.hp <= 0 && !barkLeft) gs[who].effects = gs[who].effects.filter(e => e !== sk);
}

// Steelhide (and Oakhide, Stonehide): a buff that soaks physical damage until it's used up or dispelled
function soakSkin(tgt, dmg) {
  const ts = gs[tgt],
    sk = skinOn(ts);
  if (!sk || dmg <= 0) return dmg;
  const took = Math.min(dmg, sk.hp);
  sk.hp -= took;
  dmg -= took;
  const x = seatX(tgt);
  addFloat(x, bH * 0.24, sk.icon + ' −' + took + ' ' + sk.name, sk.col || '#b8c4d4', 12);
  spawnParts(x, wizMidY(tgt), sk.col || '#d8dde8', 6);
  if (sk.hp <= 0) {
    addFloat(x, bH * 0.18, sk.icon + ' ' + sk.name + ' cracks away', sk.col || '#b8c4d4', 13);
    skinSpent(tgt, sk); // Timberhide stays while her guards still have bark
  }
  return dmg;
}
