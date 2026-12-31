// ═══════════════════════════════════════════════════════════════════════
// THE LOGS (the Counting House, docs/freeports-design.md): turns what happened to a ship (the voyage the engine
// kept, js/trade_engine.js: v.ev) into what her master wrote about it, in the words of dialogue/freeports.md.
//   ShipLog.write(S, v)  → { lines: [{ day, text }], n }    and marks those lines used (S.said), so nobody
//                          writes the same thing twice in a season
// Nothing here is made up: every line comes from something the engine did. Runs in Node too.
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const Dialogue = root.Dialogue || (typeof require === 'function' ? require('./dialogue.js') : null),
    T = root.TradeEngine || (typeof require === 'function' ? require('./trade_engine.js') : null);
  // (js/money.js is a plain script const in the browser, not a property of window)
  const purse = () => (typeof Money === 'undefined' ? require('./money.js') : Money);
  const dlg = Dialogue.book('freeports');
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const first = n => String(n || 'somebody').split(' ')[0];
  const PRO = {
    m: { he: 'he', him: 'him', his: 'his', himself: 'himself', boy: 'boy' },
    f: { he: 'she', him: 'her', his: 'her', himself: 'herself', boy: 'girl' }
  };
  // {he} {him} {his} {himself} {He} {His} for a person
  function pro(sex) {
    const p = PRO[sex] || PRO.m;
    return { ...p, He: cap(p.he), His: cap(p.his) };
  }

  // how much each kind of thing wants to be told: 9 always is, 0 only fills a quiet voyage
  const WEIGHT = {
    died: 9,
    storm: 8,
    calmed_water: 8,
    calmed_air: 8,
    saved: 9,
    hurt: 6,
    jumped: 9,
    found: 9,
    saw: 8,
    picked: 8,
    passed: 8,
    robbed: 8,
    fought: 8,
    outran: 7,
    paid: 7, // prettier-ignore
    pulled: 8,
    nursed: 8,
    ran: 7,
    threw: 8,
    wedding: 8,
    nowedding: 8,
    fare_bad: 7,
    landed: 6,
    landed_late: 7,
    pax_storm: 5,
    fare: 5,
    nofare: 3,
    noanswer: 4,
    hidden_brave: 8,
    hidden_captain: 8,
    hidden_wanted: 8,
    hidden_thief: 7,
    hidden_drinks: 7,
    me_drinks: 6,
    job: 5,
    joblate: 6,
    sold: 4,
    sold_low: 5,
    sold_high: 6,
    crack: 6,
    smell: 5,
    damp: 5,
    broke: 5,
    washed: 5,
    spoilt: 3,
    friends: 5,
    foes: 5,
    better: 4,
    dear: 4,
    coin: 3,
    heavy: 5,
    leak: 5,
    tired: 5,
    blow: 3,
    calm: 3,
    sea: 1,
    cook_none: 3 // prettier-ignore
  };
  const weightOf = e =>
    WEIGHT[e.k] != null
      ? WEIGHT[e.k]
      : /^mark_|^pax_/.test(e.k)
        ? 6
        : /^hidden_/.test(e.k)
          ? 6
          : /^hint_/.test(e.k)
            ? 4
            : 2;

  let book = null; // section → its lines
  function lines(k) {
    if (!book) book = dlg.under('log');
    const v = book[k + '.line'];
    return v == null ? [] : Array.isArray(v) ? v : [v];
  }
  // a line of this kind that hasn't been used this season
  function unused(S, k, keep) {
    const all = lines(k),
      said = (S.said[k] = S.said[k] || []);
    let free = all.map((x, i) => i).filter(i => !said.includes(i));
    if (!free.length) {
      if (!keep || !all.length) return null;
      said.length = 0; // it has to be said: start the list again
      free = all.map((x, i) => i);
    }
    const i = free[Math.floor(Math.random() * free.length)];
    said.push(i);
    return all[i];
  }
  const goods = g => (T.GOODS[g] ? T.GOODS[g].name : 'cargo');

  const COUNT = 'no one two three four five six seven eight nine ten eleven twelve'.split(' ');
  const lots = n => (COUNT[n] || n) + (n === 1 ? ' lot' : ' lots');
  // sums the way people say them: to the shilling
  const about = p => {
    const Money = purse();
    return Money.say(p >= Money.S * 3 ? Math.round(p / Money.S) * Money.S : p);
  };

  function fill(S, v, e, text) {
    const who = v.names[e.who] || (v.pax || {})[e.pax] || {}, // (a sailor, or a passenger)
      by = e.other || e.by, // (whoever held on may be the one writing)
      other = by && v.by && by === v.by.id ? { name: 'the mate', sex: 'm' } : v.names[by] || {},
      crew = Object.keys(v.names).filter(id => !v.by || id !== v.by.id);
    const any = v.names[crew[Math.floor(Math.random() * crew.length)]] || { name: 'The cat', sex: 'm' };
    const vars = {
      ...pro(who.sex),
      who: first(who.name),
      other: other.name === 'the mate' ? 'the mate' : first(other.name),
      his_other: pro(other.sex).his,
      who_any: first(any.name) === 'The' ? 'The cat' : first(any.name),
      his_any: pro(any.sex).his,
      ship: v.ship,
      port: e.port ? T.PORTS[e.port].name : '',
      good: goods(e.g),
      good_cap: cap(goods(e.g)),
      n: e.n ? lots(e.n) : '',
      coin: e.coin != null ? about(e.coin) : ''
    };
    return text
      .replace(/\{(\w+)\}/g, (all, k) => (vars[k] != null ? vars[k] : all))
      .replace(/(^|[.!?] )([a-z])/g, (all, a, b) => a + b.toUpperCase()); // "two lots of the salt" can start a sentence
  }

  function write(S, v) {
    const me = v.by && v.by.id;
    // what's worth telling, in the order it happened; nobody writes of themselves by name
    let ev = v.ev
      .map((e, i) => ({ ...e, i }))
      .filter(e => e.k !== 'away' && (e.who == null || (e.who !== me && e.other !== me && v.names[e.who])));
    // one sale a port is enough, the biggest
    const best = {};
    for (const e of ev)
      if (/^(sold|job)/.test(e.k)) {
        const k = e.port;
        if (!best[k] || weightOf(e) + (e.coin || 0) / 1e4 > weightOf(best[k]) + (best[k].coin || 0) / 1e4)
          best[k] = e;
      }
    ev = ev.filter(e => !/^(sold|job)/.test(e.k) || best[e.port] === e);
    // and one of each small thing
    const seen = new Set();
    ev = ev.filter(e => {
      const k = e.k + (weightOf(e) >= 6 ? ':' + (e.who || e.i) : '');
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    const want = Math.max(3, Math.min(9, 2 + Math.round(v.sailed * 0.9)));
    const chosen = ev
      .slice()
      .sort((a, b) => weightOf(b) - weightOf(a) || a.i - b.i)
      .filter((e, i) => i < want || weightOf(e) >= 7)
      .sort((a, b) => a.i - b.i);
    const out = [];
    let day = 0;
    const put = (e, k, keep) => {
      const line = unused(S, k, keep);
      if (!line) return false;
      const d = Math.max(day + (day ? 1 : 0), e.t * 2 - Math.floor(Math.random() * 2));
      const text = fill(S, v, e, line);
      if (d === day && out.length) out[out.length - 1].text += ' ' + text;
      else out.push({ day: (day = Math.max(1, d)), text, k: e.k });
      return true;
    };
    for (const e of chosen) {
      if (e.k === 'storm') {
        const k = e.cause && lines('storm_' + e.cause).length ? 'storm_' + e.cause : 'storm';
        put(e, k, true);
      } else if (e.k === 'died') {
        put(e, e.cause === 'sick' || e.cause === 'fever' ? 'died_sick' : 'died', true);
        const why = unused(S, 'why_' + e.cause);
        if (why && out.length) out[out.length - 1].text += ' ' + fill(S, v, e, why);
      } else put(e, e.k, weightOf(e) >= 7);
    }
    // a quiet trip is still worth a line: where she called
    if (!out.length && v.stops[0]) put({ port: v.stops[0], t: Math.max(1, Math.round(v.sailed / 2)) }, 'port_' + v.stops[0], true); // prettier-ignore
    const short = v.ev.some(e => e.k === 'died');
    put({ k: 'home', t: v.sailed }, short ? 'home_short' : 'home', true);
    return out;
  }

  const ShipLog = { write, pro, first, goods, COUNT, lines, lots, about, cap };
  root.ShipLog = ShipLog;
  if (typeof module === 'object' && module.exports) module.exports = ShipLog;
})(typeof window !== 'undefined' ? window : globalThis);
