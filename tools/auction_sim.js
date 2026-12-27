// The blind auction's odds: node tools/auction_sim.js [games]
// blind: bids to a fixed share of the average, no pokes. pokes: uses its four and bids to the average of what it
// could be. sharp: that, and a buyer who knows their trade holding on past their guess tells it something.
const B = require('../js/blind_auction.js');
const N = +process.argv[2] || 4000;
const could = L =>
  B.GOODS.filter(
    g =>
      (!L.seen.lift || g[3] === L.seen.lift) &&
      (!L.seen.shake || g[4] === L.seen.shake) &&
      (!L.seen.sniff || g[5] === L.seen.sniff)
  );
const mean = a => a.reduce((x, g) => x + g[2], 0) / Math.max(1, a.length);
function game(how, kid) {
  const S = B.create({ purse: 480, kid });
  for (;;) {
    const L = B.lot(S);
    if (how === 'all')
      while (B.next(L) <= S.purse && B.next(L) < 90) {
        if (L.lead !== 'you') B.you(S);
        if (!B.answer(S)) break;
      }
    if (how !== 'blind' && how !== 'all') {
      const ks = ['shake', 'sniff', 'lift'];
      for (const k of kid ? ks : [ks[0]]) B.poke(S, k);
    }
    const limit = () => {
      if (how === 'blind') return B.MEAN * 0.7;
      let a = could(L);
      if (how === 'sharp' && L.price > B.MEAN * 1.05)
        for (const [i, k] of [
          [0, 'metal'],
          [1, 'sea']
        ])
          if (L.lead === i) a = a.filter(g => g[1] === k && g[2] * 1.12 >= L.price);
      if (how === 'sharp') {
        if (L.out[0] && L.price < 40) a = a.filter(g => g[1] !== 'metal' || g[2] < L.price * 1.6);
        if (L.out[1] && L.price < 40) a = a.filter(g => g[1] !== 'sea' || g[2] < L.price * 1.6);
      }
      return mean(a) * 0.85;
    };
    for (;;) {
      const a = B.answer(S);
      if (L.lead !== 'you' && B.canBid(S) && B.next(L) <= limit()) {
        B.you(S);
        continue;
      }
      if (!a) break;
    }
    B.sell(S);
    if (++S.i >= B.LOTS) break;
  }
  return B.sum(S);
}
for (const [how, kid] of [['blind'], ['pokes'], ['sharp'], ['pokes', true]]) {
  const r = Array.from({ length: N }, () => game(how, kid)).sort((a, b) => a - b);
  console.log(
    (how + (kid ? ' (kid)' : '')).padEnd(14),
    'average',
    (r.reduce((a, b) => a + b, 0) / N).toFixed(1) + 'd',
    'up',
    ((r.filter(x => x > 0).length / N) * 100).toFixed(0) + '%',
    'worst tenth',
    r[Math.floor(N / 10)],
    'best tenth',
    r[Math.floor(N * 0.9)]
  );
}
