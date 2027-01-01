// Techniques: what a trained fighter learns as they rise, their weapon's two and their physical ones.

// ── Techniques: what any trained fighter can do besides Attack, Guard and Grapple. Each weapon goes with two (`techs` in
// fighters.json: [the direct one, the indirect one]): one is learnt at Elite (foes' leaders and Talons,
// `techFrom` 1, at Veteran) and the other at Champion; a recruit knows none, whoever's side they're on. You choose
// which comes first for those who stay with you (`tech` on their entry), foes learn either (techsFrom). The physical
// techniques (BASICS, below) come on top. Field battles only: they're about where people stand. The numbers come from
// team trials (tools/qa/tech_trials.js, docs/companion-fighters-design.md). Off balance (`open`: bash, pin, takedown, brace)
// is what makes holding or pushing someone worth a blow.
//   An Attack with something else to it (`action.tech`):
//   bash    knocked back a tile (slammed for `slam` if there's nowhere to go) and off balance
//   cleave  the blow lands on another foe beside you too (`action.also`); with only one there it's a plain Attack
//   pin     an arrow that holds them where they stand next round (never two rounds running), off balance
//   rank    Second Rank: a spear or halberd reaches a foe two tiles off; no counter reaches back. Beside them it's
//           a plain Attack
//   stagger a hammer that lands leaves `weak` of their next blow
//   retreat Fighting Retreat: strike, take `take` from blows this round, then a step back out of their reach
//   charge  a run of `run` tiles or more into the blow; blows at them do `open` that round
//   aim     Steady Aim: stood still, `gap` of a crossbow's shots ignore armour and hit ×`hit` (not two rounds running)
//   harry   a wizard's next spell goes off a ring weaker (payForAction)
//   takedown is a Grapple that puts them down: held next round, as `pin`
//   protect (`action.cover`) is a Guard, and the first blow aimed at a friend beside them lands on them, past it (coverOf)
//   brace   Set Spear: stood still, the first foe to come up to them is hit ×`mult` before anyone's blow (actionPriority;
//           `action.came`, movesDone); and they're off balance for everyone else's
//           blows that round and next; nobody comes, and it's a plain Attack on whoever is beside them already
//   crush   Crushing Blow: a Guard only takes `past` off it, and doesn't answer
//   twin    Twin Shot: an arrow at each of two foes in reach (`action.also`), never two rounds running; only one
//           there, a plain shot
//   suppress Covering Shot: their shots and spells do `weak` till the end of next round
//   breaker Spellbreaker: ×`hit` at anyone with magic on them (magicOn)
//   taunt   (`action.taunt`, carried by a Guard's `act` but not a Guard) blades within `reach` do `weak` to anyone
//           else, this round and next (tauntFoes). `tauntReach` / `tauntBlow` in fighters.json make it better:
//           Ponn's carries further, the Red Tusk's comes with an Attack
const TECHS = {
  bash: {
    icon: '🛡',
    name: 'Shield Bash',
    mult: 0.75,
    open: 1.5,
    slam: 4,
    text: 'three quarters of a blow that knocks them back a tile and off balance: until the end of next round they move only one tile and every blow at them does half as much again. Nowhere to go, and they’re slammed for 4 more'
  },
  cleave: {
    icon: '🪓',
    name: 'Cleave',
    mult: 0.85,
    text: 'a slightly lighter blow on each of two foes beside you'
  },
  pin: {
    icon: '🏹',
    name: 'Pinning Shot',
    mult: 0.75,
    open: 1.5,
    text: 'three quarters of a shot that holds them where they stand next round, off balance: every blow at them does half as much again. Never two rounds running'
  },
  rank: {
    icon: '🔱',
    name: 'Second Rank',
    mult: 0.85,
    reach: 2,
    text: 'a slightly lighter blow at a foe two tiles away, past a friend’s shoulder. No counter reaches you'
  },
  stagger: {
    icon: '🔨',
    name: 'Stagger',
    mult: 0.85,
    weak: 0.25,
    text: 'a slightly lighter blow, and if it lands their next blow does only a quarter'
  },
  retreat: {
    icon: '🗡',
    name: 'Fighting Retreat',
    mult: 0.85,
    take: 0.5,
    text: 'a slightly lighter blow while giving ground: blows at you do half this round, and you end a step out of their reach'
  },
  charge: {
    icon: '💥',
    name: 'Charge',
    mult: 1.35,
    run: 2,
    open: 1.25,
    text: 'run two tiles or more at them and hit a third as hard again. Blows at you do a quarter more that round'
  },
  takedown: {
    icon: '🤼',
    name: 'Takedown',
    mult: 1,
    open: 1.5,
    text: 'a Grapple that puts them down: next round they can’t move, and every blow at them does half as much again. Never two rounds running'
  },
  aim: {
    icon: '🎯',
    name: 'Steady Aim',
    mult: 1,
    gap: 1 / 3,
    hit: 1.25,
    text: 'stand still, and one shot in three finds a gap: it ignores their armour and hits a quarter harder. Not two rounds running'
  },
  harry: {
    icon: '🪶',
    name: 'Harry',
    mult: 1,
    text: 'a blow that puts a wizard off: their next spell goes off a ring weaker'
  },
  protect: {
    icon: '🫱',
    name: 'Protect',
    near: 1,
    blows: 1,
    text: 'Guard yourself and a friend beside you: the first blow aimed at them lands on you instead, past your guard, so your armour had better be good'
  },
  taunt: {
    icon: '📢',
    name: 'Taunt',
    reach: 3,
    weak: 0.75,
    text: 'goad the blades within 3 tiles: this round and next, their blows at anyone but you do a quarter less. Archers and casters don’t rise to it'
  },
  brace: {
    icon: '🔱',
    name: 'Set Spear',
    mult: 2,
    open: 1.5,
    text: 'stand still, point out: the first foe to come up to you takes a double blow before anyone else’s, can’t counter, and is off balance: every blow at them does half as much again till the end of next round. If nobody comes, strike whoever is beside you already'
  },
  crush: {
    icon: '🔨',
    name: 'Crushing Blow',
    mult: 0.85,
    past: 0.5,
    text: 'a slightly lighter blow that a Guard only half stops, and can’t answer'
  },
  twin: {
    icon: '🏹',
    name: 'Twin Shot',
    mult: 0.6,
    text: 'an arrow at a bit over half strength at each of two foes in reach. Not two rounds running'
  },
  suppress: {
    icon: '🎯',
    name: 'Covering Shot',
    mult: 0.75,
    weak: 0.5,
    text: 'three quarters of a shot that keeps their head down: till the end of next round their own shots and spells do half'
  },
  breaker: {
    icon: '✴',
    name: 'Spellbreaker',
    mult: 1,
    hit: 1.35,
    text: 'a blow that hits a third harder if they have a ward or any other spell on them'
  }
};

