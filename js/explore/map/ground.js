// Drawing the ground: tiles and the edges between them, the Delve's rock, and the river's current.
'use strict';

// ── ground transitions ──
// Each set is a 3x3 block (tr_<set>_<row><col>, 1 = centre) from tileset3. A tile's
// four quarters are chosen separately: the top-left quarter looks north and west, and
// takes the top-left quarter of the edge, corner or centre cell that matches, and so on.
// That covers one-tile lanes, ends and junctions too, which a plain 3x3 can't.
const EDGE_SET = {
  R: { set: 'cobble', out: c => c === 'G' || c === 'd' },
  M: { set: 'cobble', out: c => c === 'G' || c === 'd' },
  D: { set: 'dirt', out: c => c === 'G' || c === 'd' },
  W: { set: 'quay', out: c => c !== 'W' },
  O: { set: 'shore', out: c => c !== 'O' },
  c: { set: 'cobble', sfx: '_ash', out: c => c === 'a' || c === 'e' },
  S: { set: 'snow', out: c => c !== 'S' },
  F: { set: 'flood', out: c => c !== 'F' && c !== 'W' },
  X: { set: 'wound', out: c => c !== 'X' },
  Y: { set: 'elfpath', out: c => c !== 'Y' },
  g: { set: 'granite', out: c => 'GdJLn'.includes(c) },
  n: { set: 'snowrock', out: c => c !== 'n' },
  m: { set: 'mpath', out: c => 'GdJLn'.includes(c) }
};
function edgeTile(E, x, y, r) {
  const k = groundKind,
    at = (xx, yy) => (k[yy] || [])[xx];
  const out = (xx, yy) => {
    const c = at(xx, yy);
    return c !== undefined && E.out(c);
  }; // off the map counts as more of the same
  const n = out(x, y - 1),
    s = out(x, y + 1),
    w = out(x - 1, y),
    e = out(x + 1, y);
  if (!n && !s && !w && !e) return null; // keep the plain tile (and its variety)
  const cell = (v, h, dy, dx) => (v ? (dy ? 2 : 0) : 1) + '' + (h ? (dx ? 2 : 0) : 1);
  const cells = [cell(n, w, 0, 0), cell(n, e, 0, 1), cell(s, w, 1, 0), cell(s, e, 1, 1)];
  if (cells.every(c => c === cells[0])) {
    const c = cells[0];
    const sfx = E.sfx || (PAL && rects['tr_' + E.set + '_11' + PAL] ? PAL : '');
    if (c[0] !== '1' && c[1] !== '1' && r() < 0.5) return 'tr_' + E.set + '_alt' + c + sfx; // a second drawing of that corner
    return 'tr_' + E.set + '_' + c + sfx;
  }
  return { set: E.set, sfx: E.sfx || (PAL && rects['tr_' + E.set + '_11' + PAL] ? PAL : ''), cells };
}
const quarterCache = new Map(),
  BLANK_TILE = document.createElement('canvas');
