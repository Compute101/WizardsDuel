// ═══════════════════════════════════════════════════════════════════════
// THE BRIAR (docs/companion-quests-design.md, "Act III: The Briar Queen"): how Ysbail's thorns spread through the
// Moriquende, hex by hex. Rules only: no DOM, no Explore; runs in Node (tools/qa/briar.js). What it looks like on a
// hex's map is js/wood_map.js, what you can do about it js/explore_briar.js.
//
// Each hex has a stage: 0 clear, 1 at its edge, 2 half the way in, 3 held. It comes in from the Wildwood through a
// breach in the wood's western rim, which widens, and from any hex already held. Every hex it touches goes up a
// stage each PERIOD spent in the Moriquende, on that hex's own clock; never the hex you're standing in, which
// catches up once you've left. It can't hold the hexes next to Elfhome (the Heart Tree keeps them to stage 2).
//   st = { t: minutes run, breach: index into rim(canon), hx: { '<q>,<r>': { s: stage, at: t it last changed,
//          dead: [hearts killed at this stage] } }, scorch: { '<q>,<r>': 1 } }
// ═══════════════════════════════════════════════════════════════════════
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.Briar = m;
})(this, function () {
  'use strict';
  const PERIOD = 3 * 1440, // game minutes for a touched hex to go up a stage
    WIDEN = 2 * PERIOD, // the breach lets in one more hex of the rim each way, this often
    BREACH = 1, // hexes of the rim either side of the breach that are open at the start
    STEP = 240; // the clock is run in steps this long, so a long sleep spreads as slow play would
  const HOME = '0,0';
  const SIDES = { e: [1, 0], ne: [1, -1], nw: [0, -1], w: [-1, 0], sw: [-1, 1], se: [0, 1] };
  const across = (k, s) => {
    const [q, r] = k.split(',').map(Number);
    return q + SIDES[s][0] + ',' + (r + SIDES[s][1]);
  };
  const land = (canon, k) => !!canon.hexes[k] && canon.hexes[k].t !== 'lake';
  const taken = (canon, k) => land(canon, k) && k !== HOME; // a hex the briar can be in

  // the western rim, north to south: the hexes with the Wildwood across their west side
  const rim = canon =>
    Object.keys(canon.hexes)
      .filter(k => taken(canon, k) && !canon.hexes[across(k, 'w')])
      .sort((a, b) => a.split(',')[1] - b.split(',')[1]);
  const cap = k => (Object.keys(SIDES).some(s => across(k, s) === HOME) ? 2 : 3);

  // `hex`: where the galewood was felled (the rim hex nearest it is the breach); else the middle of the rim
  function start(canon, hex) {
    const R = rim(canon),
      mid = hex && R.includes(hex) ? R.indexOf(hex) : R.length >> 1;
    const st = { t: 0, breach: mid, hx: {}, scorch: {} };
    st.hx[R[mid]] = { s: 1, at: 0, dead: [] };
    return st;
  }
  const stage = (st, k) => (st && st.hx[k] ? st.hx[k].s : 0);
  function open(st, canon) {
    // the hexes of the rim the breach lets it into by now
    const w = BREACH + Math.floor(st.t / WIDEN);
    return rim(canon).filter((k, i) => Math.abs(i - st.breach) <= w);
  }
  function touched(st, canon) {
    const out = new Set(open(st, canon));
    for (const k in st.hx)
      if (st.hx[k].s === 3) for (const s in SIDES) if (taken(canon, across(k, s))) out.add(across(k, s));
    return out;
  }
  // the clock runs on by `min` minutes with you in hex `here`: the hexes that changed, [k, stage]
  function pass(st, canon, min, here) {
    const was = {};
    while (min > 0) {
      const d = Math.min(STEP, min);
      min -= d;
      st.t += d;
      for (const k of touched(st, canon)) {
        const h = st.hx[k] || (st.hx[k] = { s: 0, at: st.t, dead: [] });
        if (k === here || h.s >= cap(k) || st.t - h.at < PERIOD) continue;
        if (!(k in was)) was[k] = h.s;
        h.s++;
        h.at = st.t; // a hex you kept waiting by standing in it goes up one stage, not several
        h.dead = [];
      }
    }
    return Object.keys(was).map(k => [k, st.hx[k].s]);
  }
  // back a stage, and its clock starts again (never a held hex)
  function pushBack(st, k) {
    const h = st.hx[k];
    if (!h || h.s < 1 || h.s > 2) return false;
    h.s--;
    h.at = st.t;
    h.dead = [];
    return true;
  }
  // a briar heart killed (a hex has one a stage): true if that was the last and the hex went back a stage
  function killHeart(st, k, i) {
    const h = st.hx[k];
    if (!h || h.s < 1 || h.s > 2 || h.dead.includes(i)) return false;
    h.dead.push(i);
    return h.dead.length >= h.s && pushBack(st, k);
  }

  // the sides of a hex the briar comes in by: held neighbours, and the Wildwood through the breach
  function sidesOf(st, canon, k) {
    const wild = !canon.hexes[across(k, 'w')],
      out = Object.keys(SIDES).filter(s => {
        const n = across(k, s);
        if (canon.hexes[n]) return stage(st, n) === 3;
        return wild && (s === 'w' || s === 'sw' || s === 'nw') && (s === 'w' || across(k, 'w') !== n);
      });
    return out.length ? out : ['w']; // cut off from the rest of it: it came from the west all the same
  }
  // the way home: every hex's side that leads to Elfhome by the shortest walk (round the lakes)
  function wayHome(canon) {
    const way = {},
      q = [HOME];
    const seen = new Set(q);
    const back = { e: 'w', w: 'e', ne: 'sw', sw: 'ne', nw: 'se', se: 'nw' };
    while (q.length) {
      const k = q.shift();
      for (const s in SIDES) {
        const n = across(k, s);
        if (seen.has(n) || !land(canon, n)) continue;
        seen.add(n);
        way[n] = back[s];
        q.push(n);
      }
    }
    return way;
  }
  // in a held hex, the ways out grown shut: those into another held hex, unless it's the way home from one of
  // the two. So there's one path through it, and nobody is ever walled in
  function shutSides(st, canon, k) {
    if (stage(st, k) !== 3) return [];
    const way = wayHome(canon);
    const back = { e: 'w', w: 'e', ne: 'sw', sw: 'ne', nw: 'se', se: 'nw' };
    return Object.keys(SIDES).filter(s => {
      const n = across(k, s);
      return canon.hexes[n] && stage(st, n) === 3 && way[k] !== s && way[n] !== back[s];
    });
  }
  // where a hex's people go once it's at stage 2: the nearest hex east that's still theirs, or Elfhome
  function refuge(st, canon, k) {
    let n = k;
    for (let i = 0; i < 10; i++) {
      n = across(n, 'e');
      if (!canon.hexes[n] || n === HOME) return HOME;
      if (land(canon, n) && stage(st, n) < 2) return n;
    }
    return HOME;
  }
  // ── the end of it (js/explore_sylvara.js): every hex it was in is left scarred, by how far it had come. After
  // the Unbinding they green again, a stage's worth of ground a game week; else they stay as they are ──
  const WEEK = 7 * 1440;
  function end(st, canon, how, now) {
    const sides = {};
    for (const k in st.hx) if (st.hx[k].s) sides[k] = sidesOf(st, canon, k);
    for (const k in st.hx) {
      const h = st.hx[k];
      h.scar = h.s;
      h.sides = sides[k];
      h.s = 0;
      h.dead = [];
    }
    st.over = how;
    st.overAt = now;
  }
  const weeks = (st, now) => (st && st.over ? Math.max(0, Math.floor((now - st.overAt) / WEEK)) : 0);
  const scarOf = (st, k, now) => {
    const h = st.over && st.hx[k];
    return h && h.scar ? Math.max(0, h.scar - (st.over === 'unbinding' ? weeks(st, now) : 0)) : 0;
  };
  // everything js/wood_map.js needs to paint hex k, or null where the briar isn't and hasn't been
  // (`now`: game minutes, for the scars greening once it's over)
  function onHex(st, canon, k, now) {
    if (!st) return null;
    if (st.over) {
      const scar = scarOf(st, k, now || 0),
        burnt = st.over === 'unbinding' ? 0 : st.scorch[k] || 0;
      if (!scar && !burnt) return null;
      const sides = st.hx[k].sides || ['w'];
      return { stage: 0, scar, sides, shut: [], dead: [], scorch: burnt, from: [] };
    }
    const s = stage(st, k),
      from = Object.keys(st.hx).filter(h => st.hx[h].s >= 2 && refuge(st, canon, h) === k);
    if (!s && !from.length && !st.scorch[k]) return null;
    return {
      stage: s,
      sides: sidesOf(st, canon, k),
      shut: shutSides(st, canon, k),
      dead: s ? st.hx[k].dead.slice() : [],
      scorch: st.scorch[k] || 0,
      from
    };
  }
  return {
    PERIOD,
    WIDEN,
    SIDES,
    across,
    rim,
    cap,
    start,
    stage,
    open,
    touched,
    pass,
    pushBack,
    killHeart,
    sidesOf,
    wayHome,
    shutSides,
    refuge,
    onHex,
    end,
    weeks,
    scarOf
  };
});
