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
  const dlg = Dialogue.book('gilden'); // the words: dialogue/gilden.md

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
      mark: dlg('HOUSES.ashcombe.mark'),
      trade: dlg('HOUSES.ashcombe.trade'),
      rival: 'varenne',
      colour: 'red',
      hireCol: '#e8705f', // brighter than his robe's crimson, so his name can be read on the dark
      hireGlow: { x: 0.903, y: 0.14, r: 0.045 }, // the flame in his hand: his staff's head is plain iron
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
      mark: dlg('HOUSES.varenne.mark'),
      trade: dlg('HOUSES.varenne.trade'),
      rival: 'quarrender',
      colour: 'blue',
      hireCol: '#62c6c8', // brighter than her robe's teal, so her name can be read on the dark
      hireGlow: { x: 0.132, y: 0.087, r: 0.055, col: '#4fd6dc' }, // the netted glass float on her staff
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
      mark: dlg('HOUSES.quarrender.mark'),
      trade: dlg('HOUSES.quarrender.trade'),
      rival: 'ashcombe',
      colour: 'purple',
      hireCol: '#b98fe0', // brighter than his robe's purple, so his name can be read on the dark
      hireGlow: { x: 0.874, y: 0.12, r: 0.045 }, // the wind in his hand: his staff's head is a brass propeller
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
    mark: dlg('vellacourt.a-gold-coin'),
    trade: dlg('vellacourt.ships-again-and-whatever-pays'),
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
    },
    hireCol: '#a58be0', // her name and panel: her robe's midnight blue can't be read on the dark
    hireGlow: { x: 0.098, y: 0.09, r: 0.04, col: '#b066ff' } // her own art's crystal (the stand-in's staff is elsewhere)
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
    [-6, 'Enemy', dlg('TIERS.their-bravos-will-come-for')],
    [-3, 'Cold', dlg('TIERS.they-wont-hire-you-and')],
    [3, 'Neutral', dlg('TIERS.business-is-business')],
    [6, 'Trusted', dlg('TIERS.they-offer-you-their-better')],
    [11, 'Favoured', dlg('TIERS.their-house-wizard-may-ride')]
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
    ashcombe: dlg.list('CARGO.ashcombe'),
    varenne: dlg.list('CARGO.varenne'),
    quarrender: dlg.list('CARGO.quarrender'),
    vellacourt: dlg.list('CARGO.vellacourt')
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
    // wards) and beats you hand to hand: his Forge-Fists put fire in every Attack (aiBrawler, js/duel).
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
    // Thessaly once she's joined you: she's in your party, or waiting at her gate as a companion (js/explore/)
    if (n.role === 'thessaly' && g(api).thessJoined) return true;
    // on the road with your caravan, or carried off by a house you sold her to (the Vellacourt run)
    const vr = g(api).vr;
    if ((n.role === 'thessaly' || n.role === 'gd_guard1' || n.role === 'gd_guard2') && vr) {
      if (vr.stage === 'riding' && g(api).run) return true;
      if (vr.stage === 'taken' && api.elapsed && api.elapsed() < vr.back) return true;
    }
    // her guards go wherever she goes: off with her in your party (they walk behind her, js/explore/)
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
    // all four, whether or not House Vellacourt stands yet: it can be restored after this has run
    const hires = Object.keys(HOUSES);
    await PH().probe(
      Object.keys(PEOPLE).concat(hires.map(hireKey), Object.keys(MAGI), ['arena_gilden', 'arena_deck'])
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
    for (const h of hires)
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
                    PH().real(hireKey(h)) && H.hireGlow && d.glow
                      ? { glow: Object.assign({}, d.glow, H.hireGlow) }
                      : {},
                    H.hireCol ? { col: H.hireCol } : {},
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
    const base = () => {
      if (TQ() && TQ().talk(n, api, () => baseTalk(n, api))) return;
      baseTalk(n, api);
    };
    // the Deadfall Licence, after Sylvara's quest (js/explore_sylvara.js)
    if (window.SylvaraQuest && SylvaraQuest.gilden(n, api, base)) return;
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
        return say(dlg('baseTalk.gd_guard1.a-broad-varg-in-a'));
      case 'gd_guard2':
        return say(dlg('baseTalk.gd_guard2.a-woman-in-a-battered'));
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
    say(dlg('baseTalk.a-nod', { me }));
  }

  function headTalk(n, api, h) {
    const H = HOUSES[h],
      v = stand(api, h),
      t = tierOf(v),
      purse = api.purse();
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const intro = {
      ashcombe: dlg('headTalk.a-small-upright-old-woman'),
      varenne: dlg('headTalk.a-sleek-man-in-midnight'),
      quarrender: dlg('headTalk.a-woman-in-violet-counting')
    }[h];
    const mood = [
      ' ' + dlg('headTalk.you-have-a-nerve-walking'),
      ' ' + dlg('headTalk.i-know-your-name-wizard'),
      ' ' + dlg('headTalk.the-charterhouse-posts-our-runs'),
      ' ' + dlg('headTalk.youve-done-well-by-us'),
      ' ' + dlg('headTalk.youre-one-of-ours-now')
    ][t];
    const ch = [];
    if (v < 0)
      ch.push({
        label: dlg('headTalk.a-gift-to-mend-things', { gift: Money.say(CHARTER.gift) }),
        disabled: purse < CHARTER.gift,
        fn: () => {
          api.addMoney(-CHARTER.gift);
          shift(api, h, 1);
          api.save();
          api.toast(dlg('headTalk.accepts-your-gift', { h: H.name, standLine: standLine(api, h) }));
        }
      });
    ch.push(
      { label: dlg('headTalk.the-houses-of-gilden'), fn: () => housesExplain(n, api) },
      { label: dlg('headTalk.good-day') }
    );
    say(intro + mood, ch);
  }

  function magusTalk(n, api, h) {
    const H = HOUSES[h],
      v = stand(api, h);
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const line = {
      ashcombe: dlg.list('magusTalk.a-huge-orc-in-a'),
      varenne: dlg.list('magusTalk.a-grey-furred-varg-woman'),
      quarrender: dlg.list('magusTalk.a-small-gnome-in-a')
    }[h];
    if (line) say(line[v <= -3 ? 1 : 0]);
  }

  function housesExplain(n, api) {
    const s = g(api);
    api.dialog(
      'The Houses of Gilden',
      dlg('housesExplain.ride-a-charter-for-one', {
        HKEYS: HKEYS.map(h =>
          dlg('housesExplain.feuds-hardest-with-you-stand', {
            houses: HOUSES[h].name,
            mark: HOUSES[h].mark,
            trade: HOUSES[h].trade,
            short: HOUSES[HOUSES[h].rival].short,
            TIER_NAME: TIER_NAME(stand(api, h))
          })
        ).join('\n\n'),
        either: Object.keys(s.sponsors).length
          ? '\n\n' +
            dlg('housesExplain.you-have-caught-paying-bandits', {
              keys: Object.keys(s.sponsors)
                .map(h => HOUSES[h].short)
                .join(' and ')
            })
          : ''
      })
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
      return say(dlg('charterTalk.your-wagons-are-still-in', { short: HOUSES[s.run.house].short }), [
        { label: dlg('charterTalk.on-the-road'), fn: () => runLeg(api) },
        { label: dlg('charterTalk.not-yet') }
      ]);
    const intro = dlg('charterTalk.a-grey-man-with-a', {
      either: s.done
        ? dlg('charterTalk.on-your-page-wizard', {
            done: s.done,
            run: s.done === 1 ? ' run' : ' runs',
            either: s.lost ? dlg('charterTalk.cargo-lost', { lost: s.lost }) : ''
          })
        : dlg('charterTalk.your-page-is-empty-lets')
    });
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
          ? '\n\n' + dlg('charterTalk.todays-charters-how-bad-the')
          : '\n\n' + dlg('charterTalk.nothing-for-you-today-come')) +
        (cold.length
          ? '\n\n' +
            dlg('charterTalk.have-you-on-their-wagons', {
              cold: cold.map(h => HOUSES[h].short).join(' and '),
              wont: cold.length > 1 ? ' ' + dlg('charterTalk.wont') : ' ' + dlg('charterTalk.wont')
            })
          : ''),
      ch.concat([
        { label: dlg('charterTalk.how-charters-work'), fn: () => charterHelp(n, api) },
        { label: dlg('charterTalk.not-today') }
      ])
    );
  }
  function charterHelp(n, api) {
    api.dialog(title(n, api), dlg('charterHelp.you-ride-with-the-wagons'), [
      { label: dlg('charterHelp.back-to-the-board'), fn: () => charterTalk(n, api) }
    ]);
  }
  function offerDetail(n, api, o) {
    const H = HOUSES[o.house],
      R = CHARTER.routes[o.route];
    const odds = Math.round(ambushOdds(api, o) * 100);
    api.dialog(
      title(n, api),
      dlg('offerDetail.pollock-reads-it-off-the', {
        h: H.name,
        r: R.name,
        cargo: o.cargo,
        legs_length: R.legs.length,
        either:
          R.stops.length > 1
            ? dlg('offerDetail.nights-at', { stops: R.stops.join(', ') })
            : dlg('offerDetail.a-night-at', { stops: R.stops[0] }),
        pay: Money.say(o.pay),
        either2:
          odds >= 60
            ? dlg('offerDetail.id-say-itll-be-hit')
            : odds >= 40
              ? dlg('offerDetail.even-odds-you-meet-someone')
              : dlg('offerDetail.a-quiet-road-if-youre'),
        short: H.short,
        gain: CHARTER.gain,
        short2: HOUSES[H.rival].short,
        rivalLoss: CHARTER.rivalLoss,
        short3: HOUSES[HKEYS.find(k => k !== o.house && k !== H.rival)].short,
        otherLoss: CHARTER.otherLoss,
        either3:
          vrSt(api) && vrSt(api).stage === 'asked'
            ? '\n\n' + dlg('offerDetail.thessaly-vellacourt-rides-with-this')
            : ''
      }),
      [
        { label: dlg('offerDetail.take-the-charter-leaves-at'), fn: () => startCharter(api, o) },
        { label: dlg('offerDetail.back-to-the-board'), fn: () => charterTalk(n, api) }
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
      dlg('startCharter.you-sleep-in-the-charterhouse', {
        either: t ? ' ' + dlg('startCharter.and-wake-at', { t }) : '',
        cargo: o.cargo,
        mark: HOUSES[o.house].mark,
        short: HOUSES[o.house].short,
        either2: vr ? '\n\n' + dlg('startCharter.thessaly-is-waiting-under-the') : ''
      }),
      [{ label: dlg('startCharter.on-the-road'), fn: () => runLeg(api) }]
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
        dlg('runLeg.the-wagons-pull-into-at', {
          stop,
          either:
            stop === 'Hollowmere'
              ? dlg('runLeg.the-cargo-is-unloaded-at')
              : dlg('runLeg.the-wheatsheaf-puts-you-in'),
          either2: t ? ' ' + dlg('runLeg.and-wake-at', { t }) : '',
          either3: r.vr && r.vr.note ? '\n\n' + r.vr.note : ''
        }),
        [
          {
            label: dlg('runLeg.on-the-road'),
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
        [{ label: dlg('runLeg.ride-on'), fn: arrive }]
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
        (by ? ' ' + dlg('runLeg.among-them-a-mage-in', { colour: by.colour, mark: by.mark }) : '') +
        (A.allies[0] && A.allies[0].wizard && A.allies[0].key !== 'thessaly'
          ? ' ' +
            dlg('runLeg.riding-with-the-caravan-steps', {
              properName: properName(api.chars[A.allies[0].key].name)
            })
          : '') +
        (v && v.chest === 'sealed' ? ' ' + dlg('runLeg.their-leader-points-his-sword') : ''),
      [
        ...(v && v.chest === 'sealed'
          ? [
              {
                label: dlg('runLeg.give-them-thessalys-chest'),
                fn: () => {
                  v.chest = 'given';
                  r.hit = false;
                  api.save();
                  api.dialog('The Chest', dlg('runLeg.brask-at-a-look-from'), [
                    { label: dlg('runLeg.ride-on'), fn: arrive }
                  ]);
                }
              }
            ]
          : []),
        {
          label: dlg('runLeg.defend-the-wagons'),
          fn: () =>
            api.battle({
              foes: A.foes,
              allies: A.allies,
              arena: 'road',
              report: v ? vrReport(api, v, A.allies) : null,
              text: {
                win: dlg('runLeg.the-bandits-break-and-run'),
                lose: dlg('runLeg.the-wagons-are-gone-and')
              },
              onWin: () => {
                const loot =
                  Money.s(3 + Math.floor(Math.random() * 6) * r.danger) + Math.floor(Math.random() * 12);
                r.hit = false; // fought off: the rest of this leg is quiet, even if the run is picked up again
                api.addMoney(loot);
                if (A.angry) g(api).sponsors[A.angry] = true;
                api.save();
                api.dialog(
                  'After the Fight',
                  dlg('runLeg.you-go-through-the-bandits', {
                    loot: Money.say(loot),
                    either: A.angry
                      ? dlg('runLeg.and-a-purse-of-new', {
                          mark: HOUSES[A.angry].mark,
                          houses: HOUSES[A.angry].name
                        })
                      : dlg('runLeg.and-nothing-to-say-who')
                  }),
                  [{ label: dlg('runLeg.ride-on'), fn: arrive }]
                );
              },
              onLose: () => finishCharter(api, false)
            })
        }
      ]
    );
  }
  const P_QUIET = dlg.list('P_QUIET.a-long-day-on-the');
  const P_AMBUSH = dlg.list('P_AMBUSH.a-tree-across-the-road');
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
        ? dlg('finishCharter.the-wagons-roll-in-under', {
            pay: Money.say(r.pay),
            either: extra ? ' ' + extra : '',
            HKEYS: HKEYS.map(h => standLine(api, h)).join('\n'),
            vrText
          })
        : dlg('finishCharter.you-come-round-in-a', { h: H.name, standLine: standLine(api, r.house), vrText }),
      []
    );
    if (r.vr) vrJoin(api, r);
  }

  // ── passage: by sea, and by air ──
  // fares in pennies (js/money.js)
  const SAILINGS = [
    ['Halemouth, Stillmark', 2, Money.c(2), dlg('SAILINGS.magic-is-banned-they-search')],
    [
      dlg('SAILINGS.brassmouth-the-brazen-dominion'),
      5,
      Money.c(3) + Money.s(10),
      dlg('SAILINGS.they-draft-wizards-there-mind')
    ],
    [dlg('SAILINGS.the-reaver-isles'), 4, Money.c(4) + Money.s(10), dlg('SAILINGS.the-varg-sea-toll-covers')]
  ];
  const FLIGHTS = [
    [dlg('FLIGHTS.grukmoot-the-tuskholds'), 3, Money.c(12) + Money.s(10)],
    [dlg('FLIGHTS.gimbal-gimbaldry-by-the-long'), 6, Money.c(20)]
  ];
  const fare = (price, off) => Math.round((price * off) / Money.S) * Money.S; // to the shilling
  function harbourTalk(n, api) {
    const v = stand(api, 'varenne'),
      off = v >= 3 ? 0.8 : v <= -3 ? 1.5 : 1;
    api.dialog(
      title(n, api),
      dlg('harbourTalk.a-weathered-woman-with-a', {
        SAILINGS: SAILINGS.map(
          ([to, days, price, note]) =>
            '• ' + to + ': ' + days + ' days, ' + Money.say(fare(price, off)) + ' (' + note + ')'
        ).join('\n'),
        either:
          off !== 1
            ? '\n\n' +
              (off < 1
                ? dlg('harbourTalk.varennes-friends-sail-cheaper')
                : dlg('harbourTalk.varennes-ships-charge-their-enemies'))
            : ''
      }),
      [{ label: dlg('harbourTalk.pit-boat', { fare: Money.short(PIT_FARE) }), fn: () => pitBoat(api) }]
        .concat(
          SAILINGS.map(([to, , price]) => ({
            label: '⛵ ' + to + ' (' + Money.short(fare(price, off)) + ')',
            disabled: true
          }))
        )
        .concat([{ label: dlg('harbourTalk.not-today') }])
    );
  }
  // the one ship that sails now: the Xangar pit-boat, across the Narrows to the Red Wallow (maps/xangar_pit.json);
  // not Varenne's, so no house's prices. The way back is the bookmaker's (js/explore_pit.js).
  const PIT_FARE = Money.s(15);
  function pitBoat(api) {
    if (api.kid()) return api.dialog(dlg('pitBoat.the-xangar-pit-boat'), dlg('pitBoat.not-for-little-ones'));
    if (api.purse() < PIT_FARE)
      return api.dialog(
        dlg('pitBoat.the-xangar-pit-boat'),
        dlg('pitBoat.short', { fare: Money.say(PIT_FARE) })
      );
    api.addMoney(-PIT_FARE);
    api.sleep('camp'); // a night's crossing in a hammock below deck
    api.enterMap('xangar_pit', 'sand');
    api.toast(dlg('pitBoat.you-come-ashore'));
  }
  function skyTalk(n, api) {
    const v = stand(api, 'quarrender'),
      off = v >= 6 ? 0.8 : v <= -3 ? 1.5 : 1;
    api.dialog(
      title(n, api),
      dlg('skyTalk.a-gnome-on-a-tall', {
        FLIGHTS: FLIGHTS.map(([to, days, price]) =>
          dlg('skyTalk.days-aloft', { to, days, fare: Money.say(fare(price, off)) })
        ).join('\n'),
        purse: Money.say(api.purse()),
        either:
          api.purse() >= fare(FLIGHTS[0][2], off) ? dlg('skyTalk.thats-a-ticket') : dlg('skyTalk.keep-saving')
      }),
      FLIGHTS.map(([to, , price]) => ({
        label: '🎈 ' + to + ' (' + Money.short(fare(price, off)) + ')',
        disabled: true
      })).concat([{ label: dlg('skyTalk.not-today') }])
    );
  }
  // the fishwife hears everything said on the quay: how the houses think of you, and who paid the bandits
  function fishwifeTalk(n, api) {
    const s = g(api);
    const worst = HKEYS.slice().sort((a, b) => stand(api, a) - stand(api, b))[0];
    api.dialog(
      title(n, api),
      dlg('fishwifeTalk.a-broad-woman-gutting-herring', {
        HKEYS: HKEYS.map(h => '• ' + standLine(api, h) + ': ' + TIERS[tierOf(stand(api, h))][2] + '.').join(
          '\n'
        ),
        either:
          stand(api, worst) <= -3
            ? dlg('fishwifeTalk.s-men-have-been-drinking', { short: HOUSES[worst].short })
            : s.done
              ? dlg('fishwifeTalk.pollock-says-you-ride-a')
              : dlg('fishwifeTalk.nobody-knows-you-yet-enjoy')
      }),
      [{ label: dlg('fishwifeTalk.thank-you') }]
    );
  }

  // ── the apothecary: healing potions for sale (Gilden's only seller; Corvanthe has none at all) ──
  const APOTHECARY_PRICE = 15; // shillings a healing draught: dearer than Wrenford's Widow Coyle, it's Gilden
  const APOTHECARY_HEALING = [
    ['potionLesser', 8],
    ['potion', APOTHECARY_PRICE],
    ['remedyLesser', 10],
    ['remedy', 17],
    ['antidote', 1]
  ];
  const APOTHECARY_ELIXIRS = [
    ['manaDraught', 14],
    ['frostTonic', 12],
    ['emberTonic', 15],
    ['fleetfoot', 9]
  ];
  function apothecaryTalk(n, api) {
    const choices = [];
    // a licensed dealer: a bigger shelf than anyone's, every two days, and dearer (DEALERS.quarle in js/explore/items/dealers.js)
    if (api.shelfChoice)
      APOTHECARY_HEALING.forEach(([id, sh]) => choices.push(api.shelfChoice('quarle', id, Money.s(sh))));
    else if (api.potionChoice) choices.push(api.potionChoice(Money.s(APOTHECARY_PRICE)));
    // and a few elixirs (docs/potions-design.md, "Elixirs"): the dear end of the shelf
    if (api.shelfChoice)
      APOTHECARY_ELIXIRS.forEach(([id, sh]) =>
        choices.push(
          api.shelfChoice(
            'quarle',
            id,
            Money.s(sh),
            dlg('apothecaryTalk.quarle-wraps-the-in-paper', { item: api.itemName(id) })
          )
        )
      );
    else if (api.itemName)
      APOTHECARY_ELIXIRS.forEach(([id, sh]) => {
        const p = Money.s(sh);
        choices.push({
          label: dlg('apothecaryTalk.buy', { item: api.itemName(id), price: Money.say(p) }),
          disabled: api.purse() < p,
          fn: () => {
            api.addMoney(-p);
            api.addItem(id, 1);
            api.save();
            api.toast(dlg('apothecaryTalk.quarle-wraps-the-in-paper', { item: api.itemName(id) }));
          }
        });
      });
    const d = api.dressingChoice && api.dressingChoice(5); // Gilden prices: a penny dearer
    if (d) choices.push(d);
    choices.push({ label: dlg('apothecaryTalk.not-today') });
    api.dialog(title(n, api), dlg('apothecaryTalk.a-thin-old-man-behind', { APOTHECARY_PRICE }), choices);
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
            return dlg('crakeTalk.word-gets-round-the-quay', { either: v > 0 ? '+' : '', v });
          }
          if (res.how !== 'turned') q.lost++;
          api.save();
          return null;
        }
      });
    const intro = first
      ? dlg('crakeTalk.a-lean-woman-in-a')
      : q.won
        ? dlg('crakeTalk.the-kittiwakes-loaded-again-crake', {
            wizName: api.wizName(),
            won: q.won,
            s: q.won === 1 ? '' : 's'
          })
        : dlg('crakeTalk.still-here-the-lugger-waits');
    api.dialog(title(n, api), intro, [
      { label: dlg('crakeTalk.run-the-narrows-with-her'), fn: go },
      {
        label: dlg('crakeTalk.the-sea-toll'),
        fn: () =>
          api.dialog(title(n, api), dlg('crakeTalk.the-varg-have-taken-toll'), [
            { label: dlg('crakeTalk.lets-go'), fn: go },
            { label: dlg('crakeTalk.not-now') }
          ])
      },
      ...(api.shelfChoice && !api.kid()
        ? [{ label: dlg('crakeTalk.anything-else-aboard'), fn: () => crakeShelf(n, api) }]
        : []),
      { label: dlg('crakeTalk.not-now') }
    ]);
  }
  // Crake's other cargo (docs/potions-design.md, "Poisons"): the only poisons sold in Albra, no questions asked
  const CRAKE_POISONS = [
    ['bladeVenom', 10],
    ['vialWeak', 8],
    ['vialSap', 8]
  ];
  function crakeShelf(n, api) {
    api.dialog(
      title(n, api),
      dlg('crakeTalk.she-lifts-a-loose-plank'),
      CRAKE_POISONS.map(([id, sh]) =>
        api.shelfChoice('crake', id, Money.s(sh), dlg('crakeTalk.never-had-it-from-me'))
      ).concat({ label: dlg('crakeTalk.not-now') })
    );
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
    thrift: 6, // pennies a leg: what she reckons the road should cost
    bribe: Money.c(3), // what a house offers you to look away
    price: 4, // her price to ride again after you sold her: the bribe four times over (she is proud)
    backDays: 7, // game days before she's back at her gate after she was taken
    mend: 0.1 // her guards mend a bed's share each night on the road (mendGuards in js/explore/health/guards_and_armour.js)
  };
  // her advice for a leg: `truth` good roads are safer and cheaper; the others are for her
  const VR_ADVICE = [
    {
      id: 'fallow',
      truth: 'good',
      says: dlg('VR_ADVICE.fallow.says'),
      odds: 0.5,
      cost: 0,
      after: dlg('VR_ADVICE.fallow.after')
    },
    {
      id: 'tenpenny',
      truth: 'good',
      says: dlg('VR_ADVICE.tenpenny.says'),
      odds: 0.5,
      cost: 0,
      after: dlg('VR_ADVICE.tenpenny.after')
    },
    {
      id: 'night',
      truth: 'good',
      says: dlg('VR_ADVICE.night.says'),
      odds: 0.6,
      cost: 0,
      after: dlg('VR_ADVICE.night.after')
    },
    {
      id: 'yards',
      truth: 'selfish',
      says: dlg('VR_ADVICE.yards.says'),
      odds: 1,
      cost: 8,
      hours: 2,
      after: dlg('VR_ADVICE.yards.after')
    },
    {
      id: 'copley',
      truth: 'selfish',
      says: dlg('VR_ADVICE.copley.says'),
      odds: 1.3,
      cost: 12,
      after: dlg('VR_ADVICE.copley.after')
    },
    {
      id: 'chapel',
      truth: 'selfish',
      says: dlg('VR_ADVICE.chapel.says'),
      odds: 1,
      cost: 6,
      hours: 1,
      after: dlg('VR_ADVICE.chapel.after')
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
        label: dlg('vrAdvise.her-road'),
        fn: () => {
          v.adv[r.leg] = a.id;
          v.spent += a.cost;
          if (a.hours) api.passTime(a.hours * 60);
          api.save();
          go();
        }
      },
      {
        label: dlg('vrAdvise.the-carters-road-in-tolls', { toll: Money.short(VR.toll) }),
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
      dlg('vrHunters.on-every-clasp-they-want', {
        either:
          v.bribe === 'told'
            ? dlg('vrHunters.thessaly-was-ready-for-them', { colour: H.colour, n })
            : dlg('vrHunters.at-the-ford-riders-in', { colour: H.colour }),
        mark: H.mark
      }),
      [
        {
          label: dlg('vrHunters.stand-by-her'),
          fn: () =>
            api.battle({
              title: 'They came for her!',
              foes,
              allies,
              arena: 'road',
              text: {
                win: dlg('vrHunters.the-riders-break-one-of', { short: H.short }),
                lose: dlg('vrHunters.they-take-the-wagons-and')
              },
              report: vrReport(api, v, allies),
              onWin: () => {
                r.hit = false;
                if (H) g(api).sponsors[v.hunter] = true;
                api.save();
                api.dialog(
                  'After the Fight',
                  v.bribe === 'told'
                    ? dlg('vrHunters.thessaly-wipes-her-knife-on', { colour: H.colour })
                    : dlg('vrHunters.thessaly-kneels-by-the-one'),
                  [{ label: dlg('vrHunters.ride-on'), fn: arrive }]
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
      dlg('vrTaken.you-stop-to-see-to', { colour: H.colour, bribe: Money.say(VR.bribe) }),
      [{ label: dlg('vrTaken.ride-on'), fn: arrive }]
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
      dlg('vrBuyer.late-when-the-carters-are', { price: Money.say(price) }),
      [
        {
          label: dlg('vrBuyer.no'),
          fn: () => {
            api.dialog('A Man in the Hayloft', dlg('vrBuyer.he-shrugs-climbs-down-and'), [
              { label: dlg('vrBuyer.sleep'), fn: go }
            ]);
          }
        },
        {
          label: dlg('vrBuyer.sell-it', { price: Money.short(price) }),
          fn: () => {
            v.chest = 'sold';
            api.addMoney(price);
            api.save();
            api.dialog('A Man in the Hayloft', dlg('vrBuyer.he-counts-the-coins-into'), [
              { label: dlg('vrBuyer.ride-on'), fn: go }
            ]);
          }
        }
      ]
    );
  }
  function vrPeek(api, r, go) {
    const v = r.vr;
    api.dialog('The Chest', dlg('vrPeek.thessalys-chest-sits-on-the'), [
      { label: dlg('vrPeek.leave-it-be'), fn: go },
      {
        label: dlg('vrPeek.look-inside'),
        fn: () => {
          v.chest = 'opened';
          api.save();
          api.dialog('The Chest', dlg('vrPeek.you-lift-the-coin-out'), [
            { label: dlg('vrPeek.sleep'), fn: go }
          ]);
        }
      }
    ]);
  }
  function vrBribe(api, r, go) {
    const v = r.vr,
      H = HOUSES[v.hunter];
    v.bribe = 'offered';
    api.dialog(
      'A Word by the Well',
      dlg('vrBribe.in-the-morning-while-the', {
        colour: H.colour,
        mark: H.mark,
        h: H.name,
        bribe: Money.say(VR.bribe)
      }),
      [
        {
          label: dlg('vrBribe.no'),
          fn: () => {
            v.bribe = 'refused';
            api.save();
            api.dialog('A Word by the Well', dlg('vrBribe.pity-he-says-and-walks'), [
              { label: dlg('vrBribe.ride-on'), fn: go }
            ]);
          }
        },
        {
          label: dlg('vrBribe.tell-thessaly'),
          fn: () => {
            v.bribe = 'told';
            api.save();
            api.dialog(
              'A Word by the Well',
              dlg('vrBribe.thessaly-hears-you-out-without', { short: H.short }),
              [{ label: dlg('vrBribe.ride-on'), fn: go }]
            );
          }
        },
        {
          label: dlg('vrBribe.take-it', { bribe: Money.short(VR.bribe) }),
          fn: () => {
            v.bribe = 'taken';
            api.save();
            api.dialog('A Word by the Well', dlg('vrBribe.sensible-he-says-tomorrow-then'), [
              { label: dlg('vrBribe.ride-on'), fn: go }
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
      return '\n\n' + dlg('vrGrade.nobody-mentions-thessaly-vellacourt');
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
      dlg('vrGrade.the-cargo', { delivered: ok ? 'delivered.' : 'lost.' }),
      dlg('vrGrade.my-chest', {
        x: {
          sealed: 'unopened.',
          opened: dlg('vrGrade.opened-i-know-the-wax'),
          sold: dlg('vrGrade.sold-to-brasks-cousin-who'),
          given: dlg('vrGrade.handed-to-the-first-man')
        }[v.chest]
      }),
      dlg('vrGrade.brask-and-oddny-of', { reduce: v.guards.reduce((t, h) => t + h, 0), n: 2 * mx }),
      dlg('vrGrade.what-the-road-cost-against', { spent: Money.say(v.spent), target: Money.say(target) })
    ];
    let said;
    if (grade === 'poor') {
      s.stage = 'asked';
      said = dlg('vrGrade.not-yet-i-think-she');
    } else {
      s.stage = 'joined';
      said =
        grade === 'good'
          ? dlg('vrGrade.well-she-snaps-the-little')
          : dlg('vrGrade.adequate-she-snaps-the-little');
    }
    return (
      '\n\n' +
      dlg('vrGrade.thessaly-has-kept-a-little', {
        lines: lines.map(l => '  ' + l).join('\n'),
        either:
          v.bribe === 'refused' || v.bribe === 'told'
            ? '\n  ' + dlg('vrGrade.and-s-money-not-taken', { short: HOUSES[v.hunter].short })
            : '',
        said
      })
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
    api.toast(dlg('vrJoin.thessaly-vellacourt-joins-your'));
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
        dlg('thessalyTalk.thessaly-is-back-at-her', {
          houses: HOUSES[vr.hunter || 'varenne'].name,
          bribe: Money.say(VR.bribe)
        }),
        [
          {
            label: dlg('thessalyTalk.pay-her-price', { price: Money.short(price) }),
            disabled: api.purse() < price,
            fn: () => {
              api.addMoney(-price);
              vr.stage = 'asked';
              api.save();
              api.dialog(title(n, api), dlg('thessalyTalk.she-counts-it-twice-slowly'), [
                { label: dlg('thessalyTalk.good-day') }
              ]);
            }
          },
          { label: dlg('thessalyTalk.not-now') }
        ]
      );
    }
    if (ready && vr.stage === 'asked')
      choices.push({
        label: dlg('thessalyTalk.about-the-run'),
        fn: () =>
          api.dialog(
            title(n, api),
            dlg('thessalyTalk.take-a-charter-at-pollocks', {
              either: s.lastGrade === 'poor' ? dlg('thessalyTalk.i-said-not-yet-i') + ' ' : ''
            }),
            [{ label: dlg('thessalyTalk.good-day') }]
          )
      });
    else if (ready)
      choices.push({
        label: dlg('thessalyTalk.travel-together'),
        fn: () =>
          api.dialog(
            title(n, api),
            dlg('thessalyTalk.trusts-you-they-let-you', {
              houses: HOUSES[HKEYS.filter(h => stand(api, h) >= THESS_JOIN)[0]].name
            }),
            [
              {
                label: dlg('thessalyTalk.agreed-the-next-charter'),
                fn: () => {
                  s.vr = { stage: 'asked' };
                  api.save();
                  api.dialog(title(n, api), dlg('thessalyTalk.pollocks-board-then-ill-be'), [
                    { label: dlg('thessalyTalk.good-day') }
                  ]);
                }
              },
              { label: dlg('thessalyTalk.not-yet') }
            ]
          )
      });
    choices.push(
      {
        label: dlg('thessalyTalk.what-happened-to-your-house'),
        fn: () =>
          api.dialog(title(n, api), dlg('thessalyTalk.every-ship-we-had-one'), [
            { label: dlg('thessalyTalk.good-luck') }
          ])
      },
      { label: dlg('thessalyTalk.good-day') }
    );
    api.dialog(
      title(n, api),
      (first
        ? dlg('thessalyTalk.a-young-woman-in-a')
        : ready
          ? dlg('thessalyTalk.thessaly-looks-up-from-a')
          : dlg('thessalyTalk.thessaly-is-reading-a-ledger')) +
        (s.done && first ? ' ' + dlg('thessalyTalk.youve-been-riding-charters-for') : '') +
        (ponderMet ? ' ' + dlg('thessalyTalk.her-eyes-narrow-you-were') : ''),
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
      api.toast(dlg('onMap.gilden-the-charter-board-is'));
    }
    if (s.run) {
      setTimeout(() => {
        const run = g(api).run;
        if (api.mapId() !== 'gilden' || !run) return; // moved on (a door, the road) or the run is over
        api.dialog(
          'Your Caravan',
          dlg('onMap.the-wagons-are-waiting-for', { short: HOUSES[run.house].short }),
          [{ label: dlg('onMap.on-the-road'), fn: () => runLeg(api) }]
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
        dlg('onMap.three-men-in-sashes-step', { colour: H.colour, h: H.name }),
        [
          {
            label: dlg('onMap.fight'),
            fn: () =>
              api.battle({
                title: 'Bravos of ' + H.name + '!',
                foes: [
                  ...(api.chars[hireKey(enemy)] ? [{ key: hireKey(enemy), wizard: true }] : []),
                  { key: 'soldier', level: 1, name: H.short + ' Bravo' },
                  { key: 'soldier', level: 1, name: H.short + ' Bravo' }
                ].slice(0, 3),
                text: {
                  win: dlg('onMap.the-bravos-limp-off-to', { short: H.short }),
                  lose: dlg('onMap.they-leave-you-in-the', { colour: H.colour })
                },
                onWin: () => {
                  api.addMoney(Money.s(8));
                  api.toast(dlg('onMap.8-shillings-from-the-bravos', { short: H.short }));
                },
                onLose: () => {
                  const t = Math.min(api.purse(), Money.s(15));
                  api.addMoney(-t);
                  api.toast(dlg('onMap.s-bravos-took-from-you', { short: H.short, t: Money.say(t) }));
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
        dlg('journal.charters-run', {
          done: s.done || 0,
          s: s.done === 1 ? '' : 's',
          either: s.lost ? ', ' + s.lost + ' lost' : ''
        })
      );
    if (s.metThess && !s.thessJoined)
      out.push(
        s.vr && s.vr.stage === 'asked'
          ? dlg('journal.thessaly-vellacourt-rides-on-your')
          : s.vr && s.vr.stage === 'taken'
            ? dlg('journal.you-sold-thessaly-vellacourt-to', {
                short: HOUSES[s.vr.hunter || 'varenne'].short
              })
            : HKEYS.some(h => (s.st[h] || 0) >= THESS_JOIN)
              ? dlg('journal.a-great-house-trusts-you')
              : dlg('journal.thessaly-vellacourt-wants-work-done')
      );
    if (s.narrows && s.narrows.runs)
      out.push(
        dlg('journal.the-narrows-run-past-the', {
          won: s.narrows.won,
          s: s.narrows.won === 1 ? '' : 's',
          either: s.narrows.lost ? ', ' + s.narrows.lost + ' failed' : ''
        })
      );
    else if (s.narrows && s.narrows.met) out.push(dlg('journal.captain-crake-of-the-kittiwake'));
    return out.join(' ');
  }

  window.ExploreGilden = {
    shift, // a house's standing, moved by another quest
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