// ── Physical techniques (the user's): what a trained fighter has a gift for besides their weapon. One at random at
// Veteran and another at Champion (BASIC_LEVELS), from the ones that suit them (`fits`); they aren't meant to be
// equal. Foes roll theirs as a fight starts; whoever stays with you (a companion, a hireling, a conscript) keeps
// theirs for good (`basics` on their entry: both, in the order they learn them). Physical blows only: nothing here
// makes magic stronger. Moving and dodging are left for the rogues to come. Nobody with `"pool": false`
// (fighters.json: named characters, whose are set, GIFTS in js/explore.js, and the war-boar), nor anyone untrained (no `techs`).
//   yours: only for those who stay with you, as it does nothing in a single fight
//   once:  one use a rest (`spent`), so nobody has two of them
// They're always on.
const isBow = d => d.trait === 'ranged';
const hasSwing = d => !isBow(d);

const BASICS = {
  tough: { icon: '❤', name: 'Tough', hp: 1.15, text: 'about a seventh more HP' },
  strong: { icon: '💪', name: 'Strong', atk: 1, fits: hasSwing, text: 'every blow does 1 more' },
  keen: { icon: '👁', name: 'Keen Eye', atk: 1, fits: isBow, text: 'every shot does 1 more' },
  soul: {
    icon: '✨',
    name: 'Strong Soul',
    pct: 0.2,
    fits: d => !(d.gear && d.gear.magicResist),
    text: 'spells that strike them do a fifth less'
  },
  headstrong: { icon: '🐏', name: 'Headstrong', pct: 1 / 3, text: 'shrugs off one hex in three as it lands' },
  resolute: {
    icon: '🗿',
    name: 'Resolute',
    soak: 1,
    text: 'every blow, shot and Grapple does 1 less to them, on top of any armour'
  },
  endurance: {
    icon: '🌬',
    name: 'Endurance',
    at: 0.5,
    heal: 0.25,
    once: true,
    text: 'once a rest, below half HP, they get back a quarter of it, and it stays with them after the fight'
  },
  stamina: {
    icon: '⏳',
    name: 'Stamina',
    perHour: 0.05,
    yours: true,
    text: 'their wounds mend by themselves between fights, a twentieth of their HP an hour'
  },
  grit: {
    icon: '🦷',
    name: 'Grit',
    once: true,
    text: 'once a rest, a hit that would put them down leaves them standing on 1 HP'
  },
  bloodup: {
    icon: '🩸',
    name: 'Blood Up',
    at: 0.5,
    atk: 2,
    fits: hasSwing,
    text: 'below half HP, their Attack does 2 more'
  },
  riposte: {
    icon: '⚔',
    name: 'Riposte',
    mult: 1.5,
    fits: hasSwing,
    text: 'the counter from their Guard hits half as hard again'
  },
  grip: {
    icon: '🤼',
    name: 'Iron Grip',
    fits: d => hasSwing(d) && d.trait !== 'brute',
    text: 'their Grapple lands in full, guard or no guard'
  },
  steady: {
    icon: '⚓',
    name: 'Rock Steady',
    text: 'can’t be knocked back, taken down or put off balance'
  },
  stomach: { icon: '🍺', name: 'Iron Stomach', mult: 0.5, text: 'poison and bleeding do half' },
  kept: {
    icon: '🧰',
    name: 'Well Kept',
    mult: 0.5,
    yours: true,
    fits: d => !!d.armour,
    text: 'their armour breaks half as often'
  },
  swing: {
    icon: '🔨',
    name: 'Practised Swing',
    wide: 0.2,
    fits: d => !!(d.phys && d.phys.unwieldy),
    text: 'only one swing in five goes wide, not one in three'
  },
  first: { icon: '⚡', name: 'First Blood', atk: 3, text: 'their first hit of a fight does 3 more' }
};

