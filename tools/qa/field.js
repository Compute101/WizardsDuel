// QA: field battles (js/field_battle.js), the duel fought on the Explore map. node tools/qa/field.js [battles] [scenes]
// scenes: any of battles, broken, echo, crew, kid, story, rooms (commas), so they can run side by side; all by default.
// Plays the Hollowmere set piece with the AI in your seat (at ×3 and ×½ in turn) and checks, after each:
// no page errors, the battle ended, and the duel is put back as it was (its hooks, its canvas, its clock,
// battleRunning). Then: a round that breaks inside the duel (an error in one of its timers) must be
// recovered by the watchdog; leaving Explore mid-fight must break the fight off cleanly; an Echo fight
// on Cindergate's streets. Results in QA_OUT/field.json.
const { launch, boot, OUT } = require('./serve');
const fs = require('fs'),
  path = require('path');
const N = +process.argv[2] || 2;
const SCENES = (process.argv[3] || 'battles,broken,echo,crew,kid,story,rooms').split(','),
  want = n => SCENES.includes(n);
const report = { battles: [], checks: {} };

// the duel engine is back to itself: no hooks, its own canvas, the real clock, no battle running
const restored = page =>
  page.evaluate(() => ({
    hooks: fieldHooks === null,
    canvas: bx === bxOwn,
    clock: /native/.test(Date.now.toString()) && /native/.test(setTimeout.toString()),
    stopped: !battleRunning,
    scene: !FieldBattle.active()
  }));
const allOk = r => Object.values(r).every(Boolean);

// play until the battle ends: the AI plays every seat, yours included
async function play(page, speeds, maxMs = 420000) {
  await page.evaluate(() => FieldBattle._auto());
  const t0 = Date.now();
  let k = 0,
    lastRound = -1,
    lastChange = Date.now();
  while (Date.now() - t0 < maxMs) {
    const st = await page.evaluate(() => FieldBattle._state());
    if (!st) return { result: 'closed' };
    if (st.round !== lastRound) {
      lastRound = st.round;
      lastChange = Date.now();
      await page.evaluate(s => FieldBattle._speed(s), speeds[k++ % speeds.length]);
    }
    if (Date.now() - lastChange > 90000) return { result: 'STALL', round: st.round, phase: st.phase };
    if (st.phase === 'plan' && st.step === 'act') {
      // the round the AI took your seat over in is still waiting for you
      await page.click('[data-b="meditate"]').catch(() => {});
    }
    if (st.phase === 'end') {
      const log = await page.evaluate(() => FieldBattle._log());
      await page.click('[data-b="leave"]');
      await page.waitForTimeout(500);
      return {
        result: 'ended',
        rounds: st.round,
        lostPicks: log.flat().filter(x => /reach|shot/.test(x.pick)).length,
        picks: log.flat().length,
        standing: st.units.filter(u => !u.out).map(u => u.key + ':' + u.team)
      };
    }
    await page.waitForTimeout(400);
  }
  return { result: 'TIMEOUT' };
}
// the hero back to full HP before a check, so one fight's wounds don't decide the next
const heal = page =>
  page.evaluate(() => {
    const v = Explore._state().vit;
    for (const k in v) delete v[k]; // no wounds: every wizard at full
    return Explore._hpNow();
  });
const waitPlan = page =>
  page.waitForFunction(() => FieldBattle._state() && FieldBattle._state().phase === 'plan', null, {
    timeout: 90000
  });

