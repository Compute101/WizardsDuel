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
      name: 'Tamsin Fell',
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
  // the three zones the front pushes through, west to east (each its own map, tools/mapgen/)
  const ZONES = {
    tusk_mire: { name: 'The Mire', spawn: 'camp' },
    tusk_scrub: { name: 'The Hollin Scrub', spawn: 'west' },
    tusk_march: { name: 'The Hollin Holdings', spawn: 'west' }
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
        'The Greywater, Captain. Over that old bridge is the Hollin Salient: their farms, and beyond them Hollin Hold. Their soldiers have made a stand on the far bank.\n\nYou are wondering why the Dominion bothers. The witch-finders of Hallowmark would burn every mage in this camp, and we would hang theirs, but for now we each have better things to do. The orcs are not human, Captain. The Prefect will tell you that is reason enough. The Dominion does not stop at rivers.'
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
      text: 'They came, and they went back, carrying their wounded with them. In the mud by the earthworks Tamsin finds a letter on a fallen warrior, in the orcs’ angular hand. Dace can read a little orcish; his grandmother was from the border. “Dear Da,” it says. “The old sow had eleven. I named the smallest after you.”\n\nThe Prefect wants all enemy papers burned.',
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

  const TUSK = ['tusk_warrior', 'tusk_spear', 'tusk_hunter', 'tusk_guard', 'tusk_militia', 'tusk_boar'];
  // a fighter whose own art isn't in yet (the war-boars) stays out of the fight
  const hasArt = k => !!(window.Placeholders && Placeholders.real(k));
  const zoneOf = s => MISSIONS[Math.min(s.step, MISSIONS.length - 1)].map;
  // ── setting up: register Urzog, and borrow the right looks for his spells ──
  function prep() {
    api.registerChar('urzog', JSON.parse(JSON.stringify(URZOG)));
    if (typeof SPELL_VFX !== 'undefined') {
      if (SPELL_VFX.heal && !SPELL_VFX.furrowblessing) SPELL_VFX.furrowblessing = SPELL_VFX.heal;
      if (SPELL_VFX.plague && !SPELL_VFX.ancestorgrudge) SPELL_VFX.ancestorgrudge = SPELL_VFX.plague;
    }
    if (typeof WIZ_VISUAL_BY_ID !== 'undefined') {
      WIZ_VISUAL_BY_ID.furrowblessing = WIZ_VISUAL_BY_ID.heal || 'regen';
      WIZ_VISUAL_BY_ID.ancestorgrudge = WIZ_VISUAL_BY_ID.plague || 'plague';
    }
    // the Tuskholders' own art, once it's delivered (js/placeholders.js)
    if (window.Placeholders && typeof FIGHTER_DEFS !== 'undefined')
      Placeholders.probe(TUSK).then(() => {
        for (const k of TUSK) {
          const real = Placeholders.real(k);
          if (real && FIGHTER_DEFS[k]) FIGHTER_DEFS[k].sprite = real;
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
    MISSIONS.forEach((m, i) => {
      const st = s.ending ? 'done' : i < s.step ? 'done' : i === s.step ? 'next' : 'locked';
      if (!i || MISSIONS[i - 1].map !== m.map) h += `<div class="fl-zone">${esc(ZONES[m.map].name)}</div>`;
      h += `<div class="fl-m fl-${st}"><span>${st === 'done' ? '✓' : st === 'next' ? '▶' : '·'}</span>${esc(m.name)}</div>`;
    });
    h += `</div>`;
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
    if (!s.ending) {
      const m = MISSIONS[s.step];
      h += `<button class="ex-btn fl-go" data-f="brief">📜 Orders: ${esc(m.name)}</button>`;
      if (fit().length < SQUAD_MAX && s.squad.length < SQUAD_MAX + 2)
        h += `<button class="ex-btn" data-f="recruit" title="The Dominion has plenty more conscripts">🧑‍🌾 Take on a conscript</button>`;
    } else h += `<button class="ex-btn" data-f="again">↺ Begin the campaign again</button>`;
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
          'Your orders come from Battle-Mage Malachar and Prefect Sallow of the Brazen Creed. You can carry them out to the letter, or show the Tuskholders a little mercy. They notice. So does the Prefecture.',
        [{ label: 'Back to camp', fn: () => openCamp() }]
      );
    }
  }
  function say(title, text, choices, face) {
    api.face(face || null);
    api.dialog(title, text, choices);
  }

  // ── a skirmish: briefing, (a choice), the fight, what came after ──
  function briefing() {
    const s = S(),
      m = MISSIONS[s.step];
    closeCamp();
    const go = () => {
      if (m.aside)
        say(m.name, m.aside, [
          { label: '⚔ March out', fn: () => march(m) },
          { label: 'Not yet', fn: () => openCamp() }
        ]);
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
                  api.save();
                  go();
                }
              }))
            );
          }
        },
        { label: 'Back to camp', fn: () => openCamp() }
      ],
      CO.face
    );
  }
  // squad and Tuskholders on the map, and the field battle
  async function march(m) {
    const s = S();
    if (api.mapId() !== m.map) await api.enterMap(m.map, ZONES[m.map].spawn);
    if (m.night) api.setClock(23 * 60);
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
    const angry = m.angry && s.zeal >= 2 ? 1 : 0;
    for (const [key, lv, tx, ty, name, needsArt] of m.foes) {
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
          name: name || undefined,
          tag: 'orc'
        });
    }
    s.tries++;
    showTab(false); // no camp in the middle of a fight
    api.fight({
      title: m.name,
      intro: 'Your squad forms up. 📣 Give them an order each round; tap anyone to see what they carry.',
      helpTitle: '⚔ The Front Lines',
      units,
      cx: m.you[0],
      cy: m.you[1],
      canWithdraw: true,
      onEnd: res => afterFight(m, res)
    });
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
      api.healFull();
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
          : 'The Tuskholders hold. Your squad drags you back to the camp.') +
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
        if (prefectCalls()) return;
        const nm = MISSIONS[s.step];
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
            if (o.note) s.notes[m.id] = o.note;
            if (o.take) takeAway(o.take, 'reported by you');
            next();
          }
        }))
      );
    else say(A.title, text, [{ label: 'Onward', fn: next }]);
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
    say(PREFECT_TAKES.title, PREFECT_TAKES.text.replace('{who}', c.name), [
      { label: 'To the camp', fn: () => openCamp() }
    ]);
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
  function endCampaign(id) {
    const s = S();
    s.ending = id;
    s.step = MISSIONS.length;
    api.save();
    const E = ENDINGS[id];
    say(E.title, E.text, [{ label: 'To the camp', fn: () => openCamp() }]);
  }

  // ── tests ──
  FL._state = () => api && JSON.parse(JSON.stringify(S()));
  FL._go = i => {
    const s = S();
    if (i != null) s.step = i;
    march(MISSIONS[s.step]);
  };
  FL._mission = id => MISSIONS.find(m => m.id === id);
  // a fresh campaign (tests)
  FL._reset = () => {
    const q = api.quest('front');
    for (const k of Object.keys(q)) delete q[k];
    S();
  };
  FL.MISSIONS = MISSIONS;
  window.FrontLines = FL;
})();
