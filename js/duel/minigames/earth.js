// Earth: the Stone Rune Fall. Rune-carved boulders drop from the cave roof, slam into the quaking floor and
// rest there, left to right in order (shuffled spots were the hardest game to read with the sound off).

const PEBBLE_COLS = ['#5a4a3a', '#6b5a44', '#4a3e32', '#7a6650', '#554433'];
const ROCK_FLOOR = MG_BOARD.ch - 40,
  ROCK_R = 26,
  ROCK_TOP = -ROCK_R - 4,
  ROCK_REST = ROCK_FLOOR - ROCK_R + 4, // where a boulder's middle comes to rest
  ROCK_LEDGE = 44; // five or more don't fit in a row: every other one rests this much higher
const ROCK_FALL_MS = 550,
  ROCK_GRAV = (2 * (ROCK_REST - ROCK_TOP)) / (ROCK_FALL_MS * ROCK_FALL_MS), // px/ms²
  ROCK_BOUNCE_MS = 220,
  ROCK_JOLT_MS = 300,
  ROCK_QUAKE = 3.5; // px

// A small glyph tumbling down in dull stone: noise
function newPebble(y) {
  return {
    x: _rng() * MG_BOARD.cw,
    y,
    vy: 0.05 + _rng() * 0.12,
    sz: 9 + _rng() * 11,
    ai: Math.floor(_rng() * 12),
    col: PEBBLE_COLS[Math.floor(_rng() * 5)],
    rot: _rng() * Math.PI * 2,
    spin: (_rng() - 0.5) * 0.006,
    alpha: 0.2 + _rng() * 0.3
  };
}

function newRuneRock(x, ledge) {
  const rest = ROCK_REST - (ledge ? ROCK_LEDGE : 0);
  return {
    x,
    y: ROCK_TOP,
    rest,
    fallMs: Math.sqrt((2 * (rest - ROCK_TOP)) / ROCK_GRAV),
    landed: false,
    tilt: (_rng() - 0.5) * 0.25,
    wob: 0,
    outline: Array.from({ length: 9 }, (_, k) => ({
      a: (k / 9) * Math.PI * 2 + (_rng() - 0.5) * 0.3,
      r: ROCK_R * (0.82 + _rng() * 0.3)
    }))
  };
}

// n puffs of dust from the floor at x: `big` under a boulder, small under a pebble
function kickDust(dust, x, n, big) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI + _rng() * Math.PI,
      sp = (big ? 0.06 : 0.03) + _rng() * (big ? 0.12 : 0.05);
    dust.push({
      x: x + (_rng() - 0.5) * (big ? 40 : 10),
      y: ROCK_FLOOR - 2,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      sz: (big ? 3 : 1.5) + _rng() * (big ? 5 : 2),
      life: 1,
      dec: (big ? 0.0012 : 0.002) + _rng() * 0.001
    });
  }
}

// A crack running out both ways from x
function crackFloor(cracks, x) {
  for (const side of [-1, 1]) {
    let px = x,
      py = ROCK_FLOOR;
    const arm = [{ x: px, y: py }];
    for (let k = 0; k < 4; k++) {
      px += side * (5 + _rng() * 9);
      py += 2 + _rng() * 6;
      arm.push({ x: px, y: py });
    }
    cracks.push(arm);
  }
}

// A rumble that surges in waves, and a jolt as each boulder lands
function shakeCave(s, elapsed) {
  const since = elapsed - s.joltAt,
    jolt = since < ROCK_JOLT_MS ? 7 * (1 - since / ROCK_JOLT_MS) : 0,
    quake = ROCK_QUAKE * (0.55 + 0.45 * Math.sin(elapsed / 420) * Math.sin(elapsed / 1130));
  mx.translate(
    Math.sin(elapsed / 23) * quake + (_rng() - 0.5) * jolt * 2,
    Math.sin(elapsed / 31 + 1.7) * quake * 0.6 + (_rng() - 0.5) * jolt
  );
}

function drawCaveFloor(g, cracks) {
  const fg = mx.createLinearGradient(0, ROCK_FLOOR, 0, g.ch);
  fg.addColorStop(0, '#5a4632');
  fg.addColorStop(0.15, '#3a2c1e');
  fg.addColorStop(1, '#1a120a');
  mx.fillStyle = fg;
  mx.fillRect(-10, ROCK_FLOOR, g.cw + 20, g.ch - ROCK_FLOOR + 10);
  mx.strokeStyle = '#8a6a48';
  mx.lineWidth = 1.5;
  mx.beginPath();
  mx.moveTo(-10, ROCK_FLOOR);
  mx.lineTo(g.cw + 10, ROCK_FLOOR);
  mx.stroke();
  mx.strokeStyle = '#0e0904';
  cracks.forEach(arm => {
    mx.beginPath();
    arm.forEach((p, k) => (k ? mx.lineTo(p.x, p.y) : mx.moveTo(p.x, p.y)));
    mx.stroke();
  });
}

