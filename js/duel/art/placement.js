// Where each wizard stands and how big they are drawn.

// A character's optional "spriteHeight" in characters.json scales its battle sprite (e.g. Durin
// is a dwarf, so 0.72 of a man's height; Gretch is a hulking troggoth, 1.5). Feet stay on the
// floor; only the drawn figure (and its auras / effects) changes.
// An optional "spriteHeightMulti" replaces it in 3–4 wizard games, where seats are closer together
// (Gretch drops from 1.5 to 1.2 so he doesn't swallow his neighbour).
function seatSpriteHeight(who) {
  const c = who && seatCfg(who);
  if (!c) return 1;
  if (PLAYERS.length > 2 && c.spriteHeightMulti) return c.spriteHeightMulti;
  return c.spriteHeight || 1;
}

// Optional "spriteWidth": stretches the battle sprite sideways (Durin is a stocky dwarf: 1.2).
function seatSpriteWidth(who) {
  const c = who && seatCfg(who);
  return (c && c.spriteWidth) || 1;
}

// Where the wizards stand and how big they are, in scene coordinates. Feet sit low on the arena
// floor so the (large) wizards use the ground below the horizon. WIZ_GROW enlarges them over the
// original size; minions keep the original layout (see drawWiz). 3–4 seats grow less so neighbours
// don't overlap.
const WIZ_GROW = 1.5,
  WIZ_GROW_MANY = 1.25;
const AURA_SX = 0.7,
  AURA_SY = 0.9; // drawWiz squashes its round auras into an oval around the sprite

function wizGrow() {
  return PLAYERS.length > 2 ? WIZ_GROW_MANY : WIZ_GROW;
}

function wizFeetY() {
  if (fieldHooks) return fieldHooks.feetY();
  return bH * (PLAYERS.length > 2 ? 0.88 : 0.92);
}

// wizSize(at) / wizMidY(at): pass a seat ('p1'…) or an x position (the nearest seat) to get that
// wizard's own size, which includes its spriteHeight (Durin the dwarf is short). With no argument
// they give the standard full-height wizard.
function wizSize(at) {
  const base = Math.min(bH * 0.4, bW * 0.28) * (PLAYERS.length > 2 ? 0.68 : 1) * wizGrow();
  return at == null ? base : base * seatSpriteHeight(seatOf(at));
}

function seatOf(at) {
  if (fieldHooks) return fieldHooks.seatOf(at);
  if (typeof at !== 'number') return at;
  let best = null,
    bd = Infinity;
  PLAYERS.forEach(w => {
    const d = Math.abs(seatX(w) - at);
    if (d < bd) {
      bd = d;
      best = w;
    }
  });
  return best;
}

// Upper body: where strikes land and effects play on a wizard
function wizMidY(at) {
  if (fieldHooks) return fieldHooks.midY(at);
  return wizFeetY() - wizSize(at) * 0.8;
}

// 3–4 seats stand in a row across the arena, team-mates side by side
// Where each seat stands. gs.seatAt swaps places (Frederick stepping out of the Infernal Gate on the far
// side: seat → the seat whose spot it now takes); gs.pan slides everyone to their new spots (swapSides).
function slotX(slot) {
  if (PLAYERS.length <= 2) return slot === 'p1' ? bW * 0.25 : bW * 0.75;
  const order = PLAYERS.slice().sort(
    (a, b) =>
      String(seatTeam(a)).localeCompare(String(seatTeam(b))) || PLAYERS.indexOf(a) - PLAYERS.indexOf(b)
  );
  return bW * (0.13 + (0.74 * order.indexOf(slot)) / (PLAYERS.length - 1));
}

function seatX(who) {
  if (fieldHooks) return fieldHooks.seatX(who);
  const base = slotX((gs && gs.seatAt && gs.seatAt[who]) || who);
  const p = gs && gs.pan;
  if (p && p.from[who] != null) {
    const k = Math.min(1, (Date.now() - p.start) / p.ms),
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    return p.from[who] + (base - p.from[who]) * e;
  }
  return base;
}

function seatFacesRight(who) {
  // An encounter: everyone faces the other side's average (the soldier left of centre still faces the wizard)
  if (gs && gs[who] && isEncounter()) {
    const f = foesOf(who);
    if (f.length) return f.reduce((a, w) => a + seatX(w), 0) / f.length > seatX(who);
  }
  return seatX(who) < bW * 0.5;
}

// Two seats trade places: the camera swings round and they slide across (PAN_MS), then cb
const PAN_MS = 1100;

function swapSides(a, b, cb) {
  const at = gs.seatAt || (gs.seatAt = {});
  const sa = at[a] || a,
    sb = at[b] || b;
  const from = { [a]: seatX(a), [b]: seatX(b) };
  at[a] = sb;
  at[b] = sa;
  if (simMode) {
    cb();
    return;
  }
  gs.pan = { from, start: Date.now(), ms: PAN_MS };
  setTimeout(() => {
    gs.pan = null;
    cb();
  }, PAN_MS);
}

// The camera swing: the scene dims towards the middle of the pan, with streaks sweeping across
function drawPanSweep() {
  const p = gs && gs.pan;
  if (!p) return;
  const k = Math.min(1, (Date.now() - p.start) / p.ms),
    a = Math.sin(k * Math.PI);
  bx.save();
  bx.fillStyle = `rgba(5,2,12,${0.55 * a})`;
  bx.fillRect(-bW, -bH, bW * 3, bH * 3);
  bx.globalAlpha = 0.35 * a;
  bx.strokeStyle = '#ff9955';
  bx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const y = bH * (0.25 + 0.08 * i),
      x = ((k * 1.6 + i * 0.37) % 1) * bW * 1.4 - bW * 0.2;
    bx.beginPath();
    bx.moveTo(x, y);
    bx.lineTo(x + bW * 0.25, y);
    bx.stroke();
  }
  bx.restore();
}
