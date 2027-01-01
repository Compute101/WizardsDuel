// The Options screen's settings, kept in this browser.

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

// The Options screen, and the difficulty buttons elsewhere
function wireOptions() {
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
}
