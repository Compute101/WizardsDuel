// Companions struck down in a fight: they leave for home to recover, and can be fetched when they're mended.
//   node tools/qa/recover.js
// A real fight in Cindergate that Sylvara and Durin go down in, the scene after it, then the satchel, a reload, talking to one in
// bed, potions given, days going by, and bringing them along again.
const { launch, boot, OUT } = require('./serve');
(async () => {
  const { b, page, errs, missing } = await launch({ viewport: { width: 1100, height: 760 } });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const wait = ms => page.waitForTimeout(ms);
  const who = () =>
    page.evaluate(() => ({
      with_: Explore._allies().map(a => a.key),
      down: Explore._allies()
        .filter(a => a.wounded)
        .map(a => a.key),
      home: Explore._waiting().map(a => ({
        key: a.key,
        at: a.at,
        heal: !!(a.study && a.study.heal),
        hp: a.hp
      }))
    }));
  const onMap = id => page.waitForFunction(id => Explore._mapId() === id, id, { timeout: 90000 });
  const say = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);

  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await onMap('wrenford');
  await wait(1500);
  await page.evaluate(() => {
    Explore._addAlly({ key: 'sylvara', name: 'Sylvara', wizard: true });
    Explore._addAlly({ key: 'durin', name: 'Durin', wizard: true });
    Explore._api().addPotions(10);
    Explore.enterMap('cindergate');
  });
  await onMap('cindergate');
  await wait(2500);
  // a story fight they'll both go down in (frail, against Champions; the AI plays everyone), and a scene after it
  await page.evaluate(() => {
    const api = Explore._api(),
      after = () => api.dialog('QA', 'A scene after the fight.', [{ label: 'Done' }]);
    Explore._allies().forEach(a => (a.hp = 1));
    api.hurt(999); // you too, so it's soon over
    api.battle({
      title: 'QA',
      foes: [0, 1, 2].map(() => ({ key: 'echo_fire_strong', level: 3 })),
      onWin: after,
      onLose: after
    });
  });
  await page.waitForFunction(() => FieldBattle.active() && FieldBattle._state(), null, { timeout: 30000 });
  await page.evaluate(() => {
    FieldBattle._auto();
    FieldBattle._speed(10);
  });
  const t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const st = await page.evaluate(() => {
      const st = FieldBattle._state();
      if (!st) return null;
      FieldBattle._speed(10);
      const q = document.querySelector(st.phase === 'end' ? '[data-b="leave"]' : '[data-b="meditate"]');
      if (q && (st.phase === 'end' || (st.phase === 'plan' && st.step === 'act'))) q.click();
      return st.phase + st.round;
    });
    if (!st) break;
    await wait(250);
  }
  await wait(3500);
  const fell = await who();
  check(fell.down.length === 2, 'struck down, and still there for the scene: ' + JSON.stringify(fell));
  await page.evaluate(() => {
    window._rnd = Math.random;
    Math.random = () => 0.99; // the worst luck: a grave injury each, if both could have one
    document.querySelector('#explore-screen .ex-say button').click();
  });
  // each is offered what's in the pack as they go
  await page.waitForFunction(
    () => {
      const x =
        !document.querySelector('#explore-screen .ex-say').hidden &&
        [...document.querySelectorAll('#explore-screen .ex-say button')].find(q =>
          /That’s all/.test(q.textContent)
        );
      if (x) {
        window._offers = (window._offers || 0) + 1;
        x.click();
      }
      return !Explore._allies().length && window._offers === 2;
    },
    null,
    { timeout: 15000, polling: 200 }
  );
  check(true, 'both were offered something from the pack');
  const hurts = await page.evaluate(() => {
    Math.random = window._rnd;
    return Explore._waiting().map(a => a.study.hurt + a.study.full);
  });
  check(hurts.join() === 'grave10,light2', 'only one is laid up for long: ' + hurts);
  const gone = await who();
  console.log('gone home', JSON.stringify(gone));
  check(!gone.with_.length && gone.home.length === 2, 'the struck down have left the party');
  check(
    gone.home.some(a => a.key === 'sylvara' && a.at === 'elfhome' && a.heal),
    'Sylvara recovers at Elfhome'
  );
  check(
    gone.home.some(a => a.key === 'durin' && a.at === 'anvilmoot' && a.heal),
    'Durin recovers at Anvilmoot'
  );
  await wait(500);
  await page.screenshot({ path: OUT + '/recover_gone.png' });

  await page.keyboard.press('i');
  await wait(500);
  check(
    /(light|bad|grave) injury, back on their feet in \d+ days?/i.test(
      await page.evaluate(() => document.body.innerText)
    ),
    'the satchel says how long'
  );
  await page.screenshot({ path: OUT + '/recover_satchel.png' });
  await page.keyboard.press('i');

  // kept in the save
  await page.evaluate(() => Explore.close());
  await page.reload();
  await page.waitForFunction(() => window.Explore && window.startExploreBattle);
  await page.evaluate(() => Explore.open());
  await onMap('cindergate');
  await wait(1500);
  check((await who()).home.filter(a => a.heal).length === 2, 'still recovering after a reload');

  await page.evaluate(() => Explore.enterMap('elfhome', 'centre'));
  await onMap('elfhome');
  await wait(1500);
  await page.evaluate(() => Explore._talkWaiting('sylvara'));
  await wait(300);
  console.log(await say());
  check(/Let them rest/.test(await say()) && !/Come with me/.test(await say()), 'in bed: she can’t come yet');
  await page.screenshot({ path: OUT + '/recover_bed.png' });
  await page.keyboard.press('Escape');
  const xp = () =>
    page.evaluate(() =>
      JSON.stringify(
        [Explore._waiting().find(a => a.key === 'sylvara')].map(a => [
          a.xp,
          a.level,
          a.magic && a.magic.lessons
        ])
      )
    );
  const x0 = await xp();
  // a grave injury, ten days: potions bring it down to half and no further, and are only used up while they help
  const drink = await page.evaluate(() => {
    const S = Explore._waiting().find(a => a.key === 'sylvara').study,
      box = document.querySelector('#explore-screen .ex-say'),
      tap = t => {
        const x = [...box.querySelectorAll('button')].find(q => q.textContent.includes(t));
        if (x) x.click();
        return !!x;
      },
      out = [];
    Object.assign(S, { hurt: 'grave', days: 10, full: 10 });
    Explore._talkWaiting('sylvara');
    tap('Give them something');
    while (tap('Healing draught') && out.length < 20) out.push(S.days);
    tap('That’s all');
    return { out, text: box.innerText };
  });
  console.log(JSON.stringify(drink));
  check(drink.out.join() === '9,8,7,6,5', 'potions halve it, no more');
  check(!/Give them something/.test(drink.text) && /in 5 days/.test(drink.text), 'and then she’s had enough');
  await page.screenshot({ path: OUT + '/recover_treated.png' });
  await page.evaluate(() => Explore._pass(4 * 1440));
  await page.evaluate(() => Explore._talkWaiting('sylvara'));
  check(/in 1 day\b/.test(await say()), 'four days on, a day to go');
  await page.evaluate(() => Explore._pass(1440));
  await page.evaluate(() => Explore._talkWaiting('sylvara'));
  await wait(300);
  check(/Come with me/.test(await say()), 'then she can come along');
  check((await xp()) === x0, 'and has learnt nothing by it');
  await page.evaluate(() =>
    [...document.querySelectorAll('#explore-screen .ex-say button')]
      .find(q => /Come with me/.test(q.textContent))
      .click()
  );
  const back = await page.evaluate(() => Explore._allies().map(a => [a.key, a.hp, !!a.wounded, !!a.study]));
  check(
    JSON.stringify(back) === '[["sylvara",null,false,false]]',
    'whole again, in the party: ' + JSON.stringify(back)
  );

  // time in the Front Lines' camp counts
  const left = await page.evaluate(() => {
    const d = Explore._waiting().find(a => a.key === 'durin'),
      f = d.study.from;
    Explore._api().mendParty(3);
    return f - d.study.from;
  });
  check(left === 3 * 1440, 'time in camp counts');
  check(!errs.length && !missing.size, 'no errors ' + JSON.stringify(errs.slice(0, 3)) + [...missing]);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
