// What a duel is fought in front of: the painted arenas, and the drawn ones behind them as a fallback.

// Painted arena backdrops (backgrounds/<name>.jpg). Each character's `arena` in characters.json
// names its home ground; a duel is fought on the opponent's (p2Key), like the old procedural
// backgrounds. A character with no `arena` uses ARENA_DEFAULT; null there, or an image that
// hasn't loaded yet, falls back to the procedural per-opponent backgrounds below.
const ARENA_DEFAULT = 'library'; // 'library' (gothic library) or 'ruins' (moonlit ruined streets)
const ARENA_DIM = 0.22; // dark wash over the painting so wizards and spell effects stand out
const arenaImgs = {}; // name -> {img, ready}, loaded on first use

function arenaName(key) {
  if (exploreFight) return exploreFight.arena || 'ruins';
  const d = defOf(key);
  return (d && d.arena) || ARENA_DEFAULT;
} // Explore fights: the ruined streets   // fighters (Echoes) carry an arena too

function arenaFor(key) {
  const name = arenaName(key);
  if (!name) return null;
  let a = arenaImgs[name];
  if (!a) {
    a = arenaImgs[name] = { img: new Image(), ready: false };
    a.img.onload = () => {
      a.ready = true;
    };
    a.img.src = 'backgrounds/' + name + '.jpg';
  }
  return a;
}

function arenaBgActive() {
  const a = arenaFor(p2Key);
  return !!(a && a.ready);
}

// Cover the whole canvas, floor kept at the bottom of the scene (where the wizards stand);
// any band above or below the scene fades into the room's darkness instead of being stretched.
function drawArenaImage() {
  const im = arenaFor(p2Key).img,
    iw = im.naturalWidth,
    ih = im.naturalHeight;
  const top = -bOffY,
    bot = bc.height - bOffY;
  bx.fillStyle = '#07040c';
  bx.fillRect(0, top, bW, bot - top);
  const s = Math.max(bW / iw, bH / ih),
    dw = iw * s,
    dh = ih * s;
  const dx = (bW - dw) / 2,
    dy = bH - dh;
  bx.drawImage(im, dx, dy, dw, dh);
  bx.fillStyle = `rgba(6,3,14,${ARENA_DIM})`;
  bx.fillRect(0, top, bW, bot - top);
  if (dy > top) {
    // band above the painting
    const g = bx.createLinearGradient(0, dy, 0, dy + bH * 0.12);
    g.addColorStop(0, 'rgba(7,4,12,1)');
    g.addColorStop(1, 'rgba(7,4,12,0)');
    bx.fillStyle = g;
    bx.fillRect(0, dy, bW, bH * 0.12);
  }
  if (bot > bH) {
    // band below the scene: the floor sinks into shadow
    const g = bx.createLinearGradient(0, bH - bH * 0.06, 0, bH);
    g.addColorStop(0, 'rgba(7,4,12,0)');
    g.addColorStop(1, 'rgba(7,4,12,1)');
    bx.fillStyle = g;
    bx.fillRect(0, bH - bH * 0.06, bW, bH * 0.06);
  }
  seatRunes();
}

function drawBG() {
  if (arenaBgActive()) {
    drawArenaImage();
    return;
  }
  (
    ({
      eldrin: drawBG_moonlight,
      mal: drawBG_hellfire,
      sylvara: drawBG_forest,
      aurelia: drawBG_dawn,
      gnash: drawBG_storm,
      ponder: drawBG_astral,
      skadi: drawBG_winter,
      cinder: drawBG_embers,
      zakkit: drawBG_arc,
      mary: drawBG_holy,
      mordant: drawBG_abyss,
      durin: drawBG_stone
    })[p2Key] || drawBG_moonlight
  )();
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16),
    g = parseInt(hex.slice(3, 5), 16),
    b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

// sy < 1 flattens the ring onto the floor (seen in perspective)
function runeRing(cx, cy, r, c, sy = 1) {
  bx.save();
  bx.translate(cx, cy);
  bx.scale(1, sy);
  bx.translate(-cx, -cy);
  bx.strokeStyle = c;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.arc(cx, cy, r, 0, Math.PI * 2);
  bx.stroke();
  bx.beginPath();
  bx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
  bx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    bx.beginPath();
    bx.moveTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6);
    bx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    bx.stroke();
  }
  bx.restore();
}