const BASIC_LEVELS = [1, 3];
const basicInfo = id => (TECHS[id] ? TECHS[id] : BASICS[id]);

// the two someone new will learn, in order ([] for those who learn none)
function basicsFor(key, yours) {
  const d = FIGHTER_DEFS[key];
  if (!d || !d.techs || d.pool === false) return [];
  const pool = Object.keys(BASICS).filter(id => {
    const b = BASICS[id];
    return (yours || !b.yours) && (!b.fits || b.fits(d));
  });
  const one = pool[Math.floor(_rng() * pool.length)],
    rest = pool.filter(id => id !== one && !(BASICS[one].once && BASICS[id].once));
  return [one, rest[Math.floor(_rng() * rest.length)]];
}

const basicsAt = (list, lv) => (list || []).filter((_, i) => lv >= BASIC_LEVELS[i]);

// a fighter's numbers at a level with the techniques learnt by then: what the fight, the satchel and the camp read
// (`first`, the weapon technique they learnt first: techsFrom)
function trainedCfg(key, level, basics, first) {
  const cfg = fighterCfg(key, level || 0),
    has = basicsAt(basics, level || 0);
  cfg.basics = has;
  if (has.includes('tough')) cfg.hp = Math.round(cfg.hp * BASICS.tough.hp);
  if (has.includes('strong') || has.includes('keen')) cfg.phys.atk += BASICS.strong.atk;
  if (has.includes('swing')) cfg.phys.unwieldy = BASICS.swing.wide;
  if (cfg.techs) cfg.techs = techsFrom(key, first);
  return cfg;
}

// The weapon techniques, each with the level it's learnt at. `first`: the one learnt first; null, not chosen yet (yours:
// both by Champion all the same); undefined, whichever (a foe's)
const TECH_SECOND = 3;

function techsFrom(key, first) {
  const d = FIGHTER_DEFS[key] || {},
    pair = d.techs || [],
    from = d.techFrom || 2;
  if (first === undefined || pair.length === 1) first = pair[Math.floor(_rng() * pair.length)];
  return Object.fromEntries(pair.map(id => [id, id === first ? from : TECH_SECOND]));
}

// the two to choose from, when someone of yours is ready to learn their first; null when there's nothing to choose
function techChoice(key, level, first) {
  const d = FIGHTER_DEFS[key] || {},
    pair = d.techs || [];
  return pair.length > 1 && !first && level >= (d.techFrom || 2) && level < TECH_SECOND ? pair : null;
}

const knows = (w, id) => !!(gs[w] && (seatCfg(w).basics || []).includes(id));
const belowHalf = w => gs[w].hp < gs[w].maxHp * BASICS.bloodup.at;

// Endurance, at the round's end. It's their own strength, so in a fight whose wounds carry it isn't temporary
// healing (trackLows)
function secondWind(who) {
  const st = gs[who],
    E = BASICS.endurance;
  if (st.spent || st.hp <= 0 || st.hp >= st.maxHp * E.at || !knows(who, 'endurance')) return;
  st.spent = true;
  trackLows();
  const was = st.hp;
  addFloat(seatX(who), bH * 0.2, E.icon + ' ' + E.name, '#ffd75a', 14);
  elemHeal(who, Math.round(st.maxHp * E.heal), '💚');
  if (st.lowHp != null) st.lowHp += st.hp - was;
}

