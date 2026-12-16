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
    quarrender:
      'the insurance policy: the fleet, insured three weeks before the night of the ships for twice its worth',
    ashcombe: "the clerk's report on that policy, with a note in the margin: 'sent on to Varenne, as agreed'",
    varenne:
      "a receipt in a Varg hand: two payments for one night's work off Gull Head, the larger from Gaspard Varenne, the smaller from a name that's been blotted out"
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
          label: '📜 Your house',
          fn: () =>
            say(
              api,
              TH,
              '"My house is a ledger with a page cut out. One day I\'ll read the page." She looks at her hands. "When I can make a clerk forget his own name, wizard, we\'ll talk about the Guildhall. Not before."'
            )
        });
      else out.push({ label: '📜 The Guildhall', fn: () => openAct1(api) });
      return out;
    }
    if (t.act === 1) {
      if (!t.revealed) {
        if (evidence(t))
          out.push(
            inGilden(api) && isNight(api)
              ? { label: '📜 Lay out the papers', fn: () => reveal(api) }
              : { label: '📜 Lay out the papers (in Gilden, after dark)', disabled: true }
          );
        else if (inGilden(api) && t.archive)
          GREAT.filter(h => !t.papers[h]).forEach(h =>
            out.push({
              label: '🌙 Break into ' + C().HOUSES[h].short + "'s counting-room",
              fn: () => breakIn(api, h)
            })
          );
        out.push({ label: '📒 What we still need', fn: () => say(api, TH, need(api)) });
        return out;
      }
      if (!enthral(api))
        out.push({
          label: '🔍 The seal',
          fn: () =>
            say(
              api,
              TH,
              '"Papers are only paper. A house is a charter, and a charter is dead without its seal, and the seal went down with the Daughter." A pause. "Somebody has it. Somebody always has it. Whoever it is, I\'ll want more than a lullaby for them. A song can be seen through. I need one that can\'t."'
            )
        });
      else out.push({ label: '🔍 The seal', fn: () => openAct2(api) });
      return out;
    }
    if (t.act === 2) {
      if (act3Ready(api, t))
        out.push(
          inGilden(api)
            ? { label: '🏛 Take the papers to the Exchange', fn: () => exchange(api) }
            : { label: '🏛 Take the papers to the Exchange (in Gilden)', disabled: true }
        );
      out.push({ label: '📒 What we still need', fn: () => say(api, TH, need(api)) });
    }
    return out;
  }

  // what's left, in her words
  function need(api) {
    const t = q(api),
      left = [];
    if (t.act === 1) {
      if (!t.archive)
        left.push(
          "The uncut Golden Ledger, in the Guildhall. Its Keeper sits at the door on Exchange Square. I'll sing to him."
        );
      GREAT.filter(h => !t.papers[h]).forEach(h =>
        left.push(
          C().HOUSES[h].short +
            "'s paper. Ask " +
            (trusted(api, h) ? 'to see their counting-room: they trust you' : 'nicely, once they trust you') +
            ', or we go in at two in the morning.'
        )
      );
      if (t.archive && !t.thrush)
        left.push('Mag Thrush, at the Fish Market. She remembers which crews came home.');
      if (t.thrush && !t.vigdis) left.push("The sea-witch. Vigdis Tidegrim, on Varenne's drive.");
      if (evidence(t))
        left.push("Nothing. Find me somewhere quiet in Gilden, after dark, and we'll read them.");
    } else if (t.act === 2) {
      if (!t.seal)
        left.push(
          "The seal. The boy sleeps by the Salt Purse. If he sees me, he'll vanish, so I won't let him."
        );
      else if (!t.brawl) left.push('To get the seal home past every bravo on the Long Quay.');
      if (t.seal && t.copy !== true)
        left.push(
          t.copy
            ? copyReady(api, t)
              ? 'Pollock has the charter copied. Collect it at the Caravanserai.'
              : "Pollock's copy of the charter: a week, he said."
            : 'A fair copy of our charter from Pollock at the Caravanserai. A crown, and a week.'
        );
      if (trustedCount(api) < 2)
        left.push(
          "Two of the great houses who'll hear you out on the Exchange floor. Trusted, wizard: ride their charters."
        );
      if (act3Ready(api, t)) left.push('Nothing. The Exchange, at noon.');
    }
    return '"' + (left.length ? left.join('" \n\n"') : 'Nothing, for now.') + '"';
  }

  // ── Act I ──
  function openAct1(api) {
    const t = q(api);
    say(
      api,
      TH,
      'Thessaly stops in the street. "Seven years, wizard. Seven years of hearing who bought what, and not once who sank what." She draws a breath. "The Golden Ledger records every house\'s every ship. Ours has a chapter cut out with a razor. The uncut copy is in the Guildhall\'s archive, and its Keeper shows it to nobody."\n\nA thin smile. "I can make a clerk forget his own name now. Shall we go and read?"',
      [
        {
          label: "📜 Let's find out who sank your ships",
          fn: () => {
            t.act = 1;
            api.save();
            api.toast("Thessaly's quest: find out which house sank the Vellacourt ships.");
            if (inGilden(api)) placePeople(api);
          }
        },
        { label: 'Not yet' }
      ]
    );
  }

  function clerkTalk(n, api, base) {
    const t = q(api),
      title = 'Absalom Fenn, Keeper of the Golden Ledger';
    if (t.act !== 1 || t.archive) {
      say(
        api,
        title,
        'A thin old man on a stool at the Guildhall door, a key on a chain round his neck. "The archive is closed to the public, the private, and the curious. Good day."'
      );
      return true;
    }
    const ch = [];
    if (withHer(api))
      ch.push({
        label: "🎵 Thessaly: Siren's Song",
        fn: () => {
          t.archive = true;
          api.save();
          say(
            api,
            'The Guildhall Archive',
            'Thessaly sits on the step beside him and hums, low, like a mother over a cradle. Fenn\'s eyes go soft. "Lovely," he says, and then he says nothing at all, and she lifts the key from his neck.\n\nThe uncut Golden Ledger is chained to a lectern in the dark. Her fingers find the chapter at once: House Vellacourt, the year of the ships. One line has been underlined twice by someone, long ago: "the fleet insured beyond its worth".\n\nThessaly reads it, and closes the book, and puts the key back round the sleeping man\'s neck. "The houses will each have a paper on this," she says, quite calmly. "Quarrender wrote the policy. Ashcombe kept the clerks. Varenne kept the sea-witch." She changes the subject. "Is it me, or is the Exchange clock fast?"',
            [{ label: 'Go on' }]
          );
        }
      });
    else ch.push({ label: "You'd need Thessaly to sing him to sleep", disabled: true });
    ch.push({ label: 'Leave him be' });
    say(
      api,
      title,
      'A thin old man on a stool at the Guildhall door, a key on a chain round his neck. "The Golden Ledger? Uncut? To nobody. Not to the houses, not to the Master of the Charterhouse, and not to you." He folds his arms over the key.',
      ch
    );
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
        label: '🚪 Ask to see the counting-room on house business',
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
            'They show you up as a friend of the house. The counting-room is all brass rails and green lamps, a dozen clerks scratching away. While the head clerk fetches the run you asked about, you find the press marked with the year of the ships, and ' +
              PAPERS[h] +
              '. It goes inside your robe.' +
              (missed
                ? '\n\nA few days later Mag Thrush tells you a clerk at ' +
                  H.short +
                  ' was flogged for losing a paper, and that the house has started asking who was in the counting-room that week. (' +
                  C().standLine(api, h) +
                  ')'
                : ''),
            [{ label: 'Go on' }]
          );
        }
      });
    else ch.push({ label: "🚪 Their counting-room (they'd need to trust you)", disabled: true });
    ch.push({ label: 'Something else', fn: base });
    say(
      api,
      C().title(n, api),
      'You could ask to see ' + H.short + "'s counting-room. Somewhere in it is the paper Thessaly wants.",
      ch
    );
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
      say(
        api,
        H.short + ' House, 2 a.m.',
        "A side door off the mews, and a watchman on a stool beside it with a lantern and a cudgel. Thessaly draws her Veil about the three of you: his eyes slide off you like rain off oilcloth. But he's sitting in the doorway.",
        [
          { label: '🎵 Thessaly sings him to sleep', fn: step(RISK.song, beat2) },
          {
            label: '💰 Bribe him (5 shillings)',
            disabled: api.purse() < Money.s(5),
            fn: () => {
              api.addMoney(-Money.s(5));
              step(RISK.bribe, beat2)();
            }
          },
          { label: '👊 Brask knocks him down', fn: step(RISK.knock, beat2) }
        ]
      );
    const beat2 = () =>
      say(
        api,
        H.short + ' House, the back stair',
        "Up the servants' stair. Somewhere above, a house guard walks his round: boots, a pause at every door, boots again.",
        [
          { label: '⏳ Wait in the linen press for his round to pass', fn: step(RISK.wait, beat3) },
          { label: '🌫 Slip past him under the Veil', fn: step(RISK.veil, beat3) },
          { label: '🏮 Oddny shutters the lamp, and you run for it', fn: step(RISK.lamp, beat3) }
        ]
      );
    const beat3 = () =>
      say(
        api,
        H.short + "'s Counting-Room",
        "Green lamps turned low, brass rails, the smell of ink. The strongbox for the year of the ships is under the head clerk's desk, and locked.",
        [
          { label: '🔓 Brask picks it', fn: step(RISK.pick, done) },
          { label: '✨ Unpick its ward with a whisper of Dispel', fn: step(RISK.dispel, done) }
        ]
      );
    const done = () => {
      t.papers[h] = 'night';
      api.save();
      say(
        api,
        'Out Through the Mews',
        'Inside: ' +
          PAPERS[h] +
          '. Thessaly reads it by the lamp, once, and folds it into her bodice. Back down the stair, out past the door, into the mews. Nobody shouts. Nobody will know till morning, and by then it could have been anyone.',
        [{ label: 'Go on' }]
      );
    };
    const caught = () => {
      const s = C().g(api);
      s.st[h] = Math.min(s.st[h] || 0, -6); // Enemy: their bravos will come
      api.save();
      say(
        api,
        'Caught!',
        'A shout, a bell, doors banging all over the house. ' +
          H.short +
          "'s guards come pounding down the stair, and their hired mage with them. You go out of the window and they come out of the door, and the street is suddenly full of " +
          H.colour +
          ' sashes. (' +
          C().standLine(api, h) +
          ')',
        [
          {
            label: '⚔ Fight your way out',
            fn: () =>
              api.battle({
                title: H.short + "'s Guards!",
                foes: [
                  ...(api.chars[C().hireKey(h)] ? [{ key: C().hireKey(h), wizard: true }] : []),
                  { key: 'soldier', level: 2, name: H.short + ' Guard' },
                  { key: 'halberdier', level: 1, name: H.short + ' Guard' }
                ],
                text: {
                  win: 'The guards break. You go over the wall with the paper.',
                  lose: 'They take the paper back and throw you in the gutter.'
                },
                onWin: () => {
                  t.papers[h] = 'fight';
                  api.save();
                  api.toast('You have ' + C().HOUSES[h].short + "'s paper. They know you took it.");
                },
                onLose: () => api.toast('No paper. ' + H.short + ' will be watching its counting-room now.')
              })
          }
        ]
      );
    };
    say(
      api,
      TH,
      '"' +
        H.short +
        ' sleeps at two. Everybody sleeps at two, except clerks and thieves, and tonight we\'re thieves." She smiles. "If they catch us, wizard, it\'s war with ' +
        H.short +
        '. So don\'t let them."',
      [{ label: '🌙 Tonight, then', fn: go }, { label: 'Not tonight' }]
    );
  }

  function fishwifeTalk(n, api, base) {
    const t = q(api);
    if (t.act !== 1 || !t.archive || t.thrush) return false;
    const tell = () => {
      t.thrush = true;
      api.save();
      say(
        api,
        C().title(n, api),
        'Mag Thrush wipes her knife. "The night of the ships? I was a girl on the quay at Gull Head. Every Vellacourt crew came ashore there before midnight, in their boats, dry as you like. Laughing, some of them. Somebody\'d told them to row for Gull Head and say nothing." She looks at the sea. "All of them but the Daughter\'s. The Daughter\'s crew never came. That\'s all there is to say about that."\n\n"There was a Varg ship off the Head that night, no lights. Ask that sea-witch of Varenne\'s where she was. Go on. I dare you."',
        [{ label: 'Thank you' }]
      );
    };
    say(
      api,
      C().title(n, api),
      '"The night of the Vellacourt ships?" Mag Thrush doesn\'t stop gutting. "Gossip\'s free, dear. Memory costs."',
      [
        {
          label: '🪙 A shilling for her memory',
          disabled: api.purse() < Money.s(1),
          fn: () => {
            api.addMoney(-Money.s(1));
            tell();
          }
        },
        {
          label: '🍺 Stand her a pint at the Salt Purse (' + Money.short(PINT) + ')',
          disabled: api.purse() < PINT,
          fn: () => {
            api.addMoney(-PINT);
            tell();
          }
        },
        { label: 'Something else', fn: base }
      ]
    );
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
    say(
      api,
      C().title(n, api),
      'Vigdis Tidegrim hears the name Vellacourt and laughs, a bark like a seal\'s. "So the girl wants to know. Fine. I don\'t lie, little wizard: lying is for people who are afraid of the sea." She counts on her claws. "I was paid twice. Once by Severin Vellacourt, to sink his own ships empty on a calm night so Quarrender\'s underwriters would pay him. Once by Gaspard, more, to sink the Daughter as well, with the charter and the seal aboard." She shrugs. "The Daughter went down with her crew. I was paid for that too.\n\nI sank what I was paid for. If you want my word on paper, you\'ll have to earn it."',
      [
        {
          label: '⚔ Earn it: a duel',
          fn: () =>
            api.battle({
              screen: 'duel',
              title: 'Vigdis Tidegrim!',
              foes: [{ key: 'gd_magus_varenne', wizard: true }],
              text: {
                win: 'Vigdis sits down in a puddle and laughs. "Fine. Fine! Give me the pen."',
                lose: "Vigdis leaves you coughing up seawater on Varenne's drive."
              },
              onWin: () => {
                end('duel');
                api.toast('Vigdis puts her word on paper.');
              },
              onLose: () => api.toast("Vigdis won't sign for a loser. Come back when you can stand.")
            })
        },
        {
          label: '🤝 A deal: a share of what Thessaly gets back',
          fn: () => {
            end('deal');
            if (withHer(api)) api.regardBy('thessaly', -1);
            say(
              api,
              C().title(n, api),
              '"A twentieth of whatever she wins back. In silver, not promises." Vigdis signs with a claw dipped in ink.' +
                (withHer(api)
                  ? ' Thessaly watches her do it with a face like a shut door, and pays the first coin herself without a word.'
                  : ''),
              [{ label: 'Go on' }]
            );
          }
        },
        {
          label: "📒 Crake keeps the sea-toll's books",
          disabled: !won,
          fn: () => {
            end('crake');
            say(
              api,
              'Captain Crake',
              'Crake keeps a copy of every toll the Varg ever wrote down, to spite Varenne. The year of the ships has one entry for a Varg ship off Gull Head on the night: "paid twice, sank nine and one". She hands it over with a grin. "Tell the sea-witch I said hello."',
              [{ label: 'Go on' }]
            );
          }
        },
        { label: 'Something else', fn: base }
      ]
    );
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
        {
          comfort:
            '"Don\'t." She steps back from your hand. "Don\'t be kind to me, wizard. I don\'t know what to do with it." She folds the papers very small.',
          leverage:
            'A long silence. Then, slowly, the smile comes back. "Yes. It is, isn\'t it? Every house on the Hill has a hand in this, and every hand can be squeezed." She tucks the papers away. "Thank you. You\'re the first person in seven years to tell me something useful."',
          truth:
            '"Out? All of it?" She laughs, short and unhappy. "My father\'s name would be dirt." She looks at the papers a long time. "It\'s dirt already. Maybe dirt is honest." She doesn\'t say yes. She doesn\'t say no.'
        }[how] + '\n\n"There\'s one more thing a house needs, and it isn\'t in any counting-room."',
        [{ label: 'Go on' }]
      );
    };
    say(
      api,
      'The Chained Gate, at Night',
      'You lay the papers out on the step of the chained gate by a borrowed lantern: the Ledger\'s line, Quarrender\'s policy, Ashcombe\'s report, Vigdis\'s receipt, and the Gull Head crews.\n\nThessaly reads them in order. Her voice stays cold and short. "Insured beyond its worth. Since the ships. Sent on to Varenne. Paid twice." She stops on the receipt. The first payment is in a hand she knows. "…Since the ships," she says again, and then, quite quietly: "…He sank them himself."\n\nBrask looks at his boots. Oddny looks at the sea.',
      [
        { label: 'Put a hand on her shoulder', fn: answer('comfort', -1) },
        { label: '"It doesn\'t matter who. It\'s leverage."', fn: answer('leverage', 2) },
        { label: '"The truth should come out. All of it."', fn: answer('truth', 0) }
      ]
    );
  }

  // ── Act II ──
  function openAct2(api) {
    const t = q(api);
    const ponderMet = !!(api.quest('met') || {}).ponder;
    say(
      api,
      TH,
      '"The salvors from Ferryhythe raised the Daughter\'s strongbox years ago, and squabbled over it on the quay. While they squabbled, a boy pocketed the seal off their table, and has told everyone since that he paid a penny for it." Her lip curls. "A docker\'s son. He went off to Wrenford to be a wizard and never came home." ' +
        (ponderMet
          ? 'She looks at you sidelong. "You know him. Ponder. You met at uni."'
          : '"His name is Ponder."') +
        "\n\n\"He's back. He's asleep outside the Salt Purse, hiding from his Finals, with my seal on a string round his neck. And if he sees me coming he'll vanish: it's the one spell he's any good at.\"",
      [
        {
          label: "🔍 Let's get your seal",
          fn: () => {
            t.act = 2;
            if (api.wizKey() === 'ponder') t.seal = 'self';
            api.save();
            if (t.seal === 'self')
              say(
                api,
                TH,
                '"…It\'s round your neck, isn\'t it." She holds out her hand. "Hand it over. Thief."',
                [{ label: 'Hand it over', fn: () => sealGot(api) }]
              );
            else {
              api.toast("Thessaly's quest: get the Vellacourt seal back from Ponder, by the Salt Purse.");
              if (inGilden(api)) placePeople(api);
            }
          }
        },
        { label: 'Not yet' }
      ]
    );
  }

  function ponderTalk(n, api, base) {
    const t = q(api),
      title = 'Ponder, Home from Wrenford';
    if (t.act !== 2 || t.seal) return false;
    if (withHer(api) && !t.hide) {
      api.moveNpc('gd_ponder', SPOT.ponderQuay[0], SPOT.ponderQuay[1]);
      say(
        api,
        title,
        'Ponder opens one eye, sees Thessaly, and blinks out of the world like a snuffed candle. A moment later he\'s leaning on a bollard far down the Long Quay, pretending to look at a ship.\n\n"He\'ll do that all day," Thessaly says through her teeth.',
        [
          {
            label: '🌫 "Keep out of sight, Thessaly. Let me talk to him."',
            fn: () => {
              t.hide = true;
              api.save();
              api.toast("Thessaly keeps out of sight, with Brask and Oddny. Ponder won't see her now.");
            }
          },
          { label: 'Leave it' }
        ]
      );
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
      (met ? '"Oh. It\'s you. We met at uni." ' : '') +
        "A rumpled young wizard on a coil of rope, a book over his face, a brass seal on a string round his neck. He doesn't move the book. \"If you're from the Proctors, I'm revising. If you're from the Vellacourt girl, I paid a penny for it, fair and square, and I've kept it seven years, so by now it's practically mine.\"",
      [
        {
          label: '📚 "I\'ll lend you my Finals notes. Mr Quill\'s."',
          disabled: !api.fullMagic(),
          fn: () =>
            say(
              api,
              title,
              "The book comes off his face. \"Quill's notes? The real ones? With the bits he says aren't on the paper?\" He has the string over his head before you finish. \"Done. Done! Tell her she can have it. Tell her I'm sorry. No: don't tell her I'm sorry, she'll charge me for it.\"",
              [{ label: 'Take the seal', fn: get('notes') }]
            )
        },
        {
          label: '📝 Sit his practice paper with him (3 hours)',
          fn: () => {
            api.passTime(180);
            say(
              api,
              title,
              'Three hours on a coil of rope with a past paper and a stub of pencil. He knows more than he thinks; he just panics. By the end he\'s got the glyph question right twice running. "Huh," he says. "Huh." He takes the seal off and holds it out. "Here. I don\'t need it to feel like I\'m somebody. Apparently."',
              [{ label: 'Take the seal', fn: get('paper') }]
            );
          }
        },
        {
          label: '💰 Buy it back (' + Money.short(PONDER_PRICE) + ')',
          disabled: api.purse() < PONDER_PRICE,
          fn: () => {
            api.addMoney(-PONDER_PRICE);
            say(
              api,
              title,
              '"What I paid, and seven years\' keep." He counts it twice and hands it over. Somewhere behind a stack of crates you hear Thessaly say, quite clearly, "He paid nothing."',
              [{ label: 'Take the seal', fn: get('buy') }]
            );
          }
        },
        {
          label: '⚔ Take it from him',
          fn: () =>
            api.battle({
              screen: 'duel',
              title: 'Ponder!',
              foes: [{ key: 'ponder', wizard: true }],
              text: {
                win: 'Ponder flickers back into sight flat on his back. "Fine. Fine! Take it."',
                lose: 'Ponder vanishes, and the seal with him, for an hour or two.'
              },
              onWin: get('duel'),
              onLose: () => api.toast("Ponder got away. He'll be back on his rope by the Salt Purse.")
            })
        },
        { label: 'Leave him be' }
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
    api.toast('You have the Vellacourt seal. Word will be all round the quay within the hour.');
    if (inGilden(api)) setTimeout(() => brawl(api), 2500);
  }

  function brawl(api) {
    const t = q(api),
      H = C().HOUSES;
    if (t.brawl || !t.seal || !inGilden(api)) return;
    t.brawlAt = Date.now();
    say(
      api,
      'The Long Quay',
      "It's Mag Thrush's fault, or the Exchange's, or nobody's: within the hour every house on the Hill knows the Vellacourt seal has come up. You hear them before you see them: red sashes from one end of the street, blue from the other, violet down off the hill, and each lot sees the others at the same moment you do.\n\n\"Oh, good,\" says Thessaly. \"They've all come.\"",
      [
        {
          label: '⚔ Hold the seal',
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
                win: 'The last bravo limps off up the hill. The seal is still round your neck.',
                lose: "You come round in the fish guts. Oddny had the seal down her boot the whole time. They'll be back."
              },
              onWin: () => {
                t.brawl = true;
                api.addMoney(Money.s(12));
                api.compXp(60);
                api.save();
                api.toast("+12 shillings from the bravos' purses. The seal is safe.");
              },
              onLose: () => {
                const tk = Math.min(api.purse(), Money.s(10));
                api.addMoney(-tk);
                api.save();
                api.toast('The bravos took ' + Money.say(tk) + ". They'll try again.");
              }
            })
        }
      ]
    );
  }

  // Pollock's fair copy of the charter
  function charterTalk(n, api, base) {
    const t = q(api);
    if (t.act !== 2 || !t.seal || t.copy === true) return false;
    if (t.copy) {
      if (copyReady(api, t)) {
        t.copy = true;
        api.save();
        say(
          api,
          C().title(n, api),
          'Pollock lays a long parchment on the board: the charter of House Vellacourt, fair copied from the Charterhouse roll, every clause and witness. "Seal it with the real seal and it\'s as good as the one at the bottom of the harbour. Better: this one\'s dry."',
          [{ label: 'Take it' }, { label: 'And the charters?', fn: base }]
        );
      } else
        say(
          api,
          C().title(n, api),
          '"The copy? A week, I said, and a week I meant. ' +
            Math.max(1, Math.ceil((t.copy.from + COPY_DAYS * DAY - api.elapsed()) / DAY)) +
            ' more days."',
          [{ label: 'Fine' }, { label: 'And the charters?', fn: base }]
        );
      return true;
    }
    say(
      api,
      C().title(n, api),
      'Pollock sees the seal round your neck and goes very still. "Well, well. The Charterhouse roll has every house\'s charter, wizard. A fair copy, sealed with that, would stand on the Exchange floor."',
      [
        {
          label:
            '📜 A fair copy of the Vellacourt charter (' + Money.short(COPY_PRICE) + ', ready in a week)',
          disabled: api.purse() < COPY_PRICE,
          fn: () => {
            api.addMoney(-COPY_PRICE);
            t.copy = { from: Math.round(api.elapsed()) };
            api.save();
            api.toast('Pollock will have the charter copied in a week.');
          }
        },
        { label: 'The charters', fn: base }
      ]
    );
    return true;
  }

  // ── Act III: the Exchange at noon ──
  function exchange(api) {
    const c = api.clock();
    if (c < 11 * 60 || c >= 14 * 60)
      return say(
        api,
        TH,
        '"The heads are on the floor at noon, when the bell goes. Not before, not after."',
        [
          {
            label: '⏳ Wait for noon',
            fn: () => {
              api.passTime((12 * 60 - c + DAY) % DAY);
              floor(api);
            }
          },
          { label: 'Later' }
        ]
      );
    floor(api);
  }
  function floor(api) {
    const t = q(api);
    const ch = [
      {
        label: '🪙 The Gilded Return: each house pays to keep its part quiet',
        fn: () => ending(api, 'return')
      }
    ];
    if (t.honest)
      ch.push({
        label: '📖 The Open Ledger: lay all of it before the Exchange',
        fn: () => ending(api, 'ledger')
      });
    ch.push(
      { label: '🤝 The Fourth Chair: sell the papers to one house', fn: () => chairPick(api) },
      { label: 'Not yet' }
    );
    say(
      api,
      'The Gilded Exchange, Noon',
      'The noon bell. The floor fills: factors, clerks, runners, and in the middle, on the three raised chairs, Dame Constance Ashcombe, Gaspard Varenne and Perpetua Quarrender. The fourth chair has been empty seven years. Somebody uses it to stack ledgers.\n\nThessaly walks across the floor with the seal at her throat and the papers under her arm, and the floor goes quiet from the middle outwards. Gaspard Varenne sees the receipt in her hand and stops smiling.\n\n"Well, wizard," she says, low. "It\'s your hand on the papers as much as mine. What do we do with them?"',
      ch
    );
  }
  function chairPick(api) {
    const H = C().HOUSES;
    say(
      api,
      'The Fourth Chair',
      'Sell everything to one house, quietly: Vellacourt under its banner, the other two ruined by what it now knows. Which house?',
      GREAT.map(h => ({ label: H[h].name, fn: () => ending(api, 'chair', h) })).concat([
        { label: 'Back', fn: () => floor(api) }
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
      text =
        'Nobody says anything on the floor. Afterwards, in three back rooms, everybody says a great deal. Ashcombe gives back the quay. Quarrender writes off the debts, in a ledger nobody will see. Varenne gives back the ships\' names, and Gaspard smiles the whole time and never once meets her eye.\n\nThe chain comes off the gate that evening. Thessaly stands in her own doorway for the first time in seven years and doesn\'t cry. "Five crowns to you," she says, "in three parts, because I haven\'t got five crowns. Yet." The houses will smile at her on the street, and hate her in their counting-rooms, which is how Gilden says welcome back.';
    } else if (how === 'ledger') {
      api.regardBy('thessaly', -3);
      t.rebuilt = true;
      t.share = true;
      GREAT.forEach(h => C().shift(api, h, -3));
      api.addMoney(Money.c(1));
      text =
        'You read it all out. The policy, the clerk\'s note, the two payments, the Daughter\'s crew, and the first payment in Severin Vellacourt\'s own hand. The floor goes from silent to roaring. By evening all three houses have lost a chair on the Exchange committee, and House Vellacourt has its charter back and a name worth nothing.\n\nThessaly doesn\'t speak to you all the way to the gate. When the chain comes off it she says, without turning round: "You cost me everything. It was mine to lose, apparently." Then: "A crown for your trouble, and a share in whatever this house is worth. Which is nothing, today."\n\n' +
        GREAT.map(h => C().standLine(api, h)).join('\n');
    } else {
      api.regardBy('thessaly', 1);
      GREAT.forEach(h => (s.st[h] = h === house ? Math.max(s.st[h] || 0, 8) : Math.min(s.st[h] || 0, -6)));
      api.addMoney(Money.c(2));
      text =
        'A quiet word in ' +
        H[house].name +
        "'s ear, and the papers change hands in a back room for a partnership. Vellacourt will trade again, under " +
        H[house].mark +
        ', and the other two houses will spend years wondering exactly what ' +
        H[house].short +
        ' knows. They know you know.\n\n"A good deal," Thessaly says, counting the two crowns into your hand. "Just not mine." The chain stays on her gate.\n\n' +
        GREAT.map(h => C().standLine(api, h)).join('\n');
    }
    api.deed('thessaly_' + how);
    api.compXp(150);
    C().syncHouses(s);
    api.save();
    say(
      api,
      how === 'chair' ? 'The Fourth Chair' : how === 'ledger' ? 'The Open Ledger' : 'The Gilded Return',
      text,
      [{ label: 'Go on', fn: () => (t.rebuilt ? wages(api) : ledgerBook(api)) }]
    );
  }
  // Brask and Oddny's back wages, at the rebuilding
  function wages(api) {
    const t = q(api);
    const done = (how, d, text) => () => {
      t.wages = how;
      if (d) api.regardBy('thessaly', d);
      api.save();
      say(api, 'Back Wages', text, [{ label: 'Go on', fn: () => ledgerBook(api) }]);
    };
    say(
      api,
      'Back Wages',
      'Before the gate\'s even open, Brask and Oddny are standing in front of it with a slate. Oddny\'s side has a sum in a neat clerk\'s hand. Brask\'s side has seven years of tally marks, some of them very angry.\n\n"Seven years, my lady," Brask says. "To the end of the month. Every month."',
      [
        {
          label: '💰 Pay them yourself (' + Money.short(WAGES) + ')',
          disabled: api.purse() < WAGES,
          fn: () => {
            api.addMoney(-WAGES);
            done(
              'you',
              -1,
              'You count it into their hands. Brask stares at the coins, then at you, and bows from the waist. Oddny salutes. "You\'ll spoil them," says Thessaly, and doesn\'t speak to you till supper.'
            )();
          }
        },
        {
          label: '👛 Make Thessaly pay',
          fn: done(
            'her',
            1,
            'Thessaly pays them, to the penny, and then docks a fine "for familiarity" from each. Brask\'s tally gets a new column, headed FINES.'
          )
        },
        {
          label: 'Let it ride',
          fn: done(
            'ride',
            0,
            '"Next month," says Thessaly. Brask adds a mark to the slate. The grumbling will go on for ever.'
          )
        }
      ]
    );
  }
  // the uncut Golden Ledger: hers to keep, and the chapter's story to read
  function ledgerBook(api) {
    say(
      api,
      'The Uncut Golden Ledger',
      'Fenn the Keeper sends the uncut Ledger round, with a note: "It seems to belong to you now." The chapter on House Vellacourt reads, in a clerk\'s copperplate:\n\n"The fleet insured beyond its worth with Quarrender, the policy shown to Ashcombe\'s clerks and by them to Varenne. Nine hulls lost empty off Gull Head in a calm sea; their crews ashore by midnight. The Gilded Daughter lost with all hands. The house\'s charter, seal and accounts lost with her. Severin Vellacourt died the year after. His daughter, Thessaly, being fourteen, could not claim."\n\nUnderneath, in a different, older hand: "Struck out by order of the Exchange."',
      [{ label: 'Close the book' }]
    );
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
      api.toast(
        'A Vellacourt runner brings you ' +
          Money.say(p) +
          ': "On account. The lady says not to spend it all at once."'
      );
      api.save();
    }
    // Vellacourt Favoured: the banner goes up, and she offers you a share
    if ((s.st.vellacourt || 0) >= 6 && !t.favoured) {
      t.favoured = true;
      api.save();
      say(
        api,
        'The Vellacourt Banner',
        'A gold coin on a blue field goes up over the Hill, the first new banner there in seven years. Thessaly finds you in the street afterwards. "The house stands. Mostly thanks to you, which I resent." ' +
          (t.share
            ? '"Your share stands too: a shilling in every twenty on every Vellacourt run."'
            : '"So: a share. A shilling in every twenty on every Vellacourt run, for as long as you ride them. Don\'t argue, I\'ll only make it smaller."'),
        [
          {
            label: 'Accept',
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
      out.push('Your share of the run: ' + Money.say(cut) + '.');
    }
    if (t.ending === 'ledger' && t.vellRuns >= 2 && !t.warmed) {
      t.warmed = true;
      const now = api.regard('thessaly');
      if (now < 2) api.regardBy('thessaly', 2 - now);
      out.push(
        'Thessaly meets the wagons herself. "Two runs, and the house paid its way both times. Honestly." She seems surprised. "Thank you."'
      );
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
        return ponderTalk(n, api, base) || (say(api, 'Ponder', '"Go away. I\'m revising."'), true);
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
        ? 'The Gilded Daughter: her father sank his own fleet. Now a house needs its seal' +
            (api.compKnows('thessaly', 'enthral')
              ? ': ask Thessaly.'
              : ', and Thessaly needs more than a song for whoever has it.')
        : 'The Gilded Daughter: find out which house sank the Vellacourt ships (' +
            [
              t.archive ? 'the Ledger ✓' : 'the Ledger',
              ...GREAT.map(h => C().HOUSES[h].short + (t.papers[h] ? ' ✓' : '')),
              t.thrush ? 'Mag Thrush ✓' : 'Mag Thrush',
              t.vigdis ? 'Vigdis ✓' : 'Vigdis'
            ].join(', ') +
            ').';
    if (t.act === 2)
      return (
        'The Gilded Daughter: ' +
        (!t.seal
          ? 'get the seal back from Ponder, by the Salt Purse.'
          : !t.brawl
            ? "get the seal home past the houses' bravos."
            : t.copy !== true
              ? "Pollock's copy of the charter."
              : trustedCount(api) < 2
                ? 'two great houses must trust you before the Exchange will hear you.'
                : 'the Exchange, at noon.')
      );
    return (
      'The Gilded Daughter: ' +
      { return: 'the Gilded Return.', ledger: 'the Open Ledger.', chair: 'the Fourth Chair.' }[t.ending] +
      (t.rebuilt ? ' House Vellacourt stands again.' : '')
    );
  }

  window.ThessalyQuest = { talk, allyChoices, onMap, journal, afterVellRun, _q: q };
})();
