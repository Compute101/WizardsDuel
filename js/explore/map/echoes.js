// Echoes roaming the map.
'use strict';

// ── Echoes on the map ──
const ECHO = { wander: 42, chase: 118, sight: 210, touch: 26, respawnMs: 8 * 60 * 1000, grace: 2.5 };
// what a destroyed Echo leaves: quintessence, 'spill' (docs/world-design.md); a strong Echo leaves more
const SPILL = {
  fire: ['cinderglass', '#ff8a3a'],
  water: ['tideglass', '#4aa8e0'],
  ice: ['rimeheart', '#a8e0ff'],
  lightning: ['stormglass', '#9aa8ff'],
  earth: ['lodestone', '#b89a70'],
  air: ['galesilk', '#e0dcf4'],
  arcane: ['aether', '#b07aff'],
  dark: ['nightglass', '#9a6ac8']
};
const SPILL_YIELD = { weak: 1, strong: 3 };

// ── Echoes ──
function echoLeader(e) {
  const k = e.foes.find(f => f[0].endsWith('_strong')) || e.foes[0];
  return k[0];
}
function spawnEchoes() {
  const now = Date.now();
  // a rival crew in a room: they fight on sight
  const party =
    MAP.interior && !roomState().done && (MAP.ev || {}).type === 'party'
      ? npcs.filter(n => n.role === 'party')
      : [];
  npcs = npcs.filter(n => n.role !== 'party');
  const crews = party.map(n => {
    const ev = MAP.ev,
      lead = ev.wizard && chars[ev.wizard] ? chars[ev.wizard].sprite : (fighters[ev.foes[0][0]] || {}).sprite;
    return {
      e: { id: 'party', party: true, x: n.x, y: n.y, r: 40, foes: ev.foes, wizard: ev.wizard },
      x: n.x,
      y: n.y,
      tx: n.x,
      ty: n.y,
      wait: 1,
      face: -1,
      walk: 0,
      strong: false,
      img: imgOf(lead),
      n: ev.foes.length + (ev.wizard ? 1 : 0)
    };
  });
  if (isKid() && !MAP.interior && KID_BOXER_MAPS[MAP.id] && !MAP._kidBoxers) MAP._kidBoxers = kidBoxers();
  actors = (isKid() ? [] : crews).concat(
    (isKid() ? (MAP._kidBoxers || []).concat(KID_CITY.has(MAP.id) ? MAP.echoes : []) : MAP.echoes || [])
      .filter(e => !(cleared[MAP.id + ':' + e.id] > now - ECHO.respawnMs))
      .map(e => {
        const strong = echoLeader(e).endsWith('_strong');
        return {
          e,
          x: e.x,
          y: e.y,
          tx: e.x,
          ty: e.y,
          wait: Math.random() * 2,
          face: Math.random() < 0.5 ? 1 : -1,
          walk: Math.random() * 6,
          strong,
          img: imgOf(
            e.kid || e.wild
              ? (fighters[e.foes[0][0]] || {}).sprite
              : 'sprites/echoes/' + e.el + '_' + (strong ? 'strong' : 'weak') + '.png'
          ),
          h: e.wild ? (fighters[e.foes[0][0]] || {}).spriteHeight : 1, // goblins stand short
          n: e.foes.length
        };
      })
  );
}
function updateEchoes(dt) {
  for (const a of actors) {
    if (a.clash) {
      a.moving = false;
      continue;
    } // busy with a warband
    const d = Math.hypot(wiz.x - a.x, (wiz.y - a.y) * 1.3);
    const little = a.e.little; // a little explorer's Echo
    // indoors there's nowhere to hide; the Shade Elixir hides you outdoors unless you walk right into them
    const sight = ECHO.sight * (little ? KID_ECHO.sight : 1) * (fxOn('shade') ? 0.25 : 1);
    const chasing = grace <= 0 && (MAP.interior || d < sight);
    if (chasing) {
      a.tx = wiz.x;
      a.ty = wiz.y;
    } else if (Math.hypot(a.tx - a.x, a.ty - a.y) < 6) {
      a.wait -= dt;
      if (a.wait <= 0) {
        const ang = Math.random() * Math.PI * 2,
          r = Math.random() * a.e.r;
        a.tx = a.e.x + Math.cos(ang) * r;
        a.ty = a.e.y + Math.sin(ang) * r * 0.6;
        a.wait = 1 + Math.random() * 2.5;
      }
    }
    const w = chasing ? routeStep(a, a.tx, a.ty) : { x: a.tx, y: a.ty };
    const dx = w.x - a.x,
      dy = w.y - a.y,
      len = Math.hypot(dx, dy) || 1;
    a.moving = Math.hypot(a.tx - a.x, a.ty - a.y) > 6;
    if (a.moving) {
      const step = (chasing ? ECHO.chase * (little ? KID_ECHO.chase : 1) : ECHO.wander) * dt,
        ux = dx / len,
        uy = dy / len;
      const ox = a.x,
        oy = a.y;
      if (!blocked(a.x + ux * step, a.y)) a.x += ux * step;
      if (!blocked(a.x, a.y + uy * step)) a.y += uy * step;
      if (Math.abs(ux) > 0.2) a.face = ux > 0 ? 1 : -1;
      if (Math.hypot(a.x - ox, a.y - oy) < step * 0.2 && !chasing) {
        a.tx = a.x;
        a.ty = a.y;
      } // stuck: wait and pick again
      a.walk += dt * 6;
    }
    if (grace <= 0 && Math.abs(wiz.x - a.x) < ECHO.touch && Math.abs(wiz.y - a.y) < 18) {
      fight(a);
      return;
    }
  }
}
function drawEcho(a, t) {
  const img = a.img;
  if (!img.complete || !img.naturalWidth) return;
  const h = WIZ_H * (a.e.little ? KID_ECHO.size : a.strong ? 1.35 : a.h || 1.0),
    w = (h * img.naturalWidth) / img.naturalHeight;
  const bob = a.moving ? Math.abs(Math.sin(a.walk)) * 3 : Math.sin(t / 500 + a.e.x) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(a.x, a.y - 2, w * 0.32, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(a.x, a.y - bob);
  if (a.face < 0) ctx.scale(-1, 1);
  ctx.globalAlpha = a.e.el ? 0.88 + 0.12 * Math.sin(t / 180 + a.e.y) : 1; // Echoes flicker, a little
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
  if (a.n > 1) {
    // how many in the group
    ctx.font = 'bold 13px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(14,10,30,0.8)';
    ctx.fillRect(a.x + w * 0.25, a.y - h - 4, 22, 17);
    ctx.fillStyle = a.e.el ? SPILL[a.e.el][1] : '#ff8060';
    ctx.fillText('×' + a.n, a.x + w * 0.25 + 11, a.y - h + 9);
  }
}
// an incident's Echo (the Year): roams near its spot and charges like any; onWin when it's beaten
function spawnIncidentEcho(e) {
  if (actors.some(a => a.e.incident === e.id)) return;
  const strong = echoLeader(e).endsWith('_strong');
  actors.push({
    e: Object.assign({ r: 60 }, e, { incident: e.id }),
    x: e.x,
    y: e.y,
    tx: e.x,
    ty: e.y,
    wait: 1,
    face: -1,
    walk: 0,
    strong,
    img: imgOf('sprites/echoes/' + e.el + '_' + (strong ? 'strong' : 'weak') + '.png'),
    n: e.foes.length
  });
}
