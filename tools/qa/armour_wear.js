// How long armour lasts (docs/armour-design.md): squads fight on a battle map with the AI playing every seat, and the
// blows each of your suits takes are counted (nothing breaks meanwhile). From those and ARMOUR_QUALITY: how many
// fights till the first suit in the party needs a smith, and what it'd be at other break chances.
//   node tools/qa/armour_wear.js [case,…|all] [fights=5]     run a case or two at a time, several processes at once
const { launch, boot } = require('./serve');
const L = (key, level) => ({ key, level: level || 0 });
const CASES = {
  // Explore: a graduate and hired blades against rival crews
  hireling: [[L('soldier')], [L('soldier', 1), L('archer', 1), L('halberdier', 1)]],
  hired3: [
    [L('soldier'), L('halberdier'), L('archer')],
    [L('soldier', 1), L('soldier', 1), L('archer', 1), L('halberdier', 1), L('halberdier', 1)]
  ],
  // the Front Lines: your four conscripts, by mission
  overthetop: [
    [L('soldier'), L('halberdier'), L('archer'), L('soldier')],
    [L('tusk_warrior'), L('tusk_warrior'), L('tusk_spear'), L('tusk_hunter'), L('tusk_hunter')]
  ],
  redoubt: [
    [L('soldier'), L('halberdier'), L('archer'), L('soldier')],
    [
      L('tusk_guard'),
      L('tusk_warrior', 1),
      L('tusk_spear'),
      L('tusk_hunter', 1),
      L('tusk_spear'),
      L('tusk_boar')
    ]
  ]
};
const PICK = !process.argv[2] || process.argv[2] === 'all' ? Object.keys(CASES) : process.argv[2].split(',');
const N = +process.argv[3] || 5;
(async () => {
  const { b, page, errs } = await launch();
  await boot(page);
  await page.evaluate(() => {
    window.__breaks = {};
    for (const k in ARMOUR_QUALITY) {
      __breaks[k] = ARMOUR_QUALITY[k].breaks;
      ARMOUR_QUALITY[k].breaks = 0;
    }
    const takes = armourTakes;
    armourTakes = (tgt, dmg) => {
      if (dmg > 0 && armourOn(gs[tgt])) __blows[tgt] = (__blows[tgt] || 0) + 1;
      return takes(tgt, dmg);
    };
  });
  for (const name of PICK) {
    const [allies, foes] = CASES[name],
      fights = [];
    for (let i = 0; i < N; i++) {
      await page.evaluate(
        ({ allies, foes }) => {
          window.__blows = {};
          window.__end = null;
          Explore.fightAway({
            guest: true,
            spar: true,
            auto: true,
            map: 'bt_road',
            wizKey: 'skadi',
            allies,
            foes,
            onEnd: (won, low, hp, info) => (window.__end = { won, rounds: info && info.rounds })
          });
        },
        { allies, foes }
      );
      const t0 = Date.now();
      let r = null;
      while (!r && Date.now() - t0 < 120000) {
        r = await page.evaluate(() => {
          const st = FieldBattle._state();
          if (st) {
            FieldBattle._speed(10);
            if (st.phase === 'end') {
              window.__suits = PLAYERS.filter(
                p => gs[p] && gs[p].cfg.armour && st.units.some(u => u.who === p && u.team === 'A')
              ).map(p => ({
                key: gs[p].key,
                quality: gs[p].cfg.armour.quality,
                blows: __blows[p] || 0
              }));
              document.querySelector('[data-b="leave"]')?.click();
            }
          }
          return __end && { ...__end, suits: __suits };
        });
        await page.waitForTimeout(150);
      }
      if (r) fights.push(r);
      await page.waitForTimeout(700);
    }
    const breaks = await page.evaluate(() => __breaks),
      by = k =>
        // the chance somebody's suit goes in one fight, averaged over the fights → fights till the first
        1 /
        (fights.reduce(
          (a, f) => a + 1 - f.suits.reduce((p, s) => p * Math.pow(1 - breaks[s.quality] * k, s.blows), 1),
          0
        ) /
          fights.length);
    const blows = fights.reduce((a, f) => a + f.suits.reduce((x, s) => x + s.blows, 0), 0) / fights.length;
    console.log(
      `${name.padEnd(11)} ${fights.length} fights, won ${fights.filter(f => f.won).length}; blows a fight ${blows.toFixed(1)} on ${allies.length} suits` +
        `; fights till the first breaks: now ${by(1).toFixed(1)}, half the chance ${by(0.5).toFixed(1)}, a quarter ${by(0.25).toFixed(1)}`
    );
  }
  console.log(errs.filter(e => e.t === 'pageerror').slice(0, 3));
  await b.close();
})();
