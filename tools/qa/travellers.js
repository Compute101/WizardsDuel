// QA: the travellers from the Mainland (js/explore_travellers.js):
//   node tools/qa/travellers.js [words | places | talk | rest | kid] [phone] [only=crale,ilva|pairs (talk)]   (no part named: all at once)
//   words: every stop, topic and answer has its words, and no {slot} is left unfilled
//   places: each of them put at each of their stops, by day or night as they keep it: there, reachable, a screenshot
//   talk: every topic, every answer, a wrong guess and the right one, gossip and the pairs, with real taps
//   rest: moving on (never more than two to a town, over a game year), the Thimblewicks' table, Tobit's
//     pilgrims, the Geography shelf, the Visitors' Book, a meeting on the road
//   kid: a little explorer sees them, says hello, and gets no stories
// Fails on any page error, missing file or unmet check. Screenshots (tr_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const PARTS = ['words', 'places', 'talk', 'rest', 'kid'],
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
    page.setDefaultTimeout(20000);
    const bad = [];
    const check = (ok, what) => {
      console.log((ok ? '✓ ' : '✗ ') + what);
      if (!ok) bad.push(what);
    };
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `tr_${phone ? 'p_' : ''}${n}.png`) });
    await boot(page);
    const ev = (f, a) => page.evaluate(f, a);
    const calm = () => page.waitForFunction(() => Explore._mapId() && Explore._folk().calm());
    const born = part === 'kid' ? new Date().getFullYear() - 5 : 1980;
    await ev(y => Profiles.setActive(Profiles.create('Tester', y, 1).profile.id), born);
    await ev(() => Explore.open({ random: true }));
    await page.waitForFunction(() => Explore._folk && Explore._mapId() && Explore._folk().calm());
    await ev(() => {
      window.A = Explore._folk();
      window.X = ExploreTravellers._;
      window.Q = () => X.Q(A);
      Math.random = (
        (s = 7) =>
        () =>
          (s = (s * 16807) % 2147483647) / 2147483647
      )(); // the same run every time
    });
    // everybody somewhere else, but `ids` at stop i of their road (null: the first)
    const only = o =>
      ev(o => {
        const q = Q();
        for (const id in X.ROUTES)
          q.at[id] = id in o ? { i: o[id], t: A.elapsed(), heard: 0 } : { i: 0, t: 0, heard: 0, away: 1e9 };
      }, o);
    // walk into the map (or its room) where that stop is
    const goTo = async (st, clock) => {
      await ev(c => A.setClock(c * 60), clock);
      await ev(m => Explore.enterMap(m), st.map);
      await page.waitForFunction(m => Explore._mapId() === m && A.calm(), st.map);
      if (st.room) {
        await ev(t => {
          const d = Explore._doors().find(
            d => d.spec && (d.spec.fixed === t || (t === 'tavern' && d.spec.base === t))
          );
          if (!d) throw new Error('no door to a ' + t);
          Explore._enterDoor(d);
        }, st.room);
        await page.waitForFunction(() => /^room:/.test(Explore._mapId()) && A.calm());
      }
    };
    const text = () => ev(() => document.querySelector('.ex-say').innerText);
    const tap = async label => {
      await page.waitForFunction(() => A.dialogOpen());
      for (let i = 0; i < 14; i++) {
        const b = page.locator('.ex-say button:visible', { hasText: label });
        if (await b.count()) return b.first().click();
        await page.locator('.ex-say').click({ position: { x: 12, y: 12 } });
        await page.waitForTimeout(60);
      }
      throw new Error('no choice "' + label + '" in: ' + (await text()));
    };
    const talk = k =>
      ev(k => {
        const n = Explore._npcs().find(n => n.role === 'tr_' + k && !n.gone);
        if (!n) throw new Error(k + ' is not here');
        Explore._talk(n);
      }, k);
    const hourOf = st => (st.roof ? 23 : st.hours ? (st.hours[0] > st.hours[1] ? 23 : 12) : 12);
    const ROUTES = await ev(() => X.ROUTES);

    if (part === 'words') {
      const lack = await ev(() => {
        const out = [];
        for (const id in X.PEOPLE) {
          const W = X.PEOPLE[id].w,
            need = k => (W[k] && W[k].length) || out.push(id + '.' + k);
          for (const st of X.ROUTES[id] || [{ key: 'met' }]) need(st.key + '.text');
          for (const t of X.TOPICS[id]) {
            need(t.id + '.label');
            need(t.id + '.text');
            for (const o of t.opts || []) (need(t.id + '.' + o), need(t.id + '.' + o + '-re'));
          }
          for (const k of ['right', 'gossip', 'grad', 'road', 'note', 'lines']) need('about.' + k);
          for (const k in W)
            for (const s of String(W[k]).match(/\{\w+\}/g) || [])
              if (!['{you}', '{went}', '{names}'].includes(s)) out.push(id + '.' + k + ' says ' + s);
          // what comes back later must belong to an answer you can give
          for (const k in W) {
            const m = /^(\w+)\.(\w+)-(\w+)$/.exec(k);
            if (!m || k.endsWith('-re') || !(X.ROUTES[id] || []).some(s => s.key === m[1])) continue;
            if (/^kitchen\.(all|some)/.test(k)) continue;
            const t = X.TOPICS[id].find(t => t.id === m[2]);
            if (!t || !(t.opts || []).includes(m[3])) out.push(id + '.' + k + ' answers nothing');
          }
        }
        for (const id in X.GOSSIP) if (!X.COUNTRIES[X.GOSSIP[id]]) out.push('gossip ' + id);
        return out;
      });
      check(
        !lack.length,
        'every stop, topic and answer has its words' + (lack.length ? ': ' + lack.join(', ') : '')
      );
      const learnt = await ev(() => {
        const s = new Set(Object.values(X.GOSSIP).concat(Object.values(X.BOOKS)));
        return Object.keys(X.COUNTRIES).filter(c => !s.has(c));
      });
      check(!learnt.length, "every country's tell can be learnt somewhere " + learnt);
    }

    if (part === 'places') {
      for (const id in ROUTES)
        for (let i = 0; i < ROUTES[id].length; i++) {
          const st = ROUTES[id][i];
          await only({ [id]: i });
          await goTo(st, hourOf(st));
          const w = await ev(
            ([id, roof]) => {
              const n = Explore._npcs().find(n => n.role === 'tr_' + id && !n.gone);
              if (!n) return null;
              const near = A.freeAt(n.x, n.y + (roof ? 34 : 4)),
                r = Explore._sprite ? 1 : 1;
              A.walkTo(near.x, near.y);
              const others = Explore._npcs().filter(
                o => o !== n && !o.gone && !/^tr_/.test(o.role) && Math.hypot(o.x - n.x, o.y - n.y) < 40
              );
              return {
                r,
                near: Math.hypot(near.x - n.x, near.y - n.y),
                art: !!ExploreTravellers.sprite(n) && !!ExploreTravellers.face(n),
                here: !ExploreTravellers.absent(n, A),
                clash: others.map(o => o.role)
              };
            },
            [id, !!st.roof]
          );
          check(
            w && w.art && w.here && w.near < 60 && !w.clash.length,
            `${id} at ${st.where}` + (w ? (w.near < 60 ? '' : ' ' + JSON.stringify(w)) : ': not there')
          );
          await page.waitForTimeout(900);
          const btn = await ev(
            () => document.querySelector('.ex-act') && document.querySelector('.ex-act').innerText
          );
          if (btn != null) check(/💬/.test(btn), '  … and the button talks to them: ' + btn);
          await shot(id + '_' + st.key);
        }
      // by day Ilva's a heap of blanket in the taproom
      await only({ ilva: 0 });
      await goTo({ map: 'inn_eynham', room: 'wayInn' }, 12);
      await ev(() => {
        const n = Explore._npcs().find(n => n.role === 'tr_ilva_day');
        const p = A.freeAt(n.x, n.y + 30);
        A.walkTo(p.x, p.y);
      });
      await page.waitForTimeout(600);
      await shot('ilva_day');
      check(await ev(() => !!ExploreTravellers.sprite({ role: 'tr_ilva_day' })), 'by day there is a blanket');
    }

    if (part === 'talk') {
      const some = (process.argv.find(a => a.startsWith('only=')) || '').slice(5);
      for (const id in ROUTES) {
        if (some && !some.split(',').includes(id)) continue;
        // twice through: the first answer to everything, then the last
        for (const pick of [0, -1]) {
          await ev(id => {
            const q = Q();
            q.mem[id] = {};
            delete q.right[id];
            delete q.wrong[id];
            q.day = {};
            q.tells = Object.fromEntries(Object.keys(X.COUNTRIES).map(c => [c, 1]));
            delete q.tells[X.GOSSIP[id]];
            q.pairs = {};
          }, id);
          const from = await ev(id => X.COUNTRIES[X.PEOPLE[id].from], id),
            wrong = await ev(
              id =>
                X.COUNTRIES[
                  Object.keys(X.COUNTRIES).find(c => c !== X.PEOPLE[id].from && c !== X.GOSSIP[id])
                ],
              id
            );
          let taps = 0;
          for (let i = 0; i < ROUTES[id].length; i++) {
            const st = ROUTES[id][i];
            await only({ [id]: i });
            await goTo(st, hourOf(st));
            await talk(id);
            for (let k = 0; k < 14; k++) {
              await page.waitForFunction(() => A.dialogOpen());
              // read to the last page, where the choices are
              for (let p = 0; p < 12 && !(await page.locator('.ex-say button:visible').count()); p++) {
                await page.locator('.ex-say').click({ position: { x: 12, y: 12 } });
                await page.waitForTimeout(40);
              }
              const t = await text();
              if (/\{\w+\}|undefined|\*|\[travellers/.test(t))
                check(false, id + ' ' + st.key + ': ' + t.slice(0, 200));
              if (pick === 0 && k === 0) await shot('talk_' + id + '_' + st.key);
              const bs = (await page.locator('.ex-say button:visible').allInnerTexts()).map(s => s.trim());
              if (bs.includes('Never mind')) {
                const again = await ev(id => !!Q().mem[id].tried, id);
                await ev(id => (Q().mem[id].tried = 1), id);
                const want = again ? from : wrong;
                if (pick === 0 && !again) await shot('guess_' + id);
                await tap(new RegExp('^' + want.replace(/^the /, 'The ') + '$'));
                if (!again) await ev(id => delete Q().wrong[id], id); // no need to wait half a day here
              } else {
                const go = bs.filter(x => x !== 'Good day to you');
                if (!go.length) {
                  await tap('Good day to you');
                  break;
                }
                if (process.env.QA_SAY) console.log('   ', bs.join(' | '));
                const isAnswer = go.length === bs.length; // no goodbye: they've asked you something
                await tap(go[isAnswer && pick ? go.length - 1 : 0]);
              }
              taps++;
              if (k === 13) check(false, id + ' never runs out of things to say at ' + st.key);
            }
          }
          const w = await ev(id => ({ r: !!Q().right[id], g: !!Q().tells[X.GOSSIP[id]] }), id);
          check(w.r && w.g, `${id}: ${taps} taps, wrong once, then right, and their gossip learnt`);
        }
      }
      for (const [a, b2] of some && some !== 'pairs' ? [] : await ev(() => X.PAIRS)) {
        const i = await ev(
          ([a, b]) => {
            for (let i = 0; i < X.ROUTES[a].length; i++)
              for (let j = 0; j < X.ROUTES[b].length; j++)
                if (X.ROUTES[a][i].map === X.ROUTES[b][j].map) return [i, j];
            return null;
          },
          [a, b2]
        );
        if (!i) {
          check(false, a + ' and ' + b2 + ' never meet');
          continue;
        }
        await only({ [a]: i[0], [b2]: i[1] });
        await goTo(ROUTES[a][i[0]], hourOf(ROUTES[a][i[0]]));
        await talk(a);
        await tap('Listen to the pair of them');
        check(await ev(k => !!Q().pairs[k], a + b2), a + ' and ' + b2 + ' have it out');
      }
    }

    if (part === 'rest') {
      // a year of coming and going
      const r = await ev(() => {
        const q = Q(),
          towns = [
            'wrenford',
            'hollowmere',
            'gilden',
            'inn_eynham',
            'inn_chepstead',
            'inn_copperhythe',
            'anvilmoot'
          ];
        let most = 0;
        const end = {};
        for (let d = 0; d < 365; d++) {
          A.passTime(24 * 60);
          const town = towns[Math.floor(Math.random() * towns.length)];
          X.advance(A, town);
          for (const id in X.ROUTES)
            if (!q.at[id].away && X.ROUTES[id][q.at[id].i].map === town && !q.at[id].heard)
              q.at[id].heard = A.elapsed();
          const n = {};
          for (const id in X.ROUTES) {
            if (q.at[id].i === X.ROUTES[id].length - 1) end[id] = 1;
            if (q.at[id].away) continue;
            const m = X.ROUTES[id][q.at[id].i].map;
            n[m] = (n[m] || 0) + 1;
            most = Math.max(most, n[m]);
          }
        }
        return { most, short: Object.keys(X.ROUTES).filter(id => !end[id]) };
      });
      check(r.most <= 2, 'never more than two to a town (most: ' + r.most + ')');
      check(!r.short.length, 'everybody gets to the end of their road in a year ' + r.short);

      // the Thimblewicks: the table, three times left as it is, and then there's somebody sitting at it
      await only({});
      for (let i = 0; i < 3; i++) {
        await ev(() =>
          Object.assign((Q().mem.thimblewick = Q().mem.thimblewick || {}), { next: 0, table: null })
        );
        await ev(() => (window.rnd = Math.random) && (Math.random = () => 0.1));
        await goTo({ map: 'inn_eynham', room: 'wayInn' }, 12);
        await ev(() => (Math.random = rnd));
        const o = await ev(() => {
          const o = Explore._objs().find(o => o.lore === 'dq:teatable');
          if (!o) return false;
          const p = A.freeAt(o.x, o.y + 34);
          A.walkTo(p.x, p.y);
          return ExploreFolk.inspect(o, A);
        });
        check(o, 'a table for two, just left (' + (i + 1) + ')');
        await page.waitForTimeout(400);
        await shot('teatable_' + i);
        await tap('Leave it just as it is');
        await page.waitForTimeout(100);
      }
      await goTo({ map: 'inn_eynham', room: 'wayInn' }, 12);
      await talk('thimblewick');
      await page.waitForTimeout(500);
      await shot('thimblewick');
      check(/somebody sitting/.test(await text()), 'and one day they let you see them');

      // Tobit's nine: three talks on three days keep them all; a blessing sends them
      const nine = async (says, want) => {
        await ev(() => (Q().mem.tobit = {}));
        await only({ tobit: 0 });
        await goTo(ROUTES.tobit[0], 12);
        for (const s of says) {
          await talk('tobit');
          await tap('About the Wound');
          await tap(s);
          await ev(() => A.passTime(24 * 60));
        }
        await only({ tobit: 1 });
        await goTo(ROUTES.tobit[1], 12);
        await talk('tobit');
        check(
          (await ev(() => 9 - (Q().mem.tobit.stay || 0))) === want,
          `${says.length} talks: ${want} go in`
        );
      };
      await nine(["It isn't holy", 'A whole city died', 'people here who could do with you'], 0);
      await nine(['Then go, and good luck'], 9);
      await shot('kitchen');
      await goTo({ map: 'cindergate', room: 'safehouse' }, 12);
      await talk('pilgrim');
      await page.waitForTimeout(500);
      await shot('lost');
      await tap("Marda's next crew out");
      await tap('Good day to you');
      check(
        await ev(() => Q().mem.tobit.back && !Explore._npcs().some(n => n.role === 'tr_pilgrim' && !n.gone)),
        "the ones who went are fetched home from Marda's"
      );

      // the Geography shelf teaches a tell
      await ev(() => {
        Q().tells = {};
        ExploreTravellers.readBook('G16', A);
      });
      check(await ev(() => !!Q().tells.concord), "the Concord's book gives its people away");

      // on the road
      const met = await ev(() => {
        const q = Q();
        q.mem.pratt = {};
        q.at.pratt = { i: 0, t: 0, heard: 1, away: A.elapsed() + 500 };
        let id = null;
        for (let i = 0; i < 50 && id !== 'pratt'; i++) id = ExploreTravellers.onRoad(A);
        return new Promise(
          r => ExploreTravellers.road(A, id, 'On the road', () => {}) || setTimeout(() => r(id), 1500)
        );
      });
      check(met && /Pratt/.test(await text()), 'met between towns: ' + met);
      await shot('road');
      await tap('On your way');

      // the Visitors' Book
      await ev(() => {
        const q = Q();
        for (const id of ['hanno', 'hesba', 'crale', 'xiva', 'ilva', 'ambassador', 'thimblewick'])
          q.seen[id] = { where: 'somewhere', t: A.elapsed() };
        q.right.hanno = 1;
        q.tells = { concord: 1, dominion: 1, westmarch: 1 };
      });
      await page.keyboard.press('i');
      await page.locator('[data-tab="journal"]').click();
      await page.waitForFunction(() => document.querySelectorAll('.ex-vb-f img').length >= 7);
      await page.locator('[data-visitor="hanno"]').click();
      await page.locator('.ex-vb').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot('book');
      check(
        /Brazen Dominion/.test(await ev(() => document.querySelector('.ex-bag').innerText)),
        'the book says where from'
      );
      await page.locator('[data-tab="party"]').click();
    }

    if (part === 'kid') {
      await only({ hanno: 0, tobit: 0 });
      await goTo(ROUTES.hanno[0], 12);
      check(await ev(() => Explore._npcs().some(n => n.role === 'tr_hanno')), 'he can see the angler');
      await talk('hanno');
      await page.waitForTimeout(500);
      await shot('kid');
      check(!/not from here|fishing/.test(await text()), 'and gets no story');
      check((await ev(() => ExploreTravellers.book(A))) === '', "and no Visitors' Book");
      await ev(() => Explore.enterMap('hollowmere'));
      check(await ev(() => !Profiles.ageOk(8)), 'Mr Crale is for 8 and over');
    }

    errs.forEach(e => console.log('error: ' + e.m + ' ' + (e.s || '')));
    check(!errs.length && !missing.size, 'no errors, nothing missing ' + [...missing].join(' '));
    await b.close();
    process.exit(bad.length ? 1 : 0);
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
