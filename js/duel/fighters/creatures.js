// Creatures with rules of their own: Echoes, the Briar, King Badgers and the Spine King.

// Echoes (Explore: Corvanthe's citizens remade in one element, fighters.json `echo`): their blow is a
// strike in that element (magic: a ward stops it, a Guard doesn't), they shrug off their own element
// and their element's opposite tears them apart.
const ECHO_RULES = { own: 0.5, opposite: 1.5 };
// The Briar's creatures (`kin:'briar'` in fighters.json: thornlings, the briar-hulk; and Ysbail,
// js/explore_briar.js): fire takes to them, earth is what they're made of, and an orc's axe (`axe`) is the one
// blade they fear. A landed blow from a briar-hulk (trait `briar`) may root you where you stand (`root`, as
// Entangle: no move next round on the battlescape); it can't hold the same foe two rounds running.
// `regrow` {n, cap} (Ysbail): her briar ward grows back n at every round end, up to cap, unless fire or a dispel
// found her this round.
const BRIAR_RULES = { fire: 1.5, earth: 0.5, axe: 1.5, root: 0.6 };
const isBriar = w => (seatCfg(w) || {}).kin === 'briar';

function briarTakes(who, tgt, o) {
  const say = (t, c) => !simMode && addFloat(seatX(tgt), bH * 0.36, t, c, 12);
  if (strikeKind(o) === 'physical') {
    if (!o.melee || !(seatCfg(who) || {}).axe) return 1;
    say('🪓 The axe bites', '#ffd75a');
    return BRIAR_RULES.axe;
  }
  if (o.elem === 'fire') {
    gs[tgt].thornsCut = gs.round;
    say('🔥 The briar catches', '#ffb060');
    return BRIAR_RULES.fire;
  }
  if (o.elem === 'earth') {
    say('🌿 It drinks that in', '#a8c890');
    return BRIAR_RULES.earth;
  }
  return 1;
}

function briarRootHit(who, hit) {
  const st = hit && gs[hit];
  if (!st || traitOf(who) !== 'briar' || st.out || st.hp <= 0 || isBriar(hit)) return;
  if (st.rootedBy && gs.round - st.rootedBy < 2) return;
  if (_rng() > BRIAR_RULES.root) return;
  const landed = addEffect(
    hit,
    { id: 'briarroot', type: 'snare', kind: 'curse', root: true, rounds: 2, name: 'Rooted', icon: '🌿' },
    who
  );
  if (landed) st.rootedBy = gs.round;
}

function briarRegrow(who) {
  const st = gs[who],
    g = (seatCfg(who) || {}).regrow;
  if (!g || st.out || st.hp <= 0) return;
  if (st.thornsCut === gs.round) {
    if (!simMode) addFloat(seatX(who), bH * 0.3, '🌿 Her thorns lie where they fell', '#c8b8a8', 12);
    return;
  }
  if (hasWard(st) && st.shieldType === 'earth') {
    if (st.shieldHp >= g.cap) return;
    st.shieldHp = Math.min(g.cap, st.shieldHp + g.n);
  } else if (!hasWard(st)) raiseWard(who, 'earth', g.n, 0, true);
  else return;
  if (!simMode) addFloat(seatX(who), bH * 0.3, '🌿 The briar grows back', '#a8c890', 13);
}

// ── CALMING A KING BADGER (Explore, Anvilmoot's pens: js/explore_badgers.js; docs/badger-design.md) ──
// You don't fight a wild badger: its HP bar is its fury, and the fight is won when that's gone. Any spell
// of its secret favourite element (`exploreFight.calm.fav`), whatever the category (a ward on yourself
// counts), soothes it by ring; any other element a little (it watches the magic); the favourite's opposite
// riles it (fury back up, and it goes for you for a few rounds). Striking, Attacking or Grappling it never
// hurts it, only riles it. Its blows are blows: a Guard turns them and a skin (Steelhide) soaks them. Left
// alone, a round with nothing to soothe it works its fury up a little (`simmer`).
const BADGER_CALM = {
  soothe: [10, 15, 22], // its favourite, by ring
  other: 3, // any other element
  meditate: 2, // a quiet hum
  rile: 8, // its favourite's opposite
  hitRile: 6, // a strike, Attack or Grapple at it
  rileRounds: 2, // rounds it goes for you once riled
  simmer: 2, // a round with nothing to soothe it
  attack: 0.15, // the chance it goes for you, calm…
  furyAttack: 0.5, // …plus this much at full fury
  riledAttack: 0.9
};

