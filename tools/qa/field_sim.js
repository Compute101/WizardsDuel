// Balance: the same Explore fights on the battle screen and on the battlescape, side by side.
//   node tools/qa/field_sim.js [fieldFights=6] [screenFights=60] [case,...]
// Echo strengths and the crews' numbers were tuned on the battle screen (exploreSeats, played AI against AI
// with simMatchN). Here a random graduate (every spell known, full HP) meets each case both ways: on the
// battle screen with simMatchN, and on Cindergate's streets with FieldBattle._auto() at speed 10 (the AI plays
// your seat too). Prints the win rate and the hero's HP left (of max) on wins. A case far apart means the map
// makes it much easier or harder (reach, lines of sight, archers), and its numbers want a nudge.
const { launch, boot, OUT } = require('./serve');
const fs = require('fs'),
  path = require('path');
const NF = +process.argv[2] || 6,
  NS = +process.argv[3] || 60;
const L = (key, level) => ({ key, level: level || 0 });
const CASES = {
  echo_weak: [L('echo_fire_weak')],
  echo_pair: [L('echo_fire_weak', 1), L('echo_earth_weak', 1)],
  echo_strong: [L('echo_fire_strong', 2)],
  echo_trio: [L('echo_fire_weak', 2), L('echo_fire_weak', 2), L('echo_dark_strong', 2)],
  crew: [L('soldier', 1), L('archer', 1), L('halberdier', 1)],
  crew_wizard: [{ key: 'zakkit', wizard: true }, L('soldier', 2), L('archer', 2)],
  // story fights (phase 2): Town v Gown and the Bulldogs at night, fists only; Gilden's bravos
  brawl: [L('soldier'), L('archer')],
  bulldogs: [L('halberdier'), L('halberdier')],
  bravos: [L('soldier', 1), L('soldier', 1)]
};
const FISTS = ['brawl', 'bulldogs'];
const PICK = process.argv[4] ? process.argv[4].split(',') : Object.keys(CASES);

(async () => {
  const { b, page, errs } = await launch();
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(() => Explore._mapId && Explore._mapId() && Explore._hero(), null, {
    timeout: 120000
  });
  await page.evaluate(() => Explore.enterMap('cindergate', 'gate'));
  await page.waitForTimeout(3000);
  const out = {};
  for (const name of PICK) {
    const foes = CASES[name],
      fists = FISTS.includes(name);
    // the battle screen: exploreSeats as startExploreBattle builds them, played AI against AI
    const screen = await page.evaluate(
      ({ foes, n, fists }) => {
        CHAR_DEFS.hero = Explore._chars ? Explore._chars().hero : CHAR_DEFS.hero;
        let won = 0,
          hp = 0;
        const max = defOf('hero').hp;
        for (let i = 0; i < n; i++) {
          const seats = exploreSeats({ wizKey: 'hero', foes, fists, human: false, carry: false });
          const r = simMatchN(seats, 'normal');
          // a fight of two seats runs as a plain duel and names the winning seat (p1), a bigger one the team
          const seat = /^p\d+$/.test(r.winner) ? seats[+r.winner.slice(1) - 1] : null;
          if (r.winner === 'A' || (seat && seat.team === 'A')) {
            won++;
            hp += (r.hp && r.hp.p1) || 0;
          }
        }
        simMode = false;
        return { won: won / n, hpLeft: won ? hp / won / max : 0 };
      },
      { foes, n: NS, fists }
    );
    // the battlescape: the same foes five tiles off you on Cindergate's street
    let fw = 0,
      fhp = 0,
      rounds = 0,
      done = 0;
    for (let i = 0; i < NF; i++) {
      const started = await page.evaluate(
        ({ foes, fists }) =>
          new Promise(resolve => {
            window._simRes = undefined;
            const me = Explore._wizTile();
            const max = defOf('hero').hp;
            const units = [{ key: 'hero', hero: true, team: 'A', hp: max, tx: me.tx, ty: me.ty }].concat(
              foes.map((f, j) =>
                Object.assign({}, f, { team: 'B', tx: me.tx + 5 + (j % 2), ty: me.ty + j - 1 })
              )
            );
            const ok = FieldBattle.start({
              title: 'sim',
              fists,
              units,
              cx: me.tx,
              cy: me.ty,
              onEnd: r => (window._simRes = { won: r.won, hp: r.heroHp / max, rounds: r.rounds })
            });
            if (!ok) return resolve(false);
            FieldBattle._auto();
            FieldBattle._speed(10);
            resolve(true);
          }),
        { foes, fists }
      );
      if (!started) {
        console.log(
          name,
          'did not start',
          await page.evaluate(() => [FieldBattle.active(), JSON.stringify(Explore._wizTile())])
        );
        continue;
      }
      // play it out; the end panel's Back to the Map hands back the result
      const t0 = Date.now();
      while (Date.now() - t0 < 300000) {
        const st = await page.evaluate(() => FieldBattle._state());
        if (!st) break;
        if (st.phase === 'plan' && st.step === 'act') await page.click('[data-b="meditate"]').catch(() => {});
        if (st.phase === 'end') {
          await page.click('[data-b="leave"]').catch(() => {});
          await page.waitForTimeout(300);
          break;
        }
        await page.waitForTimeout(300);
      }
      const res = await page.evaluate(() => window._simRes);
      if (!res) {
        await page.evaluate(() => FieldBattle.active() && FieldBattle.fail('sim'));
        continue;
      }
      done++;
      rounds += res.rounds;
      if (res.won) {
        fw++;
        fhp += res.hp;
      }
    }
    out[name] = {
      screen,
      field: {
        won: done ? fw / done : 0,
        hpLeft: fw ? fhp / fw : 0,
        rounds: done ? rounds / done : 0,
        n: done
      }
    };
    const pc = x => Math.round(x * 100) + '%';
    console.log(
      name.padEnd(12),
      'screen won',
      pc(screen.won),
      'hp left',
      pc(screen.hpLeft),
      '| field won',
      pc(out[name].field.won),
      'hp left',
      pc(out[name].field.hpLeft),
      'rounds',
      out[name].field.rounds.toFixed(1)
    );
  }
  console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3)));
  fs.writeFileSync(path.join(OUT, 'field_sim.json'), JSON.stringify(out, null, 1));
  await b.close();
})();
