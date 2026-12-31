// QA: the Brazen Dominion (js/explore_dominion.js) and the villages on the Mainland's roads (js/explore_villages.js):
//   node tools/qa/dominion.js [town|villages|road|sea] [phone]   (no part named: all of them, side by side)
//   town: customs, everyone's talk, the coin in the tankard and its fight, the noon bell, knocking, the smith;
//   villages: all sixteen built and walkable, their people, a save in the taproom, the horse seller;
//   road: a journey that stops at the first village, every happening on the road, each way out of it;
//   sea: a voyage there and back, two horses, a storm calmed by yourself (and not).
// Screenshots (dom_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const W = require('../../maps/world_mainland.json');
const PARTS = ['town', 'villages', 'road', 'sea'];
const part = process.argv.find(a => PARTS.includes(a));
if (!part) {
  const { spawn } = require('child_process');
  const run = q =>
    new Promise(done => {
      const c = spawn(process.execPath, [__filename, q, ...process.argv.slice(2)]);
      let out = '';
      c.stdout.on('data', d => (out += d));
      c.stderr.on('data', d => (out += d));
      c.on('close', code => done(console.log(`── ${q} ──\n${out.trim()}`) || code));
    });
  Promise.all(PARTS.map(run)).then(c => process.exit(c.some(Boolean) ? 1 : 0));
} else
  (async () => {
    const phone = process.argv.includes('phone');
    const { b, page, errs, missing } = await launch(
      phone ? { viewport: { width: 390, height: 780 } } : undefined
    );
    page.setDefaultTimeout(40000);
    const bad = [];
    const check = (ok, what) => {
      console.log((ok ? '✓ ' : '✗ ') + what);
      if (!ok) bad.push(what);
    };
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `dom_${phone ? 'ph_' : ''}${n}.png`) });
    const ev = (f, a) => page.evaluate(f, a);
    const wait = ms => page.waitForTimeout(ms);
    await boot(page);
    await ev(() => Profiles.setActive(Profiles.create('Tester', 1980, 1).profile.id));
    await ev(() => Explore.open({ random: true }));
    const calm = () =>
      page.waitForFunction(() => Explore._folk && Explore._mapId() && Explore._folk().calm());
    await calm();
    await ev(() => {
      window.A = Explore._folk();
      Explore._purse(24000);
      window.SAY = () => [...document.querySelectorAll('.ex-say')].find(x => x.offsetParent) || null;
      window.TEXT = () => (SAY() ? SAY().innerText : '');
      // press a choice whose words match (reading on through the pages first)
      window.PRESS = async re => {
        for (let i = 0; i < 40; i++) {
          const s = SAY(),
            bs = s ? [...s.querySelectorAll('button')].filter(x => x.offsetParent && !x.disabled) : [],
            hit = bs.find(x => re.test(x.innerText));
          if (hit) return (hit.click(), true);
          if (s && !bs.length) s.click();
          await new Promise(r => setTimeout(r, 60));
        }
        return false;
      };
      window.SHUT = async () => {
        for (let i = 0; i < 12 && SAY(); i++) {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
          if (SAY()) SAY().click();
          await new Promise(r => setTimeout(r, 60));
        }
      };
      window.FIGHT = () => {
        if (window.FieldBattle && FieldBattle.active()) {
          if (FieldBattle._state().phase === 'end') FieldBattle.leave();
          else (FieldBattle._auto(), FieldBattle._speed(12));
        }
      };
    });
    const enter = async (id, at) => {
      await ev(([i, a]) => Explore.enterMap(i, a), [id, at]);
      await page
        .waitForFunction(i => Explore._mapId() === i, id, { timeout: 8000 })
        .catch(async () => {
          console.log('stuck on the way to', id, errs.slice(-2));
          process.exit(1);
        });
      await wait(500);
    };
    // talk to someone standing here; what they said
    const talk = role =>
      ev(async r => {
        const n = Explore._npcs().find(x => x.role === r);
        if (!n) return null;
        await SHUT();
        const X = [window.ExploreDominion, window.ExploreVillages, window.ExploreRoad].find(x => x.knows(r));
        X.talk(n, A);
        await new Promise(q => setTimeout(q, 80));
        return X.title(n, A) + ' / ' + (X.sprite(n, A) ? 'drawn' : 'NO SPRITE') + ' / ' + TEXT();
      }, role);
    const fightOut = async () => {
      let saw = false;
      for (let i = 0; i < 400; i++) {
        const on = await ev(() => {
          FIGHT();
          return !!FieldBattle.active();
        });
        saw = saw || on;
        if (!on && i === 60) console.log('  no fight yet:', await ev(() => TEXT()));
        if (on && i === 200)
          console.log('  still at it:', await ev(() => JSON.stringify(FieldBattle._state()).slice(0, 700)));
        if (saw && !on) return true;
        await wait(150);
      }
      return false;
    };
    const holes = s => /\{\w+\}|undefined|\[dominion|\[villages/.test(s || '');

    if (part === 'town') {
      await enter('brassmouth', 'quay');
      check(!(await ev(() => TEXT())), 'nobody stops you on the mole');
      await ev(() => Explore._place(30.5 * 64, 14 * 64));
      await page.waitForFunction(() => /Stop there/.test(TEXT()));
      await shot('customs');
      await ev(() => PRESS(/walking stick/));
      await wait(150);
      check(/bad knee/.test(await ev(() => TEXT())), 'a lie goes in the ledger');
      check((await ev(() => ExploreDominion.notice(A))) === 0, 'and earns no Notice');
      const roles = await ev(() => [...new Set(Explore._npcs().map(n => n.role))]);
      for (const r of roles.filter(r => !/^tr_/.test(r))) {
        const s = await talk(r);
        check(s && !holes(s) && !/NO SPRITE/.test(s), r + ': ' + (s || '').replace(/\s+/g, ' ').slice(0, 90));
      }
      await ev(() => SHUT());
      const kn = await ev(() => Explore._doors().map(d => d.label + (d.shut ? ': ' + d.shut : '')));
      console.log('  doors', kn.length, [...new Set(kn)].slice(0, 6));
      check(
        kn.some(x => /Brass Shilling/.test(x)),
        'the Brass Shilling is open'
      );
      // noon
      await ev(() => {
        Explore._place(31 * 64, 27 * 64);
        A.setClock(11 * 60 + 59);
      });
      await page.waitForFunction(() => A.crowd().some(s => s.greet && /Brass|own|strike/.test(s.greet)), null, { timeout: 30000 }); // prettier-ignore
      await wait(1200);
      await shot('bell');
      await ev(() => Explore._place(33 * 64, 27 * 64));
      await wait(400);
      check((await ev(() => ExploreDominion.notice(A))) === 1, 'walking through the Creed is noticed');
      // the tap-room
      const door = await ev(() => Explore._doors().findIndex(d => /Brass Shilling/.test(d.label)));
      await ev(i => Explore._enterDoor(Explore._doors()[i]), door);
      await page.waitForFunction(() => /^room:brassmouth/.test(Explore._mapId()));
      await wait(700);
      await shot('shilling');
      for (const r of ['way_keeper', 'way_winks', 'way_dice', 'bm_sergeant']) {
        const s = await talk(r);
        check(s && !holes(s) && !/NO SPRITE/.test(s), r + ': ' + (s || '').replace(/\s+/g, ' ').slice(0, 90));
      }
      await ev(() => PRESS(/Drink it/));
      await wait(200);
      check(/taken the coin/.test(await ev(() => TEXT())), 'the coin in the tankard');
      await ev(() => PRESS(/Object/));
      check(await fightOut(), 'three of them, fought in the tap-room');
      await wait(2500);
      const how = await ev(() => A.quest('dominion').coin);
      check(/won|lost/.test(how), 'and it ends: ' + how);
      check(
        how === 'lost' || (await ev(() => A.quest('dominion').declared)) === 'caught',
        'a win shows the walking stick for what it was'
      );
    } else if (part === 'villages') {
      const ids = W.locations
        .filter(l => l.kind === 'stage' && l.land === 'dominion')
        .map(l => 'way:' + l.id);
      check(ids.length === 16, 'sixteen Dominion stops are villages: ' + ids.length);
      const names = new Set();
      for (const id of ids) {
        await enter(id, 'west');
        const r = await ev(() => {
          const N = Explore._npcs(),
            X = n => (ExploreVillages.knows(n.role) ? ExploreVillages : ExploreRoad),
            sp = Explore._mapData().spawns,
            at = (x, y) => Math.floor(x / 32) + ',' + Math.floor(y / 32),
            q = [[Math.floor(sp.west[0] / 32), Math.floor(sp.west[1] / 32)]],
            seen = new Set([at(...sp.west)]);
          while (q.length) {
            const [x, y] = q.pop();
            for (const [a, b] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ]) {
              const k = x + a + ',' + (y + b);
              if (seen.has(k) || Explore._blocked((x + a + 0.5) * 32, (y + b + 0.5) * 32)) continue;
              seen.add(k);
              q.push([x + a, y + b]);
            }
          }
          return {
            who: N.map(n => X(n).title(n, A) + (X(n).sprite(n, A) ? '' : ' NO SPRITE')),
            stuck: Object.keys(sp).filter(k => k !== 'west' && !seen.has(at(sp[k][0], sp[k][1]))),
            inn: Explore._doors().filter(d => !d.shut).map(d => d.label) // prettier-ignore
          };
        });
        r.who.forEach(w => names.add(w));
        const ok = r.who.length >= 2 && !r.stuck.length && r.inn.length >= 1 && !/NO SPRITE/.test(r.who);
        if (!ok) check(false, id + ' ' + JSON.stringify(r));
      }
      check(names.size > 40, names.size + ' different people met outdoors');
      await enter(ids[3], 'west');
      await shot('village');
      const s = await talk('way_ostler');
      check(/for sale/.test(s), 'the ostler has a horse: ' + s.replace(/\s+/g, ' ').slice(0, 160));
      await ev(() => PRESS(/🐎 Buy/));
      check(!!(await ev(() => A.horse())), 'bought: ' + (await ev(() => A.horse() && A.horse().name)));
      const i = await ev(() => Explore._doors().findIndex(d => !d.shut && /Enter/.test(d.label)));
      await ev(i => Explore._enterDoor(Explore._doors()[i]), i);
      await page.waitForFunction(() => /^room:way/.test(Explore._mapId()));
      await wait(600);
      for (const r of ['way_keeper', 'way_winks', 'way_dice']) {
        const s = await talk(r);
        check(
          s && !holes(s) && !/NO SPRITE/.test(s),
          r + ': ' + (s || '').replace(/\s+/g, ' ').slice(0, 110)
        );
      }
      await shot('taproom');
      const was = await talk('way_keeper');
      await ev(() => (SHUT(), Explore._save && Explore._save()));
      await page.reload();
      await page.waitForFunction(() => window.Explore && typeof Profiles !== 'undefined');
      await wait(800);
      await ev(() => Explore.open({}));
      await page.waitForFunction(() => Explore._folk && /^room:way/.test(Explore._mapId() || ''));
      await wait(600);
      const now = await ev(() => {
        window.A = Explore._folk();
        const n = Explore._npcs().find(x => x.role === 'way_keeper');
        return n && ExploreRoad.title(n, A);
      });
      check(!!now && was.startsWith(now), 'a save in the taproom loads there, the same landlord: ' + now);
    } else if (part === 'road') {
      await ev(() => {
        A.quest('dominion').declared = 'truth';
      });
      await enter('brassmouth', 'gate');
      await ev(() => {
        Explore._world('travel');
        Explore._pick('st:brassmouth-varrow:2');
      });
      await wait(500);
      await shot('map');
      const inn = await ev(() => {
        const x = document.querySelector('#ex-wp-inn');
        return x && !x.hidden ? x.textContent : '';
      });
      check(/Posthouse Seventeen/.test(inn), 'a long road offers its first village: ' + inn);
      await page.click('#ex-wp-inn');
      let there = false;
      for (let i = 0; i < 300 && !there; i++) {
        there = await ev(() => {
          FIGHT();
          const o = [...document.querySelectorAll('#overlay button, .ex-say button')].filter(x => x.offsetParent && !x.disabled); // prettier-ignore
          if (o.length) o[0].click();
          else if (SAY()) SAY().click();
          return !Explore._trip() && Explore._mapId() === 'way:st:brassmouth-varrow:4';
        });
        await wait(150);
      }
      check(there, 'and you walk into it');
      await calm();
      await ev(() => Explore._purse(24000));
      const far = await ev(() => {
        Explore._world('travel');
        Explore._pick('varrow');
        return document.querySelector('#ex-wp-go').disabled;
      });
      check(far, 'but not through Varrow, which isn’t there yet');
      await page.click('#ex-world-close');
      // everything that can happen, each choice of it
      const out = await ev(async () => {
        const bad = [],
          ctx = { arena: 'road', horse: false, region: 'dominion' };
        for (const n of [0, 4])
          for (const what of [
            'hospital',
            'singing',
            'paper',
            'crow',
            'news',
            'press',
            'patrol',
            'deserters'
          ]) {
            A.quest('dominion').notice = n;
            for (let c = 0; c < 6; c++) {
              await SHUT();
              let end = null;
              ExploreDominion.present(A, ctx, { kind: 'dominion', what, n }, { done: x => (end = 'done'), lost: () => (end = 'lost') }); // prettier-ignore
              await new Promise(r => setTimeout(r, 40));
              const words = TEXT();
              if (/\{\w+\}|undefined|\[dominion/.test(words)) bad.push(what + ' words: ' + words);
              while (SAY() && ![...SAY().querySelectorAll('button')].some(x => x.offsetParent)) {
                SAY().click();
                await new Promise(r => setTimeout(r, 30));
              }
              const bs = [...SAY().querySelectorAll('button')].filter(x => x.offsetParent);
              if (c >= bs.length) break;
              if (/⚔/.test(bs[c].innerText) || bs[c].disabled) continue;
              bs[c].click();
              for (let i = 0; i < 20 && !end; i++) {
                await new Promise(r => setTimeout(r, 30));
                const more = SAY() && [...SAY().querySelectorAll('button')].filter(x => x.offsetParent && !/⚔/.test(x.innerText)); // prettier-ignore
                if (more && more[0]) more[0].click();
                else if (SAY() && /⚔/.test(TEXT())) end = 'fight';
                else if (SAY()) SAY().click();
              }
              if (!end) bad.push(what + ' choice ' + c + ' never ends');
            }
          }
        await SHUT();
        return bad;
      });
      check(!out.length, 'everything on the Brass Road ends, whichever way you answer ' + out);
      let end = null;
      await ev(() => {
        window.END = null;
        ExploreDominion.present(A, { arena: 'road' }, { kind: 'dominion', what: 'press', n: 0 }, { done: () => (END = 'done'), lost: () => (END = 'lost') }); // prettier-ignore
        return PRESS(/⚔/);
      });
      check(await fightOut(), 'a press gang, fought');
      for (let i = 0; i < 40 && !end; i++) {
        await ev(() => PRESS(/On your way/));
        end = await ev(() => END);
        await wait(100);
      }
      check(!!end, 'and it ends: ' + end);
    } else {
      // ── there and back, with a horse on each side ──
      await enter('gilden', 'quay');
      await ev(() => {
        Explore._horse({ name: 'Bramble' });
        A.board('brass', 'gilden@', 840);
      });
      const land = async id => {
        for (let i = 0; i < 400; i++) {
          const at = await ev(() => {
            FIGHT();
            const o = [...document.querySelectorAll('#overlay button, .ex-say button')].filter(x => x.offsetParent && !x.disabled); // prettier-ignore
            if (Explore._trip() && o.length) o[o.length - 1].click();
            else if (Explore._trip() && SAY()) SAY().click();
            return Explore._trip() ? null : Explore._mapId();
          });
          if (at === id) return true;
          await wait(150);
        }
        return false;
      };
      check(await land('brassmouth'), 'the Fair Copy lands at Brassmouth');
      await wait(600);
      await shot('landed');
      check(!(await ev(() => A.horse())), 'Bramble stays in Gilden');
      await ev(() => A.buyHorse({ name: 'Mathilde' }));
      await ev(() => A.board('brass', 'brassmouth', 840));
      check(await land('gilden'), 'and home');
      check((await ev(() => A.horse().name)) === 'Bramble', 'Bramble is on the quay');
      await ev(() => A.board('brass', 'gilden@', 840));
      check(await land('brassmouth'), 'back again');
      check((await ev(() => A.horse().name)) === 'Mathilde', 'and so is Mathilde, on the other one');
      // the storm, by your own hand
      await ev(() => {
        A.magic().elems = ['fire', 'water', 'air', 'earth'];
        A.quest('sea').hired = null;
        A.quest('dominion').declared = 'truth';
      });
      const S = await ev(() => {
        window.LATE = null;
        window.REAL = A.practise;
        A.practise = o => ((window.CAST = o), Promise.resolve(window.OKAY));
        const L = { id: 'brass', by: 'sea', ship: 'the Fair Copy', a: 'gilden@', b: 'brassmouth', days: 5 };
        window.STORM = () => ExploreSea.present(A, { lane: L }, { kind: 'storm' }, { done: n => (LATE = n) });
        window.OKAY = true;
        STORM();
        return new Promise(r => setTimeout(() => r(TEXT()), 100));
      });
      check(
        /word with the sea/.test(S) && /hold of the wind/.test(S),
        'a wizard of Water and Air may try both'
      );
      await shot('storm');
      await ev(async () => (await PRESS(/word with the sea/), await PRESS(/Go on/)));
      check(
        (await ev(() => LATE)) === 0 && (await ev(() => CAST.elem)) === 'water',
        'calmed, and no time lost'
      );
      await ev(async () => {
        LATE = null;
        OKAY = false;
        STORM();
        await PRESS(/hold of the wind/);
        await PRESS(/Go below/);
        await PRESS(/Go on/);
      });
      check((await ev(() => LATE)) === 5, 'a cast that fails is a storm like any other');
      // the same in the middle of a real voyage: off the map to the casting and back to it
      await ev(async () => {
        A.practise = REAL;
        await SHUT();
        window.practiseCast = (o, cb) => setTimeout(() => cb(true), 300);
        A.board('brass', 'brassmouth', 0);
        await PRESS(/Go without/);
        Object.assign(Explore._trip(), { at: 0.1, pend: { kind: 'storm' } });
      });
      const met = await ev(() => PRESS(/word with the sea/));
      await wait(1800);
      await shot('calmed');
      check(met && /lie down/.test(await ev(() => TEXT())), 'cast in mid-voyage, and back on the map');
      check(await land('gilden'), 'and she sails on home');
    }
    if (errs.some(e => !/404/.test(e.m))) bad.push('errors');
    console.log('errors:', errs.slice(0, 5), 'missing:', [...missing].slice(0, 5));
    await b.close();
    process.exit(bad.length ? 1 : 0);
  })();