const calmFight = () => !!(exploreFight && exploreFight.calm);
const isCalmFoe = w => !!(calmFight() && gs[w] && seatCfg(w).trait === 'badger');
const calmFoe = () => PLAYERS.find(w => isCalmFoe(w) && !gs[w].out && gs[w].hp > 0);

const BADGER_ICON = {
  fire: '🔥',
  air: '🌪',
  lightning: '⚡',
  arcane: '✨',
  water: '💧',
  earth: '🪨',
  ice: '❄',
  dark: '🌑'
};

function actionElem(who, action) {
  if (action.act || action.skin || isSeal(action) || action.cat === 'meditate' || action.cat === 'pass')
    return null;
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return (sp && sp.el && sp.el.elem) || null;
  }
  return action.elem || null;
}

function badgerSoothe(b, n, text) {
  const st = gs[b],
    x = seatX(b);
  st.calmRound = gs.round;
  if (n <= 0) return;
  st.hp = Math.max(0, st.hp - n);
  addFloat(x, bH * 0.3, text + ' (fury −' + n + ')', '#9be8a8', 13);
  if (!simMode) {
    vfxDrift(x, wizMidY(b), ['#cfeec0', '#fff2b0', '#9be8a8'], 10 + n, {
      w: 0.12,
      lift: -0.5,
      sz: 2.4,
      dec: 0.012
    });
    if (st.hp <= 0)
      vfxRing(x, wizFeetY(), ['#9be8a8', '#fff2b0', '#cfeec0'], 30, {
        r: 0.12,
        ry: 0.03,
        spd: 0.35,
        lift: -0.5,
        out: false,
        noGrav: true,
        dec: 0.008
      });
  }
  if (st.hp <= 0) {
    st.calmed = true;
    st.riled = 0;
  }
}

function badgerRile(b, n, text) {
  const st = gs[b],
    x = seatX(b);
  st.hp = Math.min(st.maxHp, st.hp + n);
  st.riled = BADGER_CALM.rileRounds;
  st.calmRound = gs.round; // riled is no simmer
  addFloat(x, bH * 0.3, '💢 ' + text + ' (fury +' + n + ')', '#ff8866', 13);
  if (!simMode) {
    spawnParts(x, wizMidY(b), '#ff6644', 14);
    anim(b, 'cast', 500);
  }
}

// called from executeElemental for every pick of yours (team A) once it's cast; true when it's dealt with
function badgerHears(who, action, cb) {
  const b = calmFoe();
  if (!b) return false;
  const C = BADGER_CALM,
    fav = exploreFight.calm.fav;
  if (
    action.target === b &&
    (action.cat === 'damage' || action.act === 'attack' || action.act === 'grapple')
  ) {
    badgerRile(b, C.hitRile, 'You hit it, and it only gets angrier');
    combatTimeout(cb, 900);
    return true;
  }
  const el = actionElem(who, action);
  if (!el) return false;
  const seen = exploreFight.calm.seen || (exploreFight.calm.seen = {}); // what you learn of its favourite
  seen[el] = el === fav ? 'calm' : el === opposedElem(fav) ? 'riled' : 'nothing';
  if (el === fav)
    badgerSoothe(
      b,
      C.soothe[(action.tier || 2) - 1] || C.soothe[1],
      (BADGER_ICON[el] || '✦') + ' It loves that'
    );
  else if (el === opposedElem(fav)) badgerRile(b, C.rile, (BADGER_ICON[el] || '') + ' It bristles at that');
  else badgerSoothe(b, C.other, (BADGER_ICON[el] || '') + ' It watches the magic');
  return false;
}

