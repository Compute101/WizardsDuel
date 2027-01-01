// What each technique (TECHS in js/duel/fighters/techniques.js) is worth: the same two teams on the Arena's battle map, the AI playing
// every seat, one side knowing the technique and the other not. Sides swap every fight, so 50% means it's worth nothing.
//   node tools/qa/tech_trials.js <technique|all|+<techs,…>> <team> [n=100] [level=2] [set …]
//     <technique>  only that one on one side, none on the other
//                  (a physical one too, BASICS: tough, grit …)
//     both         the two that go with each fighter's weapon, none of the physical ones
//     level        everyone on both sides has all they'd know at that level (for weighing a fighter, not a technique)
//     all          everything each fighter would know at that level, physical ones rolled afresh, against none
//   team: fighters or wizards, a comma between them (halberdier*2,archer,cinder), or two teams with a `/`: the
//         first has the techniques, the second hasn't (its own win rate without them is printed too)
//   with=taunt,rank  techniques both sides know (those of them that go with their weapon), so only <technique> differs
//   set:  numbers to try, as `rank.mult=0.8` (TECHS) or `ai.rank=0.5` (TECH_AI in js/field_battle.js)
// The page's clock is a virtual one, so a fight takes a second or so whatever its length. Run a few at once.
const { launch, boot } = require('./serve');
const [techArg, team, nArg, lvArg, ...set] = process.argv.slice(2);
const tech = techArg;
const expand = t =>
  t.split(',').flatMap(x => {
    const [k, n] = x.split('*');
    return Array(+(n || 1)).fill(k);
  });
const [A, Bt] = team.split('/').map(expand);
const n = +nArg || 100,
  level = lvArg == null ? 2 : +lvArg;
