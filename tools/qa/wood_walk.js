// The walkable Moriquende in the game (js/explore_wood.js): Elfhome's ways shut and opened, into the wood and
// back, a Seer, the hex map, a goblin band fought, Olwen's Glass, and every hex of a kept year entered.
//   node tools/qa/wood_walk.js <canon.json> [part/of]   (a canon from: node tools/forest_sim.js --canon <file>)
// part/of splits the hexes, to run a few of these at once (e.g. 1/4 … 4/4; the walk-through runs in part 1).
const { launch, boot } = require('./serve');
const fs = require('fs');
const OUT = process.env.QA_OUT || 'qa_out';
(async () => {
  const { b, page, errs, missing } = await launch({ viewport: { width: 1000, height: 700 } });
  const canon = JSON.parse(fs.readFileSync(process.argv[2]));
  const [part, of] = (process.argv[3] || '1/1').split('/').map(Number);
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    if (!ok || part === 1) console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'wrenford', null, {
    timeout: 90000
  });
  await page.waitForTimeout(1500);
  const go = (id, at) => page.evaluate(([id, at]) => Explore.enterMap(id, at), [id, at]);
  const shot = n => page.screenshot({ path: OUT + '/wood_' + n + '.png' });
  const id = () => page.evaluate(() => Explore._mapId());
  const text = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);
  const pick = async t => {
    await page.evaluate(t => {
      const x = [...document.querySelectorAll('#explore-screen .ex-say button')].find(q =>
        q.textContent.includes(t)
      );
      if (!x) throw new Error('no choice ' + t);
      x.click();
    }, t);
    await page.waitForTimeout(250);
  };
  if (part === 1) {
    await go('elfhome', 'centre');
    check(
      (await page.evaluate(() => Explore._exits().filter(e => e === 'Into the wood').length)) === 6,
      'Elfhome has six ways, shut before the year'
    );
    await page.evaluate(() => Explore._takeExit(1));
    await page.waitForTimeout(300);
    check((await id()) === 'elfhome', 'a shut way keeps you in Elfhome');
  }
  await page.evaluate(c => Explore._setWood(c), canon);
  if (part === 1) {
    await page.evaluate(
      () => Explore._addAlly && Explore._addAlly({ key: 'sylvara', wizard: true, name: 'Sylvara' })
    );
    await go('elfhome', 'centre');
    const ways = await page.evaluate(() => Explore._exits());
    check(
      ways.length >= 5 && ways.slice(1).every(w => /^Into the wood, /.test(w)),
      'open: ' + ways.join(' | ')
    );
    await page.evaluate(() => Explore._takeExit(1));
    await page.waitForFunction(() => /^wood:/.test(Explore._mapId()), null, { timeout: 20000 });
    await page.waitForTimeout(2600);
    await shot('first');
    check(true, 'into ' + (await id()));
    const post = Object.keys(canon.posts)[0];
    await go('wood:' + post, 'start');
    const seer = await page.evaluate(() => {
      const n = Explore._npcs().find(n => /^wood_(seer|talon)$/.test(n.role));
      Explore._place(n.x + 34, n.y + 14);
      return !!n;
    });
    await page.waitForTimeout(900);
    await page.keyboard.press('e');
    await page.waitForTimeout(900);
    check(
      seer && (await text()).includes(canon.posts[post].name),
      'the Seer at ' + post + ' says who they are'
    );
    await shot('seer');
    await pick("What's about?");
    check(
      (await text()).length > 30,
      'and what is about: ' + (await text()).split('\n').slice(0, 3).join(' ')
    );
    await page.keyboard.press('Escape');
    await page.keyboard.press('m');
    await page.waitForTimeout(900);
    await shot('map');
    check(await page.evaluate(() => !!document.querySelector('#ex-woodmap canvas')), 'the wood has its map');
    await page.keyboard.press('Escape');
    check(await page.evaluate(() => !document.querySelector('#ex-woodmap')), 'and it closes');
    // a warren, and its goblins
    const w = canon.warrens[0].k;
    await go('wood:' + w, 'start');
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const e = Explore._echoes()[0];
      Explore._place(e.x - 230, e.y + 30);
      Explore._touchAny();
    });
    await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 15000 });
    await page.waitForTimeout(1800);
    await shot('fight');
    await page.evaluate(() => FieldBattle._auto());
    for (let i = 0; i < 160; i++) {
      const st = await page.evaluate(() => FieldBattle._state());
      if (!st) break;
      await page.evaluate(() => FieldBattle._speed(12));
      if (st.phase === 'plan' && st.step === 'act') await page.click('[data-b="meditate"]').catch(() => {});
      if (st.phase === 'end') {
        await page.click('[data-b="leave"]').catch(() => {});
        await page.waitForTimeout(900);
        break;
      }
      await page.waitForTimeout(300);
    }
    check(!(await page.evaluate(() => FieldBattle.active())), 'goblins fought at ' + w);
    // Olwen's Glass
    await go('elfhome', 'centre');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const t = Explore._obj('watchtable');
      Explore._place(t.x, t.y + 26);
    });
    await page.waitForTimeout(500);
    await page.keyboard.press('e');
    await page.waitForTimeout(300);
    check((await text()).includes('My glass'), "Olwen's Glass at the Watch Table");
    await pick('Look into the glass');
    await shot('glass');
    await pick('Two warbands');
    await page.waitForFunction(() => Forest.isOpen(), null, { timeout: 15000 });
    await page.waitForTimeout(900);
    await shot('vision');
    const S = await page.evaluate(() => Forest._peek().S);
    check(S.scenario === 'twin' && S.orcPlan[1] === 8, 'a vision year of its own');
    await page.evaluate(() => document.getElementById('fr-ok') && document.getElementById('fr-ok').click());
    await page.evaluate(() => document.getElementById('fr-close').click());
    await page.waitForTimeout(900);
    check((await id()) === 'elfhome', 'and back in Elfhome');
  }
  // every hex, entered as you'd arrive
  const keys = Object.keys(canon.hexes).filter(k => !['home', 'lake'].includes(canon.hexes[k].t));
  let n = 0;
  for (let i = part - 1; i < keys.length; i += of) {
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start', true), keys[i]);
    await page.waitForTimeout(60);
    const r = await page.evaluate(() => {
      const w = Explore._wiz();
      return { id: Explore._mapId(), stuck: Explore._blocked(w.x, w.y) };
    });
    if (r.id !== 'wood:' + keys[i] || r.stuck) check(false, keys[i] + ' ' + JSON.stringify(r));
    n++;
  }
  const real = errs.filter(e => !/404/.test(e.m));
  console.log('part ' + part + ': ' + n + ' hexes entered, ' + real.length + ' errors, ' + bad + ' failures');
  real.slice(0, 6).forEach(e => console.log(e.t, e.m, e.s || ''));
  if (part === 1)
    console.log('missing:', [...missing].filter(m => /wood|wd|forest/.test(m)).join(' ') || 'none');
  await b.close();
  process.exit(real.length || bad ? 1 : 0);
})();
