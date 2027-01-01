// Loading and drawing a character's sprite: stills, spritesheets, the skin's sheen and the staff's glow.

const SPRITE_CFG = {
  frameW: 48,
  frameH: 64,
  frames: 4,
  animRows: { idle: 0, cast: 1, hit: 2, shield: 3, death: 4 }
};

const SPRITE_SCALE = 1.2; // battle sprite height relative to drawWiz's sz

// Two sprite kinds: the old 4x5 spritesheets above (facing left), or a single
// full-body still of any other size (facing right, animated by drawWiz's bob/lift/shake).
function isSpriteSheet(img) {
  return img.naturalWidth === SPRITE_CFG.frameW * 4 && img.naturalHeight === SPRITE_CFG.frameH * 5;
}

// Draws a sprite standing at (x,y), sz tall. flip = the p1 seat (face right).
// A skin spell's sheen: the sprite tinted (source-atop on a scratch canvas) with a band of light sweeping down
const _tintCv = document.createElement('canvas'),
  _tintCx = _tintCv.getContext('2d');

// src: [sx,sy,sw,sh] for a spritesheet frame (null: the whole image); skin: {col, alpha}
function drawSkinSheen(img, src, dx, dy, dw, dh, skin, t) {
  _tintCv.width = Math.ceil(dw);
  _tintCv.height = Math.ceil(dh);
  _tintCx.clearRect(0, 0, dw, dh);
  _tintCx.globalCompositeOperation = 'source-over';
  _tintCx.imageSmoothingEnabled = bx.imageSmoothingEnabled;
  if (src) _tintCx.drawImage(img, src[0], src[1], src[2], src[3], 0, 0, dw, dh);
  else _tintCx.drawImage(img, 0, 0, dw, dh);
  _tintCx.globalCompositeOperation = 'source-atop';
  _tintCx.globalAlpha = skin.alpha || 0.38;
  _tintCx.fillStyle = skin.col;
  _tintCx.fillRect(0, 0, dw, dh);
  const band = ((t / 1800) % 1) * dh * 1.6 - dh * 0.3,
    g = _tintCx.createLinearGradient(0, band - dh * 0.12, 0, band + dh * 0.12);
  const sh = skin.shine ?? 0.55; // how bright the sweeping band is (bark barely shines; iron does)
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,' + sh + ')');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  _tintCx.globalAlpha = 1;
  _tintCx.fillStyle = g;
  _tintCx.fillRect(0, 0, dw, dh);
  bx.drawImage(_tintCv, dx, dy, dw, dh);
}

// a made wizard's staff light (Explore's hero, js/staff_glow.js): pulses in its element's colour and flares
// while casting; where it was drawn is kept so spells leave from the staff (castFrom)
function drawStaffGlow(who, img, animName, x, y, sz, flip, wMul, t) {
  const g = seatCfg(who).glow;
  if (!g || !window.StaffGlow || isSpriteSheet(img) || animName === 'death') return;
  const dh = sz * 1.04,
    dw = ((dh * img.naturalWidth) / img.naturalHeight) * wMul;
  const gx = flip ? x + (g.x - 0.5) * dw : x + (0.5 - g.x) * dw,
    gy = y - dh + g.y * dh; // stills are drawn mirrored unless flip
  StaffGlow.draw(bx, gx, gy, Math.max(g.r * dh, dh * 0.03), g.col, g.elem, t, animName === 'cast' ? 1.8 : 1);
  if (gs && gs[who]) gs[who].staffAt = { x: gx, y: gy, t: Date.now() };
}

// where a caster's spells leave from: their staff's light if it was drawn just now, else their middle
function castFrom(who, x, y) {
  const s = gs && gs[who] && gs[who].staffAt;
  return s && Date.now() - s.t < 500 ? [s.x, s.y] : [x, y];
}

