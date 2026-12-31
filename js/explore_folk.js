// ═══════════════════════════════════════════════════════════════════
//  EXPLORE FOLK — the people standing about in a town (a map's `npcs`),
//  what they say, and the quests they give. Wrenford's dons and the
//  Matriculation quest live here. js/explore.js asks this module for an
//  NPC's title and sprite, and hands talk() an `api` to act through
//  (dialogs, money, potions, spill, healing, practice duels, quest state).
//  Three kinds of people (FOLK[role].kind), so the town has continuity:
//   - 'local': Wrenford's own people (the dons, the Porter, the Bulldogs),
//     who stay here for good (the invented dons use recolours of Eldrin's old art, sprites/folk/).
//   - 'roster' with fate 'metLater': a roster wizard who is here now, doesn't
//     join you, and turns up later elsewhere ("we met at uni"). Absent if
//     you're playing them.
//   - 'roster' with fate 'fieldTrip': a roster wizard who stays at the
//     University and joins you later, on University quests (field trips).
//     The job is what matters, so if you're playing them the next in
//     `cast` stands in.
//  Talking to a roster wizard here records it in quests.met[key]
//  (metAtUni), for those later meetings to remember.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('wrenford'); // the words: dialogue/wrenford.md

  const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);

  // the Matriculation quest: the Senior Tutor sends you to the Schools, the Library and the Laboratory
  const MATRIC = {
    tasks: [
      // in the order they're best done: glyphs, then a first working, then a bout that uses it
      dlg.list('MATRIC.tasks.library'),
      dlg.list('MATRIC.tasks.lab'),
      dlg.list('MATRIC.tasks.schools')
    ],
    reward: { purse: Money.s(30), potions: 2 },
    booksNeeded: 3
  };
  const LAB_BREW = 2;
  const SHARD_SPILL = 6; // spill Fizzwick fuses into the quintessence shard topper                  // spill (any kind) the Laboratory takes to distil a potion
  // money is in pennies (js/money.js): 12 to the shilling, 240 to the crown
  const SPILL_PRICE = Money.s(4); // what the licensed dealer pays a piece
  // the licensed dealers' prices; their shelves are limited and refill every few days (shelfChoice in
  // js/explore.js, DEALERS there; docs/potions-design.md, "Buying")
  const MARKET_LESSER = Money.s(6),
    MARKET_POTION = Money.s(12);
  // remedies (docs/potions-design.md, "Remedies"): slow mending, cheaper than a draught for what they mend
  const MARKET_REMEDY = Money.s(8), // Widow Coyle's Lesser remedy
    HM_REMEDY = Money.s(14); // Master Orme's Remedy
  // a dealer's shelf as choices: [item, price, toast]; the older buy choices if shelves aren't there
  const shelf = (api, dealer, rows) =>
    rows.map(([id, price, line]) =>
      api.shelfChoice ? api.shelfChoice(dealer, id, price, line) : buyRemedy(api, id, price, line)
    );
  const buyRemedy = (api, id, price, line) => ({
    label: dlg('buyRemedy.buy-a', { itemName: api.itemName(id).toLowerCase(), price: Money.say(price) }),
    disabled: api.purse() < price,
    fn: () => {
      api.addMoney(-price);
      api.addItem(id, 1);
      api.save();
      api.toast(line);
    }
  });
  // where each element's Echoes come from (the bottled one in the Laboratory says so)
  const SECTOR_OF = {
    fire: 'Cindergate',
    air: 'the Heights',
    lightning: 'Spirewatch',
    arcane: 'the Collegium',
    water: dlg('SECTOR_OF.water'),
    earth: dlg('SECTOR_OF.earth'),
    ice: 'Frostmarket',
    dark: 'Gloamside'
  };
  const WHO_WAS = {
    fire: dlg('WHO_WAS.fire'),
    air: 'a weathervane-mender',
    lightning: 'a bell-ringer',
    arcane: 'an under-librarian',
    water: 'a ferryman',
    earth: 'a quarryman',
    ice: dlg('WHO_WAS.ice'),
    dark: 'a lamplighter'
  };
  // the University Year (docs/world-design.md): what the hero knows; null when walking as a roster wizard
  const mg = api => api.magic && api.magic();
  const knowsSet = (api, set) => {
    const m = mg(api);
    return !m || set.every(g => m.glyphs.includes(g));
  };
  const knowsElem = (api, e) => {
    const m = mg(api);
    return !m || m.elems.includes(e);
  };

  const FOLK = {
    // Wrenford's own: they stay
    porter: { kind: 'local', title: 'The Head Porter', fighter: 'soldier' },
    bulldog: { kind: 'local', title: 'A Bulldog', sprite: 'sprites/halberdier.png', face: 'halberdier' },
    bulldog2: { kind: 'local', title: 'A Bulldog', sprite: 'sprites/halberdier.png', face: 'halberdier' },
    tutor: {
      kind: 'local',
      title: 'The Senior Tutor',
      name: 'Dr Penhallow',
      sprite: 'sprites/folk/tutor.png'
    },
    keeper: {
      kind: 'local',
      title: 'The Keeper of the Library',
      name: 'Mr Quill',
      sprite: 'sprites/folk/keeper.png'
    },
    chaplain: {
      kind: 'local',
      title: 'The University Chaplain',
      name: 'Canon Marrow',
      sprite: 'sprites/folk/chaplain.png'
    },
    dealer: {
      kind: 'local',
      title: 'A Licensed Dealer',
      name: 'Widow Coyle',
      sprite: 'sprites/folk/dealer.png'
    },
    // roster wizards who stay, and join you later on University quests (field trips)
    weizan: {
      kind: 'roster',
      fate: 'fieldTrip',
      title: 'The Master of the Schools',
      cast: ['weizan', 'durin', 'skadi']
    },
    fizzwick: {
      kind: 'roster',
      fate: 'fieldTrip',
      title: 'The Master of the Laboratory',
      cast: ['fizzwick', 'zakkit', 'cinder']
    },
    // roster wizards you meet here, and again later somewhere else
    aurelia: { kind: 'roster', fate: 'metLater', title: 'A Doctoral Student', cast: ['aurelia'] },
    ponder: { kind: 'roster', fate: 'metLater', title: 'A Sleeping Student', cast: ['ponder'] },
    // Wrenford's townsfolk, painted from the hero figures (look: a creator look; js/explore.js nudges it off
    // yours and sets _sprite / _face). Four men, four women. `lines`: what they say, in turn; `shop`, `heal`: extras.
    corin: {
      kind: 'local',
      title: 'A Student',
      name: 'Corin',
      look: {
        name: 'Corin',
        sex: 'm',
        age: 'young',
        fig: 'young_man_3',
        robe: 'Forest',
        trim: 'Gold',
        hair: 'Brown',
        skin: 'Fair',
        eyes: 'Green',
        elem: 'earth',
        staff: 'Ash',
        topper: 'hoop'
      },
      lines: dlg.list('FOLK.corin.lines')
    },
    isla: {
      kind: 'local',
      title: 'A Student',
      name: 'Isla',
      look: {
        name: 'Isla',
        sex: 'f',
        age: 'young',
        fig: 'young_woman_3',
        robe: 'Crimson',
        trim: 'Silver',
        hair: 'Black',
        skin: 'Brown',
        eyes: 'Amber',
        elem: 'fire',
        staff: 'Mahogany',
        topper: 'crescent'
      },
      lines: dlg.list('FOLK.isla.lines')
    },
    marigold: {
      kind: 'local',
      title: 'A Student',
      name: 'Marigold',
      look: {
        name: 'Marigold',
        sex: 'f',
        age: 'young',
        fig: 'young_woman_4',
        robe: 'Midnight',
        trim: 'Bone',
        hair: 'Blonde',
        skin: 'Pale',
        eyes: 'Blue',
        elem: 'water',
        staff: 'Silverwood',
        topper: 'crystal'
      },
      lines: dlg.list('FOLK.marigold.lines')
    },
    rook: {
      kind: 'local',
      title: 'A Duellist of the Schools',
      name: 'Rook',
      look: {
        name: 'Rook',
        sex: 'm',
        age: 'young',
        fig: 'young_man_4',
        robe: 'Black',
        trim: 'Scarlet',
        hair: 'Black',
        skin: 'Tan',
        eyes: 'Dark',
        elem: 'lightning',
        staff: 'Blackthorn',
        topper: 'crook'
      },
      lines: dlg.list('FOLK.rook.lines')
    },
    agathe: {
      kind: 'local',
      title: 'The Herbwife',
      name: 'Mother Agathe',
      heal: 15,
      healCost: Money.s(1), // a stoppered bottle of something green
      look: {
        name: 'Agathe',
        sex: 'f',
        age: 'old',
        fig: 'old_woman_3',
        robe: 'Forest',
        trim: 'Bone',
        hair: 'White',
        skin: 'Olive',
        eyes: 'Brown',
        elem: 'earth',
        staff: 'Oak',
        topper: 'crescent'
      },
      lines: dlg.list('FOLK.agathe.lines')
    },
    joss: {
      kind: 'local',
      title: 'A Gleaner, Back from the East',
      name: 'Joss Hale',
      look: {
        name: 'Joss',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_3',
        robe: 'Ash',
        trim: 'Copper',
        hair: 'Brown',
        skin: 'Natural',
        eyes: 'Grey',
        elem: 'water',
        staff: 'Driftwood',
        topper: ''
      },
      lines: dlg.list('FOLK.joss.lines')
    },
    wrexley: {
      kind: 'local',
      title: 'Fellow of Lantern College',
      name: 'Dr Wrexley',
      shop: 'glyphs',
      look: {
        name: 'Wrexley',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_6',
        robe: 'Rose',
        trim: 'Gold',
        hair: 'Auburn',
        skin: 'Fair',
        eyes: 'Hazel',
        elem: 'arcane',
        staff: 'Mahogany',
        topper: 'star'
      },
      lines: dlg.list('FOLK.wrexley.lines')
    },
    benedek: {
      kind: 'local',
      title: 'The Punt-Keeper',
      name: 'Old Benedek',
      look: {
        name: 'Benedek',
        sex: 'm',
        age: 'old',
        fig: 'old_man_3',
        robe: 'Ochre',
        trim: 'Gold',
        hair: 'White',
        skin: 'Tan',
        eyes: 'Blue',
        elem: 'water',
        staff: 'Oak',
        topper: ''
      },
      lines: dlg.list('FOLK.benedek.lines')
    },
    // Hollowmere's west bank, the boom town before Corvanthe (tools/mapgen/hollowmere.js places them)
    hm_factor: {
      kind: 'local',
      title: 'A Factor of House Ashcombe',
      name: 'Master Orme',
      sprite: 'sprites/folk/hm_factor.png',
      face: 'hm_factor'
    },
    hm_carter: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'An Ore Carter',
      name: 'Dunnock',
      sprite: 'sprites/folk/hm_carter.png',
      face: 'hm_carter',
      lines: dlg.list('FOLK.hm_carter.lines')
    },
    hm_pies: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'A Pie-Seller',
      name: 'Bessie Hesketh',
      sprite: 'sprites/folk/hm_pies.png',
      face: 'hm_pies',
      lines: dlg.list('FOLK.hm_pies.lines')
    },
    // traders from the north at Hollowmere's market: dwarves of the Anvilfells holds, Varg from Ulfvik
    // (Hollowmere's folk and the ostler are the user's art, cut by tools/cut_townsfolk.py)
    // (scale: drawn at that share of a person's height; dwarves stand as short as Durin, Varg a head taller)
    hm_smith: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'An Anvilmoot Smith',
      name: 'Torvi Anvilson',
      scale: 0.72,
      smith: true, // mends broken armour (api.mendChoices)
      sprite: 'sprites/folk/hm_smith.png',
      face: 'hm_smith',
      lines: dlg.list('FOLK.hm_smith.lines')
    },
    hm_tin: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'A Coldforge Factor',
      name: 'Grimma',
      scale: 0.7, // sitting on her strongbox
      sprite: 'sprites/folk/hm_tin.png',
      face: 'hm_tin',
      lines: dlg.list('FOLK.hm_tin.lines')
    },
    hm_furs: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'A Varg Furrier from Ulfvik',
      name: 'Gunnulf',
      sprite: 'sprites/folk/hm_furs.png',
      face: 'hm_furs',
      scale: 1.12,
      lines: dlg.list('FOLK.hm_furs.lines')
    },
    hm_fish: {
      kind: 'local',
      night: true, // at home after dark (js/hollowmere_houses.js)
      title: 'A Varg Fishwife from Ulfvik',
      name: 'Hrafna',
      sprite: 'sprites/folk/hm_fish.png',
      face: 'hm_fish',
      scale: 1.05,
      lines: dlg.list('FOLK.hm_fish.lines')
    },
    // Anvilmoot's folk, outside the Great Gate and at the King Badger pens (the user's art, cut by
    // tools/cut_townsfolk.py; names are old-tongue words from js/names.js: Ambare amber, Kopar copper, Rubi ruby,
    // Or gold, Khanvil anvil). The badger game itself is still to build (docs/badger-design.md).
    am_thane: {
      kind: 'local',
      title: 'The Thane of Anvilmoot',
      name: 'Or Khanvil',
      scale: 0.75,
      sprite: 'sprites/folk/am_thane.png',
      face: 'am_thane',
      lines: dlg.list('FOLK.am_thane.lines')
    },
    am_badgermaster: {
      kind: 'local',
      title: 'The Badgermaster',
      name: 'Ambare Ghrain',
      scale: 0.72,
      sprite: 'sprites/folk/am_badgermaster.png',
      face: 'am_badgermaster',
      lines: dlg.list('FOLK.am_badgermaster.lines')
    },
    am_groom: {
      kind: 'local',
      title: 'A Badger Groom',
      name: 'Kopar',
      scale: 0.72,
      sprite: 'sprites/folk/am_groom.png',
      face: 'am_groom',
      lines: dlg.list('FOLK.am_groom.lines')
    },
    am_rider: {
      kind: 'local',
      title: 'A Badger Rider',
      name: 'Rubi Zmuid',
      scale: 0.74,
      sprite: 'sprites/folk/am_rider.png',
      face: 'am_rider',
      lines: dlg.list('FOLK.am_rider.lines')
    },
    // the hold's runesmith at the forge by the ore market: teaches companions the hide and Earth magic, taken at
    // Anvilmoot (`teaches`, `teachAt`, read by townTalk → api.teachChoices; docs/companion-growth-design.md).
    // `ph`: the Delve crew's runesmith, white-haired (`crew`, js/crew_looks.js), stands in until his own art is at
    // the file js/placeholders.js names.
    am_runesmith: {
      kind: 'local',
      title: 'The Runesmith of Anvilmoot',
      name: 'Airkead Innal',
      ph: true,
      crew: { trade: 'runesmith', sex: 'm', skin: 'fair', hair: 'white' },
      smith: true,
      scale: 0.72,
      teaches: [{ kind: 'skin' }, { kind: 'elem', id: 'earth' }],
      teachAt: 'anvilmoot',
      lines: dlg.list('FOLK.am_runesmith.lines')
    },
    // Varg traders from Varg's Delve, the mining town below Anvilmoot (docs/world-design.md, "The wider world"):
    // they sell the hold its charcoal and buy its ore at the ore market. `ph`: still stand-ins (Gunnulf's and
    // Hrafna's sprites from Hollowmere) until their own art is at the file js/placeholders.js names.
    am_varg_ore: {
      kind: 'local',
      title: "A Varg Ore-Buyer from Varg's Delve",
      name: 'Bjarki',
      ph: true,
      sprite: 'sprites/folk/hm_furs.png',
      face: 'hm_furs',
      scale: 1.12,
      lines: dlg.list('FOLK.am_varg_ore.lines')
    },
    am_varg_coal: {
      kind: 'local',
      title: "A Varg Charcoal-Seller from Varg's Delve",
      name: 'Yrsa',
      ph: true,
      sprite: 'sprites/folk/hm_fish.png',
      face: 'hm_fish',
      scale: 1.05,
      lines: dlg.list('FOLK.am_varg_coal.lines')
    },
    // the ostler by the East Road: sells you a horse (api.buyHorse), which halves your time on the world map's roads
    ostler: {
      kind: 'local',
      title: 'The Ostler',
      name: 'Abel Coppin',
      sprite: 'sprites/folk/ostler.png',
      face: 'ostler'
    },
    // townsfolk who stand about by day and point the way (guide): the place you need next comes first;
    // asking leaves a gold trail to it (api.showWay). Not out at night (night: absent once it's dark).
    // Art from the user, cut by tools/cut_townsfolk.py (sprites/folk/guide_<name>.png, faces portraits/small/guide_<name>.jpg).
    guide_tull: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Carter',
      name: 'Tull',
      sprite: 'sprites/folk/guide_tull.png',
      face: 'guide_tull',
      hello: dlg('FOLK.guide_tull.hello')
    },
    guide_dilly: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Flower-Seller',
      name: 'Dilly Marsh',
      sprite: 'sprites/folk/guide_dilly.png',
      face: 'guide_dilly',
      hello: dlg('FOLK.guide_dilly.hello')
    },
    guide_nan: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Washerwoman',
      name: 'Nan Pottle',
      sprite: 'sprites/folk/guide_nan.png',
      face: 'guide_nan',
      scale: 1.2, // her laundry basket sits on her head
      hello: dlg('FOLK.guide_nan.hello')
    },
    guide_hob: {
      kind: 'local',
      guide: true,
      night: true,
      title: "A Lamplighter's Boy",
      name: 'Hob Ferris',
      sprite: 'sprites/folk/guide_hob.png',
      face: 'guide_hob',
      hello: dlg('FOLK.guide_hob.hello')
    },
    guide_sparrow: {
      kind: 'local',
      guide: true,
      night: true,
      title: "A Baker's Wife",
      name: 'Goody Sparrow',
      sprite: 'sprites/folk/guide_sparrow.png',
      face: 'guide_sparrow',
      hello: dlg('FOLK.guide_sparrow.hello')
    },
    guide_wat: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Road-Sweeper',
      name: 'Wat Hollis',
      sprite: 'sprites/folk/guide_wat.png',
      face: 'guide_wat',
      hello: dlg('FOLK.guide_wat.hello')
    },
    guide_kettle: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Goose-Girl',
      name: 'Moll Kettle',
      sprite: 'sprites/folk/guide_kettle.png',
      face: 'guide_kettle',
      hello: dlg('FOLK.guide_kettle.hello')
    },
    guide_ned: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Cowherd',
      name: 'Ned Pike',
      sprite: 'sprites/folk/guide_ned.png',
      face: 'guide_ned',
      hello: dlg('FOLK.guide_ned.hello')
    }
  };
  // what the townsfolk with `lines` say, in turn (quest 'folk' keeps each one's count)
  function townTalk(n, api) {
    const F = FOLK[n.role],
      st = api.quest('folk'),
      i = st[n.role] || 0;
    st[n.role] = (i + 1) % F.lines.length;
    api.save();
    const ch = [];
    if (F.heal)
      ch.push({
        label: dlg('townTalk.buy-a-herbal-tonic-hp', { heal: F.heal, healCost: Money.say(F.healCost) }),
        disabled: api.purse() < F.healCost || api.hp() >= api.maxHp(),
        fn: () => {
          api.addMoney(-F.healCost);
          api.heal(F.heal);
          api.save();
          api.toast(dlg('townTalk.bitter-then-warm-hp', { heal: F.heal }));
        }
      });
    if (F.heal && api.dressingChoice) {
      const d = api.dressingChoice(); // the herbwife rolls bandages too, for anyone with bodyguards
      if (d) ch.push(d);
    }
    if (F.shop)
      ch.push({ label: dlg('townTalk.look-at-her-staff-heads'), fn: () => topperShop(n, api, F.shop) });
    if (F.smith && api.mendChoices) ch.push(...api.mendChoices());
    if (F.teaches && api.teachChoices)
      ch.push(...api.teachChoices({ who: F.name, at: F.teachAt, teaches: F.teaches })); // companions' lessons
    if (n.role === 'hm_smith') {
      const mq = api.quest('mine');
      ch.unshift({
        label: dlg('townTalk.hm_smith.ask-about-the-holds', { either: mq.asked ? '' : '★ ' }),
        fn: () => durinLetter(n, api)
      });
    }
    if (n.role === 'agathe') {
      // herbs for the Laboratory bench's balance (a healing draught weighs one out with its spill)
      ch.push({ label: dlg('herbStall.buy-herbs-for-brewing'), fn: () => herbStall(n, api) });
      if (api.shelfChoice && !api.kid()) ch.push(api.shelfChoice('agathe', 'antidote', AGATHE_ANTIDOTE)); // cheap
      const fq = api.quest('forest');
      ch.unshift({
        label: dlg('townTalk.agathe.ask-about-the-wood-to', { either: fq.asked ? '' : '★ ' }),
        fn: () => westWood(n, api)
      });
    }
    api.dialog(title(n, api), F.lines[i], ch);
  }
  // Mother Agathe's herbs, by the bunch (HERB_PRICE pennies each)
  const HERB_PRICE = 4;
  const AGATHE_ANTIDOTE = 9; // pennies: an antidote for a poisoned wound
  function herbStall(n, api) {
    const ids = ['feverfew', 'mint', 'comfrey'];
    api.dialog(
      title(n, api),
      dlg('herbStall.herbs-for-brewing-now', { price: Money.say(HERB_PRICE) }),
      ids
        .map(h => ({
          label: dlg('herbStall.a-bunch-of-have', {
            herb: h,
            price: Money.short(HERB_PRICE),
            have: api.countItem('herb_' + h)
          }),
          disabled: api.purse() < HERB_PRICE,
          fn: () => {
            api.addMoney(-HERB_PRICE);
            api.addItem('herb_' + h, 1);
            api.save();
            api.toast(dlg('herbStall.a-bunch-of', { herb: h }));
            herbStall(n, api);
          }
        }))
        .concat({ label: dlg('herbStall.thats-all') })
    );
  }
  // ── asking the way: Wrenford's guides (FOLK guide:true). Each place: who or what the trail leads to (a
  // person's role, or a fixed room's door), and how a local would put it. The next place your quest
  // needs comes first, starred (nextPlace).
  const PLACES = [
    {
      id: 'tutor',
      who: 'tutor',
      ask: dlg('PLACES.tutor.ask'),
      name: "Founders' Quad",
      say: dlg('PLACES.tutor.say')
    },
    {
      id: 'library',
      who: 'keeper',
      ask: dlg('PLACES.library.ask'),
      name: 'The Remnant Library',
      say: dlg('PLACES.library.say')
    },
    {
      id: 'lab',
      who: 'fizzwick',
      ask: dlg('PLACES.lab.ask'),
      name: 'The Warded Laboratory',
      say: dlg('PLACES.lab.say')
    },
    {
      id: 'schools',
      who: 'weizan',
      ask: dlg('PLACES.schools.ask'),
      name: 'The Schools',
      say: dlg('PLACES.schools.say')
    },
    {
      id: 'market',
      who: 'dealer',
      ask: dlg('PLACES.market.ask'),
      name: 'The Covered Market',
      say: dlg('PLACES.market.say')
    },
    {
      id: 'stable',
      who: 'ostler',
      ask: dlg('PLACES.stable.ask'),
      name: "Coppin's Stables",
      say: dlg('PLACES.stable.say')
    },
    {
      id: 'smithy',
      door: 'h_smithy',
      ask: dlg('PLACES.smithy.ask'),
      name: "Nayle's Smithy",
      say: dlg('PLACES.smithy.say')
    },
    {
      id: 'inn',
      door: 'wrenInn',
      ask: dlg('PLACES.inn.ask'),
      name: "The Wren's Nest",
      say: dlg('PLACES.inn.say')
    }
  ];
  function nextPlace(api) {
    const s = q(api);
    if (!s.stage) return 'tutor';
    if (s.stage === 1) {
      const left = tasksLeft(api);
      return left.length ? left[0][0] : 'tutor';
    }
    return 'schools'; // after Matriculation: the lectures, in the Examination Schools
  }
  function placePos(P, api) {
    return P.door ? api.doorPos(P.door) : api.npcPos(P.who);
  }
  const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  function bearing(n, pos) {
    const dx = pos.x - n.x,
      dy = pos.y - n.y,
      d = Math.hypot(dx, dy) / 64;
    const dir = COMPASS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
    return d < 6
      ? dlg('bearing.just-there-of-here', { dir })
      : d < 18
        ? dlg('bearing.a-short-walk', { dir })
        : dlg('bearing.a-good-walk', { dir });
  }
  function guideTalk(n, api) {
    const F = FOLK[n.role],
      nx = nextPlace(api);
    // and, once you have rooms or have graduated, your rooms and the lecturers' (js/explore_colleges.js)
    const more = Colleges() ? Colleges().fellows(api) : [];
    const order = PLACES.slice()
      .sort((a, b) => (b.id === nx) - (a.id === nx))
      .concat(more.filter(P => P.door === 'myrooms'));
    if (more.length > 1)
      order.push({
        ask: dlg('guideTalk.where-are-the-lecturers-rooms'),
        list: more.filter(P => P.door !== 'myrooms')
      });
    const go = P => {
      const pos = placePos(P, api);
      if (!pos) {
        api.dialog(title(n, api), P.say, []);
        return;
      }
      api.showWay({ x: pos.x, y: pos.y, label: P.name });
      api.dialog(
        title(n, api),
        dlg('guideTalk.the-way-is-marked-in', { price: P.say, bearing: bearing(n, pos) }),
        []
      );
    };
    const ch = order.map(P => ({
      label: (P.id === nx ? '★ ' : '') + P.ask,
      fn: () => {
        if (P.list) {
          api.dialog(
            title(n, api),
            dlg('guideTalk.which-one-theyre-all-over'),
            P.list.map(Q => ({ label: Q.ask.replace(/^Where are /, '').replace(/\?$/, ''), fn: () => go(Q) }))
          );
          return;
        }
        const pos = placePos(P, api);
        if (!pos) {
          api.dialog(title(n, api), P.say, []);
          return;
        }
        api.showWay({ x: pos.x, y: pos.y, label: P.name });
        api.dialog(
          title(n, api),
          dlg('guideTalk.the-way-is-marked-in', { price: P.say, bearing: bearing(n, pos) }),
          []
        );
      }
    }));
    api.dialog(title(n, api), F.hello, ch);
  }

  // ── Mother Agathe's errand: the Moriquende (js/forest.js, opened from the world map by js/explore.js) ──
  // She buys her best herbs from Elfhome's healers; their last bundle came with Sylvara's letter asking for a
  // wizard. Offered once you've graduated (sat Finals, or the Year's own Finals): api.fullMagic().
  const FOREST_ENDS = {
    song: dlg('FOREST_ENDS.song'),
    endures: dlg('FOREST_ENDS.endures'),
    scarred: dlg('FOREST_ENDS.scarred'),
    fallen: 'Elfhome Falls'
  };
  // Torvi carries Durin's letter (docs/mine-design.md, "Where it sits in the world"): after Finals it puts
  // Stonedeep on the world map, up the mountain road from Copperhythe; the Delve opens from there.
  function durinLetter(n, api) {
    const mq = api.quest('mine'),
      say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    if (!api.fullMagic()) {
      say(dlg('durinLetter.the-holds-torvi-sets-down'));
      return;
    }
    if (!mq.asked) {
      say(dlg('durinLetter.torvi-wipes-his-hands-and'), [
        {
          label: dlg('durinLetter.ill-go'),
          fn: () => {
            mq.asked = true;
            api.reveal('copperhythe');
            api.reveal('stonedeep');
            api.reveal('anvilmoot');
            api.save();
            say(dlg('durinLetter.good-he-hands-it-over'));
            api.toast(dlg('durinLetter.stonedeep-is-on-your-map'));
          }
        },
        {
          label: dlg('durinLetter.not-yet'),
          fn: () => say(dlg('durinLetter.the-stones-waited-a-long'))
        }
      ]);
      return;
    }
    if (mq.best) {
      say(dlg('durinLetter.heard-from-stonedeep-torvi-doesnt', { best: mq.best }));
      return;
    }
    say(dlg('durinLetter.durins-waiting-on-you-at'));
  }
  function westWood(n, api) {
    const fq = api.quest('forest'),
      say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const yr = fq.S,
      F = window.ForestEngine;
    if (!api.fullMagic()) {
      say(dlg('westWood.theres-a-wood-out-past'));
      return;
    }
    if (!fq.asked) {
      say(dlg('westWood.agathe-takes-a-folded-letter'), [
        {
          label: dlg('westWood.ill-go'),
          fn: () => {
            fq.asked = true;
            api.reveal('moriquende');
            api.save();
            say(dlg('westWood.good-she-gives-you-the'));
            api.toast(dlg('westWood.the-moriquende-is-on-your'));
          }
        },
        { label: dlg('westWood.not-yet'), fn: () => say(dlg('westWood.itll-keep-a-little-while')) }
      ]);
      return;
    }
    if (fq.best) {
      const lines = {
        song: dlg('westWood.the-elves-sent-word-of'),
        endures: dlg('westWood.the-wood-still-stands-they'),
        scarred: dlg('westWood.i-heard-the-orcs-got'),
        fallen: dlg('westWood.elfhome-fell-agathe-goes-pale')
      };
      say(lines[fq.best] + (fq.best !== 'song' ? ' ' + dlg('westWood.the-moriquende-is-still-on') : ''));
      return;
    }
    if (yr && !yr.over && F)
      say(
        dlg('westWood.how-is-it-out-there', {
          turn: yr.turn,
          filter_length: yr.trees.filter(t => t.done).length
        })
      );
    else say(dlg('westWood.take-the-west-road-out'));
  }
  // staff toppers for sale (js/explore.js earnTopper fits them): Dr Wrexley's glyphs, Widow Coyle's curiosities
  const SHOPS = {
    glyphs: {
      pitch: dlg('SHOPS.glyphs.pitch'),
      items: [
        ['omega', Money.s(25)],
        ['psi', Money.s(25)],
        ['cross', Money.s(25)],
        ['star', Money.s(25)]
      ]
    },
    curios: {
      pitch: dlg('SHOPS.curios.pitch'),
      items: [
        ['wren', Money.s(30)],
        ['hourglass', Money.c(2)],
        ['hand', Money.c(2)],
        ['key', Money.s(50)]
      ]
    }
  };
  function topperShop(n, api, id) {
    const S = SHOPS[id];
    api.dialog(
      title(n, api),
      dlg('topperShop.you-have', { pitch: S.pitch, purse: Money.say(api.purse()) }),
      S.items
        .map(([t, price]) => {
          const have = api.hasTopper(t);
          return {
            label: api.topperName(t) + (have ? ' ' + dlg('topperShop.yours') : ' (' + Money.say(price) + ')'),
            disabled: have || api.purse() < price,
            fn: () => {
              api.addMoney(-price);
              api.save();
              api.earnTopper(t, dlg('topperShop.wrapped-in-brown-paper-and'));
            }
          };
        })
        .concat([{ label: dlg('topperShop.not-today') }])
    );
  }

  // who plays a role, given the wizard you are
  function castOf(role, api) {
    const F = FOLK[role];
    if (!F || !F.cast) return null;
    return F.cast.find(k => k !== api.wizKey() && api.chars[k]) || F.cast[0];
  }
  function nameOf(role, api) {
    const F = FOLK[role];
    if (F && F.name) return F.name;
    const k = castOf(role, api);
    return k ? cap(api.chars[k].name) : '';
  }
  // a 'metLater' wizard isn't here if you're playing them
  function absent(n, api) {
    const F = FOLK[n.role];
    if (!F && Elf() && Elf().knows(n.role)) return Elf().absent(n, api);
    if (F && window.ExploreBadgers && ExploreBadgers.away(n, api)) return true; // the Thane: at his gate or in his hall
    if (F && F.night && api.night() && !api.interior()) return true;
    // the Master away on the field trip, or Wil / Nell once they've joined you
    if (Year() && Year().away && Year().away(n, api)) return true;
    return !!(F && F.fate === 'metLater' && F.cast.includes(api.wizKey()));
  }
  // did you meet this roster wizard at the University? (for later meetings: "we met at uni")
  function metAtUni(key, api) {
    return !!api.quest('met')[key];
  }
  const PH = () =>
    window.Placeholders || {
      probe: async () => {},
      real: () => null,
      realFace: () => null,
      standing: () => false
    };
  const Year = () => window.ExploreYear || null; // the University Year's own people (js/explore_year.js)
  // Elfhome's people (js/explore_elfhome.js) and Gilden's (js/explore_gilden.js): whichever knows the role
  const Elf = () => {
    const xs = [
      ...(window.TownHouses ? TownHouses.all : []), // the towns' houses (first: Anvilmoot's worm is in the badgers' bucket)
      window.ExploreElfhome,
      window.ExploreGilden,
      window.ExploreRoad,
      window.ExploreBadgers,
      window.ExplorePit, // the Xangar pit's people (js/explore_pit.js)
      window.ExploreTravellers, // people from the Mainland (before the lecturers, whose errands take any 'dq:' thing)
      window.ExploreColleges, // the lecturers in their rooms, once you've graduated
      window.ClemencyQuest, // The Slow Way: Hester Ashby, Clemency's Echo, Mrs Ottery's
      window.SylvaraQuest, // Galewood and Briar: the felling camp, Hrothna, Old Skrit, Ysbail
      window.DurinQuest, // The Ledger of Grudges: Dagna Tolvar, Kael Ironvein, a loose stonewake
      window.ExploreWood // the walkable Moriquende: Seers, hamlet elves, Varg
    ].filter(Boolean);
    return {
      knows: r => xs.some(x => x.knows(r)),
      of: r => xs.find(x => x.knows(r)),
      absent: (n, a) => Elf().of(n.role).absent(n, a),
      title: (n, a) => Elf().of(n.role).title(n, a),
      sprite: (n, a) => Elf().of(n.role).sprite(n, a),
      face: (n, a) => Elf().of(n.role).face(n, a),
      talk: (n, a) => Elf().of(n.role).talk(n, a),
      inspect: (o, a) => xs.some(x => x.inspect && x.inspect(o, a)),
      placeholder: n => {
        const x = Elf().of(n.role);
        return !!(x && x.placeholder && x.placeholder(n));
      }
    };
  };
  // every scholar's title carries their college (js/explore_colleges.js): "The Keeper of the Library (Mr Quill, Orrin)"
  const Colleges = () => window.ExploreColleges || null;
  function title(n, api) {
    const t = title0(n, api),
      C = Colleges();
    return C && !C.knows(n.role) ? C.withCollege(t, n.role, api) : t;
  }
  function title0(n, api) {
    const F = FOLK[n.role];
    if (!F) return Elf() && Elf().knows(n.role) ? Elf().title(n, api) : Year() ? Year().title(n, api) : null;
    const nm = nameOf(n.role, api);
    return nm ? F.title + ' (' + nm + ')' : F.title;
  }
  function sprite(n, api) {
    const F = FOLK[n.role];
    if (!F)
      return Elf() && Elf().knows(n.role) ? Elf().sprite(n, api) : Year() ? Year().sprite(n, api) : null;
    if (F.look) return F._sprite || null;
    if (F.ph) return PH().real(n.role) || F._sprite || F.sprite;
    if (F.sprite) return F.sprite;
    if (F.fighter) return (api.fighters[F.fighter] || {}).sprite || null;
    const k = castOf(n.role, api),
      c = k && api.chars[k];
    return c && c.sprite && !/mage-/.test(c.sprite) ? c.sprite : null;
  }
  // their face in the dialog box: portraits/small/<key>.jpg (a fighter's or roster wizard's thumbnail;
  // the dons' are cropped from their sprites by tools/make_folk_sprites.py, FACES)
  function face(n, api) {
    const F = FOLK[n.role];
    if (!F)
      return Elf() && Elf().knows(n.role)
        ? Elf().face(n, api)
        : Year() && Year().face
          ? Year().face(n, api)
          : null;
    if (F.look) return F._face || null;
    if (F.ph && PH().realFace(n.role)) return PH().realFace(n.role);
    if (F.crew) return F._face || null;
    const k = F.face || F.fighter || (F.cast ? castOf(n.role, api) : n.role);
    return k ? 'portraits/small/' + k + '.jpg' : null;
  }
  function knows(role) {
    return !!FOLK[role] || !!(Elf() && Elf().knows(role)) || !!(Year() && Year().knows(role));
  }

  // ── the Matriculation quest's state (saved by explore.js under quests.wren) ──
  function q(api) {
    return api.quest('wren');
  }
  function libBooks(api) {
    return api.booksRead().filter(id => /^W/.test(id)).length;
  }
  // the Library counts once you have your reader's ticket and have passed your element's primer
  function taskDone(k, api) {
    const s = q(api),
      h = mg(api) && api.homeElem();
    return k === 'library' ? !!s.library && (!h || knowsSet(api, api.glyphSets[h])) : !!s[k];
  }
  function tasksLeft(api) {
    return MATRIC.tasks.filter(([k]) => !taskDone(k, api));
  }
  // the Year's own state (quests.year): primers passed, practical casts, lectures heard
  function year(api) {
    const y = api.quest('year');
    y.primers = y.primers || {};
    y.prac = y.prac || {};
    y.lect = y.lect || {};
    return y;
  }
  const PRIMER_PRIZE = Money.s(5); // the Keeper's book prize, the first time each primer is passed
  const PRAC_CASTS = 3; // successful casts at the dummy to pass a practical
  const PRAC_SPILL = 2; // Fizzwick's leftovers, the first time
  // a line for the inventory: where you are with it
  function journal(api) {
    const s = q(api),
      out = [];
    if (!s.stage) out.push(dlg('journal.matriculation-see-the-senior-tutor'));
    else if (s.stage === 1) {
      const left = tasksLeft(api);
      out.push(
        left.length
          ? 'Matriculation: ' +
              left
                .map(
                  t =>
                    t[1] +
                    (t[0] === 'library'
                      ? ' (' +
                        (s.library
                          ? dlg('journal.pass-the-keepers-primer-test')
                          : Math.min(libBooks(api), MATRIC.booksNeeded) +
                            ' of ' +
                            MATRIC.booksNeeded +
                            ' books') +
                        ')'
                      : t[0] === 'lab' && mg(api) && !knowsElem(api, api.homeElem())
                        ? ' ' +
                          dlg('journal.practical-of-casts', {
                            prac: Math.min(year(api).prac[api.homeElem()] || 0, PRAC_CASTS),
                            PRAC_CASTS
                          })
                        : '')
                )
                .join('; ') +
              '.'
          : dlg('journal.matriculation-everything-done-go')
      );
    } else
      out.push(
        s.finals
          ? dlg('journal.graduated-from-the-university-of')
          : dlg('journal.matriculated-at-the-university-of')
      );
    if (s.satchel && !s.satchelDone) out.push(dlg('journal.ponders-satchel-take-it-back'));
    const yj = Year() && s.stage >= 2 ? Year().journal(api) : '';
    if (yj) out.push(yj);
    const fq = api.quest('forest');
    if (fq.best)
      out.push(
        dlg('journal.the-moriquende', {
          forest_ends: FOREST_ENDS[fq.best],
          either: fq.sylvara
            ? dlg('journal.sylvara-travels-with-you')
            : dlg('journal.you-could-try-another-year')
        })
      );
    else if (fq.S && !fq.S.over)
      out.push(
        dlg('journal.the-moriquende-week-of-24', {
          turn: fq.S.turn,
          filter_length: fq.S.trees.filter(t => t.done).length
        })
      );
    else if (fq.asked) out.push(dlg('journal.the-moriquende-take-mother-agathes'));
    const cj = Colleges() && s.stage >= 1 ? Colleges().journal(api) : '';
    if (cj) out.push(cj);
    const gj = window.ExploreGilden ? window.ExploreGilden.journal(api) : '';
    if (gj) out.push(gj);
    const bj = window.ExploreBadgers ? window.ExploreBadgers.journal(api) : '';
    if (bj) out.push(bj);
    const hj = window.TownHouses ? TownHouses.journal(api) : '';
    if (hj) out.push(hj);
    const kj = window.ClemencyQuest ? window.ClemencyQuest.journal(api) : '';
    if (kj) out.push(kj);
    const sj = window.SylvaraQuest ? window.SylvaraQuest.journal(api) : '';
    if (sj) out.push(sj);
    const dj = window.DurinQuest ? window.DurinQuest.journal(api) : '';
    if (dj) out.push(dj);
    return out.join('\n');
  }

  // ── what they say ──
  const HM_SPILL_PRICE = Money.s(5),
    HM_POTION = Money.s(13); // Hollowmere's factor pays better than Widow Coyle and charges more
  const HORSE_PRICE = Money.c(2),
    STABLE_FEE_SAY = 6; // pennies: STABLE_FEE in js/explore.js
  function talk(n, api) {
    const s = q(api),
      me = api.wizName(),
      say = (_, x, ch) => api.dialog(title(n, api), x, ch || []);
    const nm = r => nameOf(r, api),
      F_ = FOLK[n.role],
      home0 = () => mg(api) && api.homeElem();
    if (Colleges()) Colleges().meet(n, api); // the first time: a word about their college and yours
    if (window.TownHouses && TownHouses.interrupts(n, api)) return; // a house's story comes into their talk
    if (!F_) {
      if (Elf() && Elf().knows(n.role)) Elf().talk(n, api);
      else if (Year()) Year().talk(n, api);
      return;
    }
    if (F_ && F_.kind === 'roster') {
      const k = castOf(n.role, api),
        met = api.quest('met');
      if (k && !met[k]) {
        met[k] = true;
        api.save();
      }
    }
    // Anvilmoot's badger folk (false: not in the badger game yet, so their own lines)
    if (
      window.ExploreBadgers &&
      window.ExploreBadgers.talks(n.role) &&
      window.ExploreBadgers.talk(n, api) !== false
    )
      return;
    if (F_ && F_.lines) {
      townTalk(n, api);
      return;
    }
    if (F_ && F_.guide) {
      guideTalk(n, api);
      return;
    }
    switch (n.role) {
      case 'porter': {
        const where = [
          {
            label: dlg('talk.porter.where-is-the-library'),
            fn: () => say(0, dlg('talk.porter.the-remnant-up-cornmart-to'), dirs())
          },
          {
            label: dlg('talk.porter.where-are-the-schools'),
            fn: () => say(0, dlg('talk.porter.west-along-merrow-street-then'), dirs())
          },
          {
            label: dlg('talk.porter.where-is-the-laboratory'),
            fn: () => say(0, dlg('talk.porter.in-the-parks-top-of'), dirs())
          },
          {
            label: dlg('talk.porter.where-can-i-sleep'),
            fn: () => say(0, dlg('talk.porter.the-wrens-nest-on-gorse'), dirs())
          }
        ];
        function dirs() {
          return where;
        }
        if (!s.stage) say(0, dlg('talk.porter.a-broad-old-man-in', { nm: nm('tutor') }), where);
        else if (s.stage === 1) {
          const left = tasksLeft(api);
          say(
            0,
            dlg('talk.porter.getting-on-all-right-he', {
              me,
              either: left.length
                ? dlg('talk.porter.youve-still-to-see-to', {
                    left: left
                      .map(t =>
                        t[0] === 'schools'
                          ? 'the Schools'
                          : t[0] === 'library'
                            ? 'the Library'
                            : 'the Laboratory'
                      )
                      .join(', ')
                  })
                : dlg('talk.porter.thats-the-lot-is-it')
            }),
            where
          );
        } else say(0, dlg('talk.porter.morning-the-porter-almost-smiles', { me }), where);
        return;
      }

      case 'hm_factor': {
        const n0 = api.spillTotal(),
          P = HM_SPILL_PRICE;
        say(0, dlg('talk.hm_factor.a-sharp-man-in-a', { price: Money.say(P) }), [
          {
            label: dlg('talk.hm_factor.sell-your-spill', {
              n0,
              price: Money.short(P),
              n02: Money.say(n0 * P)
            }),
            disabled: n0 < 1,
            fn: () => {
              const g = api.sellSpill(P);
              api.save();
              api.toast(dlg('talk.hm_factor.orme-writes-it-in-the', { g: Money.say(g) }));
            }
          },
          ...shelf(api, 'orme', [
            ['potion', HM_POTION, dlg('talk.hm_factor.a-potion-gilden-made-the')],
            ['remedy', HM_REMEDY, dlg('talk.hm_factor.a-remedy-in-a-squat')]
          ]),
          { label: dlg('talk.hm_factor.not-today') }
        ]);
        return;
      }

      case 'ostler': {
        const H = api.horse(),
          price = HORSE_PRICE;
        if (H) say(0, dlg('talk.ostler.doing-all-right-by-you', { h: H.name }));
        else
          say(
            0,
            dlg('talk.ostler.a-wiry-man-in-a', {
              price: Money.say(price),
              STABLE_FEE_SAY: Money.say(STABLE_FEE_SAY)
            }),
            [
              {
                label: dlg('talk.ostler.buy-bramble', { price: Money.say(price) }),
                disabled: api.purse() < price,
                fn: () => {
                  api.addMoney(-price);
                  api.buyHorse({ name: 'Bramble' });
                  api.save();
                  api.toast(dlg('talk.ostler.bramble-is-yours-your-journeys'));
                }
              },
              {
                label:
                  api.purse() < price ? dlg('talk.ostler.not-enough-money') : dlg('talk.ostler.not-today')
              }
            ]
          );
        return;
      }

      case 'bulldog':
        say(0, dlg('talk.bulldog.one-of-the-proctors-constables'));
        return;
      case 'bulldog2':
        say(0, dlg('talk.bulldog2.welcome-to-wrenford-the-bulldog'));
        return;

      case 'tutor': {
        const D = nm('tutor');
        // Like telling Gorion you're ready to leave Candlekeep: sit Finals now and skip the Year. You graduate
        // knowing everything a graduate does, but miss what the Year pays (docs/world-design.md). Until the
        // exam exists (build step 4) it's taken on the Tutor's word.
        function sitFinals() {
          const m = mg(api);
          if (!m || m.grad) return null;
          return {
            label: dlg('talk.tutor.sit-finals-now'),
            fn: () =>
              say(0, dlg('talk.tutor.youve-the-look-of-someone', { D }), [
                {
                  label: dlg('talk.tutor.sit-finals'),
                  fn: () =>
                    !s.college && Colleges()
                      ? Colleges().choose(api, title(n, api), () => pickElectives([]))
                      : pickElectives([])
                },
                { label: dlg('talk.tutor.on-reflection-ill-stay') }
              ])
          };
        }
        function pickElectives(chosen) {
          const home = api.homeElem(),
            ban = api.barred(),
            left = api.elems.filter(e => e !== home && e !== ban && !chosen.includes(e));
          if (chosen.length >= 3) {
            graduateNow(chosen);
            return;
          }
          say(
            0,
            (chosen.length
              ? '"' + chosen.map(up).join(', ') + '. And?"'
              : dlg('talk.tutor.the-papers-are-long-and', { D, Home: up(home), Ban: up(ban) })) +
              ' (' +
              (3 - chosen.length) +
              ' to choose)',
            left.map(e => ({ label: up(e), fn: () => pickElectives(chosen.concat(e)) }))
          );
        }
        function graduateNow(els) {
          api.graduate(els);
          s.stage = 2;
          s.finals = true;
          s.library = s.lab = s.schools = s.spar1 = true;
          api.save();
          api.toast(
            dlg('talk.tutor.graduated-you-know-every-glyph', {
              concat: [api.homeElem()].concat(els).map(up).join(', ')
            })
          );
          say(0, dlg('talk.tutor.then-by-the-authority-of', { me }));
        }
        if (!s.stage) {
          say(
            0,
            dlg('talk.tutor.small-and-grey-and-very', { D }),
            [
              {
                label: dlg('talk.tutor.matriculate'),
                fn: () =>
                  !s.college && Colleges() ? Colleges().choose(api, title(n, api), matric) : matric()
              },
              sitFinals(),
              { label: dlg('talk.tutor.not-yet') }
            ].filter(Boolean)
          );
          function matric() {
            s.stage = 1;
            api.save();
            say(0, dlg('talk.tutor.good-writes-your-name-in', { D }));
            api.toast(dlg('talk.tutor.matriculation-begun-the-library-the'));
          }
          return;
        }
        // a save from before colleges: she asks, then carries on as before
        if (!s.college && Colleges()) {
          Colleges().choose(api, title(n, api), () => talk(n, api));
          return;
        }
        if (s.stage === 1) {
          const left = tasksLeft(api);
          if (left.length) {
            say(
              0,
              dlg('talk.tutor.still-to-do-back-to', { left: left.map(t => t[1]).join('; ') }),
              [sitFinals(), { label: dlg('talk.tutor.thank-you') }].filter(Boolean)
            );
            return;
          }
          say(0, dlg('talk.tutor.reads-the-card-back-each', { D, me }), [
            {
              label: dlg('talk.tutor.take-your-gown'),
              fn: () => {
                s.stage = 2;
                api.addMoney(MATRIC.reward.purse);
                api.addPotions(MATRIC.reward.potions);
                api.save();
                api.toast(
                  dlg('talk.tutor.matriculated-and-potions', {
                    purse: Money.say(MATRIC.reward.purse),
                    potions: MATRIC.reward.potions
                  })
                );
                setTimeout(
                  () => api.earnTopper('lantern', dlg('talk.tutor.the-senior-tutor-adds-something')),
                  1800
                );
                say(0, dlg('talk.tutor.the-east-road-goes-to'));
              }
            }
          ]);
          return;
        }
        const yt = Year() && mg(api) && !mg(api).grad ? Year()._Y(api).term : 0;
        if (yt >= 1 && yt <= 3) {
          const left = Year().termNeeds(api),
            names = ['', 'Michaelmas', 'Hilary', 'Trinity'];
          say(
            0,
            dlg('talk.tutor.marks-a-place-in-the', {
              me,
              D,
              names: names[yt],
              either: left.length
                ? 'Before ' + (yt === 3 ? 'Finals' : 'Collections') + ': ' + left.join('; ') + '.'
                : dlg('talk.tutor.youre-ready-for-professor-thorley', {
                    finals: yt === 3 ? 'Finals' : 'Collections'
                  }),
              either2: Year().tutorialDue(api) ? ' ' + dlg('talk.tutor.and-ill-see-you-and') : ''
            }),
            [sitFinals(), { label: dlg('talk.tutor.thank-you') }].filter(Boolean)
          );
          return;
        }
        say(0, dlg('talk.tutor.marks-a-place-in-the-2', { me, D }), [
          {
            label: dlg('talk.tutor.ask-about-corvanthe'),
            fn: () => say(0, dlg('talk.tutor.it-was-the-greatest-university'))
          },
          {
            label: dlg('talk.tutor.ask-about-the-statutes'),
            fn: () => say(0, dlg('talk.tutor.five-rules-and-a-sixth'))
          }
        ]);
        return;
      }

      case 'weizan': {
        const M = nm('weizan'),
          mk = castOf('weizan', api);
        if (!s.stage) {
          say(0, dlg('talk.weizan.is-drilling-three-students-on', { M }));
          return;
        }
        const sparHobbes = {
          label: s.spar1
            ? dlg('talk.weizan.spar-with-bulldog-hobbes-again')
            : dlg('talk.weizan.spar-with-bulldog-hobbes'),
          fn: () =>
            api.spar({
              foes: [{ key: 'soldier', level: 0, name: 'Bulldog Hobbes', bare: true }],
              text: {
                winTitle: 'A Clean Bout',
                win: dlg('talk.weizan.hobbes-picks-himself-up-and'),
                loseTitle: 'Down in the Chalk',
                lose: dlg('talk.weizan.hobbes-helps-you-up-again')
              },
              onWin: () => {
                if (!s.spar1) {
                  s.spar1 = true;
                  api.save();
                  api.toast(dlg('talk.weizan.the-master-nods-now-a'));
                }
              }
            })
        };
        // the Master holds back with a new student: the inner ring only, a strike and a ward, both in the
        // student's barred element, so the ward is the opposite of what the student strikes with (the lesson)
        // (his own bans win: Weizan can't cast Dark, so against an Arcane student he takes the next element he can)
        const m = mg(api),
          bar = api.barred(),
          banned = (api.chars[mk] || {}).forbidden || [],
          wardEl = [
            bar,
            api.homeElem(),
            'fire',
            'air',
            'lightning',
            'arcane',
            'water',
            'earth',
            'ice',
            'dark'
          ].find(e => e && !banned.includes(e)),
          wardName = wardEl ? wardEl[0].toUpperCase() + wardEl.slice(1) : '',
          onBar = wardEl === bar,
          holdBack =
            m && !m.grad
              ? {
                  elems: [wardEl],
                  cats: ['damage', 'protect'],
                  rings: 1,
                  glyphs: api.glyphs.map((_, i) => i),
                  skin: false
                }
              : null;
        const duelMaster = {
          label: s.schools ? dlg('talk.weizan.duel-the-master-again') : dlg('talk.weizan.duel-the-master'),
          fn: () =>
            api.spar({
              foes: [
                holdBack ? { key: mk, wizard: true, known: holdBack, hp: 36 } : { key: mk, wizard: true }
              ],
              text: {
                winTitle: 'Bout to You',
                win: dlg('talk.weizan.lowers-the-guard-good-you', { M }),
                loseTitle: 'Not Yet',
                lose: dlg('talk.weizan.again-when-youre-ready-says', { M })
              },
              onWin: () => {
                if (!s.schools) {
                  s.schools = true;
                  api.save();
                  api.toast(dlg('talk.weizan.the-schools-passed'));
                }
              }
            })
        };
        if (!s.spar1) {
          say(0, dlg('talk.weizan.looks-you-over-most-wizards', { M }), [
            sparHobbes,
            { label: dlg('talk.weizan.not-now') }
          ]);
          return;
        }
        if (!s.schools && m && !m.cats.length) {
          say(0, dlg('talk.weizan.good-now-go-and-learn', { M }), [
            sparHobbes,
            { label: dlg('talk.weizan.not-now') }
          ]);
          return;
        }
        if (!s.schools) {
          say(
            0,
            dlg('talk.weizan.now-me-steps-into-the', {
              M,
              either: holdBack
                ? ' ' +
                  dlg('talk.weizan.ill-hold-back-to-the', {
                    either: onBar
                      ? dlg('talk.weizan.and-my-ward-will-be', { wardName })
                      : dlg('talk.weizan.your-barred-element-is-barred', { wardName })
                  })
                : ''
            }),
            [duelMaster, sparHobbes, { label: dlg('talk.weizan.not-now') }]
          );
          return;
        }
        if (Year() && Year().skinDue(api)) {
          const Yr = year(api),
            did = Yr.prac.skin || 0;
          const skin = {
            label: dlg('talk.weizan.steelhide-at-the-dummy-of', { did, PRAC_CASTS }),
            fn: async () => {
              const ok = await api.practise({
                cat: 'protect',
                elem: 'earth',
                theme: 'stoneskin',
                tier: 3, // a skin's ritual is 4 pairs (SKIN_MG_TIER)
                name: 'Steelhide'
              });
              const n = (Yr.prac.skin || 0) + (ok ? 1 : 0);
              Yr.prac.skin = n;
              if (n >= PRAC_CASTS) {
                api.learn({ skin: true });
                api.save();
                api.toast(dlg('talk.weizan.you-can-cast-steelhide'));
                say(0, dlg('talk.weizan.good-raps-your-sleeve-with', { M }));
                return;
              }
              api.save();
              say(
                0,
                ok
                  ? dlg('talk.weizan.your-skin-greys-and-hardens', { n, PRAC_CASTS })
                  : dlg('talk.weizan.it-flickers-and-is-gone'),
                [skin_(), { label: dlg('talk.weizan.enough-for-now') }]
              );
            }
          };
          const skin_ = () => {
            const d = Yr.prac.skin || 0;
            return Object.assign({}, skin, {
              label: dlg('talk.weizan.steelhide-at-the-dummy-of-2', { d, PRAC_CASTS })
            });
          };
          say(0, dlg('talk.weizan.hilary-term-walls-sets-a', { M }), [
            skin,
            duelMaster,
            sparHobbes,
            { label: dlg('talk.weizan.not-now') }
          ]);
          return;
        }
        if (Year() && Year().tripTalk && Year().tripTalk(api, M)) return;
        say(
          0,
          dlg('talk.weizan.doesnt-stop-the-drill-the', {
            me,
            M,
            either: s.stage >= 2 ? '\n\n' + dlg('talk.weizan.and-keep-yourself-sharp-when') : ''
          }),
          [duelMaster, sparHobbes]
            .concat(api.teachChoices ? api.teachChoices({ rings: true, who: M }) : []) // companions' lessons
            .concat([{ label: dlg('talk.weizan.not-now') }])
        );
        return;
      }

      case 'keeper': {
        const K = nm('keeper'),
          read = libBooks(api);
        // the primers (js/explore_study.js): study a set's four glyphs, then the Keeper's flash-card test
        const Y = year(api),
          primerName = id => (id === 'dispel' ? 'Dispel' : up(id));
        async function sitPrimer(id) {
          const r = await api.primer(id);
          if (!r || !r.passed) {
            api.save();
            return;
          }
          const set = api.glyphSets[id],
            fresh = !Y.primers[id];
          api.learn({ glyphs: set });
          Y.primers[id] = true;
          if (fresh) api.addMoney(PRIMER_PRIZE);
          api.save();
          api.toast(
            dlg('talk.keeper.learnt-the-glyphs-of', {
              primerName: primerName(id),
              set: set.map(i => api.glyphs[i]).join(' '),
              either: fresh
                ? ' ' + dlg('talk.keeper.book-prize', { PRIMER_PRIZE: Money.say(PRIMER_PRIZE) })
                : ''
            })
          );
        }
        const studyBtn = id => ({
          label: dlg('talk.keeper.study-the-primer-of', { primerName: primerName(id) }),
          fn: () => sitPrimer(id)
        });
        function givePrimer() {
          const home = api.homeElem(),
            set = home && api.glyphSets[home];
          if (!mg(api) || !set || knowsSet(api, set)) {
            api.toast(dlg('talk.keeper.the-library-done'));
            return;
          }
          say(0, dlg('talk.keeper.and-this-slides-a-thin', { K, Home: up(home) }), [
            studyBtn(home),
            { label: dlg('talk.keeper.later') }
          ]);
        }
        // after Matriculation: read ahead. Every primer but your barred element's (and Dispel's)
        function readAhead() {
          const ban = api.barred(),
            ids = api.elems
              .filter(e => e !== ban)
              .concat('dispel')
              .filter(id => !knowsSet(api, api.glyphSets[id]));
          return ids.map(studyBtn);
        }
        if (!s.stage) {
          say(0, dlg('talk.keeper.stands-on-the-library-steps', { K }));
          return;
        }
        if (!s.library) {
          if (read >= MATRIC.booksNeeded) {
            say(0, dlg('talk.keeper.you-read-them-looks-almost', { K }), [
              {
                label: dlg('talk.keeper.take-your-readers-ticket'),
                fn: () => {
                  s.library = true;
                  api.save();
                  givePrimer();
                }
              }
            ]);
          } else
            say(
              0,
              dlg('talk.keeper.inside-through-the-doors-behind', {
                booksNeeded: MATRIC.booksNeeded,
                either: read
                  ? dlg('talk.keeper.checks-a-slip-youve-read', { K, read })
                  : dlg('talk.keeper.no-candles-no-reading-aloud')
              })
            );
          return;
        }
        if (home0() && !knowsSet(api, api.glyphSets[home0()])) {
          givePrimer();
          return;
        }
        if (read >= 7 && !api.hasTopper('orrery')) {
          say(0, dlg('talk.keeper.all-seven-looks-at-you', { K }), [
            {
              label: dlg('talk.keeper.take-it'),
              fn: () => api.earnTopper('orrery', dlg('talk.keeper.its-rings-turn-on-their'))
            }
          ]);
          return;
        }
        const ahead = mg(api) ? readAhead() : [],
          beat = Year() && Year().keeperBeat(api, K);
        if (beat) {
          say(0, dlg('talk.keeper.has-been-waiting-for-you', { me, K }), [beat]);
          return;
        }
        say(
          0,
          dlg('talk.keeper.unlocks-a-door-for-someone', {
            me,
            K,
            either: ahead.length ? '\n\n' + dlg('talk.keeper.reading-ahead-the-primers-are') : ''
          }),
          ahead.length ? ahead.concat({ label: dlg('talk.keeper.not-now') }) : []
        );
        return;
      }

      case 'fizzwick': {
        const F = nm('fizzwick');
        if (!s.stage) {
          say(0, dlg('talk.fizzwick.is-sitting-on-an-upturned', { F }));
          return;
        }
        // the bench (js/explore_lab.js): once his samples are in, you brew your own; it replaced his old
        // "two spill for a potion". A brew gone wrong is a muddle, which he unweaves back into its spill.
        const benchOpen = !!(Year() && Year().samplesStage(api) === 'done' && window.ExploreLab),
          fk = castOf('fizzwick', api),
          fface = fk ? 'portraits/small/' + fk + '.jpg' : '';
        const SP = api.spillNames ? api.spillNames() : {};
        // a healing draught weighs out a bunch of its herb with the spill (js/explore_lab.js HERBS)
        const HERB_OF = {
          fire: 'feverfew',
          lightning: 'feverfew',
          air: 'mint',
          ice: 'mint',
          arcane: 'comfrey',
          dark: 'comfrey'
        };
        function bench() {
          const wq = api.quest('wren');
          if (!wq.herbGift) {
            wq.herbGift = 1;
            for (const h of ['feverfew', 'mint', 'comfrey']) api.addItem('herb_' + h, 2);
            api.save();
            api.toast(dlg('talk.fizzwick.gives-you-two-bunches', { F }));
          }
          const have = Object.keys(SP).filter(e => api.spillOf(e) >= LAB_BREW);
          if (!have.length) {
            say(0, dlg('talk.fizzwick.two-pieces-of-one-kind', { F }));
            return;
          }
          say(
            0,
            dlg('talk.fizzwick.which-spill-shall-we-brew', { F }),
            have
              .map(e => ({
                label: SP[e][0] + ' (' + api.spillOf(e) + ')',
                fn: () => recipeFor(e)
              }))
              .concat({ label: dlg('talk.fizzwick.not-now') })
          );
        }
        // heal or elixir: what the spill becomes (docs/potions-design.md, "What each spill brews")
        function recipeFor(e) {
          const elx = api.elixirFor && api.elixirFor(e),
            herb = HERB_OF[e],
            noHerb = herb && api.countItem('herb_' + herb) < 1,
            heal =
              e === 'water' || e === 'earth'
                ? dlg('talk.fizzwick.a-remedy')
                : noHerb
                  ? dlg('talk.fizzwick.a-healing-draught-needs', { herb })
                  : dlg('talk.fizzwick.a-healing-draught');
          if (!elx && !noHerb) return brewWith(e);
          if (!elx)
            return say(0, dlg('talk.fizzwick.a-healing-draught-wants', { herb, F }), [
              { label: dlg('talk.fizzwick.back'), fn: bench }
            ]);
          say(
            0,
            dlg('talk.fizzwick.healing-or-the-elixir', {
              Sp: SP[e][0][0].toUpperCase() + SP[e][0].slice(1),
              F,
              elixir: elx.name,
              text: elx.text
            }),
            [
              { label: heal, disabled: noHerb, fn: () => brewWith(e) },
              { label: elx.name, fn: () => brewWith(e, elx) },
              { label: dlg('talk.fizzwick.not-now') }
            ]
          );
        }
        // a rare herb may go in as well (docs/potions-design.md, "Rare herbs"), if you've found one
        const RARE_SAY = {
          silverleaf: have => dlg('talk.fizzwick.rare-silverleaf', { have }),
          woundbloom: have => dlg('talk.fizzwick.rare-woundbloom', { have }),
          deepcap: have => dlg('talk.fizzwick.rare-deepcap', { have }),
          elfsorrel: have => dlg('talk.fizzwick.rare-elfsorrel', { have })
        };
        function brewWith(e, elixir) {
          const rares = (api.rareHerbs && api.rareHerbs()) || [];
          if (!rares.length) return brewNow(e, elixir, null);
          say(
            0,
            dlg('talk.fizzwick.a-rare-herb', { F }),
            rares
              .map(h => ({
                label: RARE_SAY[h](api.countItem('herb_' + h)),
                fn: () => brewNow(e, elixir, h)
              }))
              .concat({ label: dlg('talk.fizzwick.just-as-it-is'), fn: () => brewNow(e, elixir, null) })
          );
        }
        function brewNow(e, elixir, rare) {
          const herb = !elixir && HERB_OF[e];
          if (herb && api.countItem('herb_' + herb) < 1) return recipeFor(e);
          if (rare && api.countItem('herb_' + rare) < 1) rare = null;
          api.takeSpillOf(e, LAB_BREW);
          if (herb) api.takeItem('herb_' + herb, 1);
          if (rare) api.takeItem('herb_' + rare, 1);
          api.save();
          api.hold && api.hold(true);
          window.ExploreLab.brew(api, {
            elem: e,
            spillName: SP[e][0],
            elixir: elixir || null,
            herb: herb ? { key: herb, name: herb[0].toUpperCase() + herb.slice(1) } : null,
            rare: rare ? { key: rare, name: api.itemName('herb_' + rare) } : null,
            name: F,
            face: fface,
            again: () => api.spillOf(e) >= LAB_BREW && (!herb || api.countItem('herb_' + herb) > 0)
          }).then(res => {
            api.hold && api.hold(false);
            api.save();
            if (res && res.again) brewWith(e, elixir);
          });
        }
        function unweave() {
          const m = api.muddles();
          say(
            0,
            dlg('talk.fizzwick.a-muddle-easily-mended-its', { F }),
            m
              .map(x => ({
                label: dlg('talk.fizzwick.unweave-the', {
                  itemName: api.itemName('muddle_' + x.e).toLowerCase(),
                  either: x.n > 1 ? ' (' + x.n + ')' : ''
                }),
                fn: () => unweaveOne(x.e)
              }))
              .concat({ label: dlg('talk.fizzwick.not-now') })
          );
        }
        function unweaveOne(e) {
          if (api.countItem('muddle_' + e) < 1) return;
          api.hold && api.hold(true);
          window.ExploreLab.brew(api, {
            unweave: true,
            elem: e,
            spillName: SP[e][0],
            yield: LAB_BREW,
            name: F,
            face: fface,
            again: () => api.countItem('muddle_' + e) > 0
          }).then(res => {
            api.hold && api.hold(false);
            api.save();
            if (res && res.again) unweaveOne(e);
          });
        }
        const brew = benchOpen
          ? { label: dlg('talk.fizzwick.brew-a-draught-at-the', { LAB_BREW }), fn: bench }
          : null;
        const muddled =
          benchOpen && api.muddles().length
            ? [{ label: dlg('talk.fizzwick.unweave-a-muddle'), fn: unweave }]
            : [];
        // a practical: cast at the dummy until it's landed PRAC_CASTS times (retakes free); then grant and go on
        const Y = year(api);
        function practical(e, cat, onPass) {
          const key = cat + ':' + e,
            did = Y.prac[key] || Y.prac[e] || 0;
          return {
            label: dlg('talk.fizzwick.cast-at-the-dummy-of', { did, PRAC_CASTS }),
            fn: async () => {
              const ok = await api.practise({ cat, elem: e, tier: 1 });
              const n = (Y.prac[key] || Y.prac[e] || 0) + (ok ? 1 : 0);
              Y.prac[key] = n;
              if (cat === 'damage') Y.prac[e] = n;
              if (n >= PRAC_CASTS) {
                const fresh = !Y.prac['done:' + key];
                Y.prac['done:' + key] = true;
                api.learn({ elems: [e], cats: [cat] });
                if (fresh) api.addSpill(e, PRAC_SPILL);
                api.save();
                onPass();
                return;
              }
              api.save();
              say(
                0,
                ok
                  ? dlg('talk.fizzwick.the-dummy-smoulders-makes-a', { F, n, PRAC_CASTS })
                  : dlg('talk.fizzwick.it-fizzles-with-a-smell', { F }),
                [practical(e, cat, onPass), { label: dlg('talk.fizzwick.enough-for-now') }]
              );
            }
          };
        }
        const shard =
          s.lab && !api.hasTopper('shard')
            ? [
                {
                  label: dlg('talk.fizzwick.fuse-a-quintessence-shard-for', { SHARD_SPILL }),
                  disabled: api.spillTotal() < SHARD_SPILL,
                  fn: () => {
                    api.takeSpill(SHARD_SPILL);
                    api.save();
                    api.earnTopper('shard', dlg('talk.fizzwick.the-spill-runs-together-in'));
                  }
                }
              ]
            : [];
        // the bottled Echo is of your barred element, so your own is its opposite (×1.5): the lesson
        const home = home0(),
          eEl = home ? api.barred() : 'fire',
          sector = SECTOR_OF[eEl],
          wasWho = WHO_WAS[eEl];
        const echoFight = {
          label: dlg('talk.fizzwick.face-the-bottled-echo'),
          fn: () =>
            api.spar({
              foes: [{ key: 'echo_' + eEl + '_weak', level: 0, name: 'The Bottled Echo' }],
              text: {
                winTitle: 'Back in the Bottle',
                win: dlg('talk.fizzwick.it-flickers-and-shrinks-and', { F }),
                loseTitle: 'Singed',
                lose: dlg('talk.fizzwick.the-wards-flare-and-the', { F })
              },
              onWin: () => {
                if (!s.lab) {
                  s.lab = true;
                  api.addSpill(eEl, 1);
                  api.save();
                  api.toast(dlg('talk.fizzwick.the-laboratory-passed-1-spill'));
                  setTimeout(
                    () => api.earnTopper('cage', dlg('talk.fizzwick.fizzwick-hands-over-a-little')),
                    1800
                  );
                }
              }
            })
        };
        if (!s.lab) {
          if (home && !knowsSet(api, api.glyphSets[home])) {
            say(0, dlg('talk.fizzwick.bounds-up-then-stops-oh', { F }));
            return;
          }
          if (home && !knowsElem(api, home)) {
            const did = Y.prac[home] || 0;
            const intro = did
              ? dlg('talk.fizzwick.has-set-up-a-fresh', { F, did, PRAC_CASTS })
              : dlg('talk.fizzwick.bounds-up-the-primer-youve', { F, Home: up(home), PRAC_CASTS });
            say(0, intro, [
              practical(home, 'damage', () => {
                api.toast(dlg('talk.fizzwick.you-can-cast-strikes-inner', { Home: up(home) }));
                say(
                  0,
                  dlg('talk.fizzwick.the-third-one-comes-out', {
                    F,
                    sector,
                    WasWho: up(wasWho),
                    EEl: up(eEl)
                  }),
                  [echoFight, { label: dlg('talk.fizzwick.not-now') }]
                );
              }),
              { label: dlg('talk.fizzwick.not-now') }
            ]);
            return;
          }
          // too tired to cast: say so before the fight, or the empty wheels are a mystery
          if (api.tired()) {
            say(0, dlg('talk.fizzwick.too-tired-for-the-test', { F }), [
              { label: dlg('talk.fizzwick.sleep-first') },
              Object.assign({}, echoFight, { label: dlg('talk.fizzwick.fists-then') })
            ]);
            return;
          }
          say(0, dlg('talk.fizzwick.bounds-up-the-safety-test', { F, sector, wasWho, EEl: up(eEl) }), [
            echoFight,
            { label: dlg('talk.fizzwick.not-now') }
          ]);
          return;
        }
        const ready = mg(api)
          ? api.elems.filter(e => e !== api.barred() && !knowsElem(api, e) && knowsSet(api, api.glyphSets[e]))
          : [];
        const later = (Year() ? Year().labPracticals(api) : []).map(p => {
          const b = practical(p.elem, p.cat, () => {
            api.toast(
              dlg('talk.fizzwick.you-can-cast', {
                either:
                  p.cat === 'protect'
                    ? dlg('talk.fizzwick.wards-and-seal-ward')
                    : dlg('talk.fizzwick.dispels-and-cleanse-self')
              })
            );
            say(
              0,
              F +
                ' claps. "' +
                (p.cat === 'protect'
                  ? dlg('talk.fizzwick.a-wall-lovely-now-go')
                  : dlg('talk.fizzwick.unmade-neat-as-a-seam')) +
                '"'
            );
          });
          b.label = 'Practical: ' + p.name + ' (' + b.label.replace(/^Cast at the dummy \(|\)$/g, '') + ')';
          return b;
        });
        const pracs = later.concat(
          ready
            .filter(e => Y.lect[e])
            .map(e => {
              const b = practical(e, 'damage', () => {
                api.toast(dlg('talk.fizzwick.you-can-cast-strikes', { E: up(e) }));
                say(0, dlg('talk.fizzwick.beams-at-the-scorch-marks', { F, E: up(e) }));
              });
              b.label =
                'Practical: ' + up(e) + ' (' + b.label.replace(/^Cast at the dummy \(|\)$/g, '') + ')';
              return b;
            })
        );
        // after graduation the Laboratory's field work is approved (js/explore_year.js, the sample trip)
        const samples =
          Year() && Year().samplesStage && mg(api) && mg(api).grad
            ? Year().samplesStage(api) === 'done'
              ? 'done'
              : 'offer'
            : '';
        const readAheadNote =
          ready.length && !pracs.length
            ? '\n\n' + dlg('talk.fizzwick.been-reading-ahead-have-you', { ready: ready.map(up).join(', ') })
            : '';
        say(
          0,
          dlg('talk.fizzwick.still-in-one-piece-i', {
            me,
            F,
            either: benchOpen
              ? dlg('talk.fizzwick.the-bench-is-yours-whenever')
              : dlg('talk.fizzwick.id-brew-you-potions-but'),
            either2:
              samples === 'offer'
                ? '\n\n' + dlg('talk.fizzwick.and-oh-the-field-work')
                : s.stage >= 2 && !samples
                  ? '\n\n' + dlg('talk.fizzwick.oh-and-the-laboratory-wants')
                  : '',
            readAheadNote
          }),
          (samples === 'offer'
            ? [
                {
                  label: dlg('talk.fizzwick.the-samples-from-cindergate'),
                  fn: () => Year().samplesTalk(api, F)
                }
              ]
            : []
          ).concat(
            pracs,
            brew ? [brew] : [],
            muddled,
            shard,
            api.teachChoices ? api.teachChoices({ cleanse: true, who: F }) : [], // companions' lessons
            [
              {
                label: dlg('talk.fizzwick.ask-about-spill'),
                fn: () => say(0, dlg('talk.fizzwick.quintessence-whats-left-when-a'), brew ? [brew] : [])
              }
            ]
          )
        );
        return;
      }

      case 'chaplain': {
        const C = nm('chaplain'),
          me = api.hp() < api.maxHp(),
          hurt = me || !!(api.partyHurt && api.partyHurt()); // you, a companion or a companion's guard
        say(
          0,
          dlg('talk.chaplain.is-laying-fresh-flowers-at', {
            C,
            either: me
              ? dlg('talk.chaplain.sees-how-you-are-standing', { C })
              : hurt
                ? dlg('talk.chaplain.looks-past-you-at-your', { C })
                : dlg('talk.chaplain.go-gently-out-there-and')
          }),
          [
            {
              label: me
                ? dlg('talk.chaplain.kneel-and-be-healed-hp', { hp: api.hp(), maxHp: api.maxHp() })
                : hurt
                  ? dlg('talk.chaplain.have-your-party-healed')
                  : dlg('talk.chaplain.light-a-candle'),
              fn: () => {
                if (hurt) {
                  api.healFull();
                  api.toast(dlg('talk.chaplain.a-warmth-very-quiet-nothing'));
                } else api.toast(dlg('talk.chaplain.you-light-a-candle-for'));
              }
            },
            {
              label: dlg('talk.chaplain.ask-about-the-memorial'),
              fn: () => say(0, dlg('talk.chaplain.magister-orrin-he-voted-against'))
            }
          ]
        );
        return;
      }

      case 'dealer': {
        const D = nm('dealer'),
          n = api.spillTotal();
        say(0, dlg('talk.dealer.keeps-a-stall-hung-with', { D, SPILL_PRICE: Money.say(SPILL_PRICE) }), [
          {
            label: dlg('talk.dealer.sell-your-spill', {
              n,
              SPILL_PRICE: Money.short(SPILL_PRICE),
              n2: Money.say(n * SPILL_PRICE)
            }),
            disabled: n < 1,
            fn: () => {
              const g = api.sellSpill(SPILL_PRICE);
              api.save();
              api.toast(dlg('talk.dealer.the-spill-vanishes-into-a', { g: Money.say(g) }));
            }
          },
          ...shelf(api, 'coyle', [
            ['potionLesser', MARKET_LESSER],
            ['potion', MARKET_POTION, dlg('talk.dealer.a-potion-sealed-with-the')],
            ['remedyLesser', MARKET_REMEDY, dlg('talk.dealer.a-lesser-remedy-slow-says')]
          ]),
          { label: dlg('talk.dealer.look-at-her-curiosities-staff'), fn: () => topperShop(n, api, 'curios') },
          { label: dlg('talk.dealer.not-today') }
        ]);
        return;
      }

      case 'aurelia': {
        const A = nm('aurelia');
        if (Year() && Year().aureliaBeat(api, A)) return;
        if (s.aureliaMet) {
          say(0, dlg('talk.aurelia.looks-up-from-the-cards', { A }));
          return;
        }
        s.aureliaMet = true;
        api.save();
        say(0, dlg('talk.aurelia.a-scholar-in-a-doctoral', { A }), [
          {
            label: dlg('talk.aurelia.ask-about-foresight'),
            fn: () => {
              say(0, dlg('talk.aurelia.everyone-in-corvanthe-who-could', { me }));
            }
          },
          { label: dlg('talk.aurelia.leave-the-cards-be') }
        ]);
        return;
      }

      case 'ponder': {
        const P_ = nm('ponder');
        if (s.satchelDone) {
          say(0, dlg('talk.ponder.is-asleep-again-a-book', { P_ }));
          return;
        }
        if (s.satchel) {
          say(0, dlg('talk.ponder.you-hand-back-the-satchel', { P_ }), [
            {
              label: dlg('talk.ponder.take-it'),
              fn: () => {
                s.satchelDone = true;
                s.satchel = false;
                api.addPotions(1);
                api.addMoney(Money.s(10));
                api.save();
                api.toast('+1 potion, +10 shillings');
              }
            }
          ]);
          return;
        }
        say(0, dlg('talk.ponder.a-student-is-asleep-under', { P_ }), [
          {
            label: dlg('talk.ponder.ill-keep-an-eye-out'),
            fn: () => {
              s.satchelAsked = true;
              api.save();
            }
          }
        ]);
        return;
      }
    }
  }

  // inspecting a quest object on the map; returns true if handled
  function inspect(o, api) {
    if (Elf() && Elf().inspect(o, api)) return true;
    if (o.lore !== 'q:satchel') return false;
    const s = q(api),
      L = api.lore(o.lore);
    if (s.satchel || s.satchelDone) {
      api.removeObj(o);
      return true;
    }
    api.dialog(L[0], L[1], [
      {
        label: dlg('inspect.take-it-to-ponder'),
        fn: () => {
          s.satchel = true;
          api.removeObj(o);
          api.save();
          api.toast(dlg('inspect.ponder-was-asleep-on-the'));
        }
      },
      { label: dlg('inspect.leave-it') }
    ]);
    return true;
  }
  // things already taken stay taken
  function hidden(o, api) {
    const s = q(api);
    return o.lore === 'q:satchel' && (s.satchel || s.satchelDone);
  }

  // is this person still drawn with stand-in art? (js/placeholders.js; only the extension modules say so yet)
  const placeholder = n => (FOLK[n.role] ? !!FOLK[n.role].ph && PH().standing(n.role) : Elf().placeholder(n));
  // townsfolk still standing in (FOLK entries with `ph`): ask js/placeholders.js whether their own art is in yet
  async function prep(npcs) {
    const ids = (npcs || []).map(n => n.role).filter(r => FOLK[r] && FOLK[r].ph);
    if (ids.length)
      await PH()
        .probe(ids)
        .catch(() => {});
    for (const id of ids) {
      const F = FOLK[id];
      if (!F.crew || F._sprite || PH().real(id)) continue;
      const p = await CrewLooks.person(F.crew);
      F._sprite = p.sprite;
      F._face = p.face;
    }
  }
  window.ExploreFolk = {
    placeholder,
    prep,
    knows,
    title,
    sprite,
    face,
    talk,
    inspect,
    hidden,
    absent,
    metAtUni,
    journal,
    MATRIC,
    FOLK
  };
})();
