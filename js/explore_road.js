// ═══════════════════════════════════════════════════════════════════════
// THE ROADS OF ALBRA: what can happen between towns, and the wayside inns.
// js/explore.js plays a journey leg by leg on the world map (`trip`, `tripStep`). Each leg asks
// roll(ctx) whether anything happens on it (odds from the road's danger, the hours on it, the dark,
// a little explorer never meets a fight); if so the journey stops partway along the road and
// present(api, ctx, ev, cb) plays it: highwaymen, wild Varg, goblins, a stray Echo, a stone-wight on the
// mountain path, or a pedlar, a wayside shrine, news, weather, a lame horse, a find, or a stranger (a
// one-time meeting, the start of a quest hook: STRANGERS, recorded in quests.road.met). cb.done(hours)
// goes on with the journey; cb.lost({rob}) is a lost fight: explore.js robs you if they were robbers and
// carries you to the nearer end of the road.
// The four wayside inns (Eynham's Swan, the Last Lantern, the Smelter's Arms at Copperhythe, the
// Wheatsheaf at Chepstead) are walkable maps from one generator (tools/mapgen/wayside.js); their
// taproom is the fixed room 'wayInn' (js/explore_rooms.js) with a keeper (a bed, potions, gossip), a
// winks player (ExplorePub, js/explore_pub.js) and a dice player (Bones, below).
// Hooked into js/explore_folk.js's Elf() dispatcher like Gilden and Elfhome.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const PH = () =>
    window.Placeholders || {
      probe: async () => {},
      real: () => null,
      realFace: () => null,
      standing: () => false
    };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ── the numbers ──
  const ROAD = {
    rate: 0.025, // chance an hour of something happening, per point of danger (1 - e^(-rate·danger·hours))
    night: 1.5, // more after dark
    friendly: [0.6, 0.55, 0.35, 0.2], // by danger: the share of what happens that isn't a fight
    // money is in shillings here (js/money.js turns them into pennies)
    toll: [0, 6, 10, 15], // what highwaymen ask, by danger (or a third of your purse if that's less)
    runFoot: 0.35, // the odds of getting away on foot, and on a horse
    runHorse: 0.7,
    runHours: 1, // a getaway costs an hour off the road
    lootBy: 4, // a beaten band of robbers carries 2..lootBy·danger shillings
    potion: 10, // a pedlar's potion
    shrineHeal: 0.15, // a wayside shrine: this much of your HP, for an hour's rest
    stormHours: 2,
    lameHours: 3,
    rockfallHours: 2, // clearing a rockfall off the Moot Stair
    badgerHours: 1, // waiting for a wild King Badger to amble off the path
    badgerKnock: 0.1 // edging past one that won't have it: this much of your HP
  };
  // every road on maps/world.json, by its two ends (sorted): how dangerous, what lives along it, its name
  const ROADS = {
    'eynham|wrenford': { danger: 1, region: 'vale', name: 'the Hollow Road' },
    'eynham|hollowmere': { danger: 1, region: 'vale', name: 'the Hollow Road' },
    'lantern|wrenford': { danger: 1, region: 'west', name: 'the West Road' },
    'lantern|moriquende': { danger: 2, region: 'wild', name: 'the West Road' },
    'copperhythe|hollowmere': { danger: 2, region: 'hills', name: 'the Copper Road' },
    'copperhythe|stonedeep': { danger: 3, region: 'mountain', name: 'the Anvil Path' },
    'copperhythe|vargsdelve': { danger: 2, region: 'hills', name: 'the Copper Road' },
    'anvilmoot|vargsdelve': { danger: 2, region: 'fells', name: 'the Moot Stair' },
    'chepstead|hollowmere': { danger: 2, region: 'ore', name: 'the Ore Road' },
    'chepstead|gilden': { danger: 1, region: 'ore', name: 'the Ore Road' },
    'corvanthe_road|hollowmere': { danger: 2, region: 'east', name: 'the Corvanthe Road' },
    'corvanthe|corvanthe_road': { danger: 3, region: 'east', name: 'the Corvanthe Road' }
  };
  function roadOf(a, b) {
    const k = [a, b].sort().join('|');
    return ROADS[k] || { danger: 1, region: 'vale', name: 'the road' };
  }

  // who comes out of the hedges, by region: [kind, weight]
  const THREATS = {
    vale: [
      ['robbers', 3],
      ['echo', 1]
    ],
    west: [
      ['robbers', 3],
      ['varg', 1]
    ],
    wild: [
      ['varg', 3],
      ['goblins', 2],
      ['robbers', 1]
    ],
    hills: [
      ['robbers', 2],
      ['goblins', 2]
    ],
    mountain: [
      ['goblins', 2],
      ['wight', 2],
      ['robbers', 1]
    ],
    // the Moot Stair, Anvilmoot's own road: goblins after the hold's badger cubs, and the odd wight
    fells: [
      ['goblins', 3],
      ['wight', 1],
      ['robbers', 1]
    ],
    ore: [['robbers', 4]],
    east: [
      ['echo', 3],
      ['robbers', 2]
    ]
  };
  const ELEMS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
  function foesFor(kind, danger, night) {
    const lvl = Math.max(0, Math.min(3, danger - 1 + (night ? 1 : 0) + (Math.random() < 0.25 ? 1 : 0)));
    const n = danger >= 3 ? 3 : danger === 2 ? (Math.random() < 0.5 ? 2 : 3) : 2;
    const f = [];
    if (kind === 'robbers') {
      const pool = danger >= 2 ? ['soldier', 'archer', 'halberdier'] : ['soldier', 'archer'];
      for (let i = 0; i < n; i++)
        f.push({ key: rnd(pool), level: i ? Math.max(0, lvl - 1) : lvl, name: i ? 'Footpad' : 'Highwayman' });
    } else if (kind === 'varg') {
      for (let i = 0; i < n; i++)
        f.push(i === 0 && danger >= 2 ? { key: 'varg_alpha', level: 0 } : { key: 'varg', level: 0 });
    } else if (kind === 'goblins') {
      for (let i = 0; i < n + 1; i++) f.push({ key: 'goblin', level: Math.max(0, lvl - 1) });
    } else if (kind === 'wight') {
      f.push({ key: 'mine_wight', level: 0 });
      if (danger >= 3) f.push({ key: 'goblin', level: 0 }, { key: 'goblin', level: 0 });
    } else if (kind === 'echo') {
      const el = rnd(ELEMS);
      f.push({ key: 'echo_' + el + '_weak', level: Math.max(0, lvl - 1) });
      if (danger >= 2) f.push({ key: 'echo_' + rnd(ELEMS) + '_weak', level: 0 });
      return { foes: f, el };
    }
    return { foes: f };
  }

  // the friendly sort: [kind, weight]
  const QUIET = [
    ['pedlar', 3],
    ['news', 4],
    ['shrine', 2],
    ['storm', 2],
    ['lame', 2],
    ['find', 2],
    ['stranger', 3],
    // the Moot Stair's own (REGION_ONLY)
    ['patrol', 4],
    ['badger', 3],
    ['rockfall', 2]
  ];
  const REGION_ONLY = { patrol: ['fells'], badger: ['fells'], rockfall: ['fells'] };

  // ── strangers: one meeting each, the start of a quest that's still to be written (recorded in
  //    quests.road.met[id] = the day you met; their stories come later) ──
  const STRANGERS = {
    finder: {
      regions: ['vale', 'west'],
      title: 'A Finder on the Road',
      text: 'A woman in the University\'s grey, a lantern hooked to her pack, unlit at noon, is walking a girl of about nine toward Wrenford. The child keeps looking back the way they came.\n\n"Her mother\'s kettle boiled over and froze in the same breath," the Finder says, quietly, so the girl won\'t hear. "That\'s how it starts. They\'ll want her at the University before the Gilden houses hear of it." She looks you over. "You were found too, weren\'t you? Somebody walked you down a road like this one."'
    },
    courier: {
      regions: ['hills', 'mountain', 'fells'],
      title: 'A Courier from Anvilmoot',
      text: 'A dwarf in a waxed cloak, a sealed iron case chained to his wrist, stops you with a raised hand. "Is the path clear to Copperhythe? Goblins, wights, anything?" He doesn\'t say what\'s in the case, and he doesn\'t let go of it. "If anyone asks after a courier with the Thane\'s seal, you never saw one."'
    },
    furrier: {
      regions: ['vale', 'ore'],
      title: 'A Varg Carter in a Ditch',
      text: 'A Varg furrier from Ulfvik has put a wheel of her cart in the ditch, and the pony won\'t pull it out. She looks at you, and at your staff, without much hope. "I don\'t suppose wizards push carts."',
      help: {
        label: 'Put your shoulder to it (an hour)',
        hours: 1,
        purse: 12, // a shilling, in pennies
        after:
          "Between you, her pony and a lot of Varg swearing, the cart comes up out of the ditch. She presses a shilling on you and won't hear no. \"Hrafna's sister, in Hollowmere market. Tell her Sigga sent you, she'll do you a fish.\""
      }
    },
    gleaner: {
      regions: ['east', 'vale'],
      title: 'A Gleaner Going the Wrong Way',
      text: 'A hooded gleaner is walking west, fast, away from Corvanthe, with no crew and no pack. He doesn\'t slow down for you.\n\n"The Wound sang last night," he says over his shoulder. "Not the hum. A tune. Every Echo in Cindergate stopped and turned to face it." He walks on. "I\'m going home. You should too."'
    },
    runaway: {
      regions: ['ore'],
      title: 'A Runaway Apprentice',
      text: 'A boy in a Gilden counting-clerk\'s coat, much too big for him, is sitting on a milestone hugging a ledger. He jumps up when he sees you and then, seeing you\'re no one he knows, sits down again.\n\n"You never saw me," he says. "If anyone in Varenne colours asks, I went north." He pats the ledger. "It\'s got the real numbers in it. Somebody ought to know the real numbers."'
    },
    elder: {
      regions: ['wild', 'west'],
      title: 'An Elf Walking East',
      text: 'An old elf with a staff of living wood, leaves still on it, is walking east out of the Moriquende, looking at everything: the milestones, the hedges, the sky.\n\n"Three hundred years since I walked this road," she says. "There was no inn at the Lantern then. There was no Wrenford." She smiles at you. "Is the University kind to its students? I have a grandson who has the gift, and the Wood is no place to learn it any more."'
    }
  };

  // what travellers say, by region
  const NEWS = {
    vale: [
      'A drover with a herd of geese tells you the Swan at Eynham has a new barrel in, and that the toll on the bridge has gone up again.',
      'Two students walking home for the vacation argue about whether the Orrery is slowing down. They ask what you think.',
      'A tinker says the Proctors turned back a gleaner crew at the Wrenford bridge last week for carrying spill without a licence.'
    ],
    west: [
      'A charcoal-burner says the elves have been seen at the edge of the wood again, watching the road.',
      'A shepherd warns you the West Road floods at the Lantern ford after rain.',
      'A carter swears he heard drums in the elf-wood, and not elvish ones.'
    ],
    wild: [
      'A trapper tells you the Varg packs have come further east this year, following the deer.',
      'A hunter shows you goblin arrows pulled from a dead stag. "They\'re bold this spring."'
    ],
    hills: [
      "An ore carter says Copperhythe's smelters haven't gone out in forty years, and the Smelter's Arms hasn't closed in thirty.",
      'Two Varg miners walking down from the hills tell you the goblins have been at the tool stores again.'
    ],
    mountain: [
      "A dwarf herder says the stone has been restless on the Anvil Path: rockfalls, and shapes moving in the scree that aren't rocks.",
      'A pair of delvers coming down say the Thane has given someone leave to cut a new mine in the Greyhorn, and nobody thinks it will end well.'
    ],
    fells: [
      'A Varg ore carter coming down says the Thane has had the Great Gate shut since the last thaw, and nobody under the mountain will say why.',
      "A dwarf groom leading a lame war badger down to Varg's Delve says the Badgermaster is short of hands again. \"She'll take anyone who doesn't flinch. Even a wizard.\"",
      'Two miners from the Delve tell you goblins have been seen on the scree above the stair, watching the badger pens.'
    ],
    ore: [
      "A Gilden factor's guard says the houses are hiring escorts at the Charterhouse, and paying well, because somebody is paying the bandits better.",
      'A carter says the Wheatsheaf at Chepstead has a dice player who has never lost a game of Bones, and that he cheats.'
    ],
    east: [
      'A gleaner crew coming back from the city, laden with spill, warn you an Echo has wandered out past the Wardgate.',
      'A carter with an empty cart says the Hollow ran warm this morning, all the way down to Hollowmere.'
    ]
  };
  const HOLDUP = [
    'A tree across the road, and men coming out of the ditches on both sides. "Your purse, or your life. We\'re not fussy which."',
    'Two of them step out of the hedge ahead, one behind. The tall one smiles. "Toll road, friend. Always has been."',
    'At the ford, with your boots in the water, they come out of the reeds. "Wizards pay double. Wizards can afford it."'
  ];
  const VARG = [
    "Wild Varg, three of them, lope out of the heather and spread round you. They don't want your purse: they want you off their hunting ground, or in it.",
    'A howl ahead, answered behind. The wild Varg of the heath have been following you for a mile.'
  ];
  const GOBLINS = [
    "Goblins, a scrabbling handful, pour out of a gully with spears and stolen pans. They've had their eye on your pack.",
    'Something laughs in the rocks above the path, and then there are goblins everywhere.'
  ];
  const GOBLINS_FELLS = [
    "Goblins on the stair, a dozen hands' worth, with a sack that squeaks and kicks. They've been at the badger pens, and they don't mean to share the road with you.",
    "Goblins drop off a ledge onto the steps ahead with nets and spears. They're hunting badger cubs for the warrens, and a wizard's pack will do to be going on with."
  ];
  const WIGHT = [
    'The scree beside the path shifts, rises, and stands up. A shard-wight, all splintered stone, turns its blank face toward you.',
    "The rockfall ahead isn't a rockfall. It's getting up."
  ];
  const ECHO = [
    "An Echo has wandered out of the city and onto the road, still going about its business: walking to a shop that isn't there. It sees you.",
    'The air goes cold and tastes of copper. An Echo stands in the road, flickering, and turns to face you.'
  ];

  // ── the roll for one leg of a journey ──
  // ctx: {a, b (location ids), hours, night, kid, horse}. Returns an event (plain data, kept in the save
  // so a journey picked up after a reload meets the same thing) or null.
  function roll(ctx, met) {
    const R = roadOf(ctx.a, ctx.b);
    const p = 1 - Math.exp(-ROAD.rate * R.danger * ctx.hours * (ctx.night ? ROAD.night : 1));
    if (Math.random() >= p) return null;
    const friendly = ctx.kid || Math.random() < ROAD.friendly[R.danger];
    if (friendly) {
      const pool = QUIET.filter(([k]) => {
        if (REGION_ONLY[k]) return REGION_ONLY[k].includes(R.region);
        if (k === 'lame') return !!ctx.horse;
        if (k === 'stranger')
          return Object.keys(STRANGERS).some(s => !met[s] && STRANGERS[s].regions.includes(R.region));
        return true;
      });
      const kind = pickW(pool);
      if (kind === 'stranger') {
        const s = rnd(Object.keys(STRANGERS).filter(s => !met[s] && STRANGERS[s].regions.includes(R.region)));
        return { kind, id: s };
      }
      if (kind === 'news') return { kind, text: rnd(NEWS[R.region] || NEWS.vale) };
      if (kind === 'find') {
        const spill = R.region === 'east' && Math.random() < 0.5;
        return {
          kind,
          purse: spill ? 0 : Money.s(2 + Math.floor(Math.random() * 5)) + Math.floor(Math.random() * 12),
          spill: spill ? rnd(ELEMS) : null
        };
      }
      return { kind };
    }
    const threat = pickW(THREATS[R.region] || THREATS.vale);
    const f = foesFor(threat, R.danger, ctx.night);
    return {
      kind: 'fight',
      threat,
      foes: f.foes,
      el: f.el || null,
      danger: R.danger,
      text: lineFor(threat, R.region)
    };
  }
  function pickW(t) {
    let q = Math.random() * t.reduce((a, s) => a + s[1], 0);
    for (const [k, w] of t) if ((q -= w) < 0) return k;
    return t[0][0];
  }
  function lineFor(threat, region) {
    if (threat === 'goblins' && region === 'fells') return rnd(GOBLINS_FELLS);
    return rnd({ robbers: HOLDUP, varg: VARG, goblins: GOBLINS, wight: WIGHT, echo: ECHO }[threat]);
  }
  const TITLE = {
    robbers: 'Highwaymen!',
    varg: 'Wild Varg!',
    goblins: 'Goblins!',
    wight: 'The Stone Stands Up',
    echo: 'An Echo on the Road'
  };

  // ── playing out what happened ──
  // ctx as for roll, plus aName / bName (the road's ends) and arena (the battle backdrop);
  // cb = {done(extraHours), lost({rob})}
  function present(api, ctx, ev, cb) {
    const R = roadOf(ctx.a, ctx.b),
      where = 'On ' + R.name;
    api.face(null);
    const g = q(api);
    if (ev.kind === 'fight') return fightEvent(api, ctx, ev, cb, R);
    if (ev.kind === 'stranger') {
      const S = STRANGERS[ev.id];
      g.met[ev.id] = Math.floor(api.clock() / 1440) || 1;
      api.save();
      const ch = [];
      if (S.help)
        ch.push({
          label: S.help.label,
          fn: () => {
            api.addMoney(S.help.purse || 0);
            api.dialog(S.title, S.help.after, [
              { label: 'On your way', fn: () => cb.done(S.help.hours || 0) }
            ]);
          }
        });
      ch.push({ label: S.help ? 'Walk on' : 'On your way', fn: () => cb.done(0) });
      return api.dialog(S.title, S.text, ch);
    }
    if (ev.kind === 'pedlar')
      return api.dialog(
        where,
        "A pedlar with a donkey and a tray of everything: laces, ribbons, a saint's finger bone (not a saint's), and a row of little stoppered bottles. \"Healing draughts, brewed in Wrenford, licensed and everything. " +
          Money.say(Money.s(ROAD.potion)) +
          '."',
        [
          {
            label: 'Buy a potion (' + Money.say(Money.s(ROAD.potion)) + ')',
            disabled: api.purse() < Money.s(ROAD.potion),
            fn: () => {
              api.addMoney(-Money.s(ROAD.potion));
              api.addPotions(1);
              api.toast('A healing draught, for the road.');
              cb.done(0);
            }
          },
          { label: 'Walk on', fn: () => cb.done(0) }
        ]
      );
    if (ev.kind === 'news')
      return api.dialog(where, ev.text, [{ label: 'On your way', fn: () => cb.done(0) }]);
    if (ev.kind === 'shrine') {
      const n = Math.max(1, Math.round(api.maxHp() * ROAD.shrineHeal)),
        hurt = api.hp() < api.maxHp();
      return api.dialog(
        'A Wayside Shrine',
        'A little stone shrine by a spring, older than the road: a carved hand, palm up, worn smooth by travellers touching it for luck. The water is very cold and very clear.',
        [
          {
            label: hurt ? 'Rest a while (an hour, +' + n + ' HP)' : 'Rest a while (an hour)',
            fn: () => {
              api.heal(n);
              cb.done(1);
            }
          },
          { label: 'Walk on', fn: () => cb.done(0) }
        ]
      );
    }
    if (ev.kind === 'storm')
      return api.dialog(
        where,
        'The sky goes the colour of a bruise and then it comes down: rain, then hail, then rain again. You shelter under a hedge for ' +
          ROAD.stormHours +
          ' hours and arrive soaked anyway.',
        [{ label: 'Squelch on', fn: () => cb.done(ROAD.stormHours) }]
      );
    if (ev.kind === 'lame') {
      const h = ctx.horseName || 'your horse';
      return api.dialog(
        where,
        cap(h) +
          ' throws a shoe on the stones and goes lame. You walk her slowly for ' +
          ROAD.lameHours +
          " hours until she's sound again.",
        [{ label: 'Lead her on', fn: () => cb.done(ROAD.lameHours) }]
      );
    }
    if (ev.kind === 'patrol') return patrolEvent(api, where, cb);
    if (ev.kind === 'badger') return badgerEvent(api, where, cb);
    if (ev.kind === 'rockfall')
      return api.dialog(
        where,
        'A crack like a door slamming, high up, and then the mountain comes down the stair in a long grey slide that stops a few steps short of you. The way up is under it. You spend ' +
          ROAD.rockfallHours +
          " hours with a Varg ore crew, shifting stone and swearing, before there's a path through.",
        [{ label: 'Climb on', fn: () => cb.done(ROAD.rockfallHours) }]
      );
    if (ev.kind === 'find') {
      if (ev.spill) {
        api.addSpill(ev.spill, 1);
        return api.dialog(
          where,
          'Something glints in the verge: a shard of ' +
            ev.spill +
            " quintessence, fallen off some gleaner's cart. It hums in your hand.",
          [{ label: 'Pocket it', fn: () => cb.done(0) }]
        );
      }
      api.addMoney(ev.purse);
      return api.dialog(
        where,
        "A purse in the ditch, cut from somebody's belt and dropped. " +
          Money.say(ev.purse) +
          ' still in it, and no name.',
        [{ label: 'Pocket it', fn: () => cb.done(0) }]
      );
    }
    cb.done(0);
  }

  // the Moot Stair: a patrol of the hold's badger riders, trotting down to Varg's Delve
  function patrolEvent(api, where, cb) {
    const errand = api.quest('torvi').badgers && !api.quest('badgers').charge;
    const text =
      "A patrol of the hold's badger riders comes trotting down the stair, four of them, their badgers broad as oxen and twice as cheerful, bells on the harness. The leader raises a gauntlet to you and pulls up.\n\n" +
      (errand
        ? '"Torvi\'s wizard? Ambare said you\'d be coming. The pens are below the Great Gate, west side; follow the smell." The badgers snort at you, all four together, and the patrol rattles on down.'
        : '"Road\'s clear to the top, the goblins are keeping to the scree today. Mind the third hairpin, it\'s loose." The badgers snort at you, all four together, and the patrol rattles on down.');
    return api.dialog(where, text, [{ label: 'Climb on', fn: () => cb.done(0) }]);
  }
  // a wild King Badger across the path. Somebody who's reared the hold's badgers knows how to talk one
  // round; anyone else waits for it, or tries their luck
  function badgerEvent(api, where, cb) {
    const reared = !!api.quest('badgers').charge;
    const ch = [];
    if (reared)
      ch.push({
        label: '🌿 Hum to it, as Ambare taught you',
        fn: () =>
          api.dialog(
            where,
            "You hum low in your chest, the pens' song, and hold out a hand. The badger stops digging, sniffs it, huffs, and shoulders off the path into the heather.",
            [{ label: 'Climb on', fn: () => cb.done(0) }]
          )
      });
    ch.push({
      label:
        'Wait for it to move (' + (ROAD.badgerHours === 1 ? 'an hour' : ROAD.badgerHours + ' hours') + ')',
      fn: () => cb.done(ROAD.badgerHours)
    });
    ch.push({
      label: 'Edge past it',
      fn: () => {
        if (Math.random() < 0.5)
          return api.dialog(
            where,
            'It watches you go by with one small black eye, and goes back to its digging.',
            [{ label: 'Climb on', fn: () => cb.done(0) }]
          );
        const n = Math.max(0, Math.min(Math.round(api.maxHp() * ROAD.badgerKnock), api.hp() - 1));
        api.heal(-n);
        api.dialog(
          where,
          "It does not care for that. One shove of its shoulder and you're on your back in the heather, winded, with a bruise the shape of a badger (−" +
            n +
            ' HP). It finishes its digging, takes its time about it, and waddles off.',
          [{ label: 'Climb on', fn: () => cb.done(ROAD.badgerHours) }]
        );
      }
    });
    return api.dialog(
      'A King Badger on the Stair',
      "A wild King Badger, big as a pony, is digging up the path for grubs, its striped head down and its rump to you. It isn't one of the hold's: no harness, no bells, and a temper you can see from here.",
      ch
    );
  }

  function fightEvent(api, ctx, ev, cb, R) {
    const fight = () =>
      api.battle({
        foes: ev.foes,
        arena: ctx.arena,
        text: {
          win: ev.threat === 'robbers' ? 'The highwaymen break and run.' : 'The road is clear again.',
          lose:
            ev.threat === 'robbers'
              ? 'They leave you in the ditch with empty pockets.'
              : 'You crawl away, bleeding.'
        },
        onWin: () => {
          let tail = '';
          if (ev.threat === 'robbers') {
            const loot =
              Money.s(2 + Math.floor(Math.random() * ROAD.lootBy * ev.danger)) +
              Math.floor(Math.random() * 12);
            api.addMoney(loot);
            tail = 'You go through their pockets: ' + Money.say(loot) + '.';
          } else if (ev.threat === 'echo') {
            api.addSpill(ev.el, 1);
            tail = 'Where the Echo stood lies a shard of ' + ev.el + ' quintessence.';
          } else if (ev.threat === 'wight') {
            api.addSpill('earth', 1);
            tail = 'In the rubble of the wight, a shard of earth quintessence.';
          } else tail = 'The road is yours again.';
          api.save();
          api.dialog('After the Fight', tail, [{ label: 'On your way', fn: () => cb.done(0) }]);
        },
        onLose: () => cb.lost({ rob: ev.threat === 'robbers' })
      });
    const ch = [];
    if (ev.threat === 'robbers') {
      const toll = Math.min(Money.s(ROAD.toll[ev.danger]), Math.ceil(api.purse() / 3));
      if (toll > 0)
        ch.push({
          label: 'Pay them ' + Money.say(toll),
          fn: () => {
            api.addMoney(-toll);
            api.toast('They take ' + Money.say(toll) + ' and melt back into the hedges.');
            cb.done(0);
          }
        });
    }
    ch.push({ label: '⚔ Fight', fn: fight });
    const odds = ctx.horse ? ROAD.runHorse : ROAD.runFoot;
    ch.push({
      label: (ctx.horse ? '🐎 Ride for it' : '🏃 Run for it') + ' (' + Math.round(odds * 100) + '%)',
      fn: () => {
        if (Math.random() < odds) {
          api.toast(
            ctx.horse
              ? 'You put your heels in and leave them in the dust.'
              : 'You run, and keep running. They give up.'
          );
          cb.done(ROAD.runHours);
        } else
          api.dialog(TITLE[ev.threat], "You don't get far. They're on you.", [
            { label: '⚔ Fight', fn: fight }
          ]);
      }
    });
    api.dialog(
      TITLE[ev.threat],
      ev.text +
        (ev.threat === 'robbers' && !ch[0].label.startsWith('Pay')
          ? ' They look at your empty purse with disgust.'
          : ''),
      ch
    );
  }

  // the road's quest state: quests.road = {met: {stranger id: day}, winks: {inn: {w, l}}, bones: {inn: {w, l}}}
  function q(api) {
    const s = api.quest('road');
    if (!s.met) s.met = {};
    if (!s.winks) s.winks = {};
    if (!s.bones) s.bones = {};
    return s;
  }

  // ═══ THE WAYSIDE INNS ═══
  // INNS[location id]: the map (maps/inn_<id>.json), the inn's name, and its three people. Their art
  // isn't drawn yet: the peasants stand in (js/placeholders.js, ids inn_<id>_keeper / _winks / _dice).
  const INNS = {
    eynham: {
      map: 'inn_eynham',
      inn: 'The Swan',
      keeper: {
        name: 'Abner Pruett',
        title: 'Landlord of the Swan',
        stand: 'peasant_man_2',
        hello:
          "A big, slow man with a cloth over his shoulder. \"Welcome to the Swan. The bridge toll's robbery, I know, I don't set it. Beds are clean, the ale's from Wrenford and I don't ask anyone's business.\""
      },
      winks: {
        name: 'Hettie Lusk',
        title: 'A Winks Player',
        stand: 'peasant_woman_3',
        rules: 'beginner',
        stake: 3, // pennies
        hello:
          'A bargewoman with forearms like hams and a pot of winks at her elbow. "Fancy a game? Beginner\'s rules, thruppence. I learnt off old Squop in Wrenford, and he learnt off the devil."'
      },
      dice: {
        name: 'Coll Tindey',
        title: 'A Dice Player',
        stand: 'peasant_man_3',
        stake: 3, // pennies
        hold: 15,
        hello:
          'A young drover with three days\' beard rolls two bones across the table and back. "Bones? First to fifty, a one loses your turn, two ones lose the lot. Thruppence a game. I\'m terrible at it, ask anyone."'
      }
    },
    lantern: {
      map: 'inn_lantern',
      inn: 'The Last Lantern',
      keeper: {
        name: 'Widow Ivett',
        title: 'Landlady of the Last Lantern',
        stand: 'peasant_woman_1',
        hello:
          'A thin, sharp-eyed woman trimming the wick of a great brass lantern in the window. "It burns all night. For travellers." She sets the glass back. "And for what else walks the West Road after dark, so it knows there\'s someone awake in here."'
      },
      winks: {
        name: 'Old Gammer Tuck',
        title: 'A Winks Player',
        stand: 'peasant_woman_4',
        rules: 'normal',
        stake: 6, // pennies
        hello:
          'A very old woman with very steady hands. "Winks, dear? Proper rules, sixpence. I played with the elves once. They cheat, you know. They make the winks fly."'
      },
      dice: {
        name: 'Dun Sooter',
        title: 'A Dice Player',
        stand: 'peasant_man_4',
        stake: 3, // pennies
        hold: 20,
        hello:
          'A charcoal-burner, black to the elbows, rattles the bones in a horn cup. "Bones, thruppence. First to fifty. Throw a one and your turn\'s done, throw two and you\'re back to nothing."'
      }
    },
    copperhythe: {
      map: 'inn_copperhythe',
      inn: "The Smelter's Arms",
      keeper: {
        name: 'Brannagh Kell',
        title: "Landlady of the Smelter's Arms",
        stand: 'peasant_woman_2',
        hello:
          'A red-faced woman with a voice made for shouting over a smelter. "Beds upstairs, ale down here, and if you\'re going up the mountain path, eat first. Nobody comes down it hungry; they mostly come down it fast."'
      },
      winks: {
        name: 'Ulla Greysdottir',
        title: 'A Winks Player',
        stand: 'peasant_woman_3',
        rules: 'normal',
        stake: 6, // pennies
        hello:
          'A Varg miner, grey in the muzzle, flicks a wink into the cup without looking. "Winks. Proper rules. Sixpence. Your thumbs are softer than mine, wizard, so I\'ll give you the first flick."'
      },
      dice: {
        name: 'Fergus Rudd',
        title: 'A Dice Player',
        stand: 'peasant_man_1',
        stake: 6, // pennies
        hold: 25,
        hello:
          'An ore carter with a broken nose and a lucky streak he\'s proud of. "Bones, sixpence. I push my luck. Always have. Look where it\'s got me." He gestures at the nose.'
      }
    },
    chepstead: {
      map: 'inn_chepstead',
      inn: 'The Wheatsheaf',
      keeper: {
        name: 'Josiah Marl',
        title: 'Landlord of the Wheatsheaf',
        stand: 'peasant_man_1',
        hello:
          'A neat, quick man who keeps one eye on the yard full of wagons. "Bed and board, and a stall for your horse if you have one. Carters and escorts mostly, these days. Gilden money. Keep your purse inside your shirt."'
      },
      winks: {
        name: 'Prue Daggett',
        title: 'A Winks Player',
        stand: 'peasant_woman_1',
        rules: 'normal',
        stake: 6, // pennies
        hello:
          'A Gilden clerk on her way somewhere with a satchel of papers, killing time. "Winks? Sixpence, proper rules. I keep the score in a ledger, so don\'t think I\'ll forget it."'
      },
      dice: {
        name: 'Lucky Saul',
        title: 'A Dice Player',
        stand: 'peasant_man_3',
        stake: 6, // pennies
        hold: 22,
        hello:
          'A man in a good coat gone shiny at the cuffs, smiling. "Bones, friend? Sixpence. They say I\'ve never lost a game. They say I cheat." He spreads his empty hands. "Do I look like a man who cheats?"'
      }
    },
    vargsdelve: {
      map: 'inn_vargsdelve',
      inn: "The Delvers' Hall",
      keeper: {
        name: 'Old Hrolf',
        title: "Keeper of the Delvers' Hall",
        stand: 'peasant_man_4',
        hello:
          'A grey-muzzled Varg with a carved ladle in one fist and a stump where the other ear was. "Sit, eat, sleep. Wolfskins on the beds, stew in the pot, ale in the barrel. Up the stair is the Moot and the dwarves; down the road is Copperhythe and the men. Here is us." He grins with all his teeth. "We dig for both."'
      },
      winks: {
        name: 'Sigrun Two-Thumbs',
        title: 'A Winks Player',
        stand: 'peasant_woman_2',
        rules: 'normal',
        stake: 6, // pennies
        hello:
          'A young Varg miner, still grey with rock-dust from the shift, spills a pot of winks across the bench. "Winks, wizard? Proper rules, sixpence. They call me Two-Thumbs because I flick with both. Not at once. Mostly."'
      },
      dice: {
        name: 'Bjarki Stonepaw',
        title: 'A Dice Player',
        stand: 'peasant_man_2',
        stake: 6, // pennies
        hold: 28,
        hello:
          'A huge Varg with a pick-handle across his knees rolls two bones that look like they were somebody\'s knuckles. "Bones. Sixpence. I never bank before twenty-eight. The dwarves say it is because Varg cannot count past it." He laughs, a bark. "They are right."'
      }
    }
  };
  const INN_OF_MAP = {};
  for (const [id, I] of Object.entries(INNS)) INN_OF_MAP[I.map] = id;
  // which inn a map (or a room in one) belongs to
  function innOf(mapId) {
    if (!mapId) return null;
    const m = String(mapId)
      .replace(/^room:/, '')
      .split('#')[0];
    return INN_OF_MAP[m] || null;
  }
  const ROLES = ['keeper', 'winks', 'dice'];
  // roles: way_keeper / way_winks / way_dice (the room's npcs, explore_rooms.js TYPES.wayInn)
  const who = (role, api) => {
    const r = String(role).replace(/^way_/, ''),
      inn = innOf(api && api.mapId());
    return ROLES.includes(r) && inn ? { inn, r, P: INNS[inn][r] } : null;
  };
  const phId = (inn, r) => 'inn_' + inn + '_' + r;
  function knows(role) {
    return /^way_(keeper|winks|dice)$/.test(role);
  }
  function title(n, api) {
    const w = who(n.role, api);
    return w ? w.P.title + ' (' + w.P.name + ')' : null;
  }
  function sprite(n, api) {
    const w = who(n.role, api);
    if (!w) return null;
    return PH().real(phId(w.inn, w.r)) || 'sprites/folk/' + w.P.stand + '.png';
  }
  function face(n, api) {
    const w = who(n.role, api);
    if (!w) return null;
    return (
      PH().realFace(phId(w.inn, w.r)) ||
      'portraits/small/' + (/woman/.test(w.P.stand) ? 'peasant_woman' : 'peasant_man') + '.jpg'
    );
  }
  function placeholder(n) {
    return knows(n.role);
  }
  const absent = () => false;
  const inspect = () => false;
  async function prep() {
    const ids = [];
    for (const inn of Object.keys(INNS)) for (const r of ROLES) ids.push(phId(inn, r));
    await PH().probe(ids);
  }
  function onMap() {}

  function talk(n, api) {
    const w = who(n.role, api);
    if (!w) return false;
    const I = INNS[w.inn],
      P = w.P,
      s = q(api),
      t = title(n, api);
    if (w.r === 'keeper') {
      api.dialog(t, P.hello, [
        {
          label: 'Ask about the road',
          fn: () => {
            const near = Object.entries(ROADS).filter(([k]) => k.split('|').includes(w.inn));
            api.dialog(
              t,
              near
                .map(([k, R]) => {
                  const other = k.split('|').find(x => x !== w.inn);
                  return (
                    '• ' +
                    cap(R.name) +
                    ', toward ' +
                    (PLACE_NAME[other] || other) +
                    ': ' +
                    ['', 'quiet, mostly', 'robbers, beasts and worse', 'only a fool walks it alone'][R.danger]
                  );
                })
                .join('\n') + '\n\n"Ride if you can. Nothing catches a good horse."'
            );
          }
        },
        { label: 'Not now' }
      ]);
      return true;
    }
    if (w.r === 'winks') {
      const rec = s.winks[w.inn] || (s.winks[w.inn] = { w: 0, l: 0 });
      api.dialog(
        t,
        P.hello + (rec.w || rec.l ? "\n\n(You're " + rec.w + '–' + rec.l + ' against ' + P.name + '.)' : ''),
        [
          {
            label: 'Play for ' + Money.say(P.stake),
            disabled: api.purse() < P.stake,
            fn: () => {
              if (!window.ExplorePub) return api.toast('The winks are all over the floor. Another time.');
              window.ExplorePub.play(api, {
                rules: P.rules,
                stake: P.stake,
                foeName: P.name,
                place: I.inn
              }).then(r => {
                if (!r) return;
                if (r.won) {
                  rec.w++;
                  api.addMoney(P.stake);
                  api.toast('You beat ' + P.name + '! +' + Money.say(P.stake));
                } else {
                  rec.l++;
                  api.addMoney(-P.stake);
                  api.toast(P.name + ' wins. -' + Money.say(P.stake));
                }
                api.save();
              });
            }
          },
          { label: 'Not now' }
        ]
      );
      return true;
    }
    if (w.r === 'dice') {
      const rec = s.bones[w.inn] || (s.bones[w.inn] = { w: 0, l: 0 });
      api.dialog(
        t,
        P.hello + (rec.w || rec.l ? "\n\n(You're " + rec.w + '–' + rec.l + ' against ' + P.name + '.)' : ''),
        [
          {
            label: 'Play Bones for ' + Money.say(P.stake),
            disabled: api.purse() < P.stake,
            fn: () =>
              Bones.play({ foeName: P.name, stake: P.stake, hold: P.hold, place: I.inn }).then(r => {
                if (!r) return;
                if (r.won) {
                  rec.w++;
                  api.addMoney(P.stake);
                  api.toast('You beat ' + P.name + ' at Bones! +' + Money.say(P.stake));
                } else {
                  rec.l++;
                  api.addMoney(-P.stake);
                  api.toast(P.name + ' wins at Bones. -' + Money.say(P.stake));
                }
                api.save();
              })
          },
          { label: 'Not now' }
        ]
      );
      return true;
    }
    return false;
  }
  const PLACE_NAME = {
    wrenford: 'Wrenford',
    hollowmere: 'Hollowmere',
    moriquende: 'the Moriquende',
    stonedeep: 'Stonedeep',
    gilden: 'Gilden',
    eynham: 'Eynham',
    lantern: 'the Last Lantern',
    copperhythe: 'Copperhythe',
    chepstead: 'Chepstead',
    vargsdelve: "Varg's Delve",
    anvilmoot: 'Anvilmoot'
  };

  // ═══ BONES: a pub dice game (push your luck) ═══
  // Two dice a throw. Each throw adds its pips to your turn; bank them whenever you like. A single one
  // loses the turn's pips, two ones lose everything you've banked. First to BONES.goal wins. The other
  // player banks once their turn reaches `hold` (or the win), so each pub's dice player is a little
  // bolder or more careful. Bones.play({foeName, stake, hold, place}) → Promise<{won} | null (backed out)>
  const BONES = { goal: 50, rollMs: 520, aiPause: 700 };
  const Bones = (function () {
    let box = null;
    const esc = s =>
      String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    // a die as pips on a 3×3 grid (no Unicode die faces: they're in the Miscellaneous Symbols block)
    const PIPS = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const die = (n, bad) =>
      '<span class="bn-die' +
      (bad ? ' bad' : '') +
      '">' +
      [...Array(9)]
        .map((_, i) => '<i' + ((PIPS[n] || []).includes(i) ? ' class="on"' : '') + '></i>')
        .join('') +
      '</span>';
    const d6 = () => 1 + Math.floor(Math.random() * 6);
    function play(o) {
      return new Promise(resolve => {
        const root = document.getElementById('explore-screen');
        if (!root) return resolve(null);
        if (box) box.remove();
        box = document.createElement('div');
        box.className = 'st-wrap pub-wrap bn-wrap';
        root.appendChild(box);
        const S = {
          you: 0,
          foe: 0,
          turn: 0,
          mine: true,
          dice: [0, 0],
          note: '',
          over: null,
          busy: false,
          started: false
        };
        const close = r => {
          if (!box) return;
          box.remove();
          box = null;
          resolve(r);
        };
        const render = () => {
          const bar = (v, who) =>
            '<div class="bn-score"><b>' +
            esc(who) +
            '</b><span class="bn-bar"><i style="width:' +
            Math.min(100, (v / BONES.goal) * 100) +
            '%"></i></span><span>' +
            v +
            '</span></div>';
          const ones = S.dice.filter(d => d === 1).length;
          box.innerHTML =
            '<div class="st-card"><div class="st-title">Bones at ' +
            esc(o.place) +
            '</div>' +
            bar(S.you, 'You') +
            bar(S.foe, o.foeName) +
            '<div class="bn-table">' +
            (S.dice[0]
              ? die(S.dice[0], ones > 0) + die(S.dice[1], ones > 0)
              : '<span class="bn-cup">🎲</span>') +
            '</div>' +
            '<div class="st-sub">' +
            (S.over
              ? S.over === 'you'
                ? 'You win! ' + esc(o.foeName) + ' pushes ' + Money.say(o.stake) + ' across the table.'
                : esc(o.foeName) + ' wins, and takes your ' + Money.say(o.stake) + '.'
              : (S.mine ? 'Your turn' : esc(o.foeName) + "'s turn") +
                ': ' +
                S.turn +
                ' this turn.' +
                (S.note ? '<br><small>' + esc(S.note) + '</small>' : '')) +
            '</div><div class="ex-choice bn-btns">' +
            (S.over
              ? '<button class="ex-btn" data-a="done" type="button">Done</button>'
              : S.mine
                ? '<button class="ex-btn" data-a="roll" type="button"' +
                  (S.busy ? ' disabled' : '') +
                  '>Throw</button><button class="ex-btn" data-a="bank" type="button"' +
                  (S.busy || !S.turn ? ' disabled' : '') +
                  '>Bank ' +
                  S.turn +
                  '</button>' +
                  (S.started ? '' : '<button class="ex-btn" data-a="leave" type="button">Not now</button>')
                : '') +
            '</div><div class="bn-rules">First to ' +
            BONES.goal +
            '. A one loses the turn; two ones lose everything banked.</div></div>';
          box.querySelectorAll('[data-a]').forEach(b => {
            b.onclick = () => act(b.dataset.a);
          });
        };
        const throwDice = done => {
          S.busy = true;
          let n = 0;
          const spin = setInterval(() => {
            if (!box) return clearInterval(spin);
            S.dice = [d6(), d6()];
            render();
            if (++n >= 5) {
              clearInterval(spin);
              S.busy = false;
              done(S.dice);
            }
          }, BONES.rollMs / 5);
        };
        // a throw's result for whoever is throwing: true if the turn goes on
        const score = (d, me) => {
          const ones = d.filter(x => x === 1).length;
          if (ones === 2) {
            S.turn = 0;
            if (me) S.you = 0;
            else S.foe = 0;
            S.note = 'Snake eyes! Everything banked is lost.';
            return false;
          }
          if (ones === 1) {
            S.turn = 0;
            S.note = 'A one: the turn is lost.';
            return false;
          }
          S.turn += d[0] + d[1];
          S.note = '';
          return true;
        };
        const endTurn = () => {
          S.turn = 0;
          S.mine = !S.mine;
          if (!S.mine) setTimeout(foeTurn, BONES.aiPause);
          render();
        };
        const bank = me => {
          if (me) S.you += S.turn;
          else S.foe += S.turn;
          S.note = (me ? 'You bank ' : o.foeName + ' banks ') + S.turn + '.';
          if (S.you >= BONES.goal) S.over = 'you';
          if (S.foe >= BONES.goal) S.over = 'foe';
          if (S.over) {
            S.turn = 0;
            render();
            return;
          }
          const note = S.note;
          endTurn();
          S.note = note;
          render();
        };
        const foeTurn = () => {
          if (!box || S.over) return;
          throwDice(d => {
            if (!box) return;
            if (!score(d, false)) {
              const note = S.note;
              render();
              setTimeout(() => {
                if (!box) return;
                endTurn();
                S.note = note;
                render();
              }, BONES.aiPause);
              return;
            }
            render();
            // banks at its hold, or when banking wins; pushes on when you're nearly home
            const hold = S.you >= BONES.goal - 12 ? o.hold + 10 : o.hold;
            if (S.foe + S.turn >= BONES.goal || S.turn >= hold)
              setTimeout(() => box && bank(false), BONES.aiPause);
            else setTimeout(foeTurn, BONES.aiPause);
          });
        };
        const act = a => {
          if (a === 'leave') return close(null);
          if (a === 'done') return close({ won: S.over === 'you' });
          if (!S.mine || S.busy || S.over) return;
          if (a === 'roll') {
            S.started = true;
            throwDice(d => {
              if (!box) return;
              if (!score(d, true)) {
                const note = S.note;
                render();
                setTimeout(() => {
                  if (!box) return;
                  endTurn();
                  S.note = note;
                  render();
                }, BONES.aiPause);
              } else render();
            });
          } else if (a === 'bank' && S.turn) bank(true);
        };
        render();
      });
    }
    return { play, _box: () => box };
  })();

  window.ExploreRoad = {
    // the road
    ROAD,
    ROADS,
    STRANGERS,
    roadOf,
    roll: (ctx, api) => roll(ctx, api ? q(api).met : {}),
    present,
    // the inns
    INNS,
    innOf,
    knows,
    title,
    sprite,
    face,
    talk,
    inspect,
    absent,
    placeholder,
    prep,
    onMap,
    journal: () => '',
    Bones,
    BONES
  };
})();