// The Delve's ground. Rock and earth are laid as patches of their one square, turned every way and feathered
// into each other over 8 × 8 tiles (delvePatch), since the square itself repeated shows as wallpaper; magma
// is the square over 2 × 2 tiles, turned over on every other one so its edges meet.
// `near`: which sides (N E S W) have something else beside them, for the rock's shadow on the floor and a
// pool's banks. A map's `wash` tints the bare rock to its layer's stone.
const DELVE_GROUND = { r: 'dvFloorRough', s: 'dvFloorSoil', t: 'dvWater', x: 'dvMagma1' };
const POOL_RIM = 0.36; // how much of a pool's outer tile is bank you can stand on (wet())
function delveTile(c, x, y) {
  const other = c === 't' ? k => k !== undefined && k !== 't' : k => k === 'v';
  const near = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0]
  ].map(([dx, dy]) => (other((groundKind[y + dy] || [])[x + dx]) ? 1 : 0));
  // a pool turning a corner round a point of land
  if (c === 't')
    for (const [dx, dy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ])
      near.push(other((groundKind[y + dy] || [])[x + dx]) ? 1 : 0);
  return {
    delve: c,
    at: c === 'x' ? [x & 3, y & 3] : [x & 7, y & 7],
    near,
    wash: (c === 'r' || c === 't') && MAP.wash
  };
}
const delvePatches = {};
function delvePatch(kind) {
  if (delvePatches[kind]) return delvePatches[kind];
  const N = 960,
    D = 300, // a patch's width: the square a shade over its size on the ground (2 tiles)
    q = rects[kind],
    r = P.rng(kind.length * 977 + 5),
    big = document.createElement('canvas'),
    one = document.createElement('canvas'),
    g = big.getContext('2d'),
    o = one.getContext('2d');
  big.width = big.height = N;
  one.width = one.height = D;
  const lay = (cx, cy) => {
    o.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, D, D);
    o.save();
    o.translate(D / 2, D / 2);
    o.rotate((Math.floor(r() * 4) * Math.PI) / 2);
    if (r() < 0.5) o.scale(-1, 1);
    o.drawImage(atlases[q[4]], q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 4, -D / 2, -D / 2, D, D);
    o.restore();
    const f = o.createRadialGradient(D / 2, D / 2, D * 0.3, D / 2, D / 2, D * 0.5);
    f.addColorStop(0, '#000');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    o.globalCompositeOperation = 'destination-in';
    o.fillStyle = f;
    o.fillRect(0, 0, D, D);
    for (const dx of [-N, 0, N])
      for (const dy of [-N, 0, N]) {
        const x = cx + dx - D / 2,
          y = cy + dy - D / 2;
        if (x < N && y < N && x > -D && y > -D) g.drawImage(one, x, y);
      }
  };
  for (let y = 0; y < N; y += 240)
    for (let x = 0; x < N; x += 240)
      g.drawImage(atlases[q[4]], q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 4, x, y, 240, 240);
  // two rounds of patches on a jittered grid, so nothing of the first laying shows
  for (const off of [0, 80])
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 6; x++) lay(x * 160 + off + r() * 60, y * 160 + off + r() * 60);
  if (kind === DELVE_GROUND.r) {
    // painted dim for the Delve's own small tiles: lifted a little at a wizard's size
    g.globalCompositeOperation = 'overlay';
    g.fillStyle = 'rgba(255,240,225,0.28)';
    g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'source-over';
  }
  return (delvePatches[kind] = big);
}
function drawDelveTile(m, g) {
  const S = 120,
    [x, y] = g.at,
    fx = (x >> 1) & 1,
    fy = (y >> 1) & 1;
  const square = kind => {
    const q = rects[kind],
      hw = q[2] / 2,
      hh = q[3] / 2;
    m.save();
    m.translate(fx ? S : 0, fy ? S : 0);
    m.scale(fx ? -1 : 1, fy ? -1 : 1);
    m.drawImage(atlases[q[4]], q[0] + ((x & 1) ^ fx) * hw, q[1] + ((y & 1) ^ fy) * hh, hw, hh, 0, 0, S, S);
    m.restore();
  };
  const [n, e, s, w, nw, ne, se, sw] = g.near;
  const patch = kind => m.drawImage(delvePatch(kind), x * S, y * S, S, S, 0, 0, S, S);
  if (g.delve === 'x') square(DELVE_GROUND.x);
  else patch(DELVE_GROUND[g.delve === 's' ? 's' : 'r']);
  if (g.wash) {
    m.fillStyle = g.wash;
    m.fillRect(0, 0, S, S);
  }
  if (g.delve === 't') {
    // the pool, its banks drawn in from whatever dry ground is beside it
    const R = S * POOL_RIM,
      out = S * 0.6; // well past the tile where the pool goes on, so nothing rounds or shades there
    const x0 = w ? R : -out,
      y0 = n ? R : -out,
      x1 = e ? S - R : S + out,
      y1 = s ? S - R : S + out;
    const pool = new Path2D(),
      point = new Path2D();
    pool.roundRect(x0, y0, x1 - x0, y1 - y0, S * 0.3);
    const at = (dry, cx, cy) => {
      if (!dry) return;
      point.moveTo(cx + R, cy);
      point.arc(cx, cy, R, 0, Math.PI * 2);
    };
    at(nw && !n && !w, 0, 0);
    at(ne && !n && !e, S, 0);
    at(se && !s && !e, S, S);
    at(sw && !s && !w, 0, S);
    const under = document.createElement('canvas');
    under.width = under.height = S;
    under.getContext('2d').drawImage(m.canvas, 0, 0);
    m.save();
    m.clip(pool);
    patch(DELVE_GROUND.t);
    m.restore();
    m.save();
    m.clip(point);
    m.drawImage(under, 0, 0);
    m.restore();
    m.strokeStyle = 'rgba(8,14,22,0.55)';
    m.lineWidth = 7;
    m.stroke(pool);
    m.stroke(point);
  } else if (g.delve !== 'x') {
    // the rock's shadow on the floor beside it
    const shade = (gx, gy, a) => {
      const q = m.createLinearGradient(gx < 0 ? S : 0, gy < 0 ? S : 0, gx * 50 + (gx < 0 ? S : 0), gy * 50);
      q.addColorStop(0, `rgba(0,0,0,${a})`);
      q.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = q;
      m.fillRect(0, 0, S, S);
    };
    if (n) shade(0, 1, 0.5);
    if (w) shade(1, 0, 0.3);
    if (e) shade(-1, 0, 0.3);
  }
}
function quarterTile(g) {
  if (g.delve) {
    const key = 'delve' + g.delve + g.at + g.near + (g.wash || '');
    let c = quarterCache.get(key);
    if (c) return c;
    if (!atlases[rects.dvFloorRough[4]]) return BLANK_TILE;
    c = document.createElement('canvas');
    c.width = c.height = 120;
    drawDelveTile(c.getContext('2d'), g);
    quarterCache.set(key, c);
    return c;
  }
  const key = g.set + g.sfx + g.cells.join('');
  let c = quarterCache.get(key);
  if (!c) {
    if (g.cells.some(cc => !atlases[rects['tr_' + g.set + '_' + cc + g.sfx][4]])) return BLANK_TILE; // not loaded yet: don't cache it
    c = document.createElement('canvas');
    c.width = c.height = 120;
    const m = c.getContext('2d');
    g.cells.forEach((cc, i) => {
      const q = rects['tr_' + g.set + '_' + cc + g.sfx],
        dx = i % 2,
        dy = i >> 1,
        hw = q[2] / 2,
        hh = q[3] / 2;
      m.drawImage(atlases[q[4]], q[0] + dx * hw, q[1] + dy * hh, hw, hh, dx * 60, dy * 60, 60, 60);
    });
    quarterCache.set(key, c);
  }
  return c;
}