Object.assign(window, { basicsFor, basicsAt, trainedCfg, basicInfo, techChoice });
const fighterLevel = w => (gs[w] && seatCfg(w).level) || 0;
const techsAt = (techs, lv) => Object.keys(techs || {}).filter(t => TECHS[t] && lv >= techs[t]);
const techsOf = w => (gs[w] ? techsAt(seatCfg(w).techs, fighterLevel(w)) : []);

// Rock Steady: nothing puts them on their back foot
function standsFirm(tgt) {
  if (!knows(tgt, 'steady')) return false;
  addFloat(seatX(tgt), bH * 0.36, BASICS.steady.icon + ' Rock steady', '#ffd75a', 12);
  return true;
}

function pinDown(who, tgt, down) {
  const st = gs[tgt];
  if (!st || st.out || st.hp <= 0) return;
  if (traitOf(tgt) === 'spine') return;
  if (down && standsFirm(tgt)) return;
  if (st.rootedBy && gs.round - st.rootedBy < 2) {
    addFloat(seatX(tgt), bH * 0.3, down ? '💪 Keeps their feet' : '💪 Pulls free', '#cccccc', 12);
    return;
  }
  const e = {
    id: 'pinned',
    type: 'snare',
    kind: 'curse',
    root: true,
    rounds: 2,
    name: down ? 'Taken down' : 'Pinned',
    icon: down ? '🤼' : '🏹'
  };
  if (addEffect(tgt, e, who)) {
    st.rootedBy = gs.round;
    offBalance(who, tgt, TECHS[down ? 'takedown' : 'pin'].open);
  }
}

// the marks a technique leaves; each lasts to the end of next round
function techMark(who, tgt, e) {
  const st = gs[tgt];
  if (st && !st.out && st.hp > 0) addEffect(tgt, Object.assign({ kind: 'curse', rounds: 2 }, e), who);
}

// Off balance: whoever was bashed, pinned or taken down takes `open` × from every blow till the end of next round
function offBalance(who, tgt, open) {
  if (knows(tgt, 'steady')) return;
  techMark(who, tgt, { id: 'offbalance', type: 'offbalance', open, name: 'Off balance', icon: '💫' });
}

// what's left of a blow by someone staggered (it's used up)
const staggered = who => (takeEffect(gs[who], 'stagger') ? TECHS.stagger.weak : 1);
// a ward or a spell of any kind on them (Spellbreaker)
const magicOn = w => !!gs[w] && (hasWard(gs[w]) || buffsOf(gs[w]).length > 0);
const seatGap = (a, b) => (fieldHooks && fieldHooks.gap ? fieldHooks.gap(a, b) : 1);

// the friend protecting `w` from this blow, or null
function coverOf(w) {
  const T = TECHS.protect;
  return (
    PLAYERS.find(f => {
      const a = standing(f) && f !== w && seatTeam(f) === seatTeam(w) && roundAct(f);
      return (
        a &&
        a.cover &&
        a.ally === w &&
        seatGap(f, w) <= T.near &&
        (gs[f].coverRound !== gs.round || gs[f].covers < T.blows)
      );
    }) || null
  );
}

const tauntReach = w => seatCfg(w).tauntReach || TECHS.taunt.reach;

function tauntFoes(who) {
  addFloat(seatX(who), bH * 0.26, '📢 Come on, then!', '#ffb070', 14);
  for (const f of foesOf(who))
    if (seatGap(who, f) <= tauntReach(who) && traitOf(f) !== 'ranged')
      techMark(who, f, {
        id: 'taunted',
        type: 'taunt',
        by: who,
        name: 'Taunted',
        icon: '📢'
      });
}

// who has goaded `w`, while it lasts
const tauntedBy = w => {
  const e = effectsOf(gs[w], 'taunt')[0];
  return e && standing(e.by) ? e.by : null;
};

function shieldBash(who, tgt) {
  const st = gs[tgt];
  if (!st || st.out || st.hp <= 0 || !fieldHooks || !fieldHooks.knock) return;
  if (traitOf(tgt) === 'spine') {
    addFloat(seatX(tgt), bH * 0.36, '👑 Doesn’t budge', '#cccccc', 12);
    return;
  }
  if (standsFirm(tgt)) return;
  offBalance(who, tgt, TECHS.bash.open);
  if (fieldHooks.knock(who, tgt, true)) return;
  addFloat(seatX(tgt), bH * 0.36, '🛡 Slammed!', '#ffd75a', 13);
  elemIncoming(tgt, TECHS.bash.slam, 'earth', '🛡', '#e8e8f0', true, null, true, 0, 'physical');
}
