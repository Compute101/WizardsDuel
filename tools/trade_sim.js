// The Counting House, played by three owners: node tools/trade_sim.js [seasons] [easy|normal|hard] [seasons a House]
// careful: loads to the line, mends, hires a full crew with a cook, feeds them, runs from storms.
// greedy: fills her past the line, mends when she must, sails short, stands on. careless: whatever, and never mends.
// Aims (docs/freeports-design.md): careful makes a decent living and nearly always keeps everybody; greedy makes
// more, some seasons, and loses people; careless goes broke.
const T = require('../js/trade_engine.js');
const N = +process.argv[2] || 200,
  DIFF = process.argv[3] || 'normal',
  LONG = +process.argv[4] || 1;
let R = 1;
const rnd = () => ((R = (R * 16807) % 2147483647), R / 2147483647);
const OWN = {
  careful: { over: 1, bold: 0.75, mend: 78, crew: 0, cook: 1, good: true, rest: false, storm: 'run', heavy: 'throw', keepBack: 120 }, // prettier-ignore
  greedy: { over: 1.45, bold: 0.95, mend: 42, crew: -1, cook: 0, good: false, storm: 'stand', heavy: 'keep', keepBack: 24 }, // prettier-ignore
  careless: { over: 1.3, bold: 1, mend: 0, crew: -1, cook: 0, good: false, storm: 'stand', heavy: 'keep', keepBack: 0, daft: 0.6 } // prettier-ignore
};
function season(how, seed) {
  const o = OWN[how],
    S = T.create({ seed, diff: DIFF });
  R = seed + 7;
  const st = { fleet: 1, gulls: 0, logs: 0, ev: {} };
  for (let i = 0; i < T.SEASON * LONG && !S.over; i++) {
    for (const j of S.board.slice())
      if (how === 'careless' || (S.jobs.filter(x => x.here).length < S.ships.length + 1 && T.seaPath(T.HOME, j.to).len < 5)) T.takeJob(S, j.id); // prettier-ignore
    for (const g of S.quay.slice())
      if (how === 'careless' || S.booked.length < S.ships.length + 1) T.book(S, g.id);
    if (S.cat === 1) S.cat = 2;
    for (const sh of S.ships) {
      if (sh.at !== T.HOME) continue;
      const ty = T.SHIPS[sh.type];
      const count = t => T.crewOf(S, sh).filter(p => p.trade === t).length;
      const want = (t, n) => {
        while (count(t) < n) {
          const p = S.muster.map(id => S.people[id]).filter(x => x.trade === t).sort((a, b) => b.skill / b.wage - a.skill / a.wage)[0]; // prettier-ignore
          if (!p || !T.hire(S, p.id, sh.id)) return;
        }
      };
      want('master', 1);
      if (!count('master')) want('mate', 1);
      if (o.cook) {
        want('cook', 1);
        if (S.purse > 700) want('carpenter', 1);
      }
      const hands = () => count('hand') + count('mate') + count('carpenter');
      while (hands() < Math.max(1, ty.hands + o.crew)) {
        const b = hands();
        want('hand', count('hand') + 1);
        if (hands() === b) break;
      }
      if (sh.hull < o.mend) T.mend(S, sh.id);
      let g = T.suggest(S, sh.id, {
        over: o.over,
        bold: o.bold,
        keep: how === 'careful' ? 1 : how === 'greedy' ? 0.4 : 0,
        far: 14
      });
      if (o.daft && rnd() < o.daft) {
        const ps = Object.keys(T.PORTS).filter(p => p !== T.HOME),
          stops = [ps[Math.floor(rnd() * ps.length)]];
        g = { stops, made: 1, loads: T.legsOf({ stops }).map(l => {
          const gs = T.G.filter(x => T.sells(l.from, x));
          return gs.length ? [{ g: gs[Math.floor(rnd() * gs.length)], n: 14 }] : [];
        }) }; // prettier-ignore
      }
      if (!g || g.made <= 0) continue;
      T.setRound(S, sh.id, { stops: g.stops, loads: g.loads, good: o.good, keep: false });
      const short = T.faults(S, sh, 0).some(f => f.k === 'short' || f.k === 'nomaster');
      if (short && how === 'careful') continue;
      T.send(S, sh.id);
    }
    const full = S.ships.every(x => x.crew.length);
    for (const t of ['trader', 'cutter', 'smack'])
      if (full && S.ships.length < 5 && S.purse > T.SHIPS[t].price + o.keepBack * 5 && S.tide % 24 < 18) {
        T.buyShip(S, t, 'Another');
        break;
      }
    T.endTide(S);
    for (const g of S.gulls) {
      st.gulls++;
      T.answer(S, g.id, { storm: o.storm, jettison: o.heavy, sick: o.good ? 'putin' : 'press', boat: how === 'careful' ? 'take' : 'leave', robbers: 'pay', passenger: 'yes', wedding: how === 'careful' ? 'give' : 'no' }[g.kind]); // prettier-ignore
    }
    if (process.env.TRACE) console.log(S.tide, 'purse', S.purse, 'name', Math.round(S.name), S.ships.map(x => x.name + ' ' + (x.at || x.leg.from + '>' + x.leg.to) + ' h' + Math.round(x.hull) + ' c' + x.crew.length + ' ' + x.hold.map(h => h.n + h.g + (h.job ? '*' : ''))).join(' | '), S.mail.map(m => m.k + (m.k === 'log' ? ':' + m.v.stops + ' made ' + m.v.made + ' [' + m.v.ev.map(e => e.k) + ']' : '')).join(' ')); // prettier-ignore
    for (const m of S.mail) {
      if (m.k === 'log') {
        st.logs++;
        for (const e of m.v.ev) st.ev[e.k] = (st.ev[e.k] || 0) + 1;
      }
      if (m.k === 'bell')
        T.settle(S, S.lost.find(l => l.id === m.lost).crew, how === 'careful' ? 'more' : 'less');
      if (m.k === 'dead') T.settle(S, m.ids, how === 'careful' ? 'more' : 'less');
      if (m.k === 'season') st.sea = m;
    }
    S.mail = [];
    st.fleet = Math.max(st.fleet, S.ships.length);
  }
  return { S, ...st, dead: S.dead.length, lost: S.lost.length, worth: T.worth(S) + (S.drawn || 0) };
}
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
const cr = p => (p / 240).toFixed(1).padStart(5);
if (require.main === module) {
  const all = {};
  for (const how of process.argv[5] ? [process.argv[5]] : Object.keys(OWN)) {
    const L = [];
    for (let i = 1; i <= N; i++) L.push(season(how, i * 101));
    const w = L.map(x => x.worth),
      share = f => Math.round((100 * L.filter(f).length) / N) + '%';
    console.log(
      `${how.padEnd(9)} worth (crowns) low ${cr(pct(w, 0.1))}  middle ${cr(pct(w, 0.5))}  high ${cr(pct(w, 0.9))} | broke ${share(x => x.S.over)} | lost nobody ${share(x => !x.dead)}, a ship ${share(x => x.lost)} | dead ${(L.reduce((a, x) => a + x.dead, 0) / N).toFixed(2)} ships lost ${(L.reduce((a, x) => a + x.lost, 0) / N).toFixed(2)} | fleet ${(L.reduce((a, x) => a + x.fleet, 0) / N).toFixed(1)} voyages ${(L.reduce((a, x) => a + x.logs, 0) / N).toFixed(1)} gulls ${(L.reduce((a, x) => a + x.gulls, 0) / N).toFixed(1)} name ${(L.reduce((a, x) => a + x.S.name, 0) / N).toFixed(0)}`
    );
    for (const x of L) for (const k in x.ev) all[k] = (all[k] || 0) + x.ev[k];
  }
  if (process.argv[6]) console.log(Object.entries(all).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + (n / N).toFixed(2)).join('  ')); // prettier-ignore
}
module.exports = { season };
