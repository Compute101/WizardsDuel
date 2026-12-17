// ═══════════════════════════════════════════════════════════════════════
// THE SLOW WAY: Wil / Nell Ashby's quest, and how they learn Clemency's Tide (docs/clemency-design.md).
// Opens once you've graduated, with Wil / Nell in your party at Warm regard and three lessons behind them:
// 1. Hester Ashby, their mum, at Hollowmere's market: the scarf and the name "Minnow".
// 2. Imelda Lisle in the Collegium Library: Clemency's last borrowing and the six-o'clock note.
// 3. Dusk in the Drowned Quarter (19:00 to 20:30): Clemency's Echo walks home from the Wallside end to her
//    term lodgings on Pennywater Row. Follow her trail; come too close and she's gone till the next dusk.
// 4. Mrs Ottery's lodgings (a fixed room, `pennywater`): Clemency at the supper table. Help Wil / Nell find
//    the right things to say, three rounds, two of three right (the Lamplighter's light forgives one).
//    Known: Clemency's Tide is theirs (questSig). Frightened: she floods the room and a fight; back next dusk.
// 5. Back to Hester, who gives Wil / Nell the scarf.
// State: quests.clem = { stage 0–6, missed (game minutes), lamp, tries }. Hooked into ExploreFolk's
// dispatcher (knows / talk / absent), Explore's onMap / tick / talkAlly, Imelda's talk and the Lamplighter's.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const T = 64;
  const DUSK = 19 * 60,
    DUSK_END = 20 * 60 + 30; // her walk: a game hour and a half (about a minute and a half of play)
  const NEAR = 1.8 * T; // closer than this and she startles
  const SEE_IN = 9 * T;
  const SHOW_FROM = 4 * T; // she comes into sight no nearer than this // at her door, you must be this close to see which one
  const ROLES = ['hm_hester', 'clem_walk', 'clem_sit', 'ottery'];
  const PH = () => window.Placeholders || null;
  const STAND_IN = 'sprites/folk/peasant_woman_3.png';

  function q(api) {
    const s = api.quest('clem');
    if (s.stage == null) s.stage = 0;
    return s;
  }
  const pal = api => (api.allies() || []).find(a => a.key === 'partner');
  // Wil / Nell: from their party entry (the name the Year gave them), else from your wizard's sex
  function pn(api) {
    const a = pal(api);
    const n = a && a.name ? String(a.name).split(' ')[0] : '';
    return n || 'Wil';
  }
  const he = api => (pn(api) === 'Nell' ? 'she' : 'he');
  const his = api => (pn(api) === 'Nell' ? 'her' : 'his');
  const him = api => (pn(api) === 'Nell' ? 'her' : 'him');
  const up = t => t.charAt(0).toUpperCase() + t.slice(1);
  const withThem = api => api.withYou('partner');
  const missedLately = (api, c) => c.missed != null && api.elapsed() - c.missed < 12 * 60;
  const dusk = api => {
    const m = api.clock();
    return m >= DUSK && m < DUSK_END;
  };
  const evening = api => {
    const m = api.clock();
    return m >= DUSK || m < 5 * 60;
  };

  // ── when it opens: graduated, Wil / Nell with you, Warm regard, three lessons ──
  function canOpen(api) {
    return (
      !!(api.fullMagic && api.fullMagic()) &&
      withThem(api) &&
      (api.regard('partner') || 0) >= 2 &&
      (api.compLessons('partner') || 0) >= 3
    );
  }
  function allyChoices(al, api) {
    if (!al || al.key !== 'partner') return [];
    const c = q(api);
    if (c.stage === 0 && canOpen(api))
      return [
        {
          label: '★ The slow way',
          fn: () =>
            api.dialog(
              pn(api),
              '"You remember what I said, under the Orrery. That we\'d find her properly." ' +
                up(he(api)) +
                ' turns ' +
                his(api) +
                ' sleeve over and over. "Not to bring her back. I know you can\'t. I just want her to know me. Once." A breath. "Mum\'s at Hollowmere market most days. She\'ll have things of Clem\'s. Will you come?"',
              [
                {
                  label: "We'll go together",
                  fn: () => {
                    c.stage = 1;
                    api.regardBy('partner', 1);
                    api.toast('The Slow Way: find Hester Ashby at Hollowmere market.');
                    api.save();
                  }
                },
                { label: 'Not yet' }
              ]
            )
        }
      ];
    if (c.stage > 0 && c.stage < 6)
      return [
        {
          label: 'About Clemency…',
          fn: () => api.dialog(pn(api), allyLine(api, c))
        }
      ];
    return [];
  }
  function allyLine(api, c) {
    return [
      '',
      '"Mum first. Hollowmere market. She\'ll be by the pie stall, she always is."',
      '"The Collegium Library. Clem was always in there. If anyone wrote down what she was reading, it\'s whoever keeps the lamps lit."',
      '"Dusk, in the Drowned Quarter. She walks home. Don\'t get close, don\'t frighten her. Just follow."',
      '"Mrs Ottery\'s, on Pennywater Row. She\'ll be at the table after dark." ' +
        up(he(api)) +
        ' swallows. "I\'ve got the scarf. And the note. And she used to call me Minnow. Help me say it right."',
      '"Mum should know. Hollowmere." ' + up(he(api)) + ' almost smiles. "She won\'t believe me. She will."'
    ][c.stage];
  }

  // ── the people ──
  const knows = role => ROLES.includes(role);
  function absent(n, api) {
    const c = q(api);
    if (n.role === 'hm_hester') return c.stage < 1 || api.night();
    if (n.role === 'clem_walk') return c.stage !== 3;
    if (n.role === 'clem_sit') return c.stage !== 4 || !evening(api) || missedLately(api, c);
    return false; // Mrs Ottery's Echo is always at her hearth
  }
  function title(n, api) {
    if (n.role === 'hm_hester') return 'Hester Ashby';
    if (n.role === 'ottery') return "Mrs Ottery's Echo";
    return "Clemency's Echo";
  }
  function sprite(n) {
    if (n.role === 'hm_hester') return (PH() && PH().real('hm_hester')) || STAND_IN;
    if (n.role === 'ottery') return 'sprites/echoes/water_weak.png';
    return 'sprites/echoes/clemency.png';
  }
  function face(n) {
    if (n.role === 'hm_hester')
      return (PH() && PH().realFace('hm_hester')) || 'portraits/small/peasant_woman.jpg';
    if (n.role === 'ottery') return 'portraits/small/echo_water_weak.jpg';
    return 'portraits/small/echo_clemency.jpg';
  }
  const placeholder = n => n.role === 'hm_hester' && !!(PH() && PH().standing('hm_hester'));

  function talk(n, api) {
    if (n.role === 'hm_hester') return hesterTalk(n, api);
    if (n.role === 'ottery') return otteryTalk(api);
    if (n.role === 'clem_sit') return clemTalk(api);
    if (n.role === 'clem_walk') {
      api.toast("She mustn't see you. Keep your distance.");
      return true;
    }
    return false;
  }

  // ── 1 and 6: Hester at Hollowmere market ──
  function hesterTalk(n, api) {
    const c = q(api),
      say = (x, ch) => api.dialog('Hester Ashby', x, ch || []);
    const P = pn(api);
    if (c.stage === 1 && !withThem(api)) {
      say(
        "A tired woman in a gleaner's leather apron is laying out bent spoons and pieces of window lead on a blanket. \"Buying? No? Then you're one of " +
          P +
          "'s friends from the University. You've the look.\" She doesn't smile. \"Tell " +
          him(api) +
          ' to come and see ' +
          his(api) +
          ' mother."'
      );
      return true;
    }
    if (c.stage === 1) {
      say(
        'Hester Ashby looks up from her blanket of gleanings and goes very still. "' +
          P +
          '." Then to you: "And you\'ll be the one who brought ' +
          him(api) +
          ' back from under the Orrery. I heard." She hears ' +
          P +
          ' out without a word. When ' +
          he(api) +
          ' has finished she says, "Fifteen years I walked that road looking for her. Then I stopped. Do you know why? Because she didn\'t know me. She looked straight through me."',
        [
          {
            label: "I'll bring " + him(api) + ' back safe',
            fn: () => hesterGives(api, c, 'promise')
          },
          {
            label: "It's " + his(api) + ' choice, not mine',
            fn: () => hesterGives(api, c, 'straight')
          }
        ]
      );
      return true;
    }
    if (c.stage === 5) {
      say(
        P +
          ' sets a jar of shells down on the blanket among the spoons. "She knew me, Mum. She said Minnow." Hester picks up one shell and turns it over, and for a long while neither of them says anything. Then she unwinds the blue and silver scarf from round ' +
          P +
          '\'s neck where it ended up, and winds it back on again, properly. "Keep it," she says. "She\'d want you to." She looks at you. "Thank you. Both of you. Go on, before I make a fool of myself in the market."'
      );
      c.stage = 6;
      api.regardBy('partner', 1);
      api.toast('The Slow Way is done.');
      api.save();
      return true;
    }
    const lines = [
      '"She was the clever one. ' + P + ' was the brave one. I never told either of them."',
      '"Spoons, lead, a doorknob. That\'s what the Road gives you now. Buy something or move along, love."',
      '"Mind ' + him(api) + ' in there."'
    ];
    c.hl = (c.hl || 0) + 1;
    say(lines[c.hl % lines.length]);
    return true;
  }
  function hesterGives(api, c, how) {
    const P = pn(api);
    api.dialog(
      'Hester Ashby',
      (how === 'promise'
        ? '"You will," she says, "or don\'t come back to this market." '
        : '"No," she says after a moment. "It never was. ' + up(he(api)) + ' gets that from me." ') +
        "From a sack under the blanket she takes a scarf, blue and silver, the Collegium's colours, and holds it a moment before she gives it to " +
        P +
        '. "Her scarf. She left it at home that summer; it was too warm." Then, more quietly: "She called you Minnow. You were too small to remember. You followed her everywhere." She looks at you both. "If she knows anything, she\'ll know that."',
      [
        {
          label: 'Thank her',
          fn: () => {
            c.stage = 2;
            c.scarf = true;
            api.regardBy('partner', how === 'straight' ? 1 : 0);
            api.toast('The Slow Way: ask after Clemency Ashby in the Collegium Library, in Corvanthe.');
            api.save();
          }
        }
      ]
    );
  }

  // ── 2: Imelda's register (called from her talk in js/explore_colleges.js) ──
  function wantsImelda(api) {
    return q(api).stage === 2;
  }
  function imelda(api, t, knowsYou) {
    const c = q(api);
    if (c.stage !== 2) return false;
    const say = (x, ch) => api.dialog(t, x, ch || []);
    const P = pn(api);
    const give = () => {
      say(
        'She runs a finger down the lending register, a ledger as thick as a doorstep. "Ashby, Ashby… here. Clemency Ashby, first year. Her last borrowing, the day before." She fetches it from a shelf without looking: a slim book, <i>On Tides and Their Keeping</i>. "Water. She\'d just taken it as an elective." A slip of paper falls out of it, and ' +
          P +
          " catches it. In a round, hurried hand: <i>Home by six. Tell Minnow I'll bring the shells.</i>" +
          ' Imelda says, gently: "The ones from the Collegium cross Wallside at dusk. Into the Drowned Quarter. I hear them go past, some evenings."',
        [
          {
            label: 'Thank her',
            fn: () => {
              c.stage = 3;
              c.note = true;
              api.toast('The Slow Way: at dusk (19:00), Clemency walks home through the Drowned Quarter.');
              api.save();
            }
          }
        ]
      );
    };
    if (knowsYou) {
      say(
        '"You again! The thesis person." She beams. "Did he hate it? He hated it." ' +
          P +
          ' asks after a Clemency Ashby, a first-year, fifteen years ago. Imelda stops smiling. "Of course. Come here."',
        [{ label: 'Go with her to the register', fn: give }]
      );
      return true;
    }
    say(
      'A woman in teal robes looks up from a fort of open books. "A person! And another. Hello." ' +
        P +
        ' asks after a Clemency Ashby, a first-year, fifteen years ago. "The register," she says. "Yes. But the lamps in the reading room have gone out and I can\'t read a word of it in the dark. Light them for me, would you? Any light will do."',
      [
        {
          label: 'Light the lamps (cast a ward)',
          fn: () =>
            api
              .practise({ cat: 'protect', elem: (api.homeElem && api.homeElem()) || 'arcane', tier: 1 })
              .then(ok => {
                if (ok) give();
                else say('"Nearly," she says kindly. "Try again. They\'re fussy lamps."');
              })
        },
        { label: 'Later' }
      ]
    );
    return true;
  }

  // ── the Lamplighter's light, once you've asked him Dr Crowe's question ──
  function extra(role, api) {
    if (role !== 'lamplighter') return [];
    const c = q(api),
      dark = ((api.quest('wren').dons || {}).dark || {}).q;
    if (c.stage < 3 || c.stage > 4 || c.lamp || !(dark === 'got' || dark === 'done')) return [];
    return [
      {
        label: 'Ask for a light for someone coming home',
        fn: () => {
          c.lamp = true;
          api.save();
          api.dialog(
            'The Lamplighter',
            '"Coming home?" His light brightens. "Then she\'ll want to see the way." He fills a little glass with his own glow and closes it. "Set it on the table. If she startles, it\'ll steady her. Once." He thinks. "Lamps only work once, for the ones coming home. That\'s what makes them lamps."'
          );
        }
      }
    ];
  }

  // ── 3: the walk home at dusk ──
  let walk = null; // { path, len, door, told }
  let wayT = 0;
  function lodgingDoor(api) {
    return api.doorPos('pennywater');
  }
  function pathLen(p) {
    let L = 0;
    for (let i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    return L;
  }
  function along(p, d) {
    for (let i = 1; i < p.length; i++) {
      const s = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
      if (d <= s) {
        const k = s ? d / s : 0;
        return {
          x: p[i - 1].x + (p[i].x - p[i - 1].x) * k,
          y: p[i - 1].y + (p[i].y - p[i - 1].y) * k,
          left: p[i].x < p[i - 1].x
        };
      }
      d -= s;
    }
    const e = p[p.length - 1];
    return { x: e.x, y: e.y, left: false };
  }
  function startWalk(api) {
    const m = api.room() || {},
      from = (m.spawns && (m.spawns.west || m.spawns.start)) || [2 * T, 2 * T],
      door = lodgingDoor(api);
    if (!door) return null;
    const path = api.route(from[0], from[1], door.x, door.y + T * 0.6);
    if (!path || path.length < 2) return null;
    // she isn't drawn till you're a few tiles from where she is on her walk (you arrive in the Drowned Quarter
    // at the same Wallside gate she comes in by), and gets a moment's grace before she can startle
    walk = { path, len: pathLen(path), door, told: false, shown: false, grace: 0 };
    return walk;
  }
  function endWalk(api) {
    if (walk && walk.shown) api.dropNpc('clem_walk');
    walk = null;
  }
  function tick(api, dt) {
    const c = q(api);
    if (c.stage !== 3) {
      if (walk) endWalk(api);
      return;
    }
    const id = api.mapId();
    if (api.busy() || !withThem(api)) return;
    // in the Collegium at dusk: Wil / Nell sees her crossing Wallside, east
    if (id === 'collegium' && dusk(api) && !missedLately(api, c)) {
      if (!c.seenFrom || api.elapsed() - c.seenFrom > 12 * 60) {
        c.seenFrom = api.elapsed();
        const sp = (api.room() || {}).spawns || {};
        if (sp.east) api.showWay({ x: sp.east[0], y: sp.east[1], label: 'Wallside, east' });
        api.toast(pn(api) + ': "There. Going east along Wallside. Into the Drowned Quarter."');
      }
      return;
    }
    if (id !== 'drowned_quarter' || api.interior()) {
      if (walk) endWalk(api);
      return;
    }
    // a walk under way still reaches her door if the clock jumped past 20:30 (a fight takes 20 minutes)
    const finishing = walk && walk.shown && api.clock() >= DUSK_END && api.clock() < DUSK_END + 90;
    if ((!dusk(api) && !finishing) || missedLately(api, c)) {
      if (walk) endWalk(api);
      return;
    }
    if (!walk && !startWalk(api)) return;
    const k = (api.clock() - DUSK) / (DUSK_END - DUSK),
      at = along(walk.path, Math.min(1, k) * walk.len);
    const me = api.wizPos(),
      d = Math.hypot(me.x - at.x, me.y - at.y);
    if (!walk.shown) {
      if (d < SHOW_FROM && k < 1) return; // she's just round the corner
      walk.shown = true;
      walk.grace = 2;
      api.addNpc({ role: 'clem_walk', x: at.x, y: at.y });
      api.npcSet('clem_walk', { shimmer: true, alpha: 0 });
    }
    walk.grace -= dt;
    api.moveNpc('clem_walk', at.x, at.y);
    api.npcSet('clem_walk', { flip: at.left, alpha: Math.min(1, 1 - walk.grace / 2) });
    if (!walk.told) {
      walk.told = true;
      api.toast(
        pn(api) + ' grips your arm. "That\'s her." A girl made of water, walking home. Follow. Not too close.'
      );
    }
    if (d < NEAR && walk.grace <= 0) {
      c.missed = api.elapsed();
      endWalk(api);
      api.toast('She turns, sees you, and is only water on the cobbles. Tomorrow at dusk, then.');
      api.save();
      return;
    }
    // her wet footprints: the trail to her, refreshed as she walks
    if ((wayT += dt) > 2.5) {
      wayT = 0;
      api.showWay({ x: at.x, y: at.y, label: 'Wet footprints' });
    }
    if (k >= 1) {
      const seen = Math.hypot(me.x - walk.door.x, me.y - walk.door.y) < SEE_IN;
      const door = walk.door;
      endWalk(api);
      if (seen) {
        c.stage = 4;
        api.showWay({ x: door.x, y: door.y, label: "Mrs Ottery's Lodgings" });
        api.toast(
          "She goes in at a door on Pennywater Row: Mrs Ottery's, a lodging house, flooded to the sills."
        );
      } else {
        c.missed = api.elapsed();
        api.toast(
          "She has gone in somewhere along Pennywater Row, and you didn't see which door. Tomorrow at dusk."
        );
      }
      api.save();
    }
  }

  // ── 4: Mrs Ottery's lodgings ──
  function otteryTalk(api) {
    const c = q(api);
    api.dialog(
      "Mrs Ottery's Echo",
      c.stage === 4 || c.stage === 5
        ? 'The landlady\'s Echo stands at the cold hearth, ladling nothing into bowls that aren\'t there. "Home by six," she says, to no one. "Supper on the table. Home by six." She sets a bowl at Clemency\'s place, very carefully.'
        : 'A woman made of murky water stands at the hearth, stirring a pot that isn\'t there. The table behind her is laid for five, and the plates are full of river water. "Home by six," she says, without turning round. "Supper on the table."'
    );
    return true;
  }
  // the things Wil / Nell might say: right ones steady her, promises frighten her
  function lines(api) {
    const P = pn(api);
    return {
      right: [
        {
          id: 'scarf',
          text: 'Hold out the blue and silver scarf',
          say: P + ' holds out the scarf. "You left it at home. It was too warm."'
        },
        { id: 'minnow', text: '"Clem. It\'s me. It\'s Minnow."', say: '"Clem. It\'s me. It\'s Minnow."' },
        {
          id: 'note',
          text: 'Read her the note: "Home by six…"',
          say:
            P +
            ' unfolds the note and reads it out, very quietly. "Home by six. Tell Minnow I\'ll bring the shells."'
        },
        {
          id: 'mum',
          text: '"Mum says hello. Hester. She\'s well."',
          say: '"Mum says hello. Hester. She\'s still at the market. She\'s well."'
        },
        {
          id: 'shells',
          text: 'Point to the jar of shells on her shelf',
          say:
            P +
            ' points to the jar of shells on the shelf. "You were bringing those for me. I\'ve come for them."'
        }
      ],
      wrong: [
        {
          id: 'back',
          text: '"We\'ll find a way to bring you back."',
          say: '"We\'ll bring you back, Clem. We\'ll find a way."'
        },
        {
          id: 'reweave',
          text: '"There\'s a spell, the Reweaving. It could undo this."',
          say: '"There\'s a spell that could undo it. The Reweaving."'
        },
        {
          id: 'home',
          text: '"Come home with us. Now. Please."',
          say: '"Come home with us. Please. Right now."'
        },
        {
          id: 'ashgrove',
          text: '"Dr Ashgrove said you could all come back."',
          say: '"Dr Ashgrove said you could all be brought back."'
        }
      ]
    };
  }
  const shuffle = (a, r = Math.random) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  function clemTalk(api) {
    const c = q(api);
    if (!withThem(api)) {
      api.dialog(
        "Clemency's Echo",
        "A girl made of water sits at the supper table with her hands in her lap, waiting. She doesn't look at you. This is for " +
          pn(api) +
          ' to do. Bring ' +
          him(api) +
          '.'
      );
      return true;
    }
    const L = lines(api),
      right = shuffle(L.right.slice()),
      wrong = shuffle(L.wrong.slice());
    const st = { round: 0, good: 0, bad: 0, lamp: !!c.lamp, forgave: false };
    const P = pn(api);
    const intro =
      "Water laps at the windowsills. The table is laid for five; at the end of it sits a girl made of water in a gown of water, her hair a slow ripple, her hands in her lap. She is waiting for supper. She doesn't look up." +
      (st.lamp ? " You set the Lamplighter's little light on the table. It glows steadily." : '') +
      ' ' +
      P +
      ' sits down opposite her. "Help me," ' +
      he(api) +
      ' whispers. "What do I say?"';
    const round = text => {
      if (st.round >= 3) return finish();
      const opts = shuffle([
        right[st.round],
        wrong[(st.round * 2) % wrong.length],
        wrong[(st.round * 2 + 1) % wrong.length]
      ]);
      api.dialog(
        "Clemency's Echo",
        text + '\n\n<i>' + ['First', 'Then', 'Last'][st.round] + ': what should ' + P + ' say?</i>',
        opts.map(o => ({
          label: o.text,
          fn: () => {
            st.round++;
            const ok = L.right.includes(o);
            let after;
            if (ok) {
              st.good++;
              after =
                o.say +
                ' ' +
                [
                  "The girl's head turns, a little. The ripple in her hair slows.",
                  'Something in her face settles, the way a pond settles. She is looking at ' + P + ' now.',
                  'She reaches across the table, and her fingers are cold and wet on ' + P + "'s hand."
                ][Math.min(st.good - 1, 2)];
            } else if (st.lamp && !st.forgave) {
              st.forgave = true;
              after =
                o.say +
                ' The girl flinches and the water at the sills rises, but the little light on the table burns steadily, and she watches it, and the water goes still again.';
            } else {
              st.bad++;
              after =
                o.say +
                ' The girl flinches as if struck. The water at the windowsills rises and slops over onto the floor.';
            }
            if (st.bad >= 2) return panic(after);
            round(after);
          }
        }))
      );
    };
    const finish = () => (st.good >= 2 ? known() : panic(''));
    const known = () => {
      api.dialog(
        "Clemency's Echo",
        'For a long moment nobody moves. Then the girl made of water says one word, in a voice like a tap left running in another room: "Minnow."\n\n' +
          P +
          " makes a sound that isn't quite a laugh. \"Yeah. It's me.\"\n\n\"Home by six,\" Clemency says. She looks round at the flooded room, at the landlady's Echo ladling nothing, and something in her face understands. She can't stay. She can't come home. But she puts her wet hand flat on " +
          P +
          "'s chest, over " +
          his(api) +
          ' heart, and the water there is warm. "Call," she says. "I\'ll come."\n\nThen she is only water on a chair, and the jar of shells is on the table in front of ' +
          P +
          ', and the room is very quiet.',
        [
          {
            label: 'Sit with ' + him(api) + ' a while',
            fn: () => {
              c.stage = 5;
              api.questSig('partner', 'clemency');
              api.deed('clemency');
              api.regardBy('partner', 2);
              api.toast(P + " has learnt Clemency's Tide. Take the shells home to Hester, in Hollowmere.");
              api.save();
            }
          }
        ]
      );
    };
    const panic = after => {
      c.tries = (c.tries || 0) + 1;
      api.dialog(
        "Clemency's Echo",
        (after ? after + '\n\n' : '') +
          "The girl stands up so fast the chair goes over, and the water comes in through the windows all at once. She is screaming without any sound. The landlady's Echo turns from the hearth.",
        [
          {
            label: 'Hold your ground',
            fn: () =>
              api.battle({
                title: 'The Flood at Pennywater Row',
                from: 'clem_sit',
                foes: [
                  { key: 'echo_clemency', level: 1, name: "Clemency's Echo" },
                  { key: 'echo_water_weak', level: 1, name: "Mrs Ottery's Echo" },
                  { key: 'echo_water_weak', level: 0 }
                ],
                text: {
                  winTitle: 'The Water Goes Down',
                  win:
                    'The flood drains away through the floorboards. Clemency is gone, only a wet chair and the smell of the river. ' +
                    P +
                    ' rights the chair and sits on it. "Tomorrow," ' +
                    he(api) +
                    ' says. "Dusk. I\'ll get it right."',
                  loseTitle: 'Swept Out',
                  lose:
                    'You come to on the step outside, soaked through, with ' +
                    P +
                    ' beside you. The house is quiet again. "Tomorrow," ' +
                    he(api) +
                    ' says. "I\'ll get it right."'
                },
                onWin: () => {
                  c.missed = api.elapsed();
                  api.save();
                },
                onLose: () => {
                  c.missed = api.elapsed();
                  api.save();
                }
              })
          }
        ]
      );
    };
    round(intro);
    return true;
  }

  // ── placing them on maps ──
  function onMap(api) {
    const c = q(api),
      id = api.mapId();
    walk = null;
    if (id === 'hollowmere' && c.stage >= 1) {
      if (PH())
        PH()
          .probe(['hm_hester'])
          .catch(() => {});
      const b = api.npcPos('hm_pies'),
        at = api.streetNear(b ? b.x + 2.2 * T : 21 * T, b ? b.y : 19.5 * T);
      api.addNpc({ role: 'hm_hester', x: at.x, y: at.y });
      if (c.stage === 1 || c.stage === 5) api.showWay({ x: at.x, y: at.y, label: 'Hester Ashby' });
    }
    if (id === 'drowned_quarter' && c.stage === 4) {
      const d = lodgingDoor(api);
      if (d) api.showWay({ x: d.x, y: d.y, label: "Mrs Ottery's Lodgings" });
    }
  }

  // ── the journal ──
  function journal(api) {
    const c = q(api),
      P = pn(api);
    const line = [
      '',
      'The Slow Way: go with ' + P + ' to find their mum, Hester Ashby, at Hollowmere market.',
      'The Slow Way: ask after Clemency Ashby in the Collegium Library, in Corvanthe.',
      'The Slow Way: at dusk (19:00 to 20:30) Clemency walks home from Wallside into the Drowned Quarter. Follow her, not too close, with ' +
        P +
        '.',
      "The Slow Way: Mrs Ottery's lodgings on Pennywater Row, after dark, with " +
        P +
        '. Help ' +
        him(api) +
        ' say the right things.' +
        (c.lamp ? " You carry the Lamplighter's light." : ''),
      'The Slow Way: take the jar of shells home to Hester, in Hollowmere.',
      'The Slow Way: done. Clemency comes when ' + P + ' calls.'
    ][c.stage];
    return line || '';
  }

  window.ClemencyQuest = {
    knows,
    absent,
    title,
    sprite: n => sprite(n),
    face: n => face(n),
    talk,
    placeholder,
    allyChoices,
    wantsImelda,
    imelda,
    extra,
    tick,
    onMap,
    journal,
    // tests: jump to a stage (Explore._clem)
    _stage: (api, n) => {
      const c = q(api);
      c.stage = n;
      c.missed = null;
      return c;
    }
  };
})();
