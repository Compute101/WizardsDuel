// QA: the orc crews in Corvanthe and the orcs for hire (js/explore_bands.js `roam`, js/explore_hire.js):
//   node tools/qa/orcs.js [roam | hire | fight <crew id>] [solo]   (no part named: all at once; the fights three at a time)
//   roam: sixteen days of the crews' rounds: never two in a district, every crew sees all sixteen; each one there on the map
//   hire: the three at the Red Wallow can be reached and hired, the money goes, they're saved, they talk, they can be let go
//   fight: the crew charges you with three hired orcs beside you (solo: alone), the AI in every seat
// Screenshots (orc_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path');
const CREWS = 'short_odds hollin_fund ice_boat night_shift long_herd kept_company far_lamp'.split(' ');
const args = process.argv.slice(2),
  part = args.find(a => /^(roam|hire|fight)$/.test(a));
if (!part) {
  const { spawn } = require('child_process');
  const jobs = [['roam'], ['hire'], ...CREWS.map(c => ['fight', c])];
  let fail = 0;
  const next = () =>
    new Promise(done => {
      const j = jobs.shift();
      if (!j) return done();
      const c = spawn(process.execPath, [__filename, ...j, ...args]);
      let out = '';
      c.stdout.on('data', d => (out += d));
      c.stderr.on('data', d => (out += d));
      c.on('close', code => {
        console.log(`── ${j.join(' ')} ──\n${out.trim()}`);
        if (code) fail = 1;
        next().then(done);
      });
    });
  Promise.all([next(), next(), next()]).then(() => process.exit(fail));
} else
  (async () => {
    const { b, page, errs, missing } = await launch();
    page.setDefaultTimeout(30000);
    const bad = [];
    const check = (ok, what) => {
      console.log((ok ? '✓ ' : '✗ ') + what);
      if (!ok) bad.push(what);
    };
    const shot = n => page.screenshot({ path: path.join(OUT, 'shots', `orc_${n}.png`) });
    const ev = (f, a) => page.evaluate(f, a);
    const go = async m => {
      await ev(m => Explore.enterMap(m), m);
      await page.waitForFunction(m => Explore._mapId() === m && A.calm(), m);
    };
    await boot(page);
    await ev(() => Profiles.setActive(Profiles.create('Tester', 1980, 1).profile.id));
    await ev(() => Explore.open({ random: true }));
    await page.waitForFunction(() => Explore._folk && Explore._mapId() && Explore._folk().calm());
    await ev(() => (window.A = Explore._folk()));

    if (part === 'roam') {
      const r = await ev(() => {
        const B = ExploreBands,
          O = B.BANDS.filter(b => b.roam),
          seen = {};
        let clash = 0;
        for (let d = 0; d < 16; d++) {
          const m = O.map(b => B.mapOf(b, d));
          if (new Set(m).size < m.length) clash++;
          m.forEach((x, i) => (seen[O[i].id] = seen[O[i].id] || new Set()).add(x));
        }
        const today = O.map(b => [b.id, B.mapOf(b, Math.floor(A.elapsed() / 1440))]);
        return { clash, all: Object.values(seen).every(s => s.size === 16), today };
      });
      check(!r.clash, 'never two orc crews in one district');
      check(r.all, 'each crew gets round all sixteen districts');
      for (const [id, map] of r.today) {
        await go(map);
        const c = await ev(id => {
          const c = Explore._crews().find(c => c.b.id === id);
          return (
            c && { n: c.imgs.length, level: c.b.level, want: c.b.members.length + (c.b.speaker ? 1 : 0) }
          );
        }, id);
        check(c && c.n === c.want, `${id} is in ${map}` + (c ? `, ${c.n} of them, level ${c.level}` : ''));
      }
    }

    if (part === 'hire') {
      await go('xangar_pit');
      const lose = await ev(() =>
        ExploreHire.PLACES.xangar_pit.spots
          .map(([x, y]) => [x * 64, y * 64])
          .filter(([x, y]) => ![-40, 0, 40].some(d => !Explore._blocked(x + d, y + 34)))
      );
      check(!lose.length, 'each can be walked up to');
      await ev(() => A.addMoney(5000));
      await page.waitForTimeout(800);
      await ev(() => {
        const n = Explore._npcs().find(n => n.role === 'orc_hire_1');
        Explore._stand && Explore._stand(n.x, n.y + 50);
      });
      const offers = await ev(() => ExploreHire.offers('xangar_pit', 0));
      console.log(offers.map(o => `${o.name}: ${o.base}, level ${o.level}`).join('\n'));
      for (let i = 0; i < 3; i++) {
        const before = await ev(() => A.purse());
        await ev(i => Explore._talk(Explore._npcs().find(n => n.role === 'orc_hire_' + i)), i);
        await page.waitForFunction(() => A.dialogOpen());
        await page.waitForTimeout(500);
        if (!i) await shot('hire');
        for (let k = 0; k < 8; k++) {
          const btn = page.locator('.ex-say button:visible', { hasText: 'Hire' });
          if (await btn.count()) {
            await btn.first().click();
            break;
          }
          await page.locator('.ex-say').click({ position: { x: 12, y: 12 } });
          await page.waitForTimeout(80);
        }
        const paid = before - (await ev(() => A.purse()));
        const want = await ev(l => ExploreHire.PRICE[l], offers[i].level);
        check(paid === want, `hired ${offers[i].name} for ${paid} pennies`);
      }
      check(await ev(() => Explore._state().allies.length === 3), 'three of them in the party');
      await page.waitForTimeout(1500);
      await shot('party');
      const again = await ev(() => {
        ExploreHire.onMap(A);
        return [0, 1, 2].every(i => ExploreHire.absent({ role: 'orc_hire_' + i }, A));
      });
      check(again, "they don't stand about once hired");
      const fresh = await ev(() => {
        const a = JSON.stringify(ExploreHire.offers('xangar_pit', 1)),
          names = new Set();
        for (let d = 0; d < 300; d++)
          for (const o of ExploreHire.offers('xangar_pit', d)) {
            if (!FIGHTER_DEFS[o.base]) return 'no fighter ' + o.base;
            names.add(o.base);
          }
        return a !== JSON.stringify(ExploreHire.offers('xangar_pit', 0)) && names.size;
      });
      check(fresh === 27, 'new faces every few days, all 27 sorts turning up: ' + fresh);
      const lines = await ev(() =>
        Explore._state().allies.map(a => ExploreParty.talk(a, { name: 'Tester' }))
      );
      console.log(lines.join('\n'));
      await ev(() => Explore._bag && Explore._bag());
    }

    if (part === 'fight') {
      const id = args.find(a => CREWS.includes(a)),
        solo = args.includes('solo');
      if (!solo)
        await ev(() =>
          ['orc_urth_great', 'orc_kold_net', 'orc_daimon_axe'].forEach((base, i) =>
            A.addAlly({ key: 'hire_t' + i, base, name: Names.orc('kold', 'm'), tribe: 'kold', level: 0 })
          )
        );
      const map = await ev(
        id =>
          ExploreBands.mapOf(
            ExploreBands.BANDS.find(b => b.id === id),
            Math.floor(A.elapsed() / 1440)
          ),
        id
      );
      await go(map);
      await ev(id => {
        const C = Explore._crews();
        for (let i = C.length; i--; ) if (C[i].b.id !== id) C.splice(i, 1);
        Explore._touchCrew();
      }, id);
      await page.waitForFunction(() => FieldBattle._state() && FieldBattle._state().phase === 'plan');
      await page.waitForTimeout(600);
      await shot(id);
      await ev(() => {
        FieldBattle._auto();
        FieldBattle._speed(12);
      });
      const t0 = Date.now();
      let st;
      while (Date.now() - t0 < 150000) {
        st = await ev(() => FieldBattle._state());
        if (!st || st.phase === 'end') break;
        if (st.phase === 'plan' && st.step === 'act')
          await page.click('[data-b="meditate"]', { timeout: 500 }).catch(() => {});
        await page.waitForTimeout(250);
      }
      check(st && st.phase === 'end', `${id} in ${map}: the fight ended, round ${st && st.round}`);
      if (st) console.log(st.units.map(u => `${u.team} ${u.key}${u.out ? ' (down)' : ''}`).join(', '));
      if (st && st.phase === 'end') {
        await page.click('[data-b="leave"]');
        await page.waitForFunction(() => !FieldBattle.active());
      }
    }
    check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    check(!missing.length, 'nothing missing' + (missing.length ? ': ' + missing.slice(0, 4).join(' ') : ''));
    await b.close();
    process.exit(bad.length ? 1 : 0);
  })().catch(e => {
    console.log('✗ ' + e.message.split('\n')[0]);
    process.exit(1);
  });
