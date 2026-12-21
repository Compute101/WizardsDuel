// The walkable Delve (js/delve_map.js): every layer of a kept hold built and entered in the game: errors, the
// exits, spawns and every floor tile reachable on foot from where you arrive, a screenshot per layer.
//   node tools/qa/delve.js <canon.json>   (a canon from: node tools/mine_sim.js <days> <seed> --canon <file>)
const { launch, boot } = require('./serve');
const fs = require('fs');
fs.mkdirSync(process.env.QA_OUT || 'qa_out', { recursive: true });
global.ExplorePieces = require('../../js/explore_pieces.js');
const D = require('../../js/delve_map.js');
(async () => {
  const { b, page, errs } = await launch();
  await page.setViewportSize({ width: 1280, height: 800 });
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'wrenford', null, {
    timeout: 90000
  });
  await page.waitForTimeout(4000);
  const canon = JSON.parse(fs.readFileSync(process.argv[2]));
  await page.evaluate(c => Explore._setCanon(c), canon);
  const rects0 = await page.evaluate(() => Explore._rects());
  for (let z = 0; z < canon.layers.length; z++) {
    if (!D.build(canon, z, rects0)) {
      console.log(z, 'no map (not reached)');
      continue;
    }
    const sp0 = z === 0 ? 'gate' : 'start';
    await page.evaluate(([z, sp]) => Explore.enterMap('delve:' + z, sp), [z, sp0]);
    await page.waitForTimeout(2500);
    // rebuild the same map in Node for its exits, spawns and Delve floor
    const rects = await page.evaluate(() => (Explore._rects ? Explore._rects() : null));
    const M = D.build(canon, z, rects);
    const targets = [
      ...M.exits.map(e => ['exit ' + e.label, e.x + e.w / 2, e.y + e.h / 2]),
      ...Object.entries(M.spawns).map(([k, v]) => ['spawn ' + k, v[0], v[1]])
    ];
    // every Delve floor tile's centre, to count what can't be walked to
    for (let y = 0; y < canon.LH; y++)
      for (let x = 0; x < canon.W; x++) {
        const t = canon.tiles[(z * canon.STRIDE + y) * canon.W + x];
        if (t && t.k === 'f' && M.ground[y * 2][x * 2] !== 'v')
          targets.push(['floor', (x + 0.5) * 128, (y + 0.5) * 128]);
      }
    const info = await page.evaluate(targets => {
      const G = 32,
        C = 144,
        R = 104;
      const ok = (x, y) => x >= 0 && y >= 0 && x < C && y < R && !Explore._blocked(x * G + 16, y * G + 16);
      const seen = new Uint8Array(C * R),
        q = [];
      const w = Explore._wiz();
      const s0 = [Math.floor(w.x / G), Math.floor(w.y / G)];
      seen[s0[1] * C + s0[0]] = 1;
      q.push(s0);
      while (q.length) {
        const [x, y] = q.pop();
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          const nx = x + dx,
            ny = y + dy;
          if (ok(nx, ny) && !seen[ny * C + nx]) {
            seen[ny * C + nx] = 1;
            q.push([nx, ny]);
          }
        }
      }
      const near = (px, py, r) => {
        const cx = Math.floor(px / G),
          cy = Math.floor(py / G);
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) if (seen[(cy + dy) * C + cx + dx]) return true;
        return false;
      };
      const bad = [],
        floorMiss = [];
      let floors = 0;
      for (const [n, x, y] of targets) {
        if (n === 'floor') {
          floors++;
          if (!near(x, y, 2)) floorMiss.push([Math.floor(x / 128), Math.floor(y / 128)]);
        } else if (!near(x, y, 2)) bad.push(n);
      }
      return {
        id: Explore._mapId(),
        start: w,
        bad,
        floors,
        floorMiss: floorMiss.length,
        sample: floorMiss.slice(0, 6)
      };
    }, targets);
    console.log(z, JSON.stringify(info));
    await page.screenshot({ path: (process.env.QA_OUT || 'qa_out') + '/delve_' + z + '.png' });
  }
  console.log('errors', errs.slice(0, 8));
  await b.close();
})();
