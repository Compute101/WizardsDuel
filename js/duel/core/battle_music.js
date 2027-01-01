// The battle theme, and ducking it under a casting minigame's own sounds.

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
