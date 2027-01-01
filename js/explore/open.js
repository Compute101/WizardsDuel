// Opening and closing Explore.
'use strict';

async function load() {
  if (built) return;
  const [cj, wj, fj, ...sheets] = await Promise.all([
    LoadBar.json('characters.json', NC, 30000),
    LoadBar.json('maps/world.json', NC, 8000),
    LoadBar.json('fighters.json', NC, 8000),
    ...ATLAS_NAMES.map(n => LoadBar.json('sprites/ruins/' + n + '.json', NC, 1500))
  ]);
  LoadBar.next(); // on to the core sheets
  // one name space across every sheet: [x, y, w, h, atlas index]
  atlases = ATLAS_NAMES.map(() => null);
  rects = {};
  sheets.forEach((rj, i) => {
    for (const k in rj) rects[k] = [...rj[k], i];
  });
  // floors drawn over 2 × 2 tiles, a quarter each (the Hall of the Thane's flags and knotwork panels)
  for (const k of BIG_FLOORS)
    if (rects[k]) {
      const [x, y, w, h, i] = rects[k];
      for (let q = 0; q < 4; q++)
        rects[k + 'Q' + q] = [x + ((q & 1) * w) / 2, y + ((q >> 1) * h) / 2, w / 2, h / 2, i];
    }
  await Promise.all(CORE_ATLASES.map(n => loadAtlas(ATLAS_NAMES.indexOf(n))));
  chars = cj;
  world = wj;
  fighters = fj;
  if (Fighters) Fighters.borrowArt(fighters, typeof FIGHTER_DEFS !== 'undefined' ? FIGHTER_DEFS : null);
  wizKeys = Object.keys(chars).filter(k => chars[k].sprite);
  // the Front Lines' new companions (after wizKeys: they're never yours to walk as)
  if (window.FrontLines && FrontLines.registerCompanions) FrontLines.registerCompanions(folkApi.registerChar);
  built = true;
}
// open({fresh:true}) is New Game: a new save slot, so the creator opens in Wrenford.
// open({random:true}) (Test → 🎲 Random Graduate) is a new slot with a random wizard who has already sat
// Finals: no creator or introduction, three random electives (randomGraduate).
// open({slot:key}) loads that slot (Load Game); open() (Test → Explore) the profile's latest, or a new one.
async function openExplore(opts) {
  opts = opts || {};
  if (opts.front) {
    // the Front Lines keep their own save slot too (a random graduate the first time)
    let k = null;
    try {
      k = localStorage.getItem(FRONT_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (opts.cutscenes) {
    // the cutscene viewer keeps its own save slot too (a random graduate the first time)
    let k = null;
    try {
      k = localStorage.getItem(CUT_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (opts.pit) {
    // the walkable Xangar pit keeps its own save slot (a random graduate the first time)
    let k = null;
    try {
      k = localStorage.getItem(PIT_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (opts.briar) {
    // so does the Briar's trial
    let k = null;
    try {
      k = localStorage.getItem(BRIAR_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (opts.ledger) {
    let k = null;
    try {
      k = localStorage.getItem(LEDGER_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (opts.field) {
    // the trial reuses its own save slot (a random graduate the first time)
    let k = null;
    try {
      k = localStorage.getItem(FIELD_SLOT);
    } catch (e) {}
    if (k && slotsOf(profileNow().id).some(x => x.key === k)) opts.slot = k;
    else opts.random = true;
  }
  if (!el.root) buildDom();
  el.root.classList.add('active');
  if (opts.random) opts.fresh = true;
  {
    const who = profileNow(),
      k = opts.fresh
        ? null
        : opts.slot || (who.id === saveOwner && saveKey) || (slotsOf(who.id)[0] || {}).key;
    const sv = k && !opts.fresh ? loadSave(k) : null,
      warm = MAP && k === saveKey && who.id === saveOwner,
      m =
        sv && sv.map
          ? sv.map.startsWith('room:') && sv.roomSpec && sv.roomSpec.outside
            ? sv.roomSpec.outside.map
            : sv.map
          : null;
    if (!warm) {
      const n = window.ExploreHero ? npcCount() : 0,
        plan = [n * ((built ? 0 : NPC_FIG_EST) + NPC_PAINT) + 1, MAP_EST, 4 * ATLAS_EST]; // townsfolk, map, its sheets
      if (!built) plan.unshift(DATA_EST, CORE_EST);
      showLoading(
        m && !m.startsWith('room:') ? m : opts.fresh ? 'wrenford' : null,
        sv ? sv.place : opts.fresh ? 'Wrenford' : '',
        plan
      );
    }
  }
  running = true;
  resize();
  try {
    if (!built) {
      await load();
      LoadBar.next();
    } // on to the townsfolk
    const who = profileNow();
    let key = opts.fresh ? newSlotKey(who.id) : opts.slot;
    if (!key) key = (who.id === saveOwner && saveKey) || (slotsOf(who.id)[0] || {}).key || newSlotKey(who.id);
    if (key !== saveKey || who.id !== saveOwner) MAP = null; // another game: load it from the start
    saveOwner = who.id;
    saveKey = key;
    var s = loadSave(key);
    applySave(s);
    renderSpill();
    await prepNpcs();
    if (!MAP) {
      if (s && s.map) await enterMap(s.map, [s.x, s.y], true);
      else await enterMap(START.map, START.spawn, true);
      if (!MAP) await enterMap(START.map, START.spawn, true);
    }
  } catch (err) {
    el.lTip.textContent =
      "Couldn't load the map. (" + ((err && err.message) || err) + ') Try reloading the page.';
    LoadBar.stop();
    el.lFill.style.width = '0%';
    console.error(err);
    return;
  }
  await hideLoading();
  sizeMini();
  let saved = s && s.wiz;
  if (!saved)
    try {
      saved = localStorage.getItem('wd-explore-wiz');
    } catch (e) {}
  setWizard(Math.max(0, wizKeys.indexOf(saved || 'eldrin')));
  renderClock();
  renderTired();
  if (isKid()) KID_PLACES.forEach(id => found.add(id)); // every place a little explorer may go is on the map
  for (const id of ['games', 'cards']) el.root.querySelector('#ex-' + id).hidden = !isKid();
  if (!hero && window.ExploreHero && opts.random) await randomGraduate();
  else if (!hero && window.ExploreHero) await createHero(false);
  else {
    stopTheme();
    await useHero();
  }
  last = performance.now();
  requestAnimationFrame(frame);
  if (trip) resumeTrip();
  else if (roadAt && locById(roadAt)) openWorld('travel');
  else roadAt = null;
  el.hint.classList.remove('fade');
  setTimeout(() => {
    if (el.hint) el.hint.classList.add('fade');
  }, 7000);
  if (opts.cutscenes) {
    try {
      localStorage.setItem(CUT_SLOT, saveKey);
    } catch (e) {}
    cutsceneViewer();
  }
  if (opts.field) {
    try {
      localStorage.setItem(FIELD_SLOT, saveKey);
    } catch (e) {}
    startFieldTrial();
  }
  if (opts.pit) {
    try {
      localStorage.setItem(PIT_SLOT, saveKey);
    } catch (e) {}
    if (!MAP || MAP.id !== 'xangar_pit') await enterMap('xangar_pit', 'gate');
  }
  if (opts.briar) {
    try {
      localStorage.setItem(BRIAR_SLOT, saveKey);
    } catch (e) {}
    await briarTrial();
  }
  if (opts.ledger) {
    try {
      localStorage.setItem(LEDGER_SLOT, saveKey);
    } catch (e) {}
    await ledgerTrial();
  }
  // a Front Lines save opened any other way (Load Game, Test → Explore) carries on with the campaign: without
  // it you'd walk an empty March, as the squad and the Tuskholders only stand on it during a skirmish
  if (opts.front || (quests.front && quests.front.v && MAP && FRONT_MAPS.test(MAP.id))) startFront();
}
function closeExplore() {
  if (Wood) Wood.closeMap();
  if (FieldB && FieldB.active()) FieldB.fail('left'); // never leave the duel pointed at the map
  if (frontMode && window.FrontLines) window.FrontLines.leave();
  frontMode = false;
  closeChart();
  save();
  stopTheme();
  running = false;
  keys.clear();
  target = null;
  hideSay();
  closeWorld();
  syncMusic();
  el.root.classList.remove('active');
  refreshTitle();
  titleMusic();
}
