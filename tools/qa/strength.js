// How hard the Front Lines' skirmishes and the Pit's rungs are on the battlescape, the AI playing every seat.
//   node tools/qa/strength.js front <mission id> [n=8] [conscripts' xp]
//   node tools/qa/strength.js pit <rung 1-6> <companions 0-5> [n=8]
// Add `plain` at the end to play it without the trained fighters' techniques (TECHS), to see what they're worth.
// A conscript's xp is skirmishes won (a level every two). The hero is a new graduate, whole each time; mercy and
// zeal nought. Run several at once (each is its own browser): about 10-25 s a fight.
const { launch, boot } = require('./serve');
const args = process.argv.slice(2),
  plain = args[args.length - 1] === 'plain' && args.pop();
const [what, which, a, b2] = args;
(async () => {
  const { b, page, errs } = await launch({ viewport: { width: 320, height: 420 } });
  await boot(page);
  await page.evaluate(w => Explore.open(w === 'front' ? { front: true } : { random: true }), what);
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() && Explore._hero(), null, {
    timeout: 120000
  });
  await page.waitForTimeout(2500);
  // nothing to look at: no painting, so a fight takes a few seconds
  await page.evaluate(() => {
    const P = CanvasRenderingContext2D.prototype;
    for (const k of [
      'drawImage',
      'fill',
      'stroke',
      'fillRect',
      'strokeRect',
      'fillText',
      'strokeText',
      'clip'
    ])
      P[k] = () => {};
  });
  if (plain) await page.evaluate(() => Object.values(FIGHTER_DEFS).forEach(d => delete d.techs));
  const n = +(what === 'front' ? a : b2) || 8,
    xp = b2 == null ? 4 : +b2;
  if (what === 'pit')
    await page.evaluate(c => {
      const P = ['sylvara', 'durin', 'thessaly', 'red_tusk', 'aurelia'].slice(0, c);
      for (const k of P)
        Explore._api().joinCompanion(
          k === 'red_tusk'
            ? { key: k, name: 'The Red Tusk', base: 'xg_champion', wizard: false, level: 1, wins: 3 }
            : { key: k, name: k, wizard: true, level: 0, wins: 0 }
        );
    }, +a);
  let won = 0,
    done = 0,
    rounds = 0,
    down = 0;
  for (let i = 0; i < n; i++) {
    await page.evaluate(
      ([what, which, c, xp]) => {
        window._res = null;
        Explore._healAll && Explore._healAll();
        if (!window._start) {
          window._start = FieldBattle.start;
          FieldBattle.start = o => {
            const end = o.onEnd,
              h = o.units.find(u => u.hero);
            if (h) h.hp = defOf('hero').hp;
            for (const u of o.units) if (u.tech === null) delete u.tech; // yours not chosen: either
            return window._start(
              Object.assign({}, o, {
                onEnd: r => {
                  window._res = {
                    won: r.won,
                    rounds: r.rounds,
                    down: (r.units || []).filter(u => /^sq:/.test(u.tag || '') && u.hp <= 0).length
                  };
                  // the campaign mustn't move on: every fight is the same one again
                  if (what === 'front') return end({ ...r, won: false, aborted: 'withdrawn', units: [] });
                  return end(r);
                }
              })
            );
          };
        }
        if (what === 'front') {
          const s = Explore._api().quest('front'),
            L = [FrontLines.MISSIONS, FrontLines.MISSIONS2, FrontLines.MISSIONS3],
            act = L.findIndex(m => m.some(x => x.id === which));
          s.act = act + 1;
          s.zeal = s.mercy = 0;
          s.squad.forEach(q => {
            q.xp = xp;
            q.status = 'ok';
            q.hp = null;
            q.armourBroken = false;
          });
          FrontLines._go(L[act].findIndex(x => x.id === which));
        } else {
          Explore.fightAway({
            map: 'bt_pit',
            title: 'sim',
            wizKey: 'hero',
            foes: Arena._rungFoes(+which - 1, c).map(([key, level]) => ({ key, level })),
            spar: true,
            auto: true,
            companions: c > 0,
            onEnd: () => {}
          });
        }
      },
      [what, which, +a, xp]
    );
    const t0 = Date.now();
    while (Date.now() - t0 < 120000) {
      const st = await page.evaluate(() => {
        const s = FieldBattle._state();
        if (s) (FieldBattle._auto(), FieldBattle._speed(30));
        return s;
      });
      if (!st && (await page.evaluate(() => window._res))) break;
      if (st && st.phase === 'plan' && st.step === 'act')
        await page.click('[data-b="meditate"]', { timeout: 400 }).catch(() => {});
      if (st && st.phase === 'end') await page.evaluate(() => FieldBattle.leave());
      await page.waitForTimeout(120);
    }
    const r = await page.evaluate(() => window._res);
    if (!r) {
      await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('sim'));
      continue;
    }
    done++;
    won += r.won ? 1 : 0;
    rounds += r.rounds;
    down += r.down;
    await page.waitForTimeout(500);
  }
  console.log(
    [what, which, what === 'pit' ? '+' + a : 'xp ' + xp, plain ? 'plain' : 'techs'].join(' ').padEnd(32),
    `won ${won}/${done}`,
    'rounds',
    (rounds / (done || 1)).toFixed(1),
    what === 'front' ? 'conscripts down ' + (down / (done || 1)).toFixed(1) : '',
    errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 2)).slice(0, 300) : ''
  );
  await b.close();
})().catch(e => {
  console.error('BROKE', e);
  process.exit(1);
});
