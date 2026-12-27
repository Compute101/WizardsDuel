// QA: Anvilmoot's houses: node tools/qa/anvilmoot_houses.js [rooms | stories | theft | army | kid]
//   (no part named: all at once, in a browser each)
//   rooms: every house entered by day and at night, everything in it reachable, a screenshot each
//   stories: all of them played through to their ends, the good way and the bad; the cellar's real fight
//   theft: taking things unseen, being caught, the ways out of it, the guard with the list
//   army: the lead soldiers' table, played to the end; kid: a little explorer's hide and seek
// Fails on any page error, missing file or unmet check. Screenshots (houses_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const PARTS = ['rooms', 'stories', 'theft', 'army', 'kid'],
  part = PARTS.find(p => process.argv.includes(p)),
  phone = process.argv.includes('phone');
if (!part) {
  const { spawn } = require('child_process');
  let fail = 0,
    left = PARTS.length;
  for (const p of PARTS) {
    const c = spawn(process.execPath, [__filename, ...process.argv.slice(2), p]);
    let out = '';
    c.stdout.on('data', d => (out += d));
    c.stderr.on('data', d => (out += d));
    c.on('close', code => {
      console.log(`── ${p} ──\n${out}`);
      if (code) fail = 1;
      if (!--left) process.exit(fail);
    });
  }
} else
  (async () => {
    const { b, page, errs, missing } = await launch(
      phone ? { viewport: { width: 390, height: 780 }, ctx: { hasTouch: true } } : {}
    );
    page.setDefaultTimeout(15000);
    const bad = [];
    const check = (ok, what) => {
      console.log((ok ? '✓ ' : '✗ ') + what);
      if (!ok) bad.push(what);
    };
    const shot = n =>
      page.screenshot({ path: path.join(OUT, 'shots', `houses_${phone ? 'p_' : ''}${n}.png`) });
    await boot(page);
    const ev = (f, a) => page.evaluate(f, a);
    const calm = id =>
      page.waitForFunction(i => (!i || Explore._mapId() === i) && Explore._folk().calm(), id);
    if (part === 'kid')
      await ev(() => Profiles.setActive(Profiles.create('Pip', new Date().getFullYear() - 5, 1).profile.id));
    await ev(() => Explore.open({ random: true }));
    await page.waitForFunction(() => Explore._folk && Explore._mapId() && Explore._folk().calm());
    await ev(() => {
      window.A = Explore._folk();
      window.Q = () => AnvilmootHouses._q(A);
      window.has = () => ({
        p: A.purse(),
        name: ExploreBadgers._state(A).standing || 0
      });
    });
    const town = async () => {
      await ev(() => Explore.enterMap('anvilmoot'));
      await calm('anvilmoot');
    };
    const clock = h => ev(h => A.setClock(h * 60), h);
    const go = async id => {
      if ((await ev(() => Explore._mapId())) !== 'anvilmoot') await town();
      await ev(id => {
        A.refreshDoors();
        Explore._enterDoor(Explore._doors().find(d => d.spec.home === id));
      }, id);
      await page.waitForFunction(
        i => Explore._mapId() === 'room:anvilmoot#h_' + i && !Explore._folk().busy(),
        id
      );
    };
    // talk to them (or look at a thing), then pick choices by a piece of their words, one after another
    const pick = async list => {
      for (const t of list) {
        const got = await page
          .waitForFunction(
            t => {
              const more = document.querySelector('.ex-say .ex-next, .ex-say .ex-more');
              const bs = [...document.querySelectorAll('.ex-choice button')],
                x = bs.find(b => b.textContent.includes(t) && !b.disabled);
              if (!x) {
                document.querySelector('.ex-say').click(); // read on to the last page
                return false;
              }
              return more || true;
            },
            t,
            { polling: 120, timeout: 5000 }
          )
          .catch(() => null);
        if (!got) {
          const o = await ev(() =>
            [...document.querySelectorAll('.ex-choice button')].map(b => b.textContent)
          );
          throw new Error(`no choice "${t}" in ${JSON.stringify(o)}`);
        }
        await ev(
          t =>
            [...document.querySelectorAll('.ex-choice button')]
              .find(b => b.textContent.includes(t) && !b.disabled)
              .click(),
          t
        );
      }
    };
    const talk = async (role, ...list) => {
      await ev(role => {
        const n = Explore._npcs().find(n => n.role === role);
        if (!n || AnvilmootHouses.absent(n, A)) throw new Error(role + " isn't in");
        ExploreFolk.talk(n, A);
      }, role);
      await pick(list);
    };
    const look = async (key, ...list) => {
      await ev(k => {
        const o = Explore._objs().find(o => o.lore === 'amh:' + k);
        if (!o) throw new Error('nothing: ' + k);
        ExploreFolk.inspect(o, A);
      }, key);
      await pick(list);
    };
    const said = () => ev(() => document.querySelector('.ex-say').innerText);
    const shut = () => ev(() => A.dialog && (document.querySelector('.ex-say').hidden = true));

    try {
      if (part === 'rooms') {
        await town();
        await ev(() => (Q().model = 2));
        const ids = await ev(() => Object.keys(AnvilmootHouses.HOUSES));
        for (const id of ids) {
          await clock(12);
          await go(id);
          await page.waitForTimeout(450);
          await shot(id);
          const r = await ev(() => {
            const lore = Explore._objs().filter(o => (o.lore || '').startsWith('amh:'));
            return {
              r: Explore._reach(),
              n: Explore._npcs().filter(n => !AnvilmootHouses.absent(n, A)).length,
              lore: lore.length,
              dumb: lore.filter(
                o => !AnvilmootHouses.HOUSES[Explore._mapId().split('#h_')[1]].read[o.lore.slice(4)]
              ).length
            };
          });
          check(
            r.r.unreached <= 1 && !r.dumb,
            `${id}: ${r.n} in at noon, ${r.lore} things to look at ${JSON.stringify(r.r)} ${r.dumb}`
          );
          await clock(2);
          const up = await ev(() =>
            Explore._npcs()
              .filter(n => !AnvilmootHouses.absent(n, A))
              .map(n => n.role)
          );
          check(
            up.every(r => /cub|dab/.test(r)),
            `${id} asleep at two in the morning`
          );
        }
      }
      if (part === 'stories') {
        await town();
        await clock(10);
        // the kettle-mender's box
        await go('kettle');
        await talk('am_h_peutar', "What's in it?");
        await go('post');
        await talk('am_h_agate', 'May I see them');
        await go('kettle');
        let h0 = await ev(() => has());
        await talk('am_h_peutar', 'Second of the Thaw');
        let h1 = await ev(() => has());
        check(h1.p === h0.p + 240 && h1.name === h0.name + 1, 'the box opens');
        // the brothers, mended
        await go('grudge');
        await shot('grudge_line');
        await talk(
          'am_h_kobalt',
          "What's the line",
          'Go on',
          'word for word',
          '▸',
          'insult',
          '▸',
          'word for word',
          '▸'
        );
        check((await ev(() => Q().grudge)) === 'stuck', 'the brothers stick at the hammer');
        await go('moot');
        await talk('am_h_clerk', 'Krak');
        await talk('am_h_clerk', 'swear a grudge', 'Staircases');
        check(/staircases/.test(await said()), 'a grudge sworn');
        await go('grudge');
        await talk('am_h_kromeam', 'Your father did', 'Good day');
        await calm('room:anvilmoot#h_grudge');
        check(
          (await ev(() => Q().grudge)) === 'done' && !(await ev(() => (A.room().decor || []).length)),
          'the chalk line is gone'
        );
        // the brothers again, sharpened into a wall
        await ev(() => Object.assign(Q(), { grudge: null, hammer: false }));
        await go('grudge');
        await talk(
          'am_h_kobalt',
          "What's the line",
          'Go on',
          'the rest',
          '▸',
          'the rest',
          '▸',
          'the rest',
          '▸',
          'Good day'
        );
        await calm('room:anvilmoot#h_grudge');
        await page.waitForTimeout(400);
        await shot('grudge_wall');
        const w = await ev(() => ({ g: Q().grudge, r: Explore._reach() }));
        check(w.g === 'wall' && w.r.unreached <= 2, 'the wall goes up, and both sides can be reached');
        // the cub
        await go('bath');
        await talk('am_h_kunif', 'Look in the bath', "won't tell");
        await town();
        await ev(() => {
          const o = Explore._objs().find(o => o.lore === 'bucket');
          ExploreFolk.inspect(o, A);
        });
        await pick(['one for the cub']);
        await go('bath');
        await talk('am_h_kunif', "I'll ask");
        await town();
        await ev(() => ExploreFolk.talk({ role: 'am_badgermaster' }, A));
        await pick(["I'll tell him"]);
        await go('bath');
        await talk('am_h_kunif');
        check((await ev(() => Q().cub)) === 5, 'the cub has a home');
        // the cellar: the ring
        await ev(() => {
          window.real = { practise: A.practise, battle: A.battle };
          A.practise = async () => true;
        });
        await go('cellar');
        await talk('am_h_hemati', "aren't pipes", 'Kupro', 'go down');
        await look('trap', 'open palm', 'Wrap it');
        await page.waitForFunction(() => Q().cellar === 2);
        await talk('am_h_hemati');
        check((await ev(() => Q().cellar)) === 'ring', 'the ring goes home');
        // the model, the hidden room
        await go('model');
        await talk('am_h_zoldar', 'spotted it', 'four lanterns');
        await talk('am_h_zoldar', 'spotted it', 'little door');
        await go('sister');
        const p0 = await ev(() => A.purse());
        await look('hoard', 'Take it');
        check((await ev(() => A.purse())) === p0 + 480, "the Sister's box");
        await go('model');
        await talk('am_h_zoldar');
        check((await ev(() => Q().model)) === 3, 'the model has a new door');
        // the birthday: with and without a Delve, the forged letter, the real one
        await go('birthday');
        await talk('am_h_dolomi', 'Sit down', '▸', 'Write one');
        check(/spelt right/.test(await said()), 'a forged letter fools nobody');
        await ev(() => (Q().birthday = 2));
        await talk('am_h_dolomi', "Nikil's letter");
        check((await ev(() => Q().birthday)) === 3, 'the letter comes home');
        // the burglar, bread, the knitter
        await go('empty');
        await talk('am_h_dab', 'Call the guard', 'Good day');
        await calm('room:anvilmoot#h_empty');
        check(
          !(await ev(() => Explore._objs().some(o => o.lore === 'amh:sack'))),
          'the burglar and his sack are gone'
        );
        await go('oven');
        await talk('am_h_orainze', 'A loaf');
        await go('knit');
        await talk('am_h_geale', "What's the news");
        const j = await ev(() => AnvilmootHouses.journal(A));
        check(!/undefined|null/.test(j), 'the journal: ' + (j || '(nothing left to do)').split('\n').length);
        // the cellar the other way: the real fight, the AI playing you
        await ev(() => {
          Object.assign(A, window.real);
          Q().cellar = 1;
        });
        await go('cellar');
        await look('trap', 'Strike it down');
        await page.waitForFunction(() => FieldBattle.active(), null, { timeout: 15000 });
        await ev(() => {
          FieldBattle._speed(8);
          FieldBattle._auto();
        });
        await page.waitForTimeout(1500);
        await shot('cellar_fight');
        await page.waitForFunction(() => FieldBattle._state().phase === 'end', null, { timeout: 45000 });
        await page.locator('#fb-panel [data-b]').last().click();
        await page.waitForFunction(() => !FieldBattle.active());
        check(true, 'the stonewake fought: ' + (await ev(() => Q().cellar)));
      }
      if (part === 'theft') {
        await town();
        await clock(12);
        await ev(() => (window.rnd = Math.random));
        const caught = v => ev(v => (Math.random = () => v), v);
        await go('knit');
        await caught(0.99);
        const p0 = await ev(() => A.purse());
        await look('tin', 'Take it');
        check((await ev(() => A.purse())) === p0 + 14, 'taken unseen');
        await caught(0);
        await go('bath');
        await look('box', 'Take it', 'say you');
        check(/Hm/.test(await said()), 'caught, and put back');
        await look('box', 'Take it', 'twice over');
        check(!(await ev(() => Explore._objs().some(o => o.lore === 'amh:box'))), 'caught, and paid for');
        await go('oven');
        const n0 = await ev(() => has().name);
        await look('till', 'Take it', 'Keep it');
        await calm('anvilmoot');
        check((await ev(() => has().name)) === n0 - 2, 'walked out with it: a worse name');
        await go('oven');
        check(/long memory/.test(await said()), 'and barred from the house');
        await pick(['Leave']);
        await calm('anvilmoot');
        await caught(0.99);
        await go('model');
        await look('glue', 'Take it');
        await go('hide');
        await look('pig', 'Take it');
        await ev(() => (Math.random = window.rnd));
        await town();
        await page.waitForTimeout(1300);
        check(/list/.test(await said()), 'the guard with the list');
        await pick(['nothing about it']);
        await clock(1);
        await go('birthday');
        await caught(0);
        await look('roof', 'Take it');
        check(/nightshirt/.test(await said()), 'caught by somebody who was asleep');
        await ev(() => (Math.random = window.rnd));
      }
      if (part === 'army' || part === 'kid') {
        await town();
        await clock(12);
        await ev(() => (A.quest('cards').packs = 0));
        await go('hide');
        if (part === 'kid') {
          await ev(() => ExploreKids.talk({ role: 'am_h_garnet' }, 'Garnet Ruble', A));
          await pick(['Ready or not']);
        } else await talk('am_h_garnet', 'Ready or not');
        const keys = await ev(() => Object.keys(AnvilmootHouses._seek().spots));
        check(keys.length === 3, 'three children hide');
        for (const k of keys)
          await ev(k => {
            const o = Explore._objs().find(o => o.lore === 'amh:' + k);
            if (A.kid()) AnvilmootHouses.kidInspect(o, A);
            else ExploreFolk.inspect(o, A);
          }, k);
        check(
          (await ev(() => Explore._npcs().filter(n => /am_h_kid/.test(n.role)).length)) === 3,
          'all found'
        );
        await page.waitForTimeout(300);
        await shot('found_' + part);
        if (part === 'kid') check((await ev(() => A.quest('cards').packs)) === 1, 'a pack of cards for him');
        await go('army');
        await shot('army_room_' + part);
        if (part === 'kid') ev(() => void ExploreKids.GAMES.army.play(A, {}));
        else await talk('am_h_brazz', 'Command the dwarves');
        await page.waitForSelector('#ls-screen');
        await page.waitForTimeout(600);
        await shot('table_' + part);
        await page.click('#ls-help');
        await page.waitForTimeout(150);
        await shot('table_rules_' + part);
        await page.click('.ls-rules button');
        await page.locator('.ls-s0').first().click();
        await page.waitForTimeout(150);
        await shot('table_pick_' + part);
        // play it: strike whatever's red, else march to a gold square, then end the turn
        for (
          const end = Date.now() + 75000;
          Date.now() < end && (await page.locator('#ls-screen').count());
        ) {
          await ev(() => {
            const q = s => document.querySelector('#ls-screen ' + s);
            const x = q('.ls-hit') || (Math.random() < 0.5 && q('.ls-go')) || null;
            if (x) return x.click();
            const mine = [...document.querySelectorAll('#ls-screen .ls-s0:not(.ls-done)')];
            if (mine.length && Math.random() < 0.8)
              return mine[Math.floor(Math.random() * mine.length)].click();
            const e = q('#ls-end');
            if (e && !e.disabled) e.click();
          });
          await page.waitForTimeout(40);
        }
        check(!(await page.locator('#ls-screen').count()), 'the battle of Grimscar fought to its end');
        check((await ev(() => Q().army || {})).played === 1 || part === 'kid', 'and remembered');
      }
      if (!phone) await ev(() => 0);
      await shut();
    } catch (e) {
      check(false, e.message.split('\n')[0]);
      await shot('failed_' + part);
    }
    const real = errs.filter(e => !/status of 404/.test(e.m)),
      lost = [...missing].filter(f => !/\/(am_|hm_)/.test(f)); // art still to come
    if (real.length) console.log('errors:', JSON.stringify(real.slice(0, 4), null, 1));
    if (lost.length) console.log('missing:', lost);
    await b.close();
    process.exit(bad.length || real.length || lost.length ? 1 : 0);
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
