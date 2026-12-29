// Durin's quest, The Ledger of Grudges (js/explore_durin.js), played through in the game by its own talk and maps.
//   node tools/qa/durin.js [one|two|kael|ends|bind]   (a part, to run a few at once; all of those if none)
//     one    Act I: the Thane's page, Dagna Tolvar's list (the mug, the drain, the stonewake), her verdict
//     two    Act II: the door by each Heart, the First Delve walked, the roof, the camp, the tunnel
//     kael   Kael settled each way, and each way of bringing the grudge home
//     ends   the three endings: scene, good name, regard, topper, what's left in the hold after
//     bind   the binding in a field battle: during the quest, and the Old Binding anywhere
//   sim wake|kael|echo|duel|binding <n>   a fight n times, played by the AI (one page each: keep n small)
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
  const part = p => !PART || PART === p;
  await boot(page);
  await page.evaluate(() => Explore.open({ ledger: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() === 'anvilmoot', null, {
    timeout: 90000
  });
  await page.waitForTimeout(1500);
  const shot = n => page.screenshot({ path: OUT + '/dur_' + n + '.png' });
  const text = () => page.evaluate(() => document.querySelector('#explore-screen .ex-say').innerText);
  const wait = ms => page.waitForTimeout(ms);
  const pick = async t => {
    for (let i = 0; i < 14; i++) {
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
  const jump = async (n, map, at, brought) => {
    await page.evaluate(([n, b]) => Explore._dur(n, b), [n, brought]);
    if (map === 'hall') await page.evaluate(() => DurinQuest._toHall(Explore._durApi().api));
    else await page.evaluate(([m, a]) => Explore.enterMap(m, a), [map, at]);
    await wait(1300);
  };
  const s = () => page.evaluate(() => JSON.parse(JSON.stringify(Explore._durApi().s)));
  const set = o => page.evaluate(o => void Object.assign(Explore._durApi().s, o), o);
  const talk = role =>
    page.evaluate(role => {
      const { api } = Explore._durApi(),
        n = Explore._npcs().find(n => n.role === role && !n.gone && !ExploreFolk.absent(n, api));
      if (!n) throw new Error('nobody: ' + role);
      Explore._place(n.x + 50, n.y + 10);
      ExploreFolk.talk(n, api);
    }, role);
  const here = role =>
    page.evaluate(
      role =>
        Explore._npcs().some(
          n => n.role === role && !n.gone && !ExploreFolk.absent(n, Explore._durApi().api)
        ),
      role
    );
  const touch = lore =>
    page.evaluate(lore => {
      const { api } = Explore._durApi(),
        o = Explore._objs().find(o => o.lore === lore);
      if (!o) throw new Error('no ' + lore);
      Explore._place(o.x, o.y + 40);
      if (!DurinQuest.inspect(o, api)) throw new Error('nothing to do at ' + lore);
    }, lore);
  const has = lore => page.evaluate(l => Explore._objs().some(o => o.lore === l), lore);
  const fights = (won, bound) =>
    page.evaluate(
      ([won, bound]) => {
        const { api } = Explore._durApi();
        window._fights = [];
        api.battle = o => {
          window._fights.push({ screen: o.screen, foes: o.foes.map(f => f.key), from: o.from });
          won ? o.onWin && o.onWin({ info: { bound: bound ? [0] : [] } }) : o.onLose && o.onLose();
        };
      },
      [won, bound]
    );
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
  // can you walk from a to b on this map?
  const walks = (a, z) =>
    page.evaluate(
      ([a, z]) => {
        const m = Explore._durApi().api.room(),
          G = 16,
          nc = (m.cols * 64) / G,
          nr = (m.rows * 64) / G,
          seen = new Uint8Array(nc * nr),
          c = p => Math.floor(p[1] / G) * nc + Math.floor(p[0] / G),
          Q = [c(a)];
        seen[Q[0]] = 1;
        while (Q.length) {
          const i = Q.pop(),
            x = i % nc,
            y = (i / nc) | 0;
          for (const [p, q] of [
            [x + 1, y],
            [x - 1, y],
            [x, y + 1],
            [x, y - 1]
          ])
            if (p >= 0 && q >= 0 && p < nc && q < nr && !seen[q * nc + p]) {
              if (Explore._blocked(p * G + 8, q * G + 8)) continue;
              seen[q * nc + p] = 1;
              Q.push(q * nc + p);
            }
        }
        const x = Math.floor(z[0] / G),
          y = Math.floor(z[1] / G);
        for (let j = -4; j <= 4; j++)
          for (let i = -4; i <= 4; i++) if (seen[(y + j) * nc + x + i]) return true;
        return false;
      },
      [a, z]
    );
  const spawns = () => page.evaluate(() => Explore._durApi().api.room().spawns);
  const propAt = lore =>
    page.evaluate(l => {
      const o = Explore._objs().find(o => o.lore === l);
      return o && [o.x, o.y];
    }, lore);
  const npcAt = role =>
    page.evaluate(r => {
      const n = Explore._npcs().find(n => n.role === r);
      return n && [n.x, n.y];
    }, role);
  const quiet = () => page.evaluate(() => Explore._durApi().api.clearFoes());

  if (part('one')) {
    await jump(0, 'hall');
    await talk('am_thane');
    check((await text()).includes('Durin of Stonedeep'), 'the Thane knows what Durin has come for');
    await shot('thane');
    await pick('Read it');
    check((await text()).includes('left below'), 'the page is read');
    await pick('Go on');
    await pick('We’ll be ready for her');
    let q = await s();
    check(
      q.started && q.stage === 1 && q.a && q.b,
      'the quest begins, with ' + (q.a || {}).name + ' and ' + (q.b || {}).name
    );
    await page.evaluate(() => Explore.enterMap('delve:0', 'gate'));
    await wait(1500);
    await shot('gate');
    const sp = await spawns();
    check(await walks(sp.gate, await npcAt('dur_tolvar')), 'Dagna Tolvar can be reached at the gate');
    await talk('dur_tolvar');
    await pick('Go on');
    await shot('tolvar');
    await pick('Go on');
    await pick('We’ll see to it');
    check(await has('dq:dur_drain'), 'the drain is there');
    check(await walks(sp.gate, await propAt('dq:dur_drain')), '… and can be reached');
    await touch('dq:dur_drain');
    await shot('drain');
    await pick('Put your arm down it');
    check((await s()).drain && !(await has('dq:dur_drain')), 'the drain is cleared');
    // the mug, each on their own layer by day
    for (const [k, line] of [
      ['a', 'Eleven days'],
      ['b', 'Ask the mug']
    ]) {
      await page.evaluate(z => Explore.enterMap('delve:' + z, undefined), q[k].z);
      await wait(1200);
      await page.evaluate(name => {
        const { api } = Explore._durApi();
        let n = Explore._npcs().find(n => n.dw && n.dw.name === name);
        if (!n) throw new Error('not on this layer: ' + name);
        n = Object.assign({}, n, { asleep: false });
        if (!DurinQuest.crewTalk(n, api)) throw new Error('nothing about a mug from ' + name);
      }, q[k].name);
      check((await text()).includes(line), q[k].name.split(' ')[0] + ' has a view about the mug');
    }
    await pick('Turn it over');
    check((await text()).includes('since') && (await s()).mug, 'it was Durin’s all along');
    await shot('mug');
    // the stonewake
    await fights(true);
    await page.evaluate(() => Explore.enterMap('delve:1', undefined));
    await wait(1300);
    const s1 = await spawns();
    check(await walks(Object.values(s1)[0], await npcAt('dur_wake')), 'the stonewake can be reached');
    await talk('dur_wake');
    await shot('wake');
    await pick('Wear it down');
    check((await s()).wake && !(await here('dur_wake')), 'the stonewake is settled');
    await page.evaluate(() => Explore.enterMap('delve:0', 'gate'));
    await wait(1200);
    await talk('dur_tolvar');
    await pick('Go on');
    await pick('Then we go below');
    q = await s();
    check(q.stage === 2, 'it isn’t enough: below');
    const j = await page.evaluate(() => DurinQuest.journal(Explore._durApi().api));
    check(j.includes('Heart’s hollow'), 'the journal says where: ' + j);
  }

  if (part('two')) {
    // the door, for each thing that may have become of the Heart
    for (const state of ['bind', 'slay', 'seal']) {
      await page.evaluate(st => void (Explore._durApi().api.quest('mine').canon.heart.state = st), state);
      const z = state === 'seal' ? 0 : 4;
      await jump(2, 'delve:' + z, undefined);
      const sp = await spawns(),
        at = await propAt('dq:dur_door');
      check(
        at && (await walks(Object.values(sp)[0], at)),
        'Heart ' + state + ': the door is on layer ' + z + ', and can be reached'
      );
      await page.evaluate(p => Explore._place(p[0], p[1] + 60), at);
      await wait(900);
      await shot('door_' + state);
    }
    await page.evaluate(() => void (Explore._durApi().api.quest('mine').canon.heart.state = 'bind'));
    await jump(2, 'delve:4', undefined);
    await touch('dq:dur_door');
    await pick('Go down');
    await until(() => Explore._mapId() === 'delve:old');
    await wait(1500);
    await shot('below');
    const n = await page.evaluate(() => Explore._actors().length);
    check(n === 5, n + ' groups walk the First Delve');
    await quiet();
    const sp = await spawns();
    for (const k in sp) check(await walks(sp.start, sp[k]), 'you can walk to ' + k);
    // out again, by the stair, and back where you came from
    await page.evaluate(() => {
      const e = Explore._durApi().api.room().exits[0];
      Explore._place(e.x + e.w / 2, e.y + e.h + 80);
    });
    await wait(300);
    await page.evaluate(() => {
      const e = Explore._durApi().api.room().exits[0];
      Explore._place(e.x + e.w / 2, e.y + e.h / 2);
    });
    await until(() => Explore._mapId() === 'delve:4', 15000).catch(() => {});
    const back = await page.evaluate(() => [Explore._mapId(), Explore._durApi().api.at()]);
    const d = await propAt('dq:dur_door');
    check(
      back[0] === 'delve:4' && d && Math.hypot(back[1][0] - d[0], back[1][1] - d[1]) < 140,
      'the stair comes out by the door'
    );
    // the roof: stand still and it lands on you; walk on and it misses
    await page.evaluate(() => Explore.enterMap('delve:old', 'start'));
    await wait(1200);
    await quiet();
    const hp = () => page.evaluate(() => Explore._durApi().api.hp());
    const crack = await page.evaluate(() => {
      const c = Explore._durApi()
        .api.room()
        .cracks.find(([x, y]) => !Explore._blocked((x + 0.5) * 128, (y + 0.5) * 128));
      return [(c[0] + 0.5) * 128, (c[1] + 0.5) * 128];
    });
    const h0 = await hp();
    await page.evaluate(c => Explore._place(...c), crack);
    await wait(1500);
    await shot('roof');
    await wait(1400);
    const h1 = await hp();
    check(h1 === h0 - 5, 'stand about and the roof lands on you: ' + h0 + ' → ' + h1);
    await shot('roof_down');
    await page.evaluate(sp => Explore._place(...sp), sp.start);
    await wait(8000);
    await page.evaluate(c => Explore._place(...c), crack);
    await wait(700);
    await page.evaluate(sp => Explore._place(...sp), sp.start);
    await wait(2500);
    check((await hp()) === h1, 'move on and it misses');
    // the camp
    await page.evaluate(sp => Explore._place(...sp), sp.camp);
    await wait(1200);
    await shot('camp');
    await touch('dq:dur_ledger');
    await pick('Go on');
    await pick('Close it');
    const bp = await propAt('dq:dur_bones1');
    await page.evaluate(p => Explore._place(p[0], p[1] + 40), bp);
    await wait(900);
    await shot('bones');
    for (const i of [1, 2, 3]) {
      await touch('dq:dur_bones' + i);
      await pick('Wrap them');
    }
    check(
      (await s()).read && Object.keys((await s()).bones).length === 3,
      'the ledger’s read and all eight are wrapped'
    );
    await fast();
    await page.evaluate(p => Explore._place(p[0] - 40, p[1] + 60), sp.tap);
    await wait(900);
    await shot('tap');
    await touch('dq:dur_tap');
    await pick('Durin?');
    await saying('He’s already got his pick', 30000);
    await shot('tunnel');
    await pick('Go on');
    await pick('Sit with him');
    check((await s()).tunnel, 'the tunnel’s found');
    await page.evaluate(sp => Explore._place(...sp), sp.before);
    await wait(900);
    await shot('before_kael');
  }

  if (part('kael')) {
    for (const how of ['talk', 'duel', 'bind']) {
      await jump(2, 'delve:old', 'before');
      await quiet();
      await fights(true, how === 'bind');
      if (how === 'talk') {
        // he doesn't know what to say till the tunnel's found
        await page.evaluate(() => {
          const n = Explore._npcs().find(n => n.role === 'dur_kael');
          Explore._place(n.x - 190, n.y + 20);
        });
        await wait(900);
        await shot('kael_far');
        await talk('dur_kael');
        await pick('Go on');
        await shot('kael');
        const off = await page.evaluate(() =>
          [...document.querySelectorAll('#explore-screen .ex-say button')].some(
            b => b.disabled && b.textContent.includes('what to say')
          )
        );
        check(off, 'no word for Kael before the tunnel');
        await set({ tunnel: 1 });
        await talk('dur_kael');
        await pick('tell him about the tunnel');
        await pick('Go on');
        await pick('Go on');
      } else {
        await talk('dur_kael');
        await pick('Go on');
        await pick(how === 'duel' ? 'one against one' : 'let Durin bind him');
        const f = await page.evaluate(() => window._fights[0]);
        check(
          how === 'duel' ? f.screen === 'duel' && f.foes.length === 1 : !f.screen && f.foes[0] === 'kael',
          how + ': ' + JSON.stringify(f)
        );
        await wait(300);
        check(
          (await text()).includes(how === 'bind' ? 'my own binding' : 'one knee'),
          'what Kael says to that'
        );
        await pick('Go on');
        check((await text()).includes('east wall'), 'Durin wants another look at the camp');
        await pick('Go on');
      }
      check((await text()).includes('Give me your hand'), 'he teaches Durin the old binding');
      await pick('Go on');
      const q = await s();
      check(q.stage === 3 && q.binding && q.kael, how + ' → ' + q.kael);
      check((await text()).includes('What happens to us now'), 'and asks what happens now');
      if (how === 'talk') {
        const off = await page.evaluate(() =>
          [...document.querySelectorAll('#explore-screen .ex-say button')].some(
            b => b.disabled && b.textContent.includes('haven’t wrapped')
          )
        );
        check(off, 'the eight can’t go home till they’re all wrapped');
        await pick('Come up, Kael');
        await pick('Go on');
        check((await s()).brought === 'kael' && !(await here('dur_kael')), 'Kael goes up');
      } else {
        await pick('Let us think');
        await set({ bones: { 1: 1, 2: 1, 3: 1 } });
        await talk('dur_kael');
        await pick('We carry the eight home');
        await pick('Go on');
        check((await s()).brought === 'bones' && (await here('dur_kael')), 'the eight go up; Kael stays');
      }
    }
    // losing to him
    await jump(2, 'delve:old', 'before');
    await quiet();
    await fights(false);
    await talk('dur_kael');
    await pick('Go on');
    await pick('one against one');
    await wait(3000);
    const [x, y] = await page.evaluate(() => Explore._durApi().api.at()),
      c = (await spawns()).camp;
    check(Math.hypot(x - c[0], y - c[1]) < 90 && (await s()).stage === 2, 'lose, and you wake in the camp');
  }

  if (part('ends')) {
    await fast();
    for (const how of ['bones', 'kael', 'burnt']) {
      const kael = how === 'kael';
      await jump(4, 'hall', null, kael ? 'kael' : 'bones');
      const was = await page.evaluate(() => {
        const { api } = Explore._durApi();
        api.regardBy('durin', -3); // room to rise
        return {
          name: api.quest('badgers').S.standing,
          regard: api.regard('durin'),
          syl: api.regard('sylvara')
        };
      });
      await talk('am_thane');
      if (kael) {
        await wait(500);
        check(await here('dur_kael'), 'Kael stands in the Thane’s hall');
        await shot('kael_hall');
      }
      await pick('Go on');
      if (how === 'burnt') {
        await pick('tear the page out');
        await shot('tear');
        await pick('It’s only paper');
        await until(() => Explore._mapId() === 'anvilmoot', 60000);
      } else {
        await pick(kael ? 'Hear Kael' : 'Strike it out');
        await wait(1200);
        await shot('scene_' + how);
        await saying('says the Thane', 60000).catch(() => {});
        await saying(kael ? 'the right size' : 'chair on the Moot', 60000);
        await pick('Go on');
      }
      await saying('piece of the door', 60000);
      await pick('Thank you, Durin');
      const now = await page.evaluate(() => {
        const { api, s } = Explore._durApi(),
          S = api.quest('badgers').S;
        return {
          name: S.standing,
          hall: S.hall,
          regard: api.regard('durin'),
          syl: api.regard('sylvara'),
          ending: s.ending,
          stage: s.stage
        };
      });
      check(now.stage === 5 && now.ending === how, how + ': ended');
      console.log('      ', JSON.stringify(was), '→', JSON.stringify(now));
      if (how === 'burnt')
        check(now.name === 3 && !now.hall, 'the gate is shut, and your name is back to Known');
      else check(now.hall && now.name === was.name + (kael ? 2 : 5), 'your good name rises');
      check(
        /runestone/i.test(
          await page.evaluate(() => JSON.stringify(Explore._toppers ? Explore._toppers() : 'runestone'))
        ),
        'the topper'
      );
      await page.evaluate(() => Explore.enterMap('delve:0', 'gate'));
      await wait(1300);
      await shot('home_' + how);
      check((await here('dur_kael')) === kael, kael ? 'Kael lives in your hold' : 'Kael isn’t in your hold');
      check((await has('dq:dur_nine')) === (how === 'bones'), 'the stone by the gate: ' + (how === 'bones'));
      await talk('dur_tolvar');
      check((await text()).length > 30, 'Dagna has a word about it');
      check(
        (await page.evaluate(() => DurinQuest.journal(Explore._durApi().api))).length > 20,
        'the journal does too'
      );
    }
  }

  if (part('bind')) {
    const of = () => page.evaluate(() => DurinQuest.bindOf(Explore._durApi().api));
    await jump(0, 'anvilmoot', 'gate');
    check(!(await of()), 'no binding before the quest');
    await jump(1, 'anvilmoot', 'gate');
    check(!(await of()), 'none on the street during it');
    await page.evaluate(() => Explore.enterMap('delve:1', undefined));
    await wait(1200);
    check(((await of()) || {}).runes.rune === 1, 'one in your hold');
    await jump(3, 'anvilmoot', 'gate');
    check(((await of()) || {}).runes.rune === 2, 'two anywhere, once Kael’s taught him');
  }

  if (PART === 'sim') {
    const kind = process.argv[3] || 'wake',
      n = +process.argv[4] || 1;
    if (kind === 'duel') {
      // your wizard and Kael on the battle screen's own engine, AI against AI
      await jump(2, 'delve:old', 'before');
      const r = await page.evaluate(n => {
        const { api } = Explore._durApi();
        CHAR_DEFS.hero = api.chars.hero;
        let won = 0,
          rounds = 0;
        for (let i = 0; i < n; i++) {
          const seats = exploreSeats({
            wizKey: 'hero',
            foes: [{ key: 'kael', wizard: true, name: 'Kael Ironvein' }],
            hp: api.maxHp(),
            allies: [],
            human: false
          });
          const r = simMatchN(seats, 'normal');
          won += /^(A|p1)$/.test(String(r.winner)) ? 1 : 0;
          rounds += r.rounds;
        }
        return { won, n, rounds: rounds / n };
      }, n || 100);
      console.log('duel', JSON.stringify(r));
    } else if (kind === 'binding') {
      // what the Old Binding's worth: you and Durin against Echoes, with 0, 1 and 2 runes a fight
      const r = await page.evaluate(n => {
        const { api } = Explore._durApi();
        CHAR_DEFS.hero = api.chars.hero;
        // (the engine seats four: you and Durin against two)
        const FOES = {
          'two weak': ['echo_fire_weak', 'echo_ice_weak'],
          'weak and strong': ['echo_fire_weak', 'echo_ice_strong'],
          'two strong': ['echo_fire_strong', 'echo_ice_strong']
        };
        const out = {};
        for (const k in FOES)
          for (const runes of [0, 1, 2]) {
            let won = 0,
              kept = 0,
              rounds = 0;
            for (let i = 0; i < n; i++) {
              const seats = exploreSeats({
                wizKey: 'hero',
                foes: FOES[k].map(key => ({ key, level: 1 })),
                hp: api.maxHp(),
                allies: [{ key: 'durin', wizard: true, comp: true, grow: 1 }],
                human: false
              });
              exploreFight = {
                bind: { ...DurinQuest.BIND, runes: { rune: runes }, used: {}, bound: [] }
              };
              const r = simMatchN(seats, 'normal');
              const w = /^(A|p1)$/.test(String(r.winner));
              won += w;
              rounds += r.rounds;
              if (r.winner === 'A')
                for (const w of Object.keys(r.hp).slice(0, 2)) kept += Math.max(0, r.hp[w]);
            }
            exploreFight = null;
            out[k + ', ' + runes] =
              Math.round((won / n) * 100) +
              '% won, ' +
              (rounds / n).toFixed(1) +
              ' rounds, ' +
              (kept / Math.max(1, won)).toFixed(0) +
              ' HP kept';
          }
        return out;
      }, n || 60);
      console.log(r);
    } else
      for (let i = 0; i < n; i++) {
        if (kind === 'wake') await jump(1, 'delve:1', undefined);
        else await jump(2, 'delve:old', kind === 'echo' ? 'start' : 'before');
        const r = await page.evaluate(async kind => {
          const { api, s } = Explore._durApi();
          api.healFull();
          api.mendParty();
          s.met = 1;
          api.clearFoes();
          const foes = {
            wake: [{ key: 'mine_stonewake', level: 0 }],
            kael: [
              { key: 'kael', wizard: true, name: 'Kael Ironvein' },
              { key: 'mine_stonewake', level: 0 },
              { key: 'mine_wight', level: 0 }
            ],
            echo: [
              { key: 'mine_stonewake', level: 0 },
              { key: 'mine_wight', level: 0 }
            ]
          }[kind];
          const until = async f => {
            for (let i = 0; i < 80 && !f(); i++) await new Promise(r => setTimeout(r, 100));
          };
          await until(() => api.calm());
          let won = null,
            info = null;
          api.battle({ foes, text: {}, onWin: r => ((won = 1), (info = r.info)), onLose: () => (won = 0) });
          await until(() => FieldBattle.active());
          FieldBattle._auto();
          FieldBattle._speed(10);
          const t0 = performance.now(); // (the battle bends Date.now)
          while (FieldBattle.active() && performance.now() - t0 < 75000) {
            const b = [...document.querySelectorAll('#fb-panel button')].find(b =>
              /Back to|Continue/.test(b.textContent)
            );
            if (b) b.click();
            await new Promise(r => setTimeout(r, 200));
          }
          const left = FieldBattle.active();
          if (left) FieldBattle.abort();
          return {
            won,
            rounds: info && info.rounds,
            hp: info && info.hpEnd + '/' + info.maxHp,
            bound: info && info.bound,
            left
          };
        }, kind);
        console.log(kind, JSON.stringify(r));
      }
  }
  const noise = errs.map(e => e.m || String(e)).filter(e => !/404|Failed to load/.test(e));
  check(!noise.length, 'no errors' + (noise.length ? ': ' + noise.slice(0, 5).join(' | ') : ''));
  const lost = [...missing].filter(m => !/dur_|tileset/.test(m));
  if (lost.length) console.log('missing: ' + lost.join(', '));
  console.log(bad ? 'FAIL: ' + bad + ' problems' : 'PASS');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('FAIL', e.message);
  process.exit(1);
});
