// ── FIELD BATTLES (trial): the duel fought on the town map itself ─────────────────────────────────────
// Chrono Trigger / Fallout style: when a fight breaks out in Explore, nobody leaves for the battle screen.
// Everyone who's there takes part where they stand, on the map's own tiles, and it's still the duel's
// rules: every round each side picks in secret (a Strike, Ward or Dispel off the wheel, an Action, Meditate),
// the picks are revealed together and resolve in the duel's stages. What's new is the ground:
//   • Move: before the round's picks play out, everyone moves up to MOVE tiles (all at once).
//   • Reach: a spell flies SPELL_R tiles and needs a clear line (houses, walls and big props block it);
//     an archer's bow reaches BOW_R, an Echo's blast ECHO_R; an Attack or Grapple needs you next to them.
//     Reach is checked after everyone has moved, so a foe can step out of it (the pick is lost).
//   • A Greater strike bursts round its target: it catches every foe within AOE_R tiles of them, not the
//     whole field (in the duel it hits every foe).
//   • More than two sides: three-way fights (you, Echoes, a gleaner crew) work, everyone a foe of everyone else.
// The rules engine is js/game.js's own, run headless (simMode) for each round; this file records what each
// pick did (the wrappers round executeElemental / runRoundTicks catch the engine's own floats) and plays it
// back on the map. Explore (js/explore.js) gives it the map, the hero and the minigames (api below).
(function () {
  'use strict';
  const MOVE = 3, // tiles a round
    SPELL_R = 7,
    BOW_R = 7,
    ECHO_R = 5,
    AOE_R = 1.6,
    MAX_ROUNDS = 40;
  const TEAM_COL = { A: '#5fb0ff', B: '#ff6a5a', C: '#ffb347', D: '#c38bff' };
  const ELEM_COL = {
    fire: '#ff6622',
    air: '#c8f4ec',
    lightning: '#ffee44',
    arcane: '#cc88ff',
    water: '#3a8cff',
    earth: '#d0a060',
    ice: '#88ddff',
    dark: '#9944cc',
    dispel: '#ff88dd',
    phys: '#e8e0d0'
  };
  let api = null, // set by Explore: FieldBattle.attach(api)
    B = null; // the battle in progress
  const FB = {};
  FB.attach = a => {
    api = a;
  };
  FB.active = () => !!B;
  FB.MOVE = MOVE;

  // ── grid ──
  const T = () => api.T;
  const key = (x, y) => x + ',' + y;
  const feet = (tx, ty) => ({ x: tx * T() + T() / 2, y: ty * T() + T() * 0.72 });
  const chest = u => ({ x: u.x, y: u.y - u.h * 0.55 });
  function walkable(tx, ty) {
    const m = api.map();
    if (tx < 0 || ty < 0 || tx >= m.cols || ty >= m.rows) return false;
    const p = feet(tx, ty);
    return !api.blocked(p.x, p.y);
  }
  // a straight line between two tiles that no wall, house or big prop stands across (water doesn't block it)
  function los(ax, ay, bx, by) {
    const a = feet(ax, ay),
      b = feet(bx, by),
      n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 14);
    for (let i = 2; i < n - 1; i++) {
      const k = i / n;
      if (api.solid(a.x + (b.x - a.x) * k, a.y - 18 + (b.y - a.y) * k)) return false;
    }
    return true;
  }
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  const unitAt = (tx, ty) => B.units.find(u => !u.out && u.tx === tx && u.ty === ty);
  const unitOf = who => B.units.find(u => u.who === who);
  // every tile a unit can reach this round: 8-way steps, no cutting a corner past a wall, not through
  // anyone (allies included) and not onto a tile someone else has already claimed
  function reach(u, taken) {
    const out = new Map(),
      q = [[u.tx, u.ty, 0]];
    out.set(key(u.tx, u.ty), { x: u.tx, y: u.ty, d: 0, prev: null });
    while (q.length) {
      const [x, y, d] = q.shift();
      if (d >= MOVE) continue;
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++) {
          if (!dx && !dy) continue;
          const nx = x + dx,
            ny = y + dy,
            k = key(nx, ny);
          if (out.has(k) || !walkable(nx, ny)) continue;
          if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue;
          const o = unitAt(nx, ny);
          if (o && o !== u) continue;
          out.set(k, { x: nx, y: ny, d: d + 1, prev: key(x, y) });
          q.push([nx, ny, d + 1]);
        }
    }
    if (taken) for (const k of taken) if (k !== key(u.tx, u.ty)) out.delete(k);
    return out;
  }
  function pathTo(r, tx, ty) {
    const p = [];
    let n = r.get(key(tx, ty));
    while (n && n.prev) {
      p.unshift({ x: n.x, y: n.y });
      n = r.get(n.prev);
    }
    return p;
  }
  // nearest free walkable tile to (tx, ty), spiralling out
  function freeTileNear(tx, ty, used) {
    for (let r = 0; r < 12; r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = tx + dx,
            y = ty + dy;
          if (walkable(x, y) && !used.has(key(x, y))) return { x, y };
        }
    return null;
  }

  // ── what a pick needs: how far it reaches ──
  const isRangedFighter = cfg => cfg.trait === 'ranged' || cfg.trait === 'echo';
  function reachOf(u, a) {
    if (a.act) {
      if (a.act === 'guard') return 0;
      if (u.cfg.trait === 'ranged') return BOW_R;
      if (u.cfg.trait === 'echo' && a.act === 'attack') return ECHO_R;
      return 1; // fists, swords and grapples: next to them
    }
    return SPELL_R;
  }
  function canHit(u, a, tgt, fromX, fromY) {
    const R = reachOf(u, a),
      x = fromX == null ? u.tx : fromX,
      y = fromY == null ? u.ty : fromY;
    if (R <= 1) return cheb(x, y, tgt.tx, tgt.ty) <= 1;
    return dist(x, y, tgt.tx, tgt.ty) <= R + 0.01 && los(x, y, tgt.tx, tgt.ty);
  }

  // the tiles you could reach from which a spell would find a foe (a red dot on them)
  function shotTiles(u, r) {
    const out = new Set(),
      foes = B.units.filter(f => !f.out && f.team !== u.team);
    for (const n of r.values())
      if (foes.some(f => dist(n.x, n.y, f.tx, f.ty) <= SPELL_R && los(n.x, n.y, f.tx, f.ty)))
        out.add(key(n.x, n.y));
    return out;
  }
  // ── starting a battle ──
  // o = {units:[{key, team, level, name, wizard, hero, hp, known, tx, ty}], title, onEnd(result)}
  // The hero's unit is `hero:true` (its seat is p1). Fighters take `level` (SURVIVAL_LEVELS).
  FB.start = function (o) {
    if (B) return false;
    const list = o.units.slice().sort((a, b) => (b.hero ? 1 : 0) - (a.hero ? 1 : 0));
    const seats = list.map(u => {
      if (u.hero || u.wizard) {
        const cfg = Object.assign({}, defOf(u.key));
        if (u.name) cfg.name = u.name.toUpperCase();
        if (u.known) cfg.known = u.known;
        return { key: u.key, team: u.team, hp: u.hp, cfg };
      }
      const cfg = fighterCfg(u.key, u.level || 0);
      if (u.name) cfg.name = u.name.toUpperCase();
      return { key: u.key, team: u.team, hp: u.hp, cfg };
    });
    B = {
      o,
      units: [],
      round: 1,
      phase: 'intro',
      t: 0,
      fx: [],
      parts: [],
      floats: [],
      queue: [],
      speed: 1,
      quick: !!o.quick,
      plan: null,
      wasMulti: multiMode,
      done: false
    };
    if (!bW) {
      bW = 400;
      bH = 300;
    }
    multiMode = true;
    setupSeats(seats);
    newState();
    battleRunning = true;
    gameEnded = false;
    simOutcome = null;
    installWrappers();
    // place everyone: on their tile if given, else the nearest free tile
    const used = new Set();
    list.forEach((u, i) => {
      const who = PLAYERS[i],
        st = gs[who];
      let p = u.tx != null ? freeTileNear(u.tx, u.ty, used) : null;
      if (!p) p = freeTileNear(o.cx || 10, o.cy || 10, used);
      used.add(key(p.x, p.y));
      const f = feet(p.x, p.y),
        cfg = st.cfg;
      const unit = {
        who,
        key: u.key,
        team: u.team,
        hero: !!u.hero,
        cfg,
        name: cap(cfg.name),
        tx: p.x,
        ty: p.y,
        x: f.x,
        y: f.y,
        face: 1,
        h: api.WIZ_H * (cfg.spriteHeight || 1) * (cfg.fighter ? 1.05 : 1),
        img: api.img(u.hero ? api.heroSprite() : cfg.sprite),
        path: [],
        walk: 0,
        disp: { hp: st.hp, max: st.maxHp, ward: wardTotal(st), mana: st.mana },
        flash: 0,
        lunge: null,
        deadT: 0,
        tag: u.tag
      };
      B.units.push(unit);
    });
    faceFoes();
    B.cx = o.cx;
    B.cy = o.cy;
    buildPanel();
    api.scene(sceneObj);
    banner(o.title || 'Battle!', 1800);
    say(o.intro || 'Everyone here takes part. Move, then pick your spell: the picks play out together.');
    setTimeout(() => {
      if (B && B.phase === 'intro') startPlan();
    }, 1500);
    return true;
  };
  const cap = s => String(s || '').replace(/\w\S*/g, w => w.charAt(0) + w.slice(1).toLowerCase());
  function faceFoes() {
    for (const u of B.units) {
      if (u.out) continue;
      let best = null,
        bd = 1e9;
      for (const f of B.units)
        if (!f.out && f.team !== u.team) {
          const d = dist(u.tx, u.ty, f.tx, f.ty);
          if (d < bd) {
            bd = d;
            best = f;
          }
        }
      if (best && best.tx !== u.tx) u.face = best.tx > u.tx ? 1 : -1;
    }
  }

  // ── the engine, wrapped while a field battle runs ──
  let orig = null;
  function installWrappers() {
    if (orig) return;
    orig = {
      exec: window.executeElemental,
      ticks: window.runRoundTicks,
      targets: window.strikeTargets
    };
    window.executeElemental = function (who, a, cb) {
      if (!B || !B.capturing) return orig.exec(who, a, cb);
      const f0 = gs.floats.length,
        before = snapAll();
      return orig.exec(who, a, () => {
        B.events.push({
          type: 'act',
          who,
          a: Object.assign({}, a),
          floats: gs.floats.slice(f0).map(mapFloat).filter(Boolean),
          before,
          after: snapAll()
        });
        cb && cb();
      });
    };
    window.runRoundTicks = function () {
      if (!B || !B.capturing) return orig.ticks();
      const f0 = gs.floats.length,
        before = snapAll();
      orig.ticks();
      B.events.push({
        type: 'tick',
        floats: gs.floats.slice(f0).map(mapFloat).filter(Boolean),
        before,
        after: snapAll()
      });
    };
    // a Greater strike bursts round its target instead of hitting every foe on the field
    window.strikeTargets = function (who, action) {
      const r = orig.targets(who, action);
      if (!B || r.length < 2) return r;
      const p = unitOf(r[0]);
      if (!p) return r;
      return r.filter((w, i) => {
        const u = unitOf(w);
        return !i || (u && dist(u.tx, u.ty, p.tx, p.ty) <= AOE_R);
      });
    };
  }
  function removeWrappers() {
    if (!orig) return;
    window.executeElemental = orig.exec;
    window.runRoundTicks = orig.ticks;
    window.strikeTargets = orig.targets;
    orig = null;
  }
  function snapAll() {
    const s = {};
    for (const w of PLAYERS) {
      const st = gs[w];
      s[w] = { hp: st.hp, ward: wardTotal(st), mana: st.mana, out: !!st.out, max: st.maxHp };
    }
    return s;
  }
  // the engine's floats carry the seat's x on the duel screen: find whose it was
  function mapFloat(f) {
    let best = null,
      bd = 4;
    for (const w of PLAYERS) {
      const d = Math.abs(slotX(w) - f.x);
      if (d < bd) {
        bd = d;
        best = w;
      }
    }
    if (!best) return null; // a banner across the whole screen (the stage names)
    return { who: best, t: f.t, col: f.col };
  }

  // ── the round: plan (you), then everyone else, then moves, then the engine ──
  function hero() {
    return B.units.find(u => u.hero);
  }
  function startPlan() {
    if (!B) return;
    B.phase = 'plan';
    B.focus = null;
    B.intents = null;
    for (const u of B.units) u.planTile = null;
    const h = hero();
    if (!h || h.out || B.auto) {
      // you're down: your side fights on without you (B.auto: the AI plays you too, for tests)
      B.plan = null;
      renderPanel();
      setTimeout(() => B && commitAll(null), 500);
      return;
    }
    B.plan = { step: 'move', dest: { x: h.tx, y: h.ty }, reach: reach(h) };
    renderPanel();
  }
  const ACT_IDS = { damage: 'attack', protect: 'guard', dispel: 'grapple' };
  function heroPick(a) {
    const P = B.plan,
      h = hero();
    P.action = a;
    if (needsTarget(h.who, a)) {
      P.step = 'target';
      renderPanel();
      return;
    }
    if (canShareProtection(h.who, a) && alliesOf(h.who).length) {
      P.step = 'ally';
      renderPanel();
      return;
    }
    castThen(a);
  }
  function validTargets() {
    const P = B.plan,
      h = hero(),
      a = P.action;
    if (P.step === 'ally')
      return B.units.filter(
        u => !u.out && u.team === h.team && (u === h || dist(P.dest.x, P.dest.y, u.tx, u.ty) <= SPELL_R)
      );
    return B.units.filter(u => !u.out && u.team !== h.team && canHit(h, a, u, P.dest.x, P.dest.y));
  }
  function castThen(a) {
    const P = B.plan;
    if (a.act || a.cat === 'meditate' || a.cat === 'pass' || B.quick) {
      a.ok = a.ok !== false;
      commitHero(a);
      return;
    }
    P.step = 'casting';
    renderPanel();
    const o = { cat: a.cat, tier: a.tier || 1 };
    if (a.skin) Object.assign(o, { cat: 'protect', elem: 'earth', theme: 'stoneskin' });
    else if (a.self && a.cat === 'dispel') o.elem = null;
    else o.elem = a.elem || api.homeElem() || 'arcane';
    if (a.sig) o.name = describeElemAction(a, hero().who).name;
    api.cast(o).then(ok => {
      if (!B) return;
      a.ok = !!ok;
      commitHero(a);
    });
  }
  function commitHero(a) {
    const h = hero(),
      P = B.plan;
    if (!a.target) a.target = foesOf(h.who)[0];
    gs.pending[h.who] = a;
    h.planTile = { x: P.dest.x, y: P.dest.y };
    P.step = 'wait';
    renderPanel();
    commitAll(h);
  }
  // the AI's picks: the duel AI chooses what to cast and at whom; this decides where to stand for it
  function commitAll(h) {
    const taken = new Set();
    if (h && h.planTile) taken.add(key(h.planTile.x, h.planTile.y));
    const ai = B.units.filter(u => !u.out && !(h && u === h));
    // melee first, so they claim the tiles next to their targets before the casters pick a spot
    ai.sort(
      (a, b) =>
        (isRangedFighter(a.cfg) || !a.cfg.fighter ? 1 : 0) -
        (isRangedFighter(b.cfg) || !b.cfg.fighter ? 1 : 0)
    );
    for (const u of ai) {
      let a;
      try {
        a = elemAIChoose(u.who);
      } catch (e) {
        console.error(e);
        a = { type: 'el', cat: 'pass', ok: true };
      }
      planAI(u, a, taken);
      gs.pending[u.who] = a;
    }
    reveal();
  }
  function planAI(u, a, taken) {
    const r = reach(u, taken),
      tiles = [...r.values()];
    const foes = B.units.filter(f => !f.out && f.team !== u.team);
    const meleeFoes = foes.filter(f => f.cfg.fighter && !isRangedFighter(f.cfg));
    const threat = t => meleeFoes.filter(f => cheb(t.x, t.y, f.tx, f.ty) <= 1).length;
    const keepsAway = !(u.cfg.fighter && !isRangedFighter(u.cfg)); // casters and archers don't want company
    let pick = null;
    const best = (list, score) => {
      let b = null,
        bs = 1e9;
      for (const t of list) {
        const s = score(t);
        if (s < bs) {
          bs = s;
          b = t;
        }
      }
      return b;
    };
    if (needsTarget(u.who, a)) {
      let tgt = unitOf(a.target);
      const okFor = f => tiles.filter(t => canHit(u, a, f, t.x, t.y));
      let ok = tgt && !tgt.out ? okFor(tgt) : [];
      if (!ok.length) {
        // can't reach that one this round: the nearest foe it can reach instead
        const alt = foes
          .slice()
          .sort((p, q) => dist(u.tx, u.ty, p.tx, p.ty) - dist(u.tx, u.ty, q.tx, q.ty))
          .find(f => okFor(f).length);
        if (alt) {
          tgt = alt;
          a.target = alt.who;
          a.minion = undefined;
          ok = okFor(alt);
        }
      }
      if (ok.length) pick = best(ok, t => t.d * 0.4 + (keepsAway ? threat(t) * 3 : 0) - (keepsAway ? 0 : 0));
      else {
        // nobody in reach: close in (a fighter raises its guard as it comes; a caster gathers mana)
        const near = tgt || foes[0];
        if (near) pick = best(tiles, t => dist(t.x, t.y, near.tx, near.ty) + (keepsAway ? threat(t) * 3 : 0));
        if (a.act) Object.assign(a, { cat: 'protect', act: 'guard', target: a.target });
        else if (canMeditate(u.who)) Object.assign(a, { cat: 'meditate', act: undefined, ok: true });
        else Object.assign(a, { cat: 'pass', ok: true });
      }
    } else {
      // a ward, a Guard, Meditate: casters step back from blades; fighters step up
      const near = foes
        .slice()
        .sort((p, q) => dist(u.tx, u.ty, p.tx, p.ty) - dist(u.tx, u.ty, q.tx, q.ty))[0];
      if (keepsAway) pick = best(tiles, t => threat(t) * 3 + t.d * 0.3);
      else if (near) pick = best(tiles, t => Math.max(0, cheb(t.x, t.y, near.tx, near.ty) - 1) + t.d * 0.1);
      if (a.ally && a.ally !== u.who) {
        const al = unitOf(a.ally);
        if (!al || dist((pick || u).x, (pick || u).y, al.tx, al.ty) > SPELL_R) a.ally = u.who;
      }
    }
    pick = pick || { x: u.tx, y: u.ty };
    u.planTile = { x: pick.x, y: pick.y };
    u.planPath = pathTo(r, pick.x, pick.y);
    taken.add(key(pick.x, pick.y));
  }

  // ── reveal, move, resolve ──
  function reveal() {
    B.phase = 'reveal';
    B.focus = { wide: true };
    B.intents = {};
    for (const u of B.units) {
      if (u.out) continue;
      const a = gs.pending[u.who];
      if (!a) continue;
      const d = describeElemAction(a, u.who);
      B.intents[u.who] = {
        icon: d.icon,
        name: d.name,
        target: needsTarget(u.who, a) ? a.target : a.ally || null
      };
    }
    renderPanel();
    later(1300, startMoves);
  }
  function startMoves() {
    if (!B) return;
    B.phase = 'move';
    const h = hero();
    for (const u of B.units) {
      if (u.out || !u.planTile) continue;
      if (u === h && B.plan && B.plan.reach) u.path = pathTo(B.plan.reach, u.planTile.x, u.planTile.y);
      else u.path = u.planPath || [];
      u.planPath = null;
    }
    renderPanel();
  }
  function movesDone() {
    for (const u of B.units) {
      if (u.out || !u.planTile) continue;
      u.tx = u.planTile.x;
      u.ty = u.planTile.y;
    }
    faceFoes();
    // reach is checked now everyone has moved: whoever is out of reach loses that pick
    B.whiffs = [];
    for (const u of B.units) {
      if (u.out) continue;
      const a = gs.pending[u.who];
      if (!a) continue;
      if (needsTarget(u.who, a)) {
        const t = unitOf(a.target);
        if (t && !t.out && !canHit(u, a, t)) {
          B.whiffs.push({ who: u.who, t: a.act ? '💨 Out of reach' : '🚫 No clear shot' });
          gs.pending[u.who] = { type: 'el', cat: 'pass', ok: true };
        }
      } else if (a.ally && a.ally !== u.who) {
        const al = unitOf(a.ally);
        if (!al || al.out || dist(u.tx, u.ty, al.tx, al.ty) > SPELL_R) a.ally = u.who;
      }
    }
    resolve();
  }
  function resolve() {
    B.phase = 'resolve';
    B.intents = null;
    B.events = [];
    B.capturing = true;
    simMode = true;
    try {
      resolveSimRound();
    } catch (e) {
      console.error(e);
    }
    simMode = false;
    B.capturing = false;
    gs.floats = [];
    gs.parts = [];
    [
      'beams',
      'manaBurnFires',
      'shadowCircles',
      'darkRituals',
      'wardUnravels',
      'siphons',
      'fireballs',
      'explosions',
      'iceCrystals',
      'iceShards',
      'boulders',
      'storms',
      'elemFx',
      'counterArcs'
    ].forEach(k => (gs[k] = []));
    gs.quake = null;
    B.queue = (B.whiffs || []).map(w => ({ type: 'whiff', who: w.who, t: w.t })).concat(B.events);
    renderPanel();
    playNext();
  }
  function playNext() {
    if (!B) return;
    const ev = B.queue.shift();
    if (!ev) {
      roundOver();
      return;
    }
    const ms = playEvent(ev);
    later(ms, playNext);
  }
  function later(ms, fn) {
    const id = B;
    setTimeout(
      () => {
        if (B && B === id) fn();
      },
      ms / (B ? B.speed : 1)
    );
  }
  // one pick's playback: the caster's gesture, a bolt or a lunge, then the numbers where they landed
  function playEvent(ev) {
    if (ev.type === 'whiff') {
      B.focus = { u: unitOf(ev.who) };
      float(ev.who, ev.t, '#c8c0b0');
      return 700;
    }
    if (ev.type === 'tick') {
      B.focus = { wide: true };
      if (!ev.floats.length) {
        applySnap(ev.after);
        return 0;
      }
      ev.floats.forEach((f, i) => setTimeout(() => B && float(f.who, f.t, f.col), i * 90));
      applySnap(ev.after);
      deaths(ev);
      return 900;
    }
    const u = unitOf(ev.who),
      a = ev.a;
    if (!u) return 0;
    {
      const tw = a.target && needsTarget(ev.who, a) ? unitOf(a.target) : a.ally ? unitOf(a.ally) : null;
      B.focus = { u, v: tw && tw !== u && dist(u.tx, u.ty, tw.tx, tw.ty) < 9 ? tw : null };
    }
    const changed = PLAYERS.filter(
      w => ev.after[w].hp !== ev.before[w].hp || ev.after[w].ward !== ev.before[w].ward
    );
    const hitWho = changed.filter(w => w !== ev.who && unitOf(w) && unitOf(w).team !== u.team);
    const floatsOn = [...new Set(ev.floats.map(f => f.who))];
    let victims = hitWho.length ? hitWho : floatsOn.filter(w => w !== ev.who);
    if (!victims.length && a.target && needsTarget(ev.who, a) && a.outcome === 'cast') victims = [a.target];
    const land = () => {
      if (!B) return;
      ev.floats.forEach((f, i) => setTimeout(() => B && float(f.who, f.t, f.col), i * 110));
      applySnap(ev.after);
      victims.forEach(w => {
        const v = unitOf(w);
        if (v) v.flash = 1;
      });
      deaths(ev);
    };
    u.cast = 1;
    if (a.outcome && a.outcome !== 'cast') {
      land();
      return 700;
    }
    if (a.cat === 'pass' || a.cat === 'meditate') {
      if (a.cat === 'meditate') sparkle(u, '#7fb8ff', 14);
      land();
      return a.cat === 'meditate' ? 600 : 250;
    }
    if (a.act === 'guard') {
      sparkle(u, '#e8e0d0', 8);
      land();
      return 450;
    }
    const el = a.act
      ? u.cfg.echo || 'phys'
      : a.skin
        ? 'earth'
        : a.cat === 'dispel'
          ? a.self
            ? 'dispel'
            : 'dispel'
          : a.elem || 'arcane';
    if (a.act && (a.act === 'attack' || a.act === 'grapple') && !isRangedFighter(u.cfg)) {
      const t = unitOf(victims[0] || a.target);
      if (t) {
        u.lunge = { tx: t.x, ty: t.y, t: 0 };
        later(220, () => {
          burst(t, '#ffffff', 10);
          land();
        });
        return 700;
      }
    }
    if (a.cat === 'protect' && !a.act) {
      const who = a.ally && a.ally !== ev.who ? a.ally : ev.who,
        t = unitOf(who) || u;
      if (t !== u) bolt(u, t, el, () => {});
      later(t !== u ? 380 : 0, () => {
        ring(t, ELEM_COL[el] || '#9cf', 1);
        land();
      });
      return 800;
    }
    if (a.self) {
      sparkle(u, ELEM_COL.dispel, 14);
      land();
      return 700;
    }
    // a strike, a dispel or a curse: a bolt to each victim
    const ts = victims.map(unitOf).filter(Boolean);
    if (!ts.length) {
      land();
      return 500;
    }
    const kind = a.act ? (u.cfg.trait === 'ranged' ? 'arrow' : el) : a.cat === 'dispel' ? 'dispel' : el;
    let landed = false;
    ts.forEach((t, i) =>
      bolt(
        u,
        t,
        kind,
        () => {
          burst(t, ELEM_COL[el] || '#fff', kind === 'arrow' ? 5 : 16);
          if (!landed) {
            landed = true;
            land();
          }
        },
        i * 60
      )
    );
    return 950;
  }
  function applySnap(s) {
    for (const w of PLAYERS) {
      const u = unitOf(w);
      if (!u || !s[w]) continue;
      u.disp = { hp: Math.max(0, s[w].hp), max: s[w].max, ward: s[w].ward, mana: s[w].mana };
    }
  }
  function deaths(ev) {
    for (const w of PLAYERS) {
      const u = unitOf(w);
      if (u && !u.out && ev.after[w].hp <= 0) {
        u.out = true;
        u.deadT = 0.001;
        float(w, '☠ ' + u.name + ' is down!', '#ff7788', 15);
      }
    }
  }
  function roundOver() {
    // trust the engine at the end of the round (a heal may have brought someone back up before the KO check)
    for (const u of B.units) {
      const st = gs[u.who];
      u.disp = { hp: Math.max(0, st.hp), max: st.maxHp, ward: wardTotal(st), mana: st.mana };
      if (st.out && !u.out) {
        u.out = true;
        u.deadT = 0.001;
      }
      if (!st.out && u.out && st.hp > 0) {
        u.out = false;
        u.deadT = 0;
      }
    }
    B.round = gs.round;
    const teams = [...new Set(B.units.filter(u => !u.out).map(u => u.team))];
    if (gameEnded || teams.length <= 1 || B.round > MAX_ROUNDS) {
      finish(teams.length === 1 ? teams[0] : null);
      return;
    }
    later(500, startPlan);
  }
  function finish(team) {
    B.phase = 'end';
    B.focus = { wide: true };
    const h = hero(),
      won = team === (h ? h.team : 'A');
    banner(won ? 'Victory!' : team ? 'Defeat' : 'The fight breaks off', 3000);
    renderPanel(won);
  }
  FB.leave = function () {
    if (!B) return;
    const h = hero(),
      teams = [...new Set(B.units.filter(u => !u.out).map(u => u.team))];
    const won = teams.length === 1 && h && teams[0] === h.team;
    const res = {
      won,
      heroHp: h ? Math.max(won ? 1 : 0, gs[h.who].hp) : 0,
      units: B.units.map(u => ({ key: u.key, team: u.team, out: u.out, hp: gs[u.who].hp, tag: u.tag })),
      rounds: B.round - 1
    };
    const cb = B.o.onEnd;
    close();
    cb && cb(res);
  };
  function close() {
    removeWrappers();
    battleRunning = false;
    gameEnded = false;
    multiMode = B.wasMulti;
    setupSeats(null);
    if (B.panel) B.panel.remove();
    B = null;
    api.scene(null);
  }
  FB.abort = () => B && close();

  // ── on-map effects ──
  function float(who, text, col, size) {
    const u = unitOf(who);
    if (!u) return;
    const n = B.floats.filter(f => f.u === u && f.life > 0.6).length;
    B.floats.push({ u, text, col: col || '#fff', size: size || 14, life: 1, dy: n * 16 });
  }
  function bolt(from, to, kind, cb, delay) {
    const s = chest(from),
      e = chest(to);
    const ms = kind === 'lightning' ? 160 : kind === 'arrow' ? 300 : kind === 'earth' ? 520 : 440;
    B.fx.push({
      type: 'bolt',
      kind,
      sx: s.x,
      sy: s.y,
      ex: e.x,
      ey: e.y,
      t: -(delay || 0) / 1000,
      dur: ms / 1000,
      cb,
      arc: kind === 'earth' ? 70 : kind === 'arrow' ? 18 : kind === 'arcane' ? 40 : 10
    });
  }
  function ring(u, col, big) {
    B.fx.push({ type: 'ring', u, col, t: 0, dur: 0.7, big });
  }
  function burst(u, col, n) {
    const c = chest(u);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        s = 40 + Math.random() * 120;
      B.parts.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        life: 1,
        col,
        r: 2 + Math.random() * 2.5
      });
    }
  }
  function sparkle(u, col, n) {
    for (let i = 0; i < n; i++)
      B.parts.push({
        x: u.x + (Math.random() - 0.5) * 30,
        y: u.y - Math.random() * u.h,
        vx: (Math.random() - 0.5) * 20,
        vy: -30 - Math.random() * 40,
        life: 1,
        col,
        r: 1.5 + Math.random() * 2
      });
  }
  function banner(text, ms) {
    B.banner = { text, t: 0, dur: (ms || 1500) / 1000 };
  }
  function say(t) {
    B.msg = t;
    if (B.panel) renderPanel();
  }

  // ── the scene Explore runs (setScene): update, the actors in its y-sort, the overlay, the camera, taps ──
  const sceneObj = {
    update(dt) {
      if (!B) return;
      const sp = dt * B.speed;
      B.t += dt;
      const h = hero();
      let moving = false;
      for (const u of B.units) {
        if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 3);
        if (u.cast > 0) u.cast = Math.max(0, u.cast - dt * 2);
        if (u.deadT > 0 && u.deadT < 1) u.deadT = Math.min(1, u.deadT + dt * 2);
        if (u.lunge) {
          u.lunge.t += sp * 2.4;
          if (u.lunge.t >= 1) u.lunge = null;
        }
        if (B.phase === 'move' && u.path && u.path.length) {
          moving = true;
          const n = u.path[0],
            f = feet(n.x, n.y),
            dx = f.x - u.x,
            dy = f.y - u.y,
            d = Math.hypot(dx, dy),
            step = 230 * sp;
          if (Math.abs(dx) > 2) u.face = dx > 0 ? 1 : -1;
          u.walk += sp * 12;
          if (d <= step) {
            u.x = f.x;
            u.y = f.y;
            u.path.shift();
          } else {
            u.x += (dx / d) * step;
            u.y += (dy / d) * step;
          }
          u.moving = true;
        } else u.moving = false;
      }
      if (B.phase === 'move' && !moving) {
        B.phase = 'resolving';
        movesDone();
      }
      const fo = focusNow();
      if (!B.cam) B.cam = { x: fo.x, y: fo.y };
      const kc = Math.min(1, dt * 3);
      B.cam.x += (fo.x - B.cam.x) * kc;
      B.cam.y += (fo.y - B.cam.y) * kc;
      if (h)
        api.placeHero(
          h.out ? null : { x: h.x + lungeOff(h).x, y: h.y + lungeOff(h).y, face: h.face, moving: h.moving }
        );
      for (const f of B.fx) {
        f.t += sp;
        if (f.type === 'bolt' && f.t >= f.dur && f.cb) {
          const cb = f.cb;
          f.cb = null;
          cb();
        }
      }
      B.fx = B.fx.filter(f => f.t < f.dur + 0.05);
      for (const p of B.parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 160 * dt;
        p.life -= dt * 1.4;
      }
      B.parts = B.parts.filter(p => p.life > 0);
      for (const f of B.floats) f.life -= dt * 0.55;
      B.floats = B.floats.filter(f => f.life > 0);
      if (B.banner) {
        B.banner.t += dt;
        if (B.banner.t > B.banner.dur) B.banner = null;
      }
    },
    actors() {
      if (!B) return [];
      const out = [];
      for (const u of B.units) {
        out.push({ y: u.y - 0.5, draw: (c, t) => drawRing(c, u, t) });
        if (!u.hero || u.out) out.push({ y: u.y, draw: (c, t) => drawUnit(c, u, t) });
      }
      return out;
    },
    over(c, t, view) {
      if (B) drawOver(c, t, view);
    },
    // the camera follows the action (B.focus, eased in update): you while you plan, the whole field as the
    // picks are revealed and everyone moves, each caster and their target as the round plays out
    cam(vw, vh, baseZoom) {
      if (!B || !B.cam) return null;
      const ph = B.panel ? B.panel.offsetHeight || 0 : 0,
        Tw = T();
      const span = B.focus && B.focus.wide ? 13 : 9; // tiles across
      let z = Math.min(vw / (span * Tw), (vh - ph) / (span * 0.62 * Tw));
      z = Math.max(baseZoom * 0.72, Math.min(baseZoom * 1.05, z));
      return { x: B.cam.x, y: B.cam.y + ph / 2 / z, zoom: z };
    },
    holdPan() {
      return !!(B && B.phase === 'plan'); // look around while you plan; it eases back once the round plays
    },
    tap(wx, wy) {
      if (!B || wx == null) return;
      onTap(wx, wy);
    },
    skip() {
      if (B && B.phase !== 'plan' && B.phase !== 'end') B.speed = B.speed >= 3 ? 1 : 3;
    }
  };
  function focusNow() {
    const h = hero();
    if (B.focus && B.focus.u) {
      const a = B.focus.u,
        b = B.focus.v || a;
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 30 };
    }
    if (B.phase === 'plan' && h && !h.out && B.plan) {
      const f = feet(B.plan.dest.x, B.plan.dest.y);
      return { x: (h.x + f.x) / 2, y: (h.y + f.y) / 2 - 30 };
    }
    const live = B.units.filter(u => !u.out);
    let x = 0,
      y = 0;
    for (const u of live) {
      x += u.x;
      y += u.y;
    }
    return live.length ? { x: x / live.length, y: y / live.length - 30 } : { x: h.x, y: h.y };
  }
  function lungeOff(u) {
    if (!u.lunge) return { x: 0, y: 0 };
    const k = Math.sin(Math.min(1, u.lunge.t) * Math.PI) * 0.45;
    return { x: (u.lunge.tx - u.x) * k, y: (u.lunge.ty - u.y) * k };
  }
  function drawRing(c, u, t) {
    if (u.out && u.deadT >= 1) return;
    const col = TEAM_COL[u.team] || '#fff',
      o = lungeOff(u);
    c.save();
    c.globalAlpha = u.out ? 0.3 * (1 - u.deadT) : 0.85;
    c.strokeStyle = col;
    c.lineWidth = u.hero ? 3 : 2;
    c.beginPath();
    c.ellipse(u.x + o.x, u.y - 2 + o.y, 20, 7.5, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha *= 0.25;
    c.fillStyle = col;
    c.fill();
    c.restore();
  }
  function drawUnit(c, u, t) {
    const img = u.img;
    if (!img || !img.complete || !img.naturalWidth) return;
    const sheet = img.naturalWidth === 192 && img.naturalHeight === 320,
      sw = sheet ? 48 : img.naturalWidth,
      sh = sheet ? 64 : img.naturalHeight;
    const h = u.h,
      w = ((h * sw) / sh) * (u.cfg.spriteWidth || 1),
      o = lungeOff(u);
    const bob = u.moving ? Math.abs(Math.sin(u.walk)) * 3 : Math.sin(t / 520 + u.tx) * 0.8;
    c.save();
    c.translate(u.x + o.x, u.y + o.y - (u.out ? 0 : bob));
    if (u.out) {
      c.globalAlpha = 1 - u.deadT * 0.55;
      c.rotate((u.face > 0 ? -1 : 1) * u.deadT * 1.35);
      c.filter = 'grayscale(0.7) brightness(0.75)';
    } else if (u.cfg.echo) c.globalAlpha = 0.88 + 0.12 * Math.sin(t / 180 + u.ty);
    const flip = sheet ? u.face > 0 : u.face < 0;
    if (flip) c.scale(-1, 1);
    if (sheet) c.imageSmoothingEnabled = false;
    c.drawImage(img, 0, 0, sw, sh, -w / 2, -h, w, h);
    if (u.flash > 0 && !u.out) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = u.flash * 0.6;
      c.drawImage(img, 0, 0, sw, sh, -w / 2, -h, w, h);
    }
    c.restore();
  }
  function drawOver(c, t, view) {
    const P = B.plan,
      h = hero(),
      Tw = T();
    // the tiles you can move to, and where you'll stand
    if (B.phase === 'plan' && P && P.step === 'move') {
      c.save();
      const pulse = 0.75 + 0.25 * Math.sin(t / 300);
      if (!P.shots) P.shots = shotTiles(h, P.reach);
      for (const n of P.reach.values()) {
        c.fillStyle = `rgba(95,176,255,${0.26 * pulse})`;
        c.fillRect(n.x * Tw + 3, n.y * Tw + 3, Tw - 6, Tw - 6);
        c.strokeStyle = `rgba(160,210,255,${0.55 * pulse})`;
        c.lineWidth = 1.5;
        c.strokeRect(n.x * Tw + 3, n.y * Tw + 3, Tw - 6, Tw - 6);
      }
      for (const n of P.reach.values())
        if (P.shots.has(key(n.x, n.y))) {
          c.fillStyle = '#ff6e5a';
          c.strokeStyle = 'rgba(20,10,10,0.8)';
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(n.x * Tw + Tw - 13, n.y * Tw + 13, 6, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      c.restore();
    }
    if (B.phase === 'plan' && P && P.dest && h && !h.out) {
      const f = feet(P.dest.x, P.dest.y);
      c.save();
      c.strokeStyle = '#ffd866';
      c.lineWidth = 2.5;
      c.setLineDash([6, 4]);
      c.beginPath();
      c.ellipse(f.x, f.y - 2, 22, 9, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      if (P.dest.x !== h.tx || P.dest.y !== h.ty) {
        const path = pathTo(P.reach, P.dest.x, P.dest.y);
        c.strokeStyle = 'rgba(255,216,102,0.7)';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(h.x, h.y - 4);
        path.forEach(p => {
          const q = feet(p.x, p.y);
          c.lineTo(q.x, q.y - 4);
        });
        c.stroke();
      }
      // the reach of what you're about to cast, from where you'll stand
      if (P.step === 'target' || P.step === 'ally') {
        const R = P.step === 'ally' ? SPELL_R : reachOf(h, P.action);
        c.strokeStyle = 'rgba(255,216,102,0.35)';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(f.x, f.y, (R + 0.5) * Tw, (R + 0.5) * Tw * 0.9, 0, 0, Math.PI * 2);
        c.stroke();
        const ok = validTargets(),
          pulse = 0.6 + 0.4 * Math.sin(t / 160);
        for (const u of ok) {
          c.strokeStyle = P.step === 'ally' ? `rgba(120,255,160,${pulse})` : `rgba(255,90,80,${pulse})`;
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(u.x, u.y - 2, 26, 10, 0, 0, Math.PI * 2);
          c.stroke();
          if (P.action && hitsAllFoes(h.who, P.action) && P.step === 'target') {
            c.strokeStyle = `rgba(255,140,60,${pulse * 0.5})`;
            c.beginPath();
            c.ellipse(u.x, u.y, AOE_R * Tw, AOE_R * Tw * 0.8, 0, 0, Math.PI * 2);
            c.stroke();
          }
        }
        // foes you can see but not reach, crossed
        for (const u of B.units)
          if (!u.out && u.team !== h.team && !ok.includes(u) && P.step === 'target') {
            c.strokeStyle = 'rgba(200,200,200,0.4)';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(u.x - 8, u.y - u.h - 22);
            c.lineTo(u.x + 8, u.y - u.h - 8);
            c.moveTo(u.x + 8, u.y - u.h - 22);
            c.lineTo(u.x - 8, u.y - u.h - 8);
            c.stroke();
          }
      }
      c.restore();
    }
    // where everyone else is going (after the reveal)
    if (B.phase === 'reveal')
      for (const u of B.units) {
        if (u.out || !u.planTile || (u.planTile.x === u.tx && u.planTile.y === u.ty)) continue;
        const f = feet(u.planTile.x, u.planTile.y);
        c.save();
        c.strokeStyle = TEAM_COL[u.team];
        c.globalAlpha = 0.6;
        c.lineWidth = 2;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(u.x, u.y - 3);
        c.lineTo(f.x, f.y - 3);
        c.stroke();
        c.restore();
      }
    // bolts
    for (const f of B.fx) {
      if (f.type === 'bolt') drawBolt(c, f, t);
      else if (f.type === 'ring' && f.t >= 0) {
        const k = f.t / f.dur,
          ch = chest(f.u);
        c.save();
        c.globalAlpha = 1 - k;
        c.strokeStyle = f.col;
        c.lineWidth = 3;
        c.shadowColor = f.col;
        c.shadowBlur = 12;
        c.beginPath();
        c.ellipse(ch.x, ch.y, 18 + k * 18, 26 + k * 22, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }
    for (const p of B.parts) {
      c.globalAlpha = Math.max(0, p.life);
      c.fillStyle = p.col;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    // bars, wards and intents over every head
    const s = 1 / Math.max(0.6, view.zoom); // keep the labels a steady size on screen
    for (const u of B.units) {
      if (u.out && u.deadT >= 1) continue;
      const o = lungeOff(u),
        x = u.x + o.x,
        top = u.y + o.y - u.h - 8;
      if (u.disp.ward > 0 && !u.out) {
        const wt = gs[u.who].shieldType,
          col = ELEM_COL[wt] || '#88bbff',
          ch = u.y + o.y - u.h * 0.5;
        c.save();
        c.globalAlpha = 0.22 + 0.08 * Math.sin(t / 400 + u.tx);
        c.strokeStyle = col;
        c.lineWidth = 2.5;
        c.shadowColor = col;
        c.shadowBlur = 10;
        c.beginPath();
        c.ellipse(x, ch, u.h * 0.36, u.h * 0.58, 0, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha *= 0.35;
        c.fillStyle = col;
        c.fill();
        c.restore();
      }
      drawBars(c, u, x, top, s);
      if (B.intents && B.intents[u.who]) {
        const it = B.intents[u.who];
        c.save();
        c.font = `${Math.round(18 * s)}px sans-serif`;
        c.textAlign = 'center';
        c.fillStyle = 'rgba(14,10,30,0.82)';
        const w = c.measureText(it.icon).width + 10 * s;
        c.fillRect(x - w / 2, top - 44 * s, w, 24 * s);
        c.fillStyle = '#fff';
        c.fillText(it.icon, x, top - 26 * s);
        c.restore();
        if (it.target && it.target !== u.who) {
          const tg = unitOf(it.target);
          if (tg && !tg.out) {
            c.save();
            c.strokeStyle = TEAM_COL[u.team];
            c.globalAlpha = 0.45;
            c.lineWidth = 1.5;
            c.setLineDash([2, 5]);
            c.beginPath();
            c.moveTo(x, u.y - u.h * 0.6);
            c.lineTo(tg.x, tg.y - tg.h * 0.6);
            c.stroke();
            c.restore();
          }
        }
      }
    }
    // floats
    for (const f of B.floats) {
      const u = f.u,
        k = 1 - f.life;
      c.save();
      c.globalAlpha = Math.min(1, f.life * 2.2);
      c.font = `bold ${Math.round(f.size * s)}px Cinzel, serif`;
      c.textAlign = 'center';
      c.lineWidth = 3.5 * s;
      c.strokeStyle = 'rgba(10,6,20,0.9)';
      c.fillStyle = f.col;
      const y = u.y - u.h - 34 * s - f.dy * s - k * 46 * s;
      c.strokeText(f.text, u.x, y);
      c.fillText(f.text, u.x, y);
      c.restore();
    }
    // the banner
    if (B.banner) {
      const b = B.banner,
        k = b.t / b.dur,
        a = Math.min(1, b.t * 4, (1 - k) * 4);
      c.save();
      c.globalAlpha = Math.max(0, a);
      c.font = `bold ${Math.round(30 * s)}px Cinzel, serif`;
      c.textAlign = 'center';
      c.lineWidth = 6 * s;
      c.strokeStyle = 'rgba(10,6,20,0.9)';
      c.fillStyle = '#f0cc6a';
      const y = view.y + view.h * 0.2;
      c.strokeText(b.text, view.x + view.w / 2, y);
      c.fillText(b.text, view.x + view.w / 2, y);
      c.restore();
    }
  }
  function drawBars(c, u, x, top, s) {
    const d = u.disp,
      w = 44 * s,
      hh = 5 * s;
    c.save();
    c.fillStyle = 'rgba(10,6,20,0.8)';
    c.fillRect(x - w / 2 - 1, top - hh - 1, w + 2, hh + 2);
    const k = Math.max(0, Math.min(1, d.hp / d.max));
    c.fillStyle = k > 0.5 ? '#5ad16a' : k > 0.25 ? '#e8c040' : '#e85040';
    c.fillRect(x - w / 2, top - hh, w * k, hh);
    c.fillStyle = TEAM_COL[u.team];
    c.fillRect(x - w / 2 - 1, top - hh - 1, 3 * s, hh + 2);
    if (d.ward > 0) {
      c.fillStyle = 'rgba(120,190,255,0.95)';
      const kw = Math.min(1, d.ward / d.max);
      c.fillRect(x - w / 2, top - hh - 4 * s, w * kw, 3 * s);
    }
    c.font = `bold ${Math.round(10 * s)}px sans-serif`;
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.strokeStyle = 'rgba(10,6,20,0.85)';
    c.lineWidth = 2.5 * s;
    const lab = d.hp + (d.ward > 0 ? '  🛡' + d.ward : '') + (u.cfg.fighter ? '' : '  ✦' + d.mana);
    c.strokeText(lab, x, top - hh - 6 * s);
    c.fillText(lab, x, top - hh - 6 * s);
    c.restore();
  }
  function drawBolt(c, f, t) {
    if (f.t < 0) return;
    const k = Math.min(1, f.t / f.dur),
      x = f.sx + (f.ex - f.sx) * k,
      y = f.sy + (f.ey - f.sy) * k - Math.sin(k * Math.PI) * f.arc;
    const col = ELEM_COL[f.kind] || '#fff';
    c.save();
    c.shadowColor = col;
    c.shadowBlur = 16;
    if (f.kind === 'lightning') {
      c.strokeStyle = '#fffbd0';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(f.sx, f.sy);
      const n = 7;
      for (let i = 1; i < n; i++) {
        const q = (i / n) * k;
        c.lineTo(
          f.sx + (f.ex - f.sx) * q + (Math.random() - 0.5) * 18,
          f.sy + (f.ey - f.sy) * q + (Math.random() - 0.5) * 18
        );
      }
      c.lineTo(x, y);
      c.stroke();
    } else if (f.kind === 'arrow') {
      const q = Math.max(0, k - 0.04),
        px = f.sx + (f.ex - f.sx) * q,
        py = f.sy + (f.ey - f.sy) * q - Math.sin(q * Math.PI) * f.arc;
      c.translate(x, y);
      c.rotate(Math.atan2(y - py, x - px));
      c.strokeStyle = '#e8dcc0';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-14, 0);
      c.lineTo(6, 0);
      c.stroke();
    } else if (f.kind === 'phys') {
      // nothing to draw in flight
    } else {
      const r = f.kind === 'earth' ? 9 : f.kind === 'dispel' ? 5 : 7;
      // a short trail
      for (let i = 4; i >= 0; i--) {
        const q = Math.max(0, k - i * 0.05),
          tx = f.sx + (f.ex - f.sx) * q,
          ty = f.sy + (f.ey - f.sy) * q - Math.sin(q * Math.PI) * f.arc;
        c.globalAlpha = 0.18 * (5 - i);
        c.fillStyle = col;
        c.beginPath();
        c.arc(tx, ty, r * (1 - i * 0.12), 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = f.kind === 'earth' ? '#8a6a44' : '#ffffff';
      c.beginPath();
      c.arc(x, y, r * 0.55, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  // ── taps on the map ──
  function onTap(wx, wy) {
    const tx = Math.floor(wx / T()),
      ty = Math.floor((wy - T() * 0.2) / T());
    // who's there? (sprites stand above their tile: a tap on one picks them)
    let tapped = null;
    for (const u of B.units) {
      if (u.out) continue;
      if (Math.abs(wx - u.x) < 22 && wy < u.y + 8 && wy > u.y - u.h) tapped = u;
    }
    const P = B.plan;
    if (B.phase === 'plan' && P) {
      if ((P.step === 'target' || P.step === 'ally') && tapped) {
        if (!validTargets().includes(tapped)) {
          say(P.step === 'ally' ? 'Too far to reach them.' : "You can't reach them from there.");
          return;
        }
        if (P.step === 'ally') P.action.ally = tapped.who;
        else P.action.target = tapped.who;
        castThen(P.action);
        return;
      }
      if (P.step === 'move') {
        const n = P.reach.get(key(tx, ty));
        if (n) {
          P.dest = { x: tx, y: ty };
          P.step = 'act';
          renderPanel();
          return;
        }
      }
    }
    if (tapped) info(tapped);
  }
  function info(u) {
    const st = gs[u.who],
      eff = (st.effects || [])
        .filter(e => e.kind !== 'minion')
        .map(e => (e.icon || '') + ' ' + (e.name || e.id))
        .join(', ');
    const bodies = bodiesOf(st).length;
    const team = u.team === hero().team ? 'with you' : 'against you';
    say(
      `${u.name} (${team}): ❤ ${st.hp}/${st.maxHp}` +
        (hasWard(st) ? ` · 🛡 ${wardLabel(st)}` : '') +
        (u.cfg.fighter ? '' : ` · ✦ ${st.mana} mana`) +
        (bodies ? ` · ${bodies} minion${bodies > 1 ? 's' : ''}` : '') +
        (eff ? ` · ${eff}` : '') +
        (u.cfg.desc && u.cfg.fighter ? '. ' + u.cfg.desc.split('. ')[0] + '.' : '')
    );
  }

  // ── the panel along the bottom: what to do now ──
  function buildPanel() {
    const p = document.createElement('div');
    p.id = 'fb-panel';
    p.addEventListener('pointerdown', e => e.stopPropagation());
    p.addEventListener('click', onPanelClick);
    const root = api.root();
    root.insertBefore(p, root.querySelector('.ex-say')); // under the dialog box, so help and talk show over it
    B.panel = p;
  }
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function btn(id, label, opts = {}) {
    return `<button class="fb-b${opts.cls ? ' ' + opts.cls : ''}" data-b="${id}"${opts.dis ? ' disabled' : ''}${opts.title ? ` title="${esc(opts.title)}"` : ''}>${label}</button>`;
  }
  function renderPanel(won) {
    if (!B || !B.panel) return;
    const P = B.plan,
      h = hero(),
      st = h && gs[h.who];
    let head = `<div class="fb-head"><span class="fb-round">Round ${B.round}</span>`;
    if (st)
      head += `<span class="fb-me">❤ ${Math.max(0, st.hp)}/${st.maxHp}${hasWard(st) ? ' · 🛡 ' + wardTotal(st) : ''} · ✦ ${st.mana} mana</span>`;
    head += `<span class="fb-tools">${btn('quick', B.quick ? '⚡ Quick cast' : '✋ Weave glyphs', { cls: 'fb-small', title: 'Cast with the glyph minigames, or without (trial)' })}${btn('speed', B.speed > 1 ? '⏩ ×3' : '▶ ×1', { cls: 'fb-small' })}${btn('help', 'ⓘ', { cls: 'fb-small' })}</span></div>`;
    let body = '';
    if (B.phase === 'end') {
      body = `<div class="fb-msg">${won ? 'The street is yours.' : h && h.out ? 'You fall in the street.' : 'It ends.'}</div>${btn('leave', '⟶ Back to the map', { cls: 'fb-go' })}`;
    } else if (B.phase === 'intro') body = `<div class="fb-msg">${esc(B.msg || '')}</div>`;
    else if (B.phase !== 'plan' || !P) {
      const what = {
        reveal: 'Picks revealed…',
        move: 'Everyone moves…',
        resolve: 'The round plays out…',
        resolving: 'The round plays out…'
      }[B.phase];
      body = `<div class="fb-msg">${h && h.out ? "You're down. Your side fights on… " : ''}${what || ''} <span class="fb-dim">(tap ⏩ to hurry)</span></div>`;
    } else if (P.step === 'move') {
      body = `<div class="fb-msg">${esc(B.msg || '')}<br><b>Move:</b> tap a blue tile to step there (up to ${MOVE}), or stay. A red dot: a foe is in spell reach from there.</div>${btn('stay', '⏺ Stay here', { cls: 'fb-go' })}`;
      B.msg = '';
    } else if (P.step === 'act') body = actButtons(h);
    else if (P.step === 'elem') body = elemButtons(h);
    else if (P.step === 'target' || P.step === 'ally') {
      const n = validTargets().length;
      body =
        `<div class="fb-msg">${esc(B.msg || '')}${B.msg ? '<br>' : ''}<b>${P.step === 'ally' ? 'Who gets it?' : 'Target:'}</b> ` +
        (n
          ? P.step === 'ally'
            ? 'tap yourself or an ally (green rings).'
            : 'tap a foe in reach (red rings).' +
              (hitsAllFoes(h.who, P.action) ? ' A Greater strike bursts round them.' : '')
          : 'nobody is in reach from there.') +
        `</div>` +
        (P.step === 'ally' ? btn('me', '🙋 Myself', { cls: 'fb-go' }) : '') +
        btn('back', '↩ Back');
      B.msg = '';
    } else if (P.step === 'casting') body = `<div class="fb-msg">Weaving the spell…</div>`;
    else if (P.step === 'wait') body = `<div class="fb-msg">Waiting…</div>`;
    B.panel.innerHTML = head + `<div class="fb-body">${body}</div>`;
  }
  function actButtons(h) {
    const w = h.who,
      st = gs[w];
    const cats = ['damage', 'protect', 'dispel'];
    let s = `<div class="fb-msg">${esc(B.msg || '')}${B.msg ? '<br>' : ''}<b>Your pick</b> (from where you'll stand):</div><div class="fb-row">`;
    for (const c of cats) {
      const C = ELEM_CATS[c],
        dis = !elemCanPick(w, c) || catLocked(w, c) || !anyCast(w, c);
      s += btn('cat:' + c, `${C.icon} ${C.name}`, { cls: 'fb-cat fb-' + c, dis });
    }
    s += btn('meditate', '🧘 Meditate', {
      dis: !canMeditate(w),
      title: '+' + (MEDITATE ? MEDITATE.gain : 3) + ' mana, not two rounds running'
    });
    s += `</div><div class="fb-row">`;
    for (const c of cats) {
      const A = ACTIONS[c];
      s += btn('act:' + c, `${A.icon} ${A.name}`, { cls: 'fb-act', dis: catLocked(w, c) });
    }
    s += btn('back', '↩ Move', {});
    s += `</div>`;
    B.msg = '';
    void st;
    return s;
  }
  function anyCast(w, c) {
    const st = gs[w];
    return ELEMENTS.some(e => {
      const sp = sigAt(w, c, e.id);
      if (!sp && elemForbidden(w, e.id, c)) return false;
      return [1, 2, 3].some(
        t => !ringUnlearnt(w, t) && (sp ? sigCost(w, sp, t) : elemCost(w, c, t, e.id)) <= st.mana
      );
    });
  }
  function elemButtons(h) {
    const w = h.who,
      st = gs[w],
      P = B.plan,
      c = P.cat,
      C = ELEM_CATS[c];
    let s = `<div class="fb-msg"><b>${C.icon} ${C.name}:</b> pick an element and a ring.</div><div class="fb-grid">`;
    for (const e of ELEMENTS) {
      const sp = sigAt(w, c, e.id);
      const banned = !sp && elemForbidden(w, e.id, c);
      s += `<div class="fb-el${banned ? ' fb-off' : ''}" style="--el:${e.col}"><span class="fb-eln">${e.icon} ${sp ? esc(sigName(sp)) : e.name}</span>`;
      for (const t of [1, 2, 3]) {
        const cost = sp ? sigCost(w, sp, t) : elemCost(w, c, t, e.id);
        const dis = banned || ringUnlearnt(w, t) || cost > st.mana || (sp && sigBlocked(w, sp, t));
        s += btn(`el:${e.id}:${t}`, `${['Lesser', 'Normal', 'Greater'][t - 1]} <i>${cost}</i>`, {
          cls: 'fb-ring',
          dis
        });
      }
      s += `</div>`;
    }
    s += `</div><div class="fb-row">`;
    if (c === 'protect') {
      if (WARD_RULES.seals) s += btn('seal', '🔒 Seal Ward', { dis: !canSeal(w) });
      const sk = skinOf(w);
      const k = knownOf(w);
      s += btn('skin', `${sk.icon} ${sk.name} <i>${sk.cost}</i>`, { dis: !canSkin(w) || (k && !k.skin) });
    }
    if (c === 'dispel')
      [1, 2, 3].forEach(t => {
        const cost = elemCost(w, 'dispel', t);
        s += btn('cleanse:' + t, `✨ ${CLEANSE_NAMES[t - 1]} <i>${cost}</i>`, {
          dis: cost > st.mana || cleanseUnlearnt(w, t) || !(st.effects || []).some(e => e.kind === 'curse')
        });
      });
    s += btn('back', '↩ Back') + '</div>';
    return s;
  }
  function onPanelClick(e) {
    const b = e.target.closest('[data-b]');
    if (!b || b.disabled || !B) return;
    const id = b.dataset.b,
      P = B.plan,
      h = hero();
    if (id === 'quick') {
      B.quick = !B.quick;
      renderPanel();
      return;
    }
    if (id === 'speed') {
      B.speed = B.speed > 1 ? 1 : 3;
      renderPanel();
      return;
    }
    if (id === 'help') {
      api.dialog(
        '⚔ Battle in the Streets (trial)',
        'Fights happen where they start, with everyone who is there.\n\n' +
          '• Each round: move up to ' +
          MOVE +
          ' tiles, then pick a Strike, Ward or Dispel (and its ring), an Action or Meditate, then a target. Everyone else picks in secret too.\n\n' +
          "• The picks are revealed together, everyone moves at once, then the picks play out in the duel's order: wards, then dispels, then strikes.\n\n" +
          '• Reach is checked after the moves: spells fly ' +
          SPELL_R +
          ' tiles and need a clear line (houses and walls block it). Attack and Grapple need you next to them; bows reach ' +
          BOW_R +
          ", an Echo's blast " +
          ECHO_R +
          '. A foe can step out of your reach and you lose the pick.\n\n' +
          '• A Greater strike bursts round its target, catching foes within ' +
          AOE_R +
          ' tiles of them. Bunched-up foes are a gift.\n\n' +
          '• Rings: blue you, red Echoes, orange the crew. Several sides can fight at once: everyone else is a foe.\n\n' +
          '• Tap anyone to see their HP, ward and what is on them. ⏩ hurries the playback.'
      );
      return;
    }
    if (id === 'leave') {
      FB.leave();
      return;
    }
    if (!P) return;
    if (id === 'stay') {
      P.dest = { x: h.tx, y: h.ty };
      P.step = 'act';
    } else if (id === 'back') {
      P.step =
        P.step === 'target' || P.step === 'ally'
          ? P.action && (P.action.act || P.action.cat === 'meditate')
            ? 'act'
            : P.cat
              ? 'elem'
              : 'act'
          : P.step === 'elem'
            ? 'act'
            : 'move';
      if (P.step === 'act') P.cat = null;
    } else if (id.startsWith('cat:')) {
      P.cat = id.slice(4);
      P.step = 'elem';
    } else if (id.startsWith('act:')) {
      P.cat = null;
      const c = id.slice(4);
      heroPick({ type: 'el', cat: c, act: ACT_IDS[c], ok: true });
      return;
    } else if (id === 'meditate') {
      heroPick({ type: 'el', cat: 'meditate', ok: true });
      return;
    } else if (id.startsWith('el:')) {
      const [, elem, t] = id.split(':'),
        sp = sigAt(h.who, P.cat, elem);
      heroPick(Object.assign({ type: 'el', cat: P.cat, elem, tier: +t }, sp ? { sig: sp.id } : {}));
      return;
    } else if (id === 'seal') {
      heroPick({ type: 'el', cat: 'protect', self: true, tier: 1, elem: api.homeElem() || 'arcane' });
      return;
    } else if (id === 'skin') {
      heroPick({ type: 'el', cat: 'protect', skin: true, elem: 'earth', tier: 1 });
      return;
    } else if (id.startsWith('cleanse:')) {
      heroPick({ type: 'el', cat: 'dispel', self: true, tier: +id.slice(8) });
      return;
    } else if (id === 'me') {
      P.action.ally = h.who;
      castThen(P.action);
      return;
    }
    renderPanel();
  }

  // ── tests ──
  FB._state = () =>
    B && {
      phase: B.phase,
      round: B.round,
      step: B.plan && B.plan.step,
      units: B.units.map(u => ({
        who: u.who,
        key: u.key,
        team: u.team,
        tx: u.tx,
        ty: u.ty,
        hp: gs[u.who].hp,
        out: u.out
      }))
    };
  FB._speed = s => B && (B.speed = s);
  FB._auto = on => B && (B.auto = on !== false);
  FB._los = (ax, ay, bx, by) => los(ax, ay, bx, by);
  // tap the first unit you could aim at now (tests)
  FB._tapValid = () => {
    if (!B || !B.plan || !/target|ally/.test(B.plan.step)) return false;
    const u = validTargets()[0];
    if (!u) return false;
    onTap(u.x, u.y - u.h / 2);
    return true;
  };
  window.FieldBattle = FB;
})();
