// What people and quests in other scripts can do to the world: everything js/explore_*.js calls `api`.
'use strict';

const folkApi = {
  get chars() {
    return chars;
  },
  get fighters() {
    return fighters;
  },
  wizKey: () => wizKeys[wizIdx],
  wizName: () => {
    const n = chars[wizKeys[wizIdx]].name;
    return n.charAt(0) + n.slice(1).toLowerCase();
  },
  dialog: (t, x, ch) => showDialog(t, x, ch),
  toast: m => toast(m),
  save: () => {
    renderSpill();
    renderHp();
    save();
  },
  quest: id => quests[id] || (quests[id] = {}),
  booksRead: () => booksRead,
  lore: k => (MAP.lore || {})[k],
  // money, in pennies (js/money.js)
  purse: () => purse,
  addMoney: n => {
    purse = Math.max(0, purse + n);
  },
  addPotions: n => {
    if (n < 0) takePotions(-n);
    else addItem('potion', n);
  },
  hp: () => hpOf(wizKeys[wizIdx]),
  maxHp: () => maxHp(wizKeys[wizIdx]),
  arena: view => openArena(view),
  healFull: () => {
    restFull();
    renderHp();
    save();
  },
  // time in camp the clock doesn't show: `n` days off a recovering companion's mending, everyone's armour
  // beaten back into shape
  mendParty: (n = 1) => {
    newDay();
    waiting.forEach(a => {
      if (a.study && a.study.heal) a.study.from -= n * 1440;
    });
    allies.concat(waiting).forEach(a => (a.armourBroken = false));
  },
  mendChoices: () => mendChoices(), // a smith's: broken armour in your party
  spillTotal: () => Object.values(spill).reduce((a, n) => a + n, 0),
  spillOf: e => spill[e] || 0,
  takeSpillOf: (e, n) => {
    spill[e] = Math.max(0, (spill[e] || 0) - n);
  },
  addSpill: (e, n) => {
    spill[e] = (spill[e] || 0) + n;
  },
  takeSpill: n => {
    for (const k of Object.keys(spill).sort((a, b) => spill[b] - spill[a])) {
      const t = Math.min(n, spill[k]);
      spill[k] -= t;
      n -= t;
      if (!n) break;
    }
  },
  sellSpill: price => {
    const n = Object.values(spill).reduce((a, v) => a + v, 0);
    spill = {};
    purse += n * price;
    return n * price;
  },
  removeObj: o => removeObj(o),
  spar: o => spar(o),
  // the University Year: what the hero knows (null when walking as a roster wizard, who knows it all)
  magic: () => (wizKeys[wizIdx] === 'hero' ? magic : null),
  homeElem: () => hero && hero.elem,
  barred: () => hero && oppOf(hero.elem),
  get elems() {
    return ELEM_IDS;
  },
  get glyphSets() {
    return GLYPH_SETS;
  },
  get glyphs() {
    return GLYPHS;
  },
  learn: o => {
    if (wizKeys[wizIdx] === 'hero') learn(o);
  },
  graduate: els => graduate(els),
  primer: id => primerTest(id),
  practise: o => practise(o),
  // the Year's own needs (js/explore_year.js)
  battle: o => battle(o),
  mapId: () => MAP && MAP.id,
  at: () => [wiz.x, wiz.y],
  interior: () => !!(MAP && MAP.interior),
  clock: () => clock,
  night: () => darkness() > 0.5,
  // a story sets the clock (the night watch, the finale at 22:00): a quest night, so it counts as if you'd
  // rested in the day: no hours awake are added, and you start it fresh
  setClock: m => {
    fwd((((m - clock) % 1440) + 1440) % 1440);
    awake = Math.min(awake, 2 * 60);
    drainAcc = 0;
    renderClock();
    renderTired();
  },
  addNpc: n => {
    if (!npcs.some(x => x.role === n.role && !x.gone)) npcs.push(Object.assign({}, n));
  },
  dropNpc: role => {
    npcs.forEach(n => {
      if (n.role === role) n.gone = true;
    });
  },
  // move someone already on the map (Anvilmoot's badgers change stalls and grow)
  moveNpc: (role, x, y, scale) => {
    const n = npcs.find(q => q.role === role && !q.gone);
    if (!n) return;
    n.x = x;
    n.y = y;
    if (scale != null) n.scale = scale;
  },
  // a person's look on the map: { shimmer, alpha, flip } (Clemency's Echo walking home)
  npcSet: (role, o) => {
    const n = npcs.find(q => q.role === role && !q.gone);
    if (n) Object.assign(n, o);
  },
  potions: () => allPotions(),
  // the Laboratory's bench (js/explore_lab.js): spill of one element, items, the casting difficulty
  spillOf: e => spill[e] || 0,
  takeSpillOf: (e, n) => {
    spill[e] = Math.max(0, (spill[e] || 0) - n);
  },
  spillNames: () => SPILL,
  addItem: (id, n) => addItem(id, n),
  takeItem: (id, n) => takeItem(id, n),
  countItem: id => packCount(id) + beltCount(belt, id),
  itemName: id => (ITEMS[id] ? ITEMS[id].name : id),
  // the elixir a spill brews at the bench (js/explore_folk.js, Fizzwick's bench)
  elixirFor: e => {
    const id = ELIXIR_OF[e];
    return id ? { id, name: ITEMS[id].name, text: ITEMS[id].text } : null;
  },
  muddles: () =>
    Object.keys(SPILL)
      .map(e => ({ e, n: packCount('muddle_' + e) }))
      .filter(x => x.n),
  diff: () => (typeof ritualDiff === 'function' ? ritualDiff(null) : 'normal'),
  // a scald at the bench: never below 1 HP
  hurt: n => {
    const key = wizKeys[wizIdx];
    vit[key] = Math.max(1, hpOf(key) - n);
    renderHp();
  },
  spawnEcho: e => spawnIncidentEcho(e),
  dropEcho: id => {
    actors = actors.filter(a => !(a.e.incident === id));
  },
  registerChar: (key, d) => {
    chars[key] = d;
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = d;
  },
  // a companion joins you (or waits at their home if your party is full): {key, name, wizard, base, level}
  joinCompanion: a => {
    joinParty(a);
    renderSpill();
    save();
  },
  // Albra's named fighters (js/explore_fighters.js)
  fighterDef: k => fighters[k] || null,
  spawnAt: id => (MAP.spawns || {})[id] || null,
  companion: k => allies.concat(waiting).find(a => a.key === k) || null,
  dropCompanion: k => {
    const al = allies.find(a => a.key === k);
    if (al) unbelt(al);
    allies = allies.filter(a => a.key !== k);
    waiting = waiting.filter(a => a.key !== k);
    placeWaiting();
  },
  // your party's fighting allies as field-battle units, beside the tile you give
  // `units` are those already placed, so nobody starts on someone else's tile
  partyUnits: (tx, ty, units = []) => {
    const taken = new Set(units.map(u => u.tx + ',' + u.ty));
    return allyUnits({ tx, ty }).map(u => Object.assign(u, freeTile(u.tx, u.ty, taken)));
  },
  freeSpot: (tx, ty, units = []) => freeTile(tx, ty, new Set(units.map(u => u.tx + ',' + u.ty))),
  inParty: key => allies.some(a => a.key === key) || waiting.some(a => a.key === key),
  hero: () => hero,
  heroDef: rec => (window.ExploreHero ? window.ExploreHero.def(rec) : Promise.resolve(null)),
  reveal: id => {
    found.add(id);
  },
  forgetMaps: prefix => forgetMaps(prefix),
  // Elfhome's ways into the wood, after what they lead to has changed
  refreshExits: () => {
    if (Wood && mapCache.elfhome) Wood.gates(mapCache.elfhome, folkApi);
  },
  // a companion with you says something as you arrive somewhere (a bubble over them, kept in Overheard)
  remark: (key, text) => {
    const where = MAP.id;
    setTimeout(() => {
      if (!MAP || MAP.id !== where || !allies.some(a => a.key === key)) return;
      banter = { lines: [[key, text]], i: 0, at: performance.now() };
      overheard.unshift({ lines: banter.lines });
      if (overheard.length > 8) overheard.pop();
    }, 1600);
  },
  openForest: o => {
    hideSay();
    openForest(o);
  },
  // a little explorer's games (js/explore_kids.js)
  openMine: o => {
    hideSay();
    openMine(o);
  },
  openOver: (id, open) => openOver(id, open),
  go: (id, at) => {
    hideSay();
    return enterMap(id, at);
  },
  // a town's hand-made house by a way that isn't its door (js/gilden_houses.js: a wardrobe)
  enterHome: spec => {
    hideSay();
    roomSpec = spec;
    return enterMap(spec.id, 'door');
  },
  // through a story door by the end of its room's id ('hall': the Thane's), as if you'd walked in
  enterStoryDoor: tail => {
    hideSay();
    const dr = doors.find(d => d.spec && String(d.spec.id).endsWith('#' + tail));
    if (!dr) return Promise.resolve(false);
    roomSpec = Object.assign({}, dr.spec);
    return enterMap(roomSpec.id, 'door');
  },
  blockedAt: (x, y) => blocked(x, y),
  // every loose Echo and crew off this map (a story has quietened it)
  clearFoes: () => {
    actors.length = 0;
    crews.length = 0;
    navGrid = null;
  },
  // Run the Narrows (js/sailing.js): o = {runs, onEnd(res) → an extra line for the result card}
  sail: o => {
    hideSay();
    openSailing(o || {});
  },
  allies: () => allies,
  partyFull: () => allies.length >= MAX_ALLIES,
  addAlly: a => joinParty(a),
  deed: id => noteDeed(id), // a big thing you did, for your companions to speak of (js/explore_party.js)
  compXp: n => partyXp(n),
  // a teacher's lessons for the companions with you (step 3): {elem} / {rings} / {cleanse}, and who
  teachChoices: t => teachChoices(t), // a quest done: XP to the companions with you (40–150 by its size)
  approve: tag => approve(tag), // a choice your companions may approve of or not (js/companion_talk.js)
  regard: key => regardOf(key),
  // a companion's regard moved by a quest's big moment (never far enough to walk out over it)
  regardBy: (key, d) => {
    if (!Talk) return;
    regard[key] = Math.max(Talk.LEAVE_AT + 1, Math.min(Talk.MAX, regardOf(key) + d));
  },
  elapsed: () => gameMin(), // game minutes since the save began
  // with you now (not waiting at home)
  withYou: key => allies.some(a => a.key === key),
  // a companion who hasn't joined yet, riding along as a guest (the Vellacourt run, js/explore_gilden.js):
  // a seat like a companion's, from `st` ({hp, guards, magic}, kept by the caller; its kit filled in here)
  guestUnit: (key, st) => {
    const al = { key, wizard: true, magic: st.magic };
    compMagic(al);
    st.magic = al.magic;
    return {
      key,
      name: key === 'thessaly' ? 'Thessaly' : (chars[key] && chars[key].name) || key,
      wizard: true,
      comp: true,
      hp: st.hp,
      guards: st.guards,
      known: allyKnownFor(al),
      grow: 0,
      level: 0
    };
  },
  guardMaxOf: key => guardMax({ key }),
  // does a companion know this lesson? ('skin', 'cleanse', 'elem:<element>' or a spell's id)
  // how many lessons a companion has had (The Slow Way opens at three, js/explore_clemency.js)
  compLessons: key => {
    const a = allies.concat(waiting).find(x => x.key === key);
    return a ? compMagic(a).lessons || 0 : 0;
  },
  // a spell a quest teaches outright (Clemency's Tide): no lesson, no week away; its path step is done
  questSig: (key, id) => {
    const al = allies.concat(waiting).find(x => x.key === key);
    if (!al) return false;
    const m = compMagic(al);
    if (m.sigs.includes(id)) return true;
    masteryOf(al)['sig:' + id] = { lv: 0, n: 0 };
    m.sigs.push(id);
    const P = PATHS[al.key] || [];
    m.path = m.path || [];
    const i = P.findIndex((st, j) => !m.path.includes(j) && st.includes(id));
    if (i >= 0) m.path.push(i);
    save();
    return true;
  },
  // tests: a companion knows these lessons already (js/explore_sylvara.js jump)
  toLearn: (key, ids) => {
    const al = allies.concat(waiting).find(x => x.key === key);
    if (!al) return;
    const m = compMagic(al);
    ids.forEach(id => {
      if (id === 'skin') m.skin = true;
      else if (id === 'rings') m.rings = 3;
      else if (!m.sigs.includes(id)) m.sigs.push(id);
    });
    m.lessons = Math.max(m.lessons || 0, ids.length + 1);
  },
  // a walk along the streets between two points (outdoors), as the crews walk: a list of points, or null
  route: (x0, y0, x1, y1) => {
    if (!MAP || MAP.interior) return null;
    roadsOf();
    if (!roadList.length) return null;
    const near = (x, y) =>
      roadList.reduce(
        (b, c) => {
          const d = Math.hypot((c % COLS) * T + T / 2 - x, Math.floor(c / COLS) * T + T / 2 - y);
          return d < b.d ? { c, d } : b;
        },
        { c: roadList[0], d: Infinity }
      ).c;
    const a = near(x0, y0),
      b = near(x1, y1),
      path = roadPath(a, b);
    if (!path) return null;
    return [{ x: (a % COLS) * T + T / 2, y: Math.floor(a / COLS) * T + T / 2 }].concat(path);
  },
  compKnows: (key, id) => {
    const a = allies.concat(waiting).find(x => x.key === key),
      m = a && compMagic(a);
    if (!m) return false;
    if (id === 'skin') return !!m.skin;
    if (id === 'rings') return m.rings >= 3;
    if (id === 'cleanse') return !!m.cleanse;
    if (id.startsWith('elem:')) return m.elems.includes(id.slice(5));
    return m.sigs.includes(id);
  },
  bodies: () => wizKeys[wizIdx] === 'hero',
  walkTo: (x, y) => {
    wiz.x = x;
    wiz.y = y;
  },
  enterMap: (id, at) => enterMap(id, at),
  fullMagic: () => !!(magic && magic.grad),
  refreshDoors: () => {
    if (MAP && !MAP.interior) findDoors();
  },
  earnTopper: (id, how) => earnTopper(id, how),
  hasTopper: id => toppers.includes(id) || !!(window.ExploreHero && ExploreHero.STARTER_TOPPERS.includes(id)),
  topperName: id => {
    const t = window.ExploreHero && ExploreHero.TOPPERS.find(q => q.id === id);
    return t ? t.name : id;
  },
  heal: n => {
    heal(wizKeys[wizIdx], n);
    renderHp();
  },
  // scenes (a lecture, js/explore_lecture.js)
  scene: s => setScene(s),
  room: () => MAP,
  img: src => imgOf(src),
  face: src => {
    sayFace = src || null;
  },
  WIZ_H,
  seat: (x, y, face, lift, scale, crop) => {
    if (!wiz.seated) wiz.standAt = { x: wiz.x, y: wiz.y }; // where you stood: saved instead of the seat
    wiz.x = x;
    wiz.y = y;
    wiz.face = face || 1;
    wiz.seated = true;
    wiz.seatLift = lift || 0;
    wiz.seatScale = scale || 1;
    wiz.seatCrop = crop || SEAT_CROP;
    wiz.moving = false;
  },
  stand: (x, y) => {
    wiz.seated = false;
    wiz.standAt = null;
    if (x != null) {
      wiz.x = x;
      wiz.y = y;
    }
  },
  wizPos: () => ({ x: wiz.x, y: wiz.y, face: wiz.face, glow: wizGlow }),
  passTime: m => addTime(m),
  // fade to black, do fn (time passing off stage: a tutorial's hour), hold, fade back in
  fadeThrough: (fn, ms) =>
    fade(true).then(
      () =>
        new Promise(res =>
          setTimeout(() => {
            if (fn) fn();
            fade(false);
            res();
          }, ms || 600)
        )
    ),
  dialogOpen: () => !el.say.hidden,
  sleep: f => {
    const t = sleep(
      typeof f === 'string'
        ? SLEEP_HEAL[f] || SLEEP_HEAL.bed
        : f == null || f >= 1
          ? SLEEP_HEAL.bed
          : SLEEP_HEAL.camp
    );
    save();
    return t;
  },
  tired: () => tired(),
  kid: () => isKid(),
  sleepy: () => sleepy(),
  // a bed for the night as a dialog choice (the wayside innkeepers, js/explore_road.js): HP to full, the
  // horse's stabling paid, the same rules as an inn's 🛏 Sleep
  bedChoice: (price, said) => {
    const key = wizKeys[wizIdx],
      full = hpOf(key) >= maxHp(key) && allies.every(a => a.hp == null),
      cost = price || 0,
      can = !full || sleepy();
    return {
      label: can
        ? '🛏 A bed for the night' +
          (cost ? ' (' + Money.short(cost) : ' (') +
          (full
            ? (cost ? ', ' : '') + '8 hours)'
            : (cost ? ', ' : '') + hpOf(key) + ' → ' + sleepTo(key, SLEEP_HEAL.bed) + ' HP)') +
          stableTag()
        : '🛏 Not tired yet',
      disabled: !can || purse < cost,
      fn: () => {
        purse -= cost;
        const st = stabling(),
          t = sleep(SLEEP_HEAL.bed);
        renderSpill();
        save();
        toast((said || 'You sleep in a real bed.') + ' You wake at ' + t + '.' + st);
      }
    };
  },
  potionChoice: price => buyPotion(price), // price in pennies
  // a licensed dealer's shelf: a choice to buy one item (sold out until the dealer restocks)
  shelfChoice: (dealer, item, price, line) => shelfChoice(dealer, item, price, line),
  stockLeft: (dealer, item) => stockLeft(dealer, item),
  // field dressings for a companion's guards, in threes (null when nobody in the party has guards)
  dressingChoice: (each = DRESSING.price) =>
    isKid()
      ? null
      : {
          label: 'Buy ' + DRESSING.n + ' field dressings (' + Money.say(each * DRESSING.n) + ')',
          disabled: purse < each * DRESSING.n,
          fn: () => {
            purse -= each * DRESSING.n;
            addItem('dressing', DRESSING.n);
            renderSpill();
            save();
            toast(DRESSING.n + ' field dressings, rolled tight. Into the backpack.');
          }
        },
  partyHurt: () => partyHurt(),
  horse: () => horse,
  feedHorse: () => {
    if (horse) horse.hungry = false;
  },
  buyHorse: h => {
    horse = Object.assign({}, h);
  },
  // asking the way (js/explore_folk.js guides): where someone or a fixed room's door is, and the gold trail there
  npcPos: role => {
    const n = npcs.find(x => x.role === role && present(x));
    return n ? { x: n.x, y: n.y } : null;
  },
  // a fixed room's door by its type, or a story door by its id (js/explore_colleges.js: 'don_fire')
  doorPos: type => {
    const d =
      doors.find(x => x.spec && x.spec.fixed === type) ||
      doors.find(x => x.spec && String(x.spec.id).endsWith('#' + type));
    return d ? { x: d.x, y: d.y } : null;
  },
  showWay: o => showWay(o),
  // a fight, a scene or a screen in front of the map: a story shouldn't open a dialog now
  busy: () => !!(busy || scene || (FieldB && FieldB.active())),
  // something drawn over the map (the Laboratory's bench): hold the wizard still till it's done
  hold: on => {
    busy = !!on;
    keys.clear();
    target = null;
    if (on) hideSay();
    else last = performance.now();
  },
  setEscort: list => {
    escort = (list || []).map(e => Object.assign({ escort: true, level: 0 }, e));
  },
  wizPos0: () => ({ x: wiz.x, y: wiz.y }),
  // the street tile nearest a point (outdoors; a free tile indoors): somewhere a quest's person or Echo can
  // stand that you can walk to (js/explore_colleges.js, the lecturers' quests)
  streetNear: (x, y) => {
    if (!MAP.interior) {
      if (!roadSet) roadsOf();
      let best = null,
        bd = 1e9;
      for (const r of roadList) {
        const cx = (r % COLS) * T + T / 2,
          cy = Math.floor(r / COLS) * T + T / 2,
          d = Math.hypot(cx - x, cy - y);
        if (d < bd && !blocked(cx, cy)) {
          bd = d;
          best = { x: cx, y: cy };
        }
      }
      if (best) return best;
    }
    const f = freeTile(Math.floor(x / T), Math.floor(y / T), new Set());
    return { x: (f.tx + 0.5) * T, y: (f.ty + 0.5) * T };
  },
  // the free ground nearest a point, clear of anybody standing there
  freeAt: (x, y) => {
    for (let r = 0; r < 320; r += 14)
      for (let i = 0, n = Math.max(1, Math.round(r / 5)); i < n; i++) {
        const px = x + Math.cos((i / n) * 6.283) * r,
          py = y + Math.sin((i / n) * 6.283) * r;
        if (!blocked(px, py) && !npcs.some(o => !o.gone && Math.hypot(o.x - px, o.y - py) < 44))
          return { x: px, y: py };
      }
    return { x, y };
  },
  // a spot to stand in a room, picked by `seed`: reachable from the door, clear of it, of people and of
  // the bed or fire you rest at; `back`: as far from the door as there is
  floorSpot: (seed, back) => {
    const d = MAP.spawns.door || MAP.spawns.start,
      rest = objs.filter(o => o.lore === 'rest' || o.lore === 'dq:teatable'),
      all = [];
    for (let y = 0.5; y < ROWS; y += 0.5)
      for (let x = 0.5; x < COLS; x += 0.5) {
        const px = x * T,
          py = y * T,
          far = Math.hypot(px - d[0], py - d[1]);
        if (blocked(px, py) || blocked(px - 12, py) || blocked(px + 12, py) || far < 1.6 * T) continue;
        if (npcs.some(o => !o.gone && Math.hypot(o.x - px, o.y - py) < 70)) continue;
        if (rest.some(o => Math.hypot(o.x - px, o.y - py) < 80)) continue;
        all.push({
          x: px,
          y: py,
          far,
          k: (Math.imul((x * 2 + 131 * y * 2 + seed) | 0, 2654435761) >>> 0) % 9973
        });
      }
    all.sort((a, b) => (back ? b.far - a.far : a.k - b.k));
    const x0 = Math.min(...all.map(q => q.x)) + T, // at the back, but not jammed in the corner
      y0 = Math.min(...all.map(q => q.y)) + T / 2,
      ok = q => navPath(d[0], d[1], q.x, q.y);
    const p = (back && all.find(q => q.x >= x0 && q.y >= y0 && ok(q))) || all.find(ok);
    return p ? { x: p.x, y: p.y } : { x: d[0], y: d[1] - T };
  },
  // where a piece stands on this map: the one matching `test` (a kind or lore regex) nearest (nx, ny)
  findObj: (test, nx, ny) => {
    let best = null,
      bd = 1e9;
    for (const o of objs) {
      if (!(test.test(o.kind) || (o.lore && test.test(o.lore)))) continue;
      const d = nx == null ? 0 : Math.hypot(o.x - nx, o.y - ny);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    if (!best) return null;
    const sz = rects[best.kind] ? P.sizeOf(rects, best.kind, best.scale) : { w: 0, h: 0 };
    return { x: best.x, y: best.y, kind: best.kind, w: sz.w, h: sz.h }; // y is its base; w / h as drawn
  },
  // a cutscene's needs (js/explore_cutscene.js): the light, the hero raised off the ground, a map piece drawn
  // nothing in front of the map: no fight, scene, dialog, loading screen or other screen (a cutscene may start)
  calm: () =>
    !(busy || scene || (FieldB && FieldB.active()) || worldOpen || bagOpen || creating) &&
    el.say.hidden &&
    el.loading.hidden &&
    running &&
    el.cv.offsetWidth > 0,
  darkness: () => (MAP && MAP.interior ? roomDim() : Math.max((MAP && MAP.dark) || 0, darkness())),
  liftHero: px => {
    wiz.lift = Math.max(0, px || 0);
  },
  piece: (kind, x, y, alpha, sc) => {
    if (rects[kind]) drawPiece(kind, x, y, alpha, sc);
  },
  pieceSize: (kind, sc) => (rects[kind] ? P.sizeOf(rects, kind, sc) : null),
  heroImg: () => wizImg,
  heroH: () => WIZ_H * ((chars[wizKeys[wizIdx]] || {}).spriteHeight || 1),
  // a quest's thing on the ground (a chalk circle, a basket of apples): inspected like any lore, and
  // handed to the quest's own inspect (lore 'dq:<id>'); it never blocks the way. Gone with the map.
  addProp: ({ id, kind, x, y, title, text, scale, decal }) => {
    const k = 'dq:' + id;
    if (!rects[kind] || objs.some(o => o.lore === k)) return;
    MAP.lore = MAP.lore || {};
    MAP.lore[k] = [title, text];
    loadAtlas(rects[kind][4]);
    const o = { kind, x, y, id: k, lore: k, scale, decal: !!decal, dq: true };
    if (decal) {
      o.fb = [{ x: x - 34, y: y - 40, w: 68, h: 44 }];
      bridges.push(o);
    } else o.lb = [{ x: x - 22, y: y - 26, w: 44, h: 26 }];
    objs.push(o);
  },
  dropProp: id => {
    const o = objs.find(x => x.lore === 'dq:' + id);
    if (!o) return;
    removeObj(o);
    bridges = bridges.filter(x => x !== o);
  }
};
