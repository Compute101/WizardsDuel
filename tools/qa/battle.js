// QA: real Explore fights with the hero's seat handed to the AI. node tools/qa/battle.js [scenario,...] [run tag]
// Watches each for errors, a stall (no change for 90 s) and the end screen's Back to the Map.
// QA_FIELD=1 plays each scenario as a field battle instead, on a battle map (Explore.fightAway: bt_glade for the
// forest's, else bt_road), at ×10 with FieldBattle._auto, and checks you're back on the map you left after.
const { launch, boot, ROOT, OUT } = require('./serve');
const fs = require('fs');
const L = (k, level) => ({ key: k, level: level || 0 });
const SCEN = {
  echo_weak: { foes: [L('echo_fire_weak')] },
  clemency: { foes: [L('echo_clemency', 1)] },
  echo_pair_champ: { foes: [L('echo_dark_strong', 3), L('echo_ice_strong', 3)] },
  echo_trio_mixed: { foes: [L('echo_air_weak', 1), L('echo_water_weak', 1), L('echo_lightning_strong', 2)] },
  crew: { foes: [L('soldier', 1), L('archer', 1), L('halberdier', 1)] },
  knight_guard: { foes: [L('knight', 3), L('archer', 2), L('archer', 2)] },
  wizard_foe: { foes: [{ key: 'mordant', wizard: true }] },
  wizard_held_back: {
    foes: [
      {
        key: 'weizan',
        wizard: true,
        hp: 36,
        known: {
          elems: ['fire'],
          cats: ['damage', 'protect'],
          rings: 1,
          glyphs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
          skin: false
        }
      }
    ]
  },
  wizard_trio: {
    foes: [
      { key: 'valdris', wizard: true },
      { key: 'frederick', wizard: true },
      { key: 'nerissa', wizard: true }
    ]
  },
  allies_vs_band: {
    foes: [L('soldier', 2), L('soldier', 2), L('archer', 2)],
    allies: [
      { key: 'sylvara', wizard: true, name: 'Sylvara' },
      { key: 'soldier', hp: 10 }
    ]
  },
  fists_boxer: { foes: [L('boxer_jem')], fists: true },
  fists_tolley: { foes: [L('boxer_tolley')], fists: true },
  fists_vs_echo: { foes: [L('echo_earth_weak')], fists: true },
  goblins: { foes: [L('goblin'), L('goblin'), L('goblin')], arena: 'forest' },
  varg: { foes: [L('varg_alpha'), L('varg')], arena: 'forest', allies: [{ key: 'elf_talon' }] },
  orcs: {
    foes: [L('orc_warboss'), L('orc_bigun'), L('orc')],
    arena: 'forest',
    allies: [{ key: 'sylvara', wizard: true }]
  },
  gilden_magi: {
    foes: [
      { key: 'gd_magus_quarrender', wizard: true },
      { key: 'gd_magus_varenne', wizard: true }
    ],
    allies: [{ key: 'gd_magus_ashcombe', wizard: true }],
    gilden: true
  },
  low_hp: { foes: [L('echo_fire_strong', 2)], hp: 5 },
  ffa_shark: {
    foes: [
      { key: 'gretch', wizard: true },
      { key: 'thessaly', wizard: true }
    ]
  }
};
// one scenario as a field battle on a battle map; the AI plays your seat too
async function fieldRun(page, sc, t0) {
  const from = await page.evaluate(() => Explore._mapId());
  const started = await page.evaluate(sc => {
    window.__end = null;
    window.__ok = undefined;
    Explore.fightAway({
      map: sc.arena === 'forest' ? 'bt_glade' : 'bt_road',
      wizKey: 'hero',
      foes: sc.foes,
      allies: sc.allies,
      hp: sc.hp,
      fists: sc.fists,
      onEnd: (won, low, allyHp, info) => (window.__end = { won, low, allyHp, rounds: info.rounds })
    }).then(ok => (window.__ok = ok));
    return true;
  }, sc);
  await page.waitForFunction(() => window.__ok !== undefined, null, { timeout: 90000 });
  if (!(await page.evaluate(() => window.__ok))) return { started: false };
  let lastRound = -1,
    lastChange = Date.now();
  const res = { started };
  while (true) {
    await page.waitForTimeout(500);
    const st = await page.evaluate(() => {
      const s = FieldBattle._state();
      if (s && s.phase !== 'intro') {
        FieldBattle._auto();
        FieldBattle._speed(10);
      }
      return s && { round: s.round, phase: s.phase, step: s.step };
    });
    if (!st) break;
    if (st.round !== lastRound) {
      lastRound = st.round;
      lastChange = Date.now();
    }
    if (st.phase === 'plan' && st.step === 'act') await page.click('[data-b="meditate"]').catch(() => {});
    if (st.phase === 'end') {
      await page.click('[data-b="leave"]').catch(() => {});
      await page.waitForTimeout(2500);
      break;
    }
    if (Date.now() - lastChange > STALL) {
      res.stall = true;
      await page.screenshot({ path: `${OUT}/shots/battle_field_stall.png` });
      break;
    }
    if (Date.now() - t0 > MAXMS) {
      res.timeout = true;
      break;
    }
  }
  res.rounds = lastRound;
  res.onEnd = await page.evaluate(() => window.__end);
  res.back = (await page.evaluate(() => Explore._mapId())) === from;
  res.ms = Date.now() - t0;
  return res;
}
const NAMES = process.argv[2] ? process.argv[2].split(',') : Object.keys(SCEN);
const STALL = 90000,
  MAXMS = 9 * 60000;
