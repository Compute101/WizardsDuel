// Arcane: the ether drift.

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
