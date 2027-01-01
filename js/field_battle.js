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
// The rules engine is the duel's own (js/duel), and so is everything you see: each round is played live by the
// duel engine (resolveSimRound, with its own timing), and the duel's drawing is pointed at the map. Its
// canvas context (bx) forwards to Explore's while a field battle runs (redirectBx), the duel's geometry
// (seatX, wizFeetY, wizMidY, seatOf) answers with each fighter's place on the map, and its scene size
// (bW / bH) is set so the duel's wizard is as tall as a person on the map. So every spell's look, the
// wards and their orbiters, minions, skins and auras are the duel's own (drawWiz and the VFX ticks).
// Explore (js/explore/) gives it the map, the hero and the minigames (api below).
(function () {
  'use strict';
  const MOVE = 3, // tiles a round
    SPELL_R = 7,
    BOW_R = 7,
    ECHO_R = 5,
    AOE_R = 1.6,
    MAX_ROUNDS = 40,
    FALLEN_HP = 0.25; // you, struck down in a fight your side won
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
  // anyone (allies included) and not onto a tile someone else has already claimed.
  // Zone of control (the user's call): stepping next to a foe ends your move there. You may step away
  // from a foe you start beside, but not past one.
  const nextToFoe = (u, x, y) =>
    // nobody hidden (a spelljack's Hide) stands in anyone's way, or is stood in the way of
    !isHid(u.who) &&
    B.units.some(f => !f.out && f.team !== u.team && !isHid(f.who) && cheb(x, y, f.tx, f.ty) <= 1);
  // Entangled (an effect with `root`, Sylvara's Entangle): the vines hold their feet, so no move this round
  const rooted = u => !u.out && (gs[u.who].effects || []).some(e => e.root);
  // what holds them, in words: Entangled, Snared, Pinned (a Pinning Shot)
  const rootOn = u => {
    const e = gs[u.who].effects.find(e => e.root);
    return `${e.icon || '🌿'} ${e.name || 'Rooted'}`;
  };
  // ── Traps (the Front Lines' Act III: the deep dwarves' rune-traps in the Greatspine). A battle's `o.traps`
  // ([{tx, ty, kind}], TRAPS) hurt anyone of `o.trapTeam` (your side, 'A') who steps on or through them. They're
  // hidden until a wizard of that side comes within TRAP_SENSE tiles (senseTraps): then they glow, and your side
  // steps round them (reach). Each springs once and never kills (it leaves at least 1 HP).
  const TRAP_SENSE = 2.5;
  const TRAPS = {
    rockfall: { name: 'Rockfall', icon: '🪨', dmg: 9, kind: 'physical', col: '#c8b090' },
    rune: { name: 'Rune-mine', icon: '✴', dmg: 8, kind: 'magic', col: '#ff7a4a', silence: 0.35 },
    snare: { name: 'Snare', icon: '🪤', dmg: 4, kind: 'physical', col: '#b0a080', root: true }
  };
  const trapAt = (x, y) => B && B.traps && B.traps.find(t => !t.sprung && t.tx === x && t.ty === y);
  function senseTraps() {
    if (!B || !B.traps || !B.traps.length) return;
    const eyes = B.units.filter(u => !u.out && u.team === B.trapTeam && !u.cfg.fighter);
    for (const t of B.traps)
      if (!t.seen && eyes.some(u => dist(u.tx, u.ty, t.tx, t.ty) <= TRAP_SENSE)) {
        t.seen = true;
        float(eyes[0].who, '👁 A rune-trap', '#ffb070');
      }
  }
  function springTrap(u, t) {
    const T0 = TRAPS[t.kind] || TRAPS.rockfall,
      st = gs[u.who];
    t.sprung = t.seen = true;
    float(u.who, T0.icon + ' ' + T0.name + '!', T0.col);
    dmgSource = null;
    try {
      elemIncoming(u.who, T0.dmg, 'earth', T0.icon, T0.col, false, null, false, 0, T0.kind);
    } catch (e) {
      st.hp -= T0.dmg;
    }
    st.hp = Math.max(1, st.hp);
    if (T0.root)
      st.effects.push({
        id: 'snare',
        type: 'snare',
        kind: 'curse',
        root: true,
        rounds: 2,
        name: 'Snared',
        icon: '🪤'
      });
    if (T0.silence)
      st.effects.push({
        id: 'runesilence',
        type: 'silence',
        kind: 'curse',
        pct: T0.silence,
        rounds: 2,
        name: 'Rune-hush',
        icon: '🔇'
      });
    try {
      spawnParts(u.x, u.y - 20, T0.col, 16);
    } catch (e) {}
  }
  // tiles a round: MOVE, unless the fighter's own `move` says otherwise (a thornling 4, a briar-hulk 2)
  // … and one tile for whoever a Shield Bash knocked off balance last round
  const offBalance = u => B && u.offRound === B.round - 1;
  const moveOf = u => Math.min(offBalance(u) ? 1 : 99, (u.cfg && u.cfg.move) || MOVE);
  function reach(u, taken) {
    const out = new Map(),
      q = rooted(u) ? [] : [[u.tx, u.ty, 0]];
    out.set(key(u.tx, u.ty), { x: u.tx, y: u.ty, d: 0, prev: null });
    while (q.length) {
      const [x, y, d] = q.shift();
      if (d >= moveOf(u)) continue;
      if (d > 0 && nextToFoe(u, x, y)) continue; // a foe's zone of control: the move ends here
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
          const tr = u.team === B.trapTeam && trapAt(nx, ny);
          if (tr && tr.seen) continue; // a trap you've seen: you step round it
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
  // how many steps it is on foot from every tile to (tx, ty), round houses, walls and water (fighters in the
  // way don't count: they'll have moved on). For closing in on a foe out of reach: going by the straight line,
  // two fighters either side of a house stood facing it till the round limit.
  function walkField(tx, ty) {
    const out = new Map([[key(tx, ty), 0]]),
      q = [[tx, ty, 0]];
    for (let i = 0; i < q.length; i++) {
      const [x, y, d] = q[i];
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++) {
          const nx = x + dx,
            ny = y + dy,
            k = key(nx, ny);
          if ((!dx && !dy) || out.has(k) || !walkable(nx, ny)) continue;
          if (dx && dy && (!walkable(nx, y) || !walkable(x, ny))) continue;
          out.set(k, d + 1);
          q.push([nx, ny, d + 1]);
        }
    }
    return out;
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

  // where a story's foes step out (Explore's placeFoes): a tile min..max tiles from (cx, cy) that can be walked
  // to from there (never across a wall or water) and seen from it; null if there's none
  FB.spotNear = function (cx, cy, min = 3, max = 5) {
    const seen = new Set([key(cx, cy)]),
      q = [[cx, cy, 0]],
      ok = [];
    while (q.length) {
      const [x, y, d] = q.shift();
      const c = cheb(x, y, cx, cy);
      if (c >= min && c <= max && los(cx, cy, x, y)) ok.push({ tx: x, ty: y });
      if (d >= max + 3) continue;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx,
            ny = y + dy,
            k = key(nx, ny);
          if ((!dx && !dy) || seen.has(k) || !walkable(nx, ny)) continue;
          if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue; // no cutting a corner
          seen.add(k);
          q.push([nx, ny, d + 1]);
        }
    }
    return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
  };

  // ── what a pick needs: how far it reaches ──
  const isRangedFighter = cfg => cfg.trait === 'ranged' || cfg.trait === 'echo';
  function reachOf(u, a) {
    if (a.gift) return GIFT_PICKS[a.gift].foe || SPELL_R;
    if (a.act) {
      if (a.burrow) return PERKS.badger.dig; // under everyone, to come up beside them
      if (a.act === 'guard') return 0;
      if (a.vial) return BOW_R; // a thrown vial (POISON)
      if (u.cfg.trait === 'ranged') return BOW_R;
      if (u.cfg.trait === 'echo' && a.act === 'attack') return ECHO_R;
      if (a.tech === 'rank') return TECHS.rank.reach; // Second Rank: past whoever stands in front
      return 1; // fists, swords and grapples: next to them
    }
    // a melee spell (Spellfist, `melee` on the signature): next to them too
    if (a.sig && typeof sigById === 'function') {
      const sp = sigById(u.who, a.sig);
      if (sp && sp.el && sp.el.melee) return 1;
    }
    return SPELL_R;
  }
  function canHit(u, a, tgt, fromX, fromY) {
    const R = reachOf(u, a),
      x = fromX == null ? u.tx : fromX,
      y = fromY == null ? u.ty : fromY;
    if (R <= 1) return cheb(x, y, tgt.tx, tgt.ty) <= 1;
    if (a.tech === 'rank') return cheb(x, y, tgt.tx, tgt.ty) <= R && los(x, y, tgt.tx, tgt.ty);
    // a burrow needs no clear line, only ground it could have walked over (not a river's far bank)
    if (a.burrow) return dist(x, y, tgt.tx, tgt.ty) <= R + 0.01 && walkField(x, y).has(key(tgt.tx, tgt.ty));
    return dist(x, y, tgt.tx, tgt.ty) <= R + 0.01 && los(x, y, tgt.tx, tgt.ty);
  }

  // the tiles you could reach from which a spell (a fighter you lead: a blow or a shot) would find a foe (a red dot on them)
  function shotTiles(u, r) {
    const a = u.cfg.fighter ? { act: 'attack' } : {},
      out = new Set(),
      foes = B.units.filter(f => !f.out && f.team !== u.team);
    for (const n of r.values()) if (foes.some(f => canHit(u, a, f, n.x, n.y))) out.add(key(n.x, n.y));
    return out;
  }
  // ── starting a battle ──
  // o = {units:[{key, team, level, name, wizard, hero, hp, known, tx, ty}], title, onEnd(result)}
  // The hero's unit is `hero:true` (its seat is p1). Fighters take `level` (SURVIVAL_LEVELS).
  FB.start = function (o) {
    if (B) return false;
    const list = o.units.slice().sort((a, b) => (b.hero ? 1 : 0) - (a.hero ? 1 : 0));
    // o.easy (a little explorer): foes at half strength, the easy AI, and every cast a tap (as on the battle screen)
    const easyHp = o.easy && typeof EASY_FOE_HP !== 'undefined' ? EASY_FOE_HP : 1;
    // a seat's character is built as the battle screen builds it (exploreFighterCfg / exploreWizardCfg in
    // js/duel/modes/explore_battle.js), so a fighter in someone else's clothes, a fat Bulldog or a wizard holding back look the same.
    // carry: whose wounds outlast the fight (the hero and those with a `tag` the caller settles), so their
    // healing in it is temporary (trackLows / tempHp)
    const seats = list.map(u => {
      const foe = u.team !== (o.heroTeam || 'A'),
        carry = !o.spar && !o.easy && (u.hero || u.carry || /^(ally|sq):/.test(u.tag || ''));
      let cfg;
      if (u.hero) cfg = Object.assign({}, u.fists || o.fists ? fistsCfg(u.key) : defOf(u.key));
      else if (u.wizard) cfg = exploreWizardCfg(u) || Object.assign({}, defOf(u.key));
      else
        cfg = exploreFighterCfg(
          Object.assign(
            {},
            u,
            foe && easyHp !== 1 ? { level: 0, hpMul: (u.hpMul || 1) * easyHp, bare: true } : {}
          )
        );
      if (u.hero && u.name) cfg.name = u.name.toUpperCase();
      if (u.hero && u.known && !(u.fists || o.fists)) cfg.known = u.known;
      if ((u.hero || u.wizard) && typeof mainCfg === 'function') cfg = mainCfg(u.key, cfg); // the main game's wizard HP
      if (u.wizard && foe && easyHp !== 1) cfg = Object.assign({}, cfg, { hp: Math.round(cfg.hp * easyHp) });
      // a belt of draughts (Explore's backpack and belts): only where wounds carry, so never in a spar
      const belt = carry && u.belt ? { belt: u.belt, onDrink: u.onDrink, heals: u.heals } : {},
        extras = carry ? beltExtras(u) : {}; // mana draughts and elixirs drunk before the fight
      return { key: u.key, team: u.team, hp: u.hp, cfg, carry, ...belt, ...extras };
    });
    B = {
      o,
      units: [],
      uses: {},
      round: 1,
      phase: 'intro',
      t: 0,
      fx: [],
      parts: [],
      floats: [],
      queue: [],
      speed: 1,
      zoomMul: 1, // your own zoom on top of the camera's fit: + / −, the wheel, a pinch (zoomBy)
      auto: !!o.auto, // the AI plays your seat too (the Arena's Watch)
      quick: !!(o.quick || o.easy),
      easy: !!o.easy,
      aiWas: aiDifficulty,
      orders: o.orders === false ? null : 'advance', // the captain's order to your side (ORDERS)
      plan: null,
      wasMulti: multiMode,
      fightWas: exploreFight,
      screenWas: (document.querySelector('.screen.active') || {}).id,
      done: false,
      traps: [],
      trapTeam: o.trapTeam || 'A'
    };
    B.bWas = [bW, bH];
    multiMode = true;
    // ⚡ Quick cast: the wheel's spells go off with a tap (kidCast); `bind`: Durin binds Echoes worn below half
    // (the Stoneheart Delve; exploreBind in js/duel/modes/explore_battle.js, as on the battle screen)
    exploreFight = {
      easy: B.quick,
      field: true,
      bind: o.bind
        ? Object.assign({}, o.bind, { runes: Object.assign({}, o.bind.runes), used: {}, bound: [] })
        : null
    };
    if (B.easy) aiDifficulty = 'easy'; // a little explorer's fight: the easy AI, for this fight only
    document.body.classList.add('fb-on'); // the wheel and the minigames show over the map
    setupSeats(seats);
    newState();
    // no Fortress turtling in a team fight: the team AI decides when to ward (teamChoose)
    PLAYERS.forEach(w => {
      if (gs[w].cfg && gs[w].cfg.aiWard) gs[w].cfg = Object.assign({}, gs[w].cfg, { aiWard: null });
    });
    fitDuelScale();
    loadSprites(); // the duel's sprite cache (drawWiz draws from it)
    redirectBx();
    battleRunning = true;
    gameEnded = false;
    simOutcome = null;
    installWrappers();
    for (const t of o.traps || [])
      if (walkable(t.tx, t.ty) && !B.traps.some(q => q.tx === t.tx && q.ty === t.ty))
        B.traps.push({ tx: t.tx, ty: t.ty, kind: t.kind || 'rockfall', seen: false, sprung: false });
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
        get h() {
          return wizSize(who);
        },
        img: api.img(u.hero ? api.heroSprite() : cfg.sprite),
        path: [],
        walk: 0,
        flash: 0,
        lunge: null,
        deadT: 0,
        tag: u.tag,
        comp: !!u.comp, // a named companion: you can Lead them or Trust the AI (LEAD)
        ck: u.ck || u.key, // a companion's own key (a fighter companion's `key` is its fighter)
        wizard: !!u.wizard,
        lead: !!u.lead,
        rel: u.rel || null, // a companion's preferred elements and spell mastery (castChance)
        level: u.grow || 0,
        rank: u.level != null ? u.level : u.wizard ? 1 : 0 // the level it came in at (a wizard foe counts as a Veteran), for companions' XP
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

  // ── the duel, pointed at the map while a field battle runs ──
  // Scene size: the duel's base wizard (wizSize()) comes out as tall as a person on the map
  const PERSON_H = 1.08; // × api.WIZ_H
  function fitDuelScale() {
    bH = 1000;
    bW = 1600;
    const k = (api.WIZ_H * PERSON_H) / wizSize();
    bH *= k;
    bW *= k; // wide enough that the height decides wizSize; lunges use bW, so not much wider
  }
  // the duel draws on the map's canvas while a field battle runs (useBattleCtx in js/duel/art/canvas.js)
  function redirectBx() {
    useBattleCtx(api.ctx());
  }
  function restoreBx() {
    useBattleCtx();
  }
  // ×½ and ×3: the duel's own clock (Date.now, setTimeout and the frame step) runs slower or faster
  // while a round plays out. The clock never jumps: between rounds it runs at ×1 from wherever it had got
  // to (an effect still fading would otherwise see time leap and draw nonsense), and only when the battle
  // closes is the real clock handed back (realClock). Planning and the minigames run at ×1 on it; Explore
  // itself runs on performance.now.
  const realNow = Date.now.bind(Date),
    realTimeout = window.setTimeout.bind(window);
  const clock = { s: 1, r0: 0, v0: 0, on: false };
  const vNow = () => clock.v0 + (realNow() - clock.r0) * clock.s;
  function warp(s) {
    const v = clock.on ? vNow() : realNow();
    clock.v0 = v;
    clock.r0 = realNow();
    clock.s = s;
    if (clock.on) return;
    clock.on = true;
    Date.now = vNow;
    window.setTimeout = (fn, ms, ...a) => realTimeout(fn, (ms || 0) / clock.s, ...a);
  }
  // the round is over: back to ×1, carrying on from where the clock is
  const unwarp = () => clock.on && warp(1);
  function realClock() {
    Date.now = realNow;
    window.setTimeout = realTimeout;
    clock.on = false;
    clock.s = 1;
  }
  let lastSeat = null;
  const baseX = w => {
    const u = unitOf(w);
    return u ? u.x + PLAYERS.indexOf(w) * 0.03 : 0; // a hair apart, so an x always names its seat
  };
  function seatOfAt(at) {
    if (typeof at !== 'number') {
      if (at) lastSeat = at;
      return at;
    }
    let best = null,
      bd = Infinity;
    for (const w of PLAYERS) {
      const d = Math.abs(baseX(w) - at);
      if (d < bd) {
        bd = d;
        best = w;
      }
    }
    // an x the duel worked out (a step toward the foe): whoever it was just talking about, if near
    if (bd > 0.02 && lastSeat && Math.abs(baseX(lastSeat) - at) < api.T * 1.5) best = lastSeat;
    lastSeat = best;
    return best;
  }
  // the duel's fieldHooks (js/duel/art/canvas.js): set for the battle, cleared when it closes
  function installWrappers() {
    fieldHooks = {
      // where each fighter stands: their place on the map
      seatX: w => {
        lastSeat = w;
        return baseX(w);
      },
      seatOf: seatOfAt,
      // Stand By Me only guards a friend you're standing next to (guardianOf in js/duel/rules/actions.js)
      near: (a, b) => {
        const p = unitOf(a),
          q = unitOf(b);
        return !!(p && q && cheb(p.tx, p.ty, q.tx, q.ty) <= 1);
      },
      gap: (a, b) => {
        const p = unitOf(a),
          q = unitOf(b);
        return p && q ? cheb(p.tx, p.ty, q.tx, q.ty) : 99;
      },
      // a Fighting Retreat's step back from `tgt`: a free tile beside them out of its reach, and of every
      // other foe's if there is one. True if they moved
      slip: (who, tgt) => {
        const u = unitOf(who),
          f = unitOf(tgt);
        if (!B || !u || !f || u.out || rooted(u)) return false;
        const spots = [];
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++) {
            const x = u.tx + dx,
              y = u.ty + dy;
            if ((!dx && !dy) || !walkable(x, y) || unitAt(x, y) || cheb(x, y, f.tx, f.ty) <= 1) continue;
            if (dx && dy && (!walkable(u.tx + dx, u.ty) || !walkable(u.tx, u.ty + dy))) continue;
            spots.push({ x, y, near: nextToFoe(u, x, y) ? 1 : 0, d: dist(x, y, f.tx, f.ty) });
          }
        const to = spots.sort((p, q) => p.near - q.near || q.d - p.d)[0];
        if (!to) return false;
        const at = feet(to.x, to.y);
        u.knock = { x0: u.x, y0: u.y, x1: at.x, y1: at.y, t: 0 };
        u.tx = to.x;
        u.ty = to.y;
        return true;
      },
      // the duel has one floor; the map has one for each fighter: the one it last asked about
      feetY: () => {
        const u = unitOf(lastSeat) || hero();
        return u ? u.y : 0;
      },
      midY: at => {
        const w = at == null ? lastSeat : seatOfAt(at),
          u = unitOf(w) || hero();
        return (u ? u.y : 0) - wizSize(w) * 0.8;
      },
      // the round's end: back to planning on the map, or the battle's end
      roundEnd: () => roundOver(),
      battleEnd: team => {
        gameEnded = true;
        roundOver(team === undefined ? null : team, true);
      },
      // who's acting now, for the camera (null: the round-end ticks, the whole field)
      acting: (who, action) => {
        if (!B) return;
        B.acting = who ? { who, target: action && action.target } : null;
        B.alive = realNow();
      },
      // a Greater strike bursts round its target instead of hitting every foe on the field
      strikeTargets: (who, action, r) => {
        if (!B || r.length < 2) return r;
        const p = unitOf(r[0]);
        if (!p) return r;
        return r.filter((w, i) => {
          const u = unitOf(w);
          return !i || (u && dist(u.tx, u.ty, p.tx, p.ty) <= AOE_R);
        });
      },
      // knocked back a tile, away from the caster, if the tile there is free: Clemency's Tide, and a Shield Bash
      // (`quiet`: it says its own piece). True if they moved
      knock: (who, tgt, quiet) => {
        const a = unitOf(who),
          u = unitOf(tgt);
        if (!B || !a || !u || u.out) return false;
        const sx = Math.sign(u.tx - a.tx),
          sy = Math.sign(u.ty - a.ty);
        const tries = [
          [sx, sy],
          [sx, 0],
          [0, sy]
        ].filter(([x, y]) => x || y);
        const to = tries
          .map(([x, y]) => ({ x: u.tx + x, y: u.ty + y }))
          .find(p => walkable(p.x, p.y) && !unitAt(p.x, p.y));
        if (!to) {
          if (!quiet) addFloat(baseX(tgt), bH * 0.3, '🌊 Holds firm', '#9fe4ff', 12);
          return false;
        }
        const f = feet(to.x, to.y);
        u.knock = { x0: u.x, y0: u.y, x1: f.x, y1: f.y, t: 0 };
        u.tx = to.x;
        u.ty = to.y;
        if (quiet) u.offRound = B.round; // off balance: one tile next round (moveOf)
        return true;
      },
      // a companion you lead casts with no minigame: their level and the ring decide it (ledCast in js/duel/modes/explore_battle.js)
      ledCast: (who, tier, info) => {
        const u = B && B.plan && planner();
        if (!u || u.who !== who || u.hero) return null;
        return leadRoll(u, tier, info);
      },
      // your pick comes off the real wheel (openElemWheel → the minigame → chooseTarget): you aim it by
      // tapping someone on the map instead of the duel's target list
      chooseTarget: (who, action) => {
        const h = B && B.plan && planner();
        if (!h || who !== h.who) return false;
        backFromWheel();
        heroPick(action);
        return true;
      }
    };
  }
  function removeWrappers() {
    fieldHooks = null;
  }

  // ── the round: plan (you), then everyone else, then moves, then the engine ──
  function hero() {
    return B.units.find(u => u.hero);
  }
  // whose move and pick you're making now: you, then each companion you lead (LEAD)
  function planner() {
    return (B.plan && B.plan.u) || hero();
  }
  // ── Lead or Trust (docs/companions-design.md, 4b): a companion you lead takes their turn after yours, off
  // their own wheel, with no minigame; whether it lands, and how well, is their level and the spell's ring.
  // Missed, it may still go off a ring lower (partly woven), else it fizzles. Hirelings are always the AI's.
  // Reliability (docs/companion-growth-design.md, step 5): an Albran companion's odds also follow their
  // preferred elements and how well they know the spell (`rel`, from reliability() in js/explore/), and a
  // trusted companion's casts roll the same way (trustRoll), so leading isn't the riskier choice.
  const LEAD = { land: [0.72, 0.58, 0.42], perLevel: 0.05, max: 0.97, min: 0.2 };
  const REL = { prefer: 0.08, other: -0.05, mastery: [-0.1, 0, 0.08, 0.16] };
  function castChance(u, r, info) {
    let c = LEAD.land[r - 1] + LEAD.perLevel * (u.level || 0);
    const rel = u.rel;
    if (rel && info) {
      if (info.elem) c += rel.prefer.includes(info.elem) ? REL.prefer : REL.other;
      if (info.mk && rel.mastery[info.mk] != null) c += REL.mastery[rel.mastery[info.mk]];
    }
    return Math.max(LEAD.min, Math.min(LEAD.max, c));
  }
  // `info`: {elem, mk} (the element, the spell's mastery key); `quiet`: no float (a trusted cast is only
  // seen to fizzle when the round plays it); `whole`: a spell with no lower ring (a skin)
  function leadRoll(u, tier, info, quiet, whole) {
    if (B.easy) return { ok: true, tier };
    let r = null;
    if (Math.random() < castChance(u, tier, info)) r = { ok: true, tier };
    else if (tier > 1 && !whole && Math.random() < castChance(u, tier - 1, info)) {
      if (!quiet) float(u.who, 'Partly woven', '#ffd866');
      r = { ok: true, tier: tier - 1 };
    } else {
      if (!quiet) float(u.who, 'Fizzled', '#c9a0a0');
      return { ok: false, tier };
    }
    // a landed cast counts toward that spell's mastery (if the fight's won: growAllies in js/explore/party/growth.js)
    if (u.rel && info && info.mk) {
      const m = (B.uses[u.rel.ck] = B.uses[u.rel.ck] || {});
      m[info.mk] = (m[info.mk] || 0) + 1;
    }
    return r;
  }
  // what a pick is, for the roll: its element and mastery key (null: not a cast, nothing to roll)
  function castInfo(u, a) {
    if (!a || a.type !== 'el' || a.ok === false || a.act || a.potion) return null;
    if (!['damage', 'protect', 'dispel'].includes(a.cat)) return null;
    if (a.skin) return { mk: 'skin', whole: true };
    if (a.self) return a.cat === 'dispel' ? { mk: 'cleanse' } : {}; // Cleanse; a seal is part of warding
    if (a.sig) {
      const sp = sigById(u.who, a.sig);
      const e = (sp && sp.el && sp.el.elem) || a.elem;
      return { elem: e, mk: 'sig:' + a.sig };
    }
    return a.elem ? { elem: a.elem, mk: 'elem:' + a.elem } : null;
  }
  // a trusted companion's cast rolls too (the AI's pick, before the round plays): a lower ring, or a fizzle
  function trustRoll(u, a) {
    if (!u.comp || !u.wizard || u.hero || u.lead) return;
    const info = castInfo(u, a);
    if (!info) return;
    const t = info.whole ? 3 : a.tier || 2,
      r = leadRoll(u, t, info, true, info.whole);
    if (!r.ok) a.ok = false;
    else if (!info.whole) a.tier = r.tier;
  }
  const leadable = () => {
    const h = hero();
    return B.units.filter(u => u.comp && !u.out && h && u.team === h.team);
  };
  // the next one you plan for this round, after `u` (null: everyone you lead has their orders)
  function nextPlanner(u) {
    const q = leadable().filter(c => c.lead);
    const i = u && !u.hero ? q.indexOf(u) : -1;
    return q[i + 1] || null;
  }
  function planFor(u) {
    B.plan = { u, step: 'act', dest: { x: u.tx, y: u.ty }, reach: reach(u, B.planTaken) };
    B.focus = null;
    if (rooted(u)) {
      const r = rootOn(u);
      B.msg = u.hero ? `${r}: you can't move this round.` : `${r}: ${u.name} can't move.`;
    } else if (offBalance(u))
      B.msg = `🛡 Off balance: ${u.hero ? 'you' : u.name} can move only one tile this round.`;
    renderPanel();
  }
  function startPlan() {
    if (!B) return;
    B.phase = 'plan';
    B.focus = null;
    B.intents = null;
    for (const u of B.units) {
      u.planTile = null;
      if (rooted(u)) float(u.who, rootOn(u), '#7fd35a');
      else if (offBalance(u)) float(u.who, '🛡 Off balance', '#ffd75a');
    }
    const h = hero();
    B.led = [];
    B.planTaken = new Set();
    B.plan = null;
    if (!h || h.out || B.auto) {
      // you're down: your side fights on without you, those you lead still under your hand (B.auto: the AI
      // plays you and everyone, for tests)
      const first = !B.auto && h && nextPlanner(null);
      if (first) {
        planFor(first);
        return;
      }
      renderPanel();
      setTimeout(() => B && commitAll([]), 500);
      return;
    }
    planFor(h);
  }
  function heroPick(a) {
    const P = B.plan,
      h = planner();
    P.action = a;
    if (a.ok === false) {
      commitHero(a); // it fizzled in the weaving: no need to aim it
      return;
    }
    if (isTide(h.who, a)) {
      P.step = 'either'; // Clemency's Tide: a friend to wash clean, or a foe to knock back
      renderPanel();
      return;
    }
    if (needsTarget(h.who, a)) {
      P.step = 'target';
      renderPanel();
      return;
    }
    if (a.cover) {
      P.step = 'ally'; // Protect: which friend
      renderPanel();
      return;
    }
    if (canShareProtection(h.who, a) && alliesOf(h.who).length) {
      P.step = 'ally';
      renderPanel();
      return;
    }
    commitHero(a);
  }
  // a Charge wants a run: a tile picked at least that many steps off
  const canRun = () => {
    const t = B.plan.reach.get(key(B.plan.dest.x, B.plan.dest.y));
    return !!t && t.d >= TECHS.charge.run;
  };
  function validTargets() {
    const P = B.plan,
      h = planner(),
      a = P.action;
    if (P.step === 'target' && a.tech === 'charge' && !canRun()) return [];
    const friends = () =>
      B.units.filter(
        u => !u.out && u.team === h.team && (u === h || dist(P.dest.x, P.dest.y, u.tx, u.ty) <= SPELL_R)
      );
    if (P.step === 'ally' && a.cover)
      return friends().filter(
        u => u !== h && cheb(P.dest.x, P.dest.y, placeOf(u).x, placeOf(u).y) <= TECHS.protect.near
      );
    if (P.step === 'ally' && a.gift === 'hands')
      return friends().filter(u => u === h || cheb(P.dest.x, P.dest.y, placeOf(u).x, placeOf(u).y) <= 1);
    if (P.step === 'ally') return friends();
    if (P.step === 'either')
      return friends().concat(
        B.units.filter(u => !u.out && u.team !== h.team && canHit(h, a, u, P.dest.x, P.dest.y))
      );
    return B.units.filter(
      u => !u.out && u.team !== h.team && !unseen(h, u) && canHit(h, a, u, P.dest.x, P.dest.y)
    );
  }
  // back from the wheel and the minigame: the duel would show its battle screen now (puzzleFinish); the
  // map is the battle, so put back whatever screen was under Explore and stop the duel's draw loop
  function backFromWheel() {
    cancelAnimationFrame(battleRAF);
    if (B.screenWas && document.getElementById(B.screenWas)) showScreen(B.screenWas);
    gs.busy = false;
  }
  function openWheel(cat) {
    const h = planner();
    gs.turnPlayer = h.who;
    gs.myTurn = true;
    gs.busy = false;
    openElemWheel(cat);
  }
  function commitHero(a) {
    const h = planner(),
      P = B.plan;
    if (!a.target) a.target = foesOf(h.who)[0];
    gs.pending[h.who] = a;
    gs.myTurn = false;
    h.planTile = { x: P.dest.x, y: P.dest.y };
    h.planPath = pathTo(P.reach, P.dest.x, P.dest.y); // from their own reach: B.plan is the next one's by the time they move
    B.planTaken.add(key(P.dest.x, P.dest.y)); // the next one you lead can't stand there too
    B.led.push(h);
    P.step = 'wait';
    const next = nextPlanner(h);
    if (next) {
      planFor(next);
      return;
    }
    renderPanel();
    commitAll(B.led);
  }
  // the named fighters' own picks (PERKS in js/duel/fighters/perks.js)
  const linePick = () => ({ type: 'el', cat: 'protect', act: 'guard', line: true, ok: true });
  // Overwatch: stand still, aim at `aim` (null: at nobody), and shoot whoever comes at a friend first instead
  const overPick = (w, aim) => ({
    type: 'el',
    cat: 'damage',
    act: 'attack',
    over: true,
    aimed: !!aim,
    target: aim || foesOf(w)[0],
    ok: true
  });
  // a pick that has to be aimed and to reach (an Overwatch aimed at nobody only waits)
  const mustAim = (w, a) => !(a.over && !a.aimed) && a.tech !== 'brace' && needsTarget(w, a);
  // made from where they stand
  const standsStill = a => a.over || a.burrow || a.tech === 'aim' || a.tech === 'brace';
  const canBurrow = u =>
    u.cfg.perk === 'badger' &&
    fighterLevel(u.who) >= PERKS.badger.burrow &&
    !rooted(u) &&
    !catLocked(u.who, 'damage') &&
    u.dugRound !== B.round - 1;
  // hidden from them by a spelljack's Hide (a mage may see all the same)
  const unseen = (u, f) => isHid(f.who) && !seesThrough(u.who, f.who);
  const placeOf = f => f.planTile || { x: f.tx, y: f.ty }; // where they'll be, if they've planned
  const bladeFoes = u =>
    B.units.filter(f => !f.out && f.team !== u.team && f.cfg.fighter && !isRangedFighter(f.cfg));
  // when the AI uses one: hold the line when blades can get at a friend he can stand beside; Overwatch when a
  // blade is on its way to a friend and he can see it coming
  const PERK_AI = { line: 0.4, over: 0.55, burrow: 0.7 };
  // … and a technique (TECHS), when its Attack would have the chance
  const TECH_AI = {
    cleave: 0.75,
    pin: 0.4,
    bash: 0.6,
    bashMates: 0.4,
    bashAny: 0.05,
    rank: 0.7, // a friend already holds that foe
    rankAny: 0.2,
    stagger: 0.4,
    retreat: 0.6,
    charge: 0.8,
    takedown: 0.35,
    aim: 0.8,
    harry: 0.6,
    brace: 0.85, // when it's worth it (braceWorth)
    crush: 0.6,
    crushGuard: 1, // they Guarded last round
    twin: 0.7,
    suppress: 0.5,
    breaker: 1,
    protect: 0.45,
    taunt: 0.45,
    tauntGuard: 0.6 // the round after a Taunt, with them coming: up goes the guard
  };
  // Steady Aim: not two rounds running
  const canAim = u => u.aimRound !== B.round - 1;
  const canTwin = u => u.twinRound !== B.round - 1; // nor a Twin Shot
  const coverPick = ally => ({ type: 'el', cat: 'protect', act: 'guard', cover: true, ally, ok: true });
  // Taunt: a turn of its own, or (the Red Tusk's) thrown in with an Attack
  const tauntPick = (u, target) =>
    u.cfg.tauntBlow
      ? { type: 'el', cat: 'damage', act: 'attack', taunt: true, target, ok: true }
      : { type: 'el', cat: 'protect', act: 'guard', taunt: true, ok: true };
  // Set Spear is only worth it if somebody comes: how likely that is, from who the blades are after. Spears on a side
  // make up their minds together (one roll a side a round), so a line of them sets as a line
  function braceWorth(u, canReachOne) {
    const mates = B.units.filter(f => !f.out && f.team === u.team),
      blades = bladeFoes(u),
      next = (p, q) => cheb(p.tx, p.ty, q.tx, q.ty) <= 1,
      comes = (f, m) => cheb(f.tx, f.ty, m.tx, m.ty) <= moveOf(f) + 1;
    if (blades.some(f => next(f, u))) return false;
    let none = 1;
    for (const f of blades) {
      // (one with somebody to fight already stays there)
      if (rooted(f) || !comes(f, u) || mates.some(m => next(f, m))) continue;
      const by = tauntedBy(f.who),
        after = by && unitOf(by),
        d = cheb(f.tx, f.ty, u.tx, u.ty),
        nearer = mates.filter(m => m !== u && cheb(f.tx, f.ty, m.tx, m.ty) < d).length;
      let p = nearer ? BRACE.passed : BRACE.nearest;
      if (after === u) p = BRACE.goaded;
      else if (after && !after.out && next(after, u)) p = BRACE.beside;
      // whoever it's after stands behind the point
      else if (mates.some(m => m !== u && isSoft(m) && next(m, u) && comes(f, m))) p += BRACE.behind;
      none *= 1 - Math.min(0.95, p);
    }
    const roll = (B.braceRoll =
      B.braceRoll && B.braceRoll.round === B.round ? B.braceRoll : { round: B.round });
    roll[u.team] = roll[u.team] ?? Math.random();
    // a plain Attack is a sure thing if there's somebody to reach; if there isn't, waiting costs little
    return (
      roll[u.team] < TECH_AI.brace && (1 - none) * TECHS.brace.mult > (canReachOne ? BRACE.sure : BRACE.wait)
    );
  }
  const isSoft = f => !f.cfg.fighter || isRangedFighter(f.cfg);
  // the chance a blade that could reach a set spear comes onto it
  const BRACE = { passed: 0.25, nearest: 0.5, goaded: 0.9, beside: 0.6, behind: 0.2, sure: 0.5, wait: 0.2 };
  // Protect and Taunt (TECHS): stand by a friend who's hurt or can't take a blow, or goad a knot of foes
  // off them. Null: they do what they were going to
  function standPick(u, a) {
    if (B.easy || a.controlled || a.potion || isRangedFighter(u.cfg)) return null;
    const techs = techsOf(u.who),
      me = gs[u.who],
      friends = B.units.filter(f => f !== u && !f.out && f.team === u.team),
      blades = bladeFoes(u);
    if (!friends.length || !blades.length || catLocked(u.who, 'protect')) return null;
    const mine = blades.filter(f => tauntedBy(f.who) === u.who);
    if (mine.length) {
      // they've been goaded: meet them behind the shield
      const near = mine.filter(f => cheb(u.tx, u.ty, f.tx, f.ty) <= moveOf(f) + 1).length;
      if (near && Math.random() < TECH_AI.tauntGuard * Math.min(1, near / 2))
        return u.cfg.perk === 'line'
          ? linePick()
          : { type: 'el', cat: 'protect', act: 'guard', target: a.target, ok: true };
      return null;
    }
    const soft = f => !f.cfg.fighter || isRangedFighter(f.cfg),
      health = f => gs[f.who].hp / gs[f.who].maxHp,
      onto = f => blades.filter(b => cheb(b.tx, b.ty, f.tx, f.ty) <= moveOf(b) + 1).length;
    const mostly = blades.length * 2 > B.units.filter(f => !f.out && f.team !== u.team).length;
    if (techs.includes('taunt')) {
      const R = tauntReach(u.who),
        knot = blades.filter(b => cheb(b.tx, b.ty, u.tx, u.ty) <= R && !tauntedBy(b.who)).length;
      const worth = friends.some(f => (soft(f) || health(f) < 0.5) && onto(f));
      // (casters and archers don't rise to it, so only where blades are the most of them)
      if (knot > 1 && mostly && worth && health(u) > 0.5 && Math.random() < TECH_AI.taunt)
        return tauntPick(u, a.target);
    }
    // a Guard with a friend in trouble beside them is better spent on both
    if (techs.includes('protect') && me.hp > me.maxHp * 0.3) {
      const m = friends
        .filter(
          f =>
            onto(f) &&
            (soft(f) || health(f) < 0.5) &&
            health(f) < health(u) &&
            cheb(u.tx, u.ty, f.tx, f.ty) <= moveOf(u) + TECHS.protect.near
        )
        .sort((p, q) => health(p) - health(q))[0];
      // (those with an ability of their own, Ponn above all, only when they'd have Guarded anyway)
      const odds =
        a.act === 'guard'
          ? 1
          : u.cfg.perk || !mostly || !m
            ? 0
            : TECH_AI.protect * (health(m) < 0.5 ? 1 : 0.2);
      if (m && Math.random() < odds) return coverPick(m.who);
    }
    return null;
  }
  function perkPick(u, taken) {
    // Burrow: under the front rank to a caster or an archer it couldn't get to on foot
    if (canBurrow(u) && Math.random() < PERK_AI.burrow) {
      const tiles = [...reach(u, taken).values()],
        a = { type: 'el', cat: 'damage', act: 'attack', burrow: true, ok: true };
      const soft = B.units
        .filter(
          f =>
            !f.out &&
            f.team !== u.team &&
            (!f.cfg.fighter || isRangedFighter(f.cfg)) &&
            !tiles.some(t => cheb(t.x, t.y, f.tx, f.ty) <= 1) &&
            canHit(u, a, f)
        )
        .sort((p, q) => gs[p.who].hp - gs[q.who].hp)[0];
      if (soft) return Object.assign(a, { target: soft.who });
    }
    const friends = B.units.filter(f => f !== u && !f.out && f.team === u.team),
      blades = bladeFoes(u);
    if (!friends.length || !blades.length) return null;
    if (u.cfg.perk === 'line' && !catLocked(u.who, 'protect')) {
      const tiles = [...reach(u, taken).values()];
      const pressed = friends.filter(m => {
        const p = placeOf(m);
        return (
          tiles.some(t => cheb(t.x, t.y, p.x, p.y) <= 1) &&
          blades.some(f => cheb(f.tx, f.ty, p.x, p.y) <= moveOf(f) + 1)
        );
      });
      if (pressed.length && Math.random() < PERK_AI.line) return linePick();
    }
    if (u.cfg.perk === 'overwatch' && !catLocked(u.who, 'damage')) {
      const n = PERKS.overwatch.near;
      const coming = blades.some(f => {
        const d = Math.min(...friends.map(m => cheb(f.tx, f.ty, placeOf(m).x, placeOf(m).y)));
        return (
          d > n &&
          d <= n + moveOf(f) &&
          dist(u.tx, u.ty, f.tx, f.ty) <= BOW_R + 1 &&
          los(u.tx, u.ty, f.tx, f.ty)
        );
      });
      if (coming && Math.random() < PERK_AI.over) {
        const here = new Map([[key(u.tx, u.ty), { x: u.tx, y: u.ty, d: 0 }]]);
        const t = teamTarget(u, { act: 'attack', cat: 'damage' }, here);
        return overPick(u.who, t && t.who);
      }
    }
    return null;
  }
  // A spelljack thinks a round ahead: hide on the way to somebody worth it, then strike from there. `prey` is who
  // they're making for, which planAI walks toward.
  const MAV_AI = {
    hide: 0.95,
    blind: 0.5,
    grip: 0.4,
    worth: 0.25,
    soft: 2,
    friend: 0.5,
    mend: 0.85,
    mendAt: 0.6,
    sing: 0.85,
    ease: 0.5,
    lullaby: 0.35,
    dazzle: 0.3,
    quarry: 1.5
  };
  // Song and Light: who needs mending, whether there's a song up, who's worth putting to sleep
  function giftAI(u, a, tiles, foes) {
    const w = u.who,
      spare = gs[w].mana - upkeepLoad(w),
      health = f => gs[f.who].hp / gs[f.who].maxHp,
      friends = B.units.filter(f => !f.out && f.team === u.team);
    if (canGift(w, 'hands')) {
      const m = friends
        .filter(
          f =>
            gs[f.who].maxHp - gs[f.who].hp >= handsMend(w) * 0.8 &&
            (f === u || [...tiles.values()].some(t => cheb(t.x, t.y, placeOf(f).x, placeOf(f).y) <= 1))
        )
        .sort((p, q) => health(p) - health(q))[0];
      if (m && health(m) < MAV_AI.mendAt && Math.random() < MAV_AI.mend)
        return giftPick(w, 'hands', { ally: m.who });
    }
    const close = Math.min(...foes.map(f => dist(u.tx, u.ty, f.tx, f.ty)));
    if (canGift(w, 'courage') && friends.length > 1 && close <= BOW_R + 4 && Math.random() < MAV_AI.sing)
      return giftPick(w, 'courage');
    if (
      canGift(w, 'ease') &&
      friends.filter(f => health(f) < 0.85 && dist(u.tx, u.ty, f.tx, f.ty) <= GIFTS.song.near + 1).length >
        1 &&
      Math.random() < MAV_AI.ease
    )
      return giftPick(w, 'ease');
    for (const g of ['lullaby', 'dazzle']) {
      if (!canGift(w, g) || spare < GIFT_PICKS[g].cost || Math.random() > MAV_AI[g]) continue;
      const p = giftPick(w, g);
      const t = foes
        .filter(
          f =>
            (g === 'dazzle'
              ? !effectsOf(gs[f.who], 'dazzle').length
              : gs.round - (gs[f.who].lulled || -9) >= 3) &&
            [...tiles.values()].some(q => canHit(u, p, f, q.x, q.y))
        )
        .sort(
          (m, n) => physOf(n.who).atk * (n.cfg.fighter ? 1 : 2) - physOf(m.who).atk * (m.cfg.fighter ? 1 : 2)
        )[0];
      if (t) return Object.assign(p, { target: t.who });
    }
    return null;
  }
  function mavPlan(u, a, taken) {
    const w = u.who,
      tiles = reach(u, taken),
      hid = isHid(w),
      foes = B.units.filter(f => !f.out && f.team !== u.team && !unseen(u, f));
    if (!foes.length) return { type: 'el', cat: 'protect', act: 'guard', target: a.target, ok: true };
    const att = { type: 'el', cat: 'damage', act: 'attack', ok: true },
      now = f => [...tiles.values()].some(t => canHit(u, att, f, t.x, t.y)),
      hit = f => nowhereWorth(w, f.who);
    const gift = giftAI(u, a, tiles, foes);
    if (gift) return gift;
    if (!catLocked(w, 'damage')) {
      const open = foes.filter(f => now(f) && openingOn(w, f.who));
      if (open.length) {
        const t = teamTarget(u, att, tiles);
        // whoever Guards when they can't see them gets Grappled instead
        const on = open.includes(t) ? t : open[0],
          was = gs[on.who].lastPick;
        if (
          was &&
          was.act === 'guard' &&
          !isRangedFighter(u.cfg) &&
          !catLocked(w, 'dispel') &&
          Math.random() < MAV_AI.grip
        )
          return Object.assign(att, { cat: 'dispel', act: 'grapple', target: on.who });
        return Object.assign(att, { target: (open.includes(t) ? t : open[0]).who });
      }
    }
    if (!mavStep(w, 'shadow')) return a;
    // somebody to make for: the one a blow from nowhere would do most to, caster and archer first, and not far
    const walk = walkField(u.tx, u.ty),
      steps = f =>
        Math.min(
          ...[-1, 0, 1].flatMap(dx => [-1, 0, 1].map(dy => walk.get(key(f.tx + dx, f.ty + dy)) ?? 99))
        );
    const far = f => (isRangedFighter(u.cfg) ? Math.max(0, dist(u.tx, u.ty, f.tx, f.ty) - BOW_R) : steps(f));
    const score = f =>
      Math.min(gs[f.who].hp, hit(f)) / 3 +
      (hit(f) >= gs[f.who].hp ? 3 : 0) +
      (f.cfg.fighter && !isRangedFighter(f.cfg) ? 0 : MAV_AI.soft) -
      far(f) * 0.8 +
      (gs[w].prey === f.who ? 1 : 0);
    const prey = foes.slice().sort((p, q) => score(q) - score(p))[0];
    const wait = { type: 'el', cat: 'protect', act: 'guard', target: prey.who, prey: prey.who, ok: true };
    gs[w].prey = prey.who;
    if (hid) return wait;
    if (canGift(w, 'hide')) {
      // a friend in trouble, from the third step
      const mate =
        mavStep(w, 'shadow') >= GIFTS.shadow.friend &&
        B.units.find(
          f =>
            f !== u &&
            !f.out &&
            f.team === u.team &&
            !isHid(f.who) &&
            gs[f.who].hp < gs[f.who].maxHp * 0.35 &&
            dist(u.tx, u.ty, f.tx, f.ty) <= SPELL_R - 2 &&
            bladeFoes(u).some(b => cheb(b.tx, b.ty, f.tx, f.ty) <= moveOf(b) + 1)
        );
      if (mate && Math.random() < MAV_AI.friend) return giftPick(w, 'hide', { ally: mate.who });
      // hidden now, there next round
      if (far(prey) <= moveOf(u) * 2 && Math.random() < MAV_AI.hide)
        return giftPick(w, 'hide', { prey: prey.who });
    }
    return a;
  }
  // a trained fighter's Attack may become one of their techniques (TECHS in js/duel/fighters/techniques.js), whichever side they're on
  function techPick(u, a, taken) {
    if (B.easy || a.over || a.burrow || a.controlled || a.minion != null) return;
    const techs = techsOf(u.who);
    if (!techs.length) return;
    if (a.act === 'grapple' && techs.includes('takedown')) a.tech = 'takedown'; // theirs always is
    if (a.act !== 'attack') return;
    const foes = B.units.filter(f => !f.out && f.team !== u.team),
      beside = (f, t) => cheb(t.x, t.y, f.tx, f.ty) <= 1,
      tgt = unitOf(a.target);
    if (techs.includes('cleave') && Math.random() < TECH_AI.cleave) {
      let best = [];
      for (const t of reach(u, taken).values()) {
        const near = foes.filter(f => beside(f, t));
        if (near.length > Math.max(1, best.length) || (near.length === best.length && near.includes(tgt)))
          best = near;
      }
      if (best.length > 1) {
        if (!best.includes(tgt)) a.target = best.sort((p, q) => gs[p.who].hp - gs[q.who].hp)[0].who;
        a.tech = 'cleave';
        return;
      }
    }
    const friends = B.units.filter(f => !f.out && f.team === u.team);
    if (techs.includes('pin') && Math.random() < TECH_AI.pin) {
      // a blade still on its way to one of them, the nearest: hold it there
      const tiles = [...reach(u, taken).values()],
        gap = f => Math.min(...friends.map(m => cheb(m.tx, m.ty, f.tx, f.ty)));
      const coming = foes
        .filter(
          f =>
            f.cfg.fighter &&
            !isRangedFighter(f.cfg) &&
            !rooted(f) &&
            gap(f) > 1 &&
            tiles.some(t => canHit(u, a, f, t.x, t.y))
        )
        // the one everybody's after first: it takes harder blows while it's held
        .sort((p, q) => (q === tgt) - (p === tgt) || gap(p) - gap(q))[0];
      if (coming) {
        a.target = coming.who;
        a.tech = 'pin';
        return;
      }
    }
    if (!tgt) return;
    const tiles = [...reach(u, taken).values()],
      p = Math.random();
    if (techs.includes('rank')) {
      // from behind a friend who has them already, or to stay out of a blade's reach
      const held = friends.some(f => f !== u && cheb(f.tx, f.ty, tgt.tx, tgt.ty) <= 1);
      const spot = tiles.some(
        t => cheb(t.x, t.y, tgt.tx, tgt.ty) === 2 && canHit(u, { ...a, tech: 'rank' }, tgt, t.x, t.y)
      );
      const only = !tiles.some(t => beside(tgt, t)); // a plain blow wouldn't get there
      if (spot && (only || p < (held ? TECH_AI.rank : TECH_AI.rankAny))) a.tech = 'rank';
    }
    if (techs.includes('charge') && !beside(tgt, { x: u.tx, y: u.ty })) {
      if (tiles.some(t => t.d >= TECHS.charge.run && beside(tgt, t)) && p < TECH_AI.charge) a.tech = 'charge';
    }
    if (techs.includes('stagger') && !effectsOf(gs[tgt.who], 'stagger').length) {
      // someone who lives by their blows
      if ((tgt.cfg.fighter || tgt.cfg.echo) && p < TECH_AI.stagger) a.tech = 'stagger';
    }
    if (techs.includes('harry') && !tgt.cfg.fighter && p < TECH_AI.harry) a.tech = 'harry';
    if (techs.includes('crush') && !a.tech) {
      const was = gs[tgt.who].lastPick;
      if (p < (was && was.act === 'guard' ? TECH_AI.crushGuard : TECH_AI.crush)) a.tech = 'crush';
    }
    if (techs.includes('breaker') && magicOn(tgt.who) && p < TECH_AI.breaker) a.tech = 'breaker';
    if (
      techs.includes('brace') &&
      !a.tech &&
      braceWorth(
        u,
        tiles.some(t => beside(tgt, t))
      )
    )
      a.tech = 'brace';
    if (techs.includes('twin') && canTwin(u) && p < TECH_AI.twin) {
      // two light arrows, if that's more than one good one gets through their armour
      const does = (f, m) =>
        Math.min(gs[f.who].hp, Math.max(1, Math.round(physOf(u.who).atk * m) - armourAgainst(f.who, u.who)));
      const m = TECHS.twin.mult;
      const both = tiles.some(
        t =>
          canHit(u, a, tgt, t.x, t.y) &&
          foes.some(f => f !== tgt && canHit(u, a, f, t.x, t.y) && does(tgt, m) + does(f, m) > does(tgt, 1))
      );
      if (both) a.tech = 'twin';
    }
    // whoever shoots or casts
    if (
      techs.includes('suppress') &&
      (!tgt.cfg.fighter || isRangedFighter(tgt.cfg)) &&
      !effectsOf(gs[tgt.who], 'suppressed').length &&
      p < TECH_AI.suppress
    )
      a.tech = 'suppress';
    if (techs.includes('retreat') && beside(tgt, { x: u.tx, y: u.ty })) {
      const on = foes.filter(f => beside(f, { x: u.tx, y: u.ty })).length,
        me = gs[u.who];
      if ((on > 1 || me.hp < me.maxHp * 0.45) && p < TECH_AI.retreat) a.tech = 'retreat';
    }
    if (techs.includes('takedown') && !['ranged', 'reach', 'spine'].includes(tgt.cfg.trait)) {
      if (tiles.some(t => beside(tgt, t)) && p < TECH_AI.takedown)
        Object.assign(a, { cat: 'dispel', act: 'grapple', tech: 'takedown' });
    }
    if (techs.includes('aim') && canAim(u) && armourOn(gs[tgt.who])) {
      const press = foes.some(
        f => f.cfg.fighter && !isRangedFighter(f.cfg) && beside(f, { x: u.tx, y: u.ty })
      );
      if (!a.tech && !press && canHit(u, a, tgt, u.tx, u.ty) && p < TECH_AI.aim) a.tech = 'aim';
    }
    if (techs.includes('bash')) {
      // off a caster's or an archer's back, above all
      const atSoft = friends.some(
        f =>
          f !== u &&
          (!f.cfg.fighter || isRangedFighter(f.cfg)) &&
          cheb(f.tx, f.ty, tgt.tx, tgt.ty) <= 1 &&
          tgt.cfg.fighter
      );
      // … or with friends there to make the most of it
      const mates = friends.filter(f => f !== u && cheb(f.tx, f.ty, tgt.tx, tgt.ty) <= 2).length;
      if (Math.random() < (atSoft ? TECH_AI.bash : mates ? TECH_AI.bashMates : TECH_AI.bashAny))
        a.tech = 'bash';
    }
  }
  // the AI's picks: the duel AI chooses what to cast and at whom; this decides where to stand for it.
  // `led`: you and those you lead, whose picks are already made
  function commitAll(led) {
    led = led || [];
    const taken = new Set();
    B.teamAim = {}; // who each side is aiming at this round, so teammates pile on (teamChoose)
    for (const h of led) {
      if (!h.planTile) continue;
      taken.add(key(h.planTile.x, h.planTile.y));
      const ha = gs.pending[h.who];
      if (ha && ha.target && mustAim(h.who, ha)) aimAt(h, ha.target);
    }
    const ai = B.units.filter(u => !u.out && !led.includes(u));
    // melee first, so they claim the tiles next to their targets before the casters pick a spot
    ai.sort(
      (a, b) =>
        (isRangedFighter(a.cfg) || !a.cfg.fighter ? 1 : 0) -
        (isRangedFighter(b.cfg) || !b.cfg.fighter ? 1 : 0)
    );
    // whoever covers a friend (Kazt, Ponn) and Overwatch plan last, once they know where the friends will be
    ai.sort((a, b) => (a.cfg.perk ? 1 : 0) - (b.cfg.perk ? 1 : 0));
    const waits = new Map(); // whoever protects a friend stands by where that friend will be, so plans last
    for (let i = 0; i < ai.length; i++) {
      const u = ai[i];
      let a = waits.get(u);
      if (!a)
        try {
          a = teamChoose(u, taken);
          if (u.cfg.perk && !a.controlled && !a.potion) a = perkPick(u, taken) || a;
          if (!a.line && !a.over && !a.burrow) a = standPick(u, a) || a;
          techPick(u, a, taken);
          if (isSpelljack(u.who) && !B.easy && !a.controlled && !a.potion) a = mavPlan(u, a, taken);
          const m = (a.cover || a.gift === 'hands') && a.ally !== u.who && unitOf(a.ally);
          if (m && !m.planTile && !waits.has(u)) {
            waits.set(u, a);
            ai.push(u);
            continue;
          }
        } catch (e) {
          console.error(e);
          a = { type: 'el', cat: 'pass', ok: true };
        }
      trustRoll(u, a);
      planAI(u, a, taken);
      gs.pending[u.who] = a;
    }
    reveal();
  }
  function planAI(u, a, taken) {
    // under Thessaly's Control its own side are the ones it goes for this round
    const r = reach(u, taken),
      ord = orderFor(u);
    let foes = B.units.filter(
      f => !f.out && f !== u && (a.controlled ? f.team === u.team : f.team !== u.team)
    );
    const seen = foes.filter(f => !unseen(u, f));
    if (seen.length) foes = seen;
    let tiles = [...r.values()];
    const nearFoe = t => Math.min(99, ...foes.map(f => dist(t.x, t.y, f.tx, f.ty)));
    if (ord === 'hold' || standsStill(a))
      tiles = tiles.filter(t => t.d === 0); // hold the ground: nobody moves
    else if (ord === 'fallback') {
      // fall back: only tiles further from the foe than where they stand (or as far)
      const now = nearFoe({ x: u.tx, y: u.ty });
      const back = tiles.filter(t => nearFoe(t) >= now + (t.d ? 0.5 : 0));
      if (back.length) tiles = back;
    }
    const meleeFoes = foes.filter(f => f.cfg.fighter && !isRangedFighter(f.cfg));
    const threat = t => meleeFoes.filter(f => cheb(t.x, t.y, f.tx, f.ty) <= 1).length;
    // casters and archers don't want company; on Fall back nobody does
    const keepsAway = ord === 'fallback' || !(u.cfg.fighter && !isRangedFighter(u.cfg));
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
    // a bodyguard keeps beside you if she can: her tiles are the ones next to where you'll be, where there are any
    if (u.cfg.perk === 'bodyguard' && ord !== 'hold') {
      const h = hero(),
        p = h && h !== u && !h.out && h.team === u.team && placeOf(h);
      const by = p ? tiles.filter(t => cheb(t.x, t.y, p.x, p.y) <= 1) : [];
      if (by.length) tiles = by;
      else if (p) {
        const near = Math.min(...tiles.map(t => cheb(t.x, t.y, p.x, p.y)));
        tiles = tiles.filter(t => cheb(t.x, t.y, p.x, p.y) === near);
      }
    }
    if (mustAim(u.who, a)) {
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
      if (ok.length) {
        // a Cleave wants two of them beside it, a Twin Shot two in reach
        const two = t =>
          (a.tech === 'cleave' && foes.filter(f => cheb(t.x, t.y, f.tx, f.ty) <= 1).length > 1) ||
          (a.tech === 'twin' && foes.filter(f => canHit(u, a, f, t.x, t.y)).length > 1)
            ? 4
            : 0;
        // … a Charge its run, and the second rank stands behind the first
        const run = t => (a.tech === 'charge' && t.d < TECHS.charge.run ? 5 : 0),
          behind = t =>
            a.tech === 'rank' ? threat(t) * 3 + (cheb(t.x, t.y, tgt.tx, tgt.ty) < 2 ? 3 : 0) : 0;
        pick = best(ok, t => t.d * 0.4 + (keepsAway ? threat(t) * 3 : 0) - two(t) + run(t) + behind(t));
      } else {
        // nobody in reach: close in (a fighter raises its guard as it comes; a caster gathers mana)
        let near = tgt || foes[0];
        if (near) {
          let steps = walkField(near.tx, near.ty);
          const here = key(u.tx, u.ty);
          if (!steps.has(here)) {
            // no way round to that one: the nearest foe there is a way to
            const mine = walkField(u.tx, u.ty),
              far = f => mine.get(key(f.tx, f.ty)) ?? 1e9;
            const other = foes.slice().sort((p, q) => far(p) - far(q))[0];
            if (far(other) < 1e9) {
              near = other;
              steps = walkField(near.tx, near.ty);
            }
          }
          const byFoot = steps.has(here);
          pick = best(
            tiles,
            t =>
              (byFoot ? (steps.get(key(t.x, t.y)) ?? 1e6) : 0) +
              dist(t.x, t.y, near.tx, near.ty) * (byFoot ? 0.01 : 1) +
              (keepsAway ? threat(t) * 3 : 0)
          );
        }
        // a blade keeps its blow: if it runs into a foe on the way (zone of control), the blow lands there
        if (a.act) a.target = (near || {}).who || a.target;
        else if (!a.controlled && canMeditate(u.who))
          Object.assign(a, { cat: 'meditate', act: undefined, ok: true });
        else Object.assign(a, { cat: 'pass', ok: true });
      }
    } else {
      // a ward, a Guard, Meditate: casters step back from blades; fighters step up
      const near =
        unitOf(a.prey) ||
        foes.slice().sort((p, q) => dist(u.tx, u.ty, p.tx, p.ty) - dist(u.tx, u.ty, q.tx, q.ty))[0];
      if (keepsAway) pick = best(tiles, t => threat(t) * 3 + t.d * 0.3);
      else if (near) {
        const steps = walkField(near.tx, near.ty),
          byFoot = steps.has(key(u.tx, u.ty));
        const off = t => (byFoot ? (steps.get(key(t.x, t.y)) ?? 1e6) : cheb(t.x, t.y, near.tx, near.ty));
        pick = best(tiles, t => Math.max(0, off(t) - 1) + t.d * 0.1);
      }
      // Stand By Me: step in beside the friend it guards
      const sbm = a.sig && a.ally && a.ally !== u.who && sigById(u.who, a.sig);
      const mate = sbm && sbm.el && sbm.el.standBy && unitOf(a.ally);
      if (mate) pick = best(tiles, t => Math.max(0, cheb(t.x, t.y, mate.tx, mate.ty) - 1) * 2 + t.d * 0.1);
      // Protect: beside them, or as near as they can get
      const ward = (a.cover || a.gift === 'hands') && a.ally !== u.who && unitOf(a.ally);
      if (ward) pick = best(tiles, t => cheb(t.x, t.y, placeOf(ward).x, placeOf(ward).y) * 2 + t.d * 0.1);
      // Hold the Line: where it covers the most friends, the pressed ones first
      if (a.line) {
        const mates = B.units.filter(f => f !== u && !f.out && f.team === u.team),
          blades = bladeFoes(u);
        const worth = m => {
          const p = placeOf(m);
          return (
            (m.hero ? 1.2 : 1) + (blades.some(f => cheb(f.tx, f.ty, p.x, p.y) <= moveOf(f) + 1) ? 1.5 : 0)
          );
        };
        pick = best(
          tiles,
          t =>
            t.d * 0.1 -
            mates
              .filter(m => cheb(t.x, t.y, placeOf(m).x, placeOf(m).y) <= 1)
              .reduce((n, m) => n + worth(m), 0) -
            blades.filter(f => cheb(t.x, t.y, f.tx, f.ty) <= 1).length * 0.5
        );
      }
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

  // ── the captain's orders (Front Lines and any fight where you have a side): what your side does this round ──
  //   advance  the team AI as it is: close in, take the shot
  //   hold     nobody on your side moves; they cast or swing from where they stand
  //   fallback they only step away from the foe, and keep their distance
  //   focus    everyone who can reach it goes for the foe your own pick is aimed at
  const ORDERS = {
    advance: ['⚔', 'Advance', 'Close in and take the shot (as they would anyway).'],
    hold: ['🛡', 'Hold', 'Stay where you stand: cast or swing from here.'],
    fallback: ['↩', 'Fall back', 'Step away from the foe and keep your distance.'],
    focus: ['🎯', 'Focus', 'Everyone who can reach them goes for the foe you aim at.']
  };
  // the order that applies to this unit: your side, not you, while you're up and giving orders
  function orderFor(u) {
    const h = hero();
    if (!B.orders || !h || h.out || u === h || u.team !== h.team) return null;
    return B.orders;
  }
  const hasSquad = () => {
    const h = hero();
    return !!h && B.units.some(u => u !== h && !u.out && u.team === h.team);
  };
  // ── the team AI (field battles only: the duel's own AI, for one-on-one, is left as it is) ──
  // The duel AI (elemAIChoose) knows how to beat the one wizard in front of it. In a team fight on the map
  // it also has to think about its side and the ground, so teamChoose starts from the duel AI's pick, then:
  //   • protects: a wizard wards an ally who is being ganged or is low, not only itself (and no Fortress
  //     turtling: that personality is switched off in field battles, see FB.start);
  //   • focuses: aims at a foe its side is already hitting, one it can finish, one it can actually reach
  //     this round (a clear line from a tile it can get to), a dangerous caster before a soldier; a blade
  //     goes for the nearest foe, above all one that's on its own side's casters;
  //   • a Greater strike goes where it catches the most foes (the burst, AOE_R).
  const TEAM_AI = {
    guardAlly: 0.65, // how often a wizard wards an endangered ally when one needs it
    allyLow: 0.45, // an ally below this share of their HP is endangered
    allyGanged: 2, // … or one that this many foes aimed at last round
    focus: 1.6, // per teammate already aiming at a foe this round
    lastFocus: 0.8, // per teammate who aimed at it last round
    // the other side shares its blows out instead (they used to snowball onto the hero):
    spread: 1.6, // per teammate already aiming at that foe this round, this much less
    spreadLast: 0.5, // … and per teammate who aimed at it last round
    whim: 2, // … and up to this much of their own fancy, so they don't all pick alike
    finish: 4, // a foe this pick could knock out
    caster: 1.2, // a wizard (not a fighter)
    near: 0.3, // per tile away
    bodyguard: 2.2, // a blade's foe standing at its own casters
    keep: 1, // the duel AI's own choice (it knows about wards, curses and buffs)
    healAlly: 0.7, // how often a healer mends a hurt ally (healPick) …
    healBelow: 0.7, // … one below this share of their HP, and worse off than the healer
    burst: 1.5, // per other foe a Greater strike would catch
    taunted: 3, // whoever has goaded them (Taunt), for a blow
    focusOrder: 8 // the captain's 🎯 Focus: the foe the hero is aiming at
  };
  const aimAt = (u, w) => {
    const m = B.teamAim[u.team] || (B.teamAim[u.team] = {});
    m[w] = (m[w] || 0) + 1;
  };
  function teamChoose(u, taken) {
    const r = reach(u, taken);
    let a = elemAIChoose(u.who);
    if (a.controlled) return a; // under Thessaly's Control: her pick, aimed at its own side
    if (!u.cfg.fighter && !a.potion) {
      const sup = supportPick(u, a);
      if (sup) a = sup;
    }
    // everyone they could see has gone into hiding: no use swinging at the air
    if (
      !isSpelljack(u.who) &&
      mustAim(u.who, a) &&
      B.units.every(f => f.out || f.team === u.team || unseen(u, f)) &&
      Math.random() < MAV_AI.blind
    )
      if (u.cfg.fighter) a = { type: 'el', cat: 'protect', act: 'guard', target: a.target, ok: true };
      else if (canMeditate(u.who)) a = { type: 'el', cat: 'meditate', target: a.target, ok: true };
    if (mustAim(u.who, a)) {
      const t = teamTarget(u, a, r);
      if (t && t.who !== a.target) {
        a.target = t.who;
        a.minion = undefined;
      }
      aimAt(u, a.target);
    }
    return a;
  }
  // a healer (Sylvara's Regen, a heal spell) mends a hurt ally in reach who isn't already being healed:
  // the duel AI only thinks of the caster's own HP, so on the map it kept its Regen to itself
  function healPick(u, allies) {
    const w = u.who;
    const sps = sigSpells(w, 'protect').filter(
      sp =>
        (sp.el.kind === 'buff' && sp.el.effect && sp.el.effect.type === 'regen') ||
        (sp.el.kind === 'instant' && sp.el.action && sp.el.action.type === 'heal')
    );
    if (!sps.length) return null;
    const mine = gs[w].hp / gs[w].maxHp;
    const hurt = allies
      .filter(f => {
        const fs = gs[f.who];
        return (
          fs.hp / fs.maxHp < TEAM_AI.healBelow &&
          fs.hp / fs.maxHp < mine - 0.1 &&
          !effectsOf(fs, 'regen').length
        );
      })
      .sort((p, q) => gs[p.who].hp / gs[p.who].maxHp - gs[q.who].hp / gs[q.who].maxHp)[0];
    if (!hurt || Math.random() > TEAM_AI.healAlly) return null;
    for (const sp of sps) {
      const tier = [2, 3, 1].find(t => !sigBlocked(w, sp, t));
      if (!tier) continue;
      if (!canKeepUp(w, sp)) continue; // it couldn't pay the upkeep (spellUpkeep)
      return {
        type: 'el',
        cat: 'protect',
        elem: sp.el.elem,
        tier,
        sig: sp.id,
        ok: Math.random() < (aiDifficulty === 'easy' ? 0.78 : 0.9),
        ally: hurt.who,
        target: foesOf(w)[0] || w
      };
    }
    return null;
  }
  // an ally who needs a ward more than this wizard needs its own pick
  function supportPick(u, a) {
    const w = u.who,
      st = gs[w];
    if (catLocked(w, 'protect') || (a.cat === 'protect' && a.ally && a.ally !== w)) return null;
    const allies = B.units.filter(
      f => !f.out && f !== u && f.team === u.team && dist(u.tx, u.ty, f.tx, f.ty) <= SPELL_R
    );
    const heal = healPick(u, allies);
    if (heal) return heal;
    let best = null,
      bs = 0;
    for (const f of allies) {
      const fs = gs[f.who];
      if (wardTotal(fs) >= 15) continue;
      const low = fs.hp / fs.maxHp < TEAM_AI.allyLow,
        ganged = ((gs.focus && gs.focus[f.who]) || []).length >= TEAM_AI.allyGanged;
      const sc = (low ? 1.2 : 0) + (ganged ? 1 : 0) + (f.hero ? 0.2 : 0);
      if (sc > bs) {
        bs = sc;
        best = f;
      }
    }
    if (!best || bs < 1 || Math.random() > TEAM_AI.guardAlly) return null;
    // Stand By Me (Wil / Nell): a ward on them and a guard beside them, when blows are what's coming
    const sbm = sigSpells(w, 'protect').find(sp => sp.el.standBy);
    const blows = B.units.some(
      f =>
        !f.out &&
        f.team !== u.team &&
        f.cfg.trait !== 'echo' && // an Echo's blow is a spell: the guard does nothing against it
        physThreat(f.who) >= 0.35 &&
        dist(f.tx, f.ty, best.tx, best.ty) <= moveOf(f) + 1.5
    );
    if (sbm && blows && dist(u.tx, u.ty, best.tx, best.ty) <= moveOf(u) + 1.5) {
      const tier = [2, 3, 1].find(t => !sigBlocked(w, sbm, t));
      if (tier)
        return {
          type: 'el',
          cat: 'protect',
          elem: sbm.el.elem,
          tier,
          sig: sbm.id,
          ok: Math.random() < (aiDifficulty === 'easy' ? 0.78 : 0.9),
          ally: best.who,
          target: foesOf(w)[0] || w
        };
    }
    // a plain ward in an element the foes can't unravel if there is one, at the best ring it can pay for
    const els = ELEMENTS.map(e => e.id).filter(
      e => !slotAt(w, 'protect', e) && !elemForbidden(w, e, 'protect')
    );
    if (!els.length) return null;
    const safe = els.filter(e => foesCantCast(w, opposedElem(e)));
    const elem = (safe.length ? safe : els)[Math.floor(Math.random() * (safe.length || els.length))];
    const tier = [2, 3, 1].find(t => !ringUnlearnt(w, t) && elemCost(w, 'protect', t, elem) <= st.mana);
    if (!tier) return null;
    return {
      type: 'el',
      cat: 'protect',
      elem,
      tier,
      ok: Math.random() < (aiDifficulty === 'easy' ? 0.78 : 0.9),
      ally: best.who,
      target: foesOf(w)[0] || w
    };
  }
  // who to aim at, from the foes this pick can reach this round
  function teamTarget(u, a, r) {
    const w = u.who,
      tiles = [...r.values()],
      melee = reachOf(u, a) <= 1;
    const foes = B.units.filter(f => !f.out && f.team !== u.team);
    let cands = foes.filter(f => tiles.some(t => canHit(u, a, f, t.x, t.y)));
    if (!cands.length) return null;
    // Thessaly's Siren's Veil: look past her while anyone else in reach will do, unless mage sight sees through
    const plain = cands.filter(f => !hiddenFrom(w, f.who));
    if (plain.length) cands = plain;
    const opens = f => mavStep(w, 'ambush') && openingOn(w, f.who);
    const mine = (B.teamAim && B.teamAim[u.team]) || {};
    const casters = B.units.filter(f => !f.out && f.team === u.team && !f.cfg.fighter);
    const est0 = a.act
      ? physOf(w).atk
      : a.cat === 'damage'
        ? ELEM_CATS.damage.power[(a.tier || 2) - 1] || 15
        : 0;
    const theirs = u.team !== (hero() || {}).team;
    let best = null,
      bs = -1e9;
    for (const f of cands) {
      const fs = gs[f.who],
        ward = wardTotal(fs);
      const on = mine[f.who] || 0,
        before = ((gs.focus && gs.focus[f.who]) || []).filter(x => (unitOf(x) || {}).team === u.team).length;
      let sc = 0;
      // a spelljack's blow: what it's worth through their armour, with the opening or without
      const est =
        mavStep(w, 'ambush') && a.act
          ? opens(f)
            ? nowhereWorth(w, f.who)
            : est0 - armourAgainst(f.who, w)
          : est0;
      if (est !== est0 || opens(f)) sc += est * MAV_AI.worth;
      if (a.act && mavStep(w, 'hunting') && gs[w].quarry === f.who) sc += MAV_AI.quarry;
      if (theirs) sc += Math.random() * TEAM_AI.whim - on * TEAM_AI.spread - before * TEAM_AI.spreadLast;
      else sc += (1 - fs.hp / fs.maxHp) * 2 + on * TEAM_AI.focus + before * TEAM_AI.lastFocus;
      if (est && fs.hp + (a.act ? 0 : ward) <= est) sc += TEAM_AI.finish;
      if (!f.cfg.fighter) sc += TEAM_AI.caster;
      sc -= TEAM_AI.near * Math.min(...tiles.map(t => dist(t.x, t.y, f.tx, f.ty)));
      if (f.who === a.target) sc += TEAM_AI.keep;
      if (a.act && tauntedBy(w) === f.who) sc += TEAM_AI.taunted;
      // 🎯 Focus: the foe your own pick is aimed at
      if (orderFor(u) === 'focus') {
        const ha = gs.pending[hero().who];
        if (ha && ha.target === f.who && needsTarget(hero().who, ha)) sc += TEAM_AI.focusOrder;
      }
      if (a.cat === 'dispel') sc += ward / 20;
      else if (!a.act) sc -= ward / 30;
      if (melee && casters.some(c => cheb(c.tx, c.ty, f.tx, f.ty) <= 2)) sc += TEAM_AI.bodyguard;
      if (hitsAllFoes(w, a))
        sc += foes.filter(o => o !== f && dist(o.tx, o.ty, f.tx, f.ty) <= AOE_R).length * TEAM_AI.burst;
      if (sc > bs) {
        bs = sc;
        best = f;
      }
    }
    return best;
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
        target: mustAim(u.who, a) ? a.target : a.ally || null
      };
    }
    renderPanel();
    later(1300, startMoves);
  }
  // Everyone moves at once, a tile a step. Nobody walks through anyone: a step onto a tile that's still
  // taken (or that two want) is blocked, and that fighter stops. Stepping next to a foe stops you and
  // them both (engaged), so two blades meeting in the street stop face to face and their blows land.
  function startMoves() {
    if (!B) return;
    B.phase = 'move';
    const h = hero(),
      live = B.units.filter(u => !u.out);
    const pos = new Map(live.map(u => [u, { x: u.tx, y: u.ty }]));
    const path = new Map();
    for (const u of live) {
      if (!u.planTile) continue;
      const p = u.planPath || [];
      if (p.length) path.set(u, p.slice());
      u.planPath = null;
      u.track = [{ x: u.tx, y: u.ty }];
      u.engaged = null;
    }
    // Blows at close quarters (the user's rules): a foe already next to the one it Attacks or Grapples this
    // round can't be dodged by stepping away. An Attack lands as they go (`a.struck`: movesDone keeps it,
    // wherever they end up), and they still move; a Grapple holds them where they stand (⚔ Caught). Bows,
    // blasts and spells do neither: you can still move out of their reach.
    for (const u of live) u.caught = null;
    for (const f of live) {
      const a = gs.pending[f.who];
      if (!a) continue;
      a.struck = false;
      // a Second Rank at someone already beside them is a plain Attack
      if (a.tech === 'rank') {
        const t = unitOf(a.target);
        if (t && cheb(f.tx, f.ty, t.tx, t.ty) <= 1) a.tech = undefined;
      }
      // Hold the Line, from Veteran: foes already beside him can't slip past
      if (a.line && fighterLevel(f.who) >= PERKS.line.hold)
        for (const t of live)
          if (t.team !== f.team && cheb(f.tx, f.ty, t.tx, t.ty) <= 1) {
            path.delete(t);
            t.caught = t.caught || f;
            t.engaged = t.engaged || f;
          }
      if (!a.act || a.act === 'guard' || a.tech === 'brace' || a.minion != null || reachOf(f, a) > 1)
        continue;
      const t = unitOf(a.target);
      if (!t || t.out || t === f || (t.team === f.team && !a.controlled)) continue;
      if (cheb(f.tx, f.ty, t.tx, t.ty) > 1) continue;
      if (a.act === 'grapple') {
        path.delete(t);
        t.caught = t.caught || f;
        t.engaged = t.engaged || f;
      } else a.struck = true;
    }
    const at = (x, y) => [...pos.entries()].find(([, p]) => p.x === x && p.y === y);
    for (let step = 0; step < Math.max(MOVE, ...live.map(moveOf)); step++) {
      let movers = [...path.keys()].filter(u => path.get(u).length > step);
      const claimed = new Set();
      let progress = true;
      const moved = [];
      while (progress) {
        progress = false;
        for (const u of movers.slice()) {
          const t = path.get(u)[step],
            k = key(t.x, t.y);
          if (claimed.has(k) || at(t.x, t.y)) continue;
          claimed.add(k);
          pos.set(u, { x: t.x, y: t.y });
          moved.push(u);
          movers = movers.filter(m => m !== u);
          progress = true;
        }
      }
      // whoever couldn't step is blocked where they stand
      for (const u of movers) {
        const t = path.get(u)[step],
          o = at(t.x, t.y);
        path.set(u, path.get(u).slice(0, step));
        u.blocked = o ? o[0] : true;
      }
      // zone of control: stepping next to a foe ends both moves
      for (const u of moved) {
        const p = pos.get(u);
        for (const f of live) {
          if (f.team === u.team || f === u) continue;
          const q = pos.get(f);
          if (cheb(p.x, p.y, q.x, q.y) > 1) continue;
          // (someone hidden stops nobody but the one they've come for)
          const comesFor = (m, o) =>
            mustAim(m.who, gs.pending[m.who] || {}) && gs.pending[m.who].target === o.who;
          if ((isHid(u.who) && !comesFor(u, f)) || (isHid(f.who) && !comesFor(f, u))) continue;
          u.engaged = u.engaged || f;
          f.engaged = f.engaged || u;
          for (const m of [u, f]) if (path.has(m)) path.set(m, path.get(m).slice(0, step + 1));
        }
      }
      // Overwatch: the first foe to step near a friend is shot instead of the one he aimed at, and stops where
      // they are (from Elite, a second one too)
      for (const u of live) {
        const a = gs.pending[u.who];
        if (!a || !a.over) continue;
        const p = pos.get(u);
        while ((a.stops || 0) < perkAt(u.who, 'shots')) {
          const f = moved.find(m => {
            const q = pos.get(m);
            return (
              m.team !== u.team &&
              m.pinned !== u &&
              dist(p.x, p.y, q.x, q.y) <= BOW_R + 0.01 &&
              los(p.x, p.y, q.x, q.y) &&
              live.some(
                c => c.team === u.team && cheb(pos.get(c).x, pos.get(c).y, q.x, q.y) <= PERKS.overwatch.near
              )
            );
          });
          if (!f) break;
          a.stops = (a.stops || 0) + 1;
          if (a.stops === 1) a.target = f.who;
          else a.also = f.who;
          a.struck = true;
          f.pinned = u;
          if (path.has(f)) path.set(f, path.get(f).slice(0, step + 1));
        }
      }
      for (const u of live) if (u.track) u.track.push({ ...pos.get(u) });
    }
    // Burrow: once everyone has stopped, up beside the one it went for, wherever they got to
    for (const u of live) {
      const a = gs.pending[u.who],
        t = a && a.burrow && !u.caught && unitOf(a.target);
      if (!t || t.out) continue;
      const q = pos.get(t),
        p = pos.get(u),
        spots = [];
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          if ((dx || dy) && walkable(q.x + dx, q.y + dy) && !at(q.x + dx, q.y + dy))
            spots.push({ x: q.x + dx, y: q.y + dy });
      const to = spots.sort((m, n) => dist(m.x, m.y, p.x, p.y) - dist(n.x, n.y, p.x, p.y))[0];
      if (!to) continue;
      pos.set(u, to);
      a.struck = true;
      u.dug = true;
      u.dugRound = B.round;
      u.track = [{ x: u.tx, y: u.ty }, to];
    }
    for (const u of live) if (u.track) u.planTile = pos.get(u);
    B.moveT = 0;
    renderPanel();
  }
  function movesDone() {
    // traps on the way: the first one each of your side steps on or through springs (o.traps)
    if (B.traps && B.traps.length)
      for (const u of B.units) {
        if (u.out || u.team !== B.trapTeam) continue;
        const way = (u.track || []).slice(1);
        if (u.planTile) way.push(u.planTile);
        const t = way.map(p => trapAt(p.x, p.y)).find(Boolean);
        if (t) springTrap(u, t);
      }
    for (const u of B.units) {
      if (u.out || !u.planTile) continue;
      // how many tiles they really covered, for a Charge
      u.ran = (u.track || []).filter((p, i, l) => i && (p.x !== l[i - 1].x || p.y !== l[i - 1].y)).length;
      u.tx = u.planTile.x;
      u.ty = u.planTile.y;
      u.track = null;
      if (u.caught) float(u.who, '⚔ Caught', '#ffcf6a');
      else if (u.pinned) float(u.who, '🏹 Stopped', '#ffcf6a');
      else if (u.engaged) float(u.who, '⚔ Engaged', '#ffcf6a');
      else if (u.blocked) float(u.who, '⛔ Blocked', '#c8c0b0');
      if (u.dug) {
        float(u.who, '🦡 Up it comes!', '#ffcf6a');
        try {
          spawnParts(feet(u.tx, u.ty).x, feet(u.tx, u.ty).y - 6, '#8a6a48', 22);
        } catch (e) {}
      }
      u.dug = false;
      u.blocked = null;
      u.caught = null;
      u.pinned = null;
    }
    faceFoes();
    senseTraps();
    // a blade whose foe got away swings at whoever is in its face instead (engaged first)
    for (const u of B.units) {
      const a = !u.out && gs.pending[u.who];
      if (!a || !a.act || a.act === 'guard' || a.tech === 'brace' || a.struck) continue;
      if (reachOf(u, a) > 1 && a.tech !== 'rank') continue;
      const t = unitOf(a.target);
      if (t && !t.out && canHit(u, a, t)) continue;
      const near = B.units.filter(
        f => !f.out && f !== u && (a.controlled ? f.team === u.team : f.team !== u.team) && canHit(u, a, f)
      );
      const pick = near.includes(u.engaged) ? u.engaged : near[0];
      if (pick) {
        a.target = pick.who;
        a.minion = undefined;
      }
    }
    // a Cleave takes in whoever else is beside them now, a Twin Shot whoever else is in reach; with nobody there it's
    // a plain Attack
    for (const u of B.units) {
      const a = !u.out && gs.pending[u.who];
      if (!a || (a.tech !== 'cleave' && a.tech !== 'twin')) continue;
      const two = B.units
        .filter(f => !f.out && f.team !== u.team && f.who !== a.target && canHit(u, a, f))
        .sort((p, q) => gs[p.who].hp - gs[q.who].hp)[0];
      if (two) a.also = two.who;
      else a.tech = undefined;
    }
    for (const u of B.units) {
      const a = !u.out && gs.pending[u.who],
        t = a && unitOf(a.target);
      if (!a) continue;
      if (a.tech === 'aim') u.aimRound = B.round;
      if (a.tech === 'twin') u.twinRound = B.round;
      // a Set Spear: whoever came up to it (the one who stopped on it first), else whoever is beside them already
      if (a.tech === 'brace') {
        const near = B.units.filter(f => !f.out && f.team !== u.team && cheb(u.tx, u.ty, f.tx, f.ty) <= 1);
        const came = near.filter(f => f.ran);
        const on = came.includes(u.engaged) ? u.engaged : came[0] || (near.includes(t) ? t : near[0]);
        a.minion = undefined;
        if (on) {
          a.target = on.who;
          a.struck = true;
        }
        if (on && !came.length) a.tech = undefined;
      }
      // a Charge needs its run; without it, it's a plain Attack (and they aren't wide open)
      if (a.tech === 'charge') {
        if ((u.ran || 0) >= TECHS.charge.run) gs[u.who].chargeRound = gs.round;
        else a.tech = undefined;
      }
      // a Second Rank that ended up face to face is a plain Attack
      if (a.tech === 'rank' && t && cheb(u.tx, u.ty, t.tx, t.ty) <= 1) a.tech = undefined;
    }
    // reach is checked now everyone has moved: whoever is out of reach loses that pick
    B.whiffs = [];
    for (const u of B.units) {
      if (u.out) continue;
      const a = gs.pending[u.who];
      if (!a) continue;
      if (a.over && !a.struck && !a.aimed) {
        B.whiffs.push({ who: u.who, t: '🏹 Nobody came', lost: 'Overwatch' });
        gs.pending[u.who] = { type: 'el', cat: 'pass', ok: true };
      } else if (a.tech === 'brace' && !a.struck) {
        B.whiffs.push({ who: u.who, t: '🔱 Nobody came', lost: TECHS.brace.name });
        gs.pending[u.who] = { type: 'el', cat: 'pass', ok: true };
      } else if (needsTarget(u.who, a)) {
        const t = unitOf(a.target);
        if (t && !t.out && !a.struck && (a.burrow || !canHit(u, a, t))) {
          B.whiffs.push({
            who: u.who,
            t: a.act ? '💨 Out of reach' : '🚫 No clear shot',
            lost: describeElemAction(a, u.who).name
          });
          gs.pending[u.who] = { type: 'el', cat: 'pass', ok: true };
        }
      } else if (a.ally && a.ally !== u.who) {
        const al = unitOf(a.ally);
        if (
          !al ||
          al.out ||
          (a.gift === 'hands' ? cheb(u.tx, u.ty, al.tx, al.ty) > 1 : dist(u.tx, u.ty, al.tx, al.ty) > SPELL_R)
        )
          a.ally = u.who;
      }
    }
    resolve();
  }
  // your badger smells the round's magic: its favourite element cast nearby (by anyone, an Echo's blast too) stirs
  // it for the round, the opposite puts it off; both at once and it can't make up its mind
  function stirBadgers() {
    for (const u of B.units) {
      if (u.cfg.perk !== 'badger') continue;
      gs[u.who].stirred = 0;
      if (u.out || !u.cfg.fav) continue;
      let good = false,
        bad = false;
      for (const f of B.units) {
        if (f.out || f === u || dist(u.tx, u.ty, f.tx, f.ty) > PERKS.badger.near) continue;
        const a = gs.pending[f.who],
          e = a && a.act === 'attack' && f.cfg.echo ? f.cfg.echo : (castInfo(f, a) || {}).elem;
        if (!e) continue;
        good = good || e === u.cfg.fav;
        bad = bad || e === opposedElem(u.cfg.fav);
      }
      if (good === bad) continue;
      gs[u.who].stirred = good ? perkAt(u.who, 'mult') : PERKS.badger.sulk;
      const mend = good && perkAt(u.who, 'mend');
      if (mend) elemHeal(u.who, mend, '🦡');
      const e = elemById(good ? u.cfg.fav : opposedElem(u.cfg.fav));
      float(u.who, '🦡 ' + (good ? 'Loves that ' : 'Hates that ') + e.name, good ? '#ffd866' : '#c9a0a0');
    }
  }
  function resolve() {
    B.phase = 'resolve';
    B.intents = null;
    B.events = [];
    stirBadgers();
    // what everyone picked this round, after reach was checked (FB._log, for tests)
    (B.pickLog || (B.pickLog = [])).push(
      B.units
        .filter(u => !u.out && gs.pending[u.who])
        .map(u => {
          const a = gs.pending[u.who],
            w = (B.whiffs || []).find(x => x.who === u.who);
          return {
            r: B.round,
            key: u.key,
            mana: gs[u.who].mana,
            pick: w ? w.t + ' (' + w.lost + ')' : describeElemAction(a, u.who).name,
            at: a.target && mustAim(u.who, a) ? (unitOf(a.target) || {}).key : null
          };
        })
    );
    // the lost picks show first, then the duel plays the round live (its own timing and effects)
    for (const w of B.whiffs || []) float(w.who, w.t, '#c8c0b0');
    renderPanel();
    later((B.whiffs || []).length ? 800 : 150, () => {
      B.phase = 'playing';
      B.acting = null;
      B.alive = realNow();
      warp(pace());
      simMode = false;
      gs.myTurn = false;
      gs.busy = true;
      try {
        resolveSimRound();
      } catch (e) {
        console.error(e);
        roundOver();
      }
    });
  }
  function later(ms, fn) {
    const id = B;
    realTimeout(() => {
      if (B && B === id) fn();
    }, ms / pace());
  }
  // the duel ended its round (its beginPickPhase) or the battle (its showMultiEnd)
  function roundOver(team, ended) {
    if (!B || B.phase !== 'playing') return; // only once a round (a late call from a stalled round is ignored)
    unwarp();
    B.skip = false;
    syncOut();
    B.round = gs.round;
    const teams = [...new Set(B.units.filter(u => !u.out).map(u => u.team))];
    if (ended || gameEnded || teams.length <= 1 || B.round > MAX_ROUNDS) {
      // out of rounds with your side still up: nobody has won, so it breaks off (not a defeat). Only at the
      // round limit: a fight the duel ended may not have marked its last victim out yet (finish does)
      const h = hero();
      B.stalemate = !ended && !gameEnded && teams.length > 1 && (!h || teams.includes(h.team));
      gameEnded = true;
      finish(teams.length === 1 ? teams[0] : (team ?? null));
      return;
    }
    later(400, startPlan);
  }
  // who's down, as the duel sees it (a heal can bring someone back up before its KO check)
  function syncOut() {
    for (const u of B.units) {
      const st = gs[u.who];
      if (st.out && !u.out) {
        u.out = true;
        u.deadT = 0.001;
      }
      if (!st.out && u.out && st.hp > 0) {
        u.out = false;
        u.deadT = 0;
      }
    }
  }
  function finish(team) {
    B.phase = 'end';
    // the last blow ends the battle before the duel marks its victim out: anyone at 0 HP is down
    for (const u of B.units)
      if (!u.out && gs[u.who] && gs[u.who].hp <= 0) {
        u.out = true;
        u.deadT = 0.001;
      }
    B.focus = { wide: true };
    const h = hero(),
      won = team === (h ? h.team : 'A');
    banner(won ? 'Victory!' : team ? 'Defeat' : 'The fight breaks off', 3000);
    // the temporary healing fades off the bars as the fight ends
    trackLows();
    B.faded = B.units.some(u => tempHp(u.who) > 0);
    if (B.faded)
      later(700, () => {
        settleLows();
        float(h ? h.who : PLAYERS[0], 'The healing fades', '#f6e48e');
      });
    renderPanel(won);
  }
  FB.leave = function () {
    if (!B) return;
    const h = hero(),
      teams = [...new Set(B.units.filter(u => !u.out).map(u => u.team))];
    const won = teams.length === 1 && h && teams[0] === h.team;
    settleLows(); // whoever carries wounds leaves with the lowest HP they fell to
    const res = {
      won,
      ...(B.stalemate ? { aborted: 'stalemate' } : {}),
      // you fell but your side stood: helped up at a quarter HP, as after a defeat or for a companion struck down
      heroHp: !h
        ? 0
        : h.out && (won || B.stalemate)
          ? Math.max(1, Math.round(gs[h.who].maxHp * FALLEN_HP))
          : Math.max(won ? 1 : 0, gs[h.who].hp),
      units: B.units.map(u => ({
        key: u.key,
        team: u.team,
        out: u.out,
        hp: gs[u.who].hp,
        guards: guardsLeft(u.who),
        armourBroken: armourBrokeFor(u.who),
        spent: gs[u.who].spent,
        tag: u.tag,
        level: u.rank
      })),
      rounds: B.round - 1,
      uses: B.uses // companions' landed casts, by companion and spell (mastery, if the fight's won)
    };
    // the battle screen's end info (startExploreBattle's onEnd), for a fight moved here from it (fightAway in
    // js/explore/fights/away_fights.js): what's left of the other side, each foe's HP share, the Echoes Durin bound (by foe index)
    if (h) {
      const foes = B.units.filter(u => u.team !== h.team),
        max = foes.reduce((t, u) => t + gs[u.who].maxHp, 0) || 1,
        bind = exploreFight && exploreFight.bind;
      res.info = {
        foeLeft: foes.reduce((t, u) => t + (u.out ? 0 : Math.max(0, gs[u.who].hp)), 0) / max,
        hpEnd: res.heroHp,
        maxHp: gs[h.who].maxHp,
        rounds: res.rounds,
        foeHp: foes.map(u => (u.out ? 0 : Math.max(0, gs[u.who].hp) / gs[u.who].maxHp)),
        bound: bind ? bind.bound.slice() : [],
        runesUsed: bind ? Object.assign({}, bind.used) : {}
      };
    }
    const cb = B.o.onEnd;
    close();
    cb && cb(res);
  };
  // put everything back as it was, whatever state the battle is in: each step on its own, so one that
  // fails can't leave the duel's clock, canvas or hooks pointed at the map
  function close() {
    const steps = [
      realClock,
      removeWrappers,
      restoreBx,
      () => ([bW, bH] = B.bWas),
      () => {
        battleRunning = false;
        gameEnded = false;
        simMode = false;
        multiMode = B.wasMulti;
        exploreFight = B.fightWas;
        if (B.easy) aiDifficulty = B.aiWas;
      },
      () => document.body.classList.remove('fb-on'),
      () => closeElemWheel(),
      () => setupSeats(null),
      () => B.panel && B.panel.remove()
    ];
    for (const f of steps)
      try {
        f();
      } catch (e) {
        console.error('field battle close', e);
      }
    B = null;
    api.scene(null);
  }
  FB.abort = () => B && close();
  // the fight can't go on (something broke, or you left Explore): it breaks off where it stands. Nobody
  // wins; you keep the HP you have, and Explore is told (res.aborted)
  FB.fail = function (why) {
    if (!B) return;
    console.warn('field battle broke off:', why);
    try {
      settleLows();
    } catch (e) {}
    const h = hero(),
      res = {
        won: false,
        aborted: why || true,
        heroHp: h ? Math.max(1, gs[h.who].hp) : 1,
        units: B.units.map(u => ({
          key: u.key,
          team: u.team,
          out: u.out,
          hp: gs[u.who].hp,
          guards: guardsLeft(u.who),
          armourBroken: armourBrokeFor(u.who),
          spent: gs[u.who].spent,
          tag: u.tag,
          level: u.rank
        })),
        rounds: B.round - 1
      };
    const cb = B.o.onEnd;
    close();
    cb && cb(res);
  };
  // a round the duel never finishes (an error inside one of its timers): after STALL_MS with nothing
  // happening, the round is ended for it; an error every frame breaks the fight off (guard, below)
  const STALL_MS = 20000,
    MAX_FRAME_ERRORS = 30;
  function watchdog() {
    if (B.phase !== 'playing' || realNow() - (B.alive || 0) < STALL_MS / Math.max(0.5, B.speed)) return;
    console.warn('field battle: the round stalled; ending it');
    gs.busy = false;
    roundOver();
  }
  // the scene's callbacks run inside Explore's frame: an error in them must not stop Explore's loop
  function guard(fn, fallback) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        if (!B) return fallback;
        B.frameErrors = (B.frameErrors || 0) + 1;
        if (B.frameErrors === 1) console.error('field battle', e);
        if (B.frameErrors > MAX_FRAME_ERRORS) FB.fail('errors');
        return fallback;
      }
    };
  }

  // ── on-map effects ──
  function float(who, text, col, size) {
    const u = unitOf(who);
    if (!u) return;
    const n = B.floats.filter(f => f.u === u && f.life > 0.6).length;
    if (FB._said) FB._said.push(text); // tests listen in
    B.floats.push({ u, text, col: col || '#fff', size: size || 14, life: 1, dy: n * 16 });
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
      guard(trackLows)(); // temporary healing: the lowest each carrying seat has fallen to
      const sp = dt * pace();
      B.t += dt;
      const h = hero();
      // everyone walks their track a tile a step, in step with each other
      if (B.phase === 'move') {
        B.moveT += sp * MOVE_RATE;
        const k = Math.floor(B.moveT);
        let going = false;
        for (const u of B.units) {
          if (!u.track) continue;
          const n = u.track.length - 1;
          if (k < n) going = true;
          const a = u.track[Math.min(k, n)],
            b = u.track[Math.min(k + 1, n)],
            f = B.moveT - k;
          const pa = feet(a.x, a.y),
            pb = feet(b.x, b.y);
          u.moving = k < n && (a.x !== b.x || a.y !== b.y);
          u.x = pa.x + (pb.x - pa.x) * (u.moving ? f : 0);
          u.y = pa.y + (pb.y - pa.y) * (u.moving ? f : 0);
          if (u.moving) u.walk += sp * 12;
        }
        if (!going) {
          B.phase = 'resolving';
          movesDone();
        }
      }
      for (const u of B.units) if (u.deadT > 0 && u.deadT < 1) u.deadT = Math.min(1, u.deadT + dt * 1.2);
      for (const u of B.units)
        if (u.knock) {
          // swept back by Clemency's Tide
          const k = (u.knock.t = Math.min(1, u.knock.t + sp * 3)),
            e = 1 - (1 - k) * (1 - k);
          u.x = u.knock.x0 + (u.knock.x1 - u.knock.x0) * e;
          u.y = u.knock.y0 + (u.knock.y1 - u.knock.y0) * e;
          if (k >= 1) u.knock = null;
        }
      PLAYERS.forEach(w => tickAnimFrame(w, dt * 1000 * clock.s)); // the duel's sprite frames (and their state)
      if (B.phase === 'playing') {
        syncOut();
        watchdog();
        if (!B) return;
      }
      drainFloats();
      const fo = focusNow();
      if (!B.cam) B.cam = { x: fo.x, y: fo.y };
      const kc = Math.min(1, dt * 3);
      B.cam.x += (fo.x - B.cam.x) * kc;
      B.cam.y += (fo.y - B.cam.y) * kc;
      // the hero stands where their unit stands; the battle draws them (drawWiz), Explore doesn't
      if (h) api.placeHero({ x: h.x, y: h.y, face: h.face, moving: h.moving, hide: true });
      for (const f of B.floats) f.life -= dt * 0.5;
      B.floats = B.floats.filter(f => f.life > 0);
      if (B.banner) {
        B.banner.t += dt;
        if (B.banner.t > B.banner.dur) B.banner = null;
      }
      B.dt = dt;
    },
    actors() {
      if (!B) return [];
      const out = [];
      for (const u of B.units) {
        out.push({ y: u.y - 0.5, draw: (c, t) => drawRing(c, u, t) });
        out.push({ y: u.y, draw: (c, t) => drawFighter(c, u, t), at: u.out ? null : u }); // `at`: what stands in front of them turns see-through
      }
      return out;
    },
    over(c, t, view) {
      if (!B) return;
      drawEffects();
      drawOver(c, t, view);
    },
    shake() {
      const q = B && quakeOffset();
      return q ? Math.hypot(q.x, q.y) * 0.6 : 0;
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
      // your zoom: as far in as the duel screen draws a wizard (about 40% of the screen's height)
      const maxZ = Math.max(z, (0.4 * (vh - ph)) / api.WIZ_H);
      B.zoomMax = maxZ / z;
      z = Math.max(baseZoom * 0.5, Math.min(maxZ, z * B.zoomMul));
      return { x: B.cam.x, y: B.cam.y + ph / 2 / z, zoom: z };
    },
    zoomBy(f) {
      zoomBy(f);
    },
    holdPan() {
      return !!(B && B.phase === 'plan'); // look around while you plan; it eases back once the round plays
    },
    tap(wx, wy) {
      if (!B || wx == null) return;
      onTap(wx, wy);
    },
    skip() {
      if (B && B.phase !== 'plan' && B.phase !== 'end') nextSpeed();
    }
  };
  // every callback Explore makes into the battle is guarded (guard): an error can't stop Explore's frame
  for (const k of ['update', 'actors', 'over', 'cam', 'tap', 'shake', 'zoomBy', 'holdPan', 'skip'])
    sceneObj[k] = guard(sceneObj[k], k === 'actors' ? [] : null);
  function focusNow() {
    const h = hero();
    if (B.phase === 'playing' && B.acting) {
      const a = unitOf(B.acting.who);
      if (a) {
        const t = unitOf(B.acting.target);
        const b = t && t !== a && dist(a.tx, a.ty, t.tx, t.ty) < 9 ? t : a;
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 30 };
      }
    }
    if (B.focus && B.focus.u) {
      const a = B.focus.u,
        b = B.focus.v || a;
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 30 };
    }
    const pl = B.plan && planner();
    if (B.phase === 'plan' && pl && !pl.out) {
      const f = feet(B.plan.dest.x, B.plan.dest.y);
      return { x: (pl.x + f.x) / 2, y: (pl.y + f.y) / 2 - 30 };
    }
    const live = B.units.filter(u => !u.out);
    let x = 0,
      y = 0;
    for (const u of live) {
      x += u.x;
      y += u.y;
    }
    if (!live.length) return h ? { x: h.x, y: h.y } : { x: B.cam ? B.cam.x : 0, y: B.cam ? B.cam.y : 0 };
    return { x: x / live.length, y: y / live.length - 30 };
  }
  // playback speed: ×1 (the default), ×3 to hurry, ×½ to follow it closely. ⏭ Skip round plays the rest of
  // this round at SKIP_SPEED (so it's done in a moment, nothing left out) and the next round is back at B.speed
  const SKIP_SPEED = 15;
  const pace = () => (B && B.skip ? SKIP_SPEED : B ? B.speed : 1);
  const SPEEDS = [1, 3, 0.5],
    SPEED_LABEL = { 1: ['play', '×1'], 3: ['fast', '×3'], 0.5: ['slow', '×½'] };
  function nextSpeed() {
    B.speed = SPEEDS[(SPEEDS.indexOf(B.speed) + 1) % SPEEDS.length] || 1;
    renderPanel();
  }
  // the phases between Lay down your pick and the next round's planning
  const SKIPPABLE = ['reveal', 'move', 'resolving', 'resolve', 'playing'];
  function skipRound() {
    if (!B || !SKIPPABLE.includes(B.phase)) return;
    B.skip = true;
    if (B.phase === 'playing') warp(SKIP_SPEED);
    renderPanel();
  }
  function zoomBy(f) {
    if (!B) return;
    B.zoomMul = Math.max(0.6, Math.min(B.zoomMax || 4, B.zoomMul * f));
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
  const MOVE_RATE = 3.2; // tiles a second
  // a fighter drawn by the duel (drawWiz: sprite, ward and orbiters, minions, skin, auras, staff glow),
  // falling over when down; the plain sprite if anything goes wrong
  // a badger on its way under the ground: a running mound of earth
  function drawMound(c, u, t) {
    c.save();
    c.translate(u.x, u.y);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath();
    c.ellipse(0, 1, 19, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6b4f34';
    c.beginPath();
    c.ellipse(0, -2, 16, 9, 0, Math.PI, Math.PI * 2);
    c.fill();
    c.fillStyle = '#94724e';
    for (let i = 0; i < 6; i++) {
      const k = (t / 260 + i / 6) % 1;
      c.fillRect((i - 2.5) * 6 * (0.6 + k), -8 - Math.sin(k * Math.PI) * 14, 3.5, 3.5);
    }
    c.restore();
  }
  function drawFighter(c, u, t) {
    if (u.out) return drawUnit(c, u, t);
    if (u.dug && B.phase === 'move') return drawMound(c, u, t);
    const w = u.who,
      st = gs[w];
    try {
      const hasFx = id => st.effects.some(e => e.id === id);
      const bob = u.moving ? Math.abs(Math.sin(u.walk)) * 3 : 0;
      drawWiz(
        u.x + (gs[w + 'xOff'] || 0),
        u.y - bob,
        wizSize(w),
        u.cfg.col,
        seatFacesRight(w),
        gs[w + 'anim'],
        hasWard(st),
        hasFx('ward'),
        w,
        hasFx('foresight'),
        wizVisuals(st)
      );
    } catch (e) {
      if (!u.drawErr) console.error(e);
      u.drawErr = true;
      drawUnit(c, u, t);
    }
  }
  // the duel's effect ticks, every frame (battleLoop's list), stepped by its own frame clock
  // tick function → the gs list of effects it draws
  const TICKS = {
    tickProjs: 'projs',
    tickBeams: 'beams',
    tickManaBurnFire: 'manaBurnFires',
    tickShadowCircles: 'shadowCircles',
    tickDarkRituals: 'darkRituals',
    tickWardUnravels: 'wardUnravels',
    tickSiphons: 'siphons',
    tickFireballs: 'fireballs',
    tickExplosions: 'explosions',
    tickIceCrystals: 'iceCrystals',
    tickIceShards: 'iceShards',
    tickBoulders: 'boulders',
    tickStorms: 'storms',
    tickElemFx: 'elemFx',
    tickTideFx: 'tideFx',
    tickCounterArcs: 'counterArcs',
    tickParts: 'parts'
  };
  // each kind of effect draws in its own canvas state; one that throws has its effects dropped, so it
  // can't throw again every frame (a round it was holding up is ended by the watchdog)
  function drawEffects() {
    fk = (Math.min((B.dt || 0.016) * 1000, 50) / 16.67) * clock.s;
    const c = api.ctx();
    for (const n in TICKS) {
      const f = window[n];
      if (typeof f !== 'function') continue;
      c.save();
      try {
        f();
      } catch (e) {
        console.error('field battle: ' + n + ' failed; its effects are dropped', e);
        gs[TICKS[n]] = [];
      }
      c.restore();
    }
  }
  // the duel's floats ("−12", "🛡 Blocked!", "☠ … is out!") over whoever they were about; the stage
  // banners across the middle of the screen
  function drainFloats() {
    if (!gs.floats || !gs.floats.length) return;
    B.alive = realNow(); // the duel is still playing
    for (const f of gs.floats) {
      let best = null,
        bd = 0.5;
      for (const w of PLAYERS) {
        const d = Math.abs(baseX(w) - f.x);
        if (d < bd) {
          bd = d;
          best = w;
        }
      }
      if (best) float(best, f.t, f.col, Math.min(16, f.sz || 14));
      else if (/[A-Z]{3}/.test(f.t)) banner(f.t, 1200);
    }
    gs.floats.length = 0;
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
      h = planner(),
      Tw = T();
    senseTraps();
    // how far a spelljack's song carries
    for (const u of B.units) {
      if (u.out || !effectsOf(gs[u.who], 'song').length) continue;
      c.save();
      c.strokeStyle = 'rgba(255,225,150,0.8)';
      c.lineWidth = 3;
      c.setLineDash([10, 9]);
      c.lineDashOffset = -t / 60;
      const R = (GIFTS.song.near + 0.5) * Tw;
      c.beginPath();
      c.roundRect(u.x - R, u.y - R, R * 2, R * 2, R * 0.35);
      c.stroke();
      c.restore();
    }
    // traps your side has sensed: a pulsing ring of runes; sprung ones a scorch
    for (const tr of B.traps || []) {
      if (!tr.seen) continue;
      const cx = tr.tx * Tw + Tw / 2,
        cy = tr.ty * Tw + Tw / 2,
        T0 = TRAPS[tr.kind] || TRAPS.rockfall;
      c.save();
      if (tr.sprung) {
        c.fillStyle = 'rgba(30,20,15,0.45)';
        c.beginPath();
        c.ellipse(cx, cy, Tw * 0.36, Tw * 0.22, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        // a rune-mine shows its carved plate (sheet 41) under the ring once you've sensed it
        if (tr.kind === 'rune' && api.piece) {
          c.globalAlpha = 0.9;
          api.piece(c, 'spTrapRune', cx, cy, Tw * 1.1);
          c.globalAlpha = 1;
        }
        const p = 0.55 + 0.45 * Math.sin(t / 260 + tr.tx);
        c.strokeStyle = T0.col;
        c.globalAlpha = 0.5 + 0.4 * p;
        c.lineWidth = 2;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.arc(cx, cy, Tw * 0.32, spinAngle(t, 4000), spinAngle(t, 4000) + Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.font = Math.round(Tw * 0.34) + 'px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = T0.col;
        c.fillText(T0.icon, cx, cy);
      }
      c.restore();
    }
    // the tiles you can move to, and where you'll stand
    if (B.phase === 'plan' && P && P.step === 'act') {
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
      // tiles next to a foe: stepping there ends your move (zone of control): a crossed-swords corner
      for (const n of P.reach.values())
        if ((n.x !== h.tx || n.y !== h.ty) && nextToFoe(h, n.x, n.y)) {
          c.strokeStyle = `rgba(255,120,90,${0.8 * pulse})`;
          c.lineWidth = 2;
          c.setLineDash([5, 4]);
          c.strokeRect(n.x * Tw + 5, n.y * Tw + 5, Tw - 10, Tw - 10);
          c.setLineDash([]);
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
      if (P.step === 'target' || P.step === 'ally' || P.step === 'either') {
        const R = P.step === 'target' ? reachOf(h, P.action) : SPELL_R;
        c.strokeStyle = 'rgba(255,216,102,0.35)';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(f.x, f.y, (R + 0.5) * Tw, (R + 0.5) * Tw * 0.9, 0, 0, Math.PI * 2);
        c.stroke();
        const ok = validTargets(),
          pulse = 0.6 + 0.4 * Math.sin(t / 160);
        for (const u of ok) {
          c.strokeStyle =
            u.team === h.team && P.step !== 'target'
              ? `rgba(120,255,160,${pulse})`
              : `rgba(255,90,80,${pulse})`;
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
          if (!u.out && u.team !== h.team && !ok.includes(u) && P.step !== 'ally') {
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
    const s = 1 / Math.max(0.6, view.zoom); // keep the labels a steady size on screen
    drawSightLines(c, t, s);
    // bars, wards and intents over every head
    layoutBars(c, s);
    for (const u of B.units) {
      if (u.out && u.deadT >= 1) continue;
      const x = u.x + (gs[u.who + 'xOff'] || 0),
        top = u.y - u.h - 8 - (u.barLift || 0);
      drawBars(c, u, x, top, s);
      if (B.intents && B.intents[u.who]) {
        const it = B.intents[u.who];
        c.save();
        const px = intentPx(s);
        c.font = `${px * s}px sans-serif`;
        c.textAlign = 'center';
        c.fillStyle = 'rgba(14,10,30,0.82)';
        const w = c.measureText(it.icon).width + px * 0.5 * s;
        c.fillRect(x - w / 2, top - (20 + px * 1.33) * s, w, px * 1.33 * s);
        c.fillStyle = '#fff';
        c.fillText(it.icon, x, top - (20 + px * 0.33) * s);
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
  // Wizard sight: with someone selected (tap them), a blue dotted thread runs from each caster to every
  // spell they're keeping in play (paying upkeep for: buffs, curses, minions, skins), both the ones the
  // selected wizard cast and the ones on them, with the spells' icons halfway along. The dots flow from
  // the caster to the spell.
  const isKept = e => e.upkeep || e.type === 'skin';
  function sightLinks(sel) {
    const links = [];
    for (const v of B.units) {
      if (v.out) continue;
      const byFrom = {};
      for (const e of gs[v.who].effects || []) {
        if (!isKept(e) || !e.from || e.from === v.who) continue;
        if (e.from !== sel.who && v !== sel) continue;
        const k = e.from;
        const l = byFrom[k] || (byFrom[k] = { from: unitOf(e.from), to: v, icons: [] });
        const ic = e.icon || '✦';
        if (!l.icons.includes(ic)) l.icons.push(ic);
      }
      for (const l of Object.values(byFrom)) if (l.from && !l.from.out) links.push(l);
    }
    return links;
  }
  function drawSightLines(c, t, s) {
    const sel = B.sel;
    if (!sel || sel.out) return;
    const own = (gs[sel.who].effects || []).filter(e => isKept(e) && (!e.from || e.from === sel.who));
    const links = sightLinks(sel);
    if (!links.length && !own.length) return;
    c.save();
    c.lineCap = 'round';
    for (const l of links) {
      const a = { x: l.from.x, y: l.from.y - l.from.h * 0.55 },
        b = { x: l.to.x, y: l.to.y - l.to.h * 0.55 };
      c.shadowColor = '#3d8cff';
      c.shadowBlur = 10;
      c.strokeStyle = 'rgba(20,40,90,0.55)'; // a dark under-line so it reads on bright grass
      c.lineWidth = 6 * s;
      c.setLineDash([0.1, 11 * s]);
      c.lineDashOffset = -t / 35;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
      c.strokeStyle = '#7cc4ff';
      c.lineWidth = 4 * s;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
      c.setLineDash([]);
      c.shadowBlur = 0;
      // the spells it carries, halfway along
      const mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2,
        txt = l.icons.join(' ');
      c.font = `${Math.round(14 * s)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = c.measureText(txt).width + 10 * s;
      c.fillStyle = 'rgba(14,20,44,0.85)';
      c.strokeStyle = 'rgba(110,180,255,0.9)';
      c.lineWidth = 1.2 * s;
      c.beginPath();
      c.rect(mx - w / 2, my - 10 * s, w, 20 * s);
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.fillText(txt, mx, my + 1 * s);
    }
    // the selected wizard: a blue dotted ring at their feet (and what they keep up on themselves)
    c.shadowColor = '#3d8cff';
    c.shadowBlur = 10;
    c.strokeStyle = '#7cc4ff';
    c.lineWidth = 3.5 * s;
    c.setLineDash([0.1, 9 * s]);
    c.lineDashOffset = -t / 60;
    c.beginPath();
    c.ellipse(sel.x, sel.y - 2, 34, 13, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  // Bars and labels are a steady size on screen, so on a phone, zoomed out, they're as wide as a tile: they
  // shrink to fit it, and any that would still lie over another's is lifted clear (barLift, eased).
  const tilePx = s => T() / s,
    barW = s => Math.max(26, Math.min(44, tilePx(s) - 6)) * s,
    intentPx = s => (tilePx(s) < 56 ? 13 : 18);
  function barLabel(u) {
    const st = gs[u.who],
      hp = Math.max(0, st.hp),
      tmp = Math.min(hp, tempHp(u.who)),
      ward = wardTotal(st);
    return (
      (tmp > 0 ? hp - tmp + '+' + tmp : hp) +
      (ward > 0 ? ' 🛡' + ward : '') +
      (u.cfg.fighter && !isSpelljack(u.who) ? '' : ' ✦' + st.mana)
    );
  }
  function layoutBars(c, s) {
    const placed = [];
    c.save();
    // from the front of the field back, so whoever stands behind is the one lifted
    const list = B.units.filter(u => !(u.out && u.deadT >= 1)).sort((a, b) => b.y - a.y || a.x - b.x);
    for (const u of list) {
      const x = u.x + (gs[u.who + 'xOff'] || 0),
        it = B.intents && B.intents[u.who];
      c.font = `bold ${10 * s}px sans-serif`;
      let w = Math.max(barW(s), c.measureText(barLabel(u)).width) + 3 * s;
      let h = 21 * s;
      if (it) {
        const px = intentPx(s);
        c.font = `${px * s}px sans-serif`;
        w = Math.max(w, c.measureText(it.icon).width + px * 0.5 * s);
        h = (21 + px * 1.33) * s;
      }
      const base = u.y - u.h - 8;
      let y = base;
      for (let i = 0; i < 12; i++) {
        const hit = placed.find(p => Math.abs(p.x - x) < (p.w + w) / 2 && y > p.y - p.h && y - h < p.y);
        if (!hit) break;
        y = hit.y - hit.h - s;
      }
      placed.push({ x, y, w, h });
      const want = base - y;
      u.barLift = u.barLift == null ? want : u.barLift + (want - u.barLift) * 0.25;
    }
    c.restore();
  }
  function drawBars(c, u, x, top, s) {
    const st = gs[u.who],
      d = { hp: Math.max(0, st.hp), max: st.maxHp, ward: wardTotal(st) },
      w = barW(s),
      hh = 5 * s;
    c.save();
    c.fillStyle = 'rgba(10,6,20,0.8)';
    c.fillRect(x - w / 2 - 1, top - hh - 1, w + 2, hh + 2);
    // temporary healing: the real HP in its colour, what's above the lowest it fell to hatched pale gold
    const tmp = Math.min(d.hp, tempHp(u.who)),
      k = Math.max(0, Math.min(1, d.hp / d.max)),
      kr = Math.max(0, Math.min(1, (d.hp - tmp) / d.max));
    c.fillStyle = kr > 0.5 ? '#5ad16a' : kr > 0.25 ? '#e8c040' : '#e85040';
    c.fillRect(x - w / 2, top - hh, w * kr, hh);
    if (tmp > 0) {
      const x0 = x - w / 2 + w * kr,
        tw = w * (k - kr);
      c.fillStyle = '#f6e48e';
      c.fillRect(x0, top - hh, tw, hh);
      c.save();
      c.beginPath();
      c.rect(x0, top - hh, tw, hh);
      c.clip();
      c.strokeStyle = '#b59a3c';
      c.lineWidth = 1.2 * s;
      for (let q = -hh; q < tw; q += 3.5 * s) {
        c.beginPath();
        c.moveTo(x0 + q, top);
        c.lineTo(x0 + q + hh, top - hh);
        c.stroke();
      }
      c.restore();
    }
    c.fillStyle = TEAM_COL[u.team];
    c.fillRect(x - w / 2 - 1, top - hh - 1, 3 * s, hh + 2);
    if (d.ward > 0) {
      c.fillStyle = 'rgba(120,190,255,0.95)';
      const kw = Math.min(1, d.ward / d.max);
      c.fillRect(x - w / 2, top - hh - 4 * s, w * kw, 3 * s);
    }
    c.font = `bold ${10 * s}px sans-serif`;
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.strokeStyle = 'rgba(10,6,20,0.85)';
    c.lineWidth = 2.5 * s;
    const lab = barLabel(u);
    c.strokeText(lab, x, top - hh - 6 * s);
    c.fillText(lab, x, top - hh - 6 * s);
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
      if ((P.step === 'target' || P.step === 'ally' || P.step === 'either') && tapped) {
        const friend = P.step === 'ally' || (P.step === 'either' && tapped.team === planner().team);
        if (!validTargets().includes(tapped)) {
          say(friend ? 'Too far to reach them.' : "You can't reach them from there.");
          return;
        }
        if (friend) P.action.ally = tapped.who;
        else P.action.target = tapped.who;
        commitHero(P.action);
        return;
      }
      // moving and picking are one step: tap a blue tile any time before you pick to stand there
      // (tap someone else to look at them; tap your own tile to stay)
      const me = planner();
      if (P.step === 'act' && (!tapped || tapped === me)) {
        const n = P.reach.get(key(tx, ty));
        if (n) {
          P.dest = { x: tx, y: ty };
          if (tapped === me) B.sel = tapped; // staying put: your own threads show too
          renderPanel();
          return;
        }
      }
    }
    // tap someone to see the spells they keep up (wizard sight), tap them again or the ground to let go
    if (tapped && tapped !== B.sel) {
      B.sel = tapped;
      info(tapped);
    } else B.sel = null;
  }
  // the techniques they have, their weapon's and the physical ones
  const learntBy = u => techsOf(u.who).concat(u.cfg.basics || []);
  function info(u) {
    const st = gs[u.who],
      eff = (st.effects || [])
        .filter(e => e.kind !== 'minion')
        .map(e => (e.icon || '') + ' ' + (e.name || e.id))
        .join(', ');
    const bodies = bodiesOf(st).length;
    const team = u.team === hero().team ? 'with you' : 'against you';
    const kept = u.cfg.fighter ? 0 : upkeepOf(u.who).length + skinsCastBy(u.who).length;
    const learnt = learntBy(u).map(id => basicInfo(id).name);
    say(
      `${u.name} (${team}): ❤ ${st.hp}/${st.maxHp}` +
        (hasWard(st) ? ` · 🛡 ${wardLabel(st)}` : '') +
        (u.cfg.fighter && !isSpelljack(u.who) ? '' : ` · ✦ ${st.mana} mana`) +
        (bodies ? ` · ${bodies} minion${bodies > 1 ? 's' : ''}` : '') +
        (eff ? ` · ${eff}` : '') +
        (kept
          ? ` · keeping up ${kept} spell${kept > 1 ? 's' : ''} (${kept} mana a round; blue threads)`
          : '') +
        (gs[u.who].quarry && gs[gs[u.who].quarry] && !gs[gs[u.who].quarry].out
          ? ` · hunting ${unitOf(gs[u.who].quarry).name}`
          : '') +
        (learnt.length ? ` · knows ${learnt.join(', ')}` : '') +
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
  // WheelArt's drawn line icons (js/wheel_art.js) for the panel, not emoji
  const ico = id =>
    `<svg class="fb-ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${id}"/></svg>`;
  function btn(id, label, opts = {}) {
    return `<button class="fb-b${opts.cls ? ' ' + opts.cls : ''}" data-b="${id}"${opts.dis ? ' disabled' : ''}${opts.title ? ` title="${esc(opts.title)}"` : ''}>${label}</button>`;
  }
  function renderPanel(won) {
    if (!B || !B.panel) return;
    const P = B.plan,
      h = B.phase === 'plan' && P && P.u ? P.u : hero(),
      st = h && gs[h.who];
    let head = `<div class="fb-head"><span class="fb-round">Round ${B.round}</span>`;
    if (h && !h.hero) head += `<span class="fb-lead-now">${ico('ally')}${esc(h.name)}</span>`;
    if (st)
      head += `<span class="fb-me"><span class="fb-hp">${ico('heart')}${tempHp(h.who) ? Math.max(0, st.hp - tempHp(h.who)) + '<i class="fb-tmp" title="Temporary healing: it fades when the fight is over">+' + tempHp(h.who) + '</i>' : Math.max(0, st.hp)}/${st.maxHp}</span>${hasWard(st) ? `<span class="fb-wd">${ico('ward')}${wardTotal(st)}</span>` : ''}${h.cfg.fighter ? '' : `<span class="fb-mn">${ico('mana')}${st.mana}</span>`}</span>`;
    head += `<span class="fb-tools">${btn('quick', B.quick ? ico('quick') + 'Quick' : ico('weave') + 'Glyphs', { cls: 'fb-small', title: 'Cast with the glyph minigames, or without (trial)' })}${btn('zout', ico('zoomout'), { cls: 'fb-small', title: 'Zoom out' })}${btn('zin', ico('zoomin'), { cls: 'fb-small', title: "Zoom in (up to the battle screen's size)" })}${btn('speed', ico((SPEED_LABEL[B.speed] || ['fast'])[0]) + (SPEED_LABEL[B.speed] || [0, '×' + B.speed])[1], { cls: 'fb-small', title: 'Playback speed' })}${SKIPPABLE.includes(B.phase) && !B.skip ? btn('skip', ico('skip') + 'Skip', { cls: 'fb-small', title: 'Play the rest of this round out at once' }) : ''}${btn('help', ico('help'), { cls: 'fb-small' })}${B.o.canWithdraw && B.phase === 'plan' ? btn('withdraw', ico('flag') + 'Withdraw', { cls: 'fb-small', title: 'Pull your side out: the skirmish is lost, but nobody else falls' }) : ''}</span></div>`;
    let body = '';
    if (B.phase === 'end') {
      // the caller's words (o.text: winTitle / win / loseTitle / lose, as on the battle screen)
      const T = B.o.text || {};
      let line = won
        ? (T.winTitle ? '<b>' + esc(T.winTitle) + '</b> ' : '') + esc(T.win || 'The street is yours.')
        : (T.loseTitle ? '<b>' + esc(T.loseTitle) + '</b> ' : '') +
          esc(T.lose || (h && h.out ? 'You fall in the street.' : 'It ends.'));
      if (B.stalemate) line = 'Neither side can finish it. The fight breaks off.';
      body = `<div class="fb-msg">${line}${B.faded && won ? ' The healing of the fight fades with it.' : ''}</div>${btn('leave', ico('leave') + 'Back to the map', { cls: 'fb-go' })}`;
    } else if (B.phase === 'intro') body = `<div class="fb-msg">${esc(B.msg || '')}</div>`;
    else if (B.phase !== 'plan' || !P) {
      const what = {
        reveal: 'Picks revealed…',
        move: 'Everyone moves…',
        resolve: 'The round plays out…',
        resolving: 'The round plays out…'
      }[B.phase];
      body = `<div class="fb-msg">${hero() && hero().out ? "You're down. Your side fights on… " : ''}${what || ''}</div>`;
    } else if (P.step === 'act') body = actButtons(h);
    else if (P.step === 'target' || P.step === 'ally' || P.step === 'either') {
      const n = validTargets().length,
        either = P.step === 'either';
      body =
        `<div class="fb-msg">${esc(B.msg || '')}${B.msg ? '<br>' : ''}<b>${P.step === 'target' ? 'Target:' : 'Who gets it?'}</b> ` +
        (either
          ? 'a friend (green) or a foe (red).'
          : n
            ? P.step === 'ally'
              ? 'tap a green ring.'
              : 'tap a red ring.'
            : P.action.tech === 'charge' && !canRun()
              ? 'a Charge needs a run. Go back and pick a tile beside them, two steps off or more.'
              : P.action.cover
                ? 'nobody beside you there. Go back and pick a tile next to a friend.'
                : 'nobody in reach from there.') +
        `</div>` +
        (P.step !== 'target' && !P.action.cover ? btn('me', ico('ally') + 'Myself', { cls: 'fb-go' }) : '') +
        btn('back', '↩ Back');
      B.msg = '';
    } else if (P.step === 'wait') body = `<div class="fb-msg">Waiting…</div>`;
    if (B.phase === 'plan' && P && P.step === 'act' && h && h.hero) {
      if (leadable().length) body += leadRow();
      if (B.orders && hasSquad()) body += orderRow();
    }
    B.panel.innerHTML = head + `<div class="fb-body">${body}</div>`;
  }
  // the duel's action bar: a category opens its real wheel (rings, signatures, Seal / skin / Cleanse below it,
  // and the free Action in the centre)
  function actButtons(h) {
    const w = h.who;
    const P = B.plan,
      moved = P.dest.x !== h.tx || P.dest.y !== h.ty;
    let s =
      `<div class="fb-msg">${esc(B.msg || '')}${B.msg ? '<br>' : ''}` +
      (rooted(h)
        ? ''
        : `<span class="fb-dim">${moved ? 'Moving to the gold ring.' : 'Tap a blue tile to move, or stay.'}</span> ` +
          (moved
            ? btn('stay', ico('stay') + 'Stay', { cls: 'fb-small', title: 'Stay where you stand' }) + ' '
            : '')) +
      `<b>Pick:</b></div><div class="fb-row fb-picks">`;
    // a fighter you lead: the free Actions and their own ability (PERKS), no wheel
    if (h.cfg.fighter) {
      for (const [c, d] of [
        ['damage', 'attack'],
        ['protect', 'guard'],
        ['dispel', 'grapple']
      ])
        s += btn('act:' + c, ico(d) + ACTIONS[c].name, { cls: 'fb-cat fb-' + c, dis: catLocked(w, c) });
      for (const g of giftsOf(w)) {
        const G = GIFT_PICKS[g];
        s += btn('act:gift:' + g, ico(G.ico) + (G.short || G.name) + ' ✦' + G.cost, {
          cls: 'fb-cat',
          dis: !canGift(w, g),
          title: GIFTS[G.track].steps.slice(0, mavStep(w, G.track)).join('; ')
        });
      }
      const pk = h.cfg.perk,
        lv = fighterLevel(w),
        tip = PERKS[pk] && PERKS[pk].grows.slice(0, lv + 1).join(' ');
      if (pk === 'line')
        s += btn('act:line', ico('ward') + 'Hold the line', {
          cls: 'fb-cat',
          dis: catLocked(w, 'protect'),
          title: tip
        });
      if (pk === 'overwatch')
        s += btn('act:over', ico('focus') + 'Overwatch', {
          cls: 'fb-cat',
          dis: catLocked(w, 'damage'),
          title: tip
        });
      if (pk === 'badger' && lv >= PERKS.badger.burrow)
        s += btn('act:burrow', ico('stay') + 'Burrow', {
          cls: 'fb-cat',
          dis: !canBurrow(h),
          title: PERKS.badger.grows[3]
        });
      const known = techsOf(w);
      if (known.length)
        s += `</div><div class="fb-row fb-picks fb-techs"><span class="fb-dim">Techniques</span>`;
      for (const t of known) {
        const x = TECHS[t].text,
          cat = TECH_CAT[t] || 'damage';
        s += btn('act:tech:' + t, ico('tech_' + t) + TECHS[t].name, {
          cls: 'fb-cat',
          dis: catLocked(w, cat) || (t === 'aim' && !canAim(h)) || (t === 'twin' && !canTwin(h)),
          title: x[0].toUpperCase() + x.slice(1)
        });
      }
    } else
      for (const c of ['damage', 'protect', 'dispel']) {
        const C = ELEM_CATS[c];
        s += btn('cat:' + c, ico(c) + C.name, {
          cls: 'fb-cat fb-' + c,
          dis: !elemCanPick(w, c) || catLocked(w, c)
        });
      }
    if (!h.cfg.fighter)
      s += btn('meditate', ico('meditate') + 'Meditate', {
        cls: 'fb-cat',
        dis: !canMeditate(w),
        title: '+' + MEDITATE.gain + ' mana, not two rounds running'
      });
    // a draught from your belt (Explore's belts): a Guard and a drink
    if (gs[w].belt)
      s += btn('drink', ico('potion') + 'Drink ' + gs[w].potions, {
        cls: 'fb-cat',
        dis: !canDrink(w),
        title:
          'A draught from your belt: Guard and drink (+' +
          Math.round(((gs[w].beltHeals && gs[w].beltHeals[0]) || BELT.heal) * 100) +
          '% HP, for this fight)'
      });
    if (gs[w].manaDraughts)
      s += btn('mana', ico('mana') + 'Mana ' + gs[w].manaDraughts, {
        cls: 'fb-cat',
        dis: !canDrinkMana(w),
        title: 'A mana draught from your belt: Guard and drink (+' + MANA_DRAUGHT + ' mana)'
      });
    ['weak', 'sap'].forEach(k => {
      if (vialsOf(w).includes(k))
        s += btn('vial-' + k, VIALS[k].icon + ' ' + (k === 'weak' ? 'Weakness' : 'Sleep-sap'), {
          cls: 'fb-cat',
          dis: !canThrow(w, k),
          title: 'Throw a ' + VIALS[k].name.toLowerCase() + ' from your belt at a foe in reach'
        });
    });
    s += `</div>`;
    B.msg = '';
    return s;
  }
  const TECH_CAT = { protect: 'protect', taunt: 'protect', takedown: 'dispel' };
  // … and on a spelljack's craft and gift, if there's one here
  function mavHelp() {
    const all = { ...CRAFTS, ...GIFTS },
      here = [...new Set(B.units.flatMap(u => (isSpelljack(u.who) ? Object.keys(u.cfg.tracks) : [])))];
    if (!here.length) return '';
    const most = id => Math.max(...B.units.map(u => mavStep(u.who, id)));
    return (
      '• A spelljack is part fighter, part mage: little mana, and a trick or two. A foe who can’t see them, or is off balance, held, dazzled or nodding off, has an opening. Guard when you can’t see one: it stops the blow.' +
      here
        .map(id => `\n   ${all[id].icon} ${all[id].name}: ${all[id].steps.slice(0, most(id)).join('. ')}.`)
        .join('') +
      '\n\n'
    );
  }
  // the help's words on techniques: the ones somebody here knows
  function techHelp() {
    const known = [...new Set(B.units.flatMap(learntBy))].map(basicInfo);
    return (
      '• Trained fighters learn techniques as they level up, and so do foes; a recruit knows none.' +
      known.map(t => `\n   ${t.icon} ${t.name}: ${t.text}.`).join('') +
      '\n\n'
    );
  }
  // Lead or Trust, per companion (and Lead all): remembered between fights (api.setLead)
  function leadRow() {
    const cs = leadable();
    let s = `<div class="fb-row fb-leads">`;
    for (const u of cs)
      s += btn('lead:' + u.who, ico('ally') + esc(u.name) + ': ' + (u.lead ? 'Lead' : 'Trust'), {
        cls: 'fb-small' + (u.lead ? ' fb-sel' : ''),
        title: u.lead
          ? 'You pick their move and what they do, after yours'
          : 'The AI plays them, with your orders'
      });
    if (cs.length > 1) {
      const all = cs.every(u => u.lead);
      s += btn('leadall', all ? 'Trust all' : 'Lead all', { cls: 'fb-small' });
    }
    return s + `</div>`;
  }
  function setLead(u, on) {
    u.lead = on;
    if (api.setLead && !/^with:/.test(u.tag || '')) api.setLead(u.ck, on); // (an Arena fighter isn't anyone to remember)
  }
  // 📣 the captain's orders, under the move and the pick
  function orderRow() {
    let s = `<div class="fb-row fb-orders"><span class="fb-dim">${ico('orders')}</span>`;
    for (const [id, [, name, tip]] of Object.entries(ORDERS))
      s += btn('order:' + id, ico(id) + (B.orders === id ? name : ''), {
        cls: 'fb-small' + (B.orders === id ? ' fb-sel' : ''),
        title: tip
      });
    return s + `</div>`;
  }
  function onPanelClick(e) {
    const b = e.target.closest('[data-b]');
    if (!b || b.disabled || !B) return;
    const id = b.dataset.b,
      P = B.plan,
      h = planner();
    if (id === 'quick') {
      if (B.easy) return; // a little explorer always casts with a tap
      B.quick = !B.quick;
      if (exploreFight) exploreFight.easy = B.quick;
      renderPanel();
      return;
    }
    if (id === 'zin' || id === 'zout') {
      zoomBy(id === 'zin' ? 1.35 : 1 / 1.35);
      return;
    }
    if (id === 'skip') {
      skipRound();
      return;
    }
    if (id === 'speed') {
      nextSpeed();
      renderPanel();
      return;
    }
    if (id === 'help') {
      api.dialog(
        B.o.helpTitle || '⚔ Battle in the Streets (trial)',
        'Fights happen where they start, with everyone who is there.\n\n' +
          '• Each round: move up to ' +
          MOVE +
          " tiles (tap a blue tile; a red dot means a foe is in spell reach from there, a dashed red edge that your move ends next to a foe), and pick off the duel's wheel (a Strike, Ward or Dispel, its ring, or the free Action in the middle) or Meditate, cast it, then tap who it's aimed at. Everyone else picks in secret too.\n\n" +
          "• The picks are revealed together, everyone moves at once, then the picks play out in the duel's order: wards, then dispels, then strikes.\n\n" +
          "• Nobody walks through anybody. Step next to a foe and you both stop there (zone of control, ⚔ Engaged): a blade then swings at whoever it's facing. A foe already next to you can't be dodged by stepping away: their Attack still hits you as you go, and a Grapple holds you where you stand (⚔ Caught). Bows and spells do neither, so you can still move out of their reach. Two fighters wanting the same tile, or each other's, are ⛔ Blocked.\n\n" +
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
          '• 📣 With a side to lead, give them an order each round: ⚔ Advance (close in and take the shot), 🛡 Hold (nobody moves), ↩ Fall back (step away and keep their distance) or 🎯 Focus (everyone who can reach them goes for the foe you aim at).\n\n' +
          '• Your companions: Trust lets the AI play them (with your orders); Lead gives you their move and pick after yours, off their own wheel. They cast without the glyphs: their level and the ring decide whether it lands, a ring lower, or fizzles. A fighter you lead just does it.\n\n' +
          techHelp() +
          mavHelp() +
          '• Tap anyone to see their HP, ward and what is on them, and blue threads to every spell they keep up. ⏩ hurries the playback.'
      );
      return;
    }
    if (id === 'leave') {
      FB.leave();
      return;
    }
    if (id.startsWith('lead:')) {
      const u = unitOf(id.slice(5));
      if (u && u.comp) setLead(u, !u.lead);
      renderPanel();
      return;
    }
    if (id === 'leadall') {
      const cs = leadable(),
        on = !cs.every(u => u.lead);
      cs.forEach(u => setLead(u, on));
      renderPanel();
      return;
    }
    if (id.startsWith('order:')) {
      B.orders = id.slice(6);
      float(hero().who, ORDERS[B.orders][0] + ' ' + ORDERS[B.orders][1] + '!', '#ffd866');
      renderPanel();
      return;
    }
    if (id === 'withdraw') {
      if (B.o.onWithdraw) B.o.onWithdraw();
      FB.fail('withdraw');
      return;
    }
    if (!P) return;
    if (id === 'stay') {
      P.dest = { x: h.tx, y: h.ty };
    } else if (id === 'back') {
      P.step = 'act';
    } else if (id.startsWith('cat:')) {
      openWheel(id.slice(4));
      return;
    } else if (id.startsWith('act:')) {
      const c = id.slice(4);
      if (c === 'line') commitHero(linePick());
      else if (c.startsWith('gift:')) heroPick(giftPick(h.who, c.slice(5)));
      else if (c === 'over' || c === 'burrow') {
        // from where he stands; an Overwatch with nobody to aim at just waits for them to come
        P.dest = { x: h.tx, y: h.ty };
        if (c === 'burrow') heroPick({ type: 'el', cat: 'damage', act: 'attack', burrow: true, ok: true });
        else {
          P.action = overPick(h.who, foesOf(h.who)[0]);
          if (validTargets().length) heroPick(P.action);
          else commitHero(overPick(h.who));
        }
      } else if (c.startsWith('tech:')) {
        const t = c.slice(5);
        if (t === 'aim' || t === 'brace') P.dest = { x: h.tx, y: h.ty }; // from where they stand
        // whoever comes: nobody to aim at
        if (t === 'brace') commitHero({ type: 'el', cat: 'damage', act: 'attack', tech: t, ok: true });
        else if (t === 'protect') heroPick(coverPick(null));
        else if (t === 'taunt') heroPick(tauntPick(h));
        else if (t === 'takedown') heroPick({ type: 'el', cat: 'dispel', act: 'grapple', tech: t, ok: true });
        else heroPick({ type: 'el', cat: 'damage', act: 'attack', tech: t, ok: true });
      } else heroPick({ type: 'el', cat: c, act: ACTIONS[c].id, ok: true });
      return;
    } else if (id === 'meditate') {
      heroPick({ type: 'el', cat: 'meditate', ok: true });
      return;
    } else if (id === 'drink') {
      if (canDrink(h.who)) commitHero(drinkPick(h.who)); // no aim, no ally: it's yours
      return;
    } else if (id === 'mana') {
      if (canDrinkMana(h.who)) commitHero(manaPick(h.who));
      return;
    } else if (id === 'vial-weak' || id === 'vial-sap') {
      const k = id.slice(5);
      if (canThrow(h.who, k)) heroPick(vialPick(h.who, k));
      return;
    } else if (id === 'me') {
      P.action.ally = h.who;
      commitHero(P.action);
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
        out: u.out,
        rooted: rooted(u),
        level: fighterLevel(u.who),
        techs: techsOf(u.who),
        mana: gs[u.who].mana,
        hid: isHid(u.who)
      }))
    };
  FB._brace = BRACE;
  FB._mavAI = MAV_AI;
  FB._techAI = TECH_AI; // how often the AI uses each technique (tools/qa/tech_trials.js)
  FB._speed = s => B && (B.speed = s);
  FB._skip = skipRound;
  FB._log = () => (B && B.pickLog) || [];
  FB._auto = on => B && (B.auto = on !== false);
  FB._reach = () => B && B.plan && B.plan.reach && B.plan.reach.size; // tiles you can move to now
  FB._spots = () => (B && B.plan ? [...B.plan.reach.values()].map(t => [t.x, t.y]) : []);
  FB._stand = (x, y) => B && B.plan && (B.plan.dest = { x, y });
  FB._select = k => B && (B.sel = B.units.find(u => u.key === k || u.who === k) || null); // wizard sight (tests)
  FB._traps = () => (B ? (B.traps || []).map(t => ({ ...t })) : []);
  FB._links = () => (B && B.sel ? sightLinks(B.sel).map(l => [l.from.key, l.to.key, l.icons.join('')]) : []);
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
