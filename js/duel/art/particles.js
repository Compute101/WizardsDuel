// Particles and the numbers that float off a hit.

function tickParts() {
  gs.parts = gs.parts.filter(p => p.life > 0);
  gs.parts.forEach(p => {
    p.x += p.vx * fk;
    p.y += p.vy * fk;
    if (!p.noGrav) p.vy += 0.18 * fk;
    p.life -= p.dec * fk;
    bx.globalAlpha = p.fin ? p.life * Math.min(1, (1 - p.life) / p.fin) : p.life; // p.fin: share of its life spent fading in
    bx.fillStyle = p.col;
    bx.shadowColor = p.col;
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
    bx.fill();
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}

function spawnParts(x, y, col, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = _rng() * Math.PI * 2,
      sp = 1.5 + _rng() * 3.5;
    gs.parts.push({
      x,
      y,
      col,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.5,
      sz: 2 + _rng() * 3,
      life: 1,
      dec: 0.022 + _rng() * 0.03
    });
  }
}

function tickFloats() {
  gs.floats = gs.floats.filter(f => f.life > 0);
  gs.floats.forEach(f => {
    f.y -= 0.55 * fk;
    f.life -= 0.016 * fk;
    bx.globalAlpha = Math.min(1, f.life * 3);
    bx.fillStyle = f.col;
    bx.font = `bold ${f.sz}px Cinzel,serif`;
    bx.textAlign = 'center';
    bx.shadowColor = f.col;
    bx.shadowBlur = 10;
    bx.fillText(f.t, f.x, f.y);
    bx.shadowBlur = 0;
    bx.globalAlpha = 1;
  });
}

function addFloat(x, y, t, col, sz = 17) {
  gs.floats.push({ x, y, t, col, sz, life: 1 });
}
