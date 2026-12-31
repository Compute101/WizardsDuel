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
  const dlg = Dialogue.book('road'); // the words: dialogue/road.md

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
    long: 0.008, // the same on the Mainland, whose roads go on for days
    night: 1.5, // more after dark
    friendly: [0.6, 0.55, 0.35, 0.2], // by danger: the share of what happens that isn't a fight
    // money is in shillings here (js/money.js turns them into pennies)
    toll: [0, 6, 10, 15], // what highwaymen ask, by danger (or a third of your purse if that's less)
    runFoot: 0.35, // the odds of getting away on foot, and on a horse
    runHorse: 0.7,
    runFleet: 0.6, // on foot with the Fleetfoot elixir in you
    runHours: 1, // a getaway costs an hour off the road
    lootBy: 4, // a beaten band of robbers carries 2..lootBy·danger shillings
    potion: 10, // a pedlar's one lesser draught, at a mark-up (only licensed dealers keep a shelf)
    shrineHeal: 0.15, // a wayside shrine: this much of your HP, for an hour's rest
    stormHours: 2,
    lameHours: 3
  };
  // every road on maps/world.json, by its two ends (sorted): how dangerous, what lives along it, its name
  const ROADS = {
    'eynham|wrenford': { danger: 1, region: 'vale', name: 'the Hollow Road' },
    'eynham|hollowmere': { danger: 1, region: 'vale', name: 'the Hollow Road' },
    'lantern|wrenford': { danger: 1, region: 'west', name: 'the West Road' },
    'lantern|moriquende': { danger: 2, region: 'wild', name: 'the West Road' },
    'copperhythe|hollowmere': { danger: 2, region: 'hills', name: 'the Copper Road' },
    'copperhythe|stonedeep': { danger: 3, region: 'mountain', name: 'the Anvil Path' },
    'chepstead|hollowmere': { danger: 2, region: 'ore', name: 'the Ore Road' },
    'chepstead|gilden': { danger: 1, region: 'ore', name: 'the Ore Road' },
    'corvanthe_road|hollowmere': { danger: 2, region: 'east', name: 'the Corvanthe Road' },
    'corvanthe|corvanthe_road': { danger: 3, region: 'east', name: 'the Corvanthe Road' }
  };
  // the Mainland's roads (maps/world_mainland.json) say their own name, danger and region
  function addRoads(list) {
    for (const [a, b, R] of list) if (R) ROADS[[a, b].sort().join('|')] = R;
  }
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
    ore: [['robbers', 4]],
    east: [
      ['echo', 3],
      ['robbers', 2]
    ],
    // the Mainland's (no Echoes: they're Corvanthe's), till each country has its own
    deep: [
      ['goblins', 2],
      ['wight', 2]
    ],
    abroad: [['robbers', 1]]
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
    ['stranger', 3]
  ];

  // ── strangers: one meeting each, the start of a quest that's still to be written (recorded in
  //    quests.road.met[id] = the day you met; their stories come later) ──
  const STRANGERS = {
    finder: {
      regions: ['vale', 'west'],
      title: 'A Finder on the Road',
      text: dlg('STRANGERS.finder.text')
    },
    courier: {
      regions: ['hills', 'mountain'],
      title: 'A Courier from Anvilmoot',
      text: dlg('STRANGERS.courier.text')
    },
    furrier: {
      regions: ['vale', 'ore'],
      title: 'A Varg Carter in a Ditch',
      text: dlg('STRANGERS.furrier.text'),
      help: {
        label: dlg('STRANGERS.furrier.help.put-your-shoulder-to-it'),
        hours: 1,
        purse: 12, // a shilling, in pennies
        after: dlg('STRANGERS.furrier.help.after')
      }
    },
    gleaner: {
      regions: ['east', 'vale'],
      title: 'A Gleaner Going the Wrong Way',
      text: dlg('STRANGERS.gleaner.text')
    },
    runaway: {
      regions: ['ore'],
      title: 'A Runaway Apprentice',
      text: dlg('STRANGERS.runaway.text')
    },
    elder: {
      regions: ['wild', 'west'],
      title: 'An Elf Walking East',
      text: dlg('STRANGERS.elder.text')
    }
  };

  // what travellers say, by region
  const NEWS = {
    vale: dlg.list('NEWS.vale'),
    west: dlg.list('NEWS.west'),
    wild: dlg.list('NEWS.wild'),
    hills: dlg.list('NEWS.hills'),
    mountain: dlg.list('NEWS.mountain'),
    ore: dlg.list('NEWS.ore'),
    east: dlg.list('NEWS.east'),
    abroad: dlg.list('NEWS.abroad')
  };
  const HOLDUP = dlg.list('HOLDUP.a-tree-across-the-road');
  const VARG = dlg.list('VARG.wild-varg-three-of-them');
  const GOBLINS = dlg.list('GOBLINS.goblins-a-scrabbling-handful-pour');
  const WIGHT = dlg.list('WIGHT.the-scree-beside-the-path');
  const ECHO = dlg.list('ECHO.an-echo-has-wandered-out');

  // ── the roll for one leg of a journey ──
  // ctx: {a, b (location ids), hours, night, kid, horse}. Returns an event (plain data, kept in the save
  // so a journey picked up after a reload meets the same thing) or null.
  function roll(ctx, met, api) {
    const R = roadOf(ctx.a, ctx.b);
    const p =
      1 - Math.exp(-(ctx.long ? ROAD.long : ROAD.rate) * R.danger * ctx.hours * (ctx.night ? ROAD.night : 1));
    if (Math.random() >= p) return null;
    const friendly = ctx.kid || Math.random() < ROAD.friendly[R.danger],
      own = REGIONS[R.region] && !ctx.kid && api && REGIONS[R.region].roll(ctx, friendly, api);
    if (own) return own;
    if (friendly) {
      // somebody from the Mainland, between one town and the next (js/explore_travellers.js)
      const tr = !ctx.kid && api && window.ExploreTravellers && ExploreTravellers.onRoad(api);
      if (tr) return { kind: 'traveller', id: tr };
      const pool = QUIET.filter(([k]) => {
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
      if (kind === 'news') return { kind, text: rnd(NEWS[R.region] || NEWS.abroad) };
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
    const threat = pickW(THREATS[R.region] || THREATS.abroad);
    const f = foesFor(threat, R.danger, ctx.night);
    return { kind: 'fight', threat, foes: f.foes, el: f.el || null, danger: R.danger, text: lineFor(threat) };
  }
  function pickW(t) {
    let q = Math.random() * t.reduce((a, s) => a + s[1], 0);
    for (const [k, w] of t) if ((q -= w) < 0) return k;
    return t[0][0];
  }
  function lineFor(threat) {
    return rnd({ robbers: HOLDUP, varg: VARG, goblins: GOBLINS, wight: WIGHT, echo: ECHO }[threat]);
  }
  const TITLE = {
    robbers: 'Highwaymen!',
    varg: dlg('TITLE.varg'),
    goblins: 'Goblins!',
    wight: dlg('TITLE.wight'),
    echo: dlg('TITLE.echo')
  };

  // ── playing out what happened ──
  // ctx as for roll, plus aName / bName (the road's ends) and arena (the battle backdrop);
  // cb = {done(extraHours), lost({rob})}
  function present(api, ctx, ev, cb) {
    const R = roadOf(ctx.a, ctx.b),
      where = 'On ' + R.name;
    api.face(null);
    const g = q(api);
    if (REGIONS[ev.kind]) return REGIONS[ev.kind].present(api, ctx, ev, cb);
    if (ev.kind === 'fight') return fightEvent(api, ctx, ev, cb, R);
    if (ev.kind === 'traveller') return ExploreTravellers.road(api, ev.id, () => cb.done(0));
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
              { label: dlg('present.on-your-way'), fn: () => cb.done(S.help.hours || 0) }
            ]);
          }
        });
      ch.push({ label: S.help ? dlg('present.walk-on') : dlg('present.on-your-way'), fn: () => cb.done(0) });
      return api.dialog(S.title, S.text, ch);
    }
    if (ev.kind === 'pedlar')
      return api.dialog(
        where,
        dlg('present.a-pedlar-with-a-donkey', { potion: Money.say(Money.s(ROAD.potion)) }),
        [
          {
            label: dlg('present.buy-a-potion', { potion: Money.say(Money.s(ROAD.potion)) }),
            disabled: api.purse() < Money.s(ROAD.potion),
            fn: () => {
              api.addMoney(-Money.s(ROAD.potion));
              if (api.addItem) api.addItem('potionLesser', 1);
              else api.addPotions(1);
              api.toast(dlg('present.a-healing-draught-for-the'));
              cb.done(0);
            }
          },
          { label: dlg('present.walk-on'), fn: () => cb.done(0) }
        ]
      );
    if (ev.kind === 'news')
      return api.dialog(where, ev.text, [{ label: dlg('present.on-your-way'), fn: () => cb.done(0) }]);
    if (ev.kind === 'shrine') {
      const n = Math.max(1, Math.round(api.maxHp() * ROAD.shrineHeal)),
        hurt = api.hp() < api.maxHp();
      return api.dialog('A Wayside Shrine', dlg('present.a-little-stone-shrine-by'), [
        {
          label: hurt ? dlg('present.rest-a-while-an-hour', { n }) : dlg('present.rest-a-while-an-hour-2'),
          fn: () => {
            api.heal(n);
            cb.done(1);
          }
        },
        { label: dlg('present.walk-on'), fn: () => cb.done(0) }
      ]);
    }
    if (ev.kind === 'storm')
      return api.dialog(where, dlg('present.the-sky-goes-the-colour', { stormHours: ROAD.stormHours }), [
        { label: dlg('present.squelch-on'), fn: () => cb.done(ROAD.stormHours) }
      ]);
    if (ev.kind === 'lame') {
      const h = ctx.horseName || 'your horse';
      return api.dialog(
        where,
        dlg('present.throws-a-shoe-on-the', { H: cap(h), lameHours: ROAD.lameHours }),
        [{ label: dlg('present.lead-her-on'), fn: () => cb.done(ROAD.lameHours) }]
      );
    }
    if (ev.kind === 'find') {
      if (ev.spill) {
        api.addSpill(ev.spill, 1);
        return api.dialog(where, dlg('present.something-glints-in-the-verge', { spill: ev.spill }), [
          { label: dlg('present.pocket-it'), fn: () => cb.done(0) }
        ]);
      }
      api.addMoney(ev.purse);
      return api.dialog(where, dlg('present.a-purse-in-the-ditch', { purse: Money.say(ev.purse) }), [
        { label: dlg('present.pocket-it'), fn: () => cb.done(0) }
      ]);
    }
    cb.done(0);
  }

  function fightEvent(api, ctx, ev, cb, R) {
    const fight = () =>
      api.battle({
        foes: ev.foes,
        arena: ctx.arena,
        text: {
          win:
            ev.threat === 'robbers'
              ? dlg('fightEvent.the-highwaymen-break-and-run')
              : dlg('fightEvent.the-road-is-clear-again'),
          lose:
            ev.threat === 'robbers'
              ? dlg('fightEvent.they-leave-you-in-the')
              : dlg('fightEvent.you-crawl-away-bleeding')
        },
        onWin: () => {
          let tail = '';
          if (ev.threat === 'robbers') {
            const loot =
              Money.s(2 + Math.floor(Math.random() * ROAD.lootBy * ev.danger)) +
              Math.floor(Math.random() * 12);
            api.addMoney(loot);
            tail = dlg('fightEvent.you-go-through-their-pockets', { loot: Money.say(loot) });
          } else if (ev.threat === 'echo') {
            api.addSpill(ev.el, 1);
            tail = dlg('fightEvent.where-the-echo-stood-lies', { el: ev.el });
          } else if (ev.threat === 'wight') {
            api.addSpill('earth', 1);
            tail = dlg('fightEvent.in-the-rubble-of-the');
          } else tail = dlg('fightEvent.the-road-is-yours-again');
          api.save();
          api.dialog('After the Fight', tail, [
            { label: dlg('fightEvent.on-your-way'), fn: () => cb.done(0) }
          ]);
        },
        onLose: () => cb.lost({ rob: ev.threat === 'robbers' })
      });
    const ch = [];
    if (ev.threat === 'robbers') {
      const toll = Math.min(Money.s(ROAD.toll[ev.danger]), Math.ceil(api.purse() / 3));
      if (toll > 0)
        ch.push({
          label: dlg('fightEvent.pay-them', { toll: Money.say(toll) }),
          fn: () => {
            api.addMoney(-toll);
            api.toast(dlg('fightEvent.they-take-and-melt-back', { toll: Money.say(toll) }));
            cb.done(0);
          }
        });
    }
    ch.push({ label: dlg('fightEvent.fight'), fn: fight });
    const odds = ctx.horse ? ROAD.runHorse : ctx.fleet ? ROAD.runFleet : ROAD.runFoot;
    ch.push({
      label:
        (ctx.horse ? dlg('fightEvent.ride-for-it') : dlg('fightEvent.run-for-it')) +
        ' (' +
        Math.round(odds * 100) +
        '%)',
      fn: () => {
        if (Math.random() < odds) {
          api.toast(
            ctx.horse ? dlg('fightEvent.you-put-your-heels-in') : dlg('fightEvent.you-run-and-keep-running')
          );
          cb.done(ROAD.runHours);
        } else
          api.dialog(TITLE[ev.threat], dlg('fightEvent.you-dont-get-far-theyre'), [
            { label: dlg('fightEvent.fight'), fn: fight }
          ]);
      }
    });
    api.dialog(
      TITLE[ev.threat],
      ev.text +
        (ev.threat === 'robbers' && !ch[0].label.startsWith('Pay')
          ? ' ' + dlg('fightEvent.they-look-at-your-empty')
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
        bed: dlg('INNS.eynham.keeper.bed'),
        title: 'Landlord of the Swan',
        stand: 'peasant_man_2',
        hello: dlg('INNS.eynham.keeper.hello')
      },
      winks: {
        name: 'Hettie Lusk',
        title: 'A Winks Player',
        stand: 'peasant_woman_3',
        rules: 'beginner',
        stake: 3, // pennies
        hello: dlg('INNS.eynham.winks.hello')
      },
      dice: {
        name: 'Coll Tindey',
        title: 'A Dice Player',
        stand: 'peasant_man_3',
        stake: 3, // pennies
        hold: 15,
        hello: dlg('INNS.eynham.dice.hello')
      },
      smith: {
        name: 'Nat Colliver',
        title: 'The Smith',
        stand: 'peasant_man_1',
        hello: dlg('INNS.eynham.smith.hello')
      }
    },
    lantern: {
      map: 'inn_lantern',
      inn: dlg('INNS.lantern.inn'),
      keeper: {
        name: 'Widow Ivett',
        bed: dlg('INNS.lantern.keeper.bed'),
        title: 'Landlady of the Last Lantern',
        stand: 'peasant_woman_1',
        hello: dlg('INNS.lantern.keeper.hello')
      },
      winks: {
        name: 'Old Gammer Tuck',
        title: 'A Winks Player',
        stand: 'peasant_woman_4',
        rules: 'normal',
        stake: 6, // pennies
        hello: dlg('INNS.lantern.winks.hello')
      },
      dice: {
        name: 'Dun Sooter',
        title: 'A Dice Player',
        stand: 'peasant_man_4',
        stake: 3, // pennies
        hold: 20,
        hello: dlg('INNS.lantern.dice.hello')
      },
      smith: {
        name: 'Meg Blacklock',
        title: 'The Smith',
        stand: 'peasant_woman_2',
        hello: dlg('INNS.lantern.smith.hello')
      }
    },
    copperhythe: {
      map: 'inn_copperhythe',
      inn: dlg('INNS.copperhythe.inn'),
      keeper: {
        name: 'Brannagh Kell',
        bed: dlg('INNS.copperhythe.keeper.bed'),
        title: "Landlady of the Smelter's Arms",
        stand: 'peasant_woman_2',
        hello: dlg('INNS.copperhythe.keeper.hello')
      },
      winks: {
        name: 'Ulla Greysdottir',
        title: 'A Winks Player',
        stand: 'peasant_woman_3',
        rules: 'normal',
        stake: 6, // pennies
        hello: dlg('INNS.copperhythe.winks.hello')
      },
      dice: {
        name: 'Fergus Rudd',
        title: 'A Dice Player',
        stand: 'peasant_man_1',
        stake: 6, // pennies
        hold: 25,
        hello: dlg('INNS.copperhythe.dice.hello')
      },
      smith: {
        name: 'Enid Tarn',
        title: 'The Smith',
        stand: 'peasant_woman_4',
        hello: dlg('INNS.copperhythe.smith.hello')
      }
    },
    chepstead: {
      map: 'inn_chepstead',
      inn: 'The Wheatsheaf',
      keeper: {
        name: 'Josiah Marl',
        bed: dlg('INNS.chepstead.keeper.bed'),
        title: 'Landlord of the Wheatsheaf',
        stand: 'peasant_man_1',
        hello: dlg('INNS.chepstead.keeper.hello')
      },
      winks: {
        name: 'Prue Daggett',
        title: 'A Winks Player',
        stand: 'peasant_woman_1',
        rules: 'normal',
        stake: 6, // pennies
        hello: dlg('INNS.chepstead.winks.hello')
      },
      dice: {
        name: 'Lucky Saul',
        title: 'A Dice Player',
        stand: 'peasant_man_3',
        stake: 6, // pennies
        hold: 22,
        hello: dlg('INNS.chepstead.dice.hello')
      },
      smith: {
        name: 'Rufus Tyre',
        title: 'The Smith',
        stand: 'peasant_man_2',
        hello: dlg('INNS.chepstead.smith.hello')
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
    if (!INN_OF_MAP[m] && window.ExploreVillages) ExploreVillages.village(m); // (made as you get there)
    return INN_OF_MAP[m] || null;
  }
  const ROLES = ['keeper', 'winks', 'dice', 'smith'];
  // roles: way_keeper / way_winks / way_dice (the room's npcs, explore_rooms.js TYPES.wayInn), and way_smith
  // outside the hamlet's forge (tools/mapgen/wayside.js)
  const who = (role, api) => {
    const r = String(role).replace(/^way_/, ''),
      inn = innOf(api && api.mapId());
    return ROLES.includes(r) && inn ? { inn, r, P: INNS[inn][r] } : null;
  };
  const phId = (inn, r) => 'inn_' + inn + '_' + r;
  function knows(role) {
    return /^way_(keeper|winks|dice|smith)$/.test(role);
  }
  function title(n, api) {
    const w = who(n.role, api);
    return w ? w.P.title + ' (' + w.P.name + ')' : null;
  }
  function sprite(n, api) {
    const w = who(n.role, api);
    if (!w) return null;
    if (!w.P.stand) return (w.P.ph && PH().real(w.P.ph)) || w.P.sprite || null;
    return PH().real(phId(w.inn, w.r)) || 'sprites/folk/' + w.P.stand + '.png';
  }
  function face(n, api) {
    const w = who(n.role, api);
    if (!w) return null;
    if (!w.P.stand) return (w.P.ph && PH().realFace(w.P.ph)) || w.P.face || null;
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
    for (const inn of Object.keys(INNS)) if (!INNS[inn].loc) for (const r of ROLES) ids.push(phId(inn, r)); // (Albra's)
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
      const opts = [];
      if (api.bedChoice) opts.push(api.bedChoice(0, P.bed));
      // no potions: only licensed dealers sell them (docs/potions-design.md, "Buying")
      const d = api.dressingChoice && api.dressingChoice(5); // the inn's linen chest, at a road price
      if (d) opts.push(d);
      api.dialog(t, P.hello, [
        ...opts,
        {
          label: dlg('talk.ask-about-the-road'),
          fn: () => {
            const at = I.loc || w.inn,
              near = Object.entries(ROADS).filter(([k]) => k.split('|').includes(at));
            api.dialog(
              t,
              dlg('talk.ride-if-you-can-nothing', {
                near: near
                  .map(([k, R]) => {
                    const other = k.split('|').find(x => x !== at);
                    return (
                      '• ' +
                      cap(R.name) +
                      ', toward ' +
                      (PLACE_NAME[other] || (api.placeName && api.placeName(other)) || other) +
                      ': ' +
                      [
                        '',
                        'quiet, mostly',
                        dlg('talk.robbers-beasts-and-worse'),
                        dlg('talk.only-a-fool-walks-it')
                      ][R.danger]
                    );
                  })
                  .join('\n')
              })
            );
          }
        },
        { label: dlg('talk.not-now') }
      ]);
      return true;
    }
    if (w.r === 'smith') {
      api.dialog(t, P.hello, api.mendChoices()); // broken armour in your party
      return true;
    }
    if (w.r === 'winks') {
      const rec = s.winks[w.inn] || (s.winks[w.inn] = { w: 0, l: 0 });
      api.dialog(
        t,
        P.hello +
          (rec.w || rec.l ? '\n\n' + dlg('talk.youre-against', { w: rec.w, l: rec.l, price: P.name }) : ''),
        [
          {
            label: dlg('talk.play-for', { stake: Money.say(P.stake) }),
            disabled: api.purse() < P.stake,
            fn: () => {
              if (!window.ExplorePub) return api.toast(dlg('talk.the-winks-are-all-over'));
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
          { label: dlg('talk.not-now') }
        ]
      );
      return true;
    }
    if (w.r === 'dice') {
      const rec = s.bones[w.inn] || (s.bones[w.inn] = { w: 0, l: 0 });
      api.dialog(
        t,
        P.hello +
          (rec.w || rec.l ? '\n\n' + dlg('talk.youre-against', { w: rec.w, l: rec.l, price: P.name }) : ''),
        [
          {
            label: dlg('talk.play-bones-for', { stake: Money.say(P.stake) }),
            disabled: api.purse() < P.stake,
            fn: () =>
              Bones.play({ foeName: P.name, stake: P.stake, hold: P.hold, place: I.inn }).then(r => {
                if (!r) return;
                if (r.won) {
                  rec.w++;
                  api.addMoney(P.stake);
                  api.toast(dlg('talk.you-beat-at-bones', { price: P.name, stake: Money.say(P.stake) }));
                } else {
                  rec.l++;
                  api.addMoney(-P.stake);
                  api.toast(dlg('talk.wins-at-bones', { price: P.name, stake: Money.say(P.stake) }));
                }
                api.save();
              })
          },
          { label: dlg('talk.not-now') }
        ]
      );
      return true;
    }
    return false;
  }
  // the Mainland's villages and towns, as they're reached (js/explore_villages.js, js/explore_dominion.js)
  function addInn(id, rec) {
    INNS[id] = rec;
    INN_OF_MAP[rec.map] = id;
  }
  // a country's own happenings on its roads: addRegion('dominion', {roll(ctx, friendly, api), present(…)})
  const REGIONS = {};
  const addRegion = (id, r) => (REGIONS[id] = r);
  const PLACE_NAME = {
    wrenford: 'Wrenford',
    hollowmere: 'Hollowmere',
    moriquende: 'the Moriquende',
    stonedeep: 'Stonedeep',
    gilden: 'Gilden',
    eynham: 'Eynham',
    lantern: dlg('PLACE_NAME.lantern'),
    copperhythe: 'Copperhythe',
    chepstead: 'Chepstead'
  };

  // ═══ BONES: a pub dice game (push your luck) ═══
  // Two dice a throw. Each throw adds its pips to your turn; bank them whenever you like. A single one
  // loses the turn's pips, two ones lose everything you've banked. First to BONES.goal wins. The other
  // player banks once their turn reaches `hold` (or the win), so each pub's dice player is a little
  // bolder or more careful. Bones.play({foeName, stake, hold, place}) → Promise<{won} | null (backed out)>
  const BONES = { goal: 50, rollMs: 520, aiPause: 700 };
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
  const Bones = (function () {
    let box = null;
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
                ? !o.stake
                  ? dlg('Bones.you-win-for-fun') // a little explorer's game: no stake
                  : dlg('Bones.you-win-pushes-across-the', {
                      foeName: esc(o.foeName),
                      stake: Money.say(o.stake)
                    })
                : !o.stake
                  ? dlg('Bones.wins-for-fun', { foeName: esc(o.foeName) })
                  : dlg('Bones.wins-and-takes-your', { foeName: esc(o.foeName), stake: Money.say(o.stake) })
              : dlg('Bones.this-turn', {
                  either: S.mine ? dlg('Bones.your-turn') : dlg('Bones.s-turn', { foeName: esc(o.foeName) }),
                  turn: S.turn,
                  either2: S.note ? dlg('Bones.x', { note: esc(S.note) }) : ''
                })) +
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
            S.note = dlg('Bones.snake-eyes-everything-banked-is');
            return false;
          }
          if (ones === 1) {
            S.turn = 0;
            S.note = dlg('Bones.a-one-the-turn-is');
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

  // ═══ JUNIOR GAMES: for a little explorer (a profile under 8) ═══
  // The real winks game (ExplorePub) and Bones are too involved for a four-year-old, so at the inns the winks
  // and dice players offer these instead: no stake, a penny for a win, nothing lost.
  //   Pot the Winks: a marker sweeps along the mat; tap Flick! while it's over the cup. Five winks each,
  //     most in the cup wins. Junior.winks({foeName, place}) → Promise<{won, draw} | null>
  //   Race to the Inn: roll one die and move that many; lucky squares whoosh you on. First home wins.
  //     Junior.race({foeName, place}) → Promise<{won} | null>
  const JUNIOR = {
    winks: 5, // winks each
    cupW: 0.3, // the cup's share of the mat (wide: it's for little hands)
    sweepMs: 1500, // the marker's trip across the mat and back is twice this
    foePot: 0.45, // how often the other player pots one
    track: 20, // squares to the inn
    lucky: { 4: 3, 9: 3, 14: 2 }, // land here and whoosh on this many
    pause: 900
  };
  const Junior = (function () {
    let box = null,
      timers = [];
    const later = (fn, ms) => timers.push(setTimeout(() => box && fn(), ms));
    const open = cls => {
      const root = document.getElementById('explore-screen');
      if (!root) return null;
      if (box) box.remove();
      timers.forEach(clearTimeout);
      timers = [];
      box = document.createElement('div');
      box.className = 'st-wrap pub-wrap jr-wrap ' + cls;
      root.appendChild(box);
      return box;
    };
    const shut = () => {
      timers.forEach(clearTimeout);
      timers = [];
      if (box) box.remove();
      box = null;
    };
    const wire = act =>
      box.querySelectorAll('[data-a]').forEach(b => {
        b.onclick = () => act(b.dataset.a);
      });

    function winks(o) {
      return new Promise(resolve => {
        if (!open('jr-winks')) return resolve(null);
        const S = {
          you: [],
          foe: [],
          mine: true,
          note: dlg('Junior.tap-flick-when-the-wink'),
          over: null,
          busy: false,
          pos: 0,
          t0: performance.now(),
          flash: ''
        };
        const cup0 = 0.5 - JUNIOR.cupW / 2,
          cup1 = 0.5 + JUNIOR.cupW / 2;
        let raf = 0;
        const done = r => {
          cancelAnimationFrame(raf);
          shut();
          resolve(r);
        };
        const row = (L, col) =>
          '<span class="jr-row">' +
          [...Array(JUNIOR.winks)]
            .map(
              (_, i) =>
                '<i class="jr-w ' + col + (L[i] === true ? ' in' : L[i] === false ? ' out' : '') + '"></i>'
            )
            .join('') +
          '</span>';
        const render = () => {
          const yp = S.you.filter(Boolean).length,
            fp = S.foe.filter(Boolean).length;
          box.innerHTML =
            '<div class="st-card"><div class="st-title">Pot the Winks at ' +
            esc(o.place) +
            '</div><div class="jr-score"><b>You</b>' +
            row(S.you, 'red') +
            '<span class="jr-n">' +
            yp +
            '</span></div><div class="jr-score"><b>' +
            esc(o.foeName) +
            '</b>' +
            row(S.foe, 'blue') +
            '<span class="jr-n">' +
            fp +
            '</span></div><div class="pub-bar jr-mat ' +
            S.flash +
            '"><div class="pub-cup" style="left:' +
            cup0 * 100 +
            '%;right:' +
            (1 - cup1) * 100 +
            '%"></div><div class="pub-wink' +
            (S.mine ? '' : ' blue') +
            '" style="left:' +
            S.pos * 100 +
            '%"></div></div><div class="st-sub">' +
            (S.over
              ? S.over === 'you'
                ? dlg('Junior.you-win-well-flicked')
                : S.over === 'draw'
                  ? dlg('Junior.a-draw-everyone-gets-a')
                  : dlg('Junior.wins-this-time-try-again', { foeName: esc(o.foeName) })
              : esc(S.note)) +
            '</div><div class="ex-choice bn-btns">' +
            (S.over
              ? '<button class="ex-btn" data-a="again" type="button">Play again</button><button class="ex-btn" data-a="done" type="button">Done</button>'
              : S.mine
                ? '<button class="ex-btn pub-flick jr-big" data-a="flick" type="button"' +
                  (S.busy ? ' disabled' : '') +
                  '>Flick!</button>' +
                  (S.you.length || S.foe.length
                    ? ''
                    : '<button class="ex-btn" data-a="leave" type="button">Not now</button>')
                : '') +
            '</div></div>';
          wire(act);
        };
        const wink = () => box && box.querySelector('.pub-wink');
        const sweep = t => {
          if (!box) return;
          if (!S.busy && !S.over) {
            const ph = ((t - S.t0) / JUNIOR.sweepMs) % 2;
            S.pos = ph < 1 ? ph : 2 - ph;
            const w = wink();
            if (w) w.style.left = S.pos * 100 + '%';
          }
          raf = requestAnimationFrame(sweep);
        };
        const finish = () => {
          if (S.you.length < JUNIOR.winks || S.foe.length < JUNIOR.winks) return false;
          const yp = S.you.filter(Boolean).length,
            fp = S.foe.filter(Boolean).length;
          S.over = yp > fp ? 'you' : yp < fp ? 'foe' : 'draw';
          return true;
        };
        const shot = (me, inCup) => {
          (me ? S.you : S.foe).push(inCup);
          S.flash = inCup ? 'pot' : 'miss';
          S.note = inCup
            ? me
              ? dlg('Junior.plink-in-it-goes')
              : dlg('Junior.pots-one', { foeName: esc(o.foeName) })
            : me
              ? dlg('Junior.oh-just-missed')
              : esc(o.foeName) + ' misses!';
          S.busy = true;
          render();
          later(() => {
            S.flash = '';
            S.busy = false;
            if (finish()) return render();
            S.mine = !S.mine;
            S.t0 = performance.now();
            if (S.mine) S.note = dlg('Junior.your-turn-tap-flick-when');
            else {
              S.note = dlg('Junior.is-taking-aim', { foeName: esc(o.foeName) });
              later(() => shot(false, Math.random() < JUNIOR.foePot), JUNIOR.pause);
            }
            render();
          }, JUNIOR.pause);
        };
        const act = a => {
          if (a === 'leave') return done(null);
          if (a === 'done') return done({ won: S.over === 'you', draw: S.over === 'draw' });
          if (a === 'again') {
            Object.assign(S, {
              you: [],
              foe: [],
              mine: true,
              over: null,
              busy: false,
              flash: '',
              note: dlg('Junior.tap-flick-when-the-wink')
            });
            S.t0 = performance.now();
            return render();
          }
          if (a === 'flick' && S.mine && !S.busy && !S.over) shot(true, S.pos >= cup0 && S.pos <= cup1);
        };
        render();
        raf = requestAnimationFrame(sweep);
      });
    }

    function race(o) {
      return new Promise(resolve => {
        if (!open('jr-race')) return resolve(null);
        const N = JUNIOR.track;
        const S = {
          you: 0,
          foe: 0,
          mine: true,
          dice: 0,
          note: dlg('Junior.roll-the-die-and-race'),
          over: null,
          busy: false,
          rolled: false
        };
        const done = r => {
          shut();
          resolve(r);
        };
        const render = () => {
          let cells = '';
          for (let i = 0; i <= N; i++)
            cells +=
              '<span class="jr-sq' +
              (i === 0 ? ' start' : i === N ? ' home' : JUNIOR.lucky[i] ? ' lucky' : '') +
              '">' +
              (i === N
                ? '<em>Inn</em>'
                : JUNIOR.lucky[i]
                  ? '<em>+' + JUNIOR.lucky[i] + '</em>'
                  : i === 0
                    ? '<em>Go</em>'
                    : '') +
              (S.you === i ? '<i class="jr-tok red"></i>' : '') +
              (S.foe === i ? '<i class="jr-tok blue"></i>' : '') +
              '</span>';
          box.innerHTML =
            '<div class="st-card"><div class="st-title">Race to the Inn at ' +
            esc(o.place) +
            '</div><div class="jr-key"><span><i class="jr-tok red"></i> You</span><span><i class="jr-tok blue"></i> ' +
            esc(o.foeName) +
            '</span></div><div class="jr-track">' +
            cells +
            '</div><div class="bn-table">' +
            (S.dice ? die(S.dice) : '<span class="bn-cup">🎲</span>') +
            '</div><div class="st-sub">' +
            (S.over
              ? S.over === 'you'
                ? dlg('Junior.you-get-to-the-inn')
                : dlg('Junior.gets-there-first-this-time', { foeName: esc(o.foeName) })
              : esc(S.note)) +
            '</div><div class="ex-choice bn-btns">' +
            (S.over
              ? '<button class="ex-btn" data-a="again" type="button">Play again</button><button class="ex-btn" data-a="done" type="button">Done</button>'
              : S.mine
                ? '<button class="ex-btn pub-flick jr-big" data-a="roll" type="button"' +
                  (S.busy ? ' disabled' : '') +
                  '>Roll!</button>' +
                  (S.rolled ? '' : '<button class="ex-btn" data-a="leave" type="button">Not now</button>')
                : '') +
            '</div></div>';
          wire(act);
        };
        const go = me => {
          S.busy = true;
          let n = 0;
          const spin = () => {
            S.dice = d6();
            render();
            if (++n < 6) return later(spin, BONES.rollMs / 6);
            const k = me ? 'you' : 'foe',
              who = me ? 'You' : o.foeName;
            S[k] = Math.min(N, S[k] + S.dice);
            S.note = who + ' rolled ' + S.dice + '!';
            const jump = JUNIOR.lucky[S[k]];
            if (jump) {
              S.note += ' ' + dlg('Junior.a-lucky-square-whoosh-on', { jump });
              render();
              return later(() => step(k, jump, me), JUNIOR.pause);
            }
            after(k, me);
          };
          spin();
        };
        const step = (k, jump, me) => {
          S[k] = Math.min(N, S[k] + jump);
          after(k, me);
        };
        const after = (k, me) => {
          if (S[k] >= N) {
            S.over = me ? 'you' : 'foe';
            S.busy = false;
            return render();
          }
          render();
          later(() => {
            S.mine = !me;
            S.busy = false;
            if (S.mine) S.note = dlg('Junior.your-turn-roll');
            else {
              S.note = dlg('Junior.shakes-the-die', { foeName: esc(o.foeName) });
              later(() => go(false), JUNIOR.pause);
            }
            render();
          }, JUNIOR.pause);
        };
        const act = a => {
          if (a === 'leave') return done(null);
          if (a === 'done') return done({ won: S.over === 'you' });
          if (a === 'again') {
            Object.assign(S, {
              you: 0,
              foe: 0,
              mine: true,
              dice: 0,
              over: null,
              busy: false,
              rolled: false,
              note: dlg('Junior.roll-the-die-and-race')
            });
            return render();
          }
          if (a === 'roll' && S.mine && !S.busy && !S.over) {
            S.rolled = true;
            go(true);
          }
        };
        render();
      });
    }
    return { winks, race, _box: () => box, close: shut };
  })();

  window.ExploreRoad = {
    // the road
    ROAD,
    ROADS,
    STRANGERS,
    roadOf,
    roll: (ctx, api) => roll(ctx, api ? q(api).met : {}, api),
    present,
    addRoads,
    addRegion,
    addInn,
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
    BONES,
    Junior,
    JUNIOR
  };
})();
