// QA: the Counting House (js/counting_house.js): node tools/qa/counting_house.js [play|cards|sims] [phone]
//   play: from the Test menu, with real taps: the first morning, hiring, a round, the board, the market, the yard,
//     and a season and a half of tides, every card that comes up answered; then the save read back
//   cards: each card that's hard to meet by chance: the bell, a death, found, the postcard, going broke, the
//     season's end, every gull; and everybody's card
//   sims (no browser): the three owners against their targets, and a thousand logs with no {word} left in them
// Fails on a page error, a missing file, an unfilled {word} or an unmet check. Screenshots go to QA_OUT/shots.
const path = require('path'),
  fs = require('fs');
const PARTS = ['play', 'cards', 'sims'],
  part = PARTS.find(p => process.argv.includes(p)),
  phone = process.argv.includes('phone');
const bad = [];
const check = (ok, what) => {
  console.log((ok ? '✓ ' : '✗ ') + what);
  if (!ok) bad.push(what);
};
const done = () => {
  console.log(bad.length ? bad.length + ' failed' : 'all well');
  process.exit(bad.length ? 1 : 0);
};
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
} else if (part === 'sims') sims();
else
  (async () => {
    const { launch, boot, OUT } = require('./serve');
    const { b, page, errs, missing } = await launch(
      phone ? { viewport: { width: 390, height: 780 }, ctx: { hasTouch: true } } : {}
    );
    page.setDefaultTimeout(15000);
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `ch_${phone ? 'p_' : ''}${n}.png`) });
    await boot(page);
    const ev = (f, a) => page.evaluate(f, a);
    await ev(() => localStorage.setItem('wd-counting-house-music', '0'));
    await page.waitForFunction(() => window.CountingHouse);
    const tap = sel => page.locator(sel).first().click();
    const text = () => ev(() => document.getElementById('ch-screen').innerText);
    const card = () => ev(() => !document.getElementById('ch-modal').hidden);
    const seen = new Set();
    const clean = async where => {
      const t = await text(),
        m = t.match(/\{\w+\}|undefined|NaN|\[freeports/);
      if (m) check(false, `${where}: "${m[0]}" in ${t.slice(Math.max(0, m.index - 60), m.index + 40)}`);
      const wide = await ev(() => {
        const p = document.getElementById('ch-panel');
        return p.scrollWidth - p.clientWidth;
      });
      if (wide > 1) check(false, `${where}: the panel is ${wide}px too wide`);
    };
    // answer whatever's up till nothing is
    const answer = async (wait = 0) => {
      for (let i = 0; i < 40; i++) {
        await page.waitForTimeout(wait);
        if (!(await card())) return;
        await clean('a card');
        const bs = page.locator('#ch-card .ch-btns button');
        if (!(await bs.count())) {
          await page.waitForTimeout(400); // the bell, still ringing
          i -= 0.8;
          continue;
        }
        const h = (await ev(() => document.getElementById('ch-card').innerText.slice(0, 24))).trim();
        if (!seen.has(h)) seen.add(h);
        await bs.first().click();
      }
      check(false, 'a card that never closes');
    };
    if (part === 'play') {
      await ev(() => document.getElementById('btn-counting').click());
      await page.waitForFunction(() => document.querySelector('#ch-card .ch-btns button'));
      await shot('open');
      check(/Second Thoughts/.test(await text()), 'Dorrit says good morning');
      await answer();
      await shot('ships');
      // take a job, hire a cook and hands, ask Dorrit
      await tap('[data-tab=board]');
      await shot('board');
      await tap('[data-do=job]');
      // somebody off the big ships wants a passage: hear them, and say yes
      await tap('[data-do=pax]');
      await clean('a traveller');
      await shot('traveller');
      await tap('#ch-card [data-do=book]');
      check(await ev(() => CountingHouse._state().booked.length === 1), 'a traveller is promised a passage');
      await shot('board_taken');
      const pax = await ev(() => CountingHouse._state().booked[0].to);
      await tap('[data-tab=crew]');
      await shot('crew');
      for (const trade of ['cook', 'carpenter', 'hand']) {
        const id = await ev(t => {
          const S = CountingHouse._state();
          return S.muster.find(x => S.people[x].trade === t);
        }, trade);
        if (!id) continue;
        await tap(`.ch-person[data-id=${id}]`);
        if (trade === 'cook') await shot('person');
        await clean('a person');
        await tap('[data-do=hire]');
      }
      check(
        (await ev(() => CountingHouse._state().ships[0].crew.length)) >= 4,
        'hired a cook and somebody to help'
      );
      await tap('[data-tab=market]');
      for (const p of ['narrowgate', 'seaward', 'all']) {
        await tap(`.ch-ports [data-p=${p}]`);
        await clean('the market');
        await shot('market_' + p);
      }
      await tap('[data-tab=ships]');
      // by hand: a stop, some cargo, past the line and back
      await tap('.ch-ports [data-p=sunmouth]');
      await tap('[data-do=pick]');
      await shot('pick');
      await tap('.ch-pick button');
      for (let i = 0; i < 16; i++) await tap('.ch-leg [data-do=more]');
      check(/over her line/i.test(await text()), 'she can be loaded past her line, and Dorrit says so');
      await shot('over');
      await tap('[data-do=clear]');
      await tap(`.ch-ports [data-p=${pax}]`);
      check(await ev(() => /★ [A-Z][a-z]+to /.test(document.querySelector('.ch-leg').textContent)), 'and is on the list for a ship going there'); // prettier-ignore
      await shot('berth');
      await tap('[data-do=clear]');
      await tap('[data-do=dorrit]');
      check(
        (await ev(() => CountingHouse._state().ships[0].round.stops.length)) > 0,
        'Dorrit suggests a round'
      );
      await clean('the round');
      await shot('round');
      await ev(() => (document.getElementById('ch-panel').scrollTop = 1e5));
      await shot('round2');
      await tap('[data-do=send]');
      // (nobody may happen to sail that way: a card's put in the post)
      await ev(() => {
        const S = CountingHouse._state(),
          g = TradeEngine.create({ seed: 5 }).quay[0];
        S.cards.push({ pax: g, t: S.tide + 2 });
      });
      let logs = 0;
      for (let t = 0; t < 36; t++) {
        const over = await ev(() => {
          const S = CountingHouse._state();
          // the rest of the season quickly: every ship in port mended, fed and sent where Dorrit says
          for (const sh of S.ships.filter(x => x.at && !x.go)) {
            TradeEngine.mend(S, sh.id);
            const g = TradeEngine.suggest(S, sh.id, { far: 10 });
            if (!g) continue;
            TradeEngine.setRound(S, sh.id, { stops: g.stops, loads: g.loads, good: true, keep: false });
            TradeEngine.send(S, sh.id);
          }
          return S.over;
        });
        if (over) break;
        await tap('#ch-tide');
        await page.waitForTimeout(860);
        const isLog = await ev(() => !!document.querySelector('.ch-log'));
        if (isLog && ++logs <= 4) await shot('log' + logs);
        if (t === 1) await shot('sea');
        await answer(15);
        await clean('tide ' + t);
      }
      check(logs >= 4, logs + ' logs read');
      check(await ev(() => /A card from/.test(JSON.stringify(JSON.parse(localStorage.getItem('wd-counting-house')).U.desk))), 'a traveller wrote when they got there'); // prettier-ignore
      await tap('[data-tab=desk]');
      await clean('the desk');
      await shot('desk');
      const was = await ev(() => CountingHouse._state().tide);
      await tap('[data-do=close]');
      await ev(() => CountingHouse.open());
      check((await ev(() => CountingHouse._state().tide)) === was, 'the House is there when you come back');
      console.log('  cards met: ' + [...seen].map(x => x.replace(/\s+/g, ' ')).join(' | '));
    } else {
      await ev(() => CountingHouse.open());
      await page.waitForFunction(() => document.querySelector('#ch-card .ch-btns button'));
      await answer();
      const crewUp = () =>
        ev(() => {
          const S = CountingHouse._state(),
            sh = S.ships[0];
          for (const id of S.muster.slice(0, 3)) TradeEngine.hire(S, id, sh.id);
          for (const id of sh.crew) Object.assign(S.people[id], { voyages: 4, known: true, skill: 3, marks: [{ k: 'scar' }, { k: 'parrot' }, { k: 'wreck', x: 'Two Left Boots' }] }); // prettier-ignore
          TradeEngine.setRound(S, sh.id, {
            stops: ['mournmouth'],
            loads: [[{ g: 'salt', n: 9 }], []],
            good: true
          });
          TradeEngine.send(S, sh.id);
          CountingHouse._render();
        });
      await crewUp();
      await tap('[data-tab=crew]');
      await shot('crew_known');
      for (const id of await ev(() => CountingHouse._state().ships[0].crew)) {
        await tap(`.ch-person[data-id=${id}]`);
        await clean('a person you know');
        if (id === 'p2') await shot('person_known');
        await tap('[data-do=shut]');
      }
      // she sails, goes down on the third tide, and is late
      for (let t = 0; t < 3; t++) {
        await tap('#ch-tide');
        await page.waitForTimeout(860);
        await answer(10);
      }
      await ev(() => {
        const S = CountingHouse._state(),
          sh = S.ships[0];
        TradeEngine.founder(S, sh, 'over');
        S.lost[0].alive = [S.lost[0].crew[1]];
        S.lost[0].fake = false;
        S.purse = 3000;
      });
      let belled = false;
      for (let t = 0; t < 16 && !belled; t++) {
        await tap('#ch-tide');
        await page.waitForTimeout(860);
        if (await ev(() => CountingHouse._state().lost[0].belled)) belled = true;
        else {
          if (t === 7) await shot('late');
          await answer(10);
        }
      }
      check(belled, 'she’s late, and then the bell is rung');
      await page.waitForFunction(() => document.querySelector('#ch-bellend button'), null, {
        timeout: 30000
      });
      await clean('the bell');
      await shot('bell');
      await tap('#ch-bellend button');
      await shot('owed');
      await tap('[data-c=more]');
      await tap('[data-c=on]');
      check(await ev(() => !!document.querySelector('[data-c=search]')), 'a boat can be sent to look');
      await tap('[data-c=search]');
      await answer(20);
      let back = false;
      for (let t = 0; t < 9 && !back; t++) {
        await tap('#ch-tide');
        await page.waitForTimeout(860);
        back = /not empty/.test(await text());
        if (back) await shot('found');
        await answer(10);
      }
      check(back, 'and it finds Beck');
      check(await ev(() => CountingHouse._state().muster.some(id => CountingHouse._state().people[id].name === 'Beck')), 'who’s at Ma Corvo’s, in a blanket'); // prettier-ignore
      // every gull, a death aboard, a postcard, the season, broke
      for (const kind of await ev(() => Object.keys(TradeEngine.ANSWERS))) {
        await ev(k => {
          const S = CountingHouse._state();
          if (!S.ships.length) S.purse = 9000;
          if (!S.ships.length) TradeEngine.buyShip(S, 'trader', 'Soup');
          const sh = S.ships[0];
          for (const id of S.muster.slice()) TradeEngine.hire(S, id, sh.id);
          S.gulls = [{ id: 'gx', ship: sh.id, kind: k, t: S.tide, who: sh.crew[0] }];
          CountingHouse._show({ k: 'gull', gull: 'gx' });
        }, kind);
        await clean('gull ' + kind);
        if (kind === 'sick') await shot('gull');
        check(await card(), 'a gull: ' + kind);
        await answer(10);
      }
      for (const m of [
        { k: 'season', season: 1, made: 2400, worth: 5100, draw: 288, tally: { kept: 3, late: 1, dead: 0 }, grade: 5, place: 2 }, // prettier-ignore
        { k: 'season', season: 2, made: -700, worth: 900, draw: 0, tally: { kept: 0, late: 0, dead: 2 }, grade: 0, place: 4 }, // prettier-ignore
        { k: 'postcard' },
        { k: 'cat' },
        { k: 'broke' }
      ]) {
        await ev(x => {
          const S = CountingHouse._state();
          CountingHouse._show(x.k === 'postcard' ? { k: 'postcard', lost: S.lost[0].id } : x);
        }, m);
        await clean(m.k);
        await shot('card_' + m.k + (m.season || ''));
        check(await card(), 'the card: ' + m.k);
        await answer(10);
      }
    }
    for (const e of errs) check(false, 'page error: ' + (e.text || JSON.stringify(e)));
    for (const m of missing) check(false, 'missing file: ' + m);
    await b.close();
    done();
  })();

