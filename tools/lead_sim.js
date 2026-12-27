// The veterans' wargame (js/lead_soldiers.js) played against itself: node tools/lead_sim.js [games]
// How often the dwarves (the player's side) win with both sides played by the same AI, and against a player who
// lets the goblins come; a person should do better than either.
const L = require('../js/lead_soldiers.js');
const N = +process.argv[2] || 2000;
function game(style, kid) {
  const S = L.create({ kid });
  for (let g = 0; !S.over && g < 40; g++) {
    if (S.side === 0 && style === 'wait' && S.round < 3) {
      // shoot, and let them come
      for (const u of S.units.filter(u => u.side === 0 && u.n > 0)) {
        const f = L.targets(S, u).sort((a, b) => a.n - b.n)[0];
        if (f) L.act(S, u, f);
      }
    } else for (let s; !S.over && (s = L.aiStep(S)); ) if (s.f) L.act(S, s.u, s.f);
    S.units.forEach(u => (u.passed = false));
    if (!S.over) L.endTurn(S);
  }
  return S;
}
for (const [style, kid] of [['charge'], ['wait'], ['charge', true], ['wait', true]]) {
  const c = { won: 0, draw: 0, lost: 0 };
  let r = 0;
  for (let i = 0; i < N; i++) {
    const S = game(style, kid);
    c[S.over]++;
    r += Math.min(S.round, L.ROUNDS);
  }
  const p = k => ((c[k] / N) * 100).toFixed(0) + '%';
  console.log(
    `${style}${kid ? ' (little explorer)' : ''}: won ${p('won')}, drawn ${p('draw')}, lost ${p('lost')}, ${(r / N).toFixed(1)} rounds`
  );
}
