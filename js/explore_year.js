// The University Year (docs/world-design.md, "The University Year"): the three terms at Wrenford after
// Matriculation. Lectures in the Examination Schools, practicals (js/explore_folk.js, Fizzwick and the
// Master of the Schools), the Boxing Club, your tutorial partner (Wil or Nell Ashby), the terms' exams
// (Collections, then Finals), incidents in the streets, and the mystery of All Absent underneath it all.
// Runs through folkApi (js/explore/folk_api.js); its state is quests.year (saved with the game).
// ExploreYear: knows(role) / title / sprite / talk(n, api) for its people; onMap, tick, afterFight,
// doors, blockExit, allyKnown and journal for js/explore/fights/fights.js.
(function () {
  'use strict';
  const dlg = Dialogue.book('university-year'); // the words: dialogue/university-year.md

  const up = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const T = 64;
  const TERMS = ['', 'Michaelmas', 'Hilary', 'Trinity'];
  const RIDERS = {
    // what a strike of each element leaves behind (the lectures' second question)
    fire: 'a scorch',
    water: dlg('RIDERS.water'),
    air: dlg('RIDERS.air'),
    earth: dlg('RIDERS.earth'),
    lightning: dlg('RIDERS.lightning'),
    ice: 'frostbite',
    arcane: dlg('RIDERS.arcane'),
    dark: 'dread'
  };
  // money in pennies (js/money.js): 12 to the shilling, 240 to the crown
  const REWARD = {
    partner: 30, // half a crown, the term's wager
    box: Money.s(10),
    coll: { purse: Money.s(30), potions: 2 },
    first: Money.s(20),
    finals: { purse: Money.c(2) + Money.s(10), potions: 2 }, // fewer since dealers' shelves are limited
    lectPotion: 1, // a lesser draught (docs/potions-design.md: rewards trimmed)
    brawl: Money.s(2), // a grateful student's coins
    gate: Money.s(15),
    echo: Money.s(8),
    plot: Money.c(2),
    fine: 80 // the Proctors' fine: half a mark (6s 8d)
  };
  const WINKS_STAKE = { beginner: 3, normal: 6 }; // pennies a game with Squop

  // ── who's who (stand-in art until theirs arrives: docs/art-prompts.md) ──
  const PEOPLE = {
    lecturer: {
      title: 'The Bedel of the Schools',
      name: 'Mr Hobday',
      sprite: 'sprites/folk/bedel.png',
      face: 'sprites/folk/bedel_face.png'
    }, // keeps the lecture list, by its notice board
    examiner: {
      title: 'The Chair of Examiners',
      name: 'Professor Thorley',
      sprite: 'sprites/folk/examiner.png',
      face: 'sprites/folk/examiner_face.png'
    },
    partner: { title: 'Your Tutorial Partner', sprite: null }, // drawn from their made look (chars.partner)
    // the term's tutorial, in Dr Penhallow's rooms up Staircase III (room type tutorRooms)
    tutorRoom: {
      title: 'The Senior Tutor',
      name: 'Dr Penhallow',
      sprite: 'sprites/folk/tutor.png',
      face: 'portraits/small/tutor.jpg'
    },
    tutPartner: { title: 'Your Tutorial Partner', sprite: null },
    partnerLost: { title: 'Your Tutorial Partner', sprite: null },
    ashgrove: { title: 'The Sub-Warden of All Absent', name: 'Dr Edwin Ashgrove', sprite: null },
    fancy: {
      title: 'The Wrenford Fancy',
      name: 'Gentleman Jem',
      sprite: 'sprites/folk/boxer_jem.png',
      face: 'portraits/small/boxer_jem.jpg'
    },
    hooded: {
      title: 'A Hooded Figure',
      sprite: 'sprites/folk/hooded.png',
      face: 'portraits/small/hooded.jpg'
    },
    brawl: { title: 'Town v Gown', sprite: 'sprites/folk/townie.png', face: 'portraits/small/townie.jpg' },
    gateward: {
      title: 'A Failing Ward',
      sprite: 'sprites/folk/college_porter.png', // a college porter holding up the gatepost
      face: 'portraits/small/college_porter.jpg'
    },
    landlady: {
      title: "The Landlady of the Wren's Nest",
      name: 'Mrs Dorcas Pegg',
      sprite: 'sprites/folk/landlady.png',
      face: 'portraits/small/landlady.jpg'
    },
    // the Schools' field trip to Corvanthe (Trinity): the Master and your partner at the Wardgate, and the
    // Proctors' post that keeps undergraduates out of the city
    tripMaster: { title: 'The Master of the Schools', sprite: null }, // drawn from the roster's Weizan
    tripPartner: { title: 'Your Tutorial Partner', sprite: null },
    // the Laboratory's sample trip (after graduation): Fizzwick waiting at the Wardgate with his sample case
    labMaster: { title: 'The Master of the Laboratory', sprite: null }, // drawn from the roster's Fizzwick
    wardpost: {
      title: "The Proctors' Post at the Wardgate",
      name: 'the Senior Proctor',
      sprite: 'sprites/folk/proctor.png',
      face: 'portraits/small/proctor.jpg'
    },
    squop: {
      title: 'A Winks Player',
      name: 'Old Bartholomew "Squop" Finch',
      sprite: 'sprites/folk/squop.png',
      face: 'portraits/small/squop.jpg'
    }
  };
  // the brawl's townies keep the soldier's and archer's numbers but wear the user's townie
  const TOWNIE = 'sprites/folk/townie.png',
    TOWNIE_FACE = 'portraits/small/townie.jpg';
  const knows = role => !!PEOPLE[role];
  const isPartnerRole = r =>
    r === 'partner' || r === 'partnerLost' || r === 'tripPartner' || r === 'tutPartner';

  // ── the lecturers and what they say (each student hears their home element's and three electives') ──
  const LECT = {
    fire: {
      who: 'Dr Ignatius Pyle',
      text: dlg('LECT.fire.text')
    },
    water: {
      who: 'Miss Perpetua Wells',
      text: dlg('LECT.water.text')
    },
    air: {
      who: 'Professor Halcyon Drift',
      text: dlg('LECT.air.text')
    },
    earth: {
      who: 'Dr Agnes Barrow',
      text: dlg('LECT.earth.text')
    },
    lightning: {
      who: 'Dr Erasmus Fulmer',
      text: dlg('LECT.lightning.text')
    },
    ice: {
      who: 'Professor Ingrid Rime',
      text: dlg('LECT.ice.text')
    },
    arcane: {
      who: 'Dr Oriel Nightingale',
      text: dlg('LECT.arcane.text')
    },
    dark: {
      who: 'Dr Lavinia Crowe',
      text: dlg('LECT.dark.text')
    },
    wards: {
      who: 'Professor Ingrid Rime',
      text: dlg('LECT.wards.text')
    },
    unmaking: {
      who: 'Dr Oriel Nightingale',
      text: dlg('LECT.unmaking.text')
    }
  };
  const QUESTIONS = {
    wards: [
      [
        dlg('QUESTIONS.wards.what-unravels-a-ward-fastest'),
        dlg.list('QUESTIONS.wards.its-opposite-element'),
        0
      ],
      [dlg('QUESTIONS.wards.what-does-a-ward-stop'), dlg.list('QUESTIONS.wards.magic-never-blows'), 0]
    ],
    unmaking: [
      [
        dlg('QUESTIONS.unmaking.what-does-a-dispel-do'),
        dlg.list('QUESTIONS.unmaking.strips-an-enchantment'),
        0
      ],
      [
        dlg('QUESTIONS.unmaking.what-does-a-seal-do'),
        dlg.list('QUESTIONS.unmaking.the-dispel-only-breaks-the'),
        0
      ]
    ]
  };
  function lectQuestions(id, api) {
    if (QUESTIONS[id]) return QUESTIONS[id];
    const opp = api.elems[(api.elems.indexOf(id) + 4) % 8];
    const others = shuffle(api.elems.filter(e => e !== id && e !== opp)).slice(0, 3);
    const q1 = [
      dlg('lectQuestions.what-is-s-opposite-across', { Id: up(id) }),
      shuffle([opp].concat(others)).map(up)
    ];
    q1.push(q1[1].indexOf(up(opp)));
    const wrong = shuffle(Object.keys(RIDERS).filter(e => e !== id))
      .slice(0, 3)
      .map(e => RIDERS[e]);
    const opts = shuffle([RIDERS[id]].concat(wrong));
    const q2 = [
      dlg('lectQuestions.what-does-a-strong-strike', { Id: up(id) }),
      opts.map(up),
      opts.indexOf(RIDERS[id])
    ];
    return [q1, q2];
  }

  // ── state ──
  function Y(api) {
    const y = api.quest('year');
    y.primers = y.primers || {};
    y.prac = y.prac || {};
    y.lect = y.lect || {};
    y.ans = y.ans || {};
    y.plot = y.plot || {};
    y.box = y.box || 0;
    y.spars = y.spars || {};
    y.exams = y.exams || {};
    y.inc = y.inc || {};
    y.winks = y.winks || { wins: 0, losses: 0 };
    return y;
  }
  const W = api => api.quest('wren');
  const mg = api => api.magic && api.magic();
  // the Year runs for a made wizard who hasn't graduated (a roster wizard, or an old save, knows it all)
  const learning = api => {
    const m = mg(api);
    return !!m && !m.grad;
  };
  const term = api => Y(api).term || 0;
  const electives = api => {
    const m = mg(api);
    return m ? m.elems.filter(e => e !== api.homeElem()) : [];
  };
  const knowsCat = (api, c) => {
    const m = mg(api);
    return !m || m.cats.includes(c);
  };

  // what a term needs before its exam (and what's left), for the examiner and the journal
  function termNeeds(api) {
    const t = term(api),
      m = mg(api),
      y = Y(api),
      left = [];
    if (!m) return left;
    if (electives(api).length < Math.min(t, 3))
      left.push(
        dlg('termNeeds.learn-its-primer-its-lecture', {
          either:
            t === 1
              ? dlg('termNeeds.an-elective-element')
              : t === 2
                ? dlg('termNeeds.a-second-elective-element')
                : dlg('termNeeds.a-third-elective-element')
        })
      );
    if (t === 1 && !y.plot.b2)
      left.push(
        y.plot.b1
          ? dlg('termNeeds.keep-watch-in-founders-quad', { partnerName: partnerName(api) })
          : dlg('termNeeds.see-to-the-trouble-in')
      );
    if (t >= 2 && !m.cats.includes('protect')) left.push(dlg('termNeeds.learn-to-ward-the-lecture'));
    if (t >= 2 && !m.skin) left.push(dlg('termNeeds.learn-steelhide-the-master-of'));
    if (t === 2 && !y.plot.b4)
      left.push(
        y.plot.b3 ? dlg('termNeeds.go-down-into-the-undercroft') : dlg('termNeeds.see-what-mr-quill-wants')
      );
    if (t >= 3 && !m.cats.includes('dispel')) left.push(dlg('termNeeds.learn-to-dispel-dispels-primer'));
    if (t === 3 && !y.plot.b6 && !y.plot.b6go && tripStage(api) !== 'done')
      left.push(
        tripStage(api)
          ? dlg('termNeeds.go-on-the-schools-field', {
              either:
                tripStage(api) === 'muster'
                  ? dlg('termNeeds.the-master-is-waiting-at')
                  : dlg('termNeeds.stay-with-the-master')
            })
          : dlg('termNeeds.go-on-the-schools-field-2')
      );
    if (t === 3 && !y.plot.b6)
      left.push(
        y.plot.b5
          ? y.plot.b6go
            ? dlg('termNeeds.find-beneath-the-orrery-in', { partnerName: partnerName(api) })
            : dlg('termNeeds.finish-the-terms-work-then')
          : dlg('termNeeds.hear-what-aurelia-has-seen')
      );
    return left;
  }

  // ── characters made at run time: Wil / Nell (your partner) and Dr Ashgrove ──
  let made = null;
  function partnerName(api) {
    const h = api.hero();
    return h && h.sex === 'm' ? 'Nell' : 'Wil';
  }
  function partnerElem(api) {
    return api.barred() || 'water';
  }
  function ensureChars(api) {
    if (made) return made;
    const h = api.hero();
    if (!h) return Promise.resolve();
    const sex = h.sex === 'm' ? 'f' : 'm',
      name = partnerName(api) + ' Ashby';
    made = Promise.all([
      api.heroDef({
        name,
        sex,
        age: 'young',
        fig: sex === 'm' ? 'young_man_2' : 'young_woman_2',
        robe: 'Russet',
        trim: 'Bone',
        hair: 'Brown',
        skin: 'Fair',
        eyes: 'Hazel',
        elem: partnerElem(api)
      }),
      api.heroDef({
        name: 'Edwin Ashgrove',
        sex: 'm',
        age: 'old',
        fig: 'old_man_1',
        robe: 'Ash',
        trim: 'Silver',
        hair: 'Silver',
        skin: 'Pale',
        eyes: 'Grey',
        elem: 'arcane'
      })
    ])
      .then(([p, a]) => {
        // the user's art for them (tools/cut_townsfolk.py); the painted look keeps only its glow's colour,
        // moved to a raised fist (Wil, Nell) or the teacup (Ashgrove), as they carry no staff
        const art = (d, key, x, y) =>
          d &&
          Object.assign({}, d, {
            sprite: 'sprites/folk/' + key + '.png',
            face: 'portraits/small/' + key + '.jpg',
            spriteWidth: undefined,
            spriteHeight: undefined,
            glow: d.glow && Object.assign({}, d.glow, { x, y, r: 0.035, lamp: false })
          });
        p = sex === 'm' ? art(p, 'wil', 0.87, 0.22) : art(p, 'nell', 0.9, 0.22);
        a = art(a, 'ashgrove', 0.6, 0.15);
        if (p)
          api.registerChar(
            'partner',
            Object.assign({}, p, {
              title: 'A First-Year, of ' + up(partnerElem(api)),
              hp: 44,
              phys: { atk: 5 },
              hero: false,
              forbidden: [api.homeElem()].filter(Boolean),
              // Spellfist, their own ability as a companion (never in a duel): a punch and a spell of their
              // element at once, on a foe next to them. It takes a spare Damage sector (`spare`), so their
              // own element keeps its plain strike.
              compSpells: [
                {
                  id: 'spellfist',
                  name: 'Spellfist',
                  icon: '👊',
                  el: {
                    cat: 'damage',
                    kind: 'strike',
                    elem: partnerElem(api),
                    cost: 2,
                    tier: 2,
                    power: 8,
                    spellfist: true,
                    melee: true,
                    spare: true,
                    desc: 'A punch and a spell together, on a foe next to you: your fists (a Guard or a hide stops them) and a strike of your element, 5 / 8 / 12 (a ward stops it)'
                  }
                },
                // Stand By Me, their first lesson: a ward of their element on a friend, and they guard that
                // friend the same round (guardianOf in js/duel/rules/actions.js; on the battlescape, standing next to them)
                {
                  id: 'standbyme',
                  name: 'Stand By Me',
                  icon: '🤝',
                  el: {
                    cat: 'protect',
                    kind: 'ward',
                    elem: partnerElem(api),
                    cost: 6,
                    tier: 2,
                    power: 30,
                    standBy: true,
                    spare: true,
                    desc: 'A ward of your element on a friend, 18 / 30 / 45, and you guard them this round: blows at them are blocked and you riposte (on the field, stand next to them)'
                  }
                },
                // Clemency's Tide, learnt from their sister's Echo in The Slow Way (js/explore_clemency.js,
                // docs/clemency-design.md), never as a lesson: Water whatever their own element, on the Dispel
                // wheel, either way (executeTide in js/duel/rules/resolve.js)
                {
                  id: 'clemency',
                  name: "Clemency's Tide",
                  icon: '🌊',
                  el: {
                    cat: 'dispel',
                    kind: 'tide',
                    elem: 'water',
                    cost: 4,
                    tier: 2,
                    power: 10,
                    ward: 20,
                    spare: true,
                    desc: 'Clemency rises beside you. On a friend: washes off curses (1 / 2 / all) and raises a Water ward, 12 / 20 / 30. On a foe: a Water strike, 6 / 10 / 15, that drenches them and knocks them back a tile'
                  }
                }
              ]
            })
          );
        if (a)
          api.registerChar(
            'ashgrove',
            Object.assign({}, a, {
              title: 'Sub-Warden of All Absent',
              hp: 72,
              phys: { atk: 3 },
              hero: false,
              forbidden: ['dark'],
              arena: 'ruins'
            })
          );
      })
      .catch(e => {
        console.error(e);
        made = null;
      });
    return made;
  }
  // your partner learns as you do: their own element plus as many electives as you have, your wheels and rings
  const PARTNER_ELECTIVES = ['air', 'arcane', 'earth', 'ice', 'lightning', 'fire', 'dark', 'water'];
  function partnerKnown(api) {
    const m = mg(api) || { cats: ['damage', 'protect', 'dispel'], rings: 3, elems: [1, 2, 3, 4], skin: true };
    const own = partnerElem(api),
      ban = api.homeElem();
    const el = [own].concat(
      PARTNER_ELECTIVES.filter(e => e !== own && e !== ban).slice(0, Math.max(0, m.elems.length - 1))
    );
    return {
      glyphs: api.glyphs.map((_, i) => i),
      elems: el,
      cats: m.cats.slice(),
      rings: m.rings || 1,
      skin: !!m.skin
    };
  }
  function allyKnown(x, api) {
    return x.key === 'partner' ? partnerKnown(api) : undefined;
  }

  // ── titles and sprites ──
  function title(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (isPartnerRole(n.role)) return partnerName(api) + ' Ashby, ' + P.title.toLowerCase();
    if (n.role === 'tripMaster') return P.title + ' (' + masterName(api) + ')';
    if (n.role === 'labMaster') return P.title + ' (' + labName(api) + ')';
    return P.name ? P.title + ' (' + P.name + ')' : P.title;
  }
  function sprite(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (isPartnerRole(n.role)) {
      const c = api.chars.partner;
      return c && c.sprite;
    }
    if (n.role === 'tripMaster' || n.role === 'labMaster') {
      const c = api.chars[n.role === 'labMaster' ? LAB : MASTER];
      return c && c.sprite;
    }
    if (n.role === 'ashgrove') {
      const c = api.chars.ashgrove;
      return c && c.sprite;
    }
    return P.sprite;
  }

  // ── exams: the examiner calls spells, you cast them (practiseCast), then a viva for Finals ──
  const TIER_NAME = ['Lesser', '', 'Greater'];
  function callName(c) {
    const w = { damage: 'strike', protect: 'ward', dispel: 'dispel' }[c.cat];
    return (TIER_NAME[c.tier - 1] ? TIER_NAME[c.tier - 1] + ' ' : '') + w + ', ' + up(c.elem);
  }
  function examCalls(api, n) {
    const m = mg(api),
      rings = Math.min(2, m.rings || 1),
      all = [];
    for (const cat of m.cats)
      for (const elem of m.elems) for (let t = 1; t <= rings; t++) all.push({ cat, elem, tier: t });
    const out = [];
    let pool = shuffle(all);
    while (out.length < n) {
      if (!pool.length) pool = shuffle(all);
      out.push(pool.pop());
    }
    return out;
  }
  function runExam(api, kind, done) {
    const y = Y(api),
      n = kind === 'finals' ? 10 : 6,
      need = Math.ceil(n * 0.7),
      calls = examCalls(api, n),
      who = 'Professor Thorley';
    const tries = (y.exams[kind + 'Tries'] = (y.exams[kind + 'Tries'] || 0) + 1);
    api.save();
    let i = 0,
      score = 0;
    const next = last => {
      if (i >= n) {
        done(score >= need, score, n, tries);
        return;
      }
      const c = calls[i];
      api.dialog(
        who + ' · ' + (kind === 'finals' ? 'Finals' : 'Collections') + ' · ' + (i + 1) + ' of ' + n,
        (last || '') +
          '"' +
          callName(c) +
          '."' +
          (i === 0 ? '\n\n' + dlg('runExam.cast-each-call-as-its', { need, n }) : ''),
        [
          {
            label: dlg('runExam.cast-it'),
            fn: async () => {
              const ok = await api.practise(c);
              if (ok) score++;
              i++;
              next(
                (ok ? dlg('runExam.a-nod-and-a-mark') : dlg('runExam.a-pause-and-a-different')) +
                  ' ' +
                  score +
                  ' of ' +
                  i +
                  '.\n\n'
              );
            }
          }
        ]
      );
    };
    next('');
  }

  // ── talk ──
  function talk(n, api) {
    if (!PEOPLE[n.role]) return false;
    if (n.role === 'labMaster') return talkSamples(n, api);
    if (n.role === 'tripMaster' || n.role === 'tripPartner' || n.role === 'wardpost') return talkTrip(n, api);
    const y = Y(api),
      say = (t, x, ch) => api.dialog(t || title(n, api), x, ch || []),
      me = api.wizName();
    switch (n.role) {
      case 'lecturer': {
        if (!(W(api).stage >= 2)) {
          say(null, dlg('talk.lecturer.a-board-of-lecture-notices'));
          return true;
        }
        if (!learning(api)) {
          say(null, dlg('talk.lecturer.the-lecture-list-for-the'));
          return true;
        }
        const t = Math.max(1, term(api)),
          home = api.homeElem(),
          ban = api.barred(),
          el = electives(api);
        const heardElect = api.elems.filter(e => e !== home && y.lect[e]).length,
          allowed = Math.min(3, t);
        const list = [];
        const add = (id, label, ok, why) =>
          list.push({
            label: (y.lect[id] ? '✓ ' : '') + label + (ok ? '' : ' (' + why + ')'),
            disabled: !ok,
            fn: () => lecture(api, id)
          });
        add(home, dlg('talk.lecturer.on-your-element', { who: LECT[home].who, Home: up(home) }), true);
        for (const e of api.elems) {
          if (e === home || e === ban) continue;
          const free = y.lect[e] || heardElect < allowed;
          add(
            e,
            LECT[e].who + ': On ' + up(e),
            free,
            heardElect >= 3 ? dlg('talk.lecturer.your-timetable-is-full') : 'next term'
          );
        }
        add('wards', LECT.wards.who + ': On Wards', t >= 2, 'Hilary term');
        add('unmaking', LECT.unmaking.who + ': On Unmaking', t >= 3, 'Trinity term');
        say(
          dlg('talk.lecturer.the-lecture-list'),
          dlg('talk.lecturer.the-examination-schools-lecture', {
            either: t ? TERMS[Math.min(3, t)] + ' term. ' : '',
            allowed,
            s: allowed > 1 ? 's' : '',
            heardElect,
            Ban: up(ban)
          }),
          list.concat({ label: dlg('talk.lecturer.not-now') })
        );
        return true;
      }

      case 'examiner': {
        if (!learning(api)) {
          say(null, dlg('talk.examiner.professor-thorley-small-and'));
          return true;
        }
        const t = term(api);
        if (!t) {
          say(null, dlg('talk.examiner.professor-thorley-small-and-2'));
          return true;
        }
        const left = termNeeds(api),
          kind = t >= 3 ? 'finals' : 'coll' + t,
          label = t >= 3 ? 'Finals' : 'Collections';
        if (left.length) {
          say(
            null,
            dlg('talk.examiner.professor-thorley-looks-up-from', {
              terms: TERMS[t],
              label,
              left: left.join('; ')
            })
          );
          return true;
        }
        say(
          null,
          dlg('talk.examiner.professor-thorley-uncaps-a-pen', {
            me,
            label,
            either: t >= 3 ? dlg('talk.examiner.ten-calls-then-a-viva') : dlg('talk.examiner.six-calls')
          }),
          [
            {
              label: dlg('talk.examiner.sit', { label }),
              fn: () =>
                runExam(api, kind, (pass, score, n, tries) => {
                  if (!pass) {
                    say(null, dlg('talk.examiner.of-professor-thorley-writes', { score, n }));
                    return;
                  }
                  if (t >= 3) {
                    viva(api, tries);
                    return;
                  }
                  y.exams[kind] = true;
                  y.term = t + 1;
                  api.addMoney(REWARD.coll.purse + (tries === 1 ? REWARD.first : 0));
                  api.addPotions(REWARD.coll.potions);
                  if (t === 1) api.learn({ rings: 2 });
                  api.save();
                  say(
                    null,
                    dlg('talk.examiner.of-passed-professor-thorley-signs', {
                      score,
                      n,
                      either: tries === 1 ? dlg('talk.examiner.and-at-the-first-sitting') : '',
                      either2: t === 1 ? dlg('talk.examiner.you-may-cast-at-the') + ' ' : '',
                      terms: TERMS[t + 1]
                    })
                  );
                  api.toast(
                    dlg('talk.examiner.collections-passed-potions-term', {
                      purse: Money.say(REWARD.coll.purse + (tries === 1 ? REWARD.first : 0)),
                      potions: REWARD.coll.potions,
                      either: t === 1 ? ' ' + dlg('talk.examiner.middle-ring-unlocked') : '',
                      terms: TERMS[t + 1]
                    })
                  );
                })
            },
            { label: dlg('talk.examiner.not-yet') }
          ]
        );
        return true;
      }

      case 'partner':
        return talkPartner(n, api);
      case 'tutorRoom':
      case 'tutPartner':
        return talkTutorial(n, api);
      case 'partnerLost':
      case 'ashgrove':
        return talkFinale(n, api);

      case 'fancy': {
        const rungs = ['boxer_tolley', 'boxer_meg', 'boxer_horace', 'boxer_jem'];
        // the coach hints, he doesn't tell: you learn a boxer's pattern by watching it (the patterns: fighters.json)
        const tips = dlg.list('talk.fancy.tolley-says-the-head-porter');
        const r = y.box;
        if (!(W(api).stage >= 2)) {
          say(null, dlg('talk.fancy.a-chalked-ring-in-the'));
          return true;
        }
        if (r >= rungs.length) {
          say(null, dlg('talk.fancy.gentleman-jem-bows-the-champion'), [
            { label: dlg('talk.fancy.a-friendly-bout-with-jem'), fn: () => box(api, 'boxer_jem', false) },
            { label: dlg('talk.fancy.not-now') }
          ]);
          return true;
        }
        const f = api.fighters[rungs[r]] || {},
          nm = (f.name || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        say(
          null,
          dlg('talk.fancy.purse-a-win-beat-the', {
            either: r
              ? dlg('talk.fancy.next-on-the-card', { nm })
              : dlg('talk.fancy.a-chalked-ring-in-the-2', { nm }),
            tips: tips[r],
            box: Money.say(REWARD.box)
          }),
          [
            { label: dlg('talk.fancy.box', { nm }), fn: () => box(api, rungs[r], true) },
            { label: dlg('talk.fancy.not-now') }
          ]
        );
        return true;
      }

      case 'hooded': {
        say(null, dlg('talk.hooded.a-figure-in-a-dark'), [
          {
            label: dlg('talk.hooded.put-up-your-fists'),
            fn: () =>
              api.battle({
                title: 'Bulldogs!',
                fists: true,
                foes: [
                  { key: 'halberdier', level: 0, name: 'Bulldog Pike' },
                  { key: 'halberdier', level: 0, name: 'Bulldog Crane' }
                ],
                text: {
                  winTitle: 'Over the Wall',
                  win: dlg('talk.hooded.you-leave-two-bulldogs-sitting'),
                  loseTitle: 'Caught',
                  lose: dlg('talk.hooded.the-bulldogs-march-you-to')
                },
                onWin: () => {
                  y.plot.b2 = true;
                  api.dropNpc('hooded');
                  api.save();
                  api.toast(dlg('talk.hooded.clue-an-iron-key-stamped'));
                },
                onLose: () => {
                  y.plot.b2 = true;
                  api.addMoney(-REWARD.fine);
                  api.dropNpc('hooded');
                  api.save();
                  api.toast(dlg('talk.hooded.fined-half-a-mark-clue', { fine: Money.say(REWARD.fine) }));
                }
              })
          },
          {
            label: dlg('talk.hooded.run'),
            fn: () => {
              api.toast(dlg('talk.hooded.you-slip-away-theyll-be'));
              api.dropNpc('hooded');
            }
          }
        ]);
        return true;
      }

      case 'brawl': {
        say(null, dlg('talk.brawl.outside-the-bird-and-bell'), [
          {
            label: dlg('talk.brawl.step-in'),
            fn: () =>
              api.battle({
                title: 'Town v Gown!',
                from: 'brawl', // they were standing right there
                fists: true,
                foes: [
                  { key: 'soldier', level: 0, name: 'A Townie', sprite: TOWNIE, face: TOWNIE_FACE },
                  { key: 'archer', level: 0, name: 'His Mate', sprite: TOWNIE, face: TOWNIE_FACE }
                ],
                text: {
                  winTitle: 'Town Nil, Gown One',
                  win: dlg('talk.brawl.they-pick-themselves-up-and'),
                  loseTitle: 'Gown Nil',
                  lose: dlg('talk.brawl.you-come-round-in-the')
                },
                onWin: () => {
                  api.addMoney(REWARD.brawl);
                  endIncident(api);
                  api.toast('+' + Money.say(REWARD.brawl));
                },
                onLose: () => {
                  endIncident(api);
                }
              })
          },
          {
            label: dlg('talk.brawl.fetch-a-bulldog-instead'),
            fn: () => {
              endIncident(api);
              api.toast(dlg('talk.brawl.by-the-time-the-bulldog'));
            }
          }
        ]);
        return true;
      }

      case 'gateward': {
        const m = mg(api),
          can = !m || m.cats.includes('protect');
        say(null, dlg('talk.gateward.a-college-porter-is-pressed'), [
          {
            label: can ? dlg('talk.gateward.raise-a-ward-on-the') : dlg('talk.gateward.you-cant-ward-yet'),
            disabled: !can,
            fn: async () => {
              const ok = await api.practise({ cat: 'protect', elem: api.homeElem() || 'arcane', tier: 2 });
              if (ok) {
                api.addMoney(REWARD.gate);
                endIncident(api);
                api.toast(dlg('talk.gateward.the-ward-holds-from-a', { gate: Money.say(REWARD.gate) }));
              } else
                say(null, dlg('talk.gateward.your-ward-sputters-the-porter'), [
                  { label: dlg('talk.gateward.again'), fn: () => talk(n, api) }
                ]);
            }
          },
          { label: dlg('talk.gateward.not-my-college'), fn: () => {} }
        ]);
        return true;
      }

      case 'landlady': {
        say(null, dlg('talk.landlady.mrs-pegg-broad-and-rosy'), [
          {
            label: dlg('talk.landlady.ask-about-the-regulars'),
            fn: () => say(null, dlg('talk.landlady.the-scholars-drink-in-the'))
          },
          { label: dlg('talk.landlady.not-now') }
        ]);
        return true;
      }

      case 'squop': {
        const w = y.winks,
          normal = w.wins >= 2,
          stake = normal ? WINKS_STAKE.normal : WINKS_STAKE.beginner,
          rules = normal ? 'normal' : 'beginner';
        say(
          null,
          dlg('talk.squop.a-little-old-man-in', {
            either: normal
              ? dlg('talk.squop.youve-beaten-me-twice-proper')
              : dlg('talk.squop.beginners-rules-for-a-beginner'),
            either2:
              w.wins || w.losses
                ? '\n\n' + dlg('talk.squop.youre-against-squop', { wins: w.wins, losses: w.losses })
                : ''
          }),
          [
            {
              label: dlg('talk.squop.play-for', { stake: Money.say(stake) }),
              disabled: api.purse() < stake,
              fn: () => {
                if (!window.ExplorePub) {
                  api.toast(dlg('talk.squop.the-winks-table-is-being'));
                  return;
                }
                window.ExplorePub.play(api, { rules, stake, foeName: 'Squop' }).then(r => {
                  if (!r) return;
                  if (r.won) {
                    w.wins++;
                    api.addMoney(stake);
                    api.toast(dlg('talk.squop.you-beat-squop', { stake: Money.say(stake) }));
                  } else {
                    w.losses++;
                    api.addMoney(-stake);
                    api.toast('Squop wins. -' + Money.say(stake));
                  }
                  api.save();
                });
              }
            },
            {
              label: dlg('talk.squop.ask-about-the-rules'),
              fn: () => say(null, dlg('talk.squop.same-as-the-duel-a'))
            },
            { label: dlg('talk.squop.not-now') }
          ]
        );
        return true;
      }
    }
    return false;
  }

  // ── a lecture: the lecturer's piece, then two questions (a potion for both right, the first time) ──
  function lecture(api, id) {
    const y = Y(api),
      L = LECT[id],
      qs = lectQuestions(id, api),
      h = api.hero(),
      me = h && h.name ? h.name.split(' ')[0] : api.wizName();
    // in the theatre the lecture is given live (js/explore_lecture.js), then the lecturer asks the questions
    const XL = window.ExploreLecture,
      room = api.room && api.room();
    const run =
      XL && room && room.theatre
        ? XL.play(api, id, L, { partner: !!(y.plot.met && api.chars.partner) })
        : null;
    if (run) {
      run.then(end => {
        const face = XL.face();
        api.face(face);
        ask(0, 0, end, face);
      });
      return;
    }
    api.dialog(L.who, L.text, [{ label: dlg('lecture.take-notes'), fn: () => ask(0, 0) }]);
    function ask(i, right, end, face) {
      if (i >= qs.length) {
        const fresh = !y.lect[id];
        y.lect[id] = true;
        const prize = fresh && right === qs.length && !y.ans[id];
        if (fresh) y.ans[id] = right;
        if (prize)
          api.addItem ? api.addItem('potionLesser', REWARD.lectPotion) : api.addPotions(REWARD.lectPotion);
        api.save();
        const next =
          id === 'wards'
            ? dlg('lecture.fizzwick-will-see-your-first')
            : id === 'unmaking'
              ? dlg('lecture.learn-dispels-glyphs-in-the')
              : id === api.homeElem()
                ? ''
                : dlg('lecture.learn-its-glyphs-in-the', { Id: up(id) });
        const close = () => {
          if (face) api.face(face);
          api.dialog(
            L.who,
            dlg('lecture.the-lecture-ends-the-benches', {
              either:
                right === qs.length
                  ? dlg('lecture.quite-right')
                  : dlg('lecture.of-read-your-notes', { right, qs_length: qs.length }),
              either2: next ? '\n\n' + next : ''
            }),
            []
          );
          api.toast(
            (fresh ? dlg('lecture.lecture-heard') + ' ' : dlg('lecture.heard-again') + ' ') +
              (id === 'wards' ? 'On Wards' : id === 'unmaking' ? 'On Unmaking' : 'On ' + up(id)) +
              (prize ? ' ' + dlg('lecture.1-potion-for-answering-well') : '')
          );
        };
        if (end) end(close);
        else close();
        return;
      }
      const [q, opts, good] = qs[i];
      if (face) api.face(face);
      const lead = end && i === 0 ? dlg('lecture.now-then-you', { me }) + ' ' : '';
      api.dialog(
        L.who,
        lead + q,
        opts.map((o, j) => ({ label: o, fn: () => ask(i + 1, right + (j === good ? 1 : 0), end, face) }))
      );
    }
  }

  // ── the Boxing Club ──
  function box(api, key, ladder) {
    const y = Y(api),
      f = api.fighters[key] || {};
    api.spar({
      fists: true,
      foes: [{ key, level: 0 }],
      text: {
        winTitle: 'Bout to You',
        win: dlg('box.the-crowd-round-the-ropes', {
          either:
            key === 'boxer_jem' && ladder
              ? dlg('box.gentleman-jem-picks-himself-up')
              : dlg('box.gentleman-jem-holds-up-your')
        }),
        loseTitle: 'Down',
        lose: dlg('box.you-sit-on-the-chalk')
      },
      onWin: () => {
        if (!ladder) return;
        y.box++;
        api.addMoney(REWARD.box);
        if (key === 'boxer_jem') {
          api.learn({ atk: 1 });
          api.toast(dlg('box.champion-of-the-wrenford-fancy', { box: Money.say(REWARD.box) }));
        } else api.toast(dlg('box.won-the-bout', { box: Money.say(REWARD.box) }));
        api.save();
      }
    });
  }

  // ── your tutorial partner ──
  // the term's spar for the wager: once a term, when you've learnt the wheel it's for
  function termSparDue(api) {
    const y = Y(api),
      t = term(api),
      m = mg(api);
    return (
      t >= 1 &&
      t <= 3 &&
      !y.spars[t] &&
      (t === 1
        ? m && m.cats.includes('damage')
        : t === 2
          ? m && m.cats.includes('protect')
          : m && m.cats.includes('dispel'))
    );
  }
  function sparChoice(api, label) {
    const y = Y(api),
      P = partnerName(api),
      t = term(api);
    return {
      label,
      fn: () =>
        api.spar({
          foes: [{ key: 'partner', wizard: true, known: partnerKnown(api) }],
          text: {
            winTitle: 'Bout to You',
            win: dlg('talkPartner.laughs-from-the-floor-all', { partner: P }),
            loseTitle: P + ' Wins',
            lose: dlg('talkPartner.ha-mine-helps-you-up', { partner: P })
          },
          onWin: () => {
            if (!y.spars[t] && t >= 1 && t <= 3) {
              y.spars[t] = true;
              api.addMoney(REWARD.partner);
              api.toast(
                dlg('talkPartner.won-the-terms-spar-with', {
                  partner: P,
                  partner2: Money.say(REWARD.partner)
                })
              );
              api.save();
            }
          }
        })
    };
  }
  // once they've joined your party they aren't in Founders' Quad (away), so they spar from beside you
  function allyChoices(al, api) {
    if (al.key !== 'partner' || al.wounded || !api.hero() || api.mapId() !== 'wrenford') return [];
    return [
      sparChoice(
        api,
        termSparDue(api) ? dlg('talkPartner.spar-for-the-term-half') : dlg('talkPartner.a-friendly-spar')
      )
    ];
  }
  // who isn't at their usual place just now (read live by ExploreFolk.absent)
  function away(n, api) {
    // Wil / Nell, once they've joined you: walking behind you, or waiting at a companion's home
    if (n.role === 'partner') return api.inParty('partner');
    if (n.role === 'tutPartner') return api.withYou('partner'); // came up the stairs with you
    return (
      api.mapId() === 'wrenford' &&
      ((n.role === 'weizan' && onTrip(api)) || (n.role === 'fizzwick' && onSamples(api)))
    );
  }
  function talkPartner(n, api) {
    const y = Y(api),
      P = partnerName(api),
      me = api.wizName(),
      t = term(api),
      home = api.homeElem(),
      pe = partnerElem(api);
    if (!api.chars.partner) {
      ensureChars(api);
      api.dialog(title(n, api), dlg('talkPartner.hang-on-im-all-over', { partner: P }), []);
      return true;
    }
    const sparDue = termSparDue(api),
      spar = label => sparChoice(api, label);
    if (!y.plot.met) {
      y.plot.met = true;
      api.save();
      api.dialog(
        title(n, api),
        dlg('talkPartner.a-freckled-student-in-a', { partner: P, Pe: up(pe), Home: up(home || 'arcane') }),
        [{ label: dlg('talkPartner.youre-on') }]
      );
      return true;
    }
    let line;
    if (y.plot.b6) line = dlg('talkPartner.looks-better-than-they-have', { me, partner: P });
    else if (y.plot.b5) line = dlg('talkPartner.wont-quite-meet-your-eye', { partner: P });
    else if (y.plot.b4) line = dlg('talkPartner.a-ledger-marked-a-a', { partner: P });
    else if (y.plot.b1) line = dlg('talkPartner.an-echo-in-wrenford-in', { partner: P });
    else line = dlg('talkPartner.term-library-lectures-laboratory', { terms: TERMS[Math.max(1, t)], me });
    const ch = [];
    if (sparDue) ch.push(spar(dlg('talkPartner.spar-for-the-term-half')));
    else if (t >= 1 && !y.plot.b6) ch.push(spar(dlg('talkPartner.a-friendly-spar')));
    else if (y.plot.b6) ch.push(spar(dlg('talkPartner.a-friendly-spar')));
    if (y.plot.b1 && !y.plot.b2)
      ch.unshift({
        label: dlg('talkPartner.keep-watch-in-founders-quad'),
        fn: () => {
          api.setClock(22 * 60);
          plotNpcs(api);
          api.dialog(title(n, api), dlg('talkPartner.somebody-brought-that-echo-here', { partner: P }), []);
        }
      });
    ch.push({ label: dlg('talkPartner.not-now') });
    api.dialog(
      title(n, api),
      line +
        (y.plot.b1 && !y.plot.b2 ? '\n\n' + dlg('talkPartner.want-to-keep-watch-tonight') : '') +
        (sparDue ? '\n\n' + dlg('talkPartner.spar-this-terms-bout-half') : ''),
      ch
    );
    return true;
  }

  // ── tutorials: once a term, in Dr Penhallow's rooms with your partner (a cutscene) ──
  // Up Staircase III in the corner of Founders' Quad (a door from doors(), room type tutorRooms). Walk in
  // while the term's tutorial is due and it plays: a little talk with the Tutor and your partner (a choice
  // or two, which only change what's said), a piece of lore, "Right. Let's get to the work.", a fade, and
  // an hour later you come down the stairs with next term's essay title. Nothing to pass and nothing paid:
  // it's there for the story (the lore and the All Absent thread). y.tut[term] marks it heard.
  const TUT_DOOR = 'tutor',
    TUT_ROOM = 'room:wrenford#' + TUT_DOOR;
  const TUT_HOUR = 60; // a tutorial takes an hour
  let tutRunning = false;
  function tutorialDue(api) {
    const y = Y(api),
      t = term(api);
    return learning(api) && t >= 1 && t <= 3 && !(y.tut && y.tut[t]);
  }
  // who's in the rooms: Dr Penhallow always; your partner only while the tutorial is due (once you've met)
  function tutorialRoom(api) {
    const y = Y(api);
    if (!(tutorialDue(api) && y.plot.met && api.chars.partner)) api.dropNpc('tutPartner');
    if (!tutorialDue(api) || !y.plot.met || tutRunning) return;
    setTimeout(() => {
      if (api.mapId() === TUT_ROOM && tutorialDue(api) && !tutRunning) runTutorial(api);
    }, 700);
  }
  function talkTutorial(n, api) {
    const y = Y(api),
      P = partnerName(api),
      D = dlg('talkTutorial.the-senior-tutor-dr-penhallow'),
      t = term(api);
    if (tutorialDue(api) && y.plot.met && api.chars.partner) {
      runTutorial(api);
      return true;
    }
    if (n.role === 'tutPartner') {
      api.dialog(title(n, api), dlg('talkTutorial.tutPartner.go-on-sit-down-she'), []);
      return true;
    }
    api.face(PEOPLE.tutorRoom.face);
    if (tutorialDue(api)) api.dialog(D, dlg('talkTutorial.a-tutorial-needs-two-dr', { partner: P }), []);
    else if (t >= 4 || !learning(api)) api.dialog(D, dlg('talkTutorial.no-more-tutorials-im-afraid'), []);
    else api.dialog(D, dlg('talkTutorial.same-time-next-term-dr'), []);
    return true;
  }
  function runTutorial(api) {
    if (tutRunning) return;
    const y = Y(api),
      t = term(api),
      h = api.hero(),
      c = {
        P: partnerName(api),
        me: h && h.name ? h.name.split(' ')[0] : api.wizName(),
        home: up(api.homeElem() || 'arcane'),
        pe: up(partnerElem(api)),
        plot: y.plot,
        winks: (y.winks && y.winks.wins) || 0,
        been: n => !!(y.tut && y.tut[n]), // whether you came to an earlier term's
        // what you've read in the Library: a book that fits the essay gets a word in the next tutorial
        read: id => (api.booksRead ? api.booksRead() : []).includes(id),
        readAny: re => (api.booksRead ? api.booksRead() : []).some(id => re.test(id))
      },
      script = TUTORIALS[t] && TUTORIALS[t](c).filter(Boolean);
    if (!script) return;
    tutRunning = true;
    const who = {
      T: [dlg('runTutorial.the-senior-tutor-dr-penhallow'), PEOPLE.tutorRoom.face],
      P: [c.P + ' Ashby', (api.chars.partner && api.chars.partner.face) || null],
      N: [dlg('runTutorial.dr-penhallows-rooms'), null]
    };
    const steps = script.slice();
    let i = 0,
      working = false;
    const next = () => {
      if (i >= steps.length) return;
      const s = steps[i++];
      if (s === WORK) {
        // the work itself happens off stage: fade out, an hour on, fade back in
        working = true;
        api
          .fadeThrough(() => api.passTime(TUT_HOUR), 900)
          .then(() => {
            working = false;
            next();
          });
        return;
      }
      if (s === DONE) {
        tutRunning = false;
        y.tut = y.tut || {};
        y.tut[t] = true;
        api.dropNpc('tutPartner');
        api.save();
        api.toast(dlg('runTutorial.tutorial-done-an-hour-with', { terms: TERMS[t] }));
        return next();
      }
      const [w, text, opts] = s;
      api.face(who[w][1]);
      api.dialog(
        who[w][0],
        text,
        opts
          ? opts.map(([label, reply]) => ({
              label,
              fn: () => {
                steps.splice(i, 0, ...(reply || []));
                next();
              }
            }))
          : [{ label: steps[i] === DONE ? dlg('runTutorial.leave') : '▸', fn: next }]
      );
    };
    next();
    // if the box is closed partway (tapped away), talking to either of them starts it again
    setTimeout(function watch() {
      if (!tutRunning) return;
      if (api.mapId() !== TUT_ROOM || (!working && !api.dialogOpen())) {
        tutRunning = false;
        return;
      }
      setTimeout(watch, 500);
    }, 500);
  }
  const WORK = { work: true },
    DONE = { done: true };
  // Reading round the essay (optional, the user's choice over a graded reading list): a Remnant or
  // Cabinet book that fits the essay title gets a few lines in the next tutorial. The first that fits, in
  // order; nothing if you've read none of them. Term 1 has no essay yet, so it's the Statutes' own books.
  const READING = {
    1: [
      [
        'W2',
        c => [
          ['T', dlg('READING.1.youve-read-the-commentary-i')],
          ['P', dlg('READING.1.you-wrote-in-a-library')],
          ['T', dlg('READING.1.i-wrote-the-library')]
        ]
      ],
      ['W7', c => [['T', dlg('READING.1.mr-quill-tells-me-you')]]],
      [
        /^[GS]\d/,
        c => [
          ['T', dlg('READING.1.mr-quill-says-youve-been')],
          ['P', dlg('READING.1.theres-an-upstairs')]
        ]
      ]
    ],
    // the essay: "None that cannot be undone." Discuss.
    2: [
      [
        'W7',
        c => [
          ['T', dlg('READING.2.you-ended-your-essay-on')],
          ['P', dlg('READING.2.thats-the-end-thats-a')],
          ['T', dlg('READING.2.its-the-only-good-one')]
        ]
      ],
      [
        'W4',
        c => [
          ['T', dlg('READING.2.you-argued-from-on-opposites', { partner: c.P })],
          ['P', dlg('READING.2.im-a-proof')],
          ['T', dlg('READING.2.youre-a-footnote-sit-down')]
        ]
      ],
      ['W2', c => [['T', dlg('READING.2.you-leaned-on-the-commentary')]]],
      ['W1', c => [['T', dlg('READING.2.you-opened-with-the-founding')]]]
    ],
    // the essay: "Is spill a commodity, or a remains?"
    3: [
      [
        'W5',
        c => [
          ['T', dlg('READING.3.your-spill-essay-you-used')],
          ['P', dlg('READING.3.quietly-clems-in-volume-nine')]
        ]
      ],
      [
        'W6',
        c => [
          ['T', dlg('READING.3.you-quoted-on-echoes-you')],
          ['P', dlg('READING.3.interrupting-i-like-that-better')]
        ]
      ],
      [
        'S1',
        c => [
          ['T', dlg('READING.3.you-went-up-to-the')],
          ['P', dlg('READING.3.so-its-a-rock-rocks')]
        ]
      ],
      ['L4', c => [['T', dlg('READING.3.you-quoted-on-quintessence-that')]]]
    ]
  };
  function readingLine(c, t) {
    if (t > 1 && !c.been(t - 1)) return []; // you weren't there to be set the essay
    for (const [id, f] of READING[t] || [])
      if (typeof id === 'string' ? c.read(id) : c.readAny(id)) return f(c);
    return [];
  }
  // one per term; c: P (Wil / Nell), me, home and pe (your element and your partner's), plot, winks.
  // A step is [who, text] (T the Tutor, P your partner, N narration) or [who, text, [[choice, [steps]], …]]
  const TUTORIALS = {
    1: c => [
      ['N', dlg('TUTORIALS.1.two-flights-up-staircase-iii', { partner: c.P })],
      [
        'T',
        dlg('TUTORIALS.1.sit-has-been-telling-me', { me: c.me, partner: c.P }),
        [
          [
            dlg('TUTORIALS.1.i-love-it-here'),
            [
              ['P', dlg('TUTORIALS.1.course-you-do-youve-not')],
              ['T', dlg('TUTORIALS.1.good-its-meant-to-be')]
            ]
          ],
          [
            dlg('TUTORIALS.1.its-very-quiet'),
            [
              ['T', dlg('TUTORIALS.1.yes-we-chose-it-for')],
              c.plot.b1
                ? ['P', dlg('TUTORIALS.1.apart-from-the-echo-in')]
                : ['P', dlg('TUTORIALS.1.give-it-time-im-here')],
              c.plot.b1 ? ['T', dlg('TUTORIALS.1.a-pause-a-little-too')] : null
            ].filter(Boolean)
          ],
          [
            dlg('TUTORIALS.1.the-library-is-the-best'),
            [
              ['T', dlg('TUTORIALS.1.mr-quill-will-be-unbearable')],
              ['P', dlg('TUTORIALS.1.ive-been-in-once-he')]
            ]
          ]
        ]
      ],
      ['T', dlg('TUTORIALS.1.now-youll-have-seen-the')],
      ['P', dlg('TUTORIALS.1.dont-be-clever-everyone-knows')],
      ...readingLine(c, 1),
      [
        'T',
        dlg('TUTORIALS.1.everyone-knows-it-nobody-keeps'),
        [
          [dlg('TUTORIALS.1.so-we-can-spar'), [['T', dlg('TUTORIALS.1.partly-it-keeps-the-schools')]]],
          [dlg('TUTORIALS.1.because-were-opposites'), [['T', dlg('TUTORIALS.1.closer')]]],
          [
            dlg('TUTORIALS.1.because-nobody-else-would-have', { partner: c.P }),
            [
              ['P', dlg('TUTORIALS.1.oi')],
              ['T', dlg('TUTORIALS.1.that-too-but-no')]
            ]
          ]
        ]
      ],
      ['T', dlg('TUTORIALS.1.a-working-is-a-promise', { home: c.home, partner: c.P, pe: c.pe })],
      ['P', dlg('TUTORIALS.1.quietly-orrin-could-have')],
      ['T', dlg('TUTORIALS.1.orrin-could-only-say-no', { me: c.me, partner: c.P })],
      WORK,
      ['N', dlg('TUTORIALS.1.an-hour-later-you-come')],
      ['P', dlg('TUTORIALS.1.im-going-to-write-mine')],
      DONE
    ],
    2: c => [
      // missed Michaelmas's: no essay to hand back, and the gist of what you weren't there for
      ...(c.been(1)
        ? [
            ['N', dlg('TUTORIALS.2.snow-on-the-quad-dr', { partner: c.P })],
            ['T', dlg('TUTORIALS.2.your-essays-yours-was-sound', { me: c.me, partner: c.P })],
            ['P', dlg('TUTORIALS.2.it-had-a-thesis')]
          ]
        : [
            ['N', dlg('TUTORIALS.2.snow-on-the-quad-missed', { partner: c.P })],
            ['T', dlg('TUTORIALS.2.the-armchair-was-yours', { me: c.me, partner: c.P })],
            ['P', dlg('TUTORIALS.2.i-had-to-answer-everything', { partner: c.P })]
          ]),
      [
        'T',
        c.been(1)
          ? dlg('TUTORIALS.2.it-had-a-left-hook', { me: c.me })
          : dlg('TUTORIALS.2.what-you-missed', { me: c.me, partner: c.P }),
        [
          [
            dlg('TUTORIALS.2.i-stayed-and-read'),
            [
              ['T', dlg('TUTORIALS.2.commendable-dull-but-commendable')],
              ['P', dlg('TUTORIALS.2.bet-mr-quill-liked-that')]
            ]
          ],
          [
            dlg('TUTORIALS.2.i-played-winks-at-the'),
            [
              c.winks
                ? ['P', dlg('TUTORIALS.2.you-beat-squop-nobody-beats')]
                : ['P', dlg('TUTORIALS.2.did-squop-take-your-money')],
              ['T', dlg('TUTORIALS.2.that-man-has-had-half')]
            ]
          ],
          [
            dlg('TUTORIALS.2.how-was-yours', { partner: c.P }),
            [
              ['P', dlg('TUTORIALS.2.out-on-the-road-with')],
              ['T', dlg('TUTORIALS.2.gently-no')]
            ]
          ]
        ]
      ],
      ...readingLine(c, 2),
      ['T', dlg('TUTORIALS.2.today-quintessence-youve-seen-widow')],
      ['P', dlg('TUTORIALS.2.so-every-crystals-a-bit')],
      [
        'T',
        dlg('TUTORIALS.2.that-is-one-reading-the'),
        [
          [
            dlg('TUTORIALS.2.its-only-magic-they-walk'),
            [
              ['P', dlg('TUTORIALS.2.a-long-look-at-you')],
              ['T', dlg('TUTORIALS.2.a-defensible-position')]
            ]
          ],
          [
            dlg('TUTORIALS.2.its-part-of-someone-it'),
            [
              ['P', dlg('TUTORIALS.2.try-saying-that-on-the')],
              ['T', dlg('TUTORIALS.2.also-defensible-you-will-be')]
            ]
          ],
          [dlg('TUTORIALS.2.i-dont-know'), [['T', dlg('TUTORIALS.2.the-only-honest-answer-anyone')]]]
        ]
      ],
      ['T', dlg('TUTORIALS.2.all-absent-keeps-the-notes')],
      c.plot.b4
        ? ['P', dlg('TUTORIALS.2.too-quickly-hes-kind-dr')]
        : ['P', dlg('TUTORIALS.2.hes-kind-dr-ashgrove-he')],
      ['T', dlg('TUTORIALS.2.he-is-kind-its-hard', { partner: c.P, pe: c.pe, me: c.me })],
      WORK,
      ['N', dlg('TUTORIALS.2.an-hour-later-the-fire')],
      ['P', dlg('TUTORIALS.2.remains-definitely-on-the-stairs')],
      DONE
    ],
    3: c => [
      ['N', dlg('TUTORIALS.3.the-window-is-open-on')],
      c.been(1) || c.been(2)
        ? ['T', dlg('TUTORIALS.3.our-last-tutorial-the-next')]
        : ['T', dlg('TUTORIALS.3.our-last-and-your-first', { me: c.me, partner: c.P })],
      ['P', dlg('TUTORIALS.3.do-you-ever')],
      [
        'T',
        dlg('TUTORIALS.3.once-it-was-a-long'),
        [
          ['Yes', [['T', dlg('TUTORIALS.3.nobody-is-good-though')]]],
          [
            dlg('TUTORIALS.3.not-even-slightly'),
            [
              ['P', dlg('TUTORIALS.3.same')],
              ['T', dlg('TUTORIALS.3.then-youre-both-exactly-the')]
            ]
          ],
          [dlg('TUTORIALS.3.is-it-true-you-were'), [['T', dlg('TUTORIALS.3.she-is-quiet-for-a')]]]
        ]
      ],
      ...readingLine(c, 3),
      ['T', dlg('TUTORIALS.3.the-word-was-spoken-beneath')],
      ['P', dlg('TUTORIALS.3.not-looking-at-either-of')],
      [
        'T',
        dlg('TUTORIALS.3.dr-penhallow-looks-at-for', { partner: c.P }),
        [
          [dlg('TUTORIALS.3.orrin-was-right'), [['T', dlg('TUTORIALS.3.orrin-was-right-he-was')]]],
          [
            dlg('TUTORIALS.3.maybe-one-day-someone-will'),
            [
              ['N', dlg('TUTORIALS.3.looks-up-sharply', { partner: c.P })],
              ['T', dlg('TUTORIALS.3.maybe-then-it-will-be')]
            ]
          ],
          [
            dlg('TUTORIALS.3.are-you-all-right', { partner: c.P }),
            [
              ['P', dlg('TUTORIALS.3.fine-fine-thinking-about-clem')],
              ['T', dlg('TUTORIALS.3.think-of-her-kindly-its')]
            ]
          ]
        ]
      ],
      ['T', dlg('TUTORIALS.3.right-lets-get-to-the')],
      WORK,
      ['N', dlg('TUTORIALS.3.an-hour-later-at-the')],
      c.plot.b6
        ? ['P', dlg('TUTORIALS.3.pint-at-the-wrens-nest')]
        : ['P', dlg('TUTORIALS.3.you-go-on-im-going')],
      DONE
    ]
  };

  // ── the finale: beneath the Orrery ──
  function talkFinale(n, api) {
    const y = Y(api),
      P = partnerName(api),
      me = api.wizName();
    if (y.plot.b6) {
      api.dialog(title(n, api), dlg('talkFinale.the-cellar-beneath-the-orrery'), []);
      return true;
    }
    if (!api.chars.ashgrove || !api.chars.partner) {
      ensureChars(api);
      api.dialog('Beneath the Orrery', dlg('talkFinale.the-candles-gutter-give-it'), []);
      return true;
    }
    const fight = turned => {
      const foes = [{ key: 'ashgrove', wizard: true, name: 'Dr Edwin Ashgrove' }].concat(
        turned
          ? [{ key: 'echo_clemency', level: 1, name: "Clemency's Echo" }]
          : [{ key: 'partner', wizard: true, known: partnerKnown(api) }]
      );
      api.battle({
        screen: 'duel', // a set piece: fought on the battle screen (the user's call), not the battlescape
        foes,
        allies: turned
          ? [{ key: 'partner', wizard: true, known: partnerKnown(api), name: P + ' Ashby' }]
          : [],
        text: {
          winTitle: 'The Word Unspoken',
          win: dlg('talkFinale.ashgroves-working-comes-apart-in'),
          loseTitle: 'The Circle Holds',
          lose: dlg('talkFinale.you-come-round-on-the')
        },
        onWin: () => {
          y.plot.b6 = true;
          api.addMoney(REWARD.plot);
          api.addPotions(2);
          if (api.deed) api.deed('ashgrove');
          if (turned) {
            api.addAlly({ key: 'partner', wizard: true, name: P + ' Ashby' });
            api.toast(
              dlg('talkFinale.the-word-is-stopped-ashby', { partner: P, plot: Money.say(REWARD.plot) })
            );
          } else api.toast(dlg('talkFinale.the-word-is-stopped-2', { plot: Money.say(REWARD.plot) }));
          api.dropNpc('ashgrove');
          api.dropNpc('partnerLost');
          api.save();
          api.dialog(
            'Beneath the Orrery',
            turned
              ? dlg('talkFinale.sits-beside-you-on-the', { partner: P })
              : dlg('talkFinale.wont-look-at-you-as', { partner: P }),
            []
          );
        }
      });
    };
    // talk them down: three things to say, two right ones turn them
    const lines = [
      [dlg('talkFinale.clemency-was-a-first-year', { partner: P }), 1],
      [dlg('talkFinale.its-the-same-kind-of'), 1],
      [dlg('talkFinale.fine-bring-her-back-whats'), 0],
      [dlg('talkFinale.youre-the-one-who-told'), 1]
    ];
    const ask = (i, score, order) => {
      if (i >= 2) {
        const turned = score >= 2;
        api.dialog(
          'Beneath the Orrery',
          turned
            ? dlg('talkFinale.looks-from-you-to-the', { partner: P })
            : dlg('talkFinale.shakes-their-head-you-dont', { partner: P }),
          [{ label: dlg('talkFinale.fight'), fn: () => fight(turned) }]
        );
        return;
      }
      api.dialog(
        'Beneath the Orrery',
        i === 0
          ? dlg('talkFinale.a-cellar-under-radwell-square', { partner: P, me })
          : dlg('talkFinale.hesitates-ashgrove-turns-a-page', { partner: P }),
        order.map(([t, good]) => ({
          label: t,
          fn: () =>
            ask(
              i + 1,
              score + good,
              order.filter(x => x[0] !== t)
            )
        }))
      );
    };
    ask(0, 0, shuffle(lines));
    return true;
  }

  // ── incidents: small things that happen in the streets ──
  // Each kind happens once on a trigger, so nobody misses it (FIRST: what has to be true first); after all
  // three, more come now and then on the clock as extras: at least `gap` game minutes apart (a game day is
  // 16 real minutes), then `chance` per check (every 2 s).
  const INCIDENT = { gap: 360, chance: 0.02 };
  const FIRST = {
    echo: api => electives(api).length >= 1, // once you've learnt your first elective
    brawl: api => !!Y(api).exams.coll1, // once Collections I are passed
    gateward: api => knowsCat(api, 'protect') // once you can ward
  };
  const SPOTS = {
    echo: [
      [29.6, 33.4, "Founders' Quad"],
      [30.4, 20.6, 'Radwell Square'],
      [40, 43, 'the Meadow'],
      [22, 27, 'Carrefax']
    ],
    brawl: [[19.2, 6.6, dlg('SPOTS.brawl.outside-the-bird-and-bell')]],
    gateward: [
      [39.5, 40.4, dlg('SPOTS.gateward.all-absents-gate')],
      [7, 16, dlg('SPOTS.gateward.lantern-colleges-gate')]
    ]
  };
  function startIncident(api, kind) {
    const y = Y(api),
      m = mg(api),
      types = ['echo', 'brawl'].concat(!m || m.cats.includes('protect') ? ['gateward'] : []);
    const type = kind || pick(types),
      [x, yy, where] = pick(SPOTS[type]);
    (y.inc.seen = y.inc.seen || {})[type] = true;
    const inc = { type, x: x * T, y: yy * T, where, id: 'inc' + Date.now(), el: pick(api.elems) };
    y.inc.active = inc;
    api.save();
    showIncident(api);
    api.toast(
      type === 'echo'
        ? dlg('startIncident.screams-from-something-has-got', { where })
        : type === 'brawl'
          ? dlg('startIncident.shouting-a-town-v-gown', { where })
          : dlg('startIncident.a-bell-clanging-at-a', { where })
    );
  }
  function showIncident(api) {
    const inc = Y(api).inc.active;
    if (!inc || api.mapId() !== 'wrenford') return;
    if (inc.type === 'echo')
      api.spawnEcho({
        id: inc.id,
        el: inc.el,
        foes: [['echo_' + inc.el + '_weak', 0]],
        x: inc.x,
        y: inc.y,
        r: 70,
        onWin: () => {
          api.addMoney(REWARD.echo);
          endIncident(api);
          api.toast(dlg('showIncident.the-echo-breaks-from-the', { echo: Money.say(REWARD.echo) }));
        }
      });
    else
      api.addNpc({ role: inc.type, x: inc.x, y: inc.y, scale: inc.type === 'gateward' ? 1.15 : undefined }); // the porter crouches by a gatepost taller than him
  }
  function endIncident(api) {
    const y = Y(api),
      inc = y.inc.active;
    if (!inc) return;
    if (inc.type !== 'echo') api.dropNpc(inc.type);
    else api.dropEcho(inc.id);
    y.inc.active = null;
    y.inc.last = api.clock() + (y.inc.day || 0) * 1440;
    y.inc.n = (y.inc.n || 0) + 1;
    api.save();
  }

  // ── the plot's beats that start on their own ──
  function plotNpcs(api) {
    const y = Y(api),
      t = term(api);
    if (api.mapId() === 'wrenford') {
      // beat 1: the market fire (an Echo, in Wrenford)
      if (t >= 1 && !y.plot.b1 && y.plot.b1go)
        api.spawnEcho({
          id: 'b1',
          el: 'fire',
          foes: [['echo_fire_weak', 0]],
          x: 15.6 * T,
          y: 20.4 * T,
          r: 50,
          onWin: () => {
            y.plot.b1 = true;
            api.save();
            api.toast(dlg('plotNpcs.an-echo-in-wrenford-the'));
          }
        });
      // beat 2: the hooded figure, after dark
      if (t >= 1 && y.plot.b1 && !y.plot.b2 && api.night())
        api.addNpc({ role: 'hooded', x: 31.2 * T, y: 32.6 * T, scale: 0.8 }); // kneeling at the chalk
      else if (!api.night()) api.dropNpc('hooded');
      // your partner, in Founders' Quad (gone the night of the finale)
      if (W(api).stage >= 1 && !(y.plot.b6go && !y.plot.b6) && !onTrip(api))
        api.addNpc({ role: 'partner', x: 27.6 * T, y: 35 * T });
      else api.dropNpc('partner');
    }
  }
  // doors that open as the story goes: the Undercroft (beat 4) and the cellar beneath the Orrery (beat 6)
  function doors(api) {
    const y = Y(api),
      out = [];
    if (api.mapId() !== 'wrenford' || !learning(api)) return out;
    if (term(api) >= 1)
      out.push({
        id: TUT_DOOR,
        x: 34.1 * T, // the staircase doorway at the foot of the tower in the north-east corner of Founders' Quad
        y: 31.3 * T,
        type: 'tutorRooms',
        name: "Dr Penhallow's Rooms",
        label: dlg('doors.staircase-iii-dr-penhallows-rooms'),
        el: 'arcane',
        noMark: true, // an ordinary door, not a trapdoor
        ev: { type: 'empty' }
      });
    if (y.plot.b3)
      out.push({
        id: 'undercroft',
        x: 15 * T, // in the open middle of the Covered Market (it was under Pellow's bookstall, where Agathe stood on it)
        y: 19.3 * T,
        type: 'undercroft',
        name: 'The Undercroft',
        label: dlg('doors.unlock-the-grate-the-undercroft'),
        el: 'dark',
        ev: {
          type: 'party',
          foes: [
            ['soldier', 1],
            ['archer', 0],
            ['soldier', 0]
          ],
          purse: Money.s(12) // the smugglers' packs
        }
      });
    if (y.plot.b6go)
      out.push({
        id: 'orrery',
        x: 31 * T,
        y: 18.2 * T,
        type: 'undercroft2',
        name: 'Beneath the Orrery',
        label: dlg('doors.down-the-steps-beneath-the'),
        el: 'arcane',
        ev: { type: 'empty' }
      });
    return out;
  }
  function afterFight(api, r) {
    const y = Y(api);
    if (r.won && r.party && r.type === 'undercroft' && !y.plot.b4) {
      y.plot.b4 = true;
      api.addPotions(2);
      for (const e of api.elems) api.addSpill(e, 1);
      api.save();
      setTimeout(
        () => api.dialog('The Undercroft', dlg('afterFight.the-smugglers-scatter-into-the'), []),
        600
      );
    }
  }

  // ── the Schools' field trip to Corvanthe (Trinity) ──
  // Undergraduates may go as far as the Corvanthe Road, but the Proctors keep a post at the Wardgate: nobody
  // in a gown goes into the city without a Master's chit. The first time you try, the Master of the Schools is
  // there (collecting a second-year who tried it yesterday). In Trinity he takes you in, with your tutorial
  // partner: you meet them at the Wardgate (no teleporting: you walk the roads), they walk with you and fight
  // beside you (api.setEscort), to Forge Square, where Echoes come at the party, and back by the Gleaners'
  // Rest, Marda's safe house. Corvanthe opens for good when you graduate. y.trip.stage:
  //   muster (waiting at the Wardgate) → square (to Forge Square) → rest (to the Gleaners' Rest) → out (back
  //   through the Wardgate) → done
  const MASTER = 'weizan'; // the Year runs for a made wizard, so the roster's Weizan is always free to be him
  const masterName = api => {
    const c = api.chars[MASTER];
    return c ? up(c.name.toLowerCase()) : 'The Master';
  };
  const tripStage = api => (Y(api).trip || {}).stage || '';
  const TRIP_IN = ['square', 'rest', 'out'];
  const onTrip = api => {
    const st = tripStage(api);
    return st === 'muster' || TRIP_IN.includes(st);
  };
  // where things are: the Wardgate on the Corvanthe Road, Forge Square's Smith-Father, Cindergate's gate
  const TRIP = {
    road: { master: [31.5, 7.3], partner: [30.4, 8.2], proctor: [36.6, 6.7] },
    square: [2016, 1860],
    gate: [1792, 2660],
    reach: 3 * T,
    foes: [
      ['echo_fire_weak', 1],
      ['echo_fire_weak', 1],
      ['echo_fire_strong', 0]
    ],
    potions: 2,
    pay: Money.s(10)
  };
  // the Master holds back on a field trip: he wards and dispels, and the striking is yours
  function masterKnown(api) {
    return {
      glyphs: api.glyphs.map((_, i) => i),
      elems: api.elems.slice(),
      cats: ['protect', 'dispel'],
      rings: 2,
      skin: true
    };
  }
  function tripEscort(api) {
    if (api.mapId() !== 'cindergate' || !TRIP_IN.includes(tripStage(api)) || !learning(api)) return null;
    const P = partnerName(api),
      list = [
        {
          key: MASTER,
          name: masterName(api),
          wizard: true,
          known: masterKnown(api),
          talk: () => tripSay(api, 'master')
        }
      ];
    if (api.chars.partner)
      list.push({
        key: 'partner',
        name: P + ' Ashby',
        wizard: true,
        known: partnerKnown(api),
        talk: () => tripSay(api, 'partner')
      });
    return list;
  }
  // what they say if you talk to them on the way
  function tripSay(api, who) {
    const st = tripStage(api),
      M = masterName(api),
      P = partnerName(api);
    const lines =
      who === 'master'
        ? {
            square: dlg('tripSay.forge-square-north-up-the'),
            rest: dlg('tripSay.the-gleaners-rest-west-along'),
            out: dlg('tripSay.back-to-the-wardgate-walk')
          }
        : {
            square: dlg('tripSay.it-smells-of-a-forge', { partner: P }),
            rest: dlg('tripSay.did-you-see-their-faces'),
            out: dlg('tripSay.looks-back-up-the-street', { partner: P })
          };
    api.dialog(
      who === 'master' ? M + ', the Master of the Schools' : P + ' Ashby',
      lines[st] || dlg('tripSay.stay-close'),
      []
    );
  }
  // the Master's word at the Schools: the trip offered in Trinity
  function tripTalk(api, M) {
    if (!learning(api) || term(api) < 3) return false;
    const y = Y(api),
      st = tripStage(api),
      P = partnerName(api);
    if (st === 'done') return false;
    if (st) {
      api.dialog(
        M + ', the Master of the Schools',
        dlg('tripTalk.i-said-the-wardgate-at', { M, partner: P }),
        []
      );
      return true;
    }
    api.dialog(
      M + ', the Master of the Schools',
      dlg('tripTalk.trinity-lets-the-drill-break', { M, partner: P }),
      [
        {
          label: dlg('tripTalk.ill-meet-you-at-the'),
          fn: () => {
            y.trip = { stage: 'muster' };
            api.save();
            api.toast(dlg('tripTalk.the-schools-field-trip-meet', { M }));
          }
        },
        { label: dlg('tripTalk.not-yet') }
      ]
    );
    return true;
  }
  // the Wardgate: the Proctors' post, and the Master at muster
  function talkTrip(n, api) {
    const y = Y(api),
      st = tripStage(api),
      M = masterName(api),
      P = partnerName(api),
      me = api.wizName();
    if (n.role === 'wardpost') {
      api.dialog(
        title(n, api),
        !learning(api)
          ? dlg('talkTrip.wardpost.the-senior-proctor-glances-at', { me })
          : st === 'muster'
            ? dlg('talkTrip.wardpost.the-master-of-the-schools', { me })
            : dlg('talkTrip.wardpost.a-tall-man-in-a'),
        []
      );
      return true;
    }
    if (n.role === 'tripPartner') {
      api.dialog(
        title(n, api),
        st === 'muster'
          ? dlg('talkTrip.tripPartner.is-checking-the-straps-on', { partner: P })
          : dlg('talkTrip.tripPartner.later', { me }),
        []
      );
      return true;
    }
    if (n.role !== 'tripMaster') return false;
    if (st === 'muster') {
      api.dialog(title(n, api), dlg('talkTrip.good-looks-you-over-boots', { me, M, partner: P }), [
        {
          label: dlg('talkTrip.through-the-wardgate'),
          fn: () => {
            y.trip.stage = 'square';
            api.save();
            api.enterMap('cindergate', 'gate');
          }
        },
        { label: dlg('talkTrip.a-moment-first') }
      ]);
      return true;
    }
    api.dialog(
      title(n, api),
      term(api) >= 3
        ? dlg('talkTrip.trinity-is-it-then-ask')
        : dlg('talkTrip.hilary-hollowmere-is-as-far', { M }),
      []
    );
    return true;
  }
  // the Wardgate turns undergraduates back; the trip has its own way in and out
  function tripBlock(api, x) {
    const y = Y(api),
      st = tripStage(api),
      M = masterName(api);
    if (!learning(api) || !x.to || typeof x.to !== 'object') return null;
    if (api.mapId() === 'corvanthe_road' && x.to.map === 'cindergate') {
      if (st === 'muster') {
        talkTrip({ role: 'tripMaster' }, api);
        return true;
      }
      if (!y.gateMet) {
        y.gateMet = true;
        const [mx, my] = TRIP.road.master;
        api.addNpc({ role: 'tripMaster', x: mx * T, y: my * T });
        api.save();
        api.dialog(
          title({ role: 'tripMaster' }, api),
          dlg('tripBlock.a-hand-closes-on-your', {
            M,
            either:
              term(api) >= 3
                ? dlg('tripBlock.thats-now-come-and-ask')
                : dlg('tripBlock.learn-your-trade-until-then')
          }),
          []
        );
        return true;
      }
      return dlg('tripBlock.the-senior-proctor-at-the');
    }
    if (api.mapId() === 'cindergate' && TRIP_IN.includes(st)) {
      if (st === 'out' && x.to.map === 'corvanthe_road') return null;
      return (
        M +
        ': "' +
        (x.to.map === 'corvanthe_road'
          ? dlg('tripBlock.not-yet-we-go-out')
          : dlg('tripBlock.not-that-way-rule-two')) +
        '"'
      );
    }
    return null;
  }
  // travelling to Corvanthe from the world map: as far as the Road
  function blockTravel(api, l) {
    if (!l || l.id !== 'corvanthe' || !learning(api)) return null;
    return tripStage(api) === 'muster'
      ? dlg('blockTravel.the-master-said-the-wardgate')
      : dlg('blockTravel.undergraduates-may-go-no-further');
  }
  // the trip's people and trail on each map
  function tripMap(api) {
    api.setEscort(tripEscort(api));
    const y = Y(api),
      st = tripStage(api);
    if (api.mapId() === 'corvanthe_road') {
      if (learning(api)) {
        const [px, py] = TRIP.road.proctor;
        api.addNpc({ role: 'wardpost', x: px * T, y: py * T });
      }
      if (st === 'muster') {
        const [mx, my] = TRIP.road.master,
          [qx, qy] = TRIP.road.partner;
        api.addNpc({ role: 'tripMaster', x: mx * T, y: my * T });
        if (api.chars.partner) api.addNpc({ role: 'tripPartner', x: qx * T, y: qy * T });
      }
      if (st === 'out' && learning(api)) tripDone(api);
      return;
    }
    if (api.mapId() !== 'cindergate' || !TRIP_IN.includes(st) || !learning(api)) return;
    tripWay(api);
    if (st === 'square' && !y.trip.inside) {
      y.trip.inside = true;
      api.save();
      setTimeout(
        () =>
          api.dialog(
            'Cindergate',
            dlg('tripMap.through-the-wardgate-the-air', { masterName: masterName(api) }),
            []
          ),
        500
      );
    }
  }
  function tripWay(api) {
    const st = tripStage(api);
    if (st === 'square')
      api.showWay({ x: TRIP.square[0], y: TRIP.square[1], label: dlg('tripWay.forge-square') });
    else if (st === 'rest') {
      const d = api.doorPos('safehouse');
      if (d) api.showWay({ x: d.x, y: d.y, label: dlg('tripWay.the-gleaners-rest') });
    } else if (st === 'out')
      api.showWay({ x: TRIP.gate[0], y: TRIP.gate[1], label: dlg('tripWay.the-wardgate') });
  }
  // every couple of seconds in Cindergate: have you reached the next place?
  function tripTick(api) {
    if (api.mapId() !== 'cindergate' || !learning(api) || api.interior() || api.busy()) return;
    const y = Y(api),
      st = tripStage(api);
    if (!TRIP_IN.includes(st)) return;
    const p = api.wizPos0(),
      near = (x, yy, r) => Math.hypot(p.x - x, p.y - yy) < r,
      M = masterName(api),
      P = partnerName(api);
    if (st === 'square' && near(TRIP.square[0], TRIP.square[1], TRIP.reach)) {
      if (y.trip.t && Date.now() - y.trip.t < 15000) return;
      y.trip.t = Date.now();
      api.dialog('Forge Square', dlg('tripTick.the-square-is-ringed-with', { M, partner: P }), [
        { label: dlg('tripTick.fight'), fn: () => tripFight(api) }
      ]);
      return;
    }
    if (st === 'rest') {
      const d = api.doorPos('safehouse');
      if (d && near(d.x, d.y, 2.5 * T)) {
        y.trip.stage = 'out';
        api.save();
        tripWay(api);
        api.dialog("The Gleaners' Rest", dlg('tripTick.stops-by-a-tavern-whose', { M, partner: P }), []);
      }
    }
  }
  function tripFight(api) {
    const y = Y(api),
      M = masterName(api);
    api.battle({
      title: 'Forge Square!',
      foes: TRIP.foes.map(([key, level]) => ({ key, level })),
      text: {
        winTitle: 'The Square Is Quiet',
        win: dlg('tripFight.the-last-echo-comes-apart', { M }),
        loseTitle: 'Pulled Out',
        lose: dlg('tripFight.hauls-you-back-toward-the', { M })
      },
      onWin: () => {
        y.trip.stage = 'rest';
        y.trip.t = 0;
        api.save();
        tripWay(api);
        api.toast(dlg('tripFight.the-gleaners-rest-on-the', { M }));
      },
      onLose: () => {
        // the Master pulls you out: back to the Wardgate to try again another day
        y.trip.stage = 'muster';
        y.trip.inside = false;
        y.trip.t = 0;
        api.save();
        api.setEscort(null);
        api.enterMap('corvanthe_road', 'gate');
        setTimeout(
          () => api.toast(dlg('tripFight.and-drag-you-out-through', { M, partnerName: partnerName(api) })),
          1200
        );
      }
    });
  }
  function tripDone(api) {
    const y = Y(api),
      M = masterName(api),
      P = partnerName(api);
    y.trip = { stage: 'done' };
    api.addPotions(TRIP.potions);
    api.addMoney(TRIP.pay);
    api.save();
    setTimeout(
      () =>
        api.dialog(
          "The Schools' Field Trip",
          dlg('tripDone.outside-the-wardgate-the-road', {
            M,
            partner: P,
            potions: TRIP.potions,
            pay: Money.say(TRIP.pay)
          }),
          []
        ),
      700
    );
  }

  // ── the Laboratory's sample trip (after graduation) ──
  // Fizzwick's field work, approved at last: fresh samples from Cindergate, properly collected, by a graduate
  // with a licence and an escort. Corvanthe is open to you now; this is the first outing, and it teaches the
  // spill trade. You meet him at the Wardgate (walk the roads), he follows you in (api.setEscort) and fights
  // beside you, and four stops each want a different piece of your craft:
  //   river  boiling water from the Hollow at the Wallside bridge, held in a ward (the ward minigame)
  //   echo   spill fresh from an Echo, bottled before it settles: a fight on the Chapel of the Hearth's steps
  //   crack  a lava crack's glaze, the working still in it unpicked first (the dispel minigame)
  //   baker  Wenna's Bakehouse, nearest the gate: where spill is worth something in the city itself
  // then out through the Wardgate. y.samples = {stage: muster | in | out | done, got: {river, echo, crack, baker}}.
  // Leave by the Wardgate mid-way and he comes with you, samples kept: muster again to go back in.
  const LAB = 'fizzwick'; // the Year runs for a made wizard, so the roster's Fizzwick is free to be him
  const labName = api => {
    const c = api.chars[LAB];
    return c ? up(c.name.toLowerCase().split(' ')[0]) : 'Fizzwick';
  };
  const SAMPLE_ORDER = ['river', 'echo', 'crack', 'baker'];
  const SAMPLES = {
    river: { at: [2784, 2592], label: dlg('SAMPLES.river.the-hollow-at-the-wallside') },
    echo: { at: [800, 1776], label: dlg('SAMPLES.echo.the-chapel-of-the-hearth') },
    crack: { at: [935, 1847], label: dlg('SAMPLES.crack.a-lava-crack') },
    gate: [1792, 2660],
    reach: 2.5 * T,
    foes: [
      ['echo_fire_strong', 1],
      ['echo_fire_weak', 1]
    ],
    pay: Money.s(20),
    spill: 2
  };
  const graduated = api => {
    const m = mg(api);
    return !!m && !!m.grad;
  };
  const smp = api => Y(api).samples || {};
  const samplesStage = api => smp(api).stage || '';
  const onSamples = api => ['muster', 'in', 'out'].includes(samplesStage(api));
  const nextSample = api => SAMPLE_ORDER.find(k => !(smp(api).got || {})[k]) || null;
  // the cast for a stop: an element you know that suits it (never the barred one)
  function sampleElem(api, prefer) {
    const bar = api.barred();
    return prefer.concat([api.homeElem()]).find(e => e && e !== bar) || 'arcane';
  }
  function samplesEscort(api) {
    if (api.mapId() !== 'cindergate' || !['in', 'out'].includes(samplesStage(api)) || !graduated(api))
      return null;
    return [{ key: LAB, name: labName(api), wizard: true, talk: () => samplesSay(api) }];
  }
  function samplesSay(api) {
    const F = labName(api),
      st = samplesStage(api),
      k = nextSample(api);
    const lines = {
      river: dlg('samplesSay.the-river-first-the-hollow'),
      echo: dlg('samplesSay.now-a-fresh-one-theres'),
      crack: dlg('samplesSay.that-crack-by-the-chapel'),
      baker: dlg('samplesSay.and-now-the-best-bit')
    };
    api.dialog(
      F + ', the Master of the Laboratory',
      st === 'out'
        ? dlg('samplesSay.out-out-with-the-samples')
        : lines[k] || dlg('samplesSay.stay-close-im-told-thats'),
      []
    );
  }
  // his word in the Laboratory, after graduation: the trip, approved at last
  function samplesTalk(api, F) {
    if (!graduated(api)) return false;
    const y = Y(api),
      st = samplesStage(api);
    if (st === 'done') return false;
    if (st) {
      api.dialog(F + ', the Master of the Laboratory', dlg('samplesTalk.the-wardgate-at-the-end'), []);
      return true;
    }
    api.dialog(F + ', the Master of the Laboratory', dlg('samplesTalk.graduated-then-youre-a-pair', { F }), [
      {
        label: dlg('samplesTalk.ill-meet-you-at-the'),
        fn: () => {
          y.samples = { stage: 'muster', got: {} };
          api.save();
          api.toast(dlg('samplesTalk.the-laboratorys-samples-meet-at', { F }));
        }
      },
      { label: dlg('samplesTalk.not-yet') }
    ]);
    return true;
  }
  function samplesIn(api) {
    const y = Y(api);
    y.samples.stage = nextSample(api) ? 'in' : 'out';
    api.save();
    api.enterMap('cindergate', 'gate');
  }
  function talkSamples(n, api) {
    const y = Y(api),
      st = samplesStage(api),
      F = labName(api),
      me = api.wizName(),
      got = Object.keys(smp(api).got || {}).length;
    if (st !== 'muster') {
      api.dialog(title(n, api), dlg('talkSamples.later-later', { me }), []);
      return true;
    }
    api.dialog(
      title(n, api),
      got
        ? dlg('talkSamples.back-again-of-4-in', { got, F })
        : dlg('talkSamples.is-sitting-on-a-crate', { F, me }),
      [
        { label: dlg('talkSamples.through-the-wardgate'), fn: () => samplesIn(api) },
        { label: dlg('talkSamples.a-moment-first') }
      ]
    );
    return true;
  }
  // the Wardgate at muster: he goes in with you; in Cindergate he won't let you wander off round the ring
  function samplesBlock(api, x) {
    const st = samplesStage(api);
    if (!graduated(api) || !x.to || typeof x.to !== 'object') return null;
    if (api.mapId() === 'corvanthe_road' && x.to.map === 'cindergate' && st === 'muster') {
      talkSamples({ role: 'labMaster' }, api);
      return true;
    }
    if (api.mapId() === 'cindergate' && (st === 'in' || st === 'out')) {
      if (x.to.map === 'corvanthe_road') {
        if (st === 'in') {
          // out mid-way: he comes too, samples kept
          Y(api).samples.stage = 'muster';
          api.save();
          api.setEscort(null);
          api.toast(dlg('samplesBlock.trots-out-after-you-back', { labName: labName(api) }));
        }
        return null;
      }
      return dlg('samplesBlock.not-round-the-ring-the', { labName: labName(api) });
    }
    return null;
  }
  function samplesMap(api) {
    const e = samplesEscort(api);
    if (e) api.setEscort(e);
    const y = Y(api),
      st = samplesStage(api);
    if (!graduated(api) || !st || st === 'done') return;
    if (api.mapId() === 'corvanthe_road') {
      if (st === 'muster') {
        const [mx, my] = TRIP.road.master;
        api.addNpc({ role: 'labMaster', x: mx * T, y: my * T });
      }
      if (st === 'out') samplesDone(api);
      return;
    }
    if (api.mapId() !== 'cindergate') return;
    if (st === 'muster') {
      // came in another way (the world map): he catches up at the gate
      y.samples.stage = nextSample(api) ? 'in' : 'out';
      api.save();
      api.setEscort(samplesEscort(api));
      setTimeout(
        () => api.toast(dlg('samplesMap.comes-puffing-through-the-wardgate', { labName: labName(api) })),
        600
      );
    }
    samplesWay(api);
    if (!y.samples.inside) {
      y.samples.inside = true;
      api.save();
      setTimeout(
        () =>
          api.dialog(
            'Cindergate',
            dlg('samplesMap.stops-just-inside-the-gate', { labName: labName(api) }),
            []
          ),
        700
      );
    }
  }
  function samplesWay(api) {
    const st = samplesStage(api),
      k = nextSample(api);
    if (st === 'out')
      return api.showWay({ x: SAMPLES.gate[0], y: SAMPLES.gate[1], label: dlg('samplesWay.the-wardgate') });
    if (st !== 'in' || !k) return;
    if (k === 'baker') {
      const d = api.doorPos('wenna');
      if (d) api.showWay({ x: d.x, y: d.y, label: dlg('samplesWay.wennas-bakehouse') });
      return;
    }
    api.showWay({ x: SAMPLES[k].at[0], y: SAMPLES[k].at[1], label: SAMPLES[k].label });
  }
  function gotSample(api, k, msg) {
    const y = Y(api);
    y.samples.got[k] = true;
    y.samples.t = 0;
    if (!nextSample(api)) y.samples.stage = 'out';
    api.save();
    samplesWay(api);
    api.toast(msg + ' (' + Object.keys(y.samples.got).length + ' of 4)');
  }
  // every couple of seconds in Cindergate: are you at the next stop?
  function samplesTick(api) {
    if (api.mapId() !== 'cindergate' || !graduated(api) || api.interior() || api.busy()) return;
    const y = Y(api);
    if (samplesStage(api) !== 'in') return;
    const k = nextSample(api);
    if (!k) return;
    const p = api.wizPos0(),
      F = labName(api);
    let at = SAMPLES[k] && SAMPLES[k].at;
    if (k === 'baker') {
      const d = api.doorPos('wenna');
      at = d && [d.x, d.y];
    }
    if (!at || Math.hypot(p.x - at[0], p.y - at[1]) > SAMPLES.reach) return;
    if (y.samples.t && Date.now() - y.samples.t < 15000) return;
    y.samples.t = Date.now();
    const again = { label: dlg('samplesTick.not-yet') };
    if (k === 'river') {
      const e = sampleElem(api, ['ice', 'water', 'earth']);
      api.dialog('The Hollow', dlg('samplesTick.the-river-comes-through-cindergate', { F, e }), [
        {
          label: dlg('samplesTick.ward-the-jar-inner-ring', { E: up(e) }),
          fn: async () => {
            const ok = await api.practise({ cat: 'protect', elem: e, tier: 1 });
            if (ok) gotSample(api, 'river', dlg('samplesTick.corks-the-jar-still-bubbling', { F }));
            else {
              y.samples.t = 0;
              api.toast(dlg('samplesTick.the-ward-slips-and-the', { F }));
            }
          }
        },
        again
      ]);
      return;
    }
    if (k === 'echo') {
      api.dialog('The Chapel of the Hearth', dlg('samplesTick.on-the-chapels-steps-something', { F }), [
        { label: dlg('samplesTick.fight'), fn: () => samplesFight(api) },
        again
      ]);
      return;
    }
    if (k === 'crack') {
      const e = sampleElem(api, ['fire', 'arcane']);
      api.dialog('A Lava Crack', dlg('samplesTick.a-crack-across-the-cobbles', { F }), [
        {
          label: dlg('samplesTick.unpick-the-working-a-dispel'),
          fn: async () => {
            const ok = await api.practise({ cat: 'dispel', elem: e, tier: 1 });
            if (ok) gotSample(api, 'crack', dlg('samplesTick.the-glaze-goes-still-chips', { F }));
            else {
              y.samples.t = 0;
              api.toast(dlg('samplesTick.the-working-holds-the-glass', { F }));
            }
          }
        },
        again
      ]);
      return;
    }
    if (k === 'baker') {
      gotSample(api, 'baker', dlg('samplesTick.wenna-gives-a-loaf-and', { F }));
      api.dialog("Wenna's Bakehouse", dlg('samplesTick.the-nearest-house-to-the', { F }), []);
    }
  }
  function samplesFight(api) {
    const y = Y(api),
      F = labName(api);
    api.battle({
      title: 'The Chapel Steps!',
      foes: SAMPLES.foes.map(([key, level]) => ({ key, level })),
      text: {
        winTitle: 'Bottled Fresh',
        win: dlg('samplesFight.the-echoes-come-apart-in', { F }),
        loseTitle: 'Pulled Out',
        lose: dlg('samplesFight.throws-something-that-bangs-very', { F })
      },
      onWin: () => gotSample(api, 'echo', dlg('samplesFight.fresh-spill-still-angry-look', { F })),
      onLose: () => {
        // he drags you out: back to the Wardgate, samples kept, to go again another day
        y.samples.stage = 'muster';
        y.samples.t = 0;
        api.save();
        api.setEscort(null);
        api.enterMap('corvanthe_road', 'gate');
        setTimeout(() => api.toast(dlg('samplesFight.rest-then-we-go-again', { F })), 1200);
      }
    });
  }
  function samplesDone(api) {
    const y = Y(api),
      F = labName(api);
    y.samples = { stage: 'done', got: y.samples.got };
    api.addMoney(SAMPLES.pay);
    api.addSpill('fire', SAMPLES.spill);
    api.save();
    setTimeout(
      () =>
        api.dialog(
          "The Laboratory's Samples",
          dlg('samplesDone.outside-the-wardgate-sits-down', {
            F,
            pay: Money.say(SAMPLES.pay),
            spill: SAMPLES.spill
          }),
          []
        ),
      700
    );
  }
  function samplesJournal(api) {
    const st = samplesStage(api),
      F = labName(api);
    if (!graduated(api) || !st || st === 'done') return '';
    if (st === 'muster') return dlg('samplesJournal.the-laboratorys-samples-meet-at', { F });
    if (st === 'out') return dlg('samplesJournal.the-laboratorys-samples-all-four');
    const k = nextSample(api),
      what = {
        river: dlg('samplesJournal.boiling-water-from-the-hollow'),
        echo: dlg('samplesJournal.fresh-spill-from-the-echoes'),
        crack: dlg('samplesJournal.cinderglass-from-a-lava-crack'),
        baker: dlg('samplesJournal.the-last-one-nearest-the')
      };
    return dlg('samplesJournal.the-laboratorys-samples-in', {
      keys_length: Object.keys(smp(api).got || {}).length,
      what: what[k]
    });
  }

  // ── each step's hooks ──
  // Michaelmas begins once you've matriculated (or you're past it all, by Finals). Its doors open at once:
  // Dr Penhallow has just told you to come up Staircase III, and you're standing in front of it
  function beginTerm(api) {
    const y = Y(api),
      w = W(api);
    if (y.term || !(w.stage >= 2)) return false;
    y.term = w.finals || !learning(api) ? 4 : 1;
    api.save();
    api.refreshDoors();
    return true;
  }
  function onMap(api) {
    if (!api.hero()) {
      api.setEscort(null);
      return;
    }
    ensureChars(api);
    beginTerm(api);
    if (api.mapId() === 'wrenford') {
      plotNpcs(api);
      showIncident(api);
    }
    if (api.mapId() === TUT_ROOM) tutorialRoom(api);
    tripMap(api);
    samplesMap(api);
  }
  function tick(api) {
    if (api.hero()) {
      tripTick(api);
      samplesTick(api);
    }
    if (!api.hero() || api.mapId() !== 'wrenford') return;
    ensureChars(api); // a new game's first map loads before the wizard is made
    const y = Y(api),
      m = mg(api);
    if (beginTerm(api) && y.term === 1) api.toast(dlg('tick.michaelmas-term-begins-lectures-in'));
    const t = term(api);
    if (!learning(api)) return;
    // beat 1 starts a while after Matriculation
    if (t >= 1 && !y.plot.b1go) {
      y.plot.b1go = true;
      api.save();
      api.toast(dlg('tick.smoke-over-the-covered-market'));
      plotNpcs(api);
    }
    if (t >= 2 && !y.plot.b3go) {
      y.plot.b3go = true;
      api.save();
      api.toast(dlg('tick.a-note-in-your-pigeonhole'));
    }
    if (t >= 3 && !y.plot.b5go) {
      y.plot.b5go = true;
      api.save();
      api.toast(dlg('tick.aurelia-is-looking-for-you'));
    }
    // the finale opens once Trinity's work is done and Aurelia has spoken
    if (
      t >= 3 &&
      y.plot.b5 &&
      !y.plot.b6go &&
      m.cats.includes('dispel') &&
      electives(api).length >= 3 &&
      tripStage(api) === 'done'
    ) {
      y.plot.b6go = true;
      api.save();
      api.setClock(22 * 60);
      api.refreshDoors();
      api.toast(dlg('tick.is-missing-finals-are-tomorrow', { partnerName: partnerName(api) }));
      plotNpcs(api);
    }
    // the Proctors' licence: once you can ward
    if (m.cats.includes('protect') && !y.licence) {
      y.licence = true;
      api.save();
      api.toast(dlg('tick.the-proctors-licence-you-may'));
    }
    plotNpcs(api);
    // incidents: now and then, never two at once, not before Michaelmas
    const now = api.clock() + (y.inc.day || 0) * 1440;
    if (y.inc.lastClock != null && api.clock() < y.inc.lastClock) y.inc.day = (y.inc.day || 0) + 1;
    y.inc.lastClock = api.clock();
    if (t >= 1 && y.plot.b1 && !y.inc.active && !api.interior()) {
      const due = Object.keys(FIRST).find(k => !(y.inc.seen || {})[k] && FIRST[k](api));
      if (due) startIncident(api, due);
      else if (
        Object.keys(FIRST).every(k => (y.inc.seen || {})[k]) &&
        now - (y.inc.last || 0) > INCIDENT.gap &&
        Math.random() < INCIDENT.chance
      )
        startIncident(api);
    }
  }
  function blockExit(api, x) {
    const trip = tripBlock(api, x) || samplesBlock(api, x);
    if (trip) return trip;
    if (api.mapId() !== 'wrenford' || x.to !== 'world' || !learning(api)) return null;
    const y = Y(api);
    if (y.licence) return null;
    return dlg('blockExit.a-bulldog-steps-across-the');
  }

  // ── the journal ──
  function journal(api) {
    const y = Y(api),
      t = term(api),
      out = [];
    if (!learning(api)) return samplesJournal(api);
    if (!t || t >= 4) return '';
    out.push(
      dlg('journal.term-still-to-do-before', {
        terms: TERMS[t],
        finals: t >= 3 ? 'Finals' : 'Collections',
        termNeeds: termNeeds(api).join('; ') || dlg('journal.nothing-sit-it-with-professor')
      })
    );
    if (tutorialDue(api))
      out.push(dlg('journal.a-tutorial-with-dr-penhallow', { partnerName: partnerName(api) }));
    if (y.box < 4) out.push(dlg('journal.the-wrenford-fancy-the-schools', { box: y.box }));
    if (t >= 1 && t <= 3 && !y.spars[t])
      out.push(dlg('journal.spar-with-for-the-term', { partnerName: partnerName(api) }));
    if (y.inc.active) out.push(dlg('journal.trouble-at', { where: y.inc.active.where }));
    if (y.plot.b3go && !y.plot.b3) out.push(dlg('journal.mr-quill-left-a-note'));
    if (y.plot.b5go && !y.plot.b5) out.push(dlg('journal.aurelia-is-looking-for-you'));
    return out.join('\n');
  }

  // ── Finals' viva: a bout with the Master of the Schools, holding back nothing you've been taught ──
  function viva(api, tries) {
    const y = Y(api),
      m = mg(api);
    api.dialog('Professor Thorley', dlg('viva.the-calls-are-passed-now', { wizName: api.wizName() }), [
      {
        label: dlg('viva.into-the-circle'),
        fn: () =>
          api.spar({
            foes: [
              {
                key: api.chars.weizan ? 'weizan' : 'fizzwick',
                wizard: true,
                hp: 46,
                known: {
                  glyphs: api.glyphs.map((_, i) => i),
                  elems: api.elems.slice(),
                  cats: m.cats.slice(),
                  rings: m.rings || 2,
                  skin: !!m.skin
                }
              }
            ],
            text: {
              winTitle: 'Viva Passed',
              win: dlg('viva.the-master-lowers-their-hands'),
              loseTitle: 'Not Yet',
              lose: dlg('viva.not-yet-says-the-master')
            },
            onWin: () => {
              y.exams.finals = true;
              y.term = 4;
              api.learn({ rings: 3, grad: true });
              api.addMoney(REWARD.finals.purse + (tries === 1 ? REWARD.first : 0));
              api.addPotions(REWARD.finals.potions);
              api.save();
              api.toast(
                dlg('viva.graduated-the-outer-ring-is', {
                  purse: Money.say(REWARD.finals.purse + (tries === 1 ? REWARD.first : 0)),
                  potions: REWARD.finals.potions
                })
              );
              setTimeout(() => api.dialog('Encaenia', dlg('viva.the-whole-university-in-radwell'), []), 800);
            }
          })
      },
      { label: dlg('viva.later') }
    ]);
  }

  // ── Mr Quill's slips (beat 3) and Aurelia's vision (beat 5): called from js/explore_folk.js ──
  function keeperBeat(api, K) {
    const y = Y(api);
    if (!learning(api) || term(api) < 2 || y.plot.b3) return null;
    return {
      label: dlg('keeperBeat.you-wanted-a-word'),
      fn: () => {
        y.plot.b3 = true;
        api.save();
        api.refreshDoors();
        api.dialog(
          'The Keeper of the Library (' + K + ')',
          dlg('keeperBeat.i-did-takes-you-behind', { K }),
          []
        );
        api.toast(dlg('keeperBeat.the-undercroft-can-be-entered'));
      }
    };
  }
  function aureliaBeat(api, A) {
    const y = Y(api);
    if (!learning(api) || term(api) < 3 || y.plot.b5) return null;
    y.plot.b5 = true;
    api.save();
    api.dialog('A Doctoral Student (' + A + ')', dlg('aureliaBeat.is-waiting-for-you-cards', { A }), []);
    api.toast(dlg('aureliaBeat.aurelias-vision-beneath-the-orrery'));
    return true;
  }
  // Fizzwick's practicals for wards and dispels (js/explore_folk.js asks which are open)
  function labPracticals(api) {
    const y = Y(api),
      m = mg(api),
      out = [];
    if (!learning(api)) return out;
    const home = api.homeElem();
    if (y.lect.wards && !m.cats.includes('protect'))
      out.push({ cat: 'protect', elem: home, name: 'your first ward' });
    if (
      y.lect.unmaking &&
      !m.cats.includes('dispel') &&
      api.glyphSets.dispel.every(g => m.glyphs.includes(g))
    )
      out.push({ cat: 'dispel', elem: home, name: 'your first dispel' });
    return out;
  }
  // the Master of the Schools' Steelhide practical (Hilary)
  function skinDue(api) {
    const m = mg(api);
    return learning(api) && term(api) >= 2 && !m.skin;
  }

  // a face for the dialog box: Wil / Nell and Ashgrove have theirs on their character entries (their art,
  // see ensureChars); the rest have a `face` in PEOPLE or wait for their art (docs/art-prompts.md)
  function face(n, api) {
    if (n.role === 'tripMaster') return 'portraits/small/' + MASTER + '.jpg';
    if (n.role === 'labMaster') return 'portraits/small/' + LAB + '.jpg';
    const k = isPartnerRole(n.role) ? 'partner' : n.role === 'ashgrove' ? 'ashgrove' : null,
      c = k && api.chars[k];
    if (c && c.face) return c.face;
    return (PEOPLE[n.role] && PEOPLE[n.role].face) || null;
  }
  window.ExploreYear = {
    knows,
    title,
    sprite,
    face,
    talk,
    onMap,
    tick,
    afterFight,
    doors,
    blockExit,
    blockTravel,
    tripTalk,
    samplesTalk,
    samplesStage,
    away,
    allyChoices,
    allyKnown,
    journal,
    keeperBeat,
    aureliaBeat,
    labPracticals,
    skinDue,
    partnerName,
    partnerKnown,
    tutorialDue,
    termNeeds,
    PEOPLE,
    LECT,
    REWARD,
    _Y: Y
  };
})();
