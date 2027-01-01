// The walkable Delve (js/delve_map.js): every layer of a kept hold built and entered in the game: errors, the
// exits, spawns and every floor tile reachable on foot from where you arrive, a screenshot per layer.
//   node tools/qa/delve.js <canon.json>   (a canon from: node tools/mine_sim.js <days> <seed> --canon <file>)
const { launch, boot } = require('./serve');
const fs = require('fs');
fs.mkdirSync(process.env.QA_OUT || 'qa_out', { recursive: true });
global.ExplorePieces = require('../../js/explore_pieces.js');
const D = require('../../js/delve_map.js');
const { DRESS } = require('../../js/delve_dressing.js');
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
    for (const rm of canon.rooms) {
      if (!DRESS[rm.type] || Math.floor(rm.y0 / canon.STRIDE) !== z) continue;
      const i = Object.keys(canon.tiles).find(k => canon.tiles[k] && canon.tiles[k].r === rm.id);
      if (i === undefined) continue;
      const at = [((i % canon.W) + 1.5) * 128, (Math.floor(i / canon.W) - z * canon.STRIDE + 1.5) * 128];
      await page.evaluate(([x, y]) => Explore._place(x, y), at);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${process.env.QA_OUT || 'qa_out'}/delve_${z}_${rm.type}_${rm.id}.png` });
    }
  }
  // the crew: who's out by day on the Topstone and walking, then who's in bed after the end of the shift
  const crew = async () =>
    page.evaluate(() =>
      Explore._npcs()
        .filter(n => n.dw)
        .map(n => ({
          n: n.dw.name,
          t: n.dw.trade,
          out: !n.gone,
          sleep: !!n.asleep,
          walking: !!(n.path && n.path.length),
          x: Math.round(n.x),
          y: Math.round(n.y),
          line: DelveCrew.line(n)
        }))
    );
  await page.evaluate(() => Explore.enterMap('delve:0', 'gate'));
  await page.waitForTimeout(3000);
  const c0 = await crew();
  await page.evaluate(() => {
    const n = Explore._npcs().find(n => n.dw && !n.gone);
    if (n) Explore._place(n.x + 70, n.y + 40);
  });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: (process.env.QA_OUT || 'qa_out') + '/delve_day.png' });
  // talk to the nearest: E
  await page.evaluate(() => {
    const n = Explore._npcs().find(n => n.dw && !n.gone);
    Explore._place(n.x + 30, n.y);
    n.wait = 99; // hold still for the question
    n.path = [];
  });
  await page.waitForTimeout(400);
  await page.keyboard.press('e');
  await page.waitForTimeout(600);
  console.log(
    'talk:',
    await page.evaluate(
      () =>
        document.querySelector('#ex-say .ex-say-name').textContent +
        ' — ' +
        document.querySelector('#ex-say .ex-say-text').textContent
    )
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(6000);
  const c1 = await crew();
  const moved = c1.filter((d, i) => d.out && (d.x !== c0[i].x || d.y !== c0[i].y)).length;
  console.log('day: out', c0.filter(d => d.out).length, 'of', c0.length, '· moved in 6 s', moved);
  console.log(
    '  e.g.',
    c0
      .slice(0, 3)
      .map(d => d.n + ' (' + d.t + '): ' + d.line)
      .join('\n        ')
  );
  // on to 23:00: everyone whose bed is here walks to it and sleeps
  // to just before the shift ends (a jump: everyone is put where they'd be), then over it in a few minutes, so
  // the crew walk to bed rather than being put there
  await page.evaluate(() => {
    while (Explore._clockMin() < DelveCrew.SHIFT.end - 3) Explore._pass(30);
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => Explore._pass(5));
  // a layer is up to 36 Delve tiles across, over a minute's brisk walk: wait till nobody's still on the way
  let c2;
  for (let i = 0; i < 24; i++) {
    await page.waitForTimeout(10000);
    c2 = await crew();
    if (i >= 5 && !c2.some(d => d.out && d.walking)) break;
  }
  console.log(
    'night: out',
    c2.filter(d => d.out).length,
    '· asleep',
    c2.filter(d => d.sleep).length,
    '· still walking',
    c2.filter(d => d.out && d.walking).length
  );
  // stand by someone asleep in a bed, and look
  const bed = await page.evaluate(() => {
    const n = Explore._npcs().find(n => n.dw && n.asleep && n.dw.hasBed);
    if (n) Explore._place(n.x + 60, n.y + 30);
    return !!n;
  });
  await page.waitForTimeout(1200);
  if (bed) await page.screenshot({ path: (process.env.QA_OUT || 'qa_out') + '/delve_night.png' });
  // (404s are Placeholders.probe asking after art not drawn yet: the crowd's dwarves)
  console.log('errors', errs.filter(e => !/404/.test(e.m)).slice(0, 8));
  await b.close();
})();
