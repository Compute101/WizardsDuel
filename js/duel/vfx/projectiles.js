// Anything that flies from one wizard to another.

// o.arc: peak height (px) of a parabolic flight path instead of a straight line
function spawnProj(x1, y1, x2, y2, element, col, cb, o = {}) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  const speeds = {
    fire: 0.038,
    lightning: 0.22,
    ice: 0.045,
    arcane: 0.042,
    physical: 0.065,
    dispel: 0.05,
    manaburn: 0.056,
    dark: 0.048,
    arcaneOrb: 0.03,
    water: 0.05,
    air: 0.07,
    shark: 0.026,
    arrow: 0.06
  };
  gs.projs.push({
    x1,
    y1,
    x2,
    y2,
    progress: 0,
    speed: speeds[element] || 0.045,
    element,
    col,
    cb,
    done: false,
    arc: o.arc || 0,
    phase: _rng() * Math.PI * 2
  });
}

// Arcane strikes: pulsating blue orbs lobbed one after another, each on a parabola with its own
// random peak height. The strike's damage is split into ARCANE_ORB_DMG-point hits, one per orb
// (see elemStrikeVolley). onOrb(i) runs as orb i lands, then done() after the last.
const ARCANE_ORB_DMG = 5,
  ARCANE_ORB_GAP = 140;

function spawnArcaneVolley(x1, y1, x2, y2, n, onOrb, done) {
  if (simMode) {
    for (let i = 0; i < n; i++) onOrb(i);
    done();
    return;
  }
  let landed = 0;
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      const arc = bH * (0.08 + _rng() * 0.3); // random max height for each orb
      spawnProj(
        x1,
        y1,
        x2,
        y2,
        'arcaneOrb',
        '#4499ff',
        () => {
          onOrb(landed);
          if (++landed === n) done();
        },
        { arc }
      );
    }, i * ARCANE_ORB_GAP);
  }
}

