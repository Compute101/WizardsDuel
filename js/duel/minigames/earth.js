// Earth: Rockfall.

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
