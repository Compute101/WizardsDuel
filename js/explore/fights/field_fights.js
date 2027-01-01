// Fights on the map: who joins, where they stand, and what happens after.
'use strict';

// a fight that breaks out on the map: whoever was touched, and everyone near it who'd join in, fight here with
// your allies beside you. Who joins (FIELD_JOIN tiles): every Echo group (one side), and every hostile crew
// as a side of its own; a toll crew only when it's the one you're fighting, a story's Echo only on its own,
// and a little explorer's boxers together
function fieldJoins(x, a) {
  if (x === a) return true;
  if (x.e.incident || a.e.incident) return false;
  if (x.e.little || a.e.little) return false; // one at a time
  if (MAP.interior) return true; // a room is one fight: everyone in it
  if (x.e.party) return false;
  if (!!x.e.kid !== !!a.e.kid) return false;
  return Math.hypot(x.x - a.x, x.y - a.y) < FIELD_JOIN * T;
}
function fieldFight(a) {
  if (busy || FieldB.active()) return;
  const touched = a.e.crew || null;
  const groups = actors.filter(x => fieldJoins(x, a));
  const inCrews = crews.filter(
    c =>
      c === touched ||
      (!a.e.incident &&
        !a.e.kid &&
        c.b.mood === 'hostile' &&
        !c.clash &&
        !(bandRec(c.b).tollUntil > Date.now()) &&
        Math.hypot(c.x - a.x, c.y - a.y) < FIELD_JOIN * T)
  );
  const me = tileOf(wiz.x, wiz.y),
    units = [fieldHero(me.tx, me.ty), ...allyUnits(me)];
  // they stand where they were, pushed a couple of tiles off you so nobody starts in your face
  const offYou = (x, y, face) => {
    let { tx, ty } = tileOf(x, y);
    const d = Math.max(Math.abs(tx - me.tx), Math.abs(ty - me.ty));
    if (d < 3) tx += Math.sign(tx - me.tx || face || 1) * (3 - d);
    return { tx, ty };
  };
  // the side you touched is B; the Echoes (and boxers) are one side, every crew one of its own
  const letters = 'BCDEFG'.split(''),
    sides = new Set(),
    echoTeam = groups.length ? (touched ? letters.splice(1, 1)[0] : letters.shift()) : null,
    crewTeams = new Map();
  if (touched) crewTeams.set(touched, letters.shift());
  inCrews.forEach(c => crewTeams.has(c) || crewTeams.set(c, letters.shift() || 'G'));
  groups.forEach((g, gi) => {
    const team = echoTeam;
    sides.add(team);
    const { tx, ty } = offYou(g.x, g.y, g.face);
    if (g.e.wizard) units.push({ key: g.e.wizard, wizard: true, team, tx, ty, tag: 'g:' + gi });
    g.e.foes.forEach(([k, lv], i) =>
      units.push({
        key: k,
        level: lv,
        team,
        tx: tx + (i % 2),
        ty: ty + (i > 1 ? 1 : 0),
        tag: 'g:' + gi,
        ...(g.e.little ? { spriteHeight: KID_ECHO.size } : {})
      })
    );
  });
  inCrews.forEach((c, ci) => {
    const st = bandRec(c.b),
      team = crewTeams.get(c);
    sides.add(team);
    // the leader in front, the rest on his trail, as they walked
    const list = (c.b.wizard && chars[c.b.wizard] ? [{ key: c.b.wizard, wizard: true }] : []).concat(
      crewFoes(c.b, st).map(([key, level]) => ({ key, level }))
    );
    list.forEach((u, i) => {
      const p = i === 0 ? c : c.trail[Math.min(c.trail.length - 1, i * 14)] || c;
      const t = offYou(p.x, p.y, c.face);
      units.push(Object.assign(u, { team, tx: t.tx, ty: t.ty, tag: 'c:' + ci }));
    });
  });
  const n = units.filter(u => u.team !== 'A').length,
    b = touched && touched.b;
  const party = groups.some(g => g.e.party);
  const title = b
    ? cap(b.name) + (sides.size > 1 ? ', and company!' : '!')
    : party
      ? 'A rival crew!'
      : a.e.kid
        ? groups.length > 1
          ? 'Ruffians!'
          : 'A ruffian!' // the boy calls them evil boxers; in the game they're ruffians
        : a.e.little
          ? cap((/^[aeiou]/.test(a.e.el) ? 'an ' : 'a ') + a.e.el + ' Echo!')
          : a.e.wild
            ? cap(a.e.wild) + '!'
            : groups.length > 1
              ? groups.length + ' Echo groups close in!'
              : 'Echoes!';
  const intro = isKid()
    ? 'Walk, then tap a spell!'
    : sides.size > 1
      ? 'Everyone here is a foe, and they are foes of each other. Move, then pick: the picks play out together.'
      : n > 1
        ? n + ' foes, and they all come for you. Move, then pick: the picks play out together.'
        : 'Move, then pick your spell: the picks play out together.';
  const text = b
    ? {
        winTitle: cap(b.name) + ' Broken',
        win: b.beaten + ' They scatter, leaving their purse and their haul.'
      }
    : party
      ? {
          winTitle: 'The Crew Breaks',
          win: 'They scatter into the dark streets, leaving their takings behind.'
        }
      : a.e.wild
        ? MAP.fightText || { winTitle: 'The Wood Is Quiet', win: 'Those who can still run are running.' }
        : null;
  // those in the fight are drawn by the battle, not as they walked
  groups.forEach(g => (g.inFight = true));
  inCrews.forEach(c => (c.inFight = true));
  clearStreet();
  fieldStart({
    title,
    intro,
    text,
    units,
    cx: me.tx,
    cy: me.ty,
    easy: isKid(),
    onEnd: res => fieldEnd(res, groups, inCrews, touched),
    // if it can't be fought on the map, fight it on the battle screen as before
    fallback: () => {
      groups.forEach(g => (g.inFight = false));
      inCrews.forEach(c => (c.inFight = false));
      a.onScreen = true;
      try {
        fight(a);
      } finally {
        a.onScreen = false;
      }
    }
  });
}
// a fight in town: the strollers hurry to the nearest door (others come out again later, as at dawn)
function clearStreet() {
  const ds = strollDoors();
  for (const s of strollers) {
    if (s.home) continue;
    if (!ds.length) {
      s.gone = true;
      continue;
    }
    const d = ds
      .slice()
      .sort((p, q) => Math.hypot(p.x - s.x, p.y - s.y) - Math.hypot(q.x - s.x, q.y - s.y))[0];
    const from = roadIdx(s.x, s.y),
      to = nearestRoad(d.x, d.y);
    s.home = d;
    s.path = (roadSet.has(from) && to != null && roadPath(from, to)) || [];
    s.path.push({ x: d.x, y: d.y });
    s.speed = Math.max(s.speed, 90); // they run
    s.wait = 0;
    s.greet = null;
  }
}
// ── Foes scale with your party (the user's): every fight was tuned for you and two allies, so allies past
// PARTY_BASE bring FOE_PER_ALLY more foes each (one for every two, rounded up; one each made a party of six
// worse off than one of three), copies of the fight's own fighters (strongest first, round the
// list), standing beside the one copied and sharing its tag, so a group or crew still falls as one. Only your
// party counts (units tagged ally:), not a story's escort or the Front Lines' conscripts; wizard foes are
// never copied (they're people), so a fight of wizards alone doesn't grow.
const PARTY_BASE = 2,
  FOE_PER_ALLY = 0.5;
