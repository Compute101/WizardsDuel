// Plays the badger rearing rules (js/badger_engine.js) with different carers and prints how the cubs turn
// out. node tools/badger_sim.js [runs]
const B = require('../js/badger_engine.js');
const runs = +process.argv[2] || 200;
const DAY = 86400000;
// a carer: on each day, does each task with chance p (sit gives that share of the wanted time)
const CARERS = {
  perfect: { p: 1, sit: 1 },
  good: { p: 0.9, sit: 0.9 },
  busy: { p: 0.7, sit: 0.5 },
  'misses a day': { p: 1, sit: 1, skip: [3] },
  'weekend away': { p: 1, sit: 1, skip: [2, 3] },
  careless: { p: 0.4, sit: 0.3 },
  absent: { p: 0, sit: 0 }
};
for (const [name, c] of Object.entries(CARERS)) {
  const grades = {},
    wild = { n: 0 },
    sick = { n: 0 };
  let trust = 0,
    cubs = 0;
  for (let r = 0; r < runs; r++) {
    let now = new Date(2026, 11, 1, 9).getTime();
    const S = B.create(r * 7919 + 1, now);
    // pair the first sow and boar: lead the boar into the sow's stall (the dwarves trust him enough here)
    const sow = S.badgers[0],
      boar = S.badgers[1];
    boar.trust = 50;
    B.lead(S, boar, 0);
    B.step(S, 0, now);
    B.step(S, 21 * 60, now);
    B.lead(S, boar, 1);
    let rand = r * 31 + 7;
    const rnd = () => (rand = (rand * 1103515245 + 12345) >>> 0) / 4294967296;
    for (let d = 0; d < 10; d++) {
      const live = S.badgers.filter(b => b.cub && !b.gone);
      if (!live.length) break;
      if (!(c.skip || []).includes(d)) {
        S.carry.worms = S.carry.water = 9;
        for (const k of live) {
          if (rnd() < c.p) B.feed(S, k);
          if (rnd() < c.p) B.water(S, k);
          if (rnd() < c.p) B.muck(S, k);
          if (k.sick && rnd() < c.p) B.dose(S, k);
          B.sit(S, k, B.sitWant(k) * c.sit);
        }
      }
      for (const n of B.step(S, 0, (now += DAY))) {
        if (/is loose in the paddock/.test(n)) wild.n++;
        if (/shivering/.test(n)) sick.n++;
      }
    }
    for (const g of S.reared) grades[g.grade] = (grades[g.grade] || 0) + 1;
    cubs += S.reared.length;
  }
  console.log(name.padEnd(14), 'grown', cubs, JSON.stringify(grades), 'wild', wild.n, 'sick', sick.n);
}
