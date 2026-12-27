// ═══════════════════════════════════════════════════════════════════════
// HOME ART: what's drawn by hand in Anvilmoot's houses rather than cut from a sheet (a room's `decor`,
// js/explore_rooms.js buildHome). Anvilmoot: the Krak brothers' chalk line, Zoldar's model of the town (the hold's own
// buildings, very small) and the old soldiers' painted pass with its lead figures. Gilden: Ottoline Daube's
// pictures (yours too), Captain Sprake's parrot, Noll's maps on their string, and Gilden from up in the air. Wrenford:
// Moll's geese and the bell ropes. Hollowmere: Bessie's pies, the man in the sheet, a glove, a shelf and some charms.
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
  // a framed picture on the wall, w wide, its foot at (x, y): `src` a face, or `hero` the wizard on show (you), by
  // `look`; `blank` is a canvas nobody has sat for
  const SKY = {
    heroic: ['#1c2340', '#5b6a92'],
    wise: ['#3a2414', '#7a5530'],
    rich: ['#7a1f2c', '#d8a53c'],
    honest: ['#5a5a50', '#a7a08c'],
    sea: ['#294a66', '#c9b98a']
  };
  function portrait(ctx, d) {
    const w = d.n.w || 34,
      h = d.n.h || w * 1.25,
      x = d.x - w / 2,
      y = d.y - h,
      c = SKY[d.n.look || 'honest'];
    ctx.save();
    if (d.n.blank) {
      // on its easel
      ctx.strokeStyle = '#6b4526';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const [a, b] of [
        [-0.2, -0.6],
        [0.2, 0.6],
        [0, 0]
      ]) {
        ctx.moveTo(d.x + a * w, y - 8);
        ctx.lineTo(d.x + b * w, d.y + 18);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 2, y + 1, w + 8, h + 6);
    ctx.fillStyle = '#5a3a14';
    ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
    ctx.fillStyle = '#d6a840';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = '#7a5520';
    ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, c[0]);
    g.addColorStop(1, c[1]);
    ctx.fillStyle = d.n.blank ? '#d9cfb8' : g;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (d.n.look === 'heroic') {
      ctx.strokeStyle = '#eef4ff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.8, y);
      for (const [a, b] of [
        [0.7, 0.16],
        [0.84, 0.2],
        [0.72, 0.42],
        [0.86, 0.44],
        [0.78, 0.7]
      ])
        ctx.lineTo(x + w * a, y + h * b);
      ctx.stroke();
    } else if (d.n.look === 'wise')
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = ['#8c2f2a', '#2f5a48', '#c29a4a', '#34426e'][(i * 5 + r * 3) % 4];
          ctx.fillRect(x + (i * w) / 9, y + (r * h) / 4 + 2 + (i % 3), w / 9 - 0.8, h / 4 - 3);
        }
    else if (d.n.look === 'rich') {
      ctx.fillStyle = 'rgba(255,226,130,0.9)';
      for (let i = 0; i < 26; i++) ctx.fillRect(x + ((i * 37) % w), y + ((i * 23) % h), 1.3, 1.3);
    } else if (d.n.look === 'sea') {
      // the Harbour Light, in oils
      ctx.fillStyle = '#23465a';
      ctx.fillRect(x, y + h * 0.66, w, h);
      ctx.fillStyle = '#efe3c4';
      ctx.fillRect(x + w * 0.42, y + h * 0.24, w * 0.16, h * 0.46);
      ctx.fillStyle = '#b8402c';
      ctx.fillRect(x + w * 0.42, y + h * 0.4, w * 0.16, h * 0.1);
      ctx.fillStyle = '#ffe48a';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.2, w * 0.09, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#4b4038';
      ctx.fillRect(x + w * 0.2, y + h * 0.68, w * 0.6, h * 0.08);
    }
    const im = d.n.hero || (d.n.src && img(d.n.src));
    if (im && (im.naturalWidth || im.width) && im.complete !== false) {
      const iw = im.naturalWidth || im.width,
        ih = im.naturalHeight || im.height;
      if (d.n.hero) {
        // head and shoulders of the figure, as big as the frame will take
        const k = (h * 1.95) / ih;
        ctx.drawImage(im, x + w / 2 - (iw * k) / 2, y + h * 0.1, iw * k, ih * k);
      } else ctx.drawImage(im, x, y + h - w, w, w);
    }
    ctx.fillStyle = 'rgba(255,240,200,0.08)';
    ctx.fillRect(x, y, w * 0.4, h);
    ctx.restore();
  }
  // a grey parrot on its perch; it leans, and it looks at you
  function parrot(ctx, d) {
    const t = performance.now() / 1000,
      lean = Math.sin(t * 1.3) * 0.1 + (Math.sin(t * 0.37) > 0.8 ? 0.35 : 0);
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 4, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#4a2f1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -40);
    ctx.moveTo(-13, -40);
    ctx.lineTo(13, -40);
    ctx.stroke();
    ctx.fillStyle = '#b8863c'; // its dish
    ctx.fillRect(9, -44, 8, 4);
    ctx.translate(-2, -41);
    ctx.rotate(lean);
    ctx.fillStyle = '#c23a2c';
    ctx.fillRect(-4, -2, 5, 12);
    ctx.fillStyle = '#8d959c';
    ctx.beginPath();
    ctx.ellipse(0, -9, 6.5, 10, 0.15, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#6c747c';
    ctx.beginPath();
    ctx.ellipse(-2, -7, 3.6, 8, 0.2, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#a7afb5';
    ctx.beginPath();
    ctx.arc(2, -20, 5.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#f4f1dc';
    ctx.beginPath();
    ctx.arc(3.6, -21, 2.2, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#16120e';
    ctx.beginPath();
    ctx.arc(4, -21, 1.1, 0, 7);
    ctx.moveTo(6.6, -22);
    ctx.quadraticCurveTo(12, -20, 8, -15.5);
    ctx.lineTo(6.2, -18);
    ctx.fill();
    ctx.restore();
  }
  // maps on a string, drying: n of them
  function maps(ctx, d) {
    const w = d.n * 26;
    ctx.save();
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(d.x - w / 2 - 6, d.y - 48);
    ctx.quadraticCurveTo(d.x, d.y - 38, d.x + w / 2 + 6, d.y - 48);
    ctx.stroke();
    for (let i = 0; i < d.n; i++) {
      const u = (i + 0.5) / d.n,
        x = d.x - w / 2 + u * w,
        y = d.y - 48 + 18 * u * (1 - u);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(performance.now() / 900 + i) * 0.05);
      ctx.fillStyle = '#e0c88e';
      ctx.fillRect(-9, 0, 18, 23);
      ctx.strokeStyle = '#7a5530';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.quadraticCurveTo(0, 2, 2, 10);
      ctx.quadraticCurveTo(4, 16, -4, 15);
      ctx.stroke();
      ctx.strokeStyle = '#b8301c';
      ctx.beginPath();
      ctx.moveTo(1, 16);
      ctx.lineTo(6, 20);
      ctx.moveTo(6, 16);
      ctx.lineTo(1, 20);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  // a goose with opinions, asleep if `n.asleep`, facing left if `n.left`, and `n.on` px up, on whatever it stands on
  function goose(ctx, d) {
    const n = d.n || {},
      t = performance.now() / 1000 + d.x,
      up = n.asleep ? 0 : 1,
      nod = up * (Math.sin(t * 1.1) * 0.08 + (Math.sin(t * 0.41) > 0.86 ? 0.3 : 0));
    ctx.save();
    ctx.translate(d.x, d.y - (n.on || 0));
    ctx.scale((n.left ? -1 : 1) * (n.k || 1), n.k || 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 4, 0, 0, 7);
    ctx.fill();
    const lift = n.sits || n.asleep ? 0 : 6;
    if (lift) {
      ctx.fillStyle = '#d9822b';
      ctx.fillRect(-4, -7, 2.5, 7);
      ctx.fillRect(3, -7, 2.5, 7);
    }
    ctx.translate(0, -lift);
    ctx.fillStyle = '#e9e6da';
    ctx.beginPath();
    ctx.moveTo(-19, -14); // tail
    ctx.quadraticCurveTo(-13, 1, 2, 0);
    ctx.quadraticCurveTo(15, -1, 13, -10);
    ctx.quadraticCurveTo(6, -19, -5, -15);
    ctx.quadraticCurveTo(-12, -12, -19, -14);
    ctx.fill();
    ctx.fillStyle = '#c7c6bd';
    ctx.beginPath(); // a folded wing
    ctx.ellipse(-3, -8, 9.5, 5, 0.12, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#e9e6da';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.translate(10, -10);
    ctx.rotate(nod);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    if (up) ctx.quadraticCurveTo(7, -9, 2, -19);
    else ctx.quadraticCurveTo(6, -8, -7, -5); // tucked under her wing
    ctx.stroke();
    if (up) {
      ctx.fillStyle = '#f3f0e6';
      ctx.beginPath();
      ctx.arc(3, -21, 4, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e08a2e';
      ctx.beginPath();
      ctx.moveTo(6, -23);
      ctx.lineTo(13, -19.5);
      ctx.lineTo(5.5, -18);
      ctx.fill();
      ctx.fillStyle = '#15110c';
      ctx.fillRect(3.6, -22.6, 1.6, 1.6);
    }
    ctx.restore();
  }

  // a rope from the floor to something that would rather be up
  function rope(ctx, d) {
    ctx.save();
    ctx.strokeStyle = '#c2a26a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.quadraticCurveTo(
      d.x + 5,
      d.y - d.n / 2,
      d.x + Math.sin(performance.now() / 1100 + d.x) * 3,
      d.y - d.n
    );
    ctx.stroke();
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(d.x - 3, d.y - 4, 6, 5);
    ctx.restore();
  }

  // ── Gilden from up in the air, out of a small house's window: over the screen till it's tapped ──
  function flight(text, btn) {
    return new Promise(done => {
      const el = document.createElement('div');
      el.id = 'ha-flight';
      el.style.cssText =
        "position:fixed;inset:0;z-index:900;background:#1a120c;color:#f6ead0;font:18px/1.4 'IM Fell English',Georgia,serif";
      el.innerHTML =
        '<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:0;right:0;top:0;padding:12px 18px;background:rgba(20,12,6,.7);text-align:center"><p style="max-width:680px;margin:0 auto;white-space:pre-line;font-size:16px"></p></div><div style="position:absolute;left:0;right:0;bottom:24px;text-align:center"><button type="button" style="font:inherit;color:inherit;background:#6b4a1c;border:1px solid #ffd860;border-radius:8px;min-height:44px;padding:4px 22px"></button></div>';
      el.querySelector('p').textContent = text;
      el.querySelector('button').textContent = btn;
      document.body.appendChild(el);
      const cv = el.querySelector('canvas'),
        c = cv.getContext('2d'),
        t0 = performance.now();
      let on = true;
      el.querySelector('button').onclick = () => {
        on = false;
        el.remove();
        done();
      };
      const cloud = (x, y, r) => {
        c.beginPath();
        for (const [a, b, k] of [
          [0, 0, 1],
          [0.9, 0.15, 0.75],
          [-0.9, 0.2, 0.7],
          [0.3, -0.45, 0.7]
        ])
          c.arc(x + a * r, y + b * r, r * k, 0, 7);
        c.fill();
      };
      (function frame() {
        if (!on || !el.isConnected) return;
        const dpr = Math.min(2, devicePixelRatio || 1),
          W = (cv.width = innerWidth * dpr),
          H = (cv.height = innerHeight * dpr),
          t = (performance.now() - t0) / 1000,
          up = 1 - Math.exp(-t / 3), // how high we've got
          hz = H * (0.32 + 0.08 * up);
        let g = c.createLinearGradient(0, 0, 0, hz);
        g.addColorStop(0, '#6fb0dc');
        g.addColorStop(1, '#f4e2b8');
        c.fillStyle = g;
        c.fillRect(0, 0, W, hz);
        g = c.createLinearGradient(0, hz, 0, H);
        g.addColorStop(0, '#7fb2c0');
        g.addColorStop(1, '#1f5a78');
        c.fillStyle = g;
        c.fillRect(0, hz, W, H);
        c.fillStyle = 'rgba(90,120,110,.75)'; // the Mainland, a long way off
        c.beginPath();
        c.moveTo(W * 0.4, hz);
        c.quadraticCurveTo(W * 0.65, hz - H * 0.018, W, hz - H * 0.008);
        c.lineTo(W, hz + 2);
        c.fill();
        // the coast, and the city on it, smaller the higher we go
        const k = 1.7 - 0.95 * up,
          X = u => W * 0.5 + (u - 0.5) * W * k,
          Y = v => hz + (v * k * 0.8 + 0.1) * (H - hz);
        c.fillStyle = '#79965a';
        c.beginPath();
        c.moveTo(X(-1.2), Y(1.6));
        c.lineTo(X(-1.2), Y(0.22));
        for (let i = 0; i <= 12; i++)
          c.lineTo(X(-1.2 + i * 0.18), Y(0.24 + Math.sin(i * 1.7) * 0.03 + i * 0.012));
        c.lineTo(X(1.02), Y(1.6));
        c.fill();
        const roofs = ['#b8553a', '#c98a3c', '#8c4030', '#d8a850', '#a8683c'];
        for (let r = 0; r < 9; r++)
          for (let i = 0; i < 20; i++) {
            const j = Math.sin(r * 31 + i * 17);
            if (j > 0.72) continue;
            const x = X(0.16 + i * 0.038 + j * 0.006),
              y = Y(0.42 + r * 0.062 + j * 0.008),
              s = W * 0.012 * k + 2;
            c.fillStyle = '#e8d6b0';
            c.fillRect(x, y, s * 1.5, s);
            c.fillStyle = roofs[(r * 3 + i) % 5];
            c.beginPath();
            c.moveTo(x - 1, y + 1);
            c.lineTo(x + s * 0.75, y - s * 0.9);
            c.lineTo(x + s * 1.5 + 1, y + 1);
            c.fill();
            if ((i + r * 5) % 7 === Math.floor(t * 2) % 7) {
              c.fillStyle = '#fff2b0';
              c.fillRect(x + s * 0.6, y + s * 0.3, s * 0.3, s * 0.3);
            }
          }
        for (let i = 0; i < 9; i++) {
          // ships in the roads
          const x = X(0.1 + i * 0.12),
            y = Y(0.2 - (i % 3) * 0.05),
            s = W * 0.009 * k + 2;
          c.fillStyle = '#5a3a20';
          c.fillRect(x, y, s * 2, s * 0.6);
          c.fillStyle = '#f6eeda';
          c.beginPath();
          c.moveTo(x + s, y - s * 2);
          c.lineTo(x + s * 2, y - 1);
          c.lineTo(x + s * 0.3, y - 1);
          c.fill();
        }
        for (let i = 0; i < 7; i++) {
          c.fillStyle = `rgba(255,255,255,${0.25 + (i % 3) * 0.14})`;
          const sp = 0.012 + (i % 4) * 0.009;
          cloud(
            (((i * 0.37 + t * sp) % 1.4) - 0.2) * W,
            H * (0.12 + ((i * 0.29) % 0.75)) + (1 - up) * -H * 0.4 * (i % 2 ? 1 : 0.4),
            W * (0.03 + (i % 3) * 0.02)
          );
        }
        // the window we're looking out of, rocking a little
        c.save();
        c.translate(W / 2, H / 2);
        c.rotate(Math.sin(t * 0.8) * 0.008);
        c.translate(-W / 2, -H / 2);
        const b = Math.min(W, H) * 0.06;
        c.fillStyle = '#4b2c17';
        c.fillRect(-b, -b, W + 2 * b, b * 2);
        c.fillRect(-b, -b, b * 2, H + 2 * b);
        c.fillRect(W - b, -b, b * 2, H + 2 * b);
        c.fillStyle = '#6b4526';
        c.fillRect(W / 2 - b * 0.16, 0, b * 0.32, H);
        c.fillRect(0, H * 0.46, W, b * 0.32);
        c.restore();
        requestAnimationFrame(frame);
      })();
    });
  }
  // a picture up close, with what's said of it, till it's tapped away
  // a bell rope down from the tower, its woolly grip at hand height: `n.h` px of it, `n.col` the grip's colour;
  // `n.pull` is when it was last pulled (performance.now())
  function bellrope(ctx, d) {
    const n = d.n,
      t = (performance.now() - (n.pull || -1e9)) / 1000,
      dip = t < 1.8 ? 26 * Math.sin((t / 1.8) * Math.PI * 2) * (1 - t / 1.8) : 0,
      x = d.x + Math.sin(performance.now() / 1700 + d.x) * 1.2,
      foot = d.y - 12 + dip,
      top = d.y - n.h;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, 6, 2, 0, 0, 7);
    ctx.fill();
    ctx.lineCap = 'round';
    for (const [w, c] of [
      [4, '#4b3a22'],
      [2.4, '#d8bd86']
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(d.x, top);
      ctx.lineTo(x, foot);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#efe6d2' : n.col;
      ctx.fillRect(x - 3.5, foot - 46 + i * 5, 7, 5);
    }
    ctx.restore();
  }

  // Bessie's top shelf: `n.n` pies in a row with a paper flag in each (`n.last`: the end one's flag is new, and gold)
  function pies(ctx, d) {
    const n = d.n.n,
      y = d.y - 52,
      w = n * 12.5 + 8;
    ctx.fillStyle = '#3a2212'; // the shelf, and its brackets
    ctx.fillRect(d.x - w / 2, y + 7, w, 2);
    for (const k of [-0.36, 0.36]) ctx.fillRect(d.x + w * k - 2, y + 7, 4, 9);
    ctx.fillStyle = '#9a6a3a';
    ctx.fillRect(d.x - w / 2, y + 3, w, 4);
    for (let i = 0; i < n; i++) {
      const x = d.x + (i - (n - 1) / 2) * 12.5;
      ctx.fillStyle = '#3d2413';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 6, 3.6, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = i % 3 ? '#c98f4a' : '#b87a38';
      ctx.beginPath();
      ctx.ellipse(x, y - 1.4, 5.2, 3.2, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e9c98c';
      ctx.fillRect(x - 3, y - 3, 6, 1);
      ctx.fillStyle = '#5b4630';
      ctx.fillRect(x, y - 13, 1, 11);
      ctx.fillStyle = d.n.last && i === n - 1 ? '#ffd86a' : '#f3ecd8';
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 13);
      ctx.lineTo(x + 8, y - 11 + Math.sin(performance.now() / 900 + i) * 0.5);
      ctx.lineTo(x + 1, y - 8);
      ctx.fill();
    }
  }
  // Barnaby, who's being an Echo: a man under a sheet. `n.jump` is when he was last prodded (performance.now())
  function sheet(ctx, d) {
    const t = performance.now(),
      j = (t - (d.n.jump || -1e9)) / 1000,
      up = j < 0.7 ? Math.sin((j / 0.7) * Math.PI) * 22 : 0,
      sway = Math.sin(t / 900) * 1.6;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, 15, 5, 0, 0, 7);
    ctx.fill();
    ctx.translate(d.x, d.y - up);
    ctx.fillStyle = '#4a3322'; // his shoes
    ctx.fillRect(-8, -4, 7, 4);
    ctx.fillRect(2, -4, 7, 4);
    ctx.fillStyle = '#e4e2dc';
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.quadraticCurveTo(-13, -30, -9 + sway, -50);
    ctx.quadraticCurveTo(sway, -67, 9 + sway, -50);
    ctx.quadraticCurveTo(14, -30, 16, -4);
    for (const [x, y] of [
      [10, -8],
      [5, -4],
      [0, -8],
      [-6, -4],
      [-10, -8]
    ])
      ctx.lineTo(x, y);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,122,140,0.6)'; // its folds
    ctx.lineWidth = 1.4;
    for (const x of [-7, 0.5, 8]) {
      ctx.beginPath();
      ctx.moveTo(x * 0.5 + sway, -40);
      ctx.quadraticCurveTo(x * 0.8, -24, x, -9);
      ctx.stroke();
    }
    ctx.fillStyle = '#17131a';
    for (const x of [-4.4, 2.6]) {
      ctx.beginPath();
      ctx.ellipse(x + sway, -50, 2, 2.8, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
  // a duellist's glove on its hook
  function glove(ctx, d) {
    const x = d.x,
      y = d.y - 58;
    ctx.save();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(x - 1, y - 4, 3, 4);
    ctx.fillStyle = '#5a2f8f';
    ctx.beginPath();
    ctx.roundRect(x - 5, y + 6, 11, 9, 3);
    ctx.fill();
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 5 + i * 2.8, y + 12, 2.2, 7 - (i % 3 ? 0 : 2));
    ctx.fillRect(x + 5, y + 8, 4, 2.6);
    ctx.fillStyle = '#e0b04a'; // its gold cuff
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x + 5.5, y + 7);
    ctx.lineTo(x - 4.5, y + 7);
    ctx.fill();
    ctx.restore();
  }
  // a glass held up to the wall by a nail and a loop of ribbon: for hearing next door
  function tumbler(ctx, d) {
    for (const dx of [0, 15]) {
      const x = d.x + dx,
        y = d.y - 38;
      ctx.fillStyle = 'rgba(190,220,235,0.55)';
      ctx.fillRect(x - 4, y - 6, 8, 12);
      ctx.strokeStyle = 'rgba(240,250,255,0.9)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 4, y - 6, 8, 12);
      ctx.fillStyle = '#3c2413'; // a stool under each
      ctx.fillRect(x - 6, d.y - 12, 12, 3);
      ctx.fillRect(x - 5, d.y - 9, 2, 9);
      ctx.fillRect(x + 3, d.y - 9, 2, 9);
    }
  }
  // the shelf Gabe Rudge put up. It isn't straight
  function shelfUp(ctx, d) {
    ctx.save();
    ctx.translate(d.x, d.y - 46);
    ctx.rotate(0.13);
    ctx.fillStyle = '#4a2d17';
    ctx.fillRect(-24, 0, 48, 5);
    ctx.fillStyle = '#8f6236';
    ctx.fillRect(-24, -1.5, 48, 3);
    ctx.fillStyle = '#4a6fa5';
    ctx.fillRect(12, -10, 8, 9); // a jug, on its way
    ctx.restore();
  }
  // Zenobia's charms, `n.n` of them, on a string along the wall
  function charms(ctx, d) {
    const n = d.n.n,
      t = performance.now() / 1000;
    ctx.strokeStyle = '#6a5236';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(d.x - n * 7, d.y - 98);
    ctx.quadraticCurveTo(d.x, d.y - 88, d.x + n * 7, d.y - 98);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n,
        x = d.x + (k - 0.5) * n * 14 + Math.sin(t + i * 2) * 0.8,
        y = d.y - 98 + 20 * k * (1 - k);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
      ctx.fillStyle = ['#b06a48', '#8a7a5a', '#6f8a86', '#a88a4a', '#8a5a7a'][i % 5];
      ctx.beginPath();
      ctx.arc(x, y + 11, 4.6, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(30,18,10,0.75)';
      ctx.fillRect(x - 2, y + 9, 4, 1.2);
      ctx.fillRect(x - 0.6, y + 8.5, 1.2, 5);
    }
  }

  function show(n, text, btn) {
    return new Promise(done => {
      const el = document.createElement('div');
      el.id = 'ha-show';
      el.style.cssText =
        "position:fixed;inset:0;z-index:900;background:rgba(18,10,6,.94);color:#f6ead0;font:18px/1.4 'IM Fell English',Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px;text-align:center";
      el.innerHTML =
        '<canvas></canvas><p style="max-width:560px;margin:0;white-space:pre-line"></p><button type="button" style="font:inherit;color:inherit;background:#6b4a1c;border:1px solid #ffd860;border-radius:8px;min-height:44px;padding:4px 22px"></button>';
      el.querySelector('p').textContent = text;
      el.querySelector('button').textContent = btn;
      el.querySelector('button').onclick = () => {
        el.remove();
        done();
      };
      document.body.appendChild(el);
      const cv = el.querySelector('canvas'),
        h = Math.min(innerHeight * 0.52, innerWidth * 0.95, 460),
        w = h * 0.8,
        dpr = Math.min(2, devicePixelRatio || 1),
        k = (h / 62) * dpr; // the picture as it's drawn on the wall, scaled up
      cv.width = (w + 30) * dpr;
      cv.height = (h + 30) * dpr;
      cv.style.width = w + 30 + 'px';
      cv.style.height = h + 30 + 'px';
      const c = cv.getContext('2d');
      c.scale(k, k);
      const W = cv.width / k,
        H = cv.height / k;
      portrait(c, { x: W / 2, y: H - 7, n: Object.assign({}, n, { w: W - 14, h: H - 14 }) });
    });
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
    portrait,
    parrot,
    maps,
    rope,
    bellrope,
    goose,
    pies,
    sheet,
    glove,
    tumbler,
    shelfUp,
    charms,
    wool: at(0.65, wool),
    loaves: at(0.75, loaves),
    toys: at(0.6, toys),
    kettle: (c, d) => kettle(c, d.x, d.y, 0.75, Math.round(d.x))
  };
  window.HomeArt = {
    flight,
    show,
    TOWN: TOWN.map(p => p[0]), // the sheets a room with the model in it needs (js/explore.js, atlasesFor)
    draw(ctx, d, piece) {
      if (d.type === 'chalk') chalk(ctx, d);
      else if (d.type === 'town') town(ctx, d, piece);
      else if (d.type === 'pass') pass(ctx, d);
      else if (SMALL[d.type]) SMALL[d.type](ctx, d);
    }
  };
})();
