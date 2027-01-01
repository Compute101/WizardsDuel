// Starting the game: wiring the buttons and loading the characters. Loaded last.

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

// Splash screen: Play fades it out onto the title menu
function wireSplash() {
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
}

function loadCharacters() {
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
}

window.addEventListener('DOMContentLoaded', () => {
  // the buttons first: they don't wait for the characters to load
  wireSplash();
  wireActionBar();
  wireWheel();
  wireOptions();
  wireArcade();
  wireSurvival();
  wireMulti();
  wireTwoPlayer();
  wireTraining();
  wireCharacterSelect();
  wireSpellbook();
  wireTutorial();
  wireResults();
  window.addEventListener('resize', () => {
    if (battleRunning) resizeBC();
  });

  loadCharacters(); // before this is done a character can't be picked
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
