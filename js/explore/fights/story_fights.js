// Fights and practice that a story asks for: spars, practicals, and battles on the map or the battle
// screen.
'use strict';

// a practice bout (the Schools, the Laboratory): fought at full strength, and you come back as you went
// in (the University's healers see to that); nothing is lost on a defeat
// nobody wears mail to a fist fight
const forFists = (foes, fists) => (fists ? foes.map(f => Object.assign({ bare: true }, f)) : foes);
function spar({ foes, text, onWin, onLose, fists, allies: al }) {
  if (busy || typeof window.startExploreBattle !== 'function') return;
  if (tired() && !(arguments[0] && arguments[0].fists))
    toast('Too tired to cast: you fight with your fists.');
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  const key = wizKeys[wizIdx],
    before = hpOf(key);
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
    window.startExploreBattle({
      wizKey: key,
      foes: forFists(foes, fists),
      hp: maxHp(key),
      allies: al || [],
      text,
      spar: true, // spars and boxing are duels: the battle screen, and you come back as you went in
      fists: fists || tired(),
      arena: arenaHere(),
      onEnd: won => {
        el.root.classList.add('active');
        running = true;
        busy = false;
        resize();
        syncMusic();
        vit[key] = Math.max(before, 1);
        addTime(20);
        if (won) {
          onWin && onWin();
        } else {
          onLose && onLose();
        }
        renderHp();
        renderSpill();
        save();
        grace = 1.5;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    });
  });
}

// the Keeper's primer test (js/explore_study.js): resolves {passed, score, of}
async function primerTest(id) {
  if (busy || !window.ExploreStudy) return { passed: false };
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  try {
    return await window.ExploreStudy.primer(el.root, { id, keeper: 'Mr Quill' });
  } finally {
    busy = false;
    last = performance.now();
  }
}
// a Laboratory practical: one cast's minigame, outside any battle (practiseCast in js/duel/minigames/shared.js); resolves ok
function practise(o) {
  if (busy || typeof window.practiseCast !== 'function') return Promise.resolve(false);
  if (tired()) {
    toast("You're too tired to cast. Sleep first.");
    return Promise.resolve(false);
  }
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  return new Promise(res => {
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      window.practiseCast(Object.assign({ known: magic }, o), ok => {
        el.root.classList.add('active');
        running = true;
        busy = false;
        resize();
        last = performance.now();
        requestAnimationFrame(frame);
        res(ok);
      });
    });
  });
}

