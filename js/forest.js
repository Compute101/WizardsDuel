// ═══════════════════════════════════════════════════════════════════════
// THE MORIQUENDE: the forest strategy year (screen). Rules live in js/forest_engine.js.
// 🌲 Moriquende in the title screen's Test menu opens it. Placeholder art: hexes and tokens are
// drawn on a canvas until the real hex tiles and figures arrive (docs/forest-design.md, Art).
// Saved on the device (localStorage wd-forest-save); joins the Explore save in step 3.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const F = window.ForestEngine;
  const $ = id => document.getElementById(id);
  const SAVE = 'wd-forest-save';
  const ELEMS = [
    ['fire', '🔥', 'Fire'],
    ['air', '🌬', 'Air'],
    ['lightning', '⚡', 'Lightning'],
    ['arcane', '🔮', 'Arcane'],
    ['water', '🌊', 'Water'],
    ['earth', '🪨', 'Earth'],
    ['ice', '❄️', 'Ice'],
    ['dark', '🌑', 'Dark']
  ];
  const TCOL = {
    home: '#b89a52',
    wood: '#2f6b34',
    old: '#1c4a25',
    glade: '#7fae55',
    hill: '#6f7d3c',
    marsh: '#3f6d62',
    crag: '#7c7568',
    lake: '#2f5f8f'
  };
  const SIGN_ICON = {
    smoke: '💨',
    timber: '🪓',
    drums: '🥁',
    warhost: '🥁',
    waaagh: '🥁',
    howl: '🐺',
    birds: '🐦',
    silence: '🤫',
    fire: '🔥'
  };
  // the help's key to the signs: icon, what it is, what's usually behind it
  const SIGN_KEY = [
    [
      '💨',
      'Smoke rises',
      'orcs: a band arriving from the east or a camp felling trees. Sometimes a goblin shaman\u2019s fake, to look like orcs'
    ],
    ['🪓', 'A tree crashes down', 'orcs felling the wood'],
    ['🥁', 'Goblin drums (gold badge)', 'goblins setting up a new warren'],
    ['🥁', 'War drums (red badge)', 'a Warhost is gathering, to march on Elfhome'],
    ['🐺', 'Howling', 'a Varg pack'],
    ['🐦', 'Birds start up', 'something moving through the trees'],
    ['🤫', 'The wood falls silent', 'something big passing'],
    ['🔥', 'The trees are burning', 'a real fire: Dispel puts it out']
  ];
  const TOKEN = { gob: '👺', varg: '🐺', orc: '👹', herd: '🦌', warren: '🕳' };
  // ── The map art (the user's sheets, cut by tools/cut_forest_art.py): a hex tile per terrain and a figure
  // for each thing on the map; the canvas drawing and emoji stand in until each picture has loaded ──
  const ART_V = '?v=1',
    ART = {};
  function art(src) {
    let a = ART[src];
    if (!a) {
      a = ART[src] = { img: new Image(), ok: false };
      a.img.onload = () => {
        a.ok = true;
      };
      a.img.src = src;
    }
    return a.ok ? a.img : null;
  }
  const HEX_KINDS = [
    'old',
    'wood',
    'glade',
    'hill',
    'marsh',
    'crag',
    'lake',
    'felled',
    'burnt',
    'home',
    'hamlet',
    'talan',
    'ancient'
  ];
  const TOK_KINDS = ['goblin', 'shaman', 'varg', 'orc', 'totem', 'deer', 'seer', 'talon', 'charm', 'guild'];
  function hexArt(hx) {
    const k = hx.burnt
      ? 'burnt'
      : hx.felled
        ? 'felled'
        : hx.t === 'home'
          ? 'home'
          : hx.hamlet
            ? 'hamlet'
            : hx.tree != null
              ? S.trees[hx.tree].dead
                ? 'felled'
                : 'ancient'
              : hx.talan && !hx.build
                ? 'talan'
                : hx.t;
    return art('sprites/forest/hex_' + k + '.png' + ART_V);
  }
  const tokArt = k => art('sprites/forest/tok_' + k + '.png' + ART_V);
  const WILD_ART = { gob: 'goblin', varg: 'varg', orc: 'orc', herd: 'deer' };
  // your wizard and Sylvara stand as their own battle sprites
  function elfArt(e) {
    if (e.role === 'sylvara') return art('sprites/sylvara.png');
    if (e.role === 'wizard') {
      const d = S.wizKey && typeof CHAR_DEFS !== 'undefined' && CHAR_DEFS[S.wizKey];
      return d && d.sprite ? art(d.sprite) : null;
    }
    return tokArt(e.role);
  }
  function preloadArt() {
    HEX_KINDS.forEach(k => art('sprites/forest/hex_' + k + '.png' + ART_V));
    TOK_KINDS.forEach(tokArt);
    art('sprites/sylvara.png');
  }

  let lastPanel = '',
    S = null,
    weekStart = null,
    ui = { sel: null, elf: null, spell: null, ring: 2 },
    view = { zoom: 1, ox: 0, oy: 0 },
    raf = 0;

  // ── Save ─────────────────────────────────────────────────────────────
  // ctx: opened from Explore (Mother Agathe's errand, js/explore/world/minigames.js openForest): the year lives in the Explore
  // save, your wizard is Explore's own, and closing goes back to Wrenford's West Road
  let ctx = null;
  function save() {
    if (ctx) {
      ctx.onSave(S);
      return;
    }
    try {
      localStorage.setItem(SAVE, JSON.stringify(S));
    } catch (e) {}
  }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE) || 'null');
      return s && s.v === 1 ? s : null;
    } catch (e) {
      return null;
    }
  }

  // ── Screen ───────────────────────────────────────────────────────────
  function build() {
    const d = document.createElement('div');
    d.id = 'fr-screen';
    d.className = 'fr';
    d.innerHTML = `
    <div class="fr-top">
      <div class="fr-title">🌲 Moriquende <span id="fr-when"></span></div>
      <div class="fr-stats" id="fr-stats"></div>
      <div class="fr-top-btns">
        <button class="fr-btn" id="fr-sfx" type="button" title="Sound effects">🔊</button>
        <button class="fr-btn" id="fr-help" type="button">?</button>
        <button class="fr-btn" id="fr-new" type="button" title="A new year">↺</button>
        <button class="fr-btn" id="fr-close" type="button">✕</button>
      </div>
    </div>
    <div class="fr-main">
      <div class="fr-map" id="fr-map"><canvas id="fr-cv"></canvas>
        <div class="fr-zoom"><button class="fr-btn" id="fr-zin" type="button">+</button><button class="fr-btn" id="fr-zout" type="button">−</button></div>
        <div class="fr-hint" id="fr-hint"></div>
      </div>
      <div class="fr-side">
        <div class="fr-panel" id="fr-panel"></div>
        <div class="fr-bar">
          <button class="fr-btn" id="fr-elves" type="button">🧝 Elves</button>
          <button class="fr-btn" id="fr-spell" type="button">✨ Spell</button>
          <button class="fr-btn" id="fr-undo" type="button" title="Take back this week's orders">↶</button>
          <button class="fr-btn big" id="fr-end" type="button">End week ▸</button>
        </div>
      </div>
    </div>
    <div class="fr-modal" id="fr-modal" hidden><div class="fr-card" id="fr-card"></div></div>`;
    document.body.appendChild(d);
    $('fr-close').onclick = close;
    $('fr-new').onclick = () => setupPanel(true);
    $('fr-help').onclick = helpPanel;
    $('fr-sfx').onclick = () => {
      sfxOn = !sfxOn;
      try {
        localStorage.setItem(SFX_KEY, sfxOn ? '1' : '0');
      } catch (e) {}
      sfxButton();
      if (sfxOn) sfx('birds', 0.5);
    };
    sfxButton();
    $('fr-end').onclick = endWeek;
    $('fr-undo').onclick = () => {
      if (weekStart && !S.pending && S.step == null) {
        S = F.clone(weekStart);
        ui.elf = null;
        ui.spell = null;
        F.vision(S);
        save();
        render();
      }
    };
    $('fr-elves').onclick = rosterPanel;
    $('fr-spell').onclick = spellPanel;
    $('fr-zin').onclick = () => zoomBy(1.6);
    $('fr-zout').onclick = () => zoomBy(1 / 1.6);
    const cv = $('fr-cv');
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
      if (isOpen()) {
        fitCanvas();
        draw();
      }
    });
    // the map area can change size without the window doing so (the top bar or button bar wrapping onto another row on a phone),
    // which left the canvas at its old height, hanging over the panel below
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        if (isOpen() && ($('fr-map').clientWidth !== cw || $('fr-map').clientHeight !== ch)) {
          fitCanvas();
          draw();
        }
      }).observe($('fr-map'));
    window.addEventListener('keydown', e => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        if (!$('fr-modal').hidden) closeModal();
        else if (ui.spell || ui.elf) {
          ui.spell = null;
          ui.elf = null;
          render();
        }
      }
    });
    return d;
  }
  // ── The wood's music (audio/moriquende_theme.mp3, tools/music/moriquende.py) ─────
  // Plays while the forest screen is open; a duel you lead hands over to the battle music, and the theme
  // comes back after it. Elfhome plays the same theme as its map music (tools/mapgen/elfhome.js).
  const WOOD_SRC = 'audio/moriquende_theme.mp3',
    WOOD_VOL = 0.55; // as Explore's MUSIC_VOL
  let wood = null,
    woodFade = 0,
    woodBlocked = false;
  function woodMusic(on) {
    clearInterval(woodFade);
    try {
      if (on) {
        if (!wood) {
          wood = new Audio(WOOD_SRC);
          wood.loop = true;
          wood.preload = 'auto';
          wood.volume = 0;
        }
        if (wood.paused) {
          const p = wood.play();
          if (p && p.catch)
            p.catch(() => {
              woodBlocked = true;
            });
        }
      }
      if (!wood) return;
      const goal = on ? WOOD_VOL : 0;
      woodFade = setInterval(() => {
        const v = wood.volume + (goal > wood.volume ? 0.025 : -0.04);
        if ((goal > wood.volume && v >= goal) || (goal <= wood.volume && v <= goal)) {
          wood.volume = goal;
          clearInterval(woodFade);
          if (!on) wood.pause();
        } else wood.volume = Math.max(0, Math.min(1, v));
      }, 60);
    } catch (e) {}
  }
  // a browser that refused to start it (no tap yet) gets another go at the next tap or key
  ['pointerdown', 'keydown'].forEach(t =>
    window.addEventListener(
      t,
      () => {
        if (woodBlocked && isOpen()) {
          woodBlocked = false;
          woodMusic(true);
        }
      },
      true
    )
  );
  // ── Sound effects (audio/sfx/forest/, synthesised by tools/sfx/forest_sfx.py) ─────
  // The dawn report plays the week's two loudest moments (FOREST_SFX ranks them: a Warhost marching
  // beats the war drums, beats a horn from the east, …), and each spell you cast has its own. 🔊 in the
  // top bar turns them off (localStorage wd-forest-sfx).
  const SFX_DIR = 'audio/sfx/forest/',
    SFX_V = '?v=1',
    SFX_KEY = 'wd-forest-sfx',
    SFX_VOL = 0.8,
    SFX_GAP = 1600;
  const FOREST_SFX = [
    // [sound, rank, volume, does this week call for it?]
    ['warhost', 100, 1.0, (L, G) => L.some(l => l.kind === 'orc' && /march on Elfhome/.test(l.text))],
    [
      'drums_war',
      90,
      0.9,
      (L, G) =>
        G.has('warhost') || G.has('waaagh') || L.some(l => l.kind === 'orc' && /War drums/.test(l.text))
    ],
    ['horn_far', 85, 0.9, (L, G) => L.some(l => l.kind === 'orc' && /entered the Moriquende/.test(l.text))],
    ['fire', 80, 0.8, (L, G) => G.has('fire') || L.some(l => l.kind === 'fire')],
    [
      'fight',
      70,
      0.7,
      (L, G) =>
        L.some(l => l.kind === 'fight' || l.kind === 'hurt' || (l.kind === 'dead' && !/Hunger/.test(l.text)))
    ],
    ['horn_leave', 60, 0.8, (L, G) => L.some(l => l.kind === 'orc' && /moving on/.test(l.text))],
    ['timber', 58, 0.8, (L, G) => G.has('timber') || L.some(l => l.kind === 'tree' && /felled/.test(l.text))],
    ['tend', 50, 0.6, (L, G) => L.some(l => l.kind === 'sylvara' && /finishes tending/.test(l.text))],
    ['drums_goblin', 45, 0.7, (L, G) => G.has('drums')],
    ['howl', 40, 0.7, (L, G) => G.has('howl')],
    ['birds', 30, 0.5, (L, G) => G.has('birds')],
    ['silence', 20, 0.6, (L, G) => G.has('silence')]
  ];
  let sfxOn = (() => {
    try {
      return localStorage.getItem(SFX_KEY) !== '0';
    } catch (e) {
      return true;
    }
  })();
  const sfxCache = {};
  function sfx(name, vol, delay) {
    if (!sfxOn) return;
    const go = () => {
      if (!sfxOn || !isOpen()) return;
      try {
        let a = sfxCache[name];
        if (!a) {
          a = sfxCache[name] = new Audio(SFX_DIR + name + '.mp3' + SFX_V);
          a.preload = 'auto';
        }
        const p = a.cloneNode();
        p.volume = Math.max(0, Math.min(1, (vol == null ? 1 : vol) * SFX_VOL));
        const r = p.play();
        if (r && r.catch) r.catch(() => {});
      } catch (e) {}
    };
    if (delay) setTimeout(go, delay);
    else go();
  }
  function sfxButton() {
    const b = $('fr-sfx');
    if (b) {
      b.textContent = sfxOn ? '🔊' : '🔇';
      b.title = sfxOn ? 'Sound effects on' : 'Sound effects off';
    }
  }
  function preloadSfx() {
    FOREST_SFX.forEach(([n]) => {
      if (!sfxCache[n]) {
        const a = (sfxCache[n] = new Audio(SFX_DIR + n + '.mp3' + SFX_V));
        a.preload = 'auto';
      }
    });
  }
  // the week's sounds at dawn: the two that matter most, one after the other
  function dawnSfx(turn) {
    const L = S.log.filter(l => l.turn === turn),
      G = new Set(S.signs.map(x => x.kind));
    FOREST_SFX.filter(([, , , when]) => when(L, G))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .forEach(([n, , v], i) => sfx(n, v, 300 + i * SFX_GAP));
  }
  const isOpen = () => {
    const d = $('fr-screen');
    return !!d && d.classList.contains('active');
  };
  function open(opts) {
    const d = $('fr-screen') || build();
    d.classList.add('active');
    ctx = (opts && opts.explore) || null;
    d.classList.toggle('fr-explore', !!ctx);
    d.classList.toggle('fr-glass', !!(ctx && ctx.glass));
    if (window.Explore && Explore.titleMusic) Explore.titleMusic();
    woodMusic(true);
    preloadArt();
    preloadSfx();
    S = ctx ? ctx.state || null : loadSave();
    fitCanvas();
    view = { zoom: 1, ox: 0, oy: 0 };
    ui = { sel: F.HOME, elf: null, spell: null, ring: 2 };
    if (S && !S.over) {
      syncIn();
      weekStart = F.clone(S);
      F.vision(S);
      render();
      if (S.pending) fightPrompt();
    } else if (ctx && S && S.over) {
      F.vision(S);
      render();
      yearOverPanel();
    } else if (ctx) beginStory();
    else setupPanel(false);
    loop();
  }
  function close() {
    const d = $('fr-screen');
    if (d) d.classList.remove('active');
    cancelAnimationFrame(raf);
    woodMusic(false);
    if (ctx) {
      save();
      const c = ctx;
      ctx = null;
      d.classList.remove('fr-explore', 'fr-glass');
      c.onClose(S);
      return;
    }
    if (window.Explore && Explore.titleMusic) Explore.titleMusic();
  }
  // ── From Explore: Agathe's errand ────────────────────────────────────
  function beginStory() {
    S = F.newYear({
      element: ctx.element,
      heroName: ctx.name,
      wizKey: ctx.wizKey,
      handFights: true,
      selfHeal: false,
      scenario: ctx.scenario // a year in Olwen's Glass (js/explore_wood.js)
    });
    syncIn();
    weekStart = F.clone(S);
    save();
    render();
    reportPanel(1);
  }
  // your wizard's HP is Explore's (one pool): the year starts from it, and writes wounds back after each week
  // and fight. S.wizHpSync is the forest HP last agreed with Explore ('w' while wounded), so a precise duel
  // result isn't rounded over by the forest's coarser 12-point HP.
  const meOf = () => S && S.elves.find(e => e.role === 'wizard');
  function syncIn() {
    const me = meOf();
    if (!ctx || !me || me.wounded) return;
    const max = F.ROLES.wizard.hp;
    me.hp = Math.max(1, Math.min(max, Math.round((max * ctx.hp()) / ctx.maxHp())));
    S.wizHpSync = me.hp;
  }
  function syncOut() {
    const me = meOf();
    if (!ctx || !me) return;
    if (me.wounded) {
      if (S.wizHpSync !== 'w') {
        ctx.setHp(Math.max(1, ctx.maxHp() * 0.25));
        S.wizHpSync = 'w';
      }
      return;
    }
    if (me.hp !== S.wizHpSync) {
      ctx.setHp((ctx.maxHp() * me.hp) / F.ROLES.wizard.hp);
      S.wizHpSync = me.hp;
    }
  }
  function yearOverPanel() {
    const sc = F.score(S),
      E = F.ENDINGS[sc.ending];
    modal(`<h2>${E.name}</h2><p>${esc(E.text)}</p>${endText()}${S.rewardText ? `<p>${esc(S.rewardText)}</p>` : ''}
    <p class="fr-note">${sc.ending === 'song' ? 'The Moriquende will always have room for you.' : 'Sylvara would welcome you back next spring, if you\u2019d try the year again.'}</p>
    <div class="fr-row"><button class="fr-btn" type="button" id="fr-back">Back to Elfhome</button>${sc.ending === 'song' ? '' : '<button class="fr-btn big" type="button" id="fr-again">Try another year</button>'}</div>`);
    $('fr-back').onclick = () => {
      closeModal();
      close();
    };
    if ($('fr-again'))
      $('fr-again').onclick = () => {
        closeModal();
        beginStory();
      }; // (another year, the same way Sylvara offers it)
  }
  // the year's end pays out once (Explore decides what: js/explore/world/minigames.js forestEnd)
  function settleYear() {
    if (!ctx || !S.over || S.rewarded) return;
    S.rewarded = true;
    S.rewardText = ctx.onEnd(S, F.score(S)) || '';
    save();
  }

  // ── Panels ───────────────────────────────────────────────────────────
  function modal(html) {
    $('fr-card').innerHTML = html;
    $('fr-modal').hidden = false;
  }
  function closeModal() {
    $('fr-modal').hidden = true;
  }
  const titleCase = t =>
    String(t || '')
      .toLowerCase()
      .replace(/(^|[\s-])\S/g, c => c.toUpperCase());
  // the Test menu's quick year: no wizard of your own to lead fights (that's Explore's, via Elfhome), so every
  // fight plays itself out
  function setupPanel(canCancel) {
    let el = 'earth';
    modal(`<h2>The Moriquende</h2>
    <p>Sylvara has asked you to keep the watch over the Moriquende for a year, while she tends its four ancient trees.
    Keep Elfhome standing, keep the wild in balance, and keep Sylvara safe until every tree has been tended.</p>
    <p class="fr-note">A test year: fights play themselves out. In a real game you get here from Elfhome, with your own wizard.</p>
    <p class="fr-lbl">Your element</p>
    <div class="fr-elems" id="fr-elems">${ELEMS.map(([k, i, n]) => `<button class="fr-btn${k === el ? ' on' : ''}" data-el="${k}" type="button">${i} ${n}</button>`).join('')}</div>
    <p class="fr-note" id="fr-elnote"></p>
    <div class="fr-row"><button class="fr-btn big" id="fr-go" type="button">Begin the year</button>${canCancel && S && !S.over ? '<button class="fr-btn" id="fr-cancel" type="button">Back</button>' : ''}</div>`);
    const note = () => {
      $('fr-elnote').textContent =
        el === 'fire' ? 'Careful: a Fire strike in the trees can set the wood alight.' : '';
    };
    $('fr-elems').onclick = e => {
      const b = e.target.closest('[data-el]');
      if (!b) return;
      el = b.dataset.el;
      [...$('fr-elems').children].forEach(x => x.classList.toggle('on', x === b));
      note();
    };
    note();
    $('fr-go').onclick = () => {
      S = F.newYear({ element: el, heroName: heroName() });
      weekStart = F.clone(S);
      ui = { sel: F.HOME, elf: null, spell: null, ring: 2 };
      view = { zoom: 1, ox: 0, oy: 0 };
      save();
      closeModal();
      render();
      reportPanel(1);
    };
    if ($('fr-cancel')) $('fr-cancel').onclick = closeModal;
  }
  function heroName() {
    try {
      const p = typeof Profiles !== 'undefined' && Profiles.active && Profiles.active();
      return (p && p.name) || 'You';
    } catch (e) {
      return 'You';
    }
  }
  function helpPanel() {
    modal(`<h2>How the year goes</h2>
  <ul>
    <li><b>A turn is a week</b>, a year 24 weeks. Move your elves, give them tasks, cast one spell, then <b>End week</b>. The wild moves while you can't see it.</li>
    <li><b>Watch.</b> You can never see the whole wood. A Seer sees their own hex clearly and the ring around it dimly (something moves, but what?). In a sentry post they see a ring clearly and two dimly, more from hills. Old growth hides what's in it.</li>
    <li><b>Signs.</b> The wood tells you about hexes you can't see. A sign from a hex puts a pulsing gold ring round it with the icon at its corner; a sign only heard from a direction sits in a round badge at the edge of the map, its arrow pointing the way. Tap either to read it.
      <ul class="fr-key">${SIGN_KEY.map(([i, n, w]) => `<li>${i} <b>${n}</b>: ${w}</li>`).join('')}</ul></li>
    <li><b>Sylvara</b> walks to each ancient tree and tends it for ${F.TEND} weeks. She keeps clear of danger your watchers can see, but she can't avoid what nobody saw. All four must be tended by the year's end.</li>
    <li><b>The Varg</b> (wolfmen) follow the deer and eat goblins. Fed, they leave you alone; starved, they raid. Killing them in their dens angers the wood.</li>
    <li><b>Goblins</b> breed fast and split off new warrens. Goblins that reach the orcs join them.</li>
    <li><b>Orcs</b> come from the east from summer on. They camp and fell the trees. Harry their camp (Talons next to it, arrows, strikes) and they move on. A big band with a war-totem beats the drums: three weeks later, a <b>Warhost</b> marches on Elfhome. Dispel the totem to stop the drums.</li>
    <li><b>Your elves:</b> 👁 Seers watch. 🏹 Talons fight, hunt, and man sentry posts (which shoot at whatever passes). 🦌 Beast-speakers herd deer and calm Varg. 🔨 Builders raise sentry posts and thorn hedges. A youth can train in any calling (${F.TRAIN_COST} food, ${F.TRAIN_TURNS} weeks).</li>
    <li><b>You</b> can fight too: you're stronger than any Talon. It's never required, but against a big band it helps.</li>
    <li><b>The Wood</b> keeps score. Felled and burnt trees, slaughter and overgrazing hurt it; quiet weeks mend it. A content wood fights orcs in the old growth; an angry one starves you.</li>
  </ul>
  <div class="fr-row"><button class="fr-btn big" type="button" onclick="document.getElementById('fr-modal').hidden=true">Back to the wood</button></div>`);
  }
  function reportPanel(turn) {
    const lines = S.log.filter(l => l.turn === turn),
      signs = S.signs;
    const se = F.SEASONS[F.seasonOf(S.turn)],
      wk = F.weekOf(S.turn);
    modal(`<h2>${S.over ? 'The year ends' : `Dawn: ${se}, week ${wk}`}</h2>
    ${lines.length ? `<ul class="fr-log">${lines.map(l => `<li class="k-${l.kind}">${esc(l.text)}</li>`).join('')}</ul>` : '<p>A quiet week.</p>'}
    ${signs.length ? `<p class="fr-lbl">Signs from the wood</p><ul class="fr-log">${signs.map(s => `<li>${SIGN_ICON[s.kind] || '•'} ${esc(signText(s))}</li>`).join('')}</ul>` : ''}
    ${S.over ? endText() : ''}
    ${S.over && S.rewardText ? `<p><b>${esc(S.rewardText)}</b></p>` : ''}
    <div class="fr-row"><button class="fr-btn big" type="button" id="fr-ok">${S.over ? (ctx ? 'Back to Elfhome' : 'Close') : 'To the wood'}</button>${S.over && !ctx ? '<button class="fr-btn" type="button" id="fr-again">A new year</button>' : ''}</div>`);
    $('fr-ok').onclick = () => {
      closeModal();
      if (S.over && ctx) close();
    };
    if ($('fr-again')) $('fr-again').onclick = () => setupPanel(false);
  }
  function endText() {
    const sc = F.score(S),
      E = F.ENDINGS[sc.ending];
    return `<div class="fr-end"><h3>${E.name}</h3><p>Score <b>${sc.pts}</b> · the wood ${sc.wood} · trees tended ${sc.trees} of ${F.TREES} · balance kept ${sc.bal}% of weeks · elves lost ${sc.lost}</p></div>`;
  }
  function signText(s) {
    const t = F.SIGN_TEXT[s.kind] || s.kind;
    return s.dir != null ? `${t}, to the ${F.DIR_NAMES[s.dir]}.` : `${t}: ${F.placeName(S, s.k)}.`;
  }
  function rosterPanel() {
    const row = e => {
      const R = F.ROLES[e.role];
      const st = e.wounded
        ? `wounded, ${e.wounded} wk`
        : e.moved
          ? 'moved'
          : e.hold
            ? 'holding'
            : e.task
              ? e.task.label || e.task.t
              : '';
      return `<button class="fr-elf${e.wounded ? ' hurt' : ''}" data-id="${e.id}" type="button"><span>${R.icon}</span> ${esc(e.name)} <small>${R.name}${st ? ' · ' + esc(st) : ''}</small></button>`;
    };
    modal(`<h2>The elves of Elfhome</h2>
    <div class="fr-roster">${S.elves.map(row).join('')}</div>
    <p class="fr-lbl">Youths: ${S.youths}${S.training.length ? ` · in training: ${S.training.map(t => F.ROLES[t.role].name + ' (' + t.left + ' wk)').join(', ')}` : ''}</p>
    ${S.youths ? `<div class="fr-row">${F.TRAINABLE.map(r => `<button class="fr-btn" data-train="${r}" type="button">${F.ROLES[r].icon} Train a ${F.ROLES[r].name}</button>`).join('')}</div><p class="fr-note">${F.TRAIN_COST} food and ${F.TRAIN_TURNS} weeks.</p>` : ''}
    <div class="fr-row"><button class="fr-btn" type="button" id="fr-ok">Close</button></div>`);
    $('fr-card').onclick = e => {
      const b = e.target.closest('[data-id]');
      if (b) {
        const el = S.elves.find(x => x.id === b.dataset.id);
        selectElf(el);
        closeModal();
        return;
      }
      const t = e.target.closest('[data-train]');
      if (t) {
        const err = F.train(S, t.dataset.train);
        if (err) toast(err);
        else {
          save();
          rosterPanel();
          render();
        }
      }
      if (e.target.id === 'fr-ok') closeModal();
    };
  }
  function spellPanel() {
    if (S.spellUsed) {
      toast('You have cast this week’s spell.');
      return;
    }
    const sp = F.SPELLS,
      m = S.mana;
    // from Explore, a wizard still at the University casts only what it has learnt (category and ring)
    const unlearnt = (id, ring) =>
      !!(ctx && ctx.cats && (!ctx.cats.includes(sp[id].cat) || (ring && ring > (ctx.rings || 1))));
    const b = (id, ring, label, cost) =>
      `<button class="fr-btn" data-sp="${id}" data-ring="${ring || ''}" type="button" ${m < cost || unlearnt(id, ring) ? 'disabled' : ''}>${label} <small>${unlearnt(id, ring) ? 'not learnt yet' : cost + ' mana'}</small></button>`;
    modal(`<h2>✨ Cast a spell</h2><p>Mana ${m} of ${F.MANA_MAX}. One spell a week.</p>
    <div class="fr-spells">
      ${b('strike', 1, '⚔ Lesser Strike (3)', sp.strike.cost[1])}${b('strike', 2, '⚔ Strike (6)', sp.strike.cost[2])}${b('strike', 3, '⚔ Greater Strike (10)', sp.strike.cost[3])}
      ${b('ward', 0, '🛡 Ward a hex: a thicket for ' + sp.ward.turns + ' weeks', sp.ward.cost)}
      ${b('dispel', 0, '✖ Dispel: a fetish, a war-totem or a fire', sp.dispel.cost)}
    </div>
    <p class="fr-note">Strike and Dispel need a hex your watchers see clearly.${S.element === 'fire' ? ' A Fire strike in the trees may set them alight.' : ''}</p>
    <div class="fr-row"><button class="fr-btn" type="button" id="fr-ok">Cancel</button></div>`);
    $('fr-card').onclick = e => {
      const x = e.target.closest('[data-sp]');
      if (x && !x.disabled) {
        ui.spell = x.dataset.sp;
        ui.ring = +x.dataset.ring || 2;
        ui.elf = null;
        closeModal();
        render();
      }
      if (e.target.id === 'fr-ok') closeModal();
    };
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  }
  let toastT = 0;
  function toast(t) {
    const h = $('fr-hint');
    h.textContent = t;
    h.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      h.classList.remove('on');
      render();
    }, 2600);
  }

  // ── Turn ─────────────────────────────────────────────────────────────
  function endWeek(force) {
    if (!S || S.over || S.pending) return;
    // elves still without orders: say so first (tap one to give it orders), rather than counting them on the button
    const idle = S.elves.filter(e => !hasActed(e));
    if (idle.length && force !== true) {
      modal(`<h2>${idle.length} still without orders</h2>
      <p>${idle.length > 1 ? 'These elves haven\u2019t moved or been given a task' : 'This elf hasn\u2019t moved or been given a task'} this week. Tap one to give orders.</p>
      <div class="fr-roster">${idle
        .map(e => {
          const R = F.ROLES[e.role];
          return `<button class="fr-elf" data-id="${e.id}" type="button"><span>${R.icon}</span> ${esc(e.name)} <small>${R.name}</small></button>`;
        })
        .join('')}</div>
      <div class="fr-row"><button class="fr-btn" type="button" id="fr-back">Give orders</button><button class="fr-btn big" type="button" id="fr-go">End the week anyway ▸</button></div>`);
      $('fr-card').onclick = ev => {
        const b = ev.target.closest('[data-id]');
        if (b) {
          const el = S.elves.find(x => x.id === b.dataset.id);
          closeModal();
          selectElf(el);
          return;
        }
        if (ev.target.id === 'fr-back') closeModal();
        if (ev.target.id === 'fr-go') {
          closeModal();
          endWeek(true);
        }
      };
      return;
    }
    ui.elf = null;
    ui.spell = null;
    S.weekOf = S.turn;
    runWeek();
  }
  // run the rest of the week; a fight your wizard stands in stops it for the prompt
  function runWeek() {
    const t = S.weekOf || S.turn;
    F.endTurn(S);
    syncOut();
    if (S.pending) {
      save();
      render();
      fightPrompt();
      return;
    }
    weekStart = F.clone(S);
    settleYear();
    save();
    render();
    reportPanel(S.over ? S.turn : t);
    dawnSfx(t);
  }

  // ── Leading a fight yourself (a duel in the battle engine) ───────────
  // The band's seats and your ally seat (F.battleSetup) as startExploreBattle wants them. Shared with
  // tools/forest_duel_sim.js, so the sim plays exactly these duels.
  function duelSpec(set) {
    const D = typeof FIGHTER_DEFS !== 'undefined' ? FIGHTER_DEFS : {};
    const foes = set.foes.map(f => ({
      key: f.key,
      level: f.level,
      hpMul: f.hpMul,
      name: f.m >= 1.5 && D[f.key] ? `${D[f.key].name} \u00d7${Math.round(f.m)}` : undefined
    }));
    const allies = set.allies.map(a =>
      a.wizard
        ? {
            key: a.key,
            wizard: true,
            hp: Math.max(
              1,
              Math.round(
                (window.mainWizHp ? window.mainWizHp(CHAR_DEFS[a.key].hp) : CHAR_DEFS[a.key].hp) * a.hpFrac
              )
            )
          }
        : { key: a.key, level: a.level, hpMul: a.hpMul, name: a.name }
    );
    return { foes, allies };
  }
  function fightPrompt() {
    const set = F.battleSetup(S),
      odds = F.autoOdds(S, 40),
      wk = S.wizKey;
    const where = F.placeName(S, set.k),
      cap = where[0].toUpperCase() + where.slice(1);
    const foe = F.foeById(S, S.pending.foeId);
    const what = set.warren
      ? `a goblin warren of about ${foe.n}`
      : foe.fac === 'orc'
        ? `${foe.name}: ${foe.n} orcs${foe.gobs ? ' and ' + foe.gobs + ' goblins' : ''}`
        : `${foe.n} ${F.FAC[foe.fac].name.toLowerCase()}`;
    const withYou = F.elfAt(S, set.k)
      .filter(e => e.role !== 'wizard')
      .map(e => e.name);
    const pct = Math.round(odds * 100),
      word =
        pct >= 75
          ? 'likely to win'
          : pct >= 45
            ? 'a close thing'
            : pct >= 20
              ? 'likely to lose'
              : 'all but lost';
    modal(`<h2>⚔ ${S.pending.kind === 'attack' ? 'Your attack' : 'An attack'}: ${esc(cap)}</h2>
    <p>${S.pending.kind === 'attack' ? 'You go in against' : 'You are set upon by'} <b>${esc(what)}</b>.${withYou.length ? ` With you: ${esc(withYou.join(', '))}.` : ' You are alone.'}${set.k === F.HOME ? ' Elfhome\u2019s walls stand with you.' : ''}</p>
    <p>Left to play out, it's <b>${word}</b> (about ${pct}%).</p>
    <p class="fr-note">Lead it yourself and you fight it as a duel: ${set.foes.length} of them${set.allies.length ? ', with ' + esc(set.allies.map(a => titleCase(a.name)).join(' and ')) + ' beside you' : ''}. Win, and the band is broken. Lose, and you're carried home wounded; whoever's left fights on.</p>
    <div class="fr-row"><button class="fr-btn big" id="fr-lead-go" type="button">⚔ Lead it yourself</button><button class="fr-btn" id="fr-auto" type="button">Let it play out</button></div>
    <label class="fr-check"><input type="checkbox" id="fr-noask"> Don't ask again this year</label>`);
    const noask = () => {
      if ($('fr-noask').checked) S.handFights = false;
    };
    $('fr-auto').onclick = () => {
      noask();
      closeModal();
      F.resolvePending(S, null);
      runWeek();
    };
    $('fr-lead-go').onclick = () => {
      noask();
      closeModal();
      leadFight(set, wk);
    };
    if (typeof startExploreBattle !== 'function' || !wk || !CHAR_DEFS[wk]) {
      $('fr-lead-go').disabled = true;
    }
  }
  function leadFight(set, wk) {
    const spec = duelSpec(set),
      d = CHAR_DEFS[wk];
    const foe = F.foeById(S, S.pending.foeId);
    $('fr-screen').classList.remove('active');
    cancelAnimationFrame(raf);
    woodMusic(false);
    if (ctx && ctx.beforeBattle) ctx.beforeBattle();
    // fought on a battle map (Explore's fightAway): a clearing, or Elfhome's palisade with your side behind it;
    // the battle screen only if that can't start
    const fight = {
      wizKey: wk,
      foes: spec.foes,
      allies: spec.allies,
      hp: ctx ? Math.max(1, ctx.hp()) : Math.max(1, Math.round(d.hp * set.hpFrac)),
      arena: 'forest',
      map: set.k === F.HOME ? 'bt_palisade' : 'bt_glade',
      title: S.pending.kind === 'attack' ? 'Your attack' : 'An attack in the wood',
      guest: !ctx,
      text: {
        winTitle: 'The Moriquende Holds',
        win: `The ${foe.fac === 'orc' ? 'orcs' : F.FAC[foe.fac || 'gob'].name.toLowerCase()} break and scatter into the trees.`,
        loseTitle: 'Carried Home',
        lose: `${titleCase(d.name)} falls. The elves carry you back to Elfhome.`
      },
      onEnd: (won, low, allyHp, info) => {
        $('fr-screen').classList.add('active');
        fitCanvas();
        loop();
        woodMusic(true);
        if (window.Explore && Explore.titleMusic) Explore.titleMusic();
        F.resolvePending(S, { won, foeLeft: info.foeLeft, hpEnd: info.hpEnd, maxHp: info.maxHp, allyHp });
        // the duel's own HP is exact: Explore keeps it (a lost duel leaves you wounded, at a quarter)
        if (ctx) {
          const me = meOf();
          if (me && !me.wounded) {
            ctx.setHp(Math.max(1, info.hpEnd));
            S.wizHpSync = me.hp;
          } else syncOut();
        }
        runWeek();
      }
    };
    if (window.Explore && Explore.fightAway)
      Explore.fightAway(fight).then(ok => {
        if (!ok) startExploreBattle(fight);
      });
    else startExploreBattle(fight);
  }
  function selectElf(e) {
    ui.elf = e ? e.id : null;
    ui.spell = null;
    if (e) {
      ui.sel = e.pos;
      centreOn(e.pos);
    }
    render();
  }

  // ── Side panel ───────────────────────────────────────────────────────
  function render() {
    if (!S) return;
    const se = F.SEASONS[F.seasonOf(S.turn)];
    $('fr-when').textContent = `· ${se}, week ${F.weekOf(S.turn)} (${S.turn}/${F.YEAR})`;
    const mood = F.mood(S),
      mi = { content: '🌳', uneasy: '🍂', angry: '🥀' }[mood];
    const elves = S.elves.filter(e => e.role !== 'sylvara');
    $('fr-stats').innerHTML =
      `<span title="Food">🍖 ${Math.floor(S.food)}</span><span title="Mana">✨ ${S.mana}</span><span title="The Wood: ${mood}">${mi} Wood ${Math.round(S.wood)}</span><span title="Elves (youths)">🧝 ${elves.length}${S.youths ? '+' + S.youths : ''}</span><span title="Ancient trees tended">🌲 ${S.trees.filter(t => t.done).length}/${F.TREES}</span><span title="Seen clearly / at all">👁 ${Math.round(F.coverage(S) * 100)}%</span>`;
    $('fr-spell').disabled = S.spellUsed || !!S.over || !!S.pending;
    $('fr-end').disabled = !!S.over || !!S.pending;
    const h = $('fr-hint');
    if (!h.classList.contains('on'))
      h.textContent = ui.spell
        ? `Tap a hex to ${ui.spell === 'strike' ? 'strike' : ui.spell}. (Esc to cancel)`
        : (() => {
            const e = ui.elf && S.elves.find(x => x.id === ui.elf);
            return e && !e.moved && !e.wounded && e.role !== 'sylvara'
              ? e.task
                ? 'Busy here this week. Pick \u2018No task\u2019 to move instead.'
                : e.hold
                  ? 'Holding here this week.'
                  : 'Tap a lit hex to move there, or Hold.'
              : '';
          })();
    h.style.display = h.textContent ? '' : 'none';
    const pk = ui.elf + '|' + ui.sel,
      pn = $('fr-panel');
    pn.innerHTML = panelHtml();
    if (pk !== lastPanel) {
      pn.scrollTop = 0;
      lastPanel = pk;
    }
    wirePanel();
    draw();
  }
  function panelHtml() {
    const k = ui.sel || F.HOME,
      hx = S.hexes[k],
      vis = S.vis[k];
    const e = ui.elf && S.elves.find(x => x.id === ui.elf);
    let h = '';
    if (e) {
      const R = F.ROLES[e.role];
      h += `<div class="fr-sel"><b>${R.icon} ${esc(e.name)}</b> <small>${R.name}${R.house ? ' of the ' + R.house : ''} · ${e.hp}/${R.hp} HP</small></div>`;
      if (e.role === 'sylvara') {
        const next = S.trees
          .filter(t => !t.done && !t.dead)
          .sort((a, b) => F.dist(a.k, e.pos) - F.dist(b.k, e.pos))[0];
        h += `<p>${e.wounded ? `Wounded: resting at Elfhome for ${e.wounded} more weeks.` : next ? `On her way to ${next.name}${next.tended ? ` (tended ${next.tended} of ${F.TEND} weeks)` : ''}.` : 'Every tree is tended.'}</p>`;
        if (!e.wounded && next && S.turn >= 2)
          h += `<button class="fr-btn" id="fr-wait" type="button" ${S.sylWait ? 'disabled' : ''}>${S.sylWait ? 'She will wait this week' : 'Ask her to wait a week'}</button>`;
      } else if (e.wounded) h += `<p>Wounded: resting at Elfhome for ${e.wounded} more weeks.</p>`;
      else {
        h += `<p class="fr-note">${e.moved ? 'Moved this week.' : e.task ? 'Busy here this week. Pick \u2018No task\u2019 to move instead.' : e.hold ? 'Holding here this week: taps on the map won\u2019t move them.' : 'Tap a lit hex to move (up to ' + R.move + '), or Hold to keep them here.'}</p>`;
        if (!e.moved && !e.task)
          h += `<button class="fr-btn${e.hold ? ' on' : ''}" id="fr-hold" type="button">${e.hold ? '\u270B Holding \u00b7 let them move' : '\u270B Hold here'}</button>`;
        const ts = F.tasksFor(S, e);
        if (ts.length)
          h += `<div class="fr-tasks">${ts.map((t, i) => `<button class="fr-btn${e.task && e.task.t === t.t && e.task.id === t.id && e.task.to === t.to ? ' on' : ''}" data-task="${i}" type="button">${esc(t.label)}</button>`).join('')}${e.task ? '<button class="fr-btn" data-task="-1" type="button">No task</button>' : ''}</div>`;
        else if (e.role === 'seer')
          h += `<p class="fr-note">${hx.talan && !hx.build ? 'Watching from the sentry post.' : 'Watching. A sentry post here would let them see further.'}</p>`;
      }
      h += `<button class="fr-btn" id="fr-desel" type="button">Done</button><hr>`;
    }
    // the hex
    const name = F.placeName(S, k);
    const t = F.TERRAIN[hx.t].name;
    h += `<div class="fr-sel"><b>${esc(name[0].toUpperCase() + name.slice(1))}</b> <small>${t}${hx.felled ? ' · felled' : ''}${hx.burnt ? ' · burnt' : ''}${hx.talan ? (hx.build ? ' · sentry post (building)' : ' · sentry post') : ''}${hx.thicket ? ' · thicket ' + hx.thicket + ' wk' : ''}</small></div>`;
    if (hx.tree != null) {
      const tr = S.trees[hx.tree];
      h += `<p>🌳 ${tr.dead ? 'Dead.' : tr.done ? 'Tended: it will live.' : `Needs tending (${tr.tended} of ${F.TEND} weeks).`}</p>`;
    }
    const sgs = S.signs.filter(x => x.k === k);
    if (sgs.length)
      h += `<p>${sgs.map(x => `${SIGN_ICON[x.kind] || '•'} ${esc(F.SIGN_TEXT[x.kind] || x.kind)}${x.kind === 'smoke' ? ' <small>(orcs, or a goblin shaman\u2019s trick)</small>' : ''}`).join('<br>')}</p>`;
    const hm = S.hamlets.find(x => x.k === k);
    if (hm && hm.sacked) h += `<p>Sacked: no food from here for ${hm.sacked} weeks.</p>`;
    if (vis === 'clear') {
      const c = F.vision && S.intel[k] ? S.intel[k].what : [];
      h += c.length ? `<p>${c.map(whatText).join('<br>')}</p>` : '<p class="fr-note">Nothing stirs.</p>';
    } else if (vis === 'dim')
      h += `<p class="fr-note">Seen dimly. ${S.intel[k] && S.intel[k].turn === S.turn ? '' : ''}${dimMoves(k) ? 'Something moves there.' : 'Nothing seems to move.'}</p>`;
    else h += `<p class="fr-note">Unwatched.</p>`;
    if (vis !== 'clear' && S.intel[k] && S.intel[k].what.length) {
      const age = S.turn - S.intel[k].turn;
      h += `<p class="fr-note">Last seen ${age === 0 ? 'this week' : age === 1 ? 'a week ago' : age + ' weeks ago'}: ${S.intel[k].what.map(whatText).join(', ')}.</p>`;
    }
    const here = S.elves.filter(x => x.pos === k && !x.wounded);
    if (here.length)
      h += `<div class="fr-roster">${here.map(x => `<button class="fr-elf${x.id === ui.elf ? ' on' : ''}" data-id="${x.id}" type="button"><span>${F.ROLES[x.role].icon}</span> ${esc(x.name)}${x.task ? ` <small>${esc(x.task.label || x.task.t)}</small>` : ''}</button>`).join('')}</div>`;
    const hurt = k === F.HOME ? S.elves.filter(x => x.wounded) : [];
    if (hurt.length)
      h += `<p class="fr-note">Resting: ${hurt.map(x => esc(x.name) + ' (' + x.wounded + ' wk)').join(', ')}</p>`;
    return h;
  }
  function whatText(w) {
    if (w.t === 'warren') return `🕳 A goblin warren, about ${w.n}${w.fetish ? ' (a shaman’s fetish)' : ''}`;
    if (w.t === 'herd') return `🦌 Deer, ${w.n}`;
    if (w.t === 'gob') return `👺 ${w.n} goblins on the move`;
    if (w.t === 'varg') return `🐺 A Varg pack of ${w.n}`;
    if (w.t === 'orc')
      return `👹 ${w.n} orcs${w.gobs ? ' and ' + w.gobs + ' goblins' : ''}${w.camp ? ', camped' : ''}${w.totem ? ', a war-totem' : ''}${w.drums ? ', drums beating' : ''}${w.march ? ', MARCHING' : ''}${w.leave ? ', leaving' : ''}`;
    return w.t;
  }
  function dimMoves(k) {
    return F.bandsAt(S, k).length || F.warrenAt(S, k) || F.herdAt(S, k);
  }
  function wirePanel() {
    const p = $('fr-panel');
    p.querySelectorAll('[data-id]').forEach(
      b => (b.onclick = () => selectElf(S.elves.find(x => x.id === b.dataset.id)))
    );
    p.querySelectorAll('[data-task]').forEach(
      b =>
        (b.onclick = () => {
          const e = S.elves.find(x => x.id === ui.elf);
          const i = +b.dataset.task;
          F.setTask(S, e.id, i < 0 ? null : F.tasksFor(S, e)[i]);
          save();
          render();
        })
    );
    if ($('fr-hold'))
      $('fr-hold').onclick = () => {
        const e = S.elves.find(x => x.id === ui.elf);
        if (!e) return;
        const on = !e.hold;
        const err = F.hold(S, e.id, on);
        if (err) toast(err);
        save();
        if (on) ui.elf = null; // it has its orders: let go of it
        render();
      };
    if ($('fr-desel'))
      $('fr-desel').onclick = () => {
        ui.elf = null;
        render();
      };
    if ($('fr-wait'))
      $('fr-wait').onclick = () => {
        S.sylWait = true;
        save();
        render();
      };
  }

  // ── The map ──────────────────────────────────────────────────────────
  let cw = 0,
    ch = 0,
    dpr = 1;
  function fitCanvas() {
    const m = $('fr-map'),
      cv = $('fr-cv');
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = m.clientWidth;
    ch = m.clientHeight;
    cv.width = cw * dpr;
    cv.height = ch * dpr;
    cv.style.width = cw + 'px';
    cv.style.height = ch + 'px';
  }
  function fitSize() {
    const R = F.R;
    return Math.min(cw / (Math.sqrt(3) * (2 * R + 1) + 1), ch / (1.5 * (2 * R) + 2.2));
  }
  function hexSize() {
    return fitSize() * view.zoom;
  }
  // zoomed right in, one hex fills the map (a hex is sqrt(3)·s wide and 2·s tall)
  function maxZoom() {
    const f = fitSize();
    return f > 0 ? Math.max(3.5, Math.min(cw / Math.sqrt(3), ch / 2) / f) : 3.5;
  }
  function hexXY(k) {
    const [q, r] = F.unkey(k),
      s = hexSize();
    return [cw / 2 + view.ox + s * Math.sqrt(3) * (q + r / 2), ch / 2 + view.oy + s * 1.5 * r];
  }
  function pixToHex(x, y) {
    const s = hexSize();
    const px = (x - cw / 2 - view.ox) / s,
      py = (y - ch / 2 - view.oy) / s;
    let q = (Math.sqrt(3) / 3) * px - py / 3,
      r = (2 / 3) * py;
    let x3 = q,
      z3 = r,
      y3 = -x3 - z3;
    let rx = Math.round(x3),
      ry = Math.round(y3),
      rz = Math.round(z3);
    const dx = Math.abs(rx - x3),
      dy = Math.abs(ry - y3),
      dz = Math.abs(rz - z3);
    if (dx > dy && dx > dz) rx = -ry - rz;
    else if (dy > dz) ry = -rx - rz;
    else rz = -rx - ry;
    const k = F.key(rx, rz);
    return S.hexes[k] ? k : null;
  }
  function zoomBy(f, x, y) {
    const z = Math.max(1, Math.min(maxZoom(), view.zoom * f));
    const fx = x == null ? cw / 2 : x,
      fy = y == null ? ch / 2 : y;
    const r = z / view.zoom;
    view.ox = (view.ox + cw / 2 - fx) * r - (cw / 2 - fx);
    view.oy = (view.oy + ch / 2 - fy) * r - (ch / 2 - fy);
    view.zoom = z;
    clampView();
    draw();
  }
  function clampView() {
    const R = F.R,
      s = hexSize(),
      lim = Math.max((view.zoom - 1) * Math.max(cw, ch) * 0.6, Math.sqrt(3) * R * s);
    view.ox = Math.max(-lim, Math.min(lim, view.ox));
    view.oy = Math.max(-lim, Math.min(lim, view.oy));
    if (view.zoom <= 1) {
      view.ox = 0;
      view.oy = 0;
    }
  }
  function centreOn(k) {
    if (view.zoom <= 1) return;
    const [x, y] = hexXY(k);
    view.ox += cw / 2 - x;
    view.oy += ch / 2 - y;
    clampView();
  }
  const ptrs = new Map();
  let drag = null;
  function pDown(e) {
    $('fr-cv').setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    drag = {
      x: e.offsetX,
      y: e.offsetY,
      ox: view.ox,
      oy: view.oy,
      moved: false,
      pinch: ptrs.size === 2 ? pinchD() : 0,
      z: view.zoom
    };
  }
  function pinchD() {
    const [a, b] = [...ptrs.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function pMove(e) {
    if (!ptrs.has(e.pointerId) || !drag) return;
    ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (ptrs.size === 2 && drag.pinch) {
      const z = (drag.z * pinchD()) / drag.pinch;
      zoomBy(z / view.zoom);
      drag.moved = true;
      return;
    }
    const dx = e.offsetX - drag.x,
      dy = e.offsetY - drag.y;
    if (Math.hypot(dx, dy) > 7) drag.moved = true;
    if (drag.moved && view.zoom > 1) {
      view.ox = drag.ox + dx;
      view.oy = drag.oy + dy;
      clampView();
      draw();
    }
  }
  function pUp(e) {
    const d = drag;
    ptrs.delete(e.pointerId);
    if (ptrs.size) return;
    drag = null;
    if (d && !d.moved) tap(e.offsetX, e.offsetY);
  }
  // signs heard only from a direction: a badge at the map's edge that way (signs from the same way sit side by side)
  const BADGE_R = 15,
    BADGE_IN = 26;
  function dirBadges() {
    const out = [],
      by = {};
    for (const sg of S.signs) if (!sg.k && sg.dir != null) (by[sg.dir] = by[sg.dir] || []).push(sg);
    for (const d in by) {
      const a = (-Math.PI / 3) * d,
        ca = Math.cos(a),
        sa = Math.sin(a);
      const hw = cw / 2 - BADGE_IN,
        hh = ch / 2 - BADGE_IN,
        t = Math.min(
          Math.abs(ca) > 1e-6 ? hw / Math.abs(ca) : 1e9,
          Math.abs(sa) > 1e-6 ? hh / Math.abs(sa) : 1e9
        );
      const cx = cw / 2 + ca * t,
        cy = ch / 2 + sa * t,
        list = by[d];
      // spread along the edge they sit on
      const alongX = Math.abs(cy - BADGE_IN) < 1 || Math.abs(cy - (ch - BADGE_IN)) < 1;
      list.forEach((sg, i) => {
        const off = (i - (list.length - 1) / 2) * (BADGE_R * 2 + 6);
        let x = cx + (alongX ? off : 0),
          y = cy + (alongX ? 0 : off);
        x = Math.max(BADGE_IN, Math.min(cw - BADGE_IN, x));
        y = Math.max(BADGE_IN, Math.min(ch - BADGE_IN, y));
        out.push({ x, y, a, sg });
      });
    }
    return out;
  }
  function tap(x, y) {
    // an elf with a task stays put: tapping another hex just lets go of it (pick 'No task' to move)
    // a sign's badge: say what it is
    if (S) {
      const b = dirBadges().find(b => Math.hypot(b.x - x, b.y - y) <= BADGE_R + 8);
      if (b) {
        toast(`${SIGN_ICON[b.sg.kind] || ''} ${signText(b.sg)}`);
        return;
      }
    }
    const k = pixToHex(x, y);
    if (!k || !S || S.over) return;
    if (ui.spell) {
      const err = F.cast(S, ui.spell, k, ui.ring);
      if (err) toast(err);
      else {
        sfx('spell_' + ui.spell);
        ui.spell = null;
        save();
        ui.sel = k;
      }
      render();
      return;
    }
    const e = ui.elf && S.elves.find(x => x.id === ui.elf);
    if (e && e.role !== 'sylvara' && !e.wounded && !e.moved && !e.hold && !e.task && k !== e.pos) {
      const err = F.canMove(S, e, k);
      if (!err) {
        F.move(S, e.id, k);
        ui.sel = k;
        save();
        render();
        return;
      }
    }
    ui.sel = k;
    // tapping a hex with one of your elves in it picks the first if none is picked
    if (!e) {
      const here = S.elves.filter(x => x.pos === k && !x.wounded && x.role !== 'sylvara');
      if (here.length === 1) {
        ui.elf = here[0].id;
      }
    } else if (k !== e.pos) ui.elf = null;
    render();
  }

  function loop() {
    cancelAnimationFrame(raf);
    const f = () => {
      if (!isOpen()) return;
      draw();
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }
  function hexPath(c, x, y, s) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      c.lineTo(x + s * Math.cos(a), y + s * Math.sin(a));
    }
    c.closePath();
  }
  function hash(k, n) {
    let h = 2166136261;
    const s = k + ':' + n;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967296;
  }
  function draw() {
    if (!S || !cw) return;
    const c = $('fr-cv').getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#0d1a10';
    c.fillRect(0, 0, cw, ch);
    const s = hexSize(),
      T = performance.now();
    const e = ui.elf && S.elves.find(x => x.id === ui.elf);
    const reach =
      e && !e.moved && !e.hold && !e.task && !e.wounded && e.role !== 'sylvara'
        ? F.reachable(S, e.pos, F.ROLES[e.role].move)
        : null;
    for (const k in S.hexes) {
      const hx = S.hexes[k],
        [x, y] = hexXY(k);
      if (x < -s || y < -s || x > cw + s || y > ch + s) continue;
      const tile = hexArt(hx);
      if (tile) c.drawImage(tile, x - (Math.sqrt(3) / 2) * s, y - s, Math.sqrt(3) * s, 2 * s);
      else {
        hexPath(c, x, y, s * 0.98);
        c.fillStyle = hx.burnt ? '#2d2a26' : hx.felled ? '#6b5233' : TCOL[hx.t];
        c.fill();
      }
      terrainMarks(c, k, hx, x, y, s, !!tile);
      // fog
      const v = S.vis[k];
      if (v !== 'clear') {
        hexPath(c, x, y, s * 0.98);
        c.fillStyle = v === 'dim' ? 'rgba(5,12,8,0.32)' : 'rgba(5,12,8,0.6)';
        c.fill();
      }
      if (k === S.mist) {
        hexPath(c, x, y, s * 0.98);
        c.fillStyle = 'rgba(200,210,220,0.35)';
        c.fill();
      }
      if (hx.thicket) {
        hexPath(c, x, y, s * 0.86);
        c.setLineDash([3, 3]);
        c.strokeStyle = hx.warded ? '#9fe8a0' : '#5aa04a';
        c.lineWidth = 2.5;
        c.stroke();
        c.setLineDash([]);
      }
      if (hx.fire) {
        hexPath(c, x, y, s * 0.9);
        c.fillStyle = `rgba(255,${100 + 60 * Math.sin(T / 120)},20,0.45)`;
        c.fill();
      }
      if (reach && reach[k] != null && k !== e.pos) {
        hexPath(c, x, y, s * 0.9);
        c.strokeStyle = 'rgba(255,236,150,0.85)';
        c.lineWidth = 2;
        c.stroke();
      }
      hexPath(c, x, y, s * 0.98);
      c.strokeStyle = 'rgba(0,0,0,0.35)';
      c.lineWidth = 1;
      c.stroke();
    }
    // Sylvara's way to her next tree
    const sy = F.syl(S);
    if (sy && !sy.wounded) {
      const next = S.trees
        .filter(t => !t.done && !t.dead)
        .sort((a, b) => F.dist(a.k, sy.pos) - F.dist(b.k, sy.pos))[0];
      if (next && next.k !== sy.pos) {
        const p = F.path(S, sy.pos, next.k);
        if (p) {
          c.beginPath();
          p.forEach((k, i) => {
            const [x, y] = hexXY(k);
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          });
          c.setLineDash([5, 5]);
          c.strokeStyle = 'rgba(140,255,170,0.7)';
          c.lineWidth = 2;
          c.stroke();
          c.setLineDash([]);
        }
      }
    }
    for (const k in S.hexes) drawContents(c, k, s, T);
    // signs
    for (const sg of S.signs) {
      if (sg.k) {
        const [x, y] = hexXY(sg.k);
        const p = 0.5 + 0.5 * Math.sin(T / 300);
        c.beginPath();
        c.arc(x, y, s * (0.55 + 0.15 * p), 0, 7);
        c.strokeStyle = `rgba(255,220,120,${0.35 + 0.4 * p})`;
        c.lineWidth = 2;
        c.stroke();
        emoji(c, SIGN_ICON[sg.kind], x + s * 0.45, y - s * 0.45, s * 0.42);
      }
    }
    for (const b of dirBadges()) {
      const { x, y, a, sg } = b,
        war = sg.kind === 'warhost' || sg.kind === 'waaagh',
        col = war ? '#ff5544' : '#e8c872';
      // an arrow on the outer side, pointing the way the sign came from
      const ax = x + Math.cos(a) * BADGE_R,
        ay = y + Math.sin(a) * BADGE_R,
        px = -Math.sin(a),
        py = Math.cos(a);
      c.beginPath();
      c.moveTo(ax + Math.cos(a) * 7, ay + Math.sin(a) * 7);
      c.lineTo(ax + px * 6, ay + py * 6);
      c.lineTo(ax - px * 6, ay - py * 6);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.beginPath();
      c.arc(x, y, BADGE_R, 0, 7);
      c.fillStyle = 'rgba(30,20,10,0.8)';
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.stroke();
      emoji(c, SIGN_ICON[sg.kind], x, y, 16);
    }
    // the selected hex
    if (ui.sel) {
      const [x, y] = hexXY(ui.sel);
      hexPath(c, x, y, s * 0.98);
      c.strokeStyle = '#ffe58a';
      c.lineWidth = 3;
      c.stroke();
    }
  }
  function terrainMarks(c, k, hx, x, y, s, tiled) {
    const r = n => hash(k, n);
    c.save();
    if (tiled) {
      // the tile shows the ground; only what changes over the year goes on top
      if (hx.tree != null) {
        const t = S.trees[hx.tree];
        c.beginPath();
        c.arc(x, y, s * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (t.done ? 1 : t.tended / F.TEND));
        c.strokeStyle = t.dead ? '#888' : t.done ? '#ffd76a' : '#8cffaa';
        c.lineWidth = 3;
        c.stroke();
      }
      if (hx.talan && hx.build) {
        c.setLineDash([4, 3]);
        c.strokeStyle = '#e0b070';
        c.lineWidth = 2;
        c.strokeRect(x - s * 0.18, y - s * 0.85, s * 0.36, s * 0.3);
        c.setLineDash([]);
      }
      c.restore();
      return;
    }
    if (hx.felled || hx.burnt) {
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x + (r(i) - 0.5) * s * 1.1, y + (r(i + 9) - 0.5) * s * 1.0, s * 0.08, 0, 7);
        c.fillStyle = hx.burnt ? '#151311' : '#a5845a';
        c.fill();
      }
    } else if (hx.t === 'wood' || hx.t === 'old' || hx.t === 'hill') {
      const n = hx.t === 'old' ? 7 : hx.t === 'hill' ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const tx = x + (r(i) - 0.5) * s * 1.15,
          ty = y + (r(i + 9) - 0.5) * s * 1.0;
        c.beginPath();
        c.arc(tx, ty, s * (hx.t === 'old' ? 0.2 : 0.16), 0, 7);
        c.fillStyle = hx.t === 'old' ? '#0f3018' : '#1e4f26';
        c.fill();
      }
      if (hx.t === 'hill') {
        c.beginPath();
        c.arc(x, y + s * 0.35, s * 0.55, Math.PI * 1.1, Math.PI * 1.9);
        c.strokeStyle = '#3e4a1e';
        c.lineWidth = 2;
        c.stroke();
      }
    } else if (hx.t === 'glade') {
      c.strokeStyle = '#5d8a3a';
      c.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const tx = x + (r(i) - 0.5) * s,
          ty = y + (r(i + 5) - 0.5) * s * 0.8;
        c.beginPath();
        c.moveTo(tx, ty);
        c.lineTo(tx + 2, ty - 5);
        c.stroke();
      }
    } else if (hx.t === 'marsh') {
      c.strokeStyle = '#76b3c0';
      c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const ty = y + (i - 1) * s * 0.3;
        c.beginPath();
        c.moveTo(x - s * 0.4, ty);
        c.quadraticCurveTo(x, ty - 4, x + s * 0.4, ty);
        c.stroke();
      }
    } else if (hx.t === 'crag') {
      c.fillStyle = '#55504a';
      for (let i = 0; i < 3; i++) {
        const tx = x + (r(i) - 0.5) * s,
          ty = y + (r(i + 3) - 0.4) * s * 0.7;
        c.beginPath();
        c.moveTo(tx - s * 0.18, ty + s * 0.15);
        c.lineTo(tx, ty - s * 0.22);
        c.lineTo(tx + s * 0.18, ty + s * 0.15);
        c.fill();
      }
    } else if (hx.t === 'lake') {
      c.strokeStyle = 'rgba(200,230,255,0.4)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - s * 0.3, y);
      c.lineTo(x + s * 0.1, y);
      c.stroke();
    }
    if (hx.t === 'home') {
      emoji(c, '🏰', x, y, s * 0.9);
    }
    if (hx.hamlet) {
      emoji(c, '🏡', x, y - s * 0.1, s * 0.7);
    }
    if (hx.tree != null) {
      const t = S.trees[hx.tree];
      emoji(c, t.dead ? '🪵' : '🌳', x, y - s * 0.05, s * 0.85);
      c.beginPath();
      c.arc(x, y, s * 0.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (t.done ? 1 : t.tended / F.TEND));
      c.strokeStyle = t.dead ? '#888' : t.done ? '#ffd76a' : '#8cffaa';
      c.lineWidth = 3;
      c.stroke();
    }
    if (hx.talan && hx.t !== 'home') {
      c.fillStyle = hx.build ? 'rgba(160,110,60,0.5)' : '#8a5a2b';
      c.fillRect(x - s * 0.12, y - s * 0.85, s * 0.24, s * 0.3);
      c.fillRect(x - s * 0.2, y - s * 0.9, s * 0.4, s * 0.08);
    }
    c.restore();
  }
  function emoji(c, t, x, y, size) {
    c.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }
  function token(c, icon, x, y, r, col, n, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(0,0,0,0.6)';
    c.stroke();
    emoji(c, icon, x, y + 1, r * 1.25);
    if (n != null) {
      c.font = `bold ${Math.round(r * 0.85)}px sans-serif`;
      c.fillStyle = '#fff';
      c.strokeStyle = '#000';
      c.lineWidth = 3;
      c.strokeText(n, x + r * 0.75, y + r * 0.7);
      c.fillText(n, x + r * 0.75, y + r * 0.7);
    }
    c.restore();
  }
  // a figure standing on a little round base, feet at the base's middle; n is a count badge
  // an elf has its orders for the week once it has moved or been given a task (Sylvara keeps her own counsel)
  function hasActed(e) {
    return e.role === 'sylvara' || e.wounded || e.moved || e.hold || !!e.task;
  }
  function figure(c, img, x, y, r, col, n, alpha, base) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    const fy = y + r * 0.55;
    if (base !== false) {
      c.beginPath();
      c.ellipse(x, fy, r * 0.95, r * 0.36, 0, 0, 7);
      c.fillStyle = col;
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = 'rgba(0,0,0,0.65)';
      c.stroke();
    }
    const h = r * 2.6,
      w = (h * img.width) / img.height;
    c.drawImage(img, x - w / 2, fy - h * 0.97, w, h);
    if (n != null) {
      c.font = `bold ${Math.round(r * 0.85)}px sans-serif`;
      c.fillStyle = '#fff';
      c.strokeStyle = '#000';
      c.lineWidth = 3;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.strokeText(n, x + r * 0.85, fy - r * 0.1);
      c.fillText(n, x + r * 0.85, fy - r * 0.1);
    }
    c.restore();
  }
  // zoomed out (the whole wood on screen): the map is an overview, with plain icons for your elves,
  // sentry posts and what's seen; zoom in to see the figures and give orders
  const OVERVIEW_ZOOM = 1.35;
  function overview() {
    return view.zoom < OVERVIEW_ZOOM;
  }
  const ELF_RANK = { wizard: 0, sylvara: 1, talon: 2, seer: 3, guild: 4, charm: 5 };
  function elfCol(role) {
    return role === 'sylvara' ? '#2e9a55' : role === 'wizard' ? '#5b3c99' : '#c9a84c';
  }
  function drawOverview(c, k, s, T) {
    const [x, y] = hexXY(k),
      hx = S.hexes[k],
      v = S.vis[k];
    // a sentry post: a tower badge at the top of the hex
    if (hx.talan && hx.t !== 'home') {
      const r = Math.max(6, s * 0.24),
        tx = x,
        ty = y - s * 0.6;
      c.save();
      c.globalAlpha = hx.build ? 0.6 : 1;
      c.beginPath();
      c.arc(tx, ty, r, 0, 7);
      c.fillStyle = '#3b2814';
      c.fill();
      if (hx.build) c.setLineDash([3, 2]);
      c.strokeStyle = '#e0b070';
      c.lineWidth = 1.5;
      c.stroke();
      c.setLineDash([]);
      emoji(c, '\u{1F5FC}', tx, ty + 1, r * 1.25);
      c.restore();
    }
    // the wild: seen now, or remembered (faded), as small tokens either side
    let what = null,
      alpha = 1;
    if (v === 'clear') what = (S.intel[k] && S.intel[k].what) || [];
    else if (S.intel[k] && S.intel[k].what.length) {
      what = S.intel[k].what;
      alpha = Math.max(0.3, 0.6 - 0.06 * (S.turn - S.intel[k].turn));
    }
    if (what && what.length) {
      const r = Math.max(5, s * 0.2);
      what.slice(0, 2).forEach((w, i) => {
        const col =
          w.t === 'orc'
            ? w.march
              ? '#c0241b'
              : '#7a2a1f'
            : w.t === 'varg'
              ? '#5c5a6e'
              : w.t === 'herd'
                ? '#8a6a3a'
                : '#4d5a20';
        const icon = w.t === 'warren' ? TOKEN.warren : TOKEN[w.t] || '?';
        token(c, icon, x + (i ? 0.5 : -0.5) * s, y - s * 0.2, r, col, null, alpha);
        if (w.t === 'orc' && w.drums && alpha === 1) {
          c.beginPath();
          c.arc(x + (i ? 0.5 : -0.5) * s, y - s * 0.2, r * (1.3 + 0.15 * Math.sin(T / 150)), 0, 7);
          c.strokeStyle = '#ff4433';
          c.lineWidth = 2;
          c.stroke();
        }
      });
    } else if (v === 'dim' && dimMoves(k)) emoji(c, '\u2754', x, y - s * 0.05, s * 0.45);
    // your elves: one badge for the hex, the most important elf's icon, a count if more than one
    const elves = S.elves
      .filter(e => e.pos === k && !e.wounded)
      .sort((a, b) => (ELF_RANK[a.role] ?? 9) - (ELF_RANK[b.role] ?? 9));
    if (!elves.length) return;
    const top = elves[0],
      r = Math.max(9, s * 0.42),
      ex = x,
      ey = y + s * 0.25;
    const mine = elves.filter(e => e.role !== 'sylvara');
    const done = !S.over && mine.length && mine.every(hasActed);
    c.save();
    c.beginPath();
    c.arc(ex, ey, r, 0, 7);
    c.fillStyle = elfCol(top.role);
    c.fill();
    if (done) {
      // every elf here has its orders: the badge darkens (still easy to see)
      c.fillStyle = 'rgba(0,0,0,0.4)';
      c.fill();
    }
    c.lineWidth = 2;
    c.strokeStyle = elves.some(e => e.id === ui.elf) ? '#fff' : '#000';
    c.stroke();
    emoji(c, F.ROLES[top.role].icon, ex, ey + 1, r * 1.2);
    // still has orders to give this week: a gold pip
    if (!done && mine.some(e => !hasActed(e)) && !S.over) {
      c.beginPath();
      c.arc(ex - r * 0.8, ey - r * 0.8, Math.max(2.5, r * 0.25), 0, 7);
      c.fillStyle = '#ffe27a';
      c.fill();
      c.strokeStyle = '#000';
      c.lineWidth = 1;
      c.stroke();
    }
    if (elves.length > 1) {
      const n = String(elves.length);
      c.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.strokeStyle = '#000';
      c.lineWidth = 3;
      c.strokeText(n, ex + r * 0.85, ey + r * 0.65);
      c.fillText(n, ex + r * 0.85, ey + r * 0.65);
    }
    c.restore();
  }
  function drawContents(c, k, s, T) {
    if (overview()) return drawOverview(c, k, s, T);
    const [x, y] = hexXY(k),
      v = S.vis[k],
      r = Math.max(7, s * 0.27);
    const slots = [
      [-0.42, 0.3],
      [0.42, 0.3],
      [0, -0.45],
      [-0.42, -0.15],
      [0.42, -0.15],
      [0, 0.5]
    ];
    let i = 0;
    const put = () => {
      const p = slots[i++ % slots.length];
      return [x + p[0] * s, y + p[1] * s];
    };
    // the wild: seen now, or remembered, faded
    let what = null,
      alpha = 1;
    if (v === 'clear') what = (S.intel[k] && S.intel[k].what) || [];
    else if (S.intel[k] && S.intel[k].what.length) {
      what = S.intel[k].what;
      alpha = Math.max(0.25, 0.6 - 0.06 * (S.turn - S.intel[k].turn));
    }
    if (what)
      for (const w of what) {
        const [tx, ty] = put();
        const col =
          w.t === 'orc'
            ? w.march
              ? '#c0241b'
              : '#7a2a1f'
            : w.t === 'varg'
              ? '#5c5a6e'
              : w.t === 'herd'
                ? '#8a6a3a'
                : '#4d5a20';
        const img = tokArt(w.t === 'warren' ? (w.fetish ? 'shaman' : 'goblin') : WILD_ART[w.t]);
        const n = w.t === 'orc' && w.gobs ? w.n + '+' : w.n;
        if (img) {
          if (w.t === 'orc' && w.totem) {
            const tt = tokArt('totem');
            if (tt) figure(c, tt, tx - r * 1.05, ty - r * 0.2, r * 0.85, col, null, alpha, false);
          }
          figure(c, img, tx, ty, r, w.t === 'warren' ? '#3a2a14' : col, n, alpha);
        } else token(c, TOKEN[w.t] || '?', tx, ty, r, col, n, alpha);
        if (w.t === 'orc' && w.drums && alpha === 1) {
          c.beginPath();
          c.ellipse(
            tx,
            ty + r * 0.55,
            r * (1.25 + 0.2 * Math.sin(T / 150)),
            r * (0.5 + 0.08 * Math.sin(T / 150)),
            0,
            0,
            7
          );
          c.strokeStyle = '#ff4433';
          c.lineWidth = 2;
          c.stroke();
        }
      }
    if (v === 'dim' && dimMoves(k)) {
      emoji(c, '❔', x, y, s * 0.55);
    }
    // your elves
    const elves = S.elves.filter(e => e.pos === k && !e.wounded);
    for (const e of elves) {
      const [tx, ty] = put();
      const col = e.role === 'sylvara' ? '#2e9a55' : e.role === 'wizard' ? '#5b3c99' : '#c9a84c';
      const img = elfArt(e),
        rr = e.role === 'sylvara' || e.role === 'wizard' ? r * 1.15 : r;
      const a = e.role !== 'sylvara' && hasActed(e) && !S.over ? 0.5 : 1; // dimmed once it has its orders
      if (img) figure(c, img, tx, ty, rr, col, null, a);
      else token(c, F.ROLES[e.role].icon, tx, ty, rr, col, null, a);
      if (e.id === ui.elf) {
        c.beginPath();
        c.ellipse(tx, ty + rr * 0.55, rr * 1.2, rr * 0.48, 0, 0, 7);
        c.strokeStyle = '#fff';
        c.lineWidth = 2;
        c.stroke();
      }
      if (e.task && e.task.t === 'attack') {
        emoji(c, '⚔', tx + r, ty - r, r);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const b = $('btn-forest');
    if (b) b.addEventListener('click', open);
  });
  window.Forest = { open, close, duelSpec, isOpen, _peek: () => ({ S, ui, view, ctx }) }; // _peek: for tests
})();