function tileAt(px, py) {
  const x = Math.floor(px / T),
    y = Math.floor(py / T);
  return (groundKind[y] || [])[x];
}
// running water: the quay tiles draw the water and its stone banks; this adds the current,
// light streaks drifting downstream (MAP.flow: S or N) inside the quays
const QUAY = 0.4; // the quay stone's share of an edge tile
function drawCurrent(t, x0, x1, y0, y1) {
  const k = groundKind,
    flow = t * 0.025 * (MAP.flow === 'N' ? -1 : 1);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (k[y][x] !== 'W') continue;
      const L = x * T + (k[y][x - 1] !== undefined && k[y][x - 1] !== 'W' ? QUAY * T : 0) + 4;
      const R = (x + 1) * T - (k[y][x + 1] !== undefined && k[y][x + 1] !== 'W' ? QUAY * T : 0) - 4;
      for (let lx = Math.ceil(L / 14) * 14; lx < R; lx += 14) {
        const lane = lx / 14,
          sp = 0.7 + ((lane * 37) % 10) / 14,
          phase = (((lane * 53 + flow * sp) % 90) + 90) % 90;
        for (let yy = Math.floor((y * T) / 90) * 90 + phase - 90; yy < (y + 1) * T; yy += 90) {
          if (yy < y * T - 14) continue;
          const kk = Math.floor(yy / 90),
            len = 8 + ((((lane * 13 + kk * 7) % 3) + 3) % 3) * 5,
            a = 0.14 + ((((lane + kk) % 3) + 3) % 3) * 0.07;
          const top = Math.max(yy, y * T),
            bot = Math.min(yy + len, (y + 1) * T);
          if (bot <= top) continue;
          ctx.fillStyle = `rgba(120,190,225,${a})`;
          ctx.fillRect(Math.round(lx), Math.round(top), 2, bot - top);
        }
      }
    }
}
