// Weather and drifting things: embers, snow, rain, dust.
'use strict';

// each map's weather (MAP.fx): particles that drift through it, day and night.
// n = particles per tile, v = [min speed, extra] in px/s along their path
const FX_TYPES = {
  embers: { n: 1 / 6, v: [18, 30] },
  motes: { n: 1 / 7, v: [12, 22] },
  snow: { n: 1 / 4, v: [25, 30] },
  rain: { n: 1 / 3, v: [420, 200] },
  dust: { n: 1 / 8, v: [10, 20] },
  wind: { n: 1 / 9, v: [260, 160] },
  shade: { n: 1 / 14, v: [6, 10] }
};
function drawEmbers(t, cw, ch) {
  const fx = MAP.fx,
    sec = t / 1000;
  const vis = (x, y, m) => !(x < cam.x - m || x > cam.x + cw + m || y < cam.y - m || y > cam.y + ch + m);
  ctx.globalCompositeOperation = fx === 'shade' || fx === 'dust' ? 'source-over' : 'lighter';
  for (const e of embers) {
    const life = ((sec * e.v) / 300 + e.p) % 1;
    if (fx === 'embers' || fx === 'motes') {
      // rise and flicker
      const x = e.x + Math.sin(t / 900 + e.w) * 14 + life * 30,
        y = e.y - life * 300;
      if (!vis(x, y, 10)) continue;
      const a = Math.sin(life * Math.PI) * (0.55 + 0.45 * Math.sin(t / 90 + e.w * 7));
      ctx.fillStyle =
        fx === 'embers'
          ? `rgba(255,${120 + Math.round(80 * (1 - life))},40,${a.toFixed(2)})`
          : `rgba(${170 + Math.round(60 * life)},120,255,${a.toFixed(2)})`;
      ctx.fillRect(x, y, e.s * 1.6, e.s * 1.6);
    } else if (fx === 'snow') {
      // fall, swaying
      const x = e.x + Math.sin(t / 1300 + e.w) * 22,
        y = e.y - 150 + life * 300;
      if (!vis(x, y, 10)) continue;
      ctx.fillStyle = `rgba(240,248,255,${(0.75 * Math.sin(life * Math.PI)).toFixed(2)})`;
      ctx.fillRect(x, y, e.s * 1.8, e.s * 1.8);
    } else if (fx === 'rain') {
      // fast, slanted streaks
      const x = e.x + life * 80,
        y = e.y - 150 + life * 300;
      if (!vis(x, y, 20)) continue;
      ctx.strokeStyle = 'rgba(170,200,240,0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 14);
      ctx.stroke();
    } else if (fx === 'dust') {
      // drifting grit
      const x = e.x + life * 300,
        y = e.y + Math.sin(t / 1700 + e.w) * 18;
      if (!vis(x, y, 10)) continue;
      ctx.fillStyle = `rgba(200,170,110,${(0.45 * Math.sin(life * Math.PI)).toFixed(2)})`;
      ctx.fillRect(x, y, e.s * 2, e.s * 2);
    } else if (fx === 'wind') {
      // gusts: long streaks and blown leaves
      const x = e.x - 150 + life * 300,
        y = e.y + Math.sin(life * 6 + e.w) * 10;
      if (!vis(x, y, 40)) continue;
      const a = Math.sin(life * Math.PI);
      if (e.s > 2.2) {
        ctx.fillStyle = `rgba(230,170,90,${(0.8 * a).toFixed(2)})`;
        ctx.fillRect(x, y, 3, 2);
      } else {
        ctx.strokeStyle = `rgba(240,245,255,${(0.3 * a).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 36, y - 2);
        ctx.stroke();
      }
    } else if (fx === 'shade') {
      // slow drifting smudges of dark
      const x = e.x + Math.sin(t / 2500 + e.w) * 30,
        y = e.y - life * 120;
      if (!vis(x, y, 40)) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 22 + e.s * 8);
      g.addColorStop(0, `rgba(20,0,35,${(0.35 * Math.sin(life * Math.PI)).toFixed(2)})`);
      g.addColorStop(1, 'rgba(20,0,35,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 40, y - 40, 80, 80);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  // Spirewatch's lightning: a flash, a second flicker, every few seconds
  if (MAP.storm) {
    const k = t % 6300,
      f = k < 90 ? 1 : k > 200 && k < 260 ? 0.6 : 0;
    if (f) {
      ctx.fillStyle = `rgba(200,215,255,${0.28 * f})`;
      ctx.fillRect(cam.x, cam.y, cw, ch);
    }
  }
}
