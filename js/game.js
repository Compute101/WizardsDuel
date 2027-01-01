// ── CONSTANTS ──────────────────────────────────────────────
const MAX_MANA = 20;

// ── BUFF TILE-MATCH GLYPH SETS ──────────────────────────────
// 4 glyphs (indices into ALPHABET) per buff spell — thematic choices
const BUFF_TILE_GLYPHS = {
  shield: [4, 8, 10, 11], // Ω ⊕ θ Φ — arch, binding, crystal, polar axis
  foresight: [5, 7, 6, 1], // ∞ ✸ ☽ Δ — eternity, radiance, crescent, clarity
  flameshield: [0, 4, 7, 8], // ϟ Ω ✸ ⊕ — bolt, arch, burst, solar ward
  frostarmor: [10, 11, 2, 6], // θ Φ ∇ ☽ — crystal, axis, cold descent, frost moon
  stoneskin: [1, 2, 3, 8], // Δ ∇ Ψ ⊕ — stone layers, fork, binding
  airward: [1, 0, 7, 11], // Δ ϟ ✸ Φ — rising, gust, burst, axis
  waterward: [2, 5, 4, 11], // ∇ ∞ Ω Φ — descent, flow, depths, tide
  warpaint: [0, 3, 9, 7] // ϟ Ψ ⊗ ✸ — bolt, trident, X-slash, burst
};

// ── CHARACTER DEFINITIONS (loaded from characters.json) ───────
let CHAR_DEFS = {};
// Non-wizard fighters (fighters.json): Encounter mode only. They never show on the character screen.
let FIGHTER_DEFS = {};
function defOf(key) {
  return CHAR_DEFS[key] || FIGHTER_DEFS[key];
}
// a small face for the HUD: portraits/small/<key>.jpg, or a made wizard's own (Explore's hero carries `face`)
function faceSrc(key) {
  const d = defOf(key);
  return (d && d.face) || 'portraits/small/' + key + '.jpg';
}
// a seat's face: its own cfg.face (a fat Bulldog) before its character's
function seatFace(w) {
  const c = seatCfg(w);
  return (c && c.face) || faceSrc(seatKey(w));
}
let p1Key = 'eldrin',
  p2Key = 'mal';
let p1Cfg, p2Cfg;

// One-line pitch on the character detail screen (stats come from characters.json)
const CHAR_FLAVOUR = {
  eldrin: 'Outlast your foe with arcane endurance. Your Seal Ward binds every layer of your wards at once.',
  mal: 'Strike hard. Strike first. No mercy.',
  sylvara: "Sustain and control with nature's power.",
  aurelia: 'Bend time — foresee attacks and drain your foe.',
  gnash: 'Blood and bone. No magic — just fury.',
  cinder: 'Roll the dice. Fan the flames. Win big or burn together.',
  skadi: 'Glacial patience. Frozen fury. Every strike against her has a price.',
  zakkit: 'Hoard the warpstorm, then unleash it all at once. Let the fool-things come to you, yes-yes.',
  mary: 'Faith is the only shield that never breaks.',
  mordant: "The hex is already written. You just haven't felt it yet.",
  ponder: "Young but fierce — vanish from sight and plunder your foe's magic.",
  durin: 'The mountain endures. Outlast every spell — stone by stone.',
  weizan: 'Build blades slowly. Release all at once. Dispel kills your investment — protect it.',
  gretch:
    "Infect and drain. The Bone Totem heals you every round and soaks hits until it is smashed — Dispels can't touch it.",
  valdris:
    "On guard his skeletons stand braced in front of him and soak your damage; on the attack they strike every round. Dispels can't touch them, so batter through — or aim a strike at one. Cleanse Soul Tithe first, or each skeleton you kill costs you mana.",
  mirel: 'Simulacra strike every round until dispelled. Bewitch turns the next strike against its caster.',
  thessaly:
    'Enthral calls their next move — guess right and it is lost, its mana yours. Spellbind taxes their favourite move — strike her over and over, and it is your strikes that cost more. Weave wards her, then turns strikes into mana denial.',
  korvath:
    'A dragon-bonded sorcerer who endures and burns. Save Ancient Wrath for the killing blow — you only get one.',
  fizzwick:
    'A goblin alchemist whose kit is a gamble — Caustic Bomb wears them down, Volatile Tonic patches you up or arms your next hit, and Unstable Concoction can swing wildly either way.',
  daveron:
    "A necromancer guarded by a few elite graveguard. They soak your damage and dispels can't touch them, so batter through — and dispel Danse Macabre before it makes them deadly. Meditating won't escape Curse of the Years — cleanse it.",
  frederick:
    'A furious dark battle-wizard who lives to deal damage, and blasts straight through wards. Doom Bolt and Blue Fire each get part of their damage around a ward. Infernal Gate teleports him: whatever you aimed at him fizzles, and he comes out behind you in Infernal Mantle, ready to strike straight through your ward. Dispel the Mantle before he does.',
  nerissa:
    'A sea elf who fights alongside Fathom, her shark familiar, swimming through the air. Fathom circles her, takes the blows meant for her and bites every round; Blood in the Water sets him on you, and Undertow drags you under so you cannot ward.',
  nyxara:
    'A void sorceress whose damage scales with what remains — Gravity Well and Event Horizon hit hardest early and taper off as HP drops, while Singularity grinds them down over time.'
};

// ── DIFFICULTY ─────────────────────────────────────────────
let diffName = 'normal';
let aiDifficulty = 'normal';

// ── ARCADE ─────────────────────────────────────────────────
const ARCADE_BOSSES = ['gnash', 'zakkit', 'mal', 'mordant']; // fixed final-4 in arcade mode
let tournamentQueue = []; // ordered opponent keys
let tournamentIndex = 0; // index of current opponent in queue

// ── STATE ──────────────────────────────────────────────────
let gs = {},
  aiTid = null;
let bW = 0,
  bH = 0;
let mazeRAF = null,
  mazeTid = null;
let retryCountdownId = null;

// ── 2 PLAYER MODE ─────────────────────────────────────────
let twoPlayerMode = false;
// 3–4 wizard duels on one device: multiSetup is chosen on the setup screen, multiPicks on the character screen
let multiMode = false,
  multiPicks = [];
// aiPick 'random': AI seats get a random wizard (none picked twice); 'choose': the player picks them too
const multiSetup = { n: 4, format: 'ffa', human: [true, true, false, false], aiPick: 'random' };
let twoPlayerPhase = 1; // 1=p1 picking, 2=p2 picking
let matchRound = 0;
let p1MatchWins = 0,
  p2MatchWins = 0;

// ── SIMULTANEOUS TURNS ────────────────────────────────────
// Seats in pick order. Everything round-based (picking, reveal, ticks, resolution)
// iterates this list so 3–4 player duels only need more seats here.
const PLAYERS = ['p1', 'p2'];
// A 3–4 seat duel: [{who,key,team}]. null = the usual two seats from the p1 / p2 picks.
// Seats sharing a team are allies; with no team every seat fights alone (free-for-all).
let seatSetup = null;
function setupSeats(list) {
  seatSetup = list ? list.map((st, i) => Object.assign({ who: 'p' + (i + 1) }, st)) : null;
  PLAYERS.length = 0;
  (seatSetup || [{ who: 'p1' }, { who: 'p2' }]).forEach(st => PLAYERS.push(st.who));
}
let _rng = Math.random; // replaceable RNG for deterministic replay
let deferWinCheck = false; // suppress checkWin during double-KO resolution
let pendingWin = null; // {won} accumulated during deferred win check

// ── TRAINING MODE ──────────────────────────────────────────
let trainingMode = false;
let trainingAI = true;
let trainingPickPhase = null; // 'p1' or 'p2' — which side is being chosen

function newSeat(cfg, key) {
  return {
    key,
    cfg,
    hp: cfg.hp,
    maxHp: cfg.hp,
    mana: cfg.tracks ? SPELLJACK.mana : ELEM_START_MANA,
    shield: 0,
    shieldHp: 0,
    shieldType: null,
    wardRetaliate: 0,
    wardSig: null, // ward (shield = rounds left)
    wardInner: [], // layered wards beneath the outer one, innermost first: {hp,type,retaliate,sig,sealed}
    wardSealed: false, // the outer ward's seal (WARD_RULES.seals)
    wardStats: { raised: 0, boosted: 0, layered: 0, peak: 0, sealed: 0, sealsBroken: 0 }, // for the balance sim
    effects: [],
    usedSig: {},
    lastElem: null,
    catCounts: {},
    lastLockedRound: null,
    lastRoundLoss: 0,
    blades: 0,
    skeletons: [],
    simulacra: []
  }; // minion counts mirrored for drawWiz
}
function newState() {
  gs = {
    round: 1,
    myTurn: true,
    busy: false,
    p1anim: 'idle',
    p2anim: 'idle',
    p1xOff: 0,
    p2xOff: 0,
    parts: [],
    floats: [],
    projs: [],
    beams: [],
    manaBurnFires: [],
    shadowCircles: [],
    darkRituals: [],
    wardUnravels: [],
    siphons: [],
    fireballs: [],
    explosions: [],
    iceCrystals: [],
    iceShards: [],
    boulders: [],
    storms: [],
    counterArcs: [],
    quake: null,
    pending: {}, // who → committed action {type:'el',cat,elem,tier,sig?,self?,target,ok}, hidden until reveal
    turnPlayer: 'p1',
    lastAnimEnd: 0
  };
  const seats = seatSetup || [
    { who: 'p1', cfg: p1Cfg, key: p1Key },
    { who: 'p2', cfg: p2Cfg, key: p2Key }
  ];
  seats.forEach(st => {
    gs[st.who] = newSeat(st.cfg || defOf(st.key), st.key);
    gs[st.who].team = st.team || st.who;
    if (st.hp != null) gs[st.who].hp = Math.max(1, Math.min(gs[st.who].maxHp, st.hp)); // Explore: wounds carry over
    addStartingMinions(st.who);
    addStartingGear(st.who);
    addStartingArmour(st.who);
    if (st.cfg && st.cfg.spent) gs[st.who].spent = true; // Endurance or Grit, used since they last rested
    if (st.belt) beltUp(st.who, st.belt, st.onDrink, st.heals); // Explore: the draughts on their belt
    if (st.manaDraughts) {
      gs[st.who].manaDraughts = st.manaDraughts; // Explore: mana draughts on their belt
      gs[st.who].onMana = st.onMana || null;
    }
    if (st.vials && st.vials.length) {
      gs[st.who].vials = st.vials.slice(); // Explore: thrown vials on their belt (POISON)
      gs[st.who].onVial = st.onVial || null;
    }
    if (st.onPoison) gs[st.who].onPoison = st.onPoison; // Explore: a bleed of venom leaves a poisoned wound
    if (st.elixirs && st.elixirs.length) applyElixirs(st.who, st.elixirs, st.onElixirs);
    if (gs[st.who + 'anim'] == null) {
      gs[st.who + 'anim'] = 'idle';
      gs[st.who + 'xOff'] = 0;
    }
  });
}

// ── SCREENS ────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const pzExit = document.getElementById('btn-pz-exit');
  if (pzExit) pzExit.style.display = id === 'puzzle-screen' && trainingMode ? '' : 'none';
  syncBattleMusic();
}

// ── BATTLE MUSIC ───────────────────────────────────────────
// audio/battle_theme.mp3 (tools/music/battle_theme.py) loops while a fight is on screen: the battle or a casting
// minigame in any mode, Explore's fights and spars included (Explore silences its map theme while it's away).
// It fades out on the result overlay, back at the menus and for a practical at a dummy (mgStandalone), and starts
// from the top for each new fight. Played through Web Audio so the loop has no gap (an <audio> loop of an MP3
// pauses at the join); an <audio> element is the fallback. GAME_OPTIONS.music (Options → Battle music) turns it off.
// A field battle (js/field_battle.js) plays it too, on the map. While a casting minigame is up it fades down to
// BATTLE_MUSIC_DUCK of itself and the element's own soundscape plays (js/cast_sounds.js, castSoundsStart in each
// launcher; Options → Casting sounds), stopping when the minigame screen goes.
// A little explorer (a profile under 8) has a brighter one of his own (tools/music/corvanthe_junior.py battle).
const BATTLE_MUSIC_SRC = 'audio/battle_theme.mp3?v=1',
  BATTLE_MUSIC_JUNIOR = 'audio/corvanthe/junior/battle.mp3?v=1',
  BATTLE_MUSIC_VOL = 0.5,
  BATTLE_MUSIC_DUCK = 0.12;
const battleMusic = {
  url: null, // which theme buf / loading / el hold
  ctx: null,
  buf: null,
  loading: null,
  src: null,
  gain: null,
  el: null,
  on: false,
  blocked: false
};
function battleMusicWanted() {
  try {
    if (GAME_OPTIONS.music === false || mgStandalone) return false;
  } catch (e) {
    return false;
  } // not declared yet during load
  const active = id => {
    const e = document.getElementById(id);
    return !!(e && e.classList.contains('active'));
  };
  const field = typeof FieldBattle !== 'undefined' && FieldBattle.active();
  return (active('battle-screen') || active('puzzle-screen') || field) && !active('overlay');
}
function castScreenUp() {
  const e = document.getElementById('puzzle-screen');
  return !!(e && e.classList.contains('active'));
}
// the battle music's volume: down while a casting minigame is up
function battleMusicLevel() {
  return castScreenUp() ? BATTLE_MUSIC_VOL * BATTLE_MUSIC_DUCK : BATTLE_MUSIC_VOL;
}
function applyBattleMusicLevel() {
  const m = battleMusic,
    v = battleMusicLevel();
  if (m.level === v) return;
  m.level = v;
  try {
    if (m.src && m.ctx) m.gain.gain.setTargetAtTime(v, m.ctx.currentTime, 0.25);
    if (m.el && !m.el.paused) m.el.volume = v;
  } catch (e) {}
}
// the element's soundscape for a casting minigame (stops in syncBattleMusic once the minigame screen goes)
const WARD_THEME_ELEM = {
  flameshield: 'fire',
  frostarmor: 'ice',
  shield: 'lightning',
  foresight: 'arcane',
  stoneskin: 'earth',
  warpaint: 'dark',
  airward: 'air',
  waterward: 'water'
};
function castSoundsStart(el) {
  try {
    if (GAME_OPTIONS.castSfx === false || typeof CastSounds === 'undefined') return;
    CastSounds.start(el || 'arcane', MG_WATCH_MS / 1000);
    applyBattleMusicLevel();
  } catch (e) {}
}
function battleMusicSrc() {
  return window.Explore && Explore.kid && Explore.kid() ? BATTLE_MUSIC_JUNIOR : BATTLE_MUSIC_SRC;
}
function battleMusicStart() {
  const m = battleMusic,
    url = battleMusicSrc();
  if (m.url !== url) {
    // another player's theme from the last fight
    if (m.el) m.el.pause();
    m.url = url;
    m.buf = m.loading = m.el = null;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && window.fetch) {
      if (!m.ctx) {
        m.ctx = new AC();
        m.gain = m.ctx.createGain();
        m.gain.connect(m.ctx.destination);
      }
      if (m.ctx.state === 'suspended') m.ctx.resume().catch(() => {});
      if (m.ctx.state === 'suspended') m.blocked = true; // no tap yet: try again on the next one
      if (!m.buf) {
        if (!m.loading)
          m.loading = fetch(url)
            .then(r => r.arrayBuffer())
            .then(d => new Promise((ok, no) => m.ctx.decodeAudioData(d, ok, no)))
            .then(b => {
              if (m.url !== url) return;
              m.buf = b;
              if (m.on && !m.src) battleMusicStart();
            })
            .catch(() => {
              if (m.url !== url) return;
              m.ctx = null;
              m.loading = null;
              if (m.on) battleMusicStart();
            }); // fall back to <audio>
        return;
      }
      if (m.src) return;
      const s = m.ctx.createBufferSource();
      s.buffer = m.buf;
      s.loop = true;
      s.connect(m.gain);
      const t = m.ctx.currentTime;
      m.gain.gain.cancelScheduledValues(t);
      m.gain.gain.setValueAtTime(0, t);
      m.level = battleMusicLevel();
      m.gain.gain.linearRampToValueAtTime(m.level, t + 1.2);
      s.start();
      m.src = s;
      return;
    }
    if (!m.el) {
      m.el = new Audio(url);
      m.el.loop = true;
      m.el.preload = 'auto';
    }
    if (!m.el.paused) return;
    m.el.currentTime = 0;
    m.el.volume = m.level = battleMusicLevel();
    const p = m.el.play();
    if (p && p.catch)
      p.catch(() => {
        m.blocked = true;
      });
  } catch (e) {}
}
function battleMusicStop() {
  const m = battleMusic;
  try {
    if (m.src && m.ctx) {
      const s = m.src,
        t = m.ctx.currentTime;
      m.src = null;
      m.gain.gain.cancelScheduledValues(t);
      m.gain.gain.setValueAtTime(m.gain.gain.value, t);
      m.gain.gain.linearRampToValueAtTime(0, t + 0.8);
      s.stop(t + 0.85);
    }
    if (m.el && !m.el.paused) {
      const a = m.el,
        fade = setInterval(() => {
          a.volume = Math.max(0, a.volume - 0.04);
          if (a.volume <= 0) {
            clearInterval(fade);
            a.pause();
          }
        }, 40);
    }
  } catch (e) {}
}
function syncBattleMusic() {
  try {
    if (!castScreenUp() && typeof CastSounds !== 'undefined' && CastSounds.playing()) CastSounds.stop();
  } catch (e) {}
  const want = battleMusicWanted();
  if (want && battleMusic.on) applyBattleMusicLevel();
  if (want === battleMusic.on) return;
  battleMusic.on = want;
  if (want) battleMusicStart();
  else battleMusicStop();
}
// the result overlay and Explore's screens change without showScreen, so check twice a second too
setInterval(syncBattleMusic, 500);
['pointerdown', 'keydown'].forEach(t =>
  window.addEventListener(
    t,
    () => {
      if (battleMusic.blocked && battleMusic.on) {
        battleMusic.blocked = false;
        battleMusicStart();
      }
    },
    true
  )
);

// ── ARCADE LADDER ──────────────────────────────────────────
function buildBracket() {
  const track = document.getElementById('bracket-track');
  track.innerHTML = '';
  tournamentQueue.forEach((oppKey, i) => {
    const oppCfg = CHAR_DEFS[oppKey];
    const isFinal = i === tournamentQueue.length - 1;
    const isBossRound = ARCADE_BOSSES.includes(oppKey);
    const col = document.createElement('div');
    col.className = 'bracket-round';
    col.dataset.round = i;
    if (isFinal) col.classList.add('is-final');
    let rlabel;
    if (isFinal) rlabel = '☆ FINAL ☆';
    else if (isBossRound) {
      const bossIdx = i - (tournamentQueue.length - ARCADE_BOSSES.length) + 1;
      rlabel = 'Boss ' + bossIdx;
    } else rlabel = 'Round ' + (i + 1);
    col.innerHTML =
      '<div class="bracket-rlabel">' +
      rlabel +
      '</div>' +
      '<div class="bracket-slot bslot-player"><img src="portraits/small/' +
      p1Key +
      '.jpg" alt="' +
      p1Cfg.name +
      '"></div>' +
      '<div class="bracket-cross">⚔</div>' +
      '<div class="bracket-slot bslot-opp" id="bopp-' +
      i +
      '">' +
      '<img src="portraits/small/' +
      oppKey +
      '.jpg" alt="' +
      oppCfg.name +
      '">' +
      '<div class="bslot-name">' +
      oppCfg.name +
      '</div>' +
      (isBossRound || isFinal
        ? '<div class="bslot-boss">' + (isFinal ? 'FINAL BOSS' : 'BOSS') + '</div>'
        : '') +
      '</div>';
    track.appendChild(col);
    if (i < tournamentQueue.length - 1) {
      const arr = document.createElement('div');
      arr.className = 'bracket-arrow';
      arr.textContent = '▲';
      track.appendChild(arr);
    }
  });
}

function showBracket(animate) {
  buildBracket();
  const nextKey = tournamentQueue[tournamentIndex];
  const nextCfg = CHAR_DEFS[nextKey];
  const btn = document.getElementById('bracket-btn');
  btn.textContent = animate ? '⚔ Fight ' + nextCfg.name + ' →' : '⚔ Begin Arcade';
  btn.style.borderColor = nextCfg.col || '#c9a84c';
  btn.style.color = nextCfg.col || '#c9a84c';

  tournamentQueue.forEach((oppKey, i) => {
    const col = document.querySelector('#bracket-track .bracket-round[data-round="' + i + '"]');
    if (!col) return;
    if (i < tournamentIndex) {
      col.classList.add('br-won');
    } else if (i === tournamentIndex) {
      const oppSlot = col.querySelector('.bslot-opp');
      oppSlot.style.borderColor = CHAR_DEFS[oppKey].col || '#c9a84c';
      if (animate) {
        col.classList.add('br-upcoming');
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            col.classList.remove('br-upcoming');
            col.classList.add('br-active', 'br-arrive');
            setTimeout(() => col.classList.remove('br-arrive'), 650);
          })
        );
      } else {
        col.classList.add('br-active');
      }
    } else {
      col.classList.add('br-upcoming');
    }
  });

  showScreen('tournament-screen');

  if (animate) {
    setTimeout(() => {
      const activeCol = document.querySelector('#bracket-track .bracket-round.br-active');
      if (activeCol) activeCol.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }, 400);
  }
}

// ── BATTLE CANVAS ──────────────────────────────────────────
const bc = document.getElementById('bcanvas');
let bx = bc.getContext('2d');
// ── Field battles (js/field_battle.js): while one runs, the duel plays its rounds on the Explore map. ──
// It sets fieldHooks (null otherwise), which answer instead of the duel's own: where each seat stands and
// its floor (seatX / seatOf / wizFeetY / wizMidY), the end of a round and of the battle (beginPickPhase /
// showMultiEnd), who is acting (executeElemental / runRoundTicks), a Greater strike's burst (strikeTargets)
// and aiming the player's pick (chooseTarget); the battle screen's own loop and sizing stay off
// (battleLoop / resizeBC). The duel draws on whatever bx is: useBattleCtx(ctx) points it at another
// canvas, useBattleCtx() back at its own.
let fieldHooks = null;
const bxOwn = bx;
function useBattleCtx(ctx) {
  bx = ctx || bxOwn;
}

// The canvas fills the stage between HUD and action bar. The scene itself (bW × bH) is at most
// BC_MAX_ASPECT × the width tall — wizards, projectiles and floats are placed as fractions of bH,
// so a taller scene would leave effects floating far above the wizards and push shield bubbles
// off the sides. The scene is centred (bOffY) and its sky and ground are stretched into the
// bands above and below it.
const BC_MIN_ASPECT = 0.52,
  BC_MAX_ASPECT = 0.85;
let bOffY = 0;
function resizeBC() {
  if (fieldHooks) return; // a field battle: the duel's scene keeps the map's size
  const stage = bc.parentElement;
  // hidden (the app in the background, or the screen not shown): keep the old size, or the canvas
  // shrinks to nothing and stays black when the player comes back
  if (!stage.clientWidth || !stage.clientHeight) return;
  bW = stage.clientWidth;
  bH = Math.round(Math.max(bW * BC_MIN_ASPECT, Math.min(stage.clientHeight, bW * BC_MAX_ASPECT)));
  const fullH = Math.max(bH, stage.clientHeight);
  bOffY = Math.round((fullH - bH) / 2);
  bc.width = bW;
  bc.height = fullH;
}

// Extend the scene's top and bottom pixel rows through the bands around it
function fillSceneBands() {
  const below = bc.height - bOffY - bH;
  if (bOffY > 0) bx.drawImage(bc, 0, bOffY, bW, 1, 0, 0, bW, bOffY);
  if (below > 0) bx.drawImage(bc, 0, bOffY + bH - 1, bW, 1, 0, bOffY + bH, bW, below);
}

// Painted arena backdrops (backgrounds/<name>.jpg). Each character's `arena` in characters.json
// names its home ground; a duel is fought on the opponent's (p2Key), like the old procedural
// backgrounds. A character with no `arena` uses ARENA_DEFAULT; null there, or an image that
// hasn't loaded yet, falls back to the procedural per-opponent backgrounds below.
const ARENA_DEFAULT = 'library'; // 'library' (gothic library) or 'ruins' (moonlit ruined streets)
const ARENA_DIM = 0.22; // dark wash over the painting so wizards and spell effects stand out
const arenaImgs = {}; // name -> {img, ready}, loaded on first use
function arenaName(key) {
  if (exploreFight) return exploreFight.arena || 'ruins';
  const d = defOf(key);
  return (d && d.arena) || ARENA_DEFAULT;
} // Explore fights: the ruined streets   // fighters (Echoes) carry an arena too
function arenaFor(key) {
  const name = arenaName(key);
  if (!name) return null;
  let a = arenaImgs[name];
  if (!a) {
    a = arenaImgs[name] = { img: new Image(), ready: false };
    a.img.onload = () => {
      a.ready = true;
    };
    a.img.src = 'backgrounds/' + name + '.jpg';
  }
  return a;
}
function arenaBgActive() {
  const a = arenaFor(p2Key);
  return !!(a && a.ready);
}
// Cover the whole canvas, floor kept at the bottom of the scene (where the wizards stand);
// any band above or below the scene fades into the room's darkness instead of being stretched.
function drawArenaImage() {
  const im = arenaFor(p2Key).img,
    iw = im.naturalWidth,
    ih = im.naturalHeight;
  const top = -bOffY,
    bot = bc.height - bOffY;
  bx.fillStyle = '#07040c';
  bx.fillRect(0, top, bW, bot - top);
  const s = Math.max(bW / iw, bH / ih),
    dw = iw * s,
    dh = ih * s;
  const dx = (bW - dw) / 2,
    dy = bH - dh;
  bx.drawImage(im, dx, dy, dw, dh);
  bx.fillStyle = `rgba(6,3,14,${ARENA_DIM})`;
  bx.fillRect(0, top, bW, bot - top);
  if (dy > top) {
    // band above the painting
    const g = bx.createLinearGradient(0, dy, 0, dy + bH * 0.12);
    g.addColorStop(0, 'rgba(7,4,12,1)');
    g.addColorStop(1, 'rgba(7,4,12,0)');
    bx.fillStyle = g;
    bx.fillRect(0, dy, bW, bH * 0.12);
  }
  if (bot > bH) {
    // band below the scene: the floor sinks into shadow
    const g = bx.createLinearGradient(0, bH - bH * 0.06, 0, bH);
    g.addColorStop(0, 'rgba(7,4,12,0)');
    g.addColorStop(1, 'rgba(7,4,12,1)');
    bx.fillStyle = g;
    bx.fillRect(0, bH - bH * 0.06, bW, bH * 0.06);
  }
  seatRunes();
}

function drawBG() {
  if (arenaBgActive()) {
    drawArenaImage();
    return;
  }
  (
    ({
      eldrin: drawBG_moonlight,
      mal: drawBG_hellfire,
      sylvara: drawBG_forest,
      aurelia: drawBG_dawn,
      gnash: drawBG_storm,
      ponder: drawBG_astral,
      skadi: drawBG_winter,
      cinder: drawBG_embers,
      zakkit: drawBG_arc,
      mary: drawBG_holy,
      mordant: drawBG_abyss,
      durin: drawBG_stone
    })[p2Key] || drawBG_moonlight
  )();
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16),
    g = parseInt(hex.slice(3, 5), 16),
    b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

// sy < 1 flattens the ring onto the floor (seen in perspective)
function runeRing(cx, cy, r, c, sy = 1) {
  bx.save();
  bx.translate(cx, cy);
  bx.scale(1, sy);
  bx.translate(-cx, -cy);
  bx.strokeStyle = c;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.arc(cx, cy, r, 0, Math.PI * 2);
  bx.stroke();
  bx.beginPath();
  bx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
  bx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    bx.beginPath();
    bx.moveTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6);
    bx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    bx.stroke();
  }
  bx.restore();
}

function drawBG_moonlight() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#09041a');
  g.addColorStop(1, '#1a0830');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [300, 6],
    [380, 18],
    [440, 12],
    [60, 30],
    [250, 25],
    [420, 5]
  ].forEach(([sx, sy]) => {
    bx.globalAlpha = 0.3 + 0.4 * Math.sin(Date.now() / 900 + sx);
    bx.fillStyle = '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.fillStyle = '#e8d4a0';
  bx.shadowColor = '#e8d4a0';
  bx.shadowBlur = 20;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.1, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#09041a';
  bx.shadowBlur = 0;
  bx.beginPath();
  bx.arc(bW * 0.5 + bH * 0.04, bH * 0.14, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a0a30');
  gg.addColorStop(1, '#0a0418');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(138,58,170,0.38)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_hellfire() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#0d0000');
  g.addColorStop(1, '#2d0606');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [[30], [90], [150], [230], [310], [370], [440], [60], [200], [420]].forEach(([ex], i) => {
    const rise = (t / 2000 + i * 0.3) % 1;
    const y = bH * (0.72 - rise * 0.65);
    bx.globalAlpha = rise < 0.8 ? 0.7 * Math.abs(Math.sin(t / 300 + i)) * (1 - rise / 0.8) : 0;
    bx.fillStyle = rise < 0.3 ? '#ff6600' : rise < 0.6 ? '#ff3300' : '#cc1100';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 4;
    bx.fillRect(ex * (bW / 480), y, 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#cc2200';
  bx.shadowColor = '#ff2200';
  bx.shadowBlur = 25;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#2d0808');
  gg.addColorStop(1, '#150202');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,50,20,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_forest() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#010c04');
  g.addColorStop(1, '#051a0a');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [
    [40, 20],
    [110, 35],
    [180, 15],
    [260, 28],
    [320, 18],
    [390, 32],
    [450, 22],
    [70, 40],
    [220, 12],
    [410, 38]
  ].forEach(([fx, fy], i) => {
    bx.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(t / 1200 + i * 1.3));
    bx.fillStyle = '#88ffaa';
    bx.shadowColor = '#44ff88';
    bx.shadowBlur = 6;
    bx.fillRect(fx * (bW / 480), fy * (bH / 250), 2, 2);
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#c8e8d0';
  bx.shadowColor = '#88ddaa';
  bx.shadowBlur = 18;
  bx.beginPath();
  bx.arc(bW * 0.75, bH * 0.15, bH * 0.075, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#010c04';
  bx.shadowBlur = 0;
  bx.beginPath();
  bx.arc(bW * 0.75 + bH * 0.035, bH * 0.13, bH * 0.065, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#020d04';
  [
    [0.05, 0.04, 0.18],
    [0.12, 0.035, 0.16],
    [0.19, 0.03, 0.14],
    [0.81, 0.04, 0.18],
    [0.88, 0.035, 0.16],
    [0.95, 0.03, 0.14]
  ].forEach(([cx, hw, ht]) => {
    bx.beginPath();
    bx.moveTo(bW * cx, bH * (0.72 - ht));
    bx.lineTo(bW * (cx - hw), bH * 0.72);
    bx.lineTo(bW * (cx + hw), bH * 0.72);
    bx.closePath();
    bx.fill();
  });
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#051a08');
  gg.addColorStop(1, '#020c04');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(44,120,60,0.4)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_dawn() {
  const g = bx.createLinearGradient(0, 0, 0, bH * 0.72);
  g.addColorStop(0, '#08051a');
  g.addColorStop(0.5, '#2a0f00');
  g.addColorStop(1, '#8b3a00');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH * 0.72);
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [380, 18],
    [440, 12]
  ].forEach(([sx, sy]) => {
    bx.globalAlpha = 0.15 + 0.1 * Math.sin(Date.now() / 900 + sx);
    bx.fillStyle = '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  const sunY = bH * 0.72;
  bx.fillStyle = '#ffdd44';
  bx.shadowColor = '#ffaa00';
  bx.shadowBlur = 30;
  bx.beginPath();
  bx.arc(bW * 0.5, sunY, bH * 0.1, Math.PI, 2 * Math.PI);
  bx.fill();
  bx.shadowBlur = 0;
  bx.strokeStyle = 'rgba(255,200,50,0.15)';
  bx.lineWidth = bH * 0.02;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + i * (Math.PI / 8);
    bx.beginPath();
    bx.moveTo(bW * 0.5 + Math.cos(a) * bH * 0.12, sunY + Math.sin(a) * bH * 0.12);
    bx.lineTo(bW * 0.5 + Math.cos(a) * bH * 0.3, sunY + Math.sin(a) * bH * 0.3);
    bx.stroke();
  }
  const hg = bx.createLinearGradient(0, bH * 0.5, 0, bH * 0.72);
  hg.addColorStop(0, 'rgba(200,80,0,0)');
  hg.addColorStop(1, 'rgba(200,80,0,0.3)');
  bx.fillStyle = hg;
  bx.fillRect(0, bH * 0.5, bW, bH * 0.22);
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#2a1200');
  gg.addColorStop(1, '#120800');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,120,30,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_storm() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#06050a');
  g.addColorStop(1, '#1a1408');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  bx.fillStyle = '#1a1820';
  [
    [0.2, 0.12, 0.18, 0.1],
    [0.5, 0.08, 0.22, 0.12],
    [0.75, 0.14, 0.16, 0.09]
  ].forEach(([cx, cy, cw, ch]) => {
    bx.beginPath();
    bx.ellipse(bW * cx, bH * cy, bW * cw, bH * ch, 0, 0, Math.PI * 2);
    bx.fill();
  });
  const t = Date.now();
  for (let i = 0; i < 20; i++) {
    const rx = ((i * 47 + t / 30) % 480) * (bW / 480);
    const ry = ((i * 31 + t / 20) % 130) * (bH / 180);
    bx.globalAlpha = 0.2 + 0.1 * Math.sin(t / 200 + i);
    bx.strokeStyle = '#7788aa';
    bx.lineWidth = 0.5;
    bx.beginPath();
    bx.moveTo(rx, ry);
    bx.lineTo(rx - 2 * (bW / 480), ry + 8 * (bH / 250));
    bx.stroke();
  }
  bx.globalAlpha = 1;
  const flash = Math.sin(t / 400) * Math.sin(t / 137) * Math.sin(t / 71);
  if (flash > 0.7) {
    bx.globalAlpha = (flash - 0.7) * 3 * 0.3;
    bx.fillStyle = '#aabbff';
    bx.fillRect(0, 0, bW, bH * 0.72);
    bx.globalAlpha = 1;
  }
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a1206');
  gg.addColorStop(1, '#0a0804');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(150,130,80,0.4)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_astral() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#020006');
  g.addColorStop(1, '#080014');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [300, 6],
    [380, 18],
    [440, 12],
    [60, 30],
    [250, 25],
    [420, 5],
    [35, 22],
    [120, 5],
    [170, 28],
    [280, 14],
    [340, 22],
    [400, 8],
    [460, 18],
    [15, 38],
    [290, 35],
    [370, 28]
  ].forEach(([sx, sy], i) => {
    bx.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(t / 1100 + i * 0.7));
    bx.fillStyle = i % 3 === 0 ? '#ddaaff' : i % 3 === 1 ? '#aaddff' : '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  const nb = bx.createRadialGradient(bW * 0.5, bH * 0.25, 0, bW * 0.5, bH * 0.25, bW * 0.25);
  nb.addColorStop(0, 'rgba(80,20,140,0.15)');
  nb.addColorStop(0.5, 'rgba(40,10,80,0.08)');
  nb.addColorStop(1, 'rgba(0,0,0,0)');
  bx.fillStyle = nb;
  bx.fillRect(0, 0, bW, bH * 0.6);
  [
    [0.3, 0.2],
    [0.65, 0.15],
    [0.5, 0.35]
  ].forEach(([ox, oy], i) => {
    const pulse = 0.4 + 0.3 * Math.sin(t / 800 + i * 2.1);
    bx.globalAlpha = pulse * 0.6;
    bx.fillStyle = '#cc88ff';
    bx.shadowColor = '#9944ee';
    bx.shadowBlur = 12;
    bx.beginPath();
    bx.arc(
      bW * ox + Math.cos(t / 2000 + i) * bW * 0.02,
      bH * oy + Math.sin(t / 1800 + i) * bH * 0.02,
      bH * 0.012,
      0,
      Math.PI * 2
    );
    bx.fill();
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0c0020');
  gg.addColorStop(1, '#050010');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(120,60,200,0.45)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

const BG_EMBER_X = [40, 100, 170, 240, 320, 390, 450, 70, 200, 420, 130, 310];
const BG_WINTER_STARS = [
  [30, 5],
  [90, 12],
  [150, 7],
  [220, 18],
  [300, 4],
  [370, 15],
  [440, 10],
  [60, 28],
  [240, 22],
  [410, 8],
  [20, 35],
  [110, 3],
  [180, 25],
  [280, 11],
  [340, 20],
  [400, 6],
  [460, 16]
];

function drawBG_embers() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#0d0500');
  g.addColorStop(1, '#1a0a02');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  BG_EMBER_X.forEach((ex, i) => {
    const rise = (t / 1800 + i * 0.37) % 1;
    const y = bH * (0.9 - rise * 0.8);
    bx.globalAlpha = (rise < 0.7 ? 0.9 * (1 - rise / 0.7) : 0) * Math.abs(Math.sin(t / 200 + i));
    bx.fillStyle = rise < 0.4 ? '#ffaa00' : rise < 0.6 ? '#ff6600' : '#ff3300';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(ex * (bW / 480), y, 1.5, 0, Math.PI * 2);
    bx.fill();
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#ff8800';
  bx.shadowColor = '#ff5500';
  bx.shadowBlur = 28;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.085, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a0800');
  gg.addColorStop(1, '#0d0400');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,80,20,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_winter() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#010820');
  g.addColorStop(1, '#030f2a');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  BG_WINTER_STARS.forEach(([sx, sy], i) => {
    bx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t / 700 + i * 0.9));
    bx.fillStyle = '#ccddff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.fillStyle = '#ddeeff';
  bx.shadowColor = '#aaccff';
  bx.shadowBlur = 22;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.14, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0a1835');
  gg.addColorStop(1, '#04101f');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(136,200,255,0.35)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  [
    [0.15, 0.75, 0.04],
    [0.35, 0.78, 0.03],
    [0.65, 0.76, 0.035],
    [0.85, 0.74, 0.042]
  ].forEach(([cx2, cy2, cr]) => {
    bx.strokeStyle = `rgba(136,221,255,${0.22 + 0.1 * Math.sin(t / 600 + cx2 * 10)})`;
    bx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bx.beginPath();
      bx.moveTo(bW * cx2, bH * cy2);
      bx.lineTo(bW * cx2 + Math.cos(a) * bW * cr, bH * cy2 + Math.sin(a) * bH * cr * 0.6);
      bx.stroke();
    }
  });
  seatRunes();
}

function drawBG_arc() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#030810');
  g.addColorStop(1, '#060d14');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  // Distant storm clouds
  [
    [0.15, 0.18],
    [0.42, 0.12],
    [0.68, 0.2],
    [0.88, 0.14]
  ].forEach(([cx2, cy2], i) => {
    bx.globalAlpha = 0.12 + 0.05 * Math.sin(t / 900 + i);
    bx.fillStyle = '#1a2244';
    bx.beginPath();
    bx.ellipse(bW * cx2, bH * cy2, bW * 0.18, bH * 0.07, 0, 0, Math.PI * 2);
    bx.fill();
  });
  bx.globalAlpha = 1;
  // Electric arc flashes
  const arcPhase = (t % 2200) / 2200;
  if (arcPhase < 0.12) {
    const bright = Math.sin((arcPhase / 0.12) * Math.PI);
    bx.globalAlpha = bright * 0.55;
    bx.strokeStyle = '#aaff44';
    bx.lineWidth = 1.5;
    bx.shadowColor = '#aaff44';
    bx.shadowBlur = 12;
    const ax = bW * (0.3 + Math.sin(t / 370) * 0.25),
      ay = 0,
      steps = 7;
    bx.beginPath();
    bx.moveTo(ax, ay);
    for (let i = 1; i <= steps; i++) {
      bx.lineTo(ax + (_rng() - 0.5) * bW * 0.07, ay + bH * 0.65 * (i / steps));
    }
    bx.stroke();
    bx.shadowBlur = 0;
  }
  const arc2Phase = ((t + 1100) % 2200) / 2200;
  if (arc2Phase < 0.1) {
    const bright = Math.sin((arc2Phase / 0.1) * Math.PI);
    bx.globalAlpha = bright * 0.45;
    bx.strokeStyle = '#88ffdd';
    bx.lineWidth = 1;
    bx.shadowColor = '#88ffdd';
    bx.shadowBlur = 8;
    const ax2 = bW * (0.6 + Math.cos(t / 510) * 0.2),
      ay2 = bH * 0.05,
      steps = 5;
    bx.beginPath();
    bx.moveTo(ax2, ay2);
    for (let i = 1; i <= steps; i++) {
      bx.lineTo(ax2 + (_rng() - 0.5) * bW * 0.05, ay2 + bH * 0.55 * (i / steps));
    }
    bx.stroke();
    bx.shadowBlur = 0;
  }
  bx.globalAlpha = 1;
  // Ground glow
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0a1a0a');
  gg.addColorStop(1, '#040a04');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = `rgba(170,255,68,${0.25 + 0.1 * Math.sin(t / 400)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_abyss() {
  const t = Date.now();
  // Dark void with purple depth
  const sg = bx.createLinearGradient(0, 0, 0, bH);
  sg.addColorStop(0, '#080010');
  sg.addColorStop(1, '#100018');
  bx.fillStyle = sg;
  bx.fillRect(0, 0, bW, bH);
  // Drifting skull-like dark clouds
  [
    [0.2, 0.15],
    [0.55, 0.1],
    [0.8, 0.2],
    [0.4, 0.25]
  ].forEach(([cx2, cy2], i) => {
    bx.globalAlpha = 0.08 + 0.04 * Math.sin(t / 1100 + i);
    bx.fillStyle = '#330044';
    bx.beginPath();
    bx.ellipse(
      bW * cx2 + Math.sin(t / 4000 + i) * bW * 0.02,
      bH * cy2,
      bW * 0.13,
      bH * 0.055,
      0,
      0,
      Math.PI * 2
    );
    bx.fill();
  });
  bx.globalAlpha = 1;
  // Floating dark motes drifting upward
  const seed = Math.floor(t / 5000);
  for (let i = 0; i < 14; i++) {
    const px = (((seed * 19 + i * 41) % 100) / 100) * bW;
    const drift = ((t / 1800 + i * 0.7) % 1) * bH * 0.6;
    const py = bH * 0.6 - drift;
    bx.globalAlpha = (0.3 + 0.2 * Math.sin(t / 500 + i)) * 0.55;
    bx.fillStyle = i % 3 === 0 ? '#9944cc' : i % 3 === 1 ? '#440066' : '#661199';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(px, py, 1.2, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  // Purple ground with hex-crack glow
  const gg = bx.createLinearGradient(0, bH * 0.68, 0, bH);
  gg.addColorStop(0, '#12001a');
  gg.addColorStop(1, '#080010');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.68, bW, bH * 0.32);
  bx.strokeStyle = `rgba(153,68,204,${0.22 + 0.1 * Math.sin(t / 700)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.68);
  bx.lineTo(bW, bH * 0.68);
  bx.stroke();
  seatRunes();
}

function drawBG_holy() {
  const t = Date.now();
  // Dark cathedral sky
  const sg = bx.createLinearGradient(0, 0, 0, bH * 0.65);
  sg.addColorStop(0, '#120e04');
  sg.addColorStop(1, '#1a1408');
  bx.fillStyle = sg;
  bx.fillRect(0, 0, bW, bH * 0.65);
  // Ground
  const gg = bx.createLinearGradient(0, bH * 0.65, 0, bH);
  gg.addColorStop(0, '#1a1200');
  gg.addColorStop(1, '#0a0800');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.65, bW, bH * 0.35);
  // Slow rotating light rays from above
  bx.save();
  bx.translate(bW * 0.5, -bH * 0.05);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + t / 10000;
    bx.fillStyle = `rgba(240,210,120,${0.03 + 0.015 * Math.sin(t / 2000 + i)})`;
    bx.beginPath();
    bx.moveTo(0, 0);
    const sp = 0.13;
    bx.lineTo(Math.cos(angle - sp) * bH * 1.4, Math.sin(angle - sp) * bH * 1.4);
    bx.lineTo(Math.cos(angle + sp) * bH * 1.4, Math.sin(angle + sp) * bH * 1.4);
    bx.closePath();
    bx.fill();
  }
  bx.restore();
  // Golden horizon glow
  bx.globalAlpha = 0.12 + 0.04 * Math.sin(t / 2500);
  bx.fillStyle = '#f0d060';
  bx.fillRect(0, bH * 0.58, bW, bH * 0.12);
  bx.globalAlpha = 1;
  // Floating holy motes
  const seed = Math.floor(t / 4000);
  for (let i = 0; i < 10; i++) {
    const px = (((seed * 17 + i * 43) % 100) / 100) * bW;
    const py = bH * (0.08 + ((seed * 11 + i * 31) % 55) / 100);
    bx.globalAlpha = (0.25 + 0.2 * Math.sin(t / 700 + i * 1.4)) * 0.6;
    bx.fillStyle = '#ffe090';
    bx.shadowColor = '#ffe090';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(px, py, 1.5, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  // Ground horizon line
  bx.strokeStyle = `rgba(240,210,120,${0.2 + 0.08 * Math.sin(t / 1800)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.65);
  bx.lineTo(bW, bH * 0.65);
  bx.stroke();
  seatRunes();
}

function drawBG_stone() {
  const t = Date.now();
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#100d08');
  g.addColorStop(0.6, '#1c1508');
  g.addColorStop(1, '#0a0804');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  // Stone floor
  const fg = bx.createLinearGradient(0, bH * 0.68, 0, bH);
  fg.addColorStop(0, '#2a1e0e');
  fg.addColorStop(1, '#160e06');
  bx.fillStyle = fg;
  bx.fillRect(0, bH * 0.68, bW, bH * 0.32);
  // Crack lines in the floor
  bx.strokeStyle = 'rgba(180,130,60,0.1)';
  bx.lineWidth = 1;
  [
    [0.1, 0.75, 0.22, 0.82],
    [0.35, 0.7, 0.45, 0.78],
    [0.55, 0.73, 0.62, 0.85],
    [0.78, 0.71, 0.88, 0.79]
  ].forEach(([x1, y1, x2, y2]) => {
    bx.beginPath();
    bx.moveTo(bW * x1, bH * y1);
    bx.lineTo(bW * x2, bH * y2);
    bx.stroke();
  });
  // Floating stone dust motes
  const seed = Math.floor(t / 5000);
  for (let i = 0; i < 12; i++) {
    const px = (((seed * 13 + i * 37) % 100) / 100) * bW;
    const py = bH * (0.15 + ((seed * 7 + i * 29) % 50) / 100);
    bx.globalAlpha = (0.15 + 0.1 * Math.sin(t / 900 + i * 1.7)) * 0.7;
    bx.fillStyle = '#c09050';
    bx.beginPath();
    bx.arc(px, py, 1.2, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  // Amber cave glow from below
  const rg = bx.createRadialGradient(bW * 0.5, bH * 0.9, bH * 0.02, bW * 0.5, bH * 0.9, bH * 0.55);
  rg.addColorStop(0, 'rgba(176,128,64,0.07)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  bx.fillStyle = rg;
  bx.fillRect(0, 0, bW, bH);
  // Horizon line
  bx.strokeStyle = `rgba(176,128,64,${0.18 + 0.06 * Math.sin(t / 2200)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.68);
  bx.lineTo(bW, bH * 0.68);
  bx.stroke();
  seatRunes();
}

// ── SPRITESHEET CONFIG ─────────────────────────────────────
const SPRITE_CFG = {
  frameW: 48,
  frameH: 64,
  frames: 4,
  animRows: { idle: 0, cast: 1, hit: 2, shield: 3, death: 4 }
};
const SPRITE_SCALE = 1.2; // battle sprite height relative to drawWiz's sz
// A character's optional "spriteHeight" in characters.json scales its battle sprite (e.g. Durin
// is a dwarf, so 0.72 of a man's height; Gretch is a hulking troggoth, 1.5). Feet stay on the
// floor; only the drawn figure (and its auras / effects) changes.
// An optional "spriteHeightMulti" replaces it in 3–4 wizard games, where seats are closer together
// (Gretch drops from 1.5 to 1.2 so he doesn't swallow his neighbour).
function seatSpriteHeight(who) {
  const c = who && seatCfg(who);
  if (!c) return 1;
  if (PLAYERS.length > 2 && c.spriteHeightMulti) return c.spriteHeightMulti;
  return c.spriteHeight || 1;
}
// Optional "spriteWidth": stretches the battle sprite sideways (Durin is a stocky dwarf: 1.2).
function seatSpriteWidth(who) {
  const c = who && seatCfg(who);
  return (c && c.spriteWidth) || 1;
}
// Where the wizards stand and how big they are, in scene coordinates. Feet sit low on the arena
// floor so the (large) wizards use the ground below the horizon. WIZ_GROW enlarges them over the
// original size; minions keep the original layout (see drawWiz). 3–4 seats grow less so neighbours
// don't overlap.
const WIZ_GROW = 1.5,
  WIZ_GROW_MANY = 1.25;
const AURA_SX = 0.7,
  AURA_SY = 0.9; // drawWiz squashes its round auras into an oval around the sprite
function wizGrow() {
  return PLAYERS.length > 2 ? WIZ_GROW_MANY : WIZ_GROW;
}
function wizFeetY() {
  if (fieldHooks) return fieldHooks.feetY();
  return bH * (PLAYERS.length > 2 ? 0.88 : 0.92);
}
// wizSize(at) / wizMidY(at): pass a seat ('p1'…) or an x position (the nearest seat) to get that
// wizard's own size, which includes its spriteHeight (Durin the dwarf is short). With no argument
// they give the standard full-height wizard.
function wizSize(at) {
  const base = Math.min(bH * 0.4, bW * 0.28) * (PLAYERS.length > 2 ? 0.68 : 1) * wizGrow();
  return at == null ? base : base * seatSpriteHeight(seatOf(at));
}
function seatOf(at) {
  if (fieldHooks) return fieldHooks.seatOf(at);
  if (typeof at !== 'number') return at;
  let best = null,
    bd = Infinity;
  PLAYERS.forEach(w => {
    const d = Math.abs(seatX(w) - at);
    if (d < bd) {
      bd = d;
      best = w;
    }
  });
  return best;
}
// Upper body: where strikes land and effects play on a wizard
function wizMidY(at) {
  if (fieldHooks) return fieldHooks.midY(at);
  return wizFeetY() - wizSize(at) * 0.8;
}
// Two sprite kinds: the old 4x5 spritesheets above (facing left), or a single
// full-body still of any other size (facing right, animated by drawWiz's bob/lift/shake).
function isSpriteSheet(img) {
  return img.naturalWidth === SPRITE_CFG.frameW * 4 && img.naturalHeight === SPRITE_CFG.frameH * 5;
}
// Draws a sprite standing at (x,y), sz tall. flip = the p1 seat (face right).
// A skin spell's sheen: the sprite tinted (source-atop on a scratch canvas) with a band of light sweeping down
const _tintCv = document.createElement('canvas'),
  _tintCx = _tintCv.getContext('2d');
// src: [sx,sy,sw,sh] for a spritesheet frame (null: the whole image); skin: {col, alpha}
function drawSkinSheen(img, src, dx, dy, dw, dh, skin, t) {
  _tintCv.width = Math.ceil(dw);
  _tintCv.height = Math.ceil(dh);
  _tintCx.clearRect(0, 0, dw, dh);
  _tintCx.globalCompositeOperation = 'source-over';
  _tintCx.imageSmoothingEnabled = bx.imageSmoothingEnabled;
  if (src) _tintCx.drawImage(img, src[0], src[1], src[2], src[3], 0, 0, dw, dh);
  else _tintCx.drawImage(img, 0, 0, dw, dh);
  _tintCx.globalCompositeOperation = 'source-atop';
  _tintCx.globalAlpha = skin.alpha || 0.38;
  _tintCx.fillStyle = skin.col;
  _tintCx.fillRect(0, 0, dw, dh);
  const band = ((t / 1800) % 1) * dh * 1.6 - dh * 0.3,
    g = _tintCx.createLinearGradient(0, band - dh * 0.12, 0, band + dh * 0.12);
  const sh = skin.shine ?? 0.55; // how bright the sweeping band is (bark barely shines; iron does)
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,' + sh + ')');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  _tintCx.globalAlpha = 1;
  _tintCx.fillStyle = g;
  _tintCx.fillRect(0, 0, dw, dh);
  bx.drawImage(_tintCv, dx, dy, dw, dh);
}
// a made wizard's staff light (Explore's hero, js/staff_glow.js): pulses in its element's colour and flares
// while casting; where it was drawn is kept so spells leave from the staff (castFrom)
function drawStaffGlow(who, img, animName, x, y, sz, flip, wMul, t) {
  const g = seatCfg(who).glow;
  if (!g || !window.StaffGlow || isSpriteSheet(img) || animName === 'death') return;
  const dh = sz * 1.04,
    dw = ((dh * img.naturalWidth) / img.naturalHeight) * wMul;
  const gx = flip ? x + (g.x - 0.5) * dw : x + (0.5 - g.x) * dw,
    gy = y - dh + g.y * dh; // stills are drawn mirrored unless flip
  StaffGlow.draw(bx, gx, gy, Math.max(g.r * dh, dh * 0.03), g.col, g.elem, t, animName === 'cast' ? 1.8 : 1);
  if (gs && gs[who]) gs[who].staffAt = { x: gx, y: gy, t: Date.now() };
}
// where a caster's spells leave from: their staff's light if it was drawn just now, else their middle
function castFrom(who, x, y) {
  const s = gs && gs[who] && gs[who].staffAt;
  return s && Date.now() - s.t < 500 ? [s.x, s.y] : [x, y];
}
function drawSprite(img, animName, frame, x, y, sz, flip, wMul = 1, skin = null) {
  bx.save();
  if (isSpriteSheet(img)) {
    const cfg = SPRITE_CFG;
    const row = cfg.animRows[animName] ?? cfg.animRows.idle;
    const srcX = frame * cfg.frameW,
      srcY = row * cfg.frameH;
    const scale = sz / cfg.frameH,
      dw = cfg.frameW * scale * wMul,
      dh = cfg.frameH * scale;
    if (flip) {
      bx.scale(-1, 1);
      x = -x;
    }
    if (skin && animName !== 'death')
      drawSkinSheen(img, [srcX, srcY, cfg.frameW, cfg.frameH], x - dw / 2, y - dh, dw, dh, skin, Date.now());
    else bx.drawImage(img, srcX, srcY, cfg.frameW, cfg.frameH, x - dw / 2, y - dh, dw, dh);
  } else {
    const dh = sz * 1.04,
      dw = ((dh * img.naturalWidth) / img.naturalHeight) * wMul;
    if (!flip) {
      bx.scale(-1, 1);
      x = -x;
    }
    if (animName === 'death') bx.globalAlpha *= 0.45;
    if (skin && animName !== 'death') drawSkinSheen(img, null, x - dw / 2, y - dh, dw, dh, skin, Date.now());
    else bx.drawImage(img, x - dw / 2, y - dh, dw, dh);
  }
  bx.restore();
}
const sprites = { p1: null, p2: null };
const spriteStatus = { p1: 'loading', p2: 'loading' };

function loadSprites() {
  const seats = seatSetup
    ? seatSetup.map(st => [st.who, st.cfg || defOf(st.key)])
    : [
        ['p1', p1Cfg],
        ['p2', p2Cfg]
      ];
  ['p1', 'p2', 'p3', 'p4'].forEach(w => {
    sprites[w] = null;
    spriteStatus[w] = 'failed';
  });
  seats.forEach(([w, cfg]) => {
    if (!cfg) return;
    spriteStatus[w] = 'loading';
    const img = new Image();
    img.onload = () => {
      sprites[w] = img;
      spriteStatus[w] = 'ready';
    };
    img.onerror = () => {
      spriteStatus[w] = 'failed';
    };
    img.src = cfg.sprite;
  });
}
// Skeleton summons (Valdris's Raise Dead): one still per cast strength — inner / middle / outer ring.
// Same format as the full-body character stills: any size, facing right, feet at the bottom edge.
// A missing file just keeps the plain circle for that tier.
const SKELETON_SPRITES = [
  'sprites/skeleton1.png',
  'sprites/skeleton2.png',
  'sprites/skeleton3.png',
  'sprites/briar/thornling.png' // Ysbail's
];
const SKELETON_HEIGHT = [0.5, 0.68, 0.74, 0.55]; // fraction of the master's drawn height, by tier (the ragged one hunches lower)
// Where each skeleton stands, in fill order: [distance toward the foe, height offset (negative =
// back row, further up the floor), scale], in units of the master's drawn height
const SKELETON_SLOTS = [
  [0.39, 0, 1],
  [0.14, 0, 1],
  [0.64, 0, 1],
  [0.26, -0.06, 0.88],
  [0.52, -0.06, 0.88]
];
const skeletonImgs = SKELETON_SPRITES.map(src => {
  const rec = { img: new Image(), ready: false };
  rec.img.onload = () => {
    rec.ready = true;
  };
  rec.img.src = src;
  return rec;
});
function skeletonSprite(tier) {
  const rec = skeletonImgs[Math.min(4, Math.max(1, tier || 2)) - 1];
  return rec && rec.ready ? rec.img : null;
}
// Each seat's rune circle on the arena floor
function seatRunes() {
  if (PLAYERS.length <= 2 || !gs[PLAYERS[0]]) {
    const fy = bH * 0.92,
      r = Math.min(bW * 0.13, bH * 0.2); // flat on the floor under the wizards' feet (wizFeetY)
    runeRing(bW * 0.25, fy, r, `rgba(${hexToRgb(p1Cfg.col)},0.16)`, 0.3);
    if (p2Cfg) runeRing(bW * 0.75, fy, r, `rgba(${hexToRgb(p2Cfg.col)},0.16)`, 0.3);
    return;
  }
  PLAYERS.forEach(w =>
    runeRing(seatX(w), wizFeetY(), bW * 0.08, `rgba(${hexToRgb(seatCfg(w).col)},0.16)`, 0.3)
  );
}

const animState = { p1: { frame: 0, timer: 0 }, p2: { frame: 0, timer: 0 } };
const FRAME_MS = 180;
const ANIM_FRAMES = { idle: 3, cast: 4, hit: 2, shield: 2, death: 4 };

function tickAnimFrame(who, dt) {
  const a = animState[who] || (animState[who] = { frame: 0, timer: 0 });
  a.timer += dt;
  if (a.timer >= FRAME_MS) {
    a.timer -= FRAME_MS;
    const animName = gs[who + 'anim'];
    const frameCount = ANIM_FRAMES[animName] ?? SPRITE_CFG.frames;
    const next = a.frame + 1;
    a.frame = animName === 'death' ? Math.min(next, frameCount - 1) : next % frameCount;
  }
}

let lastFrameTime = 0;

// When each aura first appeared, per wizard, so new wards and buffs fade in instead of popping
const auraSince = {},
  AURA_FADE_MS = 700;
// An angle that turns once every `period` ms, kept within 0..2π. Canvas arc() works in 32-bit
// floats, so an angle built straight from Date.now() (billions of radians) collapses to nothing.
function spinAngle(t, period) {
  return (t / period) % (Math.PI * 2);
}
function auraFade(who, key, on) {
  const m = auraSince[who] || (auraSince[who] = {});
  if (!on) {
    delete m[key];
    return 0;
  }
  if (m[key] == null) m[key] = Date.now();
  const k = Math.min(1, (Date.now() - m[key]) / AURA_FADE_MS);
  return k * k * (3 - 2 * k);
}

// ── WARD ORBITERS ──────────────────────────────────────────
// A ward's elemental "electrons": one object per 10 ward HP left (rounded up, max 9) orbits the
// wizard on three tilted rings like an atom. Slots are fixed (ring = i%3, place on ring = i/3),
// so losing HP removes the last orbiter without the others jumping. Objects on the far side of
// a ring are drawn behind the sprite ('back' layer), the near side in front ('front' layer).
const WARD_ORBIT_MAX = 9,
  WARD_ORBIT_TILTS = [0, -1.05, 1.05];
const WARD_ORBIT_SPEED = {
  air: 1 / 600,
  water: 1 / 1400,
  earth: 1 / 1500,
  ice: 1 / 1150,
  dark: 1 / 1300,
  fire: 1 / 1000,
  lightning: 1 / 330,
  arcane: 1 / 1250
};
const DARK_ORBIT_RUNES = ['☽', '⊗', '∇', 'Ω'];
// Cheap deterministic noise (keeps the replay RNG untouched)
function orbNoise(n) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}
// Layered wards: each layer beneath the outer one orbits closer in (share of the outer ward's size)
const WARD_INNER_SCALE = [0.72, 0.52];
// Each layer beneath is a thin, slowly turning dashed ring in its element's colour, drawn in front of
// the sprite (a filled bubble that small would hide behind the wizard) in the same upright oval
function drawInnerWardRings(x, y, sz, layers, fade, t) {
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  layers.forEach((l, i) => {
    const ic = hexToRgb(l.wardCol),
      gv = 0.45 + 0.2 * Math.sin(t / 340 + i * 1.7);
    bx.globalAlpha = fade * gv;
    bx.beginPath();
    bx.arc(x, y - sz * 0.5, sz * 0.75 * (WARD_INNER_SCALE[i] || 0.4), 0, Math.PI * 2);
    bx.shadowColor = `rgb(${ic})`;
    bx.shadowBlur = 8;
    bx.strokeStyle = `rgb(${ic})`;
    bx.lineWidth = 1.6;
    bx.setLineDash([8, 6]);
    bx.lineDashOffset = -(t / 40) % 14;
    bx.stroke();
  });
  bx.restore();
}
function wardOrbitCount(hp) {
  return hp > 0 ? Math.min(WARD_ORBIT_MAX, Math.ceil(hp / 10)) : 0;
}
// Point on ring `ring` at angle th around (cx,cy). z>0 = near side.
function orbitPt(cx, cy, sz, ring, th) {
  const A = sz * 0.8,
    B = A * 0.3,
    px = Math.cos(th) * A,
    py = Math.sin(th) * B,
    tl = WARD_ORBIT_TILTS[ring];
  const c = Math.cos(tl),
    s = Math.sin(tl);
  return { x: cx + (px * c - py * s) * 0.85, y: cy + (px * s + py * c) * 1.05, z: Math.sin(th) };
}
function drawWardOrbiters(x, cy, sz, state, layer, fade, t) {
  const elem = state && state.wardElem,
    n = wardOrbitCount(state && state.wardHp);
  if (!elem || !n || fade <= 0) return;
  const speed = WARD_ORBIT_SPEED[elem] || 1 / 1300,
    front = layer === 'front';
  bx.save();
  // Lightning: the faint "wires" the sparks run along, split into near and far halves
  if (elem === 'lightning') {
    bx.lineWidth = 1;
    bx.strokeStyle = `rgba(255,238,68,${0.16 * fade})`;
    for (let ring = 0; ring < Math.min(3, n); ring++) {
      bx.beginPath();
      const th0 = front ? 0 : Math.PI;
      for (let k = 0; k <= 24; k++) {
        const p = orbitPt(x, cy, sz, ring, th0 + (k / 24) * Math.PI);
        k ? bx.lineTo(p.x, p.y) : bx.moveTo(p.x, p.y);
      }
      bx.stroke();
    }
  }
  for (let i = 0; i < n; i++) {
    const ring = i % 3,
      slot = Math.floor(i / 3);
    const dir = ring === 1 ? -1 : 1;
    const th = dir * t * speed * (1 + ring * 0.12) + (slot * Math.PI * 2) / 3 + ring * 0.9;
    const p = orbitPt(x, cy, sz, ring, th);
    if (p.z >= 0 !== front) continue;
    const depth = 1 + 0.2 * p.z,
      a = fade * (0.6 + (0.4 * (p.z + 1)) / 2);
    // Direction of travel, for shapes that point or trail
    const q = orbitPt(x, cy, sz, ring, th + dir * 0.05),
      ang = Math.atan2(q.y - p.y, q.x - p.x);
    bx.globalAlpha = a;
    if (elem === 'earth') {
      // Boulder: lumpy rock tumbling as it goes
      const r = sz * 0.09 * depth;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(spinAngle(t, 700) * dir + i * 1.7);
      const g = bx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
      g.addColorStop(0, '#c8a878');
      g.addColorStop(0.6, '#8b6b45');
      g.addColorStop(1, '#4a3820');
      bx.fillStyle = g;
      bx.shadowColor = 'rgba(0,0,0,.5)';
      bx.shadowBlur = 4;
      bx.beginPath();
      for (let j = 0; j < 7; j++) {
        const va = (j / 7) * Math.PI * 2,
          vr = r * (0.72 + 0.32 * orbNoise(i * 7 + j));
        j ? bx.lineTo(Math.cos(va) * vr, Math.sin(va) * vr) : bx.moveTo(Math.cos(va) * vr, Math.sin(va) * vr);
      }
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.strokeStyle = 'rgba(60,40,20,.6)';
      bx.lineWidth = 1;
      bx.beginPath();
      bx.moveTo(-r * 0.3, -r * 0.1);
      bx.lineTo(r * 0.1, r * 0.2);
      bx.lineTo(r * 0.35, r * 0.05);
      bx.stroke();
      bx.restore();
    } else if (elem === 'ice') {
      // Ice shard: a long crystal pointing the way it flies, glinting
      const L = sz * 0.14 * depth,
        W = sz * 0.04 * depth,
        glint = 0.5 + 0.5 * Math.sin(t / 180 + i * 2.3);
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(ang);
      bx.shadowColor = '#aaeeff';
      bx.shadowBlur = 8;
      bx.fillStyle = 'rgba(170,230,255,.85)';
      bx.beginPath();
      bx.moveTo(L, 0);
      bx.lineTo(L * 0.1, -W);
      bx.lineTo(-L * 0.7, 0);
      bx.lineTo(L * 0.1, W);
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * glint})`;
      bx.lineWidth = 1;
      bx.beginPath();
      bx.moveTo(L, 0);
      bx.lineTo(-L * 0.7, 0);
      bx.stroke();
      bx.restore();
    } else if (elem === 'dark') {
      // Glowing runes from the Dark set, pulsing as they circle
      const pulse = 0.65 + 0.35 * Math.sin(t / 260 + i * 1.9);
      bx.globalAlpha = a * pulse;
      bx.font = `bold ${Math.round(sz * 0.16 * depth)}px serif`;
      bx.textAlign = 'center';
      bx.textBaseline = 'middle';
      bx.shadowColor = '#bb55ff';
      bx.shadowBlur = 12;
      bx.fillStyle = '#e6c8ff';
      bx.fillText(DARK_ORBIT_RUNES[i % 4], p.x, p.y);
      bx.shadowBlur = 0;
    } else if (elem === 'fire') {
      // Flame: a flickering teardrop whose tip streams back along the orbit and up
      const fl = 1 + 0.25 * Math.sin(t / 55 + i * 3.1) + 0.15 * Math.sin(t / 31 + i),
        r = sz * 0.055 * depth;
      const back = ang + Math.PI,
        tipA = Math.atan2(Math.sin(back) * 0.6 - 0.8, Math.cos(back) * 0.6);
      // Embers left in its wake
      for (let k = 1; k <= 3; k++) {
        const e = orbitPt(x, cy, sz, ring, th - dir * k * 0.09);
        bx.globalAlpha = a * (0.5 - k * 0.13);
        bx.fillStyle = k % 2 ? '#ffaa33' : '#ff5500';
        bx.beginPath();
        bx.arc(e.x + Math.sin(t / 90 + k + i) * 1.5, e.y - k * 1.5, r * (0.45 - k * 0.09), 0, Math.PI * 2);
        bx.fill();
      }
      bx.globalAlpha = a;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(tipA + Math.PI / 2);
      const h = r * 2.6 * fl,
        wob = Math.sin(t / 70 + i * 2) * r * 0.25;
      bx.shadowColor = '#ff4400';
      bx.shadowBlur = 10;
      bx.fillStyle = '#ff5a10';
      bx.beginPath();
      bx.moveTo(0, -h);
      bx.quadraticCurveTo(r * 1.1 + wob, -h * 0.3, r, 0);
      bx.arc(0, 0, r, 0, Math.PI);
      bx.quadraticCurveTo(-r * 1.1 + wob, -h * 0.3, 0, -h);
      bx.fill();
      bx.shadowBlur = 0;
      bx.fillStyle = '#ffd040';
      bx.beginPath();
      bx.moveTo(0, -h * 0.55);
      bx.quadraticCurveTo(r * 0.55, -h * 0.15, r * 0.5, 0);
      bx.arc(0, 0, r * 0.5, 0, Math.PI);
      bx.quadraticCurveTo(-r * 0.55, -h * 0.15, 0, -h * 0.55);
      bx.fill();
      bx.restore();
    } else if (elem === 'lightning') {
      // Spark zipping along its wire: bright head, fading trail, a crackle of tiny forks
      for (let k = 8; k >= 1; k--) {
        const e = orbitPt(x, cy, sz, ring, th - dir * k * 0.05);
        bx.globalAlpha = a * (1 - k / 9) * 0.8;
        bx.fillStyle = '#ffee44';
        bx.beginPath();
        bx.arc(e.x, e.y, sz * 0.022 * (1 - k / 10) * depth, 0, Math.PI * 2);
        bx.fill();
      }
      bx.globalAlpha = a;
      bx.shadowColor = '#ffee44';
      bx.shadowBlur = 14;
      bx.fillStyle = '#ffffff';
      bx.beginPath();
      bx.arc(p.x, p.y, sz * 0.032 * depth, 0, Math.PI * 2);
      bx.fill();
      const tick = Math.floor(t / 45);
      bx.strokeStyle = '#fff6aa';
      bx.lineWidth = 1.2;
      for (let f = 0; f < 2; f++) {
        const seed = tick * 31 + i * 7 + f * 13,
          fa = orbNoise(seed) * Math.PI * 2,
          fr = sz * (0.05 + 0.05 * orbNoise(seed + 1));
        bx.beginPath();
        bx.moveTo(p.x, p.y);
        bx.lineTo(p.x + Math.cos(fa + 0.5) * fr * 0.5, p.y + Math.sin(fa + 0.5) * fr * 0.5);
        bx.lineTo(p.x + Math.cos(fa) * fr, p.y + Math.sin(fa) * fr);
        bx.stroke();
      }
      bx.shadowBlur = 0;
    } else if (elem === 'air') {
      // A wisp of wind: a short pale arc trailing along its path
      const r = sz * 0.07 * depth;
      bx.strokeStyle = 'rgba(220,255,248,.85)';
      bx.lineWidth = 1.6 * depth;
      bx.lineCap = 'round';
      bx.beginPath();
      bx.arc(p.x, p.y, r, ang - dir * 0.4, ang + dir * 1.9, dir < 0);
      bx.stroke();
      bx.fillStyle = 'rgba(200,244,236,.6)';
      bx.beginPath();
      bx.arc(p.x, p.y, 1.3 * depth, 0, 6.28);
      bx.fill();
    } else if (elem === 'water') {
      // A droplet, pointed the way it travels
      const r = sz * 0.045 * depth;
      bx.save();
      bx.translate(p.x, p.y);
      bx.rotate(ang + Math.PI / 2);
      const g = bx.createRadialGradient(-r * 0.3, r * 0.2, r * 0.1, 0, r * 0.3, r * 1.3);
      g.addColorStop(0, '#e0f0ff');
      g.addColorStop(0.5, '#5aa8ff');
      g.addColorStop(1, '#1d5fb8');
      bx.fillStyle = g;
      bx.beginPath();
      bx.moveTo(0, -r * 1.5);
      bx.quadraticCurveTo(r * 1.1, r * 0.2, 0, r * 1.05);
      bx.quadraticCurveTo(-r * 1.1, r * 0.2, 0, -r * 1.5);
      bx.fill();
      bx.restore();
    } else if (elem === 'arcane') {
      // Glowing blue sphere, pulsing
      const pulse = 0.8 + 0.3 * Math.sin(t / 240 + i * 1.6),
        r = sz * 0.05 * depth * pulse;
      const g = bx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4);
      g.addColorStop(0, 'rgba(220,240,255,1)');
      g.addColorStop(0.3, 'rgba(90,160,255,.9)');
      g.addColorStop(0.6, 'rgba(50,100,255,.35)');
      g.addColorStop(1, 'rgba(40,80,255,0)');
      bx.fillStyle = g;
      bx.beginPath();
      bx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
      bx.fill();
    }
  }
  bx.restore();
}

function drawWiz(x, y, sz, col, flip, animName, shielded, wardActive, who, foresightActive, state) {
  const x0 = x;
  bx.save();
  // Auras (wards, buffs, debuffs) are drawn as circles around (x, y-sz*.5); squash them into an
  // upright oval centred on the sprite, so they hug the tall figure and stay on screen
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  const t = Date.now();
  const fShield = auraFade(who, 'shield', shielded > 0),
    fWard = auraFade(who, 'ward', wardActive > 0),
    fSight = auraFade(who, 'foresight', !!foresightActive),
    fCounter = auraFade(who, 'counter', !!(state && state.counter));
  if (foresightActive) {
    bx.globalAlpha = fSight;
    const cy = y - sz * 0.5;
    for (let i = 0; i < 3; i++) {
      const a = t / 900 + (i / 3) * Math.PI * 2;
      const ox = Math.cos(a) * sz * 0.85,
        oy = Math.sin(a) * sz * 0.45;
      const pulse = 0.55 + 0.35 * Math.sin(t / 400 + i * 2.1);
      bx.beginPath();
      bx.arc(x + ox, cy + oy, sz * 0.09, 0, Math.PI * 2);
      bx.fillStyle = `rgba(255,204,68,${pulse})`;
      bx.fill();
      bx.strokeStyle = `rgba(255,240,160,${pulse * 0.8})`;
      bx.lineWidth = 1;
      bx.stroke();
    }
    const halo = 0.07 + 0.04 * Math.sin(t / 350);
    bx.beginPath();
    bx.arc(x, cy, sz * 0.8, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(255,204,68,${halo * 5})`;
    bx.lineWidth = 2;
    bx.stroke();
    bx.globalAlpha = 1;
  }
  if (shielded > 0) {
    const boosted = state && state.counter,
      wc = hexToRgb((state && state.wardCol) || '#4af0ff');
    const gv = 0.08 + 0.05 * Math.sin(t / 300);
    bx.globalAlpha = fShield;
    bx.beginPath();
    bx.arc(x, y - sz * 0.5, sz * (0.6 + 0.15 * fShield), 0, Math.PI * 2);
    if (boosted) {
      // Gold-cyan blend fill with higher opacity when counter is active
      bx.fillStyle = `rgba(180,240,120,${gv * 2.5})`;
      bx.fill();
      bx.shadowColor = '#ffd700';
      bx.shadowBlur = 18;
      bx.strokeStyle = `rgba(255,215,0,${0.55 + 0.35 * Math.sin(t / 200)})`;
      bx.lineWidth = 3;
      bx.stroke();
      bx.shadowBlur = 0;
      // Second inner ring for depth
      bx.beginPath();
      bx.arc(x, y - sz * 0.5, sz * 0.6, 0, Math.PI * 2);
      bx.strokeStyle = `rgba(${wc},${gv * 4})`;
      bx.lineWidth = 1.5;
      bx.stroke();
    } else {
      bx.fillStyle = `rgba(${wc},${gv * 1.3})`;
      bx.fill();
      bx.shadowColor = `rgb(${wc})`;
      bx.shadowBlur = 10;
      bx.strokeStyle = `rgba(${wc},${gv * 6})`;
      bx.lineWidth = 1.8;
      bx.stroke();
      bx.shadowBlur = 0;
    }
    bx.globalAlpha = 1;
  }
  if (wardActive > 0) {
    const gv = 0.06 + 0.04 * Math.sin(t / 280);
    bx.save();
    bx.translate(x, y - sz * 0.5);
    bx.rotate(spinAngle(t, 1200));
    bx.globalAlpha = fWard;
    bx.scale(0.8 + 0.2 * fWard, 0.8 + 0.2 * fWard);
    bx.strokeStyle = `rgba(255,204,68,${gv * 6})`;
    bx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bx.beginPath();
      bx.moveTo(Math.cos(a) * sz * 0.5, Math.sin(a) * sz * 0.5);
      bx.lineTo(Math.cos(a) * sz * 0.75, Math.sin(a) * sz * 0.75);
      bx.stroke();
    }
    bx.beginPath();
    bx.arc(0, 0, sz * 0.75, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(255,204,68,${gv * 4})`;
    bx.stroke();
    bx.restore();
  }
  const wy = y - sz * 0.5; // wizard vertical centre
  if (state && state.timeDrain > 0) {
    const period = 1400;
    for (let off = 0; off < 2; off++) {
      const phase = ((t + (off * period) / 2) % period) / period;
      const r = sz * (0.35 + phase * 0.75);
      const alpha = (1 - phase) * (off === 0 ? 0.55 : 0.35);
      bx.beginPath();
      bx.arc(x, wy, r, 0, Math.PI * 2);
      bx.strokeStyle = `rgba(200,120,255,${alpha})`;
      bx.lineWidth = 1.5;
      bx.stroke();
    }
  }
  if (state && state.counter) {
    const rot = -spinAngle(t, 420);
    for (let i = 0; i < 4; i++) {
      const a = rot + (i / 4) * Math.PI * 2,
        alpha = (0.65 + 0.3 * Math.sin(t / 220 + i)) * fCounter;
      bx.beginPath();
      bx.arc(x, wy, sz * 0.82, a, a + Math.PI * 0.38);
      bx.strokeStyle = `rgba(255,215,0,${alpha})`;
      bx.lineWidth = 3;
      bx.shadowColor = '#ffd700';
      bx.shadowBlur = 10;
      bx.stroke();
    }
    bx.shadowBlur = 0;
  }
  if (state && state.empowered) {
    const pulse = 0.12 + 0.08 * Math.sin(t / 150);
    bx.beginPath();
    bx.arc(x, wy, sz * 0.82, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(${hexToRgb(col)},${pulse * 3.5})`;
    bx.lineWidth = 2.5;
    bx.shadowColor = col;
    bx.shadowBlur = 10;
    bx.stroke();
    bx.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      const a = t / 350 + (i / 4) * Math.PI * 2;
      bx.globalAlpha = 0.65 + 0.35 * Math.sin(t / 200 + i);
      bx.fillStyle = col;
      bx.shadowColor = col;
      bx.shadowBlur = 8;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * sz * 0.72, wy + Math.sin(a) * sz * 0.4, sz * 0.038, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.regen) {
    bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 700);
    bx.fillStyle = '#44cc88';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const phase = (t / 1100 + i * 0.333) % 1;
      const px = x + Math.sin(t / 500 + i * 2.3) * sz * 0.22,
        py = y - sz * 0.1 - phase * sz * 0.85;
      const alpha = phase < 0.7 ? Math.min(1, phase * 2) * 0.7 : (1 - phase) * 2.3 * 0.7;
      if (alpha <= 0) continue;
      bx.globalAlpha = alpha;
      bx.fillStyle = '#44ee88';
      bx.shadowColor = '#44cc88';
      bx.shadowBlur = 6;
      bx.beginPath();
      bx.arc(px, py, sz * 0.025, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.frozen > 0) {
    bx.globalAlpha = 0.18 + 0.07 * Math.sin(t / 350);
    bx.fillStyle = '#88ddff';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.65, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.save();
    bx.translate(x, y);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI * 2,
        alpha = 0.5 + 0.2 * Math.sin(t / 500 + i);
      bx.strokeStyle = `rgba(180,240,255,${alpha})`;
      bx.lineWidth = 1.5;
      bx.beginPath();
      bx.moveTo(Math.cos(a) * sz * 0.12, Math.sin(a) * sz * 0.08);
      bx.lineTo(Math.cos(a) * sz * 0.38, Math.sin(a) * sz * 0.25);
      bx.stroke();
    }
    bx.restore();
    bx.strokeStyle = `rgba(136,221,255,${0.55 + 0.2 * Math.sin(t / 400)})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.ellipse(x, y, sz * 0.35, sz * 0.08, 0, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.candle > 0) {
    bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 250);
    bx.fillStyle = '#ff6600';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.65, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    const fx = x + sz * 0.18,
      fy = wy - sz * 0.58,
      flicker = Math.sin(t / 110 + 1.5) * sz * 0.04;
    bx.globalAlpha = 0.7 + 0.3 * Math.sin(t / 90);
    bx.fillStyle = '#ffaa00';
    bx.shadowColor = '#ff6600';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.moveTo(fx, fy + sz * 0.12);
    bx.quadraticCurveTo(fx - sz * 0.06 + flicker, fy + sz * 0.04, fx, fy - sz * 0.08);
    bx.quadraticCurveTo(fx + sz * 0.06 + flicker, fy + sz * 0.04, fx, fy + sz * 0.12);
    bx.fill();
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.blizzard > 0) {
    for (let i = 0; i < 6; i++) {
      const a = t / 700 + (i / 6) * Math.PI * 2,
        r = sz * (0.62 + 0.1 * Math.sin(t / 400 + i));
      bx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 350 + i * 1.3);
      bx.fillStyle = '#88ddff';
      bx.shadowColor = '#aaeeff';
      bx.shadowBlur = 4;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.03, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.burn > 0) {
    bx.globalAlpha = 0.1 + 0.06 * Math.sin(t / 180);
    bx.fillStyle = '#ff4400';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.6, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const phase = (t / 700 + i * 0.25) % 1;
      const ex = x + Math.sin(t / 300 + i * 1.6) * sz * 0.28,
        ey = y - phase * sz * 0.9;
      const alpha = phase < 0.6 ? phase * 1.4 : Math.max(0, (1 - phase) * 3.5);
      bx.globalAlpha = alpha * 0.85;
      bx.fillStyle = i % 2 ? '#ff9900' : '#ff4422';
      bx.shadowColor = '#ff4400';
      bx.shadowBlur = 5;
      bx.beginPath();
      bx.arc(ex, ey, sz * 0.028, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.poison > 0) {
    bx.globalAlpha = 0.1 + 0.06 * Math.sin(t / 180);
    bx.fillStyle = '#55aa33';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.6, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const phase = (t / 700 + i * 0.25) % 1;
      const ex = x + Math.sin(t / 300 + i * 1.6) * sz * 0.28,
        ey = y - phase * sz * 0.9;
      const alpha = phase < 0.6 ? phase * 1.4 : Math.max(0, (1 - phase) * 3.5);
      bx.globalAlpha = alpha * 0.85;
      bx.fillStyle = i % 2 ? '#88dd44' : '#55aa33';
      bx.shadowColor = '#55aa33';
      bx.shadowBlur = 5;
      bx.beginPath();
      bx.arc(ex, ey, sz * 0.028, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.voidCollapse > 0) {
    bx.save();
    bx.translate(x, wy);
    for (let i = 0; i < 5; i++) {
      const phase = (t / 900 + i * 0.2) % 1;
      const r = sz * 0.85 * (1 - phase);
      const a = t / 250 + i * ((Math.PI * 2) / 5);
      const px = Math.cos(a) * r,
        py = Math.sin(a) * r * 0.5;
      bx.globalAlpha = phase * 0.9;
      bx.fillStyle = i % 2 ? '#aa66ff' : '#6633aa';
      bx.shadowColor = '#aa66ff';
      bx.shadowBlur = 6;
      bx.beginPath();
      bx.arc(px, py, sz * 0.03, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 0.12 + 0.05 * Math.sin(t / 220);
    bx.fillStyle = '#330055';
    bx.beginPath();
    bx.arc(0, 0, sz * 0.18, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
    bx.restore();
  }
  if (state && state.resist > 0) {
    bx.save();
    bx.translate(x, wy);
    bx.globalAlpha = 0.45 + 0.1 * Math.sin(t / 350);
    bx.strokeStyle = '#cc3300';
    bx.lineWidth = 2.5;
    bx.shadowColor = '#ff4400';
    bx.shadowBlur = 5;
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * sz * 0.22;
      bx.beginPath();
      bx.moveTo(ox - sz * 0.1, -sz * 0.4);
      bx.lineTo(ox + sz * 0.1, sz * 0.15);
      bx.stroke();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
    bx.restore();
    bx.strokeStyle = `rgba(180,100,40,${0.4 + 0.15 * Math.sin(t / 300)})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.ellipse(x, y, sz * 0.38, sz * 0.09, 0, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.flameShield > 0) {
    for (let i = 0; i < 5; i++) {
      const a = t / 550 + (i / 5) * Math.PI * 2,
        r = sz * (0.68 + 0.06 * Math.sin(t / 280 + i));
      bx.globalAlpha = 0.55 + 0.25 * Math.sin(t / 260 + i * 1.4);
      bx.fillStyle = i % 2 ? '#ff6600' : '#ffaa00';
      bx.shadowColor = '#ff4400';
      bx.shadowBlur = 5;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.042, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.frostArmor > 0) {
    bx.save();
    bx.translate(x, wy);
    bx.rotate(-t / 2400);
    bx.globalAlpha = 0.55 + 0.15 * Math.sin(t / 280);
    bx.strokeStyle = '#88ddff';
    bx.lineWidth = 1.8;
    bx.shadowColor = '#88ddff';
    bx.shadowBlur = 7;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      bx.beginPath();
      bx.moveTo(Math.cos(a) * sz * 0.52, Math.sin(a) * sz * 0.3);
      bx.lineTo(Math.cos(a) * sz * 0.74, Math.sin(a) * sz * 0.43);
      bx.stroke();
    }
    bx.beginPath();
    bx.arc(0, 0, sz * 0.74, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(136,221,255,${0.35 + 0.1 * Math.sin(t / 240)})`;
    bx.stroke();
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.restore();
  }
  if (state && state.dragonScales > 0) {
    bx.save();
    bx.translate(x, wy);
    bx.globalAlpha = 0.5 + 0.15 * Math.sin(t / 300);
    bx.strokeStyle = '#cc6622';
    bx.fillStyle = 'rgba(204,102,34,0.18)';
    bx.lineWidth = 1.5;
    bx.shadowColor = '#ff8844';
    bx.shadowBlur = 6;
    for (let row = -1; row <= 1; row++) {
      for (let col = -2; col <= 2; col++) {
        const sx = col * sz * 0.18,
          sy = row * sz * 0.2 + sz * 0.05;
        const r = Math.sqrt(sx * sx + sy * 1.6 * (sy * 1.6));
        if (r > sz * 0.78) continue;
        bx.beginPath();
        bx.arc(sx, sy, sz * 0.1, 0.15 * Math.PI, 0.85 * Math.PI);
        bx.fill();
        bx.stroke();
      }
    }
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.restore();
  }
  if (state && state.charge > 0) {
    const n = state.charge;
    for (let i = 0; i < n; i++) {
      const a = t / 700 + (i / n) * Math.PI * 2,
        r = sz * (0.78 + 0.06 * Math.sin(t / 300 + i));
      bx.globalAlpha = 0.55 + 0.3 * Math.sin(t / 220 + i * 1.3);
      bx.fillStyle = i % 2 ? '#aaff44' : '#88ffcc';
      bx.shadowColor = '#aaff44';
      bx.shadowBlur = 6;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.025, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.conductivity > 0) {
    bx.globalAlpha = 0.08 + 0.05 * Math.sin(t / 200);
    bx.fillStyle = '#aaff44';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.strokeStyle = `rgba(170,255,68,${0.35 + 0.15 * Math.sin(t / 180)})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.ellipse(x, y, sz * 0.38, sz * 0.09, 0, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.agony > 0) {
    // Dark red pulsing rings radiating outward
    const aPulse = (t % 900) / 900;
    bx.strokeStyle = `rgba(160,20,80,${0.6 * (1 - aPulse)})`;
    bx.lineWidth = 2;
    bx.beginPath();
    bx.arc(x, wy, sz * (0.55 + aPulse * 0.45), 0, Math.PI * 2);
    bx.stroke();
    bx.strokeStyle = `rgba(100,0,40,${0.35 + 0.2 * Math.sin(t / 280)})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.62, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.yearsCurse > 0) {
    // Curse of the Years: grains of grey sand trickle down around the cursed wizard, like an hourglass emptying
    for (let i = 0; i < 9; i++) {
      const ph = (t / 1700 + i / 9) % 1,
        side = i % 2 ? 1 : -1,
        sway = Math.sin(t / 500 + i * 2.1) * sz * 0.03;
      const gx = x + side * sz * (0.18 + (0.13 * ((i * 37) % 5)) / 4) + sway,
        gy = wy - sz * 0.45 + ph * sz * 0.95;
      bx.globalAlpha = 0.65 * Math.sin(ph * Math.PI);
      bx.fillStyle = i % 3 ? '#c8b48a' : '#9a9488';
      bx.fillRect(gx, gy, sz * 0.022, sz * 0.022);
    }
    bx.globalAlpha = 1;
  }
  if (state && state.danse > 0) {
    // Danse Macabre: ghostly green-violet wisps dance in a ring at the necromancer's feet
    for (let i = 0; i < 6; i++) {
      const a = spinAngle(t, 700) + (i / 6) * Math.PI * 2,
        hop = Math.abs(Math.sin(t / 240 + i * 1.3));
      bx.globalAlpha = 0.45 + 0.3 * hop;
      bx.fillStyle = i % 2 ? '#66ffaa' : '#aa77ff';
      bx.shadowColor = bx.fillStyle;
      bx.shadowBlur = 6;
      bx.beginPath();
      bx.arc(
        x + Math.cos(a) * sz * 0.42,
        y - sz * 0.04 + Math.sin(a) * sz * 0.08 - hop * sz * 0.08,
        sz * 0.03,
        0,
        Math.PI * 2
      );
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  if (state && state.silence > 0) {
    // Grey bars across the wizard (silenced)
    bx.globalAlpha = 0.18 + 0.08 * Math.sin(t / 400);
    bx.fillStyle = '#444444';
    for (let i = 0; i < 3; i++) {
      bx.fillRect(x - sz * 0.4, wy - sz * 0.3 + i * sz * 0.28, sz * 0.8, sz * 0.07);
    }
    bx.globalAlpha = 1;
    bx.strokeStyle = `rgba(80,80,80,${0.4 + 0.15 * Math.sin(t / 320)})`;
    bx.lineWidth = 1;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.corruption > 0) {
    // Dark purple swirl beneath the wizard
    bx.globalAlpha = 0.12 + 0.06 * Math.sin(t / 350);
    bx.fillStyle = '#550077';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const a = t / 600 + (i / 4) * Math.PI * 2;
      bx.globalAlpha = 0.4 + 0.2 * Math.sin(t / 300 + i * 1.6);
      bx.fillStyle = i % 2 ? '#9944cc' : '#330044';
      bx.shadowColor = '#9944cc';
      bx.shadowBlur = 4;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * sz * 0.55, wy + Math.sin(a) * sz * 0.3, sz * 0.025, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  // Siren's Veil (Thessaly): a sea-green and pearl shimmer of glints drifting round her, so the eye slides off
  if (state && state.veil > 0) {
    bx.save();
    for (let i = 0; i < 7; i++) {
      const a = spinAngle(t, 5200) + (i / 7) * Math.PI * 2,
        r = sz * (0.5 + 0.12 * Math.sin(t / 600 + i * 1.7)),
        gx = x + Math.cos(a) * r,
        gy = wy + Math.sin(a) * r * 0.55 - sz * 0.1 + Math.sin(t / 450 + i) * sz * 0.08,
        tw = 0.45 + 0.45 * Math.sin(t / 220 + i * 2.3);
      bx.globalAlpha = tw;
      bx.fillStyle = i % 2 ? '#f2f7ff' : '#7fe8d8';
      bx.shadowColor = bx.fillStyle;
      bx.shadowBlur = 8;
      bx.beginPath();
      bx.arc(gx, gy, 1.6 + tw * 1.6, 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
  }
  if (state && state.invisible > 0) {
    const gv = 0.18 + 0.12 * Math.sin(t / 280);
    bx.beginPath();
    bx.arc(x, wy, sz * 0.78, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(180,160,232,${gv * 3})`;
    bx.lineWidth = 1.5;
    bx.shadowColor = '#b8a0e8';
    bx.shadowBlur = 8;
    bx.stroke();
    bx.shadowBlur = 0;
    for (let i = 0; i < 3; i++) {
      const a = t / 700 + (i / 3) * Math.PI * 2;
      const ox = Math.cos(a) * sz * 0.5,
        oy = Math.sin(a) * sz * 0.28;
      bx.globalAlpha = 0.3 + 0.2 * Math.sin(t / 350 + i * 2.1);
      bx.fillStyle = '#b8a0e8';
      bx.beginPath();
      bx.arc(x + ox, wy + oy, sz * 0.045, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
  }
  if (state && state.stoneskin > 0 && state.stoneskinHp > 0 && !state.wardElem) {
    // Three chunky rock chunks (only without ward orbiters, which draw a boulder per 10 HP instead) orbiting in an ellipse
    const rockCols = [
      ['#8b7355', '#6b5335'],
      ['#a08060', '#7a6040'],
      ['#7a6244', '#5a4a2c']
    ];
    const rockVerts = [
      [1.0, 0.62, 0.88, 0.7, 0.82],
      [0.78, 1.0, 0.65, 0.85, 0.72],
      [0.9, 0.68, 1.0, 0.74, 0.8]
    ];
    for (let i = 0; i < 3; i++) {
      const angle = t / 1400 + (i / 3) * Math.PI * 2;
      const orbitR = sz * 0.82;
      const rx = x + Math.cos(angle) * orbitR;
      const ry = wy + Math.sin(angle) * orbitR * 0.48;
      const rockSz = sz * (0.058 + 0.008 * i);
      bx.save();
      bx.translate(rx, ry);
      bx.rotate(spinAngle(t, 900) + i * 1.4);
      bx.globalAlpha = 0.82 + 0.15 * Math.sin(t / 500 + i * 1.3);
      bx.fillStyle = rockCols[i][0];
      bx.shadowColor = rockCols[i][1];
      bx.shadowBlur = 5;
      bx.beginPath();
      const verts = rockVerts[i];
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2;
        const r = rockSz * verts[j];
        if (j === 0) bx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else bx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
    }
    bx.globalAlpha = 1;
  }
  if (state && state.stonesoul > 0) {
    bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 600);
    bx.fillStyle = '#b08040';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.strokeStyle = `rgba(176,128,64,${0.28 + 0.1 * Math.sin(t / 700)})`;
    bx.lineWidth = 2;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
    bx.stroke();
  }
  if (state && state.infernalGate > 0) {
    // Infernal Mantle (out of the Infernal Gate): a burning ring of fire at his feet, flames licking up from its rim
    const rx = sz * 0.78,
      ry = sz * 0.15,
      gy = y + sz * 0.15; // pre-squash numbers: this lands it on the floor under his feet
    bx.save();
    const g = bx.createRadialGradient(x, gy, 0, x, gy, rx);
    g.addColorStop(0, 'rgba(20,0,0,.85)');
    g.addColorStop(0.7, 'rgba(90,10,0,.6)');
    g.addColorStop(1, 'rgba(255,80,0,0)');
    bx.fillStyle = g;
    bx.beginPath();
    bx.ellipse(x, gy, rx, ry, 0, 0, Math.PI * 2);
    bx.fill();
    bx.strokeStyle = `rgba(255,${120 + Math.round(60 * Math.sin(t / 120))},40,.9)`;
    bx.lineWidth = 2.5;
    bx.shadowColor = '#ff5500';
    bx.shadowBlur = 14;
    bx.beginPath();
    bx.ellipse(x, gy, rx, ry, 0, 0, Math.PI * 2);
    bx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = spinAngle(t, 2600) + (i / 10) * Math.PI * 2,
        fx = x + Math.cos(a) * rx,
        fy = gy + Math.sin(a) * ry;
      const h = sz * (0.07 + 0.05 * (0.5 + 0.5 * Math.sin(t / 90 + i * 1.7)));
      bx.globalAlpha = 0.55 + 0.35 * Math.sin(t / 110 + i);
      bx.fillStyle = i % 2 ? '#ffaa33' : '#ff4411';
      bx.beginPath();
      bx.moveTo(fx - sz * 0.02, fy);
      bx.quadraticCurveTo(fx, fy - h * 1.3, fx + sz * 0.02, fy);
      bx.fill();
    }
    bx.restore();
  }
  if (state && state.blink > 0) {
    const wy2 = y - sz * 0.5;
    for (let off = 0; off < 2; off++) {
      const phase = ((t + off * 700) % 1400) / 1400;
      const r = sz * (0.55 + phase * 0.35);
      const alpha = (1 - phase) * 0.5;
      bx.beginPath();
      bx.arc(x, wy2, r, 0, Math.PI * 2);
      bx.strokeStyle = `rgba(180,140,255,${alpha})`;
      bx.lineWidth = 1.5;
      bx.stroke();
    }
    const gv = 0.06 + 0.04 * Math.sin(t / 250);
    bx.beginPath();
    bx.arc(x, y - sz * 0.5, sz * 0.72, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(200,160,255,${gv * 4})`;
    bx.lineWidth = 2;
    bx.shadowColor = '#cc99ff';
    bx.shadowBlur = 8;
    bx.stroke();
    bx.shadowBlur = 0;
  }
  // Plague: green toxic aura
  if (state && state.plague > 0) {
    bx.globalAlpha = 0.09 + 0.05 * Math.sin(t / 280);
    bx.fillStyle = '#33bb22';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const phase = (t / 900 + i * 0.25) % 1;
      const px = x + Math.sin(t / 400 + i * 1.7) * sz * 0.2,
        py = y - phase * sz * 0.85;
      const alpha = phase < 0.6 ? phase * 1.2 : Math.max(0, (1 - phase) * 3) * 0.7;
      bx.globalAlpha = alpha;
      bx.fillStyle = '#44dd22';
      bx.shadowColor = '#33bb22';
      bx.shadowBlur = 4;
      bx.beginPath();
      bx.arc(px, py, sz * 0.022, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  // Maggot Cloud: buzzing dark dots
  if (state && state.maggotCloud > 0) {
    for (let i = 0; i < 6; i++) {
      const a = (t / 400 + (i / 6) * Math.PI * 2) % (Math.PI * 2);
      const r = sz * (0.65 + 0.08 * Math.sin(t / 220 + i * 1.3));
      bx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 180 + i);
      bx.fillStyle = '#334400';
      bx.shadowColor = '#667700';
      bx.shadowBlur = 3;
      bx.beginPath();
      bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.45, sz * 0.018, 0, Math.PI * 2);
      bx.fill();
    }
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  }
  // Enthralled: purple swirl rings
  if (state && state.enthralled > 0) {
    for (let off = 0; off < 2; off++) {
      const phase = (t / 800 + off * 0.5) % 1;
      const r = sz * (0.55 + phase * 0.35);
      bx.beginPath();
      bx.arc(x, wy, r, 0, Math.PI * 2);
      bx.strokeStyle = `rgba(180,80,255,${(1 - phase) * 0.5})`;
      bx.lineWidth = 2;
      bx.stroke();
    }
    const rot = spinAngle(t, 500);
    bx.strokeStyle = `rgba(180,80,255,${0.35 + 0.15 * Math.sin(t / 280)})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.72, rot, rot + Math.PI * 0.7);
    bx.stroke();
    bx.beginPath();
    bx.arc(x, wy, sz * 0.72, rot + Math.PI, rot + Math.PI * 1.7);
    bx.stroke();
  }
  // Controlled (Thessaly's Control): a gold puppeteer's cross-bar over the head, its strings down to the
  // shoulders and hands, swaying
  if (state && state.controlled > 0) {
    const sway = Math.sin(t / 420) * sz * 0.06,
      top = wy - sz * 1.45,
      bw = sz * 0.42;
    bx.save();
    bx.strokeStyle = `rgba(255,214,110,${0.7 + 0.2 * Math.sin(t / 300)})`;
    bx.shadowColor = '#ffcc66';
    bx.shadowBlur = 6;
    bx.lineWidth = 2.5;
    bx.beginPath();
    bx.moveTo(x - bw + sway, top);
    bx.lineTo(x + bw + sway, top);
    bx.moveTo(x + sway, top - sz * 0.12);
    bx.lineTo(x + sway, top + sz * 0.12);
    bx.stroke();
    bx.lineWidth = 1;
    bx.globalAlpha = 0.75;
    const ends = [
      [-bw, -0.32, -0.05],
      [bw, 0.32, -0.05],
      [-bw * 0.6, -0.42, 0.35],
      [bw * 0.6, 0.42, 0.35]
    ];
    bx.beginPath();
    for (const [sx, ex, ey] of ends) {
      bx.moveTo(x + sx + sway, top);
      bx.lineTo(x + ex * sz + sway * 0.3, wy + ey * sz);
    }
    bx.stroke();
    bx.restore();
  }
  // Arcane Weave: one Arcane rune (Ω ∞ Ψ θ) orbits per empowered strike left, joined by a faint
  // woven thread; each charge used drops a rune. Runes passing behind the wizard dim and shrink.
  if (state && state.arcaneWeave > 0) {
    const n = Math.min(state.arcaneWeave, 4),
      runes = ['Ω', '∞', 'Ψ', 'θ'];
    const rx = sz * 0.78,
      ry = sz * 0.2,
      cy = wy + sz * 0.12;
    bx.save();
    bx.strokeStyle = `rgba(210,160,255,${0.35 + 0.1 * Math.sin(t / 400)})`;
    bx.lineWidth = 1.5;
    bx.setLineDash([sz * 0.04, sz * 0.05]);
    bx.lineDashOffset = -t / 40;
    bx.beginPath();
    bx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.setLineDash([]);
    bx.textAlign = 'center';
    bx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const a = t / 1100 + (i / n) * Math.PI * 2,
        depth = (Math.sin(a) + 1) / 2; // 0 = behind, 1 = in front
      const gx = x + Math.cos(a) * rx,
        gy = cy + Math.sin(a) * ry;
      bx.globalAlpha = (0.5 + 0.5 * depth) * (0.85 + 0.15 * Math.sin(t / 260 + i * 1.7));
      bx.font = `bold ${Math.round(sz * (0.15 + 0.07 * depth))}px serif`;
      bx.shadowColor = '#bb66ff';
      bx.shadowBlur = 14;
      bx.fillStyle = '#ffe9a8';
      bx.fillText(runes[i], gx, gy);
    }
    bx.restore();
  }
  // Spellbound: pulsing purple chain on this wizard (they have the debuff)
  if (state && state.spellbound) {
    bx.strokeStyle = `rgba(140,40,200,${0.45 + 0.2 * Math.sin(t / 350)})`;
    bx.lineWidth = 2;
    bx.shadowColor = '#8822cc';
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.76, 0, Math.PI * 2);
    bx.stroke();
    bx.shadowBlur = 0;
    bx.globalAlpha = 0.55 + 0.2 * Math.sin(t / 300);
    bx.fillStyle = '#aa44ff';
    bx.font = `${Math.round(sz * 0.15)}px serif`;
    bx.textAlign = 'center';
    bx.fillText('⛓', x, wy - sz * 0.58);
    bx.globalAlpha = 1;
  }
  // Dread: a dark shadow pooling and pulsing around the wizard
  if (state && state.dread) {
    bx.globalAlpha = 0.14 + 0.08 * Math.sin(t / 240);
    bx.fillStyle = '#3a0a5a';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.66, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.strokeStyle = `rgba(150,60,210,${0.35 + 0.2 * Math.sin(t / 320)})`;
    bx.lineWidth = 1.5;
    bx.shadowColor = '#6a1aa0';
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.66, 0, Math.PI * 2);
    bx.stroke();
    bx.shadowBlur = 0;
  }
  // Bewitched: mirror shimmer
  if (state && state.bewitched) {
    bx.globalAlpha = 0.12 + 0.07 * Math.sin(t / 300);
    bx.fillStyle = '#ff88ff';
    bx.beginPath();
    bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.strokeStyle = `rgba(255,140,255,${0.4 + 0.2 * Math.sin(t / 280)})`;
    bx.lineWidth = 1.5;
    bx.shadowColor = '#ff88ff';
    bx.shadowBlur = 7;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
    bx.stroke();
    bx.shadowBlur = 0;
  }
  // Blades (Weizan): orbiting silver blades
  if (state && state.blades > 0) {
    const n = state.blades;
    for (let i = 0; i < n; i++) {
      const a = t / 800 + (i / n) * Math.PI * 2;
      const bx2 = x + Math.cos(a) * sz * 0.82,
        by2 = wy + Math.sin(a) * sz * 0.46;
      bx.save();
      bx.translate(bx2, by2);
      bx.rotate(a + Math.PI / 4);
      bx.globalAlpha = 0.85 + 0.12 * Math.sin(t / 300 + i * 1.4);
      bx.fillStyle = '#ccddff';
      bx.shadowColor = '#aabbee';
      bx.shadowBlur = 6;
      bx.beginPath();
      bx.moveTo(0, -sz * 0.075);
      bx.lineTo(sz * 0.018, sz * 0.075);
      bx.lineTo(-sz * 0.018, sz * 0.075);
      bx.closePath();
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
    }
    bx.globalAlpha = 1;
  }
  bx.restore(); // end of the aura oval
  // Fathom (Nerissa's shark familiar): swims a wide loop around her, nose first, rising and dipping
  // (hidden while he's away biting: a shark projectile leaving from her side)
  if (
    state &&
    state.shark > 0 &&
    !(gs.projs || []).some(p => p.element === 'shark' && !p.done && Math.abs(p.x1 - x) < bW * 0.15)
  ) {
    // a loop around her chest, kept close enough to stay on screen at the scene's edge
    const a = t / 1700,
      sx = x + Math.cos(a) * sz * 0.55,
      sy = y - sz * 0.78 + Math.sin(a) * sz * 0.14 + Math.sin(t / 400) * sz * 0.03;
    const depth = 0.82 + 0.22 * Math.sin(a); // nearer (bigger) on the front half of the loop
    drawShark(sx, sy, sz * 0.42 * depth, -Math.sin(a) >= 0 ? 1 : -1, t, 0.95, Math.cos(a) * 0.15);
  }
  // Ward orbiters on the far side, behind the sprite
  if (shielded > 0) {
    drawWardOrbiters(x, y - sz * 0.62, sz, state, 'back', fShield, t);
    if (state && state.wardInner)
      state.wardInner.forEach((l, i) =>
        drawWardOrbiters(
          x,
          y - sz * 0.62,
          sz * (WARD_INNER_SCALE[i] || 0.4),
          l,
          'back',
          fShield,
          t + 7000 * (i + 1)
        )
      );
  }
  // Minions keep the original (pre-WIZ_GROW) size and spacing, standing on the same floor
  const minionDir = flip ? 1 : -1,
    msz = sz / seatSpriteHeight(who) / wizGrow(),
    mwy = y - msz * 0.5;
  // Simulacra (Mirel): ghostly wizard clones, same sprite/animation as the caster
  if (state && state.simulacra && state.simulacra.length > 0) {
    const simSz = msz * 0.62;
    state.simulacra.forEach((sim, i) => {
      const sx = x + minionDir * (i === 0 ? msz * 1.5 : msz * 2.6);
      const pulse = 0.5 + 0.15 * Math.sin(t / 600 + i);
      const bob = Math.sin(t / 500 + i * 2) * simSz * 0.04;
      bx.save();
      bx.globalAlpha = pulse;
      const img = sprites[who];
      if (img && spriteStatus[who] === 'ready') {
        bx.shadowColor = '#4466dd';
        bx.shadowBlur = 12;
        drawSprite(img, 'idle', animState[who].frame % ANIM_FRAMES.idle, sx, y + bob, simSz, flip);
        bx.shadowBlur = 0;
      } else {
        bx.fillStyle = '#88aaff';
        bx.shadowColor = '#4466dd';
        bx.shadowBlur = 8;
        bx.beginPath();
        bx.arc(sx, mwy, msz * 0.22, 0, Math.PI * 2);
        bx.fill();
        bx.font = `${Math.round(msz * 0.16)}px serif`;
        bx.textAlign = 'center';
        bx.fillText('👤', sx, mwy + msz * 0.07);
        bx.shadowBlur = 0;
      }
      bx.restore();
      bx.globalAlpha = 1;
    });
  }
  const fVine = auraFade(who, 'entangle', !!(state && state.entangled > 0));
  if (fVine > 0) drawEntangleVines(x0, y, sz, fVine, t, 'back');
  if (state && state.invisible > 0) bx.globalAlpha = 0.35;
  else if (state && state.infernalGate > 0) bx.globalAlpha = 0.55 + 0.25 * Math.sin(t / 180);
  else if (state && state.blink > 0) bx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 350));
  if (state && state.stoneskin > 0 && state.stoneskinHp > 0) bx.filter = 'grayscale(0.75) sepia(0.15)';
  const img = sprites[who];
  if (img && spriteStatus[who] === 'ready') {
    const lift = animName === 'cast' ? -sz * 0.06 : 0;
    const shake = animName === 'hit' ? Math.sin(t / 60) * sz * 0.03 : 0;
    const bob = animName === 'idle' ? Math.sin(t / 500 + x) * sz * 0.015 : 0;
    // Drawn a bit taller than sz: the auras around it (radius ~0.82×sz) still enclose it
    const sk = gs[who] && skinOn(gs[who]);
    drawSprite(
      img,
      animName,
      animState[who].frame,
      x,
      y + lift + shake + bob,
      sz * SPRITE_SCALE,
      flip,
      seatSpriteWidth(who),
      sk ? { col: sk.col, alpha: sk.alpha, shine: sk.shine } : null
    );
    drawStaffGlow(
      who,
      img,
      animName,
      x,
      y + lift + shake + bob,
      sz * SPRITE_SCALE,
      flip,
      seatSpriteWidth(who),
      t
    );
  } else {
    if (flip) {
      bx.scale(-1, 1);
      x = -x;
    }
    const bob = animName === 'idle' ? Math.sin(t / 500 + x) * 0.015 * sz : 0;
    const lift = animName === 'cast' ? -sz * 0.06 : 0;
    const shake = animName === 'hit' ? Math.sin(t / 60) * 0.03 * sz : 0;
    const dy = bob + lift + shake;
    bx.fillStyle = col;
    bx.beginPath();
    bx.moveTo(x - sz * 0.33, y + dy);
    bx.lineTo(x - sz * 0.27, y - sz * 0.48 + dy);
    bx.lineTo(x + sz * 0.27, y - sz * 0.48 + dy);
    bx.lineTo(x + sz * 0.33, y + dy);
    bx.closePath();
    bx.fill();
    bx.beginPath();
    bx.moveTo(x - sz * 0.27, y - sz * 0.48 + dy);
    bx.lineTo(x, y - sz * 1.12 + dy);
    bx.lineTo(x + sz * 0.27, y - sz * 0.48 + dy);
    bx.closePath();
    bx.fill();
    bx.fillStyle = 'rgba(0,0,0,0.25)';
    bx.fillRect(x - sz * 0.31, y - sz * 0.5 + dy, sz * 0.62, sz * 0.07);
    bx.fillStyle = '#f5deb3';
    bx.beginPath();
    bx.ellipse(x, y - sz * 0.63 + dy, sz * 0.19, sz * 0.21, 0, 0, Math.PI * 2);
    bx.fill();
    bx.fillStyle = '#222';
    bx.fillRect(x - sz * 0.1, y - sz * 0.68 + dy, sz * 0.055, sz * 0.055);
    bx.fillRect(x + sz * 0.04, y - sz * 0.68 + dy, sz * 0.055, sz * 0.055);
    const sfx = x + sz * 0.3,
      stopY = y - sz * 0.88 + dy + (animName === 'cast' ? -sz * 0.07 : 0);
    bx.strokeStyle = '#8B6914';
    bx.lineWidth = 2.5;
    bx.beginPath();
    bx.moveTo(sfx, y + dy);
    bx.lineTo(sfx, stopY);
    bx.stroke();
    const op = 0.5 + 0.5 * Math.sin(t / 400);
    bx.fillStyle = animName === 'cast' ? `rgba(255,220,50,${0.8 + op * 0.2})` : col;
    bx.shadowColor = animName === 'cast' ? '#ffff88' : col;
    bx.shadowBlur = animName === 'cast' ? 18 : 7;
    bx.beginPath();
    bx.arc(sfx, stopY, sz * 0.09, 0, Math.PI * 2);
    bx.fill();
    bx.shadowBlur = 0;
    bx.fillStyle = '#2a1a4a';
    bx.fillRect(x - sz * 0.24, y - sz * 0.02 + dy, sz * 0.17, sz * 0.08);
    bx.fillRect(x + sz * 0.07, y - sz * 0.02 + dy, sz * 0.17, sz * 0.08);
  }
  bx.restore();
  if (fVine > 0) drawEntangleVines(x0, y, sz, fVine, t, 'front');
  // Ward orbiters on the near side, in front of the sprite (x0: the fallback figure flips x)
  if (shielded > 0) {
    if (state && state.wardInner) {
      drawInnerWardRings(x0, y, sz, state.wardInner, fShield, t);
      state.wardInner.forEach((l, i) => {
        if (l.sealed) drawWardSeal(x0, y, sz, WARD_INNER_SCALE[i] || 0.4, fShield, t + 5000 * (i + 1));
      });
      state.wardInner.forEach((l, i) =>
        drawWardOrbiters(
          x0,
          y - sz * 0.62,
          sz * (WARD_INNER_SCALE[i] || 0.4),
          l,
          'front',
          fShield,
          t + 7000 * (i + 1)
        )
      );
    }
    drawWardOrbiters(x0, y - sz * 0.62, sz, state, 'front', fShield, t);
    if (state && state.wardSealed) drawWardSeal(x0, y, sz, 1.06, fShield, t);
  }
  // Bone Totem (Gretch): planted on the floor beside him, toward the foe, in front of his sprite and ward
  drawBoneTotem(x0, y, sz, who, flip, auraFade(who, 'boneTotem', !!(state && state.boneTotem > 0)), t);
  // Skeletons stand in front of their master and his ward, so they're drawn last
  if (state && state.skeletons && state.skeletons.length)
    drawSkeletons(x, y, sz, who, flip, state.skeletons, t);
  if (state && state.guards > 0) drawBodyguards(x, y, sz, who, flip, state.guards, t);
}
// Entangle (Sylvara): thorny vines burst from the ground and coil up the wizard's legs, so it's plain who's
// held (in a field battle they can't move, see js/field_battle.js). Three stems wind round in a helix; the
// parts behind the legs are drawn before the sprite ('back'), the rest in front ('front'), so they wrap.
// `f` (auraFade) grows them up out of the ground and lets them sink back when the curse ends.
function drawEntangleVines(x, y, sz, f, t, side) {
  const H = sz * 0.62 * f,
    R = sz * 0.24,
    N = 30;
  bx.save();
  bx.lineCap = 'round';
  if (side === 'back') {
    // the churned earth and roots they came up through
    bx.globalAlpha = 0.75 * f;
    bx.fillStyle = '#2e2212';
    bx.beginPath();
    bx.ellipse(x, y, sz * 0.34, sz * 0.075, 0, 0, Math.PI * 2);
    bx.fill();
    bx.strokeStyle = '#3f6b25';
    bx.lineWidth = Math.max(1.5, sz * 0.022);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4,
        r = sz * (0.3 + 0.06 * Math.sin(i * 2.3));
      bx.beginPath();
      bx.moveTo(x + Math.cos(a) * sz * 0.12, y + Math.sin(a) * sz * 0.03);
      bx.quadraticCurveTo(
        x + Math.cos(a + 0.4) * r * 0.8,
        y + Math.sin(a + 0.4) * r * 0.2,
        x + Math.cos(a) * r,
        y + Math.sin(a) * r * 0.24
      );
      bx.stroke();
    }
  }
  bx.globalAlpha = f;
  const sway = Math.sin(t / 900) * 0.25;
  for (let i = 0; i < 3; i++) {
    const ph = (i / 3) * Math.PI * 2;
    const at = s => {
      const a = s * Math.PI * 3.2 + ph + sway * s,
        r = R * (1 - s * 0.35) * (1 + 0.08 * Math.sin(t / 400 + i + s * 6));
      return { x: x + Math.cos(a) * r, y: y - s * H + Math.sin(a) * r * 0.28, front: Math.sin(a) > 0, s };
    };
    // the stem, a segment at a time on the side it's on
    for (let k = 0; k < N; k++) {
      const p = at(k / N),
        q = at((k + 1) / N);
      if ((side === 'front') !== q.front) continue;
      const w = sz * 0.065 * (1 - p.s * 0.55);
      bx.strokeStyle = q.front ? '#3d8a2c' : '#1f4a17';
      bx.lineWidth = Math.max(1.2, w);
      bx.beginPath();
      bx.moveTo(p.x, p.y);
      bx.lineTo(q.x, q.y);
      bx.stroke();
      if (q.front) {
        // a highlight down the stem
        bx.strokeStyle = 'rgba(160,230,120,0.5)';
        bx.lineWidth = Math.max(0.6, w * 0.3);
        bx.beginPath();
        bx.moveTo(p.x, p.y - w * 0.25);
        bx.lineTo(q.x, q.y - w * 0.25);
        bx.stroke();
      }
      // thorns and leaves along it
      if (k % 5 === 2) {
        const dir = q.x > p.x ? 1 : -1;
        if (k % 10 === 2) {
          bx.fillStyle = q.front ? '#6ccf4a' : '#2f6a22';
          bx.beginPath();
          bx.ellipse(
            q.x + dir * sz * 0.04,
            q.y - sz * 0.02,
            sz * 0.05,
            sz * 0.022,
            dir * 0.6,
            0,
            Math.PI * 2
          );
          bx.fill();
        } else {
          bx.strokeStyle = q.front ? '#c8d890' : '#4a5a30';
          bx.lineWidth = Math.max(0.8, sz * 0.012);
          bx.beginPath();
          bx.moveTo(q.x, q.y);
          bx.lineTo(q.x - dir * sz * 0.03, q.y - sz * 0.035);
          bx.stroke();
        }
      }
    }
    // a curled tip, in front once it's grown
    if (side === 'front' && f > 0.6) {
      const p = at(1);
      bx.strokeStyle = '#4fa036';
      bx.lineWidth = Math.max(1, sz * 0.018);
      bx.beginPath();
      bx.arc(p.x, p.y - sz * 0.03, sz * 0.03, Math.PI * 0.5 + i, Math.PI * 2 + i);
      bx.stroke();
    }
  }
  bx.restore();
}
// Bone Totem (Gretch's regen buff): sprites/bonetotem.png planted on the floor on the foe's side of
// him, in front of his sprite and ward. It rises out of the ground as it phases in (fade = auraFade), sways a little
// and pulses with a sickly green glow. A missing file falls back to a bone-coloured skull circle.
const boneTotemImg = { img: new Image(), ready: false };
boneTotemImg.img.onload = () => {
  boneTotemImg.ready = true;
};
boneTotemImg.img.src = 'sprites/bonetotem.png';
const BONE_TOTEM_HEIGHT = 0.5,
  BONE_TOTEM_DX = 0.18; // in units of the caster's drawn height
function drawBoneTotem(x, y, sz, who, flip, fade, t) {
  if (fade <= 0) return;
  const hsz = sz * SPRITE_SCALE,
    h = hsz * BONE_TOTEM_HEIGHT; // sized from the caster's own drawn height
  const tx = x + (flip ? 1 : -1) * hsz * BONE_TOTEM_DX;
  bx.save();
  bx.globalAlpha = fade; // its own object: stays solid even while its caster is Vanished
  if (boneTotemImg.ready) {
    const img = boneTotemImg.img,
      w = (h * img.naturalWidth) / img.naturalHeight,
      rise = (1 - fade) * h * 0.25;
    const glow = 0.5 + 0.5 * Math.sin(t / 520);
    bx.translate(tx, y + rise);
    bx.rotate(Math.sin(t / 1400) * 0.015);
    bx.shadowColor = `rgba(85,170,51,${0.45 + 0.35 * glow})`;
    bx.shadowBlur = 10 + 8 * glow;
    if (!flip) bx.scale(-1, 1);
    bx.drawImage(img, -w / 2, -h, w, h);
  } else {
    const r = h * 0.12,
      cy = y - r;
    bx.fillStyle = '#cccc88';
    bx.shadowColor = '#aa9944';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(tx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.fillStyle = '#553300';
    bx.beginPath();
    bx.arc(tx, cy, r * 0.4, 0, Math.PI * 2);
    bx.fill();
  }
  bx.restore();
}
// Skeletons (Valdris): one sprite per summon strength (see SKELETON_SPRITES), or a bone-coloured
// circle if that art is missing. Up to five stand guard on the foe's side of their master
// (SKELETON_SLOTS), back row first so the front row overlaps it, with the tallest in the back row. Sized from the master's drawn
// height, so they shrink with him on small screens and in 3–4 seat duels.
function drawSkeletons(x, y, sz, who, flip, skels, t) {
  const dir = flip ? 1 : -1,
    hsz = (sz * SPRITE_SCALE) / seatSpriteHeight(who);
  // Back-row slots (drawn first) go to the tallest skeletons, so the short ones in front never hide them
  const slots = SKELETON_SLOTS.slice(0, skels.length)
    .slice()
    .sort((a, b) => a[1] - b[1]);
  const order = skels.map((k, i) => i).sort((a, b) => (skels[b].tier || 2) - (skels[a].tier || 2));
  slots.forEach((s, j) => {
    const i = order[j],
      skel = skels[i],
      [dx, dy, sc] = s;
    const sx = x + dir * hsz * dx,
      fy = y + dy * hsz,
      h = hsz * SKELETON_HEIGHT[(skel.tier || 2) - 1] * sc;
    const img = skeletonSprite(skel.tier);
    if (img) {
      // Stands on the floor and faces the same way as its master; stronger summons stand taller
      const bob = Math.sin(t / 450 + i * 1.7) * hsz * 0.004;
      bx.save();
      bx.globalAlpha = 0.97;
      drawSprite(img, 'idle', 0, sx, fy + bob, h, flip);
      bx.restore();
      return;
    }
    const r = h * 0.22,
      cy = fy - r;
    bx.globalAlpha = 0.85;
    bx.fillStyle = '#ccccbb';
    bx.shadowColor = '#aaaaaa';
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(sx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.fillStyle = '#333';
    bx.font = `${Math.round(r * 0.8)}px serif`;
    bx.textAlign = 'center';
    bx.fillText('💀', sx, cy + r * 0.3);
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  });
}

// Bodyguards (Thessaly's hired swords): the halberdier still (sprites/halberdier.png), smaller, standing in front of
// her on the foe's side like skeletons do (same slots), facing the way she faces.
const BODYGUARD_HEIGHT = 0.7; // fraction of the master's drawn height
const bodyguardImg = { img: new Image(), ready: false };
bodyguardImg.img.onload = () => {
  bodyguardImg.ready = true;
};
bodyguardImg.img.src = 'sprites/halberdier.png';
function drawBodyguards(x, y, sz, who, flip, n, t) {
  const dir = flip ? 1 : -1,
    hsz = (sz * SPRITE_SCALE) / seatSpriteHeight(who);
  const slots = [
    [0.62, -0.05, 0.92],
    [0.32, 0, 1]
  ].slice(0, Math.min(n, 2)); // the far one first, so the near one overlaps it
  slots.forEach(([dx, dy, sc], i) => {
    const sx = x + dir * hsz * dx,
      fy = y + dy * hsz,
      h = hsz * BODYGUARD_HEIGHT * sc;
    if (bodyguardImg.ready) {
      const bob = Math.sin(t / 520 + i * 2.1) * hsz * 0.003;
      bx.save();
      bx.globalAlpha = 0.98;
      drawSprite(bodyguardImg.img, 'idle', 0, sx, fy + bob, h, flip);
      bx.restore();
      return;
    }
    const r = h * 0.18,
      cy = fy - h * 0.5;
    bx.globalAlpha = 0.9;
    bx.fillStyle = '#b8c0cc';
    bx.shadowColor = '#ddaa22';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(sx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  });
}

function tickParts() {
  gs.parts = gs.parts.filter(p => p.life > 0);
  gs.parts.forEach(p => {
    p.x += p.vx * fk;
    p.y += p.vy * fk;
    if (!p.noGrav) p.vy += 0.18 * fk;
    p.life -= p.dec * fk;
    bx.globalAlpha = p.fin ? p.life * Math.min(1, (1 - p.life) / p.fin) : p.life; // p.fin: share of its life spent fading in
    bx.fillStyle = p.col;
    bx.shadowColor = p.col;
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
    bx.fill();
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}

const MANA_BURN_FIRE_COLS = ['#44aaff', '#66ccff', '#0088ff', '#aaddff', '#2299ee'];
function tickManaBurnFire() {
  const now = Date.now();
  gs.manaBurnFires = gs.manaBurnFires.filter(f => now < f.end);
  gs.manaBurnFires.forEach(f => {
    const n = 2 + (_rng() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const col = MANA_BURN_FIRE_COLS[Math.floor(_rng() * MANA_BURN_FIRE_COLS.length)];
      const spread = bW * 0.018;
      gs.parts.push({
        x: f.x + (_rng() - 0.5) * spread * 2,
        y: f.y + (_rng() - 0.5) * spread,
        col,
        vx: (_rng() - 0.5) * 1.2,
        vy: -(2.5 + _rng() * 3.5),
        sz: 1.5 + _rng() * 3,
        life: 1,
        dec: 0.018 + _rng() * 0.022
      });
    }
  });
}

function spawnParts(x, y, col, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = _rng() * Math.PI * 2,
      sp = 1.5 + _rng() * 3.5;
    gs.parts.push({
      x,
      y,
      col,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.5,
      sz: 2 + _rng() * 3,
      life: 1,
      dec: 0.022 + _rng() * 0.03
    });
  }
}

function tickFloats() {
  gs.floats = gs.floats.filter(f => f.life > 0);
  gs.floats.forEach(f => {
    f.y -= 0.55 * fk;
    f.life -= 0.016 * fk;
    bx.globalAlpha = Math.min(1, f.life * 3);
    bx.fillStyle = f.col;
    bx.font = `bold ${f.sz}px Cinzel,serif`;
    bx.textAlign = 'center';
    bx.shadowColor = f.col;
    bx.shadowBlur = 10;
    bx.fillText(f.t, f.x, f.y);
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}

function addFloat(x, y, t, col, sz = 17) {
  gs.floats.push({ x, y, t, col, sz, life: 1 });
}

// ── SPELL PROJECTILES ──────────────────────────────────────
// o.arc: peak height (px) of a parabolic flight path instead of a straight line
function spawnProj(x1, y1, x2, y2, element, col, cb, o = {}) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const speeds = {
    fire: 0.038,
    lightning: 0.22,
    ice: 0.045,
    arcane: 0.042,
    physical: 0.065,
    dispel: 0.05,
    manaburn: 0.056,
    dark: 0.048,
    arcaneOrb: 0.03,
    water: 0.05,
    air: 0.07,
    shark: 0.026,
    arrow: 0.06
  };
  gs.projs.push({
    x1,
    y1,
    x2,
    y2,
    progress: 0,
    speed: speeds[element] || 0.045,
    element,
    col,
    cb,
    done: false,
    arc: o.arc || 0,
    phase: _rng() * Math.PI * 2
  });
}

// A shark swimming through the air (Nerissa's familiar, Fathom): body, fins, a beating tail and a teal
// glow. len: nose to tail; dir: +1 faces right, -1 left; tilt: radians, nose up or down.
// Fathom's art (sprites/fathom.png, facing right, with its own glow and water wisps); the vector shark
// below is the fallback while it loads or if it's missing
const FATHOM_IMG = new Image();
FATHOM_IMG.src = 'sprites/fathom.png';
function drawShark(cx, cy, len, dir, t, alpha, tilt) {
  if (FATHOM_IMG.complete && FATHOM_IMG.naturalWidth) {
    const w = len * 1.45,
      h = (w * FATHOM_IMG.naturalHeight) / FATHOM_IMG.naturalWidth,
      sw = 1 + Math.sin(t / 160) * 0.025; // a slight swimming pulse
    bx.save();
    bx.translate(cx, cy);
    bx.scale(dir * sw, 1 / sw);
    bx.rotate(tilt || 0);
    bx.globalAlpha *= alpha;
    bx.drawImage(FATHOM_IMG, -w / 2, -h / 2, w, h);
    bx.restore();
    return;
  }
  bx.save();
  bx.translate(cx, cy);
  bx.scale(dir, 1);
  bx.rotate(tilt || 0);
  bx.globalAlpha *= alpha;
  const L = len,
    H = len * 0.26,
    wag = Math.sin(t / 110) * 0.32;
  bx.shadowColor = '#5fe0ff';
  bx.shadowBlur = 10;
  const g = bx.createLinearGradient(0, -H, 0, H);
  g.addColorStop(0, '#3d5f7a');
  g.addColorStop(0.55, '#6f93ad');
  g.addColorStop(1, '#d8e8f2');
  bx.fillStyle = g;
  bx.beginPath(); // body: pointed snout at +L/2, narrowing to the tail stock at -L/2
  bx.moveTo(L * 0.5, 0);
  bx.quadraticCurveTo(L * 0.32, -H * 0.95, -L * 0.1, -H * 0.7);
  bx.quadraticCurveTo(-L * 0.38, -H * 0.42, -L * 0.46, -H * 0.08);
  bx.lineTo(-L * 0.46, H * 0.08);
  bx.quadraticCurveTo(-L * 0.36, H * 0.5, -L * 0.05, H * 0.62);
  bx.quadraticCurveTo(L * 0.32, H * 0.75, L * 0.5, 0);
  bx.fill();
  bx.shadowBlur = 0;
  bx.fillStyle = '#3d5f7a';
  bx.beginPath();
  bx.moveTo(L * 0.04, -H * 0.78);
  bx.lineTo(-L * 0.14, -H * 1.75);
  bx.lineTo(-L * 0.2, -H * 0.62);
  bx.fill(); // dorsal fin
  bx.beginPath();
  bx.moveTo(L * 0.12, H * 0.5);
  bx.lineTo(-L * 0.06, H * 1.35);
  bx.lineTo(-L * 0.08, H * 0.45);
  bx.fill(); // pectoral fin
  bx.save();
  bx.translate(-L * 0.46, 0);
  bx.rotate(wag); // tail, beating
  bx.beginPath();
  bx.moveTo(0, 0);
  bx.lineTo(-L * 0.22, -H * 1.25);
  bx.lineTo(-L * 0.12, 0);
  bx.lineTo(-L * 0.2, H * 0.85);
  bx.closePath();
  bx.fill();
  bx.restore();
  bx.fillStyle = '#0a1420';
  bx.beginPath();
  bx.arc(L * 0.3, -H * 0.18, Math.max(1, L * 0.022), 0, 6.28);
  bx.fill(); // eye
  bx.strokeStyle = 'rgba(20,40,60,.6)';
  bx.lineWidth = Math.max(0.8, L * 0.008); // gill slits
  for (let k = 0; k < 3; k++) {
    bx.beginPath();
    bx.moveTo(L * (0.16 - k * 0.035), -H * 0.3);
    bx.lineTo(L * (0.14 - k * 0.035), H * 0.2);
    bx.stroke();
  }
  bx.restore();
}

// Arcane strikes: pulsating blue orbs lobbed one after another, each on a parabola with its own
// random peak height. The strike's damage is split into ARCANE_ORB_DMG-point hits, one per orb
// (see elemStrikeVolley). onOrb(i) runs as orb i lands, then done() after the last.
const ARCANE_ORB_DMG = 5,
  ARCANE_ORB_GAP = 140;
function spawnArcaneVolley(x1, y1, x2, y2, n, onOrb, done) {
  if (simMode) {
    for (let i = 0; i < n; i++) onOrb(i);
    done();
    return;
  }
  let landed = 0;
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      const arc = bH * (0.08 + _rng() * 0.3); // random max height for each orb
      spawnProj(
        x1,
        y1,
        x2,
        y2,
        'arcaneOrb',
        '#4499ff',
        () => {
          onOrb(landed);
          if (++landed === n) done();
        },
        { arc }
      );
    }, i * ARCANE_ORB_GAP);
  }
}

function tickProjs() {
  gs.projs = gs.projs.filter(p => !p.done);
  gs.projs.forEach(p => {
    p.progress = Math.min(1, p.progress + p.speed * fk);
    const px = p.x1 + (p.x2 - p.x1) * p.progress;
    const py = p.y1 + (p.y2 - p.y1) * p.progress - (p.arc ? 4 * p.arc * p.progress * (1 - p.progress) : 0);
    if (p.element === 'fire') {
      bx.save();
      bx.beginPath();
      bx.arc(px, py, bH * 0.028, 0, Math.PI * 2);
      bx.fillStyle = '#ff5500';
      bx.shadowColor = '#ff6622';
      bx.shadowBlur = 22;
      bx.fill();
      bx.beginPath();
      bx.arc(px, py, bH * 0.012, 0, Math.PI * 2);
      bx.fillStyle = '#ffcc44';
      bx.shadowBlur = 10;
      bx.fill();
      bx.restore();
    } else if (p.element === 'lightning') {
      const segs = 7;
      const dx = (p.x2 - p.x1) / segs,
        dy = (p.y2 - p.y1) / segs;
      const len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) || 1;
      const nx = -(p.y2 - p.y1) / len,
        ny = (p.x2 - p.x1) / len;
      const jitter = bH * 0.022;
      bx.beginPath();
      bx.moveTo(p.x1, p.y1);
      for (let i = 1; i < segs; i++) {
        const mx = p.x1 + dx * i + nx * jitter * (i % 2 ? 1 : -1) * (0.5 + _rng() * 0.9);
        const my = p.y1 + dy * i + ny * jitter * (i % 2 ? 1 : -1) * (0.5 + _rng() * 0.9);
        bx.lineTo(mx, my);
      }
      bx.lineTo(p.x2, p.y2);
      bx.strokeStyle = '#ffffff';
      bx.lineWidth = 2.5;
      bx.shadowColor = '#ffee44';
      bx.shadowBlur = 18;
      bx.globalAlpha = 0.8 + 0.2 * _rng();
      bx.stroke();
      bx.beginPath();
      bx.moveTo(p.x1, p.y1);
      bx.lineTo(p.x2, p.y2);
      bx.strokeStyle = '#ffff99';
      bx.lineWidth = 1;
      bx.shadowBlur = 8;
      bx.stroke();
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
    } else if (p.element === 'ice') {
      bx.save();
      bx.translate(px, py);
      bx.rotate(p.progress * Math.PI * 3);
      bx.strokeStyle = '#aaeeff';
      bx.lineWidth = 2;
      bx.shadowColor = '#88ddff';
      bx.shadowBlur = 14;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        bx.beginPath();
        bx.moveTo(0, 0);
        bx.lineTo(Math.cos(a) * bH * 0.026, Math.sin(a) * bH * 0.026);
        bx.stroke();
      }
      bx.beginPath();
      bx.arc(0, 0, bH * 0.008, 0, Math.PI * 2);
      bx.fillStyle = '#ddf8ff';
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
    } else if (p.element === 'arcane') {
      const t = Date.now();
      const cols = ['#cc88ff', '#ff88cc', '#88ccff', '#ffcc44'];
      bx.save();
      bx.translate(px, py);
      for (let i = 0; i < 4; i++) {
        const a = t / 250 + (i / 4) * Math.PI * 2,
          r = bH * 0.018 * (0.5 + 0.5 * Math.sin(t / 300 + i));
        bx.globalAlpha = 0.75;
        bx.fillStyle = cols[i];
        bx.shadowColor = cols[i];
        bx.shadowBlur = 10;
        bx.beginPath();
        bx.arc(Math.cos(a) * r, Math.sin(a) * r, bH * 0.013, 0, Math.PI * 2);
        bx.fill();
      }
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'arcaneOrb') {
      // Pulsating blue orb with a faint trail
      const t = Date.now(),
        pulse = 0.75 + 0.25 * Math.sin(t / 90 + p.phase);
      bx.save();
      bx.translate(px, py);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.02 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#3388ff';
      bx.shadowColor = '#55aaff';
      bx.shadowBlur = 22 * pulse;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.008 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#e8f4ff';
      bx.shadowBlur = 8;
      bx.globalAlpha = 1;
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
      if (_rng() < 0.5 * fk)
        gs.parts.push({
          x: px,
          y: py,
          col: '#66aaff',
          vx: (_rng() - 0.5) * 0.6,
          vy: (_rng() - 0.5) * 0.6,
          sz: 1.5 + _rng() * 1.5,
          life: 0.7,
          dec: 0.04,
          noGrav: true
        });
    } else if (p.element === 'arrow') {
      // An arrow: a shaft, a head and fletching, pointing along its flight
      const ang =
          Math.atan2(p.y2 - p.y1, p.x2 - p.x1) - (p.arc ? Math.cos(p.progress * Math.PI) * p.arc * 4 : 0),
        L = bH * 0.07;
      bx.save();
      bx.translate(px, py);
      bx.rotate(ang);
      bx.strokeStyle = '#8a6a40';
      bx.lineWidth = 2;
      bx.beginPath();
      bx.moveTo(-L, 0);
      bx.lineTo(L * 0.4, 0);
      bx.stroke();
      bx.fillStyle = '#d8dde8';
      bx.beginPath();
      bx.moveTo(L * 0.55, 0);
      bx.lineTo(L * 0.35, -L * 0.09);
      bx.lineTo(L * 0.35, L * 0.09);
      bx.fill();
      bx.fillStyle = '#e8e0c8';
      bx.beginPath();
      bx.moveTo(-L, 0);
      bx.lineTo(-L * 1.15, -L * 0.1);
      bx.lineTo(-L * 0.8, 0);
      bx.lineTo(-L * 1.15, L * 0.1);
      bx.fill();
      bx.restore();
    } else if (p.element === 'shark') {
      // Fathom darts across, swimming through the air, nose first
      const dirX = p.x2 >= p.x1 ? 1 : -1,
        sw = Math.sin(p.progress * Math.PI * 3) * bH * 0.012;
      drawShark(px, py + sw, bH * 0.16, dirX, Date.now(), 1, Math.cos(p.progress * Math.PI * 3) * 0.12);
    } else if (p.element === 'water') {
      // A water bolt: a bright core with a trail of droplets
      const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1),
        r = bH * 0.016;
      for (let k = 1; k <= 5; k++) {
        bx.globalAlpha = 0.5 - k * 0.08;
        bx.fillStyle = '#5aa8ff';
        bx.beginPath();
        bx.arc(
          px - Math.cos(ang) * k * r * 1.3,
          py - Math.sin(ang) * k * r * 1.3 + Math.sin(k * 2 + Date.now() / 90) * 2,
          r * (1 - k * 0.14),
          0,
          6.28
        );
        bx.fill();
      }
      bx.globalAlpha = 1;
      bx.shadowColor = '#5aa8ff';
      bx.shadowBlur = 14;
      bx.fillStyle = '#d8ecff';
      bx.beginPath();
      bx.arc(px, py, r, 0, 6.28);
      bx.fill();
      bx.shadowBlur = 0;
    } else if (p.element === 'air') {
      // A gust: three pale streaks curling around each other
      const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1),
        t = Date.now();
      bx.save();
      bx.translate(px, py);
      bx.rotate(ang);
      bx.strokeStyle = 'rgba(220,255,248,.8)';
      bx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        bx.lineWidth = 2 - k * 0.4;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10,
            xx = -u * bH * 0.09,
            yy = Math.sin(u * 7 + t / 80 + k * 2.1) * bH * 0.012;
          j ? bx.lineTo(xx, yy) : bx.moveTo(xx, yy);
        }
        bx.stroke();
      }
      bx.restore();
    } else if (p.element === 'physical') {
      const dir = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
      bx.save();
      bx.translate(px, py);
      bx.rotate(dir);
      bx.strokeStyle = p.col;
      bx.lineWidth = 2.5;
      bx.shadowColor = p.col;
      bx.shadowBlur = 8;
      bx.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * bH * 0.013;
        bx.beginPath();
        bx.moveTo(-bH * 0.035, off);
        bx.lineTo(bH * 0.035, off);
        bx.stroke();
      }
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'dispel') {
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      const pulse = 0.8 + 0.2 * Math.sin(t / 120);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.024 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#ffaaff';
      bx.shadowColor = '#ff88ff';
      bx.shadowBlur = 20 * pulse;
      bx.globalAlpha = 0.85;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.01 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#ffffff';
      bx.shadowBlur = 8;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'manaburn') {
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      const pulse = 0.7 + 0.3 * Math.sin(t / 100);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.026 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#cc44ff';
      bx.shadowColor = '#aa00ff';
      bx.shadowBlur = 24 * pulse;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.01, 0, Math.PI * 2);
      bx.fillStyle = '#220033';
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.fill();
      bx.restore();
    } else if (p.element === 'dark') {
      // Shadow orb with the four Dark runes circling it, as in the Shadow Circle minigame
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.016, 0, Math.PI * 2);
      bx.fillStyle = '#1a0628';
      bx.shadowColor = '#aa44ff';
      bx.shadowBlur = 18;
      bx.fill();
      bx.font = `bold ${Math.round(bH * 0.034)}px serif`;
      bx.textAlign = 'center';
      bx.textBaseline = 'middle';
      DARK_RUNES.forEach((g, i) => {
        const a = t / 220 + (i / 4) * Math.PI * 2,
          r = bH * 0.045;
        bx.globalAlpha = 0.9;
        bx.fillStyle = '#ffffff';
        bx.shadowColor = g.glow;
        bx.shadowBlur = 10;
        bx.fillText(g.sym, Math.cos(a) * r, Math.sin(a) * r * 0.6);
      });
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.textBaseline = 'alphabetic';
      bx.restore();
    }
    if (p.progress >= 1) {
      p.done = true;
      if (p.cb) p.cb();
    }
  });
}

// ── STATUS BAR ─────────────────────────────────────────────
function refreshStatusBar() {
  document.getElementById('statusbar').innerHTML = elemStatusTags().join('');
}

// drawWiz draws status visuals from these field names (originally per-spell state); map each
// enchantment, by the spell id that cast it, onto the visual that fits it
const WIZ_VISUAL_BY_ID = {
  entangle: 'entangled',
  timedrain: 'timeDrain',
  counter: 'counter',
  candle: 'candle',
  blizzard: 'blizzard',
  singularity: 'voidCollapse',
  frostarmor: 'frostArmor',
  dragonscales: 'dragonScales',
  stonesoul: 'stonesoul',
  galvanize: 'charge',
  conductivity: 'conductivity',
  agony: 'agony',
  silence: 'silence',
  corruption: 'corruption',
  vanish: 'invisible',
  hide: 'invisible',
  blink: 'blink',
  infernalmantle: 'infernalGate',
  plague: 'plague',
  maggotcloud: 'maggotCloud',
  bonetotem: 'boneTotem',
  enthral: 'enthralled',
  control: 'controlled',
  veil: 'veil',
  arcaneweave: 'arcaneWeave',
  curseyears: 'yearsCurse',
  dansemacabre: 'danse',
  spellbind: 'spellbound',
  bewitch: 'bewitched',
  chill: 'frozen',
  frostbite: 'frozen',
  dread: 'dread',
  warpaint: 'resist',
  ironpatience: 'resist',
  heal: 'regen',
  rootsong: 'regen',
  drenched: 'drenched'
};
function wizVisuals(st) {
  const v = {
    blades: st.blades,
    skeletons: st.skeletons,
    simulacra: st.simulacra,
    shark: st.shark,
    guards: st.guards
  };
  st.effects.forEach(e => {
    const k = WIZ_VISUAL_BY_ID[e.id];
    if (k) v[k] = e.type === 'weave' ? e.charges : e.rounds || 1;
    if (e.type === 'empower') v.empowered = true;
    if (e.type === 'dot' && e.id.startsWith('dot-')) v[e.elem === 'fire' ? 'burn' : 'poison'] = 1; // strike riders
  });
  if (st.shieldType) {
    v.wardCol = wardCol(st);
    v.wardElem = st.shieldType;
    v.wardHp = st.shieldHp;
  }
  // Layered wards beneath the outer one, outermost first: drawn as smaller bubbles inside it
  if (st.shieldType && st.wardInner && st.wardInner.length)
    v.wardInner = st.wardInner
      .slice()
      .reverse()
      .map(l => ({ wardCol: elemById(l.type).col, wardElem: l.type, wardHp: l.hp, sealed: !!l.sealed }));
  if (st.wardSealed) v.wardSealed = true;
  if (st.wardSig === 'flameshield') v.flameShield = 1;
  if (st.wardSig === 'stoneskin') {
    v.stoneskin = 1;
    v.stoneskinHp = st.shieldHp;
  }
  return v;
}

// ── BATTLE LOOP ────────────────────────────────────────────
let battleRunning = false,
  gameEnded = false;
// Only ever one battle loop: starting it again (e.g. after each minigame) replaces the old one.
// Stacked loops used to tick every effect several times per frame, so attacks flashed by.
let battleRAF = 0;
function startBattleLoop() {
  cancelAnimationFrame(battleRAF);
  lastFrameTime = 0;
  battleRAF = requestAnimationFrame(battleLoop);
}
// Per-frame VFX steps are tuned for 60 fps; fk scales them by real elapsed time
let fk = 1;
function battleLoop(ts) {
  if (!battleRunning || fieldHooks) return; // a field battle: the map draws the fight
  battleRAF = requestAnimationFrame(battleLoop);
  // the stage changed size while we weren't looking (app switched away and back): fit it again
  {
    const st = bc.parentElement;
    if (st.clientWidth && (st.clientWidth !== bW || bc.height < st.clientHeight)) resizeBC();
  }
  if (exploreFight && gs.p1) {
    trackLows(); // temporary healing: the lowest each carrying seat has fallen to
    exploreFight.low = Math.min(exploreFight.low, gs.p1.lowHp != null ? gs.p1.lowHp : gs.p1.hp);
  }
  const dt = lastFrameTime ? Math.min(ts - lastFrameTime, 100) : 16;
  lastFrameTime = ts;
  fk = Math.min(dt, 50) / 16.67;
  PLAYERS.forEach(w => tickAnimFrame(w, dt));
  resizeBC();
  bx.setTransform(1, 0, 0, 1, 0, 0);
  const q = quakeOffset();
  bx.save();
  bx.translate(q.x, bOffY + q.y);
  drawBG();
  bx.restore();
  if (!arenaBgActive()) fillSceneBands();
  bx.setTransform(1, 0, 0, 1, q.x, bOffY + q.y); // everything else draws in scene coordinates
  drawPanSweep(); // Infernal Gate exit: the camera swings round behind the wizards
  // Wizard height: capped by width so shield bubbles stay (mostly) on screen on tall phones
  const many = PLAYERS.length > 2,
    gy = wizFeetY();
  PLAYERS.forEach(w => {
    const st = gs[w],
      hasFx = id => st.effects.some(e => e.id === id);
    if (st.gate) return; // gone through the Infernal Gate: off the screen until he steps out
    drawWiz(
      seatX(w) + (gs[w + 'xOff'] || 0),
      gy,
      wizSize(w),
      seatCfg(w).col,
      seatFacesRight(w),
      gs[w + 'anim'],
      hasWard(st),
      hasFx('ward'),
      w,
      hasFx('foresight'),
      wizVisuals(st)
    );
    if (many) {
      // name tags, so everyone can tell the wizards apart
      bx.globalAlpha = st.out ? 0.35 : 0.9;
      bx.fillStyle = seatCfg(w).col;
      bx.font = 'bold 9px Cinzel,serif';
      bx.textAlign = 'center';
      bx.fillText(seatCfg(w).name, seatX(w), gy + bH * 0.05);
      bx.globalAlpha = 1;
    }
  });
  tickProjs();
  tickBeams();
  tickManaBurnFire();
  tickShadowCircles();
  tickDarkRituals();
  tickWardUnravels();
  tickSiphons();
  tickFireballs();
  tickExplosions();
  tickIceCrystals();
  tickIceShards();
  tickBoulders();
  tickStorms();
  tickElemFx();
  tickTideFx();
  tickCounterArcs();
  tickParts();
  tickFloats();
  if (!gs.myTurn && !gs.busy && !passPhone()) {
    bx.fillStyle = `rgba(${hexToRgb(p2Cfg.col)},0.7)`;
    bx.font = 'bold 10px Cinzel,serif';
    bx.textAlign = 'center';
    bx.fillText((PLAYERS.length > 2 ? 'RIVALS ARE' : p2Cfg.name + ' IS') + ' CASTING…', bW * 0.5, bH * 0.08);
  }
  if (passPhone() && gs.myTurn) {
    const twoCfg = seatCfg(gs.turnPlayer);
    const twoNum = PLAYERS.indexOf(gs.turnPlayer) + 1;
    bx.fillStyle = `rgba(${hexToRgb(twoCfg.col)},0.75)`;
    bx.font = 'bold 9px Cinzel,serif';
    bx.textAlign = 'center';
    bx.fillText('PLAYER ' + twoNum + ' — YOUR TURN', bW * 0.5, bH * 0.08);
  }
  refreshHUD();
  refreshStatusBar();
}

// ── HUD ────────────────────────────────────────────────────
function refreshHUD() {
  if (PLAYERS.length > 2 || multiMode) {
    refreshMultiHUD();
    refreshActionBar();
    return;
  }
  document.getElementById('p1hpf').style.height = Math.max(0, (gs.p1.hp / gs.p1.maxHp) * 100) + '%';
  document.getElementById('p2hpf').style.height = Math.max(0, (gs.p2.hp / gs.p2.maxHp) * 100) + '%';
  document.getElementById('sh1').style.opacity = hasWard(gs.p1) ? '1' : '0.18';
  document.getElementById('sh2').style.opacity = hasWard(gs.p2) ? '1' : '0.18';
  const fs2 = document.getElementById('fs2');
  if (fs2) fs2.style.opacity = effectsOf(gs.p2, 'absorbNext').length ? '1' : '0';
  const ct1 = document.getElementById('ct1');
  if (ct1) ct1.classList.toggle('active', effectsOf(gs.p1, 'counter').length > 0);
  const ct2 = document.getElementById('ct2');
  if (ct2) ct2.classList.toggle('active', effectsOf(gs.p2, 'counter').length > 0);
  document.getElementById('roundlbl').textContent = 'Round ' + gs.round;
  if (twoPlayerMode) {
    const fightLbl = document.getElementById('fightlbl');
    if (fightLbl) {
      const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
      const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
      fightLbl.textContent = 'P1 ' + p1s + ' vs P2 ' + p2s;
    }
  }
  refreshMana('mfill1', 'mval1', gs.p1.mana);
  refreshMana('mfill2', 'mval2', gs.p2.mana);
  refreshActionBar();
}

// 3–4 wizards: one compact card per seat (built by buildMultiHUD when the duel starts)
function buildMultiHUD() {
  const wv = survival && SURVIVAL_WAVES[survival.wave];
  document.getElementById('mhud').innerHTML =
    (wv
      ? `<div class="mh-wave">Wave ${survival.wave + 1} / ${SURVIVAL_WAVES.length} · ${wv.name}</div>`
      : '') +
    PLAYERS.map(w => {
      const cfg = seatCfg(w),
        team = !survival && seatSetup && seatSetup.find(st => st.who === w).team;
      return (
        `<div class="mh-card${cfg.fighter ? ' fighter' : ''}" id="mh-${w}" style="--mh-col:${cfg.col}">` +
        `<img class="mh-img" src="${seatFace(w)}" alt=""><span class="mh-name">${cfg.name}</span>` +
        (team ? `<span class="mh-team">Team ${team}</span>` : '') +
        `<div class="mh-bar mh-hp"><div class="mh-fill"></div><div class="mh-temp" title="Temporary healing: it fades when the fight is over"></div></div><div class="mh-bar mh-mana"><div class="mh-fill"></div></div>` +
        `<div class="mh-nums"><span class="mh-hpn"></span><span class="mh-mn"></span><span class="mh-ward"></span></div></div>`
      );
    }).join('');
}
function refreshMultiHUD() {
  PLAYERS.forEach(w => {
    const card = document.getElementById('mh-' + w),
      st = gs[w];
    if (!card) return;
    card.classList.toggle('out', !!st.out);
    card.classList.toggle('turn', gs.myTurn && gs.turnPlayer === w);
    // temporary healing (Explore fights): the real HP in green, what's above the low in its own hatched shade
    const tmp = tempHp(w),
      real = Math.max(0, st.hp - tmp);
    card.querySelector('.mh-hp .mh-fill').style.width = (real / st.maxHp) * 100 + '%';
    const tEl = card.querySelector('.mh-temp');
    if (tEl) {
      tEl.style.left = (real / st.maxHp) * 100 + '%';
      tEl.style.width = (tmp / st.maxHp) * 100 + '%';
    }
    card.querySelector('.mh-mana .mh-fill').style.width = (st.mana / MAX_MANA) * 100 + '%';
    card.querySelector('.mh-hpn').textContent = '❤' + (tmp ? real + '+' + tmp : st.hp);
    card.querySelector('.mh-mn').textContent = st.cfg && st.cfg.fighter ? '' : '✦' + st.mana;
    card.querySelector('.mh-ward').textContent = hasWard(st) ? '🛡' + wardLabel(st) : '';
  });
}

function refreshMana(fillId, valId, val) {
  document.getElementById(fillId).style.height = (val / MAX_MANA) * 100 + '%';
  document.getElementById(valId).textContent = val;
}

function refreshActionBar() {
  const who = gs.turnPlayer || 'p1';
  const busy = !gs.myTurn || gs.busy;
  Object.keys(ELEM_CATS).forEach(cat => {
    const btn = document.getElementById('bel-' + cat);
    if (btn) btn.classList.toggle('off', busy || !elemCanPick(who, cat));
  });
  const ph = document.getElementById('bel-phase');
  if (ph) {
    ph.style.display = PHASE.enabled && PLAYERS.length > 2 && !isEncounter() ? '' : 'none';
    document.getElementById('bel-phase-cost').textContent = PHASE.cost + ' Mana';
    ph.classList.toggle('off', busy || !phaseReady(who) || hasFreeSpell(who));
  }
  const sc = document.getElementById('bel-stance');
  if (sc) {
    const has = gs[who] && bodiesOf(gs[who]).length > 0 && isHumanSeat(who);
    sc.style.display = has ? '' : 'none';
    if (has) {
      sc.textContent = stanceLabel(who);
      sc.classList.toggle('guarding', stanceOf(who).mode === 'guard');
      sc.disabled = !gs.myTurn;
    }
  }
  const dr = document.getElementById('bel-drink');
  if (dr) {
    const has = !!(gs[who] && gs[who].belt && isHumanSeat(who));
    dr.style.display = has ? '' : 'none';
    if (has) {
      document.getElementById('bel-drink-cost').textContent = gs[who].potions + ' on belt';
      dr.classList.toggle('off', busy || !canDrink(who));
    }
  }
  const mn = document.getElementById('bel-mana');
  if (mn) {
    const has = !!(gs[who] && gs[who].manaDraughts && isHumanSeat(who));
    mn.style.display = has ? '' : 'none';
    if (has) {
      document.getElementById('bel-mana-cost').textContent = gs[who].manaDraughts + ' on belt';
      mn.classList.toggle('off', busy || !canDrinkMana(who));
    }
  }
  ['weak', 'sap'].forEach(k => {
    const v = document.getElementById('bel-vial-' + k);
    if (!v) return;
    const has = vialsOf(who).includes(k) && isHumanSeat(who);
    v.style.display = has ? '' : 'none';
    if (has) v.classList.toggle('off', busy || !canThrow(who, k));
  });
  const med = document.getElementById('bel-meditate');
  if (med) {
    document.getElementById('bel-meditate-cost').textContent =
      gs[who].meditatedRound === gs.round - 1 ? 'Rested' : '+' + meditateGain(who) + ' Mana';
    med.classList.toggle('off', busy || !canMeditate(who));
  }
}

// ── DEATHLESS (Valdris passive) ────────────────────────────
// Any seat whose character has a deathlessCost survives a killing blow by paying that much mana
function checkDeathless(who, x, y) {
  const state = gs[who],
    cost = seatCfg(who).deathlessCost;
  if (!cost) return;
  if (state.hp <= 0 && state.mana >= cost) {
    state.mana = Math.max(0, state.mana - cost);
    state.hp = 1;
    state.deathlessSaved = true; // ends an arcane volley's remaining hits
    addFloat(x, y - 30, '💀 DEATHLESS! −' + cost + ' Mana', '#8844cc', 16);
    spawnParts(x, y, '#8844cc', 24);
    spawnParts(x, y, '#ffffff', 10);
    flash('#8844cc');
  }
}

// Unified damage-to-player helper: routes through simulacra redirect then skeletons then Deathless
// Who is dealing the damage right now, so a knock-out can pay its bounty to the right wizard
let dmgSource = null;
function dealDmgToPlayer(who, dmg, x, y) {
  if (dmg <= 0) return;
  if (isCalmFoe(who)) return; // a badger to calm takes no harm (badgerHears riles it for trying)
  // Damage in a round is simultaneous, so a knock-out is credited to whoever hurt them most this round
  if (dmgSource && dmgSource !== who) {
    const d = gs.roundDmg || (gs.roundDmg = {}),
      m = d[who] || (d[who] = {});
    m[dmgSource] = (m[dmgSource] || 0) + dmg;
  }
  const up = gs[who].hp > 0;
  gs[who].hp = Math.max(0, gs[who].hp - dmg);
  if (up && gs[who].hp <= 0 && !gs[who].spent && knows(who, 'grit')) {
    Object.assign(gs[who], { hp: 1, spent: true, deathlessSaved: true });
    addFloat(x, y - 30, BASICS.grit.icon + ' Grit!', '#ffd75a', 16);
  }
  checkDeathless(who, x, y);
}

function anim(who, state, ms) {
  if (simMode) return;
  gs[who + 'anim'] = state;
  gs.lastAnimEnd = Math.max(gs.lastAnimEnd || 0, Date.now() + ms);
  setTimeout(() => {
    if (gs[who + 'anim'] !== 'death') gs[who + 'anim'] = 'idle';
  }, ms);
}

// Balance simulator (tools/balance.html): when true, rounds resolve instantly with no animation or UI
let simMode = false,
  simOutcome = null;

function combatTimeout(fn, delay) {
  if (simMode) fn();
  else setTimeout(fn, delay);
}

// ── VFX LIBRARY ────────────────────────────────────────────
// Every effect from the original per-spell code, kept as reusable pieces. The full original
// spell code (with these effects in context) is archived in js/legacy/classic_spells.js.

// Beam flash between two points (Drain, Radiant, curses, Counter, Chain Lightning)
function spawnBeam(x1, y1, x2, y2, col) {
  gs.beams.push({ x1, y1, x2, y2, col, ttl: 8 });
}
function tickBeams() {
  gs.beams = gs.beams.filter(b => b.ttl > 0);
  gs.beams.forEach(b => {
    b.ttl -= fk;
    bx.globalAlpha = Math.max(0, b.ttl / 8);
    bx.strokeStyle = b.col;
    bx.lineWidth = 2.5;
    bx.shadowColor = b.col;
    bx.shadowBlur = 12;
    bx.beginPath();
    bx.moveTo(b.x1, b.y1);
    bx.lineTo(b.x2, b.y2);
    bx.stroke();
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}
// Step toward the foe and back (melee strikes)
function lunge(who, amt, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const dir = seatFacesRight(who) ? 1 : -1;
  gs[who + 'xOff'] = dir * bW * amt * (PLAYERS.length > 2 ? 0.5 : 1);
  anim(who, 'cast', 300);
  setTimeout(() => {
    gs[who + 'xOff'] = 0;
    if (cb) cb();
  }, 180);
}
// Column of blue mana-fire on a target (drawn by tickManaBurnFire)
function spawnManaBurnFire(x, y) {
  gs.manaBurnFires.push({ x, y, end: Date.now() + 2800 });
}

// Fire Strike fireball (plain Fire damage off the wheel), drawn by tickFireballs.
// Purely visual, so it uses Math.random, never the replayable _rng.
// Charge: it swells in front of the caster to a size set by the damage it will deal.
// Flight: it streaks across trailing flame. On arrival cb() runs the strike, whose
// impact (ELEM_IMPACT_VFX.fire) is spawnFireExplosion, scaled by the damage dealt.
const FIREBALL_CHARGE_MS = 900,
  FIREBALL_FLIGHT_MS = 420;
// Fireball colours. 'fire' is the plain Fire strike; Frederick's spells reuse the fireball in their own flame:
// Doom Bolt is the purple flame from his hand, Blue Fire a blue one. glow/edge are 'r,g,b' for rgba gradients.
const FIRE_PALETTES = {
  fire: {
    core: ['#ffffee', '#ffdd55', '#ff7711', '#cc2200'],
    glow: '255,170,40',
    edge: '255,60,0',
    shadow: '#ff5500',
    motes: ['#ffaa22', '#ff5511'],
    trail: ['#ffdd55', '#ff8822', '#ff4411', '#552211'],
    ring: '#ffcc66',
    ringGlow: '#ff8800',
    ball: ['255,255,220', '255,210,80', '255,100,20', '160,30,0'],
    embers: ['#ffffaa', '#ffcc33', '#ff7711', '#ff3300'],
    smoke: ['#443322', '#554433', '#332222']
  },
  doom: {
    core: ['#fbeaff', '#e0a0ff', '#9933ff', '#4a0f8a'],
    glow: '200,110,255',
    edge: '110,20,200',
    shadow: '#9933ff',
    motes: ['#cc77ff', '#7a22dd'],
    trail: ['#e0a0ff', '#b055ff', '#7a22dd', '#2a0a44'],
    ring: '#d9a0ff',
    ringGlow: '#9933ff',
    ball: ['250,235,255', '215,150,255', '140,50,240', '60,10,110'],
    embers: ['#f4ddff', '#d38bff', '#9b3dff', '#5a12aa'],
    smoke: ['#2a1838', '#3a2250', '#1e1028']
  },
  blue: {
    core: ['#f2fbff', '#9fe4ff', '#2f8cff', '#0a2e9a'],
    glow: '120,200,255',
    edge: '20,80,255',
    shadow: '#3399ff',
    motes: ['#88d4ff', '#2f6cff'],
    trail: ['#c8f0ff', '#66c2ff', '#2f6cff', '#10224a'],
    ring: '#aee6ff',
    ringGlow: '#3399ff',
    ball: ['240,252,255', '150,220,255', '40,130,255', '10,30,140'],
    embers: ['#eefbff', '#99e0ff', '#3d8bff', '#1236c0'],
    smoke: ['#1c2a3c', '#24364d', '#141e2c']
  }
};
function fireballRadius(dmg) {
  return bH * Math.min(0.085, 0.012 + 0.0016 * Math.max(1, dmg));
}
// The damage a strike is about to deal, before the target's defences — for sizing the fireball
function previewStrikeDmg(who, elem, power) {
  const st = gs[who];
  let m = seatCfg(who).dmgMult || 1;
  const emp = effectsOf(st, 'empower').find(e => !e.elem || e.elem === elem);
  if (emp) m *= emp.mult;
  const fr = effectsOf(st, 'frenzy')[0];
  if (fr) m *= fr.mult;
  const wv = effectsOf(st, 'weave')[0];
  return Math.round((power * m + (wv ? wv.bonus : 0)) * suddenDeathMult());
}
function spawnFireball(who, tgt, dmg, cb, pal) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const P = FIRE_PALETTES[pal] || FIRE_PALETTES.fire;
  const dir = seatX(tgt) >= seatX(who) ? 1 : -1;
  const [x1, y1] = castFrom(who, seatX(who) + dir * wizSize(who) * 0.28, wizMidY(who) - bH * 0.02);
  anim(who, 'cast', FIREBALL_CHARGE_MS + FIREBALL_FLIGHT_MS);
  gs.fireballs.push({
    x1,
    y1,
    x2: seatX(tgt),
    y2: wizMidY(tgt),
    R: fireballRadius(dmg),
    start: Date.now(),
    cb,
    done: false,
    lx: x1,
    ly: y1,
    P
  });
}
function drawFireballCore(x, y, r, t, P = FIRE_PALETTES.fire) {
  const flick = 1 + 0.08 * Math.sin(t / 45) + 0.05 * Math.sin(t / 23);
  const rr = r * flick;
  const g = bx.createRadialGradient(x, y, 0, x, y, rr * 1.9);
  g.addColorStop(0, `rgba(${P.glow},.55)`);
  g.addColorStop(1, `rgba(${P.edge},0)`);
  bx.fillStyle = g;
  bx.beginPath();
  bx.arc(x, y, rr * 1.9, 0, Math.PI * 2);
  bx.fill();
  const c = bx.createRadialGradient(x - rr * 0.2, y - rr * 0.2, 0, x, y, rr);
  c.addColorStop(0, P.core[0]);
  c.addColorStop(0.3, P.core[1]);
  c.addColorStop(0.7, P.core[2]);
  c.addColorStop(1, P.core[3]);
  bx.fillStyle = c;
  bx.shadowColor = P.shadow;
  bx.shadowBlur = rr * 1.2;
  bx.beginPath();
  bx.arc(x, y, rr, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
}
function tickFireballs() {
  const now = Date.now();
  gs.fireballs = gs.fireballs.filter(f => !f.done);
  gs.fireballs.forEach(f => {
    const el = now - f.start;
    let x, y, r;
    if (el < FIREBALL_CHARGE_MS) {
      // Charging: grows (ease-out) with flame motes spiralling in
      const k = el / FIREBALL_CHARGE_MS,
        e = 1 - Math.pow(1 - k, 2);
      x = f.x1;
      y = f.y1;
      r = f.R * (0.15 + 0.85 * e);
      if (Math.random() < 0.7 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.R * (2.2 + Math.random() * 1.5);
        gs.parts.push({
          x: x + Math.cos(a) * d,
          y: y + Math.sin(a) * d,
          col: f.P.motes[Math.random() < 0.5 ? 0 : 1],
          vx: (-Math.cos(a) * d) / 14,
          vy: (-Math.sin(a) * d) / 14,
          sz: 1.5 + Math.random() * 2,
          life: 1,
          dec: 0.07,
          noGrav: true
        });
      }
    } else {
      const k = Math.min(1, (el - FIREBALL_CHARGE_MS) / FIREBALL_FLIGHT_MS),
        e = k * k; // accelerates away
      x = f.x1 + (f.x2 - f.x1) * e;
      y = f.y1 + (f.y2 - f.y1) * e - Math.sin(k * Math.PI) * bH * 0.03;
      r = f.R;
      // Flame trail along the path travelled since last frame
      const steps = Math.max(1, Math.ceil(Math.hypot(x - f.lx, y - f.ly) / (r * 0.5)));
      for (let i = 0; i < steps; i++) {
        const s = i / steps,
          tx = f.lx + (x - f.lx) * s,
          ty = f.ly + (y - f.ly) * s;
        gs.parts.push({
          x: tx + (Math.random() - 0.5) * r,
          y: ty + (Math.random() - 0.5) * r,
          col: f.P.trail[Math.floor(Math.random() * 4)],
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.4 - Math.random() * 0.8,
          sz: r * (0.25 + Math.random() * 0.35),
          life: 1,
          dec: 0.05 + Math.random() * 0.04,
          noGrav: true
        });
      }
      if (k >= 1) {
        f.done = true;
        if (f.cb) f.cb();
        return;
      }
    }
    f.lx = x;
    f.ly = y;
    drawFireballCore(x, y, r, now, f.P);
  });
}
// Physical Strike boulder (plain Physical damage off the wheel), drawn by tickBoulders.
// Purely visual, so it uses Math.random, never the replayable _rng.
// Form: grit and pebbles spiral in above the caster's head and pack into a boulder
// sized by the damage. Flight: it heaves up and over, then drops near-vertically onto
// the target under gravity. On arrival cb() runs the strike, whose impact
// (ELEM_IMPACT_VFX.physical) is spawnBoulderImpact: shattering rock, dust and a quake.
const BOULDER_FORM_MS = 950,
  BOULDER_FLIGHT_MS = 620;
function boulderRadius(dmg) {
  return bH * Math.min(0.09, 0.024 + 0.0018 * Math.max(1, dmg));
}
function spawnBoulder(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const x1 = seatX(who),
    y1 = wizFeetY() - wizSize(who) * 1.25;
  anim(who, 'cast', BOULDER_FORM_MS + BOULDER_FLIGHT_MS);
  const verts = [];
  for (let j = 0; j < 9; j++) verts.push(0.74 + 0.3 * Math.random());
  gs.boulders.push({
    x1,
    y1,
    x2: seatX(tgt),
    y2: wizMidY(tgt),
    R: boulderRadius(dmg),
    start: Date.now(),
    cb,
    done: false,
    verts,
    spin: (seatX(tgt) >= x1 ? 1 : -1) * (0.004 + Math.random() * 0.002),
    rot: Math.random() * 6.3,
    lx: x1,
    ly: y1
  });
}
function drawBoulderCore(x, y, r, rot, verts, alpha) {
  bx.save();
  bx.translate(x, y);
  bx.rotate(rot);
  bx.globalAlpha = alpha;
  const g = bx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r * 1.15);
  g.addColorStop(0, '#d4b488');
  g.addColorStop(0.55, '#8b6b45');
  g.addColorStop(1, '#3e2e1a');
  bx.fillStyle = g;
  bx.shadowColor = 'rgba(0,0,0,.55)';
  bx.shadowBlur = r * 0.5;
  bx.beginPath();
  verts.forEach((v, j) => {
    const a = (j / verts.length) * Math.PI * 2,
      vr = r * v;
    j ? bx.lineTo(Math.cos(a) * vr, Math.sin(a) * vr) : bx.moveTo(Math.cos(a) * vr, Math.sin(a) * vr);
  });
  bx.closePath();
  bx.fill();
  bx.shadowBlur = 0;
  // Cracks and a glowing rune scar of the earth magic holding it together
  bx.strokeStyle = 'rgba(50,32,16,.7)';
  bx.lineWidth = Math.max(1, r * 0.06);
  bx.beginPath();
  bx.moveTo(-r * 0.45, -r * 0.15);
  bx.lineTo(-r * 0.05, r * 0.2);
  bx.lineTo(r * 0.4, r * 0.05);
  bx.moveTo(-r * 0.05, r * 0.2);
  bx.lineTo(r * 0.05, r * 0.55);
  bx.stroke();
  bx.strokeStyle = 'rgba(255,200,110,.55)';
  bx.lineWidth = Math.max(1, r * 0.05);
  bx.beginPath();
  bx.moveTo(r * 0.1, -r * 0.5);
  bx.lineTo(r * 0.3, -r * 0.2);
  bx.lineTo(r * 0.15, -r * 0.05);
  bx.stroke();
  bx.restore();
  bx.globalAlpha = 1;
}
function tickBoulders() {
  const now = Date.now();
  gs.boulders = gs.boulders.filter(b => !b.done);
  gs.boulders.forEach(b => {
    const el = now - b.start;
    let x,
      y,
      r = b.R,
      a = 1;
    if (el < BOULDER_FORM_MS) {
      // Forming: grows (ease-out) and fades in, with earth motes spiralling in
      const k = el / BOULDER_FORM_MS,
        e = 1 - Math.pow(1 - k, 2);
      x = b.x1 + Math.sin(el / 90) * r * 0.04 * k;
      y = b.y1;
      r = b.R * (0.2 + 0.8 * e);
      a = 0.35 + 0.65 * e;
      if (Math.random() < 0.8 * fk) {
        const ang = Math.random() * Math.PI * 2,
          d = b.R * (2 + Math.random() * 1.6);
        gs.parts.push({
          x: x + Math.cos(ang) * d,
          y: y + Math.sin(ang) * d,
          col: ['#c8a878', '#8b6b45', '#6b5235'][Math.floor(Math.random() * 3)],
          vx: (-Math.cos(ang) * d) / 13,
          vy: (-Math.sin(ang) * d) / 13,
          sz: 1.5 + Math.random() * 2.5,
          life: 1,
          dec: 0.075,
          noGrav: true
        });
      }
      b.rot += b.spin * 0.4 * 16 * fk;
    } else {
      // Flight: across fast (done by 70%), height on a high lob that ends in a heavy drop
      const k = Math.min(1, (el - BOULDER_FORM_MS) / BOULDER_FLIGHT_MS);
      const kx = Math.min(1, k / 0.7),
        ex = 1 - Math.pow(1 - kx, 2);
      x = b.x1 + (b.x2 - b.x1) * ex;
      const apex = Math.max(b.R * 2.6, Math.min(b.y1, b.y2) - bH * 0.09); // high, but kept inside the scene
      // Rise to the apex in the first 45%, then fall with gravity (quadratic) onto the target
      y =
        k < 0.45
          ? b.y1 + (apex - b.y1) * (1 - Math.pow(1 - k / 0.45, 2))
          : apex + (b.y2 - apex) * Math.pow((k - 0.45) / 0.55, 2);
      b.rot += b.spin * 16 * fk;
      // Dust trail while falling
      if (k > 0.45 && Math.random() < 0.9 * fk)
        gs.parts.push({
          x: x + (Math.random() - 0.5) * r,
          y: y - r * 0.6,
          col: '#9b8060',
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.3,
          sz: r * (0.15 + Math.random() * 0.2),
          life: 0.8,
          dec: 0.04,
          noGrav: true
        });
      if (k >= 1) {
        b.done = true;
        if (b.cb) b.cb();
        return;
      }
    }
    b.lx = x;
    b.ly = y;
    drawBoulderCore(x, y, r, b.rot, b.verts, a);
  });
}
// Boulder impact on a target, sized by the damage: rock shards flying, a dust cloud and a quake
function spawnBoulderImpact(x, y, dmg) {
  if (simMode) return;
  const R = boulderRadius(dmg),
    n = Math.round(10 + dmg * 0.7);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.05 + 0.9 * Math.random()),
      sp = (2 + Math.random() * 4) * (R / (bH * 0.05));
    gs.parts.push({
      x: x + (Math.random() - 0.5) * R,
      y,
      col: ['#e0c498', '#c8a878', '#a08058', '#8b6b45'][Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      sz: 2.5 + Math.random() * R * 0.3,
      life: 1,
      dec: 0.016 + Math.random() * 0.02
    });
  }
  vfxDrift(x, y, ['#9b8060', '#7a6448', '#b09878'], Math.round(8 + dmg * 0.35), {
    w: 0.1,
    lift: -0.6,
    dec: 0.012
  });
  quake(Math.min(14, 4 + dmg * 0.3), 380 + dmg * 8);
}
// Brief screen shake (the battle loop offsets the whole scene by quakeOffset())
function quake(amp, ms) {
  if (simMode) return;
  gs.quake = { start: Date.now(), amp, ms };
}
function quakeOffset() {
  const q = gs.quake;
  if (!q) return { x: 0, y: 0 };
  const el = Date.now() - q.start;
  if (el >= q.ms) {
    gs.quake = null;
    return { x: 0, y: 0 };
  }
  const a = q.amp * Math.pow(1 - el / q.ms, 2);
  return { x: a * Math.sin(el * 0.09), y: a * 0.6 * Math.cos(el * 0.13) };
}
// Fiery explosion on a target, sized by the damage: a white-hot flash, an expanding
// shockwave ring, a billowing fireball and flying embers, then rising smoke
const FIRE_EXPLOSION_MS = 750;
// pal: a FIRE_PALETTES key; scale: a bigger blast for the same damage (Blue Fire)
function spawnFireExplosion(x, y, dmg, pal, scale = 1) {
  if (simMode) return;
  const P = FIRE_PALETTES[pal] || FIRE_PALETTES.fire;
  const R = fireballRadius(dmg) * 2.6 * scale;
  gs.explosions.push({ x, y, R, start: Date.now(), P });
  const n = Math.round(14 + dmg * 0.9);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 4.5) * (R / (bH * 0.09));
    gs.parts.push({
      x,
      y,
      col: P.embers[Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.5,
      sz: 1.5 + Math.random() * 3,
      life: 1,
      dec: 0.018 + Math.random() * 0.025
    });
  }
  vfxDrift(x, y, P.smoke, Math.round(6 + dmg * 0.3), { w: 0.08, lift: -1.2, dec: 0.012 });
}
function tickExplosions() {
  const now = Date.now();
  gs.explosions = gs.explosions.filter(e => now - e.start < FIRE_EXPLOSION_MS);
  gs.explosions.forEach(e => {
    const k = (now - e.start) / FIRE_EXPLOSION_MS,
      out = 1 - Math.pow(1 - k, 3);
    bx.save();
    // Shockwave ring
    const P = e.P || FIRE_PALETTES.fire;
    bx.globalAlpha = (1 - k) * 0.8;
    bx.strokeStyle = P.ring;
    bx.lineWidth = Math.max(1, e.R * 0.12 * (1 - k));
    bx.shadowColor = P.ringGlow;
    bx.shadowBlur = 16;
    bx.beginPath();
    bx.ellipse(e.x, e.y, e.R * 1.5 * out, e.R * 1.1 * out, 0, 0, Math.PI * 2);
    bx.stroke();
    // Billowing fireball: swells fast, then fades and darkens
    const r = e.R * (0.4 + 0.8 * out),
      a = Math.max(0, 1 - k * 1.15);
    const g = bx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
    g.addColorStop(0, `rgba(${P.ball[0]},${a})`);
    g.addColorStop(0.25, `rgba(${P.ball[1]},${a})`);
    g.addColorStop(0.6, `rgba(${P.ball[2]},${a * 0.85})`);
    g.addColorStop(1, `rgba(${P.ball[3]},0)`);
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
    bx.fillStyle = g;
    bx.beginPath();
    bx.arc(e.x, e.y, r, 0, Math.PI * 2);
    bx.fill();
    // Initial white-hot flash
    if (k < 0.2) {
      bx.globalAlpha = 1 - k / 0.2;
      bx.fillStyle = '#ffffff';
      bx.beginPath();
      bx.arc(e.x, e.y, e.R * 0.5, 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
  });
}

// Ice Strike (plain Ice damage off the wheel), drawn by tickIceCrystals: no projectile.
// A snowflake crystallises over the target: six arms grow out from a hexagonal core,
// sprouting side branches as they pass, while it turns slowly. Then cracks run along
// the arms, cb() runs the strike, and its impact (ELEM_IMPACT_VFX.ice) is spawnIceShatter,
// scaled by the damage dealt. Purely visual, so it uses Math.random.
const ICE_FORM_MS = 1000,
  ICE_CRACK_MS = 240,
  ICE_SHARD_MS = 900;
function iceScale(dmg) {
  return 0.7 + Math.min(0.6, Math.max(1, dmg) / 50);
}
function spawnIceCrystals(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    s = iceScale(dmg);
  // Branches along each arm: position on the arm, length, and when they start growing
  const nb = s > 1.05 ? 3 : 2;
  const branches = Array.from({ length: nb }, (_, i) => {
    const at = 0.35 + i * (0.45 / nb) + Math.random() * 0.05;
    return { at, len: (0.42 - i * 0.09) * (0.9 + Math.random() * 0.2) };
  });
  anim(who, 'cast', ICE_FORM_MS + ICE_CRACK_MS);
  gs.iceCrystals.push({
    cx: seatX(tgt),
    cy: wizMidY(tgt) + sz * 0.05,
    R: sz * 0.36 * s,
    s,
    branches,
    rot: (Math.random() * Math.PI) / 3,
    spin: (Math.random() < 0.5 ? -1 : 1) * 0.00035,
    start: Date.now(),
    cb,
    done: false
  });
}
// One arm of the snowflake along +x, grown to g (0..1)
function snowflakeArm(R, g, branches) {
  const L = R * g;
  bx.moveTo(0, 0);
  bx.lineTo(L, 0);
  branches.forEach(b => {
    const p = R * b.at;
    if (L <= p) return;
    const bl = R * b.len * Math.min(1, (L - p) / (R * 0.25));
    const dx = Math.cos(Math.PI / 3) * bl,
      dy = Math.sin(Math.PI / 3) * bl;
    bx.moveTo(p, 0);
    bx.lineTo(p + dx, -dy);
    bx.moveTo(p, 0);
    bx.lineTo(p + dx, dy);
  });
  if (g >= 0.98) {
    // little diamond at the tip once the arm is complete
    const d = R * 0.06;
    bx.moveTo(L, 0);
    bx.lineTo(L - d, -d * 0.7);
    bx.lineTo(L - d * 2, 0);
    bx.lineTo(L - d, d * 0.7);
    bx.closePath();
  }
}
function tickIceCrystals() {
  const now = Date.now();
  gs.iceCrystals = gs.iceCrystals.filter(f => !f.done);
  gs.iceCrystals.forEach(f => {
    const el = now - f.start,
      k = Math.min(1, el / ICE_FORM_MS);
    const crack = el < ICE_FORM_MS ? 0 : Math.min(1, (el - ICE_FORM_MS) / ICE_CRACK_MS);
    if (crack >= 1) {
      f.done = true;
      if (f.cb) f.cb();
      return;
    }
    // Frost motes drawn in toward the flake while it forms
    if (k < 1 && Math.random() < 0.8 * fk) {
      const a = Math.random() * Math.PI * 2,
        d = f.R * (1.1 + Math.random() * 0.5);
      gs.parts.push({
        x: f.cx + Math.cos(a) * d,
        y: f.cy + Math.sin(a) * d,
        col: Math.random() < 0.5 ? '#ddf6ff' : '#88ddff',
        vx: (-Math.cos(a) * d) / 18,
        vy: (-Math.sin(a) * d) / 18,
        sz: 1 + Math.random() * 2,
        life: 1,
        dec: 0.06,
        noGrav: true
      });
    }
    const g = 1 - Math.pow(1 - Math.min(1, k / 0.85), 3); // arms grow ease-out, done just before the crack
    const shake = crack * f.R * 0.03;
    bx.save();
    bx.translate(f.cx + (Math.random() - 0.5) * shake, f.cy + (Math.random() - 0.5) * shake);
    bx.rotate(f.rot + el * f.spin);
    // Soft cold glow behind it
    const gl = bx.createRadialGradient(0, 0, 0, 0, 0, f.R * 1.15);
    gl.addColorStop(0, `rgba(190,235,255,${0.3 * k})`);
    gl.addColorStop(1, 'rgba(120,200,255,0)');
    bx.fillStyle = gl;
    bx.beginPath();
    bx.arc(0, 0, f.R * 1.15, 0, Math.PI * 2);
    bx.fill();
    bx.lineCap = 'round';
    bx.lineJoin = 'round';
    const path = () => {
      bx.beginPath();
      for (let i = 0; i < 6; i++) {
        bx.save();
        bx.rotate((i * Math.PI) / 3);
        snowflakeArm(f.R, g, f.branches);
        bx.restore();
      }
      // Hexagonal core
      const hr = f.R * 0.13 * Math.min(1, k * 3);
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        i ? bx.lineTo(Math.cos(a) * hr, Math.sin(a) * hr) : bx.moveTo(Math.cos(a) * hr, Math.sin(a) * hr);
      }
    };
    // Thick blue body, then a thin white-hot core line
    path();
    bx.strokeStyle = 'rgba(120,200,255,.75)';
    bx.shadowColor = '#66ccff';
    bx.shadowBlur = 14;
    bx.lineWidth = Math.max(2, f.R * 0.07);
    bx.stroke();
    path();
    bx.strokeStyle = crack > 0 ? '#ffffff' : 'rgba(240,252,255,.95)';
    bx.shadowBlur = 6;
    bx.lineWidth = Math.max(1, f.R * 0.025 * (1 + crack * 1.5));
    bx.stroke();
    // Bright flare at the centre as it is about to burst
    if (crack > 0) {
      bx.globalAlpha = crack;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = '#bbeeff';
      bx.shadowBlur = 20;
      bx.beginPath();
      bx.arc(0, 0, f.R * 0.12 * (1 + crack), 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
  });
}
// The snowflake bursts: spinning ice shards fly out and fall, a cold flash and drifting frost mist
function spawnIceShatter(x, y, dmg) {
  if (simMode) return;
  const s = iceScale(dmg),
    sz = wizSize(x);
  const n = Math.round(12 + Math.max(1, dmg) * 0.7);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 5) * s;
    const d = Math.random() * sz * 0.36 * s; // spread over the snowflake
    gs.iceShards.push({
      x: x + Math.cos(a) * d,
      y: y + sz * 0.05 + Math.sin(a) * d,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.5,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.4,
      L: sz * (0.03 + Math.random() * 0.06) * s,
      start: Date.now(),
      ms: ICE_SHARD_MS * (0.6 + Math.random() * 0.4)
    });
  }
  vfxRing(x, y, ['#ffffff', '#aaddff'], Math.round(14 * s), {
    r: 0.06 * s,
    ry: 0.04 * s,
    out: true,
    noGrav: true
  });
  vfxDrift(x, y, ['#cceeff', '#aaddff', '#ffffff'], Math.round(8 + dmg * 0.3), {
    w: 0.08,
    lift: -0.6,
    dec: 0.014
  });
}
function tickIceShards() {
  const now = Date.now();
  gs.iceShards = gs.iceShards.filter(p => now - p.start < p.ms);
  gs.iceShards.forEach(p => {
    p.x += p.vx * fk;
    p.y += p.vy * fk;
    p.vy += 0.22 * fk;
    p.rot += p.spin * fk;
    const a = 1 - (now - p.start) / p.ms;
    bx.save();
    bx.translate(p.x, p.y);
    bx.rotate(p.rot);
    bx.globalAlpha = a;
    // A broken-off piece of a snowflake arm: a stem with one pair of side branches
    const h = p.L * 0.5,
      b = p.L * 0.28;
    bx.beginPath();
    bx.moveTo(-h, 0);
    bx.lineTo(h, 0);
    bx.moveTo(0, 0);
    bx.lineTo(b * 0.5, -b * 0.87);
    bx.moveTo(0, 0);
    bx.lineTo(b * 0.5, b * 0.87);
    bx.lineCap = 'round';
    bx.shadowColor = '#66ccff';
    bx.shadowBlur = 10;
    bx.strokeStyle = 'rgba(120,200,255,.8)';
    bx.lineWidth = Math.max(2, p.L * 0.14);
    bx.stroke();
    bx.strokeStyle = '#ffffff';
    bx.lineWidth = Math.max(1, p.L * 0.05);
    bx.stroke();
    bx.restore();
  });
}

// ── AIR AND WATER STRIKES (Phase 2), drawn by tickElemFx ───
// Air: a cyclone spins up around the target, tightens, and the damage lands at its peak; then it blows apart.
// Water: a wall of water rises beside the target, curls over and crashes down on them in a splash.
// Both scale with the damage (elemFxScale). gs.elemFx holds them; a Drenched wizard also drips water here.
const CYCLONE_FORM_MS = 1000,
  CYCLONE_GUST_MS = 380,
  CYCLONE_FADE_MS = 450,
  WAVE_RISE_MS = 650,
  WAVE_CURL_MS = 300,
  WAVE_FADE_MS = 500;
function elemFxScale(dmg) {
  return 0.75 + Math.min(0.6, Math.max(1, dmg) / 45);
}
function spawnCyclone(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.elemFx = gs.elemFx || [];
  const sz = wizSize(tgt),
    s = elemFxScale(dmg);
  anim(who, 'cast', CYCLONE_FORM_MS);
  const from = castFrom(who, seatX(who), wizMidY(who)); // the gust leaves the caster's staff first, so it reads as a strike, not a ward
  gs.elemFx.push({
    type: 'cyclone',
    x: seatX(tgt),
    feet: wizFeetY(),
    h: sz * 1.05 * s,
    w: sz * 0.42 * s,
    s,
    start: Date.now(),
    cb,
    fired: false,
    fx: from[0],
    fy: from[1],
    ty: wizMidY(tgt),
    gusts: Array.from({ length: 7 }, () => ({
      d: Math.random() * 0.35,
      off: (Math.random() - 0.5) * sz * 0.35,
      len: 0.18 + Math.random() * 0.2,
      wob: Math.random() * 6.28
    })),
    dust: Array.from({ length: Math.round(12 + s * 8) }, () => ({
      a: Math.random() * 6.28,
      r: 0.5 + Math.random() * 0.8,
      u: Math.random() * 0.35,
      sz: 1.5 + Math.random() * 2.5
    })),
    spin: Math.random() < 0.5 ? -1 : 1,
    streaks: Array.from({ length: Math.round(10 + s * 6) }, (_, i) => ({
      u: Math.random(),
      a: Math.random() * 6.28,
      len: 0.6 + Math.random() * 1.1
    })),
    motes: Array.from({ length: Math.round(14 + s * 8) }, () => ({
      u: Math.random(),
      a: Math.random() * 6.28,
      r: 0.3 + Math.random() * 0.9
    }))
  });
}
function spawnWave(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.elemFx = gs.elemFx || [];
  const sz = wizSize(tgt),
    s = elemFxScale(dmg),
    dir = seatX(tgt) > seatX(who) ? 1 : -1; // crashes away from the caster
  anim(who, 'cast', WAVE_RISE_MS + WAVE_CURL_MS);
  gs.elemFx.push({
    type: 'wave',
    x: seatX(tgt),
    feet: wizFeetY(),
    H: sz * 0.85 * s,
    W: sz * 0.62 * s,
    s,
    dir,
    start: Date.now(),
    cb,
    fired: false
  });
}
function tickElemFx() {
  const now = Date.now();
  gs.elemFx = (gs.elemFx || []).filter(
    f =>
      !f.fired ||
      now - f.start <
        (f.type === 'cyclone'
          ? CYCLONE_FORM_MS + CYCLONE_FADE_MS
          : WAVE_RISE_MS + WAVE_CURL_MS + WAVE_FADE_MS)
  );
  gs.elemFx.forEach(f => {
    const age = now - f.start;
    bx.save();
    if (f.type === 'cyclone') {
      // 1. the gust: wind streaks shoot from the caster to the target
      const gt = Math.min(1, age / CYCLONE_GUST_MS);
      if (gt < 1 && f.fx != null) {
        bx.lineCap = 'round';
        f.gusts.forEach(g => {
          const t = Math.min(1, Math.max(0, (gt - g.d) / (1 - g.d)));
          if (t <= 0) return;
          const hx = f.fx + (f.x - f.fx) * t,
            tx = f.fx + (f.x - f.fx) * Math.max(0, t - g.len);
          const yAt = x => {
            const u = (x - f.fx) / (f.x - f.fx || 1);
            return f.fy + (f.ty - f.fy) * u + g.off * Math.sin(u * 3.14) + Math.sin(u * 9 + g.wob) * 4;
          };
          bx.globalAlpha = 0.85 * (1 - t * 0.3);
          bx.strokeStyle = '#e8fffa';
          bx.lineWidth = 2 + f.s;
          bx.beginPath();
          for (let j = 0; j <= 8; j++) {
            const x = tx + ((hx - tx) * j) / 8;
            j ? bx.lineTo(x, yAt(x)) : bx.moveTo(x, yAt(x));
          }
          bx.stroke();
        });
      }
      // 2. the funnel winds up round the target (after the gust lands), 3. it bursts as the damage lands
      const form = Math.max(
          0,
          Math.min(1, (age - CYCLONE_GUST_MS * 0.7) / (CYCLONE_FORM_MS - CYCLONE_GUST_MS * 0.7))
        ),
        fade = f.fired ? Math.max(0, 1 - (age - CYCLONE_FORM_MS) / CYCLONE_FADE_MS) : 1;
      const burst = f.fired ? (age - CYCLONE_FORM_MS) / CYCLONE_FADE_MS : 0;
      const spinA = spinAngle(now, Math.max(180, 520 - form * 300)) * f.spin;
      // dust and grit kicked up at the target's feet
      f.dust.forEach(d => {
        const a = d.a + spinA * 1.3,
          rw = f.w * d.r * (1 + burst * 2.2),
          yy = f.feet - d.u * f.h * form;
        bx.globalAlpha = 0.75 * fade * form;
        bx.fillStyle = '#8a7d6a';
        bx.beginPath();
        bx.arc(f.x + Math.cos(a) * rw, yy + Math.sin(a) * rw * 0.22, d.sz * (0.6 + f.s * 0.4), 0, 6.28);
        bx.fill();
      });
      // funnel: wide at the top, tight at the feet; it tightens as it forms
      f.streaks.forEach(k => {
        const yy = f.feet - k.u * f.h,
          rw = f.w * (0.35 + k.u * 0.9) * (1.3 - form * 0.3) * (1 + burst * 1.6);
        const a0 = k.a + spinA * (1 + k.u * 0.4);
        bx.globalAlpha = 0.8 * fade * form;
        bx.strokeStyle = k.u > 0.5 ? '#f4fffd' : '#7fd6c8';
        bx.lineWidth = 1.8 + f.s * 1.1;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const a = a0 + (j / 10) * k.len;
          const px = f.x + Math.cos(a) * rw,
            py = yy + Math.sin(a) * rw * 0.22;
          j ? bx.lineTo(px, py) : bx.moveTo(px, py);
        }
        bx.stroke();
      });
      f.motes.forEach(m => {
        const a = m.a + spinA * 1.6,
          yy = f.feet - m.u * f.h * 0.9,
          rw = f.w * m.r * (1 + burst * 2);
        bx.globalAlpha = 0.7 * fade * form;
        bx.fillStyle = '#c8f4ec';
        bx.beginPath();
        bx.arc(f.x + Math.cos(a) * rw, yy + Math.sin(a) * rw * 0.22, 1.4 + f.s, 0, 6.28);
        bx.fill();
      });
      // the blow: a horizontal shock ring at the peak
      if (f.fired && burst < 1) {
        bx.globalAlpha = 0.8 * (1 - burst);
        bx.strokeStyle = '#ffffff';
        bx.lineWidth = 3 * (1 - burst) + 1;
        bx.beginPath();
        bx.ellipse(
          f.x,
          f.feet - f.h * 0.45,
          f.w * (0.6 + burst * 2.4),
          f.w * (0.6 + burst * 2.4) * 0.3,
          0,
          0,
          6.28
        );
        bx.stroke();
      }
      if (!f.fired && age >= CYCLONE_FORM_MS) {
        f.fired = true;
        spawnParts(f.x, f.feet - f.h * 0.45, '#e8fffa', Math.round(14 + f.s * 10));
        if (f.s > 1.1) quake(6, 250);
        if (f.cb) f.cb();
      }
    } else if (f.type === 'wave') {
      // height rises, then the crest curls over the target, then it all collapses in spray
      const rise = Math.min(1, age / WAVE_RISE_MS),
        curl = Math.max(0, Math.min(1, (age - WAVE_RISE_MS) / WAVE_CURL_MS));
      const fall = f.fired ? Math.min(1, (age - WAVE_RISE_MS - WAVE_CURL_MS) / WAVE_FADE_MS) : 0;
      const h = f.H * rise * (1 - fall * 0.9),
        x0 = f.x - f.dir * f.W * 0.85,
        x1 = f.x + f.dir * f.W * 0.35; // starts behind (caster side) and reaches over them
      const crestX = x0 + (x1 - x0) * (0.35 + 0.65 * curl),
        crestY = f.feet - h;
      const g = bx.createLinearGradient(0, crestY, 0, f.feet);
      g.addColorStop(0, 'rgba(150,210,255,.62)');
      g.addColorStop(0.45, 'rgba(50,130,235,.42)');
      g.addColorStop(1, 'rgba(20,70,170,.3)');
      bx.globalAlpha = 1 - fall;
      bx.fillStyle = g;
      bx.beginPath();
      bx.moveTo(x0 - f.dir * f.W * 0.2, f.feet);
      bx.quadraticCurveTo(x0, crestY + h * 0.25, crestX - f.dir * f.W * 0.15, crestY);
      bx.quadraticCurveTo(
        crestX + f.dir * f.W * 0.25,
        crestY + h * 0.08 * curl,
        crestX + f.dir * f.W * 0.2 * (1 + curl),
        crestY + h * 0.35 * curl
      ); // the curling lip
      bx.quadraticCurveTo(crestX, crestY + h * 0.5, x1, f.feet);
      bx.closePath();
      bx.fill();
      // swell lines inside the water, following its curve
      bx.save();
      bx.clip();
      bx.strokeStyle = 'rgba(210,235,255,.35)';
      bx.lineWidth = 1.4;
      for (let b = 1; b <= 4; b++) {
        const yb = crestY + (h * b) / 5;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10,
            px = x0 + (x1 - x0) * u * (1 + curl * 0.3) - f.dir * f.W * 0.2,
            py = yb + Math.sin(u * 7 + age / 120 + b) * 3 * f.s;
          j ? bx.lineTo(px, py) : bx.moveTo(px, py);
        }
        bx.stroke();
      }
      bx.restore();
      // foam along the crest
      bx.strokeStyle = 'rgba(235,248,255,.9)';
      bx.lineWidth = 2 + f.s * 1.5;
      bx.lineCap = 'round';
      bx.beginPath();
      for (let j = 0; j <= 8; j++) {
        const u = j / 8,
          px = crestX - f.dir * f.W * 0.15 + u * f.dir * f.W * 0.35 * (1 + curl),
          py = crestY + Math.sin(u * 9 + age / 90) * 2 + u * h * 0.3 * curl;
        j ? bx.lineTo(px, py) : bx.moveTo(px, py);
      }
      bx.stroke();
      if (!f.fired && age >= WAVE_RISE_MS + WAVE_CURL_MS) {
        f.fired = true;
        for (let j = 0; j < Math.round(18 + f.s * 14); j++)
          gs.parts.push({
            x: f.x + (Math.random() - 0.5) * f.W,
            y: f.feet - f.H * 0.4 * Math.random(),
            col: Math.random() < 0.5 ? '#5aa8ff' : '#e0f0ff',
            vx: (Math.random() - 0.5) * 5,
            vy: -2 - Math.random() * 4,
            sz: 2 + Math.random() * 3,
            life: 1,
            dec: 0.02 + Math.random() * 0.02
          });
        if (f.s > 1.1) gs.quake = { start: Date.now(), ms: 260, amp: 3 };
        if (f.cb) f.cb();
      }
    }
    bx.restore();
  });
  // Drenched wizards drip
  if (!simMode)
    PLAYERS.forEach(w => {
      const st = gs[w];
      if (st && !st.out && effectsOf(st, 'drenched').length && Math.random() < 0.18)
        gs.parts.push({
          x: seatX(w) + (Math.random() - 0.5) * wizSize(w) * 0.4,
          y: wizMidY(w) - wizSize(w) * 0.2,
          col: '#5aa8ff',
          vx: (Math.random() - 0.5) * 0.3,
          vy: 1 + Math.random() * 1.5,
          sz: 1.6 + Math.random() * 1.6,
          life: 1,
          dec: 0.025
        });
    });
}

// Lightning Strike (plain Lightning damage off the wheel), drawn by tickStorms: no projectile.
// Form: a dark storm cloud swirls together over the target's head (puffs spiral inward and
// spin, sparks flicker inside it), sized by the damage. Discharge: cb() runs the strike and a
// jagged, branching bolt cracks down from the cloud into the target, its width and branches
// set by the damage; it flickers twice, then the cloud breaks up. The impact
// (ELEM_IMPACT_VFX.lightning) is spawnLightningImpact. Purely visual, so it uses Math.random.
const STORM_FORM_MS = 1050,
  STORM_BOLT_MS = 420,
  STORM_FADE_MS = 520;
function stormScale(dmg) {
  return 0.7 + Math.min(0.7, Math.max(1, dmg) / 40);
}
function boltWidth(dmg) {
  return Math.max(1.5, bH * Math.min(0.016, 0.004 + 0.0003 * Math.max(1, dmg)));
}
function spawnStormCloud(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    s = stormScale(dmg),
    R = sz * 0.28 * s;
  // Just above the hat; a big storm may spill off the top of the scene, like a real sky
  const cx = seatX(tgt),
    cy = Math.max(bH * 0.05, wizFeetY() - sz * 1.2 - R * 0.3);
  const np = Math.round(9 + s * 5);
  const puffs = Array.from({ length: np }, (_, i) => ({
    a: (i / np) * Math.PI * 2 + Math.random() * 0.4,
    d: 0.2 + Math.random() * 0.7,
    r: 0.28 + Math.random() * 0.22,
    shade: Math.random()
  }));
  anim(who, 'cast', STORM_FORM_MS);
  gs.storms.push({
    cx,
    cy,
    R,
    s,
    dmg,
    puffs,
    tx: cx,
    ty: wizMidY(tgt),
    start: Date.now(),
    cb,
    fired: false,
    spin: Math.random() < 0.5 ? -1 : 1,
    bolt: null,
    flick: 0
  });
}
// A jagged line by midpoint displacement: [[x,y],…]
function boltPath(x1, y1, x2, y2, rough, depth) {
  let pts = [
    [x1, y1],
    [x2, y2]
  ];
  const len = Math.hypot(x2 - x1, y2 - y1),
    nx = -(y2 - y1) / len,
    ny = (x2 - x1) / len;
  let amp = len * rough;
  for (let d = 0; d < depth; d++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx2, by2] = pts[i],
        o = (Math.random() - 0.5) * amp;
      out.push([(ax + bx2) / 2 + nx * o, (ay + by2) / 2 + ny * o], pts[i]);
    }
    pts = out;
    amp *= 0.55;
  }
  return pts;
}
function makeBolt(f) {
  const x1 = f.cx + (Math.random() - 0.5) * f.R * 0.3,
    y1 = f.cy + f.R * 0.15;
  const main = boltPath(x1, y1, f.tx, f.ty, 0.18, 6);
  const branches = [],
    nb = Math.min(6, 1 + Math.round(f.dmg / 8));
  for (let i = 0; i < nb; i++) {
    const at = Math.floor(main.length * (0.15 + Math.random() * 0.55)),
      [bx1, by1] = main[at];
    const side = Math.random() < 0.5 ? -1 : 1,
      L = (f.ty - f.cy) * (0.2 + Math.random() * 0.25);
    branches.push(boltPath(bx1, by1, bx1 + side * L * (0.5 + Math.random() * 0.6), by1 + L, 0.25, 4));
  }
  return { main, branches };
}
function strokeBolt(pts, w, col, alpha) {
  bx.beginPath();
  pts.forEach(([x, y], i) => (i ? bx.lineTo(x, y) : bx.moveTo(x, y)));
  bx.globalAlpha = alpha * 0.45;
  bx.strokeStyle = col;
  bx.lineWidth = w * 3.2;
  bx.shadowColor = col;
  bx.shadowBlur = w * 6;
  bx.stroke();
  bx.globalAlpha = alpha;
  bx.strokeStyle = '#ffffff';
  bx.lineWidth = w;
  bx.shadowBlur = w * 3;
  bx.stroke();
}
function drawStormCloud(f, el, k, a) {
  // Puffs spiral in from wide to packed while forming, and the whole cloud keeps turning
  const gather = 1.7 - 0.7 * k,
    rot = f.spin * el * 0.0032;
  bx.save();
  bx.translate(f.cx, f.cy);
  const glow = bx.createRadialGradient(0, 0, 0, 0, 0, f.R * 1.4);
  glow.addColorStop(0, `rgba(90,80,140,${0.3 * a * k})`);
  glow.addColorStop(1, 'rgba(40,40,80,0)');
  bx.fillStyle = glow;
  bx.beginPath();
  bx.ellipse(0, 0, f.R * 1.5, f.R * 0.6, 0, 0, Math.PI * 2);
  bx.fill();
  f.puffs.forEach(p => {
    const ang = p.a + rot * (1.4 - p.d * 0.6),
      d = f.R * p.d * gather;
    const x = Math.cos(ang) * d,
      y = Math.sin(ang) * d * 0.3,
      r = f.R * p.r * (0.5 + 0.5 * k);
    const c = Math.round(22 + p.shade * 28);
    const g = bx.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(${c + 28},${c + 26},${c + 55},${a})`);
    g.addColorStop(0.7, `rgba(${c},${c},${c + 22},${a * 0.95})`);
    g.addColorStop(1, `rgba(${c},${c},${c + 22},0)`);
    bx.fillStyle = g;
    bx.beginPath();
    bx.arc(x, y, r, 0, Math.PI * 2);
    bx.fill();
  });
  // Lit from inside: flickers more and more as it charges
  if (f.flick > 0) {
    const g = bx.createRadialGradient(0, f.R * 0.1, 0, 0, f.R * 0.1, f.R * 1.1);
    g.addColorStop(0, `rgba(255,255,240,${0.6 * f.flick * a})`);
    g.addColorStop(0.5, `rgba(200,190,255,${0.22 * f.flick * a})`);
    g.addColorStop(1, 'rgba(200,190,255,0)');
    bx.fillStyle = g;
    bx.beginPath();
    bx.ellipse(0, f.R * 0.1, f.R * 1.2, f.R * 0.45, 0, 0, Math.PI * 2);
    bx.fill();
  }
  bx.restore();
}
function tickStorms() {
  const now = Date.now();
  gs.storms = gs.storms.filter(
    f => !f.fired || now - f.start < STORM_FORM_MS + Math.max(STORM_FADE_MS, STORM_BOLT_MS)
  ); // never drop one before its strike lands
  gs.storms.forEach(f => {
    const el = now - f.start,
      k = Math.min(1, el / STORM_FORM_MS),
      e = 1 - Math.pow(1 - k, 2);
    const after = el - STORM_FORM_MS;
    // Inner flicker: rare at first, near-constant just before the discharge
    if (after < 0 && Math.random() < (0.03 + 0.3 * k * k) * fk) f.flick = 0.5 + Math.random() * 0.5;
    else f.flick = Math.max(0, f.flick - 0.18 * fk);
    if (after < 0) {
      // Wind and sparks drawn into the swirl
      if (Math.random() < 0.7 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.R * (1.6 + Math.random() * 0.8);
        gs.parts.push({
          x: f.cx + Math.cos(a) * d,
          y: f.cy + Math.sin(a) * d * 0.45,
          col: Math.random() < 0.25 ? '#ffee44' : '#8a8aa8',
          vx: (-Math.cos(a) * d) / 16 + f.spin * Math.sin(a) * 2,
          vy: (-Math.sin(a) * d * 0.45) / 16,
          sz: 1 + Math.random() * 1.8,
          life: 1,
          dec: 0.06,
          noGrav: true
        });
      }
      // Tiny arcs crackling inside the cloud as it charges
      if (k > 0.55 && Math.random() < 0.35 * fk) {
        const ax = f.cx + (Math.random() - 0.5) * f.R * 1.4,
          ay = f.cy + (Math.random() - 0.4) * f.R * 0.5;
        bx.save();
        strokeBolt(
          boltPath(
            ax,
            ay,
            ax + (Math.random() - 0.5) * f.R * 0.8,
            ay + f.R * (0.1 + Math.random() * 0.3),
            0.3,
            3
          ),
          1,
          '#ffee44',
          0.8
        );
        bx.restore();
      }
      drawStormCloud(f, el, e, 0.35 + 0.65 * e);
      return;
    }
    // Discharge: the strike lands as the bolt hits
    if (!f.fired) {
      f.fired = true;
      f.bolt = makeBolt(f);
      f.flick = 1;
      if (f.cb) f.cb();
    }
    const fade = Math.max(0, 1 - after / STORM_FADE_MS);
    drawStormCloud(f, el, 1 + (after / STORM_FADE_MS) * 0.5, fade);
    if (after < STORM_BOLT_MS) {
      const bk = after / STORM_BOLT_MS;
      // Two flashes, re-forking for the second, then it fades
      if (bk > 0.3 && !f.rebolt) {
        f.rebolt = true;
        f.bolt = makeBolt(f);
      }
      const alpha = bk < 0.18 ? 1 : bk < 0.3 ? 0.25 : bk < 0.5 ? 1 : Math.max(0, 1 - (bk - 0.5) / 0.5);
      const w = boltWidth(f.dmg);
      bx.save();
      bx.lineCap = 'round';
      bx.lineJoin = 'round';
      f.bolt.branches.forEach(b => strokeBolt(b, w * 0.45, '#ffee44', alpha * 0.8));
      strokeBolt(f.bolt.main, w, '#ffee44', alpha);
      // Light thrown on the target where it strikes
      const gl = bx.createRadialGradient(f.tx, f.ty, 0, f.tx, f.ty, f.R * 1.3);
      gl.addColorStop(0, `rgba(255,255,230,${0.6 * alpha})`);
      gl.addColorStop(1, 'rgba(255,238,68,0)');
      bx.globalAlpha = 1;
      bx.shadowBlur = 0;
      bx.fillStyle = gl;
      bx.beginPath();
      bx.arc(f.tx, f.ty, f.R * 1.3, 0, Math.PI * 2);
      bx.fill();
      bx.restore();
      bx.globalAlpha = 1;
    }
  });
}
// The bolt's impact, sized by the damage: a burst of sparks, a crackling ring and, for big hits, a jolt
function spawnLightningImpact(x, y, dmg) {
  if (simMode) return;
  const s = stormScale(dmg),
    n = Math.round(12 + Math.max(1, dmg) * 0.8);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (2 + Math.random() * 5) * s;
    gs.parts.push({
      x,
      y,
      col: ['#ffffff', '#ffffaa', '#ffee44', '#ccccff'][Math.floor(Math.random() * 4)],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1,
      sz: 1 + Math.random() * 2.2,
      life: 1,
      dec: 0.03 + Math.random() * 0.03
    });
  }
  vfxRing(x, y, ['#ffffff', '#ffee44'], Math.round(12 * s), {
    r: 0.05 * s,
    ry: 0.03 * s,
    out: true,
    noGrav: true,
    spd: 1.6,
    dec: 0.03
  });
  if (dmg >= 18) quake(Math.min(8, 2 + dmg * 0.15), 220 + dmg * 4);
}

// Counter's retaliation (drawn by tickCounterArcs). A short pause lets the strike that set it off
// be seen; then sparks crawl over the holder's ward bubble (or Counter's gold ring with no ward)
// and gather into a crackling ball on the side facing the striker; then it discharges as an
// arcing, forked bolt over to the striker, flickering twice. cb() (the damage) runs as it lands.
// Holds the round (holdFx) until then. Purely visual, so it uses Math.random.
const COUNTER_WAIT_MS = 450,
  COUNTER_CHARGE_MS = 950,
  COUNTER_BOLT_MS = 480;
function holdFx(ms) {
  gs.fxHold = Math.max(gs.fxHold || 0, Date.now() + ms);
  gs.lastAnimEnd = Math.max(gs.lastAnimEnd || 0, gs.fxHold);
}
function spawnCounterArc(from, to, dmg, cb) {
  const sz = wizSize(from),
    x = seatX(from),
    cy = wizFeetY() - sz * 0.62;
  const rx = sz * 0.75 * AURA_SX,
    ry = sz * 0.75 * AURA_SY,
    dir = seatX(to) > x ? 1 : -1,
    a0 = -0.45;
  const ex = x + dir * rx * Math.cos(a0),
    ey = cy + ry * Math.sin(a0);
  gs.counterArcs.push({
    x,
    cy,
    rx,
    ry,
    ex,
    ey,
    tx: seatX(to),
    ty: wizMidY(to),
    dir,
    dmg,
    from,
    cb,
    start: Date.now(),
    fired: false,
    bolt: null,
    rebolt: false
  });
  holdFx(COUNTER_WAIT_MS + COUNTER_CHARGE_MS + 150);
}
// A jagged bolt along a curve that bows upward between the two points
function makeArcBolt(f) {
  const mx = (f.ex + f.tx) / 2,
    my = Math.min(f.ey, f.ty) - Math.abs(f.tx - f.ex) * (0.18 + Math.random() * 0.1);
  const N = 7,
    curve = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      v = 1 - u;
    curve.push([v * v * f.ex + 2 * u * v * mx + u * u * f.tx, v * v * f.ey + 2 * u * v * my + u * u * f.ty]);
  }
  let main = [curve[0]];
  for (let i = 1; i < curve.length; i++)
    main = main.concat(
      boltPath(curve[i - 1][0], curve[i - 1][1], curve[i][0], curve[i][1], 0.22, 3).slice(1)
    );
  const branches = [],
    nb = Math.min(4, 1 + Math.round(f.dmg / 6));
  for (let i = 0; i < nb; i++) {
    const [bx1, by1] = main[Math.floor(main.length * (0.2 + Math.random() * 0.6))];
    const L = Math.abs(f.tx - f.ex) * (0.08 + Math.random() * 0.1),
      a = Math.random() * Math.PI * 2;
    branches.push(boltPath(bx1, by1, bx1 + Math.cos(a) * L, by1 + Math.abs(Math.sin(a)) * L, 0.3, 3));
  }
  return { main, branches };
}
function tickCounterArcs() {
  const now = Date.now(),
    T = COUNTER_WAIT_MS + COUNTER_CHARGE_MS;
  gs.counterArcs = gs.counterArcs.filter(f => !f.fired || now - f.start < T + COUNTER_BOLT_MS);
  gs.counterArcs.forEach(f => {
    const el = now - f.start;
    if (el < COUNTER_WAIT_MS) return;
    bx.save();
    bx.lineCap = 'round';
    bx.lineJoin = 'round';
    if (el < T) {
      const k = (el - COUNTER_WAIT_MS) / COUNTER_CHARGE_MS;
      if (!f.casting) {
        f.casting = true;
        anim(f.from, 'cast', COUNTER_CHARGE_MS);
      }
      // Sparks crawling over the bubble, more and more as it charges
      const n = Math.random() < (0.4 + 1.6 * k) * fk ? 1 + Math.floor(k * 3) : 0;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2,
          da = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3);
        const p1 = [f.x + f.rx * Math.cos(a), f.cy + f.ry * Math.sin(a)],
          p2 = [f.x + f.rx * Math.cos(a + da), f.cy + f.ry * Math.sin(a + da)];
        strokeBolt(boltPath(p1[0], p1[1], p2[0], p2[1], 0.35, 3), 1.2, '#ffee44', 0.6 + 0.4 * k);
      }
      // Arcs reaching in from the bubble to the gathering point
      if (k > 0.35 && Math.random() < 0.5 * fk) {
        const a = a0Rand(f),
          p = [f.x + f.rx * Math.cos(a), f.cy + f.ry * Math.sin(a)];
        strokeBolt(boltPath(p[0], p[1], f.ex, f.ey, 0.3, 3), 1, '#ffee44', 0.7);
      }
      // The charge itself: a crackling ball growing on the striker's side
      const r = f.rx * (0.06 + 0.16 * k) * (0.85 + Math.random() * 0.3);
      const g = bx.createRadialGradient(f.ex, f.ey, 0, f.ex, f.ey, r * 2.4);
      g.addColorStop(0, `rgba(255,255,255,${0.5 + 0.5 * k})`);
      g.addColorStop(0.35, `rgba(255,238,68,${0.5 * k + 0.2})`);
      g.addColorStop(1, 'rgba(255,238,68,0)');
      bx.fillStyle = g;
      bx.beginPath();
      bx.arc(f.ex, f.ey, r * 2.4, 0, Math.PI * 2);
      bx.fill();
      if (Math.random() < 0.6 * fk) {
        const a = Math.random() * Math.PI * 2,
          d = f.rx * (0.3 + Math.random() * 0.3);
        gs.parts.push({
          x: f.ex + Math.cos(a) * d,
          y: f.ey + Math.sin(a) * d,
          col: Math.random() < 0.5 ? '#ffffff' : '#ffee44',
          vx: (-Math.cos(a) * d) / 10,
          vy: (-Math.sin(a) * d) / 10,
          sz: 1 + Math.random() * 1.5,
          life: 1,
          dec: 0.09,
          noGrav: true
        });
      }
      bx.restore();
      return;
    }
    // Discharge
    if (!f.fired) {
      f.fired = true;
      f.bolt = makeArcBolt(f);
      if (f.cb) f.cb();
    }
    const bk = (el - T) / COUNTER_BOLT_MS;
    if (bk > 0.3 && !f.rebolt) {
      f.rebolt = true;
      f.bolt = makeArcBolt(f);
    }
    const alpha = bk < 0.18 ? 1 : bk < 0.3 ? 0.25 : bk < 0.5 ? 1 : Math.max(0, 1 - (bk - 0.5) / 0.5);
    const w = boltWidth(f.dmg) * 1.1;
    f.bolt.branches.forEach(b => strokeBolt(b, w * 0.45, '#ffee44', alpha * 0.8));
    strokeBolt(f.bolt.main, w, '#ffee44', alpha);
    bx.restore();
    bx.globalAlpha = 1;
  });
}
function a0Rand(f) {
  return (f.dir > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * Math.PI * 1.2;
}

// Shadow circle on a target (Dark strikes, drawn by tickShadowCircles): a purple ring opens,
// the Dark runes ☽ ⊗ ∇ Ω rise from its centre one by one and orbit it, then collapse inward
// into a burst — the battle-screen version of the Shadow Circle minigame's watch phase.
const DARK_RUNES = [
  { sym: '☽', glow: '#aaddff' },
  { sym: '⊗', glow: '#ff44aa' },
  { sym: '∇', glow: '#44aaff' },
  { sym: 'Ω', glow: '#ff4444' }
];
const SHADOW_CIRCLE_MS = 1500;
function spawnShadowCircle(x, y, big) {
  gs.shadowCircles.push({ x, y, start: Date.now(), big: !!big, base: _rng() * Math.PI * 2, burst: false });
  vfxDrift(x, y + bH * 0.06, ['#5a2280', '#6a2a90', '#cc88ff'], big ? 16 : 10, {
    w: 0.1,
    lift: -1.2,
    dec: 0.014
  });
}
function tickShadowCircles() {
  const now = Date.now();
  gs.shadowCircles = gs.shadowCircles.filter(c => now - c.start < SHADOW_CIRCLE_MS);
  gs.shadowCircles.forEach(c => {
    const el = now - c.start,
      t = el / SHADOW_CIRCLE_MS;
    const R = bH * 0.11 * (c.big ? 1.25 : 1),
      RY = R * 0.5;
    const COLLAPSE = 0.72,
      k = t < COLLAPSE ? 0 : (t - COLLAPSE) / (1 - COLLAPSE); // 0 → 1 as the runes fall in
    const alpha = Math.min(1, t / 0.12) * (1 - k);
    bx.save();
    bx.translate(c.x, c.y);
    // The circle: dark fill, two glowing rings and a slow-turning dashed band between them
    bx.globalAlpha = alpha * 0.35;
    bx.fillStyle = '#1a0628';
    bx.beginPath();
    bx.ellipse(0, 0, R * 1.1, RY * 1.1, 0, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = alpha;
    bx.strokeStyle = '#aa66ee';
    bx.shadowColor = '#aa44ff';
    bx.shadowBlur = 14;
    bx.lineWidth = 2;
    bx.beginPath();
    bx.ellipse(0, 0, R * 1.15, RY * 1.15, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.lineWidth = 1.2;
    bx.beginPath();
    bx.ellipse(0, 0, R * 0.55, RY * 0.55, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.setLineDash([4, 6]);
    bx.lineDashOffset = -el / 40;
    bx.strokeStyle = '#6a2a90';
    bx.beginPath();
    bx.ellipse(0, 0, R * 0.95, RY * 0.95, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.setLineDash([]);
    // The runes: rise from the centre in turn, orbit, then spiral in
    bx.font = `bold ${Math.round(bH * 0.048 * (c.big ? 1.15 : 1))}px serif`;
    bx.textAlign = 'center';
    bx.textBaseline = 'middle';
    DARK_RUNES.forEach((g, i) => {
      const rise = Math.max(0, Math.min(1, (el - i * 120) / 300));
      if (rise <= 0) return;
      const a = c.base + (i / 4) * Math.PI * 2 + (el / 350) * (1 + k * 2);
      const r = rise * (1 - k);
      const depth = 0.65 + 0.35 * Math.sin(a); // runes on the far side of the ring are dimmer
      bx.globalAlpha = rise * (1 - k * 0.6) * depth;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = g.glow;
      bx.shadowBlur = 14;
      bx.fillText(g.sym, Math.cos(a) * R * r, Math.sin(a) * RY * r);
    });
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.textBaseline = 'alphabetic';
    bx.restore();
    if (k >= 0.85 && !c.burst) {
      c.burst = true;
      spawnParts(c.x, c.y, '#cc44ff', c.big ? 22 : 14);
      spawnParts(c.x, c.y, '#ffffff', 6);
    }
  });
}

// Dark ritual circle (Dark strikes, drawn by tickDarkRituals). No projectile: a ring of Dark
// runes appears on the ground at the target's feet and whirls around them, fast at first and slowing to a stop;
// the stilled runes then glow white-hot and burn out in purple embers, and the damage lands
// as they burn (cb). big: a heavier strike (bigger runes, longer spin).
const DARK_RITUAL_SPIN_MS = 1150,
  DARK_RITUAL_GLOW_MS = 380,
  DARK_RITUAL_BURN_MS = 420,
  DARK_RITUAL_TURNS = 1.25; // opening speed is 3×TURNS per spin, ~3.3 turns/s
function spawnDarkRitual(who, tgt, big, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const sz = wizSize(tgt),
    x = seatX(tgt);
  gs.darkRituals.push({
    x,
    y: wizFeetY() - sz * 0.02,
    rx: sz * 0.55 * AURA_SX,
    ry: sz * 0.12,
    big: !!big,
    start: Date.now(),
    base: _rng() * Math.PI * 2,
    dir: _rng() < 0.5 ? -1 : 1,
    spin: DARK_RITUAL_SPIN_MS * (big ? 1.15 : 1),
    cb,
    fired: false
  });
  anim(who, 'cast', 900);
  vfxDrift(seatX(who), wizMidY(who), ['#5a2280', '#cc88ff'], 8, { w: 0.05, lift: -1, dec: 0.02 });
}
function tickDarkRituals() {
  const now = Date.now();
  gs.darkRituals.forEach(c => {
    const el = now - c.start,
      spinEnd = c.spin,
      glowEnd = spinEnd + DARK_RITUAL_GLOW_MS,
      end = glowEnd + DARK_RITUAL_BURN_MS;
    if (el >= end) {
      c.done = true;
      return;
    }
    // Spin: angular speed falls off as (1-s)², so the runes whirl, slow and settle with no jolt
    const s = Math.min(1, el / spinEnd);
    const rot = c.base + c.dir * DARK_RITUAL_TURNS * Math.PI * 2 * (1 - Math.pow(1 - s, 3));
    const glow = el < spinEnd ? 0 : Math.min(1, (el - spinEnd) / DARK_RITUAL_GLOW_MS); // 0 → 1 once stopped
    const burn = el < glowEnd ? 0 : (el - glowEnd) / DARK_RITUAL_BURN_MS; // 0 → 1 as it burns out
    if (burn > 0 && !c.fired) {
      c.fired = true;
      spawnParts(c.x, c.y, '#cc44ff', c.big ? 24 : 16);
      spawnParts(c.x, c.y, '#ffffff', c.big ? 10 : 6);
      vfxDrift(c.x, c.y, ['#cc88ff', '#6a2a90', '#ffffff'], c.big ? 18 : 12, {
        w: 0.14,
        lift: -1.6,
        dec: 0.014
      });
      if (c.cb) c.cb();
    }
    const appear = Math.min(1, el / 180),
      alpha = appear * (1 - burn);
    const spinBlur = 1 - s; // fast runes leave a smear behind them
    bx.save();
    bx.translate(c.x, c.y);
    // The circle itself: a faint dark disc and two rings that brighten as the spin stops
    bx.globalAlpha = alpha * (0.25 + 0.2 * glow);
    bx.fillStyle = '#1a0628';
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 1.05, c.ry * 1.05, 0, 0, Math.PI * 2);
    bx.fill();
    const ringCol = glow > 0.5 ? '#e6c8ff' : '#aa66ee';
    bx.globalAlpha = alpha * (0.6 + 0.4 * glow);
    bx.strokeStyle = ringCol;
    bx.shadowColor = '#aa44ff';
    bx.shadowBlur = 10 + 26 * glow;
    bx.lineWidth = 1.5 + 2 * glow;
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 1.12, c.ry * 1.12, 0, 0, Math.PI * 2);
    bx.stroke();
    bx.lineWidth = 1 + glow;
    bx.beginPath();
    bx.ellipse(0, 0, c.rx * 0.82, c.ry * 0.82, 0, 0, Math.PI * 2);
    bx.stroke();
    // The runes: the four Dark runes twice over, evenly spaced on the ring
    const N = 8,
      fs = bH * 0.05 * (c.big ? 1.2 : 1) * (1 + 0.25 * glow + 0.35 * burn) * (1 - 0.6 * burn);
    bx.font = `bold ${Math.round(fs)}px serif`;
    bx.textAlign = 'center';
    bx.textBaseline = 'middle';
    for (let i = 0; i < N; i++) {
      const g = DARK_RUNES[i % 4],
        a = rot + (i / N) * Math.PI * 2;
      const depth = 0.55 + 0.45 * Math.sin(a); // the far side of the ring is dimmer and smaller
      // Motion smear: a few fading copies trailing the way it came
      if (spinBlur > 0.15) {
        for (let k = 1; k <= 3; k++) {
          const ta = a - c.dir * k * 0.13 * spinBlur;
          bx.globalAlpha = alpha * depth * spinBlur * (0.35 - k * 0.09);
          bx.fillStyle = '#bb55ff';
          bx.shadowBlur = 0;
          bx.fillText(g.sym, Math.cos(ta) * c.rx, Math.sin(ta) * c.ry);
        }
      }
      bx.globalAlpha = alpha * (depth + (1 - depth) * glow);
      bx.fillStyle = glow > 0 ? '#ffffff' : '#e6c8ff';
      bx.shadowColor = glow > 0.4 ? '#ffffff' : g.glow;
      bx.shadowBlur = 12 + 30 * glow;
      bx.save();
      bx.translate(Math.cos(a) * c.rx, Math.sin(a) * c.ry);
      bx.scale(0.75 + 0.25 * depth, 0.75 + 0.25 * depth);
      bx.fillText(g.sym, 0, 0);
      if (glow > 0) {
        bx.globalAlpha *= 0.6 * glow;
        bx.shadowColor = '#cc44ff';
        bx.shadowBlur = 40;
        bx.fillText(g.sym, 0, 0);
      }
      bx.restore();
      // Burning out: each rune sheds an ember or two
      if (burn > 0 && _rng() < 0.35)
        gs.parts.push({
          x: c.x + Math.cos(a) * c.rx,
          y: c.y + Math.sin(a) * c.ry,
          vx: (_rng() - 0.5) * 0.8,
          vy: -0.6 - _rng() * 1.2,
          life: 1,
          dec: 0.03,
          col: _rng() < 0.5 ? '#cc88ff' : '#ffffff',
          sz: 2,
          noGrav: true
        });
    }
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.textBaseline = 'alphabetic';
    bx.restore();
  });
  gs.darkRituals = gs.darkRituals.filter(c => !c.done);
}

// Lifesteal siphon (drawn by tickSiphons): blood motes are torn out of the target's body and
// stream across to the caster along gently curving paths, each with a fading trail, and soak
// into the caster with a soft red glow as they arrive. More healing, more motes.
const SIPHON_MS = 1500,
  SIPHON_TRAVEL_MS = 750;
const SIPHON_BLOOD = { cols: ['#ff6666', '#aa0000', '#dd1a1a'], glow: '#ff1111', core: '#ffd0d0' };
// pal: {cols:[light, dark, mid], glow, core}; a spell sets it as SPELL_VFX[id].siphon
function spawnSiphon(who, tgt, heal, pal) {
  pal = pal || SIPHON_BLOOD;
  if (!tgt || tgt === who) return;
  const sx = seatX(tgt),
    sy = wizMidY(tgt),
    ex = seatX(who),
    ey = wizMidY(who);
  const ssz = wizSize(tgt),
    esz = wizSize(who),
    n = Math.max(16, Math.min(44, 12 + (heal || 0) * 3));
  const motes = [];
  for (let i = 0; i < n; i++) {
    const delay = (i / n) * (SIPHON_MS - SIPHON_TRAVEL_MS) + _rng() * 80;
    motes.push({
      delay,
      ms: SIPHON_TRAVEL_MS * (0.8 + _rng() * 0.4),
      ox: (_rng() - 0.5) * ssz * 0.35,
      oy: (_rng() - 0.5) * ssz * 0.45, // where in the target's body it's pulled from
      lx: (_rng() - 0.5) * esz * 0.2,
      ly: (_rng() - 0.5) * esz * 0.25, // where it lands on the caster
      bend: (_rng() - 0.5) * bH * 0.32 - bH * 0.06, // curve of its path (mostly arcing upward)
      wob: _rng() * Math.PI * 2,
      sz: 2.2 + _rng() * 2.2,
      col: _rng() < 0.25 ? pal.cols[0] : _rng() < 0.5 ? pal.cols[1] : pal.cols[2]
    });
  }
  gs.siphons.push({ sx, sy, ex, ey, motes, pal, start: Date.now(), ms: SIPHON_MS + SIPHON_TRAVEL_MS * 0.3 });
}
function tickSiphons() {
  if (!gs.siphons || !gs.siphons.length) return;
  const now = Date.now();
  gs.siphons = gs.siphons.filter(s => now - s.start < s.ms);
  bx.save();
  gs.siphons.forEach(s => {
    const el = now - s.start;
    const at = (m, k) => {
      // k: 0 leaving the target → 1 reaching the caster
      const x0 = s.sx + m.ox,
        y0 = s.sy + m.oy,
        x1 = s.ex + m.lx,
        y1 = s.ey + m.ly;
      const mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2 + m.bend,
        u = 1 - k;
      const w = Math.sin(k * Math.PI) * Math.sin(m.wob + k * 9) * bH * 0.012;
      return [u * u * x0 + 2 * u * k * mx + k * k * x1, u * u * y0 + 2 * u * k * my + k * k * y1 + w];
    };
    s.motes.forEach(m => {
      const t = (el - m.delay) / m.ms;
      if (t < 0 || t > 1.15) return;
      if (t > 1) {
        // arrived: a brief red glow soaking into the caster
        const g = 1 - (t - 1) / 0.15,
          [x, y] = at(m, 1);
        bx.globalAlpha = g * 0.6;
        bx.fillStyle = s.pal.cols[0];
        bx.shadowColor = s.pal.glow;
        bx.shadowBlur = 14;
        bx.beginPath();
        bx.arc(x, y, m.sz * (1.5 + (1 - g) * 2), 0, Math.PI * 2);
        bx.fill();
        return;
      }
      const k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out: torn loose, rushes across, slows to soak in
      const fadeIn = Math.min(1, t / 0.15);
      // Trail: a few fading points behind the mote
      for (let j = 4; j >= 1; j--) {
        const kk = Math.max(0, k - j * 0.035),
          [x, y] = at(m, kk);
        bx.globalAlpha = fadeIn * (0.5 - j * 0.1);
        bx.fillStyle = m.col;
        bx.shadowBlur = 0;
        bx.beginPath();
        bx.arc(x, y, m.sz * (1 - j * 0.15), 0, Math.PI * 2);
        bx.fill();
      }
      const [x, y] = at(m, k);
      bx.globalAlpha = fadeIn;
      bx.fillStyle = m.col;
      bx.shadowColor = s.pal.glow;
      bx.shadowBlur = 10;
      bx.beginPath();
      bx.arc(x, y, m.sz, 0, Math.PI * 2);
      bx.fill();
      bx.globalAlpha = fadeIn * 0.8;
      bx.fillStyle = s.pal.core;
      bx.shadowBlur = 0;
      bx.beginPath();
      bx.arc(x, y, m.sz * 0.4, 0, Math.PI * 2);
      bx.fill();
    });
  });
  bx.shadowBlur = 0;
  bx.globalAlpha = 1;
  bx.restore();
}

// Ward unravelling (a dispel or curse wearing at a ward, drawn by tickWardUnravels): threads of
// the ward's own colour and dispel pink peel off the bubble's edge and spiral outward, shedding
// motes as they unwind. No flash, burst or hit animation, so it never reads as anyone being hurt.
// big: the ward is fully unravelled (more threads, flung further).
const WARD_UNRAVEL_MS = 1300;
function wardBubble(x) {
  const sz = wizSize(x);
  return { cy: wizFeetY() - sz * 0.62, rx: sz * 0.75 * AURA_SX, ry: sz * 0.75 * AURA_SY };
}
function spawnWardUnravel(x, col, big) {
  const b = wardBubble(x);
  gs.wardUnravels.push({
    x,
    y: b.cy,
    rx: b.rx,
    ry: b.ry,
    col,
    big: !!big,
    start: Date.now(),
    base: _rng() * Math.PI * 2,
    dir: _rng() < 0.5 ? -1 : 1,
    ms: WARD_UNRAVEL_MS * (big ? 1.25 : 1)
  });
}
function tickWardUnravels() {
  const now = Date.now();
  gs.wardUnravels = gs.wardUnravels.filter(u => now - u.start < u.ms);
  gs.wardUnravels.forEach(u => {
    const t = (now - u.start) / u.ms,
      ease = 1 - Math.pow(1 - t, 2);
    const arms = u.big ? 6 : 3,
      sweep = Math.PI * 1.4,
      out = (u.big ? 0.75 : 0.45) * ease,
      SEG = 22;
    const alpha = Math.min(1, t / 0.1) * (1 - Math.pow(t, 3));
    const cols = [u.col, '#ffaaff'];
    bx.save();
    bx.lineCap = 'round';
    for (let i = 0; i < arms; i++) {
      const head = u.base + (i / arms) * Math.PI * 2 + u.dir * t * Math.PI * 1.6;
      const col = cols[i % 2];
      const pt = k => {
        // k: 0 tail (still on the bubble) → 1 head (flung outward)
        const a = head - u.dir * (1 - k) * sweep,
          rf = 1 + out * (k * k + t * 0.4);
        return [u.x + Math.cos(a) * u.rx * rf, u.y + Math.sin(a) * u.ry * rf];
      };
      bx.strokeStyle = col;
      bx.shadowColor = col;
      bx.shadowBlur = 10;
      let [px, py] = pt(0);
      for (let s = 1; s <= SEG; s++) {
        const k = s / SEG,
          [nx, ny] = pt(k);
        bx.globalAlpha = alpha * k;
        bx.lineWidth = 0.8 + k * 2.2 * (u.big ? 1.2 : 1);
        bx.beginPath();
        bx.moveTo(px, py);
        bx.lineTo(nx, ny);
        bx.stroke();
        px = nx;
        py = ny;
      }
      // A bright mote at the loose end, shedding sparks along the spiral
      bx.globalAlpha = alpha;
      bx.fillStyle = '#ffffff';
      bx.shadowColor = col;
      bx.shadowBlur = 14;
      bx.beginPath();
      bx.arc(px, py, 2.2 * (u.big ? 1.3 : 1), 0, Math.PI * 2);
      bx.fill();
      if (t < 0.85 && _rng() < 0.5 * fk) {
        const [qx, qy] = pt(0.97),
          tx = px - qx,
          ty = py - qy,
          d = Math.hypot(tx, ty) || 1;
        gs.parts.push({
          x: px,
          y: py,
          col: _rng() < 0.5 ? col : '#ffffff',
          vx: (tx / d) * 1.2,
          vy: (ty / d) * 1.2,
          sz: 1 + _rng() * 1.6,
          life: 1,
          dec: 0.03 + _rng() * 0.02,
          noGrav: true
        });
      }
    }
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
    bx.restore();
  });
}

// Particles on an ellipse around (x,y). o.out flies outward (auras), otherwise inward (impacts).
function vfxRing(x, y, cols, n, o = {}) {
  const r = bH * (o.r || 0.06),
    ry = bH * (o.ry || 0.04),
    spd = o.spd || 1.2,
    dir = o.out ? 0 : Math.PI;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    gs.parts.push({
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * ry,
      col: cols[i % cols.length],
      vx: Math.cos(a + dir) * spd,
      vy: Math.sin(a + dir) * spd + (o.lift || 0),
      sz: 2 + _rng() * (o.sz || 2.5),
      life: 1,
      dec: o.dec || 0.02,
      noGrav: !!o.noGrav
    });
  }
}
// Upward spray (heals, drain siphon, tick bursts)
function vfxFountain(x, y, cols, n, o = {}) {
  const spread = o.spread || 0.8;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (-spread + _rng() * spread * 2),
      sp = (o.min || 1) + _rng() * (o.var || 2.5);
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * (o.w || 0.05),
      y: y + (o.h ? (_rng() - 0.5) * bH * o.h : 0),
      col: cols[i % cols.length],
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp + (o.lift || 0),
      sz: 1.5 + _rng() * (o.sz || 3),
      life: 1,
      dec: (o.dec || 0.014) + _rng() * (o.decVar || 0),
      noGrav: !o.grav
    });
  }
}
// Slow drift in random directions with a lift (curse clouds, embers, sparks)
function vfxDrift(x, y, cols, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = _rng() * Math.PI * 2,
      spd = o.spd || 0.8;
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * (o.w || 0.06),
      y,
      col: cols[i % cols.length],
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd + (o.lift || -1),
      sz: 1.5 + _rng() * (o.sz || 2),
      life: 1,
      dec: o.dec || 0.016,
      noGrav: o.grav ? false : true
    });
  }
}
// Falling drops (blood)
function vfxDrip(x, y, col, n, o = {}) {
  for (let i = 0; i < n; i++)
    gs.parts.push({
      x: x + (_rng() - 0.5) * bH * 0.05,
      y,
      col,
      vx: (_rng() - 0.5) * (o.vx || 1),
      vy: (o.vy || 1.5) + _rng() * (o.vyVar || 3),
      sz: 2 + _rng() * 2,
      life: 1,
      dec: o.dec || 0.02
    });
}
// Motes that fade in around the wizard and drift slowly inward to settle (wards and buffs).
// No burst, gravity or flash, so it never reads like a hit.
function vfxPhaseIn(x, y, cols, n, o = {}) {
  // Spread over the whole wizard (y is the usual chest-height effect point)
  const k = PLAYERS.length > 2 ? 0.68 : 1,
    rx = bH * (o.r || 0.15) * k,
    ry = bH * (o.ry || 0.19) * k,
    cy = y + bH * 0.12 * k,
    dec = o.dec || 0.014;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + _rng() * 0.6,
      d = 0.6 + _rng() * 0.5,
      sx = Math.cos(a) * rx * d,
      sy = Math.sin(a) * ry * d;
    gs.parts.push({
      x: x + sx,
      y: cy + sy,
      col: cols[i % cols.length],
      vx: -sx * dec * 0.75,
      vy: -sy * dec * 0.75 - (o.lift || 0.25),
      sz: 1.5 + _rng() * (o.sz || 2),
      life: 1,
      dec: dec * (0.85 + _rng() * 0.3),
      fin: 0.4,
      noGrav: true
    });
  }
}
function vfxStrikeAnim(who, tgt, ms = 800) {
  anim(who, 'cast', ms);
  if (tgt && tgt !== who) anim(tgt, 'hit', ms);
}

// ── Reactions shared by every spell ──
const VFX = {
  wardRaise: (x, col) => vfxPhaseIn(x, wizMidY(x), [col, col, '#ffffff'], 18),
  wardBlock: (x, col = '#4af0ff') => {
    spawnParts(x, wizMidY(x), col, 8);
    spawnParts(x, wizMidY(x), '#ffffff', 4);
  },
  wardShatter: (x, col = '#4af0ff') => {
    spawnParts(x, wizMidY(x), col, 22);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
  },
  // A dispel wearing at a ward: threads spiral off the bubble (no burst — nobody is hurt)
  wardUnravel: (x, col = '#4af0ff') => spawnWardUnravel(x, col, false),
  wardUnravelled: (x, col = '#4af0ff') => spawnWardUnravel(x, col, true),
  absorbed: (x, col) => {
    spawnParts(x, wizMidY(x), '#ffcc44', 18);
    spawnParts(x, wizMidY(x), col, 10);
    spawnParts(x, wizMidY(x), '#ffffff', 6);
  },
  vanished: x => spawnParts(x, wizMidY(x), '#b8a0e8', 12),
  // Infernal Gate swallows a strike: he flickers out through the gate and its fire bursts on the striker
  gateSlip: (who, striker) => {
    const x = seatX(who);
    vfxRing(x, wizFeetY(), ['#ff7733', '#ff3300', '#ffcc66'], 22, { spd: 1.8, lift: -1, sz: 3 });
    anim(who, 'shield', 500);
    if (striker && striker !== who) spawnFireExplosion(seatX(striker), wizMidY(striker), 8);
  },
  dodged: x => {
    spawnParts(x, wizMidY(x), '#9988cc', 22);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
    flash('#9988cc');
  },
  curseWarded: x => spawnParts(x, wizMidY(x), '#ffcc44', 14),
  // Skeletons cut down in front of the ward: bones clatter to the floor
  minionFall: (x, n) =>
    vfxDrift(x, wizMidY(x), ['#e8e0cc', '#bbb3a0', '#9966cc'], Math.min(30, 6 * n), {
      spd: 1.6,
      lift: -0.3,
      dec: 0.02,
      grav: true
    }),
  resisted: x => vfxDrip(x, bH * 0.34, '#665522', 8, { vx: 1.5, vy: 0, vyVar: 2, dec: 0.025 }),
  bewitched: who => {
    const x = seatX(who);
    spawnParts(x, wizMidY(x), '#b86ef4', 20);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
    flash('#b86ef4');
    anim(who, 'hit', 800);
  },
  agony: x => {
    spawnParts(x, wizMidY(x), '#9944cc', 12);
    flash('#330033');
  },
  candle: x =>
    vfxFountain(x, wizMidY(x), ['#ff6622', '#ff9900'], 8, {
      spread: 0.7,
      min: 1.5,
      var: 2.5,
      w: 0.04,
      sz: 2.5,
      dec: 0.02
    }),
  // Dispel: pink burst at the target; stripped buffs float away in a white spray
  dispelHit: x => {
    flash('#ffaaff');
    spawnParts(x, wizMidY(x), '#ffaaff', 20);
  },
  stripped: x =>
    vfxFountain(x, wizMidY(x), ['#ffddee', '#ffffff', '#ffffff', '#ffffff'], 28, {
      spread: 0.55,
      min: 0.7,
      var: 1.8,
      w: 0.08,
      h: 0.05,
      dec: 0.01,
      decVar: 0.009
    }),
  cleanse: x => {
    spawnParts(x, wizMidY(x), '#ffaaff', 30);
    vfxFountain(x, wizMidY(x), ['#ffddee', '#ffffff', '#ffffff', '#ffffff'], 32, {
      spread: 0.55,
      min: 0.6,
      var: 1.8,
      w: 0.08,
      h: 0.05,
      dec: 0.01,
      decVar: 0.009
    });
  },
  arc: (x, col) => spawnParts(x, wizMidY(x), col, 8),
  // Life drained from the target streams across to the caster (spawnSiphon)
  lifesteal: (who, tgt, heal, pal) => spawnSiphon(who, tgt, heal, pal),
  // Retaliation, by the enchantment or ward that hit back
  retaliate: {
    counter: (fromX, toX) => {
      spawnParts(toX, wizMidY(toX), '#4af0ff', 16);
      spawnBeam(fromX, wizMidY(fromX), toX, wizMidY(toX), '#4af0ff');
    },
    flameshield: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#ff6600', 8),
    frostarmor: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#88ddff', 8),
    dragonscales: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#cc6622', 8)
  }
};

// Plain element strikes off the wheel (the original Inferno / Lightning Bolt / Frost Nova /
// Arcane Surge impacts; Dark the ritual circle burn-out, Physical a falling boulder). An empowered hit bursts bigger.
const ELEM_IMPACT_VFX = {
  fire: (c, n, dmg) => {
    spawnFireExplosion(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    flash('#ff6622');
  },
  ice: (c, n, dmg) => {
    spawnIceShatter(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    spawnParts(c.tx, c.ty, '#ddf6ff', Math.round(n * 0.5));
    flash('#88ddff');
  },
  lightning: (c, n, dmg) => {
    spawnLightningImpact(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    flash('#ffee44');
  },
  arcane: (c, n) => {
    spawnParts(c.tx, c.ty, '#4499ff', n);
    spawnParts(c.tx, c.ty, '#ddeeff', 6);
    flash('#4499ff');
  },
  earth: (c, n, dmg) => {
    spawnBoulderImpact(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    spawnParts(c.tx, c.ty, '#d0a060', Math.round(n * 0.5));
    flash('#d0a060');
  },
  dark: (c, n) => {
    spawnParts(c.tx, c.ty, '#cc44ff', n);
    flash('#cc44ff');
  }, // the ritual circle (spawnDarkRitual) already burned out
  air: (c, n) => {
    spawnParts(c.tx, c.ty, '#e8fffa', n);
    spawnParts(c.tx, c.ty, '#9fe8dc', Math.round(n * 0.5));
    flash('#c8f4ec');
  },
  water: (c, n) => {
    spawnParts(c.tx, c.ty, '#5aa8ff', n);
    spawnParts(c.tx, c.ty, '#e0f0ff', Math.round(n * 0.5));
    flash('#3a8cff');
  }
};

// Damage-over-time ticks, by the effect that deals them (fallback: by element)
const TICK_VFX = {
  singularity: (x, y) =>
    vfxFountain(x, y, ['#aa66ff', '#6633aa', '#6633aa'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  plague: (x, y) => vfxDrift(x, y, ['#44bb22'], 8, { w: 0.05, lift: -1, dec: 0.02 }),
  blizzard: (x, y) => vfxDrift(x, y, ['#88ddff'], 10, { spd: 0.6, lift: -1.8, dec: 0.016 }),
  fire: (x, y) =>
    vfxFountain(x, y, ['#ff9900', '#ff4400', '#ff4400'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  dark: (x, y) =>
    vfxFountain(x, y, ['#88dd44', '#55aa33', '#55aa33'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  earth: (x, y) =>
    vfxDrift(x, y, ['#22aa66', '#44cc88'], 10, { spd: 1.2, lift: -0.5, sz: 2.5, dec: 0.02, grav: true }),
  regen: (x, y) =>
    vfxFountain(x, y, ['#88ffcc', '#44ee88'], 10, {
      spread: 0.55,
      min: 0.8,
      var: 1.8,
      w: 0.06,
      lift: -0.5,
      sz: 2.5,
      dec: 0.011,
      decVar: 0.01
    }),
  bonetotem: (x, y) =>
    vfxFountain(x, y, ['#55aa33'], 6, {
      spread: 0.6,
      min: 0.7,
      var: 0,
      w: 0.04,
      lift: -0.3,
      sz: 2,
      dec: 0.016
    }),
  dansemacabre: (x, y) => vfxDrift(x, y, ['#66ffaa', '#aa77ff'], 8, { spd: 1.4, lift: -0.8, dec: 0.02 }),
  curseyears: (x, y) => vfxDrip(x, y - bH * 0.06, '#c8b48a', 10, { vx: 0.6, vy: 0.6, vyVar: 1.2, dec: 0.018 })
};
const MINION_VFX = {
  blade: (x, y) => vfxDrift(x, y, ['#aaaadd'], 4, { spd: 1.2, lift: -0.5, dec: 0.022, grav: true }),
  skeleton: (x, y) => vfxDrift(x, y, ['#9966cc'], 6, { spd: 1, lift: -0.5, dec: 0.022, grav: true }),
  simulacrum: (x, y) => spawnParts(x, y, '#b86ef4', 10),
  shark: (x, y) => vfxDrift(x, y, ['#5aa8ff', '#d8ecff'], 6, { spd: 1, lift: -0.5, dec: 0.022, grav: true }),
  guard: (x, y) => spawnParts(x, y, '#d8dde6', 8),
  thornling: (x, y) => spawnParts(x, y, '#a8787a', 8)
};

// Each signature spell's own look, ported from its original effect.
//   self(c): cast on yourself (wards, buffs, instants)  ·  hit(c): lands on the target (strikes, curses)
//   delivery: how a strike travels — 'lunge' (melee) or {volley:n|'blades', gap} (several projectiles)
// c = {who, tgt, cx, tx, y, col (caster colour), healed (Volatile Tonic outcome)}
const SPELL_VFX = {
  // Eldrin
  shield: { self: c => anim(c.who, 'shield', 700) },
  counter: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#4af0ff', '#4af0ff', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  ward: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ffcc44', '#ffcc44', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  // Malachar
  empower: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col], 12);
      anim(c.who, 'cast', 700);
    }
  },
  bloodpact: {
    self: c => {
      vfxDrip(c.cx, c.cy, '#cc1111', 8);
      vfxFountain(c.cx, c.cy, ['#8844ff'], 10, {
        spread: 0.6,
        min: 1.5,
        var: 2.5,
        w: 0.04,
        sz: 2,
        dec: 0.02
      });
      anim(c.who, 'cast', 700);
    }
  },
  drain: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc1111', 14);
      flash('#cc1111');
      vfxStrikeAnim(c.who, c.tgt);
    }
  }, // the blood stream itself is the lifesteal siphon
  // Sylvara
  heal: {
    self: c => {
      vfxFountain(c.cx, c.cy, ['#88ffcc', '#44ee88'], 14);
      anim(c.who, 'cast', 700);
    }
  },
  rootsong: {
    self: c => {
      vfxRing(c.cx, wizFeetY(), ['#88ffcc', '#ffe9a0'], 18, { spd: 1.4, sz: 3 });
      vfxFountain(c.cx, c.cy, ['#88ffcc', '#ffe9a0', '#44ee88'], 18);
      anim(c.who, 'cast', 900);
    }
  },
  entangle: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#44cc88'], 10, { spd: 0.9, sz: 2 });
      spawnParts(c.tx, c.ty, '#44cc88', 8);
      anim(c.who, 'cast', 800);
    }
  },
  vinewhip: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#44cc88'], 12, { r: 0.07, sz: 2 });
      spawnParts(c.tx, c.ty, '#44cc88', 10);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Aurelia
  foresight: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, c.col, '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  timedrain: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc88ff', 12);
      spawnParts(c.tx, c.ty, c.col, 6);
      anim(c.who, 'cast', 700);
    }
  },
  haste: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, '#ffffff'], 16);
      anim(c.who, 'shield', 700);
    }
  }, // Rewind
  // Gnash
  warpaint: {
    self: c => {
      vfxDrip(c.cx, bH * 0.35, '#cc1111', 8, { vx: 1.5, vy: 1, vyVar: 2.5, dec: 0.025 });
      vfxPhaseIn(c.cx, c.cy, [c.col], 12);
      anim(c.who, 'shield', 700);
    }
  },
  charge: {
    delivery: 'lunge',
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 22);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  frenzy: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col], 18);
      vfxDrip(c.cx, bH * 0.35, '#cc1111', 6, { vx: 1.5, vy: 1, vyVar: 2.5, dec: 0.025 });
      anim(c.who, 'cast', 700);
    }
  },
  // Cinder
  fireball: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#ffaa00', '#ff6600'], 18, { spd: 1.4, lift: -0.5, sz: 3 });
      spawnParts(c.tx, c.ty, '#ff6600', 20);
      flash('#ff6600');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  flameshield: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ffaa00', '#ff6600'], 20, { lift: 0.5 });
      anim(c.who, 'shield', 700);
    }
  },
  candle: {
    hit: c => {
      vfxDrift(c.tx, c.ty, ['#ffaa00', '#ff6600'], 12, { w: 0.05, spd: 0.7, lift: -1.5, dec: 0.018 });
      spawnParts(c.tx, c.ty, '#ff6600', 10);
      anim(c.who, 'cast', 800);
    }
  },
  // Skadi
  icelance: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#88ddff'], 16, { r: 0.05, ry: 0.03 });
      spawnParts(c.tx, c.ty, '#88ddff', 18);
      flash('#88ddff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  frostarmor: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#88ddff', '#88ddff', '#aaeeff', '#ffffff'], 20, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  blizzard: {
    hit: c => {
      for (let i = 0; i < 20; i++) {
        const a = _rng() * Math.PI * 2,
          r = bH * (0.05 + _rng() * 0.08);
        gs.parts.push({
          x: c.tx + Math.cos(a) * r,
          y: c.ty + Math.sin(a) * r * 0.5,
          col: '#88ddff',
          vx: Math.cos(a) * 0.6 + (_rng() - 0.5) * 0.8,
          vy: Math.sin(a) * 0.6 - 1 - _rng() * 2,
          sz: 1.5 + _rng() * 2.5,
          life: 1,
          dec: 0.012,
          noGrav: true
        });
      }
      spawnParts(c.tx, c.ty, '#88ddff', 12);
      spawnParts(c.tx, c.ty, '#aaeeff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  // Zakkit
  galvanize: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#88ffcc', '#aaff44', '#aaff44', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  chainlightning: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#ffffff', '#aaff44'], 14, { r: 0.05, ry: 0.03, spd: 1.5, sz: 2, dec: 0.022 });
      spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
      spawnParts(c.tx, c.ty, c.col, 18);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  conductivity: {
    hit: c => {
      vfxDrift(c.tx, c.ty, ['#88ffcc', '#aaff44'], 14, { w: 0.06, lift: -1.2 });
      spawnParts(c.tx, c.ty, c.col, 10);
      anim(c.who, 'cast', 800);
    }
  },
  // Mary
  divineheal: {
    self: c => {
      vfxFountain(c.cx, c.cy, ['#fff8c0', '#ffe090'], 16, { spread: 0.9 });
      flash(c.col);
      anim(c.who, 'cast', 700);
    }
  },
  purge: {
    self: c => {
      spawnParts(c.cx, c.cy, '#fffde0', 18);
      spawnParts(c.cx, c.cy, '#ffffff', 8);
      flash('#fffff0');
      anim(c.who, 'shield', 700);
    }
  },
  radiant: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 16);
      spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Mordant (the three hexes share one look)
  agony: { hit: c => SPELL_VFX._hex(c) },
  silence: { hit: c => SPELL_VFX._hex(c) },
  corruption: { hit: c => SPELL_VFX._hex(c) },
  _hex: c => {
    spawnParts(c.tx, c.ty, c.col, 18);
    spawnParts(c.tx, c.ty, '#110011', 8);
    spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
    flash(c.col);
    vfxStrikeAnim(c.who, c.tgt);
  },
  // Ponder
  vanish: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b8a0e8', '#b8a0e8', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  manasiphon: {
    self: c => {
      spawnParts(c.tx, c.ty, '#b8a0e8', 14);
      spawnParts(c.cx, c.cy, '#b8a0e8', 8);
      anim(c.who, 'cast', 700);
    }
  },
  blink: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#9988cc', '#9988cc', '#ffffff'], 22);
      anim(c.who, 'shield', 700);
    }
  },
  // Durin
  stoneskin: {
    self: c => {
      // Three waves of rocks fly in and coat the caster
      [0, 220, 440].forEach((delay, wave) =>
        setTimeout(() => {
          if (!battleRunning) return;
          const angle = (wave / 3) * Math.PI * 2 + Math.PI / 6,
            srcDist = bH * 0.22;
          for (let j = 0; j < 4; j++) {
            const a = angle + (j / 4) * Math.PI * 2;
            const srcX = c.cx + Math.cos(a) * srcDist,
              srcY = c.cy + Math.sin(a) * srcDist * 0.55,
              speed = 0.06 + _rng() * 0.04;
            gs.parts.push({
              x: srcX,
              y: srcY,
              col: j % 2 ? '#8b7355' : '#a08060',
              vx: (c.cx - srcX) * speed,
              vy: (c.cy - srcY) * speed,
              sz: 3 + _rng() * 3,
              life: 1,
              dec: 0.028,
              noGrav: true
            });
          }
          vfxPhaseIn(c.cx, c.cy, [c.col], 4, { r: 0.1, ry: 0.13 });
        }, delay)
      );
      anim(c.who, 'shield', 900);
    }
  },
  stonesoul: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b08040', '#8b6914', '#c8a060', '#ffffff'], 18, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  rockfall: {
    delivery: { volley: 3, gap: 350 },
    pre: c => {
      spawnParts(c.cx, c.cy, c.col, 12);
      anim(c.who, 'cast', 900);
    },
    each: c => {
      vfxRing(c.tx, c.ty, ['#8b6914', '#b08040'], 10, { r: 0.04, ry: 0.03, lift: -0.3, sz: 3, dec: 0.022 });
      spawnParts(c.tx, c.ty, c.col, 10);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt, 600);
    }
  },
  // Weizan
  conjureblade: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#aaaadd', '#aaaadd', '#ffffff'], 18);
      anim(c.who, 'cast', 700);
    }
  },
  bladestorm: {
    delivery: { volley: 'blades', gap: 320, proj: 'physical', col: '#aaaadd' },
    pre: c => {
      spawnParts(c.cx, c.cy, '#aaaadd', 16);
      anim(c.who, 'cast', 900);
    },
    each: c => spawnParts(c.tx, c.ty, c.col, 10),
    hit: c => {
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  ironpatience: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#888899', '#888899', '#ffffff'], 16, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  // Gretch
  plague: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#55aa33', 16);
      spawnParts(c.tx, c.ty, '#aaddaa', 5);
      anim(c.who, 'cast', 800);
    }
  },
  maggotcloud: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#55aa33', 14);
      spawnParts(c.tx, c.ty, '#aaddaa', 5);
      anim(c.who, 'cast', 800);
    }
  },
  bonetotem: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#55aa33', '#55aa33', '#aaddaa'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  // Valdris
  raisedead: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc', '#8844cc', '#ffffff'], 18);
      anim(c.who, 'cast', 800);
    }
  },
  // siphon: the lifesteal stream's colours (spawnSiphon); without one it's blood red
  necroticdrain: {
    siphon: { cols: ['#b366ff', '#6a1fb0', '#8844cc'], glow: '#9933ff', core: '#ecd6ff' },
    hit: c => {
      spawnParts(c.tx, c.ty, '#8844cc', 16);
      flash('#8844cc');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  soultithe: {
    hit: c => {
      spawnBeam(c.cx, c.cy, c.tx, c.ty, '#aa88ff');
      vfxDrip(c.tx, c.ty, '#aa88ff', 10, { vx: 1, vy: 1, vyVar: 1.5, dec: 0.02 });
    }
  },
  // Daveron
  raisegraveguard: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc', '#cc2233', '#e8e0cc'], 20);
      anim(c.who, 'cast', 800);
    }
  },
  dansemacabre: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#66ffaa', '#aa77ff', '#ffffff'], 18);
      anim(c.who, 'cast', 800);
    }
  },
  curseyears: {
    hit: c => {
      spawnBeam(c.cx, c.cy, c.tx, c.ty, '#c8b48a');
      vfxDrift(c.tx, c.ty, ['#c8b48a', '#9a9488', '#ddd6c0'], 18, {
        spd: 0.7,
        lift: -0.3,
        dec: 0.012,
        grav: true
      });
      anim(c.who, 'cast', 800);
    }
  },
  reinforce: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc'], 12);
      anim(c.who, 'cast', 700);
    }
  },
  // Mirel
  simulacrum: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b86ef4', '#b86ef4', '#ffffff'], 20);
      anim(c.who, 'shield', 800);
    }
  },
  bewitch: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      spawnParts(c.tx, c.ty, '#ffffff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  feint: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Thessaly
  veil: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#7fe8d8', '#bfe9ff', '#f2f7ff'], 16);
      anim(c.who, 'cast', 800);
    }
  },
  control: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ffcc66', 14);
      spawnParts(c.tx, c.ty, '#ffffff', 5);
      vfxPhaseIn(c.tx, c.ty, ['#ffcc66', '#ddaa22', '#ffffff'], 12);
      anim(c.who, 'cast', 800);
    }
  },
  enthral: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      spawnParts(c.tx, c.ty, '#ffffff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  arcaneweave: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, c.col, '#ffdd88'], 18);
      anim(c.who, 'cast', 700);
    }
  },
  spellbind: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 16);
      spawnParts(c.tx, c.ty, '#ffdd88', 5);
      anim(c.who, 'cast', 800);
    }
  },
  // Korvath
  dragonscales: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#cc6622', '#cc6622', '#dd8844', '#ffcc88'], 20, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  wyrmfirebreath: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ff6622', 18);
      spawnParts(c.tx, c.ty, '#ffaa44', 8);
      flash('#ff6622');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  ancientwrath: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ff4400', 24);
      spawnParts(c.tx, c.ty, '#ffaa00', 10);
      flash('#ff4400');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Fizzwick
  causticbomb: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#88dd44', 18);
      spawnParts(c.tx, c.ty, '#55aa33', 8);
      flash('#88dd44');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  volatiletonic: {
    self: c => {
      if (c.healed) vfxFountain(c.cx, c.cy, ['#88ffcc', '#44ee88'], 14);
      else {
        spawnParts(c.cx, c.cy, '#88dd44', 10);
        spawnParts(c.cx, c.cy, '#55aa33', 6);
      }
      anim(c.who, 'cast', 700);
    }
  },
  unstableconcoction: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc66ff', 22);
      spawnParts(c.tx, c.ty, '#88dd44', 8);
      flash('#cc66ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Nyxara
  singularity: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#6633aa'], 16, { dec: 0.018 });
      spawnParts(c.tx, c.ty, '#aa66ff', 10);
      spawnParts(c.tx, c.ty, '#330055', 6);
      anim(c.who, 'cast', 800);
    }
  },
  gravitywell: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#aa66ff', 22);
      spawnParts(c.tx, c.ty, '#6633aa', 8);
      flash('#6633aa');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  eventhorizon: {
    hit: c => {
      spawnParts(c.cx, c.cy, '#6633aa', 12);
      spawnParts(c.tx, c.ty, '#aa66ff', 22);
      spawnParts(c.tx, c.ty, '#6633aa', 8);
      flash('#6633aa');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Frederick: Doom Bolt is a purple fireball with a small blast; Blue Fire a big blue one with a far bigger blast
  doombolt: {
    delivery: { fireball: 'doom' },
    hit: c => {
      spawnFireExplosion(c.tx, c.ty, c.dmg || 12, 'doom', 1.1);
      flash('#9933ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  bloodinwater: {
    delivery: { volley: 1, proj: 'shark', col: '#5fe0ff' },
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc1122', 16);
      spawnParts(c.tx, c.ty, '#5aa8ff', 10);
      flash('#3a8cff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  fathom: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#5fe0ff', '#3a8cff', '#ffffff'], 18);
    }
  },
  undertow: {
    hit: c => {
      vfxRing(c.tx, wizFeetY(), ['#1d5fb8', '#5aa8ff', '#d8ecff'], 18, { spd: 1.2, lift: -0.6, sz: 3 });
    }
  },
  bluefire: {
    delivery: { fireball: 'blue' },
    hit: c => {
      spawnFireExplosion(c.tx, c.ty, c.dmg || 24, 'blue', 1.7);
      vfxRing(c.tx, c.ty, ['#aee6ff', '#3399ff', '#ffffff'], 26, { spd: 2.2, sz: 3 });
      quake(bH * 0.012, 450);
      flash('#3399ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Infernal Gate: a burning gate opens at his feet and he sinks through it (the gate aura, infernalGate in drawWiz, stays while it lasts)
  infernalgate: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ff7733', '#cc2200', '#ffcc66'], 22);
      vfxRing(c.cx, wizFeetY(), ['#ff7733', '#ff3300'], 18, { spd: 1.2, lift: -0.8, sz: 2.5 });
      anim(c.who, 'shield', 700);
    }
  }
};
function vfxCtx(who, tgt, extra) {
  return Object.assign(
    {
      who,
      tgt,
      cx: seatX(who),
      tx: seatX(tgt || who),
      y: wizMidY(who),
      cy: wizMidY(who),
      ty: wizMidY(tgt || who),
      col: seatCfg(who).col
    },
    extra
  );
}

// ── ROUND FLOW ─────────────────────────────────────────────
// Every round: each seat picks in secret → all picks are revealed together →
// the round resolves on the shared screen → round-end ticks → next pick phase.

// A seat carries its own character once the duel starts; before that, fall back to the picks
function seatCfg(who) {
  return (gs && gs[who] && gs[who].cfg) || (who === 'p1' ? p1Cfg : p2Cfg);
}
function seatKey(who) {
  return (gs && gs[who] && gs[who].key) || (who === 'p1' ? p1Key : p2Key);
}
// 3–4 seats stand in a row across the arena, team-mates side by side
// Where each seat stands. gs.seatAt swaps places (Frederick stepping out of the Infernal Gate on the far
// side: seat → the seat whose spot it now takes); gs.pan slides everyone to their new spots (swapSides).
function slotX(slot) {
  if (PLAYERS.length <= 2) return slot === 'p1' ? bW * 0.25 : bW * 0.75;
  const order = PLAYERS.slice().sort(
    (a, b) =>
      String(seatTeam(a)).localeCompare(String(seatTeam(b))) || PLAYERS.indexOf(a) - PLAYERS.indexOf(b)
  );
  return bW * (0.13 + (0.74 * order.indexOf(slot)) / (PLAYERS.length - 1));
}
function seatX(who) {
  if (fieldHooks) return fieldHooks.seatX(who);
  const base = slotX((gs && gs.seatAt && gs.seatAt[who]) || who);
  const p = gs && gs.pan;
  if (p && p.from[who] != null) {
    const k = Math.min(1, (Date.now() - p.start) / p.ms),
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    return p.from[who] + (base - p.from[who]) * e;
  }
  return base;
}
function seatFacesRight(who) {
  // An encounter: everyone faces the other side's average (the soldier left of centre still faces the wizard)
  if (gs && gs[who] && isEncounter()) {
    const f = foesOf(who);
    if (f.length) return f.reduce((a, w) => a + seatX(w), 0) / f.length > seatX(who);
  }
  return seatX(who) < bW * 0.5;
}
// Two seats trade places: the camera swings round and they slide across (PAN_MS), then cb
const PAN_MS = 1100;
function swapSides(a, b, cb) {
  const at = gs.seatAt || (gs.seatAt = {});
  const sa = at[a] || a,
    sb = at[b] || b;
  const from = { [a]: seatX(a), [b]: seatX(b) };
  at[a] = sb;
  at[b] = sa;
  if (simMode) {
    cb();
    return;
  }
  gs.pan = { from, start: Date.now(), ms: PAN_MS };
  setTimeout(() => {
    gs.pan = null;
    cb();
  }, PAN_MS);
}
// The camera swing: the scene dims towards the middle of the pan, with streaks sweeping across
function drawPanSweep() {
  const p = gs && gs.pan;
  if (!p) return;
  const k = Math.min(1, (Date.now() - p.start) / p.ms),
    a = Math.sin(k * Math.PI);
  bx.save();
  bx.fillStyle = `rgba(5,2,12,${0.55 * a})`;
  bx.fillRect(-bW, -bH, bW * 3, bH * 3);
  bx.globalAlpha = 0.35 * a;
  bx.strokeStyle = '#ff9955';
  bx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const y = bH * (0.25 + 0.08 * i),
      x = ((k * 1.6 + i * 0.37) % 1) * bW * 1.4 - bW * 0.2;
    bx.beginPath();
    bx.moveTo(x, y);
    bx.lineTo(x + bW * 0.25, y);
    bx.stroke();
  }
  bx.restore();
}
// Teams and targets. A seat knocked out of a 3–4 seat duel is `out` and takes no further part.
function seatTeam(who) {
  return (gs[who] && gs[who].team) || who;
}
function activeSeats() {
  return PLAYERS.filter(w => gs[w] && !gs[w].out);
}
function foesOf(who) {
  return activeSeats().filter(w => seatTeam(w) !== seatTeam(who));
}
function alliesOf(who) {
  return activeSeats().filter(w => w !== who && seatTeam(w) === seatTeam(who));
}
// Does this pick aim at a foe? Strikes, dispels, curses and Mana Siphon do; wards, buffs and heals don't.
function needsTarget(who, action) {
  if (action.self || action.cat === 'pass' || action.cat === 'meditate') return false;
  if (action.act) return action.act !== 'guard';
  if (action.gift) return !!GIFT_PICKS[action.gift].foe;
  if (action.skin) return false;
  const sp = action.sig && sigById(who, action.sig);
  if (!sp) return action.cat === 'damage' || action.cat === 'dispel';
  if (sp.el.kind === 'tide') return !action.ally; // Clemency's Tide on a friend aims at no foe
  return (
    sp.el.kind === 'strike' || sp.el.kind === 'curse' || !!(sp.el.action && sp.el.action.type === 'siphon')
  );
}
// Team games: a ward, buff or heal can go on an ally instead. Not minions (they serve their owner),
// Blood Pact or Purge.
function canShareProtection(who, action) {
  if (action.cat !== 'protect' || action.self) return false;
  if (action.act) return false; // a Guard is your own
  if (action.gift)
    return (
      action.gift === 'hands' || (action.gift === 'hide' && mavStep(who, 'shadow') >= GIFTS.shadow.friend)
    );
  if (action.skin) return skinOf(who).share !== 'self'; // Stonehide is his own; Steelhide and Oakhide aren't
  const sp = action.sig && sigById(who, action.sig);
  if (!sp) return true;
  const el = sp.el;
  if (el.kind === 'ward') return true;
  if (el.kind === 'buff') return !['minion', 'rootsong'].includes(el.effect.type); // Rootsong is for everyone
  if (el.kind === 'instant') return ['heal', 'tonic'].includes(el.action.type);
  return false;
}
// Who a Protection pick lands on: the chosen ally while they're still standing, else the caster
function protectTarget(who, action) {
  const a = action.ally;
  return a && a !== who && gs[a] && !gs[a].out ? a : who;
}
// The foe with the least HP (ties go to a random one, so no seat is everyone's default)
function weakestFoe(who) {
  const foes = aimableFoes(who);
  if (foes.length <= 1) return foes[0];
  const low = Math.min(...foes.map(w => gs[w].hp)),
    tied = foes.filter(w => gs[w].hp === low);
  return tied[Math.floor(_rng() * tied.length)];
}
// Minions attack whoever their owner last aimed at, else the weakest foe
function minionTarget(owner) {
  const last = gs[owner].lastTarget;
  return foesOf(owner).includes(last) && aimableFoes(owner).includes(last) ? last : weakestFoe(owner);
}
function isHumanSeat(who) {
  if (seatSetup && multiMode) return !!seatSetup.find(st => st.who === who).human;
  return twoPlayerMode || who === 'p1';
}
// Several people share the device: picks are handed over and kept secret
// Several people still in the duel share the device: picks are handed over and kept secret.
// A knocked-out player is out — their go is skipped — so this counts only players still standing.
function passPhone() {
  return twoPlayerMode || (multiMode && !!seatSetup && activeSeats().filter(isHumanSeat).length > 1);
}

function beginPickPhase() {
  if (fieldHooks) return fieldHooks.roundEnd();
  if (!battleRunning || gameEnded) return;
  gs.pending = {};
  promptNextPicker();
}

// Hand over to the next seat that hasn't picked; reveal once everyone has.
function promptNextPicker() {
  if (!battleRunning || gameEnded) return;
  const who = activeSeats().find(w => !gs.pending[w]);
  if (!who) {
    showReveal();
    return;
  }
  if (!isHumanSeat(who)) {
    gs.pending[who] = aiChooseSync(who);
    promptNextPicker();
  } else if (passPhone()) {
    showHandoffOverlay(who, () => startPlayerTurn(who));
  } else {
    startPlayerTurn(who);
  }
}

function startPlayerTurn(who) {
  if (!battleRunning || gameEnded) return;
  gs.turnPlayer = who;
  updateActionBar(seatCfg(who));
  gs.myTurn = true;
  gs.busy = false;
}

function commitPick(who, action) {
  gs.pending[who] = action;
  gs.myTurn = false;
  gs.busy = true;
  // Short beat so the picker sees their choice register before the handoff covers it
  setTimeout(promptNextPicker, passPhone() ? 500 : 0);
}

function describeAction(who, action) {
  return describeElemAction(action, who);
}
// The reveal card's banner: what kind of pick it is, in its own colour, so a ward and a strike of the
// same element (same element icon) can't be mistaken at a glance
function rvCatBanner(act) {
  if (!act) return '';
  const k = act.act
    ? 'action'
    : act.skin
      ? 'protect'
      : isSeal(act)
        ? 'protect'
        : act.self && act.cat === 'dispel'
          ? 'dispel'
          : act.cat;
  const label = {
    damage: 'Damage',
    protect: 'Protection',
    dispel: 'Dispel',
    action: 'Action',
    meditate: 'Meditate'
  }[k];
  return label ? `<span class="rv-cat rv-cat-${k}">${label}</span>` : '';
}

const REVEAL_TO_FIGHT_MS = 1200; // pause on the battlefield between the reveal closing and the first action

// Card-game style reveal: every seat's pick flips face-up at once, then the round plays out.
// Pass-the-phone waits for a tap so the device can be put where everyone can see it.
function showReveal() {
  const overlay = document.getElementById('reveal-overlay');
  const cards = document.getElementById('rv-cards');
  const btn = document.getElementById('rv-btn');
  cards.innerHTML = activeSeats()
    .map(who => {
      const cfg = seatCfg(who),
        act = gs.pending[who],
        d = describeAction(who, act);
      const taunt = rivalTaunt(who, act);
      const label = !passPhone() ? cfg.name : isHumanSeat(who) ? playerLabel(who) : cfg.name + ' (AI)';
      // With more than one foe, say who each spell is aimed at
      const aim =
        foesOf(who).length > 1 && needsTarget(who, act)
          ? `<span class="rv-aim">→ ${hitsAllFoes(who, act) ? 'All foes' : seatCfg(act.target).name}</span>`
          : act.ally && act.ally !== who
            ? `<span class="rv-aim">→ ${seatCfg(act.ally).name}</span>`
            : '';
      return (
        `<div class="rv-card" style="--rv-col:${cfg.col}"><div class="rv-inner">` +
        `<div class="rv-face rv-back"><img class="rv-portrait" src="${seatFace(who)}" alt=""><span class="rv-q">?</span><span class="rv-name">${label}</span></div>` +
        `<div class="rv-face rv-front">${rvCatBanner(act)}<span class="rv-ico">${d.icon}</span><span class="rv-spell">${d.name}</span>${aim}${taunt ? `<span class="rv-taunt">⚔ “${taunt}”</span>` : ''}<span class="rv-name">${label}</span></div>` +
        `</div></div>`
      );
    })
    .join('');
  overlay.classList.toggle('rv-quick', !passPhone());
  overlay.classList.add('active');

  let fightTid = null,
    started = false;
  const fight = () => {
    if (started) return;
    started = true;
    clearTimeout(fightTid);
    overlay.classList.remove('active');
    // Let everyone take in the battlefield before the first spell flies
    addFloat(bW * 0.5, bH * 0.3, '⚔ Round ' + gs.round, '#f0cc6a', 20);
    setTimeout(() => {
      if (battleRunning && !gameEnded) resolveSimRound();
    }, REVEAL_TO_FIGHT_MS);
  };
  const flip = () => {
    cards
      .querySelectorAll('.rv-card')
      .forEach((c, i) => setTimeout(() => c.classList.add('flipped'), i * 180));
    document.getElementById('rv-sub').textContent = 'Tap to begin';
    btn.textContent = '⚔ Fight!';
    btn.onclick = fight;
    overlay.onclick = fight;
    fightTid = setTimeout(fight, passPhone() ? 3500 : 1800);
  };
  overlay.onclick = null;
  if (passPhone()) {
    document.getElementById('rv-title').textContent = 'All Spells Chosen';
    document.getElementById('rv-sub').textContent = 'Place the phone where every wizard can see';
    btn.textContent = '✨ Reveal!';
    btn.onclick = e => {
      e.stopPropagation();
      flip();
    };
  } else {
    document.getElementById('rv-title').textContent = 'Spells Revealed';
    btn.textContent = '⚔ Fight!';
    btn.onclick = fight;
    setTimeout(flip, 300);
  }
}

// Resolve every committed action. Seats are grouped into ACTION_PRIORITY tiers
// (lower acts first); actions within a tier are simultaneous, so win checks wait
// until the whole tier has acted (double KO → draw).
function resolveSimRound() {
  if (activeSeats().some(w => !gs.pending[w])) return;
  const acts = gs.pending;
  gs.roundActs = acts; // this round's picks, for Actions that answer each other (Guard, Grapple)
  gs.standBy = {}; // Stand By Me's guards last the round they're cast (guardianOf)
  gs.pending = {};
  gs.myTurn = false;
  gs.busy = true;
  const seatsIn = activeSeats();
  gs.roundDmg = {};
  seatsIn.forEach(w => {
    gs[w].hpAtRoundStart = gs[w].hp;
  });
  // What each seat could see before this round: was it ganged, could it phase, did it?
  seatsIn.forEach(w => {
    const st = gs[w];
    if (phaseReady(w)) {
      st.phaseChances = (st.phaseChances || 0) + 1;
      if (acts[w].cat === 'phase') st.phaseUses = (st.phaseUses || 0) + 1;
    }
  });
  // Phasing seats step out of the round before anything, even a quick spell, can reach them
  seatsIn.forEach(w => {
    if (acts[w].cat === 'phase') {
      gs[w].phasedRound = gs.round;
      gs[w].phasedCount = 0;
    }
  });
  // No striking from hiding: a Vanished wizard who picks Damage is revealed for the whole round
  seatsIn.forEach(w => {
    // (a spelljack's Hide: an Attack or a Grapple shows them, and what it was worth is settled here, before anyone moves
    // on: an opening they have as the round starts can let the blow land first)
    if (isHid(w)) {
      if (acts[w].act === 'attack' || acts[w].act === 'grapple') {
        gs[w].fromHide = gs.round;
        gs[w].effects = gs[w].effects.filter(e => e.id !== 'hide');
      }
    } else if (acts[w].cat === 'damage') revealVanished(w);
    if (acts[w].act === 'attack' && mavStep(w, 'ambush') >= 2 && openingOn(w, acts[w].target))
      acts[w].swift = true;
  });
  // Who aims at whom this round (a Greater strike at every foe isn't focusing on anyone); the AI reads it next round
  gs.focus = {};
  seatsIn.forEach(w => {
    const a = acts[w];
    if (needsTarget(w, a) && a.target && a.target !== w && !hitsAllFoes(w, a))
      (gs.focus[a.target] = gs.focus[a.target] || []).push(w);
  });
  // How many aimed at each seat, round by round — what a wizard can read before betting on Phase Shift
  seatsIn.forEach(w => {
    (gs[w].aimHistory || (gs[w].aimHistory = [])).push((gs.focus[w] || []).length);
  });
  // Long grudges (Durin's aiStyle): every time a foe aims at you
  seatsIn.forEach(w => {
    const g = gs[w].grudges || (gs[w].grudges = {});
    (gs.focus[w] || []).forEach(f => {
      g[f] = (g[f] || 0) + 1;
    });
  });
  // Quick spells (Mana Siphon) are paid and steal first, so their target pays from what's left
  const isQuick = w => {
    const a = acts[w],
      sp = a.sig && sigById(w, a.sig);
    return !!(sp && sp.el.quick);
  };
  seatsIn.filter(isQuick).forEach(w => {
    payForAction(w, acts[w]);
    if (acts[w].outcome === 'cast') quickSteal(w, acts[w]);
  });
  seatsIn.filter(w => !isQuick(w)).forEach(w => payForAction(w, acts[w]));

  const tiers = [];
  seatsIn.forEach(who => {
    const pri = actionPriority(acts[who]);
    let tier = tiers.find(t => t.pri === pri);
    if (!tier) {
      tier = { pri, seats: [] };
      tiers.push(tier);
    }
    tier.seats.push(who);
  });
  tiers.sort((a, b) => a.pri - b.pri);

  let ti = 0;
  const runTier = () => {
    if (!battleRunning || gameEnded) return;
    if (ti >= tiers.length) {
      endSimRound();
      return;
    }
    const tier = tiers[ti++],
      seats = tier.seats;
    if (ELEM_STAGE_BANNERS[tier.pri])
      addFloat(bW * 0.5, bH * 0.14, ELEM_STAGE_BANNERS[tier.pri], '#f0cc6a', 15);
    let si = 0;
    deferWinCheck = true;
    const next = () => {
      if (!battleRunning) return;
      // An effect still playing out (Counter's arc) holds the round until it lands
      const hold = simMode ? 0 : (gs.fxHold || 0) - Date.now();
      if (hold > 0) {
        setTimeout(next, hold);
        return;
      }
      if (si >= seats.length) {
        settleWin();
        runTier();
        return;
      }
      const who = seats[si++];
      if (gs[who].out) {
        next();
        return;
      } // knocked out earlier this round
      executeElemental(who, acts[who], next);
    };
    next();
  };
  runTier();
}

// Round-end effects on `who`: DoTs, regen, the foe's minions, durations, then mana income.
// Callers defer win checks so simultaneous tick deaths resolve as a draw.
function tickRound(who) {
  // In the Infernal Gate this round: nothing reaches him, and his effects wait for him (income still comes)
  const g = gs[who].gate;
  if (!(g && g.until >= gs.round - 1)) elemTickEffects(who);
  secondWind(who);
  easeOf(who);
  gs[who].mana = isSpelljack(who)
    ? Math.min(SPELLJACK.cap, gs[who].mana + Math.max(0, SPELLJACK.income - incomeDrainOf(who)))
    : Math.min(MAX_MANA, gs[who].mana + elemIncome(who));
  briarRegrow(who);
  skinUpkeep(who);
  spellUpkeep(who);
}

// At the end of his round in the Infernal Gate the camera swings round, he and a foe trade sides, and he
// steps out behind them wreathed in Infernal Mantle (it lasts through the next round)
function gateExits(done) {
  const out = activeSeats().filter(w => gs[w].gate && gs[w].gate.until < gs.round);
  let i = 0;
  const step = () => {
    if (!battleRunning || gameEnded) return;
    if (i >= out.length) {
      done();
      return;
    }
    const who = out[i++],
      g = gs[who].gate;
    const tgt = weakestFoe(who);
    if (!tgt) {
      gs[who].gate = null;
      step();
      return;
    }
    swapSides(who, tgt, () => {
      gs[who].gate = null;
      const x = seatX(who);
      if (!simMode) {
        vfxRing(x, wizFeetY(), ['#ff7733', '#ff3300', '#ffcc66'], 24, { spd: 1.6, lift: -1.2, sz: 3 });
        vfxPhaseIn(x, wizMidY(who), ['#ff7733', '#cc2200', '#ffffff'], 22);
        addFloat(x, bH * 0.3, '🌀 Out of the Gate!', '#ff7733', 15);
      }
      addEffect(who, Object.assign({}, INFERNAL_MANTLE), who);
      if (!simMode) addFloat(x, bH * 0.22, '🔥 Infernal Mantle', '#ff7733', 13);
      combatTimeout(step, simMode ? 0 : 700);
    });
  };
  step();
}

function runRoundTicks() {
  if (fieldHooks) fieldHooks.acting(null);
  deferWinCheck = true;
  activeSeats().forEach(tickRound);
  dropFallenUpkeep();
  activeSeats().forEach(w => {
    const st = gs[w];
    st.lastRoundLoss = Math.max(0, (st.hpAtRoundStart ?? st.hp) - st.hp);
  });
  settleWin();
}

// End-of-round cleanup, then round-end ticks on the shared screen, then the next pick phase.
function endSimRound() {
  if (!battleRunning || gameEnded) return;
  gs.myTurn = false;
  gs.busy = true;
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (ELEM_WARD_ROUNDS && st.shield > 0) {
      st.shield--;
      if (st.shield <= 0) clearAllWards(st);
    }
    // Eldrin's Ward (holdWard) braces the ward: it doesn't wear away while the Ward lasts
    const braced = (st.effects || []).some(e => e.holdWard);
    if (ELEM_WARD_DECAY < 1 && st.shield > 0 && !braced)
      st.shieldHp = Math.max(1, Math.round(st.shieldHp * ELEM_WARD_DECAY));
    if (ELEM_WARD_WEAR && hasWard(st) && !braced) {
      // Every layer wears, so stacking costs upkeep and a stack can't sit untouched for good
      // A sealed layer doesn't wear
      // (innerWear false: only the outer layer wears; the ones beneath wait untouched)
      // Bedrock (a holdWear signature ward) doesn't wear either
      // A Water ward ebbs and flows: it regains its tide (up to what it was raised with) instead of wearing
      const tide = ELEM_WARD_TRAITS.tide;
      if (WARD_RULES.innerWear !== false)
        st.wardInner = (st.wardInner || []).filter(l => {
          if (l.type === 'water' && tide) {
            l.hp = Math.min(l.top || l.hp, l.hp + tide);
            return true;
          }
          return l.sealed || sigHoldsWear(l.sig) || (l.hp -= ELEM_WARD_WEAR) > 0;
        });
      if (st.shieldType === 'water' && tide)
        st.shieldHp = Math.min(st.wardTop || st.shieldHp, st.shieldHp + tide);
      else if (!st.wardSealed && !sigHoldsWear(st.wardSig)) {
        st.shieldHp -= ELEM_WARD_WEAR;
        if (st.shieldHp <= 0) clearOuterWard(st);
      }
    }
  });
  gs.round++;
  if (GAME_OPTIONS.longDuels === 'draw' && gs.round > GAME_OPTIONS.roundLimit) {
    timeUp();
    return;
  }
  if (suddenDeathLevel() === 1 && !simMode) {
    addFloat(bW * 0.5, bH * 0.22, '⚡ SUDDEN DEATH ⚡', '#ff5566', 22);
    flash('#ff3344');
  }
  if (simMode) {
    runRoundTicks();
    if (battleRunning && !gameEnded) gateExits(() => {});
    return;
  }

  const delay = Math.max(0, (gs.lastAnimEnd || 0) - Date.now()) + 600;
  if (aiTid) clearTimeout(aiTid);
  aiTid = setTimeout(() => {
    if (!battleRunning || gameEnded) return;
    const floatsBefore = gs.floats.length;
    runRoundTicks();
    if (!battleRunning || gameEnded) return;
    // Give any tick numbers time to be read before the screen is handed over
    gateExits(() => {
      aiTid = setTimeout(beginPickPhase, gs.floats.length > floatsBefore ? 1300 : 200);
    });
  }, delay);
}

// ── ELEMENTAL DUEL (Damage / Protection / Dispel) ──────────
// Protection beats Damage, Dispel beats Protection, Damage beats Dispel.
// Rounds resolve in stages — every Protection pick, then every Dispel, then every Damage —
// so a ward raised this round already stops this round's damage. See docs/rps-duel-design.md.
const ELEM_START_MANA = 6;
const ELEM_INCOME = 4; // mana every seat gains at the end of each round
// Wards have no round timer, as in tabletop mode: a ward lasts until it runs out. Like the tabletop
// ward losing 1 wink a round, it wears ELEM_WARD_WEAR HP at every round end (about one wink's worth),
// and strikes, ticks and dispels wear it too. Eldrin's Ward (holdWard) stops the round-end wear.
// (Set rounds to 3, decay to 0.75 and wear to 0 to bring back the old 3-round fading wards.)
const ELEM_WARD_ROUNDS = 0; // 0: no timer. Otherwise a ward lasts the round it is raised + n−1 more
const ELEM_WARD_DECAY = 1; // share of ward HP kept at each round end (1: none lost this way)
const ELEM_WARD_WEAR = 4; // flat ward HP lost at each round end
// Layered wards, built in steps behind switches so each can be balanced on its own
// (docs/rps-duel-design.md, "Layered wards"). tools/balance.html and tools/ward_compare.js flip these.
//   boost:    recasting a ward of the element already up tops it up instead of replacing it:
//             it gains the new cast's HP, up to boostCap × that cast's HP (never below what's there)
//   boostCap: the top-up ceiling, as a multiple of the recast's own HP (1: just refills to it)
//   layers:   how many wards a wizard can stack (1: a new element replaces the ward). A new element
//             goes on the outside; strikes, ticks and dispels hit the outermost first, and what breaks
//             it carries on into the next. Only a Greater dispel carries on: a lesser one stops at the
//             layer it breaks, and one that breaks every layer with power to spare strips buffs too.
//             Every layer wears ELEM_WARD_WEAR at round end. Blast / Infernal Mantle go around them all.
//   dispelStrips: a Greater dispel that breaks a stack of 2+ layers with power to spare strips buffs too
//             (false: it stops at the wards)
//   seals:    Seal Ward, a button on the Protection wheel like Cleanse Self on the Dispel wheel (a
//             Protection pick, self:true, SEAL.cost mana; cast with the inner-ring tile-match in the ward's
//             element): seals the outer ward. A sealed layer doesn't wear at round end. A dispel that meets a seal
//             breaks the seal and stops there, unless it's a Greater one, which breaks the seal and then
//             hits the ward as usual. Strikes ignore seals. A ward put on over a sealed one leaves the seal
//             on the layer beneath, so you can seal, layer and seal again. Topping up keeps the seal.
//   sealSoak: dispel power a seal soaks before it breaks (0: any dispel breaks it for free). A dispel
//             weaker than this (a curse's ward hit) leaves the seal standing.
//   sealBlocks: a seal stops the whole dispel, whatever its ring: it breaks the seal and goes no further,
//             so a sealed ward takes two dispels (a cheap one for the seal, then one for the ward).
//             false: a Greater dispel breaks the seal and goes on with what sealSoak leaves it.
const WARD_RULES = {
  boost: true,
  boostCap: 1.5,
  seals: true,
  layers: 2,
  dispelStrips: true,
  sealSoak: 10,
  sealBlocks: true,
  innerWear: true,
  dispelMatch: 2,
  layerDiscount: 0,
  stackGuard: false,
  stackSeal: true,
  stackTake: 0.5,
  stackDispel: false
};
// Seal Ward. A character's sealCostMod (characters.json) changes the cost; sealAll seals every layer
// at once (Eldrin's hook, now that everyone can brace a ward).
const SEAL = { cost: 1 };
let WARD_SEAL_AI = 1.0; // the AI's weight for sealing an unsealed ward (Normal; half on Easy)
let WARD_SEAL_AI_HP = 15; // ...of at least this many HP (a seal stops the 4-a-round wear for 1 mana)
let WARD_BOOST_AI_HP = 25; // the AI tops up its ward below this HP when boost is on (15 otherwise)
let WARD_LAYER_AI = 0.4; // the AI's Protection weight with a healthy ward and room for another layer (0.2 without)
// Element riders on strikes. Plain strikes never lock (hard locks are for signature spells); a
// chance roll waits for the target's next pick, so neither side can plan around it.
//   Lightning burns mana (even through a ward) · Ice frostbites and Dark dreads (a Damage / Protection
//   pick next round may be lost) · Fire scorches (a burn) · Physical crushes wards (no off-element
//   resistance) · Arcane unweaves buffs (frays them; twice frayed, a buff unravels).
// The riders that need HP reached also need ELEM_RIDER_MIN_TIER or more. ELEM_RIDERS switches each off.
const ELEM_RIDERS = {
  frostbite: true,
  dread: true,
  scorch: true,
  crush: true,
  unweave: true,
  gust: true,
  drench: true
};
// Air and Water (Phase 2). Gust: an Air strike blows over minion screens (skeletons, graveguard, totems
// don't soak it). Drench: a Water strike that lands leaves the target Drenched (DRENCH): their next Lightning
// strike taken hits harder, their next Fire strike taken is doused.
const DRENCH = { rounds: 2, lightning: 1.3, fire: 0.7 };
// Ward traits: an Air ward may turn a magic strike aside (deflect, a chance per strike, outer layer only);
// a Water ward ebbs and flows: at round end it regains `tide` (up to what it was raised with) instead of wearing
const ELEM_WARD_TRAITS = { deflect: 0.2, tide: 1 };
const ELEM_RIDER_MIN_TIER = 2;
const ELEM_CHILL_MIN_TIER = 2; // Ice Lance (el.chill) chills (a hard lock) at this strength or more
const ELEM_RISK_PCT = { frostbite: 0.5, dread: 0.5 }; // chance the covered pick next round is lost
const ELEM_SCORCH = [null, { dmg: 2, rounds: 2 }, { dmg: 3, rounds: 2 }]; // burn by tier (inner ring: none)
const ELEM_UNWEAVE_FRAYS = 2; // Arcane unweave: frays it takes to unravel an (untimed) buff
const ELEM_LIGHTNING_BURN = [1, 2, 3]; // mana burned by Lightning per tier, ward or not
const ELEM_LOCK_ROUNDS = 2; // a lock applied this round blocks the target's next pick
const ELEM_DISPEL_ALL_TIER = 3;
const ELEM_CURSE_DISPEL = 0.5;
// Share of a strike's damage a ward loses: match = a strike in the ward's own element, off = any other element
const ELEM_WARD_TAKE = { opposed: 1.5, off: 0.75, crush: 1 }; // magic wards resist every element but their opposite, which unravels them; crush: a physical hit

// Eight elements: the classical four (Fire, Air, Water, Earth) and Lightning, Ice, Arcane, Dark.
// Ordered so each sits across the wheel from its opposite (index + 4): Fire ↔ Water, Air ↔ Earth,
// Lightning ↔ Ice, Arcane ↔ Dark. A ward's opposite element unravels it (strikes ELEM_WARD_TAKE.opposed,
// dispels WARD_RULES.dispelMatch); every other element, its own included, is resisted (off).
const ELEMENTS = [
  { id: 'fire', name: 'Fire', icon: '🔥', col: '#ff6622' },
  { id: 'air', name: 'Air', icon: '💨', col: '#c8f4ec' },
  { id: 'lightning', name: 'Lightning', icon: '⚡', col: '#ffee44' },
  { id: 'arcane', name: 'Arcane', icon: '🌀', col: '#cc88ff' },
  { id: 'water', name: 'Water', icon: '🌊', col: '#3a8cff' },
  { id: 'earth', name: 'Earth', icon: '🪨', col: '#d0a060' },
  { id: 'ice', name: 'Ice', icon: '❄️', col: '#88ddff' },
  { id: 'dark', name: 'Dark', icon: '💀', col: '#9944cc' }
];
function opposedElem(id) {
  const i = ELEMENTS.findIndex(e => e.id === id);
  return i < 0 ? null : ELEMENTS[(i + ELEMENTS.length / 2) % ELEMENTS.length].id;
}
const ELEM_CATS = {
  //       cost / power per tier (inner, middle, outer ring); stage = resolution order
  protect: {
    name: 'Protection',
    verb: 'Ward',
    icon: '🛡️',
    cost: [5, 8, 12],
    power: [25, 45, 70],
    stage: 1,
    unit: 'ward HP'
  },
  dispel: {
    name: 'Dispel',
    verb: 'Dispel',
    icon: '✨',
    cost: [1, 2, 4],
    power: [10, 20, 35],
    stage: 2,
    unit: 'vs ward'
  },
  damage: {
    name: 'Damage',
    verb: 'Strike',
    icon: '⚔️',
    cost: [3, 5, 8],
    power: [8, 15, 26],
    stage: 3,
    unit: 'dmg'
  }
};
const ELEM_TIER_NAMES = ['Lesser ', '', 'Greater '];
const CLEANSE_NAMES = ['Lesser Cleanse', 'Cleanse', 'Greater Cleanse']; // clears 1 / 2 / every curse
const ELEM_STAGE_BANNERS = { 1: '🛡️ Protection', 2: '✨ Dispel', 3: '⚔️ Damage' };

// Casting minigame per element
const ELEM_MINIGAME = {
  fire: launchPatternEcho,
  ice: launchIcePattern,
  lightning: launchLightningPattern,
  arcane: launchArcanePattern,
  earth: launchRockfallPattern,
  dark: launchShadowCirclePattern,
  air: launchGalePattern,
  water: launchTidePattern
};
// Δ ∇ Ψ ⊕ (stone) / ☽ ⊗ ∇ Ω (necromancy) / Δ ϟ ✸ Φ (rising, gust, burst, axis) / ∇ ∞ Ω Φ (descent, flow, depths, tide)
const ELEM_GLYPHS = { earth: [1, 2, 3, 8], dark: [6, 9, 2, 4], air: [1, 0, 7, 11], water: [2, 5, 4, 11] };
const ELEM_WARD_THEME = {
  fire: 'flameshield',
  ice: 'frostarmor',
  lightning: 'shield',
  arcane: 'foresight',
  earth: 'stoneskin',
  dark: 'warpaint',
  air: 'airward',
  water: 'waterward'
};
const ELEM_PROJ = {
  fire: 'fire',
  ice: 'ice',
  lightning: 'lightning',
  arcane: 'arcane',
  earth: 'physical',
  dark: 'dark',
  air: 'air',
  water: 'water'
};

// Elements a character can't cast at all (characters.json "forbidden"): their sectors are locked
// on every wheel. Never one of the character's own signature sectors.
// A banned element can't be cast in any category (bans are magic only: every wizard can Attack, Guard and Grapple)
function elemForbidden(who, elem, cat) {
  return (seatCfg(who).forbidden || []).includes(elem) || elemUnlearnt(who, elem, cat);
}
// ── What a made wizard knows (Explore's University Year, docs/world-design.md) ──
// A seat's cfg.known = {elems, cats, rings, glyphs, skin}; no `known` (every roster wizard, every
// fighter) knows everything. An element's sector needs its category, the element and its four glyphs
// (a dispel needs Dispel's own four too); rings above `rings` can't be picked; Steelhide needs `skin`.
// Glyphs are indices into MG_SYMS. Banned elements stay banned whatever you know. A companion's known also has
// `sigs` (the signatures it has learnt; exploreWizardCfg drops the rest) and `cleanse` (false: not learnt).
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
};
function knownOf(who) {
  return seatCfg(who).known || null;
}
function knowsGlyphs(k, set) {
  return set.every(g => (k.glyphs || []).includes(g));
}
function catUnlearnt(who, cat) {
  const k = knownOf(who);
  return !!k && !(k.cats || []).includes(cat);
}
function ringUnlearnt(who, tier) {
  const k = knownOf(who);
  return !!k && tier > (k.rings || 1);
}
function elemUnlearnt(who, elem, cat) {
  const k = knownOf(who);
  if (!k) return false;
  if (cat && !(k.cats || []).includes(cat)) return true;
  if (!(k.elems || []).includes(elem) || !knowsGlyphs(k, GLYPH_SETS[elem] || [])) return true;
  return cat === 'dispel' && !knowsGlyphs(k, GLYPH_SETS.dispel);
}
// Cleanse Self: Dispel's category and its glyphs, at a ring you know
function cleanseUnlearnt(who, tier) {
  const k = knownOf(who);
  return (
    !!k &&
    (k.cleanse === false ||
      catUnlearnt(who, 'dispel') ||
      !knowsGlyphs(k, GLYPH_SETS.dispel) ||
      ringUnlearnt(who, tier))
  );
}
// the minigame keyboards blank glyphs the caster hasn't learnt (only hard mode shows non-spell glyphs at all)
function mgKnows(ai) {
  const k = mgKnownOverride !== undefined ? mgKnownOverride : gs && gs.turnPlayer && knownOf(gs.turnPlayer);
  return !k || (k.glyphs || []).includes(ai);
}
// ── A cast outside any battle (Explore's Laboratory practicals, later the exams) ──
// practiseCast({cat, elem, tier, known, screen}, cb): the cast's minigame on the puzzle screen, then
// cb(ok) and the `screen` (default the title screen, which Explore covers) instead of a battle.
let mgStandalone = null,
  mgKnownOverride = undefined;
function practiseCast(o, cb) {
  const el =
      o.cat === 'dispel' && !o.elem ? { icon: '✨', col: '#e070ff', name: 'Dispel' } : elemById(o.elem),
    tier = o.tier || 1;
  const spell = {
    name: o.name || describeElemAction({ cat: o.cat, elem: o.elem || 'arcane', tier }).name,
    icon: el.icon,
    element: o.elem,
    col: el.col,
    tier,
    glyphs: o.cat === 'damage' ? ELEM_GLYPHS[o.elem] : undefined
  };
  mgKnownOverride = o.known || null;
  mgStandalone = ok => {
    showScreen(o.screen || 'title-screen');
    cb && cb(ok);
  };
  const none = () => {};
  if (o.cat === 'protect') launchBuffTileMatch(spell, o.theme || ELEM_WARD_THEME[o.elem], 'p1', none);
  else if (o.cat === 'dispel') launchDispelPattern(spell, none);
  else ELEM_MINIGAME[o.elem](spell, none);
}
window.practiseCast = practiseCast;
// what the wheel says about a sector you haven't learnt
function unlearntWhy(who, cat, elem) {
  const k = knownOf(who);
  if (!k) return '';
  if (!(k.cats || []).includes(cat))
    return { damage: 'Strikes', protect: 'Wards', dispel: 'Dispels' }[cat] + ' not learnt yet';
  if (!knowsGlyphs(k, GLYPH_SETS[elem] || [])) return 'Glyphs not learnt yet (the Library)';
  if (!(k.elems || []).includes(elem)) return 'Not learnt yet (a lecture and a practical)';
  return "Dispel's glyphs not learnt yet (the Library)";
}
// No foe can strike or dispel in this element: banned, or its sectors given to other spells (an
// ability of that element counts wherever it sits)
function foesCantCast(who, elem) {
  return foesOf(who).every(
    w =>
      elemForbidden(w, elem) ||
      !(
        ['damage', 'dispel'].some(c => !slotAt(w, c, elem)) ||
        sigSpells(w).some(sp => sp.el.elem === elem && sp.el.cat !== 'protect')
      )
  );
}
function elemById(id) {
  return ELEMENTS.find(e => e.id === id) || ELEMENTS.find(e => e.id === 'arcane');
}
// Physical blows (Attacks, shots, minion bites, physical signatures) are drawn as physical, never as their
// element (many carry elem 'earth' only as an engine stand-in; Caustic Bomb is Dark, Blood in the Water Water):
// a ward doesn't stop them, so showing an element would tempt a player to ward against it.
const PHYSICAL_LOOK = { id: 'physical', name: 'Physical', icon: '⚔️', col: '#e8e8f0' };
function hitLook(elem, kind) {
  return kind === 'physical' ? PHYSICAL_LOOK : elemById(elem);
}
// ── ACTIONS: plain physical moves anyone can make, wizard or not (docs/rps-duel-design.md, "Plan of record:
// Actions and Magic"). Free, no minigame, no element, and they last only the round they're made — melee,
// not magic. They answer each other like rock-paper-scissors (ACT_RULES):
//   Attack vs Guard:   blocked, and the guard counters for its own atk
//   Grapple vs Guard:  a guard can't stop a grapple: it lands in full
//   Attack vs Grapple: caught mid-grab: the attack hits for attackVsGrapple × atk and the grapple fails
//   otherwise an Attack hits for atk, a Grapple for grappleOther × atk, and a Guard does nothing
// A Guard also blocks any physical strike aimed at you that round (no counter for those).
// Lasting physical protection is a spell: Steelhide (SKIN_DEFAULT; a character's `skin` overrides it).
const ACTIONS = {
  damage: { id: 'attack', name: 'Attack', icon: '⚔️' },
  protect: { id: 'guard', name: 'Guard', icon: '🛡️' },
  dispel: { id: 'grapple', name: 'Grapple', icon: '🤼' }
};
const ACT_RULES = { counterMult: 1, attackVsGrapple: 1.5, grappleOther: 0.5 };
const PHYS_DEFAULT = { atk: 4 };
// A skin's `share` says who it can go on: 'self' (Stonehide), 'one' (Steelhide: yourself or one ally, one
// at a time, so casting it on someone new moves it) or 'many' (Oakhide: yourself and any allies, one each).
// The caster pays SKIN_UPKEEP for every one of theirs still up. A wizard wears one skin at a time.
// How hard a skin's tile match is: the ring it plays as (3 = the outer ring's 4 pairs)
const SKIN_MG_TIER = 3;
const SKIN_DEFAULT = {
  id: 'ironskin',
  name: 'Steelhide',
  share: 'one',
  icon: '🛡️',
  cost: 2,
  soak: 20,
  col: '#b8c4d4',
  alpha: 0.4
}; // alpha: how strongly the sheen tints the sprite
function physOf(who) {
  return Object.assign({}, PHYS_DEFAULT, seatCfg(who).phys || {});
}
// ── FIGHTERS (Phase 4): non-wizards who fight with the Actions alone ──────────────
// A fighter (fighters.json, `fighter:true`) has no mana to speak of, no wheel and no spells: every round
// it Attacks, Guards or Grapples. Each has one passive `trait` (FIGHTER_TRAITS):
//   shieldwall (Soldier): while he Guards, his shield also halves a spell aimed at him (a Guard already
//     stops blows), so striking a guarding soldier is a waste: hit someone else, or Grapple him.
//   ranged (Archer): his Attack is a bow shot: it slips past a Guard (no block, no counter), and he keeps
//     his distance, so a Grapple at him fails.
//   reach (Halberdier, Explore only): a long-hafted axe holds you off, so a Grapple at him fails.
//   The Moriquende's creatures (js/forest.js, Explore only):
//   pack (Varg): wolves go for the wounded: his Attack is ×1.5 at a target below half HP.
//   swarm (Goblin): +1 Attack for every other goblin still standing on his side.
//   brute (Orc): his Grapple lands in full, guard or no guard.
const FIGHTER_TRAITS = {
  shieldwall: { name: 'Shield Wall', icon: '🛡️', magicTake: 0.5 },
  ranged: { name: 'At Range', icon: '🏹' },
  reach: { name: 'Long Reach', icon: '🪓' },
  echo: { name: 'Echo', icon: '✦' },
  pack: { name: 'Pack Hunter', icon: '🐺', mult: 1.5 },
  swarm: { name: 'Swarm', icon: '👺', per: 1 },
  brute: { name: 'Brute', icon: '💪' },
  briar: { name: 'Root and Thorn', icon: '🌿' }, // the briar-hulk: its blows root you (BRIAR_RULES)
  spine: { name: 'Spine King', icon: '👑' } // the wild King Badger of the Greatspine (SPINE_KING)
};
// Stillmark's gear (the Front Lines' Act II, fighters.json `gear`): weapons made against magic by the wizards
// Stillmark keeps in its warded gaols. A fighter can carry any of:
//   silence {pct, rounds}: a silence staff; an Attack of his that lands also Silences (Mordant's curse: the
//     struck wizard's spells fail pct of the time for that many rounds).
//   potions n (+ potionHeal, a share of max HP): when he's hurt he drinks one instead of fighting (behind a Guard).
//   unravel n: enchanted crossbow bolts; a shot that lands also unravels n from a magic ward (a seal takes it).
//   blade {dmg, elem}: a runed sword; each swing that reaches also cuts dmg magic that only a ward stops.
//   magicResist pct: warded plate; his magic strikes take pct less (it's gear, so no dispel strips it).
// ── ARMOUR (docs/armour-design.md) ─────────────────────────────────────────────────
// What a fighter wears (fighters.json `armour: {kind, quality}`): it takes `soak` off EVERY blow, for as long as
// it holds, but at least ARMOUR_MIN always gets through. Magic ignores it, and so do a Grapple and anything
// already in the wound (bleeding, poison). A skin (Steelhide) soaks what the armour lets through, so they stack.
// Each blow it takes may break it (by its quality): then it does nothing till a smith mends it. A weapon's
// `pierce` (fighters.json `phys.pierce`) goes through that much of it: a mace or a bodkin arrow, not a sword.
// Nobody casts in armour: a wizard in it has the Actions alone, unless they (`castsInArmour`) or the armour
// (`caster`) are something very special. Nobody is, yet. Leather is the rogues' armour, for abilities to come.
const ARMOUR = {
  leather: { name: 'Leather', soak: 1 },
  mail: { name: 'Mail', soak: 2 },
  brigandine: { name: 'Brigandine', soak: 3 },
  halfplate: { name: 'Half Plate', soak: 4 },
  plate: { name: 'Plate', soak: 5 }
};
// the chance that a blow it takes breaks it
const ARMOUR_QUALITY = {
  shoddy: { name: 'Shoddy', breaks: 0.02 },
  common: { name: '', breaks: 0.01 },
  fine: { name: 'Fine', breaks: 0.005 },
  master: { name: 'Masterwork', breaks: 0.0025 }
};
// Maces, war-hammers and mattocks are unwieldy (the user's rule, so they aren't simply better than a sword):
// `phys.unwieldy` is the chance that an Attack with one swings wide: a third of them. When one lands it's a full blow
// through leather, mail and brigandine (pierce 3). At Attack 6 that averages less than a sword on bare skin and leather,
// level with it on mail, and more from brigandine up.
function swingsWide(who) {
  const m = physOf(who).unwieldy;
  return !!m && _rng() < m;
}
const ARMOUR_MIN = 1;
const ARMOUR_LOOK = { icon: '⛓️', col: '#c4ccd8' };
// {name, soak, breaks} of an `armour` entry, or null
function armourInfo(a) {
  const k = a && ARMOUR[a.kind];
  if (!k) return null;
  const q = ARMOUR_QUALITY[a.quality] || ARMOUR_QUALITY.common;
  return { name: (q.name ? q.name + ' ' : '') + k.name, soak: k.soak, breaks: q.breaks };
}
window.armourInfo = armourInfo;
// Worn from the start as a `gear` effect, like warded plate: no dispel strips it. cfg.armourBroken (Explore: it
// broke in an earlier fight) starts it broken.
function addStartingArmour(who) {
  const st = gs[who],
    cfg = st.cfg,
    a = cfg && armourInfo(cfg.armour);
  if (!a) return;
  if (!cfg.fighter && !cfg.castsInArmour && !cfg.armour.caster)
    st.cfg = Object.assign({}, cfg, { known: FISTS_KNOWN, spells: [] }); // too stiff to cast in
  const broken = !!cfg.armourBroken;
  st.effects.push({
    id: 'armour',
    type: 'armour',
    kind: 'gear',
    suit: a.name,
    name: (broken ? 'Broken ' : '') + a.name,
    icon: ARMOUR_LOOK.icon,
    soak: a.soak,
    breaks: a.breaks,
    broken,
    rounds: null,
    from: who
  });
}
function armourOn(st) {
  return effectsOf(st, 'armour').find(e => !e.broken) || null;
}
// did their armour break (Explore keeps it broken till a smith mends it)?
function armourBrokeFor(who) {
  return effectsOf(gs[who], 'armour').some(e => e.broken);
}
// what `by`'s weapon leaves of this seat's armour
function armourAgainst(tgt, by) {
  const a = armourOn(gs[tgt]);
  if (by && gs[by] && gs[by].keen) return 0; // Steady Aim found the gap
  const gap = by && gs[by] && gs[by].gapRound === gs.round ? CRAFTS.ambush.gap : 0; // From Nowhere, this blow
  return a ? Math.max(0, a.soak - ((by && physOf(by).pierce) || 0) - gap) : 0;
}
// a blow of `dmg` meets the armour: what gets through, and perhaps it breaks
function armourTakes(tgt, dmg) {
  const a = armourOn(gs[tgt]);
  if (!a || dmg <= 0) return dmg;
  const took = Math.min(armourAgainst(tgt, dmgSource), Math.max(0, dmg - ARMOUR_MIN)),
    x = seatX(tgt);
  if (took > 0) addFloat(x, bH * 0.27, ARMOUR_LOOK.icon + ' −' + took + ' ' + a.suit, ARMOUR_LOOK.col, 11);
  if (_rng() < a.breaks * (knows(tgt, 'kept') ? BASICS.kept.mult : 1)) {
    a.broken = true;
    a.name = 'Broken ' + a.suit;
    addFloat(x, bH * 0.18, '💥 ' + a.suit + ' breaks!', '#ffb070', 14);
    spawnParts(x, wizMidY(tgt), ARMOUR_LOOK.col, 14);
  }
  return dmg - took;
}
// a brute's Grapple lands in full, and so does an Iron Grip
const fullGrip = who => traitOf(who) === 'brute' || knows(who, 'grip');
// Would a Grapple hurt this foe more than an Attack? (It goes under armour, but not through a Long Reach, and
// an archer keeps out of its way.)
function grappleBeatsArmour(who, tgt) {
  if (traitOf(who) === 'ranged' || ['ranged', 'reach'].includes(traitOf(tgt))) return false;
  const soak = armourAgainst(tgt, who);
  if (!soak) return false;
  const atk = physOf(who).atk,
    grip = fullGrip(who) ? atk : Math.round(atk * ACT_RULES.grappleOther);
  return grip > Math.max(ARMOUR_MIN, atk - soak);
}
const HALLOW_GEAR = { potionAt: 0.45, potionHeal: 0.35, silenceIcon: '🔇' };
// A belt (Explore: you and each companion carry up to four draughts, docs/potions-design.md "Carrying"):
// the same drink as Hallowmark's potions, a Guard and a drink as the round's pick ({act:'guard', potion:true}),
// mending `heal` of max HP (the Explore potion's 30%; in a fight whose wounds carry it's temporary healing,
// like any). onDrink tells Explore to take it off the belt. A companion's AI drinks below `at` of its HP, `chance`
// of the time (beltDrinkPick); you drink with the 🧪 Drink button.
const BELT = { heal: 0.3, at: 0.45, chance: 0.8 };
// heals: each draught's share of HP, strongest first (brewed draughts come in three strengths); the strongest
// is drunk first, and onDrink(heal) says which went
function beltUp(who, n, onDrink, heals) {
  const st = gs[who];
  st.potions = n;
  st.potionHeal = BELT.heal;
  st.beltHeals = Array.isArray(heals) && heals.length === n ? heals.slice() : null;
  st.belt = true;
  st.onDrink = onDrink || null;
}
// Elixirs (Explore, docs/potions-design.md "Elixirs"): drunk before a fight, they're on you when it starts.
// ember: your strikes +20% for the fight (a buff, so a Dispel can strip it); frost: Fire does 35% less to you;
// tide: you start behind a Water ward; stone: you start in Steelhide that needs no upkeep (from nobody); shade:
// the Shade Elixir was still working, so you start Vanished for 2 rounds. A Mana Draught is drunk in the fight
// (MANA_DRAUGHT below). onUsed tells Explore they've been spent.
const ELIXIR_FX = { ember: 1.2, frost: 0.35, tide: 25, stone: 20, shade: 2 };
function applyElixirs(who, list, onUsed) {
  const st = gs[who];
  list.forEach(k => {
    if (k === 'ember')
      st.effects.push({
        id: 'embertonic',
        type: 'ember',
        kind: 'buff',
        mult: ELIXIR_FX.ember,
        name: 'Ember Tonic',
        icon: '🔥',
        rounds: null,
        from: who
      });
    else if (k === 'frost')
      st.effects.push({
        id: 'frosttonic',
        type: 'resist',
        kind: 'buff',
        elem: 'fire',
        pct: ELIXIR_FX.frost,
        name: 'Frost Tonic',
        icon: '❄️',
        rounds: null,
        from: who
      });
    else if (k === 'tide') raiseWard(who, 'water', ELIXIR_FX.tide, 0, true);
    else if (k === 'stone') {
      const sk = SKIN_DEFAULT;
      st.effects.push({
        id: 'stoneskin',
        type: 'skin',
        kind: 'buff',
        name: 'Stoneskin',
        icon: '🪨',
        col: '#a8a49a',
        alpha: sk.alpha,
        shine: sk.shine,
        hp: ELIXIR_FX.stone,
        rounds: null,
        from: null
      });
    } else if (k === 'venom')
      st.effects.push({
        id: 'bladevenom',
        type: 'venom',
        kind: 'gear', // venom on steel, not a spell: no dispel strips it
        name: 'Blade Venom',
        icon: '🐍',
        rounds: null,
        from: who
      });
    else if (k === 'shade')
      st.effects.push({
        id: 'shadeelixir',
        type: 'absorbNext',
        keep: true,
        kind: 'buff',
        timed: true,
        rounds: ELIXIR_FX.shade,
        name: 'Shade Elixir',
        icon: '🌑',
        from: who
      });
  });
  if (onUsed)
    try {
      onUsed();
    } catch (e) {}
}
// A Mana Draught from the belt: a Guard and a drink, +MANA_DRAUGHT mana. A companion's AI drinks one when it
// can't afford a middle-ring spell.
const MANA_DRAUGHT = 4;
const canDrinkMana = who => {
  const st = gs && gs[who];
  return !!(st && st.manaDraughts > 0 && !st.out && st.mana < MAX_MANA);
};
const manaPick = who => ({
  type: 'el',
  cat: 'protect',
  act: 'guard',
  manaDraught: true,
  target: who,
  ok: true
});
const canDrink = who => {
  const st = gs && gs[who];
  return !!(st && st.belt && st.potions > 0 && !st.out && st.hp < st.maxHp);
};
const drinkPick = who => ({ type: 'el', cat: 'protect', act: 'guard', potion: true, target: who, ok: true });
function beltDrinkPick(who) {
  const st = gs[who];
  if (canDrinkMana(who) && st.mana < 3 && st.hp >= st.maxHp * BELT.at && Math.random() < 0.6)
    return manaPick(who);
  if (!canDrink(who) || st.hp >= st.maxHp * BELT.at || Math.random() > BELT.chance) return null;
  return drinkPick(who);
}
// Poisons (Explore, docs/potions-design.md "Poisons"). Venom only goes on an edge (the user's rule): a blade or
// arrows, `phys.edge` 'blade' / 'arrow' in fighters.json (`edgeOf`); never a wizard's staff or fists, a hammer or
// claws. Blade Venom (fx 'venom', coated on a companion's blade or arrows before a fight, so applyElixirs puts it
// on their seat) and a foe with `venom` on its cfg (goblins, some highwaymen on the roads) make every Attack that
// lands bleed, and a Grapple too with a blade (not with a bow): a physical DoT (POISON.bleed). A bleed that
// lands on a seat carrying `onPoison` tells Explore, which leaves that wound poisoned after the fight (a lasting
// ailment, cured by an antidote). Thrown vials ride on your belt (`vials`: ['weak', 'sap', …]) and are thrown as
// your turn at a foe in reach, no minigame: Weakness (their strikes and blows ×0.75 for 3 rounds) or Sleep-sap
// (half the time they nod off and lose their next pick). They hurt like curses but are poisons (`poison` on the
// effect): no Cleanse, dispel, Purge or Tide clears them, only time (or an antidote, for the lasting wound).
// The coating itself is gear, not a buff, so no dispel strips it either.
const POISON = {
  bleed: { dmg: 3, rounds: 2 },
  weak: { mult: 0.75, rounds: 3 },
  sap: { pct: 0.5, rounds: 2 }
};
const VIALS = {
  weak: { name: 'Vial of Weakness', icon: '🥀', col: '#a8c070' },
  sap: { name: 'Vial of Sleep-sap', icon: '💤', col: '#9fb4ff' }
};
const vialsOf = who => (gs && gs[who] && gs[who].vials) || [];
const canThrow = (who, kind) => {
  const st = gs && gs[who];
  return !!(st && !st.out && vialsOf(who).includes(kind) && foesOf(who).some(f => !gs[f].out));
};
// a vial pick: an Attack in form (so it's free, aimed and reached like a throw), but it throws the vial
const vialPick = (who, kind) => ({ type: 'el', cat: 'damage', act: 'attack', vial: kind, ok: true });
function castVial(kind) {
  const who = gs.turnPlayer;
  if (!gs.myTurn || gs.busy || !canThrow(who, kind)) return;
  chooseTarget(who, vialPick(who, kind));
}
// Blade Venom or a venomous foe: a blow that landed on `hit` leaves it bleeding
const edgeOf = who => physOf(who).edge || null;
function venomHit(who, hit, grapple) {
  if (!hit || hit === who || !gs[hit] || gs[hit].out || gs[hit].hp <= 0) return;
  const edge = edgeOf(who);
  if (!edge || (grapple && edge !== 'blade')) return;
  if (!effectsOf(gs[who], 'venom').length && !seatCfg(who).venom) return;
  if (isVanished(hit)) return;
  const added = addEffect(
    hit,
    {
      id: 'dot-venom',
      type: 'dot',
      kind: 'curse',
      poison: true,
      elem: 'earth',
      dmgKind: 'physical',
      dmg: POISON.bleed.dmg,
      rounds: POISON.bleed.rounds,
      name: 'Venom',
      icon: '🐍'
    },
    who
  );
  if (added === false) return;
  addFloat(seatX(hit), bH * 0.4, '🐍 Envenomed', '#9fd86a', 12);
  if (gs[hit].onPoison)
    try {
      gs[hit].onPoison();
    } catch (e) {}
}
// throw a vial (executeAction): it shatters on them as a curse
function throwVial(who, action, cb) {
  const st = gs[who],
    tgt = action.target,
    v = VIALS[action.vial];
  const i = (st.vials || []).indexOf(action.vial);
  if (!v || i < 0 || !gs[tgt] || gs[tgt].out) {
    combatTimeout(cb, 300);
    return;
  }
  st.vials.splice(i, 1);
  if (st.onVial)
    try {
      st.onVial(action.vial);
    } catch (e) {}
  addFloat(seatX(who), bH * 0.3, v.icon + ' Throws a vial', v.col, 13);
  anim(who, 'cast', 500);
  spawnProj(...castFrom(who, seatX(who), wizMidY(who)), seatX(tgt), wizMidY(tgt), 'physical', v.col, () => {
    spawnParts(seatX(tgt), wizMidY(tgt), v.col, 14);
    if (isVanished(tgt)) {
      addFloat(seatX(tgt), bH * 0.3, '👻 It shatters on nothing', '#b8a0e8', 12);
      return;
    }
    const eff =
      action.vial === 'weak'
        ? { id: 'vial-weak', type: 'weak', mult: POISON.weak.mult, rounds: POISON.weak.rounds }
        : { id: 'vial-sap', type: 'sap', pct: POISON.sap.pct, rounds: POISON.sap.rounds };
    if (
      addEffect(
        tgt,
        Object.assign(
          { kind: 'curse', poison: true, name: v.name.replace('Vial of ', ''), icon: v.icon },
          eff
        ),
        who
      ) !== false
    )
      addFloat(seatX(tgt), bH * 0.36, v.icon + ' ' + v.name.replace('Vial of ', ''), v.col, 13);
  });
  combatTimeout(cb, 1000);
}
function gearOf(who) {
  return (gs[who] && seatCfg(who).gear) || null;
}
// Starting gear: warded plate is a resist that dispels can't touch (kind 'gear'); potions are counted per seat
function addStartingGear(who) {
  const st = gs[who],
    g = st.cfg && st.cfg.gear;
  if (!g) return;
  if (g.potions) st.potions = g.potions;
  if (g.magicResist)
    st.effects.push({
      id: 'wardedplate',
      type: 'resist',
      kind: 'gear',
      magicOnly: true,
      pct: g.magicResist,
      name: 'Warded Plate',
      icon: '🛡️',
      rounds: null,
      from: who
    });
}
// A landed blow from a silence staff: Mordant's Silence on whoever it struck
function silenceStaffHit(who, hit) {
  const g = gearOf(who);
  if (!g || !g.silence || !hit || gs[hit].out || gs[hit].hp <= 0 || (isFighter(hit) && !isSpelljack(hit)))
    return;
  addEffect(
    hit,
    {
      id: 'staffsilence',
      type: 'silence',
      kind: 'curse',
      pct: g.silence.pct,
      rounds: g.silence.rounds,
      name: 'Silence Staff',
      icon: HALLOW_GEAR.silenceIcon
    },
    who
  );
}
// A runed blade (a Stillmark captain's): every swing that reaches its target also cuts with `blade.dmg` magic
// of `blade.elem`. Only a ward stops that part: a Guard turns the steel (`miss 'guard'`) but not the runes, and
// a skin soaks only blows. A dodge, Vanish or Foresight means the swing never reached, so nothing cuts.
function runedBladeHit(who, r) {
  const g = gearOf(who),
    b = g && g.blade;
  if (!b || !r || (r.miss && r.miss !== 'guard')) return;
  const tgt = r.tgt;
  if (!tgt || !gs[tgt] || gs[tgt].out || gs[tgt].hp <= 0) return;
  const col = b.col || '#cfe6ff';
  spawnParts(seatX(tgt), wizMidY(tgt), col, 12);
  addFloat(seatX(tgt), bH * 0.31, '✦ Runed blade', col, 12);
  elemIncoming(tgt, b.dmg, b.elem || 'arcane', '✦', col, false, null, true, 0, 'magic');
}
// Echoes (Explore: Corvanthe's citizens remade in one element, fighters.json `echo`): their blow is a
// strike in that element (magic: a ward stops it, a Guard doesn't), they shrug off their own element
// and their element's opposite tears them apart.
const ECHO_RULES = { own: 0.5, opposite: 1.5 };
// The Briar's creatures (`kin:'briar'` in fighters.json: thornlings, the briar-hulk; and Ysbail,
// js/explore_briar.js): fire takes to them, earth is what they're made of, and an orc's axe (`axe`) is the one
// blade they fear. A landed blow from a briar-hulk (trait `briar`) may root you where you stand (`root`, as
// Entangle: no move next round on the battlescape); it can't hold the same foe two rounds running.
// `regrow` {n, cap} (Ysbail): her briar ward grows back n at every round end, up to cap, unless fire or a dispel
// found her this round.
const BRIAR_RULES = { fire: 1.5, earth: 0.5, axe: 1.5, root: 0.6 };
const isBriar = w => (seatCfg(w) || {}).kin === 'briar';
function briarTakes(who, tgt, o) {
  const say = (t, c) => !simMode && addFloat(seatX(tgt), bH * 0.36, t, c, 12);
  if (strikeKind(o) === 'physical') {
    if (!o.melee || !(seatCfg(who) || {}).axe) return 1;
    say('🪓 The axe bites', '#ffd75a');
    return BRIAR_RULES.axe;
  }
  if (o.elem === 'fire') {
    gs[tgt].thornsCut = gs.round;
    say('🔥 The briar catches', '#ffb060');
    return BRIAR_RULES.fire;
  }
  if (o.elem === 'earth') {
    say('🌿 It drinks that in', '#a8c890');
    return BRIAR_RULES.earth;
  }
  return 1;
}
function briarRootHit(who, hit) {
  const st = hit && gs[hit];
  if (!st || traitOf(who) !== 'briar' || st.out || st.hp <= 0 || isBriar(hit)) return;
  if (st.rootedBy && gs.round - st.rootedBy < 2) return;
  if (_rng() > BRIAR_RULES.root) return;
  const landed = addEffect(
    hit,
    { id: 'briarroot', type: 'snare', kind: 'curse', root: true, rounds: 2, name: 'Rooted', icon: '🌿' },
    who
  );
  if (landed) st.rootedBy = gs.round;
}
function briarRegrow(who) {
  const st = gs[who],
    g = (seatCfg(who) || {}).regrow;
  if (!g || st.out || st.hp <= 0) return;
  if (st.thornsCut === gs.round) {
    if (!simMode) addFloat(seatX(who), bH * 0.3, '🌿 Her thorns lie where they fell', '#c8b8a8', 12);
    return;
  }
  if (hasWard(st) && st.shieldType === 'earth') {
    if (st.shieldHp >= g.cap) return;
    st.shieldHp = Math.min(g.cap, st.shieldHp + g.n);
  } else if (!hasWard(st)) raiseWard(who, 'earth', g.n, 0, true);
  else return;
  if (!simMode) addFloat(seatX(who), bH * 0.3, '🌿 The briar grows back', '#a8c890', 13);
}
function isFighter(who) {
  return !!(gs[who] && seatCfg(who).fighter);
}
function traitOf(who) {
  return gs[who] ? seatCfg(who).trait || null : null;
}
// ── CALMING A KING BADGER (Explore, Anvilmoot's pens: js/explore_badgers.js; docs/badger-design.md) ──
// You don't fight a wild badger: its HP bar is its fury, and the fight is won when that's gone. Any spell
// of its secret favourite element (`exploreFight.calm.fav`), whatever the category (a ward on yourself
// counts), soothes it by ring; any other element a little (it watches the magic); the favourite's opposite
// riles it (fury back up, and it goes for you for a few rounds). Striking, Attacking or Grappling it never
// hurts it, only riles it. Its blows are blows: a Guard turns them and a skin (Steelhide) soaks them. Left
// alone, a round with nothing to soothe it works its fury up a little (`simmer`).
const BADGER_CALM = {
  soothe: [10, 15, 22], // its favourite, by ring
  other: 3, // any other element
  meditate: 2, // a quiet hum
  rile: 8, // its favourite's opposite
  hitRile: 6, // a strike, Attack or Grapple at it
  rileRounds: 2, // rounds it goes for you once riled
  simmer: 2, // a round with nothing to soothe it
  attack: 0.15, // the chance it goes for you, calm…
  furyAttack: 0.5, // …plus this much at full fury
  riledAttack: 0.9
};
const calmFight = () => !!(exploreFight && exploreFight.calm);
const isCalmFoe = w => !!(calmFight() && gs[w] && seatCfg(w).trait === 'badger');
const calmFoe = () => PLAYERS.find(w => isCalmFoe(w) && !gs[w].out && gs[w].hp > 0);
const BADGER_ICON = {
  fire: '🔥',
  air: '🌪',
  lightning: '⚡',
  arcane: '✨',
  water: '💧',
  earth: '🪨',
  ice: '❄',
  dark: '🌑'
};
function actionElem(who, action) {
  if (action.act || action.skin || isSeal(action) || action.cat === 'meditate' || action.cat === 'pass')
    return null;
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return (sp && sp.el && sp.el.elem) || null;
  }
  return action.elem || null;
}
function badgerSoothe(b, n, text) {
  const st = gs[b],
    x = seatX(b);
  st.calmRound = gs.round;
  if (n <= 0) return;
  st.hp = Math.max(0, st.hp - n);
  addFloat(x, bH * 0.3, text + ' (fury −' + n + ')', '#9be8a8', 13);
  if (!simMode) {
    vfxDrift(x, wizMidY(b), ['#cfeec0', '#fff2b0', '#9be8a8'], 10 + n, {
      w: 0.12,
      lift: -0.5,
      sz: 2.4,
      dec: 0.012
    });
    if (st.hp <= 0)
      vfxRing(x, wizFeetY(), ['#9be8a8', '#fff2b0', '#cfeec0'], 30, {
        r: 0.12,
        ry: 0.03,
        spd: 0.35,
        lift: -0.5,
        out: false,
        noGrav: true,
        dec: 0.008
      });
  }
  if (st.hp <= 0) {
    st.calmed = true;
    st.riled = 0;
  }
}
function badgerRile(b, n, text) {
  const st = gs[b],
    x = seatX(b);
  st.hp = Math.min(st.maxHp, st.hp + n);
  st.riled = BADGER_CALM.rileRounds;
  st.calmRound = gs.round; // riled is no simmer
  addFloat(x, bH * 0.3, '💢 ' + text + ' (fury +' + n + ')', '#ff8866', 13);
  if (!simMode) {
    spawnParts(x, wizMidY(b), '#ff6644', 14);
    anim(b, 'cast', 500);
  }
}
// called from executeElemental for every pick of yours (team A) once it's cast; true when it's dealt with
function badgerHears(who, action, cb) {
  const b = calmFoe();
  if (!b) return false;
  const C = BADGER_CALM,
    fav = exploreFight.calm.fav;
  if (
    action.target === b &&
    (action.cat === 'damage' || action.act === 'attack' || action.act === 'grapple')
  ) {
    badgerRile(b, C.hitRile, 'You hit it, and it only gets angrier');
    combatTimeout(cb, 900);
    return true;
  }
  const el = actionElem(who, action);
  if (!el) return false;
  const seen = exploreFight.calm.seen || (exploreFight.calm.seen = {}); // what you learn of its favourite
  seen[el] = el === fav ? 'calm' : el === opposedElem(fav) ? 'riled' : 'nothing';
  if (el === fav)
    badgerSoothe(
      b,
      C.soothe[(action.tier || 2) - 1] || C.soothe[1],
      (BADGER_ICON[el] || '✦') + ' It loves that'
    );
  else if (el === opposedElem(fav)) badgerRile(b, C.rile, (BADGER_ICON[el] || '') + ' It bristles at that');
  else badgerSoothe(b, C.other, (BADGER_ICON[el] || '') + ' It watches the magic');
  return false;
}
// the badger's pick: it goes for you while riled, else as its fury runs high, else circles and growls (Guard)
function badgerPick(who, tgt, act) {
  const st = gs[who],
    C = BADGER_CALM;
  if (st.calmRound == null) st.calmRound = gs.round;
  if (gs.round > 1 && st.calmRound < gs.round - 1 && !st.riled) {
    st.hp = Math.min(st.maxHp, st.hp + C.simmer);
    if (!simMode)
      addFloat(seatX(who), bH * 0.3, '💢 Working itself up (fury +' + C.simmer + ')', '#ffaa88', 11);
  }
  const riled = st.riled > 0;
  if (riled) st.riled--;
  const p = riled ? C.riledAttack : C.attack + C.furyAttack * (st.hp / st.maxHp);
  return act(_rng() < p ? 'damage' : 'protect');
}
// ── THE SPINE KING (Explore, Anvilmoot's Spine expedition: js/explore_badgers.js; docs/badger-design.md) ──
// A wild King Badger of the Greatspine, a real fight (a boss), not a calming. Its thick hide takes a third
// off every blow; it has a favourite element like any badger (fighters' `fav`, rolled per fight): that one
// it shrugs off (half), its opposite gets under its hide (×1.5). Below half its HP it rears up and bellows
// once (a round spent roaring, behind a Guard), and from then on its blows land harder.
const SPINE_KING = {
  hide: 0.67, // blows at it
  fav: 0.5, // its favourite element
  opposite: 1.5, // its favourite's opposite
  furyAtk: 3, // more on every blow once it has bellowed
  bellowAt: 0.5, // share of its HP when it bellows
  attack: 0.7, // its picks: Attack, Grapple (a bear hug, through a Guard), else Guard
  grapple: 0.18,
  furyAttack: 0.82, // Attack, once bellowed
  wizard: 0.6 // the share of her blows aimed at a wizard
};
function spineTakes(tgt, o) {
  const fav = seatCfg(tgt).fav,
    x = seatX(tgt),
    say = (t, c) => !simMode && addFloat(x, bH * 0.36, t, c, 12);
  if (strikeKind(o) === 'physical') {
    say('🦡 Thick hide', '#c8b8a0');
    return SPINE_KING.hide;
  }
  if (fav && o.elem === fav) {
    say((BADGER_ICON[fav] || '✦') + ' It shrugs that off', '#c8c0b0');
    return SPINE_KING.fav;
  }
  if (fav && o.elem === opposedElem(fav)) {
    say((BADGER_ICON[o.elem] || '✦') + ' That gets under its hide!', '#ffd75a');
    return SPINE_KING.opposite;
  }
  return 1;
}
function spinePick(who, tgt, act) {
  const st = gs[who],
    K = SPINE_KING;
  if (!st.bellowed && st.hp < st.maxHp * K.bellowAt) {
    st.bellowed = true;
    if (!simMode) {
      addFloat(seatX(who), bH * 0.24, '👑 It rears up and BELLOWS', '#ffcc66', 16);
      addFloat(seatX(who), bH * 0.3, 'Its blows land harder now', '#ffaa88', 12);
      spawnParts(seatX(who), wizMidY(who), '#ffb060', 24);
      anim(who, 'cast', 700);
    }
    return act('protect');
  }
  // she goes for the wizard (the magic is what hurts) more often than not, else whoever the usual AI picks
  const wiz = PLAYERS.find(w => seatTeam(w) !== seatTeam(who) && !gs[w].out && gs[w].hp > 0 && !isFighter(w));
  const t = wiz && _rng() < K.wizard ? wiz : tgt,
    r = _rng(),
    a = st.bellowed ? K.furyAttack : K.attack,
    pick = act(r < a ? 'damage' : r < a + K.grapple ? 'dispel' : 'protect');
  pick.target = t;
  return pick;
}
// ── SURVIVAL (Encounters): a fixed ladder of waves ─────────────────────────────────
// Your wizard alone against wave after wave of fighters. A wizard swats the early waves; each one adds
// fighters or levels them up (SURVIVAL_LEVELS: HP × hp, Attack + atk), and the last is brutal. Between waves
// you catch your breath (SURVIVAL_BREATHER: heal a share of max HP, some mana, curses cleared); HP, wards,
// skins, buffs and minions carry on. The score is how many waves you clear; clearing all of them wins.
// Tuned with tools/encounter_sim.js (survival runs per wizard, Normal AI).
const SURVIVAL_LEVELS = [
  { name: '', hp: 1, atk: 0 },
  { name: 'Veteran', hp: 1.2, atk: 0 },
  { name: 'Elite', hp: 1.45, atk: 1 },
  { name: 'Champion', hp: 1.75, atk: 2 }
];
const SURVIVAL_WAVES = [
  { name: 'Road Patrol', members: ['soldier', 'soldier'], level: 0 },
  { name: 'Poachers', members: ['archer', 'archer'], level: 0 },
  { name: 'Scouting Party', members: ['soldier', 'archer', 'archer'], level: 0 },
  { name: 'Shield Line', members: ['soldier', 'soldier', 'soldier'], level: 1 },
  { name: 'Volley', members: ['archer', 'archer', 'archer'], level: 1 },
  { name: 'Vanguard', members: ['soldier', 'soldier', 'archer'], level: 1 },
  { name: 'Warband', members: ['soldier', 'archer', 'archer'], level: 2 },
  { name: 'Iron Wall', members: ['soldier', 'soldier', 'soldier'], level: 2 },
  { name: 'Rain of Arrows', members: ['knight', 'archer', 'archer'], level: 3 },
  { name: "Champion's Guard", members: ['knight', 'soldier', 'archer'], level: 3 }
];
const SURVIVAL_BREATHER = { heal: 0.25, mana: 4, cleanse: true };
// A fighter's cfg at a level: HP and Attack raised, name prefixed (Veteran Soldier)
function fighterCfg(key, level) {
  const d = FIGHTER_DEFS[key],
    L = SURVIVAL_LEVELS[level || 0];
  const cfg = Object.assign({}, d, {
    hp: Math.max(1, Math.round(d.hp * L.hp)),
    forbidden: ELEMENTS.map(e => e.id),
    spells: [],
    phys: Object.assign({}, d.phys, { atk: d.phys.atk + L.atk })
  });
  if (d.traitAt > (level || 0)) delete cfg.trait; // a companion's, learnt later (Ponn's Grapple)
  cfg.name = (L.name ? L.name.toUpperCase() + ' ' : '') + d.name;
  cfg.level = level || 0; // Thessaly's Control reads it (controlResist)
  if (d.mav) cfg.tracks = mavTracks(d.mav, cfg.level);
  // the Oath: heavier armour a step (no other spelljack wears more than leather)
  if (d.oathArmour) cfg.armour = Object.assign({}, d.armour, { kind: d.oathArmour[cfg.tracks.oath - 1] });
  if (d.oathLook) cfg.sprite = d.oathLook[cfg.armour.kind] || d.sprite; // drawn in what he wears
  return cfg;
}
// Seats for one wave: the wizard (p1) on team A, the wave on team B
function waveSeats(wizKey, wave, human) {
  const w = SURVIVAL_WAVES[wave],
    seen = {},
    many = k => w.members.filter(m => m === k).length > 1;
  return [{ key: wizKey, human: human !== false, team: 'A' }].concat(
    w.members.map(k => {
      const cfg = fighterCfg(k, w.level);
      seen[k] = (seen[k] || 0) + 1;
      if (many(k)) cfg.name += ' ' + ['I', 'II', 'III', 'IV'][seen[k] - 1]; // Soldier I, Soldier II
      return { key: k, cfg, human: false, team: 'B' };
    })
  );
}
// The run in progress: {wizKey, human, wave} (null outside Survival). encounterBand is its old name.
let survival = null,
  encounterPending = false; // encounterPending: Survival chosen, waiting for the wizard pick
// Best wave cleared per wizard (this browser only)
function survivalBest() {
  try {
    return JSON.parse(localStorage.getItem('wd-survival-best') || '{}');
  } catch (e) {
    return {};
  }
}
function saveSurvivalBest(key, cleared) {
  try {
    const b = survivalBest();
    if (!(b[key] >= cleared)) {
      b[key] = cleared;
      localStorage.setItem('wd-survival-best', JSON.stringify(b));
    }
  } catch (e) {}
}
function renderEncounterSetup() {
  const best = survivalBest(),
    bestList = Object.entries(best)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  document.getElementById('enc-bands').innerHTML =
    '<ol class="enc-waves">' +
    SURVIVAL_WAVES.map((w, i) => {
      const counts = {};
      w.members.forEach(k => (counts[k] = (counts[k] || 0) + 1));
      const L = SURVIVAL_LEVELS[w.level].name;
      const list = Object.keys(counts)
        .map(
          k =>
            (counts[k] > 1 ? counts[k] + ' × ' : '') +
            (L ? L + ' ' : '') +
            (FIGHTER_DEFS[k] ? FIGHTER_DEFS[k].name[0] + FIGHTER_DEFS[k].name.slice(1).toLowerCase() : k)
        )
        .join(', ');
      return `<li><b>${w.name}</b> <span class="enc-who">${list}</span></li>`;
    }).join('') +
    '</ol>' +
    (bestList.length
      ? '<div class="enc-best">🏆 Best runs: ' +
        bestList
          .map(
            ([k, n]) =>
              `${CHAR_DEFS[k] ? CHAR_DEFS[k].name : k} ${n === SURVIVAL_WAVES.length ? 'all ' + n : n}`
          )
          .join(' · ') +
        '</div>'
      : '') +
    '<button class="btn" id="btn-enc-go">Choose Your Wizard →</button>' +
    '<div class="enc-traits">' +
    Object.keys(FIGHTER_DEFS)
      .filter(k => !FIGHTER_DEFS[k].echo && !FIGHTER_DEFS[k].explore)
      .map(k => {
        const f = FIGHTER_DEFS[k],
          t = FIGHTER_TRAITS[f.trait] || {};
        return `<div class="enc-trait"><b>${t.icon || ''} ${f.title}</b> — ${f.desc}</div>`;
      })
      .join('') +
    '</div>';
}
function startEncounter(wizKey) {
  survival = { wizKey, human: true, wave: 0 };
  startMultiBattle(waveSeats(wizKey, 0, true));
  waveBanner();
}
// ── EXPLORE BATTLES: a fight on the map (js/explore.js) played here, then back to the map ──
// foes: [{key, level}] fighters (Echoes); hp: the wizard's HP coming in (wounds carry between fights);
// onEnd(won, lowestHp) is called when the player leaves the result screen.
let exploreFight = null;
// allies: [{key, level, hp, name}] fighters on your side (rescued gleaners), seated while there's room
// (4 seats in all); a foe with wizard:true is a roster wizard leading a rival party. text: {win, lose}.
// bind (the Stoneheart Delve): {by, runes:{rune, silverrune}, silver:[foe keys needing a silver rune],
// never:[keys he can't bind now], cost:{key: runes}}:
// while the `by` wizard (Durin) stands on your side, an Echo foe worn to half its HP or less is bound
// instead of fought on (one a round, a rune each; exploreBind), and onEnd's info lists `bound`.
// easy:true (a little explorer, a profile under 8): spells cast with a tap (no glyph minigame, kidCast),
// foes at half strength and the easy AI for this fight only.
// calm (Anvilmoot's King Badgers, js/explore_badgers.js): {fav} — the foe is a badger to calm, not fight
// (BADGER_CALM): its HP is its fury, and it's won when that's gone.
function startExploreBattle({
  wizKey,
  foes,
  onEnd,
  hp,
  allies,
  text,
  arena,
  fists,
  easy,
  bind,
  calm,
  spar,
  belt,
  onDrink,
  heals,
  manaDraughts,
  onMana,
  elixirs,
  onElixirs,
  vials,
  onVial,
  onPoison
}) {
  survival = null;
  encounterPending = false;
  if (easy == null) easy = !!(window.Explore && Explore.kid && Explore.kid()); // a little explorer's fight
  if (easy)
    foes = foes.map(f =>
      f.wizard
        ? Object.assign({}, f, { hp: Math.round((f.hp || defOf(f.key).hp) * EASY_FOE_HP) })
        : Object.assign({}, f, { level: 0, hpMul: (f.hpMul || 1) * EASY_FOE_HP, bare: true })
    );
  const seats = exploreSeats({
      wizKey,
      foes,
      hp,
      allies,
      fists,
      carry: !spar && !easy,
      belt,
      onDrink,
      heals,
      manaDraughts,
      onMana,
      elixirs,
      onElixirs,
      vials,
      onVial,
      onPoison
    }),
    allyList = seats.filter(x => x.team === 'A').slice(1);
  exploreFight = {
    onEnd,
    foes,
    easy: !!easy,
    aiWas: aiDifficulty,
    low: Infinity,
    allies: allyList.length,
    text: text || {},
    arena: arena || null,
    bind: bind
      ? Object.assign({}, bind, { runes: Object.assign({}, bind.runes), used: {}, bound: [] })
      : null,
    calm: calm || null
  };
  arenaFor(p2Key); // start loading the backdrop now (Explore preloads it on entering the map)
  multiMode = true;
  trainingMode = false;
  twoPlayerMode = false;
  if (window.Profiles && Profiles.setSeats) Profiles.setSeats({});
  if (easy) aiDifficulty = 'easy';
  startMultiBattle(seats);
}
const EASY_FOE_HP = 0.5;
// a little explorer's cast: no minigame, it always goes off
const kidCast = () => !!(exploreFight && exploreFight.easy);
// A companion you lead in a field battle casts with no minigame: their level and the spell's ring decide
// whether it lands, and how well (fieldHooks.ledCast → {ok, tier}, or null for a caster who weaves it
// themselves). A lower ring than asked is a spell partly woven (mgLanded, read by mgTakeTier); `whole`: a
// spell with no lower ring (a skin) lands whole or not at all.
// `info`: the spell's element and mastery key ({elem, mk}), for a companion's odds (castChance there).
function ledCast(who, tier, commit, whole, info) {
  const r = fieldHooks && fieldHooks.ledCast ? fieldHooks.ledCast(who, tier || 2, info) : null;
  if (!r) return false;
  const ok = !!r.ok && (!whole || r.tier >= (tier || 2));
  mgLanded = ok && !whole && r.tier < tier ? r.tier : null;
  commit(ok);
  return true;
}
// The seats of an Explore fight (also used by the Moriquende's duel sim, tools/forest_duel_sim.js):
// you, then up to three foes, then allies in whatever seats are left. A fighter foe can carry `level`
// (SURVIVAL_LEVELS), `hpMul` (a seat standing for a bigger band) and `hp` (where it starts).
// One seat's character, shared by the battle screen (exploreSeats) and the battlescape (js/field_battle.js,
// FB.start), so a fighter looks and counts the same on both: a fighter's `level`, `name`, `hpMul`,
// `spriteHeight`, `sprite` / `face` (someone else's clothes), the fat Bulldogs; a wizard's `known` and `name`.
function exploreFighterCfg(f) {
  // someone new rolls their techniques now; `basics` / `tech`: someone who has theirs
  const cfg = trainedCfg(f.key, f.level || 0, f.bare ? [] : f.basics || basicsFor(f.key), f.tech);
  if (f.spent) cfg.spent = true; // Endurance or Grit, used since they last rested
  if (f.name) cfg.name = f.name.toUpperCase();
  // `bare`: out of armour and with no weapon worth the name (a brawl with fists, a little explorer's fight)
  if (f.bare) {
    delete cfg.armour;
    delete cfg.techs;
    cfg.phys = { atk: cfg.phys.atk };
  }
  if (f.armourBroken) cfg.armourBroken = true; // it broke in an earlier fight, and no smith has seen it
  if (f.hpMul && f.hpMul !== 1) cfg.hp = Math.round(cfg.hp * f.hpMul);
  if (f.venom) cfg.venom = true; // poisoned blades (a road's goblins, some highwaymen): their blows bleed (POISON)
  if (f.fav) cfg.fav = f.fav; // the Spine King's favourite element (SPINE_KING)
  if (f.spriteHeight) cfg.spriteHeight = f.spriteHeight; // a dwarf warrior stands at a dwarf's height
  if (f.sprite) Object.assign(cfg, { sprite: f.sprite, face: f.face || cfg.face }); // a fighter's numbers in someone else's clothes
  // fat Bulldogs (by request): about half the University's Bulldogs are fat in battle too. A halberdier
  // Bulldog gets the fat halberdier's own sprite and face; any other kind is stretched a little (1.3x at most)
  if (/^bulldog /i.test(f.name || '') && Math.random() < 0.5) {
    if (f.key === 'halberdier')
      Object.assign(cfg, {
        sprite: 'sprites/halberdier_fat.png',
        face: 'portraits/small/halberdier_fat.jpg'
      });
    else cfg.spriteWidth = 1.2 + Math.random() * 0.1;
  }
  return cfg;
}
// a wizard can hold back (a University spar): `known` limits their wheel as it limits the hero's (the
// University Year's partner fights beside you the same way); undefined = the roster wizard as they are
// `grow`: a companion's level (SURVIVAL_LEVELS), which adds to their HP as it does a fighter's
function exploreWizardCfg(f) {
  if (!(f.known || f.name || f.grow)) return undefined;
  const base = defOf(f.key),
    cfg = Object.assign(
      {},
      base,
      f.known ? { known: f.known } : {},
      f.name ? { name: f.name.toUpperCase() } : {}
    );
  // a companion knows only the signatures it has learnt (known.sigs, docs/companion-growth-design.md):
  // the others leave the wheel, so their sectors cast the plain spell
  // `compSpells` (characters.json) are abilities only an Explore companion has, never in a duel: Thessaly's
  // Control. A companion (comp) can know them too.
  // a companion's own hide (`compSkin`: Thessaly's Timberhide), in place of the duel's
  if (f.comp) {
    cfg.comp = true;
    if (base.compSkin) cfg.skin = base.compSkin;
    // her guards as a companion's (`compGuards`): hardier than the duel's, whose wounds carry from fight to fight
    if (base.compGuards && base.bodyguards)
      cfg.bodyguards = Object.assign({}, base.bodyguards, base.compGuards);
  }
  if (f.known && f.known.sigs)
    cfg.spells = (base.spells || [])
      .concat(f.comp ? base.compSpells || [] : [])
      .filter(s => !s.el || f.known.sigs.includes(s.id));
  // Thessaly's bodyguards go everywhere with her, as a companion too: their wounds carry from fight to fight
  // (`guards` on her party entry → cfg.guardHp, addStartingMinions) and they never die, so her HP stays the duel's (scaled for them). `compGrow` (characters.json) scales what
  // a level adds to a companion's HP: Thessaly's 0.5, as her guards never grow (the user: strong early, tailing
  // off late)
  const lv = f.grow && SURVIVAL_LEVELS[Math.min(SURVIVAL_LEVELS.length - 1, f.grow)];
  if (lv && base.hp)
    cfg.hp = Math.round(base.hp * (1 + (lv.hp - 1) * (base.compGrow == null ? 1 : base.compGrow)));
  if (f.guards && base.bodyguards) cfg.guardHp = f.guards.slice(); // their wounds from the last fight
  return cfg;
}
// ── Wizards in the main game (the user's rule): with a party of six, wizards fight beside soldiers, Echoes
// and orcs, so in every Explore fight (and the Arena, the sims built on exploreSeats) a wizard has
// MAIN_WIZ_HP of their duel HP: the hero, wizard companions and wizard foes alike, Explore's own duels too.
// Fighters are untouched, and so is the Duel menu's game outside Explore (Arcade, 2 Player, Survival...),
// which never builds its seats here. Explore's own HP bars read mainWizHp too (maxHp / allyMax).
const MAIN_WIZ_HP = 0.75;
const mainWizHp = hp => Math.max(1, Math.round(hp * MAIN_WIZ_HP));
window.mainWizHp = mainWizHp;
// a seat's character with the main game's wizard HP (a fighter's as it is)
function mainCfg(key, cfg) {
  if (FIGHTER_DEFS[key]) return cfg;
  const c = Object.assign({}, cfg || defOf(key));
  if (c.hp) c.hp = mainWizHp(c.hp);
  return c;
}
// fists:true (the Boxing Club, a Town v Gown brawl): the hero fights with the Actions alone
const FISTS_KNOWN = { glyphs: [], elems: [], cats: [], rings: 1, skin: false };
// what a seat carries besides draughts: mana draughts and the elixirs it drank before the fight
function beltExtras(u) {
  const o = {};
  if (u.manaDraughts) Object.assign(o, { manaDraughts: u.manaDraughts, onMana: u.onMana });
  if (u.elixirs && u.elixirs.length) Object.assign(o, { elixirs: u.elixirs, onElixirs: u.onElixirs });
  if (u.vials && u.vials.length) Object.assign(o, { vials: u.vials, onVial: u.onVial });
  if (u.onPoison) o.onPoison = u.onPoison;
  return o;
}
function fistsCfg(key) {
  return Object.assign({}, defOf(key), { known: FISTS_KNOWN });
}
// The seats of an Explore fight (also used by the Moriquende's duel sim, tools/forest_duel_sim.js):
// you, then up to three foes, then allies in whatever seats are left. A fighter foe can carry `level`
// (SURVIVAL_LEVELS), `hpMul` (a seat standing for a bigger band) and `hp` (where it starts).
// carry: you and your allies keep your wounds after the fight (healing in it is temporary, below); a spar
// (spar:true) and a little explorer's fight (easy) don't.
function exploreSeats({
  wizKey,
  foes,
  hp,
  allies,
  fists,
  human = true,
  carry = true,
  belt,
  onDrink,
  heals,
  manaDraughts,
  onMana,
  elixirs,
  onElixirs,
  vials,
  onVial,
  onPoison
}) {
  const seen = {},
    count = k => foes.filter(f => f.key === k).length;
  const fighterSeat = (f, team) => {
    const cfg = exploreFighterCfg(f);
    seen[f.key] = (seen[f.key] || 0) + 1;
    if (!f.name && count(f.key) > 1) cfg.name += ' ' + ['I', 'II', 'III', 'IV'][seen[f.key] - 1];
    return { key: f.key, cfg, human: false, team, hp: f.hp };
  };
  const wizSeat = (f, team) => ({
    key: f.key,
    human: false,
    team: team || 'B',
    hp: f.hp,
    cfg: mainCfg(f.key, exploreWizardCfg(f))
  });
  const foeSeats = foes.slice(0, 3).map(f => (f.wizard ? wizSeat(f, 'B') : fighterSeat(f, 'B')));
  const room = Math.max(0, 3 - foeSeats.length),
    allyList = (allies || []).slice(0, room);
  const me = { key: wizKey, human, team: 'A', hp, cfg: mainCfg(wizKey, fists ? fistsCfg(wizKey) : null) };
  me.carry = carry;
  // a belt of draughts (Explore's belts, BELT below): only in a fight whose wounds carry
  if (carry && belt) Object.assign(me, { belt, onDrink, heals });
  // and mana draughts and elixirs drunk before the fight: likewise only where it carries (never a spar)
  if (carry)
    Object.assign(me, beltExtras({ manaDraughts, onMana, elixirs, onElixirs, vials, onVial, onPoison }));
  return [me].concat(
    allyList.map(a =>
      Object.assign(
        a.wizard ? wizSeat(a, 'A') : fighterSeat(a, 'A'),
        { carry },
        carry && a.belt ? { belt: a.belt, onDrink: a.onDrink, heals: a.heals } : {},
        carry ? beltExtras(a) : {}
      )
    ),
    foeSeats
  );
}
// ── Temporary healing (the user's rule, every fight whose wounds carry: Explore's, on the battle screen or
// the battlescape). Each carrying seat's lowHp is the lowest it has fallen to this fight; HP above it is
// temporary: drawn in its own shade on the HP bars (tempHp), taken first by any damage (so the low only
// falls once it's gone), and gone when the fight ends (settleLows puts everyone back to their low).
function carriesWounds(w) {
  const st = seatSetup && seatSetup.find(x => x.who === w);
  return !!(exploreFight && st && st.carry);
}
function trackLows() {
  if (!exploreFight || !gs) return;
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (!st || !carriesWounds(w)) return;
    if (st.lowHp == null) st.lowHp = st.hp;
    else if (st.hp < st.lowHp) st.lowHp = Math.max(0, st.hp);
  });
}
function tempHp(w) {
  const st = gs && gs[w];
  return st && st.lowHp != null && carriesWounds(w) && !st.out ? Math.max(0, st.hp - st.lowHp) : 0;
}
// the fight is over: the temporary HP fades (survivors only; the fallen are down anyway)
function settleLows() {
  trackLows();
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (st && st.lowHp != null && carriesWounds(w) && st.hp > 0) st.hp = Math.max(1, st.lowHp);
  });
}
window.startExploreBattle = startExploreBattle;
// The breather between waves: heal, mana, curses gone (the rest carries on)
function survivalBreather() {
  const st = gs.p1,
    B = SURVIVAL_BREATHER,
    hp0 = st.hp,
    mana0 = st.mana;
  st.hp = Math.min(st.maxHp, st.hp + Math.ceil(st.maxHp * B.heal));
  st.mana = Math.min(MAX_MANA, st.mana + B.mana);
  if (B.cleanse) st.effects = st.effects.filter(e => e.kind !== 'curse' || e.poison);
  return { hp: st.hp - hp0, mana: st.mana - mana0 };
}
// Bring on the next wave: the wizard's seat is kept, the fighters are new
function nextWave() {
  const keep = gs.p1;
  survival.wave++;
  setupSeats(waveSeats(survival.wizKey, survival.wave, survival.human));
  newState();
  gs.p1 = Object.assign(keep, { out: false, lastTarget: null, lastPick: null, grudges: null });
  gs.wave = survival.wave;
}
function waveBanner() {
  if (simMode || !survival) return;
  const w = SURVIVAL_WAVES[survival.wave];
  addFloat(
    bW * 0.5,
    bH * 0.16,
    'Wave ' + (survival.wave + 1) + ' of ' + SURVIVAL_WAVES.length + ': ' + w.name,
    '#f0cc6a',
    18
  );
}
// A wave falls: the run is won after the last one; otherwise breathe and bring on the next
function waveCleared() {
  if (survival.wave >= SURVIVAL_WAVES.length - 1) return false; // the last wave: the run ends in victory
  gameEnded = true; // stops the round in progress
  if (simMode) {
    gs.waveCleared = true;
    return true;
  }
  gs.myTurn = false;
  gs.busy = true;
  const got = survivalBreather();
  addFloat(seatX('p1'), bH * 0.2, 'Wave ' + (survival.wave + 1) + ' cleared!', '#f0cc6a', 17);
  addFloat(
    seatX('p1'),
    bH * 0.27,
    'Breather: +' +
      got.hp +
      ' HP, +' +
      got.mana +
      ' Mana' +
      (SURVIVAL_BREATHER.cleanse ? ', curses gone' : ''),
    '#9be8a8',
    13
  );
  setTimeout(() => {
    if (!battleRunning || !survival) return;
    nextWave();
    loadSprites();
    buildMultiHUD();
    resizeBC();
    gameEnded = false;
    waveBanner();
    setTimeout(beginPickPhase, 600);
  }, 2800);
  return true;
}
// Fighter AI: reads the foe's last pick like aiPhysAction. Mostly Attacks; Guards a foe who keeps
// Attacking (and a soldier Guards when the wizard went for him last round: Shield Wall halves the spell);
// Grapples a habitual guard. An archer never Grapples.
const AI_FIGHTERS = {
  attack: 0.72,
  guardRead: 0.5,
  guardFocus: 0.35,
  grappleArmour: 0.6, // how often an Attack that armour would mostly stop becomes a Grapple
  grappleRead: 0.5,
  grapple: 0.08,
  guard: 0.08
};
function fighterAIChoose(who) {
  const tgt = aiPickTarget(who),
    opp = gs[tgt],
    last = (opp && opp.lastPick) || {};
  const act = c => ({ type: 'el', cat: c, act: ACTIONS[c].id, target: tgt, ok: true });
  if (tgt == null) return act('protect');
  const me = gs[who];
  if (me.potions > 0 && me.hp < me.maxHp * HALLOW_GEAR.potionAt)
    return Object.assign(act('protect'), { potion: true });
  if (isCalmFoe(who)) return badgerPick(who, tgt, act);
  if (traitOf(who) === 'spine') return spinePick(who, tgt, act);
  if (isSpelljack(who)) return spelljackPick(who, tgt, act);
  // nobody left in sight: half the time, a Guard (on the map js/field_battle.js sees to this, MAV_AI.blind)
  if (!fieldHooks && isHid(tgt) && !seesThrough(who, tgt) && _rng() < 0.5) return act('protect');
  const pat = seatCfg(who).pattern;
  if (pat) return act(patternPick(who, pat, last));
  const smart = aiDifficulty === 'normal',
    A = AI_FIGHTERS,
    tr = traitOf(who);
  let guard = A.guard,
    grapple = tr === 'ranged' ? 0 : A.grapple;
  if (last.act === 'attack' && last.target === who) guard += A.guardRead;
  if (tr === 'shieldwall' && ((gs.focus && gs.focus[who]) || []).length) guard += A.guardFocus;
  if (tr !== 'ranged' && last.act === 'guard') grapple += A.grappleRead;
  if (!smart) {
    guard = A.guard;
    grapple = tr === 'ranged' ? 0 : A.grapple;
  }
  const r = _rng() * (A.attack + guard + grapple);
  if (r < A.attack && smart && grappleBeatsArmour(who, tgt) && _rng() < A.grappleArmour) return act('dispel');
  return r < A.attack ? act('damage') : r < A.attack + guard ? act('protect') : act('dispel');
}
// ── Pattern fighters (Explore's Boxing Club, js/explore_year.js): a fighter with `pattern` plays it, so a
// player who watches can learn to beat it. Picks are categories: damage = Attack, protect = Guard,
// dispel = Grapple. {cycle:[...]} repeats; {mirror:true} copies your last pick (Attack to start);
// {clinch:true} Grapples after you Guarded, else Attacks; {cycle, hurt:'counter'} plays the cycle above
// half HP and below it picks whatever beats your last pick (Guard an Attack, Grapple a Guard, Attack a Grapple).
const BEATS = { damage: 'protect', protect: 'dispel', dispel: 'damage' };
function patternPick(who, pat, last) {
  const st = gs[who],
    lastCat = last.act ? { attack: 'damage', guard: 'protect', grapple: 'dispel' }[last.act] : last.cat;
  if (pat.hurt === 'counter' && st.hp < st.maxHp / 2 && lastCat && BEATS[lastCat]) return BEATS[lastCat];
  if (pat.mirror) return lastCat && BEATS[lastCat] ? lastCat : 'damage';
  if (pat.clinch) return last.act === 'guard' ? 'dispel' : 'damage';
  const c = pat.cycle || ['damage'];
  st.patIdx = (st.patIdx || 0) + 1;
  return c[(st.patIdx - 1) % c.length];
}
// ── MINIONS AS BODIES (Phase 3) ──
// A body is a summoned creature that stands on the field: a minion with soak HP (skeletons, graveguard,
// Fathom, the Bone Totem). Weizan's blades and Mirel's simulacra are spectral: they always strike and never
// guard, and nobody can aim at them. Each wizard sets a free stance for their bodies (st.minionStance,
// MINION_STANCE_DEFAULT): {mode:'attack'} — they strike at round end and shield no one; {mode:'guard', ward}
// — they stand in front of `ward` (their master, or an ally in team games), intercepting every hit on them
// (magic and physical) before any ward, and don't strike. Strikes, Attacks and Grapples can be aimed at one
// body (action.minion = its uid): the hit lands on it alone, with no ward and no riders.
const MINION_NAMES = {
  skeleton: 'Skeleton',
  totem: 'Bone Totem',
  shark: 'Fathom',
  guard: 'Bodyguard',
  thornling: 'Thornling'
};
const MINION_STANCE_DEFAULT = 'guard';
let MINION_BRACE = 0.5; // a guarding body loses this share of each hit it intercepts (they brace behind their shields)
let minionUid = 0;
function isBody(m) {
  return !!m.soak;
}
function bodiesOf(st) {
  return effectsOf(st, 'minion').filter(isBody);
}
function minionName(m) {
  return m.look === 2 ? 'Graveguard' : MINION_NAMES[m.minion] || m.name || 'Minion';
}
function stanceOf(w) {
  const s = gs[w].minionStance;
  return s && s.mode ? s : { mode: MINION_STANCE_DEFAULT, ward: w };
}
// The seats whose bodies are guarding tgt this moment (their own or an ally's)
function guardingFor(tgt) {
  return activeSeats().filter(o => {
    const s = stanceOf(o);
    return s.mode === 'guard' && (s.ward || o) === tgt && bodiesOf(gs[o]).length;
  });
}
// Where a wizard's bodies stand: in front of them, toward the foes (for effects aimed at a minion)
function minionPos(owner) {
  const dir = seatFacesRight(owner) ? 1 : -1;
  return { x: seatX(owner) + dir * wizSize(owner) * 0.55, y: wizFeetY() - wizSize(owner) * 0.3 };
}
// Bodies that fall: off the field; Soul Tithe charges whoever killed them (dmgSource)
function minionsFall(owner, dead) {
  const os = gs[owner];
  os.effects = os.effects.filter(e => !dead.includes(e));
  syncMinionVisuals(os);
  VFX.minionFall(seatX(owner), dead.length);
  const killer = dmgSource;
  if (killer && killer !== owner && gs[killer]) {
    const n =
      effectsOf(gs[killer], 'tithe')
        .filter(e => e.from === owner)
        .reduce((a, e) => a + e.n, 0) * dead.length;
    const lost = Math.min(gs[killer].mana, n);
    if (lost > 0) {
      gs[killer].mana -= lost;
      addFloat(seatX(killer), bH * 0.42, '🪙 Tithe −' + lost + ' Mana', '#aa88ff', 12);
    }
  }
}
// Bodies a wizard brings to the duel (`bodyguards` in characters.json: Thessaly's two hired guards).
// Plain soak minions, the same as a summoned body: they guard or attack by the owner's stance, can be
// targeted, dispels can't touch them, and once they fall they're gone for the rest of the duel.
function addStartingMinions(who) {
  const st = gs[who],
    bg = st.cfg && st.cfg.bodyguards;
  if (!bg) return;
  // Explore: a companion's guards keep their wounds between fights (cfg.guardHp, by guard; null is unhurt,
  // and one at 0 is down till a night's sleep or a healer, so stays out of the fight)
  const was = st.cfg.guardHp;
  for (let i = 0; i < (bg.count || 1); i++) {
    const hp = was && was[i] != null ? Math.min(bg.soak, was[i]) : bg.soak;
    if (hp <= 0) continue;
    st.effects.push({
      id: 'bodyguard',
      type: 'minion',
      kind: 'minion',
      minion: 'guard',
      name: bg.name || 'Bodyguard',
      icon: bg.icon || '💂',
      soak: bg.soak,
      hp,
      gi: i,
      dmg: bg.dmg || 0,
      max: bg.count || 1,
      rounds: null,
      from: who,
      uid: ++minionUid
    });
  }
  syncMinionVisuals(st);
}
// What's left of a seat's guards at the end of a fight, by guard (0 for one who fell); null with no guards
function guardsLeft(who) {
  const st = gs[who],
    bg = st && st.cfg && st.cfg.bodyguards;
  if (!bg) return null;
  return [...Array(bg.count || 1)].map((_, i) => {
    const m = (st.effects || []).find(e => e.minion === 'guard' && e.gi === i);
    return m ? Math.max(0, Math.round(m.hp)) : 0;
  });
}
// Can this pick be aimed at a single body? Attacks, Grapples and damage spells that hit for a number
function canTargetMinion(who, action) {
  if (action.vial) return false;
  if (action.act) return action.act === 'attack' || action.act === 'grapple';
  if (action.cat !== 'damage' || action.self) return false;
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return !!(sp && sp.el.kind === 'strike' && sp.el.power);
  }
  return true;
}
function minionStrikePower(who, action, sp) {
  const ph = physOf(who);
  if (action.act === 'attack') return { elem: 'earth', dmg: ph.atk };
  if (action.act === 'grapple')
    return { elem: 'earth', dmg: Math.max(1, Math.round(ph.atk * ACT_RULES.grappleOther)) };
  if (sp) {
    const el = sigAtTier(sp, action.tier);
    return { elem: el.elem || 'arcane', dmg: previewStrikeDmg(who, el.elem, el.power || 0) };
  }
  return {
    elem: action.elem,
    dmg: previewStrikeDmg(who, action.elem, ELEM_CATS.damage.power[action.tier - 1])
  };
}
function hitMinion(who, owner, m, dmg, el, kind) {
  const pos = minionPos(owner);
  dmgSource = who;
  if (kind === 'physical') dmg = barkTakes(owner, m, dmg); // Timberhide takes a blow aimed at one of her guards
  const d = Math.min(dmg, m.hp);
  m.hp -= d;
  addFloat(pos.x, bH * 0.3, el.icon + ' −' + d + ' ' + minionName(m), el.col, 13);
  spawnParts(pos.x, pos.y, el.col, 12);
  if (m.hp <= 0) minionsFall(owner, [m]);
}
function executeAtMinion(who, action, m, sp, cb) {
  const owner = action.target,
    p = minionStrikePower(who, action, sp),
    pos = minionPos(owner),
    el = elemById(p.elem);
  if (!action.act) gs[who].lastElem = p.elem;
  anim(who, 'cast', 600);
  const land = () => {
    if (action.act === 'attack' && swingsWide(who)) {
      addFloat(pos.x, bH * 0.3, '💨 Swings wide!', '#c8c0b0', 14);
      combatTimeout(cb, 600);
      return;
    }
    hitMinion(
      who,
      owner,
      m,
      p.dmg,
      el,
      action.act || (sp && strikeKind(sp.el) === 'physical') ? 'physical' : 'magic'
    );
    combatTimeout(cb, 600);
  };
  if (action.act) lunge(who, 0.22, land);
  else
    spawnProj(
      ...castFrom(who, seatX(who), wizMidY(who)),
      pos.x,
      pos.y,
      (sp && SPELL_VFX[sp.id] && SPELL_VFX[sp.id].delivery && SPELL_VFX[sp.id].delivery.proj) ||
        ELEM_PROJ[p.elem] ||
        'arcane',
      el.col,
      land
    );
}
// Minion stance, as the stance chip shows it
function stanceLabel(w) {
  const s = stanceOf(w);
  if (s.mode === 'attack') return '⚔️ Minions attack';
  return '🛡 Minions guard ' + ((s.ward || w) === w ? 'me' : seatCfg(s.ward).name);
}
// The next stance in the chip's cycle: attack → guard me → guard each ally → attack
function nextStance(w) {
  const s = stanceOf(w),
    opts = [{ mode: 'attack' }, { mode: 'guard', ward: w }].concat(
      alliesOf(w).map(a => ({ mode: 'guard', ward: a }))
    );
  const i = opts.findIndex(o => o.mode === s.mode && (o.ward || w) === (s.ward || w));
  return opts[(i + 1) % opts.length];
}
function skinOf(who) {
  return Object.assign({}, SKIN_DEFAULT, seatCfg(who).skin || {});
}
// the skin that's soaking this wizard's own blows (Timberhide can outlive its wearer's own bark while her
// guards still have theirs: skinEff finds it either way)
function skinOn(st) {
  return effectsOf(st, 'skin').find(e => e.hp > 0) || null;
}
function skinEff(st) {
  return effectsOf(st, 'skin')[0] || null;
}
// the AI's "is my hide worn down?": below `frac` of what a fresh cast gives, counting Timberhide's bark on the
// guards still standing (none on at all is worn)
function skinWorn(who, frac) {
  const st = gs[who],
    e = skinEff(st),
    full = skinOf(who).soak;
  if (!e) return true;
  if (!e.guards || e.shared) return e.hp < full * frac;
  const guards = bodiesOf(st).filter(m => m.minion === 'guard');
  const left = Math.max(0, e.hp) + guards.reduce((a, m) => a + Math.max(0, (e.bark || {})[m.uid] || 0), 0);
  return left < full * (1 + guards.length) * frac;
}
// Every skin `who` cast that's still up, on anyone: [{w, e}] (upkeep is paid per one)
function skinsCastBy(who) {
  const out = [];
  PLAYERS.forEach(w => {
    if (gs[w] && !gs[w].out) effectsOf(gs[w], 'skin').forEach(e => e.from === who && out.push({ w, e }));
  });
  return out;
}
// The Action a seat chose this round (null for spells), and whether it's guarding
function roundAct(w) {
  const a = gs.roundActs && gs.roundActs[w];
  return a && a.act ? a : null;
}
function isGuarding(w) {
  const a = roundAct(w);
  return !!(a && a.act === 'guard' && !a.taunt && !gs[w].out);
}
// Stand By Me (Wil / Nell's, a companion's ward on an ally): the friend guarding `w` this round, if they're
// still standing (and, in a field battle, next to them: fieldHooks.near); null otherwise. Set by the cast
// (gs.standBy, ally → guardian), cleared as each round's picks resolve.
function guardianOf(w) {
  const g = gs.standBy && gs.standBy[w];
  if (!g || !gs[g] || gs[g].out || gs[g].hp <= 0) return null;
  if (fieldHooks && fieldHooks.near && !fieldHooks.near(g, w)) return null;
  return g;
}
// ── Techniques: what any trained fighter can do besides Attack, Guard and Grapple. Each weapon goes with two (`techs` in
// fighters.json: [the direct one, the indirect one]): one is learnt at Elite (foes' leaders and Talons,
// `techFrom` 1, at Veteran) and the other at Champion; a recruit knows none, whoever's side they're on. You choose
// which comes first for those who stay with you (`tech` on their entry), foes learn either (techsFrom). The physical
// techniques (BASICS, below) come on top. Field battles only: they're about where people stand. The numbers come from
// team trials (tools/qa/tech_trials.js, docs/companion-fighters-design.md). Off balance (`open`: bash, pin, takedown, brace)
// is what makes holding or pushing someone worth a blow.
//   An Attack with something else to it (`action.tech`):
//   bash    knocked back a tile (slammed for `slam` if there's nowhere to go) and off balance
//   cleave  the blow lands on another foe beside you too (`action.also`); with only one there it's a plain Attack
//   pin     an arrow that holds them where they stand next round (never two rounds running), off balance
//   rank    Second Rank: a spear or halberd reaches a foe two tiles off; no counter reaches back. Beside them it's
//           a plain Attack
//   stagger a hammer that lands leaves `weak` of their next blow
//   retreat Fighting Retreat: strike, take `take` from blows this round, then a step back out of their reach
//   charge  a run of `run` tiles or more into the blow; blows at them do `open` that round
//   aim     Steady Aim: stood still, `gap` of a crossbow's shots ignore armour and hit ×`hit` (not two rounds running)
//   harry   a wizard's next spell goes off a ring weaker (payForAction)
//   takedown is a Grapple that puts them down: held next round, as `pin`
//   protect (`action.cover`) is a Guard, and the first blow aimed at a friend beside them lands on them, past it (coverOf)
//   brace   Set Spear: stood still, the first foe to come up to them is hit ×`mult` before anyone's blow (actionPriority;
//           `action.came`, movesDone); and they're off balance for everyone else's
//           blows that round and next; nobody comes, and it's a plain Attack on whoever is beside them already
//   crush   Crushing Blow: a Guard only takes `past` off it, and doesn't answer
//   twin    Twin Shot: an arrow at each of two foes in reach (`action.also`), never two rounds running; only one
//           there, a plain shot
//   suppress Covering Shot: their shots and spells do `weak` till the end of next round
//   breaker Spellbreaker: ×`hit` at anyone with magic on them (magicOn)
//   taunt   (`action.taunt`, carried by a Guard's `act` but not a Guard) blades within `reach` do `weak` to anyone
//           else, this round and next (tauntFoes). `tauntReach` / `tauntBlow` in fighters.json make it better:
//           Ponn's carries further, the Red Tusk's comes with an Attack
const TECHS = {
  bash: {
    icon: '🛡',
    name: 'Shield Bash',
    mult: 0.75,
    open: 1.5,
    slam: 4,
    text: 'three quarters of a blow that knocks them back a tile and off balance: until the end of next round they move only one tile and every blow at them does half as much again. Nowhere to go, and they’re slammed for 4 more'
  },
  cleave: {
    icon: '🪓',
    name: 'Cleave',
    mult: 0.85,
    text: 'a slightly lighter blow on each of two foes beside you'
  },
  pin: {
    icon: '🏹',
    name: 'Pinning Shot',
    mult: 0.75,
    open: 1.5,
    text: 'three quarters of a shot that holds them where they stand next round, off balance: every blow at them does half as much again. Never two rounds running'
  },
  rank: {
    icon: '🔱',
    name: 'Second Rank',
    mult: 0.85,
    reach: 2,
    text: 'a slightly lighter blow at a foe two tiles away, past a friend’s shoulder. No counter reaches you'
  },
  stagger: {
    icon: '🔨',
    name: 'Stagger',
    mult: 0.85,
    weak: 0.25,
    text: 'a slightly lighter blow, and if it lands their next blow does only a quarter'
  },
  retreat: {
    icon: '🗡',
    name: 'Fighting Retreat',
    mult: 0.85,
    take: 0.5,
    text: 'a slightly lighter blow while giving ground: blows at you do half this round, and you end a step out of their reach'
  },
  charge: {
    icon: '💥',
    name: 'Charge',
    mult: 1.35,
    run: 2,
    open: 1.25,
    text: 'run two tiles or more at them and hit a third as hard again. Blows at you do a quarter more that round'
  },
  takedown: {
    icon: '🤼',
    name: 'Takedown',
    mult: 1,
    open: 1.5,
    text: 'a Grapple that puts them down: next round they can’t move, and every blow at them does half as much again. Never two rounds running'
  },
  aim: {
    icon: '🎯',
    name: 'Steady Aim',
    mult: 1,
    gap: 1 / 3,
    hit: 1.25,
    text: 'stand still, and one shot in three finds a gap: it ignores their armour and hits a quarter harder. Not two rounds running'
  },
  harry: {
    icon: '🪶',
    name: 'Harry',
    mult: 1,
    text: 'a blow that puts a wizard off: their next spell goes off a ring weaker'
  },
  protect: {
    icon: '🫱',
    name: 'Protect',
    near: 1,
    blows: 1,
    text: 'Guard yourself and a friend beside you: the first blow aimed at them lands on you instead, past your guard, so your armour had better be good'
  },
  taunt: {
    icon: '📢',
    name: 'Taunt',
    reach: 3,
    weak: 0.75,
    text: 'goad the blades within 3 tiles: this round and next, their blows at anyone but you do a quarter less. Archers and casters don’t rise to it'
  },
  brace: {
    icon: '🔱',
    name: 'Set Spear',
    mult: 2,
    open: 1.5,
    text: 'stand still, point out: the first foe to come up to you takes a double blow before anyone else’s, can’t counter, and is off balance: every blow at them does half as much again till the end of next round. If nobody comes, strike whoever is beside you already'
  },
  crush: {
    icon: '🔨',
    name: 'Crushing Blow',
    mult: 0.85,
    past: 0.5,
    text: 'a slightly lighter blow that a Guard only half stops, and can’t answer'
  },
  twin: {
    icon: '🏹',
    name: 'Twin Shot',
    mult: 0.6,
    text: 'an arrow at a bit over half strength at each of two foes in reach. Not two rounds running'
  },
  suppress: {
    icon: '🎯',
    name: 'Covering Shot',
    mult: 0.75,
    weak: 0.5,
    text: 'three quarters of a shot that keeps their head down: till the end of next round their own shots and spells do half'
  },
  breaker: {
    icon: '✴',
    name: 'Spellbreaker',
    mult: 1,
    hit: 1.35,
    text: 'a blow that hits a third harder if they have a ward or any other spell on them'
  }
};
// ── Physical techniques (the user's): what a trained fighter has a gift for besides their weapon. One at random at
// Veteran and another at Champion (BASIC_LEVELS), from the ones that suit them (`fits`); they aren't meant to be
// equal. Foes roll theirs as a fight starts; whoever stays with you (a companion, a hireling, a conscript) keeps
// theirs for good (`basics` on their entry: both, in the order they learn them). Physical blows only: nothing here
// makes magic stronger. Moving and dodging are left for the rogues to come. Nobody with `"pool": false`
// (fighters.json: named characters, whose are set, GIFTS in js/explore.js, and the war-boar), nor anyone untrained (no `techs`).
//   yours: only for those who stay with you, as it does nothing in a single fight
//   once:  one use a rest (`spent`), so nobody has two of them
// They're always on.
const isBow = d => d.trait === 'ranged';
const hasSwing = d => !isBow(d);
const BASICS = {
  tough: { icon: '❤', name: 'Tough', hp: 1.15, text: 'about a seventh more HP' },
  strong: { icon: '💪', name: 'Strong', atk: 1, fits: hasSwing, text: 'every blow does 1 more' },
  keen: { icon: '👁', name: 'Keen Eye', atk: 1, fits: isBow, text: 'every shot does 1 more' },
  soul: {
    icon: '✨',
    name: 'Strong Soul',
    pct: 0.2,
    fits: d => !(d.gear && d.gear.magicResist),
    text: 'spells that strike them do a fifth less'
  },
  headstrong: { icon: '🐏', name: 'Headstrong', pct: 1 / 3, text: 'shrugs off one hex in three as it lands' },
  resolute: {
    icon: '🗿',
    name: 'Resolute',
    soak: 1,
    text: 'every blow, shot and Grapple does 1 less to them, on top of any armour'
  },
  endurance: {
    icon: '🌬',
    name: 'Endurance',
    at: 0.5,
    heal: 0.25,
    once: true,
    text: 'once a rest, below half HP, they get back a quarter of it, and it stays with them after the fight'
  },
  stamina: {
    icon: '⏳',
    name: 'Stamina',
    perHour: 0.05,
    yours: true,
    text: 'their wounds mend by themselves between fights, a twentieth of their HP an hour'
  },
  grit: {
    icon: '🦷',
    name: 'Grit',
    once: true,
    text: 'once a rest, a hit that would put them down leaves them standing on 1 HP'
  },
  bloodup: {
    icon: '🩸',
    name: 'Blood Up',
    at: 0.5,
    atk: 2,
    fits: hasSwing,
    text: 'below half HP, their Attack does 2 more'
  },
  riposte: {
    icon: '⚔',
    name: 'Riposte',
    mult: 1.5,
    fits: hasSwing,
    text: 'the counter from their Guard hits half as hard again'
  },
  grip: {
    icon: '🤼',
    name: 'Iron Grip',
    fits: d => hasSwing(d) && d.trait !== 'brute',
    text: 'their Grapple lands in full, guard or no guard'
  },
  steady: {
    icon: '⚓',
    name: 'Rock Steady',
    text: 'can’t be knocked back, taken down or put off balance'
  },
  stomach: { icon: '🍺', name: 'Iron Stomach', mult: 0.5, text: 'poison and bleeding do half' },
  kept: {
    icon: '🧰',
    name: 'Well Kept',
    mult: 0.5,
    yours: true,
    fits: d => !!d.armour,
    text: 'their armour breaks half as often'
  },
  swing: {
    icon: '🔨',
    name: 'Practised Swing',
    wide: 0.2,
    fits: d => !!(d.phys && d.phys.unwieldy),
    text: 'only one swing in five goes wide, not one in three'
  },
  first: { icon: '⚡', name: 'First Blood', atk: 3, text: 'their first hit of a fight does 3 more' }
};
const BASIC_LEVELS = [1, 3];
const basicInfo = id => (TECHS[id] ? TECHS[id] : BASICS[id]);
// the two someone new will learn, in order ([] for those who learn none)
function basicsFor(key, yours) {
  const d = FIGHTER_DEFS[key];
  if (!d || !d.techs || d.pool === false) return [];
  const pool = Object.keys(BASICS).filter(id => {
    const b = BASICS[id];
    return (yours || !b.yours) && (!b.fits || b.fits(d));
  });
  const one = pool[Math.floor(_rng() * pool.length)],
    rest = pool.filter(id => id !== one && !(BASICS[one].once && BASICS[id].once));
  return [one, rest[Math.floor(_rng() * rest.length)]];
}
const basicsAt = (list, lv) => (list || []).filter((_, i) => lv >= BASIC_LEVELS[i]);
// a fighter's numbers at a level with the techniques learnt by then: what the fight, the satchel and the camp read
// (`first`, the weapon technique they learnt first: techsFrom)
function trainedCfg(key, level, basics, first) {
  const cfg = fighterCfg(key, level || 0),
    has = basicsAt(basics, level || 0);
  cfg.basics = has;
  if (has.includes('tough')) cfg.hp = Math.round(cfg.hp * BASICS.tough.hp);
  if (has.includes('strong') || has.includes('keen')) cfg.phys.atk += BASICS.strong.atk;
  if (has.includes('swing')) cfg.phys.unwieldy = BASICS.swing.wide;
  if (cfg.techs) cfg.techs = techsFrom(key, first);
  return cfg;
}
// The weapon techniques, each with the level it's learnt at. `first`: the one learnt first; null, not chosen yet (yours:
// both by Champion all the same); undefined, whichever (a foe's)
const TECH_SECOND = 3;
function techsFrom(key, first) {
  const d = FIGHTER_DEFS[key] || {},
    pair = d.techs || [],
    from = d.techFrom || 2;
  if (first === undefined || pair.length === 1) first = pair[Math.floor(_rng() * pair.length)];
  return Object.fromEntries(pair.map(id => [id, id === first ? from : TECH_SECOND]));
}
// the two to choose from, when someone of yours is ready to learn their first; null when there's nothing to choose
function techChoice(key, level, first) {
  const d = FIGHTER_DEFS[key] || {},
    pair = d.techs || [];
  return pair.length > 1 && !first && level >= (d.techFrom || 2) && level < TECH_SECOND ? pair : null;
}
const knows = (w, id) => !!(gs[w] && (seatCfg(w).basics || []).includes(id));
const belowHalf = w => gs[w].hp < gs[w].maxHp * BASICS.bloodup.at;
// Endurance, at the round's end. It's their own strength, so in a fight whose wounds carry it isn't temporary
// healing (trackLows)
function secondWind(who) {
  const st = gs[who],
    E = BASICS.endurance;
  if (st.spent || st.hp <= 0 || st.hp >= st.maxHp * E.at || !knows(who, 'endurance')) return;
  st.spent = true;
  trackLows();
  const was = st.hp;
  addFloat(seatX(who), bH * 0.2, E.icon + ' ' + E.name, '#ffd75a', 14);
  elemHeal(who, Math.round(st.maxHp * E.heal), '💚');
  if (st.lowHp != null) st.lowHp += st.hp - was;
}
Object.assign(window, { basicsFor, basicsAt, trainedCfg, basicInfo, techChoice });
const fighterLevel = w => (gs[w] && seatCfg(w).level) || 0;
const techsAt = (techs, lv) => Object.keys(techs || {}).filter(t => TECHS[t] && lv >= techs[t]);
const techsOf = w => (gs[w] ? techsAt(seatCfg(w).techs, fighterLevel(w)) : []);
// Rock Steady: nothing puts them on their back foot
function standsFirm(tgt) {
  if (!knows(tgt, 'steady')) return false;
  addFloat(seatX(tgt), bH * 0.36, BASICS.steady.icon + ' Rock steady', '#ffd75a', 12);
  return true;
}
function pinDown(who, tgt, down) {
  const st = gs[tgt];
  if (!st || st.out || st.hp <= 0) return;
  if (traitOf(tgt) === 'spine') return;
  if (down && standsFirm(tgt)) return;
  if (st.rootedBy && gs.round - st.rootedBy < 2) {
    addFloat(seatX(tgt), bH * 0.3, down ? '💪 Keeps their feet' : '💪 Pulls free', '#cccccc', 12);
    return;
  }
  const e = {
    id: 'pinned',
    type: 'snare',
    kind: 'curse',
    root: true,
    rounds: 2,
    name: down ? 'Taken down' : 'Pinned',
    icon: down ? '🤼' : '🏹'
  };
  if (addEffect(tgt, e, who)) {
    st.rootedBy = gs.round;
    offBalance(who, tgt, TECHS[down ? 'takedown' : 'pin'].open);
  }
}
// the marks a technique leaves; each lasts to the end of next round
function techMark(who, tgt, e) {
  const st = gs[tgt];
  if (st && !st.out && st.hp > 0) addEffect(tgt, Object.assign({ kind: 'curse', rounds: 2 }, e), who);
}
// Off balance: whoever was bashed, pinned or taken down takes `open` × from every blow till the end of next round
function offBalance(who, tgt, open) {
  if (knows(tgt, 'steady')) return;
  techMark(who, tgt, { id: 'offbalance', type: 'offbalance', open, name: 'Off balance', icon: '💫' });
}
// what's left of a blow by someone staggered (it's used up)
const staggered = who => (takeEffect(gs[who], 'stagger') ? TECHS.stagger.weak : 1);
// a ward or a spell of any kind on them (Spellbreaker)
const magicOn = w => !!gs[w] && (hasWard(gs[w]) || buffsOf(gs[w]).length > 0);
const seatGap = (a, b) => (fieldHooks && fieldHooks.gap ? fieldHooks.gap(a, b) : 1);
// the friend protecting `w` from this blow, or null
function coverOf(w) {
  const T = TECHS.protect;
  return (
    PLAYERS.find(f => {
      const a = standing(f) && f !== w && seatTeam(f) === seatTeam(w) && roundAct(f);
      return (
        a &&
        a.cover &&
        a.ally === w &&
        seatGap(f, w) <= T.near &&
        (gs[f].coverRound !== gs.round || gs[f].covers < T.blows)
      );
    }) || null
  );
}
const tauntReach = w => seatCfg(w).tauntReach || TECHS.taunt.reach;
function tauntFoes(who) {
  addFloat(seatX(who), bH * 0.26, '📢 Come on, then!', '#ffb070', 14);
  for (const f of foesOf(who))
    if (seatGap(who, f) <= tauntReach(who) && traitOf(f) !== 'ranged')
      techMark(who, f, {
        id: 'taunted',
        type: 'taunt',
        by: who,
        name: 'Taunted',
        icon: '📢'
      });
}
// who has goaded `w`, while it lasts
const tauntedBy = w => {
  const e = effectsOf(gs[w], 'taunt')[0];
  return e && standing(e.by) ? e.by : null;
};
function shieldBash(who, tgt) {
  const st = gs[tgt];
  if (!st || st.out || st.hp <= 0 || !fieldHooks || !fieldHooks.knock) return;
  if (traitOf(tgt) === 'spine') {
    addFloat(seatX(tgt), bH * 0.36, '👑 Doesn’t budge', '#cccccc', 12);
    return;
  }
  if (standsFirm(tgt)) return;
  offBalance(who, tgt, TECHS.bash.open);
  if (fieldHooks.knock(who, tgt, true)) return;
  addFloat(seatX(tgt), bH * 0.36, '🛡 Slammed!', '#ffd75a', 13);
  elemIncoming(tgt, TECHS.bash.slam, 'earth', '🛡', '#e8e8f0', true, null, true, 0, 'physical');
}
// ── Spelljacks: part fighter, part mage (docs/spelljacks-design.md) ──
// A fighter with `mav` in fighters.json: the tracks it takes a step in, in order, and how many of those steps it has at
// each level (MAV_STEPS). A track is a craft (a trick of the body, free) or a gift (a small magic, costs mana, can be
// dispelled, silenced or seen through). Gifts make openings and crafts use them: `openingOn` is that rule, so any
// gift works with any craft. Built so far: Ambush, Hunting and the Oath; Shadow, Song and Light.
const SPELLJACK = { mana: 4, cap: 8, income: 2 };
const MAV_STEPS = [2, 3, 4, 6];
const CRAFTS = {
  hunting: {
    icon: '🏹',
    name: 'Quarry',
    atk: 1,
    friends: 1,
    steps: [
      'whoever they last Attacked is their quarry: +1 to their blows at them, and a quarry can’t hide',
      'a blow into an opening pins their quarry where they stand',
      'friends’ blows at their quarry are +1 too'
    ]
  },
  oath: {
    icon: '🛡',
    name: 'The Oath',
    take: 0.75, // what an Interposed blow does
    mend: 4,
    steps: [
      'they cast in mail, which no other spelljack can',
      'Interpose: the first blow each round at a friend beside them lands on them instead, a quarter softer; and they may wear up to half plate',
      'a blow into an opening mends whoever beside them needs it most, for 4; and they may wear plate'
    ]
  },
  ambush: {
    icon: '🗡',
    name: 'From Nowhere',
    mult: 2,
    gap: 3, // … and this much of their armour doesn't count
    bow: 1.5,
    steps: [
      'an Attack into an opening hits twice as hard (half as hard again with a bow) and finds the gaps in their armour; not the same foe two rounds running',
      'that blow lands before anyone else’s',
      'a foe it knocks out puts them back in hiding, for nothing'
    ]
  }
};
const GIFTS = {
  shadow: {
    icon: '🌑',
    name: 'Hide',
    rounds: [2, 3, 3], // this round and the next; a round longer from the second step
    friend: 3, // the step from which a friend can be hidden instead
    steps: [
      'nobody can hit them or stand in their way, this round and the next; their first blow shows them, and it’s an opening',
      'they can wait a round longer',
      'they can hide a friend instead'
    ]
  },
  song: {
    icon: '🎵',
    name: 'Song',
    near: 3, // how far a song carries, in tiles
    courage: 1,
    ease: 1,
    sleep: 0.65,
    steps: [
      'Courage: while it’s sung, friends within 3 tiles (and the singer) hit 1 harder',
      'Lullaby: two times in three, a foe nods off and loses their next pick, which is an opening',
      'Heart’s Ease: a second song, sung along with the first: friends in earshot mend 1 a round'
    ]
  },
  light: {
    icon: '✨',
    name: 'Light',
    mend: [5, 6, 6], // by step
    miss: 0.35,
    steps: [
      'Lay on Hands: mend yourself or a friend beside you: 5 HP, and 6 from the second step',
      'Dazzle: a foe within 4 tiles has an opening till the end of next round, and one blow in three of theirs goes wide',
      'Lay on Hands lifts their worst curse as well'
    ]
  }
};
// The picks gifts give: the track and step each comes with, its cost, and who it's for (`foe`, and how far it carries;
// otherwise the caster, or a friend: canShareProtection). `upkeep` on the effect is 1 mana a round, as for any spell.
const GIFT_PICKS = {
  hide: { track: 'shadow', step: 1, cat: 'protect', cost: 4, icon: '🌑', name: 'Hide', ico: 'gift_shadow' },
  courage: {
    track: 'song',
    step: 1,
    cat: 'protect',
    cost: 3,
    icon: '🎵',
    name: 'Courage',
    ico: 'gift_courage'
  },
  ease: {
    track: 'song',
    step: 3,
    cat: 'protect',
    cost: 3,
    icon: '🎶',
    name: 'Heart’s Ease',
    ico: 'gift_ease'
  },
  lullaby: {
    track: 'song',
    step: 2,
    cat: 'dispel',
    cost: 3,
    foe: 5,
    icon: '💤',
    name: 'Lullaby',
    ico: 'gift_lullaby'
  },
  hands: {
    track: 'light',
    step: 1,
    cat: 'protect',
    cost: 3,
    icon: '🤲',
    name: 'Lay on Hands',
    short: 'Hands',
    ico: 'gift_hands'
  },
  dazzle: {
    track: 'light',
    step: 2,
    cat: 'dispel',
    cost: 3,
    foe: 4,
    icon: '✨',
    name: 'Dazzle',
    ico: 'gift_dazzle'
  }
};
function mavTracks(path, level) {
  const t = {};
  path.slice(0, MAV_STEPS[level || 0]).forEach(id => (t[id] = (t[id] || 0) + 1));
  return t;
}
const isSpelljack = w => !!(gs && gs[w] && seatCfg(w).tracks);
const mavStep = (w, id) => (isSpelljack(w) && seatCfg(w).tracks[id]) || 0;
const hideOf = w => effectsOf(gs[w], 'absorbNext').find(e => e.id === 'hide');
// what a blow into an opening would do to this foe, their armour counted
const nowhereWorth = (who, tgt) =>
  physOf(who).atk * CRAFTS.ambush[traitOf(who) === 'ranged' ? 'bow' : 'mult'] -
  Math.max(0, armourAgainst(tgt, who) - CRAFTS.ambush.gap);
const isHid = w => !!(gs && gs[w] && hideOf(w));
function hideOne(w, by) {
  if (
    PLAYERS.some(
      f => mavStep(f, 'hunting') && standing(f) && seatTeam(f) !== seatTeam(w) && gs[f].quarry === w
    )
  )
    return addFloat(seatX(w), bH * 0.3, '🏹 The hunter’s on their track', '#e8c890', 12);
  addEffect(
    w,
    {
      id: 'hide',
      type: 'absorbNext',
      kind: 'buff',
      keep: true,
      timed: true,
      upkeep: true,
      rounds: GIFTS.shadow.rounds[Math.max(1, mavStep(by, 'shadow')) - 1],
      name: 'Hidden',
      icon: GIFTS.shadow.icon
    },
    by
  );
  if (!simMode) vfxPhaseIn(seatX(w), wizMidY(w), ['#5a4a88', '#8a78c0', '#20183a'], 18);
}
const handsMend = w => GIFTS.light.mend[Math.max(1, mavStep(w, 'light')) - 1];
const songOn = (w, id) => effectsOf(gs[w], 'song').some(e => e.id === id);
// (a Hide's 4 is, with 2 mana a round, a round in the open between one and the next)
const giftsOf = w =>
  Object.keys(GIFT_PICKS).filter(g => mavStep(w, GIFT_PICKS[g].track) >= GIFT_PICKS[g].step);
const canGift = (w, g) =>
  giftsOf(w).includes(g) &&
  !catLocked(w, GIFT_PICKS[g].cat) &&
  gs[w].mana >= GIFT_PICKS[g].cost &&
  !(g === 'hide' && isHid(w)) &&
  !songOn(w, g);
const giftPick = (w, g, more) =>
  Object.assign({ type: 'el', cat: GIFT_PICKS[g].cat, gift: g, target: foesOf(w)[0], ok: true }, more);
function castGift(who, action) {
  const g = action.gift,
    G = GIFT_PICKS[g],
    at = (w, cols) => !simMode && vfxPhaseIn(seatX(w), wizMidY(w), cols, 16);
  if (g === 'hide') return hideOne(protectTarget(who, action), who);
  if (g === 'courage' || g === 'ease') {
    addEffect(who, { id: g, type: 'song', kind: 'buff', upkeep: true, name: G.name, icon: G.icon }, who);
    return at(who, ['#ffd98a', '#fff3d0', '#c8f0e0']);
  }
  if (g === 'hands') {
    const w = protectTarget(who, action);
    elemHeal(w, handsMend(who), '🤲');
    if (mavStep(who, 'light') >= 3) {
      const c = cursesWorstFirst(gs[w])[0];
      if (c) removeEffects(w, [c], '✦ Lifted');
    }
    return at(w, ['#ffe9a0', '#ffffff', '#ffd060']);
  }
  const t = action.target;
  if (isVanished(t) && !(isHid(t) && seesThrough(who, t)))
    return addFloat(seatX(t), bH * 0.3, '👻 Nobody there', '#b8a0e8', 12);
  if (g === 'lullaby') {
    // nobody is sung to sleep twice running
    if (gs.round - (gs[t].lulled || -9) < 3)
      return addFloat(seatX(t), bH * 0.3, '💪 Wide awake', '#cccccc', 12);
    gs[t].lulled = gs.round;
    addEffect(
      t,
      {
        id: 'lullaby',
        type: 'sap',
        kind: 'curse',
        pct: GIFTS.song.sleep,
        rounds: 2,
        name: 'Drowsy',
        icon: G.icon
      },
      who
    );
    return at(t, ['#9fb4ff', '#d8e0ff']);
  }
  addEffect(
    t,
    { id: 'dazzle', type: 'dazzle', kind: 'curse', rounds: 2, name: 'Dazzled', icon: G.icon },
    who
  );
  at(t, ['#fff7c0', '#ffffff', '#ffe070']);
}
// what a song and a hunter's quarry add to an Attack
function mavBonus(who, tgt) {
  const team = PLAYERS.filter(w => isSpelljack(w) && standing(w) && seatTeam(w) === seatTeam(who)),
    H = CRAFTS.hunting;
  let n = 0;
  if (team.some(w => songOn(w, 'courage') && (w === who || seatGap(w, who) <= GIFTS.song.near)))
    n += GIFTS.song.courage;
  if (mavStep(who, 'hunting') && gs[who].quarry === tgt) n += H.atk;
  else if (team.some(w => mavStep(w, 'hunting') >= 3 && gs[w].quarry === tgt)) n += H.friends;
  return n;
}
// Heart's Ease, at the round's end
function easeOf(who) {
  if (gs[who].out || gs[who].hp <= 0) return;
  const s = PLAYERS.find(
    w =>
      standing(w) &&
      seatTeam(w) === seatTeam(who) &&
      songOn(w, 'ease') &&
      (w === who || seatGap(w, who) <= GIFTS.song.near)
  );
  if (s) elemHeal(who, GIFTS.song.ease, '🎶');
}
const interposerOf = w =>
  PLAYERS.find(
    f =>
      f !== w &&
      mavStep(f, 'oath') >= 2 &&
      standing(f) &&
      seatTeam(f) === seatTeam(w) &&
      seatGap(f, w) <= 1 &&
      gs[f].interposed !== gs.round &&
      gs[f].hp > gs[f].maxHp * 0.25
  ) || null;
// they've struck out of hiding this round, at somebody who never saw them
const strikesUnseen = (who, tgt) => gs[who].fromHide === gs.round && !seesThrough(tgt, who);
// has this foe an opening for them? They can't see it coming, or they're off balance or held where they stand
function openingOn(who, tgt) {
  const ts = gs[tgt];
  if (!ts || ts.out || gs.round - ((gs[who].openedAt || {})[tgt] || -9) < 2) return false;
  return (
    (isHid(who) && !seesThrough(tgt, who)) ||
    strikesUnseen(who, tgt) ||
    effectsOf(ts, 'offbalance').length > 0 ||
    effectsOf(ts, 'dazzle').length > 0 ||
    ts.noddedRound === gs.round ||
    ts.effects.some(e => e.root)
  );
}
// Their blow takes the opening, if there is one: every craft's use of it follows from openedAt. What the blow is
// multiplied by (1 but for From Nowhere).
function takeOpening(who, tgt, ranged) {
  if (!isSpelljack(who) || !openingOn(who, tgt)) return 1;
  (gs[who].openedAt || (gs[who].openedAt = {}))[tgt] = gs.round;
  if (!mavStep(who, 'ambush')) return 1;
  gs[who].gapRound = gs.round;
  if (!simMode) addFloat(seatX(tgt), bH * 0.42, CRAFTS.ambush.icon + ' From nowhere!', '#c8b0ff', 14);
  return ranged ? CRAFTS.ambush.bow : CRAFTS.ambush.mult;
}
// … and what else a spelljack's blow does once it's landed
function blowLanded(who, hit) {
  if (!isSpelljack(who)) return;
  const down = gs[hit].hp <= 0 || gs[hit].out,
    opened = (gs[who].openedAt || {})[hit] === gs.round && standing(who);
  if (opened && down && mavStep(who, 'ambush') >= 3) hideOne(who, who);
  if (opened && mavStep(who, 'oath') >= 3) {
    const need = w => gs[w].hp / gs[w].maxHp;
    const m = PLAYERS.filter(
      w => standing(w) && seatTeam(w) === seatTeam(who) && need(w) < 1 && (w === who || seatGap(w, who) <= 1)
    ).sort((a, b) => need(a) - need(b))[0];
    if (m) elemHeal(m, CRAFTS.oath.mend, '✨');
  }
  if (mavStep(who, 'hunting') && !down) {
    if (opened && gs[who].quarry === hit && mavStep(who, 'hunting') >= 2) pinDown(who, hit);
    if (gs[who].quarry !== hit && !simMode) addFloat(seatX(hit), bH * 0.36, '🏹 Quarry', '#e8c890', 12);
    gs[who].quarry = hit;
  }
}
// The battle screen's AI, where everyone is always in reach: hide, then strike. (On the map: mavPlan in
// js/field_battle.js, which has to think about getting there too.)
function spelljackPick(who, tgt, act) {
  const open = aimableFoes(who).filter(f => openingOn(who, f)),
    hurt = w => gs[w].hp / gs[w].maxHp,
    mate = [who, ...alliesOf(who)].sort((a, b) => hurt(a) - hurt(b))[0];
  if (canGift(who, 'hands') && hurt(mate) < 0.55 && _rng() < 0.8)
    return giftPick(who, 'hands', { ally: mate });
  if (open.length) {
    const a = act('damage');
    a.target = open.reduce((m, f) => (gs[f].hp < gs[m].hp ? f : m));
    return a;
  }
  if (canGift(who, 'hide') && _rng() < 0.85) return giftPick(who, 'hide');
  if (canGift(who, 'courage') && _rng() < 0.7) return giftPick(who, 'courage');
  if (canGift(who, 'ease') && hurt(mate) < 0.8 && _rng() < 0.5) return giftPick(who, 'ease');
  for (const g of ['lullaby', 'dazzle'])
    if (canGift(who, g) && gs[who].mana > GIFT_PICKS[g].cost && _rng() < 0.3)
      return giftPick(who, g, { target: tgt });
  return act(_rng() < 0.75 ? 'damage' : 'protect');
}
// ── Named companion fighters' abilities (`perk` in fighters.json; docs/companion-fighters-design.md) ──
// Each starts plain and grows a step a level (`grows`: what the ability is at Recruit, then what Veteran, Elite
// and Champion add; the numbers per level are the lists, read by perkAt).
//   line (Kazt): 🛡 Hold the Line, a Guard (`action.line`) that also covers the friends beside him: blows at them
//     land at `take`, spells at `magic`; from `hold` foes beside him are held where they stand (startMoves).
//   bodyguard (Ponn): a blow aimed at you (the hero's seat) while she's beside you lands on her instead: no pick;
//     the round's first `blows`. A Guard of your own does its own work, and a Grapple gets past her. From
//     `riposte` she strikes back (half her Attack, once a round) at a blade she stopped.
//   overwatch (Iestyn): 🏹 Overwatch (`action.over`): he stands still and aims at a foe (`action.aimed`), but the
//     first `shots` foes to come within `near` tiles of a friend get the arrow instead, ×`mult`, and stop there.
//     Nobody comes and it goes where he aimed it, so it's never a wasted round (startMoves in js/field_battle.js).
//   badger (yours): its favourite element (`cfg.fav`) cast within `near` tiles stirs it, ×`mult` that round, and
//     from Elite mends it `mend`; the opposite puts it off, ×`sulk` (st.stirred). At `burrow` it can go under
//     everyone and come up beside a foe within `dig` tiles (`action.burrow`), not two rounds running.
const PERKS = {
  line: {
    icon: '🛡',
    name: 'Hold the Line',
    take: [0.75, 0.75, 0.75, 0.5],
    magic: [1, 1, 1, 0.75],
    hold: 2,
    grows: [
      'He Guards, and blows at friends beside him do a quarter less.',
      null,
      'Foes beside him can’t step away that round.',
      'Blows at friends beside him do half, and spells a quarter less.'
    ]
  },
  bodyguard: {
    icon: '🪓',
    name: 'Bodyguard',
    blows: [1, 1, 1, 99],
    riposte: 3,
    grows: [
      'While she’s beside you, the first blow aimed at you each round lands on her instead.',
      null,
      'Her Grapple lands in full, guard or no guard.',
      'She takes every blow aimed at you, and once a round strikes back at a blade she stops.'
    ]
  },
  overwatch: {
    icon: '🏹',
    name: 'Overwatch',
    mult: [1, 1, 1.25, 1.25],
    shots: [1, 1, 1, 2],
    near: 2,
    grows: [
      'He stands still and aims. If a foe comes within 2 tiles of a friend, the arrow goes there instead and stops them.',
      null,
      'The arrow that stops someone hits a quarter harder.',
      'He can stop two foes in a round.'
    ]
  },
  badger: {
    icon: '🦡',
    name: 'Favourite element',
    mult: [1.25, 1.25, 1.5, 1.5],
    mend: [0, 0, 4, 4],
    sulk: 0.5,
    near: 4,
    burrow: 3,
    dig: 6,
    grows: [
      'Its favourite element cast nearby makes it hit a quarter harder that round. The opposite halves its blows.',
      'Its Grapple lands in full, guard or no guard.',
      'Its favourite makes it hit half as hard again, and mends it 4 HP.',
      'Burrow: it digs under everyone and comes up biting beside a foe within 6 tiles, not two rounds running.'
    ]
  }
};
const perkOf = w => (gs[w] && seatCfg(w).perk) || null;
const perkAt = (w, k) => PERKS[perkOf(w)][k][Math.min(3, fighterLevel(w))];
// what a fighter can do at each level, in words, for the satchel and for a level just reached: [level, name, text]
// (`basics`, their physical techniques; the one still to come at level `lv` stays a surprise)
function fighterGrowth(key, basics, lv, first) {
  const d = FIGHTER_DEFS[key] || {},
    techs = d.techs ? techsFrom(key, first || null) : {},
    choose = techChoice(key, TECH_SECOND - 1, first),
    P = PERKS[d.perk],
    out = [];
  if (P) P.grows.forEach((t, lv) => t && out.push([lv, P.name, t])); // null: they learn a technique then
  // not chosen yet: the choice, and at Champion they have both anyway
  if (choose && (lv || 0) < TECH_SECOND) {
    const [a, b] = choose.map(t => TECHS[t].name);
    out.push([d.techFrom || 2, 'A weapon technique', `You choose: ${a} or ${b}.`]);
    out.push([TECH_SECOND, 'The other one', `Whichever of ${a} and ${b} they didn’t learn first.`]);
  } else
    Object.keys(techs).forEach(t => {
      const x = TECHS[t].text;
      const own =
        t !== 'taunt'
          ? ''
          : d.tauntBlow
            ? ' Theirs comes with an Attack.'
            : d.tauntReach
              ? ' Theirs carries ' + d.tauntReach + ' tiles.'
              : '';
      out.push([techs[t], TECHS[t].name, x[0].toUpperCase() + x.slice(1) + '.' + own]);
    });
  (basics || []).forEach((id, i) => {
    const at = BASIC_LEVELS[i],
      x = basicInfo(id).text;
    out.push(
      (lv || 0) >= at
        ? [at, basicInfo(id).name, x[0].toUpperCase() + x.slice(1) + '.']
        : [at, 'A physical technique', 'Whatever they turn out to have a gift for.']
    );
  });
  return out.sort((a, b) => a[0] - b[0]);
}
window.fighterGrowth = fighterGrowth;
const besideSeat = (a, b) => !(fieldHooks && fieldHooks.near) || fieldHooks.near(a, b);
const standing = w => !!(gs[w] && !gs[w].out && gs[w].hp > 0);
// the friend holding the line beside `w` this round, or null
function lineBeside(w) {
  return (
    PLAYERS.find(
      f =>
        f !== w &&
        perkOf(f) === 'line' &&
        standing(f) &&
        seatTeam(f) === seatTeam(w) &&
        (roundAct(f) || {}).line &&
        besideSeat(f, w)
    ) || null
  );
}
// the bodyguard who steps in front of a blow at `w`, or null
function bodyguardOf(w) {
  if (w !== PLAYERS[0]) return null;
  return (
    PLAYERS.find(
      f =>
        f !== w &&
        perkOf(f) === 'bodyguard' &&
        standing(f) &&
        seatTeam(f) === seatTeam(w) &&
        besideSeat(f, w) &&
        (gs[f].stepsRound !== gs.round || gs[f].steps < perkAt(f, 'blows'))
    ) || null
  );
}
function hasWard(st) {
  return st.shield > 0 && st.shieldHp > 0;
}

SPELL_VFX.bedrock = SPELL_VFX.stoneskin; // Bedrock keeps Stonehide's look: rocks fly in and coat him
// ── Signature spells: each character spell with an `el` block in characters.json ──
// el.cat (damage/protect/dispel) sets the wheel it is listed under, its resolution stage, and
// which locks/spellbinds affect it. el.kind: strike | ward | buff (enchantment on self) |
// curse (enchantment on the foe) | instant.
function sigSpells(who, cat) {
  return (seatCfg(who).spells || []).filter(s => s.el && (!cat || s.el.cat === cat));
}
function sigById(who, id) {
  return (seatCfg(who).spells || []).find(s => s.id === id && s.el);
}
function sigName(sp) {
  return sp.el.name || sp.name;
}
function sigIcon(sp) {
  return sp.el.icon || sp.icon;
}

// ── Enchantments: st.effects = [{id,type,kind:'buff'|'curse',name,icon,rounds|null,...params}] ──
// Most buffs have no round timer, as in tabletop mode: they last until a Dispel strips them (or an
// Arcane strike unweaves them), and a "next strike" buff until it's used. A buff whose effect has
// `timed:true` keeps its `rounds`: the ones that pay out every round (Regen, Simulacrum, Danse Macabre)
// and the short bursts (Frenzy, Blink, Counter). Curses keep their timers.
// (Set BUFF_TIMERS true to give every buff its `rounds` back, as before.)
const BUFF_TIMERS = false;
function untimedBuff(eff) {
  return !BUFF_TIMERS && eff.kind === 'buff' && !eff.timed;
}
function effectsOf(st, type) {
  return ((st && st.effects) || []).filter(e => e.type === type);
}
function takeEffect(st, type, pred) {
  const i = (st.effects || []).findIndex(e => e.type === type && (!pred || pred(e)));
  if (i < 0) return null;
  return st.effects.splice(i, 1)[0];
}
function countMinions(st, minion) {
  return effectsOf(st, 'minion').filter(e => e.minion === minion).length;
}
function syncMinionVisuals(st) {
  // drawWiz draws blades / skeletons / simulacra from these fields
  st.blades = countMinions(st, 'blade');
  st.skeletons = effectsOf(st, 'minion')
    .filter(e => e.minion === 'skeleton' || e.minion === 'thornling')
    .map(e => ({ tier: e.minion === 'thornling' ? 4 : e.look || e.tier || 2 })); // Ysbail's thornlings stand as skeletons do
  st.simulacra = effectsOf(st, 'minion')
    .filter(e => e.minion === 'simulacrum')
    .map(() => ({}));
  st.shark = countMinions(st, 'shark');
  st.guards = countMinions(st, 'guard');
}
function addEffect(who, eff, fromWho) {
  const st = gs[who],
    x = seatX(who);
  if (eff.kind === 'curse' && !eff.poison && effectsOf(st, 'warding').length) {
    addFloat(x, bH * 0.3, '🔰 ' + eff.name + ' resisted!', '#88ccff', 12);
    VFX.curseWarded(x);
    return false;
  }
  if (eff.type === 'lock') {
    if (catLocked(who, eff.cat)) return false;
    // No back-to-back locks: the round this would block must not follow a locked round
    if (st.lastLockedRound != null && gs.round + 1 - st.lastLockedRound < 2) {
      addFloat(x, bH * 0.3, '💪 Breaks free!', '#cccccc', 12);
      return false;
    }
    st.lastLockedRound = gs.round + 1; // the round the lock actually blocks
  }
  // Same enchantment again refreshes it; minions stack instead (`raise` at a time, up to `max`)
  if (eff.type === 'minion') {
    const n = Math.min(eff.raise || 1, (eff.max || Infinity) - countMinions(st, eff.minion));
    if (n <= 0) return false;
    for (let i = 0; i < n; i++)
      st.effects.push(
        Object.assign(
          { from: fromWho },
          eff,
          eff.soak ? { hp: eff.soak } : {},
          untimedBuff(eff) ? { rounds: null } : {},
          { uid: ++minionUid }
        )
      );
    syncMinionVisuals(st);
    addFloat(x, bH * 0.26, eff.icon + ' ' + eff.name + (n > 1 ? ' ×' + n : '') + '!', '#88ffcc', 13);
    return true;
  }
  st.effects = st.effects.filter(e => e.id !== eff.id);
  st.effects.push(Object.assign({ from: fromWho }, eff, untimedBuff(eff) ? { rounds: null } : {}));
  addFloat(x, bH * 0.26, eff.icon + ' ' + eff.name + '!', eff.kind === 'curse' ? '#cc88ff' : '#88ffcc', 13);
  return true;
}
function removeEffects(who, list, reason) {
  const st = gs[who],
    x = seatX(who);
  list.forEach(e => {
    st.effects = st.effects.filter(f => f !== e);
    if (e.type === 'minion' && e.healOnRemove) {
      st.hp = Math.min(st.maxHp, st.hp + e.healOnRemove);
      addFloat(x, bH * 0.42, '+' + e.healOnRemove + ' 💀', '#88ffcc', 11);
    }
  });
  if (list.length) {
    addFloat(x, bH * 0.3, reason + ': ' + list.map(e => e.icon).join(' '), '#ffaaff', 12);
    if (reason === '✦ Dispelled') VFX.stripped(x);
  }
  syncMinionVisuals(st);
}
function buffsOf(st) {
  return (st.effects || []).filter(e => e.kind === 'buff');
}
// Poisons (venom's bleed, a thrown vial) hurt like curses but aren't magic: no Cleanse, Purge or Tide
// clears them, only time or an antidote (the user's rule), so they're left out here
function cursesOf(st) {
  return (st.effects || []).filter(e => e.kind === 'curse' && !e.poison);
}

function catLocked(who, cat) {
  return effectsOf(gs[who], 'lock').some(e => e.cat === cat);
}
// Enthral: the caster secretly calls the foe's next category. Call it right and that spell is lost,
// its mana going to the caster (up to the spell's steal). The call stays hidden until it plays out.
const ENTHRAL_CALLS = ['damage', 'protect', 'dispel'];
// Curses worth cleansing: Enthral springs as the next spell is paid for, so cleansing it then is too late
function cleansableCurses(st) {
  return cursesOf(st).filter(e => e.type !== 'enthral');
}
// Spellbind binds the category a wizard has cast most this duel; ties go to Damage
function mostUsedCat(st) {
  return ENTHRAL_CALLS.reduce((a, c) => ((st.catCounts[c] || 0) > (st.catCounts[a] || 0) ? c : a), 'damage');
}
function spellbindExtra(who, cat) {
  return effectsOf(gs[who], 'spellbind')
    .filter(e => e.cat === cat)
    .reduce((a, e) => a + e.extra, 0);
}
// A Phase Shift that caught two or more spells makes the phaser's next pick free, at any ring
function hasFreeSpell(who) {
  return !!(gs && gs[who] && gs[who].freeSpellRound === gs.round);
}
function isLayerCast(who, elem) {
  const st = gs[who];
  return WARD_RULES.layers > 1 && hasWard(st) && st.shieldType !== elem && wardLayers(st) < WARD_RULES.layers;
}
function elemCost(who, cat, tier, elem) {
  if (hasFreeSpell(who)) return 0;
  let mod = cat === 'protect' ? seatCfg(who).shieldCostMod || 0 : 0;
  // A ward of a new element over one already up (a layer) costs WARD_RULES.layerDiscount less
  if (cat === 'protect' && elem && isLayerCast(who, elem)) mod -= WARD_RULES.layerDiscount || 0;
  return Math.max(1, ELEM_CATS[cat].cost[tier - 1] + mod) + spellbindExtra(who, cat);
}
// A signature spell's numbers are written for the middle ring; the inner and outer rings scale them
const SIG_COST_SCALE = [0.6, 1, 1.6],
  SIG_POWER_SCALE = [0.6, 1, 1.5];
function sigAtTier(sp, tier) {
  const s = SIG_POWER_SCALE[tier - 1],
    el = JSON.parse(JSON.stringify(sp.el));
  const n = v => Math.max(1, Math.round(v * s));
  const pct = (v, cap) => Math.min(cap, Math.round(v * s * 100) / 100);
  const mult = v => Math.round((1 + (v - 1) * s) * 100) / 100;
  el.tier = tier;
  // flatCost: one strength whichever ring, like a hide (Thessaly's Siren's Veil)
  if (el.cost > 0 && !el.flatCost) el.cost = Math.max(1, Math.round(el.cost * SIG_COST_SCALE[tier - 1]));
  [
    'power',
    'blast',
    'ward',
    'retaliate',
    'perSkeleton',
    'perBlade',
    'rewind',
    'manaburn',
    'drainNow',
    'hpCost'
  ].forEach(k => {
    if (el[k]) el[k] = n(el[k]);
  });
  if (el.variance) el.variance = el.variance.map(n);
  if (el.pctHp) el.pctHp = pct(el.pctHp, 0.6);
  if (el.dot) el.dot.dmg = n(el.dot.dmg);
  if (el.arc) el.arc.dmg = n(el.arc.dmg);
  if (el.chance != null) el.chance = pct(el.chance, 1);
  const e = el.effect;
  if (e && e.soak && e.elite) {
    e.soak = n(e.soak);
    if (e.dmg) e.dmg = n(e.dmg);
    if (e.heal) e.heal = n(e.heal);
  } // elite (Daveron's graveguard, Gretch's totem): the ring makes each one tougher, not more of them
  else if (e && e.soak) {
    e.raise = Math.max(1, (e.raise || 1) + tier - 2);
  } else if (e) {
    ['perRound', 'retaliate', 'dmg', 'n', 'bonus', 'burn', 'extra', 'steal', 'fire'].forEach(k => {
      if (e[k]) e[k] = n(e[k]);
    });
    if (e.ramp) e.ramp = e.ramp.map(n);
    if (e.pct) e.pct = pct(e.pct, 0.7);
    if (e.mult) e.mult = mult(e.mult);
    if (['absorbNext', 'warding', 'bewitch'].includes(e.type)) e.rounds = Math.max(1, e.rounds + tier - 2);
    if (e.type === 'absorbNext' && !e.keep) e.charges = tier; // Foresight: blocks 1 / 2 / 3 strikes by ring
    if (e.extend && tier === 3) e.extend++; // Ward: the outer ring holds the ward one round longer
    if (e.type === 'control') e.grip = tier; // Control: idle / turns on its side / turns its best spell on them
  }
  for (const x of el.also || []) {
    // a curse's extra effects (Drown's silence) scale by ring too
    if (x.dmg) x.dmg = n(x.dmg);
    if (x.pct) x.pct = pct(x.pct, 0.7);
  }
  const a = el.action;
  if (a) {
    ['amt', 'mana', 'heal'].forEach(k => {
      if (a[k]) a[k] = n(a[k]);
    });
    if (a.mult) a.mult = mult(a.mult);
  }
  return el;
}
// ── Loadouts (the spell book): every ability takes a sector of its own wheel, in place of that
// element's plain spell. A signature spell keeps its own element (its ward, opposite, minigame and
// look); only where it sits changes. The hide (Steelhide or the wizard's own skin) takes a Protection
// sector and Cleanse Self a Dispel one. A roster wizard's default is `loadout` in characters.json
// (ability id / 'skin' / 'cleanse' → element); a player's own layout, set in the spell book outside
// battle, is kept per profile and wizard (localStorage SPELLBOOK_KEY). The AI always uses the default.
// Banned elements never take an ability.
// Common abilities: every wizard has these as well as their own, each taking a sector of its wheel like any
// ability (id → wheel). More can be added here; give each a sector look in slotLook and a cast in castElemental.
const COMMON_ABILITIES = { skin: 'protect', cleanse: 'dispel' };
const SPELLBOOK_KEY = 'wd-spellbook';
function loadoutItems(cfg) {
  // a companion (known.sigs, docs/companion-growth-design.md) has no sector for a common ability it hasn't
  // learnt; the hero's unlearnt hide and Cleanse still take theirs, ready for when it does
  const k = cfg.known,
    lacks = id => !!(k && k.sigs) && !(id === 'skin' ? k.skin : k.cleanse);
  return (cfg.spells || [])
    .filter(s => s.el)
    .map(s => ({ id: s.id, cat: s.el.cat, home: s.el.spare ? undefined : s.el.elem, sp: s }))
    .concat(
      Object.entries(COMMON_ABILITIES)
        .filter(([id]) => !lacks(id))
        .map(([id, cat]) => ({ id, cat }))
    );
}
// Where each item sits: the player's layout, then the default, then the spell's own element, then a
// spare sector (one the wizard hasn't learnt, else one opposite its own elements, else the last free)
function resolveLoadout(cfg, over) {
  const ban = cfg.forbidden || [],
    items = loadoutItems(cfg),
    out = {},
    taken = {};
  const free = (cat, e) => !!e && ELEMENTS.some(x => x.id === e) && !ban.includes(e) && !taken[cat + ':' + e];
  const put = (it, e) => {
    out[it.id] = e;
    taken[it.cat + ':' + e] = true;
  };
  [over || {}, cfg.loadout || {}].forEach(src =>
    items.forEach(it => {
      if (!(it.id in out) && free(it.cat, src[it.id])) put(it, src[it.id]);
    })
  );
  items.forEach(it => {
    if (!(it.id in out) && it.home && free(it.cat, it.home)) put(it, it.home);
  });
  const homes = items.filter(it => it.home).map(it => it.home),
    known = cfg.known;
  const rank = e =>
    (known && !(known.elems || []).includes(e) ? 0 : 2) +
    (homes.some(h => ELEMENTS[(ELEMENTS.findIndex(x => x.id === h) + 4) % 8].id === e) ? 0 : 1);
  items.forEach(it => {
    if (it.id in out) return;
    const spare = ELEMENTS.map(x => x.id)
      .reverse()
      .filter(e => free(it.cat, e) && !homes.includes(e))
      .sort((a, b) => rank(a) - rank(b));
    const e = spare[0] || ELEMENTS.map(x => x.id).find(e => free(it.cat, e));
    if (e) put(it, e);
  });
  return out;
}
function spellbookAll() {
  try {
    return JSON.parse(localStorage.getItem(SPELLBOOK_KEY)) || {};
  } catch (e) {
    return {};
  }
}
// Whose spell book a layout is kept under: a profile id, or 'guest' with none
function spellbookOwner(profileId) {
  return profileId || 'guest';
}
function spellbookGet(owner, key) {
  const all = spellbookAll();
  return (all[owner] && all[owner][key]) || null;
}
function spellbookSet(owner, key, lo) {
  const all = spellbookAll();
  all[owner] = all[owner] || {};
  if (lo) all[owner][key] = lo;
  else delete all[owner][key];
  try {
    localStorage.setItem(SPELLBOOK_KEY, JSON.stringify(all));
  } catch (e) {}
}
// The layout a seat plays with: a person's own (from their spell book), the AI's default
function spellbookFor(who) {
  if (simMode) return null;
  const own = seatCfg(who).book; // Explore's own wizard keeps its layout in its save (set by js/explore.js)
  if (own !== undefined) return own;
  let human = false;
  try {
    human = isHumanSeat(who);
  } catch (e) {}
  if (!human) return null;
  let id = null;
  if (typeof Profiles !== 'undefined') {
    id = Profiles.seats[who] || null;
    if (!id && who === 'p1' && Profiles.active()) id = Profiles.active().id;
  }
  return spellbookGet(spellbookOwner(id), seatKey(who));
}
function loadoutOf(who) {
  const st = gs && gs[who];
  if (st && st._loadout) return st._loadout;
  const lo = resolveLoadout(seatCfg(who), spellbookFor(who));
  if (st) st._loadout = lo;
  return lo;
}
function slotOf(who, id) {
  return loadoutOf(who)[id] || null;
}
// The character's signature spell occupying this sector of the category's wheel, if any
function sigAt(who, cat, elem) {
  const lo = loadoutOf(who);
  return sigSpells(who, cat).find(sp => lo[sp.id] === elem) || null;
}
// Seal Ward has no sector of its own: while your outer ward is unsealed, the sector that would cast
// that ward again (its element's plain sector, else the signature that raised it) seals it instead
function sealSlot(who) {
  const st = gs[who];
  if (!st || !sealTargetable(who) || st.wardSealed) return null;
  const e = st.shieldType,
    lo = loadoutOf(who);
  const booted = !!sigAt(who, 'protect', e) || lo.skin === e;
  if (!booted && !(seatCfg(who).forbidden || []).includes(e)) return e;
  return st.wardSig && lo[st.wardSig] ? lo[st.wardSig] : null;
}
// What fills a sector other than its element's plain spell: {kind:'sig', sp} / 'skin' / 'cleanse' / 'seal'
function slotAt(who, cat, elem) {
  if (cat === 'protect' && sealSlot(who) === elem) return { kind: 'seal' };
  const sp = sigAt(who, cat, elem);
  if (sp) return { kind: 'sig', sp };
  const lo = loadoutOf(who);
  if (cat === 'protect' && lo.skin === elem) return { kind: 'skin' };
  if (cat === 'dispel' && lo.cleanse === elem) return { kind: 'cleanse' };
  return null;
}
// The element's own plain spell can be cast from this sector (nothing else sits there)
function plainOk(who, cat, elem, tier) {
  return !slotAt(who, cat, elem) && sectorOk(who, cat, elem, tier);
}
function canCleanse(who, tier) {
  return (
    !!slotOf(who, 'cleanse') &&
    !catLocked(who, 'dispel') &&
    !cleanseUnlearnt(who, tier) &&
    elemCost(who, 'dispel', tier) <= gs[who].mana
  );
}
function sigCost(who, sp, tier) {
  return hasFreeSpell(who) ? 0 : Math.max(0, sigAtTier(sp, tier).cost + spellbindExtra(who, sp.el.cat));
}
function sectorOk(who, cat, elem, tier) {
  const slot = slotAt(who, cat, elem);
  if (slot && slot.kind === 'seal') return canSeal(who);
  if (slot && slot.kind === 'skin') return canSkin(who); // one strength: every ring casts the same hide
  if (slot && slot.kind === 'cleanse') return canCleanse(who, tier);
  const sp = slot && slot.sp;
  // a signature it knows is castable wherever it sits, even in a sector whose plain element it hasn't learnt
  // (Durin's Bedrock sits in Water); a banned sector never holds one
  if (
    (sp ? (seatCfg(who).forbidden || []).includes(elem) : elemForbidden(who, elem, cat)) ||
    ringUnlearnt(who, tier)
  )
    return false;
  return sp ? !sigBlocked(who, sp, tier) : elemCost(who, cat, tier, elem) <= gs[who].mana;
}
// Why a signature spell can't be cast at this ring right now ('' = it can)
function sigBlocked(who, sp, tier) {
  const st = gs[who],
    el = sigAtTier(sp, tier);
  if (sigCost(who, sp, tier) > st.mana) return 'Not enough mana';
  if (el.oncePerDuel && st.usedSig[sp.id]) return 'Once per duel';
  if (el.requires === 'blades' && countMinions(st, 'blade') === 0) return 'Needs a blade';
  if (el.requires === 'skeletons' && countMinions(st, 'skeleton') === 0) return 'Needs a skeleton';
  if (
    el.kind === 'buff' &&
    el.effect.type === 'minion' &&
    countMinions(st, el.effect.minion) >= el.effect.max
  )
    return 'Maximum reached';
  if (el.hpCost && st.hp <= el.hpCost) return 'Not enough HP';
  if (el.effect && el.effect.type === 'gate' && st.lastGateRound === gs.round - 1)
    return 'Not two rounds running';
  return '';
}
function elemCanPick(who, cat) {
  if (catLocked(who, cat)) return false;
  if (ACTIONS[cat]) return true; // the free Action in the wheel's centre
  return ELEMENTS.some(e => sectorOk(who, cat, e.id, 1)); // Seal, the hide and Cleanse have sectors too
}
// Phase Shift (3–4 seats): a bet that you're about to be targeted. Everything aimed at you this round misses,
// and you gain the mana each caster spent on it. Priced near the cost of a typical aimed spell, so one
// attacker is roughly break-even, nobody is a loss (mana and your turn), and a gang pays you.
const PHASE = { enabled: true, cost: 4, smartAI: true, freeAt: 2 };
function phaseReady(who) {
  return PHASE.enabled && PLAYERS.length > 2 && !isEncounter() && gs[who].mana >= PHASE.cost;
}
// An encounter (a wizard against fighters): Phase Shift is a wizard brawl's bet, and fighters aim at you every
// round, so it isn't offered
function isEncounter() {
  return !!gs && PLAYERS.some(w => isFighter(w));
}
function phaseCaught(who) {
  const st = gs[who];
  if (++st.phasedCount === PHASE.freeAt && PHASE.freeAt) {
    st.freeSpellRound = gs.round + 1;
    addFloat(seatX(who), bH * 0.18, '✨ Free spell next round!', '#f0cc6a', 13);
  }
}
function phaseGain(who, n) {
  if (n <= 0) return;
  const st = gs[who];
  n = Math.min(n, MAX_MANA - st.mana);
  st.mana += n;
  st.phaseGained = (st.phaseGained || 0) + n;
  if (n > 0) addFloat(seatX(who), bH * 0.44, '🌀 +' + n + ' Mana', '#b8a0e8', 12);
}
function isPhased(who) {
  return gs[who] && gs[who].phasedRound === gs.round;
}
// Infernal Gate (Frederick): a Protection spell, so it resolves before any Dispel or Damage. He steps
// through the Gate and is gone for the rest of the round: off the screen and untouchable, so anything aimed
// at him fizzles and nothing ticks on him. At round end the screen pans, he comes out on the far side, behind
// the foe (they trade places), wreathed in Infernal Mantle (gateExits). gs[who].gate = {until: this round}.
function inGate(who) {
  const g = gs && gs[who] && gs[who].gate;
  return !!g && gs.round <= g.until;
}
// Foes that can be aimed at right now (not in the Gate)
function targetableFoes(who) {
  return foesOf(who).filter(w => !inGate(w));
}
// Thessaly's Siren's Veil (a companion's ability, compSpells): while it lasts, a foe choosing whom to aim at looks
// past her as long as anyone else on her side is a viable target. Only the AI's choice: it doesn't shield her from
// a burst, a blast that hits every foe or a human's own aim.
// Mage sight: magical beings may see through it. A seat's chance is its `mageSight` (characters.json /
// fighters.json), else MAGE_SIGHT by kind: a wizard, an Echo (or an elemental, trait 'echo'), anyone else none.
// Rolled once a round per viewer and veiled foe (gs.sight), so every choice it makes that round agrees.
const MAGE_SIGHT = { wizard: 0.35, echo: 0.55, other: 0 };
function mageSightOf(who) {
  const cfg = (gs[who] && seatCfg(who)) || {};
  if (typeof cfg.mageSight === 'number') return cfg.mageSight;
  if (cfg.trait === 'echo') return MAGE_SIGHT.echo;
  return isFighter(who) ? MAGE_SIGHT.other : MAGE_SIGHT.wizard;
}
function isVeiled(w) {
  return !!(gs[w] && effectsOf(gs[w], 'veil').length);
}
// does `viewer` see through w's veil this round?
function seesThrough(viewer, w) {
  if (!viewer || !gs[viewer]) return false;
  const p = mageSightOf(viewer);
  if (p <= 0) return false;
  if (p >= 1) return true;
  if (!gs.sight || gs.sight.round !== gs.round) gs.sight = { round: gs.round, seen: {} };
  const k = viewer + '>' + w;
  if (!(k in gs.sight.seen)) gs.sight.seen[k] = _rng() < p;
  return gs.sight.seen[k];
}
// veiled from this viewer (no viewer: veiled from everyone)
function hiddenFrom(viewer, w) {
  return (isVeiled(w) || isHid(w)) && !seesThrough(viewer, w);
}
function unveiled(list, viewer) {
  const rest = list.filter(w => !hiddenFrom(viewer, w));
  return rest.length ? rest : list;
}
// the foes an AI may pick from: those it can reach, then not the veiled while there's anyone else
function aimableFoes(who) {
  const t = targetableFoes(who);
  return unveiled(t.length ? t : foesOf(who), who);
}
// a foe that saw through a Siren's Veil and aimed at her says so as it acts (only an AI's roll is recorded)
function veilPierced(who, action) {
  const t = action && action.target;
  if (!t || t === who || !gs[t] || !isVeiled(t) || !gs.sight || gs.sight.round !== gs.round) return;
  if (gs.sight.seen[who + '>' + t]) addFloat(seatX(t), bH * 0.2, '👁 Sees through the Veil', '#7fe8d8', 12);
}
function enterGate(who) {
  gs[who].gate = { until: gs.round };
  gs[who].lastGateRound = gs.round;
  if (!simMode) {
    VFX.gateSlip(who, null);
    addFloat(seatX(who), bH * 0.3, '🌀 Into the Gate!', '#ff7733', 15);
  }
}
// Infernal Mantle: the hellfire he comes out of the Gate in. His next strike burns straight through the foe's
// ward (an empower with pierce, so it's used up by that strike and a Dispel can strip it first).
const INFERNAL_MANTLE = {
  id: 'infernalmantle',
  type: 'empower',
  mult: 1,
  pierce: true,
  kind: 'buff',
  name: 'Infernal Mantle',
  icon: '🔥',
  rounds: 1
}; // rounds only with BUFF_TIMERS
const TONIC_HURT = 0.5; // Volatile Tonic heals below this share of max HP, empowers at or above it (0.7 put Fizzwick at 54%)
// Vanish (Ponder): picking a Damage spell reveals him, before anything resolves that round
function isVanished(who) {
  return effectsOf(gs[who], 'absorbNext').some(e => e.keep);
}
function revealVanished(who) {
  const veil = effectsOf(gs[who], 'absorbNext').filter(e => e.keep);
  if (!veil.length) return;
  gs[who].effects = gs[who].effects.filter(e => !veil.includes(e));
  if (!simMode) addFloat(seatX(who), bH * 0.3, '👻 Revealed!', '#b8a0e8', 14);
}
// Meditate: skip your spell to gain mana on top of income, a bet that the foe won't strike this round.
// It resolves after every Damage, so this round's mana burns can't touch it. Not two rounds in a row.
// Income-drain curses (Time Drain, Corruption, Maggot Cloud) cut the gain too, as they cut Channel in Classic.
const MEDITATE = { gain: 3 };
function meditateGain(who) {
  return Math.max(0, MEDITATE.gain - incomeDrainOf(who));
}
function canMeditate(who) {
  const st = gs[who];
  return st.meditatedRound !== gs.round - 1 && st.mana < MAX_MANA && !hasFreeSpell(who);
}
function actionPriority(action) {
  if (action.swift) return ELEM_CATS.damage.stage - 0.6; // From Nowhere, from its second step: before every other blow
  if (action.tech === 'brace') return ELEM_CATS.damage.stage - 0.5; // Set Spear: before anyone else's blow
  return action.cat === 'phase' ? 0 : ELEM_CATS[action.cat] ? ELEM_CATS[action.cat].stage : 4;
}
function describeElemAction(action, who) {
  if (action.cat === 'pass') return { icon: '…', name: 'Waits' };
  if (action.cat === 'meditate') return { icon: '🧘', name: 'Meditate' };
  if (action.cat === 'phase') return { icon: '🌀', name: 'Phase Shift' };
  if (action.act) {
    const a = action.line
      ? PERKS.line
      : action.over
        ? PERKS.overwatch
        : action.burrow
          ? { icon: '🦡', name: 'Burrow' }
          : action.taunt
            ? TECHS.taunt
            : action.cover
              ? TECHS.protect
              : TECHS[action.tech] || ACTIONS[action.cat];
    return { icon: a.icon, name: a.name };
  }
  if (action.gift) return { icon: GIFT_PICKS[action.gift].icon, name: GIFT_PICKS[action.gift].name };
  if (action.skin) {
    const sk = skinOf(who);
    return { icon: sk.icon, name: sk.name };
  }
  const cat = ELEM_CATS[action.cat];
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return {
      icon: cat.icon + (sp ? sigIcon(sp) : '★'),
      name: ELEM_TIER_NAMES[(action.tier || 2) - 1] + (sp ? sigName(sp) : action.sig)
    };
  }
  if (action.self)
    return isSeal(action)
      ? { icon: '🔒', name: 'Seal Ward' }
      : { icon: '✨', name: CLEANSE_NAMES[(action.tier || 1) - 1] };
  const el = elemById(action.elem);
  return { icon: cat.icon + el.icon, name: ELEM_TIER_NAMES[action.tier - 1] + el.name + ' ' + cat.verb };
}

// ── Pick UI: three category buttons → strength wheel (+ signature spells) → minigame ──
let wheelCat = null;
function openElemWheel(cat) {
  if (!gs.myTurn || gs.busy) return;
  const who = gs.turnPlayer;
  if (!elemCanPick(who, cat)) return;
  wheelCat = cat;
  const c = ELEM_CATS[cat],
    st = gs[who];
  document.getElementById('wheel-title').textContent = c.icon + ' ' + c.name;
  document.getElementById('wheel-mana').textContent = 'Mana: ' + st.mana;
  // Seal Ward, the hide and Cleanse Self sit on the wheel now (their sectors: slotAt); the old buttons stay hidden
  ['wheel-self', 'wheel-skin', 'wheel-cleanse'].forEach(
    id => (document.getElementById(id).style.display = 'none')
  );
  const ruleText = {
    damage:
      "Every spell is magic, Earth included: a ward stops it · ⚔️ Attack (the centre) is a free blow: wards don't stop it, Steelhide soaks it, and a foe who Guards that round blocks it and counters · it hits harder into a Grapple · some signature strikes are physical too (charges, blades, claws, vines, bombs) · a ward's opposite element (across the wheel) unravels it · Lightning burns mana · Air gusts over minions · Water drenches (next Lightning harder, next Fire doused) · strong hits that land: Ice frostbites, Dark dreads, Fire scorches, Arcane unweaves buffs",
    protect:
      "Wards stop magic, never blows · each ability takes a sector in place of that element's plain spell: a wizard's own, and common ones everyone has, like Steelhide and Cleanse (choose where in the 📖 spell book, outside a duel) · Steelhide (one strength, whichever ring) soaks blows until it's used up or dispelled, for " +
      SKIN_UPKEEP +
      " mana upkeep each round end (no mana and it fades: against a wizard who casts, it's rarely worth it) · in team games Steelhide can go on an ally (one at a time: casting it again moves it), Oakhide on you and any allies (one each, upkeep for each), Stonehide only on yourself · 🛡 Guard (the centre, free) lasts this round only: it blocks blows aimed at you and counters an Attack, but a Grapple gets through · summoned minions guard you (braced: they lose half of each hit) or attack — set it free with the chip under the buttons · wards lose " +
      ELEM_WARD_WEAR +
      ' HP a round and last until worn out · wards resist every element but their opposite, which unravels them · an Air ward may deflect a spell; a Water ward ebbs and flows (regains ' +
      ELEM_WARD_TRAITS.tide +
      ' a round instead of wearing)' +
      (WARD_RULES.boost
        ? " · recast your ward's element to top it up (to " +
          WARD_RULES.boostCap +
          '× that cast)' +
          (WARD_RULES.seals ? ', once it is sealed' : '')
        : '') +
      (WARD_RULES.layers > 1
        ? ' · a new element goes on over it, up to ' +
          WARD_RULES.layers +
          ' layers' +
          (WARD_RULES.stackTake < 1
            ? ' · 🏰 Bulwark: a ward with another beneath it loses only ' +
              Math.round(WARD_RULES.stackTake * 100) +
              '% from each strike' +
              (WARD_RULES.stackDispel ? ' and dispel' : ' (dispels still cut it as usual)')
            : '')
        : '') +
      (WARD_RULES.seals
        ? " · 🔒 while your outer ward is unsealed, its element's sector seals it instead (Seal Ward): a sealed ward doesn't wear, and a dispel only breaks the seal" +
          (WARD_RULES.sealBlocks
            ? ', even a Greater one — it takes a second dispel for the ward'
            : WARD_RULES.sealSoak
              ? ' (it soaks ' +
                WARD_RULES.sealSoak +
                ' power: weaker dispels bounce off, a Greater one goes on with the rest)'
              : ' (a Greater one goes on through)')
        : ''),
    dispel:
      'Breaks wards (double from the opposite element, across the wheel) · with no ward up, strips an enchantment · curses also weaken wards · 🤼 Grapple (the centre, free) is a blow that gets through a Guard; against anything else it does half an Attack, and an Attack aimed at you catches it'
  }[cat];
  // Lasting spells (buffs, curses, summonings) cost upkeep: say so under every wheel that has them
  const kept = sigSpells(who, cat).filter(keptSpell);
  const upkeepRule = kept.length
    ? ' · ✦ upkeep: a lasting spell (' +
      kept.map(sigName).join(', ') +
      ') stays in play only while its caster pays ' +
      SPELL_UPKEEP +
      ' mana a round for it, at each round end after income (wherever it is: on you, an ally or a foe; a band of minions from one spell is one upkeep). Short of mana, it fades; so does everything a fallen wizard kept up'
    : '';
  // The rules, ring costs and signature spell text live behind the ⓘ button (wheel-help), keeping the wheel uncluttered
  document.getElementById('wheel-help-title').textContent = c.icon + ' ' + c.name;
  document.getElementById('wheel-rule').innerHTML =
    '<ul>' +
    (ruleText + upkeepRule)
      .split(' · ')
      .map(r => '<li>' + r[0].toUpperCase() + r.slice(1) + '</li>')
      .join('') +
    '</ul>';
  document.getElementById('wheel-legend').innerHTML = [0, 1, 2]
    .map(t => {
      const cost = elemCost(who, cat, t + 1),
        off = cost > st.mana;
      return `<div class="wl-row${off ? ' off' : ''}"><span>${['Inner', 'Middle', 'Outer'][t]}</span><span>${cost} Mana</span><span>${c.power[t]} ${c.unit}</span></div>`;
    })
    .join('');
  // Signature spells replace their element's sector; list what each one does
  const sigs = sigSpells(who, cat);
  document.getElementById('wheel-sig').innerHTML = sigs.length
    ? `<div class="wsig-label">★ ${seatCfg(who).name}'s spells on this wheel</div>` +
      sigs
        .map(sp => {
          const e = elemById(sp.el.elem),
            at = slotOf(who, sp.id),
            why = sigBlocked(who, sp, 1);
          const costs = [1, 2, 3].map(t => sigCost(who, sp, t)).join(' / ');
          return (
            `<div class="wsig-row${why ? ' off' : ''}"><span class="wsig-ico">${sigIcon(sp)}</span>` +
            `<span class="wsig-name">${sigName(sp)} <small>${e.icon} ${e.name}${at && at !== sp.el.elem ? ', in the ' + elemById(at).name + ' slot' : ''}</small></span>` +
            `<span class="wsig-cost">${costs} Mana${keptSpell(sp) ? ' + ' + SPELL_UPKEEP + ' a round' : ''}</span>` +
            `<span class="wsig-desc">${why && why !== 'Not enough mana' ? why : sp.el.desc || ''} <small>(middle ring)</small></span></div>`
          );
        })
        .join('')
    : '';
  buildWheelSvg(who, cat);
  document.getElementById('wheel-overlay').classList.add('active');
}
function openWheelHelp() {
  document.getElementById('wheel-help').classList.add('active');
}
function closeWheelHelp() {
  document.getElementById('wheel-help').classList.remove('active');
}
function closeElemWheel() {
  closeWheelHelp();
  document.getElementById('wheel-overlay').classList.remove('active');
  wheelCat = null;
}

// How a sector draws: its colour, icon, label, whether every ring is the same (the hide and Seal have
// one strength), and each ring's tooltip
function slotLook(who, slot, el, cat) {
  const kind = slot && slot.kind;
  if (kind === 'sig') {
    const sp = slot.sp;
    return {
      col: elemById(sp.el.elem).col,
      icon: sigIcon(sp),
      art: sp.el.elem,
      img: WheelArt.abilityImg(sp.id), // its own icon once it's painted, else its element's with a star
      star: true,
      label: sigName(sp).split(' ')[0],
      tip: t => ELEM_TIER_NAMES[t - 1] + sigName(sp) + ' · ' + sigCost(who, sp, t) + ' Mana'
    };
  }
  if (kind === 'skin') {
    const sk = skinOf(who);
    return {
      col: sk.col,
      icon: sk.icon,
      art: 'hide',
      label: sk.name,
      flat: true,
      tip: () =>
        sk.name + ' · ' + sk.cost + ' Mana, ' + SKIN_UPKEEP + ' a round · soaks ' + sk.soak + ' from blows'
    };
  }
  if (kind === 'cleanse')
    return {
      col: '#e8d8a0',
      icon: '✨',
      art: 'cleanse',
      label: 'Cleanse',
      tip: t =>
        CLEANSE_NAMES[t - 1] +
        ' · ' +
        ['1 curse', '2 curses', 'every curse'][t - 1] +
        ' · ' +
        elemCost(who, 'dispel', t) +
        ' Mana'
    };
  if (kind === 'seal')
    return {
      col: '#f0cc6a',
      icon: '🔒',
      art: 'seal',
      label: 'Seal',
      flat: true,
      tip: () =>
        'Seal Ward · ' +
        sealCost(who) +
        ' Mana · your ' +
        elemById(gs[who].shieldType).name +
        ' ward stops wearing, and a dispel only breaks the seal'
    };
  return {
    col: el.col,
    icon: el.icon,
    art: el.id,
    label: el.name,
    tip: t => ELEM_TIER_NAMES[t - 1] + el.name + ' · ' + elemCost(who, cat, t) + ' Mana'
  };
}
const WHEEL_RINGS = [
  [38, 82],
  [82, 124],
  [124, 166]
];
// The wheel is drawn as art (js/wheel_art.js): a stone disc, sectors shaded from the hub out in what fills
// them, gold lines, a gold rim with the Arcana glyphs engraved round it, and line-art icons (no emoji)
const WHEEL_ART_R = 166;
function buildWheelSvg(who, cat) {
  const svg = document.getElementById('wheel-svg');
  const pt = (r, a) => (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
  const step = (Math.PI * 2) / ELEMENTS.length;
  let html = WheelArt.back(WHEEL_ART_R),
    marks = '';
  ELEMENTS.forEach((el, i) => {
    const a0 = -Math.PI / 2 - step / 2 + i * step,
      a1 = a0 + step,
      am = (a0 + a1) / 2;
    const slot = slotAt(who, cat, el.id),
      banned = (seatCfg(who).forbidden || []).includes(el.id),
      unlearnt = !banned && !slot && elemUnlearnt(who, el.id, cat),
      why = unlearnt ? unlearntWhy(who, cat, el.id) : '';
    // what fills the sector, drawn in its own colour (a Fire spell in the Dark slot is still fire)
    const look = slotLook(who, slot, el, cat),
      fill = WheelArt.grad(look.col, WHEEL_ART_R);
    WHEEL_RINGS.forEach(([r0, r1], t) => {
      const off = !sectorOk(who, cat, el.id, t + 1);
      const d = `M${pt(r0, a0)} L${pt(r1, a0)} A${r1} ${r1} 0 0 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 0 0 ${pt(r0, a0)} Z`;
      const tip = look.tip(t + 1) + (slot ? ' (in the ' + el.name + ' slot)' : '');
      html +=
        `<path class="wseg${off ? ' off' : ''}${slot ? ' sig' : ''}" d="${d}" data-elem="${el.id}" data-tier="${t + 1}" ` +
        `style="fill:${banned ? '#1c1a26' : fill};fill-opacity:${banned ? 0.75 : off ? 0.16 : look.flat ? 0.7 : [0.45, 0.68, 0.92][t]}">` +
        `<title>${why || (!look.flat && ringUnlearnt(who, t + 1) ? 'Ring not learnt yet' : tip)}</title></path>`;
    });
    const label = look.label;
    const ix = 145 * Math.cos(am),
      iy = 145 * Math.sin(am);
    marks += WheelArt.icon(banned ? 'banned' : unlearnt ? 'unlearnt' : look.art, ix, iy, 26, {
      col: banned ? '#ff6677' : unlearnt ? '#9a94a8' : '#fff4d6',
      img: !banned && !unlearnt && look.img,
      star: !banned && !unlearnt && look.star,
      dim: banned
    });
    const fs = label.length > 9 ? 7 : label.length > 7 ? 8 : 9; // eight sectors are narrow: long names shrink to stay off the icons
    marks += `<text class="wname${banned ? ' wname-banned' : unlearnt ? ' wname-unlearnt' : slot ? ' wname-sig' : ''}" style="font-size:${fs}px" x="${(103 * Math.cos(am)).toFixed(1)}" y="${(103 * Math.sin(am)).toFixed(1)}">${label}</text>`;
  });
  html += WheelArt.lines(WHEEL_RINGS, ELEMENTS.length) + marks + WheelArt.rim(WHEEL_ART_R, ELEMENTS.length);
  // The centre is the category's free Action (Attack / Guard / Grapple)
  const act = ACTIONS[cat],
    ph = physOf(who),
    stat =
      cat === 'damage'
        ? ph.atk + ' dmg; a Guard blocks and counters it'
        : cat === 'protect'
          ? 'this round: block blows, counter an Attack'
          : 'beats a Guard; ' + Math.max(1, Math.round(ph.atk * ACT_RULES.grappleOther)) + ' dmg otherwise';
  html +=
    `<g class="whub"><title>${act.name} · free · ${stat}</title>` +
    WheelArt.hub(34) +
    WheelArt.icon(act.id, 0, -7, 24, { col: '#f0cc6a' }) +
    `<text class="whub-name" y="15">${act.name}</text></g>`;
  svg.innerHTML = html;
}
function onWheelTap(e) {
  if (e.target.closest('.whub') && wheelCat) {
    const cat = wheelCat;
    closeElemWheel();
    castAction(cat);
    return;
  }
  const seg = e.target.closest('.wseg');
  if (!seg || seg.classList.contains('off') || !wheelCat) return;
  const cat = wheelCat;
  closeElemWheel();
  castElemental(cat, seg.dataset.elem, +seg.dataset.tier, false);
}
function canSkin(who) {
  const st = gs[who],
    k = knownOf(who);
  return (
    !(k && !k.skin) && !!slotOf(who, 'skin') && !catLocked(who, 'protect') && st.mana >= skinOf(who).cost
  );
}
function castSkin() {
  const who = gs.turnPlayer,
    sk = skinOf(who);
  if (!canSkin(who)) return;
  // A skin is cast with the outer ring's ritual (4 pairs), so it isn't a sure thing
  const spell = { name: sk.name, icon: sk.icon, element: 'earth', col: sk.col, tier: SKIN_MG_TIER };
  gs.busy = true;
  const done = ok =>
    chooseTarget(who, { type: 'el', cat: 'protect', skin: true, elem: 'earth', tier: 1, ok });
  if (ledCast(who, SKIN_MG_TIER, done, true, { mk: 'skin' })) return;
  if (kidCast()) done(true);
  else launchBuffTileMatch(spell, 'stoneskin', who, done);
}
// Timberhide's bark on each of the wearer's guards: a full hide's worth apiece (uid → HP), topped up on a recast
function guardBarks(who, soak, was) {
  const out = Object.assign({}, was || {});
  bodiesOf(gs[who])
    .filter(m => m.minion === 'guard')
    .forEach(m => (out[m.uid] = Math.max(out[m.uid] || 0, soak)));
  return out;
}
function executeSkin(who, action) {
  const sk = skinOf(who),
    to = sk.share === 'self' ? who : protectTarget(who, action || {}),
    st = gs[to],
    on = skinEff(st),
    x = seatX(to);
  // Steelhide is one at a time: casting it on someone new takes it off whoever had it
  if (sk.share === 'one')
    skinsCastBy(who)
      .filter(s => s.w !== to)
      .forEach(s => (gs[s.w].effects = gs[s.w].effects.filter(e => e !== s.e)));
  if (on && on.id === sk.id && on.from === who) {
    on.hp = Math.max(on.hp, sk.soak); // recasting refreshes it (one of a kind on a wizard: no stacking)
    if (sk.guards && !sk.shared) on.bark = guardBarks(to, sk.soak, on.bark);
  } else {
    if (on) st.effects = st.effects.filter(e => e !== on); // one skin a wizard: the new one replaces it
    addEffect(
      to,
      {
        id: sk.id,
        type: 'skin',
        kind: 'buff',
        name: sk.name,
        icon: sk.icon,
        col: sk.col,
        alpha: sk.alpha,
        shine: sk.shine,
        hp: sk.soak,
        guards: !!sk.guards,
        shared: !!sk.shared,
        bark: sk.guards && !sk.shared ? guardBarks(to, sk.soak) : undefined,
        rounds: null
      },
      who
    );
  }
  addFloat(
    x,
    bH * 0.3,
    sk.icon +
      ' ' +
      sk.name +
      ' ' +
      sk.soak +
      (sk.guards ? (sk.shared ? ' (shared with her guards)' : ' (and each guard)') : ''),
    sk.col,
    14
  );
  vfxPhaseIn(x, wizMidY(to), [sk.col, sk.col, '#ffffff'], 14);
}
function castAction(cat) {
  const who = gs.turnPlayer;
  if (catLocked(who, cat)) return;
  chooseTarget(who, { type: 'el', cat, act: ACTIONS[cat].id, ok: true });
}
function castElemental(cat, elemId, tier, self) {
  const who = gs.turnPlayer;
  const slot = self ? null : slotAt(who, cat, elemId);
  if (slot && slot.kind === 'skin') return castSkin();
  if (slot && slot.kind === 'cleanse') return castElemental(cat, elemId, tier, true);
  if (slot && slot.kind === 'seal') return castElemental('protect', elemId, 1, true);
  const sp = slot && slot.sp;
  if (sp) {
    castSignature(sp.id, tier);
    return;
  }
  const seal = self && cat === 'protect';
  if (
    seal
      ? !canSeal(who)
      : self
        ? !canCleanse(who, tier)
        : elemCost(who, cat, tier) > gs[who].mana ||
          catLocked(who, cat) ||
          elemForbidden(who, elemId, cat) ||
          ringUnlearnt(who, tier)
  )
    return;
  const el = elemById(elemId);
  const spell = {
    name: describeElemAction({ cat, elem: elemId, tier, self }).name,
    icon: el.icon,
    element: elemId,
    col: el.col,
    tier,
    glyphs: cat === 'damage' ? ELEM_GLYPHS[elemId] : undefined
  };
  const commit = ok => chooseTarget(who, { type: 'el', cat, elem: elemId, tier: mgTakeTier(tier), self, ok });
  gs.busy = true;
  const info = self ? (cat === 'dispel' ? { mk: 'cleanse' } : {}) : { elem: elemId, mk: 'elem:' + elemId };
  if (ledCast(who, tier, commit, false, info)) return;
  if (kidCast()) commit(true);
  else if (cat === 'protect') launchBuffTileMatch(spell, ELEM_WARD_THEME[elemId], who, ok => commit(ok));
  else if (cat === 'dispel') launchDispelPattern(spell, commit);
  else ELEM_MINIGAME[elemId](spell, commit);
}

// A Greater (outer ring) strike hits every foe once there's more than one
const ELEM_GREATER_HITS_ALL_TIER = 3;
// A blast signature (Frederick's Doom Bolt / Blue Fire, el.blast) catches every foe at any ring
function hitsAllFoes(who, action) {
  const sp = action.sig && sigById(who, action.sig);
  return (
    action.cat === 'damage' &&
    needsTarget(who, action) &&
    (action.tier >= ELEM_GREATER_HITS_ALL_TIER || !!(sp && sp.el.blast)) &&
    foesOf(who).length > 1
  );
}
// Who a strike lands on: its target, then (for a Greater strike) every other foe
function strikeTargets(who, action) {
  const r = duelStrikeTargets(who, action);
  return fieldHooks ? fieldHooks.strikeTargets(who, action, r) : r;
}
function duelStrikeTargets(who, action) {
  const foes = foesOf(who);
  if (!hitsAllFoes(who, action) || !foes.includes(action.target)) return [action.target];
  return [action.target]
    .concat(foes.filter(w => w !== action.target))
    .filter(w => !isPhased(w) && !inGate(w));
}
// Extra projectiles, for show, toward every target after the first
function fanOut(who, tgts, proj, col) {
  const x = seatX(who),
    y = wizMidY(who);
  tgts.slice(1).forEach(t => spawnProj(x, y, seatX(t), wizMidY(t), proj, col, () => {}));
}

// After the ritual: with more than one foe, the picker taps who the spell is aimed at
function chooseTarget(who, action) {
  if (fieldHooks && fieldHooks.chooseTarget(who, action)) return; // a field battle: aimed on the map
  const foes = targetableFoes(who).length ? targetableFoes(who) : foesOf(who);
  const done = t => {
    action.target = t;
    commitPick(who, action);
  };
  if (action.self) done(who);
  else if (action.ok && isTide(who, action))
    // either way: a friend (yourself included) to wash clean and ward, or a foe to knock back
    showTargetPicker(
      who,
      [who].concat(alliesOf(who), foes),
      t => {
        if (t === who || seatTeam(t) === seatTeam(who)) {
          action.ally = t;
          done(foes[0]);
        } else done(t);
      },
      'Who does the tide wash over?'
    );
  else if (action.ok && canShareProtection(who, action) && alliesOf(who).length)
    showTargetPicker(
      who,
      [who].concat(alliesOf(who)),
      t => {
        action.ally = t;
        done(foes[0]);
      },
      'Protect who?'
    );
  else if (!action.ok || !needsTarget(who, action)) done(foes[0]);
  else if (
    canTargetMinion(who, action) &&
    !hitsAllFoes(who, action) &&
    foes.some(f => bodiesOf(gs[f]).length)
  )
    showTargetPicker(
      who,
      foes,
      (t, uid) => {
        if (uid != null) action.minion = uid;
        done(t);
      },
      'Choose a target',
      true
    );
  else if (foes.length <= 1) done(foes[0]);
  else if (hitsAllFoes(who, action))
    done(weakestFoe(who)); // no need to choose: it hits them all
  else showTargetPicker(who, foes, done);
}
function showTargetPicker(who, foes, cb, title = 'Choose a target', withMinions = false) {
  let ov = document.getElementById('target-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'target-overlay';
    ov.innerHTML =
      '<div class="tg-box"><div class="tg-title">Choose a target</div><div class="tg-list"></div></div>';
    document.body.appendChild(ov);
  }
  ov.querySelector('.tg-title').textContent = title;
  ov.querySelector('.tg-list').innerHTML = foes
    .map(w => {
      const st = gs[w],
        cfg = seatCfg(w),
        el = st.shieldType && elemById(st.shieldType);
      const ward = hasWard(st) ? `<span class="tg-ward">🛡 ${el.icon} ${wardLabel(st)}</span>` : '';
      const ban = (cfg.forbidden || []).map(id => elemById(id).icon).join('');
      return (
        `<button class="tg-foe" data-who="${w}" style="--tg-col:${cfg.col}">` +
        `<img src="${seatFace(w)}" alt=""><span class="tg-name">${cfg.name}${w === who ? ' (you)' : ''}</span>` +
        `<span class="tg-hp">❤ ${st.hp} / ${st.maxHp}</span>${ward}` +
        (ban ? `<span class="tg-ban">⛔ ${ban}</span>` : '') +
        `</button>` +
        (withMinions
          ? bodiesOf(st)
              .map(
                m =>
                  `<button class="tg-foe tg-minion" data-who="${w}" data-uid="${m.uid}" style="--tg-col:${cfg.col}">` +
                  `<span class="tg-mico">${m.icon || '💀'}</span><span class="tg-name">${minionName(m)}</span>` +
                  `<span class="tg-hp">❤ ${m.hp}${m.dmg ? ' · bites ' + m.dmg : ''} · ${stanceOf(w).mode === 'guard' ? '🛡 guarding' : '⚔️ attacking'}</span></button>`
              )
              .join('')
          : '')
      );
    })
    .join('');
  ov.querySelectorAll('.tg-foe').forEach(
    b =>
      (b.onclick = () => {
        ov.classList.remove('show');
        cb(b.dataset.who, b.dataset.uid != null ? +b.dataset.uid : undefined);
      })
  );
  ov.classList.add('show');
}

function castSignature(id, tier) {
  const who = gs.turnPlayer,
    sp = sigById(who, id);
  if (!sp || sigBlocked(who, sp, tier) || catLocked(who, sp.el.cat)) return;
  const el = sp.el,
    elemId = el.elem || 'arcane',
    e = elemById(elemId);
  const spell = {
    name: ELEM_TIER_NAMES[tier - 1] + sigName(sp),
    icon: sigIcon(sp),
    element: elemId,
    col: e.col,
    tier,
    glyphs: el.kind === 'strike' || el.kind === 'tide' ? ELEM_GLYPHS[elemId] : undefined
  };
  const cast = call => {
    const commit = ok =>
      chooseTarget(
        who,
        Object.assign(
          { type: 'el', cat: el.cat, elem: elemId, tier: mgTakeTier(tier), sig: id, ok },
          call ? { call } : {}
        )
      );
    if (ledCast(who, tier, commit, false, { elem: elemId, mk: 'sig:' + id })) return;
    if (kidCast()) commit(true);
    else if (el.kind === 'tide')
      ELEM_MINIGAME.water(spell, commit); // Clemency's Tide: the Tide of Runes
    else if (el.cat === 'dispel') launchDispelPattern(spell, commit);
    else if (el.kind === 'strike') ELEM_MINIGAME[elemId](spell, commit);
    else launchBuffTileMatch(spell, ELEM_WARD_THEME[elemId], who, ok => commit(ok));
  };
  gs.busy = true;
  if (el.effect && el.effect.type === 'enthral') showCallPicker(cast);
  else cast();
}
// Enthral: secretly call the category the foe will pick next round
function showCallPicker(cb) {
  let ov = document.getElementById('target-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'target-overlay';
    ov.innerHTML = '<div class="tg-box"><div class="tg-title"></div><div class="tg-list"></div></div>';
    document.body.appendChild(ov);
  }
  const hint = {
    damage: 'Their strike is lost',
    protect: 'Their ward never rises',
    dispel: 'Their dispel or curse is lost'
  };
  ov.querySelector('.tg-title').textContent = 'Call their next move';
  ov.querySelector('.tg-list').innerHTML = ENTHRAL_CALLS.map(
    c =>
      `<button class="tg-foe tg-call" data-cat="${c}"><span class="tg-ico">${ELEM_CATS[c].icon}</span>` +
      `<span class="tg-name">${ELEM_CATS[c].name}</span><span class="tg-ward">${hint[c]}</span></button>`
  ).join('');
  ov.querySelectorAll('.tg-call').forEach(
    b =>
      (b.onclick = () => {
        ov.classList.remove('show');
        cb(b.dataset.cat);
      })
  );
  ov.classList.add('show');
}

// ── Resolution ──
function elemFloatDmg(who, n, icon, col) {
  if (n <= 0) return;
  dealDmgToPlayer(who, n, seatX(who), wizMidY(who));
  addFloat(seatX(who), bH * 0.36, icon + ' −' + n, col, 13);
}
function elemHeal(who, n, icon) {
  const st = gs[who],
    before = st.hp;
  st.hp = Math.min(st.maxHp, st.hp + n);
  if (st.hp > before)
    addFloat(seatX(who), bH * 0.42, '+' + (st.hp - before) + ' ' + (icon || '💚'), '#44ee88', 12);
}

// Every seat pays for its pick as the round begins, before anything resolves: the picks were
// simultaneous, so nobody's mana can be burned or drained before they pay. Sets action.outcome.
function payForAction(who, action) {
  const st = gs[who];
  const ent = takeEffect(st, 'enthral');
  if (ent) action.enthral = { call: ent.call, from: ent.from };
  if (action.cat === 'pass') return;
  if (action.cat === 'meditate') {
    st.meditatedRound = gs.round;
    return;
  }
  // Sleep-sap (a thrown vial, POISON): one roll on their next pick, whatever it is; they may nod off
  const sap = takeEffect(st, 'sap');
  if (sap && _rng() < sap.pct) {
    action.outcome = 'sapped';
    st.noddedRound = gs.round; // an opening, for a spelljack
    action.paid = 0;
    st.lastPick = { act: action.act || null, cat: action.cat, target: action.target };
    return;
  }
  const sp = action.sig ? sigById(who, action.sig) : null;
  const cost = action.act
    ? 0
    : action.gift
      ? GIFT_PICKS[action.gift].cost
      : action.skin
        ? skinOf(who).cost
        : action.cat === 'phase'
          ? PHASE.cost
          : isSeal(action)
            ? sealCost(who)
            : sp
              ? sigCost(who, sp, action.tier)
              : elemCost(who, action.cat, action.tier, action.self ? null : action.elem);
  const silence = effectsOf(st, 'silence')[0];
  const risk = action.act ? null : effectsOf(st, 'risk').find(e => e.cat === action.cat); // Frostbite / Dread (spells only)
  if (risk) st.effects = st.effects.filter(e => e !== risk); // one roll, on the next pick it covers
  if (action.act) {
    action.outcome = 'cast';
    action.paid = 0;
  } // an Action is free and needs no casting
  else if (!action.ok) {
    st.mana = Math.max(0, st.mana - 1);
    action.outcome = 'fizzle';
  } else if (silence && _rng() < silence.pct) action.outcome = 'silenced';
  else if (risk && _rng() < risk.pct) {
    action.outcome = 'risked';
    action.riskId = risk.id;
  } else if (cost > st.mana) action.outcome = 'nomana';
  else {
    st.mana -= cost;
    action.outcome = 'cast';
    action.paid = cost;
    // Harry: a harried wizard's next spell goes off a ring weaker than they paid for
    const harried = action.tier && !action.skin && !isSeal(action) && takeEffect(st, 'harry');
    if (harried) {
      if (action.tier > 1) action.tier--;
      addFloat(seatX(who), bH * 0.24, '🪶 Harried', '#c9b8e8', 13);
    }
  }
  st.lastPick = {
    act: action.taunt && action.act === 'guard' ? 'stand' : action.act || null,
    cat: action.cat,
    target: action.target
  }; // what the AI reads next round
  if (ent && action.outcome === 'cast' && action.cat === ent.call && !gs[ent.from].out) {
    const gain = Math.min(action.paid, ent.steal, MAX_MANA - gs[ent.from].mana);
    gs[ent.from].mana += gain;
    action.outcome = 'enthralled';
    action.enthral.gain = gain;
  }
}
// The Enthral call plays out: the spell it named is lost, or the call is shown as a misread
function showEnthral(who, action) {
  const en = action.enthral,
    x = seatX(who),
    c = ELEM_CATS[en.call];
  if (action.outcome === 'enthralled') {
    addFloat(x, bH * 0.3, '🌀 Called it! ' + c.icon + ' ' + c.name + ' lost', '#cc88ff', 14);
    spawnParts(x, wizMidY(x), '#cc88ff', 18);
    spawnParts(x, wizMidY(x), '#ffdd88', 6);
    if (en.gain) addFloat(seatX(en.from), bH * 0.3, '+' + en.gain + ' Mana 🌀', '#ffdd88', 13);
  } else addFloat(x, bH * 0.24, '🌀 Enthral called ' + c.icon + ' ' + c.name + ' — misread', '#aaaacc', 11);
}
function quickSteal(who, action) {
  const a = sigAtTier(sigById(who, action.sig), action.tier).action,
    ts = gs[action.target],
    st = gs[who];
  if (!a || a.type !== 'siphon' || isPhased(action.target)) return;
  const n = Math.min(ts.mana, a.amt);
  ts.mana -= n;
  st.mana = Math.min(MAX_MANA, st.mana + n);
  action.stolen = n;
}
// Agony bites whatever the foe does: casting, failing, waiting or shifting. Meditate is the one
// escape, unless Corruption has spoiled it too. An `inescapable` one (Curse of the Years) bites even then.
function agonyBites(who, action, agony) {
  if (action.cat !== 'meditate' || (agony && agony.inescapable)) return true;
  return effectsOf(gs[who], 'incomeDrain').some(e => e.id === 'corruption');
}
// Seal Ward: seals the outer ward (sealAll: every layer). It resolves with Protection, before any
// Dispel or Damage this round, so the ward it was paid for is still there.
function executeSeal(who) {
  const st = gs[who],
    x = seatX(who);
  if (!hasWard(st)) {
    addFloat(x, bH * 0.3, '🔒 No ward to seal', '#aaaacc', 12);
    return;
  }
  const all = !!seatCfg(who).sealAll;
  let n = 0;
  if (!st.wardSealed) {
    st.wardSealed = true;
    n++;
  }
  if (all)
    (st.wardInner || []).forEach(l => {
      if (!l.sealed && wardKind(l.type) === 'magic') {
        l.sealed = true;
        n++;
      }
    });
  st.wardStats.sealed += n;
  addFloat(
    x,
    bH * 0.28,
    '🔒 ' + (all && wardLayers(st) > 1 ? 'Every ward sealed' : 'Ward sealed'),
    '#ffd75a',
    15
  );
  vfxPhaseIn(x, wizMidY(x), ['#ffd75a', '#ffe9a8', '#ffffff'], 18);
  anim(who, 'shield', 700);
}
function executeElemental(who, action, cb) {
  if (fieldHooks) fieldHooks.acting(who, action);
  const st = gs[who],
    x = seatX(who);
  if (inGate(who)) {
    combatTimeout(cb, 200);
    return;
  } // stepped through the Infernal Gate: off the field
  const agonies = effectsOf(st, 'agony');
  agonies.forEach(agony => {
    const bite = agony.dmg;
    if (agony.taper) agony.dmg = Math.max(1, agony.dmg - agony.taper); // a tapering curse eases every round, bitten or escaped
    if (st.hp <= 0 || !agonyBites(who, action, agony)) return;
    // The bite hits skeletons and wards first, like any tick (bypassWard on the effect lets it seep past)
    dmgSource = agony.from;
    if (!agony.bypassWard && (hasWard(st) || guardingFor(who).length))
      elemIncoming(who, bite, agony.elem || 'dark', agony.icon, '#9944cc', true);
    else elemFloatDmg(who, bite, agony.icon + ' ' + agony.name, '#9944cc');
    if (TICK_VFX[agony.id]) TICK_VFX[agony.id](x, wizMidY(x));
    else VFX.agony(x);
    dmgSource = who;
  });
  if (agonies.length && st.hp <= 0) {
    combatTimeout(cb, 700);
    return;
  } // Agony knocked them out before they could act
  if (action.controlled && action.cat !== 'pass')
    addFloat(x, bH * 0.24, '🎭 Turns on its own side!', '#ffcc66', 13);
  if (action.enthral) {
    showEnthral(who, action);
    if (action.outcome === 'enthralled') {
      anim(who, 'cast', 600);
      combatTimeout(cb, 1000);
      return;
    }
  }
  if (action.cat !== 'pass') veilPierced(who, action);
  if (action.cat === 'pass') {
    if (action.controlled) addFloat(x, bH * 0.33, '🎭 Stands idle, puppet-still', '#ffcc66', 12);
    else addFloat(x, bH * 0.33, '… Waits', '#aaaacc', 12);
    combatTimeout(cb, 500);
    return;
  }
  if (action.cat === 'meditate') {
    const n = Math.min(meditateGain(who), MAX_MANA - st.mana);
    st.mana += n;
    anim(who, 'cast', 600);
    vfxFountain(x, wizMidY(x), ['#7fb2ff', '#b8d4ff', '#ffffff'], 14, {
      spread: 0.35,
      min: 0.6,
      var: 1.4,
      w: 0.08,
      lift: -0.3,
      sz: 2.5,
      dec: 0.01
    });
    const drains = effectsOf(st, 'incomeDrain')
      .map(e => e.icon)
      .join('');
    addFloat(
      x,
      bH * 0.33,
      '🧘 Meditates' + (n > 0 ? ' +' + n + ' Mana' : '') + (drains ? ' · ' + drains + ' Drained' : ''),
      '#7fb2ff',
      13
    );
    if (calmFight() && seatTeam(who) === 'A' && calmFoe() && !gs[calmFoe()].riled)
      badgerSoothe(calmFoe(), BADGER_CALM.meditate, '🎶 You hum to it');
    // Candle: resting by the flame sets you alight, as warding does
    const candle = effectsOf(st, 'candle')[0];
    if (candle) {
      dmgSource = candle.from;
      elemFloatDmg(who, candle.dmg, '🕯️', '#ff6622');
      VFX.candle(x);
      dmgSource = who;
    }
    combatTimeout(cb, 700);
    return;
  }
  const sp = action.sig ? sigById(who, action.sig) : null;
  // A foe knocked out earlier in the round: the spell goes to another foe instead
  if (action.target && action.target !== who && gs[action.target].out) {
    const t = weakestFoe(who);
    if (t) action.target = t;
  }
  if (action.target && action.target !== who && needsTarget(who, action)) st.lastTarget = action.target;
  if (action.cat === 'phase') {
    addFloat(x, bH * 0.3, '🌀 Phase Shift', '#b8a0e8', 15);
    VFX.vanished(x);
    combatTimeout(cb, 700);
    return;
  }
  // Aimed into the Infernal Gate: it fizzles. A spell that hits every foe goes on to the ones still here.
  if (
    action.outcome === 'cast' &&
    needsTarget(who, action) &&
    action.target !== who &&
    inGate(action.target)
  ) {
    const rest = hitsAllFoes(who, action) ? targetableFoes(who) : [];
    if (rest.length) action.target = rest[0];
    else {
      addFloat(seatX(action.target), bH * 0.3, '🌀 Into the Gate — fizzles', '#ff7733', 14);
      anim(who, 'cast', 600);
      combatTimeout(cb, 700);
      return;
    }
  }
  // Aimed at a wizard who phased out: it misses and they gain what it cost. A Greater strike still hits
  // everyone else, and each phased foe gains their share of its cost.
  if (action.outcome === 'cast' && needsTarget(who, action) && action.target !== who) {
    if (hitsAllFoes(who, action)) {
      const all = foesOf(who),
        ph = all.filter(isPhased);
      ph.forEach(p => {
        addFloat(seatX(p), bH * 0.3, '💨 Phased!', '#b8a0e8', 14);
        phaseGain(p, Math.round((action.paid || 0) / all.length));
        phaseCaught(p);
      });
      if (ph.length === all.length) {
        anim(who, 'cast', 600);
        combatTimeout(cb, 700);
        return;
      }
    } else if (isPhased(action.target)) {
      addFloat(seatX(action.target), bH * 0.3, '💨 Phased!', '#b8a0e8', 14);
      phaseGain(action.target, action.paid || 0);
      phaseCaught(action.target);
      anim(who, 'cast', 600);
      combatTimeout(cb, 700);
      return;
    }
  }

  dmgSource = who;
  // Paid (or not) when the round began — see payForAction
  if (action.outcome === 'fizzle') {
    addFloat(x, bH * 0.33, 'Fizzled!', '#ff8844', 13);
    combatTimeout(cb, 700);
    return;
  }
  if (action.outcome === 'sapped') {
    addFloat(x, bH * 0.33, '💤 Nods off', '#9fb4ff', 13);
    combatTimeout(cb, 800);
    return;
  }
  if (action.outcome === 'silenced') {
    showSilenceBlock(x, bH * 0.33);
    combatTimeout(cb, 900);
    return;
  }
  if (action.outcome === 'risked') {
    showRiskBlock(x, bH * 0.33, action.riskId);
    combatTimeout(cb, 900);
    return;
  }
  if (action.outcome === 'nomana') {
    addFloat(x, bH * 0.33, 'Out of mana!', '#ff8844', 13);
    combatTimeout(cb, 700);
    return;
  }
  if (isSeal(action)) {
    executeSeal(who);
    combatTimeout(cb, 900);
    return;
  }
  anim(who, 'cast', 600);
  st.catCounts[action.cat] = (st.catCounts[action.cat] || 0) + 1; // what Spellbind binds, and what Enthral reads
  if (sp) {
    st.usedSig[sp.id] = true;
    const hpCost = sigAtTier(sp, action.tier).hpCost;
    if (hpCost) elemFloatDmg(who, hpCost, '🩸', '#ff4444');
  }

  if (calmFight() && seatTeam(who) === 'A' && badgerHears(who, action, cb)) return;
  if (action.minion != null) {
    const m = effectsOf(gs[action.target], 'minion').find(e => e.uid === action.minion);
    if (m) {
      executeAtMinion(who, action, m, sp, cb);
      return;
    }
    addFloat(
      seatX(action.target),
      bH * 0.36,
      'Already down — it goes for ' + seatCfg(action.target).name,
      '#cccccc',
      12
    );
    delete action.minion;
  }
  if (action.act) {
    executeAction(who, action, cb);
    return;
  }
  if (action.gift) {
    castGift(who, action);
    combatTimeout(cb, 900);
    return;
  }
  if (action.skin) {
    executeSkin(who, action);
    combatTimeout(cb, 900);
    return;
  }
  const isWard = sp ? sp.el.kind === 'ward' : action.cat === 'protect';
  const candle = effectsOf(st, 'candle')[0];
  if (isWard && candle) {
    dmgSource = candle.from;
    elemFloatDmg(who, candle.dmg, '🕯️', '#ff6622');
    VFX.candle(x);
    dmgSource = who;
  }

  if (sp) executeSignature(who, sp, action, cb);
  else executeWheel(who, action, cb);
}

function executeAction(who, action, cb) {
  if (action.vial) return throwVial(who, action, cb);
  const ph = physOf(who),
    x = seatX(who);
  if (action.taunt) tauntFoes(who);
  if (action.act === 'guard' && action.taunt) {
    combatTimeout(cb, 700);
    return;
  }
  if (action.act === 'guard') {
    // A stance for this round only: no bubble, no layer
    addFloat(
      x,
      bH * 0.3,
      action.line ? '🛡 Holds the line' : action.cover ? '🛡 Protects a friend' : '🛡 Guards',
      '#d8dde8',
      14
    );
    spawnParts(x, wizMidY(who), '#c8d0dc', 6);
    const st = gs[who];
    if (action.potion && st.potions > 0) {
      // a Stillmark potion, drunk behind his guard
      st.potions--;
      const g = gearOf(who) || {};
      addFloat(x, bH * 0.22, '🧪 Drinks a potion', '#88ffcc', 13);
      const h =
        (st.beltHeals && st.beltHeals.shift()) || st.potionHeal || g.potionHeal || HALLOW_GEAR.potionHeal;
      elemHeal(who, Math.round(st.maxHp * h), '🧪');
      if (st.onDrink)
        try {
          st.onDrink(h); // off their belt in Explore
        } catch (e) {}
      vfxFountain(x, wizMidY(who), ['#88ffcc', '#c8fff0'], 10);
    }
    if (action.manaDraught && st.manaDraughts > 0) {
      st.manaDraughts--;
      st.mana = Math.min(MAX_MANA, st.mana + MANA_DRAUGHT);
      addFloat(x, bH * 0.22, '🧪 +' + MANA_DRAUGHT + ' Mana', '#88aaff', 13);
      if (st.onMana)
        try {
          st.onMana();
        } catch (e) {}
      vfxFountain(x, wizMidY(who), ['#88aaff', '#d0dcff'], 10);
    }
    combatTimeout(cb, 600);
    return;
  }
  const tgt = action.target,
    ta = roundAct(tgt);
  if (action.act === 'grapple') {
    const caught = ta && ta.act === 'attack' && ta.target === who;
    if (caught) {
      addFloat(seatX(tgt), bH * 0.3, '🤼 The grapple fails', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (traitOf(tgt) === 'ranged') {
      addFloat(seatX(tgt), bH * 0.3, '🏹 Keeps his distance', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (traitOf(tgt) === 'reach') {
      addFloat(seatX(tgt), bH * 0.3, '🪓 Held off by the halberd', '#cccccc', 12);
      combatTimeout(cb, 700);
      return;
    }
    if (isVanished(tgt)) {
      addFloat(seatX(tgt), bH * 0.3, '👻 Grasps at nothing', '#b8a0e8', 12);
      combatTimeout(cb, 700);
      return;
    } // Vanish: nothing to hold
    const full = isGuarding(tgt) || fullGrip(who),
      hard = action.tech === 'takedown' ? TECHS.takedown.mult : 1,
      dmg = Math.max(
        1,
        Math.round(
          ph.atk * (full ? 1 : ACT_RULES.grappleOther) * (gs[who].stirred || 1) * hard * staggered(who)
        )
      );
    lunge(who, 0.2, () => {
      addFloat(
        seatX(tgt),
        bH * 0.3,
        full ? '🤼 Grappled through the guard!' : '🤼 Grappled',
        full ? '#ffd75a' : '#e8dcc0',
        14
      );
      elemIncoming(tgt, dmg, 'earth', '🤼', '#e8dcc0', true, null, true, 0, 'physical', true);
      if (action.tech === 'takedown') pinDown(who, tgt, true);
      spawnParts(seatX(tgt), wizMidY(tgt), '#c8a070', 8);
      venomHit(who, tgt, true);
    });
    combatTimeout(cb, 1000);
    return;
  }
  // Attack: a plain blow (Empower-style strike buffs still apply); harder into someone grappling you
  const intoGrapple = ta && ta.act === 'grapple' && ta.target === who;
  let power = Math.round(ph.atk * (intoGrapple ? ACT_RULES.attackVsGrapple : 1));
  if (action.over && action.stops) power = Math.round(power * perkAt(who, 'mult')); // Overwatch, someone came
  if (knows(who, 'bloodup') && belowHalf(who)) {
    power += BASICS.bloodup.atk;
    addFloat(seatX(who), bH * 0.42, BASICS.bloodup.icon + ' Blood up', '#ff9a8a', 12);
  }
  const tech = TECHS[action.tech];
  if (tech) power = Math.max(1, Math.round(power * tech.mult));
  if (action.tech === 'breaker' && magicOn(tgt)) {
    power = Math.round(power * tech.hit);
    addFloat(seatX(tgt), bH * 0.42, '✴ Spellbreaker', '#bfe6ff', 12);
  }
  if (action.tech === 'brace') addFloat(seatX(tgt), bH * 0.42, '🔱 Onto the point', '#ffd75a', 13);
  const weak = staggered(who);
  if (weak < 1) {
    power = Math.max(1, Math.round(power * weak));
    addFloat(seatX(who), bH * 0.36, '🔨 Staggered', '#c8c0b0', 12);
  }
  if (gs[who].stirred) power = Math.max(1, Math.round(power * gs[who].stirred)); // your badger's favourite element
  const tr = traitOf(who);
  if (tr === 'pack' && gs[tgt] && gs[tgt].hp < gs[tgt].maxHp / 2) {
    power = Math.round(power * FIGHTER_TRAITS.pack.mult);
    addFloat(seatX(tgt), bH * 0.42, '🐺 The pack smells blood', '#d8c8b8', 12);
  }
  if (tr === 'spine' && gs[who].bellowed) power += SPINE_KING.furyAtk;
  if (tr === 'swarm')
    power +=
      FIGHTER_TRAITS.swarm.per *
      PLAYERS.filter(w => w !== who && !gs[w].out && seatTeam(w) === seatTeam(who) && traitOf(w) === 'swarm')
        .length;
  if (intoGrapple) addFloat(seatX(tgt), bH * 0.36, '⚔️ Caught mid-grapple!', '#ffd75a', 13);
  const echo = seatCfg(who).echo;
  if (echo) {
    // An Echo's blow: an inner-ring strike of its element, with that element's own look
    executeWheel(who, { cat: 'damage', elem: echo, tier: 1, power, target: tgt }, cb);
    return;
  }
  if (traitOf(who) === 'ranged') {
    // An archer's shot: an arrow flies (it slips past a Guard, in strikeResolve)
    // (a second one, at another foe, for a Twin Shot or an Overwatch that stops two)
    const loose = tgt => {
      anim(who, 'cast', 500);
      spawnProj(
        seatX(who),
        wizMidY(who),
        seatX(tgt),
        wizMidY(tgt),
        'arrow',
        gearOf(who) && gearOf(who).unravel ? '#bfe6ff' : '#d8c8a0',
        () => {
          // Steady Aim: this one may find the gap (armourAgainst reads it)
          gs[who].keen = action.tech === 'aim' && !!armourOn(gs[tgt]) && _rng() < tech.gap;
          if (gs[who].keen) power = Math.round(power * tech.hit);
          if (gs[who].keen) addFloat(seatX(tgt), bH * 0.2, '🎯 Finds the gap', '#ffd75a', 13);
          const res = elemStrike(who, [tgt], {
            elem: 'earth',
            tier: 2,
            power,
            dmgKind: 'physical',
            ranged: true,
            name: 'Shot',
            mine: true,
            noRiders: true,
            vfx: c => {
              spawnParts(c.tx, c.ty, '#d8c8a0', 8);
            }
          });
          gs[who].keen = false;
          // Stillmark's enchanted bolts: a bolt that lands also unravels a magic ward
          const g = gearOf(who),
            r = res && res[0],
            hit = r && !r.miss ? r.tgt : null;
          if (g && g.unravel && hit && !gs[hit].out && hasWardOfKind(gs[hit], 'magic')) {
            addFloat(seatX(hit), bH * 0.34, '✴ Warded bolt', '#bfe6ff', 12);
            elemWardDispel(hit, 'arcane', g.unravel, 1);
          }
          if (hit) silenceStaffHit(who, hit);
          if (hit) blowLanded(who, hit);
          if (hit && action.tech === 'pin') pinDown(who, hit);
          if (hit && action.tech === 'suppress')
            techMark(who, hit, {
              id: 'suppressed',
              type: 'suppressed',
              name: 'Head down',
              icon: '🎯'
            });
        },
        { arc: 0.06 }
      );
    };
    loose(tgt);
    const second = (action.over || action.tech === 'twin') && action.also;
    if (second) combatTimeout(() => gs[second] && !gs[second].out && loose(second), 450);
    combatTimeout(cb, second ? 1550 : 1100);
    return;
  }
  // Forge-fists (`forgefist` buff, a forge mage's): every Attack that lands also burns for `fire` magic fire
  // damage, after the blow, on whoever the blow landed on (so a Guard, a dodge or Foresight that stops the blow
  // stops the fire too, and a ward stops the fire but not the blow)
  const forge = effectsOf(gs[who], 'forgefist')[0];
  lunge(who, 0.24, () => {
    const res = elemStrike(who, action.tech === 'cleave' && action.also ? [tgt, action.also] : [tgt], {
      elem: 'earth',
      tier: 2,
      power,
      dmgKind: 'physical',
      // from the second rank, or off a set spear, no counter reaches back
      melee: action.tech !== 'rank' && action.tech !== 'brace',
      crush: action.tech === 'crush',
      hafted: true,
      name: tech ? tech.name : 'Attack',
      mine: true,
      noRiders: true,
      vfx: c => {
        spawnParts(c.tx, c.ty, '#e8e8f0', 12);
        spawnParts(c.tx, c.ty, '#c8a070', 6);
      }
    });
    const r = res && res[0],
      hit = r && !r.miss ? r.tgt : null;
    if (hit) silenceStaffHit(who, hit);
    if (hit) venomHit(who, hit);
    if (hit) briarRootHit(who, hit);
    if (hit && action.tech === 'brace') offBalance(who, hit, TECHS.brace.open);
    if (hit && action.tech === 'bash') shieldBash(who, hit);
    if (hit) blowLanded(who, hit);
    if (hit && action.tech === 'stagger')
      techMark(who, hit, { id: 'stagger', type: 'stagger', name: 'Staggered', icon: '🔨' });
    if (hit && action.tech === 'harry' && (!seatCfg(hit).fighter || isSpelljack(hit)))
      techMark(who, hit, {
        id: 'harry',
        type: 'harry',
        name: 'Harried',
        icon: '🪶'
      });
    // whether or not it landed
    if (
      action.tech === 'retreat' &&
      standing(who) &&
      fieldHooks &&
      fieldHooks.slip &&
      fieldHooks.slip(who, tgt)
    )
      addFloat(x, bH * 0.36, '🗡 Steps back', '#d8dde8', 12);
    runedBladeHit(who, r);
    if (forge && hit && !isVanished(hit) && !gs[hit].out && gs[hit].hp > 0) {
      spawnParts(seatX(hit), wizMidY(hit), '#ff8a3a', 14);
      elemIncoming(hit, forge.fire, 'fire', '🔥', '#ff8a3a', false, null, true, 0, 'magic');
    }
  });
  combatTimeout(cb, 1000);
}
// Spellfist (Wil / Nell Ashby's, docs/companion-growth-design.md): one pick, a blow and a spell together. A punch for
// the caster's atk (physical: a Guard or a hide stops it, a ward doesn't) and, as it lands, a strike of the spell's
// element for its `power` (magic: a ward stops it, a Guard doesn't). In a field battle it reaches only a foe next
// to them (`melee`, reachOf in js/field_battle.js).
function executeSpellfist(who, sp, el, tgt, cb) {
  const e = elemById(el.elem || 'fire'),
    power = Math.round(physOf(who).atk * (el.fistMult || 1));
  gs[who].lastElem = el.elem;
  if (!simMode) addFloat(seatX(who), bH * 0.3, '👊 ' + sigName(sp), e.col, 14);
  lunge(who, 0.24, () => {
    elemStrike(who, [tgt], {
      elem: 'earth',
      tier: 2,
      power,
      dmgKind: 'physical',
      melee: true,
      name: sigName(sp),
      noRiders: true,
      vfx: c => {
        spawnParts(c.tx, c.ty, '#e8e8f0', 10);
      }
    });
    if (!gs[tgt] || gs[tgt].out || gs[tgt].hp <= 0) return;
    elemStrike(who, [tgt], {
      elem: el.elem,
      tier: el.tier,
      power: el.power,
      dmgKind: 'magic',
      name: sigName(sp),
      vfx: c => {
        spawnParts(c.tx, c.ty, e.col, 16);
        vfxRing(c.tx, c.ty, [e.col, '#ffffff'], 12);
      }
    });
  });
  combatTimeout(cb, 1100);
}
// Clemency's Tide (Wil / Nell Ashby's, learnt from their sister's Echo in The Slow Way): a Dispel-wheel
// ability that goes either way. On a friend (`action.ally`, or the caster) it washes off curses (as a
// Cleanse of its ring) and raises a Water ward; on a foe it's a Water strike that always leaves them
// Drenched and, on the battlescape, knocks them back a tile (fieldHooks.knock). Clemency's Echo rises
// beside the caster as it's cast (spawnClemency), so you can see it's her.
function isTide(who, action) {
  const sp = action && action.sig && sigById(who, action.sig);
  return !!(sp && sp.el.kind === 'tide');
}
function executeTide(who, sp, el, action, cb) {
  gs[who].lastElem = 'water';
  if (!simMode) addFloat(seatX(who), bH * 0.3, '🌊 ' + sigName(sp), '#7fd8ff', 14);
  const friend = action.ally && gs[action.ally] && !gs[action.ally].out ? action.ally : null;
  spawnClemency(who, friend || action.target, () => {
    if (friend) {
      elemCleanse(friend, el.tier >= 3, el.tier);
      raiseWard(friend, 'water', el.ward, 0, false, sp.id);
      vfxFountain(seatX(friend), wizMidY(friend), ['#7fd8ff', '#e8fbff'], 12);
      combatTimeout(cb, 700);
      return;
    }
    const tgt = action.target;
    if (!gs[tgt] || gs[tgt].out) {
      combatTimeout(cb, 500);
      return;
    }
    const dmg = previewStrikeDmg(who, 'water', el.power);
    spawnWave(who, tgt, dmg, () => {
      elemStrike(who, [tgt], { elem: 'water', tier: el.tier, power: el.power, name: sigName(sp) });
      const ts = gs[tgt];
      if (ts && !ts.out && ts.hp > 0) {
        if (!effectsOf(ts, 'drenched').length)
          addEffect(
            tgt,
            {
              id: 'drenched',
              type: 'drenched',
              kind: 'curse',
              name: 'Drenched',
              icon: '💧',
              rounds: DRENCH.rounds
            },
            who
          );
        if (fieldHooks && fieldHooks.knock) fieldHooks.knock(who, tgt);
      }
      combatTimeout(cb, 600);
    });
  });
}
// Clemency's Echo, a girl of water in a gown, rises out of a pool beside the caster, lifts her hands
// towards whoever the tide is for, then sinks back into it. `cb` fires as she lifts her hands.
const CLEMENCY_IMG = new Image();
CLEMENCY_IMG.src = 'sprites/echoes/clemency.png';
const CLEM_RISE_MS = 650,
  CLEM_HOLD_MS = 500,
  CLEM_FADE_MS = 700;
function spawnClemency(who, toward, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.tideFx = gs.tideFx || [];
  const h = wizSize(who) * 0.95,
    x0 = seatX(who),
    feet = wizFeetY(),
    tx = toward != null && toward !== who ? seatX(toward) : x0 + 1,
    dir = tx >= x0 ? 1 : -1;
  anim(who, 'cast', CLEM_RISE_MS + CLEM_HOLD_MS);
  gs.tideFx.push({ x: x0 + dir * h * 0.42, feet, h, dir, start: Date.now(), cb, fired: false });
}
function tickTideFx() {
  const now = Date.now(),
    life = CLEM_RISE_MS + CLEM_HOLD_MS + CLEM_FADE_MS;
  gs.tideFx = (gs.tideFx || []).filter(f => !f.fired || now - f.start < life);
  gs.tideFx.forEach(f => {
    const age = now - f.start;
    if (!f.fired && age >= CLEM_RISE_MS) {
      f.fired = true;
      if (f.cb) f.cb();
    }
    const rise = Math.min(1, age / CLEM_RISE_MS),
      fade =
        age > CLEM_RISE_MS + CLEM_HOLD_MS
          ? Math.min(1, (age - CLEM_RISE_MS - CLEM_HOLD_MS) / CLEM_FADE_MS)
          : 0,
      a = Math.max(0, Math.min(1, rise * 1.4) * (1 - fade)),
      pool = f.h * 0.38;
    bx.save();
    // the pool she rises from
    bx.globalAlpha = 0.55 * (1 - fade);
    const g = bx.createRadialGradient(f.x, f.feet, 2, f.x, f.feet, pool);
    g.addColorStop(0, 'rgba(190,240,255,0.9)');
    g.addColorStop(1, 'rgba(60,150,220,0)');
    bx.fillStyle = g;
    bx.beginPath();
    bx.ellipse(f.x, f.feet, pool, pool * 0.28, 0, 0, Math.PI * 2);
    bx.fill();
    // ripples
    bx.strokeStyle = 'rgba(200,245,255,0.7)';
    bx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const k = ((age / 900 + i * 0.5) % 1) * (1 - fade);
      bx.globalAlpha = 0.6 * (1 - k) * (1 - fade);
      bx.beginPath();
      bx.ellipse(f.x, f.feet, pool * (0.4 + k), pool * (0.4 + k) * 0.28, 0, 0, Math.PI * 2);
      bx.stroke();
    }
    // Clemency: risen to her full height, then sinking back as she fades
    const shown = f.h * (fade ? 1 - fade * 0.6 : rise),
      top = f.feet - shown;
    bx.globalAlpha = a * 0.92;
    bx.beginPath();
    bx.rect(f.x - f.h, top - 4, f.h * 2, shown + 4);
    bx.clip();
    if (CLEMENCY_IMG.complete && CLEMENCY_IMG.naturalWidth) {
      const w = (f.h * CLEMENCY_IMG.naturalWidth) / CLEMENCY_IMG.naturalHeight;
      bx.translate(f.x, 0);
      bx.scale(f.dir, 1);
      bx.drawImage(CLEMENCY_IMG, -w / 2, top, w, f.h);
    } else {
      bx.fillStyle = 'rgba(140,215,255,0.8)';
      bx.beginPath();
      bx.ellipse(f.x, f.feet - shown / 2, f.h * 0.16, shown / 2, 0, 0, Math.PI * 2);
      bx.fill();
    }
    bx.restore();
    // drips falling from her as she rises
    if (!fade && Math.random() < 0.4)
      spawnParts(f.x + (Math.random() - 0.5) * f.h * 0.3, top + Math.random() * shown, '#9fe4ff', 1);
  });
}
function executeWheel(who, action, cb) {
  const st = gs[who],
    x = seatX(who),
    y = wizMidY(who);
  const cat = ELEM_CATS[action.cat],
    el = elemById(action.elem);
  const power = action.power || cat.power[action.tier - 1]; // action.power: an Echo's blow
  if (action.cat === 'protect') {
    const ally = protectTarget(who, action);
    raiseWard(ally, action.elem, power, 0);
    anim(ally, 'shield', 700);
    combatTimeout(cb, 900);
    return;
  }
  if (action.self) {
    elemCleanse(who, false, action.tier);
    combatTimeout(cb, 800);
    return;
  }
  const tgt = action.target,
    tx = seatX(tgt);
  if (action.cat === 'damage') st.lastElem = action.elem;
  const tgts = action.cat === 'damage' ? strikeTargets(who, action) : [tgt];
  if (action.cat === 'damage' && action.elem === 'arcane') {
    elemStrikeVolley(who, tgts, { elem: action.elem, tier: action.tier, power }, () =>
      combatTimeout(cb, 600)
    );
    return;
  }
  const land = () => {
    if (action.cat === 'dispel') elemDispelHit(tgt, action.elem, power, action.tier);
    else elemStrike(who, tgts, { elem: action.elem, tier: action.tier, power });
    combatTimeout(cb, 600);
  };
  if (action.cat === 'damage' && action.elem === 'fire') {
    // Fire Strike: a fireball swells in the caster's hands (bigger for more damage), then flies
    const dmg = previewStrikeDmg(who, 'fire', power);
    tgts.slice(1).forEach(t => spawnFireball(who, t, dmg, () => {}));
    spawnFireball(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'earth') {
    // Physical Strike: a boulder forms above the caster (bigger for more damage), then drops on the target
    const dmg = previewStrikeDmg(who, 'earth', power);
    tgts.slice(1).forEach(t => spawnBoulder(who, t, dmg, () => {}));
    spawnBoulder(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'ice') {
    // Ice Strike: crystals freeze over each target (bigger for more damage), then shatter
    const dmg = previewStrikeDmg(who, 'ice', power);
    tgts.slice(1).forEach(t => spawnIceCrystals(who, t, dmg, () => {}));
    spawnIceCrystals(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'lightning') {
    // Lightning Strike: a storm swirls up over each target (bigger for more damage), then a bolt
    // discharges into them, as thick and forked as the damage is high
    const dmg = previewStrikeDmg(who, 'lightning', power);
    tgts.slice(1).forEach(t => spawnStormCloud(who, t, dmg, () => {}));
    spawnStormCloud(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && (action.elem === 'air' || action.elem === 'water')) {
    // Air Strike: a cyclone around each target; Water Strike: a wave that crashes over them
    const dmg = previewStrikeDmg(who, action.elem, power),
      fx = action.elem === 'air' ? spawnCyclone : spawnWave;
    tgts.slice(1).forEach(t => fx(who, t, dmg, () => {}));
    fx(who, tgt, dmg, land);
    return;
  }
  if (action.cat === 'damage' && action.elem === 'dark') {
    // Dark Strike: no projectile — a ritual circle of runes spins around each target, stops,
    // glows and burns out, and the damage lands as it burns
    const big = previewStrikeDmg(who, 'dark', power) >= 20;
    tgts.slice(1).forEach(t => spawnDarkRitual(who, t, big, () => {}));
    spawnDarkRitual(who, tgt, big, land);
    return;
  }
  fanOut(who, tgts, ELEM_PROJ[action.elem], el.col);
  spawnProj(
    ...castFrom(who, x, y),
    tx,
    wizMidY(tx),
    action.cat === 'dispel' ? 'dispel' : ELEM_PROJ[action.elem],
    el.col,
    land
  );
}

function executeSignature(who, sp, action, cb) {
  const st = gs[who],
    x = seatX(who),
    y = wizMidY(who),
    el = sigAtTier(sp, action.tier);
  const tgt = action.target,
    ts = gs[tgt],
    tx = seatX(tgt);
  const e = elemById(el.elem || 'arcane');
  const fx = SPELL_VFX[sp.id] || {},
    ctx = vfxCtx(who, tgt);
  const effect = overrides =>
    Object.assign({ id: sp.id, name: sigName(sp), icon: sigIcon(sp), tier: el.tier }, el.effect, overrides);
  if (el.spellfist) {
    executeSpellfist(who, sp, el, tgt, cb);
    return;
  }
  if (el.kind === 'tide') {
    executeTide(who, sp, el, action, cb);
    return;
  }
  if (el.kind === 'strike') {
    st.lastElem = el.elem;
    let power = el.power || 0;
    if (el.variance) power = el.variance[0] + Math.round(_rng() * (el.variance[1] - el.variance[0]));
    const tgts = strikeTargets(who, action);
    const blades = countMinions(st, 'blade');
    if (el.perBlade) {
      power = el.perBlade * blades;
      removeEffects(
        who,
        effectsOf(st, 'minion').filter(m => m.minion === 'blade'),
        'Launched'
      );
    }
    const d = fx.delivery;
    // Arcane strikes fly as an orb volley that deals the damage in ARCANE_ORB_DMG-point hits
    if (el.elem === 'arcane' && !d) {
      elemStrikeVolley(
        who,
        tgts,
        Object.assign({}, el, { power, name: sigName(sp), vfx: fx.hit, siphon: fx.siphon }),
        () => combatTimeout(cb, 600)
      );
      return;
    }
    // Dark strikes are a ritual circle of runes around each target, not a projectile
    const ritual = el.elem === 'dark' && !d;
    // A fireball in the spell's own colours (Frederick): swells in his hand, sized by the damage, then flies
    const ball = d && d.fireball;
    if (!ritual && !ball) fanOut(who, tgts, ELEM_PROJ[el.elem], e.col);
    // A volley's own per-projectile effects stand in for the default impact burst
    const vfx = fx.hit || (d && d.volley ? () => {} : null);
    const land = () => {
      elemStrike(who, tgts, Object.assign({}, el, { power, name: sigName(sp), vfx, siphon: fx.siphon }));
      combatTimeout(cb, 600);
    };
    if (d === 'lunge') {
      lunge(who, 0.12, land);
      return;
    }
    if (ball) {
      const dmg = previewStrikeDmg(who, el.elem, power);
      tgts.slice(1).forEach(t => spawnFireball(who, t, dmg, () => {}, d.fireball));
      spawnFireball(who, tgt, dmg, land, d.fireball);
      return;
    }
    if (d && d.volley) {
      const n = Math.max(1, d.volley === 'blades' ? blades : d.volley);
      if (fx.pre) fx.pre(ctx);
      let i = 0;
      const fire = () => {
        const yOff = bH * [-0.04, 0, 0.04][i % 3];
        spawnProj(x, y + yOff, tx, wizMidY(tx) + yOff, d.proj || ELEM_PROJ[el.elem], d.col || e.col, () => {
          if (fx.each) fx.each(Object.assign({}, ctx, { y: y + yOff }));
          if (++i < n) combatTimeout(fire, d.gap);
          else land();
        });
      };
      fire();
      return;
    }
    if (ritual) {
      const big = previewStrikeDmg(who, 'dark', power) >= 20;
      tgts.slice(1).forEach(t => spawnDarkRitual(who, t, big, () => {}));
      spawnDarkRitual(who, tgt, big, land);
      return;
    }
    spawnProj(...castFrom(who, x, y), tx, wizMidY(tx), ELEM_PROJ[el.elem], e.col, land);
    return;
  }
  const ally = protectTarget(who, action),
    as = gs[ally],
    actx = ally === who ? ctx : vfxCtx(ally, ally);
  if (el.kind === 'ward') {
    let power = el.power;
    if (el.perSkeleton) power += el.perSkeleton * countMinions(st, 'skeleton');
    raiseWard(ally, el.elem, power, el.retaliate || 0, false, sp.id);
    if (fx.self) fx.self(actx);
    else anim(ally, 'shield', 700);
    if (el.standBy && ally !== who) {
      // Stand By Me: the caster also guards them this round (blows at them are blocked and riposted)
      (gs.standBy = gs.standBy || {})[ally] = who;
      if (!simMode) {
        addFloat(seatX(who), bH * 0.3, '🤝 ' + sigName(sp), '#ffd75a', 14);
        spawnParts(seatX(ally), wizMidY(ally), '#ffd75a', 10);
      }
    }
    if (el.rewind) {
      const back = Math.min(el.rewind, as.lastRoundLoss || 0);
      if (back > 0) elemHeal(ally, back, '⏪');
    }
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'buff' && el.effect.type === 'gate') {
    if (fx.self) fx.self(ctx);
    enterGate(who);
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'buff') {
    const mine = el.effect.type === 'minion'; // minions always serve their owner
    // a lasting spell: its caster pays SPELL_UPKEEP for it at every round end (spellUpkeep)
    addEffect(mine ? who : ally, effect({ kind: el.effect.kind || 'buff', upkeep: true }), who);
    // A buff that also raises a light ward (Blink) — never replaces a stronger ward already up
    if (el.ward && !(hasWard(as) && as.shieldHp >= el.ward)) {
      raiseWard(ally, el.elem, el.ward, 0, true, sp.id);
    }
    // A buff that holds up a ward already standing (Ward): it lasts longer
    if (ELEM_WARD_ROUNDS && el.effect.extend && hasWard(as)) {
      as.shield += el.effect.extend;
      addFloat(
        seatX(ally),
        bH * 0.34,
        '🛡 Ward +' + el.effect.extend + ' round' + (el.effect.extend > 1 ? 's' : ''),
        wardCol(as),
        12
      );
    }
    if (fx.self) fx.self(mine ? ctx : actx);
    else {
      vfxPhaseIn(seatX(mine ? who : ally), wizMidY(mine ? who : ally), [e.col], 14);
      anim(mine ? who : ally, 'shield', 700);
    }
    combatTimeout(cb, 900);
    return;
  }
  if (el.kind === 'curse') {
    // `holds` 2 (Ysbail's Strangleroot): it goes on to someone else on their side, standing next to them on the
    // battlescape (keep apart!), or anyone in a duel
    if (el.holds > 1 && !action.second) {
      const near = fieldHooks && fieldHooks.near,
        o = foesOf(who).find(w => w !== tgt && !gs[w].out && gs[w].hp > 0 && (!near || near(tgt, w))),
        done = cb;
      if (o)
        cb = () => executeSignature(who, sp, Object.assign({}, action, { target: o, second: true }), done);
    }
    spawnProj(...castFrom(who, x, y), tx, wizMidY(tx), ELEM_PROJ[el.elem || 'arcane'], e.col, () => {
      if (VANISH_STOPS_CURSES && isVanished(tgt)) {
        if (!simMode) {
          addFloat(tx, bH * 0.3, '👻 ' + sigName(sp) + ' finds nothing', '#b8a0e8', 13);
          VFX.vanished(tx);
        }
        combatTimeout(cb, 700);
        return;
      }
      if (el.chance != null && _rng() > el.chance) {
        addFloat(tx, bH * 0.3, sigIcon(sp) + ' Resisted', '#cccccc', 12);
        VFX.resisted(tx);
      } else if (knows(tgt, 'headstrong') && _rng() < BASICS.headstrong.pct) {
        addFloat(tx, bH * 0.3, BASICS.headstrong.icon + ' Headstrong!', '#ffd75a', 13);
        VFX.resisted(tx);
      } else if (el.effect.type === 'control' && _rng() < mageSightOf(tgt)) {
        // Siren's Song: a magical being may see through it, as through her Veil (mage sight)
        addFloat(tx, bH * 0.3, '👁 Sees through ' + sigName(sp), '#9fe8e0', 12);
        VFX.resisted(tx);
      } else {
        // a lasting spell: its caster keeps it up (spellUpkeep); Control lasts a turn and needs none
        const eff = effect({ kind: 'curse', upkeep: el.effect.type !== 'control' });
        if (!eff.elem) eff.elem = el.elem; // a curse's ticks meet wards as its element
        if (eff.type === 'spellbind') {
          eff.cat = mostUsedCat(ts);
          eff.name += ' ' + ELEM_CATS[eff.cat].icon;
        }
        if (eff.type === 'enthral') eff.call = action.call || 'damage';
        if (addEffect(tgt, eff, who)) {
          if (fx.hit) fx.hit(ctx);
          else spawnParts(tx, wizMidY(tx), e.col, 16);
          // `also`: more effects that land with this curse (Drown: water damage and a silence), each its own id
          for (const x of el.also || [])
            addEffect(
              tgt,
              Object.assign({ name: sigName(sp), icon: sigIcon(sp), tier: el.tier, elem: el.elem }, x, {
                id: sp.id + '-' + x.type,
                kind: 'curse',
                tied: sp.id // goes when the curse it came with goes (its upkeep is the curse's)
              }),
              who
            );
        }
      }
      if (el.drainNow) {
        const d = Math.min(ts.mana, el.drainNow);
        ts.mana -= d;
        if (d) addFloat(tx, bH * 0.42, '−' + d + ' Mana', '#88aaff', 12);
      }
      // A curse is a weak dispel too: it wears at the foe's ward (never strips buffs)
      // Warding stops that wear too, and isn't used up by it
      if (hasWardOfKind(ts, 'magic') && !effectsOf(ts, 'warding').length)
        elemWardDispel(tgt, el.elem, Math.round(ELEM_CATS.dispel.power[action.tier - 1] * ELEM_CURSE_DISPEL));
      combatTimeout(cb, 700);
    });
    return;
  }
  // Instants
  const a = el.action;
  if (a.type === 'heal') elemHeal(ally, a.amt);
  else if (a.type === 'bloodpact') {
    st.mana = Math.min(MAX_MANA, st.mana + a.mana);
    addFloat(x, bH * 0.3, '+' + a.mana + ' Mana', '#88aaff', 13);
  } else if (a.type === 'cleanse') {
    elemCleanse(who, true);
    if (a.heal) elemHeal(who, a.heal);
  } else if (a.type === 'rewind') {
    elemHeal(who, Math.min(a.max, st.lastRoundLoss || 0), '⏪');
    if (!st.lastRoundLoss) addFloat(x, bH * 0.3, '⏪ Nothing to undo', '#cccccc', 12);
  } else if (a.type === 'siphon') {
    // A quick siphon already stole as the round began (quickSteal); this only shows it
    const n = action.stolen != null ? action.stolen : Math.min(ts.mana, a.amt);
    if (action.stolen == null) {
      ts.mana -= n;
      st.mana = Math.min(MAX_MANA, st.mana + n);
    }
    addFloat(tx, bH * 0.42, '🌀 −' + n + ' Mana', '#88aaff', 12);
    addFloat(x, bH * 0.42, '+' + n + ' Mana', '#88aaff', 12);
  } else if (a.type === 'tonic') {
    // Volatile Tonic reads the drinker: hurt (below TONIC_HURT of max HP) it heals, healthy it empowers
    ctx.healed = as.hp < as.maxHp * TONIC_HURT;
    if (ctx.healed) elemHeal(ally, a.heal, '⚗️');
    else
      addEffect(
        ally,
        {
          id: sp.id,
          type: 'empower',
          kind: 'buff',
          name: 'Empowered',
          icon: '💪',
          mult: a.mult,
          rounds: null
        },
        who
      );
  }
  if (fx.self) fx.self(['heal', 'tonic'].includes(a.type) ? actx : ctx);
  else {
    spawnParts(x, y, e.col, 12);
    anim(who, 'cast', 700);
  }
  combatTimeout(cb, 900);
}

// A ward's bubble and its block / shatter sparks take its element's colour
function wardCol(st) {
  return st.shieldType ? elemById(st.shieldType).col : '#4af0ff';
}
// Layered wards (WARD_RULES.layers): the outer layer is shield / shieldHp / shieldType / wardRetaliate /
// wardSig, exactly as a single ward always was, so every check of "the ward" reads the one you'd hit.
// The layers beneath wait in st.wardInner (innermost first) and step out when the outer one falls.
function wardLayers(st) {
  return hasWard(st) ? 1 + (st.wardInner || []).length : 0;
}
function wardTotal(st) {
  return hasWard(st) ? st.shieldHp + (st.wardInner || []).reduce((a, l) => a + l.hp, 0) : 0;
}
// A ward raised by a signature with holdWear (Durin's Bedrock) doesn't wear at round end; topping it up
// with a plain ward of its element keeps the signature, and the hold
const _holdWear = {};
function sigHoldsWear(id) {
  if (!id) return false;
  if (_holdWear[id] == null)
    _holdWear[id] = Object.values(CHAR_DEFS).some(c =>
      (c.spells || []).some(s => s.id === id && s.el && s.el.holdWear)
    );
  return _holdWear[id];
}
function setOuterWard(st, l) {
  st.shield = ELEM_WARD_ROUNDS || 1; // with no timer, shield just marks a ward as up
  st.shieldHp = l.hp;
  st.shieldType = l.type;
  st.wardRetaliate = l.retaliate || 0;
  st.wardSig = l.sig || null;
  st.wardSealed = !!l.sealed;
  st.wardTop = l.top || l.hp; // wardTop: what it was raised with (a Water ward's tide)
}
// Takes the outer layer off; the next one in steps out. Returns that layer, or null if none was left.
function clearOuterWard(st) {
  st.shield = 0;
  st.shieldHp = 0;
  st.shieldType = null;
  st.wardRetaliate = 0;
  st.wardSig = null;
  st.wardSealed = false;
  const next = st.wardInner && st.wardInner.pop();
  if (next) setOuterWard(st, next);
  return next || null;
}
function clearAllWards(st) {
  st.wardInner = [];
  clearOuterWard(st);
}
// e.g. "35" or "🔒35 ‹🔥20›" — the outer ward's HP, then each layer beneath it (🔒: sealed)
function wardLabel(st) {
  // (word joiners keep each layer's label from wrapping in the middle)
  const J = '\u2060';
  return (
    (st.wardSealed ? '🔒' + J : '') +
    st.shieldHp +
    (st.wardInner || [])
      .slice()
      .reverse()
      .map(l => ' ‹' + J + (l.sealed ? '🔒' + J : '') + elemById(l.type).icon + J + l.hp + J + '›')
      .join('')
  );
}
function wardSealCount(st) {
  return hasWard(st) ? (st.wardSealed ? 1 : 0) + (st.wardInner || []).filter(l => l.sealed).length : 0;
}
function sealCost(who) {
  return Math.max(0, SEAL.cost + (seatCfg(who).sealCostMod || 0));
}
// Is there a ward to seal? (sealAll: any unsealed layer)
function sealTargetable(who) {
  const st = gs[who];
  if (!WARD_RULES.seals || !hasWard(st) || wardKind(st.shieldType) !== 'magic') return false; // a Guard can't be sealed
  if (WARD_RULES.stackSeal === false && wardLayers(st) > 1) return false; // a stack can't be sealed
  return !st.wardSealed || (!!seatCfg(who).sealAll && (st.wardInner || []).some(l => !l.sealed));
}
function isSeal(action) {
  return action.cat === 'protect' && !!action.self;
}
function canSeal(who) {
  return (
    !catUnlearnt(who, 'protect') &&
    sealTargetable(who) &&
    !!sealSlot(who) &&
    !catLocked(who, 'protect') &&
    !hasFreeSpell(who) &&
    gs[who].mana >= sealCost(who)
  );
}
// Draws the seal: a slowly turning ring of gold Arcana glyphs around a ward (scale: that layer's size)
const SEAL_GLYPHS = ['⊕', 'θ', 'Φ', '∞', 'Ω', '✸'];
function drawWardSeal(x, y, sz, scale, fade, t) {
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  const R = sz * 0.75 * scale,
    cy = y - sz * 0.5,
    a0 = spinAngle(t, 24000),
    pulse = 0.7 + 0.3 * Math.sin(t / 500);
  bx.globalAlpha = fade * 0.55 * pulse;
  bx.strokeStyle = '#ffd75a';
  bx.lineWidth = 1.2;
  bx.shadowColor = '#ffcc44';
  bx.shadowBlur = 8;
  bx.beginPath();
  bx.arc(x, cy, R, 0, Math.PI * 2);
  bx.stroke();
  bx.globalAlpha = fade * pulse;
  bx.fillStyle = '#ffe9a8';
  bx.font = `bold ${Math.round(sz * 0.11 * Math.max(0.7, scale))}px serif`;
  bx.textAlign = 'center';
  bx.textBaseline = 'middle';
  SEAL_GLYPHS.forEach((g, i) => {
    const a = a0 + (i / SEAL_GLYPHS.length) * Math.PI * 2;
    bx.fillText(g, x + Math.cos(a) * R, cy + Math.sin(a) * R);
  });
  bx.restore();
}
// Topping up (WARD_RULES.boost): +the cast's HP, up to boostCap × it, never below what's there
function wardBoostTo(hp, power) {
  return Math.max(hp, Math.min(hp + power, Math.round(power * WARD_RULES.boostCap)));
}
// noBoost: a buff's light side-ward (Blink) never tops up or layers, only raises (or replaces) the outer one
// sig: a signature ward's id (its twist: Flame Shield, Stonehide, …), set on whichever layer it lands on
function raiseWard(who, elem, power, retaliate, noBoost, sig) {
  const st = gs[who],
    el = elemById(elem),
    ws = st.wardStats,
    x = seatX(who);
  const inner = (st.wardInner || []).find(l => l.type === elem);
  if (!noBoost && WARD_RULES.boost && hasWard(st) && (st.shieldType === elem || inner)) {
    // Boost: the ward keeps its signature twist unless this recast brings its own
    const l = st.shieldType === elem ? null : inner,
      was = l ? l.hp : st.shieldHp,
      now = wardBoostTo(was, power);
    if (l) {
      l.hp = now;
      l.top = Math.max(l.top || 0, now);
      l.retaliate = Math.max(l.retaliate || 0, retaliate || 0);
      if (sig) l.sig = sig;
    } else {
      st.shieldHp = now;
      st.wardTop = Math.max(st.wardTop || 0, now);
      st.wardRetaliate = Math.max(st.wardRetaliate || 0, retaliate || 0);
      if (sig) st.wardSig = sig;
    }
    ws.boosted++;
    ws.peak = Math.max(ws.peak, wardTotal(st));
    addFloat(
      x,
      bH * 0.28,
      '🛡 ' + el.name + ' Ward +' + (now - was) + ' → ' + now + (l ? ' (beneath)' : ''),
      el.col,
      14
    );
    VFX.wardRaise(x, el.col);
    return;
  }
  // A ward in a new element goes on over the one already up, while there's room for another layer;
  // otherwise it replaces the outer layer
  const over =
    !noBoost && WARD_RULES.layers > 1 && hasWard(st) && layersOfKind(st, 'magic') < WARD_RULES.layers;
  // stackSeal false: a stack can't hold a seal, so a layer over a sealed ward breaks the seal
  if (over) {
    st.wardInner.push({
      hp: st.shieldHp,
      type: st.shieldType,
      retaliate: st.wardRetaliate,
      sig: st.wardSig,
      sealed: st.wardSealed && WARD_RULES.stackSeal !== false,
      top: st.wardTop
    });
    ws.layered++;
  }
  const under = over && elemById(st.wardInner[st.wardInner.length - 1].type);
  setOuterWard(st, { hp: power, type: elem, retaliate, sig });
  ws.raised++;
  ws.peak = Math.max(ws.peak, wardTotal(st));
  addFloat(
    x,
    bH * 0.28,
    '🛡 ' + el.name + ' Ward ' + power + (under ? ' over ' + under.icon : ''),
    el.col,
    14
  );
  VFX.wardRaise(x, el.col);
}
// unravel: a dispel took it down, so it comes apart in spiralling threads instead of shattering
// With layers, the next ward in steps out (the bubble beneath takes over)
function breakWard(st, x, unravel) {
  const col = wardCol(st);
  const next = clearOuterWard(st);
  addFloat(x, bH * 0.24, unravel ? '🛡 UNRAVELLED!' : '🛡 SHATTERED!', col, 18);
  (unravel ? VFX.wardUnravelled : VFX.wardShatter)(x, col);
  if (next) {
    const el = elemById(next.type);
    addFloat(x, bH * 0.16, '🛡 ' + el.icon + ' ' + el.name + ' ward beneath holds ' + next.hp, el.col, 13);
  }
}
// Cleanse Self comes in the wheel's three rings, like the tabletop Cleanse: the inner ring clears 1
// curse, the middle 2, the outer every one (CLEANSE_COUNT), for that ring's Dispel cost. The worst go
// first (CURSE_HARM; ties: the newest). all: Mary's Purge clears every one.
const CLEANSE_COUNT = [1, 2, Infinity];
const CURSE_HARM = {
  agony: 5,
  dot: 4,
  silence: 4,
  incomeDrain: 3,
  vuln: 3,
  spellbind: 3,
  tithe: 2,
  candle: 2,
  bewitch: 2,
  risk: 1,
  lock: 1,
  drenched: 1,
  enthral: 0
};
function cursesWorstFirst(st) {
  const c = cursesOf(st);
  return c
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (CURSE_HARM[b.e.type] || 1) - (CURSE_HARM[a.e.type] || 1) || b.i - a.i)
    .map(x => x.e);
}
function elemCleanse(who, all, tier) {
  const st = gs[who],
    curses = all ? cursesOf(st) : cursesWorstFirst(st).slice(0, CLEANSE_COUNT[(tier || 1) - 1]);
  if (curses.length) removeEffects(who, curses, '✦ Cleansed');
  else addFloat(seatX(who), bH * 0.28, '✦ Nothing to cleanse', '#ffaaff', 13);
  VFX.cleanse(seatX(who));
  anim(who, 'shield', 700);
}

// A ward takes the hit first; strip enchantments only when there's no ward to protect them
// Layers: a Greater dispel (tier ELEM_DISPEL_ALL_TIER) that breaks a layer carries what's left of its
// power into the next one, and if it breaks the last with power to spare it strips every buff too.
// A lesser dispel stops at the layer it breaks.
function stackGuarded(st) {
  return !!WARD_RULES.stackGuard && wardLayers(st) > 1;
}
function elemWardDispel(tgt, elem, power, tier) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  ts.thornsCut = gs.round; // Ysbail's briar doesn't grow back this round (briarRegrow)
  const through = WARD_RULES.layers > 1 && tier >= ELEM_DISPEL_ALL_TIER,
    stack = layersOfKind(ts, 'magic');
  // Stack Guard: a stack of two or more layers turns aside anything but a Greater dispel (curses too)
  if (stackGuarded(ts) && !(tier >= ELEM_DISPEL_ALL_TIER)) {
    addFloat(tx, bH * 0.3, '🛡 The stack holds', '#ffd75a', 14);
    VFX.wardUnravel(tx, wardCol(ts));
    return;
  }
  // A dispel unravels magic wards only: a Guard is no spell (only a Grapple breaks it)
  while (power > 0) {
    const li = wardLayerOfKind(ts, 'magic');
    if (li == null) break;
    const L = layerAt(ts, li),
      col = elemById(L.type).col;
    // A seal takes the dispel; only a Greater one goes on to hit the ward behind it
    if (L.sealed) {
      const soak = WARD_RULES.sealSoak || 0;
      if (power < soak) {
        addFloat(tx, bH * 0.3, '🔒 The seal holds', '#ffd75a', 14);
        VFX.wardUnravel(tx, '#ffd75a');
        return;
      }
      L.sealed = false;
      ts.wardStats.sealsBroken++;
      addFloat(tx, bH * 0.3, '🔒 SEAL BROKEN', '#ffd75a', 15);
      VFX.wardUnravel(tx, '#ffd75a');
      if (WARD_RULES.sealBlocks || !(tier >= ELEM_DISPEL_ALL_TIER)) return; // (curses hitting a ward pass no tier)
      power -= soak;
      if (power <= 0) return;
    }
    const match = L.type === opposedElem(elem),
      mult =
        (match ? (WARD_RULES.dispelMatch ?? 2) : 1) *
        (layersOfKind(ts, 'magic') > 1 && WARD_RULES.stackDispel !== false ? (WARD_RULES.stackTake ?? 1) : 1); // a dispel of the ward's opposite element counts extra; a stack resists
    const dmg = power * mult,
      had = L.hp;
    L.hp = had - dmg;
    addFloat(
      tx,
      bH * 0.3,
      '✦ −' + Math.min(dmg, had) + ' ward' + (match ? ' (opposed!)' : ''),
      '#ffaaff',
      14
    );
    if (L.hp > 0) {
      VFX.wardUnravel(tx, col);
      return;
    }
    dropLayer(ts, li, tx, true);
    if (!through) return;
    power = Math.floor((dmg - had) / mult); // what's left, back in plain power
  }
  if (through && power > 0 && stack > 1 && WARD_RULES.dispelStrips) {
    const buffs = buffsOf(ts);
    if (buffs.length) removeEffects(tgt, buffs, '✦ Dispelled');
  }
}
// Vanish is a seal: a dispel at a Vanished wizard only strips the Vanish.
// Vanish also turns curses aside: a curse aimed at a Vanished wizard finds nothing (VANISH_STOPS_CURSES).
// Minion strikes are strikes (MINION_STRIKES_ARE_STRIKES): Vanish, dodge, Foresight, resist and vuln apply.
let VANISH_TAKES_DISPEL = true,
  VANISH_STOPS_CURSES = true,
  MINION_STRIKES_ARE_STRIKES = true;
function elemDispelHit(tgt, elem, power, tier) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  ts.thornsCut = gs.round;
  // Warding (Eldrin's Ward) takes the dispel in place of the ward and every other buff
  const warding = effectsOf(ts, 'warding');
  if (warding.length) {
    VFX.dispelHit(tx);
    removeEffects(tgt, warding, '✦ Ward takes the dispel');
    return;
  }
  // Vanish works like a seal: it takes the whole dispel (Greater too), and the ward and other buffs behind
  // it are untouched. Losing it costs little: he'd have given it up to strike soon enough.
  const veil = VANISH_TAKES_DISPEL && effectsOf(ts, 'absorbNext').filter(e => e.keep);
  if (veil && veil.length) {
    VFX.dispelHit(tx);
    removeEffects(tgt, veil, veil[0].id === 'hide' ? '✦ Found!' : '✦ Vanish takes the dispel');
    return;
  }
  if (hasWardOfKind(ts, 'magic')) {
    elemWardDispel(tgt, elem, power, tier);
    return;
  }
  VFX.dispelHit(tx);
  const buffs = buffsOf(ts);
  if (!buffs.length) {
    addFloat(tx, bH * 0.3, '✦ Nothing to dispel', '#ffaaff', 12);
    return;
  }
  removeEffects(tgt, tier >= ELEM_DISPEL_ALL_TIER ? buffs : [buffs[buffs.length - 1]], '✦ Dispelled');
}

// Soak minions (Valdris's skeletons) stand in front of the ward: damage wears them down, oldest
// first, before anything reaches the ward. Dispels can't touch them (kind 'minion', not a buff).
// Soul Tithe: whoever kills them while cursed by their owner loses mana for each one.
// A hide with `guards` (Thessaly's Timberhide) puts a bark of its own on each of its wearer's guards (the
// skin's `bark`, uid → HP, set by guardBarks): a blow at a guard comes out of that guard's bark first
// (physical only), so her hired guards last (for her sake, not theirs). The hide stays up while any bark is left.
function barkOf(owner, m) {
  const sk = gs[owner] && skinEff(gs[owner]);
  if (!sk || !sk.guards) return 0;
  if (sk.shared) return Math.max(0, sk.hp); // one pool for her and her guards (`shared` on the hide)
  return sk.bark ? Math.max(0, sk.bark[m.uid] || 0) : 0;
}
function barkTakes(owner, m, loss) {
  const sk = gs[owner] && skinEff(gs[owner]),
    has = barkOf(owner, m);
  if (!has || loss <= 0) return loss;
  const took = Math.min(loss, has);
  if (sk.shared) {
    sk.hp -= took;
    if (sk.hp <= 0)
      addFloat(seatX(owner), bH * 0.18, sk.icon + ' ' + sk.name + ' cracks away', sk.col || '#7a5a34', 13);
    skinSpent(owner, sk);
    return loss - took;
  }
  sk.bark[m.uid] = has - took;
  if (sk.bark[m.uid] <= 0) {
    const pos = minionPos(owner);
    addFloat(pos.x, bH * 0.22, sk.icon + ' ' + minionName(m) + "'s bark cracks", sk.col || '#7a5a34', 12);
  }
  skinSpent(owner, sk);
  return loss - took;
}
// a skin with nothing left on anyone goes
function skinSpent(who, sk) {
  const barkLeft = sk.guards && sk.bark && bodiesOf(gs[who]).some(m => (sk.bark[m.uid] || 0) > 0);
  if (sk.hp <= 0 && !barkLeft) gs[who].effects = gs[who].effects.filter(e => e !== sk);
}
function soakMinions(tgt, dmg, kind) {
  if (dmg <= 0) return dmg;
  const guards = guardingFor(tgt);
  if (!guards.length) return dmg;
  let soaked = 0,
    fell = 0;
  for (const o of guards) {
    const dead = [];
    for (const m of bodiesOf(gs[o])) {
      if (dmg <= 0) break;
      const bark = kind === 'physical' ? barkOf(o, m) : 0;
      const d = Math.min(dmg, Math.floor((m.hp + bark) / MINION_BRACE)); // what this body can stop, braced
      let loss = Math.max(1, Math.ceil(d * MINION_BRACE));
      if (kind === 'physical') loss = barkTakes(o, m, loss);
      m.hp -= loss;
      dmg -= d;
      soaked += d;
      if (m.hp <= 0) dead.push(m);
    }
    if (dead.length) {
      minionsFall(o, dead);
      fell += dead.length;
    }
    if (dmg <= 0) break;
  }
  addFloat(
    seatX(tgt),
    bH * 0.2,
    '🛡 −' + soaked + ' guarded' + (fell ? ' (' + fell + ' fall' + (fell > 1 ? '' : 's') + ')' : ''),
    '#ccccdd',
    12
  );
  return dmg;
}

// Damage that meets the target's skeletons, then its ward. Returns {hp, warded}.
// wear: {blocked,worn}, shared by the hits of one split strike (an arcane volley) so the ward
// wears exactly as it would from one big hit — rounding once, with the 1-point minimum once.
// blast: up to this much of the damage washes around the ward straight to HP (skeletons still soak it)
// Damage is magical or physical. A ward stops only its own kind: a Physical ward stops physical damage,
// every other ward stops magic. Physical damage: Physical strikes (wheel and signature, unless the spell
// has dmgKind:"magic", like Vine Whip), minion hits and blades. Curses, ticks and other strikes are magic.
function strikeKind(o) {
  return o.dmgKind || 'magic';
} // every element is magic; physical blows say so (dmgKind)
function wardKind(type) {
  return 'magic';
} // every ward stops magic only; blows are soaked by a skin spell (Steelhide) or turned by a Guard
// The outermost ward layer of this kind: -1 for the outer layer, an index into wardInner, or null
function wardLayerOfKind(st, kind) {
  if (!hasWard(st)) return null;
  if (wardKind(st.shieldType) === kind) return -1;
  for (let i = (st.wardInner || []).length - 1; i >= 0; i--)
    if (wardKind(st.wardInner[i].type) === kind) return i;
  return null;
}
// Steelhide (and Oakhide, Stonehide): a buff that soaks physical damage until it's used up or dispelled
function soakSkin(tgt, dmg) {
  const ts = gs[tgt],
    sk = skinOn(ts);
  if (!sk || dmg <= 0) return dmg;
  const took = Math.min(dmg, sk.hp);
  sk.hp -= took;
  dmg -= took;
  const x = seatX(tgt);
  addFloat(x, bH * 0.24, sk.icon + ' −' + took + ' ' + sk.name, sk.col || '#b8c4d4', 12);
  spawnParts(x, wizMidY(tgt), sk.col || '#d8dde8', 6);
  if (sk.hp <= 0) {
    addFloat(x, bH * 0.18, sk.icon + ' ' + sk.name + ' cracks away', sk.col || '#b8c4d4', 13);
    skinSpent(tgt, sk); // Timberhide stays while her guards still have bark
  }
  return dmg;
}
function hasWardOfKind(st, kind) {
  return wardLayerOfKind(st, kind) != null;
}
function layersOfKind(st, kind) {
  return hasWard(st)
    ? [st.shieldType].concat((st.wardInner || []).map(l => l.type)).filter(t => wardKind(t) === kind).length
    : 0;
}
// HP of the outermost layer of a kind (0 if none)
function wardHpOfKind(st, kind) {
  const li = wardLayerOfKind(st, kind);
  return li == null ? 0 : li < 0 ? st.shieldHp : st.wardInner[li].hp;
}
// One layer as an object with hp / type / sealed (li: -1 for the outer layer, else an index into wardInner)
function layerAt(st, li) {
  if (li >= 0) return st.wardInner[li];
  return {
    type: st.shieldType,
    get hp() {
      return st.shieldHp;
    },
    set hp(v) {
      st.shieldHp = v;
    },
    get sealed() {
      return st.wardSealed;
    },
    set sealed(v) {
      st.wardSealed = v;
    }
  };
}
// Takes one layer off (the outer one through breakWard, so the next steps out)
function dropLayer(st, li, x, unravel) {
  if (li < 0) {
    breakWard(st, x, unravel);
    return;
  }
  const l = st.wardInner.splice(li, 1)[0],
    el = elemById(l.type);
  addFloat(
    x,
    bH * 0.2,
    '🛡 ' + el.icon + ' ' + el.name + (unravel ? ' UNRAVELLED!' : ' SHATTERED!'),
    el.col,
    15
  );
  (unravel ? VFX.wardUnravelled : VFX.wardShatter)(x, el.col);
}
// underArmour: it gets under armour (a Grapple, a tick already in the wound), though not through a skin
function elemIncoming(tgt, dmg, elem, icon, col, quiet, wear, strike, blast, kind, underArmour) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  kind = kind || 'magic';
  let warded = false,
    around = 0;
  if (strike && elem === 'air' && ELEM_RIDERS.gust && guardingFor(tgt).length) {
    if (!(wear && wear.gustNoted)) {
      if (wear) wear.gustNoted = true;
      addFloat(tx, bH * 0.2, '💨 Gusts over the screen', '#c8f4ec', 11);
    }
  } else dmg = soakMinions(tgt, dmg, kind);
  if (kind === 'physical') {
    if (!underArmour) dmg = armourTakes(tgt, dmg);
    // Resolute: a blow or a Grapple, not what's already in the wound (a tick: underArmour, and no strike)
    if ((strike || !underArmour) && knows(tgt, 'resolute'))
      dmg = Math.max(Math.min(dmg, ARMOUR_MIN), dmg - BASICS.resolute.soak);
    dmg = soakSkin(tgt, dmg);
  }
  if (blast && hasWardOfKind(ts, kind) && dmg > 0) {
    around = Math.min(blast, dmg);
    dmg -= around;
    addFloat(
      tx,
      bH * 0.18,
      dmg > 0 ? '💥 Blast −' + around + ' around the ward' : '🔥 −' + around + ' through the ward',
      col,
      12
    );
  }
  // A ward of the other kind lets it straight through
  if (dmg > 0 && hasWard(ts) && !hasWardOfKind(ts, kind) && !(wear && wear.passNoted)) {
    if (wear) wear.passNoted = true;
    addFloat(tx, bH * 0.2, (kind === 'physical' ? '⚔ Physical' : '✨ Magic') + ' — passes the ward', col, 11);
  }
  // Layers: what breaks a ward carries on into the next one of the same kind, on that ward's own rules
  while (dmg > 0) {
    const li = wardLayerOfKind(ts, kind);
    if (li == null) break;
    const layer = li < 0 ? null : ts.wardInner[li],
      type = layer ? layer.type : ts.shieldType;
    let hp = layer ? layer.hp : ts.shieldHp;
    // The ward loses only its take share of what it stops, so a resistant ward stops more. A magic ward
    // resists other elements and unravels to its own; a Physical ward takes physical blows as they come.
    // Bulwark (stackTake < 1): a ward with another layer in the stack wears less from each hit.
    const take =
      (kind === 'physical'
        ? ELEM_WARD_TAKE.crush
        : ELEM_WARD_TAKE[type === opposedElem(elem) ? 'opposed' : 'off']) *
      (layersOfKind(ts, kind) > 1 ? (WARD_RULES.stackTake ?? 1) : 1);
    const blocked = Math.min(dmg, Math.floor(hp / take));
    if (wear) {
      wear.blocked += blocked;
      const worn = Math.max(1, Math.ceil(wear.blocked * take));
      hp -= worn - wear.worn;
      wear.worn = worn;
    } else hp -= Math.max(1, Math.ceil(blocked * take));
    if (layer) layer.hp = hp;
    else ts.shieldHp = hp;
    dmg -= blocked;
    warded = true;
    const wc = elemById(type).col;
    addFloat(
      tx,
      bH * 0.24,
      '🛡 −' + blocked + (take < 1 ? ' resisted' : take > 1 ? ' unravels' : ' blocked'),
      wc,
      12
    );
    VFX.wardBlock(tx, wc);
    if (hp > 0) break;
    if (layer) {
      ts.wardInner.splice(li, 1);
      addFloat(tx, bH * 0.2, '🛡 ' + elemById(type).icon + ' ward beneath SHATTERED!', wc, 15);
      VFX.wardShatter(tx, wc);
    } else breakWard(ts, tx);
    if (wear) {
      wear.blocked = 0;
      wear.worn = 0;
    } // a fresh layer wears from scratch
  }
  dmg += around;
  if (dmg > 0) {
    dealDmgToPlayer(tgt, dmg, tx, wizMidY(tgt));
    addFloat(tx, bH * 0.33, icon + ' −' + dmg, col, 16);
    if (!quiet) spawnParts(tx, wizMidY(tx), col, 16);
  }
  return { hp: Math.max(0, dmg), warded };
}

// o: {elem,tier,power, lifesteal, dot, manaburn, recoil, arc, name, vfx (signature impact)}
// tgts: one seat, or several — a Greater strike in a 3–4 seat duel hits every foe (strikeTargets).
// Bewitch, the caster's boosts (Empower, Frenzy, Weave) and recoil apply once for the whole cast.
function elemStrike(who, tgts, o) {
  const p = strikePrep(who, tgts, o);
  const res = p.tgts.map(t => strikeOne(who, t, o, p.b)); // how each landed: {tgt, miss} or {tgt, dmg}
  if (o.recoil) elemFloatDmg(who, o.recoil, '💥', '#ff6644');
  return res;
}
// An arcane strike: resolved up front (dodge, Vanish, resistances — once for the whole strike),
// then each target's damage arrives as a volley of ARCANE_ORB_DMG-point hits, one per orb.
// Wards wear as from one hit, and the riders (mana burn, lifesteal, DoTs, retaliation) apply
// once, after the last orb. A Deathless save or a knock-out ends that target's volley.
function elemStrikeVolley(who, tgts, o, cb) {
  const p = strikePrep(who, tgts, o),
    x = seatX(who),
    y = wizMidY(who);
  let left = p.tgts.length;
  p.tgts.forEach(t => {
    const r = strikeResolve(who, t, o, p.b),
      ts = gs[t];
    const n = r.miss ? 1 : Math.max(1, Math.ceil(r.dmg / ARCANE_ORB_DMG));
    const wear = { blocked: 0, worn: 0 },
      hit = { hp: 0, warded: false };
    let dealt = 0,
      stopped = false;
    ts.deathlessSaved = false;
    spawnArcaneVolley(
      ...castFrom(who, x, y),
      seatX(t),
      wizMidY(t),
      n,
      i => {
        if (r.miss || stopped) return;
        const chunk = Math.min(ARCANE_ORB_DMG, r.dmg - dealt);
        dealt += chunk;
        if (chunk <= 0) return;
        dmgSource = who;
        const h = strikeChunk(who, r, o, chunk, wear);
        hit.hp += h.hp;
        hit.warded = hit.warded || h.warded;
        if (ts.hp <= 0 || ts.deathlessSaved) stopped = true;
        if (i < n - 1 && !stopped) anim(t, 'hit', 250);
      },
      () => {
        dmgSource = who;
        if (r.miss) strikeMiss(who, r, o);
        else strikeFinish(who, r, o, p.b, hit);
        if (--left === 0) {
          if (o.recoil) elemFloatDmg(who, o.recoil, '💥', '#ff6644');
          cb();
        }
      }
    );
  });
}
// Bewitch and the caster's boosts (Empower, Frenzy, Weave): once per cast
function strikePrep(who, tgts, o) {
  const st = gs[who];
  tgts = [].concat(tgts);
  if (takeEffect(st, 'bewitch')) {
    addFloat(seatX(who), bH * 0.24, '🪞 Bewitched — it rebounds!', '#cc88ff', 13);
    VFX.bewitched(who);
    tgts = [who];
  }
  const b = { mult: seatCfg(who).dmgMult || 1, bonus: 0, burn: o.manaburn || 0, emp: false };
  const emp = takeEffect(st, 'empower', e => !e.elem || e.elem === o.elem);
  if (emp) {
    b.mult *= emp.mult;
    b.emp = true;
    b.pierce = !!emp.pierce;
    addFloat(
      seatX(who),
      bH * 0.24,
      emp.pierce ? '🔥 Infernal Mantle — through the ward!' : '💪 Empowered!',
      emp.pierce ? '#ff7733' : '#ffcc44',
      11
    );
  }
  const ember = effectsOf(st, 'ember')[0]; // the Ember Tonic: the whole fight, not used up
  if (ember) b.mult *= ember.mult;
  const weak = effectsOf(st, 'weak')[0]; // a Vial of Weakness (POISON)
  if (weak) b.mult *= weak.mult;
  const frenzy = effectsOf(st, 'frenzy')[0];
  if (frenzy) {
    b.mult *= frenzy.mult;
    elemFloatDmg(who, frenzy.selfDmg, '💢', '#dd8822');
  }
  const weave = effectsOf(st, 'weave')[0];
  if (weave) {
    b.bonus += weave.bonus;
    b.burn += weave.burn;
    if (--weave.charges <= 0) st.effects = st.effects.filter(e => e !== weave);
  }
  return { tgts, b };
}
function strikeOne(who, tgt, o, b) {
  const r = strikeResolve(who, tgt, o, b);
  if (r.miss) {
    strikeMiss(who, r, o);
    return r;
  }
  strikeFinish(who, r, o, b, strikeChunk(who, r, o, r.dmg));
  // Bodyguard: from Elite she strikes back at the first blade she stops each round
  if (r.stepped && o.melee && standing(r.tgt) && fighterLevel(r.tgt) >= PERKS.bodyguard.riposte)
    riposte(r.tgt, who, Math.ceil(physOf(r.tgt).atk / 2), '🪓 Strikes back');
  return r;
}
// How much a strike deals this target, or how it misses. Rolls and spends, but draws nothing.
function strikeResolve(who, tgt, o, b, moved) {
  const ts = gs[tgt];
  // Bodyguard (Ponn): a blow at you lands on her instead
  const bg = !moved && tgt !== who && strikeKind(o) === 'physical' && !isGuarding(tgt) && bodyguardOf(tgt);
  if (bg && bg !== who) {
    if (!simMode) addFloat(seatX(bg), bH * 0.36, '🪓 Steps in', '#ffd75a', 13);
    const gst = gs[bg];
    if (gst.stepsRound !== gs.round) Object.assign(gst, { stepsRound: gs.round, steps: 0 });
    gst.steps++;
    return Object.assign(strikeResolve(who, bg, o, b, true), { stepped: gst.steps === 1 });
  }
  // Protect (any trained fighter): a blow at a friend they stand by lands on them instead
  const cv =
    !moved &&
    tgt !== who &&
    strikeKind(o) === 'physical' &&
    !isGuarding(tgt) &&
    !guardianOf(tgt) &&
    coverOf(tgt);
  if (cv && cv !== who) {
    if (!simMode) addFloat(seatX(cv), bH * 0.36, '🛡 Takes the blow', '#ffd75a', 13);
    const cst = gs[cv];
    if (cst.coverRound !== gs.round) Object.assign(cst, { coverRound: gs.round, covers: 0 });
    cst.covers++;
    return strikeResolve(who, cv, o, b, 'cover');
  }
  // Interpose (the Oath): the first blow of the round at a friend beside them lands on them instead
  const ip =
    !moved &&
    tgt !== who &&
    strikeKind(o) === 'physical' &&
    !isGuarding(tgt) &&
    !guardianOf(tgt) &&
    !cv &&
    interposerOf(tgt);
  if (ip && ip !== who) {
    if (!simMode) addFloat(seatX(ip), bH * 0.36, '🛡 Steps between', '#ffe9a0', 13);
    gs[ip].interposed = gs.round;
    return strikeResolve(who, ip, Object.assign({}, o, { power: o.power * CRAFTS.oath.take }), b, 'cover');
  }
  let base = o.power;
  if (o.mine && tgt !== who) base += mavBonus(who, tgt); // a song, or a hunter's quarry
  if (o.pctHp) base = Math.max(base, Math.round(ts.hp * o.pctHp)); // Nyxara: a share of this target's HP
  let dmg = (base * b.mult + b.bonus) * suddenDeathMult();
  if (tgt !== who) {
    // Vanish (keep:true): every strike misses while it lasts, and none uses it up
    // (mage sight finds someone hidden, though never a Vanished wizard)
    if (effectsOf(ts, 'absorbNext').some(e => e.keep && !(e.id === 'hide' && seesThrough(who, tgt))))
      return { tgt, miss: 'vanish' };
    // Dodge rolls first, so a dodged strike leaves Foresight waiting for the next one
    const dodge = effectsOf(ts, 'dodge')[0];
    if (dodge && _rng() < dodge.pct) return { tgt, miss: 'dodge' };
    // Foresight: each blocked strike uses a charge (1 / 2 / 3 by ring)
    const absorb = effectsOf(ts, 'absorbNext').find(e => !e.keep);
    if (absorb && !(absorb.charges > 1)) takeEffect(ts, 'absorbNext', e => e === absorb);
    else if (absorb) absorb.charges--;
    if (absorb) return { tgt, miss: absorb.id === 'vanish' ? 'vanish' : 'absorb' };
  }
  // A Guard this round turns aside a physical strike (and counters an Attack, in strikeMiss); an archer's
  // shot (o.ranged) slips past it
  // (a blow they've stepped into for a friend gets past their own guard: Protect)
  // (a Crushing Blow goes half through it)
  const crushed = g => {
    dmg *= TECHS.crush.past;
    if (!simMode) addFloat(seatX(g), bH * 0.42, '🔨 Through the guard', '#ffd75a', 13);
  };
  if (strikeKind(o) === 'physical' && isGuarding(tgt) && !o.ranged && moved !== 'cover') {
    if (!o.crush) return { tgt, miss: 'guard' };
    crushed(tgt);
  }
  // Stand By Me: a friend guarding them this round turns it aside the same way, and ripostes
  const sb = strikeKind(o) === 'physical' && !o.ranged && guardianOf(tgt);
  if (sb) {
    if (!o.crush) return { tgt, miss: 'guard', by: sb };
    crushed(tgt);
  }
  // a hammer swings wide (after the Guard: a blow at one is turned and answered whatever it's swung with)
  if ((o.melee || o.hafted) && swingsWide(who)) return { tgt, miss: 'wide' };
  // dazzled (Light): their blows and shots may go anywhere
  if (o.mine && effectsOf(gs[who], 'dazzle').length && _rng() < GIFTS.light.miss)
    return { tgt, miss: 'wide' };
  // Hold the Line (Kazt): a friend beside him takes less of a blow, and of a spell once he's Elite
  const cover = tgt !== who && lineBeside(tgt),
    take = cover ? perkAt(cover, strikeKind(o) === 'physical' ? 'take' : 'magic') : 1;
  if (take < 1) {
    dmg *= take;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '🛡 Behind his shield', '#d8dde8', 12);
  }
  if (tgt !== who && strikeKind(o) === 'physical') {
    // Taunt: a goaded foe's blow at anyone else
    const tn = tauntedBy(who);
    if (tn && tn !== tgt) {
      dmg *= TECHS.taunt.weak;
      if (!simMode) addFloat(seatX(who), bH * 0.36, '📢 Distracted', '#ffb070', 12);
    }
    // Charge: whoever has run at a foe this round is wide open; a Fighting Retreat gives ground
    if (ts.chargeRound === gs.round) dmg *= TECHS.charge.open;
    if ((roundAct(tgt) || {}).tech === 'retreat') dmg *= TECHS.retreat.take;
    // Off balance: bashed, pinned or taken down, by anyone
    const off = effectsOf(ts, 'offbalance')[0];
    // From Nowhere: a spelljack's blow into an opening (instead of that, where it's better)
    const nowhere = o.mine ? takeOpening(who, tgt, o.ranged) : 1;
    dmg *= Math.max(off ? off.open : 1, nowhere);
  }
  // Covering Shot: someone keeping their head down shoots and casts at half
  if (tgt !== who && (strikeKind(o) !== 'physical' || o.ranged) && effectsOf(gs[who], 'suppressed').length) {
    dmg *= TECHS.suppress.weak;
    if (!simMode) addFloat(seatX(who), bH * 0.36, '🎯 Head down', '#c8c0b0', 12);
  }
  // Shield Wall: a guarding soldier's shield halves a spell too
  if (strikeKind(o) !== 'physical' && isGuarding(tgt) && traitOf(tgt) === 'shieldwall') {
    dmg *= FIGHTER_TRAITS.shieldwall.magicTake;
    b.shieldWall = tgt;
  }
  // An Air ward may turn a magic strike aside (b.pierce burns straight through it)
  if (
    tgt !== who &&
    strikeKind(o) !== 'physical' &&
    !b.pierce &&
    hasWard(ts) &&
    ts.shieldType === 'air' &&
    _rng() < ELEM_WARD_TRAITS.deflect
  )
    return { tgt, miss: 'deflect' };
  // Drenched: the next Lightning strike conducts, the next Fire strike is doused (either uses it up)
  const wet =
    (o.elem === 'lightning' || o.elem === 'fire') &&
    strikeKind(o) !== 'physical' &&
    effectsOf(ts, 'drenched')[0];
  if (wet) {
    dmg *= DRENCH[o.elem];
    ts.effects = ts.effects.filter(e => e !== wet);
    b.drenchHit = o.elem;
  }
  const echo = tgt !== who && strikeKind(o) !== 'physical' && seatCfg(tgt).echo;
  if (echo && o.elem === echo) {
    dmg *= ECHO_RULES.own;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '✦ Drinks the ' + elemById(echo).name, '#c8c0b0', 12);
  } else if (echo && o.elem === opposedElem(echo)) {
    dmg *= ECHO_RULES.opposite;
    if (!simMode) addFloat(seatX(tgt), bH * 0.36, '✦ Unravels!', '#ffd75a', 13);
  }
  if (tgt !== who && traitOf(tgt) === 'spine') dmg *= spineTakes(tgt, o);
  if (tgt !== who && isBriar(tgt)) dmg *= briarTakes(who, tgt, o);
  effectsOf(ts, 'vuln').forEach(e => {
    dmg *= 1 + e.pct;
  });
  // magicOnly resists skip blows; physOnly ones (Stonesoul, Iron Patience, Dragon Scales: physical defence) skip magic
  const resist = effectsOf(ts, 'resist')
    .filter(
      e =>
        !(e.magicOnly && strikeKind(o) === 'physical') &&
        !(e.physOnly && strikeKind(o) !== 'physical') &&
        !(e.elem && e.elem !== o.elem) // an element's own resist (the Frost Tonic: Fire)
    )
    .reduce(
      (m, e) => Math.max(m, e.pct),
      strikeKind(o) !== 'physical' && knows(tgt, 'soul') ? BASICS.soul.pct : 0
    );
  // First Blood: the first blow or shot of theirs to land this fight
  if ((o.melee || o.hafted || o.ranged) && !gs[who].blooded) {
    gs[who].blooded = true;
    if (knows(who, 'first')) {
      dmg += BASICS.first.atk;
      if (!simMode) addFloat(seatX(who), bH * 0.42, BASICS.first.icon + ' First blood', '#ffd75a', 12);
    }
  }
  return { tgt, dmg: Math.round(dmg * (1 - resist)), pierce: b.pierce };
}
// `g` answers `who`'s blow with one of their own
function riposte(g, who, dmg, words) {
  lunge(g, 0.18, () => {
    dmgSource = g;
    addFloat(seatX(who), bH * 0.3, words, '#ffd75a', 14);
    elemIncoming(who, dmg, 'earth', '⚔️', '#e8e8f0', true, null, true, 0, 'physical');
    dmgSource = who;
  });
}
function strikeMiss(who, r, o) {
  const tx = seatX(r.tgt);
  if (r.miss === 'guard') {
    addFloat(tx, bH * 0.28, '🛡 Blocked!', '#d8dde8', 15);
    spawnParts(tx, wizMidY(r.tgt), '#e8e8f0', 10);
    const g = r.by || r.tgt; // Stand By Me: the friend who stood by them
    if (r.by) addFloat(seatX(g), bH * 0.36, '🤝 Stands by them', '#ffd75a', 13);
    // (there's nobody to answer when the blow came out of hiding)
    if (o.melee && !strikesUnseen(who, g)) {
      // the guard ripostes
      const mult = ACT_RULES.counterMult * (knows(g, 'riposte') ? BASICS.riposte.mult : 1);
      riposte(g, who, Math.round(physOf(g).atk * mult), '⚔️ Counter!');
    }
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'wide') {
    addFloat(tx, bH * 0.28, '💨 Swings wide!', '#c8c0b0', 14);
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'deflect') {
    addFloat(tx, bH * 0.28, '💨 Deflected!', '#c8f4ec', 15);
    spawnParts(tx, wizMidY(r.tgt), '#e8fffa', 12);
    anim(who, 'cast', 600);
    return;
  }
  if (r.miss === 'dodge') {
    addFloat(tx, bH * 0.28, '💫 Dodged!', '#b8a0e8', 15);
    VFX.dodged(tx);
  } else {
    addFloat(tx, bH * 0.28, r.miss === 'vanish' ? '👻 Missed!' : '🔮 Absorbed!', '#ffcc44', 15);
    if (r.miss === 'vanish') VFX.vanished(tx);
    else VFX.absorbed(tx, hitLook(o.elem, strikeKind(o)).col);
  }
  anim(who, 'cast', 600);
}
// One hit of a strike's damage (the whole of it, or one orb's share of an arcane volley)
function strikeChunk(who, r, o, dmg, wear) {
  const el = hitLook(o.elem, strikeKind(o));
  // Infernal Mantle: the whole hit goes around the ward; otherwise a blast strike's blast does
  return elemIncoming(
    r.tgt,
    dmg,
    o.elem,
    el.icon,
    el.col,
    true,
    wear,
    true,
    r.pierce ? dmg : wear ? 0 : o.blast,
    strikeKind(o)
  );
}
// The element riders of a strike that reached HP (see ELEM_RIDERS). Signature strikes get them too,
// except that one with its own DoT doesn't also scorch.
function elemStrikeRiders(who, tgt, o) {
  if (o.noRiders) return; // an Attack carries no element
  const tier = o.tier || 2,
    ts = gs[tgt];
  if (o.elem === 'ice' && o.chill && tier >= ELEM_CHILL_MIN_TIER) {
    addEffect(
      tgt,
      {
        id: 'chill',
        type: 'lock',
        cat: 'damage',
        kind: 'curse',
        name: 'Chilled',
        icon: '❄️',
        rounds: ELEM_LOCK_ROUNDS
      },
      who
    );
    return;
  }
  if (tier < ELEM_RIDER_MIN_TIER) return;
  const risk = (id, cat, name, icon) => {
    if (ELEM_RIDERS[id] && !catLocked(tgt, cat))
      addEffect(
        tgt,
        {
          id,
          type: 'risk',
          cat,
          pct: ELEM_RISK_PCT[id],
          kind: 'curse',
          name,
          icon,
          rounds: ELEM_LOCK_ROUNDS
        },
        who
      );
  };
  if (o.elem === 'ice') risk('frostbite', 'damage', 'Frostbitten', '🥶');
  if (o.elem === 'dark') risk('dread', 'protect', 'Dread', '😱');
  if (o.elem === 'water' && ELEM_RIDERS.drench && tgt !== who && !effectsOf(ts, 'drenched').length)
    addEffect(
      tgt,
      {
        id: 'drenched',
        type: 'drenched',
        kind: 'curse',
        name: 'Drenched',
        icon: '💧',
        rounds: DRENCH.rounds
      },
      who
    );
  if (o.elem === 'fire' && ELEM_RIDERS.scorch && !o.dot)
    addEffect(
      tgt,
      Object.assign(
        { id: 'dot-scorch', type: 'dot', kind: 'curse', elem: 'fire', name: 'Scorched', icon: '🔥' },
        ELEM_SCORCH[Math.min(3, tier) - 1]
      ),
      who
    );
  if (o.elem === 'arcane' && ELEM_RIDERS.unweave && tgt !== who) {
    // Middle ring: the newest buff; outer ring: every one. A timed buff loses a round; an untimed one
    // frays, and unravels once frayed ELEM_UNWEAVE_FRAYS times ("next strike" buffs too). With
    // BUFF_TIMERS on, buffs with no timer at all (Empower, blades) are immune, as before.
    const bs = buffsOf(ts).filter(e => (e.rounds != null ? e.rounds > 0 : !BUFF_TIMERS));
    const hit = tier >= 3 ? bs : bs.slice(-1);
    if (hit.length) {
      hit.forEach(e => {
        if (e.rounds != null) e.rounds--;
        else e.frayed = (e.frayed || 0) + 1;
      });
      const gone = hit.filter(e => (e.rounds != null ? e.rounds <= 0 : e.frayed >= ELEM_UNWEAVE_FRAYS));
      ts.effects = ts.effects.filter(e => !gone.includes(e));
      if (gone.length) syncMinionVisuals(ts);
      addFloat(
        seatX(tgt),
        bH * 0.3,
        '🌀 Unweave: ' + hit.map(e => e.icon + (e.rounds != null ? ' −1' : '')).join(' '),
        '#cc88ff',
        12
      );
      VFX.stripped(seatX(tgt));
    }
  }
}
// After the damage: impact look, riders, mana burn, arcs and retaliation — once per strike
function strikeFinish(who, r, o, b, hit) {
  const tgt = r.tgt,
    ts = gs[tgt],
    tx = seatX(tgt),
    el = hitLook(o.elem, strikeKind(o));
  const burn = (o.elem === 'lightning' ? ELEM_LIGHTNING_BURN[(o.tier || 2) - 1] : 0) + b.burn;
  const ctx = vfxCtx(who, tgt);
  ctx.dmg = r.dmg;
  if (o.vfx) o.vfx(ctx);
  else {
    ELEM_IMPACT_VFX[o.elem](ctx, b.emp ? 38 : 22, r.dmg);
    vfxStrikeAnim(who, tgt);
  }
  if (hit.hp > 0) {
    if (o.lifesteal) {
      // only what got past skeletons and the ward feeds the drain
      const heal = Math.round(hit.hp * o.lifesteal);
      if (heal > 0) {
        elemHeal(who, heal, '🩸');
        VFX.lifesteal(who, tgt, heal, o.siphon);
      }
    }
    if (o.dot)
      addEffect(
        tgt,
        Object.assign(
          {
            id: 'dot-' + (o.name || o.elem),
            type: 'dot',
            kind: 'curse',
            elem: o.elem,
            name: o.name || el.name,
            icon: el.icon
          },
          o.dot
        ),
        who
      );
    elemStrikeRiders(who, tgt, o);
  }
  if (burn > 0) {
    const n = Math.min(ts.mana, burn);
    if (n > 0) {
      ts.mana -= n;
      addFloat(tx, bH * 0.42, '⚡ −' + n + ' Mana', '#ffee44', 12);
    }
  }
  if (o.arc && _rng() < o.arc.chance) {
    addFloat(tx, bH * 0.2, '⚡ Arcs!', '#ffee44', 13);
    elemIncoming(tgt, o.arc.dmg, o.elem, el.icon, el.col, true);
    VFX.arc(tx, seatCfg(who).col);
  }
  if (tgt !== who) {
    // Retaliation from the target's ward and enchantments, each with its own look
    const sources = [];
    if (hit.warded && ts.wardRetaliate) sources.push({ id: ts.wardSig, n: ts.wardRetaliate });
    effectsOf(ts, 'resist')
      .concat(effectsOf(ts, 'counter'))
      .forEach(e => {
        if (e.retaliate) sources.push({ id: e.id, n: e.retaliate });
      });
    let back = 0,
      orbs = 0;
    sources.forEach(r => {
      // Counter hits back with a charged lightning arc from the ward bubble, so the striker sees it land
      if (r.id === 'counter') {
        orbs += r.n;
        return;
      }
      back += r.n;
      const f = VFX.retaliate[r.id];
      if (f) f(tx, seatX(who));
    });
    if (back > 0) {
      const src = dmgSource;
      dmgSource = tgt;
      elemFloatDmg(who, back, '↩️', '#ff8844');
      dmgSource = src;
    }
    if (orbs > 0) counterArc(tgt, who, orbs);
  }
}

// Counter's retaliation: a charged electrical arc from the holder's ward bubble back at the
// striker (spawnCounterArc). The damage lands with the bolt; the round waits for it (holdFx).
function counterArc(from, to, n) {
  const hit = () => {
    const src = dmgSource;
    dmgSource = from;
    elemFloatDmg(to, n, '⚡', '#ffee44');
    dmgSource = src;
  };
  if (simMode) {
    hit();
    return;
  }
  spawnCounterArc(from, to, n, () => {
    hit();
    spawnLightningImpact(seatX(to), wizMidY(to), n);
    anim(to, 'hit', 700);
  });
}

// Round-end effects on `who` (Elemental rules): DoTs, regen, the foe's minions, then durations tick down
// Foresight (absorbNext without keep) also blocks a damage-over-time tick or a minion's strike, using a charge
function foreseeBlock(who, icon) {
  const st = gs[who],
    f = effectsOf(st, 'absorbNext').find(e => !e.keep);
  if (!f) return false;
  if (f.charges > 1) f.charges--;
  else st.effects = st.effects.filter(e => e !== f);
  if (!simMode) {
    addFloat(seatX(who), bH * 0.28, '🔮 ' + (icon || '') + ' Absorbed!', '#ffcc44', 13);
    VFX.absorbed(seatX(who), '#ffcc44');
  }
  return true;
}
function elemTickEffects(who) {
  const st = gs[who],
    x = seatX(who);
  effectsOf(st, 'dot').forEach(e => {
    dmgSource = e.from;
    e.tick = (e.tick || 0) + 1;
    if (foreseeBlock(who, e.icon)) return;
    const dmg = Math.round(
      (e.ramp ? e.ramp[Math.min(e.tick, e.ramp.length) - 1] : e.dmg) *
        suddenDeathMult() *
        ((e.dmgKind === 'physical' || e.bypassWard) && knows(who, 'stomach') ? BASICS.stomach.mult : 1)
    );
    // Ticks hit a ward first, like any damage — unless the effect isn't magic and seeps past wards (bypassWard: Caustic Bomb's poison)
    if (
      e.bypassWard ||
      (!hasWard(st) && !guardingFor(who).length && !(e.dmgKind === 'physical' && skinOn(st)))
    ) {
      if (e.bypassWard && hasWard(st)) addFloat(x, bH * 0.3, e.icon + ' Seeps past the ward!', '#99dd55', 11);
      elemFloatDmg(who, dmg, e.icon, e.dmgKind === 'physical' ? PHYSICAL_LOOK.col : '#cc88ff');
    } else
      elemIncoming(
        who,
        dmg,
        e.elem || 'arcane',
        e.icon,
        e.dmgKind === 'physical' ? PHYSICAL_LOOK.col : '#cc88ff',
        true,
        null,
        false,
        0,
        e.dmgKind || 'magic',
        true
      ); // ticks are magic unless the effect says (Vine Whip's vines are physical)
    const tick = TICK_VFX[e.id] || TICK_VFX[e.elem];
    if (tick) tick(x, wizMidY(x));
    if (e.manaDrain) {
      const d = Math.min(st.mana, e.manaDrain);
      st.mana -= d;
      if (d) addFloat(x, bH * 0.46, '−' + d + ' Mana', '#88aaff', 11);
    }
  });
  effectsOf(st, 'regen').forEach(e => {
    if (st.hp <= 0) return;
    elemHeal(who, e.perRound, e.icon);
    (TICK_VFX[e.id] || TICK_VFX.regen)(x, wizMidY(x));
  });
  // Rootsong (Sylvara's, js/explore_sylvara.js): everyone on her side mends while she stands and sings
  effectsOf(st, 'rootsong').forEach(e => {
    if (st.hp <= 0) return;
    [who]
      .concat(alliesOf(who))
      .filter(w => gs[w] && !gs[w].out && gs[w].hp > 0)
      .forEach(w => {
        elemHeal(w, e.perRound, e.icon);
        TICK_VFX.regen(seatX(w), wizMidY(seatX(w)));
      });
  });
  // Healing minions (Gretch's Bone Totem): heal their owner every round while they stand
  effectsOf(st, 'minion')
    .filter(m => m.heal)
    .forEach(m => {
      if (st.hp <= 0) return;
      elemHeal(who, Math.round(m.heal * suddenDeathMult()), m.icon);
      (TICK_VFX[m.id] || TICK_VFX.regen)(x, wizMidY(x));
    });
  activeSeats()
    .filter(o => o !== who && minionTarget(o) === who)
    .forEach(owner => {
      // Danse Macabre (Daveron): every skeleton strikes harder while it lasts
      const danse = effectsOf(gs[owner], 'danse').reduce((a, e) => a + e.bonus, 0);
      const guarding = stanceOf(owner).mode === 'guard';
      effectsOf(gs[owner], 'minion')
        .filter(m => m.dmg && !(guarding && isBody(m)))
        .forEach(m => {
          // a totem doesn't strike; guarding bodies don't either
          const el = hitLook(m.elem, 'physical');
          dmgSource = owner;
          const bonus = m.minion === 'skeleton' ? danse : 0;
          // A minion's strike is a strike: Vanish, Blink's dodge, Foresight, resistance and vulnerability all
          // meet it as they meet the owner's own (strikeResolve). Retaliation and element riders don't.
          // It's a blow (physical): a Guard blocks it, Steelhide soaks it, a ward doesn't stop it.
          if (MINION_STRIKES_ARE_STRIKES) {
            const mo = { power: m.dmg + bonus, elem: m.elem || 'earth', dmgKind: 'physical' };
            const r = strikeResolve(owner, who, mo, { mult: 1, bonus: 0 });
            if (r.miss) {
              if (!simMode) strikeMiss(owner, r, mo);
              return;
            }
            elemIncoming(who, r.dmg, mo.elem, m.icon, el.col, true, null, false, 0, 'physical');
          } else {
            if (foreseeBlock(who, m.icon)) return;
            elemIncoming(
              who,
              Math.round((m.dmg + bonus) * suddenDeathMult()),
              m.elem || 'earth',
              m.icon,
              el.col,
              true,
              null,
              false,
              0,
              'physical'
            ); // minions hit physically
          }
          if (bonus && TICK_VFX.dansemacabre) TICK_VFX.dansemacabre(x, wizMidY(x));
          if (MINION_VFX[m.minion]) MINION_VFX[m.minion](x, wizMidY(x));
        });
    });
  const expired = [];
  st.effects.forEach(e => {
    if (e.rounds != null && --e.rounds <= 0) expired.push(e);
  });
  if (expired.length) {
    st.effects = st.effects.filter(e => !expired.includes(e));
    syncMinionVisuals(st);
  }
}
// ── OPTIONS (⚙ on the title screen; kept in this browser) ──
// longDuels: 'draw' ends a duel that reaches roundLimit as a draw; 'sudden' starts sudden death instead
// diff / ai: ritual difficulty (diffName) and opponent AI (aiDifficulty)
const GAME_OPTIONS = {
  longDuels: 'draw',
  roundLimit: 50,
  diff: 'normal',
  ai: 'normal',
  music: true,
  castSfx: true,
  glyphSound: 'wizard'
}; // music: battle music on/off; castSfx: the casting minigames' soundscapes; glyphSound: 'wizard' / 'witch' / 'chime' / 'off' (GLYPH SOUNDS)
try {
  Object.assign(GAME_OPTIONS, JSON.parse(localStorage.getItem('wd-options') || '{}'));
} catch (e) {}
// Options only offers difficulty, battle music and the glyph voice (the user cut the rest): the others stay
// at their defaults, and the glyph names always sound (without them the minigames are much harder)
Object.assign(GAME_OPTIONS, { longDuels: 'draw', roundLimit: 50, ai: 'normal', castSfx: true });
if (GAME_OPTIONS.glyphSound !== 'witch') GAME_OPTIONS.glyphSound = 'wizard';
diffName = GAME_OPTIONS.diff;
aiDifficulty = GAME_OPTIONS.ai;
// The Options screen's Difficulty row shows and sets the active player's own (the device's for a guest)
function showDiffChoice() {
  const me = typeof Profiles !== 'undefined' && Profiles.active();
  diffName = ritualDiff(null);
  document
    .querySelectorAll('.diff-btn')
    .forEach(b => b.classList.toggle('active', b.dataset.diff === diffName));
  const lab = document.getElementById('op-diff-name');
  if (lab) lab.textContent = me ? 'Difficulty for ' + me.name : 'Difficulty (this device)';
}
function saveOptions() {
  try {
    localStorage.setItem('wd-options', JSON.stringify(GAME_OPTIONS));
  } catch (e) {}
}

// Sudden death: from a set round, every round ramps up — more mana, and every hit and tick lands harder
// (wards don't grow) — so long duels come to an end
const SUDDEN_DEATH = { round: { duel: 30, multi: 20 }, manaPerRound: 1, maxMana: 5, dmgPerRound: 0.15 };
function suddenDeathLevel() {
  if (!gs || !gs.round || GAME_OPTIONS.longDuels !== 'sudden') return 0;
  return Math.max(0, gs.round - SUDDEN_DEATH.round[PLAYERS.length > 2 ? 'multi' : 'duel'] + 1);
}
function suddenDeathMult() {
  return 1 + SUDDEN_DEATH.dmgPerRound * suddenDeathLevel();
}
function suddenDeathMana() {
  return Math.min(SUDDEN_DEATH.maxMana, SUDDEN_DEATH.manaPerRound * suddenDeathLevel());
}
function incomeDrainOf(who) {
  return effectsOf(gs[who], 'incomeDrain').reduce((a, e) => a + e.n, 0);
}
// Skins need upkeep (SKIN_UPKEEP mana at every round end, after income) or they fade: against a wizard
// who rarely throws blows it isn't worth it, so you stay with magic; against fighters or minions it pays.
let SKIN_UPKEEP = 1;
// The caster pays for every skin of theirs still up (an Oakhide on each of three allies is 3 a round);
// their own first, and any they can't pay for fades.
function skinUpkeep(who) {
  const st = gs[who];
  if (!SKIN_UPKEEP) return;
  skinsCastBy(who)
    .sort((a, b) => (a.w === who ? -1 : 0) - (b.w === who ? -1 : 0))
    .forEach(({ w, e }) => {
      if (st.mana >= SKIN_UPKEEP) {
        st.mana -= SKIN_UPKEEP;
        return;
      }
      gs[w].effects = gs[w].effects.filter(f => f !== e);
      if (!simMode)
        addFloat(seatX(w), bH * 0.24, '🛡 ' + (e.name || 'Steelhide') + ' fades (no upkeep)', '#b8c4d4', 12);
    });
}
// Every lasting spell needs upkeep (the user's rule): a buff, a curse or a summoning stays in play only
// while its caster pays SPELL_UPKEEP mana for it at every round end, after income, like a skin. Regen on an
// ally, Entangle on a foe and Valdris's skeletons are all paid for by whoever cast them; a band of minions
// from one spell is one upkeep. The caster's own come first; whatever they can't pay for fades. A caster who
// falls can't keep anything up: it all fades with them (dropFallenUpkeep). Strike riders (scorch, drench,
// a DoT from a strike), hired bodyguards, Infernal Mantle and skins (which have SKIN_UPKEEP) aren't spells
// kept in play this way.
let SPELL_UPKEEP = 1;
// What `who` is keeping up: [{w, list}], one per spell (all of one summoning's minions together)
function upkeepOf(who) {
  const out = [];
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (!st || st.out) return;
    (st.effects || []).forEach(e => {
      if (!e.upkeep || e.from !== who) return;
      const g = e.type === 'minion' && out.find(o => o.w === w && o.list[0].id === e.id);
      if (g) g.list.push(e);
      else out.push({ w, list: [e] });
    });
  });
  return out;
}
function upkeepLoad(who) {
  return SPELL_UPKEEP ? upkeepOf(who).length * SPELL_UPKEEP : 0;
}
function dropUpkept(w, list, why) {
  const st = gs[w],
    ids = list.map(e => e.id);
  st.effects = st.effects.filter(
    e => !list.includes(e) && !(e.tied && ids.includes(e.tied) && e.from === list[0].from)
  );
  syncMinionVisuals(st);
  if (!simMode)
    addFloat(
      seatX(w),
      bH * 0.24,
      (list[0].icon || '✦') + ' ' + (list[0].name || 'Spell') + ' fades (' + why + ')',
      '#b8c4d4',
      12
    );
}
function spellUpkeep(who) {
  const st = gs[who];
  if (!SPELL_UPKEEP) return;
  upkeepOf(who)
    .sort((a, b) => (a.w === who ? -1 : 0) - (b.w === who ? -1 : 0))
    .forEach(({ w, list }) => {
      if (st.mana >= SPELL_UPKEEP) {
        st.mana -= SPELL_UPKEEP;
        return;
      }
      dropUpkept(w, list, 'no upkeep');
    });
}
// Spells kept up by a wizard who's down fade with them
function dropFallenUpkeep() {
  if (!SPELL_UPKEEP) return;
  PLAYERS.forEach(c => {
    if (!gs[c] || !gs[c].out) return;
    upkeepOf(c).forEach(({ w, list }) => dropUpkept(w, list, 'its caster fell'));
  });
}
function elemIncome(who) {
  return Math.max(0, ELEM_INCOME - incomeDrainOf(who)) + suddenDeathMana();
}

// ── Elemental AI: a weighted mixed strategy so it can't be read every round ──
// Would casting this signature spell do anything useful right now?
// Which foe to aim at: the weakest-looking (HP plus ward), with some noise so it can't be read.
// Free-for-all is different: see ffaPickTarget.
let GANG_AWARE_AI = true; // the simulator switches it off to compare
function aiPickTarget(who) {
  const foes = aimableFoes(who);
  if (foes.length <= 1) return foes[0];
  if (isFreeForAll()) return ffaPickTarget(who, foes);
  const noise = aiDifficulty === 'normal' ? 10 : 40;
  const score = Object.fromEntries(foes.map(w => [w, gs[w].hp + wardTotal(gs[w]) + _rng() * noise]));
  return foes.reduce((a, b) => (score[a] <= score[b] ? a : b));
}
// Every wizard still standing fights alone (no team-mates left anywhere)
function isFreeForAll() {
  return activeSeats().length > 2 && activeSeats().every(w => alliesOf(w).length === 0);
}
// Free-for-all: every AI chasing the weakest-looking wizard made them all gang up on one seat (usually
// the player) and never fight each other. Instead each AI picks a weighted-random foe. Each wizard's
// `aiStyle` (characters.json) sets the weights, its personality:
//   weak     how much low HP + ward draws it (1 likes the weak, 0 doesn't care, −1 picks on the strong)
//   finish   × for a foe at or below finishAt HP + ward (one it can knock out)
//   grudge   × for a foe that aimed at it last round
//   memory   × (1 + memory × times that foe ever aimed at it, up to 6): a long grudge
//   rich     × (1 + rich × (mana/10 + buffs/2)): goes for the foe with the most to spend
//   pileOn   ÷ (1 + pileOn × others who aimed at that foe last round): spreads the hits
// Its `rivals` (characters.json, foe key → taunt) pull it toward those foes by RIVAL_PULL.
const AI_STYLES = {
  default: { weak: 1, finish: 2.5, grudge: 2, pileOn: 0.7 },
  vulture: { weak: 1.5, finish: 5, grudge: 1.5, pileOn: 0.4 }, // Malachar, Frederick
  grudge: { weak: 0.5, finish: 2, grudge: 2, pileOn: 0.7, memory: 0.6 }, // Durin
  chivalrous: { weak: -1, finish: 0.5, grudge: 2, pileOn: 0.7 }, // Eldrin, Mary
  chaotic: { weak: 0, finish: 1, grudge: 1, pileOn: 0 }, // Cinder, Fizzwick
  calculating: { weak: 0.5, finish: 2.5, grudge: 1.5, pileOn: 0.7, rich: 1 } // Thessaly, Zakkit
};
const FFA_FINISH_AT = 15,
  RIVAL_PULL = 2;
function aiStyleOf(who) {
  return AI_STYLES[seatCfg(who).aiStyle] || AI_STYLES.default;
}
function isRival(who, foe) {
  const r = seatCfg(who).rivals;
  return !!(r && foe && r[seatKey(foe)]);
}
function ffaPickTarget(who, foes) {
  const S = aiStyleOf(who),
    focus = gs.focus || {},
    grudges = gs[who].grudges || {};
  const eff = f => Math.max(1, gs[f].hp + wardTotal(gs[f]));
  const avg = foes.reduce((a, f) => a + eff(f), 0) / foes.length;
  const w = foes.map(f => {
    let v = Math.pow(avg / eff(f), S.weak);
    if (eff(f) <= FFA_FINISH_AT) v *= S.finish;
    if ((focus[who] || []).includes(f)) v *= S.grudge;
    if (S.memory) v *= 1 + S.memory * Math.min(6, grudges[f] || 0);
    if (S.rich) v *= 1 + S.rich * (gs[f].mana / 10 + buffsOf(gs[f]).length / 2);
    if (isRival(who, f)) v *= RIVAL_PULL;
    v /= 1 + S.pileOn * (focus[f] || []).filter(x => x !== who).length;
    return aiDifficulty === 'normal' ? v : Math.sqrt(v); // Easy aims more at random
  });
  let r = _rng() * w.reduce((a, b) => a + b, 0);
  return foes.find((f, i) => (r -= w[i]) <= 0) || foes[foes.length - 1];
}
// A rival's taunt for the reveal card, when a spell is aimed at one — not more than once every
// RIVAL_TAUNT_GAP rounds per wizard, so it stays a treat
const RIVAL_TAUNT_GAP = 3;
function rivalTaunt(who, act) {
  if (!act || !needsTarget(who, act) || !isRival(who, act.target)) return '';
  const st = gs[who];
  if (st.rivalTauntRound != null && gs.round - st.rivalTauntRound < RIVAL_TAUNT_GAP) return '';
  st.rivalTauntRound = gs.round;
  return seatCfg(who).rivals[seatKey(act.target)];
}
// Soak minions (Valdris's skeletons): the signature spell that raises them, and how many stand
function guardSpell(who) {
  return sigSpells(who, 'protect').find(
    sp => sp.el.effect && sp.el.effect.type === 'minion' && sp.el.effect.soak
  );
}
function guardCount(st) {
  return effectsOf(st, 'minion').filter(m => m.soak).length;
}
// Screen running thin: at or below half the cap (Valdris: 2 of 5; Daveron's graveguard: 1 of 3)
function guardLow(who) {
  const sp = guardSpell(who);
  return !!sp && guardCount(gs[who]) <= Math.floor(sp.el.effect.max / 2);
}
// A lasting spell the AI couldn't keep up out of its income is a waste of mana (spellUpkeep). A minion
// top-up adds no upkeep (one summoning is one upkeep).
// Is this signature a lasting spell (it costs upkeep while it's in play)?
function keptSpell(sp) {
  const el = sp.el;
  return !!(
    SPELL_UPKEEP &&
    (el.kind === 'buff' || el.kind === 'curse') &&
    el.effect &&
    el.effect.type !== 'gate' &&
    el.effect.type !== 'control'
  );
}
function canKeepUp(who, sp) {
  const el = sp.el;
  if (
    !SPELL_UPKEEP ||
    !(el.kind === 'buff' || el.kind === 'curse') ||
    !el.effect ||
    el.effect.type === 'gate' ||
    el.effect.type === 'control'
  )
    return true;
  if (el.effect.type === 'minion' && effectsOf(gs[who], 'minion').some(e => e.id === sp.id && e.upkeep))
    return true;
  return upkeepLoad(who) + SPELL_UPKEEP <= elemIncome(who) - skinsCastBy(who).length * SKIN_UPKEEP;
}
function aiSigSensible(who, sp, tgt = weakestFoe(who)) {
  const st = gs[who],
    ts = gs[tgt],
    el = sp.el;
  const active = (s, id) => (s.effects || []).some(e => e.id === id);
  if (!canKeepUp(who, sp)) return false;
  if (el.kind === 'buff' && el.effect.type === 'rootsong') return false; // aiRootsong decides
  if (el.kind === 'buff' && el.effect.type === 'veil')
    return !active(st, sp.id) && alliesOf(who).length > 0 && foesOf(who).length > 0; // nobody else to look at: wasted
  if (el.kind === 'buff') return el.effect.type === 'minion' || !active(st, sp.id);
  if (el.kind === 'curse')
    return (
      !(VANISH_STOPS_CURSES && isVanished(tgt)) &&
      !active(ts, sp.id) &&
      !(el.effect.type === 'lock' && catLocked(tgt, el.effect.cat)) &&
      // Control on a foe it can't hold even from the highest ring she knows is wasted
      !(el.effect.type === 'control' && controlResist(tgt) >= (((seatCfg(who) || {}).known || {}).rings || 3))
    );
  if (el.kind === 'instant') {
    const a = el.action;
    if (a.type === 'heal') return st.hp < st.maxHp * 0.7;
    // Hurt it heals; healthy it empowers the next strike, which is only worth it without a boost already
    if (a.type === 'tonic') return st.hp < st.maxHp * TONIC_HURT || !effectsOf(st, 'empower').length;
    if (a.type === 'bloodpact') return st.mana < 6 && st.hp > st.maxHp * 0.5;
    if (a.type === 'rewind') return (st.lastRoundLoss || 0) >= 10;
    if (a.type === 'cleanse') return cleansableCurses(st).length > 0;
    if (a.type === 'siphon') return ts.mana >= 3 && st.mana <= MAX_MANA - (a.amt || 3); // pointless at the mana cap: the stolen mana would spill
  }
  return true;
}
// Combo lines for a kit built around Vanish (every strike at him misses while it lasts): Ponder's.
// Vanish only stops strikes. Curses still land, ticks still bite and a Dispel strips it, so the AI plays
// it as a window to do the things that would otherwise cost him a free hit:
//  · not Vanished, with a lasting curse on and a foe who can strike: Vanish (middle ring or better, so it
//    lasts into next round), then cleanse under it
//  · Vanished: cleanse lasting curses; raise Blink's ward over the Vanish when a foe could dispel it (the
//    ward takes the dispel); siphon a foe who has saved up; or rest. Never strike (it reveals him).
//  · a foe with a strike boost up (Empower, Infernal Mantle, Frenzy, Weave): Vanish before it lands
// The lines in use (null: every one). Sim, Ponder's whole roster, both seats, 200 games a foe, curse timers on,
// Vanish taking dispels: none 38.3%; vanishBoost + strikeLast 42.7%; + cleanseUnder 42.9% (neutral, kept: it's
// what Vanish is for). Tried and left out: blinkOver −3.6, vanishToCleanse −2.2, siphonUnder −1.5, restUnder −0.6,
// strikeAny (worse than strikeLast), a siphon timed to deny the foe's best spell (−8.5: he does nothing else),
// siphoning only a foe with 6+ mana (−3.6).
let COMBO_LINES = ['cleanseUnder', 'vanishBoost', 'strikeLast'];
function aiComboPick(who, tgt) {
  const on = n => !COMBO_LINES || COMBO_LINES.includes(n);
  const me = gs[who],
    opp = gs[tgt];
  const vanishSp = sigSpells(who, 'protect').find(
    sp => sp.el.effect && sp.el.effect.type === 'absorbNext' && sp.el.effect.keep
  );
  if (!vanishSp) return null;
  const blinkSp = sigSpells(who, 'protect').find(sp => sp.el.effect && sp.el.effect.type === 'dodge');
  const siphonSp = sigSpells(who, 'dispel').find(sp => sp.el.action && sp.el.action.type === 'siphon');
  const ok = _rng() < 0.9;
  const canSig = (sp, tier) => sp && elemCanPick(who, sp.el.cat) && !sigBlocked(who, sp, tier);
  const bestTier = (sp, lo) => [3, 2, 1].find(t => t >= lo && canSig(sp, t));
  const sig = (sp, tier) => ({
    type: 'el',
    cat: sp.el.cat,
    elem: sp.el.elem,
    tier,
    sig: sp.id,
    target: tgt,
    ok
  });
  const foes = foesOf(who);
  const foeCanStrike = foes.some(f => gs[f].mana >= elemCost(f, 'damage', 2));
  const foeCanDispel = foes.some(f => gs[f].mana >= elemCost(f, 'dispel', 1));
  const foeBoost = foes.some(f => gs[f].effects.some(e => ['empower', 'frenzy', 'weave'].includes(e.type)));
  // Curses worth a turn: lasting ones, or with a round or more still to run
  const lasting = cleansableCurses(me).filter(e => e.rounds == null || e.rounds >= 2);
  const harm = lasting.reduce((a, e) => a + (CURSE_HARM[e.type] || 1), 0);
  const cleanse = () => {
    if (!elemCanPick(who, 'dispel')) return null;
    let tier = Math.min(3, lasting.length);
    while (tier > 1 && elemCost(who, 'dispel', tier) > me.mana) tier--;
    return canCleanse(who, tier)
      ? { type: 'el', cat: 'dispel', elem: slotOf(who, 'cleanse'), tier, self: true, target: who, ok }
      : null;
  };
  if (effectsOf(me, 'absorbNext').some(e => e.keep)) {
    const c = harm >= 2 && cleanse();
    if (on('cleanseUnder') && c && _rng() < 0.85) return c;
    const bt = blinkSp && bestTier(blinkSp, 1);
    if (on('blinkOver') && bt && !hasWard(me) && foeCanDispel && _rng() < 0.5) return sig(blinkSp, bt);
    const st = siphonSp && opp.mana >= 3 && bestTier(siphonSp, 1);
    if (on('siphonUnder') && st && _rng() < 0.6) return sig(siphonSp, Math.min(2, st));
    if (
      on('restUnder') &&
      canMeditate(who) &&
      meditateGain(who) > 0 &&
      !effectsOf(me, 'candle').length &&
      me.mana < 8 &&
      _rng() < 0.5
    )
      return { type: 'el', cat: 'meditate', ok: true };
    return null;
  }
  const vt = bestTier(vanishSp, 2);
  if (!vt) return null;
  const vtier = Math.min(2, vt); // the middle ring is enough to cleanse under; keep the rest for the Cleanse
  if (on('vanishToCleanse') && harm >= 2 && foeCanStrike && _rng() < 0.7) return sig(vanishSp, vtier);
  if (on('vanishBoost') && foeBoost && _rng() < 0.6) return sig(vanishSp, vtier);
  return null;
}
// Enthral's call: read the foe's next pick from the same pressures that steer the AI's own picks.
// Easy guesses at random; Normal leans toward the likeliest pick without becoming predictable.
function aiEnthralCall(who, tgt, smart) {
  if (!smart) return ENTHRAL_CALLS[Math.floor(_rng() * ENTHRAL_CALLS.length)];
  const me = gs[who],
    ts = gs[tgt];
  const w = { damage: 1.0, protect: 0.55, dispel: 0.15 };
  if (hasWard(me)) {
    w.dispel += 1.5;
    w.damage = 0.5;
  } else if (buffsOf(me).length) w.dispel += 0.9;
  if (cleansableCurses(ts).length) w.dispel += 0.5;
  if (ts.effects.some(e => e.type === 'empower' || e.type === 'frenzy' || e.type === 'weave'))
    w.damage += 0.9;
  if (hasWard(ts) && ts.shieldHp >= 15) w.protect = 0.2;
  else {
    if (me.mana + elemIncome(who) >= elemCost(who, 'damage', 2)) w.protect += 0.35;
    if (ts.hp < ts.maxHp * 0.35) w.protect += 0.35;
  }
  // Habits: what they've cast most this duel
  const casts = ENTHRAL_CALLS.reduce((a, c) => a + (ts.catCounts[c] || 0), 0);
  if (casts)
    ENTHRAL_CALLS.forEach(c => {
      w[c] *= 0.5 + (1.5 * (ts.catCounts[c] || 0)) / casts;
    });
  ENTHRAL_CALLS.forEach(c => {
    w[c] = catLocked(tgt, c) ? 0 : Math.pow(w[c] / (1 + spellbindExtra(tgt, c) / 4), 2);
  });
  // A companion (Thessaly) reads the foe too: what would it pick in its shoes? (enthralRead)
  const read = seatCfg(who).comp ? enthralRead(tgt) : null;
  if (read) {
    const sum = ENTHRAL_CALLS.reduce((a, c) => a + w[c], 0) || 1;
    ENTHRAL_CALLS.forEach(c => {
      w[c] = catLocked(tgt, c)
        ? 0
        : Math.pow(ENTHRAL_READ.mix * read[c] + (1 - ENTHRAL_READ.mix) * (w[c] / sum), 2);
    });
  }
  let r = _rng() * ENTHRAL_CALLS.reduce((a, c) => a + w[c], 0);
  return ENTHRAL_CALLS.find(c => (r -= w[c]) <= 0) || 'damage';
}
// Enthral's read (companions only, so duel balance is untouched): put herself in the foe's shoes and ask its
// own AI what it would pick, ENTHRAL_READ.samples times (the AI is weighted-random, so the share of each
// category is how obvious it is), then blend that with the pressures above (`mix` of the read). Thessaly's
// toolbox against wizards she can't Control: the user asked for the AI to see the obvious choice and counter it.
// Returns the share of each call, or null when nothing it would pick can be called (meditating, passing).
const ENTHRAL_READ = { samples: 8, mix: 0.6 };
let enthralReading = false;
function enthralRead(tgt) {
  if (enthralReading || !gs[tgt]) return null;
  enthralReading = true;
  const n = { damage: 0, protect: 0, dispel: 0 };
  let seen = 0;
  try {
    for (let i = 0; i < ENTHRAL_READ.samples; i++) {
      const p = isFighter(tgt) ? fighterAIChoose(tgt) : elemAIChooseCore(tgt);
      if (p && n[p.cat] != null) {
        n[p.cat]++;
        seen++;
      }
    }
  } catch (e) {
    seen = 0;
  } finally {
    enthralReading = false;
  }
  if (!seen) return null;
  ENTHRAL_CALLS.forEach(c => (n[c] /= seen));
  return n;
}
// The fortress ward style (characters.json aiWard:"fortress"): seal an unsealed ward, and over a sealed one
// raise a ward of a new element, so the stack becomes a Bulwark (WARD_RULES.stackTake). In head-to-head
// sims it beat the stock AI by about 6–10 points for most wizards (tools/layer_strats.js, "fortress").
const AI_FORTRESS = { seal: 0.7, layer: 0.7, minHp: 15 };
// How much of a foe's damage is physical (0–0.9): Physical strikes, physical signature strikes, and
// minions or blades that strike every round. Steers the AI's choice of a Physical or magic ward.
function physThreat(f) {
  const st = gs[f];
  if (isFighter(f)) return 0.9; // a fighter is all blows
  let t = 0.05 + physOf(f).atk / 40; // everyone can Attack; brutes hit harder
  // Only blows that are coming: a physical strike card, and minions already on the table (not ones the foe
  // could summon: a skin has upkeep, so raising it early only pays for nothing)
  if (seatCfg(f).spells.some(sp => sp.el.kind === 'strike' && strikeKind(sp.el) === 'physical')) t += 0.2;
  t += 0.15 * effectsOf(st, 'minion').filter(m => m.dmg).length;
  return Math.min(0.9, t);
}
// Which kind of ward I should raise next: the kind my stack lacks, weighted by the foe's threat
function aiWantWardKind(who, foe) {
  const me = gs[who],
    pt = physThreat(foe);
  const hasP = hasWardOfKind(me, 'physical'),
    hasM = hasWardOfKind(me, 'magic');
  if (hasM && !hasP) return pt > 0.15 ? 'physical' : 'magic';
  if (hasP && !hasM) return 'magic';
  return _rng() < pt ? 'physical' : 'magic';
}
function aiFortress(who, smart) {
  const me = gs[who];
  if (seatCfg(who).aiWard !== 'fortress' || !hasWard(me) || catLocked(who, 'protect')) return null;
  // Cursed with something worth a Cleanse: let the usual logic weigh cleansing first
  if (cleansableCurses(me).length && me.mana >= elemCost(who, 'dispel', 1) && _rng() < 0.6) return null;
  const rate = smart ? 1 : 0.5,
    ok = _rng() < (smart ? 0.9 : 0.78);
  if (!me.wardSealed && me.shieldHp >= AI_FORTRESS.minHp && canSeal(who) && _rng() < AI_FORTRESS.seal * rate)
    return { type: 'el', cat: 'protect', elem: me.shieldType, tier: 1, self: true, target: who, ok };
  if (!me.wardSealed || wardLayers(me) >= WARD_RULES.layers || _rng() >= AI_FORTRESS.layer * rate)
    return null;
  const opp = gs[aiPickTarget(who)];
  let els = ELEMENTS.map(e => e.id).filter(e => e !== me.shieldType && plainOk(who, 'protect', e, 2));
  if (!els.length) return null;
  const kindEls = els.filter(e => wardKind(e) === aiWantWardKind(who, aiPickTarget(who)));
  if (kindEls.length) els = kindEls;
  const safe = els.filter(e => foesCantCast(who, opposedElem(e))),
    off = els.filter(e => opposedElem(e) !== opp.lastElem);
  els = safe.length ? safe : off.length ? off : els;
  const elem = els[Math.floor(_rng() * els.length)];
  let tier = 3;
  while (tier > 2 && !sectorOk(who, 'protect', elem, tier)) tier--;
  return { type: 'el', cat: 'protect', elem, tier, self: false, target: foesOf(who)[0], ok };
}
// The free Actions (Attack / Guard / Grapple), and Steelhide: an Action (or skin) for this category, or
// null to cast instead. Picks are simultaneous, so the AI reads the foe's last pick (lastPick, set in
// payForAction): it Guards a habitual attacker, Grapples a habitual guard, and Attacks a ward with no skin.
// Most wizards are poor fighters (atk 3–4), so these stay a sideline next to magic.
const AI_ACTIONS = {
  attackBase: 0.08,
  attackOpen: 0.25,
  guardBase: 0.04,
  guardRead: 0.45,
  guardBroke: 0.3,
  grappleBase: 0.03,
  grappleRead: 0.5,
  skinThreat: 0.35,
  skinCast: 0.6,
  skinWeight: 0.5,
  skinAlly: 0.35 // team games: how often it puts a shareable skin on an ally who needs one
};
// Team games: an ally to put my Steelhide or Oakhide on (unskinned, blows coming), or null. Oakhide goes on
// anyone who lacks one; Steelhide only if mine isn't up anywhere and they're clearly worse off than me.
function aiSkinAlly(who, smart) {
  const me = gs[who],
    sk = skinOf(who),
    mine = skinsCastBy(who);
  if (sk.share === 'self' || !canSkin(who) || _rng() >= AI_ACTIONS.skinAlly * (smart ? 1 : 0.5)) return null;
  if (me.mana < sk.cost + (mine.length + 1) * SKIN_UPKEEP) return null; // keep the upkeep payable
  if (sk.share === 'one' && mine.length) return null;
  const threat = Math.max(0, ...foesOf(who).map(physThreat));
  if (threat < AI_ACTIONS.skinThreat) return null;
  const frac = w => gs[w].hp / gs[w].maxHp;
  const mate = alliesOf(who)
    .filter(a => !skinOn(gs[a]) && !inGate(a) && (sk.share === 'many' || frac(a) < frac(who) - 0.15))
    .sort((a, b) => frac(a) - frac(b))[0];
  return mate || null;
}
// My Steelhide is on an ally: casting it on myself would take it off them
function skinLent(who) {
  return skinOf(who).share === 'one' && skinsCastBy(who).some(s => s.w !== who);
}
// a brawler (`aiBrawler`: Gilden's forge mage): Attacks this often, more with forge-fists lit; skins up this often
const AI_BRAWLER = { attack: 0.55, attackForged: 0.85, skin: 0.75, damageW: 0.6, protectW: 0.4 };
function aiPhysAction(who, cat, tgt, smart) {
  const me = gs[who],
    opp = gs[tgt],
    last = opp.lastPick || {},
    act = c => ({ type: 'el', cat: c, act: ACTIONS[c].id, target: tgt, ok: true });
  const foeBroke = opp.mana < elemCost(tgt, 'damage', 1); // can only fight physically this round
  const brawler = !!seatCfg(who).aiBrawler; // a warrior wizard: Attacks most rounds, skins up, wards the magic
  if (cat === 'damage') {
    // Vanished: an Attack would reveal me; a Vanished foe: it would only miss
    if (effectsOf(me, 'absorbNext').some(e => e.keep) || effectsOf(opp, 'absorbNext').some(e => e.keep))
      return null;
    if (me.mana < elemCost(who, 'damage', 1)) return act('damage'); // nothing else to throw
    if (brawler) {
      let b = effectsOf(me, 'forgefist').length ? AI_BRAWLER.attackForged : AI_BRAWLER.attack;
      if (last.act === 'guard') b *= 0.5;
      return _rng() < b ? act('damage') : null;
    }
    let p = AI_ACTIONS.attackBase;
    if (hasWard(opp) && !skinOn(opp)) p += AI_ACTIONS.attackOpen; // a ward doesn't stop blows
    if (skinOn(opp)) p *= 0.5;
    p *= 1 - Math.min(0.9, armourAgainst(tgt, who) / physOf(who).atk); // armour turns most of a wizard's blow
    if (last.act === 'guard') p *= 0.3;
    if (last.act === 'grapple') p += 0.2;
    if (!smart) p *= 0.6;
    return _rng() < p ? act('damage') : null;
  }
  if (cat === 'protect') {
    const sk = skinOf(who),
      on = skinOn(me);
    // a brawler keeps his skin up whatever's coming, and lights his fists before anything else
    if (brawler && canSkin(who) && (!on || on.hp < sk.soak * 0.4) && _rng() < AI_BRAWLER.skin)
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < 0.9
      };
    // the wheel: his forge-fists buff, or a ward; with nothing there he can afford, a Guard as for anyone
    if (brawler && ELEMENTS.some(e => sectorOk(who, 'protect', e.id, 1))) return null;
    const mate = alliesOf(who).length ? aiSkinAlly(who, smart) : null;
    if (mate)
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        ally: mate,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < (smart ? 0.9 : 0.78)
      };
    if (
      canSkin(who) &&
      !skinLent(who) &&
      (!on || on.hp < sk.soak * 0.3) &&
      physThreat(tgt) >= AI_ACTIONS.skinThreat &&
      _rng() < (smart ? AI_ACTIONS.skinCast : AI_ACTIONS.skinCast * 0.5)
    )
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < (smart ? 0.9 : 0.78)
      };
    let p = AI_ACTIONS.guardBase;
    if (last.act === 'attack') p += AI_ACTIONS.guardRead;
    if (foeBroke) p += AI_ACTIONS.guardBroke;
    if (!smart) p *= 0.5;
    if (me.mana < elemCost(who, 'protect', 1) && !canSeal(who) && !canSkin(who)) p = Math.max(p, 0.5);
    return _rng() < p ? act('protect') : null;
  }
  if (cat === 'dispel') {
    let p = AI_ACTIONS.grappleBase;
    if (last.act === 'guard') p += AI_ACTIONS.grappleRead;
    if (me.mana < elemCost(who, 'dispel', 1)) p = Math.max(p, 0.4);
    if (!smart) p *= 0.6;
    return _rng() < p ? act('dispel') : null;
  }
  return null;
}
// Encounters (every foe a fighter): Steelhide when it's down or worn; a Guard when a swordsman (not an
// archer: arrows slip past) Attacked me last round; else null, and the wheel offers a signature
// bladeWard / bladeWardHp: against a runed blade, ward up (weight) while the magic ward is under that much HP
const AI_ENCOUNTER = { skin: 1.4, protect: 0.35, guardRead: 0.6, bladeWard: 0.3, bladeWardHp: 12 };
// Foes whose blows carry magic only a ward stops (a Stillmark captain's runed blade)
function bladeFoes(who) {
  return foesOf(who).filter(f => !gs[f].out && gearOf(f) && gearOf(f).blade);
}
// Against a runed blade a magic ward is worth having, even in a fight that's all blows
function aiBladeWard(who, ok) {
  const blades = bladeFoes(who);
  if (!blades.length || wardHpOfKind(gs[who], 'magic') >= AI_ENCOUNTER.bladeWardHp) return null;
  const bad = blades.map(f => opposedElem(gearOf(f).blade.elem || 'arcane'));
  const els = ELEMENTS.map(e => e.id).filter(
    e => wardKind(e) === 'magic' && !bad.includes(e) && plainOk(who, 'protect', e, 1)
  );
  if (!els.length) return null;
  const elem = els.includes(gs[who].shieldType) ? gs[who].shieldType : els[Math.floor(_rng() * els.length)];
  const tier = sectorOk(who, 'protect', elem, 2) ? 2 : 1;
  return { type: 'el', cat: 'protect', elem, tier, self: false, target: foesOf(who)[0], ok };
}
function aiEncounterProtect(who, tgt, ok) {
  const me = gs[who];
  if (canSkin(who) && skinWorn(who, 0.5))
    return { type: 'el', cat: 'protect', skin: true, elem: 'earth', tier: 1, target: tgt, ok };
  const melee = foesOf(who).filter(
    f =>
      traitOf(f) !== 'ranged' &&
      (gs[f].lastPick || {}).act === 'attack' &&
      (gs[f].lastPick || {}).target === who
  );
  if (melee.length && _rng() < AI_ENCOUNTER.guardRead)
    return { type: 'el', cat: 'protect', act: 'guard', target: tgt, ok: true };
  return aiBladeWard(who, ok);
}
// Bodies guard when their master is hurt or about to be hit hard, and in a gang; a totem only guards.
// Team games: guard the ally the foes went for when they're worse off. AI_MINIONS tunes it.
const AI_MINIONS = { guardBase: 0.25, guardHurt: 0.4, guardThreat: 0.25, targetKill: 0.6 };
function aiSetStance(who) {
  const me = gs[who],
    bodies = bodiesOf(me);
  if (!bodies.length) return;
  if (!bodies.some(m => m.dmg)) {
    me.minionStance = { mode: 'guard', ward: who };
    return;
  }
  const smart = aiDifficulty === 'normal';
  let p = AI_MINIONS.guardBase;
  if (me.hp < me.maxHp * 0.45) p += AI_MINIONS.guardHurt;
  if (foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 3))) p += AI_MINIONS.guardThreat;
  if (!smart) p = 0.5;
  const mate = alliesOf(who)
    .filter(a => !gs[a].out)
    .sort((a, b) => gs[a].hp / gs[a].maxHp - gs[b].hp / gs[b].maxHp)[0];
  const ward = mate && gs[mate].hp / gs[mate].maxHp < me.hp / me.maxHp - 0.25 && _rng() < 0.6 ? mate : who;
  me.minionStance = _rng() < p ? { mode: 'guard', ward } : { mode: 'attack' };
}
// Aim a strike at a foe's attacking body when the hit would kill it
function aiMaybeTargetMinion(who, a) {
  if (
    !a ||
    a.target == null ||
    !canTargetMinion(who, a) ||
    hitsAllFoes(who, a) ||
    _rng() > AI_MINIONS.targetKill
  )
    return a;
  const owner = a.target;
  if (stanceOf(owner).mode !== 'attack') return a; // a guarding body takes the hit anyway
  const sp = a.sig ? sigById(who, a.sig) : null,
    dmg = minionStrikePower(who, a, sp).dmg;
  const prey = bodiesOf(gs[owner])
    .filter(m => m.dmg && m.hp <= dmg)
    .sort((x, y) => y.dmg - x.dmg)[0];
  if (prey) a.minion = prey.uid;
  return a;
}
// Thessaly's Control (an Explore companion's ability, `compSpells` in characters.json): for the round after it
// lands, the foe's pick is hers. Inner ring (grip 1): it stands idle. Middle: it swings at the weakest of its own
// side. Outer: a wizard turns a Damage spell of its own on them (its mana, its middle ring), if it can, else it
// swings. Alone, with nobody of its own to turn on, it stands idle. Any seat's pick goes through here first.
// Thessaly's tricks are for ordinary people (the user's brief: strong early, tailing off late). A seasoned
// fighter (Elite or Champion) has heard the song before: it takes a ring off its grip (CONTROL_RESIST). Grip 0
// does nothing. Wizards and Echoes aren't resisted by ring any more: like her Veil, mage sight (mageSightOf)
// is rolled when the song lands, and a foe that sees through it shrugs it off whole (executeSignature).
// how much more readily she takes up the Protection wheel for Siren's Veil, per foe that aimed at her last round
const AI_VEIL = { aimed: 0.6 };
const CONTROL_RESIST = { seasoned: 1, wizard: 0, echo: 0 };
function controlResist(who) {
  const cfg = seatCfg(who) || {};
  let r = 0;
  if (!isFighter(who)) r += CONTROL_RESIST.wizard;
  else if ((cfg.level || 0) >= 2) r += CONTROL_RESIST.seasoned;
  if (cfg.trait === 'echo') r += CONTROL_RESIST.echo;
  return r;
}
function controlOf(who) {
  return gs && gs[who] && effectsOf(gs[who], 'control')[0];
}
function controlledPick(who) {
  const c = controlOf(who);
  if (!c) return null;
  const grip = (c.grip || 2) - controlResist(who);
  if (grip < 1) return null; // it shrugs her off
  const idle = { type: 'el', cat: 'pass', ok: true, controlled: true, target: who };
  const mates = alliesOf(who).filter(w => !inGate(w) && !isVanished(w));
  if (grip < 2 || !mates.length) return idle;
  const tgt = mates.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b));
  if (grip >= 3 && !isFighter(who)) {
    const elem = ELEMENTS.map(e => e.id).find(
      e => plainOk(who, 'damage', e, 2) && elemCost(who, 'damage', 2, e) <= gs[who].mana
    );
    if (elem) return { type: 'el', cat: 'damage', elem, tier: 2, ok: true, target: tgt, controlled: true };
  }
  return { type: 'el', cat: 'damage', act: 'attack', target: tgt, ok: true, controlled: true };
}
function elemAIChoose(who) {
  const ctl = controlledPick(who); // under Thessaly's Control: she makes this turn's pick
  if (ctl) return ctl;
  const drink = gs[who] && gs[who].belt && beltDrinkPick(who); // a companion drinks from their belt
  if (drink) return drink;
  if (isFighter(who)) return fighterAIChoose(who);
  aiSetStance(who);
  return aiRootsong(who, aiTide(who, aiMaybeTargetMinion(who, elemAIChooseCore(who))));
}
// Rootsong (Sylvara's): sung when it would do her side enough good: the HP it could give back, of what it can
const AI_ROOTSONG = { worth: 0.55, odds: 0.7 };
function aiRootsong(who, pick) {
  const sp = sigSpells(who, 'protect').find(s => s.el.effect && s.el.effect.type === 'rootsong');
  if (!sp || effectsOf(gs[who], 'rootsong').length || !elemCanPick(who, 'protect') || !canKeepUp(who, sp))
    return pick;
  const tier = [2, 3, 1].find(t => !sigBlocked(who, sp, t));
  if (!tier) return pick;
  const e = sigAtTier(sp, tier).effect,
    each = e.perRound * e.rounds;
  const side = [who].concat(alliesOf(who)).filter(w => gs[w] && !gs[w].out);
  const good = side.reduce((a, w) => a + Math.min(each, gs[w].maxHp - gs[w].hp), 0);
  if (side.length < 2 || good < each * Math.max(2, side.length * AI_ROOTSONG.worth)) return pick;
  if (_rng() >= AI_ROOTSONG.odds) return pick;
  return {
    type: 'el',
    cat: 'protect',
    elem: sp.el.elem,
    tier,
    sig: sp.id,
    target: weakestFoe(who) || foesOf(who)[0],
    ok: pick && pick.ok != null && !pick.act ? pick.ok : _rng() < 0.9
  };
}
// Clemency's Tide (Wil / Nell's): a cursed friend (themselves included) gets washed clean and warded,
// most often when the pick was a Cleanse anyway or two curses are on; otherwise it stays a strike
const AI_TIDE = { friend: 0.6, cleanseSwap: 0.9 };
function aiTide(who, pick) {
  const sp = sigSpells(who, 'dispel').find(s => s.el.kind === 'tide');
  if (!sp || !elemCanPick(who, 'dispel')) return pick;
  const tier = [3, 2, 1].find(t => !sigBlocked(who, sp, t));
  if (!tier) return pick;
  const friends = [who].concat(alliesOf(who)).filter(w => gs[w] && !gs[w].out);
  const worst = friends
    .map(w => ({ w, n: cursesOf(gs[w]).length }))
    .filter(f => f.n > 0)
    .sort((a, b) => b.n - a.n)[0];
  if (!worst) return pick;
  const wasCleanse = pick && pick.cat === 'dispel' && pick.self;
  const odds = wasCleanse ? AI_TIDE.cleanseSwap : worst.n >= 2 ? AI_TIDE.friend : AI_TIDE.friend / 3;
  if (_rng() >= odds) return pick;
  const foe = weakestFoe(who) || foesOf(who)[0];
  return {
    type: 'el',
    cat: 'dispel',
    elem: 'water',
    tier,
    sig: sp.id,
    ally: worst.w,
    target: foe,
    ok: pick && pick.ok != null && !pick.act ? pick.ok : _rng() < 0.9
  };
}
function elemAIChooseCore(who) {
  // Several foes aimed at me last round: hit back at the weakest of them, and turtle
  const gangers = ((gs.focus && gs.focus[who]) || []).filter(f => foesOf(who).includes(f));
  const ganged = GANG_AWARE_AI && gangers.length >= 2;
  const gangedBy = unveiled(gangers, who); // hit back at one of them, looking past a Siren's Veil
  // Phase Shift: bet on it when you expect two or more spells your way — read from how many aimed at you
  // lately, capped by how many foes can afford to — and more readily when hurt
  if (phaseReady(who) && !hasFreeSpell(who)) {
    const st = gs[who],
      h = (st.aimHistory || []).slice(-3);
    const armed = foesOf(who).filter(f => gs[f].mana >= elemCost(f, 'dispel', 1)).length;
    const expected = Math.min(armed, h.length ? h.reduce((a, b) => a + b, 0) / h.length : 0);
    const hurt = 1.3 - (0.6 * st.hp) / st.maxHp;
    const p = PHASE.smartAI ? Math.min(0.8, Math.max(0, (expected - 1) * 0.9 * hurt)) : 0.15;
    if (_rng() < p) return { type: 'el', cat: 'phase', ok: true, target: who };
  }
  const me = gs[who],
    tgt = ganged ? gangedBy.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b)) : aiPickTarget(who),
    opp = gs[tgt];
  const smart = aiDifficulty === 'normal';
  const oppWard = hasWard(opp),
    oppBuffs = buffsOf(opp).length,
    myCurses = cleansableCurses(me).length;
  // Meditate when short of mana, more readily when the foe can't afford a strike or my ward, buffs
  // and curses are doing the work for me — and less when I'm close to dying
  // Income drains shrink the gain, and Candle burns a wizard who meditates
  const medGain = meditateGain(who);
  // Agony bites anything but a Meditate: rest through it whenever allowed (not two rounds running).
  // Even a light Agony is worth it — the rest dodges the hit and banks mana (tested in the sim)
  // (only an escapable one: Curse of the Years bites a Meditate too)
  const agonyOn = effectsOf(me, 'agony').find(e => !agonyBites(who, { cat: 'meditate' }, e));
  if (agonyOn && canMeditate(who) && _rng() < (smart ? 0.7 : 0.35))
    return { type: 'el', cat: 'meditate', ok: true };
  // Combo lines for a kit built around Vanish (Ponder): see aiComboPick
  const comboPick = smart ? aiComboPick(who, tgt) : null;
  if (comboPick) return comboPick;
  // Fortress wizards (aiWard "fortress" in characters.json): ward, seal it, layer over it (a Bulwark), seal again
  const fort = foesOf(who).every(isFighter) ? null : aiFortress(who, smart); // no fortress against blows
  if (fort) return fort;
  if (canMeditate(who) && medGain > 0 && me.mana < elemCost(who, 'damage', 2)) {
    let p = ((me.mana < elemCost(who, 'damage', 1) ? 0.4 : 0.2) * medGain) / MEDITATE.gain;
    if (!foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 1))) p += 0.3;
    if (hasWard(me) && me.shieldHp >= 15) p += 0.15;
    p += Math.min(0.2, 0.1 * (buffsOf(me).length + cursesOf(opp).length));
    if (me.hp < me.maxHp * 0.3) p *= 0.5;
    if (effectsOf(me, 'candle').length) p *= smart ? 0.2 : 0.5;
    if (!smart) p *= 0.6;
    if (_rng() < p) return { type: 'el', cat: 'meditate', ok: true };
  }
  const w = { damage: 1.0, protect: 0.55, dispel: 0.08 };
  // Seal a ward that isn't sealed yet: more readily over a layered stack (a seal on each is the
  // whole point), when hurt (the ward is all that stands between me and the foe), and on a big ward.
  // No discount for a foe who can afford a Greater dispel: the seal soaks sealSoak of it.
  if (sealTargetable(who) && me.shieldHp >= WARD_SEAL_AI_HP) {
    w.seal = WARD_SEAL_AI * (smart ? 1 : 0.5);
    if (smart && wardLayers(me) > 1) w.seal += 0.3;
    if (smart && me.hp < me.maxHp * 0.5) w.seal += 0.3;
    if (wardTotal(me) >= 45) w.seal += 0.2;
  }
  // Untimed buffs never wear off by themselves, so stripping them is worth more
  const buffPull = Math.min(3, buffsOf(opp).filter(e => e.rounds == null).length) * (smart ? 0.25 : 0.1);
  // A foe's ward only stops its own kind: with a hole (a kind I can strike with that it doesn't cover), strike
  const oppHole = oppWard && !skinOn(opp); // blows walk through a ward unless they've a skin
  if (oppWard && !(smart && oppHole)) {
    w.dispel = (smart ? 1.7 : 1.0) + buffPull;
    w.damage = 0.5;
  } else if (oppWard) {
    w.dispel = 0.6 + buffPull;
  }
  // A guarded stack (Stack Guard) only yields to a Greater dispel: strike it instead unless I can afford one
  const guardedFoe = smart && oppWard && stackGuarded(opp);
  if (guardedFoe && elemCost(who, 'dispel', 3) > me.mana) {
    w.dispel = 0.15 + buffPull * 0.5;
    w.damage = 1.0;
  } else if (oppBuffs) w.dispel += (smart ? 0.9 : 0.4) + buffPull * 2;
  if (myCurses) w.dispel += 0.5;
  // Cash in a pending strike boost (Empower, Galvanize, Frenzy, Arcane Weave)
  const boost = me.effects.find(e => e.type === 'empower' || e.type === 'frenzy' || e.type === 'weave');
  if (boost) w.damage += 0.9;
  // Infernal Mantle burns through wards until it's used (or dispelled): strike now
  const mantle = me.effects.find(e => e.pierce);
  if (mantle) w.damage += smart ? 1.5 : 0.6;
  // Curse-casters open the Dispel wheel for their hexes, not only to break wards
  const hexes = sigSpells(who, 'dispel').filter(
    sp => sp.el.kind === 'curse' && !sigBlocked(who, sp, 1) && aiSigSensible(who, sp, tgt)
  ).length;
  if (hexes) w.dispel += (smart ? 0.35 : 0.2) * hexes;
  // Called shots (Enthral) are easiest while my ward invites a dispel, or a Spellbind already steers their pick
  const callShot =
    smart &&
    sigSpells(who, 'dispel').some(
      sp =>
        sp.el.effect &&
        sp.el.effect.type === 'enthral' &&
        !sigBlocked(who, sp, 1) &&
        aiSigSensible(who, sp, tgt)
    );
  if (callShot && (hasWard(me) || effectsOf(opp, 'spellbind').length)) w.dispel += 0.5;
  // The foe has Vanished: strikes at them only miss, so dispel it or do something else
  if (effectsOf(opp, 'absorbNext').some(e => e.keep)) {
    w.damage *= smart ? 0.2 : 0.6;
    w.dispel += smart ? 0.6 : 0.2;
  }
  // With ward boost on, a worn ward (under WARD_BOOST_AI_HP) is worth topping up rather than left alone
  // With layers, a healthy ward with room for another layer still invites one (WARD_LAYER_AI)
  const roomForLayer = layersOfKind(me, 'magic') < WARD_RULES.layers;
  if (wardHpOfKind(me, 'magic') >= (WARD_RULES.boost ? WARD_BOOST_AI_HP : 15)) {
    w.protect = roomForLayer ? WARD_LAYER_AI : 0.2;
    // a stack with no ward against one kind of the foe's damage: cover it
    if (smart && roomForLayer && !hasWardOfKind(me, 'magic')) w.protect += 0.4;
  }
  // A real physical threat and no skin yet: Steelhide is worth a Protection pick
  if (smart && !skinOn(me) && canSkin(who) && !skinLent(who) && physThreat(tgt) >= AI_ACTIONS.skinThreat)
    w.protect += AI_ACTIONS.skinWeight;
  else {
    if (foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 2))) w.protect += 0.35;
    if (me.hp < me.maxHp * 0.35) w.protect += 0.35;
  }
  // A pending miss (Vanish, Foresight) already covers the next strike: protecting again is mostly wasted
  if (smart && effectsOf(me, 'absorbNext').length) w.protect *= 0.45;
  // Siphon a foe who has saved up: the steal can leave them short of the spell they saved for
  const siphon = sigSpells(who, 'dispel').find(
    sp => sp.el.action && sp.el.action.type === 'siphon' && !sigBlocked(who, sp, 1)
  );
  const siphonNow = smart && siphon && opp.mana >= elemCost(tgt, 'damage', 3) && me.mana <= MAX_MANA - 3;
  if (siphonNow) w.dispel += 0.6;
  // Last round of my miss/dodge cover: spend it on a Siphon or a strike — the foe's strike would be wasted
  const cover = me.effects.filter(e => e.type === 'dodge' || (e.type === 'absorbNext' && !e.keep));
  // Vanished: a strike would reveal me, so siphon, ward up or rest instead
  // Strike from hiding: picks are secret, and a foe facing a Vanish rarely picks a strike, so the reveal
  // seldom costs anything (strikeLast: only in the Vanish's last round; strikeAny: any round of it)
  const veilOn = effectsOf(me, 'absorbNext').find(e => e.keep);
  const hideStrike =
    smart &&
    veilOn &&
    (!COMBO_LINES ||
      COMBO_LINES.includes('strikeAny') ||
      (COMBO_LINES.includes('strikeLast') && veilOn.rounds <= 1));
  if (hideStrike) w.damage += 0.8;
  else if (veilOn) {
    w.damage *= smart ? 0.3 : 0.7;
    w.dispel += smart ? 0.4 : 0.1;
  }
  if (smart && cover.length && cover.every(e => e.rounds === 1)) {
    w.protect *= 0.3;
    w.damage += 0.5;
    if (siphon) w.dispel += 0.6;
  }
  // Keep a screen of skeletons up; batter through the foe's (dispels can't touch them)
  const guardSp = guardSpell(who),
    myGuards = guardCount(me),
    oppGuards = guardCount(opp);
  if (guardSp && guardLow(who)) w.protect += smart ? 1.2 : 0.6;
  if (oppGuards) {
    w.damage += (smart ? 0.25 : 0.1) * oppGuards;
    if (!oppWard) w.dispel *= 0.5;
  }
  if (ganged) {
    w.protect += hasWard(me) && me.shieldHp >= 25 ? 0.4 : 1.2;
    w.damage *= 0.8;
  }
  // An encounter: every foe is a fighter, all blows, so magic wards and seals are wasted. Protection means
  // Steelhide (kept topped up), a body screen, a non-ward signature (Blink, Stonesoul…) or a Guard
  const allBlows = smart && foesOf(who).every(isFighter);
  if (allBlows) {
    const skinWant = canSkin(who) && skinWorn(who, 0.5);
    delete w.seal;
    w.protect = skinWant ? AI_ENCOUNTER.skin : AI_ENCOUNTER.protect;
    if (bladeFoes(who).length && wardHpOfKind(me, 'magic') < AI_ENCOUNTER.bladeWardHp)
      w.protect += AI_ENCOUNTER.bladeWard;
    if (guardSp && guardLow(who)) w.protect += 1.2;
    if (me.hp < me.maxHp * 0.35) w.protect += 0.3;
    w.dispel = myCurses ? 0.5 : hexes ? 0.25 * hexes : 0;
  }
  if (seatCfg(who).aiBrawler) {
    w.damage += AI_BRAWLER.damageW;
    w.protect += AI_BRAWLER.protectW;
    if (!effectsOf(me, 'forgefist').length) w.protect += 0.5;
  }
  const free = hasFreeSpell(who);
  if (free) w.damage += 1.2; // a free spell: make it a big strike
  // Siren's Veil (Thessaly): turn to it when foes are coming for her and there's someone else on her side to look at
  if (smart && w.protect > 0 && !effectsOf(me, 'veil').length && alliesOf(who).length) {
    const g = ELEMENTS.map(e => ({ e: e.id, s: slotAt(who, 'protect', e.id) })).find(
      x => x.s && x.s.kind === 'sig' && x.s.sp.el.effect && x.s.sp.el.effect.type === 'veil'
    );
    if (g && sectorOk(who, 'protect', g.e, 1) && sigCost(who, g.s.sp, 1) <= me.mana) {
      const aimed = (me.aimHistory || []).slice(-1)[0] || 0;
      if (aimed) w.protect += AI_VEIL.aimed * aimed;
    }
  }
  // Bewitched: my next strike would hit me, so don't strike — cleanse it, or play around it
  if (effectsOf(me, 'bewitch').length) {
    w.damage *= smart ? 0.15 : 0.6;
    w.dispel += smart ? 0.8 : 0.3;
  }
  const cats = Object.keys(w).filter(c => (c === 'seal' ? canSeal(who) : elemCanPick(who, c)) && w[c] > 0);
  if (!cats.length) return { type: 'el', cat: 'pass', ok: true };
  let r = _rng() * cats.reduce((sum, c) => sum + w[c], 0),
    cat = cats[0];
  for (const c of cats) {
    r -= w[c];
    if (r <= 0) {
      cat = c;
      break;
    }
  }
  const ok = _rng() < (smart ? 0.9 : 0.78);
  if (cat === 'seal')
    return { type: 'el', cat: 'protect', elem: me.shieldType, tier: 1, self: true, target: who, ok };
  if (allBlows && cat === 'protect') {
    const ep = aiEncounterProtect(who, tgt, ok);
    if (ep) return ep;
  }
  const physAct = aiPhysAction(who, cat, tgt, smart);
  if (physAct) return physAct;
  // Aiming at a wizard who can phase: if they usually do, hold off — hit someone else, or ward up instead
  let aimTgt = tgt;
  if (PHASE.smartAI && phaseReady(tgt) && (cat === 'damage' || cat === 'dispel')) {
    const ts = gs[tgt],
      rate = ((ts.phaseUses || 0) + 0.5) / ((ts.phaseChances || 0) + 4);
    if (_rng() < rate * (smart ? 1.5 : 0.7)) {
      const others = foesOf(who).filter(f => f !== tgt && !phaseReady(f));
      if (others.length) aimTgt = others.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b));
      else if (elemCanPick(who, 'protect')) cat = 'protect';
    }
  }

  // Each sector of the wheel is a plain element or one of this character's signature spells (the hide,
  // Cleanse and Seal sectors are weighed above, through their own picks)
  const sectors = ELEMENTS.map(e => ({ elem: e.id, slot: slotAt(who, cat, e.id) }))
    .filter(x => (!x.slot || x.slot.kind === 'sig') && sectorOk(who, cat, x.elem, 1))
    .map(x => ({ elem: x.elem, sp: x.slot ? x.slot.sp : null }));
  let plain = sectors.filter(x => !x.sp);
  let sigs = sectors.filter(x => x.sp && aiSigSensible(who, x.sp, tgt));
  if (allBlows && cat === 'protect') {
    // no magic wards against fighters: keep only signatures that help against blows
    plain = [];
    sigs = sigs.filter(
      x =>
        x.sp.el.kind !== 'ward' &&
        !x.sp.el.ward &&
        !(x.sp.el.effect && (x.sp.el.effect.magicOnly || x.sp.el.effect.type === 'counter'))
    );
    if (!sigs.length) return { type: 'el', cat: 'protect', act: 'guard', target: tgt, ok: true };
  }
  const cleanseOk = cat === 'dispel' && myCurses && canCleanse(who, 1);
  // Cleanse at the ring that clears what's on us (1 / 2 / all), or the biggest we can afford
  const cleanse = () => {
    let tier = smart ? Math.min(3, cursesOf(me).length) : 1;
    while (tier > 1 && elemCost(who, 'dispel', tier) > me.mana) tier--;
    return { type: 'el', cat, elem: slotOf(who, 'cleanse'), tier, self: true, target: who, ok };
  };
  if (cleanseOk && ((smart && effectsOf(me, 'bewitch').length) || (!oppWard && !oppBuffs)) && _rng() < 0.7)
    return cleanse();
  // Combos: a pending miss behind a dodge survives the strikes it dodges (Blink, then Vanish),
  // and a buff that raises a ward shields the buffs already up from Dispel (Vanish, then Blink)
  const sigWeight = sp => {
    if (!smart) return 1;
    const e = sp.el.effect || {};
    let v = 1;
    if (e.type === 'absorbNext' && !e.keep && effectsOf(me, 'dodge').length) v += 2;
    if (sp.el.ward && buffsOf(me).length && !hasWard(me)) v += 2;
    if (e.type === 'warding' && hasWard(me) && !effectsOf(me, 'warding').length) v += 2;
    if (ELEM_WARD_ROUNDS && e.extend && hasWard(me)) v += 2; // Ward holds a standing ward up longer
    if (sp === siphon && (siphonNow || cover.length)) v += 2;
    if (e.type === 'enthral' && (hasWard(me) || effectsOf(opp, 'spellbind').length)) v += 2;
    if (e.type === 'danse') v += guardCount(me); // more dancers, more worth it
    // Siren's Veil: worth it once foes are coming for her, or she's worse off than an ally they could go for instead
    if (e.type === 'veil') {
      const mine = me.hp / me.maxHp;
      if (gangers.length || alliesOf(who).some(a => gs[a].hp / gs[a].maxHp > mine + 0.1)) v += 2;
    }
    // Infernal Gate: worth opening when the foe can afford to strike; with the Mantle on, hit hardest
    if (e.type === 'gate' && foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 2))) v += 1.5;
    if (mantle && sp.el.kind === 'strike') v += (sp.el.power || 0) >= 20 ? 3 : 1;
    return v;
  };
  const combo = sigs.some(x => sigWeight(x.sp) > 1);
  let choice = null;
  // A plain dispel with no ward or buff to hit does nothing: cast a curse instead when there's one to cast
  const idleDispel = cat === 'dispel' && !oppWard && !oppBuffs;
  const guardSec = cat === 'protect' && guardLow(who) && sigs.find(x => x.sp === guardSp);
  // Danse Macabre: set the dead dancing while there are dancers — more readily the more there are
  const danseSec =
    cat === 'protect' && myGuards > 0 && sigs.find(x => x.sp.el.effect && x.sp.el.effect.type === 'danse');
  if (danseSec && _rng() < (smart ? 0.35 + 0.15 * myGuards : 0.25)) choice = danseSec;
  else if (guardSec && _rng() < (smart ? 0.85 : 0.5)) choice = guardSec;
  else if (sigs.length && (!plain.length || idleDispel || _rng() < (smart ? (combo ? 0.8 : 0.45) : 0.3))) {
    let r = _rng() * sigs.reduce((a, x) => a + sigWeight(x.sp), 0);
    choice = sigs.find(x => (r -= sigWeight(x.sp)) <= 0) || sigs[0];
  } else if (plain.length) {
    const pickFrom = list => list[Math.floor(_rng() * list.length)];
    const has = id => plain.find(x => x.elem === id);
    choice = pickFrom(plain);
    if (cat === 'dispel' && oppWard && has(opposedElem(opp.shieldType)) && _rng() < (smart ? 0.8 : 0.4))
      choice = has(opposedElem(opp.shieldType));
    // Strike with whichever element the foe's ward takes more from
    if (cat === 'damage' && oppWard && smart) {
      // A ward stops only its own kind: strike through a hole if there is one
      const holeP = !hasWardOfKind(opp, 'physical'),
        holeM = !hasWardOfKind(opp, 'magic');
      const phys = plain.filter(x => strikeKind(x) === 'physical'),
        mag = plain.filter(x => strikeKind(x) !== 'physical');
      if (holeP && phys.length && _rng() < 0.85) choice = pickFrom(phys);
      else if (holeM && mag.length && _rng() < 0.85) choice = pickFrom(mag);
      else {
        const best = plain.filter(x => x.elem === opposedElem(opp.shieldType)); // the ward's opposite unravels it
        if (best.length) choice = pickFrom(best);
      }
    }
    if (cat === 'protect') {
      const roll = _rng();
      // A ward whose opposite the foe can't cast can't be unravelled by them; else avoid the one they just used
      const safe = plain.filter(x => foesCantCast(who, opposedElem(x.elem)));
      if (safe.length && roll < (smart ? 0.7 : 0.25)) choice = pickFrom(safe);
      else if (opp.lastElem && roll < (smart ? 0.8 : 0.4)) {
        const off = plain.filter(x => opposedElem(x.elem) !== opp.lastElem);
        if (off.length) choice = pickFrom(off);
      }
      // Layered wards, step 1: top up my own ward rather than throw it away — unless the foe just
      // used its element (they're set up to unravel it)
      // With room for another layer and a healthy ward, a new element (the pick above) layers instead
      const same = WARD_RULES.boost && hasWard(me) && has(me.shieldType);
      const layering =
        layersOfKind(me, 'magic') < WARD_RULES.layers && wardHpOfKind(me, 'magic') >= WARD_BOOST_AI_HP;
      if (layering && choice && choice.elem === me.shieldType) {
        const off = plain.filter(x => x.elem !== me.shieldType);
        if (off.length) choice = pickFrom(off);
      } else if (
        same &&
        !layering &&
        opp.lastElem !== opposedElem(me.shieldType) &&
        _rng() < (smart ? 0.75 : 0.4)
      )
        choice = same;
      // Physical or magic: raise (or layer) the kind of ward the foe's damage calls for
      if (smart && choice && !(choice === same && !layering)) {
        const want = aiWantWardKind(who, tgt);
        if (wardKind(choice.elem) !== want) {
          const alt = plain.filter(x => wardKind(x.elem) === want && !(layering && x.elem === me.shieldType));
          if (alt.length) choice = pickFrom(alt);
        }
      }
    }
  } else if (sectors.length) choice = sectors[Math.floor(_rng() * sectors.length)]; // anything beats waiting
  if (cat === 'damage' && boost && boost.elem) {
    const s = sectors.find(x => x.elem === boost.elem);
    if (s) choice = s;
  }
  if (!choice && cleanseOk) return cleanse();
  // a wizard who hasn't learnt this wheel's magic (the hero's held-back sparring partners) uses its Action
  if (!choice)
    return knownOf(who) && ACTIONS[cat]
      ? { type: 'el', cat, act: ACTIONS[cat].id, target: tgt, ok: true }
      : { type: 'el', cat: 'pass', ok: true };

  let tier = 3;
  while (tier > 1 && !sectorOk(who, cat, choice.elem, tier)) tier--;
  // Sometimes hold mana back — but not when ganged up on: big wards, and Greater strikes that hit them all
  // A sealed ward: with sealBlocks, any dispel only breaks the seal, so break it with the cheapest ring
  // that's strong enough; without, only a Greater one gets through, so don't hold back
  const sealedFoe = cat === 'dispel' && smart && opp.wardSealed && !choice.sp;
  if (cat === 'dispel' && guardedFoe && !choice.sp && sectorOk(who, cat, choice.elem, 3)) tier = 3; // only a Greater one gets through
  if (sealedFoe && WARD_RULES.sealBlocks) {
    const p = ELEM_CATS.dispel.power,
      t = [1, 2, 3].find(t => p[t - 1] >= (WARD_RULES.sealSoak || 0) && sectorOk(who, cat, choice.elem, t));
    if (t) tier = t;
  } else if (
    tier > 1 &&
    !free &&
    !(sealedFoe && tier === 3) &&
    !(guardedFoe && cat === 'dispel' && tier === 3) &&
    !(ganged && cat !== 'dispel') &&
    _rng() < 0.4
  )
    tier--;
  // Control's inner ring only stops the foe: if it has friends to turn on, reach for the ring that turns it,
  // a ring further for every ring of the foe's resistance (controlResist), as far as she can
  const ctlSp = choice.sp && choice.sp.el.effect && choice.sp.el.effect.type === 'control';
  if (ctlSp) {
    const want = Math.min(3, (alliesOf(aimTgt).length ? 2 : 1) + controlResist(aimTgt));
    for (let t = want; t > tier; t--)
      if (sectorOk(who, cat, choice.elem, t) && sigCost(who, choice.sp, t) <= gs[who].mana) {
        tier = t;
        break;
      }
  }
  const elem = choice.elem;
  const pick = choice.sp
    ? { type: 'el', cat, elem, tier, sig: choice.sp.id, target: aimTgt, ok }
    : { type: 'el', cat, elem, tier, self: false, target: aimTgt, ok };
  if (choice.sp && choice.sp.el.effect && choice.sp.el.effect.type === 'enthral')
    pick.call = aiEnthralCall(who, aimTgt, smart);
  // Team games: shield a team-mate who's worse off — lower on HP, unwarded, or the one the foes went for
  if (cat === 'protect' && canShareProtection(who, pick)) {
    const need = w =>
      gs[w].hp / gs[w].maxHp -
      (hasWard(gs[w]) ? 0.2 : 0) -
      (((gs.focus && gs.focus[w]) || []).length >= 2 ? 0.25 : 0);
    const mate = alliesOf(who)
      .filter(a => need(a) < need(who) - 0.15)
      .sort((a, b) => need(a) - need(b))[0];
    if (mate && _rng() < (smart ? 0.75 : 0.4)) pick.ally = mate;
  }
  return pick;
}

function elemStatusTags() {
  const tags = [];
  if (suddenDeathLevel())
    tags.push(
      `<span class="status-tag sudden">⚡ SUDDEN DEATH · damage ×${suddenDeathMult().toFixed(2)} · +${suddenDeathMana()} mana</span>`
    );
  PLAYERS.forEach(w => {
    const st = gs[w],
      name = seatCfg(w).name;
    if (hasFreeSpell(w)) tags.push(`<span class="status-tag ward">✨ ${name} FREE SPELL</span>`);
    if (hasWard(st)) {
      const el = elemById(st.shieldType);
      tags.push(
        `<span class="status-tag ward">🛡 ${name} ${el.id === 'guard' ? '' : el.icon + ' '}${el.id === 'guard' ? 'GUARD' : el.name.toUpperCase() + ' WARD'} ${wardLabel(st)}${ELEM_WARD_ROUNDS ? ' (' + st.shield + ')' : ''}</span>`
      );
    }
    (st.effects || [])
      .filter(e => e.type !== 'minion')
      .forEach(e => {
        tags.push(
          `<span class="status-tag ${e.kind === 'curse' ? 'timedrain' : 'regen'}">${e.icon} ${name} ${e.name.toUpperCase()}${e.type === 'skin' ? ' ' + e.hp + (e.bark ? ' +' + Object.values(e.bark).reduce((a, b) => a + Math.max(0, b), 0) : '') : ''}${e.charges > 1 ? ' ×' + e.charges : ''}${e.rounds != null ? ' (' + e.rounds + ')' : ''}${e.frayed ? ' 🌀' : ''}</span>`
        );
      });
    // A totem shows its own HP (it's smashed, not dispelled)
    effectsOf(st, 'minion')
      .filter(m => m.minion === 'totem')
      .forEach(m => {
        tags.push(
          `<span class="status-tag regen">${m.icon} ${name} ${m.name.toUpperCase()} ${m.hp} HP</span>`
        );
      });
    const minions = effectsOf(st, 'minion').filter(m => m.minion !== 'totem');
    if (minions.length)
      tags.push(
        `<span class="status-tag foresight">${minions.map(m => m.icon).join('')} ${name} ×${minions.length}</span>`
      );
  });
  return tags;
}

// Returns committed action object for AI without executing — used by simultaneous resolution
function aiChooseSync(who) {
  if (trainingMode && !trainingAI) return { type: 'el', cat: 'pass', ok: true };
  return elemAIChoose(who);
}

// ── RETRY SCREEN ───────────────────────────────────────────
function showRetryScreen() {
  if (retryCountdownId) {
    clearInterval(retryCountdownId);
    retryCountdownId = null;
  }
  const overlay = document.getElementById('retry-overlay');
  const cdEl = document.getElementById('retry-countdown');
  const btn = document.getElementById('retry-btn');
  let timeLeft = 10;

  // Populate opponent taunt
  if (p2Cfg && p2Cfg.taunts && p2Cfg.taunts.length) {
    const taunt = p2Cfg.taunts[Math.floor(_rng() * p2Cfg.taunts.length)];
    document.getElementById('retry-portrait').src = 'portraits/small/' + p2Key + '.jpg';
    document.getElementById('retry-portrait').alt = p2Cfg.name;
    document.getElementById('retry-taunt-text').textContent = '“' + taunt + '”';
    document.getElementById('retry-taunt-attr').textContent = '— ' + p2Cfg.name + ', ' + p2Cfg.title;
    document.getElementById('retry-taunt-attr').style.color = p2Cfg.col || '#f0cc6a';
    document.getElementById('retry-taunt-bubble').style.borderColor = p2Cfg.col || '#f0cc6a';
  }

  overlay.style.animation = 'none';
  overlay.offsetHeight; // force reflow to restart CSS animation
  overlay.classList.add('active');
  cdEl.textContent = timeLeft;
  cdEl.classList.remove('urgent');

  retryCountdownId = setInterval(() => {
    timeLeft--;
    cdEl.textContent = timeLeft;
    if (timeLeft <= 3) cdEl.classList.add('urgent');
    if (timeLeft <= 0) {
      clearInterval(retryCountdownId);
      retryCountdownId = null;
      onRetryExpired(overlay);
    }
  }, 1000);

  btn.onclick = () => {
    clearInterval(retryCountdownId);
    retryCountdownId = null;
    onRetryContinue(overlay);
  };
}

function onRetryContinue(overlay) {
  overlay.classList.remove('active');
  anim('p1', 'cast', 1200);
  const px = seatX('p1'),
    py = bH * 0.65;
  spawnParts(px, py, p1Cfg.col, 28);
  spawnParts(px, py - bH * 0.06, '#ffffff', 14);
  addFloat(px, py, '✨ CONTINUE!', '#f0cc6a', 14);
  setTimeout(() => {
    battleRunning = false;
    startNextBattle();
  }, 1400);
}

function onRetryExpired(overlay) {
  if (aiTid) {
    clearTimeout(aiTid);
    aiTid = null;
  }
  overlay.style.transition = 'background 0.8s ease-in';
  overlay.style.background = 'rgba(0,0,0,0.96)';
  setTimeout(() => {
    battleRunning = false;
    gameEnded = false;
    overlay.classList.remove('active');
    overlay.style.transition = '';
    overlay.style.background = '';
    showScreen('title-screen');
  }, 900);
}

// The round limit is reached (long duels set to Draw): nobody wins
function timeUp() {
  gs.timeUp = true;
  if (simMode) {
    gameEnded = true;
    simOutcome = 'draw';
    return;
  }
  if (PLAYERS.length > 2) showMultiEnd(null);
  else endGame('draw');
}
// 3–4 seats: whoever lands a knock-out claims a bounty, so allies race each other for the kill
const ELEM_KO_BOUNTY = { hp: 12, mana: 5 };
// 3–4 seats: knock out every seat at 0 HP; the duel ends when one team (or nobody) is left
// Durin's binding in a Delve fight: once a round, an Echo foe at half its HP or less, while he stands
// what he can bind: Echoes and elementals, and anyone the fight names (`also`: Kael Ironvein)
const bindable = (B, w) => seatCfg(w).trait === 'echo' || (B.also || []).includes(seatKey(w));
function exploreBind() {
  const B = exploreFight && exploreFight.bind;
  if (!B || gs.bindRound === gs.round) return;
  const me = seatTeam('p1');
  const by = PLAYERS.find(
    w => gs[w] && !gs[w].out && gs[w].hp > 0 && seatTeam(w) === me && seatKey(w) === B.by
  );
  if (!by) return;
  const foes = PLAYERS.filter(w => gs[w] && seatTeam(w) !== me);
  for (let i = 0; i < foes.length; i++) {
    const w = foes[i],
      st = gs[w];
    if (st.out || st.hp <= 0 || st.hp > st.maxHp / 2 || !bindable(B, w)) continue;
    // `never`: foes he can't bind this time (the Mountain's Heart, until its ring is engraved); `cost`: runes each
    if ((B.never || []).includes(seatKey(w))) continue;
    const rune = (B.silver || []).includes(seatKey(w)) ? 'silverrune' : 'rune',
      cost = (B.cost && B.cost[seatKey(w)]) || 1;
    if (!(B.runes[rune] >= cost)) continue;
    B.runes[rune] -= cost;
    B.used[rune] = (B.used[rune] || 0) + cost;
    B.bound.push(i);
    gs.bindRound = gs.round;
    st.hp = 0;
    st.bound = true;
    addFloat(seatX(w), bH * 0.22, '✨ Bound by ' + seatCfg(by).name + '!', '#ffe28a', 15);
    if (!simMode)
      vfxRing(seatX(w), wizFeetY(), ['#ffe28a', '#fff2b0', '#e2b84c'], 26, {
        r: 0.1,
        ry: 0.03,
        spd: 0.5,
        lift: -0.4,
        out: false,
        noGrav: true,
        dec: 0.012
      });
    return;
  }
}
function eliminateSeats() {
  dmgSource = null;
  exploreBind();
  const down = activeSeats().filter(w => gs[w].hp <= 0);
  down.forEach((w, i) => {
    const st = gs[w];
    st.out = true;
    st.effects = [];
    st.wardInner = [];
    st.wardSealed = false;
    st.shield = 0;
    st.shieldHp = 0;
    st.shieldType = null;
    syncMinionVisuals(st);
    gs[w + 'anim'] = st.calmed ? 'idle' : 'death';
    (gs.outOrder || (gs.outOrder = [])).push({ who: w, round: gs.round });
    if (st.calmed)
      addFloat(seatX(w), bH * (0.2 + 0.06 * i), '🌿 ' + seatCfg(w).name + ' settles down', '#9be8a8', 16);
    else addFloat(seatX(w), bH * (0.2 + 0.06 * i), '☠ ' + seatCfg(w).name + ' is out!', '#ff6677', 15);
  });
  down.forEach(w => {
    const by = (gs.roundDmg || {})[w] || {},
      most = Math.max(0, ...Object.values(by));
    const top = Object.keys(by).filter(src => by[src] === most && most > 0 && gs[src] && !gs[src].out);
    const k = top.length ? top[Math.floor(_rng() * top.length)] : null,
      ks = k && gs[k];
    if (!ks || ks.out || ks.hp <= 0 || (!ELEM_KO_BOUNTY.hp && !ELEM_KO_BOUNTY.mana)) return;
    if (seatCfg(w).fighter || seatCfg(k).fighter) return; // encounters: no bounty either way
    if (gs[w].bound) return;
    const hp0 = ks.hp,
      mana0 = ks.mana;
    ks.hp = Math.min(ks.maxHp, ks.hp + ELEM_KO_BOUNTY.hp);
    ks.mana = Math.min(MAX_MANA, ks.mana + ELEM_KO_BOUNTY.mana);
    (gs.koBy || (gs.koBy = {}))[w] = k;
    // Name the fallen wizard so the reward isn't mistaken for whatever spell was resolving
    const kx = seatX(k),
      gain = [
        ks.hp > hp0 ? '+' + (ks.hp - hp0) + ' HP' : '',
        ks.mana > mana0 ? '+' + (ks.mana - mana0) + ' Mana' : ''
      ]
        .filter(Boolean)
        .join(' ');
    addFloat(kx, bH * 0.2, "🏆 KO'd " + seatCfg(w).name + '!', '#f0cc6a', 15);
    if (gain) addFloat(kx, bH * 0.27, 'Bounty: ' + gain, '#f0cc6a', 12);
    if (!simMode) {
      vfxRing(kx, wizFeetY(), ['#f0cc6a', '#fff2b0', '#ffffff'], 22, {
        r: 0.09,
        ry: 0.025,
        spd: 0.6,
        lift: -0.6,
        out: true,
        noGrav: true,
        dec: 0.015
      });
      vfxFountain(kx, wizMidY(kx), ['#f0cc6a', '#ffe27a', '#ffffff'], 18, {
        spread: 0.5,
        min: 0.8,
        var: 1.6,
        w: 0.08,
        lift: -0.3,
        sz: 2.5,
        dec: 0.012
      });
    }
  });
  const teams = [...new Set(activeSeats().map(seatTeam))];
  if (teams.length > 1) return;
  if (survival && teams[0] === 'A' && waveCleared()) return; // Survival: on to the next wave
  if (simMode) {
    gameEnded = true;
    simOutcome = teams.length ? teams[0] : 'draw';
    return;
  }
  if (multiMode) showMultiEnd(teams[0] || null);
  else endGame(teams.length ? teams[0] === seatTeam('p1') : 'draw');
}
// Results of a 3–4 wizard duel: the winner(s), then everyone else by when they were knocked out
function showMultiEnd(team) {
  if (fieldHooks) return fieldHooks.battleEnd(team);
  if (gameEnded) return;
  gameEnded = true;
  gs.myTurn = false;
  gs.busy = true;
  const winners = team ? PLAYERS.filter(w => seatTeam(w) === team) : [];
  if (exploreFight) {
    const won = team === seatTeam('p1');
    exploreFight.won = won;
    trackLows();
    const faded = PLAYERS.some(w => tempHp(w) > 0);
    exploreFight.allyHp = [...Array(exploreFight.allies)].map((_, i) => {
      const w = 'p' + (i + 2);
      return gs[w] && !gs[w].out
        ? Math.max(0, gs[w].lowHp != null ? Math.min(gs[w].hp, gs[w].lowHp) : gs[w].hp)
        : 0;
    });
    exploreFight.allyArmour = [...Array(exploreFight.allies)].map(
      (_, i) => !!gs['p' + (i + 2)] && armourBrokeFor('p' + (i + 2))
    );
    exploreFight.allySpent = [...Array(exploreFight.allies)].map(
      (_, i) => !!(gs['p' + (i + 2)] && gs['p' + (i + 2)].spent)
    );
    exploreFight.allyGuards = [...Array(exploreFight.allies)].map((_, i) =>
      gs['p' + (i + 2)] ? guardsLeft('p' + (i + 2)) : null
    );
    // what's left of the other side, and of you (the Moriquende turns a lost fight into losses on both sides)
    const foeSeats = PLAYERS.filter(w => seatTeam(w) !== seatTeam('p1'));
    const foeMax = foeSeats.reduce((t, w) => t + gs[w].maxHp, 0) || 1;
    exploreFight.info = {
      foeLeft: foeSeats.reduce((t, w) => t + (gs[w].out ? 0 : Math.max(0, gs[w].hp)), 0) / foeMax,
      hpEnd: Math.max(
        0,
        carriesWounds('p1') && gs.p1.lowHp != null ? Math.min(gs.p1.hp, gs.p1.lowHp) : gs.p1.hp
      ),
      maxHp: gs.p1.maxHp,
      rounds: gs.round,
      // each foe seat's HP left (as a share of its max), and the ones Durin bound (by foe index)
      foeHp: foeSeats.map(w => (gs[w].out ? 0 : Math.max(0, gs[w].hp) / gs[w].maxHp)),
      bound: exploreFight.bind ? exploreFight.bind.bound.slice() : [],
      runesUsed: exploreFight.bind ? Object.assign({}, exploreFight.bind.used) : {}
    };
    // the temporary healing fades off the bars before the result comes up
    if (faded)
      setTimeout(() => {
        settleLows();
        refreshMultiHUD();
      }, 700);
    setTimeout(() => {
      battleRunning = false;
      document.getElementById('ovico').textContent = won ? '✦' : '☠';
      const title = document.getElementById('ovtitle');
      const T = exploreFight.text || {};
      title.textContent = won
        ? T.winTitle || 'The Echoes Scatter'
        : T.loseTitle || (gs.timeUp ? 'Driven Back' : 'Overcome');
      title.style.color = won ? seatCfg('p1').col : '#ff6677';
      document.getElementById('ovdesc').textContent = won
        ? T.win || 'They will gather again at the Wound, in time. For now, the street is yours.'
        : T.lose || seatCfg('p1').name + ' falls back, burnt and bruised, to the last safe place.';
      if (faded && won)
        document.getElementById('ovdesc').textContent += ' The healing of the fight fades with it.';
      document.getElementById('btn-continue').textContent = 'Back to the Map';
      document.getElementById('overlay').classList.add('active');
    }, 1800);
    return;
  }
  recordMulti(team, winners);
  const names = ws => ws.map(w => seatCfg(w).name).join(' & ');
  if (survival) {
    // The end of a Survival run: every wave cleared, or how far the wizard got
    const won = team === seatTeam('p1'),
      n = SURVIVAL_WAVES.length,
      wv = SURVIVAL_WAVES[survival.wave];
    const cleared = won ? n : survival.wave,
      prev = survivalBest()[survival.wizKey] || 0;
    saveSurvivalBest(survival.wizKey, cleared);
    setTimeout(() => {
      battleRunning = false;
      document.getElementById('ovico').textContent = won ? '🏆' : '☠';
      const title = document.getElementById('ovtitle');
      title.textContent = won
        ? 'Survived Every Wave!'
        : gs.timeUp
          ? 'Held to a Standstill'
          : 'Fell on Wave ' + (survival.wave + 1);
      title.style.color = won ? seatCfg('p1').col : '#ff6677';
      const name = seatCfg('p1').name;
      document.getElementById('ovdesc').textContent =
        (won
          ? `${name} cut through all ${n} waves, ${wv.name} last.`
          : `${name} cleared ${cleared} of ${n} waves before the ${wv.name} won.`) +
        (cleared > prev ? '  ·  New best!' : prev ? `  ·  Best: ${prev}` : '');
      document.getElementById('btn-continue').textContent = 'Back to Title';
      document.getElementById('overlay').classList.add('active');
    }, 1800);
    return;
  }
  const out = (gs.outOrder || [])
    .slice()
    .reverse()
    .filter(o => !winners.includes(o.who));
  const places = [];
  if (winners.length) places.push(names(winners));
  else if (gs.timeUp) places.push(names(activeSeats())); // everyone still standing shares first
  out.forEach((o, i) => {
    if (i && o.round === out[i - 1].round) places[places.length - 1] += ' & ' + seatCfg(o.who).name;
    else places.push(seatCfg(o.who).name);
  });
  setTimeout(() => {
    battleRunning = false;
    document.getElementById('ovico').textContent = winners.length ? '🏆' : '⚡';
    const title = document.getElementById('ovtitle');
    title.textContent = !winners.length
      ? gs.timeUp
        ? "⌛ Time's Up — A Draw!"
        : 'Everyone Fell — A Draw!'
      : team.length === 1
        ? 'Team ' + team + ' Wins!'
        : names(winners) + (winners.length > 1 ? ' Win!' : ' Wins!');
    title.style.color = winners.length ? seatCfg(winners[0]).col : '#ff8844';
    document.getElementById('ovdesc').textContent = places
      .map((n, i) => ['1st', '2nd', '3rd', '4th'][i] + ' ' + n)
      .join('  ·  ');
    document.getElementById('btn-continue').textContent = 'Back to Title';
    document.getElementById('overlay').classList.add('active');
  }, 1800);
}
function endMultiMode() {
  multiMode = false;
  multiPicks = [];
  survival = null;
  encounterPending = false;
  setupSeats(null);
  document.getElementById('battle-screen').classList.remove('multi');
  document.getElementById('hud').classList.remove('multi');
  document.getElementById('btn-continue').textContent = 'Continue';
}
function startMultiBattle(list) {
  const seats =
    list ||
    multiPicks.map((key, i) => ({
      key,
      human: multiSetup.human[i],
      team: multiSetup.format === '2v2' ? (i < 2 ? 'A' : 'B') : undefined
    }));
  setupSeats(seats);
  p1Key = seats[0].key;
  p1Cfg = seats[0].cfg || defOf(p1Key);
  p2Key = seats[1].key;
  p2Cfg = seats[1].cfg || defOf(p2Key);
  tournamentQueue = [];
  twoPlayerMode = false;
  trainingMode = false;
  document.getElementById('btn-training-menu').style.display = 'none';
  document.getElementById('battle-screen').classList.add('multi');
  document.getElementById('hud').classList.add('multi');
  loadSprites();
  newState();
  buildMultiHUD();
  updateActionBar(seatCfg('p1'));
  gs.myTurn = false;
  gs.busy = true;
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
  setTimeout(beginPickPhase, 200);
}
// Setup screen: how many wizards, the format, and who is played by a person
function renderMultiSetup() {
  const ov = document.getElementById('multi-overlay');
  if (multiSetup.n < 4) multiSetup.format = 'ffa';
  ov.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === multiSetup.n));
  ov.querySelectorAll('[data-format]').forEach(b => {
    b.classList.toggle('on', b.dataset.format === multiSetup.format);
    b.disabled = b.dataset.format === '2v2' && multiSetup.n < 4;
  });
  let html = '';
  for (let i = 0; i < multiSetup.n; i++) {
    const team = multiSetup.format === '2v2' ? (i < 2 ? 'Team A' : 'Team B') : '';
    html +=
      `<div class="mo-row"><span class="mo-lbl">Wizard ${i + 1}</span><span class="mo-seat-team">${team}</span>` +
      `<button class="mo-opt${multiSetup.human[i] ? ' on' : ''}" data-seat="${i}" data-human="1">Player</button>` +
      `<button class="mo-opt${multiSetup.human[i] ? '' : ' on'}" data-seat="${i}" data-human="0"${i === 0 ? ' disabled' : ''}>AI</button></div>`;
  }
  document.getElementById('mo-seats').innerHTML = html;
  const anyAI = multiSetup.human.slice(0, multiSetup.n).some(h => !h);
  ov.querySelectorAll('[data-aipick]').forEach(b => {
    b.classList.toggle('on', b.dataset.aipick === multiSetup.aiPick);
    b.disabled = !anyAI;
  });
}
// Random AI wizards: fill every AI seat from the current pick up to the next player's seat
function randomAISeat(i) {
  return multiSetup.aiPick === 'random' && !multiSetup.human[i];
}
function fillRandomAISeats() {
  while (multiPicks.length < multiSetup.n && randomAISeat(multiPicks.length)) {
    const pool = Object.keys(CHAR_DEFS).filter(k => !multiPicks.includes(k));
    multiPicks.push(pool[Math.floor(Math.random() * pool.length)]);
  }
}
function labelMultiPick() {
  const i = multiPicks.length,
    lbl = document.getElementById('char-player-label');
  const team = multiSetup.format === '2v2' ? ' · Team ' + (i < 2 ? 'A' : 'B') : '';
  const who = hasProfiles() && multiSetup.human[i] && Profiles.nameOf('p' + (i + 1));
  lbl.textContent = (who || 'Wizard ' + (i + 1)) + (multiSetup.human[i] ? '' : ' (AI)') + team + ': Choose';
  lbl.style.display = '';
}
function checkWin() {
  if (PLAYERS.length > 2) {
    if (!deferWinCheck) eliminateSeats();
    return;
  }
  const p1Dead = gs.p1.hp <= 0,
    p2Dead = gs.p2.hp <= 0;
  if (!p1Dead && !p2Dead) return;
  // Deferred: remember every KO seen until settleWin (a later heal doesn't undo it)
  if (deferWinCheck) {
    pendingWin = {
      p1Dead: p1Dead || !!(pendingWin && pendingWin.p1Dead),
      p2Dead: p2Dead || !!(pendingWin && pendingWin.p2Dead)
    };
    return;
  }
  declareKO(p1Dead, p2Dead);
}

// End a deferred-win window (simultaneous tier or round ticks) and apply any KOs.
function settleWin() {
  deferWinCheck = false;
  if (PLAYERS.length > 2) {
    eliminateSeats();
    return;
  }
  const pw = pendingWin;
  pendingWin = null;
  if (pw) declareKO(pw.p1Dead || gs.p1.hp <= 0, pw.p2Dead || gs.p2.hp <= 0);
  else checkWin();
}

function declareKO(p1Dead, p2Dead) {
  if (simMode) {
    gameEnded = true;
    simOutcome = p1Dead && p2Dead ? 'draw' : p1Dead ? 'p2' : 'p1';
    return;
  }
  if (p1Dead && p2Dead) {
    endGame('draw');
    return;
  }
  if (p1Dead) {
    if (trainingMode) {
      resetTrainingRound('p1');
      return;
    }
    endGame(false);
  } else {
    if (trainingMode) {
      resetTrainingRound('p2');
      return;
    }
    endGame(true);
  }
}

function resetTrainingRound(knockedOut) {
  if (gameEnded) return;
  gameEnded = true;
  gs.myTurn = false;
  gs.busy = true;
  if (aiTid) {
    clearTimeout(aiTid);
    aiTid = null;
  }
  gs[knockedOut + 'anim'] = 'death';

  setTimeout(() => {
    if (!battleRunning) return;
    gs.p1 = newSeat(p1Cfg, p1Key);
    gs.p2 = newSeat(p2Cfg, p2Key);
    gs.p1anim = 'idle';
    gs.p2anim = 'idle';
    gs.parts = [];
    gs.floats = [];
    gs.projs = [];
    gs.beams = [];
    gs.wardUnravels = [];
    gs.siphons = [];
    gs.fireballs = [];
    gs.explosions = [];
    gs.iceCrystals = [];
    gs.iceShards = [];
    gs.boulders = [];
    gs.storms = [];
    gs.elemFx = [];
    gs.tideFx = [];
    gs.counterArcs = [];
    gs.quake = null;
    gs.pending = {};
    const winner = knockedOut === 'p1' ? p2Cfg.name : p1Cfg.name;
    addFloat(bW * 0.5, bH * 0.35, '✨ ' + winner + ' wins — Reset!', '#f0cc6a', 14);
    gameEnded = false;
    gs.myTurn = true;
    gs.busy = false;
  }, 950);
}

// ── PROFILE STATS (js/profiles.js) ──
// Who sits in each seat comes from Profiles.seats (set when a mode starts); guests and AI seats aren't recorded.
const hasProfiles = () => typeof Profiles !== 'undefined';
function playerLabel(who) {
  return (hasProfiles() && Profiles.nameOf(who)) || 'Player ' + (PLAYERS.indexOf(who) + 1);
}
// A 1v1 duel (Arcade or 2 Player): won is true / false / 'draw' from p1's side
function recordDuel(won) {
  if (!hasProfiles()) return;
  if (trainingMode || simMode) {
    Profiles.showSummary([]);
    return;
  }
  const ids = Profiles.seats,
    rounds = gs.round || 0;
  const res = w => (won === 'draw' ? 'draw' : (w === 'p1') === !!won ? 'win' : 'loss');
  const mode = twoPlayerMode ? 'versus' : tournamentQueue.length ? 'arcade' : 'duel';
  const out = ['p1', 'p2']
    .filter(w => ids[w] && (w === 'p1' || twoPlayerMode))
    .map(w => {
      const foe = w === 'p1' ? 'p2' : 'p1';
      const o = {
        mode,
        char: w === 'p1' ? p1Key : p2Key,
        result: res(w),
        rounds,
        foes: [{ char: w === 'p1' ? p2Key : p1Key, pid: twoPlayerMode ? ids[foe] : null }]
      };
      if (mode === 'arcade') {
        o.arcadeStage = tournamentIndex + 1;
        o.arcadeClear = won === true && tournamentIndex >= tournamentQueue.length - 1;
      }
      return Profiles.recordGame(ids[w], o);
    });
  Profiles.showSummary(out);
}
// A 3–4 wizard duel or an Encounter: team is the winning team (null for a draw)
function recordMulti(team, winners) {
  if (!hasProfiles()) return;
  if (simMode) {
    Profiles.showSummary([]);
    return;
  }
  const ids = Profiles.seats,
    rounds = gs.round || 0;
  const out = PLAYERS.filter(w => ids[w] && isHumanSeat(w)).map(w => {
    const result = !team ? 'draw' : seatTeam(w) === team ? 'win' : 'loss';
    // Survival: a run counts as a win only when every wave falls; the profile keeps the waves cleared
    if (survival) {
      const waves = team === seatTeam('p1') ? SURVIVAL_WAVES.length : survival.wave;
      return Profiles.recordGame(ids[w], {
        mode: 'encounter',
        char: seatKey(w),
        result: waves >= SURVIVAL_WAVES.length ? 'win' : 'loss',
        rounds,
        waves,
        foes: []
      });
    }
    // A loss counts against the winners only, not the others who fell too
    const foes = PLAYERS.filter(
      f => seatTeam(f) !== seatTeam(w) && (result !== 'loss' || winners.includes(f))
    ).map(f => ({ char: seatKey(f), pid: ids[f] || null }));
    // Place: the winners share 1st; everyone else by when they fell
    const order = (gs.outOrder || [])
      .slice()
      .reverse()
      .map(o => o.who)
      .filter(x => !winners.includes(x));
    const place = result === 'win' ? 1 : winners.length + order.indexOf(w) + 1;
    return Profiles.recordGame(ids[w], {
      mode: 'multi',
      char: seatKey(w),
      result,
      rounds,
      foes,
      place: place > 0 ? place : null
    });
  });
  Profiles.showSummary(out);
}

function endGame(won) {
  if (gameEnded) return;
  // an Explore fight with two seats (a spar, a lone Echo) ends here, not in eliminateSeats: hand it to
  // the Explore result screen, which sets exploreFight.won for "Back to the Map" (and records nothing)
  if (exploreFight) {
    if (won === 'draw') {
      gs.p1anim = 'death';
      gs.p2anim = 'death';
    } else gs[won ? 'p2anim' : 'p1anim'] = 'death';
    showMultiEnd(won === 'draw' ? null : seatTeam(won ? 'p1' : 'p2'));
    return;
  }
  gameEnded = true;
  recordDuel(won);
  const isDraw = won === 'draw';
  gs.myTurn = false;
  gs.busy = true;
  if (isDraw) {
    gs.p1anim = 'death';
    gs.p2anim = 'death';
  } else {
    gs[won ? 'p2anim' : 'p1anim'] = 'death';
  }

  setTimeout(() => {
    if (twoPlayerMode) {
      battleRunning = false;
      if (isDraw) {
        /* no win points on draw */
      } else {
        if (won) p1MatchWins++;
        else p2MatchWins++;
      }
      const isMatchOver = isDraw || p1MatchWins >= 2 || p2MatchWins >= 2 || matchRound >= 3;
      const winnerCfg = isDraw ? null : won ? p1Cfg : p2Cfg;
      const winnerNum = isDraw ? 0 : won ? 1 : 2;
      const continueBtn = document.getElementById('btn-continue');
      document.getElementById('ovico').textContent = isMatchOver ? '🏆' : '⚔️';
      if (isDraw) {
        document.getElementById('ovtitle').textContent = gs.timeUp
          ? "⌛ Time's Up — A Draw!"
          : '⚡ Double Knock-Out!';
        document.getElementById('ovtitle').style.color = '#ff8844';
      } else {
        document.getElementById('ovtitle').textContent = isMatchOver
          ? playerLabel('p' + winnerNum) + ' Wins the Match!'
          : playerLabel('p' + winnerNum) + ' Wins Round ' + matchRound + '!';
        document.getElementById('ovtitle').style.color = winnerCfg.col;
      }
      const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
      const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
      document.getElementById('ovdesc').textContent =
        p1Cfg.name +
        ' (' +
        playerLabel('p1') +
        '): ' +
        p1s +
        '  vs  ' +
        p2Cfg.name +
        ' (' +
        playerLabel('p2') +
        '): ' +
        p2s;
      continueBtn.textContent = isMatchOver ? 'Back to Title' : 'Fight Round ' + (matchRound + 1) + ' →';
      document.getElementById('overlay').classList.add('active');
      return;
    }
    const inTournament = tournamentQueue.length > 0;
    const isLastFight = tournamentIndex >= tournamentQueue.length - 1;
    const continueBtn = document.getElementById('btn-continue');
    if ((!won || isDraw) && inTournament) {
      // a draw doesn't advance the Arcade: fight again
      showRetryScreen();
      return;
    }
    battleRunning = false;
    if (isDraw) {
      document.getElementById('ovico').textContent = gs.timeUp ? '⌛' : '⚡';
      document.getElementById('ovtitle').textContent = gs.timeUp
        ? "Time's Up — A Draw!"
        : 'Double Knock-Out!';
      document.getElementById('ovtitle').style.color = '#ff8844';
      document.getElementById('ovdesc').textContent = 'Neither wizard could finish the other.';
      continueBtn.textContent = 'Back to Title';
    } else if (!won) {
      document.getElementById('ovico').textContent = '💀';
      document.getElementById('ovtitle').textContent = 'Defeated!';
      document.getElementById('ovtitle').style.color = '#ff4a6e';
      document.getElementById('ovdesc').textContent = 'Your magic was not enough. Study and return!';
      continueBtn.textContent = 'Back to Title';
    } else if (inTournament && isLastFight) {
      document.getElementById('ovico').textContent = '🏆';
      document.getElementById('ovtitle').textContent = 'Arcade Champion!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent =
        'You defeated all challengers and claimed the Arcade trophy!';
      continueBtn.textContent = 'Back to Title';
    } else if (inTournament) {
      const nextKey = tournamentQueue[tournamentIndex + 1];
      const nextName = CHAR_DEFS[nextKey].name;
      document.getElementById('ovico').textContent = '⚔️';
      document.getElementById('ovtitle').textContent = 'Victory!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent = p2Cfg.name + ' falls! Up next: ' + nextName;
      continueBtn.textContent = 'Fight ' + nextName + ' →';
    } else {
      document.getElementById('ovico').textContent = '🏆';
      document.getElementById('ovtitle').textContent = 'Victory!';
      document.getElementById('ovtitle').style.color = '#f0cc6a';
      document.getElementById('ovdesc').textContent = p2Cfg.name + ' falls before your arcane might!';
      continueBtn.textContent = 'Continue';
    }
    document.getElementById('overlay').classList.add('active');
  }, 900);
}

// ── SHARED PUZZLE HELPERS ──────────────────────────────────
const mc = document.getElementById('mcanvas');
const mx = mc.getContext('2d');

function puzzleFinish(ok, cb) {
  if (mgStandalone) {
    const f = mgStandalone;
    mgStandalone = null;
    mgKnownOverride = undefined;
    f(ok);
    return;
  }
  battleRunning = true;
  lastFrameTime = 0;
  showScreen('battle-screen');
  if (cb) {
    cb(ok);
  }
  startBattleLoop();
}

function setDpadVisible(v) {
  document.getElementById('dpad').style.display = v ? '' : 'none';
}

// ── PUZZLE: BUFF TILE MATCH ─────────────────────────────────
// Circular memory-match minigame for protective buff spells (Shield, Foresight).
// 8 tiles (4 glyph pairs) arranged in a ring. 3 strikes before failure.
// ── MINIGAME PACING (shared) ───────────────────────────────
// Every casting minigame: MG_WATCH_MS to study the glyphs, then MG_INPUT_S to enter them.
// They're set per cast by mgPace (the first line of every glyph launcher): 5 s and 5 s for up to
// four glyphs; a longer hard-mode sequence gets more of both (MG_STEP_MS a glyph, MG_CHUNK_GAP_MS
// between chunks, a second to enter each glyph and two to spare).
let MG_WATCH_MS = 5000,
  MG_INPUT_S = 5,
  MG_GLYPH_MS = 2500; // every sequence glyph stays on screen at least this long
// Hard mode is a memory game like recalling a telephone number: inner / middle / outer ring ask for
// 3 / 4 / 5 glyphs (one more than normal; 4 / 5 / 7 was too hard: the user could only cast the inner
// ring), five shown in chunks (MG_CHUNKS: 3+2) with a pause between, repeats allowed but never the
// same glyph twice running, and the keyboard shows all twelve. Easy and normal stay 2 / 3 / 4.
const MG_HARD_LEN = [3, 4, 5],
  MG_CHUNKS = { 5: [3, 2], 6: [3, 3], 7: [3, 4] },
  MG_STEP_MS = 1100,
  MG_CHUNK_GAP_MS = 700;
// The cast in progress: {tier, n, chunks} (null for the tile match), and the ring a partly woven
// hard-mode cast landed at (mgLanded, read once by mgTakeTier).
let mgCur = null,
  mgLanded = null;
function mgTierOf(spell) {
  return Math.max(1, Math.min(3, spell.tier || 2));
}
// Glyph count follows cast strength: spell.tier 1 (inner ring) … 3 (outer ring). Casts without a tier
// use the middle ring.
function mgSeqLen(spell) {
  const t = mgTierOf(spell);
  return diffName === 'hard' ? MG_HARD_LEN[t - 1] : t + 1;
}
// Whose difficulty a cast plays at: each player's profile keeps their own (Profiles.diffOf); a guest
// seat, or no profiles, uses the device's Options. A practical or an Explore fight is the active
// profile's; in a match, the seat that's casting.
function ritualDiff(who) {
  try {
    if (typeof Profiles !== 'undefined') {
      const d = Profiles.diffOf(who, GAME_OPTIONS.diff);
      if (d) return d;
    }
  } catch (e) {}
  return GAME_OPTIONS.diff;
}
function castingSeat() {
  if (mgStandalone || exploreFight || trainingMode) return null; // the active profile
  return (gs && gs.turnPlayer) || 'p1';
}
function mgPace(spell) {
  diffName = ritualDiff(castingSeat()); // every minigame starts here (the tile match through mgTilePace)
  mgLanded = null;
  const n = spell ? mgSeqLen(spell) : 0;
  mgCur = spell ? { tier: mgTierOf(spell), n, chunks: (n > 4 && MG_CHUNKS[n]) || [n] } : null;
  MG_GLYPH_MS = 2500;
  if (n > 4) {
    MG_WATCH_MS = 300 + (n - 1) * MG_STEP_MS + (mgCur.chunks.length - 1) * MG_CHUNK_GAP_MS + MG_GLYPH_MS;
    MG_INPUT_S = n + 2;
  } else {
    MG_WATCH_MS = 5000;
    MG_INPUT_S = 5;
  }
}
// Which chunk sequence glyph i is in (0 with no chunks)
function mgChunkOf(i, n) {
  if (!mgCur || mgCur.n !== n) return 0;
  let c = 0,
    end = mgCur.chunks[0];
  while (i >= end && c < mgCur.chunks.length - 1) end += mgCur.chunks[++c];
  return c;
}
// The extra wait before glyph i: a pause after each finished chunk
function mgGapBefore(i) {
  return mgCur ? mgChunkOf(i, mgCur.n) * MG_CHUNK_GAP_MS : 0;
}
// Easy: the spell's canonical word (spell.glyphs overrides it), trimmed to length. Normal/hard: random
// from the spell's glyphs; hard never repeats a glyph straight after itself.
function mgSeq(spell, canon, spellIdx) {
  const n = mgSeqLen(spell);
  if (diffName === 'easy') return (spell.glyphs || canon).slice(0, n);
  const out = [];
  for (let i = 0; i < n; i++) {
    const pool =
      diffName === 'hard' && i > 0 && spellIdx.length > 1 ? spellIdx.filter(g => g !== out[i - 1]) : spellIdx;
    out.push(pool[Math.floor(_rng() * pool.length)]);
  }
  return out;
}
// Stagger n glyph spawns across the watch window, leaving `tail` ms to study the last one. Add
// mgGapBefore(i) to glyph i's spawn time for the chunk pauses.
function mgSpawnInterval(n, delay, tail) {
  const gaps = mgCur && mgCur.n === n ? (mgCur.chunks.length - 1) * MG_CHUNK_GAP_MS : 0;
  return n > 1 ? (MG_WATCH_MS - delay - tail - gaps) / (n - 1) : 0;
}
// Partial credit (glyph games, every difficulty): a broken sequence still goes off at the strongest
// lower ring whose whole length was entered (Hard outer: 5-6 right is the middle ring, 4 the inner;
// Easy / Normal outer: 3 is the middle, 2 the inner).
function mgPartialTier(got) {
  if (!mgCur || mgStandalone) return 0;
  for (let t = mgCur.tier - 1; t >= 1; t--) if (got >= mgSeqLen({ tier: t })) return t;
  return 0;
}
// The ring a cast actually went off at: the ring picked unless it was only partly woven
function mgTakeTier(tier) {
  const t = mgLanded;
  mgLanded = null;
  return t || tier;
}

// ── MINIGAME END MOMENT (shared) ───────────────────────────
// Every casting minigame ends through mgEnd: instead of cutting straight back to the
// battle, it holds the last frame for a moment so the player can see what happened.
// Failure: the canvas greys out and shakes, the wrong key flashes red, the key that was
// wanted pulses gold, the slot row reveals the rest of the sequence, and a FIZZLED banner
// says why. Success: a short gold flash and SPELL WOVEN.
const MG_SYMS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];

// ── GLYPH SOUNDS (shared) ──────────────────────────────────
// Every glyph has its own sound, so the sequence can be heard as well as seen. Each sequence glyph
// sounds once as it appears in the watch phase (mgHear, called where a minigame first draws it;
// noise and Dispel's decoys stay silent), and a correct tap (or a tile turned in the tile match) plays its chime. GAME_OPTIONS.glyphSound
// (Options → Glyph sounds): 'wizard' / 'witch' say the glyph's Wrenford name (the primers' names,
// ExploreStudy NAMES) in a recorded magical voice (audio/glyphs/<voice>/<index>.mp3, made by
// tools/sfx/glyph_voices.py) over a soft chime; 'chime' plays the chime alone; 'off'. Until a
// voice's clips have loaded (mgVoiceLoad, at the first tap and when the option changes), the chime
// plays alone. The old 'voice' setting means 'wizard'.
// Chimes: one note of D minor pentatonic per glyph (MG_GLYPH_NOTE, semitones from D4, so any
// sequence sounds like a tune) in one of four timbres (MG_GLYPH_TONE).
const MG_GLYPH_WORDS = [
  'Bolt',
  'Peak',
  'Well',
  'Fork',
  'Arch',
  'Knot',
  'Moon',
  'Star',
  'Wheel',
  'Seal',
  'Eye',
  'Spindle'
];
const MG_GLYPH_NOTE = [24, 7, -5, 12, 0, 3, 15, 19, 10, -2, 17, 5];
const MG_GLYPH_TONE = [
  'zap',
  'pluck',
  'glass',
  'pluck',
  'bell',
  'glass',
  'glass',
  'bell',
  'bell',
  'pluck',
  'glass',
  'bell'
];
const MG_SOUND_VOL = 0.32;
const MG_VOICE_VOL = 0.9;
const MG_VOICES = ['wizard', 'witch'];
const mgSound = { ctx: null, bus: null, bufs: {}, loading: {}, playing: [] };
function mgSoundMode() {
  let m;
  try {
    m = GAME_OPTIONS.glyphSound;
  } catch (e) {} // not declared yet during load
  return m === 'off' || m === 'chime' || m === 'witch' ? m : 'wizard';
}
function mgAudio() {
  try {
    if (!mgSound.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      mgSound.ctx = new AC();
    }
    if (mgSound.ctx.state === 'suspended') mgSound.ctx.resume().catch(() => {});
    return mgSound.ctx;
  } catch (e) {
    return null;
  }
}
// Fetch and decode a voice's twelve clips (once).
function mgVoiceLoad(voice) {
  if (!MG_VOICES.includes(voice) || mgSound.loading[voice]) return;
  const ac = mgAudio();
  if (!ac || !window.fetch) return;
  mgSound.loading[voice] = true;
  const bufs = (mgSound.bufs[voice] = []);
  MG_GLYPH_WORDS.forEach((_, i) =>
    fetch('audio/glyphs/' + voice + '/' + i + '.mp3')
      .then(r => r.arrayBuffer())
      .then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no)))
      .then(b => (bufs[i] = b))
      .catch(() => {})
  );
}
// Phones only allow sound after a tap: open the audio on the first one and load the voice.
function mgSoundUnlock() {
  mgAudio();
  mgVoiceLoad(mgSoundMode());
}
['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, mgSoundUnlock, { passive: true }));
function mgChime(ai, vol) {
  const ac = mgAudio();
  if (!ac || ac.state !== 'running') return;
  const f = 293.66 * Math.pow(2, MG_GLYPH_NOTE[ai] / 12),
    t = ac.currentTime + 0.01,
    v = (vol == null ? 1 : vol) * MG_SOUND_VOL,
    tone = MG_GLYPH_TONE[ai];
  const out = ac.createGain();
  out.connect(ac.destination);
  const osc = (type, freq) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    return o;
  };
  const env = (g, peak, len, atk) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + (atk || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  };
  let len = 0.9;
  if (tone === 'bell') {
    // FM bell: a sine carrier rung by an inharmonic modulator
    const c = osc('sine', f),
      m = osc('sine', f * 3.5),
      mg = ac.createGain();
    mg.gain.setValueAtTime(f * 2.2, t);
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.7);
    m.connect(mg).connect(c.frequency);
    c.connect(out);
    env(out, v, (len = 1.1));
    [c, m].forEach(o => (o.start(t), o.stop(t + len)));
  } else if (tone === 'glass') {
    // glass: the note with a high, quickly fading partial
    const a = osc('sine', f),
      b = osc('sine', f * 2.76),
      bg = ac.createGain();
    env(bg, 0.5, 0.35);
    a.connect(out);
    b.connect(bg).connect(out);
    env(out, v * 0.9, (len = 0.95), 0.02);
    [a, b].forEach(o => (o.start(t), o.stop(t + len)));
  } else if (tone === 'pluck') {
    const a = osc('triangle', f),
      lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 8, t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.4);
    a.connect(lp).connect(out);
    env(out, v * 1.1, (len = 0.55), 0.004);
    a.start(t);
    a.stop(t + len);
  } else {
    // zap: a crackling saw that drops onto the note
    const a = osc('sawtooth', f * 2),
      lp = ac.createBiquadFilter();
    a.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 6, t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.45);
    a.connect(lp).connect(out);
    env(out, v * 0.55, (len = 0.5), 0.003);
    a.start(t);
    a.stop(t + len);
  }
}
// Say a glyph's name in the chosen voice; false if its clip isn't loaded yet.
function mgSpeak(ai, voice) {
  const ac = mgAudio(),
    b = (mgSound.bufs[voice] || [])[ai];
  if (!ac || ac.state !== 'running' || !b) {
    mgVoiceLoad(voice);
    return false;
  }
  try {
    if (!mgSound.bus) {
      mgSound.bus = ac.createGain();
      mgSound.bus.connect(ac.destination);
    }
    mgSound.bus.gain.cancelScheduledValues(ac.currentTime);
    mgSound.bus.gain.setValueAtTime(MG_VOICE_VOL, ac.currentTime);
    const src = ac.createBufferSource();
    src.buffer = b;
    src.connect(mgSound.bus);
    src.onended = () => (mgSound.playing = mgSound.playing.filter(x => x !== src));
    src.start();
    mgSound.playing.push(src);
    return true;
  } catch (e) {
    return false;
  }
}
// A glyph of the sequence appearing: its sound, once per glyph (o is the glyph's state object).
function mgHear(o, ai) {
  if (!o || o._heard) return;
  o._heard = true;
  const mode = mgSoundMode();
  if (mode === 'off') return;
  if (typeof CastSounds !== 'undefined') CastSounds.dip(MG_VOICES.includes(mode) ? 1.1 : 0.8); // the soundscape steps back for it
  if (MG_VOICES.includes(mode) && mgSpeak(ai, mode)) mgChime(ai, 0.3);
  else mgChime(ai);
}
// A correct tap in the input phase: its chime.
function mgTapSound(ai) {
  if (mgSoundMode() !== 'off') mgChime(ai, 0.8);
}
// The minigame is over: fade out any name still sounding.
function mgSoundStop() {
  const ac = mgSound.ctx;
  if (!ac || !mgSound.bus || !mgSound.playing.length) return;
  try {
    const t = ac.currentTime;
    mgSound.bus.gain.cancelScheduledValues(t);
    mgSound.bus.gain.setValueAtTime(mgSound.bus.gain.value, t);
    mgSound.bus.gain.linearRampToValueAtTime(0, t + 0.25);
    mgSound.playing.forEach(src => src.stop(t + 0.3));
    mgSound.playing = [];
  } catch (e) {}
}
const MG_FAIL_MS = 1300,
  MG_WIN_MS = 750;
const MG_SLOT = 26,
  MG_SLOT_GAP = 6;
const MG_REASONS = {
  wrong: 'Wrong rune!',
  forbidden: "Not this spell's rune!",
  timeout: 'Too slow!',
  strikes: 'Too many mismatches!'
};
let mgSlotPop = { n: 0, t: 0 };

// A long hard-mode sequence's slots sit in chunks like a phone number (MG_SLOT_CHUNK between them)
const MG_SLOT_CHUNK = 10;
function mgSlotX(cw, n, i) {
  const chunks = mgChunkOf(n - 1, n);
  return (
    cw / 2 -
    (n * MG_SLOT + (n - 1) * MG_SLOT_GAP + chunks * MG_SLOT_CHUNK) / 2 +
    i * (MG_SLOT + MG_SLOT_GAP) +
    mgChunkOf(i, n) * MG_SLOT_CHUNK
  );
}
function mgSlotY(tileTop) {
  return tileTop - MG_SLOT - 8;
}

// One slot of the sequence row. state: empty | done | wrong | answer | missed
// accent tints the in-game row to the spell's colours (gold by default).
function mgDrawSlot(x, y, sym, state, scale, alpha, accent) {
  const S = MG_SLOT,
    cx = x + S / 2,
    cy = y + S / 2;
  const ac = accent || '#ffcc00';
  const st = {
    empty: { bg: '#120e0a', edge: ac + '55', txt: null, glow: 0 },
    done: { bg: accent ? '#10141c' : '#3a2a00', edge: ac, txt: accent ? '#ffffff' : '#ffe680', glow: 8 },
    wrong: { bg: '#3a0505', edge: '#ff3333', txt: '#ff6666', glow: 10 },
    answer: { bg: '#14141c', edge: 'rgba(255,255,255,0.35)', txt: 'rgba(255,255,255,0.75)', glow: 0 },
    missed: { bg: '#3a0505', edge: '#ff3333', txt: 'rgba(255,255,255,0.75)', glow: 10 }
  }[state];
  mx.save();
  mx.globalAlpha = alpha == null ? 1 : alpha;
  mx.translate(cx, cy);
  mx.scale(scale || 1, scale || 1);
  mx.shadowColor = st.edge;
  mx.shadowBlur = st.glow;
  mx.fillStyle = st.bg;
  mx.beginPath();
  mx.roundRect(-S / 2, -S / 2, S, S, 4);
  mx.fill();
  mx.shadowBlur = 0;
  mx.strokeStyle = st.edge;
  mx.lineWidth = 1.5;
  mx.beginPath();
  mx.roundRect(-S / 2, -S / 2, S, S, 4);
  mx.stroke();
  if (sym && st.txt) {
    mx.fillStyle = st.txt;
    mx.font = 'bold 17px serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(sym, 0, 1);
  }
  if (state === 'wrong') {
    // strike through the wrong glyph
    mx.strokeStyle = '#ff3333';
    mx.lineWidth = 2.5;
    mx.lineCap = 'round';
    mx.beginPath();
    mx.moveTo(-S / 2 + 5, S / 2 - 5);
    mx.lineTo(S / 2 - 5, -S / 2 + 5);
    mx.stroke();
  }
  mx.restore();
}

// The sequence row above the keyboard, drawn every input frame: entered glyphs fill in gold
// (the newest pops in), the rest wait as empty slots.
function mgDrawSlots(seq, playerSeq, cw, tileTop, accent) {
  const n = playerSeq.length,
    now = performance.now();
  if (n !== mgSlotPop.n) mgSlotPop = { n, t: n > mgSlotPop.n ? now : 0 };
  const y = mgSlotY(tileTop);
  for (let i = 0; i < seq.length; i++) {
    let scale = 1;
    if (i === n - 1 && mgSlotPop.t) {
      const k = Math.min(1, (now - mgSlotPop.t) / 220);
      scale = 1 + 0.35 * (1 - k);
    }
    mgDrawSlot(
      mgSlotX(cw, seq.length, i),
      y,
      i < n ? MG_SYMS[playerSeq[i]] : null,
      i < n ? 'done' : 'empty',
      scale,
      1,
      accent
    );
  }
}

function mgDrawKey(x, y, TS, sym, bg, edge, txt, glow) {
  mx.save();
  mx.shadowColor = edge;
  mx.shadowBlur = glow;
  mx.fillStyle = bg;
  mx.beginPath();
  mx.roundRect(x, y, TS, TS, 5);
  mx.fill();
  mx.shadowBlur = 0;
  mx.strokeStyle = edge;
  mx.lineWidth = 2.5;
  mx.beginPath();
  mx.roundRect(x, y, TS, TS, 5);
  mx.stroke();
  mx.fillStyle = txt;
  mx.shadowColor = txt;
  mx.shadowBlur = glow * 0.6;
  mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(sym, x + TS / 2, y + TS / 2);
  mx.restore();
}

// Big banner text on a dark band.
function mgBanner(cw, y, text, col, sub, e, start) {
  const k = Math.max(0, Math.min(1, (e - start) / 200));
  if (k <= 0) return;
  const scale = 1.4 - 0.4 * k;
  mx.save();
  mx.globalAlpha = k * 0.75;
  mx.fillStyle = '#000';
  mx.fillRect(0, y - 24, cw, sub ? 52 : 48);
  mx.globalAlpha = k;
  mx.translate(cw / 2, y);
  mx.scale(scale, scale);
  mx.fillStyle = col;
  mx.shadowColor = col;
  mx.shadowBlur = 16;
  mx.font = 'bold 26px Cinzel,serif';
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(text, 0, sub ? -5 : 0);
  if (sub) {
    mx.shadowBlur = 4;
    mx.fillStyle = '#ffd0c0';
    mx.font = 'bold 10px Cinzel,serif';
    mx.fillText(sub, 0, 15);
  }
  mx.restore();
}

// Pick the gap between keyboard rows furthest from the highlighted keys, so the banner
// never hides the wrong key or the wanted one.
function mgBannerY(info, keys) {
  if (!info.tPos) return info.bannerY || info.ch / 2;
  const { TS, tileTop } = info,
    step = TS + (info.tPos[3].y - info.tPos[0].y - TS);
  let best = tileTop + 2 * step,
    bestD = -1;
  for (let r = 1; r <= 3; r++) {
    const gy = tileTop + r * step - (step - TS) / 2;
    const d = keys.length ? Math.min(...keys.map(ai => Math.abs(info.tPos[ai].y + TS / 2 - gy))) : 0;
    if (d > bestD) {
      bestD = d;
      best = gy;
    }
  }
  return best;
}

function mgDrawFail(info, snap, e, expect) {
  const { cw, ch } = info;
  const dim = Math.min(1, e / 250);
  const shake = e < 320 ? (1 - e / 320) * 5 : 0;
  mx.save();
  mx.fillStyle = '#000';
  mx.fillRect(0, 0, cw, ch);
  mx.filter = `grayscale(${dim})`;
  mx.drawImage(snap, shake * Math.sin(e * 0.09), shake * 0.5 * Math.cos(e * 0.13), cw, ch);
  mx.filter = 'none';
  mx.fillStyle = `rgba(0,0,0,${0.5 * dim})`;
  mx.fillRect(0, 0, cw, ch);
  const vg = mx.createRadialGradient(cw / 2, ch / 2, ch * 0.25, cw / 2, ch / 2, ch * 0.75);
  vg.addColorStop(0, 'rgba(200,0,0,0)');
  vg.addColorStop(1, `rgba(200,0,0,${0.45 * dim})`);
  mx.fillStyle = vg;
  mx.fillRect(0, 0, cw, ch);
  mx.restore();

  const keys = [];
  if (info.tPos) {
    const { tPos, TS } = info;
    // The key that was wanted pulses gold
    if (expect >= 0) {
      keys.push(expect);
      const a = Math.min(1, Math.max(0, (e - 150) / 200));
      if (a > 0) {
        const p = 0.6 + 0.4 * Math.sin(e / 90);
        mx.save();
        mx.globalAlpha = a;
        mgDrawKey(
          tPos[expect].x,
          tPos[expect].y,
          TS,
          MG_SYMS[expect],
          '#3a2a00',
          '#ffcc00',
          '#ffe680',
          10 + 14 * p
        );
        mx.restore();
      }
    }
    // The wrong key flashes red, shakes and is crossed out
    const w = info.wrongAi;
    if (w != null && w >= 0) {
      keys.push(w);
      const jx = e < 450 ? Math.sin(e * 0.12) * 6 * (1 - e / 450) : 0;
      const tp = tPos[w],
        flash = e < 300 && Math.floor(e / 75) % 2 === 0;
      mgDrawKey(tp.x + jx, tp.y, TS, MG_SYMS[w], flash ? '#aa1111' : '#4a0808', '#ff3333', '#ff8888', 16);
      mx.save();
      mx.strokeStyle = '#ff3333';
      mx.lineWidth = 4;
      mx.lineCap = 'round';
      mx.shadowColor = '#ff0000';
      mx.shadowBlur = 8;
      const m = 14;
      mx.beginPath();
      mx.moveTo(tp.x + jx + m, tp.y + m);
      mx.lineTo(tp.x + jx + TS - m, tp.y + TS - m);
      mx.moveTo(tp.x + jx + TS - m, tp.y + m);
      mx.lineTo(tp.x + jx + m, tp.y + TS - m);
      mx.stroke();
      mx.restore();
    }
    // Slot row: what was entered, where it broke, and the rest of the answer
    if (info.seq) {
      const { seq, playerSeq, tileTop } = info,
        n = playerSeq.length;
      mx.save();
      mx.fillStyle = 'rgba(8,2,2,0.92)';
      mx.fillRect(0, 0, cw, tileTop - 3);
      mx.restore();
      const y = mgSlotY(tileTop),
        reveal = Math.min(1, Math.max(0, (e - 400) / 250));
      for (let i = 0; i < seq.length; i++) {
        const x = mgSlotX(cw, seq.length, i);
        if (i < n) mgDrawSlot(x, y, MG_SYMS[playerSeq[i]], 'done', 1);
        else if (i === n && w != null && w >= 0) mgDrawSlot(x, y, MG_SYMS[w], 'wrong', 1);
        else if (i === n) {
          // Timed out here: blink, then show the glyph that was wanted
          const on = reveal > 0 || Math.floor(e / 160) % 2 === 0;
          mgDrawSlot(x, y, reveal > 0 ? MG_SYMS[seq[i]] : null, on ? 'missed' : 'empty', 1);
        } else mgDrawSlot(x, y, MG_SYMS[seq[i]], reveal > 0 ? 'answer' : 'empty', 1, reveal > 0 ? reveal : 1);
      }
    }
  }
  // Why it failed, in place of the status line
  mx.save();
  mx.fillStyle = '#ff5544';
  mx.shadowColor = '#ff0000';
  mx.shadowBlur = 6;
  mx.font = 'bold 11px Cinzel,serif';
  mx.textAlign = 'center';
  mx.textBaseline = 'top';
  mx.fillText(MG_REASONS[info.reason] || 'The ritual breaks!', cw / 2, info.tPos ? 4 : info.ch - 18);
  mx.restore();
  if (info.partial)
    mgBanner(
      cw,
      mgBannerY(info, keys),
      'PARTLY WOVEN',
      '#ffaa33',
      'It goes off as a ' + ['Lesser', 'Normal'][info.partial - 1] + ' cast',
      e,
      300
    );
  else mgBanner(cw, mgBannerY(info, keys), 'FIZZLED', '#ff5533', 'The ritual breaks', e, 300);
}

function mgDrawWin(info, snap, e, dur) {
  const { cw, ch } = info;
  mx.drawImage(snap, 0, 0, cw, ch);
  if (info.seq) {
    const { seq, tileTop } = info;
    for (let i = 0; i < seq.length; i++) {
      const k = Math.min(1, Math.max(0, (e - i * 60) / 220));
      mgDrawSlot(
        mgSlotX(cw, seq.length, i),
        mgSlotY(tileTop),
        MG_SYMS[seq[i]],
        'done',
        1 + 0.3 * Math.sin(k * Math.PI)
      );
    }
  }
  const f = Math.max(0, 1 - e / (dur * 0.7));
  const g = mx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, ch * 0.7);
  g.addColorStop(0, `rgba(255,230,140,${0.55 * f})`);
  g.addColorStop(1, `rgba(255,200,0,${0.15 * f})`);
  mx.fillStyle = g;
  mx.fillRect(0, 0, cw, ch);
  mgBanner(cw, mgBannerY(info, []), 'SPELL WOVEN', '#ffcc33', null, e, 60);
}

// Hold the minigame canvas for the end moment, then return to the battle.
// info: {cw, ch, reason, and for glyph games: seq, playerSeq, tPos, TS, tileTop, wrongAi;
// or bannerY for layouts without a keyboard}. Runs on mazeRAF so the training-mode exit
// button still cancels it.
function mgEnd(ok, info, cb) {
  mgSoundStop();
  const snap = document.createElement('canvas');
  snap.width = mc.width;
  snap.height = mc.height;
  snap.getContext('2d').drawImage(mc, 0, 0);
  // a hard-mode sequence broken after enough glyphs still goes off, at a lower ring
  const partial =
    ok || mgStandalone ? 0 : info.seq ? mgPartialTier(info.playerSeq.length) : info.partialTier || 0;
  if (partial) info.partial = partial;
  const dur = ok ? MG_WIN_MS : MG_FAIL_MS;
  const expect = !ok && info.seq ? info.seq[info.playerSeq.length] : -1;
  if (!ok) {
    if (info.reason === 'timeout') document.getElementById('pztimer').classList.add('urgent');
    try {
      if (navigator.vibrate) navigator.vibrate([70, 50, 110]);
    } catch (err) {}
  }
  const t0 = performance.now();
  function frame() {
    const e = performance.now() - t0;
    if (e >= dur) {
      mazeRAF = null;
      mgCur = null;
      if (partial) mgLanded = partial;
      puzzleFinish(ok || !!partial, cb);
      return;
    }
    if (ok) mgDrawWin(info, snap, e, dur);
    else mgDrawFail(info, snap, e, expect);
    mazeRAF = requestAnimationFrame(frame);
  }
  mazeRAF = requestAnimationFrame(frame);
}

// ── Tile match difficulty ──
// Pairs by ring (inner / middle / outer), odd tiles with no partner (turning one is a mistake), mistakes
// allowed, the face-up look (fixed ms, or base + per tile) and, on hard, two face-down tiles that visibly
// swap places before you start. Easy is the old game; 2-3 pairs on a 5 s look was near certain.
const TILE_MATCH = {
  easy: { pairs: [2, 3, 4], odd: [0, 0, 0], strikes: [4, 4, 4], look: [5000, 0], swaps: 0 },
  normal: { pairs: [3, 4, 5], odd: [1, 1, 1], strikes: [4, 4, 4], look: [1500, 500], swaps: 0 },
  hard: { pairs: [4, 5, 5], odd: [1, 1, 2], strikes: [3, 3, 4], look: [1500, 450], swaps: 0 } // swaps 1 was unplayable (the user's test)
};
// strikes (by ring): the match fails on that many mismatches (3 = two mistakes allowed); Hard outer has
// one more for its second odd tile (the user's 36 tries at 3 fizzled 42%, mostly on mistakes after 0-2 pairs)
const TILE_SWAP_MS = 900, // the swap's slide
  TILE_INPUT_PER_PAIR = 1.5, // seconds to match each pair (at least MG_INPUT_S)
  TILE_INPUT_PER_ODD = 1; // and each odd tile (the user ran out of time on Hard outer's two)
// Partial success: a match that breaks still goes off at the strongest lower ring whose whole set of
// pairs was already matched (Normal outer ring: 4 pairs matched is the middle ring, 3 the inner)
function mgTilePartial(TM, matched) {
  if (mgStandalone) return 0;
  for (let t = TM.tier - 1; t >= 1; t--) if (matched >= TM.ringPairs[t - 1]) return t;
  return 0;
}
// Set the tile match's pacing (MG_WATCH_MS covers the look and the swap, for the casting sounds)
function mgTilePace(spell) {
  mgPace(null);
  const T = TILE_MATCH[diffName] || TILE_MATCH.normal,
    k = mgTierOf(spell) - 1,
    pairs = T.pairs[k],
    odd = T.odd[k],
    look = T.look[0] + T.look[1] * (pairs * 2 + odd);
  MG_WATCH_MS = look + T.swaps * TILE_SWAP_MS;
  MG_INPUT_S = Math.max(5, Math.ceil(2 + pairs * TILE_INPUT_PER_PAIR + odd * TILE_INPUT_PER_ODD));
  return { pairs, odd, look, strikes: T.strikes[k], swaps: T.swaps, tier: k + 1, ringPairs: T.pairs };
}
function launchBuffTileMatch(spell, spellId, who, cb) {
  const TM = mgTilePace(spell);
  castSoundsStart(WARD_THEME_ELEM[spellId] || spell.element);
  let done = false;

  const SPELL_THEMES = {
    //                                                                         back RGB (for closed tile face)
    shield: {
      title: 'Ward Rune Trial',
      bg1: '#001a33',
      bg2: '#000810',
      accent: '#4af0ff',
      rgb: '74,240,255',
      tile: '#001833',
      back: '0,28,56'
    },
    foresight: {
      title: "Seer's Rune Trial",
      bg1: '#201400',
      bg2: '#0a0600',
      accent: '#ffcc44',
      rgb: '255,204,68',
      tile: '#1a1000',
      back: '38,24,0'
    },
    flameshield: {
      title: 'Pyre Seal Trial',
      bg1: '#2a0a00',
      bg2: '#100200',
      accent: '#ff6622',
      rgb: '255,102,34',
      tile: '#1e0800',
      back: '42,12,0'
    },
    frostarmor: {
      title: 'Permafrost Trial',
      bg1: '#001828',
      bg2: '#000a12',
      accent: '#88ddff',
      rgb: '136,221,255',
      tile: '#001020',
      back: '0,22,38'
    },
    stoneskin: {
      title: 'Stone Rite Trial',
      bg1: '#1a1200',
      bg2: '#080600',
      accent: '#c09050',
      rgb: '192,144,80',
      tile: '#140e00',
      back: '26,18,0'
    },
    warpaint: {
      title: 'Blood Rite Trial',
      bg1: '#200a00',
      bg2: '#0a0300',
      accent: '#dd8822',
      rgb: '221,136,34',
      tile: '#180800',
      back: '32,12,0'
    }
  };
  const th = SPELL_THEMES[spellId] || SPELL_THEMES.shield;

  document.getElementById('pztitle').textContent = th.title;
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // Full 12-glyph alphabet (sym + glow colour per CLAUDE.md)
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff' },
    { sym: 'Δ', glowCol: '#ff9944' },
    { sym: '∇', glowCol: '#44aaff' },
    { sym: 'Ψ', glowCol: '#aaff88' },
    { sym: 'Ω', glowCol: '#ff4444' },
    { sym: '∞', glowCol: '#44ffcc' },
    { sym: '☽', glowCol: '#aaddff' },
    { sym: '✸', glowCol: '#ffff55' },
    { sym: '⊕', glowCol: '#ffee77' },
    { sym: '⊗', glowCol: '#ff44aa' },
    { sym: 'θ', glowCol: '#88ff88' },
    { sym: 'Φ', glowCol: '#dd88ff' }
  ];

  // One pair per glyph: the spell's own 4 first, then other glyphs; odd tiles are glyphs used nowhere else
  const own = BUFF_TILE_GLYPHS[spellId],
    others = MG_SYMS.map((_, i) => i)
      .filter(i => !own.includes(i))
      .sort(() => _rng() - 0.5);
  const pool = [...own, ...others];
  const glyphIdxs = pool.slice(0, TM.pairs),
    oddIdxs = pool.slice(TM.pairs, TM.pairs + TM.odd);
  const deck = [...glyphIdxs, ...glyphIdxs, ...oddIdxs].sort(() => _rng() - 0.5);
  const TILE_N = deck.length;

  // up to 8 tiles: the old ring; more: a wider ring of smaller tiles
  const R = TILE_N > 8 ? 104 : 90,
    TS = TILE_N > 8 ? Math.min(54, Math.floor((2 * Math.PI * R) / TILE_N) - 8) : 54;
  const cw = 284,
    ch = TILE_N > 8 ? 360 : 334;
  const CX = cw / 2,
    CY = ch * 0.56;

  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Place tiles evenly in a ring, starting at the top
  const tiles = deck.map((gIdx, i) => {
    const angle = (i / TILE_N) * Math.PI * 2 - Math.PI / 2;
    return {
      gIdx,
      i,
      odd: oddIdxs.includes(gIdx),
      angle,
      x: CX + Math.cos(angle) * R,
      y: CY + Math.sin(angle) * R,
      flipped: false,
      matched: false,
      mismatch: false
    };
  });

  let revealed = [];
  let locked = false;
  let strikes = 0;
  launchBuffTileMatch._tiles = tiles; // for tests
  const MAX_STRIKES = TM.strikes;
  // Hard: two face-down tiles of different glyphs slide across and trade places (swap = {a, b, t0})
  let swap = null;
  function startSwap() {
    const ts = tiles.filter(t => !t.matched);
    for (let n = 0; n < 40; n++) {
      const a = ts[Math.floor(_rng() * ts.length)],
        b = ts[Math.floor(_rng() * ts.length)];
      if (a !== b && a.gIdx !== b.gIdx) {
        swap = { a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, t0: performance.now() };
        return;
      }
    }
  }
  function swapStep(now) {
    if (!swap) return;
    const u = Math.min(1, (now - swap.t0) / TILE_SWAP_MS),
      e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2,
      lift = Math.sin(u * Math.PI) * 18; // the two pass either side of each other
    swap.a.x = swap.ax + (swap.bx - swap.ax) * e;
    swap.a.y = swap.ay + (swap.by - swap.ay) * e - lift;
    swap.b.x = swap.bx + (swap.ax - swap.bx) * e;
    swap.b.y = swap.by + (swap.ay - swap.by) * e + lift;
  }

  // Face-up study window, then MG_INPUT_S to match every pair
  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');
  let timeLeft = MG_INPUT_S;
  let previewActive = true;
  tiles.forEach(t => (t.flipped = true));
  setTimeout(() => {
    if (done) return;
    tiles.forEach(t => {
      if (!t.matched) t.flipped = false;
    });
    if (TM.swaps) {
      startSwap();
      setTimeout(beginInput, TILE_SWAP_MS + 80);
    } else beginInput();
  }, TM.look);
  function beginInput() {
    if (done) return;
    if (swap) {
      swapStep(swap.t0 + TILE_SWAP_MS);
      swap = null;
    }
    previewActive = false;
    timerEl.textContent = timeLeft;
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  const sparks = Array.from({ length: 20 }, () => ({
    x: _rng() * cw,
    y: _rng() * ch,
    speed: 0.08 + _rng() * 0.25,
    size: 0.5 + _rng() * 1.3,
    phase: _rng() * Math.PI * 2
  }));

  function tileAt(px, py) {
    const hs = TS / 2;
    for (const t of tiles) {
      if (t.matched) continue;
      if (Math.abs(px - t.x) <= hs && Math.abs(py - t.y) <= hs) return t;
    }
    return null;
  }

  function onPointer(e) {
    if (done || locked || previewActive) return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    const tile = tileAt(px, py);
    if (!tile || tile.flipped || tile.matched) return;
    tile.flipped = true;
    mgTapSound(tile.gIdx);
    revealed.push(tile);
    if (revealed.length === 2) {
      locked = true;
      if (revealed[0].gIdx === revealed[1].gIdx) {
        // Matched pair
        setTimeout(() => {
          revealed.forEach(t => (t.matched = true));
          revealed = [];
          locked = false;
          if (tiles.every(t => t.matched || t.odd)) finish(true);
        }, 250);
      } else {
        // Mismatch — mark for red flash, then flip back
        revealed.forEach(t => (t.mismatch = true));
        strikes++;
        setTimeout(() => {
          revealed.forEach(t => {
            t.flipped = false;
            t.mismatch = false;
          });
          revealed = [];
          locked = false;
          if (strikes >= MAX_STRIKES) finish(false, 'strikes');
        }, 550);
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason) {
    if (done) return;
    done = true;
    cleanup();
    const perf = strikes === 0;
    const partialTier = ok ? 0 : mgTilePartial(TM, tiles.filter(t => t.matched).length / 2);
    mgEnd(ok, { cw, ch, reason, bannerY: CY, partialTier }, r => cb(r, perf));
  }

  function draw(ts) {
    if (done) return;
    const W = cw,
      H = ch;

    // Radial background
    const bg = mx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.72);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    mx.fillStyle = bg;
    mx.fillRect(0, 0, W, H);

    const accentCol = th.accent;
    const accentRgb = th.rgb;

    // Ritual ring guides + spokes
    mx.save();
    mx.strokeStyle = `rgba(${accentRgb},0.18)`;
    mx.lineWidth = 1.5;
    mx.beginPath();
    mx.arc(CX, CY, R + TS * 0.6, 0, Math.PI * 2);
    mx.stroke();
    mx.beginPath();
    mx.arc(CX, CY, R - TS * 0.6, 0, Math.PI * 2);
    mx.stroke();
    mx.lineWidth = 0.8;
    for (let i = 0; i < TILE_N; i++) {
      const a = (i / TILE_N) * Math.PI * 2;
      mx.beginPath();
      mx.moveTo(CX + Math.cos(a) * (R - TS * 0.52), CY + Math.sin(a) * (R - TS * 0.52));
      mx.lineTo(CX + Math.cos(a) * (R + TS * 0.52), CY + Math.sin(a) * (R + TS * 0.52));
      mx.stroke();
    }
    // Slow rotating inner glyph
    const rotA = ts / 12000;
    mx.strokeStyle = `rgba(${accentRgb},0.12)`;
    mx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI + rotA;
      mx.beginPath();
      mx.moveTo(CX + Math.cos(a) * (R - TS * 0.55), CY + Math.sin(a) * (R - TS * 0.55));
      mx.lineTo(CX + Math.cos(a + Math.PI) * (R - TS * 0.55), CY + Math.sin(a + Math.PI) * (R - TS * 0.55));
      mx.stroke();
    }
    mx.restore();

    // Ambient sparks
    mx.save();
    sparks.forEach(s => {
      s.y -= s.speed;
      if (s.y < -4) {
        s.y = H + 4;
        s.x = _rng() * W;
      }
      mx.globalAlpha = 0.07 + 0.18 * Math.abs(Math.sin(ts / 900 + s.phase));
      mx.fillStyle = accentCol;
      mx.shadowColor = accentCol;
      mx.shadowBlur = 4;
      mx.beginPath();
      mx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      mx.fill();
    });
    mx.globalAlpha = 1;
    mx.shadowBlur = 0;
    mx.restore();

    // Strike indicator dots
    const dotR = 7,
      dotSpacing = 22;
    const dotsLeft = W / 2 - ((MAX_STRIKES - 1) * dotSpacing) / 2;
    for (let i = 0; i < MAX_STRIKES; i++) {
      const sdx = dotsLeft + i * dotSpacing,
        sdy = 18;
      mx.beginPath();
      mx.arc(sdx, sdy, dotR, 0, Math.PI * 2);
      mx.fillStyle = i < strikes ? '#ff3333' : 'rgba(255,255,255,0.08)';
      mx.fill();
      mx.strokeStyle = i < strikes ? '#ff8888' : accentCol;
      mx.lineWidth = 1.5;
      mx.stroke();
    }

    // Pairs counter
    swapStep(performance.now());
    const matchedPairs = tiles.filter(t => t.matched).length / 2;
    mx.fillStyle = accentCol;
    mx.font = 'bold 11px Cinzel,serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'top';
    mx.fillText(
      'Pairs: ' +
        matchedPairs +
        ' / ' +
        TM.pairs +
        (TM.odd ? '  ·  ' + TM.odd + ' odd rune' + (TM.odd > 1 ? 's' : '') : ''),
      W / 2,
      34
    );

    if (previewActive) {
      mx.fillStyle = 'rgba(255,255,255,0.55)';
      mx.font = '10px Cinzel,serif';
      mx.fillText(swap ? 'Watch them move…' : 'Memorise the runes…', W / 2, 52);
    }

    // Tiles
    const hs = TS / 2;
    tiles.forEach(t => {
      const tx = t.x,
        ty = t.y;
      if (t.matched) {
        // Ghost form — matched glyph lingers faintly
        const gl = ALPHABET[t.gIdx];
        mx.save();
        mx.globalAlpha = 0.18 + 0.07 * Math.sin(ts / 700 + t.i * 0.9);
        mx.fillStyle = gl.glowCol;
        mx.shadowColor = gl.glowCol;
        mx.shadowBlur = 6;
        mx.font = `${TS * 0.52}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(gl.sym, tx, ty);
        mx.restore();
      } else if (t.flipped) {
        // Front face — show the glyph
        const gl = ALPHABET[t.gIdx];
        const bc = t.mismatch ? '#ff4444' : gl.glowCol;
        mx.fillStyle = th.tile;
        mx.shadowColor = bc;
        mx.shadowBlur = 16;
        mx.beginPath();
        mx.roundRect(tx - hs, ty - hs, TS, TS, 7);
        mx.fill();
        mx.strokeStyle = bc;
        mx.lineWidth = t.mismatch ? 2.5 : 2;
        mx.beginPath();
        mx.roundRect(tx - hs, ty - hs, TS, TS, 7);
        mx.stroke();
        mx.shadowBlur = 0;
        mx.fillStyle = t.mismatch ? '#ff9999' : '#ffffff';
        mx.font = `${TS * 0.52}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(gl.sym, tx, ty);
      } else {
        // Back face — decorated with a small concentric pattern
        const pulse = 0.35 + 0.12 * Math.sin(ts / 700 + t.i * 0.6);
        mx.fillStyle = `rgba(${th.back},${pulse + 0.22})`;
        mx.shadowColor = `rgba(${accentRgb},0.3)`;
        mx.shadowBlur = 5;
        mx.beginPath();
        mx.roundRect(tx - hs, ty - hs, TS, TS, 7);
        mx.fill();
        mx.strokeStyle = `rgba(${accentRgb},0.6)`;
        mx.lineWidth = 1.5;
        mx.beginPath();
        mx.roundRect(tx - hs, ty - hs, TS, TS, 7);
        mx.stroke();
        mx.shadowBlur = 0;
        // Inner circle + spokes pattern on back
        mx.strokeStyle = `rgba(${accentRgb},0.22)`;
        mx.lineWidth = 0.8;
        mx.beginPath();
        mx.arc(tx, ty, TS * 0.22, 0, Math.PI * 2);
        mx.stroke();
        mx.beginPath();
        mx.arc(tx, ty, TS * 0.1, 0, Math.PI * 2);
        mx.stroke();
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + ts / 5000;
          mx.beginPath();
          mx.moveTo(tx + Math.cos(a) * TS * 0.1, ty + Math.sin(a) * TS * 0.1);
          mx.lineTo(tx + Math.cos(a) * TS * 0.22, ty + Math.sin(a) * TS * 0.22);
          mx.stroke();
        }
      }
    });

    mazeRAF = requestAnimationFrame(draw);
  }

  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(draw);
}

// ── PUZZLE: PATTERN ECHO (Fire) ────────────────────────────
function launchPatternEcho(spell, cb) {
  mgPace(spell);
  castSoundsStart('fire');
  let done = false;
  document.getElementById('pztitle').textContent = 'Ember Rune Rising';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // ── Full 12-glyph Arcana Alphabet (grid order: 3 cols × 4 rows) ──────
  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff', col: '#cc3300', lit: '#ff6622' }, // 0
    { sym: 'Δ', glowCol: '#ff9944', col: '#991100', lit: '#ff5533' }, // 1
    { sym: '∇', glowCol: '#44aaff', col: '#1a2a44', lit: '#4477aa' }, // 2
    { sym: 'Ψ', glowCol: '#aaff88', col: '#1a3a1a', lit: '#44aa44' }, // 3
    { sym: 'Ω', glowCol: '#ff4444', col: '#880000', lit: '#cc2200' }, // 4
    { sym: '∞', glowCol: '#44ffcc', col: '#003a3a', lit: '#009977' }, // 5
    { sym: '☽', glowCol: '#aaddff', col: '#1a2a3a', lit: '#4488cc' }, // 6
    { sym: '✸', glowCol: '#ffff55', col: '#333300', lit: '#998800' }, // 7
    { sym: '⊕', glowCol: '#ffee77', col: '#aa7700', lit: '#ffcc00' }, // 8
    { sym: '⊗', glowCol: '#ff44aa', col: '#330022', lit: '#882244' }, // 9
    { sym: 'θ', glowCol: '#88ff88', col: '#003322', lit: '#006644' }, // 10
    { sym: 'Φ', glowCol: '#dd88ff', col: '#220033', lit: '#660088' } // 11
  ];

  // Inferno owns ϟ(0) Δ(1) Ω(4) ⊕(8) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [0, 1, 4, 8];
  // Fire colours assigned per SPELL_IDX position (0-3)
  const FIRE_COLS = [
    { col: '#cc3300', lit: '#ff6622' },
    { col: '#991100', lit: '#ff5533' },
    { col: '#880000', lit: '#cc2200' },
    { col: '#aa7700', lit: '#ffcc00' }
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3; // 306 px
  const tileTop = ch - PAD - tileAreaH; // 64 px
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Sequence (stored as alphabet indices)
  // Easy: prefix of the canonical Inferno word: ϟ Δ Ω ⊕
  const seq = mgSeq(spell, [0, 1, 4, 8], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // Noise flames — all 12 arcana glyphs rise in deep red
  const NOISE_COLS = ['#bb1100', '#991100', '#cc2200', '#aa1500', '#881000'];
  const noise = Array.from({ length: 44 }, () => ({
    x: _rng() * cw,
    y: _rng() * ch,
    spd: 0.6 + _rng() * 1.4,
    sz: 9 + _rng() * 13,
    ai: Math.floor(_rng() * 12),
    col: NOISE_COLS[Math.floor(_rng() * 5)],
    ph: _rng() * Math.PI * 2,
    alpha: 0.1 + _rng() * 0.28
  }));

  // White sequence symbols
  const xSlots = Array.from({ length: SEQ_LEN }, (_, i) => {
    const frac = (i + 0.5) / SEQ_LEN;
    return Math.max(28, Math.min(cw - 28, cw * frac + (_rng() - 0.5) * 22));
  });
  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const RISE_SPD = 0.054,
    FADE_IN = 300; // px/ms; time-based so refresh rate can't speed it up
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false;
  const symStates = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    x: xSlots[i],
    y: ch - 20,
    spawnAt: SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai); // wrong glyph in hard = fail
          return; // easy/normal: silently ignore
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;

    // Background
    const bg = mx.createRadialGradient(cw / 2, ch * 0.55, 0, cw / 2, ch * 0.55, cw * 0.9);
    bg.addColorStop(0, '#2a0800');
    bg.addColorStop(0.6, '#140300');
    bg.addColorStop(1, '#050000');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      // Rising noise — all 12 arcana glyphs in red
      mx.save();
      noise.forEach(f => {
        f.y -= f.spd;
        if (f.y < -24) {
          f.y = ch + 10;
          f.x = _rng() * cw;
          f.ai = Math.floor(_rng() * 12);
        }
        const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t / 650 + f.ph));
        mx.globalAlpha = f.alpha * pulse;
        mx.fillStyle = f.col;
        mx.shadowColor = f.col;
        mx.shadowBlur = 7;
        mx.font = `bold ${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.restore();

      // White sequence symbols — coloured glow, oscillating, numbered
      symStates.forEach(s => {
        const age = elapsed - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);
        s.y = ch - 20 - age * RISE_SPD;
        let alpha = Math.min(1, age / FADE_IN);
        if (s.y < 55) alpha = Math.min(alpha, Math.max(0, s.y / 55));
        if (alpha <= 0.01) return;
        const osc = Math.sin(t / 900 + s.idx * 1.3) * 0.12;
        mx.save();
        mx.globalAlpha = alpha;
        mx.translate(s.x, s.y);
        mx.rotate(osc);
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = 32;
        mx.fillStyle = '#ffffff';
        mx.font = 'bold 40px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, 0, 0);
        mx.restore();
        mx.save();
        mx.globalAlpha = alpha;
        mx.shadowColor = '#ffcc00';
        mx.shadowBlur = 10;
        mx.fillStyle = '#ffcc00';
        mx.font = 'bold 11px Cinzel,serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.idx + 1, s.x + 22, s.y - 22);
        mx.restore();
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;

      mx.fillStyle = '#ffcc00';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the white runes rise!', cw / 2, 4);
    }

    if (phase === 'input') {
      // Faint ambient flames
      mx.save();
      noise.slice(0, 14).forEach(f => {
        f.y -= f.spd * 0.35;
        if (f.y < -24) {
          f.y = ch + 10;
          f.x = _rng() * cw;
        }
        mx.globalAlpha = f.alpha * 0.22;
        mx.fillStyle = f.col;
        mx.font = `${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai); // -1 if not spell glyph
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          // All glyphs show as neutral arcane — player must rely on memory
          bgCol = '#2d1a3d';
          bgDark = '#100820';
          strokeCol = '#44285888';
          textCol = '#7755aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          // Spell glyphs: fire colours by SPELL_IDX position
          bgCol = FIRE_COLS[si].col;
          bgDark = '#1a0400';
          strokeCol = FIRE_COLS[si].col + '88';
          textCol = FIRE_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          // Non-spell glyphs: ghosted out
          bgCol = '#0f0f0f';
          bgDark = '#050505';
          strokeCol = '#1e1e1e';
          textCol = '#2a2a2a';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#ff8844';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots — sit between status text and keyboard
      mgDrawSlots(seq, playerSeq, cw, tileTop);
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLES: GALE (Air) and TIDE (Water) ───────────────────
// Both follow the Inferno reference (launchPatternEcho): watch MG_WATCH_MS while the white sequence glyphs
// (coloured glow, order badge) move among noise glyphs, then repeat them on the 3×4 Arcana keyboard within
// MG_INPUT_S, ending through mgEnd. mgGlyphGame runs the shared part (timer, input, keyboard, slots, end);
// each element supplies its scenery and how its glyphs move (opts.drawWatch / opts.drawInputBg).
const MG_ALPHA_GLOW = [
  '#ccffff',
  '#ff9944',
  '#44aaff',
  '#aaff88',
  '#ff4444',
  '#44ffcc',
  '#aaddff',
  '#ffff55',
  '#ffee77',
  '#ff44aa',
  '#88ff88',
  '#dd88ff'
];
function mgGlyphGame(spell, cb, opts) {
  let done = false;
  document.getElementById('pztitle').textContent = opts.title;
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);
  const SPELL_IDX = spell.glyphs || opts.canon;
  const TS = 72,
    GAP = 6,
    PAD = 10,
    cw = PAD * 2 + TS * 3 + GAP * 2,
    ch = 380;
  mc.width = cw;
  mc.height = ch;
  mc.style.width = Math.min(cw, (window.innerWidth || 360) - 32) + 'px';
  mc.style.height = 'auto';
  const tileAreaH = TS * 4 + GAP * 3,
    tileTop = ch - PAD - tileAreaH;
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));
  const seq = mgSeq(spell, opts.canon, SPELL_IDX),
    playerSeq = [];
  let phase = 'watch',
    timeLeft = MG_INPUT_S,
    watchDone = false;
  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');
  const startTime = Date.now();
  const game = {
    cw,
    ch,
    seq,
    SPELL_IDX,
    startTime,
    // spawn times spread over the watch, the last one at the halfway mark (MG_GLYPH_MS on screen at least)
    spawnAt: (() => {
      const d = 300,
        iv = mgSpawnInterval(seq.length, d, MG_GLYPH_MS);
      return seq.map((_, i) => d + i * iv + mgGapBefore(i));
    })(),
    heard: seq.map(() => ({}))
  };
  const state = opts.init ? opts.init(game) : {};

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }
  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect(),
      sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        if (!SPELL_IDX.includes(ai)) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
          return;
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);
  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }
  // A sequence glyph: white, its own coloured glow, and its order badge
  game.drawSeqGlyph = (ai, i, x, y, alpha, rot) => {
    if (alpha <= 0.01) return;
    mx.save();
    mx.globalAlpha = alpha;
    mx.translate(x, y);
    mx.rotate(rot || 0);
    mx.shadowColor = MG_ALPHA_GLOW[ai];
    mx.shadowBlur = 32;
    mx.fillStyle = '#ffffff';
    mx.font = 'bold 40px serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(MG_SYMS[ai], 0, 0);
    mx.restore();
    mx.save();
    mx.globalAlpha = alpha;
    mx.shadowColor = opts.badge;
    mx.shadowBlur = 10;
    mx.fillStyle = opts.badge;
    mx.font = 'bold 11px Cinzel,serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(i + 1, x + 22, y - 22);
    mx.restore();
  };
  function draw() {
    const t = Date.now(),
      elapsed = t - startTime;
    opts.drawBg(game, state, t);
    if (phase === 'watch' && !watchDone && elapsed >= MG_WATCH_MS) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }
    if (phase === 'watch') {
      opts.drawWatch(game, state, t, elapsed);
      game.seq.forEach((ai, i) => elapsed >= game.spawnAt[i] && mgHear(game.heard[i], ai));
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.fillStyle = opts.badge;
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(opts.watchText, cw / 2, 4);
    }
    if (phase === 'input') {
      if (opts.drawInputBg) opts.drawInputBg(game, state, t);
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai],
          si = SPELL_IDX.indexOf(ai),
          isSpell = si !== -1;
        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          bgCol = '#2d1a3d';
          bgDark = '#100820';
          strokeCol = '#44285888';
          textCol = '#7755aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          const k = opts.keyCols[si];
          bgCol = k.col;
          bgDark = opts.keyDark;
          strokeCol = k.col + '88';
          textCol = k.lit;
          blur = 8;
          textAlpha = 1;
        } else {
          bgCol = '#0f0f0f';
          bgDark = '#050505';
          strokeCol = '#1e1e1e';
          textCol = '#2a2a2a';
          blur = 0;
          textAlpha = 0.35;
        }
        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(MG_SYMS[ai], tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }
      mx.fillStyle = opts.badge;
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);
      mgDrawSlots(seq, playerSeq, cw, tileTop);
    }
  }
  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// Air: runes ride gusts in from the left, loop once in an eddy mid-screen, and blow away right.
// Noise glyphs streak sideways on the wind; thin wind lines curl across a pale sky.
const GALE_TRAVEL_MS = MG_GLYPH_MS * 1.15; // left edge to right edge
function launchGalePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('air');
  mgGlyphGame(spell, cb, {
    title: 'Gale of Runes',
    watchText: 'Catch the white runes on the wind!',
    badge: '#e8fff8',
    canon: [1, 0, 7, 11],
    keyDark: '#061a1c',
    keyCols: [
      { col: '#5fb8b0', lit: '#e8fff8' },
      { col: '#4aa0a8', lit: '#d8fbff' },
      { col: '#7ac8c0', lit: '#ffffff' },
      { col: '#3f8c96', lit: '#c8f4ec' }
    ],
    init: g => ({
      gusts: Array.from({ length: 9 }, () => ({
        y: Math.random() * g.ch,
        len: 40 + Math.random() * 90,
        spd: 0.18 + Math.random() * 0.25,
        ph: Math.random() * 6.28,
        x: Math.random() * g.cw
      })),
      noise: Array.from({ length: 38 }, () => ({
        x: Math.random() * g.cw,
        y: Math.random() * g.ch,
        spd: 0.08 + Math.random() * 0.18,
        ai: Math.floor(Math.random() * 12),
        sz: 9 + Math.random() * 12,
        ph: Math.random() * 6.28,
        a: 0.12 + Math.random() * 0.22
      })),
      rows: g.seq.map(
        (_, i) => g.ch * (0.24 + 0.5 * ((i + 0.5) / g.seq.length)) + (Math.random() - 0.5) * 18
      ),
      last: Date.now()
    }),
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#123236');
      bg.addColorStop(0.55, '#0a2024');
      bg.addColorStop(1, '#040d10');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      const dt = Math.min(50, t - s.last);
      s.last = t;
      // wind lines: thin curved streaks drifting right
      mx.save();
      mx.lineCap = 'round';
      s.gusts.forEach(w => {
        w.x += w.spd * dt;
        if (w.x - w.len > g.cw) {
          w.x = -10;
          w.y = Math.random() * g.ch;
        }
        mx.strokeStyle = 'rgba(200,244,236,.16)';
        mx.lineWidth = 1.4;
        mx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const px = w.x - w.len + (k / 12) * w.len,
            py = w.y + Math.sin(px / 38 + w.ph + t / 700) * 5;
          k ? mx.lineTo(px, py) : mx.moveTo(px, py);
        }
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      // noise runes blown sideways along wavy paths
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) {
          f.x = -20;
          f.y = Math.random() * g.ch;
          f.ai = Math.floor(Math.random() * 12);
        }
        const yy = f.y + Math.sin(f.x / 30 + f.ph) * 8;
        mx.globalAlpha = f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 600 + f.ph)));
        mx.fillStyle = '#7aa8a4';
        mx.shadowColor = '#9fe8dc';
        mx.shadowBlur = 5;
        mx.font = `bold ${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, yy);
      });
      mx.restore();
      // sequence runes: across on a gust, one eddy loop in the middle
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const u = age / GALE_TRAVEL_MS;
        if (u > 1.05) return;
        let x = -20 + u * (g.cw + 40),
          y = s.rows[i] + Math.sin(u * 9 + i) * 7;
        const L0 = 0.38,
          L1 = 0.62; // the eddy: a full small loop
        if (u > L0 && u < L1) {
          const a = ((u - L0) / (L1 - L0)) * Math.PI * 2;
          x = -20 + L0 * (g.cw + 40) + ((u - L0) / (L1 - L0)) * (L1 - L0) * (g.cw + 40) + Math.sin(a) * 22;
          y += -Math.cos(a) * 22 + 22;
        }
        const alpha = Math.min(1, age / 300) * Math.min(1, (1.05 - u) / 0.12);
        g.drawSeqGlyph(ai, i, x, y, alpha, Math.sin(t / 500 + i) * 0.18);
      });
    },
    drawInputBg: (g, s, t) => {
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.slice(0, 12).forEach(f => {
        f.x += f.spd * 6;
        if (f.x > g.cw + 20) f.x = -20;
        mx.globalAlpha = f.a * 0.22;
        mx.fillStyle = '#7aa8a4';
        mx.font = `${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y);
      });
      mx.restore();
    }
  });
}

// Water: runes surface through ripples, bob on the swell while waves wash them sideways, then sink.
// Noise glyphs drift deep in the current; wave bands roll across the surface.
const TIDE_RISE_MS = 500,
  TIDE_SINK_MS = 500;
function launchTidePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('water');
  mgGlyphGame(spell, cb, {
    title: 'Tide of Runes',
    watchText: 'Watch the white runes surface!',
    badge: '#9fd0ff',
    canon: [2, 5, 4, 11],
    keyDark: '#020a1c',
    keyCols: [
      { col: '#1d5fb8', lit: '#9fd0ff' },
      { col: '#2a78c8', lit: '#cfe6ff' },
      { col: '#14468c', lit: '#7fb8ff' },
      { col: '#3a8cff', lit: '#e0f0ff' }
    ],
    init: g => {
      const surf = g.ch * 0.42;
      return {
        surf,
        ripples: [],
        noise: Array.from({ length: 30 }, () => ({
          x: Math.random() * g.cw,
          y: surf + 30 + Math.random() * (g.ch - surf - 40),
          spd: (Math.random() < 0.5 ? -1 : 1) * (0.02 + Math.random() * 0.06),
          ai: Math.floor(Math.random() * 12),
          sz: 10 + Math.random() * 12,
          ph: Math.random() * 6.28,
          a: 0.1 + Math.random() * 0.2
        })),
        cols: g.seq.map((_, i) =>
          Math.max(30, Math.min(g.cw - 30, g.cw * ((i + 0.5) / g.seq.length) + (Math.random() - 0.5) * 20))
        ),
        surfaced: g.seq.map(() => false),
        last: Date.now()
      };
    },
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#0a1a33');
      bg.addColorStop(0.42, '#0a2a55');
      bg.addColorStop(1, '#020814');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      // rolling wave bands
      mx.save();
      [
        [s.surf, 'rgba(120,180,255,.35)', 2],
        [s.surf + 26, 'rgba(90,150,240,.18)', 1.4],
        [s.surf + 64, 'rgba(60,120,220,.12)', 1.2]
      ].forEach(([y0, col, lw], k) => {
        mx.strokeStyle = col;
        mx.lineWidth = lw;
        mx.beginPath();
        for (let x = 0; x <= g.cw; x += 6) {
          const y =
            y0 + Math.sin(x / 34 + t / (520 + k * 160) + k) * (4 - k) + Math.sin(x / 13 - t / 400) * 1.2;
          x ? mx.lineTo(x, y) : mx.moveTo(x, y);
        }
        mx.stroke();
      });
      // ripple rings where runes broke the surface
      s.ripples = s.ripples.filter(r => t - r.t < 1200);
      s.ripples.forEach(r => {
        const u = (t - r.t) / 1200;
        mx.strokeStyle = `rgba(180,220,255,${0.6 * (1 - u)})`;
        mx.lineWidth = 1.5;
        mx.beginPath();
        mx.ellipse(r.x, r.y, 8 + u * 46, (8 + u * 46) * 0.28, 0, 0, Math.PI * 2);
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) f.x = -20;
        if (f.x < -20) f.x = g.cw + 20;
        mx.globalAlpha = f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 800 + f.ph)));
        mx.fillStyle = '#1e4f9a';
        mx.shadowColor = '#3a8cff';
        mx.shadowBlur = 6;
        mx.font = `bold ${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y + Math.sin(t / 900 + f.ph) * 5);
      });
      mx.restore();
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const hold = MG_GLYPH_MS,
          life = TIDE_RISE_MS + hold + TIDE_SINK_MS;
        if (age > life) return;
        const floatY = s.surf - 14 + (g.seq.length > 4 ? (i % 2) * 46 : 0); // a long sequence bobs at two depths
        let y, alpha;
        if (age < TIDE_RISE_MS) {
          const u = age / TIDE_RISE_MS;
          y = g.ch - 10 - (g.ch - 10 - floatY) * (1 - Math.pow(1 - u, 2));
          alpha = u;
        } else if (age < TIDE_RISE_MS + hold) {
          if (!s.surfaced[i]) {
            s.surfaced[i] = true;
            s.ripples.push({ x: s.cols[i], y: s.surf, t });
          }
          y = floatY + Math.sin((age - TIDE_RISE_MS) / 330 + i) * 6;
          alpha = 1;
        } else {
          const u = (age - TIDE_RISE_MS - hold) / TIDE_SINK_MS;
          y = floatY + u * 60;
          alpha = 1 - u;
        }
        const x = s.cols[i] + Math.sin(age / 600 + i * 1.7) * 16; // washed sideways by the waves
        g.drawSeqGlyph(ai, i, x, y, alpha, Math.sin(age / 700 + i) * 0.15);
      });
    },
    drawInputBg: (g, s, t) => {
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.slice(0, 10).forEach(f => {
        mx.globalAlpha = f.a * 0.25;
        mx.fillStyle = '#1e4f9a';
        mx.font = `${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y);
      });
      mx.restore();
    }
  });
}

// ── PUZZLE: ROCKFALL PATTERN (Physical) ────────────────────
// Rune-carved boulders drop from the cave roof and slam into the floor, then rest there.
function launchRockfallPattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('earth');
  let done = false;
  document.getElementById('pztitle').textContent = 'Stone Rune Fall';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff' },
    { sym: 'Δ', glowCol: '#ff9944' },
    { sym: '∇', glowCol: '#44aaff' },
    { sym: 'Ψ', glowCol: '#aaff88' },
    { sym: 'Ω', glowCol: '#ff4444' },
    { sym: '∞', glowCol: '#44ffcc' },
    { sym: '☽', glowCol: '#aaddff' },
    { sym: '✸', glowCol: '#ffff55' },
    { sym: '⊕', glowCol: '#ffee77' },
    { sym: '⊗', glowCol: '#ff44aa' },
    { sym: 'θ', glowCol: '#88ff88' },
    { sym: 'Φ', glowCol: '#dd88ff' }
  ];

  // Physical owns Δ(1) ∇(2) Ψ(3) ⊕(8) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [1, 2, 3, 8];
  // Stone colours assigned per SPELL_IDX position (0-3)
  const STONE_COLS = [
    { col: '#7a5a36', lit: '#e0b070' },
    { col: '#5c4a3a', lit: '#c8a888' },
    { col: '#6b5530', lit: '#d8b060' },
    { col: '#8a6a40', lit: '#f0c880' }
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3; // 306 px
  const tileTop = ch - PAD - tileAreaH; // 64 px
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Physical word: Δ ∇ Ψ ⊕
  const seq = mgSeq(spell, [1, 2, 3, 8], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  const FLOOR_Y = ch - 40;
  // Noise pebbles — all 12 arcana glyphs tumble down in dull stone colours (px/ms)
  const NOISE_COLS = ['#5a4a3a', '#6b5a44', '#4a3e32', '#7a6650', '#554433'];
  function newPebble(y) {
    return {
      x: _rng() * cw,
      y,
      vy: 0.05 + _rng() * 0.12,
      sz: 9 + _rng() * 11,
      ai: Math.floor(_rng() * 12),
      col: NOISE_COLS[Math.floor(_rng() * 5)],
      rot: _rng() * Math.PI * 2,
      spin: (_rng() - 0.5) * 0.006,
      alpha: 0.2 + _rng() * 0.3
    };
  }
  const noise = Array.from({ length: 30 }, () => newPebble(_rng() * FLOOR_Y));
  const dust = [],
    cracks = [];
  function spawnDust(x, n, big) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI + _rng() * Math.PI,
        sp = (big ? 0.06 : 0.03) + _rng() * (big ? 0.12 : 0.05);
      dust.push({
        x: x + (_rng() - 0.5) * (big ? 40 : 10),
        y: FLOOR_Y - 2,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        sz: (big ? 3 : 1.5) + _rng() * (big ? 5 : 2),
        life: 1,
        dec: (big ? 0.0012 : 0.002) + _rng() * 0.001
      });
    }
  }
  function addCrack(x) {
    for (let side = -1; side <= 1; side += 2) {
      let px = x,
        py = FLOOR_Y;
      const arm = [{ x: px, y: py }];
      for (let k = 0; k < 4; k++) {
        px += side * (5 + _rng() * 9);
        py += 2 + _rng() * 6;
        arm.push({ x: px, y: py });
      }
      cracks.push(arm);
    }
  }

  // Sequence boulders — fall under gravity, slam into the floor, then rest there.
  // They land left to right in order, like the other elements' runes (shuffled spots were the hardest
  // game to read without sound: the user asked for left to right).
  // Five or more (hard mode) don't fit in one row: every other spot is a ledge higher up (row 1)
  const xSlots = Array.from({ length: SEQ_LEN }, (_, i) => {
    const frac = (i + 0.5) / SEQ_LEN;
    return {
      x: Math.max(30, Math.min(cw - 30, cw * frac + (_rng() - 0.5) * (SEQ_LEN > 4 ? 6 : 16))),
      row: SEQ_LEN > 4 ? i % 2 : 0
    };
  });
  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const ROCK_R = 26,
    START_Y = -ROCK_R - 4,
    REST_Y = FLOOR_Y - ROCK_R + 4,
    ROW_LIFT = 44; // the higher row of a long sequence
  const FALL_MS = 550,
    GRAV = (2 * (REST_Y - START_Y)) / (FALL_MS * FALL_MS); // px/ms²
  const BOUNCE_MS = 220,
    SHAKE_MS = 300,
    QUAKE_PX = 3.5;
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false,
    shakeAt = -1e9,
    lastT = startTime;
  const symStates = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    x: xSlots[i].x,
    rest: REST_Y - xSlots[i].row * ROW_LIFT,
    fallMs: Math.sqrt((2 * (REST_Y - xSlots[i].row * ROW_LIFT - START_Y)) / GRAV),
    y: START_Y,
    spawnAt: SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i,
    landed: false,
    tilt: (_rng() - 0.5) * 0.25,
    wob: 0,
    rock: Array.from({ length: 9 }, (_, k) => ({
      a: (k / 9) * Math.PI * 2 + (_rng() - 0.5) * 0.3,
      r: ROCK_R * (0.82 + _rng() * 0.3)
    }))
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai); // wrong glyph in hard = fail
          return; // easy/normal: silently ignore
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function drawRock(s, alpha) {
    mx.save();
    mx.globalAlpha = alpha;
    mx.translate(s.x, s.y);
    mx.rotate(s.tilt + s.wob);
    mx.beginPath();
    s.rock.forEach((p, k) => {
      const px = Math.cos(p.a) * p.r,
        py = Math.sin(p.a) * p.r;
      k ? mx.lineTo(px, py) : mx.moveTo(px, py);
    });
    mx.closePath();
    const rg = mx.createRadialGradient(-8, -10, 2, 0, 0, ROCK_R * 1.1);
    rg.addColorStop(0, '#8a7a66');
    rg.addColorStop(0.6, '#4e4236');
    rg.addColorStop(1, '#2a221a');
    mx.fillStyle = rg;
    mx.fill();
    mx.strokeStyle = '#1a140e';
    mx.lineWidth = 2;
    mx.stroke();
    // Carved rune — white with the glyph's glow
    mx.rotate(-s.tilt * 0.5);
    mx.shadowColor = s.glowCol;
    mx.shadowBlur = 24;
    mx.fillStyle = '#ffffff';
    mx.font = 'bold 32px serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(s.sym, 0, 1);
    mx.restore();
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;
    const dt = Math.min(50, t - lastT);
    lastT = t;

    // Background — dim cave
    const bg = mx.createRadialGradient(cw / 2, ch * 0.45, 0, cw / 2, ch * 0.45, cw * 0.95);
    bg.addColorStop(0, '#2a2018');
    bg.addColorStop(0.6, '#16100b');
    bg.addColorStop(1, '#070504');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      // Earthquake — a constant rumble that surges in waves, plus a jolt on each impact (decays over SHAKE_MS)
      const sinceShake = elapsed - shakeAt;
      const jolt = sinceShake < SHAKE_MS ? 7 * (1 - sinceShake / SHAKE_MS) : 0;
      const quake = QUAKE_PX * (0.55 + 0.45 * Math.sin(elapsed / 420) * Math.sin(elapsed / 1130));
      mx.save();
      mx.translate(
        Math.sin(elapsed / 23) * quake + (_rng() - 0.5) * jolt * 2,
        Math.sin(elapsed / 31 + 1.7) * quake * 0.6 + (_rng() - 0.5) * jolt
      );

      // Floor
      const fg = mx.createLinearGradient(0, FLOOR_Y, 0, ch);
      fg.addColorStop(0, '#5a4632');
      fg.addColorStop(0.15, '#3a2c1e');
      fg.addColorStop(1, '#1a120a');
      mx.fillStyle = fg;
      mx.fillRect(-10, FLOOR_Y, cw + 20, ch - FLOOR_Y + 10);
      mx.strokeStyle = '#8a6a48';
      mx.lineWidth = 1.5;
      mx.beginPath();
      mx.moveTo(-10, FLOOR_Y);
      mx.lineTo(cw + 10, FLOOR_Y);
      mx.stroke();
      mx.strokeStyle = '#0e0904';
      mx.lineWidth = 1.5;
      cracks.forEach(arm => {
        mx.beginPath();
        arm.forEach((p, k) => (k ? mx.lineTo(p.x, p.y) : mx.moveTo(p.x, p.y)));
        mx.stroke();
      });

      // Falling pebble noise
      mx.save();
      noise.forEach(f => {
        f.vy += 0.0004 * dt;
        f.y += f.vy * dt;
        f.rot += f.spin * dt;
        if (f.y > FLOOR_Y - f.sz * 0.4) {
          spawnDust(f.x, 2, false);
          Object.assign(f, newPebble(-20));
        }
        mx.save();
        mx.globalAlpha = f.alpha;
        mx.translate(f.x, f.y);
        mx.rotate(f.rot);
        mx.fillStyle = f.col;
        mx.shadowColor = '#000';
        mx.shadowBlur = 3;
        mx.font = `bold ${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, 0, 0);
        mx.restore();
      });
      mx.restore();

      // Sequence boulders
      symStates.forEach(s => {
        const age = elapsed - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);
        if (age < s.fallMs) {
          s.y = START_Y + 0.5 * GRAV * age * age;
        } else {
          if (!s.landed) {
            s.landed = true;
            shakeAt = elapsed;
            spawnDust(s.x, 16, true);
            addCrack(s.x);
          }
          const b = age - s.fallMs;
          s.y = s.rest - (b < BOUNCE_MS ? Math.sin((Math.PI * b) / BOUNCE_MS) * 10 * (1 - b / BOUNCE_MS) : 0);
          s.wob = Math.sin(elapsed / 55 + s.idx * 2.1) * 0.05; // rattles in the quake
        }
        // Shadow on the floor grows as the boulder nears it
        const near = Math.max(0, Math.min(1, (s.y - START_Y) / (s.rest - START_Y)));
        mx.save();
        mx.globalAlpha = 0.15 + 0.35 * near;
        mx.fillStyle = '#000';
        mx.beginPath();
        mx.ellipse(s.x, s.rest + ROCK_R - 2, ROCK_R * (0.4 + 0.6 * near), 4, 0, 0, Math.PI * 2);
        mx.fill();
        mx.restore();
        drawRock(s, 1);
      });
      // order badges over every boulder (a long sequence's higher row would hide the lower row's)
      symStates.forEach(s => {
        if (elapsed < s.spawnAt) return;
        mx.save();
        mx.shadowColor = '#ffcc00';
        mx.shadowBlur = 10;
        mx.fillStyle = '#ffcc00';
        mx.font = 'bold 11px Cinzel,serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.idx + 1, s.x + 20, s.y - ROCK_R - 6);
        mx.restore();
      });

      // Dust puffs
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 0.00008 * dt;
        d.life -= d.dec * dt;
        if (d.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        mx.globalAlpha = d.life * 0.5;
        mx.fillStyle = '#a08668';
        mx.beginPath();
        mx.arc(d.x, d.y, d.sz * (1.6 - d.life * 0.6), 0, Math.PI * 2);
        mx.fill();
      }
      mx.globalAlpha = 1;
      mx.restore();

      mx.fillStyle = '#e0b070';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the rune stones fall!', cw / 2, 4);
    }

    if (phase === 'input') {
      // Faint ambient pebbles
      mx.save();
      noise.slice(0, 12).forEach(f => {
        f.y += f.vy * 0.3 * dt;
        if (f.y > ch + 20) Object.assign(f, newPebble(-20));
        mx.globalAlpha = f.alpha * 0.3;
        mx.fillStyle = f.col;
        mx.font = `${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai); // -1 if not spell glyph
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          // All glyphs show as neutral arcane — player must rely on memory
          bgCol = '#2d1a3d';
          bgDark = '#100820';
          strokeCol = '#44285888';
          textCol = '#7755aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          // Spell glyphs: stone colours by SPELL_IDX position
          bgCol = STONE_COLS[si].col;
          bgDark = '#140e08';
          strokeCol = STONE_COLS[si].col + '88';
          textCol = STONE_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          // Non-spell glyphs: ghosted out
          bgCol = '#0f0f0f';
          bgDark = '#050505';
          strokeCol = '#1e1e1e';
          textCol = '#2a2a2a';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#e0b070';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots — sit between status text and keyboard
      mgDrawSlots(seq, playerSeq, cw, tileTop);
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLE: LIGHTNING PATTERN ─────────────────────────────
function launchLightningPattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('lightning');
  let done = false;
  document.getElementById('pztitle').textContent = 'Thunderstrike Glyph';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // ── Full 12-glyph Arcana Alphabet (grid order: 3 cols × 4 rows) ──────
  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff', col: '#05091a', lit: '#33aadd' }, // 0
    { sym: 'Δ', glowCol: '#ff9944', col: '#0a0a1a', lit: '#334488' }, // 1
    { sym: '∇', glowCol: '#44aaff', col: '#040818', lit: '#4488dd' }, // 2 — lightning
    { sym: 'Ψ', glowCol: '#aaff88', col: '#05092a', lit: '#55aaff' }, // 3 — lightning
    { sym: 'Ω', glowCol: '#ff4444', col: '#0a0512', lit: '#332255' }, // 4
    { sym: '∞', glowCol: '#44ffcc', col: '#04121a', lit: '#1a5566' }, // 5
    { sym: '☽', glowCol: '#aaddff', col: '#06090f', lit: '#224455' }, // 6
    { sym: '✸', glowCol: '#ffff55', col: '#141200', lit: '#ffdd44' }, // 7 — lightning
    { sym: '⊕', glowCol: '#ffee77', col: '#0f0a00', lit: '#443300' }, // 8
    { sym: '⊗', glowCol: '#ff44aa', col: '#160010', lit: '#ff55bb' }, // 9 — lightning
    { sym: 'θ', glowCol: '#88ff88', col: '#051210', lit: '#1a5544' }, // 10
    { sym: 'Φ', glowCol: '#dd88ff', col: '#100515', lit: '#442255' } // 11
  ];

  // Lightning owns Ψ(3) ∇(2) ⊗(9) ✸(7) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [3, 2, 9, 7];
  // Lightning colours assigned per SPELL_IDX position (0-3)
  const LIGHTNING_COLS = [
    { col: '#05092a', lit: '#55aaff' }, // Ψ — electric blue
    { col: '#040818', lit: '#4488dd' }, // ∇ — storm blue
    { col: '#160010', lit: '#ff55bb' }, // ⊗ — impact pink
    { col: '#141200', lit: '#ffdd44' } // ✸ — burst yellow
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3;
  const tileTop = ch - PAD - tileAreaH;
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Lightning word: Ψ ∇ ⊗ ✸
  const seq = mgSeq(spell, [3, 2, 9, 7], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // Pre-generate jagged bolt path from top to glyph position
  function genBolt(x1, y1, x2, y2) {
    const pts = [{ x: x1, y: y1 }];
    const segs = 7 + Math.floor(_rng() * 4);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push({
        x: x1 + (x2 - x1) * t + (_rng() - 0.5) * 28,
        y: y1 + (y2 - y1) * t
      });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  const xSlots = Array.from({ length: SEQ_LEN }, (_, i) => {
    const frac = (i + 0.5) / SEQ_LEN;
    return Math.max(28, Math.min(cw - 28, cw * frac + (_rng() - 0.5) * 22));
  });
  const Y_BANDS = [0.38, 0.55, 0.42, 0.6, 0.48, 0.52, 0.45];
  const ySlots = Array.from({ length: SEQ_LEN }, (_, i) =>
    Math.max(50, Math.min(ch - 60, ch * Y_BANDS[i % Y_BANDS.length] + (_rng() - 0.5) * 28))
  );

  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const BOLT_DUR = 300; // bolt flash visible
  const GLYPH_HOLD = 1500; // glyph at full brightness after strike
  const GLYPH_FADE = 1000; // afterglow fade duration (hold+fade = MG_GLYPH_MS)
  const GLYPH_DUR = GLYPH_HOLD + GLYPH_FADE;
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false;

  const symStates = seq.map((ai, i) => {
    const gx = xSlots[i],
      gy = ySlots[i];
    const topX = gx + (_rng() - 0.5) * 30;
    return {
      ai,
      sym: ALPHABET[ai].sym,
      glowCol: ALPHABET[ai].glowCol,
      x: gx,
      y: gy,
      boltPath: genBolt(topX, 0, gx, gy),
      spawnAt: startTime + SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
      idx: i
    };
  });

  // Noise: distant storm flashes — random glyphs briefly illuminated then gone
  const STORM_COLS = ['#aaccff', '#88bbff', '#ccddff', '#7799dd', '#99bbff'];
  const noise = Array.from({ length: 32 }, () => ({
    x: _rng() * cw,
    y: _rng() * ch,
    sz: 8 + _rng() * 12,
    ai: Math.floor(_rng() * 12),
    col: STORM_COLS[Math.floor(_rng() * 5)],
    flashAt: Date.now() + _rng() * 4000 + 300,
    flashDur: 80 + _rng() * 160,
    interval: 1500 + _rng() * 4000
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
          return;
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;

    // Background — stormy dark navy
    const bg = mx.createRadialGradient(cw / 2, ch * 0.5, 0, cw / 2, ch * 0.5, cw * 0.9);
    bg.addColorStop(0, '#060810');
    bg.addColorStop(0.6, '#030509');
    bg.addColorStop(1, '#010204');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      // Distant storm noise — each glyph flashes briefly at irregular intervals
      mx.save();
      noise.forEach(f => {
        const age = t - f.flashAt;
        if (age >= 0 && age < f.flashDur) {
          const a = (1 - age / f.flashDur) * 0.65;
          mx.globalAlpha = a;
          mx.fillStyle = f.col;
          mx.shadowColor = f.col;
          mx.shadowBlur = 9;
          mx.font = `bold ${f.sz}px serif`;
          mx.textAlign = 'center';
          mx.textBaseline = 'middle';
          mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
        } else if (age >= f.flashDur) {
          // Reschedule next flash at a new random position
          f.flashAt = t + f.interval + _rng() * 1000;
          f.ai = Math.floor(_rng() * 12);
          f.x = _rng() * cw;
          f.y = _rng() * ch;
        }
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.restore();

      // Sequence glyphs — bolt strikes then glyph afterglow
      symStates.forEach(s => {
        const age = t - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);

        // Lightning bolt — visible for BOLT_DUR with a flicker pattern
        if (age < BOLT_DUR) {
          let boltAlpha;
          if (age < 70)
            boltAlpha = 1; // instant on
          else if (age < 120)
            boltAlpha = 0.25; // brief dim
          else if (age < 170)
            boltAlpha = 0.9; // second flash
          else boltAlpha = 1 - (age - 170) / (BOLT_DUR - 170); // fade out
          mx.save();
          mx.globalAlpha = boltAlpha;
          // Outer glow
          mx.strokeStyle = '#cceeff';
          mx.lineWidth = 2.5;
          mx.shadowColor = s.glowCol;
          mx.shadowBlur = 20;
          mx.beginPath();
          s.boltPath.forEach((p, i) => (i === 0 ? mx.moveTo(p.x, p.y) : mx.lineTo(p.x, p.y)));
          mx.stroke();
          // Bright core
          mx.shadowBlur = 0;
          mx.strokeStyle = '#ffffff';
          mx.lineWidth = 1;
          mx.stroke();
          mx.restore();
        }

        // Glyph — snaps to full brightness on strike, then fades as afterglow
        let glyphAlpha;
        if (age < GLYPH_HOLD) {
          glyphAlpha = 1;
        } else if (age < GLYPH_DUR) {
          glyphAlpha = 1 - (age - GLYPH_HOLD) / GLYPH_FADE;
        } else {
          // Persistent faint echo
          glyphAlpha = 0.08 + 0.05 * Math.abs(Math.sin((age - GLYPH_DUR) / 3000 + s.idx));
        }
        if (glyphAlpha <= 0.01) return;

        mx.save();
        mx.globalAlpha = glyphAlpha;
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = glyphAlpha > 0.5 ? 42 : 18;
        mx.fillStyle = '#ffffff';
        mx.font = 'bold 40px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, s.x, s.y);
        mx.restore();

        // Order badge — visible while glyph is bright
        if (glyphAlpha > 0.35 && age < GLYPH_HOLD + 600) {
          mx.save();
          mx.globalAlpha = Math.min(glyphAlpha, 0.9);
          mx.shadowColor = '#88ccff';
          mx.shadowBlur = 8;
          mx.fillStyle = '#88ccff';
          mx.font = 'bold 11px Cinzel,serif';
          mx.textAlign = 'center';
          mx.textBaseline = 'middle';
          mx.fillText(s.idx + 1, s.x + 22, s.y - 22);
          mx.restore();
        }
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;

      mx.fillStyle = '#88ccff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the lightning runes strike!', cw / 2, 4);
    }

    if (phase === 'input') {
      // Faint distant flickers during input phase
      mx.save();
      noise.slice(0, 10).forEach(f => {
        const age = t - f.flashAt;
        if (age >= 0 && age < f.flashDur) {
          mx.globalAlpha = (1 - age / f.flashDur) * 0.07;
          mx.fillStyle = f.col;
          mx.font = `${f.sz}px serif`;
          mx.textAlign = 'center';
          mx.textBaseline = 'middle';
          mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
        } else if (age >= f.flashDur) {
          f.flashAt = t + f.interval + _rng() * 1000;
          f.ai = Math.floor(_rng() * 12);
        }
      });
      mx.globalAlpha = 1;
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai);
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          bgCol = '#0d1020';
          bgDark = '#05080f';
          strokeCol = '#1a2a4088';
          textCol = '#3355aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          bgCol = LIGHTNING_COLS[si].col;
          bgDark = '#010208';
          strokeCol = LIGHTNING_COLS[si].col + '88';
          textCol = LIGHTNING_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          bgCol = '#080a0e';
          bgDark = '#030408';
          strokeCol = '#111522';
          textCol = '#1a2030';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#88ccff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots
      mgDrawSlots(seq, playerSeq, cw, tileTop, '#88ccff');
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLE: SHADOW CIRCLE PATTERN (Dark) ──────────────────
// Runes rise out of the centre of a slowly turning purple moon circle, then orbit it.
function launchShadowCirclePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('dark');
  let done = false;
  document.getElementById('pztitle').textContent = 'Shadow Circle';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff' },
    { sym: 'Δ', glowCol: '#ff9944' },
    { sym: '∇', glowCol: '#44aaff' },
    { sym: 'Ψ', glowCol: '#aaff88' },
    { sym: 'Ω', glowCol: '#ff4444' },
    { sym: '∞', glowCol: '#44ffcc' },
    { sym: '☽', glowCol: '#aaddff' },
    { sym: '✸', glowCol: '#ffff55' },
    { sym: '⊕', glowCol: '#ffee77' },
    { sym: '⊗', glowCol: '#ff44aa' },
    { sym: 'θ', glowCol: '#88ff88' },
    { sym: 'Φ', glowCol: '#dd88ff' }
  ];

  // Dark owns ☽(6) ⊗(9) ∇(2) Ω(4) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [6, 9, 2, 4];
  // Shadow colours assigned per SPELL_IDX position (0-3)
  const SHADOW_COLS = [
    { col: '#4a1a6a', lit: '#cc88ff' },
    { col: '#3a1a5a', lit: '#aa88ff' },
    { col: '#552070', lit: '#dd99ff' },
    { col: '#2e1a55', lit: '#9999ff' }
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3; // 306 px
  const tileTop = ch - PAD - tileAreaH; // 64 px
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Dark word: ☽ ⊗ ∇ Ω
  const seq = mgSeq(spell, [6, 9, 2, 4], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // The circle
  const CX = cw / 2,
    CY = ch * 0.5;
  const R_OUTER = 104,
    R_ORBIT = 80,
    R_INNER = 50;
  const SPIN = (Math.PI * 2) / 24000; // circle drawing turns once every 24 s (rad/ms)
  const ORBIT = (Math.PI * 2) / 7000; // sequence runes orbit once every 7 s (rad/ms)

  // Noise — faint purple runes counter-orbit on the outer and inner rings
  const NOISE_COLS = ['#5a2280', '#4a1a6a', '#6a2a90', '#442066', '#3a1258'];
  const noise = [
    ...Array.from({ length: 16 }, (_, i) => ({
      r: R_OUTER + (_rng() - 0.5) * 10,
      a: (i / 16) * Math.PI * 2,
      w: (-Math.PI * 2) / (9000 + _rng() * 3000)
    })),
    ...Array.from({ length: 8 }, (_, i) => ({
      r: R_INNER - 14 + (_rng() - 0.5) * 8,
      a: (i / 8) * Math.PI * 2,
      w: (-Math.PI * 2) / (5000 + _rng() * 2000)
    }))
  ].map(n => ({
    ...n,
    sz: 9 + _rng() * 8,
    ai: Math.floor(_rng() * 12),
    col: NOISE_COLS[Math.floor(_rng() * 5)],
    ph: _rng() * Math.PI * 2,
    alpha: 0.4 + _rng() * 0.35
  }));
  // Shadow wisps drifting up out of the circle
  const wisps = Array.from({ length: 22 }, () => ({
    x: CX + (_rng() - 0.5) * R_OUTER * 2,
    y: _rng() * ch,
    vy: 0.008 + _rng() * 0.02,
    sz: 1.5 + _rng() * 2.5,
    ph: _rng() * Math.PI * 2
  }));

  // Sequence runes — evenly spaced slots around the orbit, shuffled so the order
  // has to be read from when each one rises (and the badges), not around the ring.
  const slots = Array.from({ length: SEQ_LEN }, (_, i) => (i / SEQ_LEN) * Math.PI * 2 - Math.PI / 2);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(_rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const RISE_MS = 650; // centre → orbit
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false,
    lastT = startTime,
    pulseAt = -1e9;
  const symStates = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    base: slots[i],
    spawnAt: SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i,
    risen: false
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai); // wrong glyph in hard = fail
          return; // easy/normal: silently ignore
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  // A moon phase (0 new … 4 full … 7 waning) of radius r at x,y: lit disc, then a shadow disc slid across it
  function drawMoon(x, y, r, k) {
    mx.fillStyle = '#e6d0ff';
    mx.beginPath();
    mx.arc(x, y, r, 0, Math.PI * 2);
    mx.fill();
    const off = r * 2 * (1 - Math.abs(k - 4) / 4) * (k < 4 ? -1 : 1);
    mx.fillStyle = '#14081f';
    mx.beginPath();
    mx.arc(x + off, y, r * 1.02, 0, Math.PI * 2);
    mx.fill();
    mx.strokeStyle = '#7a44aa';
    mx.lineWidth = 0.8;
    mx.beginPath();
    mx.arc(x, y, r, 0, Math.PI * 2);
    mx.stroke();
  }

  // Purple moon circle: double outer ring with tick marks, an inner ring of moon phases, a crescent at the heart
  function drawCircle(elapsed, strength) {
    const rot = elapsed * SPIN;
    const sincePulse = elapsed - pulseAt;
    const pulse = sincePulse < 500 ? 1 - sincePulse / 500 : 0;
    const throb = 0.75 + 0.25 * Math.sin(elapsed / 600);
    mx.save();
    mx.translate(CX, CY);
    mx.globalAlpha = strength * (throb + pulse * 0.6);
    mx.shadowColor = '#bb66ff';
    mx.shadowBlur = 10 + pulse * 18;
    mx.strokeStyle = '#9944cc';
    mx.lineWidth = 2;
    mx.beginPath();
    mx.arc(0, 0, R_OUTER + 12, 0, Math.PI * 2);
    mx.stroke();
    mx.lineWidth = 1;
    mx.beginPath();
    mx.arc(0, 0, R_OUTER - 12, 0, Math.PI * 2);
    mx.stroke();
    mx.rotate(rot);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2,
        long = k % 3 === 0;
      mx.beginPath();
      mx.moveTo(Math.cos(a) * (R_OUTER + 12), Math.sin(a) * (R_OUTER + 12));
      mx.lineTo(Math.cos(a) * (R_OUTER + (long ? 2 : 7)), Math.sin(a) * (R_OUTER + (long ? 2 : 7)));
      mx.stroke();
    }
    mx.rotate(-rot * 2.5);
    mx.strokeStyle = '#7a33aa';
    mx.lineWidth = 1.3;
    mx.beginPath();
    mx.arc(0, 0, R_INNER, 0, Math.PI * 2);
    mx.stroke();
    mx.shadowBlur = 6 + pulse * 10;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
      drawMoon(Math.cos(a) * R_INNER, Math.sin(a) * R_INNER, 6, k);
    }
    mx.rotate(rot * 2.5);
    // Crescent at the heart
    mx.shadowColor = '#cc99ff';
    mx.shadowBlur = 14 + pulse * 16;
    mx.fillStyle = '#e6d0ff';
    mx.beginPath();
    mx.arc(0, 0, 14, 0, Math.PI * 2);
    mx.fill();
    mx.shadowBlur = 0;
    mx.fillStyle = '#14081f';
    mx.beginPath();
    mx.arc(6, -3, 12.5, 0, Math.PI * 2);
    mx.fill();
    mx.restore();
    // Core glow
    const cg = mx.createRadialGradient(CX, CY, 0, CX, CY, R_INNER);
    cg.addColorStop(0, `rgba(150,70,210,${(0.22 + pulse * 0.4) * strength})`);
    cg.addColorStop(1, 'rgba(150,70,210,0)');
    mx.fillStyle = cg;
    mx.fillRect(CX - R_INNER, CY - R_INNER, R_INNER * 2, R_INNER * 2);
  }

  function drawNoise(t, dt, dim) {
    mx.save();
    noise.forEach(n => {
      n.a += n.w * dt;
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t / 700 + n.ph));
      mx.globalAlpha = n.alpha * pulse * dim;
      mx.fillStyle = n.col;
      mx.shadowColor = n.col;
      mx.shadowBlur = 6;
      mx.font = `bold ${n.sz}px serif`;
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      mx.fillText(ALPHABET[n.ai].sym, CX + Math.cos(n.a) * n.r, CY + Math.sin(n.a) * n.r);
    });
    mx.restore();
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;
    const dt = Math.min(50, t - lastT);
    lastT = t;

    // Background — night sky with a violet heart
    const bg = mx.createRadialGradient(CX, CY, 0, CX, CY, cw * 0.9);
    bg.addColorStop(0, '#1e0a2e');
    bg.addColorStop(0.55, '#0c0416');
    bg.addColorStop(1, '#030106');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    // Wisps
    mx.save();
    wisps.forEach(w => {
      w.y -= w.vy * dt;
      if (w.y < -6) {
        w.y = ch + 6;
        w.x = CX + (_rng() - 0.5) * R_OUTER * 2;
      }
      mx.globalAlpha = (phase === 'watch' ? 0.35 : 0.15) * (0.5 + 0.5 * Math.sin(t / 500 + w.ph));
      mx.fillStyle = '#b077ff';
      mx.shadowColor = '#b077ff';
      mx.shadowBlur = 8;
      mx.beginPath();
      mx.arc(w.x + Math.sin(t / 900 + w.ph) * 6, w.y, w.sz, 0, Math.PI * 2);
      mx.fill();
    });
    mx.restore();

    if (phase === 'watch') {
      drawCircle(elapsed, 1);
      drawNoise(t, dt, 1);

      // Sequence runes — rise out of the centre, then orbit
      symStates.forEach(s => {
        const age = elapsed - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);
        if (!s.risen) {
          s.risen = true;
          pulseAt = elapsed;
        }
        const a = s.base + elapsed * ORBIT;
        const p = Math.min(1, age / RISE_MS);
        const ease = 1 - Math.pow(1 - p, 3);
        const r = R_ORBIT * ease;
        const x = CX + Math.cos(a) * r,
          y = CY + Math.sin(a) * r;
        const alpha = Math.min(1, age / 300);
        const scale = 0.5 + 0.5 * ease;
        mx.save();
        mx.globalAlpha = alpha;
        mx.translate(x, y);
        mx.scale(scale, scale);
        mx.shadowColor = '#aa55ff';
        mx.shadowBlur = 26;
        mx.fillStyle = 'rgba(60,15,95,0.6)';
        mx.beginPath();
        mx.arc(0, 0, 22, 0, Math.PI * 2);
        mx.fill();
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = 28;
        mx.fillStyle = '#ffffff';
        mx.font = 'bold 36px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, 0, 1);
        mx.restore();
        if (p >= 1) {
          mx.save();
          mx.shadowColor = '#ffcc00';
          mx.shadowBlur = 10;
          mx.fillStyle = '#ffcc00';
          mx.font = 'bold 11px Cinzel,serif';
          mx.textAlign = 'center';
          mx.textBaseline = 'middle';
          mx.fillText(s.idx + 1, x + 21, y - 21);
          mx.restore();
        }
      });

      mx.fillStyle = '#cc99ff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the runes rise from the circle!', cw / 2, 4);
    }

    if (phase === 'input') {
      // The circle smoulders faintly behind the keyboard
      drawCircle(elapsed, 0.25);
      drawNoise(t, dt, 0.3);

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai); // -1 if not spell glyph
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          // All glyphs show as neutral arcane — player must rely on memory
          bgCol = '#2d1a3d';
          bgDark = '#100820';
          strokeCol = '#44285888';
          textCol = '#7755aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          // Spell glyphs: shadow colours by SPELL_IDX position
          bgCol = SHADOW_COLS[si].col;
          bgDark = '#0a0412';
          strokeCol = SHADOW_COLS[si].col + '88';
          textCol = SHADOW_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          // Non-spell glyphs: ghosted out
          bgCol = '#0f0f0f';
          bgDark = '#050505';
          strokeCol = '#1e1e1e';
          textCol = '#2a2a2a';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#cc99ff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots — sit between status text and keyboard
      mgDrawSlots(seq, playerSeq, cw, tileTop);
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLE: ICE PATTERN (Frost Crystal Glyph) ────────────────────────────
function launchIcePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('ice');
  let done = false;
  document.getElementById('pztitle').textContent = 'Frost Crystal Glyph';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // ── Full 12-glyph Arcana Alphabet (grid order: 3 cols × 4 rows) ──────
  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff', col: '#0a1825', lit: '#336688' }, // 0
    { sym: 'Δ', glowCol: '#ff9944', col: '#0a1422', lit: '#2a5577' }, // 1
    { sym: '∇', glowCol: '#44aaff', col: '#081522', lit: '#225577' }, // 2
    { sym: 'Ψ', glowCol: '#aaff88', col: '#081420', lit: '#224455' }, // 3
    { sym: 'Ω', glowCol: '#ff4444', col: '#09121e', lit: '#223355' }, // 4
    { sym: '∞', glowCol: '#44ffcc', col: '#082820', lit: '#1a6655' }, // 5
    { sym: '☽', glowCol: '#aaddff', col: '#091828', lit: '#1a4466' }, // 6
    { sym: '✸', glowCol: '#ffff55', col: '#0a1420', lit: '#225566' }, // 7
    { sym: '⊕', glowCol: '#ffee77', col: '#09182a', lit: '#225577' }, // 8
    { sym: '⊗', glowCol: '#ff44aa', col: '#091020', lit: '#1a2a44' }, // 9
    { sym: 'θ', glowCol: '#88ff88', col: '#062e20', lit: '#1a6644' }, // 10
    { sym: 'Φ', glowCol: '#dd88ff', col: '#14082a', lit: '#3a1266' } // 11
  ];

  // Ice owns θ(10) Φ(11) ☽(6) ∞(5) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [10, 11, 6, 5];
  // Ice colours assigned per SPELL_IDX position (0-3)
  const ICE_COLS = [
    { col: '#062e20', lit: '#55ffcc' }, // θ — teal ice crystal
    { col: '#14082a', lit: '#cc88ff' }, // Φ — violet frost
    { col: '#091828', lit: '#aaddff' }, // ☽ — ice-blue moon
    { col: '#082820', lit: '#44ffcc' } // ∞ — eternal teal
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3; // 306 px
  const tileTop = ch - PAD - tileAreaH; // 64 px
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Ice word: θ Φ ☽ ∞
  const seq = mgSeq(spell, [10, 11, 6, 5], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // Frost noise — all 12 arcana glyphs slowly crystallize and dissolve
  const FROST_COLS = ['#336688', '#2a5577', '#224466', '#1a3355', '#2a4466'];
  const noise = Array.from({ length: 40 }, () => ({
    x: _rng() * cw,
    y: _rng() * ch,
    sz: 8 + _rng() * 14,
    ai: Math.floor(_rng() * 12),
    col: FROST_COLS[Math.floor(_rng() * 5)],
    ph: _rng() * Math.PI * 2,
    period: 5000 + _rng() * 7000
  }));

  // Sequence glyph positions scattered across the full canvas
  const xSlots = Array.from({ length: SEQ_LEN }, (_, i) => {
    const frac = (i + 0.5) / SEQ_LEN;
    return Math.max(30, Math.min(cw - 30, cw * frac + (_rng() - 0.5) * 22));
  });
  const Y_BANDS = [0.18, 0.38, 0.58, 0.28, 0.48, 0.68, 0.22];
  const ySlots = Array.from({ length: SEQ_LEN }, (_, i) =>
    Math.max(35, Math.min(ch - 50, ch * Y_BANDS[i % Y_BANDS.length] + (_rng() - 0.5) * 35))
  );

  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const FADE_IN = 400,
    HOLD = 1600,
    FADE_OUT = 500; // sums to MG_GLYPH_MS
  const GLYPH_DUR = FADE_IN + HOLD + FADE_OUT;
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false;

  const symStates = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    x: xSlots[i],
    y: ySlots[i],
    spawnAt: startTime + SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
          return;
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;

    // Background — icy deep blue
    const bg = mx.createRadialGradient(cw / 2, ch * 0.45, 0, cw / 2, ch * 0.45, cw * 0.9);
    bg.addColorStop(0, '#020b14');
    bg.addColorStop(0.6, '#010508');
    bg.addColorStop(1, '#000304');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      // Frost noise — glyphs crystallize and dissolve on a slow triangle-wave cycle
      mx.save();
      noise.forEach(f => {
        const cycle = (t / f.period + f.ph / (Math.PI * 2)) % 1;
        const tri = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
        mx.globalAlpha = tri * 0.14;
        mx.fillStyle = f.col;
        mx.shadowColor = f.col;
        mx.shadowBlur = 5;
        mx.font = `bold ${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.restore();

      // Sequence glyphs — crystallize (fade+scale in), hold, then melt (fade+scale out)
      symStates.forEach(s => {
        const age = t - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);
        let alpha, scale;
        if (age < FADE_IN) {
          const p = age / FADE_IN;
          alpha = p;
          scale = 0.75 + 0.25 * p;
        } else if (age < FADE_IN + HOLD) {
          alpha = 1;
          scale = 1;
        } else if (age < GLYPH_DUR) {
          const p = (age - FADE_IN - HOLD) / FADE_OUT;
          alpha = 1 - p;
          scale = 1 - 0.15 * p;
        } else {
          // After full cycle: persistent faint echo
          alpha = 0.15 + 0.08 * Math.abs(Math.sin((age - GLYPH_DUR) / 2500 + s.idx));
          scale = 0.9;
        }
        if (alpha <= 0.01) return;

        // Subtle ice shimmer — gentle lateral drift like frost under breath
        const shimX = Math.sin(t / 2000 + s.idx * 2.3) * 1.8;
        const shimY = Math.cos(t / 2600 + s.idx * 1.8) * 1.2;

        mx.save();
        mx.globalAlpha = alpha;
        mx.translate(s.x + shimX, s.y + shimY);
        mx.scale(scale, scale);
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = 30;
        mx.fillStyle = '#dff4ff';
        mx.font = 'bold 40px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, 0, 0);
        mx.restore();

        // Order badge — visible during crystallize and hold phases
        if (alpha > 0.3 && age < FADE_IN + HOLD + 300) {
          mx.save();
          mx.globalAlpha = Math.min(alpha, 0.95);
          mx.shadowColor = '#88ddff';
          mx.shadowBlur = 8;
          mx.fillStyle = '#88ddff';
          mx.font = 'bold 11px Cinzel,serif';
          mx.textAlign = 'center';
          mx.textBaseline = 'middle';
          mx.fillText(s.idx + 1, s.x + 22, s.y - 22);
          mx.restore();
        }
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;

      mx.fillStyle = '#88ddff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the frost runes crystallize!', cw / 2, 4);
    }

    if (phase === 'input') {
      // Faint ambient frost — very subdued during input
      mx.save();
      noise.slice(0, 10).forEach(f => {
        const cycle = (t / f.period + f.ph / (Math.PI * 2)) % 1;
        const tri = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
        mx.globalAlpha = tri * 0.06;
        mx.fillStyle = f.col;
        mx.font = `${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai);
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          // All glyphs neutral icy — player must rely on memory
          bgCol = '#0a1825';
          bgDark = '#030810';
          strokeCol = '#1a3a5888';
          textCol = '#2a6888';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          // Spell glyphs: ice colours by SPELL_IDX position
          bgCol = ICE_COLS[si].col;
          bgDark = '#000810';
          strokeCol = ICE_COLS[si].col + '88';
          textCol = ICE_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          // Non-spell glyphs: ghosted out
          bgCol = '#070e16';
          bgDark = '#02050a';
          strokeCol = '#0f1e2a';
          textCol = '#162230';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#88ddff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots — sit between status text and keyboard
      mgDrawSlots(seq, playerSeq, cw, tileTop, '#88ddff');
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLE: ARCANE PATTERN (Ether Drift) ─────────────────────────────
function launchArcanePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('arcane');
  let done = false;
  document.getElementById('pztitle').textContent = 'Ether Drift Sigil';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // ── Full 12-glyph Arcana Alphabet (grid order: 3 cols × 4 rows) ──────
  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff', col: '#1a0830', lit: '#9966cc' }, // 0
    { sym: 'Δ', glowCol: '#ff9944', col: '#150626', lit: '#8855bb' }, // 1
    { sym: '∇', glowCol: '#44aaff', col: '#0e0820', lit: '#7744aa' }, // 2
    { sym: 'Ψ', glowCol: '#aaff88', col: '#14002a', lit: '#dd55ff' }, // 3 — arcane
    { sym: 'Ω', glowCol: '#ff4444', col: '#1a0035', lit: '#cc44ff' }, // 4 — arcane
    { sym: '∞', glowCol: '#44ffcc', col: '#0d0025', lit: '#aa66ff' }, // 5 — arcane
    { sym: '☽', glowCol: '#aaddff', col: '#100620', lit: '#7755bb' }, // 6
    { sym: '✸', glowCol: '#ffff55', col: '#120620', lit: '#6644aa' }, // 7
    { sym: '⊕', glowCol: '#ffee77', col: '#130728', lit: '#7744bb' }, // 8
    { sym: '⊗', glowCol: '#ff44aa', col: '#180328', lit: '#9933bb' }, // 9
    { sym: 'θ', glowCol: '#88ff88', col: '#100020', lit: '#9955ee' }, // 10 — arcane
    { sym: 'Φ', glowCol: '#dd88ff', col: '#160028', lit: '#bb55ff' } // 11
  ];

  // Arcane owns Ω(4) ∞(5) Ψ(3) θ(10) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [4, 5, 3, 10];
  const ARCANE_COLS = [
    { col: '#1a0035', lit: '#cc44ff' }, // Ω — radiant purple
    { col: '#0d0025', lit: '#aa66ff' }, // ∞ — soft violet
    { col: '#14002a', lit: '#dd55ff' }, // Ψ — magenta-purple
    { col: '#100020', lit: '#9955ee' } // θ — deep violet
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3; // 306 px
  const tileTop = ch - PAD - tileAreaH; // 64 px
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Arcane word: Ω ∞ Ψ θ
  const seq = mgSeq(spell, [4, 5, 3, 10], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // Noise glyphs — float in random directions, lilac purple
  const LILAC_COLS = ['#bb88dd', '#cc99ee', '#aa77cc', '#cc88ee', '#b080d8'];
  const noise = Array.from({ length: 44 }, () => {
    const angle = _rng() * Math.PI * 2;
    const spd = 0.35 + _rng() * 0.7;
    return {
      x: _rng() * cw,
      y: _rng() * ch,
      dx: Math.cos(angle) * spd,
      dy: Math.sin(angle) * spd,
      sz: 8 + _rng() * 13,
      ai: Math.floor(_rng() * 12),
      col: LILAC_COLS[Math.floor(_rng() * 5)],
      ph: _rng() * Math.PI * 2,
      alpha: 0.1 + _rng() * 0.25
    };
  });

  // White sequence glyphs — all drift rightward at the same speed, various heights
  const DRIFT_SPEED = 0.05,
    FADE_IN = 400; // px/ms — time-based, consistent across all sequence glyphs
  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false;

  const Y_BANDS = [0.12, 0.3, 0.48, 0.22, 0.4, 0.55, 0.18];
  const ySlots = Array.from({ length: SEQ_LEN }, (_, i) =>
    Math.max(30, Math.min(ch * 0.72, ch * Y_BANDS[i % Y_BANDS.length] + (_rng() - 0.5) * 25))
  );

  const symStates = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    x: 10,
    y: ySlots[i],
    spawnAt: SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i
  }));

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
          return;
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;

    // Background — deep purple ether
    const bg = mx.createRadialGradient(cw / 2, ch * 0.45, 0, cw / 2, ch * 0.45, cw * 0.9);
    bg.addColorStop(0, '#1a0030');
    bg.addColorStop(0.6, '#0d0020');
    bg.addColorStop(1, '#050010');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      // Noise glyphs — lilac, drifting in all directions, wrapping at edges
      mx.save();
      noise.forEach(f => {
        f.x += f.dx;
        f.y += f.dy;
        if (f.x < -20) f.x = cw + 20;
        else if (f.x > cw + 20) f.x = -20;
        if (f.y < -20) f.y = ch + 20;
        else if (f.y > ch + 20) f.y = -20;
        const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t / 800 + f.ph));
        mx.globalAlpha = f.alpha * pulse;
        mx.fillStyle = f.col;
        mx.shadowColor = f.col;
        mx.shadowBlur = 6;
        mx.font = `bold ${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.restore();

      // White sequence glyphs — all drift rightward at same speed, various heights
      symStates.forEach(s => {
        const age = elapsed - s.spawnAt;
        if (age < 0) return;
        mgHear(s, s.ai);
        s.x = 10 + age * DRIFT_SPEED;
        if (s.x > cw + 30) return; // drifted off-screen — don't wrap

        let alpha = Math.min(1, age / FADE_IN);
        if (s.x > cw - 50) alpha = Math.min(alpha, Math.max(0, (cw + 30 - s.x) / 80));
        if (alpha <= 0.01) return;

        const osc = Math.sin(t / 1100 + s.idx * 1.7) * 0.07;
        mx.save();
        mx.globalAlpha = alpha;
        mx.translate(s.x, s.y);
        mx.rotate(osc);
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = 35;
        mx.fillStyle = '#ffffff';
        mx.font = 'bold 40px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, 0, 0);
        mx.restore();
        // Order badge
        mx.save();
        mx.globalAlpha = alpha;
        mx.shadowColor = '#dd99ff';
        mx.shadowBlur = 10;
        mx.fillStyle = '#dd99ff';
        mx.font = 'bold 11px Cinzel,serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.idx + 1, s.x + 22, s.y - 22);
        mx.restore();
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;

      mx.fillStyle = '#cc99ff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Watch the arcane runes drift!', cw / 2, 4);
    }

    if (phase === 'input') {
      // Faint ambient drift during input phase
      mx.save();
      noise.slice(0, 14).forEach(f => {
        f.x += f.dx * 0.4;
        f.y += f.dy * 0.4;
        if (f.x < -20) f.x = cw + 20;
        else if (f.x > cw + 20) f.x = -20;
        if (f.y < -20) f.y = ch + 20;
        else if (f.y > ch + 20) f.y = -20;
        mx.globalAlpha = f.alpha * 0.18;
        mx.fillStyle = f.col;
        mx.font = `${f.sz}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[f.ai].sym, f.x, f.y);
      });
      mx.globalAlpha = 1;
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai);
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          bgCol = '#1a0035';
          bgDark = '#090015';
          strokeCol = '#3a106588';
          textCol = '#8844cc';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          bgCol = ARCANE_COLS[si].col;
          bgDark = '#050010';
          strokeCol = ARCANE_COLS[si].col + '88';
          textCol = ARCANE_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          bgCol = '#0d0020';
          bgDark = '#040008';
          strokeCol = '#1e1030';
          textCol = '#2d1545';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#cc99ff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots
      mgDrawSlots(seq, playerSeq, cw, tileTop, '#cc99ff');
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── PUZZLE: DISPEL PATTERN (Veil Unravelling) ─────────────────────────────
function launchDispelPattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('dispel');
  let done = false;
  document.getElementById('pztitle').textContent = 'Veil Unravelling';
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);

  // ── Full 12-glyph Arcana Alphabet (grid order: 3 cols × 4 rows) ──────
  // Indices: 0=ϟ 1=Δ 2=∇ 3=Ψ 4=Ω 5=∞ 6=☽ 7=✸ 8=⊕ 9=⊗ 10=θ 11=Φ
  const ALPHABET = [
    { sym: 'ϟ', glowCol: '#ccffff' }, // 0
    { sym: 'Δ', glowCol: '#ff9944' }, // 1
    { sym: '∇', glowCol: '#44aaff' }, // 2
    { sym: 'Ψ', glowCol: '#aaff88' }, // 3
    { sym: 'Ω', glowCol: '#ff4444' }, // 4
    { sym: '∞', glowCol: '#44ffcc' }, // 5
    { sym: '☽', glowCol: '#aaddff' }, // 6
    { sym: '✸', glowCol: '#ffff55' }, // 7
    { sym: '⊕', glowCol: '#ffee77' }, // 8
    { sym: '⊗', glowCol: '#ff44aa' }, // 9
    { sym: 'θ', glowCol: '#88ff88' }, // 10
    { sym: 'Φ', glowCol: '#dd88ff' } // 11
  ];

  // Dispel owns ∞(5) ⊕(8) ∇(2) θ(10) — see CLAUDE.md
  const SPELL_IDX = spell.glyphs || [5, 8, 2, 10];
  const DISPEL_COLS = [
    { col: '#1a0030', lit: '#cc88ff' }, // ∞ — violet
    { col: '#2a1800', lit: '#ffcc66' }, // ⊕ — gold
    { col: '#001520', lit: '#66aadd' }, // ∇ — slate blue
    { col: '#001a15', lit: '#66cc99' } // θ — mint
  ];

  // Canvas: 3-col × 4-row keyboard grid
  const TS = 72,
    GAP = 6,
    PAD = 10;
  const cw = PAD * 2 + TS * 3 + GAP * 2; // 248 px
  const ch = 380;
  mc.width = cw;
  mc.height = ch;
  const mw = Math.min(cw, (window.innerWidth || 360) - 32);
  mc.style.width = mw + 'px';
  mc.style.height = 'auto';

  // Keyboard tile positions — bottom-aligned
  const tileAreaH = TS * 4 + GAP * 3;
  const tileTop = ch - PAD - tileAreaH;
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));

  // Easy: prefix of the canonical Dispel word: ∞ ⊕ ∇ θ
  const seq = mgSeq(spell, [5, 8, 2, 10], SPELL_IDX);
  const SEQ_LEN = seq.length;
  const playerSeq = [];
  let phase = 'watch';
  let timeLeft = MG_INPUT_S;

  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');

  // Watch phase center — upper portion of canvas
  const cx = cw / 2,
    cy = ch * 0.4;

  // Ring radii
  const R_OUTER = 110,
    R_MID = 72,
    R_INNER = 40;
  const INNER_FONT = 40;

  // Layer fade timings (ms) — the noise rings now linger for the whole watch
  const OUTER_FADE_START = MG_WATCH_MS - 1200,
    OUTER_FADE_DUR = 1200;
  const MID_FADE_START = MG_WATCH_MS - 800,
    MID_FADE_DUR = 800;
  const watchDuration = MG_WATCH_MS;
  const startTime = Date.now();
  let watchDone = false;

  // Pre-generated static noise rings — random glyph symbols, evenly spread with tiny jitter
  const outerNoise = Array.from({ length: 12 }, (_, i) => ({
    ai: Math.floor(_rng() * 12),
    angle: (i / 12) * Math.PI * 2 + (_rng() - 0.5) * 0.1
  }));
  const midNoise = Array.from({ length: 8 }, (_, i) => ({
    ai: Math.floor(_rng() * 12),
    angle: (i / 8) * Math.PI * 2 + (_rng() - 0.5) * 0.15
  }));

  // Inner ring: the sequence glyphs are unveiled one at a time, each in a shuffled
  // slot of a 6-slot ring, with no order badge — the only clue to the order is
  // when each one appears. Each stays MG_GLYPH_MS (fade in + hold + fade out).
  const INNER_SLOTS = 6;
  const slotOrder = Array.from({ length: INNER_SLOTS }, (_, i) => i);
  for (let i = slotOrder.length - 1; i > 0; i--) {
    const j = Math.floor(_rng() * (i + 1));
    [slotOrder[i], slotOrder[j]] = [slotOrder[j], slotOrder[i]];
  }
  const SPAWN_DELAY = 300,
    SPAWN_INTERVAL = mgSpawnInterval(SEQ_LEN, SPAWN_DELAY, MG_GLYPH_MS);
  const G_IN = 300,
    G_HOLD = 1500,
    G_OUT = 700; // sums to MG_GLYPH_MS
  const innerGlyphs = seq.map((ai, i) => ({
    ai,
    sym: ALPHABET[ai].sym,
    glowCol: ALPHABET[ai].glowCol,
    angle: (slotOrder[i % INNER_SLOTS] / INNER_SLOTS) * Math.PI * 2 - Math.PI / 2,
    at: SPAWN_DELAY + i * SPAWN_INTERVAL + mgGapBefore(i),
    idx: i
  }));
  // False threads: Dispel's own glyphs flare briefly in the middle ring, tinted violet
  // rather than white — the greyed-out keyboard can't rule them out.
  const DECOY_N = diffName === 'easy' ? 2 : diffName === 'hard' ? 5 : 3;
  const DECOY_DUR = 900;
  const decoys = Array.from({ length: DECOY_N }, (_, i) => ({
    ai: SPELL_IDX[Math.floor(_rng() * SPELL_IDX.length)],
    angle: _rng() * Math.PI * 2,
    at: 200 + ((i + _rng()) * (MG_WATCH_MS - DECOY_DUR - 400)) / DECOY_N
  }));
  // 0→1→0 envelope for a glyph shown from `at` for fadeIn+hold+fadeOut ms
  function veilAlpha(el, at, fi, hold, fo) {
    const d = el - at;
    if (d < 0 || d > fi + hold + fo) return 0;
    if (d < fi) return d / fi;
    if (d < fi + hold) return 1;
    return 1 - (d - fi - hold) / fo;
  }

  function ringFade(elapsed, fadeStart, fadeDur) {
    if (elapsed < fadeStart) return 1;
    if (elapsed > fadeStart + fadeDur) return 0;
    return 1 - (elapsed - fadeStart) / fadeDur;
  }

  function startTimer() {
    if (mazeTid) clearInterval(mazeTid);
    mazeTid = setInterval(() => {
      if (done) return;
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 2) timerEl.classList.add('urgent');
      if (timeLeft <= 0) finish(false, 'timeout');
    }, 1000);
  }

  function onPointer(e) {
    if (done || phase !== 'input') return;
    e.preventDefault();
    const rect = mc.getBoundingClientRect();
    const sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        const isSpell = SPELL_IDX.includes(ai);
        if (!isSpell) {
          if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
          return;
        }
        if (ai !== seq[playerSeq.length]) {
          finish(false, 'wrong', ai);
          return;
        }
        playerSeq.push(ai);
        mgTapSound(ai);
        if (playerSeq.length === seq.length) finish(true);
        return;
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function cleanup() {
    mc.removeEventListener('pointerdown', onPointer);
    setDpadVisible(true);
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
  }
  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    cleanup();
    draw();
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function drawRingCircle(r, alpha) {
    if (alpha <= 0.01) return;
    mx.save();
    mx.globalAlpha = alpha * 0.1;
    mx.strokeStyle = '#c0b8d4';
    mx.lineWidth = 0.8;
    mx.shadowBlur = 0;
    mx.beginPath();
    mx.arc(cx, cy, r, 0, Math.PI * 2);
    mx.stroke();
    mx.restore();
  }

  function draw() {
    const t = Date.now();
    const elapsed = t - startTime;
    const rotT = elapsed / 1000;

    // Background — very dark, near-black with a faint cool tint
    const bg = mx.createRadialGradient(cw / 2, ch * 0.45, 0, cw / 2, ch * 0.45, cw * 0.85);
    bg.addColorStop(0, '#0f0d16');
    bg.addColorStop(0.65, '#090810');
    bg.addColorStop(1, '#050408');
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);

    if (phase === 'watch' && !watchDone && elapsed >= watchDuration) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }

    if (phase === 'watch') {
      const outerA = ringFade(elapsed, OUTER_FADE_START, OUTER_FADE_DUR);
      const midA = ringFade(elapsed, MID_FADE_START, MID_FADE_DUR);
      // Faint concentric circle guides — the onion skin boundaries
      drawRingCircle(R_OUTER + 14, outerA);
      drawRingCircle(R_MID + 12, midA);
      drawRingCircle(R_INNER + 22, 1);

      // Outer ring — clockwise rotation
      if (outerA > 0.01) {
        const rot = rotT * 0.12;
        mx.save();
        mx.font = 'bold 18px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        outerNoise.forEach(g => {
          const a = g.angle + rot;
          mx.globalAlpha = outerA * 0.32;
          mx.fillStyle = '#bdb8cc';
          mx.shadowBlur = 0;
          mx.fillText(ALPHABET[g.ai].sym, cx + R_OUTER * Math.cos(a), cy + R_OUTER * Math.sin(a));
        });
        mx.restore();
      }

      // Middle ring — counter-clockwise, faster
      const midRot = -rotT * 0.22;
      if (midA > 0.01) {
        mx.save();
        mx.font = 'bold 24px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        midNoise.forEach(g => {
          const a = g.angle + midRot;
          mx.globalAlpha = midA * 0.42;
          mx.fillStyle = '#ccc8dc';
          mx.shadowBlur = 0;
          mx.fillText(ALPHABET[g.ai].sym, cx + R_MID * Math.cos(a), cy + R_MID * Math.sin(a));
        });
        mx.restore();
      }

      // False threads — Dispel glyphs flaring violet in the middle ring
      decoys.forEach(d => {
        const al = veilAlpha(elapsed, d.at, 200, 400, 300);
        if (al <= 0.01) return;
        const a = d.angle + midRot;
        mx.save();
        mx.globalAlpha = al * 0.85;
        mx.shadowColor = '#aa66ff';
        mx.shadowBlur = 18;
        mx.fillStyle = '#c9a8ff';
        mx.font = 'bold 30px serif';
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(ALPHABET[d.ai].sym, cx + R_MID * Math.cos(a), cy + R_MID * Math.sin(a));
        mx.restore();
      });

      // Soft centre glow — drawn before inner glyphs so glyphs sit on top
      {
        const grd = mx.createRadialGradient(cx, cy, 0, cx, cy, R_INNER * 1.2);
        grd.addColorStop(0, 'rgba(180,140,220,0.07)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        mx.fillStyle = grd;
        mx.fillRect(0, 0, cw, ch);
      }

      // Inner ring — the true sequence, unveiled one glyph at a time (no order badge)
      const rot = -rotT * 0.15;
      innerGlyphs.forEach(s => {
        const al = veilAlpha(elapsed, s.at, G_IN, G_HOLD, G_OUT);
        if (al <= 0.01) return;
        mgHear(s, s.ai);
        const a = s.angle + rot;
        const gx = cx + R_INNER * Math.cos(a);
        const gy = cy + R_INNER * Math.sin(a);
        const osc = Math.sin(t / 1000 + s.idx) * 0.04;
        mx.save();
        mx.globalAlpha = al;
        mx.translate(gx, gy);
        mx.rotate(osc);
        mx.shadowColor = s.glowCol;
        mx.shadowBlur = 30;
        mx.fillStyle = '#ffffff';
        mx.font = `bold ${INNER_FONT}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(s.sym, 0, 0);
        mx.restore();
      });
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;

      mx.fillStyle = '#cc99ee';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText('Mark the order the white glyphs appear', cw / 2, 4);
    }

    if (phase === 'input') {
      // Ghost of the outer ring lingers very faintly
      const rot = (elapsed / 1000) * 0.05;
      mx.save();
      mx.font = 'bold 18px serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      outerNoise.forEach(g => {
        const a = g.angle + rot;
        mx.globalAlpha = 0.04;
        mx.fillStyle = '#bdb8cc';
        mx.fillText(ALPHABET[g.ai].sym, cx + R_OUTER * Math.cos(a), cy + R_OUTER * Math.sin(a));
      });
      mx.restore();

      // 12-glyph keyboard
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai];
        const g = ALPHABET[ai];
        const si = SPELL_IDX.indexOf(ai);
        const isSpell = si !== -1;

        let bgCol, bgDark, strokeCol, textCol, blur, textAlpha;
        if (isHard && !mgKnows(ai)) {
          bgCol = '#0b0b0b';
          bgDark = '#040404';
          strokeCol = '#181818';
          textCol = '#000';
          blur = 0;
          textAlpha = 0;
        } // not learnt: a blank key
        else if (isHard) {
          bgCol = '#1a0a2a';
          bgDark = '#0a0415';
          strokeCol = '#40186888';
          textCol = '#9966cc';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          bgCol = DISPEL_COLS[si].col;
          bgDark = '#030208';
          strokeCol = DISPEL_COLS[si].col + '88';
          textCol = DISPEL_COLS[si].lit;
          blur = 8;
          textAlpha = 1;
        } else {
          bgCol = '#0a0810';
          bgDark = '#050408';
          strokeCol = '#161220';
          textCol = '#261838';
          blur = 0;
          textAlpha = 0.35;
        }

        mx.save();
        mx.shadowColor = bgCol;
        mx.shadowBlur = blur;
        const tg = mx.createRadialGradient(
          tp.x + TS / 2,
          tp.y + TS / 2,
          3,
          tp.x + TS / 2,
          tp.y + TS / 2,
          TS * 0.6
        );
        tg.addColorStop(0, bgCol);
        tg.addColorStop(1, bgDark);
        mx.fillStyle = tg;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.fill();
        mx.shadowBlur = 0;
        mx.strokeStyle = strokeCol;
        mx.lineWidth = 1.2;
        mx.beginPath();
        mx.roundRect(tp.x, tp.y, TS, TS, 5);
        mx.stroke();
        mx.globalAlpha = textAlpha;
        mx.fillStyle = textCol;
        mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
        mx.textAlign = 'center';
        mx.textBaseline = 'middle';
        mx.fillText(g.sym, tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }

      // Status label
      mx.fillStyle = '#cc99ff';
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);

      // Sequence slots
      mgDrawSlots(seq, playerSeq, cw, tileTop, '#cc99ff');
    }
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}

// ── FLASH ──────────────────────────────────────────────────
function flash(col) {
  if (simMode) return;
  const el = document.getElementById('flash');
  el.style.background = col;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 120);
}

// ── SILENCE BLOCK VISUAL ───────────────────────────────────
// Frostbite's or Dread's coin flip came up: the pick is lost before it's cast (no mana spent)
function showRiskBlock(cx, y, id) {
  const [title, sub, c1, c2] =
    id === 'dread'
      ? ['😱 FALTERED!', 'Spell lost', '#bb66ee', '#2a0840']
      : ['🥶 FROZEN!', 'Strike lost', '#aaddff', '#ffffff'];
  addFloat(cx, y, title, c1, 22);
  addFloat(cx, y + bH * 0.07, sub, c1, 13);
  spawnParts(cx, wizMidY(cx), c1, 16);
  spawnParts(cx, wizMidY(cx), c2, 8);
}
function showSilenceBlock(cx, y) {
  addFloat(cx, y, '🔇 SILENCED!', '#cc44ff', 22);
  addFloat(cx, y + bH * 0.07, 'Spell Blocked', '#9944cc', 13);
  spawnParts(cx, y, '#cc44ff', 18);
  spawnParts(cx, y, '#440066', 12);
  flash('#1a0033');
}

// ── ACTION BAR SETUP ───────────────────────────────────────
function updateActionBar(cfg) {
  const who = (gs && gs.turnPlayer) || 'p1';
  Object.keys(ELEM_CATS).forEach(cat => {
    const btn = document.getElementById('bel-' + cat);
    btn.style.borderColor = cfg.col;
    btn.style.color = cfg.col;
    // the free Action's line icon (js/wheel_art.js), then the wheel's ring costs
    document.getElementById('bel-' + cat + '-cost').innerHTML = hasFreeSpell(who)
      ? '✨ Free!'
      : `<svg class="abtn-act" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${ACTIONS[cat].id}"/></svg> free · ` +
        elemCost(who, cat, 1) +
        '–' +
        elemCost(who, cat, 3) +
        ' Mana';
  });
}

// ── THE SPELL BOOK: where each ability sits on its wheel (outside battle) ──
// One wheel per category, a sector per element. Tap an ability (on the wheel or in the list), then a
// sector of the same wheel to move it there; one already there swaps into its old place. Banned
// sectors take nothing. Saved per profile and wizard (spellbookSet); the AI keeps the default.
// Explore opens it for your own wizard with `own` = {cfg, lo, owner, onSave(lo|null)}: that one wizard
// only, kept in the Explore save instead of the profile.
const sb = { key: null, lo: null, sel: null, own: null };
const SB_CATS = ['damage', 'protect', 'dispel'];
function sbOwner() {
  return spellbookOwner(hasProfiles() && Profiles.active() ? Profiles.active().id : null);
}
function sbItems(cfg) {
  return loadoutItems(cfg).map(it => {
    if (it.sp) return Object.assign(it, { name: sigName(it.sp), icon: sigIcon(it.sp), elem: it.sp.el.elem });
    if (it.id === 'skin') {
      const sk = Object.assign({}, SKIN_DEFAULT, cfg.skin || {});
      return Object.assign(it, { name: sk.name, icon: sk.icon, col: sk.col, skin: sk });
    }
    return Object.assign(it, { name: 'Cleanse Self', icon: '✨', col: '#e8d8a0' });
  });
}
function openSpellbook(key, own) {
  const keys = Object.keys(CHAR_DEFS);
  sb.own = own || null;
  sb.key = own ? key : keys.includes(key) ? key : keys[0];
  sb.sel = null;
  sbLoad();
  const ov = document.getElementById('spellbook-overlay');
  ov.classList.toggle('own', !!own);
  ov.classList.add('show');
  renderSpellbook();
}
function sbCfg() {
  return sb.own ? sb.own.cfg : CHAR_DEFS[sb.key];
}
function sbLoad() {
  sb.lo = resolveLoadout(sbCfg(), sb.own ? sb.own.lo : spellbookGet(sbOwner(), sb.key));
}
function sbSave() {
  const def = resolveLoadout(sbCfg(), null);
  const same = Object.keys(def).every(k => def[k] === sb.lo[k]),
    lo = same ? null : Object.assign({}, sb.lo);
  if (sb.own) {
    sb.own.lo = lo;
    sb.own.onSave(lo);
  } else spellbookSet(sbOwner(), sb.key, lo);
}
function sbStep(d) {
  const keys = Object.keys(CHAR_DEFS);
  sb.key = keys[(keys.indexOf(sb.key) + d + keys.length) % keys.length];
  sb.sel = null;
  sbLoad();
  renderSpellbook();
}
function sbItemAt(items, cat, elem) {
  return items.find(it => it.cat === cat && sb.lo[it.id] === elem) || null;
}
function sbTap(cat, elem) {
  const cfg = sbCfg(),
    items = sbItems(cfg),
    here = sbItemAt(items, cat, elem),
    sel = sb.sel && items.find(it => it.id === sb.sel);
  if ((cfg.forbidden || []).includes(elem)) return;
  if (sel && sel.cat === cat && (!here || here.id !== sel.id)) {
    const from = sb.lo[sel.id];
    sb.lo[sel.id] = elem;
    if (here) sb.lo[here.id] = from; // swap places
    sb.sel = null;
    sbSave();
  } else sb.sel = here && (!sel || here.id !== sel.id) ? here.id : null;
  renderSpellbook();
}
function sbWheelSvg(cfg, cat, items) {
  const R0 = 26,
    R1 = 92,
    step = (Math.PI * 2) / ELEMENTS.length,
    pt = (r, a) => (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1),
    sel = sb.sel && items.find(it => it.id === sb.sel),
    aiming = sel && sel.cat === cat,
    ART = { skin: 'hide', cleanse: 'cleanse' };
  let html = WheelArt.back(R1),
    marks = '';
  ELEMENTS.forEach((el, i) => {
    const a0 = -Math.PI / 2 - step / 2 + i * step,
      a1 = a0 + step,
      am = (a0 + a1) / 2,
      banned = (cfg.forbidden || []).includes(el.id),
      it = banned ? null : sbItemAt(items, cat, el.id),
      unl = !banned && !it && !!cfg.known && !(cfg.known.elems || []).includes(el.id),
      col = it ? it.col || elemById(it.elem).col : el.col,
      cls =
        'sb-seg' +
        (banned ? ' off' : '') +
        (it ? ' item' : '') +
        (it && it.id === sb.sel ? ' sel' : '') +
        (aiming && !banned && !(it && it.id === sb.sel) ? ' target' : '');
    const d = `M${pt(R0, a0)} L${pt(R1, a0)} A${R1} ${R1} 0 0 1 ${pt(R1, a1)} L${pt(R0, a1)} A${R0} ${R0} 0 0 0 ${pt(R0, a0)} Z`;
    const tip = banned
      ? el.name + ': banned'
      : it
        ? it.name + ' (in the ' + el.name + ' slot)'
        : 'Plain ' + el.name + ' ' + ELEM_CATS[cat].verb + (unl ? ' (not learnt yet)' : '');
    html +=
      `<path class="${cls}" d="${d}" data-cat="${cat}" data-elem="${el.id}" ` +
      `style="fill:${banned ? '#1c1a26' : WheelArt.grad(col, R1)};fill-opacity:${banned ? 0.75 : it ? 0.95 : unl ? 0.2 : 0.42}"><title>${tip}</title></path>`;
    const ix = 70 * Math.cos(am),
      iy = 70 * Math.sin(am),
      nx = (45 * Math.cos(am)).toFixed(1),
      ny = (45 * Math.sin(am)).toFixed(1);
    marks += WheelArt.icon(
      banned ? 'banned' : it ? ART[it.id] || it.elem : unl ? 'unlearnt' : el.id,
      ix,
      iy,
      17,
      {
        col: banned ? '#ff6677' : unl ? '#9a94a8' : '#fff4d6',
        img: it && it.sp && WheelArt.abilityImg(it.id),
        star: !!(it && it.sp),
        dim: banned
      }
    );
    const nm = it ? it.name.split(' ')[0] : el.name; // an ability shows its own name; hover says whose slot it took
    marks += `<text class="sb-elname${it ? ' item' : ''}" style="font-size:${nm.length > 7 ? 5.5 : 7}px" x="${nx}" y="${ny}">${nm}</text>`;
  });
  html +=
    WheelArt.lines([[R0, R1]], ELEMENTS.length) +
    marks +
    WheelArt.rim(R1, ELEMENTS.length, { band: 10 }) +
    WheelArt.hub(R0 - 3) +
    WheelArt.icon(cat, 0, 0, 22, { col: '#f0cc6a' });
  return `<svg class="sb-wheel" viewBox="-106 -106 212 212">${html}</svg>`;
}
// a WheelArt icon inline in HTML (chips, headings), with the signature star if asked
function sbIco(id, star, img) {
  WheelArt.install();
  if (img) return `<img class="sb-inline sb-inline-img" src="${img}" alt="">`;
  return (
    `<svg class="sb-inline" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${id}"/></svg>` +
    (star
      ? `<svg class="sb-inline sb-inline-star" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-star"/></svg>`
      : '')
  );
}
function renderSpellbook() {
  const cfg = sbCfg(),
    items = sbItems(cfg),
    sel = sb.sel && items.find(it => it.id === sb.sel),
    prof = hasProfiles() && Profiles.active();
  document.getElementById('sb-face').src =
    sb.own && cfg.face ? cfg.face : 'portraits/small/' + sb.key + '.jpg';
  const nm = document.getElementById('sb-name');
  nm.textContent = cfg.name;
  nm.style.color = cfg.col || '#f0cc6a';
  document.getElementById('sb-owner').textContent = sb.own
    ? sb.own.owner
    : prof
      ? prof.name + "'s spell book"
      : 'Guest spell book (make a profile to keep your own)';
  document.getElementById('sb-wheels').innerHTML = SB_CATS.map(cat => {
    const list = items.filter(it => it.cat === cat);
    return (
      `<div class="sb-cat"><div class="sb-cat-title">${sbIco(cat)} ${ELEM_CATS[cat].name}</div>` +
      sbWheelSvg(cfg, cat, items) +
      `<div class="sb-chips">` +
      (list.length
        ? list
            .map(
              it =>
                `<button class="sb-chip${it.id === sb.sel ? ' sel' : ''}" data-id="${it.id}" type="button">` +
                `${sbIco(it.id === 'skin' ? 'hide' : it.id === 'cleanse' ? 'cleanse' : it.elem, !!it.sp, it.sp && WheelArt.abilityImg(it.id))} ${it.name}<small>${elemById(sb.lo[it.id]) ? 'in ' + elemById(sb.lo[it.id]).name : 'no slot'}${sbUnlearnt(cfg, it) ? ' · not learnt yet' : ''}</small></button>`
            )
            .join('')
        : '<span class="sb-none">No abilities on this wheel</span>') +
      `</div></div>`
    );
  }).join('');
  const lostName = it => {
    const e = elemById(sb.lo[it.id]);
    return e ? e.name : '?';
  };
  document.getElementById('sb-help').innerHTML = sel
    ? `<b>${sbIco(sel.id === 'skin' ? 'hide' : sel.id === 'cleanse' ? 'cleanse' : sel.elem)} ${sel.name}</b>` +
      (sel.elem ? ` is a ${elemById(sel.elem).name} spell wherever it sits.` : '.') +
      ` It's in the ${lostName(sel)} slot, so you can't cast a plain ${lostName(sel)} ${ELEM_CATS[sel.cat].verb.toLowerCase()}.` +
      ` <b>Tap another sector of the ${ELEM_CATS[sel.cat].name} wheel</b> to move it there (an ability there swaps places).`
    : "Every ability takes a sector of its wheel, and that element's plain spell gives way to it. <b>Tap an ability</b>, then a sector of the same wheel to move it. Banned sectors (⛔) take nothing. Seal Ward has no sector: while your ward is unsealed, its own element's sector seals it.";
}
// a made wizard's hide or Cleanse it hasn't learnt yet (it still takes its sector, ready for when it does)
function sbUnlearnt(cfg, it) {
  const k = cfg.known;
  if (!k) return false;
  if (it.id === 'skin') return !k.skin;
  if (it.id === 'cleanse') return !(k.cats || []).includes('dispel') || !knowsGlyphs(k, GLYPH_SETS.dispel);
  return false;
}
function closeSpellbook() {
  document.getElementById('spellbook-overlay').classList.remove('show');
}
function sbReset() {
  if (sb.own) {
    sb.own.lo = null;
    sb.own.onSave(null);
  } else spellbookSet(sbOwner(), sb.key, null);
  sb.sel = null;
  sbLoad();
  renderSpellbook();
}
function wireSpellbook() {
  const ov = document.getElementById('spellbook-overlay');
  ov.addEventListener('click', e => {
    const seg = e.target.closest('.sb-seg');
    if (seg) return sbTap(seg.dataset.cat, seg.dataset.elem);
    const chip = e.target.closest('.sb-chip');
    if (chip) {
      sb.sel = sb.sel === chip.dataset.id ? null : chip.dataset.id;
      return renderSpellbook();
    }
  });
  document.getElementById('sb-prev').addEventListener('click', () => sbStep(-1));
  document.getElementById('sb-next').addEventListener('click', () => sbStep(1));
  document.getElementById('sb-reset').addEventListener('click', sbReset);
  document.getElementById('sb-done').addEventListener('click', closeSpellbook);
}

// ── BUTTON WIRING ──────────────────────────────────────────
function showWizardDetail(key) {
  const cfg = CHAR_DEFS[key] || {};
  const col = cfg.col || '#f0cc6a';
  const portrait = document.getElementById('wd-portrait');
  portrait.style.display = '';
  portrait.src = 'portraits/medium/' + key + '.jpg';
  const nameEl = document.getElementById('wd-name');
  nameEl.textContent = cfg.name || key.toUpperCase();
  nameEl.style.color = col;
  document.getElementById('wd-epithet').textContent = cfg.title || '';
  document.getElementById('wd-stats').innerHTML = elemCharStats(cfg)
    .map(
      ([l, r]) =>
        `<div class="cstat"><span class="cstat-l">${l}</span><span class="cstat-r">${r}</span></div>`
    )
    .join('');
  document.getElementById('wd-flavour').textContent = CHAR_FLAVOUR[key] || '';
  const chooseBtn = document.getElementById('wd-choose');
  chooseBtn.style.borderColor = col;
  chooseBtn.style.color = col;
  chooseBtn.dataset.key = key;
  document.getElementById('wizard-detail').classList.add('active');
}

function pickCharacter(key) {
  if (trainingMode) {
    if (trainingPickPhase === 'p1') {
      p1Key = key;
      p1Cfg = CHAR_DEFS[key];
      document.getElementById('tp-p1-portrait').src = 'portraits/small/' + key + '.jpg';
      document.getElementById('tp-p1-name').textContent = p1Cfg.name;
    } else if (trainingPickPhase === 'p2') {
      p2Key = key;
      p2Cfg = CHAR_DEFS[key];
      document.getElementById('tp-p2-portrait').src = 'portraits/small/' + key + '.jpg';
      document.getElementById('tp-p2-name').textContent = p2Cfg.name;
    }
    trainingPickPhase = null;
    document.getElementById('char-player-label').style.display = 'none';
    showScreen('training-screen');
    return;
  }
  if (encounterPending && !multiMode) {
    encounterPending = false;
    document.getElementById('char-player-label').style.display = 'none';
    multiMode = true;
    startEncounter(key);
    return;
  }
  if (multiMode) {
    multiPicks.push(key);
    fillRandomAISeats();
    if (multiPicks.length < multiSetup.n) {
      labelMultiPick();
      return;
    }
    document.getElementById('char-player-label').style.display = 'none';
    startMultiBattle();
    return;
  }
  if (twoPlayerMode) {
    if (twoPlayerPhase === 1) {
      p1Key = key;
      p1Cfg = CHAR_DEFS[key];
      twoPlayerPhase = 2;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p2') + ': Choose Your Wizard';
      lbl.style.display = '';
      return;
    } else {
      p2Key = key;
      p2Cfg = CHAR_DEFS[key];
      twoPlayerPhase = 1;
      document.getElementById('char-player-label').style.display = 'none';
      startTwoPlayerMatch();
      return;
    }
  }
  p1Key = key;
  p1Cfg = CHAR_DEFS[key];
  // Arcade: 4 random non-boss opponents, then 4 fixed bosses in order
  const pool = Object.keys(CHAR_DEFS).filter(k => k !== key && !ARCADE_BOSSES.includes(k));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(_rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const earlyFoes = pool.slice(0, 4);
  const bossList = ARCADE_BOSSES.filter(k => k !== key);
  tournamentQueue = [...earlyFoes, ...bossList];
  tournamentIndex = 0;
  if (hasProfiles()) Profiles.arcadeRun(Profiles.seats.p1);
  p2Key = tournamentQueue[0];
  p2Cfg = CHAR_DEFS[p2Key];
  showBracket(false);
}

// ── 2 PLAYER MATCH FLOW ────────────────────────────────────
function startTwoPlayerMatch() {
  matchRound = 0;
  p1MatchWins = 0;
  p2MatchWins = 0;
  tournamentQueue = [];
  startNextTwoPlayerRound();
}

function startNextTwoPlayerRound() {
  matchRound++;
  startTwoPlayerBattle();
}

function startTwoPlayerBattle() {
  document.getElementById('btn-training-menu').style.display = 'none';
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name + ' (P1)';
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name + ' (P2)';
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  newState();
  gs.myTurn = false;
  gs.busy = true;
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
  setTimeout(beginPickPhase, 200);
}

function showHandoffOverlay(toPlayer, callback) {
  const cfg = seatCfg(toPlayer);
  const num = PLAYERS.indexOf(toPlayer) + 1;
  document.getElementById('handoff-player-num').textContent = playerLabel(toPlayer);
  document.getElementById('handoff-char-name').textContent = cfg.name.toUpperCase();
  const portrait = document.getElementById('handoff-portrait');
  portrait.src = 'portraits/small/' + seatKey(toPlayer) + '.jpg';
  portrait.style.borderColor = cfg.col;
  const p1s = '★'.repeat(Math.min(2, p1MatchWins)) + '☆'.repeat(Math.max(0, 2 - p1MatchWins));
  const p2s = '★'.repeat(Math.min(2, p2MatchWins)) + '☆'.repeat(Math.max(0, 2 - p2MatchWins));
  const team = multiMode && seatSetup && seatSetup.find(st => st.who === toPlayer).team;
  document.getElementById('handoff-match-info').textContent = multiMode
    ? 'Round ' + gs.round + (team ? '  ·  Team ' + team : '')
    : 'Match Round ' + matchRound + ' of 3  ·  P1 ' + p1s + '  vs  P2 ' + p2s;
  const overlay = document.getElementById('handoff-overlay');
  const btn = document.getElementById('handoff-btn');
  btn.onclick = null;
  overlay.classList.add('active');
  btn.onclick = () => {
    overlay.classList.remove('active');
    if (callback) callback();
  };
}

function startNextBattle() {
  document.getElementById('btn-training-menu').style.display = 'none';
  p2Cfg = CHAR_DEFS[p2Key];
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name;
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name;
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  // Show fight progress in HUD
  const fightLbl = document.getElementById('fightlbl');
  if (fightLbl) {
    if (tournamentQueue.length > 1)
      fightLbl.textContent = 'Fight ' + (tournamentIndex + 1) + ' / ' + tournamentQueue.length;
    else fightLbl.textContent = '';
  }
  newState();
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
}

function startTrainingBattle() {
  tournamentQueue = [];
  tournamentIndex = 0;
  twoPlayerMode = false;
  loadSprites();
  updateActionBar(p1Cfg);
  document.getElementById('p1name').textContent = p1Cfg.name;
  document.getElementById('p1-portrait').style.visibility = '';
  document.getElementById('p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
  const p2hud = document.querySelector('.phud-p2');
  p2hud.style.visibility = '';
  document.getElementById('p2name').textContent = p2Cfg.name;
  document.getElementById('p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
  const fightLbl = document.getElementById('fightlbl');
  if (fightLbl) fightLbl.textContent = 'Training';
  document.getElementById('btn-training-menu').style.display = 'block';
  newState();
  gameEnded = false;
  battleRunning = true;
  lastFrameTime = 0;
  resizeBC();
  showScreen('battle-screen');
  startBattleLoop();
}

// ── BALANCE SIMULATOR ──────────────────────────────────────
// Used by tools/balance.html: AI vs AI duels on the real rules, resolved instantly.
// Returns {winner:'p1'|'p2'|'draw'|'timeout', rounds, hp:{p1,p2}, picks:{p1:{key:count},p2:{…}}}
// where pick keys are a signature spell id, or 'damage' / 'protect' / 'dispel' / 'cleanse' / 'seal' / 'meditate' / 'pass'.
const SIM_MAX_ROUNDS = 60;
// The tool page reads the game through an iframe, where only function declarations are visible
function simInfo() {
  return {
    options: GAME_OPTIONS,
    suddenDeath: SUDDEN_DEATH,
    chars: CHAR_DEFS,
    maxRounds: SIM_MAX_ROUNDS,
    wardTake: ELEM_WARD_TAKE,
    bounty: ELEM_KO_BOUNTY,
    phase: PHASE,
    setGangAware: v => {
      GANG_AWARE_AI = v;
    },
    wardRules: { ...WARD_RULES },
    wardAiHp: WARD_BOOST_AI_HP,
    wardLayerAi: WARD_LAYER_AI,
    wardSealAi: WARD_SEAL_AI,
    wardSealAiHp: WARD_SEAL_AI_HP,
    sealCost: SEAL.cost,
    setWardRules: o => {
      const r = { ...o };
      if (r.aiHp != null) WARD_BOOST_AI_HP = r.aiHp;
      if (r.layerAi != null) WARD_LAYER_AI = r.layerAi;
      if (r.sealAi != null) WARD_SEAL_AI = r.sealAi;
      if (r.sealAiHp != null) WARD_SEAL_AI_HP = r.sealAiHp;
      if (r.sealCost != null) SEAL.cost = r.sealCost;
      // Character tweaks for this run only: undo the last run's first
      (simInfo.undo || []).forEach(([k, f, v]) => {
        if (v === undefined) delete CHAR_DEFS[k][f];
        else CHAR_DEFS[k][f] = v;
      });
      simInfo.undo = [];
      if (r.charMods)
        Object.entries(r.charMods).forEach(([k, m]) =>
          Object.entries(m).forEach(([f, v]) => {
            simInfo.undo.push([k, f, CHAR_DEFS[k][f]]);
            CHAR_DEFS[k][f] = v;
          })
        );
      ['aiHp', 'layerAi', 'sealAi', 'sealAiHp', 'sealCost', 'charMods'].forEach(k => delete r[k]);
      Object.assign(WARD_RULES, r);
    }
  };
}
function simMatch(k1, k2, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  p1Key = k1;
  p1Cfg = CHAR_DEFS[k1];
  p2Key = k2;
  p2Cfg = CHAR_DEFS[k2];
  newState();
  if (!bW) {
    bW = 400;
    bH = 300;
  }
  battleRunning = true;
  gameEnded = false;
  const picks = { p1: {}, p2: {} };
  while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
    PLAYERS.forEach(w => {
      const a = elemAIChoose(w);
      gs.pending[w] = a;
      const key =
        a.act ||
        (a.skin ? 'skin' : null) ||
        a.sig ||
        (a.self ? (a.cat === 'protect' ? 'seal' : 'cleanse') : a.cat);
      picks[w][key] = (picks[w][key] || 0) + 1;
    });
    resolveSimRound();
    gs.parts = [];
    gs.floats = [];
    gs.beams = [];
    gs.manaBurnFires = [];
    gs.shadowCircles = [];
    gs.darkRituals = [];
    gs.wardUnravels = [];
    gs.siphons = [];
    gs.fireballs = [];
    gs.explosions = [];
    gs.iceCrystals = [];
    gs.iceShards = [];
    gs.boulders = [];
    gs.storms = [];
    gs.elemFx = [];
    gs.tideFx = [];
    gs.counterArcs = [];
    gs.quake = null;
  }
  const out = {
    winner: simOutcome || 'timeout',
    rounds: gs.round - 1,
    hp: { p1: gs.p1.hp, p2: gs.p2.hp },
    picks,
    wards: { p1: { ...gs.p1.wardStats }, p2: { ...gs.p2.wardStats } }
  };
  battleRunning = false;
  simMode = false;
  return out;
}

// Survival sim: one run for wizKey. Returns {cleared, won, rounds}: waves cleared, all of them, rounds played.
function simSurvival(wizKey, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  survival = { wizKey, human: false, wave: 0 };
  setupSeats(waveSeats(wizKey, 0, false));
  let rounds = 0;
  try {
    newState();
    if (!bW) {
      bW = 400;
      bH = 300;
    }
    battleRunning = true;
    gameEnded = false;
    for (;;) {
      while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
        activeSeats().forEach(w => {
          gs.pending[w] = elemAIChoose(w);
        });
        resolveSimRound();
        rounds++;
        gs.parts = [];
        gs.floats = [];
        gs.beams = [];
        gs.manaBurnFires = [];
        gs.shadowCircles = [];
        gs.darkRituals = [];
        gs.wardUnravels = [];
        gs.siphons = [];
        gs.fireballs = [];
        gs.explosions = [];
        gs.iceCrystals = [];
        gs.iceShards = [];
        gs.boulders = [];
        gs.storms = [];
        gs.elemFx = [];
        gs.tideFx = [];
        gs.counterArcs = [];
        gs.quake = null;
      }
      if (gs.waveCleared) {
        survivalBreather();
        nextWave();
        gameEnded = false;
        continue;
      }
      const won = simOutcome === 'A';
      return { cleared: won ? SURVIVAL_WAVES.length : survival.wave, won, rounds };
    }
  } finally {
    battleRunning = false;
    simMode = false;
    survival = null;
    setupSeats(null);
  }
}
// 3–4 seat version: seats [{key,team?}]. Returns the winning team ('p1'… for free-for-all), 'draw' or 'timeout'.
function simMatchN(seats, ai) {
  simMode = true;
  simOutcome = null;
  twoPlayerMode = false;
  trainingMode = false;
  aiDifficulty = ai || 'normal';
  setupSeats(seats);
  try {
    newState();
    if (!bW) {
      bW = 400;
      bH = 300;
    }
    battleRunning = true;
    gameEnded = false;
    const outRound = {};
    while (!gameEnded && gs.round <= SIM_MAX_ROUNDS) {
      activeSeats().forEach(w => {
        gs.pending[w] = elemAIChoose(w);
      });
      resolveSimRound();
      PLAYERS.forEach(w => {
        if (gs[w].out && outRound[w] == null) outRound[w] = gs.round - 1;
      });
      gs.parts = [];
      gs.floats = [];
      gs.beams = [];
      gs.manaBurnFires = [];
      gs.shadowCircles = [];
      gs.darkRituals = [];
      gs.wardUnravels = [];
      gs.siphons = [];
      gs.fireballs = [];
      gs.explosions = [];
      gs.iceCrystals = [];
      gs.iceShards = [];
      gs.boulders = [];
      gs.storms = [];
      gs.elemFx = [];
      gs.tideFx = [];
      gs.counterArcs = [];
      gs.quake = null;
    }
    return {
      winner: simOutcome || 'timeout',
      rounds: gs.round - 1,
      outRound,
      koBy: gs.koBy || {},
      hp: Object.fromEntries(PLAYERS.map(w => [w, gs[w].hp]))
    };
  } finally {
    battleRunning = false;
    simMode = false;
    setupSeats(null);
  }
}

// ── TUTORIAL ─────────────────────────────────────────────────────────────────
const CHAR_COLORS_TUT = {
  eldrin: '#4af0ff',
  mal: '#ff4a6e',
  sylvara: '#44cc88',
  aurelia: '#ffcc44',
  gnash: '#dd8822',
  cinder: '#ff6600',
  skadi: '#88ddff',
  zakkit: '#aaff44',
  mary: '#f0d8a0',
  mordant: '#9944cc',
  ponder: '#9988cc',
  durin: '#b08040',
  weizan: '#aabbee',
  gretch: '#55aa33',
  valdris: '#8899cc',
  mirel: '#cc88ff',
  thessaly: '#ffdd88',
  korvath: '#cc6622',
  fizzwick: '#99cc44',
  nyxara: '#6633aa',
  daveron: '#b8283c',
  frederick: '#8a4dff',
  nerissa: '#2ec4d6'
};
const CHAR_NAMES_TUT = {
  eldrin: 'Eldrin',
  mal: 'Malachar',
  sylvara: 'Sylvara',
  aurelia: 'Aurelia',
  gnash: 'Gnash',
  cinder: 'Cinder',
  skadi: 'Skadi',
  zakkit: 'Zakkit',
  mary: 'Mary',
  mordant: 'Mordant',
  ponder: 'Ponder',
  durin: 'Durin',
  weizan: 'Weizan',
  gretch: 'Gretch',
  valdris: 'Valdris',
  mirel: 'Mirel',
  thessaly: 'Thessaly',
  korvath: 'Korvath',
  fizzwick: 'Fizzwick',
  nyxara: 'Nyxara',
  daveron: 'Daveron',
  frederick: 'Frederick',
  nerissa: 'Nerissa'
};
const CHAR_KEYS_TUT = [
  'eldrin',
  'mal',
  'sylvara',
  'aurelia',
  'gnash',
  'cinder',
  'skadi',
  'zakkit',
  'mary',
  'mordant',
  'ponder',
  'durin',
  'weizan',
  'gretch',
  'valdris',
  'mirel',
  'thessaly',
  'korvath',
  'fizzwick',
  'nyxara',
  'daveron',
  'frederick',
  'nerissa'
];

// Character guides describe each spell's effect and wheel sector rather than exact numbers,
// which live in characters.json and are shown on the wheel itself.
const TUTORIAL_TOPICS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'health-mana', label: 'Health & Mana' },
  { id: 'triangle', label: 'Strike · Ward · Dispel' },
  { id: 'wheel', label: 'The Wheel' },
  { id: 'enchant', label: 'Buffs & Curses' },
  { id: 'alphabet', label: 'The Alphabet' },
  { id: 'watching', label: 'Casting Rituals' },
  { id: 'difficulty', label: 'Difficulty' }
];

const TUTORIAL_CONVOS = {
  welcome: [
    {
      key: 'eldrin',
      text: 'Greetings, young mage. Welcome to the arena of wizards — a place where reading your rival matters as much as raw power.'
    },
    {
      key: 'sylvara',
      text: 'Every round, each wizard chooses a spell in secret. When everyone has chosen, the spells are revealed together — like turning over cards — and then they all play out.'
    },
    {
      key: 'ponder',
      text: "Use the topics above to learn how it works, then tap any portrait below to hear that wizard explain their own spells. I'm Ponder — come find me!"
    },
    { key: 'eldrin', text: 'Learn the rules, then learn your rivals. We are all here to help.' }
  ],
  'health-mana': [
    {
      key: 'eldrin',
      text: 'Every wizard has Health and Mana. When your HP reaches zero, the duel is over. HP differs between wizards — Gnash and Durin are hardy, Malachar and Fizzwick are fragile.'
    },
    {
      key: 'sylvara',
      text: 'Everyone starts with the same mana and gains more at the end of every round. There are no free attacks — every spell costs something.'
    },
    {
      key: 'skadi',
      text: "Short of mana? 🧘 Meditate instead of casting: you gain 3 extra mana that round. But you cast nothing, so if your rival strikes, it lands. You can't meditate two rounds in a row."
    },
    {
      key: 'ponder',
      text: 'Even the cheapest spell costs only a little, so you can always do something. The question is whether to spend big now or save for a stronger cast next round.'
    },
    {
      key: 'sylvara',
      text: "Watch your rival's mana bar! If they can't afford a big ward, they won't cast one. Reading their mana is half the game."
    }
  ],
  triangle: [
    {
      key: 'eldrin',
      text: 'There are three kinds of spell: ⚔️ Damage, 🛡️ Protection and ✨ Dispel. They work like rock, paper, scissors.'
    },
    {
      key: 'eldrin',
      text: "Protection beats Damage: a ward soaks up strikes, and it's raised before any damage lands — even in the same round. Strike into a ward and you've wasted your mana."
    },
    {
      key: 'ponder',
      text: 'Dispel beats Protection: dispels are cheap and tear through wards. Your rival spends a lot of mana on a ward, you break it for a little.'
    },
    {
      key: 'sylvara',
      text: "And Damage beats Dispel: if you dispel and your rival simply strikes, you've spent your round on nothing and taken the hit. Damage is also the surest way to win."
    },
    {
      key: 'eldrin',
      text: 'Each round resolves in that order — every Protection first, then every Dispel, then every Damage. So the trick is guessing what your rival will choose.'
    },
    {
      key: 'mal',
      text: 'With three or four of us, whoever deals the most damage to a wizard in the round they fall claims a bounty: HP and mana. Gang up on someone if you like — but your ally wants that kill as much as you do.'
    },
    {
      key: 'gnash',
      text: "Duel drag on too long? Normally it ends in a draw at the round limit. Pick SUDDEN DEATH in Options instead: from round 30 — round 20 with three or four of us — every round hits harder and brings more mana. Wards don't grow. Somebody falls soon."
    },
    {
      key: 'ponder',
      text: "Think they're all coming for you? Tap 🌀 Phase. Everything aimed at you that round misses, and you soak up the mana they spent on it. Catch two or more spells and your next spell is free — any ring! Guess wrong and you've lost your turn and 4 mana. Not in an Encounter, though: no hiding from soldiers."
    },
    {
      key: 'durin',
      text: "Fancy a fight that isn't a wizard? 🗡 Encounter, in the Duel menu, is Survival: ten waves of soldiers and archers, each harder than the last, and you alone. They cast nothing: every round they Attack, Guard or Grapple, so your wards won't stop a single blow. Keep Steelhide up, Guard the swordsmen, and strike the archers first: they're fragile, but their arrows fly straight past a Guard. Between waves you catch your breath: some HP and mana back, and your curses gone. How far can you get?"
    }
  ],
  wheel: [
    {
      key: 'ponder',
      text: 'Pick a category and a wheel appears. It has eight elements — Fire, Air, Lightning, Arcane, Water, Earth, Ice and Dark — and three rings. Each sits across the wheel from its opposite. In the middle sits a plain action anyone can take, wizard or not: Attack on the Damage wheel, Guard on Protection, Grapple on Dispel. They cost nothing.'
    },
    {
      key: 'ponder',
      text: "Tap closer to the edge for a stronger spell. The inner ring is cheap and weak, the outer ring is costly and powerful, and it's a longer casting ritual too. With more than one rival, an outer-ring strike hits every one of them."
    },
    {
      key: 'skadi',
      text: "The element matters. A ward resists every element but its opposite, across the wheel — Fire and Water, Air and Earth, Lightning and Ice, Arcane and Dark. Its opposite unravels it, and a dispel of the opposite does double. So ward in an element whose opposite your rival can't cast: some wizards are barred from whole elements."
    },
    {
      key: 'zakkit',
      text: "Every element carries an extra effect, yes-yes! Lightning burns your rival's mana, even through a ward. Air gusts right over skeletons and totems, and an Air ward may blow a spell aside. Water drenches them — the next Lightning bites harder, the next Fire fizzles — and a Water ward ebbs and flows instead of wearing away. Earth is plain magic: a conjured rock is still a spell. Zakkit hates rocks anyway."
    },
    {
      key: 'skadi',
      text: "The rest need a strong hit — middle ring or more — that reaches them. Ice frostbites: if they pick Damage next round, it's a coin flip whether it freezes and is lost. Dark fills them with dread: the same, for Protection."
    },
    {
      key: 'cinder',
      text: 'Fire sets them burning for a couple of rounds. Arcane unweaves their enchantments — a round off their newest buff, or off every buff from the outer ring. A buff with no timer frays instead, and unravels if it frays twice. Burns, frostbite and dread are curses: Cleanse Self clears them, the worst first.'
    },
    {
      key: 'eldrin',
      text: 'Summoned minions — skeletons, graveguard, a totem, a shark — are bodies on the field. Their master orders them each round, free: on guard they stand in front of him and take hits for him; on the attack they strike but shield no one. You can aim a strike, an Attack or a Grapple at one of them instead of their master.'
    },
    {
      key: 'eldrin',
      text: "A ward, in any element, stops magic, not blows: a fist, a blade or a skeleton's sword walks straight through it. Against blows, cast Steelhide. It soaks them until it's used up, for 1 mana a round, so save it for fighters and claws."
    },
    {
      key: 'weizan',
      text: 'Or Guard, in the middle of the Protection wheel. For one round you block blows and counter an Attack, though a Grapple gets through.'
    },
    {
      key: 'durin',
      text: 'A ward lasts until it runs out. It wears a little every round, and strikes, dispels and burns wear it more. Cast a new element over it for a second layer: while two stand, strikes wear it half as much.'
    },
    {
      key: 'eldrin',
      text: "Cast your ward's element again and it seals instead: a sealed ward stops wearing, and a dispel only breaks the seal. Once it's sealed, the same cast tops it up."
    },
    {
      key: 'mary',
      text: 'In a team duel, your wards, buffs and heals can go on a team-mate instead — after the ritual you choose who to protect. Summoned minions always serve whoever summoned them, though.'
    },
    {
      key: 'sylvara',
      text: "Every wizard has abilities of their own, and some everyone shares, like Steelhide and Cleanse. Each takes a sector of its wheel, outlined in gold, in place of that element's plain spell. Choose which in your 📖 spell book, outside a duel."
    }
  ],
  enchant: [
    {
      key: 'mary',
      text: 'Some wizards cast enchantments. Buffs — like Regen, War Paint or a skeleton servant — sit on the Protection wheel and last a while.'
    },
    {
      key: 'mordant',
      text: "Curses — like Silence, Plague or Agony — sit on the Dispel wheel. As well as their hex, every curse wears at the target's ward a little, like a weak dispel."
    },
    {
      key: 'ponder',
      text: 'Most buffs have no timer: they last until a Dispel strips them. The ones that pay out every round, and the short bursts, show their rounds left. A Dispel against a rival with no ward strips their newest buff — or all of them, from the outer ring. If they have a ward, the dispel hits the ward instead. Wards protect your buffs!'
    },
    {
      key: 'mary',
      text: "Cursed? Open the Dispel wheel and tap ✨ Cleanse, in the sector your spell book gave it: the inner ring clears 1 curse, the middle 2, the outer all of them, at that ring's Dispel cost. It always clears the worst first."
    },
    {
      key: 'sylvara',
      text: "Locks — like my Entangle or Skadi's Ice Lance — stop you choosing one category next round. They can't land two rounds in a row, so you'll always get a turn free."
    }
  ],
  alphabet: [
    {
      key: 'sylvara',
      text: 'Every casting ritual uses symbols from the Arcane Alphabet — twelve sacred glyphs that form the language of magic itself.'
    },
    {
      key: 'ponder',
      text: "The twelve glyphs are: ϟ Δ ∇ Ψ Ω ∞ ☽ ✸ ⊕ ⊗ θ Φ. Each element's ritual draws upon four of them."
    },
    {
      key: 'sylvara',
      text: 'Fire uses ϟ Δ ⊕ Ω, Air uses Δ ϟ ✸ Φ, Lightning uses Ψ ∇ ⊗ ✸, Water uses ∇ ∞ Ω Φ, Ice uses θ Φ ☽ ∞, Earth uses Δ ∇ Ψ ⊕, and Dark uses ☽ ⊗ ∇ Ω. The symbols have meaning — they are not random.'
    },
    {
      key: 'ponder',
      text: 'Arcane is special — it shares a glyph with the other elements, because Arcane is the force beneath all magic. That makes it the hardest set to memorise!'
    },
    {
      key: 'sylvara',
      text: 'Dispel also draws one glyph from each element: ∞, ⊕, ∇ and θ. A universal unbinding built from universal symbols.'
    }
  ],
  watching: [
    {
      key: 'ponder',
      text: 'Every spell needs a casting ritual. You get five seconds to watch the glyphs appear, then five seconds to tap them back in the same order.'
    },
    {
      key: 'sylvara',
      text: 'Ignore the faint noise glyphs. Your sequence glows brightly, with a small number showing its order.'
    },
    {
      key: 'ponder',
      text: 'The ring you chose sets the length: two glyphs on the inner ring, three on the middle, four on the outer. Bigger magic, harder ritual. Slip after tapping enough glyphs for a smaller ring and the spell still goes off at that ring.'
    },
    {
      key: 'eldrin',
      text: 'Wards use a different ritual: match the pairs of tiles after studying them face-up. On Normal and Hard there are more pairs and an odd rune with no partner (turning it is a mistake), and a shorter look at them. If it breaks after you have matched enough pairs for a smaller ring, the ward still goes up at that ring. Get the ritual wrong and the spell fizzles, costing you a little mana.'
    },
    {
      key: 'sylvara',
      text: "Your rival can't see your ritual — only the spell you chose, when the cards are revealed."
    }
  ],
  difficulty: [
    {
      key: 'ponder',
      text: 'Difficulty changes how the rituals behave. On Easy, each element always uses the same glyphs in the same order, so you can learn them by heart.'
    },
    {
      key: 'ponder',
      text: "On Easy and Normal, glyphs that don't belong to the spell are greyed out on the keyboard. On Normal the order is random every cast."
    },
    {
      key: 'ponder',
      text: 'On Hard, all twelve glyphs are active and the rituals are longer: four glyphs on the inner ring, five on the middle, seven on the outer, like remembering a telephone number. They come in groups with a pause between, and you get more time to watch and to tap.'
    },
    {
      key: 'ponder',
      text: "Listen as well as look: say the glyphs' names in your head. Good luck!"
    }
  ],
  eldrin: [
    {
      key: 'eldrin',
      text: 'I am Eldrin — the Stalwart. My Shield is the strongest ward of all. Endurance is my philosophy: I make you spend, and spend, until you have nothing left.'
    },
    {
      key: 'eldrin',
      text: 'My Shield takes the Arcane sector of my Protection wheel — a far larger ward than most wizards can raise.'
    },
    {
      key: 'eldrin',
      text: "Counter, in the Lightning sector, punishes anyone who strikes me, until it's dispelled. Ward, in the Ice sector, braces my Shield for a few rounds, so it stops wearing away. It makes me immune to curses too, and the next dispel thrown at me only breaks the Ward — my Shield stays up."
    },
    {
      key: 'eldrin',
      text: 'Dispels are my weakness. Keep a ward between your buffs and their unbinding, and I am very hard to wear down.'
    }
  ],
  mal: [
    {
      key: 'mal',
      text: 'Pain is power. Empower, in the Fire sector of my Protection wheel, makes my next strike hit far harder. Cast it, then make them pay.'
    },
    {
      key: 'mal',
      text: 'Blood Pact, in the Dark sector, costs no mana — only my blood. I trade health for mana instantly. Reckless? No. Efficient.'
    },
    {
      key: 'mal',
      text: 'Drain is my Dark strike. It heals me for part of the damage that gets through. Empower it and I take their health to keep my own.'
    },
    {
      key: 'mal',
      text: 'I have little HP, so I cannot trade hits carelessly. Strike first, strike hard, and never let up.'
    }
  ],
  sylvara: [
    {
      key: 'sylvara',
      text: "Hello! I'm Sylvara. I prefer patience and control over brute force — nature always wins in the end."
    },
    {
      key: 'sylvara',
      text: "Regen, in the Earth sector of my Protection wheel, heals me a little every round for several rounds. It's a buff, so keep a ward up to stop it being dispelled."
    },
    {
      key: 'sylvara',
      text: "Entangle sits on my Dispel wheel. It's a curse with a good chance to stop my rival choosing Damage next round — and like every curse, it wears at their ward too."
    },
    {
      key: 'sylvara',
      text: "Vine Whip sits in my Earth sector, but it's no spell once it lands — a real lash of vines, so a Guard stops it, not a ward, and the vines keep squeezing for a few rounds afterwards."
    }
  ],
  aurelia: [
    {
      key: 'aurelia',
      text: 'I see three moves ahead. Foresight, in the Lightning sector of my Protection wheel, makes the next hits against me do nothing at all — strikes, lingering burns and poisons, even minions. Two of them, or three from the outer ring.'
    },
    {
      key: 'aurelia',
      text: 'Time Drain is an Arcane curse on my Dispel wheel. My rival gains less mana each round for a while — and less from Meditate too. Stolen resources compound.'
    },
    {
      key: 'aurelia',
      text: 'Rewind takes my Arcane ward sector. It raises a ward and also gives back the HP I lost last round — the past undone, and the future guarded.'
    },
    {
      key: 'aurelia',
      text: 'I have already foreseen how this duel ends. I need only wait for you to arrive at the conclusion I have prepared.'
    }
  ],
  gnash: [
    {
      key: 'gnash',
      text: 'GNASH NOT WIZARD. Gnash warrior-mage! Gnash has lots of HP and very effective fists.'
    },
    {
      key: 'gnash',
      text: 'War Paint, Earth sector of Protection wheel — Gnash takes less damage, until someone dispels it. Frenzy, Fire sector — Gnash hits much harder for two rounds, but it hurts Gnash too.'
    },
    {
      key: 'gnash',
      text: "Savage Charge is Gnash's Earth strike — but it's Gnash, not magic, that hits you. Wards don't stop Gnash. Big smash, and it burns their mana. Magic tricks? HAH."
    },
    { key: 'gnash', text: 'Little mage thinks Gnash simple? Gnash simple but Gnash EFFECTIVE.' }
  ],
  cinder: [
    { key: 'cinder', text: 'You thought the heat would break me? I am the heat. I hit hard and I hit fast.' },
    {
      key: 'cinder',
      text: 'Fireball is my Fire strike — the damage is random. Sometimes barely a singe, sometimes the arena goes up. Never bet against fire.'
    },
    {
      key: 'cinder',
      text: 'Flame Shield is my Fire ward. Anyone who strikes it gets burned. You want to throw punches at me? Go ahead.'
    },
    {
      key: 'cinder',
      text: "Candle is a Fire curse on my Dispel wheel. While it burns, my rival takes fire damage whenever they raise a ward or meditate. Suddenly the safe moves aren't safe."
    }
  ],
  skadi: [
    { key: 'skadi', text: 'Patience. The cold does not rush. I let the fight come to me.' },
    {
      key: 'skadi',
      text: "Ice Lance is my Ice strike — strong enough to chill whoever it reaches, so they can't strike back next round."
    },
    {
      key: 'skadi',
      text: 'Frost Armor, in the Ice sector of my Protection wheel, cuts the damage I take and hurts anyone who strikes me.'
    },
    {
      key: 'skadi',
      text: 'Blizzard is my Ice curse. Damage every round and a steady drain on their mana. By the end they have no mana and no hope.'
    }
  ],
  zakkit: [
    {
      key: 'zakkit',
      text: 'Zakkit won before you cast-cast your first spell, yes-yes! You just did not know it.'
    },
    {
      key: 'zakkit',
      text: 'Warp-Charge, in the Lightning sector of my Protection wheel, fills my next Lightning strike with warp-power. Much-much more power!'
    },
    {
      key: 'zakkit',
      text: 'Warp Lightning is my Lightning strike. It burns mana like all lightning, and it may leap-jump for extra damage. Green and crackly, yes!'
    },
    {
      key: 'zakkit',
      text: "Warpstone Curse is my Lightning curse — my rival takes extra damage from every strike for a few rounds. Then Zakkit's sums are very, very favourable. Yes-yes."
    }
  ],
  mary: [
    {
      key: 'mary',
      text: 'I am a healer first, a combatant second. I endure and outlast through faith and restoration.'
    },
    { key: 'mary', text: 'Heal, in the Arcane sector of my Protection wheel, restores HP at once.' },
    {
      key: 'mary',
      text: 'Purge takes the Arcane sector of my Dispel wheel. It removes every curse on me and heals me a little. Hex me all you like.'
    },
    { key: 'mary', text: "Radiant is my Arcane strike. It burns my rival's mana as the light strikes them." }
  ],
  mordant: [
    {
      key: 'mordant',
      text: 'Do not think of me as aggressive. I am patient. Half my Dispel wheel is curses — and every one of them wears at your ward too.'
    },
    {
      key: 'mordant',
      text: 'Agony is Dark: it bites every round, hardest at first — a ward takes the pain, and only a Meditate escapes it. Silence is Arcane: your spells may simply fail.'
    },
    {
      key: 'mordant',
      text: 'Corruption is Earth magic: the rot slows the mana you gain each round, and it spoils a Meditate — under Corruption, even meditating feeds my Agony. Starve them, and watch their options narrow to nothing.'
    },
    {
      key: 'mordant',
      text: 'Cleanse Self is the answer to me. Make them spend their rounds cleansing instead of striking. The hex is already written.'
    }
  ],
  ponder: [
    {
      key: 'ponder',
      text: "Hi! I'm Ponder — yes, the apprentice. My spells are all about misdirection and stealing mana."
    },
    {
      key: 'ponder',
      text: "Vanish, in the Arcane sector of my Protection wheel, makes every strike miss me entirely for two rounds — three from the outer ring — even a skeleton's or a blade's, and no curse can find me. But I can't strike from hiding: pick Damage and I'm revealed that round. Blink, in the Lightning sector, gives me a chance to dodge every strike for a few rounds, behind a light ward. Want to hit me while I'm Vanished? Dispel it first — but the Vanish takes that whole dispel, so my ward stays up."
    },
    {
      key: 'ponder',
      text: "Mana Siphon takes the Arcane sector of my Dispel wheel. It's quick: I steal mana as the round begins, before my rival pays for their spell — if they can't afford it any more, it fails!"
    },
    {
      key: 'ponder',
      text: "By the time they catch me, I've drained their mana and they can't afford to finish the job. Surprise!"
    }
  ],
  durin: [
    {
      key: 'durin',
      text: 'I am Durin. I have more HP than anyone in the arena. When spells come, they barely scratch me.'
    },
    {
      key: 'durin',
      text: "Bedrock, in my Earth sector, is a ward that never wears away — like the mountain, it only comes down if you break it. My Stonehide is a dwarf's Steelhide, twice as sturdy against blows. Stonesoul, in the Arcane sector, cuts the blows I take — and I'll never touch Lightning, so warding in Lightning against me is safe."
    },
    { key: 'durin', text: 'Rockfall is my Earth strike — a heavy one, with a long ritual.' },
    { key: 'durin', text: 'I am slow. I am deliberate. And when I am ready... the mountain falls.' }
  ],
  weizan: [
    { key: 'weizan', text: 'I am Weizan. I build up blades one by one, then release them all at once.' },
    {
      key: 'weizan',
      text: 'Conjure Blade, in the Earth sector of my Protection wheel, summons a blade that strikes my rival every round — steel, so only a Guard stops it. Up to three can orbit me.'
    },
    {
      key: 'weizan',
      text: 'Bladestorm is my Earth strike. It launches every blade — real steel — at once — the more I have, the harder it hits. Iron Patience, in the Arcane sector, cuts the damage I take while I build.'
    },
    {
      key: 'weizan',
      text: 'My blades are buffs, so a Dispel can strip them. Keep a ward up while you build the storm.'
    }
  ],
  gretch: [
    {
      key: 'gretch',
      text: 'Heh. Come closer. My kit is about poison and drain — I infect you, starve you, and keep myself alive while you rot.'
    },
    {
      key: 'gretch',
      text: "Plague is a Dark curse — damage every round for a while. Maggot Cloud is an Earth curse — it drains mana now and slows your mana for a couple of rounds. Meditating won't save you."
    },
    {
      key: 'gretch',
      text: "Bone Totem, in the Dark sector of my Protection wheel, plants a totem that heals me every round. It's bone and wood, not an enchantment — Dispels can't touch it. It always stands guard in front of me, braced, and soaks hits until someone smashes it — or aims a strike straight at it."
    },
    {
      key: 'gretch',
      text: 'Not elegant. Not subtle. Just results. Plague them, drain them, totem up, and let time finish the job.'
    }
  ],
  valdris: [
    {
      key: 'valdris',
      text: 'I am Valdris, the Undying. I do not fight alone — the dead stand between you and me.'
    },
    {
      key: 'valdris',
      text: "Raise Dead, in the Dark sector of my Protection wheel, raises three skeletons — up to five at once. Under the action buttons I give them their orders, free: on guard they stand in front of me and take your blows — braced, so it takes twice the damage to cut one down — and on the attack every one strikes you each round. Dispels can't touch them, but you can aim a strike at one."
    },
    {
      key: 'valdris',
      text: 'Necrotic Drain is my Dark strike — it heals me for part of the damage dealt. Soul Tithe, on my Dispel wheel, curses you: each skeleton you kill costs you mana.'
    },
    {
      key: 'valdris',
      text: 'Cut through my dead, and you may yet reach me. Leave them standing, and they will grind you to dust.'
    }
  ],
  mirel: [
    {
      key: 'mirel',
      text: 'Nothing you see is real. I am Mirel. Simulacrum, in the Arcane sector of my Protection wheel, creates a copy of me that strikes my rival every round until it fades, three rounds on. I can have two.'
    },
    {
      key: 'mirel',
      text: 'Bewitch is my Arcane curse. The next strike my rival makes rebounds onto themselves. Every attack becomes a gamble.'
    },
    { key: 'mirel', text: "Feint is my Arcane strike. It burns my rival's mana as it lands." },
    {
      key: 'mirel',
      text: 'My simulacra can be dispelled — that is the counterplay. So I keep a ward up, and let my copies do the work.'
    }
  ],
  thessaly: [
    {
      key: 'thessaly',
      text: "I don't fight you. I rearrange the battlefield until you can no longer fight me effectively."
    },
    {
      key: 'thessaly',
      text: 'Enthral is my Arcane curse. I secretly call your next move — Damage, Protection or Dispel. Choose what I called and your spell is lost, its mana mine. Choose otherwise and I misread you. Nobody cleanses it in time: it springs the moment you cast.'
    },
    {
      key: 'thessaly',
      text: "Spellbind is my Dark curse — whatever you cast most often costs more for a while. Lean on one move and I'll make you pay for it."
    },
    {
      key: 'thessaly',
      text: 'Arcane Weave, in the Arcane sector of my Protection wheel, raises a light ward, then empowers my next few strikes and makes each one burn your mana.'
    },
    {
      key: 'thessaly',
      text: "And I never come alone. Two bodyguards stand at my side from the first round. Set them to guard me and they take the blows meant for me; set them to attack and they earn their wages. I don't hire more, so spend them wisely."
    },
    { key: 'thessaly', text: "By the time you understand what I've done, you've already run out of answers." }
  ],
  korvath: [
    {
      key: 'korvath',
      text: 'My ancestors bonded with dragons before your kingdom had a name. I am built to outlast you — and to end you, once, when it matters most.'
    },
    {
      key: 'korvath',
      text: 'Dragon Scales, in the Fire sector of my Protection wheel, cuts the damage I take and burns anyone who strikes me.'
    },
    {
      key: 'korvath',
      text: 'Wyrmfire Breath is my Fire strike — it leaves my rival burning for a couple of rounds.'
    },
    {
      key: 'korvath',
      text: "Ancient Wrath takes my Earth strike sector — claws and bulk, not magic, so a ward won't stop it — an enormous blow I can only call on once per duel. Make it count."
    }
  ],
  fizzwick: [
    {
      key: 'fizzwick',
      text: "Heh — a satchel full of things that probably shouldn't mix. Sometimes I'm not sure what they'll do until it's too late."
    },
    {
      key: 'fizzwick',
      text: "Caustic Bomb is my Dark strike. If it gets through to them, the poison is in their blood — and poison's no spell, so it seeps straight past any ward they raise after. Unstable Concoction is my Arcane strike — completely random damage. Could be a dud. Could end the fight."
    },
    {
      key: 'fizzwick',
      text: "Volatile Tonic, in the Earth sector of my Protection wheel, knows what I need: when I'm badly hurt it heals me, and otherwise it empowers my next strike."
    },
    { key: 'fizzwick', text: 'Most duellists plan for consistency. I bring chaos in a bottle.' }
  ],
  daveron: [
    {
      key: 'daveron',
      text: 'I am Daveron. I do not need a horde — only a few who were the finest in life, and are finer still in death.'
    },
    {
      key: 'daveron',
      text: "Raise Graveguard, in the Dark sector of my Protection wheel, raises one armoured graveguard — up to three at once. On guard, each stands braced in front of me and soaks a great deal of damage; on the attack, each strikes you every round. Dispels can't touch them, though you may aim a strike at one. A stronger cast raises a tougher guard."
    },
    {
      key: 'daveron',
      text: "Vanhal's Danse Macabre, in the Arcane sector, sets my dead dancing: for a few rounds every skeleton strikes harder. It needs a skeleton standing, and it is a buff, so a Dispel can stop the music."
    },
    {
      key: 'daveron',
      text: "Curse of the Years is my Dark curse. Time falls on you all at once: you take damage whatever you do, and unlike Agony, even Meditating won't escape it. Only a Cleanse will."
    }
  ],
  frederick: [
    {
      key: 'frederick',
      text: 'I am Frederick the Black, and I have run out of patience for every one of you. Stand still. This will be loud.'
    },
    {
      key: 'frederick',
      text: 'Doom Bolt is my Dark strike — cheap, quick, and a small blast: part of it rolls around your ward and finds you anyway.'
    },
    {
      key: 'frederick',
      text: 'Blue Fire is my Fire strike. It costs me dearly and I do not care. It hits hard, and its blast is far bigger — a ward will barely slow it.'
    },
    {
      key: 'frederick',
      text: 'Infernal Gate, in the Fire sector of my Protection wheel, is my way out. I step through, and whatever you threw at me finds nothing. Then I step out behind you, wreathed in Infernal Mantle — and my next strike goes straight through your ward. Dispel it if you can.'
    }
  ],
  nerissa: [
    {
      key: 'nerissa',
      text: 'I am Nerissa of the Deep, and this is Fathom. He swims wherever I go — even through the air. Mind your fingers.'
    },
    {
      key: 'nerissa',
      text: "Summon Fathom, in the Water sector of my Protection wheel, calls him to me. On guard he circles me and takes the hits meant for me; on the attack he bites you every round. I choose, every round, for free. Dispels can't touch him — but steel or a well-aimed spell will drive him off."
    },
    {
      key: 'nerissa',
      text: "Blood in the Water is my Water strike: Fathom darts across and bites. It's teeth, not magic, so a ward won't stop it — and you'll keep bleeding for a round or two."
    },
    {
      key: 'nerissa',
      text: "Undertow is my Water curse. It drags you under, and often you can't raise any Protection next round. That's when Fathom feeds."
    }
  ],
  nyxara: [
    { key: 'nyxara', text: "My magic doesn't care how strong you are — only how much of you is left." },
    {
      key: 'nyxara',
      text: 'Singularity is my Dark curse — a rift that collapses over three rounds, hurting more each time.'
    },
    {
      key: 'nyxara',
      text: 'Gravity Well is my Dark strike, and Event Horizon is my Arcane strike. Both tear away a share of your current HP — the fuller you are, the more they take. Event Horizon hurts me too.'
    },
    { key: 'nyxara', text: "So don't stay healthy for long. Either way, I win." }
  ]
};

// Character select stats, from each spell's `el` block
function elemCharStats(cfg) {
  const rows = [['❤ HP', String(cfg.hp)]];
  if (cfg.bodyguards) {
    const b = cfg.bodyguards;
    rows.push([
      (b.icon || '💂') + ' ' + (b.count || 1) + ' ' + (b.name || 'Bodyguard') + 's',
      'Start the duel at her side, ' +
        b.soak +
        ' HP each: on guard they soak hits for her (braced), on the attack each strikes for ' +
        b.dmg +
        " a round; once they fall they're gone"
    ]);
  }
  if (cfg.forbidden && cfg.forbidden.length)
    rows.push([
      "⛔ Can't cast",
      cfg.forbidden
        .map(id => {
          const e = elemById(id);
          return e.icon + ' ' + e.name;
        })
        .join(', ')
    ]);
  (cfg.spells || [])
    .filter(s => s.el)
    .forEach(s => {
      const el = s.el,
        e = elemById(el.elem),
        cat = ELEM_CATS[el.cat];
      rows.push([(el.icon || s.icon) + ' ' + (el.name || s.name), cat.icon + ' ' + e.name + ' · ' + el.desc]);
    });
  return rows;
}

let activeTutTopic = 'welcome';

function buildTutorialUI() {
  const topicBar = document.getElementById('tut-topic-bar');
  topicBar.innerHTML = '';
  TUTORIAL_TOPICS.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'tut-topic-btn' + (t.id === activeTutTopic ? ' active' : '');
    btn.textContent = t.label;
    btn.dataset.topic = t.id;
    btn.addEventListener('click', () => setTutTopic(t.id));
    topicBar.appendChild(btn);
  });

  const charBar = document.getElementById('tut-char-bar');
  charBar.innerHTML = '';
  CHAR_KEYS_TUT.forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'tut-char-btn' + (key === activeTutTopic ? ' active' : '');
    btn.dataset.topic = key;
    const col = CHAR_COLORS_TUT[key];
    const name = CHAR_NAMES_TUT[key];
    const img = document.createElement('img');
    img.src = 'portraits/small/' + key + '.jpg';
    img.alt = name;
    img.style.borderColor = key === activeTutTopic ? col : 'rgba(201,168,76,0.3)';
    const lbl = document.createElement('span');
    lbl.className = 'tut-char-name';
    lbl.style.color = col;
    lbl.textContent = name;
    btn.appendChild(img);
    btn.appendChild(lbl);
    btn.addEventListener('click', () => setTutTopic(key));
    charBar.appendChild(btn);
  });

  renderTutConvo();
}

function setTutTopic(id) {
  activeTutTopic = id;
  document.querySelectorAll('.tut-topic-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.topic === id);
  });
  document.querySelectorAll('.tut-char-btn').forEach(btn => {
    const isActive = btn.dataset.topic === id;
    btn.classList.toggle('active', isActive);
    const img = btn.querySelector('img');
    if (img) img.style.borderColor = isActive ? CHAR_COLORS_TUT[id] : 'rgba(201,168,76,0.3)';
  });
  renderTutConvo();
}

function renderTutConvo() {
  const convo = document.getElementById('tut-convo');
  const msgs = TUTORIAL_CONVOS[activeTutTopic] || [];
  convo.innerHTML = '';
  msgs.forEach((msg, i) => {
    const col = CHAR_COLORS_TUT[msg.key] || '#f0cc6a';
    const name = CHAR_NAMES_TUT[msg.key] || msg.key;
    const div = document.createElement('div');
    div.className = 'tut-msg';
    div.style.animationDelay = i * 0.06 + 's';
    const portrait = document.createElement('img');
    portrait.className = 'tut-msg-portrait';
    portrait.src = 'portraits/small/' + msg.key + '.jpg';
    portrait.alt = name;
    portrait.style.borderColor = col;
    const bubble = document.createElement('div');
    bubble.className = 'tut-bubble';
    const speaker = document.createElement('div');
    speaker.className = 'tut-speaker';
    speaker.style.color = col;
    speaker.textContent = name;
    const text = document.createElement('div');
    text.className = 'tut-text';
    text.textContent = msg.text;
    bubble.appendChild(speaker);
    bubble.appendChild(text);
    div.appendChild(portrait);
    div.appendChild(bubble);
    convo.appendChild(div);
  });
  convo.scrollTop = 0;
}

window.addEventListener('DOMContentLoaded', () => {
  // Splash screen: Play fades it out onto the title menu
  document.getElementById('btn-splash-play').addEventListener('click', () => {
    const sp = document.getElementById('splash-screen');
    if (sp.classList.contains('leaving')) return;
    sp.classList.add('leaving');
    setTimeout(
      () => {
        sp.classList.remove('leaving');
        showScreen('title-screen');
        document.dispatchEvent(new Event('wd-splash-done'));
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 430
    );
  });
  // Wire up all buttons immediately — independent of the fetch below
  // Phase Shift needs no ritual: it's a bet on being targeted, committed straight away
  document.getElementById('bel-phase').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy) return;
    gs.busy = true;
    commitPick(who, { type: 'el', cat: 'phase', ok: true, target: who });
  });
  // a draught from your belt (Explore): a Guard and a drink, committed straight away
  document.getElementById('bel-drink').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy || !canDrink(who)) return;
    gs.busy = true;
    commitPick(who, drinkPick(who));
  });
  // a mana draught from your belt (Explore): a Guard and +MANA_DRAUGHT mana
  document.getElementById('bel-mana').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy || !canDrinkMana(who)) return;
    gs.busy = true;
    commitPick(who, manaPick(who));
  });
  // a thrown vial (Explore, POISON): free, aimed at a foe, no minigame
  ['weak', 'sap'].forEach(k =>
    document.getElementById('bel-vial-' + k).addEventListener('click', e => {
      if (e.currentTarget.classList.contains('off')) return;
      castVial(k);
    })
  );
  // Meditate is a plain choice too: no ritual, no target
  document.getElementById('bel-meditate').addEventListener('click', e => {
    const who = gs.turnPlayer;
    if (e.currentTarget.classList.contains('off') || !gs.myTurn || gs.busy) return;
    gs.busy = true;
    commitPick(who, { type: 'el', cat: 'meditate', ok: true });
  });
  document.querySelectorAll('.abtn-elem').forEach(btn => {
    btn.addEventListener('click', () => openElemWheel(btn.dataset.cat));
  });
  document.getElementById('wheel-svg').addEventListener('click', onWheelTap);
  document.getElementById('wheel-cancel').addEventListener('click', closeElemWheel);
  document.getElementById('wheel-info').addEventListener('click', openWheelHelp);
  document.getElementById('wheel-help-close').addEventListener('click', closeWheelHelp);
  document.getElementById('wheel-help').addEventListener('click', e => {
    if (e.target.id === 'wheel-help') closeWheelHelp();
  });
  document.getElementById('wheel-self').addEventListener('click', e => {
    if (e.currentTarget.disabled) return;
    const cat = wheelCat;
    closeElemWheel();
    if (cat === 'protect') castElemental('protect', gs[gs.turnPlayer].shieldType, 1, true); // Seal Ward
  });
  document.getElementById('bel-stance').addEventListener('click', () => {
    const who = gs.turnPlayer || 'p1';
    if (!gs.myTurn || !bodiesOf(gs[who]).length) return;
    gs[who].minionStance = nextStance(who); // free: no turn spent
    refreshActionBar();
    refreshStatusBar();
  });
  document.getElementById('wheel-skin').addEventListener('click', e => {
    if (e.currentTarget.disabled) return;
    closeElemWheel();
    castSkin();
  });
  document.getElementById('wheel-cleanse').addEventListener('click', e => {
    const b = e.target.closest('.wheel-cleanse-btn');
    if (!b || b.disabled) return;
    closeElemWheel();
    castElemental('dispel', 'arcane', +b.dataset.tier, true); // Cleanse Self at that ring
  });
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const d = btn.dataset.diff,
        me = typeof Profiles !== 'undefined' && Profiles.active();
      if (me)
        Profiles.setDiff(me.id, d); // the active player's own
      else GAME_OPTIONS.diff = d; // a guest's: the device's
      diffName = d;
      if (diffName === 'normal' || diffName === 'hard') {
        aiDifficulty = GAME_OPTIONS.ai = 'normal';
        document.querySelectorAll('.ai-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.ai === 'normal');
        });
        const hint = document.getElementById('training-ai-hint');
        if (hint && trainingAI) hint.textContent = 'Opponent plays smart combos';
      }
      saveOptions();
    });
  });
  document.querySelectorAll('.ai-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ai-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      aiDifficulty = GAME_OPTIONS.ai = btn.dataset.ai;
      const hint = document.getElementById('training-ai-hint');
      if (hint && trainingAI)
        hint.textContent =
          aiDifficulty === 'normal' ? 'Opponent plays smart combos' : 'Opponent plays normally';
      saveOptions();
    });
  });
  // Show the saved choices
  showDiffChoice();
  document
    .querySelectorAll('.ai-btn')
    .forEach(b => b.classList.toggle('active', b.dataset.ai === aiDifficulty));

  const duelOverlay = document.getElementById('duel-overlay');
  document.getElementById('btn-duel').addEventListener('click', () => {
    duelOverlay.style.display = 'flex';
  });
  document.getElementById('btn-duel-back').addEventListener('click', () => {
    duelOverlay.style.display = 'none';
  });
  const activeId = () => (hasProfiles() && Profiles.active() ? Profiles.active().id : null);
  document.getElementById('btn-duel-arcade').addEventListener('click', () => {
    duelOverlay.style.display = 'none';
    if (hasProfiles()) Profiles.setSeats({ p1: activeId() });
    trainingMode = false;
    twoPlayerMode = false;
    twoPlayerPhase = 1;
    document.getElementById('char-player-label').style.display = 'none';
    showScreen('char-screen');
  });
  const optOv = document.getElementById('options-overlay');
  const renderOptions = () => {
    showDiffChoice();
    optOv
      .querySelectorAll('[data-music]')
      .forEach(b => b.classList.toggle('on', (b.dataset.music === 'on') === (GAME_OPTIONS.music !== false)));
    optOv
      .querySelectorAll('[data-glyphsound]')
      .forEach(b => b.classList.toggle('on', b.dataset.glyphsound === mgSoundMode()));
  };
  document.getElementById('btn-options').addEventListener('click', () => {
    renderOptions();
    optOv.classList.add('show');
  });
  document.getElementById('btn-options-done').addEventListener('click', () => optOv.classList.remove('show'));
  optOv.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.music) GAME_OPTIONS.music = b.dataset.music === 'on';
    else if (b.dataset.glyphsound) {
      GAME_OPTIONS.glyphSound = b.dataset.glyphsound;
      const m = GAME_OPTIONS.glyphSound;
      if (MG_VOICES.includes(m)) {
        // let them hear it: once loaded, the voice says "Star"
        mgVoiceLoad(m);
        const t0 = Date.now(),
          try1 = () => mgSpeak(7, m) || (Date.now() - t0 < 4000 && setTimeout(try1, 150));
        try1();
      } else if (m === 'chime') mgChime(7);
    } else return;
    saveOptions();
    renderOptions();
  });
  document.getElementById('btn-duel-encounter').addEventListener('click', () => {
    duelOverlay.style.display = 'none';
    renderEncounterSetup();
    document.getElementById('encounter-overlay').classList.add('show');
  });
  document.getElementById('encounter-overlay').addEventListener('click', e => {
    if (!e.target.closest('#btn-enc-go')) return;
    encounterPending = true;
    if (hasProfiles()) Profiles.setSeats({ p1: activeId() });
    document.getElementById('encounter-overlay').classList.remove('show');
    trainingMode = false;
    twoPlayerMode = false;
    multiMode = false;
    multiPicks = [];
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose a wizard to survive the waves';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('btn-enc-back').addEventListener('click', () => {
    document.getElementById('encounter-overlay').classList.remove('show');
    duelOverlay.style.display = 'flex';
  });
  document.getElementById('btn-duel-multi').addEventListener('click', () => {
    duelOverlay.style.display = 'none';
    renderMultiSetup();
    document.getElementById('multi-overlay').classList.add('show');
  });
  document.getElementById('multi-overlay').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.n) multiSetup.n = +b.dataset.n;
    else if (b.dataset.format) multiSetup.format = b.dataset.format;
    else if (b.dataset.seat) multiSetup.human[+b.dataset.seat] = b.dataset.human === '1';
    else if (b.dataset.aipick) multiSetup.aiPick = b.dataset.aipick;
    else return;
    renderMultiSetup();
  });
  document.getElementById('btn-multi-back').addEventListener('click', () => {
    document.getElementById('multi-overlay').classList.remove('show');
    duelOverlay.style.display = 'flex';
  });
  document.getElementById('btn-multi-go').addEventListener('click', () => {
    document.getElementById('multi-overlay').classList.remove('show');
    const go = () => {
      trainingMode = false;
      twoPlayerMode = false;
      multiMode = true;
      multiPicks = [];
      labelMultiPick();
      showScreen('char-screen');
    };
    if (!hasProfiles()) {
      go();
      return;
    }
    // Every player seat after the first says who's playing it (seat 1 is the active profile)
    const extra = [];
    for (let i = 1; i < multiSetup.n; i++) if (multiSetup.human[i]) extra.push(i);
    Profiles.choosePlayers(
      extra.map(i => 'Wizard ' + (i + 1)),
      ids => {
        const map = { p1: activeId() };
        extra.forEach((i, j) => (map['p' + (i + 1)] = ids[j]));
        Profiles.setSeats(map);
        go();
      },
      () => document.getElementById('multi-overlay').classList.add('show')
    );
  });
  document.getElementById('btn-duel-2player').addEventListener('click', () => {
    duelOverlay.style.display = 'none';
    const go = () => {
      trainingMode = false;
      twoPlayerMode = true;
      twoPlayerPhase = 1;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p1') + ': Choose Your Wizard';
      lbl.style.display = '';
      showScreen('char-screen');
    };
    if (!hasProfiles()) {
      go();
      return;
    }
    Profiles.choosePlayers(
      ['Player 2'],
      ids => {
        Profiles.setSeats({ p1: activeId(), p2: ids[0] });
        go();
      },
      () => {
        duelOverlay.style.display = 'flex';
      }
    );
  });

  document.getElementById('btn-practice').addEventListener('click', () => {
    trainingMode = true;
    trainingAI = true;
    trainingPickPhase = null;
    twoPlayerMode = false;
    // Initialise with defaults (updated once CHAR_DEFS loads)
    if (CHAR_DEFS[p1Key]) {
      document.getElementById('tp-p1-portrait').src = 'portraits/small/' + p1Key + '.jpg';
      document.getElementById('tp-p1-name').textContent = CHAR_DEFS[p1Key].name;
    }
    if (CHAR_DEFS[p2Key]) {
      document.getElementById('tp-p2-portrait').src = 'portraits/small/' + p2Key + '.jpg';
      document.getElementById('tp-p2-name').textContent = CHAR_DEFS[p2Key].name;
    }
    document.getElementById('tai-on').classList.add('active');
    document.getElementById('tai-off').classList.remove('active');
    document.getElementById('training-ai-hint').textContent =
      aiDifficulty === 'normal' ? 'Opponent plays smart combos' : 'Opponent plays normally';
    showScreen('training-screen');
  });
  document.getElementById('btn-training-back').addEventListener('click', () => {
    trainingMode = false;
    trainingPickPhase = null;
    showScreen('title-screen');
  });
  document.getElementById('tp-change-p1').addEventListener('click', () => {
    trainingPickPhase = 'p1';
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose Your Wizard';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('tp-change-p2').addEventListener('click', () => {
    trainingPickPhase = 'p2';
    const lbl = document.getElementById('char-player-label');
    lbl.textContent = 'Choose Your Opponent';
    lbl.style.display = '';
    showScreen('char-screen');
  });
  document.getElementById('tai-on').addEventListener('click', () => {
    trainingAI = true;
    document.getElementById('tai-on').classList.add('active');
    document.getElementById('tai-off').classList.remove('active');
    document.getElementById('training-ai-hint').textContent =
      aiDifficulty === 'normal' ? 'Opponent plays smart combos' : 'Opponent plays normally';
  });
  document.getElementById('tai-off').addEventListener('click', () => {
    trainingAI = false;
    document.getElementById('tai-on').classList.remove('active');
    document.getElementById('tai-off').classList.add('active');
    document.getElementById('training-ai-hint').textContent = 'Opponent only waits';
  });
  document.getElementById('btn-begin-training').addEventListener('click', () => {
    if (!CHAR_DEFS[p1Key] || !CHAR_DEFS[p2Key]) return;
    p1Cfg = CHAR_DEFS[p1Key];
    p2Cfg = CHAR_DEFS[p2Key];
    startTrainingBattle();
  });
  function exitTrainingToMenu() {
    if (aiTid) {
      clearTimeout(aiTid);
      aiTid = null;
    }
    if (mazeRAF) {
      cancelAnimationFrame(mazeRAF);
      mazeRAF = null;
    }
    if (mazeTid) {
      clearInterval(mazeTid);
      mazeTid = null;
    }
    battleRunning = false;
    gameEnded = false;
    trainingMode = false;
    document.getElementById('btn-training-menu').style.display = 'none';
    showScreen('title-screen');
  }
  document.getElementById('btn-training-menu').addEventListener('click', exitTrainingToMenu);
  document.getElementById('btn-pz-exit').addEventListener('click', exitTrainingToMenu);
  document.getElementById('btn-back').addEventListener('click', () => {
    if (multiMode) {
      // Back past any random AI seats to the last wizard a player chose
      while (multiPicks.length && randomAISeat(multiPicks.length - 1)) multiPicks.pop();
      if (multiPicks.length) {
        multiPicks.pop();
        labelMultiPick();
        return;
      }
      multiMode = false;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('title-screen');
      document.getElementById('multi-overlay').classList.add('show');
      return;
    }
    if (trainingMode) {
      trainingPickPhase = null;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('training-screen');
    } else if (twoPlayerMode && twoPlayerPhase === 2) {
      twoPlayerPhase = 1;
      const lbl = document.getElementById('char-player-label');
      lbl.textContent = playerLabel('p1') + ': Choose Your Wizard';
    } else {
      twoPlayerMode = false;
      twoPlayerPhase = 1;
      document.getElementById('char-player-label').style.display = 'none';
      showScreen('title-screen');
    }
  });

  document.getElementById('pick-eldrin').addEventListener('click', () => showWizardDetail('eldrin'));
  document.getElementById('pick-mal').addEventListener('click', () => showWizardDetail('mal'));
  document.getElementById('pick-sylvara').addEventListener('click', () => showWizardDetail('sylvara'));
  document.getElementById('pick-aurelia').addEventListener('click', () => showWizardDetail('aurelia'));
  document.getElementById('pick-gnash').addEventListener('click', () => showWizardDetail('gnash'));
  document.getElementById('pick-skadi').addEventListener('click', () => showWizardDetail('skadi'));
  document.getElementById('pick-cinder').addEventListener('click', () => showWizardDetail('cinder'));
  document.getElementById('pick-zakkit').addEventListener('click', () => showWizardDetail('zakkit'));
  document.getElementById('pick-mary').addEventListener('click', () => showWizardDetail('mary'));
  document.getElementById('pick-mordant').addEventListener('click', () => showWizardDetail('mordant'));
  document.getElementById('pick-ponder').addEventListener('click', () => showWizardDetail('ponder'));
  document.getElementById('pick-durin').addEventListener('click', () => showWizardDetail('durin'));
  document.getElementById('pick-weizan').addEventListener('click', () => showWizardDetail('weizan'));
  document.getElementById('pick-gretch').addEventListener('click', () => showWizardDetail('gretch'));
  document.getElementById('pick-valdris').addEventListener('click', () => showWizardDetail('valdris'));
  document.getElementById('pick-mirel').addEventListener('click', () => showWizardDetail('mirel'));
  document.getElementById('pick-thessaly').addEventListener('click', () => showWizardDetail('thessaly'));
  document.getElementById('pick-korvath').addEventListener('click', () => showWizardDetail('korvath'));
  document.getElementById('pick-fizzwick').addEventListener('click', () => showWizardDetail('fizzwick'));
  document.getElementById('pick-nyxara').addEventListener('click', () => showWizardDetail('nyxara'));
  document.getElementById('pick-daveron').addEventListener('click', () => showWizardDetail('daveron'));
  document.getElementById('pick-frederick').addEventListener('click', () => showWizardDetail('frederick'));
  document.getElementById('pick-nerissa').addEventListener('click', () => showWizardDetail('nerissa'));

  wireSpellbook();
  document
    .getElementById('wd-book')
    .addEventListener('click', () => openSpellbook(document.getElementById('wd-choose').dataset.key));
  document.getElementById('btn-duel-book').addEventListener('click', () => openSpellbook(p1Key));
  document.getElementById('wd-back').addEventListener('click', () => {
    document.getElementById('wizard-detail').classList.remove('active');
  });
  document.getElementById('wd-choose').addEventListener('click', () => {
    const key = document.getElementById('wd-choose').dataset.key;
    document.getElementById('wizard-detail').classList.remove('active');
    pickCharacter(key);
  });

  document.getElementById('btn-tutorial').addEventListener('click', () => {
    document.getElementById('tutorial-modal').classList.add('active');
    buildTutorialUI();
  });
  document.getElementById('btn-closetutorial').addEventListener('click', () => {
    document.getElementById('tutorial-modal').classList.remove('active');
  });

  document.getElementById('btn-continue').addEventListener('click', () => {
    document.getElementById('overlay').classList.remove('active');
    if (exploreFight) {
      const f = exploreFight;
      exploreFight = null;
      if (f.easy) aiDifficulty = f.aiWas;
      battleRunning = false;
      gameEnded = false;
      endMultiMode();
      showScreen('title-screen');
      if (f.onEnd)
        f.onEnd(
          !!f.won,
          f.low,
          f.allyHp || [],
          f.info || {},
          f.allyGuards || [],
          f.allyArmour || [],
          f.allySpent || []
        );
      return;
    }
    if (multiMode) {
      battleRunning = false;
      gameEnded = false;
      endMultiMode();
      showScreen('title-screen');
      return;
    }
    if (twoPlayerMode) {
      const isMatchOver = p1MatchWins >= 2 || p2MatchWins >= 2 || matchRound >= 3;
      if (isMatchOver) {
        battleRunning = false;
        gameEnded = false;
        twoPlayerMode = false;
        twoPlayerPhase = 1;
        document.getElementById('btn-continue').textContent = 'Continue';
        showScreen('title-screen');
      } else {
        startNextTwoPlayerRound();
      }
      return;
    }
    const advancing = document.getElementById('btn-continue').textContent.startsWith('Fight');
    if (advancing) {
      tournamentIndex++;
      p2Key = tournamentQueue[tournamentIndex];
      p2Cfg = CHAR_DEFS[p2Key];
      showBracket(true);
    } else {
      battleRunning = false;
      document.getElementById('btn-continue').textContent = 'Continue';
      showScreen('title-screen');
    }
  });

  document.getElementById('bracket-btn').addEventListener('click', () => {
    startNextBattle();
  });

  window.addEventListener('resize', () => {
    if (battleRunning) resizeBC();
  });

  // Load character data — must complete before a character can be picked
  fetch('characters.json', { cache: 'no-cache' }) // the numbers change (costs, HP): never a stale copy
    .then(r => r.json())
    .then(data => {
      CHAR_DEFS = data;
      p1Cfg = CHAR_DEFS[p1Key];
      p2Cfg = CHAR_DEFS[p2Key];
      loadSprites();
      Object.keys(CHAR_DEFS).forEach(arenaFor);
    })
    .catch(err => console.error('Failed to load characters.json:', err));
  fetch('fighters.json')
    .then(r => r.json())
    .then(data => {
      FIGHTER_DEFS = data;
    })
    .catch(err => console.error('Failed to load fighters.json:', err));
});

// Coming back to the app: the battle canvas may have been resized while hidden, or thrown away by the
// browser. Fit it again and restart the frame clock.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && typeof resizeBC === 'function' && battleRunning) {
    resizeBC();
    lastFrameTime = 0;
  }
});
window.addEventListener('pageshow', () => {
  if (battleRunning) {
    resizeBC();
    lastFrameTime = 0;
  }
});
if (typeof bc !== 'undefined' && bc)
  bc.addEventListener('contextrestored', () => {
    resizeBC();
  });
