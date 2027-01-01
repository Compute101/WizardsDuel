// Drawing what fights beside a wizard: skeletons, the Bone Totem, bodyguards and Fathom the shark.

// Skeleton summons (Valdris's Raise Dead): one still per cast strength — inner / middle / outer ring.
// Same format as the full-body character stills: any size, facing right, feet at the bottom edge.
// A missing file just keeps the plain circle for that tier.
const SKELETON_SPRITES = [
  'sprites/skeleton1.png',
  'sprites/skeleton2.png',
  'sprites/skeleton3.png',
  'sprites/briar/thornling.png' // Ysbail's
];

const SKELETON_HEIGHT = [0.5, 0.68, 0.74, 0.55]; // fraction of the master's drawn height, by tier (the ragged one hunches lower)

// Where each skeleton stands, in fill order: [distance toward the foe, height offset (negative =
// back row, further up the floor), scale], in units of the master's drawn height
const SKELETON_SLOTS = [
  [0.39, 0, 1],
  [0.14, 0, 1],
  [0.64, 0, 1],
  [0.26, -0.06, 0.88],
  [0.52, -0.06, 0.88]
];

const skeletonImgs = SKELETON_SPRITES.map(src => {
  const rec = { img: new Image(), ready: false };
  rec.img.onload = () => {
    rec.ready = true;
  };
  rec.img.src = src;
  return rec;
});

function skeletonSprite(tier) {
  const rec = skeletonImgs[Math.min(4, Math.max(1, tier || 2)) - 1];
  return rec && rec.ready ? rec.img : null;
}

// Bone Totem (Gretch's regen buff): sprites/bonetotem.png planted on the floor on the foe's side of
// him, in front of his sprite and ward. It rises out of the ground as it phases in (fade = auraFade), sways a little
// and pulses with a sickly green glow. A missing file falls back to a bone-coloured skull circle.
const boneTotemImg = { img: new Image(), ready: false };
boneTotemImg.img.onload = () => {
  boneTotemImg.ready = true;
};
boneTotemImg.img.src = 'sprites/bonetotem.png';
const BONE_TOTEM_HEIGHT = 0.5,
  BONE_TOTEM_DX = 0.18; // in units of the caster's drawn height

