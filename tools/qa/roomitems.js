// QA: for rooms (a JSON list of 'map#objIndex'), is any lore item, person or Echo in a pocket you can't reach?
// node tools/qa/roomitems.js <ids.json> <out.json>
const { launch, boot, ROOT, OUT } = require('./serve');
const fs = require('fs');
const IDS = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => {
  const { b, page, errs } = await launch();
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
  const out = [];
  let cur = null;
  for (const rid of IDS) {
    const map = rid.split('#')[0];
    if (cur !== map) {
      await page.evaluate(m => Explore.enterMap(m, 'start'), map);
      await page.waitForFunction(m => Explore._mapId() === m, map, { timeout: 60000 });
      await page.waitForTimeout(500);
      cur = map;
    }
    const ok = await page.evaluate(rid => {
      const d = Explore._doors().find(d => d.spec.id === 'room:' + rid);
      if (!d) return false;
      Explore._enterDoor(d);
      return true;
    }, rid);
    if (!ok) {
      out.push({ rid, nodoor: true });
      continue;
    }
    await page.waitForFunction(rid => Explore._mapId() === 'room:' + rid, rid, { timeout: 20000 });
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const NAV = 12,
        w = Explore._wiz(),
        objs = Explore._objs(),
        npcs = Explore._npcs();
      const maxX = 1800,
        maxY = 1400,
        nc = maxX / NAV,
        nr = maxY / NAV,
        g = new Uint8Array(nc * nr);
      for (let j = 0; j < nr; j++)
        for (let i = 0; i < nc; i++) g[j * nc + i] = Explore._blocked(i * NAV + 6, j * NAV + 6) ? 0 : 1;
      const s = Math.floor(w.y / NAV) * nc + Math.floor(w.x / NAV),
        seen = new Uint8Array(nc * nr),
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
      const reach = (x, y, R) => {
        for (let dy = -R; dy <= R; dy += 6)
          for (let dx = -R; dx <= R; dx += 6) {
            const X = x + dx,
              Y = y + dy;
            if (X < 0 || Y < 0) continue;
            if (seen[Math.floor(Y / NAV) * nc + Math.floor(X / NAV)]) return true;
          }
        return false;
      };
      const stuck = [];
      for (const o of objs)
        if (o.lore && !/^wall|^side|^front/.test(o.kind) && !reach(o.x, o.y, 70))
          stuck.push('obj ' + o.kind + ' lore=' + o.lore + ' @' + Math.round(o.x) + ',' + Math.round(o.y));
      for (const n of npcs)
        if (!n.gone && !reach(n.x, n.y, 70))
          stuck.push('npc ' + (n.role || n.name) + ' @' + Math.round(n.x) + ',' + Math.round(n.y));
      for (const a of Explore._actors()) if (!reach(a.x, a.y, 70)) stuck.push('actor @' + a.x + ',' + a.y);
      return stuck;
    });
    if (r.length) {
      out.push({ rid, stuck: r });
      await page.screenshot({ path: OUT + '/shots/stuck_' + rid.replace(/[#:/]/g, '_') + '.png' });
    }
    await page.evaluate(m => Explore.enterMap(m, 'start'), map);
    await page.waitForFunction(m => Explore._mapId() === m, map, { timeout: 30000 });
  }
  fs.writeFileSync(process.argv[3], JSON.stringify({ out, errs }, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
