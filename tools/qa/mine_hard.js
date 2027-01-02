// QA: the hard Delve's rules, guard posts and sending dwarves home, in the engine. node tools/qa/mine_hard.js
const M = require('../../js/mine_engine.js');
const W = M.W;
let bad = 0;
const ok = (name, v, info) => {
  if (!v) bad++;
  console.log((v ? 'ok   ' : 'FAIL ') + name + (info == null ? '' : '  (' + info + ')'));
};
const floor = (S, x0, y0, x1, y1) => {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) Object.assign(S.tiles[M.idx(x, y)], { k: 'f', s: true, o: '', d: false });
};
// a rich hold, two stairs down, its stores full, saved on gentle and then opened on hard
function rich(seed) {
  const S = M.newGame(seed),
    gy = S.gate.map(i => (i / W) | 0)[0];
  floor(S, 3, gy, 26, gy + 1);
  floor(S, 10, gy + 2, 16, gy + 6);
  M.designate(S, 'room:stockpile', 10, gy + 2, 16, gy + 6);
  for (const z of [0, 1]) {
    for (const i of M.deepTiles(S, z)) Object.assign(S.tiles[i], { k: 'f', sr: 'down', s: true, o: '' });
    const b = S.deep[z] + M.STRIDE * W;
    for (const dy of [-1, 0, 1])
      for (const dx of [-1, 0, 1])
        Object.assign(S.tiles[b + dx + dy * W], { k: 'f', sr: 'up', s: true, o: '' });
    S.stairs.push({ z, c: S.deep[z], done: true });
    S.links.push([S.deep[z], b]);
    S.quotaDone[z] = true;
    // a passage from where you come in to the next deep spot
    const from = z ? S.deep[z - 1] + M.STRIDE * W : M.idx(3, gy),
      to = S.deep[z],
      [fx, fy, tx, ty] = [from % W, (from / W) | 0, to % W, (to / W) | 0];
    floor(S, Math.min(fx, tx), fy, Math.max(fx, tx), fy);
    floor(S, tx, Math.min(fy, ty), tx, Math.max(fy, ty));
  }
  S.depth = 2;
  Object.assign(S.stock, { capwood: 1000, food: 400, ale: 200, gems: 6, iron: 10 });
  Object.assign(S.got, { copper: 20, tin: 20, iron: 12 });
  S.t = M.DAY * 15;
  M.soldiersArrive(S);
  S.soldiersT = S.t - M.DAY * 5;
  const T = JSON.parse(JSON.stringify(S));
  M.migrate(T);
  M.setHard(T, true);
  return T;
}
const run = (S, days, each) => {
  for (let k = 0; k < days * M.DAY; k++) {
    M.tick(S, 1);
    if (each) each();
  }
};

