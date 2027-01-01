// The runner every glyph minigame plays on: watch the sequence, then repeat it on the 3×4 keyboard. An
// element gives its words, colours and scenery (see mgGlyphGame); everything else is here.

// ── The board: a 3×4 keyboard of all twelve glyphs at the bottom of the canvas ──
const MG_BOARD = (() => {
  const TS = 72,
    gap = 6,
    pad = 10,
    cw = pad * 2 + TS * 3 + gap * 2,
    ch = 380,
    tileTop = ch - pad - (TS * 4 + gap * 3);
  const tPos = MG_SYMS.map((_, i) => ({
    x: pad + (i % 3) * (TS + gap),
    y: tileTop + Math.floor(i / 3) * (TS + gap)
  }));
  return { cw, ch, TS, tileTop, tPos };
})();

// The keys' looks: one not learnt is blank; on Hard every key looks alike (and a wrong one fails); else the
// spell's own are in its colours and the rest are ghosted out. An element can have its own hard / ghost.
const MG_KEY_BLANK = { bg: '#0b0b0b', dark: '#040404', edge: '#181818', text: '#000', glow: 0, alpha: 0 };
const MG_KEY_HARD = { bg: '#2d1a3d', dark: '#100820', edge: '#44285888', text: '#7755aa' };
const MG_KEY_GHOST = { bg: '#0f0f0f', dark: '#050505', edge: '#1e1e1e', text: '#2a2a2a' };

function mgKeyLook(ai, spellIdx, keys) {
  if (diffName === 'hard')
    return mgKnows(ai) ? { ...(keys.hard || MG_KEY_HARD), glow: 4, alpha: 1 } : MG_KEY_BLANK;
  const own = keys.cols[spellIdx.indexOf(ai)];
  if (own) return { bg: own.col, dark: keys.dark, edge: own.col + '88', text: own.lit, glow: 8, alpha: 1 };
  return { ...(keys.ghost || MG_KEY_GHOST), glow: 0, alpha: 0.35 };
}

function mgDrawBoardKey(ai, look) {
  const { TS, tPos } = MG_BOARD,
    { x, y } = tPos[ai],
    cx = x + TS / 2,
    cy = y + TS / 2;
  mx.save();
  mx.shadowColor = look.bg;
  mx.shadowBlur = look.glow;
  const face = mx.createRadialGradient(cx, cy, 3, cx, cy, TS * 0.6);
  face.addColorStop(0, look.bg);
  face.addColorStop(1, look.dark);
  mx.fillStyle = face;
  mx.beginPath();
  mx.roundRect(x, y, TS, TS, 5);
  mx.fill();
  mx.shadowBlur = 0;
  mx.strokeStyle = look.edge;
  mx.lineWidth = 1.2;
  mx.stroke();
  mx.globalAlpha = look.alpha;
  mx.fillStyle = look.text;
  mx.font = `bold ${Math.round(TS * 0.42)}px serif`;
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(MG_SYMS[ai], cx, cy);
  mx.restore();
}

// The line of instructions along the top
function mgDrawLabel(text, col) {
  mx.save();
  mx.fillStyle = col;
  mx.font = 'bold 10px Cinzel,serif';
  mx.textAlign = 'center';
  mx.textBaseline = 'top';
  mx.fillText(text, MG_BOARD.cw / 2, 4);
  mx.restore();
}

// ── Drawing help for an element's scenery ──

// The backdrop: a glow at cx, cy fading out over r. stops: [[offset, colour], …]
function mgGlowBg(cx, cy, r, stops) {
  const { cw, ch } = MG_BOARD,
    bg = mx.createRadialGradient(cx, cy, 0, cx, cy, r);
  stops.forEach(([k, col]) => bg.addColorStop(k, col));
  mx.fillStyle = bg;
  mx.fillRect(0, 0, cw, ch);
}

// A faint background glyph f {ai, sz, col, x, y}; with a glow (in glowCol, else its own colour) it's bold
function mgNoiseRune(f, alpha, { x = f.x, y = f.y, rot = 0, glow = 0, glowCol = f.col } = {}) {
  mx.save();
  mx.globalAlpha = alpha;
  mx.translate(x, y);
  mx.rotate(rot);
  mx.fillStyle = f.col;
  mx.shadowColor = glowCol;
  mx.shadowBlur = glow;
  mx.font = `${glow ? 'bold ' : ''}${f.sz}px serif`;
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(MG_SYMS[f.ai], 0, 0);
  mx.restore();
}

// A glyph of the sequence: white, with that glyph's own coloured glow
function mgSeqRune(ai, x, y, { alpha = 1, rot = 0, scale = 1, glow = 32, size = 40, col = '#ffffff' } = {}) {
  mx.save();
  mx.globalAlpha = alpha;
  mx.translate(x, y);
  mx.rotate(rot);
  mx.scale(scale, scale);
  mx.shadowColor = MG_ALPHA_GLOW[ai];
  mx.shadowBlur = glow;
  mx.fillStyle = col;
  mx.font = `bold ${size}px serif`;
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(MG_SYMS[ai], 0, 0);
  mx.restore();
}

