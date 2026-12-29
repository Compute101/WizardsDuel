// The Briar in the game (js/explore_briar.js): a kept year with the thorns nine days in, hexes at each stage walked
// into, a wall and hearts burnt or unravelled, a front held, the creatures' rules in a fight, the wood's map, the
// clock running only in the Moriquende, and Ysbail fought.
//   node tools/qa/briar.js [walk|heart|front|queen|sim]   (a part, to run a few at once; all of them if none)
const { launch, boot } = require('./serve');
const OUT = process.env.QA_OUT || 'qa_out';
const PART = process.argv[2] || '';
(async () => {
  const { b, page, errs, missing } = await launch({ viewport: { width: 1000, height: 700 } });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const part = p => !PART || PART === p;
  await boot(page);
  await page.evaluate(() => Explore.open({ briar: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'elfhome', null, {
    timeout: 90000
  });
  await page.waitForTimeout(1500);
  const shot = n => page.screenshot({ path: OUT + '/briar_' + n + '.png' });
  const text = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);
  const pick = async t => {
    await page.evaluate(t => {
      const x = [...document.querySelectorAll('#explore-screen .ex-say button')].find(q =>
        q.textContent.includes(t)
      );
      if (!x) throw new Error('no choice ' + t);
      x.click();
    }, t);
    await page.waitForTimeout(300);
  };
  const at = s =>
    page.evaluate(s => {
      const { api, B } = Explore._briar(),
        c = api.quest('forest').canon;
      return Object.keys(c.hexes).filter(k => B.stageAt(api, k) === s && WoodMap.presetOf(c, k));
    }, s);
  const go = async k => {
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), k);
    await page.waitForTimeout(1200);
  };
  const st = () => page.evaluate(() => JSON.parse(JSON.stringify(Explore._briar().st)));
  // cast without the minigame, win or lose
  const casts = ok =>
    page.evaluate(ok => {
      const { api } = Explore._briar();
      api.practise = () => Promise.resolve(ok);
    }, ok);
  const touch = lore =>
    page.evaluate(lore => {
      const { api, B } = Explore._briar(),
        o = Explore._objs().find(o => o.lore === lore);
      if (!o) return null;
      Explore._place(o.x, o.y + 40);
      B.inspect(o, api);
      return o.kind;
    }, lore);
  await pick('Just walk about');
  const [s1, s2, s3] = [await at(1), await at(2), await at(3)];

  if (part('walk')) {
    check(
      s1.length && s2.length,
      'nine days in: ' + [s1, s2, s3].map(x => x.length).join(' / ') + ' hexes at stage 1 / 2 / 3'
    );
    for (const [n, k] of [
      [1, s1[0]],
      [2, s2[0]]
    ]) {
      await go(k);
      await shot('stage' + n);
      check(
        (await page.evaluate(() => Explore._objs().filter(o => /^briar/.test(o.lore || '')).length)) > 10,
        'thorns at stage ' + n + ' in ' + k
      );
    }
    // the clock: it stands still away from the Moriquende, and runs in it
    const t0 = (await st()).t;
    await page.evaluate(() => Explore._pass(600));
    await page.waitForTimeout(400);
    const t1 = (await st()).t;
    check(t1 - t0 > 500, 'ten hours in the wood count (' + Math.round(t1 - t0) + ' minutes)');
    await page.evaluate(() => Explore.enterMap('hollowmere', 'start'));
    await page.waitForTimeout(1500);
    const t2 = (await st()).t;
    await page.evaluate(() => Explore._pass(600));
    await page.waitForTimeout(400);
    check((await st()).t === t2, 'ten hours in Hollowmere do not');
    await page.evaluate(() => {
      const { api, B } = Explore._briar();
      B.run(api, 9 * 1440, false);
    });
    const held = await at(3);
    check(held.length > 0, held.length + ' hexes held after nine days more');
    await go(held[0]);
    await shot('stage3');
    await page.keyboard.press('m');
    await page.waitForTimeout(1200);
    await shot('map');
    check(!!(await page.$('#ex-woodmap')), "the wood's map opens");
    await page.keyboard.press('Escape');
    // someone who fled
    const met = await page.evaluate(async () => {
      const { api, B } = Explore._briar(),
        c = api.quest('forest').canon;
      for (let d = 0; d < 6; d++, B.run(api, 3 * 1440, false))
        for (const k in c.hexes) {
          const on = B.onHex(api, k);
          if (on && on.stage < 2 && on.from.length && WoodMap.presetOf(c, k)) {
            await Explore.enterMap('wood:' + k, 'start');
            const n = Explore._npcs().find(n => n.fled);
            if (n) return { k, line: B.fled(n) };
          }
        }
      return null;
    });
    check(met && met.line.length > 20, 'someone who fled: ' + JSON.stringify(met));
  }
  if (part('heart')) {
    await go(s1[0]);
    await casts(true);
    check(!!(await touch('briarHeart')), 'a heart at stage 1');
    const said = await text();
    check(/only one/.test(said), 'it is the only one');
    await shot('heart');
    await pick(/Unravel/.test(said) ? 'Unravel' : 'Burn');
    await page.waitForTimeout(2500);
    check(((await st()).hx[s1[0]] || {}).s === 0, 'its hex is free');
    check(
      (await page.evaluate(() => Explore._objs().filter(o => /^briar/.test(o.lore || '')).length)) === 0,
      'and its thorns are gone'
    );
    await go(s2[0]);
    if (await touch('briarWall')) {
      const n = () => page.evaluate(() => Explore._objs().filter(o => o.lore === 'briarWall').length);
      const n0 = await n();
      await pick('Unravel');
      await page.waitForTimeout(400);
      check((await n()) === n0 - 1, 'a wall comes down');
    }
    await touch('briarHeart');
    check(/There are 2/.test(await text()), 'two hearts at stage 2');
    await pick('Unravel');
    await page.waitForTimeout(2500);
    check((await st()).hx[s2[0]].s === 2, 'one dead, the other holds it');
    await touch('briarHeart');
    await pick('Burn').catch(() => pick('Unravel'));
    await page.waitForTimeout(2500);
    check((await st()).hx[s2[0]].s === 1, 'both dead, it goes back a stage');
    await shot('after');
    // a miss wakes what's under it
    await casts(false);
    await touch('briarHeart');
    await pick('Unravel');
    check(/creak/.test(await text()), 'a miss wakes what sleeps there');
    await pick('Stand your ground');
    await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 15000 });
    check(true, 'and they come');
    await page.evaluate(() => FieldBattle.fail('left'));
  }
  if (part('front')) {
    await go(s1[0]);
    await touch('briarHeart');
    await pick('Stand here');
    await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 15000 });
    await page.waitForTimeout(1200);
    await shot('front');
    const side = await page.evaluate(() => {
      const u = FieldBattle._state().units || [];
      return u.map(x => [x.key || x.name, x.team, x.tx, x.ty]);
    });
    console.log('      ' + JSON.stringify(side));
    await page.evaluate(() => FieldBattle.fail('left'));
  }
  if (part('queen')) {
    await page.evaluate(async () => {
      const { api, B } = Explore._briar();
      await B.queen(api);
      api.battle({ title: 'Ysbail', foes: B.COURT });
    });
    await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 15000 });
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      FieldBattle._auto();
      FieldBattle._speed(4);
    });
    await page.waitForTimeout(9000);
    await shot('queen');
    const log = await page.evaluate(() => JSON.stringify(FieldBattle._log()).slice(0, 1500));
    check(/ysbail/i.test(log), 'Ysbail plays her rounds');
    console.log('      ' + log);
    await page.evaluate(() => FieldBattle.fail('left'));
  }
  // how hard it is: fronts (stage 1, 2) and Ysbail (3) fought by the AI, a new graduate with Sylvara and Durin, whole
  // at the start and carrying their wounds from wave to wave.  briar.js sim <1|2|3> <fights>
  if (PART === 'sim') {
    const which = +process.argv[3] || 1,
      n = +process.argv[4] || 4,
      out = [];
    await go((which === 2 ? s2 : s1)[0]);
    for (let i = 0; i < n; i++) {
      const res = await page.evaluate(async which => {
        const { api, B } = Explore._briar();
        const wait = ms => new Promise(r => setTimeout(r, ms));
        await B.queen(api);
        api.heal(999);
        Explore._awake(0);
        api.allies().forEach(a => {
          a.hp = null;
          a.wounded = false;
        });
        const waves = which === 3 ? [B.COURT.map(f => [f.key, f.level])] : B.WAVES[which],
          seen = [];
        for (const w of waves) {
          let r = null;
          api.battle({
            title: 'sim',
            side: 'w',
            foes: w.map(([key, level]) => ({ key, level: level || 0, wizard: key === 'ysbail' })),
            onWin: () => (r = 'won'),
            onLose: () => (r = 'lost')
          });
          for (let t = 0; t < 1500 && !r; t++) {
            if (FieldBattle.active()) {
              FieldBattle._auto();
              FieldBattle._speed(15);
              const st = FieldBattle._state();
              if (st && st.round && st.round !== seen.round) {
                seen.round = st.round;
                window._pl = FieldBattle._log().map(r =>
                  r.map(x => x.key.slice(0, 7) + ': ' + x.pick + (x.at ? '→' + x.at : ''))
                );
                (window._hp = window._hp || []).push(
                  st.units
                    .map(u => u.key.slice(0, 7) + ' ' + u.hp + (u.out ? 'x' : '') + '@' + u.tx + ',' + u.ty)
                    .join('  ')
                );
              }
              const go2 = [...document.querySelectorAll('#fb-panel button')].find(b =>
                /Carry on|Back to|Continue|Done/.test(b.textContent)
              );
              if (go2) go2.click();
            }
            await wait(50);
          }
          seen.push(
            (r || 'stuck') +
              ' r' +
              (seen.round || '?') +
              ' ' +
              document.querySelector('#explore-screen').innerText.match(/\d+\/\d+/)
          );
          if (r !== 'won') break;
          await wait(300);
        }
        return seen.slice();
      }, which);
      out.push(res);
      if (process.env.QA_LOG)
        console.log(
          await page.evaluate(() =>
            _hp.map((h, i) => i + ': ' + h + '\n     ' + ((window._pl || [])[i] || []).join(' | ')).join('\n')
          )
        );
      console.log('      ' + res.join(' → '));
    }
    const won = out.filter(r => r.every(x => /^won/.test(x))).length;
    console.log('sim ' + which + ': ' + won + ' of ' + n + ' won');
  }
  const real = errs.map(e => e.m || String(e)).filter(e => !/404|Failed to load resource/.test(e));
  check(!real.length, 'no errors' + (real.length ? ': ' + real.slice(0, 4).join(' | ') : ''));
  if (missing && missing.length)
    console.log('      missing: ' + [...new Set(missing)].slice(0, 6).join(', '));
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