function sims() {
  const R = path.join(__dirname, '..', '..');
  global.Money = require(path.join(R, 'js/money.js'));
  const Dialogue = (global.Dialogue = require(path.join(R, 'js/dialogue.js')));
  global.fetch = async f => ({ ok: true, text: async () => fs.readFileSync(path.join(R, f), 'utf8') });
  Dialogue.load(['freeports']).then(() => {
    const T = require(path.join(R, 'js/trade_engine.js')),
      L = require(path.join(R, 'js/ship_log.js')),
      { season } = require(path.join(R, 'tools/trade_sim.js'));
    const end = T.endTide,
      never = new Set(),
      twice = [];
    let logs = 0;
    T.endTide = S => {
      end(S);
      for (const m of S.mail)
        if (m.k === 'log') {
          logs++;
          const lines = L.write(S, m.v);
          if (lines.length < 2)
            check(false, 'a log with only ' + lines.length + ': ' + JSON.stringify([m.v.days, m.v.ev]));
          for (const e of m.v.ev)
            if (!['away', 'fare_bad'].includes(e.k) && !L.lines(e.k).length) never.add(e.k);
          for (const l of lines) {
            if (/\{|undefined|NaN/.test(l.text)) check(false, 'unfilled: ' + l.text);
            if (/\. [a-z]/.test(l.text)) twice.push(l.text);
          }
        }
    };
    const run = (how, n) => Array.from({ length: n }, (x, i) => season(how, 11 + i * 97));
    const mid = a => a.map(x => x.worth).sort((x, y) => x - y)[Math.floor(a.length / 2)] / 240;
    const N = 120,
      careful = run('careful', N),
      greedy = run('greedy', N),
      careless = run('careless', N);
    const share = (a, f) => a.filter(f).length / a.length;
    check(!never.size, 'everything that can happen has words' + (never.size ? ': not ' + [...never] : ''));
    check(logs > 900, logs + ' logs written, no {word} left in any');
    check(!twice.length, 'every sentence starts with a capital' + (twice[0] ? ': ' + twice[0] : ''));
    check(share(careful, x => !x.dead) > 0.95, 'careful keeps everybody ' + Math.round(100 * share(careful, x => !x.dead)) + '% of seasons'); // prettier-ignore
    check(mid(careful) > 9 && mid(careful) < 15, 'and makes a decent living: ' + mid(careful).toFixed(1) + ' crowns'); // prettier-ignore
    const top = a => a.map(x => x.worth).sort((x, y) => y - x)[Math.floor(a.length / 10)];
    check(top(greedy) > top(careful), 'greedy does better in a good season');
    check(share(greedy, x => x.dead) > 0.45, 'and loses people in ' + Math.round(100 * share(greedy, x => x.dead)) + '%'); // prettier-ignore
    check(mid(careless) < 5, 'careless ends with ' + mid(careless).toFixed(1) + ' crowns');
    done();
  });
}