(async () => {
  const { b, page, errs } = await launch();
  await boot(page);
  await page.evaluate(() => Explore.open({ field: true }));
  await waitPlan(page);
  if (!want('battles')) {
    await page.evaluate(() => FieldBattle.fail('qa'));
    await page.waitForTimeout(500);
  }
  for (let i = 0; want('battles') && i < N; i++) {
    if (i) {
      await page.evaluate(() => Explore._fieldTrial());
      await waitPlan(page);
    }
    const r = await play(page, i % 2 ? [3, 0.5] : [3]);
    r.restored = await restored(page);
    report.battles.push(r);
    console.log('battle', i + 1, JSON.stringify(r));
  }
  if (want('broken')) {
    // a round that breaks inside the duel: the next executeElemental throws inside the duel's own timer
    await page.evaluate(() => Explore._fieldTrial());
    await waitPlan(page);
    await page.evaluate(() => {
      const real = window.executeElemental;
      window.executeElemental = function () {
        window.executeElemental = real;
        throw new Error('QA: a broken round');
      };
      FieldBattle._auto();
      FieldBattle._speed(3);
    });
    await page.click('[data-b="meditate"]').catch(() => {});
    const recovered = await page
      .waitForFunction(() => FieldBattle._state() && FieldBattle._state().round >= 2, null, {
        timeout: 60000
      })
      .then(() => true)
      .catch(() => false);
    report.checks.stallRecovered = recovered;
    console.log('a broken round is recovered:', recovered);
    // leave Explore in the middle of the fight
    await page.evaluate(() => Explore.close());
    await page.waitForTimeout(500);
    report.checks.leaveMidFight = await restored(page);
    console.log('left mid-fight, put back:', JSON.stringify(report.checks.leaveMidFight));
  }
  if (want('echo')) {
    // an Echo on Cindergate's streets, with any groups nearby joining in
    await page.evaluate(() => Explore.open({ field: true }));
    await waitPlan(page).catch(() => {});
    if (await page.evaluate(() => FieldBattle.active())) await play(page, [3]);
    await page.evaluate(() => Explore.enterMap('cindergate'));
    await page.waitForFunction(() => Explore._mapId() === 'cindergate', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    const echoHp = await heal(page);
    if (await page.evaluate(() => Explore._touchEcho())) {
      const r = await play(page, [3]);
      r.hp = echoHp;
      r.restored = await restored(page);
      report.checks.echo = r;
      console.log('echo fight:', JSON.stringify(r));
    }
  }
  if (want('crew')) {
    // the broken scene leaves Explore closed, and only the echo scene opens it again
    if (want('broken') && !want('echo')) {
      await page.evaluate(() => Explore.open({ field: true }));
      await waitPlan(page).catch(() => {});
      if (await page.evaluate(() => FieldBattle.active())) await play(page, [3]);
    }
    // a crew on the Corvanthe Road charges: its members fight where they walked, its purse is yours if it breaks
    await page.evaluate(() => Explore.enterMap('corvanthe_road'));
    await page.waitForTimeout(3000);
    const crewHp = await heal(page);
    if (await page.evaluate(() => Explore._touchCrew())) {
      const r = await play(page, [3]);
      r.hp = crewHp;
      r.restored = await restored(page);
      r.crewsLeft = await page.evaluate(() => Explore._crews().length);
      report.checks.crew = r;
      console.log('crew fight:', JSON.stringify(r));
    } else report.checks.crew = { result: 'no crew' };
  }
  if (want('kid')) {
    // a little explorer's evil boxers in Hollowmere: easy, quick cast, and the strollers hurry indoors
    await page.evaluate(() => {
      window._ageWas = Profiles.ageOf;
      Profiles.ageOf = () => 5;
    });
    await page.evaluate(() => Explore.enterMap('hollowmere', 'west'));
    await page.waitForTimeout(3000);
    const kidHp = await heal(page);
    const before = await page.evaluate(() => Explore._strollers().filter(s => !s.home).length);
    if (await page.evaluate(() => Explore._touchEcho())) {
      await page.waitForTimeout(4000);
      const after = await page.evaluate(() => Explore._strollers().filter(s => !s.home).length);
      const quick = await page.evaluate(() => !!(exploreFight && exploreFight.easy));
      const r = await play(page, [3]);
      r.restored = await restored(page);
      r.strollers = { before, after };
      r.hp = kidHp;
      r.quick = quick;
      report.checks.kid = r;
      console.log('kid boxers:', JSON.stringify(r));
    } else report.checks.kid = { result: 'no boxers' };
    await page.evaluate(() => (Profiles.ageOf = window._ageWas));
  }
  if (want('story')) {
    // story fights (rollout phase 2): the Town v Gown brawl in Wrenford steps out from the townie, on the map;
    // Gilden's bravos step out 3–5 tiles off; a set piece (screen:'duel') stays on the battle screen
    await page.evaluate(() => Explore.enterMap('wrenford'));
    await page.waitForTimeout(3000);
    await heal(page);
    const story = async (map, o) => {
      const start = await page.evaluate(
        ([map, o]) => {
          const api = Explore._folk(),
            w = api.wizPos0();
          window._story = null;
          if (o.from) api.addNpc({ role: o.from, x: w.x + 3 * 64, y: w.y });
          api.battle(
            Object.assign(o, {
              onWin: () => (window._story = 'won'),
              onLose: () => (window._story = 'lost')
            })
          );
          const s = FieldBattle._state();
          if (!s) return { onMap: false };
          const me = s.units.find(u => u.team === 'A');
          return {
            onMap: true,
            foes: s.units
              .filter(u => u.team === 'B')
              .map(u => Math.max(Math.abs(u.tx - me.tx), Math.abs(u.ty - me.ty))),
            npcHidden: o.from ? !Explore._npcs().some(n => n.role === o.from && !n.inFight && !n.gone) : null
          };
        },
        [map, o]
      );
      if (!start.onMap) return start;
      const r = await play(page, [3]);
      r.restored = await restored(page);
      Object.assign(r, start, { story: await page.evaluate(() => window._story) });
      return r;
    };
    const brawlFoes = [
      { key: 'soldier', level: 0, name: 'A Townie' },
      { key: 'archer', level: 0, name: 'His Mate' }
    ];
    report.checks.brawl = await story('wrenford', {
      title: 'Town v Gown!',
      from: 'brawl',
      fists: true,
      foes: brawlFoes
    });
    console.log('story brawl:', JSON.stringify(report.checks.brawl));
    await page.evaluate(() => Explore.enterMap('gilden'));
    await page.waitForTimeout(3000);
    await heal(page);
    report.checks.bravos = await story('gilden', {
      title: 'Bravos!',
      foes: [
        { key: 'soldier', level: 1, name: 'Bravo' },
        { key: 'soldier', level: 1, name: 'Bravo' }
      ]
    });
    console.log('story bravos:', JSON.stringify(report.checks.bravos));
    // a set piece: the battle screen (startExploreBattle stubbed to end at once)
    report.checks.setPiece = await page.evaluate(() => {
      const was = window.startExploreBattle;
      let used = false;
      window.startExploreBattle = o => {
        used = true;
        setTimeout(() => o.onEnd(true, 10), 50);
      };
      Explore._folk().battle({ screen: 'duel', foes: [{ key: 'soldier', level: 0 }], onWin: () => {} });
      return new Promise(r =>
        setTimeout(() => {
          window.startExploreBattle = was;
          r({ screen: used, onMap: FieldBattle.active() });
        }, 1500)
      );
    });
    console.log('set piece:', JSON.stringify(report.checks.setPiece));
  }
  if (want('rooms')) {
    // rooms (rollout phase 3): a room's Echoes and a rival crew are fought on the room's own floor;
    // the way out is barred while they stand and opens once they're beaten
    await page.evaluate(() => Explore.enterMap('cindergate'));
    await page.waitForFunction(() => Explore._mapId() === 'cindergate', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    const room = async ev => {
      const ok = await page.evaluate(ev => {
        const d = Explore._doors().find(d => d.spec && !d.spec.fixed && !d.spec.safe);
        if (!d) return false;
        d.spec = Object.assign({}, d.spec, { id: d.spec.id + '#qa' + Math.random(), ev });
        Explore._enterDoor(d);
        return true;
      }, ev);
      if (!ok) return { result: 'no door' };
      await page
        .waitForFunction(() => /^room:/.test(Explore._mapId()), null, { timeout: 30000 })
        .catch(() => {});
      await page.waitForTimeout(3000);
      await heal(page);
      const start = await page.evaluate(() => {
        const ex = Explore._exit();
        return {
          inRoom: /^room:/.test(Explore._mapId()),
          foes: Explore._actors().length,
          barred: ex ? Explore._blocked(ex.x + ex.w / 2, ex.y + ex.h / 2) : null,
          touched: Explore._touchAny(),
          onMap: FieldBattle.active()
        };
      });
      if (!start.onMap) return Object.assign({ result: 'not on map' }, start);
      const r = await play(page, [3]);
      r.restored = await restored(page);
      await page.waitForTimeout(500);
      Object.assign(
        r,
        start,
        await page.evaluate(() => {
          const ex = Explore._exit();
          return {
            after: Explore._mapId(),
            left: Explore._actors().length,
            openAfter:
              /^room:/.test(Explore._mapId()) && ex
                ? !Explore._blocked(ex.x + ex.w / 2, ex.y + ex.h / 2)
                : null
          };
        })
      );
      return r;
    };
    report.checks.roomEchoes = await room({ type: 'echoes', el: 'fire', foes: [['echo_fire_weak', 0]] });
    console.log('room echoes:', JSON.stringify(report.checks.roomEchoes));
    await page.evaluate(() => Explore.enterMap('cindergate'));
    await page.waitForFunction(() => Explore._mapId() === 'cindergate', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    report.checks.roomParty = await room({
      type: 'party',
      foes: [
        ['soldier', 0],
        ['archer', 0]
      ],
      purse: 60
    });
    console.log('room party:', JSON.stringify(report.checks.roomParty));
  }
  // the battle-screen errors the page logged (the deliberate one is expected)
  // (and Gilden's 404s: Placeholders.probe asking for art not yet delivered)
  report.errors = errs.filter(e => !/QA: a broken round|status of 404/.test(e.m));
  console.log('errors', report.errors.length, JSON.stringify(report.errors.slice(0, 5)));
  const c = report.checks,
    ended = (...ks) => ks.every(k => c[k] && c[k].result === 'ended');
  const pass =
    report.battles.every(r => r.result === 'ended' && allOk(r.restored)) &&
    (!want('broken') || (c.stallRecovered && allOk(c.leaveMidFight))) &&
    ['echo', 'crew', 'kid'].every(k => !want(k) || ended(k)) &&
    (!want('story') ||
      (ended('brawl', 'bravos') &&
        ['brawl', 'bravos'].every(k => c[k].story && c[k].foes.every(d => d >= 2 && d <= 9)) &&
        c.brawl.npcHidden &&
        c.setPiece.screen &&
        !c.setPiece.onMap)) &&
    (!want('rooms') ||
      (ended('roomEchoes', 'roomParty') &&
        ['roomEchoes', 'roomParty'].every(k => c[k].inRoom && c[k].barred))) &&
    !report.errors.length;
  console.log(pass ? 'PASS' : 'FAIL');
  fs.writeFileSync(path.join(OUT, 'field.json'), JSON.stringify(report, null, 1));
  await b.close();
  process.exit(pass ? 0 : 1);
})();
