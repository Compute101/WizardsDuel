// ── THE FRONT LINES: skirmishes on the Tusk March (a campaign on the battlescape) ─────────────────────────
// You've been conscripted into the Brazen Dominion as a battle-mage and handed a squad: a captain's commission
// and four conscripts. The Dominion is pushing its border east into the Tuskholds, and the Tuskholders, orcs
// who farm and build walled towns and keep their own faith, are not pleased to be invaded. Five skirmishes on
// the Tusk March (maps/tusk_march.json, tools/mapgen/tusk_march.js), each a field battle (js/field_battle.js)
// on the map where it happens: your squad against Tuskhold militia, hold-wardens and their Spirit-Speaker,
// Urzog Furrowkeeper. Between them, the camp: your squad's wounds, the fallen, replacements, and orders from
// Battle-Mage Malachar, which you can obey or quietly not. How you treat the orcs (mercy) or how hard you
// carry out your orders (zeal) changes later fights and the ending. Design: docs/frontlines-design.md.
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

  // ── the five skirmishes. Tiles are the Tusk March's (tools/mapgen/tusk_march.js). `you` is where you
  // stand, `squad` where your conscripts form up (as many as are fit), `foes` the Tuskholders:
  // [fighter key | 'urzog', level, tx, ty, name?] ──
  const MISSIONS = [
    {
      id: 'bridge',
      name: 'The Greywater Bridge',
      you: [22, 21],
      squad: [
        [21, 19],
        [21, 23],
        [20, 20],
        [20, 22]
      ],
      foes: [
        ['tusk_guard', 0, 32, 21, 'Bridge-Warden Hrog'],
        ['tusk_militia', 0, 32, 19],
        ['tusk_militia', 0, 33, 23],
        ['tusk_militia', 0, 34, 21]
      ],
      brief:
        "Captain. You're late, and you're a conscript, so I'll keep it short.\n\nThe Greywater is the border, says the old treaty. His Brazen Majesty says the treaty is old. Over that bridge is the Hollin Salient, barley country, and the Dominion is hungry.\n\nThe Tuskholders have put farmers on the far end with boar-spears. Clear them off. Take the bridge. I'll be watching from the hill.",
      aside:
        'Through the glass: four orcs on the far end of the bridge. One in a warden’s scale coat; the others in smocks, holding spears like hayforks. One keeps looking back over his shoulder, toward the farms.'
    },
    {
      id: 'fields',
      name: 'The Barley Fields',
      you: [33, 22],
      squad: [
        [32, 21],
        [32, 23],
        [31, 20],
        [31, 22]
      ],
      foes: [
        ['tusk_militia', 1, 39, 19],
        ['tusk_militia', 0, 43, 18],
        ['tusk_guard', 1, 41, 19],
        ['tusk_militia', 1, 45, 19],
        ['tusk_militia', 0, 37, 18]
      ],
      brief:
        "Good work on the bridge. Now the fields.\n\nTheir harvest is cut and stacked. The Hollin Hold eats that barley all winter. A hold that is hungry in spring opens its gates.\n\nDrive off the farmers, and burn the harvest. All of it, Captain. I'll know if you don't.",
      choice: {
        title: 'The harvest',
        text: 'Your orders are to burn it all. The sacks have red rags tied round them: family marks. The stooks in the far field are already half rotten from the rain.',
        options: [
          { label: '🔥 Burn it all, as ordered', zeal: 1, note: 'burnt' },
          {
            label: '🌾 Burn the rotten stooks, and tell him it’s done',
            mercy: 1,
            note: 'spared'
          }
        ]
      }
    },
    {
      id: 'shrine',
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
        ['tusk_militia', 0, 41, 31],
        ['tusk_militia', 1, 49, 31]
      ],
      brief:
        "Their priest has come down from the hold. Urzog, they call him: a Spirit-Speaker. He's gathered wardens at the spiral shrine on the rise, and the farmers you ran off have gone to him.\n\nWizards break wizards, Captain. That's why the Dominion keeps us. Break him, and then pull that shrine down. A people who see their gods fall, fall after them.",
      aside:
        'On the rise, an old orc in a ragged hooded robe, a bone staff hung with feathers and beads. He isn’t shouting. He is talking quietly to the wardens beside him, and they are nodding.'
    },
    {
      id: 'camp',
      name: 'Night at the Camp',
      night: true,
      you: [8, 21],
      squad: [
        [7, 19],
        [9, 19],
        [7, 23],
        [9, 23]
      ],
      foes: [
        ['tusk_militia', 1, 6, 13],
        ['tusk_guard', 1, 9, 12],
        ['tusk_militia', 1, 12, 13],
        ['tusk_guard', 1, 8, 29],
        ['tusk_militia', 1, 11, 29]
      ],
      angry: 1, // with zeal ≥ 2 they come back angrier: a level more
      brief:
        "Sentries' report, Captain: movement in the woods north and south of the camp. Torches, no drums.\n\nThe orcs are coming to us. Good. It saves us the walk. Hold the camp.",
      aside:
        'It is after midnight. The fires are low. Out in the dark, someone is singing in a language you don’t know, slow and low, like a lament.'
    },
    {
      id: 'road',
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
        ['tusk_guard', 1, 49, 20],
        ['tusk_guard', 1, 49, 22],
        ['tusk_militia', 1, 50, 18],
        ['tusk_militia', 1, 50, 24]
      ],
      angry: 1,
      brief:
        "The road to Hollin Hold is open, but for one thing: the Spirit-Speaker has drawn up the last of the hold's wardens across it.\n\nBring me Urzog, in chains or otherwise. Then the hold will open, and you, Captain, can go home with a medal instead of in a box.",
      aside: 'At the end of the road, the walls of Hollin Hold. On them, small figures. Children, watching.'
    }
  ];

  // what happened after each skirmish, from the other side (and the choice it asks of you)
  const AFTER = {
    bridge: {
      title: 'On the bridge',
      text: 'The bridge is yours. Two of the farmers lie wounded on the far end. One is trying to tie a tourniquet with his teeth.\n\nMalachar’s runner arrives: "No prisoners to feed. March them back for the work gangs."',
      options: [
        { label: '⛓ March them back, as ordered', zeal: 1 },
        { label: '🩹 Bind their wounds and let them limp home', mercy: 1 }
      ]
    },
    fields: {
      title: 'Smoke over the March',
      text: {
        burnt:
          'The barley burns for an hour. You can see the smoke from Hollin’s walls; so can they. In the ashes Pip finds a carved wooden boar, a child’s toy, and puts it in his pocket without a word.',
        spared:
          'The rotten stooks make a fine black smoke. Malachar, on his hill, is satisfied. The sacks with the red rags are gone by morning: someone came for them in the night, quietly, and your sentries didn’t see a thing. Sergeant Varrick doesn’t look at you when he says so.'
      }
    },
    shrine: {
      title: 'The Spiral Shrine',
      text: 'The wardens carry Urzog off down the far side of the rise. He is alive; you saw him look back.\n\nThe shrine stands over you, a spiral cut deep in the stone. Bread on it. A lock of grey hair. Malachar’s orders were plain.',
      options: [
        { label: '⚒ Pull it down, as ordered', zeal: 1, note: 'toppled' },
        { label: '🌀 Leave it standing', mercy: 1, note: 'standing' }
      ]
    },
    camp: {
      title: 'Dawn',
      text: {
        zeal: 'They came for the fields and the shrine, a captured warden says, spitting blood. "You burn our bread and break our ancestors, and you ask why we come at night?"',
        mercy:
          'A captured warden, a young one, stares at you. "The Spirit-Speaker said one of the Dominion’s mages was not like the rest," she says. "He said to look for the one who left the shrine standing. I didn’t believe him."'
      }
    }
  };

  const ENDINGS = {
    truce: {
      title: 'The Furrow Truce',
      text: 'You walk out under a green branch, alone, and you and Urzog sit on the verge of the Hollin Road and talk until dark. The Greywater stays the border. The Tuskholders bring their harvest in.\n\nMalachar has your commission torn up in front of the camp and sends you, under guard, to the Hallowmark front. Sergeant Varrick salutes you as you go. So, from the walls of Hollin Hold, does a child.',
      rank: 3
    },
    spared: {
      title: 'The Spirit-Speaker Goes Home',
      text: 'Urzog is on his knees on the road, his staff broken. You tell your squad to let him go. Nobody moves to stop him.\n\nHollin Hold doesn’t open that spring, nor the next. Malachar writes you up for "softness" and moves you to the supply wagons. Your squad, all that’s left of it, ask to come with you.',
      rank: 2
    },
    chains: {
      title: 'Hammer of the March',
      text: 'You bring Urzog to Malachar in chains. Hollin Hold opens its gates a week later; the hungry ones always do.\n\nYou are given a brass medal with crossed hammers on it, and a promotion, and a new squad, because hardly anyone in the old one will serve under you. The orcs of the Tusk March have a name for you now. Nobody will tell you what it means.',
      rank: 1
    }
  };

  // ── state (the save's quests.front) ──
  function S() {
    const q = api.quest('front');
    if (!q.v) {
      Object.assign(q, {
        v: 1,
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
      Placeholders.probe(['tusk_militia', 'tusk_guard']).then(() => {
        for (const k of ['tusk_militia', 'tusk_guard']) {
          const real = Placeholders.real(k);
          if (real && FIGHTER_DEFS[k]) FIGHTER_DEFS[k].sprite = real;
        }
      });
  }

  // ── the camp: the panel between skirmishes ──
  FL.begin = function (a) {
    api = a;
    prep();
    S();
    openCamp();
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
    let h = `<div class="fl-card"><div class="fl-head"><div><div class="fl-title">⚔ The Front Lines</div><div class="fl-sub">The Tusk March · Captain ${esc(heroName)}, conscript battle-mage of the Brazen Dominion</div></div><button class="ex-btn fl-x" data-f="close" title="Walk the March">✕</button></div>`;
    // the campaign
    h += `<div class="fl-track">`;
    MISSIONS.forEach((m, i) => {
      const st = s.ending ? 'done' : i < s.step ? 'done' : i === s.step ? 'next' : 'locked';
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
          'Your orders come from Battle-Mage Malachar. You can carry them out to the letter, or show the Tuskholders a little mercy. They notice. So does he.',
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
    // the last skirmish: a Spirit-Speaker who has heard of you comes under a green branch
    if (m.id === 'road' && s.mercy >= 2) {
      say(
        CO.name,
        m.brief,
        [
          {
            label: 'Go on',
            fn: () =>
              say(
                'Under a green branch',
                'Before you can form up, Urzog walks down the road alone, a green branch held high. He stops twenty paces off.\n\n"Captain. You left my shrine standing. You let my farmers go home. I think you are not a hammer. So: we can talk, or we can do what your master wants."',
                [
                  { label: '🌿 Talk', fn: () => endCampaign('truce') },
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
    if (!api.mapId || api.mapId() !== 'tusk_march') await api.enterMap('tusk_march', 'camp');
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
    for (const [key, lv, tx, ty, name] of m.foes) {
      if (key === 'urzog')
        units.push({ key: 'urzog', wizard: true, team: 'B', tx, ty, name: 'Urzog Furrowkeeper', tag: 'orc' });
      else units.push({ key, level: Math.min(3, lv + angry), team: 'B', tx, ty, name, tag: 'orc' });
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
        openCamp();
      };
    if (!A) return next();
    let text =
      typeof A.text === 'string'
        ? A.text
        : A.text[m.id === 'fields' ? s.notes.fields || 'burnt' : s.zeal >= s.mercy ? 'zeal' : 'mercy'];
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
            next();
          }
        }))
      );
    else say(A.title, text, [{ label: 'Onward', fn: next }]);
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
