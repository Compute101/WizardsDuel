// The trading cards' numbers (js/cards.js): node tools/cards_sim.js [games]
// Card Clash: how often you win playing any card, and playing well; and how many packs an album takes.
const C = require('../js/cards.js');
C.setData(require('../cards.json'));
const N = +process.argv[2] || 4000;
const any = h => Math.floor(Math.random() * h.length);
// the cheapest card that wins; if none does, the weakest
const well = (h, f) => {
  const by = h.map((k, i) => i).sort((a, b) => C.power(h[a], f) - C.power(h[b], f));
  const w = by.find(i => C.clash(h[i], f) > 0);
  return w == null ? by[0] : w;
};
const BOXES = require('../cards.json').boxes.map(b => b[0]);
for (const packs of [0, 5, 20])
  for (const [name, how] of [
    ['any card', any],
    ['well', well]
  ]) {
    const line = BOXES.map(id => {
      let won = 0;
      for (let i = 0; i < N; i++) {
        const q = C.ready({});
        C.openPack(q, 'Wrenford', C.STARTER);
        for (let p = 0; p < packs; p++) C.openPack(q);
        const you = C.deal(C.mine(q)),
          foe = C.deal(C.hand(q, id, 0));
        let s = 0;
        for (const f of foe) s += C.clash(you.splice(how(you, f), 1)[0], f);
        if (s > 0) won++;
      }
      return `${id} ${((100 * won) / N).toFixed(0)}%`;
    });
    console.log(`${packs} packs, playing ${name}, won against: ${line.join(', ')}`);
  }
const runs = 60;
for (const share of [0.5, 0.75, 0.9, 1]) {
  let t = 0;
  for (let i = 0; i < runs; i++) {
    const q = C.ready({});
    C.openPack(q, null, C.STARTER);
    while (C.kinds(q) < C.list.length * share && t < 1e6) {
      C.openPack(q);
      t++;
    }
  }
  console.log(`${share * 100}% of the ${C.list.length} cards: ${Math.round(t / runs)} packs, without a swap`);
}
