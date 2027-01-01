// Night: the dark, and the lights in it.
'use strict';

function lightsInView(cw, ch) {
  const out = [];
  const near = (x, y) =>
    !(x < cam.x - 300 || x > cam.x + cw + 300 || y < cam.y - 300 || y > cam.y + ch + 300);
  for (const o of objs) {
    const L = P.lightsOf(o.kind);
    if (!L || (o.decal && P.BRIDGE[o.kind])) continue;
    const s = sizeOf(o.kind, o.scale);
    for (const [lx, ly, type] of L) {
      const sc = P.scaleOf(o.kind, o.scale),
        fr = lx <= 1 && ly <= 1,
        x = o.x - s.w / 2 + (fr ? lx * s.w : lx * sc),
        y = o.y - s.h + (fr ? ly * s.h : ly * sc);
      // a burnt house's windows glow ember-orange: what's inside isn't a hearth
      if (near(x, y))
        out.push({
          x,
          y,
          r: (type === 'lamp' ? 150 : 105) * (MAP.interior ? 0.8 : 1),
          seed: +o.id || o.x, // (a quest's prop goes by name)
          c:
            type === 'lamp'
              ? undefined
              : o.kind.endsWith('_burnt')
                ? '255,120,50'
                : MAP.windowGlow && PAL && o.kind.endsWith(PAL)
                  ? MAP.windowGlow
                  : undefined
        });
    }
  }
  for (const g of MAP.glows || [])
    if (near(g.x, g.y)) out.push({ x: g.x, y: g.y, r: g.r, c: g.c, seed: g.x });
  for (const n of npcs)
    if (!n.gone && NPC_SPRITE[n.role] && near(n.x, n.y))
      out.push({
        x: n.x,
        y: n.y - WIZ_H * 0.6,
        r: 120,
        c: n.role === 'wenna' ? '255,140,60' : '255,215,120',
        seed: n.x
      });
  for (const a of actors)
    if (a.e.el && near(a.x, a.y)) {
      const h = parseInt(SPILL[a.e.el][1].slice(1), 16);
      out.push({
        x: a.x,
        y: a.y - WIZ_H * 0.6,
        r: a.strong ? 150 : 110,
        c: [h >> 16, (h >> 8) & 255, h & 255].join(','),
        seed: a.e.x
      });
    }
  return out;
}
// small things to look at in a room are drawn to a person's size, so they catch the light now and then
const GLINT_MS = 3200;
function drawGlints(t) {
  if (!MAP.interior || !window.ExploreRooms) return;
  for (const o of objs) {
    if (!o.lore || o.lb || !ExploreRooms.ITEM_SCALE[o.kind]) continue;
    const s = sizeOf(o.kind, o.scale);
    if (s.h > 26) continue;
    const p = ((t + o.id * 977) % GLINT_MS) / 600;
    if (p > 1) continue;
    const k = Math.sin(p * Math.PI),
      r = 2 + 4 * k;
    ctx.save();
    ctx.translate(o.x + s.w * 0.2, o.y - s.h * 0.75);
    ctx.globalAlpha = k * 0.9;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i % 2 ? r * 0.22 : r,
        a = (i * Math.PI) / 4;
      ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    ctx.fill();
    ctx.restore();
  }
}
function drawNight(t, cw, ch, D) {
  const lights = lightsInView(cw, ch);
  if (scene && scene.lights) lights.push(...scene.lights());
  lights.push({ x: wiz.x, y: wiz.y - WIZ_H * 0.6, r: 140, wiz: true, seed: 0 });
  if (wizGlow)
    lights.push({ x: wizGlow.x, y: wizGlow.y, r: wizGlow.lamp ? 190 : 120, c: wizGlow.c, seed: 7 }); // your staff lights the street
  dctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -cam.x * dpr * zoom, -cam.y * dpr * zoom);
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(cam.x, cam.y, cw, ch);
  dctx.fillStyle = `rgba(${Math.round(8 + 40 * (1 - D))},${Math.round(12 + 10 * (1 - D))},${Math.round(36 - 6 * (1 - D))},${(0.66 * D).toFixed(3)})`;
  dctx.fillRect(cam.x, cam.y, cw, ch); // dusk is warmer
  dctx.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    const r = L.r * (1 + Math.sin(t / 140 + L.seed * 1.7) * 0.04);
    const g = dctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r);
    const a = L.c ? 0.6 : 0.95;
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(0.5, `rgba(0,0,0,${a / 2})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.fillRect(L.x - r, L.y - r, r * 2, r * 2);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(dark, 0, 0);
  ctx.restore();
  // a glow on top: warm for lamps and windows, a map's own colour for its glows
  ctx.globalCompositeOperation = 'lighter';
  for (const L of lights) {
    if (L.wiz) continue;
    const flick = L.c ? 0.6 + 0.4 * Math.sin(t / 420 + L.seed) * Math.sin(t / 170 + L.seed * 3) : 1;
    const r = L.r * (L.c ? 0.7 : 0.45) * (1 + Math.sin(t / 110 + L.seed) * 0.08);
    const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r);
    const c = L.c || '255,190,90';
    g.addColorStop(0, `rgba(${c},${(L.c ? 0.3 : 0.38) * flick * D})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(L.x - r, L.y - r, r * 2, r * 2);
  }
  for (const f of fireflies) {
    const x = f.x + Math.sin(t / 1900 + f.a) * f.s * 3,
      y = f.y + Math.cos(t / 2300 + f.a) * f.s * 2;
    if (x < cam.x || x > cam.x + cw || y < cam.y || y > cam.y + ch) continue;
    const a = (0.5 + 0.5 * Math.sin(t / 400 + f.p)) * D;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
    g.addColorStop(0, `rgba(220,255,140,${0.9 * a})`);
    g.addColorStop(1, 'rgba(160,255,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 7, y - 7, 14, 14);
  }
  ctx.globalCompositeOperation = 'source-over';
}
