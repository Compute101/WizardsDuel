// Fire: glyphs rising through flame. The model for the other glyph games.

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