function drawSprite(img, animName, frame, x, y, sz, flip, wMul = 1, skin = null) {
  bx.save();
  if (isSpriteSheet(img)) {
    const cfg = SPRITE_CFG;
    const row = cfg.animRows[animName] ?? cfg.animRows.idle;
    const srcX = frame * cfg.frameW,
      srcY = row * cfg.frameH;
    const scale = sz / cfg.frameH,
      dw = cfg.frameW * scale * wMul,
      dh = cfg.frameH * scale;
    if (flip) {
      bx.scale(-1, 1);
      x = -x;
    }
    if (skin && animName !== 'death')
      drawSkinSheen(img, [srcX, srcY, cfg.frameW, cfg.frameH], x - dw / 2, y - dh, dw, dh, skin, Date.now());
    else bx.drawImage(img, srcX, srcY, cfg.frameW, cfg.frameH, x - dw / 2, y - dh, dw, dh);
  } else {
    const dh = sz * 1.04,
      dw = ((dh * img.naturalWidth) / img.naturalHeight) * wMul;
    if (!flip) {
      bx.scale(-1, 1);
      x = -x;
    }
    if (animName === 'death') bx.globalAlpha *= 0.45;
    if (skin && animName !== 'death') drawSkinSheen(img, null, x - dw / 2, y - dh, dw, dh, skin, Date.now());
    else bx.drawImage(img, x - dw / 2, y - dh, dw, dh);
  }
  bx.restore();
}

const sprites = { p1: null, p2: null };
const spriteStatus = { p1: 'loading', p2: 'loading' };

function loadSprites() {
  const seats = seatSetup
    ? seatSetup.map(st => [st.who, st.cfg || defOf(st.key)])
    : [
        ['p1', p1Cfg],
        ['p2', p2Cfg]
      ];
  ['p1', 'p2', 'p3', 'p4'].forEach(w => {
    sprites[w] = null;
    spriteStatus[w] = 'failed';
  });
  seats.forEach(([w, cfg]) => {
    if (!cfg) return;
    spriteStatus[w] = 'loading';
    const img = new Image();
    img.onload = () => {
      sprites[w] = img;
      spriteStatus[w] = 'ready';
    };
    img.onerror = () => {
      spriteStatus[w] = 'failed';
    };
    img.src = cfg.sprite;
  });
}

// Each seat's rune circle on the arena floor
function seatRunes() {
  if (PLAYERS.length <= 2 || !gs[PLAYERS[0]]) {
    const fy = bH * 0.92,
      r = Math.min(bW * 0.13, bH * 0.2); // flat on the floor under the wizards' feet (wizFeetY)
    runeRing(bW * 0.25, fy, r, `rgba(${hexToRgb(p1Cfg.col)},0.16)`, 0.3);
    if (p2Cfg) runeRing(bW * 0.75, fy, r, `rgba(${hexToRgb(p2Cfg.col)},0.16)`, 0.3);
    return;
  }
  PLAYERS.forEach(w =>
    runeRing(seatX(w), wizFeetY(), bW * 0.08, `rgba(${hexToRgb(seatCfg(w).col)},0.16)`, 0.3)
  );
}

const animState = { p1: { frame: 0, timer: 0 }, p2: { frame: 0, timer: 0 } };
const FRAME_MS = 180;
const ANIM_FRAMES = { idle: 3, cast: 4, hit: 2, shield: 2, death: 4 };

function tickAnimFrame(who, dt) {
  const a = animState[who] || (animState[who] = { frame: 0, timer: 0 });
  a.timer += dt;
  if (a.timer >= FRAME_MS) {
    a.timer -= FRAME_MS;
    const animName = gs[who + 'anim'];
    const frameCount = ANIM_FRAMES[animName] ?? SPRITE_CFG.frames;
    const next = a.frame + 1;
    a.frame = animName === 'death' ? Math.min(next, frameCount - 1) : next % frameCount;
  }
}

let lastFrameTime = 0;

// When each aura first appeared, per wizard, so new wards and buffs fade in instead of popping
const auraSince = {},
  AURA_FADE_MS = 700;

// An angle that turns once every `period` ms, kept within 0..2π. Canvas arc() works in 32-bit
// floats, so an angle built straight from Date.now() (billions of radians) collapses to nothing.
function spinAngle(t, period) {
  return (t / period) % (Math.PI * 2);
}

function auraFade(who, key, on) {
  const m = auraSince[who] || (auraSince[who] = {});
  if (!on) {
    delete m[key];
    return 0;
  }
  if (m[key] == null) m[key] = Date.now();
  const k = Math.min(1, (Date.now() - m[key]) / AURA_FADE_MS);
  return k * k * (3 - 2 * k);
}
