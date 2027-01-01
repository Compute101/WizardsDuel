// Soldiers, archers and everyone else who fights without magic: their levels, traits and stats.

// A fighter (fighters.json, `fighter:true`) has no mana to speak of, no wheel and no spells: every round
// it Attacks, Guards or Grapples. Each has one passive `trait` (FIGHTER_TRAITS):
//   shieldwall (Soldier): while he Guards, his shield also halves a spell aimed at him (a Guard already
//     stops blows), so striking a guarding soldier is a waste: hit someone else, or Grapple him.
//   ranged (Archer): his Attack is a bow shot: it slips past a Guard (no block, no counter), and he keeps
//     his distance, so a Grapple at him fails.
//   reach (Halberdier, Explore only): a long-hafted axe holds you off, so a Grapple at him fails.
//   The Moriquende's creatures (js/forest.js, Explore only):
//   pack (Varg): wolves go for the wounded: his Attack is ×1.5 at a target below half HP.
//   swarm (Goblin): +1 Attack for every other goblin still standing on his side.
//   brute (Orc): his Grapple lands in full, guard or no guard.
const FIGHTER_TRAITS = {
  shieldwall: { name: 'Shield Wall', icon: '🛡️', magicTake: 0.5 },
  ranged: { name: 'At Range', icon: '🏹' },
  reach: { name: 'Long Reach', icon: '🪓' },
  echo: { name: 'Echo', icon: '✦' },
  pack: { name: 'Pack Hunter', icon: '🐺', mult: 1.5 },
  swarm: { name: 'Swarm', icon: '👺', per: 1 },
  brute: { name: 'Brute', icon: '💪' },
  briar: { name: 'Root and Thorn', icon: '🌿' }, // the briar-hulk: its blows root you (BRIAR_RULES)
  spine: { name: 'Spine King', icon: '👑' } // the wild King Badger of the Greatspine (SPINE_KING)
};

function isFighter(who) {
  return !!(gs[who] && seatCfg(who).fighter);
}

function traitOf(who) {
  return gs[who] ? seatCfg(who).trait || null : null;
}

// What each level (Recruit, Veteran, Elite, Champion) adds: HP × hp, Attack + atk
const SURVIVAL_LEVELS = [
  { name: '', hp: 1, atk: 0 },
  { name: 'Veteran', hp: 1.2, atk: 0 },
  { name: 'Elite', hp: 1.45, atk: 1 },
  { name: 'Champion', hp: 1.75, atk: 2 }
];

// A fighter's cfg at a level: HP and Attack raised, name prefixed (Veteran Soldier)
function fighterCfg(key, level) {
  const d = FIGHTER_DEFS[key],
    L = SURVIVAL_LEVELS[level || 0];
  const cfg = Object.assign({}, d, {
    hp: Math.max(1, Math.round(d.hp * L.hp)),
    forbidden: ELEMENTS.map(e => e.id),
    spells: [],
    phys: Object.assign({}, d.phys, { atk: d.phys.atk + L.atk })
  });
  if (d.traitAt > (level || 0)) delete cfg.trait; // a companion's, learnt later (Ponn's Grapple)
  cfg.name = (L.name ? L.name.toUpperCase() + ' ' : '') + d.name;
  cfg.level = level || 0; // Thessaly's Control reads it (controlResist)
  if (d.mav) cfg.tracks = mavTracks(d.mav, cfg.level);
  // the Oath: heavier armour a step (no other spelljack wears more than leather)
  if (d.oathArmour) cfg.armour = Object.assign({}, d.armour, { kind: d.oathArmour[cfg.tracks.oath - 1] });
  if (d.oathLook) cfg.sprite = d.oathLook[cfg.armour.kind] || d.sprite; // drawn in what he wears
  return cfg;
}
