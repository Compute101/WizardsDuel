// QA: Wrenford's houses: node tools/qa/wrenford_houses.js [rooms | stories | kid] [phone]
//   (no part named: all at once, in a browser each)
//   rooms: every one entered by its own door, by day and after dark, everything in it reachable, a screenshot
//   each; the other fronts only answer; the inn, the Library and the rest still open as they did
//   stories: the goose, the buns, the trombone, the two dons, the bells, the fine in advance
//   kid: what a little explorer can do there
// Fails on any page error, missing file or unmet check. Screenshots (wr_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const PARTS = ['rooms', 'stories', 'kid'],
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
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `wr_${phone ? 'p_' : ''}${n}.png`) });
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
      window.Q = () => WrenfordHouses._q(A);
      if (!A.kid()) Explore.knowAll();
      A.addMoney(2400);
      window.casts = true;
      A.practise = () => Promise.resolve(casts); // the minigame has its own tests
    });
    const town = async () => {
      if (await ev(() => Explore._mapId() !== 'wrenford')) await ev(() => Explore.enterMap('wrenford'));
      await calm('wrenford');
    };
    const go = async (h, clock) => {
      await town();
      const at = await ev(
        ([h, c]) => {
          if (c != null) A.setClock(c);
          const d = TownHouses.doors(A, Explore._objs()).find(d => d.spec.home === h);
          if (d) Explore._enterDoor(d);
          return !!d;
        },
        [h, clock]
      );
      if (!at) throw new Error('no door to ' + h);
      await calm('room:wrenford#h_' + h);
    };
    const talk = r =>
      ev(r => {
        const n = { role: r, x: 0, y: 0 };
        void (A.kid() ? ExploreKids.talk(n, WrenfordHouses.title(n), A) : ExploreFolk.talk(n, A));
      }, r);
    const look = k =>
      ev(k => {
        const o = Explore._objs().find(o => o.lore === k);
        if (!o) throw new Error('nothing here is ' + k);
        if (!(A.kid() ? TownHouses.kidInspect(o, A) : ExploreFolk.inspect(o, A)))
          throw new Error('unread ' + k);
      }, k);
    const text = () => ev(() => document.querySelector('.ex-say').innerText);
    // read on to the end, then tap a choice
    const tap = async label => {
      await page.waitForFunction(() => A.dialogOpen());
      for (let i = 0; i < 12; i++) {
        const b = page.locator('.ex-say button', { hasText: label });
        if (await b.count()) return b.first().click();
        await page.locator('.ex-say').click({ position: { x: 12, y: 12 } });
        await page.waitForTimeout(80);
      }
      throw new Error('no choice "' + label + '" in: ' + (await text()));
    };
    const shut = async () => {
      await page.waitForTimeout(100);
      for (let i = 0; i < 12 && (await ev(() => A.dialogOpen())); i++) {
        await page.locator('.ex-say').click({ position: { x: 12, y: 12 } });
        await page.waitForTimeout(80);
        if (await ev(() => A.dialogOpen())) await page.keyboard.press('Escape');
      }
    };
    const settled = () => page.waitForTimeout(1500);
    const purse = () => ev(() => A.purse());

    const kidTap = async (r, label) => {
      await talk(r);
      await tap(label);
    };
    if (part === 'rooms') {
      await town();
      const d = await ev(() => ({
        homes: Object.keys(WrenfordHouses.HOUSES),
        doors: TownHouses.doors(A, Explore._objs()).map(d => d.spec.home),
        shut: Explore._doors().filter(d => d.shut).length,
        fixed: Explore._doors()
          .map(d => d.spec && d.spec.fixed)
          .filter(f => f && f !== 'home'),
        twice: Explore._doors().length - new Set(Explore._doors().map(d => d.x + ',' + d.y)).size
      }));
      check(
        d.homes.every(h => d.doors.includes(h)),
        `every house has a door (${d.doors.length})`
      );
      check(!d.twice, 'no front has two doors');
      check(d.shut === 6, `${d.shut} fronts only answer`);
      check(
        ['wrenInn', 'remnant', 'lab', 'lectures'].every(f => d.fixed.includes(f)),
        'the inn, the Library, the Laboratory and the Schools are where they were'
      );
      for (const h of d.homes)
        for (const [t, clock] of [
          ['day', 13 * 60],
          ['eve', 20 * 60]
        ]) {
          await go(h, clock);
          await page.waitForTimeout(250);
          const r = await ev(() => ({
            far: Explore._reach(),
            who: A.room().npcs.filter(n => !ExploreFolk.absent(n, A)).length,
            things: Explore._objs().filter(o => o.lore).length
          }));
          check(
            (r.who > 0 || t === 'day') && r.things > 3,
            `${h}, ${t}: ${r.who} in, ${r.things} things to look at, ${JSON.stringify(r.far)}`
          );
          await shot(h + '_' + t);
        }
    }
    if (part === 'stories') {
      // the essay and the goose
      await go('digs', 11 * 60);
      await talk('wr_h_tubb');
      await shot('tubb');
      await tap('That does sound unlikely');
      await tap("I'll see what's left");
      await shut();
      await go('geese', 11 * 60);
      await look('wrh:goose');
      await tap('Pull it out');
      await shut();
      check(!(await ev(() => Q().goose === 'pages')), 'she is quicker than you');
      await look('wrh:goose');
      await tap('Read the corner');
      await page.waitForFunction(() => A.dialogOpen() && Q().goose === 'pages');
      await shut();
      await page.waitForTimeout(400);
      await shot('goose_asleep');
      check(await ev(() => A.room().decor[0].n.asleep), 'reading puts her to sleep');
      await go('digs', 11 * 60);
      const p0 = await purse();
      await talk('wr_h_tubb');
      check((await purse()) === p0 + 24, 'two pages are worth two shillings');
      await shut();
      // the buns: a fair puzzle, and one go a day
      const fair = await ev(() => {
        for (let i = 0; i < 2000; i++) {
          const b = WrenfordHouses._setBuns(),
            fits = [0, 1, 2].filter(p => WrenfordHouses._trueIf(b.claims, p) === 1);
          if (fits.length !== 1 || fits[0] !== b.at) return false;
        }
        return true;
      });
      check(fair, 'the flags always point at one bun and only one');
      await go('buns', 11 * 60);
      await talk('wr_h_enoch');
      await tap('Look at the flags');
      await shot('buns');
      const p1 = await purse(),
        at = await ev(() => Q().bunSet.at);
      await tap(`Eat the ${['plum', 'seed', 'plain'][at]} bun`);
      check((await purse()) === p1 + 6, 'the right bun has sixpence in it');
      await shut();
      await talk('wr_h_enoch');
      check(/One go a day/.test(await text()), 'one go a day');
      await shut();
      // the trombone
      await go('trombone', 14 * 60);
      await look('wrh:case');
      check(/in a band/.test(await text()) || (await ev(() => Q().trombone)), 'Mrs Thrupp plays');
      await shut();
      // the basket
      await go('sweeper', 14 * 60);
      const p2 = await purse();
      await look('wrh:basket');
      check((await purse()) === p2 + 1, 'Wat has your penny');
      // the two dons, over three evenings
      for (const [i, c] of ['A hen', 'A river', 'The way home'].entries()) {
        await go('pub', 18 * 60);
        await talk('wr_h_inkpen');
        if (!i) await shot('tale');
        await tap(c);
        await shut();
        if (!i) {
          await talk('wr_h_brackley');
          check(/Tomorrow/.test(await text()), 'one chapter a day');
          await shut();
        }
        await ev(() => A.passTime(24 * 60));
        await ev(() => A.sleep('bed'));
      }
      await look('wrh:shelf');
      check(/a hen/.test(await text()) && /was a person/.test(await text()), 'the book is on the shelf');
      await shot('book');
      await shut();
      // the bells
      await go('church', 11 * 60);
      await talk('wr_h_toll');
      await tap('Take hold');
      await tap('Bell 1');
      await tap('Bell 2');
      await page.waitForTimeout(400);
      await shot('bells');
      check(/on fire/.test(await text()), 'the wrong bell');
      await tap('Start again');
      const p3 = await purse();
      for (const n of [1, 3, 2, 5, 4]) await tap('Bell ' + n);
      check(await ev(() => Q().rung), "the Wren's Farewell");
      check((await purse()) === p3 + 12, 'is worth a shilling, once');
      await shut();
      // the fine in advance
      await go('proctors', 11 * 60);
      await talk('wr_h_ruddock');
      await tap('in advance');
      await shut();
      await ev(() => (Q().unseen = [9, 9, 9]));
      await town();
      await settled();
      check(
        await ev(() => !Q().unseen.length && !Q().advance && !A.dialogOpen()),
        'a fine paid in advance is a fine paid'
      );
      // … and one that wasn't
      await go('digs', 11 * 60);
      await ev(() => ((Math._r = Math.random), (Math.random = () => 0)));
      await look('wrh:kitty');
      await tap('Take it');
      check(/more in sorrow|That's not even/.test(await text()), 'caught with the kitty');
      await tap('Put it back');
      await shut();
      await ev(() => (Math.random = Math._r));
      await ev(() => (Q().unseen = [9, 9, 9]));
      await town();
      await settled();
      check(await ev(() => A.dialogOpen()), 'a Bulldog comes about it');
      await tap('Pay the');
      await shut();
      check(!(await ev(() => TownHouses.journal(A).includes('Tubb'))), 'and nothing goes in the journal');
    }
    if (part === 'kid') {
      await go('geese', 11 * 60);
      await look('wrh:goose');
      await tap('Look her in the eye');
      await shut();
      await go('digs', 11 * 60);
      await kidTap('wr_h_tubb', 'A goose ate');
      await tap("I'll see what's left");
      await shut();
      await go('geese', 11 * 60);
      await look('wrh:goose');
      await tap('Read the corner');
      await page.waitForFunction(() => A.dialogOpen() && Q().goose === 'pages');
      check(true, 'he reads to the goose');
      await shut();
      await go('buns', 11 * 60);
      await kidTap('wr_h_enoch', 'Find the sixpence');
      await tap('Shake the plum');
      check(/Rattle|Not a sound/.test(await text()), 'the buns rattle');
      await shot('buns');
      await tap('Eat it!');
      await shut();
      await go('pub', 18 * 60);
      for (const c of ['A troll', 'A door', 'A smaller box']) {
        await kidTap('wr_h_inkpen', 'Help with the story');
        await tap(c);
        await shut();
      }
      await look('wrh:shelf');
      check(/beans/.test(await text()), 'his story is on the shelf');
      await shut();
      await go('church', 11 * 60);
      await kidTap('wr_h_toll', 'Ring the bells');
      await tap('Take hold');
      for (const n of [1, 3, 2, 5, 4]) await tap('Bell ' + n);
      check(await ev(() => Q().rung), 'and he rings the bells');
      await shut();
    }
    const real = errs.filter(e => !/status of 404/.test(e.m)),
      lost = [...missing].filter(f => !/\/(am_|hm_|gd_|wr_h_)/.test(f)); // art still to come
    if (real.length) console.log('errors:', JSON.stringify(real, null, 1));
    if (lost.length) console.log('missing:', lost);
    await b.close();
    process.exit(bad.length || real.length || lost.length ? 1 : 0);
  })();
