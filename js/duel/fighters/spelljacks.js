// Spelljacks: part fighter, part mage (docs/spelljacks-design.md).

// ── Spelljacks: part fighter, part mage (docs/spelljacks-design.md) ──
// A fighter with `mav` in fighters.json: the tracks it takes a step in, in order, and how many of those steps it has at
// each level (MAV_STEPS). A track is a craft (a trick of the body, free) or a gift (a small magic, costs mana, can be
// dispelled, silenced or seen through). Gifts make openings and crafts use them: `openingOn` is that rule, so any
// gift works with any craft. Built so far: Ambush, Hunting and the Oath; Shadow, Song and Light.
const SPELLJACK = { mana: 4, cap: 8, income: 2 };
const MAV_STEPS = [2, 3, 4, 6];

const CRAFTS = {
  hunting: {
    icon: '🏹',
    name: 'Quarry',
    atk: 1,
    friends: 1,
    steps: [
      'whoever they last Attacked is their quarry: +1 to their blows at them, and a quarry can’t hide',
      'a blow into an opening pins their quarry where they stand',
      'friends’ blows at their quarry are +1 too'
    ]
  },
  oath: {
    icon: '🛡',
    name: 'The Oath',
    take: 0.75, // what an Interposed blow does
    mend: 4,
    steps: [
      'they cast in mail, which no other spelljack can',
      'Interpose: the first blow each round at a friend beside them lands on them instead, a quarter softer; and they may wear up to half plate',
      'a blow into an opening mends whoever beside them needs it most, for 4; and they may wear plate'
    ]
  },
  ambush: {
    icon: '🗡',
    name: 'From Nowhere',
    mult: 2,
    gap: 3, // … and this much of their armour doesn't count
    bow: 1.5,
    steps: [
      'an Attack into an opening hits twice as hard (half as hard again with a bow) and finds the gaps in their armour; not the same foe two rounds running',
      'that blow lands before anyone else’s',
      'a foe it knocks out puts them back in hiding, for nothing'
    ]
  }
};

const GIFTS = {
  shadow: {
    icon: '🌑',
    name: 'Hide',
    rounds: [2, 3, 3], // this round and the next; a round longer from the second step
    friend: 3, // the step from which a friend can be hidden instead
    steps: [
      'nobody can hit them or stand in their way, this round and the next; their first blow shows them, and it’s an opening',
      'they can wait a round longer',
      'they can hide a friend instead'
    ]
  },
  song: {
    icon: '🎵',
    name: 'Song',
    near: 3, // how far a song carries, in tiles
    courage: 1,
    ease: 1,
    sleep: 0.65,
    steps: [
      'Courage: while it’s sung, friends within 3 tiles (and the singer) hit 1 harder',
      'Lullaby: two times in three, a foe nods off and loses their next pick, which is an opening',
      'Heart’s Ease: a second song, sung along with the first: friends in earshot mend 1 a round'
    ]
  },
  light: {
    icon: '✨',
    name: 'Light',
    mend: [5, 6, 6], // by step
    miss: 0.35,
    steps: [
      'Lay on Hands: mend yourself or a friend beside you: 5 HP, and 6 from the second step',
      'Dazzle: a foe within 4 tiles has an opening till the end of next round, and one blow in three of theirs goes wide',
      'Lay on Hands lifts their worst curse as well'
    ]
  }
};

// The picks gifts give: the track and step each comes with, its cost, and who it's for (`foe`, and how far it carries;
// otherwise the caster, or a friend: canShareProtection). `upkeep` on the effect is 1 mana a round, as for any spell.
const GIFT_PICKS = {
  hide: { track: 'shadow', step: 1, cat: 'protect', cost: 4, icon: '🌑', name: 'Hide', ico: 'gift_shadow' },
  courage: {
    track: 'song',
    step: 1,
    cat: 'protect',
    cost: 3,
    icon: '🎵',
    name: 'Courage',
    ico: 'gift_courage'
  },
  ease: {
    track: 'song',
    step: 3,
    cat: 'protect',
    cost: 3,
    icon: '🎶',
    name: 'Heart’s Ease',
    ico: 'gift_ease'
  },
  lullaby: {
    track: 'song',
    step: 2,
    cat: 'dispel',
    cost: 3,
    foe: 5,
    icon: '💤',
    name: 'Lullaby',
    ico: 'gift_lullaby'
  },
  hands: {
    track: 'light',
    step: 1,
    cat: 'protect',
    cost: 3,
    icon: '🤲',
    name: 'Lay on Hands',
    short: 'Hands',
    ico: 'gift_hands'
  },
  dazzle: {
    track: 'light',
    step: 2,
    cat: 'dispel',
    cost: 3,
    foe: 4,
    icon: '✨',
    name: 'Dazzle',
    ico: 'gift_dazzle'
  }
};

