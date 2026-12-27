// ═══════════════════════════════════════════════════════════════════════
// THESSALY'S QUEST: The Gilded Daughter (design and "As built": docs/gilden-design.md).
// Three acts, each gated by her growth (the user's call: not from the start):
// - Act I, The Razored Chapter: once she knows Siren's Song. The uncut Golden Ledger at the Guildhall (she sings
//   its Keeper to sleep), a paper from each great house's counting-room (by the door if they trust you, or a
//   break-in at two in the morning), Mag Thrush on the Gull Head crews, Vigdis (a duel, a deal, or Crake's
//   books), then the reveal at night: her father sank his own fleet.
// - Act II, The Pocketed Seal: once she knows Enthral. Ponder, a Gilden docker's son, is asleep by the Salt
//   Purse with the Vellacourt seal on a string; the three houses' bravos meet you on the Long Quay (a three-way
//   field battle); Pollock writes a fair copy of the charter (a crown and a week).
// - Act III, The Fourth Chair: once two great houses trust you. The Exchange at noon: the Gilded Return, the
//   Open Ledger (only if you told her the truth should come out) or the Fourth Chair. The first two rebuild
//   House Vellacourt as a fourth great house for good (js/explore_gilden.js), then Brask and Oddny want their
//   back wages.
// State: quests.gilden.thess. Hooked in by js/explore_gilden.js (talk, allyChoices, onMap, journal).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('thessaly'); // the words: dialogue/thessaly.md
  const C = () => window.ExploreGilden._core;
  const T = 64;
  const DAY = 1440;
  // where the quest's people stand on Gilden's map
  const SPOT = {
    clerk: [25.4 * T, 20.1 * T], // at the Guildhall's door, on Exchange Square
    ponder: [14.6 * T, 31.2 * T], // asleep by the Salt Purse's door
    ponderQuay: [21.5 * T, 38.3 * T] // where he blinks back in, down the Long Quay
  };
  const PAPERS = {
    quarrender: dlg('PAPERS.quarrender'),
    ashcombe: dlg('PAPERS.ashcombe'),
    varenne: dlg('PAPERS.varenne')
  };
  const COPY_DAYS = 7;
  const COPY_PRICE = Money.c(1);
  const PONDER_PRICE = Money.c(2);
  const PINT = 6; // pennies: a pint
  const RETURN_PAY = [Money.c(2), Money.c(2), Money.c(1)]; // the Gilded Return's instalments, a day apart
  const WAGES = Money.c(2);
  // a break-in's risk of raising the house, by choice
  const RISK = {
    song: 0.04,
    bribe: 0.15,
    knock: 0.3,
    wait: 0.08,
    veil: 0.12,
    lamp: 0.18,
    pick: 0.2,
    dispel: 0.1
  };

  function q(api) {
    const s = C().g(api);
    if (!s.thess) s.thess = { act: 0, papers: {} };
    if (!s.thess.papers) s.thess.papers = {};
    return s.thess;
  }
  const song = api => api.compKnows('thessaly', 'control');
  const enthral = api => api.compKnows('thessaly', 'enthral');
  const withHer = api => api.withYou('thessaly');
  const inGilden = api => api.mapId() === 'gilden';
  const isNight = api => {
    const c = api.clock();
    return c < 5 * 60 || c >= 21 * 60;
  };
  const GREAT = ['ashcombe', 'varenne', 'quarrender'];
  const allPapers = t => GREAT.every(h => t.papers[h]);
  const evidence = t => t.archive && allPapers(t) && t.thrush && t.vigdis;
  const trusted = (api, h) => C().tierOf(C().stand(api, h)) >= 3;
  const trustedCount = api => GREAT.filter(h => trusted(api, h)).length;
  const copyReady = (api, t) => t.copy === true || (t.copy && api.elapsed() >= t.copy.from + COPY_DAYS * DAY);
  const act3Ready = (api, t) => t.act === 2 && t.seal && t.brawl && t.copy === true && trustedCount(api) >= 2;
  const say = (api, who, text, ch) => api.dialog(who, text, ch || []);
  const TH = 'Thessaly';

  // ── her own choices, when you talk to her in your party ──
  function allyChoices(al, api) {
    if (!al || al.key !== 'thessaly') return [];
    const t = q(api),
      out = [];
    if (t.act === 0) {
      if (!song(api))
        out.push({
          label: dlg('allyChoices.your-house'),
          fn: () => say(api, TH, dlg('allyChoices.my-house-is-a-ledger'))
        });
      else out.push({ label: dlg('allyChoices.the-guildhall'), fn: () => openAct1(api) });
      return out;
    }
    if (t.act === 1) {
      if (!t.revealed) {
        if (evidence(t))
          out.push(
            inGilden(api) && isNight(api)
              ? { label: dlg('allyChoices.lay-out-the-papers'), fn: () => reveal(api) }
              : { label: dlg('allyChoices.lay-out-the-papers-in'), disabled: true }
          );
        else if (inGilden(api) && t.archive)
          GREAT.filter(h => !t.papers[h]).forEach(h =>
            out.push({
              label: dlg('allyChoices.break-into-s-counting-room', { short: C().HOUSES[h].short }),
              fn: () => breakIn(api, h)
            })
          );
        out.push({ label: dlg('allyChoices.what-we-still-need'), fn: () => say(api, TH, need(api)) });
        return out;
      }
      if (!enthral(api))
        out.push({
          label: dlg('allyChoices.the-seal'),
          fn: () => say(api, TH, dlg('allyChoices.papers-are-only-paper-a'))
        });
      else out.push({ label: dlg('allyChoices.the-seal'), fn: () => openAct2(api) });
      return out;
    }
    if (t.act === 2) {
      if (act3Ready(api, t))
        out.push(
          inGilden(api)
            ? { label: dlg('allyChoices.take-the-papers-to-the'), fn: () => exchange(api) }
            : { label: dlg('allyChoices.take-the-papers-to-the-2'), disabled: true }
        );
      out.push({ label: dlg('allyChoices.what-we-still-need'), fn: () => say(api, TH, need(api)) });
    }
    return out;
  }

  // what's left, in her words
  function need(api) {
    const t = q(api),
      left = [];
    if (t.act === 1) {
      if (!t.archive) left.push(dlg('need.the-uncut-golden-ledger-in'));
      GREAT.filter(h => !t.papers[h]).forEach(h =>
        left.push(
          dlg('need.s-paper-ask-or-we', {
            short: C().HOUSES[h].short,
            either: trusted(api, h)
              ? dlg('need.to-see-their-counting-room')
              : dlg('need.nicely-once-they-trust-you')
          })
        )
      );
      if (t.archive && !t.thrush) left.push(dlg('need.mag-thrush-at-the-fish'));
      if (t.thrush && !t.vigdis) left.push(dlg('need.the-sea-witch-vigdis-tidegrim'));
      if (evidence(t)) left.push(dlg('need.nothing-find-me-somewhere-quiet'));
    } else if (t.act === 2) {
      if (!t.seal) left.push(dlg('need.the-seal-the-boy-sleeps'));
      else if (!t.brawl) left.push(dlg('need.to-get-the-seal-home'));
      if (t.seal && t.copy !== true)
        left.push(
          t.copy
            ? copyReady(api, t)
              ? dlg('need.pollock-has-the-charter-copied')
              : dlg('need.pollocks-copy-of-the-charter')
            : dlg('need.a-fair-copy-of-our')
        );
      if (trustedCount(api) < 2) left.push(dlg('need.two-of-the-great-houses'));
      if (act3Ready(api, t)) left.push(dlg('need.nothing-the-exchange-at-noon'));
    }
    return '"' + (left.length ? left.join('" \n\n"') : dlg('need.nothing-for-now')) + '"';
  }

  // ── Act I ──
  function openAct1(api) {
    const t = q(api);
    say(api, TH, dlg('openAct1.thessaly-stops-in-the-street'), [
      {
        label: dlg('openAct1.lets-find-out-who-sank'),
        fn: () => {
          t.act = 1;
          api.save();
          api.toast(dlg('openAct1.thessalys-quest-find-out-which'));
          if (inGilden(api)) placePeople(api);
        }
      },
      { label: dlg('openAct1.not-yet') }
    ]);
  }

  function clerkTalk(n, api, base) {
    const t = q(api),
      title = dlg('clerkTalk.absalom-fenn-keeper-of-the');
    if (t.act !== 1 || t.archive) {
      say(api, title, dlg('clerkTalk.a-thin-old-man-on'));
      return true;
    }
    const ch = [];
    if (withHer(api))
      ch.push({
        label: dlg('clerkTalk.thessaly-sirens-song'),
        fn: () => {
          t.archive = true;
          api.save();
          say(api, dlg('clerkTalk.the-guildhall-archive'), dlg('clerkTalk.thessaly-sits-on-the-step'), [
            { label: dlg('clerkTalk.go-on') }
          ]);
        }
      });
    else ch.push({ label: dlg('clerkTalk.youd-need-thessaly-to-sing'), disabled: true });
    ch.push({ label: dlg('clerkTalk.leave-him-be') });
    say(api, title, dlg('clerkTalk.a-thin-old-man-on-2'), ch);
    return true;
  }

  // a house's head: by the door, if they trust you
  function headTalk(n, api, h, base) {
    const t = q(api);
    if (t.act !== 1 || !t.archive || t.papers[h]) return false;
    const H = C().HOUSES[h];
    const ch = [];
    if (trusted(api, h))
      ch.push({
        label: dlg('headTalk.ask-to-see-the-counting'),
        fn: () => {
          t.papers[h] = 'door';
          const missed = Math.random() < 0.5;
          if (missed) {
            const v = C().stand(api, h),
              tier = C().tierOf(v);
            C().g(api).st[h] = tier >= 4 ? 5 : 2; // down a tier
          }
          api.save();
          say(
            api,
            H.short + "'s Counting-Room",
            dlg('headTalk.they-show-you-up-as', {
              papers: PAPERS[h],
              either: missed
                ? '\n\n' +
                  dlg('headTalk.a-few-days-later-mag', { short: H.short, standLine: C().standLine(api, h) })
                : ''
            }),
            [{ label: dlg('headTalk.go-on') }]
          );
        }
      });
    else ch.push({ label: dlg('headTalk.their-counting-room-theyd-need'), disabled: true });
    ch.push({ label: dlg('headTalk.something-else'), fn: base });
    say(api, C().title(n, api), dlg('headTalk.you-could-ask-to-see', { short: H.short }), ch);
    return true;
  }

  // a break-in at two in the morning: three beats, each a choice with a risk of raising the house
  function breakIn(api, h) {
    const t = q(api),
      H = C().HOUSES[h];
    let risk = 0;
    const go = () => {
      if (!isNight(api) || api.clock() > 4 * 60) api.setClock(2 * 60);
      beat1();
    };
    const step = (r, next) => () => {
      risk = 1 - (1 - risk) * (1 - r);
      if (Math.random() < r) return caught();
      next();
    };
    const beat1 = () =>
      say(api, dlg('breakIn.house-2-a-m', { short: H.short }), dlg('breakIn.a-side-door-off-the'), [
        { label: dlg('breakIn.thessaly-sings-him-to-sleep'), fn: step(RISK.song, beat2) },
        {
          label: dlg('breakIn.bribe-him-5-shillings'),
          disabled: api.purse() < Money.s(5),
          fn: () => {
            api.addMoney(-Money.s(5));
            step(RISK.bribe, beat2)();
          }
        },
        { label: dlg('breakIn.brask-knocks-him-down'), fn: step(RISK.knock, beat2) }
      ]);
    const beat2 = () =>
      say(
        api,
        dlg('breakIn.house-the-back-stair', { short: H.short }),
        dlg('breakIn.up-the-servants-stair-somewhere'),
        [
          { label: dlg('breakIn.wait-in-the-linen-press'), fn: step(RISK.wait, beat3) },
          { label: dlg('breakIn.slip-past-him-under-the'), fn: step(RISK.veil, beat3) },
          { label: dlg('breakIn.oddny-shutters-the-lamp-and'), fn: step(RISK.lamp, beat3) }
        ]
      );
    const beat3 = () =>
      say(api, H.short + "'s Counting-Room", dlg('breakIn.green-lamps-turned-low-brass'), [
        { label: dlg('breakIn.brask-picks-it'), fn: step(RISK.pick, done) },
        { label: dlg('breakIn.unpick-its-ward-with-a'), fn: step(RISK.dispel, done) }
      ]);
    const done = () => {
      t.papers[h] = 'night';
      api.save();
      say(
        api,
        dlg('breakIn.out-through-the-mews'),
        dlg('breakIn.inside-thessaly-reads-it-by', { papers: PAPERS[h] }),
        [{ label: dlg('breakIn.go-on') }]
      );
    };
    const caught = () => {
      const s = C().g(api);
      s.st[h] = Math.min(s.st[h] || 0, -6); // Enemy: their bravos will come
      api.save();
      say(
        api,
        'Caught!',
        dlg('breakIn.a-shout-a-bell-doors', {
          short: H.short,
          colour: H.colour,
          standLine: C().standLine(api, h)
        }),
        [
          {
            label: dlg('breakIn.fight-your-way-out'),
            fn: () =>
              api.battle({
                title: H.short + "'s Guards!",
                foes: [
                  ...(api.chars[C().hireKey(h)] ? [{ key: C().hireKey(h), wizard: true }] : []),
                  { key: 'soldier', level: 2, name: H.short + ' Guard' },
                  { key: 'halberdier', level: 1, name: H.short + ' Guard' }
                ],
                text: {
                  win: dlg('breakIn.the-guards-break-you-go'),
                  lose: dlg('breakIn.they-take-the-paper-back')
                },
                onWin: () => {
                  t.papers[h] = 'fight';
                  api.save();
                  api.toast(dlg('breakIn.you-have-s-paper-they', { short: C().HOUSES[h].short }));
                },
                onLose: () => api.toast(dlg('breakIn.no-paper-will-be-watching', { short: H.short }))
              })
          }
        ]
      );
    };
    say(api, TH, dlg('breakIn.sleeps-at-two-everybody-sleeps', { short: H.short }), [
      { label: dlg('breakIn.tonight-then'), fn: go },
      { label: dlg('breakIn.not-tonight') }
    ]);
  }

  function fishwifeTalk(n, api, base) {
    const t = q(api);
    if (t.act !== 1 || !t.archive || t.thrush) return false;
    const tell = () => {
      t.thrush = true;
      api.save();
      say(api, C().title(n, api), dlg('fishwifeTalk.mag-thrush-wipes-her-knife'), [
        { label: dlg('fishwifeTalk.thank-you') }
      ]);
    };
    say(api, C().title(n, api), dlg('fishwifeTalk.the-night-of-the-vellacourt'), [
      {
        label: dlg('fishwifeTalk.a-shilling-for-her-memory'),
        disabled: api.purse() < Money.s(1),
        fn: () => {
          api.addMoney(-Money.s(1));
          tell();
        }
      },
      {
        label: dlg('fishwifeTalk.stand-her-a-pint-at', { PINT: Money.short(PINT) }),
        disabled: api.purse() < PINT,
        fn: () => {
          api.addMoney(-PINT);
          tell();
        }
      },
      { label: dlg('fishwifeTalk.something-else'), fn: base }
    ]);
    return true;
  }

  function vigdisTalk(n, api, base) {
    const t = q(api);
    if (t.act !== 1 || !t.thrush || t.vigdis) return false;
    const won = (C().narrows(api).won || 0) > 0;
    const end = how => {
      t.vigdis = how;
      api.save();
    };
    say(api, C().title(n, api), dlg('vigdisTalk.vigdis-tidegrim-hears-the-name'), [
      {
        label: dlg('vigdisTalk.earn-it-a-duel'),
        fn: () =>
          api.battle({
            screen: 'duel',
            title: 'Vigdis Tidegrim!',
            foes: [{ key: 'gd_magus_varenne', wizard: true }],
            text: {
              win: dlg('vigdisTalk.vigdis-sits-down-in-a'),
              lose: dlg('vigdisTalk.vigdis-leaves-you-coughing-up')
            },
            onWin: () => {
              end('duel');
              api.toast(dlg('vigdisTalk.vigdis-puts-her-word-on'));
            },
            onLose: () => api.toast(dlg('vigdisTalk.vigdis-wont-sign-for-a'))
          })
      },
      {
        label: dlg('vigdisTalk.a-deal-a-share-of'),
        fn: () => {
          end('deal');
          if (withHer(api)) api.regardBy('thessaly', -1);
          say(
            api,
            C().title(n, api),
            dlg('vigdisTalk.a-twentieth-of-whatever-she', {
              either: withHer(api) ? ' ' + dlg('vigdisTalk.thessaly-watches-her-do-it') : ''
            }),
            [{ label: dlg('vigdisTalk.go-on') }]
          );
        }
      },
      {
        label: dlg('vigdisTalk.crake-keeps-the-sea-tolls'),
        disabled: !won,
        fn: () => {
          end('crake');
          say(api, 'Captain Crake', dlg('vigdisTalk.crake-keeps-a-copy-of'), [
            { label: dlg('vigdisTalk.go-on') }
          ]);
        }
      },
      { label: dlg('vigdisTalk.something-else'), fn: base }
    ]);
    return true;
  }

  // the reveal, at night: she reads her father's hand
  function reveal(api) {
    const t = q(api);
    const answer = (how, d) => () => {
      t.revealed = how;
      if (how === 'truth') t.honest = true;
      if (d) api.regardBy('thessaly', d);
      api.compXp(100);
      api.save();
      say(
        api,
        TH,
        dlg('reveal.theres-one-more-thing-a', {
          x: {
            comfort: dlg('reveal.dont-she-steps-back-from'),
            leverage: dlg('reveal.a-long-silence-then-slowly'),
            truth: dlg('reveal.out-all-of-it-she')
          }[how]
        }),
        [{ label: dlg('reveal.go-on') }]
      );
    };
    say(api, dlg('reveal.the-chained-gate-at-night'), dlg('reveal.you-lay-the-papers-out'), [
      { label: dlg('reveal.put-a-hand-on-her'), fn: answer('comfort', -1) },
      { label: dlg('reveal.it-doesnt-matter-who-its'), fn: answer('leverage', 2) },
      { label: dlg('reveal.the-truth-should-come-out'), fn: answer('truth', 0) }
    ]);
  }

  // ── Act II ──
  function openAct2(api) {
    const t = q(api);
    const ponderMet = !!(api.quest('met') || {}).ponder;
    say(
      api,
      TH,
      dlg('openAct2.the-salvors-from-ferryhythe-raised', {
        either: ponderMet ? dlg('openAct2.she-looks-at-you-sidelong') : dlg('openAct2.his-name-is-ponder')
      }),
      [
        {
          label: dlg('openAct2.lets-get-your-seal'),
          fn: () => {
            t.act = 2;
            if (api.wizKey() === 'ponder') t.seal = 'self';
            api.save();
            if (t.seal === 'self')
              say(api, TH, dlg('openAct2.its-round-your-neck-isnt'), [
                { label: dlg('openAct2.hand-it-over'), fn: () => sealGot(api) }
              ]);
            else {
              api.toast(dlg('openAct2.thessalys-quest-get-the-vellacourt'));
              if (inGilden(api)) placePeople(api);
            }
          }
        },
        { label: dlg('openAct2.not-yet') }
      ]
    );
  }

  function ponderTalk(n, api, base) {
    const t = q(api),
      title = dlg('ponderTalk.ponder-home-from-wrenford');
    if (t.act !== 2 || t.seal) return false;
    if (withHer(api) && !t.hide) {
      api.moveNpc('gd_ponder', SPOT.ponderQuay[0], SPOT.ponderQuay[1]);
      say(api, title, dlg('ponderTalk.ponder-opens-one-eye-sees'), [
        {
          label: dlg('ponderTalk.keep-out-of-sight-thessaly'),
          fn: () => {
            t.hide = true;
            api.save();
            api.toast(dlg('ponderTalk.thessaly-keeps-out-of-sight'));
          }
        },
        { label: dlg('ponderTalk.leave-it') }
      ]);
      return true;
    }
    const met = !!(api.quest('met') || {}).ponder;
    const get = how => () => {
      t.seal = how;
      api.save();
      sealGot(api);
    };
    say(
      api,
      title,
      dlg('ponderTalk.a-rumpled-young-wizard-on', {
        either: met ? dlg('ponderTalk.oh-its-you-we-met') + ' ' : ''
      }),
      [
        {
          label: dlg('ponderTalk.ill-lend-you-my-finals'),
          disabled: !api.fullMagic(),
          fn: () =>
            say(api, title, dlg('ponderTalk.the-book-comes-off-his'), [
              { label: dlg('ponderTalk.take-the-seal'), fn: get('notes') }
            ])
        },
        {
          label: dlg('ponderTalk.sit-his-practice-paper-with'),
          fn: () => {
            api.passTime(180);
            say(api, title, dlg('ponderTalk.three-hours-on-a-coil'), [
              { label: dlg('ponderTalk.take-the-seal'), fn: get('paper') }
            ]);
          }
        },
        {
          label: dlg('ponderTalk.buy-it-back', { PONDER_PRICE: Money.short(PONDER_PRICE) }),
          disabled: api.purse() < PONDER_PRICE,
          fn: () => {
            api.addMoney(-PONDER_PRICE);
            say(api, title, dlg('ponderTalk.what-i-paid-and-seven'), [
              { label: dlg('ponderTalk.take-the-seal'), fn: get('buy') }
            ]);
          }
        },
        {
          label: dlg('ponderTalk.take-it-from-him'),
          fn: () =>
            api.battle({
              screen: 'duel',
              title: 'Ponder!',
              foes: [{ key: 'ponder', wizard: true }],
              text: {
                win: dlg('ponderTalk.ponder-flickers-back-into-sight'),
                lose: dlg('ponderTalk.ponder-vanishes-and-the-seal')
              },
              onWin: get('duel'),
              onLose: () => api.toast(dlg('ponderTalk.ponder-got-away-hell-be'))
            })
        },
        { label: dlg('ponderTalk.leave-him-be') }
      ]
    );
    return true;
  }

  // the seal is yours: word gets round, and the houses' bravos come for it on the Long Quay
  function sealGot(api) {
    const t = q(api);
    api.dropNpc('gd_ponder');
    api.compXp(60);
    api.save();
    api.toast(dlg('sealGot.you-have-the-vellacourt-seal'));
    if (inGilden(api)) setTimeout(() => brawl(api), 2500);
  }

  function brawl(api) {
    const t = q(api),
      H = C().HOUSES;
    if (t.brawl || !t.seal || !inGilden(api)) return;
    t.brawlAt = Date.now();
    say(api, dlg('brawl.the-long-quay'), dlg('brawl.its-mag-thrushs-fault-or'), [
      {
        label: dlg('brawl.hold-the-seal'),
        fn: () =>
          api.battle({
            title: 'Three Houses on the Long Quay!',
            foes: [
              { key: 'soldier', level: 1, name: H.ashcombe.short + ' Bravo', team: 'B' },
              { key: 'halberdier', level: 1, name: H.ashcombe.short + ' Bravo', team: 'B' },
              { key: 'soldier', level: 1, name: H.varenne.short + ' Bravo', team: 'C' },
              { key: 'archer', level: 1, name: H.varenne.short + ' Bravo', team: 'C' },
              { key: 'halberdier', level: 1, name: H.quarrender.short + ' Bravo', team: 'D' },
              { key: 'archer', level: 1, name: H.quarrender.short + ' Bravo', team: 'D' }
            ],
            text: {
              win: dlg('brawl.the-last-bravo-limps-off'),
              lose: dlg('brawl.you-come-round-in-the')
            },
            onWin: () => {
              t.brawl = true;
              api.addMoney(Money.s(12));
              api.compXp(60);
              api.save();
              api.toast(dlg('brawl.12-shillings-from-the-bravos'));
            },
            onLose: () => {
              const tk = Math.min(api.purse(), Money.s(10));
              api.addMoney(-tk);
              api.save();
              api.toast(dlg('brawl.the-bravos-took-theyll-try', { tk: Money.say(tk) }));
            }
          })
      }
    ]);
  }

  // Pollock's fair copy of the charter
  function charterTalk(n, api, base) {
    const t = q(api);
    if (t.act !== 2 || !t.seal || t.copy === true) return false;
    if (t.copy) {
      if (copyReady(api, t)) {
        t.copy = true;
        api.save();
        say(api, C().title(n, api), dlg('charterTalk.pollock-lays-a-long-parchment'), [
          { label: dlg('charterTalk.take-it') },
          { label: dlg('charterTalk.and-the-charters'), fn: base }
        ]);
      } else
        say(
          api,
          C().title(n, api),
          dlg('charterTalk.the-copy-a-week-i', {
            x: Math.max(1, Math.ceil((t.copy.from + COPY_DAYS * DAY - api.elapsed()) / DAY))
          }),
          [{ label: dlg('charterTalk.fine') }, { label: dlg('charterTalk.and-the-charters'), fn: base }]
        );
      return true;
    }
    say(api, C().title(n, api), dlg('charterTalk.pollock-sees-the-seal-round'), [
      {
        label: dlg('charterTalk.a-fair-copy-of-the', { COPY_PRICE: Money.short(COPY_PRICE) }),
        disabled: api.purse() < COPY_PRICE,
        fn: () => {
          api.addMoney(-COPY_PRICE);
          t.copy = { from: Math.round(api.elapsed()) };
          api.save();
          api.toast(dlg('charterTalk.pollock-will-have-the-charter'));
        }
      },
      { label: dlg('charterTalk.the-charters'), fn: base }
    ]);
    return true;
  }

  // ── Act III: the Exchange at noon ──
  function exchange(api) {
    const c = api.clock();
    if (c < 11 * 60 || c >= 14 * 60)
      return say(api, TH, dlg('exchange.the-heads-are-on-the'), [
        {
          label: dlg('exchange.wait-for-noon'),
          fn: () => {
            api.passTime((12 * 60 - c + DAY) % DAY);
            floor(api);
          }
        },
        { label: dlg('exchange.later') }
      ]);
    floor(api);
  }
  function floor(api) {
    const t = q(api);
    const ch = [
      {
        label: dlg('floor.the-gilded-return-each-house'),
        fn: () => ending(api, 'return')
      }
    ];
    if (t.honest)
      ch.push({
        label: dlg('floor.the-open-ledger-lay-all'),
        fn: () => ending(api, 'ledger')
      });
    ch.push(
      { label: dlg('floor.the-fourth-chair-sell-the'), fn: () => chairPick(api) },
      { label: dlg('floor.not-yet') }
    );
    say(api, dlg('floor.the-gilded-exchange-noon'), dlg('floor.the-noon-bell-the-floor'), ch);
  }
  function chairPick(api) {
    const H = C().HOUSES;
    say(
      api,
      dlg('chairPick.the-fourth-chair'),
      dlg('chairPick.sell-everything-to-one-house'),
      GREAT.map(h => ({ label: H[h].name, fn: () => ending(api, 'chair', h) })).concat([
        { label: dlg('chairPick.back'), fn: () => floor(api) }
      ])
    );
  }
  function ending(api, how, house) {
    const t = q(api),
      s = C().g(api),
      H = C().HOUSES;
    t.ending = how;
    t.act = 4;
    if (house) t.chairOf = house;
    let text;
    if (how === 'return') {
      api.regardBy('thessaly', 3);
      t.rebuilt = true;
      t.owed = RETURN_PAY.slice();
      t.payAt = api.elapsed() + DAY;
      text = dlg('ending.nobody-says-anything-on-the');
    } else if (how === 'ledger') {
      api.regardBy('thessaly', -3);
      t.rebuilt = true;
      t.share = true;
      GREAT.forEach(h => C().shift(api, h, -3));
      api.addMoney(Money.c(1));
      text = dlg('ending.you-read-it-all-out', { GREAT: GREAT.map(h => C().standLine(api, h)).join('\n') });
    } else {
      api.regardBy('thessaly', 1);
      GREAT.forEach(h => (s.st[h] = h === house ? Math.max(s.st[h] || 0, 8) : Math.min(s.st[h] || 0, -6)));
      api.addMoney(Money.c(2));
      text = dlg('ending.a-quiet-word-in-s', {
        h: H[house].name,
        mark: H[house].mark,
        short: H[house].short,
        GREAT: GREAT.map(h => C().standLine(api, h)).join('\n')
      });
    }
    api.deed('thessaly_' + how);
    api.compXp(150);
    C().syncHouses(s);
    api.save();
    say(
      api,
      how === 'chair'
        ? dlg('ending.the-fourth-chair')
        : how === 'ledger'
          ? dlg('ending.the-open-ledger')
          : dlg('ending.the-gilded-return'),
      text,
      [{ label: dlg('ending.go-on'), fn: () => (t.rebuilt ? wages(api) : ledgerBook(api)) }]
    );
  }
  // Brask and Oddny's back wages, at the rebuilding
  function wages(api) {
    const t = q(api);
    const done = (how, d, text) => () => {
      t.wages = how;
      if (d) api.regardBy('thessaly', d);
      api.save();
      say(api, 'Back Wages', text, [{ label: dlg('wages.go-on'), fn: () => ledgerBook(api) }]);
    };
    say(api, 'Back Wages', dlg('wages.before-the-gates-even-open'), [
      {
        label: dlg('wages.pay-them-yourself', { WAGES: Money.short(WAGES) }),
        disabled: api.purse() < WAGES,
        fn: () => {
          api.addMoney(-WAGES);
          done('you', -1, dlg('wages.you-count-it-into-their'))();
        }
      },
      {
        label: dlg('wages.make-thessaly-pay'),
        fn: done('her', 1, dlg('wages.thessaly-pays-them-to-the'))
      },
      {
        label: dlg('wages.let-it-ride'),
        fn: done('ride', 0, dlg('wages.next-month-says-thessaly-brask'))
      }
    ]);
  }
  // the uncut Golden Ledger: hers to keep, and the chapter's story to read
  function ledgerBook(api) {
    say(api, dlg('ledgerBook.the-uncut-golden-ledger'), dlg('ledgerBook.fenn-the-keeper-sends-the'), [
      { label: dlg('ledgerBook.close-the-book') }
    ]);
  }

  // ── a restored Vellacourt (the Gilded Return or the Open Ledger) ──
  function vellacourtNews(api) {
    const t = q(api),
      s = C().g(api);
    if (!t.rebuilt) return;
    // the Gilded Return's instalments, a day apart
    if (t.owed && t.owed.length && api.elapsed() >= (t.payAt || 0)) {
      const p = t.owed.shift();
      t.payAt = api.elapsed() + DAY;
      api.addMoney(p);
      api.toast(dlg('vellacourtNews.a-vellacourt-runner-brings-you', { p: Money.say(p) }));
      api.save();
    }
    // Vellacourt Favoured: the banner goes up, and she offers you a share
    if ((s.st.vellacourt || 0) >= 6 && !t.favoured) {
      t.favoured = true;
      api.save();
      say(
        api,
        dlg('vellacourtNews.the-vellacourt-banner'),
        dlg('vellacourtNews.a-gold-coin-on-a', {
          either: t.share
            ? dlg('vellacourtNews.your-share-stands-too-a')
            : dlg('vellacourtNews.so-a-share-a-shilling')
        }),
        [
          {
            label: dlg('vellacourtNews.accept'),
            fn: () => {
              t.share = true;
              api.save();
            }
          }
        ]
      );
    }
  }
  // after a Vellacourt charter: your share, and (the Open Ledger) she comes round after two
  function afterVellRun(api, pay) {
    const t = q(api);
    t.vellRuns = (t.vellRuns || 0) + 1;
    const out = [];
    if (t.share && (C().g(api).st.vellacourt || 0) >= 6) {
      const cut = Math.round(pay / 20);
      api.addMoney(cut);
      out.push(dlg('afterVellRun.your-share-of-the-run', { cut: Money.say(cut) }));
    }
    if (t.ending === 'ledger' && t.vellRuns >= 2 && !t.warmed) {
      t.warmed = true;
      const now = api.regard('thessaly');
      if (now < 2) api.regardBy('thessaly', 2 - now);
      out.push(dlg('afterVellRun.thessaly-meets-the-wagons-herself'));
    }
    return out.join(' ');
  }

  // ── on the map: the quest's people where they stand ──
  function placePeople(api) {
    const t = q(api);
    if (!inGilden(api)) return;
    if (t.act === 1 && !t.archive) api.addNpc({ role: 'gd_clerk', x: SPOT.clerk[0], y: SPOT.clerk[1] });
    else api.dropNpc('gd_clerk');
    if (t.act === 2 && !t.seal) api.addNpc({ role: 'gd_ponder', x: SPOT.ponder[0], y: SPOT.ponder[1] });
    else api.dropNpc('gd_ponder');
  }
  function onMap(api) {
    if (!inGilden(api)) return;
    const t = q(api);
    placePeople(api);
    vellacourtNews(api);
    // the seal's out but not yet safe: the bravos come again (not more often than an Enemy house's)
    if (t.act === 2 && t.seal && !t.brawl && (!t.brawlAt || Date.now() - t.brawlAt > C().CHARTER.bravoMs))
      setTimeout(() => brawl(api), 1800);
  }

  // talk hooks: true if the quest took the conversation
  function talk(n, api, base) {
    const t = q(api);
    if (!t.act) return false;
    switch (n.role) {
      case 'gd_clerk':
        return clerkTalk(n, api, base);
      case 'gd_ponder':
        return (
          ponderTalk(n, api, base) || (say(api, 'Ponder', dlg('talk.gd_ponder.go-away-im-revising')), true)
        );
      case 'gd_fishwife':
        return fishwifeTalk(n, api, base);
      case 'gd_varmagus':
        return vigdisTalk(n, api, base);
      case 'gd_charter':
        return charterTalk(n, api, base);
      case 'gd_ashcombe':
        return headTalk(n, api, 'ashcombe', base);
      case 'gd_varenne':
        return headTalk(n, api, 'varenne', base);
      case 'gd_quarrender':
        return headTalk(n, api, 'quarrender', base);
    }
    return false;
  }

  function journal(api) {
    const s = api.quest('gilden');
    const t = s && s.thess;
    if (!t || !t.act) return '';
    if (t.act === 1)
      return t.revealed
        ? dlg('journal.the-gilded-daughter-her-father', {
            either: api.compKnows('thessaly', 'enthral')
              ? dlg('journal.ask-thessaly')
              : dlg('journal.and-thessaly-needs-more-than')
          })
        : dlg('journal.the-gilded-daughter-find-out', {
            x: [
              t.archive ? 'the Ledger ✓' : 'the Ledger',
              ...GREAT.map(h => C().HOUSES[h].short + (t.papers[h] ? ' ✓' : '')),
              t.thrush ? 'Mag Thrush ✓' : 'Mag Thrush',
              t.vigdis ? 'Vigdis ✓' : 'Vigdis'
            ].join(', ')
          });
    if (t.act === 2)
      return dlg('journal.the-gilded-daughter', {
        either: !t.seal
          ? dlg('journal.get-the-seal-back-from')
          : !t.brawl
            ? dlg('journal.get-the-seal-home-past')
            : t.copy !== true
              ? dlg('journal.pollocks-copy-of-the-charter')
              : trustedCount(api) < 2
                ? dlg('journal.two-great-houses-must-trust')
                : dlg('journal.the-exchange-at-noon')
      });
    return dlg('journal.the-gilded-daughter-2', {
      x: {
        return: dlg('journal.the-gilded-return'),
        ledger: dlg('journal.the-open-ledger'),
        chair: dlg('journal.the-fourth-chair')
      }[t.ending],
      either: t.rebuilt ? ' ' + dlg('journal.house-vellacourt-stands-again') : ''
    });
  }

  window.ThessalyQuest = { talk, allyChoices, onMap, journal, afterVellRun, _q: q };
})();
