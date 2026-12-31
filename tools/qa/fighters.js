// Albra's named companion fighters (js/explore_fighters.js, docs/companion-fighters-design.md), in the game.
//   node tools/qa/fighters.js [join|lead|press|perks|techs [fighter]]        (all if none)
//     join   how each joins, waits and is found again; Ponn's wage, missed and paid; the badger bought and swapped
//     perks  a led fighter's buttons, and that each ability goes off in a field battle
//     basics each physical technique, a blow at a time; weapons: the weapon ones, who learns which when, the choice
//     press  each technique, pressed by you for a fighter you lead
//     techs  every ability and technique at Champion level, on both sides, and the satchel's list
//   node tools/qa/fighters.js sim <fighter|none> <n> [its level] [the foes' level]   up to n fights (a minute) beside a graduate, the AI playing, for balance
const { launch, boot, OUT } = require('./serve');
const PART = process.argv[2] || '';
const KEYS = ['kazt', 'ponn', 'iestyn', 'my_badger'];
(async () => {
  const { b, page, errs, missing } = await launch({
    viewport:
      PART === 'sim'
        ? { width: 320, height: 420 }
        : process.env.QA_PHONE
          ? { width: 390, height: 780 }
          : { width: 1100, height: 760 }
  });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const wait = ms => page.waitForTimeout(ms);
  const shot = n => page.screenshot({ path: OUT + '/fighters_' + n + '.png' });
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'wrenford', null, {
    timeout: 90000
  });
  await wait(1500);
  const text = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);
  const pick = async t => {
    for (let i = 0; i < 14; i++) {
      const r = await page.evaluate(t => {
        const box = document.querySelector('#explore-screen .ex-say');
        const x = [...box.querySelectorAll('button')].find(q => q.textContent.includes(t));
        if (x && x.disabled) return 'off';
        if (x) return (x.click(), 'ok');
        return box.hidden ? 'shut' : 'page';
      }, t);
      if (r === 'ok') return wait(350);
      if (r !== 'page') throw new Error('no choice "' + t + '" (' + r + '): ' + (await text()).slice(0, 200));
      await page.keyboard.press('e');
      await wait(120);
    }
    throw new Error('no choice "' + t + '"');
  };
  const go = async (m, s) => {
    await page.evaluate(([m, s]) => Explore.enterMap(m, s), [m, s]);
    await wait(1500);
  };
  const party = () =>
    page.evaluate(() =>
      Explore._api()
        .allies()
        .map(a => a.key)
    );
  const comp = k => page.evaluate(k => JSON.parse(JSON.stringify(Explore._api().companion(k))), k);
  const join = (k, o) =>
    page.evaluate(
      ([k, o]) =>
        Explore._api().joinCompanion(
          Object.assign({ key: k, name: k, base: k, wizard: false, level: 0, wins: 0 }, o)
        ),
      [k, o || {}]
    );
  const drop = () => page.evaluate(ks => ks.forEach(k => Explore._api().dropCompanion(k)), KEYS);
  const picks = []; // how often the abilities you pick were picked, and what came of them
  // play a field battle out, the AI in your seat; what floated over heads is kept in window._floats
  const play = async ms => {
    const t0 = Date.now();
    while (Date.now() - t0 < (ms || 200000)) {
      const st = await page.evaluate(() => FieldBattle._state());
      if (!st) return true;
      if (st.phase === 'plan' && st.step === 'act') await page.click('[data-b="meditate"]').catch(() => {});
      if (st.phase === 'end') {
        const log = await page.evaluate(() => JSON.stringify(FieldBattle._log()));
        picks.push(
          ...(log.match(
            /"pick":"[^"]*(Overwatch|Hold the Line|Burrow|Shield Bash|Cleave|Pinning Shot)[^"]*/g
          ) || [])
        );
        await page.click('[data-b="leave"]').catch(() => {});
        await wait(400);
        return true;
      }
      await wait(100);
    }
    return false;
  };
  // a fight where you stand: you, these companions, those foes
  const fight = foes =>
    page.evaluate(foes => {
      const me = Explore._wizTile(),
        { tx, ty } = me;
      const A = Explore._api();
      const units = [{ key: 'hero', hero: true, team: 'A', hp: defOf('hero').hp, tx, ty }].concat(
        A.partyUnits(tx, ty)
      );
      foes.forEach((f, i) => {
        const p = FieldBattle.spotNear(me.tx, me.ty, 3, 6) || { tx: me.tx + 4, ty: me.ty + i };
        units.push(Object.assign({ team: 'B', tag: 'foe', tx: p.tx, ty: p.ty }, f));
      });
      window._res = null;
      return FieldBattle.start({ title: 'QA', units, cx: tx, cy: ty, onEnd: r => (window._res = r) });
    }, foes);

  if (!PART || PART === 'join') {
    await page.evaluate(() => Explore._purse(2000));
    // Ponn on the quay
    await go('gilden', 'quay');
    await page.evaluate(() => Explore._talk(Explore._npcs().find(n => n.role === 'cf_ponn' && !n.gone)));
    await wait(300);
    check(/onion/.test(await text()), 'Ponn is on the quay with an onion');
    await shot('ponn');
    await pick('And if someone');
    await pick('I see');
    await pick('Hire her');
    check((await party()).includes('ponn'), 'Ponn hired');
    check((await page.evaluate(() => Explore._api().purse())) === 2000 - 240, 'her fee paid');
    await page.keyboard.press('Escape');
    await page.evaluate(() => Explore._pass(1440));
    await wait(4000);
    check((await page.evaluate(() => Explore._api().purse())) === 2000 - 240 - 24, 'her wage at dawn');
    await page.evaluate(() => (Explore._purse(0), Explore._pass(1440)));
    await wait(4000);
    check((await comp('ponn')).unpaid === true, 'an empty purse: unpaid');
    check(
      !(await page.evaluate(() => Explore._api().partyUnits(5, 5).length)),
      'unpaid, she sits out the fight'
    );
    await page.evaluate(() => {
      Explore._purse(100);
      Explore._talkAlly(Explore._allies().findIndex(a => a.key === 'ponn'));
    });
    await pick('Pay her');
    check(!(await comp('ponn')).unpaid, 'paid up again');
    // Iestyn, only after a year of the wood
    await go('elfhome', 'centre');
    check(
      !(await page.evaluate(() => {
        const n = Explore._npcs().find(q => q.role === 'cf_iestyn');
        return !!n && !ExploreFighters.absent(n, Explore._api());
      })),
      'no Iestyn before a forest year'
    );
    await page.evaluate(() => (Explore._api().quest('forest').years = 1));
    await go('elfhome', 'centre');
    await page.evaluate(() => Explore._talk(Explore._npcs().find(n => n.role === 'cf_iestyn' && !n.gone)));
    await wait(300);
    await shot('iestyn');
    await pick('Come with me');
    check((await party()).includes('iestyn'), 'Iestyn joined');
    // Kazt on the road
    await page.evaluate(() => {
      const api = Explore._api();
      window._cb = null;
      const real = api.battle;
      api.battle = o => ((api.battle = real), o.onWin());
      ExploreFighters.wagon(
        api,
        { arena: 'road' },
        { done: x => (window._cb = ['done', x]), lost: () => (window._cb = ['lost']) }
      );
    });
    await wait(300);
    await shot('kazt');
    await pick('Help him');
    await pick('Another day');
    await pick('On your way');
    check(JSON.stringify(await page.evaluate(() => window._cb)) === '["done",0]', 'the journey goes on');
    check(!!(await comp('kazt')) && !(await party()).includes('kazt'), 'Kazt waits');
    await go('inn_chepstead', 'start');
    await page.evaluate(() =>
      Explore._enterDoor(Explore._doors().find(d => (d.spec || {}).fixed === 'wayInn'))
    );
    await wait(1800);
    check(
      (await page.evaluate(() => Explore._comps())).some(x => x.key === 'kazt'),
      'at the Wheatsheaf'
    );
    // the badger, at the pens
    await go('anvilmoot', 'gate');
    const bought = await page.evaluate(() => {
      const S = Explore._api().quest('badgers');
      S.reared = [
        {
          name: 'Bramble',
          coat: 'White Tinder',
          sex: 'f',
          grade: 'steady',
          use: 'x',
          colour: 'white',
          pattern: 'tinder',
          fav: 'fire'
        },
        { name: 'Clod', coat: 'Silversoot', sex: 'm', grade: 'steady', use: 'x' },
        { name: 'Sulk', coat: 'Silversoot', sex: 'm', grade: 'wary', use: 'x' }
      ];
      Explore._purse(5000);
      const api = Explore._api();
      const show = () =>
        api.dialog(
          'Badgermaster',
          'x',
          ExploreFighters.badgerChoices(api, S, 'Badgermaster', () => {})
        );
      window._show = show;
      show();
      return true;
    });
    check(bought, 'the Badgermaster offers');
    await pick('Can I keep');
    check(!/Sulk/.test(await text()), 'only the Steady ones');
    await pick('Bramble');
    let bd = await comp('my_badger');
    check(bd && bd.name === 'Bramble' && bd.fav === 'fire', 'Bramble is yours, fond of fire');
    await page.evaluate(() => (Explore._api().companion('my_badger').wins = 5));
    await page.evaluate(() => window._show());
    await pick('different badger');
    await pick('Clod');
    bd = await comp('my_badger');
    check(
      bd.name === 'Clod' && bd.wins === 0 && bd.fav,
      'Clod out, a stranger; its favourite worked out from its coat'
    );
    await page.evaluate(() => window._show());
    await pick('different badger');
    await pick('Bramble');
    bd = await comp('my_badger');
    check(bd.name === 'Bramble' && bd.wins === 5, 'Bramble back, her wins remembered');
    check((await page.evaluate(() => Explore._api().purse())) === 5000 - 2 * 480, 'each paid for once');
    await wait(1500);
    const art = await page.evaluate(
      () => (ExploreFighters.artOf(Explore._api().companion('my_badger')) || {}).sprite || ''
    );
    check(art.startsWith('data:'), 'in her own coat');
    await shot('party');
    // sent home, each is at one of their homes
    for (const [k, m, s] of [
      ['ponn', 'gilden', 'quay'],
      ['iestyn', 'elfhome', 'centre'],
      ['my_badger', 'anvilmoot', 'gate']
    ]) {
      await page.evaluate(k => {
        const al = Explore._api().companion(k);
        Explore._api().dropCompanion(k);
        Explore._api().joinCompanion(Object.assign(al, { wait: true }));
      }, k);
      await go(m, s);
      const w = await page.evaluate(() => Explore._comps());
      check(
        w.some(x => x.key === k && !x.blocked),
        k + ' waits at ' + m
      );
    }
  }

  if (!PART || PART === 'perks') {
    await go('hollowmere', 'start');
    await page.evaluate(() => {
      window._floats = [];
      const was = window.addFloat;
      window.addFloat = function (x, y, t) {
        window._floats.push(String(t));
        return was.apply(this, arguments);
      };
    });
    const S = [
      { key: 'soldier', level: 1 },
      { key: 'soldier', level: 1 },
      { key: 'soldier', level: 1 }
    ];
    for (const [k, want, foes] of [
      ['kazt', /Holds the line|line/i, S],
      ['ponn', /Steps in/, S],
      ['iestyn', /Stopped|Nobody came|Overwatch/i, S],
      ['my_badger', /Stirred|Roused|Sulk|badger|🦡/i, S]
    ]) {
      if (process.argv[3] && process.argv[3] !== k) continue;
      await drop();
      await join(k, k === 'my_badger' ? { fav: 'fire' } : {});
      let ok = false,
        tries = 0;
      while (!ok && tries++ < 4) {
        await page.evaluate(() => (window._floats = FieldBattle._said = []));
        const st = await fight(foes);
        if (!st) {
          check(false, k + ': the fight did not start');
          break;
        }
        await page.waitForFunction(() => (FieldBattle._state() || {}).phase === 'plan', null, {
          timeout: 30000
        });
        if (tries === 1) await shot('fight_' + k);
        await page.evaluate(() => (FieldBattle._auto(), FieldBattle._speed(10)));
        if (!(await play())) break;
        const fl = await page.evaluate(() => window._floats.concat(FieldBattle._said || []));
        ok = fl.some(t => want.test(t));
        if (!ok && tries === 4) console.log([...new Set(fl)].slice(0, 60).join(' | '));
      }
      check(ok, k + "'s ability goes off (" + tries + ' fights)');
    }
  }

  if (!PART || PART === 'lead') {
    await go('hollowmere', 'start');
    for (const [k, name, mine] of [
      ['kazt', 'Kazt', 'Hold the line'],
      ['iestyn', 'Iestyn', 'Overwatch'],
      ['ponn', 'Ponn', 'Attack']
    ]) {
      await drop();
      await join(k, { name });
      await fight([{ key: 'soldier', level: 0 }]);
      const planning = who =>
        page.waitForFunction(
          who => {
            const st = FieldBattle._state(),
              p = document.querySelector('#fb-panel');
            return st && st.phase === 'plan' && p && (!who || p.innerText.includes(who));
          },
          who,
          { timeout: 30000 }
        );
      const press = t =>
        page.evaluate(t => {
          const x = [...document.querySelectorAll('#fb-panel button')].find(q => q.textContent.includes(t));
          if (x) x.click();
          return !!x;
        }, t);
      await planning();
      await press(name + ': Trust');
      await press('Meditate');
      await wait(500);
      const t = await page.evaluate(() => document.querySelector('#fb-panel').innerText);
      check(
        /Attack/.test(t) && /Guard/.test(t) && t.includes(mine) && !/Meditate/.test(t),
        'leading ' + name + ': ' + mine
      );
      await shot('lead_' + k);
      check(await press(mine === 'Attack' ? 'Guard' : mine), name + ' given the order');
      await page.evaluate(() => FieldBattle._tapValid()); // aimed, if it wants aiming
      await page.evaluate(() => FieldBattle._speed(10));
      await page
        .waitForFunction(() => (FieldBattle._state() || {}).round > 1, null, { timeout: 40000 })
        .catch(() => {});
      const log = await page.evaluate(() => JSON.stringify(FieldBattle._log().slice(-6)));
      check(
        (await page.evaluate(() => (FieldBattle._state() || {}).round)) > 1,
        'the round plays: ' + log.slice(0, 400)
      );
      const before = errs.length;
      await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
      await wait(500);
      errs.length = before; // breaking it off logs that it was broken off
    }
  }

  // you and someone you lead both end up on the tiles you picked
  if (!PART || PART === 'press' || PART === 'walk') {
    await go('hollowmere', 'start');
    await drop();
    await join('kazt', { level: 0 });
    const far = await page.evaluate(() => {
      const me = Explore._wizTile();
      return FieldBattle.spotNear(me.tx, me.ty, 8, 9);
    });
    await fight([{ key: 'archer', level: 0, ...far }]);
    await page.waitForFunction(() => (FieldBattle._state() || {}).phase === 'plan', null, { timeout: 30000 });
    const click = t =>
      page.evaluate(t => {
        const x = [...document.querySelectorAll('#fb-panel button')].find(q => q.textContent.includes(t));
        if (x) x.click();
      }, t);
    await click(': Trust');
    const far3 = () =>
      page.evaluate(() => {
        const [a, ...r] = FieldBattle._spots(),
          t = r.filter(p => Math.abs(p[0] - a[0]) === 2 && p[1] === a[1])[0] || r[r.length - 1];
        FieldBattle._stand(...t);
        return t;
      });
    const mine = await far3();
    await click('Meditate');
    await wait(300);
    const his = await far3();
    await click('Guard');
    await page.evaluate(() => FieldBattle._speed(10));
    await page.waitForFunction(() => (FieldBattle._state() || {}).round > 1, null, { timeout: 40000 });
    const at = await page.evaluate(() => FieldBattle._state().units.map(u => [u.tx, u.ty].join()));
    check(at[0] === mine.join() && at[1] === his.join(), `you walked to ${mine}, Kazt to ${his} (${at})`);
    const n = errs.length;
    await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
    await wait(400);
    errs.length = n;
  }

  // a led fighter's techniques, pressed one after another: each is what they do that round
  if (!PART || PART === 'press') {
    await go('hollowmere', 'start');
    for (const [k, base, list] of [
      ['kazt', null, ['Shield Bash', 'Taunt']],
      ['guard', 'soldier', ['Protect']],
      ['red_tusk', 'xg_champion', ['Taunt', 'Cleave']],
      ['spear', 'halberdier', ['Second Rank']],
      ['point', 'tusk_spear', ['Set Spear']],
      ['maul', 'deep_thane', ['Stagger', 'Crushing Blow']],
      ['fists', 'xg_brawler', ['Takedown']],
      ['boar', 'orc', ['Charge']],
      ['bow', 'deep_bolter', ['Steady Aim', 'Covering Shot']],
      ['longbow', 'archer', ['Twin Shot', 'Pinning Shot']],
      ['staff', 'hm_warden', ['Harry', 'Spellbreaker']]
    ]) {
      if (process.argv[3] && process.argv[3] !== k) continue;
      await drop();
      await join('kazt', { level: 3, wins: 15, lead: true });
      if (base)
        await page.evaluate(b => {
          // Kazt, for this fight, with another fighter's arms
          window._kz = window._kz || JSON.parse(JSON.stringify(FIGHTER_DEFS.kazt));
          Object.assign(FIGHTER_DEFS.kazt, { perk: undefined, tauntBlow: undefined }, FIGHTER_DEFS[b]);
        }, base);
      const plan = n =>
        page.waitForFunction(
          n => {
            const st = FieldBattle._state();
            return st && (st.phase === 'end' || (st.phase === 'plan' && st.round >= n));
          },
          n,
          { timeout: 40000 }
        );
      const press = t =>
        page.evaluate(t => {
          const x = [...document.querySelectorAll('#fb-panel button')].find(q => q.textContent.trim() === t);
          if (x && !x.disabled) x.click();
          return !!x && !x.disabled;
        }, t);
      // a Charge wants room for its run, and a Second Rank a gap: one foe, three tiles off, held there
      const room = k === 'boar' || k === 'spear';
      const at = await page.evaluate(() => {
        const me = Explore._wizTile();
        return FieldBattle.spotNear(me.tx, me.ty, 3, 3);
      });
      await fight(
        room
          ? [{ key: 'archer', level: 0, ...at }]
          : [
              { key: 'soldier', level: 0 },
              { key: 'soldier', level: 0 }
            ]
      );
      await plan(1);
      await page.evaluate(rooted => {
        for (const w of PLAYERS) gs[w].hp = gs[w].maxHp = 400;
        // you Meditate every round
        window.canMeditate = () => true;
        if (rooted) gs.p3.effects.push({ id: 'qa', type: 'snare', kind: 'gear', root: true, name: 'Held' });
      }, room); // it can't come and meet them
      if (!(await page.evaluate(() => /Techniques/.test(document.querySelector('#fb-panel').innerText)))) {
        await page.evaluate(() =>
          [...document.querySelectorAll('#fb-panel button')].find(q => /: Trust/.test(q.textContent))?.click()
        );
      }
      const left = list.slice(),
        did = [];
      for (let r = 1; r < 12 && left.length; r++) {
        await plan(r);
        await press('Meditate');
        await wait(300);
        if (r === 1) await shot('press_' + k);
        const t = left[0];
        let ok = await press(t);
        await wait(120);
        const st = await page.evaluate(() => FieldBattle._state().step);
        if (ok && /target|ally/.test(st || '')) {
          ok = await page.evaluate(() => FieldBattle._tapValid());
          if (!ok) {
            // from another tile, then
            await press('↩ Back');
            const spots = await page.evaluate(() => FieldBattle._spots());
            if (process.env.QA_DEBUG)
              console.log(
                t,
                spots.length,
                JSON.stringify(
                  await page.evaluate(() => FieldBattle._state().units.map(u => [u.key, u.tx, u.ty]))
                ),
                JSON.stringify(spots)
              );
            for (const [x, y] of spots) {
              await page.evaluate(([x, y]) => FieldBattle._stand(x, y), [x, y]);
              await press(t);
              if (process.env.QA_DEBUG)
                console.log(
                  x,
                  y,
                  await page.evaluate(() =>
                    document.querySelector('#fb-panel .fb-body').innerText.replace(/\s+/g, ' ').slice(0, 160)
                  )
                );
              ok = await page.evaluate(() => FieldBattle._tapValid());
              if (ok) break;
              await press('↩ Back');
            }
          }
        }
        if (ok) did.push(left.shift());
        else await press('Guard');
        await page.evaluate(() => FieldBattle._speed(12));
        await plan(r + 1).catch(async e => {
          await shot('stuck_' + k);
          console.log('stuck', JSON.stringify(await page.evaluate(() => FieldBattle._state())).slice(0, 900));
          throw e;
        });
        // the foe moved, and it came out as a plain Attack: again next round
        const last = did[did.length - 1];
        if (ok && last) {
          const done = await page.evaluate(
            t =>
              FieldBattle._log()
                .flat()
                .some(p => p.key === 'kazt' && p.pick.includes(t)),
            last
          );
          if (!done) left.unshift(did.pop());
        }
      }
      const log = await page.evaluate(() =>
        FieldBattle._log()
          .flat()
          .filter(p => p.key === 'kazt')
          .map(p => p.pick)
      );
      for (const t of list)
        check(did.includes(t) && log.some(p => p.includes(t)), (base || k) + ' led: ' + t);
      if (list.some(t => !log.some(p => p.includes(t)))) console.log('      ' + log.join(' | '));
      const n = errs.length;
      await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
      await wait(400);
      errs.length = n;
      if (base)
        await page.evaluate(() => Object.assign(FIGHTER_DEFS.kazt, { tauntBlow: undefined }, window._kz));
    }
  }

  // each physical technique's effect, one blow at a time
  // the weapon techniques: which is learnt when, the choice, and what the five newest do to a blow
  if (!PART || PART === 'weapons') {
    await go('hollowmere', 'start');
    await drop();
    await fight([
      { key: 'deep_delver', level: 2, basics: [] },
      { key: 'archer', level: 2, basics: [] }
    ]);
    await page.waitForFunction(() => (FieldBattle._state() || {}).phase === 'plan', null, { timeout: 30000 });
    const got = await page.evaluate(() => {
      const [, a, b] = PLAYERS, // `b` (the archer) uses it on `a`
        was = { r: _rng, wait: combatTimeout, lunge, proj: spawnProj },
        out = {};
      _rng = () => 0.45;
      combatTimeout = () => 0;
      lunge = (w, d, f) => f();
      spawnProj = (x, y, x2, y2, k, c, f) => f();
      const use = (tech, o, wiz) => {
        o = o || {};
        for (const w of [a, b]) {
          gs[w].cfg = Object.assign({}, gs[w].cfg, { armour: null, phys: { atk: 20 } });
          delete gs[w].cfg.trait;
          Object.assign(gs[w], { hp: 200, maxHp: 200, effects: [], shield: 0 });
        }
        if (o.bow) gs[b].cfg.trait = 'ranged';
        gs.roundActs = o.guard ? { [a]: { act: 'guard' } } : {};
        if (o.buff) gs[a].effects.push({ id: 'q', type: 'regen', kind: 'buff' });
        const act = Object.assign({ act: 'attack', cat: 'damage', tech, target: a }, o.more);
        executeAction(b, act, () => {});
        return [200 - gs[a].hp, 200 - gs[b].hp];
      };
      out.crush = [use('crush'), use('crush', { guard: true }), use(null, { guard: true })];
      out.breaker = [use('breaker'), use('breaker', { buff: true })];
      out.brace = [use('brace'), use('brace', { guard: true })];
      // whoever runs onto the point is off balance, unless they Guarded
      out.point = [false, true].map(guard => (use('brace', { guard }), !!effectsOf(gs[a], 'offbalance')[0]));
      out.first = actionPriority({ cat: 'damage', tech: 'brace' }) < actionPriority({ cat: 'damage' });
      out.twin = use('twin', { bow: true });
      out.suppress = use('suppress', { bow: true });
      // the one shot at shoots back
      gs[a].cfg.trait = 'ranged';
      const h = gs[b].hp;
      executeAction(a, { act: 'attack', cat: 'damage', target: b }, () => {});
      out.after = h - gs[b].hp;
      _rng = was.r;
      combatTimeout = was.wait;
      lunge = was.lunge;
      spawnProj = was.proj;
      // who learns what, and when
      const seen = new Set();
      for (let i = 0; i < 40; i++) seen.add(JSON.stringify(trainedCfg('soldier', 2, []).techs));
      out.either = [...seen].sort();
      out.lead = JSON.stringify(trainedCfg('knight', 1, [], 'protect').techs);
      out.unchosen = techsAt(trainedCfg('soldier', 2, [], null).techs, 2).length;
      out.champ = techsAt(trainedCfg('soldier', 3, [], null).techs, 3).length;
      out.choice = [1, 2, 3]
        .map(l => !!techChoice('soldier', l, null))
        .concat(!!techChoice('soldier', 2, 'bash'));
      out.boar = JSON.stringify(trainedCfg('tusk_boar', 2, [], null).techs);
      out.pool = Object.keys(BASICS).some(k => TECHS[k]);
      return out;
    });
    const want = {
      crush: [
        [17, 0],
        [9, 0],
        [0, 20]
      ],
      breaker: [
        [20, 0],
        [27, 0]
      ],
      brace: [
        [40, 0],
        [0, 0]
      ],
      first: true,
      twin: [12, 0],
      point: [true, false],
      suppress: [15, 0],
      after: 10,
      either: ['{"bash":2,"protect":3}', '{"bash":3,"protect":2}'],
      lead: '{"bash":3,"protect":1}',
      unchosen: 0,
      champ: 2,
      choice: [false, true, false, false],
      boar: '{"charge":2}',
      pool: false
    };
    for (const k in want)
      check(
        JSON.stringify(got[k]) === JSON.stringify(want[k]),
        'weapon techniques, ' + k + ' ' + JSON.stringify(got[k])
      );
    const n = errs.length;
    await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
    await wait(400);
    errs.length = n;
    // the choice, on a companion's page in the satchel
    // a named companion's physical techniques are set and shown from the start, and Veteran brings no choice yet
    await join('kazt', { level: 1, wins: 4 });
    await page.keyboard.press('i');
    await wait(500);
    await page.evaluate(() => document.querySelector('#explore-screen [data-tab="tech"]')?.click());
    await wait(300);
    const vet = await page.$$eval('.tp-n', x =>
      x.map(b => b.className.match(/tp-(have|later|choose)/)[1] + ' ' + b.textContent.trim())
    );
    check(
      vet.includes('have Rock Steady') &&
        vet.includes('later Riposte') &&
        !vet.some(t => /^choose|gift/.test(t)),
      'Kazt at Veteran: ' + vet.join(', ')
    );
    await shot('veteran');
    // the satchel opens on the tab you left it on
    await page.evaluate(() => document.querySelector('#explore-screen [data-tab="party"]')?.click());
    await page.keyboard.press('Escape');
    await wait(300);
    await drop();
    await join('kazt', { level: 2, wins: 8 });
    await page.evaluate(() =>
      document.querySelector('#explore-screen #ex-bag, #explore-screen [title^="Satchel"]')?.click()
    );
    if (!(await page.$('#explore-screen .iv'))) await page.keyboard.press('i');
    await wait(500);
    await page.evaluate(() => [...document.querySelectorAll('#explore-screen .iv-party button')][1]?.click());
    await wait(300);
    await shot('party');
    await page.click('.iv-techs [data-tab="tech"]');
    await wait(300);
    const opts = await page.$$eval('.tp-choose[data-tp]', x => x.map(b => b.textContent.trim()));
    check(opts.join() === 'Shield Bash,Taunt', 'the Techniques tab offers the choice: ' + opts.join(' / '));
    await shot('choice');
    await page.click('[data-tp="taunt"]');
    await page.click('[data-tplearn="taunt"]');
    await wait(300);
    const now = await comp('kazt'),
      after = await page.$$eval('.tp-n', x =>
        x.map(b => b.className.match(/tp-(have|later|choose)/)[1] + ' ' + b.textContent)
      );
    check(
      now.tech === 'taunt' && after.includes('have Taunt') && after.includes('later Shield Bash'),
      'Kazt learnt Taunt, Shield Bash to come: ' + after.join(', ')
    );
    // every icon there is, and nothing off the side of the screen
    const icons = await page.evaluate(() => ({
      none: Object.keys(TECHS)
        .concat(Object.keys(BASICS))
        .map(t => 'tech_' + t)
        .concat(Object.keys(PERKS).map(p => 'perk_' + p))
        .filter(i => !document.getElementById('wi-' + i)),
      wide: [...document.querySelectorAll('.tp *')].some(x => x.getBoundingClientRect().right > innerWidth)
    }));
    check(!icons.none.length && !icons.wide, 'an icon for every technique, all on the screen ' + icons.none);
    await page.keyboard.press('Escape');
    await wait(300);
  }
  if (!PART || PART === 'basics') {
    await go('hollowmere', 'start');
    await drop();
    await fight([
      { key: 'soldier', level: 1, basics: [] },
      { key: 'halberdier', level: 1, basics: [] }
    ]);
    await page.waitForFunction(() => (FieldBattle._state() || {}).phase === 'plan', null, { timeout: 30000 });
    const got = await page.evaluate(() => {
      const [, a, b] = PLAYERS, // two foes: `b` hits `a`
        out = {},
        was = _rng;
      const set = (w, ids) => {
        gs[w].cfg = Object.assign({}, gs[w].cfg, { basics: ids });
        Object.assign(gs[w], {
          hp: gs[w].maxHp,
          spent: false,
          blooded: true,
          effects: gs[w].effects.filter(e => e.kind === 'gear')
        });
      };
      const both = (id, who, f) => [[], [id]].map(ids => (set(a, []), set(b, []), set(who, ids), f()));
      const lost = f => {
        const h = gs[a].hp;
        f();
        return h - gs[a].hp;
      };
      const blow = {
        elem: 'earth',
        tier: 2,
        power: 8,
        dmgKind: 'physical',
        melee: true,
        hafted: true,
        noRiders: true
      };
      const hit = o => () => lost(() => elemStrike(b, [a], Object.assign({}, blow, o)));
      _rng = () => 0.5;
      out.resolute = both('resolute', a, hit({}));
      out.soul = both(
        'soul',
        a,
        hit({ elem: 'fire', dmgKind: 'magic', melee: false, hafted: false, power: 10 })
      );
      out.first = both('first', b, () => ((gs[b].blooded = false), hit({})()));
      out.grit = both('grit', a, () => (elemIncoming(a, 500, 'fire', '', '#fff', true), gs[a].hp));
      out.gritOnce = (elemIncoming(a, 500, 'fire', '', '#fff', true), gs[a].hp);
      out.endurance = both('endurance', a, () => {
        gs[a].hp = gs[a].lowHp = 10;
        secondWind(a);
        secondWind(a);
        return gs[a].hp;
      });
      out.stomach = both('stomach', a, () =>
        lost(() => {
          gs[a].effects.push({
            id: 'q',
            type: 'dot',
            kind: 'curse',
            dmg: 8,
            bypassWard: true,
            rounds: 2,
            from: b,
            icon: ''
          });
          elemTickEffects(a);
        })
      );
      out.steady = both('steady', a, () => (pinDown(b, a, true), effectsOf(gs[a], 'offbalance').length));
      out.grip = both('grip', b, () => fullGrip(b));
      out.kept = both('kept', a, () => {
        _rng = () => 0.007; // a common suit breaks at 0.01, a Well Kept one at 0.005
        gs[a].effects.forEach(e => e.type === 'armour' && (e.broken = false));
        armourTakes(a, 8);
        return armourBrokeFor(a);
      });
      _rng = was;
      return out;
    });
    console.log('      ' + JSON.stringify(got));
    const [r, so, f, e, m] = ['resolute', 'soul', 'first', 'endurance', 'stomach'].map(k => got[k]);
    check(r[1] === r[0] - 1, 'Resolute takes 1 less');
    check(so[1] === 8 && so[0] === 10, 'Strong Soul takes a fifth less of a spell');
    check(f[1] === f[0] + 3, 'First Blood does 3 more');
    check(got.grit.join() === '0,1' && got.gritOnce === 0, 'Grit holds once');
    check(e[0] === 10 && e[1] > 15 && e[1] < 22, 'Endurance mends a quarter, once');
    check(m[0] === 8 && m[1] === 4, 'Iron Stomach halves poison');
    check(got.steady.join() === '1,0' && got.grip.join() === 'false,true', 'Rock Steady, Iron Grip');
    check(got.kept.join() === 'true,false', 'Well Kept armour holds');
    const n = errs.length;
    await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
    await wait(400);
    errs.length = n;
    // a hireling keeps theirs, mends with Stamina, and has Grit back after a night's sleep
    const party = await page.evaluate(() => {
      const A = Explore._api();
      A.addAlly({ key: 'soldier', name: 'Tam', level: 3, basics: ['stamina', 'grit'], hp: 20, spent: true });
      const al = A.allies().find(x => x.name === 'Tam'),
        o = { hp0: al.hp };
      Explore._pass(120);
      o.hp1 = al.hp;
      A.sleep('bed');
      o.spent = !!al.spent;
      A.addAlly({ key: 'knight', name: 'Wyn', level: 3 });
      A.partyUnits(5, 5);
      const w = A.allies().find(x => x.name === 'Wyn');
      o.wyn = w && w.basics && w.basics.length;
      return o;
    });
    console.log('      ' + JSON.stringify(party));
    check(party.hp1 > party.hp0 && !party.spent && party.wyn === 2, 'Stamina, a rest, and theirs for good');
  }

  if (!PART || PART === 'techs') {
    await go('hollowmere', 'start');
    await page.evaluate(() => {
      window._floats = [];
      const was = window.addFloat;
      window.addFloat = function (x, y, t) {
        window._floats.push(String(t));
        return was.apply(this, arguments);
      };
    });
    const foes = [
      ['soldier', 2],
      ['soldier', 2],
      ['halberdier', 2],
      ['halberdier', 2],
      ['archer', 2],
      ['archer', 2]
    ].map(([key, level], i) => ({
      key,
      level,
      basics: [],
      tech: ['bash', 'protect', 'rank', 'brace', 'pin', 'twin'][i]
    }));
    // the physical techniques (BASICS): one at Veteran, another at Champion, and what each one does
    const kn = await page.evaluate(() => {
      const many = (k, yours) => Array.from({ length: 1500 }, () => basicsFor(k, yours)),
        all = many('soldier', true),
        foe = many('soldier'),
        bow = many('archer', true).flat(),
        n = (b, lv) => exploreFighterCfg({ key: 'soldier', level: lv, basics: b }),
        ids = [...new Set(all.flat())];
      return {
        ids,
        two: all.every(b => b.length === 2 && b[0] !== b[1]),
        once: all.every(b => !(b.includes('grit') && b.includes('endurance'))),
        foe: !foe.flat().some(x => x === 'stamina' || x === 'kept'),
        bow: bow.includes('keen') && !['strong', 'grip', 'riposte'].some(x => bow.includes(x)),
        named: ['kazt', 'ponn', 'iestyn', 'xg_champion', 'tusk_boar', 'prefect'].every(
          k => !basicsFor(k).length
        ),
        grow: [0, 1, 2, 3].map(lv => n(['tough', 'strong'], lv).basics.length).join(),
        tough: [n([], 1).hp, n(['tough'], 1).hp],
        strong: [n([], 1).phys.atk, n(['strong'], 1).phys.atk],
        bare: exploreFighterCfg({ key: 'soldier', level: 3, bare: true }).basics.length,
        clean: !FIGHTER_DEFS.soldier.basics && FIGHTER_DEFS.soldier.techs.length === 2
      };
    });
    console.log('      ' + JSON.stringify(kn));
    check(kn.two && kn.once && kn.ids.length === 15, 'two each, never the same, never Grit and Endurance');
    check(kn.foe && kn.bow && kn.named, 'each to whom it suits; named fighters keep their own');
    check(kn.grow === '0,1,1,2' && !kn.bare && kn.clean, 'one at Veteran, another at Champion');
    check(kn.tough[1] > kn.tough[0] && kn.strong[1] === kn.strong[0] + 1, 'Tough and Strong');
    const seen = {},
      floats = [];
    for (const [k, fav] of [['kazt'], ['ponn'], ['iestyn'], ['my_badger', 'fire']]) {
      if (process.argv[3] && process.argv[3] !== k) continue;
      await drop();
      await join(k, { level: 3, wins: 15, ...(fav ? { fav } : {}) });
      // two fights each, and up to three more till they've used what they learn at Champion
      const own = {
        kazt: ['Shield Bash'],
        ponn: ['Cleave'],
        iestyn: ['Pinning Shot', 'Twin Shot'],
        my_badger: ['Burrow']
      }[k];
      for (let i = 0; i < 5 && (i < 2 || own.some(o => !seen[k + ' ' + o])); i++) {
        if (!(await fight(foes))) continue;
        await page.waitForFunction(() => (FieldBattle._state() || {}).phase === 'plan', null, {
          timeout: 30000
        });
        await page.evaluate(() => {
          window._floats.length = 0;
          for (const w of PLAYERS) gs[w].hp = gs[w].maxHp = gs[w].maxHp * 3; // long enough to see it all
          FieldBattle._auto();
          FieldBattle._speed(12);
        });
        const t0 = Date.now();
        let log = [];
        while (Date.now() - t0 < 25000) {
          const st = await page.evaluate(() => [FieldBattle._state(), FieldBattle._log()]);
          if (!st[0]) break;
          log = st[1];
          if (st[0].phase === 'end') break;
          if (st[0].phase === 'plan' && st[0].step === 'act')
            await page.click('[data-b="meditate"]', { timeout: 500 }).catch(() => {});
          await wait(150);
        }
        for (const p of log.flat()) {
          const m = p.pick.match(
            /Overwatch|Hold the Line|Burrow|Shield Bash|Cleave|Pinning Shot|Second Rank|Stagger|Charge|Takedown|Steady Aim|Harry|Protect|Taunt|Twin Shot|Set Spear/
          );
          if (m) {
            const n = p.key + ' ' + m[0] + (/\(/.test(p.pick) ? ' (lost)' : '');
            seen[n] = (seen[n] || 0) + 1;
          }
        }
        floats.push(...(await page.evaluate(() => window._floats)));
        const n = errs.length;
        await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('qa'));
        await wait(400);
        errs.length = n; // breaking it off logs that it was broken off
      }
    }
    console.log(JSON.stringify(seen));
    const some = re => floats.filter(t => re.test(t)).length;
    for (const n of [
      'kazt Shield Bash',
      'kazt Hold the Line',
      'ponn Cleave',
      'iestyn Overwatch',
      'iestyn Pinning Shot',
      'my_badger Burrow',
      'soldier Shield Bash',
      'halberdier Second Rank',
      'soldier Protect',
      'kazt Taunt',
      'iestyn Twin Shot',
      'halberdier Set Spear',
      'archer Twin Shot',
      'ponn Taunt',
      'archer Pinning Shot'
    ].filter(n => !process.argv[3] || n.startsWith(process.argv[3])))
      check(seen[n], n + ': ' + (seen[n] || 0));
    for (const [n, re] of [
      ['off balance', /Off balance/],
      ['slammed', /Slammed/],
      ['pinned', /Pinned/],
      ['steps in', /Steps in/],
      ['strikes back', /Strikes back/],
      ['behind his shield', /Behind his shield/]
    ])
      console.log('      ' + n + ' ' + some(re));
    for (const k of process.argv[3] && process.argv[3] !== 'grows' ? [] : ['ponn', 'my_badger', 'kazt']) {
      await drop();
      await join(k, { level: 1, wins: 4, fav: 'fire' });
      await page.evaluate(() => {
        Explore._api();
        document.querySelector('#explore-screen [data-act="bag"], #explore-screen .ex-bagbtn')?.click();
      });
      await wait(200);
      const open = await page.evaluate(
        () => !!(document.querySelector('#explore-screen .iv') || {}).offsetParent
      );
      if (!open) await page.keyboard.press('i');
      await wait(300);
      await page.evaluate(() => {
        const f = [...document.querySelectorAll('#explore-screen .iv-party button')];
        f[f.length - 1].click();
      });
      await wait(300);
      const arms = await page.evaluate(
        () => (document.querySelector('#explore-screen .iv-arms') || {}).innerText || ''
      );
      check(
        (k === 'kazt'
          ? /axe[^]*Half Plate[^]*Takes 4[^]*Shield/i
          : k === 'ponn'
            ? /axe[^]*Attack 7[^]*Brigandine[^]*Takes 3/
            : /Teeth[^]*Attack 6[^]*None/
        ).test(arms),
        k + "'s arms: " + arms.replace(/\s+/g, ' ')
      );
      await page.click('.iv-techs [data-tab="tech"]');
      const later = await page.$$eval('.tp-later', x => x.length);
      check(later >= (k === 'my_badger' ? 2 : 3), k + '’s path shows what’s to come (' + later + ')');
      await shot('grows_' + k);
      await page.click('[data-tab="party"]');
      await page.keyboard.press('Escape');
      await wait(300);
    }
  }

  // `<fighter>-` plays them with their ability taken away, to see what it's worth
  if (PART === 'sim') {
    const k = process.argv[3].replace('-', ''),
      bare = process.argv[3].endsWith('-'),
      n = +process.argv[4] || 6,
      lv = +process.argv[5] || 0,
      foeLv = process.argv[6] == null ? 1 : +process.argv[6];
    await go('hollowmere', 'start');
    if (bare) await page.evaluate(k => void delete FIGHTER_DEFS[k].perk, k);
    let won = 0,
      lost = 0,
      rounds = 0,
      done = 0;
    const t0 = Date.now(); // as many of the n as fit in about a minute
    for (let i = 0; i < n && Date.now() - t0 < 65000; i++) {
      await drop();
      if (k !== 'none') await join(k, Object.assign({ level: lv }, k === 'my_badger' ? { fav: 'fire' } : {}));
      const st = await fight([
        { key: 'soldier', level: foeLv },
        { key: 'soldier', level: foeLv },
        { key: 'archer', level: foeLv },
        { key: 'halberdier', level: foeLv }
      ]);
      if (!st) continue;
      await page.evaluate(() => (FieldBattle._auto(), FieldBattle._speed(30)));
      await play();
      const r = await page.evaluate(
        () => window._res && { w: window._res.won, hp: window._res.heroHp, r: window._res.rounds }
      );
      if (!r) continue;
      done++;
      won += r.w ? 1 : 0;
      lost += r.hp || 0;
      rounds += r.r || 0;
    }
    console.log(
      process.argv[3],
      'level ' + lv + ' v ' + foeLv,
      'fights',
      done,
      'won',
      won,
      'your HP left',
      (lost / done).toFixed(1),
      picks.length
        ? 'ability ' + picks.length + ', nobody came ' + picks.filter(x => /Nobody/.test(x)).length
        : '',
      'rounds',
      (rounds / done).toFixed(1)
    );
  }
  check(!errs.length, 'no errors ' + JSON.stringify(errs.slice(0, 5)).slice(0, 900));
  check(![...missing].length, 'nothing missing ' + [...missing].slice(0, 5).join(' '));
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('BROKE', e);
  process.exit(1);
});
