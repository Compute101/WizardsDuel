// QA: fights with no map under them (field rollout phase 4): fought on a battle map (maps/bt_*.json) through
// Explore's fightAway, then you're put back where you were. node tools/qa/away.js
// Checks, with the AI playing your seat: a Gilden-style story fight with an arena (Explore open, onWin called,
// back on the map you left, at the same spot); a fight from behind another screen (Explore hidden, as for the
// forest or the Delve: it stays hidden after); Durin binding Echoes in the cavern (the Delve's `bind`); and a
// guest fight with no Explore game (the Test menu's Narrows), which saves nothing. Results in QA_OUT/away.json.
const { launch, boot, OUT } = require('./serve');
const fs = require('fs'),
  path = require('path');
const report = {};

async function play(page, maxMs = 300000) {
  await page.waitForFunction(() => FieldBattle._state() && FieldBattle._state().phase !== 'intro', null, {
    timeout: 60000
  });
  await page.evaluate(() => {
    FieldBattle._auto();
    FieldBattle._speed(10);
  });
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const st = await page.evaluate(() => FieldBattle._state());
    if (!st) return 'closed';
    if (st.phase === 'plan' && st.step === 'act') await page.click('[data-b="meditate"]').catch(() => {});
    if (st.phase === 'end') {
      await page.click('[data-b="leave"]');
      await page.waitForTimeout(2500);
      return 'ended';
    }
    await page.evaluate(() => FieldBattle._speed(10));
    await page.waitForTimeout(400);
  }
  return 'TIMEOUT';
}
const awayNow = page => page.evaluate(() => Explore._away());

