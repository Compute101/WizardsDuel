// The walkable Moriquende (js/wood_map.js): every hex of a kept year built in Node, and walked by a flood fill:
// every way out, person, lair and spawn reachable from every other way in. No browser; under a second a year.
//   node tools/qa/wood.js <canon.json> [more.json …]   (a canon from: node tools/forest_sim.js --canon <file> [seed])
'use strict';
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const P = require('../../js/explore_pieces.js'),
  W = require('../../js/wood_map.js');
const { T } = P;
const rects = {};
for (const f of fs.readdirSync(path.join(ROOT, 'sprites/ruins')).filter(f => /^ruins\d*\.json$/.test(f)))
  Object.assign(rects, JSON.parse(fs.readFileSync(path.join(ROOT, 'sprites/ruins', f))));
const G = 16; // the flood fill's step, px

// what js/explore.js calls blocked: the feet box against footprints, blocks, the map's rim and water
function walker(m) {
  const w = m.cols * T,
    h = m.rows * T,
    cells = {},
    wet = (px, py) => {
      const tx = Math.floor(px / T),
        ty = Math.floor(py / T),
        at = (x, y) => (m.ground[y] || '')[x];
      if (at(tx, ty) !== 'O') return at(tx, ty) === 'W';
      const fx = px - tx * T,
        fy = py - ty * T,
        R = T * 0.36,
        dry = (x, y) => at(x, y) !== 'O';
      return !(
        (dry(tx - 1, ty) && fx < R) ||
        (dry(tx + 1, ty) && fx > T - R) ||
        (dry(tx, ty - 1) && fy < R) ||
        (dry(tx, ty + 1) && fy > T - R)
      );
    };
  const boxes = m.blocks.slice();
  for (const [kind, x, y, e] of m.objects) {
    if (!rects[kind]) throw new Error(m.id + ': no piece ' + kind);
    if (!(e && e.decal)) boxes.push(...P.footBoxes(rects, { kind, x, y, scale: e && e.scale }));
  }
  for (const b of boxes)
    for (let gy = Math.floor(b.y / 128); gy <= Math.floor((b.y + b.h) / 128); gy++)
      for (let gx = Math.floor(b.x / 128); gx <= Math.floor((b.x + b.w) / 128); gx++)
        (cells[gx + ',' + gy] = cells[gx + ',' + gy] || []).push(b);
  return (x, y) => {
    const b = { x: x - 12, y: y - 9, w: 24, h: 9 };
    if (b.x < T * 0.3 || b.y < T * 0.5 || b.x + b.w > w - T * 0.3 || b.y + b.h > h - 4) return true;
    for (const [px, py] of [
      [b.x, b.y],
      [b.x + b.w, b.y],
      [b.x, b.y + b.h],
      [b.x + b.w, b.y + b.h]
    ]) {
      if (wet(px, py)) return true;
      for (const c of cells[Math.floor(px / 128) + ',' + Math.floor(py / 128)] || [])
        if (P.overlap(b, c)) return true;
    }
    return false;
  };
}
let bad = 0,
  hexes = 0,
  objects = 0;
const say = (...a) => {
  bad++;
  console.log(...a);
};
for (const file of process.argv.slice(2)) {
  const canon = JSON.parse(fs.readFileSync(file)),
    used = {};
  for (const k in canon.hexes) {
    const p = W.presetOf(canon, k);
    if (!p) continue;
    const preset = JSON.parse(fs.readFileSync(path.join(ROOT, 'maps', p.id + '.json')));
    const m = W.build(canon, k, preset, rects);
    used[p.id + (p.flip ? '*' : '')] = (used[p.id + (p.flip ? '*' : '')] || 0) + 1;
    hexes++;
    objects += m.objects.length;
    const no = walker(m),
      nc = Math.ceil((m.cols * T) / G),
      nr = Math.ceil((m.rows * T) / G),
      seen = new Uint8Array(nc * nr);
    const s = m.spawns.start;
    const q = [Math.floor(s[1] / G) * nc + Math.floor(s[0] / G)];
    if (no(s[0], s[1])) say(m.id, p.id, 'start is blocked');
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop(),
        x = i % nc,
        y = (i - x) / nc;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const X = x + dx,
          Y = y + dy,
          j = Y * nc + X;
        if (X < 0 || Y < 0 || X >= nc || Y >= nr || seen[j] || no(X * G + G / 2, Y * G + G / 2)) continue;
        seen[j] = 1;
        q.push(j);
      }
    }
    const near = (x, y, d) => {
      for (let yy = Math.floor((y - d) / G); yy <= (y + d) / G; yy++)
        for (let xx = Math.floor((x - d) / G); xx <= (x + d) / G; xx++)
          if (xx >= 0 && yy >= 0 && xx < nc && yy < nr && seen[yy * nc + xx]) return true;
      return false;
    };
    for (const e of m.exits)
      if (!near(e.x + e.w / 2, e.y + e.h / 2, 30)) say(m.id, p.id, 'cannot reach', e.label);
    for (const n in m.spawns)
      if (!near(...m.spawns[n], 10) || no(...m.spawns[n])) say(m.id, p.id, 'spawn', n, 'blocked or cut off');
    for (const n of m.npcs) if (!near(n.x, n.y, 26)) say(m.id, p.id, 'cannot reach', n.role);
    for (const e of m.echoes) if (!near(e.x, e.y, 26)) say(m.id, p.id, 'cannot reach', e.id);
    // every hex next door that can be walked has a way out, and it leads back here
    for (const side in W.SIDES) {
      const n = W.across(k, side),
        nh = canon.hexes[n],
        e = m.exits.find(e => e.to.map === (n === W.HOME ? 'elfhome' : 'wood:' + n));
      if (!!(nh && nh.t !== 'lake') !== !!e)
        say(m.id, 'way', side, 'to', n, e ? 'should be shut' : 'is missing');
    }
  }
  console.log(
    path.basename(file),
    Object.entries(used)
      .sort()
      .map(([a, n]) => a.slice(3) + ' ' + n)
      .join(' · ')
  );
}
console.log(hexes + ' hexes, ' + Math.round(objects / hexes) + ' pieces each, ' + bad + ' problems');
process.exit(bad ? 1 : 0);
