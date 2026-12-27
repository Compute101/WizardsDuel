// ═══════════════════════════════════════════════════════════════════════
// THE BLIND AUCTION: Barnabas Gavell's Unclaimed Cargo, in Gilden (js/gilden_houses.js). Four crates a sitting,
// sold with the lid on. You have POKES pokes for all of them: lift, shake or sniff a crate to learn a little of
// what's in it. Then it's an ordinary auction against three buyers: Ashcombe's knows metal, Varenne's knows
// what comes by sea, Quarrender's knows only averages. Whoever wins it gets what's inside bought back for its
// worth, so what you want is to pay less than that. Prices are in pennies.
//   the rules (BlindAuction.create / poke / next / bid) are pure and run in Node: node tools/auction_sim.js [games]
//   BlindAuction.play({purse, kid, pokes}) → Promise<{sum, won} | null>: `sum` is what you're up (or down).
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const LOTS = 4,
    POKES = 4,
    OPEN = 6, // the first bid
    KID_PURSE = 120; // a little explorer plays with counters
  // what's in the crates: [name, who'd know it, worth, lift, shake, sniff]
  const GOODS = [
    [
      'copper ingots',
      'metal',
      120,
      'Two of you can’t shift it.',
      'Nothing moves at all.',
      'Coins, and rain.'
    ],
    ['tin plates, dented', 'metal', 42, 'Heavy.', 'It clatters like a dropped kitchen.', 'Coins, and rain.'],
    ['horseshoe nails', 'metal', 30, 'Two of you can’t shift it.', 'It rattles.', 'Coins, and rain.'],
    ['a suit of dwarf mail', 'metal', 150, 'Heavy.', 'It clinks, softly, like a shy guest.', 'Oil.'],
    ['one church bell', 'metal', 96, 'Two of you can’t shift it.', 'BONG.', 'Coins, and rain.'],
    ['ship’s biscuit', 'sea', 8, 'Heavy.', 'It rattles.', 'Salt, and despair.'],
    ['pickled herring', 'sea', 36, 'Heavy.', 'It sloshes.', 'Salt, and despair.'],
    [
      'Varg amber',
      'sea',
      144,
      'About the weight of a cat.',
      'It clinks, softly, like a shy guest.',
      'Pine woods.'
    ],
    ['whale oil', 'sea', 84, 'Heavy.', 'It sloshes.', 'Oil.'],
    ['sealskins', 'sea', 72, 'About the weight of a cat.', 'Nothing moves at all.', 'Wet dog.'],
    ['Southland silk', 'cloth', 132, 'About the weight of a cat.', 'It rustles.', 'Spice.'],
    ['somebody’s winter underwear', 'cloth', 10, 'About the weight of a cat.', 'It rustles.', 'Wet dog.'],
    ['pepper', 'odd', 108, 'Heavy.', 'It hisses, like sand.', 'You sneeze eleven times.'],
    ['sand', 'odd', 3, 'Two of you can’t shift it.', 'It hisses, like sand.', 'Nothing whatever.'],
    ['a stuffed owl', 'odd', 26, 'You nearly throw it over your shoulder.', 'Something says “hoo”.', 'Dust.'],
    [
      'nothing at all',
      'odd',
      1,
      'You nearly throw it over your shoulder.',
      'Nothing moves at all.',
      'Nothing whatever.'
    ],
    ['peacock feathers', 'odd', 66, 'You nearly throw it over your shoulder.', 'It rustles.', 'Dust.'],
    [
      'clocks, all telling different times',
      'odd',
      90,
      'Heavy.',
      'It ticks. Everybody takes a step back.',
      'Oil.'
    ]
  ];
  const CLUES = { lift: 3, shake: 4, sniff: 5 };
  const MEAN = GOODS.reduce((a, g) => a + g[2], 0) / GOODS.length;
  // knows: what they value truly; nerve: how much of what they think it's worth they'll pay, from / to
  const BUYERS = [
    { id: 'ashcombe', name: 'Ashcombe’s buyer', knows: 'metal', nerve: [0.65, 0.92] },
    { id: 'varenne', name: 'Varenne’s buyer', knows: 'sea', nerve: [0.65, 0.92] },
    { id: 'quarrender', name: 'Quarrender’s buyer', knows: null, nerve: [0.45, 0.8] }
  ];
  const MARKS = [
    'an anchor',
    'a crown',
    'a hand',
    'a question mark',
    'a very small ship',
    'THIS WAY UP, upside down'
  ];

  function create(o = {}) {
    const rnd = o.rnd || Math.random,
      pool = GOODS.slice(),
      S = {
        kid: !!o.kid,
        purse: o.kid ? KID_PURSE : o.purse,
        start: 0,
        pokes: o.kid ? LOTS * 3 : o.pokes || POKES,
        i: 0,
        lots: [],
        rnd
      };
    S.start = S.purse;
    for (let n = 0; n < LOTS; n++) {
      const g = pool.splice(Math.floor(rnd() * pool.length), 1)[0],
        worth = Math.max(1, Math.round(g[2] * (0.88 + rnd() * 0.24)));
      S.lots.push({
        good: g,
        worth,
        mark: MARKS[(n + Math.floor(rnd() * MARKS.length)) % MARKS.length],
        seen: {},
        price: 0,
        lead: null,
        // what each buyer would go to: the truth if it's their trade, else a guess round the average
        limits: BUYERS.map(b => {
          const k = b.nerve[0] + rnd() * (b.nerve[1] - b.nerve[0]);
          return (b.knows === g[1] ? worth : MEAN * (0.35 + rnd() * 0.85)) * k * (o.kid ? 0.8 : 1);
        }),
        out: BUYERS.map(() => false),
        done: false
      });
    }
    return S;
  }
  const lot = S => S.lots[S.i];
  function poke(S, how) {
    const L = lot(S);
    if (!L || L.done || S.pokes < 1 || L.seen[how] || L.price) return null;
    S.pokes--;
    return (L.seen[how] = L.good[CLUES[how]]);
  }
  const step = p => (p < OPEN ? OPEN : p < 36 ? 6 : 12);
  const next = L => (L.price ? L.price + step(L.price) : OPEN);
  const canBid = S => !lot(S).done && lot(S).lead !== 'you' && next(lot(S)) <= S.purse;
  function you(S) {
    const L = lot(S);
    if (!canBid(S)) return false;
    L.price = next(L);
    L.lead = 'you';
    return true;
  }
  // the next buyer to speak: {b, bid} (or bid false: they drop out), or null when nobody's left to answer
  function answer(S) {
    const L = lot(S);
    if (L.done) return null;
    const open = BUYERS.map((b, i) => i).filter(i => !L.out[i] && L.lead !== i);
    if (!open.length) return null;
    const i = open[Math.floor(S.rnd() * open.length)];
    if (next(L) > L.limits[i]) {
      L.out[i] = true;
      return { b: i, bid: false };
    }
    L.price = next(L);
    L.lead = i;
    return { b: i, bid: true };
  }
  // sold: what was in it, and what it did to your purse
  function sell(S) {
    const L = lot(S);
    L.done = true;
    if (L.lead === 'you') S.purse += L.worth - L.price;
    return L;
  }
  const sum = S => S.purse - S.start;
  const Rules = { create, lot, poke, next, canBid, you, answer, sell, sum, GOODS, BUYERS, LOTS, POKES, MEAN };

  // ── the sale room ──
  function play(o = {}) {
    const dlg = Dialogue.book('gilden-houses');
    return new Promise(resolve => {
      const S = create(o),
        el = document.createElement('div'),
        say_ = p => (S.kid ? p + ' counters' : Money.say(p)),
        short = p => (S.kid ? String(p) : Money.short(p)),
        wait = ms => new Promise(r => setTimeout(r, ms * (play._fast || 1)));
      let gone = false,
        busy = false,
        passed = false;
      el.id = 'ba-screen';
      el.innerHTML = `<div class="ba-top"><b>Unclaimed Cargo</b><span id="ba-purse"></span>
        <button type="button" id="ba-help" aria-label="How it works">ⓘ</button>
        <button type="button" id="ba-x" aria-label="Leave">✕</button></div>
        <div class="ba-mid"><div class="ba-lots"></div><div class="ba-stage">
        <div class="ba-crate"><i></i><span></span></div><div class="ba-clues"></div></div>
        <div class="ba-buyers"></div></div>
        <div class="ba-foot"><div id="ba-say"></div><div class="ba-price"></div><div class="ba-btns"></div></div>`;
      document.body.appendChild(el);
      const $ = q => el.querySelector(q);
      const say = t => ($('#ba-say').textContent = t);
      function leave(r) {
        gone = true;
        el.remove();
        resolve(r);
      }
      function btns(list) {
        const box = $('.ba-btns');
        box.innerHTML = '';
        for (const [label, fn, off, cls] of list) {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.disabled = !!off;
          if (cls) b.className = cls;
          b.onclick = fn;
          box.appendChild(b);
        }
      }
      function draw(heads) {
        const L = lot(S);
        $('#ba-purse').textContent = (S.kid ? '' : 'Purse ') + say_(S.purse);
        $('.ba-lots').innerHTML = S.lots
          .map(
            (l, i) =>
              `<span class="${i === S.i ? 'ba-on' : ''}">Lot ${i + 1}${l.done && l.lead === 'you' ? (l.worth >= l.price ? ' ▲' : ' ▼') : ''}</span>`
          )
          .join('');
        $('.ba-crate').classList.toggle('ba-open', L.done);
        $('.ba-crate span').textContent = L.done ? L.good[0] : 'Lot ' + (S.i + 1);
        $('.ba-clues').innerHTML =
          `<p>A crate, marked with ${L.mark}.</p>` +
          Object.keys(CLUES)
            .filter(k => L.seen[k])
            .map(k => `<p><b>${k[0].toUpperCase() + k.slice(1)}:</b> ${L.seen[k]}</p>`)
            .join('');
        $('.ba-buyers').innerHTML = BUYERS.map(
          (b, i) =>
            `<div class="${L.lead === i ? 'ba-lead' : ''}${L.out[i] ? ' ba-out' : ''}"><img src="portraits/small/gd_${b.id}.jpg" alt=""><span>${b.name}</span><em>${heads && heads[i] ? heads[i] : L.lead === i ? short(L.price) : L.out[i] ? 'out' : ''}</em></div>`
        ).join('');
        $('.ba-price').textContent = L.price
          ? `${say_(L.price)}, ${L.lead === 'you' ? 'to you' : 'to ' + BUYERS[L.lead].name}`
          : '';
      }
      // before the bidding: poke it about
      function look() {
        const L = lot(S);
        passed = false;
        draw();
        say(
          S.kid
            ? 'Lift it, shake it, sniff it! Then bid if you like the sound of it.'
            : `Lot ${S.i + 1}. ${S.pokes} poke${S.pokes === 1 ? '' : 's'} left for the sitting.`
        );
        btns([
          ...Object.keys(CLUES).map(k => [
            k[0].toUpperCase() + k.slice(1),
            () => {
              poke(S, k);
              look();
            },
            S.pokes < 1 || L.seen[k]
          ]),
          ['Start the bidding', () => bidding(), false, 'ba-go']
        ]);
      }
      async function bidding() {
        if (busy) return;
        busy = true;
        btns([]);
        say('“What am I bid?”');
        await wait(500);
        // round the room till nobody will go on; you're asked whenever somebody else has it
        for (;;) {
          if (gone) return;
          const L = lot(S),
            a = answer(S);
          if (a) {
            draw(a.bid ? null : { [a.b]: 'shakes their head' });
            say(a.bid ? `${BUYERS[a.b].name}: ${say_(L.price)}.` : `${BUYERS[a.b].name} is out.`);
            await wait(a.bid ? 620 : 480);
            if (gone) return;
          }
          if (!passed && L.lead !== 'you' && (a ? a.bid : true)) {
            if (canBid(S)) {
              const go = await ask(L);
              if (gone) return;
              if (go) {
                you(S);
                draw();
                say(`You bid ${say_(L.price)}.`);
                await wait(420);
                continue;
              }
              passed = true;
            } else if (L.lead != null) passed = true;
          }
          if (!a) break;
        }
        await gavel();
        busy = false;
      }
      const ask = L =>
        new Promise(r => {
          btns([
            [`Bid ${short(next(L))}`, () => r(true), false, 'ba-go'],
            ['Let it go', () => r(false)]
          ]);
        }).then(v => (btns([]), v));
      async function gavel() {
        const L = sell(S);
        say(L.lead == null ? '“No takers? Well, let’s see what we’ve all missed.”' : '“Going. Going.” Bang.');
        await wait(800);
        if (gone) return;
        draw();
        const d = L.worth - L.price;
        say(
          `It’s ${L.good[0]}: worth ${say_(L.worth)}. ` +
            (L.lead === 'you'
              ? d >= 0
                ? `You’re up ${say_(d)}.`
                : `You’re down ${say_(-d)}.`
              : L.lead == null
                ? 'Nobody bid.'
                : L.price > L.worth
                  ? `${BUYERS[L.lead].name} looks at the ceiling.`
                  : `${BUYERS[L.lead].name} looks pleased.`)
        );
        btns([
          S.i + 1 < LOTS
            ? ['Next lot', () => ((S.i++, (busy = false)), look()), false, 'ba-go']
            : ['Settle up', () => leave({ sum: sum(S), won: sum(S) > 0 }), false, 'ba-go']
        ]);
      }
      $('#ba-x').onclick = () => {
        // walking out mid-sitting settles what's been sold
        leave(S.lots.some(l => l.done) || lot(S).price ? { sum: sum(S), won: false, left: true } : null);
      };
      $('#ba-help').onclick = () => {
        const old = $('.ba-rules');
        if (old) return old.remove();
        const d = document.createElement('div');
        d.className = 'ba-rules';
        d.innerHTML =
          dlg
            .list('auction.play-rules')
            .map(t => `<p>${t}</p>`)
            .join('') + '<button type="button">Back to the sale</button>';
        d.querySelector('button').onclick = () => d.remove();
        el.appendChild(d);
      };
      look();
      play._state = () => S;
    });
  }
  const api = Object.assign({ play }, Rules);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BlindAuction = api;
})(typeof window !== 'undefined' ? window : globalThis);
