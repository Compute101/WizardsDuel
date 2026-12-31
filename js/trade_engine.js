// ═══════════════════════════════════════════════════════════════════════
// THE COUNTING HOUSE: the engine (docs/freeports-design.md). A trading house in the Free Ports: buy ships, set
// them on rounds, hire people to sail them, and wait for the logs. One turn is a TIDE; a season is 24.
// Pure rules, no screen and no words: runs in Node too (tools/trade_sim.js). The screen is js/counting_house.js,
// the logs are written by js/ship_log.js from the events kept here, in the words of dialogue/freeports.md.
//   S = TradeEngine.create({ seed, diff })     a new House, on its first morning
//   TradeEngine.setRound(S, shipId, round); .send(S, shipId); .hire(…); .buy(…); …   what the owner does
//   TradeEngine.endTide(S)                      everything that happens till the next; news lands in S.mail
// THE RULE ABOUT DYING (the user's design): never a bare roll of a die. The weather is chance, but a ship in good
// order comes through any of it. People are lost to FAULTS: over her line, worn out, short of hands, sick with
// nobody to cook, or told to stand on into it. `faults(S, ship)` is the whole list, and the log says which.
// Money is in pennies (js/money.js).
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const s = n => n * 12, // shillings
    c = n => n * 240; // crowns
  const SEASON = 24,
    HOME = 'narrowgate',
    BELL = 4; // tides late before the bell is rung

  // ── the chart ── (at: on the world sketch's own grid, docs/world-map.html)
  const PORTS = {
    narrowgate: { name: 'Narrowgate', at: [1835, 2330], land: 'the Free Ports' },
    seaward: { name: 'Seaward', at: [1555, 2475], land: 'the Lumen Hierarchy' },
    sunmouth: { name: 'Sunmouth', at: [1930, 2885], land: 'the Southlands' },
    sunquay: { name: 'Sunquay', at: [2580, 2560], land: 'the Concord' },
    mournmouth: { name: 'Mournmouth', at: [-150, 2075], land: 'the Gravemarches' },
    baymouth: { name: 'Baymouth', at: [385, 1612], land: 'Gimbaldry' },
    dawnport: { name: 'Dawnport', at: [3450, 1010], land: 'the Tuskholds' },
    gilden: { name: 'Gilden', at: [1130, 330], land: 'Albra' }
  };
  // sea-lanes: [from, to, tides at an ordinary speed, how rough]. The rest are places on the water, for the drawing
  const LANES = [
    ['narrowgate', 'mouth', 0.4, 0.4],
    ['mouth', 'seaward', 0.6, 0.6],
    ['mouth', 'sunmouth', 1.6, 0.7],
    ['seaward', 'sunmouth', 1.6, 0.7],
    ['mouth', 'sunquay', 1.6, 0.8],
    ['sunmouth', 'sunquay', 1.6, 0.8],
    ['mouth', 'cape', 1.2, 0.9],
    ['seaward', 'cape', 1, 0.9],
    ['cape', 'strait', 1.1, 1.1],
    ['strait', 'corner', 0.8, 1.2],
    ['corner', 'mournmouth', 0.5, 1.2],
    ['mournmouth', 'baymouth', 1.2, 1.1],
    ['mournmouth', 'west', 1.4, 1.2],
    ['baymouth', 'west', 1, 1.2],
    ['west', 'gilden', 1.6, 1.3],
    ['sunquay', 'eastcape', 1.4, 1.1],
    ['eastcape', 'dawnport', 1.6, 1.3]
  ];
  const WATER = {
    mouth: [1835, 2690],
    cape: [1230, 2920],
    strait: [230, 2715],
    corner: [-270, 2500],
    west: [-260, 700],
    eastcape: [3560, 2700]
  };
  const spot = id => (PORTS[id] ? PORTS[id].at : WATER[id]);
  const seaPaths = {};
  function seaPath(a, b) {
    const k = a + '>' + b;
    if (seaPaths[k]) return seaPaths[k];
    const D = { [a]: 0 },
      P = {},
      open = new Set([a]);
    while (open.size) {
      let u = null;
      for (const x of open) if (u == null || D[x] < D[u]) u = x;
      open.delete(u);
      for (const [x, y, len, rough] of LANES) {
        const w = x === u ? y : y === u ? x : null;
        if (!w || (D[w] != null && D[w] <= D[u] + len)) continue;
        D[w] = D[u] + len;
        P[w] = { from: u, len, rough };
        open.add(w);
      }
    }
    const path = [];
    for (let x = b; x !== a; x = P[x].from) path.unshift({ to: x, ...P[x] });
    return (seaPaths[k] = { len: D[b], steps: path });
  }
  // where a ship is, `done` tides along: a point for the chart, and how rough the water is there
  function along(a, b, done) {
    const { steps } = seaPath(a, b);
    let d = done;
    for (const st of steps) {
      if (d <= st.len || st === steps[steps.length - 1]) {
        const A = spot(st.from),
          B = spot(st.to),
          f = Math.max(0, Math.min(1, d / st.len));
        return { x: A[0] + (B[0] - A[0]) * f, y: A[1] + (B[1] - A[1]) * f, rough: st.rough };
      }
      d -= st.len;
    }
    return { x: spot(b)[0], y: spot(b)[1], rough: 0.5 };
  }

  // ── what's traded ── price: a lot's in an ordinary market; deep: how many lots before the price really moves;
  // from / to: how cheap where it's made, how dear where it's wanted; spoils: the chance a lot goes off each tide
  const GOODS = {
    barley: { name: 'barley', price: 22, deep: 40, spoils: 0.015, from: { seaward: 0.55 }, to: { dawnport: 1.6, mournmouth: 1.45, sunquay: 1.3 } }, // prettier-ignore
    butter: { name: 'butter', price: 34, deep: 30, spoils: 0.05, from: { seaward: 0.55 }, to: { sunmouth: 1.6, sunquay: 1.45 } }, // prettier-ignore
    salt: { name: 'salt', price: 26, deep: 40, from: { dawnport: 0.45 }, to: { mournmouth: 1.7, seaward: 1.35, gilden: 1.4 } }, // prettier-ignore
    bacon: { name: 'bacon', price: 44, deep: 28, spoils: 0.01, from: { dawnport: 0.5 }, to: { sunquay: 1.45, mournmouth: 1.6, baymouth: 1.5, seaward: 0.4 } }, // prettier-ignore
    tiles: { name: 'painted tiles', price: 58, deep: 24, breaks: 1, from: { sunquay: 0.55 }, to: { sunmouth: 1.45, seaward: 1.35, gilden: 1.5, dawnport: 1.4 } }, // prettier-ignore
    apricots: { name: 'apricots', price: 50, deep: 24, spoils: 0.09, from: { sunquay: 0.5 }, to: { seaward: 1.6, baymouth: 1.9, narrowgate: 1.2 } }, // prettier-ignore
    brass: { name: 'brassware', price: 92, deep: 20, weight: 2, from: { gilden: 0.6 }, to: { sunquay: 1.6, baymouth: 1.35 } }, // prettier-ignore
    clocks: { name: 'clocks', price: 112, deep: 16, breaks: 1, from: { baymouth: 0.55 }, to: { seaward: 1.35, sunquay: 1.4, gilden: 1.4, mournmouth: 1.3 } }, // prettier-ignore
    china: { name: 'bone china', price: 130, deep: 16, breaks: 2, from: { mournmouth: 0.55 }, to: { baymouth: 1.6, gilden: 1.45, sunmouth: 1.35 } }, // prettier-ignore
    silk: { name: 'spider silk', price: 190, deep: 13, from: { mournmouth: 0.6 }, to: { seaward: 1.5, gilden: 1.55, sunmouth: 1.3 } }, // prettier-ignore
    spice: { name: 'spices', price: 240, deep: 11, rats: 1, from: { sunmouth: 0.62 }, to: { gilden: 1.5, baymouth: 1.45, mournmouth: 1.35, dawnport: 1.35 } }, // prettier-ignore
    spill: { name: 'spill', price: 380, deep: 8, from: { gilden: 0.6 }, to: { sunquay: 1.7, seaward: 1.2 } }
  };
  const G = Object.keys(GOODS);
  const weigh = g => GOODS[g].weight || 1;
  // what shouldn't share a hold: [this, spoils these, how the log tells it]
  const CLASH = [
    ['bacon', ['barley', 'butter', 'apricots'], 'smell'],
    ['salt', ['clocks', 'brass'], 'damp'],
    ['spill', ['china', 'tiles'], 'crack']
  ];

  // ── ships ── line: how much she carries to her painted line; hands: how many she needs; pace: tides' sailing a tide
  const SHIPS = {
    smack: { name: 'one-master', price: c(4), line: 12, hands: 2, pace: 1, tough: 1 },
    cutter: { name: 'cutter', price: c(8), line: 10, hands: 3, pace: 1.6, tough: 1 },
    trader: { name: 'two-master', price: c(9), line: 22, hands: 4, pace: 1, tough: 1.1 },
    broad: { name: 'three-master', price: c(19), line: 40, hands: 7, pace: 0.9, tough: 1.3 }
  };
  const CRAM = 1.6; // the most that can be got into her, as a share of her line
  const SHEDS = [
    { name: 'a leaking shed', room: 30 },
    { name: 'a warehouse', room: 60, cost: c(3) },
    { name: 'a warehouse with a sign', room: 110, cost: c(8) }
  ];
  const ROOF = s(12); // mending the shed's roof

  // ── people ──
  // a ship's mage is a water wizard or an air wizard, and calms storms: how likely, by how good they are
  const craftOf = p => (p.face % 2 ? 'water' : 'air');
  const tradeOf = p => (p.trade === 'mage' ? craftOf(p) + ' wizard' : p.trade);
  const calms = p => Math.min(0.9, 0.35 + p.skill * 0.12);
  const TRADES = ['master', 'mate', 'carpenter', 'cook', 'mage', 'hand'];
  const WAGE = { master: 5, mate: 4, carpenter: 3, cook: 2.5, mage: 7, hand: 1.5 }; // pennies a tide, times (1 + skill)/2
  const SHOWN = ['steady', 'quick', 'strong', 'sings', 'neverwet', 'lucky', 'cantswim', 'talks'];
  const HIDDEN = [
    'drinks',
    'brave',
    'thief',
    'writes',
    'dark',
    'wanted',
    'captain',
    'notback',
    'soft',
    'counts'
  ];
  const AFTER = ['bakery', 'see', 'roof', 'ship', 'away', 'sibling', 'fortune', 'teeth'];
  const FIRST = {
    m: 'Dario Nestor Ruben Milo Amadeo Bruno Casimir Dov Emeric Florian Gervase Ignaz Jarek Kester Leander Matteo Niko Otho Pascal Quentin Rafe Stellan Tomas Ugo Valentin Wendel Yannick Zoltan Ambrus Bertil'.split(
      ' '
    ),
    f: 'Carlotta Delphine Estrella Filippa Giulia Honora Iolanta Jacinta Katya Lucia Marta Nicoletta Ottavia Pia Renata Serafina Teodora Ulrike Violetta Wanda Xenia Yolanda Zelda Annika Bettina Clio Dolores Eulalia Francesca Gerda'.split(
      ' '
    )
  };
  const LAST =
    'Almond Barnacle Cordwain Drizzle Eelpot Farthingale Gudgeon Halfmoon Inkpen Jessamy Kettering Larkspur Mizzen Nettlefold Oakum Pennyroyal Quayle Rushlight Saltash Tidewell Underhill Vane Whelk Yarrow Zephyr Bobstay Cuttle Dory Fairlead Grommet Haddock Limpet Marlin Oyster Pilchard Ratline Sprat Thole Turbot Winkle'.split(
      ' '
    );
  const RACES = [
    ['human', 26],
    ['orc', 4],
    ['gnome', 3],
    ['dwarf', 2],
    ['nightelf', 3],
    ['seaelf', 2]
  ];
  // Travellers from distant lands, off the big ships, who want to go on to somewhere along the coast. Their looks are
  // js/portraits.js's (LANDS); what they say, and the card they write when they've got there, dialogue/freeports.md
  // (passage). race: whose face they've got
  const LANDS = {
    evening: { name: 'the Evening Isles', race: 'elf' },
    greenstair: { name: 'the Green Stair', race: 'elf' },
    amber: { name: 'the Amber Coast', race: 'elf' },
    farwater: { name: 'Farwater', race: 'elf' },
    orchard: { name: 'the Orchard Vale', race: 'elf' },
    whiteshore: { name: 'the White Shore', race: 'elf' },
    moonless: { name: 'the Moonless Country', race: 'nightelf' }
  };
  // their errands. to: only there; poor: they can't pay much, and the quay remembers who took them
  const ERRANDS = {
    noon: { land: 'evening', to: ['sunmouth', 'sunquay'] },
    hat: { land: 'evening' },
    tree: { land: 'greenstair', to: ['seaward', 'gilden'], poor: 1 },
    ground: { land: 'greenstair' },
    umbrella: { land: 'amber' },
    letters: { land: 'amber' },
    whale: { land: 'farwater' },
    daughter: { land: 'farwater' },
    gate: { land: 'orchard', poor: 1 },
    pie: { land: 'orchard' },
    fever: { land: 'whiteshore' },
    quiet: { land: 'whiteshore' },
    moon: { land: 'moonless' },
    school: { land: 'moonless' }
  };
  const FAR = {
    m: 'Ithren Caelo Ruvane Elorn Ashkel Pelloc Nevar Halvane Sarrow Wyndle Ymber Joreth'.split(' '),
    f: 'Ilvane Oreth Sieli Thamra Quenna Vesse Luthe Miravel Eshka Yavette Dureen Olanthe'.split(' ')
  };
  const BERTHS = { smack: 1, cutter: 2, trader: 2, broad: 4 }; // cabins to spare
  // the other houses on the quay
  const RIVALS = [
    { id: 'pettibone', name: 'Pettibone & Pettibone', likes: ['barley', 'butter', 'bacon', 'salt'] },
    { id: 'sforzato', name: "the Widow Sforzato's", likes: ['silk', 'spice', 'china'] },
    { id: 'gull', name: 'the Three Gulls Company', likes: ['tiles', 'clocks', 'brass', 'apricots'] }
  ];
  const DIFF = {
    easy: { storm: 0.7, purse: s(60), pay: 1.15, tells: 1 }, // tells: a hint of the hidden side
    normal: { storm: 1, purse: s(40), pay: 1, tells: 0 },
    hard: { storm: 1.35, purse: s(40), pay: 0.92, tells: 0 }
  };
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'],
    ROUGH = [1, 0.75, 1.35, 1.5];
  const YEAR_END = c(4); // the most you may draw at a season's end
  const DRAW = 0.12; // a season's draw, as a share of what the House made

  // ── chance ── (kept in the state, so a House plays on the same after a reload)
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rnd(S) {
    S.r = (S.r + 0x6d2b79f5) | 0;
    let t = Math.imul(S.r ^ (S.r >>> 15), 1 | S.r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
  const between = (S, a, b) => a + rnd(S) * (b - a);
  const chance = (S, p) => rnd(S) < p;

  // ── markets ──
  const multOf = (port, g) => GOODS[g].from[port] || GOODS[g].to[port] || (port === HOME ? 1 : 1.05);
  function price(S, port, g) {
    const m = S.mk[port][g];
    let p = GOODS[g].price * multOf(port, g) * m.w * Math.exp(-m.glut / GOODS[g].deep);
    const f = S.fads.find(x => x.port === port && x.g === g && x.till > S.tide && x.at <= S.tide);
    if (f) p *= f.x;
    return p;
  }
  const CUT = 0.94; // what a buyer gives you of the asking price
  // can this port sell you this at all? where it's made, and at home a little of everything
  const sells = (port, g) => port === HOME || !!GOODS[g].from[port];
  function costOf(S, port, g, n) {
    const m = S.mk[port][g],
      was = m.glut;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += price(S, port, g);
      m.glut--;
    }
    m.glut = was;
    return Math.ceil(sum);
  }
  function buyLots(S, port, g, n) {
    const cost = costOf(S, port, g, n);
    S.mk[port][g].glut -= n;
    return cost;
  }
  function sellLots(S, port, g, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += price(S, port, g) * CUT;
      S.mk[port][g].glut++;
    }
    return Math.floor(sum);
  }
  const look = (S, port) => ({
    t: S.tide,
    p: Object.fromEntries(G.map(g => [g, Math.round(price(S, port, g))]))
  });
  // the last anybody heard: { t: the tide it was true, p: { good: price } }
  const newsOf = (S, port) => (port === HOME ? look(S, HOME) : S.news[port]);

  // ── making people ──
  function makePerson(S, o) {
    o = o || {};
    const sex = o.sex || (chance(S, 0.5) ? 'm' : 'f'),
      trade =
        o.trade || pick(S, ['hand', 'hand', 'hand', 'hand', 'cook', 'carpenter', 'mate', 'master', 'mage']);
    const good = S.name / 100;
    let skill = clamp(Math.round(1 + rnd(S) * 2.4 + good * 1.6 - 0.4), 1, 5);
    if (trade === 'master' || trade === 'mate') skill = Math.max(2, skill);
    let name = o.name;
    for (let i = 0; !name; i++) {
      const n = pick(S, FIRST[sex]) + ' ' + pick(S, LAST);
      const first = n.split(' ')[0];
      if (i > 20 || !S.used.includes(first)) {
        name = n;
        S.used.push(first);
        if (S.used.length > 40) S.used.shift();
      }
    }
    let race = 'human',
      k = rnd(S) * RACES.reduce((a, x) => a + x[1], 0);
    for (const [r, w] of RACES)
      if ((k -= w) < 0) {
        race = r;
        break;
      }
    const p = {
      id: 'p' + ++S.n,
      name,
      sex,
      race,
      trade,
      skill,
      shown: pick(S, SHOWN),
      hidden: pick(S, HIDDEN),
      after: pick(S, AFTER),
      years: Math.floor(rnd(S) * 9),
      face: Math.floor(rnd(S) * 1e6),
      mood: 62,
      voyages: 0,
      tides: 0,
      marks: [], // what they've picked up: a scar, a parrot, a husband in Capewatch
      hurt: 0, // tides till they're fit
      known: false, // do you know the hidden thing yet?
      saved: 0,
      ...o
    };
    if (p.after === 'see' && !p.see)
      p.see = pick(
        S,
        Object.keys(PORTS).filter(x => x !== HOME)
      );
    if (p.after === 'sibling' && !p.see)
      p.see = pick(
        S,
        Object.keys(PORTS).filter(x => x !== HOME)
      );
    if (p.trade === 'mage' && p.shown === 'strong') p.shown = 'quick';
    p.wage = o.wage || Math.max(1, Math.round((WAGE[p.trade] * (1 + p.skill)) / 2));
    return p;
  }
  const person = (S, id) => S.people[id];
  const first = p => p.name.split(' ')[0];

  // ── a new House ──
  function create(o) {
    o = o || {};
    const d = DIFF[o.diff] ? o.diff : 'normal';
    const S = {
      v: 1,
      r: (o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed) | 0,
      diff: d,
      tide: 0, // tides since the House opened; the season's own is tide % SEASON
      season: 0,
      purse: DIFF[d].purse,
      name: 40, // the House's good name, 0–100
      n: 0,
      used: ['Beck', 'Tolla', 'Dorrit'],
      people: {},
      ships: [],
      shed: { lv: 0, roof: false, lots: {} },
      jobs: [], // contracts taken: { id, g, n, to, by, pay, left }
      board: [],
      quay: [], // travellers wanting a passage: { id, name, sex, race, land, face, why, to, by, pay, gone }
      booked: [], // the ones you've said yes to: the same, and here (at Ma Corvo's) or ship
      told: [], // whose errands you've heard
      muster: [], // people ids ashore at Ma Corvo's
      mk: {},
      news: {},
      fads: [],
      gulls: [], // questions waiting
      lost: [], // ships that haven't come back
      cards: [], // postcards still in the post
      searches: [],
      mail: [], // what's landed since you last looked, oldest first
      said: {}, // log lines used this season (js/ship_log.js)
      cat: 0, // 0 none, 1 seen, 2 yours
      dead: [],
      voyages: 0,
      rivals: RIVALS.map(r => ({ id: r.id, worth: c(9) + s(Math.floor(o.seed ? 7 : 11)), ships: 2 })),
      owing: 0, // tides the wages haven't been paid
      start: 0,
      best: 0,
      over: null,
      tally: { kept: 0, late: 0, dead: 0, ships: 0, voyages: 0 }
    };
    for (const p in PORTS) {
      S.mk[p] = {};
      for (const g of G) S.mk[p][g] = { w: between(S, 0.85, 1.18), glut: 0 };
    }
    for (const p in PORTS) if (p !== HOME) S.news[p] = { ...look(S, p), t: -Math.ceil(seaPath(p, HOME).len) };
    const own = p => ((S.people[p.id] = p), p.id);
    const tolla = own(
      makePerson(S, { name: 'Tolla Rudd', sex: 'f', race: 'human', trade: 'master', skill: 3, shown: 'steady', hidden: 'soft', after: 'roof', years: 6, art: 'fp_tolla' }) // prettier-ignore
    );
    const beck = own(
      makePerson(S, { name: 'Beck', sex: 'm', race: 'human', trade: 'hand', skill: 1, shown: 'neverwet', hidden: 'brave', after: 'see', see: 'mournmouth', years: 0, art: 'fp_beck' }) // prettier-ignore
    );
    S.ships.push(makeShip(S, 'smack', 'Second Thoughts', 72));
    S.ships[0].crew = [tolla, beck];
    fillMuster(S, 5);
    // somebody who can cook, and a second pair of hands, are always there on the first morning
    for (const trade of ['cook', 'hand', 'carpenter'])
      if (!S.muster.some(id => S.people[id].trade === trade))
        S.muster.push(own(makePerson(S, { trade, skill: trade === 'hand' ? 2 : 1 })));
    for (let i = 0; i < 3; i++) newJob(S, i < 2 ? 'seaward' : null, 2);
    newGuest(S);
    S.start = worth(S);
    return S;
  }
  // a House from before there were passengers
  function wake(S) {
    for (const k of ['quay', 'booked', 'told']) S[k] = S[k] || [];
    return S;
  }
  function makeShip(S, type, name, hull) {
    return {
      id: 's' + ++S.n,
      type,
      name,
      hull: hull == null ? 100 : hull,
      at: HOME, // the port she's in, or null at sea
      leg: null, // { from, to, len, done }
      hold: [], // [{ g, n, to, job }]
      crew: [],
      round: null, // { stops: [ports], loads: [[{ g, n }], …one a leg], keep, rest, good (stores), store (put it in the shed) }
      go: false,
      box: 0, // coin aboard
      v: null // the voyage she's on
    };
  }
  const shipOf = (S, id) => S.ships.find(x => x.id === id);
  const crewOf = (S, sh) => sh.crew.map(id => S.people[id]).filter(Boolean);
  const load = sh => sh.hold.reduce((a, h) => a + h.n * weigh(h.g), 0);
  const lineOf = sh => SHIPS[sh.type].line;
  const cramOf = sh => Math.floor(lineOf(sh) * CRAM);
  const has = (S, sh, trade) =>
    crewOf(S, sh)
      .filter(p => p.trade === trade && !p.hurt)
      .sort((a, b) => b.skill - a.skill)[0] || null;
  const bySkill = list => list.slice().sort((a, b) => b.skill - a.skill);
  const masterOf = (S, sh) =>
    has(S, sh, 'master') || has(S, sh, 'mate') || bySkill(crewOf(S, sh).filter(p => !p.hurt))[0] || null;
  // everybody aboard but whoever's writing the log
  const othersOf = (S, sh) => {
    const m = masterOf(S, sh);
    return crewOf(S, sh).filter(p => p !== m);
  };
  const shedUsed = S =>
    Object.values(S.shed.lots).reduce((a, n) => a + n, 0) +
    S.jobs.reduce((a, j) => a + (j.here ? j.n : 0), 0);
  const shedRoom = S => SHEDS[S.shed.lv].room - shedUsed(S);
  const shipWorth = sh => SHIPS[sh.type].price * (0.35 + 0.4 * (sh.hull / 100));
  function worth(S) {
    let w = S.purse;
    for (const sh of S.ships) {
      w += shipWorth(sh) + sh.box;
      for (const h of sh.hold) if (!h.job) w += h.n * GOODS[h.g].price * 0.8;
    }
    for (const g in S.shed.lots) w += S.shed.lots[g] * GOODS[g].price * 0.8;
    for (let i = 1; i <= S.shed.lv; i++) w += SHEDS[i].cost * 0.6;
    return Math.round(w);
  }

  // ── what's wrong with her ── everything that can cost a life is on this list: [{ k, x (how bad, 0–3) }]
  function faults(S, sh, over) {
    const T = SHIPS[sh.type],
      out = [];
    const ratio = (over == null ? load(sh) : over) / T.line;
    if (ratio > 1.001) out.push({ k: 'over', x: 0.4 + (ratio - 1) * 3 });
    if (sh.hull < 55) out.push({ k: 'worn', x: (55 - sh.hull) / 18 });
    const fit = crewOf(S, sh).filter(p => !p.hurt);
    const hands = fit.filter(p => p.trade === 'hand' || p.trade === 'mate' || p.trade === 'carpenter').length;
    if (hands < T.hands) out.push({ k: 'short', x: (1.8 * (T.hands - hands)) / T.hands });
    const m = has(S, sh, 'master');
    if (!m) out.push({ k: 'nomaster', x: has(S, sh, 'mate') ? 0.5 : 1.3 });
    return out;
  }
  const faultSum = f => f.reduce((a, x) => a + x.x, 0);
  const worst = f => (f.length ? f.slice().sort((a, b) => b.x - a.x)[0].k : null);

  // ── what the owner does ──
  function buy(S, g, n) {
    n = Math.min(n, shedRoom(S));
    while (n > 0 && costOf(S, HOME, g, n) > S.purse) n--;
    if (n <= 0) return 0;
    S.purse -= buyLots(S, HOME, g, n);
    S.shed.lots[g] = (S.shed.lots[g] || 0) + n;
    return n;
  }
  function sell(S, g, n) {
    n = Math.min(n, S.shed.lots[g] || 0);
    if (n <= 0) return 0;
    S.shed.lots[g] -= n;
    if (!S.shed.lots[g]) delete S.shed.lots[g];
    const got = sellLots(S, HOME, g, n);
    S.purse += got;
    return got;
  }
  function takeJob(S, id) {
    const j = S.board.find(x => x.id === id);
    if (!j || shedRoom(S) < j.n) return false;
    S.board = S.board.filter(x => x !== j);
    S.jobs.push({ ...j, here: true, left: j.n });
    return true;
  }
  function book(S, id) {
    const g = S.quay.find(x => x.id === id);
    if (!g) return false;
    S.quay = S.quay.filter(x => x !== g);
    S.booked.push({ ...g, here: true });
    return true;
  }
  function hire(S, pid, shipId) {
    const sh = shipOf(S, shipId),
      p = S.people[pid];
    if (!sh || sh.at !== HOME || !p || !S.muster.includes(pid)) return false;
    S.muster = S.muster.filter(x => x !== pid);
    sh.crew.push(pid);
    p.hired = S.tide;
    if (DIFF[S.diff].tells) p.hint = true;
    return true;
  }
  function moveCrew(S, pid, shipId) {
    const from = S.ships.find(x => x.crew.includes(pid)),
      to = shipOf(S, shipId);
    if (!from || !to || from.at !== HOME || to.at !== HOME) return false;
    from.crew = from.crew.filter(x => x !== pid);
    to.crew.push(pid);
    return true;
  }
  function letGo(S, pid) {
    const from = S.ships.find(x => x.crew.includes(pid));
    if (!from || from.at !== HOME) return false;
    from.crew = from.crew.filter(x => x !== pid);
    delete S.people[pid];
    return true;
  }
  // a hand who's learnt enough can be made mate; a mate, master
  const riseTo = p =>
    p.trade === 'hand' && p.skill >= 3 && p.voyages >= 3
      ? 'mate'
      : p.trade === 'mate' && p.skill >= 3 && p.voyages >= 4
        ? 'master'
        : null;
  function promote(S, pid) {
    const p = S.people[pid],
      t = p && riseTo(p);
    if (!t) return false;
    p.trade = t;
    p.wage = Math.round((WAGE[t] * (1 + p.skill)) / 2);
    p.mood = clamp(p.mood + 18, 0, 100);
    p.marks.push({ k: 'made_' + t, t: S.tide });
    if (p.after === 'ship' && t === 'master') p.done = true;
    return true;
  }
  const mendCost = (sh, to) =>
    Math.max(0, Math.ceil(((to == null ? 100 : to) - sh.hull) * (0.5 + SHIPS[sh.type].line / 40)));
  function mend(S, id) {
    const sh = shipOf(S, id);
    if (!sh || sh.at !== HOME) return false;
    const cost = mendCost(sh);
    if (!cost) return false;
    const share = Math.min(1, S.purse / cost);
    if (share <= 0.02) return false;
    S.purse -= Math.round(cost * share);
    sh.hull = Math.round(sh.hull + (100 - sh.hull) * share);
    return true;
  }
  function buyShip(S, type, name) {
    const T = SHIPS[type];
    if (!T || S.purse < T.price || S.ships.length >= 6) return null;
    S.purse -= T.price;
    const sh = makeShip(S, type, name);
    S.ships.push(sh);
    return sh;
  }
  function sellShip(S, id) {
    const sh = shipOf(S, id);
    if (!sh || sh.at !== HOME || S.ships.length < 2 || sh.crew.length) return false;
    S.purse += Math.round(shipWorth(sh));
    S.ships = S.ships.filter(x => x !== sh);
    return true;
  }
  function betterShed(S) {
    const n = SHEDS[S.shed.lv + 1];
    if (!n || S.purse < n.cost) return false;
    S.purse -= n.cost;
    S.shed.lv++;
    S.shed.roof = true;
    return true;
  }
  function mendRoof(S) {
    if (S.shed.roof || S.purse < ROOF) return false;
    S.purse -= ROOF;
    return (S.shed.roof = true);
  }
  // legs of a round: home → stops → home
  const legsOf = r => {
    const st = [HOME, ...r.stops, HOME];
    return st.slice(1).map((to, i) => ({ from: st[i], to }));
  };
  const tidesOf = (sh, r) => legsOf(r).reduce((a, l) => a + tidesFor(sh, l.from, l.to), 0);
  const tidesFor = (sh, a, b) => Math.max(1, Math.ceil(seaPath(a, b).len / SHIPS[sh.type].pace - 0.05));
  function setRound(S, id, r) {
    const sh = shipOf(S, id);
    if (!sh) return;
    r.loads = legsOf(r).map((l, i) =>
      ((r.loads || [])[i] || []).filter(x => x.n > 0 && sells(l.from, x.g)).map(x => ({ g: x.g, n: x.n }))
    );
    sh.round = r;
  }
  const canSend = (S, sh) =>
    sh.at === HOME && !!sh.round && sh.round.stops.length > 0 && !!masterOf(S, sh) && sh.hull > 5;
  function send(S, id) {
    const sh = shipOf(S, id);
    if (!sh || !canSend(S, sh)) return false;
    sh.go = true;
    return true;
  }
  const stay = (S, id) => {
    const sh = shipOf(S, id);
    if (sh && sh.at === HOME) sh.go = false;
  };
  // contracts this ship would take if she went now: those bound for one of her stops, soonest first
  const jobsFor = (S, sh) =>
    S.jobs.filter(j => j.here && sh.round && sh.round.stops.includes(j.to)).sort((a, b) => a.by - b.by);
  // and the travellers she'd take, as far as she has berths
  const guestsFor = (S, sh) =>
    S.booked
      .filter(g => g.here && sh.round && sh.round.stops.includes(g.to))
      .sort((a, b) => a.by - b.by)
      .slice(0, BERTHS[sh.type]);
  // the most she'd have aboard at once on this round, for the load bar
  function mostAboard(S, sh) {
    const r = sh.round;
    if (!r) return 0;
    const jobs = jobsFor(S, sh),
      legs = legsOf(r);
    let top = 0;
    legs.forEach((l, i) => {
      let n = r.loads[i].reduce((a, x) => a + x.n * weigh(x.g), 0);
      for (const j of jobs) if (r.stops.indexOf(j.to) >= i) n += j.n * weigh(j.g);
      top = Math.max(top, n);
    });
    return top;
  }
  // the coin a master needs to buy what the round asks for, beyond what the sales should bring in on the way
  function floatFor(S, sh) {
    const r = sh.round;
    let have = 0,
      low = 0;
    legsOf(r).forEach((l, i) => {
      if (i > 0) {
        const n = newsOf(S, l.from);
        for (const x of r.loads[i - 1])
          have += n.p[x.g] * CUT * x.n * Math.exp(-x.n / 2 / GOODS[x.g].deep) * 0.85;
        for (const x of r.loads[i]) have -= n.p[x.g] * x.n * Math.exp(x.n / 2 / GOODS[x.g].deep) * 1.12;
      }
      low = Math.min(low, have);
    });
    return Math.ceil(-low);
  }
  function answer(S, gullId, a) {
    const g = S.gulls.find(x => x.id === gullId);
    if (g) g.ans = a;
  }
  const SEARCH = s(25);
  function search(S, lostId) {
    const l = S.lost.find(x => x.id === lostId);
    if (!l || l.searched || S.purse < SEARCH) return false;
    S.purse -= SEARCH;
    l.searched = true;
    S.name = clamp(S.name + 3, 0, 100);
    S.searches.push({ lost: l.id, t: S.tide + 2 + Math.ceil(seaPath(HOME, l.leg.to).len / 2) });
    return true;
  }
  // what the House owes the people somebody left behind: 'more', 'owed' or 'less'
  const owedTo = p => Math.round(p.wage * Math.max(6, Math.min(20, p.tides)));
  function settle(S, ids, how) {
    let sum = 0;
    for (const id of ids) {
      const p = S.people[id] || S.dead.find(x => x.id === id);
      if (p) sum += owedTo(p) * (how === 'more' ? 3 : how === 'owed' ? 1 : 0.4);
    }
    S.purse -= Math.round(sum);
    S.name = clamp(S.name + (how === 'more' ? 7 : how === 'owed' ? 1 : -12), 0, 100);
    return Math.round(sum);
  }

  // ── the board ──
  function newJob(S, to, quick) {
    to =
      to ||
      pick(
        S,
        Object.keys(PORTS).filter(p => p !== HOME)
      );
    const len = seaPath(HOME, to).len;
    const wants = G.filter(g => (GOODS[g].to[to] || 0) > 1.1 && GOODS[g].price < (S.season ? 400 : 200));
    const g = pick(S, wants),
      big = 1 + Math.min(2, S.ships.length - 1) * 0.5;
    const n = Math.max(2, Math.round(between(S, 3, 9) * big * (GOODS[g].price > 100 ? 0.6 : 1)));
    const pay = Math.round((n * (GOODS[g].price * 0.16 + 7 * len + 5) * DIFF[S.diff].pay) / 3) * 3;
    S.board.push({
      id: 'j' + ++S.n,
      g,
      n,
      to,
      by: S.tide + Math.ceil(len) + 2 + Math.floor(rnd(S) * 4) + (quick || 0),
      pay,
      gone: S.tide + 2 + Math.floor(rnd(S) * 3), // when a rival has it
      rival: pick(S, RIVALS).id
    });
  }
  function newGuest(S) {
    const free = () => Object.keys(ERRANDS).filter(k => !S.told.includes(k));
    if (!free().length) S.told = [...S.quay, ...S.booked].map(g => g.why); // everybody's been: start again
    const why = pick(S, free()),
      E = ERRANDS[why],
      sex = chance(S, 0.5) ? 'm' : 'f';
    S.told.push(why);
    const about = [...S.quay, ...S.booked].map(g => g.name),
      name = pick(
        S,
        FAR[sex].filter(n => !about.includes(n))
      );
    const to = pick(S, E.to || Object.keys(PORTS).filter(p => p !== HOME)),
      len = seaPath(HOME, to).len;
    S.quay.push({
      id: 'g' + ++S.n,
      name,
      sex,
      race: LANDS[E.land].race,
      land: E.land,
      face: Math.floor(rnd(S) * 1e6),
      why,
      to,
      by: S.tide + Math.ceil(len) + 4 + Math.floor(rnd(S) * 4),
      pay: Math.round(s(2 + 1.6 * len) * (E.poor ? 0.4 : 1) * DIFF[S.diff].pay),
      poor: !!E.poor,
      gone: S.tide + 3 + Math.floor(rnd(S) * 3)
    });
  }
  function fillMuster(S, n) {
    for (let i = 0; i < n; i++) {
      const p = makePerson(S);
      p.gone = S.tide + 2 + Math.floor(rnd(S) * 3);
      S.people[p.id] = p;
      S.muster.push(p.id);
    }
  }

  // ═════════════════════ a tide ═════════════════════
  const note = (sh, k, o) => sh.v && sh.v.ev.push({ k, t: sh.v.sailed, ...o });
  const mail = (S, k, o) => S.mail.push({ k, t: S.tide, ...o });
  const cheer = (S, sh, x) => crewOf(S, sh).forEach(p => (p.mood = clamp(p.mood + x, 0, 100)));

  function endTide(S) {
    if (S.over) return S;
    wake(S);
    S.tide++;
    const u = S.tide % SEASON;
    markets(S);
    for (const sh of S.ships.slice()) if (sh.go && sh.at === HOME) depart(S, sh);
    for (const sh of S.ships.slice()) if (sh.leg) sail(S, sh);
    lateOnes(S);
    ashore(S);
    wages(S);
    rivals(S);
    posts(S);
    S.gulls = S.gulls.filter(g => g.t === S.tide);
    S.best = Math.max(S.best, worth(S));
    if (u === 0) endSeason(S);
    if (S.purse < -c(1) || (S.purse < 0 && !S.ships.some(x => x.leg) && !shedUsed(S) && S.owing >= 3))
      broke(S);
    return S;
  }
  function broke(S) {
    S.over = { k: 'broke', tide: S.tide };
    mail(S, 'broke');
  }

  function markets(S) {
    for (const p in PORTS)
      for (const g of G) {
        const m = S.mk[p][g];
        m.w = clamp(m.w + (1 - m.w) * 0.12 + (rnd(S) - 0.5) * 0.16, 0.68, 1.45);
        m.glut *= 0.86;
      }
    // word gets back, in other people's ships: always old, and older from further off
    for (const p in PORTS) {
      if (p === HOME) continue;
      const lag = Math.ceil(seaPath(p, HOME).len);
      S.past = S.past || {};
      (S.past[p] = S.past[p] || []).push(look(S, p));
      if (S.past[p].length > 12) S.past[p].shift();
      if (chance(S, 0.45)) {
        const old = S.past[p][S.past[p].length - 1 - lag];
        if (old && old.t > S.news[p].t) S.news[p] = old;
      }
    }
    S.fads = S.fads.filter(f => f.till > S.tide);
    if (S.fads.length < 2 && chance(S, 0.16)) {
      const port = pick(
          S,
          Object.keys(PORTS).filter(p => p !== HOME)
        ),
        g = pick(
          S,
          G.filter(x => !GOODS[x].from[port])
        ),
        lag = Math.ceil(seaPath(port, HOME).len / 2);
      const f = {
        port,
        g,
        x: between(S, 1.45, 1.9),
        at: S.tide - lag,
        till: S.tide + 7 + Math.floor(rnd(S) * 5)
      };
      S.fads.push(f);
      mail(S, 'fad', { port, g, till: f.till, why: Math.floor(rnd(S) * 1000) });
    }
  }

  // ── leaving ──
  function depart(S, sh) {
    if (!canSend(S, sh)) {
      sh.go = false;
      return;
    }
    const r = sh.round;
    // round again: a tide ashore between, if you gave them one
    if (sh.restTill > S.tide) return;
    let tides = 0;
    sh.v = { id: 'v' + ++S.n, start: S.tide, sailed: 0, ev: [], stops: r.stops.slice(), sold: 0, spent: 0, lost: 0, crew: sh.crew.slice(), was: S.purse }; // prettier-ignore
    for (const l of legsOf(r)) tides += tidesFor(sh, l.from, l.to);
    sh.v.due = S.tide + tides - 1;
    sh.v.over = 0;
    sh.v.names = Object.fromEntries(crewOf(S, sh).map(p => [p.id, { name: p.name, sex: p.sex }]));
    const want = Math.min(Math.max(0, S.purse - s(2)), floatFor(S, sh));
    // stores: paid for before she goes
    const eat = Math.round(sh.crew.length * tides * (r.good ? 1.6 : 0.7));
    S.purse -= eat;
    takeOn(S, sh, 0);
    for (const g of guestsFor(S, sh)) {
      g.here = false;
      g.ship = sh.id;
      (sh.v.pax = sh.v.pax || {})[g.id] = { name: g.name, sex: g.sex, land: g.land };
    }
    sh.box = Math.max(0, Math.min(want, S.purse - wageBill(S) * tides)); // Dorrit keeps the wages back
    S.purse -= sh.box;
    sh.v.boxed = sh.box;
    note(sh, 'away', { good: !!r.good });
    sh.at = null;
    setLeg(S, sh, 0);
    if (faults(S, sh).some(f => f.k === 'over')) cheer(S, sh, -4);
  }
  function setLeg(S, sh, i) {
    const l = legsOf(sh.round)[i];
    sh.leg = { i, from: l.from, to: l.to, len: seaPath(l.from, l.to).len, done: 0 };
  }
  // take on what this leg asks for: at home from the shed first, then the market; abroad out of the ship's box
  function takeOn(S, sh, i) {
    const r = sh.round,
      legs = legsOf(r),
      { from, to } = legs[i],
      cram = cramOf(sh);
    const room = g => Math.floor((cram - load(sh)) / weigh(g));
    if (i === 0)
      for (const j of jobsFor(S, sh)) {
        if (room(j.g) < j.n) continue;
        sh.hold.push({ g: j.g, n: j.n, to: j.to, job: j.id });
        j.here = false;
        j.ship = sh.id;
      }
    for (const x of r.loads[i]) {
      let n = Math.min(x.n, room(x.g));
      const asked = n;
      if (n <= 0) continue;
      let got = 0;
      if (from === HOME) {
        got = Math.min(n, S.shed.lots[x.g] || 0);
        if (got) {
          S.shed.lots[x.g] -= got;
          if (!S.shed.lots[x.g]) delete S.shed.lots[x.g];
          sh.v.spent += Math.round(got * GOODS[x.g].price * 0.7);
        }
        n -= got;
      }
      const purse = () => (from === HOME ? S.purse - s(2) : sh.box);
      // a master who knows the trade won't pay more than it'll fetch
      const m = masterOf(S, sh),
        there = newsOf(S, to).p[x.g];
      if (from !== HOME && n > 0 && m && m.skill >= 3 && price(S, from, x.g) > there * 0.97) {
        note(sh, 'dear', { g: x.g, port: from });
        n = 0;
      }
      while (n > 0 && costOf(S, from, x.g, n) > purse()) n--;
      if (n > 0) {
        const cost = buyLots(S, from, x.g, n);
        if (from === HOME) S.purse -= cost;
        else sh.box -= cost;
        sh.v.spent += cost;
        got += n;
      }
      if (got) sh.hold.push({ g: x.g, n: got, to });
      if (got < asked && from !== HOME && n >= 0 && got < asked * 0.6)
        note(sh, 'coin', { g: x.g, port: from });
    }
    sh.v.over = Math.max(sh.v.over, load(sh) / lineOf(sh));
  }

  // ── at sea ──
  function sail(S, sh) {
    const v = sh.v,
      L = sh.leg,
      T = SHIPS[sh.type];
    v.sailed++;
    for (const p of crewOf(S, sh)) {
      p.tides++;
      if (p.hurt) p.hurt--;
    }
    const gull = S.gulls.find(g => g.ship === sh.id && g.t === S.tide - 1);
    let hold = 0; // the share of the tide she doesn't use
    if (!sh.crew.length) return founder(S, sh, 'nomaster');
    if (gull) hold = answered(S, sh, gull);
    if (!sh.leg) return; // (gone)
    const here = along(L.from, L.to, L.done),
      rough = here.rough * ROUGH[S.season % 4] * DIFF[S.diff].storm;
    let pace = T.pace;
    const mage = has(S, sh, 'mage');
    if (mage) pace *= 1.1;
    if (load(sh) > T.line) pace *= 0.88;
    if (sh.hull < 40) pace *= 0.9;
    sh.hull = clamp(sh.hull - between(S, 0.8, 1.7), 0, 100);
    if (!gull && hold < 1) {
      const u = rnd(S);
      if (u < 0.1 * rough) {
        const sev = rnd(S) < 0.55 ? 1 : rnd(S) < 0.75 ? 2 : 3;
        if (mage && chance(S, calms(mage))) {
          note(sh, 'calmed_' + craftOf(mage), { who: mage.id });
          cheer(S, sh, 2);
        }
        // the big ones are seen coming, and a gull is sent
        else if (sev >= 2 && L.len - L.done > pace * 0.6) {
          const heavy = load(sh) > T.line * 1.05 && chance(S, 0.5);
          ask(S, sh, heavy ? 'jettison' : 'storm', { sev });
        } else storm(S, sh, Math.min(sev, 2), false);
        if (!sh.leg) return;
        hold += sh.v.ev[sh.v.ev.length - 1].k.startsWith('calmed') ? 0.1 : 0.35;
      } else if (u < 0.3 * rough) {
        note(sh, 'blow');
        hold += 0.2;
        sh.hull = clamp(sh.hull - 2, 0, 100);
      } else if (u > 0.95 && !mage) {
        note(sh, 'calm');
        hold += 0.7;
      } else if (chance(S, 0.09)) trouble(S, sh);
    }
    if (!sh.leg) return;
    life(S, sh);
    if (!sh.leg) return;
    spoil(S, sh);
    L.done += pace * Math.max(0, 1 - hold);
    if (L.done >= L.len - 0.05) arrive(S, sh);
  }

  // a gull with a question: it's asked now, and your answer's there by the next tide
  function ask(S, sh, kind, o) {
    if (S.gulls.some(g => g.ship === sh.id && g.t === S.tide)) return;
    const g = { id: 'g' + ++S.n, ship: sh.id, kind, t: S.tide, ...o };
    S.gulls.push(g);
    mail(S, 'gull', { gull: g.id, ship: sh.id, kind });
  }
  const ANSWERS = {
    storm: ['run', 'stand'],
    jettison: ['throw', 'keep'],
    sick: ['putin', 'press'],
    boat: ['take', 'leave'],
    robbers: ['pay', 'run', 'fight'],
    passenger: ['yes', 'no'],
    wedding: ['give', 'no']
  };
  function trouble(S, sh) {
    const crew = crewOf(S, sh),
      L = sh.leg;
    const can = ['boat', 'passenger'];
    if (along(L.from, L.to, L.done).rough > 1) can.push('robbers', 'robbers');
    if (crew.length > 2) can.push('wedding');
    const k = pick(
      S,
      can.filter(x => !(sh.v.asked || []).includes(x))
    );
    if (!k) return;
    (sh.v.asked = sh.v.asked || []).push(k);
    ask(S, sh, k, k === 'wedding' ? { who: pick(S, othersOf(S, sh)).id } : {});
  }
  // what comes of the answer (yours, or if you sent none, what the master thought best); gives back the tide it cost
  function answered(S, sh, g) {
    const m = masterOf(S, sh),
      sound = (m && m.skill >= 3) || (m && m.shown === 'steady');
    const own = !g.ans;
    const a =
      g.ans ||
      { storm: sound ? 'run' : 'stand', jettison: sound ? 'throw' : 'keep', sick: 'putin', boat: 'take', robbers: 'pay', passenger: 'no', wedding: 'give' }[g.kind]; // prettier-ignore
    const p = g.who && S.people[g.who];
    if (g.who && !p) return 0; // (whoever it was about is gone)
    if (own) note(sh, 'noanswer');
    switch (g.kind) {
      case 'storm':
        if (a === 'run') {
          note(sh, 'ran');
          cheer(S, sh, own ? 0 : 3);
          sh.v.held = (sh.v.held || 0) + 1;
          return 1;
        }
        storm(S, sh, g.sev, true);
        return 0.4;
      case 'jettison':
        if (a === 'throw') {
          let over = load(sh) - lineOf(sh),
            n = 0,
            what = null;
          for (const h of sh.hold.slice().sort((x, y) => GOODS[x.g].price - GOODS[y.g].price)) {
            if (over <= 0) break;
            const k = Math.min(h.n, Math.ceil(over / weigh(h.g)));
            h.n -= k;
            over -= k * weigh(h.g);
            n += k;
            what = what || h.g;
            if (h.job) spoilt(S, h, k);
          }
          sh.hold = sh.hold.filter(h => h.n > 0);
          note(sh, 'threw', { n, g: what });
          sh.v.lost += n;
          storm(S, sh, Math.max(1, g.sev - 1), true);
          return 0.4;
        }
        storm(S, sh, g.sev, true);
        return 0.4;
      case 'sick':
        if (a === 'putin') {
          note(sh, 'nursed', { who: p.id });
          p.hurt = 2;
          p.mood = clamp(p.mood + 8, 0, 100);
          return 1;
        }
        if (chance(S, 0.45)) die(S, sh, p, sh.v.good ? 'sick' : 'fever');
        else {
          note(sh, 'pulled', { who: p.id });
          p.hurt = 4;
          p.mood = clamp(p.mood - 20, 0, 100);
        }
        return 0;
      case 'boat':
        if (a === 'take') {
          note(sh, 'picked');
          sh.v.guests = 1;
          S.name = clamp(S.name + 3, 0, 100);
          return 0.5;
        }
        note(sh, 'passed');
        cheer(S, sh, -9);
        S.name = clamp(S.name - 3, 0, 100);
        return 0;
      case 'robbers': {
        const fit = crewOf(S, sh).filter(x => !x.hurt);
        if (a === 'pay') {
          const n = Math.round(sh.box * 0.4);
          sh.box -= n;
          note(sh, 'paid', { coin: n });
          if (!n) {
            const h = sh.hold[0];
            if (h) {
              const k = Math.max(1, Math.round(h.n * 0.3));
              h.n -= k;
              if (h.job) spoilt(S, h, k);
              sh.hold = sh.hold.filter(x => x.n > 0);
            }
          }
          return 0;
        }
        const quick = SHIPS[sh.type].pace > 1.2 || (has(S, sh, 'mage') && load(sh) <= lineOf(sh)),
          strength =
            fit.length / (SHIPS[sh.type].hands + 2) +
            fit.filter(x => x.shown === 'strong' || x.hidden === 'brave').length * 0.25;
        const ok = a === 'run' ? quick || load(sh) < lineOf(sh) * 0.75 : strength >= 0.9;
        if (ok) {
          note(sh, a === 'run' ? 'outran' : 'fought');
          cheer(S, sh, 4);
          if (a === 'fight') show(S, sh, 'brave', 0.6);
          return 0;
        }
        const n = Math.round(sh.box * 0.7),
          hit = pick(S, fit) || crewOf(S, sh)[0];
        sh.box -= n;
        hit.hurt = 4;
        scar(S, hit);
        note(sh, 'robbed', { coin: n, who: hit.id });
        cheer(S, sh, -8);
        return 0.3;
      }
      case 'passenger':
        if (a === 'yes') {
          sh.box += s(6);
          const caught = chance(S, 0.25);
          note(sh, caught ? 'fare_bad' : 'fare');
          return caught ? 1 : 0;
        }
        note(sh, 'nofare');
        return 0;
      case 'wedding':
        if (a === 'give') {
          note(sh, 'wedding', { who: p.id });
          p.mood = clamp(p.mood + 25, 0, 100);
          cheer(S, sh, 6);
          return 1;
        }
        note(sh, 'nowedding', { who: p.id });
        p.mood = clamp(p.mood - 25, 0, 100);
        return 0;
    }
    return 0;
  }
  const aboard = (S, sh) => S.booked.filter(g => g.ship === sh.id);
  function spoilt(S, h, k) {
    const j = S.jobs.find(x => x.id === h.job);
    if (j) j.left -= k;
  }

  // weather against what's wrong with her. `told`: you said to stand on into it
  const cause0 = (f, told) => worst(f) || (told ? 'told' : null);
  function storm(S, sh, sev, told) {
    const f = faults(S, sh),
      F = faultSum(f),
      crew = crewOf(S, sh);
    if (!crew.length) return founder(S, sh, cause0(f, told));
    let T = sev * 0.9 + F + rnd(S) * 0.8;
    const m = has(S, sh, 'master');
    if (m) T -= (m.skill - 2) * 0.15 + (m.shown === 'steady' ? 0.2 : 0);
    if (has(S, sh, 'mage')) T -= 0.35;
    if (crew.some(p => p.shown === 'talks')) T -= 0.15;
    if (m && m.hidden === 'drinks') T += 0.35;
    const cause = cause0(f, told);
    note(sh, 'storm', { sev, cause, told: !!told, bad: T > 3 });
    if (aboard(S, sh)[0]) note(sh, 'pax_storm', { pax: pick(S, aboard(S, sh)).id });
    let harm = Math.max(3, T * 7) / SHIPS[sh.type].tough;
    if (has(S, sh, 'carpenter')) harm *= 0.6;
    // she goes down: only a ship with a good deal wrong with her can
    if (T >= 4.6 && F >= 1.4) return founder(S, sh, cause);
    sh.hull = clamp(sh.hull - harm, 0, 100);
    if (T >= 2.4) {
      // the breakables first
      const h = sh.hold.slice().sort((a, b) => (GOODS[b.g].breaks || 0) - (GOODS[a.g].breaks || 0))[0];
      if (h) {
        const k = Math.min(
          h.n,
          Math.max(1, Math.round(h.n * between(S, 0.08, 0.2) * (GOODS[h.g].breaks ? 1.8 : 1)))
        );
        h.n -= k;
        if (h.job) spoilt(S, h, k);
        sh.v.lost += k;
        note(sh, GOODS[h.g].breaks ? 'broke' : 'washed', { g: h.g, n: k });
        sh.hold = sh.hold.filter(x => x.n > 0);
      }
    }
    if (T >= 3 && F > 0.45) overboard(S, sh, cause);
    else if (T >= 2.6 && chance(S, 0.55)) {
      const p = pick(S, othersOf(S, sh)) || crew[0];
      p.hurt = Math.max(p.hurt, 3);
      scar(S, p);
      note(sh, 'hurt', { who: p.id });
    } else if (T >= 1.6) show(S, sh, 'brave', 0.35);
    show(S, sh, 'captain', !m || m.hurt ? 1 : 0.12);
    if (sh.hull <= 0 && sh.leg) founder(S, sh, 'worn');
  }
  // somebody's in the water, and it's down to who's aboard
  function overboard(S, sh, cause) {
    const crew = othersOf(S, sh);
    if (!crew.length) return;
    const p =
      pick(
        S,
        crew.filter(x => x.trade === 'hand' || x.trade === 'mate')
      ) || pick(S, crew);
    const brave = crew.find(x => x !== p && x.hidden === 'brave' && !x.hurt),
      quick = crew.find(x => x !== p && x.shown === 'quick' && !x.hurt);
    let odds = p.shown === 'cantswim' ? 0.2 : 0.6;
    if (quick) odds += 0.15;
    if (brave) odds += 0.35;
    if (crew.length < 3) odds -= 0.1;
    if (chance(S, odds)) {
      const by =
        brave ||
        quick ||
        pick(
          S,
          crew.filter(x => x !== p)
        ) ||
        masterOf(S, sh);
      note(sh, 'saved', { who: p.id, by: by.id, cause });
      if (brave) brave.known = true;
      bond(S, p, by, 1);
      p.mood = clamp(p.mood - 8, 0, 100);
      p.hurt = 1;
      mark(S, p, 'pulled');
    } else die(S, sh, p, cause);
  }
  function die(S, sh, p, cause) {
    note(sh, 'died', { who: p.id, cause });
    sh.crew = sh.crew.filter(x => x !== p.id);
    for (const q of crewOf(S, sh)) {
      q.mood = clamp(q.mood - (q.friend === p.id ? 40 : 14), 0, 100);
      if (q.friend === p.id) mark(S, q, 'lostfriend', p.name);
    }
    bury(S, p, sh, cause);
  }
  function bury(S, p, sh, cause) {
    S.dead.push({ ...p, died: S.tide, ship: sh.name, cause });
    S.tally.dead++;
    S.name = clamp(S.name - 6, 0, 100);
    delete S.people[p.id];
  }
  // she's gone, and nobody at home knows it yet. About one in three isn't what it looks like
  function founder(S, sh, cause) {
    const crew = crewOf(S, sh);
    const fake = crew.some(p => p.hidden === 'notback') ? chance(S, 0.6) : chance(S, 0.22);
    const tough = crew.filter(p => ['brave', 'captain'].includes(p.hidden) || p.shown === 'lucky').length;
    const alive = fake ? [] : crew.filter(p => chance(S, (p.shown === 'cantswim' ? 0.2 : 0.42) + tough * 0.12)).map(p => p.id); // prettier-ignore
    S.lost.push({
      id: 'l' + ++S.n,
      name: sh.name,
      type: sh.type,
      crew: crew.map(p => p.id),
      t: S.tide,
      due: sh.v.due,
      leg: { ...sh.leg },
      stops: sh.v.stops,
      hold: sh.hold.filter(h => !h.job).map(h => ({ g: h.g, n: h.n })),
      box: sh.box,
      pax: aboard(S, sh),
      cause,
      fake,
      alive
    });
    for (const h of sh.hold) if (h.job) S.jobs = S.jobs.filter(j => j.id !== h.job);
    S.booked = S.booked.filter(g => g.ship !== sh.id);
    S.ships = S.ships.filter(x => x !== sh);
    sh.leg = null;
  }

  // the days between: what they're like, and who gets on
  function life(S, sh) {
    const crew = crewOf(S, sh),
      v = sh.v,
      cook = has(S, sh, 'cook'),
      long = v.sailed;
    v.good = sh.round.good;
    if (!cook && !sh.round.good && long >= 3 && chance(S, 0.12)) {
      const p = pick(S, othersOf(S, sh));
      if (p && !p.hurt && !S.gulls.some(g => g.ship === sh.id && g.t === S.tide))
        return ask(S, sh, 'sick', { who: p.id });
    }
    for (const g of aboard(S, sh)) if (chance(S, 0.4)) note(sh, 'pax_' + g.land, { pax: g.id });
    const m = masterOf(S, sh);
    if (m && m.hidden === 'drinks' && chance(S, 0.08)) note(sh, 'me_drinks');
    const others = othersOf(S, sh);
    if (!others.length) return;
    const a = pick(S, others);
    const u = rnd(S);
    if (u < 0.42) note(sh, 'shown_' + a.shown, { who: a.id });
    else if (u < 0.58 && !a.known) reveal(S, sh, a);
    else if (u < 0.7 && others.length > 1) {
      const b = pick(
        S,
        others.filter(x => x !== a)
      );
      if (!a.friend && !a.foe) {
        const good = chance(S, 0.68);
        bond(S, a, b, good ? 1 : -1);
        note(sh, good ? 'friends' : 'foes', { who: a.id, other: b.id });
      } else if (a.friend && others.some(x => x.id === a.friend))
        note(sh, 'friends_on', { who: a.id, other: a.friend });
      else if (a.foe && others.some(x => x.id === a.foe)) {
        note(sh, 'foes_on', { who: a.id, other: a.foe });
        cheer(S, sh, -2);
      }
    } else if (u < 0.8) note(sh, cook ? 'cook_good' : 'cook_none', cook ? { who: cook.id } : {});
    else if (u < 0.86 && a.voyages >= 2 && a.marks.length < 4) {
      const k = pick(S, ['parrot', 'tattoo', 'sweetheart', 'fiddle', 'beard']);
      if (!(k === 'beard' && a.sex === 'f') && !a.marks.some(x => x.k === k)) {
        mark(S, a, k);
        note(sh, 'mark_' + k, { who: a.id });
      }
    } else if (u < 0.95) {
      const g = pick(S, sh.hold.length ? sh.hold : [{ g: null }]).g;
      note(sh, g && chance(S, 0.75) ? 'cargo_' + g : 'sea', { g });
    }
    if (load(sh) > lineOf(sh) && chance(S, 0.3)) note(sh, 'heavy');
    if (sh.hull < 45 && chance(S, 0.35)) note(sh, 'leak');
    if (faults(S, sh).some(f => f.k === 'short') && chance(S, 0.35)) note(sh, 'tired', { who: a.id });
  }
  function reveal(S, sh, p) {
    if (p.hidden === 'notback' || p.hidden === 'wanted' || p.hidden === 'captain' || p.hidden === 'brave') {
      note(sh, 'hint_' + p.hidden, { who: p.id });
      if (p.hidden === 'notback' || p.hidden === 'wanted') p.hint = true;
      return;
    }
    p.known = true;
    note(sh, 'hidden_' + p.hidden, { who: p.id });
    if (p.hidden === 'thief') {
      const n = Math.min(sh.box, 6 + Math.floor(rnd(S) * 18));
      sh.box -= n;
    }
  }
  // somebody's hidden side comes out because it was wanted
  function show(S, sh, k, odds) {
    const p = othersOf(S, sh).find(x => x.hidden === k && !x.known && !x.hurt);
    if (!p || !chance(S, odds)) return;
    p.known = true;
    p.mood = clamp(p.mood + 6, 0, 100);
    note(sh, 'hidden_' + k, { who: p.id });
  }
  function bond(S, a, b, x) {
    if (!a || !b || a === b) return;
    if (x > 0) {
      a.friend = b.id;
      b.friend = b.friend || a.id;
      if (a.foe === b.id) a.foe = null;
    } else a.foe = b.id;
  }
  const mark = (S, p, k, x) => p.marks.push({ k, t: S.tide, x });
  const scar = (S, p) => {
    if (!p.marks.some(x => x.k === 'scar')) mark(S, p, 'scar');
  };
  function spoil(S, sh) {
    const goods = new Set(sh.hold.map(h => h.g));
    for (const h of sh.hold) {
      let odds = GOODS[h.g].spoils || 0;
      let how = 'spoilt';
      for (const [a, bs, k] of CLASH)
        if (goods.has(a) && bs.includes(h.g)) {
          odds += 0.06;
          how = k;
        }
      let k = 0;
      for (let i = 0; i < h.n; i++) if (chance(S, odds)) k++;
      if (!k) continue;
      h.n -= k;
      sh.v.lost += k;
      if (h.job) spoilt(S, h, k);
      const old = sh.v.ev.find(e => e.k === how && e.g === h.g);
      if (old) old.n += k;
      else note(sh, how, { g: h.g, n: k });
    }
    sh.hold = sh.hold.filter(h => h.n > 0);
  }

  // ── a port ──
  function arrive(S, sh) {
    const L = sh.leg,
      port = L.to,
      v = sh.v;
    let took = 0;
    const list = [];
    for (const h of sh.hold.filter(x => x.to === port)) {
      if (h.job) {
        const j = S.jobs.find(x => x.id === h.job);
        if (j) {
          const late = S.tide > j.by,
            pay = Math.round((j.pay * Math.max(0, j.left)) / j.n / (late ? 2 : 1));
          sh.box += pay;
          v.sold += pay;
          note(sh, late ? 'joblate' : 'job', { port, g: j.g, n: j.left });
          S.jobs = S.jobs.filter(x => x !== j);
          S.name = clamp(S.name + (late ? -2 : 1.5), 0, 100);
          S.tally[late ? 'late' : 'kept']++;
          mail(S, late ? 'joblate' : 'jobdone', { g: j.g, n: j.left, to: port, pay });
        }
      } else if (port === HOME && sh.round.store && shedRoom(S) > 0) {
        const k = Math.min(h.n, shedRoom(S));
        S.shed.lots[h.g] = (S.shed.lots[h.g] || 0) + k;
        took += k * GOODS[h.g].price * 0.7;
        h.n -= k;
        list.push([h.g, k, 0]);
        if (h.n) {
          const got = sellLots(S, port, h.g, h.n);
          sh.box += got;
          took += got;
        }
      } else {
        const knew = newsOf(S, port).p[h.g],
          now = price(S, port, h.g),
          got = sellLots(S, port, h.g, h.n);
        sh.box += got;
        took += got;
        list.push([h.g, h.n, got]);
        if (port !== HOME)
          note(sh, now < knew * 0.75 ? 'sold_low' : now > knew * 1.25 ? 'sold_high' : 'sold', {
            port,
            g: h.g,
            n: h.n,
            coin: got
          });
      }
    }
    for (const g of aboard(S, sh).filter(x => x.to === port)) {
      const late = S.tide > g.by,
        pay = Math.round(g.pay / (late ? 2 : 1));
      sh.box += pay;
      v.sold += pay;
      note(sh, late ? 'landed_late' : 'landed', { port, pax: g.id });
      S.booked = S.booked.filter(x => x !== g);
      S.name = clamp(S.name + (late ? -1 : g.poor ? 4 : 1.5), 0, 100);
      S.cards.push({ pax: g, t: S.tide + 3 + Math.floor(rnd(S) * 5) }); // they write
    }
    sh.hold = sh.hold.filter(x => x.to !== port);
    v.sold += Math.round(took);
    if (port === HOME) return homeAgain(S, sh, list);
    (v.saw = v.saw || {})[port] = look(S, port);
    for (const p of crewOf(S, sh)) {
      if (p.after === 'see' && p.see === port && !p.done) {
        p.done = true;
        p.mood = clamp(p.mood + 22, 0, 100);
        note(sh, 'saw', { who: p.id, port });
      } else if (p.after === 'sibling' && p.see === port && !p.done && chance(S, 0.5)) {
        p.done = true;
        p.mood = clamp(p.mood + 25, 0, 100);
        note(sh, 'found', { who: p.id, port });
      } else if (p.hidden === 'wanted' && chance(S, 0.12)) {
        p.known = true;
        note(sh, 'hidden_wanted', { who: p.id, port });
        sh.v.held = (sh.v.held || 0) + 1;
      } else if (p.hidden === 'notback' && p.voyages >= 1 && sh.crew.length > 2 && chance(S, 0.13)) {
        note(sh, 'jumped', { who: p.id, port });
        sh.crew = sh.crew.filter(x => x !== p.id);
        S.cards.push({ who: p.name, t: S.tide + 6 + Math.floor(rnd(S) * 6), port });
        delete S.people[p.id];
      }
    }
    if (chance(S, 0.4)) note(sh, 'port_' + port, { port });
    takeOn(S, sh, L.i + 1);
    setLeg(S, sh, L.i + 1);
  }
  function homeAgain(S, sh, list) {
    const v = sh.v;
    sh.at = HOME;
    sh.leg = null;
    for (const p in v.saw || {}) if (v.saw[p].t > S.news[p].t) S.news[p] = v.saw[p];
    S.purse += sh.box;
    const crew = crewOf(S, sh),
      dead = v.ev.filter(e => e.k === 'died'),
      late = S.tide - v.due;
    for (const p of crew) {
      p.voyages++;
      p.mood = clamp(
        p.mood +
          (sh.round.good ? 5 : -3) +
          (v.sailed > 9 ? -4 : 0) +
          (v.over > 1.001 ? -5 : 0) +
          (sh.round.rest ? 5 : 0) +
          (has(S, sh, 'cook') ? 2 : -1) +
          (crew.some(x => x.shown === 'sings') ? 1 : 0) +
          (crew.some(x => x.id === p.friend) ? 2 : 0) -
          (crew.some(x => x.id === p.foe) ? 3 : 0),
        0,
        100
      );
      if (p.shown === 'neverwet' && p.voyages > 1 && chance(S, 0.5)) p.shown = 'steady';
      if (p.skill < 5 && chance(S, 0.5 / p.skill)) {
        p.skill++;
        note(sh, 'better', { who: p.id });
        p.wage = Math.max(p.wage, Math.round((WAGE[p.trade] * (1 + p.skill)) / 2));
      }
      p.saved += p.wage * v.sailed;
    }
    v.days = v.sailed * 2;
    v.end = S.tide;
    v.late = Math.max(0, late);
    v.box = sh.box;
    v.made = v.sold - v.spent;
    v.ship = sh.name;
    v.shipId = sh.id;
    const m = masterOf(S, sh);
    v.by = m ? { id: m.id, name: m.name } : null;
    v.list = list;
    if (!dead.length) S.name = clamp(S.name + (v.over > 1.001 ? 0 : 1.2), 0, 100);
    S.voyages++;
    S.tally.voyages++;
    mail(S, 'log', { v });
    if (dead.length) mail(S, 'dead', { ids: dead.map(e => e.who), ship: sh.name });
    if (v.guests) mail(S, 'guests', {});
    sh.box = 0;
    sh.v = null;
    const r = sh.round;
    if (r.keep && sh.crew.length) {
      sh.go = true;
      sh.restTill = r.rest ? S.tide + 2 : 0;
    } else sh.go = false;
  }

  // ── she's late ──
  // every ship at sea, as the owner sees her: where she ought to be. The pin stops when she's overdue
  function pins(S) {
    const out = [];
    const legsAt = (stops, type, start, t) => {
      const r = { stops },
        T = { type };
      let left = t - start + 1;
      const legs = legsOf(r);
      for (const l of legs) {
        const n = tidesFor(T, l.from, l.to);
        if (left < n || l === legs[legs.length - 1])
          return along(l.from, l.to, Math.min(1, Math.max(0, left / n)) * seaPath(l.from, l.to).len * (left >= n ? 0.86 : 1)); // prettier-ignore
        left -= n;
      }
    };
    for (const sh of S.ships)
      if (sh.leg) out.push({ id: sh.id, name: sh.name, type: sh.type, late: Math.max(0, S.tide - sh.v.due), due: sh.v.due, ...legsAt(sh.v.stops, sh.type, sh.v.start, S.tide) }); // prettier-ignore
    for (const l of S.lost)
      if (!l.belled)
        out.push({ id: l.id, name: l.name, type: l.type, late: Math.max(0, S.tide - l.due), due: l.due, gone: true, ...legsAt(l.stops, l.type, l.due - tidesOf({ type: l.type }, { stops: l.stops }) + 1, S.tide) }); // prettier-ignore
    return out;
  }
  function lateOnes(S) {
    for (const p of pins(S)) {
      if (p.late === 1) mail(S, 'late', { ship: p.id, name: p.name });
      if (p.late === 3) mail(S, 'later', { ship: p.id, name: p.name });
    }
    for (const l of S.lost)
      if (!l.belled && S.tide - l.due >= BELL) {
        l.belled = S.tide;
        l.names = l.crew.map(id => ({ ...S.people[id] })).concat(l.pax || []);
        S.tally.ships++;
        S.name = clamp(S.name - 14, 0, 100);
        for (const id of l.crew) {
          const p = S.people[id];
          S.dead.push({ ...p, died: S.tide, ship: l.name, cause: l.cause, missing: true });
          delete S.people[id];
        }
        for (const g of l.pax || [])
          S.dead.push({ ...g, died: S.tide, ship: l.name, cause: l.cause, missing: true });
        S.tally.dead += l.names.length;
        mail(S, 'bell', { lost: l.id });
        if (l.fake) S.cards.push({ lost: l.id, t: S.tide + 5 + Math.floor(rnd(S) * 6) });
      }
    for (const q of S.searches.filter(x => x.t <= S.tide)) {
      const l = S.lost.find(x => x.id === q.lost);
      const back = l.alive || [],
        pax = l.alive && l.alive.length ? l.pax || [] : []; // whoever got ashore got them ashore
      S.dead = S.dead.filter(d => !pax.some(g => g.id === d.id));
      S.tally.dead -= pax.length;
      for (const id of back) {
        const d = S.dead.find(x => x.id === id);
        if (!d) continue;
        S.dead = S.dead.filter(x => x !== d);
        const p = { ...d, hurt: 3, mood: 70 };
        for (const k of ['died', 'ship', 'cause', 'missing']) delete p[k];
        mark(S, p, 'wreck', l.name);
        p.gone = S.tide + 6;
        S.people[id] = p;
        S.muster.push(id); // they're ashore, if you'll have them (and if they'll have you)
        S.tally.dead--;
      }
      mail(S, 'found', { lost: l.id, ids: back, pax: pax.map(g => g.name) });
      S.name = clamp(S.name + (back.length + pax.length) * 3, 0, 100);
    }
    S.searches = S.searches.filter(x => x.t > S.tide);
  }

  // ── at home ──
  function ashore(S) {
    const sh = S.shed;
    // rats, and rain
    for (const g of Object.keys(sh.lots)) {
      const odds =
        (GOODS[g].spoils || 0) * 0.6 +
        (S.cat < 2 && (g === 'barley' || g === 'spice' || g === 'butter') ? 0.03 : 0) +
        (!sh.roof && (g === 'salt' || g === 'barley' || g === 'silk') ? 0.03 : 0);
      let k = 0;
      for (let i = 0; i < sh.lots[g]; i++) if (chance(S, odds)) k++;
      if (!k) continue;
      sh.lots[g] -= k;
      if (!sh.lots[g]) delete sh.lots[g];
      mail(S, 'shed', { g, n: k, why: !sh.roof && ['salt', 'silk'].includes(g) ? 'rain' : S.cat < 2 && ['barley', 'spice'].includes(g) ? 'rats' : 'off' }); // prettier-ignore
    }
    if (S.cat === 0 && S.tide >= 3 && chance(S, 0.3)) {
      S.cat = 1;
      mail(S, 'cat');
    }
    // who's had enough, and who's had what they came for
    for (const ship of S.ships) {
      if (ship.at !== HOME) continue;
      for (const p of crewOf(S, ship)) {
        if (p.hurt) p.hurt--;
        if (p.mood < 24 && chance(S, 0.45)) leave(S, ship, p, 'fed_up');
        else if (p.after === 'bakery' && p.voyages >= 7 && p.mood > 50 && chance(S, 0.3))
          leave(S, ship, p, 'bakery');
        else if (p.after === 'roof' && !p.done && p.voyages >= 4 && chance(S, 0.2)) {
          p.done = true;
          mail(S, 'roof', { who: p.id, name: p.name, sex: p.sex });
          p.mood = clamp(p.mood + 12, 0, 100);
        } else if (p.after === 'teeth' && !p.done && p.voyages >= 3 && chance(S, 0.25)) {
          p.done = true;
          mail(S, 'teeth', { who: p.id, name: p.name, sex: p.sex });
          mark(S, p, 'teeth');
        }
      }
    }
    // home folk write in
    if (chance(S, 0.09)) {
      const at = Object.values(S.people).filter(p => p.hired != null || p.art);
      const p =
        at.length &&
        pick(
          S,
          at.filter(x => x.voyages > 0)
        );
      if (p && !p.wrote) {
        p.wrote = true;
        mail(S, 'mother', { who: p.id, name: p.name, sex: p.sex });
      }
    }
    // the Muster: the House's name decides how many will come and see you
    for (const id of S.muster.slice())
      if (S.people[id].gone <= S.tide) {
        S.muster = S.muster.filter(x => x !== id);
        delete S.people[id];
      }
    const want = S.name < 12 ? 0 : S.name < 25 ? 2 : S.name < 55 ? 4 : 6;
    if (!want && S.muster.length === 0 && S.tide % 3 === 0) mail(S, 'nobody');
    if (S.muster.length < want) fillMuster(S, Math.min(2, want - S.muster.length));
    // the board
    for (const j of S.board.filter(x => x.gone <= S.tide)) {
      if (chance(S, 0.4)) mail(S, 'rivaljob', { rival: j.rival, g: j.g, to: j.to });
      S.board = S.board.filter(x => x !== j);
    }
    if (S.board.length < 4 && chance(S, 0.75)) newJob(S, chance(S, 0.35) ? 'seaward' : null);
    // the travellers: they'll wait, but not for ever
    S.quay = S.quay.filter(g => g.gone > S.tide);
    if (S.quay.length < 2 && S.booked.length < 6 && chance(S, 0.4)) newGuest(S);
    for (const g of S.booked)
      if (g.here && S.tide > g.by) {
        S.booked = S.booked.filter(x => x !== g);
        S.name = clamp(S.name - 3, 0, 100);
        mail(S, 'paxgone', { name: g.name, sex: g.sex, to: g.to });
      }
    for (const j of S.jobs)
      if (j.here && S.tide > j.by + 4) {
        // never sent: they come and fetch it, and tell people
        S.jobs = S.jobs.filter(x => x !== j);
        S.name = clamp(S.name - 6, 0, 100);
        S.tally.late++;
        mail(S, 'jobgone', { g: j.g, n: j.n, to: j.to });
      }
  }
  function leave(S, ship, p, why) {
    ship.crew = ship.crew.filter(x => x !== p.id);
    delete S.people[p.id];
    mail(S, 'left', { why, name: p.name, sex: p.sex, trade: p.trade, ship: ship.name, voyages: p.voyages });
    if (why === 'bakery') {
      S.cards.push({ bun: p.name, t: S.tide + 5 });
      S.name = clamp(S.name + 2, 0, 100);
    }
  }
  const wageBill = S => S.ships.reduce((a, x) => a + crewOf(S, x).reduce((q, p) => q + p.wage, 0), 0);
  function wages(S) {
    let due = 0;
    const all = S.ships.flatMap(sh => crewOf(S, sh));
    for (const p of all) due += p.wage;
    if (S.purse >= due) {
      S.purse -= due;
      S.owing = 0;
    } else if (S.ships.some(x => x.leg) || S.purse > 0 || shedUsed(S)) {
      S.owing++;
      S.purse -= Math.min(due, Math.max(0, S.purse));
      for (const p of all) p.mood = clamp(p.mood - 7, 0, 100);
      mail(S, 'unpaid', { n: S.owing });
      S.name = clamp(S.name - 2, 0, 100);
      if (S.owing >= 10) broke(S);
    } else {
      S.owing++;
      if (S.owing >= 4) broke(S);
    }
  }
  function rivals(S) {
    S.rivals.forEach((r, i) => {
      const R = RIVALS[i];
      r.worth = Math.round(r.worth * (1 + between(S, -0.01, 0.035)) + s(1.5));
      if (chance(S, 0.13)) {
        const g = pick(S, R.likes),
          ports = Object.keys(GOODS[g].to).filter(p => p !== HOME && GOODS[g].to[p] > 1),
          port = pick(S, ports);
        S.mk[port][g].glut += GOODS[g].deep * between(S, 0.25, 0.5);
        mail(S, 'undercut', { rival: r.id, g, port });
      } else if (chance(S, 0.012)) {
        r.worth = Math.round(r.worth * 0.75);
        mail(S, 'rivallost', { rival: r.id });
      }
    });
  }
  function posts(S) {
    for (const x of S.cards.filter(y => y.t <= S.tide))
      if (x.bun) mail(S, 'bun', { name: x.bun });
      else if (x.pax) mail(S, 'paxcard', { pax: x.pax });
      else if (x.lost) {
        const l = S.lost.find(y => y.id === x.lost);
        l.told = true;
        mail(S, 'postcard', { lost: l.id });
      } else mail(S, 'card', { name: x.who, port: x.port });
    S.cards = S.cards.filter(y => y.t > S.tide);
  }
  function endSeason(S) {
    const w = worth(S),
      made = w - S.start;
    const draw = clamp(Math.round(made * DRAW), 0, Math.min(YEAR_END, Math.max(0, S.purse - s(20))));
    const t = { ...S.tally };
    // graded on money, on people and on paper
    const g = (made > c(12) ? 2 : made > c(3) ? 1 : 0) + (t.dead === 0 ? 2 : t.dead === 1 ? 1 : -1) + (t.late === 0 ? 1 : t.late <= 2 ? 0 : -1); // prettier-ignore
    S.purse -= draw;
    S.drawn = (S.drawn || 0) + draw;
    const place = 1 + S.rivals.filter(r => r.worth > w).length;
    mail(S, 'season', { season: S.season, made, worth: w, draw, tally: t, grade: clamp(g, 0, 5), place });
    S.season++;
    S.tally = { kept: 0, late: 0, dead: 0, ships: 0, voyages: 0 };
    S.said = {};
    S.start = worth(S);
  }

  // ── Dorrit's suggestion: a sound round for this ship, from what's been heard ──
  // over: load her to this share of her line; bold: how much of the purse to put in
  function suggest(S, id, o) {
    o = { over: 1, bold: 0.8, keep: 1, ...o };
    const sh = shipOf(S, id),
      cap = Math.floor(lineOf(sh) * o.over);
    let best = null;
    const legLoad = (from, to, room, cash) => {
      const A = newsOf(S, from).p,
        B = newsOf(S, to).p,
        out = [];
      let made = 0;
      const list = G.filter(g => sells(from, g) && !(GOODS[g].spoils > 0.04 && seaPath(from, to).len > 3))
        .map(g => ({ g, x: (B[g] * CUT - A[g]) / weigh(g) }))
        .filter(z => z.x > A[z.g] * 0.08)
        .sort((a, b) => b.x - a.x);
      for (const z of list) {
        if (
          out.some(y =>
            CLASH.some(([a, bs]) => (a === y.g && bs.includes(z.g)) || (a === z.g && bs.includes(y.g)))
          )
        )
          continue;
        let n = 0,
          d = GOODS[z.g].deep;
        while (room >= weigh(z.g) && cash >= A[z.g] * Math.exp(n / d)) {
          const m = B[z.g] * CUT * Math.exp(-n / d) - A[z.g] * Math.exp(n / d);
          if (m <= A[z.g] * 0.05) break;
          made += m;
          cash -= A[z.g] * Math.exp(n / d);
          room -= weigh(z.g);
          n++;
        }
        if (n) out.push({ g: z.g, n });
      }
      return { out, made, cash };
    };
    const wage = crewOf(S, sh).reduce((a, p) => a + p.wage, 0) + sh.crew.length;
    const far = o.far || 99,
      bill = wageBill(S);
    const outs = Object.keys(PORTS).filter(p => p !== HOME);
    const rounds = outs.map(p => [p]);
    for (const a of outs) for (const b of outs) if (a !== b) rounds.push([a, b]);
    for (const stops of rounds) {
      const r = { stops },
        t = tidesOf(sh, r);
      if (t > far) continue;
      const jobs = S.jobs.filter(j => j.here && stops.includes(j.to) && !(o.skip || []).includes(j.id));
      let made = 0,
        // enough kept back for the wages of everybody, here and at sea, till she's home
        cash = Math.min(S.purse * o.bold, S.purse - o.keep * (bill + sh.crew.length) * t);
      const loads = legsOf(r).map((l, i) => {
        let room = cap;
        for (const j of jobs) if (stops.indexOf(j.to) >= i) room -= j.n * weigh(j.g);
        const x = legLoad(l.from, l.to, Math.max(0, room), Math.max(0, cash));
        made += x.made;
        cash = x.cash + x.out.reduce((a, y) => a + newsOf(S, l.to).p[y.g] * y.n * 0.85, 0);
        return x.out;
      });
      for (const j of jobs) made += S.tide + tidesFor(sh, HOME, stops[0]) + (stops.indexOf(j.to) ? 3 : 0) <= j.by + 1 ? j.pay : j.pay / 2; // prettier-ignore
      const guests = guestsFor(S, { type: sh.type, round: r });
      for (const g of guests) made += g.pay + (g.poor ? s(3) : 0); // (Dorrit has a soft spot)
      const score = (made - wage * t) / (t + 0.7);
      if (!best || score > best.score) best = { score, made, t, stops, loads };
    }
    return best;
  }

  const TradeEngine = {
    SEASON,
    HOME,
    BELL,
    PORTS,
    GOODS,
    G,
    CLASH,
    SHIPS,
    SHEDS,
    ROOF,
    CRAM,
    CUT,
    TRADES,
    SHOWN,
    HIDDEN,
    AFTER,
    RIVALS,
    SEASONS,
    ANSWERS,
    SEARCH,
    FIRST,
    LAST,
    LANDS,
    ERRANDS,
    BERTHS,
    DIFF, // prettier-ignore
    create,
    wake,
    endTide,
    price,
    newsOf,
    sells,
    costOf,
    seaPath,
    along,
    spot,
    LANES,
    person,
    first,
    shipOf,
    crewOf,
    tradeOf,
    calms,
    load,
    lineOf,
    cramOf,
    weigh,
    masterOf,
    has,
    shedUsed,
    shedRoom,
    worth,
    shipWorth,
    faults, // prettier-ignore
    buy,
    sell,
    takeJob,
    book,
    guestsFor,
    hire,
    moveCrew,
    letGo,
    riseTo,
    promote,
    mend,
    mendCost,
    buyShip,
    sellShip,
    betterShed,
    mendRoof,
    legsOf,
    tidesOf,
    tidesFor,
    setRound,
    canSend,
    send,
    stay,
    jobsFor,
    mostAboard,
    floatFor,
    wageBill,
    answer,
    search,
    settle,
    owedTo,
    pins,
    suggest,
    founder // prettier-ignore
  };
  root.TradeEngine = TradeEngine;
  if (typeof module === 'object' && module.exports) module.exports = TradeEngine;
})(typeof window !== 'undefined' ? window : globalThis);
