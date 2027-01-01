// ── THE FRONT LINES: skirmishes on the Tusk March (a campaign on the battlescape) ─────────────────────────
// You've been conscripted into the Brazen Dominion as a battle-mage and handed a squad: a captain's commission
// and four conscripts. The Dominion (brass, the Creed, a Prefect at every officer's elbow) is pushing its border
// east into the Tuskholds, and the Tuskholders, orcs who farm pigs and vegetables on family holdings, build
// walled towns, keep their own faith and keep a standing host of real soldiers in bone and fur, are defending
// their homes. The story leans their way (the user's brief: you should feel for the orcs, not the Dominion).
// Seven skirmishes pushing east through three zones (ZONES: the Mire, the Hollin Scrub, the Hollin Holdings;
// tools/mapgen/tusk_mire.js, tusk_scrub.js, tusk_march.js), each a field battle (js/field_battle.js) where it
// happens: your squad against Tuskhold warriors, spears, hunters, hold-wardens, smallholders and their
// Spirit-Speaker, Urzog Furrowkeeper. Between them, the camp: your squad's wounds, the fallen, replacements,
// and orders from Battle-Mage Malachar and Prefect Sallow, which you can obey or quietly not. Obeying (zeal)
// betrays your own people and hardens the orcs; mercy is punished by the Prefecture but opens a parley and
// a way over to the other side. Design: docs/frontlines-design.md.
//
// Run by js/explore.js: Test → ⚔ The Front Lines opens Explore on its own save slot (FRONT_SLOT, a random
// graduate the first time) on the Tusk March, and calls FrontLines.begin(api) with Explore's folk api plus
// `fight` (a field battle with the hero's wounds handled) and `root`. State lives in the save's
// quests.front (S below).
(function () {
  'use strict';
  const dlg = Dialogue.book('front-lines'); // the words: dialogue/front-lines.md
  let api = null,
    ui = null;
  const FL = {};

  // ── people ──
  // your commanding officer: Malachar the Relentless, who serves the Dominion (docs/world-design.md)
  const CO = { name: 'Battle-Mage Malachar', face: 'portraits/small/mal.jpg' };
  // the orcs' captain: a Spirit-Speaker of Hollin Hold (the user's art: sprites/frontline/urzog.png, portrait
  // portraits/urzog.png). Registered as a character at runtime, so he stays off the duel roster and its balance.
  const URZOG = {
    name: 'URZOG',
    title: 'Spirit-Speaker of Hollin Hold',
    sprite: 'sprites/frontline/urzog.png',
    arena: 'ruins',
    col: '#8a9a3a',
    hp: 52,
    phys: { atk: 4 },
    forbidden: ['fire', 'lightning'],
    taunts: dlg.list('URZOG.taunts'),
    aiStyle: 'default',
    spells: [
      {
        id: 'furrowblessing',
        name: 'Blessing of the Furrow',
        icon: '🌾',
        el: {
          cat: 'protect',
          kind: 'buff',
          elem: 'earth',
          cost: 2,
          tier: 2,
          effect: { type: 'regen', timed: true, perRound: 4, rounds: 4 },
          desc: 'Heal 4 a round for 4 rounds, on him or a warden'
        }
      },
      {
        id: 'ancestorgrudge',
        name: 'Grudge of the Ancestors',
        icon: '🌀',
        el: {
          cat: 'dispel',
          kind: 'curse',
          elem: 'dark',
          cost: 2,
          tier: 2,
          effect: { type: 'dot', dmg: 3, rounds: 4 },
          desc: 'The ancestors remember who wronged them: 3 a round × 4'
        }
      },
      {
        id: 'tuskspirit',
        name: 'Tusk-Spirit',
        icon: '🐗',
        el: {
          cat: 'damage',
          kind: 'strike',
          elem: 'earth',
          cost: 4,
          power: 13,
          tier: 2,
          desc: 'A spirit boar charges out of the earth: 13'
        }
      }
    ]
  };
  // ── Mainland companions (docs/companions-design.md, "The Front Lines: your ending decides your companion") ──
  // Each act's ending brings someone to walk with you: the zeal endings Dominion wizards, the mercy endings
  // those the Dominion wronged. They join your party (Explore's allies, so they're companions who never die),
  // fight in the next act's skirmishes beside your squad, and wait at the camp when your party is full.
  // The three new wizards are registered at runtime like Urzog, so they stay off the duel roster; their art
  // stands in until the user's arrives (js/placeholders.js `fl_*`, prompts in docs/art-prompts.md).
  const spell = (id, name, icon, el, look) => ({ id, name, icon, el, look });
  const COMP_DEFS = {
    fl_speaker: {
      name: 'SPIRIT-SPEAKER',
      title: 'Spirit-Speaker of Hollin Hold, Urzog’s apprentice',
      sprite: 'sprites/frontline/fl_speaker.png', // the user's art (tools/cut_frontline.py)
      face: 'portraits/small/fl_speaker.jpg',
      arena: 'ruins',
      col: '#7a9a4a',
      hp: 46,
      phys: { atk: 4 },
      forbidden: ['fire', 'lightning'],
      aiStyle: 'default',
      spells: [
        spell(
          'earthsong',
          'Earth-Song',
          '🌾',
          {
            cat: 'protect',
            kind: 'buff',
            elem: 'earth',
            cost: 2,
            tier: 2,
            effect: { type: 'regen', timed: true, perRound: 3, rounds: 4 },
            desc: 'The ancestors hum under the furrow: heal 3 a round for 4 rounds'
          },
          'heal'
        ),
        spell(
          'ancestorward',
          'Ward of the Ancestors',
          '🌀',
          {
            cat: 'protect',
            kind: 'ward',
            elem: 'arcane',
            cost: 6,
            power: 32,
            tier: 2,
            desc: 'An Arcane ward of 32'
          },
          null
        ),
        spell(
          'spiritboar',
          'Spirit-Boar',
          '🐗',
          {
            cat: 'damage',
            kind: 'strike',
            elem: 'earth',
            cost: 3,
            power: 11,
            tier: 2,
            desc: 'A spirit boar charges out of the earth: 11'
          },
          null
        )
      ]
    },
    fl_staffmaker: {
      name: 'ABNER QUIST',
      title: 'The staff-maker of Stillwater',
      sprite: 'sprites/frontline/fl_staffmaker.png', // cleaned up, on the road against the witch-finders
      face: 'portraits/small/fl_staffmaker.jpg',
      // as he's freed from the gaol: ragged, prisoner 4173, a bundle of broken staffs (his join scene)
      rescuedFace: 'portraits/small/fl_staffmaker_gaol.jpg',
      arena: 'ruins',
      col: '#9aa0b0',
      hp: 44,
      phys: { atk: 3 },
      forbidden: ['fire'],
      aiStyle: 'calculating',
      spells: [
        spell(
          'unpick',
          'Unpick',
          '🪡',
          {
            cat: 'dispel',
            kind: 'instant',
            elem: 'arcane',
            cost: 2,
            tier: 1,
            action: { type: 'cleanse', heal: 8 },
            desc: 'Unpick every curse on you and heal 8'
          },
          'purge'
        ),
        spell(
          'stillhand',
          'Still Hand',
          '🤚',
          {
            cat: 'dispel',
            kind: 'curse',
            elem: 'arcane',
            cost: 2,
            tier: 2,
            effect: { type: 'silence', pct: 0.4, rounds: 2 },
            desc: 'What he made silence staffs to do, by hand: 2 rounds, the foe’s spells fail 40%'
          },
          'silence'
        ),
        spell(
          'silverwire',
          'Silver Wire',
          '✨',
          {
            cat: 'damage',
            kind: 'strike',
            elem: 'arcane',
            cost: 3,
            power: 10,
            tier: 2,
            desc: 'A lash of the wire he spent years winding: 10'
          },
          null
        )
      ]
    },
    fl_hedgewitch: {
      name: 'RUE HALLAM',
      title: 'Hedge-witch of Sedgecombe, Nettle’s mother',
      sprite: 'sprites/frontline/fl_hedgewitch.png', // the user's art (tools/cut_frontline.py)
      face: 'portraits/small/fl_hedgewitch.jpg',
      arena: 'ruins',
      col: '#6a8a5a',
      hp: 46,
      phys: { atk: 3 },
      forbidden: ['lightning'],
      aiStyle: 'default',
      spells: [
        spell(
          'poultice',
          'Hedge Poultice',
          '🌿',
          {
            cat: 'protect',
            kind: 'buff',
            elem: 'earth',
            cost: 2,
            tier: 2,
            effect: { type: 'regen', timed: true, perRound: 4, rounds: 4 },
            desc: 'Heal 4 a round for 4 rounds, on her or a friend'
          },
          'heal'
        ),
        spell(
          'brambles',
          'Brambles',
          '🌱',
          {
            cat: 'dispel',
            kind: 'curse',
            elem: 'earth',
            cost: 2,
            tier: 2,
            effect: { type: 'dot', dmg: 3, rounds: 3 },
            desc: 'Thorns out of the hedge-bank: 3 a round for 3 rounds'
          },
          'blizzard'
        ),
        spell(
          'fevercandle',
          'Fever-Light',
          '🕯',
          {
            cat: 'damage',
            kind: 'strike',
            elem: 'fire',
            cost: 3,
            power: 11,
            tier: 2,
            desc: 'The fever that lit her daughter’s room, turned outward: 11'
          },
          null
        )
      ]
    }
  };
  // who each is in your party: a wizard (their own character entry) or a fighter (`base`, a fighters.json key)
  const COMPS = {
    fl_speaker: { wizard: true },
    fl_warden: { base: 'tusk_guard' },
    mal: { wizard: true, name: 'Malachar' },
    frederick: { wizard: true, name: 'Frederick' },
    fl_staffmaker: { wizard: true, name: 'Abner Quist' },
    fl_hedgewitch: { wizard: true, name: 'Rue Hallam' },
    fl_corra: { base: 'deep_warden', name: 'Corra' },
    fl_sergeant: {} // your best conscript, by name (`base` is their fighter)
  };
  // who each ending brings (a function of the campaign for the ones with a condition)
  const ENDING_COMPS = {
    turncoat: ['fl_speaker'],
    truce: ['fl_warden'],
    spared: [], // Urzog comes to find you once, in Act III (`march`)
    chains: ['mal'],
    newchains: ['frederick'],
    opengaol: ['fl_staffmaker'],
    wardbreaker: s =>
      ['fl_staffmaker'].concat(s.notes.sedgecombe === 'nettleHollin' ? ['fl_hedgewitch'] : []),
    deepstair: ['fl_corra'],
    concord: ['fl_sergeant']
  };
  // how each comes to you, said when they join
  const JOIN_TEXT = {
    fl_speaker: dlg('JOIN_TEXT.fl_speaker'),
    fl_warden: dlg('JOIN_TEXT.fl_warden'),
    mal: dlg('JOIN_TEXT.mal'),
    frederick: dlg('JOIN_TEXT.frederick'),
    fl_staffmaker: dlg('JOIN_TEXT.fl_staffmaker'),
    fl_hedgewitch: dlg('JOIN_TEXT.fl_hedgewitch'),
    fl_corra: dlg('JOIN_TEXT.fl_corra'),
    fl_sergeant: dlg('JOIN_TEXT.fl_sergeant')
  };
  FL.COMPANIONS = Object.keys(COMPS); // the keys Explore treats as companions (homes: the camp)
  FL.registerCompanions = reg => {
    const made = {};
    for (const k in COMP_DEFS) reg(k, (made[k] = JSON.parse(JSON.stringify(COMP_DEFS[k]))));
    borrowLooks();
    // the user's art, once it's there, replaces the stand-in (js/placeholders.js)
    if (window.Placeholders)
      Placeholders.probe(Object.keys(made)).then(() => {
        for (const k in made) {
          const sp = Placeholders.real(k),
            face = Placeholders.realFace(k);
          if (sp) made[k].sprite = sp;
          if (face) made[k].face = face;
        }
      });
  };
  // a new wizard's signatures borrow an existing spell's look (`look`)
  function borrowLooks() {
    const looks = [
      ['furrowblessing', 'heal'],
      ['ancestorgrudge', 'plague']
    ];
    for (const k in COMP_DEFS)
      for (const sp of COMP_DEFS[k].spells) if (sp.look) looks.push([sp.id, sp.look]);
    for (const [id, from] of looks) {
      if (typeof SPELL_VFX !== 'undefined' && SPELL_VFX[from] && !SPELL_VFX[id])
        SPELL_VFX[id] = SPELL_VFX[from];
      if (typeof WIZ_VISUAL_BY_ID !== 'undefined' && !WIZ_VISUAL_BY_ID[id])
        WIZ_VISUAL_BY_ID[id] = WIZ_VISUAL_BY_ID[from] || from;
    }
  }
  // your conscripts. Keys are the fighters in fighters.json; their names stay clear of the hero creator's
  // name lists (js/explore_hero.js NAMES), so your wizard is never mistaken for one of them
  const SQUAD_START = [
    {
      name: 'Sergeant Odo Varrick',
      key: 'soldier',
      line: dlg('SQUAD_START.soldier-1.line')
    },
    {
      name: 'Dace Ironwright',
      key: 'halberdier',
      line: dlg('SQUAD_START.halberdier.line')
    },
    {
      name: 'Kit Fell',
      key: 'archer',
      line: dlg('SQUAD_START.archer.line')
    },
    { name: 'Pip Larkin', key: 'soldier', line: dlg('SQUAD_START.soldier-2.line') }
  ];
  const RECRUITS = [
    ['Wat Corrie', 'soldier'],
    ['Hanne Bligh', 'archer'],
    ['Jorrit Sale', 'halberdier'],
    ['Agnet Crowe', 'archer'],
    ['Lem Darby', 'soldier'],
    ['Bettris Quaile', 'halberdier'],
    ['Colm Ashe', 'soldier'],
    ['Ysa Penny', 'archer']
  ];
  const SQUAD_MAX = 4,
    DIE_CHANCE = 0.35, // a conscript who goes down in a skirmish: dead, or carried off badly wounded
    NIGHT_HEAL = 0.5; // a night in camp between skirmishes heals this much of everyone's HP

  // the Dominion's political officer, who stands beside Malachar and reads the Creed (no portrait yet)
  const PREFECT = dlg('PREFECT.prefect-corvel-sallow');
  const PREFECT_FACE = 'portraits/small/prefect.jpg'; // the user's portrait (portraits/prefect.png)
  // the three zones the front pushes through, west to east (each its own map, tools/mapgen/)
  const ZONES = {
    tusk_mire: { name: 'The Mire', spawn: 'camp' },
    tusk_scrub: { name: 'The Hollin Scrub', spawn: 'west' },
    tusk_march: { name: 'The Hollin Holdings', spawn: 'west' },
    // Act II: the Stillmark war (west of the Dominion)
    hallow_march: { name: 'The Hale Marches', spawn: 'camp' },
    hallow_gaol: { name: 'The Stillwater Gaol', spawn: 'shore' },
    // Act III: the Greatspine (south of the Dominion, the deep dwarves' mountains)
    spine_pass: { name: 'The Greatspine Pass', spawn: 'north' },
    spine_gorge: { name: 'The Deepgate Gorge', spawn: 'camp' }
  };

  // ── the seven skirmishes, pushing east: the Mire (no-man's land, the Tuskhold line), the Hollin Scrub (forest
  // and scrub, the Tuskhold soldiers falling back), the Hollin Holdings (the orcs' own farms). Tiles are each map's
  // (tools/mapgen/tusk_mire.js, tusk_scrub.js, tusk_march.js). `you` is where you stand, `squad` where your
  // conscripts form up (as many as are fit), `foes` the Tuskholders: [fighter key | 'urzog', level, tx, ty, name?,
  // needsArt] (needsArt: only once that fighter's own art exists, the war-boars). `enter` is told on arriving in a
  // new zone; `choice` is asked after the briefing, `AFTER[id]` after a win. ──
  const MISSIONS = [
    {
      id: 'overthetop',
      map: 'tusk_mire',
      name: 'Over the Top',
      you: [20, 18],
      squad: [
        [19, 16],
        [19, 20],
        [18, 17],
        [18, 19]
      ],
      foes: [
        ['tusk_warrior', 0, 38, 16],
        ['tusk_warrior', 0, 38, 20],
        ['tusk_spear', 0, 37, 18],
        ['tusk_hunter', 0, 41, 14],
        ['tusk_hunter', 0, 41, 22]
      ],
      enter: dlg('MISSIONS.overthetop.enter'),
      brief: dlg('MISSIONS.overthetop.brief'),
      aside: dlg('MISSIONS.overthetop.aside')
    },
    {
      id: 'redoubt',
      map: 'tusk_mire',
      name: 'The Bone Redoubt',
      night: true,
      you: [45, 18],
      squad: [
        [44, 16],
        [44, 20],
        [46, 15],
        [46, 21]
      ],
      foes: [
        ['tusk_guard', 0, 45, 5, 'Hold-Warden Gruma'],
        ['tusk_warrior', 1, 47, 6],
        ['tusk_spear', 0, 44, 30],
        ['tusk_hunter', 1, 47, 30],
        ['tusk_spear', 0, 49, 18],
        ['tusk_boar', 0, 48, 8, null, true]
      ],
      angry: 1, // with zeal ≥ 2 they come back angrier: a level more
      brief: dlg('MISSIONS.redoubt.brief'),
      aside: dlg('MISSIONS.redoubt.aside')
    },
    {
      id: 'thornwood',
      map: 'tusk_scrub',
      name: 'The Thornwood',
      you: [13, 18],
      squad: [
        [12, 16],
        [12, 20],
        [11, 17],
        [11, 19]
      ],
      foes: [
        ['tusk_hunter', 1, 27, 11],
        ['tusk_hunter', 0, 29, 14],
        ['tusk_spear', 1, 25, 14],
        ['tusk_warrior', 0, 28, 16]
      ],
      enter: dlg('MISSIONS.thornwood.enter'),
      brief: dlg('MISSIONS.thornwood.brief')
    },
    {
      id: 'ford',
      map: 'tusk_scrub',
      name: 'The Greywater Ford',
      you: [32, 19],
      squad: [
        [31, 17],
        [31, 21],
        [33, 16],
        [33, 22]
      ],
      foes: [
        ['tusk_guard', 1, 44, 19, 'Bridge-Warden Hrog'],
        ['tusk_warrior', 1, 45, 16],
        ['tusk_warrior', 0, 45, 22],
        ['tusk_hunter', 1, 48, 19],
        ['tusk_boar', 1, 47, 21, null, true]
      ],
      brief: dlg('MISSIONS.ford.brief')
    },
    {
      id: 'holdings',
      map: 'tusk_march',
      name: 'The Smallholdings',
      you: [5, 21],
      squad: [
        [4, 19],
        [4, 23],
        [6, 19],
        [6, 23]
      ],
      foes: [
        ['tusk_militia', 0, 14, 18],
        ['tusk_militia', 0, 20, 23],
        ['tusk_militia', 1, 22, 12],
        ['tusk_warrior', 1, 16, 21],
        ['tusk_spear', 0, 25, 19],
        ['tusk_boar', 0, 18, 16, null, true]
      ],
      enter: dlg('MISSIONS.holdings.enter'),
      brief: dlg('MISSIONS.holdings.brief'),
      choice: {
        title: 'The holdings',
        text: dlg('MISSIONS.holdings.choice.text'),
        options: [
          { label: dlg('MISSIONS.holdings.choice.burn-and-slaughter-as-ordered'), zeal: 1, note: 'burnt' },
          {
            label: dlg('MISSIONS.holdings.choice.turn-the-pigs-loose-into'),
            mercy: 1,
            note: 'spared'
          }
        ]
      }
    },
    {
      id: 'shrine',
      map: 'tusk_march',
      name: 'The Spiral Shrine',
      you: [44, 25],
      squad: [
        [43, 24],
        [45, 24],
        [42, 25],
        [46, 25]
      ],
      foes: [
        ['urzog', 0, 45, 33],
        ['tusk_guard', 0, 43, 32],
        ['tusk_guard', 0, 47, 32],
        ['tusk_hunter', 0, 41, 31],
        ['tusk_militia', 0, 49, 31]
      ],
      brief: dlg('MISSIONS.shrine.brief'),
      aside: dlg('MISSIONS.shrine.aside')
    },
    {
      id: 'road',
      map: 'tusk_march',
      name: 'The Hollin Road',
      you: [42, 21],
      squad: [
        [41, 20],
        [41, 22],
        [43, 19],
        [43, 23]
      ],
      foes: [
        ['urzog', 0, 51, 21],
        ['tusk_guard', 1, 49, 20, 'Hold-Warden Gruma'],
        ['tusk_militia', 0, 49, 22],
        ['tusk_warrior', 0, 50, 18],
        ['tusk_spear', 0, 50, 24]
      ],
      angry: 1,
      brief: dlg('MISSIONS.road.brief'),
      aside: dlg('MISSIONS.road.aside')
    }
  ];

  // ── Act II: the Stillmark war. Win the Dominion its ground on the Tusk March (the chains or spared endings; the
  // Tuskholds aren't beaten, but the Dominion has its victory and a slice of the March) and it gets carried
  // away: it breaks its truce with Stillmark and marches west. Stillmark outlaws magic and shuts every wizard
  // it finds in warded gaols, where they're made to craft the weapons it fights magic with: silence staffs,
  // enchanted bolts, warded plate and potions (fighters.json hm_*, their `gear`; HALLOW_GEAR in js/duel/fighters/gear.js). Five
  // skirmishes through the Hale Marches (tools/mapgen/hallow_march.js) to the Stillwater Gaol
  // (tools/mapgen/hallow_gaol.js), and at the end, the prisoners: what you do with them is the ending. ──
  const MISSIONS2 = [
    {
      id: 'trucestone',
      map: 'hallow_march',
      name: 'The Truce-Stone',
      you: [46, 20],
      squad: [
        [45, 19],
        [45, 21],
        [47, 18],
        [47, 22]
      ],
      foes: [
        ['hm_warden', 0, 36, 19],
        ['hm_warden', 0, 36, 20],
        ['hm_crossbow', 0, 33, 19],
        ['hm_crossbow', 0, 33, 20]
      ],
      enter: dlg('MISSIONS2.trucestone.enter'),
      brief: dlg('MISSIONS2.trucestone.brief'),
      aside: dlg('MISSIONS2.trucestone.aside')
    },
    {
      id: 'sedgecombe',
      map: 'hallow_march',
      name: 'Sedgecombe Green',
      you: [38, 20],
      squad: [
        [37, 19],
        [37, 21],
        [39, 18],
        [39, 22]
      ],
      foes: [
        ['hm_captain', 0, 23, 16, dlg('MISSIONS2.sedgecombe.foes.captain-isembard-thorne')],
        ['hm_warden', 0, 25, 18],
        ['hm_warden', 1, 21, 18],
        ['hm_crossbow', 0, 24, 14],
        ['hm_crossbow', 0, 22, 14]
      ],
      brief: dlg('MISSIONS2.sedgecombe.brief'),
      aside: dlg('MISSIONS2.sedgecombe.aside')
    },
    {
      id: 'witchroad',
      map: 'hallow_march',
      name: 'The Witch-Finders’ Road',
      night: true,
      you: [8, 20],
      squad: [
        [9, 19],
        [9, 21],
        [10, 18],
        [10, 22]
      ],
      foes: [
        ['hm_captain', 0, 3, 20, dlg('MISSIONS2.witchroad.foes.witch-finder-roderick-vane')],
        ['hm_warden', 0, 4, 18],
        ['hm_warden', 0, 4, 22],
        ['hm_crossbow', 0, 2, 17],
        ['hm_crossbow', 0, 2, 23]
      ],
      angry: 1,
      brief: dlg('MISSIONS2.witchroad.brief'),
      aside: dlg('MISSIONS2.witchroad.aside')
    },
    {
      id: 'causeway',
      map: 'hallow_gaol',
      name: 'The Causeway',
      night: true,
      you: [25, 39],
      squad: [
        [24, 38],
        [26, 38],
        [23, 39],
        [27, 39]
      ],
      foes: [
        ['hm_warden', 1, 25, 33],
        ['hm_warden', 1, 26, 31],
        ['hm_crossbow', 1, 22, 30],
        ['hm_crossbow', 1, 29, 30],
        ['hm_captain', 1, 25, 29, dlg('MISSIONS2.causeway.foes.sergeant-warden-margery-pike')]
      ],
      angry: 1,
      enter: dlg('MISSIONS2.causeway.enter'),
      brief: dlg('MISSIONS2.causeway.brief'),
      aside: dlg('MISSIONS2.causeway.aside')
    },
    {
      id: 'yard',
      map: 'hallow_gaol',
      name: 'The Yard',
      you: [25, 25],
      squad: [
        [24, 24],
        [26, 24],
        [23, 25],
        [27, 25]
      ],
      foes: [
        ['hm_captain', 1, 25, 14, dlg('MISSIONS2.yard.foes.gaol-master-obed-ketch')],
        ['hm_warden', 1, 22, 16],
        ['hm_warden', 0, 28, 16],
        ['hm_crossbow', 0, 18, 13],
        ['hm_crossbow', 0, 32, 13],
        ['hm_warden', 1, 25, 12]
      ],
      angry: 1,
      // mercy shown in this act: the prisoners in the Workhouse turn their own staffs on the wardens
      uprising: { mercy: 2, drop: 2 },
      brief: dlg('MISSIONS2.yard.brief'),
      aside: dlg('MISSIONS2.yard.aside')
    }
  ];

  // ── Act III: the Greatspine. After Stillwater (New Chains or the Open Gaol: you're still the Dominion's), its
  // hubris runs on: a sortie south through the deep dwarves' mountains to seize a foothold in the Concord, the
  // magiscience country beyond. It goes wrong on purpose (the user's brief), though not for you: monsters in
  // the pass, the Rune Stair sown with traps (o.traps in js/field_battle.js), the deep dwarves' ambush, then
  // their earthquake-trap sends most of the army down the ravine (quake), and the Prefect, who survives with
  // you, blames you for it. Beat his squad and you escape south to the Concord. Maps: tools/mapgen/spine.js. ──
  const MISSIONS3 = [
    {
      id: 'scree',
      map: 'spine_pass',
      name: 'The Scree',
      you: [31, 4],
      squad: [
        [30, 3],
        [32, 3],
        [29, 4],
        [33, 4]
      ],
      foes: [
        ['mine_stonewake', 0, 32, 13],
        ['mine_wight', 0, 35, 11],
        ['mine_wight', 1, 28, 12],
        ['goblin', 1, 36, 14],
        ['goblin', 0, 27, 15],
        ['goblin', 0, 33, 16]
      ],
      enter: dlg('MISSIONS3.scree.enter'),
      brief: dlg('MISSIONS3.scree.brief'),
      aside: dlg('MISSIONS3.scree.aside')
    },
    {
      id: 'runestair',
      map: 'spine_pass',
      name: 'The Rune Stair',
      you: [27, 21],
      squad: [
        [26, 20],
        [28, 20],
        [25, 21],
        [29, 21]
      ],
      foes: [
        ['mine_crystal', 0, 19, 34],
        ['mine_wight', 1, 16, 33],
        ['goblin', 1, 22, 33],
        ['goblin', 1, 13, 31],
        ['goblin', 0, 24, 35]
      ],
      // the deep dwarves' rune-traps, hidden on the shelf: [count, x0, y0, x1, y1] (springTrap in field_battle.js)
      traps: [16, 9, 23, 30, 33],
      brief: dlg('MISSIONS3.runestair.brief'),
      aside: dlg('MISSIONS3.runestair.aside')
    },
    {
      id: 'ambush',
      map: 'spine_gorge',
      name: 'The Deepgate Ambush',
      dusk: true,
      you: [17, 22],
      squad: [
        [16, 21],
        [18, 21],
        [16, 23],
        [18, 23]
      ],
      foes: [
        ['deep_thane', 1, 16, 29, dlg('MISSIONS3.ambush.foes.thane-warden-ostra-gloomhelm')],
        ['deep_warden', 0, 12, 27],
        ['deep_bolter', 1, 20, 27],
        ['deep_bolter', 0, 11, 24],
        ['deep_delver', 0, 19, 19],
        ['deep_delver', 1, 14, 30]
      ],
      enter: dlg('MISSIONS3.ambush.enter'),
      brief: dlg('MISSIONS3.ambush.brief'),
      aside: dlg('MISSIONS3.ambush.aside')
    },
    {
      id: 'reckoning',
      guest: true, // Urzog comes to stand with you if you let him go home (the spared ending)
      map: 'spine_gorge',
      name: 'The Prefect’s Reckoning',
      you: [15, 37],
      squad: [
        [14, 36],
        [16, 36],
        [13, 37],
        [17, 37]
      ],
      foes: [
        ['prefect', 0, 16, 41, dlg('MISSIONS3.reckoning.foes.prefect-corvel-sallow')],
        ['soldier', 2, 13, 40, 'Prefecture Guard'],
        ['halberdier', 2, 19, 40, 'Prefecture Guard'],
        ['archer', 1, 15, 43, 'Prefecture Guard'],
        ['soldier', 1, 18, 42, 'Prefecture Guard']
      ],
      aside: dlg('MISSIONS3.reckoning.aside')
    }
  ];
  // the quake: the deep dwarves' earthquake-trap takes the army (a scene that shakes the map, then the story)
  const QUAKE = [
    dlg('QUAKE.the-thane-warden-is-down'),
    dlg('QUAKE.it-comes-up-through-your'),
    dlg('QUAKE.a-mile-of-it-all'),
    dlg('QUAKE.where-you-stood-the-lip')
  ];

  // what happened after each skirmish, from the other side (and the choice it asks of you)
  const AFTER = {
    overthetop: {
      title: 'The Tuskhold line',
      text: dlg('AFTER.overthetop.text'),
      options: [
        { label: dlg('AFTER.overthetop.give-him-pips-name'), zeal: 1, take: 'Pip Larkin' },
        { label: dlg('AFTER.overthetop.tell-him-you-called-the'), mercy: 1 }
      ]
    },
    redoubt: {
      title: 'Dawn on the redoubt',
      text: dlg('AFTER.redoubt.text'),
      options: [
        { label: dlg('AFTER.redoubt.burn-it'), zeal: 1 },
        { label: dlg('AFTER.redoubt.keep-it-and-say-nothing'), mercy: 1 }
      ]
    },
    thornwood: {
      title: 'What they were buying time for',
      text: dlg('AFTER.thornwood.text'),
      options: [
        { label: dlg('AFTER.thornwood.cut-them-off-as-ordered'), zeal: 1 },
        { label: dlg('AFTER.thornwood.let-the-column-pass-and'), mercy: 1 }
      ]
    },
    ford: {
      title: 'On the bridge',
      text: dlg('AFTER.ford.text'),
      options: [
        { label: dlg('AFTER.ford.march-them-back-as-ordered'), zeal: 1 },
        { label: dlg('AFTER.ford.bind-their-wounds-and-let'), mercy: 1 }
      ]
    },
    holdings: {
      title: 'Smoke over the holdings',
      text: {
        burnt: dlg('AFTER.holdings.text.burnt'),
        spared: dlg('AFTER.holdings.text.spared')
      }
    },
    trucestone: {
      title: 'The truce-stone',
      text: dlg('AFTER.trucestone.text'),
      options: [
        { label: dlg('AFTER.trucestone.break-it-up-as-ordered'), zeal: 1 },
        { label: dlg('AFTER.trucestone.leave-it-standing-in-the'), mercy: 1 }
      ]
    },
    sedgecombe: {
      title: 'The shuttered cottage',
      text: dlg('AFTER.sedgecombe.text'),
      options: [
        { label: dlg('AFTER.sedgecombe.give-the-girl-to-the'), zeal: 1, note: 'nettleTaken' },
        {
          label: dlg('AFTER.sedgecombe.hide-her-in-a-wagon'),
          mercy: 1,
          note: 'nettleHollin'
        }
      ]
    },
    witchroad: {
      title: 'The prison cart',
      text: dlg('AFTER.witchroad.text'),
      options: [
        { label: dlg('AFTER.witchroad.change-their-irons-as-ordered'), zeal: 1, note: 'cartTaken' },
        { label: dlg('AFTER.witchroad.strike-off-the-shackles-and'), mercy: 1, note: 'cartFreed' }
      ]
    },
    causeway: {
      title: 'The gate of Stillwater',
      text: dlg('AFTER.causeway.text')
    },
    scree: {
      title: 'The scree',
      text: dlg('AFTER.scree.text')
    },
    runestair: {
      title: 'A warning',
      text: dlg('AFTER.runestair.text'),
      options: [
        { label: dlg('AFTER.runestair.say-nothing-orders-are-orders'), zeal: 1 },
        { label: dlg('AFTER.runestair.tell-him-in-front-of'), mercy: 1, note: 'warned' }
      ]
    },
    ambush: {
      title: 'A captive',
      text: dlg('AFTER.ambush.text'),
      options: [
        { label: dlg('AFTER.ambush.let-the-prefect-have-his'), zeal: 1, note: 'corraHanged' },
        { label: dlg('AFTER.ambush.splint-her-leg-and-let'), mercy: 1, note: 'corraFreed' }
      ]
    },
    shrine: {
      title: 'The Spiral Shrine',
      text: dlg('AFTER.shrine.text'),
      options: [
        { label: dlg('AFTER.shrine.pull-it-down-as-ordered'), zeal: 1, note: 'toppled' },
        { label: dlg('AFTER.shrine.leave-it-standing'), mercy: 1, note: 'standing' }
      ]
    }
  };
  // the Prefecture watches for softness: the second mercy you show costs you a conscript, taken "for re-education"
  const PREFECT_TAKES = {
    title: PREFECT,
    text: dlg('PREFECT_TAKES.text')
  };

  const ENDINGS = {
    turncoat: {
      title: 'The Turned Coat',
      text: dlg('ENDINGS.turncoat.text'),
      rank: 4
    },
    truce: {
      title: 'The Furrow Truce',
      text: dlg('ENDINGS.truce.text'),
      rank: 3
    },
    spared: {
      title: 'The Spirit-Speaker Goes Home',
      text: dlg('ENDINGS.spared.text'),
      rank: 2
    },
    // Act III
    deepstair: {
      title: 'The Deep Stair',
      act: 3,
      text: dlg('ENDINGS.deepstair.text'),
      rank: 4
    },
    concord: {
      title: 'The Far Side',
      act: 3,
      text: dlg('ENDINGS.concord.text'),
      rank: 3
    },
    // Act II
    newchains: {
      title: 'New Chains',
      act: 2,
      text: dlg('ENDINGS.newchains.text'),
      rank: 1
    },
    opengaol: {
      title: 'The Open Gaol',
      act: 2,
      text: dlg('ENDINGS.opengaol.text'),
      rank: 3
    },
    wardbreaker: {
      title: 'The Wardbreaker',
      act: 2,
      text: dlg('ENDINGS.wardbreaker.text'),
      rank: 4
    },
    chains: {
      title: 'Hammer of the March',
      text: dlg('ENDINGS.chains.text'),
      rank: 1
    }
  };

  // ── state (the save's quests.front) ──
  function S() {
    const q = api.quest('front');
    if (q.v !== 2) {
      // a new campaign (and the first version's, from before the push east, starts again)
      for (const k of Object.keys(q)) delete q[k];
      Object.assign(q, {
        v: 2,
        taken: [],
        step: 0,
        mercy: 0,
        zeal: 0,
        notes: {},
        fallen: [],
        squad: [],
        next: 0,
        ending: null,
        tries: 0
      });
      SQUAD_START.forEach(s => q.squad.push(newConscript(s.name, s.key, s.line)));
    }
    return q;
  }
  function newConscript(name, key, line) {
    return {
      id: 'c' + Math.random().toString(36).slice(2, 8),
      name,
      key,
      line: line || '',
      xp: 0,
      hp: null,
      status: 'ok'
    };
  }
  const levelOf = c => Math.min(3, Math.floor(c.xp / 2)); // Recruit → Veteran → Elite → Champion, a level every two skirmishes
  // their physical techniques (BASICS in js/duel/fighters/techniques.js), theirs for good
  const basicsOf = c => c.basics || (c.basics = basicsFor(c.key, true));
  const maxOf = c => trainedCfg(c.key, levelOf(c), basicsOf(c)).hp;
  const hpOf = c => (c.hp == null ? maxOf(c) : c.hp);
  // Armour (docs/armour-design.md): what broke in a skirmish stays broken till the camp's armourer mends it, and he
  // has time for MENDS suits between skirmishes
  const MENDS = 1;
  const suitOf = c => armourInfo((FIGHTER_DEFS[c.key] || {}).armour);
  const mendsLeft = s => (s.mends == null ? MENDS : s.mends);
  const rankName = c => SURVIVAL_LEVELS[levelOf(c)].name || 'Recruit';
  const kindName = c => {
    const f = typeof FIGHTER_DEFS !== 'undefined' ? FIGHTER_DEFS[c.key] : null;
    return f ? f.title : c.key;
  };
  const fit = () => S().squad.filter(c => c.status === 'ok');
  // back in camp, or a new act: you and your party healed. The clock doesn't show it, but a week goes by between
  // skirmishes and a season between acts (`days`), and that counts toward a struck-down companion's recovery
  const CAMP_DAYS = 7,
    MARCH_DAYS = 90;
  const restParty = (days = CAMP_DAYS) => {
    api.healFull();
    if (api.mendParty) api.mendParty(days);
  };

  const TUSK = ['tusk_warrior', 'tusk_spear', 'tusk_hunter', 'tusk_guard', 'tusk_militia', 'tusk_boar'];
  // a fighter whose own art isn't in yet (the war-boars) stays out of the fight
  const hasArt = k => !!(window.Placeholders && Placeholders.real(k));
  // the act you're in: its skirmishes (Act I the Tusk March, Act II the Stillmark war)
  const list = s => (s.act === 3 ? MISSIONS3 : s.act === 2 ? MISSIONS2 : MISSIONS);
  const zoneOf = s => list(s)[Math.min(s.step, list(s).length - 1)].map;
  // every skirmish of the act won (step moves past the last one before its ending is chosen), no ending yet
  const decisionDue = s => !s.ending && s.step >= list(s).length;
  // Act II follows the Act I endings where the Dominion won its ground (the Tuskholds aren't beaten, only pushed back)
  const ACT2_AFTER = ['chains', 'spared'];
  const HALLOW = [
    'hm_warden',
    'hm_crossbow',
    'hm_captain',
    'deep_warden',
    'deep_bolter',
    'deep_delver',
    'prefect'
  ];
  // Act III follows the Act II endings where you're still the Dominion's (New Chains, the Open Gaol)
  const ACT3_AFTER = ['newchains', 'opengaol'];
  // ── setting up: register Urzog, and borrow the right looks for his spells ──
  function prep() {
    api.registerChar('urzog', JSON.parse(JSON.stringify(URZOG)));
    FL.registerCompanions(api.registerChar);
    // the Tuskholders' own art, once it's delivered (js/placeholders.js)
    if (window.Placeholders && typeof FIGHTER_DEFS !== 'undefined')
      Placeholders.probe(TUSK.concat(HALLOW)).then(() => {
        for (const k of TUSK.concat(HALLOW)) {
          const real = Placeholders.real(k);
          if (real && FIGHTER_DEFS[k]) FIGHTER_DEFS[k].sprite = real;
          const face = Placeholders.realFace(k);
          if (face && FIGHTER_DEFS[k]) FIGHTER_DEFS[k].face = face;
        }
      });
  }

  // ── the camp: the panel between skirmishes ──
  FL.begin = function (a) {
    api = a;
    prep();
    const s = S(),
      z = zoneOf(s);
    // stand in the zone the front has reached
    const go = api.mapId() === z ? Promise.resolve() : api.enterMap(z, ZONES[z].spawn);
    Promise.resolve(go).then(() => openCamp());
  };
  FL.active = () => !!ui;
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function closeCamp() {
    if (ui) ui.remove();
    ui = null;
    showTab(true);
  }
  // a small button to bring the camp back while you walk the March
  function showTab(on) {
    let t = document.getElementById('fl-tab');
    if (!on) {
      if (t) t.remove();
      return;
    }
    if (t) return;
    t = el('button', 'ex-btn fl-tab', '⚔ Camp');
    t.id = 'fl-tab';
    t.type = 'button';
    t.title = dlg('showTab.the-front-lines-your-squad');
    t.addEventListener('click', e => {
      e.stopPropagation();
      openCamp();
    });
    t.addEventListener('pointerdown', e => e.stopPropagation());
    api.root().appendChild(t);
  }
  FL.leave = () => {
    closeCamp();
    showTab(false);
  };
  function openCamp() {
    if (window.FieldBattle && FieldBattle.active()) return;
    showTab(false);
    if (ui) ui.remove();
    const s = S();
    ui = el('div', 'fl-camp');
    ui.addEventListener('pointerdown', e => e.stopPropagation());
    ui.addEventListener('click', e => e.stopPropagation());
    const heroName = api.wizName();
    let h = `<div class="fl-card"><div class="fl-head"><div><div class="fl-title">⚔ The Front Lines</div><div class="fl-sub">${esc(ZONES[zoneOf(s)].name)} · Captain ${esc(heroName)}, conscript battle-mage of the Brazen Dominion</div></div><button class="ex-btn fl-x" data-f="close" title="Walk the March">✕</button></div>`;
    // the campaign
    h += `<div class="fl-track">`;
    if (s.act === 2) h += `<div class="fl-act">Act II · The Stillmark war</div>`;
    if (s.act === 3) h += `<div class="fl-act">Act III · The Greatspine</div>`;
    const L = list(s);
    L.forEach((m, i) => {
      const st = s.ending ? 'done' : i < s.step ? 'done' : i === s.step ? 'next' : 'locked';
      if (!i || L[i - 1].map !== m.map) h += `<div class="fl-zone">${esc(ZONES[m.map].name)}</div>`;
      h += `<div class="fl-m fl-${st}"><span>${st === 'done' ? '✓' : st === 'next' ? '▶' : '·'}</span>${esc(m.name)}</div>`;
    });
    h += `</div>`;
    if (s.act >= 2 && s.act1) {
      const E1 = ENDINGS[s.act1];
      h += `<div class="fl-prev">Act I, the Tusk March: <b>${esc(E1.title)}</b></div>`;
    }
    if (s.act === 3 && s.act2) {
      const E2 = ENDINGS[s.act2];
      h += `<div class="fl-prev">Act II, the Stillmark war: <b>${esc(E2.title)}</b></div>`;
    }
    if (s.ending) {
      const E = ENDINGS[s.ending];
      h += `<div class="fl-ending"><div class="fl-etitle">${esc(E.title)}</div><p>${esc(E.text).replace(/\n\n/g, '</p><p>')}</p></div>`;
    }
    // the squad
    h += `<div class="fl-sec">Your squad</div><div class="fl-squad">`;
    for (const c of s.squad) {
      const k = Math.max(0, Math.min(1, hpOf(c) / maxOf(c)));
      h += `<div class="fl-man fl-${c.status}" title="${esc(c.line)}"><img src="portraits/small/${c.key}.jpg" alt=""><div class="fl-info"><b>${esc(c.name)}</b><small>${esc(rankName(c))} · ${esc(kindName(c))}</small><div class="fl-bar"><i style="width:${Math.round(k * 100)}%"></i></div><small>${c.status === 'wounded' ? dlg('openCamp.badly-wounded-sits-out-the') : hpOf(c) + ' / ' + maxOf(c) + ' HP'}</small>${armourLine(c)}${learntLine(c)}</div></div>`;
    }
    h += `</div>`;
    if (s.fallen.length)
      h += `<div class="fl-fallen">🪦 The fallen: ${s.fallen.map(f => esc(f.name) + ' <small>(' + esc(f.where) + ')</small>').join(', ')}</div>`;
    if (s.taken.length)
      h += `<div class="fl-fallen">⛓ Taken by the Prefecture: ${s.taken.map(f => esc(f.name) + ' <small>(' + esc(f.why) + ')</small>').join(', ')}</div>`;
    h += `<div class="fl-rep">How the squad speaks of you: <span title="Orders carried out to the letter">⚒ Hammer ${'▮'.repeat(s.zeal) || '–'}</span> · <span title="Mercies shown the Tuskholders">🌾 Furrow ${'▮'.repeat(s.mercy) || '–'}</span></div>`;
    // what to do
    h += `<div class="fl-acts">`;
    if (decisionDue(s)) {
      // the act's last skirmish was won but its ending never chosen (the game was closed on that choice)
      const m = list(s)[list(s).length - 1];
      h += `<button class="ex-btn fl-go" data-f="decide">📜 After ${esc(m.name)}: decide</button>`;
    } else if (!s.ending) {
      const m = list(s)[s.step];
      h += `<button class="ex-btn fl-go" data-f="brief">📜 Orders: ${esc(m.name)}</button>`;
      if (fit().length < SQUAD_MAX && s.squad.length < SQUAD_MAX + 2)
        h += `<button class="ex-btn" data-f="recruit" title="The Dominion has plenty more conscripts">🧑‍🌾 Take on a conscript</button>`;
    } else {
      if (!s.act && ACT2_AFTER.includes(s.ending))
        h += `<button class="ex-btn fl-go" data-f="act2" title="The Dominion turns on Stillmark">📜 Act II: the Stillmark war</button>`;
      if (s.act === 2 && ACT3_AFTER.includes(s.ending))
        h += `<button class="ex-btn fl-go" data-f="act3" title="The Dominion's sortie through the mountains">📜 Act III: the Greatspine</button>`;
      h += `<button class="ex-btn" data-f="again">↺ Begin the campaign again</button>`;
    }
    h += `<button class="ex-btn" data-f="help">ⓘ How it works</button></div></div>`;
    ui.innerHTML = h;
    ui.addEventListener('click', onCamp);
    api.root().appendChild(ui);
  }
  // a conscript's techniques: on their card, what they know and the way to their path (js/tech_path.js), which opens
  // over the camp
  const pathOf = c => ({
    key: c.key,
    level: levelOf(c),
    basics: basicsOf(c),
    tech: c.tech || null,
    need: [0, 1, 2, 3].map(n => (n ? n * 2 + ' skirmishes won' : ''))
  });
  function learntLine(c) {
    const o = pathOf(c),
      due = TechPath.choosing(o);
    return `<button class="ex-btn fl-mend fl-techs${due ? ' due' : ''}" data-f="techs" data-c="${c.id}">${TechPath.row(o)}${due ? dlg('openCamp.choose-technique') : dlg('openCamp.techniques')}</button>`;
  }
  let techOf = null; // whose path is open: {id, sel}
  function openTechs() {
    const c = techOf && S().squad.find(x => x.id === techOf.id);
    let p = ui && ui.querySelector('.fl-path');
    if (!ui || !c) return;
    if (!p) {
      p = el('div', 'fl-path');
      ui.appendChild(p);
    }
    p.innerHTML =
      `<div class="iv-page"><div class="iv-head"><b>${esc(c.name)}</b><span class="iv-title">${esc(rankName(c))} · ${esc(kindName(c))}</span>` +
      `<button class="ex-btn" data-f="camp">✕</button></div>${TechPath.html(pathOf(c), techOf.sel)}</div>`;
  }
  // a conscript's armour on their card: what it takes off a blow, or the armourer's button once it's broken
  function armourLine(c) {
    const a = suitOf(c);
    if (!a) return '';
    if (!c.armourBroken) return `<small>${a.name} −${a.soak}</small>`;
    return mendsLeft(S())
      ? `<button class="ex-btn fl-mend" data-f="mend" data-c="${c.id}">${dlg('openCamp.mend-armour', { suit: a.name.toLowerCase() })}</button>`
      : `<small>${dlg('openCamp.armour-broken', { suit: a.name })}</small>`;
  }
  function onCamp(e) {
    const b = e.target.closest('[data-f],[data-tp],[data-tplearn]');
    if (!b) return;
    const f = b.dataset.f,
      s = S();
    if (b.dataset.tp) {
      techOf.sel = b.dataset.tp;
      openTechs();
    } else if (b.dataset.tplearn) {
      const c = s.squad.find(x => x.id === techOf.id),
        pair = c && techChoice(c.key, levelOf(c), c.tech);
      if (!pair || !pair.includes(b.dataset.tplearn)) return;
      c.tech = b.dataset.tplearn;
      api.toast(dlg('onCamp.learns-technique', { who: c.name, tech: basicInfo(c.tech).name }));
      api.save();
      openTechs();
    } else if (f === 'techs') {
      techOf = { id: b.dataset.c, sel: null };
      openTechs();
    } else if (f === 'camp') openCamp();
    else if (f === 'close') closeCamp();
    else if (f === 'mend') {
      const c = s.squad.find(x => x.id === b.dataset.c);
      if (!c || !c.armourBroken || !mendsLeft(s)) return;
      c.armourBroken = false;
      s.mends = mendsLeft(s) - 1;
      api.toast(dlg('onCamp.the-armourer-mends', { who: c.name }));
      api.save();
      openCamp();
    } else if (f === 'recruit') {
      const used = new Set(s.squad.map(c => c.name).concat(s.fallen.map(c => c.name)));
      const pick = RECRUITS.find(([n]) => !used.has(n)) || ['Conscript ' + (s.fallen.length + 5), 'soldier'];
      s.squad.push(newConscript(pick[0], pick[1], dlg('onCamp.fresh-off-the-wagons-from')));
      api.toast(dlg('onCamp.joins-the-squad', { pick: pick[0] }));
      api.save();
      openCamp();
    } else if (f === 'brief') briefing();
    else if (f === 'decide') {
      closeCamp();
      (s.act === 3 ? finalChoice3 : s.act === 2 ? finalChoice2 : finalChoice)();
    } else if (f === 'act3') startAct3();
    else if (f === 'act2') startAct2();
    else if (f === 'again') {
      const q = api.quest('front');
      for (const k of Object.keys(q)) delete q[k];
      S();
      api.save();
      openCamp();
    } else if (f === 'help') {
      closeCamp();
      say(dlg('onCamp.the-front-lines'), dlg('onCamp.you-command-a-squad-of'), [
        { label: dlg('onCamp.back-to-camp'), fn: () => openCamp() }
      ]);
    }
  }
  function say(title, text, choices, face) {
    api.face(face || null);
    api.dialog(title, text, choices);
  }

  // ── a skirmish: briefing, (a choice), the fight, what came after ──
  function briefing() {
    const s = S(),
      m = list(s)[s.step];
    closeCamp();
    // the reckoning follows the quake: no briefing but the ledge itself
    if (m.id === 'reckoning')
      return say(dlg('briefing.the-ledge'), m.aside, [
        { label: dlg('briefing.fight'), fn: () => march(m) },
        { label: dlg('briefing.not-yet'), fn: () => openCamp() }
      ]);
    const go = () => {
      if (m.aside)
        say(m.name, m.aside, [
          { label: dlg('briefing.march-out'), fn: () => march(m) },
          { label: dlg('briefing.not-yet'), fn: () => openCamp() }
        ]);
      else march(m);
    };
    // a new zone: what the front has come to
    if (m.enter && !s.notes['entered_' + m.id]) {
      s.notes['entered_' + m.id] = 1;
      api.save();
      return say(ZONES[m.map].name, m.enter, [{ label: dlg('briefing.on'), fn: () => briefing() }]);
    }
    // the last skirmish: a Spirit-Speaker who has heard of you comes under a green branch
    if (m.id === 'road' && s.mercy >= 3) {
      say(
        CO.name,
        m.brief,
        [
          {
            label: dlg('briefing.go-on'),
            fn: () =>
              say(
                dlg('briefing.under-a-green-branch'),
                dlg('briefing.before-you-can-form-up'),
                [
                  { label: dlg('briefing.talk'), fn: () => endCampaign('truce') },
                  ...(s.mercy >= 4
                    ? [
                        {
                          label: dlg('briefing.take-off-the-brass-and'),
                          fn: () => endCampaign('turncoat')
                        }
                      ]
                    : []),
                  { label: dlg('briefing.do-what-malachar-wants'), fn: () => march(m) }
                ],
                'portraits/small/urzog.jpg'
              )
          }
        ],
        CO.face
      );
      return;
    }
    say(
      CO.name,
      m.brief,
      [
        {
          label: m.choice ? dlg('briefing.understood') : dlg('briefing.understood-2'),
          fn: () => {
            if (!m.choice) return go();
            const C = m.choice;
            say(
              C.title,
              C.text,
              C.options.map(o => ({
                label: o.label,
                fn: () => {
                  s.notes[m.id] = o.note;
                  s.zeal += o.zeal || 0;
                  s.mercy += o.mercy || 0;
                  noticed(o);
                  api.save();
                  go();
                }
              }))
            );
          }
        },
        { label: dlg('briefing.back-to-camp'), fn: () => openCamp() }
      ],
      CO.face
    );
  }
  // squad and Tuskholders on the map, and the field battle
  async function march(m) {
    const s = S();
    if (api.mapId() !== m.map) await api.enterMap(m.map, ZONES[m.map].spawn);
    if (m.night) api.setClock(23 * 60);
    else if (m.dusk) api.setClock(19 * 60 + 40);
    else api.setClock(10 * 60);
    const units = [api.fieldHero(m.you[0], m.you[1])];
    fit().forEach((c, i) => {
      const at = m.squad[i] || m.squad[m.squad.length - 1];
      units.push({
        key: c.key,
        level: levelOf(c),
        name: c.name,
        hp: hpOf(c),
        armourBroken: c.armourBroken,
        basics: basicsOf(c),
        tech: c.tech || null,
        team: 'A',
        tx: at[0],
        ty: at[1],
        tag: 'sq:' + c.id
      });
    });
    // your companions (Explore's party) beside you, and Urzog, come to find you once if you let him go home
    if (api.partyUnits) units.push(...api.partyUnits(m.you[0], m.you[1], units));
    if (m.guest && s.act1 === 'spared') {
      const at = api.freeSpot
        ? api.freeSpot(m.you[0] + 1, m.you[1], units)
        : { tx: m.you[0] + 1, ty: m.you[1] + 1 };
      units.push({
        key: 'urzog',
        wizard: true,
        team: 'A',
        tx: at.tx,
        ty: at.ty,
        name: 'Urzog Furrowkeeper',
        tag: 'guest'
      });
      api.toast(dlg('march.urzog-furrowkeeper-steps-out-of'));
    }
    const angry = m.angry && s.zeal >= 2 ? 1 : 0;
    // the prisoners rise (Act II's yard, with mercy shown): the last foes on the list are kept busy inside
    const foes = m.uprising && s.mercy >= m.uprising.mercy ? m.foes.slice(0, -m.uprising.drop) : m.foes;
    for (const [key, lv, tx, ty, name, needsArt] of foes) {
      if (needsArt && !hasArt(key)) continue;
      if (key === 'urzog')
        units.push({ key: 'urzog', wizard: true, team: 'B', tx, ty, name: 'Urzog Furrowkeeper', tag: 'orc' });
      else
        units.push({
          key,
          level: Math.min(3, lv + angry),
          team: 'B',
          tx,
          ty,
          name: name || foeName(key),
          tag: 'orc'
        });
    }
    s.tries++;
    showTab(false); // no camp in the middle of a fight
    if (foes !== m.foes) api.toast(dlg('march.in-the-workhouse-the-prisoners'));
    api.fight({
      title: m.name,
      intro: dlg('march.your-squad-forms-up-give'),
      helpTitle: dlg('march.the-front-lines'),
      units,
      cx: m.you[0],
      cy: m.you[1],
      canWithdraw: true,
      traps: trapsFor(m),
      onEnd: res => afterFight(m, res)
    });
  }
  // A name for a foe the mission doesn't name, from the user's old Moriquende Mardi lists (js/names.js): the
  // Tuskholders are Urth (the moderate tribe in the ascendant: Gudd'matt'xorr), the deep dwarves have their old
  // metal-and-stone names (Iarann Khanvil). The fighter's kind stays in front, so you can still tell them apart.
  const FOE_NAMES = {
    tusk_warrior: ['Warrior', 'orc', 'm'],
    tusk_spear: ['Spear', 'orc', 'm'],
    tusk_hunter: ['Hunter', 'orc', 'f'],
    tusk_guard: ['Hold-Warden', 'orc', 'f'],
    tusk_militia: ['Smallholder', 'orc'],
    deep_warden: ['Warden', 'dwarf', 'm'], // the art: drab hoods are the men's (docs/frontlines-design.md)
    deep_bolter: ['Bolter', 'dwarf', 'm'],
    deep_delver: ['Delver', 'dwarf', 'm']
  };
  function foeName(key) {
    const N = window.Names,
      f = FOE_NAMES[key];
    if (!N || !f) return undefined;
    const sex = f[2] || (Math.random() < 0.5 ? 'm' : 'f');
    return f[0] + ' ' + (f[1] === 'orc' ? N.orc('urth', sex) : N.dwarf(sex).name);
  }
  // the rune-traps for a skirmish that has them: [n, x0, y0, x1, y1] scattered at random (fresh every try)
  function trapsFor(m) {
    if (!m.traps) return null;
    const [n, x0, y0, x1, y1] = m.traps,
      kinds = ['rockfall', 'rockfall', 'rune', 'snare'],
      out = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) {
      const tx = x0 + Math.floor(Math.random() * (x1 - x0 + 1)),
        ty = y0 + Math.floor(Math.random() * (y1 - y0 + 1));
      if (out.some(t => Math.abs(t.tx - tx) + Math.abs(t.ty - ty) < 2)) continue;
      if (Math.abs(tx - m.you[0]) + Math.abs(ty - m.you[1]) < 3) continue;
      out.push({ tx, ty, kind: kinds[Math.floor(Math.random() * kinds.length)] });
    }
    return out;
  }
  function afterFight(m, res) {
    const s = S();
    // the squad: wounds, and who fell
    const lost = [];
    for (const u of res.units || []) {
      if (!u.tag || !u.tag.startsWith('sq:')) continue;
      const c = s.squad.find(x => x.id === u.tag.slice(3));
      if (!c) continue;
      if (u.armourBroken) c.armourBroken = true;
      if (u.out && res.aborted !== 'withdraw') {
        if (Math.random() < DIE_CHANCE) {
          s.squad = s.squad.filter(x => x !== c);
          s.fallen.push({ name: c.name, where: m.name });
          lost.push(c.name + ' fell');
        } else {
          c.status = 'wounded';
          c.hp = 1;
          lost.push(dlg('afterFight.is-carried-off-badly-wounded', { c: c.name }));
        }
      } else c.hp = Math.max(1, u.hp);
    }
    const won = res.won && !res.aborted;
    // a night in camp: everyone heals; the badly wounded who sat this one out are fit again
    const night = () => {
      s.mends = MENDS;
      for (const c of s.squad) {
        const sat = !res.units.some(u => u.tag === 'sq:' + c.id);
        if (c.status === 'wounded' && sat) c.status = 'ok';
        // (whoever has Stamina wakes whole)
        const stam = basicsAt(basicsOf(c), levelOf(c)).includes('stamina');
        if (c.status === 'ok')
          c.hp = Math.min(maxOf(c), hpOf(c) + Math.round(maxOf(c) * (stam ? 1 : NIGHT_HEAL)));
      }
      restParty();
    };
    if (won) for (const c of s.squad) if (res.units.some(u => u.tag === 'sq:' + c.id && !u.out)) c.xp++;
    const lossNote = lost.length ? '\n\n' + lost.join('. ') + '.' : '';
    if (!won) {
      night();
      api.save();
      say(
        res.aborted === 'withdraw' ? dlg('afterFight.you-pull-back') : dlg('afterFight.driven-back'),
        dlg('afterFight.malachar-says-nothing-at-all', {
          either:
            res.aborted === 'withdraw'
              ? dlg('afterFight.you-sound-the-withdrawal-and')
              : dlg('afterFight.your-squad-drags-you-back', {
                  either:
                    s.act === 3
                      ? dlg('afterFight.the-mountain-holds')
                      : s.act === 2
                        ? dlg('afterFight.stillmark-holds')
                        : dlg('afterFight.the-tuskholders-hold')
                }),
          lossNote
        }),
        [{ label: dlg('afterFight.to-the-camp'), fn: () => openCamp() }]
      );
      return;
    }
    // won: what came after, and on to the next skirmish
    const A = AFTER[m.id],
      next = () => {
        night();
        s.step++;
        api.save();
        if (m.id === 'road') return finalChoice();
        if (m.id === 'yard') return finalChoice2();
        if (m.id === 'reckoning') return finalChoice3();
        if (m.id === 'ambush') return quake();
        if (prefectCalls()) return;
        const nm = list(s)[s.step];
        // the front moves on to the next zone: you go with it
        if (nm && nm.map !== m.map) api.enterMap(nm.map, ZONES[nm.map].spawn).then(() => openCamp());
        else openCamp();
      };
    if (!A) return next();
    let text = typeof A.text === 'string' ? A.text : A.text[s.notes[m.id]] || Object.values(A.text)[0];
    text += lossNote;
    if (A.options)
      say(
        A.title,
        text,
        A.options.map(o => ({
          label: o.label,
          fn: () => {
            s.zeal += o.zeal || 0;
            s.mercy += o.mercy || 0;
            noticed(o);
            if (o.note) s.notes[m.id] = o.note;
            if (o.take) takeAway(o.take, dlg('afterFight.reported-by-you'));
            next();
          }
        }))
      );
    else say(A.title, text, [{ label: dlg('afterFight.onward'), fn: next }]);
  }
  // your companions notice a zeal or mercy choice (regard, js/companion_talk.js)
  function noticed(o) {
    if (!api.approve) return;
    if (o.zeal) api.approve('zeal');
    if (o.mercy) api.approve('mercy');
  }
  // a conscript taken by the Prefecture: off the squad, onto the list
  function takeAway(name, why) {
    const s = S(),
      c = s.squad.find(x => x.name === name);
    if (!c) return null;
    s.squad = s.squad.filter(x => x !== c);
    s.taken.push({ name: c.name, why });
    return c;
  }
  // once your mercy reaches 2, the Prefect comes for your most seasoned conscript
  function prefectCalls() {
    const s = S();
    if (s.mercy < 2 || s.notes.prefectCame) return false;
    s.notes.prefectCame = 1;
    const c = s.squad.slice().sort((a, b) => b.xp - a.xp)[0];
    if (!c) return false;
    takeAway(c.name, 're-education');
    api.save();
    say(
      PREFECT_TAKES.title,
      PREFECT_TAKES.text.replace('{who}', c.name),
      [{ label: dlg('prefectCalls.to-the-camp'), fn: () => openCamp() }],
      PREFECT_FACE
    );
    return true;
  }
  // Urzog beaten on the Hollin Road: what you do with him decides the ending
  function finalChoice() {
    say(
      dlg('finalChoice.the-hollin-road'),
      dlg('finalChoice.urzog-is-down-on-the'),
      [
        { label: dlg('finalChoice.take-him-to-malachar-in'), fn: () => endCampaign('chains') },
        { label: dlg('finalChoice.let-him-go-home'), fn: () => endCampaign('spared') }
      ],
      'portraits/small/urzog.jpg'
    );
  }
  // Act II: the Dominion turns west. The squad marches with you; the orcs are behind you, one way or another.
  function startAct2() {
    const s = S();
    s.act1 = s.ending;
    Object.assign(s, { act: 2, ending: null, step: 0, mercy: 0, zeal: 0, notes: {} });
    for (const c of s.squad) {
      c.status = 'ok';
      c.hp = null; // a summer's march: everyone healed
    }
    restParty(MARCH_DAYS);
    api.save();
    closeCamp();
    const was =
      s.act1 === 'chains'
        ? dlg('startAct2.hollin-hold-opened-its-gates')
        : dlg('startAct2.urzog-went-home-and-hollin');
    say(
      dlg('startAct2.westward'),
      dlg('startAct2.the-dominion-is-drunk-on', { was }),
      [
        {
          label: dlg('startAct2.march-west'),
          fn: () => api.enterMap('hallow_march', ZONES.hallow_march.spawn).then(() => openCamp())
        }
      ],
      CO.face
    );
  }
  // the Gaol-Master beaten in the Yard: what you do with Stillwater's prisoners decides Act II's ending
  function finalChoice2() {
    const s = S();
    const opts = [
      { label: dlg('finalChoice2.hand-them-to-the-prefect'), fn: () => endCampaign('newchains') },
      { label: dlg('finalChoice2.break-the-ward-stones-and'), fn: () => endCampaign('opengaol') }
    ];
    if (s.mercy >= 3)
      opts.push({
        label: dlg('finalChoice2.lead-them-out-yourself-west'),
        fn: () => endCampaign('wardbreaker')
      });
    say(dlg('finalChoice2.stillwater'), dlg('finalChoice2.the-gaol-master-yields-his'), opts);
  }
  // Act III: the sortie into the Greatspine
  function startAct3() {
    const s = S();
    s.act2 = s.ending;
    Object.assign(s, { act: 3, ending: null, step: 0, mercy: 0, zeal: 0, notes: {} });
    for (const c of s.squad) {
      c.status = 'ok';
      c.hp = null;
    }
    restParty(MARCH_DAYS);
    api.save();
    closeCamp();
    const was =
      s.act2 === 'newchains'
        ? dlg('startAct3.stillwater-makes-silence-staffs-for')
        : dlg('startAct3.youre-stripped-of-your-rank');
    say(
      dlg('startAct3.the-greatspine'),
      dlg('startAct3.the-dominion-has-its-slice', { was }),
      [
        {
          label: dlg('startAct3.march-south'),
          fn: () => api.enterMap('spine_pass', ZONES.spine_pass.spawn).then(() => openCamp())
        }
      ],
      CO.face
    );
  }
  // the deep dwarves' earthquake-trap: the map shakes while the track goes, the story is told, then the
  // Prefect turns on you (the last skirmish)
  const later2 = (ms, fn) => setTimeout(fn, ms);
  function quake() {
    const s = S();
    let t0 = performance.now();
    const shake = () => {
      const k = (performance.now() - t0) / 4200;
      return k > 1 ? 0 : 26 * Math.sin(Math.PI * Math.min(1, k * 1.4)) + 4;
    };
    const sound = (f, v) => {
      try {
        const a = new Audio(f);
        a.volume = v;
        a.play().catch(() => {});
      } catch (e) {}
    };
    const tell = i => {
      if (i >= QUAKE.length) {
        s.notes.quake = 1;
        api.save();
        return openCamp();
      }
      if (i === 2) {
        // the track goes: the map shakes, rock falls
        t0 = performance.now();
        sound('audio/sfx/delve/cavein.mp3', 0.8);
        later2(1500, () => sound('audio/sfx/delve/tremor.mp3', 0.7));
        api.scene({ update() {}, actors: () => [], over() {}, shake });
        return later2(4200, () => {
          api.scene(null);
          say(dlg('quake.the-deepgate-gorge'), QUAKE[i], [{ label: '…', fn: () => tell(i + 1) }]);
        });
      }
      say(dlg('quake.the-deepgate-gorge'), QUAKE[i], [
        {
          label: i === QUAKE.length - 1 ? dlg('quake.stand-your-ground') : '…',
          fn: () => (i === QUAKE.length - 1 ? march(list(s)[s.step]) : tell(i + 1))
        }
      ]);
    };
    tell(0);
  }
  // the Prefect beaten on the ledge: the way south, and what's left of the Dominion's report
  function finalChoice3() {
    const s = S();
    const end = () => endCampaign(s.notes.ambush === 'corraFreed' ? 'deepstair' : 'concord');
    say(dlg('finalChoice3.the-ledge'), dlg('finalChoice3.the-prefect-is-on-his'), [
      { label: dlg('finalChoice3.leave-him-to-the-mountain'), fn: end },
      {
        label: dlg('finalChoice3.send-him-north-with-the'),
        fn: () => {
          s.notes.prefectSent = 1;
          end();
        }
      }
    ]);
  }
  function endCampaign(id) {
    const s = S();
    s.ending = id;
    if (api.deed) api.deed('fl_' + id); // your companions remember it (and approve or not)
    s.step = list(s).length;
    api.save();
    const E = ENDINGS[id];
    say(E.title, E.text, [
      { label: dlg('endCampaign.go-on'), fn: () => newCompanions(id, () => offerSergeant(openCamp)) }
    ]);
  }
  // ── who walks on with you (companions step 5) ──
  const COMP_WINS = [0, 3, 8, 15]; // Explore's COMPANION_WINS: a companion who joins at a level has its wins
  // your best conscript still alive: the most skirmishes, then the most HP
  const bestConscript = s => s.squad.slice().sort((a, b) => b.xp - a.xp || hpOf(b) - hpOf(a))[0] || null;
  function companionRec(key) {
    const s = S(),
      C = COMPS[key],
      N = window.Names,
      rec = { key, name: C.name, wizard: !!C.wizard, level: 0 };
    if (C.base) rec.base = C.base;
    if (key === 'fl_speaker') rec.name = N ? N.orc('urth', 'f') : 'the Spirit-Speaker'; // a young woman of the Urth
    if (key === 'fl_warden') {
      rec.name = N ? N.orc('urth', 'f') : 'Hold-Warden';
      rec.level = 1;
    }
    if (key === 'fl_corra') rec.level = 1;
    if (key === 'fl_sergeant') {
      const c = bestConscript(s);
      if (!c) return null;
      rec.name = c.name;
      rec.base = c.key;
      rec.level = levelOf(c);
      rec.tech = c.tech;
      rec.basics = basicsOf(c); // what they learnt in the squad comes with them
      s.squad = s.squad.filter(x => x !== c); // out of the squad and into your party
      s.sergeant = c.name;
    }
    rec.wins = COMP_WINS[rec.level];
    return rec;
  }
  function newCompanions(id, done) {
    const s = S(),
      e = ENDING_COMPS[id],
      keys = (typeof e === 'function' ? e(s) : e || []).filter(k => !(api.inParty && api.inParty(k)));
    const next = i => {
      if (i >= keys.length) return done();
      const rec = companionRec(keys[i]);
      if (!rec) return next(i + 1);
      api.joinCompanion(rec);
      say(
        dlg('newCompanions.joins-you', { rec: rec.name }),
        JOIN_TEXT[keys[i]].replace('{name}', rec.name),
        [{ label: dlg('newCompanions.go-on'), fn: () => next(i + 1) }],
        joinFace(rec)
      );
    };
    next(0);
  }
  const joinFace = rec =>
    rec.wizard
      ? (COMP_DEFS[rec.key] && (COMP_DEFS[rec.key].rescuedFace || COMP_DEFS[rec.key].face)) ||
        'portraits/small/' + rec.key + '.jpg'
      : 'portraits/small/' + rec.base + '.jpg';
  // whatever the ending, your best conscript may walk on with you as your sergeant (once)
  function offerSergeant(done) {
    const s = S(),
      c = bestConscript(s);
    if (s.sergeant || !c) return done();
    say(
      dlg('offerSergeant.your-sergeant'),
      dlg('offerSergeant.finds-you-by-the-fire', { c: c.name }),
      [
        {
          label: dlg('offerSergeant.make-your-sergeant', { c: c.name }),
          fn: () => {
            const rec = companionRec('fl_sergeant');
            api.joinCompanion(rec);
            say(
              dlg('offerSergeant.your-sergeant'),
              JOIN_TEXT.fl_sergeant.replace('{name}', rec.name),
              [{ label: dlg('offerSergeant.go-on'), fn: done }],
              joinFace(rec)
            );
          }
        },
        { label: dlg('offerSergeant.keep-them-with-the-squad'), fn: done }
      ],
      'portraits/small/' + c.key + '.jpg'
    );
  }

  // ── tests ──
  FL._state = () => api && JSON.parse(JSON.stringify(S()));
  FL._go = i => {
    const s = S();
    if (i != null) s.step = i;
    march(list(s)[s.step]);
  };
  FL._end = id => endCampaign(id); // an act's ending (tests): the companions it brings, the sergeant offer
  FL._mission = id => MISSIONS.concat(MISSIONS2, MISSIONS3).find(m => m.id === id);
  // jump to Act II (tests): as if the orcs had been beaten in chains
  FL._quake = () => quake(); // the earthquake scene (tests)
  // jump to Act III (tests): as if Act II ended in New Chains
  FL._act3 = () => {
    const s = S();
    s.act = 2;
    s.ending = 'newchains';
    startAct3();
  };
  FL._act2 = () => {
    const s = S();
    s.ending = 'chains';
    startAct2();
  };
  // a fresh campaign (tests)
  FL._reset = () => {
    const q = api.quest('front');
    for (const k of Object.keys(q)) delete q[k];
    S();
  };
  FL.MISSIONS = MISSIONS;
  FL.MISSIONS2 = MISSIONS2;
  FL.MISSIONS3 = MISSIONS3;
  window.FrontLines = FL;
})();
