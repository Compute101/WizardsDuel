// The University Year (docs/world-design.md, "The University Year"): the three terms at Wrenford after
// Matriculation. Lectures in the Examination Schools, practicals (js/explore_folk.js, Fizzwick and the
// Master of the Schools), the Boxing Club, your tutorial partner (Wil or Nell Ashby), the terms' exams
// (Collections, then Finals), incidents in the streets, and the mystery of All Absent underneath it all.
// Runs through folkApi (js/explore.js); its state is quests.year (saved with the game).
// ExploreYear: knows(role) / title / sprite / talk(n, api) for its people; onMap, tick, afterFight,
// doors, blockExit, allyKnown and journal for explore.js.
(function () {
  'use strict';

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
    water: 'a drench: their next Lightning hits harder, their next Fire is doused',
    air: 'a gust that skips over guarding minions',
    earth: 'nothing extra, but it is magic: a ward stops it',
    lightning: 'a mana burn',
    ice: 'frostbite',
    arcane: 'it unweaves their enchantments',
    dark: 'dread'
  };
  // money in pennies (js/money.js): 12 to the shilling, 240 to the crown
  const REWARD = {
    partner: 30, // half a crown, the term's wager
    box: Money.s(10),
    coll: { purse: Money.s(30), potions: 2 },
    first: Money.s(20),
    finals: { purse: Money.c(2) + Money.s(10), potions: 3 },
    lectPotion: 1,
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
      text: 'A stout man with no eyebrows strides to the front. The front row is empty; it always is. "Fire! The most honest of the elements. It wants one thing: more." A flick of the tongs and a ball of flame hangs over the bench, swelling. "Feed it and it grows. Hold it and it grows. Throw it, quickly, before it decides to grow on you." The ball streaks into a dummy, which goes up like a haystack. "Strong strikes leave a scorch behind. And never, ever stand in front of the Water students in an exam."'
    },
    water: {
      who: 'Miss Perpetua Wells',
      text: 'A tall, damp woman takes the lectern; a drip falls from her hem with every step. "Water does not hit. It arrives." A wave curls out of nothing and crashes over the dummy. "It soaks in, too. Anything a Water strike lands on is drenched: the next Lightning that finds it hits harder, and the next Fire is doused. Remember that when you choose your friends."'
    },
    air: {
      who: 'Professor Halcyon Drift',
      text: 'An old man in a gown that never stops flapping paces the stage from end to end. His notes keep blowing away; he keeps not picking them up. "Air is the element of getting past. Past walls. Past guards. Past those who stand in the way." A whirlwind lifts the dummy clean off its stand. "An Air strike gusts over the minions guarding a wizard, straight at the wizard. Very rude. Very useful."'
    },
    earth: {
      who: 'Dr Agnes Barrow',
      text: 'A sturdy, sun-browned woman stands among crates of rocks she has asked you twice not to touch. "Earth. Before the Unweaving we taught it as a separate art, Physical, and the Collegium paid for that mistake." A boulder heaves up over her head and drops on the dummy. "Hear me: Earth is magic. A ward stops it like any other strike. And a blow is not Earth. Don\'t confuse the two in the field."'
    },
    lightning: {
      who: 'Dr Erasmus Fulmer',
      text: 'A wiry man whose hair stands straight up bounds to the bench, sparks crawling between his fingers. "Lightning! The fastest working there is, and the greediest." A storm cloud gathers over the dummy and splits it with a bolt. "It doesn\'t just hurt. It burns the mana out of whoever it strikes. A wizard with no mana is a wizard with a stick."'
    },
    ice: {
      who: 'Professor Ingrid Rime',
      text: 'A tall, stern woman in a white fur hat takes the lectern. The inkwells in the front row freeze over. "Ice is patience made solid." A snowflake the size of a cartwheel crystallises over the dummy, turns once and shatters. "A strong Ice strike leaves frostbite in the wound. It will slow them down long after you have stopped." Her breath mists. "Questions?"'
    },
    arcane: {
      who: 'Dr Oriel Nightingale',
      text: 'A slight scholar of no particular age opens a book, and violet runes drift up off its pages. "The Arcane is the element beneath the other elements (see Collegium, Lectures, vol. IV, sadly lost). It shares a glyph with each of them (see your primer, pp. 1 to 4)." A volley of pulsing blue orbs pours into the dummy. "A strong Arcane strike unweaves its target\'s enchantments, which is to say, footnote one: very annoying for them."'
    },
    dark: {
      who: 'Dr Lavinia Crowe',
      text: 'The lamps go out. In the dark a calm voice begins. "I am the only Fellow of this University who went into Corvanthe after the Unweaving and came back out." A ring of runes lights on the floor round the dummy, whirls, and burns white. "The Dark is not evil. It is the element of endings, and everything ends. A strong Dark strike leaves dread behind it." The lamps come back on. She is standing exactly where she was.'
    },
    wards: {
      who: 'Professor Ingrid Rime',
      text: '"Today: walls." Professor Rime raises a ward round herself, and frost orbits it. "A ward stops magic. It does not stop a fist, a blade or a bite; for those you want Steelhide, and the Master of the Schools will teach you that. A ward resists every element but one: its opposite, across the wheel, unravels it. A sealed ward does not wear, and a dispel must break the seal before it can touch the ward." She taps it. "Build your walls in an element your foe cannot cast."'
    },
    unmaking: {
      who: 'Dr Oriel Nightingale',
      text: '"Unmaking (see Statutes, III: no working that cannot be undone)." Dr Nightingale lifts a hand and the ward round a dummy comes apart in threads. "A dispel breaks wards: twice as hard if it is the ward\'s opposite element. With no ward to break, it strips an enchantment instead. And one may unmake one\'s own curses: Cleanse. Footnote: the Dispel glyphs are in the Library. Footnote two: you will need them."'
    }
  };
  const QUESTIONS = {
    wards: [
      [
        'What unravels a ward fastest?',
        ['Its opposite element', 'Its own element', 'Any Greater strike', 'A blow'],
        0
      ],
      ['What does a ward stop?', ['Magic, never blows', 'Blows, never magic', 'Everything', 'Only curses'], 0]
    ],
    unmaking: [
      [
        'What does a dispel do when there is no ward to break?',
        ['Strips an enchantment', 'Nothing at all', 'Heals its caster', 'Breaks a minion'],
        0
      ],
      [
        'What does a seal do to a dispel?',
        ['The dispel only breaks the seal', 'Doubles it', 'Nothing', 'Turns it on its caster'],
        0
      ]
    ]
  };
  function lectQuestions(id, api) {
    if (QUESTIONS[id]) return QUESTIONS[id];
    const opp = api.elems[(api.elems.indexOf(id) + 4) % 8];
    const others = shuffle(api.elems.filter(e => e !== id && e !== opp)).slice(0, 3);
    const q1 = [
      'What is ' + up(id) + "'s opposite, across the wheel?",
      shuffle([opp].concat(others)).map(up)
    ];
    q1.push(q1[1].indexOf(up(opp)));
    const wrong = shuffle(Object.keys(RIDERS).filter(e => e !== id))
      .slice(0, 3)
      .map(e => RIDERS[e]);
    const opts = shuffle([RIDERS[id]].concat(wrong));
    const q2 = [
      'What does a strong ' + up(id) + ' strike leave behind?',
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
        'learn ' +
          (t === 1
            ? 'an elective element'
            : t === 2
              ? 'a second elective element'
              : 'a third elective element') +
          " (its primer, its lecture and Fizzwick's practical)"
      );
    if (t === 1 && !y.plot.b2)
      left.push(
        y.plot.b1
          ? "keep watch in Founders' Quad after dark (ask " + partnerName(api) + ')'
          : 'see to the trouble in the Covered Market'
      );
    if (t >= 2 && !m.cats.includes('protect'))
      left.push("learn to ward (the lecture On Wards, then Fizzwick's practical)");
    if (t >= 2 && !m.skin) left.push('learn Steelhide (the Master of the Schools)');
    if (t === 2 && !y.plot.b4)
      left.push(
        y.plot.b3
          ? 'go down into the Undercroft, under the Covered Market'
          : 'see what Mr Quill wants (the Library)'
      );
    if (t >= 3 && !m.cats.includes('dispel'))
      left.push("learn to dispel (Dispel's primer, the lecture On Unmaking, then Fizzwick's practical)");
    if (t === 3 && !y.plot.b6 && !y.plot.b6go && tripStage(api) !== 'done')
      left.push(
        tripStage(api)
          ? "go on the Schools' field trip to Corvanthe (" +
              (tripStage(api) === 'muster'
                ? 'the Master is waiting at the Wardgate, at the end of the Corvanthe Road'
                : 'stay with the Master') +
              ')'
          : "go on the Schools' field trip to Corvanthe (ask the Master of the Schools)"
      );
    if (t === 3 && !y.plot.b6)
      left.push(
        y.plot.b5
          ? y.plot.b6go
            ? 'find ' + partnerName(api) + ': beneath the Orrery, in Radwell Square'
            : "finish the term's work; then come back to the Examination Schools"
          : 'hear what Aurelia has seen (Radwell Square)'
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
                // friend the same round (guardianOf in js/game.js; on the battlescape, standing next to them)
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
                // wheel, either way (executeTide in js/game.js)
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
          (i === 0
            ? "\n\n(Cast each call as it's given. " +
              need +
              ' of ' +
              n +
              ' to pass. Retakes whenever you like.)'
            : ''),
        [
          {
            label: 'Cast it',
            fn: async () => {
              const ok = await api.practise(c);
              if (ok) score++;
              i++;
              next(
                (ok ? 'A nod, and a mark in the book.' : 'A pause, and a different mark in the book.') +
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
        if (!(W(api).stage >= 1)) {
          say(
            null,
            'A board of lecture notices, most of them for a University you aren\'t a member of yet. "Members only. Matriculate first."'
          );
          return true;
        }
        if (!learning(api)) {
          say(
            null,
            'The lecture list for the term, pinned up in a neat hand. You know all of this already; you could give half of these lectures yourself.'
          );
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
        add(home, LECT[home].who + ': On ' + up(home) + ' (your element)', true);
        for (const e of api.elems) {
          if (e === home || e === ban) continue;
          const free = y.lect[e] || heardElect < allowed;
          add(
            e,
            LECT[e].who + ': On ' + up(e),
            free,
            heardElect >= 3 ? 'your timetable is full' : 'next term'
          );
        }
        add('wards', LECT.wards.who + ': On Wards', t >= 2, 'Hilary term');
        add('unmaking', LECT.unmaking.who + ': On Unmaking', t >= 3, 'Trinity term');
        say(
          'The Lecture List',
          "The Examination Schools' lecture theatre: tiered benches, a long scorched demonstration bench, and a list on the board. " +
            (t ? TERMS[Math.min(3, t)] + ' term. ' : '') +
            'You may hear ' +
            allowed +
            ' elective element' +
            (allowed > 1 ? 's' : '') +
            " by this term (you've heard " +
            heardElect +
            '), and your own element whenever you like. ' +
            up(ban) +
            " isn't offered to you: your gift runs the other way.",
          list.concat({ label: 'Not now' })
        );
        return true;
      }

      case 'examiner': {
        if (!learning(api)) {
          say(
            null,
            'Professor Thorley, small and terrifying, looks up from a pile of scripts. "You\'ve graduated. I remember your viva. So, I suspect, do you."'
          );
          return true;
        }
        const t = term(api);
        if (!t) {
          say(
            null,
            'Professor Thorley, small and terrifying, looks up from a pile of scripts. "Matriculate first. Then lectures. Then, at the end of term, me."'
          );
          return true;
        }
        const left = termNeeds(api),
          kind = t >= 3 ? 'finals' : 'coll' + t,
          label = t >= 3 ? 'Finals' : 'Collections';
        if (left.length) {
          say(
            null,
            'Professor Thorley looks up from a pile of scripts. "' +
              TERMS[t] +
              ' term. ' +
              label +
              " when you're ready, and you are not ready. Still to do: " +
              left.join('; ') +
              '."'
          );
          return true;
        }
        say(
          null,
          '"' +
            me +
            '. ' +
            label +
            '?" Professor Thorley uncaps a pen. "I shall call spells. You will cast them. ' +
            (t >= 3
              ? 'Ten calls, then a viva: a bout with the Master of the Schools, holding back nothing you have been taught.'
              : 'Six calls.') +
            ' Seven in ten to pass, and you may sit again as often as you like. Nobody here has ever failed for good, only for now."',
          [
            {
              label: 'Sit ' + label,
              fn: () =>
                runExam(api, kind, (pass, score, n, tries) => {
                  if (!pass) {
                    say(
                      null,
                      score +
                        ' of ' +
                        n +
                        '. Professor Thorley writes something short. "Not yet. Go and practise; the Laboratory\'s open. Come back whenever you like."'
                    );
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
                    score +
                      ' of ' +
                      n +
                      '. "Passed' +
                      (tries === 1 ? ', and at the first sitting. A First, in fact' : '') +
                      '." Professor Thorley signs the slip. "' +
                      (t === 1 ? 'You may cast at the middle ring from today. Use it carefully. ' : '') +
                      TERMS[t + 1] +
                      ' term begins. Off you go."'
                  );
                  api.toast(
                    'Collections passed! +' +
                      Money.say(REWARD.coll.purse + (tries === 1 ? REWARD.first : 0)) +
                      ', +' +
                      REWARD.coll.potions +
                      ' potions' +
                      (t === 1 ? ' · middle ring unlocked' : '') +
                      ' · ' +
                      TERMS[t + 1] +
                      ' term'
                  );
                })
            },
            { label: 'Not yet' }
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
        const tips = [
          '"Tolley?" says the Head Porter, who coaches the club, leaning on the ropes. "Count his punches. Then watch what he does after."',
          '"Meg\'s a funny one," the Porter says. "Ever feel you\'re boxing a looking-glass?"',
          '"Horace is patient. He\'s waiting for you to do something, and then he\'s on you. Notice what."',
          '"Jem\'s a gentleman: everything in its proper order. Hurt him, mind, and he stops being one."'
        ];
        const r = y.box;
        if (!(W(api).stage >= 1)) {
          say(
            null,
            'A chalked ring in the Schools\' yard, ropes slung between posts. A tall, moustached man in shirtsleeves bows. "Gentleman Jem, Captain of the Wrenford Fancy. Members of the University only, I\'m afraid. Matriculate, and come and be hit."'
          );
          return true;
        }
        if (r >= rungs.length) {
          say(
            null,
            'Gentleman Jem bows. "The Champion! Come back any time and keep us honest." He touches his brow. "Nobody here forgets a bout like that."',
            [
              { label: 'A friendly bout with Jem', fn: () => box(api, 'boxer_jem', false) },
              { label: 'Not now' }
            ]
          );
          return true;
        }
        const f = api.fighters[rungs[r]] || {},
          nm = (f.name || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        say(
          null,
          (r
            ? '"Next on the card: ' + nm + '."'
            : 'A chalked ring in the Schools\' yard, ropes slung between posts. A tall, moustached man in shirtsleeves bows. "Gentleman Jem, Captain of the Wrenford Fancy. Bare knuckles, no magic, no hard feelings: the Statutes are very clear about magic in the ring. Fists, a guard, a grapple. Every one of us has a way of fighting, and the club\'s secret is that you can learn it." He grins. "First on the card: ' +
              nm +
              '."') +
            '\n\n' +
            tips[r] +
            '\n\n(Purse: ' +
            Money.say(REWARD.box) +
            " a win. Beat the Champion and you'll hit harder for good.)",
          [{ label: 'Box ' + nm, fn: () => box(api, rungs[r], true) }, { label: 'Not now' }]
        );
        return true;
      }

      case 'hooded': {
        say(
          null,
          "A figure in a dark gown is kneeling by the chapel wall in Founders' Quad, chalking something on the stones. Spill glitters in a bag beside them. They look up, see you, and run.\n\nA whistle shrieks. Two Bulldogs come through the gate at a run, see you standing over a bag of contraband spill, and come straight for you.",
          [
            {
              label: 'Put up your fists',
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
                    win: 'You leave two Bulldogs sitting in the flower bed and are over the wall before the whistles start again. In your hand, without quite knowing how, is something the figure dropped: an old iron key, stamped UNDERCROFT.',
                    loseTitle: 'Caught',
                    lose: 'The Bulldogs march you to the Proctors, who fine you half a mark and believe nothing. In the morning the Head Porter hands you something "found in the Quad, by your feet": an old iron key, stamped UNDERCROFT.'
                  },
                  onWin: () => {
                    y.plot.b2 = true;
                    api.dropNpc('hooded');
                    api.save();
                    api.toast('Clue: an iron key stamped UNDERCROFT');
                  },
                  onLose: () => {
                    y.plot.b2 = true;
                    api.addMoney(-REWARD.fine);
                    api.dropNpc('hooded');
                    api.save();
                    api.toast(
                      'Fined half a mark (' +
                        Money.say(REWARD.fine) +
                        '). Clue: an iron key stamped UNDERCROFT'
                    );
                  }
                })
            },
            {
              label: 'Run',
              fn: () => {
                api.toast("You slip away. They'll be back another night.");
                api.dropNpc('hooded');
              }
            }
          ]
        );
        return true;
      }

      case 'brawl': {
        say(
          null,
          'Outside the Bird and Bell, two townies have a student up against the wall by his gown. "Scholars! Prices doubled since you lot came, and your Word blew up a city." One of them turns to you and spits on his palms. "You want some, gown?"\n\n(No spells in the street: Statute the Fourth. Fists only.)',
          [
            {
              label: 'Step in',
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
                    win: 'They pick themselves up and go off muttering. The student presses some coins on you: "I\'d have been fine. Probably."',
                    loseTitle: 'Gown Nil',
                    lose: 'You come round in the gutter with the student fanning you with a lecture note.'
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
              label: 'Fetch a Bulldog instead',
              fn: () => {
                endIncident(api);
                api.toast('By the time the Bulldog comes, everyone has gone home.');
              }
            }
          ]
        );
        return true;
      }

      case 'gateward': {
        const m = mg(api),
          can = !m || m.cats.includes('protect');
        say(
          null,
          'A college porter is pressed against the gate, his hands on the old ward-stones, which are guttering like candles. "The gate ward\'s failing! Something on the other side keeps leaning on it. Can you hold it while I fetch the Fellows?"',
          [
            {
              label: can ? 'Raise a ward on the gate' : "You can't ward yet",
              disabled: !can,
              fn: async () => {
                const ok = await api.practise({ cat: 'protect', elem: api.homeElem() || 'arcane', tier: 2 });
                if (ok) {
                  api.addMoney(REWARD.gate);
                  endIncident(api);
                  api.toast('The ward holds. +' + Money.say(REWARD.gate) + ' from a grateful college');
                } else
                  say(null, 'Your ward sputters. The porter is still pushing. "Again! Please!"', [
                    { label: 'Again', fn: () => talk(n, api) }
                  ]);
              }
            },
            { label: 'Not my college', fn: () => {} }
          ]
        );
        return true;
      }

      case 'landlady': {
        say(
          null,
          "Mrs Pegg, broad and rosy, polishes a tankard that was already clean. \"Sit down, love, you look like you've walked in from the east road, and everybody who walks in from the east road looks like that.\" She nods at the corner. \"And if you've coin to lose, old Squop's at the winks table. He's not lost a game since the Unweaving. Says it's the only good thing that came out of it.\"",
          [
            {
              label: 'Ask about the regulars',
              fn: () =>
                say(
                  null,
                  '"The scholars drink in the Bird and Bell, mostly. In here it\'s carters, porters, and Squop. And lately a gentleman from All Absent who sits in the snug with his tea and asks after everybody\'s family." She frowns. "Nice man. Asks a lot about the ones who were in Corvanthe."'
                )
            },
            { label: 'Not now' }
          ]
        );
        return true;
      }

      case 'squop': {
        const w = y.winks,
          normal = w.wins >= 2,
          stake = normal ? WINKS_STAKE.normal : WINKS_STAKE.beginner,
          rules = normal ? 'normal' : 'beginner';
        say(
          null,
          'A little old man in a flat cap sits at a felt-covered table, a cup in the middle and coloured counters round its edge. "Winks! The Wizard\'s Duel, as played by those of us with no magic and a steady thumb. You pick a wizard\'s card, I pick mine, and we flick for our spells." He rattles the cup. "' +
            (normal
              ? "You've beaten me twice. Proper rules now, sixpence a game."
              : "Beginner's rules for a beginner. Thruppence a game.") +
            '"' +
            (w.wins || w.losses ? "\n\n(You're " + w.wins + '–' + w.losses + ' against Squop.)' : ''),
          [
            {
              label: 'Play for ' + Money.say(stake),
              disabled: api.purse() < stake,
              fn: () => {
                if (!window.ExplorePub) {
                  api.toast('The winks table is being re-felted. Come back later.');
                  return;
                }
                window.ExplorePub.play(api, { rules, stake, foeName: 'Squop' }).then(r => {
                  if (!r) return;
                  if (r.won) {
                    w.wins++;
                    api.addMoney(stake);
                    api.toast('You beat Squop! +' + Money.say(stake));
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
              label: 'Ask about the rules',
              fn: () =>
                say(
                  null,
                  '"Same as the duel: a strike, a ward or a dispel, picked in secret. A spell costs mana; the bigger it is, the fewer flicks you get to pot it. Pot a wink in the cup and it\'s cast; miss them all and it fizzles. Attack, Guard and Grapple need no flick at all." He winks, which seems appropriate. "There\'s a rulebook in the University bookshop, if you\'re the reading kind."'
                )
            },
            { label: 'Not now' }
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
    api.dialog(L.who, L.text, [{ label: 'Take notes', fn: () => ask(0, 0) }]);
    function ask(i, right, end, face) {
      if (i >= qs.length) {
        const fresh = !y.lect[id];
        y.lect[id] = true;
        const prize = fresh && right === qs.length && !y.ans[id];
        if (fresh) y.ans[id] = right;
        if (prize) api.addPotions(REWARD.lectPotion);
        api.save();
        const next =
          id === 'wards'
            ? 'Fizzwick will see your first ward in the Laboratory.'
            : id === 'unmaking'
              ? "Learn Dispel's glyphs in the Library, then Fizzwick will see your first dispel."
              : id === api.homeElem()
                ? ''
                : "Learn its glyphs in the Library, if you haven't, then Fizzwick will see your first " +
                  up(id) +
                  ' strike in the Laboratory.';
        const close = () => {
          if (face) api.face(face);
          api.dialog(
            L.who,
            (right === qs.length
              ? '"Quite right." '
              : '"' + right + ' of ' + qs.length + '. Read your notes." ') +
              'The lecture ends; the benches empty.' +
              (next ? '\n\n' + next : ''),
            []
          );
          api.toast(
            (fresh ? 'Lecture heard: ' : 'Heard again: ') +
              (id === 'wards' ? 'On Wards' : id === 'unmaking' ? 'On Unmaking' : 'On ' + up(id)) +
              (prize ? ' · +1 potion for answering well' : '')
          );
        };
        if (end) end(close);
        else close();
        return;
      }
      const [q, opts, good] = qs[i];
      if (face) api.face(face);
      const lead = end && i === 0 ? '"Now then. You, ' + me + '." ' : '';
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
        win:
          'The crowd round the ropes roars. ' +
          (key === 'boxer_jem' && ladder
            ? 'Gentleman Jem picks himself up and raises your hand. "The new Champion of the Fancy!"'
            : 'Gentleman Jem holds up your hand.'),
        loseTitle: 'Down',
        lose: 'You sit on the chalk, seeing stars. "Again whenever you\'re ready," says the Head Porter. "Watch what they do."'
      },
      onWin: () => {
        if (!ladder) return;
        y.box++;
        api.addMoney(REWARD.box);
        if (key === 'boxer_jem') {
          api.learn({ atk: 1 });
          api.toast(
            'Champion of the Wrenford Fancy! +' +
              Money.say(REWARD.box) +
              ' · your Attack hits 1 harder for good'
          );
        } else api.toast('Won the bout! +' + Money.say(REWARD.box));
        api.save();
      }
    });
  }

  // ── your tutorial partner ──
  function talkPartner(n, api) {
    const y = Y(api),
      P = partnerName(api),
      me = api.wizName(),
      t = term(api),
      m = mg(api),
      home = api.homeElem(),
      pe = partnerElem(api);
    if (!api.chars.partner) {
      ensureChars(api);
      api.dialog(
        title(n, api),
        '"Hang on, I\'m all over the place." ' + P + ' is rummaging through a satchel. "Talk in a moment?"',
        []
      );
      return true;
    }
    const sparDue =
      t >= 1 &&
      t <= 3 &&
      !y.spars[t] &&
      (t === 1
        ? m && m.cats.includes('damage')
        : t === 2
          ? m && m.cats.includes('protect')
          : m && m.cats.includes('dispel'));
    const spar = label => ({
      label,
      fn: () =>
        api.spar({
          foes: [{ key: 'partner', wizard: true, known: partnerKnown(api) }],
          text: {
            winTitle: 'Bout to You',
            win:
              P + ' laughs from the floor. "All right, all right! That one\'s yours. Same again next term."',
            loseTitle: P + ' Wins',
            lose: '"Ha! Mine." ' + P + ' helps you up. "You left yourself open. Again?"'
          },
          onWin: () => {
            if (!y.spars[t] && t >= 1 && t <= 3) {
              y.spars[t] = true;
              api.addMoney(REWARD.partner);
              api.toast("Won the term's spar with " + P + '! +' + Money.say(REWARD.partner) + ' (the wager)');
              api.save();
            }
          }
        })
    });
    if (!y.plot.met) {
      y.plot.met = true;
      api.save();
      api.dialog(
        title(n, api),
        "A freckled student in a short Commoner's gown thrown over a patched gleaner's jerkin is sitting on the chapel steps, fists half-raised at nobody. \"You're the other new one! Penhallow said to find you. " +
          P +
          " Ashby. We're tutorial partners, apparently: they pair you off with somebody who can do what you can't.\" A grin. \"I'm " +
          up(pe) +
          ". You're " +
          up(home || 'arcane') +
          ', yeah? So I can\'t ever do yours and you can\'t ever do mine. That\'s going to make sparring interesting."\n\n"My family glean the Corvanthe Road. My sister Clemency was a first-year at the Collegium, on the day." The grin goes. "She\'s down in the Drowned Quarter now. I\'ve seen her. She doesn\'t know me." A shrug that doesn\'t work. "Anyway. Spar with me each term? Half a crown says I win."',
        [{ label: "You're on" }]
      );
      return true;
    }
    let line;
    if (y.plot.b6)
      line =
        '"' +
        me +
        '." ' +
        P +
        ' looks better than they have all year. "Still sparring? Good. I\'m coming east with you, you know, when you go. Somebody has to keep you out of cellars."';
    else if (y.plot.b5)
      line =
        P +
        ' won\'t quite meet your eye. "Dr Ashgrove says there might be a way. For the Echoes. For Clemency. A proper way, a scholarly one, not like the Word." A pause. "Don\'t look at me like that. You didn\'t lose anybody."';
    else if (y.plot.b4)
      line =
        '"A ledger marked A.A.?" ' +
        P +
        " goes quiet. \"All Absent. Dr Ashgrove's college. He's been kind to me, you know. He knew Clemency's tutor.\" A frown. \"It'll be some porter on the take. It'll be nothing.\"";
    else if (y.plot.b1)
      line =
        '"An Echo! In Wrenford! In the market!" ' +
        P +
        ' is pale under the freckles. "They don\'t come out here. They walk home. They always walk home. Somebody brought that one."';
    else
      line =
        '"' +
        TERMS[Math.max(1, t)] +
        ' term, ' +
        me +
        '. Library, lectures, Laboratory, and the Fancy in the evenings. I\'ve been hit by Mirror Meg four times. She just does what you did!"';
    const ch = [];
    if (sparDue) ch.push(spar('Spar for the term (half a crown on it)'));
    else if (t >= 1 && !y.plot.b6) ch.push(spar('A friendly spar'));
    else if (y.plot.b6) ch.push(spar('A friendly spar'));
    if (y.plot.b1 && !y.plot.b2)
      ch.unshift({
        label: "Keep watch in Founders' Quad tonight",
        fn: () => {
          api.setClock(22 * 60);
          plotNpcs(api);
          api.dialog(
            title(n, api),
            '"Somebody brought that Echo here, and Bulldogs don\'t walk the Quad after the bell." ' +
              P +
              ' settles on the chapel steps with you as the light goes. Hours later, by the chapel wall, something moves.',
            []
          );
        }
      });
    ch.push({ label: 'Not now' });
    api.dialog(
      title(n, api),
      line +
        (y.plot.b1 && !y.plot.b2
          ? '\n\n"Want to keep watch tonight? Whoever let it loose has to come back for the rest."'
          : '') +
        (sparDue ? '\n\n"Spar? This term\'s bout. Half a crown on it."' : ''),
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
      D = "The Senior Tutor (Dr Penhallow, Founders')",
      t = term(api);
    if (tutorialDue(api) && y.plot.met && api.chars.partner) {
      runTutorial(api);
      return true;
    }
    if (n.role === 'tutPartner') {
      api.dialog(title(n, api), '"Go on, sit down. She doesn\'t bite. Much."', []);
      return true;
    }
    api.face(PEOPLE.tutorRoom.face);
    if (tutorialDue(api))
      api.dialog(
        D,
        '"A tutorial needs two." Dr Penhallow looks past you at the door. "Your partner, Ashby. You\'ll find ' +
          P +
          ' on the chapel steps, I expect, with fists up at nothing. Fetch them and come back."',
        []
      );
    else if (t >= 4 || !learning(api))
      api.dialog(
        D,
        '"No more tutorials, I\'m afraid. You\'re a graduate; you may call on me socially, which is much worse." She pours you a very small sherry.',
        []
      );
    else
      api.dialog(
        D,
        '"Same time next term." Dr Penhallow doesn\'t look up from the essays. "And do read something that isn\'t on the list. It\'s the only reading that ever sticks."',
        []
      );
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
        // what you've read in the Library: a book that fits the essay gets a word in the next tutorial
        read: id => (api.booksRead ? api.booksRead() : []).includes(id),
        readAny: re => (api.booksRead ? api.booksRead() : []).some(id => re.test(id))
      },
      script = TUTORIALS[t] && TUTORIALS[t](c).filter(Boolean);
    if (!script) return;
    tutRunning = true;
    const who = {
      T: ["The Senior Tutor (Dr Penhallow, Founders')", PEOPLE.tutorRoom.face],
      P: [c.P + ' Ashby', (api.chars.partner && api.chars.partner.face) || null],
      N: ["Dr Penhallow's Rooms", null]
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
        api.toast(TERMS[t] + ' tutorial done. An hour with Dr Penhallow.');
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
          : [{ label: steps[i] === DONE ? 'Leave' : '▸', fn: next }]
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
          [
            'T',
            '"You\'ve read the Commentary, I see. You have the look." A dry glance. "The second hand in the margin, the one that says nobody understood it and everybody voted for it, is mine. I was angrier then."'
          ],
          ['P', '"You wrote in a library book?"'],
          ['T', '"I wrote the library."']
        ]
      ],
      [
        'W7',
        c => [
          [
            'T',
            '"Mr Quill tells me you found Orrin\'s letter in the Remnant." Her voice changes, very slightly. "\'Be so careful it bores you.\' He meant it as a joke, I think. We built a university on it."'
          ]
        ]
      ],
      [
        /^[GS]\d/,
        c => [
          [
            'T',
            '"Mr Quill says you\'ve been up in the Cabinet, reading about places that aren\'t on any list." Approval, almost. "Good. That\'s the reading that sticks."'
          ],
          ['P', '"There\'s an upstairs?"']
        ]
      ]
    ],
    // the essay: "None that cannot be undone." Discuss.
    2: [
      [
        'W7',
        c => [
          [
            'T',
            '"You ended your essay on Orrin\'s letter. Everyone quotes the drink at the Inkwell. Nobody, until you, quoted the end." She reads it off your pages: "\'Be so careful it bores you.\'"'
          ],
          ['P', '"That\'s the end? That\'s a terrible end."'],
          ['T', '"It\'s the only good one."']
        ]
      ],
      [
        'W4',
        c => [
          [
            'T',
            '"You argued from On Opposites: that a working can be undone so long as somebody living can cast its opposite. Neat. And your proof, apparently, is ' +
              c.P +
              '."'
          ],
          ['P', '"I\'m a proof!"'],
          ['T', '"You\'re a footnote. Sit down."']
        ]
      ],
      [
        'W2',
        c => [
          [
            'T',
            '"You leaned on the Commentary for the third Statute. Careful: half the margin in that copy is mine, and I was wrong at least twice." A pause. "Not about the third."'
          ]
        ]
      ],
      [
        'W1',
        c => [
          [
            'T',
            '"You opened with the Founding minutes. \'That we will teach, and that we will be careful.\'" She almost smiles. "I took those minutes. It was a very short meeting. Nobody could think of anything else to say."'
          ]
        ]
      ]
    ],
    // the essay: "Is spill a commodity, or a remains?"
    3: [
      [
        'W5',
        c => [
          [
            'T',
            '"Your spill essay. You used the Roll of the Absent: a list of names, for an essay about crystals." She turns a page of it. "It was the right thing to use. It was not a comfortable thing to mark."'
          ],
          ['P', 'Quietly: "Clem\'s in volume nine. I checked."']
        ]
      ],
      [
        'W6',
        c => [
          [
            'T',
            '"You quoted On Echoes: \'you are, in the strict sense, interrupting someone.\' I\'ve thought about it all week." She sets your essay down. "I rather wish I hadn\'t."'
          ],
          ['P', '"Interrupting. I like that. Better than killing."']
        ]
      ],
      [
        'S1',
        c => [
          [
            'T',
            '"You went up to the Cabinet and read the geologists: spill as a mineral, like any other. A third answer. Mr Quill will be thrilled; nobody reads that shelf."'
          ],
          ['P', '"So it\'s a rock. Rocks don\'t have sisters."']
        ]
      ],
      [
        'L4',
        c => [
          [
            'T',
            '"You quoted On Quintessence. That book was in the Collegium. Where on earth did you read it?" She holds up a hand. "No. Don\'t tell me. I\'d have to tell the Proctors."'
          ]
        ]
      ]
    ]
  };
  function readingLine(c, t) {
    for (const [id, f] of READING[t] || [])
      if (typeof id === 'string' ? c.read(id) : c.readAny(id)) return f(c);
    return [];
  }
  // one per term; c: P (Wil / Nell), me, home and pe (your element and your partner's), plot, winks.
  // A step is [who, text] (T the Tutor, P your partner, N narration) or [who, text, [[choice, [steps]], …]]
  const TUTORIALS = {
    1: c => [
      [
        'N',
        "Two flights up Staircase III. Dr Penhallow's rooms smell of coal smoke and old paper: two armchairs, a desk buried in essays, a window over the quad. " +
          c.P +
          ' is already in one of the armchairs with their knees up, eating an apple.'
      ],
      [
        'T',
        '"Sit, ' +
          c.me +
          '. ' +
          c.P +
          ' has been telling me about the Fancy. At length." The essays are squared off. "Half a term. How are you finding Wrenford?"',
        [
          [
            'I love it here',
            [
              ['P', '"Course you do. You\'ve not been hit by Mirror Meg yet."'],
              ['T', '"Good. It\'s meant to be easy to love. That was rather the point of it."']
            ]
          ],
          [
            "It's very quiet",
            [
              [
                'T',
                '"Yes. We chose it for that. Nothing had ever happened in Wrenford, and we mean to keep it so."'
              ],
              c.plot.b1
                ? ['P', '"Apart from the Echo in the market."']
                : ['P', '"Give it time. I\'m here now."'],
              c.plot.b1 ? ['T', 'A pause, a little too long. "Apart from that."'] : null
            ].filter(Boolean)
          ],
          [
            'The Library is the best part',
            [
              ['T', '"Mr Quill will be unbearable if he hears that. Don\'t tell him."'],
              ['P', '"I\'ve been in once. He asked me to stop breathing on the books."']
            ]
          ]
        ]
      ],
      [
        'T',
        '"Now. You\'ll have seen the Statutes of Caution in every lodge. I drafted them, the first winter, in a borrowed room over a chandler\'s. No working larger than its maker. None without a witness. None that cannot be undone. None in the street. No Word not understood."\n\n"Somebody added a sixth in pencil. I have never found out who, and I have never rubbed it out."'
      ],
      ['P', "\"'Don't be clever.' Everyone knows that one.\""],
      ...readingLine(c, 1),
      [
        'T',
        '"Everyone knows it. Nobody keeps it. Which brings me to why the two of you are sitting in the same room." She looks at you. "Do you know why we pair students as we do?"',
        [
          ['So we can spar?', [['T', '"Partly. It keeps the Schools busy."']]],
          ["Because we're opposites", [['T', '"Closer."']]],
          [
            'Because nobody else would have ' + c.P + '?',
            [
              ['P', '"Oi!"'],
              ['T', '"That too. But no."']
            ]
          ]
        ]
      ],
      [
        'T',
        '"A working is a promise you make to the world. Your partner is the one person in Wrenford who can always break your promise for you. Every ward you raise in ' +
          c.home +
          ', ' +
          c.P +
          "'s " +
          c.pe +
          ' will unpick, and every ward ' +
          c.P +
          ' raises, yours will. That is the third Statute, walking about in a gown: none that cannot be undone."\n\n"In Corvanthe nobody in that room had a partner. Seven councillors and an Archmage, and not one of them could have stopped it once it was spoken."'
      ],
      ['P', 'Quietly: "Orrin could have."'],
      [
        'T',
        '"Orrin could only say no. He said it. It wasn\'t enough." She straightens essays that don\'t need straightening. "Right. Let\'s get to the work. Glyph-forms first, ' +
          c.me +
          '. ' +
          c.P +
          ', put the apple down."'
      ],
      WORK,
      [
        'N',
        'An hour later you come down Staircase III with ink on your fingers, your head full of glyph-forms, and next term\'s essay title in Dr Penhallow\'s small hand:\n\n"None that cannot be undone." Discuss.'
      ],
      ['P', '"I\'m going to write mine about Mirror Meg."'],
      DONE
    ],
    2: c => [
      [
        'N',
        "Snow on the quad. Dr Penhallow's fire is lit, and there's tea, which there wasn't last term. " +
          c.P +
          ' has taken the armchair nearest the fire and is pretending not to steam.'
      ],
      [
        'T',
        '"Your essays. ' +
          c.me +
          ', yours was sound, and a little too tidy. ' +
          c.P +
          ', yours was about a boxer."'
      ],
      ['P', '"It had a thesis!"'],
      [
        'T',
        '"It had a left hook. Sit down, ' + c.me + '. How was the vacation?"',
        [
          [
            'I stayed and read',
            [
              ['T', '"Commendable. Dull, but commendable."'],
              ['P', '"Bet Mr Quill liked that. Did he let you breathe?"']
            ]
          ],
          [
            "I played winks at the Wren's Nest",
            [
              c.winks
                ? ['P', '"You beat Squop? Nobody beats Squop!"']
                : ['P', '"Did Squop take your money? He takes everyone\'s."'],
              [
                'T',
                '"That man has had half the Senior Common Room\'s stipends off them over the years. I include myself."'
              ]
            ]
          ],
          [
            'How was yours, ' + c.P + '?',
            [
              [
                'P',
                '"Out on the Road with Mum and Dad. Gleaning." The grin goes. "We went as far as the Wardgate. I didn\'t see her."'
              ],
              ['T', 'Gently: "No."']
            ]
          ]
        ]
      ],
      ...readingLine(c, 2),
      [
        'T',
        '"Today, quintessence. You\'ve seen Widow Coyle buy it by the ounce. The Bulldogs call it spill, the gleaners call it a living, the Laboratory calls it reagent."\n\n"What we know is this. The Word took the people of Corvanthe and wove them into the city\'s magic. Unmake an Echo and it walks home and is woven again. What comes away, the thing you sell, is the thread."'
      ],
      ['P', '"So every crystal\'s a bit of somebody."'],
      [
        'T',
        '"That is one reading. The other is that it is only magic, and the somebody walked home whole. Nobody knows. Which is why it\'s licensed, and why it\'s an essay." She looks at you. "What do you think?"',
        [
          [
            "It's only magic. They walk home",
            [
              ['P', 'A long look at you. "Yeah. That\'s what I tell Mum."'],
              ['T', '"A defensible position."']
            ]
          ],
          [
            "It's part of someone. It shouldn't be sold",
            [
              ['P', '"Try saying that on the Road. Spill\'s bread."'],
              ['T', '"Also defensible. You will be poor."']
            ]
          ],
          [
            "I don't know",
            [
              [
                'T',
                '"The only honest answer anyone has given in this room. Write it down; you\'ll need four thousand more words of it."'
              ]
            ]
          ]
        ]
      ],
      [
        'T',
        '"All Absent keeps the notes of the Fellows we lost. Dr Ashgrove asked me last week whether anyone had kept Orrin\'s papers on the Word." She pours more tea. "I told him Orrin kept nothing. That was the whole of his argument: you do not keep a thing like that."'
      ],
      c.plot.b4
        ? ['P', 'Too quickly: "He\'s kind, Dr Ashgrove. He knew Clem\'s tutor."']
        : ['P', '"He\'s kind, Dr Ashgrove. He gave me tea once and didn\'t ask about my boots."'],
      [
        'T',
        '"He is kind." It\'s hard to tell what she means by it. "Right. Let\'s get to the work. Wards. ' +
          c.P +
          ', raise me one in ' +
          c.pe +
          '. ' +
          c.me +
          ', take it down."'
      ],
      WORK,
      [
        'N',
        'An hour later the fire is ash and the quad is dark. Your essay title for Trinity:\n\n"Is spill a commodity, or a remains?"'
      ],
      ['P', '"Remains. Definitely." On the stairs: "I think."'],
      DONE
    ],
    3: c => [
      [
        'N',
        "The window is open on the quad. Somebody is practising Air in the Parks, and a punt pole goes by above the wall. On Dr Penhallow's desk is a map of Corvanthe, its eight districts coloured in like a spell wheel."
      ],
      [
        'T',
        '"Our last tutorial. The next time I see you both will be across an examination table, and I shan\'t be allowed to smile."'
      ],
      ['P', '"Do you ever?"'],
      [
        'T',
        '"Once. It was a long time ago." To you: "Are you ready for Finals?"',
        [
          ['Yes', [['T', '"Nobody is. Good, though."']]],
          [
            'Not even slightly',
            [
              ['P', '"Same."'],
              ['T', '"Then you\'re both exactly the right amount of frightened."']
            ]
          ],
          [
            'Is it true you were away, on the day?',
            [
              [
                'T',
                'She is quiet for a moment. "Everyone who teaches here was. I was at my sister\'s funeral, at Eynham. I saw the light from the road: every colour at once, all night." The map gets a small, needless push straight. "I walked to the Wardgate the next morning. Nobody came out."'
              ]
            ]
          ]
        ]
      ],
      ...readingLine(c, 3),
      [
        'T',
        '"The Word was spoken beneath the Collegium, and it did not know where to stop. It went out through the city like a wheel: fire one way and water opposite; air against earth; lightning against ice; arcane against dark. Eight districts, each soaked in one. In the middle, the Wound."\n\n"You\'ll see the edge of it on the Master\'s field trip. Cindergate. Stay with him."'
      ],
      ['P', 'Not looking at either of you: "Could it be undone?"'],
      [
        'T',
        'Dr Penhallow looks at ' +
          c.P +
          ' for a long time. "The same way it was done. A Word nobody understands, spoken by somebody who is sure. That is the trouble with undoing it. It is the only way anyone has ever found."',
        [
          [
            'Orrin was right',
            [
              [
                'T',
                '"Orrin was right. He was also outvoted seven to one. Being right is not the same as being heard."'
              ]
            ]
          ],
          [
            'Maybe one day someone will understand it',
            [
              ['N', c.P + ' looks up, sharply.'],
              [
                'T',
                '"Maybe. Then it will be a working and not a Word, with a witness, that can be undone, and I shall read the paper with great interest."'
              ]
            ]
          ],
          [
            'Are you all right, ' + c.P + '?',
            [
              ['P', '"Fine. Fine. Thinking about Clem, that\'s all."'],
              ['T', '"Think of her kindly. It\'s the one working that has never gone wrong."']
            ]
          ]
        ]
      ],
      ['T', '"Right. Let\'s get to the work. Unmaking: mine first, then each other\'s."'],
      WORK,
      [
        'N',
        'An hour later, at the door, there is no essay title. "Revise," says Dr Penhallow. "And sleep. You\'ll do neither, but I\'m obliged to say it."'
      ],
      c.plot.b6
        ? ['P', "\"Pint at the Wren's Nest? I'm buying. Don't get used to it.\""]
        : ['P', '"You go on. I\'m going to sit in the quad for a bit."'],
      DONE
    ]
  };

  // ── the finale: beneath the Orrery ──
  function talkFinale(n, api) {
    const y = Y(api),
      P = partnerName(api),
      me = api.wizName();
    if (y.plot.b6) {
      api.dialog(
        title(n, api),
        "The cellar beneath the Orrery is empty now, the chalk circle scrubbed away by the Proctors' men.",
        []
      );
      return true;
    }
    if (!api.chars.ashgrove || !api.chars.partner) {
      ensureChars(api);
      api.dialog('Beneath the Orrery', 'The candles gutter. Give it a moment.', []);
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
          win: 'Ashgrove\'s working comes apart in threads of light, and the circle goes dark. He sits down heavily on the cellar steps. "Margery," he says, to nobody. When the Proctors come down the stairs with their lanterns he holds out his wrists without being asked.',
          loseTitle: 'The Circle Holds',
          lose: "You come round on the cellar floor, the circle still humming. Ashgrove hasn't finished. There's still time."
        },
        onWin: () => {
          y.plot.b6 = true;
          api.addMoney(REWARD.plot);
          api.addPotions(2);
          if (api.deed) api.deed('ashgrove');
          if (turned) {
            api.addAlly({ key: 'partner', wizard: true, name: P + ' Ashby' });
            api.toast(
              'The Word is stopped. ' + P + ' Ashby joins you. +' + Money.say(REWARD.plot) + ', +2 potions'
            );
          } else api.toast('The Word is stopped. +' + Money.say(REWARD.plot) + ', +2 potions');
          api.dropNpc('ashgrove');
          api.dropNpc('partnerLost');
          api.save();
          api.dialog(
            'Beneath the Orrery',
            turned
              ? P +
                  ' sits beside you on the steps while the Proctors work. "She\'d have hated it," they say at last. "Clemency. A Word. She\'d have called him a fool to his face." A long breath. "When you go east, I\'m coming. We\'ll find her properly. The slow way."\n\nFinals are in the morning.'
              : P +
                  ' won\'t look at you as the Proctors lead them up the stairs behind Ashgrove. "I\'m sorry," they say, once, at the top. By the end of the week ' +
                  P +
                  ' has gone down from Wrenford, and nobody knows where.\n\nFinals are in the morning.',
            []
          );
        }
      });
    };
    // talk them down: three things to say, two right ones turn them
    const lines = [
      ['"' + P + '. Clemency was a first-year at the Collegium. She\'d have known what this is."', 1],
      ["\"It's the same kind of Word. It doesn't know where to stop. He doesn't either.\"", 1],
      ['"Fine. Bring her back. What\'s one more city?"', 0],
      ['"You\'re the one who told me they walk home. Let\'s go and find her. The slow way."', 1]
    ];
    const ask = (i, score, order) => {
      if (i >= 2) {
        const turned = score >= 2;
        api.dialog(
          'Beneath the Orrery',
          turned
            ? P +
                ' looks from you to the circle, and steps out of it. "No," ' +
                P +
                ' says, to Ashgrove. "No. Not like this." Ashgrove sighs, like a tutor with a slow pupil, and raises his hands, and the cellar fills with Echo-light.'
            : P +
                ' shakes their head. "You don\'t understand. You didn\'t lose anybody." They turn back to the circle, and Ashgrove raises his hands.',
          [{ label: 'Fight', fn: () => fight(turned) }]
        );
        return;
      }
      api.dialog(
        'Beneath the Orrery',
        i === 0
          ? 'A cellar under Radwell Square, hung with chalked glyphs, crates of spill split open around a circle. In it stands Dr Ashgrove, kindly as ever, a book open on his arm; and beside him, ' +
              P +
              '.\n\n"Ah, ' +
              me +
              '." Ashgrove smiles. "You\'ve come to see. Fifteen years I have kept her work. Margery\'s. And it is finished: a Word that does not unweave, but reweaves. Every Echo, a person again." ' +
              P +
              ' says nothing.\n\nWhat do you say to ' +
              P +
              '?'
          : P + ' hesitates. Ashgrove turns a page.\n\nAnd?',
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
    brawl: [[19.2, 6.6, 'outside the Bird and Bell']],
    gateward: [
      [39.5, 40.4, "All Absent's gate"],
      [7, 16, "Lantern College's gate"]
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
        ? 'Screams from ' + where + '! Something has got loose.'
        : type === 'brawl'
          ? 'Shouting ' + where + ': a Town v Gown brawl!'
          : 'A bell clanging at ' + where + ': a ward is failing!'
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
          api.toast('The Echo breaks. +' + Money.say(REWARD.echo) + " from the Proctors' reward box");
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
            api.toast('An Echo, in Wrenford. The Bulldogs call it a prank. Somebody brought it here.');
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
        label: "🚪 Staircase III (Dr Penhallow's rooms)",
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
        label: '🗝 Unlock the grate (the Undercroft)',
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
        label: '🕯 Down the steps beneath the Orrery',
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
        () =>
          api.dialog(
            'The Undercroft',
            'The smugglers scatter into the culverts. Their crates are full of spill, every kind, packed in straw: far more than any licensed dealer handles in a year. Under the straw is a ledger. Every delivery is to the same two letters: A. A.\n\n(+1 spill of every kind, +2 potions)',
            []
          ),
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
            square:
              '"Forge Square. North, up the main street. Eyes on the rooftops and the doorways. They don\'t hide, but they stand very still."',
            rest: '"The Gleaners\' Rest. West along Wallside, the tavern with its sign still hanging. I want you to know where it is before you need it."',
            out: '"Back to the Wardgate. Walk, don\'t run. Running looks like something worth chasing."'
          }
        : {
            square:
              '"It smells of a forge that\'s been cold for fifteen years," ' +
              P +
              ' says quietly. "And it\'s still warm. How is it still warm?"',
            rest: '"Did you see their faces? Before they came at us. They looked like they were waiting for somebody."',
            out:
              P +
              ' looks back up the street, once. "Clemency was at the Collegium. That\'s two districts round the ring. Not today, I know. Not today."'
          };
    api.dialog(
      who === 'master' ? M + ', the Master of the Schools' : P + ' Ashby',
      lines[st] || '"Stay close."',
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
        '"I said the Wardgate. At the end of the Corvanthe Road, past Hollowmere." ' +
          M +
          ' doesn\'t look up from the drill. "' +
          P +
          ' has already gone ahead. Bring potions: Corvanthe sells none."',
        []
      );
      return true;
    }
    api.dialog(
      M + ', the Master of the Schools',
      '"Trinity." ' +
        M +
        ' lets the drill break up and walks over. "Every year I take the students who can ward, strike and keep their heads, two at a time, through the Wardgate. Not far. Far enough to see what we\'re training for, and to come back."\n\n"You and ' +
        P +
        ' Ashby. We meet at the Wardgate, at the end of the Corvanthe Road, past Hollowmere: two days\' walk, less on a horse. The road is yours to get down. Bring potions; Corvanthe sells none. And come rested."',
      [
        {
          label: "I'll meet you at the Wardgate",
          fn: () => {
            y.trip = { stage: 'muster' };
            api.save();
            api.toast(
              "The Schools' field trip: meet " + M + ' at the Wardgate, at the end of the Corvanthe Road.'
            );
          }
        },
        { label: 'Not yet' }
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
          ? 'The Senior Proctor glances at you and steps aside. "Graduated, Master ' +
              me +
              '? Then you\'re no longer my concern, God help you. Mind the Echoes."'
          : st === 'muster'
            ? '"The Master of the Schools has your name on his chit, ' +
              me +
              '. You go in with him, or not at all."'
            : 'A tall man in a black gown and bands, with a halberd-bearing Bulldog either side of him and a book of names under his arm. "Statute the Ninth. No member of the University in statu pupillari passes the Wardgate without a Master\'s chit." He doesn\'t open the book. "The gleaners go in for money. Undergraduates go in for a dare. I pull more of the second sort out than the first."',
        []
      );
      return true;
    }
    if (n.role === 'tripPartner') {
      api.dialog(
        title(n, api),
        st === 'muster'
          ? P +
              ' is checking the straps on their satchel for the third time. "You came. Good. I thought I\'d be the only one daft enough." A glance at the wall. "Clemency went in that way. Fifteen years ago. Not her, I mean. Her Echo. Never mind."'
          : '"Later, ' + me + '."',
        []
      );
      return true;
    }
    if (n.role !== 'tripMaster') return false;
    if (st === 'muster') {
      api.dialog(
        title(n, api),
        '"' +
          me +
          '. Good." ' +
          M +
          ' looks you over: boots, satchel, staff. "Three rules. One: you stay with me. Two: nobody goes past Forge Square. Three: when I say out, we go out, whatever you\'re in the middle of."\n\n"I\'ll ward and I\'ll unpick. The striking is yours and ' +
          P +
          "'s. If I do it for you, you've learnt nothing but that I'm good at it.\"",
        [
          {
            label: 'Through the Wardgate',
            fn: () => {
              y.trip.stage = 'square';
              api.save();
              api.enterMap('cindergate', 'gate');
            }
          },
          { label: 'A moment first' }
        ]
      );
      return true;
    }
    api.dialog(
      title(n, api),
      term(api) >= 3
        ? '"Trinity, is it? Then ask me at the Schools about the field trip. Not before."'
        : '"Hilary. Hollowmere is as far as you go." ' +
            M +
            ' nods at a sullen second-year being walked back down the road by two Bulldogs. "Every year, one of you. In Trinity I take students in, properly, two at a time. Ask me then."',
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
          "A hand closes on your shoulder before you reach the gate. It's " +
            M +
            ', the Master of the Schools, in a travelling cloak, with two Bulldogs behind him walking a sulky second-year back toward Hollowmere.\n\n"No." Not angry. "The Proctors keep that gate for a reason, and so do I. Through there, a student alone is an Echo by supper."\n\n"In Trinity I take students in, two at a time, properly: a party, a Master, and a way back out. ' +
            (term(api) >= 3
              ? "That's now. Come and ask me at the Schools."
              : 'Learn your trade until then.') +
            ' When you\'ve graduated, and you have people to watch your back, the city is yours to be killed in. Not before."',
          []
        );
        return true;
      }
      return 'The Senior Proctor at the Wardgate shakes his head. "No gownsmen through without a Master\'s chit. Graduate first."';
    }
    if (api.mapId() === 'cindergate' && TRIP_IN.includes(st)) {
      if (st === 'out' && x.to.map === 'corvanthe_road') return null;
      return (
        M +
        ': "' +
        (x.to.map === 'corvanthe_road'
          ? "Not yet. We go out when I say, and I haven't said."
          : 'Not that way. Rule two.') +
        '"'
      );
    }
    return null;
  }
  // travelling to Corvanthe from the world map: as far as the Road
  function blockTravel(api, l) {
    if (!l || l.id !== 'corvanthe' || !learning(api)) return null;
    return tripStage(api) === 'muster'
      ? 'The Master said the Wardgate, at the end of the Corvanthe Road: travel there, and meet him at the gate.'
      : "Undergraduates may go no further than the Corvanthe Road: the Proctors' post at the Wardgate turns back anyone in a gown.";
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
            'Through the Wardgate the air is warm, and smells of a forge. The street runs north between burnt-out houses whose windows still glow, faintly, as if someone has banked a fire inside.\n\n' +
              masterName(api) +
              ' keeps his voice low. "Forge Square, up the main street. Then out. Stay close."',
            []
          ),
        500
      );
    }
  }
  function tripWay(api) {
    const st = tripStage(api);
    if (st === 'square') api.showWay({ x: TRIP.square[0], y: TRIP.square[1], label: 'Forge Square' });
    else if (st === 'rest') {
      const d = api.doorPos('safehouse');
      if (d) api.showWay({ x: d.x, y: d.y, label: "The Gleaners' Rest" });
    } else if (st === 'out') api.showWay({ x: TRIP.gate[0], y: TRIP.gate[1], label: 'The Wardgate' });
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
      api.dialog(
        'Forge Square',
        'The square is ringed with forges, every one of them cold, and in the middle the Smith-Father stands on his plinth with his hammer broken off at the wrist.\n\n"He was a statue before the Unweaving," ' +
          M +
          ' says. "The people who walked past him every morning are still here. Look." In the doorways round the square, figures you took for shadows are turning to face you, slowly, with the heat-shimmer coming off them.\n\n"Line. ' +
          P +
          ", on my left. Strike the ones I've warded you from, and don't chase.\"",
        [{ label: 'Fight', fn: () => tripFight(api) }]
      );
      return;
    }
    if (st === 'rest') {
      const d = api.doorPos('safehouse');
      if (d && near(d.x, d.y, 2.5 * T)) {
        y.trip.stage = 'out';
        api.save();
        tripWay(api);
        api.dialog(
          "The Gleaners' Rest",
          M +
            ' stops by a tavern whose sign still hangs: a lantern and a sheaf. "The Gleaners\' Rest. Old Marda keeps it. Bed, fire, a door that bars. She sells no potions and nobody else in this city does either: what you need, you carry in."\n\n"Learn this before you come back, because you will come back. Never alone. Never without a way out. Never past what you can carry home." He looks at ' +
            P +
            ', then at you. "When you\'ve graduated, and you have a party, the city is yours. Out, now."',
          []
        );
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
        win:
          'The last Echo comes apart in sparks and drifting ash. ' +
          M +
          ' lets his ward drop. "Good. Now we go."',
        loseTitle: 'Pulled Out',
        lose: M + ' hauls you back toward the gate by the collar.'
      },
      onWin: () => {
        y.trip.stage = 'rest';
        y.trip.t = 0;
        api.save();
        tripWay(api);
        api.toast(M + ': "The Gleaners\' Rest, on the way out. I want you to know where it is."');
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
          () =>
            api.toast(
              M +
                ' and ' +
                partnerName(api) +
                ' drag you out through the Wardgate. "Rest. Then we go again. Talk to me when you\'re ready."'
            ),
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
          'Outside the Wardgate the road is cold and grey and ordinary, and you could kiss it. The Senior Proctor ticks three names in his book.\n\n"That\'s Corvanthe," ' +
            M +
            ' says. "The edge of it. Further in, the Echoes come in threes and fours and they don\'t stand still in doorways." He hands you two potions from his own satchel. "Graduate. Find people you\'d trust at your back. Then go in."\n\n' +
            P +
            ' is very quiet the whole way back to Hollowmere.\n\n(+' +
            TRIP.potions +
            ' potions, +' +
            Money.say(TRIP.pay) +
            ' from the Schools)',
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
    river: { at: [2784, 2592], label: 'The Hollow, at the Wallside bridge' },
    echo: { at: [800, 1776], label: 'The Chapel of the Hearth' },
    crack: { at: [935, 1847], label: 'A lava crack' },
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
      river:
        '"The river first! The Hollow boils where it comes through here, and nobody knows why. Down by the Wallside bridge, east of the gate."',
      echo: '"Now a fresh one. There\'s an Echo on the Chapel steps that\'s been there since the day. Spill goes dull in minutes; I want it bright."',
      crack:
        '"That crack by the Chapel. The glaze on its lip is still half a working. Unpick it, and then it\'s only glass, and then it\'s mine."',
      baker: '"And now, the best bit. There\'s a baker. In Corvanthe. Nearest house to the gate. Trust me."'
    };
    api.dialog(
      F + ', the Master of the Laboratory',
      st === 'out'
        ? '"Out! Out with the samples, before something notices how pleased I am."'
        : lines[k] || '"Stay close. I\'m told that\'s important."',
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
      api.dialog(
        F + ', the Master of the Laboratory',
        '"The Wardgate! At the end of the Corvanthe Road. I\'ve gone ahead with the sample case." A note pinned to the Laboratory door says so too, in three colours of ink.',
        []
      );
      return true;
    }
    api.dialog(
      F + ', the Master of the Laboratory',
      '"Graduated! Then you\'re a pair of hands with a licence." ' +
        F +
        ' waves a sheet of paper with a great many seals on it. "Approved! Field work! Fresh samples from Cindergate, properly collected. The Statutes say I need an escort, and you, my dear, are an escort."\n\n"Four samples, and I\'ll show you what spill is worth and who pays for it. Meet me at the Wardgate, at the end of the Corvanthe Road. Bring potions: the city sells none. I\'ll bring the jars."',
      [
        {
          label: "I'll meet you at the Wardgate",
          fn: () => {
            y.samples = { stage: 'muster', got: {} };
            api.save();
            api.toast(
              "The Laboratory's samples: meet " + F + ' at the Wardgate, at the end of the Corvanthe Road.'
            );
          }
        },
        { label: 'Not yet' }
      ]
    );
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
      api.dialog(title(n, api), '"' + me + '! Later, later."', []);
      return true;
    }
    api.dialog(
      title(n, api),
      got
        ? '"Back again! ' +
            got +
            ' of 4 in the case, and none of them broken." ' +
            F +
            ' rattles it. "Shall we?"'
        : F +
            ' is sitting on a crate of empty jars by the Wardgate, with a sample case on his knees and goggles pushed up on his forehead. "' +
            me +
            "! You came. The Senior Proctor wouldn't let me in on my own; apparently I'm 'a danger to the Statutes'. Rude. True, but rude.\"\n\n\"Four samples. The boiling river, a fresh Echo, a lava crack, and one I'm saving as a surprise. I'll ward you, and I'll throw things. You do the clever bits.\"",
      [{ label: 'Through the Wardgate', fn: () => samplesIn(api) }, { label: 'A moment first' }]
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
          api.toast(
            labName(api) + ' trots out after you. "Back to the gate, then. We\'ll finish another day."'
          );
        }
        return null;
      }
      return (
        labName(api) +
        ': "Not round the ring! The approval says Cindergate. It\'s very specific about Cindergate."'
      );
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
        () =>
          api.toast(
            labName(api) + ' comes puffing through the Wardgate after you, jars clinking. "Wait for me!"'
          ),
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
            labName(api) +
              ' stops just inside the gate and breathes in, deeply, with his eyes shut. "Smell that! Fifteen years of fire with nothing to burn." He opens the case: four jars, each in its own velvet hollow, one already labelled RIVER in a hand nobody else could read.\n\n"The river first. East, by the Wallside bridge."',
            []
          ),
        700
      );
    }
  }
  function samplesWay(api) {
    const st = samplesStage(api),
      k = nextSample(api);
    if (st === 'out') return api.showWay({ x: SAMPLES.gate[0], y: SAMPLES.gate[1], label: 'The Wardgate' });
    if (st !== 'in' || !k) return;
    if (k === 'baker') {
      const d = api.doorPos('wenna');
      if (d) api.showWay({ x: d.x, y: d.y, label: "Wenna's Bakehouse" });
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
    const again = { label: 'Not yet' };
    if (k === 'river') {
      const e = sampleElem(api, ['ice', 'water', 'earth']);
      api.dialog(
        'The Hollow',
        'The river comes through Cindergate between stone quays, and it boils: fat slow bubbles, steam lying on it like a fleece. The water is clear and smells of nothing at all.\n\n' +
          F +
          ' hands you a jar on a long chain. "It cracks glass, and it\'ll cook your fingers. Put a ward round the jar, a small one, ' +
          e +
          ' for choice, and dip it. Steady!"',
        [
          {
            label: 'Ward the jar (' + up(e) + ', inner ring)',
            fn: async () => {
              const ok = await api.practise({ cat: 'protect', elem: e, tier: 1 });
              if (ok)
                gotSample(
                  api,
                  'river',
                  F + ' corks the jar, still bubbling inside its ward. "Boiling water from the Hollow!"'
                );
              else {
                y.samples.t = 0;
                api.toast(
                  'The ward slips and the jar shatters on the stones. ' + F + ': "Again! I brought spares."'
                );
              }
            }
          },
          again
        ]
      );
      return;
    }
    if (k === 'echo') {
      api.dialog(
        'The Chapel of the Hearth',
        'On the Chapel\'s steps something is kneeling, as it has knelt for fifteen years: an Echo, burning low, with its hands together. As you come up the street it gets to its feet. Something bigger steps out of the doorway behind it.\n\n"Spill settles in minutes and goes dull," ' +
          F +
          ' whispers, unscrewing a jar. "Bottled fresh, it keeps its temper: the dealers pay double for that. So: make it fresh, and I\'ll be quick."',
        [{ label: 'Fight', fn: () => samplesFight(api) }, again]
      );
      return;
    }
    if (k === 'crack') {
      const e = sampleElem(api, ['fire', 'arcane']);
      api.dialog(
        'A Lava Crack',
        'A crack across the cobbles, a hand wide, glowing orange from somewhere far down. Its lip is glazed with black glass, and the glass is moving, very slowly, like something breathing in its sleep.\n\n"Still half a working," ' +
          F +
          " says. \"Somebody's spell, never finished. Unpick it, and it's only glass. Don't touch it before.\"",
        [
          {
            label: 'Unpick the working (a dispel, inner ring)',
            fn: async () => {
              const ok = await api.practise({ cat: 'dispel', elem: e, tier: 1 });
              if (ok)
                gotSample(
                  api,
                  'crack',
                  'The glaze goes still. ' + F + ' chips it off with a little silver hammer. "Cinderglass!"'
                );
              else {
                y.samples.t = 0;
                api.toast('The working holds; the glass flexes, warningly. ' + F + ': "Again. Gently."');
              }
            }
          },
          again
        ]
      );
      return;
    }
    if (k === 'baker') {
      gotSample(
        api,
        'baker',
        'Wenna gives ' + F + ' a loaf, and he labels it SAMPLE with great seriousness.'
      );
      api.dialog(
        "Wenna's Bakehouse",
        'The nearest house to the gate has its door propped open, and it smells of bread. Inside, a woman made of low red fire is kneading dough with great care, so as not to burn it.\n\n"That\'s Wenna," ' +
          F +
          ' whispers, delighted. "An Echo. She still bakes. Give her two pieces of cinderglass and she\'ll give you a loaf that puts the heart back in you." He buys one, for science.\n\n' +
          "\"So. The trade. Spill is what's left when a working comes apart. In here it's worth a loaf, and a bed at the Gleaners' Rest. Out there: Widow Coyle at the Covered Market pays four shillings a piece, House Ashcombe's factor in Hollowmere five, and I'll make you a potion from two. The gleaners carry it out on their backs. Nobody sells anything in Corvanthe that you'd want, except her.\"\n\n\"Now: out, with the case, before something notices how pleased I am.\"",
        []
      );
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
        win:
          'The Echoes come apart in a shower of sparks, and ' +
          F +
          ' is under them with a jar before the spill touches the steps.',
        loseTitle: 'Pulled Out',
        lose: F + ' throws something that bangs very loudly, and hauls you out toward the gate.'
      },
      onWin: () => gotSample(api, 'echo', F + ': "Fresh spill, still angry! Look at it glow."'),
      onLose: () => {
        // he drags you out: back to the Wardgate, samples kept, to go again another day
        y.samples.stage = 'muster';
        y.samples.t = 0;
        api.save();
        api.setEscort(null);
        api.enterMap('corvanthe_road', 'gate');
        setTimeout(
          () => api.toast(F + ': "Rest! Then we go again. The jars will keep. Most of them."'),
          1200
        );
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
          'Outside the Wardgate ' +
            F +
            ' sits down on the road and opens the case, just to look at it: boiling water, an angry little jar of light, a sliver of cinderglass and a loaf. "Perfect. Perfect! The finest field work in thirty years, and nobody\'s even singed. Well. Not much."\n\n"Your fee, from the Laboratory." Coins. "And the spare spill, which is yours by every Statute I\'ve read. Sell it, drink it, or bring it to me." He looks back at the wall. "You know the way in now. Take friends."\n\n(+' +
            Money.say(SAMPLES.pay) +
            ', +' +
            SAMPLES.spill +
            ' cinderglass)',
          []
        ),
      700
    );
  }
  function samplesJournal(api) {
    const st = samplesStage(api),
      F = labName(api);
    if (!graduated(api) || !st || st === 'done') return '';
    if (st === 'muster')
      return "The Laboratory's samples: meet " + F + ' at the Wardgate, at the end of the Corvanthe Road.';
    if (st === 'out') return "The Laboratory's samples: all four in the case. Out through the Wardgate.";
    const k = nextSample(api),
      what = {
        river: 'boiling water from the Hollow, by the Wallside bridge (a ward round the jar)',
        echo: "fresh spill from the Echoes on the Chapel of the Hearth's steps",
        crack: 'cinderglass from a lava crack by the Chapel (unpick it first)',
        baker: 'the last one, nearest the gate ("trust me")'
      };
    return (
      "The Laboratory's samples in Cindergate (" +
      Object.keys(smp(api).got || {}).length +
      ' of 4): ' +
      what[k] +
      '.'
    );
  }

  // ── each step's hooks ──
  function onMap(api) {
    if (!api.hero()) {
      api.setEscort(null);
      return;
    }
    ensureChars(api);
    const y = Y(api),
      w = W(api);
    if (!y.term && w.stage >= 2) {
      y.term = w.finals || !learning(api) ? 4 : 1;
      api.save();
    }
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
      w = W(api),
      m = mg(api);
    if (!y.term && w.stage >= 2) {
      y.term = w.finals || !learning(api) ? 4 : 1;
      api.save();
      if (y.term === 1)
        api.toast("Michaelmas term begins. Lectures in the Examination Schools (by the Schools' court).");
    }
    const t = term(api);
    if (!learning(api)) return;
    // beat 1 starts a while after Matriculation
    if (t >= 1 && !y.plot.b1go) {
      y.plot.b1go = true;
      api.save();
      api.toast('Smoke over the Covered Market! Something is burning in the stalls.');
      plotNpcs(api);
    }
    if (t >= 2 && !y.plot.b3go) {
      y.plot.b3go = true;
      api.save();
      api.toast('A note in your pigeonhole: "Come to the Library. Q."');
    }
    if (t >= 3 && !y.plot.b5go) {
      y.plot.b5go = true;
      api.save();
      api.toast('Aurelia is looking for you, in Radwell Square.');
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
      api.toast(partnerName(api) + ' is missing. Finals are tomorrow. Aurelia said: beneath the Orrery.');
      plotNpcs(api);
    }
    // the Proctors' licence: once you can ward
    if (m.cats.includes('protect') && !y.licence) {
      y.licence = true;
      api.save();
      api.toast("The Proctors' licence: you may now go out of bounds (beyond Wrenford).");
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
    return 'A Bulldog steps across the road. "Out of bounds, Commoner. Not without a Proctors\' licence, and you don\'t get one of those till you can ward."';
  }

  // ── the journal ──
  function journal(api) {
    const y = Y(api),
      t = term(api),
      out = [];
    if (!learning(api)) return samplesJournal(api);
    if (!t || t >= 4) return '';
    out.push(
      TERMS[t] +
        ' term. Still to do before ' +
        (t >= 3 ? 'Finals' : 'Collections') +
        ': ' +
        (termNeeds(api).join('; ') || 'nothing. Sit it with Professor Thorley in the Examination Schools.') +
        '.'
    );
    if (tutorialDue(api))
      out.push(
        'A tutorial with Dr Penhallow and ' +
          partnerName(api) +
          " this term: her rooms, Staircase III, in the corner of Founders' Quad."
      );
    if (y.box < 4) out.push("The Wrenford Fancy (the Schools' yard): " + y.box + ' of 4 bouts won.');
    if (t >= 1 && t <= 3 && !y.spars[t])
      out.push('Spar with ' + partnerName(api) + " for the term, in Founders' Quad.");
    if (y.inc.active) out.push('Trouble at ' + y.inc.active.where + '.');
    if (y.plot.b3go && !y.plot.b3) out.push('Mr Quill left a note: come to the Library.');
    if (y.plot.b5go && !y.plot.b5) out.push('Aurelia is looking for you in Radwell Square.');
    return out.join('\n');
  }

  // ── Finals' viva: a bout with the Master of the Schools, holding back nothing you've been taught ──
  function viva(api, tries) {
    const y = Y(api),
      m = mg(api);
    api.dialog(
      'Professor Thorley',
      '"The calls are passed. Now the viva." The Master of the Schools is waiting in the circle in the yard, sleeves rolled. "Everything you have, ' +
        api.wizName() +
        '. Everything I have that you have."',
      [
        {
          label: 'Into the circle',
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
                win: 'The Master lowers their hands, and bows. "Pass." Professor Thorley writes one word in the book and underlines it.',
                loseTitle: 'Not Yet',
                lose: '"Not yet," says the Master, offering a hand up. "The calls stand; come back for the viva whenever you like."'
              },
              onWin: () => {
                y.exams.finals = true;
                y.term = 4;
                api.learn({ rings: 3, grad: true });
                api.addMoney(REWARD.finals.purse + (tries === 1 ? REWARD.first : 0));
                api.addPotions(REWARD.finals.potions);
                api.save();
                api.toast(
                  'Graduated! The outer ring is yours. +' +
                    Money.say(REWARD.finals.purse + (tries === 1 ? REWARD.first : 0)) +
                    ', +' +
                    REWARD.finals.potions +
                    ' potions'
                );
                setTimeout(
                  () =>
                    api.dialog(
                      'Encaenia',
                      'The whole University in Radwell Square, under a sky with no fire in it. Your name is read out, in Latin, badly. Dr Penhallow presents you with your hood, and says, quietly: "Bring back what you can. Books, if you find them. Names, if you find those."\n\nThe east road is open. The Master of the Schools and Fizzwick are putting together a party for Corvanthe.',
                      []
                    ),
                  800
                );
              }
            })
        },
        { label: 'Later' }
      ]
    );
  }

  // ── Mr Quill's slips (beat 3) and Aurelia's vision (beat 5): called from js/explore_folk.js ──
  function keeperBeat(api, K) {
    const y = Y(api);
    if (!learning(api) || term(api) < 2 || y.plot.b3) return null;
    return {
      label: '"You wanted a word?"',
      fn: () => {
        y.plot.b3 = true;
        api.save();
        api.refreshDoors();
        api.dialog(
          'The Keeper of the Library (' + K + ')',
          '"I did." ' +
            K +
            ' takes you behind the desk and lays out a lending slip. "Lantern\'s Formulary of the Reweaving. Forbidden stacks. Borrowed last month, and signed for." He taps the name. "Dr Margery Ashgrove. A Fellow of the Collegium, and lost on the day. Fifteen years ago." He looks at you over his spectacles. "The dead don\'t borrow books. And the stacks are entered from below, by an old door into the Undercroft, under the Covered Market. I gather you have a key."\n\n(The grate in the Covered Market can be unlocked now.)',
          []
        );
        api.toast('The Undercroft can be entered: the grate in the Covered Market.');
      }
    };
  }
  function aureliaBeat(api, A) {
    const y = Y(api);
    if (!learning(api) || term(api) < 3 || y.plot.b5) return null;
    y.plot.b5 = true;
    api.save();
    api.dialog(
      'A Doctoral Student (' + A + ')',
      A +
        ' is waiting for you, cards already laid out in a cross. "I\'ve read it four times. Radwell Square on fire, on the night of Encaenia. A circle of chalk under the Orrery. And your friend, the freckled one, standing in it." The top card is turned: a tower, falling. "The Proctors laughed at me. You won\'t, will you?"\n\n"When it starts, it starts beneath the Orrery. Go before Finals. Take a coat."',
      []
    );
    api.toast("Aurelia's vision: beneath the Orrery, the night before Finals.");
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
    away: (n, api) =>
      api.mapId() === 'wrenford' &&
      ((n.role === 'weizan' && onTrip(api)) || (n.role === 'fizzwick' && onSamples(api))),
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
