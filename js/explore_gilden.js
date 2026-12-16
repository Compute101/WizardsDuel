// ═══════════════════════════════════════════════════════════════════════
// GILDEN: Albra's merchant city (maps/gilden.json, tools/mapgen/gilden.js; design in docs/gilden-design.md).
// Three great houses at each other's throats (Ashcombe: the Ore Road; Varenne: the fleet; Quarrender: the
// banks and the gnome airships), each with a powerful house wizard (Gilden's own, never roster wizards: they don't join you; MAGI)
// and lesser hired mages,
// and a fourth, fallen house: Thessaly's Vellacourts.
// What's built (step 1):
// - standing with each house (quests.gilden.st, -10..10, TIERS), shown by the fishwife and in the journal;
// - caravan charters at the Charterhouse: escort a house's wagons up the Ore Road and back. Each leg can be
//   ambushed; a house that dislikes you pays the bandits (and at Enemy, sends a hired mage with them). A job
//   for one house raises it and lowers the others (its rival most);
// - an Enemy house's bravos jump you in Gilden's streets, at most once a day;
// - gifts to mend a house's opinion of you (up to neutral);
// - the Narrows Office (ships) and the Sky Office (gnome airships) quote passage: the Mainland isn't built
//   yet, so nothing sails;
// - Thessaly at her chained gate, with her two bodyguards: her story's opening (the quest itself is open).
// Hooked into js/explore_folk.js like Elfhome: knows, title, sprite, face, talk, inspect, absent; plus prep
// (paints the house heads and hired mages), onMap and journal.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  // the placeholder registry (js/placeholders.js); a do-nothing stand-in if it isn't loaded
  const PH = () =>
    window.Placeholders || {
      probe: async () => {},
      real: () => null,
      realFace: () => null,
      standing: () => false
    };

  // ── the houses ──
  // rival: the house whose trade it fights hardest for (a job for X lowers rival-of-X most)
  const HOUSES = {
    ashcombe: {
      name: 'House Ashcombe',
      short: 'Ashcombe',
      head: 'gd_ashcombe',
      magus: 'gd_magus_ashcombe',
      mark: 'a flame over a hammer',
      trade: 'copper, tin and quintessence down the Ore Road',
      rival: 'varenne',
      colour: 'red',
      hire: {
        name: 'Ashcombe Hireling',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_3',
        elem: 'fire',
        robe: 'Crimson',
        trim: 'Copper',
        staff: 'Bloodwood',
        topper: 'crystal',
        hair: 'Black',
        skin: 'Tan',
        eyes: 'Brown'
      }
    },
    varenne: {
      name: 'House Varenne',
      short: 'Varenne',
      head: 'gd_varenne',
      magus: 'gd_magus_varenne',
      mark: 'a silver anchor',
      trade: 'the fleet, the sea-toll and the southern run',
      rival: 'quarrender',
      colour: 'blue',
      hire: {
        name: 'Varenne Hireling',
        sex: 'f',
        age: 'young',
        fig: 'young_woman_3',
        elem: 'water',
        robe: 'Teal',
        trim: 'Silver',
        staff: 'Driftwood',
        topper: 'hoop',
        hair: 'Auburn',
        skin: 'Fair',
        eyes: 'Grey'
      }
    },
    quarrender: {
      name: 'House Quarrender',
      short: 'Quarrender',
      head: 'gd_quarrender',
      magus: 'gd_magus_quarrender',
      mark: 'a winged scale',
      trade: 'banking, and the gnome airships',
      rival: 'ashcombe',
      colour: 'purple',
      hire: {
        name: 'Quarrender Hireling',
        sex: 'm',
        age: 'young',
        fig: 'young_man_2',
        elem: 'air',
        robe: 'Violet',
        trim: 'Gold',
        staff: 'Silverwood',
        topper: 'crescent',
        hair: 'Blonde',
        skin: 'Pale',
        eyes: 'Blue'
      }
    }
  };
  // House Vellacourt: Thessaly's, the fourth great house again for good once her quest rebuilds it (the Gilded
  // Return or the Open Ledger, js/explore_thessaly.js). Until then it isn't in HKEYS (syncHouses). It feuds
  // hardest with Varenne, both ways (feudLoss); the old cycle of the other three stays as it was.
  HOUSES.vellacourt = {
    name: 'House Vellacourt',
    short: 'Vellacourt',
    head: null,
    magus: null,
    mark: 'a gold coin',
    trade: 'ships again, and whatever pays',
    rival: 'varenne',
    colour: 'gold',
    hire: {
      name: 'Vellacourt Hireling',
      sex: 'f',
      age: 'middle',
      fig: 'mid_woman_4',
      elem: 'arcane',
      robe: 'Midnight',
      trim: 'Gold',
      staff: 'Ebony',
      topper: 'crystal',
      hair: 'Black',
      skin: 'Fair',
      eyes: 'Brown'
    }
  };
  const HKEYS = Object.keys(HOUSES).filter(h => h !== 'vellacourt');
  function syncHouses(s) {
    const on = !!(s && s.thess && s.thess.rebuilt),
      i = HKEYS.indexOf('vellacourt');
    if (on && i < 0) HKEYS.push('vellacourt');
    if (!on && i >= 0) HKEYS.splice(i, 1);
    if (on && s.st.vellacourt == null) s.st.vellacourt = 3; // restored: they start out trusting you
  }
  // standing lost with house k when you ride a charter for `job`
  function feudLoss(job, k, s) {
    if (job === 'vellacourt') {
      // early on all three great houses want her back down: a point more each for her first runs
      const early = ((s.thess && s.thess.vellRuns) || 0) < 3 ? 1 : 0;
      return (k === 'varenne' ? CHARTER.rivalLoss : CHARTER.otherLoss) + early;
    }
    if (k === 'vellacourt') return job === 'varenne' ? CHARTER.rivalLoss : CHARTER.otherLoss;
    return HOUSES[job].rival === k ? CHARTER.rivalLoss : CHARTER.otherLoss;
  }
  const hireKey = h => 'gd_hire_' + h;

  // standing: -10..10
  const TIERS = [
    [-6, 'Enemy', 'their bravos will come for you in the streets, and they pay bandits to hit your caravans'],
    [-3, 'Cold', "they won't hire you, and they pay bandits to hit your caravans"],
    [3, 'Neutral', 'business is business'],
    [6, 'Trusted', 'they offer you their better-paid runs'],
    [11, 'Favoured', 'their house wizard may ride with your caravan']
  ];
  const tierOf = v => (v <= -6 ? 0 : v <= -3 ? 1 : v < 3 ? 2 : v < 6 ? 3 : 4);
  const TIER_NAME = v => TIERS[tierOf(v)][1];

  // ── charters: the numbers ──
  const CHARTER = {
    routes: {
      chepstead: {
        name: 'the Chepstead run',
        legs: [
          ['the Ore Road north to Chepstead', 10 * 60],
          ['the Ore Road home from Chepstead', 10 * 60]
        ],
        stops: ['Chepstead'],
        pay: Money.s(22) // pennies (js/money.js)
      },
      hollowmere: {
        name: 'the Hollowmere run',
        legs: [
          ['the Ore Road north to Chepstead', 10 * 60],
          ['the Ore Road on to Hollowmere', 10 * 60],
          ['the Ore Road back down to Chepstead', 10 * 60],
          ['the Ore Road home to Gilden', 10 * 60]
        ],
        stops: ['Chepstead', 'Hollowmere', 'Chepstead'],
        pay: Money.s(44)
      }
    },
    perDanger: Money.s(9), // a point of danger
    trustedBonus: 1.25, // pay at Trusted and above
    ambush: 0.22, // base chance a leg is ambushed
    ambushPerDanger: 0.1,
    sponsorCold: 0.12, // each Cold house adds this
    sponsorEnemy: 0.22, // each Enemy house adds this
    ambushCap: 0.8,
    gain: 2, // standing with the house you rode for
    rivalLoss: 2, // with that house's rival
    otherLoss: 1, // with the third
    failLoss: 2, // with your employer, if the cargo is lost
    bravoMs: 12 * 60 * 1000, // real time between an Enemy house's attacks in town (like the warbands' timers)
    offerMs: 15 * 60 * 1000, // the board is reposted this often, and after every run
    gift: Money.c(1) // a gift mends one point, up to neutral
  };
  const CARGO = {
    ashcombe: [
      'salt and silver for the mining towns',
      'smelted copper ingots',
      'a sealed quintessence strongbox'
    ],
    varenne: ['bolts of Dominion cloth', 'barrels of southern wine', 'ship-chandlery for Hollowmere'],
    quarrender: ["a banker's chest of coin", 'gnome clockwork in straw', 'letters of credit under seal'],
    vellacourt: [
      'a first cargo under the gold coin',
      'salvaged brass from the old Vellacourt yards',
      'sealed letters to old friends of the house'
    ]
  };

  // ── state (quests.gilden) ──
  function g(api) {
    const s = api.quest('gilden');
    if (!s.st) s.st = { ashcombe: 0, varenne: 0, quarrender: 0 };
    s.done = s.done || 0;
    s.lost = s.lost || 0;
    s.sponsors = s.sponsors || {}; // which houses you've caught paying bandits
    syncHouses(s);
    if (!s.money) {
      // pay was counted in 'gold' before the three coins (js/money.js); each of those is a shilling now
      s.money = 1;
      if (s.offers) s.offers.forEach(o => (o.pay = Money.fromOldGold(o.pay)));
      if (s.run) s.run.pay = Money.fromOldGold(s.run.pay);
    }
    return s;
  }
  const stand = (api, h) => g(api).st[h] || 0;
  function shift(api, h, d) {
    const s = g(api);
    s.st[h] = Math.max(-10, Math.min(10, (s.st[h] || 0) + d));
    return s.st[h];
  }

  // ── the house wizards, Gilden's own (never roster wizards: a house wizard never joins you): all three are still to come (the user is designing them;
  // docs/gilden-design.md, "House wizards"). Each goes here as a full character entry in characters.json's format
  // ({name, title, col, hp, phys, forbidden, look (a stand-in painted from a hero figure), spells}) under the key
  // in its house's `magus`; prep registers it, and a PEOPLE entry {magus, house, title} puts them on the Hill.
  // Until then a house with no magus sends only its hired mage, and no house wizard rides with you.
  // The user's designs (November 2026); the names are Claude's placeholders, the user may rename them.
  // HP set against the roster with simMatch (160 games each against ten roster wizards, Normal AI; Malachar, a
  // balanced roster wizard, wins 43% against the same field): Cogglesworth 66 (43%), Grozdak 80 (43%), Vigdis 72
  // (about 35% wins, 17% stalemates: Drown's silence and her ward drag games out). Not roster wizards, so not
  // held to the roster's ±8%.
  // Stand-in art: the gnome is painted from a dwarf hero figure drawn small, the sea-witch is the forest's Varg,
  // the forge mage the forest's big orc (placeholders gd_magus_<house> in js/placeholders.js).
  const MAGI = {
    // Quarrender: a gnome air mage. Gnome airships fly by Air magic and must carry an air mage at all times;
    // Quarrender lends theirs to the house. Gale is his own: a curse that does Air damage every round.
    gd_magus_quarrender: {
      name: 'NIMBLE COGGLESWORTH',
      title: 'The Windwright',
      col: '#bfe8f0',
      hp: 66,
      phys: { atk: 3 },
      forbidden: ['earth'],
      spriteHeight: 0.6,
      look: {
        name: 'Nimble',
        sex: 'm',
        age: 'middle',
        race: 'dwarf',
        fig: 'dwarf_mid_man_2',
        robe: 'Teal',
        trim: 'Sky',
        hair: 'White',
        skin: 'Fair',
        eyes: 'Blue',
        elem: 'air',
        staff: 'Ash',
        topper: 'hoop'
      },
      spells: [
        {
          id: 'gale',
          name: 'Gale',
          icon: '🌬️',
          el: {
            cat: 'dispel',
            kind: 'curse',
            elem: 'air',
            cost: 4,
            tier: 2,
            effect: { type: 'dot', dmg: 4, rounds: 4 },
            desc: 'A gale that never drops: 4 air a round × 4'
          }
        },
        {
          id: 'downdraught',
          name: 'Downdraught',
          icon: '💨',
          el: {
            cat: 'damage',
            kind: 'strike',
            elem: 'air',
            cost: 5,
            power: 15,
            tier: 2,
            desc: '15 air: the wind that brings an airship down, brought down on you'
          }
        },
        {
          id: 'envelope',
          name: 'The Envelope',
          icon: '🎈',
          el: {
            cat: 'protect',
            kind: 'ward',
            elem: 'air',
            cost: 6,
            power: 30,
            tier: 2,
            desc: "Air ward of 30, held like an airship's gas-bag"
          }
        }
      ]
    },
    // Varenne: a Varg sea-witch, a pirate who came over to the house that pays her people's sea-toll.
    // Drown is her own: a curse that does Water damage and silences.
    gd_magus_varenne: {
      name: 'VIGDIS TIDEGRIM',
      title: 'The Sea-Witch',
      col: '#2f8a9a',
      hp: 72,
      phys: { atk: 5 },
      forbidden: ['fire'],
      sprite: 'sprites/forest/varg.png',
      face: 'portraits/small/varg.jpg',
      spriteHeight: 1.05,
      spells: [
        {
          id: 'drown',
          name: 'Drown',
          icon: '🌊',
          el: {
            cat: 'dispel',
            kind: 'curse',
            elem: 'water',
            cost: 5,
            tier: 2,
            effect: { type: 'dot', dmg: 4, rounds: 3 },
            also: [{ type: 'silence', pct: 0.5, rounds: 2 }],
            desc: "Lungs full of sea: 4 water a round × 3, and half the foe's spells fail × 2"
          }
        },
        {
          id: 'roguewave',
          name: 'Rogue Wave',
          icon: '🌊',
          el: {
            cat: 'damage',
            kind: 'strike',
            elem: 'water',
            cost: 5,
            power: 16,
            tier: 2,
            desc: '16 water: the wave that takes ships off the Wolf Sea'
          }
        },
        {
          id: 'seafog',
          name: 'Sea-Fog',
          icon: '🌫️',
          el: {
            cat: 'protect',
            kind: 'ward',
            elem: 'water',
            cost: 6,
            power: 30,
            tier: 2,
            desc: 'Water ward of 30, a reaver fog to hide in'
          }
        }
      ]
    },
    // Ashcombe: an orc forge mage, a warrior wizard. He weathers your magic and blows (Steelhide, the usual
    // wards) and beats you hand to hand: his Forge-Fists put fire in every Attack (aiBrawler, js/game.js).
    gd_magus_ashcombe: {
      name: 'GROZDAK EMBERFIST',
      title: 'The Forge-Mage',
      col: '#e0662a',
      hp: 80,
      phys: { atk: 6 },
      forbidden: ['water'],
      aiBrawler: true,
      sprite: 'sprites/forest/orc_bigun.png',
      face: 'portraits/small/orc_bigun.jpg',
      spriteHeight: 1.05,
      skin: {
        id: 'forgedhide',
        name: 'Forged Hide',
        share: 'self', // his own forged skin
        icon: '🛡️',
        cost: 2,
        soak: 25,
        col: '#7a5a48',
        alpha: 0.5,
        shine: 0.45
      },
      spells: [
        {
          id: 'forgefists',
          name: 'Forge-Fists',
          icon: '🔥',
          el: {
            cat: 'protect',
            kind: 'buff',
            elem: 'fire',
            cost: 3,
            tier: 2,
            effect: { type: 'forgefist', fire: 6, rounds: null },
            desc: 'His fists glow from the forge: every Attack also burns for 6 fire (magic: a ward stops it), until dispelled'
          }
        }
      ]
    }
  };

  // ── people ──
  const PEOPLE = {
    gd_charter: {
      name: 'Ezra Pollock',
      title: 'Master of the Charterhouse',
      look: {
        name: 'Ezra',
        sex: 'm',
        age: 'old',
        fig: 'old_man_3',
        robe: 'Russet',
        trim: 'Bone',
        hair: 'Silver',
        skin: 'Natural',
        eyes: 'Grey',
        elem: 'earth',
        staff: 'Oak',
        topper: ''
      }
    },
    gd_ashcombe: {
      name: 'Dame Constance Ashcombe',
      title: 'Head of House Ashcombe',
      house: 'ashcombe',
      look: {
        name: 'Constance',
        sex: 'f',
        age: 'old',
        fig: 'old_woman_3',
        robe: 'Crimson',
        trim: 'Gold',
        hair: 'White',
        skin: 'Fair',
        eyes: 'Hazel',
        elem: 'fire',
        staff: 'Mahogany',
        topper: 'crystal'
      }
    },
    gd_varenne: {
      name: 'Gaspard Varenne',
      title: 'Head of House Varenne',
      house: 'varenne',
      look: {
        name: 'Gaspard',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_5',
        robe: 'Midnight',
        trim: 'Silver',
        hair: 'Black',
        skin: 'Olive',
        eyes: 'Dark',
        elem: 'water',
        staff: 'Ebony',
        topper: 'hoop'
      }
    },
    gd_quarrender: {
      name: 'Perpetua Quarrender',
      title: 'Head of House Quarrender',
      house: 'quarrender',
      look: {
        name: 'Perpetua',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_4',
        robe: 'Violet',
        trim: 'Gold',
        hair: 'Auburn',
        skin: 'Brown',
        eyes: 'Amber',
        elem: 'arcane',
        staff: 'Silverwood',
        topper: 'crescent'
      }
    },
    gd_ashmagus: { magus: 'gd_magus_ashcombe', house: 'ashcombe', title: 'House Wizard to Ashcombe' },
    gd_varmagus: { magus: 'gd_magus_varenne', house: 'varenne', title: 'House Wizard to Varenne' },
    gd_quarmagus: { magus: 'gd_magus_quarrender', house: 'quarrender', title: 'House Wizard to Quarrender' },
    thessaly: { roster: 'thessaly', title: 'The Last of the Vellacourts' },
    // Thessaly's quest (js/explore_thessaly.js): the Guildhall's Keeper, and Ponder home on the quay
    gd_clerk: {
      name: 'Absalom Fenn',
      title: 'Keeper of the Golden Ledger',
      look: {
        name: 'Absalom',
        sex: 'm',
        age: 'old',
        fig: 'old_man_3',
        robe: 'Ash',
        trim: 'Gold',
        hair: 'White',
        skin: 'Pale',
        eyes: 'Grey',
        elem: 'earth',
        staff: 'Ash',
        topper: ''
      }
    },
    gd_ponder: { roster: 'ponder', title: 'Home from Wrenford' },
    gd_guard1: { fighter: 'halberdier', name: 'Brask', title: "Thessaly's Bodyguard" },
    gd_guard2: { fighter: 'halberdier', name: 'Oddny', title: "Thessaly's Bodyguard" },
    gd_harbour: {
      name: 'Captain Morwen Hask',
      title: 'Harbourmaster of Gilden',
      look: {
        name: 'Morwen',
        sex: 'f',
        age: 'old',
        fig: 'old_woman_5',
        robe: 'Teal',
        trim: 'Bone',
        hair: 'Silver',
        skin: 'Tan',
        eyes: 'Blue',
        elem: 'water',
        staff: 'Driftwood',
        topper: ''
      }
    },
    gd_sky: {
      name: 'Tibbet Quillaby',
      title: 'Clerk of the Sky Office (a gnome of Gimbaldry)',
      // a dwarf figure stands in for the gnome until gnome art (docs/art-prompts.md); drawn small (map npc scale)
      look: {
        name: 'Tibbet',
        sex: 'm',
        age: 'young',
        race: 'dwarf',
        fig: 'dwarf_young_man_1',
        robe: 'Violet',
        trim: 'Sky',
        hair: 'Copper',
        skin: 'Fair',
        eyes: 'Green',
        elem: 'air',
        staff: 'Ash',
        topper: 'hoop'
      }
    },
    // an independent captain, no house's: Run the Narrows (js/sailing.js)
    gd_crake: {
      name: 'Captain Nan Crake',
      title: 'Master of the Kittiwake',
      look: {
        name: 'Nan',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_2',
        robe: 'Midnight',
        trim: 'Copper',
        hair: 'Black',
        skin: 'Tan',
        eyes: 'Grey',
        elem: 'water',
        staff: 'Driftwood',
        topper: ''
      }
    },
    // a licensed apothecary on Exchange Square: Gilden's one seller of healing potions (docs/potions-design.md)
    gd_apothecary: {
      name: 'Ebenezer Quarle',
      title: 'Licensed Apothecary, Exchange Square',
      look: {
        name: 'Ebenezer',
        sex: 'm',
        age: 'old',
        fig: 'old_man_2',
        robe: 'Forest',
        trim: 'Copper',
        hair: 'Silver',
        skin: 'Fair',
        eyes: 'Grey',
        elem: 'earth',
        staff: 'Ash',
        topper: ''
      }
    },
    gd_fishwife: {
      name: 'Mag Thrush',
      title: 'A Fishwife',
      look: {
        name: 'Mag',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_6',
        robe: 'Ochre',
        trim: 'Copper',
        hair: 'Copper',
        skin: 'Fair',
        eyes: 'Green',
        elem: 'water',
        staff: 'Driftwood',
        topper: ''
      }
    }
  };

  function knows(role) {
    return !!PEOPLE[role];
  }
  // 'GROZDAK EMBERFIST' → 'Grozdak Emberfist'
  const properName = s =>
    String(s)
      .toLowerCase()
      .replace(/\b\w/g, m => m.toUpperCase());
  function title(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (P.roster || P.magus) {
      const c = api && api.chars[P.roster || P.magus];
      const nm = c ? properName(c.name) : P.roster || properName(MAGI[P.magus].name);
      return P.title + ' (' + nm + ')';
    }
    return P.title + ' (' + P.name + ')';
  }
  function sprite(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (P.roster || P.magus) {
      const c = api.chars[P.roster || P.magus];
      return (c && c.sprite) || null;
    }
    if (P.fighter) return PH().real(n.role) || (api.fighters[P.fighter] || {}).sprite || null;
    return P._sprite || null;
  }
  function face(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (P.roster) return 'portraits/small/' + P.roster + '.jpg';
    if (P.magus) return (api && api.chars[P.magus] && api.chars[P.magus].face) || null;
    if (P.fighter) return PH().realFace(n.role) || 'portraits/small/' + P.fighter + '.jpg';
    return P._face || null;
  }
  // still a stand-in? (js/placeholders.js: the real art goes to the file it names; the roster's are real)
  function placeholder(n) {
    const P = PEOPLE[n.role];
    return !!P && PH().standing(P.magus || n.role);
  }
  // a roster wizard isn't here if you're playing them
  function absent(n, api) {
    const P = PEOPLE[n.role];
    // Thessaly once she's joined you: she's in your party, or waiting at her gate as a companion (explore.js)
    if (n.role === 'thessaly' && g(api).thessJoined) return true;
    // on the road with your caravan, or carried off by a house you sold her to (the Vellacourt run)
    const vr = g(api).vr;
    if ((n.role === 'thessaly' || n.role === 'gd_guard1' || n.role === 'gd_guard2') && vr) {
      if (vr.stage === 'riding' && g(api).run) return true;
      if (vr.stage === 'taken' && api.elapsed && api.elapsed() < vr.back) return true;
    }
    // her guards go wherever she goes: off with her in your party (they walk behind her, explore.js)
    if (
      (n.role === 'gd_guard1' || n.role === 'gd_guard2') &&
      (api.allies() || []).some(a => a.key === 'thessaly')
    )
      return true;
    return !!(P && P.roster && api.wizKey() === P.roster);
  }

  // paint the people and register the houses' hired mages before Gilden's first draw
  // Every stand-in here is listed in js/placeholders.js under its role's id; when the real file is at the
  // path it names, it's used instead of the painted look (and the face crop likewise).
  async function prep(api) {
    await PH().probe(
      Object.keys(PEOPLE).concat(HKEYS.map(hireKey), Object.keys(MAGI), ['arena_gilden', 'arena_deck'])
    );
    const jobs = Object.entries(PEOPLE)
      .filter(([, P]) => P.look && !P._sprite)
      .map(async ([role, P]) => {
        const real = PH().real(role),
          realFace = PH().realFace(role);
        if (real && realFace) {
          P._sprite = real;
          P._face = realFace;
          return;
        }
        try {
          const d = await api.heroDef(P.look);
          if (d) {
            P._sprite = real || d.sprite;
            P._face = realFace || d.face;
          }
        } catch (e) {}
      });
    for (const h of HKEYS)
      if (!api.chars[hireKey(h)])
        jobs.push(
          (async () => {
            try {
              const H = HOUSES[h],
                d = await api.heroDef(H.hire);
              if (d)
                api.registerChar(
                  hireKey(h),
                  Object.assign(
                    {},
                    d,
                    PH().real(hireKey(h)) ? { sprite: PH().real(hireKey(h)) } : {},
                    PH().realFace(hireKey(h)) ? { face: PH().realFace(hireKey(h)) } : {},
                    {
                      name: H.hire.name.toUpperCase(),
                      title: 'Hired Mage of ' + H.name,
                      hp: 52,
                      phys: { atk: 4 },
                      hero: false,
                      bandit: true,
                      arena: 'road'
                    }
                  )
                );
            } catch (e) {}
          })()
        );
    for (const [key, M] of Object.entries(MAGI))
      if (!api.chars[key])
        jobs.push(
          (async () => {
            try {
              const real = PH().real(key),
                realFace = PH().realFace(key);
              const d = M.look ? await api.heroDef(M.look) : {};
              if (!d) return;
              const { look, ...rest } = M;
              if (!M.look) {
                d.sprite = M.sprite;
                d.face = M.face;
              }
              api.registerChar(
                key,
                Object.assign({}, d, rest, {
                  sprite: real || d.sprite,
                  face: realFace || d.face,
                  hero: false,
                  arena: 'road'
                })
              );
            } catch (e) {}
          })()
        );
    await Promise.all(jobs);
  }

  // ── talking ──
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function standLine(api, h) {
    const v = stand(api, h);
    return HOUSES[h].short + ': ' + TIER_NAME(v) + ' (' + (v > 0 ? '+' : '') + v + ')';
  }
  // Thessaly's quest (js/explore_thessaly.js) gets first word with the people it needs
  const TQ = () => window.ThessalyQuest || null;
  function talk(n, api) {
    if (TQ() && TQ().talk(n, api, () => baseTalk(n, api))) return;
    baseTalk(n, api);
  }
  function baseTalk(n, api) {
    const P = PEOPLE[n.role],
      me = api.wizName();
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    if ((P.roster || P.magus) && P.house) return magusTalk(n, api, P.house);
    if (P.house) return headTalk(n, api, P.house);
    switch (n.role) {
      case 'gd_charter':
        return charterTalk(n, api);
      case 'thessaly':
        return thessalyTalk(n, api);
      case 'gd_guard1':
        return say(
          'A broad Varg in a hired sash, halberd grounded, eyes on the street and not on you. "Brask. I watch the lady\'s left. Oddny watches her right. Nobody watches her back, because nobody gets behind her." He jerks his chin at the chained gate. "Paid to the end of the month. After that, we\'ll see."'
        );
      case 'gd_guard2':
        return say(
          'A woman in a battered breastplate, a halberd over her shoulder. "Oddny. I\'ve guarded richer people. I\'ve never guarded anyone who knew what every man on this street had in his pockets." She almost smiles. "Including you."'
        );
      case 'gd_harbour':
        return harbourTalk(n, api);
      case 'gd_sky':
        return skyTalk(n, api);
      case 'gd_fishwife':
        return fishwifeTalk(n, api);
      case 'gd_apothecary':
        return apothecaryTalk(n, api);
      case 'gd_crake':
        return crakeTalk(n, api);
    }
    say('"' + me + '." A nod.');
  }

  function headTalk(n, api, h) {
    const H = HOUSES[h],
      v = stand(api, h),
      t = tierOf(v),
      purse = api.purse();
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const intro = {
      ashcombe:
        'A small, upright old woman in red, with copper dust in the creases of her gloves. "Ashcombe. We bring the mountain down to the sea: copper, tin, and since the Unweaving, Corvanthe itself, a crystal at a time. Varenne wants a toll on every cart that reaches the quay. Quarrender wants to bank the lot. Neither of them has ever loaded a wagon."',
      varenne:
        'A sleek man in midnight blue, a silver anchor at his throat. "Varenne. Half the ships in that harbour are mine and the other half wish they were. I pay the Varg every spring so that Gilden sleeps at night, and Quarrender thinks gnome balloons will make the sea unnecessary." He smiles. "The sea has opinions about that."',
      quarrender:
        'A woman in violet counting something on her fingers that she does not explain. "Quarrender. We\'re the new money, and the only house honest enough to say so. The gnomes moor on our hill, the other houses bank with us whether they like it or not, and Ashcombe still thinks a wagon is the height of invention."'
    }[h];
    const mood = [
      ' "You have a nerve, walking up my drive. My people know your face. So do some people who are not my people."',
      " \"I know your name, wizard, and I don't like what's written next to it. The Charterhouse won't give you my wagons.\"",
      ' "The Charterhouse posts our runs. Ride one well and I\'ll remember it."',
      ' "You\'ve done well by us. The better runs are yours, when they come up."',
      ' "You\'re one of ours now, as far as this street is concerned. That has a price, as well as a value."'
    ][t];
    const ch = [];
    if (v < 0)
      ch.push({
        label: '🎁 A gift, to mend things (' + Money.say(CHARTER.gift) + ')',
        disabled: purse < CHARTER.gift,
        fn: () => {
          api.addMoney(-CHARTER.gift);
          shift(api, h, 1);
          api.save();
          api.toast(H.name + ' accepts your gift. (' + standLine(api, h) + ')');
        }
      });
    ch.push({ label: '🏛 The houses of Gilden', fn: () => housesExplain(n, api) }, { label: 'Good day' });
    say(intro + mood, ch);
  }

  function magusTalk(n, api, h) {
    const H = HOUSES[h],
      v = stand(api, h);
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const line = {
      ashcombe: [
        'A huge orc in a scorched leather apron, arms like ingots, knuckles scarred white. He\'s cracking walnuts with his fist. "Grozdak. Forge-mage. Ashcombe pays me to keep the wagons rolling." He opens his hand: the shells are glowing. "Bandits come, I don\'t throw fire at them. I walk up and hit them. Fire\'s in the hand. Saves mana."',
        'Grozdak doesn\'t get up. He just looks at you and closes his fist, slowly, until it glows. "Dame says your name a lot. I hope I meet you on the road."'
      ],
      varenne: [
        'A grey-furred Varg woman in a sea-coat hung with fish-bones and silver toll-coins, a wet rope at her belt. "Vigdis. I raided these waters till Varenne made me a better offer: I collect my own people\'s sea-toll now, and I keep a share." She grins, all teeth. "The ones who don\'t pay, I drown. Slow. They can\'t even scream a spell."',
        'Vigdis Tidegrim smells the air as you pass. "Gaspard\'s list has you on it, little wizard. I\'ve drowned men from that list. They go quiet at the end."'
      ],
      quarrender: [
        'A small gnome in a teal flight-coat and brass goggles, standing on a crate so he can look you in the eye. "Cogglesworth! Windwright, of Gimbaldry. No airship flies without an air mage aboard, holding up the wind under her, every hour of every crossing. I\'ve done the Long Loop ninety times, the long way round the Dominion, and I\'ll do it ninety more before I let a Prefect see my face." He tugs a goggle strap. "Quarrender rents me between ships. Mostly to make the other houses nervous."',
        "Cogglesworth peers at you over his goggles. \"Perpetua's cross with you. When I'm cross, the wind stops and starts and stops and starts on a person, until they can't stand up. It's called a gale. It's very unpleasant.\""
      ]
    }[h];
    if (line) say(line[v <= -3 ? 1 : 0]);
  }

  function housesExplain(n, api) {
    const s = g(api);
    api.dialog(
      'The Houses of Gilden',
      HKEYS.map(
        h =>
          '• ' +
          HOUSES[h].name +
          ' (' +
          HOUSES[h].mark +
          '): ' +
          HOUSES[h].trade +
          '. Feuds hardest with ' +
          HOUSES[HOUSES[h].rival].short +
          '. You stand ' +
          TIER_NAME(stand(api, h)) +
          ' with them.'
      ).join('\n\n') +
        '\n\nRide a charter for one house and it thinks better of you; the others think worse, its rival most of all. A house that thinks little enough of you pays the bandits on the Ore Road to hit your caravans, and a house that hates you sends its own people.' +
        (Object.keys(s.sponsors).length
          ? '\n\nYou have caught ' +
            Object.keys(s.sponsors)
              .map(h => HOUSES[h].short)
              .join(' and ') +
            ' paying bandits.'
          : '')
    );
  }

  // ── the Charterhouse ──
  function offers(api) {
    const s = g(api),
      now = Date.now();
    if (s.offers && s.offerAt && now - s.offerAt < CHARTER.offerMs) return s.offers;
    s.offerAt = now;
    s.offers = [];
    const R = () => Math.random();
    for (const h of HKEYS) {
      if (stand(api, h) <= -3) continue;
      const route = R() < 0.55 ? 'chepstead' : 'hollowmere',
        danger = 1 + Math.floor(R() * 3),
        trusted = stand(api, h) >= 3;
      const cargo = CARGO[h][Math.floor(R() * CARGO[h].length)];
      let pay = CHARTER.routes[route].pay + danger * CHARTER.perDanger;
      if (/quintessence|coin|credit/.test(cargo)) pay += Money.s(6);
      if (trusted) pay = Math.round(pay * CHARTER.trustedBonus);
      s.offers.push({ id: h + now, house: h, route, danger, cargo, pay, taken: false });
    }
    return s.offers;
  }
  function ambushOdds(api, o) {
    let p = CHARTER.ambush + CHARTER.ambushPerDanger * o.danger;
    for (const h of HKEYS) {
      if (h === o.house) continue;
      const t = tierOf(stand(api, h));
      if (t === 0) p += CHARTER.sponsorEnemy;
      else if (t === 1) p += CHARTER.sponsorCold;
    }
    return Math.min(CHARTER.ambushCap, p);
  }
  function charterTalk(n, api) {
    const s = g(api),
      list = offers(api).filter(o => !o.taken);
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    // a run already under way (its dialog closed, say): back on the road with it, not a second charter over it
    if (s.run)
      return say(
        '"Your ' +
          HOUSES[s.run.house].short +
          ' wagons are still in the yard, wizard. They won\'t drive themselves."',
        [{ label: '🐎 On the road', fn: () => runLeg(api) }, { label: 'Not yet' }]
      );
    const intro =
      'A grey man with a ledger the size of a door, chained to his wrist. "Pollock. The Charterhouse. Every house that sends a wagon up the Ore Road hires its escort through me, and pays me to remember who rode for whom." He licks a thumb and turns a page. "' +
      (s.done
        ? s.done +
          (s.done === 1 ? ' run' : ' runs') +
          ' on your page, wizard' +
          (s.lost ? ', ' + s.lost + ' cargo lost' : '') +
          '.'
        : "Your page is empty. Let's fill it.") +
      '"';
    const ch = list.map(o => ({
      label:
        '🐎 ' +
        HOUSES[o.house].short +
        ': ' +
        CHARTER.routes[o.route].name +
        ', ' +
        Money.short(o.pay) +
        ' ' +
        '⚔'.repeat(o.danger),
      fn: () => offerDetail(n, api, o)
    }));
    const cold = HKEYS.filter(h => stand(api, h) <= -3);
    say(
      intro +
        (list.length
          ? "\n\nToday's charters (⚔ = how bad the road is):"
          : '\n\n"Nothing for you today. Come back tomorrow."') +
        (cold.length
          ? '\n\n"' +
            cold.map(h => HOUSES[h].short).join(' and ') +
            (cold.length > 1 ? " won't" : " won't") +
            ' have you on their wagons."'
          : ''),
      ch.concat([{ label: '📒 How charters work', fn: () => charterHelp(n, api) }, { label: 'Not today' }])
    );
  }
  function charterHelp(n, api) {
    api.dialog(
      title(n, api),
      '"You ride with the wagons there and back. You sleep where they sleep. If bandits come, you fight beside the house\'s guards, and if you lose, the cargo\'s gone and so is your pay."\n\n"Every house has enemies, and every house knows a bandit who\'ll take its silver. Ride for Ashcombe and Varenne hears about it; ride for Varenne and Quarrender does. A house that thinks badly enough of you will pay to have your caravan hit. One that hates you will send its own people, on the road or in the street."\n\n"A bigger road pays more. So does a meaner one."',
      [{ label: 'Back to the board', fn: () => charterTalk(n, api) }]
    );
  }
  function offerDetail(n, api, o) {
    const H = HOUSES[o.house],
      R = CHARTER.routes[o.route];
    const odds = Math.round(ambushOdds(api, o) * 100);
    api.dialog(
      title(n, api),
      'Pollock reads it off the board. "' +
        H.name +
        ', ' +
        R.name +
        ': ' +
        o.cargo +
        '. ' +
        R.legs.length +
        ' days on the road, ' +
        (R.stops.length > 1 ? 'nights at ' + R.stops.join(', ') : 'a night at ' + R.stops[0]) +
        '. ' +
        Money.say(o.pay) +
        ' when the wagons are home." He taps the margin. "' +
        (odds >= 60
          ? "I'd say it'll be hit. More than once, maybe."
          : odds >= 40
            ? 'Even odds you meet someone on the road.'
            : "A quiet road, if you're lucky.") +
        '"\n\nRiding for ' +
        H.short +
        ' raises them ' +
        CHARTER.gain +
        ', lowers ' +
        HOUSES[H.rival].short +
        ' ' +
        CHARTER.rivalLoss +
        ' and ' +
        HOUSES[HKEYS.find(k => k !== o.house && k !== H.rival)].short +
        ' ' +
        CHARTER.otherLoss +
        '.' +
        (vrSt(api) && vrSt(api).stage === 'asked'
          ? '\n\nThessaly Vellacourt rides with this one, as she asked: she, her guards and one iron-bound chest of hers. Every house will know a Vellacourt is on the road.'
          : ''),
      [
        { label: '✅ Take the charter (leaves at dawn)', fn: () => startCharter(api, o) },
        { label: 'Back to the board', fn: () => charterTalk(n, api) }
      ]
    );
  }

  // a bandit gang for a leg: scaled by the road's danger and how far into the run; a sponsor house
  // (the angriest house that isn't your employer) pays them, and at Enemy sends its hired mage, or its
  // house wizard at -8 or worse
  function ambushFor(api, o, legIdx) {
    const lvl = Math.min(3, Math.max(0, o.danger - 1 + (legIdx >= 2 ? 1 : 0)));
    const rivals = HKEYS.filter(h => h !== o.house)
      .map(h => [h, stand(api, h)])
      .sort((a, b) => a[1] - b[1]);
    const angry = rivals[0][1] <= -3 ? rivals[0][0] : null;
    const pool = ['soldier', 'archer', 'halberdier'];
    const n = o.danger >= 3 || angry ? 3 : 2;
    const foes = [];
    let wizard = null;
    if (angry && stand(api, angry) <= -6) {
      wizard =
        stand(api, angry) <= -8 && api.chars[HOUSES[angry].magus] && api.wizKey() !== HOUSES[angry].magus
          ? HOUSES[angry].magus
          : api.chars[hireKey(angry)]
            ? hireKey(angry)
            : null;
      if (wizard) foes.push({ key: wizard, wizard: true });
    }
    while (foes.length < n) {
      const k = pool[Math.floor(Math.random() * pool.length)];
      foes.push({ key: k, level: lvl, name: 'Road Bandit' });
    }
    // the caravan's guards fight beside you in whatever seats are left (4 in all)
    const allies = [];
    if (foes.length < 3) allies.push({ key: 'soldier', level: Math.max(0, lvl - 1), name: H_GUARD(o.house) });
    // a Favoured house's own wizard rides with you, once a run
    if (
      stand(api, o.house) >= 6 &&
      foes.length < 3 &&
      !o.magusRode &&
      HOUSES[o.house].magus &&
      api.chars[HOUSES[o.house].magus] &&
      api.wizKey() !== HOUSES[o.house].magus
    ) {
      o.magusRode = true;
      allies.length = 0;
      allies.push({ key: HOUSES[o.house].magus, wizard: true });
    }
    return { foes, allies, angry, wizard };
  }
  const H_GUARD = h => HOUSES[h].short + ' Guard';

  function startCharter(api, o) {
    const s = g(api);
    o.taken = true;
    s.run = {
      id: o.id,
      house: o.house,
      route: o.route,
      danger: o.danger,
      pay: o.pay,
      cargo: o.cargo,
      leg: 0
    };
    const vr = vrSt(api) && vrSt(api).stage === 'asked';
    if (vr) vrStart(api, s.run);
    api.save();
    if (api.sleep) api.sleep(0.6);
    api.setClock(6 * 60); // the wagons roll at dawn
    const t = '06:00';
    api.dialog(
      'The Caravan Leaves',
      'You sleep in the Charterhouse loft' +
        (t ? ' and wake at ' + t : '') +
        '. In the grey before dawn the wagons roll out under the Ore Gate: ' +
        o.cargo +
        ', ' +
        HOUSES[o.house].mark +
        ' painted on every tailboard, one of ' +
        HOUSES[o.house].short +
        "'s guards on the box of the first one, and you." +
        (vr
          ? '\n\nThessaly is waiting under the gate, Brask and Oddny behind her with a chest between them: iron-bound, the lid sealed with a gold coin pressed into black wax. They heave it onto the third wagon. "Mine," she says. "You don\'t open it, you don\'t sell it, and you don\'t ask." Then she climbs onto the second wagon\'s box, takes out a little ledger and a pencil, and starts writing.'
          : ''),
      [{ label: '🐎 On the road', fn: () => runLeg(api) }]
    );
  }
  function runLeg(api) {
    const s = g(api),
      r = s.run;
    if (!r) return;
    const R = CHARTER.routes[r.route];
    if (r.leg >= R.legs.length) return finishCharter(api, true);
    const [where, mins] = R.legs[r.leg];
    const o = { house: r.house, danger: r.danger, magusRode: r.magusRode };
    // the Vellacourt run: her road for this leg first
    if (r.vr && !r.vr.gone && r.hit == null && r.vr.adv[r.leg] == null)
      return vrAdvise(api, r, () => runLeg(api));
    // the leg's ambush roll and its first half on the road happen once: if its dialog is closed and the run
    // picked up again (onMap, the Charterhouse), the same leg carries on, no new roll and no hours twice over
    if (r.hit == null) {
      const bl = r.vr && r.leg === bribeLegOf(R) ? r.vr.bribe : null;
      if (bl === 'taken' && !r.vr.gone) r.hit = 'taken';
      else if ((bl === 'refused' || bl === 'told' || bl === 'offered') && !r.vr.gone) r.hit = 'hunt';
      else r.hit = Math.random() < (r.vr ? vrOdds(api, r, ambushOdds(api, o)) : ambushOdds(api, o));
      api.passTime(Math.round(mins / 2));
      api.save();
    }
    const hit = r.hit;
    const arrive = () => {
      api.passTime(Math.round(mins / 2));
      if (r.vr) r.vr.note = vrRoadNote(r);
      r.hit = null;
      r.leg++;
      if (r.leg >= R.legs.length) return finishCharter(api, true);
      const stop = R.stops[r.leg - 1];
      const t = api.sleep ? api.sleep(0.6) : null;
      api.save();
      api.dialog(
        stop,
        'The wagons pull into ' +
          stop +
          ' at dusk. ' +
          (stop === 'Hollowmere'
            ? 'The cargo is unloaded at the market, Master Orme counts it twice, and the return load goes on.'
            : 'The Wheatsheaf puts you in the hayloft over the carters, which is warm, and loud.') +
          ' You sleep' +
          (t ? ' and wake at ' + t : '') +
          '.' +
          (r.vr && r.vr.note ? '\n\n' + r.vr.note : ''),
        [
          {
            label: '🐎 On the road',
            fn: () => (r.vr ? vrStop(api, r, r.leg - 1, () => runLeg(api)) : runLeg(api))
          }
        ]
      );
    };
    if (hit === 'taken') return vrTaken(api, r, arrive);
    if (hit === 'hunt') return vrHunters(api, r, arrive);
    if (!hit) {
      api.dialog(
        cap(where),
        r.vr && !r.vr.gone && vrRoadNote(r)
          ? vrRoadNote(r)
          : P_QUIET[Math.floor(Math.random() * P_QUIET.length)],
        [{ label: 'Ride on', fn: arrive }]
      );
      return;
    }
    const A = ambushFor(api, o, r.leg);
    r.magusRode = o.magusRode;
    const v = r.vr && !r.vr.gone ? r.vr : null;
    if (v) A.allies.push(vrUnit(api, v)); // Thessaly and her guards fight beside you
    const by = A.wizard && A.angry ? HOUSES[A.angry] : null;
    api.dialog(
      'Ambush!',
      P_AMBUSH[Math.floor(Math.random() * P_AMBUSH.length)] +
        (by
          ? ' Among them, a mage in ' +
            by.colour +
            ', not even troubling to hide the house mark on the clasp: ' +
            by.mark +
            '.'
          : '') +
        (A.allies[0] && A.allies[0].wizard && A.allies[0].key !== 'thessaly'
          ? ' ' +
            properName(api.chars[A.allies[0].key].name) +
            ', riding with the caravan, steps down beside you.'
          : '') +
        (v && v.chest === 'sealed'
          ? ' Their leader points his sword at the third wagon. "The iron-bound one. Somebody says it\'s full of Vellacourt gold. Hand it down and the rest of you can go." Thessaly, on the second wagon, says, "Don\'t you dare."'
          : ''),
      [
        ...(v && v.chest === 'sealed'
          ? [
              {
                label: "🎁 Give them Thessaly's chest",
                fn: () => {
                  v.chest = 'given';
                  r.hit = false;
                  api.save();
                  api.dialog(
                    'The Chest',
                    "Brask, at a look from you, heaves the chest down into the road. The bandits drag it into the hedge and the wagons roll on unharmed. Thessaly writes something in her little ledger and doesn't speak to you until dusk.",
                    [{ label: 'Ride on', fn: arrive }]
                  );
                }
              }
            ]
          : []),
        {
          label: '⚔ Defend the wagons',
          fn: () =>
            api.battle({
              foes: A.foes,
              allies: A.allies,
              arena: 'road',
              report: v ? vrReport(api, v, A.allies) : null,
              text: {
                win: 'The bandits break and run. The wagons roll on.',
                lose: 'The wagons are gone, and the cargo with them.'
              },
              onWin: () => {
                const loot =
                  Money.s(3 + Math.floor(Math.random() * 6) * r.danger) + Math.floor(Math.random() * 12);
                r.hit = false; // fought off: the rest of this leg is quiet, even if the run is picked up again
                api.addMoney(loot);
                if (v) v.spent += VR.spoil; // a crate or two broken in the fight
                if (A.angry) g(api).sponsors[A.angry] = true;
                api.save();
                api.dialog(
                  'After the Fight',
                  "You go through the bandits' pockets: " +
                    Money.say(loot) +
                    (A.angry
                      ? ', and a purse of new coin stamped with ' +
                        HOUSES[A.angry].mark +
                        '. ' +
                        HOUSES[A.angry].name +
                        ' paid for this.'
                      : ', and nothing to say who sent them.'),
                  [{ label: 'Ride on', fn: arrive }]
                );
              },
              onLose: () => finishCharter(api, false)
            })
        }
      ]
    );
  }
  const P_QUIET = [
    'A long day on the Ore Road: dust, oxen, a carter who sings the same verse over and over. Nobody comes out of the hedges.',
    'Rain all morning, the wagons in mud to the axles twice, and not a soul on the road but a pedlar going the other way.',
    'Riders on the skyline at noon, watching. They count the guards, and you, and turn away.',
    'A broken bridge, a two-hour detour by the ford, a lost wheel. Annoying. Not dangerous.'
  ];
  const P_AMBUSH = [
    'A tree across the road, and men coming out of the ditches on both sides.',
    'Arrows from the hedge. The lead ox goes down, the wagons jam, and the bandits come over the bank.',
    'At the ford, with the wagons half across, they come out of the reeds.',
    "A 'toll-gate' that wasn't there last week, and the toll-keepers have swords."
  ];
  function finishCharter(api, ok) {
    const s = g(api),
      r = s.run;
    if (!r) return;
    s.run = null;
    s.offerAt = 0; // a new board when you're back
    const H = HOUSES[r.house];
    let extra = '';
    const vrText = r.vr ? (r.vr.note && ok ? '\n\n' + r.vr.note : '') + vrGrade(api, r, ok) : '';
    if (ok) {
      api.addMoney(r.pay);
      s.done++;
      shift(api, r.house, CHARTER.gain);
      HKEYS.filter(k => k !== r.house).forEach(k => shift(api, k, -feudLoss(r.house, k, s)));
      if (r.house === 'vellacourt' && TQ()) extra = TQ().afterVellRun(api, r.pay);
      if (api.approve) api.approve('gilden_' + r.house); // your companions' view of the house you rode for
      if (api.compXp) api.compXp(60); // a charter run: XP to the companions who rode with you
    } else {
      s.lost++;
      shift(api, r.house, -CHARTER.failLoss);
    }
    if (api.mapId() !== 'gilden') api.enterMap('gilden', 'charter');
    else {
      const sp = api.room().spawns && api.room().spawns.charter;
      if (sp) api.walkTo(sp[0], sp[1]);
    }
    api.save();
    api.dialog(
      ok ? 'Home Through the Ore Gate' : 'The Cargo Is Lost',
      ok
        ? 'The wagons roll in under the Ore Gate at dusk. Pollock counts the crates, signs your page and pays you: ' +
            Money.say(r.pay) +
            '.' +
            (extra ? ' ' + extra : '') +
            '\n\n' +
            HKEYS.map(h => standLine(api, h)).join('\n') +
            vrText
        : 'You come round in a ditch, the wagons gone. A carter finds you and brings you home to Gilden in the back of a turnip cart. ' +
            H.name +
            ' will hear of it before you reach the Ore Gate.\n\n' +
            standLine(api, r.house) +
            vrText,
      []
    );
    if (r.vr) vrJoin(api, r);
  }

  // ── passage: by sea, and by air ──
  // fares in pennies (js/money.js)
  const SAILINGS = [
    ['Halemouth, Stillmark', 2, Money.c(2), 'magic is banned: they search the baggage'],
    ['Brassmouth, the Brazen Dominion', 5, Money.c(3) + Money.s(10), 'they draft wizards there, mind'],
    ['the Reaver Isles', 4, Money.c(4) + Money.s(10), 'the Varg sea-toll covers Varenne ships only']
  ];
  const FLIGHTS = [
    ['Grukmoot, the Tuskholds', 3, Money.c(12) + Money.s(10)],
    ['Gimbal, Gimbaldry, by the Long Loop', 6, Money.c(20)]
  ];
  const fare = (price, off) => Math.round((price * off) / Money.S) * Money.S; // to the shilling
  function harbourTalk(n, api) {
    const v = stand(api, 'varenne'),
      off = v >= 3 ? 0.8 : v <= -3 ? 1.5 : 1;
    api.dialog(
      title(n, api),
      'A weathered woman with a spyglass and a slate of tides. "Hask, Harbourmaster. The quay is the city\'s, whatever the houses think; the ships are mostly Varenne\'s, and they set the prices." She runs a finger down the slate. "Passage south, on the next tide that suits:"\n\n' +
        SAILINGS.map(
          ([to, days, price, note]) =>
            '• ' + to + ': ' + days + ' days, ' + Money.say(fare(price, off)) + ' (' + note + ')'
        ).join('\n') +
        (off !== 1
          ? '\n\n' +
            (off < 1
              ? '"Varenne\'s friends sail cheaper."'
              : '"Varenne\'s ships charge their enemies double. Near enough."')
          : '') +
        "\n\n(The Mainland isn't built yet: nothing sails for now.)",
      SAILINGS.map(([to, , price]) => ({
        label: '⛵ ' + to + ' (' + Money.short(fare(price, off)) + ')',
        disabled: true
      })).concat([{ label: 'Not today' }])
    );
  }
  function skyTalk(n, api) {
    const v = stand(api, 'quarrender'),
      off = v >= 6 ? 0.8 : v <= -3 ? 1.5 : 1;
    api.dialog(
      title(n, api),
      'A gnome on a tall stool behind a brass counter, goggles pushed up, a pencil behind each ear. "Quillaby, Sky Office, at your service, Quarrender\'s agency, Gimbaldry\'s ships. No further north than here, never over Stillmark, never within a day\'s flight of the Dominion, and the price is the price." He spins a little brass globe and taps the long way round it, east over the Wolf Sea and down through the Tuskholds. "The Dominion drafts anyone useful, and a gnome who can hold up an airship is very useful. So we go the long way. Next ship due in from Tuskhaven on the east wind."\n\n' +
        FLIGHTS.map(
          ([to, days, price]) => '• ' + to + ': ' + days + ' days aloft, ' + Money.say(fare(price, off))
        ).join('\n') +
        '\n\n"You have ' +
        Money.say(api.purse()) +
        '. ' +
        (api.purse() >= fare(FLIGHTS[0][2], off) ? "That's a ticket!" : 'Keep saving.') +
        '"\n\n(The Mainland isn\'t built yet: no ship flies for now.)',
      FLIGHTS.map(([to, , price]) => ({
        label: '🎈 ' + to + ' (' + Money.short(fare(price, off)) + ')',
        disabled: true
      })).concat([{ label: 'Not today' }])
    );
  }
  // the fishwife hears everything said on the quay: how the houses think of you, and who paid the bandits
  function fishwifeTalk(n, api) {
    const s = g(api);
    const worst = HKEYS.slice().sort((a, b) => stand(api, a) - stand(api, b))[0];
    api.dialog(
      title(n, api),
      'A broad woman gutting herring at a speed that makes you step back. "Thrush. Fish. Gossip\'s free." She points the knife up the hill. "Here\'s how the houses talk about you, dear:"\n\n' +
        HKEYS.map(h => '• ' + standLine(api, h) + ': ' + TIERS[tierOf(stand(api, h))][2] + '.').join('\n') +
        '\n\n' +
        (stand(api, worst) <= -3
          ? '"' +
            HOUSES[worst].short +
            '\'s men have been drinking with bandits at the Salt Purse. Your name came up."'
          : s.done
            ? '"Pollock says you ride a fair escort. That\'ll get round."'
            : '"Nobody knows you yet. Enjoy it."') +
        ' "And the Vellacourt girl\'s still up there at her own gate with her two hired lumps. Proud as a gull."',
      [{ label: 'Thank you' }]
    );
  }

  // ── the apothecary: healing potions for sale (Gilden's only seller; Corvanthe has none at all) ──
  const APOTHECARY_PRICE = 10; // shillings: dearer than Wrenford's Widow Coyle, it's Gilden
  function apothecaryTalk(n, api) {
    const choices = [];
    if (api.potionChoice) choices.push(api.potionChoice(Money.s(APOTHECARY_PRICE)));
    const d = api.dressingChoice && api.dressingChoice(5); // Gilden prices: a penny dearer
    if (d) choices.push(d);
    choices.push({ label: 'Not today' });
    api.dialog(
      title(n, api),
      'A thin old man behind a counter of little stoppered bottles, each with a wax seal and a number. He taps a framed paper on the post: the Charterhouse\'s licence, three seals deep. "Quarle. Licensed. Everything here is what it says on the label, which is more than you\'ll get on the quay." He holds one up to the light. "Healing draught, ' +
        APOTHECARY_PRICE +
        " shillings. Dear? You're going east, I'd guess. Nobody in Corvanthe sells these, so buy them here or go without.\"",
      choices
    );
  }

  // ── Captain Crake: Run the Narrows (js/sailing.js; docs/gilden-design.md, "Running the Narrows") ──
  // She flies no house's flag and won't pay the Varg sea-toll (Varenne pays it for its own ships and bills
  // everyone else). Every run that gets through costs you a point with Varenne: the toll is their business.
  function narrows(api) {
    const s = g(api);
    return s.narrows || (s.narrows = { runs: 0, won: 0, lost: 0 });
  }
  function crakeTalk(n, api) {
    const q = narrows(api),
      first = !q.met;
    q.met = true;
    api.save();
    const go = () =>
      api.sail({
        runs: q.won,
        onEnd: res => {
          q.runs++;
          if (res.how === 'won') {
            q.won++;
            api.addMoney(res.pay);
            const v = shift(api, 'varenne', -1);
            api.save();
            return (
              'Word gets round the quay: Varenne is not pleased (Varenne ' + (v > 0 ? '+' : '') + v + ').'
            );
          }
          if (res.how !== 'turned') q.lost++;
          api.save();
          return null;
        }
      });
    const intro = first
      ? 'A lean woman in a tarred coat, mending a sheet with a sailmaker\'s palm, one eye on the harbour mouth. "Crake. Nan Crake, master of the Kittiwake." She nods out at the harbour, where a trim blue ship rides at anchor. "Fettle built her, so she\'s nobody\'s but mine. No anchor on my flag, no flame, no scale."\n\n"Here\'s my trouble. The Varg keep a picket at the Teeth, down the Narrows, and take a tenth of every hold that passes. Unless it flies Varenne\'s anchor: Varenne pays them off each spring and sends the bill to the rest of us." She bites off the thread. "I don\'t pay. I run. A Halemouth lugger waits off Gull Head, no names asked. I want a wizard on my deck. Interested?"'
      : q.won
        ? '"' +
          api.wizName() +
          '! The Kittiwake\'s loaded again." Crake grins. "' +
          q.won +
          ' run' +
          (q.won === 1 ? '' : 's') +
          ' past the Teeth, and the Varg have started to know her sails. They\'ll be keener this time."'
        : '"Still here? The lugger waits for nobody, but she\'ll wait one more tide." Crake jerks her head at the Kittiwake.';
    api.dialog(title(n, api), intro, [
      { label: '⛵ Run the Narrows with her', fn: go },
      {
        label: '📜 The sea-toll?',
        fn: () =>
          api.dialog(
            title(n, api),
            '"The Varg have taken toll in the Narrows since before Gilden had a wall. Varenne cut a deal: a chest of gold each spring, and their anchor sails free. Everyone else pays a tenth, or loses the lot." She shrugs. "So Varenne\'s ships are cheapest, and Varenne owns most of the ships. Funny, that. Every hull that runs the picket and gets through is a hole in their bargain. They hate it. I like it."\n\n"Pay: the lugger\'s fee, more for a sound hull and for not being boarded. Your magic helps: wind in the sails, a bolt through a raider\'s rigging, a bit of fog."',
            [{ label: "⛵ Let's go", fn: go }, { label: 'Not now' }]
          )
      },
      { label: 'Not now' }
    ]);
  }

  // ── The Vellacourt run: how Thessaly comes to join you (the user's rule: no companion just joins; Sylvara
  // has the forest year, Durin the Delve). Once a great house trusts you she asks to ride on your next charter,
  // as a guest (`s.vr`, a run's `r.vr`): she and her guards fight beside you, the houses hunt her (ambushes
  // likelier), she brings a sealed chest you mustn't open or sell, she offers a road each leg (some of her
  // advice is for herself, and you learn which by taking it), and halfway one house's man offers you a bribe
  // to look away while they take her. The run is graded (VR_GRADE): the chest, her guards' wounds and what the
  // road cost; Good she joins Warm, Fair she joins Steady, Poor she asks to ride again. Take the bribe and she's
  // carried off; she comes back in a week, Bitter, and won't ride again till you've paid her price.
  const VR = {
    hunted: 0.15, // the houses know a Vellacourt rides: every leg's ambush odds go up
    toll: 4, // pennies: the carters' road pays its bridge and gate tolls each leg
    spoil: 3, // pennies a point of danger: cargo spoiled in a fight
    thrift: 6, // pennies a leg: what she reckons the road should cost
    bribe: Money.c(3), // what a house offers you to look away
    price: 2, // her price to ride again after you sold her: the bribe twice over
    backDays: 7, // game days before she's back at her gate after she was taken
    mend: 0.1 // her guards mend a bed's share each night on the road (mendGuards in explore.js)
  };
  // her advice for a leg: `truth` good roads are safer and cheaper; the others are for her
  const VR_ADVICE = [
    {
      id: 'fallow',
      truth: 'good',
      says: "\"Take the Fallow lane. The carters won't, they say it's haunted, so the bandits don't bother watching it.\"",
      odds: 0.5,
      cost: 0,
      after:
        "The Fallow lane is overgrown, silent and empty. Not a soul on it, haunted or otherwise. She doesn't say I told you so. She doesn't need to."
    },
    {
      id: 'tenpenny',
      truth: 'good',
      says: '"Cross at Tenpenny ford, not the bridge. The bridge has eyes on it, and the ford has no toll."',
      odds: 0.5,
      cost: 0,
      after:
        "The ford's cold and the oxen complain, but there's no toll-keeper and nobody watching. Thessaly keeps her skirts dry by sitting on Brask's shoulders."
    },
    {
      id: 'night',
      truth: 'good',
      says: '"Push on through Gallow Copse after dark. Bandits like their supper as much as anyone."',
      odds: 0.6,
      cost: 0,
      after:
        'You pass Gallow Copse by lantern-light. A fire burns in the trees, and men laugh round it, and nobody looks up from their supper.'
    },
    {
      id: 'yards',
      truth: 'selfish',
      says: '"Go by the Saltmarsh road, past the old yards. It\'s quicker."',
      odds: 1,
      cost: 8,
      hours: 2,
      after:
        "It isn't quicker. The road runs past the old Vellacourt yards, empty slipways and a crane with no rope, and Thessaly sits on the wagon-tail and watches them go by and says nothing for an hour. The oxen need extra fodder at the end of it: 8 pennies."
    },
    {
      id: 'copley',
      truth: 'selfish',
      says: '"Stop at the Wheel in Copley. I know the landlord; we\'ll eat well."',
      odds: 1.3,
      cost: 12,
      after:
        'You eat well. Thessaly takes her wine in the back room with a man in a grey coat, and lets you pay for both: a shilling. A rider leaves the Wheel before you do, going the way you\'re going. "Business," she says.'
    },
    {
      id: 'chapel',
      truth: 'selfish',
      says: '"There\'s a chapel at Drownhithe. We should stop. The road\'s safer by daylight anyway."',
      odds: 1,
      cost: 6,
      hours: 1,
      after:
        "The Drowned Chapel is a sailors' shrine, its walls covered in the names of the lost. Thessaly buys a candle, 6 pennies of yours, and lights it under a long list of Vellacourt crews, and comes back with her face set. The road's no safer for it."
    }
  ];
  const VR_GRADE = { good: 5, fair: 3 }; // points out of 6
  const vrSt = api => {
    const s = g(api);
    return s.vr || null;
  };
  const guardFull = api => (api.guardMaxOf ? api.guardMaxOf('thessaly') : 24);
  const bribeLegOf = R => (R.legs.length > 2 ? 2 : 1);
  // the house that wants her: the angriest one, else the rival of the house you ride for
  function vrHunter(api, house) {
    const r = HKEYS.filter(h => h !== house)
      .map(h => [h, stand(api, h)])
      .sort((a, b) => a[1] - b[1]);
    return r.length ? r[0][0] : HOUSES[house].rival;
  }
  // a guest Thessaly's seat, with her wounds and her guards'
  function vrUnit(api, v) {
    return api.guestUnit('thessaly', v);
  }
  // what a fight did to her and her guards
  function vrReport(api, v, allies) {
    const i = allies.findIndex(a => a.key === 'thessaly');
    return rep => {
      if (i < 0) return;
      if (rep.allyHp[i] != null) v.hp = Math.max(1, Math.round(rep.allyHp[i]));
      const gs = rep.allyGuards[i];
      if (gs) v.guards = gs.map(h => Math.max(0, Math.round(h)));
      v.fights++;
    };
  }
  function vrStart(api, r) {
    const mx = guardFull(api);
    r.vr = {
      hp: null,
      guards: [mx, mx],
      magic: null,
      spent: 0,
      chest: 'sealed', // sealed | opened | sold | given
      bribe: null, // null | offered | refused | told | taken
      hunter: vrHunter(api, r.house),
      adv: {}, // leg → advice id (or 'carters')
      fights: 0,
      gone: false
    };
    vrSt(api).stage = 'riding';
  }
  // before a leg: her advice, and which road you take
  function vrAdvise(api, r, go) {
    const v = r.vr;
    if (v.gone || v.adv[r.leg] != null) return go();
    // the leg the bribe set up has its own event at the ford, whatever road you take
    if (v.bribe && r.leg === bribeLegOf(CHARTER.routes[r.route])) {
      v.adv[r.leg] = 'ford';
      return go();
    }
    const used = Object.values(v.adv);
    const pool = VR_ADVICE.filter(a => !used.includes(a.id));
    const a = pool[Math.floor(Math.random() * pool.length)];
    api.dialog('Thessaly Has a Road', a.says, [
      {
        label: '🧭 Her road',
        fn: () => {
          v.adv[r.leg] = a.id;
          v.spent += a.cost;
          if (a.hours) api.passTime(a.hours * 60);
          api.save();
          go();
        }
      },
      {
        label: "🐂 The carters' road (" + Money.short(VR.toll) + ' in tolls)',
        fn: () => {
          v.adv[r.leg] = 'carters';
          v.spent += VR.toll;
          api.save();
          go();
        }
      }
    ]);
  }
  // a leg's ambush odds on her run
  function vrOdds(api, r, base) {
    const v = r.vr;
    if (v.gone) return base;
    const a = VR_ADVICE.find(x => x.id === v.adv[r.leg]);
    return Math.min(CHARTER.ambushCap, (base + VR.hunted) * (a ? a.odds : 1));
  }
  // what happened on her road, told when the leg is done (you learn which advice was for her)
  function vrRoadNote(r) {
    const v = r.vr;
    if (!v || v.gone) return '';
    const a = VR_ADVICE.find(x => x.id === v.adv[r.leg]);
    return a ? a.after : '';
  }
  // the hunters: the house that wants her sends its own, on the leg after you refused its man
  function vrHunters(api, r, arrive) {
    const v = r.vr,
      H = HOUSES[v.hunter],
      lvl = Math.min(3, Math.max(0, r.danger - (v.bribe === 'told' ? 1 : 0)));
    const foes = [];
    if (api.chars[hireKey(v.hunter)]) foes.push({ key: hireKey(v.hunter), wizard: true });
    const n = v.bribe === 'told' ? 2 : 3;
    while (foes.length < n) foes.push({ key: 'soldier', level: lvl, name: H.short + ' Bravo' });
    const allies = [vrUnit(api, v)];
    api.dialog(
      'They Came for Her',
      (v.bribe === 'told'
        ? 'Thessaly was ready for them. When the riders in ' +
          H.colour +
          ' come out of the willows at the ford, Oddny has already cut the rope of the ferry they meant to cross by, and there are only ' +
          n +
          ' of them on this bank.'
        : 'At the ford, riders in ' +
          H.colour +
          ' come out of the willows, and they ride straight past the wagons for Thessaly. "Wizard," she says, very calmly, "I believe this is the part where you earn your pay."') +
        ' ' +
        H.mark +
        ' on every clasp. They want her alive.',
      [
        {
          label: '⚔ Stand by her',
          fn: () =>
            api.battle({
              title: 'They came for her!',
              foes,
              allies,
              arena: 'road',
              text: {
                win: "The riders break. One of them won't be telling " + H.short + ' anything.',
                lose: 'They take the wagons, and they take her.'
              },
              report: vrReport(api, v, allies),
              onWin: () => {
                r.hit = false;
                v.spent += VR.spoil;
                if (H) g(api).sponsors[v.hunter] = true;
                api.save();
                api.dialog(
                  'After the Fight',
                  v.bribe === 'told'
                    ? 'Thessaly wipes her knife on a ' +
                        H.colour +
                        ' sash. "You told me. Most people would have taken the money." A pause. "I would have."'
                    : 'Thessaly kneels by the one who\'s still breathing and asks him a question, quietly. When she stands up she gives you a long look. "They offered you money for me. He says you said no." Another look. "You didn\'t mention it."',
                  [{ label: 'Ride on', fn: arrive }]
                );
              },
              onLose: () => finishCharter(api, false)
            })
        }
      ]
    );
  }
  // she's taken on the bribe leg: you looked away
  function vrTaken(api, r, arrive) {
    const v = r.vr,
      H = HOUSES[v.hunter],
      s = vrSt(api);
    if (v.gone) return arrive(); // picked up again after its dialog was closed
    v.gone = true;
    r.hit = false;
    api.addMoney(VR.bribe);
    s.stage = 'taken';
    s.sold = (s.sold || 0) + 1;
    s.back = (api.elapsed ? api.elapsed() : 0) + VR.backDays * 24 * 60;
    api.save();
    api.dialog(
      'At the Ford',
      'You stop to see to an ox. It takes you longer than it should. When you look up, riders in ' +
        H.colour +
        ' are going away across the water at a canter, Thessaly across a saddle-bow, Brask and Oddny running after them through the shallows and losing ground with every step.\n\nThe man by the well was as good as his word: ' +
        Money.say(VR.bribe) +
        " in a purse on the wagon-seat. The carters don't look at you for the rest of the day.",
      [{ label: 'Ride on', fn: arrive }]
    );
  }
  // a night on the road: her guards mend a little, and the chest's buyer and the bribe come by
  function vrStop(api, r, stopIdx, go) {
    const v = r.vr,
      s = vrSt(api);
    if (!v || v.gone) return go();
    const mx = guardFull(api);
    v.guards = v.guards.map(h => Math.min(mx, h + Math.ceil(mx * VR.mend)));
    const R = CHARTER.routes[r.route],
      bl = bribeLegOf(R);
    const steps = [];
    if (stopIdx === 0 && v.chest === 'sealed') steps.push(vrBuyer);
    if (stopIdx === bl - 1 && !v.bribe) steps.push(vrBribe);
    if (v.chest === 'sealed') steps.push(vrPeek);
    const next = i => (i >= steps.length ? go() : steps[i](api, r, () => next(i + 1)));
    next(0);
  }
  function vrBuyer(api, r, go) {
    const v = r.vr,
      price = Money.c(2);
    api.dialog(
      'A Man in the Hayloft',
      'Late, when the carters are asleep, a man climbs into the loft and squats beside you. "The iron-bound chest on the third wagon. The one with the gold coin in the wax. ' +
        Money.say(price) +
        ' for it, tonight, and no questions either way."',
      [
        {
          label: 'No',
          fn: () => {
            api.dialog('A Man in the Hayloft', 'He shrugs, climbs down and is gone.', [
              { label: 'Sleep', fn: go }
            ]);
          }
        },
        {
          label: '💰 Sell it (' + Money.short(price) + ')',
          fn: () => {
            v.chest = 'sold';
            api.addMoney(price);
            api.save();
            api.dialog(
              'A Man in the Hayloft',
              'He counts the coins into your hand, lifts the chest as if it were nothing much, and is gone. In the morning Thessaly looks at the third wagon for a long moment, then at you, and says nothing at all.',
              [{ label: 'Ride on', fn: go }]
            );
          }
        }
      ]
    );
  }
  function vrPeek(api, r, go) {
    const v = r.vr;
    api.dialog(
      'The Chest',
      "Thessaly's chest sits on the third wagon under a tarpaulin: iron-bound, the lid sealed with a gold coin pressed into black wax. Everyone's asleep.",
      [
        { label: 'Leave it be', fn: go },
        {
          label: '🔓 Look inside',
          fn: () => {
            v.chest = 'opened';
            api.save();
            api.dialog(
              'The Chest',
              'You lift the coin out of the wax with a knife. Inside: river stones, packed in straw, and a folded note in a neat, hard hand. "You opened it. I did wonder. T.V."\n\nThere is no way to put the wax back.',
              [{ label: 'Sleep', fn: go }]
            );
          }
        }
      ]
    );
  }
  function vrBribe(api, r, go) {
    const v = r.vr,
      H = HOUSES[v.hunter];
    v.bribe = 'offered';
    api.dialog(
      'A Word by the Well',
      'In the morning, while the oxen are being yoked, a man in a ' +
        H.colour +
        ' coat with ' +
        H.mark +
        ' on the clasp falls into step beside you at the well. "' +
        H.name +
        ' would like a word with Miss Vellacourt. A private one. Tomorrow, at the ford, you stop to look at an ox, for as long as it takes." He lets a purse clink. "' +
        Money.say(VR.bribe) +
        '. Nobody gets hurt. She\'ll be home in a week, a little wiser."',
      [
        {
          label: 'No',
          fn: () => {
            v.bribe = 'refused';
            api.save();
            api.dialog('A Word by the Well', '"Pity," he says, and walks off towards the ford.', [
              { label: 'Ride on', fn: go }
            ]);
          }
        },
        {
          label: '🗣 Tell Thessaly',
          fn: () => {
            v.bribe = 'told';
            api.save();
            api.dialog(
              'A Word by the Well',
              'Thessaly hears you out without a flicker. "' +
                H.short +
                '. Of course." She calls Oddny over and says something short. "Tomorrow, then. We\'ll be ready for them at the ford."',
              [{ label: 'Ride on', fn: go }]
            );
          }
        },
        {
          label: '💰 Take it (' + Money.short(VR.bribe) + ')',
          fn: () => {
            v.bribe = 'taken';
            api.save();
            api.dialog('A Word by the Well', '"Sensible," he says. "Tomorrow, then. At the ford."', [
              { label: 'Ride on', fn: go }
            ]);
          }
        }
      ]
    );
  }
  // the end of her run: her ledger, read out
  function vrGrade(api, r, ok) {
    const v = r.vr,
      s = vrSt(api),
      R = CHARTER.routes[r.route];
    if (v.gone) {
      return '\n\nNobody mentions Thessaly Vellacourt. Her gate on the Hill stands chained, and her guards are not outside it.';
    }
    const mx = guardFull(api),
      kept = v.guards.reduce((t, h) => t + h, 0) / (2 * mx),
      target = VR.thrift * R.legs.length;
    const pts = {
      chest: v.chest === 'sealed' ? 2 : 0,
      guards: kept >= 0.75 ? 2 : kept >= 0.4 ? 1 : 0,
      thrift: v.spent <= target ? 2 : v.spent <= 2 * target ? 1 : 0
    };
    const total = pts.chest + pts.guards + pts.thrift;
    const bad = !ok || v.chest === 'sold' || v.chest === 'given';
    const grade = bad ? 'poor' : total >= VR_GRADE.good ? 'good' : total >= VR_GRADE.fair ? 'fair' : 'poor';
    s.lastGrade = grade;
    s.tries = (s.tries || 0) + 1;
    const lines = [
      'The cargo: ' + (ok ? 'delivered.' : 'lost.'),
      'My chest: ' +
        {
          sealed: 'unopened.',
          opened: 'opened. I know; the wax.',
          sold: "sold, to Brask's cousin, who brought it straight back to me.",
          given: 'handed to the first man with a sword who asked for it.'
        }[v.chest],
      'Brask and Oddny: ' + v.guards.reduce((t, h) => t + h, 0) + ' of ' + 2 * mx + '.',
      'What the road cost: ' + Money.say(v.spent) + ', against the ' + Money.say(target) + ' it should have.'
    ];
    let said;
    if (grade === 'poor') {
      s.stage = 'asked';
      said =
        '"Not yet, I think." She snaps the little ledger shut. "Next run, perhaps. I\'ll choose the roads myself."';
    } else {
      s.stage = 'joined';
      said =
        grade === 'good'
          ? '"Well." She snaps the little ledger shut. "You kept my people whole, my chest shut and my money in my purse. I have hired worse. I have married into worse, nearly." She takes off a glove, finger by finger, and offers her hand like a contract. "We have an arrangement, wizard."'
          : '"Adequate." She snaps the little ledger shut, not quite satisfied. "I have hired better. I have also hired a great deal worse." A glove comes off, finger by finger. "Very well. We have an arrangement. I\'ll be keeping the ledger."';
    }
    return (
      '\n\nThessaly has kept a little ledger of the whole run, and now she reads it out to you in the Charterhouse yard:\n' +
      lines.map(l => '  ' + l).join('\n') +
      (v.bribe === 'refused' || v.bribe === 'told'
        ? '\n  And ' + HOUSES[v.hunter].short + "'s money: not taken."
        : '') +
      '\n\n' +
      said
    );
  }
  // she joins once the graded run is over (called after finishCharter's own dialog)
  function vrJoin(api, r) {
    const v = r.vr,
      s = vrSt(api),
      gs = g(api);
    if (s.stage !== 'joined' || gs.thessJoined) return;
    gs.thessJoined = true;
    const mx = guardFull(api);
    api.addAlly({
      key: 'thessaly',
      wizard: true,
      name: 'Thessaly',
      hp: v.hp,
      guards: v.guards.every(h => h >= mx) ? null : v.guards.slice()
    });
    if (api.regardBy) api.regardBy('thessaly', (s.lastGrade === 'good' ? 2 : 0) - (s.sold ? 2 : 0));
    api.toast('Thessaly Vellacourt joins your companions.');
    api.save();
  }

  // ── Thessaly: the last of the Vellacourts. Her quest is open (docs/gilden-design.md, "Thessaly"). ──
  // She joins you as a companion (docs/companions-design.md) after a good Vellacourt run (above), which she asks
  // for once one of the great houses trusts you (THESS_JOIN):
  // a wizard the houses let into their counting-rooms is her way in, to find their weak places and bring them
  // down, so the Vellacourts rise again. Brask and Oddny come too: her guards go wherever she goes, and fight as
  // her bodyguards (they fall in a fight but get up for the next).
  const THESS_JOIN = 6; // Trusted with any house
  const thessReady = api => HKEYS.some(h => stand(api, h) >= THESS_JOIN);
  function thessalyTalk(n, api) {
    const s = g(api),
      first = !s.metThess;
    s.metThess = true;
    api.save();
    const ponderMet = !!(api.quest('met') || {}).ponder;
    const ready = thessReady(api);
    const vr = s.vr || {};
    const choices = [];
    // back from where you sold her: Bitter, and she won't ride again till you've paid her price
    if (vr.stage === 'taken') {
      const price = VR.bribe * VR.price;
      return api.dialog(
        title(n, api),
        'Thessaly is back at her gate, a bruise yellowing on one cheekbone. Brask won\'t look at you; Oddny looks at nothing else. "' +
          HOUSES[vr.hunter || 'varenne'].name +
          ' kept me a week in a counting-house attic, asking about my father, and then let me go, because I had nothing they wanted. Brask and Oddny got me as far as the Ore Gate." A thin smile. "You sold me for ' +
          Money.say(VR.bribe) +
          '. If you want me to ride with you again, wizard, you can pay me what they paid you, and the same again for the insult."',
        [
          {
            label: '💰 Pay her price (' + Money.short(price) + ')',
            disabled: api.purse() < price,
            fn: () => {
              api.addMoney(-price);
              vr.stage = 'asked';
              api.save();
              api.dialog(
                title(n, api),
                'She counts it twice, slowly, in front of you. "Next run, then. I\'ll be at the Ore Gate. And this time, wizard, look at the ox before we reach the ford."',
                [{ label: 'Good day' }]
              );
            }
          },
          { label: 'Not now' }
        ]
      );
    }
    if (ready && vr.stage === 'asked')
      choices.push({
        label: '🐎 About the run',
        fn: () =>
          api.dialog(
            title(n, api),
            (s.lastGrade === 'poor' ? '"I said not yet. I didn\'t say never." ' : '') +
              "\"Take a charter at Pollock's board, any house's, any road. I'll be at the Ore Gate when the wagons roll, with Brask, Oddny and a chest of mine. Keep my people whole, my chest shut and my money in my purse, and we'll talk about an arrangement.\"",
            [{ label: 'Good day' }]
          )
      });
    else if (ready)
      choices.push({
        label: '🤝 Travel together',
        fn: () =>
          api.dialog(
            title(n, api),
            '"' +
              HOUSES[HKEYS.filter(h => stand(api, h) >= THESS_JOIN)[0]].name +
              " trusts you. They let you into the yard, they let you see the ledgers upside down. Soon they'll let you into the counting-room.\" She closes her ledger, which isn't hers. \"Seven years I've stood at this gate waiting for someone the houses would let in. You might do. But I don't hire a wizard on a house's word.\" A cool look. \"Take me with you on your next run. As cargo, if you must. Brask and Oddny come too, and so does a chest of mine. Every house on the Hill will know a Vellacourt is on the road, and some of them would like me off it. Let's see what you're worth.\"",
            [
              {
                label: '🐎 Agreed: the next charter',
                fn: () => {
                  s.vr = { stage: 'asked' };
                  api.save();
                  api.dialog(
                    title(n, api),
                    "\"Pollock's board, then. I'll be at the Ore Gate.\" She makes a note in her little ledger. You get the feeling it's about you.",
                    [{ label: 'Good day' }]
                  );
                }
              },
              { label: 'Not yet' }
            ]
          )
      });
    choices.push(
      {
        label: '📜 What happened to your house?',
        fn: () =>
          api.dialog(
            title(n, api),
            '"Every ship we had, one night, in a calm sea. Nobody drowns a whole fleet by accident." She doesn\'t say who. "Ashcombe bought our quay. Varenne bought our ships\' names and sailed new hulls under them. Quarrender bought our debts, which was the cleverest of the three. One of them did it. Possibly all of them. I mean to know which, and then I mean to have it all back." A cool smile. "When you\'ve earned enough of their trust to be let into their counting-rooms, come and see me. I\'ll have work for you."',
            [{ label: 'Good luck' }]
          )
      },
      { label: 'Good day' }
    );
    api.dialog(
      title(n, api),
      (first
        ? 'A young woman in a gold-threaded gown, not a hair out of place, standing outside a chained gate as if she owned it. She does. "Thessaly Vellacourt. Of House Vellacourt, which you won\'t find in the Golden Ledger: somebody cut us out with a razor." She glances at the chain. "Seven years ago we were the fourth great house of Gilden. Then my father\'s ships went down in one night, all of them, and by morning the other three had our debts, our quay and our name. I have kept two things. This gate, and a list."'
        : ready
          ? 'Thessaly looks up from a ledger that isn\'t hers. "Wizard. I hear a great house has started to trust you. Come here, we should talk."'
          : 'Thessaly is reading a ledger that isn\'t hers, upside down, from across the street. "Still here, wizard? Good."') +
        (s.done && first
          ? ' "You\'ve been riding charters for the houses. I know: I know everything that crosses Pollock\'s ledger. That makes you useful."'
          : '') +
        (ponderMet
          ? ' Her eyes narrow. "You were at Wrenford. Did you meet a boy there called Ponder? He has something of mine. Tell him I\'m coming for it."'
          : ''),
      choices
    );
  }

  // ── on the map ──
  function inspect() {
    return false;
  }
  // an Enemy house's bravos jump you in Gilden, at most once a day
  function onMap(api) {
    if (api.mapId() !== 'gilden') return;
    const s = g(api);
    if (TQ()) TQ().onMap(api);
    if (!s.welcomed) {
      s.welcomed = true;
      api.toast('Gilden. The charter board is in the Caravanserai, just inside the Ore Gate.');
    }
    if (s.run) {
      setTimeout(() => {
        const run = g(api).run;
        if (api.mapId() !== 'gilden' || !run) return; // moved on (a door, the road) or the run is over
        api.dialog(
          'Your Caravan',
          'The ' + HOUSES[run.house].short + ' wagons are waiting for you in the Caravanserai.',
          [{ label: '🐎 On the road', fn: () => runLeg(api) }]
        );
      }, 900);
      return;
    }
    const enemy = HKEYS.filter(h => stand(api, h) <= -6).sort((a, b) => stand(api, a) - stand(api, b))[0];
    if (!enemy || s.run) return;
    if (s.bravoAt && Date.now() - s.bravoAt < CHARTER.bravoMs) return;
    const H = HOUSES[enemy];
    setTimeout(() => {
      // still in Gilden's streets (not through a door or off on the road), and nobody's jumped you meanwhile
      const q = g(api);
      if (api.mapId() !== 'gilden' || q.run) return;
      if (q.bravoAt && Date.now() - q.bravoAt < CHARTER.bravoMs) return;
      q.bravoAt = Date.now();
      api.dialog(
        'Bravos of ' + H.name,
        'Three men in ' +
          H.colour +
          ' sashes step out of an alley and spread across the street. "' +
          H.name +
          ' sends its regards, wizard. You were warned."',
        [
          {
            label: '⚔ Fight',
            fn: () =>
              api.battle({
                title: 'Bravos of ' + H.name + '!',
                foes: [
                  ...(api.chars[hireKey(enemy)] ? [{ key: hireKey(enemy), wizard: true }] : []),
                  { key: 'soldier', level: 1, name: H.short + ' Bravo' },
                  { key: 'soldier', level: 1, name: H.short + ' Bravo' }
                ].slice(0, 3),
                text: {
                  win: 'The bravos limp off to tell ' + H.short + ' what happened.',
                  lose: 'They leave you in the gutter with a bruise in ' + H.colour + '.'
                },
                onWin: () => {
                  api.addMoney(Money.s(8));
                  api.toast("+8 shillings from the bravos' purses. " + H.short + ' will not like this.');
                },
                onLose: () => {
                  const t = Math.min(api.purse(), Money.s(15));
                  api.addMoney(-t);
                  api.toast(H.short + "'s bravos took " + Money.say(t) + ' from you.');
                }
              })
          }
        ]
      );
    }, 1600);
  }
  // a line for the satchel's journal
  function journal(api) {
    const s = api.quest('gilden');
    if (!s.st) return '';
    syncHouses(s);
    const out = ['Gilden: ' + HKEYS.map(h => standLine(api, h)).join(', ') + '.'];
    const tq = TQ() && TQ().journal(api);
    if (tq) out.push(tq);
    if (s.done || s.lost)
      out.push(
        'Charters: ' +
          (s.done || 0) +
          ' run' +
          (s.done === 1 ? '' : 's') +
          (s.lost ? ', ' + s.lost + ' lost' : '') +
          '.'
      );
    if (s.metThess && !s.thessJoined)
      out.push(
        s.vr && s.vr.stage === 'asked'
          ? 'Thessaly Vellacourt rides on your next charter: keep her guards whole, her chest shut and the road cheap.'
          : s.vr && s.vr.stage === 'taken'
            ? 'You sold Thessaly Vellacourt to ' +
              HOUSES[s.vr.hunter || 'varenne'].short +
              '. She will want her price.'
            : HKEYS.some(h => (s.st[h] || 0) >= THESS_JOIN)
              ? 'A great house trusts you now: Thessaly Vellacourt wants a word at her gate.'
              : 'Thessaly Vellacourt wants work done once a great house trusts you.'
      );
    if (s.narrows && s.narrows.runs)
      out.push(
        'The Narrows: ' +
          s.narrows.won +
          ' run' +
          (s.narrows.won === 1 ? '' : 's') +
          ' past the Teeth with Captain Crake' +
          (s.narrows.lost ? ', ' + s.narrows.lost + ' failed' : '') +
          '.'
      );
    else if (s.narrows && s.narrows.met)
      out.push('Captain Crake of the Kittiwake wants a wizard to help her run the Varg picket.');
    return out.join(' ');
  }

  window.ExploreGilden = {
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
    journal,
    PEOPLE,
    HOUSES,
    MAGI,
    CHARTER,
    // Thessaly's quest: her choices when you talk to her in your party; does House Vellacourt stand again?
    allyChoices: (al, api) => (TQ() ? TQ().allyChoices(al, api) : []),
    houseStands: api => !!(g(api).thess && g(api).thess.rebuilt),
    // what js/explore_thessaly.js needs from in here
    _core: { g, stand, shift, tierOf, standLine, hireKey, title, narrows, syncHouses, HOUSES, CHARTER },
    // for tests
    _stand: (api, h, v) => (g(api).st[h] = v)
  };
})();
