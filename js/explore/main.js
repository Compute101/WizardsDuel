// Starts it, and what the rest of the game can ask of Explore (`window.Explore`; names starting with _ are
// for tests).
'use strict';

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', wireTitle);
else queueMicrotask(wireTitle); // once this script has finished
window.Explore = {
  kid: () => isKid(), // js/duel: a little explorer's fights are easy ones
  open: openExplore,
  close: closeExplore,
  refreshTitle,
  titleMusic: () => titleMusic(),
  // a fight with no map under it, on a battle map (the forest, the Delve, the Narrows, Gilden's road)
  fightAway: spec => fightAway(spec),
  _arena: view => openArena(view),
  _away: () => (away ? { map: MAP && MAP.id, guest: away.guest, prev: away.prev } : null),
  _talk: n => talkTo(n),
  _magic: () => magic,
  _folk: () => folkApi,
  _worldPt: id => {
    const l = world.locations.find(x => x.id === id),
      f = worldFit(),
      b = el.worldCv.getBoundingClientRect();
    return [b.left + f.ox + l.x * f.s, b.top + f.oy + l.y * f.s];
  }, // tests: a place on screen
  _setClock: m => folkApi.setClock(m),
  _awake: m => {
    if (m != null) {
      awake = m;
      renderTired();
    }
    return {
      awake,
      tired: tired(),
      road: roadAt,
      clock,
      hp: hpOf(wizKeys[wizIdx]),
      max: maxHp(wizKeys[wizIdx]),
      chip: el.tired && !el.tired.hidden ? el.tired.textContent : ''
    };
  },
  _pass: m => addTime(m),
  _clockMin: () => clock,
  _world: mode => openWorld(mode || 'travel'), // tests: open the world map
  _travel: (id, inn) => {
    if (!worldOpen) openWorld('travel');
    worldSel = locById(id);
    showWorldPanel();
    const lab = el.wpGo.textContent,
      txt = el.wpText.textContent,
      innLab = el.wpInn.hidden ? '' : el.wpInn.textContent;
    worldGo(!!inn);
    return { lab, innLab, txt };
  },
  _horse: h => {
    if (h !== undefined) horse = h;
    return horse;
  },
  // money in pennies
  _purse: n => {
    if (n != null) purse = n;
    return purse;
  },
  _fightActor: id => {
    const a = actors.find(x => x.e.incident === id || x.e.id === id);
    if (a) fight(a);
    return !!a;
  },
  _actorIds: () => actors.map(a => a.e.incident || a.e.id),
  _quests: () => quests,
  _api: () => folkApi, // tests: what the townsfolk scripts are given
  _mapData: () => MAP,
  _allies: () => allies,
  _addItem: (id, n) => addItem(id, n),
  _drinkElixir: id => drinkElixir(id),
  _elixirs: () => ({ primed: primed.slice(), fx: Object.assign({}, elixirFx) }),
  _poison: () => envenomed(null),
  _openBag: tab => openBag(tab),
  _setBelt: list => list.forEach((id, i) => (belt[i] = id)),
  _poisoned: () => ({ you: JSON.parse(JSON.stringify(poisoned)), allies: allies.map(a => !!a.poison) }),
  _addAlly: a => folkApi.addAlly(a),
  _waiting: () => waiting,
  _comps: () =>
    npcs.filter(n => n.comp).map(n => ({ key: n.comp, x: n.x, y: n.y, blocked: blocked(n.x, n.y) })),
  _here: () => homesHere()[0] || null,
  _talkWaiting: key => talkWaiting(npcs.find(n => n.comp === key)),
  _party: () => party.map(p => ({ key: p.al.key, x: p.x, y: p.y, wounded: !!p.al.wounded })),
  _talkAlly: i => talkAlly(allies[i]),
  _deeds: () => deeds,
  _regard: () => regard, // companions' regard (tests)
  // lessons (tests): XP to a companion; _study(key) ends a study now
  // The Slow Way: jump to a stage (js/explore_clemency.js)
  _clem: n => window.ClemencyQuest && ClemencyQuest._stage(folkApi, n),
  _xp: (key, n) => {
    const a = allies.concat(waiting).find(x => x.key === key);
    if (a) giveXp(a, n);
    return a && a.xp;
  },
  _study: key => {
    const a = waiting.find(x => x.key === key && x.study);
    if (!a) return false;
    a.study.from -= STUDY_DAYS * 1440;
    a.study.real -= STUDY_REAL_MS;
    return true;
  },
  _approve: tag => approve(tag),
  _waiting: () => waiting,
  _banter: () => ({ banter, talked, overheard, banterT }),
  _banterNow: () => (banterT = 0), // the next exchange at once (tests)
  _tick: () => Year && Year.tick(folkApi),
  knowAll: () => {
    if (!hero) return false;
    magic = fullMagic(hero.elem);
    applyMagic();
    save();
    return true;
  }, // testing: the whole Year at once
  enterMap: (id, at) => enterMap(id, at || 'start'),
  _runtimeMap: (prefix, build) => runtimeMap(prefix, build), // tests: a map built at runtime
  _forgetMaps: prefix => forgetMaps(prefix),
  _canon: () => (quests.mine || {}).canon || null,
  _keepCanon: (S, E) => keepCanon(quests.mine || (quests.mine = {}), S, E),
  _takeCanon: () => takeCanonOffer(),
  _setCanon: c => {
    (quests.mine = quests.mine || {}).canon = c;
    forgetMaps('delve');
  },
  // tests: walk the wood of a kept year (tools/forest_sim.js --canon)
  // Galewood and Briar: jump to a stage of it (js/explore_sylvara.js)
  _syl: n => {
    if (n != null) SylvaraQuest._jump(folkApi, n);
    return { api: folkApi, Q: SylvaraQuest, s: SylvaraQuest._q(folkApi) };
  },
  // The Ledger of Grudges: jump to a stage of it (js/explore_durin.js)
  _dur: async (n, brought) => {
    if (n != null) await DurinQuest._jump(folkApi, n, brought);
    return true;
  },
  _durApi: () => ({ api: folkApi, Q: DurinQuest, s: DurinQuest._q(folkApi) }),
  _briar: () => ({ api: folkApi, B: Briar_, st: Briar_ && Briar_.stateOf(folkApi) }),
  _setWood: c => {
    (quests.forest = quests.forest || {}).canon = c;
    forgetMaps('wood');
  },
  _doors: () => doors,
  _rects: () => rects,
  _enterDoor: d => enterDoor(d),
  _chart: id => openChart(id),
  _climb: d => climb(d),
  _state: () => ({ purse, potions: allPotions(), pack, belt, allies, rescues, spill, booksRead, vit }),
  _objs: () => objs,
  _npcs: () => npcs,
  _obj: lore => objs.find(o => o.lore === lore),
  _strollers: () => strollers,
  _present: n => present(n),
  _mapId: () => MAP.id,
  _wizTile: () => tileOf(wiz.x, wiz.y),
  _chars: () => chars,
  _exit: () => MAP.exits[0],
  _exits: () => MAP.exits.map(e => (e.to === 'world' ? 'world' : e.label)),
  _takeExit: i => takeExit(MAP.exits[i]),
  _worldGo: id => {
    if (!worldOpen) openWorld('travel');
    worldSel = locById(id);
    worldGo();
  },
  _actors: () => actors.map(a => ({ x: Math.round(a.x), y: Math.round(a.y) })),
  _wiz: () => ({ x: Math.round(wiz.x), y: Math.round(wiz.y) }),
  _place: (x, y) => {
    wiz.x = x;
    wiz.y = y;
    target = null;
  },
  _blocked: (x, y) => blocked(x, y),
  _fieldTrial: () => startFieldTrial(),
  _cutscenes: () => cutsceneViewer(),
  // tests: a field fight with the nearest Echo group, as if you'd walked into it
  _touchEcho: () => {
    const a = actors
      .filter(x => !x.e.party && !x.e.band)
      .sort((p, q) => Math.hypot(p.x - wiz.x, p.y - wiz.y) - Math.hypot(q.x - wiz.x, q.y - wiz.y))[0];
    if (!a) return false;
    wiz.x = a.x - 60;
    wiz.y = a.y;
    busy = false;
    fight(a);
    return true;
  },
  // tests: a room's foes (its Echoes or rival crew) set on you where you stand
  _touchAny: () => {
    const a = actors[0];
    if (!a) return false;
    busy = false;
    fight(a);
    return true;
  },
  // tests: the nearest crew charges you (no toll asked), fought on the map
  _touchCrew: () => {
    const c = crews
      .filter(x => !x.clash)
      .sort((p, q) => Math.hypot(p.x - wiz.x, p.y - wiz.y) - Math.hypot(q.x - wiz.x, q.y - wiz.y))[0];
    if (!c) return false;
    wiz.x = c.x - 90;
    wiz.y = c.y;
    busy = false;
    bandFight(c);
    return true;
  },
  _strollers: () => strollers.map(s => ({ x: s.x, y: s.y, home: !!s.home, gone: !!s.gone })),
  _hpNow: () => hpOf(wizKeys[wizIdx]),
  _crews: () => crews,
  _hero: () => hero,
  _bands: () => bandState,
  _echoes: () => actors,
  // cells of the room you can't reach from the door; the doorway out (barred while foes remain) doesn't count
  _reach: () => {
    const { nc, nr, g } = navOpen(),
      sp = MAP.spawns.door || MAP.spawns.start,
      s = Math.floor(sp[1] / NAV) * nc + Math.floor(sp[0] / NAV),
      seen = new Uint8Array(nc * nr),
      q = [s];
    seen[s] = 1;
    for (let h = 0; h < q.length; h++) {
      const c = q[h],
        cx = c % nc;
      for (const n of [c - nc, c + nc, cx > 0 ? c - 1 : -1, cx < nc - 1 ? c + 1 : -1])
        if (n >= 0 && n < nc * nr && !seen[n] && g[n]) {
          seen[n] = 1;
          q.push(n);
        }
    }
    let open = 0,
      un = 0;
    for (let i = 0; i < g.length; i++)
      if (g[i] && Math.floor(i / nc) * NAV < sp[1]) {
        open++;
        if (!seen[i]) un++;
      }
    return { open, unreached: un };
  }
};
