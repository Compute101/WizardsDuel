// Sylvara's quest, Galewood and Briar (js/explore_sylvara.js), played through in the game by its own talk and maps.
//   node tools/qa/sylvara.js [one|two|three|ends|song|sim]   (a part, to run a few at once; one to ends if none)
//     one    Act I: Olwen, the three signs, the wood's map, Old Skrit, Hrothna
//     two    Act II: the felling camp by each of its ways, the turn, the overrun camp
//     three  Act III: Olwen, the rally, the way through the camp to the heart, Ysbail
//     ends   each ending: its scene, home, Olwen, Rootsong, the scars, the Licence
//     song   Rootsong in a field battle: sung when the party's hurt, everyone mends, she's rooted
//     camp <n> | night <n> | path <n>   Act II's fights n times: Grunna's band; the thorns, her people out first; or not
//     sim <n> [0-4 friends]   the last fight n times, played by the AI, with that many of the four rallied
const { launch, boot } = require('./serve');
const OUT = process.env.QA_OUT || 'qa_out';
const PART = process.argv[2] || '';
(async () => {
  const { b, page, errs, missing } = await launch({
    viewport: process.env.QA_PHONE ? { width: 390, height: 780 } : { width: 1100, height: 760 }
  });
  let bad = 0;
  const check = (ok, what) => {
    if (!ok) bad++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  };
  const part = p => (!PART && p !== 'sim') || PART === p;
  await boot(page);
  await page.evaluate(() => Explore.open({ briar: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'elfhome', null, {
    timeout: 90000
  });
  await page.waitForTimeout(1500);
  const shot = n => page.screenshot({ path: OUT + '/syl_' + n + '.png' });
  const text = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);
  const wait = ms => page.waitForTimeout(ms);
  const id = () => page.evaluate(() => Explore._mapId());
  // a choice in the dialog box, reading on through its pages
  const pick = async t => {
    for (let i = 0; i < 12; i++) {
      const r = await page.evaluate(t => {
        const box = document.querySelector('#explore-screen .ex-say');
        const x = [...box.querySelectorAll('button')].find(q => q.textContent.includes(t));
        if (x && x.disabled) return 'off';
        if (x) {
          x.click();
          return 'ok';
        }
        return box.hidden ? 'shut' : 'page';
      }, t);
      if (r === 'ok') return wait(350);
      if (r !== 'page') throw new Error('no choice "' + t + '" (' + r + '): ' + (await text()).slice(0, 200));
      await page.keyboard.press('e');
      await wait(120);
    }
    throw new Error('no choice "' + t + '": ' + (await text()).slice(0, 200));
  };
  const jump = async (n, map, at) => {
    await page.evaluate(n => Explore._syl(n) && null, n);
    await page.evaluate(([m, a]) => Explore.enterMap(m, a), [map, at]);
    await wait(1300);
  };
  const s = () => page.evaluate(() => JSON.parse(JSON.stringify(Explore._syl().s)));
  const talk = role =>
    page.evaluate(role => {
      const { api } = Explore._syl(),
        n = Explore._npcs().find(n => n.role === role && !n.gone && !ExploreFolk.absent(n, api));
      if (!n) throw new Error('nobody: ' + role);
      if (Explore._blocked(n.x, n.y + 40) && Explore._blocked(n.x, n.y - 40))
        console.log('walled in: ' + role);
      ExploreFolk.talk(n, api);
    }, role);
  const here = () =>
    page.evaluate(() => {
      const { api } = Explore._syl();
      return Explore._npcs()
        .filter(n => /^syl_/.test(n.role) && !n.gone && !ExploreFolk.absent(n, api))
        .map(n => n.role);
    });
  const touch = lore =>
    page.evaluate(lore => {
      const { api } = Explore._syl(),
        o = Explore._objs().find(o => o.lore === lore);
      if (!o) throw new Error('no ' + lore);
      Explore._place(o.x, o.y + 40);
      if (!SylvaraQuest.inspect(o, api)) throw new Error('nothing to do at ' + lore);
    }, lore);
  // fights: settled at once, won or lost (sim plays them)
  const fights = won =>
    page.evaluate(won => {
      const { api } = Explore._syl();
      window._fights = [];
      api.battle = o => {
        window._fights.push({ title: o.title, foes: o.foes.length, allies: (o.allies || []).length });
        won ? o.onWin && o.onWin() : o.onLose && o.onLose();
      };
    }, won);
  const casts = list =>
    page.evaluate(list => {
      const { api } = Explore._syl();
      window._casts = [];
      api.practise = o => {
        window._casts.push(o.cat);
        return Promise.resolve(list.length ? list.shift() : true);
      };
    }, list);
  const until = (f, ms = 60000, a) => page.waitForFunction(f, a, { timeout: ms, polling: 100 });
  const saying = (t, ms) =>
    until(
      t => {
        const e = document.querySelector('#explore-screen .ex-say');
        return !e.hidden && e.innerText.includes(t);
      },
      ms,
      t
    );
  const fast = () => page.evaluate(() => (ExploreCutscene.speed = 6));
  const reach = async (from, to) =>
    page.evaluate(
      ([from, to]) => {
        // a flood from one spot, on a 16 px grid
        const m = Explore._syl().api.room(),
          G = 16,
          nc = (m.cols * 64) / G,
          nr = (m.rows * 64) / G,
          seen = new Uint8Array(nc * nr),
          c = p => Math.floor(p[1] / G) * nc + Math.floor(p[0] / G),
          Q = [c(from)];
        seen[Q[0]] = 1;
        while (Q.length) {
          const i = Q.pop(),
            x = i % nc,
            y = (i / nc) | 0;
          for (const [a, b] of [
            [x + 1, y],
            [x - 1, y],
            [x, y + 1],
            [x, y - 1]
          ])
            if (a >= 0 && b >= 0 && a < nc && b < nr && !seen[b * nc + a]) {
              if (Explore._blocked(a * G + 8, b * G + 8)) continue;
              seen[b * nc + a] = 1;
              Q.push(b * nc + a);
            }
        }
        return to.filter(p => {
          const i = c(p);
          return ![0, 1, -1, 2, -2, nc, -nc, 2 * nc, -2 * nc, 3 * nc].some(d => seen[i + d]);
        });
      },
      [from, to]
    );
  const reachable = async what => {
    const o = await page.evaluate(() => {
      const { api } = Explore._syl(),
        m = api.room();
      return {
        from: m.spawns.start || m.spawns.centre,
        to: m.exits
          .map(e => [e.x + e.w / 2, e.y + e.h / 2])
          .concat(Object.values(m.spawns))
          .concat(Explore._npcs().map(n => [n.x, n.y + 6]))
      };
    });
    const no = await reach(o.from, o.to);
    check(!no.length, what + ': every way, spot and person can be walked to ' + JSON.stringify(no));
  };
  await fast();

  if (part('one')) {
    await page.evaluate(() => Explore._syl(0) && null);
    await page.evaluate(() => {
      const { s } = Explore._syl();
      s.briar = null;
    });
    await page.evaluate(() => Explore.enterMap('elfhome', 'centre'));
    await wait(1200);
    await talk('elf_elder');
    check(/slice of wood/.test(await text()), 'Olwen has something on the table');
    await shot('olwen');
    await pick("We'll walk the wood");
    let q = await s();
    check(q.stage === 1 && q.camp, 'the quest begins: ' + JSON.stringify(q.where));
    await page.keyboard.press('m');
    await wait(500);
    check(!(await page.$('#ex-woodmap')), '(M is the world map in Elfhome)');
    await page.keyboard.press('Escape');
    for (const k of ['stump', 'snare']) {
      await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), q.where[k]);
      await wait(1000);
      if (k === 'stump') {
        await page.keyboard.press('m');
        await wait(900);
        await shot('map');
        await page.keyboard.press('Escape');
        await wait(200);
      }
      await touch('dq:syl_' + k);
      await shot(k);
      check((await s()).signs[k], 'the ' + k);
      await page.keyboard.press('Escape');
    }
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), q.where.seer);
    await wait(1000);
    await talk('wood_seer');
    await pick('Seen anything out west?');
    q = await s();
    check(q.stage === 2, 'three signs: the goblins next');
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), q.where.skrit);
    await wait(1000);
    await page.evaluate(() => Explore._purse(2000));
    await reachable("Skrit's hex");
    await talk('syl_skrit');
    await shot('skrit');
    await pick('Better iron');
    q = await s();
    check(q.stage === 3 && q.goblins === 'friend', 'Skrit is bought, and the camp known');
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), q.where.skrit);
    await wait(1000);
    check(
      !(await page.evaluate(() =>
        Explore._syl()
          .api.room()
          .echoes.some(e => e.wild === 'goblins')
      )),
      'and her goblins let you be'
    );
    await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), q.where.varg);
    await wait(1000);
    await fights(true);
    await talk('wood_alpha');
    await pick('The deer are going');
    await pick('Hunt the boar');
    await saying("isn't a debt");
    check((await s()).varg === 'fed', 'the pack is fed');
  }
  if (part('two')) {
    for (const [how, act] of [
      [
        'papers',
        async () => {
          await talk('syl_gusk');
          await pick('your licence');
          await talk('syl_grunna');
          await pick('uncharted');
        }
      ],
      [
        'paid',
        async () => {
          await page.evaluate(() => Explore._purse(5000));
          await talk('syl_grunna');
          await pick('Pay her');
        }
      ],
      [
        'fight',
        async () => {
          await fights(true);
          await talk('syl_grunna');
          await pick('Put down the axes');
        }
      ],
      [
        'night',
        async () => {
          await touch('slide');
          await pick('Wait for dark');
          await saying('gone eleven');
          await pick('Up the bank');
          await pick('The high rope');
        }
      ]
    ]) {
      const k = await page.evaluate(() => {
        Explore._syl(3);
        const { api, s } = Explore._syl();
        s.goblins = 'friend';
        api.setClock(12 * 60);
        return s.camp;
      });
      await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), k);
      await wait(1200);
      if (how === 'papers') {
        const ways = await page.evaluate(() => Explore._exits());
        check(ways.includes('West: the felling camp'), k + ' leads west: ' + ways.join(' | '));
        await reachable('the hex by the camp');
        await page.evaluate(() => Explore._takeExit(Explore._exits().indexOf('West: the felling camp')));
        await until(() => Explore._mapId() === 'wood:camp');
        await wait(1800);
        check((await here()).length === 5, 'the camp: ' + (await here()).join(', '));
        await shot('camp');
        await reachable('the camp');
        await page.keyboard.press('m');
        await wait(500);
        check(!!(await page.$('#ex-woodmap')), "the wood's map opens in the camp");
        await page.keyboard.press('Escape');
      } else {
        await page.evaluate(() => Explore.enterMap('wood:camp', 'middle'));
        await wait(1200);
      }
      await fast();
      await act();
      if (how !== 'fight') await pick('Wake the camp');
      if (how === 'papers') {
        await until(() => document.querySelector('.ex-cut'), 20000);
        await page.evaluate(() => (ExploreCutscene.speed = 1));
        await wait(9000);
        await shot('turn');
        await fast();
      }
      await saying('Grunna', 60000);
      let q = await s();
      check(q.settled === how && q.overrun === 1, how + ': settled, and overrun that night');
      if (how === 'papers') {
        await shot('overrun');
        await reachable('the camp overrun');
      }
      const them = how !== 'paid',
        won = how !== 'night';
      await fights(won);
      await pick(them ? 'Get them out' : 'Hold the path');
      await pick('Stand and fight');
      await wait(300);
      q = await s();
      check(
        q.stage === 5 && q.briar && q.grunna === (them ? 'friend' : 'gone'),
        'the Briar is loose; Grunna is ' +
          q.grunna +
          '; ' +
          JSON.stringify(await page.evaluate(() => _fights))
      );
      await wait(1500);
      if (!won) check((await id()) === 'wood:' + q.camp, 'and you were carried out of it');
    }
  }
  if (part('three')) {
    await jump(5, 'elfhome', 'centre');
    await talk('elf_elder');
    check(/Ysbail/.test(await text()), 'Olwen says who she was');
    await pick("We'll ask them all");
    await wait(300);
    check((await here()).length === 3, 'in Elfhome: ' + (await here()).join(', '));
    await reachable('Elfhome');
    for (const [r, c] of [
      ['syl_varg', 'Will you come west'],
      ['syl_grunna', "The briar's heart"],
      ['syl_skrit', 'Will you fight?'],
      ['elf_talon', "We're going into"]
    ]) {
      await talk(r);
      if (r === 'syl_grunna') await shot('elfhome');
      await pick(c);
      await page.keyboard.press('Escape');
      await wait(150);
    }
    for (const r of ['syl_varg', 'syl_grunna', 'syl_skrit']) {
      await page.evaluate(r => {
        const n = Explore._npcs().find(n => n.role === r);
        Explore._place(n.x + 50, n.y + 40);
      }, r);
      await wait(700);
      await shot('home_' + r);
    }
    check(Object.keys((await s()).rally).length === 4, 'four sorts of friend');
    await talk('syl_skrit');
    await pick('through the tunnel');
    await until(() => Explore._mapId() === 'wood:camp');
    await wait(1800);
    const ways = await page.evaluate(() => Explore._exits());
    check(ways.includes('West: the Wildwood'), 'the camp leads on: ' + ways.join(' | '));
    await page.evaluate(() => Explore._takeExit(Explore._exits().indexOf('West: the Wildwood')));
    await until(() => Explore._mapId() === 'wood:heart');
    await wait(2200);
    await shot('heart');
    await reachable('the heart');
    await page.evaluate(() => Explore._place(...Explore._syl().api.room().spawns.middle));
    await talk('syl_ysbail');
    await wait(500);
    await shot('ysbail');
    await fights(true);
    await pick('Stand with Sylvara');
    await saying("I'm so tired");
    check((await s()).stage === 7, 'she falls');
    await shot('fallen');
  }
  if (part('ends')) {
    for (const [how, c] of [
      ['unbinding', 'Cut her free'],
      ['burnt', 'Burn the grove'],
      ['bound', 'Bind her again, and not']
    ]) {
      await page.evaluate(() => {
        Explore._syl(7);
        const { api, s } = Explore._syl();
        ExploreBriar.run(api, 12 * 1440, false);
        s.briar.over = null;
      });
      await page.evaluate(() => Explore.enterMap('wood:heart', 'middle'));
      await wait(1300);
      await fast();
      await casts([true, false, true, true]);
      await talk('syl_ysbail');
      const lost = await page.evaluate(() =>
        Object.keys(Explore._syl().s.briar.hx).filter(k => Explore._syl().s.briar.hx[k].s === 3)
      );
      await pick(c);
      if (how === 'unbinding') for (let i = 0; i < 4; i++) await pick('Cast');
      await until(() => document.querySelector('.ex-cut'), 20000);
      if (how !== 'bound') {
        await page.evaluate(() => (ExploreCutscene.speed = 1));
        await wait(how === 'burnt' ? 12000 : 7000);
        await shot('end_' + how);
        await fast();
      }
      await saying('Take it with both hands', 60000).catch(async () => {
        await saying('Olwen', 20000);
      });
      check((await id()) === 'elfhome', how + ': home to Olwen');
      await pick('Take it with both');
      await saying('quick trees', 10000);
      if (how === 'unbinding') await shot('rootsong');
      await pick('Thank her');
      const got = await page.evaluate(() => {
        const { api, s } = Explore._syl();
        return {
          topper: api.hasTopper('galewood'),
          song: api.compKnows('sylvara', 'rootsong'),
          regard: api.regard('sylvara'),
          thanked: s.thanked,
          journal: SylvaraQuest.journal(api)
        };
      });
      check(got.topper && got.song && got.thanked, how + ': ' + JSON.stringify(got));
      await wait(1500);
      if (how === 'unbinding') {
        check((await here()).includes('syl_ysbail'), 'Ysbail is in Elfhome');
        await page.evaluate(() => {
          const n = Explore._npcs().find(n => n.role === 'syl_ysbail');
          Explore._place(n.x + 50, n.y + 40);
        });
        await wait(700);
        await shot('ysbail_home');
      }
      const dead = async () => {
        await page.evaluate(k => Explore.enterMap('wood:' + k, 'start'), lost[0]);
        await wait(1200);
        return page.evaluate(() => ({
          dead: Explore._objs().filter(o => o.kind === 'deadtree').length,
          thorns: Explore._objs().filter(o => /^briar/.test(o.lore || '')).length
        }));
      };
      const a = await dead();
      if (how === 'unbinding') await shot('scar');
      check(a.dead > 20 && !a.thorns, how + ': ' + lost[0] + ' is scarred, no thorns ' + JSON.stringify(a));
      await page.evaluate(() => Explore.enterMap('hollowmere', 'start'));
      await wait(900);
      await page.evaluate(() => Explore._pass(22 * 1440));
      await page.evaluate(() => Explore.enterMap('elfhome', 'centre'));
      await wait(1000);
      const z = await dead();
      check(
        how === 'unbinding' ? z.dead < a.dead / 2 : z.dead === a.dead,
        how + ': three weeks on ' + JSON.stringify(z)
      );
    }
    await page.evaluate(() => Explore.enterMap('gilden', 'start'));
    await wait(2500);
    await talk('gd_charter');
    await pick('Sign the Deadfall');
    check((await s()).licence === 1, 'the Deadfall Licence is struck');
  }
  if (part('song')) {
    await jump(6, 'wood:heart', 'middle');
    const r = await page.evaluate(async () => {
      const { api } = Explore._syl(),
        until = async (f, ms) => {
          for (const t = performance.now(); performance.now() - t < ms && !f(); )
            await new Promise(r => setTimeout(r, 30));
        };
      api.questSig('sylvara', 'rootsong');
      await until(() => api.calm(), 5000);
      api.battle({
        title: 'A test',
        foes: [
          { key: 'briar_hulk', level: 0 },
          { key: 'thornling', level: 0 }
        ]
      });
      await until(() => FieldBattle.active() && FieldBattle._state().units.length > 3, 9000);
      const mine = () => FieldBattle._state().units.filter(u => u.team === 'A');
      const who = mine().find(u => u.key === 'sylvara').who;
      mine().forEach(u => (gs[u.who].hp = Math.round(gs[u.who].maxHp * 0.45)));
      gs[who].mana = 12;
      AI_ROOTSONG.odds = 1; // she sings as soon as it's worth it: this checks the song, not her taste for it
      FieldBattle._auto();
      FieldBattle._speed(8);
      let song = null,
        healed = new Set();
      const heal = window.elemHeal;
      window.elemHeal = function (w, n) {
        if (song && n === song.perRound) healed.add(w);
        return heal.apply(this, arguments);
      };
      await until(() => {
        const e = gs[who] && (gs[who].effects || []).find(e => e.type === 'rootsong');
        if (e && !song) song = { ...e, rooted: FieldBattle._state().units.find(u => u.who === who).rooted };
        return (song && healed.size > 1) || !FieldBattle.active();
      }, 45000);
      window.elemHeal = heal;
      if (FieldBattle.active()) FieldBattle.abort();
      return { song, healed: [...healed], round: gs.round, hp: gs[who] && gs[who].hp };
    });
    check(
      r.song && r.song.rooted && r.song.upkeep,
      'she sings, rooted, and keeps it up ' + JSON.stringify(r.song)
    );
    check(
      r.healed.length > 1,
      'it mends more than her: ' + r.healed.join(', ') + ' (round ' + r.round + ', her HP ' + r.hp + ')'
    );
  }
  if (['camp', 'night', 'path'].includes(PART)) {
    const N = +process.argv[3] || 2,
      out = [];
    for (let i = 0; i < N; i++) {
      await page.evaluate(() => {
        Explore._syl(3);
        Explore._syl().api.healFull();
        Explore._syl().api.mendParty(); // nobody sits it out Wounded from the last one
      });
      await page.evaluate(night => {
        const { s } = Explore._syl();
        if (night) Object.assign(s, { stage: 4, overrun: 1, settled: 'paid' });
        return Explore.enterMap('wood:camp', 'middle');
      }, PART !== 'camp');
      await wait(1300);
      if (PART === 'camp') {
        await talk('syl_grunna');
        await pick('Put down the axes');
      } else {
        await pick(PART === 'night' ? 'Get them out' : 'Hold the path');
        await pick('Stand and fight');
      }
      await until(() => FieldBattle.active(), 15000);
      const r = await page.evaluate(async () => {
        FieldBattle._auto();
        FieldBattle._speed(10);
        const t0 = performance.now();
        let last = null;
        while (FieldBattle.active() && performance.now() - t0 < 60000) {
          last = FieldBattle._state() || last;
          const b = [...document.querySelectorAll('#fb-panel button')].find(b =>
            /Back to|Continue/.test(b.textContent)
          );
          if (b) b.click();
          await new Promise(r => setTimeout(r, 100));
        }
        const left = FieldBattle.active();
        if (left) FieldBattle.abort();
        const up = last.units.filter(u => u.hp > 0 && !u.out),
          mine = up.filter(u => u.team === 'A').length;
        return (
          (left ? '?' : mine && up.length === mine ? 'W' : 'L') +
          last.round +
          ' (' +
          mine +
          ' v ' +
          (up.length - mine) +
          ')'
        );
      });
      out.push(r);
      await wait(500);
    }
    console.log(PART + ': ' + out.join('  '));
  }
  if (PART === 'sim') {
    const N = +process.argv[3] || 4,
      F = +(process.argv[4] || 4);
    let won = 0;
    const out = [];
    for (let i = 0; i < N; i++) {
      await jump(6, 'wood:heart', 'middle');
      const r = await page.evaluate(async F => {
        const { api, Q, s } = Explore._syl();
        s.rally = {};
        ['grunna', 'talons', 'varg', 'goblins'].slice(0, F).forEach(k => (s.rally[k] = 1));
        api.healFull();
        api.mendParty();
        await ExploreBriar.queen(api);
        const until = async f => {
          for (let i = 0; i < 80 && !f(); i++) await new Promise(r => setTimeout(r, 100));
        };
        await until(() => api.calm());
        await Q._heart(api);
        await until(() => FieldBattle.active());
        FieldBattle._auto();
        FieldBattle._speed(10);
        const t0 = performance.now(); // (the battle bends Date.now)
        let rounds = 0;
        while (FieldBattle.active() && performance.now() - t0 < 75000) {
          rounds = (FieldBattle._state() || {}).round || rounds;
          const b = [...document.querySelectorAll('#fb-panel button')].find(b =>
            /Back to|Continue/.test(b.textContent)
          );
          if (b) b.click();
          await new Promise(r => setTimeout(r, 200));
        }
        const left = FieldBattle.active();
        if (left) FieldBattle.abort();
        return { stage: s.stage, rounds, done: !left };
      }, F);
      if (r.stage === 7) won++;
      out.push((r.stage === 7 ? 'W' : r.done ? 'L' : '?') + r.rounds);
    }
    console.log(F + ' friends: ' + won + '/' + N + ' won  ' + out.join(' '));
  }
  const real = errs.filter(e => !/404|Failed to load/.test(e.m));
  check(!real.length, 'no errors ' + JSON.stringify(real.slice(0, 4)));
  const lost = [...missing].filter(m => !/syl_|wd|briar|thornling|ysbail|tileset/.test(m));
  if (lost.length) console.log('missing: ' + lost.join(', '));
  console.log(bad ? bad + ' problems' : 'PASS');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
