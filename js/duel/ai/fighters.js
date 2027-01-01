// A fighter's pick each round.

// Fighter AI: reads the foe's last pick like aiPhysAction. Mostly Attacks; Guards a foe who keeps
// Attacking (and a soldier Guards when the wizard went for him last round: Shield Wall halves the spell);
// Grapples a habitual guard. An archer never Grapples.
const AI_FIGHTERS = {
  attack: 0.72,
  guardRead: 0.5,
  guardFocus: 0.35,
  grappleArmour: 0.6, // how often an Attack that armour would mostly stop becomes a Grapple
  grappleRead: 0.5,
  grapple: 0.08,
  guard: 0.08
};

function fighterAIChoose(who) {
  const tgt = aiPickTarget(who),
    opp = gs[tgt],
    last = (opp && opp.lastPick) || {};
  const act = c => ({ type: 'el', cat: c, act: ACTIONS[c].id, target: tgt, ok: true });
  if (tgt == null) return act('protect');
  const me = gs[who];
  if (me.potions > 0 && me.hp < me.maxHp * HALLOW_GEAR.potionAt)
    return Object.assign(act('protect'), { potion: true });
  if (isCalmFoe(who)) return badgerPick(who, tgt, act);
  if (traitOf(who) === 'spine') return spinePick(who, tgt, act);
  if (isSpelljack(who)) return spelljackPick(who, tgt, act);
  // nobody left in sight: half the time, a Guard (on the map js/field_battle.js sees to this, MAV_AI.blind)
  if (!fieldHooks && isHid(tgt) && !seesThrough(who, tgt) && _rng() < 0.5) return act('protect');
  const pat = seatCfg(who).pattern;
  if (pat) return act(patternPick(who, pat, last));
  const smart = aiDifficulty === 'normal',
    A = AI_FIGHTERS,
    tr = traitOf(who);
  let guard = A.guard,
    grapple = tr === 'ranged' ? 0 : A.grapple;
  if (last.act === 'attack' && last.target === who) guard += A.guardRead;
  if (tr === 'shieldwall' && ((gs.focus && gs.focus[who]) || []).length) guard += A.guardFocus;
  if (tr !== 'ranged' && last.act === 'guard') grapple += A.grappleRead;
  if (!smart) {
    guard = A.guard;
    grapple = tr === 'ranged' ? 0 : A.grapple;
  }
  const r = _rng() * (A.attack + guard + grapple);
  if (r < A.attack && smart && grappleBeatsArmour(who, tgt) && _rng() < A.grappleArmour) return act('dispel');
  return r < A.attack ? act('damage') : r < A.attack + guard ? act('protect') : act('dispel');
}

// ── Pattern fighters (Explore's Boxing Club, js/explore_year.js): a fighter with `pattern` plays it, so a
// player who watches can learn to beat it. Picks are categories: damage = Attack, protect = Guard,
// dispel = Grapple. {cycle:[...]} repeats; {mirror:true} copies your last pick (Attack to start);
// {clinch:true} Grapples after you Guarded, else Attacks; {cycle, hurt:'counter'} plays the cycle above
// half HP and below it picks whatever beats your last pick (Guard an Attack, Grapple a Guard, Attack a Grapple).
const BEATS = { damage: 'protect', protect: 'dispel', dispel: 'damage' };

function patternPick(who, pat, last) {
  const st = gs[who],
    lastCat = last.act ? { attack: 'damage', guard: 'protect', grapple: 'dispel' }[last.act] : last.cat;
  if (pat.hurt === 'counter' && st.hp < st.maxHp / 2 && lastCat && BEATS[lastCat]) return BEATS[lastCat];
  if (pat.mirror) return lastCat && BEATS[lastCat] ? lastCat : 'damage';
  if (pat.clinch) return last.act === 'guard' ? 'dispel' : 'damage';
  const c = pat.cycle || ['damage'];
  st.patIdx = (st.patIdx || 0) + 1;
  return c[(st.patIdx - 1) % c.length];
}

// The battle screen's AI, where everyone is always in reach: hide, then strike. (On the map: mavPlan in
// js/field_battle.js, which has to think about getting there too.)
function spelljackPick(who, tgt, act) {
  const open = aimableFoes(who).filter(f => openingOn(who, f)),
    hurt = w => gs[w].hp / gs[w].maxHp,
    mate = [who, ...alliesOf(who)].sort((a, b) => hurt(a) - hurt(b))[0];
  if (canGift(who, 'hands') && hurt(mate) < 0.55 && _rng() < 0.8)
    return giftPick(who, 'hands', { ally: mate });
  if (open.length) {
    const a = act('damage');
    a.target = open.reduce((m, f) => (gs[f].hp < gs[m].hp ? f : m));
    return a;
  }
  if (canGift(who, 'hide') && _rng() < 0.85) return giftPick(who, 'hide');
  if (canGift(who, 'courage') && _rng() < 0.7) return giftPick(who, 'courage');
  if (canGift(who, 'ease') && hurt(mate) < 0.8 && _rng() < 0.5) return giftPick(who, 'ease');
  for (const g of ['lullaby', 'dazzle'])
    if (canGift(who, g) && gs[who].mana > GIFT_PICKS[g].cost && _rng() < 0.3)
      return giftPick(who, g, { target: tgt });
  return act(_rng() < 0.75 ? 'damage' : 'protect');
}
