// ═══════════════════════════════════════════════════════════════════════
// HOME ART: what's drawn by hand in Anvilmoot's houses rather than cut from a sheet (a room's `decor`,
// js/explore_rooms.js buildHome): the Krak brothers' chalk line, Zoldar's model of the town (the hold's own
// buildings, very small) and the old soldiers' painted pass with its lead figures.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const imgs = {};
  const img = src => {
    if (!imgs[src]) {
      imgs[src] = new Image();
      imgs[src].src = src;
    }
    return imgs[src];
  };
  // a table w wide and h deep whose front edge stands at (x, y); its top is `up` px off the floor
  const UP = 26;
  function table(ctx, d, top) {
    const x0 = d.x - d.w / 2,
      y0 = d.y - d.h - UP + 6;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x0 - 3, d.y - 8, d.w + 6, 10);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(x0, y0 + d.h - 2, d.w, UP); // the front
    ctx.fillStyle = '#281810';
    for (let i = 1; i < 4; i++) ctx.fillRect(x0 + (d.w * i) / 4, y0 + d.h + 5, 2, UP - 9);
    ctx.fillStyle = '#6b4526';
    ctx.fillRect(x0 - 4, y0 - 4, d.w + 8, d.h + 8);
    ctx.fillStyle = '#8f6236';
    ctx.fillRect(x0 - 4, y0 + d.h, d.w + 8, 4);
    ctx.fillStyle = top;
    ctx.fillRect(x0 + 2, y0 + 1, d.w - 4, d.h - 4);
    return [x0 + 2, y0 + 1, d.w - 4, d.h - 4];
  }
  function chalk(ctx, d) {
    ctx.save();
    ctx.strokeStyle = 'rgba(240,236,222,0.8)';
    ctx.lineCap = 'round';
    for (let y = d.y, i = 0; y < d.to; y += 9, i++) {
      const j = Math.sin(i * 2.7) * 1.4;
      ctx.lineWidth = 3.5 + Math.sin(i * 1.9) * 1.2;
      ctx.beginPath();
      ctx.moveTo(d.x + j, y);
      ctx.lineTo(d.x + Math.sin((i + 1) * 2.7) * 1.4, Math.min(d.to, y + 7.5));
      ctx.stroke();
    }
    ctx.restore();
  }
  // Anvilmoot in little: across (0–1), down (0–1), the piece and its scale
  const TOWN = [
    ['amHouse1', 0.06, 0.38, 0.14],
    ['amHouse2', 0.15, 0.38, 0.14],
    ['amMootHall', 0.28, 0.42, 0.13],
    ['amGreatGate', 0.5, 0.42, 0.13],
    ['amHouse3', 0.7, 0.38, 0.14],
    ['amHouse1', 0.8, 0.38, 0.14],
    ['amHouse2', 0.92, 0.38, 0.14],
    ['amLanternPost', 0.41, 0.62, 0.16],
    ['amLanternPost', 0.59, 0.62, 0.16],
    ['amWell', 0.5, 0.72, 0.13],
    ['amHouse2', 0.72, 0.8, 0.14],
    ['amHouse3', 0.84, 0.8, 0.14]
  ];
  function town(ctx, d, piece) {
    const [x, y, w, h] = table(ctx, d, '#8b8f86');
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y - 40, w, h + 40);
    ctx.clip();
    // the cliff: a row of peaks with flour for snow
    ctx.fillStyle = '#5b6066';
    ctx.fillRect(x, y - 4, w, h * 0.38);
    for (let i = 0; i < 9; i++) {
      const px = x + (w * (i + 0.5)) / 9,
        ph = 24 + Math.abs(Math.sin(i * 1.7)) * 16,
        pw = w / 13,
        at = (t, side) => px + side * pw * t;
      ctx.fillStyle = i % 2 ? '#666c73' : '#545a61';
      ctx.beginPath();
      ctx.moveTo(at(1.1, -1), y + 8);
      ctx.lineTo(px, y + 8 - ph);
      ctx.lineTo(at(1.1, 1), y + 8);
      ctx.fill();
      ctx.fillStyle = '#eef2f4';
      ctx.beginPath();
      ctx.moveTo(at(0.42, -1), y + 8 - ph * 0.62);
      ctx.lineTo(px, y + 8 - ph);
      ctx.lineTo(at(0.42, 1), y + 8 - ph * 0.62);
      ctx.lineTo(at(0.14, 1), y + 8 - ph * 0.72);
      ctx.lineTo(at(0.1, -1), y + 8 - ph * 0.58);
      ctx.fill();
    }
    ctx.fillStyle = '#7d8c58'; // moss for lawns
    ctx.fillRect(x, y + h * 0.7, w * 0.3, h * 0.3);
    ctx.fillStyle = '#6c97ad'; // the badgers' pool
    ctx.beginPath();
    ctx.ellipse(x + w * 0.1, y + h * 0.86, 9, 4, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#3f3a34'; // the ore line and its turning-plate
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.95, w * 0.17, h * 0.24, 0, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w * 0.6, y + h * 0.93, 4, 0, 7);
    ctx.stroke();
    for (const [k, px, py, s] of TOWN) piece(k, x + px * w, y + py * h, undefined, s);
    ctx.fillStyle = '#ffcf6a'; // the little door that isn't there
    ctx.fillRect(x + w * 0.365, y + h * 0.34, 7, 10);
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(x + w * 0.365 + 2, y + h * 0.34 + 3, 3, 7);
    ctx.fillStyle = '#e9e9e4'; // badgers, bean-sized
    for (const [bx, by] of [
      [0.17, 0.82],
      [0.21, 0.9]
    ]) {
      ctx.fillStyle = '#4a4a50';
      ctx.fillRect(x + bx * w, y + by * h, 6, 3);
      ctx.fillStyle = '#efefe8';
      ctx.fillRect(x + bx * w + 4, y + by * h, 2, 2);
    }
    ctx.restore();
  }
  // the pass, with both armies out
  const ARMY = [
    ['sprites/forest/goblin.png', 0.5, 0.2, 12, 11, true],
    ['sprites/forest/goblin.png', 0.24, 0.3, 9, 11, true],
    ['sprites/forest/orc_bigun.png', 0.78, 0.32, 4, 17, true],
    ['sprites/mine/mine_warrior.png', 0.34, 0.8, 9, 13],
    ['sprites/mine/mine_warrior.png', 0.7, 0.84, 9, 13]
  ];
  function pass(ctx, d) {
    const [x, y, w, h] = table(ctx, d, '#6f8455');
    ctx.fillStyle = '#e6ebee';
    ctx.fillRect(x, y, w, h * 0.16);
    for (const [cx, cy] of [
      [0.1, 0.52],
      [0.9, 0.6]
    ]) {
      ctx.fillStyle = '#55504b';
      ctx.beginPath();
      ctx.moveTo(x + cx * w - 16, y + cy * h + 10);
      ctx.lineTo(x + cx * w - 6, y + cy * h - 14);
      ctx.lineTo(x + cx * w + 6, y + cy * h - 6);
      ctx.lineTo(x + cx * w + 15, y + cy * h + 10);
      ctx.fill();
    }
    for (const [src, cx, cy, n, s, flip] of ARMY) {
      const im = img(src);
      if (!im.complete || !im.naturalWidth) continue;
      const iw = (s * im.naturalWidth) / im.naturalHeight,
        per = Math.ceil(n / 2);
      for (let i = 0; i < n; i++) {
        const fx = x + cx * w + ((i % per) - (per - 1) / 2) * 8,
          fy = y + cy * h + Math.floor(i / per) * 7;
        ctx.fillStyle = 'rgba(20,20,16,0.7)';
        ctx.fillRect(fx - 3, fy - 1, 6, 2);
        ctx.save();
        ctx.translate(fx, fy);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(im, -iw / 2, -s, iw, s);
        ctx.restore();
      }
    }
  }
  // a few kettles, balls of wool, loaves and toys
  function kettle(ctx, x, y, s, i) {
    const col = ['#b8713a', '#8b9198', '#a35a2c', '#6f767d', '#c9853f'][i % 5];
    ctx.strokeStyle = '#2a1c12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 11 * s, 7 * s, Math.PI, 0); // the handle
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + 6 * s, y - 4 * s);
    ctx.lineTo(x + 14 * s, y - 11 * s);
    ctx.lineTo(x + 11 * s, y - 12 * s);
    ctx.lineTo(x + 5 * s, y - 9 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - 6 * s, 9 * s, 7 * s, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,210,0.55)';
    ctx.fillRect(x - 5 * s, y - 10 * s, 3 * s, 4 * s);
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(x - 1.5 * s, y - 15 * s, 3 * s, 3 * s);
  }
  // hung on a rail along the back wall
  function kettles(ctx, d) {
    const w = 5 * 34;
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(d.x, d.y - 86, w, 5);
    for (let i = 0; i < 5; i++) {
      const x = d.x + 18 + i * 33;
      ctx.fillStyle = '#1c130c';
      ctx.fillRect(x - 1, d.y - 82, 2, 9);
      kettle(ctx, x, d.y - 61, 0.72, i);
    }
  }
  function wool(ctx, d) {
    const col = ['#b8463c', '#4a6fa5', '#d0a040'][Math.round(d.x) % 3];
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(d.x - 8, d.y - 2, 16, 3);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(d.x, d.y - 7, 7, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    for (const r of [-0.6, 0.2, 1]) {
      ctx.beginPath();
      ctx.ellipse(d.x, d.y - 7, 6, 2.6, r, 0, Math.PI);
      ctx.stroke();
    }
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(d.x + 5, d.y - 2);
    ctx.quadraticCurveTo(d.x + 18, d.y + 6, d.x + 26, d.y - 2);
    ctx.stroke();
  }
  function loaves(ctx, d) {
    for (let i = 0; i < (d.n || 3); i++) {
      const x = d.x + (i - ((d.n || 3) - 1) / 2) * 17,
        y = d.y - 44; // up on the counter it stands in front of
      ctx.fillStyle = '#4a2c16';
      ctx.beginPath();
      ctx.ellipse(x, y, 8.5, 6, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#b47a3c';
      ctx.beginPath();
      ctx.ellipse(x, y - 1, 7.5, 5, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e8cf9c';
      for (const k of [-3, 0, 3]) ctx.fillRect(x + k, y - 4, 1.5, 4);
    }
  }
  function toys(ctx, d) {
    [
      ['#b8463c', 0, 0],
      ['#4a6fa5', 11, 1],
      ['#d0a040', 5, -9]
    ].forEach(([c, dx, dy]) => {
      ctx.fillStyle = '#20140c';
      ctx.fillRect(d.x + dx - 1, d.y + dy - 11, 12, 12);
      ctx.fillStyle = c;
      ctx.fillRect(d.x + dx, d.y + dy - 10, 10, 10);
    });
    ctx.fillStyle = '#54565e'; // a wooden badger on wheels
    ctx.fillRect(d.x - 26, d.y - 9, 15, 7);
    ctx.fillStyle = '#efefe8';
    ctx.fillRect(d.x - 13, d.y - 12, 7, 7);
    ctx.fillStyle = '#22222a';
    ctx.fillRect(d.x - 11, d.y - 12, 2, 7);
    for (const w of [-24, -15]) {
      ctx.beginPath();
      ctx.arc(d.x + w, d.y - 1, 3, 0, 7);
      ctx.fill();
    }
  }
  // drawn smaller than written, about where it stands: to a person's size (a dwarf is 45 px)
  const at = (k, f) => (ctx, d) => {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.scale(k, k);
    ctx.translate(-d.x, -d.y);
    f(ctx, d);
    ctx.restore();
  };
  const SMALL = {
    kettles,
    wool: at(0.65, wool),
    loaves: at(0.75, loaves),
    toys: at(0.6, toys),
    kettle: (c, d) => kettle(c, d.x, d.y, 0.75, Math.round(d.x))
  };
  window.HomeArt = {
    TOWN: TOWN.map(p => p[0]), // the sheets a room with the model in it needs (js/explore.js, atlasesFor)
    draw(ctx, d, piece) {
      if (d.type === 'chalk') chalk(ctx, d);
      else if (d.type === 'town') town(ctx, d, piece);
      else if (d.type === 'pass') pass(ctx, d);
      else if (SMALL[d.type]) SMALL[d.type](ctx, d);
    }
  };
})();
