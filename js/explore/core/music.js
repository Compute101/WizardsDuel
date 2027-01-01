// What music plays: the title theme, and each map's own.
'use strict';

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
