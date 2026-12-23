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
  const dlg = Dialogue.book('clemency'); // the words: dialogue/clemency.md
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
          label: dlg('allyChoices.the-slow-way'),
          fn: () =>
            api.dialog(
              pn(api),
              dlg('allyChoices.you-remember-what-i-said', { He: up(he(api)), his: his(api) }),
              [
                {
                  label: dlg('allyChoices.well-go-together'),
                  fn: () => {
                    c.stage = 1;
                    api.regardBy('partner', 1);
                    api.toast(dlg('allyChoices.the-slow-way-find-hester'));
                    api.save();
                  }
                },
                { label: dlg('allyChoices.not-yet') }
              ]
            )
        }
      ];
    if (c.stage > 0 && c.stage < 6)
      return [
        {
          label: dlg('allyChoices.about-clemency'),
          fn: () => api.dialog(pn(api), allyLine(api, c))
        }
      ];
    return [];
  }
  function allyLine(api, c) {
    return [
      '',
      dlg('allyLine.mum-first-hollowmere-market-shell'),
      dlg('allyLine.the-collegium-library-clem-was'),
      dlg('allyLine.dusk-in-the-drowned-quarter'),
      dlg('allyLine.mrs-otterys-on-pennywater-row', { He: up(he(api)) }),
      dlg('allyLine.mum-should-know-hollowmere-almost', { He: up(he(api)) })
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
      api.toast(dlg('talk.clem_walk.she-mustnt-see-you-keep'));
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
      say(dlg('hesterTalk.a-tired-woman-in-a', { partner: P, him: him(api), his: his(api) }));
      return true;
    }
    if (c.stage === 1) {
      say(dlg('hesterTalk.hester-ashby-looks-up-from', { partner: P, him: him(api), he: he(api) }), [
        {
          label: dlg('hesterTalk.ill-bring-back-safe', { him: him(api) }),
          fn: () => hesterGives(api, c, 'promise')
        },
        {
          label: dlg('hesterTalk.its-choice-not-mine', { his: his(api) }),
          fn: () => hesterGives(api, c, 'straight')
        }
      ]);
      return true;
    }
    if (c.stage === 5) {
      say(dlg('hesterTalk.sets-a-jar-of-shells', { partner: P }));
      c.stage = 6;
      api.regardBy('partner', 1);
      api.toast(dlg('hesterTalk.the-slow-way-is-done'));
      api.save();
      return true;
    }
    const lines = [
      dlg('hesterTalk.she-was-the-clever-one', { partner: P }),
      dlg('hesterTalk.spoons-lead-a-doorknob-thats'),
      dlg('hesterTalk.mind-in-there', { him: him(api) })
    ];
    c.hl = (c.hl || 0) + 1;
    say(lines[c.hl % lines.length]);
    return true;
  }
  function hesterGives(api, c, how) {
    const P = pn(api);
    api.dialog(
      'Hester Ashby',
      dlg('hesterGives.from-a-sack-under-the', {
        either:
          how === 'promise'
            ? dlg('hesterGives.you-will-she-says-or')
            : dlg('hesterGives.no-she-says-after-a', { He: up(he(api)) }),
        partner: P
      }),
      [
        {
          label: dlg('hesterGives.thank-her'),
          fn: () => {
            c.stage = 2;
            c.scarf = true;
            api.regardBy('partner', how === 'straight' ? 1 : 0);
            api.toast(dlg('hesterGives.the-slow-way-ask-after'));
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
      say(dlg('imelda.she-runs-a-finger-down', { partner: P }), [
        {
          label: dlg('imelda.thank-her'),
          fn: () => {
            c.stage = 3;
            c.note = true;
            api.toast(dlg('imelda.the-slow-way-at-dusk'));
            api.save();
          }
        }
      ]);
    };
    if (knowsYou) {
      say(dlg('imelda.you-again-the-thesis-person', { partner: P }), [
        { label: dlg('imelda.go-with-her-to-the'), fn: give }
      ]);
      return true;
    }
    say(dlg('imelda.a-woman-in-teal-robes', { partner: P }), [
      {
        label: dlg('imelda.light-the-lamps-cast-a'),
        fn: () =>
          api
            .practise({ cat: 'protect', elem: (api.homeElem && api.homeElem()) || 'arcane', tier: 1 })
            .then(ok => {
              if (ok) give();
              else say(dlg('imelda.nearly-she-says-kindly-try'));
            })
      },
      { label: dlg('imelda.later') }
    ]);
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
        label: dlg('extra.ask-for-a-light-for'),
        fn: () => {
          c.lamp = true;
          api.save();
          api.dialog('The Lamplighter', dlg('extra.coming-home-his-light-brightens'));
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
        if (sp.east) api.showWay({ x: sp.east[0], y: sp.east[1], label: dlg('tick.wallside-east') });
        api.toast(dlg('tick.there-going-east-along-wallside', { partner: pn(api) }));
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
      api.toast(dlg('tick.grips-your-arm-thats-her', { partner: pn(api) }));
    }
    if (d < NEAR && walk.grace <= 0) {
      c.missed = api.elapsed();
      endWalk(api);
      api.toast(dlg('tick.she-turns-sees-you-and'));
      api.save();
      return;
    }
    // her wet footprints: the trail to her, refreshed as she walks
    if ((wayT += dt) > 2.5) {
      wayT = 0;
      api.showWay({ x: at.x, y: at.y, label: dlg('tick.wet-footprints') });
    }
    if (k >= 1) {
      const seen = Math.hypot(me.x - walk.door.x, me.y - walk.door.y) < SEE_IN;
      const door = walk.door;
      endWalk(api);
      if (seen) {
        c.stage = 4;
        api.showWay({ x: door.x, y: door.y, label: dlg('tick.mrs-otterys-lodgings') });
        api.toast(dlg('tick.she-goes-in-at-a'));
      } else {
        c.missed = api.elapsed();
        api.toast(dlg('tick.she-has-gone-in-somewhere'));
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
        ? dlg('otteryTalk.the-landladys-echo-stands-at')
        : dlg('otteryTalk.a-woman-made-of-murky')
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
          text: dlg('lines.hold-out-the-blue-and'),
          say: dlg('lines.holds-out-the-scarf-you', { partner: P })
        },
        { id: 'minnow', text: dlg('lines.clem-its-me-its-minnow'), say: dlg('lines.clem-its-me-its-minnow') },
        {
          id: 'note',
          text: dlg('lines.read-her-the-note-home'),
          say: dlg('lines.unfolds-the-note-and-reads', { partner: P })
        },
        {
          id: 'mum',
          text: dlg('lines.mum-says-hello-hester-shes'),
          say: dlg('lines.mum-says-hello-hester-shes-2')
        },
        {
          id: 'shells',
          text: dlg('lines.point-to-the-jar-of'),
          say: dlg('lines.points-to-the-jar-of', { partner: P })
        }
      ],
      wrong: [
        {
          id: 'back',
          text: dlg('lines.well-find-a-way-to'),
          say: dlg('lines.well-bring-you-back-clem')
        },
        {
          id: 'reweave',
          text: dlg('lines.theres-a-spell-the-reweaving'),
          say: dlg('lines.theres-a-spell-that-could')
        },
        {
          id: 'home',
          text: dlg('lines.come-home-with-us-now'),
          say: dlg('lines.come-home-with-us-please')
        },
        {
          id: 'ashgrove',
          text: dlg('lines.dr-ashgrove-said-you-could'),
          say: dlg('lines.dr-ashgrove-said-you-could-2')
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
        dlg('clemTalk.a-girl-made-of-water', { partner: pn(api), him: him(api) })
      );
      return true;
    }
    const L = lines(api),
      right = shuffle(L.right.slice()),
      wrong = shuffle(L.wrong.slice());
    const st = { round: 0, good: 0, bad: 0, lamp: !!c.lamp, forgave: false };
    const P = pn(api);
    const intro = dlg('clemTalk.water-laps-at-the-windowsills', {
      either: st.lamp ? ' ' + dlg('clemTalk.you-set-the-lamplighters-little') : '',
      partner: P,
      he: he(api)
    });
    const round = text => {
      if (st.round >= 3) return finish();
      const opts = shuffle([
        right[st.round],
        wrong[(st.round * 2) % wrong.length],
        wrong[(st.round * 2 + 1) % wrong.length]
      ]);
      api.dialog(
        "Clemency's Echo",
        dlg('clemTalk.what-should-say', { text, x: ['First', 'Then', 'Last'][st.round], partner: P }),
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
                  dlg('clemTalk.the-girls-head-turns-a'),
                  dlg('clemTalk.something-in-her-face-settles', { partner: P }),
                  dlg('clemTalk.she-reaches-across-the-table', { partner: P })
                ][Math.min(st.good - 1, 2)];
            } else if (st.lamp && !st.forgave) {
              st.forgave = true;
              after = dlg('clemTalk.the-girl-flinches-and-the', { o: o.say });
            } else {
              st.bad++;
              after = dlg('clemTalk.the-girl-flinches-as-if', { o: o.say });
            }
            if (st.bad >= 2) return panic(after);
            round(after);
          }
        }))
      );
    };
    const finish = () => (st.good >= 2 ? known() : panic(''));
    const known = () => {
      api.dialog("Clemency's Echo", dlg('clemTalk.for-a-long-moment-nobody', { partner: P, his: his(api) }), [
        {
          label: dlg('clemTalk.sit-with-a-while', { him: him(api) }),
          fn: () => {
            c.stage = 5;
            api.questSig('partner', 'clemency');
            api.deed('clemency');
            api.regardBy('partner', 2);
            api.toast(dlg('clemTalk.has-learnt-clemencys-tide-take', { partner: P }));
            api.save();
          }
        }
      ]);
    };
    const panic = after => {
      c.tries = (c.tries || 0) + 1;
      api.dialog(
        "Clemency's Echo",
        dlg('clemTalk.the-girl-stands-up-so', { either: after ? after + '\n\n' : '' }),
        [
          {
            label: dlg('clemTalk.hold-your-ground'),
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
                  win: dlg('clemTalk.the-flood-drains-away-through', { partner: P, he: he(api) }),
                  loseTitle: 'Swept Out',
                  lose: dlg('clemTalk.you-come-to-on-the', { partner: P, he: he(api) })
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
      if (c.stage === 1 || c.stage === 5) api.showWay({ x: at.x, y: at.y, label: dlg('onMap.hester-ashby') });
    }
    if (id === 'drowned_quarter' && c.stage === 4) {
      const d = lodgingDoor(api);
      if (d) api.showWay({ x: d.x, y: d.y, label: dlg('onMap.mrs-otterys-lodgings') });
    }
  }

  // ── the journal ──
  function journal(api) {
    const c = q(api),
      P = pn(api);
    const line = [
      '',
      dlg('journal.the-slow-way-go-with', { partner: P }),
      dlg('journal.the-slow-way-ask-after'),
      dlg('journal.the-slow-way-at-dusk', { partner: P }),
      dlg('journal.the-slow-way-mrs-otterys', {
        partner: P,
        him: him(api),
        either: c.lamp ? ' ' + dlg('journal.you-carry-the-lamplighters-light') : ''
      }),
      dlg('journal.the-slow-way-take-the'),
      dlg('journal.the-slow-way-done-clemency', { partner: P })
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
