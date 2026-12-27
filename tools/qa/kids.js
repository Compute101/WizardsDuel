// QA: the little explorer (a profile under 8): node tools/qa/kids.js [phone] [cards | over | screens | city]
//   (no part named: all four at once, in a browser each)
//   the trading cards (first pack, album, shop, a swap, a whole Card Clash), every mini game opened from 🎮 and
//   closed again, talking to people, and Corvanthe: its outer ring in the gentler shape, a little Echo beaten, a
//   house. Fails on any page error or missing file. Screenshots (kids_*.png) go to QA_OUT/shots.
const { launch, OUT } = require('./serve');
const path = require('path');
const args = process.argv.slice(2),
  phone = args.includes('phone'),
  PARTS = ['cards', 'over', 'screens', 'city'],
  part = PARTS.find(p => args.includes(p));
if (!part) {
  const { spawn } = require('child_process');
  let fail = 0,
    left = PARTS.length;
  PARTS.forEach(p => {
    const c = spawn(process.execPath, [__filename, ...args, p]);
    let out = '';
    c.stdout.on('data', d => (out += d));
    c.stderr.on('data', d => (out += d));
    c.on('close', code => {
      console.log(`── ${p} ──\n${out}`);
      if (code) fail = 1;
      if (!--left) process.exit(fail);
    });
  });
} else
  (async () => {
    const { b, page, errs, missing } = await launch();
    page.setDefaultTimeout(8000);
    if (phone) await page.setViewportSize({ width: 390, height: 780 });
    const bad = [],
      tunes = []; // Corvanthe's music and the fights', as they're asked for
    page.on('request', r => /audio\/(corvanthe\/|battle_theme)/.test(r.url()) && tunes.push(r.url()));
    let at = '';
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `kids_${phone ? 'p_' : ''}${n}.png`) });
    let doing = part; // which part the steps that follow belong to
    const step = async (name, fn) => {
      if (doing !== part) return;
      at = name;
      const t = Date.now();
      try {
        await fn();
        console.log(`✓ ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
      } catch (e) {
        bad.push(name);
        console.log(`✗ ${name}: ${e.message.split('\n')[0]}`);
        await shot('failed_' + bad.length);
      }
    };
    const calm = () => page.waitForFunction(() => Explore._folk().calm());
    const menu = async name => {
      await calm();
      await page.click('#ex-games');
      if (name) await page.locator('.kg-tile', { hasText: name }).click();
    };
    const screen = async (name, id, close, wait = 700) => {
      await menu(name);
      await page.waitForSelector(id);
      await page.waitForTimeout(wait);
      await shot(name.replace(/\W/g, ''));
      await close();
      await calm();
    };
    await step('a new game', async () => {
      await page.goto('http://wd.local/');
      await page.waitForFunction(() => window.Explore && window.ExploreKids);
      await page.evaluate(() =>
        Profiles.setActive(Profiles.create('Pip', new Date().getFullYear() - 5, 1).profile.id)
      );
      await page.evaluate(() => Explore.open({ random: true }));
      await calm();
      if (!(await page.evaluate(() => Explore.kid()))) throw new Error('not a little explorer');
      await shot('start');
    });
    doing = 'cards';
    await step('the first cards and the album', async () => {
      await page.click('#ex-cards');
      await page.click('.cd-pack');
      await shot('pack');
      await page.locator('.cd-back').first().click();
      await page.click('[data-a=all]');
      await shot('opened');
      await page.click('[data-a=next]');
      await shot('album');
      await page.locator('.cd-grid .cd:not(.cd-lost)').first().click();
      await page.waitForTimeout(400);
      await shot('look');
      await page.click('.cd-look');
      await page.click('.cd-x');
      await calm();
    });
    const say = async (role, choice) => {
      await page.evaluate(r => Explore._talk({ role: r, x: 0, y: 0 }), role);
      await page.waitForTimeout(150);
      await shot('talk');
      // a long list of choices comes in pages
      for (let i = 0; i < 4 && !(await page.locator('.ex-choice button', { hasText: choice }).count()); i++)
        await page.keyboard.press('e');
      await page.locator('.ex-choice button', { hasText: choice }).click();
    };
    await step('the shop: spill sold, packs bought', async () => {
      await page.evaluate(() => Explore._folk().addSpill('fire', 3));
      await say('dealer', 'Card shop');
      await page.click('[data-a=sell]');
      await page.click('[data-a=buy]');
      await page.click('[data-a=buy]');
      await shot('shop');
      const n = await page.evaluate(() => Explore._folk().quest('cards').packs);
      if (n < 2) throw new Error('packs: ' + n);
      await page.click('[data-a=open]');
      await page.click('.cd-pack');
      await page.click('[data-a=all]');
      await page.click('.cd-x');
      await calm();
    });
    await step('a swap', async () => {
      await say('tutor', 'Swap');
      // the cheapest of theirs, for whatever it takes
      const got = await page.evaluate(() => {
        const theirs = [...document.querySelectorAll('[data-a=get]')].map(x => x.dataset.c);
        return theirs.sort((a, b) => Cards.worth(a) - Cards.worth(b))[0];
      });
      await page.locator(`[data-a=get][data-c="${got}"]`).click();
      for (let i = 0; i < 3 && (await page.locator('[data-a=swap]').isDisabled()); i++)
        await page.locator('[data-a=give]:not(.cd-on)').last().click();
      await shot('trade');
      await page.click('[data-a=swap]');
      await page.click('.cd-look');
      if (!(await page.evaluate(k => Explore._folk().quest('cards').own[k], got))) throw new Error('no card');
      await page.click('.cd-x');
      await calm();
    });
    await step('Card Clash', async () => {
      await say('porter', 'Play cards');
      for (let i = 0; i < 5; i++) {
        await page.locator('[data-a=lay]').first().click();
        if (!i) await shot('clash');
        await page.click('[data-a=next]');
        if (!i) await shot('clash2');
      }
      await page.waitForTimeout(300);
      await shot('clash_end');
      await page.click('.cd-x');
      await calm();
    });
    await step('the games menu', async () => {
      await menu();
      await page.waitForTimeout(500);
      await shot('menu');
      await page.click('.cd-x');
    });
    doing = 'over';
    const x = sel => () => page.click(sel);
    for (const [name, id, close] of [
      ['Pot the Winks', '.jr-winks', x('.jr-winks [data-a=leave]')],
      ['Race to the Inn', '.jr-race', x('.jr-race [data-a=leave]')],
      ['Bones', '.bn-wrap', x('.bn-wrap [data-a=leave]')]
    ])
      await step(name, () =>
        screen(name, id, async () => {
          await close();
          await page.waitForTimeout(200);
          await page.click('.cd-x').catch(() => {}); // the menu again
        })
      );
    await step('Winks at the Pub', async () => {
      await menu('Winks at the Pub');
      await page.locator('.pub-card').first().click();
      await page.waitForTimeout(300);
      await shot('pub');
      await page.click('.pub-quit');
      await page.waitForTimeout(500);
      await shot('pub_end');
      await page.evaluate(() => {
        const d = [...document.querySelectorAll('.pub-wrap button')].pop();
        if (d) d.click();
      });
      await page.click('.cd-x');
      await calm();
    });
    await step('Glyph Quiz', async () => {
      await menu('Glyph Quiz');
      await page.waitForTimeout(800);
      await shot('quiz');
      const btns = await page.locator('.st-wrap button').allTextContents();
      await page
        .locator('.st-wrap button', { hasText: /leave|not now|close|later|✕/i })
        .first()
        .click();
      await page.waitForTimeout(400);
      await page.click('.cd-x').catch(() => {});
      void btns;
      await calm();
    });
    await step('a spell', async () => {
      await menu('Cast a Spell');
      await page.locator('.kg-tile', { hasText: 'Ice' }).click();
      await page.waitForSelector('#puzzle-screen.active');
      await page.waitForTimeout(1500);
      await shot('spell');
      await page.waitForFunction(() => Explore._folk().calm(), null, { timeout: 30000 });
    });
    const fight = async name => {
      await page.waitForFunction(() => document.querySelector('#battle-screen.active'));
      await page.waitForTimeout(800);
      await shot(name);
      // win it at once
      await page.evaluate(() => {
        const f = exploreFight;
        exploreFight = null;
        document.getElementById('battle-screen').classList.remove('active');
        gameEnded = true;
        f.onEnd(true, 30, []);
      });
      await calm();
    };
    await step('boxing', async () => {
      await menu('Boxing');
      await page.locator('.kg-tile').first().click();
      await fight('boxing');
    });
    await step('a wizard duel', async () => {
      await menu('Wizard Duel');
      await page.waitForTimeout(300);
      await shot('duel_pick');
      await page.locator('.kg-tile').nth(3).click();
      const hp = page.evaluate(() => 0);
      await fight('duel');
      await hp;
    });
    await step('Potion Bench', async () => {
      await menu('Potion Bench');
      await page.locator('.kg-tile').first().click();
      await page.waitForTimeout(1200);
      await shot('bench');
      await page.click('#lb-x');
      await page.click('#lb-x'); // sure?
      await page.click('#lb-done', { timeout: 1500 }).catch(() => {});
      await calm();
    });
    doing = 'screens';
    await step('The Winks Table', () =>
      screen('The Winks Table', '#wk-screen.active', () => page.evaluate(() => WinksTable.close()), 1500)
    );
    await step('Star Knights', () =>
      screen('Star Knights', '#cc-screen.active', () => page.evaluate(() => Catacomb.close()), 1000)
    );
    await step('The Arena', () =>
      screen('The Arena', '#arena-overlay', async () => {
        if (await page.locator('[data-newcard]').count()) throw new Error('the betting book shows');
        await page.evaluate(() => document.querySelector('#arena-overlay [data-close]').click());
      })
    );
    await step('Run the Narrows', () =>
      screen('Run the Narrows', '#sl-screen.active', () => page.evaluate(() => Sailing.close()), 1200)
    );
    await step('The Moriquende', () =>
      screen('The Moriquende', '#fr-screen.active', () => page.evaluate(() => Forest.close()), 1500)
    );
    await step('Stoneheart Delve', () =>
      screen('Stoneheart Delve', '#mn-screen.active', () => page.evaluate(() => Mine.close()), 1500)
    );
    doing = 'city';
    await step('King Badgers', async () => {
      await menu('King Badgers');
      await page.waitForFunction(() => Explore._mapId() === 'anvilmoot');
      await calm();
      await say('am_badgermaster', 'badgers');
      await page.waitForTimeout(200);
      await shot('badgers');
      await page.evaluate(() => [...document.querySelectorAll('.ex-choice button')].pop().click());
      await calm();
    });
    await step('Corvanthe', async () => {
      await menu('Fight the Echoes');
      await page.waitForFunction(() => Explore._mapId() === 'cindergate');
      await calm();
      await page.waitForTimeout(600);
      await shot('corvanthe');
      await page.evaluate(() => Explore._touchEcho());
      await page.waitForFunction(() => FieldBattle.active());
      // the AI plays you: set before the first pick is asked for
      await page.evaluate(() => {
        FieldBattle._speed(6);
        FieldBattle._auto();
      });
      await page.waitForTimeout(1200);
      await shot('echo');
      await page.waitForFunction(() => FieldBattle._state().phase === 'end', null, { timeout: 40000 });
      await page.locator('#fb-panel [data-b]').last().click();
      await page.waitForFunction(() => !FieldBattle.active());
      await page.waitForTimeout(500);
      await shot('echo_won');
      await calm();
      const spill = await page.evaluate(() => Explore._folk().spillTotal());
      if (!spill) throw new Error('no spill from the Echo');
    });
    for (const m of ['gloamside', 'drowned_quarter', 'spirewatch', 'frostmarket'])
      await step(m, async () => {
        await page.evaluate(m => Explore.enterMap(m, 'west'), m);
        await calm();
        await page.waitForTimeout(500);
        await shot(m);
      });
    await step('houses, with nobody to fight', async () => {
      const n = await page.evaluate(() => Explore._doors().length);
      if (!n) throw new Error('no doors');
      for (let i = 0; i < Math.min(8, n); i++) {
        await page.evaluate(i => Explore._enterDoor(Explore._doors()[i]), i);
        await page.waitForFunction(() => /^room:/.test(Explore._mapId()));
        await calm();
        if (i < 2) await shot('room' + i);
        if (await page.evaluate(() => Explore._actors().length)) throw new Error('foes in a house');
        await page.evaluate(() => Explore.enterMap('frostmarket', 'west'));
        await calm();
      }
    });
    await step('his own music there', async () => {
      const real = tunes.filter(u => !u.includes('/junior/'));
      if (real.length || !tunes.length) throw new Error('played ' + (real[0] || 'nothing'));
      if (!tunes.some(u => /junior\/battle/.test(u))) throw new Error('no fight music');
      // a grown-up on the same device still has the real battle theme
      const grown = await page.evaluate(() => {
        const me = Profiles.activeId ? Profiles.activeId() : Profiles.active().id;
        Profiles.setActive(Profiles.create('Gran', 1960, 1).profile.id);
        const src = battleMusicSrc();
        Profiles.setActive(me);
        return src;
      });
      if (!/audio\/battle_theme/.test(grown)) throw new Error('a grown-up got ' + grown);
    });
    await step('the inner ring stays shut', async () => {
      await page.evaluate(() => Explore.enterMap('necropolis', 'arch'));
      if ((await page.evaluate(() => Explore._mapId())) === 'necropolis') throw new Error('went in');
    });
    await b.close();
    // the Ossuary Crusade's own art isn't in yet: it asks for each file, and each miss is a console error too
    const lost = [...missing].filter(f => !/catacomb|\/cc_|\/am_(walk|varg|runesmith)/.test(f)),
      real = lost.length < missing.size ? errs.filter(e => !/status of 404/.test(e.m)) : errs;
    real.forEach(e => console.log(`✗ ${e.t}: ${e.m}${e.s ? '\n    ' + e.s : ''}`));
    lost.forEach(f => console.log('✗ missing file: ' + f));
    const ok = !bad.length && !real.length && !lost.length;
    console.log(ok ? 'PASS' : 'FAIL');
    process.exit(ok ? 0 : 1);
  })();
