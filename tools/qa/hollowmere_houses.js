// QA: Hollowmere's houses: node tools/qa/hollowmere_houses.js [rooms | stories | more | kid] [phone]
//   (no part named: all at once, in a browser each)
//   rooms: the nine and the chapel entered by their own doors, by day and after dark, everything in them reachable, a
//   screenshot each; the tavern and the ruined bank still open as they did; the market shut at dusk
//   stories: the crew and their widows (all three ends), the Book, the pies, the bed by the wall, the lamps' letter
//   more: the song, the last pass on the bridge, the tenant's rent, the sheet, the charms, the pot, being caught
//   kid: what a little explorer can do there
// Fails on any page error, missing file or unmet check. Screenshots (hm_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const PARTS = ['rooms', 'stories', 'more', 'kid'],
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
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `hm_${phone ? 'p_' : ''}${n}.png`) });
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
      window.Q = () => HollowmereHouses._q(A);
      if (!A.kid()) Explore.knowAll();
      A.addMoney(2400);
      window.casts = true;
      A.practise = () => Promise.resolve(casts); // the minigame has its own tests
    });
    const town = async () => {
      if (await ev(() => Explore._mapId() !== 'hollowmere')) await ev(() => Explore.enterMap('hollowmere'));
      await calm('hollowmere');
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
      await calm('room:hollowmere#h_' + h);
    };
    const talk = r =>
      ev(r => {
        const n = { role: r, x: 0, y: 0 };
        void (A.kid() ? ExploreKids.talk(n, HollowmereHouses.title(n), A) : ExploreFolk.talk(n, A));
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
    const near = async (h, clock, role, first) => {
      await go(h, clock);
      await talk(role);
      if (first) await tap(first);
    };
    const nextDay = () => ev(() => A.passTime(24 * 60)).then(() => ev(() => A.sleep('bed')));
    const has = async (re, what) => check(re.test(await text()), what);
    // a story that opens by itself once you're in
    const opens = (re, what) =>
      page
        .waitForFunction(
          r => A.dialogOpen() && new RegExp(r).test(document.querySelector('.ex-say').innerText),
          re.source
        )
        .then(() => check(true, what));
    const answer = { strike: 'Ward', ward: 'Unbind', unbind: 'Strike' }; // what beats each
    const kindOf = line =>
      ev(l => {
        const d = Dialogue.book('hollowmere-houses');
        return ['strike', 'ward', 'unbind'].find(k => d.list('lit.' + k + '-lines').includes(l));
      }, line);
    if (part === 'rooms') {
      await town();
      const d = await ev(() => ({
        homes: Object.keys(HollowmereHouses.HOUSES),
        doors: TownHouses.doors(A, Explore._objs()).map(d => d.spec.home),
        fixed: Explore._doors().map(d => d.spec && d.spec.fixed),
        plain: Explore._doors().filter(d => d.spec && !d.spec.home && d.spec.fixed !== 'inn' && d.x < 28 * 64)
          .length,
        east: Explore._doors().filter(d => d.x > 31 * 64).length,
        twice: Explore._doors().length - new Set(Explore._doors().map(d => d.x + ',' + d.y)).size
      }));
      check(
        d.homes.length === 11 && d.homes.every(h => d.doors.includes(h)),
        `every house has a door (${d.doors.length})`
      );
      check(!d.twice, 'no front has two doors');
      check(!d.plain, 'no made-up room is left on the west bank');
      check(
        d.fixed.includes('inn') && d.east > 8,
        `the Drowned Crow and the far bank (${d.east} doors) are as they were`
      );
      const about = () =>
        ev(() =>
          ['hm_pies', 'hm_carter', 'hm_smith', 'hm_tin', 'hm_furs', 'hm_fish', 'hm_factor'].filter(r =>
            A.npcPos(r)
          )
        );
      await ev(() => A.setClock(12 * 60));
      check((await about()).length === 7, 'the market is open by day');
      await ev(() => A.setClock(21 * 60));
      check((await about()).join() === 'hm_factor', 'and shut after dark, but for Master Orme');
      for (const h of d.homes)
        for (const [t, clock] of [
          ['day', 13 * 60],
          ['eve', 20.5 * 60]
        ]) {
          await go(h, clock);
          await page.waitForTimeout(250);
          const r = await ev(() => ({
            far: Explore._reach(),
            who: A.room().npcs.filter(n => !ExploreFolk.absent(n, A)).length,
            things: Explore._objs().filter(o => o.lore).length
          }));
          check(
            (r.who > 0 || t === 'day' || h === 'smithy') && r.things > 3,
            `${h}, ${t}: ${r.who} in, ${r.things} things to look at, ${JSON.stringify(r.far)}`
          );
          await shot(h + '_' + t);
        }
      // Torvi's own talk, wherever he is
      await near('north', 21 * 60, 'hm_h_torvi');
      await tap('Ask about the holds');
      await shut();
    }
    if (part === 'stories') {
      // the crew
      await near('chapel', 11 * 60, 'hm_h_simmon');
      await tap('Did Gabe');
      await has(/climb over me/, 'the crew never signed the Book');
      await shut();
      await near('widows', 11 * 60, 'hm_h_dulcie');
      await has(/best of men/, 'the widows');
      await shut();
      await near('crew', 11 * 60, 'hm_h_cobb');
      await has(/nobody here/, 'there is nobody here');
      await tap('Hello, nobody');
      await shot('crew');
      await tap('▸');
      await tap('Why not just');
      await shut();
      check(await ev(() => TownHouses.journal(A).includes('Gabe')), 'the journal has them');
      await near('widows', 11 * 60, 'hm_h_winnie', 'About your husband');
      await shot('widows');
      await tap('And the money');
      await shut();
      const was = await ev(() => JSON.stringify(Q()));
      const back = () =>
        ev(w => (Object.keys(Q()).forEach(k => delete Q()[k]), Object.assign(Q(), JSON.parse(w))), was);
      // one end: tell them
      let p = await purse();
      await near('crew', 11 * 60, 'hm_h_gabe', 'Your wives know');
      check((await purse()) === p + 60 && (await ev(() => Q().how === 'told')), 'told: they go home');
      await shut();
      await go('widows', 11 * 60);
      check(await ev(() => A.room().npcs.some(n => n.role === 'hm_h_gabe')), 'Gabe is home');
      await look('hmh:shelfUp');
      await shot('shelf_up');
      await shut();
      // the other two: lessons good and bad
      for (const [how, as] of [
        ['heroes', ['Ash and embers', 'like thread', 'It boils']],
        ['bird', ['Snow', 'It bleeds', 'It boils']]
      ]) {
        await back();
        await near('crew', 11 * 60, 'hm_h_gabe', 'I can teach you');
        for (const a of as) await tap(a);
        await shut();
        await go('widows', 14 * 60); // the same day (the clock only runs forward)
        await page.waitForTimeout(900);
        check(!(await ev(() => A.dialogOpen())), 'not until tomorrow');
        await nextDay();
        p = await purse();
        await go('widows', 11 * 60);
        await opens(/in there/, 'the return: ' + how);
        await shot('return_' + how);
        check(
          (await purse()) === p + 120 && (await ev(h => Q().how === h, how)),
          how + ' pays ten shillings'
        );
        await shut();
      }
      await town();
      await look('notices');
      await has(/FOUND/, 'the Market Board knows');
      await shut();
      // the Book, and a pie
      await near('chapel', 11 * 60, 'hm_h_simmon', 'Sign the Book');
      await shut();
      await look('hmh:book');
      await has(/Yours is the last/, 'you are in the Book');
      await shut();
      await near('shelf', 20 * 60, 'hm_h_bessie');
      await has(/That one's yours/, 'and on the shelf');
      await shut();
      await shot('pies');
      await ev(() => Explore.enterMap('cindergate'));
      await calm('cindergate');
      check(await ev(() => Q().book === 'out'), 'in through the Wardgate');
      const pots = await ev(() => A.potions());
      await near('chapel', 11 * 60, 'hm_h_simmon');
      await has(/Nobody ever comes/, 'and out again');
      await shot('ticked');
      check((await ev(() => A.potions())) === pots + 1, 'with the red bottle');
      await shut();
      await near('shelf', 20 * 60, 'hm_h_bessie', 'Eat your pie');
      check(await ev(() => !Q().pieDue), 'your pie');
      await shut();
      // the bed by the wall
      await near('beds', 16 * 60, 'hm_h_lettice', "Who's got the bed");
      await tap('Come in early');
      await shut();
      await look('hmh:pillow');
      await shot('pillow');
      await shut();
      await near('beds', 20 * 60, 'hm_h_dunnock', 'Who has the bed');
      await tap('Stay late');
      await shut();
      check(await ev(() => Q().beds === 'asked'), 'both asked');
      await nextDay();
      await go('beds', 11 * 60);
      await opens(/has got a beard/, 'they meet');
      await shut();
      await shot('beds_met');
      check(
        await ev(() => A.room().npcs.filter(n => !ExploreFolk.absent(n, A)).length >= 1),
        'and somebody is in'
      );
      // the lamps across the river
      await near('beds', 16 * 60, 'hm_h_lettice', 'Who lights the lamps');
      check(!/I've met him/.test(await text()), 'she wonders who');
      await shut();
      await ev(() => HollowmereHouses.lampsAsked(A));
      await near('beds', 16 * 60, 'hm_h_lettice', 'Who lights the lamps');
      await tap("I've met him");
      await shut();
      await ev(() => HollowmereHouses.extra('lamplighter', A)[0].fn());
      await has(/third one from the crane/, 'the Lamplighter reads it');
      await shut();
      await near('beds', 16 * 60, 'hm_h_lettice');
      await has(/DOES stick/, 'and his answer');
      await shut();
    }
    if (part === 'more') {
      // the song: win it by listening
      await near('lit', 20 * 60, 'hm_h_philippa', 'What beats what');
      await shut();
      const fair = await ev(() => {
        for (let i = 0; i < 500; i++) {
          const v = HollowmereHouses._verse();
          if (new Set(v.map(x => x.line)).size !== 4 || new Set(v.map(x => x.k)).size !== 3) return false;
        }
        return true;
      });
      check(fair, 'every verse has a strike, a ward and an unbinding, and no line twice');
      await ev(() => (A.diff = () => 'normal'));
      await talk('hm_h_philippa');
      await tap('Sing it, then');
      await shot('verse');
      const song = (await text()).split('\n').map(l => l.trim());
      const lines = [];
      for (const l of song) if (await kindOf(l)) lines.push(l);
      check(lines.length === 4, 'four lines');
      await tap('▸');
      let p = await purse();
      for (const l of lines) await tap(answer[await kindOf(l)]);
      check((await purse()) === p + 60, 'four of four, and five shillings');
      await tap('▸');
      await shot('glove');
      await tap("I'll finish it");
      await page.waitForFunction(() => A.dialogOpen() && Q().duel === 'glove');
      await shut();
      await talk('hm_h_philippa');
      await tap('Sing it, then');
      await has(/Once a day/, 'once a day');
      await shut();
      // the last pass
      await town();
      await ev(() => A.setClock(12 * 60));
      await look('bridgeBanner');
      check(!(await ev(() => A.dialogOpen())), 'not by day');
      await ev(() => (A.setClock(22 * 60), (ExploreCutscene.speed = 4)));
      await look('bridgeBanner');
      await tap('Lay the glove');
      await page.waitForTimeout(1700);
      await ev(() => (ExploreCutscene.speed = 1));
      await page.waitForTimeout(700);
      await shot('bridge');
      await ev(() => (ExploreCutscene.speed = 6));
      await page.waitForFunction(() => A.dialogOpen(), null, { timeout: 40000 });
      const sung = /"([^"]+)"/.exec((await text()).split('sing:')[1])[1];
      await tap(answer[await kindOf(sung)]);
      await page.waitForTimeout(700);
      await shot('bridge_won');
      await calm('hollowmere');
      check(await ev(() => Q().duel === 'won'), 'the last pass is yours');
      p = await purse();
      await near('lit', 22 * 60, 'hm_h_philippa');
      await has(/To me/, 'she saw it');
      check((await purse()) === p + 240, 'and the midsummer purse');
      await shut();
      // a house in Corvanthe
      await near('deeds', 11 * 60, 'hm_h_tuck', 'Where is it');
      await tap('Buy a house');
      await shut();
      await talk('hm_h_tuck');
      await has(/Early days/, 'no rent yet');
      await shut();
      for (let i = 0; i < 5; i++) {
        await ev(() => (Q().deed.at -= 3 * 24 * 60));
        const s0 = await ev(() => A.spillOf('fire'));
        await talk('hm_h_tuck');
        if (!i) await shot('rent');
        await tap('Open it');
        const got = (await ev(() => A.spillOf('fire'))) - s0;
        if (got !== (i === 4 ? 3 : 1)) check(false, 'rent ' + i + ' was ' + got);
        await shut();
      }
      await talk('hm_h_tuck');
      await has(/hats/, 'five rents, and hats');
      await shut();
      // the sheet: play it as she says to
      await near('school', 11 * 60, 'hm_h_cutler', 'Any advice');
      await shut();
      let won = 0;
      for (let g = 0; g < 14 && !won; g++) {
        await talk('hm_h_cutler');
        await tap('Have a go');
        for (let i = 0; i < 9; i++) {
          const t = await text();
          if (/prod the sheet/.test(t)) won = 1;
          if (!/to go\)/.test(t)) break;
          await tap(/humming\. It/.test(t) ? 'Creep a pace' : 'Stand quite still');
          if (/prod the sheet/.test(await text())) won = 1;
        }
        if (won) await shot('sheet');
        await shut();
      }
      check(won, 'you can get to Barnaby');
      const odds = await ev(() => {
        // creep when he hums, stand still when he doesn't; run when he hums; always creep
        const C = HollowmereHouses.CREEP,
          go = f => {
            let w = 0;
            for (let i = 0; i < 20000; i++) {
              let left = C.paces,
                noisy = false,
                dead = false;
              for (let g = 0; g < C.goes && left > 0 && !dead; g++) {
                const q = Math.random() < (noisy ? 0.75 : C.quiet),
                  how = f(q, left, C.goes - g);
                if (how !== 'freeze' && Math.random() < (q ? C.stop : C.hum[how])) dead = true;
                left -= { creep: 1, run: 2, freeze: 0 }[how];
                noisy = how === 'run';
              }
              if (!dead && left <= 0) w++;
            }
            return Math.round(w / 200);
          };
        return {
          careful: go(q => (q ? 'freeze' : 'creep')),
          clever: go((q, l, g) => (q ? 'freeze' : l > g - 1 || l === 2 ? 'run' : 'creep')),
          rash: go(() => 'run'),
          deaf: go(() => 'creep')
        };
      });
      console.log('  the sheet, won in 100: ' + JSON.stringify(odds));
      check(odds.clever > 35 && odds.deaf < 20 && odds.rash < 20, 'listening pays');
      // the charms
      const ok = await ev(() => {
        const real = new Set(Object.values(A.glyphSets).map(w => w.join()));
        for (let i = 0; i < 3000; i++) {
          const t = HollowmereHouses._tray(A.glyphSets);
          if (t.length !== 4 || t.filter(c => real.has(c.w.join())).length !== 1) return false;
          if (new Set(t.map(c => c.w.join())).size !== 4) return false;
        }
        return true;
      });
      check(ok, 'exactly one charm is ever real');
      await near('charms', 11 * 60, 'hm_h_zenobia', 'How would I know');
      await shut();
      await talk('hm_h_zenobia');
      await tap('Look at the tray');
      await shot('tray');
      await tap('Look at the chart');
      await shot('chart');
      await tap('Look at the tray');
      p = await purse();
      await tap(
        await ev(() =>
          Q()
            .tray.find(c => c.el)
            .w.map(i => A.glyphs[i])
            .join(' ')
        )
      );
      check((await purse()) === p + 60, 'the real one');
      await shut();
      await talk('hm_h_zenobia');
      await tap('Look at the tray');
      await has(/lot for today/, 'one tray a day');
      await shut();
      // the pot
      await go('north', 12 * 60);
      await look('hmh:pot');
      await has(/scrubbed on one side/, 'nobody cooking by day');
      await shut();
      await go('north', 21 * 60);
      await look('hmh:pot');
      await tap('Smoked eel');
      await tap('Seal fat');
      await has(/Like home/, 'seal fat and eel');
      await shut();
      await nextDay();
      await go('north', 21 * 60);
      await look('hmh:pot');
      await tap('Ale');
      await tap('Smoked eel');
      await has(/halfway/, 'ale and eel');
      await shot('pot');
      await shut();
      // caught
      await go('school', 11 * 60);
      await ev(() => ((Math._r = Math.random), (Math.random = () => 0)));
      await look('hmh:potion');
      await tap('Take it');
      await has(/rob the dead/, 'caught');
      await tap('Put it back');
      await shut();
      await ev(() => (Math.random = Math._r));
      await ev(() => (Q().unseen = [9, 9, 9]));
      await town();
      await settled();
      await has(/I weigh things/, 'the Market Reeve comes about it');
      await tap('Pay the');
      await shut();
    }
    if (part === 'kid') {
      await go('school', 11 * 60);
      for (let g = 0, won = 0; !won && g < 6; g++) {
        await kidTap('hm_h_cutler', 'Creep up');
        for (let i = 0; i < 40; i++) {
          const t = await text();
          if (/Got him/.test(t)) won = 1;
          if (!/to go\)/.test(t)) break;
          await tap(/humming\. It/.test(t) ? 'Creep a pace' : 'Stand quite still');
        }
        if (/Got him/.test(await text())) won = 1;
        if (won) check(true, 'he gets the ghost');
        else check(false, 'the ghost got him');
        await shot('sheet');
        await shut();
      }
      await go('charms', 11 * 60);
      await kidTap('hm_h_squib', 'Can I see');
      for (const g of ['☽', '✸', 'Ψ', '∞']) await tap(g);
      await has(/You got them all/, 'he finds every sign');
      await shut();
      await go('lit', 11 * 60);
      await kidTap('hm_h_philippa', 'pretend duel');
      for (let i = 0; i < 4; i++) {
        const l = [...(await text()).matchAll(/"([^"]+)"/g)].map(m => m[1]);
        let k = null;
        for (const x of l) k = (await kindOf(x)) || k;
        await tap(answer[k]);
      }
      await has(/Four of four/, 'he hears every line');
      await shut();
      await go('chapel', 11 * 60);
      await kidTap('hm_h_simmon', 'Write my name');
      await shut();
      await ev(() => Explore.enterMap('cindergate'));
      await calm('cindergate');
      await go('chapel', 11 * 60);
      await kidTap('hm_h_simmon', "I'm back");
      await has(/biggest tick/, 'he went in, and came out');
      await shut();
      await go('crew', 11 * 60);
      await kidTap('hm_h_tom', 'Boo!');
      await has(/hiding/, 'boo');
      await shut();
      await go('north', 21 * 60);
      await kidTap('hm_h_hrafna', 'Help with the cooking');
      await tap('Ale');
      await tap('Smoked eel');
      await shut();
      check(await ev(() => Q().pot === 'good'), 'and he can cook');
    }
    const real = errs.filter(e => !/status of 404/.test(e.m)),
      lost = [...missing].filter(f => !/\/(am_|hm_|gd_|wr_h_)/.test(f)); // art still to come
    if (real.length) console.log('errors:', JSON.stringify(real, null, 1));
    if (lost.length) console.log('missing:', lost);
    await b.close();
    process.exit(bad.length || real.length || lost.length ? 1 : 0);
  })();