function mavTracks(path, level) {
  const t = {};
  path.slice(0, MAV_STEPS[level || 0]).forEach(id => (t[id] = (t[id] || 0) + 1));
  return t;
}

const isSpelljack = w => !!(gs && gs[w] && seatCfg(w).tracks);
const mavStep = (w, id) => (isSpelljack(w) && seatCfg(w).tracks[id]) || 0;
const hideOf = w => effectsOf(gs[w], 'absorbNext').find(e => e.id === 'hide');
// what a blow into an opening would do to this foe, their armour counted
const nowhereWorth = (who, tgt) =>
  physOf(who).atk * CRAFTS.ambush[traitOf(who) === 'ranged' ? 'bow' : 'mult'] -
  Math.max(0, armourAgainst(tgt, who) - CRAFTS.ambush.gap);
const isHid = w => !!(gs && gs[w] && hideOf(w));

function hideOne(w, by) {
  if (
    PLAYERS.some(
      f => mavStep(f, 'hunting') && standing(f) && seatTeam(f) !== seatTeam(w) && gs[f].quarry === w
    )
  )
    return addFloat(seatX(w), bH * 0.3, '🏹 The hunter’s on their track', '#e8c890', 12);
  addEffect(
    w,
    {
      id: 'hide',
      type: 'absorbNext',
      kind: 'buff',
      keep: true,
      timed: true,
      upkeep: true,
      rounds: GIFTS.shadow.rounds[Math.max(1, mavStep(by, 'shadow')) - 1],
      name: 'Hidden',
      icon: GIFTS.shadow.icon
    },
    by
  );
  if (!simMode) vfxPhaseIn(seatX(w), wizMidY(w), ['#5a4a88', '#8a78c0', '#20183a'], 18);
}

const handsMend = w => GIFTS.light.mend[Math.max(1, mavStep(w, 'light')) - 1];
const songOn = (w, id) => effectsOf(gs[w], 'song').some(e => e.id === id);
// (a Hide's 4 is, with 2 mana a round, a round in the open between one and the next)
const giftsOf = w =>
  Object.keys(GIFT_PICKS).filter(g => mavStep(w, GIFT_PICKS[g].track) >= GIFT_PICKS[g].step);

const canGift = (w, g) =>
  giftsOf(w).includes(g) &&
  !catLocked(w, GIFT_PICKS[g].cat) &&
  gs[w].mana >= GIFT_PICKS[g].cost &&
  !(g === 'hide' && isHid(w)) &&
  !songOn(w, g);

const giftPick = (w, g, more) =>
  Object.assign({ type: 'el', cat: GIFT_PICKS[g].cat, gift: g, target: foesOf(w)[0], ok: true }, more);

function castGift(who, action) {
  const g = action.gift,
    G = GIFT_PICKS[g],
    at = (w, cols) => !simMode && vfxPhaseIn(seatX(w), wizMidY(w), cols, 16);
  if (g === 'hide') return hideOne(protectTarget(who, action), who);
  if (g === 'courage' || g === 'ease') {
    addEffect(who, { id: g, type: 'song', kind: 'buff', upkeep: true, name: G.name, icon: G.icon }, who);
    return at(who, ['#ffd98a', '#fff3d0', '#c8f0e0']);
  }
  if (g === 'hands') {
    const w = protectTarget(who, action);
    elemHeal(w, handsMend(who), '🤲');
    if (mavStep(who, 'light') >= 3) {
      const c = cursesWorstFirst(gs[w])[0];
      if (c) removeEffects(w, [c], '✦ Lifted');
    }
    return at(w, ['#ffe9a0', '#ffffff', '#ffd060']);
  }
  const t = action.target;
  if (isVanished(t) && !(isHid(t) && seesThrough(who, t)))
    return addFloat(seatX(t), bH * 0.3, '👻 Nobody there', '#b8a0e8', 12);
  if (g === 'lullaby') {
    // nobody is sung to sleep twice running
    if (gs.round - (gs[t].lulled || -9) < 3)
      return addFloat(seatX(t), bH * 0.3, '💪 Wide awake', '#cccccc', 12);
    gs[t].lulled = gs.round;
    addEffect(
      t,
      {
        id: 'lullaby',
        type: 'sap',
        kind: 'curse',
        pct: GIFTS.song.sleep,
        rounds: 2,
        name: 'Drowsy',
        icon: G.icon
      },
      who
    );
    return at(t, ['#9fb4ff', '#d8e0ff']);
  }
  addEffect(
    t,
    { id: 'dazzle', type: 'dazzle', kind: 'curse', rounds: 2, name: 'Dazzled', icon: G.icon },
    who
  );
  at(t, ['#fff7c0', '#ffffff', '#ffe070']);
}

