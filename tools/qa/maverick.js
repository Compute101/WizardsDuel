// Mavericks (docs/mavericks-design.md): one in the Arena, led by hand, and the rules of hiding and openings.
//   node tools/qa/maverick.js            (QA_PHONE=1: on a phone)      screenshots in QA_OUT/maverick_*.png
// For how strong they are: node tools/qa/tech_trials.js level quietblade,halberdier,archer/halberdier,halberdier,archer 50 2
const { launch, boot, OUT } = require('./serve');
(async () => {
  const { b, page, errs, missing } = await launch({
    viewport: process.env.QA_PHONE ? { width: 390, height: 780 } : { width: 1100, height: 760 }
  });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const state = () => page.evaluate(() => FieldBattle._state());
  const me = async () => (await state()).units.find(u => u.key === 'quietblade');
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 40000 });
  const press = id =>
    page.evaluate(id => {
      const x = document.querySelector(`#fb-panel [data-b="${id}"]`);
      if (!x || x.disabled) return false;
      x.click();
      return true;
    }, id);
  await boot(page);
  await page.evaluate(() => {
    Arena.open();
    const tab = document.querySelector('#arena-overlay [data-tab="test"]');
    if (tab) tab.click();
    Arena._setup({
      A: [
        { key: 'eldrin', level: 0 },
        { key: 'quietblade', level: 0 }
      ],
      B: [{ key: 'knight', level: 0 }]
    });
    document.querySelector('#arena-overlay [data-fight]').click();
  });
  const plan = n =>
    until(n => {
      const s = window.FieldBattle && FieldBattle._state();
      return s && s.phase === 'plan' && s.round === n && s.step === 'act';
    }, n);
  await plan(1);
  await page.evaluate(() => {
    FieldBattle._speed(6);
    const q = PLAYERS.find(w => gs[w].key === 'quietblade'),
      k = PLAYERS.find(w => gs[w].key === 'knight');
    window._q = q;
    window._k = k;
    gs[k].hp = gs[k].maxHp = 400; // he has to last
  });
  check((await me()).mana === 4, 'a maverick starts with 4 mana');
  check(await press('meditate'), 'you Meditate');
  await page.waitForTimeout(300);
  check(!!(await page.$('#fb-panel [data-b="act:hide"]')), 'then the Quietblade is led, with a Hide button');
  await page.screenshot({ path: OUT + '/maverick_pick.png' });
  check(await press('act:hide'), 'she Hides');
  await plan(2);
  check((await me()).hid, 'hidden in round 2');
  check((await me()).mana === 1, 'mana 1: 4 spent, 2 back, 1 to keep it up');
  await page.screenshot({ path: OUT + '/maverick_hidden.png' });
  const sight = await page.evaluate(() => ({
    foe: hiddenFrom(_k, _q),
    open: openingOn(_q, _k),
    worth: nowhereWorth(_q, _k)
  }));
  check(sight.foe && sight.open, 'the knight can’t see her, and that’s an opening');
  check(
    sight.worth === 6,
    'a blow from nowhere does 6 to plate (4 × 2, 2 of the armour left): ' + sight.worth
  );
  // the blow itself, and that it can't be had twice running
  const hits = await page.evaluate(() => {
    const was = gs[_q].effects;
    gs[_q].effects = was.filter(e => e.id !== 'hide');
    gs[_q].fromHide = gs.round;
    const a = fromNowhere(_q, _k),
      b = fromNowhere(_q, _k);
    gs.round++;
    addEffect(
      _k,
      { id: 'offbalance', type: 'offbalance', kind: 'curse', open: 1.5, rounds: 2, name: 'x' },
      _q
    );
    const next = openingOn(_q, _k);
    gs.round++;
    const after = openingOn(_q, _k);
    gs.round -= 2;
    gs[_k].effects = gs[_k].effects.filter(e => e.id !== 'offbalance');
    gs[_q].openedAt = {};
    gs[_q].gapRound = gs[_q].fromHide = null;
    gs[_q].effects = was;
    return { a, b, next, after };
  });
  check(hits.a === 2 && hits.b === 1, 'an opening is used up by the blow that takes it');
  check(
    !hits.next && hits.after,
    'not the same foe two rounds running; a friend’s Shield Bash is an opening too'
  );
  const steps = await page.evaluate(() => [0, 1, 2, 3].map(l => mavTracks(FIGHTER_DEFS.quietblade.mav, l)));
  check(
    JSON.stringify(steps.map(s => [s.ambush, s.shadow])) === '[[1,1],[1,2],[2,2],[3,3]]',
    'steps by level ' + JSON.stringify(steps)
  );
  // Champion: a knock-out puts her back in hiding, and she can hide a friend
  const champ = await page.evaluate(() => {
    const c = seatCfg(_q),
      was = c.tracks,
      fx = gs[_q].effects,
      hp = gs[_k].hp;
    c.tracks = { ambush: 3, shadow: 3 };
    gs[_q].effects = [];
    gs[_q].openedAt = { [_k]: gs.round };
    gs[_k].hp = 0;
    slipAway(_q, _k);
    const back = isHid(_q);
    hideOne('p1', _q);
    const mate = isHid('p1');
    gs[_k].hp = hp;
    gs.p1.effects = gs.p1.effects.filter(e => e.id !== 'hide');
    gs[_q].effects = fx;
    gs[_q].openedAt = {};
    c.tracks = was;
    return { back, mate };
  });
  check(champ.back && champ.mate, 'Champion: back into hiding on a knock-out; hides a friend');
  // let the AI finish it, both sides
  await page.evaluate(() => {
    gs[_k].hp = gs[_k].maxHp = 30;
    FieldBattle._auto();
    FieldBattle._speed(12);
  });
  await page.evaluate(() => (gs.p1.meditatedRound = null)); // (not two rounds running, as a rule)
  await press('quick'); // (draws the panel again)
  await press('meditate');
  await page.waitForTimeout(300);
  await press('act:protect');
  await until(() => {
    const s = FieldBattle._state();
    return !s || s.phase === 'end';
  });
  check(true, 'the bout ends');
  if (errs.length || missing.length) bad++;
  console.log('errors', JSON.stringify(errs), 'missing', JSON.stringify(missing));
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('BROKE', e);
  process.exit(1);
});