function tickProjs() {
  gs.projs = gs.projs.filter(p => !p.done);
  gs.projs.forEach(p => {
    p.progress = Math.min(1, p.progress + p.speed * fk);
    const px = p.x1 + (p.x2 - p.x1) * p.progress;
    const py = p.y1 + (p.y2 - p.y1) * p.progress - (p.arc ? 4 * p.arc * p.progress * (1 - p.progress) : 0);
    if (p.element === 'fire') {
      bx.save();
      bx.beginPath();
      bx.arc(px, py, bH * 0.028, 0, Math.PI * 2);
      bx.fillStyle = '#ff5500';
      bx.shadowColor = '#ff6622';
      bx.shadowBlur = 22;
      bx.fill();
      bx.beginPath();
      bx.arc(px, py, bH * 0.012, 0, Math.PI * 2);
      bx.fillStyle = '#ffcc44';
      bx.shadowBlur = 10;
      bx.fill();
      bx.restore();
    } else if (p.element === 'lightning') {
      const segs = 7;
      const dx = (p.x2 - p.x1) / segs,
        dy = (p.y2 - p.y1) / segs;
      const len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) || 1;
      const nx = -(p.y2 - p.y1) / len,
        ny = (p.x2 - p.x1) / len;
      const jitter = bH * 0.022;
      bx.beginPath();
      bx.moveTo(p.x1, p.y1);
      for (let i = 1; i < segs; i++) {
        const mx = p.x1 + dx * i + nx * jitter * (i % 2 ? 1 : -1) * (0.5 + _rng() * 0.9);
        const my = p.y1 + dy * i + ny * jitter * (i % 2 ? 1 : -1) * (0.5 + _rng() * 0.9);
        bx.lineTo(mx, my);
      }
      bx.lineTo(p.x2, p.y2);
      bx.strokeStyle = '#ffffff';
      bx.lineWidth = 2.5;
      bx.shadowColor = '#ffee44';
      bx.shadowBlur = 18;
      bx.globalAlpha = 0.8 + 0.2 * _rng();
      bx.stroke();
      bx.beginPath();
      bx.moveTo(p.x1, p.y1);
      bx.lineTo(p.x2, p.y2);
      bx.strokeStyle = '#ffff99';
      bx.lineWidth = 1;
      bx.shadowBlur = 8;
      bx.stroke();
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
    } else if (p.element === 'ice') {
      bx.save();
      bx.translate(px, py);
      bx.rotate(p.progress * Math.PI * 3);
      bx.strokeStyle = '#aaeeff';
      bx.lineWidth = 2;
      bx.shadowColor = '#88ddff';
      bx.shadowBlur = 14;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        bx.beginPath();
        bx.moveTo(0, 0);
        bx.lineTo(Math.cos(a) * bH * 0.026, Math.sin(a) * bH * 0.026);
        bx.stroke();
      }
      bx.beginPath();
      bx.arc(0, 0, bH * 0.008, 0, Math.PI * 2);
      bx.fillStyle = '#ddf8ff';
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
    } else if (p.element === 'arcane') {
      const t = Date.now();
      const cols = ['#cc88ff', '#ff88cc', '#88ccff', '#ffcc44'];
      bx.save();
      bx.translate(px, py);
      for (let i = 0; i < 4; i++) {
        const a = t / 250 + (i / 4) * Math.PI * 2,
          r = bH * 0.018 * (0.5 + 0.5 * Math.sin(t / 300 + i));
        bx.globalAlpha = 0.75;
        bx.fillStyle = cols[i];
        bx.shadowColor = cols[i];
        bx.shadowBlur = 10;
        bx.beginPath();
        bx.arc(Math.cos(a) * r, Math.sin(a) * r, bH * 0.013, 0, Math.PI * 2);
        bx.fill();
      }
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'arcaneOrb') {
      // Pulsating blue orb with a faint trail
      const t = Date.now(),
        pulse = 0.75 + 0.25 * Math.sin(t / 90 + p.phase);
      bx.save();
      bx.translate(px, py);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.02 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#3388ff';
      bx.shadowColor = '#55aaff';
      bx.shadowBlur = 22 * pulse;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.008 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#e8f4ff';
      bx.shadowBlur = 8;
      bx.globalAlpha = 1;
      bx.fill();
      bx.shadowBlur = 0;
      bx.restore();
      if (_rng() < 0.5 * fk)
        gs.parts.push({
          x: px,
          y: py,
          col: '#66aaff',
          vx: (_rng() - 0.5) * 0.6,
          vy: (_rng() - 0.5) * 0.6,
          sz: 1.5 + _rng() * 1.5,
          life: 0.7,
          dec: 0.04,
          noGrav: true
        });
    } else if (p.element === 'arrow') {
      // An arrow: a shaft, a head and fletching, pointing along its flight
      const ang =
          Math.atan2(p.y2 - p.y1, p.x2 - p.x1) - (p.arc ? Math.cos(p.progress * Math.PI) * p.arc * 4 : 0),
        L = bH * 0.07;
      bx.save();
      bx.translate(px, py);
      bx.rotate(ang);
      bx.strokeStyle = '#8a6a40';
      bx.lineWidth = 2;
      bx.beginPath();
      bx.moveTo(-L, 0);
      bx.lineTo(L * 0.4, 0);
      bx.stroke();
      bx.fillStyle = '#d8dde8';
      bx.beginPath();
      bx.moveTo(L * 0.55, 0);
      bx.lineTo(L * 0.35, -L * 0.09);
      bx.lineTo(L * 0.35, L * 0.09);
      bx.fill();
      bx.fillStyle = '#e8e0c8';
      bx.beginPath();
      bx.moveTo(-L, 0);
      bx.lineTo(-L * 1.15, -L * 0.1);
      bx.lineTo(-L * 0.8, 0);
      bx.lineTo(-L * 1.15, L * 0.1);
      bx.fill();
      bx.restore();
    } else if (p.element === 'shark') {
      // Fathom darts across, swimming through the air, nose first
      const dirX = p.x2 >= p.x1 ? 1 : -1,
        sw = Math.sin(p.progress * Math.PI * 3) * bH * 0.012;
      drawShark(px, py + sw, bH * 0.16, dirX, Date.now(), 1, Math.cos(p.progress * Math.PI * 3) * 0.12);
    } else if (p.element === 'water') {
      // A water bolt: a bright core with a trail of droplets
      const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1),
        r = bH * 0.016;
      for (let k = 1; k <= 5; k++) {
        bx.globalAlpha = 0.5 - k * 0.08;
        bx.fillStyle = '#5aa8ff';
        bx.beginPath();
        bx.arc(
          px - Math.cos(ang) * k * r * 1.3,
          py - Math.sin(ang) * k * r * 1.3 + Math.sin(k * 2 + Date.now() / 90) * 2,
          r * (1 - k * 0.14),
          0,
          6.28
        );
        bx.fill();
      }
      bx.globalAlpha = 1;
      bx.shadowColor = '#5aa8ff';
      bx.shadowBlur = 14;
      bx.fillStyle = '#d8ecff';
      bx.beginPath();
      bx.arc(px, py, r, 0, 6.28);
      bx.fill();
      bx.shadowBlur = 0;
    } else if (p.element === 'air') {
      // A gust: three pale streaks curling around each other
      const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1),
        t = Date.now();
      bx.save();
      bx.translate(px, py);
      bx.rotate(ang);
      bx.strokeStyle = 'rgba(220,255,248,.8)';
      bx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        bx.lineWidth = 2 - k * 0.4;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10,
            xx = -u * bH * 0.09,
            yy = Math.sin(u * 7 + t / 80 + k * 2.1) * bH * 0.012;
          j ? bx.lineTo(xx, yy) : bx.moveTo(xx, yy);
        }
        bx.stroke();
      }
      bx.restore();
    } else if (p.element === 'physical') {
      const dir = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
      bx.save();
      bx.translate(px, py);
      bx.rotate(dir);
      bx.strokeStyle = p.col;
      bx.lineWidth = 2.5;
      bx.shadowColor = p.col;
      bx.shadowBlur = 8;
      bx.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * bH * 0.013;
        bx.beginPath();
        bx.moveTo(-bH * 0.035, off);
        bx.lineTo(bH * 0.035, off);
        bx.stroke();
      }
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'dispel') {
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      const pulse = 0.8 + 0.2 * Math.sin(t / 120);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.024 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#ffaaff';
      bx.shadowColor = '#ff88ff';
      bx.shadowBlur = 20 * pulse;
      bx.globalAlpha = 0.85;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.01 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#ffffff';
      bx.shadowBlur = 8;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.restore();
    } else if (p.element === 'manaburn') {
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      const pulse = 0.7 + 0.3 * Math.sin(t / 100);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.026 * pulse, 0, Math.PI * 2);
      bx.fillStyle = '#cc44ff';
      bx.shadowColor = '#aa00ff';
      bx.shadowBlur = 24 * pulse;
      bx.globalAlpha = 0.9;
      bx.fill();
      bx.beginPath();
      bx.arc(0, 0, bH * 0.01, 0, Math.PI * 2);
      bx.fillStyle = '#220033';
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.fill();
      bx.restore();
    } else if (p.element === 'dark') {
      // Shadow orb with the four Dark runes circling it, as in the Shadow Circle minigame
      const t = Date.now();
      bx.save();
      bx.translate(px, py);
      bx.beginPath();
      bx.arc(0, 0, bH * 0.016, 0, Math.PI * 2);
      bx.fillStyle = '#1a0628';
      bx.shadowColor = '#aa44ff';
      bx.shadowBlur = 18;
      bx.fill();
      bx.font = `bold ${Math.round(bH * 0.034)}px serif`;
      bx.textAlign = 'center';
      bx.textBaseline = 'middle';
      DARK_RUNES.forEach((g, i) => {
        const a = t / 220 + (i / 4) * Math.PI * 2,
          r = bH * 0.045;
        bx.globalAlpha = 0.9;
        bx.fillStyle = '#ffffff';
        bx.shadowColor = g.glow;
        bx.shadowBlur = 10;
        bx.fillText(g.sym, Math.cos(a) * r, Math.sin(a) * r * 0.6);
      });
      bx.shadowBlur = 0;
      bx.globalAlpha = 1;
      bx.textBaseline = 'alphabetic';
      bx.restore();
    }
    if (p.progress >= 1) {
      p.done = true;
      if (p.cb) p.cb();
    }
  });
}
