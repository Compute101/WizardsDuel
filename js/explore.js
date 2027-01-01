// ═══════════════════════════════════════════════════════════════════
//  EXPLORE — walk a wizard around the world, map by map.
//  Self-contained: builds its own full-screen overlay. Loads the
//  tileset atlases (sprites/ruins/ruins*.png + .json, cut by
//  tools/cut_ruins_tileset.py), the maps (maps/<id>.json, built by
//  tools/build_maps.js from tools/mapgen/), the world map
//  (maps/world.json) and characters.json for the wizards.
//  What each piece is (footprints, lights, bridge decks) is in
//  js/explore_pieces.js, shared with the map generators.
//  The world plan is docs/world-design.md.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('explore'); // the words: dialogue/explore.md

  const P = window.ExplorePieces;
  const { T, PS } = P;
  const WIZ_H = 62; // wizard drawn height, world px (a door is ~70 atlas px → ~43, shoulders reach the lintel)
  const SPEED = 175; // world px / s
  const FLEET_SPEED = 1.35; // the Fleetfoot elixir
  const INSPECT_R = 46; // how close (to its footprint's edge) to stand to inspect something
  const START = { map: 'wrenford', spawn: 'start' }; // a new game starts in Wrenford, the University town (the tutorial)
  // Save slots: each player profile (js/profiles.js, Guest included) keeps one save per wizard it has made,
  // wd-explore-save:<profile id>:<slot>, holding where you are, what you carry, what you've found and done.
  // New Game makes a slot; Load Game lists them. The older single save per profile (wd-explore-save:<id>)
  // and the device-wide one before that (wd-explore-state) become slots the first time the list is read.
  const LEGACY_SAVE = 'wd-explore-state';
  const saveKeyFor = id => 'wd-explore-save:' + id;
  const slotPrefix = id => 'wd-explore-save:' + id + ':';
  const newSlotKey = id => slotPrefix(id) + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function slotsOf(id) {
    try {
      for (const old of [saveKeyFor(id), LEGACY_SAVE]) {
        const v = localStorage.getItem(old);
        if (v) {
          localStorage.setItem(newSlotKey(id), v);
          localStorage.removeItem(old);
        }
      }
    } catch (e) {}
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(slotPrefix(id))) continue;
        try {
          const v = JSON.parse(localStorage.getItem(k));
          if (v && v.map) out.push({ key: k, s: v });
        } catch (e) {}
      }
    } catch (e) {}
    return out.sort((a, b) => (b.s.t || 0) - (a.s.t || 0));
  }
  function profileNow() {
    try {
      const p = typeof Profiles !== 'undefined' && Profiles.active();
      return p ? { id: p.id, name: p.name } : { id: 'guest', name: 'Guest' };
    } catch (e) {
      return { id: 'guest', name: 'Guest' };
    }
  }
  const MAP_NAMES = {
    wrenford: 'Wrenford',
    hollowmere: 'Hollowmere',
    corvanthe_road: 'the Corvanthe Road',
    cindergate: 'Cindergate',
    heights: 'the Heights',
    spirewatch: 'Spirewatch',
    collegium: 'the Collegium',
    drowned_quarter: 'the Drowned Quarter',
    quarry_ward: 'the Quarry Ward',
    frostmarket: 'Frostmarket',
    gloamside: 'Gloamside'
  };
  const RING_ELS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // the spell wheel's order, as the sectors lie
  const FADE_MS = 280;
  // ── Echoes on the map ──
  const ECHO = { wander: 42, chase: 118, sight: 210, touch: 26, respawnMs: 8 * 60 * 1000, grace: 2.5 };
  // ── Little explorer (a profile under 8, js/profiles.js) ──
  // Just walk about, look at things and hear the music: no story (no quests, lectures, plot or incidents;
  // townsfolk only say hello), every spell known and cast with a tap (no glyph minigame: startExploreBattle's
  // `easy`), gentle fights (foes at half strength, the easy AI, no wounds kept), no tiredness, no warbands.
  // A few lone ruffians (halberdiers gone bad; his "evil boxers", but never called that in the game; no spill)
  // wander KID_BOXER_MAPS so there's something to fight, and Corvanthe's outer ring (KID_CITY) is open in a
  // gentler shape (kidMap): its own ruins, weather and music, but in clear daylight with no graves or gallows, and
  // weak Echoes that come one at a time. (Not sweet: he's there for an adventure.) The inner ring stays shut. The mini games and the trading cards are
  // js/explore_kids.js. The campaign waits until they're older.
  const KID_AGE = 8;
  const KID_MAPS = new Set([
    'wrenford',
    'hollowmere',
    'corvanthe_road',
    'gilden',
    'elfhome',
    'anvilmoot',
    'inn_eynham',
    'inn_lantern',
    'inn_copperhythe',
    'inn_chepstead'
  ]);
  const KID_CITY = new Set([
    'cindergate',
    'heights',
    'spirewatch',
    'collegium',
    'drowned_quarter',
    'quarry_ward',
    'frostmarket',
    'gloamside'
  ]);
  KID_CITY.forEach(id => KID_MAPS.add(id));
  // how much a district's own colours are brightened, to a clear day (0-1, a colour dodge: by 1 / (1 - n))
  const KID_LIGHT = {
      cindergate: 0.18,
      spirewatch: 0.36,
      collegium: 0.25,
      drowned_quarter: 0.38,
      quarry_ward: 0.14,
      gloamside: 0.46
    },
    KID_FX = { shade: 'motes' }, // its own weather, but for Gloamside's drifting shade
    // its few grim things: broken stone instead, as everywhere else in the ruins
    KID_SWAP = {
      graves: 'rubble3',
      gallows: 'craneBroken1',
      gallowsHook: 'lanternPostBroken',
      hoodedShrine: 'brokenStatue',
      mausoleum: 'tower',
      catacomb: 'brokenArch'
    },
    KID_ECHO = { size: 0.9, sight: 0.75, chase: 0.6 }; // little Echoes: their size, how far they see, how fast they come
  // a map as a little explorer sees it (getMap): only Corvanthe's is changed. A swapped piece keeps its place in the
  // list, as doors and Echoes are known by it
  function kidMap(m) {
    if (!isKid() || !KID_CITY.has(m.id)) return m;
    if (!m._kid)
      m._kid = Object.assign({}, m, {
        haze: null,
        // the same tune in a major key, for him alone: he found the real one frightening (tools/music/corvanthe_junior.py)
        music: m.music && m.music.replace('corvanthe/', 'corvanthe/junior/'),
        daylight: KID_LIGHT[m.id] || 0,
        storm: 0,
        dark: 0,
        fx: KID_FX[m.fx] || m.fx,
        objects: m.objects.map(o => {
          const to = KID_SWAP[o[0].replace(/_[a-z]+$/, '')];
          return to && rects[to] ? [to, o[1], o[2]] : o;
        }),
        echoes: (m.echoes || []).map(e =>
          Object.assign({}, e, { little: true, foes: [['echo_' + e.el + '_weak', 0]] })
        )
      });
    return m._kid;
  }
  // in Corvanthe, or in a house there, as a little explorer: always a sunny day
  const kidCity = () =>
    !!MAP && isKid() && KID_CITY.has(MAP.id.startsWith('room:') ? MAP.id.slice(5).split('#')[0] : MAP.id);
  // what's in a house there: something sparkly to take, often, and never anybody to fight
  function kidRoomEv(id, el) {
    let h = 7;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const k = h % 10;
    if (k < 4) return { type: 'spill', el, n: 1 };
    if (k < 7) return { type: 'treasure', purse: 6 + (h % 13), potion: false, chest: k < 6 };
    return { type: 'empty' };
  }
  const KID_PLACES = [
    'wrenford',
    'hollowmere',
    'corvanthe_road',
    'gilden',
    'moriquende',
    'eynham',
    'lantern',
    'chepstead',
    'copperhythe',
    'anvilmoot',
    'corvanthe'
  ];
  const KID_BOXER_MAPS = { hollowmere: 4, corvanthe_road: 5 };
  const KID_BOXERS = ['halberdier']; // a halberdier guard who chases you
  const KID_BOXER_PAY = 3; // a few copper pennies for knocking one down
  const KID_HELLO = dlg.list('KID_HELLO.hello-there-little-wizard');
  function isKid() {
    const P = typeof Profiles !== 'undefined' ? Profiles : null; // a script-level const, not on window
    if (!P || !P.ageOf) return false;
    const a = P.ageOf();
    return a != null && a < KID_AGE;
  }
  const kidBarredMap = id => {
    if (!id) return false;
    const m = id.startsWith('room:') ? id.slice(5).split('#')[0] : id;
    return !KID_MAPS.has(m);
  };
  // what a destroyed Echo leaves: quintessence, 'spill' (docs/world-design.md); a strong Echo leaves more
  const SPILL = {
    fire: ['cinderglass', '#ff8a3a'],
    water: ['tideglass', '#4aa8e0'],
    ice: ['rimeheart', '#a8e0ff'],
    lightning: ['stormglass', '#9aa8ff'],
    earth: ['lodestone', '#b89a70'],
    air: ['galesilk', '#e0dcf4'],
    arcane: ['aether', '#b07aff'],
    dark: ['nightglass', '#9a6ac8']
  };
  const SPILL_YIELD = { weak: 1, strong: 3 };

  // ── state ──
  let atlases = [],
    rects = null,
    chars = null,
    wizKeys = [],
    wizIdx = 0,
    wizImg = null,
    world = null;
  const mapCache = {};
  let MAP = null,
    COLS = 0,
    ROWS = 0,
    WORLD_W = 0,
    WORLD_H = 0;
  let ground = null,
    groundKind = null,
    objs = [],
    boxes = [],
    bridges = [],
    fireflies = [],
    embers = [],
    mini = null;
  let built = false,
    running = false,
    busy = false,
    last = 0,
    saveT = 0;
  // ── the clock: a day passes in DAY_MS of play (paused during battles). lightMode: 'auto' follows it,
  //    'day' / 'night' hold it (the ☀ button cycles them).
  const DAY_MS = 16 * 60 * 1000;
  let clock = 9 * 60,
    lightMode = 'auto'; // minutes since midnight
  let days = 0; // whole game days gone by (saved): a companion's lesson counts a week of them
  const gameMin = () => days * 1440 + clock;
  // the clock moves on (never back): a day goes by each time it passes midnight
  function fwd(min) {
    const t = clock + min;
    days += Math.floor(t / 1440);
    clock = t % 1440;
  }
  function darkness() {
    if (kidCity()) return 0;
    if (lightMode === 'day') return 0;
    if (lightMode === 'night') return 1;
    const h = clock / 60;
    if (h >= 7 && h < 18) return 0; // day
    if (h >= 18 && h < 20.5) return (h - 18) / 2.5; // dusk
    if (h >= 5 && h < 7) return 1 - (h - 5) / 2; // dawn
    return 1; // night
  }
  const roomDim = () => (isKid() ? 0.25 : MAP && MAP.homely ? 0.34 : 0.55); // how dark a room is (a little explorer's are cosier)
  function clockLabel() {
    const h = Math.floor(clock / 60),
      m = Math.floor(clock % 60);
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  // ── wounds: each wizard's HP carries from fight to fight; healing in battle only buys time (after a
  //    win you keep the lowest you fell to). A night's sleep mends only a little (SLEEP_HEAL, the user's rule:
  //    resting shouldn't undo a hard road); healers (Canon Marrow in Wrenford, the Healing House) make you whole,
  //    and potions do the rest (docs/potions-design.md). Corvanthe sells no healing: bring it, or find it.
  let vit = {}; // key → hp
  const SLEEP_HEAL = { bed: 0.1, camp: 0.05 }; // a share of max HP a night mends: a bed, a camp by a cold fire
  const REST = {
    hollowmere: {
      tavern: [
        SLEEP_HEAL.bed,
        'You take a room at the Drowned Crow and sleep. The chairs still face the door.'
      ]
    },
    corvanthe_road: { camp: [SLEEP_HEAL.camp, "You sleep by the gleaners' cold firepit, one eye open."] },
    cindergate: {
      camp: [SLEEP_HEAL.camp, "You rest in the gate's shadow. The pot on the fire is still warm."]
    },
    gilden: {
      saltpurse: [
        SLEEP_HEAL.bed,
        'You take a bed above the Salt Purse and sleep to the creak of rigging. Someone below is singing about a drowned purser, every verse.'
      ]
    },
    wrenford: {
      inn: [
        SLEEP_HEAL.bed,
        "You take a room at the Wren's Nest and sleep. Somewhere a bell is ringing, a long time, for the Absent."
      ]
    }
  };
  // a wizard's HP in the main game: MAIN_WIZ_HP of their duel HP (mainWizHp in js/duel/modes/explore_battle.js), as their seat has it
  const wizHpOf = hp => (window.mainWizHp ? window.mainWizHp(hp) : hp);
  function maxHp(key) {
    return wizHpOf((chars[key] && chars[key].hp) || 50);
  }
  // ── tiredness: you're awake whenever the clock runs (walking, fighting, travelling). After AWAKE.tired
  //    minutes you're too tired to cast (you fight with the Actions alone), after AWAKE.drain (a whole day, so a
  //    night's quest doesn't hurt you) you lose
  //    drainPerHour of your HP every hour you stay up (never below 1). Sleeping (an inn, a camp, the Healing
  //    House) takes AWAKE.sleep minutes, or on till 07:00 if you'd wake before it, and clears it.
  const AWAKE = {
    warn: 14 * 60,
    tired: 16 * 60,
    drain: 24 * 60,
    drainPerHour: 0.05,
    sleep: 8 * 60,
    canSleep: 8 * 60
  };
  let awake = 2 * 60,
    drainAcc = 0;
  const tired = () => !isKid() && awake >= AWAKE.tired;
  function passAwake(min) {
    mendTick(min);
    elixirTick(min);
    poisonTick(min);
    if (isKid()) {
      awake = 0;
      renderTired();
      return;
    }
    const before = awake;
    awake += min;
    if (before < AWAKE.warn && awake >= AWAKE.warn && awake < AWAKE.tired)
      toast("You're growing weary. Find a bed before long.");
    if (before < AWAKE.tired && awake >= AWAKE.tired)
      toast("You're too tired to cast. Your spells won't come until you've slept: find an inn.");
    if (before < AWAKE.drain && awake >= AWAKE.drain)
      toast('Exhaustion is wearing you down: you lose strength every hour you stay awake.');
    const over = Math.min(min, Math.max(0, awake - AWAKE.drain));
    if (over > 0 && chars) {
      const key = wizKeys[wizIdx];
      drainAcc += (over / 60) * AWAKE.drainPerHour * maxHp(key);
      const n = Math.floor(drainAcc);
      if (n > 0) {
        drainAcc -= n;
        vit[key] = Math.max(1, hpOf(key) - n);
      }
    }
    renderTired();
  }
  function addTime(min) {
    fwd(min);
    passAwake(min);
    renderClock();
    renderHp();
  }
  // what a night's sleep would bring you to (gain: a share of max HP, SLEEP_HEAL)
  function sleepTo(key, gain) {
    if (key === wizKeys[wizIdx] && isPoisoned()) return hpOf(key); // a poisoned wound won't close
    return Math.min(maxHp(key), hpOf(key) + Math.ceil(maxHp(key) * gain));
  }
  // A companion's guards (Thessaly's Brask and Oddny) keep their wounds between fights, as everyone in the party
  // does: `guards` on her party entry, their HP by guard (null when both are unhurt). A guard at 0 is down and
  // stays out of fights till a night's sleep or a healer puts some HP back. Nothing else heals them, so she
  // has to keep them from getting hurt.
  const guardMax = a => {
    const c = chars[a.key] || {};
    return ((c.bodyguards && Object.assign({}, c.bodyguards, c.compGuards)) || {}).soak || 0;
  };
  function mendGuards(a, gain) {
    if (!a.guards) return;
    const mx = guardMax(a);
    a.guards = a.guards.map(h => (gain == null ? mx : Math.min(mx, h + Math.ceil(mx * gain))));
    if (a.guards.every(h => h >= mx)) a.guards = null;
  }
  function settleGuards(a, left) {
    if (!left || !guardMax(a)) return;
    const mx = guardMax(a);
    a.guards = left.every(h => h >= mx) ? null : left.slice();
  }
  // Armour (docs/armour-design.md): a fighter in your party whose armour broke in a fight fights without it till a
  // smith mends it (`armourBroken` on their party entry). Pennies, by what it is.
  const MEND_ARMOUR = { leather: 6, mail: 18, brigandine: 30, halfplate: 48, plate: 72 };
  const armourOfAlly = a => (!a.wizard && (fighters[bodyKey(a)] || {}).armour) || null;
  const suitOf = a => window.armourInfo && window.armourInfo(armourOfAlly(a));
  function settleArmour(a, broke) {
    if (!broke || a.armourBroken || !suitOf(a)) return;
    a.armourBroken = true;
    toast(a.name + '’s armour is broken. A smith could mend it.');
  }
  // the smith's choices: one for each broken suit in the party
  function mendChoices() {
    if (isKid()) return [];
    return allies
      .filter(a => a.armourBroken && suitOf(a))
      .map(a => {
        const cost = MEND_ARMOUR[armourOfAlly(a).kind];
        return {
          label: dlg('mendArmour.mend', {
            who: a.name,
            suit: suitOf(a).name.toLowerCase(),
            price: Money.say(cost)
          }),
          disabled: purse < cost,
          fn: () => {
            purse -= cost;
            a.armourBroken = false;
            renderSpill();
            save();
            toast(dlg('mendArmour.done', { who: a.name }));
          }
        };
      });
  }
  // A field dressing (linen and salve, a few pennies at a herbwife's or an apothecary's) mends DRESSING.heal HP
  // for anyone, you, a companion or a companion's guard, but never in a fight (the satchel won't open in one).
  // It only reaches wounds nobody has dressed yet (the user's rule): each person's mark is their HP just after
  // their last dressing, and a dressing mends only what they've lost below it; a rest (any sleep, a healer)
  // clears the marks, and so does being back at full HP. A flat 5 is a fifth of a guard and a tenth of a wizard.
  const DRESSING = { heal: 5, price: 4, n: 3 }; // HP; pennies each; sold in threes
  let dressed = {}; // your wizard: key → HP just after the last dressing (saved)
  const dressRoom = (hp, mx, mark) => Math.max(0, Math.min(DRESSING.heal, (mark == null ? mx : mark) - hp));
  const GRUMBLE_DRESS = dlg.list('GRUMBLE_DRESS.thessaly-watches-the-knot-tied');
  // who: -1 you, else an index into allies; gi: one of that ally's guards. Returns {hp, mx, mark} or null.
  function dressOf(w, gi) {
    if (w < 0) {
      const key = wizKeys[wizIdx];
      return { hp: hpOf(key), mx: maxHp(key), mark: dressed[key] };
    }
    const al = allies[w];
    if (!al) return null;
    if (gi != null) {
      const mx = guardMax(al),
        g = al.guards || [mx, mx];
      return { hp: g[gi], mx, mark: (al.guardDressed || [])[gi] };
    }
    const mx = allyMax(al);
    return { hp: al.hp == null ? mx : al.hp, mx, mark: al.dressedAt };
  }
  function dressPerson(w, gi) {
    const d = dressOf(w, gi);
    if (!d || !packCount('dressing')) return;
    const n = dressRoom(d.hp, d.mx, d.mark);
    if (!n) return;
    takeItem('dressing');
    const to = d.hp + n;
    if (w < 0) {
      const key = wizKeys[wizIdx];
      vit[key] = to;
      dressed[key] = to;
      toast('You bind your cuts in clean linen. +' + n + ' HP');
      return;
    }
    const al = allies[w];
    if (gi != null) {
      const g = al.guards ? al.guards.slice() : [d.mx, d.mx];
      g[gi] = to;
      al.guards = g.every(h => h >= d.mx) ? null : g;
      (al.guardDressed = al.guardDressed || [])[gi] = to;
      toast(GRUMBLE_DRESS[Math.floor(Math.random() * GRUMBLE_DRESS.length)]);
      return;
    }
    al.hp = to >= d.mx ? null : to;
    al.dressedAt = to;
    toast(al.name.split(' ')[0] + '’s wounds are dressed. +' + n + ' HP');
  }
  // the dressing button for a person (or guard) on their satchel page, or '' when there's nothing to dress
  function dressBtn(w, gi, who) {
    const d = dressOf(w, gi),
      k = packCount('dressing');
    if (!d || !k || d.hp >= d.mx) return '';
    const n = dressRoom(d.hp, d.mx, d.mark),
      g = gi != null ? ` data-g="${gi}"` : '';
    return n
      ? `<button class="ex-btn iv-dress" data-act="dress" data-w="${w}"${g} type="button">🩹 Dress ${who ? esc(who) + '’s wounds' : 'wounds'} (+${n} HP, ${k} left)</button>`
      : `<button class="ex-btn iv-dress" type="button" disabled title="A dressing only reaches fresh wounds: rest first">🩹 ${who ? esc(who) + ' is' : 'Already'} dressed: rest first</button>`;
  }
  // rest clears every dressing mark (sleep, a healer)
  function clearDressed() {
    dressed = {};
    allies.concat(waiting).forEach(a => {
      a.dressedAt = null;
      a.guardDressed = null;
      delete a.spent; // rested: Endurance and Grit are there to call on again
    });
  }
  // back at full HP: nothing left that a mark could hold back
  function fullDressed() {
    const key = wizKeys[wizIdx];
    if (hpOf(key) >= maxHp(key)) delete dressed[key];
    allies.forEach(a => {
      if (a.hp == null) a.dressedAt = null;
      if (!a.guards) a.guardDressed = null;
    });
  }
  // anyone in the party hurt (you, a companion, a guard): what the healers look at
  function partyHurt() {
    const key = wizKeys[wizIdx];
    return (
      hpOf(key) < maxHp(key) ||
      isPoisoned() ||
      allies.some(a => (a.hp != null && a.hp < allyMax(a)) || !!a.guards || !!a.poison)
    );
  }
  // sleep: mend gain (a share of max HP; your allies too); returns the time you wake
  function sleep(gain) {
    const key = wizKeys[wizIdx];
    if (gain == null) gain = SLEEP_HEAL.bed;
    if (!isPoisoned()) vit[key] = sleepTo(key, gain);
    else toast(dlg('poison.it-wont-close'));
    allies.forEach(a => {
      if (a.hp == null || a.poison) return;
      const mx = allyMax(a);
      a.hp = Math.min(mx, a.hp + Math.ceil(mx * gain));
      if (a.hp >= mx) a.hp = null;
    });
    allies.forEach(a => mendGuards(a, gain));
    clearDressed();
    newDay();
    let mins = AWAKE.sleep;
    const wake = (clock + mins) % 1440;
    if (wake < 7 * 60) mins += 7 * 60 - wake;
    mendTick(mins);
    elixirTick(mins);
    poisonTick(mins);
    fwd(mins);
    checkStudies();
    awake = 0;
    drainAcc = 0;
    renderHp();
    renderClock();
    renderTired();
    return clockLabel();
  }
  const sleepy = () => awake >= AWAKE.canSleep;
  function renderTired() {
    const t = el.tired;
    if (!t) return;
    const h = Math.floor(awake / 60),
      st =
        awake >= AWAKE.drain ? 'drain' : awake >= AWAKE.tired ? 'tired' : awake >= AWAKE.warn ? 'warn' : '';
    t.hidden = !st;
    t.className = 'ex-tired ' + st;
    t.textContent = st === 'drain' ? 'Exhausted' : st === 'tired' ? 'Too tired to cast' : 'Weary';
    t.title =
      'Awake ' +
      h +
      ' hours. ' +
      (st === 'drain'
        ? 'You lose HP every hour until you sleep.'
        : st === 'tired'
          ? 'No spells until you sleep; past 24 hours you start to lose HP.'
          : "At 16 hours you'll be too tired to cast.") +
      ' Sleep at an inn or a camp.';
  }
  function hpOf(key) {
    if (isKid()) return maxHp(key); // a little explorer keeps no wounds
    return vit[key] == null ? maxHp(key) : Math.min(vit[key], maxHp(key));
  }
  // remedies at work: yours in `mending` (by wizard key), an ally's on its party entry (`a.mend`); each is
  // {left: HP still to mend, per: HP a game minute, acc: the fraction carried over, name}
  let mending = {};
  // elixirs: `primed` the fight elixirs drunk and waiting for your next fight (their fx keys); elixirFx the map
  // ones still working, game minutes left ({fleet, shade, wake})
  let primed = [],
    elixirFx = {};
  let stock = {}; // licensed dealers' shelves (saved): dealer → {day, left: {item: n}}
  // A poisoned wound (docs/potions-design.md, "Poisons"): a venomous blade's bleed (js/duel/fighters/gear.js POISON) leaves it
  // after the fight. It stops a night's sleep mending you and drains POISONED.drain of max HP an hour, awake or
  // asleep, never below 1 HP, until an antidote, a Greater Remedy or a healer cures it. Yours in `poisoned`
  // (wizard key → {acc}), a companion's as `a.poison` on their party entry. A little explorer is never poisoned.
  const POISONED = { drain: 0.02 };
  let poisoned = {};
  const isPoisoned = a => (a ? !!a.poison : !!poisoned[wizKeys[wizIdx]]);
  function poisonTick(min) {
    if (!(min > 0) || !chars) return;
    const drain = (p, mx) => {
      p.acc = (p.acc || 0) + (min / 60) * POISONED.drain * mx;
      const n = Math.floor(p.acc);
      p.acc -= n;
      return n;
    };
    Object.keys(poisoned).forEach(key => {
      if (!maxHp(key)) return;
      const n = drain(poisoned[key], maxHp(key));
      if (n > 0) vit[key] = Math.max(1, hpOf(key) - n);
    });
    allies.concat(waiting).forEach(a => {
      if (!a.poison) return;
      const mx = allyMax(a),
        n = drain(a.poison, mx);
      if (n > 0) a.hp = Math.max(1, (a.hp == null ? mx : a.hp) - n);
    });
  }
  // cure: you (null) or a companion; all: everyone (a healer)
  function curePoison(a) {
    if (a) delete a.poison;
    else delete poisoned[wizKeys[wizIdx]];
  }
  function cureAllPoison() {
    poisoned = {};
    allies.concat(waiting).forEach(a => delete a.poison);
  }
  const fxOn = k => elixirFx[k] > 0;
  function elixirTick(min) {
    Object.keys(elixirFx).forEach(k => {
      if (!(elixirFx[k] > 0)) return delete elixirFx[k];
      elixirFx[k] -= min;
      if (elixirFx[k] > 0) return;
      delete elixirFx[k];
      if (k === 'wake') {
        awake += ELIXIRS.wakefulness.crash;
        toast(dlg('elixirTick.the-wakefulness-wears-off'));
      } else if (k === 'fleet') toast(dlg('elixirTick.the-fleetfoot-wears-off'));
      else if (k === 'shade') toast(dlg('elixirTick.the-shade-elixir-wears-off'));
    });
  }
  function startMend(m, id, mx) {
    const it = ITEMS[id],
      tot = mx * it.mend;
    return { left: tot, per: tot / (it.hours * 60), acc: 0, name: it.name };
  }
  // n whole HP to add from a remedy over min game minutes (and how much of it is still to come)
  function mendStep(m, min) {
    const amt = Math.min(m.left, m.per * min);
    m.left -= amt;
    m.acc += amt;
    const n = Math.floor(m.acc);
    m.acc -= n;
    return n;
  }
  const mendDone = m => !m || m.left <= 0.01;
  // time passes (walking, a fight, sleep, travel): the remedies work
  function mendTick(min) {
    if (!(min > 0) || !chars) return;
    Object.keys(mending).forEach(key => {
      const m = mending[key];
      if (!m) return;
      const n = mendStep(m, min);
      if (n > 0 && maxHp(key)) vit[key] = Math.min(maxHp(key), hpOf(key) + n);
      if (mendDone(m)) {
        delete mending[key];
        if (key === wizKeys[wizIdx]) toast('The ' + m.name.toLowerCase() + ' has done its work.');
      }
    });
    // Stamina: their wounds mend by themselves
    allies.concat(waiting).forEach(a => {
      if (a.hp == null || a.wounded || !basicsAtNow(a).includes('stamina')) return;
      const mx = allyMax(a);
      a.stam = (a.stam || 0) + (mx * basicInfo('stamina').perHour * min) / 60;
      const n = Math.floor(a.stam);
      a.stam -= n;
      a.hp = Math.min(mx, a.hp + n);
      if (a.hp >= mx) a.hp = null;
    });
    allies.concat(waiting).forEach(a => {
      if (!a.mend) return;
      const n = mendStep(a.mend, min);
      if (n > 0 && a.hp != null) {
        a.hp = Math.min(allyMax(a), a.hp + n);
        if (a.hp >= allyMax(a)) a.hp = null;
      }
      if (mendDone(a.mend)) delete a.mend;
    });
  }
  // the satchel's chips for elixirs at work or waiting for a fight
  function elixirChips() {
    let h = '';
    primed.forEach(k => {
      const id = Object.keys(ITEMS).find(i => ITEMS[i].elixir && ITEMS[i].fx === k);
      if (id)
        h += `<span class="iv-chip elx" title="On you when your next fight starts">⚗ ${ITEMS[id].name}: next fight</span>`;
    });
    const NAMES = { wake: 'Wakefulness', fleet: 'Fleetfoot', shade: 'Shade Elixir' };
    Object.keys(elixirFx).forEach(k => {
      if (fxOn(k))
        h += `<span class="iv-chip elx">⚗ ${NAMES[k]}: ${elixirFx[k] >= 60 ? Math.round(elixirFx[k] / 60) + ' h' : Math.ceil(elixirFx[k]) + ' min'}</span>`;
    });
    return h;
  }
  // what a remedy still has to mend, as whole HP (the HP bar's green ghost)
  const mendLeft = m => (m && !mendDone(m) ? Math.ceil(m.left) : 0);
  const mendHours = m => (m && m.per ? Math.max(1, Math.round(m.left / m.per / 60)) : 0);
  let el = {},
    ctx = null,
    dark = null,
    dctx = null;
  const wiz = { x: 0, y: 0, face: 1, walk: 0, moving: false };
  const keys = new Set();
  let target = null,
    stuckT = 0,
    near = null,
    nearLook = null,
    nearExit = null,
    exitArmed = false,
    dpr = 1,
    zoom = 1,
    baseZoom = 1,
    cam = { x: 0, y: 0 },
    vw = 0,
    vh = 0;
  let PAL = '',
    fighters = {};
  // ── what you carry (saved): money (in pennies, js/money.js), the backpack and belts, allies who follow you, rescues to report, rooms you changed, books read
  // pack: the party's one backpack (PACK_SLOTS slots of {id, n}, stacking, no weights: the user doesn't want
  // encumbrance); belt: your belt (BELT_SLOTS item ids or null), what you can drink in a fight. Each ally has
  // their own `belt` on their entry in `allies`. Items are ITEMS (docs/potions-design.md, "Carrying").
  let purse = 0,
    pack = [],
    belt = [],
    allies = [],
    waiting = [], // companions sent home: they wait there till you call them back (docs/companions-design.md)
    rescues = [],
    rooms = {},
    booksRead = [],
    roomSpec = null,
    doors = [],
    npcs = [],
    nearDoor = null,
    quests = {};
  const POTION_HEAL = 0.3,
    POTION_PRICE = { shop: Money.s(8), safehouse: Money.s(10), wayInn: Money.s(10) }, // in pennies
    MAX_ALLIES = 5; // you and five: a party of six, as in Baldur's Gate (the user's)
  // Companions (docs/companions-design.md, steps 1 and 3): named story characters who never die. Struck down in a
  // fight, they're `wounded`: once whatever the fight led to has played out they leave you for home and recover
  // there for days or weeks, by how bad it is (INJURIES; a `study` with `heal`, so it's kept and shown like a lesson). One who isn't in your party waits at one of their homes (`at`), standing there in person: talk to them
  // to bring them along or swap them for someone in your party. Everyone else who joins you (gleaners, the lent
  // badger) is a hireling and can die, as before.
  const HOMES = {
    wrenford: { name: 'the Wren’s Nest in Wrenford', room: 'wrenInn', map: 'wrenford' }, // the inn's taproom
    elfhome: { name: 'Elfhome', map: 'elfhome', spot: ['centre', -4, 1] }, // under the Heart Tree
    anvilmoot: { name: 'Anvilmoot', map: 'anvilmoot', spot: ['gate', 3, 3] }, // Gate Square (Stonedeep has no map yet)
    camp: { name: 'the Dominion camp on the Tusk March', map: 'tusk_mire', spot: ['camp', 2, 0] }, // the Front Lines (step 5)
    gilden: { name: 'Vellacourt House in Gilden', map: 'gilden', tile: [28, 13] }, // Thessaly's chained gate on the Hill
    pit: { name: 'the Red Wallow', map: 'xangar_pit', spot: ['sand', 2, -2] }, // the Xangar pit (the Red Tusk)
    chepstead: { name: 'the Wheatsheaf at Chepstead', room: 'wayInn', map: 'inn_chepstead' }, // Kazt
    quay: { name: 'the Long Quay in Gilden', map: 'gilden', spot: ['quay', -4, 0] } // Ponn's bollard
  };
  // their own home first: where they go when sent home from anywhere else
  const COMPANIONS = {
    sylvara: { homes: ['elfhome', 'wrenford'] },
    durin: { homes: ['anvilmoot', 'wrenford'] },
    partner: { homes: ['wrenford'] },
    thessaly: { homes: ['gilden', 'wrenford'] }, // joins at her gate once a great house trusts you (js/explore_gilden.js)
    // the Xangar pit's champion (js/explore_pit.js): beat his warband on the respect ladder, then ask him; a fighter
    // (`base` xg_champion) who grows by wins like the Mainland's companions
    red_tusk: { homes: ['pit'] },
    // Albra's named fighters (js/explore_fighters.js, docs/companion-fighters-design.md)
    kazt: { homes: ['chepstead', 'wrenford'] },
    ponn: { homes: ['quay', 'wrenford'] },
    iestyn: { homes: ['elfhome', 'wrenford'] },
    my_badger: { homes: ['anvilmoot'] }
  };
  const Fighters = window.ExploreFighters || null;
  // the Front Lines' companions (step 5, js/front_lines.js): Mainland folk who stay on the Mainland, so the camp
  // is their only home
  if (window.FrontLines && FrontLines.COMPANIONS)
    FrontLines.COMPANIONS.forEach(k => (COMPANIONS[k] = { homes: ['camp'] }));
  const COMPANION_UP = 0.25; // struck down: the HP they limp home with
  // recovering at home after being struck down, in game days only (no wait by your own clock, unlike a lesson):
  // how bad it is is rolled as they leave (`w` its odds, `days` from and to). `after` is the seconds of quiet map
  // before they go, so a story scene that follows the fight still has them in it
  const INJURIES = {
    light: { name: dlg('injury.light'), w: 45, days: [4, 8] },
    bad: { name: dlg('injury.bad'), w: 35, days: [10, 18] },
    grave: { name: dlg('injury.grave'), w: 20, days: [21, 30] }
  };
  const RECOVER = {
    after: 2,
    // healing given to someone recovering: days sooner a bottle. All of it together can halve the time, no more
    potions: {
      potionLesser: 1,
      potion: 2,
      potionGreater: 4,
      remedyLesser: 3,
      remedy: 5,
      remedyGreater: 8
    },
    least: 0.5
  };
  function rollInjury() {
    let x = Math.random() * Object.values(INJURIES).reduce((t, i) => t + i.w, 0);
    const k = Object.keys(INJURIES).find(k => (x -= INJURIES[k].w) < 0) || 'light',
      [a, b] = INJURIES[k].days,
      days = a + Math.floor(Math.random() * (b - a + 1));
    return { heal: true, hurt: k, from: gameMin(), real: Date.now(), realMs: 0, days, full: days };
  }
  const isCompanion = a => !!(a && COMPANIONS[a.key]);
  // ── What a companion knows (docs/companion-growth-design.md, step 1) ──
  // Albra's companions start with two elements (all three categories, inner and middle rings) and one ability,
  // and learn the rest. `magic` on their party entry (saved) is what they know; the first time it's needed it's
  // their starting kit, so a companion who joined before this is trimmed to it too (the user's call). Wil / Nell
  // start from what they knew at the Year's finale: their own element and one elective. Mainland companions
  // aren't trimmed yet.
  const COMP_KITS = {
    sylvara: { elems: ['earth', 'air'], sigs: ['heal'] },
    durin: { elems: ['earth', 'fire'], sigs: ['bedrock'] },
    // Thessaly is no great mage (the user's: her guards make up for it): she starts with Siren's Veil alone and
    // never learns the outer ring (`maxRings`); her path (PATHS) is Timberhide, Siren's Song (id `control`),
    // Enthral, Cleanse, the Dark element, Spellbind
    thessaly: { elems: ['arcane', 'water'], sigs: ['veil'], maxRings: 2 },
    partner: { fromYear: true, sigs: ['spellfist'] } // Spellfist (compSpells, js/explore_year.js); Stand By Me to learn
  };
  const ALL_CATS = ['damage', 'protect', 'dispel'];
  function compMagic(al) {
    const kit = COMP_KITS[al.key];
    if (!kit) return null;
    if (!al.magic) {
      let elems = kit.elems,
        rings = 2;
      if (kit.fromYear) {
        const k = Year && Year.allyKnown(al, folkApi);
        elems = k ? k.elems.slice(0, 2) : [];
        rings = k ? Math.min(2, k.rings || 1) : 1;
      }
      al.magic = {
        elems: elems.slice(),
        rings,
        sigs: kit.sigs.slice(),
        skin: false,
        cleanse: false,
        lessons: 0
      };
    }
    // Siren's Veil was called Glamour (id 'glamour') in older saves
    const gi = al.magic.sigs ? al.magic.sigs.indexOf('glamour') : -1;
    if (gi >= 0) al.magic.sigs[gi] = 'veil';
    // before any lesson she knows only her kit (Thessaly joined with Control and the Veil before her path)
    if (!al.magic.lessons && !kit.fromYear) al.magic.sigs = al.magic.sigs.filter(id => kit.sigs.includes(id));
    if (kit.maxRings) al.magic.rings = Math.min(al.magic.rings, kit.maxRings);
    // a kit's own abilities, for saves from before one existed (Wil / Nell's Spellfist)
    kit.sigs.forEach(id => {
      if (!al.magic.sigs.includes(id)) al.magic.sigs.push(id);
    });
    return al.magic;
  }
  // the `known` a companion's seat fights with (js/duel gates the wheel and the AI by it); Seal Ward comes
  // free with any Protection element, as it's part of how wards work
  function allyKnownFor(al) {
    if (!al.wizard) return undefined;
    const m = compMagic(al);
    if (!m) return Year ? Year.allyKnown(al, folkApi) : undefined;
    return {
      glyphs: Array.from({ length: 12 }, (_, i) => i),
      elems: m.elems.slice(),
      cats: ALL_CATS.slice(),
      rings: m.rings,
      skin: !!m.skin,
      cleanse: !!m.cleanse,
      sigs: m.sigs.slice()
    };
  }
  const homesOf = a => (COMPANIONS[a.key] || { homes: ['wrenford'] }).homes;
  // the homes where you're standing (Gilden has two: Vellacourt House and the quay)
  function homesHere() {
    if (!MAP) return [];
    return Object.keys(HOMES).filter(h => {
      const H = HOMES[h];
      return H.room
        ? MAP.interior && MAP.type === H.room && (MAP.id || '').startsWith('room:' + H.map + '#')
        : MAP.id === H.map;
    });
  }
  // where a companion leaving your party goes: here if this is one of their homes, else their own home
  function homeFor(a) {
    return homesHere().find(h => homesOf(a).includes(h)) || homesOf(a)[0];
  }
  const waitAt = a => a.at || homesOf(a)[0]; // saves from before step 3 have no `at`
  const homeName = a => HOMES[waitAt(a)].name;
  // who can fight: one struck down who hasn't left for home yet sits it out, and so does Ponn while her wage is
  // owing
  const fitAllies = () => allies.filter(a => !a.wounded && !(Fighters && Fighters.unpaid(a)));
  // a story's escort (the Schools' field trip, js/explore_year.js): people who walk with you and fight beside you
  // for a while without joining your party. Not saved: the story sets it again from its own state on each map
  // (api.setEscort). Each entry is {key, name, wizard, known, talk()}; they come at full strength to every fight.
  let escort = [];
  const atHome = a => homesHere().includes(waitAt(a));
  // an ally who went down in a fight: a companion is struck down and will leave to recover (updateFallen), a
  // hireling is gone for good (their belt stays with you, in the backpack)
  function allyFalls(al) {
    if (isCompanion(al)) {
      al.wounded = true;
      al.hp = Math.max(1, Math.ceil(allyMax(al) * COMPANION_UP));
    } else {
      allies = allies.filter(x => x !== al);
      unbelt(al);
      toast(al.name + ' fell. You leave them where they lie.');
    }
  }
  // the struck down go home to recover, once nothing is in front of the map
  let fallenT = 0;
  function updateFallen(dt) {
    if (!allies.some(a => a.wounded)) {
      fallenT = 0;
      return;
    }
    if (away || !folkApi.calm() || (fallenT += dt) < RECOVER.after) return;
    fallenT = 0;
    // one at a time: each may want something from the backpack before they go
    const al = allies.find(a => a.wounded);
    sendHome(al);
    renderSpill();
    save();
    if (potionsFor(al).length) {
      sayFace = allyFace(al);
      treat(al, dlg('treat.before-they-go', { companion: al.name }));
    }
  }
  // the healing you carry that would still bring someone recovering back sooner: item ids
  function potionsFor(al) {
    const S = al.study;
    if (!S || !S.heal || S.days <= Math.ceil((S.full || S.days) * RECOVER.least) || studyDone(al)) return [];
    return Object.keys(RECOVER.potions).filter(id => packCount(id) + beltCount(belt, id) > 0);
  }
  // give someone recovering a bottle, as many as help; `then` is what follows (nothing, or back to their bedside)
  function treat(al, text, then) {
    const ch = potionsFor(al).map(id => ({
      label: dlg('treat.give', {
        potion: ITEMS[id].name,
        days: inDays(RECOVER.potions[id]),
        left: packCount(id) + beltCount(belt, id)
      }),
      fn: () => {
        const S = al.study;
        if (!potionsFor(al).includes(id) || !takeItem(id)) return;
        S.days = Math.max(Math.ceil(S.full * RECOVER.least), S.days - RECOVER.potions[id]);
        renderSpill();
        save();
        const more = potionsFor(al).length;
        if (studyDone(al) && then) return then();
        treat(
          al,
          more ? dlg('treat.drunk', { companion: al.name }) : dlg('treat.enough', { companion: al.name }),
          then
        );
      }
    }));
    ch.push({ label: dlg('treat.done'), fn: then });
    showDialog(al.name, text + '\n\n(' + studyNote(al) + '.)', ch);
  }
  // send a companion to wait at a home (what's on their belt stays with the party, in the backpack)
  function sendHome(al, quiet) {
    allies = allies.filter(x => x !== al);
    unbelt(al);
    al.at = homeFor(al);
    waiting = waiting.filter(x => x.key !== al.key);
    waiting.push(al);
    if (al.wounded) {
      al.study = rollInjury();
      const injury = INJURIES[al.study.hurt].name,
        days = inDays(al.study.days);
      toast(
        homesHere().includes(al.at)
          ? dlg('sendHome.stays-here-to-recover', { companion: al.name, injury, days })
          : dlg('sendHome.goes-home-to-recover', {
              companion: al.name,
              homes: HOMES[al.at].name,
              injury,
              days
            })
      );
    } else if (!quiet)
      toast(
        homesHere().includes(al.at)
          ? dlg('sendHome.stays-here-and-waits-for', { companion: al.name })
          : dlg('sendHome.heads-off-to-wait-for', { companion: al.name, homes: HOMES[al.at].name })
      );
    placeWaiting();
  }
  // a waiting companion falls in beside you again
  function bringAlong(al) {
    waiting = waiting.filter(x => x !== al);
    delete al.at;
    allies.push(al);
    toast(dlg('bringAlong.picks-up-their-pack-and', { companion: al.name }));
    placeWaiting();
  }
  // the companions waiting where you stand, in person (npcs with `comp`)
  function placeWaiting() {
    if (!MAP || !npcs) return;
    const here = waiting.filter(atHome);
    npcs = npcs.filter(n => !n.comp || here.some(a => a.key === n.comp));
    const taken = new Set();
    npcs.filter(present).forEach(n => taken.add(Math.floor(n.x / T) + ',' + Math.floor(n.y / T)));
    here.forEach((a, i) => {
      if (npcs.some(n => n.comp === a.key)) return;
      let tx, ty;
      const H = HOMES[waitAt(a)],
        sp = H.spot && MAP.spawns && MAP.spawns[H.spot[0]];
      if (H.tile) {
        tx = H.tile[0] + i; // a fixed tile (Thessaly's gate)
        ty = H.tile[1];
      } else if (sp) {
        tx = Math.floor(sp[0] / T) + H.spot[1] + i;
        ty = Math.floor(sp[1] / T) + H.spot[2];
      } else {
        tx = Math.floor(COLS / 2) + i * 2 - 1; // a room: about the middle of the floor
        ty = Math.floor(ROWS / 2);
      }
      const f = freeTile(tx, ty, taken);
      npcs.push({ role: 'comp_' + a.key, comp: a.key, x: (f.tx + 0.5) * T, y: (f.ty + 0.7) * T });
    });
  }
  const waitingOf = n => waiting.find(a => a.key === n.comp);
  // ── hired help: sellswords at the inns (js/explore_hire.js) ──
  const Hire = window.ExploreHire || null;
  const hireApi = {
    map: () => MAP,
    gameMin: () => gameMin(),
    purse: () => purse,
    addMoney: n => folkApi.addMoney(n),
    state: () => folkApi.quest('hire'),
    allies: () => allies,
    ready: () => !isKid() && !(wizKeys[wizIdx] === 'hero' && magic && !magic.grad),
    topLevel: () => Math.max(0, ...allies.concat(waiting).map(a => (isCompanion(a) && a.level) || 0)),
    levelName: lv => levelName(lv),
    full: () => allies.length >= MAX_ALLIES,
    join: a => {
      allies.push(a);
      renderSpill();
      save();
    },
    drop: al => {
      allies = allies.filter(x => x !== al);
      unbelt(al);
      renderSpill();
      save();
    },
    say: (title, text, ch, k) => {
      sayFace = 'portraits/small/' + k + '.jpg';
      target = null;
      showDialog(title, text, ch);
    },
    toast: s => toast(s)
  };
  // the ones drinking here, on a free patch of the taproom's floor
  function placeHires() {
    if (!Hire) return;
    const taken = new Set();
    npcs.filter(present).forEach(n => taken.add(Math.floor(n.x / T) + ',' + Math.floor(n.y / T)));
    Hire.forHire(hireApi).forEach((h, i) => {
      const f = freeTile(Math.floor(COLS / 2) + [-3, 3, 0][i % 3], Math.floor(ROWS / 2) + 1, taken),
        c = fighters[h.key];
      npcs.push({
        role: 'hire',
        hire: h,
        src: c.sprite,
        scale: c.spriteHeight || 1,
        flip: i % 2 === 1,
        x: (f.tx + 0.5) * T,
        y: (f.ty + 0.7) * T
      });
    });
  }
  let hireT = 0;
  function updateHires(dt) {
    if (!Hire || !allies.some(a => a.hire) || away || !folkApi.calm()) return void (hireT = 0);
    if ((hireT += dt) < RECOVER.after) return;
    hireT = 0;
    Hire.tick(hireApi);
  }
  // talking to a companion who's waiting for you: bring them along, swap them for someone, or leave them be
  function talkWaiting(n) {
    const al = waitingOf(n);
    if (!al) return;
    if (al.sulk && Talk) {
      if (regardOf(al.key) < Talk.BACK_AT) {
        showDialog(
          al.name + ' · ' + regardWord(al.key),
          fillTalk(Talk.pick(Talk.SULK[al.key] || Talk.SULK.any), al.name),
          giftChoices(al).concat([{ label: dlg('talkWaiting.leave-them-be') }])
        );
        return;
      }
      delete al.sulk;
      showDialog(al.name, fillTalk(Talk.BACK[al.key] || Talk.BACK.any, al.name), [
        { label: dlg('talkWaiting.go-on'), fn: () => talkWaiting(n) }
      ]);
      return;
    }
    // recovering: still hurt, they stay in bed; mended, they're ready to come along
    if (al.study && al.study.heal) {
      if (!studyDone(al)) {
        const said = Party ? Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: true }) : '';
        const ch = [{ label: dlg('talkWaiting.let-them-rest') }];
        if (potionsFor(al).length)
          ch.unshift({
            label: dlg('talkWaiting.give-them-something'),
            fn: () => treat(al, dlg('treat.at-their-bedside', { companion: al.name }), () => talkWaiting(n))
          });
        showDialog(al.name, dlg('talkWaiting.still-recovering', { said, studyNote: studyNote(al) }), ch);
        return;
      }
      finishStudy(al);
    }
    // studying: not done yet, they stay at it; done, they've learnt it and can come along
    if (al.study) {
      if (!studyDone(al)) {
        showDialog(
          al.name,
          dlg('talkWaiting.looks-up-from-the-work', {
            companion: al.name,
            yourName: yourName(),
            studyNote: studyNote(al)
          }),
          [{ label: dlg('talkWaiting.leave-them-to-it') }]
        );
        return;
      }
      const what = studyWhat(al),
        taught = !!al.study.teach,
        drill = al.study.drill;
      finishStudy(al);
      showDialog(
        al.name,
        drill
          ? dlg('talkWaiting.has-drilled-now', {
              companion: al.name,
              what,
              mastery: MASTERY[masteryLv(al, drill)]
            })
          : al.name +
              (taught
                ? ' ' + dlg('talkWaiting.has-finished-teaching') + ' '
                : ' ' + dlg('talkWaiting.has-learnt') + ' ') +
              what +
              '.',
        [{ label: dlg('talkWaiting.go-on'), fn: () => talkWaiting(n) }]
      );
      return;
    }
    const line = Party
      ? Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: true, waiting: true })
      : '';
    const ch = [];
    if (allies.length < MAX_ALLIES)
      ch.push({
        label: dlg('talkWaiting.come-with-me'),
        fn: () => {
          bringAlong(al);
          renderSpill();
          save();
        }
      });
    allies.filter(isCompanion).forEach(b =>
      ch.push({
        label: dlg('talkWaiting.swap-for', { companion: al.name, b: b.name }),
        fn: () => {
          sendHome(b, true);
          bringAlong(al);
          toast(
            homesHere().includes(b.at)
              ? dlg('talkWaiting.stays-here-to-wait-for', { b: b.name })
              : dlg('talkWaiting.heads-off-to-wait-for', { b: b.name, homes: HOMES[b.at].name })
          );
          renderSpill();
          save();
        }
      })
    );
    if (allies.length >= MAX_ALLIES && !allies.some(isCompanion))
      ch.push({ label: dlg('talkWaiting.your-party-is-full-let'), disabled: true });
    if (homesOf(al).includes(waitAt(al))) drillChoices(al, waitAt(al)).forEach(c => ch.push(c)); // drill at home
    ch.push({ label: dlg('talkWaiting.wait-here-for-now') });
    showDialog(al.name, line, ch);
  }
  // a night's sleep, a new day: a gift will be welcome again
  function newDay() {
    gifted = {};
  }
  // join the party, or, a companion when the party's full, wait at their home
  function joinParty(a) {
    if (allies.some(x => x.key === a.key)) return;
    waiting = waiting.filter(x => x.key !== a.key);
    const al = Object.assign({ level: 0, hp: null }, a);
    const wait = isCompanion(al) && al.wait; // joins you, but not today
    delete al.wait;
    if (isCompanion(al) && (wait || allies.length >= MAX_ALLIES)) {
      al.at = homeFor(al);
      waiting.push(al);
      toast(dlg('joinParty.will-wait-for-you-at', { companion: al.name, homes: HOMES[al.at].name }));
      placeWaiting();
    } else allies.push(al);
  }
  // ── your party on the map (step 2): your allies walk behind you on your trail, stop when you stop, come
  // indoors with you (one just struck down limps further back), and a tap on one talks to them (js/explore_party.js).
  // Hidden in scenes (a field battle draws them itself, a lecture seats you), on battle maps and while you sit.
  const Party = window.ExploreParty || null;
  // how Thessaly's guards' back wages were settled at her quest's end (js/explore_thessaly.js): 'you', 'her',
  // 'ride' or nothing yet; their grumbles follow it
  const guardWages = () => {
    const g = folkApi.quest('gilden');
    return (g && g.thess && g.thess.wages) || null;
  };
  let deeds = []; // the big things you've done, newest last (saved), for your companions to speak of
  // Lead or Trust (field battles): which companions you lead yourself, remembered between fights (saved)
  let leading = {};
  // companions grow by fights won together: wins → level (SURVIVAL_LEVELS: Veteran, Elite, Champion), which
  // adds HP as it does a fighter's (exploreWizardCfg's `grow`). Albra's companions (COMP_KITS) grow by lessons
  // instead (docs/companion-growth-design.md, step 2): fights, deeds and quests give XP, XP buys lessons, and
  // lessons give the level. The Mainland's companions still count wins.
  const COMPANION_WINS = [0, 3, 8, 15];
  const levelName = lv =>
    typeof SURVIVAL_LEVELS !== 'undefined' && SURVIVAL_LEVELS[lv] ? SURVIVAL_LEVELS[lv].name : '';
  // XP (placeholders, to tune once the game's more fleshed out: the user's call): a won fight 10, +5 for each
  // level its strongest foe stands above the companion, nothing when every foe is 2+ levels beneath them; a deed
  // 50; a quest 40–150 by its size (api.compXp)
  const COMP_XP = { fight: 10, perLevel: 5, far: 2, deed: 50 };
  // each lesson dearer than the last: 100, 150, 200, …
  const lessonCost = n => 100 + 50 * n;
  // Veteran after 2 lessons, Elite after 4, Champion after 6 (the end of a companion's path)
  const LESSON_LEVELS = [0, 2, 4, 6];
  const growsByLessons = al => !!COMP_KITS[al.key];
  const lessonsOf = al => (compMagic(al) || {}).lessons || 0;
  // Thessaly's Spellbind comes at half the XP once House Vellacourt stands again (js/explore_gilden.js)
  const halfLesson = al => {
    if (al.key !== 'thessaly' || !(window.ExploreGilden && ExploreGilden.houseStands)) return false;
    const nx = nextStep(al);
    return !!nx && nx.opts.some(o => o.id === 'spellbind') && ExploreGilden.houseStands(folkApi);
  };
  const nextLesson = al => Math.round(lessonCost(lessonsOf(al)) * (halfLesson(al) ? 0.5 : 1));
  const readyToLearn = al => growsByLessons(al) && (al.xp || 0) >= nextLesson(al);
  // a fighter's physical techniques (BASICS in js/duel/fighters/techniques.js): rolled the first time they're asked for, theirs for good
  // a named companion's are set, not rolled (the user's rule: GIFTS)
  const GIFTS = {
    kazt: ['steady', 'riposte'], // nobody shifts him; and he Guards for a living
    ponn: ['bloodup', 'grit'], // she takes your blows, and gets worse to be near the more she takes
    iestyn: ['keen', 'soul'],
    red_tusk: ['first', 'headstrong'],
    fl_warden: ['resolute', 'endurance'],
    fl_corra: ['stomach', 'resolute']
  };
  const basicsOf = al => {
    if (al.wizard || typeof basicsFor !== 'function') return [];
    if (GIFTS[al.key]) return GIFTS[al.key];
    return al.basics || (al.basics = basicsFor(bodyKey(al), true));
  };
  const basicsAtNow = al => (al.wizard ? [] : basicsAt(basicsOf(al), al.level || 0));
  function levelUp(al, lv) {
    const was = al.level || 0,
      mxWas = allyMax(al);
    if (lv <= was) return;
    al.level = lv;
    if (al.hp != null) al.hp += allyMax(al) - mxWas;
    toast(`${al.name} is now ${/^[AEIOU]/.test(levelName(lv)) ? 'an' : 'a'} ${levelName(lv)}.`);
    // what a fighter has learnt with it (PERKS and TECHS in js/duel/fighters/techniques.js)
    if (!al.wizard && typeof fighterGrowth === 'function')
      fighterGrowth(bodyKey(al), basicsOf(al), lv, al.tech)
        .filter(([at]) => at > was && at <= lv)
        .forEach(([, name, text]) => toast(`${al.name}, ${name}: ${text}`));
  }
  // a companion's level from the lessons learnt (step 3 calls it when a lesson ends)
  function lessonLevel(al) {
    let lv = 0;
    LESSON_LEVELS.forEach((n, i) => lessonsOf(al) >= n && (lv = i));
    levelUp(al, lv);
  }
  // XP to one companion; says so, once, when they're ready to learn something new
  function giveXp(al, n) {
    if (!growsByLessons(al) || !(n > 0)) return;
    const was = readyToLearn(al);
    al.xp = (al.xp || 0) + Math.round(n);
    if (!was && readyToLearn(al)) {
      // a path with one lesson next names it (Thessaly's is set: Timberhide, then Siren's Song, …)
      const nx = nextStep(al);
      toast(
        `${al.name} is ready to learn ${nx && nx.opts.length === 1 ? lessonName(al, nx.opts[0]) : 'something new'}.`
      );
    }
  }
  // XP to everyone in your party who can learn (deeds and quests: those who were there)
  const partyXp = n => allies.forEach(al => giveXp(al, n));
  function growAllies(fought, foeLv, uses) {
    fought.forEach(al => {
      if (!isCompanion(al)) return;
      al.wins = (al.wins || 0) + 1;
      if (growsByLessons(al)) {
        const lv = al.level || 0,
          top = foeLv == null ? lv : foeLv;
        // casts count toward mastery only against foes at their level or above
        if (uses && top >= lv) addUses(al, uses[al.key]);
        if (top > lv - COMP_XP.far) giveXp(al, COMP_XP.fight + COMP_XP.perLevel * Math.max(0, top - lv));
        return;
      }
      let lv = 0;
      COMPANION_WINS.forEach((w, i) => al.wins >= w && (lv = i));
      levelUp(al, lv);
    });
  }
  function noteDeed(id) {
    deeds = deeds.filter(d => d !== id);
    deeds.push(id);
    if (deeds.length > 12) deeds.shift();
    approve(id);
    partyXp(COMP_XP.deed);
  }
  // ── Lessons (docs/companion-growth-design.md, step 3): a companion who's ready leaves to learn, a week of game
  // time *and* a day of real time (the user's: both, so seven nights' sleep in a row can't skip it), and waits
  // where they studied till you come for them; no calling them back early. Self-taught: free, at their own home,
  // only the next lesson on their path. From a teacher (the lecturers in their college rooms for elements, the
  // Master of the Schools for the outer rings, Fizzwick for Cleanse, at Wrenford; Essyllt at Elfhome for Cleanse
  // and Water; Anvilmoot's runesmith for the hide and Earth): any lesson they're allowed, paid for, taken there. Every lesson costs its XP and counts toward their level.
  const STUDY_DAYS = 7;
  const STUDY_REAL_MS = 24 * 60 * 60 * 1000;
  // what a teacher charges (placeholders): a lesson on their path, and one off it (the high price)
  const TEACH_FEE = { path: () => Money.s(15), off: () => Money.c(1) };
  const ELEMS8 = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
  // each companion's path of six lessons, in order; a step that lists more than one is the player's choice
  // ('elem:*' any element they may learn). Wil / Nell's Stand By Me and Clemency's Tide aren't built yet, so
  // they're passed over until they are (a step whose spells don't exist is skipped).
  const PATHS = {
    sylvara: [['entangle'], ['skin'], ['vinewhip'], ['rings'], ['elem:water'], ['elem:*', 'cleanse']],
    durin: [
      ['skin'],
      ['rockfall'],
      ['stonesoul'],
      ['rings'],
      ['elem:water', 'elem:ice'],
      ['cleanse', 'elem:arcane']
    ],
    // Thessaly's: her hide first (Timberhide, to shield her guards), then Siren's Song, Enthral, Cleanse, Dark,
    // Spellbind; never the outer rings (COMP_KITS.thessaly.maxRings). Her quest waits on the Song and Enthral
    thessaly: [['skin'], ['control'], ['enthral'], ['cleanse'], ['elem:dark'], ['spellbind']],
    partner: [['standbyme'], ['skin'], ['rings'], ['elem:*'], ['cleanse'], ['clemency']]
  };
  const sigDefs = al => {
    const c = chars[al.key] || {};
    return (c.spells || []).concat(c.compSpells || []);
  };
  const bannedFor = al => (chars[al.key] || {}).forbidden || [];
  // one lesson as {kind, id}: a signature, the hide, Cleanse, the outer rings or an element
  function lessonOpt(s) {
    if (s === 'skin' || s === 'cleanse' || s === 'rings') return { kind: s };
    if (s.startsWith('elem:')) return { kind: 'elem', id: s.slice(5) };
    return { kind: 'sig', id: s };
  }
  function lessonKnown(al, o) {
    const m = compMagic(al);
    if (o.kind === 'sig') return m.sigs.includes(o.id);
    if (o.kind === 'skin') return !!m.skin;
    if (o.kind === 'cleanse') return !!m.cleanse;
    if (o.kind === 'rings') return m.rings >= 3;
    return m.elems.includes(o.id);
  }
  // can it be learnt now: built, not barred, not known already
  // abilities only a quest teaches, never a lesson: Wil / Nell's Clemency's Tide (The Slow Way)
  const QUEST_SIGS = ['clemency', 'rootsong']; // Sylvara's Rootsong: Galewood and Briar (js/explore_sylvara.js)
  function lessonOk(al, o) {
    if (o.kind === 'sig' && QUEST_SIGS.includes(o.id)) return false;
    if (o.kind === 'sig' && !sigDefs(al).some(x => x.id === o.id)) return false;
    if (o.kind === 'elem' && bannedFor(al).includes(o.id)) return false;
    if (o.kind === 'rings' && ((COMP_KITS[al.key] || {}).maxRings || 3) < 3) return false;
    return !lessonKnown(al, o);
  }
  // a path step's lessons, 'elem:*' spread out into every element they could learn
  function stepOpts(al, step) {
    const out = [];
    step.forEach(s =>
      s === 'elem:*' ? ELEMS8.forEach(e => out.push({ kind: 'elem', id: e })) : out.push(lessonOpt(s))
    );
    return out;
  }
  const sameLesson = (a, b) => a.kind === b.kind && (a.id || '') === (b.id || '');
  // the next step on their path with something to learn (null at the end of it), and what's on offer there
  function nextStep(al) {
    const P = PATHS[al.key] || [],
      done = compMagic(al).path || [];
    for (let i = 0; i < P.length; i++) {
      if (done.includes(i)) continue;
      const all = stepOpts(al, P[i]);
      // learnt already (from a teacher, out of order): that step's done
      if (P[i].some(x => x !== 'elem:*' && lessonKnown(al, lessonOpt(x)))) continue;
      const opts = all.filter(o => lessonOk(al, o));
      if (opts.length) return { i, opts };
    }
    return null;
  }
  const onPath = (al, o) => (PATHS[al.key] || []).some(st => stepOpts(al, st).some(x => sameLesson(x, o)));
  const upFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
  function lessonName(al, o) {
    if (o.kind === 'sig') return (sigDefs(al).find(x => x.id === o.id) || {}).name || o.id;
    if (o.kind === 'skin') {
      const c = chars[al.key] || {};
      return (c.compSkin || c.skin || {}).name || 'Steelhide';
    }
    if (o.kind === 'cleanse') return 'Cleanse';
    if (o.kind === 'rings') return 'the outer rings';
    return upFirst(o.id) + ' magic';
  }
  // ── Reliability (step 5, docs/companion-growth-design.md): how sure a companion's cast is. Their level,
  // their preferred elements (+8% in them, −5% in any other element) and their mastery of that spell (Fresh
  // −10%, Practised 0, Drilled +5%, Mastered +10%) add to the ring's odds (LEAD in js/field_battle.js), led or
  // trusted alike. A spell is an element's magic, a signature, the hide or Cleanse. The kit's spells start
  // Practised, a new lesson Fresh; casts in won fights against foes at their level or above move a spell on to
  // Drilled (MASTERY_USES), and only drilling at home reaches Mastered.
  const COMP_PREFER = { sylvara: ['earth', 'air'], durin: ['earth'], thessaly: ['arcane', 'water'] };
  const preferOf = al => COMP_PREFER[al.key] || ((compMagic(al) || {}).elems || []).slice(0, 1); // Wil / Nell: their own
  const MASTERY = ['Fresh', 'Practised', 'Drilled', 'Mastered'];
  const MASTERY_USES = [4, 8]; // casts that count, to go Fresh → Practised and Practised → Drilled
  const PREFER_DAYS = 5; // a lesson in a preferred element takes five days, not seven
  const DRILL = { days: 3, realMs: 6 * 60 * 60 * 1000 }; // drilling one spell at home: no XP, a step of mastery
  function knownSpells(al) {
    const m = compMagic(al);
    if (!m) return [];
    return m.elems
      .map(e => 'elem:' + e)
      .concat(
        m.sigs.map(id => 'sig:' + id),
        m.skin ? ['skin'] : [],
        m.cleanse ? ['cleanse'] : []
      );
  }
  // each known spell's mastery, {lv, n}: made the first time it's asked for, everything known so far Practised
  function masteryOf(al) {
    const m = compMagic(al);
    if (!m) return {};
    if (!m.mastery) {
      m.mastery = {};
      // a kit's own preferred elements start Practised, everything else Fresh: room to grow
      const pref = preferOf(al);
      knownSpells(al).forEach(
        k => (m.mastery[k] = { lv: pref.includes(k.slice(5)) && k.startsWith('elem:') ? 1 : 0, n: 0 })
      );
    }
    return m.mastery;
  }
  const masteryLv = (al, k) => (masteryOf(al)[k] || { lv: 1 }).lv;
  function spellName(al, k) {
    if (k.startsWith('elem:')) return upFirst(k.slice(5)) + ' magic';
    if (k.startsWith('sig:')) return lessonName(al, { kind: 'sig', id: k.slice(4) });
    return lessonName(al, { kind: k });
  }
  // what the battlescape needs to roll a companion's casts: their preferred elements and each spell's mastery
  function reliability(al) {
    if (!growsByLessons(al) || !compMagic(al)) return null;
    const lv = {};
    knownSpells(al).forEach(k => (lv[k] = masteryLv(al, k)));
    return { ck: al.key, prefer: preferOf(al), mastery: lv };
  }
  // casts that counted in a won fight (FieldBattle's res.uses): a step of mastery when there are enough
  function addUses(al, uses) {
    if (!uses) return;
    const M = masteryOf(al);
    for (const k in uses) {
      const e = M[k];
      if (!e || e.lv >= 2) continue;
      e.n += uses[k];
      while (e.lv < 2 && e.n >= MASTERY_USES[e.lv]) {
        e.n -= MASTERY_USES[e.lv];
        e.lv++;
        toast(`${al.name}'s ${spellName(al, k)} is ${MASTERY[e.lv]} now.`);
      }
    }
  }
  // leave the party for a while (a lesson, a teacher's week, drilling): wait at `at` till it's done
  function leaveToStudy(al, at) {
    allies = allies.filter(x => x !== al);
    unbelt(al);
    al.at = at;
    waiting = waiting.filter(x => x.key !== al.key);
    waiting.push(al);
  }
  function startDrill(al, k, at) {
    al.study = { drill: k, from: gameMin(), real: Date.now(), days: DRILL.days, realMs: DRILL.realMs };
    if (allies.includes(al)) leaveToStudy(al, at);
    toast(al.name + ' drills ' + spellName(al, k) + ' at ' + HOMES[at].name + '. Back in three days.');
    placeWaiting();
    renderSpill();
    save();
  }
  // drilling at home: any spell not Mastered yet; `at` is the home (they go there first if they're with you)
  function drillChoices(al, at) {
    if (al.wounded || al.study || !growsByLessons(al)) return [];
    const ks = knownSpells(al).filter(k => masteryLv(al, k) < 3);
    if (!ks.length) return [];
    const go = k => ({
      label: spellName(al, k) + ' (' + MASTERY[masteryLv(al, k)] + ')',
      fn: () =>
        showDialog(
          al.name,
          dlg('drillChoices.would-drill-at-three-days', {
            companion: al.name,
            spellName: spellName(al, k),
            homes: HOMES[at].name
          }),
          [
            { label: dlg('drillChoices.go-and-drill-it'), fn: () => startDrill(al, k, at) },
            { label: dlg('drillChoices.not-now') }
          ]
        )
    });
    return [
      {
        label: allies.includes(al)
          ? dlg('drillChoices.go-home-and-drill-a')
          : dlg('drillChoices.drill-a-spell'),
        fn: () =>
          showDialog(
            al.name,
            dlg('drillChoices.what-should-drill-drilled-spells', { companion: al.name }),
            ks.map(go).concat([{ label: dlg('drillChoices.not-now') }])
          )
      }
    ];
  }
  // set off to study: the XP is spent now, the lesson's learnt when they're done
  function startStudy(al, o, at, by, fee) {
    if (fee) purse -= fee;
    al.xp = (al.xp || 0) - nextLesson(al);
    al.study = { o, from: gameMin(), real: Date.now(), by: by || null };
    if (o.kind === 'elem' && preferOf(al).includes(o.id)) al.study.days = PREFER_DAYS;
    leaveToStudy(al, at);
    toast(
      al.name +
        ' goes to study ' +
        lessonName(al, o) +
        (by ? ' with ' + by : '') +
        ' at ' +
        HOMES[at].name +
        (al.study.days ? '. Back in five days.' : '. Back in a week.')
    );
    placeWaiting();
    renderSpill();
    save();
  }
  // how long till they're done: game days and real hours still to go (0 when that part's done)
  function studyLeft(al) {
    const S = al.study;
    if (!S) return null;
    return {
      days: Math.max(0, Math.ceil((S.from + (S.days || STUDY_DAYS) * 1440 - gameMin()) / 1440)),
      hours: Math.max(
        0,
        Math.ceil((S.real + (S.realMs == null ? STUDY_REAL_MS : S.realMs) - Date.now()) / 3600000)
      )
    };
  }
  const studyDone = al => {
    const L = studyLeft(al);
    return !!L && !L.days && !L.hours;
  };
  // what they're at: a lesson's name, or "teaching Sylvara Fire magic" for a teacher
  function studyWhat(al) {
    const S = al.study;
    if (S.drill) return spellName(al, S.drill);
    if (!S.teach) return lessonName(al, S.o);
    const p = allies.concat(waiting).find(x => x.key === S.teach) || { key: S.teach };
    return (p.name || S.teach) + ' ' + lessonName(p, S.o);
  }
  const inDays = n => n + (n === 1 ? ' day' : ' days');
  function studyNote(al) {
    const L = studyLeft(al);
    if (!L) return '';
    if (al.study.heal)
      return L.days
        ? upFirst(INJURIES[al.study.hurt || 'light'].name) + ', back on their feet in ' + inDays(L.days)
        : 'Back on their feet';
    const verb = al.study.drill ? 'drilling ' : al.study.teach ? 'teaching ' : 'studying ';
    if (!L.days && !L.hours) return 'Done ' + verb + studyWhat(al);
    return (
      upFirst(verb) +
      studyWhat(al) +
      ', back in ' +
      (L.days ? L.days + (L.days === 1 ? ' day' : ' days') : '') +
      (L.days && L.hours ? ' and ' : '') +
      (L.hours ? L.hours + (L.hours === 1 ? ' hour' : ' hours') + ' of real time' : '')
    );
  }
  // a lesson finished: they know it now, and it counts toward their level
  function finishStudy(al) {
    if (al.study.heal) {
      // mended, and nothing learnt: whole again, their guards too
      delete al.study;
      delete al.wounded;
      delete al.mend;
      delete al.poison;
      al.hp = null;
      if (al.guards) al.guards = null;
      save();
      return;
    }
    if (al.study.drill) {
      const e = masteryOf(al)[al.study.drill];
      if (e && e.lv < 3) {
        e.lv++;
        e.n = 0;
      }
      delete al.study;
      save();
      return;
    }
    if (al.study.teach) {
      // the teacher: nothing to learn, they're free to come along again
      delete al.study;
      save();
      return;
    }
    const o = al.study.o,
      m = compMagic(al),
      M = masteryOf(al); // made before the new spell is added, so it starts Fresh
    const fresh = o.kind === 'elem' ? 'elem:' + o.id : o.kind === 'sig' ? 'sig:' + o.id : o.kind;
    if (o.kind !== 'rings') M[fresh] = { lv: 0, n: 0 };
    if (o.kind === 'sig') m.sigs.push(o.id);
    else if (o.kind === 'skin') m.skin = true;
    else if (o.kind === 'cleanse') m.cleanse = true;
    else if (o.kind === 'rings') m.rings = 3;
    else if (!m.elems.includes(o.id)) m.elems.push(o.id);
    m.lessons = (m.lessons || 0) + 1;
    // the path step it belongs to is done (the first one not done that offers it)
    const P = PATHS[al.key] || [];
    m.path = m.path || [];
    const i = P.findIndex((st, j) => !m.path.includes(j) && stepOpts(al, st).some(x => sameLesson(x, o)));
    if (i >= 0) m.path.push(i);
    delete al.study;
    lessonLevel(al);
    save();
  }
  // a toast, once, when someone's lesson is done (after a sleep, on entering a map)
  function checkStudies() {
    waiting.forEach(al => {
      if (al.study && !al.study.told && studyDone(al)) {
        al.study.told = true;
        toast(
          dlg('checkStudies.go-and-fetch-them', {
            companion: al.name,
            either: al.study.heal
              ? dlg('checkStudies.has-recovered-at')
              : al.study.teach
                ? dlg('checkStudies.has-finished-teaching-at')
                : dlg('checkStudies.has-finished-studying-at'),
            homes: HOMES[al.at].name
          })
        );
      }
    });
  }
  // the choices for sending a ready companion off: self-taught at home, the next lesson on their path
  function lessonChoices(al) {
    if (!readyToLearn(al) || al.wounded) return [];
    const nx = nextStep(al);
    if (!nx) return [];
    const home = homesOf(al)[0],
      go = o => ({
        label: dlg('lessonChoices.study-at', { lessonName: lessonName(al, o), homes: HOMES[home].name }),
        fn: () =>
          showDialog(
            al.name,
            dlg('lessonChoices.would-go-to-to-learn', {
              companion: al.name,
              homes: HOMES[home].name,
              lessonName: lessonName(al, o)
            }),
            [
              { label: dlg('lessonChoices.go-and-learn-it'), fn: () => startStudy(al, o, home) },
              { label: dlg('lessonChoices.not-now') }
            ]
          )
      });
    if (nx.opts.length === 1) return [go(nx.opts[0])];
    return [
      {
        label: dlg('lessonChoices.go-and-learn-something-new'),
        fn: () =>
          showDialog(
            al.name,
            dlg('lessonChoices.what-should-learn', { companion: al.name }),
            nx.opts.map(go).concat([{ label: dlg('lessonChoices.not-now') }])
          )
      }
    ];
  }
  // ── Teaching each other (step 4): a companion with you who knows an element, the outer rings, the hide or
  // Cleanse can teach it to another who's ready to learn; signatures are never taught, so each stays
  // themselves. Free, any lesson the pupil's allowed (on their path or not), and it counts toward the pupil's
  // level like any lesson. Both leave for it: they go to the pupil's home for the week (and the real day), and
  // the teacher can't be brought along till it's done. The teacher's belt goes to the backpack too.
  function canTeach(t) {
    if (!isCompanion(t) || t.wounded || t.study) return [];
    const m = compMagic(t);
    if (!m) return [];
    const out = m.elems.map(e => ({ kind: 'elem', id: e }));
    if (m.rings >= 3) out.push({ kind: 'rings' });
    if (m.skin) out.push({ kind: 'skin' });
    if (m.cleanse) out.push({ kind: 'cleanse' });
    return out;
  }
  // what each companion with you could teach this pupil: [{t, o}]
  function teachersFor(al) {
    if (!readyToLearn(al) || al.wounded || !compMagic(al)) return [];
    const out = [];
    allies
      .filter(t => t !== al)
      .forEach(t => canTeach(t).forEach(o => lessonOk(al, o) && out.push({ t, o })));
    return out;
  }
  function teachEachOther(al, t, o) {
    const home = homesOf(al)[0];
    startStudy(al, o, home, t.name);
    t.study = { teach: al.key, o, from: al.study.from, real: al.study.real, days: al.study.days };
    allies = allies.filter(x => x !== t);
    unbelt(t);
    t.at = home;
    waiting = waiting.filter(x => x.key !== t.key);
    waiting.push(t);
    placeWaiting();
    renderSpill();
    save();
  }
  function learnFromChoices(al) {
    const opts = teachersFor(al);
    if (!opts.length) return [];
    const home = homesOf(al)[0],
      go = ({ t, o }) => ({
        label: dlg('learnFromChoices.teaches', {
          t: t.name,
          lessonName: lessonName(al, o),
          either: onPath(al, o) ? ' ★' : ''
        }),
        fn: () =>
          showDialog(
            al.name,
            dlg('learnFromChoices.would-go-with-to-and', {
              t: t.name,
              companion: al.name,
              homes: HOMES[home].name,
              lessonName: lessonName(al, o)
            }),
            [
              { label: dlg('learnFromChoices.go-and-learn-it'), fn: () => teachEachOther(al, t, o) },
              { label: dlg('learnFromChoices.not-now') }
            ]
          )
      });
    return [
      {
        label: dlg('learnFromChoices.learn-from-a-friend'),
        fn: () =>
          showDialog(
            al.name,
            dlg('learnFromChoices.who-should-teach-and-what', { companion: al.name }),
            opts.map(go).concat([{ label: dlg('learnFromChoices.not-now') }])
          )
      }
    ];
  }
  // a teacher's offer (api.teachChoices): what they teach to each companion with you who's ready, allowed and
  // doesn't know it. `t`: {who, elem | rings | cleanse | skin, or teaches: [{kind, id}…], at: a HOMES key where
  // the lesson's taken, default Wrenford}. Essyllt teaches at Elfhome, Anvilmoot's runesmith at Anvilmoot.
  function teachChoices(t) {
    const list = t.teaches
      ? t.teaches
      : [
          t.elem
            ? { kind: 'elem', id: t.elem }
            : t.rings
              ? { kind: 'rings' }
              : t.skin
                ? { kind: 'skin' }
                : { kind: 'cleanse' }
        ];
    const at = HOMES[t.at] ? t.at : 'wrenford',
      out = [];
    list.forEach(o =>
      allies
        .filter(al => readyToLearn(al) && !al.wounded && lessonOk(al, o))
        .forEach(al => {
          const fee = onPath(al, o) ? TEACH_FEE.path() : TEACH_FEE.off();
          out.push({
            label:
              'Teach ' +
              al.name +
              ' ' +
              lessonName(al, o) +
              (onPath(al, o) ? ' ★' : '') +
              ' (' +
              Money.short(fee) +
              ')',
            disabled: purse < fee,
            fn: () => startStudy(al, o, at, t.who, fee)
          });
        })
    );
    return out;
  }
  // ── Regard (step 6, js/companion_talk.js): what each companion thinks of you, −5..5, moved by your big
  // choices (a tag: 'zeal', 'mercy', a deed, 'heart_<kind>', 'gilden_<house>'). Only those in your party
  // notice, each in a short line ("Malachar approves. “Good.”"). At −5 one leaves for home and won't come back
  // till it's −3 or better; gifts (one each between sleeps) raise it, but only as far as Warm.
  const Talk = window.CompanionTalk || null;
  let regard = {}, // companion key → −5..5 (saved)
    gifted = {}; // given a gift since the last sleep
  const regardOf = k => regard[k] || 0;
  const regardWord = k => (Talk ? Talk.word(regardOf(k)) : '');
  const nameOfKey = k => {
    if (GUARDS[k]) return GUARDS[k].name;
    const a = allies.concat(waiting).find(x => x.key === k);
    return a ? a.name : k === 'partner' ? 'your partner' : (chars[k] || {}).name || k;
  };
  const fillTalk = (s, me) =>
    s
      .replace(/\{name\}/g, yourName())
      .replace(/\{partner\}/g, nameOfKey('partner'))
      .replace(/\{me\}/g, me || '');
  function shiftRegard(al, d) {
    const was = regardOf(al.key),
      now = Math.max(Talk.MIN, Math.min(Talk.MAX, was + d));
    regard[al.key] = now;
    if (now <= Talk.LEAVE_AT && allies.includes(al)) walkOut(al);
    return now - was;
  }
  function approve(tag) {
    if (!Talk || !tag) return;
    let any = false;
    allies.filter(isCompanion).forEach(al => {
      const d = Talk.taste(al.key, tag);
      if (!d) return;
      any = true;
      const line = Talk.react(al.key, tag, d);
      toast(
        al.name +
          (d > 1
            ? ' ' + dlg('approve.approves-greatly')
            : d > 0
              ? ' approves.'
              : d < -1
                ? ' ' + dlg('approve.disapproves-greatly')
                : ' disapproves.') +
          (line ? ' “' + fillTalk(line, al.name) + '”' : '')
      );
      shiftRegard(al, d);
    });
    if (any) banterNudge(tag === 'zeal' || tag === 'mercy' ? tag : 'deed');
  }
  // fed up: off home, and sulking there till you've made it up
  function walkOut(al) {
    al.sulk = true;
    sendHome(al, true);
    toast(
      dlg('walkOut.leaves-you-for', {
        companion: al.name,
        homes: HOMES[al.at].name,
        fillTalk: fillTalk(
          (Talk.LEAVE[al.key] || dlg('walkOut.im-done')).replace(/\{name\}/g, yourName()),
          al.name
        )
      })
    );
    placeWaiting();
  }
  // gifts they'd like that you could give now: {id, label, give()}
  const ALE_PRICE = 4; // pennies, a pint at the bar
  function giftsFor(al) {
    const G = Talk && Talk.GIFTS[al.key];
    if (!G) return [];
    const out = [];
    G.likes.forEach(id => {
      if (id === 'potion' && allPotions() > 0)
        out.push({ label: 'Give a potion', give: () => takePotions(1) });
      else if (id === 'ale' && Party && Party.placeKind(MAP) === 'tavern' && purse >= ALE_PRICE)
        out.push({
          label: 'Buy them a pint (' + Money.short(ALE_PRICE) + ')',
          give: () => (purse -= ALE_PRICE)
        });
      else if (id.startsWith('spill:')) {
        const e = id.slice(6);
        if ((spill[e] || 0) > 0)
          out.push({ label: 'Give a piece of ' + SPILL[e][0], give: () => (spill[e] -= 1) });
      }
    });
    return out;
  }
  function giveGift(al, g) {
    g.give();
    gifted[al.key] = true;
    if (regardOf(al.key) < Talk.GIFT_CAP) shiftRegard(al, 1);
    if (al.sulk && regardOf(al.key) >= Talk.BACK_AT) delete al.sulk;
    sayFace = allyFace(al);
    showDialog(
      al.name + ' · ' + regardWord(al.key),
      fillTalk(Talk.pick(Talk.GIFTS[al.key].thanks), al.name),
      [{ label: dlg('giveGift.walk-on') }]
    );
    renderSpill();
    save();
  }
  // gift choices for a dialog (none if they've had one since you last slept)
  function giftChoices(al) {
    if (!Talk || gifted[al.key]) return [];
    return giftsFor(al).map(g => ({ label: '🎁 ' + g.label, fn: () => giveGift(al, g) }));
  }
  // ── Banter (step 7): companions talk to each other as you walk, a speech bubble over each in turn. Each pair's
  // thread (js/companion_talk.js) runs in order; one exchange every BANTER.every seconds of walking with two
  // companions, sooner after something's happened (a fight won, a choice they noticed). What was said is kept
  // in the satchel (overheard), in case you missed it.
  const BANTER = { first: 40, every: 150, nudge: 6, fresh: 180, gap: 450, line: 2000, perChar: 55 };
  let talked = {}, // pair → exchanges done (saved)
    overheard = [], // the last few exchanges, newest first (saved)
    banter = null, // {lines:[[who,text]], i, at}
    banterT = BANTER.first,
    lastEvent = null; // {tag, at}
  function banterNudge(tag) {
    lastEvent = { tag, at: performance.now() };
    banterT = Math.min(banterT, BANTER.nudge);
  }
  const lineMs = l => BANTER.line + l[1].length * BANTER.perChar;
  function updateBanter(dt) {
    if (!Talk) return;
    const shown = partyShown() && el.say && el.say.hidden && !worldOpen;
    if (banter) {
      const now = performance.now();
      if (!shown) {
        banter.at = now; // hold the line till they're back in view
        return;
      }
      if (now - banter.at > lineMs(banter.lines[banter.i]) + BANTER.gap) {
        banter.i++;
        banter.at = now;
        if (banter.i >= banter.lines.length) banter = null;
      }
      return;
    }
    const here = allies.filter(isCompanion),
      present = here.map(a => a.key).concat(guardsHere() ? ['brask', 'oddny'] : []);
    if (!shown || present.length < 2) return;
    if ((banterT -= dt) > 0) return;
    banterT = BANTER.every * (0.8 + Math.random() * 0.4);
    const ev = lastEvent && performance.now() - lastEvent.at < BANTER.fresh * 1000 ? lastEvent.tag : null;
    const n = Talk.next(
      {
        present,
        place: Party ? Party.placeKind(MAP) : 'any',
        after: ev,
        night: darkness() > 0.5
      },
      talked
    );
    if (!n) return;
    talked[n.pair] = n.n + 1;
    if (ev && n.entry.when && n.entry.when.after) lastEvent = null; // that event's been spoken of
    const lines = n.entry.lines.map(([who, text]) => [who, fillTalk(text, nameOfKey(who))]);
    banter = { lines, i: 0, at: performance.now() };
    overheard.unshift({ lines });
    if (overheard.length > 8) overheard.pop();
    save();
  }
  // where a speaker stands: a follower, or you
  function speakerAt(who) {
    if (who === 'you') return { x: wiz.x, y: wiz.y, h: WIZ_H * (MAP.people || 1) };
    const p = party.find(q => q.al.key === who);
    if (!p) return null;
    const c = allyDef(p.al) || {};
    return { x: p.x, y: p.y, h: WIZ_H * (c.spriteHeight || 1) * (MAP.people || 1) };
  }
  // the bubble: wrapped to BUBBLE_W screen px, at the greetings' size, kept on screen
  const BUBBLE_W = 230;
  function drawBanter(cw) {
    if (!banter || !partyShown()) return;
    const [who, text] = banter.lines[banter.i],
      sp = speakerAt(who);
    if (!sp) return;
    const age = performance.now() - banter.at,
      a = Math.max(0, Math.min(1, age / 200, (lineMs(banter.lines[banter.i]) - age) / 300));
    if (a <= 0) return;
    const k = 1 / zoom,
      fs = GREET_PX * k,
      pad = 7 * k,
      maxW = BUBBLE_W * k;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `${fs.toFixed(2)}px Cinzel, serif`;
    const rows = [];
    let row = '';
    for (const w of text.split(' ')) {
      const t = row ? row + ' ' + w : w;
      if (row && ctx.measureText(t).width > maxW) {
        rows.push(row);
        row = w;
      } else row = t;
    }
    if (row) rows.push(row);
    const lh = fs * 1.25,
      tw = Math.max(...rows.map(r => ctx.measureText(r).width)) + pad * 2,
      bh = rows.length * lh + pad * 1.4;
    const bx = Math.max(cam.x + tw / 2 + 4 * k, Math.min(cam.x + cw - tw / 2 - 4 * k, sp.x)),
      by = Math.max(cam.y + bh + 4 * k, sp.y - sp.h - 8 * k);
    ctx.fillStyle = who === 'you' ? 'rgba(230,240,255,0.95)' : 'rgba(250,240,215,0.95)';
    ctx.strokeStyle = 'rgba(60,40,20,0.85)';
    ctx.lineWidth = 1.5 * k;
    ctx.beginPath();
    ctx.rect(bx - tw / 2, by - bh, tw, bh);
    ctx.fill();
    ctx.stroke();
    const tx = Math.max(bx - tw / 2 + 8 * k, Math.min(bx + tw / 2 - 8 * k, sp.x));
    ctx.beginPath();
    ctx.moveTo(tx - 5 * k, by);
    ctx.lineTo(tx + 5 * k, by);
    ctx.lineTo(tx, by + 7 * k);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2810';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((r, i) => ctx.fillText(r, bx, by - bh + pad * 0.7 + lh * (i + 0.5)));
    ctx.restore();
  }
  const PARTY_GAP = 46, // px of your trail between each follower
    PARTY_LIMP = 28; // a Wounded one hangs this much further back
  let party = [], // {al, x, y, face, walk, moving, map}
    trail = []; // where you've walked, newest first
  const partyImgs = {};
  // a fighter companion (a hold-warden, your sergeant) has a key of its own and its fighter in `base`
  const bodyKey = al => al.base || al.key;
  // Thessaly's bodyguards go everywhere with her: Brask and Oddny walk behind her on the map (not party members:
  // they fight as her bodyguards, `bodyguards` in characters.json), grumble in the banter and talk when tapped
  const GUARDS = {
    brask: {
      key: 'brask',
      guard: true,
      name: 'Brask',
      sprite: 'sprites/gilden/gd_guard1.png',
      face: 'portraits/small/gd_guard1.jpg'
    },
    oddny: {
      key: 'oddny',
      guard: true,
      name: 'Oddny',
      sprite: 'sprites/gilden/gd_guard2.png',
      face: 'portraits/small/gd_guard2.jpg'
    }
  };
  const guardsHere = () => allies.some(a => a.key === 'thessaly');
  const allyDef = al => (al.guard ? al : (al.wizard ? chars[al.key] : fighters[bodyKey(al)]) || null);
  // a badger's own coat (js/explore_fighters.js), once it's painted
  const coatOf = al => (al.coat && Fighters && Fighters.artOf(al)) || null;
  const allyFace = al =>
    al.guard
      ? al.face
      : al.wizard
        ? faceSrc(al.key)
        : (coatOf(al) || {}).face ||
          (isCompanion(al) && (fighters[bodyKey(al)] || {}).face) ||
          'portraits/small/' + bodyKey(al) + '.jpg';
  function allyImg(al) {
    const c = allyDef(al),
      src = (coatOf(al) || c || {}).sprite;
    if (!src) return null;
    let im = partyImgs[src];
    if (!im) {
      im = partyImgs[src] = new Image();
      im.src = src;
    }
    return im.complete && im.naturalWidth ? im : null;
  }
  const partyShown = () =>
    !scene && !wiz.hidden && !wiz.seated && MAP && !/^bt_/.test(MAP.id || '') && party.length > 0;
  // the point `dist` px back along your trail, or null if you haven't walked that far yet
  function trailAt(dist) {
    let acc = 0;
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1],
        b = trail[i],
        d = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + d >= dist) {
        const k = (dist - acc) / (d || 1);
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
      acc += d;
    }
    return null;
  }
  // a free spot beside you, for a follower arriving on a new map
  function besideYou(i) {
    const f = wiz.face || 1,
      r = 34 + i * 30;
    for (const [dx, dy] of [
      [-f * r, 0],
      [-f * r * 0.8, 20],
      [-f * r * 0.8, -20],
      [f * r, 0],
      [0, 26],
      [0, -26]
    ])
      if (!blocked(wiz.x + dx, wiz.y + dy)) return { x: wiz.x + dx, y: wiz.y + dy };
    return { x: wiz.x, y: wiz.y };
  }
  function updateParty(dt) {
    const last = trail[0],
      gone = last ? Math.hypot(last.x - wiz.x, last.y - wiz.y) : Infinity;
    if (gone > 120)
      trail = [{ x: wiz.x, y: wiz.y }]; // a jump (a door, an exit): start the trail afresh
    else if (gone >= 6) {
      trail.unshift({ x: wiz.x, y: wiz.y });
      if (trail.length > 160) trail.pop();
    }
    const walkers = [];
    allies.forEach(al => {
      walkers.push(al);
      if (al.key === 'thessaly') walkers.push(GUARDS.brask, GUARDS.oddny); // her guards walk behind her
    });
    party = walkers
      .concat(escort)
      .map(
        al => party.find(p => p.al === al) || { al, x: NaN, y: NaN, face: wiz.face, walk: 0, moving: false }
      );
    let gap = 0;
    party.forEach((p, i) => {
      gap += PARTY_GAP + (p.al.wounded ? PARTY_LIMP : 0);
      if (!isFinite(p.x) || p.map !== MAP.id || Math.hypot(p.x - wiz.x, p.y - wiz.y) > 420) {
        Object.assign(p, besideYou(i));
        p.map = MAP.id;
      }
      const goal = trailAt(gap) || p,
        dx = goal.x - p.x,
        dy = goal.y - p.y,
        d = Math.hypot(dx, dy),
        step = SPEED * (p.al.wounded ? 0.95 : 1.3) * dt;
      p.moving = d > 3;
      if (p.moving) {
        const k = Math.min(1, step / d);
        p.x += dx * k;
        p.y += dy * k;
        p.walk += dt * 10 * (p.al.wounded ? 0.7 : 1);
        if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1;
      } else if (Math.abs(wiz.x - p.x) > 10) p.face = wiz.x > p.x ? 1 : -1;
    });
  }
  function drawAlly(p, t, i) {
    const im = allyImg(p.al),
      c = allyDef(p.al) || {};
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!im) return;
    const sheet = im.naturalWidth === 192 && im.naturalHeight === 320;
    const sw = sheet ? 48 : im.naturalWidth,
      sh = sheet ? 64 : im.naturalHeight;
    const h = WIZ_H * (c.spriteHeight || 1) * (MAP.people || 1) * (p.al.wizard ? 1 : 0.96),
      w = ((h * sw) / sh) * (c.spriteWidth || 1);
    const limp = p.al.wounded,
      bob = p.moving
        ? limp
          ? Math.sin(p.walk) > 0
            ? 4
            : 0.5
          : Math.abs(Math.sin(p.walk)) * 3.5
        : Math.sin(t / 600 + i * 1.7) * 0.8,
      tilt = p.moving
        ? limp
          ? 0.07 * Math.sign(Math.sin(p.walk))
          : Math.sin(p.walk) * 0.05
        : limp
          ? 0.04
          : 0;
    ctx.save();
    ctx.translate(p.x, p.y - bob);
    ctx.rotate(tilt);
    const flip = sheet ? p.face > 0 : p.face < 0;
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, 0, 0, sw, sh, -w / 2, -h, w, h);
    const g = c.glow;
    if (g && !sheet && window.StaffGlow)
      StaffGlow.draw(ctx, -w / 2 + g.x * w, -h + g.y * h, Math.max(g.r * h, h * 0.03), g.col, g.elem, t, 0.8);
    ctx.restore();
  }
  // the follower under a tap (world px), if any
  function partyAt(x, y) {
    if (!partyShown()) return null;
    for (const p of party) if (Math.abs(x - p.x) < 20 && y < p.y + 6 && y > p.y - WIZ_H) return p;
    return null;
  }
  const yourName = () => {
    const n = (hero && hero.name) || (chars[wizKeys[wizIdx]] || {}).name || 'wizard';
    return n === n.toUpperCase() ? n.charAt(0) + n.slice(1).toLowerCase() : n;
  };
  function talkAlly(al) {
    if (al && al.escort) {
      if (al.talk) al.talk();
      return;
    }
    if (!Party) return;
    if (al.guard) {
      // a bodyguard: a grumble about the lady (ExploreParty.GUARD_LINES)
      sayFace = al.face;
      const p = party.find(x => x.al === al);
      talkFocus = p && partyShown() ? { x: p.x, y: p.y, who: p } : null;
      target = null;
      showDialog(
        al.name + ", Thessaly's bodyguard",
        Party.guardTalk(al.key, { name: yourName(), wages: guardWages() }),
        [{ label: dlg('talkAlly.walk-on') }]
      );
      return;
    }
    const p = party.find(x => x.al === al);
    if (al.hire && Hire) {
      Hire.allyTalk(al, hireApi);
      return;
    }
    let text = Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: isCompanion(al) });
    // ready for a lesson: they say so first, and can go off to learn (lessonChoices)
    if (readyToLearn(al) && !al.wounded && Party.ready)
      text = Party.ready(al, { name: yourName() }) + '\n\n' + text;
    sayFace = allyFace(al);
    talkFocus = p && partyShown() ? { x: p.x, y: p.y, who: p } : null;
    if (p && Math.abs(p.x - wiz.x) > 4) {
      wiz.face = p.x > wiz.x ? 1 : -1;
      p.face = -wiz.face;
    }
    target = null;
    const comp = isCompanion(al);
    const ch = comp ? giftChoices(al) : [];
    // a companion's own quest (Thessaly's, js/explore_gilden.js)
    if (comp && window.ExploreGilden && ExploreGilden.allyChoices)
      ch.unshift(...ExploreGilden.allyChoices(al, folkApi));
    if (comp && Fighters) {
      ch.unshift(...Fighters.allyChoices(al, folkApi)); // Ponn's missed wage
      text = Fighters.line(al) || text;
    }
    if (comp && Year && !isKid()) ch.push(...Year.allyChoices(al, folkApi)); // Wil / Nell's spars
    if (comp && window.ClemencyQuest && !isKid()) ch.unshift(...ClemencyQuest.allyChoices(al, folkApi));
    if (comp && window.SylvaraQuest && !isKid()) ch.unshift(...SylvaraQuest.allyChoices(al, folkApi));
    if (comp && window.DurinQuest && !isKid()) ch.unshift(...DurinQuest.allyChoices(al, folkApi));
    showDialog(
      al.name + (comp && Talk ? ' · ' + regardWord(al.key) : '') + (al.wounded ? ', wounded' : ''),
      text,
      ch.concat(
        comp ? lessonChoices(al).concat(learnFromChoices(al), drillChoices(al, homesOf(al)[0])) : [],
        [{ label: dlg('talkAlly.walk-on') }]
      )
    );
  }
  let found = new Set(),
    inked = null,
    inkStart = new Map(),
    spill = {},
    cleared = {},
    actors = [],
    grace = 0,
    crews = [],
    bandState = {},
    parley = null,
    clashes = [],
    visited = new Set(),
    saveOwner = null,
    saveKey = null,
    lastPlace = '',
    hero = null,
    magic = null,
    book = null, // your wizard's spell book: where its hide and Cleanse sit (null = the default)
    yearT = 0,
    creating = false,
    bagOpen = false,
    bagTab = 'party',
    invWho = -1, // the inventory's person: -1 you, else an index into allies
    invSel = null, // the slot picked up: {where:'pack'|'belt', i}
    invGive = false, // the Backpack tab: putting the picked-up item on a belt, waiting for a face
    bagRead = null,
    bagConfirm = null;
  const imgCache = {};
  function imgOf(src) {
    if (!imgCache[src]) {
      const i = new Image();
      i.src = src;
      imgCache[src] = i;
    }
    return imgCache[src];
  }

  const sizeOf = (kind, sc) => P.sizeOf(rects, kind, sc);
  const overlap = P.overlap;
  const inside = (px, py, b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;

  // ═══ MAP SETUP ═════════════════════════════════════════════════════
  // A map file holds ground kinds and placed pieces (format in tools/mapgen/builder.js);
  // which grass or cobble drawing each tile gets is picked here, from the map's seed.
  function setupMap(data) {
    MAP = data;
    COLS = data.cols;
    ROWS = data.rows;
    WORLD_W = COLS * T;
    WORLD_H = ROWS * T;
    navGrid = null;
    groundKind = data.ground.map(row => row.split(''));
    const r = P.rng(data.seed * 7 + 13);
    quarterCache.clear();
    ground = groundKind.map((row, y) =>
      row.map((c, x) => {
        switch (c) {
          case 'G':
            return r() < 0.8 ? 'grass' : 'grass2';
          case 'd':
            return 'dirtGrass';
          case 'D':
            return 'tr_dirt_11';
          case 'P':
            return r() < 0.7 ? 'flagCracked' : 'flagMoss';
          case 'W':
            return 'tr_quay_11';
          case 'O':
            return 'tr_shore_11';
          case 'K': {
            const q = r();
            return q < 0.06 ? 'planksBroken' : q < 0.09 ? 'planksHole' : y % 2 ? 'planksH' : 'planksV';
          }
          // roads use the transition set's cobble throughout, so edges and junctions match
          case 'R':
            return r() < 0.03 ? (r() < 0.5 ? 'grate1' : 'grate2') : 'tr_cobble_11'; // the odd drain
          case 'M':
            return 'tr_cobble_11';
          // burnt ground (Cindergate)
          case 'a':
            r();
            return 'grass_ash'; // (grass2 burns paler and reads as patches)
          case 'e':
            return 'dirtGrass_ash';
          case 'c':
            return 'tr_cobble_11_ash';
          case 'f':
            return r() < 0.7 ? 'flagCracked_ash' : 'flagMoss_ash';
          // inner districts: snow (the Winter Fair), flooded streets you wade through (the Sunken Harbour), the Wound's edge
          case 'S':
            return 'tr_snow_11';
          case 'F':
            return 'tr_flood_11';
          case 'X':
            return 'tr_wound_21';
          // interiors (js/explore_rooms.js): floors, and the dark beyond the walls
          case 'w':
            return 'floorWood' + (1 + Math.floor(r() * 4));
          case 'l':
            return 'floorFlag' + (1 + Math.floor(r() * 4));
          case 'y':
            return 'floorTerra' + (1 + Math.floor(r() * 4));
          case 'b':
            return r() < 0.3
              ? 'floorBroken' + (1 + Math.floor(r() * 3))
              : 'floorWood' + (1 + Math.floor(r() * 4));
          // the Undercroft (sheet 24): sewer brick, wet in places, and its water channel
          case 'u':
            return r() < 0.12 ? 'floorSewerWet' : 'floorSewer';
          case 'q':
            return 'sewerChannel';
          // the Hall of the Thane (sheet 44): granite flags, knotwork panels down the aisle
          case 'h':
            return 'amFloorQ' + ((x & 1) + 2 * (y & 1));
          case 'j': // a knotwork panel's left half, then its right
          case 'k':
            return 'amFloorKnotQ' + ((c === 'k' ? 1 : 0) + 2 * (y & 1));
          // Elfhome (sheet 28): mossy forest floor, flowered grass, the mossy flagstone path
          case 'L':
            return 'elfFloor';
          case 'J':
            return 'elfGrass';
          // the Xangar pit (sheet 51): churned mud, marsh grass in the wet
          case 'U':
            return 'xgMud';
          case 'Z':
            return 'xgMarsh';
          case 'Y':
            return 'tr_elfpath_11';
          // Anvilmoot (sheet 45): granite paving, snowy scree, the mountain path
          case 'g':
            return 'tr_granite_11';
          case 'n':
            return 'tr_snowrock_11';
          case 'm':
            return 'tr_mpath_11';
          // the Delve (sheet 57): rough rock floor, soil, standing water, cooling magma
          case 'r':
          case 's':
          case 't':
          case 'x':
            return delveTile(c, x, y);
          case 'v':
            return null;
          default:
            return 'grass';
        }
      })
    );
    // a sector's palette: every ground tile that has a recolour in its atlas uses it
    PAL = data.palette && rects['grass_' + data.palette] ? '_' + data.palette : '';
    if (PAL) ground = ground.map(row => row.map(n => (rects[n + PAL] ? n + PAL : n)));
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const set = EDGE_SET[groundKind[y][x]];
        if (!set) continue;
        const t = edgeTile(set, x, y, r);
        if (t) ground[y][x] = t;
      }
    objs = [];
    boxes = [];
    bridges = [];
    data.objects.forEach(([kind, x, y, e], i) => {
      if (!rects[kind]) {
        console.warn('explore: no piece', kind);
        return;
      }
      const o = { kind, x, y, id: i, lore: e && e.lore, scale: e && e.scale, decal: !!(e && e.decal) };
      if (e && e.lb) o.lb = e.lb;
      if (e && e.float) o.float = e.float;
      if (e && e.heart != null) o.heart = e.heart; // which of a hex's briar hearts
      if (o.lore && Folk && Folk.hidden(o, folkApi)) return; // a quest item you already took
      if (o.decal) {
        o.fb = P.BRIDGE[kind] ? P.bridgeDeck(rects, o) : [];
        bridges.push(o);
      } // a bridge, or flat ground art (a crack, glazed cobbles)
      else
        for (const b of P.footBoxes(rects, o)) {
          // small things in a room (books, crockery, a chest) are in the way but don't stop a spell (solid)
          if (data.interior && window.ExploreRooms && ExploreRooms.ITEM_SCALE[kind]) b.low = true;
          boxes.push(b);
        }
      objs.push(o);
    });
    fireflies = [];
    if (!data.fx)
      for (let i = 0; i < Math.round((COLS * ROWS) / 23); i++)
        fireflies.push({ x: r() * WORLD_W, y: r() * WORLD_H, a: r() * 6.28, s: 8 + r() * 14, p: r() * 6.28 });
    embers = [];
    const FX = FX_TYPES[data.fx];
    if (FX)
      for (let i = 0; i < Math.round(COLS * ROWS * FX.n); i++)
        embers.push({
          x: r() * WORLD_W,
          y: r() * WORLD_H,
          v: FX.v[0] + r() * FX.v[1],
          p: r(),
          w: r() * 6.28,
          s: 1 + r() * 1.6
        });
    findDoors();
    npcs = (data.npcs || []).map(n => Object.assign({}, n));
    if (data.crew && window.DelveCrew) {
      DelveCrew.reset();
      npcs.push(...DelveCrew.place(data, crewApi)); // the hold that was: its dwarves at work or abed
    }
    placeWaiting(); // companions waiting at their home stand there in person
    placeHires(); // and sellswords drink at the inns
    checkStudies(); // a lesson that finished while you were away
    applyRoomState();
    spawnEchoes();
    spawnBands();
    spawnStrollers();
    buildMinimap();
    if (el.title) {
      el.title.textContent = data.name;
      sizeMini();
    }
  }

  // ── Echoes ──
  function echoLeader(e) {
    const k = e.foes.find(f => f[0].endsWith('_strong')) || e.foes[0];
    return k[0];
  }
  function spawnEchoes() {
    const now = Date.now();
    // a rival crew in a room: they fight on sight
    const party =
      MAP.interior && !roomState().done && (MAP.ev || {}).type === 'party'
        ? npcs.filter(n => n.role === 'party')
        : [];
    npcs = npcs.filter(n => n.role !== 'party');
    const crews = party.map(n => {
      const ev = MAP.ev,
        lead =
          ev.wizard && chars[ev.wizard] ? chars[ev.wizard].sprite : (fighters[ev.foes[0][0]] || {}).sprite;
      return {
        e: { id: 'party', party: true, x: n.x, y: n.y, r: 40, foes: ev.foes, wizard: ev.wizard },
        x: n.x,
        y: n.y,
        tx: n.x,
        ty: n.y,
        wait: 1,
        face: -1,
        walk: 0,
        strong: false,
        img: imgOf(lead),
        n: ev.foes.length + (ev.wizard ? 1 : 0)
      };
    });
    if (isKid() && !MAP.interior && KID_BOXER_MAPS[MAP.id] && !MAP._kidBoxers) MAP._kidBoxers = kidBoxers();
    actors = (isKid() ? [] : crews).concat(
      (isKid() ? (MAP._kidBoxers || []).concat(KID_CITY.has(MAP.id) ? MAP.echoes : []) : MAP.echoes || [])
        .filter(e => !(cleared[MAP.id + ':' + e.id] > now - ECHO.respawnMs))
        .map(e => {
          const strong = echoLeader(e).endsWith('_strong');
          return {
            e,
            x: e.x,
            y: e.y,
            tx: e.x,
            ty: e.y,
            wait: Math.random() * 2,
            face: Math.random() < 0.5 ? 1 : -1,
            walk: Math.random() * 6,
            strong,
            img: imgOf(
              e.kid || e.wild
                ? (fighters[e.foes[0][0]] || {}).sprite
                : 'sprites/echoes/' + e.el + '_' + (strong ? 'strong' : 'weak') + '.png'
            ),
            h: e.wild ? (fighters[e.foes[0][0]] || {}).spriteHeight : 1, // goblins stand short
            n: e.foes.length
          };
        })
    );
  }
  // a few lone boxers on the streets for a little explorer, well away from where you arrive
  const Kids = () => window.ExploreKids;
  function kidBoxers() {
    roadsOf();
    const spawns = Object.values(MAP.spawns || {}),
      far = i => {
        const x = (i % COLS) * T + T / 2,
          y = Math.floor(i / COLS) * T + T / 2;
        return spawns.every(p => Math.hypot(p[0] - x, p[1] - y) > 9 * T) && !blocked(x, y);
      },
      pool = roadList.filter(far),
      out = [];
    for (let i = 0; i < KID_BOXER_MAPS[MAP.id] && pool.length; i++) {
      const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      out.push({
        id: 'kid' + i,
        kid: true,
        foes: [[KID_BOXERS[i % KID_BOXERS.length], 0]],
        x: (t % COLS) * T + T / 2,
        y: Math.floor(t / COLS) * T + T / 2,
        r: 140
      });
    }
    return out;
  }
  function updateEchoes(dt) {
    for (const a of actors) {
      if (a.clash) {
        a.moving = false;
        continue;
      } // busy with a warband
      const d = Math.hypot(wiz.x - a.x, (wiz.y - a.y) * 1.3);
      const little = a.e.little; // a little explorer's Echo
      // indoors there's nowhere to hide; the Shade Elixir hides you outdoors unless you walk right into them
      const sight = ECHO.sight * (little ? KID_ECHO.sight : 1) * (fxOn('shade') ? 0.25 : 1);
      const chasing = grace <= 0 && (MAP.interior || d < sight);
      if (chasing) {
        a.tx = wiz.x;
        a.ty = wiz.y;
      } else if (Math.hypot(a.tx - a.x, a.ty - a.y) < 6) {
        a.wait -= dt;
        if (a.wait <= 0) {
          const ang = Math.random() * Math.PI * 2,
            r = Math.random() * a.e.r;
          a.tx = a.e.x + Math.cos(ang) * r;
          a.ty = a.e.y + Math.sin(ang) * r * 0.6;
          a.wait = 1 + Math.random() * 2.5;
        }
      }
      const w = chasing ? routeStep(a, a.tx, a.ty) : { x: a.tx, y: a.ty };
      const dx = w.x - a.x,
        dy = w.y - a.y,
        len = Math.hypot(dx, dy) || 1;
      a.moving = Math.hypot(a.tx - a.x, a.ty - a.y) > 6;
      if (a.moving) {
        const step = (chasing ? ECHO.chase * (little ? KID_ECHO.chase : 1) : ECHO.wander) * dt,
          ux = dx / len,
          uy = dy / len;
        const ox = a.x,
          oy = a.y;
        if (!blocked(a.x + ux * step, a.y)) a.x += ux * step;
        if (!blocked(a.x, a.y + uy * step)) a.y += uy * step;
        if (Math.abs(ux) > 0.2) a.face = ux > 0 ? 1 : -1;
        if (Math.hypot(a.x - ox, a.y - oy) < step * 0.2 && !chasing) {
          a.tx = a.x;
          a.ty = a.y;
        } // stuck: wait and pick again
        a.walk += dt * 6;
      }
      if (grace <= 0 && Math.abs(wiz.x - a.x) < ECHO.touch && Math.abs(wiz.y - a.y) < 18) {
        fight(a);
        return;
      }
    }
  }
  // ── Warbands (js/explore_bands.js): rival gleaner crews on the streets ──
  // A crew walks the map's streets (ROAD ground kinds, on a tile grid), now and then making for the nearest
  // Echo group to hunt it. Meeting one plays out on the map (CLASH): the odds come from both sides' weight
  // (ExploreBands.clashOdds); a winning crew takes the spill and may lose a member, a losing one is broken.
  // Toll crews stop you and ask for coin or spill; hostile ones charge. bandState[id] (saved): beaten (time),
  // lost (fallen members), purse (pennies), spill, tollUntil, met.
  const ROAD_KINDS = 'RMcPfDFYgm';
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  let roadSet = null,
    roadList = [];
  function bandRec(b) {
    const B = window.ExploreBands.BAND_RULES;
    let st = bandState[b.id];
    if (!st || (st.beaten && Date.now() - st.beaten > B.respawnMs)) {
      const met = st && st.met;
      st = bandState[b.id] = {
        lost: [],
        purse: Money.s(B.purse[b.level]) + Math.floor(Math.random() * Money.s(8)),
        spill: {},
        met: !!met
      };
    }
    return st;
  }
  const aliveOf = (b, st) => b.members.filter((m, i) => !st.lost.includes(i));
  function roadsOf() {
    roadSet = new Set();
    roadList = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const k = MAP.ground[r][c];
        if (ROAD_KINDS.includes(k) || (k === 'W' && !wet(c * T + T / 2, r * T + T / 2))) {
          roadSet.add(r * COLS + c);
          roadList.push(r * COLS + c);
        }
      }
  }
  function roadPath(from, to) {
    // tile indices along the streets, BFS
    const prev = new Map([[from, from]]),
      q = [from];
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c === to) break;
      const x = c % COLS;
      for (const n of [c - COLS, c + COLS, x > 0 ? c - 1 : -1, x < COLS - 1 ? c + 1 : -1])
        if (n >= 0 && roadSet.has(n) && !prev.has(n)) {
          prev.set(n, c);
          q.push(n);
        }
    }
    if (!prev.has(to)) return null;
    const out = [];
    for (let c = to; c !== from; c = prev.get(c))
      out.unshift({
        x: (c % COLS) * T + T / 2 + (Math.random() - 0.5) * 20,
        y: Math.floor(c / COLS) * T + T / 2 + (Math.random() - 0.5) * 14
      });
    return out;
  }
  const roadIdx = (x, y) => Math.floor(y / T) * COLS + Math.floor(x / T);
  function spawnBands() {
    crews = [];
    parley = null;
    clashes = [];
    if (MAP.interior || !window.ExploreBands || isKid()) return;
    const here = window.ExploreBands.BANDS.filter(b => b.map === MAP.id);
    if (!here.length) return;
    roadsOf();
    if (!roadList.length) return;
    const sp = [wiz.x, wiz.y];
    for (const b of here) {
      const st = bandRec(b);
      if (st.beaten) continue;
      const far = roadList.filter(
        c => Math.hypot((c % COLS) * T - sp[0], Math.floor(c / COLS) * T - sp[1]) > 700
      );
      const c = (far.length ? far : roadList)[Math.floor(Math.random() * (far.length || roadList.length))];
      const x = (c % COLS) * T + T / 2,
        y = Math.floor(c / COLS) * T + T / 2;
      crews.push({
        b,
        x,
        y,
        path: null,
        wait: 1 + Math.random() * 2,
        face: 1,
        walk: 0,
        trail: [],
        moving: false,
        clash: null,
        imgs: (b.wizard && chars[b.wizard] ? [chars[b.wizard].sprite] : [])
          .concat(aliveOf(b, st).map(k => (fighters[k] || {}).sprite))
          .filter(Boolean)
          .map(imgOf)
      });
    }
  }
  function crewFoes(b, st) {
    return aliveOf(b, st).map(k => [k, b.level]);
  }
  function updateBands(dt) {
    if (!crews.length) return;
    const B = window.ExploreBands.BAND_RULES,
      now = Date.now();
    // a toll crew is waiting on your answer; walk away and that's an answer
    if (parley && el.say.hidden) {
      const c = parley;
      parley = null;
      toast(cap(c.b.name) + ' take that as a no.');
      bandFight(c);
      return;
    }
    for (const c of crews) {
      const st = bandRec(c.b);
      if (c.clash) {
        // fighting Echoes: stand and trade blows, then settle it
        c.clash.t -= dt * 1000;
        c.moving = false;
        if (c.clash.t <= 0) settleClash(c, st);
        continue;
      }
      if (parley === c) continue;
      const d = Math.hypot(wiz.x - c.x, (wiz.y - c.y) * 1.3);
      const wants = grace <= 0 && !(st.tollUntil > now);
      let tx = null,
        ty = null,
        speed = B.wander;
      if (wants && d < (fxOn('shade') ? B.sight * 0.25 : B.sight)) {
        tx = wiz.x;
        ty = wiz.y;
        speed = B.chase;
        c.path = null;
        st.met = true;
      } else {
        if (!c.path || !c.path.length) {
          c.wait -= dt;
          if (c.wait > 0) {
            c.moving = false;
            continue;
          }
          c.wait = 1.5 + Math.random() * 3;
          const from = roadIdx(c.x, c.y);
          let to = null;
          const prey = actors.filter(a => a.e.el && !a.clash);
          if (prey.length && Math.random() < B.hunt) {
            const p = prey.sort(
              (p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)
            )[0];
            let best = null,
              bd = 1e9;
            for (const r of roadList) {
              const dd = Math.hypot((r % COLS) * T + T / 2 - p.x, Math.floor(r / COLS) * T + T / 2 - p.y);
              if (dd < bd) {
                bd = dd;
                best = r;
              }
            }
            to = best;
          } else {
            const near = roadList.filter(r => {
              const dd = Math.hypot((r % COLS) * T - c.x, Math.floor(r / COLS) * T - c.y);
              return dd > T * 6 && dd < T * 22;
            });
            to = near[Math.floor(Math.random() * near.length)];
          }
          if (roadSet.has(from) && to != null) c.path = roadPath(from, to);
          if (!c.path) {
            const r = roadList[Math.floor(Math.random() * roadList.length)];
            c.x = (r % COLS) * T + T / 2;
            c.y = Math.floor(r / COLS) * T + T / 2;
            continue;
          } // off the streets somehow: back on them
        }
        if (c.path && c.path.length) {
          tx = c.path[0].x;
          ty = c.path[0].y;
          if (Math.hypot(tx - c.x, ty - c.y) < 8) {
            c.path.shift();
            continue;
          }
        }
      }
      if (tx == null) {
        c.moving = false;
        continue;
      }
      const dx = tx - c.x,
        dy = ty - c.y,
        len = Math.hypot(dx, dy) || 1,
        step = speed * dt;
      if (speed === B.chase) {
        if (!blocked(c.x + (dx / len) * step, c.y)) c.x += (dx / len) * step;
        if (!blocked(c.x, c.y + (dy / len) * step)) c.y += (dy / len) * step;
      } else {
        c.x += (dx / len) * Math.min(step, len);
        c.y += (dy / len) * Math.min(step, len);
      }
      c.moving = true;
      c.walk += dt * 6;
      if (Math.abs(dx) > 4) c.face = dx > 0 ? 1 : -1;
      c.trail.unshift({ x: c.x, y: c.y });
      if (c.trail.length > 60) c.trail.pop();
      // they reach you
      if (wants && Math.abs(wiz.x - c.x) < B.touch && Math.abs(wiz.y - c.y) < 20) {
        meetBand(c, st);
        return;
      }
      // they reach an Echo group
      for (const a of actors)
        if (a.e.el && !a.clash && Math.hypot(a.x - c.x, a.y - c.y) < 70) {
          c.clash = a.clash = {
            t: B.clashMs,
            a,
            odds: window.ExploreBands.clashOdds(fighters, chars, c.b, aliveOf(c.b, st), a.e.foes)
          };
          clashes.push({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, t0: performance.now(), c });
          c.path = null;
          if (Math.hypot(wiz.x - a.x, wiz.y - a.y) < 700)
            toast(
              cap(c.b.name) +
                ' fall on ' +
                (a.n > 1 ? 'a pack of' : 'an') +
                ' ' +
                a.e.el +
                ' Echo' +
                (a.n > 1 ? 'es' : '') +
                '!'
            );
          break;
        }
    }
  }
  function settleClash(c, st) {
    const a = c.clash.a,
      win = Math.random() < c.clash.odds,
      close = Math.hypot(wiz.x - c.x, wiz.y - c.y) < 800;
    c.clash = null;
    a.clash = null;
    clashes = clashes.filter(k => k.c !== c);
    if (win) {
      cleared[MAP.id + ':' + a.e.id] = Date.now();
      actors = actors.filter(x => x !== a);
      const got = a.e.foes.reduce((n, [k]) => n + SPILL_YIELD[k.endsWith('_strong') ? 'strong' : 'weak'], 0);
      st.spill[a.e.el] = (st.spill[a.e.el] || 0) + got;
      // the Echoes took someone with them? never the last one standing
      const alive = c.b.members.map((m, i) => i).filter(i => !st.lost.includes(i));
      if (alive.length > 1 && Math.random() < 0.3) {
        st.lost.push(alive[alive.length - 1]);
        c.imgs.pop();
      }
      if (close) toast(cap(c.b.name) + ' break the Echoes and take the spill.');
    } else {
      st.beaten = Date.now();
      crews = crews.filter(x => x !== c);
      if (close) toast('The Echoes tear through ' + c.b.name + '.');
    }
    save();
  }
  function meetBand(c, st) {
    const B = window.ExploreBands.BAND_RULES,
      b = c.b;
    keys.clear();
    target = null;
    st.met = true;
    if (b.mood === 'hostile') {
      toast(b.leader + ': ' + b.shout);
      bandFight(c);
      return;
    }
    const toll = Money.s(B.toll[b.level]),
      spillHave = Object.values(spill).reduce((x, y) => x + y, 0),
      inSpill = Math.max(1, Math.ceil(toll / Money.s(5)));
    parley = c;
    talkFocus = { x: c.x, y: c.y };
    sayFace = b.wizard ? faceSrc(b.wizard) : 'portraits/small/' + b.members[0] + '.jpg';
    showDialog(
      b.leader + ', of ' + b.name,
      dlg('meetBand.the-toll-is', { toll: b.toll, toll2: Money.say(toll) }),
      [
        {
          label: dlg('meetBand.pay', { toll: Money.say(toll) }),
          disabled: purse < toll,
          fn: () => {
            parley = null;
            st.robbed = false;
            purse -= toll;
            st.purse += toll;
            st.tollUntil = Date.now() + B.tollMs;
            toast(dlg('meetBand.they-step-aside-pleasure-doing'));
          }
        },
        {
          label: dlg('meetBand.pay-in-spill', { inSpill }),
          disabled: spillHave < inSpill,
          fn: () => {
            parley = null;
            payInSpill(inSpill, st);
            st.tollUntil = Date.now() + B.tollMs;
            toast(dlg('meetBand.they-weigh-the-crystals-and'));
          }
        },
        {
          label: dlg('meetBand.fight'),
          fn: () => {
            parley = null;
            bandFight(c);
          }
        }
      ]
    );
  }
  function payInSpill(n, st) {
    // the commonest first
    while (n > 0) {
      const k = Object.keys(spill)
        .filter(e => spill[e] > 0)
        .sort((p, q) => spill[q] - spill[p])[0];
      if (!k) break;
      spill[k]--;
      st.spill[k] = (st.spill[k] || 0) + 1;
      n--;
    }
    renderSpill();
  }
  function bandFight(c) {
    const st = bandRec(c.b);
    fight({
      e: {
        band: c.b,
        crew: c,
        id: 'band:' + c.b.id,
        foes: crewFoes(c.b, st),
        wizard: c.b.wizard && chars[c.b.wizard] ? c.b.wizard : null,
        x: c.x,
        y: c.y
      },
      x: c.x,
      y: c.y
    });
  }
  function afterBandFight(a, won) {
    if (won) noteDeed('crew');
    const b = a.e.band,
      st = bandRec(b),
      B = window.ExploreBands.BAND_RULES;
    if (won) {
      purse += st.purse;
      const got = [];
      for (const k in st.spill)
        if (st.spill[k] > 0) {
          spill[k] = (spill[k] || 0) + st.spill[k];
          got.push(st.spill[k] + ' ' + SPILL[k][0]);
        }
      toast('+' + Money.say(st.purse) + (got.length ? ', ' + got.join(', ') : '') + ' from ' + b.name);
      st.beaten = Date.now();
      crews = crews.filter(x => x !== a.e.crew);
      if (b.bandit)
        setTimeout(
          () =>
            earnTopper(
              b.bandit.topper,
              b.bandit.name + ' drops a staff as the crew breaks. The head comes off in your hand'
            ),
          900
        );
    } else {
      const g = Math.floor(purse * B.robPurse);
      purse -= g;
      st.purse += g;
      for (const k in spill) {
        const n = Math.floor(spill[k] * B.robSpill);
        spill[k] -= n;
        st.spill[k] = (st.spill[k] || 0) + n;
      }
      setTimeout(
        () => toast(cap(b.name) + ' went through your pockets' + (g ? ': ' + Money.say(g) + ' gone.' : '.')),
        2600
      );
      st.tollUntil = Date.now() + B.tollMs;
      st.robbed = true; // they've had their fill of you for a while
    }
    renderSpill();
  }
  function drawCrew(c, t) {
    const st = bandState[c.b.id];
    const n = c.imgs.length;
    for (let i = n - 1; i >= 0; i--) {
      // followers trail behind the leader
      const img = c.imgs[i];
      if (!img.complete || !img.naturalWidth) continue;
      const p = i === 0 ? c : c.trail[Math.min(c.trail.length - 1, i * 14)] || c;
      const h = WIZ_H * (i === 0 && c.b.wizard ? 1.0 : 0.96),
        w = (h * img.naturalWidth) / img.naturalHeight,
        bob = c.moving ? Math.abs(Math.sin(c.walk + i)) * 3 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(p.x, p.y - bob);
      if (c.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h, w, h);
      ctx.restore();
    }
    // the crew's colours over the leader, and its name when you're close
    const d = Math.hypot(wiz.x - c.x, wiz.y - c.y);
    ctx.fillStyle = c.b.col;
    ctx.beginPath();
    ctx.moveTo(c.x - 6, c.y - WIZ_H - 14);
    ctx.lineTo(c.x + 6, c.y - WIZ_H - 14);
    ctx.lineTo(c.x, c.y - WIZ_H - 5);
    ctx.fill();
    if (d < 380) {
      ctx.font = '12px Cinzel, serif';
      ctx.textAlign = 'center';
      const label = cap(c.b.name) + (c.b.mood === 'hostile' ? ' ⚔' : '');
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(14,10,30,0.8)';
      ctx.fillRect(c.x - w / 2, c.y - WIZ_H - 34, w, 17);
      ctx.fillStyle = c.b.col;
      ctx.fillText(label, c.x, c.y - WIZ_H - 21);
    }
  }
  // ── Strollers: townsfolk who walk a safe town's streets by day (Wrenford), for bustle ──
  // Peasants (sprites/folk/peasant_*.png, cut by tools/cut_peasants.py) come out of house doors in the
  // morning, wander the streets (roadPath, like the warbands) with the odd stop to look about, and as
  // dusk falls make for the nearest door and go in; at dawn they come out again. They don't block you;
  // pass close and one may greet you (a speech bubble: the map's `greet` lines, else GREET). Count by daylight: STROLL.n × (1 − darkness).
  const STROLL = { n: 16, speed: [34, 48], greetR: 70, greetGap: 9000 };
  const STROLL_SPRITES = ['man_1', 'man_2', 'man_3', 'man_4', 'woman_1', 'woman_2', 'woman_3', 'woman_4'].map(
    k => 'sprites/folk/peasant_' + k + '.png'
  );
  const GREET = dlg.list('GREET.morning'); // a map's own `greet` lines replace these
  // Who walks a map: the peasants, unless its stroll.folk names a crowd here. A dwarf is one of the Delve crew's
  // figures by trade (js/crew_looks.js), each with hair and skin of their own; the Varg are placeholders
  // (js/placeholders.js) that use their real art once it's drawn, till then a stand-in sprite.
  // `h` is their height against a wizard's (dwarves stand as tall as Durin); `w` how common each one is.
  const STROLL_FOLK = {
    dwarf: {
      h: 0.72,
      people: [
        { trade: 'miner', sex: 'm', w: 2 },
        { trade: 'miner', sex: 'f', w: 2 },
        { trade: 'soldier', sex: 'm', w: 1 },
        { trade: 'soldier', sex: 'f', w: 1 },
        { trade: 'smith', sex: 'm', w: 1 },
        { trade: 'smith', sex: 'f', w: 2 },
        { trade: 'mason', sex: 'm', w: 2 },
        { trade: 'farmer', sex: 'f', w: 2 },
        { trade: 'brewer', sex: 'm', w: 1 },
        { trade: 'engraver', sex: 'f', w: 1 },
        // Varg up from Varg's Delve below the hold, a head taller than a man (Hollowmere's Varg stand in)
        { ph: 'am_walk_varg_miner', standIn: 'sprites/folk/hm_furs.png', w: 2, h: 1.1 },
        { ph: 'am_walk_varg_carter', standIn: 'sprites/folk/hm_fish.png', w: 1, h: 1.05 }
      ]
    }
  };
  const strollCrowd = {}; // folk kind → [{src, w}] once ready (prepStrollFolk)
  async function prepStrollFolk(kind) {
    const F = STROLL_FOLK[kind];
    if (!F || strollCrowd[kind]) return;
    const PH = window.Placeholders;
    if (PH) await PH.probe(F.people.filter(p => p.ph).map(p => p.ph)).catch(() => {});
    strollCrowd[kind] = await Promise.all(
      F.people.map(async p => ({
        // a name out of the air: a new crowd each time the game's opened
        src: p.trade
          ? await CrewLooks.url({ trade: p.trade, sex: p.sex, name: p.trade + Math.random() })
          : (PH && PH.real(p.ph)) || p.standIn,
        w: p.w || 1,
        h: p.h || F.h
      }))
    );
  }
  // who walks next: {src, h} (h their height against a wizard's)
  function strollPick() {
    const kind = MAP.stroll && MAP.stroll.folk,
      L = kind && strollCrowd[kind];
    if (!L || !L.length)
      return { src: STROLL_SPRITES[Math.floor(Math.random() * STROLL_SPRITES.length)], h: 1 };
    let q = Math.random() * L.reduce((a, p) => a + p.w, 0);
    for (const p of L) if ((q -= p.w) < 0) return p;
    return L[0];
  }
  // the walkable Delve's crew (js/delve_crew.js): the man or woman of their trade in their own hair and skin
  // (js/crew_looks.js, a promise of an address). A trade with no figure of its own dresses as a mason
  const dwarfSprite = d => CrewLooks.url(CrewLooks.has(d) ? d : Object.assign({}, d, { trade: 'mason' }));
  const crewApi = {
    clock: () => clock,
    dwarfSprite,
    showDialog: (t, x, c) => showDialog(t, x, c),
    mendChoices: () => mendChoices()
  };
  let strollers = [],
    strollT = 0;
  function nearestRoad(x, y) {
    let best = null,
      bd = 1e9;
    for (const r of roadList) {
      const d = Math.hypot((r % COLS) * T + T / 2 - x, Math.floor(r / COLS) * T + T / 2 - y);
      if (d < bd) {
        bd = d;
        best = r;
      }
    }
    return best;
  }
  // strollers walk a safe town's streets, or any map with stroll:{maxX, n} (Hollowmere: only its busy west bank)
  const strolls = () => (MAP.safe || MAP.stroll) && !MAP.interior && !MAP.noStroll;
  const strollMax = () => (MAP.stroll && MAP.stroll.maxX != null ? MAP.stroll.maxX : Infinity);
  const strollN = () => (MAP.stroll && MAP.stroll.n) || STROLL.n;
  let strollRoads = [];
  function strollDoors() {
    const mx = strollMax();
    return doors.filter(d => (!d.spec || !d.spec.fixed) && d.x < mx);
  }
  function newStroller(atDoor) {
    const ds = strollDoors(),
      who = strollPick();
    let x,
      y,
      door = null;
    if (atDoor && ds.length) {
      door = ds[Math.floor(Math.random() * ds.length)];
      x = door.x;
      y = door.y;
    } else {
      const r = strollRoads[Math.floor(Math.random() * strollRoads.length)];
      x = (r % COLS) * T + T / 2 + (Math.random() - 0.5) * 30;
      y = Math.floor(r / COLS) * T + T / 2 + (Math.random() - 0.5) * 20;
    }
    const s = {
      x,
      y,
      img: imgOf(who.src),
      face: Math.random() < 0.5 ? 1 : -1,
      walk: Math.random() * 6,
      moving: false,
      path: null,
      wait: Math.random() * 2,
      speed: STROLL.speed[0] + Math.random() * (STROLL.speed[1] - STROLL.speed[0]),
      h: WIZ_H * who.h * (0.92 + Math.random() * 0.1),
      home: null,
      fade: atDoor ? 0 : 1,
      greet: null,
      greetAt: 0
    };
    if (door) {
      const r = nearestRoad(door.x, door.y);
      s.path = r == null ? null : [{ x: (r % COLS) * T + T / 2, y: Math.floor(r / COLS) * T + T / 2 }];
    }
    return s;
  }
  function spawnStrollers() {
    strollers = [];
    if (!strolls()) return; // (Elfhome has its own people, not Wrenford's peasants)
    roadsOf();
    const mx = strollMax();
    strollRoads = roadList.filter(r => (r % COLS) * T + T / 2 < mx);
    if (!strollRoads.length) return;
    strollDark = darkness();
    const n = strollWant();
    for (let i = 0; i < n; i++) strollers.push(newStroller(false));
  }
  // how many should be out: all by day, none once it's properly dark (indoors by about half past seven,
  // out again from about a quarter to six); the old 1 − darkness left some walking about well into the night
  const strollWant = () => Math.round(strollN() * Math.max(0, Math.min(1, 1 - darkness() * 1.6)));
  const STROLL_HOME_MS = 20000; // one still out this long after being sent home slips away (fades out)
  let strollDark = 0; // darkness when the crowd was last counted: a jump (sleep, a story's clock) recounts at once
  function updateStrollers(dt) {
    if (!strolls() || !strollRoads.length) {
      strollers = [];
      return;
    }
    // how many should be out: fewer as the light goes; the extra ones head home, new ones come out of doors
    if (Math.abs(darkness() - strollDark) > 0.3 && !(FieldB && FieldB.active())) {
      spawnStrollers(); // the clock jumped (a night's sleep, a story's evening): the street as it should be now
      return;
    }
    strollT -= dt;
    if (strollT <= 0) {
      strollT = 1.5 + Math.random() * 2;
      strollDark = darkness();
      const want = strollWant(),
        out = strollers.filter(s => !s.home);
      // everyone over the count heads home at once (one at a time left the street busy long after dark)
      for (let k = out.length - want; k > 0; k--) {
        const s = out.splice(Math.floor(Math.random() * out.length), 1)[0],
          ds = strollDoors();
        s.homeBy = performance.now() + STROLL_HOME_MS;
        s.speed *= 1.3; // hurrying home
        if (ds.length) {
          const d = ds.sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
          s.home = d;
          const from = roadIdx(s.x, s.y),
            to = nearestRoad(d.x, d.y);
          s.path = (roadSet.has(from) && to != null && roadPath(from, to)) || [];
          s.path.push({ x: d.x, y: d.y });
          s.wait = 0;
        } else s.home = { x: s.x, y: s.y };
      }
      if (out.length < want && !(FieldB && FieldB.active())) strollers.push(newStroller(true));
    }
    const now = performance.now();
    for (const s of strollers) {
      if (s.home && now > s.homeBy) {
        s.fade -= dt * 1.5; // too far from a door: slips away down a side lane
        if (s.fade <= 0) s.gone = true;
        continue;
      }
      s.fade = Math.min(1, s.fade + dt * 1.5);
      if (s.greet && now - s.greetAt > 2600) s.greet = null;
      const dw = Math.hypot(wiz.x - s.x, (wiz.y - s.y) * 1.3);
      if (
        !s.greet &&
        dw < STROLL.greetR &&
        now - s.greetAt > STROLL.greetGap &&
        !strollers.some(o => o.greet) &&
        !busy &&
        el.say.hidden &&
        Math.random() < dt * 1.2
      ) {
        const L = MAP.greet && MAP.greet.length ? MAP.greet : GREET;
        s.greet = L[Math.floor(Math.random() * L.length)];
        s.greetAt = now;
        if (!s.moving) s.face = wiz.x > s.x ? 1 : -1;
      }
      if (!s.path || !s.path.length) {
        if (s.home) {
          s.gone = true;
          continue;
        } // in through the door
        s.moving = false;
        s.wait -= dt;
        if (s.wait > 0) continue;
        s.wait = Math.random() < 0.35 ? 2 + Math.random() * 5 : 0.3 + Math.random(); // now and then a longer stop, to look about
        const from = roadIdx(s.x, s.y);
        const near = strollRoads.filter(r => {
          const d = Math.hypot((r % COLS) * T - s.x, Math.floor(r / COLS) * T - s.y);
          return d > T * 4 && d < T * 16;
        });
        const to = near[Math.floor(Math.random() * near.length)];
        s.path = roadSet.has(from) && to != null ? roadPath(from, to) : null;
        if (!s.path) {
          const r = nearestRoad(s.x, s.y);
          s.path = r == null ? [] : [{ x: (r % COLS) * T + T / 2, y: Math.floor(r / COLS) * T + T / 2 }];
        }
        continue;
      }
      const p = s.path[0],
        dx = p.x - s.x,
        dy = p.y - s.y,
        len = Math.hypot(dx, dy);
      if (len < 6) {
        s.path.shift();
        continue;
      }
      const step = Math.min(len, s.speed * dt);
      s.x += (dx / len) * step;
      s.y += (dy / len) * step;
      s.moving = true;
      s.walk += dt * 5;
      if (Math.abs(dx) > 3) s.face = dx > 0 ? 1 : -1;
      if (s.home && s.path.length === 1 && len < 30) s.fade = Math.min(s.fade, len / 30); // stepping indoors
    }
    strollers = strollers.filter(s => !s.gone);
  }
  function drawStroller(s, t) {
    const img = s.img;
    if (!img.complete || !img.naturalWidth) return;
    const h = s.h,
      w = (h * img.naturalWidth) / img.naturalHeight,
      bob = s.moving ? Math.abs(Math.sin(s.walk)) * 2.5 : 0;
    ctx.save();
    ctx.globalAlpha = s.fade;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(s.x, s.y - bob);
    if (s.face < 0) ctx.scale(-1, 1);
    if (s.moving) ctx.rotate(Math.sin(s.walk) * 0.025); // a little sway as they walk
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }
  // greetings are drawn last (over buildings and the night) at a fixed size on screen, not in world
  // pixels: zoomed out on a phone a 9 px world font came out about 5 px and couldn't be read
  const GREET_PX = 15; // the bubble's text size on screen
  function drawGreetings(cw) {
    for (const s of strollers) {
      if (!s.greet || !s.img.naturalWidth) continue;
      const a = Math.max(0, Math.min(1, (2600 - (performance.now() - s.greetAt)) / 400)) * s.fade;
      if (a <= 0) continue;
      const k = 1 / zoom,
        fs = GREET_PX * k; // screen px → world units
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `${fs.toFixed(2)}px Cinzel, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(s.greet).width + 12 * k,
        bh = fs + 10 * k;
      const bx = Math.max(cam.x + tw / 2 + 4 * k, Math.min(cam.x + cw - tw / 2 - 4 * k, s.x)),
        by = Math.max(cam.y + bh + 4 * k, s.y - s.h - 6 * k); // keep it on screen
      ctx.fillStyle = 'rgba(250,240,215,0.95)';
      ctx.strokeStyle = 'rgba(60,40,20,0.85)';
      ctx.lineWidth = 1.5 * k;
      ctx.beginPath();
      ctx.rect(bx - tw / 2, by - bh, tw, bh);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 5 * k, by);
      ctx.lineTo(bx + 5 * k, by);
      ctx.lineTo(bx, by + 6 * k);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2810';
      ctx.fillText(s.greet, bx, by - bh / 2);
      ctx.restore();
    }
  }
  // ── Asking the way: a townsperson's directions leave a gold trail along the streets (js/explore_folk.js guides) ──
  // `way` = {x, y, label, map, until}: the dots follow the streets (a BFS over roadSet from the road tile nearest
  // you to the reached tile nearest the place), then run straight to it; a ring marks it here and on the minimap.
  // It clears when you get there (WAY.reach), leave the map or after WAY.ms.
  const WAY = { ms: 240000, reach: 110, every: 0.8 };
  let way = null,
    wayPath = null,
    wayT = 0;
  function showWay(o) {
    if (!MAP || !o) return;
    way = { x: o.x, y: o.y, label: o.label || '', map: MAP.id, until: performance.now() + WAY.ms };
    wayPath = null;
    wayT = 0;
  }
  // a step between two street tiles counts only if you could walk it: walls and fences stand on some
  // street edges (Founders' Quad's low wall over its path), so sample the way between the tile centres
  let wayEdges = null;
  function wayOpen(c, n) {
    if (!wayEdges || wayEdges.map !== MAP) wayEdges = { map: MAP, ok: new Map() };
    const key = Math.min(c, n) + ':' + Math.max(c, n);
    let v = wayEdges.ok.get(key);
    if (v === undefined) {
      const ax = ((c % COLS) + 0.5) * T,
        ay = (Math.floor(c / COLS) + 0.5) * T,
        bx = ((n % COLS) + 0.5) * T,
        by = (Math.floor(n / COLS) + 0.5) * T;
      v = true;
      for (const f of [0.2, 0.4, 0.6, 0.8])
        if (blocked(ax + (bx - ax) * f, ay + (by - ay) * f + 4)) {
          v = false;
          break;
        }
      wayEdges.ok.set(key, v);
    }
    return v;
  }
  function wayRoute() {
    if (!roadSet) roadsOf();
    if (!roadList.length) return [];
    const from = nearestRoad(wiz.x, wiz.y);
    if (from == null) return [];
    const prev = new Map([[from, -1]]),
      q = [from];
    let best = from,
      bd = 1e9;
    for (let h = 0; h < q.length; h++) {
      const c = q[h],
        x = c % COLS;
      const d = Math.hypot(x * T + T / 2 - way.x, Math.floor(c / COLS) * T + T / 2 - way.y);
      if (d < bd) {
        bd = d;
        best = c;
      }
      for (const n of [c - COLS, c + COLS, x > 0 ? c - 1 : -1, x < COLS - 1 ? c + 1 : -1])
        if (n >= 0 && roadSet.has(n) && !prev.has(n) && wayOpen(c, n)) {
          prev.set(n, c);
          q.push(n);
        }
    }
    const out = [];
    for (let c = best; c !== -1; c = prev.get(c))
      out.unshift({ x: (c % COLS) * T + T / 2, y: Math.floor(c / COLS) * T + T / 2 });
    out.push({ x: way.x, y: way.y });
    return out;
  }
  function updateWay(dt) {
    if (!way) return;
    if (!MAP || MAP.id !== way.map || performance.now() > way.until) {
      way = null;
      wayPath = null;
      return;
    }
    if (Math.hypot(wiz.x - way.x, (wiz.y - way.y) * 1.3) < WAY.reach) {
      toast((way.label ? way.label + ': ' : '') + "you're there.");
      way = null;
      wayPath = null;
      return;
    }
    if ((wayT -= dt) <= 0 || !wayPath) {
      wayT = WAY.every;
      wayPath = wayRoute();
    }
  }
  function drawWay(t) {
    if (!way || !wayPath || wayPath.length < 1) return;
    // dots every GAP px along the route, drifting toward the place; skip the stretch you're already standing on
    const k = Math.max(1, 1 / zoom),
      GAP = 44 * k,
      shift = ((t / 18) * k) % GAP,
      R = 9 * k; // at least this big on screen
    const pts = [{ x: wiz.x, y: wiz.y }].concat(wayPath);
    let acc = -shift;
    ctx.save();
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i],
        len = Math.hypot(b.x - a.x, b.y - a.y);
      if (!len) continue;
      for (; acc < len; acc += GAP) {
        if (acc < 0) continue;
        const x = a.x + ((b.x - a.x) * acc) / len,
          y = a.y + ((b.y - a.y) * acc) / len;
        if (Math.hypot(x - wiz.x, y - wiz.y) < 40) continue;
        if (Math.hypot(x - way.x, y - way.y) < GAP * 0.6) continue;
        const pulse = 0.75 + 0.25 * Math.sin(t / 160 - (x + y) / 40);
        ctx.fillStyle = `rgba(255,200,80,${0.35 * pulse})`;
        ctx.beginPath();
        ctx.ellipse(x, y, R * 1.9, R * 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(60,35,0,0.6)';
        ctx.beginPath();
        ctx.ellipse(x, y + 1, R + 1.5, R * 0.6 + 1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,205,70,${pulse})`;
        ctx.beginPath();
        ctx.ellipse(x, y, R, R * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,250,215,${pulse})`;
        ctx.beginPath();
        ctx.ellipse(x, y - R * 0.1, R * 0.45, R * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      acc -= len;
    }
    const r = (18 + Math.sin(t / 200) * 4) * k;
    ctx.strokeStyle = 'rgba(255,214,102,0.95)';
    ctx.lineWidth = 3 * k;
    ctx.beginPath();
    ctx.ellipse(way.x, way.y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function drawClashes(t) {
    // a crew and Echoes trading blows: sparks and steel
    for (const k of clashes) {
      const e = (t - k.t0) / 1000;
      for (let i = 0; i < 6; i++) {
        const a = e * 7 + i * 1.05,
          r = 10 + ((e * 40 + i * 13) % 26);
        ctx.fillStyle = i % 2 ? 'rgba(255,230,160,0.9)' : 'rgba(255,140,60,0.8)';
        ctx.fillRect(k.x + Math.cos(a) * r, k.y - 30 + Math.sin(a) * r * 0.6, 3, 3);
      }
      if (Math.floor(e * 3) % 2 === 0) {
        ctx.font = 'bold 14px Cinzel, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe0a0';
        ctx.fillText('⚔', k.x, k.y - 60);
      }
    }
  }
  function drawEcho(a, t) {
    const img = a.img;
    if (!img.complete || !img.naturalWidth) return;
    const h = WIZ_H * (a.e.little ? KID_ECHO.size : a.strong ? 1.35 : a.h || 1.0),
      w = (h * img.naturalWidth) / img.naturalHeight;
    const bob = a.moving ? Math.abs(Math.sin(a.walk)) * 3 : Math.sin(t / 500 + a.e.x) * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(a.x, a.y - 2, w * 0.32, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(a.x, a.y - bob);
    if (a.face < 0) ctx.scale(-1, 1);
    ctx.globalAlpha = a.e.el ? 0.88 + 0.12 * Math.sin(t / 180 + a.e.y) : 1; // Echoes flicker, a little
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
    if (a.n > 1) {
      // how many in the group
      ctx.font = 'bold 13px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(14,10,30,0.8)';
      ctx.fillRect(a.x + w * 0.25, a.y - h - 4, 22, 17);
      ctx.fillStyle = a.e.el ? SPILL[a.e.el][1] : '#ff8060';
      ctx.fillText('×' + a.n, a.x + w * 0.25 + 11, a.y - h + 9);
    }
  }
  // the battle backdrop (backgrounds/<name>.jpg) for a fight here: a story room's own, else the place's
  // (a room fights on its town's ground), Wrenford's by the time of day; anywhere else the ruined streets
  const ARENA_ROOMS = {
    undercroft: 'wren_undercroft',
    undercroft2: 'wren_orrery',
    lectures: 'wren_schools',
    library: 'library',
    remnant: 'library',
    cabinet: 'library'
  };
  const ARENA_MAPS = {
    xangar_pit: 'arena', // the Xangar pit (the user's painting)
    hollowmere: 'hollowmere',
    gilden: 'gilden', // the user's painting of the Long Quay at dusk
    corvanthe_road: 'road',
    elfhome: 'forest',
    anvilmoot: 'anvilmoot', // the user's painting of the Great Gate and the badger pens
    spirewatch: 'spirewatch',
    conductory: 'spirewatch',
    collegium: 'collegium',
    old_schools: 'collegium',
    cindergate: 'cindergate',
    crucible: 'cindergate',
    heights: 'heights',
    drift: 'heights',
    drowned_quarter: 'drowned',
    sunken_harbour: 'drowned',
    quarry_ward: 'quarry',
    deep_cut: 'quarry',
    frostmarket: 'frost',
    winter_fair: 'frost',
    gloamside: 'gloam',
    necropolis: 'gloam'
  };
  function arenaHere() {
    if (MAP.interior && ARENA_ROOMS[MAP.type]) return ARENA_ROOMS[MAP.type];
    const id = MAP.id.startsWith('room:') ? MAP.id.slice(5).split('#')[0] : MAP.id;
    if (id === 'wrenford') return darkness() > 0.5 ? 'wren_quad' : 'wren_schools';
    if (id.startsWith('wood:')) return 'forest';
    // a backdrop still standing in (js/placeholders.js) gives way once its own painting is in
    return (window.Placeholders && Placeholders.arena(id)) || ARENA_MAPS[id] || 'ruins';
  }
  // walk into an Echo, a crew or a little explorer's boxer: it's fought where it stands, on the battlescape,
  // outdoors or in a room (fieldFight; the rollout's phases 1 and 3, docs/field-rollout-plan.md); the battle
  // screen below is the fallback when a field fight can't start, and comes back here (afterFight)
  function fight(a) {
    if (FieldB && !a.onScreen) return fieldFight(a);
    if (busy || typeof window.startExploreBattle !== 'function') return;
    if (tired() && !(arguments[0] && arguments[0].fists))
      toast('Too tired to cast: you fight with your fists.');
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    const foes = (a.e.wizard ? [{ key: a.e.wizard, wizard: true }] : []).concat(
      a.e.foes.map(([key, level]) => ({ key, level }))
    );
    const fighting = fitAllies();
    const text = a.e.band
      ? {
          winTitle: cap(a.e.band.name) + ' Broken',
          win: a.e.band.beaten + ' They scatter, leaving their purse and their haul.'
        }
      : a.e.party
        ? {
            winTitle: 'The Crew Breaks',
            win: 'They scatter into the dark streets, leaving their takings behind.'
          }
        : null;
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      syncMusic();
      const key = wizKeys[wizIdx];
      if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
      window.startExploreBattle({
        wizKey: key,
        foes,
        hp: hpOf(key),
        fists: tired(),
        easy: isKid(),
        ...beltSeat(null),
        allies: fighting.map(x => ({
          key: bodyKey(x),
          fav: x.fav,
          ...(coatOf(x) || {}),
          level: x.level,
          name: x.name,
          hp: x.hp,
          guards: x.guards,
          armourBroken: x.armourBroken,
          basics: basicsOf(x),
          tech: x.tech || null, // the weapon technique you chose for them (techChoice)
          spent: x.spent,
          wizard: x.wizard,
          known: allyKnownFor(x),
          comp: isCompanion(x),
          ...beltSeat(x),
          grow: isCompanion(x) ? x.level || 0 : 0
        })),
        text,
        arena: arenaHere(),
        onEnd: (won, low, allyHp, info, allyGuards, allyArmour, allySpent) =>
          afterFight(a, won, low, key, fighting, allyHp, allyGuards, allyArmour, allySpent)
      });
    });
  }
  // ── Field battles (trial, js/field_battle.js): the fight plays out here on the map, with everyone nearby ──
  // Every fight that breaks out on the map is fought there (fieldFight), with everyone near it joining in.
  // Test → ⚔ Battle in the Streets opens a set piece on Hollowmere's east bank (startFieldTrial).
  const FieldB = window.FieldBattle;
  // tiles: groups on the city maps stand 6–8 tiles apart, so only those that have wandered together join
  // (at 8, a Cindergate fight averaged 3.4 Echoes, up to 7, against the 2 the battle screen was tuned for)
  const FIELD_JOIN = 6;
  const FIELD_SLOT = 'wd-field-slot'; // the trial reuses one save slot instead of making a new one each time
  // something that stops a line of sight: a house, a wall, a big prop (water and the map's edge don't)
  function solid(x, y) {
    const b = { x: x - 3, y: y - 3, w: 6, h: 6 };
    for (const c of boxes) if (!c.low && overlap(b, c)) return true;
    for (const c of MAP.blocks || []) if (overlap(b, c)) return true;
    return false;
  }
  let heroAt = null; // where the hero stood in a field battle, while they're down (drawn by the battle)
  const fieldApi = {
    // Lead or Trust, remembered per companion between fights
    setLead(k, on) {
      if (on) leading[k] = true;
      else delete leading[k];
    },
    get T() {
      return T;
    },
    WIZ_H,
    map: () => ({ cols: COLS, rows: ROWS, id: MAP.id }),
    // townsfolk standing about keep their tiles: nobody fights through them
    blocked: (x, y) =>
      blocked(x, y) || npcs.some(n => present(n) && Math.abs(n.x - x) < T / 2 && Math.abs(n.y - y) < T / 2),
    solid: (x, y) => solid(x, y),
    img: src => imgOf(src),
    // a map piece drawn flat, centred on (x, y) and w wide, if its sheet is here (the Greatspine's trap-plates)
    piece: (c, kind, x, y, w) => {
      const q = rects[kind],
        A = q && atlases[q[4]];
      if (!A) return false;
      const h = (q[3] * w) / q[2];
      c.drawImage(A, q[0], q[1], q[2], q[3], x - w / 2, y - h / 2, w, h);
      return true;
    },
    heroSprite: () => chars[wizKeys[wizIdx]].sprite,
    homeElem: () => hero && hero.elem,
    root: () => el.root,
    scene: s => setScene(s),
    dialog: (t, x) => showDialog(t, x),
    toast: m => toast(m),
    ctx: () => ctx, // the duel draws its fighters and effects straight onto the map's canvas
    placeHero: p => {
      if (p) {
        wiz.hidden = !!p.hide; // the battle draws the hero itself (the duel's drawWiz)
        heroAt = { x: p.x, y: p.y };
        wiz.x = p.x;
        wiz.y = p.y;
        wiz.face = p.face;
        wiz.moving = !!p.moving;
        if (p.moving) wiz.walk += 0.35;
      } else wiz.x = -9999; // down: the battle draws the fallen hero
    }
  };
  if (FieldB) FieldB.attach(fieldApi);
  // the hero's seat: what they know (too tired: fists only)
  function fieldHero(tx, ty) {
    const key = wizKeys[wizIdx];
    if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
    const u = { key, hero: true, team: 'A', hp: hpOf(key), tx, ty, ...beltSeat(null) };
    if (tired()) u.known = { glyphs: [], elems: [], cats: [], rings: 1, skin: false };
    return u;
  }
  const tileOf = (x, y) => ({ tx: Math.floor(x / T), ty: Math.floor(y / T) });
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
  // ── The Front Lines (js/front_lines.js): Test → ⚔ The Front Lines opens Explore on its own save slot on the
  // Tusk March, and the campaign runs its skirmishes as field battles through frontFight ──
  const FRONT_SLOT = 'wd-front-slot';
  const FRONT_MAPS = /^(tusk_|hallow_|spine_)/; // the campaign's zones (js/front_lines.js ZONES)
  let frontMode = false;
  function frontFight(o) {
    const key = wizKeys[wizIdx];
    fieldStart(
      Object.assign({}, o, {
        onEnd: res => {
          wiz.hidden = false;
          exitArmed = false;
          if (wiz.x < 0 && heroAt) {
            wiz.x = heroAt.x;
            wiz.y = heroAt.y;
          }
          if (res.aborted) vit[key] = Math.max(1, Math.round(res.heroHp));
          else
            vit[key] = res.won
              ? Math.max(1, Math.round(res.heroHp))
              : Math.max(1, Math.round(maxHp(key) * 0.25));
          if (res.aborted !== 'failed' && res.aborted !== 'left') settleAllies(res); // your companions' wounds
          renderHp();
          syncMusic();
          save();
          o.onEnd && o.onEnd(res);
        },
        fallback: () => {
          toast("The skirmish couldn't be fought here.");
          o.onEnd && o.onEnd({ won: false, aborted: 'failed', heroHp: hpOf(key), units: [] });
        }
      })
    );
  }
  async function startFront() {
    if (!window.FrontLines || !FieldB) return;
    frontMode = true;
    try {
      localStorage.setItem(FRONT_SLOT, saveKey);
    } catch (e) {}
    if (!MAP || !MAP.id.startsWith('tusk_')) await enterMap('tusk_mire', 'camp'); // FrontLines moves on to the front's zone
    window.FrontLines.begin(
      Object.assign(Object.create(folkApi), {
        fieldHero: (tx, ty) => fieldHero(tx, ty),
        fight: o => frontFight(o),
        root: () => el.root
      })
    );
  }
  // ── Test → 🎬 Cutscenes: watch any of the lecturers' second-errand cutscenes on demand ──
  // (its own save slot, a random graduate the first time; ExploreColleges.preview sets up the errand)
  const CUT_SLOT = 'wd-cut-slot';
  const PIT_SLOT = 'wd-pit-slot'; // Test → 🪓 Walk the Pit reuses one save slot too
  // ── Test → 🌿 The Briar: a kept year in song (maps/trial/briar.json) nine days after the Briar came, to walk ──
  const BRIAR_SLOT = 'wd-briar-slot';
  async function briarTrial() {
    if (!Briar_) return;
    if (!(quests.forest && quests.forest.canon) || !Briar_.stateOf(folkApi)) {
      const c = await (await fetch('maps/trial/briar.json', NC)).json();
      Object.assign((quests.forest = quests.forest || {}), { asked: true, canon: c });
      if (!quests.forest.S) quests.forest.S = { over: 'song' }; // the year is done, whoever asks
      if (!allies.some(a => a.key === 'sylvara'))
        folkApi.addAlly({ key: 'sylvara', wizard: true, name: 'Sylvara' });
      if (!allies.some(a => a.key === 'durin'))
        folkApi.addAlly({ key: 'durin', wizard: true, name: 'Durin' });
      Briar_.begin(folkApi);
      Briar_.run(folkApi, 9 * 1440, false);
    }
    if (!inWood()) await enterMap('elfhome', 'centre');
    Briar_.trial(folkApi);
  }
  // ── Test → 📕 The Ledger of Grudges: a finished hold (maps/trial/hold.json) and a grown Durin, to start his
  // quest anywhere ──
  const LEDGER_SLOT = 'wd-ledger-slot';
  async function ledgerTrial() {
    if (!window.DurinQuest) return;
    if (!(quests.mine && quests.mine.canon)) {
      const c = await (await fetch('maps/trial/hold.json', NC)).json();
      Object.assign((quests.mine = quests.mine || {}), { asked: true, canon: c });
      for (const [key, name] of [
        ['durin', 'Durin'],
        ['sylvara', 'Sylvara']
      ])
        if (!allies.some(a => a.key === key)) folkApi.addAlly({ key, wizard: true, name });
      regard.durin = Math.max(3, regardOf('durin'));
    }
    if (!MAP || MAP.id !== 'anvilmoot') await enterMap('anvilmoot', 'gate');
    DurinQuest.trial(folkApi);
  }
  const CUT_ELEMS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
  const cutGo = {
    map: async id => {
      if (!MAP || MAP.id !== id) await enterMap(id);
      return !!MAP && MAP.id === id;
    },
    door: async tail => {
      if (!(await cutGo.map('wrenford'))) return false;
      const dr = doors.find(d => d.spec && String(d.spec.id).endsWith(tail));
      if (!dr) return false;
      roomSpec = Object.assign({}, dr.spec);
      await enterMap(roomSpec.id, 'door');
      await new Promise(r => setTimeout(r, 900)); // the room's people take their places
      return !!MAP && MAP.id === roomSpec.id;
    },
    clear: () => {
      actors.length = 0;
      crews.length = 0;
    },
    stand: (x, y) => {
      if (!blocked(x, y)) {
        wiz.x = x;
        wiz.y = y;
      }
      target = null;
    }
  };
  function cutsceneViewer() {
    const C = window.ExploreColleges;
    if (!C || !C.preview) return;
    sayFace = null;
    showDialog(
      '🎬 Cutscenes',
      "Pick a lecturer's second errand to watch its cutscenes. Nothing here touches a real game.",
      CUT_ELEMS.map(e => ({
        label: cap(e) + ': ' + C.ERRANDS2[e].name,
        fn: () => cutsceneKinds(e)
      })).concat([{ label: 'Close', fn: () => {} }])
    );
  }
  function cutsceneKinds(e) {
    const C = window.ExploreColleges,
      R = C.ERRANDS2[e];
    const play = kind => async () => {
      try {
        await C.preview(folkApi, cutGo, e, kind);
      } catch (err) {
        console.error(err);
        toast("That cutscene couldn't play: " + ((err && err.message) || err));
      }
      cutsceneKinds(e);
    };
    const kinds = [
      { label: '1 · Intro (entering the district)', fn: play('intro') },
      { label: '2 · Payoff' + (e === 'ice' ? ' (paid)' : ''), fn: play('payoff') }
    ];
    if (e === 'ice') kinds.push({ label: '2 · Payoff (stolen)', fn: play('stolen') });
    kinds.push(
      { label: '3 · Hand-in (Wrenford)', fn: play('handin') },
      { label: '◀ Other errands', fn: cutsceneViewer }
    );
    sayFace = null;
    showDialog('🎬 ' + R.name, R.where ? cap(R.where) + '.' : '', kinds);
  }
  // the set piece: Hollowmere's east bank. Echoes come down the lane from the north, the Ashwell crew up from
  // the docks, and you're on the street with two of the Watch and Sylvara, who happened to be passing
  async function startFieldTrial() {
    if (!FieldB || FieldB.active()) return;
    if (!MAP || MAP.id !== 'hollowmere') await enterMap('hollowmere', 'east');
    const key = wizKeys[wizIdx];
    vit[key] = maxHp(key);
    renderHp();
    const units = [
      fieldHero(43, 17),
      { key: 'soldier', level: 1, team: 'A', name: 'Sergeant Pell', tx: 42, ty: 16 },
      { key: 'archer', level: 1, team: 'A', name: 'Watchwoman Ivy', tx: 44, ty: 16 },
      { key: 'sylvara', wizard: true, team: 'A', tx: 44, ty: 18 },
      { key: 'echo_fire_weak', level: 1, team: 'B', name: 'Ember Apprentice', tx: 39, ty: 13 },
      { key: 'echo_fire_weak', level: 1, team: 'B', name: 'Ember Journeyman', tx: 40, ty: 12 },
      { key: 'echo_earth_strong', level: 0, team: 'B', tx: 39, ty: 11 },
      { key: 'halberdier', level: 1, team: 'C', name: 'Ashwell Bravo', tx: 35, ty: 16 },
      { key: 'archer', level: 1, team: 'C', name: 'Ashwell Bowman', tx: 34, ty: 17 },
      { key: 'zakkit', wizard: true, team: 'C', name: 'Zakkit, hired', tx: 35, ty: 18 }
    ];
    fieldStart({
      title: 'Battle in the Streets',
      intro:
        'Echoes down the lane, the Ashwell crew up from the docks, and you with the Watch and Sylvara. Three sides: everyone else is a foe.',
      units,
      cx: 39,
      cy: 15,
      onEnd: res => {
        fieldEnd(res, []);
      }
    });
  }
  function afterFight(a, won, low, key, fighting, allyHp, allyGuards, allyArmour, allySpent) {
    el.root.classList.add('active');
    running = true;
    busy = false;
    resize();
    syncMusic();
    navGrid = null; // the door may have just opened
    addTime(20); // a fight takes a while
    if (isKid())
      vit[key] = maxHp(key); // a little explorer keeps no wounds
    else if (won && low <= 0)
      vit[key] = Math.max(1, Math.round(maxHp(key) * 0.25)); // struck down, but your side won
    else if (won) vit[key] = Math.max(1, Math.round(Math.min(isFinite(low) ? low : hpOf(key), hpOf(key))));
    else vit[key] = Math.max(1, Math.round(maxHp(key) * 0.25));
    renderHp();
    // allies who fought: they keep their wounds; the fallen are gone
    (allyHp || []).forEach((hp, i) => {
      const al = fighting[i];
      if (!al) return;
      settleGuards(al, (allyGuards || [])[i]);
      if (hp > 0) settleArmour(al, (allyArmour || [])[i]);
      if ((allySpent || [])[i]) al.spent = true;
      if (hp <= 0) allyFalls(al);
      else al.hp = hp;
    });
    if (won)
      growAllies(
        fighting.filter((al, i) => allyHp && allyHp[i] != null),
        Math.max(0, ...(a.e.foes || []).map(f => f[1] || 0), a.e.wizard ? 1 : 0)
      );
    if (a.e.band) {
      afterBandFight(a, won);
    }
    if (won && a.e.incident) {
      actors = actors.filter(x => x !== a);
      a.e.onWin && a.e.onWin();
      grace = ECHO.grace;
    } else if (won && a.e.band) {
      grace = ECHO.grace;
    } else if (won && a.e.party) {
      roomState().done = true;
      actors = actors.filter(x => x !== a);
      purse += (MAP.ev || {}).purse || 0;
      toast('+' + Money.say((MAP.ev || {}).purse || 0) + ' from their packs');
      grace = ECHO.grace;
    } else if (won && a.e.kid) {
      cleared[MAP.id + ':' + a.e.id] = Date.now();
      actors = actors.filter(x => x !== a);
      purse += KID_BOXER_PAY;
      toast('⚔️ The ruffian is knocked down! +' + Money.say(KID_BOXER_PAY));
      grace = ECHO.grace;
    } else if (won) {
      cleared[MAP.id + ':' + a.e.id] = Date.now();
      actors = actors.filter(x => x !== a);
      const got = a.e.foes.reduce((n, [k]) => n + SPILL_YIELD[k.endsWith('_strong') ? 'strong' : 'weak'], 0);
      spill[a.e.el] = (spill[a.e.el] || 0) + got;
      toast('+' + got + ' ' + SPILL[a.e.el][0]);
      grace = ECHO.grace;
    } else {
      const p = MAP.spawns.gate || MAP.spawns.start || Object.values(MAP.spawns)[0];
      wiz.x = p[0];
      wiz.y = p[1];
      if (MAP.interior) setTimeout(() => takeExit({ to: 'out' }), 50); // thrown out into the street
      a.x = a.e.x;
      a.y = a.e.y;
      a.tx = a.x;
      a.ty = a.y;
      toast(
        isKid()
          ? 'Phew! You hop back up, good as new. Try again!'
          : 'You come to, singed and aching, with a quarter of your strength. Find somewhere to rest.'
      );
      grace = ECHO.grace * 2;
    }
    if (Year && !isKid())
      Year.afterFight(folkApi, {
        won,
        party: !!a.e.party,
        incident: a.e.incident || null,
        map: MAP.id,
        type: MAP.type
      });
    renderSpill();
    save();
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function renderHp() {
    if (!el.hp || !chars) return;
    fullDressed();
    const key = wizKeys[wizIdx],
      hp = hpOf(key),
      mx = maxHp(key),
      f = hp / mx;
    el.hp.querySelector('i').style.width = Math.round(f * 100) + '%';
    el.hp.querySelector('i').style.background = f > 0.6 ? '#4caf50' : f > 0.3 ? '#e0a030' : '#d04040';
    el.hp.querySelector('b').textContent = hp + '/' + mx;
    // a remedy at work: a faint green ghost of what it still has to mend
    const m = mending[key],
      ghost = el.hp.querySelector('u');
    if (ghost) ghost.style.width = Math.round(Math.min(1, (hp + mendLeft(m)) / mx) * 100) + '%';
    el.hp.title =
      'HP ' +
      hp +
      ' of ' +
      mx +
      (!mendDone(m)
        ? ': a ' +
          m.name.toLowerCase() +
          ' is mending ' +
          mendLeft(m) +
          ' more over about ' +
          mendHours(m) +
          ' h'
        : hp < mx
          ? ": rest at the Wren's Nest in Wrenford, the Drowned Crow in Hollowmere, or a gleaner camp"
          : '');
  }
  function renderClock() {
    if (!el.night) return;
    const d = darkness();
    const SUN = '\u2600\uFE0E',
      MOON = '\u263E\uFE0E'; // text forms, never emoji
    el.night.textContent =
      lightMode === 'day'
        ? SUN + ' Day'
        : lightMode === 'night'
          ? MOON + ' Night'
          : (d > 0.5 ? MOON : d > 0 ? '\u25D0' : SUN) + ' ' + clockLabel();
  }
  function renderSpill() {
    // The top bar's carry chip is gone (the user's call): coins, spill and potions are in the satchel only.
    if (el.spill) el.spill.hidden = true;
  }

  // ═══ DOORS AND ROOMS ═══════════════════════════════════════════════
  // Every house front, tavern, chapel and the like can be entered (js/explore_rooms.js builds the room
  // from its seed). Some are always the same place (FIXED_DOORS).
  const DOOR_BASES = [
    'house1',
    'house2',
    'house3',
    'house4',
    'house5',
    'house6',
    'tavern',
    'chapel',
    'hall',
    'temple',
    'townhouse',
    'forge',
    'tiltedHouse',
    'sunkHouse',
    'mausoleum',
    'tower',
    'tomb',
    'tombGrand',
    'spireTower',
    'foundry',
    'palace',
    'warehouse',
    'gdHouse1',
    'gdHouse2',
    'gdHouse3',
    'gdHouse4',
    'gdHouse5',
    'countingHouse',
    'exchange',
    'customsHouse',
    'guildhall'
  ];
  const FIXED_LABEL = {
    safehouse: "Enter the Gleaners' Rest",
    inn: 'Enter the Drowned Crow',
    library: 'Enter the Collegium Library',
    wrenInn: "Enter the Wren's Nest",
    remnant: 'Enter the Remnant Library',
    lab: 'Enter the Warded Laboratory',
    lectures: 'Enter the Examination Schools',
    tutorRooms: "Up Staircase III (Dr Penhallow's rooms)",
    wenna: "Knock at Wenna's Bakehouse",
    lamplighter: "Knock at the Lamplighter's House",
    pennywater: "Mrs Ottery's Lodgings",
    thaneHall: 'Enter the Great Gate'
  };
  // Corvanthe: its sectors, its inner districts and their rooms (a room's map has `city`)
  const inCorvanthe = () =>
    !!MAP &&
    (CITY_MAPS.includes(MAP.id) ||
      !!MAP.city ||
      CITY_MAPS.includes(
        String(MAP.id)
          .replace(/^room:/, '')
          .split(/[#/]/)[0]
      ));
  const CITY_MAPS = [
    'cindergate',
    'heights',
    'spirewatch',
    'collegium',
    'drowned_quarter',
    'quarry_ward',
    'frostmarket',
    'gloamside'
  ];
  const wayInnName = () => {
    const I = window.ExploreRoad && ExploreRoad.INNS[MAP.wayside];
    return I ? I.inn : 'the Inn';
  };
  function findDoors() {
    doors = [];
    if (MAP.interior) return;
    const bases = MAP.safe ? DOOR_BASES.concat('watchTower') : DOOR_BASES; // a safe town's towers have doors too
    const fronts = objs.filter(
      o => !o.decal && bases.includes(P.doorBase(o.kind)) && !(kidCity() && KID_SWAP[P.doorBase(o.kind)])
    );
    const fixed = {};
    const nearestTo = (x, y, test) =>
      fronts.filter(test).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    const tav = fronts.find(o => o.lore === 'tavern');
    if (MAP.id === 'hollowmere' && tav) fixed[tav.id] = 'inn';
    if (MAP.id === 'cindergate' && tav) fixed[tav.id] = 'safehouse';
    if (MAP.wayside && tav) fixed[tav.id] = 'wayInn'; // a wayside inn's taproom (js/explore_road.js)
    if (MAP.id === 'cindergate') {
      const w = nearestTo(28 * T, 38 * T, o => /^house/.test(o.kind) && o !== tav);
      if (w) fixed[w.id] = 'wenna';
    }
    if (MAP.id === 'collegium') {
      const h = fronts.find(o => P.doorBase(o.kind) === 'hall');
      if (h) fixed[h.id] = 'library';
    }
    if (MAP.id === 'wrenford')
      for (const o of fronts) {
        const f = { inn: 'wrenInn', library: 'remnant', lab: 'lab' }[o.lore];
        if (f) fixed[o.id] = f;
      }
    if (MAP.id === 'drowned_quarter') {
      // Mrs Ottery's lodgings on Pennywater Row, by the old harbour: the house nearest the lower jetty
      // (The Slow Way, js/explore_clemency.js)
      const j = objs.filter(o => /^jetty/.test(o.kind)).sort((a, b) => b.y - a.y)[0],
        h = j && nearestTo(j.x, j.y, o => /^house/.test(o.kind));
      if (h) fixed[h.id] = 'pennywater';
    }
    if (MAP.id === 'gloamside') {
      const sp = MAP.spawns.west || [0, 0],
        l = nearestTo(sp[0], sp[1], o => /^house/.test(o.kind));
      if (l) fixed[l.id] = 'lamplighter';
    }
    const els = {};
    for (const e of MAP.echoes || []) els[e.el] = (els[e.el] || 0) + 1;
    const el = Object.keys(els).sort((a, b) => els[b] - els[a])[0] || 'fire';
    if (MAP.id === 'wrenford')
      for (const o of fronts) {
        if (o.lore === 'schools') fixed[o.id] = 'lectures';
      }
    objs = objs.filter(o => !o.yearDoor);
    bridges = bridges.filter(o => !o.yearDoor);
    if (Year)
      for (const d of isKid()
        ? []
        : Year.doors(folkApi).concat(window.ExploreColleges ? ExploreColleges.doors(folkApi) : [])) {
        const mark = {
          kind: 'trapdoor',
          x: d.x,
          y: d.y - 6,
          id: 'yd:' + d.id,
          decal: true,
          fb: [],
          scale: d.scale || 0.45, // big enough to spot from across a square
          yearDoor: true
        };
        if (rects.trapdoor && !d.noMark) {
          loadAtlas(rects.trapdoor[4]); // its sheet isn't one the map itself uses, so it was never drawn
          objs.push(mark);
          bridges.push(mark);
        }
        doors.push({
          x: d.x,
          y: d.y,
          label: d.label,
          spec: {
            id: 'room:' + MAP.id + '#' + d.id,
            base: 'crypt',
            outside: { map: MAP.id, x: d.x, y: d.y - 8 },
            el: d.el || 'dark',
            depth: 0,
            city: false,
            ruined: false,
            fixed: d.type,
            ev: d.ev || null,
            label: d.name,
            wizards: [],
            safe: true
          }
        });
      }
    // a town's hand-made houses, each with its own people (js/town_houses.js)
    const homes = window.TownHouses ? TownHouses.doors(folkApi, objs) : [];
    doors.push(...homes);
    // Anvilmoot's Great Gate, open once the hold calls you Welcome (js/explore_badgers.js): the Thane's hall
    const gate = MAP.id === 'anvilmoot' && objs.find(o => o.kind === 'amGreatGate');
    if (gate && window.ExploreBadgers && ExploreBadgers.hallOpen(folkApi))
      doors.push({
        x: gate.x,
        y: gate.y + 14,
        obj: gate,
        label: FIXED_LABEL.thaneHall,
        spec: {
          id: 'room:anvilmoot#hall',
          base: 'hall',
          outside: { map: MAP.id, x: gate.x, y: gate.y + 46 },
          el: 'earth',
          depth: 0,
          city: false,
          ruined: false,
          fixed: 'thaneHall',
          wizards: [],
          safe: true
        }
      });
    for (const o of fronts) {
      if (homes.some(d => d.obj === o)) continue;
      const shut = window.TownHouses && TownHouses.knock(MAP.id, o);
      if (shut) {
        doors.push({ x: o.x, y: o.y + 14, obj: o, label: shut.label, shut: shut.text });
        continue;
      }
      // Gilden's Salt Purse is a tavern inside whatever house it's drawn as
      const base = o.lore === 'saltpurse' ? 'tavern' : P.doorBase(o.kind),
        f = fixed[o.id];
      // how near the Wound: by height on the map, within the map's own range (an inner district's is 0.55–1)
      const dr = MAP.depth || [0, 1],
        depth = dr[0] + (dr[1] - dr[0]) * Math.max(0, Math.min(1, (1 - o.y / WORLD_H) * 1.15 - 0.12));
      const ruined =
        /_(burnt|char)$/.test(o.kind) || ['house5', 'house6', 'tiltedHouse', 'sunkHouse'].includes(base);
      const spec = {
        id: 'room:' + MAP.id + '#' + o.id,
        base,
        outside: { map: MAP.id, x: o.x, y: o.y + 6 },
        el,
        depth,
        city: CITY_MAPS.includes(MAP.id) || !!MAP.city,
        ruined,
        fixed: f || null,
        wizards: wizKeys.filter(k => k !== 'hero'),
        safe: !!MAP.safe
      };
      if (kidCity()) {
        spec.ruined = false;
        if (!f) spec.ev = kidRoomEv(spec.id, el);
      }
      const innName = f === 'wayInn' ? wayInnName() : null;
      if (innName) spec.label = innName;
      const label = innName
        ? 'Enter ' + innName
        : f
          ? FIXED_LABEL[f]
          : o.lore === 'saltpurse'
            ? 'Enter the Salt Purse'
            : 'Enter';
      doors.push({ x: o.x, y: o.y + 14, spec, obj: o, label });
    }
  }
  // a room's stair (js/explore_rooms.js: the Remnant Library's up to the Geological Cabinet): the floor
  // above is a room of its own, built from a spec that keeps the one below, so the way down and a load find it
  function climb(dir) {
    if (busy || !roomSpec) return;
    const was = roomSpec;
    if (dir === 'up')
      roomSpec = Object.assign({}, roomSpec, {
        id: roomSpec.id + '/up',
        fixed: 'cabinet',
        label: null,
        below: roomSpec
      });
    else if (roomSpec.below) roomSpec = roomSpec.below;
    else return;
    const want = roomSpec;
    // if the floor couldn't be built, stay on this one: a save must never pair this room with the other's spec
    enterMap(want.id, dir === 'up' ? 'door' : 'stairs').then(() => {
      if (roomSpec === want && (!MAP || MAP.id !== want.id)) roomSpec = was;
    });
  }
  function enterDoor(dr) {
    if (dr.shut) return showDialog('A Shut Door', dr.shut); // it only answers (js/town_houses.js, knock)
    roomSpec = Object.assign({}, dr.spec, {
      wizards: Object.keys(chars).filter(k => k.startsWith('rogue_'))
    }); // a rival crew in a room is led by a bandit mage
    enterMap(roomSpec.id, 'door').then(() => {
      grace = 1.5;
    });
  }
  function roomState() {
    return rooms[MAP.id] || (rooms[MAP.id] = {});
  }
  function removeObj(o) {
    objs = objs.filter(x => x !== o);
    boxes = boxes.filter(b => !o.lb || !o.lb.includes(b));
  }
  // a room's state: what you already took, who you already met
  function applyRoomState() {
    if (!MAP.interior) return;
    const st = roomState();
    if (st.done) {
      objs.filter(o => o.lore === 'ev').forEach(removeObj);
      npcs.forEach(n => {
        if (n.role === 'party' || n.role === 'wounded') n.gone = true;
      });
    }
    if (st.taken) objs.filter(o => o.lore === 'ev').forEach(removeObj);
  }

  // ── dialogs: the inspect box with buttons ──
  // sayFace: whose face the box shows (set by inspect() when you talk to someone, null for things)
  let sayFace = null;
  function setSayFace(src) {
    const f = el.say.querySelector('.ex-say-face');
    if (src) {
      f.onerror = () => {
        f.hidden = true;
        el.say.classList.remove('has-face');
      };
      f.src = src;
      f.hidden = false;
      el.say.classList.add('has-face');
    } else {
      f.hidden = true;
      f.removeAttribute('src');
      el.say.classList.remove('has-face');
    }
  }
  // what's said, with *a word* leaned on set in italics (dialogue/README.md)
  function sayWords(box, text) {
    box.textContent = '';
    String(text)
      .split(/\*([^*\n]+)\*/)
      .forEach((bit, i) => {
        if (!bit) return;
        if (i % 2) {
          const em = document.createElement('em');
          em.textContent = bit;
          box.appendChild(em);
        } else box.appendChild(document.createTextNode(bit));
      });
  }
  function showDialog(title, text, choices) {
    setSayFace(sayFace);
    el.say.querySelector('.ex-say-name').textContent = title;
    sayWords(el.say.querySelector('.ex-say-text'), text);
    el.say.querySelectorAll('.ex-rest,.ex-choice').forEach(b => b.remove());
    const row = document.createElement('div');
    row.className = 'ex-choice';
    for (const c of choices || []) {
      const b = document.createElement('button');
      b.className = 'ex-btn';
      b.type = 'button';
      const pic = isKid() && /^(\p{Extended_Pictographic}\S*)\s+(.+)$/su.exec(c.label);
      if (pic) {
        // a little explorer may not read yet: a big picture (the choice's own, else its emoji) over the word
        b.classList.add('ex-pic');
        const i = document.createElement('i'),
          w = document.createElement('span');
        if (c.pic) i.innerHTML = c.pic;
        else i.textContent = pic[1];
        w.textContent = pic[2];
        b.append(i, w);
      } else b.textContent = c.label;
      b.disabled = !!c.disabled;
      b.onclick = ev => {
        ev.stopPropagation();
        hideSay();
        c.fn && c.fn();
        renderSpill();
        renderHp();
        save();
      };
      row.appendChild(b);
    }
    if (choices && choices.length) el.say.appendChild(row);
    el.say.hidden = false;
    el.hint.classList.add('fade');
    paginateSay(text);
  }
  // ── long speeches come a page at a time: the text is cut at paragraphs (sentences when a paragraph
  // is too long alone) into pages that fit SAY_MAX_H of the screen; a tap, E or Space reads on, and the
  // buttons only show on the last page ──
  const SAY_MAX_H = 0.58;
  let sayPages = null,
    sayPage = 0;
  function sayExtras() {
    return [...el.say.querySelectorAll('.ex-rest,.ex-choice')];
  }
  function sayMoreEl() {
    let m = el.say.querySelector('.ex-say-more');
    if (!m) {
      m = document.createElement('div');
      m.className = 'ex-say-more';
      el.say.appendChild(m);
    }
    return m;
  }
  function paginateSay(text) {
    sayPages = null;
    sayPage = 0;
    const old = el.say.querySelector('.ex-say-more');
    if (old) old.remove();
    const box = el.say,
      tx = box.querySelector('.ex-say-text'),
      H = (el.root.clientHeight || innerHeight) * SAY_MAX_H;
    if (!text || box.offsetHeight <= H) return;
    const extras = sayExtras(),
      more = sayMoreEl();
    const fits = (str, last) => {
      sayWords(tx, str.trim());
      extras.forEach(x => (x.hidden = !last));
      more.hidden = last;
      more.textContent = '▸ Tap to read on (9/9)';
      return box.offsetHeight <= H;
    };
    // chunks keep their own trailing break, so joining them gives back the text
    const chunks = [];
    for (const para of text.split(/(?<=\n\s*\n)/)) {
      if (fits(para, false)) {
        chunks.push(para);
        continue;
      }
      chunks.push(...para.split(/(?<=[.!?…]["”'’)]?\s+)/));
    }
    const pages = [];
    let i = 0;
    while (i < chunks.length) {
      if (fits(chunks.slice(i).join(''), true)) {
        pages.push(chunks.slice(i).join(''));
        break;
      }
      let j = i + 1;
      while (j < chunks.length && fits(chunks.slice(i, j + 1).join(''), false)) j++;
      if (j === chunks.length && j - 1 > i) j--; // the rest didn't fit with the buttons: leave some for a last page
      pages.push(chunks.slice(i, j).join(''));
      i = j;
    }
    if (pages.length < 2) {
      sayWords(tx, text);
      extras.forEach(x => (x.hidden = false));
      more.remove();
      return;
    }
    sayPages = pages;
    showSayPage(0);
  }
  function showSayPage(n) {
    sayPage = n;
    const last = n === sayPages.length - 1,
      more = sayMoreEl();
    sayWords(el.say.querySelector('.ex-say-text'), sayPages[n].trim());
    sayExtras().forEach(x => (x.hidden = !last));
    more.hidden = last;
    more.textContent = '▸ Tap to read on (' + (n + 1) + '/' + sayPages.length + ')';
  }
  // a tap on the box (or E / Space / Enter): the next page, or close it after the last
  function sayNext() {
    if (sayPages && sayPage < sayPages.length - 1) {
      showSayPage(sayPage + 1);
      return;
    }
    // during a scene (a lecture's questions) a question with choices must be answered: closing it
    // would leave the scene waiting for an answer that never comes, and you frozen in your seat
    if (scene && el.say.querySelector('.ex-choice')) return;
    hideSay();
  }
  const heal = (key, amt) => {
    vit[key] = Math.min(maxHp(key), hpOf(key) + amt);
  };
  // ── the backpack and the belts (docs/potions-design.md, "Carrying" and "The inventory screen") ──
  // ITEMS: what can be carried. `belt`: it can go on a belt and be drunk in a fight (a Guard and a drink,
  // js/duel/fighters/gear.js BELT); `piece`: its picture on the loot sheet.
  // A draught carries `heal` (a share of max HP); brewed ones come in three strengths (the Laboratory's bench,
  // js/explore_lab.js). A brew that goes wrong is a muddled mixture of its spill (`muddle_<element>`): no use
  // to anyone, but Fizzwick can unweave it back into the spill it was (docs/potions-design.md, "As built").
  const draughtText = h =>
    'Mends ' +
    Math.round(h * 100) +
    '% of your HP. Drunk in a fight (from a belt) it lasts only that fight, like any healing there.';
  const ITEMS = {
    potion: {
      name: 'Healing draught',
      piece: 'potionRed',
      belt: true,
      heal: POTION_HEAL,
      text: draughtText(POTION_HEAL)
    },
    potionLesser: {
      name: 'Lesser draught',
      piece: 'potionRed',
      css: 'filter:saturate(.45) brightness(1.15)',
      belt: true,
      heal: 0.15,
      text: draughtText(0.15)
    },
    potionGreater: {
      name: 'Greater draught',
      piece: 'potionRed',
      css: 'filter:drop-shadow(0 0 4px #ffd860) saturate(1.4)',
      belt: true,
      heal: 0.5,
      text: draughtText(0.5) + ' Never sold on a shelf.'
    }
  };
  // remedies (docs/potions-design.md, "Remedies"): they mend real HP slowly, spread over game hours, while
  // you walk, rest or travel; no use in a fight (the clock's stopped), so they don't go on a belt. One at a
  // time: drink a second while one is working and you throw it up (it's wasted; the first works on).
  const remedyText = (f, h, x) =>
    'Mends ' +
    Math.round(f * 100) +
    '% of your HP slowly, over ' +
    h +
    ' hours of walking, resting or travel.' +
    ' No use in a fight. One at a time: a second while one is working comes straight back up.' +
    (x || '');
  ITEMS.remedyLesser = {
    name: 'Lesser remedy',
    piece: 'potionBlue',
    css: 'filter:saturate(.45) brightness(1.15)',
    mend: 0.2,
    hours: 4,
    text: remedyText(0.2, 4)
  };
  ITEMS.remedy = { name: 'Remedy', piece: 'potionBlue', mend: 0.4, hours: 6, text: remedyText(0.4, 6) };
  ITEMS.remedyGreater = {
    name: 'Greater remedy',
    piece: 'potionBlue',
    css: 'filter:drop-shadow(0 0 4px #9fd8ff) saturate(1.4)',
    mend: 0.7,
    hours: 8,
    cures: true, // and draws a poisoned wound clean
    text: remedyText(0.7, 8, ' It cures a poisoned wound too. Never sold on a shelf.')
  };
  // poisons and their cure (docs/potions-design.md, "Poisons"): only Captain Crake on Gilden's quay sells
  // poisons, no questions asked; antidotes are cheap, from a herbwife, an apothecary or Old Marda. Blade Venom
  // isn't drunk: it coats a blade or arrows (`coat`; the user's rule: only an edge takes venom, `phys.edge` in
  // fighters.json, so a wizard's staff and fists never do). A companion who carries one is coated from the
  // satchel (`a.venom` on their party entry), and for their next fight their Attacks (and, with a blade,
  // Grapples) bleed (fx 'venom', js/duel/fighters/gear.js POISON). The vials go on your belt and are thrown in a fight. An antidote cures a
  // poisoned wound (POISONED, below).
  ITEMS.bladeVenom = {
    name: 'Blade Venom',
    piece: 'potionGreen',
    css: 'filter:hue-rotate(-50deg) saturate(1.9) brightness(.8)',
    elixir: true,
    poison: true,
    coat: true,
    when: 'fight',
    fx: 'venom',
    text: 'Not for drinking, and no use on a staff or fists: it goes on a blade or arrows. Coat a companion’s sword, axe, spear or arrows before a fight, and every Attack of theirs that lands (and a blade’s Grapple) leaves the foe bleeding (3 a round for 2 rounds). It lasts one fight; a dispel can strip it.'
  };
  ITEMS.vialWeak = {
    name: 'Vial of Weakness',
    piece: 'potionGreen',
    css: 'filter:sepia(.6) hue-rotate(40deg) saturate(1.4)',
    belt: true,
    poison: true,
    vial: 'weak',
    text: 'Put it on your belt and throw it at a foe in a fight, as your turn: for 3 rounds their strikes and blows do a quarter less. A Cleanse or a dispel clears it.'
  };
  ITEMS.vialSap = {
    name: 'Vial of Sleep-sap',
    piece: 'potionBlue',
    css: 'filter:hue-rotate(60deg) saturate(.7) brightness(1.2)',
    belt: true,
    poison: true,
    vial: 'sap',
    text: 'Put it on your belt and throw it at a foe in a fight, as your turn: half the time they nod off and lose their next pick. A Cleanse or a dispel clears it.'
  };
  ITEMS.antidote = {
    name: 'Antidote',
    piece: 'potionBlue',
    css: 'filter:hue-rotate(-70deg) saturate(1.3) brightness(1.15)',
    cure: true,
    text: 'Cures a poisoned wound at once (yours or a companion’s). It mends nothing else.'
  };
  Object.keys(SPILL).forEach(e => {
    ITEMS['muddle_' + e] = {
      name: 'Muddled ' + SPILL[e][0],
      piece: 'potionGreen',
      css: 'filter:sepia(.85) saturate(.7) brightness(.85)',
      muddle: e,
      text:
        'A brew of ' +
        SPILL[e][0] +
        ' that went wrong: cloudy, faintly warm, useless. Fizzwick can unweave it back into the spill it was made from.'
    };
  });
  // herbs for the bench's balance (js/explore_lab.js HERBS): a healing draught weighs out one bunch of its
  // herb with the spill (feverfew for Fire and Lightning, mint for Air and Ice, comfrey for Arcane and Dark).
  // Mother Agathe sells them; Fizzwick hands over a few the first time you brew.
  const HERB_ITEMS = {
    feverfew: ['Feverfew', ['#7aa83a', '#fff6d8', '#f0c020'], 'Fire and Lightning'],
    mint: ['Mint', ['#3aa860', '#a8e8b0', null], 'Air and Ice'],
    comfrey: ['Comfrey', ['#4a7a40', '#b088d8', null], 'Arcane and Dark']
  };
  // a herb's icon: a bunch tied with string, drawn once (the room sheets' herbs piece isn't loaded everywhere)
  const herbIcons = {};
  function herbIcon(h) {
    if (herbIcons[h]) return herbIcons[h];
    const [leaf, bloom, eye] = HERB_ITEMS[h][1],
      c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -0.55 + i * 0.18,
        x1 = 48 + Math.sin(a) * 40,
        y1 = 60 - Math.cos(a) * 52;
      g.strokeStyle = '#4a6a2a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(48, 84);
      g.quadraticCurveTo(48 + Math.sin(a) * 14, 50, x1, y1);
      g.stroke();
      g.fillStyle = leaf;
      g.beginPath();
      g.ellipse((48 + x1) / 2 + 6, (60 + y1) / 2, 9, 4, a + 0.9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = bloom;
      g.beginPath();
      g.arc(x1, y1, eye ? 7 : 6, 0, Math.PI * 2);
      g.fill();
      if (eye) {
        g.fillStyle = eye;
        g.beginPath();
        g.arc(x1, y1, 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = '#c8a060';
    g.fillRect(40, 66, 16, 6);
    return (herbIcons[h] = c.toDataURL());
  }
  Object.keys(HERB_ITEMS).forEach(h => {
    const [name, , for_] = HERB_ITEMS[h];
    ITEMS['herb_' + h] = {
      name,
      icon: () => herbIcon(h),
      herb: h,
      text: `A bunch of ${name.toLowerCase()}, tied with string. The Laboratory bench weighs it out with ${for_} spill to temper a healing draught.`
    };
  });
  // elixirs (docs/potions-design.md, "Elixirs"): brewed at the bench, one from each spill, or bought. Three
  // kinds: `fight` ones are drunk beforehand and are on you when your next fight starts (js/duel/fighters/gear.js
  // applyElixirs: the key in `fx`); the Mana Draught goes on a belt and is drunk in the fight; `now` ones work
  // on the map for `mins` game minutes (elixirFx). Wakefulness owes `crash` hours of tiredness when it wears off.
  const ELIXIRS = {
    emberTonic: {
      elem: 'fire',
      name: 'Ember Tonic',
      piece: 'potionRed',
      css: 'filter:hue-rotate(15deg) saturate(1.6) brightness(1.1)',
      when: 'fight',
      fx: 'ember',
      text: 'Drink it before a fight: your strikes do a fifth more for the whole of it. A dispel can strip it.'
    },
    frostTonic: {
      elem: 'ice',
      name: 'Frost Tonic',
      piece: 'potionBlue',
      css: 'filter:saturate(.35) brightness(1.45)',
      when: 'fight',
      fx: 'frost',
      text: 'Drink it before a fight: Fire does a third less to you for the whole of it. A dispel can strip it.'
    },
    tidewardOil: {
      elem: 'water',
      name: 'Tideward Oil',
      piece: 'potionBlue',
      css: 'filter:hue-rotate(-25deg) saturate(1.5)',
      when: 'fight',
      fx: 'tide',
      text: 'Rub it in before a fight: you start it behind a Water ward of 25.'
    },
    stoneskin: {
      elem: 'earth',
      name: 'Stoneskin',
      piece: 'potionGreen',
      css: 'filter:sepia(.7) saturate(.8) brightness(.95)',
      when: 'fight',
      fx: 'stone',
      text: 'Drink it before a fight: you start it in a hide that soaks 20 of the blows, and it costs no upkeep.'
    },
    manaDraught: {
      elem: 'arcane',
      name: 'Mana Draught',
      piece: 'potionBlue',
      css: 'filter:hue-rotate(40deg) saturate(1.8) drop-shadow(0 0 3px #a8b8ff)',
      belt: true,
      mana: 4,
      text: 'Put it on a belt and drink it in a fight, behind a Guard: +4 mana.'
    },
    wakefulness: {
      elem: 'lightning',
      name: 'Wakefulness',
      piece: 'potionGreen',
      css: 'filter:hue-rotate(-60deg) saturate(1.8) brightness(1.2)',
      when: 'now',
      mins: 6 * 60,
      crash: 2 * 60,
      text: 'Six hours off your tiredness at once. When it wears off you crash: two hours more weariness than before.'
    },
    fleetfoot: {
      elem: 'air',
      name: 'Fleetfoot',
      piece: 'potionGreen',
      css: 'filter:saturate(.4) brightness(1.4)',
      when: 'now',
      mins: 2 * 60,
      text: 'For two hours you walk faster, and running from trouble on the road comes off more often.'
    },
    shadeElixir: {
      elem: 'dark',
      name: 'Shade Elixir',
      piece: 'potionGreen',
      css: 'filter:hue-rotate(160deg) saturate(1.2) brightness(.6)',
      when: 'now',
      mins: 60,
      text: "For an hour you're hard to see: Echoes and crews don't notice you unless you walk into them. A fight that starts while it's working starts with you Vanished for two rounds."
    }
  };
  Object.keys(ELIXIRS).forEach(id => (ITEMS[id] = Object.assign({ elixir: true }, ELIXIRS[id])));
  const ELIXIR_OF = {};
  Object.keys(ELIXIRS).forEach(id => (ELIXIR_OF[ELIXIRS[id].elem] = id));
  const isElixir = id => !!(id && ITEMS[id] && ITEMS[id].elixir);
  const isDraught = id => !!(id && ITEMS[id] && ITEMS[id].heal);
  const isRemedy = id => !!(id && ITEMS[id] && ITEMS[id].mend);
  const drinkable = id => isDraught(id) || isRemedy(id);
  ITEMS.dressing = {
    name: 'Field dressing',
    draw: drawDressing,
    text:
      'Linen and salve: mends ' +
      DRESSING.heal +
      ' HP for anyone, between fights, from their page on the Party tab. It only reaches fresh wounds: once someone’s been dressed, older wounds wait for a rest.'
  };
  // a rolled linen bandage, drawn until there's art for it (docs/art-prompts.md, Placeholders)
  function drawDressing() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.lineWidth = 3;
    g.strokeStyle = '#6b5a44';
    g.fillStyle = '#efe6d2';
    g.beginPath();
    g.moveTo(30, 34);
    g.quadraticCurveTo(46, 54, 60, 46);
    g.lineTo(58, 56);
    g.quadraticCurveTo(42, 62, 28, 44);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(26, 30, 20, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = '#b9a988';
    g.lineWidth = 2;
    [14, 8].forEach(r => {
      g.beginPath();
      g.arc(26, 30, r, 0, Math.PI * 2);
      g.stroke();
    });
    g.fillStyle = '#a33';
    g.fillRect(22, 26, 8, 8);
    return c.toDataURL();
  }
  const PACK_SLOTS = 16,
    BELT_SLOTS = 4;
  const emptySlots = n => Array(n).fill(null);
  function loadPack(s) {
    pack = Array.isArray(s.pack) ? s.pack.map(x => (x && ITEMS[x.id] && x.n > 0 ? x : null)) : [];
    while (pack.length < PACK_SLOTS) pack.push(null);
    belt = Array.isArray(s.belt) ? s.belt.slice(0, BELT_SLOTS).map(x => (ITEMS[x] ? x : null)) : [];
    while (belt.length < BELT_SLOTS) belt.push(null);
    if (!Array.isArray(s.pack) && s.potions > 0) {
      // an older save counted potions: they go in the backpack, and up to four onto your belt
      let n = s.potions;
      for (let i = 0; i < BELT_SLOTS && n > 0; i++, n--) belt[i] = 'potion';
      if (n) pack[0] = { id: 'potion', n };
    }
    allies.forEach(beltOf);
  }
  const beltOf = a => {
    if (!a) return belt;
    if (!Array.isArray(a.belt)) a.belt = emptySlots(BELT_SLOTS);
    return a.belt;
  };
  const packCount = id => pack.reduce((t, x) => t + (x && x.id === id ? x.n : 0), 0);
  const beltCount = (b, id) => b.filter(x => x === id).length;
  // your potions: the backpack's and your own belt's (what a shop or a badger counts)
  const allPotions = () => packCount('potion') + beltCount(belt, 'potion');
  function addItem(id, n = 1) {
    if (n <= 0) return;
    const x = pack.find(x => x && x.id === id);
    if (x) x.n += n;
    else {
      const i = pack.indexOf(null);
      if (i >= 0) pack[i] = { id, n };
      else pack.push({ id, n }); // never full: no encumbrance (the slots are only for laying things out)
    }
  }
  // take n from the backpack (the last stack first), then from your belt
  function takeItem(id, n = 1) {
    for (let i = pack.length - 1; i >= 0 && n > 0; i--) {
      const x = pack[i];
      if (!x || x.id !== id) continue;
      const k = Math.min(n, x.n);
      x.n -= k;
      n -= k;
      if (!x.n) pack[i] = null;
    }
    for (let i = belt.length - 1; i >= 0 && n > 0; i--)
      if (belt[i] === id) {
        belt[i] = null;
        n--;
      }
    return n <= 0;
  }
  const takePotions = n => takeItem('potion', Math.min(n, allPotions()));
  // an ally leaving (sent home, or fallen) leaves their belt in the backpack
  function unbelt(a) {
    (a.belt || []).forEach(id => id && addItem(id));
    a.belt = emptySlots(BELT_SLOTS);
  }
  // a seat's belt for a fight (js/duel/core/state.js newState): how many draughts, and what to do when one is drunk
  // heals: each draught's share of HP, strongest first (js/duel drinks the strongest); onDrink(h) takes
  // one of that strength off the belt
  function beltSeat(a) {
    const b = beltOf(a),
      heals = b.filter(isDraught).map(id => ITEMS[id].heal);
    heals.sort((x, y) => y - x);
    const mana = b.filter(id => id && ITEMS[id] && ITEMS[id].mana).length,
      vials = b.filter(id => id && ITEMS[id] && ITEMS[id].vial).map(id => ITEMS[id].vial);
    return Object.assign(
      {
        belt: heals.length,
        heals,
        onDrink: h => {
          let i = b.findIndex(id => isDraught(id) && ITEMS[id].heal === h);
          if (i < 0) i = b.findIndex(isDraught);
          if (i >= 0) b[i] = null;
        }
      },
      mana
        ? {
            manaDraughts: mana,
            onMana: () => {
              const i = b.findIndex(id => id && ITEMS[id] && ITEMS[id].mana);
              if (i >= 0) b[i] = null;
            }
          }
        : {},
      vials.length
        ? {
            vials,
            onVial: kind => {
              const i = b.findIndex(id => id && ITEMS[id] && ITEMS[id].vial === kind);
              if (i >= 0) b[i] = null;
            }
          }
        : {},
      isKid() ? {} : { onPoison: () => envenomed(a) },
      a ? coatedSeat(a) : elixirSeat()
    );
  }
  // the edge a companion fights with (`phys.edge` in fighters.json: 'blade' or 'arrow'), the only thing venom
  // goes on; wizards and guards have none
  const edgeOfAlly = a =>
    (a && !a.wizard && !a.guard && ((fighters[bodyKey(a)] || {}).phys || {}).edge) || null;
  const EDGE_WORD = { blade: 'blade', arrow: 'arrows' };
  // a companion whose blade or arrows were coated before this fight: js/duel/fighters/gear.js applyElixirs puts the venom on
  // their seat, and it's spent with the fight
  const coatedSeat = a =>
    a.venom && edgeOfAlly(a)
      ? {
          elixirs: ['venom'],
          onElixirs: () => {
            delete a.venom;
          }
        }
      : {};
  // coat a companion's blade or arrows with the picked-up venom
  function invCoat(w) {
    const id = itemAt(invSel),
      al = allies[w];
    if (!id || !ITEMS[id].coat || !al || !edgeOfAlly(al) || al.venom) return;
    if (invSel.where === 'belt') invBelt()[invSel.i] = null;
    else {
      const x = pack[invSel.i];
      if (!--x.n) pack[invSel.i] = null;
    }
    invSel = null;
    al.venom = true;
    toast(
      dlg('poison.you-coat-their-edge', {
        who: String(al.name),
        edge: EDGE_WORD[edgeOfAlly(al)]
      })
    );
  }
  // a venom's buttons: whoever you're looking at, or (all, the Backpack tab) every companion with an edge
  function coatButtons(al, all) {
    const btn = (w, label, ok) =>
      `<button class="ex-btn" data-act="coat" data-w="${w}" type="button"${ok ? '' : ' disabled'}>${label}</button>`;
    const one = a => {
      const e = edgeOfAlly(a),
        nm = esc(String(a.name));
      return btn(
        allies.indexOf(a),
        a.venom ? nm + '’s ' + EDGE_WORD[e] + ': coated' : 'Coat ' + nm + '’s ' + EDGE_WORD[e],
        !a.venom
      );
    };
    if (!all) {
      if (!al) return btn(-1, 'No use on a staff', false);
      return edgeOfAlly(al) ? one(al) : btn(-1, 'Nothing for it to go on', false);
    }
    const edged = allies.filter(edgeOfAlly);
    return edged.length ? edged.map(one).join('') : btn(-1, 'No blade or bow in your party', false);
  }
  // a venomous blade's bleed landed on you or a companion (js/duel/fighters/gear.js venomHit): the wound stays poisoned
  function envenomed(a) {
    if (a) {
      if (!a.poison) a.poison = { acc: 0 };
      return;
    }
    const key = wizKeys[wizIdx];
    if (poisoned[key]) return;
    poisoned[key] = { acc: 0 };
    toast(dlg('poison.your-wound-is-poisoned'));
  }
  // the elixirs you drank before this fight (and a Shade Elixir still working): js/duel/fighters/gear.js applyElixirs puts
  // them on you when it starts, then onElixirs spends them (a spar never uses them: its seat doesn't carry)
  function elixirSeat() {
    const list = primed.slice();
    if (fxOn('shade')) list.push('shade');
    if (!list.length) return {};
    return {
      elixirs: list,
      onElixirs: () => {
        primed = [];
        delete elixirFx.shade;
      }
    };
  }
  // drink an elixir outside a fight (from the satchel)
  function drinkElixir(id) {
    const it = ITEMS[id];
    if (it.when === 'fight') {
      if (it.coat) return false; // venom goes on a blade or arrows (invCoat), never into you
      if (primed.includes(it.fx)) return toast(dlg('drinkElixir.you-already-have-in-you', { name: it.name }));
      primed.push(it.fx);
      toast(dlg('drinkElixir.you-drink-the-it-sits', { name: it.name }));
      return true;
    }
    if (id === 'wakefulness') {
      if (fxOn('wake')) return toast(dlg('drinkElixir.already-wide-awake'));
      awake = Math.max(0, awake - it.mins);
      elixirFx.wake = it.mins;
      renderTired();
      toast(dlg('drinkElixir.you-drink-the-wakefulness'));
      return true;
    }
    const k = id === 'fleetfoot' ? 'fleet' : 'shade';
    elixirFx[k] = it.mins;
    toast(
      id === 'fleetfoot'
        ? dlg('drinkElixir.you-drink-the-fleetfoot')
        : dlg('drinkElixir.you-drink-the-shade-elixir')
    );
    return true;
  }
  function drinkPotion() {
    if (allPotions() < 1) return;
    const key = wizKeys[wizIdx];
    takeItem('potion');
    heal(key, Math.ceil(maxHp(key) * POTION_HEAL));
    toast('You drink the potion. Warmth spreads through you.');
  }
  function restFull() {
    const key = wizKeys[wizIdx];
    cureAllPoison(); // a healer draws the poison too
    vit[key] = maxHp(key);
    allies.forEach(a => {
      a.hp = null;
      a.guards = null;
    });
    clearDressed();
  }
  const buyPotion = price => ({
    label: 'Buy a potion (' + Money.say(price) + ')',
    disabled: purse < price,
    fn: () => {
      purse -= price;
      addItem('potion');
      toast('A potion, wrapped in a rag.');
    }
  });

  // ── licensed dealers (docs/potions-design.md, "Buying"): each keeps a limited stock of each thing, all of
  // it back on the shelf at dawn every few days. Greater anything is never sold. A dealer's first visit
  // finds a full shelf; a thing added to a dealer later starts full too.
  const DEALERS = {
    coyle: { every: 3, stock: { potionLesser: 3, potion: 2, remedyLesser: 2 } }, // Widow Coyle, Wrenford
    orme: { every: 4, stock: { potion: 2, remedy: 1 } }, // Master Orme, Hollowmere
    crake: { every: 5, stock: { bladeVenom: 2, vialWeak: 2, vialSap: 1 } }, // Captain Crake, Gilden's quay: no questions
    agathe: { every: 2, stock: { antidote: 3 } }, // Mother Agathe, Wrenford
    marda: { every: 3, stock: { antidote: 2 } }, // Old Marda, the Gleaners' Rest
    quarle: {
      every: 2, // Ebenezer Quarle, Gilden: more of everything, dearer
      stock: {
        potionLesser: 4,
        potion: 3,
        remedyLesser: 2,
        remedy: 2,
        manaDraught: 1,
        frostTonic: 1,
        emberTonic: 1,
        fleetfoot: 2,
        antidote: 3
      }
    }
  };
  // antidotes are cheap (pennies); poisons dear (Captain Crake, js/explore_gilden.js)
  const ANTIDOTE_PRICE = { agathe: 9, quarle: Money.s(1), marda: Money.s(1) };
  // the shelf's day turns over at dawn (06:00), when the dealers restock
  const dawnDay = () => Math.floor((gameMin() - 360) / 1440);
  function shelfOf(id) {
    const D = DEALERS[id],
      today = dawnDay();
    let s = stock[id];
    if (!s || today >= s.day + D.every) s = stock[id] = { day: today, left: {} };
    return s;
  }
  function stockLeft(id, item) {
    const D = DEALERS[id];
    if (!D || !(item in D.stock)) return Infinity;
    const l = shelfOf(id).left[item];
    return l == null ? D.stock[item] : l;
  }
  // when the shelf fills again, said as a shopkeeper would: tomorrow, the day after tomorrow, in three days
  function restockWhen(id) {
    const n = shelfOf(id).day + DEALERS[id].every - dawnDay();
    return n <= 1
      ? dlg('stock.tomorrow')
      : n === 2
        ? dlg('stock.the-day-after-tomorrow')
        : dlg('stock.in-days', { n });
  }
  // a choice to buy one thing off a dealer's shelf (price in pennies; line, the toast on buying)
  function shelfChoice(id, item, price, line) {
    const left = stockLeft(id, item),
      name = ITEMS[item] ? ITEMS[item].name : item,
      an = /^[aeiou]/i.test(name) ? 'an' : 'a';
    if (left < 1)
      return {
        label: dlg('stock.sold-out', { item: name, when: restockWhen(id) }),
        disabled: true
      };
    return {
      label: dlg('stock.buy', {
        a: an,
        item: name.toLowerCase(),
        price: Money.say(price),
        left: left === Infinity ? '' : dlg('stock.left', { n: left })
      }),
      disabled: purse < price,
      fn: () => {
        purse -= price;
        if (left !== Infinity) shelfOf(id).left[item] = left - 1;
        addItem(item);
        renderSpill();
        save();
        toast(line || dlg('stock.wrapped', { A: an === 'an' ? 'An' : 'A', item: name.toLowerCase() }));
      }
    };
  }

  // ── townsfolk (js/explore_folk.js): what they need to act on the world ──
  const Folk = window.ExploreFolk || null;
  const Year = window.ExploreYear || null; // the University Year's terms, lectures, exams, clubs and plot (js/explore_year.js)
  const Lecture = window.ExploreLecture || null; // the lecture theatre's decor and the lectures played in it (js/explore_lecture.js)
  // a scene: a little scripted play on the map (a lecture). While one runs you don't walk, the clock
  // stops, taps and E go to it and Escape skips it; it adds its own actors, effects and camera.
  // scene = {update(dt), actors() → [{y, draw(ctx,t)}], over(ctx,t,view), cam(vw,vh,baseZoom) → {x,y,zoom}, dim(), lights(), shake(), tap(), skip()}
  let scene = null,
    sceneBlend = 0,
    sceneLast = null,
    sceneDrag = null,
    scenePan = { x: 0, y: 0, t: 0 }; // dragging looks around; it eases back to the action 3 s after you let go
  function setScene(s) {
    scene = s || null;
    sceneDrag = null;
    scenePan = { x: 0, y: 0, t: 0 };
    busy = !!s;
    keys.clear();
    target = null;
    if (s) {
      hideSay();
      el.act.hidden = true;
      el.look.hidden = true;
      el.hint.classList.add('fade');
    } else {
      wiz.seated = false;
      wiz.hidden = false;
      wiz.lift = 0;
      wiz.standAt = null;
      sayFace = null;
      last = performance.now();
    }
  }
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
    hasTopper: id =>
      toppers.includes(id) || !!(window.ExploreHero && ExploreHero.STARTER_TOPPERS.includes(id)),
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
  // an incident's Echo (the Year): roams near its spot and charges like any; onWin when it's beaten
  function spawnIncidentEcho(e) {
    if (actors.some(a => a.e.incident === e.id)) return;
    const strong = echoLeader(e).endsWith('_strong');
    actors.push({
      e: Object.assign({ r: 60 }, e, { incident: e.id }),
      x: e.x,
      y: e.y,
      tx: e.x,
      ty: e.y,
      wait: 1,
      face: -1,
      walk: 0,
      strong,
      img: imgOf('sprites/echoes/' + e.el + '_' + (strong ? 'strong' : 'weak') + '.png'),
      n: e.foes.length
    });
  }

  // ── the Remnant Library's wall charts: a parchment you can pan and zoom, pinned up, never taken
  //    (pictures from tools/render_lore_maps.js in backgrounds/charts/, the list is ExploreRooms.CHARTS) ──
  let chart = null;
  function openChart(id) {
    const C = (window.ExploreRooms.CHARTS || []).find(c => c.id === id);
    if (!C) return;
    closeChart();
    hideSay();
    const box = document.createElement('div');
    box.id = 'ex-chart';
    box.innerHTML =
      '<div class="exc-top"><div class="exc-title"></div><button class="ex-btn exc-out" type="button" aria-label="Zoom out">−</button><button class="ex-btn exc-in" type="button" aria-label="Zoom in">+</button><button class="ex-btn exc-x" type="button" aria-label="Close">✕</button></div>' +
      '<div class="exc-view"><img alt="" draggable="false"></div><div class="exc-note"></div>';
    box.querySelector('.exc-title').textContent = C.title;
    box.querySelector('.exc-note').textContent =
      C.text + ' It is pinned and chained to the panelling: you can study it, but it stays here.';
    const view = box.querySelector('.exc-view'),
      img = box.querySelector('img');
    const ch = { id, box, view, img, z: 1, ptrs: new Map(), pinch: null, drag: null };
    chart = ch;
    el.root.appendChild(box);
    // zoom about a point of the view (vx, vy), keeping what's under it in place
    const fit = () => {
      const w = img.naturalWidth || 1,
        h = img.naturalHeight || 1;
      return Math.min(view.clientWidth / w, view.clientHeight / h);
    };
    const setZ = (z, vx, vy) => {
      z = Math.max(1, Math.min(5, z));
      if (vx == null) {
        vx = view.clientWidth / 2;
        vy = view.clientHeight / 2;
      }
      const k = z / ch.z,
        px = view.scrollLeft + vx,
        py = view.scrollTop + vy;
      ch.z = z;
      img.style.width = Math.round((img.naturalWidth || 1) * fit() * z) + 'px';
      view.scrollLeft = px * k - vx;
      view.scrollTop = py * k - vy;
      box.classList.toggle('zoomed', z > 1);
    };
    ch.setZ = setZ;
    img.onload = () => setZ(1);
    img.onerror = () => {
      box.querySelector('.exc-note').textContent = '(The chart has faded past reading.)';
    };
    img.src = 'backgrounds/charts/' + id + '.jpg';
    box.querySelector('.exc-x').onclick = closeChart;
    box.querySelector('.exc-in').onclick = () => setZ(ch.z * 1.5);
    box.querySelector('.exc-out').onclick = () => setZ(ch.z / 1.5);
    view.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        const r = view.getBoundingClientRect();
        setZ(ch.z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top);
      },
      { passive: false }
    );
    view.addEventListener('dblclick', e => {
      const r = view.getBoundingClientRect();
      setZ(ch.z > 1.5 ? 1 : 2.5, e.clientX - r.left, e.clientY - r.top);
    });
    // a mouse drags the parchment about; two fingers pinch (one finger scrolls natively)
    view.addEventListener('pointerdown', e => {
      ch.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (e.pointerType === 'mouse') {
        ch.drag = [e.clientX, e.clientY, view.scrollLeft, view.scrollTop];
        view.setPointerCapture(e.pointerId);
      }
      if (ch.ptrs.size === 2) {
        const [a, b] = [...ch.ptrs.values()];
        ch.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: ch.z };
      }
    });
    view.addEventListener('pointermove', e => {
      if (!ch.ptrs.has(e.pointerId)) return;
      ch.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ch.drag) {
        view.scrollLeft = ch.drag[2] - (e.clientX - ch.drag[0]);
        view.scrollTop = ch.drag[3] - (e.clientY - ch.drag[1]);
      }
      if (ch.pinch && ch.ptrs.size === 2) {
        const [a, b] = [...ch.ptrs.values()],
          r = view.getBoundingClientRect();
        setZ(
          (ch.pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / ch.pinch.d,
          (a[0] + b[0]) / 2 - r.left,
          (a[1] + b[1]) / 2 - r.top
        );
      }
    });
    const up = e => {
      ch.ptrs.delete(e.pointerId);
      if (ch.ptrs.size < 2) ch.pinch = null;
      if (!ch.ptrs.size) ch.drag = null;
    };
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);
    view.style.touchAction = 'pan-x pan-y';
  }
  function closeChart() {
    if (chart) {
      chart.box.remove();
      chart = null;
    }
  }

  // things in rooms: returns true if it handled the inspect
  function roomAct(o) {
    if (!MAP.interior) return false;
    const ev = MAP.ev || {},
      st = roomState(),
      key = wizKeys[wizIdx];
    if (o.lore && o.lore.startsWith('chart:')) {
      openChart(o.lore.slice(6));
      return true;
    }
    if (o.lore && o.lore.startsWith('book:')) {
      const id = o.lore.slice(5),
        L = MAP.lore[o.lore],
        fresh = !booksRead.includes(id);
      if (fresh) booksRead.push(id);
      if (window.ExploreTravellers) ExploreTravellers.readBook(id, folkApi); // the Geography shelf gives a country's people away
      showDialog(
        L[0],
        L[1] +
          (fresh
            ? '\n\n(Lore found: ' + booksRead.length + ' of ' + window.ExploreRooms.BOOKS.length + ')'
            : ''),
        []
      );
      save();
      return true;
    }
    if (o.lore === 'ev' && ev.type === 'treasure') {
      showDialog(MAP.lore.ev[0], MAP.lore.ev[1], [
        {
          label: ev.chest ? 'Open it' : 'Take it',
          fn: () => {
            purse += ev.purse;
            if (ev.potion) addItem('potion');
            st.taken = true;
            removeObj(o);
            toast('+' + Money.say(ev.purse) + (ev.potion ? ' and a potion' : ''));
          }
        }
      ]);
      return true;
    }
    if (o.lore === 'ev' && ev.type === 'spill') {
      showDialog(MAP.lore.ev[0], MAP.lore.ev[1], [
        {
          label: 'Prise it loose',
          fn: () => {
            spill[ev.el] = (spill[ev.el] || 0) + ev.n;
            st.taken = true;
            removeObj(o);
            toast('+' + ev.n + ' ' + SPILL[ev.el][0]);
          }
        }
      ]);
      return true;
    }
    if (o.lore === 'shop' && isKid() && window.Cards) {
      hideSay();
      window.Cards.open(folkApi, 'shop', { name: MAP.lore.shop[0], set: 'Echoes' });
      return true;
    }
    if (o.lore === 'shop') {
      if (inCorvanthe()) {
        // Corvanthe sells no healing: a fled shop's shelf is loot, once
        const st = rooms[MAP.id] || (rooms[MAP.id] = {});
        showDialog(
          MAP.lore.shop[0],
          st.shelf
            ? 'The box still reads "PAY WHAT IS FAIR". The shelf is bare now: you saw to that.'
            : MAP.lore.shop[1],
          st.shelf
            ? []
            : [
                {
                  label: 'Take the potion from the shelf',
                  fn: () => {
                    st.shelf = true;
                    addItem('potion');
                    renderSpill();
                    save();
                    toast('One potion, the last on the shelf. Nobody here is selling.');
                  }
                }
              ]
        );
        return true;
      }
      // outside Corvanthe the one potion left is yours for what's fair, once: an honesty box keeps no stock
      const st = rooms[MAP.id] || (rooms[MAP.id] = {});
      if (st.shelf) {
        showDialog(MAP.lore.shop[0], 'The box still reads "PAY WHAT IS FAIR". The shelf is bare now.', []);
        return true;
      }
      const buy = buyPotion(POTION_PRICE.shop),
        fn = buy.fn;
      buy.fn = () => {
        st.shelf = true;
        fn();
        save();
      };
      showDialog(MAP.lore.shop[0], MAP.lore.shop[1], [buy]);
      return true;
    }
    if (o.lore === 'rest') {
      const L = MAP.lore.rest,
        full = hpOf(key) >= maxHp(key) && allies.every(a => a.hp == null),
        ch = [
          {
            label:
              '🛏 Sleep' +
              (full ? ' (8 hours)' : ' (' + hpOf(key) + ' → ' + sleepTo(key, SLEEP_HEAL.bed) + ' HP)') +
              stableTag(),
            disabled: full && !sleepy(),
            fn: () => {
              const st = stabling(),
                t = sleep(SLEEP_HEAL.bed);
              toast(
                (MAP.type === 'safehouse'
                  ? "You sleep by Marda's fire. Nothing comes to the door."
                  : 'You sleep in a real bed.') +
                  ' You wake at ' +
                  t +
                  '.' +
                  st
              );
            }
          }
        ];
      // the inns sell no potions: only licensed dealers do (docs/potions-design.md, "Buying")
      if (MAP.type === 'safehouse') {
        ch.push(shelfChoice('marda', 'antidote', ANTIDOTE_PRICE.marda)); // no healing, but an antidote
        // Corvanthe sells no healing (the user's rule): Marda keeps hers for the ones they bring in
        rescues.forEach((rs, i) =>
          ch.push({
            label: 'Tell Marda about ' + rs.name,
            fn: () => {
              rescues.splice(i, 1);
              purse += Money.s(15);
              addItem('potion');
              (rooms[rs.room] || (rooms[rs.room] = {})).done = true;
              toast(
                'Marda sends two of hers for ' +
                  rs.name +
                  '. She presses fifteen shillings and a potion on you.'
              );
            }
          })
        );
      }
      showDialog(L[0], L[1], ch);
      return true;
    }
    return false;
  }

  // ── people in rooms ──
  const NPC_SPRITE = { wenna: 'sprites/echoes/fire_weak.png', lamplighter: 'sprites/echoes/air_weak.png' }; // stand-ins until their own art
  const NPC_FACE = { wenna: 'echo_fire_weak', lamplighter: 'echo_air_weak' }; // ditto
  function npcFace(n) {
    if (n.comp) return waitingOf(n) ? allyFace(waitingOf(n)) : faceSrc(n.comp);
    if (n.hire) return 'portraits/small/' + n.hire.key + '.jpg';
    if (fatBulldog(n)) return FAT_BULLDOG.face;
    if (Folk && Folk.knows(n.role)) return Folk.face(n, folkApi);
    const k = n.role === 'wounded' ? (MAP.ev || {}).key : NPC_FACE[n.role];
    return k ? 'portraits/small/' + k + '.jpg' : null;
  }
  function npcTitle(n) {
    const ev = MAP.ev || {};
    if (n.comp) return (waitingOf(n) || {}).name || 'Someone';
    if (n.hire) return n.hire.name;
    if (Folk && Folk.knows(n.role)) return Folk.title(n, folkApi);
    if (n.dw && window.DelveCrew) return DelveCrew.title(n);
    return n.role === 'wounded'
      ? ev.name + ', wounded'
      : n.role === 'wenna'
        ? 'Wenna the Baker'
        : n.role === 'lamplighter'
          ? 'The Lamplighter'
          : 'Someone';
  }
  function talkTo(n) {
    if (isKid() && /^bdg_/.test(n.role) && !folkApi.quest('badgers').charge) {
      showDialog(npcTitle(n), dlg('talkTo.the-big-badger-snuffles-your'), [
        { label: dlg('talkTo.bye-badger') }
      ]);
      return;
    }
    if (isKid() && Kids()) {
      Kids().talk(n, npcTitle(n), folkApi); // cards to swap, and the game that's theirs
      return;
    }
    if (isKid()) {
      showDialog(npcTitle(n), KID_HELLO[Math.floor(Math.random() * KID_HELLO.length)], [
        { label: dlg('talkTo.bye') }
      ]);
      return;
    }
    if (n.hire) {
      Hire.talk(n, hireApi);
      return;
    }
    if (n.comp) {
      talkWaiting(n);
      return;
    }
    if (n.dw && window.DelveCrew) {
      if (Math.abs(n.x - wiz.x) > 4) n.face = wiz.x > n.x ? 1 : -1;
      if (window.DurinQuest && DurinQuest.crewTalk(n, folkApi)) return; // the matter of the mug
      DelveCrew.talk(n, crewApi);
      return;
    }
    if (Folk && Folk.knows(n.role)) {
      Folk.talk(n, folkApi);
      return;
    }
    const ev = MAP.ev || {},
      st = roomState();
    if (n.role === 'wounded') {
      if (ev.mode === 'join') {
        showDialog(
          ev.name + ', wounded',
          dlg('talkTo.wounded.is-propped-against-the-wall', {
            ev: ev.name,
            either:
              ev.key === 'archer' ? dlg('talkTo.wounded.draw-a-bow') : dlg('talkTo.wounded.swing-a-sword')
          }),
          [
            {
              label: dlg('talkTo.wounded.take-with-you', { ev: ev.name }),
              disabled: allies.length >= MAX_ALLIES,
              fn: () => {
                allies.push({ key: ev.key, level: 0, name: ev.name, hp: null });
                st.done = true;
                n.gone = true;
                toast(dlg('talkTo.wounded.limps-after-you-allies-fight', { ev: ev.name }));
              }
            },
            {
              label: dlg('talkTo.wounded.leave-them-some-bread'),
              fn: () => {
                st.done = true;
              }
            }
          ]
        );
      } else {
        const promised = rescues.some(r => r.room === MAP.id);
        showDialog(
          ev.name + ', wounded',
          promised
            ? dlg('talkTo.wounded.youll-tell-marda-at-the')
            : dlg('talkTo.wounded.cannot-stand-theres-a-safe', { ev: ev.name }),
          promised
            ? []
            : [
                {
                  label: dlg('talkTo.wounded.ill-tell-her'),
                  fn: () => {
                    rescues.push({ name: ev.name, room: MAP.id, where: roomSpec && roomSpec.outside.map });
                    toast(dlg('talkTo.wounded.find-marda-at-the-gleaners'));
                  }
                },
                { label: dlg('talkTo.wounded.not-my-problem') }
              ]
        );
      }
      return;
    }
    if (n.role === 'wenna') {
      showDialog('Wenna the Baker', dlg('talkTo.wenna.a-round-woman-of-ember'), [
        {
          label: dlg('talkTo.wenna.trade-2-cinderglass-for-a'),
          disabled: (spill.fire || 0) < 2,
          fn: () => {
            spill.fire -= 2;
            heal(wizKeys[wizIdx], 20);
            toast(dlg('talkTo.wenna.the-bread-is-hot-enough'));
          }
        },
        {
          label: dlg('talkTo.wenna.ask-about-the-city'),
          fn: () => showDialog('Wenna the Baker', dlg('talkTo.wenna.the-collegium-bought-forty-loaves'), [])
        }
      ]);
      return;
    }
    if (n.role === 'lamplighter') {
      showDialog('The Lamplighter', dlg('talkTo.lamplighter.a-tall-gentle-figure-of'), [
        {
          label: dlg('talkTo.lamplighter.trade-2-nightglass-for-a'),
          disabled: (spill.dark || 0) < 2,
          fn: () => {
            spill.dark -= 2;
            addItem('potion');
            toast(dlg('talkTo.lamplighter.he-pours-a-little-of'));
          }
        },
        {
          label: dlg('talkTo.lamplighter.ask-about-hollowmeres-lanterns'),
          fn: () => {
            showDialog('The Lamplighter', dlg('talkTo.lamplighter.hollowmere-i-walk-out-there'), []);
            if (window.HollowmereHouses) HollowmereHouses.lampsAsked(folkApi); // somebody there would like to know
          }
        },
        ...(window.HollowmereHouses && !isKid() ? HollowmereHouses.extra('lamplighter', folkApi) : []),
        // a lecturer's question for him (js/explore_colleges.js: Dr Crowe's)
        ...(window.ExploreColleges && !isKid() ? ExploreColleges.extra('lamplighter', folkApi) : []),
        ...(window.ClemencyQuest && !isKid() ? ClemencyQuest.extra('lamplighter', folkApi) : [])
      ]);
      return;
    }
  }
  // someone standing about: not gone, and not the wizard you're playing (ExploreFolk.absent)
  function present(n) {
    return !n.gone && !n.inFight && !(Folk && Folk.absent(n, folkApi)); // inFight: drawn by a field battle
  }
  // fat Bulldogs (by request): about half of Wrenford's Bulldogs, picked once per Bulldog, are the fat one
  const FAT_BULLDOG = { sprite: 'sprites/halberdier_fat.png', face: 'portraits/small/halberdier_fat.jpg' };
  function fatBulldog(n) {
    if (n._fat === undefined) n._fat = /^bulldog/.test(n.role) && Math.random() < 0.5;
    return n._fat;
  }
  // the spriteHeight of the roster character whose sprite this is (a gnome or a dwarf drawn as a townsperson)
  let rosterHeights = null;
  function rosterHeight(src) {
    if (!rosterHeights) {
      if (!chars) return 0;
      rosterHeights = {};
      for (const c of Object.values(chars || {}))
        if (c && c.sprite && c.spriteHeight && c.spriteHeight !== 1) rosterHeights[c.sprite] = c.spriteHeight;
    }
    return rosterHeights[src] || 0;
  }
  function drawNpc(n, t) {
    if (n.comp) {
      const al = waitingOf(n);
      if (al) drawAlly({ al, x: n.x, y: n.y, face: wiz.x > n.x ? 1 : -1, moving: false, walk: 0 }, t, 0);
      return;
    }
    let src = n.src || NPC_SPRITE[n.role];
    if (!src && Folk && Folk.knows(n.role))
      src = fatBulldog(n) ? FAT_BULLDOG.sprite : Folk.sprite(n, folkApi);
    if (n.role === 'wounded') {
      const f = fighters[(MAP.ev || {}).key];
      src = f && f.sprite;
    }
    if (!src) return;
    const img = imgOf(src);
    if (!img.complete || !img.naturalWidth) return;
    // an old 192×320 mage spritesheet (stand-ins for townsfolk without art): its first frame, 48×64, facing left
    const sheet = img.naturalWidth === 192 && img.naturalHeight === 320,
      sw = sheet ? 48 : img.naturalWidth,
      sh = sheet ? 64 : img.naturalHeight;
    // dwarves stand short, Varg tall; a roster wizard standing about (Fizzwick, a gnome) keeps the height
    // their battle sprite has (spriteHeight), as in battle and in the party
    const fs =
      (Folk && Folk.FOLK && Folk.FOLK[n.role] && Folk.FOLK[n.role].scale) ||
      n.scale ||
      rosterHeight(src) ||
      1;
    const h = WIZ_H * (n.role === 'wounded' ? 0.8 : 1.05) * fs * (MAP.people || 1),
      w = (h * sw) / sh;
    if (!n.asleep && !n.lift) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(n.x, n.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    const bob = n.moving ? Math.abs(Math.sin(n.walk)) * 2.5 : 0;
    ctx.translate(n.x, n.y - bob - (n.lift || 0)); // lift: up on a roof (Ilva Evenlode)
    if (n.fade != null) ctx.globalAlpha = n.fade;
    if (n.face < 0) ctx.scale(-1, 1); // a walking dwarf faces the way they go
    if (n.moving) ctx.rotate(Math.sin(n.walk) * 0.025);
    if (n.asleep) {
      // lying down along the bed, head to one side (the bed's base is just behind them, so they draw over it)
      ctx.filter = 'brightness(0.8)';
      const bk = n.dw && n.dw.bedKind; // the Delve's own beds: a box bed lies aslant, a bunk has shelves
      if (bk === 'dvBed') {
        if (n.face < 0) ctx.scale(-1, 1); // the bed isn't mirrored, so neither is who's in it
        ctx.translate(15, -70);
        ctx.rotate(-Math.PI / 2 + 0.62);
      } else {
        ctx.translate(h / 2, bk === 'dvBunk' ? -70 : -64);
        ctx.rotate(-Math.PI / 2);
      }
      ctx.translate(0, w / 2);
    }
    if (n.role === 'wounded') {
      ctx.filter = 'saturate(0.5) brightness(0.85)';
      ctx.scale(-1, 0.8);
    } // slumped, facing in
    else if (NPC_SPRITE[n.role] || n.shimmer) ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t / 200); // named Echoes shimmer; people don't
    if (n.alpha != null) ctx.globalAlpha *= Math.max(0, Math.min(1, n.alpha)); // fading (Clemency's Echo)
    if (n.flip) ctx.scale(-1, 1); // facing left
    if (sheet) ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, sw, sh, -w / 2, -h, w, h);
    ctx.restore();
    if (n.asleep) {
      // z z z rising over a sleeper
      ctx.save();
      ctx.font = 'italic bold 13px serif';
      ctx.fillStyle = 'rgba(220,225,255,0.85)';
      for (let i = 0; i < 3; i++) {
        const k = (t / 1400 + i / 3) % 1;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.85;
        ctx.fillText('z', n.x - (n.face < 0 ? -1 : 1) * (h / 2 - 4) + k * 14, n.y - 78 - k * 22);
      }
      ctx.restore();
    }
    // ?placeholders (or localStorage wd-show-ph = 1): tag people still drawn with stand-in art
    if (showPlaceholders() && Folk && Folk.placeholder && Folk.placeholder(n)) {
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      const lab = 'PH ' + n.role;
      const tw = ctx.measureText(lab).width + 8;
      ctx.fillStyle = 'rgba(255,40,160,0.88)';
      ctx.fillRect(n.x - tw / 2, n.y - h - 20, tw, 17);
      ctx.fillStyle = '#fff';
      ctx.fillText(lab, n.x, n.y - h - 7);
      ctx.restore();
    }
  }

  // read once (a URL search and a localStorage read for every person every frame was waste); reload to change it
  let phShow = null;
  const showPlaceholders = () =>
    phShow != null ? phShow : (phShow = !!(window.Placeholders && Placeholders.show()));

  // ── the satchel: what you carry, who's with you, what you've found ──
  const esc = t =>
    String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const crystalCache = {};
  // a piece of the loot sheet (a quintessence crystal, a potion), as a small image
  function pieceSrc(name) {
    if (crystalCache[name]) return crystalCache[name];
    const q = rects[name];
    if (!q || !atlases[q[4]]) return '';
    const c = document.createElement('canvas');
    c.width = q[2];
    c.height = q[3];
    c.getContext('2d').drawImage(atlases[q[4]], q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    return (crystalCache[name] = c.toDataURL());
  }
  const crystalSrc = elm => pieceSrc('q_' + elm);
  function allyMax(a) {
    if (a.wizard && chars[a.key]) {
      const lv =
        isCompanion(a) && a.level && typeof SURVIVAL_LEVELS !== 'undefined' && SURVIVAL_LEVELS[a.level];
      const base = chars[a.key].hp,
        g = chars[a.key].compGrow == null ? 1 : chars[a.key].compGrow; // as exploreWizardCfg (js/duel/modes/explore_battle.js)
      return wizHpOf(lv ? Math.round(base * (1 + (lv.hp - 1) * g)) : base);
    }
    const k = bodyKey(a),
      f = fighters[k];
    if (f && a.level && typeof trainedCfg === 'function') return trainedCfg(k, a.level, basicsOf(a)).hp; // a fighter grows by level
    return f ? f.hp : 30;
  }
  function openBag(tab) {
    if (FieldB && FieldB.active()) return toast('Not in the middle of a fight!');
    bagOpen = true;
    keys.clear();
    target = null;
    hideSay();
    if (tab) bagTab = tab;
    invSel = null;
    if (invWho >= allies.length) invWho = -1;
    bagRead = null;
    bagConfirm = null;
    renderBag();
    el.bag.hidden = false;
  }
  function closeBag() {
    bagOpen = false;
    el.bag.hidden = true;
    bagConfirm = null;
  }
  function bar(hp, mx) {
    const f = Math.max(0, Math.min(1, hp / mx));
    return `<span class="ex-bag-bar"><i style="width:${Math.round(f * 100)}%;background:${f > 0.5 ? '#5cc85c' : f > 0.25 ? '#e0b040' : '#e05050'}"></i></span><small>${Math.round(hp)} / ${mx}</small>`;
  }
  let bagTech = null; // the icon tapped on the Techniques tab
  let bagVisitor = null; // whose face is tapped in the Visitors' Book
  function renderBag() {
    const who = profileNow();
    el.bagWho.textContent = who.id === 'guest' ? 'Guest (not saved to a profile)' : who.name + '’s game';
    const tabs = [
      ['party', 'Party'],
      ...(fighterAllies().length ? [['tech', 'Techniques']] : []),
      ['pack', 'Backpack'],
      ['journal', 'Journal']
    ];
    if (!tabs.some(([k]) => k === bagTab)) bagTab = 'party';
    const due = fighterAllies().some(a => TechPath.choosing(pathOf(a)));
    el.bagTabs.innerHTML = tabs
      .map(
        ([k, n]) =>
          `<button class="ex-bag-tab${bagTab === k ? ' on' : ''}" data-tab="${k}" type="button">${n}${k === 'tech' && due ? '<em class="tp-due" title="A technique to choose"></em>' : ''}</button>`
      )
      .join('');
    el.bag
      .querySelector('.ex-bag-box')
      .classList.toggle('ex-inv-wide', bagTab === 'party' || bagTab === 'tech');
    el.bag.querySelector('.ex-bag-box').classList.toggle('ex-inv-pack', bagTab === 'pack');
    let h = '';
    if (bagTab === 'tech') h += renderTechs();
    else if (bagTab === 'party' || bagTab === 'pack') {
      h += bagTab === 'party' ? renderInventory() : renderPack();
    } else {
      const quest = Folk
        ? Folk.journal(folkApi)
            .split('\n')
            .filter(Boolean)
            .map(l => `<div class="ex-bag-task">${esc(l)}</div>`)
            .join('')
        : '';
      h +=
        `<div class="ex-bag-sec">Tasks</div>` +
        quest +
        (rescues.length
          ? rescues
              .map(
                r =>
                  `<div class="ex-bag-task">Tell Old Marda at the Gleaners’ Rest, in Cindergate, that <b>${esc(r.name)}</b> is alive${r.where && MAP_NAMES[r.where] ? ' in ' + MAP_NAMES[r.where] : ''}.</div>`
              )
              .join('')
          : quest
            ? ''
            : '<div class="ex-bag-empty">Nothing promised.</div>');
      // the Visitors' Book: people from the Mainland you've run into (js/explore_travellers.js)
      if (window.ExploreTravellers)
        h += ExploreTravellers.book(
          folkApi,
          bagVisitor,
          () => bagOpen && bagTab === 'journal' && renderBag()
        );
      const places = Object.keys(MAP_NAMES);
      h +=
        `<div class="ex-bag-sec">Places · ${places.filter(p => visited.has(p)).length} / ${places.length}</div><div class="ex-bag-places">` +
        places
          .map(
            p =>
              `<span class="${visited.has(p) ? '' : 'none'}">${visited.has(p) ? esc(MAP_NAMES[p].replace(/^the /, 'The ')) : '???'}</span>`
          )
          .join('') +
        `</div>`;
      const met = window.ExploreBands
        ? window.ExploreBands.BANDS.filter(b => bandState[b.id] && bandState[b.id].met)
        : [];
      if (met.length) {
        const now = Date.now(),
          R = window.ExploreBands.BAND_RULES;
        h +=
          `<div class="ex-bag-sec">Warbands</div>` +
          met
            .map(b => {
              const st = bandState[b.id];
              const how =
                st.beaten && now - st.beaten < R.respawnMs
                  ? 'broken, for now'
                  : st.tollUntil > now
                    ? st.robbed
                      ? 'robbed you blind'
                      : 'paid off, for now'
                    : b.mood === 'hostile'
                      ? 'out for blood'
                      : 'want their toll';
              return `<div class="ex-bag-task"><b style="color:${b.col}">${esc(cap(b.name))}</b> · ${esc(MAP_NAMES[b.map] || b.map)} · ${how}</div>`;
            })
            .join('');
      }
      const B = window.ExploreRooms.BOOKS,
        read = B.filter(b => booksRead.includes(b.id));
      // companions' banter you've overheard on the road (newest first)
      if (overheard.length)
        h +=
          `<div class="ex-bag-sec">Overheard</div>` +
          overheard
            .slice(0, 4)
            .map(
              o =>
                `<div class="ex-bag-task">` +
                o.lines
                  .map(([w, t]) => `<b>${esc(w === 'you' ? yourName() : nameOfKey(w))}:</b> ${esc(t)}`)
                  .join('<br>') +
                `</div>`
            )
            .join('');
      h += `<div class="ex-bag-sec">Lore · ${read.length} / ${B.length}</div>`;
      if (bagRead) {
        const b = B.find(x => x.id === bagRead);
        h += `<div class="ex-bag-book"><b>${esc(b.title)}</b><p>${esc(b.text)}</p><button class="ex-btn" data-act="unread" type="button">← All lore</button></div>`;
      } else
        h += read.length
          ? `<div class="ex-bag-books">` +
            read
              .map(
                b => `<button class="ex-bag-bk" data-book="${b.id}" type="button">📜 ${esc(b.title)}</button>`
              )
              .join('') +
            `</div>`
          : '<div class="ex-bag-empty">Books, letters and scraps turn up in the houses. The Collegium Library keeps its own.</div>';
      h +=
        `<div class="ex-bag-sec">Game</div><div class="ex-bag-row"><span class="ex-bag-name"><small>Saved automatically${who.id === 'guest' ? ' on this device as Guest' : ' to ' + esc(who.name) + '’s profile'}.</small></span>` +
        `<button class="ex-btn ex-bag-danger" data-act="restart" type="button">${bagConfirm === 'restart' ? 'Lose everything? Tap again' : 'Start over'}</button></div>`;
    }
    el.bagBody.innerHTML = h;
  }
  // ── the inventory (the satchel's Party tab; docs/potions-design.md, "The inventory screen"): the party
  // down one side, the chosen person's figure with their gear and belt, the shared backpack, purse and spill.
  // Items move by tap-tap: tap one to pick it up (its card says what it is), then tap where it goes.
  const invBelt = () => beltOf(invWho < 0 ? null : allies[invWho]);
  const itemAt = sl => (!sl ? null : sl.where === 'belt' ? invBelt()[sl.i] : (pack[sl.i] || {}).id) || null;
  function invTap(where, i) {
    const here = { where, i },
      id = itemAt(here);
    if (invSel && invSel.where === where && invSel.i === i)
      invSel = null; // put it down again
    else if (!invSel) {
      // an empty belt slot: fill it from the backpack
      const j = pack.findIndex(x => x && ITEMS[x.id].belt);
      if (where === 'belt' && !id && j >= 0) invMove({ where: 'pack', i: j }, here);
      else invSel = id ? here : null;
    } else if (!invMove(invSel, here)) invSel = id ? here : null;
  }
  // move what's at `from` to `to` (a belt slot takes one item; the backpack takes the lot); true if it moved
  function invMove(from, to) {
    const id = itemAt(from);
    if (!id) return false;
    const b = invBelt();
    if (to.where === 'belt') {
      if (!ITEMS[id].belt) {
        toast("That doesn't go on a belt.");
        return false;
      }
      if (from.where === 'belt') [b[from.i], b[to.i]] = [b[to.i], b[from.i]];
      else {
        if (b[to.i]) {
          if (b[to.i] === id) return false;
          addItem(b[to.i]);
        }
        const x = pack[from.i];
        if (!--x.n) pack[from.i] = null;
        b[to.i] = id;
      }
    } else {
      if (from.where === 'belt') {
        b[from.i] = null;
        const there = to.i >= 0 && pack[to.i];
        if (to.i >= 0 && !there && !pack.some(x => x && x.id === id)) pack[to.i] = { id, n: 1 };
        else addItem(id);
      } else {
        if (to.i < 0 || to.i === from.i) return false;
        [pack[from.i], pack[to.i]] = [pack[to.i], pack[from.i]];
      }
    }
    invSel = null;
    renderSpill();
    save();
    return true;
  }
  // drink the picked-up draught: whoever you're looking at drinks it (outside a fight it mends for good)
  function invDrink() {
    const did = itemAt(invSel);
    if (!drinkable(did)) return;
    const H = ITEMS[did].heal,
      al = invWho < 0 ? null : allies[invWho];
    if (invSel.where === 'belt') invBelt()[invSel.i] = null;
    else {
      const x = pack[invSel.i];
      if (!--x.n) pack[invSel.i] = null;
    }
    invSel = null;
    if (isRemedy(did)) return drinkRemedy(did, al);
    if (!al) {
      const key = wizKeys[wizIdx];
      heal(key, Math.ceil(maxHp(key) * H));
      toast('You drink the ' + ITEMS[did].name.toLowerCase() + '. Warmth spreads through you.');
    } else {
      const mx = allyMax(al);
      al.hp = Math.min(mx, (al.hp == null ? mx : al.hp) + Math.ceil(mx * H));
      if (al.hp >= mx) al.hp = null;
      toast(al.name + ' drinks the potion.');
    }
  }
  // drink the picked-up elixir (yours: companions don't take them); it's only used up if it's drunk
  function invElixir() {
    const id = itemAt(invSel);
    if (!isElixir(id) || !ITEMS[id].when || !drinkElixir(id)) return;
    if (invSel.where === 'belt') invBelt()[invSel.i] = null;
    else {
      const x = pack[invSel.i];
      if (!--x.n) pack[invSel.i] = null;
    }
    invSel = null;
  }
  // an antidote: whoever you're looking at drinks it, and their poisoned wound is clean
  function invCure() {
    const id = itemAt(invSel),
      al = invWho < 0 ? null : allies[invWho];
    if (!id || !ITEMS[id].cure || !isPoisoned(al)) return;
    if (invSel.where === 'belt') invBelt()[invSel.i] = null;
    else {
      const x = pack[invSel.i];
      if (!--x.n) pack[invSel.i] = null;
    }
    invSel = null;
    curePoison(al);
    toast(
      al
        ? dlg('poison.they-drink-the-antidote', { who: String(al.name).split(' ')[0] })
        : dlg('poison.you-drink-the-antidote')
    );
  }
  // an antidote's buttons: for you, or (on the Backpack tab, all) any poisoned companion
  function cureButtons(al, all) {
    const btn = (w, label, ok) =>
      `<button class="ex-btn" data-act="cure" data-w="${w}" type="button"${ok ? '' : ' disabled'}>${label}</button>`;
    if (!all) {
      const ok = isPoisoned(al);
      return btn(
        al ? allies.indexOf(al) : -1,
        ok ? (al ? esc(String(al.name).split(' ')[0]) + ' drinks it' : 'Drink it now') : 'Not poisoned',
        ok
      );
    }
    let h = btn(-1, isPoisoned() ? 'Drink it now' : 'You’re not poisoned', isPoisoned());
    allies.forEach((a, i) => {
      if (a.poison) h += btn(i, esc(String(a.name).split(' ')[0]) + ' drinks it', true);
    });
    return h;
  }
  const elixirBtn = id =>
    isElixir(id) && ITEMS[id].when
      ? `<button class="ex-btn" data-act="elixir" type="button">${ITEMS[id].when === 'fight' ? 'Drink it before the fight' : 'Drink it now'}</button>`
      : '';
  // a remedy: it starts mending; a second while one is working comes straight back up (wasted)
  function drinkRemedy(id, al) {
    const nm = ITEMS[id].name.toLowerCase();
    if (!al) {
      const key = wizKeys[wizIdx];
      if (!mendDone(mending[key]))
        return toast(
          'Your stomach turns over: the ' +
            mending[key].name.toLowerCase() +
            ' is still working, and the ' +
            nm +
            ' comes straight back up. Wasted.'
        );
      mending[key] = startMend(null, id, maxHp(key));
      if (ITEMS[id].cures && isPoisoned()) {
        curePoison(null);
        toast(dlg('poison.the-greater-remedy-draws-it'));
      }
      toast(
        'You drink the ' +
          nm +
          '. A slow, cool steadiness settles in: it will mend you over the next ' +
          ITEMS[id].hours +
          ' hours.'
      );
    } else {
      const who = String(al.name).split(' ')[0];
      if (!mendDone(al.mend))
        return toast(
          who +
            ' goes green and brings the ' +
            nm +
            ' straight back up: the last one is still working. Wasted.'
        );
      al.mend = startMend(null, id, allyMax(al));
      if (ITEMS[id].cures && al.poison) curePoison(al);
      toast(who + ' drinks the ' + nm + '. It will mend them over the next ' + ITEMS[id].hours + ' hours.');
    }
  }
  const drawnItems = {};
  const itemSrc = id =>
    ITEMS[id].draw
      ? drawnItems[id] || (drawnItems[id] = ITEMS[id].draw())
      : ITEMS[id].icon
        ? ITEMS[id].icon()
        : pieceSrc(ITEMS[id].piece);
  function invCell(where, i, id, n) {
    const sel = invSel && invSel.where === where && invSel.i === i;
    return (
      `<button class="iv-c${sel ? ' sel' : ''}" data-slot="${where}" data-i="${i}" type="button"${id ? ` title="${esc(ITEMS[id].name)}"` : ''}>` +
      (id
        ? `<img src="${itemSrc(id)}" alt=""${ITEMS[id].css ? ` style="${ITEMS[id].css}"` : ''}>` +
          (n > 1 ? `<b>${n}</b>` : '')
        : '') +
      `</button>`
    );
  }
  // a figure for the inventory: a still sprite, or the face for an old spritesheet
  function figureOf(key, isFighter) {
    const d = isFighter ? fighters[key] : chars[key];
    const sp = d && d.sprite;
    return sp && !/mage-/.test(sp)
      ? { src: sp, face: false }
      : { src: isFighter ? 'portraits/small/' + key + '.jpg' : faceSrc(key), face: true };
  }
  // a fighter's slots on the Party page: [slot, what it is, icon, what it does, broken?]. The names are in
  // fighters.json (`weapon` {name, icon}, `shield`); the numbers are the ones they fight with (fighterCfg)
  function armsOf(al) {
    if (typeof WheelArt !== 'undefined') WheelArt.install(); // the slots’ icons
    const f = fighters[bodyKey(al)] || {},
      ph =
        typeof trainedCfg === 'function' && f.phys
          ? trainedCfg(bodyKey(al), al.level, basicsOf(al)).phys
          : f.phys || {},
      w = f.weapon || { name: 'Their own', icon: 'sword' },
      suit = suitOf(al);
    const out = [
      [
        'Weapon',
        esc(w.name),
        'wi-' + (w.icon === 'sword' ? 'attack' : w.icon),
        `Attack ${ph.atk}` +
          (ph.pierce ? `, and goes through ${ph.pierce} of armour` : '') +
          (ph.unwieldy ? `. Unwieldy: a ${ph.unwieldy < 0.3 ? 'fifth' : 'third'} of its swings go wide` : '')
      ],
      [
        'Armour',
        suit ? esc((al.armourBroken ? 'Broken ' : '') + suit.name) : 'None',
        suit ? 'wi-suit' : '',
        !suit
          ? ''
          : al.armourBroken
            ? 'Does nothing till a smith mends it'
            : `Takes ${suit.soak} off every blow. Magic and a Grapple ignore it`,
        !!(suit && al.armourBroken)
      ]
    ];
    if (f.shield)
      out.push([
        'Shield',
        esc(f.shield),
        'wi-guard',
        f.trait === 'shieldwall' ? 'Behind it, a Guard halves a spell too' : ''
      ]);
    return out;
  }
  // the party's faces (you, then companions), an HP bar under each; on the Backpack tab (packTab) each shows
  // their belt as four pips, and while you're putting something on a belt (invGive) they glow to be tapped
  function partyFaces(packTab) {
    const key = wizKeys[wizIdx];
    const faceOfAlly = a => esc(allyFace(a));
    const hpF = (hp, mx) => Math.max(0, Math.min(1, hp / mx));
    const pips = b => (packTab ? `<u>${b.map(x => `<s class="${x ? 'f' : ''}"></s>`).join('')}</u>` : '');
    const cls = (w, b) =>
      'iv-p' +
      (!packTab && invWho === w ? ' on' : '') +
      (packTab && invGive ? (b.includes(null) ? ' give' : ' full') : '');
    let h =
      `<button class="${cls(-1, belt)}" data-who="-1" type="button"><img src="${faceSrc(key)}" alt="">` +
      `<i><b style="width:${Math.round(hpF(hpOf(key), maxHp(key)) * 100)}%"></b></i>${pips(belt)}<span>You</span></button>`;
    allies.forEach((a, i) => {
      const mx = allyMax(a),
        b = beltOf(a);
      h +=
        `<button class="${cls(i, b)}" data-who="${i}" type="button"><img src="${faceOfAlly(a)}" alt="">` +
        `<i><b style="width:${Math.round(hpF(a.hp == null ? mx : a.hp, mx) * 100)}%"></b></i>${pips(b)}<span>${esc(String(a.name).split(' ')[0])}</span></button>`;
    });
    for (let i = allies.length; i < MAX_ALLIES; i++)
      h += `<div class="iv-p iv-none"><span>${i ? '' : 'No companions yet'}</span></div>`;
    return h;
  }
  // ── the Techniques tab: each fighter with you, and their path from Recruit to Champion (js/tech_path.js) ──
  const fighterAllies = () => (isKid() ? [] : allies.filter(a => !a.wizard));
  const pathOf = al => ({
    key: bodyKey(al),
    level: al.level || 0,
    basics: basicsOf(al),
    known: !!GIFTS[al.key], // set ones are no surprise
    tech: al.tech || null,
    fixed: !isCompanion(al), // a hired hand never rises
    need: isCompanion(al) ? COMPANION_WINS.map(n => (n ? n + ' fights won' : '')) : []
  });
  function renderTechs() {
    const list = fighterAllies();
    if (!list.includes(allies[invWho]))
      invWho = allies.indexOf(list.find(a => TechPath.choosing(pathOf(a))) || list[0]);
    const al = allies[invWho],
      o = pathOf(al),
      next = isCompanion(al) && COMPANION_WINS[o.level + 1];
    const faces = list
      .map(
        a =>
          `<button class="iv-p${a === al ? ' on' : ''}" data-who="${allies.indexOf(a)}" type="button"><img src="${esc(allyFace(a))}" alt=""><span>${esc(String(a.name).split(' ')[0])}${TechPath.choosing(pathOf(a)) ? '<em class="tp-due"></em>' : ''}</span></button>`
      )
      .join('');
    return (
      `<div class="iv"><div class="iv-party">${faces}</div><div class="iv-page iv-who">` +
      `<div class="iv-head"><b>${esc(al.name)}</b><span class="iv-title">${levelName(o.level) || 'Recruit'}${next ? ` · ${al.wins || 0} of ${next} fights won` : ''}</span></div>` +
      TechPath.html(o, bagTech) +
      `</div></div>`
    );
  }
  function renderInventory() {
    const key = wizKeys[wizIdx],
      al = invWho < 0 ? null : allies[invWho];
    const faceOfAlly = a => esc(allyFace(a));
    const hpF = (hp, mx) => Math.max(0, Math.min(1, hp / mx));
    const party = partyFaces(false);
    // who: name, title, HP, how they are
    let name,
      title,
      hp,
      mx,
      fig,
      chips = '',
      gear,
      extra = '';
    if (!al) {
      const c = chars[key];
      name = c.name;
      title = c.title || '';
      hp = hpOf(key);
      mx = maxHp(key);
      fig = figureOf(key, false);
      if (!mendDone(mending[key]))
        chips += `<span class="iv-chip mend" title="A remedy at work">✚ Mending ${mendLeft(mending[key])} HP over about ${mendHours(mending[key])} h</span>`;
      chips += elixirChips();
      if (isPoisoned())
        chips += `<span class="iv-chip poison" title="A venomous blade's wound: it won't close while you sleep, and it drains you hour by hour. An antidote, a Greater Remedy or a healer cures it.">☠ Poisoned</span>`;
      if (awake >= AWAKE.warn)
        chips += `<span class="iv-chip warn">${awake >= AWAKE.drain ? 'Exhausted' : awake >= AWAKE.tired ? 'Too tired to cast' : 'Weary'}</span>`;
      chips += dressBtn(-1, null, '');
      if (hero) {
        const top = hero.topper && (window.ExploreHero.TOPPERS.find(t => t.id === hero.topper) || {}).name;
        gear = [
          [
            'Staff',
            esc(hero.staff || 'Oak') + (top ? ', ' + esc(top) + ' topper' : ''),
            hero.topper ? `sprites/hero/toppers/${hero.topper}.png` : ''
          ],
          [
            'Robes',
            esc(hero.robe || 'Violet') + ', ' + esc((hero.trim || 'Gold').toLowerCase()) + ' trim',
            ''
          ]
        ];
        extra =
          `<div class="iv-btns"><button class="ex-btn" data-act="look" type="button">Change look</button>` +
          `<button class="ex-btn" data-act="book" type="button">📖 Spell book</button></div>` +
          `<div class="iv-note">${esc(magicLine())}</div>`;
      } else
        gear = [
          ['Staff', '', ''],
          ['Robes', '', '']
        ];
    } else {
      const f = fighters[bodyKey(al)] || {};
      name = al.name;
      const comp = isCompanion(al);
      title =
        (comp && al.level ? levelName(al.level) + ' · ' : '') +
        (al.wizard ? (chars[al.key] || {}).title || '' : f.title || f.name || '') +
        (comp && Talk ? ' · ' + regardWord(al.key) : '');
      mx = allyMax(al);
      hp = al.hp == null ? mx : al.hp;
      fig = coatOf(al)
        ? { src: coatOf(al).sprite, face: false }
        : figureOf(al.wizard ? al.key : bodyKey(al), !al.wizard);
      if (Fighters && Fighters.unpaid(al))
        chips += `<span class="iv-chip warn">Unpaid: she stands and watches</span>`;
      if (al.hire && Hire)
        chips += `<span class="iv-chip${al.hire.late ? ' warn' : ''}">${esc(Hire.note(al, hireApi))}</span>`;
      if (al.wounded) chips += `<span class="iv-chip warn">Struck down: going home to recover</span>`;
      chips += dressBtn(invWho, null, String(name).split(' ')[0]);
      if (guardMax(al)) {
        const gm = guardMax(al),
          gh = al.guards || [gm, gm],
          names = ['Brask', 'Oddny'];
        gh.forEach((h, i) => {
          chips +=
            h <= 0
              ? `<span class="iv-chip warn">${names[i] || 'Guard'} is down: back after a night’s sleep or a dressing</span>`
              : `<span class="iv-chip${h < gm ? ' warn' : ''}">${names[i] || 'Guard'} ${h} / ${gm} HP</span>`;
          chips += dressBtn(invWho, i, names[i] || 'Guard');
        });
      }
      if (!mendDone(al.mend))
        chips += `<span class="iv-chip mend" title="A remedy at work">✚ Mending ${mendLeft(al.mend)} HP over about ${mendHours(al.mend)} h</span>`;
      if (al.poison)
        chips += `<span class="iv-chip poison" title="A poisoned wound: an antidote cures it">☠ Poisoned</span>`;
      if (al.venom && edgeOfAlly(al))
        chips += `<span class="iv-chip poison" title="On their ${EDGE_WORD[edgeOfAlly(al)]} when the next fight starts">🐍 Venom on their ${EDGE_WORD[edgeOfAlly(al)]}: next fight</span>`;
      // lessons (docs/companion-growth-design.md, step 2): XP toward the next, or ready for it
      if (growsByLessons(al))
        chips += readyToLearn(al)
          ? `<span class="iv-chip">✦ Ready to learn</span>`
          : `<span class="iv-chip">${al.xp || 0} / ${nextLesson(al)} XP</span>`;
      gear = al.wizard
        ? [
            ['Staff', '', ''],
            ['Robes', '', '']
          ]
        : armsOf(al);
      // a companion goes home to wait; a hireling leaves for good
      extra =
        `<div class="iv-btns"><button class="ex-btn" data-act="talkal" data-i="${invWho}" type="button">💬 Talk</button>` +
        `<button class="ex-btn" data-act="dismiss" data-i="${invWho}" type="button" title="${comp ? 'They wait for you at ' + esc(HOMES[homeFor(al)].name) : 'They leave you for good'}">` +
        `${bagConfirm === 'dismiss' + invWho ? 'Sure? Tap again' : comp ? 'Send home' : 'Let go'}</button></div>`;
    }
    const slot = ([n, t, img, , broken]) =>
      `<div class="iv-s${broken ? ' broken' : ''}"${t ? ` title="${t}"` : ''}>${/^wi-/.test(img) ? `<svg class="iv-ico" viewBox="0 0 24 24"><use href="#${img}"/></svg>` : img ? `<img src="${img}" alt="">` : ''}<em>${n}</em>${t ? `<small>${t}</small>` : ''}</div>`;
    const later = n =>
      `<div class="iv-s later" title="Not yet: ${n.toLowerCase()}s come later"><em>${n}</em></div>`;
    const b = invBelt();
    let h = `<div class="iv"><div class="iv-party">${party}</div><div class="iv-page iv-who">`;
    h +=
      `<div class="iv-head"><b>${esc(
        String(name)
          .toLowerCase()
          .replace(/(^|[\s'-])(\p{L})/gu, (m, p, c) => p + c.toUpperCase())
      )}</b><span class="iv-title">${esc(title)}</span></div>` +
      `<div class="iv-hp"><span>HP ${Math.round(hp)} / ${mx}</span><i><u style="width:${Math.round(hpF(hp + mendLeft(al ? al.mend : mending[key]), mx) * 100)}%"></u><b style="width:${Math.round(hpF(hp, mx) * 100)}%"></b></i>${chips}</div>`;
    h +=
      `<div class="iv-doll"><div class="iv-eq">${gear.map(slot).join('')}${gear.length < 3 ? later('Ring') : ''}</div>` +
      `<div class="iv-fig"><img class="${fig.face ? 'face' : ''}" src="${fig.src}" alt=""></div>` +
      `<div class="iv-eq">${gear.length < 3 ? '' : later('Ring')}${later('Amulet')}${later('Charm')}${al && !al.wizard ? '' : later('Familiar')}</div></div>`;
    // a fighter's arms, and what they do for them
    if (al && !al.wizard)
      h += `<div class="iv-arms">${gear
        .map(
          ([n, t, , does, broken]) =>
            `<div${broken ? ' class="broken"' : ''}><b>${n}</b> ${t}${does ? `<small>${does}</small>` : ''}</div>`
        )
        .join('')}</div>`;
    h +=
      `<div class="iv-lab"><span>Belt</span><em>${al ? esc(String(al.name).split(' ')[0]) + ' drinks from it in a fight' : 'drunk in a fight: 🧪 Drink'}</em></div>` +
      `<div class="iv-belt">${b.map((id, i) => invCell('belt', i, id, 1)).join('')}</div>`;
    // a companion's spells and how sure each is (Reliability): pips for mastery, ★ a preferred element
    if (al && growsByLessons(al) && compMagic(al)) {
      const pref = preferOf(al);
      h +=
        `<div class="iv-lab"><span>Spells</span><em>●○○ Practised · ●●○ Drilled · ●●● Mastered · ★ preferred</em></div>` +
        `<div class="iv-spells">${knownSpells(al)
          .map(k => {
            const lv = masteryLv(al, k);
            return `<span title="${MASTERY[lv]}">${esc(spellName(al, k))}${k.startsWith('elem:') && pref.includes(k.slice(5)) ? ' ★' : ''} <i>${lv ? '●'.repeat(lv) + '○'.repeat(3 - lv) : 'fresh'}</i></span>`;
          })
          .join('')}</div>`;
    }
    // a fighter's techniques: what they know, and the way to their path
    if (al && !al.wizard && !isKid()) {
      const o = pathOf(al);
      h +=
        `<div class="iv-lab"><span>Techniques</span></div><div class="iv-techs">${TechPath.row(o)}` +
        `<button class="ex-btn" data-tab="tech" type="button">${TechPath.choosing(o) ? 'Choose a weapon technique' : 'See their path'}</button></div>`;
    }
    // the picked-up item's card
    const id = itemAt(invSel);
    if (id) {
      const it = ITEMS[id],
        hurt = hp < mx;
      h +=
        `<div class="iv-card"><b>${esc(it.name)}</b><p>${esc(it.text)}</p><div class="iv-btns">` +
        (isDraught(id)
          ? `<button class="ex-btn" data-act="drink" type="button"${hurt ? '' : ' disabled'}>${hurt ? (al ? esc(String(al.name).split(' ')[0]) + ' drinks it' : 'Drink it now') : 'Not hurt'}</button>`
          : '') +
        (it.cure ? cureButtons(al, false) : '') +
        (it.coat ? coatButtons(al, false) : al ? '' : elixirBtn(id)) +
        (invSel.where === 'belt'
          ? `<button class="ex-btn" data-act="topack" type="button">Into the backpack</button>`
          : '') +
        `<button class="ex-btn" data-act="unsel" type="button">Put down</button></div>` +
        `<div class="iv-note">Or tap another belt slot to move it there.</div></div>`;
    } else if (b.includes(null) && pack.some(x => x && ITEMS[x.id].belt))
      h += `<div class="iv-note">Tap an empty belt slot to fill it from the backpack.</div>`;
    h += extra;
    // companions waiting at their homes: Bring along where you stand
    if (waiting.length) {
      h += `<div class="iv-lab"><span>Waiting for you</span></div>`;
      h += waiting
        .map((a, i) => {
          const here = atHome(a) && !a.study,
            room = allies.length < MAX_ALLIES;
          return (
            `<div class="iv-wait"><img src="${esc(allyFace(a))}" alt=""><span>${esc(a.name)}<small>At ${esc(homeName(a))}${Talk ? ' · ' + regardWord(a.key) : ''}${a.study ? '<br>' + esc(studyNote(a)) + (studyDone(a) ? ': talk to them there' : '') : ''}</small></span>` +
            `<button class="ex-btn" data-act="recall" data-i="${i}" type="button" ${here && room && !a.sulk ? '' : 'disabled'} title="${a.study ? (a.study.heal ? 'Talk to them there once they’ve recovered' : 'Talk to them where they’re studying') : a.sulk ? 'They won’t come till you’ve made it up to them' : !here ? 'Go there to bring them along' : !room ? 'Your party is full: send someone home first' : ''}">Bring along</button></div>`
          );
        })
        .join('');
    }
    h += `</div>`;
    return h + `</div>`;
  }
  // a remedy's buttons on the Backpack tab: you, or any hurt companion, drinks it
  function remedyButtons(key) {
    const btn = (w, label, ok, why) =>
      `<button class="ex-btn" data-act="drink" data-w="${w}" type="button"${ok ? '' : ` disabled title="${why}"`}>${label}</button>`;
    const you = hpOf(key) < maxHp(key);
    let h = btn(-1, you ? 'Drink it now' : 'Not hurt', you, '');
    allies.forEach((a, i) => {
      if (a.hp != null && a.hp < allyMax(a))
        h += btn(i, esc(String(a.name).split(' ')[0]) + ' drinks it', true, '');
    });
    return h;
  }
  // the Backpack tab: the party's one backpack, the picked-up item's card (whose belt it goes on), purse, spill
  function renderPack() {
    const id = invSel && invSel.where === 'pack' ? itemAt(invSel) : null;
    if (!id) invGive = false;
    let h = `<div class="iv iv-packtab"><div class="iv-party">${partyFaces(true)}</div>`;
    let card = '';
    if (id) {
      const it = ITEMS[id],
        key = wizKeys[wizIdx],
        room = [belt].concat(allies.map(beltOf)).some(b => b.includes(null));
      card =
        `<div class="iv-card"><b>${esc(it.name)}</b><p>${esc(it.text)}</p><div class="iv-btns">` +
        (it.belt
          ? `<button class="ex-btn${invGive ? ' on' : ''}" data-act="give" type="button"${room ? '' : ' disabled'}>${room ? 'Onto a belt…' : 'Every belt is full'}</button>`
          : '') +
        (isDraught(id)
          ? `<button class="ex-btn" data-act="drink" data-w="-1" type="button"${hpOf(key) < maxHp(key) ? '' : ' disabled'}>${hpOf(key) < maxHp(key) ? 'Drink it now' : 'Not hurt'}</button>`
          : '') +
        (isRemedy(id) ? (invGive ? '' : remedyButtons(key)) : '') +
        (it.cure && !invGive ? cureButtons(null, true) : '') +
        (invGive ? '' : it.coat ? coatButtons(null, true) : elixirBtn(id)) +
        `<button class="ex-btn" data-act="unsel" type="button">Put down</button></div>` +
        `<div class="iv-note">${invGive ? 'Tap a face to put it on their belt.' : 'Or tap another slot to move it there.'}</div></div>`;
    }
    h +=
      `<div class="iv-page iv-pack"><div class="iv-lab"><span>Backpack</span><em>shared by the party</em></div>` +
      `<div class="iv-grid">${pack
        .slice(0, Math.max(PACK_SLOTS, pack.length))
        .map((x, i) => invCell('pack', i, x && x.id, x && x.n))
        .join('')}</div>` +
      card +
      `<div class="iv-money"><span class="iv-purse">${purse ? Money.html(purse) : ''}<small>${purse ? Money.say(purse) : 'Not a penny'}</small></span>` +
      (horse
        ? `<span class="iv-horse" title="${horse.hungry ? 'hungry: no faster than walking until stabled' : 'half the time on the roads; stabling ' + Money.say(STABLE_FEE) + ' a night at inns'}">🐎 ${esc(horse.name)}${horse.hungry ? ' (hungry)' : ''}</span>`
        : '') +
      `</div><div class="iv-spill" title="Spill from broken Echoes: quintessence, the stuff of magic">` +
      RING_ELS.map(e => {
        const n = spill[e] || 0;
        return `<span class="${n ? '' : 'z'}" title="${SPILL[e][0]}: ${n}"><img src="${crystalSrc(e)}" alt="">${n}</span>`;
      }).join('') +
      `</div></div></div>`;
    return h;
  }
  function bagClick(e) {
    const t = e.target.closest(
      '[data-tab],[data-act],[data-book],[data-who],[data-slot],[data-visitor],[data-tp],[data-tplearn]'
    );
    if (!t) return;
    if (t.dataset.tp) {
      bagTech = t.dataset.tp;
      return renderBag();
    }
    if (t.dataset.tplearn) {
      const al = allies[invWho],
        pair = al && techChoice(bodyKey(al), al.level || 0, al.tech);
      if (pair && pair.includes(t.dataset.tplearn)) {
        al.tech = t.dataset.tplearn;
        toast(`${al.name} has learnt ${basicInfo(al.tech).name}.`);
        save();
      }
      return renderBag();
    }
    if (t.dataset.who != null) {
      const w = +t.dataset.who;
      bagConfirm = null;
      if (bagTab === 'pack') {
        const id = invSel && itemAt(invSel);
        if (id && ITEMS[id].belt) {
          // the Backpack tab: put the picked-up item on this person's belt
          invWho = w;
          const i = invBelt().indexOf(null);
          if (i < 0) toast((w < 0 ? 'Your' : allies[w].name.split(' ')[0] + '’s') + ' belt is full.');
          else {
            const from = invSel;
            invMove(from, { where: 'belt', i });
            toast('Onto ' + (w < 0 ? 'your' : allies[w].name.split(' ')[0] + '’s') + ' belt.');
            // more left in the stack: keep it in hand, so the next face gets one too
            if (from.where === 'pack' && pack[from.i]) {
              invSel = from;
              return renderBag();
            }
          }
          invGive = false;
          return renderBag();
        }
        bagTab = 'party'; // nothing in hand: show them
      }
      invWho = w;
      invSel = null;
      bagTech = null;
      return renderBag();
    }
    if (t.dataset.slot) {
      invTap(t.dataset.slot, +t.dataset.i);
      return renderBag();
    }
    if (t.dataset.tab) {
      bagTab = t.dataset.tab;
      bagTech = null;
      invSel = null;
      bagRead = null;
      bagConfirm = null;
    } else if (t.dataset.visitor) {
      bagVisitor = bagVisitor === t.dataset.visitor ? null : t.dataset.visitor;
    } else if (t.dataset.book) {
      bagRead = t.dataset.book;
    } else {
      const a = t.dataset.act;
      if (a === 'drink') {
        if (t.dataset.w) invWho = +t.dataset.w;
        invDrink();
        renderHp();
        renderSpill();
        save();
      } else if (a === 'coat') {
        invCoat(+t.dataset.w);
        save();
      } else if (a === 'cure') {
        if (t.dataset.w) invWho = +t.dataset.w;
        invCure();
        renderHp();
        save();
      } else if (a === 'elixir') {
        invElixir();
        renderTired();
        save();
      } else if (a === 'unsel') invSel = null;
      else if (a === 'dress') {
        const al = allies[+t.dataset.w];
        dressPerson(+t.dataset.w, t.dataset.g != null ? +t.dataset.g : null);
        renderHp();
        renderSpill();
        save();
      } else if (a === 'give') invGive = !invGive;
      else if (a === 'tobelt') {
        invWho = +t.dataset.w; // whose belt: -1 yours, else an ally's
        const i = invBelt().indexOf(null);
        if (i >= 0) invMove(invSel, { where: 'belt', i });
        toast('Onto ' + (invWho < 0 ? 'your' : allies[invWho].name.split(' ')[0] + '’s') + ' belt.');
      } else if (a === 'topack') invMove(invSel, { where: 'pack', i: -1 });
      else if (a === 'book') {
        closeBag();
        openBook();
        return;
      } else if (a === 'look') {
        closeBag();
        createHero(true);
        return;
      } else if (a === 'unread') bagRead = null;
      else if (a === 'dismiss') {
        const i = +t.dataset.i;
        if (bagConfirm === 'dismiss' + i) {
          const al = allies[i];
          invWho = -1;
          bagConfirm = null;
          if (isCompanion(al)) sendHome(al);
          else {
            allies.splice(i, 1);
            unbelt(al);
            toast(al.name + (al.hire ? ' goes looking for other work.' : ' heads back to the gate.'));
          }
          renderSpill();
          save();
        } else {
          bagConfirm = 'dismiss' + i;
        }
      } else if (a === 'talkal') {
        const al = allies[+t.dataset.i];
        if (al) {
          closeBag();
          talkAlly(al);
        }
        return;
      } else if (a === 'recall') {
        const al = waiting[+t.dataset.i];
        if (al && atHome(al) && allies.length < MAX_ALLIES && !al.sulk && !(al.study && !studyDone(al))) {
          bringAlong(al);
          renderSpill();
          save();
        }
      } else if (a === 'restart') {
        if (bagConfirm === 'restart') {
          bagConfirm = null;
          startOver();
          return;
        }
        bagConfirm = 'restart';
      }
    }
    renderBag();
  }
  async function startOver() {
    closeBag();
    try {
      if (saveKey) localStorage.removeItem(saveKey);
    } catch (e) {}
    applySave(null);
    renderSpill();
    renderHp();
    renderClock();
    await createHero(false);
    await enterMap(START.map, START.spawn);
    toast('A fresh start, at the gates of Wrenford.');
  }

  // ── ground transitions ──
  // Each set is a 3x3 block (tr_<set>_<row><col>, 1 = centre) from tileset3. A tile's
  // four quarters are chosen separately: the top-left quarter looks north and west, and
  // takes the top-left quarter of the edge, corner or centre cell that matches, and so on.
  // That covers one-tile lanes, ends and junctions too, which a plain 3x3 can't.
  const EDGE_SET = {
    R: { set: 'cobble', out: c => c === 'G' || c === 'd' },
    M: { set: 'cobble', out: c => c === 'G' || c === 'd' },
    D: { set: 'dirt', out: c => c === 'G' || c === 'd' },
    W: { set: 'quay', out: c => c !== 'W' },
    O: { set: 'shore', out: c => c !== 'O' },
    c: { set: 'cobble', sfx: '_ash', out: c => c === 'a' || c === 'e' },
    S: { set: 'snow', out: c => c !== 'S' },
    F: { set: 'flood', out: c => c !== 'F' && c !== 'W' },
    X: { set: 'wound', out: c => c !== 'X' },
    Y: { set: 'elfpath', out: c => c !== 'Y' },
    g: { set: 'granite', out: c => 'GdJLn'.includes(c) },
    n: { set: 'snowrock', out: c => c !== 'n' },
    m: { set: 'mpath', out: c => 'GdJLn'.includes(c) }
  };
  function edgeTile(E, x, y, r) {
    const k = groundKind,
      at = (xx, yy) => (k[yy] || [])[xx];
    const out = (xx, yy) => {
      const c = at(xx, yy);
      return c !== undefined && E.out(c);
    }; // off the map counts as more of the same
    const n = out(x, y - 1),
      s = out(x, y + 1),
      w = out(x - 1, y),
      e = out(x + 1, y);
    if (!n && !s && !w && !e) return null; // keep the plain tile (and its variety)
    const cell = (v, h, dy, dx) => (v ? (dy ? 2 : 0) : 1) + '' + (h ? (dx ? 2 : 0) : 1);
    const cells = [cell(n, w, 0, 0), cell(n, e, 0, 1), cell(s, w, 1, 0), cell(s, e, 1, 1)];
    if (cells.every(c => c === cells[0])) {
      const c = cells[0];
      const sfx = E.sfx || (PAL && rects['tr_' + E.set + '_11' + PAL] ? PAL : '');
      if (c[0] !== '1' && c[1] !== '1' && r() < 0.5) return 'tr_' + E.set + '_alt' + c + sfx; // a second drawing of that corner
      return 'tr_' + E.set + '_' + c + sfx;
    }
    return { set: E.set, sfx: E.sfx || (PAL && rects['tr_' + E.set + '_11' + PAL] ? PAL : ''), cells };
  }
  const quarterCache = new Map(),
    BLANK_TILE = document.createElement('canvas');
  // The Delve's ground. Rock and earth are laid as patches of their one square, turned every way and feathered
  // into each other over 8 × 8 tiles (delvePatch), since the square itself repeated shows as wallpaper; magma
  // is the square over 2 × 2 tiles, turned over on every other one so its edges meet.
  // `near`: which sides (N E S W) have something else beside them, for the rock's shadow on the floor and a
  // pool's banks. A map's `wash` tints the bare rock to its layer's stone.
  const DELVE_GROUND = { r: 'dvFloorRough', s: 'dvFloorSoil', t: 'dvWater', x: 'dvMagma1' };
  const POOL_RIM = 0.36; // how much of a pool's outer tile is bank you can stand on (wet())
  function delveTile(c, x, y) {
    const other = c === 't' ? k => k !== undefined && k !== 't' : k => k === 'v';
    const near = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0]
    ].map(([dx, dy]) => (other((groundKind[y + dy] || [])[x + dx]) ? 1 : 0));
    // a pool turning a corner round a point of land
    if (c === 't')
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ])
        near.push(other((groundKind[y + dy] || [])[x + dx]) ? 1 : 0);
    return {
      delve: c,
      at: c === 'x' ? [x & 3, y & 3] : [x & 7, y & 7],
      near,
      wash: (c === 'r' || c === 't') && MAP.wash
    };
  }
  const delvePatches = {};
  function delvePatch(kind) {
    if (delvePatches[kind]) return delvePatches[kind];
    const N = 960,
      D = 300, // a patch's width: the square a shade over its size on the ground (2 tiles)
      q = rects[kind],
      r = P.rng(kind.length * 977 + 5),
      big = document.createElement('canvas'),
      one = document.createElement('canvas'),
      g = big.getContext('2d'),
      o = one.getContext('2d');
    big.width = big.height = N;
    one.width = one.height = D;
    const lay = (cx, cy) => {
      o.globalCompositeOperation = 'source-over';
      o.clearRect(0, 0, D, D);
      o.save();
      o.translate(D / 2, D / 2);
      o.rotate((Math.floor(r() * 4) * Math.PI) / 2);
      if (r() < 0.5) o.scale(-1, 1);
      o.drawImage(atlases[q[4]], q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 4, -D / 2, -D / 2, D, D);
      o.restore();
      const f = o.createRadialGradient(D / 2, D / 2, D * 0.3, D / 2, D / 2, D * 0.5);
      f.addColorStop(0, '#000');
      f.addColorStop(1, 'rgba(0,0,0,0)');
      o.globalCompositeOperation = 'destination-in';
      o.fillStyle = f;
      o.fillRect(0, 0, D, D);
      for (const dx of [-N, 0, N])
        for (const dy of [-N, 0, N]) {
          const x = cx + dx - D / 2,
            y = cy + dy - D / 2;
          if (x < N && y < N && x > -D && y > -D) g.drawImage(one, x, y);
        }
    };
    for (let y = 0; y < N; y += 240)
      for (let x = 0; x < N; x += 240)
        g.drawImage(atlases[q[4]], q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 4, x, y, 240, 240);
    // two rounds of patches on a jittered grid, so nothing of the first laying shows
    for (const off of [0, 80])
      for (let y = 0; y < 6; y++)
        for (let x = 0; x < 6; x++) lay(x * 160 + off + r() * 60, y * 160 + off + r() * 60);
    if (kind === DELVE_GROUND.r) {
      // painted dim for the Delve's own small tiles: lifted a little at a wizard's size
      g.globalCompositeOperation = 'overlay';
      g.fillStyle = 'rgba(255,240,225,0.28)';
      g.fillRect(0, 0, N, N);
      g.globalCompositeOperation = 'source-over';
    }
    return (delvePatches[kind] = big);
  }
  function drawDelveTile(m, g) {
    const S = 120,
      [x, y] = g.at,
      fx = (x >> 1) & 1,
      fy = (y >> 1) & 1;
    const square = kind => {
      const q = rects[kind],
        hw = q[2] / 2,
        hh = q[3] / 2;
      m.save();
      m.translate(fx ? S : 0, fy ? S : 0);
      m.scale(fx ? -1 : 1, fy ? -1 : 1);
      m.drawImage(atlases[q[4]], q[0] + ((x & 1) ^ fx) * hw, q[1] + ((y & 1) ^ fy) * hh, hw, hh, 0, 0, S, S);
      m.restore();
    };
    const [n, e, s, w, nw, ne, se, sw] = g.near;
    const patch = kind => m.drawImage(delvePatch(kind), x * S, y * S, S, S, 0, 0, S, S);
    if (g.delve === 'x') square(DELVE_GROUND.x);
    else patch(DELVE_GROUND[g.delve === 's' ? 's' : 'r']);
    if (g.wash) {
      m.fillStyle = g.wash;
      m.fillRect(0, 0, S, S);
    }
    if (g.delve === 't') {
      // the pool, its banks drawn in from whatever dry ground is beside it
      const R = S * POOL_RIM,
        out = S * 0.6; // well past the tile where the pool goes on, so nothing rounds or shades there
      const x0 = w ? R : -out,
        y0 = n ? R : -out,
        x1 = e ? S - R : S + out,
        y1 = s ? S - R : S + out;
      const pool = new Path2D(),
        point = new Path2D();
      pool.roundRect(x0, y0, x1 - x0, y1 - y0, S * 0.3);
      const at = (dry, cx, cy) => {
        if (!dry) return;
        point.moveTo(cx + R, cy);
        point.arc(cx, cy, R, 0, Math.PI * 2);
      };
      at(nw && !n && !w, 0, 0);
      at(ne && !n && !e, S, 0);
      at(se && !s && !e, S, S);
      at(sw && !s && !w, 0, S);
      const under = document.createElement('canvas');
      under.width = under.height = S;
      under.getContext('2d').drawImage(m.canvas, 0, 0);
      m.save();
      m.clip(pool);
      patch(DELVE_GROUND.t);
      m.restore();
      m.save();
      m.clip(point);
      m.drawImage(under, 0, 0);
      m.restore();
      m.strokeStyle = 'rgba(8,14,22,0.55)';
      m.lineWidth = 7;
      m.stroke(pool);
      m.stroke(point);
    } else if (g.delve !== 'x') {
      // the rock's shadow on the floor beside it
      const shade = (gx, gy, a) => {
        const q = m.createLinearGradient(gx < 0 ? S : 0, gy < 0 ? S : 0, gx * 50 + (gx < 0 ? S : 0), gy * 50);
        q.addColorStop(0, `rgba(0,0,0,${a})`);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        m.fillStyle = q;
        m.fillRect(0, 0, S, S);
      };
      if (n) shade(0, 1, 0.5);
      if (w) shade(1, 0, 0.3);
      if (e) shade(-1, 0, 0.3);
    }
  }
  function quarterTile(g) {
    if (g.delve) {
      const key = 'delve' + g.delve + g.at + g.near + (g.wash || '');
      let c = quarterCache.get(key);
      if (c) return c;
      if (!atlases[rects.dvFloorRough[4]]) return BLANK_TILE;
      c = document.createElement('canvas');
      c.width = c.height = 120;
      drawDelveTile(c.getContext('2d'), g);
      quarterCache.set(key, c);
      return c;
    }
    const key = g.set + g.sfx + g.cells.join('');
    let c = quarterCache.get(key);
    if (!c) {
      if (g.cells.some(cc => !atlases[rects['tr_' + g.set + '_' + cc + g.sfx][4]])) return BLANK_TILE; // not loaded yet: don't cache it
      c = document.createElement('canvas');
      c.width = c.height = 120;
      const m = c.getContext('2d');
      g.cells.forEach((cc, i) => {
        const q = rects['tr_' + g.set + '_' + cc + g.sfx],
          dx = i % 2,
          dy = i >> 1,
          hw = q[2] / 2,
          hh = q[3] / 2;
        m.drawImage(atlases[q[4]], q[0] + dx * hw, q[1] + dy * hh, hw, hh, dx * 60, dy * 60, 60, 60);
      });
      quarterCache.set(key, c);
    }
    return c;
  }

  function tileAt(px, py) {
    const x = Math.floor(px / T),
      y = Math.floor(py / T);
    return (groundKind[y] || [])[x];
  }
  // water you can't stand in: rivers less whatever a bridge spans, and ponds less their grassy rim
  function wet(px, py) {
    const t = tileAt(px, py);
    if (t === 'O' || t === 't') {
      const tx = Math.floor(px / T),
        ty = Math.floor(py / T),
        fx = px - tx * T,
        fy = py - ty * T,
        R = T * POOL_RIM;
      const dry = (xx, yy) => (groundKind[yy] || [])[xx] !== t;
      return !(
        (dry(tx - 1, ty) && fx < R) ||
        (dry(tx + 1, ty) && fx > T - R) ||
        (dry(tx, ty - 1) && fy < R) ||
        (dry(tx, ty + 1) && fy > T - R)
      );
    }
    if (t === 'q') return true; // the Undercroft's channel: no bridge crosses it
    if (t !== 'W' && t !== 'X') return false; // X: a hole onto the Wound (inner districts), crossed by rope bridges
    for (const b of bridges) for (const w of b.fb) if (inside(px, py, w)) return false;
    for (const w of MAP.walk || []) if (inside(px, py, w)) return false;
    return true;
  }

  // a sector palette's ground colours on the minimap
  const MINI_PAL = {
    frost: { G: '#c4ccd6', d: '#b4bcc6', R: '#8e98a8', P: '#a8b0bc' },
    drowned: { G: '#24403c', R: '#4c6670', P: '#5a7078', O: '#1d4a70' },
    storm: { G: '#2c3040', R: '#555a74', P: '#62667e' },
    quarry: { G: '#6a6030', R: '#9a8664', P: '#a8946e' },
    gale: { G: '#8a9068', R: '#a8a49a', P: '#b8b4aa' },
    aether: { G: '#3a3050', R: '#6a5490', P: '#7a64a0' },
    gloom: { G: '#1c1824', R: '#3a3048', P: '#443a52' }
  };
  function buildMinimap() {
    const S = 4,
      c = document.createElement('canvas');
    c.width = COLS * S;
    c.height = ROWS * S;
    const m = c.getContext('2d');
    const col = {
      G: '#3f6a2a',
      d: '#5d6a33',
      D: '#7a5a3a',
      R: '#8a8a94',
      M: '#6f7d63',
      P: '#a69a8e',
      W: '#1d4a70',
      K: '#8a5a30',
      O: '#24557a',
      a: '#3d3a32',
      e: '#4e4034',
      c: '#6a6560',
      f: '#857b70',
      S: '#dfe6f0',
      g: '#9a9088',
      n: '#c8ccd0',
      m: '#7a6248',
      F: '#2f6a78',
      X: '#7a2ab0',
      L: '#4a4a26',
      J: '#5f8a32',
      Y: '#8a8478',
      h: '#8e8478',
      v: '#14121a',
      U: '#6e4630',
      Z: '#4d5a34',
      r: '#5a5262',
      s: '#6a4a30',
      t: '#24667a',
      x: '#c8501e'
    };
    Object.assign(col, MINI_PAL[MAP.palette] || {});
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        m.fillStyle = col[groundKind[y][x]] || col.G;
        m.fillRect(x * S, y * S, S, S);
      }
    const k = S / T;
    for (const b of MAP.blocks || []) {
      m.fillStyle = 'rgba(10,8,20,0.55)';
      m.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
    }
    for (const o of objs) {
      const s = sizeOf(o.kind, o.scale);
      if (o.decal) {
        m.fillStyle = o.kind.endsWith('Broken') ? '#5a4a3a' : '#b7a58a';
        for (const b of o.fb) m.fillRect(b.x * k, b.y * k, b.w * k, Math.max(2, b.h * k));
      } else if (/^(house|back|side|tavern|chapel|tower|wr(House|Back|Side))/.test(o.kind)) {
        m.fillStyle =
          { slate: '#7d8ea6', moss: '#5f8a4a', dusk: '#7a55a0', char: '#5e5650', burnt: '#4a4038' }[
            o.kind.split('_')[1]
          ] ||
          (/Slate|^wr/.test(o.kind)
            ? '#7d8ea6'
            : /Purple|tower/.test(o.kind)
              ? '#7a55a0'
              : o.kind === 'chapel'
                ? '#9a948a'
                : '#b4582e');
        m.fillRect((o.x - s.w / 2) * k, (o.y - s.h * 0.6) * k, s.w * k, s.h * 0.6 * k);
      } else if (o.kind === 'tree' || o.kind === 'bush') {
        m.fillStyle = '#1f3d16';
        m.fillRect(o.x * k - 1, o.y * k - 2, 2, 2);
      } else if (o.kind === 'deadtree') {
        m.fillStyle = '#4a3424';
        m.fillRect(o.x * k - 1, o.y * k - 2, 2, 2);
      } else if (o.kind.match(/^(rubble|ruinWall|wallLow|lowwall|arch)/)) {
        m.fillStyle = '#c9c3b6';
        m.fillRect((o.x - s.w / 2) * k, o.y * k - 2, s.w * k, 2);
      } else if (o.lore) {
        m.fillStyle = '#ffd866';
        m.fillRect(o.x * k - 1, o.y * k - 2, 3, 3);
      }
    }
    for (const x of MAP.exits || []) {
      m.fillStyle = '#ffd866';
      m.fillRect(x.x * k, x.y * k, Math.max(3, x.w * k), Math.max(3, x.h * k));
    }
    mini = c;
  }

  // ═══ TRAVEL ════════════════════════════════════════════════════════
  // a sector's recoloured atlas (sprites/ruins/sector_<palette>), loaded the first time you go there
  const palettesLoaded = {};
  async function loadPalette(pal) {
    if (!pal || palettesLoaded[pal]) return;
    const [img, rj] = await Promise.all([
      LoadBar.image('sprites/ruins/sector_' + pal + '.png', PALETTE_EST),
      LoadBar.json('sprites/ruins/sector_' + pal + '.json', NC)
    ]);
    const i = atlases.length;
    atlases.push(img);
    for (const k in rj) rects[k] = [...rj[k], i];
    palettesLoaded[pal] = true;
  }
  function locationOfMap(id) {
    if (world && id && id.startsWith('delve:')) return world.locations.find(l => l.mine); // the hold that was is Stonedeep's
    if (id && id.startsWith('wood:')) id = 'elfhome'; // a hex of the Moriquende
    return world && world.locations.find(l => l.map === id);
  }
  // ── maps built at runtime from the save, by id prefix ('delve:2'): build(id, rects) gives a map object like
  // a maps/*.json file (tools/mapgen/builder.js loads in the browser for it). Built once and kept in mapCache;
  // forgetMaps(prefix) drops them when what they're built from changes.
  const RUNTIME_MAPS = {};
  function runtimeMap(prefix, build) {
    RUNTIME_MAPS[prefix] = build;
  }
  function runtimeOf(id) {
    const i = id.indexOf(':');
    return i > 0 ? RUNTIME_MAPS[id.slice(0, i)] || null : null;
  }
  function forgetMaps(prefix) {
    for (const k in mapCache) if (k.startsWith(prefix + ':')) delete mapCache[k];
  }
  // the walkable Delve: a layer of the hold that was (quests.mine.canon), 'delve:0' (the Topstone) … 'delve:4' (the Heartstone) (js/delve_map.js)
  // and 'delve:old', the First Delve below it (js/explore_durin.js)
  runtimeMap('delve', (id, rects) => {
    const c = (quests.mine || {}).canon,
      Q = window.DurinQuest;
    if (Q && Q.special(id.slice(6))) return c && Q.buildMap(folkApi, getMap);
    return c && window.DelveMap ? window.DelveMap.build(c, +id.slice(6), rects) : null;
  });
  // the walkable Moriquende: a hex of the wood you kept (quests.forest.canon), 'wood:<q>,<r>', painted on its
  // terrain's preset (js/wood_map.js); who's there and its map: js/explore_wood.js
  const Wood = window.ExploreWood || null;
  const Briar_ = window.ExploreBriar || null; // Ysbail's thorns, coming through it (js/explore_briar.js)
  runtimeMap('wood', async (id, rects) => {
    const c = (quests.forest || {}).canon,
      k = id.slice(5),
      Q = window.SylvaraQuest; // her quest's two maps west of the wood, and its way to them
    if (Q && Q.special(k)) return c && Q.buildMap(folkApi, k, getMap);
    const opts = Q && Q.hexOpts(folkApi, k),
      p = c && window.WoodMap && window.WoodMap.presetOf(c, k);
    return p
      ? window.WoodMap.build(c, k, await getMap(p.id), rects, Briar_ && Briar_.onHex(folkApi, k), opts) // … and how far the Briar has come into it
      : null;
  });
  const inWood = () => !!(Wood && MAP && Wood.isWood(MAP.id));
  async function getMap(id) {
    const rt = runtimeOf(id);
    if (rt) {
      if (!mapCache[id]) {
        const m = await rt(id, rects);
        if (!m) throw new Error('map ' + id);
        mapCache[id] = m;
      }
      return mapCache[id];
    }
    if (id.startsWith('room:')) {
      const spec = roomSpec && roomSpec.id === id ? roomSpec : null;
      if (!spec) throw new Error('no room ' + id);
      return window.ExploreRooms.build(spec, rects);
    }
    if (!mapCache[id])
      mapCache[id] = await LoadBar.json('maps/' + id + '.json', NC, MAP_EST).catch(() => {
        throw new Error('map ' + id);
      });
    return kidMap(mapCache[id]);
  }
  function fade(on) {
    el.fade.classList.toggle('on', on);
    return new Promise(res => setTimeout(res, on ? FADE_MS : 0));
  }
  // ── loading screens: a painting (backgrounds/loading_<name>.jpg, 600×800, ~125 KB each, so they show at
  // once), the place's name, a bar and a tip. Shown when Explore opens and whenever a map isn't cached yet
  // or takes a moment to load; a revisit that loads at once is just the fade. The paintings are fetched
  // in the background as soon as this script loads.
  const LOADING_PICS = ['duel', 'wrenford', 'corvanthe', 'gleaners', 'wound', 'library', 'tabletop'];
  const LOADING_MIN_MS = 900,
    LOADING_SLOW_MS = 150;
  const INNER_MAPS = [
    'crucible',
    'drift',
    'conductory',
    'old_schools',
    'sunken_harbour',
    'deep_cut',
    'winter_fair',
    'necropolis'
  ];
  function loadingPicFor(id) {
    if (!id) return LOADING_PICS[(Math.random() * LOADING_PICS.length) | 0];
    if (id === 'wrenford') return Math.random() < 0.75 ? 'wrenford' : 'library';
    if (id === 'old_schools') return 'library';
    if (id === 'hollowmere' || id === 'corvanthe_road') return 'corvanthe';
    if (id === 'gilden') return Math.random() < 0.5 ? 'tabletop' : 'duel';
    if (INNER_MAPS.includes(id)) return 'wound';
    return Math.random() < 0.6 ? 'gleaners' : 'corvanthe'; // the outer sectors
  }
  const TIPS = [
    'Sellswords drink at every inn. A week’s wages buys a week’s steel.',
    'Damage beats Protection, Protection beats Dispel, Dispel beats Damage. Pick in secret, then both spells play out together.',
    'Each spell has its own glyphs. Watch the white glyphs rise, then tap them back in order before the timer runs out.',
    'The ring you cast from sets the strength: the inner ring is two glyphs, the outer ring four.',
    'A ward lasts until it runs out, but it wears a little every round.',
    "A strike in a ward's opposite element unravels it faster: Fire and Water, Air and Earth, Lightning and Ice, Arcane and Dark.",
    'Attack, Guard and Grapple cost no mana. A Guard blocks an Attack and hits back; a Grapple goes straight through a Guard.',
    'Wards stop magic, not blows. Against swords and arrows, Steelhide or a Guard serves you better.',
    'Meditate to skip your spell for +3 mana, but not two rounds running.',
    'A Seal keeps your ward from wearing, and a dispel must break the seal before it can touch the ward.',
    "Your wounds carry from fight to fight. Rest at an inn or a gleaners' camp to recover.",
    'Potions restore a good part of your HP. Drink them from the satchel (🎒 or I).',
    'Walk into the gold chevrons, or press the action button near them, to take a road out.',
    'Destroyed Echoes leave spill, the quintessence of their element. Widow Coyle buys it in Wrenford.',
    'An Echo shrugs off its own element and is torn apart by its opposite.',
    "Toll crews will let you pass for a few shillings. Hostile crews won't ask.",
    'Close in with 🔍, Z, the mouse wheel or a pinch to see people up close.',
    'Echoes sometimes stray across from the sector next door. Look at the colour before you charge in.',
    'Everything is magic, Earth included. Only blows, from fists, blades and arrows, get past a ward.',
    'The deeper you go toward the Wound, the stronger the Echoes and the richer the spill.',
    'A sealed ward takes two dispels: one for the seal, one for the ward.'
  ];
  let loadingShownAt = 0;
  // The bar is LoadBar's (js/load_bar.js): it moves with the bytes really downloaded and the figures
  // really painted, stage by stage (plan: estimated bytes per stage, in the order they run). The
  // estimates below only set how much of the bar each stage gets.
  const ATLAS_EST = 520000,
    PALETTE_EST = 950000,
    MAP_EST = 33000,
    DATA_EST = 82000,
    CORE_EST = 2480000;
  const NPC_FIG_EST = 500000,
    NPC_PAINT = 120000; // a painted townsfolk: its share of the figures, toppers and masks (measured); painting it
  function sheetsEst(data) {
    // what a map still has to fetch: its sheets and palette not yet loaded
    const need = new Set(CORE_ATLASES.map(n => ATLAS_NAMES.indexOf(n)));
    for (const o of data.objects || []) {
      const q = rects[o[0]];
      if (q && q[4] < ATLAS_NAMES.length) need.add(q[4]);
    }
    for (const c of new Set((data.ground || []).join(''))) {
      const q = rects[GROUND_PIECE[c]];
      if (q) need.add(q[4]);
    }
    let n = 0;
    for (const i of need) if (!atlases[i]) n++;
    return n * ATLAS_EST + (data.palette && !palettesLoaded[data.palette] ? PALETTE_EST : 0) + 20000;
  }
  function showLoading(id, name, plan) {
    el.lPic.src = 'backgrounds/loading_' + loadingPicFor(id) + '.jpg';
    el.lName.textContent = name || MAP_NAMES[id] || '';
    el.lTip.textContent = TIPS[(Math.random() * TIPS.length) | 0];
    LoadBar.begin(el.lFill, plan || [MAP_EST, 4 * ATLAS_EST]);
    el.loading.classList.remove('out');
    el.loading.hidden = false;
    loadingShownAt = performance.now();
  }
  async function hideLoading() {
    if (el.loading.hidden) return;
    const wait = LOADING_MIN_MS - (performance.now() - loadingShownAt);
    await LoadBar.finish(180);
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    el.loading.classList.add('out');
    await new Promise(r => setTimeout(r, 300));
    el.loading.hidden = true;
    el.loading.classList.remove('out');
  }
  (function preloadLoading() {
    const go = () =>
      LOADING_PICS.forEach(n => {
        const i = new Image();
        i.src = 'backgrounds/loading_' + n + '.jpg';
      });
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 3000 });
    else setTimeout(go, 1000);
  })();
  // go to a map; at = a spawn name or [x, y]
  async function enterMap(id, at, instant) {
    closeChart();
    if (Wood) Wood.closeMap();
    if (busy) return;
    if (isKid() && kidBarredMap(id) && !instant) {
      toast("🚫 That way's too scary for now. Let's explore somewhere else!");
      return;
    }
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    // a map that isn't cached (or is slow) gets a loading painting over the fade; rooms are built at once
    let slow = null;
    const room = id.startsWith('room:');
    try {
      if (!instant) await fade(true);
      if (!room && el.loading.hidden) {
        if (!mapCache[id]) showLoading(id);
        else
          slow = setTimeout(() => {
            showLoading(id, null, [1, sheetsEst(mapCache[id])]);
            LoadBar.next();
          }, LOADING_SLOW_MS);
      } else if (instant) LoadBar.next(); // opening Explore: its plan's map stage
      // a town's house: its people painted, before the room is laid out round them
      if (window.TownHouses) await TownHouses.prep(folkApi, id);
      if (window.ExploreTravellers) await ExploreTravellers.prep(folkApi, id); // whoever's here from the Mainland
      const data = await getMap(id);
      if (id === 'elfhome' && Wood) Wood.gates(data, folkApi); // its ways into the wood, by the year you kept
      if ((!room || instant) && !el.loading.hidden) LoadBar.next(sheetsEst(data));
      if (!room && !el.loading.hidden && data.name) el.lName.textContent = data.name;
      if (data.interior && roomSpec && roomSpec.outside) await getMap(roomSpec.outside.map).catch(() => {}); // a room plays its town's theme
      await Promise.all([loadPalette(data.palette), atlasesFor(data)]); // this map's sheets, before anything draws from them
      if (window.ExplorePit) await ExplorePit.prep(folkApi, id); // the pit-smith's own art, once it's in
      if (id === 'elfhome' && window.ExploreElfhome) await window.ExploreElfhome.prep(folkApi); // paint Elfhome's people
      if (id === 'gilden' && window.ExploreGilden) await window.ExploreGilden.prep(folkApi); // and Gilden's
      if (id === 'anvilmoot' && window.ExploreBadgers) await window.ExploreBadgers.prep(folkApi); // the King Badgers' days
      if (window.ExploreRoad && ExploreRoad.innOf(id)) await window.ExploreRoad.prep(folkApi); // a wayside inn's
      if (Wood && Wood.isWood(id)) await Wood.prep(folkApi, data.npcs); // the wood's elves
      if (window.SylvaraQuest && (id === 'elfhome' || (Wood && Wood.isWood(id))))
        await SylvaraQuest.prep(folkApi);
      if (window.DurinQuest && /^delve:|^room:anvilmoot#hall$/.test(id)) await DurinQuest.prep(folkApi);
      if (Folk && Folk.prep) await Folk.prep(data.npcs); // townsfolk still standing in: is their art in yet?
      if (data.stroll && data.stroll.folk) await prepStrollFolk(data.stroll.folk); // its own crowd (Anvilmoot's dwarves)
      setupMap(data);
      prefetchAround(data);
      {
        const im = new Image();
        im.src = 'backgrounds/' + arenaHere() + '.jpg';
      } // this place's battle backdrop, so a fight opens on it
      resize();
      const p = Array.isArray(at)
        ? at
        : data.spawns[at] || data.spawns.start || Object.values(data.spawns)[0];
      wiz.x = p[0];
      wiz.y = p[1];
      wiz.face = 1;
      unstick(); // never set down inside a wall (a stall's crates by the Undercroft's trapdoor)
      // a saved spot indoors that the door can't reach (a pocket behind furniture, a lecture bench
      // from an older save) would trap you: start at the door instead
      if (Array.isArray(at) && MAP.interior) {
        const d = data.spawns.door || data.spawns.start;
        if (d && !navPath(d[0], d[1], wiz.x, wiz.y)) {
          wiz.x = d[0];
          wiz.y = d[1];
          unstick();
        }
      }
      exitArmed = false; // arriving in an exit doesn't send you straight back
      const loc = locationOfMap(id);
      if (loc) found.add(loc.id);
      const btl = id.startsWith('bt_'); // a battle map (fightAway) is nowhere: not visited, no story hooks
      if (!/^(room|wood):/.test(id) && !btl) visited.add(id); // (hexes walked: quests.forest.walked)
      if (!isKid() && !btl) {
        if (Year) Year.onMap(folkApi);
        if (window.ExploreElfhome) window.ExploreElfhome.onMap(folkApi);
        if (window.ExploreGilden) window.ExploreGilden.onMap(folkApi);
        if (window.ExploreColleges) window.ExploreColleges.onMap(folkApi); // the lecturers' quests in Corvanthe
        if (window.ClemencyQuest) window.ClemencyQuest.onMap(folkApi); // The Slow Way (Wil / Nell's)
        if (Wood) Wood.onMap(folkApi); // the walkable Moriquende
        if (Briar_) Briar_.onMap(folkApi);
        if (window.SylvaraQuest) window.SylvaraQuest.onMap(folkApi); // Galewood and Briar
        if (window.DurinQuest) window.DurinQuest.onMap(folkApi); // The Ledger of Grudges
        if (Fighters) Fighters.onMap(folkApi); // Ponn on the quay, Iestyn by the Heart Tree
      }
      if (window.TownHouses && !btl) TownHouses.onMap(folkApi); // who's in, who's asleep, and what's been missed
      if (window.ExploreTravellers && !btl) ExploreTravellers.onMap(folkApi);
      if (window.ExploreBadgers) window.ExploreBadgers.onMap(folkApi); // Anvilmoot's badgers in their stalls (little explorers see them too)
      save();
      syncMusic();
    } catch (err) {
      console.error(err);
      toast('That way is blocked.');
    } finally {
      clearTimeout(slow);
      if (!instant) await hideLoading();
      busy = false;
      fade(false);
    }
  }
  // if you're standing somewhere you can't move from (a footprint, water), step to the nearest open spot
  function unstick() {
    if (!blocked(wiz.x, wiz.y)) return;
    for (let r = 8; r <= 6 * T; r += 8) {
      const n = Math.max(8, Math.round(r / 4));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          x = wiz.x + Math.cos(a) * r,
          y = wiz.y + Math.sin(a) * r;
        if (!blocked(x, y)) {
          wiz.x = x;
          wiz.y = y;
          return;
        }
      }
    }
  }
  function save() {
    if (!MAP || !saveKey || !hero) return; // nothing is kept until the wizard has been made
    if (!MAP.interior && MAP.name && !away) lastPlace = MAP.name; // a room is listed under the town it's in
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({
          v: 2,
          t: Date.now(),
          place: lastPlace,
          // away on a battle map (fightAway), keep where you really are
          map: away && away.prev ? away.prev.map : MAP.id,
          // seated in a scene (a lecture), keep where you stood before sitting, not the bench
          x: Math.round(away && away.prev ? away.prev.x : wiz.seated && wiz.standAt ? wiz.standAt.x : wiz.x),
          y: Math.round(away && away.prev ? away.prev.y : wiz.seated && wiz.standAt ? wiz.standAt.y : wiz.y),
          found: [...found],
          inked: inked ? [...inked] : undefined,
          visited: [...visited],
          spill,
          cleared,
          clock: Math.round(clock),
          days,
          stock,
          awake: Math.round(awake),
          road: roadAt,
          trip: trip || undefined,
          horse,
          lightMode,
          vit,
          dressed,
          mending,
          primed,
          elixirFx,
          poisoned,
          purse,
          money: 1, // purse counts pennies (older saves counted 'gold', each now a shilling)
          pack,
          belt,
          allies,
          waiting,
          deeds,
          leading,
          regard,
          talked,
          overheard,
          gifted,
          rescues,
          rooms,
          booksRead,
          quests,
          bands: bandState,
          hero,
          magic,
          book,
          toppers,
          roomSpec: (away && away.prev ? away.prev.interior : MAP.interior) ? roomSpec : null,
          wiz: wizKeys[wizIdx]
        })
      );
    } catch (e) {}
  }
  function loadSave(key) {
    try {
      return key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
    } catch (e) {
      return null;
    }
  }
  // A save's money in pennies. Saves from before the three coins (js/money.js) counted 'gold'; each of those
  // is a shilling now, so a hard-won purse keeps its worth against the new prices.
  const savedPurse = s => (s.money ? s.purse || 0 : Money.fromOldGold(s.gold));
  // the rest of an old save's money: the crews' purses, a road event waiting to play, the room you stood in
  function oldGoldToPennies(s) {
    for (const id in s.bands || {}) {
      const b = s.bands[id];
      if (b && b.purse == null) b.purse = Money.fromOldGold(b.gold);
    }
    [s.trip && s.trip.ev, s.trip && s.trip.pend, s.roomSpec && s.roomSpec.ev].forEach(ev => {
      if (ev && ev.gold != null && ev.purse == null) ev.purse = Money.fromOldGold(ev.gold);
    });
  }
  // everything a save holds, from a save (or a fresh start with none)
  function applySave(s) {
    s = s || {};
    found = new Set(s.found || []);
    inked = s.inked ? new Set(s.inked) : s.t ? null : new Set();
    inkStart = new Map();
    visited = new Set(s.visited || []);
    spill = s.spill || {};
    cleared = s.cleared || {};
    clock = s.clock != null ? s.clock : 9 * 60;
    days = s.days || 0;
    stock = s.stock || {};
    lightMode = s.lightMode || 'auto';
    vit = s.vit || {};
    dressed = s.dressed || {};
    mending = s.mending || {};
    primed = Array.isArray(s.primed) ? s.primed : [];
    elixirFx = s.elixirFx || {};
    poisoned = s.poisoned || {};
    awake = s.awake != null ? s.awake : clock >= 7 * 60 ? clock - 7 * 60 : clock + 17 * 60;
    drainAcc = 0;
    roadAt = s.road || null;
    trip = s.trip || null; // a journey that was on the road (picked up by resumeTrip once the map is up)
    roadPos = null;
    worldBusy = false;
    if (el && el.root) el.root.classList.remove('on-road');
    horse = s.horse || null; // older saves: up since 07:00
    purse = savedPurse(s);
    if (!s.money) oldGoldToPennies(s);
    allies = s.allies || [];
    // wizards' HP was cut for the main game (MAIN_WIZ_HP): an older save's wounds can't be above the new most
    allies.forEach(al => {
      if (al.wizard && al.hp != null) al.hp = Math.min(al.hp, allyMax(al));
    });
    loadPack(s);
    // a save from when Blade Venom was put on you: it goes on a companion's blade or arrows now, so the bottle
    // comes back to the backpack
    if (primed.includes('venom')) {
      primed = primed.filter(k => k !== 'venom');
      addItem('bladeVenom', 1);
    }
    waiting = s.waiting || [];
    // before recovering at home existed, someone sent home Wounded was mended by your next sleep
    waiting.forEach(a => {
      if (a.wounded && !a.study) delete a.wounded;
    });
    deeds = s.deeds || [];
    leading = s.leading || {};
    regard = s.regard || {};
    talked = s.talked || {};
    overheard = s.overheard || [];
    gifted = s.gifted || {};
    banter = null;
    banterT = BANTER.first;
    party = [];
    trail = [];
    rescues = s.rescues || [];
    rooms = s.rooms || {};
    booksRead = s.booksRead || [];
    quests = s.quests || {};
    hero = s.hero || null;
    magic = hero ? s.magic || fullMagic(hero.elem) : freshMagic();
    roomSpec = s.roomSpec || null;
    bandState = s.bands || {};
    lastPlace = s.place || '';
    toppers = s.toppers || [];
    book = s.book || null;
    if (s.map && !/^(room|wood):/.test(s.map)) visited.add(s.map);
    for (const id of found) {
      const l = world && world.locations.find(x => x.id === id);
      if (l && l.map) visited.add(l.map);
    } // older saves knew only world-map places
  }
  function takeExit(x) {
    if (Year && !MAP.interior && !isKid()) {
      const no = Year.blockExit(folkApi, x);
      if (no) {
        if (typeof no === 'string') toast(no); // true: the story said so itself (a dialog)
        return;
      }
    }
    if (x.to && x.to.stairs) {
      climb(x.to.stairs);
      return;
    }
    if (x.to === 'shut') {
      toast(Wood.shutWhy(folkApi)); // Elfhome's ways into the wood, before the year's kept
      return;
    }
    if (x.to === 'out') {
      const o = roomSpec.outside;
      enterMap(o.map, [o.x, o.y + 30]);
      return;
    }
    if (x.to === 'world') {
      // out of the walkable Delve's gate: you stand at Stonedeep on the world map, as if you'd come by road
      if (MAP && MAP.id.startsWith('delve:')) {
        const sd = world.locations.find(l => l.mine);
        if (sd) roadAt = sd.id;
        save();
      }
      openWorld('travel');
    } else enterMap(x.to.map, x.to.spawn);
  }

  // ═══ WORLD MAP ═════════════════════════════════════════════════════
  // Drawn on a 1000 x 700 parchment. From an exit ('travel') you can travel to a place
  // you know; from the 🗺 button ('view') you can only look.
  let worldMode = 'view',
    worldSel = null,
    worldOpen = false;
  // Travel takes time: WORLD_SPEED parchment units an hour on the road, and a journey stops at the first wayside
  // inn on its way (kind 'inn' in maps/world.json: no map of its own), where you can sleep before going on.
  // roadAt is the inn you're at (saved): while it's set the world map stays open.
  const WORLD_SPEED = 25,
    HORSE_SPEED = 2; // a horse (bought from the ostler in Wrenford) halves the hours
  // Stabling: every night you sleep at an inn (a town's, a wayside one, Marda's safe house) your horse costs
  // STABLE_FEE (pennies: hay, oats and a stall). Can't pay, and she goes hungry (horse.hungry): no faster than walking until she's stabled
  // or has grazed at a camp (free). The Healing House's elves see to her for nothing.
  const STABLE_FEE = 6;
  const stableTag = () => (horse ? ' · stabling ' + Money.short(STABLE_FEE) : '');
  function stabling() {
    if (!horse) return '';
    if (purse >= STABLE_FEE) {
      purse -= STABLE_FEE;
      horse.hungry = false;
      renderSpill();
      return ' ' + horse.name + ' is stabled, fed and watered: ' + Money.say(STABLE_FEE) + '.';
    }
    horse.hungry = true;
    return (
      " You can't pay for " +
      horse.name +
      "'s stabling. She goes hungry, and will be no faster than you on foot until she's fed."
    );
  }
  function graze() {
    if (!horse) return '';
    const was = horse.hungry;
    horse.hungry = false;
    return ' ' + horse.name + ' grazes by the camp' + (was ? ' and is fit to ride again.' : '.');
  }
  // on the road (see ON THE ROAD below): the journey under way, saved, and where your mark is on the map
  let trip = null, // {path: [location ids], leg, f (how far along this leg), at (where its event is), pend, ev}
    roadPos = null;
  let roadAt = null,
    horse = null;
  const locById = id => world.locations.find(l => l.id === id);
  function hereLoc() {
    if (trip) return null; // on the road: between places
    return roadAt ? locById(roadAt) : MAP && locationOfMap(MAP.id);
  }
  const hoursFmt = h => {
    const m = Math.round(h * 60);
    return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  };
  // the shortest way by road (each place on it must be on the map), cut at the first inn after the start
  function journey(from, to) {
    if (!from || !to) return null;
    const dist = { [from.id]: 0 },
      prev = {},
      todo = new Set([from.id]);
    while (todo.size) {
      let u = null;
      for (const id of todo) if (u == null || dist[id] < dist[u]) u = id;
      todo.delete(u);
      if (u === to.id) break;
      for (const [a, b] of world.roads) {
        const v = a === u ? b : b === u ? a : null;
        if (!v) continue;
        const V = locById(v);
        if (!V || !visible(V)) continue;
        const d = dist[u] + Math.hypot(V.x - locById(u).x, V.y - locById(u).y);
        if (dist[v] == null || d < dist[v]) {
          dist[v] = d;
          prev[v] = u;
          todo.add(v);
        }
      }
    }
    if (dist[to.id] == null) return null;
    const path = [to.id];
    while (path[0] !== from.id) path.unshift(prev[path[0]]);
    const speed = WORLD_SPEED * (horse && !horse.hungry ? HORSE_SPEED : 1);
    let units = 0,
      inn = null;
    for (let i = 1; i < path.length; i++) {
      const A = locById(path[i - 1]),
        B = locById(path[i]);
      units += Math.hypot(B.x - A.x, B.y - A.y);
      if (!inn && B.kind === 'inn' && i < path.length - 1)
        inn = { stop: B, hours: units / speed, path: path.slice(0, i + 1) };
    }
    return { stop: to, hours: units / speed, inn, path };
  }
  const arriveText = h => {
    const t = (clock + h * 60) % 1440,
      a = Math.floor(t / 60),
      m = Math.floor(t % 60),
      up = awake + h * 60;
    return (
      'about ' +
      (a < 10 ? '0' : '') +
      a +
      ':' +
      (m < 10 ? '0' : '') +
      m +
      (isKid()
        ? ''
        : up >= AWAKE.drain
          ? ', exhausted: it will cost you HP'
          : up >= AWAKE.tired
            ? ', too tired to cast'
            : '')
    );
  };
  const kidBarredLoc = l => isKid() && !!l.map && kidBarredMap(l.map);
  function reachable(l) {
    return !l.locked && !kidBarredLoc(l) && (found.has(l.id) || (l.seenFrom || []).some(id => found.has(id)));
  }
  function visible(l) {
    return l.known || found.has(l.id) || (l.seenFrom || []).some(id => found.has(id));
  }
  // 🗺 / M: the wood's own map while you walk the Moriquende (with a way on to the world map), else the world map
  function openMapView() {
    if (inWood() && !(FieldB && FieldB.active())) {
      keys.clear();
      target = null;
      hideSay();
      if (Wood.openMap(folkApi, el.root, () => openWorld('view'))) return;
    }
    openWorld('view');
  }
  function openWorld(mode) {
    if (FieldB && FieldB.active()) return toast('Not in the middle of a fight!');
    worldMode = mode;
    worldOpen = true;
    worldZoom = 1;
    worldPtrs.clear();
    worldDrag = null;
    inkStart = new Map(); // a drawing cut short starts again
    keys.clear();
    target = null;
    hideSay();
    const here = hereLoc(),
      [WW, WH] = worldDims();
    worldSel = here || null;
    worldView = roadPos
      ? { cx: roadPos.x, cy: roadPos.y }
      : here
        ? { cx: here.x, cy: here.y }
        : { cx: WW / 2, cy: WH / 2 };
    el.world.hidden = false;
    worldPan(0, 0);
    el.worldTitle.textContent = world.name;
    showWorldPanel();
    requestAnimationFrame(drawWorldLoop);
  }
  function closeWorld() {
    if (trip) {
      toast("You're on the road: there's no turning off it here.");
      return;
    }
    if (roadAt) {
      toast("You're on the road: travel on, or back the way you came.");
      return;
    }
    worldOpen = false;
    el.world.hidden = true;
    exitArmed = false;
  }
  function showWorldPanel() {
    if (trip && trip.path) {
      // on the road: where from, where to, nothing to press
      const P = trip.path,
        A = locById(P[Math.min(trip.leg, P.length - 1)]),
        B = locById(P[Math.min(trip.leg + 1, P.length - 1)]),
        dest = locById(P[P.length - 1]),
        R = A && B && Road() ? Road().roadOf(A.id, B.id) : null;
      el.wpName.textContent = R ? R.name.charAt(0).toUpperCase() + R.name.slice(1) : 'On the road';
      el.wpText.textContent =
        'On the road from ' +
        (A ? A.name : '?') +
        ' to ' +
        (B ? B.name : '?') +
        (dest && dest !== B ? ', bound for ' + dest.name : '') +
        '. ' +
        clockLabel() +
        '.';
      el.wpGo.textContent = horse ? '🐎 Riding…' : '🥾 Walking…';
      el.wpGo.disabled = true;
      el.wpInn.hidden = true;
      el.wpMore.hidden = true;
      el.wpWalk.hidden = true;
      return;
    }
    const l = worldSel,
      here = hereLoc();
    el.wpName.textContent = l ? l.name : world.name;
    let text = l ? l.blurb : '';
    const isHere = l && here && l.id === here.id;
    // standing at a hold with no map of its own (Stonedeep): not when you're inside its walkable Delve
    const atHold = isHere && l.kind === 'hold' && !l.map && roadAt === l.id;
    let can = false,
      label = 'Travel',
      inn = null;
    if (!l) {
      label = 'Travel';
    } else if (atHold) {
      const mq = quests.mine || {};
      label = '⛏ Go down into the Delve';
      can = !!window.Mine && !!hero && !!mq.asked;
      if (!mq.asked) text += " The gate wardens turn you away: you've no business here.";
      else if (mq.best) text += ' The Thane has named the Delve ' + mq.best + '.';
    } else if (isHere && l.kind === 'inn' && !l.map) {
      const full = hpOf(wizKeys[wizIdx]) >= maxHp(wizKeys[wizIdx]);
      label = sleepy() || !full ? '🛏 Sleep here' + stableTag() : 'Not tired yet';
      can = sleepy() || !full;
      text += " You've been awake " + Math.floor(awake / 60) + ' hours.';
    } else if (isHere) {
      label = worldMode === 'travel' ? 'Stay here' : 'You are here';
      can = worldMode === 'travel';
    } else if (l.sea && !kidBarredLoc(l)) {
      // over the sea (the Red Wallow): no road, a ship from its port's harbour (js/explore_gilden.js)
      const port = world.locations.find(o => o.id === l.sea);
      label = '⛵ Take ship at ' + (port ? port.name : 'the harbour');
    } else if (l.locked || kidBarredLoc(l)) {
      label = kidBarredLoc(l) ? '🚫 Too scary' : 'Not yet';
    } else if (!reachable(l)) {
      label = 'Unknown';
    } else if (worldMode !== 'travel') {
      label = 'Walk to a road out to travel';
    } else {
      const j = journey(here, l);
      if (!j) {
        label = 'No road there';
      } else {
        can = true;
        inn = j.inn;
        label = (horse ? 'Ride' : 'Travel') + ' (' + hoursFmt(j.hours) + ')';
        if (horse && horse.hungry)
          text += ' ' + horse.name + " is hungry: she'll go no faster than you walk until she's stabled.";
        text +=
          ' ' +
          (horse ? 'On ' + horse.name + ', you' : 'You') +
          "'d arrive " +
          arriveText(j.hours) +
          '.' +
          (j.inn
            ? ' Or stop on the way at ' + j.inn.stop.name + ', arriving ' + arriveText(j.inn.hours) + '.'
            : '');
      }
    }
    el.wpText.textContent = text;
    el.wpGo.textContent = label;
    el.wpGo.disabled = !can;
    el.wpInn.hidden = !inn;
    if (inn) el.wpInn.textContent = 'Stop at ' + inn.stop.name + ' (' + hoursFmt(inn.hours) + ')';
    // a hold has a guest-hall too
    if (atHold && (quests.mine || {}).asked) {
      const full = hpOf(wizKeys[wizIdx]) >= maxHp(wizKeys[wizIdx]);
      el.wpInn.hidden = false;
      el.wpInn.textContent = sleepy() || !full ? '🛏 Sleep in the guest-hall' + stableTag() : 'Not tired yet';
      el.wpInn.disabled = !(sleepy() || !full);
    } else el.wpInn.disabled = false;
    // a hold's third button: a better finished Delve offered as the hold that was
    const more = atHold ? holdMore() : null;
    el.wpMore.hidden = !more;
    if (more) el.wpMore.textContent = more.label;
    // and, once there is a hold that was, a way in to walk it
    const walk = atHold && canWalkHold();
    el.wpWalk.hidden = !walk;
  }
  // the walkable Delve (js/delve_map.js): the hold that was, its gate the way in
  function canWalkHold() {
    const q = quests.mine || {};
    return !!(q.canon && window.DelveMap && window.MapBuilder && hero);
  }
  function walkHold() {
    if (worldBusy || !canWalkHold()) return;
    worldBusy = true;
    fade(true).then(() => {
      worldBusy = false;
      roadAt = null;
      closeWorld();
      fade(false);
      enterMap('delve:0', 'gate').then(() => {
        const c = quests.mine.canon,
          nm = c.ending && c.ending.name ? c.ending.name : 'the Stoneheart Delve';
        toast('Past the gatehouse and in: ' + nm + ', as it was.');
      });
    });
  }
  function holdMore() {
    const q = quests.mine || {};
    // the hold's smith, at the gate: broken armour in your party, a suit at a time
    const mend = q.asked && mendChoices()[0];
    if (mend)
      return {
        label: mend.label,
        go: () => {
          if (mend.disabled) toast(dlg('mendArmour.short'));
          else mend.fn();
          showWorldPanel();
        }
      };
    if (q.canonOffer && !canonFixed())
      return {
        label: '📜 Let this be the hold that was',
        go: () => {
          const name = q.canonOffer.ending ? q.canonOffer.ending.name : 'your new Delve';
          if (takeCanonOffer())
            toast(
              'Durin: "Aye. ' +
                name[0].toUpperCase() +
                name.slice(1) +
                ' it is. That\'s the hold the songs will have."'
            );
          showWorldPanel();
        }
      };
    return null;
  }
  function worldMore() {
    const m = holdMore();
    if (m && !worldBusy) m.go();
  }
  function worldGo(toInn) {
    const l = worldSel;
    if (!l || worldBusy) return;
    const here = hereLoc();
    if (here && l.id === here.id) {
      if (l.kind === 'hold' && !l.map) {
        if (toInn === true) {
          const st = stabling(),
            t = sleep(SLEEP_HEAL.bed);
          save();
          toast("You sleep in Stonedeep's guest-hall. You wake at " + t + '.' + st);
          showWorldPanel();
        } else openMine();
        return;
      }
      if (l.kind === 'inn') {
        const st = stabling(),
          t = sleep(SLEEP_HEAL.bed);
        save();
        toast('You take a bed at ' + l.name + '. You wake at ' + t + '.' + st);
        showWorldPanel();
      } else closeWorld();
      return;
    }
    const no = Year && !isKid() && Year.blockTravel ? Year.blockTravel(folkApi, l) : null;
    if (no) {
      toast(no);
      return;
    }
    let j = journey(here, l);
    if (!j) return;
    if (toInn === true && j.inn) j = j.inn;
    startTrip(j.path);
  }
  let worldBusy = false;

  // ═══ ON THE ROAD ═══
  // A journey is played on the world map leg by leg (`trip`, saved, so a reload picks it up where it
  // stopped): your mark walks the road, the clock runs on, and each leg rolls once whether anything
  // happens on it (js/explore_road.js: highwaymen, wild Varg, goblins, a stray Echo, a stone-wight, or a
  // pedlar, a shrine, a stranger…). If it does, you stop partway along and it plays out there (fights
  // through battle(), with the road's backdrop); then the journey goes on. A lost fight: robbers take a
  // third of your money and half your spill, and you're carried to the nearer end of the road.
  const Road = () => window.ExploreRoad || null;
  const TRIP_MS_PER_HOUR = 230, // how long the mark takes to walk an hour of road
    TRIP_MS_MAX = 2600;
  function legHours(A, B) {
    return Math.hypot(B.x - A.x, B.y - A.y) / (WORLD_SPEED * (horse && !horse.hungry ? HORSE_SPEED : 1));
  }
  function legCtx(A, B, hrs) {
    const R = Road() ? Road().roadOf(A.id, B.id) : { region: 'vale' };
    return {
      a: A.id,
      b: B.id,
      hours: hrs,
      night: darkness() > 0.5,
      kid: isKid(),
      horse: !!(horse && !horse.hungry),
      fleet: fxOn('fleet'),
      horseName: horse ? horse.name : null,
      arena: R.region === 'wild' ? 'forest' : R.region === 'mountain' ? 'quarry' : 'road'
    };
  }
  function startTrip(path) {
    if (!path || path.length < 2) return;
    trip = { path: path.slice(), leg: 0, f: 0, at: null, pend: null, ev: null };
    worldBusy = true;
    el.root.classList.add('on-road');
    save();
    tripStep();
  }
  // carry on: walk the rest of this leg (or up to its event), then the next
  function tripStep() {
    if (!trip) return;
    const P = trip.path;
    if (trip.leg >= P.length - 1) return tripArrive(locById(P[P.length - 1]), locById(P[P.length - 2]));
    const A = locById(P[trip.leg]),
      B = locById(P[trip.leg + 1]);
    if (!A || !B) return tripEnd();
    const hrs = legHours(A, B);
    if (trip.ev) return tripEvent();
    if (trip.at == null) {
      const ev = Road() ? Road().roll(legCtx(A, B, hrs), folkApi) : null;
      trip.at = ev ? 0.3 + Math.random() * 0.4 : 1;
      trip.pend = ev;
      save();
    }
    const f0 = trip.f,
      f1 = Math.max(f0, trip.at);
    tripWalk(A, B, f0, f1, hrs).then(() => {
      if (!trip) return;
      addTime(hrs * (f1 - f0) * 60);
      trip.f = f1;
      if (trip.pend) {
        trip.ev = trip.pend;
        trip.pend = null;
        save();
        return tripEvent();
      }
      trip.leg++;
      trip.f = 0;
      trip.at = null;
      save();
      tripStep();
    });
  }
  // the mark walks the road from f0 to f1 of the way from A to B (the map follows it)
  function tripWalk(A, B, f0, f1, hrs) {
    const ms = Math.min(TRIP_MS_MAX, Math.max(200, hrs * (f1 - f0) * TRIP_MS_PER_HOUR));
    return new Promise(res => {
      const t0 = performance.now();
      const step = () => {
        if (!trip) return res();
        const k = Math.min(1, (performance.now() - t0) / ms),
          f = f0 + (f1 - f0) * k;
        roadPos = { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f };
        worldView = { cx: roadPos.x, cy: roadPos.y };
        worldPan(0, 0);
        if (k < 1) requestAnimationFrame(step);
        else res();
      };
      step();
    });
  }
  // something on the road: js/explore_road.js plays it; then on, or (a lost fight) to the nearer end
  function tripEvent() {
    const P = trip.path,
      A = locById(P[trip.leg]),
      B = locById(P[trip.leg + 1]),
      hrs = legHours(A, B);
    roadPos = { x: A.x + (B.x - A.x) * trip.f, y: A.y + (B.y - A.y) * trip.f };
    worldView = { cx: roadPos.x, cy: roadPos.y };
    worldPan(0, 0);
    showWorldPanel();
    const ctx = legCtx(A, B, hrs);
    const once = fn => {
      let used = false;
      return x => {
        if (used) return;
        used = true;
        fn(x);
      };
    };
    Road().present(folkApi, ctx, trip.ev, {
      done: once(extra => {
        if (!trip) return;
        if (extra) addTime(extra * 60);
        trip.ev = null;
        trip.at = 1;
        save();
        renderHp();
        tripStep();
      }),
      lost: once(o => {
        if (!trip) return;
        let msg = 'You come round by the roadside, hurt.';
        if (o && o.rob) {
          const g = Math.ceil(purse / 3),
            sp = Math.floor(Object.values(spill).reduce((a, n) => a + n, 0) / 2);
          purse -= g;
          if (sp) folkApi.takeSpill(sp);
          msg =
            'You come round in the ditch. They took ' +
            Money.say(g) +
            (sp ? ' and ' + sp + ' spill' : '') +
            ' and left you the boots.';
        }
        const back = trip.f < 0.5,
          to = back ? A : B;
        addTime(2 * 60);
        tripArrive(
          to,
          back ? B : A,
          msg +
            ' A carter going ' +
            (back ? 'back' : 'on') +
            ' to ' +
            to.name +
            ' takes you in the back of the cart.'
        );
      })
    });
  }
  function tripEnd() {
    trip = null;
    roadPos = null;
    worldBusy = false;
    el.root.classList.remove('on-road');
  }
  // the end of the road: a place with a map, or an inn or hold on the world map itself
  function tripArrive(stop, from, msg) {
    tripEnd();
    found.add(stop.id);
    if (!stop.map) {
      roadAt = stop.id;
      worldSel = stop;
      worldView = { cx: stop.x, cy: stop.y };
      worldPan(0, 0);
      save();
      toast(msg || 'You reach ' + stop.name + ". It's " + clockLabel() + '.');
      showWorldPanel();
      return;
    }
    // an inn on the road: you come in at the side you came from
    // (a town with several roads in names the gate for each: `arrive` in maps/world.json)
    const spawn =
      stop.kind === 'inn'
        ? from && from.x < stop.x
          ? 'west'
          : 'east'
        : (from && stop.arrive && stop.arrive[from.id]) || stop.spawn;
    worldBusy = true;
    fade(true).then(() => {
      worldBusy = false;
      roadAt = null;
      closeWorld();
      fade(false);
      enterMap(stop.map, spawn).then(() => {
        toast(msg || 'You reach ' + stop.name + ". It's " + clockLabel() + '.');
      });
    });
  }
  // a save made on the road: back onto the world map where you were, and on with the journey
  function resumeTrip() {
    if (!trip || !trip.path || !locById(trip.path[0])) {
      trip = null;
      return;
    }
    openWorld('travel');
    worldBusy = true;
    el.root.classList.add('on-road');
    tripStep();
  }

  // ═══ THE STONEHEART DELVE ═══════════════════════════════════════════
  // Torvi's letter (js/explore_folk.js, after Finals) puts Stonedeep on the world map; there the Delve
  // (js/mine.js) opens with your own wizard: its duels use your Explore HP (one pool, hp / setHp), it lives in
  // quests.mine.S, and closing it leaves you at Stonedeep on the map. Each name the Thane gives the Delve pays
  // once, only when it beats your best (MINE_PRIZE); a Hold of Renown or better brings Durin into your company.
  const MINE_PRIZE = {
    'a Hole in the Hill': { purse: Money.s(10), spill: 0 },
    'a Fair Working': { purse: Money.s(30), spill: 2 },
    'a Hold of Renown': { purse: Money.c(3), spill: 4 },
    'a Wonder of the Anvilfells': { purse: Money.c(5), spill: 8 }
  };
  const MINE_RANK = Object.keys(MINE_PRIZE);
  // the Xangar pit (js/arena.js): the Pit played with your own wizard and purse, its state in quests.arena.
  // Every bout is a spar on the battle screen (Mother Lagg'virr mends everyone), so wounds never carry out.
  function openArena(view) {
    if (!window.Arena || busy) return;
    const key = wizKeys[wizIdx];
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    running = false;
    const defs = () => {
      if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
    };
    defs();
    window.Arena.open({
      view,
      explore: {
        kid: isKid(), // no betting
        wizKey: () => (defs(), key),
        purse: () => purse,
        party: () => fitAllies().map(a => a.name || (chars[a.key] && chars[a.key].name) || a.key),
        addMoney: n => {
          purse = Math.max(0, purse + n);
        },
        load: () => (quests.arena ? JSON.parse(JSON.stringify(quests.arena)) : null),
        store: st => {
          quests.arena = JSON.parse(JSON.stringify(st));
          save();
        },
        leave: () => {
          el.root.classList.remove('active');
          defs();
        },
        back: () => {
          el.root.classList.add('active');
          resize();
          syncMusic();
        },
        closed: () => {
          running = true;
          busy = false;
          resize();
          syncMusic();
          renderHp();
          save();
          last = performance.now();
          requestAnimationFrame(frame);
        }
      }
    });
  }
  function openMine(o) {
    if (!window.Mine || busy || !hero) return;
    const key = wizKeys[wizIdx],
      q = quests.mine || (quests.mine = {});
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      syncMusic();
      if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
      window.Mine.open({
        explore: {
          wizKey: key,
          name: folkApi.wizName(),
          hp: () => hpOf(key),
          maxHp: () => maxHp(key),
          setHp: v => {
            vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
          },
          state: q.S || null,
          onSave: S => {
            q.S = S;
            save();
          },
          onEnd: (S, E) => mineEnd(q, E, S),
          canon: () => !!q.canon,
          onClose: () => {
            el.root.classList.add('active');
            running = true;
            busy = false;
            resize();
            syncMusic();
            renderHp();
            renderSpill();
            save();
            last = performance.now();
            requestAnimationFrame(frame);
            if (!(o && o.here)) openWorld('travel');
          }
        }
      });
    });
  }
  // the hold that was (docs/companion-quests-design.md, "Replaying"): the first Delve you finish is kept read
  // only (quests.mine.canon, MineEngine.canon) and the walkable hold is built from it. A later finish that the
  // Thane names higher may take its place, your choice at Stonedeep, until Durin's own quest has begun.
  const canonFixed = () => !!(quests.durin && quests.durin.started);
  function keepCanon(q, S, E) {
    if (!S || !window.MineEngine || !MineEngine.canon) return '';
    if (!q.canon) {
      q.canon = MineEngine.canon(S);
      forgetMaps('delve');
      return 'This is the hold that was: Durin will show you round it.';
    }
    const was = MINE_RANK.indexOf(q.canon.ending ? q.canon.ending.name : ''),
      now = MINE_RANK.indexOf(E.name);
    if (now > was && !canonFixed()) {
      q.canonOffer = MineEngine.canon(S);
      return 'Durin asks, at Stonedeep, whether this should be the hold that was.';
    }
    return '';
  }
  function takeCanonOffer() {
    const q = quests.mine || {};
    if (!q.canonOffer || canonFixed()) return false;
    q.canon = q.canonOffer;
    q.canonOffer = null;
    forgetMaps('delve');
    save();
    return true;
  }
  function mineEnd(q, E, S) {
    const was = q.best ? MINE_RANK.indexOf(q.best) : -1,
      now = MINE_RANK.indexOf(E.name),
      out = [];
    const kept = keepCanon(q, S, E);
    if (now >= 0) noteDeed('mine_' + now);
    if (E.kind) approve('heart_' + E.kind);
    if (now > was) {
      const P = MINE_PRIZE[E.name],
        O = was >= 0 ? MINE_PRIZE[q.best] : { purse: 0, spill: 0 };
      const g = P.purse - O.purse,
        sp = P.spill - O.spill;
      if (g > 0) {
        purse += g;
        out.push(Money.say(g) + ' from the Thane');
      }
      if (sp > 0) {
        spill.earth = (spill.earth || 0) + sp;
        out.push(sp + ' ' + SPILL.earth[0]);
      }
      q.best = E.name;
    }
    if (now >= MINE_RANK.indexOf('a Hold of Renown') && !q.durin) {
      q.durin = true;
      folkApi.addAlly({ key: 'durin', wizard: true, name: 'Durin' });
      out.push('Durin himself, who joins your companions');
    }
    save();
    return (out.length ? 'You take from the Delve ' + out.join(', ') + '. ' : '') + kept;
  }

  // ═══ THE MORIQUENDE ═════════════════════════════════════════════════
  // Mother Agathe's errand (js/explore_folk.js, after Finals) leads to Elfhome (maps/elfhome.json; its people
  // in js/explore_elfhome.js). The forest year (js/forest.js) opens from the Watch Table there, fought by your
  // own wizard; it lives in quests.forest.S, and closing it leaves you standing in Elfhome. Your HP is one
  // pool: the year starts its fights from it and writes their wounds back (hp / setHp); the Healing House
  // heals it. Each ending pays once, only when it beats your best (FOREST_PRIZE); the best of all brings
  // Sylvara into your companions.
  const FOREST_PRIZE = {
    song: { purse: Money.c(3), spill: 6 },
    endures: { purse: Money.s(30), spill: 3 },
    scarred: { purse: Money.s(10), spill: 0 },
    fallen: { purse: 0, spill: 0 }
  };
  const FOREST_RANK = ['fallen', 'scarred', 'endures', 'song'];
  function openForest(o) {
    if (!window.Forest || busy || !hero) return;
    const key = wizKeys[wizIdx],
      q = quests.forest || (quests.forest = {}),
      G = (o && o.glass && Wood && q.glass) || null; // Olwen's Glass: a year apart, with no wounds and no prize
    if (o && o.fresh && q.S && q.S.over) q.S = null; // another year (Sylvara offers it after one that fell short)
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      syncMusic();
      if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
      window.Forest.open({
        explore: {
          wizKey: key,
          name: folkApi.wizName(),
          element: hero.elem,
          hp: () => (G ? maxHp(key) : hpOf(key)),
          maxHp: () => maxHp(key),
          setHp: v => {
            if (!G) vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
          },
          state: (G ? G.S : q.S) || null,
          cats: key === 'hero' && magic && !magic.grad ? magic.cats || [] : null,
          rings: key === 'hero' && magic && !magic.grad ? magic.rings || 1 : null,
          onSave: S => {
            (G || q).S = S;
            save();
          },
          scenario: G ? (G.kind === 'plain' ? null : G.kind) : null,
          glass: !!G,
          onEnd: (S, sc) => (G ? Wood.glassEnd(folkApi, S, sc) : forestEnd(q, sc, S)),
          onClose: () => {
            el.root.classList.add('active');
            running = true;
            busy = false;
            resize();
            syncMusic();
            renderHp();
            renderSpill();
            save();
            grace = 1.5;
            last = performance.now();
            requestAnimationFrame(frame);
          }
        }
      });
    });
  }
  // a game with a screen of its own that knows nothing of Explore (the Winks table, the Ossuary Crusade): Explore
  // steps aside, and comes back when that screen closes. For a little explorer's games (js/explore_kids.js)
  function openOver(id, open) {
    if (busy) return;
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      syncMusic();
      open();
      const d = document.getElementById(id);
      const back = new MutationObserver(() => {
        if (d.classList.contains('active')) return;
        back.disconnect();
        el.root.classList.add('active');
        running = true;
        busy = false;
        resize();
        stopTheme();
        syncMusic();
        last = performance.now();
        requestAnimationFrame(frame);
      });
      back.observe(d, { attributes: true, attributeFilter: ['class'] });
    });
  }
  // Run the Narrows (js/sailing.js, from Captain Crake in Gilden): Explore steps aside like the Moriquende;
  // a boarding fight uses your HP, and the run takes six hours at sea
  function openSailing(o) {
    if (!window.Sailing || busy) return;
    const key = wizKeys[wizIdx];
    busy = true;
    keys.clear();
    target = null;
    hideSay();
    save();
    fade(true).then(() => {
      running = false;
      el.root.classList.remove('active');
      fade(false);
      syncMusic();
      if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
      window.Sailing.open({
        explore: {
          wizKey: key,
          kid: isKid(), // one Varg ship, and softer rocks
          element: key === 'hero' && hero ? hero.elem : null,
          runs: o.runs || 0,
          cats: key === 'hero' && magic && !magic.grad ? magic.cats || [] : null,
          tired: () => tired(),
          hp: () => hpOf(key),
          setHp: v => {
            vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
          },
          onEnd: res => {
            addTime(6 * 60);
            return o.onEnd ? o.onEnd(res) : null;
          },
          onClose: () => {
            el.root.classList.add('active');
            running = true;
            busy = false;
            resize();
            syncMusic();
            renderHp();
            renderSpill();
            save();
            grace = 1.5;
            last = performance.now();
            requestAnimationFrame(frame);
          }
        }
      });
    });
  }
  function forestEnd(q, sc, S) {
    if (Wood && Wood.keep(folkApi, q, S)) folkApi.refreshExits(); // the year that was: the wood opens
    q.years = (q.years || 0) + 1;
    if (sc.ending) noteDeed('forest_' + sc.ending);
    const was = q.best ? FOREST_RANK.indexOf(q.best) : -1,
      now = FOREST_RANK.indexOf(sc.ending),
      out = [];
    if (now > was) {
      const P = FOREST_PRIZE[sc.ending],
        O = was >= 0 ? FOREST_PRIZE[q.best] : { purse: 0, spill: 0 };
      const g = P.purse - O.purse,
        sp = P.spill - O.spill;
      if (g > 0) {
        purse += g;
        out.push(Money.say(g));
      }
      if (sp > 0) {
        spill.earth = (spill.earth || 0) + sp;
        out.push(sp + ' ' + SPILL.earth[0]);
      }
      q.best = sc.ending;
    }
    if (sc.ending === 'song' && !q.sylvara) {
      q.sylvara = true;
      folkApi.addAlly({ key: 'sylvara', wizard: true, name: 'Sylvara' });
      out.push('Sylvara herself, who joins your companions');
    }
    save();
    return out.length ? 'You leave the Moriquende with ' + out.join(', ') + '.' : '';
  }
  function worldXY(e) {
    const b = el.worldCv.getBoundingClientRect(),
      f = worldFit();
    return { x: (e.clientX - b.left - f.ox) / f.s, y: (e.clientY - b.top - f.oy) / f.s };
  }
  // The parchment (world.w × world.h) is drawn at the scale WORLD_VIEW of it would fit the screen, so it's
  // bigger than the screen: drag it (or wheel it) about. worldView is the world point at the screen's centre.
  let worldView = null,
    worldDrag = null,
    worldZoom = 1; // × the usual fit: pinch, wheel or the + / − buttons; reset each time the map opens
  const WORLD_ZOOM_MAX = 2.5,
    worldPtrs = new Map(); // fingers down on the map, for the pinch
  const worldDims = () => [world.w || 1000, world.h || 700];
  const WORLD_VIEW = [800, 560]; // how much of the parchment fills the screen (the rest scrolls)
  function worldFit() {
    const w = el.worldCv.clientWidth,
      h = el.worldCv.clientHeight,
      [WW, WH] = worldDims();
    const base = Math.max(Math.min(w / WORLD_VIEW[0], h / WORLD_VIEW[1]), Math.min(w / WW, h / WH)),
      sMin = Math.min(w / WW, h / WH),
      s = Math.max(sMin, Math.min(base * WORLD_ZOOM_MAX, base * worldZoom));
    if (!worldView) worldView = { cx: WW / 2, cy: WH / 2 };
    const axis = (len, full, c) => {
      const m = full * s;
      return m <= len ? (len - m) / 2 : Math.min(0, Math.max(len - m, len / 2 - c * s));
    };
    return { s, ox: axis(w, WW, worldView.cx), oy: axis(h, WH, worldView.cy), w, h };
  }
  function worldPan(dx, dy) {
    // by screen px; kept to where there's map
    const f = worldFit(),
      [WW, WH] = worldDims();
    worldView.cx = Math.max(f.w / 2 / f.s, Math.min(WW - f.w / 2 / f.s, worldView.cx - dx / f.s));
    worldView.cy = Math.max(f.h / 2 / f.s, Math.min(WH - f.h / 2 / f.s, worldView.cy - dy / f.s));
  }
  // zoom by `k` about a point on screen (client px), keeping the parchment under it still
  function worldZoomAt(k, cx, cy) {
    const f0 = worldFit(),
      b = el.worldCv.getBoundingClientRect(),
      sx = cx == null ? f0.w / 2 : cx - b.left,
      sy = cy == null ? f0.h / 2 : cy - b.top,
      px = (sx - f0.ox) / f0.s,
      py = (sy - f0.oy) / f0.s;
    const base = f0.s / worldZoom,
      [WW, WH] = worldDims(),
      sMin = Math.min(f0.w / WW, f0.h / WH);
    worldZoom = Math.max(sMin / base, Math.min(WORLD_ZOOM_MAX, worldZoom * k));
    const s = Math.max(sMin, Math.min(base * WORLD_ZOOM_MAX, base * worldZoom));
    worldView.cx = px - (sx - f0.w / 2) / s;
    worldView.cy = py - (sy - f0.h / 2) / s;
    worldPan(0, 0);
  }
  function worldDown(e) {
    worldPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      el.worldCv.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (worldPtrs.size === 1) worldDrag = { x: e.clientX, y: e.clientY, moved: false };
    else {
      // a second finger: a pinch, never a tap
      const [p, q] = [...worldPtrs.values()];
      worldDrag = {
        pinch: Math.hypot(q.x - p.x, q.y - p.y) || 1,
        x: (p.x + q.x) / 2,
        y: (p.y + q.y) / 2,
        moved: true
      };
    }
  }
  function worldMove(e) {
    if (!worldPtrs.has(e.pointerId)) return;
    worldPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!worldDrag) return;
    if (worldPtrs.size >= 2 && worldDrag.pinch) {
      const [p, q] = [...worldPtrs.values()],
        d = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        mx = (p.x + q.x) / 2,
        my = (p.y + q.y) / 2;
      worldPan(mx - worldDrag.x, my - worldDrag.y);
      worldZoomAt(d / worldDrag.pinch, mx, my);
      worldDrag.pinch = d;
      worldDrag.x = mx;
      worldDrag.y = my;
      return;
    }
    const dx = e.clientX - worldDrag.x,
      dy = e.clientY - worldDrag.y;
    if (!worldDrag.moved && Math.hypot(dx, dy) < 8) return;
    worldDrag.moved = true;
    worldPan(dx, dy);
    worldDrag.x = e.clientX;
    worldDrag.y = e.clientY;
  }
  function worldUp(e) {
    if (!worldPtrs.has(e.pointerId)) return;
    worldPtrs.delete(e.pointerId);
    const d = worldDrag;
    if (worldPtrs.size === 1) {
      // one finger left after a pinch: carry on dragging from it, no tap
      const [p] = [...worldPtrs.values()];
      worldDrag = { x: p.x, y: p.y, moved: true };
      return;
    }
    if (worldPtrs.size) return;
    worldDrag = null;
    if (d && !d.moved && !d.pinch) worldClick(e);
  }
  function worldCancel(e) {
    worldPtrs.delete(e.pointerId);
    if (!worldPtrs.size) worldDrag = null;
  }
  function worldClick(e) {
    const p = worldXY(e),
      f = worldFit();
    let best = null,
      bd = Math.max(40, 30 / f.s); // at least a fingertip on screen
    for (const l of world.locations) {
      if (!visible(l)) continue;
      let d = Math.hypot(l.x - p.x, l.y - p.y);
      // its name counts too (laid out as in drawWorld)
      const sz = l.kind === 'city' ? 22 : l.kind === 'inn' ? 15 : l.kind === 'port' ? 23 : 20,
        ly = l.y + (l.labelDy != null ? l.labelDy : l.kind === 'city' ? 60 : 30),
        lx = l.x + (l.labelDx || 0),
        hw = (l.name.length * sz * 0.5) / 2 + 6;
      if (Math.abs(p.x - lx) <= hw && p.y >= ly - sz - 6 && p.y <= ly + 8) d = Math.min(d, 10);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    if (best) {
      worldSel = best;
      showWorldPanel();
      return;
    }
    const M = WorldInk.moonAt(world, p.x, p.y);
    if (M && darkness() > 0.5) toast(M.tap || 'Moon-letters: Arcana glyphs that show only by moonlight.');
  }
  function drawWorldLoop(t) {
    if (!worldOpen) return;
    drawWorld(t);
    requestAnimationFrame(drawWorldLoop);
  }
  // ── inking in what you find ──
  // `inked` (saved) holds the places already drawn on your map. A place that has come into view since
  // is drawn in the next time the map is open: its country clears, its road is drawn out to it with the
  // quill, then its mark and name. One after another, nearest first. Older saves start with everything inked.
  const INK_MS = 2400,
    INK_GAP = 750,
    INK_WAIT = 400;
  const INK_REACH = {
    city: 360,
    port: 340,
    town: 330,
    university: 350,
    forest: 340,
    inn: 240,
    road: 180,
    hold: 260
  }; // how much country a place clears
  function inkProgress(shown, here, t) {
    if (!inked) inked = new Set(shown.map(l => l.id));
    const fresh = shown.filter(l => !inked.has(l.id) && !inkStart.has(l.id));
    if (fresh.length) {
      const from = here ||
        shown.find(l => inked.has(l.id)) || { x: (world.w || 1000) / 2, y: (world.h || 700) / 2 };
      fresh.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
      let at = Math.max(t + INK_WAIT, ...[...inkStart.values()].map(v => v + INK_GAP));
      for (const l of fresh) {
        inkStart.set(l.id, at);
        at += INK_GAP;
      }
    }
    let done = false;
    for (const [id, st] of inkStart)
      if (t - st >= INK_MS) {
        inked.add(id);
        inkStart.delete(id);
        done = true;
      }
    if (done) save();
    return l =>
      inked.has(l.id)
        ? 1
        : inkStart.has(l.id)
          ? Math.max(0, Math.min(1, (t - inkStart.get(l.id)) / INK_MS))
          : 0;
  }
  function drawWorld(t) {
    const cv = el.worldCv,
      d = Math.min(window.devicePixelRatio || 1, 2);
    const W = cv.clientWidth,
      H = cv.clientHeight;
    if (cv.width !== Math.round(W * d)) {
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
    }
    const g = cv.getContext('2d'),
      f = worldFit();
    g.setTransform(d, 0, 0, d, 0, 0);
    g.fillStyle = '#120e08';
    g.fillRect(0, 0, W, H);
    g.setTransform(d * f.s, 0, 0, d * f.s, d * f.ox, d * f.oy);
    // the parchment and the land, inked once and cached (js/world_ink.js), then the names over it
    WorldInk.loadFonts();
    WorldInk.drawBase(g, world, f.s * d);
    // the unfinished map: what you know is inked, the rest only pencilled in; new places ink themselves in
    const here = hereLoc(),
      shown = world.locations.filter(visible),
      P = inkProgress(shown, here, t);
    const L = id => world.locations.find(l => l.id === id),
      routes = [];
    for (const [a, b] of world.roads) {
      const A = L(a),
        B = L(b);
      if (!visible(A) || !visible(B)) continue;
      // a new road is drawn out from the end you already know
      const pa = P(A),
        pb = P(B),
        [S, E, pr] = pa >= 1 ? [A, B, pb] : pb >= 1 ? [B, A, pa] : [A, B, Math.min(pa, pb)];
      routes.push([S, E, pr]);
    }
    const holes = [];
    for (const l of shown) {
      const p = P(l);
      if (p > 0) holes.push({ x: l.x, y: l.y, r: (INK_REACH[l.kind] || 300) * (0.25 + 0.75 * p) });
    }
    for (const [S, E, pr] of routes) {
      if (pr <= 0) continue;
      const n = Math.max(1, Math.round(Math.hypot(E.x - S.x, E.y - S.y) / 45));
      for (let i = 0; i <= n * pr; i++)
        holes.push({ x: S.x + ((E.x - S.x) * i) / n, y: S.y + ((E.y - S.y) * i) / n, r: 150 });
    }
    WorldInk.drawFog(
      g,
      world,
      holes,
      holes.map(h => Math.round(h.x) + ',' + Math.round(h.y) + ',' + Math.round(h.r / 12)).join(';')
    );
    WorldInk.drawLetters(g, world, holes);
    WorldInk.drawMoon(g, world, darkness(), t);
    for (const [S, E, pr] of routes) WorldInk.road(g, S, E, pr);
    // places
    for (const l of shown) {
      const ink = P(l);
      if (ink <= 0) continue;
      g.save();
      g.globalAlpha = Math.min(1, ink * 1.6);
      if (l.kind === 'city') {
        // the Wound's light over the dead city
        const pulse = 0.75 + 0.25 * Math.sin(t / 700);
        const gl = g.createRadialGradient(l.x, l.y, 6, l.x, l.y, 110);
        gl.addColorStop(0, `rgba(170,110,255,${0.55 * pulse})`);
        gl.addColorStop(1, 'rgba(170,110,255,0)');
        g.fillStyle = gl;
        g.fillRect(l.x - 110, l.y - 110, 220, 220);
        g.strokeStyle = '#3a2810';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(l.x, l.y, 34, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = 1.5;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          g.beginPath();
          g.moveTo(l.x + Math.cos(a) * 34, l.y + Math.sin(a) * 34);
          g.lineTo(l.x + Math.cos(a) * 40, l.y + Math.sin(a) * 40);
          g.stroke();
        }
        g.fillStyle = '#3a2810';
        for (let i = 0; i < 6; i++) {
          const x = l.x - 20 + i * 8,
            h = 8 + ((i * 37) % 14);
          g.fillRect(x, l.y - h / 2, 5, h);
        }
      } else if (l.kind === 'university') {
        // dreaming spires: a ring of towers, standing, with a warm light among them
        const gl = g.createRadialGradient(l.x, l.y, 4, l.x, l.y, 60);
        gl.addColorStop(0, 'rgba(255,215,130,0.45)');
        gl.addColorStop(1, 'rgba(255,215,130,0)');
        g.fillStyle = gl;
        g.fillRect(l.x - 60, l.y - 60, 120, 120);
        g.fillStyle = '#3a2810';
        for (const [dx, h, w] of [
          [-18, 16, 6],
          [-9, 24, 5],
          [0, 30, 6],
          [9, 20, 5],
          [18, 14, 6]
        ]) {
          g.fillRect(l.x + dx - w / 2, l.y + 8 - h, w, h);
          g.beginPath();
          g.moveTo(l.x + dx - w / 2 - 1, l.y + 8 - h);
          g.lineTo(l.x + dx, l.y + 8 - h - 9);
          g.lineTo(l.x + dx + w / 2 + 1, l.y + 8 - h);
          g.fill();
        }
        g.fillRect(l.x - 24, l.y + 6, 48, 5);
      } else if (l.kind === 'forest') {
        g.fillStyle = '#2f4a1c';
        for (const [dx, dy, r] of [
          [-16, 6, 9],
          [0, -4, 11],
          [15, 5, 9],
          [-6, 14, 7],
          [9, 15, 7]
        ]) {
          g.beginPath();
          g.moveTo(l.x + dx, l.y + dy - r * 1.6);
          g.lineTo(l.x + dx + r, l.y + dy + r * 0.6);
          g.lineTo(l.x + dx - r, l.y + dy + r * 0.6);
          g.fill();
        }
      } else if (l.kind === 'town') {
        g.fillStyle = '#3a2810';
        for (const [dx, dy] of [
          [-10, 4],
          [2, -6],
          [12, 6]
        ]) {
          g.fillRect(l.x + dx - 5, l.y + dy - 3, 10, 8);
          g.beginPath();
          g.moveTo(l.x + dx - 7, l.y + dy - 3);
          g.lineTo(l.x + dx, l.y + dy - 10);
          g.lineTo(l.x + dx + 7, l.y + dy - 3);
          g.fill();
        }
      } else if (l.kind === 'port') {
        // a rich harbour city: a ring wall, towers and a dome, an anchor on the water side, a golden glow
        const gl = g.createRadialGradient(l.x, l.y, 4, l.x, l.y, 64);
        gl.addColorStop(0, 'rgba(255,205,90,0.42)');
        gl.addColorStop(1, 'rgba(255,205,90,0)');
        g.fillStyle = gl;
        g.fillRect(l.x - 64, l.y - 64, 128, 128);
        g.strokeStyle = '#3a2810';
        g.fillStyle = '#3a2810';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(l.x, l.y, 22, Math.PI * 0.95, Math.PI * 2.05);
        g.stroke();
        for (const [dx, h] of [
          [-15, 12],
          [-6, 18],
          [6, 15],
          [15, 10]
        ])
          g.fillRect(l.x + dx - 3, l.y + 2 - h, 6, h);
        g.beginPath();
        g.arc(l.x, l.y - 16, 6, Math.PI, 0);
        g.fill();
        g.fillRect(l.x - 22, l.y + 1, 44, 4);
        // the anchor below the quay line
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(l.x, l.y + 8);
        g.lineTo(l.x, l.y + 22);
        g.moveTo(l.x - 5, l.y + 11);
        g.lineTo(l.x + 5, l.y + 11);
        g.moveTo(l.x - 7, l.y + 17);
        g.quadraticCurveTo(l.x, l.y + 26, l.x + 7, l.y + 17);
        g.stroke();
      } else if (l.kind === 'inn') {
        // a wayside inn: one house, a hanging sign and a lit lantern
        g.fillStyle = '#3a2810';
        g.fillRect(l.x - 7, l.y - 3, 14, 10);
        g.beginPath();
        g.moveTo(l.x - 9, l.y - 3);
        g.lineTo(l.x, l.y - 11);
        g.lineTo(l.x + 9, l.y - 3);
        g.fill();
        g.strokeStyle = '#3a2810';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(l.x + 9, l.y - 1);
        g.lineTo(l.x + 15, l.y - 1);
        g.stroke();
        g.fillRect(l.x + 12, l.y, 5, 5);
        const gl = g.createRadialGradient(l.x - 3, l.y + 2, 1, l.x - 3, l.y + 2, 14);
        gl.addColorStop(0, 'rgba(255,200,110,0.7)');
        gl.addColorStop(1, 'rgba(255,200,110,0)');
        g.fillStyle = gl;
        g.fillRect(l.x - 17, l.y - 12, 28, 28);
      } else if (l.kind === 'abroad') {
        // somewhere over the sea (the Red Wallow): a dotted sea-lane from its port, and a little ship off the edge
        const from = world.locations.find(o => o.id === l.sea);
        g.save();
        g.strokeStyle = 'rgba(58,40,16,0.75)';
        g.lineWidth = 1.6;
        g.setLineDash([2, 6]);
        if (from && visible(from)) {
          g.beginPath();
          g.moveTo(from.x + 18, from.y + 14);
          g.quadraticCurveTo((from.x + l.x) / 2 + 30, (from.y + l.y) / 2 + 20, l.x, l.y - 10);
          g.stroke();
        }
        g.setLineDash([]);
        g.fillStyle = '#3a2810';
        g.beginPath(); // the hull
        g.moveTo(l.x - 13, l.y - 4);
        g.lineTo(l.x + 13, l.y - 4);
        g.lineTo(l.x + 8, l.y + 3);
        g.lineTo(l.x - 8, l.y + 3);
        g.closePath();
        g.fill();
        g.fillRect(l.x - 1, l.y - 20, 2, 16); // the mast
        g.fillStyle = '#9a2a1a'; // a red Xangar sail
        g.beginPath();
        g.moveTo(l.x + 1, l.y - 19);
        g.lineTo(l.x + 11, l.y - 8);
        g.lineTo(l.x + 1, l.y - 6);
        g.closePath();
        g.fill();
        g.restore();
      } else if (l.kind === 'hold') {
        // a dwarf hold: a great door cut in the mountain's flank, with a lit lamp over it
        g.fillStyle = '#3a2810';
        g.beginPath();
        g.moveTo(l.x - 16, l.y + 8);
        g.lineTo(l.x - 6, l.y - 14);
        g.lineTo(l.x + 2, l.y - 6);
        g.lineTo(l.x + 9, l.y - 16);
        g.lineTo(l.x + 18, l.y + 8);
        g.closePath();
        g.fill();
        g.fillStyle = '#f0e2c0';
        g.fillRect(l.x - 4, l.y - 2, 8, 10);
        g.fillStyle = '#3a2810';
        g.beginPath();
        g.arc(l.x, l.y - 2, 4, Math.PI, 0);
        g.fill();
        const gl = g.createRadialGradient(l.x, l.y - 8, 1, l.x, l.y - 8, 12);
        gl.addColorStop(0, 'rgba(255,200,110,0.7)');
        gl.addColorStop(1, 'rgba(255,200,110,0)');
        g.fillStyle = gl;
        g.fillRect(l.x - 12, l.y - 20, 24, 24);
      } else {
        g.fillStyle = '#3a2810';
        g.beginPath();
        g.arc(l.x, l.y, 6, 0, Math.PI * 2);
        g.fill();
      }
      // names in an old hand: towns upright, inns small italic, the ruined city in red capitals
      const ly = l.y + (l.labelDy != null ? l.labelDy : l.kind === 'city' ? 60 : 30),
        lx = l.x + (l.labelDx || 0);
      // while it inks in, the name is lettered in from the left (laid out as if whole, so it doesn't slide)
      const name =
        ink >= 1 ? l.name : l.name.slice(0, Math.floor(l.name.length * Math.max(0, (ink - 0.35) / 0.65)));
      if (l.kind === 'city') {
        if (name)
          WorldInk.label(g, { text: l.name, x: lx, y: ly, style: 'danger', size: 22, upto: name.length });
      } else if (name) {
        g.font =
          l.kind === 'inn'
            ? `italic 15px ${WorldInk.FELL}`
            : l.kind === 'port'
              ? `23px ${WorldInk.FELL}`
              : `20px ${WorldInk.FELL}`;
        g.textAlign = 'left';
        const x0 = lx - g.measureText(l.name).width / 2;
        g.strokeStyle = 'rgba(228,212,168,0.85)';
        g.lineWidth = 3.5;
        g.lineJoin = 'round';
        g.strokeText(name, x0, ly);
        g.fillStyle = l.locked ? 'rgba(58,40,16,0.7)' : '#2a1c08';
        g.fillText(name, x0, ly);
        g.textAlign = 'center';
      }
      g.restore();
      if (ink < 1) continue;
      if (worldSel === l) {
        g.strokeStyle = '#9a2a1a';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(l.x, l.y, l.kind === 'city' ? 48 : 22, 0, Math.PI * 2);
        g.stroke();
      }
      if (here === l && !roadPos) {
        const pr = 16 + 4 * Math.sin(t / 250);
        g.strokeStyle = 'rgba(201,140,40,0.95)';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(l.x, l.y, pr, 0, Math.PI * 2);
        g.stroke();
      }
    }
    // on the road: your mark, a pulsing ring with a dot, where you've got to
    if (roadPos) {
      const pr = 11 + 3 * Math.sin(t / 220);
      g.fillStyle = 'rgba(201,140,40,0.95)';
      g.beginPath();
      g.arc(roadPos.x, roadPos.y, 5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(120,60,20,0.9)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(roadPos.x, roadPos.y, pr, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // ═══ UI ════════════════════════════════════════════════════════════
  function buildDom() {
    const d = document.createElement('div');
    d.id = 'explore-screen';
    d.innerHTML = `
    <canvas id="ex-canvas"></canvas>
    <div class="ex-top">
      <button class="ex-btn" id="ex-back" type="button">← Back</button>
      <div class="ex-title" id="ex-title"></div>
      <div class="ex-wiz">
        <button class="ex-btn ex-arrow" id="ex-prev" type="button" aria-label="Previous wizard">◀</button>
        <img id="ex-face" alt=""><span class="ex-who"><span id="ex-name"></span><span class="ex-hp" id="ex-hp"><u></u><i></i><b></b></span><span class="ex-tired" id="ex-tired" hidden></span></span>
        <button class="ex-btn ex-arrow" id="ex-next" type="button" aria-label="Next wizard">▶</button>
      </div>
      <div class="ex-spill" id="ex-spill" hidden></div>
      <button class="ex-btn" id="ex-games" type="button" title="Games" hidden>🎮</button>
      <button class="ex-btn" id="ex-cards" type="button" title="My cards" hidden>🃏</button>
      <button class="ex-btn" id="ex-bagbtn" type="button" title="Satchel (I)">🎒</button>
      <button class="ex-btn" id="ex-mapbtn" type="button" title="World map">🗺</button>
      <button class="ex-btn" id="ex-zoom" type="button" title="Zoom in for a closer look (Z, mouse wheel or pinch)">🔍</button>
      <button class="ex-btn" id="ex-night" type="button" title="Time of day: auto / day / night"></button>
    </div>
    <canvas id="ex-mini" aria-hidden="true"></canvas>
    <div class="ex-hint" id="ex-hint">WASD / arrows to walk · tap or click to walk there · E to inspect or enter · Q to inspect a building at its door · Z, wheel or pinch to zoom · walk off a road to travel</div>
    <button class="ex-btn ex-act" id="ex-act" type="button" hidden>✋ Inspect</button>
    <button class="ex-btn ex-look" id="ex-look" type="button" hidden>✋ Inspect</button>
    <div class="ex-say" id="ex-say" hidden><img class="ex-say-face" alt="" hidden><div class="ex-say-name"></div><div class="ex-say-text"></div></div>
    <div class="ex-toast" id="ex-toast" hidden></div>
    <div class="ex-world" id="ex-world" hidden>
      <div class="ex-world-head"><span id="ex-world-title"></span><button class="ex-btn" id="ex-world-close" type="button">✕ Close</button></div>
      <div class="ex-world-map"><canvas id="ex-world-cv"></canvas><div class="ex-world-zoom"><button class="ex-btn" id="ex-world-zin" type="button" aria-label="Zoom in">+</button><button class="ex-btn" id="ex-world-zout" type="button" aria-label="Zoom out">−</button></div></div>
      <div class="ex-world-panel"><div class="ex-wp-name" id="ex-wp-name"></div><div class="ex-wp-text" id="ex-wp-text"></div>
        <div class="ex-wp-btns"><button class="ex-btn ex-wp-go" id="ex-wp-go" type="button">Travel</button><button class="ex-btn ex-wp-inn" id="ex-wp-inn" type="button" hidden></button><button class="ex-btn ex-wp-inn" id="ex-wp-more" type="button" hidden></button><button class="ex-btn ex-wp-inn" id="ex-wp-walk" type="button" hidden>⛏ Walk your hold</button></div></div>
    </div>
    <div class="ex-bag" id="ex-bag" hidden>
      <div class="ex-bag-box">
        <div class="ex-bag-head"><span class="ex-bag-title">Satchel</span><span class="ex-bag-who" id="ex-bag-who"></span><button class="ex-btn" id="ex-bag-close" type="button">✕</button></div>
        <div class="ex-bag-tabs" id="ex-bag-tabs"></div>
        <div class="ex-bag-body" id="ex-bag-body"></div>
      </div>
    </div>
    <div class="ex-fade" id="ex-fade"></div>
    <div class="ex-loading" id="ex-loading"><img class="exl-pic" id="exl-pic" alt="">
      <div class="exl-name" id="exl-name"></div>
      <div class="exl-foot"><div class="exl-bar"><i id="exl-fill"></i></div><div class="exl-tip" id="exl-tip"></div></div></div>`;
    document.getElementById('app').appendChild(d);
    const $ = s => d.querySelector(s);
    el = {
      root: d,
      cv: $('#ex-canvas'),
      mini: $('#ex-mini'),
      say: $('#ex-say'),
      act: $('#ex-act'),
      look: $('#ex-look'),
      hint: $('#ex-hint'),
      face: $('#ex-face'),
      name: $('#ex-name'),
      night: $('#ex-night'),
      zoom: $('#ex-zoom'),
      loading: $('#ex-loading'),
      lPic: $('#exl-pic'),
      lName: $('#exl-name'),
      lFill: $('#exl-fill'),
      lTip: $('#exl-tip'),
      title: $('#ex-title'),
      fade: $('#ex-fade'),
      toast: $('#ex-toast'),
      world: $('#ex-world'),
      worldCv: $('#ex-world-cv'),
      worldTitle: $('#ex-world-title'),
      hp: $('#ex-hp'),
      tired: $('#ex-tired'),
      spill: $('#ex-spill'),
      bag: $('#ex-bag'),
      bagBody: $('#ex-bag-body'),
      bagTabs: $('#ex-bag-tabs'),
      bagWho: $('#ex-bag-who'),
      wpName: $('#ex-wp-name'),
      wpText: $('#ex-wp-text'),
      wpGo: $('#ex-wp-go'),
      wpInn: $('#ex-wp-inn'),
      wpMore: $('#ex-wp-more'),
      wpWalk: $('#ex-wp-walk')
    };
    ctx = el.cv.getContext('2d');
    dark = document.createElement('canvas');
    dctx = dark.getContext('2d');
    $('#ex-back').onclick = close;
    // a little explorer's games and trading cards, from anywhere
    const kidBtn = fn => () => {
      if (busy || scene || worldOpen || creating || (FieldB && FieldB.active()) || !Kids()) return;
      hideSay();
      fn();
    };
    $('#ex-games').onclick = kidBtn(() => Kids().menu(folkApi));
    $('#ex-cards').onclick = kidBtn(() => window.Cards.open(folkApi, 'album'));
    // the top bar grows a row when gold or the tiredness chip shows: keep the minimap below it
    if (window.ResizeObserver) new ResizeObserver(placeMini).observe($('.ex-top'));
    el.toast.onclick = e => {
      e.stopPropagation();
      toastNext();
    };
    $('#ex-prev').onclick = () => setWizard(wizIdx - 1);
    $('#ex-next').onclick = () => setWizard(wizIdx + 1);
    $('#ex-mapbtn').onclick = () => {
      if (!busy && MAP) openMapView();
    };
    $('#ex-world-close').onclick = closeWorld;
    el.wpGo.onclick = () => worldGo(false);
    el.wpInn.onclick = () => worldGo(true);
    el.wpMore.onclick = () => worldMore();
    el.wpWalk.onclick = () => walkHold();
    el.tired.onclick = e => {
      e.stopPropagation();
      toast(el.tired.title);
    };
    el.worldCv.addEventListener('pointerdown', worldDown);
    el.worldCv.addEventListener('pointermove', worldMove);
    el.worldCv.addEventListener('pointerup', worldUp);
    el.worldCv.addEventListener('pointercancel', worldCancel);
    el.worldCv.addEventListener('lostpointercapture', worldCancel);
    el.worldCv.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        // the wheel (or a trackpad pinch) zooms about the pointer; with Shift it scrolls
        if (e.shiftKey) worldPan(-e.deltaY, -e.deltaX);
        else worldZoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
      },
      { passive: false }
    );
    $('#ex-world-zin').onclick = () => worldZoomAt(1.4);
    $('#ex-world-zout').onclick = () => worldZoomAt(1 / 1.4);
    el.worldCv.style.touchAction = 'none';
    el.night.onclick = () => {
      lightMode = { auto: 'day', day: 'night', night: 'auto' }[lightMode];
      renderClock();
      save();
    };
    el.spill.onclick = () => {
      if (!busy) openBag('pack');
    };
    $('#ex-bagbtn').onclick = () => {
      if (!busy && MAP) openBag();
    };
    $('#ex-bag-close').onclick = closeBag;
    el.bag.addEventListener('click', e => {
      if (e.target === el.bag) closeBag();
      else bagClick(e);
    });
    el.look.onclick = () => {
      lookAtDoor();
      dropFocus();
    };
    el.act.onclick = () => {
      if (near) inspect();
      else if (nearDoor && !busy) enterDoor(nearDoor);
      else if (nearExit && !busy && !roomLocked()) takeExit(nearExit);
      dropFocus();
    };
    el.say.onclick = sayNext;
    el.zoom.onclick = () => stepZoom();
    renderZoom();
    // two fingers pinch the zoom instead of walking
    const touches = new Map();
    let pinch = null;
    const spread = () => {
      const [a, b] = [...touches.values()];
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    };
    el.cv.addEventListener('pointerdown', e => {
      if (scene) {
        el.cv.setPointerCapture(e.pointerId);
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        // two fingers in a scene that zooms (a field battle): a pinch, not a drag or a tap
        if (touches.size === 2 && scene.zoomBy) {
          pinch = { d: spread(), scene: true };
          sceneDrag = null;
          return;
        }
        sceneDrag = { x: e.clientX, y: e.clientY, moved: 0 };
        return;
      }
      el.cv.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) {
        pinch = { d: spread(), z: zoomGoal };
        dragging = false;
        target = null;
        return;
      }
      if (touches.size > 2) return;
      if (touches.size === 1) {
        const b = el.cv.getBoundingClientRect(),
          hit = partyAt(cam.x + (e.clientX - b.left) / zoom, cam.y + (e.clientY - b.top) / zoom);
        if (hit) {
          touches.delete(e.pointerId);
          talkAlly(hit.al);
          return;
        }
      }
      setTarget(e);
      hideSay();
      dragging = true;
    });
    el.cv.addEventListener('pointermove', e => {
      if (scene && pinch && pinch.scene) {
        if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2 && scene.zoomBy) {
          const d = spread();
          scene.zoomBy(d / pinch.d);
          pinch.d = d;
        }
        return;
      }
      if (scene && sceneDrag) {
        const dx = e.clientX - sceneDrag.x,
          dy = e.clientY - sceneDrag.y;
        sceneDrag.moved += Math.abs(dx) + Math.abs(dy);
        if (sceneDrag.moved > 10) {
          scenePan.x -= dx / zoom;
          scenePan.y -= dy / zoom;
          scenePan.t = performance.now();
        }
        sceneDrag.x = e.clientX;
        sceneDrag.y = e.clientY;
        return;
      }
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        setZoom((pinch.z * spread()) / pinch.d, true);
        return;
      }
      if (dragging) setTarget(e);
    });
    el.cv.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        if (scene && scene.zoomBy) scene.zoomBy(Math.exp(-e.deltaY * 0.0015));
        else setZoom(zoomGoal * Math.exp(-e.deltaY * 0.0015));
      },
      { passive: false }
    );
    const up = e => {
      if (scene && pinch && pinch.scene) {
        touches.delete(e.pointerId);
        if (touches.size < 2) pinch = null;
        return;
      }
      if (scene) touches.delete(e.pointerId);
      if (scene && sceneDrag) {
        if (sceneDrag.moved <= 10 && scene.tap) {
          const b = el.cv.getBoundingClientRect();
          scene.tap(cam.x + (e.clientX - b.left) / zoom, cam.y + (e.clientY - b.top) / zoom); // where, for a field battle
        }
        sceneDrag = null;
        return;
      }
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
      dragging = false;
    };
    el.cv.addEventListener('pointerup', up);
    el.cv.addEventListener('pointercancel', up);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
    window.addEventListener('resize', resize);
  }
  let dragging = false;
  function setTarget(e) {
    if (busy) return;
    const b = el.cv.getBoundingClientRect();
    target = { x: cam.x + (e.clientX - b.left) / zoom, y: cam.y + (e.clientY - b.top) / zoom };
    stuckT = 0;
  }
  function onKey(e) {
    if (!running) return;
    const k = e.key.toLowerCase();
    if (creating) return;
    if (scene) {
      if (k === 'e' || k === ' ' || k === 'enter') {
        if (el.say.hidden && scene.tap) scene.tap();
        else return;
        e.preventDefault();
      } else if (k === 'escape') {
        if (scene.skip) scene.skip();
        e.preventDefault();
      }
      return;
    }
    if (Wood && Wood.mapOpen()) {
      if (k === 'escape' || k === 'm') Wood.closeMap();
      e.preventDefault();
      return;
    }
    if (chart) {
      if (k === 'escape' || k === 'e') {
        closeChart();
        e.preventDefault();
      } else if (k === '+' || k === '=') {
        chart.setZ(chart.z * 1.5);
      } else if (k === '-') {
        chart.setZ(chart.z / 1.5);
      }
      return;
    }
    if (bagOpen) {
      if (k === 'escape' || k === 'i') {
        closeBag();
        e.preventDefault();
      }
      return;
    }
    if (worldOpen) {
      if (k === 'escape') {
        closeWorld();
        e.preventDefault();
      } else if (k === 'enter' && !el.wpGo.disabled) {
        worldGo(false);
        e.preventDefault();
      }
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      keys.add(k);
      target = null;
      hideSay();
      e.preventDefault();
    } else if (k === 'e' || k === ' ' || k === 'enter') {
      if (!el.say.hidden) sayNext();
      else if (near) inspect();
      else if (nearDoor) enterDoor(nearDoor);
      e.preventDefault();
    } else if (k === 'q') {
      if (!el.say.hidden) hideSay();
      else lookAtDoor();
      e.preventDefault();
    } else if (k === 'm') {
      if (!busy && MAP) openMapView();
    } else if (k === 'z') {
      stepZoom();
    } else if (k === 'i') {
      if (!busy && MAP) openBag();
    } else if (k === 'escape') {
      if (!el.say.hidden) hideSay();
      else close();
    }
  }
  function resize() {
    if (!running) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    for (const c of [el.cv, dark]) {
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
    }
    el.cv.style.width = vw + 'px';
    el.cv.style.height = vh + 'px';
    // outdoors: close enough to see the character art (was / 620, capped at 1.35, which drew the
    // wizard small; the user asked for it a little closer)
    baseZoom = Math.max(0.8, Math.min(1.75, Math.min(vw / 480, vh / 480)));
    // a room fits the screen, walls and all
    if (MAP && MAP.interior)
      baseZoom = Math.max(
        0.55,
        Math.min(1.6, Math.min(vw / (WORLD_W + 20), (vh - 70) / (WORLD_H - T * 0.6)))
      );
    // a wide room on a narrow screen (the lecture theatre on a phone): fit its height and follow the wizard
    if (MAP && MAP.fitTall && vw < vh)
      baseZoom = Math.max(baseZoom, Math.min(1.6, (vh - 70) / (WORLD_H - T * 0.6)));
    zoom = baseZoom * zoomMul;
    if (el.mini) el.mini.style.display = MAP && MAP.interior ? 'none' : '';
    sizeMini();
  }
  function sizeMini() {
    if (!COLS) return;
    const mw = Math.round(Math.min(176, vw * 0.3));
    el.mini.width = COLS * 4;
    el.mini.height = ROWS * 4;
    el.mini.style.width = mw + 'px';
    el.mini.style.height = Math.round((mw * ROWS) / COLS) + 'px';
    placeMini();
  }
  // On a phone the minimap sits under the top bar (style.css); the bar wraps to two or three rows depending
  // on what it shows (gold, the tiredness chip), so its spot is measured from the bar, not fixed: at a fixed
  // 104 px it covered the clock button when the bar wrapped to a third row.
  function placeMini() {
    const bar = document.querySelector('#explore-screen .ex-top');
    if (!bar || !el.mini) return;
    const narrow = window.matchMedia('(max-width: 560px)').matches;
    const below = Math.round(bar.getBoundingClientRect().bottom + 8);
    el.mini.style.top = narrow ? below + 'px' : '';
    if (el.toast) el.toast.style.top = narrow ? below + 6 + 'px' : '';
  }

  // ── what your wizard knows (the University Year, docs/world-design.md) ──
  // `magic` (saved): {glyphs (indices into the 12), elems, cats, rings, skin, grad}. A new wizard knows
  // nothing but the Actions; the Library, Laboratory, lectures and exams teach the rest. It goes into
  // battle as chars.hero.known (js/duel/rules/known.js: elemUnlearnt / ringUnlearnt / mgKnows), with the home element's
  // opposite barred for good. Saves from before the Year know everything but the barred element.
  const ELEM_IDS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // the wheel's order
  const oppOf = e => ELEM_IDS[(ELEM_IDS.indexOf(e) + 4) % 8];
  const GLYPH_SETS = {
    fire: [0, 1, 8, 4],
    lightning: [3, 2, 9, 7],
    ice: [10, 11, 6, 5],
    arcane: [4, 5, 3, 10],
    earth: [1, 2, 3, 8],
    dark: [6, 9, 2, 4],
    air: [1, 0, 7, 11],
    water: [2, 5, 4, 11],
    dispel: [5, 8, 2, 10]
  }; // as in js/duel/rules/known.js
  const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];
  function freshMagic() {
    return { glyphs: [], elems: [], cats: [], rings: 1, skin: false };
  }
  function fullMagic(home, electives) {
    const ban = oppOf(home),
      els = electives ? [home].concat(electives) : ELEM_IDS.filter(e => e !== ban);
    return {
      glyphs: GLYPHS.map((_, i) => i),
      elems: els,
      cats: ['damage', 'protect', 'dispel'],
      rings: 3,
      skin: true,
      grad: true
    };
  }
  function applyMagic() {
    const d = chars && chars.hero;
    if (!d || !hero) return;
    if (isKid() && !(magic && magic.grad)) magic = fullMagic(hero.elem); // a little explorer knows it all
    if (!magic) magic = freshMagic();
    d.known = magic;
    d.forbidden = [oppOf(hero.elem)];
    d.book = book; // read by the duel engine's spellbookFor
    if (d._atk0 == null) d._atk0 = (d.phys && d.phys.atk) || 4;
    d.phys = Object.assign({}, d.phys, { atk: d._atk0 + (magic.atk || 0) }); // the Boxing Club's champion hits harder
  }
  // add to what you know: {glyphs, elems, cats, rings, skin}
  function learn(o) {
    if (!magic) magic = freshMagic();
    ['glyphs', 'elems', 'cats'].forEach(k => {
      (o[k] || []).forEach(v => {
        if (!magic[k].includes(v)) magic[k].push(v);
      });
    });
    if (o.rings) magic.rings = Math.max(magic.rings || 1, o.rings);
    if (o.skin) magic.skin = true;
    if (o.atk) magic.atk = (magic.atk || 0) + o.atk;
    if (o.grad) {
      if (!magic.grad) noteDeed('graduate');
      magic.grad = true;
    }
    applyMagic();
    save();
  }
  function graduate(electives) {
    noteDeed('graduate');
    magic = fullMagic(hero.elem, electives);
    applyMagic();
    save();
  }
  // a random wizard who has sat Finals, as the Senior Tutor records it: three electives (never the barred
  // one) and Matriculation's tasks done; Agathe's errand already taken (for testing the forest)
  async function randomGraduate() {
    stopTheme();
    hero = await window.ExploreHero.randomHero();
    await useHero();
    const ban = oppOf(hero.elem),
      pool = ELEM_IDS.filter(e => e !== hero.elem && e !== ban);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    graduate(pool.slice(0, 3));
    Object.assign(quests.wren || (quests.wren = {}), {
      stage: 2,
      // a college of its own (js/explore_colleges.js), as if chosen at matriculation
      college: ['founders', 'orrin', 'lantern'][Math.floor(Math.random() * 3)],
      finals: true,
      library: true,
      lab: true,
      schools: true,
      spar1: true
    });
    // Agathe's letter already taken and the Moriquende found, so the forest is a world-map trip away;
    // you start in Wrenford, so Corvanthe (east) is as near as Elfhome (west)
    Object.assign(quests.forest || (quests.forest = {}), { asked: true });
    found.add('moriquende');
    save();
    if (MAP && MAP.id === 'wrenford') findDoors(); // your rooms and the lecturers' (js/explore_colleges.js)
    toast(
      hero.name +
        ', a graduate of ' +
        [hero.elem].concat(pool.slice(0, 3)).map(cap).join(', ') +
        '. Barred: ' +
        cap(ban) +
        '.'
    );
  }
  // one line for the satchel: what you can cast
  function magicLine() {
    if (!hero || !magic) return '';
    if (magic.grad && magic.rings >= 3)
      return (
        'Graduate: ' +
        magic.elems.map(e => cap(e)).join(', ') +
        '; every wheel and ring. Barred: ' +
        cap(oppOf(hero.elem)) +
        '.'
      );
    const cats = magic.cats.map(c => ({ damage: 'strikes', protect: 'wards', dispel: 'dispels' })[c]);
    return (
      (cats.length
        ? 'You can cast ' +
          cats.join(', ') +
          ' (' +
          ['inner', 'middle', 'outer'][(magic.rings || 1) - 1] +
          ' ring)' +
          (magic.elems.length ? ' in ' + magic.elems.map(cap).join(', ') : '') +
          '.'
        : 'No magic yet: Attack, Guard and Grapple only.') +
      (magic.glyphs.length ? ' Glyphs: ' + magic.glyphs.map(i => GLYPHS[i]).join(' ') + '.' : '') +
      ' Barred: ' +
      cap(oppOf(hero.elem)) +
      '.'
    );
  }

  // a small face: the portrait thumbnail, or a made wizard's own
  function faceSrc(key) {
    const c = chars && chars[key];
    return (c && c.face) || 'portraits/small/' + key + '.jpg';
  }
  // ── your own wizard (js/explore_hero.js) ──
  // hero (saved) is the record from the creator; its character entry goes in as 'hero' here and in the
  // duel engine's CHAR_DEFS, first in wizKeys. While you have one, the roster switcher is hidden.
  // the duel's spell book (js/duel/ui/spellbook.js), for your own wizard only, kept in this save
  function openBook() {
    if (!hero || !chars.hero || typeof openSpellbook !== 'function') return;
    openSpellbook('hero', {
      cfg: chars.hero,
      lo: book,
      owner: hero.name + "'s spell book (kept with this game)",
      onSave: lo => {
        book = lo;
        chars.hero.book = lo;
        save();
      }
    });
  }
  async function useHero() {
    if (!hero || !window.ExploreHero) return;
    const d = await window.ExploreHero.def(hero);
    chars.hero = d;
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = d;
    applyMagic();
    if (wizKeys[0] !== 'hero') wizKeys.unshift('hero');
    el.root.querySelectorAll('#ex-prev,#ex-next').forEach(b => (b.hidden = true));
    setWizard(0);
    if (npcLookFor !== lookKey()) {
      await prepNpcs();
      if (MAP && !MAP.interior) spawnBands();
    }
  }
  // ── people painted from the hero figures (js/explore_hero.js), always nudged off your own look ──
  // The hostile crews' bandit mages ('bandit_<id>', ExploreBands BANDS' `bandit`), the lone bandit mages who
  // lead crews in rooms ('rogue_<n>', ROGUES) and Wrenford's townsfolk with a `look` (ExploreFolk FOLK).
  // Each becomes a character entry in chars and the duel engine's CHAR_DEFS; folk keep their sprite and face.
  let toppers = []; // the staff toppers this wizard has earned (saved); the starters are always there
  // a topper won (from a bandit mage, a quest, a shop): it's yours to fit now, or later with Change look
  function earnTopper(id, how) {
    const H = window.ExploreHero,
      t = H && H.TOPPERS.find(q => q.id === id);
    if (!t) return false;
    if (toppers.includes(id) || H.STARTER_TOPPERS.includes(id)) return false;
    toppers.push(id);
    save();
    if (!hero) {
      toast('A staff topper: ' + t.name + '.');
      return true;
    }
    showDialog(
      'A Staff Topper: ' + t.name,
      (how ? how + '. ' : '') +
        'It would fit your staff. (You can change it any time with Change look, in the satchel.)',
      [
        {
          label: 'Fit it now',
          fn: async () => {
            hero.topper = id;
            await useHero();
            save();
            toast('Your staff wears the ' + t.name + ' now.');
          }
        },
        { label: 'Keep it for later', fn: () => toast('The ' + t.name + ' goes in your satchel.') }
      ]
    );
    return true;
  }
  let npcLookFor = null;
  const lookKey = () => JSON.stringify(hero ? [hero.fig, hero.robe] : null);
  async function prepNpcs() {
    const H = window.ExploreHero;
    if (!H) return;
    npcLookFor = lookKey();
    const reg = async (key, look, o) => {
      const d = await H.def(H.avoidLook(look, hero)),
        el_ = H.ELEMS.find(e => e.id === look.elem) || H.ELEMS[0];
      const c = Object.assign({}, d, {
        name: look.name.toUpperCase(),
        title: o.title || 'Bandit Mage of ' + el_.name,
        hp: o.hp || 48,
        phys: { atk: o.atk || 4 },
        hero: false,
        bandit: true,
        arena: 'ruins'
      });
      chars[key] = c;
      if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = c;
      return c;
    };
    // four at a time, so the figures download side by side and the painting (CPU work) is spread
    // among the downloads instead of piling up after them; each one painted moves the loading bar
    const jobs = [],
      counted = fn => jobs.push({ fn, done: LoadBar.step(NPC_PAINT) });
    const B = window.ExploreBands;
    if (B) {
      for (const b of B.BANDS)
        if (b.bandit) {
          b.wizard = 'bandit_' + b.id;
          counted(() => reg('bandit_' + b.id, b.bandit, { hp: b.level >= 3 ? 60 : 54 }));
        }
      (B.ROGUES || []).forEach((r, i) =>
        counted(() => reg('rogue_' + i, r, { hp: 46, title: 'Leading a Rival Crew' }))
      );
    }
    const F = Folk && Folk.FOLK;
    if (F)
      for (const role in F)
        if (F[role].look)
          counted(async () => {
            const d = await H.def(H.avoidLook(F[role].look, hero));
            F[role]._sprite = d.sprite;
            F[role]._face = d.face;
            F[role]._glow = d.glow;
          });
    let k = 0;
    const worker = async () => {
      while (k < jobs.length) {
        const j = jobs[k++];
        await j.fn();
        j.done();
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  }
  function npcCount() {
    // how many prepNpcs paints
    const B = window.ExploreBands,
      F = window.ExploreFolk && ExploreFolk.FOLK;
    return (
      (B ? B.BANDS.filter(b => b.bandit).length + (B.ROGUES || []).length : 0) +
      (F ? Object.values(F).filter(f => f.look).length : 0)
    );
  }
  // The main theme plays on the title screen and carries on, unbroken, through the character
  // creator and the introduction scroll, fading out as the first map's own music comes in.
  // playTheme doesn't restart a theme that's already playing. It's also called straight from the
  // New Game tap, so phones count it as user-started; a browser that blocked it before any tap
  // gets another go at the next tap or key (themeBlocked).
  const THEME_SRC = 'audio/main_theme.mp3',
    THEME_VOL = 0.7;
  let theme = null,
    themeFade = 0,
    themeBlocked = false;
  function playTheme() {
    try {
      if (!theme) {
        theme = new Audio(THEME_SRC);
        theme.loop = true;
        theme.preload = 'auto';
      }
      clearInterval(themeFade);
      theme.volume = THEME_VOL;
      if (!theme.paused) return;
      theme.currentTime = 0;
      const p = theme.play();
      if (p && p.catch)
        p.catch(() => {
          themeBlocked = true;
        });
    } catch (e) {}
  }
  // the title screen's share: playing while it shows and Explore isn't open, else fading out
  // (the creator keeps it going itself)
  function titleMusic() {
    const t = document.getElementById('title-screen');
    const wk = document.getElementById('wk-screen'); // the Winks Table plays its own tavern music
    const fr = document.getElementById('fr-screen'); // the Moriquende plays its own theme (js/forest.js)
    const mn = document.getElementById('mn-screen'); // the Delve plays its own mining music (js/mine.js)
    const sl = document.getElementById('sl-screen'); // the Narrows plays Gilden's theme and the battle theme (js/sailing.js)
    const ch = document.getElementById('ch-screen'); // the Counting House plays its own (js/counting_house.js)
    const cc = document.getElementById('cc-screen'); // the Ossuary Crusade plays its own (js/catacomb.js)
    if (
      t &&
      t.classList.contains('active') &&
      !running &&
      !(wk && wk.classList.contains('active')) &&
      !(fr && fr.classList.contains('active')) &&
      !(mn && mn.classList.contains('active')) &&
      !(sl && sl.classList.contains('active')) &&
      !(cc && cc.classList.contains('active')) &&
      !(ch && ch.classList.contains('active'))
    )
      playTheme();
    else if (!creating) stopTheme();
  }
  ['pointerdown', 'keydown'].forEach(t =>
    window.addEventListener(
      t,
      () => {
        if (themeBlocked) {
          themeBlocked = false;
          if (creating) playTheme();
          else titleMusic();
        }
      },
      true
    )
  );
  function stopTheme() {
    if (!theme || theme.paused) return;
    clearInterval(themeFade);
    themeFade = setInterval(() => {
      theme.volume = Math.max(0, theme.volume - 0.05);
      if (theme.volume <= 0) {
        clearInterval(themeFade);
        theme.pause();
      }
    }, 40);
  }
  // A map's own theme (`music` in its file; a room plays its town's) loops while you walk there,
  // fading in and out. It stays quiet during battles, the creator (which has its own theme) and
  // once Explore closes; syncMusic() works out what should be playing and is called at each change.
  const MUSIC_VOL = 0.55;
  let music = null,
    musicSrc = null,
    musicFade = 0;
  function mapMusic() {
    if (!MAP) return null;
    if (FieldB && FieldB.active()) return null; // a field battle: js/duel plays the battle theme (it used to play here too, twice over)
    if (MAP.interior) {
      const o = roomSpec && roomSpec.outside,
        d = o && mapCache[o.map] && kidMap(mapCache[o.map]);
      return (d && d.music) || null;
    }
    return MAP.music || null;
  }
  function fadeMusic(to, done) {
    clearInterval(musicFade);
    const a = music;
    if (!a) return;
    musicFade = setInterval(() => {
      const v = a.volume + (to > a.volume ? 0.03 : -0.05);
      a.volume = Math.max(0, Math.min(MUSIC_VOL, to > a.volume ? Math.min(v, to) : Math.max(v, to)));
      if (Math.abs(a.volume - to) < 0.001) {
        clearInterval(musicFade);
        if (done) done();
      }
    }, 40);
  }
  function syncMusic() {
    const want = running && !creating && hero ? mapMusic() : null;
    try {
      if (want && music && musicSrc === want) {
        if (music.paused) {
          const p = music.play();
          if (p && p.catch) p.catch(() => {});
        }
        fadeMusic(MUSIC_VOL);
        return;
      }
      if (music && !music.paused) {
        const a = music;
        fadeMusic(0, () => {
          a.pause();
          if (want) syncMusic();
        });
        if (want) musicSrc = null;
        return;
      }
      if (!want) return;
      if (musicSrc !== want) {
        music = new Audio(want);
        music.loop = true;
        music.preload = 'auto';
        musicSrc = want;
      }
      music.volume = 0;
      music.currentTime = 0;
      const p = music.play();
      if (p && p.catch)
        p.catch(() => {
          musicBlocked = true;
        });
      fadeMusic(MUSIC_VOL);
    } catch (e) {}
  }
  // a browser that refused to start it (no tap yet) gets another go at the next tap or key
  let musicBlocked = false;
  ['pointerdown', 'keydown'].forEach(t =>
    window.addEventListener(
      t,
      () => {
        if (musicBlocked) {
          musicBlocked = false;
          syncMusic();
        }
      },
      true
    )
  );
  async function createHero(edit) {
    creating = true;
    keys.clear();
    target = null;
    hideSay();
    syncMusic();
    playTheme();
    let h;
    try {
      h = await window.ExploreHero.open(el.root, {
        hero: edit ? hero : null,
        edit: !!edit,
        toppers: edit ? toppers : []
      });
      if (h) {
        if (!edit) book = null; // a new wizard starts with the default layout
        hero = h;
        await useHero();
        save();
      } // saved before the intro, so closing during it loses nothing
      // a new wizard gets the introduction scroll, with the theme playing on under it
      if (h && !edit && window.ExploreIntro && !isKid()) await window.ExploreIntro.play(el.root, h);
    } finally {
      stopTheme();
      creating = false;
      syncMusic();
    }
    return h;
  }
  function setWizard(i) {
    wizIdx = (i + wizKeys.length) % wizKeys.length;
    const key = wizKeys[wizIdx],
      c = chars[key];
    el.name.textContent = c.name;
    el.face.src = faceSrc(key);
    renderHp();
    try {
      localStorage.setItem('wd-explore-wiz', key);
    } catch (e) {}
    const img = new Image();
    img.src = c.sprite;
    img.onload = () => {
      if (wizKeys[wizIdx] === key) wizImg = img;
    };
  }

  function loreOf(o) {
    return o.npc ? ['…', ''] : (MAP.lore || {})[o.lore];
  }
  function showSay(o) {
    const L = loreOf(o);
    if (!L) return;
    setSayFace(null);
    // a college's lore says so if it's yours (js/explore_colleges.js)
    const L1 = L[1] + (window.ExploreColleges ? ExploreColleges.loreNote(o.lore, folkApi) : '');
    el.say.querySelector('.ex-say-name').textContent = L[0];
    el.say.querySelector('.ex-say-text').textContent = L1;
    const R = (REST[MAP.id] || {})[o.lore],
      key = wizKeys[wizIdx];
    el.say.querySelectorAll('.ex-rest,.ex-choice').forEach(b => b.remove());
    let btn;
    if (R) {
      btn = document.createElement('button');
      btn.className = 'ex-btn ex-rest';
      btn.type = 'button';
      const to = sleepTo(key, R[0]);
      btn.textContent =
        (to > hpOf(key)
          ? '🛏 Sleep (' + hpOf(key) + ' → ' + to + ' HP)'
          : sleepy()
            ? '🛏 Sleep (8 hours)'
            : '🛏 Not tired yet') +
        (R[0] >= SLEEP_HEAL.bed && (to > hpOf(key) || sleepy()) ? stableTag() : '');
      btn.disabled = to <= hpOf(key) && !sleepy();
      btn.onclick = ev => {
        ev.stopPropagation();
        const st = R[0] >= SLEEP_HEAL.bed ? stabling() : graze(),
          t = sleep(R[0]);
        save();
        hideSay();
        toast(R[1] + ' You wake at ' + t + '.' + st);
      };
      el.say.appendChild(btn);
    }
    el.say.hidden = false;
    el.hint.classList.add('fade');
    paginateSay(L1);
  }
  // at a door, the building (or the lamp or statue by it) can still be inspected: the second button, or Q
  function lookAtDoor() {
    if (!nearLook || busy) return;
    near = nearLook;
    inspect();
  }
  function hideSay() {
    if (el.say) el.say.hidden = true;
    sayPages = null;
    dropFocus();
  }
  // a tapped button (✋ Inspect, a dialog choice) keeps focus after it hides, and Chrome then flashes
  // a highlight on later taps; hand focus back to the page
  function dropFocus() {
    const a = document.activeElement;
    if (a && a !== document.body && el.root && el.root.contains(a) && a.blur) a.blur();
  }
  function inspect() {
    if (!near) return;
    sayFace = near.npc ? npcFace(near.npc) : null;
    talkFocus = near.npc ? { x: near.npc.x, y: near.npc.y, who: near.npc } : null;
    if (near.npc && Math.abs(near.npc.x - wiz.x) > 4) wiz.face = near.npc.x > wiz.x ? 1 : -1; // turn to them
    if (near.npc) talkTo(near.npc);
    else if (isKid() && window.TownHouses && TownHouses.kidInspect(near, folkApi))
      return; // hide and seek
    else if (Briar_ && !isKid() && Briar_.inspect(near, folkApi))
      return; // thorns
    else if (!(Folk && !isKid() && Folk.inspect(near, folkApi)) && !roomAct(near)) showSay(near);
  }
  // Banners queue rather than overwrite each other, stay up long enough to read
  // (by length: TOAST_MS + TOAST_PER_CHAR, up to TOAST_MAX_MS), only count down
  // while the map is on screen (not during a fight or with the tab hidden), and
  // a tap dismisses one early.
  const TOAST_MS = 2500,
    TOAST_PER_CHAR = 65,
    TOAST_MIN_MS = 3500,
    TOAST_MAX_MS = 11000;
  let toastTimer = 0,
    toastLeft = 0,
    toastQ = [];
  function toastShowing() {
    return !el.toast.hidden && el.toast.offsetParent !== null && !document.hidden;
  }
  function toastNext() {
    const msg = toastQ.shift();
    if (msg == null) {
      el.toast.hidden = true;
      clearInterval(toastTimer);
      toastTimer = 0;
      return;
    }
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastLeft = Math.min(TOAST_MAX_MS, Math.max(TOAST_MIN_MS, TOAST_MS + msg.length * TOAST_PER_CHAR));
    if (!toastTimer)
      toastTimer = setInterval(() => {
        if (toastShowing() && (toastLeft -= 200) <= 0) toastNext();
      }, 200);
  }
  function toast(msg) {
    msg = String(msg);
    if (el.toast.hidden) {
      toastQ = [msg];
      toastNext();
      return;
    }
    if (el.toast.textContent === msg || toastQ.includes(msg)) return;
    toastQ.push(msg);
    if (toastQ.length > 1) toastLeft = Math.min(toastLeft, 1500); // a backlog moves things on a little
  }

  // ═══ LOOP ══════════════════════════════════════════════════════════
  // a room with foes still in it can't be left: they're between you and the door (no slipping in
  // and out to dodge a fight; losing still throws you out, through takeExit directly)
  function roomLocked() {
    return !!(MAP && MAP.interior && actors.length);
  }
  let lockToastT = 0;
  function blocked(x, y) {
    const b = { x: x - 12, y: y - 9, w: 24, h: 9 };
    if (roomLocked())
      for (const e of MAP.exits || [])
        if (overlap(b, { x: e.x, y: e.y - 14, w: e.w, h: e.h + 14 })) return true;
    if (b.x < T * 0.3 || b.y < T * 0.5 || b.x + b.w > WORLD_W - T * 0.3 || b.y + b.h > WORLD_H - 4)
      return true;
    for (const c of boxes) if (overlap(b, c)) return true;
    for (const c of MAP.blocks || []) if (overlap(b, c)) return true;
    if (wet(b.x, b.y) || wet(b.x + b.w, b.y) || wet(b.x, b.y + b.h) || wet(b.x + b.w, b.y + b.h)) return true;
    return false;
  }
  // Indoors, interior walls split the rooms: anything walking somewhere (you by tap, a charging Echo)
  // finds its way round them on a coarse grid (NAV px cells, worked out once per room), then heads for
  // the farthest point along the way it can walk straight to.
  const NAV = 24;
  let navGrid = null;
  function navOpen() {
    if (navGrid) return navGrid;
    const nc = Math.ceil(WORLD_W / NAV),
      nr = Math.ceil(WORLD_H / NAV),
      g = new Uint8Array(nc * nr);
    for (let j = 0; j < nr; j++)
      for (let i = 0; i < nc; i++) g[j * nc + i] = blocked(i * NAV + NAV / 2, j * NAV + NAV / 2) ? 0 : 1;
    return (navGrid = { nc, nr, g });
  }
  function clearLine(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
    for (let k = 1; k <= n; k++)
      if (blocked(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n)) return false;
    return true;
  }
  function navPath(x0, y0, x1, y1) {
    const { nc, nr, g } = navOpen(),
      cl = (v, m) => Math.max(0, Math.min(m - 1, v));
    const s = cl(Math.floor(y0 / NAV), nr) * nc + cl(Math.floor(x0 / NAV), nc),
      e = cl(Math.floor(y1 / NAV), nr) * nc + cl(Math.floor(x1 / NAV), nc);
    const prev = new Int32Array(nc * nr).fill(-1),
      q = [s];
    prev[s] = s;
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c === e) break;
      const cx = c % nc;
      for (const n of [c - nc, c + nc, cx > 0 ? c - 1 : -1, cx < nc - 1 ? c + 1 : -1])
        if (n >= 0 && n < nc * nr && prev[n] < 0 && (g[n] || n === e)) {
          prev[n] = c;
          q.push(n);
        }
    }
    if (prev[e] < 0) return null;
    const out = [{ x: x1, y: y1 }];
    for (let c = prev[e]; c !== s; c = prev[c])
      out.unshift({ x: (c % nc) * NAV + NAV / 2, y: Math.floor(c / nc) * NAV + NAV / 2 });
    return out;
  }
  function routeStep(m, tx, ty) {
    // m = a mover with x, y; where it should head next to reach (tx, ty)
    if (!MAP.interior || clearLine(m.x, m.y, tx, ty)) {
      m.path = null;
      return { x: tx, y: ty };
    }
    const now = performance.now();
    if (!m.path || now - (m.pathT || 0) > 300) {
      m.path = navPath(m.x, m.y, tx, ty);
      m.pathT = now;
    }
    if (!m.path) return { x: tx, y: ty };
    while (m.path.length > 1 && Math.hypot(m.path[0].x - m.x, m.path[0].y - m.y) < 8) m.path.shift();
    for (let k = Math.min(m.path.length - 1, 10); k > 0; k--)
      if (clearLine(m.x, m.y, m.path[k].x, m.path[k].y)) return m.path[k];
    return m.path[0];
  }
  // an exit reaches a little past the map's edge, where you can't walk, so test generously
  function exitAt(x, y) {
    for (const e of MAP.exits || []) if (overlap({ x: x - 14, y: y - 10, w: 28, h: 10 }, e)) return e;
    return null;
  }
  function update(dt) {
    if (scene) {
      wiz.moving = false;
      el.act.hidden = true;
      el.look.hidden = true;
      scene.update(dt);
      if (FieldB && FieldB.active()) updateStrollers(dt); // bystanders hurry indoors
      return;
    }
    if (busy || worldOpen || bagOpen || creating || (Wood && Wood.mapOpen())) {
      wiz.moving = false;
      return;
    }
    updateFallen(dt);
    updateHires(dt);
    let dx = 0,
      dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx--;
    if (keys.has('arrowright') || keys.has('d')) dx++;
    if (keys.has('arrowup') || keys.has('w')) dy--;
    if (keys.has('arrowdown') || keys.has('s')) dy++;
    if (!dx && !dy && target) {
      const dist = Math.hypot(target.x - wiz.x, target.y - wiz.y),
        w = dist < 5 ? null : routeStep(wiz, target.x, target.y);
      if (!w) target = null;
      else {
        const tx = w.x - wiz.x,
          ty = w.y - wiz.y,
          d = Math.hypot(tx, ty) || 1;
        dx = tx / d;
        dy = ty / d;
      }
    }
    const len = Math.hypot(dx, dy);
    wiz.moving = len > 0;
    if (len) {
      dx /= len;
      dy /= len;
      const sx = wiz.x,
        sy = wiz.y,
        step = SPEED * (fxOn('fleet') ? FLEET_SPEED : 1) * dt;
      if (!blocked(wiz.x + dx * step, wiz.y)) wiz.x += dx * step;
      if (!blocked(wiz.x, wiz.y + dy * step)) wiz.y += dy * step;
      if (Math.abs(dx) > 0.2) wiz.face = dx > 0 ? 1 : -1;
      const moved = Math.hypot(wiz.x - sx, wiz.y - sy);
      if (moved < step * 0.2) {
        stuckT += dt;
        if (stuckT > 0.35) {
          target = null;
          stuckT = 0;
        }
      } else stuckT = 0;
      wiz.walk += ((dt * moved) / step) * 10;
      if (moved > 0.1) hideSay();
    }
    updateParty(dt);
    updateBanter(dt);
    if (grace > 0) grace -= dt;
    if (inWood()) Wood.tick(folkApi, dt, npcs, wiz, blocked); // the deer
    if (Briar_ && !isKid()) Briar_.tick(folkApi); // its clock, while you're in the Moriquende
    if (window.DurinQuest && !isKid()) window.DurinQuest.tick(folkApi, dt); // the First Delve's roof
    if (Fighters) Fighters.tick(folkApi, dt); // Ponn's wage at dawn
    if (window.ExploreBadgers) window.ExploreBadgers.tick(folkApi, dt); // the cubs' days and your time with them
    if (window.ClemencyQuest && !isKid()) window.ClemencyQuest.tick(folkApi, dt); // Clemency's walk home at dusk
    if (Year && !isKid() && (yearT += dt) > 2) {
      yearT = 0;
      Year.tick(folkApi);
      if (busy) return;
    }
    updateEchoes(dt);
    if (busy) return;
    updateBands(dt);
    if (busy) return;
    updateStrollers(dt);
    if (MAP.crew && window.DelveCrew) DelveCrew.tick(dt, npcs, MAP, crewApi);
    updateWay(dt);
    // a way out? (you must step out of the one you arrived in first)
    const ex = exitAt(wiz.x, wiz.y);
    if (!ex) exitArmed = true;
    else if (exitArmed && !roomLocked()) {
      exitArmed = false;
      takeExit(ex);
      return;
    }
    nearExit = null;
    for (const e of MAP.exits || [])
      if (Math.hypot(e.x + e.w / 2 - wiz.x, e.y + e.h / 2 - wiz.y) < 260) nearExit = e;
    // something to inspect nearby?
    near = null;
    let best = INSPECT_R;
    for (const o of objs) {
      if (!o.lore || !loreOf(o)) continue;
      for (const b of o.decal ? o.fb : o.lb || (o.lb = P.footBoxes(rects, o))) {
        const d = Math.hypot(
          Math.max(b.x - wiz.x, 0, wiz.x - b.x - b.w),
          Math.max(b.y - wiz.y, 0, wiz.y - 9 - b.y - b.h)
        );
        if (d < best) {
          best = d;
          near = o;
        }
      }
    }
    for (const n of npcs) {
      if (n.beast || !present(n)) continue;
      const d = Math.hypot(n.x - wiz.x, (n.y - wiz.y) * 1.3);
      if (d < best + 12) {
        best = d - 12;
        near = Object.assign(n, { npc: n, lore: 'npc' });
      }
    }
    // a traveller stands wherever they like (on a bridge, by a cart, on a roof): beside one, talking to them comes
    // first, and the thing they're standing at gets the second button
    let beside = null;
    for (const n of npcs)
      if (n.reach && near !== n && present(n) && Math.hypot(n.x - wiz.x, (n.y - wiz.y) * 1.3) < n.reach) {
        beside = near && !near.npc ? near : null;
        near = Object.assign(n, { npc: n, lore: 'npc' });
        break;
      }
    // a door beats inspecting things: standing at it, the building itself (and the lamps and statues by
    // it) are always in inspect range, which used to hide the door (Wrenford's Remnant Library); people still win
    nearDoor = null;
    if (!near || !near.npc) {
      let bd = 40;
      for (const dr of doors) {
        const d = Math.hypot(dr.x - wiz.x, (dr.y - wiz.y) * 1.4);
        if (d < bd) {
          bd = d;
          nearDoor = dr;
        }
      }
    }
    nearLook = beside;
    if (nearDoor && near) {
      nearLook = near;
      near = null;
    }
    // the action button: inspect what's near, enter a door, or take the way out you're close to
    if (
      roomLocked() &&
      nearExit &&
      wiz.moving &&
      Math.hypot(nearExit.x + nearExit.w / 2 - wiz.x, nearExit.y - wiz.y) < 50 &&
      performance.now() > lockToastT
    ) {
      lockToastT = performance.now() + 3000;
      toast(
        MAP.ev && MAP.ev.type === 'party'
          ? "They've got the door. No way out but through them."
          : "The Echoes won't let you leave. Deal with them first."
      );
    }
    const exitClose =
      !roomLocked() &&
      nearExit &&
      Math.hypot(nearExit.x + nearExit.w / 2 - wiz.x, nearExit.y + nearExit.h / 2 - wiz.y) <
        (MAP.interior ? 110 : 170);
    el.act.hidden = !(near || nearDoor || exitClose) || !el.say.hidden;
    el.look.hidden = !nearLook || !el.say.hidden;
    if (nearLook) el.look.textContent = '✋ ' + loreOf(nearLook)[0];
    if (near)
      el.act.textContent = (near.npc ? '💬 ' : '✋ ') + (near.npc ? npcTitle(near.npc) : loreOf(near)[0]);
    else if (nearDoor) {
      const l = nearDoor.label || 'Enter'; // a story door's label brings its own icon
      el.act.textContent = /^\p{Extended_Pictographic}/u.test(l) ? l : '🚪 ' + l;
    } else if (exitClose)
      el.act.textContent =
        '⟶ ' + (nearExit.to === 'world' ? (nearExit.label || 'Travel') + ' (world map)' : nearExit.label);
    // remember where you are
    saveT += dt;
    if (saveT > 2) {
      saveT = 0;
      save();
    }
  }
  // ── close-up zoom: on top of the fitted view (baseZoom, the most usable, and the default), so people
  // can be seen more clearly. 🔍 / Z steps through zoomSteps(), the mouse wheel and a pinch zoom freely
  // between 1 and zoomMax(); it eases there (zoomMul → zoomGoal). Remembered on this device.
  // The limit is set by how big a person is drawn, not a fixed multiple of the fitted view: the user wanted
  // to get right up close to the sprites (×2.4 left a person about a seventh of a phone's height). At the
  // limit a person stands CLOSE_MAX of the screen's height.
  const CLOSE_MAX = 0.6;
  const zoomMax = () => Math.max(2.4, (Math.max(1, vh) * CLOSE_MAX) / WIZ_H / (baseZoom || 1));
  function zoomSteps() {
    // ×1, ×1.5, ×2.1, then ×1.7 a step up to the limit
    const out = [1, 1.5, 2.1],
      max = zoomMax();
    for (let z = 2.1 * 1.7; z < max - 0.3; z *= 1.7) out.push(z);
    out.push(max);
    return out;
  }
  let zoomMul = 1,
    zoomGoal = 1,
    zoomT = 0;
  try {
    zoomGoal = zoomMul = Math.max(1, Math.min(12, +localStorage.getItem('wd-explore-zoom') || 1));
  } catch (e) {}
  function setZoom(z, now) {
    zoomGoal = Math.max(1, Math.min(zoomMax(), z));
    if (now) zoomMul = zoomGoal;
    try {
      localStorage.setItem('wd-explore-zoom', zoomGoal.toFixed(2));
    } catch (e) {}
    renderZoom();
  }
  function stepZoom() {
    setZoom(zoomSteps().find(z => z > zoomGoal + 0.05) || 1);
  }
  function renderZoom() {
    if (el && el.zoom) {
      el.zoom.textContent = zoomGoal > 1.05 ? '🔍 ×' + Math.round(zoomGoal * 10) / 10 : '🔍';
      el.zoom.classList.toggle('on', zoomGoal > 1.05);
    }
  }
  // ── a close-up while you talk: the camera eases in on you and whoever you're talking to (talkFocus, set
  // by inspect() / meetBand), framed above the dialog box, and back out when the box closes. It never
  // changes your own zoom setting. It closes in until the two of you stand about TALK_PERSON of the screen's
  // height (the user wanted to see who they're talking to close up), as far as both still fit across the
  // screen and above the box; never further out than TALK_ZOOM × the fitted view (at least TALK_ABS drawn size).
  const TALK_ZOOM = 2,
    TALK_ABS = 1.7,
    TALK_PERSON = 0.34;
  function talkGoal() {
    const f = talkFocus,
      dx = Math.abs(f.x - wiz.x),
      dy = Math.abs(f.y - wiz.y),
      ph = WIZ_H * (MAP.people || 1);
    const fit = Math.min(
      (vh * TALK_PERSON) / ph, // a person this share of the screen's height
      (vw * 0.86) / (dx + ph * 0.9), // both across the screen
      (vh * 0.5) / (dy + ph * 1.1) // both above the box
    );
    const old = baseZoom * Math.min(3, Math.max(TALK_ZOOM, TALK_ABS / baseZoom));
    return Math.max(old, fit) / baseZoom;
  }
  let talkFocus = null,
    talkLast = null,
    talkBlend = 0;
  function updateCam() {
    const t = performance.now(),
      dt = Math.min(0.1, (t - (zoomT || t)) / 1000);
    zoomT = t;
    if (talkFocus && el.say.hidden) talkFocus = null;
    if (talkFocus && talkFocus.who && talkFocus.who.gone) talkFocus = null;
    talkBlend += ((talkFocus ? 1 : 0) - talkBlend) * Math.min(1, dt * 6);
    if (talkBlend < 0.002) talkBlend = 0;
    const sc = scene && scene.cam ? scene.cam(vw, vh, baseZoom) : null;
    if (sc) sceneLast = sc;
    sceneBlend += ((sc ? 1 : 0) - sceneBlend) * Math.min(1, dt * 2.5);
    if (sceneBlend < 0.002) {
      sceneBlend = 0;
      if (!sc) sceneLast = null;
    }
    if (sceneBlend > 0.998 && sc) sceneBlend = 1;
    const goal = sc ? sc.zoom / baseZoom : talkFocus ? talkGoal() : Math.min(zoomGoal, zoomMax());
    zoomMul += (goal - zoomMul) * Math.min(1, dt * 6);
    if (Math.abs(goal - zoomMul) < 0.002) zoomMul = goal;
    zoom = baseZoom * zoomMul;
    const cw = vw / zoom,
      ch = vh / zoom;
    if (talkFocus) talkLast = talkFocus; // keep easing away from them after the box closes
    const b = talkLast ? talkBlend : 0,
      mx = talkLast ? (wiz.x + talkLast.x) / 2 : wiz.x,
      my = talkLast ? (wiz.y + talkLast.y) / 2 : wiz.y;
    if (!b) talkLast = null;
    const fx = wiz.x + (mx - wiz.x) * b,
      fy = wiz.y + (my - wiz.y) * b;
    let cx = fx - cw / 2,
      cy = fy - WIZ_H / 2 - ch * (0.5 - 0.14 * b); // the pair sits above the box
    if (sceneBlend) {
      const s = sceneLast;
      cx += (s.x - cw / 2 - cx) * sceneBlend;
      cy += (s.y - ch / 2 - cy) * sceneBlend;
    } // a scene frames itself
    if (scene) {
      if (!sceneDrag && !(scene.holdPan && scene.holdPan()) && t - scenePan.t > 3000) {
        const k = Math.min(1, dt * 2);
        scenePan.x -= scenePan.x * k;
        scenePan.y -= scenePan.y * k;
      }
      scenePan.x = Math.max(-cw - cx, Math.min(WORLD_W - cx, scenePan.x));
      scenePan.y = Math.max(-ch - cy, Math.min(WORLD_H - cy, scenePan.y));
      cx += scenePan.x;
      cy += scenePan.y;
    }
    cam.x = Math.max(0, Math.min(WORLD_W - cw, cx));
    cam.y = Math.max(0, Math.min(WORLD_H - ch, cy));
    if (cw > WORLD_W) cam.x = (WORLD_W - cw) / 2;
    if (ch > WORLD_H) cam.y = (WORLD_H - ch) / 2;
    if (scene && scene.shake) {
      const q = scene.shake();
      if (q) {
        cam.x += (Math.random() - 0.5) * q;
        cam.y += (Math.random() - 0.5) * q;
      }
    }
  }

  // a little explorer's Corvanthe (KID_LIGHT): dark colours brightened by 1 / (1 - n), keeping their hue
  function brighten(g, n, x, y, w, h) {
    const v = Math.round(n * 255);
    g.globalCompositeOperation = 'color-dodge';
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  let bright = null; // {of, cv}: the district's tinted pieces, brightened once (only the last one is kept)
  function brightAtlas(A, n) {
    if (!bright || bright.of !== A) {
      const cv = document.createElement('canvas'),
        g = cv.getContext('2d');
      cv.width = A.naturalWidth || A.width;
      cv.height = A.naturalHeight || A.height;
      g.drawImage(A, 0, 0);
      brighten(g, n, 0, 0, cv.width, cv.height);
      g.globalCompositeOperation = 'destination-in'; // back to the pieces' own edges
      g.drawImage(A, 0, 0);
      bright = { of: A, cv };
    }
    return bright.cv;
  }
  function drawPiece(kind, x, y, alpha, sc) {
    sc = P.scaleOf(kind, sc);
    const q = rects[kind],
      w = q[2] * sc,
      h = q[3] * sc;
    let A = atlases[q[4]];
    if (A && MAP.daylight && MAP.palette && kind.endsWith('_' + MAP.palette))
      A = brightAtlas(A, MAP.daylight);
    if (!A) return; // its sheet is still on the way
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(A, q[0], q[1], q[2], q[3], x - w / 2, y - h, w, h);
    ctx.globalAlpha = 1;
  }
  const SEAT_CROP = 0.6; // seated on a bench (a lecture): the upper body, the bench hides the rest
  function drawWizard(t) {
    if (wiz.hidden) return;
    if (!wiz.seated) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(wiz.x, wiz.y - 2, 17, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!wizImg) return;
    const c = chars[wizKeys[wizIdx]];
    const sheet = wizImg.width === 192 && wizImg.height === 320;
    const sw = sheet ? 48 : wizImg.width,
      sh = sheet ? 64 : wizImg.height;
    const h = WIZ_H * (c.spriteHeight || 1) * (wiz.seated ? wiz.seatScale || 1 : MAP.people || 1),
      w = ((h * sw) / sh) * (c.spriteWidth || 1);
    const bob = wiz.moving ? Math.abs(Math.sin(wiz.walk)) * 3.5 : Math.sin(t / 600) * 0.8,
      k = wiz.seated ? wiz.seatCrop || SEAT_CROP : 1;
    const tilt = wiz.moving ? Math.sin(wiz.walk) * 0.05 : 0;
    ctx.save();
    ctx.translate(wiz.x, wiz.y - bob - (wiz.seated ? wiz.seatLift || 0 : 0) - (wiz.lift || 0));
    ctx.rotate(tilt);
    const flip = sheet ? wiz.face > 0 : wiz.face < 0; // stills face right, the old sheets face left
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(wizImg, 0, 0, sw, sh * k, -w / 2, -h * k, w, h * k);
    const g = c.glow;
    wizGlow = null;
    if (g && !sheet && window.StaffGlow && g.y < k) {
      // a made wizard's staff light (js/staff_glow.js)
      const lx = -w / 2 + g.x * w,
        ly = -h * k + g.y * h;
      StaffGlow.draw(ctx, lx, ly, Math.max(g.r * h, h * 0.03), g.col, g.elem, t, 1);
      wizGlow = {
        x: wiz.x + (flip ? -lx : lx),
        y: wiz.y - bob - (wiz.seated ? wiz.seatLift || 0 : 0) - (wiz.lift || 0) + ly,
        c: StaffGlow.rgb(g.col).join(','),
        lamp: g.lamp
      };
    }
    ctx.restore();
  }
  let wizGlow = null; // where the hero's staff light was drawn this frame (world px), for the night (drawNight)
  // running water: the quay tiles draw the water and its stone banks; this adds the current,
  // light streaks drifting downstream (MAP.flow: S or N) inside the quays
  const QUAY = 0.4; // the quay stone's share of an edge tile
  function drawCurrent(t, x0, x1, y0, y1) {
    const k = groundKind,
      flow = t * 0.025 * (MAP.flow === 'N' ? -1 : 1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (k[y][x] !== 'W') continue;
        const L = x * T + (k[y][x - 1] !== undefined && k[y][x - 1] !== 'W' ? QUAY * T : 0) + 4;
        const R = (x + 1) * T - (k[y][x + 1] !== undefined && k[y][x + 1] !== 'W' ? QUAY * T : 0) - 4;
        for (let lx = Math.ceil(L / 14) * 14; lx < R; lx += 14) {
          const lane = lx / 14,
            sp = 0.7 + ((lane * 37) % 10) / 14,
            phase = (((lane * 53 + flow * sp) % 90) + 90) % 90;
          for (let yy = Math.floor((y * T) / 90) * 90 + phase - 90; yy < (y + 1) * T; yy += 90) {
            if (yy < y * T - 14) continue;
            const kk = Math.floor(yy / 90),
              len = 8 + ((((lane * 13 + kk * 7) % 3) + 3) % 3) * 5,
              a = 0.14 + ((((lane + kk) % 3) + 3) % 3) * 0.07;
            const top = Math.max(yy, y * T),
              bot = Math.min(yy + len, (y + 1) * T);
            if (bot <= top) continue;
            ctx.fillStyle = `rgba(120,190,225,${a})`;
            ctx.fillRect(Math.round(lx), Math.round(top), 2, bot - top);
          }
        }
      }
  }
  function draw(t) {
    updateCam();
    const cw = vw / zoom,
      ch = vh / zoom;
    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -cam.x * dpr * zoom, -cam.y * dpr * zoom);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#10131a';
    ctx.fillRect(cam.x, cam.y, cw, ch);
    // ground
    const x0 = Math.max(0, Math.floor(cam.x / T)),
      x1 = Math.min(COLS - 1, Math.floor((cam.x + cw) / T));
    const y0 = Math.max(0, Math.floor(cam.y / T)),
      y1 = Math.min(ROWS - 1, Math.floor((cam.y + ch) / T));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const g = ground[y][x];
        if (!g) continue;
        if (typeof g === 'object') {
          ctx.drawImage(quarterTile(g), x * T, y * T, T + 0.6, T + 0.6);
          continue;
        }
        const q = rects[g];
        if (!atlases[q[4]]) continue;
        ctx.drawImage(atlases[q[4]], q[0] + 1, q[1] + 1, q[2] - 2, q[3] - 2, x * T, y * T, T + 0.6, T + 0.6);
      }
    drawCurrent(t, x0, x1, y0, y1);
    if (MAP.daylight) brighten(ctx, MAP.daylight, cam.x, cam.y, cw, ch); // the ground; its houses in drawPiece
    for (const b of bridges) {
      const s = sizeOf(b.kind, b.scale);
      if (b.y < cam.y || b.y - s.h > cam.y + ch) continue;
      drawPiece(b.kind, b.x, b.y, undefined, b.scale);
    }
    for (const d of MAP.decor || []) if (d.z < 0) HomeArt.draw(ctx, d, drawPiece);
    if (MAP.theatre && Lecture) Lecture.under(ctx, t, MAP, drawPiece); // the theatre's tiers and the stage's edge
    if (!scene) drawExits(t);
    // walk-to marker
    if (target) {
      ctx.strokeStyle = 'rgba(201,168,76,0.8)';
      ctx.lineWidth = 2;
      const r = 8 + Math.sin(t / 120) * 2;
      ctx.beginPath();
      ctx.ellipse(target.x, target.y, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // props and wizard, back to front
    const wizBox = { x: wiz.x - 16, y: wiz.y - WIZ_H, w: 32, h: WIZ_H };
    const list = [];
    for (const o of objs) {
      if (o.decal) continue;
      const s = sizeOf(o.kind, o.scale);
      if (o.x + s.w / 2 < cam.x || o.x - s.w / 2 > cam.x + cw || o.y - s.h > cam.y + ch || o.y < cam.y)
        continue;
      list.push(o);
    }
    for (const d of MAP.decor || []) if (d.z >= 0) list.push({ decor: d, y: d.z });
    list.push({ wiz: true, y: wiz.y });
    if (partyShown()) party.forEach((p, i) => list.push({ ally: p, i, y: p.y }));
    for (const a of actors)
      if (!a.inFight && a.x > cam.x - 80 && a.x < cam.x + cw + 80 && a.y > cam.y && a.y < cam.y + ch + 120)
        list.push({ actor: a, y: a.y });
    for (const c of crews)
      if (!c.inFight && c.x > cam.x - 120 && c.x < cam.x + cw + 120 && c.y > cam.y && c.y < cam.y + ch + 160)
        list.push({ crew: c, y: c.y });
    for (const n of npcs) if (present(n)) list.push({ npc: n, y: n.y });
    for (const s of strollers)
      if (s.x > cam.x - 80 && s.x < cam.x + cw + 80 && s.y > cam.y && s.y < cam.y + ch + 120)
        list.push({ stroll: s, y: s.y });
    if (MAP.theatre && Lecture)
      for (const a of Lecture.props(MAP, !!scene, drawPiece)) list.push({ sc: a, y: a.y });
    const fighting = []; // who's in a field battle, for what hides them
    if (scene)
      for (const a of scene.actors()) {
        list.push({ sc: a, y: a.y });
        if (a.at) fighting.push(a.at);
      }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) {
      if (o.sc) {
        o.sc.draw(ctx, t);
        continue;
      }
      if (o.decor) {
        HomeArt.draw(ctx, o.decor, drawPiece);
        continue;
      }
      if (o.wiz) {
        drawWizard(t);
        continue;
      }
      if (o.ally) {
        drawAlly(o.ally, t, o.i);
        continue;
      }
      if (o.actor) {
        drawEcho(o.actor, t);
        continue;
      }
      if (o.crew) {
        drawCrew(o.crew, t);
        continue;
      }
      if (o.npc) {
        drawNpc(o.npc, t);
        continue;
      }
      if (o.stroll) {
        drawStroller(o.stroll, t);
        continue;
      }
      const s = sizeOf(o.kind, o.scale);
      // a tall piece in front of the wizard turns see-through
      // (and in a field battle, one in front of anybody fighting)
      const box = s.h > 90 && { x: o.x - s.w / 2, y: o.y - s.h, w: s.w, h: s.h - 12 },
        hides =
          box &&
          ((o.y > wiz.y && overlap(wizBox, box)) ||
            fighting.some(u => o.y > u.y && overlap({ x: u.x - 16, y: u.y - 60, w: 32, h: 60 }, box)));
      // something that floats (js/gilden_houses.js) bobs over its shadow
      const lift = o.float ? o.float + Math.sin(t / 700 + o.x) * 5 : 0;
      if (lift) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(o.x, o.y - 3, s.w * 0.4, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPiece(o.kind, o.x, o.y - lift, hides ? (fighting.length ? 0.22 : 0.5) : undefined, o.scale);
    }
    drawClashes(t);
    if (window.DurinQuest) window.DurinQuest.draw(ctx, folkApi); // rock coming down in the First Delve
    if (!scene) drawWay(t); // over the props, so a wall or a roof edge can't hide the trail
    // inspect marker
    if (near && el.say.hidden && !scene) {
      const s = near.npc ? { h: WIZ_H } : near.decal ? { h: 40 } : sizeOf(near.kind, near.scale),
        bob = Math.sin(t / 250) * 3;
      ctx.fillStyle = '#ffd866';
      ctx.strokeStyle = '#3a2a08';
      ctx.lineWidth = 2;
      ctx.font = 'bold 18px Cinzel, serif';
      ctx.textAlign = 'center';
      const my = (near.decal && near.fb && near.fb[0] ? near.fb[0].y : near.y - Math.min(s.h, 120)) - 8 + bob;
      ctx.strokeText('?', near.x, my);
      ctx.fillText('?', near.x, my);
    }
    if (MAP.haze) {
      const [r, g, b, a] = MAP.haze.split(',');
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      ctx.fillRect(cam.x, cam.y, cw, ch);
    }
    const D =
      scene && scene.dim ? scene.dim() : MAP.interior ? roomDim() : Math.max(MAP.dark || 0, darkness());
    if (D > 0) drawNight(t, cw, ch, D);
    else if (MAP.storm) drawNight(t, cw, ch, 0.25); // Spirewatch is never quite light
    if (!scene) drawGlints(t);
    if (embers.length) drawEmbers(t, cw, ch);
    if (scene) scene.over(ctx, t, { x: cam.x, y: cam.y, w: cw, h: ch, zoom });
    drawGreetings(cw);
    drawBanter(cw);
    drawExitLabel();
    drawMini();
  }
  // ways out: gold chevrons on the ground pointing off the map
  function exitDir(e) {
    if (e.dir) return { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[e.dir];
    if (e.x <= 1) return [-1, 0];
    if (e.x + e.w >= WORLD_W - 1) return [1, 0];
    if (e.y <= 1) return [0, -1];
    return [0, 1];
  }
  function drawExits(t) {
    for (const e of MAP.exits || []) {
      const [dx, dy] = exitDir(e),
        cx = e.x + e.w / 2 - dx * 40,
        cy = e.y + e.h / 2 - dy * 40;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.atan2(dy, dx));
      for (let i = 0; i < 3; i++) {
        const a = 0.25 + 0.55 * Math.max(0, Math.sin(t / 300 - i * 0.9));
        ctx.strokeStyle = `rgba(255,216,102,${a})`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        const ox = -20 + i * 16;
        ctx.beginPath();
        ctx.moveTo(ox - 6, -12);
        ctx.lineTo(ox + 6, 0);
        ctx.lineTo(ox - 6, 12);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawExitLabel() {
    const e = nearExit;
    if (!e || MAP.interior) return;
    const [dx, dy] = exitDir(e),
      x = e.x + e.w / 2 - dx * 90,
      y = e.y + e.h / 2 - dy * 70 - 28;
    ctx.font = 'bold 15px Cinzel, serif';
    ctx.textAlign = 'center';
    const text = e.to === 'world' ? '⟶ ' + (e.label || 'Travel') + ' (world map)' : '⟶ ' + e.label;
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = 'rgba(14,10,30,0.82)';
    ctx.fillRect(x - w / 2, y - 17, w, 24);
    ctx.strokeStyle = 'rgba(201,168,76,0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - w / 2 + 0.5, y - 16.5, w - 1, 23);
    ctx.fillStyle = '#f0e0b0';
    ctx.fillText(text, x, y);
  }
  function lightsInView(cw, ch) {
    const out = [];
    const near = (x, y) =>
      !(x < cam.x - 300 || x > cam.x + cw + 300 || y < cam.y - 300 || y > cam.y + ch + 300);
    for (const o of objs) {
      const L = P.lightsOf(o.kind);
      if (!L || (o.decal && P.BRIDGE[o.kind])) continue;
      const s = sizeOf(o.kind, o.scale);
      for (const [lx, ly, type] of L) {
        const sc = P.scaleOf(o.kind, o.scale),
          fr = lx <= 1 && ly <= 1,
          x = o.x - s.w / 2 + (fr ? lx * s.w : lx * sc),
          y = o.y - s.h + (fr ? ly * s.h : ly * sc);
        // a burnt house's windows glow ember-orange: what's inside isn't a hearth
        if (near(x, y))
          out.push({
            x,
            y,
            r: (type === 'lamp' ? 150 : 105) * (MAP.interior ? 0.8 : 1),
            seed: +o.id || o.x, // (a quest's prop goes by name)
            c:
              type === 'lamp'
                ? undefined
                : o.kind.endsWith('_burnt')
                  ? '255,120,50'
                  : MAP.windowGlow && PAL && o.kind.endsWith(PAL)
                    ? MAP.windowGlow
                    : undefined
          });
      }
    }
    for (const g of MAP.glows || [])
      if (near(g.x, g.y)) out.push({ x: g.x, y: g.y, r: g.r, c: g.c, seed: g.x });
    for (const n of npcs)
      if (!n.gone && NPC_SPRITE[n.role] && near(n.x, n.y))
        out.push({
          x: n.x,
          y: n.y - WIZ_H * 0.6,
          r: 120,
          c: n.role === 'wenna' ? '255,140,60' : '255,215,120',
          seed: n.x
        });
    for (const a of actors)
      if (a.e.el && near(a.x, a.y)) {
        const h = parseInt(SPILL[a.e.el][1].slice(1), 16);
        out.push({
          x: a.x,
          y: a.y - WIZ_H * 0.6,
          r: a.strong ? 150 : 110,
          c: [h >> 16, (h >> 8) & 255, h & 255].join(','),
          seed: a.e.x
        });
      }
    return out;
  }
  // small things to look at in a room are drawn to a person's size, so they catch the light now and then
  const GLINT_MS = 3200;
  function drawGlints(t) {
    if (!MAP.interior || !window.ExploreRooms) return;
    for (const o of objs) {
      if (!o.lore || o.lb || !ExploreRooms.ITEM_SCALE[o.kind]) continue;
      const s = sizeOf(o.kind, o.scale);
      if (s.h > 26) continue;
      const p = ((t + o.id * 977) % GLINT_MS) / 600;
      if (p > 1) continue;
      const k = Math.sin(p * Math.PI),
        r = 2 + 4 * k;
      ctx.save();
      ctx.translate(o.x + s.w * 0.2, o.y - s.h * 0.75);
      ctx.globalAlpha = k * 0.9;
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const q = i % 2 ? r * 0.22 : r,
          a = (i * Math.PI) / 4;
        ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      ctx.fill();
      ctx.restore();
    }
  }
  function drawNight(t, cw, ch, D) {
    const lights = lightsInView(cw, ch);
    if (scene && scene.lights) lights.push(...scene.lights());
    lights.push({ x: wiz.x, y: wiz.y - WIZ_H * 0.6, r: 140, wiz: true, seed: 0 });
    if (wizGlow)
      lights.push({ x: wizGlow.x, y: wizGlow.y, r: wizGlow.lamp ? 190 : 120, c: wizGlow.c, seed: 7 }); // your staff lights the street
    dctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -cam.x * dpr * zoom, -cam.y * dpr * zoom);
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(cam.x, cam.y, cw, ch);
    dctx.fillStyle = `rgba(${Math.round(8 + 40 * (1 - D))},${Math.round(12 + 10 * (1 - D))},${Math.round(36 - 6 * (1 - D))},${(0.66 * D).toFixed(3)})`;
    dctx.fillRect(cam.x, cam.y, cw, ch); // dusk is warmer
    dctx.globalCompositeOperation = 'destination-out';
    for (const L of lights) {
      const r = L.r * (1 + Math.sin(t / 140 + L.seed * 1.7) * 0.04);
      const g = dctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r);
      const a = L.c ? 0.6 : 0.95;
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.5, `rgba(0,0,0,${a / 2})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      dctx.fillStyle = g;
      dctx.fillRect(L.x - r, L.y - r, r * 2, r * 2);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(dark, 0, 0);
    ctx.restore();
    // a glow on top: warm for lamps and windows, a map's own colour for its glows
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      if (L.wiz) continue;
      const flick = L.c ? 0.6 + 0.4 * Math.sin(t / 420 + L.seed) * Math.sin(t / 170 + L.seed * 3) : 1;
      const r = L.r * (L.c ? 0.7 : 0.45) * (1 + Math.sin(t / 110 + L.seed) * 0.08);
      const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r);
      const c = L.c || '255,190,90';
      g.addColorStop(0, `rgba(${c},${(L.c ? 0.3 : 0.38) * flick * D})`);
      g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(L.x - r, L.y - r, r * 2, r * 2);
    }
    for (const f of fireflies) {
      const x = f.x + Math.sin(t / 1900 + f.a) * f.s * 3,
        y = f.y + Math.cos(t / 2300 + f.a) * f.s * 2;
      if (x < cam.x || x > cam.x + cw || y < cam.y || y > cam.y + ch) continue;
      const a = (0.5 + 0.5 * Math.sin(t / 400 + f.p)) * D;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
      g.addColorStop(0, `rgba(220,255,140,${0.9 * a})`);
      g.addColorStop(1, 'rgba(160,255,80,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 7, y - 7, 14, 14);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // each map's weather (MAP.fx): particles that drift through it, day and night.
  // n = particles per tile, v = [min speed, extra] in px/s along their path
  const FX_TYPES = {
    embers: { n: 1 / 6, v: [18, 30] },
    motes: { n: 1 / 7, v: [12, 22] },
    snow: { n: 1 / 4, v: [25, 30] },
    rain: { n: 1 / 3, v: [420, 200] },
    dust: { n: 1 / 8, v: [10, 20] },
    wind: { n: 1 / 9, v: [260, 160] },
    shade: { n: 1 / 14, v: [6, 10] }
  };
  function drawEmbers(t, cw, ch) {
    const fx = MAP.fx,
      sec = t / 1000;
    const vis = (x, y, m) => !(x < cam.x - m || x > cam.x + cw + m || y < cam.y - m || y > cam.y + ch + m);
    ctx.globalCompositeOperation = fx === 'shade' || fx === 'dust' ? 'source-over' : 'lighter';
    for (const e of embers) {
      const life = ((sec * e.v) / 300 + e.p) % 1;
      if (fx === 'embers' || fx === 'motes') {
        // rise and flicker
        const x = e.x + Math.sin(t / 900 + e.w) * 14 + life * 30,
          y = e.y - life * 300;
        if (!vis(x, y, 10)) continue;
        const a = Math.sin(life * Math.PI) * (0.55 + 0.45 * Math.sin(t / 90 + e.w * 7));
        ctx.fillStyle =
          fx === 'embers'
            ? `rgba(255,${120 + Math.round(80 * (1 - life))},40,${a.toFixed(2)})`
            : `rgba(${170 + Math.round(60 * life)},120,255,${a.toFixed(2)})`;
        ctx.fillRect(x, y, e.s * 1.6, e.s * 1.6);
      } else if (fx === 'snow') {
        // fall, swaying
        const x = e.x + Math.sin(t / 1300 + e.w) * 22,
          y = e.y - 150 + life * 300;
        if (!vis(x, y, 10)) continue;
        ctx.fillStyle = `rgba(240,248,255,${(0.75 * Math.sin(life * Math.PI)).toFixed(2)})`;
        ctx.fillRect(x, y, e.s * 1.8, e.s * 1.8);
      } else if (fx === 'rain') {
        // fast, slanted streaks
        const x = e.x + life * 80,
          y = e.y - 150 + life * 300;
        if (!vis(x, y, 20)) continue;
        ctx.strokeStyle = 'rgba(170,200,240,0.32)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y - 14);
        ctx.stroke();
      } else if (fx === 'dust') {
        // drifting grit
        const x = e.x + life * 300,
          y = e.y + Math.sin(t / 1700 + e.w) * 18;
        if (!vis(x, y, 10)) continue;
        ctx.fillStyle = `rgba(200,170,110,${(0.45 * Math.sin(life * Math.PI)).toFixed(2)})`;
        ctx.fillRect(x, y, e.s * 2, e.s * 2);
      } else if (fx === 'wind') {
        // gusts: long streaks and blown leaves
        const x = e.x - 150 + life * 300,
          y = e.y + Math.sin(life * 6 + e.w) * 10;
        if (!vis(x, y, 40)) continue;
        const a = Math.sin(life * Math.PI);
        if (e.s > 2.2) {
          ctx.fillStyle = `rgba(230,170,90,${(0.8 * a).toFixed(2)})`;
          ctx.fillRect(x, y, 3, 2);
        } else {
          ctx.strokeStyle = `rgba(240,245,255,${(0.3 * a).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 36, y - 2);
          ctx.stroke();
        }
      } else if (fx === 'shade') {
        // slow drifting smudges of dark
        const x = e.x + Math.sin(t / 2500 + e.w) * 30,
          y = e.y - life * 120;
        if (!vis(x, y, 40)) continue;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 22 + e.s * 8);
        g.addColorStop(0, `rgba(20,0,35,${(0.35 * Math.sin(life * Math.PI)).toFixed(2)})`);
        g.addColorStop(1, 'rgba(20,0,35,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 40, y - 40, 80, 80);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // Spirewatch's lightning: a flash, a second flicker, every few seconds
    if (MAP.storm) {
      const k = t % 6300,
        f = k < 90 ? 1 : k > 200 && k < 260 ? 0.6 : 0;
      if (f) {
        ctx.fillStyle = `rgba(200,215,255,${0.28 * f})`;
        ctx.fillRect(cam.x, cam.y, cw, ch);
      }
    }
  }
  function drawMini() {
    const m = el.mini.getContext('2d');
    m.drawImage(mini, 0, 0);
    const k = 4 / T;
    m.strokeStyle = 'rgba(255,255,255,0.7)';
    m.lineWidth = 1;
    m.strokeRect(cam.x * k + 0.5, cam.y * k + 0.5, (vw / zoom) * k, (vh / zoom) * k);
    for (const a of actors) {
      m.fillStyle = a.e.el ? SPILL[a.e.el][1] : '#ff5050';
      m.fillRect(a.x * k - 1.5, a.y * k - 1.5, 3, 3);
    }
    for (const c of crews) {
      m.fillStyle = c.b.col;
      m.strokeStyle = '#000';
      m.fillRect(c.x * k - 2.5, c.y * k - 2.5, 5, 5);
      m.strokeRect(c.x * k - 2.5, c.y * k - 2.5, 5, 5);
    }
    if (way && way.map === MAP.id) {
      m.strokeStyle = '#ffd666';
      m.lineWidth = 2;
      m.beginPath();
      m.arc(way.x * k, way.y * k, 3.5 + Math.sin(performance.now() / 200), 0, Math.PI * 2);
      m.stroke();
    }
    m.fillStyle = '#fff';
    m.beginPath();
    m.arc(wiz.x * k, wiz.y * k, 2.5, 0, Math.PI * 2);
    m.fill();
  }
  let clockT = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (MAP) {
      if (!busy && !worldOpen) {
        const m = (dt * 1000 * 1440) / DAY_MS;
        fwd(m);
        passAwake(m);
      }
      // one bad frame must not stop the loop: with no next frame the map freezes for good (a lecture
      // effect that threw once left you frozen in your seat, the lecture never able to end)
      try {
        update(dt);
        draw(now);
      } catch (e) {
        console.error(e);
      }
    }
    if ((clockT += dt) > 1) {
      clockT = 0;
      renderClock();
      if (Object.keys(mending).length) renderHp(); // a remedy mends as you walk
    }
    requestAnimationFrame(frame);
  }

  // ═══ OPEN / CLOSE ══════════════════════════════════════════════════
  function loadImage(src) {
    return new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = src;
    });
  }
  // Atlases load when a map needs them, not all at start: the names (rects) come from every sheet's
  // small .json up front, but a sheet's image is fetched the first time a map uses one of its pieces
  // (atlasesFor, from enterMap), and the maps next door are fetched in the background (prefetchAround).
  // data files have no ?v= of their own: revalidate them, so a cached old copy never meets newer code
  const NC = { cache: 'no-cache' };
  // CORE sheets are the ground and the loot every map and the satchel use.
  const ATLAS_NAMES = [
    'ruins',
    'ruins2',
    'ruins3',
    'ruins4',
    'ruins5',
    'ruins6',
    'ruins7',
    'ruins8',
    'ruins9',
    'ruins10',
    'ruins11',
    'ruins12',
    'ruins13',
    'ruins14',
    'ruins15',
    'ruins16',
    'ruins17',
    'ruins18',
    'ruins19',
    'ruins20',
    'ruins21',
    'ruins22',
    'ruins23',
    'ruins24',
    'ruins25',
    'ruins26',
    'ruins27',
    'ruins28',
    'ruins29',
    'ruins30',
    'ruins31',
    'ruins32',
    'ruins33',
    'ruins34',
    'ruins42',
    'ruins43',
    'ruins44',
    'ruins45',
    'ruins46',
    'ruins47',
    'ruins35',
    'ruins37',
    'ruins38',
    'ruins40',
    'ruins39',
    'ruins41',
    'ruins48',
    'ruins52',
    'ruins53',
    'ruins56', // the Delve's loose goods and its diggings
    'ruins57',
    'ruins49',
    'ruins36',
    'ruins50',
    'ruins51',
    'briar' // the Briar's stand-ins (tools/make_briar_placeholders.py), until sheet 55
  ];
  const CORE_ATLASES = ['ruins', 'ruins2', 'ruins3', 'ruins13'];
  const atlasLoading = {};
  function loadAtlas(i) {
    if (!atlasLoading[i])
      atlasLoading[i] = LoadBar.image('sprites/ruins/' + ATLAS_NAMES[i] + '.png', ATLAS_EST).then(img => {
        atlases[i] = img;
        quarterCache.clear();
        return img;
      });
    return atlasLoading[i];
  }
  // the sheets a map draws from: its pieces' and its ground's (the ground letters that aren't on a core sheet)
  const GROUND_PIECE = {
    L: 'elfFloor',
    J: 'elfGrass',
    Y: 'tr_elfpath_11',
    g: 'tr_granite_11',
    n: 'tr_snowrock_11',
    m: 'tr_mpath_11',
    S: 'tr_snow_11',
    F: 'tr_flood_11',
    X: 'tr_wound_21',
    w: 'floorWood1',
    l: 'floorFlag1',
    y: 'floorTerra1',
    b: 'floorBroken1',
    u: 'floorSewer',
    q: 'sewerChannel',
    h: 'amFloor',
    j: 'amFloorKnot',
    k: 'amFloorKnot',
    U: 'xgMud',
    Z: 'xgMarsh',
    r: 'dvFloorRough',
    s: 'dvFloorSoil',
    t: 'dvWater',
    x: 'dvMagma1'
  };
  const BIG_FLOORS = ['amFloor', 'amFloorKnot'];
  function atlasesFor(data) {
    const need = new Set(CORE_ATLASES.map(n => ATLAS_NAMES.indexOf(n)));
    for (const o of data.objects || []) {
      const q = rects[o[0]];
      if (q && q[4] < ATLAS_NAMES.length) need.add(q[4]);
    }
    if ((data.decor || []).some(d => d.type === 'town'))
      for (const k of HomeArt.TOWN) if (rects[k]) need.add(rects[k][4]);
    const letters = new Set((data.ground || []).join(''));
    for (const c of letters) {
      const q = rects[GROUND_PIECE[c]];
      if (q) need.add(q[4]);
    }
    return Promise.all([...need].map(loadAtlas));
  }
  // while you walk about, quietly fetch the maps your exits lead to and their sheets
  function prefetchAround(data) {
    if (!data || data.interior) return;
    const ids = [...new Set((data.exits || []).map(e => e.to && e.to.map).filter(Boolean))];
    const go = () =>
      ids.forEach(id =>
        getMap(id)
          .then(d => {
            atlasesFor(d);
            if (d.palette) loadPalette(d.palette);
          })
          .catch(() => {})
      );
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1500);
  }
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
    if (window.FrontLines && FrontLines.registerCompanions)
      FrontLines.registerCompanions(folkApi.registerChar);
    built = true;
  }
  // open({fresh:true}) is New Game: a new save slot, so the creator opens in Wrenford.
  // open({random:true}) (Test → 🎲 Random Graduate) is a new slot with a random wizard who has already sat
  // Finals: no creator or introduction, three random electives (randomGraduate).
  // open({slot:key}) loads that slot (Load Game); open() (Test → Explore) the profile's latest, or a new one.
  async function open(opts) {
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
      if (!key)
        key = (who.id === saveOwner && saveKey) || (slotsOf(who.id)[0] || {}).key || newSlotKey(who.id);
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
  function close() {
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

  // ── title screen: New Game, Load Game (a list of this profile's wizards), the rest behind Test ──
  // the 🧪 Test menu is only for the developer's own profile (the user's rule)
  const TEST_PROFILE = 'kevvers';
  function refreshTitle() {
    const tb = document.getElementById('btn-test'),
      tp = document.getElementById('title-test');
    if (tb) {
      const dev =
        String(profileNow().name || '')
          .trim()
          .toLowerCase() === TEST_PROFILE;
      tb.hidden = !dev;
      if (!dev && tp) {
        tp.hidden = true;
        tb.setAttribute('aria-expanded', 'false');
      }
    }
    const load = document.getElementById('btn-load-game'),
      note = document.getElementById('title-load-note');
    if (!load) return;
    const n = slotsOf(profileNow().id).length;
    load.disabled = !n;
    if (note) note.textContent = n ? n + ' saved wizard' + (n > 1 ? 's' : '') : 'No saved game yet';
  }
  const escHtml = t =>
    String(t == null ? '' : t).replace(
      /[&<>"]/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]
    );
  let loadEl = null,
    loadConfirm = null;
  function openLoad() {
    if (!loadEl) {
      loadEl = document.createElement('div');
      loadEl.id = 'load-overlay';
      loadEl.innerHTML =
        '<div class="pf-box ld-box"><div class="ld-head">Load Game</div><div class="ld-sub"></div><div class="ld-list"></div><button class="btn wd-back-btn ld-back" type="button">← Back</button></div>';
      document.body.appendChild(loadEl);
      loadEl.addEventListener('click', e => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.classList.contains('ld-back')) {
          closeLoad();
          return;
        }
        const key = t.dataset.key;
        if (!key) return;
        if (t.classList.contains('ld-del')) {
          if (loadConfirm !== key) {
            loadConfirm = key;
            renderLoad();
            return;
          }
          try {
            localStorage.removeItem(key);
          } catch (e) {}
          if (key === saveKey) {
            saveKey = null;
            MAP = null;
          }
          loadConfirm = null;
          renderLoad();
          refreshTitle();
          if (!slotsOf(profileNow().id).length) closeLoad();
          return;
        }
        closeLoad();
        open({ slot: key });
      });
    }
    loadConfirm = null;
    renderLoad();
    loadEl.classList.add('show');
  }
  function closeLoad() {
    if (loadEl) loadEl.classList.remove('show');
    loadConfirm = null;
    refreshTitle();
  }
  function renderLoad() {
    const who = profileNow(),
      list = slotsOf(who.id),
      H = window.ExploreHero;
    loadEl.querySelector('.ld-sub').textContent = who.name + '’s wizards';
    const ago = t =>
      t
        ? new Date(t).toLocaleString(undefined, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
          })
        : '';
    loadEl.querySelector('.ld-list').innerHTML = list.length
      ? list
          .map(({ key, s }) => {
            const h = s.hero,
              el = H && h ? H.ELEMS.find(e => e.id === h.elem) || {} : {};
            const title = h
              ? ({ young: 'Novice', middle: 'Journeyman', old: 'Hedge-Mage' }[h.age] || 'Wizard') +
                ' of ' +
                (el.name || '?')
              : 'Not made yet';
            const where = [s.place, ago(s.t)].filter(Boolean).join(' · ');
            const conf = loadConfirm === key;
            return (
              `<div class="ld-slot"><button type="button" class="pf-row ld-row" data-key="${key}">` +
              `<span class="ld-face" style="--ec:${el.col || '#c9a84c'}"><img alt="" data-face="${key}"></span>` +
              `<span class="pf-row-txt"><b>${escHtml((h && h.name) || 'Unnamed wizard')}</b><small>${escHtml(title)}</small><small>${escHtml(where)}</small></span>` +
              `<span class="ld-gold">${Money.short(savedPurse(s))}</span></button>` +
              `<button type="button" class="ld-del${conf ? ' on' : ''}" data-key="${key}" title="Delete this save">${conf ? 'Delete?' : '🗑'}</button></div>`
            );
          })
          .join('')
      : '<div class="pf-empty">No saved wizards yet. Start a New Game.</div>';
    // faces are painted from each hero's look (as in the game), after the list is up
    if (H)
      list.forEach(({ key, s }) => {
        if (!s.hero) return;
        H.def(s.hero)
          .then(d => {
            const img = loadEl.querySelector(`img[data-face="${key}"]`);
            if (img) img.src = d.face;
          })
          .catch(() => {});
      });
  }
  // the page may be ready before this script is: it waits for the dialogue files (js/dialogue.js)
  const wireTitle = () => {
    const b = document.getElementById('btn-explore');
    if (b) b.addEventListener('click', () => open());
    const fbb = document.getElementById('btn-field-battle');
    if (fbb) fbb.addEventListener('click', () => open({ field: true }));
    const flb = document.getElementById('btn-front-lines');
    if (flb) flb.addEventListener('click', () => open({ front: true }));
    const pitb = document.getElementById('btn-walk-pit');
    if (pitb) pitb.addEventListener('click', () => open({ pit: true }));
    const brb = document.getElementById('btn-briar');
    if (brb) brb.addEventListener('click', () => open({ briar: true }));
    const ldb = document.getElementById('btn-ledger');
    if (ldb) ldb.addEventListener('click', () => open({ ledger: true }));
    const cs = document.getElementById('btn-cutscenes');
    if (cs) cs.addEventListener('click', () => open({ cutscenes: true }));
    const rg = document.getElementById('btn-random-grad');
    if (rg) rg.addEventListener('click', () => open({ random: true }));
    const nb = document.getElementById('btn-new-game'),
      lb = document.getElementById('btn-load-game');
    const tb = document.getElementById('btn-test'),
      tp = document.getElementById('title-test');
    if (nb)
      nb.addEventListener('click', () => {
        playTheme();
        open({ fresh: true });
      });
    if (lb)
      lb.addEventListener('click', () => {
        if (!lb.disabled) openLoad();
      });
    if (tb && tp)
      tb.addEventListener('click', () => {
        tp.hidden = !tp.hidden;
        tb.setAttribute('aria-expanded', String(!tp.hidden));
      });
    refreshTitle();
    document.addEventListener('wd-profile-changed', refreshTitle);
    // the main theme follows the title screen as other screens come and go
    const ts = document.getElementById('title-screen');
    if (ts) new MutationObserver(titleMusic).observe(ts, { attributes: true, attributeFilter: ['class'] });
    // the splash's Play tap leads to the title: start the theme inside that tap, so phones allow it
    const sp = document.getElementById('btn-splash-play');
    if (sp) sp.addEventListener('click', playTheme);
    titleMusic();
  };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', wireTitle);
  else queueMicrotask(wireTitle); // once this script has finished
  window.Explore = {
    kid: () => isKid(), // js/duel: a little explorer's fights are easy ones
    open,
    close,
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
})();