// what a song and a hunter's quarry add to an Attack
function mavBonus(who, tgt) {
  const team = PLAYERS.filter(w => isSpelljack(w) && standing(w) && seatTeam(w) === seatTeam(who)),
    H = CRAFTS.hunting;
  let n = 0;
  if (team.some(w => songOn(w, 'courage') && (w === who || seatGap(w, who) <= GIFTS.song.near)))
    n += GIFTS.song.courage;
  if (mavStep(who, 'hunting') && gs[who].quarry === tgt) n += H.atk;
  else if (team.some(w => mavStep(w, 'hunting') >= 3 && gs[w].quarry === tgt)) n += H.friends;
  return n;
}

// Heart's Ease, at the round's end
function easeOf(who) {
  if (gs[who].out || gs[who].hp <= 0) return;
  const s = PLAYERS.find(
    w =>
      standing(w) &&
      seatTeam(w) === seatTeam(who) &&
      songOn(w, 'ease') &&
      (w === who || seatGap(w, who) <= GIFTS.song.near)
  );
  if (s) elemHeal(who, GIFTS.song.ease, '🎶');
}

const interposerOf = w =>
  PLAYERS.find(
    f =>
      f !== w &&
      mavStep(f, 'oath') >= 2 &&
      standing(f) &&
      seatTeam(f) === seatTeam(w) &&
      seatGap(f, w) <= 1 &&
      gs[f].interposed !== gs.round &&
      gs[f].hp > gs[f].maxHp * 0.25
  ) || null;

// they've struck out of hiding this round, at somebody who never saw them
const strikesUnseen = (who, tgt) => gs[who].fromHide === gs.round && !seesThrough(tgt, who);

// has this foe an opening for them? They can't see it coming, or they're off balance or held where they stand
function openingOn(who, tgt) {
  const ts = gs[tgt];
  if (!ts || ts.out || gs.round - ((gs[who].openedAt || {})[tgt] || -9) < 2) return false;
  return (
    (isHid(who) && !seesThrough(tgt, who)) ||
    strikesUnseen(who, tgt) ||
    effectsOf(ts, 'offbalance').length > 0 ||
    effectsOf(ts, 'dazzle').length > 0 ||
    ts.noddedRound === gs.round ||
    ts.effects.some(e => e.root)
  );
}

// Their blow takes the opening, if there is one: every craft's use of it follows from openedAt. What the blow is
// multiplied by (1 but for From Nowhere).
function takeOpening(who, tgt, ranged) {
  if (!isSpelljack(who) || !openingOn(who, tgt)) return 1;
  (gs[who].openedAt || (gs[who].openedAt = {}))[tgt] = gs.round;
  if (!mavStep(who, 'ambush')) return 1;
  gs[who].gapRound = gs.round;
  if (!simMode) addFloat(seatX(tgt), bH * 0.42, CRAFTS.ambush.icon + ' From nowhere!', '#c8b0ff', 14);
  return ranged ? CRAFTS.ambush.bow : CRAFTS.ambush.mult;
}

// … and what else a spelljack's blow does once it's landed
function blowLanded(who, hit) {
  if (!isSpelljack(who)) return;
  const down = gs[hit].hp <= 0 || gs[hit].out,
    opened = (gs[who].openedAt || {})[hit] === gs.round && standing(who);
  if (opened && down && mavStep(who, 'ambush') >= 3) hideOne(who, who);
  if (opened && mavStep(who, 'oath') >= 3) {
    const need = w => gs[w].hp / gs[w].maxHp;
    const m = PLAYERS.filter(
      w => standing(w) && seatTeam(w) === seatTeam(who) && need(w) < 1 && (w === who || seatGap(w, who) <= 1)
    ).sort((a, b) => need(a) - need(b))[0];
    if (m) elemHeal(m, CRAFTS.oath.mend, '✨');
  }
  if (mavStep(who, 'hunting') && !down) {
    if (opened && gs[who].quarry === hit && mavStep(who, 'hunting') >= 2) pinDown(who, hit);
    if (gs[who].quarry !== hit && !simMode) addFloat(seatX(hit), bH * 0.36, '🏹 Quarry', '#e8c890', 12);
    gs[who].quarry = hit;
  }
}
