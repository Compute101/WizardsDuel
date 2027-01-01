// Lightning.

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
