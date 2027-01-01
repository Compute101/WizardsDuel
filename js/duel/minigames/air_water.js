// Air (Gale of Runes) and Water (Tide of Runes), and the runner they share, which a new glyph game can use.

// Both follow the Inferno reference (launchPatternEcho): watch MG_WATCH_MS while the white sequence glyphs
// (coloured glow, order badge) move among noise glyphs, then repeat them on the 3×4 Arcana keyboard within
// MG_INPUT_S, ending through mgEnd. mgGlyphGame runs the shared part (timer, input, keyboard, slots, end);
// each element supplies its scenery and how its glyphs move (opts.drawWatch / opts.drawInputBg).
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

function mgGlyphGame(spell, cb, opts) {
  let done = false;
  document.getElementById('pztitle').textContent = opts.title;
  document.getElementById('pzspell').textContent = spell.icon + ' Casting: ' + spell.name;
  setDpadVisible(false);
  const SPELL_IDX = spell.glyphs || opts.canon;
  const TS = 72,
    GAP = 6,
    PAD = 10,
    cw = PAD * 2 + TS * 3 + GAP * 2,
    ch = 380;
  mc.width = cw;
  mc.height = ch;
  mc.style.width = Math.min(cw, (window.innerWidth || 360) - 32) + 'px';
  mc.style.height = 'auto';
  const tileAreaH = TS * 4 + GAP * 3,
    tileTop = ch - PAD - tileAreaH;
  const tPos = Array.from({ length: 12 }, (_, i) => ({
    x: PAD + (i % 3) * (TS + GAP),
    y: tileTop + Math.floor(i / 3) * (TS + GAP)
  }));
  const seq = mgSeq(spell, opts.canon, SPELL_IDX),
    playerSeq = [];
  let phase = 'watch',
    timeLeft = MG_INPUT_S,
    watchDone = false;
  const timerEl = document.getElementById('pztimer');
  timerEl.textContent = '—';
  timerEl.classList.remove('urgent');
  const startTime = Date.now();
  const game = {
    cw,
    ch,
    seq,
    SPELL_IDX,
    startTime,
    // spawn times spread over the watch, the last one at the halfway mark (MG_GLYPH_MS on screen at least)
    spawnAt: (() => {
      const d = 300,
        iv = mgSpawnInterval(seq.length, d, MG_GLYPH_MS);
      return seq.map((_, i) => d + i * iv + mgGapBefore(i));
    })(),
    heard: seq.map(() => ({}))
  };
  const state = opts.init ? opts.init(game) : {};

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
    const rect = mc.getBoundingClientRect(),
      sx = mc.width / rect.width,
      sy = mc.height / rect.height;
    const px = (e.clientX - rect.left) * sx,
      py = (e.clientY - rect.top) * sy;
    for (let ai = 0; ai < 12; ai++) {
      const tp = tPos[ai];
      if (px >= tp.x && px < tp.x + TS && py >= tp.y && py < tp.y + TS) {
        if (!SPELL_IDX.includes(ai)) {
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
  // A sequence glyph: white, its own coloured glow, and its order badge
  game.drawSeqGlyph = (ai, i, x, y, alpha, rot) => {
    if (alpha <= 0.01) return;
    mx.save();
    mx.globalAlpha = alpha;
    mx.translate(x, y);
    mx.rotate(rot || 0);
    mx.shadowColor = MG_ALPHA_GLOW[ai];
    mx.shadowBlur = 32;
    mx.fillStyle = '#ffffff';
    mx.font = 'bold 40px serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(MG_SYMS[ai], 0, 0);
    mx.restore();
    mx.save();
    mx.globalAlpha = alpha;
    mx.shadowColor = opts.badge;
    mx.shadowBlur = 10;
    mx.fillStyle = opts.badge;
    mx.font = 'bold 11px Cinzel,serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(i + 1, x + 22, y - 22);
    mx.restore();
  };
  function draw() {
    const t = Date.now(),
      elapsed = t - startTime;
    opts.drawBg(game, state, t);
    if (phase === 'watch' && !watchDone && elapsed >= MG_WATCH_MS) {
      watchDone = true;
      phase = 'input';
      timerEl.textContent = timeLeft;
      startTimer();
    }
    if (phase === 'watch') {
      opts.drawWatch(game, state, t, elapsed);
      game.seq.forEach((ai, i) => elapsed >= game.spawnAt[i] && mgHear(game.heard[i], ai));
      mx.globalAlpha = 1;
      mx.shadowBlur = 0;
      mx.fillStyle = opts.badge;
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(opts.watchText, cw / 2, 4);
    }
    if (phase === 'input') {
      if (opts.drawInputBg) opts.drawInputBg(game, state, t);
      const isHard = diffName === 'hard';
      for (let ai = 0; ai < 12; ai++) {
        const tp = tPos[ai],
          si = SPELL_IDX.indexOf(ai),
          isSpell = si !== -1;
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
          bgCol = '#2d1a3d';
          bgDark = '#100820';
          strokeCol = '#44285888';
          textCol = '#7755aa';
          blur = 4;
          textAlpha = 1;
        } else if (isSpell) {
          const k = opts.keyCols[si];
          bgCol = k.col;
          bgDark = opts.keyDark;
          strokeCol = k.col + '88';
          textCol = k.lit;
          blur = 8;
          textAlpha = 1;
        } else {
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
        mx.fillText(MG_SYMS[ai], tp.x + TS / 2, tp.y + TS / 2);
        mx.restore();
      }
      mx.fillStyle = opts.badge;
      mx.font = 'bold 10px Cinzel,serif';
      mx.textAlign = 'center';
      mx.textBaseline = 'top';
      mx.fillText(`Repeat the sequence: ${playerSeq.length}/${seq.length}`, cw / 2, 4);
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

// Air: runes ride gusts in from the left, loop once in an eddy mid-screen, and blow away right.
// Noise glyphs streak sideways on the wind; thin wind lines curl across a pale sky.
const GALE_TRAVEL_MS = MG_GLYPH_MS * 1.15; // left edge to right edge

function launchGalePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('air');
  mgGlyphGame(spell, cb, {
    title: 'Gale of Runes',
    watchText: 'Catch the white runes on the wind!',
    badge: '#e8fff8',
    canon: [1, 0, 7, 11],
    keyDark: '#061a1c',
    keyCols: [
      { col: '#5fb8b0', lit: '#e8fff8' },
      { col: '#4aa0a8', lit: '#d8fbff' },
      { col: '#7ac8c0', lit: '#ffffff' },
      { col: '#3f8c96', lit: '#c8f4ec' }
    ],
    init: g => ({
      gusts: Array.from({ length: 9 }, () => ({
        y: Math.random() * g.ch,
        len: 40 + Math.random() * 90,
        spd: 0.18 + Math.random() * 0.25,
        ph: Math.random() * 6.28,
        x: Math.random() * g.cw
      })),
      noise: Array.from({ length: 38 }, () => ({
        x: Math.random() * g.cw,
        y: Math.random() * g.ch,
        spd: 0.08 + Math.random() * 0.18,
        ai: Math.floor(Math.random() * 12),
        sz: 9 + Math.random() * 12,
        ph: Math.random() * 6.28,
        a: 0.12 + Math.random() * 0.22
      })),
      rows: g.seq.map(
        (_, i) => g.ch * (0.24 + 0.5 * ((i + 0.5) / g.seq.length)) + (Math.random() - 0.5) * 18
      ),
      last: Date.now()
    }),
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#123236');
      bg.addColorStop(0.55, '#0a2024');
      bg.addColorStop(1, '#040d10');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      const dt = Math.min(50, t - s.last);
      s.last = t;
      // wind lines: thin curved streaks drifting right
      mx.save();
      mx.lineCap = 'round';
      s.gusts.forEach(w => {
        w.x += w.spd * dt;
        if (w.x - w.len > g.cw) {
          w.x = -10;
          w.y = Math.random() * g.ch;
        }
        mx.strokeStyle = 'rgba(200,244,236,.16)';
        mx.lineWidth = 1.4;
        mx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const px = w.x - w.len + (k / 12) * w.len,
            py = w.y + Math.sin(px / 38 + w.ph + t / 700) * 5;
          k ? mx.lineTo(px, py) : mx.moveTo(px, py);
        }
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      // noise runes blown sideways along wavy paths
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) {
          f.x = -20;
          f.y = Math.random() * g.ch;
          f.ai = Math.floor(Math.random() * 12);
        }
        const yy = f.y + Math.sin(f.x / 30 + f.ph) * 8;
        mx.globalAlpha = f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 600 + f.ph)));
        mx.fillStyle = '#7aa8a4';
        mx.shadowColor = '#9fe8dc';
        mx.shadowBlur = 5;
        mx.font = `bold ${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, yy);
      });
      mx.restore();
      // sequence runes: across on a gust, one eddy loop in the middle
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const u = age / GALE_TRAVEL_MS;
        if (u > 1.05) return;
        let x = -20 + u * (g.cw + 40),
          y = s.rows[i] + Math.sin(u * 9 + i) * 7;
        const L0 = 0.38,
          L1 = 0.62; // the eddy: a full small loop
        if (u > L0 && u < L1) {
          const a = ((u - L0) / (L1 - L0)) * Math.PI * 2;
          x = -20 + L0 * (g.cw + 40) + ((u - L0) / (L1 - L0)) * (L1 - L0) * (g.cw + 40) + Math.sin(a) * 22;
          y += -Math.cos(a) * 22 + 22;
        }
        const alpha = Math.min(1, age / 300) * Math.min(1, (1.05 - u) / 0.12);
        g.drawSeqGlyph(ai, i, x, y, alpha, Math.sin(t / 500 + i) * 0.18);
      });
    },
    drawInputBg: (g, s, t) => {
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.slice(0, 12).forEach(f => {
        f.x += f.spd * 6;
        if (f.x > g.cw + 20) f.x = -20;
        mx.globalAlpha = f.a * 0.22;
        mx.fillStyle = '#7aa8a4';
        mx.font = `${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y);
      });
      mx.restore();
    }
  });
}

