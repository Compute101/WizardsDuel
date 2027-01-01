// Armour: what it takes off a blow, and breaking.

// What a fighter wears (fighters.json `armour: {kind, quality}`): it takes `soak` off EVERY blow, for as long as
// it holds, but at least ARMOUR_MIN always gets through. Magic ignores it, and so do a Grapple and anything
// already in the wound (bleeding, poison). A skin (Steelhide) soaks what the armour lets through, so they stack.
// Each blow it takes may break it (by its quality): then it does nothing till a smith mends it. A weapon's
// `pierce` (fighters.json `phys.pierce`) goes through that much of it: a mace or a bodkin arrow, not a sword.
// Nobody casts in armour: a wizard in it has the Actions alone, unless they (`castsInArmour`) or the armour
// (`caster`) are something very special. Nobody is, yet. Leather is the rogues' armour, for abilities to come.
const ARMOUR = {
  leather: { name: 'Leather', soak: 1 },
  mail: { name: 'Mail', soak: 2 },
  brigandine: { name: 'Brigandine', soak: 3 },
  halfplate: { name: 'Half Plate', soak: 4 },
  plate: { name: 'Plate', soak: 5 }
};

// the chance that a blow it takes breaks it
const ARMOUR_QUALITY = {
  shoddy: { name: 'Shoddy', breaks: 0.02 },
  common: { name: '', breaks: 0.01 },
  fine: { name: 'Fine', breaks: 0.005 },
  master: { name: 'Masterwork', breaks: 0.0025 }
};

// Maces, war-hammers and mattocks are unwieldy (the user's rule, so they aren't simply better than a sword):
// `phys.unwieldy` is the chance that an Attack with one swings wide: a third of them. When one lands it's a full blow
// through leather, mail and brigandine (pierce 3). At Attack 6 that averages less than a sword on bare skin and leather,
// level with it on mail, and more from brigandine up.
function swingsWide(who) {
  const m = physOf(who).unwieldy;
  return !!m && _rng() < m;
}

const ARMOUR_MIN = 1;
const ARMOUR_LOOK = { icon: '⛓️', col: '#c4ccd8' };

// {name, soak, breaks} of an `armour` entry, or null
function armourInfo(a) {
  const k = a && ARMOUR[a.kind];
  if (!k) return null;
  const q = ARMOUR_QUALITY[a.quality] || ARMOUR_QUALITY.common;
  return { name: (q.name ? q.name + ' ' : '') + k.name, soak: k.soak, breaks: q.breaks };
}

window.armourInfo = armourInfo;

// Worn from the start as a `gear` effect, like warded plate: no dispel strips it. cfg.armourBroken (Explore: it
// broke in an earlier fight) starts it broken.
function addStartingArmour(who) {
  const st = gs[who],
    cfg = st.cfg,
    a = cfg && armourInfo(cfg.armour);
  if (!a) return;
  if (!cfg.fighter && !cfg.castsInArmour && !cfg.armour.caster)
    st.cfg = Object.assign({}, cfg, { known: FISTS_KNOWN, spells: [] }); // too stiff to cast in
  const broken = !!cfg.armourBroken;
  st.effects.push({
    id: 'armour',
    type: 'armour',
    kind: 'gear',
    suit: a.name,
    name: (broken ? 'Broken ' : '') + a.name,
    icon: ARMOUR_LOOK.icon,
    soak: a.soak,
    breaks: a.breaks,
    broken,
    rounds: null,
    from: who
  });
}

function armourOn(st) {
  return effectsOf(st, 'armour').find(e => !e.broken) || null;
}

// did their armour break (Explore keeps it broken till a smith mends it)?
function armourBrokeFor(who) {
  return effectsOf(gs[who], 'armour').some(e => e.broken);
}

// what `by`'s weapon leaves of this seat's armour
function armourAgainst(tgt, by) {
  const a = armourOn(gs[tgt]);
  if (by && gs[by] && gs[by].keen) return 0; // Steady Aim found the gap
  const gap = by && gs[by] && gs[by].gapRound === gs.round ? CRAFTS.ambush.gap : 0; // From Nowhere, this blow
  return a ? Math.max(0, a.soak - ((by && physOf(by).pierce) || 0) - gap) : 0;
}

// a blow of `dmg` meets the armour: what gets through, and perhaps it breaks
function armourTakes(tgt, dmg) {
  const a = armourOn(gs[tgt]);
  if (!a || dmg <= 0) return dmg;
  const took = Math.min(armourAgainst(tgt, dmgSource), Math.max(0, dmg - ARMOUR_MIN)),
    x = seatX(tgt);
  if (took > 0) addFloat(x, bH * 0.27, ARMOUR_LOOK.icon + ' −' + took + ' ' + a.suit, ARMOUR_LOOK.col, 11);
  if (_rng() < a.breaks * (knows(tgt, 'kept') ? BASICS.kept.mult : 1)) {
    a.broken = true;
    a.name = 'Broken ' + a.suit;
    addFloat(x, bH * 0.18, '💥 ' + a.suit + ' breaks!', '#ffb070', 14);
    spawnParts(x, wizMidY(tgt), ARMOUR_LOOK.col, 14);
  }
  return dmg - took;
}

// a brute's Grapple lands in full, and so does an Iron Grip
const fullGrip = who => traitOf(who) === 'brute' || knows(who, 'grip');

// Would a Grapple hurt this foe more than an Attack? (It goes under armour, but not through a Long Reach, and
// an archer keeps out of its way.)
function grappleBeatsArmour(who, tgt) {
  if (traitOf(who) === 'ranged' || ['ranged', 'reach'].includes(traitOf(tgt))) return false;
  const soak = armourAgainst(tgt, who);
  if (!soak) return false;
  const atk = physOf(who).atk,
    grip = fullGrip(who) ? atk : Math.round(atk * ACT_RULES.grappleOther);
  return grip > Math.max(ARMOUR_MIN, atk - soak);
}
