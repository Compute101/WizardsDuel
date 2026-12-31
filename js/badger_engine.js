// ═══════════════════════════════════════════════════════════════════════
// KING BADGERS: rearing at Anvilmoot's pens (design: docs/badger-design.md).
// Pure rules, no drawing: runs in the browser (window.BadgerEngine) and in Node (tools/badger_sim.js).
// Every number is at the top. Times are passed in (`now`, real milliseconds; game minutes from the
// Explore clock), so tests can wind them on.
//
// - Nine coats from two genes, like the user's old game: colour (white / grey / gold; a grey coat is
//   named for its pattern: Silversoot, Bluesmoke, Greytinder) and pattern (soot / smoke / tinder).
// - Each badger has a secret favourite element: its breed's (FAV_BY_COAT) most of the time (NATURE),
//   else its own. Cast it by the stall and the badgers there settle; cast its opposite and they're set off.
// - Pair a boar and a sow in one stall; after BREED_GAME_H hours of game time a litter is born.
// - Cubs grow up over GROW_DAYS real days. Each real day they need feeding (a bucket of giant worms),
//   watering, mucking out, their mother in the stall, and time with you (SIT_S seconds near them, more
//   after a missed day). A day's care builds trust; neglect costs it, makes them sick, and at worst
//   sends a cub wild.
// - Trust is what a badger is worth: a badger that doesn't trust you won't be led (LEAD_TRUST).
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';

  const COLOURS = ['white', 'grey', 'gold'];
  const PATTERNS = ['soot', 'smoke', 'tinder'];
  const GREY_NAME = { soot: 'Silver', smoke: 'Blue', tinder: 'Grey' }; // the grey colour gene, named by pattern
  // what each line is for at the hold (the user's sketch: the strong Soots work, the swift Smokes ride to
  // battle, the clever Tinders carry a noble)
  const USE = { soot: 'a work badger', smoke: 'a war badger', tinder: "a noble's mount" };
  // each breed's usual favourite element (most of its badgers share it; NATURE)
  const FAV_BY_COAT = {
    white_soot: 'earth',
    white_smoke: 'air',
    white_tinder: 'ice',
    grey_soot: 'lightning',
    grey_smoke: 'water',
    grey_tinder: 'dark',
    gold_soot: 'fire',
    gold_smoke: 'air',
    gold_tinder: 'arcane'
  };
  const ELEMENTS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // wheel order
  const opposite = e => ELEMENTS[(ELEMENTS.indexOf(e) + 4) % 8];
  const NATURE = 0.75; // chance a badger has its breed's favourite

  const STALLS = 4; // the cub stalls on the map, west to east
  const STALL_ROOM = 4; // badgers a stall holds (a cub counts as one)
  const BREED_GAME_H = 20; // game hours a boar and sow share a stall before a litter
  const LITTER = [1, 2]; // cubs a litter (min, max)
  const GROW_DAYS = 7; // real days from birth to grown
  const SIT_S = 120; // seconds a day near a cub
  const SIT_DEBT_S = 120; // more for each day missed (patience: the next day's care takes longer)
  const SIT_MAX_S = 420; // a day's time with a cub never asks more than this (10 minutes a day in all)
  const ADULT_SIT_S = 45; // seconds near a grown badger for a point of trust
  const ADULT_SIT_MAX = 6; // trust a day from time with a grown badger
  const BUCKET = 4; // feeds or waterings in one bucket
  const TRUST = {
    cubStart: 20, // a new cub knows its mother, not you
    adultStart: 33, // the hold's grown badgers: you're a stranger (its favourite and a few minutes beside it, and it'll be led)
    perfect: 10, // a day of full care
    none: -8, // a day of none (scaled between)
    sick: -4, // each day sick
    fav: 6, // its favourite cast by the stall (once a day)
    riled: -6 // its favourite's opposite cast by the stall
  };
  const LEAD_TRUST = 45; // trust to be led to another stall
  const SICK_BELOW = 0.5; // a day scored under this may make a cub sick
  const SICK_CHANCE = 0.45;
  const NEGLECT_BELOW = 0.4; // a day scored under this is a neglected day
  const WILD_AFTER = 3; // neglected days running before a cub goes wild
  const GRADES = [
    [80, 'steady', 'Steady'],
    [50, 'willing', 'Willing'],
    [0, 'wary', 'Wary']
  ];
  // calming a wild cub on the battlescape: the trust it comes back with, and Anvilmoot's good name for it
  const CALM = { trust: 30, standing: 2 };
  const STANDING = { steady: 3, willing: 1, wary: -1 }; // Anvilmoot's good name for a reared badger
  const PAY = { steady: 40, willing: 20, wary: 5 }; // shillings from the Badgermaster (js/money.js)
  // ── what Anvilmoot's good name opens (docs/badger-design.md, "As built (step 3)") ──
  // A standing, like Gilden's houses: each tier opens something, and stays open while you hold it.
  const NAME_TIERS = [
    [-Infinity, 'frowned', 'Frowned on', 'The grooms shake their heads at you.'],
    [0, 'stranger', 'A stranger', ''],
    [3, 'known', 'Known at the pens', 'The grooms muck out your stalls every day.'],
    [
      6,
      'welcome',
      'Welcome in the hold',
      'The Great Gate opens to you: the Thane receives you in his hall, with a gift.'
    ],
    [10, 'friend', 'Badger-friend', 'Rubi lends you a war badger to walk beside you.'],
    [15, 'hold', 'Friend of the Hold', 'The Thane asks you to ride on the Spine expedition.']
  ];
  const GIFT = { gold: 30, potions: 2 }; // the Thane's welcome, once (gold: shillings)
  const LEND_WAIT = 2; // real days before Rubi lends another war badger after one falls
  const SPINE = { gold: 80, standing: 5, age: 8 }; // the Spine expedition: the Thane's purse (shillings), good name, and 8+ only

  // names for badgers (animal names, none shared with people or the hero creator's lists)
  const NAMES = {
    boar: [
      'Grumbold',
      'Thornsnout',
      'Brackenhide',
      'Old Gristle',
      'Stumpy',
      'Mossback',
      'Burdock',
      'Flintclaw'
    ],
    sow: ['Heatherbelly', 'Larkspur', 'Quillwort', 'Tansy', 'Bramblewife', 'Sorrel', 'Nettlecoat', 'Dimsy'],
    cub: ['Pip', 'Tuft', 'Bodkin', 'Scrap', 'Dumpling', 'Whisk', 'Button', 'Tumble', 'Smudge', 'Nub']
  };

  // ── random (seeded per save, so a save's herd is fixed) ──
  function rng(S) {
    S.seed = (S.seed * 1664525 + 1013904223) >>> 0;
    return S.seed / 4294967296;
  }
  const pick = (S, a) => a[Math.floor(rng(S) * a.length)];

  // ── real days (local dates: a day is the player's own day) ──
  function dayKey(ms) {
    const d = new Date(ms);
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  function keyToMs(k) {
    return new Date(Math.floor(k / 10000), (Math.floor(k / 100) % 100) - 1, k % 100, 12).getTime();
  }
  const nextKey = k => dayKey(keyToMs(k) + 86400000);
  function daysBetween(a, b) {
    return Math.round((keyToMs(b) - keyToMs(a)) / 86400000);
  }

  // ── coats ──
  function coatName(colour, pattern) {
    if (colour === 'grey') return GREY_NAME[pattern] + pattern;
    return colour.charAt(0).toUpperCase() + colour.slice(1) + pattern;
  }
  const coatOf = b => coatName(b.colour, b.pattern);
  const breedFav = (colour, pattern) => FAV_BY_COAT[colour + '_' + pattern];
  function rollFav(S, colour, pattern) {
    const f = breedFav(colour, pattern);
    if (rng(S) < NATURE) return f;
    const others = ELEMENTS.filter(e => e !== f);
    return pick(S, others);
  }
  function freshName(S, kind) {
    const used = new Set(S.badgers.map(b => b.name));
    const free = NAMES[kind].filter(n => !used.has(n));
    return free.length ? pick(S, free) : pick(S, NAMES[kind]) + ' the Second';
  }

  // ── the herd ──
  function newBadger(S, o) {
    const b = Object.assign(
      {
        id: 'b' + S.next++,
        sex: 'sow',
        colour: 'grey',
        pattern: 'soot',
        cub: false,
        stall: 0,
        trust: TRUST.adultStart,
        seen: {}, // element → 'calm' / 'riled' / 'nothing': what you've learnt of its favourite
        log: {}, // a cub's care today: {fed, watered, mucked, sit}
        sick: false,
        neglect: 0,
        debt: 0, // extra seconds of your time it wants after a missed day
        sitAcc: 0, // a grown badger's seconds near you toward the next point of trust
        sitDay: 0,
        sitToday: 0,
        favDay: 0,
        riledDay: 0
      },
      o
    );
    if (!b.fav) b.fav = rollFav(S, b.colour, b.pattern);
    if (!b.name) b.name = freshName(S, b.cub ? 'cub' : b.sex);
    S.badgers.push(b);
    return b;
  }

  // a new save: the four badgers the Badgermaster puts in your charge, two boars and two sows, in the four
  // stalls (sow, boar, sow, boar), with coats rolled from the save's seed
  function create(seed, now) {
    const S = {
      v: 1,
      seed: seed >>> 0 || 1,
      next: 1,
      badgers: [],
      day: dayKey(now),
      gm: 0, // game minutes seen (the Explore clock, summed)
      pairs: {}, // stall → game minute a boar and sow began sharing it
      carry: { worms: 0, water: 0 },
      reared: [], // grown cubs handed to the hold: {name, coat, grade}
      standing: 0, // Anvilmoot's good name from badgers (docs/badger-design.md)
      wildCaught: 0,
      news: []
    };
    const sexes = ['sow', 'boar', 'sow', 'boar'];
    sexes.forEach((sex, i) => {
      newBadger(S, { sex, colour: pick(S, COLOURS), pattern: pick(S, PATTERNS), stall: i });
    });
    return S;
  }

  const inStall = (S, i) => S.badgers.filter(b => b.stall === i && !b.gone && !b.wild);
  const wildOnes = S => S.badgers.filter(b => b.wild && !b.gone);
  const byId = (S, id) => S.badgers.find(b => b.id === id);
  const cubsOf = (S, b) => S.badgers.filter(c => c.cub && c.mother === b.id && !c.gone);
  const mine = S => S.badgers.filter(b => !b.gone);

  // ── the clock: game time (for breeding) and real days (for the cubs) ──
  // Call with the game minutes passed since the last call and the real time now. Returns news lines.
  function step(S, gameMin, now) {
    const news = [];
    breedCheck(S, news); // pairs made since the last call start counting now, before the time passed
    if (gameMin > 0) S.gm += gameMin;
    breedCheck(S, news);
    const today = dayKey(now);
    let guard = 0;
    while (S.day < today && guard++ < 60) {
      judgeDay(S, S.day, news);
      S.day = nextKey(S.day);
    }
    if (S.day > today) S.day = today; // the device's clock went back: start again from today
    S.news.push(...news);
    return news;
  }

  // a boar and a sow sharing a stall for BREED_GAME_H hours make a litter (one litter at a time a sow)
  function breedCheck(S, news) {
    for (let i = 0; i < STALLS; i++) {
      const here = inStall(S, i).filter(b => !b.cub);
      const sow = here.find(b => b.sex === 'sow' && !cubsOf(S, b).length && !b.expecting);
      const boar = here.find(b => b.sex === 'boar');
      if (!sow || !boar) {
        delete S.pairs[i];
        continue;
      }
      if (S.pairs[i] == null) S.pairs[i] = { at: S.gm, sow: sow.id, boar: boar.id };
      else if (S.gm - S.pairs[i].at >= BREED_GAME_H * 60) {
        const n = LITTER[0] + Math.floor(rng(S) * (LITTER[1] - LITTER[0] + 1));
        for (let k = 0; k < n; k++) litterCub(S, sow, boar, i);
        delete S.pairs[i];
        news.push(
          sow.name +
            ' has had ' +
            (n === 1 ? 'a cub' : n + ' cubs') +
            ' by ' +
            boar.name +
            '! ' +
            (n === 1 ? 'It needs' : 'They need') +
            ' you every day for a week.'
        );
      }
    }
  }
  // a cub takes one gene from each parent: its colour from one, its pattern from the other (either way round)
  function litterCub(S, sow, boar, stall) {
    const a = rng(S) < 0.5 ? sow : boar,
      b = a === sow ? boar : sow;
    return newBadger(S, {
      sex: rng(S) < 0.5 ? 'sow' : 'boar',
      colour: a.colour,
      pattern: b.pattern,
      cub: true,
      mother: sow.id,
      father: boar.id,
      stall,
      born: S.day,
      grown: 0, // days of growing done
      trust: TRUST.cubStart,
      name: freshName(S, 'cub')
    });
  }

  // how well a cub was cared for on a day, 0..1: fed, watered, mucked out, with its mother, and your time
  function dayScore(S, c, log) {
    const mum = byId(S, c.mother);
    const want = sitWant(c);
    const sit = Math.min(1, (log.sit || 0) / want);
    // a Spine-born cub has no mother here: your time stands in for hers
    const withMum = c.spine ? sit : mum && !mum.gone && mum.stall === c.stall ? 1 : 0;
    return ((log.fed ? 1 : 0) + (log.watered ? 1 : 0) + (log.mucked ? 1 : 0) + withMum + sit) / 5;
  }
  const sitWant = c => Math.min(SIT_MAX_S, SIT_S + c.debt);

  function judgeDay(S, key, news) {
    for (const c of S.badgers.filter(b => b.cub && !b.gone)) {
      if (c.born > key) continue;
      if (c.wild) {
        netWild(S, c, news);
        c.log = { day: nextKey(key) };
        continue;
      }
      const log = c.log.day === key ? c.log : { day: key };
      if (tierAt(S) >= TIER.known) log.mucked = true; // Known at the pens: the grooms muck out your stalls
      const sc = dayScore(S, c, log);
      let dt = Math.round(TRUST.none + (TRUST.perfect - TRUST.none) * sc);
      if (c.sick) dt += TRUST.sick;
      c.trust = clamp(c.trust + dt, 0, 100);
      // patience: a day with little of your time leaves it wanting more tomorrow; a good day pays it off
      const sitFrac = Math.min(1, (log.sit || 0) / sitWant(c));
      c.debt =
        sitFrac >= 1 ? 0 : Math.min(SIT_MAX_S - SIT_S, c.debt + Math.round(SIT_DEBT_S * (1 - sitFrac)));
      if (sc < SICK_BELOW && !c.sick && rng(S) < SICK_CHANCE) {
        c.sick = true;
        news.push(c.name + ' is off its worms and shivering. A potion would see it right.');
      }
      c.neglect = sc < NEGLECT_BELOW ? c.neglect + 1 : 0;
      if (!c.sick) c.grown++; // a sick cub doesn't grow
      c.log = { day: nextKey(key) };
      if (c.neglect >= WILD_AFTER) goWild(S, c, news);
      else if (c.grown >= GROW_DAYS) growUp(S, c, news);
    }
  }
  // a badly neglected cub breaks out into the paddock. Calm it on the battlescape (calmWild, from Explore's
  // fight) before the day is out; still loose when the day is judged, the hold's grooms net it, and it comes
  // back trusting nobody.
  function goWild(S, c, news) {
    c.neglect = 0;
    c.wild = true;
    news.push(
      c.name +
        ' broke the stall door in the night and is loose in the paddock, hackles up. Calm it before the day is out, or the grooms will net it.'
    );
  }
  function netWild(S, c, news) {
    c.wild = false;
    c.trust = 0;
    c.debt = SIT_MAX_S - SIT_S;
    S.wildCaught++;
    S.standing -= 1;
    news.push(
      'The grooms got a net over ' +
        c.name +
        ' in the paddock. It trusts nobody now. "Next time," says the Badgermaster, "you calm it yourself."'
    );
  }
  // you calmed it (a won calming fight): back to its stall, trusting you a little, and the hold takes note
  function calmWild(S, c) {
    if (!c || !c.wild) return '';
    c.wild = false;
    c.neglect = 0;
    c.trust = clamp(Math.max(c.trust, CALM.trust), 0, 100);
    c.debt = Math.floor(c.debt / 2);
    S.standing += CALM.standing;
    S.calmed = (S.calmed || 0) + 1;
    return c.name + ' lets you lead it back to its stall, quiet as a lamb. Word gets round the pens.';
  }
  function growUp(S, c, news) {
    const g = gradeOf(c);
    c.gone = true;
    // (its coat's genes and favourite go with it, for keeping it yourself: js/explore_fighters.js)
    S.reared.push({
      name: c.name,
      coat: coatOf(c),
      sex: c.sex,
      grade: g[1],
      use: USE[c.pattern],
      colour: c.colour,
      pattern: c.pattern,
      fav: c.fav,
      spine: !!c.spine
    });
    S.standing += STANDING[g[1]];
    S.owed = (S.owed || 0) + PAY[g[1]];
    news.push(
      c.name +
        ' is grown: a ' +
        coatOf(c) +
        ' ' +
        c.sex +
        ', ' +
        g[2].toLowerCase() +
        ', ' +
        USE[c.pattern] +
        ' in the making. The Badgermaster has taken it into the stable.'
    );
  }
  const gradeOf = b => GRADES.find(g => b.trust >= g[0]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ── care (each returns a line to show) ──
  // ── Anvilmoot's good name ──
  const TIER = Object.fromEntries(NAME_TIERS.map((t, i) => [t[1], i]));
  function tierAt(S) {
    let i = 0;
    NAME_TIERS.forEach((t, k) => {
      if ((S.standing || 0) >= t[0]) i = k;
    });
    return i;
  }
  const tierName = S => NAME_TIERS[tierAt(S)][2];
  // the next tier up and what it opens, or null at the top
  function nextTier(S) {
    const t = NAME_TIERS[tierAt(S) + 1];
    return t ? { at: t[0], name: t[2], opens: t[3], need: t[0] - (S.standing || 0) } : null;
  }
  // the Thane's welcome gift: once, when you're first Welcome
  function thaneGift(S) {
    if (tierAt(S) < TIER.welcome || S.gift) return null;
    S.gift = true;
    return Object.assign({}, GIFT);
  }
  // Rubi's war badger: one at a time, another LEND_WAIT days after one falls
  function lendWhy(S, now) {
    if (tierAt(S) < TIER.friend) return 'Rubi lends her badgers to a Badger-friend.';
    if (S.lentFell && daysBetween(S.lentFell, dayKey(now)) < LEND_WAIT)
      return 'Rubi is still grieving the last one. Come back in a day or two.';
    return null;
  }
  function lend(S, now) {
    const why = lendWhy(S, now);
    if (why) return { why };
    S.lent = (S.lent || 0) + 1;
    S.lentFell = null;
    return {
      name: pick(S, ['Ashbrush', 'Cinderflank', 'Old Smoky', 'Greymantle', 'Duskpaw', 'Hearthguard'])
    };
  }
  const lentFell = (S, now) => (S.lentFell = dayKey(now));
  // the Spine expedition: Friend of the Hold, 8+. Won, a Spine-born cub comes home to your charge (no mother
  // here: your time stands in for hers), with the Thane's purse and more good name.
  function spineWhy(S, age) {
    if (age != null && age < SPINE.age) return 'The Greatspine is no place for little ones.';
    if (tierAt(S) < TIER.hold) return 'The Thane asks only a Friend of the Hold.';
    return null;
  }
  function spineWon(S) {
    const st = S.badgers.filter(b => !b.gone && !b.wild),
      stall = [0, 1, 2, 3].sort(
        (a, b) => st.filter(x => x.stall === a).length - st.filter(x => x.stall === b).length
      )[0];
    const c = newBadger(S, {
      sex: rng(S) < 0.5 ? 'sow' : 'boar',
      colour: pick(S, COLOURS),
      pattern: pick(S, PATTERNS),
      cub: true,
      spine: true,
      stall,
      born: S.day,
      grown: 0,
      trust: TRUST.cubStart
    });
    S.spine = (S.spine || 0) + 1;
    S.standing += SPINE.standing;
    S.owed = (S.owed || 0) + SPINE.gold;
    return c;
  }

  function todayLog(S, c) {
    if (c.log.day !== S.day) c.log = { day: S.day };
    return c.log;
  }
  function fill(S, what) {
    S.carry[what] = BUCKET;
    return what === 'worms'
      ? 'You fill a bucket with giant worms. They object.'
      : 'You fill a bucket at the trough.';
  }
  function feed(S, c) {
    if (!c.cub) return c.name + ' is fed by the grooms. The cubs are yours.';
    const L = todayLog(S, c);
    if (L.fed) return c.name + ' has had its worms today.';
    if (!S.carry.worms) return 'You need a bucket of worms from the worm farm.';
    S.carry.worms--;
    L.fed = true;
    return c.name + ' wolfs the worms and looks round for more.';
  }
  function water(S, c) {
    if (!c.cub) return c.name + ' has its trough. The cubs are yours.';
    const L = todayLog(S, c);
    if (L.watered) return c.name + "'s water is fresh today.";
    if (!S.carry.water) return 'You need a bucket of water from the trough.';
    S.carry.water--;
    L.watered = true;
    return c.name + ' laps it up and gets most of it on its nose.';
  }
  function muck(S, c) {
    const cubs = inStall(S, c.stall).filter(b => b.cub);
    if (!cubs.length) return "The grooms keep the grown badgers' stalls.";
    if (cubs.every(b => todayLog(S, b).mucked)) return 'The stall is clean today.';
    cubs.forEach(b => (todayLog(S, b).mucked = true));
    return 'You muck out the stall and lay fresh straw. Every cub in it rolls in the straw at once.';
  }
  function dose(S, c) {
    if (!c.sick) return c.name + " isn't sick.";
    c.sick = false;
    return c.name + ' takes the potion with a face, sneezes twice and goes looking for worms.';
  }
  // time near a badger (seconds), from the map
  function sit(S, b, sec) {
    if (b.cub) {
      todayLog(S, b).sit = (todayLog(S, b).sit || 0) + sec;
      return;
    }
    if (b.sitDay !== S.day) {
      b.sitDay = S.day;
      b.sitToday = 0;
    }
    if (b.sitToday >= ADULT_SIT_MAX) return;
    b.sitAcc += sec;
    while (b.sitAcc >= ADULT_SIT_S && b.sitToday < ADULT_SIT_MAX) {
      b.sitAcc -= ADULT_SIT_S;
      b.sitToday++;
      b.trust = clamp(b.trust + 1, 0, 100);
    }
  }
  // a spell cast by a stall: every badger in it sees it. Returns {lines, riled: [badgers set off]}
  function cast(S, stall, elem) {
    const lines = [],
      riled = [];
    for (const b of inStall(S, stall)) {
      if (b.fav === elem) {
        b.seen[elem] = 'calm';
        if (b.favDay !== S.day) {
          b.favDay = S.day;
          b.trust = clamp(b.trust + TRUST.fav, 0, 100);
          if (b.cub) b.debt = Math.floor(b.debt / 2); // its favourite makes up for lost time
        }
        lines.push(b.name + ' settles at once, eyes half shut, rumbling like a cat by a hearth.');
      } else if (opposite(b.fav) === elem) {
        b.seen[elem] = 'riled';
        if (b.riledDay !== S.day) {
          b.riledDay = S.day;
          b.trust = clamp(b.trust + TRUST.riled, 0, 100);
        }
        riled.push(b);
        lines.push(b.name + ' bristles, hackles up, and charges the stall door. You step back smartly.');
      } else {
        if (!b.seen[elem]) b.seen[elem] = 'nothing';
        lines.push(b.name + ' watches the spell with mild interest, then goes back to what it was doing.');
      }
    }
    return { lines, riled };
  }
  // what you've worked out about a badger's favourite: 'fire' if found, else the elements ruled out
  function favKnown(b) {
    const calm = Object.keys(b.seen).find(e => b.seen[e] === 'calm');
    if (calm) return { fav: calm };
    const riled = Object.keys(b.seen).find(e => b.seen[e] === 'riled');
    if (riled) return { fav: opposite(riled), byOpposite: true };
    return { out: Object.keys(b.seen).filter(e => b.seen[e] === 'nothing') };
  }
  // lead a badger to another stall (a cub follows its mother; a cub alone can be carried)
  function leadWhy(S, b, to) {
    if (to === b.stall) return 'It is already there.';
    if (to < 0 || to >= STALLS) return 'There is no such stall.';
    if (!b.cub && b.trust < LEAD_TRUST)
      return b.name + " plants its feet and won't budge. It doesn't trust you enough to be led.";
    const moving = 1 + (b.cub ? 0 : cubsOf(S, b).filter(c => c.stall === b.stall).length);
    if (inStall(S, to).length + moving > STALL_ROOM) return 'That stall is full.';
    return '';
  }
  function lead(S, b, to) {
    const why = leadWhy(S, b, to);
    if (why) return why;
    const cubs = b.cub ? [] : cubsOf(S, b).filter(c => c.stall === b.stall);
    b.stall = to;
    cubs.forEach(c => (c.stall = to));
    return (
      (b.cub ? 'You carry ' + b.name : 'You lead ' + b.name) +
      ' to stall ' +
      (to + 1) +
      (cubs.length ? ', ' + (cubs.length === 1 ? 'the cub' : 'the cubs') + ' tumbling after.' : '.')
    );
  }
  // the wage the Badgermaster owes for reared badgers
  function payOut(S) {
    const g = S.owed || 0;
    S.owed = 0;
    return g;
  }
  // a cub's care so far today, for its card
  function careToday(S, c) {
    const L = c.log.day === S.day ? c.log : {};
    const mum = byId(S, c.mother);
    return {
      fed: !!L.fed,
      watered: !!L.watered,
      mucked: !!L.mucked || tierAt(S) >= TIER.known, // Known at the pens: the grooms see to it
      withMum: c.spine ? (L.sit || 0) >= sitWant(c) : !!(mum && !mum.gone && mum.stall === c.stall),
      sit: Math.min(L.sit || 0, sitWant(c)),
      sitWant: sitWant(c)
    };
  }
  const trustWord = t =>
    t >= 80
      ? 'trusts you'
      : t >= 60
        ? 'likes you'
        : t >= LEAD_TRUST
          ? 'will follow you'
          : t >= 25
            ? 'is wary of you'
            : "doesn't trust you yet";

  const api = {
    COLOURS,
    PATTERNS,
    ELEMENTS,
    FAV_BY_COAT,
    PAY,
    USE,
    STALLS,
    STALL_ROOM,
    BREED_GAME_H,
    GROW_DAYS,
    SIT_S,
    BUCKET,
    TRUST,
    LEAD_TRUST,
    WILD_AFTER,
    GRADES,
    opposite,
    dayKey,
    nextKey,
    daysBetween,
    coatName,
    coatOf,
    breedFav,
    create,
    newBadger,
    inStall,
    byId,
    cubsOf,
    mine,
    step,
    dayScore,
    feed,
    water,
    muck,
    dose,
    fill,
    sit,
    cast,
    calmWild,
    wildOnes,
    CALM,
    NAME_TIERS,
    TIER,
    tierAt,
    tierName,
    nextTier,
    thaneGift,
    lendWhy,
    lend,
    lentFell,
    spineWhy,
    spineWon,
    SPINE,
    GIFT,
    favKnown,
    leadWhy,
    lead,
    payOut,
    careToday,
    gradeOf,
    trustWord,
    sitWant
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BadgerEngine = api;
})(typeof window !== 'undefined' ? window : this);
