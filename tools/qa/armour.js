// QA: armour in Explore (docs/armour-design.md): a hireling's armour that breaks in a fight stays broken on their
// party entry, their satchel page says so, they start the next fight with it broken, and a smith (Airkead Innal
// at Anvilmoot) mends it for a price; and in the Front Lines camp the armourer mends one suit between
// skirmishes. node tools/qa/armour.js      Screenshots in QA_OUT/shots; exits 1 if a check fails.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const checks = {};
const shot = (page, n) => page.screenshot({ path: path.join(OUT, 'shots', 'armour_' + n + '.png') });
(async () => {
  const { b, page, errs } = await launch({ viewport: { width: 420, height: 860 } });
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() && Explore._hero(), null, {
    timeout: 120000
  });
  await page.evaluate(() => Explore.enterMap('anvilmoot', 'gate'));
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    Explore._purse(1000);
    Explore._allies().push({ key: 'soldier', level: 0, name: 'Sergeant Pell', hp: null });
    ARMOUR_QUALITY.common.breaks = 1; // the first blow breaks it
    Explore.fightAway({
      map: 'bt_road',
      wizKey: 'hero',
      foes: [
        { key: 'goblin', level: 0 },
        { key: 'goblin', level: 0 }
      ],
      hp: 200,
      companions: true,
      onEnd: () => (window.__done = true)
    });
  });
  await page.waitForFunction(() => FieldBattle._state() && FieldBattle._state().phase !== 'intro', null, {
    timeout: 60000
  });
  checks.wearsIt = await page.evaluate(() => PLAYERS.some(w => gs[w].key === 'soldier' && armourOn(gs[w])));
  // one blow on him, whoever the goblins go for
  await page.evaluate(() => {
    const w = PLAYERS.find(p => gs[p].key === 'soldier');
    armourTakes(w, 3);
    FieldBattle._auto();
  });
  for (let i = 0; i < 200 && !(await page.evaluate(() => window.__done)); i++) {
    await page.evaluate(() => {
      const st = FieldBattle._state();
      if (!st) return;
      FieldBattle._speed(10);
      const q = s => document.querySelector(s);
      if (st.phase === 'end') q('[data-b="leave"]')?.click();
      else if (st.phase === 'plan' && st.step === 'act') q('[data-b="meditate"]')?.click();
    });
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(1500);
  const pell = () => page.evaluate(() => Explore._allies().find(a => a.name === 'Sergeant Pell'));
  checks.staysBroken = !!(await pell())?.armourBroken;
  await page.click('.ex-bag, #ex-bag, [title*="atchel"]').catch(() => {});
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const t = [
      ...document.querySelectorAll('#explore-screen [data-w="0"], #explore-screen [data-who="0"]')
    ][0];
    if (t) t.click();
  });
  await page.waitForTimeout(500);
  checks.satchelSays = await page.evaluate(() =>
    /Broken Mail[^]*till a smith mends it/.test(document.body.innerText)
  );
  await shot(page, 'satchel');
  await page.keyboard.press('Escape');
  checks.startsBroken = await page.evaluate(() => {
    const cfg = exploreFighterCfg({ key: 'soldier', armourBroken: true });
    return cfg.armourBroken === true;
  });
  // the smith
  const smith = await page.evaluate(() => {
    const seen = {},
      quests = {};
    const api = Explore._api();
    if (!api) return null;
    const d = api.mendChoices();
    seen.label = d[0] && d[0].label;
    const was = api.purse();
    d[0] && d[0].fn();
    seen.paid = was - api.purse();
    seen.left = api.mendChoices().length;
    return seen;
  });
  checks.smith = !!smith && /Mend Sergeant Pell/.test(smith.label) && smith.paid === 18 && smith.left === 0;
  checks.mended = !(await pell())?.armourBroken;
  // a smith in every town: you can walk to them (or to their door), and their talk offers the mending
  const TOWNS = [
    ['wrenford', 'start', 'wr_h_hannah', 'h_smithy'],
    ['hollowmere', 'west', 'hm_smith'],
    ['gilden', 'north', 'gd_h_ferrow', 'h_smithy'],
    ['inn_eynham', 'west', 'way_smith'],
    ['inn_lantern', 'west', 'way_smith'],
    ['inn_copperhythe', 'west', 'way_smith'],
    ['inn_chepstead', 'west', 'way_smith'],
    ['elfhome', 'road', 'elf_guild'],
    ['anvilmoot', 'road', 'am_runesmith'],
    ['xangar_pit', 'gate', 'xg_smith']
  ];
  const towns = {};
  for (const [map, spawn, role, door] of TOWNS) {
    await page.evaluate(([m, s]) => Explore.enterMap(m, s), [map, spawn]);
    await page.waitForTimeout(1800);
    if (door) {
      await page.evaluate(d => {
        const D = Explore._doors().find(x => String(x.spec && x.spec.id).endsWith('#' + d));
        if (D && Explore._api().doorPos(d)) Explore._enterDoor(D);
      }, door);
      await page.waitForTimeout(1800);
    }
    await shot(page, 'smith_' + map);
    towns[map] = await page.evaluate(role => {
      const a = Explore._allies().find(a => a.name === 'Sergeant Pell');
      a.armourBroken = true;
      const api = Explore._api(),
        n = Explore._npcs().find(n => n.role === role);
      if (!n) return 'nobody there: ' + Explore._mapId();
      ExploreFolk.talk(n, api);
      const btn = [...document.querySelectorAll('.ex-say button')].find(b =>
        /Mend Sergeant Pell/.test(b.textContent)
      );
      return btn ? 'mends' : 'no offer: ' + document.querySelector('.ex-say').innerText.slice(0, 80);
    }, role);
    await shot(page, 'smithtalk_' + map);
    await page.keyboard.press('Escape');
  }
  checks.everyTown = Object.values(towns).every(v => v === 'mends');
  console.log(towns);
  await page.evaluate(() => (Explore._allies().find(a => a.name === 'Sergeant Pell').armourBroken = false));
  // the Front Lines camp
  await page.evaluate(() => Explore.open({ front: true }));
  await page.waitForSelector('.fl-man', { timeout: 120000 });
  await page.evaluate(() => {
    const q = Explore._api().quest('front');
    q.squad[0].armourBroken = q.squad[1].armourBroken = true;
    document.querySelector('[data-f="close"]').click();
  });
  await page.waitForSelector('#fl-tab');
  await page.evaluate(() => document.getElementById('fl-tab').click());
  await page.waitForSelector('[data-f="mend"]');
  await shot(page, 'camp');
  await page.click('[data-f="mend"]');
  await page.waitForTimeout(300);
  checks.campMendsOne = await page.evaluate(() => {
    const q = Explore._api().quest('front');
    return (
      !q.squad[0].armourBroken &&
      q.squad[1].armourBroken &&
      !document.querySelector('[data-f="mend"]') &&
      q.mends === 0
    );
  });
  checks.noErrors = !errs.filter(e => e.t === 'pageerror').length;
  console.log(checks, smith, errs.slice(0, 5));
  await b.close();
  process.exitCode = Object.values(checks).every(Boolean) ? 0 : 1;
})();
