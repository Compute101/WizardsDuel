// Fights with no map under them, fought on a small battle map.
'use strict';

// ═══ FIGHTS WITH NO MAP UNDER THEM (field rollout phase 4) ═══════════
// Gilden's charter ambushes on the road, a fight you lead in the Moriquende or the Stoneheart Delve, a
// boarding in the Narrows: fought on a small battle map (tools/mapgen/battle.js, maps/bt_*.json) and you're
// put back where you were after. `spec` is startExploreBattle's ({wizKey, foes, allies, hp, fists, easy,
// text, bind, onEnd(won, low, allyHp, info)}) and: map (a battle map id, or a list to pick from), title,
// intro, companions (your own allies fight too: Explore's story fights), guest. It works with Explore open,
// or stepped aside for the forest, the Delve or the Narrows (busy, the screen hidden); `guest` (the Test
// menu's Delve and Narrows, with no Explore game behind them) loads what it needs and saves nothing.
// Returns false if it can't start (the caller falls back to the battle screen).
// by the arena a story fight names: Gilden's charters and the roads between towns (js/explore_road.js: the
// vale's roads, the wild's wooded ones, the mountains' passes), the Narrows' deck
const BATTLE_MAPS = {
  road: ['bt_road', 'bt_woodroad'],
  forest: ['bt_woodroad', 'bt_glade'],
  quarry: ['bt_pass'],
  deck: ['bt_deck']
};
let away = null;
// the nearest walkable tile to (tx, ty) nobody's been given yet
function freeTile(tx, ty, taken) {
  const ok = (x, y) =>
    x > 0 &&
    y > 0 &&
    x < COLS - 1 &&
    y < ROWS - 1 &&
    !taken.has(x + ',' + y) &&
    !blocked((x + 0.5) * T, (y + 0.5) * T);
  for (let r = 0; r < 8; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(tx + dx, ty + dy)) {
          taken.add(tx + dx + ',' + (ty + dy));
          return { tx: tx + dx, ty: ty + dy };
        }
  return { tx, ty };
}
async function fightAway(spec) {
  if (!FieldB || FieldB.active() || away) return false;
  const guest = !!spec.guest || !MAP || !saveKey;
  const map = Array.isArray(spec.map) ? spec.map[Math.floor(Math.random() * spec.map.length)] : spec.map;
  if (!el.root) buildDom();
  const wasActive = el.root.classList.contains('active');
  away = {
    guest,
    wasActive,
    wasRunning: running,
    wasBusy: busy,
    prev: MAP && !guest ? { map: MAP.id, x: wiz.x, y: wiz.y, interior: !!MAP.interior } : null,
    keep: guest ? { saveKey, saveOwner, wizIdx, vit: Object.assign({}, vit), clock, days, awake } : null,
    world: worldOpen // a fight on the road (js/explore_road.js) comes from the world map: back to it after
  };
  if (worldOpen) {
    worldOpen = false;
    el.world.hidden = true;
  }
  if (guest) saveKey = null; // nothing is kept: the next Explore opens its own game afresh
  el.root.classList.add('ex-away'); // no leaving, satchel or world map from a battle map (css)
  hideSay();
  keys.clear();
  target = null;
  el.root.classList.add('active');
  running = true;
  busy = false;
  resize();
  try {
    if (!built) {
      showLoading(map, '', [DATA_EST, CORE_EST, MAP_EST, 2 * ATLAS_EST]);
      await load();
      LoadBar.next();
    }
    await enterMap(map, 'a', !wasActive);
    if (!MAP || MAP.id !== map) throw new Error('no battle map');
    if (!el.loading.hidden) await hideLoading();
    if (guest) {
      const i = wizKeys.indexOf(spec.wizKey);
      if (i < 0) throw new Error('no such wizard ' + spec.wizKey);
      setWizard(i);
    }
  } catch (e) {
    console.error('away fight failed to start', e);
    awayBack();
    return false;
  }
  if (!away.wasRunning) {
    last = performance.now();
    requestAnimationFrame(frame);
  }
  const key = wizKeys[wizIdx];
  if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
  const taken = new Set(),
    a = tileOf(MAP.spawns.a[0], MAP.spawns.a[1]),
    b = tileOf(MAP.spawns.b[0], MAP.spawns.b[1]);
  const me = freeTile(a.tx, a.ty, taken),
    hero = fieldHero(me.tx, me.ty);
  if (spec.hp != null) hero.hp = spec.hp;
  if (spec.spar) {
    // a practice bout (the Arena's): fought at full HP, nothing carries, a guest never too tired
    hero.hp = maxHp(key);
    if (guest) delete hero.known;
  }
  if (spec.fists) hero.fists = true;
  const units = [hero];
  if (spec.companions && !spec.fists)
    allyUnits(me).forEach(u => {
      if (spec.spar) {
        // a practice bout: everyone in at full strength, guards too, and nothing carries out
        delete u.hp;
        delete u.guards;
        delete u.armourBroken;
        delete u.spent;
      }
      units.push(Object.assign(u, freeTile(a.tx - 1, a.ty, taken)));
    });
  (spec.allies || []).forEach((al, i) =>
    units.push(
      Object.assign(
        {},
        al,
        { team: 'A', tag: 'with:' + i, carry: !spec.spar },
        freeTile(a.tx + 1, a.ty, taken)
      )
    )
  );
  (spec.foes || []).forEach((f, i) =>
    units.push(Object.assign({}, f, { team: 'B', tag: 'foe:' + i }, freeTile(b.tx, b.ty, taken)))
  );
  if (!spec.spar) scaleFoes(units);
  const n = (spec.foes || []).length;
  let started = false;
  try {
    started = FieldB.start({
      title: spec.title || MAP.name,
      intro:
        spec.intro ||
        (spec.fists
          ? 'Fists only. Move, then pick: the picks play out together.'
          : n > 1
            ? n + ' foes. Move, then pick: the picks play out together.'
            : 'Move, then pick your spell: the picks play out together.'),
      text: spec.text,
      units,
      cx: Math.round((a.tx + b.tx) / 2),
      cy: Math.round((a.ty + b.ty) / 2),
      fists: spec.fists,
      easy: spec.easy || isKid(),
      bind: spec.bind || (spec.companions && !spec.guest ? questBind() : undefined),
      spar: spec.spar,
      auto: spec.auto,
      onEnd: res => awayEnd(spec, res)
    });
  } catch (e) {
    console.error('away fight failed to start', e);
    FieldB.abort();
  }
  if (!started) {
    awayBack();
    return false;
  }
  syncMusic();
  return true;
}
// the fight's over: back where you were, then the caller hears it as startExploreBattle's onEnd
async function awayEnd(spec, res) {
  wiz.hidden = false;
  const allyHp = (spec.allies || []).map((_, i) => {
    const u = res.units.find(x => x.tag === 'with:' + i);
    return u && !u.out ? Math.max(0, u.hp) : 0;
  });
  // each of the spec's allies' guards (a guest Thessaly's Brask and Oddny, js/explore_gilden.js)
  const allyGuards = (spec.allies || []).map((_, i) => {
    const u = res.units.find(x => x.tag === 'with:' + i);
    return u ? u.guards || null : null;
  });
  if (spec.companions && !spec.spar) settleAllies(res);
  const info = res.info || {
    foeLeft: res.won ? 0 : 1,
    hpEnd: res.heroHp,
    rounds: res.rounds,
    foeHp: [],
    bound: [],
    runesUsed: {}
  };
  const won = !!res.won && !res.aborted,
    low = res.aborted ? (spec.hp != null ? spec.hp : res.heroHp) : res.heroHp;
  await awayBack();
  spec.onEnd && spec.onEnd(won, low, allyHp, info, allyGuards);
}
// put Explore back as it was before the fight: the map you were on (or none, for a guest), its screen
// shown or hidden, its loop running or not
async function awayBack() {
  const A = away;
  if (!A) return;
  wiz.hidden = false;
  if (A.guest) {
    MAP = null; // the next open loads its own game
    saveKey = A.keep.saveKey;
    saveOwner = A.keep.saveOwner;
    vit = A.keep.vit;
    clock = A.keep.clock;
    days = A.keep.days;
    awake = A.keep.awake;
    wizIdx = A.keep.wizIdx;
  } else if (A.prev) {
    busy = false;
    try {
      await enterMap(A.prev.map, [A.prev.x, A.prev.y], !A.wasActive);
      if (!el.loading.hidden) await hideLoading();
    } catch (e) {
      console.error(e);
    }
  }
  away = null;
  el.root.classList.remove('ex-away');
  if (A.world) {
    worldOpen = true;
    el.world.hidden = false;
  }
  navGrid = null;
  busy = A.wasBusy;
  if (!A.wasActive) {
    running = false;
    el.root.classList.remove('active');
  } else {
    if (!A.wasRunning) running = false; // paused behind something (the Arena), which restarts it itself
    grace = ECHO.grace;
    resize();
  }
  renderHp();
  renderSpill();
  syncMusic();
  if (!A.guest) save();
}
// a story fight with an arena (Gilden's charter ambushes): on its battle map, with your companions
function awayStory(o) {
  if (busy) return;
  const key = wizKeys[wizIdx];
  if (tired() && !o.fists) toast('Too tired to cast: you fight with your fists.');
  save();
  fightAway({
    map: BATTLE_MAPS[o.arena],
    wizKey: key,
    foes: forFists(o.foes, o.fists),
    allies: o.allies || [],
    hp: hpOf(key),
    fists: o.fists || tired(),
    text: o.text,
    title: o.title,
    companions: true,
    onEnd: (won, low, allyHp, info, allyGuards) => {
      // how the story's own allies came out of it (a guest's HP and guards), before its onWin / onLose
      if (o.report) o.report({ allyHp: allyHp || [], allyGuards: allyGuards || [] });
      addTime(20);
      vit[key] = won ? Math.max(1, Math.round(low)) : Math.max(1, Math.round(maxHp(key) * 0.25));
      if (won) o.onWin && o.onWin();
      else o.onLose && o.onLose();
      renderHp();
      renderSpill();
      save();
    }
  }).then(ok => {
    if (!ok) screenBattle(o);
  });
}