function drawBG_moonlight() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#09041a');
  g.addColorStop(1, '#1a0830');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [300, 6],
    [380, 18],
    [440, 12],
    [60, 30],
    [250, 25],
    [420, 5]
  ].forEach(([sx, sy]) => {
    bx.globalAlpha = 0.3 + 0.4 * Math.sin(Date.now() / 900 + sx);
    bx.fillStyle = '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.fillStyle = '#e8d4a0';
  bx.shadowColor = '#e8d4a0';
  bx.shadowBlur = 20;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.1, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#09041a';
  bx.shadowBlur = 0;
  bx.beginPath();
  bx.arc(bW * 0.5 + bH * 0.04, bH * 0.14, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a0a30');
  gg.addColorStop(1, '#0a0418');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(138,58,170,0.38)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_hellfire() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#0d0000');
  g.addColorStop(1, '#2d0606');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [[30], [90], [150], [230], [310], [370], [440], [60], [200], [420]].forEach(([ex], i) => {
    const rise = (t / 2000 + i * 0.3) % 1;
    const y = bH * (0.72 - rise * 0.65);
    bx.globalAlpha = rise < 0.8 ? 0.7 * Math.abs(Math.sin(t / 300 + i)) * (1 - rise / 0.8) : 0;
    bx.fillStyle = rise < 0.3 ? '#ff6600' : rise < 0.6 ? '#ff3300' : '#cc1100';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 4;
    bx.fillRect(ex * (bW / 480), y, 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#cc2200';
  bx.shadowColor = '#ff2200';
  bx.shadowBlur = 25;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#2d0808');
  gg.addColorStop(1, '#150202');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,50,20,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_forest() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#010c04');
  g.addColorStop(1, '#051a0a');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [
    [40, 20],
    [110, 35],
    [180, 15],
    [260, 28],
    [320, 18],
    [390, 32],
    [450, 22],
    [70, 40],
    [220, 12],
    [410, 38]
  ].forEach(([fx, fy], i) => {
    bx.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(t / 1200 + i * 1.3));
    bx.fillStyle = '#88ffaa';
    bx.shadowColor = '#44ff88';
    bx.shadowBlur = 6;
    bx.fillRect(fx * (bW / 480), fy * (bH / 250), 2, 2);
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#c8e8d0';
  bx.shadowColor = '#88ddaa';
  bx.shadowBlur = 18;
  bx.beginPath();
  bx.arc(bW * 0.75, bH * 0.15, bH * 0.075, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#010c04';
  bx.shadowBlur = 0;
  bx.beginPath();
  bx.arc(bW * 0.75 + bH * 0.035, bH * 0.13, bH * 0.065, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#020d04';
  [
    [0.05, 0.04, 0.18],
    [0.12, 0.035, 0.16],
    [0.19, 0.03, 0.14],
    [0.81, 0.04, 0.18],
    [0.88, 0.035, 0.16],
    [0.95, 0.03, 0.14]
  ].forEach(([cx, hw, ht]) => {
    bx.beginPath();
    bx.moveTo(bW * cx, bH * (0.72 - ht));
    bx.lineTo(bW * (cx - hw), bH * 0.72);
    bx.lineTo(bW * (cx + hw), bH * 0.72);
    bx.closePath();
    bx.fill();
  });
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#051a08');
  gg.addColorStop(1, '#020c04');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(44,120,60,0.4)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_dawn() {
  const g = bx.createLinearGradient(0, 0, 0, bH * 0.72);
  g.addColorStop(0, '#08051a');
  g.addColorStop(0.5, '#2a0f00');
  g.addColorStop(1, '#8b3a00');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH * 0.72);
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [380, 18],
    [440, 12]
  ].forEach(([sx, sy]) => {
    bx.globalAlpha = 0.15 + 0.1 * Math.sin(Date.now() / 900 + sx);
    bx.fillStyle = '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  const sunY = bH * 0.72;
  bx.fillStyle = '#ffdd44';
  bx.shadowColor = '#ffaa00';
  bx.shadowBlur = 30;
  bx.beginPath();
  bx.arc(bW * 0.5, sunY, bH * 0.1, Math.PI, 2 * Math.PI);
  bx.fill();
  bx.shadowBlur = 0;
  bx.strokeStyle = 'rgba(255,200,50,0.15)';
  bx.lineWidth = bH * 0.02;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + i * (Math.PI / 8);
    bx.beginPath();
    bx.moveTo(bW * 0.5 + Math.cos(a) * bH * 0.12, sunY + Math.sin(a) * bH * 0.12);
    bx.lineTo(bW * 0.5 + Math.cos(a) * bH * 0.3, sunY + Math.sin(a) * bH * 0.3);
    bx.stroke();
  }
  const hg = bx.createLinearGradient(0, bH * 0.5, 0, bH * 0.72);
  hg.addColorStop(0, 'rgba(200,80,0,0)');
  hg.addColorStop(1, 'rgba(200,80,0,0.3)');
  bx.fillStyle = hg;
  bx.fillRect(0, bH * 0.5, bW, bH * 0.22);
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#2a1200');
  gg.addColorStop(1, '#120800');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,120,30,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_storm() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#06050a');
  g.addColorStop(1, '#1a1408');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  bx.fillStyle = '#1a1820';
  [
    [0.2, 0.12, 0.18, 0.1],
    [0.5, 0.08, 0.22, 0.12],
    [0.75, 0.14, 0.16, 0.09]
  ].forEach(([cx, cy, cw, ch]) => {
    bx.beginPath();
    bx.ellipse(bW * cx, bH * cy, bW * cw, bH * ch, 0, 0, Math.PI * 2);
    bx.fill();
  });
  const t = Date.now();
  for (let i = 0; i < 20; i++) {
    const rx = ((i * 47 + t / 30) % 480) * (bW / 480);
    const ry = ((i * 31 + t / 20) % 130) * (bH / 180);
    bx.globalAlpha = 0.2 + 0.1 * Math.sin(t / 200 + i);
    bx.strokeStyle = '#7788aa';
    bx.lineWidth = 0.5;
    bx.beginPath();
    bx.moveTo(rx, ry);
    bx.lineTo(rx - 2 * (bW / 480), ry + 8 * (bH / 250));
    bx.stroke();
  }
  bx.globalAlpha = 1;
  const flash = Math.sin(t / 400) * Math.sin(t / 137) * Math.sin(t / 71);
  if (flash > 0.7) {
    bx.globalAlpha = (flash - 0.7) * 3 * 0.3;
    bx.fillStyle = '#aabbff';
    bx.fillRect(0, 0, bW, bH * 0.72);
    bx.globalAlpha = 1;
  }
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a1206');
  gg.addColorStop(1, '#0a0804');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(150,130,80,0.4)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_astral() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#020006');
  g.addColorStop(1, '#080014');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  [
    [20, 10],
    [80, 15],
    [140, 8],
    [200, 20],
    [300, 6],
    [380, 18],
    [440, 12],
    [60, 30],
    [250, 25],
    [420, 5],
    [35, 22],
    [120, 5],
    [170, 28],
    [280, 14],
    [340, 22],
    [400, 8],
    [460, 18],
    [15, 38],
    [290, 35],
    [370, 28]
  ].forEach(([sx, sy], i) => {
    bx.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(t / 1100 + i * 0.7));
    bx.fillStyle = i % 3 === 0 ? '#ddaaff' : i % 3 === 1 ? '#aaddff' : '#fff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  const nb = bx.createRadialGradient(bW * 0.5, bH * 0.25, 0, bW * 0.5, bH * 0.25, bW * 0.25);
  nb.addColorStop(0, 'rgba(80,20,140,0.15)');
  nb.addColorStop(0.5, 'rgba(40,10,80,0.08)');
  nb.addColorStop(1, 'rgba(0,0,0,0)');
  bx.fillStyle = nb;
  bx.fillRect(0, 0, bW, bH * 0.6);
  [
    [0.3, 0.2],
    [0.65, 0.15],
    [0.5, 0.35]
  ].forEach(([ox, oy], i) => {
    const pulse = 0.4 + 0.3 * Math.sin(t / 800 + i * 2.1);
    bx.globalAlpha = pulse * 0.6;
    bx.fillStyle = '#cc88ff';
    bx.shadowColor = '#9944ee';
    bx.shadowBlur = 12;
    bx.beginPath();
    bx.arc(
      bW * ox + Math.cos(t / 2000 + i) * bW * 0.02,
      bH * oy + Math.sin(t / 1800 + i) * bH * 0.02,
      bH * 0.012,
      0,
      Math.PI * 2
    );
    bx.fill();
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0c0020');
  gg.addColorStop(1, '#050010');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(120,60,200,0.45)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

const BG_EMBER_X = [40, 100, 170, 240, 320, 390, 450, 70, 200, 420, 130, 310];

const BG_WINTER_STARS = [
  [30, 5],
  [90, 12],
  [150, 7],
  [220, 18],
  [300, 4],
  [370, 15],
  [440, 10],
  [60, 28],
  [240, 22],
  [410, 8],
  [20, 35],
  [110, 3],
  [180, 25],
  [280, 11],
  [340, 20],
  [400, 6],
  [460, 16]
];

function drawBG_embers() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#0d0500');
  g.addColorStop(1, '#1a0a02');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  BG_EMBER_X.forEach((ex, i) => {
    const rise = (t / 1800 + i * 0.37) % 1;
    const y = bH * (0.9 - rise * 0.8);
    bx.globalAlpha = (rise < 0.7 ? 0.9 * (1 - rise / 0.7) : 0) * Math.abs(Math.sin(t / 200 + i));
    bx.fillStyle = rise < 0.4 ? '#ffaa00' : rise < 0.6 ? '#ff6600' : '#ff3300';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(ex * (bW / 480), y, 1.5, 0, Math.PI * 2);
    bx.fill();
  });
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.fillStyle = '#ff8800';
  bx.shadowColor = '#ff5500';
  bx.shadowBlur = 28;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.16, bH * 0.085, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#1a0800');
  gg.addColorStop(1, '#0d0400');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(200,80,20,0.5)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_winter() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#010820');
  g.addColorStop(1, '#030f2a');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  BG_WINTER_STARS.forEach(([sx, sy], i) => {
    bx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t / 700 + i * 0.9));
    bx.fillStyle = '#ccddff';
    bx.fillRect(sx * (bW / 480), sy * (bH / 250), 1.5, 1.5);
  });
  bx.globalAlpha = 1;
  bx.fillStyle = '#ddeeff';
  bx.shadowColor = '#aaccff';
  bx.shadowBlur = 22;
  bx.beginPath();
  bx.arc(bW * 0.5, bH * 0.14, bH * 0.09, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0a1835');
  gg.addColorStop(1, '#04101f');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = 'rgba(136,200,255,0.35)';
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  [
    [0.15, 0.75, 0.04],
    [0.35, 0.78, 0.03],
    [0.65, 0.76, 0.035],
    [0.85, 0.74, 0.042]
  ].forEach(([cx2, cy2, cr]) => {
    bx.strokeStyle = `rgba(136,221,255,${0.22 + 0.1 * Math.sin(t / 600 + cx2 * 10)})`;
    bx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bx.beginPath();
      bx.moveTo(bW * cx2, bH * cy2);
      bx.lineTo(bW * cx2 + Math.cos(a) * bW * cr, bH * cy2 + Math.sin(a) * bH * cr * 0.6);
      bx.stroke();
    }
  });
  seatRunes();
}

function drawBG_arc() {
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#030810');
  g.addColorStop(1, '#060d14');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  const t = Date.now();
  // Distant storm clouds
  [
    [0.15, 0.18],
    [0.42, 0.12],
    [0.68, 0.2],
    [0.88, 0.14]
  ].forEach(([cx2, cy2], i) => {
    bx.globalAlpha = 0.12 + 0.05 * Math.sin(t / 900 + i);
    bx.fillStyle = '#1a2244';
    bx.beginPath();
    bx.ellipse(bW * cx2, bH * cy2, bW * 0.18, bH * 0.07, 0, 0, Math.PI * 2);
    bx.fill();
  });
  bx.globalAlpha = 1;
  // Electric arc flashes
  const arcPhase = (t % 2200) / 2200;
  if (arcPhase < 0.12) {
    const bright = Math.sin((arcPhase / 0.12) * Math.PI);
    bx.globalAlpha = bright * 0.55;
    bx.strokeStyle = '#aaff44';
    bx.lineWidth = 1.5;
    bx.shadowColor = '#aaff44';
    bx.shadowBlur = 12;
    const ax = bW * (0.3 + Math.sin(t / 370) * 0.25),
      ay = 0,
      steps = 7;
    bx.beginPath();
    bx.moveTo(ax, ay);
    for (let i = 1; i <= steps; i++) {
      bx.lineTo(ax + (_rng() - 0.5) * bW * 0.07, ay + bH * 0.65 * (i / steps));
    }
    bx.stroke();
    bx.shadowBlur = 0;
  }
  const arc2Phase = ((t + 1100) % 2200) / 2200;
  if (arc2Phase < 0.1) {
    const bright = Math.sin((arc2Phase / 0.1) * Math.PI);
    bx.globalAlpha = bright * 0.45;
    bx.strokeStyle = '#88ffdd';
    bx.lineWidth = 1;
    bx.shadowColor = '#88ffdd';
    bx.shadowBlur = 8;
    const ax2 = bW * (0.6 + Math.cos(t / 510) * 0.2),
      ay2 = bH * 0.05,
      steps = 5;
    bx.beginPath();
    bx.moveTo(ax2, ay2);
    for (let i = 1; i <= steps; i++) {
      bx.lineTo(ax2 + (_rng() - 0.5) * bW * 0.05, ay2 + bH * 0.55 * (i / steps));
    }
    bx.stroke();
    bx.shadowBlur = 0;
  }
  bx.globalAlpha = 1;
  // Ground glow
  const gg = bx.createLinearGradient(0, bH * 0.72, 0, bH);
  gg.addColorStop(0, '#0a1a0a');
  gg.addColorStop(1, '#040a04');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.72, bW, bH * 0.28);
  bx.strokeStyle = `rgba(170,255,68,${0.25 + 0.1 * Math.sin(t / 400)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.72);
  bx.lineTo(bW, bH * 0.72);
  bx.stroke();
  seatRunes();
}

function drawBG_abyss() {
  const t = Date.now();
  // Dark void with purple depth
  const sg = bx.createLinearGradient(0, 0, 0, bH);
  sg.addColorStop(0, '#080010');
  sg.addColorStop(1, '#100018');
  bx.fillStyle = sg;
  bx.fillRect(0, 0, bW, bH);
  // Drifting skull-like dark clouds
  [
    [0.2, 0.15],
    [0.55, 0.1],
    [0.8, 0.2],
    [0.4, 0.25]
  ].forEach(([cx2, cy2], i) => {
    bx.globalAlpha = 0.08 + 0.04 * Math.sin(t / 1100 + i);
    bx.fillStyle = '#330044';
    bx.beginPath();
    bx.ellipse(
      bW * cx2 + Math.sin(t / 4000 + i) * bW * 0.02,
      bH * cy2,
      bW * 0.13,
      bH * 0.055,
      0,
      0,
      Math.PI * 2
    );
    bx.fill();
  });
  bx.globalAlpha = 1;
  // Floating dark motes drifting upward
  const seed = Math.floor(t / 5000);
  for (let i = 0; i < 14; i++) {
    const px = (((seed * 19 + i * 41) % 100) / 100) * bW;
    const drift = ((t / 1800 + i * 0.7) % 1) * bH * 0.6;
    const py = bH * 0.6 - drift;
    bx.globalAlpha = (0.3 + 0.2 * Math.sin(t / 500 + i)) * 0.55;
    bx.fillStyle = i % 3 === 0 ? '#9944cc' : i % 3 === 1 ? '#440066' : '#661199';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(px, py, 1.2, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  // Purple ground with hex-crack glow
  const gg = bx.createLinearGradient(0, bH * 0.68, 0, bH);
  gg.addColorStop(0, '#12001a');
  gg.addColorStop(1, '#080010');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.68, bW, bH * 0.32);
  bx.strokeStyle = `rgba(153,68,204,${0.22 + 0.1 * Math.sin(t / 700)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.68);
  bx.lineTo(bW, bH * 0.68);
  bx.stroke();
  seatRunes();
}

function drawBG_holy() {
  const t = Date.now();
  // Dark cathedral sky
  const sg = bx.createLinearGradient(0, 0, 0, bH * 0.65);
  sg.addColorStop(0, '#120e04');
  sg.addColorStop(1, '#1a1408');
  bx.fillStyle = sg;
  bx.fillRect(0, 0, bW, bH * 0.65);
  // Ground
  const gg = bx.createLinearGradient(0, bH * 0.65, 0, bH);
  gg.addColorStop(0, '#1a1200');
  gg.addColorStop(1, '#0a0800');
  bx.fillStyle = gg;
  bx.fillRect(0, bH * 0.65, bW, bH * 0.35);
  // Slow rotating light rays from above
  bx.save();
  bx.translate(bW * 0.5, -bH * 0.05);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + t / 10000;
    bx.fillStyle = `rgba(240,210,120,${0.03 + 0.015 * Math.sin(t / 2000 + i)})`;
    bx.beginPath();
    bx.moveTo(0, 0);
    const sp = 0.13;
    bx.lineTo(Math.cos(angle - sp) * bH * 1.4, Math.sin(angle - sp) * bH * 1.4);
    bx.lineTo(Math.cos(angle + sp) * bH * 1.4, Math.sin(angle + sp) * bH * 1.4);
    bx.closePath();
    bx.fill();
  }
  bx.restore();
  // Golden horizon glow
  bx.globalAlpha = 0.12 + 0.04 * Math.sin(t / 2500);
  bx.fillStyle = '#f0d060';
  bx.fillRect(0, bH * 0.58, bW, bH * 0.12);
  bx.globalAlpha = 1;
  // Floating holy motes
  const seed = Math.floor(t / 4000);
  for (let i = 0; i < 10; i++) {
    const px = (((seed * 17 + i * 43) % 100) / 100) * bW;
    const py = bH * (0.08 + ((seed * 11 + i * 31) % 55) / 100);
    bx.globalAlpha = (0.25 + 0.2 * Math.sin(t / 700 + i * 1.4)) * 0.6;
    bx.fillStyle = '#ffe090';
    bx.shadowColor = '#ffe090';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(px, py, 1.5, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  // Ground horizon line
  bx.strokeStyle = `rgba(240,210,120,${0.2 + 0.08 * Math.sin(t / 1800)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.65);
  bx.lineTo(bW, bH * 0.65);
  bx.stroke();
  seatRunes();
}

function drawBG_stone() {
  const t = Date.now();
  const g = bx.createLinearGradient(0, 0, 0, bH);
  g.addColorStop(0, '#100d08');
  g.addColorStop(0.6, '#1c1508');
  g.addColorStop(1, '#0a0804');
  bx.fillStyle = g;
  bx.fillRect(0, 0, bW, bH);
  // Stone floor
  const fg = bx.createLinearGradient(0, bH * 0.68, 0, bH);
  fg.addColorStop(0, '#2a1e0e');
  fg.addColorStop(1, '#160e06');
  bx.fillStyle = fg;
  bx.fillRect(0, bH * 0.68, bW, bH * 0.32);
  // Crack lines in the floor
  bx.strokeStyle = 'rgba(180,130,60,0.1)';
  bx.lineWidth = 1;
  [
    [0.1, 0.75, 0.22, 0.82],
    [0.35, 0.7, 0.45, 0.78],
    [0.55, 0.73, 0.62, 0.85],
    [0.78, 0.71, 0.88, 0.79]
  ].forEach(([x1, y1, x2, y2]) => {
    bx.beginPath();
    bx.moveTo(bW * x1, bH * y1);
    bx.lineTo(bW * x2, bH * y2);
    bx.stroke();
  });
  // Floating stone dust motes
  const seed = Math.floor(t / 5000);
  for (let i = 0; i < 12; i++) {
    const px = (((seed * 13 + i * 37) % 100) / 100) * bW;
    const py = bH * (0.15 + ((seed * 7 + i * 29) % 50) / 100);
    bx.globalAlpha = (0.15 + 0.1 * Math.sin(t / 900 + i * 1.7)) * 0.7;
    bx.fillStyle = '#c09050';
    bx.beginPath();
    bx.arc(px, py, 1.2, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  // Amber cave glow from below
  const rg = bx.createRadialGradient(bW * 0.5, bH * 0.9, bH * 0.02, bW * 0.5, bH * 0.9, bH * 0.55);
  rg.addColorStop(0, 'rgba(176,128,64,0.07)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  bx.fillStyle = rg;
  bx.fillRect(0, 0, bW, bH);
  // Horizon line
  bx.strokeStyle = `rgba(176,128,64,${0.18 + 0.06 * Math.sin(t / 2200)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(0, bH * 0.68);
  bx.lineTo(bW, bH * 0.68);
  bx.stroke();
  seatRunes();
}
