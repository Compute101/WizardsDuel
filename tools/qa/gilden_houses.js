// QA: Gilden's houses: node tools/qa/gilden_houses.js [rooms | rooms2 | stories | more | auction | kid] [phone]
//   (no part named: all at once, in a browser each)
//   rooms / rooms2: the eleven laid out by hand / the neighbours: entered by their own doors, everything in
//   them reachable, a screenshot each; every other front only answers through the door
//   stories: the lodger, the wardrobe, the parrot; more: the painter, the gnome, the penny, the map, the
//   Academy, theft; auction: a sitting played to its end; kid: a little explorer's portrait, flight, map, sale
// Fails on any page error, missing file or unmet check. Screenshots (gd_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const PARTS = ['rooms', 'rooms2', 'stories', 'more', 'auction', 'kid'],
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
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `gd_${phone ? 'p_' : ''}${n}.png`) });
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
      window.Q = () => GildenHouses._q(A);
      if (!A.kid()) Explore.knowAll();
      A.addMoney(2400);
      window.casts = true;
      A.practise = () => Promise.resolve(casts); // the minigame has its own tests
    });
    const town = async () => {
      if (await ev(() => Explore._mapId() !== 'gilden')) await ev(() => Explore.enterMap('gilden'));
      await calm('gilden');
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
      await calm('room:gilden#h_' + h);
    };
    const talk = r =>
      ev(r => {
        const n = { role: r, x: 0, y: 0 };
        void (A.kid() ? ExploreKids.talk(n, GildenHouses.title(n), A) : ExploreFolk.talk(n, A));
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

    if (part === 'rooms' || part === 'rooms2') {
      await town();
      const d = await ev(() => ({
        homes: Object.keys(GildenHouses.HOUSES),
        doors: TownHouses.doors(A, Explore._objs()).map(d => d.spec.home),
        shut: Explore._doors().filter(d => d.shut).length,
        other: Explore._doors()
          .filter(d => !d.shut && !d.spec.home)
          .map(d => d.label),
        twice: Explore._doors().length - new Set(Explore._doors().map(d => d.x + ',' + d.y)).size
      }));
      check(
        d.homes.every(h => d.doors.includes(h)),
        `every house has a door (${d.doors.length})`
      );
      check(!d.twice, 'no front has two doors');
      check(d.shut > 15, `${d.shut} fronts only answer; the other ways in: ${d.other.join(', ')}`);
      if (part === 'rooms') await shot('street');
      for (const h of d.homes.filter(h => /^n\d/.test(h) === (part === 'rooms2'))) {
        await go(h, h === 'fipps' ? 11 * 60 : 18 * 60 + 30);
        await page.waitForTimeout(250);
        const r = await ev(() => {
          return {
            far: Explore._reach(),
            who: A.room().npcs.filter(n => !ExploreFolk.absent(n, A)).length,
            things: Explore._objs().filter(o => o.lore).length
          };
        });
        check(
          r.who > 0 && r.things > 0,
          `${h}: ${r.who} in, ${r.things} things to look at, ${JSON.stringify(r.far)}`
        );
        await shot(h);
      }
    }
    if (part === 'stories') {
      // the lodger
      await go('fipps', 20 * 60);
      check(await ev(() => ExploreFolk.absent({ role: 'gd_h_tallow' }, A)), 'the clerk keeps office hours');
      await go('fipps', 11 * 60);
      await talk('gd_h_fipps');
      await tap("I'll talk to him");
      await talk('gd_h_tallow');
      await shot('tallow');
      await tap("What's the item?");
      await tap("I'll see it's paid");
      await town();
      await talk('gd_fishwife');
      check(/That's the pie/.test(await text()), 'Mag knows about the pie');
      await tap("I'll take it to him");
      await go('fipps', 11 * 60);
      await talk('gd_h_tallow');
      await tap("Here's your receipt");
      await shut();
      await settled();
      check(
        await ev(() => Q().ghost === 'free' && !A.room().npcs.some(n => n.role === 'gd_h_tallow')),
        'he closes his books and goes'
      );
      await look('gdh:bed');
      check(/bed|tired/i.test(await text()), 'and the bed is yours');
      await shut();
      await ev(() => ((Q().ghost = null), (Q().asked = false)));
      await go('fipps', 11 * 60);
      await talk('gd_h_fipps');
      await tap('move him on by force');
      await shut();
      const p0 = await purse();
      await talk('gd_h_tallow');
      await tap('Unmake him');
      await page.waitForTimeout(200);
      check(
        (await purse()) === p0 + 120 && (await ev(() => Q().ghost === 'gone')),
        'or he can be unmade, for ten shillings'
      );
      await shut();
      await settled();
      // the wardrobe
      await go('bell', 15 * 60);
      await talk('gd_h_bell');
      await tap("There's sand");
      await look('gdh:wardrobe');
      await tap('Go down');
      await calm('room:gilden#h_tench');
      check(true, 'the wardrobe goes down to the rope shop');
      await talk('gd_h_tench');
      check(/round the front/.test(await text()), 'where you were not expected');
      await shut();
      await look('gdh:cupboard');
      await tap('Back through');
      await calm('room:gilden#h_bell');
      await talk('gd_h_bell');
      await tap("I haven't seen a thing");
      await shut();
      await go('tench', 15 * 60);
      const pots = await ev(() => A.potions());
      await talk('gd_h_tench');
      await tap('A healing potion');
      await tap('A healing potion');
      check((await ev(() => A.potions())) === pots + 2, 'two draughts off the back shelf a day');
      await shut();
      await talk('gd_h_tench');
      check(
        await page.locator('.ex-say button', { hasText: 'A healing potion' }).first().isDisabled(),
        'and then it is bare'
      );
      await shut();
      await ev(() => (Q().salt = 'seen'));
      await town();
      const p1 = await purse();
      await talk('gd_harbour');
      await tap("Mrs Bellweather's wardrobe");
      check((await purse()) === p1 + 240, 'the Harbourmaster pays a crown');
      await shut();
      await go('bell', 15 * 60);
      check(await ev(() => !A.room().npcs.length), 'and the house is shut up');
      // the parrot
      await go('sprake', 12 * 60);
      await talk('gd_h_nance');
      await shut();
      await look('gdh:light');
      await tap('Look behind it');
      check(/smells of ginger/.test(await text()), 'Mr Lovelock minds the painting');
      await shut();
      await look('gdh:bird');
      await tap('"Lovelock"');
      await tap('"Will"');
      await shot('parrot');
      await tap('Leave it');
      await talk('gd_h_kit');
      await tap('I think I know');
      await tap('Mr Lovelock');
      await shut();
      await settled();
      check(await ev(() => !A.room().npcs.some(n => n.role === 'gd_h_love')), 'he leaves by the pantry');
      await look('gdh:light');
      await tap('Look behind it');
      check(
        /patience to listen/.test(await text()) || (await ev(() => Q().parrot === 'done')),
        'the will is behind the light'
      );
      await shut();
    }
    if (part === 'more') {
      for (const L of ['Heroic', 'Wise', 'Rich', 'As I am']) {
        await go('daube', 11 * 60);
        await talk('gd_h_daube');
        await tap('Have your portrait painted');
        await tap(L);
        await page.waitForSelector('#ha-show');
        await shot('portrait_' + L.split(' ')[0]);
        await page.locator('#ha-show button').click();
      }
      await look('gdh:mine');
      check(/nose-print/.test(await page.locator('#ha-show').innerText()), 'your portrait hangs on her wall');
      await page.locator('#ha-show button').click();
      await go('tansy', 12 * 60);
      check(await ev(() => Explore._objs().filter(o => o.float).length === 5), 'her furniture floats');
      check(await ev(() => Explore._npcs().some(n => n.role === 'gd_h_tansy' && n.hover)), 'and so does she');
      await shot('tansy_floats');
      await talk('gd_h_tansy');
      await tap("What's happening");
      await tap('let go of the ropes');
      await tap('Look out');
      await page.waitForTimeout(4000);
      await shot('flight');
      await page.locator('#ha-flight button').click();
      await page.waitForFunction(() => A.dialogOpen());
      check(await ev(() => Q().tansy === 'up'), 'the house goes up, and comes down');
      await shut();
      await ev(() => (Q().tansy = null));
      await go('tansy', 12 * 60);
      await talk('gd_h_tansy');
      await tap("What's happening");
      await tap('I can unmake it');
      await page.waitForTimeout(200);
      await shut();
      await settled();
      check(await ev(() => !Explore._objs().some(o => o.float)), 'or it is settled, and stays put');
      await go('quibley', 3 * 60);
      await talk('gd_h_quibley');
      await tap('Quietly leave a penny');
      check(/penny OVER/.test(await text()), 'your penny only makes it worse');
      await tap('Take your penny back');
      await shut();
      await look('gdh:cat');
      await shut();
      await talk('gd_h_quibley');
      await tap("I've found your penny");
      check(await ev(() => Q().penny === 'done'), 'the cat was paid it');
      await shut();
      await go('lodging', 14 * 60);
      await talk('gd_h_noll');
      await tap('Buy a treasure map');
      check(/lift the stone/.test(await text()), 'a map, like everybody else');
      await shut();
      await town();
      for (const s of ['anchor', 'well', 'right']) {
        await look('dq:gs_' + s);
        if (s !== 'right') await shut();
      }
      const near = await ev(() => {
        const o = Explore._objs().find(o => o.lore === 'dq:gs_right');
        return [o.x / 64, o.y / 64];
      });
      console.log('  the right stone is at', near.join(', '));
      await tap('Take nothing');
      check(
        await ev(() => Q().map === 2 && !Explore._objs().some(o => /^dq:gs/.test(o.lore || ''))),
        'the box behind the Old Man'
      );
      await go('academy', 11 * 60);
      await talk('gd_h_pinch');
      await tap('Teach me');
      await tap('Go for the purse');
      for (let i = 0; i < 60 && !(await ev(() => A.quest('houses').light)); i++) {
        const at = await ev(() => GildenHouses._lift());
        await tap(at ? /^Now$/ : /^Wait$/);
        await page.waitForTimeout(60);
        if (await page.locator('.ex-say button', { hasText: 'Try again' }).count()) await tap('Try again');
      }
      check(await ev(() => A.quest('houses').light), 'three lifts and no bells');
      await shut();
      await ev(() => ((Math.random0 = Math.random), (Math.random = () => 0.999)));
      const p2 = await purse();
      await look('gdh:silver');
      await tap('Take it');
      await ev(() => (Math.random = Math.random0));
      check((await purse()) === p2 + 60, 'the school silver goes unseen');
      await go('bell', 11 * 60);
      await ev(() => (Math.random = () => 0));
      await look('gdh:sugar');
      await tap('Take it');
      check(/inventory/.test(await text()), 'the sugar bowl does not');
      await tap('Pay for it');
      await ev(() => (Math.random = Math.random0));
      await shut();
      await go('pry', 11 * 60);
      await talk('gd_h_pry');
      await tap('Seen anything odd');
      check(/Gavell|Fipps|Bellweather|Sprake/.test(await text()), 'Mistress Pry has news');
      await shut();
      await town();
      await ev(() => void Explore._enterDoor(Explore._doors().find(d => d.shut)));
      check(await ev(() => A.dialogOpen()), 'a shut door answers');
      await shot('knock');
      await shut();
      await ev(() => (Q().unseen = [10, 10, 10]));
      await go('n0', 18 * 60);
      await town();
      await page.waitForFunction(() => A.dialogOpen());
      check(/Discrepancies/.test(await text()), 'the Watch comes about the discrepancies');
      await tap('Pay the');
      await shut();
    }
    const sale = async () => {
      await page.waitForSelector('#ba-screen');
      let n = 0;
      for (const end = Date.now() + 70000; Date.now() < end && (await page.locator('#ba-screen').count()); ) {
        const bs = await page.$$eval('.ba-btns button:not(:disabled)', L => L.map(b => b.textContent));
        if (!bs.length) {
          await page.waitForTimeout(80);
          continue;
        }
        const want =
          bs.find(b => /Shake|Settle|Next lot/.test(b)) ||
          bs.find(b => /Start/.test(b)) ||
          (n++ % 4 ? bs.find(b => /^Bid/.test(b)) : bs[bs.length - 1]) ||
          bs[0];
        if (n === 1) await shot('auction' + (part === 'kid' ? '_kid' : ''));
        await page
          .locator('.ba-btns button', { hasText: want })
          .first()
          .click({ timeout: 2000 })
          .catch(() => {});
      }
    };
    if (part === 'auction') {
      await go('gavell', 12 * 60);
      await talk('gd_h_gavell');
      await ev(() => (BlindAuction.play._fast = 0.4));
      const p0 = await purse();
      await tap('Take a seat');
      await sale();
      await page.waitForFunction(() => A.dialogOpen());
      const p1 = await purse(),
        t = await text();
      check(
        p1 > p0 ? /up/.test(t) : p1 < p0 ? /down/.test(t) : /either way/.test(t),
        `a sitting settled: ${p1 - p0}d`
      );
      await shut();
      await talk('gd_h_gavell');
      check(
        await page.locator('.ex-say button', { hasText: 'Take a seat' }).isDisabled(),
        'one sitting a day'
      );
    }
    if (part === 'kid') {
      const has = () => ev(() => Object.values(A.quest('cards').have || A.quest('cards').own || {}).length);
      await go('daube', 11 * 60);
      await talk('gd_h_daube');
      await tap('Have your picture painted');
      await tap('Heroic');
      await page.locator('#ha-show button').click();
      await look('gdh:mine');
      check(
        /nose-print/.test(await page.locator('#ha-show').innerText()),
        'his picture is on the wall, for nothing'
      );
      await page.locator('#ha-show button').click();
      await go('tansy', 11 * 60);
      await talk('gd_h_tansy');
      await tap('let go of the ropes');
      await tap('Yes! Let go!');
      await tap('Look out');
      await page.waitForTimeout(700);
      await page.locator('#ha-flight button').click();
      await page.waitForFunction(() => A.dialogOpen());
      check(await ev(() => Q().tansy === 'up'), 'the flying house');
      await shut();
      await go('sprake', 11 * 60);
      await look('gdh:bird');
      await tap('"Biscuit"');
      await tap('Leave it');
      check(true, 'the parrot talks to him');
      await go('lodging', 11 * 60);
      await talk('gd_h_noll');
      await tap('Have a treasure map');
      await shut();
      await town();
      await look('dq:gs_right');
      check(await ev(() => Q().map === 2), 'his treasure is where it should be');
      await shut();
      await ev(() => (BlindAuction.play._fast = 0.3));
      await go('gavell', 11 * 60);
      await talk('gd_h_gavell');
      await tap('Take a seat');
      const p0 = await purse();
      await sale();
      await page.waitForTimeout(300);
      check((await purse()) >= p0, 'the sale costs him nothing (' + (await has()) + ' cards)');
    }
    const real = errs.filter(e => !/status of 404/.test(e.m)),
      lost = [...missing].filter(f => !/\/(am_|hm_|gd_)/.test(f)); // art still to come
    if (real.length) console.log('errors:', JSON.stringify(real, null, 1));
    if (lost.length) console.log('missing:', lost);
    await b.close();
    process.exit(bad.length || real.length || lost.length ? 1 : 0);
  })();
