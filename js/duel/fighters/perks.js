// Named companion fighters' own abilities.

// ── Named companion fighters' abilities (`perk` in fighters.json; docs/companion-fighters-design.md) ──
// Each starts plain and grows a step a level (`grows`: what the ability is at Recruit, then what Veteran, Elite
// and Champion add; the numbers per level are the lists, read by perkAt).
//   line (Kazt): 🛡 Hold the Line, a Guard (`action.line`) that also covers the friends beside him: blows at them
//     land at `take`, spells at `magic`; from `hold` foes beside him are held where they stand (startMoves).
//   bodyguard (Ponn): a blow aimed at you (the hero's seat) while she's beside you lands on her instead: no pick;
//     the round's first `blows`. A Guard of your own does its own work, and a Grapple gets past her. From
//     `riposte` she strikes back (half her Attack, once a round) at a blade she stopped.
//   overwatch (Iestyn): 🏹 Overwatch (`action.over`): he stands still and aims at a foe (`action.aimed`), but the
//     first `shots` foes to come within `near` tiles of a friend get the arrow instead, ×`mult`, and stop there.
//     Nobody comes and it goes where he aimed it, so it's never a wasted round (startMoves in js/field_battle.js).
//   badger (yours): its favourite element (`cfg.fav`) cast within `near` tiles stirs it, ×`mult` that round, and
//     from Elite mends it `mend`; the opposite puts it off, ×`sulk` (st.stirred). At `burrow` it can go under
//     everyone and come up beside a foe within `dig` tiles (`action.burrow`), not two rounds running.
const PERKS = {
  line: {
    icon: '🛡',
    name: 'Hold the Line',
    take: [0.75, 0.75, 0.75, 0.5],
    magic: [1, 1, 1, 0.75],
    hold: 2,
    grows: [
      'He Guards, and blows at friends beside him do a quarter less.',
      null,
      'Foes beside him can’t step away that round.',
      'Blows at friends beside him do half, and spells a quarter less.'
    ]
  },
  bodyguard: {
    icon: '🪓',
    name: 'Bodyguard',
    blows: [1, 1, 1, 99],
    riposte: 3,
    grows: [
      'While she’s beside you, the first blow aimed at you each round lands on her instead.',
      null,
      'Her Grapple lands in full, guard or no guard.',
      'She takes every blow aimed at you, and once a round strikes back at a blade she stops.'
    ]
  },
  overwatch: {
    icon: '🏹',
    name: 'Overwatch',
    mult: [1, 1, 1.25, 1.25],
    shots: [1, 1, 1, 2],
    near: 2,
    grows: [
      'He stands still and aims. If a foe comes within 2 tiles of a friend, the arrow goes there instead and stops them.',
      null,
      'The arrow that stops someone hits a quarter harder.',
      'He can stop two foes in a round.'
    ]
  },
  badger: {
    icon: '🦡',
    name: 'Favourite element',
    mult: [1.25, 1.25, 1.5, 1.5],
    mend: [0, 0, 4, 4],
    sulk: 0.5,
    near: 4,
    burrow: 3,
    dig: 6,
    grows: [
      'Its favourite element cast nearby makes it hit a quarter harder that round. The opposite halves its blows.',
      'Its Grapple lands in full, guard or no guard.',
      'Its favourite makes it hit half as hard again, and mends it 4 HP.',
      'Burrow: it digs under everyone and comes up biting beside a foe within 6 tiles, not two rounds running.'
    ]
  }
};

const perkOf = w => (gs[w] && seatCfg(w).perk) || null;
const perkAt = (w, k) => PERKS[perkOf(w)][k][Math.min(3, fighterLevel(w))];

// what a fighter can do at each level, in words, for the satchel and for a level just reached: [level, name, text]
// (`basics`, their physical techniques; the one still to come at level `lv` stays a surprise)
function fighterGrowth(key, basics, lv, first) {
  const d = FIGHTER_DEFS[key] || {},
    techs = d.techs ? techsFrom(key, first || null) : {},
    choose = techChoice(key, TECH_SECOND - 1, first),
    P = PERKS[d.perk],
    out = [];
  if (P) P.grows.forEach((t, lv) => t && out.push([lv, P.name, t])); // null: they learn a technique then
  // not chosen yet: the choice, and at Champion they have both anyway
  if (choose && (lv || 0) < TECH_SECOND) {
    const [a, b] = choose.map(t => TECHS[t].name);
    out.push([d.techFrom || 2, 'A weapon technique', `You choose: ${a} or ${b}.`]);
    out.push([TECH_SECOND, 'The other one', `Whichever of ${a} and ${b} they didn’t learn first.`]);
  } else
    Object.keys(techs).forEach(t => {
      const x = TECHS[t].text;
      const own =
        t !== 'taunt'
          ? ''
          : d.tauntBlow
            ? ' Theirs comes with an Attack.'
            : d.tauntReach
              ? ' Theirs carries ' + d.tauntReach + ' tiles.'
              : '';
      out.push([techs[t], TECHS[t].name, x[0].toUpperCase() + x.slice(1) + '.' + own]);
    });
  (basics || []).forEach((id, i) => {
    const at = BASIC_LEVELS[i],
      x = basicInfo(id).text;
    out.push(
      (lv || 0) >= at
        ? [at, basicInfo(id).name, x[0].toUpperCase() + x.slice(1) + '.']
        : [at, 'A physical technique', 'Whatever they turn out to have a gift for.']
    );
  });
  return out.sort((a, b) => a[0] - b[0]);
}

window.fighterGrowth = fighterGrowth;
const besideSeat = (a, b) => !(fieldHooks && fieldHooks.near) || fieldHooks.near(a, b);
const standing = w => !!(gs[w] && !gs[w].out && gs[w].hp > 0);

// the friend holding the line beside `w` this round, or null
function lineBeside(w) {
  return (
    PLAYERS.find(
      f =>
        f !== w &&
        perkOf(f) === 'line' &&
        standing(f) &&
        seatTeam(f) === seatTeam(w) &&
        (roundAct(f) || {}).line &&
        besideSeat(f, w)
    ) || null
  );
}

// the bodyguard who steps in front of a blow at `w`, or null
function bodyguardOf(w) {
  if (w !== PLAYERS[0]) return null;
  return (
    PLAYERS.find(
      f =>
        f !== w &&
        perkOf(f) === 'bodyguard' &&
        standing(f) &&
        seatTeam(f) === seatTeam(w) &&
        besideSeat(f, w) &&
        (gs[f].stepsRound !== gs.round || gs[f].steps < perkAt(f, 'blows'))
    ) || null
  );
}

function hasWard(st) {
  return st.shield > 0 && st.shieldHp > 0;
}
