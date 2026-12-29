// The Stoneheart Delve in painted sprites (a trial; ☰ → Graphics in js/mine.js, saved as wd-mine-art): the
// walkable Delve's own pieces (sheets 52 and 53, js/delve_map.js), Explore's floors and loose goods, the dwarf
// figures painted by js/explore_hero.js in their trade's colour, Durin's battle sprite and the elementals'.
// js/mine.js asks for each thing in turn (MineArt.on() first) and draws its own canvas version of anything
// this returns false for: what has no art, and everything until the pictures have arrived.
window.MineArt = (function () {
  'use strict';
  const SHEETS = ['ruins', 'ruins2', 'ruins3', 'ruins24', 'ruins42', 'ruins44', 'ruins52', 'ruins53'];
  const KEY = 'wd-mine-art';
  const rects = {}, // piece → [x, y, w, h, image]
    imgs = {}; // whole pictures (Durin, the elementals, painted dwarves): id → canvas or null while loading
  let state = 0, // 0 not asked for, 1 loading, 2 ready
    stamped = new Map();
  const stats = { stamps: 0 };

  let want = false;
  try {
    want = localStorage.getItem(KEY) === 'on';
  } catch (e) {}
  const on = () => want && state === 2;
  function set(v) {
    want = v;
    try {
      localStorage.setItem(KEY, v ? 'on' : 'off');
    } catch (e) {}
    if (v) load();
  }
  const image = src =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('no picture ' + src));
      i.src = src;
    });
  async function load() {
    if (state || !want) return;
    state = 1;
    try {
      await Promise.all(
        SHEETS.map(async n => {
          const [r, img] = await Promise.all([
            fetch('sprites/ruins/' + n + '.json', { cache: 'no-cache' }).then(q => q.json()),
            image('sprites/ruins/' + n + '.png')
          ]);
          for (const k in r) if (!rects[k]) rects[k] = [r[k][0], r[k][1], r[k][2], r[k][3], img];
        })
      );
      state = 2;
    } catch (e) {
      console.warn('the Delve’s sprites', e);
      state = 0;
    }
  }

  // ── stamps: a piece at the size it's drawn, scaled down well once and copied after that ──
  function shrink(src, sx, sy, sw, sh, w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, w);
    cv.height = Math.max(1, h);
    const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    return cv;
  }
  const EDGE = { amFloor: 9, tr_dirt_11_ash: 1, dvFaceGranite: 4, dvFaceBasalt: 4 };
  EDGE.dvFaceQuartz = EDGE.dvFaceHot = EDGE.dvFaceLiving = 4;
  const px = () => Math.min(2, window.devicePixelRatio || 1);
  function stamp(id, w, h) {
    const q = rects[id],
      W = Math.round(w * px()),
      H = Math.round(h * px()),
      k = id + '/' + W + '/' + H;
    let cv = stamped.get(k);
    if (!cv) {
      if (stamped.size > 500) stamped.clear();
      const m = EDGE[id.replace(/\d+$/, '')] || 0; // ground tiles lose their pale or dark rim, so they join up
      cv = q
        ? shrink(q[4], q[0] + m, q[1] + m, q[2] - m * 2, q[3] - m * 2, W, H)
        : shrink(imgs[id], 0, 0, imgs[id].width, imgs[id].height, W, H);
      stamped.set(k, cv);
      stats.stamps++;
    }
    return cv;
  }
  // a piece w wide, its foot in the middle at (cx, by)
  function put(c, id, cx, by, w, sy) {
    const q = rects[id];
    if (!q) return false;
    const h = ((w * q[3]) / q[2]) * (sy || 1);
    c.drawImage(stamp(id, w, h), cx - w / 2, by - h, w, h);
    return true;
  }

  const hash = (x, y, k) => {
    let h = (x * 374761393 + y * 668265263 + (k || 0) * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // ── ground and rock ──
  const STONES = ['Granite', 'Basalt', 'Quartz', 'Hot', 'Living'];
  const WASH = ['', 'rgba(24,30,48,.34)', 'rgba(70,62,96,.3)', 'rgba(70,14,6,.36)', 'rgba(16,40,36,.42)'];
  // o = {isFloor(x, y), z}: what's beside a tile, and which layer
  function floor(c, t, X, Y, s, x, y, o) {
    const e = s + 0.5;
    c.drawImage(stamp(t.r && t.o !== 'soil' ? 'amFloor' : 'tr_dirt_11_ash', s, s), X, Y, e, e);
    // soil is dark earth; else the floor takes a little of its layer's stone
    const wash = t.o === 'soil' ? 'rgba(62,36,14,.62)' : WASH[o.z];
    if (wash) {
      c.fillStyle = wash;
      c.fillRect(X, Y, e, e);
    }
    // the rock's shadow falls on the floor beside it
    if (!o.isFloor(x, y - 1)) {
      c.fillStyle = 'rgba(0,0,0,.34)';
      c.fillRect(X, Y, e, s * 0.16);
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.fillRect(X, Y + s * 0.16, e, s * 0.12);
    }
    c.fillStyle = 'rgba(0,0,0,.2)';
    if (!o.isFloor(x - 1, y)) c.fillRect(X, Y, s * 0.1, e);
    if (!o.isFloor(x + 1, y)) c.fillRect(X + s * 0.9, Y, s * 0.1 + 0.5, e);
    return true;
  }
  function rock(c, t, X, Y, s, x, y, o) {
    const e = s + 0.5,
      cx = X + s / 2;
    if (t.rb) {
      c.drawImage(stamp('tr_dirt_11_ash', s, s), X, Y, e, e);
      put(c, 'rubble3', cx, Y + s * 0.62, s * 0.95);
      put(c, 'rubble2', cx, Y + s * 0.98, s * 0.95);
      return true;
    }
    if (t.en) c.drawImage(stamp('dvWallEngraved', s, s), X, Y, e, e);
    else if (t.w) c.drawImage(stamp('dvWall', s, s), X, Y, e, e);
    else {
      const n = 1 + Math.floor(hash(x, y, 1) * 5);
      c.drawImage(stamp('dvFace' + (STONES[o.z] || 'Granite') + n, s, s), X, Y, e, e);
      // harder rock is darker; soil is brown earth
      if (t.o === 'soil') c.fillStyle = 'rgba(110,68,28,.62)';
      else c.fillStyle = ['', 'rgba(255,225,190,.14)', 'rgba(0,0,0,.12)', 'rgba(0,0,20,.42)'][t.h] || '';
      if (t.o === 'soil' || t.h) c.fillRect(X, Y, e, e);
    }
    if (t.o && t.o !== 'soil') ore(c, t, X, Y, s, x, y, o.oreCol(t.o));
    return true;
  }
  // nuggets of the ore's colour, cut like gems so they read on the busy rock
  function ore(c, t, X, Y, s, x, y, col) {
    for (let k = 0; k < 5; k++) {
      const a = X + (0.18 + hash(x, y, k + 10) * 0.64) * s,
        b = Y + (0.18 + hash(x, y, k + 20) * 0.64) * s,
        r = s * (0.08 + hash(x, y, k + 30) * 0.06);
      c.beginPath();
      c.moveTo(a, b - r);
      c.lineTo(a + r, b);
      c.lineTo(a + r * 0.3, b + r);
      c.lineTo(a - r * 0.8, b + r * 0.5);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,.65)';
      c.lineWidth = Math.max(0.7, s * 0.03);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.fillRect(a - r * 0.3, b - r * 0.4, r * 0.4, r * 0.4);
    }
  }
  const pillar = (c, X, Y, s) => put(c, 'dvPillar', X + s / 2, Y + s * 0.97, s * 0.62);
  // one tile's share of the stair's picture, which covers its whole 3 × 3 well; (cx, cy) the well's middle
  function stair(c, dir, X, Y, s, cx, cy) {
    c.save();
    c.beginPath();
    c.rect(X, Y, s + 0.5, s + 0.5);
    c.clip();
    put(c, dir === 'down' ? 'dvStairDown' : 'dvStairUp', cx, cy + s * 1.5, s * 3, 1.02);
    c.restore();
    return true;
  }
  // an arch in a passage running north–south; east–west, the post and the leaf seen from the side
  function door(c, X, Y, s, across, alpha, wood) {
    c.save();
    c.globalAlpha = alpha;
    if (across) put(c, wood ? 'dvDoorWoodSide' : 'dvDoorSide', X + s * 0.5, Y + s * 0.98, s * 0.72);
    else put(c, wood ? 'dvDoorWood' : 'dvDoor', X + s * 0.5, Y + s * 0.98, s * 1.06);
    c.restore();
    return true;
  }

  // ── furniture: [piece, how much of the tile's width] ──
  const FURN = {
    bed: ['dvBed', 0.9],
    cot: ['dvCot', 0.82],
    table: ['dvTable', 0.96],
    bench: ['dvMasonBench', 0.98],
    sawbench: ['dvSawbench', 1],
    still: ['dvStill', 0.94],
    hearth: ['dvHearth', 0.98],
    anvil: ['dvAnvil', 1.05],
    keg: ['dvKegs', 1],
    rack: ['dvRack', 0.92],
    runeanvil: ['dvRuneAnvil', 0.9],
    plaque: ['dvPlaque', 0.84]
  };
  function furn(c, t, X, Y, s) {
    const f = FURN[t.fu];
    if (!f || !rects[f[0]]) return false;
    c.save();
    if (!t.fb) c.globalAlpha = 0.32;
    put(c, f[0], X + s / 2, Y + s * 0.96, s * f[1]);
    c.restore();
    if (!t.fb) {
      c.save();
      c.setLineDash([3, 3]);
      c.strokeStyle = 'rgba(240,215,150,.7)';
      c.lineWidth = 1;
      c.strokeRect(X + s * 0.1, Y + s * 0.1, s * 0.8, s * 0.8);
      c.restore();
    }
    return true;
  }
  const GLOW = { hearth: 1.5, anvil: 1.4, still: 0.9, plaque: 1, runeanvil: 1 };
  const glows = t => !!(t.fb && GLOW[t.fu]);
  let glowCv = {};
  function glow(c, t, X, Y, s) {
    const cold = t.fu === 'runeanvil',
      k = cold ? 'b' : 'o';
    if (!glowCv[k]) {
      const g = (glowCv[k] = document.createElement('canvas'));
      g.width = g.height = 64;
      const q = g.getContext('2d'),
        r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, cold ? 'rgba(120,200,255,.55)' : 'rgba(255,170,70,.6)');
      r.addColorStop(1, 'rgba(255,120,30,0)');
      q.fillStyle = r;
      q.fillRect(0, 0, 64, 64);
    }
    const R = s * GLOW[t.fu] * (1 + 0.07 * Math.sin(performance.now() / 170 + X));
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.6;
    c.drawImage(glowCv[k], X + s / 2 - R, Y + s * 0.6 - R, R * 2, R * 2);
    c.restore();
  }
  const well = (c, X, Y, s) => put(c, 'amWell', X + s / 2, Y + s * 0.98, s * 0.92);
  const drain = (c, X, Y, s) => put(c, 'drainGrate', X + s / 2, Y + s * 0.88, s * 0.76);
  function crop(c, t, X, Y, s, x, y) {
    if (t.crop === 'barley') return false;
    const ripe = t.g === 2,
      tim = t.crop === 'timber',
      id = tim ? 'dvTimbercap' : 'dvDeepcaps';
    put(c, id, X + s * 0.5, Y + s * 0.9, s * (tim ? (ripe ? 0.8 : 0.4) : ripe ? 0.9 : 0.45));
    return true;
  }
  // loose goods with a picture of their own; the rest keep their coloured token
  const ITEM = {
    stone: ['rubble1', 3],
    ale: ['barrel', 2.4],
    barley: ['sacks', 3.4],
    food: ['dvDeepcaps', 3.2],
    capwood: ['logs', 2.8],
    plank: ['planksPile', 3.2]
  };
  function item(c, kind, x, y, r) {
    const f = ITEM[kind];
    return !!f && put(c, f[0], x, y + r * 1.2, r * f[1]);
  }

  // ── figures ──
  function crop2(img, H) {
    // trimmed to what's painted, H tall
    const w = Math.round((img.width / img.height) * 256),
      cv = shrink(img, 0, 0, img.width, img.height, w, 256),
      d = cv.getContext('2d').getImageData(0, 0, w, 256).data;
    let x0 = w,
      x1 = 0,
      y0 = 256,
      y1 = 0;
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 60) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    return shrink(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, x1 - x0 + 1, y1 - y0 + 1);
  }
  function figure(id, src) {
    if (id in imgs) return imgs[id];
    imgs[id] = null;
    Promise.resolve(typeof src === 'function' ? src() : src)
      .then(image)
      .then(i => (imgs[id] = crop2(i)))
      .catch(e => console.warn('the Delve’s figure', id, e));
    return null;
  }
  // a dwarf's robe is their trade's colour; hair, skin and figure go by their name (a few looks a trade, shared)
  const ROBE = {
    miner: 'Ash',
    mason: 'Ochre',
    farmer: 'Forest',
    brewer: 'Russet',
    smith: 'Crimson',
    keeper: 'Rose',
    bonesetter: 'Teal',
    runesmith: 'Midnight',
    engraver: 'Violet'
  };
  let paints = Promise.resolve(); // one at a time, so the game doesn't stall
  function dwarfImg(d) {
    if (d.trade === 'soldier' || d.drafted) return figure('warrior', 'sprites/mine/mine_warrior.png');
    let h = 0;
    for (const ch of d.name || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const v = h % 2,
      sex = d.sex === 'f' ? 'f' : 'm',
      id = ['dw', d.trade, sex, v].join('_');
    return figure(id, () => {
      const H = window.ExploreHero;
      if (!H) throw new Error('no ExploreHero');
      const job = paints.then(() =>
        H.def({
          name: id,
          sex,
          race: 'dwarf',
          age: 'middle',
          fig: `dwarf_mid_${sex === 'f' ? 'woman' : 'man'}_${v + 1}`,
          robe: ROBE[d.trade] || 'Ash',
          trim: 'Bone',
          hair: ['Copper', 'Brown', 'Silver', 'Black', 'Blonde'][h % 5],
          skin: ['Natural', 'Fair', 'Tan', 'Brown'][h % 4],
          eyes: 'Brown',
          staff: 'Oak',
          elem: 'earth',
          plain: true
        })
      );
      paints = job.then(
        () => new Promise(r => setTimeout(r, 60)),
        () => {}
      );
      return job.then(q => q.sprite);
    });
  }
  // a figure standing with its feet at (x, y), h tall; o: flip, tilt (radians), lift, sink (hide this much of the foot)
  function stand(c, id, x, y, h, o) {
    const im = imgs[id],
      w = (h * im.width) / im.height,
      cv = stamp(id, w, h),
      k = o.sink ? 1 - o.sink : 1;
    c.save();
    c.translate(x, y - (o.lift || 0));
    if (o.tilt) c.rotate(o.tilt);
    if (o.flip) c.scale(-1, 1);
    c.drawImage(cv, 0, 0, cv.width, cv.height * k, -w / 2, -h * k, w, h * k);
    c.restore();
  }
  // which way each is going: by id, from where they were last frame
  const was = new Map();
  function facing(id, x) {
    const q = was.get(id) || { x, flip: false, t: 0 };
    if (Math.abs(x - q.x) > 0.004) {
      q.flip = x < q.x;
      q.t = performance.now();
    }
    q.x = x;
    was.set(id, q);
    return q;
  }
  const idOf = im => Object.keys(imgs).find(k => imgs[k] === im);
  // the ring under a figure's feet, like a miniature's base: the trade's colour, white-gold when picked
  function base(c, x, y, s, col, picked) {
    c.fillStyle = 'rgba(0,0,0,.45)';
    c.beginPath();
    c.ellipse(x, y, s * 0.36, s * 0.15, 0, 0, 7);
    c.fill();
    c.strokeStyle = picked ? '#fff3b0' : col;
    c.lineWidth = Math.max(1.2, s * (picked ? 0.1 : 0.06));
    c.stroke();
  }
  // o: col (trade colour), asleep, working, picked
  function dwarf(c, d, X, Y, s, o) {
    const im = dwarfImg(d);
    if (!im) return false;
    const id = idOf(im),
      f = facing('d' + d.id, d.x),
      now = performance.now(),
      moving = !!(d.path && d.path.length),
      foot = Y + s * 0.4;
    if (o.asleep) {
      // tucked up: head and shoulders on the bed
      stand(c, id, X - s * 0.05, Y + s * 0.2, s * 1.05, { sink: 0.55 });
      return true;
    }
    base(c, X, foot, s, o.col, o.picked);
    stand(c, id, X, foot + s * 0.05, s * 1.12, {
      flip: f.flip,
      lift: moving ? Math.abs(Math.sin(now / 110 + d.id)) * s * 0.07 : 0,
      tilt: !moving && o.working ? Math.sin(now / 130 + d.id) * 0.13 : 0
    });
    return true;
  }
  function durin(c, D, X, Y, s, picked) {
    if (!figure('durin', 'sprites/durin.png')) return false;
    const f = facing('durin', D.x),
      moving = D.path && D.path.length;
    base(c, X, Y + s * 0.42, s * 1.15, '#e2b84c', picked);
    stand(c, 'durin', X, Y + s * 0.48, s * 1.4, {
      flip: f.flip,
      lift: moving ? Math.abs(Math.sin(performance.now() / 120)) * s * 0.07 : 0
    });
    return true;
  }
  const FOE = {
    wight: ['mine_wight', 1.35],
    stonewake: ['mine_stonewake', 1.7],
    crystal: ['mine_crystal', 1.5],
    ember: ['mine_ember', 1.7],
    heart: ['mine_heart', 2.6]
  };
  function foe(c, f, X, Y, s, inRock) {
    const q = FOE[f.kind];
    if (!q || !figure(q[0], 'sprites/mine/' + q[0] + '.png')) return false;
    const w = facing('f' + f.id, f.x);
    stand(c, q[0], X, Y + s * 0.45, s * q[1] * (1 + 0.02 * Math.sin(performance.now() / 300 + f.id)), {
      flip: !w.flip,
      sink: inRock ? 0.35 : 0
    });
    return true;
  }

  return {
    load,
    on,
    wanted: () => want,
    loading: () => state === 1,
    set,
    floor,
    rock,
    pillar,
    stair,
    door,
    furn,
    glows,
    glow,
    well,
    drain,
    crop,
    item,
    dwarf,
    durin,
    foe,
    foeHeight: k => (FOE[k] || [0, 1])[1],
    _stats: () => ({ state, stamps: stats.stamps, held: stamped.size, figures: Object.keys(imgs) })
  };
})();