// the badger's pick: it goes for you while riled, else as its fury runs high, else circles and growls (Guard)
function badgerPick(who, tgt, act) {
  const st = gs[who],
    C = BADGER_CALM;
  if (st.calmRound == null) st.calmRound = gs.round;
  if (gs.round > 1 && st.calmRound < gs.round - 1 && !st.riled) {
    st.hp = Math.min(st.maxHp, st.hp + C.simmer);
    if (!simMode)
      addFloat(seatX(who), bH * 0.3, '💢 Working itself up (fury +' + C.simmer + ')', '#ffaa88', 11);
  }
  const riled = st.riled > 0;
  if (riled) st.riled--;
  const p = riled ? C.riledAttack : C.attack + C.furyAttack * (st.hp / st.maxHp);
  return act(_rng() < p ? 'damage' : 'protect');
}

// ── THE SPINE KING (Explore, Anvilmoot's Spine expedition: js/explore_badgers.js; docs/badger-design.md) ──
// A wild King Badger of the Greatspine, a real fight (a boss), not a calming. Its thick hide takes a third
// off every blow; it has a favourite element like any badger (fighters' `fav`, rolled per fight): that one
// it shrugs off (half), its opposite gets under its hide (×1.5). Below half its HP it rears up and bellows
// once (a round spent roaring, behind a Guard), and from then on its blows land harder.
const SPINE_KING = {
  hide: 0.67, // blows at it
  fav: 0.5, // its favourite element
  opposite: 1.5, // its favourite's opposite
  furyAtk: 3, // more on every blow once it has bellowed
  bellowAt: 0.5, // share of its HP when it bellows
  attack: 0.7, // its picks: Attack, Grapple (a bear hug, through a Guard), else Guard
  grapple: 0.18,
  furyAttack: 0.82, // Attack, once bellowed
  wizard: 0.6 // the share of her blows aimed at a wizard
};

function spineTakes(tgt, o) {
  const fav = seatCfg(tgt).fav,
    x = seatX(tgt),
    say = (t, c) => !simMode && addFloat(x, bH * 0.36, t, c, 12);
  if (strikeKind(o) === 'physical') {
    say('🦡 Thick hide', '#c8b8a0');
    return SPINE_KING.hide;
  }
  if (fav && o.elem === fav) {
    say((BADGER_ICON[fav] || '✦') + ' It shrugs that off', '#c8c0b0');
    return SPINE_KING.fav;
  }
  if (fav && o.elem === opposedElem(fav)) {
    say((BADGER_ICON[o.elem] || '✦') + ' That gets under its hide!', '#ffd75a');
    return SPINE_KING.opposite;
  }
  return 1;
}

function spinePick(who, tgt, act) {
  const st = gs[who],
    K = SPINE_KING;
  if (!st.bellowed && st.hp < st.maxHp * K.bellowAt) {
    st.bellowed = true;
    if (!simMode) {
      addFloat(seatX(who), bH * 0.24, '👑 It rears up and BELLOWS', '#ffcc66', 16);
      addFloat(seatX(who), bH * 0.3, 'Its blows land harder now', '#ffaa88', 12);
      spawnParts(seatX(who), wizMidY(who), '#ffb060', 24);
      anim(who, 'cast', 700);
    }
    return act('protect');
  }
  // she goes for the wizard (the magic is what hurts) more often than not, else whoever the usual AI picks
  const wiz = PLAYERS.find(w => seatTeam(w) !== seatTeam(who) && !gs[w].out && gs[w].hp > 0 && !isFighter(w));
  const t = wiz && _rng() < K.wizard ? wiz : tgt,
    r = _rng(),
    a = st.bellowed ? K.furyAttack : K.attack,
    pick = act(r < a ? 'damage' : r < a + K.grapple ? 'dispel' : 'protect');
  pick.target = t;
  return pick;
}