(async () => {
  const { b, page, errs } = await launch();
  await boot(page);
  // 1. a guest fight first, before any Explore game is loaded (the Test menu's Narrows)
  await page.evaluate(() => {
    window.__qa = null;
    Explore.fightAway({
      guest: true,
      map: 'bt_deck',
      wizKey: 'nerissa',
      foes: [
        { key: 'varg', level: 0, name: 'Varg Reaver' },
        { key: 'varg', level: 0, name: 'Varg Reaver' }
      ],
      hp: 40,
      title: 'Boarded!',
      onEnd: (won, low, allyHp, info) => (window.__qa = { won, low, info })
    }).then(ok => (window.__qaOk = ok));
  });
  await page.waitForFunction(() => window.__qaOk !== undefined, null, { timeout: 60000 });
  const g0 = await awayNow(page);
  const gr = await play(page);
  report.guest = Object.assign(
    { started: await page.evaluate(() => window.__qaOk), during: g0, result: gr },
    await page.evaluate(() => ({
      end: window.__qa,
      hidden: !document.getElementById('explore-screen').classList.contains('active'),
      away: Explore._away(),
      saves: Object.keys(localStorage).filter(k => k.startsWith('wd-explore-save')).length
    }))
  );
  console.log('guest:', JSON.stringify(report.guest));

  // 2. a story fight with an arena, from Wrenford (Gilden's charter ambushes on the road)
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(
    () => window.Explore && Explore._mapId && Explore._mapId() === 'wrenford',
    null,
    {
      timeout: 90000
    }
  );
  await page.waitForTimeout(3000);
  const at = await page.evaluate(() => (Explore._wizPos ? Explore._wizPos() : Explore._folk().wizPos0()));
  await page.evaluate(() => {
    window.__qaWin = 0;
    Explore._folk().battle({
      arena: 'road',
      foes: [
        { key: 'soldier', level: 0, name: 'Bandit' },
        { key: 'archer', level: 0, name: 'Bandit Archer' }
      ],
      onWin: () => (window.__qaWin = 1),
      onLose: () => (window.__qaWin = -1)
    });
  });
  await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 60000 });
  const s0 = await awayNow(page);
  const sr = await play(page);
  report.story = Object.assign(
    { during: s0, result: sr },
    await page.evaluate(at => {
      const p = Explore._folk().wizPos0();
      return {
        outcome: window.__qaWin,
        map: Explore._mapId(),
        samePlace: Math.hypot(p.x - at.x, p.y - at.y) < 2,
        shown: document.getElementById('explore-screen').classList.contains('active'),
        away: Explore._away()
      };
    }, at)
  );
  console.log('story:', JSON.stringify(report.story));

  // 2b. a fight on the road between towns (js/explore_road.js): it comes from the world map, which is hidden
  //     while the fight's on a mountain pass and open again after
  await page.keyboard.press('m');
  await page.waitForTimeout(1000);
  const worldBefore = await page.evaluate(() => !document.getElementById('ex-world').hidden);
  await page.evaluate(() => {
    window.__qaWin = 0;
    Explore._folk().battle({
      arena: 'quarry',
      foes: [{ key: 'soldier', level: 0, name: 'Highwayman' }],
      onWin: () => (window.__qaWin = 1),
      onLose: () => (window.__qaWin = -1)
    });
  });
  await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 60000 });
  const r0 = Object.assign(await awayNow(page), {
    worldHidden: await page.evaluate(() => document.getElementById('ex-world').hidden)
  });
  const rr = await play(page);
  report.road = Object.assign(
    { worldBefore, during: r0, result: rr },
    await page.evaluate(() => ({
      outcome: window.__qaWin,
      map: Explore._mapId(),
      worldAfter: !document.getElementById('ex-world').hidden
    }))
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  console.log('road:', JSON.stringify(report.road));

  // 3. from behind another screen (as the forest or the Delve call it): Explore hidden before and after;
  //    Durin binds Echoes worn below half (the Delve's bind)
  await page.evaluate(() => Explore.close());
  await page.evaluate(() => {
    window.__qa = null;
    window.__qaOk = undefined;
    Explore.fightAway({
      map: 'bt_cavern',
      wizKey: 'durin',
      foes: [{ key: 'mine_wight' }, { key: 'mine_stonewake' }],
      allies: [
        { key: 'durin', wizard: true, hp: 60 },
        { key: 'mine_warrior', name: 'Iarann', spriteHeight: 0.72, hp: 30 }
      ],
      hp: 60,
      bind: { by: 'durin', runes: { rune: 4, silverrune: 0 }, silver: [], cost: {}, never: [] },
      onEnd: (won, low, allyHp, info) => (window.__qa = { won, low, allyHp, info })
    }).then(ok => (window.__qaOk = ok));
  });
  await page.waitForFunction(() => window.__qaOk !== undefined, null, { timeout: 60000 });
  const c0 = await awayNow(page);
  const dark = await page.evaluate(() => Explore._mapId());
  const cr = await play(page);
  report.behind = Object.assign(
    { started: await page.evaluate(() => window.__qaOk), during: c0, map: dark, result: cr },
    await page.evaluate(() => ({
      end: window.__qa,
      hidden: !document.getElementById('explore-screen').classList.contains('active'),
      backTo: Explore._mapId(),
      away: Explore._away()
    }))
  );
  console.log('behind:', JSON.stringify(report.behind));

  report.errors = errs.filter(e => !/status of 404/.test(e.m));
  console.log('errors', report.errors.length, JSON.stringify(report.errors.slice(0, 5)));
  const G = report.guest,
    S = report.story,
    C = report.behind;
  const pass =
    G.started &&
    G.during &&
    G.during.map === 'bt_deck' &&
    G.result === 'ended' &&
    G.end &&
    G.hidden &&
    !G.away &&
    !G.saves &&
    S.during &&
    /^bt_(wood)?road$/.test(S.during.map) &&
    S.result === 'ended' &&
    S.outcome !== 0 &&
    S.map === 'wrenford' &&
    S.samePlace &&
    S.shown &&
    !S.away &&
    report.road.worldBefore &&
    report.road.during.map === 'bt_pass' &&
    report.road.during.worldHidden &&
    report.road.result === 'ended' &&
    report.road.outcome !== 0 &&
    report.road.map === 'wrenford' &&
    report.road.worldAfter &&
    C.started &&
    C.map === 'bt_cavern' &&
    C.result === 'ended' &&
    C.end &&
    C.end.info &&
    Array.isArray(C.end.info.bound) &&
    C.end.allyHp.length === 2 &&
    C.hidden &&
    C.backTo === 'wrenford' &&
    !C.away &&
    !report.errors.length;
  console.log(pass ? 'PASS' : 'FAIL');
  fs.writeFileSync(path.join(OUT, 'away.json'), JSON.stringify(report, null, 1));
  await b.close();
  process.exit(pass ? 0 : 1);
})();
