// ═══════════════════════════════════════════════════════════════════════
// THE COUNTING HOUSE: the screen (docs/freeports-design.md, "The thing to do there"). A trading house in the Free
// Ports, played a tide at a time: a sea chart with your ships' pins on it, and a desk with five tabs (Ships, Market,
// Board, Crew, Desk). End the tide and what comes back is read out: the logs, the gulls, and now and then the bell.
// The rules are js/trade_engine.js, the logs js/ship_log.js, the words dialogue/freeports.md, faces and goods
// js/house_art.js, the coast js/house_chart.js. Opened from the Test menu; saved in localStorage wd-counting-house.
// CountingHouse.open() / close(); styles css/counting_house.css.
// ═══════════════════════════════════════════════════════════════════════
const CountingHouse = (() => {
  'use strict';
  const T = window.TradeEngine,
    L = window.ShipLog,
    A = window.HouseArt;
  const dlg = Dialogue.book('freeports');
  const MAIL = dlg.under('mail'),
    GULL = dlg.under('gull'),
    PEOPLE = dlg.under('people'),
    FAULT = dlg.under('faults'),
    MOTHER = dlg.under('mothers'),
    // everything Dorrit says at length: say('bell.open'), its {words} filled in
    SAID = {
      bell: dlg.under('bell'),
      postcard: dlg.under('postcard'),
      season: dlg.under('season'),
      broke: dlg.under('broke'),
      open: dlg.under('open')
    },
    PASSAGE = {
      land: dlg.under('passage.land'),
      want: dlg.under('passage.want'),
      card: dlg.under('passage.card'),
      say: dlg.under('passage.say')
    };
  const KEY = 'wd-counting-house',
    MUS = 'wd-counting-house-music';
  const $ = id => document.getElementById(id);
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cap = L.cap;
  // **bold**, *italic* and paragraphs, as the dialogue files write them
  const md = s =>
    esc(s)
      .split(/\n\s*\n/)
      .map(p => '<p>' + p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>') + '</p>')
      .join('');
  const fill = (t, v) => t.replace(/\{(\w+)\}/g, (all, k) => (v && v[k] != null ? v[k] : all));
  const say = (id, v) => {
    const [sec, k] = id.split('.');
    return fill(SAID[sec][k], v);
  };
  const any = v => (Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v);
  const port = p => T.PORTS[p].name;
  const money = p => (p < 0 ? '−' : '') + Money.short(Math.abs(Math.round(p)));
  const coins = p => (p < 0 ? '−' : '') + Money.html(Math.abs(Math.round(p)));
  const gname = g => T.GOODS[g].name;
  const listOf = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  let S = null, // the House (js/trade_engine.js)
    U = null, // where you're looking, and the desk's old letters
    queue = [], // what's still to be read out
    busy = false,
    from = {}, // where each pin was, to slide it from
    slide = 0;

  const NAMES = ['Mind Your Fingers', 'The Other Penny', 'Better Days', 'Nearly', 'Ask Me Tomorrow', 'Patience', 'Aunt Marguerite', 'Soup', 'Two Left Boots', 'The Early Bird', 'Not My Fault', 'Good Behaviour', 'The Long Way Round', 'Small Change']; // prettier-ignore

  // ═════════════ saving ═════════════
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ S, U }));
    } catch (e) {}
  }
  function loadSave() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.S && d.S.v === 1) {
        S = T.wake(d.S);
        U = d.U;
        return true;
      }
    } catch (e) {}
    return false;
  }
  function fresh() {
    let diff = 'normal';
    try {
      diff = Profiles.diffOf(null, 'normal') || 'normal';
    } catch (e) {}
    S = T.create({ diff });
    U = { tab: 'ships', ship: S.ships[0].id, port: 'seaward', desk: [], unread: 0, open: false };
    from = {};
    queue = [{ k: 'open' }];
    save();
  }

  // ═════════════ the screen ═════════════
  function build() {
    const d = document.createElement('div');
    d.id = 'ch-screen';
    d.innerHTML = `
      <div class="ch-top">
        <b class="ch-title">The Counting House</b>
        <span id="ch-when"></span>
        <span id="ch-purse"></span>
        <button data-do="help" title="How it works" aria-label="How it works">ⓘ</button>
        <button data-do="music" id="ch-mus" title="Music" aria-label="Music">♪</button>
        <button data-do="close" title="Leave" aria-label="Leave">✕</button>
      </div>
      <div class="ch-body">
        <div class="ch-chart" id="ch-chart"><canvas id="ch-cv"></canvas><div class="ch-ticker" id="ch-ticker" aria-live="polite"></div></div>
        <div class="ch-side">
          <div class="ch-tabs" id="ch-tabs"></div>
          <div class="ch-panel" id="ch-panel"></div>
          <div class="ch-foot"><button class="ch-go" data-do="tide" id="ch-tide">End the tide</button></div>
        </div>
      </div>
      <div class="ch-modal" id="ch-modal" hidden><div class="ch-card" id="ch-card"></div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('change', e => {
      if (e.target.dataset.name) {
        const sh = T.shipOf(S, e.target.dataset.name);
        if (sh) sh.name = e.target.value.trim().slice(0, 26) || sh.name;
        save();
        render();
      }
    });
    $('ch-cv').addEventListener('click', chartClick);
    window.addEventListener('resize', () => isOpen() && drawChart());
    new ResizeObserver(() => isOpen() && drawChart()).observe($('ch-chart'));
  }
  const isOpen = () => !!$('ch-screen') && $('ch-screen').classList.contains('active');

  let asked = false; // for the faces' parts: the first card has Dorrit on it, so they come before the screen
  function open() {
    if (!Portraits.ready && !asked) {
      asked = true;
      return Portraits.load().then(open);
    }
    asked = false;
    if (!$('ch-screen')) build();
    if (window.Placeholders) Placeholders.probe(Object.keys(A.LOOKS)).then(() => isOpen() && render());
    queue = [];
    if (!loadSave()) fresh();
    $('ch-screen').classList.add('active');
    if (window.Explore && Explore.titleMusic) Explore.titleMusic();
    // questions still waiting from before
    for (const g of S.gulls) if (!g.ans) queue.push({ k: 'gull', gull: g.id });
    if (S.over) queue.push({ k: 'broke' });
    render();
    Music.sync();
    next();
  }
  function close() {
    save();
    $('ch-screen').classList.remove('active');
    Music.stop();
    if (window.Explore && Explore.titleMusic) Explore.titleMusic();
  }

  const TABS = [
    ['ships', 'Ships'],
    ['market', 'Market'],
    ['board', 'Board'],
    ['crew', 'Crew'],
    ['desk', 'Desk']
  ];
  function render() {
    if (U.tab === 'desk') U.unread = 0;
    const t = S.tide % T.SEASON;
    const sn = cap(T.SEASONS[S.season % 4]);
    $('ch-when').textContent = t
      ? `${sn}, tide ${t} of ${T.SEASON}`
      : `The first morning of ${sn.toLowerCase()}`;
    $('ch-purse').innerHTML = coins(S.purse);
    $('ch-tabs').innerHTML = TABS.map(([id, n]) => {
      const badge =
        id === 'desk' && U.unread
          ? U.unread
          : id === 'ships'
            ? S.ships.filter(s => s.at && !s.go).length
            : id === 'board'
              ? S.board.length + S.quay.length
              : id === 'crew'
                ? S.muster.length
                : 0;
      return `<button data-do="tab" data-tab="${id}" class="${U.tab === id ? 'on' : ''}">${n}${badge ? `<i class="${id === 'desk' ? 'new' : ''}">${badge}</i>` : ''}</button>`;
    }).join('');
    const p = $('ch-panel'),
      top = p.dataset.tab === U.tab + U.ship ? p.scrollTop : 0;
    p.innerHTML = { ships: shipsTab, market: marketTab, board: boardTab, crew: crewTab, desk: deskTab }[
      U.tab
    ]();
    p.dataset.tab = U.tab + U.ship;
    p.scrollTop = top;
    const idle = S.ships.filter(s => s.at && !s.go).length;
    $('ch-tide').textContent = idle === S.ships.length ? 'End the tide (nobody sailing)' : 'End the tide';
    drawChart();
  }

  // ═════════════ ships ═════════════
  const HUE = [0, 150, 210, 40, 300, 90];
  function shipPic(sh, cls) {
    const w = { smack: 66, cutter: 78, trader: 90, broad: 108 }[sh.type];
    return `<img class="ch-shippic ${cls || ''}" alt="" src="sprites/ships/merchant_side.png" style="width:${w}px;filter:hue-rotate(${HUE[S.ships.indexOf(sh) % 6] || 0}deg)">`;
  }
  function bar(v, cls) {
    return `<span class="ch-bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span>`;
  }
  // what she carries, against the white line painted on her side
  function loadBar(sh, n) {
    const top = T.cramOf(sh),
      line = T.lineOf(sh);
    return `<span class="ch-load ${n > line ? 'over' : ''}"><i style="width:${(100 * Math.min(n, top)) / top}%"></i><u style="left:${(100 * line) / top}%"></u></span><span class="ch-loadn ${n > line ? 'bad' : ''}">${n} of ${line}${n > line ? ', over her line' : ''}</span>`;
  }
  const hull = sh => (sh.hull > 75 ? 'sound' : sh.hull > 55 ? 'worn' : sh.hull > 30 ? 'in want of mending' : 'barely floating'); // prettier-ignore
  const face = (p, cls) => `<img class="ch-face ${cls || ''}" src="${A.faceOf(p)}" alt="${esc(p.name)}">`;
  function whereIs(sh) {
    if (sh.at) return sh.go ? 'Goes with this tide' : 'In port';
    const pin = T.pins(S).find(p => p.id === sh.id);
    return pin.late
      ? `<b class="ch-late">Late: ${pin.late} ${pin.late === 1 ? 'tide' : 'tides'}</b>`
      : `At sea, home in ${Math.max(1, pin.due - S.tide)}`;
  }
  function shipsTab() {
    if (!T.shipOf(S, U.ship)) U.ship = (S.ships[0] || {}).id;
    const sh = T.shipOf(S, U.ship);
    // the owner can't know yet that a ship is lost: she's still on the list, and late
    const gone = T.pins(S).filter(p => p.gone);
    let h = '<div class="ch-ships">';
    for (const x of S.ships)
      h += `<button data-do="ship" data-id="${x.id}" class="${x.id === U.ship ? 'on' : ''}"><b>${esc(x.name)}</b><small>${whereIs(x)}</small></button>`;
    for (const p of gone)
      h += `<button disabled><b>${esc(p.name)}</b><small>${p.late ? `<b class="ch-late">Late: ${p.late} ${p.late === 1 ? 'tide' : 'tides'}</b>` : 'At sea, home in ' + Math.max(1, p.due - S.tide)}</small></button>`;
    h += '</div>';
    if (sh) h += sh.at ? inPort(sh) : atSea(sh);
    else h += '<p class="ch-note">You\'ve no ship. There are always more at Portis.</p>';
    return h + yard();
  }
  function crewRow(sh) {
    const need = T.SHIPS[sh.type].hands + 2;
    return `<div class="ch-crew">${T.crewOf(S, sh)
      .map(
        p =>
          `<button data-do="person" data-id="${p.id}" class="${p.hurt ? 'hurt' : ''}">${face(p)}<small>${esc(T.first(p))}</small><em>${T.tradeOf(p)}</em></button>`
      )
      .join(
        ''
      )}${sh.at ? `<button data-do="tab" data-tab="crew" class="ch-hire"><span>+</span><small>hire</small></button>` : ''}</div><p class="ch-dim">She wants a master, somebody to cook, and ${need - 2} to work her (hands, mates or a carpenter).</p>`;
  }
  function atSea(sh) {
    const r = sh.round,
      way = [T.HOME, ...r.stops, T.HOME].map(port).join(' → ');
    return `<div class="ch-box"><div class="ch-shiphead">${shipPic(sh)}<div><h3>${esc(sh.name)}</h3><div>${whereIs(sh)}</div><div class="ch-dim">${way}</div></div></div>
      ${crewRow(sh)}
      <p class="ch-dim">She sailed ${S.tide - sh.v.start + 1} ${S.tide === sh.v.start ? 'tide' : 'tides'} ago. You'll know the rest when she's in.</p>
      ${toggle(sh, 'keep', 'Round again when she’s in', 'Then she stays in')}</div>`;
  }
  function toggle(sh, k, on, off) {
    return `<div class="ch-tog"><button data-do="opt" data-k="${k}" data-v="1" class="${sh.round[k] ? 'on' : ''}">${on}</button><button data-do="opt" data-k="${k}" data-v="" class="${sh.round[k] ? '' : 'on'}">${off}</button></div>`;
  }
  const age = p => {
    const n = S.tide - S.news[p].t;
    return n <= 0 ? 'fresh' : n === 1 ? 'a tide old' : n + ' tides old';
  };
  // what taking on this much of it would cost (abroad: going by the last we heard)
  function cost(sh, legFrom, x) {
    if (legFrom === T.HOME) return T.costOf(S, T.HOME, x.g, Math.max(0, x.n - (S.shed.lots[x.g] || 0)));
    return T.newsOf(S, legFrom).p[x.g] * x.n;
  }
  // what sending her costs today: goods, the coin in her box, and the stores
  function bill(sh) {
    const r = sh.round;
    return {
      buy: r.loads[0].reduce((a, x) => a + cost(sh, T.HOME, x), 0),
      box: T.floatFor(S, sh),
      eat: Math.round(sh.crew.length * T.tidesOf(sh, r) * (r.good ? 1.6 : 0.7))
    };
  }
  // Dorrit never writes down more than there is in the box
  function trim(sh) {
    for (let i = 0; i < 99; i++) {
      const b = bill(sh);
      if (b.buy + b.box + b.eat <= S.purse) return;
      const all = sh.round.loads.flat().sort((x, y) => y.n - x.n);
      if (!all.length || !all[0].n) return;
      all[0].n--;
      sh.round.loads = sh.round.loads.map(l => l.filter(x => x.n > 0));
    }
  }
  function inPort(sh) {
    if (!sh.round) T.setRound(S, sh.id, { stops: [], loads: [], good: true, keep: false });
    const r = sh.round,
      legs = r.stops.length ? T.legsOf(r) : [],
      jobs = T.jobsFor(S, sh),
      guests = T.guestsFor(S, sh),
      mend = T.mendCost(sh);
    let h = `<div class="ch-box"><div class="ch-shiphead">${shipPic(sh)}<div>
      <input class="ch-name" data-name="${sh.id}" value="${esc(sh.name)}" maxlength="26" aria-label="Her name">
      <div class="ch-dim">${T.SHIPS[sh.type].name}, carries ${T.lineOf(sh)} to her line</div>
      <div class="ch-hull">${bar(sh.hull, sh.hull < 55 ? 'bad' : '')} ${hull(sh)}${mend ? ` <button class="ch-sm" data-do="mend">Mend her, ${money(mend)}</button>` : ''}</div></div></div>
      ${crewRow(sh)}`;
    // where to
    h += `<h4>Her round</h4><div class="ch-stops"><span>${port(T.HOME)}</span>${r.stops.map((p, i) => `<i>→</i><button data-do="unstop" data-i="${i}" title="Take ${port(p)} off">${port(p)} ✕</button>`).join('')}${r.stops.length ? `<i>→</i><span>${port(T.HOME)}</span>` : ''}</div>`;
    if (r.stops.length < 3) {
      h += `<div class="ch-ports">${Object.keys(T.PORTS)
        .filter(p => p !== T.HOME && r.stops[r.stops.length - 1] !== p)
        .map(p => {
          const want = [...S.jobs, ...S.booked].some(j => j.here && j.to === p);
          return `<button data-do="stop" data-p="${p}">${want ? '★ ' : ''}${port(p)} <small>${T.tidesFor(sh, r.stops.length ? r.stops[r.stops.length - 1] : T.HOME, p)}</small></button>`;
        })
        .join('')}</div>`;
      if (!r.stops.length) h += '<p class="ch-dim">Choose where she’s to go, here or on the chart. The number is how many tides it takes her.</p>'; // prettier-ignore
    }
    h += `<div class="ch-row"><button class="ch-sm" data-do="dorrit">What would Dorrit do?</button>${r.stops.length ? '<button class="ch-sm" data-do="clear">Start again</button>' : ''}</div>`;
    // what to take on, a leg at a time
    legs.forEach((l, i) => {
      const J = jobs.filter(j => r.stops.indexOf(j.to) >= i),
        n =
          r.loads[i].reduce((a, x) => a + x.n * T.weigh(x.g), 0) +
          J.reduce((a, j) => a + j.n * T.weigh(j.g), 0);
      const A_ = T.newsOf(S, l.from).p,
        B = T.newsOf(S, l.to).p;
      h += `<div class="ch-leg"><div class="ch-leghead"><b>${port(l.from)} → ${port(l.to)}</b><small>${T.tidesFor(sh, l.from, l.to)} ${T.tidesFor(sh, l.from, l.to) === 1 ? 'tide' : 'tides'}</small></div>${loadBar(sh, n)}`;
      for (const j of J)
        h += `<div class="ch-lot job">${A.good(j.g)}<span>★ ${j.n} ${gname(j.g)}<small>for ${port(j.to)}, by tide ${tideName(j.by)}</small></span></div>`;
      for (const g of guests.filter(x => r.stops.indexOf(x.to) >= i))
        h += `<div class="ch-lot job">${face(g, 'sm')}<span>★ ${esc(g.name)}<small>to ${port(g.to)}, by tide ${tideName(g.by)}</small></span></div>`;
      for (const x of r.loads[i])
        h += `<div class="ch-lot">${A.good(x.g)}<span>${cap(gname(x.g))}<small>${l.from === T.HOME && S.shed.lots[x.g] ? S.shed.lots[x.g] + ' in the shed. ' : ''}buy ${money(A_[x.g])}, sells ${money(B[x.g] * T.CUT)}</small></span>${step('n', i, x.g, x.n)}</div>`;
      if (U.pick === i) {
        const list = T.G.filter(g => T.sells(l.from, g) && !r.loads[i].some(x => x.g === g))
          .map(g => ({ g, x: (B[g] * T.CUT) / A_[g] - 1 }))
          .sort((a, b) => b.x - a.x);
        h += `<div class="ch-pick">${list.map(z => `<button data-do="add" data-i="${i}" data-g="${z.g}">${A.good(z.g)}<span>${cap(gname(z.g))}<small class="${z.x > 0.1 ? 'good' : z.x < 0 ? 'bad' : ''}">${money(A_[z.g])} → ${money(B[z.g] * T.CUT)}</small></span></button>`).join('')}</div><p class="ch-dim">What it costs in ${port(l.from)}, and what they gave for it in ${port(l.to)} (${l.to === T.HOME ? 'today' : 'news ' + age(l.to)}).</p>`;
      } else h += `<button class="ch-sm" data-do="pick" data-i="${i}">Take on more…</button>`;
      const clash = T.CLASH.filter(([a, bs]) => has(r, i, J, a) && bs.some(b => has(r, i, J, b)));
      for (const [a, bs, how] of clash)
        h += `<p class="ch-warn">${{ smell: 'Bacon beside', damp: 'Salt beside', crack: 'Spill beside' }[how]} the ${listOf(bs.filter(b => has(r, i, J, b)).map(gname))}. It won't be there when she gets in.</p>`;
      h += '</div>';
    });
    if (legs.length) {
      const tides = T.tidesOf(sh, r),
        { buy, box, eat } = bill(sh),
        faults = T.faults(S, sh, T.mostAboard(S, sh));
      h += `<h4>How she goes</h4>
        ${toggle(sh, 'good', 'Good stores', 'Hard biscuit')}
        ${toggle(sh, 'store', 'Bring it to the shed', 'Sell it on the quay')}
        ${toggle(sh, 'keep', 'Round and round', 'Just the once')}
        ${r.keep ? toggle(sh, 'rest', 'A tide ashore between', 'Straight out again') : ''}
        <table class="ch-sum"><tr><td>Taking on here</td><td>${money(buy)}</td></tr><tr><td>Coin in her box</td><td>${money(box)}</td></tr><tr><td>Stores for ${tides} ${tides === 1 ? 'tide' : 'tides'}</td><td>${money(eat)}</td></tr></table>
        ${buy + box + eat > S.purse ? '<p class="ch-warn">That’s more than there is in the box. She’ll take what she can.</p>' : ''}
        <div class="ch-dorrit">${face({ art: 'fp_dorrit', marks: [] })}<p>${faults.length ? faults.map(f => FAULT[f.k]).join(' ') : FAULT.sound}${T.has(S, sh, 'cook') ? '' : ' ' + FAULT.nocook}</p></div>
        <button class="ch-send ${sh.go ? 'on' : ''} ${faults.length ? 'risky' : ''}" data-do="${sh.go ? 'stay' : 'send'}">${sh.go ? 'She goes with the tide. Hold her?' : 'Send her'}</button>`;
    }
    return h + '</div>';
  }
  const has = (r, i, J, g) => r.loads[i].some(x => x.g === g) || J.some(j => j.g === g);
  const tideName = t => (Math.floor((t - 1) / T.SEASON) > S.season ? 'the ' + (((t - 1) % T.SEASON) + 1) + ' of next season' : ((t - 1) % T.SEASON) + 1); // prettier-ignore
  const step = (k, i, g, n) =>
    `<span class="ch-step"><button data-do="less" data-i="${i}" data-g="${g}" aria-label="Fewer">−</button><b>${n}</b><button data-do="more" data-i="${i}" data-g="${g}" aria-label="More">+</button><button class="ch-fill" data-do="fill" data-i="${i}" data-g="${g}" title="Fill her to her line">fill</button></span>`;
  function yard() {
    let h = '<h4>The yard at Portis</h4><div class="ch-yard">';
    for (const k in T.SHIPS) {
      const x = T.SHIPS[k];
      h += `<button data-do="buyship" data-k="${k}" ${S.purse < x.price || S.ships.length >= 6 ? 'disabled' : ''}><b>${cap(x.name)}</b><small>carries ${x.line}, ${x.hands + 2} aboard${x.pace > 1 ? ', quick' : x.pace < 1 ? ', slow' : ''}</small><span>${money(x.price)}</span></button>`;
    }
    h += '</div>';
    const sh = T.shipOf(S, U.ship);
    if (sh && sh.at && S.ships.length > 1 && !sh.crew.length)
      h += `<button class="ch-sm" data-do="sellship">Sell the ${esc(sh.name)}, ${money(T.shipWorth(sh))}</button>`;
    return h;
  }

  // ═════════════ the market, and the shed ═════════════
  function marketTab() {
    const home = U.port === T.HOME;
    let h = `<div class="ch-ports">${Object.keys(T.PORTS)
      .map(
        p => `<button data-do="port" data-p="${p}" class="${U.port === p ? 'on' : ''}">${port(p)}</button>`
      )
      .join(
        ''
      )}<button data-do="port" data-p="all" class="${U.port === 'all' ? 'on' : ''}">All</button></div>`;
    if (U.port === 'all') {
      h += '<p class="ch-dim">Where each thing is cheap, and where it’s dear, by the last we heard.</p>';
      for (const g of T.G) {
        const ps = Object.keys(T.PORTS).map(p => ({ p, x: T.newsOf(S, p).p[g] }));
        const lo = ps.filter(z => T.sells(z.p, g)).sort((a, b) => a.x - b.x).slice(0, 2), // prettier-ignore
          hi = ps.slice().sort((a, b) => b.x - a.x).slice(0, 3); // prettier-ignore
        h += `<div class="ch-lot">${A.good(g)}<span>${cap(gname(g))}<small>buy: ${lo.map(z => `${port(z.p)} ${money(z.x)}`).join(', ')}</small><small class="good">sell: ${hi.map(z => `${port(z.p)} ${money(z.x * T.CUT)}`).join(', ')}</small></span></div>`;
      }
      return h;
    }
    const N = T.newsOf(S, U.port);
    h += `<p class="ch-dim">${home ? 'Today, on the quay outside.' : `${port(U.port)}, in ${T.PORTS[U.port].land}. This news is ${age(U.port)}.`}</p>`;
    if (home) {
      const used = T.shedUsed(S),
        sd = T.SHEDS[S.shed.lv],
        up = T.SHEDS[S.shed.lv + 1];
      h += `<div class="ch-box"><b>${cap(sd.name)}</b> ${bar((100 * used) / sd.room)} ${used} of ${sd.room}${S.cat === 2 ? ` <span class="ch-cat" title="Purser">${A.cat()}</span>` : ''}
        <div class="ch-row">${S.shed.roof ? '' : `<button class="ch-sm" data-do="roof" ${S.purse < T.ROOF ? 'disabled' : ''}>Mend the roof, ${money(T.ROOF)}</button>`}${up ? `<button class="ch-sm" data-do="shed" ${S.purse < up.cost ? 'disabled' : ''}>Move to ${up.name}, ${money(up.cost)}</button>` : ''}</div></div>`;
    }
    for (const g of T.G) {
      const own = home ? S.shed.lots[g] || 0 : 0,
        base = T.GOODS[g].price,
        x = N.p[g],
        made = T.GOODS[g].from[U.port],
        want = T.GOODS[g].to[U.port] > 1.1;
      const word = x < base * 0.72 ? 'cheap' : x > base * 1.35 ? 'dear' : '';
      h += `<div class="ch-lot">${A.good(g)}<span>${cap(gname(g))}<small class="${word === 'cheap' ? 'good' : word === 'dear' ? 'hot' : ''}">${money(x)}${word ? ', ' + word : ''}${!home && made ? '. They make it here' : !home && want ? '. They want it here' : ''}</small></span>${home ? `<span class="ch-trade">${own ? `<b>${own}</b><button data-do="sell" data-g="${g}" data-n="1">Sell</button><button data-do="sell" data-g="${g}" data-n="${own}">all</button>` : ''}<button data-do="buy" data-g="${g}" data-n="1">Buy</button><button data-do="buy" data-g="${g}" data-n="5">5</button></span>` : ''}</div>`;
    }
    return h;
  }

  // ═════════════ the board ═════════════
  function boardTab() {
    let h = '<h4>On the board</h4>';
    if (!S.board.length) h += '<p class="ch-dim">Nothing today.</p>';
    for (const j of S.board)
      h += `<div class="ch-job">${A.good(j.g)}<span><b>${j.n} ${gname(j.g)} to ${port(j.to)}</b><small>by tide ${tideName(j.by)} (${Math.max(0, j.by - S.tide)} from now, and it’s ${Math.ceil(T.seaPath(T.HOME, j.to).len)} away). ${money(j.pay)} on delivery, half if it’s late.</small></span><button data-do="job" data-id="${j.id}" ${T.shedRoom(S) < j.n ? 'disabled title="No room in the shed"' : ''}>Take it</button></div>`;
    const mine = S.jobs;
    if (mine.length) {
      h += '<h4>Taken</h4>';
      for (const j of mine)
        h += `<div class="ch-job">${A.good(j.g)}<span><b>${j.n} ${gname(j.g)} to ${port(j.to)}</b><small>${j.here ? 'In the shed. It goes aboard any ship of yours that’s calling there.' : 'Aboard the ' + esc(shipName(j.ship)) + '.'} By tide ${tideName(j.by)}${S.tide > j.by ? ', <b class="ch-late">late</b>' : ''}. ${money(j.pay)}</small></span></div>`;
    }
    if (S.quay.length) h += '<h4>Wanting a passage</h4>';
    for (const g of S.quay)
      h += `<div class="ch-job"><button class="ch-pax" data-do="pax" data-id="${g.id}">${face(g)}<span><b>${esc(g.name)}, to ${port(g.to)}</b><small>From ${T.LANDS[g.land].name}. ${money(g.pay)}, by tide ${tideName(g.by)}.</small></span></button><button data-do="book" data-id="${g.id}">Say yes</button></div>`;
    if (S.booked.length) {
      h += '<h4>Your passengers</h4>';
      for (const g of S.booked)
        h += `<div class="ch-job"><button class="ch-pax" data-do="pax" data-id="${g.id}">${face(g)}<span><b>${esc(g.name)}, to ${port(g.to)}</b><small>${g.here ? 'At Ma Corvo’s, packed. ' + L.pro(g.sex).He + ' goes aboard any ship of yours that’s calling there, if she has a berth.' : 'Aboard the ' + esc(shipName(g.ship)) + '.'} By tide ${tideName(g.by)}. ${money(g.pay)}</small></span></button></div>`;
    }
    h += '<h4>The other houses</h4><table class="ch-slate">';
    const all = S.rivals
      .map(r => ({ n: T.RIVALS.find(x => x.id === r.id).name, w: r.worth }))
      .concat({ n: 'You', w: T.worth(S), me: 1 })
      .sort((a, b) => b.w - a.w);
    for (const x of all) h += `<tr class="${x.me ? 'me' : ''}"><td>${cap(x.n)}</td><td>${money(Math.round(x.w / 12) * 12)}</td></tr>`; // prettier-ignore
    return h + '</table>';
  }
  // a traveller, close to: where they're from, and what they want there
  function paxCard(id) {
    const wait = S.quay.find(x => x.id === id),
      g = wait || S.booked.find(x => x.id === id);
    if (!g) return;
    modal(`<div class="ch-who">${face(g, 'big')}<div><h3>${esc(g.name)}</h3><em>from ${T.LANDS[g.land].name}</em><p class="ch-dim">${esc(PASSAGE.land[g.land])}</p></div></div>
      ${md(fill(PASSAGE.want[g.why], { port: port(g.to) }))}
      <p class="ch-dim">To ${port(g.to)} by tide ${tideName(g.by)}, for ${money(g.pay)}, half if it’s late.${g.poor ? ' ' + esc(PASSAGE.say.poor) : ''}</p>
      <div class="ch-btns">${wait ? `<button class="ch-good" data-do="book" data-id="${g.id}">Say yes</button>` : ''}<button data-do="shut">${wait ? 'Not now' : 'Close'}</button></div>`);
  }
  const shipName = id => {
    const s = S.ships.find(x => x.id === id) || S.lost.find(x => x.id === id);
    return s ? s.name : 'ship';
  };

  // ═════════════ people ═════════════
  const stars = n =>
    `<span class="ch-stars" title="How good they are: ${n} of 5">${'●'.repeat(n)}${'○'.repeat(5 - n)}</span>`;
  const pv = p => ({ ...L.pro(p.sex), port: p.see ? port(p.see) : '', name: T.first(p) });
  const says = (sec, k, p, x) => fill(PEOPLE[sec + '.' + k] || '', { ...pv(p), x });
  function crewTab() {
    let h = `<div class="ch-dorrit">${face({ art: 'fp_corvo', marks: [] })}<p>${S.muster.length ? 'Ma Corvo has some people she’d like you to meet.' : 'Ma Corvo has nobody to introduce just now.'}</p></div>`;
    for (const id of S.muster) {
      const p = S.people[id];
      h += `<button class="ch-person" data-do="person" data-id="${id}">${face(p)}<span><b>${esc(p.name)}</b> <em>${T.tradeOf(p)}</em> ${stars(p.skill)}<small>${cap(says('shown', p.shown, p))}. ${cap(says('after', p.after, p))}.</small></span><i>${p.wage}d</i></button>`;
    }
    for (const sh of S.ships) {
      h += `<h4>${esc(sh.name)}</h4>`;
      if (!sh.crew.length) h += '<p class="ch-dim">Nobody aboard.</p>';
      for (const p of T.crewOf(S, sh))
        h += `<button class="ch-person" data-do="person" data-id="${p.id}">${face(p)}<span><b>${esc(p.name)}</b> <em>${T.tradeOf(p)}</em> ${stars(p.skill)}<small>${p.hurt ? 'Hurt, and mending. ' : ''}${cap(says('mood', 'm' + mood(p), p))}. ${p.known ? cap(says('hidden', p.hidden, p)) + '.' : ''}</small></span><i>${p.wage}d</i></button>`;
    }
    return h;
  }
  const mood = p => (p.mood < 25 ? 0 : p.mood < 42 ? 1 : p.mood < 62 ? 2 : p.mood < 84 ? 3 : 4);
  function personCard(id) {
    const p = S.people[id];
    if (!p) return;
    const here = S.muster.includes(id),
      sh = S.ships.find(x => x.crew.includes(id)),
      v = pv(p),
      up = T.riseTo(p);
    const bits = [];
    bits.push(cap(says('shown', p.shown, p)) + '.');
    if (p.known) bits.push(`<b>${cap(says('hidden', p.hidden, p))}.</b>`);
    bits.push(
      cap(says(p.done && PEOPLE['after_done.' + p.after] ? 'after_done' : 'after', p.after, p)) + '.'
    );
    if (p.trade === 'mage')
      bits.push(fill(PEOPLE['trade.mage'], { odds: ShipLog.COUNT[Math.round(T.calms(p) * 10)] }));
    let h = `<div class="ch-who">${face(p, 'big')}<div><h3>${esc(p.name)}</h3><em>${T.tradeOf(p)}</em> ${stars(p.skill)}<div class="ch-dim">${p.years ? p.years + (p.years === 1 ? ' year' : ' years') + ' ashore' : 'Just come ashore'}. ${p.wage} pennies a tide.</div></div></div><p>${bits.join(' ')}</p>`;
    if (!p.known && p.hint && S.diff === 'easy') h += md(says('hint', p.hidden, p));
    if (!here) {
      const old = p.voyages
        ? `${v.He} has made ${p.voyages} ${p.voyages === 1 ? 'voyage' : 'voyages'} with you.`
        : `${v.He} hasn’t been out with you yet.`;
      h += `<p>${old} ${T.first(p)} ${says('mood', 'm' + mood(p), p)}.</p>`;
      const fr = S.people[p.friend],
        fo = S.people[p.foe];
      if (fr) h += `<p>Friends with ${esc(T.first(fr))}.</p>`;
      if (fo) h += `<p>Not speaking to ${esc(T.first(fo))}.</p>`;
      if (p.marks.length)
        h += `<ul>${p.marks.map(m => `<li>${esc(cap(says('marks', m.k, p, m.x ? T.first({ name: m.k === 'wreck' ? m.x.replace(/ /g, '\u00a0') : m.x }) : '')))}</li>`).join('')}</ul>`;
    }
    const inPortNow = S.ships.filter(x => x.at);
    let b = '';
    if (here)
      b = inPortNow.map(x => `<button data-do="hire" data-id="${id}" data-ship="${x.id}">Sign ${v.him} on to the ${esc(x.name)}</button>`).join('') || '<p class="ch-dim">You’ve no ship in port to put anybody on.</p>'; // prettier-ignore
    else if (sh && sh.at) {
      if (up) b += `<button class="ch-good" data-do="promote" data-id="${id}">Make ${v.him} ${up}</button>`;
      for (const x of inPortNow)
        if (x !== sh)
          b += `<button data-do="move" data-id="${id}" data-ship="${x.id}">Move to the ${esc(x.name)}</button>`;
      b += `<button data-do="letgo" data-id="${id}">Let ${v.him} go</button>`;
    }
    modal(h + `<div class="ch-btns">${b}<button data-do="shut">Close</button></div>`);
  }

  // ═════════════ the desk ═════════════
  function deskTab() {
    let h = `<div class="ch-dorrit">${face({ art: 'fp_dorrit', marks: [] })}<p>${S.dead.length ? 'The names are at the bottom of the page. They always are.' : 'Everything that’s come in, newest first.'}</p></div>`;
    if (!U.desk.length) h += '<p class="ch-dim">Nothing yet.</p>';
    U.desk
      .slice()
      .reverse()
      .forEach((x, i) => {
        const n = U.desk.length - 1 - i;
        h += x.log
          ? `<button class="ch-letter log" data-do="read" data-i="${n}"><small>Tide ${x.t}</small> The log of the ${esc(x.ship)}</button>`
          : `<div class="ch-letter">${x.who ? face(x.who) : ''}<small>Tide ${x.t}</small> ${md(x.text)}</div>`;
      });
    if (S.dead.length)
      h += `<h4>The Wall</h4><p class="ch-wall">${S.dead.map(d => esc(d.name)).join('<br>')}</p>`;
    return (
      h +
      '<div class="ch-row"><button class="ch-sm" data-do="again">Hang up your hat and start again</button></div>'
    );
  }
  function letter(text, who) {
    U.desk.push({ t: S.tide % T.SEASON || T.SEASON, text, who });
    if (U.desk.length > 60) U.desk.shift();
    U.unread++;
  }

  // ═════════════ the tide ═════════════
  function endTide() {
    if (busy || !$('ch-modal').hidden || S.over) return;
    from = Object.fromEntries(T.pins(S).map(p => [p.id, p]));
    for (const s of S.ships) if (s.at) from[s.id] = { x: T.spot(T.HOME)[0], y: T.spot(T.HOME)[1] };
    T.endTide(S);
    slide = performance.now();
    const small = [];
    for (const m of S.mail) {
      if (m.k === 'log') {
        const log = { ...m.v, lines: L.write(S, m.v), t: S.tide % T.SEASON || T.SEASON };
        for (const k of ['ev', 'saw']) delete log[k];
        log.learnt = m.v.ev.filter(e => /^hidden_/.test(e.k) && S.people[e.who]).map(e => e.who); // prettier-ignore
        U.desk.push({ t: log.t, log, ship: log.ship });
        queue.push({ k: 'log', log });
      } else if (['gull', 'dead', 'bell', 'postcard', 'season', 'broke', 'found', 'cat'].includes(m.k))
        queue.push(m);
      else {
        const t = mailText(m);
        if (t) {
          letter(t, m.pax);
          small.push(t);
        }
      }
    }
    S.mail = [];
    // the bell and the names come before anything else that's landed
    const first = { bell: 0, dead: 2, log: 1, gull: 3 };
    queue.sort((a, b) => (first[a.k] == null ? 4 : first[a.k]) - (first[b.k] == null ? 4 : first[b.k]));
    ticker(small);
    save();
    render();
    busy = true;
    animate(() => {
      busy = false;
      next();
    });
  }
  function mailText(m) {
    if (m.k === 'paxcard')
      return fill(PASSAGE.say.card, { name: m.pax.name, port: port(m.pax.to), text: fill(PASSAGE.card[m.pax.why], { port: port(m.pax.to) }) }); // prettier-ignore
    const v = {
      port: m.port || m.to ? port(m.port || m.to) : '',
      good: m.g ? gname(m.g) : '',
      n: m.n ? cap(L.lots(m.n)) : '',
      rival: m.rival ? cap(T.RIVALS.find(r => r.id === m.rival).name) : '',
      ship: m.name,
      name: m.name ? T.first(m) : '',
      ...L.pro(m.sex)
    };
    const k = m.k === 'shed' || m.k === 'left' ? m.why : m.k;
    if (k === 'mother') return fill(any(MOTHER[m.sex]), v);
    if (k === 'rats') v.n = v.n.replace(/^./, c => c); // (starts a sentence)
    return MAIL[k] ? fill(any(MAIL[k]), v) : '';
  }
  function ticker(list) {
    const el = $('ch-ticker');
    el.innerHTML = list.slice(0, 2).map(t => `<div>${md(t)}</div>`).join(''); // prettier-ignore
    if (list.length > 2) el.innerHTML += `<div class="more">and ${list.length - 2} more on your desk</div>`;
  }

  // ═════════════ what's read out ═════════════
  function modal(h, cls) {
    $('ch-card').innerHTML = h;
    $('ch-card').className = 'ch-card ' + (cls || '');
    $('ch-modal').className = 'ch-modal ' + (cls || '');
    $('ch-modal').hidden = false;
    $('ch-card').scrollTop = 0;
  }
  function shut() {
    $('ch-modal').hidden = true;
    render();
    save();
    next();
  }
  function next() {
    if (!$('ch-modal').hidden || !queue.length) return;
    const m = queue.shift();
    (SHOW[m.k] || (() => next()))(m);
  }
  const dorrit = (text, btns, cls) =>
    modal(
      `<div class="ch-dorrit">${face({ art: 'fp_dorrit', marks: [] })}<div>${md(text)}</div></div><div class="ch-btns">${btns || '<button data-do="shut">Right</button>'}</div>`,
      cls
    );
  let then = null; // what a choice in the open card does: { id: fn }
  const choice = (id, label, cls) =>
    `<button data-do="choose" data-c="${id}" class="${cls || ''}">${label}</button>`;
  function choose(id) {
    const f = then && then[id];
    if (!f) return;
    then = null;
    f();
  }
  const label = (id, v) => esc(say(id, v));

  function logCard(g) {
    const c = [T.HOME, ...g.stops, T.HOME].map(port).join(', '),
      made = g.made;
    const names = Object.values(g.names || {});
    let h = `<div class="ch-log"><h3>${esc(g.ship)}</h3><p class="ch-dim">${c}. ${g.by ? esc(g.by.name) + ', master.' : ''}</p>`;
    for (const x of g.lines) h += `<p class="${x.k === 'died' ? 'died' : ''}"><i>Day ${x.day}.</i> ${md(x.text).replace(/^<p>|<\/p>$/g, '')}</p>`; // prettier-ignore
    h += '</div>';
    const learnt = [...new Set(g.learnt || [])].map(id => S.people[id]).filter(Boolean);
    if (learnt.length)
      h += `<div class="ch-learnt">${learnt.map(p => `<span>${face(p)}<small>${esc(T.first(p))} ${says('hidden', p.hidden, p)}</small></span>`).join('')}</div>`;
    h += `<p class="ch-made">${coins(g.box)} in her box. ${made >= 0 ? 'The voyage made' : 'The voyage lost'} ${coins(Math.abs(made))}, before wages.${g.lost ? ` ${cap(L.lots(g.lost))} spoilt, broken or gone.` : ''}${g.late ? ` ${g.late} ${g.late === 1 ? 'tide' : 'tides'} late.` : ''}</p>`;
    modal(
      h + `<div class="ch-btns"><button data-do="shut">${names.length ? 'Good' : 'Right'}</button></div>`,
      'paper'
    );
  }

  // names, then the cargo, then what's owed to whoever they'd put down
  function owed(ids, after) {
    const sum = ids.reduce(
      (a, id) => a + T.owedTo(S.dead.find(d => d.id === id) || { wage: 0, tides: 0 }),
      0
    );
    const v = { owed: money(sum), more: money(sum * 3), less: money(sum * 0.4) };
    then = {};
    for (const [c, how] of [
      ['more', 'more'],
      ['pay', 'owed'],
      ['less', 'less']
    ])
      then[c] = () => {
        T.settle(S, ids, how);
        $('ch-modal').hidden = true;
        then = { on: after };
        dorrit(say({ more: 'bell.after_more', pay: 'bell.after_pay', less: 'bell.after_less' }[c]), choice('on', 'Yes')); // prettier-ignore
      };
    dorrit(
      say('bell.owed', v),
      choice('more', label('bell.more', v)) +
        choice('pay', label('bell.pay', v)) +
        choice('less', label('bell.less', v))
    );
  }
  const WHY = {
    over: say('bell.why_over'),
    worn: say('bell.why_worn'),
    short: say('bell.why_short'),
    nomaster: say('bell.why_nomaster'),
    told: say('bell.why_told')
  };
  function bell(m) {
    const l = S.lost.find(x => x.id === m.lost),
      names = l.names || [];
    Music.hush(true);
    modal(
      `<div class="ch-lamp"></div><h3>${esc(l.name)}</h3><div id="ch-bellsay">${md(say('bell.open'))}</div><div class="ch-names" id="ch-names"></div><div id="ch-bellend"></div>`,
      'night'
    );
    let i = 0;
    const one = () => {
      if (!$('ch-names') || $('ch-modal').hidden) return;
      if (i < names.length) {
        Sound.bell();
        const p = names[i++];
        $('ch-names').insertAdjacentHTML('beforeend', `<div>${face(p)}<b>${esc(p.name)}</b></div>`);
        $('ch-card').scrollTop = 1e6;
        return setTimeout(one, 1900);
      }
      const cargo = l.hold.length
        ? cap(listOf(l.hold.map(h => L.lots(h.n) + ' of ' + gname(h.g)))) + '.'
        : 'No cargo to speak of.';
      $('ch-bellend').innerHTML =
        md(say('bell.close', { cargo }) + '\n\n' + (WHY[l.cause] || say('bell.why_none'))) +
        `<div class="ch-btns">${choice('on', 'Go on')}</div>`;
      $('ch-card').scrollTop = 1e6;
      then = {
        on: () =>
          owed(l.crew, () => {
            Music.hush(false);
            const v = { price: money(T.SEARCH) };
            then = {
              search: () => {
                T.search(S, l.id);
                shut();
              },
              no: () => shut()
            };
            dorrit(say('bell.ask_search', v), (S.purse >= T.SEARCH ? choice('search', label('bell.search', v)) : '') + choice('no', label('bell.nosearch'))); // prettier-ignore
          })
      };
    };
    setTimeout(one, 2600);
  }

  const SHOW = {
    open() {
      const v = { purse: Money.say(S.purse), jobs: 'three jobs' };
      dorrit(
        say('open.text', v) + '\n\n' + say('open.open_cat'),
        '<button data-do="shut">Good morning, Dorrit</button>'
      );
    },
    log: m => logCard(m.log),
    gull(m) {
      const g = S.gulls.find(x => x.id === m.gull),
        sh = g && T.shipOf(S, g.ship);
      if (!sh) return next();
      const p = S.people[g.who],
        who = T.masterOf(S, sh),
        v = p ? { ...L.pro(p.sex), who: T.first(p) } : {};
      then = {};
      const btns = T.ANSWERS[g.kind].map(a => {
        then[a] = () => {
          T.answer(S, g.id, a);
          shut();
        };
        return choice(a, esc(fill(GULL[g.kind + '.' + a], v)));
      });
      modal(
        `<div class="ch-dorrit">${who ? face(who) : ''}<div><h3>A gull, from the ${esc(sh.name)}</h3>${md(fill(GULL[g.kind + '.text'], v))}</div></div><div class="ch-btns">${btns.join('')}</div>`,
        'paper'
      );
    },
    dead(m) {
      const names = m.ids.map(id => (S.dead.find(d => d.id === id) || {}).name).filter(Boolean);
      if (!names.length) return next();
      names.forEach((n, i) => setTimeout(() => Sound.bell(), i * 1500));
      then = { on: () => owed(m.ids, () => shut()) };
      dorrit(names.length > 1 ? say('bell.many', { names: listOf(names) }) : say('bell.one', { names: names[0] }), choice('on', 'Go on'), 'night'); // prettier-ignore
    },
    bell,
    found(m) {
      const names = m.ids.map(id => S.people[id]).filter(Boolean).map(p => p.name).concat(m.pax || []); // prettier-ignore
      const t = fill(any(names.length ? MAIL.found_some : MAIL.found_none), { names: listOf(names) });
      letter(t);
      dorrit(t);
    },
    postcard(m) {
      const l = S.lost.find(x => x.id === m.lost);
      const t = say('postcard.lost', { n: l.names.length, who: T.first(l.names[0]) });
      letter(t);
      dorrit(t, '<button data-do="shut">Nobody will hear it from me</button>');
    },
    cat() {
      then = {
        yes: () => {
          S.cat = 2;
          shut();
        },
        no: () => shut()
      };
      dorrit(
        any(MAIL.cat),
        choice('yes', 'Good morning, Purser') + choice('no', 'I’d rather not have a cat')
      );
    },
    season(m) {
      const n = m.tally.dead,
        t = m.tally;
      const v = {
        season: 'the ' + T.SEASONS[m.season % 4],
        made: Money.say(Math.round(Math.abs(m.made) / 12) * 12),
        worth: Money.say(Math.round(m.worth / 12) * 12),
        place: ['first', 'second', 'third', 'fourth'][m.place - 1],
        people: n > 1 ? say('season.some_lost', { n: cap(L.lots(n).split(' ')[0]) }) : say(n ? 'season.one_lost' : 'season.all_home'), // prettier-ignore
        paper: say(!t.kept && !t.late ? 'season.nojobs' : !t.late ? 'season.kept' : t.late < 3 ? 'season.mostly' : 'season.late') // prettier-ignore
      };
      const g = SAID.season.grade;
      const text = (m.made >= 0 ? say('season.text', v) : say('season.lost_money', v)) + (m.draw ? '\n\n' + say('season.draw', { draw: Money.say(m.draw) }) : ''); // prettier-ignore
      letter(text);
      dorrit(
        text + '\n\n**' + g[m.grade] + '**',
        `<button data-do="shut">On to the ${T.SEASONS[S.season % 4]}</button>`
      );
    },
    broke() {
      then = {
        again: () => {
          $('ch-modal').hidden = true;
          fresh();
          render();
          next();
        }
      };
      dorrit(say('broke.text'), choice('again', 'Buy another House') + '<button data-do="close">Leave</button>', 'night'); // prettier-ignore
    }
  };

  // ═════════════ taps ═════════════
  function onClick(e) {
    const b = e.target.closest('[data-do]');
    if (!b || b.disabled) return;
    const d = b.dataset,
      sh = T.shipOf(S, U.ship),
      r = sh && sh.round,
      row = () => r.loads[+d.i].find(x => x.g === d.g);
    const redo = () => {
      T.setRound(S, sh.id, r);
      sh.go = false;
    };
    switch (d.do) {
      case 'close':
        return close();
      case 'music':
        return Music.toggle();
      case 'help':
        return help();
      case 'tide':
        return endTide();
      case 'shut':
        return shut();
      case 'choose':
        return choose(d.c);
      case 'tab':
        if ($('ch-modal').hidden) U.tab = d.tab;
        break;
      case 'ship':
        U.ship = d.id;
        U.pick = null;
        break;
      case 'port':
        U.port = d.p;
        break;
      case 'person':
        return personCard(d.id);
      case 'hire':
        T.hire(S, d.id, d.ship);
        return shut();
      case 'move':
        T.moveCrew(S, d.id, d.ship);
        return shut();
      case 'promote':
        T.promote(S, d.id);
        render();
        return personCard(d.id);
      case 'letgo':
        T.letGo(S, d.id);
        return shut();
      case 'mend':
        T.mend(S, sh.id);
        break;
      case 'stop':
        addStop(sh, d.p);
        break;
      case 'unstop':
        r.stops.splice(+d.i, 1);
        r.loads.splice(+d.i, 1);
        U.pick = null;
        redo();
        break;
      case 'clear':
        r.stops = [];
        r.loads = [];
        redo();
        break;
      case 'dorrit': {
        const g = T.suggest(S, sh.id, { far: 12 });
        if (g) {
          Object.assign(r, { stops: g.stops, loads: g.loads });
          redo();
          trim(sh);
        }
        break;
      }
      case 'pick':
        U.pick = +d.i;
        break;
      case 'add':
        r.loads[+d.i].push({ g: d.g, n: Math.max(1, Math.min(4, roomOn(sh, +d.i, d.g))) });
        U.pick = null;
        redo();
        break;
      case 'more':
        if (roomOn(sh, +d.i, d.g, T.cramOf(sh)) > 0) row().n++;
        redo();
        break;
      case 'less':
        row().n--;
        redo();
        break;
      case 'fill':
        row().n += Math.max(0, roomOn(sh, +d.i, d.g));
        redo();
        break;
      case 'opt':
        r[d.k] = !!d.v;
        break;
      case 'send':
        T.send(S, sh.id);
        break;
      case 'stay':
        T.stay(S, sh.id);
        break;
      case 'buyship': {
        const free = NAMES.filter(n => !S.ships.some(x => x.name === n) && !S.lost.some(x => x.name === n));
        const x = T.buyShip(S, d.k, free[S.n % free.length] || 'Another');
        if (x) U.ship = x.id;
        $('ch-panel').scrollTop = 0;
        break;
      }
      case 'sellship':
        T.sellShip(S, sh.id);
        break;
      case 'buy':
        T.buy(S, d.g, +d.n);
        break;
      case 'sell':
        T.sell(S, d.g, +d.n);
        break;
      case 'roof':
        T.mendRoof(S);
        break;
      case 'shed':
        T.betterShed(S);
        break;
      case 'job':
        T.takeJob(S, d.id);
        break;
      case 'pax':
        return paxCard(d.id);
      case 'book':
        T.book(S, d.id);
        if (!$('ch-modal').hidden) return shut();
        break;
      case 'read':
        return logCard(U.desk[+d.i].log);
      case 'again':
        then = {
          yes: () => {
            $('ch-modal').hidden = true;
            fresh();
            render();
            next();
          },
          no: () => shut()
        };
        return modal(`<p>Give up this House and buy another?</p><div class="ch-btns">${choice('yes', 'Hang up my hat')}${choice('no', 'Not yet')}</div>`); // prettier-ignore
      default:
        return;
    }
    render();
    save();
  }
  // how many more of it she'd take on that leg, to her line (or `top`)
  function roomOn(sh, i, g, top) {
    const r = sh.round;
    let n = r.loads[i].reduce((a, x) => a + x.n * T.weigh(x.g), 0);
    for (const j of T.jobsFor(S, sh)) if (r.stops.indexOf(j.to) >= i) n += j.n * T.weigh(j.g);
    return Math.floor(((top || T.lineOf(sh)) - n) / T.weigh(g));
  }
  function addStop(sh, p) {
    const r = sh.round;
    if (r.stops.length >= 3 || r.stops[r.stops.length - 1] === p) return;
    r.stops.push(p);
    r.loads.splice(r.stops.length, 0, []);
    while (r.loads.length < r.stops.length + 1) r.loads.push([]);
    T.setRound(S, sh.id, r);
    sh.go = false;
  }
  function help() {
    modal(`<h3>How it works</h3><ul>
      <li>One turn is a <b>tide</b>. Give your ships their rounds, then end the tide.</li>
      <li>Prices elsewhere are <b>old news</b>. Your own ships bring back the newest.</li>
      <li>Take jobs off the <b>board</b>. They wait in your shed and go aboard any ship calling there.</li>
      <li>Travellers off the big ships want a <b>passage</b> further on. A small ship has one berth to spare, the biggest four.</li>
      <li>A ship’s <b>line</b> is painted on her side. You can load past it.</li>
      <li>She brings a <b>log</b> home. It’s how you find out who your people are.</li>
      <li>A <b>gull</b> with a question wants an answer before the tide ends.</li>
      <li>When she’s late, her pin stops. After four tides they ring the bell.</li></ul>
      <div class="ch-btns"><button data-do="shut">Close</button></div>`);
  }

  // ═════════════ the chart ═════════════
  const VIEW = { x0: -420, y0: 110, x1: 3640, y1: 3080 };
  let coast = null;
  function frame() {
    const el = $('ch-chart'),
      w = el.clientWidth,
      h = el.clientHeight,
      k = Math.min(w / (VIEW.x1 - VIEW.x0), h / (VIEW.y1 - VIEW.y0));
    return { w, h, k, ox: (w - (VIEW.x1 - VIEW.x0) * k) / 2 - VIEW.x0 * k, oy: (h - (VIEW.y1 - VIEW.y0) * k) / 2 - VIEW.y0 * k }; // prettier-ignore
  }
  function drawChart() {
    const cv = $('ch-cv'),
      F = frame();
    if (!F.w || !F.h) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(F.w * dpr) || cv.height !== Math.round(F.h * dpr)) {
      cv.width = Math.round(F.w * dpr);
      cv.height = Math.round(F.h * dpr);
      coast = null;
    }
    const c = cv.getContext('2d');
    if (!coast) coast = paintCoast(cv.width, cv.height, F, dpr);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(coast, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const at = (x, y) => [F.ox + x * F.k, F.oy + y * F.k];
    const fs = Math.max(11, Math.min(17, F.w / 42));
    // the round you're looking at
    const sh = U.tab === 'ships' && T.shipOf(S, U.ship);
    const stops = sh && sh.round ? sh.round.stops : [];
    if (stops.length) {
      c.strokeStyle = '#a8322a';
      c.lineWidth = 2;
      c.setLineDash([2, 5]);
      c.lineCap = 'round';
      for (const l of T.legsOf(sh.round)) {
        c.beginPath();
        c.moveTo(...at(...T.spot(l.from)));
        for (const s of T.seaPath(l.from, l.to).steps) c.lineTo(...at(...T.spot(s.to)));
        c.stroke();
      }
      c.setLineDash([]);
    }
    // ports
    c.textBaseline = 'middle';
    for (const p in T.PORTS) {
      const [x, y] = at(...T.PORTS[p].at),
        on = stops.includes(p),
        home = p === T.HOME;
      c.beginPath();
      c.arc(x, y, home ? 6 : on ? 5.5 : 4.2, 0, 7);
      c.fillStyle = home ? '#d8a23a' : on ? '#c8382c' : '#fff6de';
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = '#3a2414';
      c.stroke();
      c.font = `${home ? 'bold ' : ''}${fs}px "IM Fell English", Georgia, serif`;
      const left = p === 'dawnport' || p === 'sunquay' ? 1 : 0,
        up = p === 'narrowgate' || p === 'gilden' ? -1 : p === 'sunmouth' ? 1.1 : 0;
      c.textAlign = left ? 'right' : 'left';
      const tx = x + (left ? -9 : 9),
        ty = y + up * fs * 0.9;
      c.lineWidth = 3.4;
      c.strokeStyle = 'rgba(246,232,196,0.92)';
      c.lineJoin = 'round';
      c.strokeText(port(p), tx, ty);
      c.fillStyle = '#2f1c10';
      c.fillText(port(p), tx, ty);
    }
    // Capewatch: a lamp lit for every ship that's out
    const pins = T.pins(S),
      [lx, ly] = at(2170, 2700);
    if (pins.length) {
      pins.forEach((p, i) => {
        const x = lx + i * 7;
        const g = c.createRadialGradient(x, ly, 0, x, ly, 7);
        g.addColorStop(0, p.late ? '#ff8a3a' : '#ffe27a');
        g.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = g;
        c.fillRect(x - 7, ly - 7, 14, 14);
        c.fillStyle = p.late ? '#c83a1a' : '#7a5010';
        c.fillRect(x - 1, ly - 1, 2, 3);
      });
    }
    // the ships
    const k = slide ? Math.min(1, (performance.now() - slide) / 750) : 1,
      ease = k * k * (3 - 2 * k);
    for (const s of S.ships.filter(x => x.at)) {
      const o = from[s.id];
      if (o && k < 1 && (o.x !== T.spot(T.HOME)[0] || o.y !== T.spot(T.HOME)[1]))
        pins.push({ id: s.id, name: s.name, x: T.spot(T.HOME)[0], y: T.spot(T.HOME)[1], late: 0 });
    }
    for (const p of pins) {
      const o = from[p.id] || p,
        [x, y] = at(o.x + (p.x - o.x) * ease, o.y + (p.y - o.y) * ease);
      sail(c, x, y, p, p.id === U.ship);
    }
  }
  function sail(c, x, y, p, on) {
    c.save();
    c.translate(x, y);
    const s = on ? 1.25 : 1;
    c.scale(s, s);
    c.lineWidth = 1.5;
    c.strokeStyle = '#2a1a10';
    c.lineJoin = 'round';
    c.fillStyle = '#7a4420';
    c.beginPath();
    c.moveTo(-9, 2);
    c.lineTo(9, 2);
    c.lineTo(5.5, 7);
    c.lineTo(-6, 7);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = p.late ? '#e8a07a' : '#fff8e4';
    c.beginPath();
    c.moveTo(0.5, -13);
    c.quadraticCurveTo(10, -5, 7.5, 0);
    c.lineTo(0.5, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-1.5, -10);
    c.lineTo(-1.5, 0);
    c.lineTo(-7.5, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
    if (p.late) {
      c.font = 'bold 12px Georgia, serif';
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = '#fbeed0';
      c.strokeText('late', x, y + 16);
      c.fillStyle = '#a8241a';
      c.fillText('late', x, y + 16);
    }
  }
  // the land, once a size: cream country with a brown line round it and the sea shading off
  function paintCoast(W, H, F, dpr) {
    const o = document.createElement('canvas');
    o.width = W;
    o.height = H;
    const c = o.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9cc0c4');
    g.addColorStop(1, '#6faeb8');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.setTransform(F.k * dpr, 0, 0, F.k * dpr, F.ox * dpr, F.oy * dpr);
    const shape = ps => {
      const P = new Path2D();
      for (const p of ps) {
        const y = q => (q[1] > 3180 ? 6000 : q[1]); // the Southlands go on past the bottom of the chart
        p.forEach((q, i) => (i ? P.lineTo(q[0], y(q)) : P.moveTo(q[0], y(q))));
        P.closePath();
      }
      return P;
    };
    const land = shape(HOUSE_CHART.lands),
      water = shape(HOUSE_CHART.waters);
    c.lineJoin = 'round';
    for (const [w, a] of [
      [130, 0.1],
      [80, 0.14],
      [40, 0.2]
    ]) {
      c.lineWidth = w;
      c.strokeStyle = `rgba(236,246,236,${a})`;
      c.stroke(land);
    }
    c.fillStyle = '#ecd9a8';
    c.fill(land);
    c.fillStyle = '#7fb6bc';
    c.fill(water);
    c.lineWidth = 2.2 / F.k;
    c.strokeStyle = '#6a4626';
    c.stroke(land);
    c.lineWidth = 1.4 / F.k;
    c.stroke(water);
    // the channel runs out to sea: no line across its mouth
    c.fillStyle = '#79b2ba';
    c.fillRect(1812, 2570, 44, 34);
    // country names, faintly
    c.textAlign = 'center';
    c.fillStyle = 'rgba(90,56,26,0.5)';
    const fs = Math.max(8.5 / F.k, 78);
    c.font = `italic ${fs}px "IM Fell English", Georgia, serif`;
    if (F.w > 330)
      for (const [t, x, y] of [
        ['Albra', 1060, 440],
        ['the Dominion', 1880, 900],
        ['the Tuskholds', 2950, 700],
        ['the Gravemarches', 560, 1990],
        ['Gimbaldry', 700, 1460],
        ['Lumen', 1400, 1950],
        ['the Concord', 2420, 2000],
        ['Wyrmreach', 2790, 1700],
        ['the Southlands', 760, 3050]
      ])
        c.fillText(t, x, y);
    return o;
  }
  function animate(done) {
    const go = () => {
      if (!isOpen()) return done();
      drawChart();
      if (performance.now() - slide < 800) requestAnimationFrame(go);
      else {
        slide = 0;
        drawChart();
        done();
      }
    };
    go();
  }
  function chartClick(e) {
    if (busy) return;
    const F = frame(),
      b = $('ch-cv').getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    const d = (p, q) => Math.hypot(F.ox + p * F.k - x, F.oy + q * F.k - y);
    const pin = T.pins(S)
      .filter(p => !p.gone)
      .sort((p, q) => d(p.x, p.y) - d(q.x, q.y))[0];
    const id = Object.keys(T.PORTS).sort((p, q) => d(...T.PORTS[p].at) - d(...T.PORTS[q].at))[0],
      dp = d(...T.PORTS[id].at);
    if (pin && d(pin.x, pin.y) < 20 && d(pin.x, pin.y) <= dp) {
      U.tab = 'ships';
      U.ship = pin.id;
    } else if (dp < 30) {
      const sh = T.shipOf(S, U.ship);
      if (U.tab === 'ships' && sh && sh.at && id !== T.HOME) addStop(sh, id);
      else {
        U.tab = 'market';
        U.port = id;
      }
    } else return;
    render();
    save();
  }

  // ═════════════ sound ═════════════
  const Sound = {
    ac: null,
    bell() {
      try {
        const a = (this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)()),
          t = a.currentTime;
        a.resume();
        for (const [f, v, len] of [
          [196, 0.2, 4.5],
          [392, 0.12, 3.4],
          [466, 0.09, 2.6],
          [588, 0.07, 2],
          [1046, 0.035, 1]
        ]) {
          const o = a.createOscillator(),
            g = a.createGain();
          o.frequency.value = f;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(v, t + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0004, t + len);
          o.connect(g).connect(a.destination);
          o.start(t);
          o.stop(t + len);
        }
      } catch (e) {}
    }
  };
  const Music = {
    a: null,
    on: () => localStorage.getItem(MUS) !== '0',
    sync() {
      const b = $('ch-mus');
      if (b) b.classList.toggle('off', !this.on());
      if (!this.on() || !isOpen()) return this.stop();
      if (!this.a) {
        this.a = new Audio('audio/counting_house.mp3');
        this.a.loop = true;
        this.a.volume = 0.5;
      }
      const p = this.a.play();
      if (p && p.catch)
        p.catch(() => window.addEventListener('pointerdown', () => isOpen() && this.sync(), { once: true }));
    },
    hush(on) {
      if (this.a) this.a.volume = on ? 0.06 : 0.5;
    },
    stop() {
      if (this.a) this.a.pause();
    },
    toggle() {
      localStorage.setItem(MUS, this.on() ? '0' : '1');
      this.sync();
    }
  };

  const wire = () => {
    const b = $('btn-counting');
    if (b) b.addEventListener('click', open);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
  return { open, close, _state: () => S, _ui: () => U, _render: render, _queue: () => queue, _show: m => (queue.unshift(m), next()) }; // prettier-ignore
})();
window.CountingHouse = CountingHouse;
