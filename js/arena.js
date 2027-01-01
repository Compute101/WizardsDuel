// ═══════════════════════════════════════════════════════════════════════
// THE ARENA (step 1: the test builder; step 2: the Pit, betting and the respect ladder, below). The Xangar fighting pit in the Mire (docs/arena-design.md).
// Build two sides from any roster wizard and any fighter (at a SURVIVAL_LEVELS level), then fight it
// yourself, watch the AI play it out on the battlescape (the pit's own battle map, bt_pit, through
// Explore.fightAway; the battle screen if that can't start), or simulate it silently N times (simMatchN).
// Every result goes into a ledger (localStorage wd-arena-ledger) per matchup.
// A live bout takes up to eight (the battle screen's fallback only four); to fight or watch, side A's first seat
// must be a wizard (it's your seat). Simulations take four at most, side B three (the duel engine's seats).
// Uses js/duel/modes/explore_battle.js: startExploreBattle (its onEnd brings you back here), exploreSeats, exploreFighterCfg,
// simMatchN, CHAR_DEFS, FIGHTER_DEFS, SURVIVAL_LEVELS. Styles: #arena-overlay in css/style.css.
// ═══════════════════════════════════════════════════════════════════════
const Arena = (() => {
  'use strict';
  const LEDGER_KEY = 'wd-arena-ledger-2',
    SETUP_KEY = 'wd-arena-setup',
    MAX_SEATS = 4,
    MAX_B = 3,
    MAX_LIVE = 8,
    MAX_SIDE_LIVE = 6;
  const PRESETS = [
    { name: 'Duel', A: [['eldrin']], B: [['mal']] },
    { name: 'Wizard v Xangar trio', A: [['durin']], B: [['xg_brawler'], ['xg_berserker'], ['xg_gladiator']] },
    { name: 'Two wizards v the Red Tusk', A: [['sylvara'], ['durin']], B: [['xg_champion', 1]] },
    { name: 'Wizards 2 v 2', A: [['frederick'], ['aurelia']], B: [['mordant'], ['skadi']] },
    {
      name: 'Wizard v Echo band',
      A: [['cinder']],
      B: [['echo_fire_strong'], ['echo_water_weak'], ['echo_earth_weak']]
    },
    {
      name: 'Stillmark v Tuskholds',
      A: [['hm_captain'], ['hm_warden']],
      B: [['tusk_warrior'], ['tusk_spear']]
    }
  ];
  let A = [],
    B = [],
    ai = 'normal',
    simN = 50,
    root = null,
    busy = false,
    watchTimer = null;

  const isWiz = k => typeof CHAR_DEFS !== 'undefined' && !!CHAR_DEFS[k] && !(FIGHTER_DEFS || {})[k];
  const defName = k => {
    const d = isWiz(k) ? CHAR_DEFS[k] : FIGHTER_DEFS[k];
    return d ? d.name : k;
  };
  const lvName = l => (l ? SURVIVAL_LEVELS[l].name + ' ' : '');
  const label = e => lvName(e.level) + defName(e.key);
  const sideLabel = S => S.map(label).join(' + ');
  const matchKey = (a = A, b = B, lv = ai) => sideLabel(a) + '  v  ' + sideLabel(b) + '  [' + lv + ']';
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function loadSetup() {
    try {
      const s = JSON.parse(localStorage.getItem(SETUP_KEY) || 'null');
      if (s && s.A && s.B) ({ A, B, ai = 'normal', simN = 50 } = s);
    } catch (e) {}
    if (!A.length) usePreset(0);
  }
  const saveSetup = () => localStorage.setItem(SETUP_KEY, JSON.stringify({ A, B, ai, simN }));
  function ledger() {
    try {
      return JSON.parse(localStorage.getItem(LEDGER_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }
  function note(kind, winner, rounds, key) {
    const L = ledger(),
      k = key || matchKey(),
      r = (L[k] = L[k] || { A: 0, B: 0, draw: 0, n: 0, rounds: 0, live: 0 });
    r[winner === 'A' || winner === 'B' ? winner : 'draw']++;
    r.n++;
    r.rounds += rounds || 0;
    if (kind === 'live') r.live++;
    r.t = Date.now();
    localStorage.setItem(LEDGER_KEY, JSON.stringify(L));
  }
  function usePreset(i) {
    const p = PRESETS[i];
    A = p.A.map(([key, level]) => ({ key, level: level || 0 }));
    B = p.B.map(([key, level]) => ({ key, level: level || 0 }));
  }

  // the seats for the engine: side A first (A[0] is "you"), then B, as exploreSeats lays them out
  function seats(human) {
    const toFoe = e => (isWiz(e.key) ? { key: e.key, wizard: true } : { key: e.key, level: e.level });
    const list = exploreSeats({
      wizKey: A[0].key,
      foes: B.map(toFoe),
      allies: A.slice(1).map(toFoe),
      human,
      carry: false
    });
    if (!isWiz(A[0].key)) list[0].cfg = exploreFighterCfg({ key: A[0].key, level: A[0].level });
    return list;
  }
  function problem(live) {
    if (!A.length || !B.length) return 'Each side needs someone.';
    if (live) {
      if (A.length + B.length > MAX_LIVE) return 'Eight fighters at most in a live bout.';
      if (A.length > MAX_SIDE_LIVE || B.length > MAX_SIDE_LIVE) return 'Six a side at most.';
    } else {
      if (A.length + B.length > MAX_SEATS) return 'Simulations take four fighters at most.';
      if (B.length > MAX_B) return 'Simulations take three on side B at most.';
    }
    if (live && !isWiz(A[0].key))
      return "Side A's first seat must be a wizard to fight or watch (it's your seat).";
    return null;
  }

  // ── fight it yourself, or watch the AI play your seat ──
  const toFoe = e => (isWiz(e.key) ? { key: e.key, wizard: true } : { key: e.key, level: e.level });
  // a live bout: on the pit's battle map (Explore.fightAway, the battlescape) when it can start, else on the
  // battle screen (four seats). sides {A, B} (A[0] a wizard), watch hands your seat to the AI
  function liveBout(sides, watch, text, onEnd, aiLevel, companions) {
    close();
    const aiWas = aiDifficulty;
    aiDifficulty = aiLevel || ai;
    let done = false;
    const finish = (won, rounds) => {
      if (done) return;
      done = true;
      stopWatch();
      aiDifficulty = aiWas;
      onEnd(won, rounds || 0);
      if (ctx) ctx.back();
      open(ctx ? { explore: ctx } : undefined);
    };
    const field =
      typeof Explore !== 'undefined' && Explore.fightAway
        ? Explore.fightAway({
            map: 'bt_pit',
            title: 'The Red Wallow',
            intro: 'The gong sounds. Move, then pick: the picks play out together.',
            wizKey: sides.A[0].key,
            foes: sides.B.map(toFoe),
            // fighters on your side can be led (a spelljack is, to start with: they're no use without a plan)
            allies: sides.A.slice(1).map(e =>
              isWiz(e.key) ? toFoe(e) : { ...toFoe(e), comp: true, lead: !watch && !!FIGHTER_DEFS[e.key].mav }
            ),
            spar: true,
            auto: !!watch,
            guest: !ctx,
            companions: !!(companions && ctx),
            text,
            onEnd: (won, low, allyHp, info) => finish(won, info && info.rounds)
          })
        : Promise.resolve(false);
    field.then(ok => {
      if (ok || done) return;
      if (companions) {
        done = true;
        aiDifficulty = aiWas;
        if (ctx) ctx.back();
        open(ctx ? { explore: ctx } : undefined);
        return flash("The pit's battle map wouldn't start, and a party bout can't be fought anywhere else.");
      }
      if (sides.A.length + sides.B.length > MAX_SEATS || sides.B.length > MAX_B) {
        done = true;
        aiDifficulty = aiWas;
        open(ctx ? { explore: ctx } : undefined);
        return flash("The pit's battle map wouldn't start, and the battle screen holds four at most.");
      }
      screenBout(sides, watch, text, finish);
    });
  }
  // the fallback: the battle screen, four seats
  function screenBout(sides, watch, text, finish) {
    if (ctx) ctx.leave();
    startExploreBattle({
      wizKey: sides.A[0].key,
      foes: sides.B.map(toFoe),
      allies: sides.A.slice(1).map(toFoe),
      spar: true,
      text,
      arena: 'arena',
      onEnd: won => finish(won, (gs && gs.round) || 0)
    });
    if (watch) {
      const me = seatSetup && seatSetup.find(s => s.who === 'p1');
      if (me) me.human = false;
      // answer any pick still waiting on the (now AI) seat, as tools/qa/battle.js does
      watchTimer = setInterval(() => {
        if (typeof gs === 'undefined' || !gs || gameEnded) return;
        if (gs.myTurn && gs.turnPlayer && !seatSetup.find(s => s.who === gs.turnPlayer).human) {
          const w = gs.turnPlayer;
          gs.myTurn = false;
          gs.pending[w] = aiChooseSync(w);
          promptNextPicker();
        }
      }, 400);
    }
  }
  function fight(watch) {
    const why = problem(true);
    if (why) return flash(why);
    saveSetup();
    const key = matchKey();
    liveBout(
      { A, B },
      watch,
      {
        winTitle: 'Side A wins',
        loseTitle: 'Side B wins',
        win: 'The pit roars. ' + sideLabel(A) + ' stand victorious.',
        lose: 'The pit roars. ' + sideLabel(B) + ' stand victorious.'
      },
      (won, rounds) => note('live', won ? 'A' : 'B', rounds, key)
    );
  }
  // one silent bout between sides {A, B}: 'A', 'B' or 'draw', and its rounds
  function simOnce(sides, aiLevel) {
    const list = exploreSeats({
      wizKey: sides.A[0].key,
      foes: sides.B.map(toFoe),
      allies: sides.A.slice(1).map(toFoe),
      human: false,
      carry: false
    });
    if (!isWiz(sides.A[0].key))
      list[0].cfg = exploreFighterCfg({ key: sides.A[0].key, level: sides.A[0].level });
    const r = simMatchN(list, aiLevel || ai);
    // a two-seat bout reports the winning seat (p1 / p2), a team bout the side
    const seat = /^p\d+$/.test(r.winner) ? list[+r.winner.slice(1) - 1] : null,
      win = seat ? seat.team : r.winner;
    return { w: win === 'A' || win === 'B' ? win : 'draw', rounds: r.rounds };
  }
  function stopWatch() {
    if (watchTimer) clearInterval(watchTimer);
    watchTimer = null;
  }

  // ── simulate silently, in chunks so the page stays alive ──
  function simulate() {
    const why = problem(false);
    if (why || busy) return why && flash(why);
    saveSetup();
    busy = true;
    const aiWas = aiDifficulty,
      tally = { A: 0, B: 0, draw: 0, rounds: 0 };
    let done = 0;
    const step = () => {
      try {
        for (let i = 0; i < 5 && done < simN; i++, done++) {
          const r = simOnce({ A, B }),
            w = r.w;
          tally[w]++;
          tally.rounds += r.rounds;
          note('sim', w, r.rounds);
        }
      } catch (e) {
        busy = false;
        aiDifficulty = aiWas;
        return flash('Simulation failed: ' + e.message);
      }
      flash('Simulating… ' + done + ' / ' + simN, true);
      if (done < simN) return setTimeout(step, 0);
      busy = false;
      aiDifficulty = aiWas;
      render();
      flash(
        `${simN} bouts: A ${pct(tally.A, simN)}, B ${pct(tally.B, simN)}, drawn ${tally.draw}, ` +
          `${(tally.rounds / simN).toFixed(1)} rounds`,
        true
      );
    };
    setTimeout(step, 0);
  }
  const pct = (x, n) => (n ? Math.round((100 * x) / n) + '%' : '–');

  // ═════════════════════════════════════════════════════════════════════
  // THE PIT (step 2: the minigame). Bet on other people's bouts with Yuxx'pukk, or climb the respect
  // ladder yourself up to the champion's warband. Mother Lagg'virr mends everyone after every bout, so
  // nothing carries (every bout is a spar). State in localStorage wd-arena-pit; money in pennies (Money).
  // ═════════════════════════════════════════════════════════════════════
  const PIT_KEY = 'wd-arena-pit',
    PIT_AI = 'normal',
    START_PURSE = 24, // two shillings
    STAKES = [3, 6, 12, 60, 240], // 3d, 6d, a shilling, five shillings, a crown
    CARD_SIZE = 3,
    ODDS_SIMS = 16, // bouts Yuxx'pukk runs in his head per matchup (the ledger's own bouts count too)
    HOUSE = 0.88, // what the book pays back of a fair price
    REFIGHT_RESPECT = 0.5, // a rung fought again earns half its respect, and no purse
    LOSS_RESPECT = 1,
    CHAMP_RESPECT = 12; // respect needed to call out the Red Tusk once the fifth rung is beaten
  // the respect ladder: rung, foes [key, level], the purse in shillings, respect, the Pit-Mother's call
  // Tuned with the AI on both sides, a lone wizard (12 of the roster, 6–8 bouts each a rung): about
  // 100 / 82 / 64 / 49 / 39 / 29% (December 2026). One or two Xangar at any level barely trouble a wizard;
  // the ladder gets hard when three come at once.
  const LADDER = [
    {
      name: 'First Blood',
      foes: [['xg_brawler', 0]],
      prize: 2,
      respect: 1,
      say: 'A grub wants to bleed? Good. Gorr there will oblige.'
    },
    {
      name: 'Two at Once',
      foes: [
        ['xg_brawler', 1],
        ['xg_gladiator', 2]
      ],
      prize: 3,
      respect: 2,
      say: 'One was easy. Now two who have lasted a season, and one of them has a reach on him.'
    },
    {
      name: "Berserker's Due",
      foes: [
        ['xg_berserker', 1],
        ['xg_brawler', 1]
      ],
      prize: 5,
      respect: 3,
      say: 'This one has bitten through a shield. Try not to be a shield. His brother holds his coat.'
    },
    {
      name: 'Three of the Wallow',
      foes: [
        ['xg_brawler', 0],
        ['xg_berserker', 0],
        ['xg_gladiator', 0]
      ],
      prize: 8,
      respect: 4,
      say: 'Three of mine, all hungry. The crowd likes a wizard who runs. Do not run.'
    },
    {
      name: "The Veterans' Ring",
      foes: [
        ['xg_brawler', 1],
        ['xg_berserker', 1],
        ['xg_gladiator', 1]
      ],
      prize: 12,
      respect: 5,
      say: 'These have stood in the sand a hundred times. They will not be surprised by you.'
    },
    {
      name: "The Red Tusk's Warband",
      foes: [
        ['xg_champion', 1],
        ['xg_brawler', 0],
        ['xg_gladiator', 0]
      ],
      prize: 40,
      respect: 8,
      champ: true,
      say: "Haxx'rikk'xarr has heard your name. He will come down himself, and bring his two."
    }
  ];
  const TIERS = [
    [0, 'Grub'],
    [3, 'Bloodied'],
    [7, 'Pit-Kin'],
    [12, 'Red-Handed'],
    [20, 'Sand-Sworn']
  ];
  const HEAL_LINES = [
    'Mother Lagg\'virr spits on her palms and lays them on you. The cuts close. "Next."',
    'Mother Lagg\'virr hums an old Xangar song and the bruises fade. "You bleed nicely."',
    'Mother Lagg\'virr sets your shoulder back with a crack. "Good as new. Better, maybe."',
    "Mother Lagg'virr presses moss and red ochre to the wounds. In a breath, they're gone."
  ];
  const BOOK_LINES = [
    'Yuxx\'pukk licks his pencil. "Coin on the wizard, or coin on the sand?"',
    'Yuxx\'pukk taps the slate. "Odds are odds. Tusks don\'t lie, and neither do I. Much."',
    'Yuxx\'pukk grins. "Bet small, cry small. Bet big, cry big."'
  ];
  let pit = null,
    tab = 'pit',
    pitBusy = false;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const money = p => (typeof Money !== 'undefined' ? Money.say(p) : p + 'd');
  const moneyShort = p => (typeof Money !== 'undefined' ? Money.short(p) : p + 'd');
  const shillings = n => (typeof Money !== 'undefined' ? Money.s(n) : n * 12);
  const tierOf = r => TIERS.filter(t => r >= t[0]).pop()[1];
  const rosterWiz = () =>
    Object.keys(CHAR_DEFS)
      .filter(k => isWiz(k) && !CHAR_DEFS[k].hidden && k !== 'hero')
      .sort((a, b) => defName(a).localeCompare(defName(b)));

  // In Explore (open({explore})) the Pit is played with your own wizard and Explore's purse, and its state is
  // kept in the save (quests.arena) instead of wd-arena-pit.
  let ctx = null;
  const purseGet = () => (ctx ? ctx.purse() : pit.purse);
  const purseAdd = n => (ctx ? ctx.addMoney(n) : (pit.purse += n));
  function pitLoad() {
    try {
      pit = ctx ? ctx.load() : JSON.parse(localStorage.getItem(PIT_KEY) || 'null');
    } catch (e) {
      pit = null;
    }
    if (!pit || pit.v !== 1)
      pit = {
        v: 1,
        wiz: 'eldrin',
        purse: START_PURSE,
        respect: 0,
        rung: 0, // the next rung to fight (LADDER.length once the champion is beaten)
        champ: false,
        card: null,
        day: 1,
        rec: { won: 0, lost: 0, betsWon: 0, betsLost: 0, paid: 0, staked: 0 },
        msg: ''
      };
    if (ctx) pit.wiz = ctx.wizKey();
    else if (!CHAR_DEFS[pit.wiz]) pit.wiz = rosterWiz()[0];
  }
  const pitSave = () => (ctx ? ctx.store(pit) : localStorage.setItem(PIT_KEY, JSON.stringify(pit)));

  // ── the bout card: three bouts between strangers, odds from the book ──
  // Bouts worth a bet: a lone wizard beats one or two Xangar nearly always (1.1× against 11×), so the book
  // only lists matchups the ladder's tuning found close (a lone wizard's share in the comments).
  const BOOK_BOUTS = [
    [
      ['xg_berserker', 2],
      ['xg_brawler', 2]
    ], // 64%
    [
      ['xg_berserker', 3],
      ['xg_brawler', 3]
    ], // 35%
    [
      ['xg_brawler', 0],
      ['xg_berserker', 0],
      ['xg_gladiator', 0]
    ], // 49%
    [
      ['xg_brawler', 0],
      ['xg_gladiator', 0],
      ['xg_gladiator', 0]
    ], // 65%
    [
      ['xg_brawler', 1],
      ['xg_berserker', 1],
      ['xg_gladiator', 1]
    ], // 39%
    [
      ['xg_champion', 1],
      ['xg_brawler', 0],
      ['xg_gladiator', 0]
    ] // 29%
  ];
  function randomBout() {
    const pool = rosterWiz().filter(k => k !== pit.wiz),
      wiz = pick(pool);
    if (Math.random() < 0.3) {
      let foe = pick(pool);
      while (foe === wiz) foe = pick(pool);
      return { A: [{ key: wiz, level: 0 }], B: [{ key: foe, level: 0 }] };
    }
    return { A: [{ key: wiz, level: 0 }], B: pick(BOOK_BOUTS).map(([key, level]) => ({ key, level })) };
  }
  // what the book thinks: side A's chance, from the ledger's bouts of this matchup plus fresh ones
  function priceBout(bt) {
    const key = matchKey(bt.A, bt.B, PIT_AI),
      L = ledger()[key];
    let a = L ? L.A + L.draw / 2 : 0,
      n = L ? L.n : 0;
    for (let i = n; i < ODDS_SIMS; i++) {
      const r = simOnce(bt, PIT_AI);
      note('sim', r.w, r.rounds, key);
      a += r.w === 'A' ? 1 : r.w === 'draw' ? 0.5 : 0;
      n++;
    }
    const pA = Math.min(0.92, Math.max(0.08, (a + 1) / (n + 2))); // a little doubt either way
    const pays = p => Math.max(1.1, Math.round((10 * HOUSE) / p) / 10);
    bt.odds = { A: pays(pA), B: pays(1 - pA) };
    bt.key = key;
  }
  function newCard() {
    if (pitBusy) return;
    pitBusy = true;
    const card = [];
    pit.msg = "Yuxx'pukk works the odds…";
    render();
    const step = () => {
      try {
        const bt = randomBout();
        priceBout(bt);
        card.push(bt);
      } catch (e) {
        pitBusy = false;
        pit.msg = 'The book went wrong: ' + e.message;
        return render();
      }
      if (card.length < CARD_SIZE) return setTimeout(step, 0);
      pitBusy = false;
      pit.card = card;
      pit.day++;
      pit.msg = pick(BOOK_LINES);
      pitSave();
      render();
    };
    setTimeout(step, 0);
  }
  function placeBet(i, side, stake) {
    const bt = pit.card && pit.card[i];
    if (!bt || bt.bet || bt.done) return;
    if (stake > purseGet()) return pitSay('Your purse is too light for that.');
    purseAdd(-stake);
    pit.rec.staked += stake;
    bt.bet = { side, stake };
    pitSay(`Yuxx'pukk chalks ${moneyShort(stake)} on ${sideLabel(bt[side])} at ${bt.odds[side]}×.`);
  }
  function settle(i, winner, rounds, live) {
    const bt = pit.card[i];
    bt.done = winner;
    if (!live) bt.rounds = rounds;
    const who = winner === 'draw' ? 'Nobody' : sideLabel(bt[winner]);
    let line =
      winner === 'draw' ? 'The bout runs out of time. ' : `${who} win${bt[winner].length > 1 ? '' : 's'}. `;
    if (bt.bet) {
      if (winner === 'draw') {
        purseAdd(bt.bet.stake);
        line += 'Your stake comes back.';
      } else if (bt.bet.side === winner) {
        const pay = Math.floor(bt.bet.stake * bt.odds[winner]);
        purseAdd(pay);
        pit.rec.betsWon++;
        pit.rec.paid += pay;
        line += `Yuxx'pukk counts out ${money(pay)}, grumbling.`;
      } else {
        pit.rec.betsLost++;
        line += "Yuxx'pukk sweeps your coin into his apron.";
      }
    }
    pitSay(line + ' ' + pick(HEAL_LINES));
  }
  function watchBet(i) {
    const bt = pit.card[i];
    if (!isWiz(bt.A[0].key)) return settleSim(i);
    liveBout(
      bt,
      true,
      {
        winTitle: sideLabel(bt.A) + ' win',
        loseTitle: sideLabel(bt.B) + ' win',
        win: 'The pit roars.',
        lose: 'The pit roars.'
      },
      (won, rounds) => {
        note('live', won ? 'A' : 'B', rounds, bt.key);
        tab = 'pit';
        settle(i, won ? 'A' : 'B', rounds, true);
      },
      PIT_AI
    );
  }
  function settleSim(i) {
    const bt = pit.card[i],
      r = simOnce(bt, PIT_AI);
    note('sim', r.w, r.rounds, bt.key);
    settle(i, r.w, r.rounds, false);
  }

  // ── the respect ladder ──
  // Your party (from Explore): the companions fit to fight. With the party, a rung sends more Xangar, copies of
  // its own fighters, strongest first (never the Red Tusk: there's one of him), so a party wins about as often as
  // a lone wizard would. How many more, by the number of companions: [rungs 1–4, rung 5, rung 6]. Measured on
  // the battlescape with node tools/qa/strength.js, 6–8 bouts a cell (docs/arena-design.md has them).
  const PARTY_EXTRA = [
    [0, 0, 0],
    [1, 1, 1],
    [2, 2, 2],
    [5, 4, 4],
    [6, 7, 7],
    [8, 9, 11]
  ];
  const partyNames = () => (ctx && ctx.party ? ctx.party() : []);
  const withParty = () => !!(pit.party && partyNames().length);
  function rungFoes(R, r, comps) {
    const foes = R.foes.slice(),
      pool = R.foes.filter(f => f[0] !== 'xg_champion').sort((a, b) => b[1] - a[1]), // there's only one Red Tusk
      c = Math.min(comps != null ? comps : withParty() ? partyNames().length : 0, PARTY_EXTRA.length - 1),
      n = PARTY_EXTRA[c][Math.max(0, r - 3)];
    for (let i = 0; i < n; i++) foes.push(pool[i % pool.length]);
    return foes;
  }
  function canFight(r) {
    const R = LADDER[r];
    if (!R) return 'There is no such bout.';
    if (r > pit.rung) return 'Beat the bout before it first.';
    if (R.champ && pit.respect < CHAMP_RESPECT && !pit.champ)
      return `The Red Tusk won't come down for anyone under ${CHAMP_RESPECT} respect (you have ${pit.respect}).`;
    return null;
  }
  function fightRung(r, watch) {
    const why = canFight(r);
    if (why) return pitSay(why);
    const R = LADDER[r],
      first = r === pit.rung;
    const sides = {
      A: [{ key: pit.wiz, level: 0 }],
      B: rungFoes(R, r).map(([key, level]) => ({ key, level }))
    };
    const party = withParty(),
      key = matchKey(sides.A, sides.B, PIT_AI) + (party ? ' +party ' + partyNames().length : '');
    liveBout(
      sides,
      watch,
      {
        winTitle: R.champ ? 'The Red Tusk falls!' : 'Victory in the pit',
        loseTitle: 'Beaten in the sand',
        win: R.champ ? 'The whole Wallow howls your name.' : 'The crowd stamps and roars.',
        lose: 'The crowd jeers, then cheers you anyway: you stood up.'
      },
      (won, rounds) => {
        note('live', won ? 'A' : 'B', rounds, key);
        tab = 'pit';
        rungResult(r, won, first);
      },
      PIT_AI,
      party
    );
  }
  function rungResult(r, won, first) {
    const R = LADDER[r];
    let line;
    if (won) {
      pit.rec.won++;
      const gain = first ? R.respect : Math.ceil(R.respect * REFIGHT_RESPECT);
      pit.respect += gain;
      if (first) {
        purseAdd(shillings(R.prize));
        pit.rung = r + 1;
        line = `You win ${R.name}: +${gain} respect and ${money(shillings(R.prize))} from the Pit-Mother.`;
      } else line = `You win ${R.name} again: +${gain} respect.`;
      if (R.champ && !pit.champ) {
        pit.champ = true;
        line +=
          " Haxx'rikk'xarr gets up from the sand, laughing, and grips your arm. \"No one has put me down in " +
          'nine winters. When you walk out of the Mire, I walk with you."' +
          (ctx ? " (Find him by the Champion's Gate to take him with you.)" : '');
      }
    } else {
      pit.rec.lost++;
      pit.respect = Math.max(0, pit.respect - LOSS_RESPECT);
      line = `You lose ${R.name}${LOSS_RESPECT ? ': −' + LOSS_RESPECT + ' respect' : ''}.`;
    }
    pitSay(line + ' ' + pick(HEAL_LINES));
  }
  function pitSay(m) {
    pit.msg = m;
    pitSave();
    render();
  }

  // ── the Pit's screen ──
  function boutHtml(bt, i) {
    const side = s =>
      `<b>${esc(sideLabel(bt[s]))}</b> <span class="ar-odds">pays ${bt.odds[s]}×</span>` +
      (bt.bet && bt.bet.side === s ? ` <span class="ar-bet">your ${moneyShort(bt.bet.stake)}</span>` : '');
    let act;
    if (bt.done)
      act = `<span class="ar-done">${bt.done === 'draw' ? 'Drawn' : esc(sideLabel(bt[bt.done])) + ' won'}</span>`;
    else if (!bt.bet)
      act =
        ['A', 'B']
          .map(
            s =>
              `<span class="ar-stakes">On ${s}: ${STAKES.map(
                p =>
                  `<button data-bet="${i}:${s}:${p}"${p > purseGet() ? ' disabled' : ''}>${moneyShort(p)}</button>`
              ).join('')}</span>`
          )
          .join('') +
        `<button data-watchbet="${i}">👁 Watch</button><button data-settle="${i}">⚡ Settle</button>`;
    else
      act = `<button class="ar-go" data-watchbet="${i}">👁 Watch</button><button data-settle="${i}">⚡ Settle</button>`;
    return `<div class="ar-bout"><div>${side('A')} <span class="ar-vs2">v</span> ${side('B')}</div><div class="ar-bact">${act}</div></div>`;
  }
  function ladderHtml() {
    return LADDER.map((R, r) => {
      const beaten = r < pit.rung,
        why = canFight(r);
      const foes = rungFoes(R, r)
        .map(([k, l]) => label({ key: k, level: l }))
        .join(', ');
      const btn = why
        ? `<span class="ar-locked">🔒</span>`
        : `<button class="ar-go" data-rung="${r}">${beaten ? 'Again' : '⚔ Fight'}</button>` +
          `<button data-rungwatch="${r}" title="Let the AI fight it for you">👁</button>`;
      return (
        `<div class="ar-rung${beaten ? ' won' : ''}${r === pit.rung ? ' next' : ''}"><div><b>${r + 1}. ${esc(R.name)}</b>` +
        `${beaten ? ' ✓' : ''}<br><small>${esc(foes)} · ${money(shillings(R.prize))}, ${R.respect} respect</small>` +
        `${r === pit.rung ? `<br><i>"${esc(R.say)}"</i>` : ''}</div><div class="ar-bact">${btn}</div></div>`
      );
    }).join('');
  }
  function pitHtml() {
    const wiz = rosterWiz()
      .map(k => `<option value="${k}"${k === pit.wiz ? ' selected' : ''}>${esc(defName(k))}</option>`)
      .join('');
    return (
      `<div class="ar-pitbar">${ctx ? `<span>${esc(defName(pit.wiz))}</span>` : `<label>Your wizard <select data-pitwiz>${wiz}</select></label>`}` +
      `<span>Purse <b>${typeof Money !== 'undefined' ? Money.html(purseGet()) : purseGet() + 'd'}</b></span>` +
      `<span>Respect <b>${pit.respect}</b> · ${tierOf(pit.respect)}${pit.champ ? ' · 🐗 Tusk-Friend' : ''}</span>` +
      (partyNames().length
        ? `<button data-pitparty title="${esc(partyNames().join(', '))}">${withParty() ? '👥 With the party (' + partyNames().length + ')' : '🧍 Alone'}</button>`
        : '') +
      `</div>` +
      `<div class="ar-msg ok" id="ar-pitmsg">${esc(pit.msg || '')}</div>` +
      `<div class="ar-cols"><div class="ar-col"><h3><img class="ar-npc" src="portraits/small/xg_pitboss.jpg" alt="">The respect ladder <small>Tugg'rurr the Pit-Mother</small></h3>` +
      `${ladderHtml()}</div>` +
      (ctx && ctx.kid ? '</div>' : bookHtml()) +
      (ctx ? '' : `<p class="ar-rec"><button data-pitreset>Start afresh</button></p>`)
    );
  }
  // Yuxx'pukk's book (not for a little explorer)
  function bookHtml() {
    const rec = pit.rec;
    return (
      `<div class="ar-col"><h3><img class="ar-npc" src="portraits/small/xg_bookie.jpg" alt="">The book <small>Yuxx'pukk · day ${pit.day}</small></h3>` +
      (pit.card ? pit.card.map(boutHtml).join('') : '<p class="ar-empty">No bouts on the slate.</p>') +
      `<button class="ar-go" data-newcard${pitBusy ? ' disabled' : ''}>${pit.card ? 'Next card' : 'See the card'}</button>` +
      `<p class="ar-rec">Bouts ${rec.won} won, ${rec.lost} lost · bets ${rec.betsWon} won, ${rec.betsLost} lost · ` +
      `staked ${moneyShort(rec.staked)}, paid ${moneyShort(rec.paid)}</p></div></div>`
    );
  }
  let resetArmed = false;
  function pitClick(d, b) {
    if (d.bet) {
      const [i, s, p] = d.bet.split(':');
      return placeBet(+i, s, +p);
    }
    if (d.watchbet != null) return watchBet(+d.watchbet);
    if (d.settle != null) return settleSim(+d.settle);
    if ('newcard' in d) {
      if (pit.card && pit.card.some(bt => bt.bet && !bt.done))
        return pitSay('Settle your bets before the next card.');
      return newCard();
    }
    if ('pitparty' in d) {
      pit.party = !pit.party;
      return pitSay(
        pit.party
          ? "Your friends step into the ring with you. Tugg'rurr sends one more of hers for each of them."
          : 'You go in alone.'
      );
    }
    if (d.rung != null) return fightRung(+d.rung, false);
    if (d.rungwatch != null) return fightRung(+d.rungwatch, true);
    if ('pitreset' in d) {
      if (!resetArmed) {
        resetArmed = true;
        b.textContent = 'Tap again: lose purse and respect';
        return true;
      }
      resetArmed = false;
      localStorage.removeItem(PIT_KEY);
      pitLoad();
      return render();
    }
    return false;
  }

  // ── the screen ──
  function options(sel) {
    const wiz = Object.keys(CHAR_DEFS)
      .filter(isWiz)
      .sort((a, b) => defName(a).localeCompare(defName(b)));
    const fig = Object.keys(FIGHTER_DEFS).sort((a, b) => {
      const pa = FIGHTER_DEFS[a].pit ? 0 : 1,
        pb = FIGHTER_DEFS[b].pit ? 0 : 1;
      return pa - pb || defName(a).localeCompare(defName(b));
    });
    const o = k => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(defName(k))}</option>`;
    return (
      `<option value="">＋ Add…</option><optgroup label="Wizards">${wiz.map(o).join('')}</optgroup>` +
      `<optgroup label="Fighters (Xangar first)">${fig.map(o).join('')}</optgroup>`
    );
  }
  function sideHtml(name, S) {
    const rows = S.map((e, i) => {
      const lv = isWiz(e.key)
        ? '<span class="ar-wiz">wizard</span>'
        : `<select data-lv="${name}:${i}">${SURVIVAL_LEVELS.map(
            (l, j) =>
              `<option value="${j}"${j === e.level ? ' selected' : ''}>${l.name || 'Recruit'}</option>`
          ).join('')}</select>`;
      const face =
        (isWiz(e.key) ? CHAR_DEFS[e.key] : FIGHTER_DEFS[e.key]).face || `portraits/small/${e.key}.jpg`;
      return (
        `<div class="ar-row"><img src="${esc(face)}" alt="" onerror="this.style.visibility='hidden'">` +
        `<span class="ar-nm">${esc(defName(e.key))}</span>${lv}<button data-del="${name}:${i}">✕</button></div>`
      );
    }).join('');
    return (
      `<div class="ar-side"><h3>Side ${name}${name === 'A' ? ' <small>(first seat is you)</small>' : ''}</h3>${rows}` +
      `<select data-add="${name}">${options('')}</select></div>`
    );
  }
  function ledgerHtml() {
    const L = ledger(),
      keys = Object.keys(L).sort((a, b) => (L[b].t || 0) - (L[a].t || 0));
    if (!keys.length) return '<p class="ar-empty">No bouts yet.</p>';
    return (
      '<table><tr><th>Matchup</th><th>Bouts</th><th>A</th><th>B</th><th>Drawn</th><th>Rounds</th></tr>' +
      keys
        .slice(0, 30)
        .map(k => {
          const r = L[k];
          return (
            `<tr${k === matchKey() ? ' class="ar-now"' : ''}><td>${esc(k)}</td><td>${r.n}${r.live ? ' (' + r.live + ' live)' : ''}</td>` +
            `<td>${pct(r.A, r.n)}</td><td>${pct(r.B, r.n)}</td><td>${r.draw}</td><td>${(r.rounds / r.n).toFixed(1)}</td></tr>`
          );
        })
        .join('') +
      '</table>'
    );
  }
  function testHtml() {
    return (
      `<div class="ar-presets">${PRESETS.map((p, i) => `<button data-preset="${i}">${esc(p.name)}</button>`).join('')}</div>` +
      `<div class="ar-sides">${sideHtml('A', A)}<div class="ar-vs">VS</div>${sideHtml('B', B)}</div>` +
      `<div class="ar-ctl"><label>AI <select data-ai><option value="normal"${ai === 'normal' ? ' selected' : ''}>Normal</option>` +
      `<option value="easy"${ai === 'easy' ? ' selected' : ''}>Easy</option></select></label>` +
      `<button class="ar-go" data-fight>⚔ Fight</button><button class="ar-go" data-watch>👁 Watch</button>` +
      `<label>Bouts <input type="number" min="1" max="1000" value="${simN}" data-n></label>` +
      `<button class="ar-go" data-sim>📊 Simulate</button></div>` +
      `<div class="ar-msg" id="ar-msg"></div>` +
      `<div class="ar-ledger"><h3>Ledger <button data-clear>Clear</button></h3>${ledgerHtml()}</div>`
    );
  }
  function render() {
    if (!root) return;
    const t = (id, txt) =>
      `<button class="ar-tab${tab === id ? ' on' : ''}" data-tab="${id}">${txt}</button>`;
    root.innerHTML =
      `<div class="ar-box"><div class="ar-top"><h2>⚔ The Arena <small>the Xangar pit in the Mire</small></h2>` +
      `<button class="ar-x" data-close>✕</button></div>` +
      (ctx ? '' : `<div class="ar-tabs">${t('pit', '🪓 The Pit')}${t('test', '🧪 Test bouts')}</div>`) +
      (tab === 'pit' ? pitHtml() : testHtml()) +
      `</div>`;
  }
  let clearArmed = false;
  function flash(msg, keep) {
    const m = root && root.querySelector('#ar-msg');
    if (m) {
      m.textContent = msg;
      m.classList.toggle('ok', !!keep);
    }
  }
  function onClick(ev) {
    const b = ev.target.closest('button');
    if (!b || busy || pitBusy) return;
    const d = b.dataset;
    if ('close' in d) return shut();
    if (d.tab) {
      tab = d.tab;
      return render();
    }
    if (tab === 'pit') return pitClick(d, b);
    if (d.preset != null) usePreset(+d.preset);
    else if (d.del) {
      const [s, i] = d.del.split(':');
      (s === 'A' ? A : B).splice(+i, 1);
    } else if ('fight' in d) return fight(false);
    else if ('watch' in d) return fight(true);
    else if ('sim' in d) return simulate();
    else if ('clear' in d) {
      if (!clearArmed) {
        clearArmed = true;
        b.textContent = 'Tap again to clear';
        return;
      }
      localStorage.removeItem(LEDGER_KEY);
    }
    clearArmed = false;
    saveSetup();
    render();
  }
  function onChange(ev) {
    const t = ev.target,
      d = t.dataset;
    if ('pitwiz' in d) {
      pit.wiz = t.value;
      return pitSay(defName(t.value) + ' steps up to the sand.');
    }
    if (d.add != null && t.value) {
      const S = d.add === 'A' ? A : B;
      S.push({ key: t.value, level: 0 });
      const why = problem(false);
      if (why) S.pop();
      render();
      if (why) flash(why);
    } else if (d.lv) {
      const [s, i] = d.lv.split(':');
      (s === 'A' ? A : B)[+i].level = +t.value;
      render();
    } else if ('ai' in d) {
      ai = t.value;
      render();
    } else if ('n' in d) simN = Math.max(1, Math.min(1000, Math.round(+t.value) || 50));
    saveSetup();
  }
  function open(o) {
    if (typeof CHAR_DEFS === 'undefined' || !Object.keys(FIGHTER_DEFS || {}).length)
      return setTimeout(() => open(o), 300); // characters and fighters still loading
    ctx = (o && o.explore) || null;
    if (ctx) tab = 'pit';
    if (!root) {
      root = document.createElement('div');
      root.id = 'arena-overlay';
      root.addEventListener('click', onClick);
      root.addEventListener('change', onChange);
      document.body.appendChild(root);
    }
    loadSetup();
    pitLoad();
    root.classList.add('on');
    render();
  }
  function close() {
    if (root) root.classList.remove('on');
  }
  // the ✕ button: in Explore, back to the pit's sand
  function shut() {
    close();
    if (ctx && ctx.closed) ctx.closed();
  }
  window.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('btn-arena');
    if (b) b.addEventListener('click', () => open());
  });
  return {
    open,
    close,
    _seats: seats,
    _simulate: simulate,
    _setup: s => (s && ({ A, B } = s), { A, B }),
    _ladder: () => LADDER,
    _rungFoes: (r, comps) => rungFoes(LADDER[r], r, comps), // tools/qa/strength.js
    _pit: () => pit,
    _rungResult: rungResult,
    _settle: settleSim,
    _newCard: newCard
  };
})();
if (typeof window !== 'undefined') window.Arena = Arena;
