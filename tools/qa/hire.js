// Hired help (js/explore_hire.js): sellswords in every inn, hiring one, fighting beside them, wages falling due, parting.
//   node tools/qa/hire.js [inns|deal]   (two halves that can run side by side)
const { launch, boot, OUT } = require('./serve');
const part = process.argv[2];
(async () => {
  const { b, page, errs, missing } = await launch({ viewport: { width: 1100, height: 760 } });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const wait = ms => page.waitForTimeout(ms);
  const box = () =>
    page.evaluate(() => {
      const q = document.querySelector('#explore-screen .ex-say');
      return q.hidden ? '' : q.innerText;
    });
  const tap = t =>
    page.evaluate(t => {
      const x = [...document.querySelectorAll('#explore-screen .ex-say button')].find(q =>
        q.textContent.includes(t)
      );
      if (x && !x.disabled) x.click();
      return !!x && !x.disabled;
    }, t);
  const party = () => page.evaluate(() => Explore._allies().map(a => ({ ...a })));
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId() === 'wrenford', null, { timeout: 90000 });
  await wait(1200);
  await page.evaluate(() => Explore._purse(2400));
  const inns = await page.evaluate(() => Object.entries(ExploreHire.INNS));
  for (const [id, I] of inns.reverse()) {
    if (part === 'deal' && id !== 'wrenford') continue;
    await page.evaluate(id => Explore.enterMap(id), id);
    await page.waitForFunction(id => Explore._mapId() === id, id, { timeout: 60000 });
    await wait(300);
    const t = await page.evaluate(type => {
      const d = Explore._doors().find(
        d => (d.spec || {}).fixed === type || (type === 'tavern' && (d.obj || {}).lore === 'saltpurse')
      );
      return d ? (Explore._enterDoor(d), true) : JSON.stringify(Explore._doors()[0]).slice(0, 400);
    }, I.type);
    if (t !== true) {
      check(false, id + ': no inn door ' + t);
      continue;
    }
    await page.waitForFunction(() => /^room:/.test(Explore._mapId()), null, { timeout: 30000 });
    await wait(300);
    const who = await page.evaluate(() => {
      const seen = Explore._npcs().filter(n => n.hire);
      return seen.map(n => n.hire.name + ' (' + n.hire.key + n.hire.level + ', ' + n.hire.pay + ')');
    });
    check(who.length === I.n, id + ': ' + who.join('; '));
    await page.screenshot({ path: OUT + '/hire_' + id + '.png' });
  }
  if (part === 'inns') {
    check(!errs.length && !missing.size, 'no errors ' + JSON.stringify(errs.slice(0, 3)) + [...missing]);
    await b.close();
    process.exit(bad ? 1 : 0);
  }
  // in Wrenford's inn: hire the first, walk out, come back
  const name = await page.evaluate(() => {
    const n = Explore._npcs().find(n => n.hire);
    Explore._talk(n);
    return n.hire.name;
  });
  await wait(300);
  console.log(await box());
  await page.screenshot({ path: OUT + '/hire_offer.png' });
  const p0 = await page.evaluate(() => Explore._api().purse());
  check(await tap('You’re hired'), 'hired ' + name);
  let P = await party();
  check(P.length === 1 && P[0].name === name && P[0].hire, 'in the party');
  check((await page.evaluate(() => Explore._api().purse())) === p0 - P[0].hire.pay, 'and paid for');
  check(
    await page.evaluate(
      n => !ExploreHire.forHire || !Explore._npcs().some(x => x.hire && x.hire.name === n && !x.gone),
      name
    ),
    'no longer drinking there'
  );
  await page.evaluate(() => Explore._talkAlly(0));
  await wait(200);
  console.log(await box());
  check(/Paid up for 7 days/.test(await box()), 'says how long they’re paid for');
  await tap('Walk on');
  await page.evaluate(() => Explore.enterMap('hollowmere'));
  await page.waitForFunction(() => Explore._mapId() === 'hollowmere');
  await wait(1200);
  await page.screenshot({ path: OUT + '/hire_follow.png' });
  // a fight beside them
  await page.evaluate(() => {
    Explore._api().battle({
      title: 'QA',
      foes: [{ key: 'echo_fire_weak', level: 0 }],
      onWin() {},
      onLose() {}
    });
  });
  await page.waitForFunction(() => FieldBattle.active() && FieldBattle._state(), null, { timeout: 30000 });
  await page.evaluate(() => FieldBattle._auto());
  const t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const st = await page.evaluate(() => {
      const st = FieldBattle._state();
      if (!st) return null;
      FieldBattle._speed(10);
      const q = document.querySelector(st.phase === 'end' ? '[data-b="leave"]' : '[data-b="meditate"]');
      if (q && (st.phase === 'end' || (st.phase === 'plan' && st.step === 'act'))) q.click();
      return 1;
    });
    if (!st) break;
    await wait(250);
  }
  P = await party();
  check(
    !(await page.evaluate(() => FieldBattle.active())) && P.length === 1,
    'fought beside you: ' + P.map(a => a.hp)
  );
  // the week runs out: they ask, a day's grace, then pay; then not paid, they go
  await page.evaluate(() => Explore._pass(7 * 1440));
  await page.waitForFunction(() => !document.querySelector('#explore-screen .ex-say').hidden, null, {
    timeout: 15000
  });
  console.log(await box());
  check(await tap('Pay another week'), 'the week is up: paid again');
  P = await party();
  check(!P[0].hire.late, 'and in good standing');
  await page.evaluate(() => Explore._talkAlly(0));
  check(/Paid up for 7 days/.test(await box()), 'for another seven days');
  await tap('Walk on');
  // kept in the save
  await page.evaluate(() => Explore.close());
  await page.reload();
  await page.waitForFunction(() => window.Explore && window.startExploreBattle);
  await page.evaluate(() => Explore.open());
  await page.waitForFunction(() => Explore._mapId() === 'hollowmere', null, { timeout: 90000 });
  await wait(1200);
  P = await party();
  check(P.length === 1 && P[0].hire && P[0].name === name, 'still with you after a reload');
  await page.keyboard.press('i');
  await wait(400);
  await page.screenshot({ path: OUT + '/hire_satchel.png' });
  await page.keyboard.press('i');
  await page.evaluate(() => Explore._pass(7 * 1440 + 5));
  await page.waitForFunction(() => !document.querySelector('#explore-screen .ex-say').hidden, null, {
    timeout: 15000
  });
  await tap('tomorrow');
  await wait(2600);
  check((await party()).length === 1, 'they wait a day for it');
  await page.evaluate(() => Explore._pass(1441));
  await page.waitForFunction(() => !Explore._allies().length, null, { timeout: 15000 });
  check(true, 'and unpaid, they go');
  check(!errs.length && !missing.size, 'no errors ' + JSON.stringify(errs.slice(0, 3)) + [...missing]);
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => (console.log('FAIL', e.message), process.exit(1)));