function scaleFoes(units) {
  const party = units.filter(u => /^ally:/.test(u.tag || '')).length,
    extra = Math.ceil(Math.max(0, party - PARTY_BASE) * FOE_PER_ALLY);
  if (!extra) return 0;
  const heroTeam = (units.find(u => u.hero) || {}).team || 'A';
  const pool = units
    .filter(u => u.team !== heroTeam && !u.wizard && !u.hero && !u.noCopy)
    .sort((a, b) => (b.level || 0) - (a.level || 0));
  if (!pool.length) return 0;
  for (let i = 0; i < extra; i++) {
    const src = pool[i % pool.length];
    units.push(Object.assign({}, src, { name: undefined, copy: true }));
  }
  return extra;
}
// Durin's binding, once his quest has begun (js/explore_durin.js): in any field fight he's in
const questBind = () =>
  window.DurinQuest && !isKid() && allies.some(a => a.key === 'durin' && !a.wounded)
    ? DurinQuest.bindOf(folkApi) || undefined
    : undefined;
function fieldStart(o) {
  if (o.bind === undefined) o.bind = questBind();
  if (o.units) scaleFoes(o.units);
  if (tired()) toast('Too tired to cast: you fight with your fists.');
  hideSay();
  keys.clear();
  target = null;
  heroAt = null;
  save();
  let ok = false;
  try {
    ok = FieldB.start(o);
  } catch (e) {
    console.error('field battle failed to start', e);
    FieldB.abort();
  }
  if (!ok) {
    if (o.fallback) {
      toast('The fight moves to the battle screen.');
      o.fallback();
    }
    return;
  }
  syncMusic();
}
// after a fight on the map: wounds (yours and your allies'), who's cleared, the spoils, a crew's revenge
// the start of every field fight's end: the hero back on the map; true if it broke off (an error, or you
// left Explore), when you keep your HP and the foes stay where they are
function fieldBack(res) {
  const key = wizKeys[wizIdx];
  wiz.hidden = false;
  exitArmed = false; // a fight that ends with you in an exit doesn't take it: step out first
  if (wiz.x < 0 && heroAt) {
    wiz.x = heroAt.x;
    wiz.y = heroAt.y;
  }
  if (!res.aborted) return false;
  vit[key] = Math.max(1, Math.round(res.heroHp));
  grace = ECHO.grace * 2;
  if (res.aborted !== 'left') toast('The fight breaks off.');
  if (res.aborted === 'stalemate') settleAllies(res); // fought to the round limit: the wounds are real
  renderHp();
  syncMusic();
  save();
  return true;
}
// allies keep their wounds; the fallen are gone (units tagged ally:<index in allies>)
function settleAllies(res) {
  const fighting = fitAllies(),
    fought = [];
  res.units.forEach(u => {
    if (!u.tag || !u.tag.startsWith('ally:')) return;
    const al = fighting[+u.tag.slice(5)];
    if (!al) return;
    fought.push(al);
    settleGuards(al, u.guards);
    if (!u.out) settleArmour(al, u.armourBroken);
    if (u.spent) al.spent = true; // Endurance or Grit: not again till they've rested
    if (u.out) allyFalls(al);
    else al.hp = u.hp;
  });
  if (res.won && !res.aborted) {
    // the strongest foe's level (a hired wizard counts as a Veteran)
    const ours = (res.units.find(u => u.tag && u.tag.startsWith('ally:')) || {}).team;
    const foes = res.units.filter(u => u.team !== ours);
    growAllies(fought, foes.length ? Math.max(...foes.map(u => u.level || 0)) : 0, res.uses);
    if (fought.length) banterNudge('fight');
  }
}
// your allies beside you on the map: either side of you just behind, then a second rank behind that (the
// battle moves anyone whose tile is taken or blocked to the nearest free one)
const ALLY_SPOTS = [
  [-1, -1],
  [-1, 1],
  [-2, 0],
  [-2, -2],
  [-2, 2]
];
function allyUnits(me) {
  return fitAllies()
    .map((al, i) => ({
      key: bodyKey(al),
      ck: al.key,
      fav: al.fav, // your badger's favourite element, and its own coat
      ...(coatOf(al) || {}),
      level: al.level,
      name: al.name,
      hp: al.hp,
      guards: al.guards,
      armourBroken: al.armourBroken,
      basics: basicsOf(al),
      tech: al.tech || null, // the weapon technique you chose for them (techChoice)
      spent: al.spent,
      wizard: al.wizard,
      known: allyKnownFor(al),
      grow: isCompanion(al) ? al.level || 0 : 0,
      comp: isCompanion(al),
      lead: isCompanion(al) && !!leading[al.key],
      rel: isCompanion(al) ? reliability(al) : null, // how sure their casts are (LEAD in js/field_battle.js)
      team: 'A',
      tx: me.tx + ALLY_SPOTS[i % ALLY_SPOTS.length][0],
      ty: me.ty + ALLY_SPOTS[i % ALLY_SPOTS.length][1],
      tag: 'ally:' + i,
      ...beltSeat(al)
    }))
    .concat(
      escort.map((e, i) => ({
        key: e.key,
        name: e.name,
        wizard: e.wizard,
        known: e.known,
        team: 'A',
        tx: me.tx - 3,
        ty: me.ty + i - 1,
        tag: 'escort:' + i
      }))
    );
}
function fieldEnd(res, groups, inCrews = [], touched = null) {
  const key = wizKeys[wizIdx];
  groups.forEach(g => (g.inFight = false));
  inCrews.forEach(c => (c.inFight = false));
  if (fieldBack(res)) return;
  addTime(Math.min(40, 6 + res.rounds * 2)); // a fight takes a while
  vit[key] = isKid()
    ? maxHp(key) // a little explorer keeps no wounds
    : res.won
      ? Math.max(1, Math.round(res.heroHp))
      : Math.max(1, Math.round(maxHp(key) * 0.25));
  settleAllies(res);
  const fell = tag => {
    const mine = res.units.filter(u => u.tag === tag);
    return mine.length && mine.every(u => u.out);
  };
  // every Echo group whose members all fell is gone for a while and leaves its spill (a boxer, a few coins;
  // a story's Echo, whatever its story says)
  let gotSpill = 0,
    gotGold = 0;
  const wins = [];
  groups.forEach((g, gi) => {
    if (!fell('g:' + gi)) return;
    actors = actors.filter(x => x !== g);
    if (g.e.incident) {
      wins.push(g);
      return;
    }
    if (g.e.party) {
      // a rival crew in a room: beaten for good, its packs yours
      roomState().done = true;
      gotGold += (MAP.ev || {}).purse || 0;
      return;
    }
    cleared[MAP.id + ':' + g.e.id] = Date.now();
    if (g.e.kid) gotGold += KID_BOXER_PAY;
    else if (g.e.el) {
      // everyone who fell, the extra ones your party's size brought too (scaleFoes)
      const got = res.units
        .filter(u => u.tag === 'g:' + gi)
        .reduce((n, u) => n + SPILL_YIELD[u.key.endsWith('_strong') ? 'strong' : 'weak'], 0);
      spill[g.e.el] = (spill[g.e.el] || 0) + got;
      gotSpill += got;
    }
  });
  purse += gotGold; // in pennies (js/money.js)
  // a crew wiped out is broken, its purse and haul yours (afterBandFight); one that's left standing when
  // you fall goes through your pockets (the one you fought first)
  const broken = inCrews.filter((c, ci) => fell('c:' + ci));
  broken.forEach(c => afterBandFight({ e: { band: c.b, crew: c } }, true));
  if (!res.won) {
    const robber = [touched].concat(inCrews).find(c => c && !broken.includes(c));
    if (robber) afterBandFight({ e: { band: robber.b, crew: robber } }, false);
  }
  if (res.won) {
    toast(
      (groups.some(g => g.e.little)
        ? '💥 You beat the Echo!'
        : isKid()
          ? '⚔️ Knocked down!'
          : MAP.interior
            ? '⚔ The room is yours.'
            : inWood()
              ? '⚔ The wood is quiet again.'
              : '⚔ The street is yours.') +
        (gotSpill ? ' +' + gotSpill + ' spill.' : '') +
        (gotGold ? ' +' + Money.say(gotGold) : '')
    );
    if (isKid() && Kids()) Kids().fought(folkApi); // now and then a pack of cards
  } else {
    const p = MAP.spawns.gate || MAP.spawns.start || Object.values(MAP.spawns)[0];
    if (!isKid()) {
      wiz.x = p[0];
      wiz.y = p[1];
    }
    if (MAP.interior) setTimeout(() => takeExit({ to: 'out' }), 50); // thrown out into the street
    groups.forEach(g => {
      g.x = g.tx = g.e.x;
      g.y = g.ty = g.e.y;
    });
    toast(
      isKid()
        ? 'Phew! You hop back up, good as new. Try again!'
        : 'You come to, singed and aching, with a quarter of your strength. Find somewhere to rest.'
    );
  }
  grace = ECHO.grace * (res.won ? 1 : 2);
  renderHp();
  renderSpill();
  syncMusic();
  navGrid = null;
  // a story's Echo beaten: its own reward and what comes next; the Year hears of every fight
  wins.forEach(g => g.e.onWin && g.e.onWin());
  const inc = groups.find(g => g.e.incident);
  if (Year && !isKid())
    Year.afterFight(folkApi, {
      won: res.won,
      party: groups.some(g => g.e.party),
      incident: inc ? inc.e.incident : null,
      map: MAP.id,
      type: MAP.type
    });
  save();
}