(async () => {
  const { b, page, errs, missing } = await launch();
  await boot(page);
  await page.evaluate(() => Explore.open({ random: true }));
  await page.waitForFunction(
    () => {
      try {
        return Explore._mapId() && Explore._hero();
      } catch (e) {
        return false;
      }
    },
    null,
    { timeout: 90000 }
  );
  await page.evaluate(() => Explore.knowAll());
  await page.waitForTimeout(1000);
  errs.splice(0);
  const out = {};
  for (const name of NAMES) {
    const sc = SCEN[name];
    if (sc.gilden) {
      await page.evaluate(() => Explore.enterMap('gilden', 'start'));
      await page.waitForFunction(() => Explore._mapId() === 'gilden', null, { timeout: 60000 });
      await page.waitForTimeout(1500);
    }
    errs.splice(0);
    const t0 = Date.now();
    if (process.env.QA_FIELD) {
      out[name] = await fieldRun(page, sc, t0);
      out[name].errs = errs.splice(0);
      console.error(name, JSON.stringify(Object.assign({}, out[name], { errs: out[name].errs.length })));
      fs.writeFileSync(
        `${OUT}/battle_field_${process.argv[3] || 'x'}.json`,
        JSON.stringify({ out }, null, 1)
      );
      continue;
    }
    const started = await page.evaluate(sc => {
      try {
        window.__end = null;
        startExploreBattle({
          wizKey: 'hero',
          foes: sc.foes,
          allies: sc.allies,
          hp: sc.hp,
          fists: sc.fists,
          arena: sc.arena,
          onEnd: w => (window.__end = { won: w })
        });
        const me = seatSetup.find(s => s.who === 'p1');
        me.human = false;
        if (gs.myTurn && gs.turnPlayer === 'p1') {
          gs.myTurn = false;
          gs.pending.p1 = aiChooseSync('p1');
          promptNextPicker();
        }
        return { ok: true, seats: seatSetup.map(s => s.key + (s.human ? '*' : '') + ':' + s.team) };
      } catch (e) {
        return { ok: false, e: e.message + ' ' + e.stack };
      }
    }, sc);
    let res = { started, rounds: 0 };
    if (started.ok) {
      let lastSig = '',
        lastChange = Date.now();
      while (true) {
        await page.waitForTimeout(1500);
        const st = await page.evaluate(() => {
          // a human pick could be stuck if the AI flag gets reset; auto-answer it
          if (gs.myTurn && gs.turnPlayer && !gameEnded) {
            const w = gs.turnPlayer;
            gs.myTurn = false;
            gs.pending[w] = aiChooseSync(w);
            promptNextPicker();
          }
          const ov = document.getElementById('overlay');
          return {
            round: gs.round,
            ended: gameEnded,
            hps: (typeof PLAYERS !== 'undefined' ? PLAYERS : []).map(w => gs[w] && Math.round(gs[w].hp)),
            busy: gs.busy,
            scr: [...document.querySelectorAll('.screen.active')].map(e => e.id).join(','),
            puzzle:
              document.getElementById('puzzle-screen') &&
              document.getElementById('puzzle-screen').classList.contains('active')
          };
        });
        const sig = JSON.stringify([st.round, st.hps, st.ended]);
        if (sig !== lastSig) {
          lastSig = sig;
          lastChange = Date.now();
        }
        res.rounds = st.round;
        res.last = st;
        // QA_SHOT=1: one screenshot mid-fight, to see how the foes look
        if (
          process.env.QA_SHOT &&
          !res.shot &&
          st.round >= 2 &&
          /battle/.test(st.scr) &&
          !st.puzzle &&
          !st.ended
        ) {
          res.shot = true;
          await page.screenshot({ path: `${OUT}/shots/battle_${name}_mid.png` });
        }
        if (st.ended) break;
        if (Date.now() - lastChange > STALL) {
          res.stall = true;
          await page.screenshot({ path: `${OUT}/shots/battle_${name}_stall.png` });
          break;
        }
        if (Date.now() - t0 > MAXMS) {
          res.timeout = true;
          break;
        }
      }
      if (res.last && res.last.ended) {
        await page.waitForTimeout(2500);
        await page.screenshot({ path: `${OUT}/shots/battle_${name}_end.png` });
        res.endText = await page.evaluate(() => (document.getElementById('overlay') || {}).innerText || '');
        // press Back to the Map
        await page.evaluate(() => document.getElementById('btn-continue').click());
        await page.waitForTimeout(2500);
        res.onEnd = await page.evaluate(() => window.__end);
        res.after = await page.evaluate(() =>
          [...document.querySelectorAll('.screen.active')].map(e => e.id).join(',')
        );
      }
    }
    res.ms = Date.now() - t0;
    res.errs = errs.splice(0);
    out[name] = res;
    console.error(
      name,
      JSON.stringify({
        r: res.rounds,
        ended: res.last && res.last.ended,
        stall: res.stall,
        errs: res.errs.length,
        onEnd: res.onEnd
      })
    );
    fs.writeFileSync(
      `${OUT}/battle_${process.argv[3] || 'x'}.json`,
      JSON.stringify({ out, missing: [...missing] }, null, 1)
    );
  }
  await b.close();
})();
