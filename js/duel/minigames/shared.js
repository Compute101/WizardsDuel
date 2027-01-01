// What every casting minigame shares: the puzzle screen, pacing and sequence lengths by difficulty and
// ring.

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

// ── The puzzle screen ──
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

// Open the puzzle screen's canvas at w × h for a cast, with its title and a clock not yet running
function mgOpen(spell, title, w, h) {
  document.getElementById('pztitle').textContent = title;
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);
  mc.width = w;
  mc.height = h;
  mc.style.width = Math.min(w, (window.innerWidth || 360) - 32) + 'px';
  mc.style.height = 'auto';
  const clock = document.getElementById('pztimer');
  clock.textContent = '—';
  clock.classList.remove('urgent');
}

// Start the clock: MG_INPUT_S seconds to enter the spell, then onTimeout()
function mgCountdown(onTimeout) {
  const clock = document.getElementById('pztimer');
  let left = MG_INPUT_S;
  clock.textContent = left;
  if (mazeTid) clearInterval(mazeTid);
  mazeTid = setInterval(() => {
    left--;
    clock.textContent = left;
    if (left <= 2) clock.classList.add('urgent');
    if (left <= 0) onTimeout();
  }, 1000);
}

// Stop a minigame's clock, drawing and taps (mgEnd then plays its ending)
function mgClose(onPointer) {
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

// Where on the canvas a tap landed
function mgPoint(e) {
  const r = mc.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * mc.width) / r.width, y: ((e.clientY - r.top) * mc.height) / r.height };
}

// ── Pacing ──
// Every casting minigame: MG_WATCH_MS to study the glyphs, then MG_INPUT_S to enter them.
// They're set per cast by mgPace (mgGlyphGame calls it first): 5 s and 5 s for up to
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

// When each of n glyphs appears (ms into the watch): spread evenly, the last with MG_GLYPH_MS left to study
function mgSpawnTimes(n) {
  const delay = 300,
    step = mgSpawnInterval(n, delay, MG_GLYPH_MS);
  return Array.from({ length: n }, (_, i) => delay + i * step + mgGapBefore(i));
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

// The twelve Arcana glyphs, in the order every glyph index counts
const MG_SYMS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];

// Each glyph's own glow, so it's told apart by colour as well as shape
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
