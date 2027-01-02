// ═══════════════════════════════════════════════════════════════════════
// THE STONEHEART DELVE (screen). Rules live in js/mine_engine.js; design in docs/mine-design.md.
// ⛏ Stoneheart Delve in the title screen's Test menu opens it. Drawn on a canvas until the tile art
// arrives (docs/mine-design.md, "Art needed"). Saved on the device (localStorage wd-mine-save).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const M = window.MineEngine;
  const $ = id => document.getElementById(id);
  const SAVE = 'wd-mine-save';
  const W = M.W,
    LH = M.LH; // one layer's rows; the layers are stacked in one tall grid, and the map shows one at a time

  let S = null,
    raf = 0,
    last = 0,
    speed = 1,
    eye = null,
    eyeAt = 0,
    saveAt = 0,
    logSeen = 0;
  const ui = {
    tool: 'look',
    sel: null,
    tab: 'crew',
    overlay: false,
    menu: null,
    group: 'work',
    panel: false,
    drag: null,
    lz: 0,
    posting: null // choosing a guard post: the ids of the warriors to send
  };
  // ui.panel: on a phone the tabs' panel is shut until a tab is tapped, so the map has the room
  const Y0 = () => M.topOf(ui.lz); // the first row of the layer on screen
  const onView = y => M.layerOf(Math.round(y)) === ui.lz;
  function showLayer(z) {
    z = Math.max(0, Math.min(S.depth, z));
    if (z === ui.lz) return;
    ui.lz = z;
    eye = null;
    eyeAt = 0;
    renderLayer();
    renderSide(true);
  }
  function renderLayer() {
    const L = M.LAYERS[ui.lz];
    $('mn-lz').textContent = ui.lz + 1;
    $('mn-lz').title = L.name + ' (' + L.stone + ')';
    $('mn-up').disabled = ui.lz === 0;
    $('mn-down').disabled = ui.lz >= S.depth;
    $('mn-lzname').textContent = 'Layer ' + (ui.lz + 1) + ' · ' + L.name;
    $('mn-lzname').hidden = !S.depth; // with one layer there's nothing to tell apart
    $('mn-layers').hidden = !S.depth;
  }
  const view = { zoom: 1, ox: 0, oy: 0 };
  let cv,
    cx,
    cw = 0,
    ch = 0,
    dpr = 1,
    base = 20;
  const CLOSE_TILE = 150;
  const MIN_TILE = 22; // on a small screen the map opens zoomed in on the gate, at least this many px a tile

  // the tools: id, icon, name, and a short line shown when it's picked up (the rest is in the Delvepedia)
  const TOOLS = [
    ['look', '✋', 'Look', ''],
    ['dig', '⛏', 'Dig', 'Drag over rock to dig it out.'],
    ['build', '🧱', 'Build', ''],
    ['smooth', '✨', 'Smooth', 'Drag over walls and pillars to smooth them.'],
    ['room', '🏠', 'Room', ''],
    ['cancel', '✖', 'Clear', 'Drag to clear marks, or take out a door, well, prop or drain.']
  ];
  // what the Build button's menu offers (the tool in hand is then one of these)
  const BUILD_MENU = [
    ['wall', '🧱', 'Wall', 'Drag over dug floor, outside rooms. A block each.'],
    ['pillar', '🏛', 'Pillar', 'Drag over rock to keep it, or dug floor to build one (a block each).'],
    ['door', '🚪', 'Stone door', 'Drag over dug floor. A block each.'],
    ['wooddoor', '🪵', 'Wood door', 'Drag over dug floor. A plank each.'],
    ['well', '💧', 'Well', 'Tap dug damp floor (blue flecks). One block.'],
    ['prop', 'Π', 'Prop', 'Drag under a cracking roof. A plank each, holds 3 days.'],
    ['drain', '🕳', 'Drain', 'Tap floor where water is coming in. One block.']
  ];
  // the Room button's menu, in groups so it always fits a phone
  const ROOM_GROUPS = [
    [
      'work',
      '⚒',
      'Work',
      ['workshop', 'stockpile', 'farm', 'brewery', 'kitchen', 'forge', 'grove', 'carpentry', 'runehall']
    ],
    ['living', '🛌', 'Living', ['dorm', 'bedroom', 'dining', 'taproom', 'tavern', 'greathall']],
    ['care', '🛡', 'Care and guard', ['infirmary', 'barracks', 'memorial']]
  ];
  // rooms that would be no use yet stay out of the menu
  const roomReady = k => (k === 'runehall' ? S.depth >= 2 : k === 'memorial' ? S.dead.length > 0 : true);
  // what a room's floor must be, if it's fussy
  const ROOM_NEEDS = {
    farm: 'It must be brown soil.',
    grove: 'It must be damp.',
    greathall: 'At least 40 tiles.'
  };
  // the stock: id, icon, name, what it's for
  const STOCK_ICON = [
    ['food', '🍄', 'Food', 'Deepcaps, from a mushroom farm.'],
    ['ale', '🍺', 'Ale', 'From a brewery.'],
    ['stone', '🪨', 'Rough stone', 'From digging. The mason cuts it into blocks.'],
    ['block', '🧱', 'Dressed blocks', "Cut at the mason's workshop. Everything built of stone takes one."],
    ['water', '💧', 'Water', 'In buckets, from a well, or meltwater from outside the gate. For brewing.'],
    ['meal', '🍲', 'Meals', 'Cooked at a kitchen, and eaten before raw deepcaps.'],
    ['barley', '🌾', 'Cave barley', 'From a mushroom farm. For brewing.'],
    ['copper', '🟠', 'Copper ore', 'Smelted with tin into bronze.'],
    ['tin', '⚪', 'Tin ore', 'Smelted with copper into bronze.'],
    ['coal', '⚫', 'Coal', 'For the forge.'],
    ['bronze', '🟫', 'Bronze', 'Smelted at a forge, for picks and hammers.'],
    ['iron', '🟤', 'Iron ore', 'For iron hammers and mail.'],
    ['capwood', '🪵', 'Capwood', 'Timbercaps from a grove: for planks, pick hafts and charcoal.'],
    ['plank', '▤', 'Planks', "From a carpenter's shop: for wooden doors, props and furniture."],
    ['bucket', '🪣', 'Buckets', 'Each lets one more dwarf bail a flood.'],
    ['pick', '⛏', 'Bronze picks', 'Spares, for when a miner’s wears out.'],
    ['hammer', '🔨', 'Bronze war-hammers', 'For warriors. 2 bronze.'],
    ['ironhammer', '⚒', 'Iron war-hammers', 'For warriors. 2 iron and a coal.'],
    ['airhammer', '🌀', 'Air-runed hammers', 'They tear elementals apart. 2 iron, a galestone and a silver.'],
    ['mail', '🛡', 'Iron mail', 'A warrior takes 40% less from every blow. 3 iron and a coal.'],
    ['rune', 'Ψ', 'Rune-stones', "For Durin's bindings. A dressed block, cut by the mason."],
    ['silverrune', '✸', 'Silver runes', 'To bind the big elementals. A block and a silver.'],
    ['limestone', '⬜', 'Limestone', 'For the quota, or to sell.'],
    ['silver', '🥈', 'Silver ore', 'For silver runes.'],
    ['gems', '💎', 'Gems', 'The caravan pays well for them.'],
    ['galestone', '🌀', 'Galestone', 'Air-touched ore, for Air-runed hammers.'],
    ['gold', '🟡', 'Gold ore', 'For the quota, or to sell.'],
    ['heartsilver', '✨', 'Heartsilver', "From the Mountain's Heart."],
    ['obsidian', '⬛', 'Obsidian', 'Cooled magma. The caravan pays well for it.']
  ];
  // the row at the top: only what runs a day. A tap on it opens the whole stock, with names.
  const STOCK_TOP = ['food', 'ale', 'water', 'stone', 'block'];
  // food and ale turn red below this many a dwarf
  const LOW_EACH = 1;

  // ── Save ──
  // ctx: opened from Explore (openMine in js/explore/world/minigames.js): its save, its wizard and its HP, not the Test menu's
  let ctx = null;
  function save() {
    if (ctx) {
      if (S) ctx.onSave(JSON.parse(JSON.stringify(S)));
      return;
    }
    try {
      localStorage.setItem(SAVE, JSON.stringify(S));
    } catch (e) {}
  }
  function loadSave() {
    try {
      const s = ctx
        ? ctx.state
          ? JSON.parse(JSON.stringify(ctx.state))
          : null
        : JSON.parse(localStorage.getItem(SAVE) || 'null');
      return s && s.v >= 1 ? M.migrate(s) : null; // any version: migrate brings it up to date
    } catch (e) {
      return null;
    }
  }

  // ── Screen ──
  function build() {
    const d = document.createElement('div');
    d.id = 'mn-screen';
    d.className = 'mn';
    d.innerHTML = `
    <div class="mn-top">
      <div class="mn-title"><b>⛏ The Stoneheart Delve</b> <span id="mn-when"></span></div>
      <span class="mn-speed" id="mn-speed"></span>
      <button class="mn-stock" id="mn-stock" type="button" title="All the stores"></button>
      <div class="mn-top-btns">
        <button class="mn-btn" data-pedia="" type="button" title="The Delvepedia: look anything up" aria-label="The Delvepedia">📖</button>
        <button class="mn-btn" id="mn-more" type="button" title="Music, sounds, a new Delve" aria-label="Menu">☰</button>
        <button class="mn-btn" id="mn-close" type="button" title="Leave the Delve (it's saved)" aria-label="Leave">✕</button>
      </div>
    </div>
    <div class="mn-main">
      <div class="mn-map" id="mn-map"><canvas id="mn-cv"></canvas>
        <div class="mn-zoom"><button class="mn-btn" id="mn-zin" type="button">+</button><button class="mn-btn" id="mn-zout" type="button">−</button>
          <button class="mn-btn" id="mn-eye" type="button" title="Hide what the Mason's Eye dislikes" hidden>👁</button>
          <span class="mn-layers" id="mn-layers" hidden><button class="mn-btn" id="mn-up" type="button" title="The layer above">▲</button><span class="mn-lz" id="mn-lz">1</span><button class="mn-btn" id="mn-down" type="button" title="The layer below">▼</button></span></div>
        <div class="mn-lzname" id="mn-lzname"></div>
        <div class="mn-tools" id="mn-tools"></div>
        <div class="mn-toast" id="mn-toast" title="Tap to dismiss"></div>
        <div class="mn-alert" id="mn-alert" hidden></div>
        <div class="mn-hint" id="mn-hint"></div>
        <div class="mn-menu" id="mn-menu" hidden></div>
      </div>
      <div class="mn-side" id="mn-side">
        <div class="mn-sel" id="mn-sel"></div>
        <div class="mn-tabs" id="mn-tabs"></div>
        <div class="mn-panel" id="mn-panel"></div>
      </div>
    </div>
    <div class="mn-modal" id="mn-modal" hidden><div class="mn-card" id="mn-card"></div></div>`;
    document.body.appendChild(d);
    $('mn-close').onclick = close;
    $('mn-more').onclick = moreMenu;
    // any tool calls off choosing a guard post
    $('mn-tools').addEventListener('click', () => {
      if (!ui.posting) return;
      ui.posting = null;
      renderHint();
    });
    // every 📖 and ⓘ on the screen opens its page of the Delvepedia
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-pedia]');
      if (b) openPedia(b.dataset.pedia, !!b.closest('#mn-card'));
    });
    $('mn-stock').onclick = () => openPedia('stores');
    // the side panel isn't redrawn under a finger, or the tap would be lost with the button it was on
    $('mn-side').addEventListener('pointerdown', () => (sideHeld = performance.now()));
    for (const n of ['pointerup', 'pointercancel'])
      window.addEventListener(n, () => sideHeld && setTimeout(() => (sideHeld = 0), 60));
    $('mn-zin').onclick = () => zoomBy(1.6);
    $('mn-zout').onclick = () => zoomBy(1 / 1.6);
    $('mn-toast').onclick = dismissToast;
    $('mn-up').onclick = () => showLayer(ui.lz - 1);
    $('mn-down').onclick = () => showLayer(ui.lz + 1);
    $('mn-eye').onclick = () => {
      showEye(false);
    };
    cv = $('mn-cv');
    cx = cv.getContext('2d');
    cv.addEventListener('pointerdown', pDown);
    cv.addEventListener('pointermove', pMove);
    cv.addEventListener('pointerup', pUp);
    cv.addEventListener('pointercancel', pUp);
    cv.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.offsetX, e.offsetY);
      },
      { passive: false }
    );
    window.addEventListener('resize', () => {
      if (isOpen()) fitCanvas();
    });
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        if (isOpen()) fitCanvas();
      }).observe($('mn-map'));
    window.addEventListener('keydown', e => {
      if (!isOpen()) return;
      if (!$('mn-modal').hidden) {
        if (e.key === 'Escape' && $('mn-pedia-x')) closeModal();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        setSpeed(speed ? 0 : 1);
      } else if (e.key === 'Escape') {
        ui.tool = 'look';
        ui.menu = null;
        ui.sel = null;
        ui.posting = null;
        renderTools();
        renderSide(true);
      } else if (e.key === '[' || e.key === 'PageUp') showLayer(ui.lz - 1);
      else if (e.key === ']' || e.key === 'PageDown') showLayer(ui.lz + 1);
      else {
        const k = {
          d: 'dig',
          p: 'pillar',
          w: 'wall',
          o: 'door',
          b: 'build',
          s: 'smooth',
          r: 'room',
          c: 'cancel',
          l: 'look'
        }[e.key.toLowerCase()];
        if (k) pickTool(k);
      }
    });
    return d;
  }

  // ── Mining music ───────────────────────────────────────────
  // Six loops from tools/music/delve.py (audio/delve/): Hammer and Hold, Pick and Lantern, The Deep Seam
  // Jig, Lamplight in the Deep, Ale at the Shift's End and Halls of the Stoneheart, upbeat and calm in turn. Each plays twice round (a gapless
  // Web Audio loop), then crossfades into the next, in that order. ♪ turns it off (localStorage wd-mine-music).
  // It starts from the tap that opened the Delve, so phones allow it; a blocked start retries on the next tap.
  const DELVE_TUNES = ['hammer', 'work', 'jig', 'deep', 'ale', 'halls'],
    DELVE_VOL = 0.6,
    DELVE_TIMES = 2,
    DELVE_FADE = 3;
  const delveSrc = n => 'audio/delve/' + n + '.mp3?v=1';
  const Music = (() => {
    let ctx = null,
      out = null,
      cur = null,
      el = null,
      want = false,
      pos = 0,
      timer = 0,
      token = 0,
      blocked = false;
    const bufs = {};
    const load = n =>
      bufs[n] ||
      (bufs[n] = fetch(delveSrc(n))
        .then(r => r.arrayBuffer())
        .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))));
    function fadeOut(v, sec) {
      const t = ctx.currentTime;
      v.g.gain.cancelScheduledValues(t);
      v.g.gain.setValueAtTime(v.g.gain.value, t);
      v.g.gain.linearRampToValueAtTime(0, t + sec);
      setTimeout(
        () => {
          try {
            v.src.stop();
          } catch (e) {}
        },
        sec * 1000 + 100
      );
    }
    function startTune(fade) {
      const my = ++token,
        n = DELVE_TUNES[pos % DELVE_TUNES.length];
      load(n)
        .then(buf => {
          if (!want || my !== token) return;
          const g = ctx.createGain(),
            src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.connect(g);
          g.connect(out);
          const t = ctx.currentTime;
          g.gain.setValueAtTime(fade ? 0 : 1, t);
          if (fade) g.gain.linearRampToValueAtTime(1, t + DELVE_FADE);
          src.start();
          if (cur) fadeOut(cur, DELVE_FADE);
          cur = { src, g };
          clearTimeout(timer);
          timer = setTimeout(
            () => {
              if (!want || my !== token) return;
              pos++;
              startTune(true);
            },
            (buf.duration * DELVE_TIMES - DELVE_FADE) * 1000
          );
          load(DELVE_TUNES[(pos + 1) % DELVE_TUNES.length]).catch(() => {}); // the next one, ready in time
        })
        .catch(fallback);
    }
    function play() {
      want = true;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw 0;
        if (!ctx) {
          ctx = new AC();
          out = ctx.createGain();
          out.gain.value = 0;
          out.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
          const p = ctx.resume();
          if (p && p.then)
            p.then(() => {
              if (ctx.state !== 'running') blocked = true;
            });
        }
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.linearRampToValueAtTime(DELVE_VOL, t + 1.5);
        if (!cur) startTune(false);
      } catch (e) {
        fallback();
      }
    }
    function fallback() {
      if (!want) return;
      if (!el) {
        el = new Audio();
        el.onended = () => {
          if (want) {
            pos++;
            el.src = delveSrc(DELVE_TUNES[pos % DELVE_TUNES.length]);
            const p = el.play();
            if (p && p.catch) p.catch(() => {});
          }
        };
      }
      if (!el.src) el.src = delveSrc(DELVE_TUNES[pos % DELVE_TUNES.length]);
      el.volume = DELVE_VOL;
      const p = el.play();
      if (p && p.catch) p.catch(() => (blocked = true));
    }
    function stop() {
      want = false;
      token++;
      clearTimeout(timer);
      if (el) el.pause();
      if (ctx && cur) {
        fadeOut(cur, 0.8);
        cur = null;
      }
    }
    ['pointerdown', 'keydown'].forEach(t =>
      window.addEventListener(
        t,
        () => {
          if (blocked && want) {
            blocked = false;
            play();
          }
        },
        true
      )
    );
    return { play, stop };
  })();
  // ── Sound effects (audio/sfx/delve/, synthesised by tools/sfx/delve_sfx.py) ──
  // The engine queues what happened (S.snd: `sound` in js/mine_engine.js), at a tile or for the whole
  // Delve; a sound at a tile is heard only on the layer you're looking at. Each has a volume and a gap it
  // won't repeat inside (MINE_SFX). Picks, chisels and the forge are the screen's own ambience, from what
  // the crew on this layer are doing (`ambience`). 🔊 in the top bar turns them off (wd-mine-sfx).
  const SFX_DIR = 'audio/sfx/delve/',
    SFX_V = '?v=3',
    SFX_VOL = 0.75;
  const MINE_SFX = {
    // name: [volume, least ms between two]
    pick: [0.22, 260],
    chisel: [0.2, 900],
    anvil: [0.22, 2400],
    dig: [0.35, 350],
    build: [0.4, 300],
    creak: [0.5, 6000],
    cavein: [1.0, 1500],
    tremor: [0.8, 3000],
    roar: [0.9, 2500],
    flood: [0.85, 4000],
    magma: [0.75, 5000],
    clash: [0.45, 220],
    toll: [0.7, 4000],
    letter: [0.6, 2000],
    arrive: [0.6, 2500],
    caravan: [0.7, 4000],
    coins: [0.5, 150],
    chant: [0.6, 3000],
    bound: [0.85, 2000],
    heart: [1.0, 6000],
    pattern: [0.55, 1200],
    stair: [0.85, 3000],
    assay: [0.8, 3000]
  };
  const sfxOn = () => {
    try {
      return localStorage.getItem('wd-mine-sfx') !== 'off';
    } catch (e) {
      return true;
    }
  };
  const sfxCache = {},
    sfxLast = {};
  function sfx(name, vol) {
    const L = MINE_SFX[name];
    if (!L || !sfxOn() || !isOpen()) return;
    const now = performance.now();
    if (now - (sfxLast[name] || -1e9) < L[1]) return;
    sfxLast[name] = now;
    try {
      let a = sfxCache[name];
      if (!a) {
        a = sfxCache[name] = new Audio(SFX_DIR + name + '.mp3' + SFX_V);
        a.preload = 'auto';
      }
      const p = a.cloneNode();
      p.volume = Math.max(0, Math.min(1, L[0] * (vol == null ? 1 : vol) * SFX_VOL));
      p.playbackRate =
        name === 'pick' || name === 'clash' || name === 'dig' ? 0.92 + Math.random() * 0.16 : 1;
      const r = p.play();
      if (r && r.catch) r.catch(() => {});
    } catch (e) {}
  }
  function preloadSfx() {
    for (const n in MINE_SFX)
      if (!sfxCache[n]) {
        const a = (sfxCache[n] = new Audio(SFX_DIR + n + '.mp3' + SFX_V));
        a.preload = 'auto';
      }
  }
  // what the engine queued since the last frame
  function drainSfx() {
    const q = S.snd;
    if (!q || !q.length) return;
    S.snd = [];
    for (const e of q) if (e.i == null || M.layerOf((e.i / W) | 0) === ui.lz) sfx(e.n);
  }
  // the work you can hear on this layer: picks while anyone digs, the mason's chisel, the forge
  let ambAt = 0;
  function ambience(now) {
    if (!speed || now - ambAt < 180) return;
    ambAt = now;
    const here = S.dwarves.filter(d => M.layerOf(Math.round(d.y)) === ui.lz),
      n = re => here.filter(d => re.test(d.act || '')).length;
    const digs = n(/^(Digging|Smoothing)/),
      chis = n(/^(Cutting|Building|Engraving|Inlaying)/),
      forge = n(/^(Smelting|Forging|Setting Air)/);
    // more hands, more often, but never a wall of noise; at speed ×3 it would be, so slower then
    const k = Math.min(speed, 2);
    if (digs && Math.random() < Math.min(0.6, 0.18 * digs) * k)
      sfx('pick', 0.8 + 0.2 * Math.min(1, digs / 3));
    if (chis && Math.random() < 0.08 * Math.min(2, chis) * k) sfx('chisel');
    if (forge && Math.random() < 0.05 * k) sfx('anvil');
  }
  const musicOn = () => {
    try {
      return localStorage.getItem('wd-mine-music') !== 'off';
    } catch (e) {
      return true;
    }
  };
  // hard or gentle: a player whose profile says they're under HARD_AGE gets the gentle Delve, everyone else the hard
  // one, unless the ☰ menu has said otherwise for this Delve (S.hardSet)
  const HARD_AGE = 15;
  function hardNow() {
    if (S.hardSet != null) return S.hardSet;
    const age = typeof Profiles !== 'undefined' ? Profiles.ageOf() : null;
    return !(age != null && age < HARD_AGE);
  }
  // ☰: what isn't needed while you play
  function moreMenu() {
    modal(
      `<h3>⛏ The Stoneheart Delve</h3><div class="mn-more">
      <button class="mn-btn" id="mn-music" type="button">♪\uFE0E Music: ${musicOn() ? 'on' : 'off'}</button>
      <button class="mn-btn" id="mn-sfx" type="button">${sfxOn() ? '🔊' : '🔇'} Sounds: ${sfxOn() ? 'on' : 'off'}</button>
      <button class="mn-btn" id="mn-art" type="button">🖼 Graphics: ${window.MineArt && MineArt.wanted() ? 'painted' : 'plain'}</button>
      <button class="mn-btn" id="mn-hard" type="button">⚖ Difficulty: ${S.hard ? 'hard' : 'gentle'}</button>
      <button class="mn-btn" data-pedia="" type="button">📖 Delvepedia</button>
      <button class="mn-btn" id="mn-new" type="button">↺ A new Delve</button>
      <button class="mn-btn on" id="mn-ok" type="button">Back to work</button></div>`,
      () => {
        $('mn-ok').onclick = closeModal;
        $('mn-new').onclick = askNew;
        $('mn-music').onclick = () => {
          const on = !musicOn();
          try {
            localStorage.setItem('wd-mine-music', on ? 'on' : 'off');
          } catch (e) {}
          if (on) Music.play();
          else Music.stop();
          moreMenu();
        };
        $('mn-hard').onclick = () => {
          S.hardSet = !S.hard;
          M.setHard(S, S.hardSet);
          moreMenu();
          renderSide(true);
        };
        $('mn-art').onclick = () => {
          if (window.MineArt) MineArt.set(!MineArt.wanted());
          moreMenu();
        };
        $('mn-sfx').onclick = () => {
          try {
            localStorage.setItem('wd-mine-sfx', sfxOn() ? 'off' : 'on');
          } catch (e) {}
          moreMenu();
        };
      }
    );
  }
  function askNew() {
    modal(
      (window.__mineCtx && window.__mineCtx.canon && window.__mineCtx.canon()
        ? `<h3>Durin's next seam?</h3><p>This dig will be lost. Your finished hold stays as it is, and you can still walk it.</p>`
        : `<h3>A new Delve?</h3><p>This one will be lost.</p>`) +
        `
    <div class="mn-row"><button class="mn-btn" id="mn-yes">Start again</button><button class="mn-btn" id="mn-no">Keep digging</button></div>`,
      () => {
        $('mn-yes').onclick = () => {
          closeModal();
          start(true);
        };
        $('mn-no').onclick = closeModal;
      }
    );
  }
  const isOpen = () => {
    const d = $('mn-screen');
    return !!(d && d.classList.contains('active'));
  };

  function open(o) {
    ctx = (o && o.explore) || null;
    window.__mineCtx = ctx;
    if (!$('mn-screen')) build();
    $('mn-screen').classList.add('active');
    if (!ctx && window.Explore && Explore.titleMusic)
      try {
        Explore.titleMusic();
      } catch (e) {}
    preloadSfx();
    if (window.MineArt) MineArt.load(); // the painted sprites, if they're switched on
    if (musicOn()) Music.play();
    start(false);
  }
  function close() {
    if (S) save();
    cancelAnimationFrame(raf);
    raf = 0;
    $('mn-screen').classList.remove('active');
    Music.stop();
    if (ctx) {
      const c = ctx;
      ctx = null;
      window.__mineCtx = null;
      c.onClose();
      return;
    }
    if (window.Explore && Explore.titleMusic)
      try {
        Explore.titleMusic();
      } catch (e) {}
  }
  function start(fresh) {
    S = (!fresh && loadSave()) || M.newGame();
    M.setHard(S, hardNow());
    ui.posting = null;
    logSeen = S.log.length;
    toastQ = [];
    showToast();
    alertLast = null;
    S.snd = []; // nothing left over from the last time it was open
    ui.sel = null;
    ui.tool = 'look';
    ui.menu = null;
    ui.panel = false;
    ui.lz = 0;
    eye = null;
    if (fresh) save();
    fitCanvas(true);
    renderLayer();
    renderTools();
    renderSpeed();
    renderSide(true);
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
    if (fresh || !S.t) setTimeout(welcome, 50);
  }

  // ── the clock ──
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const real = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (!isOpen()) return;
    S.canLead = typeof window.startExploreBattle === 'function' && typeof CHAR_DEFS !== 'undefined';
    if (S.pending && $('mn-modal').hidden && !leading) leadPrompt();
    if (S.assayNew != null && $('mn-modal').hidden) showAssay(S.assayNew);
    else if (S.endingNew && $('mn-modal').hidden) showEnding();
    if (speed && $('mn-modal').hidden) M.tick(S, real * speed);
    if (now - eyeAt > 1500) {
      eyeAt = now;
      const r = M.notePatterns(S, ui.lz);
      eye = r.eye;
      if ($('mn-layers').hidden === !!S.depth) renderLayer();
    }
    if (now - saveAt > 5000) {
      saveAt = now;
      save();
    }
    while (logSeen < S.log.length) toast(S.log[logSeen++].msg);
    renderAlert();
    drainSfx();
    ambience(now);
    draw();
    renderTop();
    renderSide(false);
  }
  function setSpeed(v) {
    speed = v;
    renderSpeed();
  }
  function renderSpeed() {
    $('mn-speed').innerHTML = [
      [0, '❚❚'],
      [1, '▶'],
      [2, '▶▶'],
      [4, '▶▶▶']
    ]
      .map(
        ([v, l]) =>
          `<button title="${v ? 'Speed ×' + v : 'Pause'}" class="mn-btn sm${speed === v ? ' on' : ''}" data-sp="${v}" type="button">${l}</button>`
      )
      .join('');
    $('mn-speed')
      .querySelectorAll('[data-sp]')
      .forEach(b => (b.onclick = () => setSpeed(+b.dataset.sp)));
  }
  let topLast = '';
  function renderTop() {
    const c = M.clockOf(S),
      s = `Day ${M.dayOf(S)}${narrow() ? '\n' : ' · '}${String(c.h).padStart(2, '0')}:${String(c.m).padStart(2, '0')}`;
    const st =
      STOCK_TOP.map(k => {
        const [, i, n] = STOCK_ICON.find(x => x[0] === k),
          has = (S.stock[k] || 0) + (k === 'food' ? S.stock.meal || 0 : 0),
          low = (k === 'food' || k === 'ale') && has < S.dwarves.length * LOW_EACH;
        return `<span title="${n}"${low ? ' class="low"' : ''}>${i} ${has}</span>`;
      }).join('') + '<span class="mn-all">All ▸</span>';
    const key = s + st;
    if (key === topLast) return;
    topLast = key;
    $('mn-when').textContent = s;
    $('mn-stock').innerHTML = st;
  }

  // ── Durin's alert: a flood or a magma breach, what to do, and a button that does it ──
  let alertLast = '';
  function renderAlert() {
    const el = $('mn-alert'),
      A = S.alert;
    const key = A ? [A.pid, A.kind, A.z, A.asked, !!A.shut, (A.walls || []).length, A.drain].join('/') : '';
    if (key === alertLast) return;
    alertLast = key;
    el.hidden = !A;
    if (!A) return;
    const L = M.LAYERS[A.z].name,
      n = (A.walls || []).length;
    // put aside (kept in the save): a small tag, a tap opens it again. A new flood or breach opens its own
    el.classList.toggle('shut', !!A.shut);
    const shut = on => {
      A.shut = on;
      renderAlert();
    };
    if (A.shut) {
      el.innerHTML = `<button class="mn-btn" id="mn-alert-open" type="button">${A.kind === 'water' ? '🌊 Flood' : '🌋 Magma'} · ${L}</button>`;
      $('mn-alert-open').onclick = () => shut(false);
      return;
    }
    const msg =
      A.kind === 'water'
        ? `🌊 <b>Flood on ${L}!</b> Durin: "${A.drain >= 0 ? 'A drain where it comes in' : 'Let the drain do its work'}${n ? ', and ' + (n > 1 ? n + ' doors' : 'a door') + ' across the tunnels to hold it' : ''}. The lads will bail meanwhile."`
        : `🌋 <b>Magma on ${L}!</b> Durin: "${n ? (n > 1 ? n + ' stone doors' : 'A stone door') + ' across its path, before it reaches anything that burns.' : 'Too wide to close off yet: keep the crew clear. It stops soon, and sets hard by tomorrow.'}"`;
    el.innerHTML = `<button class="mn-alert-x" id="mn-alert-x" type="button" aria-label="Put aside">✕</button><div>${msg}</div>${
      A.asked ? '<div class="mn-note">Durin\'s marks are down: the crew are on it.</div>' : ''
    }<div class="mn-row">${!A.asked && (n || A.drain >= 0) ? '<button class="mn-btn" id="mn-durin-says" type="button">⛏ Do what Durin says</button>' : ''}<button class="mn-btn" id="mn-alert-show" type="button">👁 Show me</button></div>`;
    $('mn-alert-x').onclick = () => shut(true);
    const ds = $('mn-durin-says');
    if (ds)
      ds.onclick = () => {
        const r = M.durinSays(S);
        if (r.why) say(r.why);
        alertLast = '';
        renderAlert();
      };
    $('mn-alert-show').onclick = () => {
      const p = (S.pockets || []).find(q => q.id === A.pid);
      if (!p) return;
      showLayer(A.z);
      const s2 = ts();
      view.ox = cw / 2 - ((p.at % W) + 0.5) * s2;
      view.oy = ch / 2 - (((p.at / W) | 0) - Y0() + 0.5) * s2;
      clampView();
    };
  }
  // ── toasts (the log's news) ──
  let toastQ = [],
    toastT = 0;
  const TOAST_MS = 2200,
    TOAST_PER_CHAR = 25,
    TOAST_MAX = 6000;
  function toast(msg) {
    if (toastQ.includes(msg)) return;
    toastQ.push(msg);
    if (toastQ.length > 3) toastQ.splice(1, 1); // drop the oldest waiting, keep the one on screen
    if (toastQ.length === 1) showToast();
  }
  function dismissToast() {
    clearTimeout(toastT);
    toastQ.shift();
    showToast();
  }
  function showToast() {
    const el = $('mn-toast');
    if (!toastQ.length) {
      el.classList.remove('on');
      return;
    }
    el.textContent = toastQ[0];
    el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(
      () => {
        toastQ.shift();
        showToast();
      },
      Math.min(TOAST_MAX, TOAST_MS + toastQ[0].length * TOAST_PER_CHAR)
    );
  }
  function say(msg) {
    toastQ.unshift(msg);
    showToast();
  }

  // why nothing's being built yet: no workshop, no bench, or no rough stone to cut
  function blockNews() {
    const shop = S.rooms.find(r => r.type === 'workshop');
    if (!shop) return "No dressed blocks yet. Make a mason's workshop: the mason cuts them there.";
    if (!S.tiles.some(t => t.fu === 'bench' && t.fb))
      return "The mason will build once the workshop's bench is up (it takes a rough stone).";
    if (!(S.stock.stone > 0)) return 'No rough stone to cut: the miners bring it in as they dig.';
    return 'The mason is cutting blocks at the workshop.';
  }

  // ── tools ──
  const isBuild = t => BUILD_MENU.some(b => b[0] === t);
  // the tool bar button a tool belongs to
  const barOf = t => (isBuild(t) ? 'build' : t.startsWith('room') ? 'room' : t);
  function pickTool(t) {
    hintFresh = true;
    if (t === 'build' || t === 'room') {
      // open (or close) that button's menu; the tool in hand stays until something is picked
      ui.menu = ui.menu === t ? null : t;
    } else {
      ui.tool = t;
      ui.menu = null;
    }
    renderTools();
    renderSide(true);
  }
  function pickFromMenu(t) {
    hintFresh = true;
    ui.tool = t;
    ui.menu = null;
    ui.sel = null; // on a phone its card would take the floor you're about to mark
    ui.panel = false;
    renderTools();
    renderSide(true);
  }
  // what the tool in hand does, in a line over the tool bar (it changes with the tool; no need to dismiss it).
  // It fades after HINT_MS so it isn't left over the floor you're marking out (tap the tool again to read it),
  // and it and the toasts fade while you drag (the map's 'drawing' class).
  const HINT_MS = 5000;
  let hintT = 0,
    hintFresh = false,
    hintLast = '';
  function renderHint() {
    let text = '';
    if (ui.posting) text = '🚩 Tap the floor to guard, on any layer.';
    else if (ui.menu) text = '';
    else if (ui.tool.startsWith('room:')) {
      const k = ui.tool.slice(5);
      text = 'Drag over dug floor. ' + (ROOM_NEEDS[k] || '');
    } else {
      const T = BUILD_MENU.concat(TOOLS).find(x => x[0] === ui.tool);
      text = T ? T[3] : '';
    }
    const el = $('mn-hint');
    el.textContent = text;
    el.hidden = !text;
    if (hintFresh || text !== hintLast) {
      hintFresh = false;
      hintLast = text;
      el.classList.remove('faded');
      clearTimeout(hintT);
      hintT = setTimeout(() => el.classList.add('faded'), HINT_MS);
    }
    placeOverBar();
  }
  // the hint and the open menu sit above the tool bar. The menu never outgrows the map: past that it scrolls.
  function placeOverBar() {
    const bar = $('mn-tools'),
      m = $('mn-menu'),
      up = bar.offsetHeight + 14;
    $('mn-hint').style.bottom = up + 'px';
    m.style.bottom = up + 'px';
    m.style.maxHeight = Math.max(90, $('mn-map').clientHeight - up - 8) + 'px';
  }
  function renderTools() {
    const cur = barOf(ui.tool);
    $('mn-tools').innerHTML = TOOLS.map(([k, i, n]) => {
      // Build shows what it's set to build, once something is picked
      if (k === 'build' && isBuild(ui.tool)) [, i, n] = BUILD_MENU.find(b => b[0] === ui.tool);
      if (k === 'room' && ui.tool.startsWith('room:')) n = M.ROOMS[ui.tool.slice(5)].name.split(' ')[0];
      const on = ui.menu ? ui.menu === k : cur === k; // an open menu lights only its own button
      const more = n === 'Build' || n === 'Room' ? ' ▴' : ''; // once something's picked, just its name
      return `<button class="mn-btn${on ? ' on' : ''}" data-tool="${k}" type="button" title="${n}">${i}<small>${n}${more}</small></button>`;
    }).join('');
    $('mn-tools')
      .querySelectorAll('[data-tool]')
      .forEach(b => (b.onclick = () => pickTool(b.dataset.tool)));
    // the open menu: big buttons, easy to hit with a thumb
    const m = $('mn-menu');
    m.hidden = !ui.menu;
    const opt = (k, i, n) =>
      `<button class="mn-btn${ui.tool === k ? ' on' : ''}" data-pick="${k}" type="button">${i}<small>${n}</small></button>`;
    if (ui.menu === 'build')
      m.innerHTML = `<div class="mn-opts">${BUILD_MENU.map(([k, i, n]) => opt(k, i, n)).join('')}<button class="mn-item mn-about" data-pedia="build" type="button">ⓘ About these</button></div>`;
    else if (ui.menu === 'room') {
      const G = ROOM_GROUPS.find(g => g[0] === ui.group) || ROOM_GROUPS[0];
      m.innerHTML = `<div class="mn-groups">${ROOM_GROUPS.map(
        ([k, i, n]) =>
          `<button class="mn-tab${k === G[0] ? ' on' : ''}" data-group="${k}" type="button">${i} ${n}</button>`
      ).join('')}${info('rooms')}</div><div class="mn-opts">${G[3]
        .filter(roomReady)
        .map(k => {
          const R = M.ROOMS[k];
          return opt(
            'room:' + k,
            `<span class="mn-swatch" style="background:${R.col}">${R.icon}</span>`,
            R.name
          );
        })
        .join('')}</div>`;
    }
    m.querySelectorAll('[data-group]').forEach(
      b =>
        (b.onclick = () => {
          ui.group = b.dataset.group;
          renderTools();
        })
    );
    m.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => pickFromMenu(b.dataset.pick)));
    renderHint();
  }

  // ── the side panel ──
  // ⓘ: a page of the Delvepedia
  const info = id =>
    `<button class="mn-i" data-pedia="${id}" type="button" aria-label="About this">ⓘ</button>`;
  const narrow = () => window.matchMedia('(max-width: 760px)').matches;
  const SIDE_MS = 400; // how often the panel follows the game on its own
  let sideLast = '',
    sideHeld = 0,
    sideAt = 0,
    selLast = '';
  function renderSide(force) {
    const at = performance.now();
    if (!force && ((sideHeld && at - sideHeld < 1500) || at - sideAt < SIDE_MS)) return;
    sideAt = at;
    const sel = selHtml(),
      tabs = [
        ['crew', '👥', 'Crew'],
        ['ledger', '📕', 'Ledger'],
        ['quota', '🪜', 'Quota' + (S.levy ? '<span class="mn-badge">!</span>' : '')],
        [
          'letters',
          '📜',
          'Letters' + (S.apps && S.apps.length ? '<span class="mn-badge">' + S.apps.length + '</span>' : ''),
          S.caravan ? 'mn-caravan' : ''
        ],
        ['eye', '👁', 'Eye'],
        ['log', '📋', 'Log']
      ];
    const body = {
      crew: crewHtml,
      ledger: ledgerHtml,
      quota: quotaHtml,
      letters: lettersHtml,
      eye: eyeHtml,
      log: logHtml
    }[ui.tab]();
    const key = sel + '|' + ui.tab + '|' + ui.panel + '|' + body;
    if (!force && key === sideLast) return;
    sideLast = key;
    $('mn-sel').innerHTML = sel;
    $('mn-sel').hidden = !sel;
    $('mn-side').classList.toggle('open', ui.panel);
    $('mn-side').classList.toggle('has-sel', !!sel);
    // a card only grows while it's up, so the map over it doesn't jump about as its words change
    const sk = sel ? JSON.stringify(ui.sel) : '',
      sEl = $('mn-sel');
    if (sk !== selLast || force) sEl.style.minHeight = '';
    if (sk !== selLast) sEl.scrollTop = 0;
    selLast = sk;
    if (sel && narrow()) sEl.style.minHeight = sEl.offsetHeight + 'px';
    const lit = k => ui.tab === k && (!narrow() || (ui.panel && !sel));
    $('mn-tabs').innerHTML = tabs
      .map(
        ([k, i, n, cls]) =>
          `<button class="mn-tab${lit(k) ? ' on' : ''}${cls ? ' ' + cls : ''}" data-tab="${k}" type="button"${cls === 'mn-caravan' ? ' title="A caravan is at the gate"' : ''}><i>${i}</i>${n}</button>`
      )
      .join('');
    $('mn-panel').innerHTML = body;
    $('mn-tabs')
      .querySelectorAll('[data-tab]')
      .forEach(
        b =>
          (b.onclick = () => {
            // on a phone a second tap on a tab shuts its panel again
            ui.panel = !(ui.panel && ui.tab === b.dataset.tab && !ui.sel);
            if (narrow()) ui.sel = null;
            ui.tab = b.dataset.tab;
            renderSide(true);
          })
      );
    $('mn-side')
      .querySelectorAll('[data-bedroom]')
      .forEach(b => (b.onclick = () => showBed(+b.dataset.bedroom)));
    const each = (sel, f) =>
      $('mn-side')
        .querySelectorAll(sel)
        .forEach(b => (b.onclick = () => f(b)));
    each('[data-post]', b => choosePost([+b.dataset.post]));
    each('[data-postall]', () => choosePost(S.dwarves.filter(d => d.drafted && !d.leaving).map(d => d.id)));
    each('[data-unpost]', b => {
      const all = b.dataset.unpost === 'all';
      for (const d of S.dwarves) if (M.posted(d) && (all || d.id === +b.dataset.unpost)) M.post(S, d.id, -1);
      renderSide(true);
    });
    each('[data-home]', b => {
      const id = +b.dataset.home,
        on = b.dataset.on === '1';
      if (on && homeSure !== id) homeSure = id;
      else {
        homeSure = 0;
        const r = M.sendHome(S, id, on);
        if (r.why) say(r.why);
      }
      renderSide(true);
    });
    each('#mn-levy', () => {
      const r = M.payLevy(S);
      if (r.ok) sfx('coins');
      else say(r.why);
      renderSide(true);
    });
    $('mn-side')
      .querySelectorAll('[data-dw]')
      .forEach(
        b =>
          (b.onclick = () => {
            ui.sel = { kind: 'dwarf', id: +b.dataset.dw };
            const d = S.dwarves.find(w => w.id === ui.sel.id);
            if (d) showLayer(M.layerOf(Math.round(d.y)));
            renderSide(true);
          })
      );
    $('mn-panel')
      .querySelectorAll('[data-trade]')
      .forEach(
        b =>
          (b.onclick = () => {
            const r = M.trade(S, b.dataset.trade, 1, b.dataset.buy === '1');
            if (!r.ok) say(r.why);
            else sfx('coins');
            renderSide(true);
          })
      );
    $('mn-panel')
      .querySelectorAll('[data-app]')
      .forEach(
        b =>
          (b.onclick = () => {
            if (b.dataset.yes === '1') {
              const r = M.acceptApp(S, +b.dataset.app);
              if (!r.ok) say(r.why);
            } else M.declineApp(S, +b.dataset.app);
            renderSide(true);
          })
      );
    const sl = $('mn-seal');
    if (sl)
      sl.onclick = () => {
        const r = M.sealHeart(S);
        if (!r.ok) say(r.why);
        renderSide(true);
      };
    const ro = $('mn-rouse');
    if (ro)
      ro.onclick = () => {
        modal(`<h3>🫀 Rouse the Heart?</h3><p>Durin will wake the Mountain's Heart. It's the hardest fight in the mountain: ${M.FOES.heart.hp} strength, hitting for ${M.FOES.heart.atk}, and it never strays far from its hollow.${M.heartState(S).bindReady ? ' The ring is engraved: wear it below half and Durin can bind it.' : " The ring isn't engraved, so it can only be slain."}</p>
        <div class="mn-row"><button class="mn-btn" id="mn-rouse-go" type="button">Wake it</button><button class="mn-btn" id="mn-rouse-no" type="button">Not yet</button></div>`);
        $('mn-rouse-no').onclick = closeModal;
        $('mn-rouse-go').onclick = () => {
          closeModal();
          const r = M.rouseHeart(S);
          if (!r.ok) say(r.why);
          renderSide(true);
        };
      };
    const ey = $('mn-eye-show');
    if (ey) ey.onclick = () => showEye(!ui.overlay);
    const sc = $('mn-stair');
    if (sc)
      sc.onclick = () => {
        const r = M.cutStair(S, S.depth);
        if (!r.ok) say(r.why);
        renderSide(true);
      };
    const gd = $('mn-godeep');
    if (gd)
      gd.onclick = () => {
        showLayer(+gd.dataset.z);
        const c0 = S.deep[+gd.dataset.z];
        if (c0 != null) {
          const s2 = ts();
          view.ox = cw / 2 - ((c0 % W) + 0.5) * s2;
          view.oy = ch / 2 - (((c0 / W) | 0) - Y0() + 0.5) * s2;
          clampView();
        }
      };
    const dr = $('mn-draft');
    if (dr)
      dr.onclick = () => {
        M.draft(S, +dr.dataset.id, dr.dataset.on === '1');
        renderSide(true);
      };
    const ub = $('mn-unbind');
    if (ub)
      ub.onclick = () => {
        M.stopBind(S, '🪨 Durin lets the binding go.');
        renderSide(true);
      };
    const bd = $('mn-bind');
    if (bd)
      bd.onclick = () => {
        const r = M.bind(S, +bd.dataset.id);
        if (!r.ok) say(r.why);
        renderSide(true);
      };
    const pr = $('mn-prospect');
    if (pr)
      pr.onclick = () => {
        const r = M.prospect(S);
        if (!r.ok) say(r.why);
        renderSide(true);
      };
    const wd = $('mn-wood');
    if (wd)
      wd.onclick = () => {
        M.woodRoom(S, +wd.dataset.id, wd.dataset.on === '1');
        renderSide(true);
      };
    const rm = $('mn-rmroom');
    if (rm)
      rm.onclick = () => {
        M.removeRoom(S, +rm.dataset.id);
        ui.sel = null;
        renderSide(true);
      };
    const cs = $('mn-selx');
    if (cs)
      cs.onclick = () => {
        ui.sel = null;
        renderSide(true);
      };
  }
  // ── who sleeps where ──
  // a dwarf's bed: {r: its room, icon, stars}, or null. They take one the first time they go to bed, and move to a
  // better one when it's free (chooseJob in js/mine_engine.js)
  function bedOf(d) {
    const t = d.bed >= 0 && S.tiles[d.bed];
    if (!t || t.fu !== 'bed' || !t.fb) return null;
    const r = S.rooms.find(q => q.id === t.r);
    return r ? { r, icon: M.ROOMS[r.type].icon, stars: '★'.repeat(M.roomStars(S, r)) } : null;
  }
  const sleepersOf = r => S.dwarves.filter(d => d.bed >= 0 && S.tiles[d.bed].r === r.id && S.tiles[d.bed].fb);
  // a first name, with the surname's initial when another of the crew shares it
  const shortName = d => {
    const [a, b] = d.name.split(' ');
    return b && S.dwarves.some(w => w !== d && w.name.split(' ')[0] === a) ? a + ' ' + b[0] + '.' : a;
  };
  // who sleeps in a bedroom or a dormitory, each a tap to their own card, and the beds still free
  function sleepersHtml(r, beds) {
    if (M.ROOMS[r.type].furn !== 'bed' || !beds) return '';
    const L = sleepersOf(r),
      free = beds - L.length;
    return `<div class="mn-beds"><span>💤 ${L.length ? 'Sleeping here:' : 'Nobody sleeps here yet.'}</span>${L.map(
      d =>
        `<button class="mn-btn sm" data-dw="${d.id}" type="button">${M.TRADES[d.trade].icon} ${d.name}</button>`
    ).join('')}${L.length && free > 0 ? `<span>${free} free</span>` : ''}</div>`;
  }
  // a dwarf's bed, a tap to its room
  function bedHtml(d) {
    const b = bedOf(d);
    if (!b)
      return '<div class="mn-beds"><span>💤 No bed yet: they take one at bedtime, if one is free.</span></div>';
    const z = S.depth ? ' · layer ' + (M.layerOf(b.r.y0) + 1) : '';
    return `<div class="mn-beds"><span>💤 Sleeps in</span><button class="mn-btn sm" data-bedroom="${d.id}" type="button">${b.icon} ${b.r.type === 'bedroom' ? 'their own bedroom' : 'the dormitory'} ${b.stars}${z}</button></div>`;
  }
  function showBed(id) {
    const d = S.dwarves.find(w => w.id === id),
      b = d && bedOf(d);
    if (!b) return;
    ui.sel = { kind: 'room', id: b.r.id };
    showLayer(M.layerOf(b.r.y0));
    const s = ts();
    view.ox = cw / 2 - ((d.bed % W) + 0.5) * s;
    view.oy = ch / 2 - (((d.bed / W) | 0) - Y0() + 0.5) * s;
    clampView();
    renderSide(true);
  }
  // what the Mason's Eye dislikes, in red on the map; while it's on, 👁 by the map turns it off
  function showEye(on) {
    ui.overlay = on;
    $('mn-eye').hidden = !on;
    $('mn-eye').classList.toggle('on', on);
    if (on && narrow()) ui.panel = false;
    renderSide(true);
  }
  const bar = (v, col) =>
    `<span class="mn-bar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></span>`;
  const needCol = v => (v < 25 ? '#d0503a' : v < 50 ? '#d0a040' : '#7cc060');
  function selHtml() {
    const s = ui.sel;
    if (!s) return '';
    const x = '<button class="mn-btn sm mn-x" id="mn-selx" type="button">✕</button>';
    if (s.kind === 'durin') {
      const can = M.canProspect(S);
      const D = S.durin,
        B = D.bind;
      const chant =
        B && B.ph === 'chant'
          ? `<div class="mn-needs"><span>🪨 Binding</span>${bar((B.t / B.need) * 100, '#e2b84c')}</div>`
          : '';
      const stopB = B
        ? '<button class="mn-btn sm" id="mn-unbind" type="button">Call off the binding</button>'
        : '';
      return `${x}<b>Durin Stoneheart</b> ${info('durin')}<p>${D.act}.</p>
      <div class="mn-needs"><span>❤ Health</span>${bar((D.hp / M.DURIN.hp) * 100, needCol((D.hp / M.DURIN.hp) * 100))}</div>${chant}
      <p class="mn-note">Tap floor to send him there${S.foes.some(f => f.hp > 0 && f.state === 'awake') ? ', or an elemental to bind it' : ''}. Runes: ${S.stock.rune || 0}${S.depth >= 2 || S.stock.silverrune ? ', silver: ' + (S.stock.silverrune || 0) : ''}</p>
      ${D.down ? '' : `<button class="mn-btn" id="mn-prospect" type="button"${can ? '' : ' disabled'}>🔍 Prospect${can ? '' : ' (tomorrow)'}</button>`}${stopB}`;
    }
    if (s.kind === 'dwarf') {
      const d = S.dwarves.find(w => w.id === s.id);
      if (!d) return '';
      const T = M.TRADES[d.trade],
        g = d.grudges.length;
      const mood =
        g >= M.DOWN_TOOLS
          ? '<span class="mn-bad">has downed tools</span>'
          : g >= M.GRUMBLE
            ? '<span class="mn-warn">grumbling (works slowly)</span>'
            : 'content';
      const kit =
        d.trade === 'miner'
          ? d.pick
            ? '<p class="mn-note">⛏ ' +
              M.PICKS[d.pick.kind].name +
              ', good for ' +
              d.pick.uses +
              ' more tiles.</p>'
            : '<p class="mn-note mn-warn">⛏ No pick: digging at half pace. The forge makes bronze ones.</p>'
          : '';
      const hurt = d.hurt
        ? '<p class="mn-note mn-warn">🩹 Hurt: working at half pace until mended (an infirmary cot heals quickest).</p>'
        : '';
      const cheer = M.merry(S, d)
        ? '<p class="mn-note">🍻 Merry from the tavern: working faster, and they\'ll shrug off the next everyday grudge.</p>'
        : '';
      const where = S.depth ? ' <small>(layer ' + (M.layerOf(Math.round(d.y)) + 1) + ')</small>' : '';
      return `${x}<b>${d.name}</b> <small>${T.icon} ${M.levelOf(d).name} ${T.name.toLowerCase()}</small>${where}<p>${d.act}${d.act.endsWith('…') ? '' : '.'} Mood: ${mood}.</p>${bedHtml(d)}${cheer}${kit}${hurt}${warHtml(d)}${postHtml(d)}
      <div class="mn-needs"><span>❤ Health</span>${bar((d.hp / M.maxHp(d)) * 100, needCol((d.hp / M.maxHp(d)) * 100))}<span>🍄 Food</span>${bar(d.needs.food, needCol(d.needs.food))}<span>🍺 Ale</span>${bar(d.needs.ale, needCol(d.needs.ale))}<span>💤 Sleep</span>${bar(d.needs.sleep, needCol(d.needs.sleep))}</div>
      ${g ? '<p class="mn-note">📕 ' + d.grudges.map(x => x.why).join('; ') + '</p>' : ''}${homeHtml(d)}`;
    }
    if (s.kind === 'foe') {
      const f = S.foes.find(q => q.id === s.id && q.hp > 0);
      return f ? foeHtml(f, x) : '';
    }
    if (s.kind === 'room') {
      const r = S.rooms.find(x => x.id === s.id);
      if (!r) return '';
      const R = M.ROOMS[r.type],
        st = M.roomStars(S, r),
        ts = [];
      for (let y = r.y0; y <= r.y1; y++) for (let x2 = r.x0; x2 <= r.x1; x2++) ts.push(S.tiles[M.idx(x2, y)]);
      const fu = ts.filter(t => t.fu),
        done = fu.filter(t => t.fb).length,
        walls = M.roomWalls(S, r),
        wk = walls.filter(i => S.tiles[i].w).length;
      const tips = []; // what it lacks for its next star
      if (fu.length && done < fu.length)
        tips.push(
          `${fu.length - done} ${R.furn === 'sawbench' ? 'bench' : R.furn}${fu.length - done > 1 ? 's' : ''} to build <small>(${
            R.furn === 'bench'
              ? 'rough stone'
              : R.furn === 'sawbench'
                ? 'capwood'
                : r.wood
                  ? 'a plank each'
                  : 'a block each'
          })</small>`
        );
      if (R.good && M.roomArea(S, r) < R.good) tips.push('at least ' + R.good + ' tiles');
      const open = M.roomOpenings(S, r);
      if (open.length) tips.push(open.length + (open.length > 1 ? ' doors' : ' door') + ' wanted, in red');
      if (walls.length && wk / walls.length < 0.8) tips.push(`smooth walls: ${wk} / ${walls.length}`);
      if (ts.some(t => t.fw && t.fb)) tips.push('stone furniture, for a third star');
      const canWood = M.canWood(r.type);
      return `${x}<b>${R.icon} ${R.name}</b> ${info('room:' + r.type)}<br><small>${'★'.repeat(st)}${'☆'.repeat(3 - st)} · ${M.roomArea(S, r)} tiles${fu.length ? ' · ' + done + '/' + fu.length + ' ' + (R.furn === 'sawbench' ? 'bench' : R.furn) + 's' : ''}</small>
      ${sleepersHtml(r, done)}${tips.length ? '<ul class="mn-todo">' + tips.map(t => '<li>' + t + '</li>').join('') + '</ul>' : ''}
      ${canWood ? `<button class="mn-btn sm" id="mn-wood" data-id="${r.id}" data-on="${r.wood ? 0 : 1}" type="button" title="${r.wood ? 'Stone is slower, but a room furnished in stone can earn its third star' : 'Wood is quick (anyone builds it, a plank each) but a wooden room tops out at 2 stars'}">${r.wood ? '🧱 Furnish in stone' : '🪵 Furnish in wood'}</button> ` : ''}<button class="mn-btn sm" id="mn-rmroom" data-id="${r.id}" type="button">Remove room</button>`;
    }
    if (s.kind === 'tile') {
      const t = S.tiles[M.idx(s.x, s.y)];
      if (!t.s)
        return `${x}<b>Unknown stone</b><p class="mn-note">Dig beside it, or have Durin prospect, to see what's there.</p>`;
      const what =
        t.k === 'f'
          ? t.lv
            ? 'Magma'
            : t.dr
              ? (t.wd ? 'A wooden door' : 'A stone door') + ' (✖ Clear takes it out)'
              : t.o === 'soil'
                ? 'Dug soil (farmable)'
                : 'Dug floor'
          : t.bt
            ? (t.p ? 'A built pillar' : 'A built wall') + ' (dig it out to undo; you get the stone back)'
            : t.p
              ? 'A pillar' + (t.w ? ', smoothed' : '')
              : t.rb
                ? 'Rubble'
                : (t.o === 'soil'
                    ? 'Loam (soft; leaves soil to farm)'
                    : t.o
                      ? M.ORES[t.o].name[0].toUpperCase() + M.ORES[t.o].name.slice(1) + ' ore'
                      : ['', 'Soft', 'Firm', 'Hard'][t.h] + ' rock') + (t.w ? ', smoothed' : '');
      const roof = M.LAYERS[M.layerOf(s.y)].roof;
      const extra =
        (t.wl
          ? '<p class="mn-note">💧 A well. The brewer draws water here. ✖ Clear takes it out.</p>'
          : t.dm
            ? '<p class="mn-note">💧 Damp stone: ' +
              (t.k === 'f'
                ? 'a well can be sunk here (Build ▴ → Well).'
                : 'dig it out, and a well can be sunk here.') +
              '</p>'
            : '') +
        (t.sr ? '<p class="mn-note">🪜 The stair ' + (t.sr === 'down' ? 'down' : 'up') + '.</p>' : '') +
        (t.lv
          ? '<p class="mn-note mn-bad">🌋 ' +
            (t.lv === -1
              ? 'Molten rock, welling up from the deep. It never cools: a forge within 4 tiles of it needs no coal.'
              : 'Spilt magma. It burns anything wooden and nobody can cross it; it sets into obsidian rock in a day. A wall or a stone door stops it.') +
            '</p>'
          : '') +
        (t.wa >= 0.05
          ? '<p class="mn-note">🌊 Water, ' +
            (t.wa >= M.FLOOD.wet ? 'deep enough to wade (slow) and to drown crops' : 'shallow') +
            '. It stops at walls and doors, runs down drains, and idle dwarves bail it.</p>'
          : '') +
        (t.dn ? '<p class="mn-note">🕳 A drain: water runs into it and away.</p>' : '') +
        (t.pr > S.t
          ? '<p class="mn-note' +
            (t.prw ? ' mn-bad' : '') +
            '">Π A timber prop, holding the roof here' +
            (t.prw ? ": it's groaning, and will give way soon" : '') +
            ' (about ' +
            Math.max(1, Math.round(((t.pr - S.t) / M.DAY) * 24)) +
            ' hours left). Raise a pillar to mend it for good.</p>'
          : '') +
        (t.pk && t.k === 'r' && pocketNear(t)
          ? '<p class="mn-note mn-bad">' +
            (pocketKind(t) === 'water'
              ? '🌊 Water behind this rock: dig into it and it floods. Put a drain down first, or go round.'
              : '🌋 Heat behind this rock: magma. Dig into it and it creeps out. Have stone doors ready, or go round.') +
            '</p>'
          : '') +
        (t.rb
          ? '<p class="mn-note">Rubble from a cave-in: quick to dig, all rough stone. Dig it out and the roof is open again.</p>'
          : '') +
        (t.cr && t.k === 'f'
          ? `<p class="mn-note mn-bad">⚠ Unsound roof: nothing holds it within ${roof} tiles. Keep rock, or build a pillar, nearer, or it will come down.</p>`
          : '') +
        (S.deep[M.layerOf(s.y)] != null &&
        M.deepTiles(S, M.layerOf(s.y)).includes(M.idx(s.x, s.y)) &&
        M.deepKnown(S, M.layerOf(s.y))
          ? '<p class="mn-note">The deep spot: the stair down goes here.</p>'
          : '');
      const B = t.b && M.BUILDS[t.b];
      return `${x}<b>${what}</b>${extra}${t.d ? '<p class="mn-note">Marked for digging.</p>' : ''}${t.m ? '<p class="mn-note">Marked for smoothing.</p>' : ''}${B ? '<p class="mn-note">' + (B.mat === 'plank' ? 'A ' + B.name + ' is to go up here (a plank).' : 'The mason is to build a ' + B.name + ' here (a dressed block).') + '</p>' : ''}`;
    }
    return '';
  }
  // a dwarf's fighting: drafted or not, their gear, how hard they hit, and the button to change it
  function warHtml(d) {
    const g = d.gear || {},
      gear = [g.w && M.GEAR[g.w].name, g.a && M.GEAR[g.a].name].filter(Boolean).join(' and ');
    const lv = d.fx >= 90 ? 'a veteran' : d.fx >= 30 ? 'blooded' : 'green';
    if (d.trade === 'soldier')
      return `<p class="mn-note">🛡 The Thane's soldier, ${lv}: ${gear || 'no gear yet'}, hits for ${Math.round(M.hitOf(d))}. ${info('soldiers')}</p>`;
    return d.drafted
      ? `<p class="mn-note">⚔ A warrior, ${lv}: ${gear || 'no gear yet'}, hits for ${Math.round(M.hitOf(d))}. ${info('soldiers')}</p>
      <button class="mn-btn sm" id="mn-draft" data-id="${d.id}" data-on="0" type="button">Stand down</button>`
      : `<button class="mn-btn sm" id="mn-draft" data-id="${d.id}" data-on="1" type="button">⚔ Draft as a warrior</button>`;
  }
  // ── guard posts: a warrior's buttons, and choosing the floor (the next tap on the map) ──
  function postHtml(d) {
    if (!d.drafted) return '';
    const on = M.posted(d);
    return `<div class="mn-beds"><button class="mn-btn sm" data-post="${d.id}" type="button">🚩 ${on ? 'Move their post' : 'Set a guard post'}</button>${on ? `<button class="mn-btn sm" data-unpost="${d.id}" type="button">Stand easy</button>` : ''}</div>`;
  }
  function choosePost(ids) {
    ui.posting = ids;
    ui.sel = null;
    ui.tool = 'look';
    ui.menu = null;
    if (narrow()) ui.panel = false;
    hintFresh = true;
    renderTools();
    renderHint();
    renderSide(true);
  }
  // sending a dwarf home (a second tap to be sure)
  let homeSure = 0;
  function homeHtml(d) {
    if (d.leaving)
      return `<div class="mn-beds"><span class="mn-note">🎒 On the way home.</span><button class="mn-btn sm" data-home="${d.id}" data-on="0" type="button">Ask them to stay</button></div>`;
    const why = M.homeWhy(S, d);
    return `<div class="mn-beds"><button class="mn-btn sm" data-home="${d.id}" data-on="1" type="button"${why ? ' disabled' : ''}>🎒 ${homeSure === d.id ? 'Send home for good?' : 'Send home'}</button>${why ? `<span class="mn-note">${why}</span>` : ''}</div>`;
  }
  // an elemental's panel
  function foeHtml(f, x) {
    const K = M.FOES[f.kind];
    if (f.kind === 'goblin')
      return `${x}<b>A goblin thief</b> <small>${f.loot ? 'making off with ' + f.loot.n + ' ' + f.loot.kind : 'after your stores'}</small>
      <div class="mn-needs"><span>Strength</span>${bar((f.hp / f.max) * 100, '#c86a50')}</div>
      <p class="mn-note">${f.loot ? 'Cut it down before the gate and you get it back.' : 'Doors slow it down.'} ${info('goblins')}</p>`;
    if (f.state === 'servant')
      return `${x}<b>A bound ${K.name}</b> <small>a stone-servant</small>
      <p class="mn-note">✨ It digs whatever you've marked, and goes back to the mountain in ${Math.max(1, Math.round((f.until - S.t) / (M.DAY / 24)))} hours.</p>`;
    const B = S.durin.bind,
      mine = B && B.foe === f.id;
    const why = M.bindWhy(S, f),
      half = f.hp <= f.max * M.BIND.at;
    const rune = M.runeFor(f) === 'rune' ? 'a rune-stone' : 'a silver rune';
    const bindLine =
      f.state !== 'awake'
        ? ''
        : mine
          ? `<p class="mn-note">🪨 Durin is ${B.ph === 'chant' ? 'binding it' : B.ph === 'wait' ? 'waiting for it to be worn down below half' : 'on his way to bind it'}. ${half ? 'The warriors hold it for him rather than finish it.' : ''}</p>`
          : `<p class="mn-note">Durin can bind it once it's below half its strength, for ${rune}. ${info('binding')}</p>
      <button class="mn-btn sm" id="mn-bind" data-id="${f.id}" type="button"${why ? ' disabled' : ''}>🪨 Have Durin bind it</button>${why ? `<p class="mn-note">${why}</p>` : ''}`;
    return `${x}<b>${K.proper ? 'The' : 'A'} ${K.name}</b> <small>${f.state === 'sleep' ? 'asleep in its hollow' : f.rage > S.t ? 'enraged!' : 'awake'}</small>
    <div class="mn-needs"><span>Strength</span>${bar((f.hp / f.max) * 100, '#c86a50')}</div>
    <p class="mn-note">Hits for ${K.atk}${f.rage > S.t ? ' (half again while enraged)' : ''}. Worked stone and doors stop it. ${info('elementals')}</p>${bindLine}`;
  }
  function crewHtml() {
    const beds = S.dwarves.map(bedOf),
      own = beds.filter(b => b && b.r.type === 'bedroom').length,
      shared = beds.filter(b => b && b.r.type !== 'bedroom').length,
      none = beds.length - own - shared;
    return (
      `<div class="mn-beds"><span>${M.ROOMS.bedroom.icon} ${own} in bedrooms</span><span>${M.ROOMS.dorm.icon} ${shared} in the dorm</span>${none ? `<span class="mn-warn">${none} without a bed</span>` : ''}</div>` +
      (S.dwarves.some(d => d.drafted)
        ? `<div class="mn-row"><button class="mn-btn sm" data-postall="1" type="button">🚩 Post every warrior</button>${S.dwarves.some(M.posted) ? '<button class="mn-btn sm" data-unpost="all" type="button">All stand easy</button>' : ''}</div>`
        : '') +
      '<div class="mn-list">' +
      S.dwarves
        .map(d => {
          const T = M.TRADES[d.trade],
            g = d.grudges.length,
            b = bedOf(d);
          return `<button class="mn-item${ui.sel && ui.sel.id === d.id ? ' on' : ''}" data-dw="${d.id}" type="button">${T.icon} <b>${d.name}</b> <small>${M.levelOf(d).name} ${T.name.toLowerCase()}</small><br><small>${b ? (b.r.type === 'bedroom' ? '<b>Bedroom</b> · ' : 'Dorm · ') : '<span class="mn-warn">No bed</span> · '}</small><small>${S.depth ? 'L' + (M.layerOf(Math.round(d.y)) + 1) + ' · ' : ''}${d.drafted ? '⚔ ' : ''}${d.act}${M.merry(S, d) ? ' · 🍻' : ''}${d.hp < M.maxHp(d) * 0.6 ? ' · ❤' + Math.round(d.hp) : ''}${g ? ' · 📕' + g : ''}</small></button>`;
        })
        .join('') +
      '</div>'
    );
  }
  function ledgerHtml() {
    const rows = [];
    S.dwarves.forEach(d =>
      d.grudges.forEach(g =>
        rows.push(
          `<li><b>${d.name.split(' ')[0]}</b>: ${g.why} <small>(day ${Math.floor(g.t / M.DAY) + 1})</small></li>`
        )
      )
    );
    return (
      `<p><b>📕 Durin's Ledger of Grudges</b> ${info('grudges')}</p>` +
      (rows.length
        ? '<ul class="mn-ledger">' + rows.join('') + '</ul>'
        : '<p>The Ledger is clean. Long may it last.</p>') +
      (S.dead.length
        ? '<p><b>🕯 The fallen</b></p><ul class="mn-ledger">' +
          S.dead
            .map(
              f =>
                `<li><b>${f.name}</b>, ${M.TRADES[f.trade].name.toLowerCase()}: ${f.how} <small>(day ${f.day})</small></li>`
            )
            .join('') +
          '</ul>' +
          (S.tiles.some(t => t.fu === 'plaque' && t.fb)
            ? ''
            : '<p class="mn-note">A Wall of Remembrance would ease the mourning.</p>')
        : '')
    );
  }
  // the Thane's quota for the deepest layer, the deep spot and the stair down; then the layers so far
  function quotaHtml() {
    const z = S.depth,
      L = M.LAYERS[z],
      last = z >= M.LAYERS.length - 1;
    const bars = M.quotaOf(S, z)
      .map(q => {
        const ic = (STOCK_ICON.find(r => r[0] === q.kind) || [0, ''])[1];
        return `<span>${ic} ${q.kind}</span><span>${bar(q.need ? (q.got / q.need) * 100 : 100, q.got >= q.need ? '#7cc060' : '#e2b84c')} <small>${q.got} / ${q.need}</small></span>`;
      })
      .join('');
    const st = M.stairOf(S, z),
      why = M.stairWhy(S, z);
    let stair = '';
    if (last) stair = heartHtml();
    else if (st && !st.done) {
      const dug = M.deepTiles(S, z).filter(i => S.tiles[i].k === 'f').length;
      stair = `<p>🪜 The stair is being cut: ${dug} / 9.</p>`;
    } else if (!st)
      stair =
        `<button class="mn-btn" id="mn-stair" type="button"${why ? ' disabled' : ''}>🪜 Cut the stair down</button>` +
        (why
          ? `<p class="mn-note">${why}</p>`
          : '<p class="mn-note">The miners will dig a 3 × 3 stair at the deep spot.</p>');
    const deep = last
      ? ''
      : M.deepKnown(S, z)
        ? `<p class="mn-note">The deep spot is found. <button class="mn-btn sm" id="mn-godeep" data-z="${z}" type="button">Show me</button></p>`
        : `<p class="mn-note">The deep spot isn't found yet. ${info('goal')}</p>`;
    let thane = '';
    if (!S.soldiersCame) {
      const R = M.soldiersReady(S),
        tick = (ok, s) => `<li>${ok ? '✓' : '○'} ${s}</li>`;
      thane = `<p><b>🛡 The Thane's soldiers</b> ${info('soldiers')}</p>
      <p class="mn-note">Two will come once you have these, or on day ${Math.round(M.SOLDIERS.late / M.DAY) + 1}.</p>
      <ul class="mn-ledger">${tick(R.farm, 'A farm sown')}${tick(R.well, 'A well sunk on damp stone')}${tick(R.brewery, 'A brewery with its still')}</ul>`;
    }
    return `${levyHtml()}<p><b>Layer ${z + 1}: ${L.name}</b> ${info('goal')}</p>
    <p class="mn-note">Carry this much ore to the stockpile for the Thane.${S.hard && !M.quotaMet(S, z) ? ' Every second piece goes to him, and you keep the rest.' : ''} The roof here holds ${L.roof} tiles from rock or a pillar. ${info('roof')}</p>
    <div class="mn-needs">${bars}</div>${deep}${stair}
    ${thane}${assaysHtml()}`;
  }
  // the Thane's levy: what he wants, by when, and the button to send it
  function levyHtml() {
    const L = S.levy;
    if (!L) return '';
    const hrs = Math.max(1, Math.round((L.due - S.t) / (M.DAY / 24)));
    return `<div class="mn-app"><b>📜 The Thane's levy</b> ${info('levy')} <small>due in ${hrs > 36 ? Math.round(hrs / 24) + ' days' : hrs + ' hours'}</small>
    <div class="mn-needs">${Object.keys(L.want)
      .map(k => {
        const have = Math.min(L.want[k], S.stock[k] || 0);
        return `<span>${GOOD_NAME(k)}</span><span>${bar((have / L.want[k]) * 100, have >= L.want[k] ? '#7cc060' : '#e2b84c')} <small>${have} / ${L.want[k]}</small></span>`;
      })
      .join('')}</div>
    <button class="mn-btn" id="mn-levy" type="button"${M.levyReady(S) ? '' : ' disabled'}>Send it to the Thane</button></div>`;
  }
  // applications: who asks to join, who's on the road, the next letter, and the renown that draws them
  // ── The Mountain's Heart: the ring round its hollow, the three ends, and the Delve's name ──
  const END_WORD = {
    bound: "Durin bound the Mountain's Heart",
    slain: "The Mountain's Heart was slain",
    sealed: "The Mountain's Heart was walled in and left to sleep"
  };
  function heartHtml() {
    const H = M.heartState(S);
    if (!H) return '';
    if (S.ending)
      return `<p><b>🫀 The Mountain's Heart</b></p><p class="mn-note">${END_WORD[S.ending.kind]}. The Thane named the Delve <b>${S.ending.name}</b> (${S.ending.score} by the Assays' stars and the Heart).</p>`;
    if (!H.found)
      return `<p><b>🫀 The Mountain's Heart</b></p><p class="mn-note">Somewhere in the Heartstone the great elemental sleeps, whose waking stirs all the others. Durin's prospecting will find where.</p>`;
    const ring = `${H.worked} of ${H.ring} worked (${H.engraved} engraved), ${H.doors} door${H.doors === 1 ? '' : 's'}, ${H.raw} raw rock${H.open ? ', ' + H.open + ' open floor' : ''}`;
    return `<p><b>🫀 The Mountain's Heart</b> <small>${H.awake ? 'awake!' : 'asleep'}</small></p>
    <p class="mn-note">It sleeps in a hollow at the gold ring on the map. The 16 tiles round it decide its end. Dig a passage round them (not into them: breaking in wakes it) and work them from outside.</p>
    <ul class="mn-ledger">
      <li><b>Seal it away</b>: every one of the 16 smoothed or built, no door. The mountain stays quiet; no heartsilver.</li>
      <li><b>Bind it</b> (the best end): every wall engraved (the engravers do it; up to ${M.HEART.doors} doors for the warriors), then rouse it, wear it below half, and Durin binds it with ${M.HEART.runes} silver runes.</li>
      <li><b>Slay it</b>: rouse it and fight. It leaves heartsilver.</li>
    </ul>
    <p class="mn-note">The ring: ${ring}.</p>
    <div class="mn-row">
      <button class="mn-btn sm" id="mn-seal" type="button"${H.canSeal ? '' : ' disabled'}>🧱 Seal the Heart away</button>
      <button class="mn-btn sm" id="mn-rouse" type="button"${H.awake ? ' disabled' : ''}>🫀 Rouse the Heart</button>
    </div>
    ${H.bindReady ? '<p class="mn-note">✓ The ring is ready for a binding.</p>' : ''}`;
  }
  function showEnding() {
    S.endingNew = false;
    sfx('assay');
    const E = S.ending,
      ctx = window.__mineCtx;
    const reward = ctx && ctx.onEnd ? ctx.onEnd(S, E) : '';
    modal(`<h3>🫀 ${E.name[0].toUpperCase() + E.name.slice(1)}</h3>
    <p>${END_WORD[E.kind]}. The Thane names the Stoneheart Delve <b>${E.name}</b>.</p>
    <p class="mn-note">${Object.keys(S.assays || {}).length} Assays, ${E.stars} stars, and ${M.HEART.bonus[E.kind]} for the Heart: ${E.score}. (${M.ENDINGS.map(e => e.name + ' from ' + e.at).join('; ')}.)</p>
    <p class="mn-note">Durin: ${
      E.best
        ? '"There\'s not been a delve like it since the holds were young. Your name goes in the Hall of Delvers, and I\'m coming with you, wherever you go next."'
        : E.kind === 'bound'
          ? '"Bound. The mountain\'s at peace. I\'ll not forget it."'
          : E.kind === 'slain'
            ? '"It\'s done. A hard end for an old thing, but it\'s done."'
            : '"Walled in and sleeping. The Thane would have liked the heartsilver. I\'d rather the quiet."'
    }</p>
    ${reward ? '<p>' + reward + '</p>' : ''}
    <p class="mn-note">The Delve stays open: dig on as long as you like.</p>
    <div class="mn-row"><button class="mn-btn" id="mn-end-ok" type="button">So be it</button></div>`);
    $('mn-end-ok').onclick = closeModal;
  }
  // ── The Thane's Assay ──
  const ASSAY_PARTS = [
    ['ore', '⛏ Ore', a => 'carried ' + a.note.ore + '× the quota (the least of its ores)'],
    ['eye', "👁 The Mason's Eye", a => 'scored ' + a.note.eye],
    [
      'crew',
      '🧔 The crew',
      a => (a.note.dead ? a.note.dead + ' lost' : 'none lost') + ', ' + a.note.grudges + ' grudges each'
    ],
    [
      'stone',
      '🪨 The stone',
      a =>
        (a.note.caves ? a.note.caves + ' cave-in' + (a.note.caves > 1 ? 's' : '') : 'no cave-ins') +
        (a.note.loose ? ', ' + a.note.loose + ' elementals loose' : '')
    ]
  ];
  const starRow = n => '★'.repeat(n) + '<span class="mn-dim">' + '★'.repeat(3 - n) + '</span>';
  function assayBody(z) {
    const a = S.assays[z];
    return `<ul class="mn-ledger">${ASSAY_PARTS.map(([k, n, why]) => `<li>${n}: ${starRow(a.stars[k])} <small>${why(a)}</small></li>`).join('')}</ul>
    <p><b>${a.total} stars of 12</b>${a.gifts.length ? '. The Thane sends ' + a.gifts.join(', and ') + '.' : '.'}</p>
    <p class="mn-note">Durin: ${a.verdict}</p>`;
  }
  function showAssay(z) {
    S.assayNew = null;
    setTimeout(() => sfx('assay'), 1800); // after the stair's horn call
    modal(`<h3>⚖ The Thane's Assay: ${M.LAYERS[z].name}</h3>
    <p class="mn-note">The stair is cut, and the Thane's assayer has come down from Stonedeep to judge the layer.</p>
    ${assayBody(z)}
    <div class="mn-row"><button class="mn-btn" id="mn-assay-ok" type="button">Down we go</button></div>`);
    $('mn-assay-ok').onclick = closeModal;
  }
  function assaysHtml() {
    const zs = Object.keys(S.assays || {});
    if (!zs.length) return '';
    return `<p><b>⚖ The Thane's Assays</b> ${info('assay')}</p>${zs
      .map(z => `<p><b>${M.LAYERS[z].name}</b></p>${assayBody(z)}`)
      .join('')}`;
  }
  // the caravan at the gate: sell from the stock, buy on the account
  const GOOD_NAME = k => {
    const r = STOCK_ICON.find(x => x[0] === k);
    return r ? r[1] + ' ' + k : k;
  };
  function caravanHtml() {
    if (!S.caravan)
      return S.credit
        ? `<p class="mn-note">🐴 Your account with the caravan: ${S.credit} ${info('caravan')}</p>`
        : '';
    const T = M.tradeList(S),
      hrs = Math.max(1, Math.round((S.caravan.leave - S.t) / (M.DAY / 24)));
    const sell = T.sell
      .map(
        g =>
          `<button class="mn-btn sm" data-trade="${g.kind}" data-buy="0" type="button"${g.wants ? '' : ' disabled'}>${GOOD_NAME(g.kind)} <small>×${g.have} · +${g.worth}${g.wants < 1e9 ? (g.wants ? ' · wants ' + g.wants : ' · no more') : ''}</small></button>`
      )
      .join('');
    const buy = T.buy
      .map(
        g =>
          `<button class="mn-btn sm" data-trade="${g.kind}" data-buy="1" type="button"${T.credit < g.price ? ' disabled' : ''}>${GOOD_NAME(g.kind)} <small>−${g.price}</small></button>`
      )
      .join('');
    return `<div class="mn-app"><b>🐴 A caravan from Anvilmoot</b> <small>at the gate for about ${hrs} more hours</small>
    <p>Your account: <b>${T.credit}</b> ${info('caravan')}</p>
    <p><small>Sell one from the stock:</small></p><div class="mn-trade">${sell || '<small>Nothing in the stock they want.</small>'}</div>
    <p><small>Buy one:</small></p><div class="mn-trade">${buy}</div></div>`;
  }
  function lettersHtml() {
    const ren = M.renown(S),
      L = M.LETTERS,
      max = M.crewMax(S),
      full = S.dwarves.length + (S.coming || []).length >= max;
    const hrs = Math.max(0, Math.round(((S.letterT == null ? L.first : S.letterT) - S.t) / (M.DAY / 24)));
    const apps = (S.apps || [])
      .map(a => {
        const T = M.TRADES[a.trade],
          special = !!M.SPECIAL[a.trade];
        return `<div class="mn-app"><b>${T.icon} ${a.name}</b> <small>${T.name.toLowerCase()}${special ? ' · only by application' : ''}${a.kin ? ' · kin of ' + a.kin : ''}</small>
        <p class="mn-note">"${a.line}"</p>
        <div class="mn-row"><button class="mn-btn sm" data-app="${a.id}" data-yes="1" type="button"${full ? ' disabled' : ''}>✓ Take them on</button><button class="mn-btn sm" data-app="${a.id}" data-yes="0" type="button">Turn away</button></div></div>`;
      })
      .join('');
    const road = (S.coming || [])
      .map(
        a =>
          `<li>${M.TRADES[a.trade].icon} ${a.name} ${a.held ? "(waiting at Stonedeep: the road in isn't safe)" : '(on the road, here in about ' + Math.max(1, Math.round((a.at - S.t) / (M.DAY / 24))) + ' hours)'}</li>`
      )
      .join('');
    const specials = Object.keys(M.SPECIAL)
      .map(tr => {
        const why = M.specialWhy(S, tr);
        return `<li>${M.TRADES[tr].icon} ${M.TRADES[tr].name}: ${why ? '<small>needs ' + why + '</small>' : '<small>may apply</small>'}</li>`;
      })
      .join('');
    return `${caravanHtml()}<p><b>📜 Letters from Stonedeep</b> <small>${S.dwarves.length} / ${max} dwarves</small> ${info('letters')}</p>
    <p class="mn-note">The next letter comes in about ${hrs} hours.${full ? ' The Delve is full: to make room, tap a dwarf and send them home.' : ''}</p>
    ${apps || '<p class="mn-note">No applications waiting.</p>'}
    ${road ? `<p><b>On the road</b></p><ul class="mn-ledger">${road}</ul>` : ''}
    <p><b>Renown ${ren.total}</b></p>
    <div class="mn-needs"><span>Renown</span>${bar(ren.next ? (ren.total / ren.next) * 100 : 100, '#e2b84c')}</div>
    <p class="mn-note">${ren.tier ? 'Draws ' + ren.tier + ' applicant' + (ren.tier > 1 ? 's' : '') + ' a letter' : 'Draws no applicants yet'}${ren.next ? ` (${ren.tier + 1} at ${ren.next})` : ''}.</p>
    <ul class="mn-ledger">${
      ren.parts
        .filter(([, n]) => n)
        .map(([w, n]) => `<li>${n >= 0 ? '+' : ''}${n} ${w}</li>`)
        .join('') || '<li>Nothing yet.</li>'
    }</ul>
    <p><b>Trades that come only by letter</b></p><ul class="mn-ledger">${specials}</ul>`;
  }
  function eyeHtml() {
    const e = eye || M.masonEye(S);
    const P = {
      lines: 'True lines',
      order: 'Order',
      sym: 'Symmetry',
      rhythm: 'Pillars in rhythm',
      worked: 'Worked stone'
    };
    const parts = Object.keys(P)
      .map(k =>
        e.parts[k] == null
          ? `<span>${P[k]}</span><span class="mn-note">nothing to judge</span>`
          : `<span>${P[k]}</span>${bar(e.parts[k] * 100, '#e2b84c')}`
      )
      .join('');
    const pats = Object.entries(M.PATTERNS)
      .map(([k, p]) =>
        S.found[k]
          ? `<li class="got">✨ <b>${p.name}</b> <small>day ${S.found[k]}: ${p.desc}</small></li>`
          : `<li>${p.name}</li>`
      )
      .join('');
    return `<div class="mn-score">${e.score == null ? '—' : e.score}<small>${e.ready ? ' / 100' : ' (dig more first)'}</small></div>
    <div class="mn-needs">${parts}</div>${e.penalty ? `<p class="mn-note">−${e.penalty} for ${e.waste} dead end${e.waste > 1 ? 's' : ''} that found nothing.</p>` : ''}
    <div class="mn-row"><button class="mn-btn sm${ui.overlay ? ' on' : ''}" id="mn-eye-show" type="button">👁 ${ui.overlay ? 'Hide on the map' : 'Show on the map'}</button><button class="mn-btn sm" data-pedia="eye" type="button">ⓘ How it's judged</button></div>
    <p><b>Named patterns</b> ${info('patterns')}</p><ul class="mn-pats">${pats}</ul>`;
  }
  function logHtml() {
    return (
      '<ul class="mn-log">' +
      S.log
        .slice()
        .reverse()
        .map(l => `<li><small>d${Math.floor(l.t / M.DAY) + 1}</small> ${l.msg}</li>`)
        .join('') +
      '</ul>'
    );
  }
  // ── Leading a big fight yourself: a duel in the battle engine (as the Moriquende does) ──
  let leading = false;
  const LEAD_WIZ_KEY = 'wd-mine-wiz';
  // your wizard for the Delve's duels (no Explore hero here yet: picked from the roster, remembered)
  function leadWizard() {
    if (ctx) return ctx.wizKey;
    let k = null;
    try {
      k = localStorage.getItem(LEAD_WIZ_KEY);
    } catch (e) {}
    return k && CHAR_DEFS[k] ? k : CHAR_DEFS.eldrin ? 'eldrin' : Object.keys(CHAR_DEFS)[0];
  }
  // your wizard's HP carries between the Delve's fights and mends over a day
  function wizHp(key) {
    if (ctx) return Math.round(ctx.hp());
    const max = window.mainWizHp ? window.mainWizHp(CHAR_DEFS[key].hp) : CHAR_DEFS[key].hp; // the main game's wizard HP
    const w = S.wiz && S.wiz.key === key ? S.wiz : { key, hp: max, at: S.t };
    return Math.min(max, Math.round(w.hp + (max * (S.t - w.at)) / M.LEAD.mend));
  }
  function leadPrompt() {
    const set = M.leadSetup(S);
    if (!set || !set.foes.length) {
      M.resolvePending(S, null);
      return;
    }
    const names = set.foes
      .map(f => (M.FOES[f.kind].proper ? 'the ' : 'a ') + M.FOES[f.kind].name)
      .join(' and ');
    const withYou = set.allies.map(a => (a.wizard ? 'Durin' : a.name + ' (a warrior)')).join(' and ');
    const wk = leadWizard(),
      roster = Object.keys(CHAR_DEFS).filter(
        k => !CHAR_DEFS[k].fighter && k !== 'hero' && CHAR_DEFS[k].sprite
      );
    const why =
      S.pending.why === 'heart'
        ? "The Mountain's Heart wakes!"
        : S.pending.why === 'breach'
          ? 'An elemental has broken into the quarters!'
          : 'A hollow has woken!';
    modal(`<h3>⚔ ${why}</h3>
    <p>${names[0].toUpperCase() + names.slice(1)}${set.left ? `, and ${set.left} more hanging back in the rock` : ''}. ${withYou ? 'With you: ' + withYou + '.' : "Durin is away; you'd be alone."}</p>
    <p class="mn-note">Lead it yourself and you fight it as a duel, on your wizard's own magic. Air tears these elementals apart (the ember-wake fears Water). ${set.allies.some(a => a.wizard) ? "Wear one to half and Durin binds it, if there's a rune in the stock (" + (S.stock.rune || 0) + ' rune-stones' + (S.stock.silverrune ? ', ' + S.stock.silverrune + ' silver' : '') + ').' : ''} Or let it play out on the map.</p>
    ${
      ctx
        ? `<p class="mn-note">You fight as ${ctx.name}, at ${wizHp(wk)} / ${Math.round(ctx.maxHp())} HP.</p><input type="hidden" id="mn-lead-wiz" value="${wk}">`
        : ''
    }<label class="mn-note"${ctx ? ' hidden' : ''}>Your wizard: <select id="mn-lead-wiz-pick">${roster
      .map(
        k =>
          `<option value="${k}"${k === wk ? ' selected' : ''}>${CHAR_DEFS[k].name} (${wizHp(k)} / ${window.mainWizHp ? window.mainWizHp(CHAR_DEFS[k].hp) : CHAR_DEFS[k].hp} HP)</option>`
      )
      .join('')}</select></label>
    <div class="mn-row"><button class="mn-btn" id="mn-lead-go" type="button">⚔ Lead it yourself</button><button class="mn-btn" id="mn-lead-no" type="button">Let it play out</button></div>
    <label class="mn-note"><input type="checkbox" id="mn-lead-off"> Don't ask again (let every fight play out)</label>`);
    const off = () => {
      if ($('mn-lead-off').checked) S.handFights = false;
    };
    $('mn-lead-no').onclick = () => {
      off();
      closeModal();
      M.resolvePending(S, null);
    };
    $('mn-lead-go').onclick = () => {
      off();
      const k = ctx ? ctx.wizKey : $('mn-lead-wiz-pick').value;
      if (!ctx)
        try {
          localStorage.setItem(LEAD_WIZ_KEY, k);
        } catch (e) {}
      closeModal();
      leadFight(set, k);
    };
  }
  function leadFight(set, wk) {
    leading = true;
    const D = FIGHTER_DEFS,
      me = wizHp(wk);
    // playing Durin yourself: he's your seat, and binds from there
    const allies = set.allies.filter(a => !(a.wizard && wk === 'durin'));
    const foes = set.foes.map(f => {
      const key = M.LEAD.key[f.kind];
      return { key, hp: Math.max(1, Math.round(D[key].hp * (f.hp / f.max))) };
    });
    const seatAllies = allies.map(a =>
      a.wizard
        ? { key: 'durin', wizard: true, hp: Math.max(1, Math.round(CHAR_DEFS.durin.hp * a.hpFrac)) }
        : {
            key: 'mine_warrior',
            name: a.name,
            spriteHeight: 0.72,
            hp: Math.max(1, Math.round(D.mine_warrior.hp * a.hpFrac))
          }
    );
    save();
    $('mn-screen').classList.remove('active');
    cancelAnimationFrame(raf);
    raf = 0;
    Music.stop(); // the battle has its own
    // fought on a battle map, a dark cavern of raw rock (Explore's fightAway); the battle screen only if that
    // can't start
    const fight = {
      wizKey: wk,
      foes,
      allies: seatAllies,
      hp: Math.max(1, me),
      arena: 'mine',
      map: 'bt_cavern',
      title: 'In the Delve',
      guest: !ctx,
      bind: {
        by: 'durin',
        runes: { rune: S.stock.rune || 0, silverrune: S.stock.silverrune || 0 },
        silver: ['mine_crystal', 'mine_ember', 'mine_heart'],
        cost: { mine_heart: M.HEART.runes },
        // the Heart binds only inside its engraved ring
        never: S.heart && M.heartState(S).bindReady ? [] : ['mine_heart']
      },
      text: {
        winTitle: 'The Delve Holds',
        win: 'The elementals are broken or bound. The crew come creeping back to work.',
        loseTitle: 'Driven Back',
        lose:
          CHAR_DEFS[wk].name + ' is carried back to the gate. The elementals are still loose in the Delve.'
      },
      onEnd: (won, low, allyHp, info) => {
        leading = false;
        const max = ctx
            ? ctx.maxHp()
            : window.mainWizHp
              ? window.mainWizHp(CHAR_DEFS[wk].hp)
              : CHAR_DEFS[wk].hp,
          after = won ? Math.max(1, info.hpEnd) : Math.round(max * M.LEAD.woundAfter);
        // from Explore: one HP pool with the rest of the game; else the Delve keeps its own
        if (ctx) ctx.setHp(after);
        else S.wiz = { key: wk, hp: after, at: S.t };
        // allyHp is in the order the seats were given; Durin's seat is left out if you played him
        const fr = [];
        let k = 0;
        set.allies.forEach(a => {
          if (a.wizard && wk === 'durin') {
            fr.push(Math.max(0, info.hpEnd) / max);
            return;
          }
          const h = allyHp[k++];
          fr.push(h == null ? null : h / (a.wizard ? CHAR_DEFS.durin.hp : D.mine_warrior.hp));
        });
        M.resolvePending(S, {
          won,
          set,
          foeHp: info.foeHp || [],
          bound: info.bound || [],
          runesUsed: info.runesUsed || {},
          allyHp: fr
        });
        save();
        $('mn-screen').classList.add('active');
        fitCanvas(true);
        last = performance.now();
        if (!raf) raf = requestAnimationFrame(loop);
        S.snd = [];
        if (musicOn()) Music.play();
        if (!ctx && window.Explore && Explore.titleMusic)
          try {
            Explore.titleMusic();
          } catch (e) {}
        renderSide(true);
      }
    };
    if (window.Explore && Explore.fightAway)
      Explore.fightAway(fight).then(ok => {
        if (!ok) window.startExploreBattle(fight);
      });
    else window.startExploreBattle(fight);
  }
  // ── modal and help ──
  function modal(html, after) {
    $('mn-card').innerHTML = html;
    $('mn-modal').hidden = false;
    if (after) after();
  }
  function closeModal() {
    $('mn-modal').hidden = true;
  }
  // a new Delve opens with three lines, not the rulebook
  function welcome() {
    modal(
      `<h3>⛏ The Stoneheart Delve</h3>
    <p>Durin has the Thane's leave to cut a new mine. You mark the work; the crew do it.</p>
    <p><b>⛏ Dig</b> out some rock, then <b>🏠 Room</b> → <b>Mason's workshop</b>.</p>
    <p class="mn-note">Anything else you want to know is in the 📖 Delvepedia, at the top of the screen.</p>
    <div class="mn-row"><button class="mn-btn on" id="mn-ok" type="button">To work</button><button class="mn-btn" data-pedia="first" type="button">📖 The first day</button></div>`,
      () => {
        $('mn-ok').onclick = closeModal;
      }
    );
  }

  // ── the Delvepedia: js/mine_pedia.js's pages, plus the stores and the named patterns ──
  let pediaPages = null;
  const pedia = { at: '', back: [] };
  const PEDIA_CATS = DelvePedia.CATS.concat([
    ['stores', '📦', 'The stores'],
    ['patterns', '📐', 'Named patterns']
  ]);
  // open a page, a chapter, or (with '') the contents; step: followed from another page, so Back returns there
  function openPedia(id, step) {
    if (!pediaPages) pediaPages = DelvePedia.pages(M);
    if (step && $('mn-pedia')) pedia.back.push(pedia.at);
    else pedia.back = [];
    showPedia(id);
  }
  function pediaBack() {
    if (pedia.back.length) return showPedia(pedia.back.pop());
    const P = pediaPages.find(p => p.id === pedia.at);
    showPedia(P ? P.cat : '');
  }
  const pediaItem = p =>
    `<button class="mn-item" data-pedia="${p.id}" type="button"><i>${p.icon}</i> ${p.name}</button>`;
  function showPedia(id) {
    pedia.at = id;
    const cat = PEDIA_CATS.find(c => c[0] === id),
      page = pediaPages.find(p => p.id === id);
    let title = '📖 Delvepedia',
      body;
    if (page) {
      title = page.icon + ' ' + page.name;
      const see = (page.see || [])
        .map(k => {
          const q = pediaPages.find(p => p.id === k),
            c = PEDIA_CATS.find(x => x[0] === k);
          return pediaItem(q || { id: c[0], icon: c[1], name: c[2] });
        })
        .join('');
      body = page.html + (see ? `<p class="mn-note">See also</p><div class="mn-see">${see}</div>` : '');
    } else if (cat) {
      title = cat[1] + ' ' + cat[2];
      body =
        id === 'stores'
          ? storesHtml()
          : id === 'patterns'
            ? patternsHtml()
            : `<div class="mn-list">${pediaPages
                .filter(p => p.cat === id)
                .map(pediaItem)
                .join('')}</div>`;
    } else
      body = `<input class="mn-find" id="mn-find" type="search" placeholder="Look something up" autocomplete="off">
      <div id="mn-found"></div>`;
    modal(
      `<div class="mn-pedia" id="mn-pedia"><div class="mn-phead">${
        page || cat ? '<button class="mn-btn sm" id="mn-pedia-back" type="button">‹ Back</button>' : ''
      }<h3>${title}</h3><button class="mn-btn sm" id="mn-pedia-x" type="button" aria-label="Close">✕</button></div>${body}</div>`,
      () => {
        $('mn-card').scrollTop = 0;
        $('mn-pedia-x').onclick = closeModal;
        if ($('mn-pedia-back')) $('mn-pedia-back').onclick = pediaBack;
        const f = $('mn-find');
        if (!f) return;
        const list = () => {
          const q = f.value.trim().toLowerCase();
          if (!q) {
            $('mn-found').innerHTML = `<div class="mn-cats">${PEDIA_CATS.map(
              c => `<button class="mn-item" data-pedia="${c[0]}" type="button"><i>${c[1]}</i>${c[2]}</button>`
            ).join('')}</div>`;
            return;
          }
          // pages named for it first, then those that mention it
          const hits = pediaPages
            .map(p => ({ p, n: p.name.toLowerCase().includes(q) ? 0 : 1 }))
            .filter(
              h =>
                !h.n ||
                h.p.html
                  .replace(/<[^>]*>/g, '')
                  .toLowerCase()
                  .includes(q)
            )
            .sort((a, b) => a.n - b.n);
          $('mn-found').innerHTML = hits.length
            ? `<div class="mn-list">${hits.map(h => pediaItem(h.p)).join('')}</div>`
            : '<p class="mn-note">Nothing on that.</p>';
        };
        f.oninput = list;
        list();
      }
    );
  }
  function storesHtml() {
    const row = ([k, i, n, what]) =>
      `<div class="mn-store"><i>${i}</i><span><b>${n}</b><br><small>${what}</small></span><b>${S.stock[k] || 0}</b></div>`;
    return STOCK_ICON.filter(([k]) => STOCK_TOP.includes(k) || S.stock[k] > 0)
      .map(row)
      .join('');
  }

  // ── the named patterns' pages: what each is, with a little plan of one ──
  // # rock, . passage, o pillar, R room floor, $ ore dug out along the way, ~ the stair (step 2)
  const BOOK = {
    gallery: {
      how: 'One straight passage, twenty tiles long, not part of a room. Durin likes a tunnel that goes where it means to.',
      plan: ['##############', '..............', '##############']
    },
    cross: {
      how: 'A hub with four arms, north, south, east and west, all one tile wide and all the same length (four or more), with rock either side of each arm.',
      plan: [
        '####.####',
        '####.####',
        '####.####',
        '####.####',
        '.........',
        '####.####',
        '####.####',
        '####.####',
        '####.####'
      ]
    },
    colonnade: {
      how: 'A room with four or more pillars standing in a full grid at even spacing, mirrored so the hall looks the same from either end.',
      plan: ['#########', '#RRRRRRR#', '#RoRoRoR#', '#RRRRRRR#', '#RoRoRoR#', '#RRRRRRR#', '#########']
    },
    ninefold: {
      how: 'Nine rooms of the same size (2 × 2 or bigger), three by three, evenly spaced, with at least one tile between neighbours. They can be any kind of room. The gaps are yours: rock, doorways or passages, so long as the marked rooms themselves line up. Here, a passage runs along each row.',
      plan: ['RR#RR#RR', 'RR#RR#RR', '........', 'RR#RR#RR', 'RR#RR#RR', '........', 'RR#RR#RR', 'RR#RR#RR']
    },
    cloister: {
      how: 'A court: a room whose pillars stand in a full, even grid, with another room on each of its four sides, no more than three tiles away.',
      plan: [
        '####RRRRR####',
        '####RRRRR####',
        '#############',
        'RR#RRRRRRR#RR',
        'RR#RoRRRoR#RR',
        'RR#RRRRRRR#RR',
        'RR#RoRRRoR#RR',
        'RR#RRRRRRR#RR',
        '#############',
        '####RRRRR####',
        '####RRRRR####'
      ]
    },
    vein: {
      how: 'Follow a vein of ore with a straight passage: eight tiles in a line, six or more of them cut out of ore.',
      plan: ['##########', '$$$$$$$$..', '##########']
    },
    wellhead: {
      how: 'A room three tiles or more each way, an odd number both ways, with a well sunk on its very middle tile. Any room will do, so long as the well is dead centre. Look for damp stone where you want the court.',
      plan: ['#######', '#RRRRR#', '#RRRRR#', '#RRwRR#', '#RRRRR#', '#RRRRR#', '#######']
    },
    spiral: {
      how: 'Cut the stair down to the next layer as a spiral. Durin can\u2019t judge a spiral stair yet.',
      plan: ['#####', '#~~~#', '#~#~#', '#~~##', '#####']
    }
  };
  const PLAN_COL = {
    '#': '#4b4450',
    '.': '#8a7d6e',
    o: '#cfc2ad',
    R: '#b98c5e',
    $: '#d0783a',
    '~': '#7a8fb0',
    w: '#3a6aa8'
  };
  function planHtml(rows) {
    const w = Math.max(...rows.map(r => r.length));
    return (
      `<div class="mn-plan" style="grid-template-columns:repeat(${w},12px)">` +
      rows
        .map(r =>
          r
            .padEnd(w, '#')
            .split('')
            .map(
              ch =>
                `<i class="${ch === 'o' ? 'pil' : ''}" style="background:${ch === 'o' ? PLAN_COL.R : PLAN_COL[ch]}"></i>`
            )
            .join('')
        )
        .join('') +
      '</div>'
    );
  }
  function patternsHtml() {
    const entries = Object.entries(M.PATTERNS)
      .map(([k, p]) => {
        const b = BOOK[k];
        return `<div class="mn-bookent${S.found[k] ? ' got' : ''}"><div><b>${S.found[k] ? '✨ ' : ''}${p.name}</b>${S.found[k] ? ` <small>found on day ${S.found[k]}</small>` : ''}
          <p>${b.how}</p></div>${planHtml(b.plan)}</div>`;
      })
      .join('');
    return `<p class="mn-note">Dig one and Durin names it and writes it in his book.</p>
      <p class="mn-note mn-key"><i style="background:${PLAN_COL['#']}"></i> rock <i style="background:${PLAN_COL['.']}"></i> passage <i style="background:${PLAN_COL.R}"></i> room <i class="pil" style="background:${PLAN_COL.R}"></i> pillar <i style="background:${PLAN_COL.$}"></i> dug ore</p>
      ${entries}`;
  }

  // ── the map ──
  // the height the tool bar takes off the bottom of the map, so the layer fits above it and its last rows can be panned clear
  function barInset() {
    const b = $('mn-tools');
    return b && b.offsetHeight ? b.offsetHeight + 12 : 0;
  }
  function fitCanvas(reset) {
    const m = $('mn-map');
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = m.clientWidth,
      h = m.clientHeight;
    if (!w || !h) return;
    cw = w;
    ch = h;
    cv.width = w * dpr;
    cv.height = h * dpr;
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    base = Math.min(w / W, (h - 8 - barInset()) / LH);
    if (reset) {
      view.zoom = Math.max(1, Math.min(maxZoom(), MIN_TILE / base));
      const s = ts(),
        gy = Math.floor(LH / 2);
      view.ox = (w - W * s) / 2;
      view.oy = (h - barInset() - LH * s) / 2;
      if (view.zoom > 1) {
        view.ox = 20;
        view.oy = (h - barInset()) / 2 - gy * s;
      }
    }
    clampView();
    placeOverBar();
  }
  const ts = () => base * view.zoom;
  // right up close: a tile CLOSE_TILE px across, whatever the screen (it was 4 times the whole layer, 40 px on a phone)
  const maxZoom = () => Math.max(4, CLOSE_TILE / base);
  function clampView() {
    const s = ts(),
      mw = W * s,
      mh = LH * s,
      ah = ch - barInset(); // the map above the tool bar
    view.ox = mw < cw ? (cw - mw) / 2 : Math.min(40, Math.max(cw - mw - 40, view.ox));
    view.oy = mh < ah ? (ah - mh) / 2 : Math.min(40, Math.max(ah - mh - 40, view.oy));
  }
  function zoomBy(f, px, py) {
    if (px == null) {
      px = cw / 2;
      py = ch / 2;
    }
    const z = Math.max(1, Math.min(maxZoom(), view.zoom * f)),
      k = z / view.zoom;
    view.ox = px - (px - view.ox) * k;
    view.oy = py - (py - view.oy) * k;
    view.zoom = z;
    clampView();
  }
  // screen to tile, on the layer on screen (a drag can't run off it into another layer)
  const toTile = (px, py) => ({
    x: Math.floor((px - view.ox) / ts()),
    y: Y0() + Math.max(0, Math.min(LH - 1, Math.floor((py - view.oy) / ts())))
  });

  const pts = new Map();
  let pinch = null;
  function pDown(e) {
    cv.setPointerCapture(e.pointerId);
    // the toast lets touches through; one that lands on it also dismisses it
    const tEl = $('mn-toast');
    if (tEl.classList.contains('on')) {
      const r = tEl.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
        dismissToast();
    }
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pts.size === 2) {
      ui.drag = null;
      $('mn-map').classList.remove('drawing');
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      return;
    }
    const t = toTile(e.offsetX, e.offsetY),
      mark = ui.tool !== 'look' && ui.tool !== 'room';
    if (mark) $('mn-map').classList.add('drawing');
    ui.drag = {
      sx: e.offsetX,
      sy: e.offsetY,
      x0: t.x,
      y0: t.y,
      x1: t.x,
      y1: t.y,
      mark,
      moved: false,
      ox: view.ox,
      oy: view.oy
    };
  }
  function pMove(e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()],
        d = Math.hypot(a.x - b.x, a.y - b.y),
        mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2;
      view.ox += mx - pinch.mx;
      view.oy += my - pinch.my;
      zoomBy(d / pinch.d, mx, my);
      pinch = { d, mx, my };
      return;
    }
    const g = ui.drag;
    if (!g) return;
    if (Math.hypot(e.offsetX - g.sx, e.offsetY - g.sy) > 6) g.moved = true;
    if (g.mark) {
      const t = toTile(e.offsetX, e.offsetY);
      g.x1 = t.x;
      g.y1 = t.y;
    } else if (g.moved) {
      view.ox = g.ox + e.offsetX - g.sx;
      view.oy = g.oy + e.offsetY - g.sy;
      clampView();
    }
  }
  function pUp(e) {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    const g = ui.drag;
    ui.drag = null;
    if (!pts.size) $('mn-map').classList.remove('drawing');
    if (!g || pts.size) return;
    if (g.mark) {
      // (a pillar is its own tool in the engine: on raw rock it only keeps the rock)
      const built = isBuild(ui.tool) && ui.tool !== 'pillar',
        stone = isBuild(ui.tool) && M.BUILDS[ui.tool].mat !== 'plank',
        tool = built ? 'build:' + ui.tool : ui.tool;
      const r = M.designate(S, tool, g.x0, g.y0, g.x1, g.y1);
      if (r && r.ok === false) say(r.why);
      else if (r && r.n === 0 && built)
        say(
          ui.tool === 'wall'
            ? 'Walls go on dug floor, outside rooms and clear of furniture and the gate.'
            : ui.tool === 'well'
              ? 'A well goes on dug damp floor: dig out stone with a blue shimmer first.'
              : (ui.tool.endsWith('door') ? 'Doors go' : 'It goes') +
                ' on dug floor, clear of furniture and the gate.'
        );
      else if (r && r.n && stone && !(S.stock.block > 0)) say(blockNews());
      else if (r && r.n && built && !stone && !(S.stock.plank > 0))
        say("No planks: a carpenter's shop saws them from capwood.");
      else if (r && r.room) {
        const R = M.ROOMS[r.room.type];
        say(
          R.name +
            ' marked out.' +
            (R.furn && R.furn !== 'bench' && !(S.stock.block > 0) ? ' ' + blockNews() : '')
        );
        ui.sel = { kind: 'room', id: r.room.id };
        ui.tool = 'look';
        renderTools();
      }
      renderSide(true);
      eyeAt = 0;
      return;
    }
    if (!g.moved) {
      tap(g.x0, g.y0, e.offsetX, e.offsetY);
      // the card that comes up takes some of the map on a phone: keep what was tapped in sight
      fitCanvas();
      const low = (g.y0 - Y0() + 1.5) * ts() + view.oy - (ch - barInset());
      if (low > 0) {
        view.oy -= low;
        clampView();
      }
    }
  }
  function tap(x, y, px, py) {
    if (!M.inB(x, y)) return;
    if (ui.posting) {
      const at = M.idx(x, y),
        R = ui.posting.map(id => M.post(S, id, at)),
        n = R.filter(r => r.ok).length;
      if (!n) return say((R[0] && R[0].why) || 'Nobody to send.'); // still choosing: tap somewhere else
      ui.posting = null;
      say(`🚩 ${n > 1 ? n + ' warriors go' : 'They go'} to stand guard there.`);
      renderHint();
      renderSide(true);
      return;
    }
    const fx = (px - view.ox) / ts() - 0.5,
      fy = (py - view.oy) / ts() - 0.5 + Y0();
    // Durin selected: a tap on an awake elemental sets him to bind it; a tap on floor sends him
    if (ui.sel && ui.sel.kind === 'durin') {
      const f = S.foes.find(
        q => q.hp > 0 && q.state === 'awake' && onView(q.y) && Math.hypot(fx - q.x, fy - q.y) < 0.8
      );
      if (f) {
        const r = M.bind(S, f.id);
        say(r.ok ? 'Durin goes to bind the ' + M.FOES[f.kind].name + '.' : r.why);
        renderSide(true);
        return;
      }
    }
    if (
      ui.sel &&
      ui.sel.kind === 'durin' &&
      M.isFloor(S, x, y) &&
      Math.hypot(fx - S.durin.x, fy - S.durin.y) > 0.8
    ) {
      if (!M.durinMove(S, x, y)) say('Durin can’t get there.');
      return;
    }
    if (onView(S.durin.y) && Math.hypot(fx - S.durin.x, fy - S.durin.y) < 0.75) {
      ui.sel = { kind: 'durin' };
      renderSide(true);
      return;
    }
    let best = null,
      bd = 0.7;
    for (const d of S.dwarves) {
      if (!onView(d.y)) continue;
      const dd = Math.hypot(fx - d.x, fy - d.y);
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    }
    if (best) {
      ui.sel = { kind: 'dwarf', id: best.id };
      renderSide(true);
      return;
    }
    const foe = S.foes.find(
      f =>
        f.hp > 0 &&
        (f.state === 'awake' || f.state === 'servant') &&
        onView(f.y) &&
        Math.hypot(fx - f.x, fy - f.y) < 0.8
    );
    if (foe) {
      ui.sel = { kind: 'foe', id: foe.id };
      renderSide(true);
      return;
    }
    const r = M.roomAt(S, x, y);
    if (r) {
      ui.sel = { kind: 'room', id: r.id };
      renderSide(true);
      return;
    }
    ui.sel = { kind: 'tile', x, y };
    renderSide(true);
  }

  // ── drawing ──
  const hash = (x, y, k) => {
    let h = (x * 374761393 + y * 668265263 + (k || 0) * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // each layer's stone, soft / firm / hard, and smoothed: granite, basalt, quartz-shot, hot stone, living rock
  const ROCKS = [
    [
      ['', '#6e6056', '#5a5359', '#46414b'],
      ['', '#8d7d70', '#787078', '#625b68']
    ],
    [
      ['', '#4e535e', '#41454f', '#33363f'],
      ['', '#6c727e', '#5e6470', '#4f5460']
    ],
    [
      ['', '#8a8496', '#787286', '#666076'],
      ['', '#aaa4b6', '#9a94a8', '#888298']
    ],
    [
      ['', '#7a4e3e', '#6a4032', '#5a3428'],
      ['', '#9a6c5a', '#8a5e4c', '#7a5040']
    ],
    [
      ['', '#3e5652', '#344a48', '#2a3e40'],
      ['', '#5c7672', '#506a66', '#445e5c']
    ]
  ];
  let ROCK = ROCKS[0][0],
    ROCK_W = ROCKS[0][1];
  let durinImg = null;
  // Room icons are emoji, drawn once per size into a small canvas and stamped with drawImage after that:
  // colour-emoji text is slow to rasterise every frame on some phones.
  const iconCache = new Map();
  function roomIcon(ch, px) {
    const k = ch + px;
    let cv = iconCache.get(k);
    if (!cv) {
      if (iconCache.size > 200) iconCache.clear();
      cv = document.createElement('canvas');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = cv.height = Math.ceil(px * dpr);
      const g = cv.getContext('2d');
      g.scale(dpr, dpr);
      g.font = `${Math.round(px * 0.86)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ch, px / 2, px * 0.55);
      iconCache.set(k, cv);
    }
    return cv;
  }

  // water and magma pockets in the rock: Durin hears one once you dig near it
  const pocketOf = t => (t.pk && S.pockets ? S.pockets.find(p => p.id === t.pk) : null);
  const pocketNear = t => {
    const p = pocketOf(t);
    return !!(p && p.near && !p.open);
  };
  const pocketKind = t => (pocketOf(t) || {}).kind;
  function drawPocket(c, t, X, Y, s, x, y) {
    const water = pocketKind(t) === 'water',
      a = pocketNear(t) ? 0.55 : 0.25;
    c.fillStyle = water ? `rgba(60,130,230,${a * 0.6})` : `rgba(230,80,30,${a * 0.6})`;
    c.fillRect(X, Y, s + 0.5, s + 0.5);
    c.strokeStyle = water ? `rgba(150,200,255,${a})` : `rgba(255,170,60,${a})`;
    c.lineWidth = Math.max(1, s * 0.05);
    c.beginPath();
    for (let k = 0; k < 2; k++) {
      const yy = Y + s * (0.35 + k * 0.3);
      c.moveTo(X + s * 0.15, yy);
      c.quadraticCurveTo(X + s * 0.35, yy - s * 0.1, X + s * 0.5, yy);
      c.quadraticCurveTo(X + s * 0.65, yy + s * 0.1, X + s * 0.85, yy);
    }
    c.stroke();
  }
  function drawWater(c, t, X, Y, s, x, y) {
    const d = Math.min(1, t.wa);
    c.fillStyle = `rgba(50,110,200,${0.25 + 0.45 * d})`;
    c.fillRect(X, Y, s + 0.5, s + 0.5);
    c.strokeStyle = 'rgba(190,225,255,.45)';
    c.lineWidth = 1;
    c.beginPath();
    const yy = Y + s * (0.3 + hash(x, y, 41) * 0.4);
    c.moveTo(X + s * 0.15, yy);
    c.lineTo(X + s * 0.55, yy);
    c.stroke();
  }
  function drawLava(c, t, X, Y, s, x, y) {
    const now = performance.now() / 1000,
      g = 0.5 + 0.5 * Math.sin(now * 2 + hash(x, y, 51) * 6);
    c.fillStyle = `rgb(${200 + 40 * g},${70 + 50 * g},20)`;
    c.fillRect(X, Y, s + 0.5, s + 0.5);
    c.fillStyle = 'rgba(40,10,0,.55)'; // the cooling crust
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.ellipse(
        X + (0.2 + hash(x, y, k + 60) * 0.6) * s,
        Y + (0.2 + hash(x, y, k + 70) * 0.6) * s,
        s * 0.16,
        s * 0.1,
        hash(x, y, k) * 3,
        0,
        7
      );
      c.fill();
    }
    c.fillStyle = `rgba(255,230,120,${0.4 + 0.4 * g})`;
    c.beginPath();
    c.arc(X + s * (0.3 + 0.4 * hash(x, y, 81)), Y + s * (0.3 + 0.4 * hash(x, y, 82)), s * 0.07, 0, 7);
    c.fill();
  }
  function drawDrain(c, X, Y, s) {
    const cx = X + s / 2,
      cy = Y + s / 2;
    c.fillStyle = '#2a2a30';
    c.beginPath();
    c.arc(cx, cy, s * 0.34, 0, 7);
    c.fill();
    c.strokeStyle = '#9a9aa4';
    c.lineWidth = Math.max(1, s * 0.05);
    c.stroke();
    c.beginPath();
    for (let k = -1; k <= 1; k++) {
      c.moveTo(cx + k * s * 0.12, cy - s * 0.28);
      c.lineTo(cx + k * s * 0.12, cy + s * 0.28);
    }
    c.stroke();
  }
  function drawProp(c, t, X, Y, s) {
    const warn = t.prw;
    c.fillStyle = warn ? '#a0583a' : '#8a6438';
    c.fillRect(X + s * 0.4, Y + s * 0.15, s * 0.2, s * 0.7); // the post
    c.fillRect(X + s * 0.15, Y + s * 0.12, s * 0.7, s * 0.14); // the head-tree under the roof
    c.strokeStyle = warn ? '#ff8060' : '#3e2a18';
    c.lineWidth = Math.max(1, s * 0.04);
    c.strokeRect(X + s * 0.4, Y + s * 0.15, s * 0.2, s * 0.7);
    c.strokeRect(X + s * 0.15, Y + s * 0.12, s * 0.7, s * 0.14);
  }
  // the painted sprites (js/mine_art.js), if they're switched on and loaded; what it has no picture for (or
  // everything, without it) is drawn here
  const Art = () => (window.MineArt && MineArt.on() ? MineArt : null);
  const artEnv = {
    isFloor: (x, y) => M.inB(x, y) && (S.tiles[M.idx(x, y)].k === 'f' || S.tiles[M.idx(x, y)].p),
    z: 0
  };
  // One tile's ground, walls, marks and furniture (everything that only changes when the tile does)
  function drawTile(c, x, y, s, gate) {
    const t = S.tiles[M.idx(x, y)],
      A = Art(),
      X = x * s,
      Y = y * s;
    if (!t.s) {
      c.fillStyle = '#0d0c10';
      c.fillRect(X, Y, s + 0.5, s + 0.5);
      // stone-sense: a faint shimmer of ore one tile into the dark
      if (t.dm && nearSeen(x, y)) {
        c.fillStyle = 'rgba(110,170,255,.22)';
        c.beginPath();
        c.arc(X + s * 0.35, Y + s * 0.6, s * 0.12, 0, 7);
        c.arc(X + s * 0.65, Y + s * 0.4, s * 0.1, 0, 7);
        c.fill();
      }
      if (t.pk && (nearSeen(x, y) || pocketNear(t))) drawPocket(c, t, X, Y, s, x, y);
      if (t.o && t.o !== 'soil' && nearSeen(x, y)) {
        c.fillStyle = M.ORES[t.o].col;
        c.globalAlpha = 0.18;
        c.beginPath();
        c.arc(X + s / 2, Y + s / 2, s * 0.18, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
      if (t.d || t.p || t.m) drawMarks(c, t, X, Y, s);
      return;
    }
    if ((t.k === 'f' || t.p) && !(A && A.floor(c, t, X, Y, s, x, y, artEnv))) {
      // floor (pillars stand on it)
      c.fillStyle = t.o === 'soil' ? '#6b4e30' : gate.has(t.r ? -1 : M.idx(x, y)) ? '#94886c' : '#8a7d6e';
      c.fillRect(X, Y, s + 0.5, s + 0.5);
      c.strokeStyle = 'rgba(0,0,0,.12)';
      c.lineWidth = 1;
      c.strokeRect(X + 0.5, Y + 0.5, s - 1, s - 1);
      if (t.o === 'soil') {
        c.fillStyle = '#4c3520';
        for (let k = 0; k < 4; k++)
          c.fillRect(X + hash(x, y, k) * s * 0.85, Y + hash(x, y, k + 9) * s * 0.85, s * 0.08, s * 0.08);
      }
    }
    if (t.k === 'r' && !t.p && !(A && A.rock(c, t, X, Y, s, x, y, artEnv))) {
      c.fillStyle = (t.w ? ROCK_W : ROCK)[t.h];
      c.fillRect(X, Y, s + 0.5, s + 0.5);
      if (t.o === 'soil') {
        c.fillStyle = '#5a4028';
        c.fillRect(X, Y, s + 0.5, s + 0.5);
      }
      if (t.rb) {
        // cave-in rubble: a heap of broken stone
        c.fillStyle = '#3a3430';
        c.fillRect(X, Y, s + 0.5, s + 0.5);
        for (let k = 0; k < 6; k++) {
          c.fillStyle = k % 2 ? ROCK[1] : ROCK[2];
          const rx = X + (0.1 + hash(x, y, k) * 0.7) * s,
            ry = Y + (0.1 + hash(x, y, k + 7) * 0.7) * s,
            rs = s * (0.18 + hash(y, x, k) * 0.14);
          c.beginPath();
          c.moveTo(rx, ry + rs * 0.5);
          c.lineTo(rx + rs * 0.4, ry);
          c.lineTo(rx + rs, ry + rs * 0.3);
          c.lineTo(rx + rs * 0.8, ry + rs);
          c.lineTo(rx + rs * 0.1, ry + rs);
          c.closePath();
          c.fill();
        }
      } else if (t.en) {
        // an engraved wall: a carved Arcana glyph in a gold-lit relief
        c.fillStyle = '#8a7c68';
        c.fillRect(X, Y, s + 0.5, s + 0.5);
        c.strokeStyle = 'rgba(30,24,18,.5)';
        c.lineWidth = Math.max(1, s * 0.04);
        c.strokeRect(X + s * 0.1, Y + s * 0.1, s * 0.8, s * 0.8);
        c.fillStyle = 'rgba(240,210,140,.8)';
        c.font = `${Math.max(8, s * 0.5)}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(
          ENGRAVE_GLYPHS[Math.floor(hash(x, y, 3) * ENGRAVE_GLYPHS.length)],
          X + s / 2,
          Y + s * 0.55
        );
      } else if (!t.w)
        for (let k = 0; k < 3; k++) {
          c.fillStyle = 'rgba(0,0,0,.18)';
          c.fillRect(X + hash(x, y, k) * s * 0.85, Y + hash(x, y, k + 5) * s * 0.85, s * 0.1, s * 0.1);
        }
      else if (t.bt) {
        // a built wall: dressed blocks in courses, so it reads as masonry, not smoothed rock
        c.fillStyle = '#8a7f74';
        c.fillRect(X, Y, s + 0.5, s + 0.5);
        c.strokeStyle = 'rgba(40,34,30,.55)';
        c.lineWidth = Math.max(1, s * 0.04);
        c.beginPath();
        for (let r = 1; r < 3; r++) {
          c.moveTo(X, Y + (s * r) / 3);
          c.lineTo(X + s, Y + (s * r) / 3);
        }
        for (let r = 0; r < 3; r++) {
          const off = r % 2 ? s / 2 : 0;
          for (let k = off; k < s; k += s / 2) {
            if (k === 0) continue;
            c.moveTo(X + k, Y + (s * r) / 3);
            c.lineTo(X + k, Y + (s * (r + 1)) / 3);
          }
        }
        c.stroke();
      } else {
        c.strokeStyle = 'rgba(255,240,210,.28)';
        c.lineWidth = Math.max(1, s * 0.05);
        c.strokeRect(X + s * 0.12, Y + s * 0.12, s * 0.76, s * 0.76);
      }
      if (t.o && t.o !== 'soil') {
        c.fillStyle = M.ORES[t.o].col;
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.arc(X + (0.2 + hash(x, y, k) * 0.6) * s, Y + (0.2 + hash(x, y, k + 3) * 0.6) * s, s * 0.09, 0, 7);
          c.fill();
        }
        if (t.o === 'c') {
          c.strokeStyle = 'rgba(255,255,255,.15)';
          c.lineWidth = 1;
          c.strokeRect(X + 1, Y + 1, s - 2, s - 2);
        }
      }
      // a dug edge casts a shadow onto the floor beside it
    }
    if (t.p && !(A && A.pillar(c, X, Y, s))) {
      // a pillar
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.ellipse(X + s * 0.55, Y + s * 0.6, s * 0.38, s * 0.3, 0, 0, 7);
      c.fill();
      const g = c.createRadialGradient(X + s * 0.4, Y + s * 0.38, s * 0.05, X + s / 2, Y + s / 2, s * 0.42);
      g.addColorStop(0, t.w ? '#d8ccb8' : '#a2968a');
      g.addColorStop(1, t.w ? '#857a6c' : ROCK[t.h]);
      c.fillStyle = g;
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.38, 0, 7);
      c.fill();
      if (t.w) {
        c.strokeStyle = '#e8d49a';
        c.lineWidth = Math.max(1, s * 0.05);
        c.beginPath();
        c.arc(X + s / 2, Y + s / 2, s * 0.3, 0, 7);
        c.stroke();
      }
    }
    if (t.sr && t.k === 'f' && !(A && artStair(A, c, t, X, Y, s, x, y))) drawStair(c, t, X, Y, s, x, y);
    if (t.cr && t.k === 'f') drawCrack(c, t, X, Y, s, x, y);
    const dr = A && dressing.get(x + ',' + y);
    if (dr) A.dress(c, dr, X, Y, s, x, y);
    drawMarks(c, t, X, Y, s);
    if (t.fu && !(A && A.furn(c, t, X, Y, s))) drawFurn(c, t, X, Y, s);
    if (t.dm && !t.wl) drawDamp(c, t, X, Y, s, x, y);
    if (t.wl && !(A && A.well(c, X, Y, s))) drawWell(c, X, Y, s);
    if (t.dr) drawDoor(c, X, Y, s, x, y, 1, t.wd);
    if (t.g && !(A && A.crop(c, t, X, Y, s, x, y))) drawCrop(c, t, X, Y, s, x, y);
    if (t.k === 'r' && t.pk && !t.p) drawPocket(c, t, X, Y, s, x, y);
    if (t.k === 'f') {
      if (t.dn && !(A && A.drain(c, X, Y, s))) drawDrain(c, X, Y, s);
      if (t.wa >= 0.05 && !(A && A.water(c, t, X, Y, s, x, y))) drawWater(c, t, X, Y, s, x, y);
      if (t.lv && !(A && A.magma(c, X, Y, s, x, y))) drawLava(c, t, X, Y, s, x, y);
      if (t.pr > S.t && !(A && A.prop(c, t, X, Y, s))) drawProp(c, t, X, Y, s);
    }
  }

  // ── the terrain cache ──
  // The layer's tiles are drawn once into an off-screen canvas and stamped each frame with one drawImage.
  // A tile is repainted only when its key (what its drawing depends on) changes; its eight neighbours are
  // repainted with it, since doors, stone-sense and edge overlaps read them. Tiles that animate (a lit
  // hearth, the memorial's candle, a well's ripple) are drawn live on top every frame. Zoomed in past
  // TILE_CAP device pixels a tile, few tiles are on screen, so those alone are drawn straight to the map.
  // The cache is drawn at the screen's own tile size and only its visible part is copied, 1:1, unsmoothed.
  const TILE_CAP = 48,
    ART_CAP = 84; // painted tiles cost more to draw, so they're cached further in
  const tc = { cv: null, g: null, gkey: '', keys: [], live: [], glow: [], full: 0, painted: 0, direct: 0 };
  // the craft rooms' props on the layer in view ('x,y' → what, MineArt.dressRoom), worked out afresh a few
  // times a second: a tile's share of it is part of its key, so a change repaints it
  let dressing = new Map(),
    dressedAt = null;
  function dressLayer(A, y0) {
    const now = performance.now(),
      was = dressedAt;
    if (was && was.S === S && was.y0 === y0 && was.A === A && now - was.t < 300) return;
    dressedAt = { S, y0, A, t: now };
    dressing = new Map();
    if (!A) return;
    const craft = new Map();
    for (const r of S.rooms) if (A.dresses(r.type)) craft.set(r.id, { r, tiles: [] });
    if (!craft.size) return;
    for (let y = y0; y < y0 + LH; y++)
      for (let x = 0; x < W; x++) {
        const q = craft.get(S.tiles[M.idx(x, y)].r);
        if (q) q.tiles.push([x, y]);
      }
    const at = (x, y) => (x < 0 || x >= W || y < y0 || y >= y0 + LH ? null : S.tiles[M.idx(x, y)]);
    for (const { r, tiles } of craft.values())
      if (tiles.length) A.dressRoom(r.type, r.id, tiles, at, dressing);
  }
  function tileKey(t) {
    return (
      t.k +
      t.h +
      t.o +
      +t.s +
      +t.d +
      +t.p +
      +t.m +
      +t.w +
      +!!t.r +
      t.fu +
      +t.fb +
      t.g +
      +!!t.cl +
      '|' +
      (t.b || '') +
      +!!t.bt +
      (t.cr ? Math.min(8, Math.round((t.cr / M.CAVE.grace) * 8)) + 1 : 0) +
      (t.crop || '') +
      +!!t.dm +
      +!!t.dr +
      +!!t.rb +
      (t.sr || '') +
      +!!t.wl +
      +!!t.en +
      '|' +
      +!!t.wd +
      +!!t.fw +
      +!!t.dn +
      (t.pr > S.t ? (t.prw ? 2 : 1) : 0) +
      (t.wa >= 0.05 ? Math.min(6, Math.round(t.wa * 5)) : 0) +
      (t.lv ? 'L' : '') +
      (t.pk ? (pocketNear(t) ? 'P' : 'p') : '')
    );
  }
  const isLive = t => t.lv || (!Art() && (t.wl || (t.fb && (t.fu === 'hearth' || t.fu === 'plaque'))));
  // the stair's picture covers its whole well, so a tile draws its share: which is the middle?
  function artStair(A, c, t, X, Y, s, x, y) {
    const up = t.sr === 'up';
    for (const q of S.stairs) {
      const m = q.c + (up ? M.STRIDE * W : 0),
        a = m % W,
        b = (m / W) | 0;
      if (Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1)
        return A.stair(c, t.sr, X, Y, s, (a + 0.5) * s, (b + 0.5) * s);
    }
    return false;
  }
  // repaint one tile: clip to it and draw it with its neighbours in drawing order
  function paintTile(c, x, y, s, y0, gate) {
    c.save();
    c.beginPath();
    c.rect(x * s, y * s, s, s);
    c.clip();
    c.fillStyle = '#08070a';
    c.fillRect(x * s, y * s, s, s);
    for (let b = y - 1; b <= y + 1; b++)
      for (let a = x - 1; a <= x + 1; a++)
        if (a >= 0 && a < W && b >= y0 && b < y0 + LH) drawTile(c, a, b, s, gate);
    c.restore();
  }
  function drawTerrain(c, s, y0, gate) {
    dressLayer(Art(), y0);
    const cs = Math.round(s * dpr);
    if (cs > (Art() ? ART_CAP : TILE_CAP)) {
      // zoomed right in: draw only what's on screen
      const xa = Math.max(0, Math.floor(-view.ox / s) - 1),
        xb = Math.min(W - 1, Math.ceil((cw - view.ox) / s) + 1),
        ya = Math.max(y0, y0 + Math.floor(-view.oy / s) - 1),
        yb = Math.min(y0 + LH - 1, y0 + Math.ceil((ch - view.oy) / s) + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) drawTile(c, x, y, s, gate);
      tc.glow = [];
      if (Art())
        for (let y = ya; y <= yb; y++)
          for (let x = xa; x <= xb; x++) if (Art().glows(S.tiles[M.idx(x, y)])) tc.glow.push([x, y]);
      tc.direct++;
      return;
    }
    const sc = s,
      gkey = [!!Art(), ui.lz, s.toFixed(3), dpr, S.stairs.length, S.dead.length, S.gate.join()].join('/');
    let full = false;
    if (!tc.cv) {
      tc.cv = document.createElement('canvas');
      tc.g = tc.cv.getContext('2d');
    }
    if (tc.gkey !== gkey || tc.S !== S) {
      tc.gkey = gkey;
      tc.S = S;
      tc.cv.width = Math.ceil(W * s * dpr);
      tc.cv.height = Math.ceil(LH * s * dpr);
      tc.keys = [];
      full = true;
    }
    const g = tc.g;
    g.setTransform(dpr, 0, 0, dpr, 0, -y0 * s * dpr);
    const dirty = new Set();
    tc.live = [];
    tc.glow = [];
    const A = Art();
    for (let y = y0; y < y0 + LH; y++)
      for (let x = 0; x < W; x++) {
        const t = S.tiles[M.idx(x, y)],
          j = (y - y0) * W + x,
          k = tileKey(t) + (dressing.get(x + ',' + y) || '');
        if (isLive(t)) tc.live.push([x, y]);
        if (A && t.s && A.glows(t)) tc.glow.push([x, y]);
        if (tc.keys[j] === k) continue;
        tc.keys[j] = k;
        if (full) continue;
        for (let b = y - 1; b <= y + 1; b++)
          for (let a = x - 1; a <= x + 1; a++)
            if (a >= 0 && a < W && b >= y0 && b < y0 + LH) dirty.add(b * W + a);
      }
    if (full) tc.full++;
    else tc.painted += dirty.size;
    if (full) {
      g.fillStyle = '#08070a';
      g.fillRect(0, y0 * sc, W * sc, LH * sc);
      for (let y = y0; y < y0 + LH; y++) for (let x = 0; x < W; x++) drawTile(g, x, y, sc, gate);
    } else for (const i of dirty) paintTile(g, i % W, (i / W) | 0, sc, y0, gate);
    const vx0 = Math.max(0, -view.ox),
      vy0 = Math.max(0, -view.oy),
      vw = Math.min(W * s, cw - view.ox) - vx0,
      vh = Math.min(LH * s, ch - view.oy) - vy0;
    if (vw > 0 && vh > 0) {
      c.imageSmoothingEnabled = false;
      c.drawImage(tc.cv, vx0 * dpr, vy0 * dpr, vw * dpr, vh * dpr, vx0, y0 * s + vy0, vw, vh);
      c.imageSmoothingEnabled = true;
    }
    for (const [x, y] of tc.live) paintTile(c, x, y, s, y0, gate);
  }

  function draw() {
    const c = cx,
      s = ts();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#08070a';
    c.fillRect(0, 0, cw, ch);
    c.save();
    const y0 = Y0();
    c.translate(view.ox, view.oy - y0 * s);
    [ROCK, ROCK_W] = ROCKS[ui.lz] || ROCKS[0];
    const gate = new Set(S.gate);
    const A = Art();
    artEnv.z = ui.lz;
    drawTerrain(c, s, y0, gate);
    if (A) for (const [x, y] of tc.glow) A.glow(c, S.tiles[M.idx(x, y)], x * s, y * s, s);
    // the ring round the Mountain's Heart, once Durin has found it
    const HS = ui.lz === M.LAYERS.length - 1 && !S.ending && M.heartState(S);
    if (HS && HS.found)
      for (const i of M.heartRing(S)) drawRingMark(c, S.tiles[i], (i % W) * s, ((i / W) | 0) * s, s);
    // Durin's advice for a flood or a breach: where the drain and the doors would go, glowing
    const alert = S.alert;
    if (alert && !alert.asked && alert.z === ui.lz) {
      const pulse = 0.75 + 0.25 * Math.sin(performance.now() / 250);
      c.save();
      c.strokeStyle = `rgba(255,215,90,${pulse})`;
      c.lineWidth = Math.max(2, s * 0.1);
      for (const i of (alert.walls || []).concat(alert.drain >= 0 ? [alert.drain] : []))
        c.strokeRect((i % W) * s + s * 0.08, ((i / W) | 0) * s + s * 0.08, s * 0.84, s * 0.84);
      c.restore();
    }
    // daylight at the gate
    if (ui.lz === 0) {
      const gy = Math.floor(LH / 2);
      const dl = c.createLinearGradient(0, 0, s * 3, 0);
      dl.addColorStop(0, 'rgba(255,240,190,.35)');
      dl.addColorStop(1, 'rgba(255,240,190,0)');
      c.fillStyle = dl;
      c.fillRect(0, (gy - 1) * s, s * 3, s * 2);
    }
    // the deep spot, once found and until the stair is marked there
    if (ui.lz < M.LAYERS.length - 1 && M.deepKnown(S, ui.lz) && !M.stairOf(S, ui.lz)) {
      const c0 = S.deep[ui.lz],
        X = ((c0 % W) - 1) * s,
        Y = (((c0 / W) | 0) - 1) * s,
        pulse = 0.55 + 0.35 * Math.sin(performance.now() / 400);
      c.save();
      c.setLineDash([s * 0.25, s * 0.15]);
      c.strokeStyle = `rgba(255,220,120,${pulse})`;
      c.lineWidth = Math.max(1.5, s * 0.08);
      c.strokeRect(X + 2, Y + 2, s * 3 - 4, s * 3 - 4);
      c.setLineDash([]);
      c.fillStyle = `rgba(255,220,120,${pulse})`;
      c.beginPath();
      c.moveTo(X + s * 1.5, Y + s * 2.05);
      c.lineTo(X + s * 1.15, Y + s * 1.55);
      c.lineTo(X + s * 1.85, Y + s * 1.55);
      c.closePath();
      c.fill();
      if (s >= 14) {
        c.font = `bold ${Math.max(9, Math.floor(s * 0.36))}px Georgia,serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('deep spot', X + s * 1.5, Y + s * 0.9);
      }
      c.restore();
    }
    // rooms: a tint and a border, the name on top
    for (const r of S.rooms) {
      if (M.layerOf(r.y0) !== ui.lz) continue;
      const R = M.ROOMS[r.type],
        X = r.x0 * s,
        Y = r.y0 * s,
        w = (r.x1 - r.x0 + 1) * s,
        h = (r.y1 - r.y0 + 1) * s;
      c.fillStyle = R.col;
      c.globalAlpha = 0.13;
      c.fillRect(X, Y, w, h);
      c.globalAlpha = 0.85;
      c.strokeStyle = R.col;
      c.lineWidth = Math.max(1, s * 0.07);
      c.strokeRect(X + 1, Y + 1, w - 2, h - 2);
      c.globalAlpha = 1;
      if (s >= 9) {
        // icon, name and stars where they fit; else icon and stars; else the icon alone.
        // Written on the wall just above the room, so it never covers the furniture in its top corner
        // (inside the room only when it's against the top of the map).
        const fh = Math.min(20, Math.max(9, Math.floor(s * 0.42))),
          ip = Math.round(fh * 1.15);
        c.font = `bold ${fh}px Georgia,serif`;
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        const st = '★'.repeat(M.roomStars(S, r)),
          room = w - 6 - ip - 3;
        // a bedroom goes by its dwarf's name
        const who = r.type === 'bedroom' && sleepersOf(r)[0];
        // the longest that fits: the name and stars, a sleeper's name alone, the stars alone
        const name = who ? shortName(who) : R.name,
          fits = l => c.measureText(l).width <= room;
        const lab = (s >= 14 ? [name + ' ' + st, who ? name : st, st] : [st]).find(fits) || '';
        if (ip <= w - 4) {
          const ly = r.y0 > 0 ? Y - fh * 0.62 : Y + fh * 0.7,
            lw = ip + (lab ? 3 + c.measureText(lab).width : 0);
          c.fillStyle = 'rgba(12,10,14,.62)';
          c.fillRect(X + 1, ly - fh * 0.62, lw + 6, fh * 1.24);
          c.drawImage(roomIcon(R.icon, ip), X + 4, ly - ip / 2, ip, ip);
          if (lab) {
            c.fillStyle = '#ffe9b0';
            c.fillText(lab, X + 4 + ip + 3, ly);
          }
        }
      }
      if (ui.sel && ui.sel.kind === 'room' && ui.sel.id === r.id) {
        c.strokeStyle = '#fff3b0';
        c.lineWidth = 2;
        c.strokeRect(X - 1, Y - 1, w + 2, h + 2);
        // the ways in that still want a door
        c.save();
        c.setLineDash([s * 0.15, s * 0.1]);
        c.strokeStyle = '#ff6050';
        c.fillStyle = 'rgba(255,80,60,.18)';
        for (const i of M.roomOpenings(S, r)) {
          const ox = (i % W) * s,
            oy = ((i / W) | 0) * s;
          c.fillRect(ox + 2, oy + 2, s - 4, s - 4);
          c.strokeRect(ox + 2, oy + 2, s - 4, s - 4);
        }
        c.restore();
      }
    }
    // items lying about
    for (const it of S.items) {
      const x = it.i % W,
        y = (it.i / W) | 0;
      if (!onView(y)) continue;
      drawItem(
        c,
        it.kind,
        x * s + s * 0.5 + (hash(x, y, it.id) - 0.5) * s * 0.4,
        y * s + s * 0.5 + (hash(y, x, it.id) - 0.5) * s * 0.4,
        s * 0.16
      );
    }
    // the Mason's Eye overlay
    if (ui.overlay && eye) {
      for (const i of eye.marks.blob) {
        c.fillStyle = 'rgba(220,60,40,.28)';
        c.fillRect((i % W) * s, ((i / W) | 0) * s, s, s);
      }
      for (const i of eye.marks.jag) {
        c.strokeStyle = 'rgba(255,150,40,.9)';
        c.lineWidth = 2;
        c.strokeRect((i % W) * s + 3, ((i / W) | 0) * s + 3, s - 6, s - 6);
      }
      for (const i of eye.marks.dead) {
        const X = (i % W) * s,
          Y = ((i / W) | 0) * s;
        c.strokeStyle = '#ff5040';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(X + s * 0.25, Y + s * 0.25);
        c.lineTo(X + s * 0.75, Y + s * 0.75);
        c.moveTo(X + s * 0.75, Y + s * 0.25);
        c.lineTo(X + s * 0.25, Y + s * 0.75);
        c.stroke();
      }
    }
    // the crew and Durin
    const crew = S.dwarves.filter(d => onView(d.y));
    if (A) crew.sort((a, b) => a.y - b.y); // nearer ones stand in front
    for (const d of crew) drawDwarf(c, d, s);
    for (const f of S.foes)
      if (
        f.hp > 0 &&
        onView(f.y) &&
        (f.state !== 'sleep' || S.tiles[M.idx(Math.round(f.x), Math.round(f.y))].s)
      )
        drawFoe(c, f, s);
    for (const m of S.tremors) if (onView(m.y)) drawTremor(c, m, s);
    // guard posts: a flag each
    for (const i of new Set(S.dwarves.filter(M.posted).map(d => d.post))) {
      const y = (i / W) | 0,
        px = Math.round(Math.max(12, s * 0.6));
      if (onView(y)) c.drawImage(roomIcon('🚩', px), (i % W) * s + s * 0.45, y * s - px * 0.35, px, px);
    }
    if (onView(S.durin.y)) drawDurin(c, s);
    // the rectangle being dragged
    const g = ui.drag;
    if (g && g.mark) {
      const x0 = Math.min(g.x0, g.x1),
        x1 = Math.max(g.x0, g.x1),
        y0 = Math.min(g.y0, g.y1),
        y1 = Math.max(g.y0, g.y1);
      const col =
        ui.tool === 'dig'
          ? '#f0c850'
          : isBuild(ui.tool)
            ? '#e8d096'
            : ui.tool === 'smooth'
              ? '#8cc8ff'
              : ui.tool === 'cancel'
                ? '#ff7060'
                : (M.ROOMS[ui.tool.slice(5)] || {}).col || '#fff';
      c.fillStyle = col;
      c.globalAlpha = 0.18;
      c.fillRect(x0 * s, y0 * s, (x1 - x0 + 1) * s, (y1 - y0 + 1) * s);
      c.globalAlpha = 1;
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.strokeRect(x0 * s, y0 * s, (x1 - x0 + 1) * s, (y1 - y0 + 1) * s);
      c.font = 'bold 13px sans-serif';
      c.fillStyle = '#fff';
      c.textAlign = 'left';
      c.textBaseline = 'bottom';
      c.fillText(x1 - x0 + 1 + ' × ' + (y1 - y0 + 1), x0 * s + 2, y0 * s - 2);
    }
    c.restore();
  }
  // digging (gold hatching), smoothing (blue dashes) and pillars kept in the dark (a dashed ring)
  // a stair: steps cut down (or up) through the stone, an arrow in the middle one
  function drawStair(c, t, X, Y, s, x, y) {
    c.fillStyle = t.sr === 'down' ? '#5a5048' : '#9a8c7a';
    c.fillRect(X, Y, s + 0.5, s + 0.5);
    c.strokeStyle = 'rgba(20,16,12,.55)';
    c.lineWidth = Math.max(1, s * 0.05);
    c.beginPath();
    for (let k = 1; k < 4; k++) {
      c.moveTo(X, Y + (s * k) / 4);
      c.lineTo(X + s, Y + (s * k) / 4);
    }
    c.stroke();
    const st = S.stairs.find(q => {
      const lo = q.c + (t.sr === 'up' ? M.STRIDE * W : 0);
      return M.idx(x, y) === lo;
    });
    if (!st) return;
    c.fillStyle = '#ffe9b0';
    c.beginPath();
    if (t.sr === 'down') {
      c.moveTo(X + s * 0.5, Y + s * 0.85);
      c.lineTo(X + s * 0.2, Y + s * 0.35);
      c.lineTo(X + s * 0.8, Y + s * 0.35);
    } else {
      c.moveTo(X + s * 0.5, Y + s * 0.15);
      c.lineTo(X + s * 0.2, Y + s * 0.65);
      c.lineTo(X + s * 0.8, Y + s * 0.65);
    }
    c.closePath();
    c.fill();
  }
  // an unsound roof: hairline cracks on the floor, darker and redder the longer it's been unsound
  function drawCrack(c, t, X, Y, s, x, y) {
    const k = Math.min(1, t.cr / M.CAVE.grace);
    c.save();
    c.strokeStyle = `rgba(${120 + 110 * k},${60 - 30 * k},40,${0.35 + 0.5 * k})`;
    c.lineWidth = Math.max(1, s * (0.03 + 0.04 * k));
    c.beginPath();
    let px = X + hash(x, y, 1) * s,
      py = Y;
    c.moveTo(px, py);
    for (let j = 1; j <= 4; j++) {
      px = X + (0.15 + hash(x, y, j + 2) * 0.7) * s;
      py = Y + (s * j) / 4;
      c.lineTo(px, py);
    }
    if (k > 0.5) {
      c.moveTo(X + s * 0.2, Y + s * 0.5);
      c.lineTo(X + s * 0.8, Y + s * (0.3 + hash(y, x, 3) * 0.4));
    }
    c.stroke();
    c.restore();
  }
  // damp stone: blue flecks and a sheen of wet, on rock and on dug floor alike
  function drawDamp(c, t, X, Y, s, x, y) {
    c.fillStyle = t.k === 'f' ? 'rgba(70,120,190,.18)' : 'rgba(80,140,220,.14)';
    c.fillRect(X, Y, s + 0.5, s + 0.5);
    c.fillStyle = 'rgba(150,200,255,.7)';
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.arc(
        X + (0.2 + hash(x, y, k + 20) * 0.6) * s,
        Y + (0.2 + hash(x, y, k + 30) * 0.6) * s,
        s * 0.05,
        0,
        7
      );
      c.fill();
    }
  }
  // a well: a ring of dressed stone round dark water, a little winch over it
  function drawWell(c, X, Y, s) {
    const cx = X + s / 2,
      cy = Y + s / 2;
    c.fillStyle = '#8a7f74';
    c.beginPath();
    c.arc(cx, cy, s * 0.42, 0, 7);
    c.fill();
    c.strokeStyle = '#d8ccb6';
    c.lineWidth = Math.max(1, s * 0.05);
    c.stroke();
    const g = c.createRadialGradient(cx, cy, s * 0.02, cx, cy, s * 0.28);
    g.addColorStop(0, '#3a6aa8');
    g.addColorStop(1, '#14243a');
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, s * 0.28, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(190,220,255,.6)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(cx, cy, s * (0.1 + 0.08 * ((performance.now() / 900) % 1)), 0, 7);
    c.stroke();
    c.strokeStyle = '#6a4a2c';
    c.lineWidth = Math.max(1.5, s * 0.06);
    c.beginPath();
    c.moveTo(X + s * 0.12, cy);
    c.lineTo(X + s * 0.88, cy);
    c.stroke();
  }
  // a door: planks in a stone frame, turned to run across the passage it stands in
  function drawDoor(c, X, Y, s, x, y, alpha, wood) {
    const across = M.isFloor(S, x - 1, y) || M.isFloor(S, x + 1, y); // the passage runs east–west, so the door runs north–south
    const A = Art();
    if (A && A.door(c, X, Y, s, across, alpha, wood)) return;
    c.save();
    c.globalAlpha = alpha;
    c.translate(X + s / 2, Y + s / 2);
    if (across) c.rotate(Math.PI / 2);
    c.fillStyle = '#5a5058';
    c.fillRect(-s * 0.5, -s * 0.16, s * 0.12, s * 0.32);
    c.fillRect(s * 0.38, -s * 0.16, s * 0.12, s * 0.32);
    c.fillStyle = wood ? '#9a6a3a' : '#8e8478'; // planks, or a dressed stone slab
    c.fillRect(-s * 0.38, -s * 0.12, s * 0.76, s * 0.24);
    c.strokeStyle = wood ? '#3e2a18' : '#4a4440';
    c.lineWidth = Math.max(1, s * 0.03);
    for (let k = -1; k <= 1; k++) {
      c.beginPath();
      c.moveTo(k * s * 0.19, -s * 0.12);
      c.lineTo(k * s * 0.19, s * 0.12);
      c.stroke();
    }
    c.fillStyle = '#d8b070';
    c.beginPath();
    c.arc(s * 0.26, 0, s * 0.035, 0, 7);
    c.fill();
    c.restore();
  }
  // what the mason has been asked to build here: a dashed ghost of it
  function drawBuildMark(c, t, X, Y, s) {
    const x = Math.round(X / s),
      y = Math.round(Y / s);
    c.save();
    c.setLineDash([s * 0.12, s * 0.1]);
    c.strokeStyle = 'rgba(232,208,150,.9)';
    c.lineWidth = Math.max(1, s * 0.06);
    if (t.b === 'wall') {
      c.fillStyle = 'rgba(120,112,120,.45)';
      c.fillRect(X + s * 0.08, Y + s * 0.08, s * 0.84, s * 0.84);
      c.strokeRect(X + s * 0.08, Y + s * 0.08, s * 0.84, s * 0.84);
    } else if (t.b === 'pillar') {
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.36, 0, 7);
      c.stroke();
    } else if (t.b === 'well') {
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.4, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.26, 0, 7);
      c.stroke();
    } else if (t.b === 'door' || t.b === 'wooddoor') {
      c.restore();
      drawDoor(c, X, Y, s, x, y, 0.45, t.b === 'wooddoor');
      return;
    } else if (t.b === 'prop') {
      c.globalAlpha = 0.5;
      c.restore();
      c.save();
      c.globalAlpha = 0.5;
      drawProp(c, t, X, Y, s);
      c.restore();
      return;
    } else if (t.b === 'drain') {
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.34, 0, 7);
      c.stroke();
    }
    c.restore();
  }
  function drawMarks(c, t, X, Y, s) {
    if (t.b) drawBuildMark(c, t, X, Y, s);
    if (t.d) {
      c.save();
      c.beginPath();
      c.rect(X, Y, s, s);
      c.clip();
      c.strokeStyle = 'rgba(240,200,80,.75)';
      c.lineWidth = Math.max(1, s * 0.07);
      c.beginPath();
      for (let k = -1; k <= 1; k += 0.5) {
        c.moveTo(X + s * k, Y + s);
        c.lineTo(X + s * (k + 1), Y);
      }
      c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(240,200,80,.55)';
      c.lineWidth = 1;
      c.strokeRect(X + 1, Y + 1, s - 2, s - 2);
      if (t.cl) {
        c.fillStyle = '#ffe08a';
        c.font = `${Math.floor(s * 0.55)}px sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('⛏', X + s / 2, Y + s / 2);
      }
    }
    if (t.m && !t.w) {
      c.setLineDash([s * 0.15, s * 0.12]);
      c.strokeStyle = 'rgba(140,200,255,.85)';
      c.lineWidth = Math.max(1, s * 0.06);
      c.strokeRect(X + s * 0.15, Y + s * 0.15, s * 0.7, s * 0.7);
      c.setLineDash([]);
    }
    if (t.p && !t.s) {
      c.setLineDash([3, 3]);
      c.strokeStyle = 'rgba(230,230,230,.7)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.36, 0, 7);
      c.stroke();
      c.setLineDash([]);
    }
  }
  function nearSeen(x, y) {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      const a = x + dx,
        b = y + dy;
      if (M.inB(a, b) && S.tiles[M.idx(a, b)].s) return true;
    }
    return false;
  }
  function drawFurn(c, t, X, Y, s) {
    c.save();
    if (!t.fb) {
      c.globalAlpha = 0.45;
      c.setLineDash([3, 3]);
    }
    if (t.fu === 'bed') {
      c.fillStyle = t.fb ? '#5f3d24' : 'transparent';
      c.strokeStyle = '#d8c090';
      c.lineWidth = 1.5;
      c.fillRect(X + s * 0.18, Y + s * 0.1, s * 0.64, s * 0.8);
      c.strokeRect(X + s * 0.18, Y + s * 0.1, s * 0.64, s * 0.8);
      if (t.fb) {
        c.fillStyle = '#4f6fb0';
        c.fillRect(X + s * 0.22, Y + s * 0.38, s * 0.56, s * 0.48);
        c.fillStyle = '#eee2c8';
        c.fillRect(X + s * 0.26, Y + s * 0.15, s * 0.48, s * 0.18);
      }
    } else if (t.fu === 'table') {
      c.fillStyle = t.fb ? '#7a5532' : 'transparent';
      c.strokeStyle = '#d8c090';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(X + s / 2, Y + s / 2, s * 0.3, 0, 7);
      c.fill();
      c.stroke();
      if (t.fb) {
        c.fillStyle = '#5a3d22';
        for (const [a, b] of [
          [0.12, 0.5],
          [0.88, 0.5],
          [0.5, 0.12],
          [0.5, 0.88]
        ]) {
          c.beginPath();
          c.arc(X + s * a, Y + s * b, s * 0.09, 0, 7);
          c.fill();
        }
      }
    } else if (t.fu === 'bench') {
      // a mason's bench: a slab on trestles with a block on it, a mallet and chisel beside
      c.fillStyle = t.fb ? '#8a7f74' : 'transparent';
      c.strokeStyle = '#e0d4bc';
      c.lineWidth = 1.5;
      c.fillRect(X + s * 0.1, Y + s * 0.3, s * 0.8, s * 0.42);
      c.strokeRect(X + s * 0.1, Y + s * 0.3, s * 0.8, s * 0.42);
      if (t.fb) {
        c.fillStyle = '#d8ccb6';
        c.fillRect(X + s * 0.22, Y + s * 0.36, s * 0.26, s * 0.22);
        c.fillStyle = '#6a4a2c';
        c.fillRect(X + s * 0.58, Y + s * 0.4, s * 0.24, s * 0.08);
        c.fillStyle = '#9aa0a8';
        c.fillRect(X + s * 0.6, Y + s * 0.56, s * 0.2, s * 0.05);
      }
    } else if (t.fu === 'hearth') {
      // a stone hearth with a pot over the fire
      c.fillStyle = t.fb ? '#6a625a' : 'transparent';
      c.strokeStyle = '#e0d4bc';
      c.lineWidth = 1.5;
      c.fillRect(X + s * 0.12, Y + s * 0.15, s * 0.76, s * 0.7);
      c.strokeRect(X + s * 0.12, Y + s * 0.15, s * 0.76, s * 0.7);
      if (t.fb) {
        const f = 0.5 + 0.5 * Math.sin(performance.now() / 160 + X);
        c.fillStyle = `rgba(255,${140 + f * 60},40,0.95)`;
        c.beginPath();
        c.moveTo(X + s * 0.3, Y + s * 0.78);
        c.quadraticCurveTo(X + s * 0.5, Y + s * (0.42 - f * 0.06), X + s * 0.7, Y + s * 0.78);
        c.fill();
        c.fillStyle = '#2a2420';
        c.beginPath();
        c.arc(X + s * 0.5, Y + s * 0.42, s * 0.18, 0, 7);
        c.fill();
      }
    } else if (t.fu === 'runeanvil') {
      // a rune anvil: a dark anvil with a pale-blue rune glowing on its face
      c.fillStyle = t.fb ? '#2a3440' : 'transparent';
      c.strokeStyle = '#a0d0f0';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(X + s * 0.14, Y + s * 0.34);
      c.lineTo(X + s * 0.86, Y + s * 0.34);
      c.lineTo(X + s * 0.68, Y + s * 0.52);
      c.lineTo(X + s * 0.64, Y + s * 0.8);
      c.lineTo(X + s * 0.36, Y + s * 0.8);
      c.lineTo(X + s * 0.32, Y + s * 0.52);
      c.closePath();
      c.fill();
      c.stroke();
      if (t.fb) {
        c.fillStyle = 'rgba(160,224,255,' + (0.6 + 0.3 * Math.sin(performance.now() / 500)) + ')';
        c.font = `${Math.max(8, s * 0.3)}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Φ', X + s * 0.5, Y + s * 0.56);
      }
    } else if (t.fu === 'anvil') {
      // an anvil on a block, a glowing bar of bronze on it
      c.fillStyle = t.fb ? '#3a3e46' : 'transparent';
      c.strokeStyle = '#c8ccd4';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(X + s * 0.12, Y + s * 0.32);
      c.lineTo(X + s * 0.88, Y + s * 0.32);
      c.lineTo(X + s * 0.7, Y + s * 0.5);
      c.lineTo(X + s * 0.64, Y + s * 0.8);
      c.lineTo(X + s * 0.36, Y + s * 0.8);
      c.lineTo(X + s * 0.32, Y + s * 0.5);
      c.closePath();
      c.fill();
      c.stroke();
      if (t.fb) {
        c.fillStyle = '#ff9a40';
        c.fillRect(X + s * 0.38, Y + s * 0.26, s * 0.24, s * 0.06);
      }
    } else if (t.fu === 'keg') {
      // a barrel on its side
      c.fillStyle = t.fb ? '#8a5a2a' : 'transparent';
      c.strokeStyle = '#f0c890';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(X + s / 2, Y + s / 2, s * 0.36, s * 0.26, 0, 0, 7);
      c.fill();
      c.stroke();
      if (t.fb) {
        c.strokeStyle = '#3a2a1a';
        c.beginPath();
        c.moveTo(X + s * 0.32, Y + s * 0.27);
        c.lineTo(X + s * 0.32, Y + s * 0.73);
        c.moveTo(X + s * 0.68, Y + s * 0.27);
        c.lineTo(X + s * 0.68, Y + s * 0.73);
        c.stroke();
        c.fillStyle = '#d8c090';
        c.beginPath();
        c.arc(X + s * 0.86, Y + s * 0.5, s * 0.05, 0, 7);
        c.fill();
      }
    } else if (t.fu === 'cot') {
      // a narrow cot with a white sheet and a red cross
      c.fillStyle = t.fb ? '#8a7050' : 'transparent';
      c.strokeStyle = '#e8e8e8';
      c.lineWidth = 1.5;
      c.fillRect(X + s * 0.26, Y + s * 0.1, s * 0.48, s * 0.8);
      c.strokeRect(X + s * 0.26, Y + s * 0.1, s * 0.48, s * 0.8);
      if (t.fb) {
        c.fillStyle = '#eeeeea';
        c.fillRect(X + s * 0.3, Y + s * 0.34, s * 0.4, s * 0.52);
        c.fillStyle = '#d02828';
        c.fillRect(X + s * 0.46, Y + s * 0.48, s * 0.08, s * 0.24);
        c.fillRect(X + s * 0.38, Y + s * 0.56, s * 0.24, s * 0.08);
      }
    } else if (t.fu === 'rack') {
      // a weapon rack: a frame with an axe and a spear
      c.strokeStyle = '#d8c090';
      c.lineWidth = 1.5;
      c.fillStyle = t.fb ? '#5a3d24' : 'transparent';
      c.fillRect(X + s * 0.14, Y + s * 0.7, s * 0.72, s * 0.12);
      c.strokeRect(X + s * 0.14, Y + s * 0.7, s * 0.72, s * 0.12);
      if (t.fb) {
        c.strokeStyle = '#6a4a2c';
        c.lineWidth = Math.max(1.5, s * 0.05);
        c.beginPath();
        c.moveTo(X + s * 0.35, Y + s * 0.72);
        c.lineTo(X + s * 0.35, Y + s * 0.18);
        c.moveTo(X + s * 0.65, Y + s * 0.72);
        c.lineTo(X + s * 0.65, Y + s * 0.12);
        c.stroke();
        c.fillStyle = '#b8bcc4';
        c.beginPath();
        c.moveTo(X + s * 0.35, Y + s * 0.2);
        c.quadraticCurveTo(X + s * 0.14, Y + s * 0.3, X + s * 0.35, Y + s * 0.42);
        c.fill();
        c.beginPath();
        c.moveTo(X + s * 0.65, Y + s * 0.04);
        c.lineTo(X + s * 0.71, Y + s * 0.16);
        c.lineTo(X + s * 0.59, Y + s * 0.16);
        c.fill();
      }
    } else if (t.fu === 'plaque') {
      // a carved memorial stone, a candle burning before it
      c.fillStyle = t.fb ? '#7c8494' : 'transparent';
      c.strokeStyle = '#d8dce8';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(X + s * 0.2, Y + s * 0.85);
      c.lineTo(X + s * 0.2, Y + s * 0.3);
      c.quadraticCurveTo(X + s * 0.5, Y + s * 0.05, X + s * 0.8, Y + s * 0.3);
      c.lineTo(X + s * 0.8, Y + s * 0.85);
      c.closePath();
      c.fill();
      c.stroke();
      if (t.fb) {
        c.strokeStyle = 'rgba(30,30,40,.6)';
        c.lineWidth = 1;
        for (let k = 0; k < Math.min(4, S.dead.length || 1); k++) {
          c.beginPath();
          c.moveTo(X + s * 0.32, Y + s * (0.38 + k * 0.1));
          c.lineTo(X + s * 0.68, Y + s * (0.38 + k * 0.1));
          c.stroke();
        }
        c.fillStyle = `rgba(255,${190 + 40 * Math.sin(performance.now() / 200)},90,.95)`;
        c.beginPath();
        c.arc(X + s * 0.5, Y + s * 0.92, s * 0.05, 0, 7);
        c.fill();
      }
    } else if (t.fu === 'sawbench') {
      // a trestle with a plank on it and a saw
      c.fillStyle = t.fb ? '#8a6438' : 'transparent';
      c.strokeStyle = '#e0c090';
      c.lineWidth = 1.5;
      c.fillRect(X + s * 0.12, Y + s * 0.3, s * 0.76, s * 0.4);
      c.strokeRect(X + s * 0.12, Y + s * 0.3, s * 0.76, s * 0.4);
      if (t.fb) {
        c.fillStyle = '#c8a070';
        c.fillRect(X + s * 0.18, Y + s * 0.38, s * 0.64, s * 0.12);
        c.strokeStyle = '#b8c0c8';
        c.lineWidth = Math.max(1, s * 0.05);
        c.beginPath();
        c.moveTo(X + s * 0.3, Y + s * 0.62);
        c.lineTo(X + s * 0.75, Y + s * 0.55);
        c.stroke();
      }
    } else if (t.fu === 'still') {
      c.fillStyle = t.fb ? '#b8743a' : 'transparent';
      c.strokeStyle = '#f0c890';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(X + s * 0.45, Y + s * 0.55, s * 0.28, 0, 7);
      c.fill();
      c.stroke();
      if (t.fb) {
        c.strokeStyle = '#d8a060';
        c.lineWidth = Math.max(1.5, s * 0.07);
        c.beginPath();
        c.moveTo(X + s * 0.6, Y + s * 0.3);
        c.quadraticCurveTo(X + s * 0.9, Y + s * 0.15, X + s * 0.88, Y + s * 0.6);
        c.stroke();
      }
    }
    if (t.fw && t.fb) {
      // made in wood: a little grain mark in the corner
      c.globalAlpha = 1;
      c.fillStyle = '#b8864a';
      c.fillRect(X + s * 0.04, Y + s * 0.04, s * 0.2, s * 0.12);
      c.strokeStyle = '#5a3a1e';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(X + s * 0.06, Y + s * 0.1);
      c.lineTo(X + s * 0.22, Y + s * 0.1);
      c.stroke();
    }
    c.restore();
  }
  function drawCrop(c, t, X, Y, s, x, y) {
    if (t.crop === 'timber') {
      // timbercaps: woody stalks, thick and brown, with dark flat caps once ripe
      const ripe = t.g === 2;
      for (let k = 0; k < 3; k++) {
        const a = X + (0.22 + k * 0.28) * s,
          h = ripe ? 0.5 : 0.22,
          b = Y + (0.82 - h) * s;
        c.fillStyle = '#a07a4a';
        c.fillRect(a - s * 0.05, b, s * 0.1, h * s);
        if (ripe) {
          c.fillStyle = '#5a3a1e';
          c.beginPath();
          c.ellipse(a, b, s * 0.13, s * 0.06, 0, 0, 7);
          c.fill();
        }
      }
      return;
    }
    if (t.g === 1) {
      c.fillStyle = '#7cc060';
      for (let k = 0; k < 4; k++)
        c.fillRect(
          X + (0.2 + hash(x, y, k) * 0.6) * s,
          Y + (0.25 + hash(x, y, k + 2) * 0.5) * s,
          s * 0.06,
          s * 0.16
        );
      return;
    }
    if (t.crop === 'barley') {
      c.strokeStyle = '#e0c050';
      c.lineWidth = Math.max(1, s * 0.05);
      c.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = X + (0.15 + k * 0.17) * s;
        c.moveTo(a, Y + s * 0.85);
        c.lineTo(a + s * 0.04, Y + s * 0.2);
      }
      c.stroke();
      return;
    }
    for (let k = 0; k < 3; k++) {
      const a = X + (0.25 + k * 0.25) * s,
        b = Y + (0.4 + hash(x, y, k) * 0.3) * s;
      c.fillStyle = '#e8dcc0';
      c.fillRect(a - s * 0.03, b, s * 0.06, s * 0.16);
      c.fillStyle = '#c98f5a';
      c.beginPath();
      c.ellipse(a, b, s * 0.12, s * 0.07, 0, Math.PI, 0);
      c.fill();
    }
  }
  function drawItem(c, kind, x, y, r) {
    const A = Art();
    if (A && A.item(c, kind, x, y, r)) return;
    const col =
      {
        stone: '#8a8078',
        block: '#d8ccb6',
        copper: '#d0783a',
        tin: '#b8c8d8',
        coal: '#222',
        food: '#d8b890',
        ale: '#8a5a2a',
        barley: '#e0c050',
        meal: '#c87840',
        bronze: '#b07a3a',
        pick: '#9aa0a8',
        water: '#5a9ae0',
        iron: '#a0583c',
        limestone: '#e0dcc8',
        silver: '#e8eef4',
        gems: '#4ad0a0',
        galestone: '#a0e0ff',
        gold: '#f0c838',
        heartsilver: '#c8a0ff',
        capwood: '#8a6a3a',
        plank: '#c8a070',
        bucket: '#9a7a4a',
        obsidian: '#2a1838'
      }[kind] || '#fff';
    c.fillStyle = col;
    c.strokeStyle = 'rgba(0,0,0,.6)';
    c.lineWidth = 1;
    if (kind === 'ale') {
      c.beginPath();
      c.ellipse(x, y, r * 0.8, r, 0, 0, 7);
      c.fill();
      c.stroke();
    } else if (kind === 'stone') {
      // rough stone: a lumpy, uncut rock
      c.beginPath();
      c.moveTo(x - r, y + r * 0.2);
      c.lineTo(x - r * 0.5, y - r * 0.8);
      c.lineTo(x + r * 0.6, y - r * 0.6);
      c.lineTo(x + r, y + r * 0.3);
      c.lineTo(x + r * 0.2, y + r * 0.8);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (kind === 'meal') {
      // a bowl of stew
      c.fillStyle = '#6a4a2c';
      c.beginPath();
      c.arc(x, y - r * 0.1, r, 0, Math.PI);
      c.fill();
      c.stroke();
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y - r * 0.1, r, r * 0.35, 0, 0, 7);
      c.fill();
    } else if (kind === 'bronze') {
      // an ingot
      c.beginPath();
      c.moveTo(x - r, y + r * 0.5);
      c.lineTo(x - r * 0.6, y - r * 0.5);
      c.lineTo(x + r * 0.6, y - r * 0.5);
      c.lineTo(x + r, y + r * 0.5);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (kind === 'pick') {
      c.strokeStyle = '#6a4a2c';
      c.lineWidth = Math.max(1.5, r * 0.35);
      c.beginPath();
      c.moveTo(x - r * 0.7, y + r);
      c.lineTo(x + r * 0.4, y - r * 0.5);
      c.stroke();
      c.strokeStyle = col;
      c.beginPath();
      c.moveTo(x - r * 0.4, y - r * 0.9);
      c.quadraticCurveTo(x + r * 0.5, y - r * 0.8, x + r, y);
      c.stroke();
    } else if (kind === 'block') {
      // a dressed block: square-cut
      c.fillRect(x - r, y - r * 0.7, r * 2, r * 1.4);
      c.strokeRect(x - r, y - r * 0.7, r * 2, r * 1.4);
    } else {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.stroke();
    }
  }
  function drawDwarf(c, d, s) {
    const X = (d.x + 0.5) * s,
      Y = (d.y + 0.5) * s,
      r = s * 0.32,
      T = M.TRADES[d.trade],
      asleep = d.job && d.job.type === 'sleep' && !d.path.length;
    const A = Art(),
      picked = !!(ui.sel && ui.sel.kind === 'dwarf' && ui.sel.id === d.id),
      painted =
        A && A.dwarf(c, d, X, Y, s, { col: T.col, asleep, picked, working: !!d.job && !d.path.length });
    if (!painted) {
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.ellipse(X, Y + r * 0.8, r, r * 0.4, 0, 0, 7);
      c.fill();
      c.fillStyle = T.col;
      c.beginPath();
      c.arc(X, Y, r, 0, 7);
      c.fill();
      c.fillStyle = '#e6b894';
      c.beginPath();
      c.arc(X, Y - r * 0.25, r * 0.5, 0, 7);
      c.fill();
      c.fillStyle = d.sex === 'f' ? '#a0522d' : '#8a5a30';
      c.beginPath();
      c.arc(X, Y + r * 0.05, r * 0.42, 0, Math.PI);
      c.fill(); // beard (or braids)
      c.fillStyle = '#5a4030';
      c.beginPath();
      c.arc(X, Y - r * 0.45, r * 0.5, Math.PI, 0);
      c.fill(); // cap
    }
    if (d.carry) drawItem(c, d.carry.kind, X + r * 0.8, Y - r * 0.6, s * 0.12);
    if (d.hurt) {
      // a bandage: a small red cross on the shoulder
      const b = s * 0.09;
      c.fillStyle = '#fff';
      c.fillRect(X - r * 0.95 - b * 1.5, Y - b * 1.5, b * 3, b * 3);
      c.fillStyle = '#d02828';
      c.fillRect(X - r * 0.95 - b * 1.2, Y - b * 0.4, b * 2.4, b * 0.8);
      c.fillRect(X - r * 0.95 - b * 0.4, Y - b * 1.2, b * 0.8, b * 2.4);
    }
    if (d.grudges.length >= M.GRUMBLE) {
      c.fillStyle = d.grudges.length >= M.DOWN_TOOLS ? '#ff5040' : '#f0a030';
      c.font = `bold ${Math.floor(s * 0.45)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillText('!', X + r, Y - r * 0.4);
    }
    if (asleep) {
      c.fillStyle = '#cfe0ff';
      c.font = `bold ${Math.floor(s * 0.4)}px sans-serif`;
      c.textAlign = 'left';
      c.textBaseline = 'bottom';
      c.fillText('z', X + r * 0.6, Y - r * 0.6 - Math.sin(performance.now() / 400) * 2);
    }
    if (picked) {
      c.strokeStyle = '#fff3b0';
      c.lineWidth = 2;
      if (!painted) {
        c.beginPath();
        c.arc(X, Y, r + 3, 0, 7);
        c.stroke();
      }
      if (d.job && d.job.tile >= 0) {
        const i = d.job.tile;
        c.strokeStyle = 'rgba(255,243,176,.6)';
        c.setLineDash([4, 4]);
        c.strokeRect((i % W) * s + 2, ((i / W) | 0) * s + 2, s - 4, s - 4);
        c.setLineDash([]);
      }
    }
  }
  // an earth elemental: a craggy lump of the layer's stone with glowing eyes; half sunk when in the rock
  function drawFoe(c, f, s) {
    const K = M.FOES[f.kind],
      X = (f.x + 0.5) * s,
      Y = (f.y + 0.5) * s,
      inRock = S.tiles[M.idx(Math.round(f.x), Math.round(f.y))].k === 'r',
      r = s * (f.kind === 'stonewake' || f.kind === 'ember' ? 0.46 : 0.38),
      now = performance.now();
    c.save();
    if (f.state === 'sleep') c.globalAlpha = 0.55;
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(X, Y + r * 0.7, r, r * 0.35, 0, 0, 7);
    c.fill();
    const servant = f.state === 'servant',
      bindB = S.durin.bind && S.durin.bind.foe === f.id ? S.durin.bind : null;
    // a bound one glows soft gold; one being chanted over is ringed with runes
    if (servant || (bindB && bindB.ph === 'chant')) {
      const g = c.createRadialGradient(X, Y, r * 0.3, X, Y, r * 1.6);
      g.addColorStop(0, servant ? 'rgba(255,220,130,.45)' : 'rgba(255,230,150,.6)');
      g.addColorStop(1, 'rgba(255,220,130,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(X, Y, r * 1.6, 0, 7);
      c.fill();
    }
    const A = Art(),
      painted = A && A.foe(c, f, X, Y, s, inRock);
    if (!painted) {
      // the body: a ring of jagged points round the middle, gently heaving
      c.fillStyle = K.col;
      c.strokeStyle = 'rgba(20,14,10,.8)';
      c.lineWidth = Math.max(1, s * 0.05);
      c.beginPath();
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2,
          rr = r * (0.75 + (0.25 * ((k * 37 + f.id) % 5)) / 4) * (1 + 0.04 * Math.sin(now / 300 + k));
        const px = X + Math.cos(a) * rr,
          py = Y + Math.sin(a) * rr * 0.9;
        if (k) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.closePath();
      c.fill();
      c.stroke();
      // cracks of inner light
      c.strokeStyle = f.kind === 'ember' ? '#ffd080' : f.kind === 'crystal' ? '#f0e0ff' : '#c8e0ff';
      c.globalAlpha *= 0.6;
      c.beginPath();
      c.moveTo(X - r * 0.4, Y + r * 0.2);
      c.lineTo(X - r * 0.1, Y - r * 0.1);
      c.lineTo(X + r * 0.3, Y + r * 0.3);
      c.stroke();
      c.globalAlpha = f.state === 'sleep' ? 0.55 : 1;
      // eyes: shut when asleep; gold and calm once bound, red when enraged
      c.fillStyle = servant
        ? '#ffe28a'
        : f.rage > S.t
          ? '#ff4030'
          : f.kind === 'ember'
            ? '#ffcc40'
            : '#9fe8ff';
      for (const ex of [-0.28, 0.28]) {
        c.beginPath();
        if (f.state === 'sleep') c.fillRect(X + ex * r - r * 0.12, Y - r * 0.25, r * 0.24, r * 0.05);
        else c.arc(X + ex * r, Y - r * 0.22, r * 0.11, 0, 7);
        c.fill();
      }
      // half sunk in the stone: rock drawn over its lower half
      if (inRock) {
        c.fillStyle = 'rgba(40,34,30,.7)';
        c.fillRect(X - r * 1.1, Y + r * 0.1, r * 2.2, r * 1.1);
      }
    }
    // its strength, once hurt (with a notch at half, where Durin can bind it)
    if (f.hp < f.max && !servant) {
      const top = painted ? Y - s * (A.foeHeight(f.kind) - 0.35) : Y - r * 1.35;
      c.globalAlpha = 1;
      c.fillStyle = '#200';
      c.fillRect(X - r, top, r * 2, Math.max(2, s * 0.08));
      c.fillStyle = '#e05a3a';
      c.fillRect(X - r, top, r * 2 * (f.hp / f.max), Math.max(2, s * 0.08));
      c.fillStyle = '#ffe28a';
      if (f.kind !== 'goblin')
        c.fillRect(X - r + r * 2 * M.BIND.at - 0.5, top - 2, 1.5, Math.max(2, s * 0.08) + 4);
    }
    // a thief with its loot: the thing it's carrying, over its head
    if (f.loot) {
      const ic = (STOCK_ICON.find(q => q[0] === f.loot.kind) || [0, '💰'])[1],
        px = Math.round(Math.max(11, s * 0.5));
      c.drawImage(roomIcon(ic, px), X - px / 2, Y - s * 1.15, px, px);
    }
    if (ui.sel && ui.sel.kind === 'foe' && ui.sel.id === f.id) {
      c.strokeStyle = '#ff8a6a';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(X, Y, r + 4, 0, 7);
      c.stroke();
    }
    c.restore();
  }
  // a tremor: rings shaking out from where something stirs in the dark
  function drawTremor(c, m, s) {
    const age = (S.t - m.t) / M.TREMOR.show,
      X = (m.x + 0.5) * s,
      Y = (m.y + 0.5) * s,
      j = Math.sin(performance.now() / 40) * s * 0.05;
    c.save();
    c.strokeStyle = m.sleep ? 'rgba(200,180,255,' : 'rgba(255,190,120,';
    for (let k = 0; k < 3; k++) {
      const ph = (performance.now() / 900 + k / 3) % 1;
      c.strokeStyle =
        (m.sleep ? 'rgba(200,180,255,' : 'rgba(255,190,120,') + (1 - ph) * (1 - age) * 0.8 + ')';
      c.lineWidth = Math.max(1, s * 0.06);
      c.beginPath();
      c.arc(X + j, Y, s * (0.4 + ph * 1.6), 0, 7);
      c.stroke();
    }
    c.restore();
  }
  // the 16 tiles round the Heart: a gold frame, solid once engraved (or a door), dashed while still to do
  function drawRingMark(c, t, X, Y, s) {
    const done = (t.k === 'r' && t.w && t.en) || (t.k === 'f' && t.dr);
    c.save();
    c.strokeStyle = done ? 'rgba(255,226,138,.9)' : 'rgba(255,200,90,.7)';
    c.lineWidth = Math.max(1, s * 0.06);
    if (!done) c.setLineDash([s * 0.15, s * 0.1]);
    c.strokeRect(X + s * 0.08, Y + s * 0.08, s * 0.84, s * 0.84);
    c.restore();
  }
  // what an engraver carves: the Earth set and Dispel's, the Delve's own runes
  const ENGRAVE_GLYPHS = ['Δ', '∇', 'Ψ', '⊕', '∞', 'θ', 'Ω'];
  // Durin's chant: Arcana glyphs going round him, filling in as the binding takes
  const BIND_GLYPHS = ['Δ', '∇', 'Ψ', '⊕', 'θ', 'Φ', 'Ω', '∞'];
  function drawDurin(c, s) {
    const X = (S.durin.x + 0.5) * s,
      Y = (S.durin.y + 0.5) * s,
      r = s * 0.42,
      D = S.durin;
    if (D.down) return; // carried up to Stonedeep
    if (D.bind && D.bind.ph === 'chant') {
      const k = D.bind.t / D.bind.need,
        n = BIND_GLYPHS.length,
        rot = (performance.now() % 6000) / 6000;
      c.save();
      c.font = `${Math.max(9, s * 0.34)}px serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 0; i < n; i++) {
        const a = (i / n + rot) * Math.PI * 2;
        c.fillStyle = i / n < k ? '#ffe28a' : 'rgba(255,226,138,.25)';
        c.fillText(BIND_GLYPHS[i], X + Math.cos(a) * r * 1.9, Y + Math.sin(a) * r * 1.9);
      }
      c.restore();
    }
    c.fillStyle = 'rgba(0,0,0,.4)';
    c.beginPath();
    c.ellipse(X, Y + r * 0.8, r, r * 0.4, 0, 0, 7);
    c.fill();
    const A = Art();
    if (!(A && A.durin(c, D, X, Y, s, !!(ui.sel && ui.sel.kind === 'durin')))) {
      if (!durinImg) {
        durinImg = new Image();
        durinImg.src = 'portraits/small/durin.jpg';
      }
      c.save();
      c.beginPath();
      c.arc(X, Y, r, 0, 7);
      c.clip();
      if (durinImg.complete && durinImg.naturalWidth) c.drawImage(durinImg, X - r, Y - r, r * 2, r * 2);
      else {
        c.fillStyle = '#b08040';
        c.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      c.restore();
      c.strokeStyle = ui.sel && ui.sel.kind === 'durin' ? '#fff3b0' : '#e2b84c';
      c.lineWidth = ui.sel && ui.sel.kind === 'durin' ? 3 : 2;
      c.beginPath();
      c.arc(X, Y, r, 0, 7);
      c.stroke();
    }
    if (D.hp < M.DURIN.hp) {
      c.fillStyle = '#200';
      c.fillRect(X - r, Y - r * 1.4, r * 2, Math.max(2, s * 0.08));
      c.fillStyle = '#7cc060';
      c.fillRect(X - r, Y - r * 1.4, r * 2 * (D.hp / M.DURIN.hp), Math.max(2, s * 0.08));
    }
    if (S.durin.path.length) {
      c.strokeStyle = 'rgba(226,184,76,.5)';
      c.setLineDash([3, 4]);
      c.beginPath();
      c.moveTo(X, Y);
      for (const i of S.durin.path) {
        if (!onView((i / W) | 0)) break;
        c.lineTo(((i % W) + 0.5) * s, (((i / W) | 0) + 0.5) * s);
      }
      c.stroke();
      c.setLineDash([]);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const b = $('btn-mine');
    if (b) b.addEventListener('click', open);
  });
  // _select({kind:'room', id}) etc. is for tests
  window.Mine = {
    open,
    _pedia: openPedia,
    close,
    _state: () => S,
    _hardNow: hardNow,
    _view: () => ({ ox: view.ox, oy: view.oy, ts: ts(), lz: ui.lz }),
    // _terrain(true) throws the terrain cache away, so the next frame redraws it whole
    _terrain: reset => (
      reset && (tc.gkey = ''),
      { full: tc.full, painted: tc.painted, direct: tc.direct, live: tc.live.length }
    ),
    _speed: setSpeed,
    _select: sel => {
      ui.sel = sel;
      renderSide(true);
    }
  };
})();