(async () => {
  const { b, page, errs } = await launch({ viewport: { width: 320, height: 420 } });
  // the virtual clock: real until __v.on, then timers, frames and the time itself step as fast as they can be run
  await page.addInitScript(() => {
    const R = {
      st: window.setTimeout.bind(window),
      raf: window.requestAnimationFrame.bind(window),
      caf: window.cancelAnimationFrame.bind(window),
      ct: window.clearTimeout.bind(window),
      si: window.setInterval.bind(window),
      ci: window.clearInterval.bind(window),
      dn: Date.now.bind(Date),
      pn: performance.now.bind(performance)
    };
    const V = (window.__v = { on: false, t: 0, q: new Map(), f: new Map(), id: 1e9, d0: 0, p0: 0 });
    window.setTimeout = (fn, ms, ...a) => {
      if (!V.on) return R.st(fn, ms, ...a);
      V.q.set(++V.id, { at: V.t + Math.max(1, ms || 0), fn: () => fn(...a) });
      return V.id;
    };
    window.setInterval = (fn, ms, ...a) => {
      if (!V.on) return R.si(fn, ms, ...a);
      V.q.set(++V.id, { at: V.t + Math.max(1, ms), fn: () => fn(...a), every: Math.max(1, ms) });
      return V.id;
    };
    window.clearTimeout = window.clearInterval = id => (V.q.delete(id) ? 0 : (R.ct(id), R.ci(id)));
    window.requestAnimationFrame = fn => {
      if (!V.on) return R.raf(t => (V.on ? window.requestAnimationFrame(fn) : fn(t)));
      V.f.set(++V.id, fn);
      return V.id;
    };
    window.cancelAnimationFrame = id => (V.f.delete(id) ? 0 : R.caf(id));
    Date.now = () => (V.on ? V.d0 + V.t : R.dn());
    performance.now = () => (V.on ? V.p0 + V.t : R.pn());
    V.start = () => {
      if (V.on) return;
      V.d0 = R.dn();
      V.p0 = R.pn();
      V.on = true;
    };
    V.real = ms => new Promise(r => R.st(r, ms));
    const ch = new MessageChannel();
    const breathe = () => new Promise(r => ((ch.port1.onmessage = r), ch.port2.postMessage(0)));
    // run until `done()`, or `max` virtual ms
    V.run = async (done, max) => {
      const end = V.t + max;
      let i = 0;
      while (!done() && V.t < end) {
        V.t += 40;
        for (const [id, x] of [...V.q].sort((p, q) => p[1].at - q[1].at)) {
          if (x.at > V.t || !V.q.has(id)) continue;
          if (x.every) x.at = V.t + x.every;
          else V.q.delete(id);
          x.fn();
        }
        const fs = [...V.f.values()];
        V.f.clear();
        for (const f of fs) f(V.p0 + V.t);
        await null;
        if (++i % 8 === 0) await breathe();
      }
      return done();
    };
  });
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() && Explore._hero(), null, {
    timeout: 120000
  });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(
    async ([tech, A, Bt, n, level, set]) => {
      const P = CanvasRenderingContext2D.prototype;
      for (const k of 'drawImage fill stroke fillRect strokeRect fillText strokeText clip'.split(' '))
        P[k] = () => {};
      for (const f of ['drawWiz', 'drawStaffGlow', 'spawnParts']) window[f] = () => {};
      for (const s of set) {
        const [path, v] = s.split('='),
          [t, k] = path.split('.');
        if (path === 'with') continue;
        if (t === 'ai') FieldBattle._techAI[k] = +v;
        else if (t === 'br')
          FieldBattle._brace[k] = +v; // braceWorth's
        else if (t === 'mav') FieldBattle._mavAI[k] = +v;
        else if (t === 'mana') SPELLJACK[k] = +v;
        else if (t === 'f') A.filter(x => FIGHTER_DEFS[x]?.mav).forEach(x => (FIGHTER_DEFS[x][k] = +v));
        else if (t === 'atk')
          A.filter(x => FIGHTER_DEFS[x]?.mav).forEach(x => (FIGHTER_DEFS[x].phys.atk = +k));
        else if (GIFT_PICKS[t]) GIFT_PICKS[t][k] = +v;
        else if (CRAFTS[t] || GIFTS[t]) (CRAFTS[t] || GIFTS[t])[k] = +v;
        else TECHS[t][k] = +v;
      }
      const shared = (set.find(s => s.startsWith('with=')) || 'with=').slice(5).split(',');
      const used = {},
        res = { won: 0, lost: 0, drawn: 0, rounds: 0, picks: 0, stuck: 0, plain: null };
      const start = FieldBattle.start;
      const unit = (k, team, i) => ({
        key: k,
        team,
        tag: team + i,
        wizard: !FIGHTER_DEFS[k],
        level: FIGHTER_DEFS[k] ? level : undefined
      });
      __v.start();
      const bout = async (withTech, swap) => {
        const one = A.slice(),
          two = (Bt || A).slice(),
          sides = swap ? [two, one] : [one, two],
          knows = swap ? 'B' : 'A';
        // the physical techniques: rolled (all), the one on trial, or none
        const basics = (k, t) => {
          if (tech === 'level') return {};
          if (!withTech || t !== knows) return { basics: [] };
          if (tech === 'all') return {};
          const b = BASICS[tech],
            d = FIGHTER_DEFS[k];
          return { basics: b && d && d.techs && (!b.fits || b.fits(d)) ? [tech] : [] };
        };
        let r = null;
        FieldBattle.start = o => {
          const spot = t => o.units.find(u => u.team === t);
          const put = (list, t) =>
            list.map((k, i) => ({
              ...unit(k, t, i),
              ...basics(k, t),
              tx: spot(t).tx,
              ty: spot(t).ty + (i % 2 ? i : -i)
            }));
          const units = [...put(sides[0], 'A'), ...put(sides[1], 'B')];
          const ok = start({
            ...o,
            units,
            onEnd: x => {
              r = x;
              o.onEnd({ ...x, heroHp: 1, won: true });
            }
          });
          for (const w of tech === 'level' ? [] : PLAYERS) {
            const c = seatCfg(w),
              all = c.techs || {};
            const both = c.fighter ? shared.filter(t => all[t] != null) : [];
            c.techs = Object.fromEntries(both.map(t => [t, 0]));
            if (!withTech || seatTeam(w) !== knows || !c.fighter || BASICS[tech]) continue;
            c.techs =
              tech === 'all'
                ? all
                : Object.fromEntries(
                    [...both, ...(tech === 'both' ? Object.keys(all) : tech.replace('+', '').split(','))]
                      .filter(t => all[t] != null || tech[0] === '+')
                      .map(t => [t, 0])
                  );
          }
          return ok;
        };
        let up = null;
        Explore.fightAway({
          map: 'bt_pit',
          wizKey: 'hero',
          foes: [{ key: 'soldier' }],
          spar: true,
          auto: true,
          onEnd: () => {}
        }).then(x => (up = x));
        // (the map downloads in real time, which the virtual clock would outrun)
        for (let i = 0; i < 200 && up === null; i++) {
          await __v.run(() => up !== null, 400);
          await __v.real(100);
        }
        if (!up) return null;
        FieldBattle._speed(24);
        let log = [];
        await __v.run(() => {
          const s = FieldBattle._state();
          if (s) log = FieldBattle._log();
          if (s && s.phase === 'end') FieldBattle.leave();
          return !!r;
        }, 1200000);
        if (!r) {
          FieldBattle.fail('trial');
          await __v.run(() => false, 2000);
          return null;
        }
        const alive = t => r.units.some(u => u.team === t && !u.out);
        const win = alive('A') === alive('B') ? 0 : alive(knows) ? 1 : -1;
        await __v.run(() => !FieldBattle.active(), 5000);
        await __v.run(() => false, 1500);
        return { win, rounds: r.rounds, log };
      };
      const tally = async (withTech, n) => {
        const t = { won: 0, lost: 0, drawn: 0, rounds: 0, stuck: 0 };
        for (let i = 0; i < n; i++) {
          const x = await bout(withTech, i % 2 === 1);
          if (!x) {
            // a bout that didn't start (the map still settling): a breath, and another go
            if (++t.stuck > 6) break;
            i--;
            await __v.run(() => false, 4000);
            continue;
          }
          t[x.win > 0 ? 'won' : x.win ? 'lost' : 'drawn']++;
          t.rounds += x.rounds;
          if (!i && withTech) res.log = x.log;
          if (withTech)
            for (const p of x.log.flat()) {
              res.picks++;
              const T = Object.values(TECHS).find(q => p.pick.includes(q.name));
              if (T)
                used[T.name + (/\(/.test(p.pick) ? ' lost' : '')] =
                  (used[T.name + (/\(/.test(p.pick) ? ' lost' : '')] || 0) + 1;
            }
        }
        return t;
      };
      const w = await tally(true, n);
      return { w, plain: Bt ? await tally(false, n) : null, used, log: res.log };
    },
    [tech, A, Bt || null, n, level, set]
  );
  const pc = t => {
    const N = t.won + t.lost + t.drawn,
      p = (t.won + t.drawn / 2) / (N || 1);
    return `${(100 * p).toFixed(0)}% ±${(100 * Math.sqrt((p * (1 - p)) / (N || 1))).toFixed(0)}`;
  };
  // LOG=1: every pick of the first fight
  if (process.env.LOG)
    for (const r of out.log)
      console.log(
        r.map(p => `${p.r} ${p.key} ✦${p.mana} ${p.pick}${p.at ? ' → ' + p.at : ''}`).join('   |   ')
      );
  const f = out.w.won + out.w.lost + out.w.drawn;
  console.log(
    `${techArg} ${team} L${level}${set.length ? ' ' + set.join(' ') : ''}: ${pc(out.w)}` +
      (out.plain ? ` (without: ${pc(out.plain)})` : '') +
      ` · ${f} fights, ${(out.w.rounds / (f || 1)).toFixed(1)} rounds` +
      (out.w.stuck ? `, ${out.w.stuck} stuck` : '') +
      ' · a fight: ' +
      Object.entries(out.used)
        .map(([k, v]) => k + ' ' + (v / f).toFixed(1))
        .join(', ') +
      (errs.length ? ' ERRORS ' + JSON.stringify(errs.slice(0, 2)).slice(0, 400) : '')
  );
  await b.close();
})().catch(e => {
  console.error('BROKE', e);
  process.exit(1);
});