// Its place in the order (i counts from 0), above and to the right of a glyph at x, y
function mgOrderBadge(i, x, y, col, { alpha = 1, glow = 10, dx = 22, dy = -22 } = {}) {
  mx.save();
  mx.globalAlpha = alpha;
  mx.shadowColor = col;
  mx.shadowBlur = glow;
  mx.fillStyle = col;
  mx.font = 'bold 11px Cinzel,serif';
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  mx.fillText(i + 1, x + dx, y + dy);
  mx.restore();
}

// n places across the canvas, left to right, each up to jitter / 2 off its mark and `edge` in from the sides
function mgSpread(n, edge, jitter) {
  const { cw } = MG_BOARD;
  return Array.from({ length: n }, (_, i) =>
    Math.max(edge, Math.min(cw - edge, cw * ((i + 0.5) / n) + (_rng() - 0.5) * jitter))
  );
}

// n heights, one from each band in turn (fractions of the canvas), kept between top and bottom
function mgBands(n, bands, top, bottom, jitter) {
  return Array.from({ length: n }, (_, i) =>
    Math.max(top, Math.min(bottom, MG_BOARD.ch * bands[i % bands.length] + (_rng() - 0.5) * jitter))
  );
}

// Shuffle a list in place
function mgShuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(_rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ── The runner ──
// Play a glyph minigame, then cb(ok). opts:
//   sound      the casting soundscape (CastSounds)
//   title, watchText
//   canon      the element's four glyphs in written order, for a spell with no glyphs of its own
//   label      the colour of the words along the top; inputLabel: while entering, if different
//   slotAccent tints the row of slots (gold without it)
//   keys       {cols: four {col, lit}, dark, hard?, ghost?}: the keyboard's colours (see mgKeyLook)
//   init(game) → the element's own state, handed to the three below
//   drawBg(game, state, t)            behind everything, every frame
//   drawWatch(game, state, t, elapsed) the sequence, and whatever distracts from it
//   drawInputBg(game, state, t)       behind the keyboard
// game: {cw, ch, seq, SPELL_IDX, startTime, spawnAt (when each glyph appears, in ms), phase, dt (ms since
// the last frame, at most 50)}
function mgGlyphGame(spell, cb, opts) {
  mgPace(spell);
  castSoundsStart(opts.sound);
  const { cw, ch, TS, tileTop, tPos } = MG_BOARD;
  mgOpen(spell, opts.title, cw, ch);
  const SPELL_IDX = spell.glyphs || opts.canon,
    seq = mgSeq(spell, opts.canon, SPELL_IDX),
    playerSeq = [],
    startTime = Date.now(),
    heard = seq.map(() => ({}));
  const game = {
    cw,
    ch,
    seq,
    SPELL_IDX,
    startTime,
    spawnAt: mgSpawnTimes(seq.length),
    phase: 'watch',
    dt: 0
  };
  const state = opts.init ? opts.init(game) : {};
  let done = false,
    last = startTime;

  function onPointer(e) {
    if (done || game.phase !== 'input') return;
    e.preventDefault();
    const p = mgPoint(e),
      ai = tPos.findIndex(k => p.x >= k.x && p.x < k.x + TS && p.y >= k.y && p.y < k.y + TS);
    if (ai < 0) return;
    if (!SPELL_IDX.includes(ai)) {
      // a greyed-out key does nothing; on Hard, where none are, it breaks the cast
      if (diffName === 'hard' && mgKnows(ai)) finish(false, 'forbidden', ai);
      return;
    }
    if (ai !== seq[playerSeq.length]) return finish(false, 'wrong', ai);
    playerSeq.push(ai);
    mgTapSound(ai);
    if (playerSeq.length === seq.length) finish(true);
  }

  function finish(ok, reason, wrongAi) {
    if (done) return;
    done = true;
    mgClose(onPointer);
    draw(); // the last tap, for mgEnd to hold
    mgEnd(ok, { cw, ch, seq, playerSeq, tPos, TS, tileTop, reason, wrongAi }, cb);
  }

  function draw() {
    const t = Date.now(),
      elapsed = t - startTime;
    game.dt = Math.min(50, t - last);
    last = t;
    if (game.phase === 'watch' && elapsed >= MG_WATCH_MS) {
      game.phase = 'input';
      mgCountdown(() => finish(false, 'timeout'));
    }
    opts.drawBg(game, state, t);
    if (game.phase === 'watch') drawWatch(t, elapsed);
    else drawInput(t);
  }

  function drawWatch(t, elapsed) {
    opts.drawWatch(game, state, t, elapsed);
    seq.forEach((ai, i) => elapsed >= game.spawnAt[i] && mgHear(heard[i], ai));
    mgDrawLabel(opts.watchText, opts.label);
  }

  function drawInput(t) {
    opts.drawInputBg(game, state, t);
    MG_SYMS.forEach((_, ai) => mgDrawBoardKey(ai, mgKeyLook(ai, SPELL_IDX, opts.keys)));
    mgDrawLabel(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, opts.inputLabel || opts.label);
    mgDrawSlots(seq, playerSeq, cw, tileTop, opts.slotAccent);
  }

  function frame() {
    if (done) return;
    draw();
    mazeRAF = requestAnimationFrame(frame);
  }
  mc.addEventListener('pointerdown', onPointer);
  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(frame);
}
