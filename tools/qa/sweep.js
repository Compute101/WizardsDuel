// QA: walk maps. node tools/qa/sweep.js <map,map,...> [max rooms a map] [run tag]
// Enters each map (errors, a screenshot), flood-fills from every spawn to find exits, doors and people you
// can't reach, then enters every room (errors, cells unreachable from the door). Writes report_<tag>.json.
const { launch, boot, ROOT, OUT } = require('./serve');
const fs = require('fs');
const MAPS = process.argv[2].split(',');
const ROOMS_MAX = +(process.argv[3] || 999);
(async () => {
  const { b, page, errs, missing } = await launch();
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(
    () => {
      try {
        return Explore._mapId() && Explore._hero();
      } catch (e) {
        return false;
      }
    },
    null,
    { timeout: 90000 }
  );
  await page.evaluate(() => {
    Explore.knowAll();
  });
  await page.waitForTimeout(1500);
  const report = {};
  const take = () => errs.splice(0);
  take();
  for (const id of MAPS) {
    const r = (report[id] = { errs: [], rooms: [], probs: [] });
    try {
      await page.evaluate(id => Explore.enterMap(id, 'start'), id);
      await page.waitForFunction(id => Explore._mapId() === id, id, { timeout: 60000 });
      await page.waitForTimeout(1200);
    } catch (e) {
      r.probs.push('enter failed: ' + e.message);
      r.errs.push(...take());
      continue;
    }
    await page.screenshot({ path: `${OUT}/shots/${id}.png` });
    r.errs.push(...take());
    const data = JSON.parse(fs.readFileSync(require('path').join(ROOT, 'maps') + '/' + id + '.json'));
    // reachability, from each spawn, on a 16 px grid
    const reach = await page.evaluate(
      ({ data }) => {
        const S = 16,
          W = data.cols * 64,
          H = data.rows * 64,
          nc = Math.ceil(W / S),
          nr = Math.ceil(H / S);
        const g = new Uint8Array(nc * nr);
        for (let j = 0; j < nr; j++)
          for (let i = 0; i < nc; i++) g[j * nc + i] = Explore._blocked(i * S + S / 2, j * S + S / 2) ? 0 : 1;
        const cellOf = (x, y) => Math.floor(y / S) * nc + Math.floor(x / S);
        const near = (seen, x, y, rad) => {
          for (let dy = -rad; dy <= rad; dy += S)
            for (let dx = -rad; dx <= rad; dx += S) {
              const X = x + dx,
                Y = y + dy;
              if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
              if (seen[cellOf(X, Y)]) return true;
            }
          return false;
        };
        const out = { spawns: {} };
        const doors = Explore._doors(),
          npcs = Explore._npcs();
        let open = 0;
        for (const v of g) open += v;
        out.open = open;
        for (const [name, sp] of Object.entries(data.spawns)) {
          const s0 = cellOf(sp[0], sp[1]);
          const o = (out.spawns[name] = { at: sp, blocked: !g[s0] });
          // start from the nearest open cell (unstick does that in game)
          let s = s0;
          if (!g[s]) {
            let best = 1e9;
            for (let i = 0; i < g.length; i++)
              if (g[i]) {
                const d = Math.hypot((i % nc) * S - sp[0], Math.floor(i / nc) * S - sp[1]);
                if (d < best) {
                  best = d;
                  s = i;
                }
              }
            o.unstickDist = Math.round(best);
          }
          const seen = new Uint8Array(nc * nr),
            q = [s];
          seen[s] = 1;
          for (let h = 0; h < q.length; h++) {
            const c = q[h],
              cx = c % nc;
            for (const n of [c - nc, c + nc, cx > 0 ? c - 1 : -1, cx < nc - 1 ? c + 1 : -1])
              if (n >= 0 && n < g.length && !seen[n] && g[n]) {
                seen[n] = 1;
                q.push(n);
              }
          }
          o.reached = q.length;
          o.exitsUnreached = (data.exits || [])
            .filter(e => {
              for (let y = e.y - 24; y < e.y + e.h + 24; y += 8)
                for (let x = e.x - 24; x < e.x + e.w + 24; x += 8)
                  if (x >= 0 && y >= 0 && x < W && y < H && seen[cellOf(x, y)]) return false;
              return true;
            })
            .map(e => e.label || JSON.stringify(e.to));
          o.doorsUnreached = doors
            .filter(d => !near(seen, d.x, d.y, 40))
            .map(d => d.label + '@' + Math.round(d.x) + ',' + Math.round(d.y));
          o.npcsUnreached = npcs
            .filter(n => !n.gone && n.x != null && !near(seen, n.x, n.y, 64))
            .map(n => (n.role || n.name) + '@' + Math.round(n.x) + ',' + Math.round(n.y));
        }
        out.doors = doors.length;
        out.npcs = npcs.length;
        return out;
      },
      { data }
    );
    r.reach = reach;
    // rooms
    const nd = await page.evaluate(() => Explore._doors().length);
    for (let i = 0; i < Math.min(nd, ROOMS_MAX); i++) {
      const info = await page.evaluate(i => {
        const d = Explore._doors()[i];
        if (d.shut) return null; // it only answers (js/town_houses.js, knock)
        return { label: d.label, id: d.spec.id, x: d.x, y: d.y, fixed: d.spec.fixed };
      }, i);
      if (!info) continue;
      try {
        await page.evaluate(i => Explore._enterDoor(Explore._doors()[i]), i);
        await page.waitForFunction(rid => Explore._mapId() === rid, info.id, { timeout: 20000 });
        await page.waitForTimeout(250);
        const rr = await page.evaluate(() => ({
          reach: Explore._reach(),
          npcs: Explore._npcs().length,
          actors: Explore._actorIds().length
        }));
        const e = take();
        const room = { ...info, ...rr, errs: e };
        r.rooms.push(room);
        if (rr.reach.unreached > 0 || e.length || info.fixed)
          await page.screenshot({
            path: `${OUT}/shots/${id}__${i}${info.fixed ? '_' + info.fixed : ''}.png`
          });
        await page.evaluate(({ id, x, y }) => Explore.enterMap(id, [x, y + 8]), { id, x: info.x, y: info.y });
        await page.waitForFunction(id => Explore._mapId() === id, id, { timeout: 20000 });
      } catch (e) {
        r.rooms.push({ ...info, fail: e.message.split('\n')[0], errs: take() });
        try {
          await page.evaluate(id => Explore.enterMap(id, 'start'), id);
          await page.waitForFunction(id => Explore._mapId() === id, id, { timeout: 30000 });
        } catch (e2) {}
      }
    }
    r.errs.push(...take());
    console.error(id, 'done', nd, 'rooms');
    fs.writeFileSync(
      `${OUT}/report_${process.argv[4] || 'x'}.json`,
      JSON.stringify({ report, missing: [...missing] }, null, 1)
    );
  }
  fs.writeFileSync(
    `${OUT}/report_${process.argv[4] || 'x'}.json`,
    JSON.stringify({ report, missing: [...missing] }, null, 1)
  );
  await b.close();
})();