// a real fight from a story or an incident (not a spar): wounds carry, as in any fight on the map; a loss
// leaves you at a quarter of your HP where you stand (Wrenford is safe), and the clock moves on
// Where it's fought (docs/field-rollout-plan.md, phase 2): on the map (the battlescape), unless it's a set
// piece on the battle screen (screen:'duel', the user's rule: 1v1 duels and chosen story fights, Ashgrove's
// finale) or has no map under it (`arena`: a charter ambush on the road, phase 4)
function battle(o) {
  if (busy || (FieldB && FieldB.active())) return;
  if (o.calm) return screenBattle(o); // calming a badger is on the battle screen (BADGER_CALM)
  if (o.screen !== 'duel' && !o.arena && FieldB && !FieldB.active()) return storyField(o);
  if (o.screen !== 'duel' && o.arena && BATTLE_MAPS[o.arena] && FieldB) return awayStory(o);
  screenBattle(o);
}
// a story fight on the map: you (and your companions, unless it's fists only: they keep out of a brawl) and
// the story's allies beside you; the foes step out from `from` (the role of someone standing near, e.g. the
// brawl's townie, who's then drawn by the battle) or from a spot 3–5 tiles off that you can see and walk to
// (placeFoes). Wrenford is safe: nobody else joins
// (or `side`, 'w', 'ne', …: they come from that side of the map, as the Briar does)
const SIDE_STEP = { e: [5, 0], ne: [3, -4], nw: [-3, -4], w: [-5, 0], sw: [-3, 4], se: [3, 4] };
function placeFoes(me, from, side) {
  const [dx, dy] = SIDE_STEP[side] || [0, 0],
    out = side && FieldB.spotNear(me.tx + dx, me.ty + dy, 0, 3);
  if (out) return { src: null, at: out };
  const src =
    from && npcs.find(n => n.role === from && present(n) && Math.hypot(n.x - wiz.x, n.y - wiz.y) < 12 * T);
  if (src) return { src, at: tileOf(src.x, src.y) };
  const at = FieldB.spotNear(me.tx, me.ty, 3, 5) ||
    FieldB.spotNear(me.tx, me.ty, 2, 8) || { tx: me.tx + 4, ty: me.ty };
  return { src: null, at };
}
function storyField(o) {
  const { allies: al = [], text, fists, title } = o,
    foes = forFists(o.foes, fists);
  const me = tileOf(wiz.x, wiz.y),
    hero = fieldHero(me.tx, me.ty);
  if (fists) hero.fists = true;
  const units = [hero, ...(fists ? [] : allyUnits(me))];
  al.forEach((a, i) =>
    units.push(Object.assign({}, a, { team: 'A', tx: me.tx + 1, ty: me.ty + (i ? 1 : -1) }))
  );
  const { src, at } = placeFoes(me, o.from, o.side);
  // a foe may carry its own `team` ('C', 'D'): sides that fight each other as readily as you (the Long Quay
  // brawl, js/explore_gilden.js). Each extra side steps out a few tiles away from the first
  const teams = [...new Set(foes.map(f => f.team || 'B'))];
  teams.forEach((tm, k) => {
    const spot = k
      ? FieldB.spotNear(me.tx + (k === 1 ? -4 : 0), me.ty + (k === 1 ? 0 : 4), 0, 4) ||
        FieldB.spotNear(me.tx, me.ty, 3, 7) || { tx: me.tx - 4, ty: me.ty }
      : at;
    foes
      .filter(f => (f.team || 'B') === tm)
      .forEach((f, i) =>
        units.push(Object.assign({}, f, { team: tm, tx: spot.tx + (i % 2), ty: spot.ty + (i > 1 ? 1 : 0) }))
      );
  });
  if (src) src.inFight = true;
  const n = foes.length;
  clearStreet();
  fieldStart({
    title: title || (n > 1 ? n + ' foes!' : 'A fight!'),
    intro: fists
      ? 'Fists only. Move, then pick: the picks play out together.'
      : n > 1
        ? n + ' foes. Move, then pick: the picks play out together.'
        : 'Move, then pick your spell: the picks play out together.',
    text,
    units,
    cx: me.tx,
    cy: me.ty,
    fists: fists || tired(),
    onEnd: res => storyEnd(res, o, src),
    fallback: () => {
      if (src) src.inFight = false;
      screenBattle(o);
    }
  });
}
// a story fight on the map is over: wounds as on the battle screen (a loss leaves you at a quarter where you
// stand), your companions' wounds, then the story's own onWin / onLose
function storyEnd(res, o, src) {
  const key = wizKeys[wizIdx];
  if (src) src.inFight = false;
  if (fieldBack(res)) return;
  addTime(Math.min(40, 6 + res.rounds * 2));
  vit[key] = res.won ? Math.max(1, Math.round(res.heroHp)) : Math.max(1, Math.round(maxHp(key) * 0.25));
  settleAllies(res);
  grace = ECHO.grace;
  navGrid = null;
  renderHp();
  syncMusic();
  if (res.won) o.onWin && o.onWin(res);
  else o.onLose && o.onLose();
  renderHp();
  renderSpill();
  save();
}
// the battle screen: set pieces, and story fights with no map under them
function screenBattle({ foes, allies: al, text, onWin, onLose, fists, arena, calm }) {
  if (busy || typeof window.startExploreBattle !== 'function') return;
  if (tired() && !(arguments[0] && arguments[0].fists))
    toast('Too tired to cast: you fight with your fists.');
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  const key = wizKeys[wizIdx];
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
    window.startExploreBattle({
      wizKey: key,
      foes: forFists(foes, fists),
      hp: hpOf(key),
      allies: al || [],
      text,
      fists: fists || tired(),
      arena: arena || arenaHere(),
      calm,
      ...beltSeat(null),
      onEnd: (won, low) => {
        el.root.classList.add('active');
        running = true;
        busy = false;
        resize();
        syncMusic();
        addTime(20);
        navGrid = null;
        if (won && !(low <= 0))
          vit[key] = Math.max(1, Math.round(Math.min(isFinite(low) ? low : hpOf(key), hpOf(key))));
        else vit[key] = Math.max(1, Math.round(maxHp(key) * 0.25));
        if (won) {
          onWin && onWin();
        } else {
          onLose && onLose();
        }
        renderHp();
        renderSpill();
        save();
        grace = ECHO.grace;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    });
  });
}