function drawBoneTotem(x, y, sz, who, flip, fade, t) {
  if (fade <= 0) return;
  const hsz = sz * SPRITE_SCALE,
    h = hsz * BONE_TOTEM_HEIGHT; // sized from the caster's own drawn height
  const tx = x + (flip ? 1 : -1) * hsz * BONE_TOTEM_DX;
  bx.save();
  bx.globalAlpha = fade; // its own object: stays solid even while its caster is Vanished
  if (boneTotemImg.ready) {
    const img = boneTotemImg.img,
      w = (h * img.naturalWidth) / img.naturalHeight,
      rise = (1 - fade) * h * 0.25;
    const glow = 0.5 + 0.5 * Math.sin(t / 520);
    bx.translate(tx, y + rise);
    bx.rotate(Math.sin(t / 1400) * 0.015);
    bx.shadowColor = `rgba(85,170,51,${0.45 + 0.35 * glow})`;
    bx.shadowBlur = 10 + 8 * glow;
    if (!flip) bx.scale(-1, 1);
    bx.drawImage(img, -w / 2, -h, w, h);
  } else {
    const r = h * 0.12,
      cy = y - r;
    bx.fillStyle = '#cccc88';
    bx.shadowColor = '#aa9944';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(tx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.fillStyle = '#553300';
    bx.beginPath();
    bx.arc(tx, cy, r * 0.4, 0, Math.PI * 2);
    bx.fill();
  }
  bx.restore();
}

// Skeletons (Valdris): one sprite per summon strength (see SKELETON_SPRITES), or a bone-coloured
// circle if that art is missing. Up to five stand guard on the foe's side of their master
// (SKELETON_SLOTS), back row first so the front row overlaps it, with the tallest in the back row. Sized from the master's drawn
// height, so they shrink with him on small screens and in 3–4 seat duels.
function drawSkeletons(x, y, sz, who, flip, skels, t) {
  const dir = flip ? 1 : -1,
    hsz = (sz * SPRITE_SCALE) / seatSpriteHeight(who);
  // Back-row slots (drawn first) go to the tallest skeletons, so the short ones in front never hide them
  const slots = SKELETON_SLOTS.slice(0, skels.length)
    .slice()
    .sort((a, b) => a[1] - b[1]);
  const order = skels.map((k, i) => i).sort((a, b) => (skels[b].tier || 2) - (skels[a].tier || 2));
  slots.forEach((s, j) => {
    const i = order[j],
      skel = skels[i],
      [dx, dy, sc] = s;
    const sx = x + dir * hsz * dx,
      fy = y + dy * hsz,
      h = hsz * SKELETON_HEIGHT[(skel.tier || 2) - 1] * sc;
    const img = skeletonSprite(skel.tier);
    if (img) {
      // Stands on the floor and faces the same way as its master; stronger summons stand taller
      const bob = Math.sin(t / 450 + i * 1.7) * hsz * 0.004;
      bx.save();
      bx.globalAlpha = 0.97;
      drawSprite(img, 'idle', 0, sx, fy + bob, h, flip);
      bx.restore();
      return;
    }
    const r = h * 0.22,
      cy = fy - r;
    bx.globalAlpha = 0.85;
    bx.fillStyle = '#ccccbb';
    bx.shadowColor = '#aaaaaa';
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(sx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.fillStyle = '#333';
    bx.font = `${Math.round(r * 0.8)}px serif`;
    bx.textAlign = 'center';
    bx.fillText('💀', sx, cy + r * 0.3);
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  });
}

// Bodyguards (Thessaly's hired swords): the halberdier still (sprites/halberdier.png), smaller, standing in front of
// her on the foe's side like skeletons do (same slots), facing the way she faces.
const BODYGUARD_HEIGHT = 0.7; // fraction of the master's drawn height
const bodyguardImg = { img: new Image(), ready: false };
bodyguardImg.img.onload = () => {
  bodyguardImg.ready = true;
};
bodyguardImg.img.src = 'sprites/halberdier.png';

function drawBodyguards(x, y, sz, who, flip, n, t) {
  const dir = flip ? 1 : -1,
    hsz = (sz * SPRITE_SCALE) / seatSpriteHeight(who);
  const slots = [
    [0.62, -0.05, 0.92],
    [0.32, 0, 1]
  ].slice(0, Math.min(n, 2)); // the far one first, so the near one overlaps it
  slots.forEach(([dx, dy, sc], i) => {
    const sx = x + dir * hsz * dx,
      fy = y + dy * hsz,
      h = hsz * BODYGUARD_HEIGHT * sc;
    if (bodyguardImg.ready) {
      const bob = Math.sin(t / 520 + i * 2.1) * hsz * 0.003;
      bx.save();
      bx.globalAlpha = 0.98;
      drawSprite(bodyguardImg.img, 'idle', 0, sx, fy + bob, h, flip);
      bx.restore();
      return;
    }
    const r = h * 0.18,
      cy = fy - h * 0.5;
    bx.globalAlpha = 0.9;
    bx.fillStyle = '#b8c0cc';
    bx.shadowColor = '#ddaa22';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(sx, cy, r, 0, Math.PI * 2);
    bx.fill();
    bx.globalAlpha = 1;
    bx.shadowBlur = 0;
  });
}

// A shark swimming through the air (Nerissa's familiar, Fathom): body, fins, a beating tail and a teal
// glow. len: nose to tail; dir: +1 faces right, -1 left; tilt: radians, nose up or down.
// Fathom's art (sprites/fathom.png, facing right, with its own glow and water wisps); the vector shark
// below is the fallback while it loads or if it's missing
const FATHOM_IMG = new Image();
FATHOM_IMG.src = 'sprites/fathom.png';

function drawShark(cx, cy, len, dir, t, alpha, tilt) {
  if (FATHOM_IMG.complete && FATHOM_IMG.naturalWidth) {
    const w = len * 1.45,
      h = (w * FATHOM_IMG.naturalHeight) / FATHOM_IMG.naturalWidth,
      sw = 1 + Math.sin(t / 160) * 0.025; // a slight swimming pulse
    bx.save();
    bx.translate(cx, cy);
    bx.scale(dir * sw, 1 / sw);
    bx.rotate(tilt || 0);
    bx.globalAlpha *= alpha;
    bx.drawImage(FATHOM_IMG, -w / 2, -h / 2, w, h);
    bx.restore();
    return;
  }
  bx.save();
  bx.translate(cx, cy);
  bx.scale(dir, 1);
  bx.rotate(tilt || 0);
  bx.globalAlpha *= alpha;
  const L = len,
    H = len * 0.26,
    wag = Math.sin(t / 110) * 0.32;
  bx.shadowColor = '#5fe0ff';
  bx.shadowBlur = 10;
  const g = bx.createLinearGradient(0, -H, 0, H);
  g.addColorStop(0, '#3d5f7a');
  g.addColorStop(0.55, '#6f93ad');
  g.addColorStop(1, '#d8e8f2');
  bx.fillStyle = g;
  bx.beginPath(); // body: pointed snout at +L/2, narrowing to the tail stock at -L/2
  bx.moveTo(L * 0.5, 0);
  bx.quadraticCurveTo(L * 0.32, -H * 0.95, -L * 0.1, -H * 0.7);
  bx.quadraticCurveTo(-L * 0.38, -H * 0.42, -L * 0.46, -H * 0.08);
  bx.lineTo(-L * 0.46, H * 0.08);
  bx.quadraticCurveTo(-L * 0.36, H * 0.5, -L * 0.05, H * 0.62);
  bx.quadraticCurveTo(L * 0.32, H * 0.75, L * 0.5, 0);
  bx.fill();
  bx.shadowBlur = 0;
  bx.fillStyle = '#3d5f7a';
  bx.beginPath();
  bx.moveTo(L * 0.04, -H * 0.78);
  bx.lineTo(-L * 0.14, -H * 1.75);
  bx.lineTo(-L * 0.2, -H * 0.62);
  bx.fill(); // dorsal fin
  bx.beginPath();
  bx.moveTo(L * 0.12, H * 0.5);
  bx.lineTo(-L * 0.06, H * 1.35);
  bx.lineTo(-L * 0.08, H * 0.45);
  bx.fill(); // pectoral fin
  bx.save();
  bx.translate(-L * 0.46, 0);
  bx.rotate(wag); // tail, beating
  bx.beginPath();
  bx.moveTo(0, 0);
  bx.lineTo(-L * 0.22, -H * 1.25);
  bx.lineTo(-L * 0.12, 0);
  bx.lineTo(-L * 0.2, H * 0.85);
  bx.closePath();
  bx.fill();
  bx.restore();
  bx.fillStyle = '#0a1420';
  bx.beginPath();
  bx.arc(L * 0.3, -H * 0.18, Math.max(1, L * 0.022), 0, 6.28);
  bx.fill(); // eye
  bx.strokeStyle = 'rgba(20,40,60,.6)';
  bx.lineWidth = Math.max(0.8, L * 0.008); // gill slits
  for (let k = 0; k < 3; k++) {
    bx.beginPath();
    bx.moveTo(L * (0.16 - k * 0.035), -H * 0.3);
    bx.lineTo(L * (0.14 - k * 0.035), H * 0.2);
    bx.stroke();
  }
  bx.restore();
}

function syncMinionVisuals(st) {
  // drawWiz draws blades / skeletons / simulacra from these fields
  st.blades = countMinions(st, 'blade');
  st.skeletons = effectsOf(st, 'minion')
    .filter(e => e.minion === 'skeleton' || e.minion === 'thornling')
    .map(e => ({ tier: e.minion === 'thornling' ? 4 : e.look || e.tier || 2 })); // Ysbail's thornlings stand as skeletons do
  st.simulacra = effectsOf(st, 'minion')
    .filter(e => e.minion === 'simulacrum')
    .map(() => ({}));
  st.shark = countMinions(st, 'shark');
  st.guards = countMinions(st, 'guard');
}

// Simulacra (Mirel): ghostly wizard clones, same sprite/animation as the caster
function drawSimulacra({ state, x, y, t, flip, who, sz }) {
  // minions keep the original (pre-WIZ_GROW) size and spacing, standing on the same floor
  const minionDir = flip ? 1 : -1,
    msz = sz / seatSpriteHeight(who) / wizGrow(),
    mwy = y - msz * 0.5;
  const simSz = msz * 0.62;
  state.simulacra.forEach((sim, i) => {
    const sx = x + minionDir * (i === 0 ? msz * 1.5 : msz * 2.6);
    const pulse = 0.5 + 0.15 * Math.sin(t / 600 + i);
    const bob = Math.sin(t / 500 + i * 2) * simSz * 0.04;
    bx.save();
    bx.globalAlpha = pulse;
    const img = sprites[who];
    if (img && spriteStatus[who] === 'ready') {
      bx.shadowColor = '#4466dd';
      bx.shadowBlur = 12;
      drawSprite(img, 'idle', animState[who].frame % ANIM_FRAMES.idle, sx, y + bob, simSz, flip);
      bx.shadowBlur = 0;
    } else {
      bx.fillStyle = '#88aaff';
      bx.shadowColor = '#4466dd';
      bx.shadowBlur = 8;
      bx.beginPath();
      bx.arc(sx, mwy, msz * 0.22, 0, Math.PI * 2);
      bx.fill();
      bx.font = `${Math.round(msz * 0.16)}px serif`;
      bx.textAlign = 'center';
      bx.fillText('👤', sx, mwy + msz * 0.07);
      bx.shadowBlur = 0;
    }
    bx.restore();
    bx.globalAlpha = 1;
  });
}

// Fathom (Nerissa's shark familiar): swims a wide loop around her, nose first, rising and dipping
// (hidden while he's away biting: a shark projectile leaving from her side)
function drawFathomCircling({ x, y, sz, t }) {
  if ((gs.projs || []).some(p => p.element === 'shark' && !p.done && Math.abs(p.x1 - x) < bW * 0.15)) return;
  // a loop around her chest, kept close enough to stay on screen at the scene's edge
  const a = t / 1700,
    sx = x + Math.cos(a) * sz * 0.55,
    sy = y - sz * 0.78 + Math.sin(a) * sz * 0.14 + Math.sin(t / 400) * sz * 0.03;
  const depth = 0.82 + 0.22 * Math.sin(a); // nearer (bigger) on the front half of the loop
  drawShark(sx, sy, sz * 0.42 * depth, -Math.sin(a) >= 0 ? 1 : -1, t, 0.95, Math.cos(a) * 0.15);
}