// Water: runes surface through ripples, bob on the swell while waves wash them sideways, then sink.
// Noise glyphs drift deep in the current; wave bands roll across the surface.
const TIDE_RISE_MS = 500,
  TIDE_SINK_MS = 500;

function launchTidePattern(spell, cb) {
  mgPace(spell);
  castSoundsStart('water');
  mgGlyphGame(spell, cb, {
    title: 'Tide of Runes',
    watchText: 'Watch the white runes surface!',
    badge: '#9fd0ff',
    canon: [2, 5, 4, 11],
    keyDark: '#020a1c',
    keyCols: [
      { col: '#1d5fb8', lit: '#9fd0ff' },
      { col: '#2a78c8', lit: '#cfe6ff' },
      { col: '#14468c', lit: '#7fb8ff' },
      { col: '#3a8cff', lit: '#e0f0ff' }
    ],
    init: g => {
      const surf = g.ch * 0.42;
      return {
        surf,
        ripples: [],
        noise: Array.from({ length: 30 }, () => ({
          x: Math.random() * g.cw,
          y: surf + 30 + Math.random() * (g.ch - surf - 40),
          spd: (Math.random() < 0.5 ? -1 : 1) * (0.02 + Math.random() * 0.06),
          ai: Math.floor(Math.random() * 12),
          sz: 10 + Math.random() * 12,
          ph: Math.random() * 6.28,
          a: 0.1 + Math.random() * 0.2
        })),
        cols: g.seq.map((_, i) =>
          Math.max(30, Math.min(g.cw - 30, g.cw * ((i + 0.5) / g.seq.length) + (Math.random() - 0.5) * 20))
        ),
        surfaced: g.seq.map(() => false),
        last: Date.now()
      };
    },
    drawBg: (g, s, t) => {
      const bg = mx.createLinearGradient(0, 0, 0, g.ch);
      bg.addColorStop(0, '#0a1a33');
      bg.addColorStop(0.42, '#0a2a55');
      bg.addColorStop(1, '#020814');
      mx.fillStyle = bg;
      mx.fillRect(0, 0, g.cw, g.ch);
      // rolling wave bands
      mx.save();
      [
        [s.surf, 'rgba(120,180,255,.35)', 2],
        [s.surf + 26, 'rgba(90,150,240,.18)', 1.4],
        [s.surf + 64, 'rgba(60,120,220,.12)', 1.2]
      ].forEach(([y0, col, lw], k) => {
        mx.strokeStyle = col;
        mx.lineWidth = lw;
        mx.beginPath();
        for (let x = 0; x <= g.cw; x += 6) {
          const y =
            y0 + Math.sin(x / 34 + t / (520 + k * 160) + k) * (4 - k) + Math.sin(x / 13 - t / 400) * 1.2;
          x ? mx.lineTo(x, y) : mx.moveTo(x, y);
        }
        mx.stroke();
      });
      // ripple rings where runes broke the surface
      s.ripples = s.ripples.filter(r => t - r.t < 1200);
      s.ripples.forEach(r => {
        const u = (t - r.t) / 1200;
        mx.strokeStyle = `rgba(180,220,255,${0.6 * (1 - u)})`;
        mx.lineWidth = 1.5;
        mx.beginPath();
        mx.ellipse(r.x, r.y, 8 + u * 46, (8 + u * 46) * 0.28, 0, 0, Math.PI * 2);
        mx.stroke();
      });
      mx.restore();
    },
    drawWatch: (g, s, t, el) => {
      const dt = 16;
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.forEach(f => {
        f.x += f.spd * dt;
        if (f.x > g.cw + 20) f.x = -20;
        if (f.x < -20) f.x = g.cw + 20;
        mx.globalAlpha = f.a * (0.6 + 0.4 * Math.abs(Math.sin(t / 800 + f.ph)));
        mx.fillStyle = '#1e4f9a';
        mx.shadowColor = '#3a8cff';
        mx.shadowBlur = 6;
        mx.font = `bold ${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y + Math.sin(t / 900 + f.ph) * 5);
      });
      mx.restore();
      g.seq.forEach((ai, i) => {
        const age = el - g.spawnAt[i];
        if (age < 0) return;
        const hold = MG_GLYPH_MS,
          life = TIDE_RISE_MS + hold + TIDE_SINK_MS;
        if (age > life) return;
        const floatY = s.surf - 14 + (g.seq.length > 4 ? (i % 2) * 46 : 0); // a long sequence bobs at two depths
        let y, alpha;
        if (age < TIDE_RISE_MS) {
          const u = age / TIDE_RISE_MS;
          y = g.ch - 10 - (g.ch - 10 - floatY) * (1 - Math.pow(1 - u, 2));
          alpha = u;
        } else if (age < TIDE_RISE_MS + hold) {
          if (!s.surfaced[i]) {
            s.surfaced[i] = true;
            s.ripples.push({ x: s.cols[i], y: s.surf, t });
          }
          y = floatY + Math.sin((age - TIDE_RISE_MS) / 330 + i) * 6;
          alpha = 1;
        } else {
          const u = (age - TIDE_RISE_MS - hold) / TIDE_SINK_MS;
          y = floatY + u * 60;
          alpha = 1 - u;
        }
        const x = s.cols[i] + Math.sin(age / 600 + i * 1.7) * 16; // washed sideways by the waves
        g.drawSeqGlyph(ai, i, x, y, alpha, Math.sin(age / 700 + i) * 0.15);
      });
    },
    drawInputBg: (g, s, t) => {
      mx.save();
      mx.textAlign = 'center';
      mx.textBaseline = 'middle';
      s.noise.slice(0, 10).forEach(f => {
        mx.globalAlpha = f.a * 0.25;
        mx.fillStyle = '#1e4f9a';
        mx.font = `${f.sz}px serif`;
        mx.fillText(MG_SYMS[f.ai], f.x, f.y);
      });
      mx.restore();
    }
  });
}