{
  const S = rich(3);
  ok('the crew may grow by three a stair', M.crewMax(S) === 26, M.crewMax(S));
  ok('quotas already met stay met', M.quotaMet(S, 0) && M.quotaMet(S, 1));
  run(S, 1.2);
  ok('the Thane asks a levy', !!S.levy, S.levy && JSON.stringify(S.levy.want));
  ok('a quarter of a thousand capwood', S.levy && S.levy.want.capwood >= 200);
  const w = S.levy.want,
    was = S.stock.capwood;
  for (const k in w) S.stock[k] = Math.max(S.stock[k] || 0, w[k]);
  ok('it can be sent', M.payLevy(S).ok && S.stock.capwood === was - w.capwood && S.levies === 1);
  run(S, 7.5, () => Object.assign(S.stock, { food: 100, ale: 100 }));
  ok('a missed levy is remembered', S.levyMiss === 1, 'missed ' + S.levyMiss);
  S.t = 1e5;
  S.levyT = S.t;
  run(S, 0.02, () => Object.assign(S.stock, { food: 100, ale: 100 }));
  for (const k in S.levy.want) S.stock[k] = 999;
  M.payLevy(S);
  ok('and made good by the next', S.levyMiss === 0);
}
{
  // caravan: only so much of each, and it remembers over a save
  const S = rich(4);
  S.caravan = { leave: S.t + 100 };
  let n = 0;
  while (M.trade(S, 'capwood', 1).ok && n < 2000) n++;
  ok('a caravan takes 12 capwood, not 1000', n === M.CARAVAN.wants, n);
  M.setHard(S, false);
  n = 0;
  while (M.trade(S, 'capwood', 1).ok && n < 50) n++;
  ok('gentle: as many as you like', n === 50);
}
{
  // guard posts: down two layers, by foot, and back to their own round after
  const S = rich(5);
  const dest = S.deep[1] + M.STRIDE * W,
    sol = S.dwarves.filter(d => d.trade === 'soldier');
  const R = sol.map(d => M.post(S, d.id, dest));
  ok(
    'posted on the third layer',
    R.every(r => r.ok),
    R.map(r => r.why).join()
  );
  S.hard = false; // nothing else going on
  S.soldiersT = S.t;
  run(S, 0.3);
  const near = d => Math.hypot(d.x - (dest % W), d.y - ((dest / W) | 0));
  ok(
    'both get there',
    sol.every(d => near(S.dwarves.find(w => w.id === d.id)) < 3),
    sol.map(near).join()
  );
  ok('and not on one tile', new Set(sol.map(d => d.x + ',' + d.y)).size === sol.length);
  ok('rock is refused', !M.post(S, sol[0].id, M.idx(W - 1, 1)).ok);
  M.post(S, sol[0].id, -1);
  ok('stand easy', !M.posted(sol[0]));
  ok('a brewer is refused', !M.post(S, S.dwarves.find(d => !d.drafted).id, dest).ok);
}
{
  // sending home
  const S = rich(6);
  const m = S.dwarves.find(d => d.trade === 'miner');
  ok('not below seven', !M.sendHome(S, m.id, true).ok);
  for (let k = 0; k < 2; k++) {
    const c = JSON.parse(JSON.stringify(m));
    S.dwarves.push(
      Object.assign(c, { id: S.nextId++, name: 'Spare ' + k, job: null, path: [], gear: { w: 'hammer' } })
    );
  }
  const d = S.dwarves[S.dwarves.length - 1],
    n = S.dwarves.length,
    h = S.stock.hammer || 0;
  ok('a spare one goes', M.sendHome(S, d.id, true).ok);
  run(S, 0.3);
  ok('out of the gate, their hammer left behind', S.dwarves.length === n - 1 && S.stock.hammer === h + 1);
  ok('nobody mourns', !S.dead.length);
  ok("the Thane's two soldiers stay", !M.sendHome(S, S.dwarves.find(q => q.trade === 'soldier').id, true).ok);
}
{
  // thieves: with no soldiers about they get away with something; never more than half of it
  const S = rich(7);
  S.dwarves = S.dwarves.filter(d => d.trade !== 'soldier');
  S.durin.down = S.t + 1e6;
  const was = Object.assign({}, S.stock);
  M._thieves(S);
  const n = S.foes.filter(f => f.kind === 'goblin').length;
  S.thiefT = 1e9;
  run(S, 0.6);
  ok('thieves rob an unguarded hold', S.stolen > 0, `${n} came, ${S.stolen} got away`);
  ok('and are gone', !S.foes.some(f => f.kind === 'goblin'));
  ok('the crew are unharmed', !S.dead.length);
  ok(
    'the gems: no more than half each time',
    (S.stock.gems || 0) >= was.gems / 4,
    S.stock.gems + ' of ' + was.gems
  );
}
{
  // with the warriors posted at the gate
  let got = 0,
    came = 0;
  for (let s = 10; s < 20; s++) {
    const S = rich(s);
    for (const d of S.dwarves.filter(q => q.drafted)) M.post(S, d.id, S.gate[0]);
    run(S, 0.1);
    M._thieves(S);
    came += S.foes.filter(f => f.kind === 'goblin').length;
    S.thiefT = 1e9;
    run(S, 0.4);
    got += S.stolen || 0;
  }
  ok('two soldiers at the gate stop most', got < came / 3, `${got} of ${came} got away`);
}
{
  // the Thane never asks for more than the mountain has
  let short = 0;
  for (let s = 1; s <= 200; s++) {
    const S = M.newGame(s);
    for (const hard of [false, true]) {
      M.setHard(S, hard);
      for (let z = 0; z < M.LAYERS.length; z++)
        for (const q of M.quotaOf(S, z)) {
          const there = S.tiles.filter(
            (t, i) => t.o && M.layerOf((i / W) | 0) === z && (M.ORES[t.o] || {}).name === q.kind
          ).length;
          if (q.need > there) short++;
        }
    }
  }
  ok('every quota can be met, over 200 mountains', !short, short);
}
{
  // fires: with no wood or coal a batch is smaller, never nothing
  ok('a cold still still brews', M.RECIPES.brew.cold.ale > 0 && M.RECIPES.cook.cold.meal >= 2);
}
console.log(bad ? bad + ' FAILED' : 'all good');
process.exit(bad ? 1 : 0);
