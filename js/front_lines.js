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
    taunts: [
      'You march on our fields with torches. Go home, conscript.',
      'Every furrow here has a name. Ours.',
      'The ancestors remember. So will I.'
    ],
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
      sprite: 'sprites/frontline/urzog.png', // stand-in: Urzog himself
      face: 'portraits/small/urzog.jpg',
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
      sprite: 'sprites/folk/keeper.png', // stand-in: Mr Quill's figure
      face: 'portraits/small/keeper.jpg',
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
      sprite: 'sprites/folk/dealer.png', // stand-in: Widow Coyle's figure
      face: 'portraits/small/dealer.jpg',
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
    fl_speaker:
      '{name}, Urzog’s apprentice, is waiting at the gate with a pack and a staff of bog-oak. “The Spirit-Speaker says you will need someone who knows the names of things here. He says I talk too much. He says you will not mind.”',
    fl_warden:
      'A hold-warden walks back with you from the verge, in polished steel and a black bear cloak: {name}, sworn to Hollin Hold and sent with you as the truce’s witness. “Where you go, I go, until the Greywater forgets this. It is a long-memoried river.”',
    mal: 'Malachar finds you at the medal-giving. “You did what was needed, Captain, and you didn’t flinch. I’ve asked for you. Where the Dominion sends you, I’ll be at your shoulder.” It isn’t clear whether that’s a reward.',
    frederick:
      'A wizard in black steps down from a Varrow coach with the Prefecture’s seal on its door: Frederick the Black, sent to watch you. “Don’t mistake me for one of Sallow’s clerks. The Creed is a ladder. I intend to climb it. So, I think, do you.”',
    fl_staffmaker:
      'On the causeway an old man with burnt fingers catches you up: Abner Quist, whose initials were under the grip of the first silence staff you picked up. “Eleven hundred bolts and more staffs than I can count. I want to spend what’s left of me unmaking them. I’m told you’re the one to follow for that.”',
    fl_hedgewitch:
      'At the edge of the mere a woman with herbs in her hat is waiting: Rue Hallam of Sedgecombe, Nettle’s mother. “She’s in Hollin, safe among the pigs, they tell me. I owe you a daughter. I pay my debts, Captain, and I can dress a wound better than any Dominion surgeon.”',
    fl_corra:
      'Corra stands at the top of the Deep Stair on her crutch while the others go down into the light. “The mountain can spare me. It says it would rather I watched you.” She taps a rune on her glove. “I lay traps. Don’t step where I tell you not to.”',
    fl_sergeant:
      '{name} falls in beside you as if nothing else had been possible. “Somebody has to keep you alive, Captain. Might as well be the one who’s had the practice.”'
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
      line: 'Twenty years a soldier. First time I’ve been told to burn barley.'
    },
    {
      name: 'Dace Ironwright',
      key: 'halberdier',
      line: 'Smith’s boy from Varrow. They took the whole street.'
    },
    {
      name: 'Kit Fell',
      key: 'archer',
      line: 'I can hit a crow at a hundred paces. I’d rather not hit anything.'
    },
    { name: 'Pip Larkin', key: 'soldier', line: 'I’m seventeen. I told them sixteen, they wrote eighteen.' }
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
  const PREFECT = 'Prefect Corvel Sallow';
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
      enter:
        'The Mire. Three weeks of rain on a border nobody had fought over for a hundred years, until the Dominion decided it should be further east. The trench smells of wet wool and lamp oil. Over the top, a waste of mud, and beyond it the Tuskhold line: earthworks, well built, well kept, and behind them the smoke of cookfires.',
      brief:
        'Captain. You are a conscript, and a wizard, so the Dominion has given you a commission. Do not mistake it for trust.\n\nPrefect Sallow will read the Creed.\n\n“One Brass, One Will. What we strike, we own. The orc is a weed in the Dominion’s garden, and a garden is not asked whether it wants weeding.”\n\nThank you, Prefect. At the whistle you go over the top and take their line. Anyone who turns back, the Prefect will deal with.',
      aside:
        'Through a gap in the sandbags: orc soldiers behind their earthworks, in mail of good Tuskhold steel with bone and fur over it, the old way. Better steel than yours. One is mending a strap. One is eating an apple. One looks straight at you through the rain and doesn’t look away.'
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
      brief:
        'You have their line, Captain. Now keep it. They will come back tonight; orcs always do, they are sentimental about mud.\n\nThe Prefect reminds you that a position given up is a crime against the Creed.',
      aside:
        'After midnight. The rain has stopped. From the scrub to the east, horns, low and slow, answering each other.'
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
      enter:
        'The line broke, and the Dominion pushed on into the Hollin Scrub: birch and thorn and bracken, boar wallows, a hunters’ track kept clear by someone who loved it. The Tuskhold soldiers fall back through it, slowly, making you pay for every glade.',
      brief:
        'Their rearguard is in the Thornwood, Captain: hunters with bows, a few spears. They are buying time. For what, the Prefect would like to know, and so would I.\n\nClear the glade.'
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
      brief:
        'The Greywater, Captain. Over that old bridge is the Hollin Salient: their farms, and beyond them Hollin Hold. Their soldiers have made a stand on the far bank.\n\nYou are wondering why the Dominion bothers. The witch-finders of Stillmark would burn every mage in this camp, and we would hang theirs, but for now we each have better things to do. The orcs are not human, Captain. The Prefect will tell you that is reason enough. The Dominion does not stop at rivers.'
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
      enter:
        'Over the river, the Hollin Holdings. Not great fields: small family holdings, a kitchen plot each, turnips and kale and beans on hazel poles, a pig pen, a well, washing on the line. The soldiers are spent. The people waiting for you on the road are pig-farmers with boar-spears.',
      brief:
        'Farmers, Captain. Pig-farmers. Their soldiers have run out, so they send their grandmothers.\n\nThe Prefect’s instructions are these: the holdings are to be burnt and the herds destroyed. A hold that is hungry in spring opens its gates.',
      choice: {
        title: 'The holdings',
        text: 'Your orders: burn the holdings, kill the pigs. A sow with eleven piglets watches you over her pen. On the washing line, a baby’s blanket.',
        options: [
          { label: '🔥 Burn and slaughter, as ordered', zeal: 1, note: 'burnt' },
          {
            label: '🐖 Turn the pigs loose into the scrub and burn an empty barn for the Prefect’s smoke',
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
        ['tusk_hunter', 1, 41, 31],
        ['tusk_militia', 1, 49, 31]
      ],
      brief:
        'Their priest has come down from the hold. Urzog, they call him: a Spirit-Speaker. He has gathered wardens at the spiral shrine on the rise.\n\nWizards break wizards, Captain. That is why the Dominion keeps us. Break him, and then pull that shrine down. The Prefect says a people who see their gods fall, fall after them.',
      aside:
        'On the rise, an old orc in a ragged hooded robe, the dress of the Spirit-Speakers since before the holds had walls, a bone staff hung with feathers and beads. No college taught him: Spirit-Speakers learn at the knee of the one before, by word of mouth, and the orcs say the magic is the ancestors\u2019, only lent. He isn’t shouting. He is talking quietly to the wardens beside him, and they are nodding.'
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
        ['tusk_guard', 1, 49, 22],
        ['tusk_warrior', 1, 50, 18],
        ['tusk_spear', 1, 50, 24]
      ],
      angry: 1,
      brief:
        'The road to Hollin Hold is open, but for one thing: the Spirit-Speaker has drawn up the last of the hold’s wardens across it.\n\nBring me Urzog, in chains or otherwise. Then the hold will open, and you, Captain, can go home with a medal instead of in a box. The Prefect has already written your citation. He can as easily write something else.',
      aside: 'At the end of the road, the walls of Hollin Hold. On them, small figures. Children, watching.'
    }
  ];

  // ── Act II: the Stillmark war. Win the Dominion its ground on the Tusk March (the chains or spared endings; the
  // Tuskholds aren't beaten, but the Dominion has its victory and a slice of the March) and it gets carried
  // away: it breaks its truce with Stillmark and marches west. Stillmark outlaws magic and shuts every wizard
  // it finds in warded gaols, where they're made to craft the weapons it fights magic with: silence staffs,
  // enchanted bolts, warded plate and potions (fighters.json hm_*, their `gear`; HALLOW_GEAR in js/game.js). Five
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
      enter:
        'The Dominion took a slice of the Tusk March and has been drunk on it since. Six months ago it signed a truce with Stillmark under the crossed hammers. Then Stillmark’s envoy sat through the Creed at the victory feast, and a Hale broadsheet called the March “a squabble over pigsties”. Now the Prefecture prints a broadsheet every morning: STILLMARK HARBOURS WITCHES, STILLMARK SHORTS OUR GRAIN, STILLMARK MOCKS THE CREED. The army turns west.\n\nYou know what Stillmark does to wizards. Everyone does. It shuts them away in warded gaols and calls it care.',
      brief:
        'Captain. You are wondering why a nation of farmers who hate magic should worry a battle-mage. Here is why.\n\nStillmark keeps every wizard it catches in its gaols, and makes them work: staffs that silence a mage when they strike, bolts that unpick a ward, plate that magic slides off, and potions, which Stillmark is happy enough to drink. Wizards’ work, in the hands of people who would hang you.\n\nTheir wardens carry silence staffs. Do not let one touch you. The Prefect will read the Creed.\n\n“One Brass, One Will. Stillmark broke faith with the Dominion the day it was born.”\n\nThe border patrol is at the truce-stone. Take it.',
      aside:
        'On the road ahead, a squad in grey surcoats round a carved stone: the truce-stone, with both nations’ seals on it, the wax still bright. Their wardens carry quarterstaves of black wood bound in silver. Even from here you can feel them: a faint dullness in your magic, like a hand over a candle.'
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
        ['hm_captain', 0, 23, 16, 'Captain Isembard Thorne'],
        ['hm_warden', 0, 25, 18],
        ['hm_warden', 1, 21, 18],
        ['hm_crossbow', 0, 24, 14],
        ['hm_crossbow', 0, 22, 14]
      ],
      brief:
        'Sedgecombe. A village on the Hale Road with a chapel and a green. Their captain has drawn up on the green: a gentleman of the Hale in warded plate. Your fire will slide off him, Captain; the wizards who made that armour made it well. Strike his wardens, and let your squad’s steel find the captain.\n\nThe Prefect wishes it known that the villagers are not to be harmed, as they will be Dominion subjects by spring. He is having a broadsheet printed to tell them so.',
      aside:
        'The village is shuttered. On the green the captain is talking to his wardens, then he turns and raises a hand to you, almost courteously. By the crossroads, the witch-finders’ gallows, newer than anything else in Sedgecombe.'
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
        ['hm_captain', 1, 3, 20, 'Witch-Finder Roderick Vane'],
        ['hm_warden', 1, 4, 18],
        ['hm_warden', 1, 4, 22],
        ['hm_crossbow', 0, 2, 17],
        ['hm_crossbow', 1, 2, 23]
      ],
      angry: 1,
      brief:
        'A column has left Hale by night, heading east for Stillwater, the gaol on the mere. Witch-finders, Captain, with a prison cart. Three wizards in it, in silver shackles. The Dominion has a use for wizards. Stop the column.',
      aside:
        'Lanterns on the road, and a cart with a canvas hood. From inside it, someone humming, very quietly, the way you do to keep from screaming.'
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
        ['hm_captain', 1, 25, 29, 'Sergeant-Warden Margery Pike']
      ],
      angry: 1,
      enter:
        'Stillwater. A black mere, a stone causeway, and on the island the gaol: a grey curtain wall with silver in it, ward-stones at the corners humming in the dark. As you come close your magic goes heavy and slow, like wading. Behind the Dominion’s lines, a wagon of empty shackles has come up from the rear. Nobody will say who they’re for.',
      brief:
        'Stillwater, Captain. Stillmark’s great gaol. Behind those walls, two hundred wizards, making silence staffs by the gross. Take the gate. The Prefect is most anxious that the prisoners be kept safe. They are Dominion property now.',
      aside:
        'The causeway is narrow: three abreast. At the gate, crossbows. On the water, mist. Somewhere inside, a bell starts to ring.'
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
        ['hm_captain', 2, 25, 14, 'Gaol-Master Obed Ketch'],
        ['hm_warden', 1, 22, 16],
        ['hm_warden', 1, 28, 16],
        ['hm_crossbow', 1, 18, 13],
        ['hm_crossbow', 1, 32, 13],
        ['hm_warden', 2, 25, 12]
      ],
      angry: 1,
      // mercy shown in this act: the prisoners in the Workhouse turn their own staffs on the wardens
      uprising: { mercy: 2, drop: 2 },
      brief:
        'You hold the gate. In the yard, the Gaol-Master and the last of his wardens. Finish it, Captain. Then the Dominion has two hundred wizards, and you will have a promotion.',
      aside:
        'The yard, worn into a ring by a hundred years of prisoners walking it. At every barred window, faces. The Gaol-Master stands in front of the chapel in plate that shines with runes, a ledger under his arm, as if he were going to take a register.'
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
      enter:
        'The Greatspine. The Dominion’s maps show nothing south of the foothills but a row of little skulls. The Prefect had a broadsheet printed before the sortie left Varrow: THE GREATSPINE IS OURS. Four thousand men, mules, a battery of brass, and you.\n\nThe track climbs into snow. On the second day the scouts stop coming back.',
      brief:
        'Captain. Something in the scree ahead has killed two scouting parties: the men say the rocks got up. Mountain goblins too, in the cracks.\n\nThe Prefect says the Dominion does not fear stones. Clear the scree.',
      aside:
        'Loose stone, sliding under your boots. Then, ahead, a heap of it stands up, and keeps standing up, until it’s taller than a man. In the cracks either side, small yellow eyes.'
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
      brief:
        'A shelf of flat rock below the pass, swept clean. The engineers call it the Rune Stair, for the marks under the dust. More of those things are on it, and goblins.\n\nThe Prefect has been told the marks are dwarf-work, and traps. He says they are a primitive superstition. Lead the way, Captain. A wizard can feel such things, I am told.',
      aside:
        'The dust on the shelf has been swept into little spirals. Under it, here and there, a carved line catches the light. Your magic pricks, faintly, like a limb waking up. Walk carefully: you’ll feel a rune-trap when you come within a couple of strides of it.'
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
        ['deep_thane', 1, 16, 29, 'Thane-Warden Ostra Gloomhelm'],
        ['deep_warden', 0, 12, 27],
        ['deep_bolter', 1, 20, 27],
        ['deep_bolter', 0, 11, 24],
        ['deep_delver', 0, 19, 19],
        ['deep_delver', 1, 14, 30]
      ],
      enter:
        'The Deepgate Gorge. The track runs along the lip of a ravine so deep it’s dusk at the bottom at noon, the Spinewater a grey thread far below. The whole army is strung out along it, four thousand men in single file, the brass battery groaning on its mules.\n\nThe men have stopped singing.',
      brief:
        'We are through the worst of it, Captain. Beyond this gorge the track drops to the Concord, and the Prefect will plant the hammers on its first canal.\n\nYour squad has the rearguard of the vanguard. Keep the column moving.',
      aside:
        'Dusk. The sun goes behind the peaks and the gorge goes blue. Then, all along the rocks above the track, small lanterns open, one after another, dozens of them, and under each one a pointed hood of grey or brown and a face as pale as a cave-fish, pink eyes narrowed against what’s left of the light. Among them, in a black hood stiffened into a tricorn, a jewel at the throat, one who gives the orders.'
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
        ['prefect', 0, 16, 41, 'Prefect Corvel Sallow'],
        ['soldier', 2, 13, 40, 'Prefecture Guard'],
        ['halberdier', 2, 19, 40, 'Prefecture Guard'],
        ['archer', 1, 15, 43, 'Prefecture Guard'],
        ['soldier', 1, 18, 42, 'Prefecture Guard']
      ],
      aside:
        'The ledge, where the track drops south. Far below, through a gap in the cloud, a flat country of straight canals and smoke: the Concord. Between you and it, the Prefect, his brass-collared guards, and a Stillwater silence staff.'
    }
  ];
  // the quake: the deep dwarves' earthquake-trap takes the army (a scene that shakes the map, then the story)
  const QUAKE = [
    'The Thane-Warden is down, and the deep dwarves melt back into the rock as fast as they came. The column starts moving again. Nobody cheers.\n\nThen the ground hums.',
    'It comes up through your boots: a note too low to hear, and every rune on every rock along the gorge lights at once, a line of fire running the length of the ravine’s lip. The Prefect is shouting something.\n\nThe track goes.',
    'A mile of it, all at once, and four thousand men with it: the column, the mules, the brass battery, the standards, down into the dusk of the ravine. The noise goes on for a long time. Then it stops, and the Spinewater goes on, a grey thread far below, exactly as it did before.',
    'Where you stood the lip held: a stretch of track no longer than a street, your squad on it, and a few dozen others. Among them, white with dust, the Prefect.\n\nHe looks at the ravine, and then at you.\n\n“You led us onto that shelf. You said you could feel their traps. You walked us into this. This failure has a name, Captain, and it is going in my report.” He raises his hand to his guards. “Arrest the battle-mage.”'
  ];

  // what happened after each skirmish, from the other side (and the choice it asks of you)
  const AFTER = {
    overthetop: {
      title: 'The Tuskhold line',
      text: 'The line is yours. In the last of the fighting a Tuskhold boy, no older than Pip, threw down his spear and ran, and Pip lowered his own and let him go.\n\nThe Prefect saw. He wants a name for his report.',
      options: [
        { label: '📜 Give him Pip’s name', zeal: 1, take: 'Pip Larkin' },
        { label: '🙋 Tell him you called the halt', mercy: 1 }
      ]
    },
    redoubt: {
      title: 'Dawn on the redoubt',
      text: 'They came, and they went back, carrying their wounded with them. In the mud by the earthworks Kit finds a letter on a fallen warrior, in the orcs’ angular hand. Dace can read a little orcish; his grandmother was from the border. “Dear Da,” it says. “The old sow had eleven. I named the smallest after you.”\n\nThe Prefect wants all enemy papers burned.',
      options: [
        { label: '🔥 Burn it', zeal: 1 },
        { label: '✉ Keep it, and say nothing', mercy: 1 }
      ]
    },
    thornwood: {
      title: 'What they were buying time for',
      text: 'Beyond the Thornwood the track is full of them: families, handcarts piled with bedding and pots, old orcs leaning on young ones, children driving pigs. The hunters held the glade so they could get away.\n\nMalachar’s runner: “Cut them off. Fugitives become soldiers.”',
      options: [
        { label: '⚔ Cut them off, as ordered', zeal: 1 },
        { label: '🚶 Let the column pass, and report the track was empty', mercy: 1 }
      ]
    },
    ford: {
      title: 'On the bridge',
      text: 'The bridge is yours. Bridge-Warden Hrog lies on the far end with two of his soldiers, wounded. He is trying to tie a tourniquet with his teeth.\n\nThe Prefect: “No prisoners to feed. March them back for the work gangs.”',
      options: [
        { label: '⛓ March them back, as ordered', zeal: 1 },
        { label: '🩹 Bind their wounds and let them limp home', mercy: 1 }
      ]
    },
    holdings: {
      title: 'Smoke over the holdings',
      text: {
        burnt:
          'The holdings burn all afternoon. You can see the smoke from Hollin’s walls; so can they. Nobody in your squad eats that night. In the ashes of a pen Pip, or whoever is in Pip’s place now, finds a child’s carved wooden boar.',
        spared:
          'An empty barn makes a fine black smoke for the Prefect. The pigs are deep in the scrub by dusk, and the sow’s family will find her. The Prefect looks at the smoke, and then at you, for a long time.'
      }
    },
    trucestone: {
      title: 'The truce-stone',
      text: 'The patrol falls back on Sedgecombe, carrying their wounded and leaving a silence staff in the road. You pick it up: black wood, silver wire, and under the grip, scratched very small, initials and a date. Whoever made it signed it, the way a craftsman does.\n\nThe Prefect wants the truce-stone broken up and its pieces sent to Varrow for the broadsheets.',
      options: [
        { label: '⚒ Break it up, as ordered', zeal: 1 },
        { label: '🪨 Leave it standing in the road', mercy: 1 }
      ]
    },
    sedgecombe: {
      title: 'The shuttered cottage',
      text: 'Captain Thorne yields his sword on the green. Afterwards a woman comes out of a shuttered cottage with herbs under its eaves, and kneels in the road in front of you. Her daughter, Nettle, is eleven. Last week the girl’s fever lit the room. The witch-finders are due on Thursday.\n\nThe Prefect has heard. The Dominion drafts every mage it finds, he says, as it drafted you. She will make a fine battle-mage in ten years.',
      options: [
        { label: '📜 Give the girl to the Prefect', zeal: 1, note: 'nettleTaken' },
        {
          label: '🐖 Hide her in a wagon going back east, to Hollin: the orcs take in strays',
          mercy: 1,
          note: 'nettleHollin'
        }
      ]
    },
    witchroad: {
      title: 'The prison cart',
      text: 'The witch-finder lies in the road. In the cart, three wizards in silver shackles: an old man with burnt fingers, a woman who keeps her eyes shut, a boy younger than Pip was. The shackles hum. Your squad stands round, and nobody knows what to say.\n\nThe Prefect has the wagon of empty shackles brought up. “Dominion property. Change their irons for ours.”',
      options: [
        { label: '⛓ Change their irons, as ordered', zeal: 1, note: 'cartTaken' },
        { label: '🔓 Strike off the shackles and point them at the woods', mercy: 1, note: 'cartFreed' }
      ]
    },
    causeway: {
      title: 'The gate of Stillwater',
      text: 'The gate is yours. Sergeant-Warden Pike drinks the last of her potions and is still fighting when they drag her off the causeway. Over the arch, LET THE FLAME BE STILL. Under it, scratched small: “it isn’t”.\n\nIn the gatehouse, the gaol’s ledger: every prisoner, what they were taken for, and what they’ve made since. One name has made eleven hundred bolts.'
    },
    scree: {
      title: 'The scree',
      text: 'The stonewake falls apart into scree again, and the goblins scatter into the cracks, screeching. In the rubble of the thing, a stone carved with a rune you don’t know, still faintly warm. Somebody made it get up.\n\nThe Prefect has the stone thrown down the slope, and the army marches on.'
    },
    runestair: {
      title: 'A warning',
      text: 'At the bottom of the Rune Stair, a standing stone, cut with the same words in four languages, Dominion among them: TURN BACK. THE MOUNTAIN IS SPOKEN FOR. THIS IS THE ONLY WARNING.\n\nThe Prefect has his engineers chisel the Dominion line off it, and orders the army on through the Deepgate Gorge, “the quickest way down”.',
      options: [
        { label: '📜 Say nothing: orders are orders', zeal: 1 },
        { label: '🗣 Tell him, in front of his officers, that it’s a trap', mercy: 1, note: 'warned' }
      ]
    },
    ambush: {
      title: 'A captive',
      text: 'Among the fallen at the gorge’s edge, a young deep dwarf, a trap-warden by the runes on her gloves, her leg broken: a pointed hood of bright blue-green, the cloth mask pulled down off a face so pale it’s almost lilac, pink eyes screwed shut against the sky. Corra, she says her name is, and nothing else.\n\nThe Prefect wants her hanged from the nearest spire, as a lesson to the mountain.',
      options: [
        { label: '⚒ Let the Prefect have his lesson', zeal: 1, note: 'corraHanged' },
        { label: '🩹 Splint her leg and let her crawl back into the dark', mercy: 1, note: 'corraFreed' }
      ]
    },
    shrine: {
      title: 'The Spiral Shrine',
      text: 'The wardens carry Urzog off down the far side of the rise. He is alive; you saw him look back.\n\nThe shrine stands over you, a spiral cut deep in the stone. Bread on it. A lock of grey hair. A child’s carved boar. The Prefect’s orders were plain.',
      options: [
        { label: '⚒ Pull it down, as ordered', zeal: 1, note: 'toppled' },
        { label: '🌀 Leave it standing', mercy: 1, note: 'standing' }
      ]
    }
  };
  // the Prefecture watches for softness: the second mercy you show costs you a conscript, taken "for re-education"
  const PREFECT_TAKES = {
    title: PREFECT,
    text:
      'The Prefect arrives at your fire with two of his brass-collared guards. “Captain. Your company shows a lack of zeal. It is not your fault, I am sure. It is bad influences.”\n\nHe takes ' +
      '{who}, for re-education. They don’t look back as they’re marched away. Nobody in the squad says anything until morning.'
  };

  const ENDINGS = {
    turncoat: {
      title: 'The Turned Coat',
      text: 'You walk down the road to Urzog, and you take off the brass. Behind you, after a long moment, your squad does the same, all who are left of them.\n\nHollin Hold opens its gate to you. You teach their young Spirit-Speakers what the Dominion taught you about war, and they teach you the names of the ancestors. The Prefecture prints your face on a poster with a price under it. The children of Hollin pin it to the pigsty door, for luck.',
      rank: 4
    },
    truce: {
      title: 'The Furrow Truce',
      text: 'You walk out under a green branch, alone, and you and Urzog sit on the verge of the Hollin Road and talk until dark. The Greywater becomes the border again. The Tuskholders bring their harvest in and drive their pigs home.\n\nThe Prefect has your commission torn up in front of the camp and sends you, under guard, to a garrison on the edge of the Greatspine, where the deep dwarves\u2019 traps are the only enemy and nobody is ever relieved. Your squad salute you as you go. So, from the walls of Hollin Hold, does a child.',
      rank: 3
    },
    spared: {
      title: 'The Spirit-Speaker Goes Home',
      text: 'Urzog is on his knees on the road, his staff broken. You tell your squad to let him go. Nobody moves to stop him.\n\nHollin Hold doesn’t open that spring, nor the next. The Prefect writes you up for “softness” and moves you to the supply wagons. Your squad, all that’s left of it, ask to come with you.',
      rank: 2
    },
    // Act III
    deepstair: {
      title: 'The Deep Stair',
      act: 3,
      text: 'The Prefect is down on the ledge, his staff broken. As you stand over him there’s a scrape of stone behind you: a door in the rock face that wasn’t there before, and in it a young deep dwarf on a crutch, her blue-green hood up. Corra. She doesn’t say anything; she just jerks her head at the dark.\n\nThe Deep Stair goes down inside the mountain for a day and a night, lit by blue lanterns, past halls the Dominion will never see. It comes out at dawn among vineyards above a straight canal, where a Concord magistrate in spectacles is waiting with a clipboard to ask your business, and nobody, for the first time in years, is wearing brass.',
      rank: 4
    },
    concord: {
      title: 'The Far Side',
      act: 3,
      text: 'The Prefect is down on the ledge, his staff broken, and his guards have thrown theirs down. You take the track south.\n\nIt takes four days, roped together, down ice and scree, and not everyone you set out with reaches the bottom. But at the foot of the Greatspine the snow gives way to vineyards and a straight canal running, impossibly, uphill, and a Concord patrol in sensible coats takes your names, gives you soup, and asks, with great interest, about your magic.',
      rank: 3
    },
    // Act II
    newchains: {
      title: 'New Chains',
      act: 2,
      text: 'The Prefect’s wagon of shackles is emptied into Stillwater’s cells. The ward-stones stay up; the Dominion has a use for them. By midsummer the Workhouse is turning out silence staffs again, stamped now with the crossed hammers, for the Dominion’s own witch-finders.\n\nYou are made a Battle-Mage of the Second Rank. On your first visit to the Workhouse an old man with burnt fingers looks up from his bench and doesn’t look away.',
      rank: 1
    },
    opengaol: {
      title: 'The Open Gaol',
      act: 2,
      text: 'You break the ward-stones yourself, one by one; your magic comes back into your hands like blood into a numb arm. The cells are opened before the Prefect’s guards can reach them. Two hundred wizards walk out across the causeway in the dawn, and the Dominion, which needs every soldier it has to hold the Hale, can’t catch more than a handful.\n\nThe Prefect has you stripped of your rank in front of the army. Your squad are split up and sent to the Tusk March. Months later, a letter finds you, with no name on it: “Eleven hundred bolts. Not one more.”',
      rank: 3
    },
    wardbreaker: {
      title: 'The Wardbreaker',
      act: 2,
      text: 'You don’t wait for the Prefect. You break the ward-stones, open the cells, and walk out at the head of two hundred wizards, with your squad round you and your brass in the mere. Stillmark and the Dominion both hunt you all the way west to the coast, and the Narrows, and the boats.\n\nAlbra takes them in, more or less. Wrenford grumbles and finds them rooms. In Hollowmere, they say, there’s a smith who makes silence staffs for nobody at all, and hangs one over his forge to remind him. The Dominion prints your face on a broadsheet. Stillmark prints it too. It’s the only thing they have ever agreed on.',
      rank: 4
    },
    chains: {
      title: 'Hammer of the March',
      text: 'You bring Urzog to Malachar in chains. Hollin Hold opens its gates a week later; the hungry ones always do. The Prefect reads the Creed from its walls.\n\nYou are given a brass medal with crossed hammers on it, a promotion, and a new squad, because hardly anyone in the old one will serve under you. The orcs of the Tusk March have a name for you now. Nobody will tell you what it means.',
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
  const maxOf = c => fighterCfg(c.key, levelOf(c)).hp;
  const hpOf = c => (c.hp == null ? maxOf(c) : c.hp);
  const rankName = c => SURVIVAL_LEVELS[levelOf(c)].name || 'Recruit';
  const kindName = c => {
    const f = typeof FIGHTER_DEFS !== 'undefined' ? FIGHTER_DEFS[c.key] : null;
    return f ? f.title : c.key;
  };
  const fit = () => S().squad.filter(c => c.status === 'ok');
  // a night in camp, or a new act: you and your party healed, your Wounded companions on their feet
  const restParty = () => {
    api.healFull();
    if (api.mendParty) api.mendParty();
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
    t.title = 'The Front Lines: your squad and your orders';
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
      h += `<div class="fl-man fl-${c.status}" title="${esc(c.line)}"><img src="portraits/small/${c.key}.jpg" alt=""><div class="fl-info"><b>${esc(c.name)}</b><small>${esc(rankName(c))} · ${esc(kindName(c))}</small><div class="fl-bar"><i style="width:${Math.round(k * 100)}%"></i></div><small>${c.status === 'wounded' ? '🩹 Badly wounded: sits out the next skirmish' : hpOf(c) + ' / ' + maxOf(c) + ' HP'}</small></div></div>`;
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
  function onCamp(e) {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    const f = b.dataset.f,
      s = S();
    if (f === 'close') closeCamp();
    else if (f === 'recruit') {
      const used = new Set(s.squad.map(c => c.name).concat(s.fallen.map(c => c.name)));
      const pick = RECRUITS.find(([n]) => !used.has(n)) || ['Conscript ' + (s.fallen.length + 5), 'soldier'];
      s.squad.push(
        newConscript(pick[0], pick[1], 'Fresh off the wagons from Varrow. Doesn’t know anyone’s name yet.')
      );
      api.toast(pick[0] + ' joins the squad.');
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
      say(
        'The Front Lines',
        'You command a squad of Dominion conscripts in skirmishes on the Tusk March. Each skirmish is fought where it happens, on the map: move, pick off the wheel, aim; your squad follows the AI and your orders (⚔ Advance, 🛡 Hold, ↩ Fall back, 🎯 Focus on your target), given each round.\n\n' +
          'A conscript who goes down may die, or be carried off badly wounded and miss the next skirmish. Survivors grow into Veterans, Elites and Champions. A night in camp after each skirmish heals everyone a good deal. 🏳 Withdraw pulls your side out of a fight that’s going badly: you lose the skirmish, but nobody else falls.\n\n' +
          'The front pushes east: through the Mire, where the Tuskhold line is dug in, into the Hollin Scrub, where their soldiers fall back fighting, and on into the Hollin Holdings, their farms.\n\n' +
          'Your orders come from Battle-Mage Malachar and Prefect Sallow of the Brazen Creed. You can carry them out to the letter, or show the Tuskholders a little mercy. They notice. So does the Prefecture.\n\n' +
          'Win the Dominion its ground on the March and, emboldened by the victory and stung by a slight, it turns west on Stillmark (Act II). Stillmark hates magic, and arms its soldiers with what its gaoled wizards are made to craft: a warden’s silence staff Silences you when it lands (your spells may fail), enchanted bolts unpick your ward, a captain’s warded plate takes 40% off magic strikes, and they all drink potions when they’re hurt. Let your squad’s steel deal with the captains.',
        [{ label: 'Back to camp', fn: () => openCamp() }]
      );
    }
  }
  // topic: what the dialog is about, for your companions' interjections ('brief:<id>', 'after:<id>', …;
  // INTERJECT in js/companion_talk.js)
  function say(title, text, choices, face, topic) {
    api.face(face || null);
    if (api.topic) api.topic(topic || null);
    api.dialog(title, text, choices);
  }

  // ── a skirmish: briefing, (a choice), the fight, what came after ──
  function briefing() {
    const s = S(),
      m = list(s)[s.step];
    closeCamp();
    // the reckoning follows the quake: no briefing but the ledge itself
    if (m.id === 'reckoning')
      return say(
        'The ledge',
        m.aside,
        [
          { label: '⚔ Fight', fn: () => march(m) },
          { label: 'Not yet', fn: () => openCamp() }
        ],
        null,
        'aside:' + m.id
      );
    const go = () => {
      if (m.aside)
        say(
          m.name,
          m.aside,
          [
            { label: '⚔ March out', fn: () => march(m) },
            { label: 'Not yet', fn: () => openCamp() }
          ],
          null,
          'aside:' + m.id
        );
      else march(m);
    };
    // a new zone: what the front has come to
    if (m.enter && !s.notes['entered_' + m.id]) {
      s.notes['entered_' + m.id] = 1;
      api.save();
      return say(ZONES[m.map].name, m.enter, [{ label: 'On', fn: () => briefing() }]);
    }
    // the last skirmish: a Spirit-Speaker who has heard of you comes under a green branch
    if (m.id === 'road' && s.mercy >= 3) {
      say(
        CO.name,
        m.brief,
        [
          {
            label: 'Go on',
            fn: () =>
              say(
                'Under a green branch',
                'Before you can form up, Urzog walks down the road alone, a green branch held high. He stops twenty paces off.\n\n"Captain. My people talk about you. You let a column of families through the Thornwood. You let our wounded go home. You left my shrine standing. I think you are not a hammer. So: we can talk, or we can do what your Prefect wants."',
                [
                  { label: '🌿 Talk', fn: () => endCampaign('truce') },
                  ...(s.mercy >= 4
                    ? [
                        {
                          label: '🪶 Take off the brass, and go over to him',
                          fn: () => endCampaign('turncoat')
                        }
                      ]
                    : []),
                  { label: '⚔ Do what Malachar wants', fn: () => march(m) }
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
          label: m.choice ? 'Understood' : '⚔ Understood',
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
              })),
              null,
              'choice:' + m.id
            );
          }
        },
        { label: 'Back to camp', fn: () => openCamp() }
      ],
      CO.face,
      'brief:' + m.id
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
      api.toast(
        'Urzog Furrowkeeper steps out of the rocks with his staff. “You let me go home. I came to see you home too.”'
      );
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
    if (foes !== m.foes)
      api.toast(
        'In the Workhouse the prisoners have heard what you did on the road. They turn their own staffs on the wardens.'
      );
    api.fight({
      title: m.name,
      intro: 'Your squad forms up. 📣 Give them an order each round; tap anyone to see what they carry.',
      helpTitle: '⚔ The Front Lines',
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
      if (u.out && res.aborted !== 'withdraw') {
        if (Math.random() < DIE_CHANCE) {
          s.squad = s.squad.filter(x => x !== c);
          s.fallen.push({ name: c.name, where: m.name });
          lost.push(c.name + ' fell');
        } else {
          c.status = 'wounded';
          c.hp = 1;
          lost.push(c.name + ' is carried off, badly wounded');
        }
      } else c.hp = Math.max(1, u.hp);
    }
    const won = res.won && !res.aborted;
    // a night in camp: everyone heals; the badly wounded who sat this one out are fit again
    const night = () => {
      for (const c of s.squad) {
        const sat = !res.units.some(u => u.tag === 'sq:' + c.id);
        if (c.status === 'wounded' && sat) c.status = 'ok';
        if (c.status === 'ok') c.hp = Math.min(maxOf(c), hpOf(c) + Math.round(maxOf(c) * NIGHT_HEAL));
      }
      restParty();
    };
    if (won) for (const c of s.squad) if (res.units.some(u => u.tag === 'sq:' + c.id && !u.out)) c.xp++;
    const lossNote = lost.length ? '\n\n' + lost.join('. ') + '.' : '';
    if (!won) {
      night();
      api.save();
      say(
        res.aborted === 'withdraw' ? 'You pull back' : 'Driven back',
        (res.aborted === 'withdraw'
          ? 'You sound the withdrawal and your squad falls back over the March to the camp.'
          : (s.act === 3
              ? 'The mountain holds.'
              : s.act === 2
                ? 'Stillmark holds.'
                : 'The Tuskholders hold.') + ' Your squad drags you back to the camp.') +
          lossNote +
          '\n\nMalachar says nothing at all, which is worse. You’ll go again when you’re ready.',
        [{ label: 'To the camp', fn: () => openCamp() }]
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
            if (o.take) takeAway(o.take, 'reported by you');
            next();
          }
        })),
        null,
        'after:' + m.id
      );
    else say(A.title, text, [{ label: 'Onward', fn: next }], null, 'after:' + m.id);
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
      [{ label: 'To the camp', fn: () => openCamp() }],
      PREFECT_FACE
    );
    return true;
  }
  // Urzog beaten on the Hollin Road: what you do with him decides the ending
  function finalChoice() {
    say(
      'The Hollin Road',
      'Urzog is down on the road, his staff in two pieces. He looks up at you, then past you, at the walls of Hollin Hold.\n\n"Well, Captain?"',
      [
        { label: '⛓ Take him to Malachar in chains', fn: () => endCampaign('chains') },
        { label: '🚶 Let him go home', fn: () => endCampaign('spared') }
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
    restParty();
    api.save();
    closeCamp();
    const was =
      s.act1 === 'chains'
        ? 'Hollin Hold opened its gates to the Dominion, and the March up to the Greywater is Dominion land now. The Tuskholds are far from beaten (they have other holds and other hosts, and they’ll be back), but in Varrow the broadsheets call it the greatest victory in a hundred years.'
        : 'Urzog went home, and Hollin Hold never opened, but the March up to the Greywater is Dominion land now. The Tuskholds are far from beaten, but the Prefect’s report calls it a famous victory; yours calls it something else, and nobody reads it.';
    say(
      'Westward',
      was +
        '\n\nThe Dominion is drunk on it. At the victory feast in Varrow, Stillmark’s envoy would not stand for the Creed, and left before the toasts; a week later a broadsheet in Hale called the Tusk March “a squabble over pigsties”. The Prefecture has taken it very personally. By midsummer the army that took the Tusk March is marching the other way, west, to the border of Stillmark, where they hate magic and keep every wizard they catch behind wards. Supply wagons, Captain, or not, every mage is needed. Your squad is still yours. Your orders come from the same tent.',
      [
        {
          label: 'March west',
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
      { label: '⛓ Hand them to the Prefect, as ordered', fn: () => endCampaign('newchains') },
      { label: '🔓 Break the ward-stones and open the cells', fn: () => endCampaign('opengaol') }
    ];
    if (s.mercy >= 3)
      opts.push({
        label: '🌊 Lead them out yourself, west to the sea and Albra',
        fn: () => endCampaign('wardbreaker')
      });
    say(
      'Stillwater',
      'The Gaol-Master yields his keys and his ledger. In the Workhouse two hundred wizards have stopped work; the benches are covered in silver wire and black staves, and the alembics are still bubbling. They are watching you. You are a wizard in a brass collar, and they know exactly what that means.\n\nBehind you, the Prefect’s guards bring up the wagon of shackles.',
      opts
    );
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
    restParty();
    api.save();
    closeCamp();
    const was =
      s.act2 === 'newchains'
        ? 'Stillwater makes silence staffs for the Dominion now. The Prefect has a medal for it, and a taste for more.'
        : 'You’re stripped of your rank, and your squad was to be split up; but the Prefect has thought of something better. “A battle-mage who knows so much about wards and traps,” he says, “is exactly what the Greatspine needs.”';
    say(
      'The Greatspine',
      was +
        '\n\nThe Dominion has its slice of the Tusk March, and the Hale Road, and a war it can’t stop winning. So, says the Creed, it shall have the Concord too: the rich magiscience country south of the mountains, with its canals that run uphill. Nobody has ever marched an army through the deep dwarves’ Greatspine. The Prefect will lead the sortie himself, so the credit isn’t wasted on a general.\n\nYour squad is still yours.',
      [
        {
          label: 'March south',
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
          say('The Deepgate Gorge', QUAKE[i], [{ label: '…', fn: () => tell(i + 1) }]);
        });
      }
      say(
        'The Deepgate Gorge',
        QUAKE[i],
        [
          {
            label: i === QUAKE.length - 1 ? '⚔ Stand your ground' : '…',
            fn: () => (i === QUAKE.length - 1 ? march(list(s)[s.step]) : tell(i + 1))
          }
        ],
        null,
        i === QUAKE.length - 1 ? 'quake' : null // the Prefect blames you
      );
    };
    tell(0);
  }
  // the Prefect beaten on the ledge: the way south, and what's left of the Dominion's report
  function finalChoice3() {
    const s = S();
    const end = () => endCampaign(s.notes.ambush === 'corraFreed' ? 'deepstair' : 'concord');
    say(
      'The ledge',
      'The Prefect is on his knees, his Stillwater staff in two pieces, his report blowing away page by page over the ravine. His guards have thrown down their weapons.\n\n“They will hear of this in Varrow,” he says. “Every word of it. Your name on every broadsheet.”',
      [
        { label: '🚶 Leave him to the mountain, and go south', fn: end },
        {
          label: '🧭 Send him north with the survivors: let him tell Varrow',
          fn: () => {
            s.notes.prefectSent = 1;
            end();
          }
        }
      ]
    );
  }
  function endCampaign(id) {
    const s = S();
    s.ending = id;
    if (api.deed) api.deed('fl_' + id); // your companions remember it (and approve or not)
    s.step = list(s).length;
    api.save();
    const E = ENDINGS[id];
    say(E.title, E.text, [{ label: 'Go on', fn: () => newCompanions(id, () => offerSergeant(openCamp)) }]);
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
        rec.name + ' joins you',
        JOIN_TEXT[keys[i]].replace('{name}', rec.name),
        [{ label: 'Go on', fn: () => next(i + 1) }],
        joinFace(rec)
      );
    };
    next(0);
  }
  const joinFace = rec =>
    rec.wizard
      ? (COMP_DEFS[rec.key] && COMP_DEFS[rec.key].face) || 'portraits/small/' + rec.key + '.jpg'
      : 'portraits/small/' + rec.base + '.jpg';
  // whatever the ending, your best conscript may walk on with you as your sergeant (once)
  function offerSergeant(done) {
    const s = S(),
      c = bestConscript(s);
    if (s.sergeant || !c) return done();
    say(
      'Your sergeant',
      c.name +
        ' finds you by the fire that night. “The squad’s talking, Captain. Wherever they send you next, they reckon you’ll want someone at your back who knows how you fight.” A shrug. “I said I’d ask.”',
      [
        {
          label: 'Make ' + c.name + ' your sergeant',
          fn: () => {
            const rec = companionRec('fl_sergeant');
            api.joinCompanion(rec);
            say(
              'Your sergeant',
              JOIN_TEXT.fl_sergeant.replace('{name}', rec.name),
              [{ label: 'Go on', fn: done }],
              joinFace(rec)
            );
          }
        },
        { label: 'Keep them with the squad', fn: done }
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
