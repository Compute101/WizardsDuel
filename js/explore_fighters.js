// Albra's named companion fighters (docs/companion-fighters-design.md): how each joins, and what's peculiar to them.
//   kazt    Kazt Zgiath, a wagon guard met under attack on the Ore Road (the road event `wagon`, js/explore_road.js)
//   ponn    Ponn'kupp'xogga on Gilden's quay: a fee, then a wage every dawn; unpaid, she stands and watches
//   iestyn  Iestyn Hebog, a Talon, at Elfhome once you've seen a year of the Moriquende out
//   my_badger  a King Badger you reared to Steady at Anvilmoot, kept (js/explore_badgers.js asks `badgerChoices`)
// Their fighters (HP, armour, ability) are in fighters.json (`perk`; PERKS in js/duel/fighters/perks.js); what they say walking with
// you is in js/explore_party.js and js/companion_talk.js like any companion's. State: quests.fighters.
(function () {
  'use strict';
  const dlg = Dialogue.book('fighters'); // the words: dialogue/fighters.md
  const T = 64;
  const FEE = Money.c(1), // Ponn's, to start
    WAGE = Money.s(2), // and every dawn after
    PRESENT_EVERY = 5, // Devoted, she gives this many days' wages back as a birthday present
    DEVOTED = 4;
  const ART = ['kazt', 'ponn', 'iestyn']; // the user's art once it's in (js/placeholders.js)
  const state = api => api.quest('fighters');
  const day = api => Math.floor((api.elapsed() - 360) / 1440); // a day turns at dawn
  const isFighter = k => ['kazt', 'ponn', 'iestyn', 'my_badger'].includes(k);
  const have = (api, k) => api.inParty(k);

  // ── their own art, in place of the stand-ins, wherever a fighter's figure is read ──
  function borrowArt(...tables) {
    if (!window.Placeholders) return;
    Placeholders.probe(ART).then(() => {
      for (const t of tables)
        for (const k of ART) {
          if (!t || !t[k]) continue;
          t[k].sprite = Placeholders.real(k) || t[k].sprite;
          t[k].face = Placeholders.realFace(k) || t[k].face;
        }
    });
  }

  // ── people standing about, before they join: Ponn on the quay, Iestyn by the Heart Tree ──
  const PEOPLE = {
    cf_ponn: { key: 'ponn', map: 'gilden', spawn: 'quay', dx: -4, dy: 0, title: "Ponn'kupp'xogga" },
    cf_iestyn: { key: 'iestyn', map: 'elfhome', spawn: 'centre', dx: 4, dy: 1, title: 'Iestyn Hebog' }
  };
  const knows = r => !!PEOPLE[r];
  const def = n => api_().fighterDef(PEOPLE[n.role].key) || {};
  let last = null;
  const api_ = () => last;
  const title = n => PEOPLE[n.role].title;
  const sprite = (n, api) => ((last = api), def(n).sprite);
  const face = (n, api) => ((last = api), def(n).face);
  const placeholder = n => !!(window.Placeholders && Placeholders.standing(PEOPLE[n.role].key));
  // has a year of the forest been seen out? (won, lost or fallen: he was watching)
  const yearDone = api => (api.quest('forest').years || 0) > 0 || !!api.quest('forest').best;
  function absent(n, api) {
    const P = PEOPLE[n.role];
    if (api.kid() || have(api, P.key)) return true;
    return P.key === 'iestyn' && !yearDone(api);
  }
  function onMap(api) {
    last = api;
    for (const [role, P] of Object.entries(PEOPLE)) {
      if (api.mapId() !== P.map || api.interior()) continue;
      const s = api.spawnAt(P.spawn);
      if (!s) continue;
      const f = api.freeSpot(Math.floor(s[0] / T) + P.dx, Math.floor(s[1] / T) + P.dy);
      api.addNpc({
        role,
        x: (f.tx + 0.5) * T,
        y: (f.ty + 0.7) * T,
        scale: (api.fighterDef(P.key) || {}).spriteHeight || 1
      });
    }
  }

  const join = (api, k, name, more) => {
    api.joinCompanion(Object.assign({ key: k, name, base: k, wizard: false, level: 0, wins: 0 }, more));
    api.deed('joined_' + k);
    api.save();
  };
  function talk(n, api) {
    last = api;
    return n.role === 'cf_ponn' ? ponnTalk(api) : iestynTalk(api);
  }

  // ── Ponn ──
  function ponnTalk(api) {
    const s = state(api),
      Q = PEOPLE.cf_ponn.title,
      fee = Money.say(FEE);
    const text = s.ponnMet ? dlg('ponn.back') : dlg('ponn.hello');
    s.ponnMet = true;
    api.dialog(Q, text, [
      {
        label: dlg('ponn.hire', { fee: Money.short(FEE), wage: Money.short(WAGE) }),
        disabled: api.purse() < FEE,
        fn: () => {
          api.addMoney(-FEE);
          join(api, 'ponn', 'Ponn', { paid: day(api) });
          api.dialog(Q, dlg('ponn.hired', { wage: Money.say(WAGE) }));
        }
      },
      {
        label: dlg('ponn.for-sale'),
        fn: () =>
          api.dialog(Q, dlg('ponn.honest', { fee }), [{ label: dlg('ponn.go-on'), fn: () => ponnTalk(api) }])
      },
      { label: dlg('ponn.no') }
    ]);
  }
  // she's with you and hasn't had today's wage: she stands and watches (fitAllies in js/explore/party/companions.js)
  const unpaid = al => al.key === 'ponn' && !!al.unpaid;
  // at dawn she takes her wage; if you can't cover it she says so once, and you can pay her later
  function wages(api) {
    const al = api.allies().find(a => a.key === 'ponn');
    if (!al) return;
    const d = day(api);
    if (al.paid == null) al.paid = d;
    if (al.paid >= d) return;
    if (api.purse() < WAGE) {
      if (!al.unpaid) api.toast(dlg('ponn.unpaid'));
      al.unpaid = true;
      al.paid = d;
      api.save();
      return;
    }
    pay(api, al, d);
    al.days = (al.days || 0) + 1;
    if (api.regard('ponn') >= DEVOTED && al.days % PRESENT_EVERY === 0) {
      api.addMoney(WAGE * PRESENT_EVERY);
      api.toast(dlg('ponn.birthday', { sum: Money.say(WAGE * PRESENT_EVERY) }));
    } else api.toast(dlg('ponn.takes-wage', { wage: Money.say(WAGE) }));
    api.save();
  }
  function pay(api, al, d) {
    api.addMoney(-WAGE);
    al.paid = d;
    delete al.unpaid;
  }

  // ── Iestyn ──
  function iestynTalk(api) {
    const Q = PEOPLE.cf_iestyn.title;
    api.dialog(Q, dlg('iestyn.notes'), [
      {
        label: dlg('iestyn.come'),
        fn: () => {
          join(api, 'iestyn', 'Iestyn');
          api.dialog(Q, dlg('iestyn.joins'));
        }
      },
      {
        label: dlg('iestyn.see-the-notes'),
        fn: () =>
          api.dialog(Q, dlg('iestyn.reads'), [{ label: dlg('iestyn.go-on'), fn: () => iestynTalk(api) }])
      },
      { label: dlg('iestyn.not-yet') }
    ]);
  }

  // ── Kazt: his wagon on the Ore Road ──
  // the chance a leg of the Ore Road finds it, till you've helped him (less once you've walked on by)
  const wagonDue = (region, kid, api) => {
    if (region !== 'ore' || kid || have(api, 'kazt')) return false;
    return Math.random() < (state(api).kaztPassed ? 0.3 : 0.6);
  };
  const WAGON_FOES = [
    { key: 'soldier', level: 0, name: 'Highwayman' },
    { key: 'halberdier', level: 0, name: 'Footpad' },
    { key: 'archer', level: 0, name: 'Footpad' }
  ];
  function wagon(api, ctx, cb) {
    const s = state(api),
      Q = dlg('kazt.title');
    const after = () => {
      const again = [
        {
          label: dlg('kazt.come-along'),
          fn: () => {
            join(api, 'kazt', 'Kazt');
            api.dialog(Q, dlg('kazt.joins'), [{ label: dlg('kazt.on'), fn: () => cb.done(0) }]);
          }
        },
        {
          label: dlg('kazt.another-day'),
          fn: () => {
            join(api, 'kazt', 'Kazt', { wait: true });
            api.dialog(Q, dlg('kazt.waits'), [{ label: dlg('kazt.on'), fn: () => cb.done(0) }]);
          }
        }
      ];
      api.dialog(Q, dlg('kazt.after'), again);
    };
    api.dialog(Q, s.kaztPassed ? dlg('kazt.wagon-again') : dlg('kazt.wagon'), [
      {
        label: dlg('kazt.help'),
        fn: () =>
          api.battle({
            foes: WAGON_FOES,
            allies: [{ key: 'kazt', name: 'Kazt Zgiath', level: 0 }],
            title: dlg('kazt.fight'),
            arena: ctx.arena,
            text: { win: dlg('kazt.win'), lose: dlg('kazt.lose') },
            onWin: after,
            onLose: () => cb.lost({ rob: false })
          })
      },
      {
        label: dlg('kazt.walk-on'),
        fn: () => {
          s.kaztPassed = true;
          api.save();
          cb.done(0);
        }
      }
    ]);
  }

  // ── your badger ──
  // Reared to Steady (js/badger_engine.js, S.reared), it can be kept for what the Badgermaster paid you for it.
  // One walks with you at a time; the others live at the pens with their wins remembered (`r.with`).
  const COATS = {
    Silversoot: ['grey', 'soot'],
    Bluesmoke: ['grey', 'smoke'],
    Greytinder: ['grey', 'tinder']
  };
  function coatFrom(r) {
    if (r.colour) return [r.colour, r.pattern];
    if (COATS[r.coat]) return COATS[r.coat]; // reared before their coat was kept with them
    const m = /(white|gold).*?(soot|smoke|tinder)/i.exec(r.coat || '');
    return m ? [m[1].toLowerCase(), m[2].toLowerCase()] : ['grey', 'smoke'];
  }
  const keepers = S => (S.reared || []).filter(r => r.grade === 'steady' && !r.away);
  const badgerOut = api => api.companion('my_badger');
  function keep(api, S, r, i) {
    const al = badgerOut(api),
      out = al && S.reared[al.bid];
    if (al) {
      if (out) out.with = { level: al.level, wins: al.wins };
      api.dropCompanion('my_badger');
    }
    const [colour, pattern] = coatFrom(r),
      B = window.BadgerEngine;
    if (!r.kept) api.addMoney(-Money.s(B.PAY.steady));
    r.kept = true;
    join(
      api,
      'my_badger',
      r.name,
      Object.assign(
        {
          bid: i,
          coat: { colour, pattern },
          fav: r.fav || B.FAV_BY_COAT[colour + '_' + pattern],
          sex: r.sex
        },
        r.with || {}
      )
    );
    artOf(badgerOut(api));
  }
  // what the Badgermaster offers (a menu of your Steady ones); `back` returns to her talk
  function badgerChoices(api, S, Q, back) {
    const list = keepers(S);
    if (!list.length) return [];
    const cost = Money.s(window.BadgerEngine.PAY.steady),
      al = badgerOut(api);
    return [
      {
        label: al ? dlg('badger.swap') : dlg('badger.keep-one'),
        fn: () =>
          api.dialog(
            Q,
            dlg('badger.which', { cost: Money.say(cost) }),
            list
              .filter(r => !al || S.reared.indexOf(r) !== al.bid)
              .slice(-6)
              .map(r => ({
                label: r.kept
                  ? dlg('badger.yours', { badger: r.name, coat: r.coat })
                  : dlg('badger.buy', { badger: r.name, coat: r.coat, cost: Money.short(cost) }),
                disabled: !r.kept && api.purse() < cost,
                fn: () => {
                  keep(api, S, r, S.reared.indexOf(r));
                  api.dialog(Q, dlg('badger.kept', { badger: r.name }));
                }
              }))
              .concat([{ label: dlg('badger.back'), fn: back }])
          )
      }
    ];
  }
  // your badger's own coat, painted as it was at the pens (js/explore_badgers.js); null till it's done
  const painted = {};
  function artOf(al) {
    if (!al || !al.coat) return null;
    const k = al.coat.colour + '_' + al.coat.pattern;
    if (painted[k] === undefined) {
      painted[k] = null;
      if (window.ExploreBadgers)
        ExploreBadgers._paint(al.coat.colour, al.coat.pattern, false, false)
          .then(a => (painted[k] = a))
          .catch(() => {});
    }
    return painted[k];
  }

  let t = 0;
  function tick(api, dt) {
    last = api;
    if ((t += dt) < 2) return;
    t = 0;
    wages(api);
  }
  // when you talk to one who's with you: Ponn's missed wage
  function allyChoices(al, api) {
    if (al.key !== 'ponn' || !al.unpaid) return [];
    return [
      {
        label: dlg('ponn.pay-now', { wage: Money.short(WAGE) }),
        disabled: api.purse() < WAGE,
        fn: () => {
          pay(api, al, day(api));
          api.save();
          api.dialog('Ponn', dlg('ponn.paid'));
        }
      }
    ];
  }
  const line = al => (unpaid(al) ? dlg('ponn.watching') : null);

  window.ExploreFighters = {
    knows,
    title,
    sprite,
    face,
    absent,
    talk,
    placeholder,
    onMap,
    tick,
    isFighter,
    unpaid,
    allyChoices,
    line,
    wagonDue,
    wagon,
    badgerChoices,
    artOf,
    borrowArt,
    FEE,
    WAGE
  };
})();