// Fall, land (dust, a crack and a jolt), bounce, then rattle in the quake
function moveRuneRock(r, i, age, elapsed, s) {
  if (age < r.fallMs) {
    r.y = ROCK_TOP + 0.5 * ROCK_GRAV * age * age;
    return;
  }
  if (!r.landed) {
    r.landed = true;
    s.joltAt = elapsed;
    kickDust(s.dust, r.x, 16, true);
    crackFloor(s.cracks, r.x);
  }
  const b = (age - r.fallMs) / ROCK_BOUNCE_MS;
  r.y = r.rest - (b < 1 ? Math.sin(Math.PI * b) * 10 * (1 - b) : 0);
  r.wob = Math.sin(elapsed / 55 + i * 2.1) * 0.05;
}

function drawRuneRock(r, ai) {
  // its shadow on the floor grows as it nears
  const near = Math.max(0, Math.min(1, (r.y - ROCK_TOP) / (r.rest - ROCK_TOP)));
  mx.save();
  mx.globalAlpha = 0.15 + 0.35 * near;
  mx.fillStyle = '#000';
  mx.beginPath();
  mx.ellipse(r.x, r.rest + ROCK_R - 2, ROCK_R * (0.4 + 0.6 * near), 4, 0, 0, Math.PI * 2);
  mx.fill();
  mx.restore();

  mx.save();
  mx.translate(r.x, r.y);
  mx.rotate(r.tilt + r.wob);
  mx.beginPath();
  r.outline.forEach((p, k) => {
    const x = Math.cos(p.a) * p.r,
      y = Math.sin(p.a) * p.r;
    k ? mx.lineTo(x, y) : mx.moveTo(x, y);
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
  mx.rotate(-r.tilt * 0.5);
  mgSeqRune(ai, 0, 1, { glow: 24, size: 32 }); // the rune carved in it
  mx.restore();
}

function drawDust(dust, dt) {
  mx.fillStyle = '#a08668';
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
    mx.beginPath();
    mx.arc(d.x, d.y, d.sz * (1.6 - d.life * 0.6), 0, Math.PI * 2);
    mx.fill();
  }
}

function launchRockfallPattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'earth',
    title: 'Stone Rune Fall',
    watchText: 'Watch the rune stones fall!',
    label: '#e0b070',
    canon: [1, 2, 3, 8], // Δ ∇ Ψ ⊕
    keys: {
      dark: '#140e08',
      cols: [
        { col: '#7a5a36', lit: '#e0b070' },
        { col: '#5c4a3a', lit: '#c8a888' },
        { col: '#6b5530', lit: '#d8b060' },
        { col: '#8a6a40', lit: '#f0c880' }
      ]
    },
    init: g => {
      const long = g.seq.length > 4,
        noise = Array.from({ length: 30 }, () => newPebble(_rng() * ROCK_FLOOR)),
        xs = mgSpread(g.seq.length, 30, long ? 6 : 16);
      return {
        noise,
        rocks: xs.map((x, i) => newRuneRock(x, long && i % 2)),
        dust: [],
        cracks: [],
        joltAt: -1e9
      };
    },
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.45, g.cw * 0.95, [
        [0, '#2a2018'],
        [0.6, '#16100b'],
        [1, '#070504']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      mx.save();
      shakeCave(s, elapsed);
      drawCaveFloor(g, s.cracks);
      s.noise.forEach(f => {
        f.vy += 0.0004 * g.dt;
        f.y += f.vy * g.dt;
        f.rot += f.spin * g.dt;
        if (f.y > ROCK_FLOOR - f.sz * 0.4) {
          kickDust(s.dust, f.x, 2, false);
          Object.assign(f, newPebble(-20));
        }
        mgNoiseRune(f, f.alpha, { rot: f.rot, glow: 3, glowCol: '#000' });
      });
      const falling = s.rocks.filter((_, i) => elapsed >= g.spawnAt[i]);
      falling.forEach((r, i) => {
        moveRuneRock(r, i, elapsed - g.spawnAt[i], elapsed, s);
        drawRuneRock(r, g.seq[i]);
      });
      // the badges go over every boulder, or a long sequence's higher row would hide the lower row's
      falling.forEach((r, i) => mgOrderBadge(i, r.x, r.y, '#ffcc00', { dx: 20, dy: -ROCK_R - 6 }));
      drawDust(s.dust, g.dt);
      mx.restore();
    },
    drawInputBg: (g, s) =>
      s.noise.slice(0, 12).forEach(f => {
        f.y += f.vy * 0.3 * g.dt;
        if (f.y > g.ch + 20) Object.assign(f, newPebble(-20));
        mgNoiseRune(f, f.alpha * 0.3);
      })
  });
}
