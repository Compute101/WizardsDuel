// ═══════════════════════════════════════════════════════════════════════
// THE TRAVELLERS (docs/threads-design.md, thread three): people from the twelve countries of the Mainland who
// are a long way from home, met in Albra before you ever see where they come from. Nobody here gives you a
// quest. Each has a route of a few stops (ROUTES); they move on a few days after you've found them, or after a
// fortnight, never while you're in the same town and never more than two to a town (arrivals wait their turn).
//   Talking: what they say at that stop, then their topics (TOPICS); what you choose is remembered (`mem`) and
//   comes back at later stops: an entry `<topic>-<choice>` in a stop's section of the book is added to its text.
//   "You're not from here, are you?": a country's tell is learnt from the Remnant's Geography shelf (BOOKS) or
//   from another traveller (GOSSIP); once you've met somebody and know any tell, you can say where they're
//   from. Right, and they'll tell you more; wrong, and they take it as people do where they're really from.
//   Two of them in the same town have something to say to each other, once (PAIRS).
//   The Visitors' Book (`book`) is their page in the satchel's Journal.
// Words: dialogue/travellers.md. State: quests.travellers. Hooked into js/explore_folk.js's dispatcher, and
// into js/explore.js (prep / onMap, the Journal) and js/explore_road.js (met between towns).
// A little explorer sees them about and can say hello; no stories. Mr Crale is for 8 and over.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('travellers'); // the words: dialogue/travellers.md
  const T = 64,
    DAY = 24 * 60;
  const STAY = 3 * DAY, // how long they stop on after you've first spoken there
    FORTNIGHT = 14 * DAY, // … or if you never do
    ROAD = 1.2 * DAY, // on the road between stops
    PER_TOWN = 2, // or it's a parade
    ROAD_ODDS = 0.35, // of a quiet meeting on the road being one of them, when one's on it
    TABLE_ODDS = 0.5, // of the Thimblewicks having just left, when you walk into an inn
    TRUST = 3; // tables left as they were before they let you see them

  const COUNTRIES = {
    dominion: 'the Brazen Dominion',
    stillmark: 'Stillmark',
    tuskholds: 'the Tuskholds',
    gravemarches: 'the Gravemarches',
    lumen: 'the Lumen Hierarchy',
    velumbra: 'Velumbra',
    concord: 'the Concord',
    gimbaldry: 'Gimbaldry',
    greatspine: 'the Greatspine',
    wyrmreach: 'Wyrmreach',
    freeports: 'the Free Ports',
    westmarch: 'the Westmarch'
  };
  // the Geography shelf's books that give a country's tell away (js/explore_rooms.js, BOOKS)
  const BOOKS = {
    G8: 'stillmark',
    G9: 'dominion',
    G10: 'tuskholds',
    G11: 'gimbaldry',
    G12: 'greatspine',
    G13: 'gravemarches',
    G14: 'velumbra',
    G15: 'lumen',
    G16: 'concord',
    G17: 'wyrmreach',
    G18: 'freeports'
  };
  const TELLS = dlg.under('tells'),
    WRONG = dlg.under('wrong');

  // ── who they are. `look`: painted from the hero figures till their own art is in (js/placeholders.js) ──
  const look = (name, sex, age, fig, robe, hair, o) =>
    Object.assign(
      { name, sex, age, fig, robe, hair, trim: 'Bone', staff: 'Oak', elem: 'earth', plain: true },
      o
    );
  const PEOPLE = {
    hanno: {
      name: 'Hanno Reiss',
      title: 'an Angler',
      from: 'dominion',
      look: look('Hanno', 'm', 'young', 'young_man_3', 'Russet', 'Blonde', { trim: 'Black' }),
      w: dlg.under('hanno')
    },
    dawlish: {
      name: 'Leopold Dawlish',
      title: 'a Wool-buyer',
      from: 'stillmark',
      look: look('Leopold', 'm', 'middle', 'mid_man_5', 'Ash', 'Brown'),
      w: dlg.under('dawlish')
    },
    hesba: {
      name: 'Goody Hesba Tuffet',
      title: 'from Mossgate',
      from: 'westmarch',
      look: look('Hesba', 'f', 'old', 'old_woman_2', 'Forest', 'Silver', { trim: 'Copper' }),
      scale: 0.95,
      w: dlg.under('hesba')
    },
    tobit: {
      name: 'Brother Tobit Cottle',
      title: 'a Pilgrim',
      from: 'lumen',
      look: look('Tobit', 'm', 'middle', 'mid_man_2', 'Ochre', 'Brown', { skin: 'Tan' }),
      w: dlg.under('tobit')
    },
    xiva: {
      name: "Gunn'kipp'xiva",
      title: 'Factor of Redtusk',
      from: 'tuskholds',
      src: 'sprites/frontline/fl_speaker.png',
      faceSrc: 'portraits/small/fl_speaker.jpg',
      w: dlg.under('xiva')
    },
    benedetta: {
      name: 'Benedetta Swale',
      title: 'of the Mutual Underwriters',
      from: 'freeports',
      look: look('Benedetta', 'f', 'middle', 'mid_woman_5', 'Ash', 'Black', {
        skin: 'Brown',
        trim: 'Scarlet'
      }),
      w: dlg.under('benedetta')
    },
    pratt: {
      name: 'Lysander Pratt',
      title: 'a Salesman',
      from: 'concord',
      look: look('Lysander', 'm', 'middle', 'mid_man_4', 'Teal', 'Auburn', { trim: 'Gold' }),
      w: dlg.under('pratt')
    },
    aram: {
      name: 'Aram Bezik',
      title: 'a Cooper',
      from: 'wyrmreach',
      look: look('Aram', 'm', 'middle', 'mid_man_6', 'Crimson', 'Black', { skin: 'Olive', trim: 'Black' }),
      scale: 1.05,
      w: dlg.under('aram')
    },
    crale: {
      name: 'Mr Crale',
      title: 'of the Tithe Office',
      from: 'gravemarches',
      age: 8,
      look: look('Crale', 'm', 'middle', 'mid_man_3', 'Black', 'White', { skin: 'Pale', trim: 'Silver' }),
      scale: 1.08,
      w: dlg.under('crale')
    },
    ilva: {
      name: 'Ilva Evenlode',
      title: 'an Astronomer',
      from: 'velumbra',
      look: look('Ilva', 'f', 'young', 'elf_woman_3', 'Midnight', 'White', {
        race: 'elf',
        skin: 'Pale',
        trim: 'Silver'
      }),
      w: dlg.under('ilva')
    },
    ambassador: {
      name: 'The Ambassador',
      title: 'in her Box',
      from: 'greatspine',
      paint: 'chair',
      scale: 1.3,
      w: dlg.under('ambassador')
    },
    thimblewick: {
      name: 'Mr and Mrs Thimblewick',
      title: 'on Holiday',
      from: 'gimbaldry',
      paint: 'gnomes',
      scale: 0.6,
      w: dlg.under('thimblewick')
    }
  };
  const IDS = Object.keys(PEOPLE);
  // somebody else on the map with one of them: Ilva by day, Pratt's crate, the pilgrims who went to the Wound
  const EXTRAS = {
    ilva_day: { of: 'ilva', paint: 'blanket', scale: 0.55 },
    crate: { of: 'pratt', paint: 'crate', scale: 0.72 },
    pilgrim: {
      of: 'tobit',
      look: look('Annet', 'f', 'young', 'young_woman_4', 'Ochre', 'Auburn', { skin: 'Tan' })
    },
    pilgrim2: {
      of: 'tobit',
      look: look('Old Pask', 'm', 'old', 'old_man_3', 'Ochre', 'White', { skin: 'Tan' })
    }
  };

  // ── where they go. A stop: its section in the book, the map (and the kind of room), where on it, the hours
  //    they're there, `where` for the Visitors' Book ──
  const ROUTES = {
    hanno: [
      {
        key: 'bridge',
        map: 'hollowmere',
        at: [29.2, 17.4],
        hours: [6, 20],
        where: 'the Banner Bridge, Hollowmere'
      },
      { key: 'eynham', map: 'inn_eynham', at: [23.7, 14.9], hours: [6, 20], where: 'the river at Eynham' },
      { key: 'quay', map: 'gilden', at: [36.6, 39.5], hours: [6, 20], where: 'the Long Quay, Gilden' },
      {
        key: 'home',
        map: 'hollowmere',
        at: [29.2, 17.4],
        hours: [6, 20],
        where: 'the Banner Bridge, Hollowmere'
      }
    ],
    dawlish: [
      { key: 'schools', map: 'wrenford', room: 'lectures', where: 'the back row at the Schools, Wrenford' },
      { key: 'eynham', map: 'inn_eynham', room: 'wayInn', where: 'the Swan, Eynham' },
      { key: 'market', map: 'hollowmere', at: [20.6, 20.4], hours: [8, 19], where: 'the market, Hollowmere' },
      { key: 'back', map: 'wrenford', room: 'lectures', where: 'the back row at the Schools, Wrenford' }
    ],
    hesba: [
      {
        key: 'market',
        map: 'wrenford',
        at: [17.2, 20.4],
        hours: [7, 20],
        where: 'the Covered Market, Wrenford'
      },
      { key: 'eynham', map: 'inn_eynham', room: 'wayInn', where: 'the Swan, Eynham' },
      { key: 'hill', map: 'gilden', at: [34.0, 12.6], hours: [7, 20], where: 'the Hill, Gilden' },
      { key: 'wheatsheaf', map: 'inn_chepstead', room: 'wayInn', where: 'the Wheatsheaf, Chepstead' }
    ],
    tobit: [
      { key: 'crow', map: 'hollowmere', room: 'inn', where: 'the Drowned Crow, Hollowmere' },
      {
        key: 'kitchen',
        map: 'hollowmere',
        at: [22.6, 20.8],
        hours: [7, 21],
        where: 'his soup pot in Hollowmere market'
      }
    ],
    xiva: [
      { key: 'exchange', map: 'gilden', at: [33.6, 20.6], hours: [7, 20], where: 'Exchange Square, Gilden' },
      { key: 'wheatsheaf', map: 'inn_chepstead', room: 'wayInn', where: 'the Wheatsheaf, Chepstead' },
      { key: 'anvil', map: 'anvilmoot', at: [30.0, 21.6], hours: [7, 20], where: "Anvilmoot's ore market" },
      { key: 'back', map: 'gilden', at: [33.6, 20.6], hours: [7, 20], where: 'Exchange Square, Gilden' }
    ],
    benedetta: [
      { key: 'saltpurse', map: 'gilden', room: 'tavern', where: 'the Salt Purse, Gilden' },
      { key: 'smelters', map: 'inn_copperhythe', room: 'wayInn', where: "the Smelter's Arms, Copperhythe" },
      { key: 'crow', map: 'hollowmere', room: 'inn', where: 'the Drowned Crow, Hollowmere' },
      { key: 'quay', map: 'gilden', at: [33.4, 39.5], hours: [7, 21], where: 'the Long Quay, Gilden' }
    ],
    pratt: [
      {
        key: 'smelters',
        map: 'inn_copperhythe',
        room: 'wayInn',
        crate: 1,
        where: "the Smelter's Arms, Copperhythe"
      },
      {
        key: 'wheatsheaf',
        map: 'inn_chepstead',
        at: [18.6, 10.8],
        hours: [7, 21],
        crate: 2,
        where: 'the Wheatsheaf yard, Chepstead'
      },
      { key: 'road', map: 'gilden', at: [8.6, 7.4], hours: [7, 20], where: 'by the Charterhouse, Gilden' }
    ],
    aram: [
      {
        key: 'yard',
        map: 'inn_copperhythe',
        at: [14.2, 11.2],
        hours: [7, 21],
        where: "outside the Smelter's Arms, Copperhythe"
      },
      { key: 'anvil', map: 'anvilmoot', at: [31.8, 12.6], hours: [7, 20], where: 'Gate Square, Anvilmoot' },
      { key: 'wheatsheaf', map: 'inn_chepstead', room: 'wayInn', where: 'the Wheatsheaf, Chepstead' },
      {
        key: 'home',
        map: 'inn_copperhythe',
        at: [14.2, 11.2],
        hours: [7, 21],
        where: "outside the Smelter's Arms, Copperhythe"
      }
    ],
    crale: [
      { key: 'wheatsheaf', map: 'inn_chepstead', room: 'wayInn', where: 'the Wheatsheaf, Chepstead' },
      { key: 'eynham', map: 'inn_eynham', room: 'wayInn', where: 'the Swan, Eynham' },
      { key: 'lantern', map: 'inn_lantern', room: 'wayInn', where: 'the Last Lantern' }
    ],
    ilva: [
      { key: 'roof', map: 'inn_eynham', roof: true, where: 'the roof of the Swan, Eynham' },
      { key: 'lantern', map: 'inn_lantern', roof: true, where: 'the roof of the Last Lantern' },
      {
        key: 'orrery',
        map: 'wrenford',
        at: [32.6, 20.6],
        hours: [20, 5],
        where: 'by the Great Orrery, Wrenford'
      }
    ],
    ambassador: [
      { key: 'market', map: 'anvilmoot', at: [29.0, 24.0], hours: [7, 20], where: "Anvilmoot's ore market" },
      {
        key: 'inn',
        map: 'inn_copperhythe',
        at: [11.4, 11.4],
        hours: [7, 20],
        where: 'the well at Copperhythe'
      },
      {
        key: 'grass',
        map: 'inn_chepstead',
        at: [24.6, 9.6],
        hours: [9, 18],
        where: 'the green at Chepstead'
      }
    ]
  };
  // found somewhere: his soup pot, a golem's shadow, eleven buckets, the Orrery
  const SETTLED = ['tobit', 'pratt', 'aram', 'ilva'];
  const ROOF = { at: [17.55, 8.95], lift: 156, hours: [20, 5] }; // on an inn's slates, after dark
  const INNS = ['wayInn', 'inn', 'wrenInn']; // where the Thimblewicks take their tea (and the Salt Purse)

  // ── what you can talk about. A topic is said once; `if` says when it comes up; `opts` are your answers ──
  //    (ids of the entries in its section); `again` can be asked every time
  const right = c => c.q.right[c.id],
    at =
      (...k) =>
      c =>
        k.includes(c.stop.key);
  const TOPICS = {
    hanno: [
      { id: 'morning', daily: true, if: c => !right(c) },
      { id: 'hook', opts: ['worm', 'nothing'] },
      { id: 'orders', opts: ['wrong', 'tell', 'stay'], if: right }
    ],
    dawlish: [
      { id: 'trick', opts: ['yes', 'no'] },
      { id: 'flame', opts: ['hold', 'dont'], if: c => right(c) && canCast(c.api) }
    ],
    hesba: [
      { id: 'stairs', opts: ['up', 'how'] },
      { id: 'spoon', opts: ['keep', 'use'] }
    ],
    tobit: [
      { id: 'truth', opts: ['hurt', 'dead', 'work', 'forbid', 'bless'], if: at('crow'), run: persuade },
      { id: 'soup', daily: true, if: at('kitchen'), after: c => c.api.heal(5) },
      { id: 'faith', if: c => at('kitchen')(c) && right(c) }
    ],
    xiva: [
      { id: 'map', opts: ['told', 'none'], if: at('exchange', 'wheatsheaf') },
      { id: 'steel', if: right }
    ],
    benedetta: [
      { id: 'ducks', opts: ['seen', 'not'], if: at('saltpurse', 'smelters') },
      { id: 'wet', if: right }
    ],
    pratt: [
      { id: 'price', if: at('smelters', 'wheatsheaf') },
      { id: 'demo', opts: ['look', 'cord'], if: at('smelters', 'wheatsheaf') }
    ],
    aram: [{ id: 'fire', opts: ['neighbours', 'me', 'nobody'] }, { id: 'bucket' }],
    crale: [
      { id: 'sign', opts: ['signed', 'refused'], if: at('wheatsheaf') },
      { id: 'tea' },
      { id: 'collect', opts: ['asked', 'sorry'], if: right }
    ],
    ilva: [
      { id: 'name', opts: ['goose', 'wheel', 'teapot'], if: c => !c.day && !at('orrery')(c) },
      { id: 'home', if: c => right(c) && !c.day }
    ],
    ambassador: [
      { id: 'hands', opts: ['show', 'wash'] },
      { id: 'stone', if: c => !at('grass')(c) },
      { id: 'out', if: right }
    ],
    thimblewick: [{ id: 'holiday' }, { id: 'vanish', if: right }]
  };
  // what each of them can tell you about somebody else: the country it gives away
  const GOSSIP = {
    dawlish: 'concord',
    hesba: 'velumbra',
    hanno: 'lumen',
    tobit: 'dominion',
    xiva: 'wyrmreach',
    benedetta: 'greatspine',
    pratt: 'gimbaldry',
    aram: 'gravemarches',
    crale: 'stillmark',
    ilva: 'westmarch',
    ambassador: 'tuskholds',
    thimblewick: 'dominion'
  };
  const PAIRS = [
    ['dawlish', 'hesba', dlg('pairs.dawlish-hesba.text')],
    ['hanno', 'tobit', dlg('pairs.hanno-tobit.text')],
    ['benedetta', 'xiva', dlg('pairs.benedetta-xiva.text')],
    ['aram', 'pratt', dlg('pairs.aram-pratt.text')],
    ['crale', 'hesba', dlg('pairs.crale-hesba.text')],
    ['dawlish', 'ilva', dlg('pairs.dawlish-ilva.text')],
    ['benedetta', 'hanno', dlg('pairs.benedetta-hanno.text')],
    ['ambassador', 'xiva', dlg('pairs.ambassador-xiva.text')]
  ];

  // ── state ──
  function Q(api) {
    const q = api.quest('travellers');
    if (!q.at)
      Object.assign(q, { at: {}, seen: {}, tells: {}, right: {}, wrong: {}, mem: {}, pairs: {}, day: {} });
    for (const b of api.booksRead()) if (BOOKS[b]) q.tells[BOOKS[b]] = 1; // read before the travellers came
    for (const id of IDS) if (ROUTES[id] && !q.at[id]) q.at[id] = { i: 0, t: api.elapsed(), heard: 0 };
    return q;
  }
  const memOf = (q, id) => q.mem[id] || (q.mem[id] = {});
  const stopOf = (q, id) => ROUTES[id][q.at[id].i];
  const townOf = mapId =>
    String(mapId || '')
      .replace(/^room:/, '')
      .split('#')[0];
  const allowed = id =>
    !PEOPLE[id].age || (typeof Profiles !== 'undefined' && Profiles.ageOk(PEOPLE[id].age));
  const canCast = api => {
    const m = api.magic();
    return !m || (m.elems || []).length > 0;
  };
  const here = q => id => !q.at[id].away && allowed(id);
  const count = (q, town) =>
    Object.keys(ROUTES).filter(id => here(q)(id) && stopOf(q, id).map === town).length;

  // everybody who's due to moves on. Called as you come into a town, so nobody leaves or turns up while you're in
  // it. From their last stop they go back and forth between the last two, so no town fills up for good (SETTLED don't)
  const nextOf = (id, s) => (s.i + 1 < ROUTES[id].length ? s.i + 1 : SETTLED.includes(id) ? null : s.i - 1);
  function advance(api, town) {
    const q = Q(api),
      now = api.elapsed();
    for (const id of Object.keys(ROUTES)) {
      const s = q.at[id],
        to = nextOf(id, s);
      if (to == null) continue;
      if (s.away) {
        if (now < s.away || count(q, ROUTES[id][to].map) >= PER_TOWN) continue; // the town's full: they wait
        q.at[id] = { i: to, t: now, heard: 0 };
      } else if (s.heard ? now - s.heard > STAY : now - s.t > FORTNIGHT) s.away = now + ROAD;
    }
    q.town = town;
  }

  // ── how they look ──
  const PH = () => window.Placeholders;
  const art = {},
    painting = {};
  const entry = k => PEOPLE[k] || EXTRAS[k];
  function canvas(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    return c;
  }
  const load = src =>
    new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    });
  // things drawn here until their own art is in: the sealed chair, a heap of blanket, the crate
  const DRAW = {
    chair: async () => {
      const cv = canvas(220, 400, x => {
        const box = (a, b, w, h, col) => {
          x.fillStyle = col;
          x.fillRect(a, b, w, h);
        };
        x.fillStyle = '#17151d';
        x.beginPath();
        x.ellipse(110, 62, 88, 44, 0, Math.PI, 0);
        x.fill();
        x.fillStyle = '#cfd3dc';
        x.beginPath();
        x.arc(110, 16, 9, 0, 7);
        x.fill();
        box(26, 60, 168, 318, '#17151d');
        box(34, 68, 152, 302, '#24212d');
        box(18, 56, 184, 10, '#aeb4c0');
        box(18, 370, 184, 10, '#aeb4c0');
        for (const [a, b] of [
          [24, 66],
          [180, 66],
          [24, 352],
          [180, 352]
        ])
          box(a, b, 16, 18, '#cfd3dc');
        box(30, 380, 14, 18, '#17151d');
        box(176, 380, 14, 18, '#17151d');
        // the door, its smoked window, the white glove over the top of the glass
        box(66, 84, 88, 282, '#1b1923');
        x.strokeStyle = '#6f7482';
        x.lineWidth = 3;
        x.strokeRect(66, 84, 88, 282);
        x.fillStyle = '#4a4a58';
        x.beginPath();
        x.arc(110, 146, 36, 0, 7);
        x.fill();
        x.lineWidth = 7;
        x.strokeStyle = '#cfd3dc';
        x.stroke();
        x.fillStyle = 'rgba(210,220,240,0.25)';
        x.beginPath();
        x.ellipse(98, 134, 10, 17, 0.6, 0, 7);
        x.fill();
        x.fillStyle = '#f7f7fb';
        for (let i = 0; i < 4; i++) {
          x.beginPath();
          x.roundRect(92 + i * 10, 114 - (i === 1 ? 14 : 0), 8, i === 1 ? 40 : 28, 4);
          x.fill();
        }
        x.beginPath();
        x.roundRect(90, 130, 42, 24, 8);
        x.fill();
        // the brass speaking-tube, and the scrubbing brush on its hook
        x.strokeStyle = '#c9973a';
        x.lineWidth = 9;
        x.beginPath();
        x.moveTo(156, 240);
        x.bezierCurveTo(214, 240, 214, 190, 186, 186);
        x.stroke();
        x.fillStyle = '#e4bb5c';
        x.beginPath();
        x.ellipse(182, 184, 10, 17, 0.3, 0, 7);
        x.fill();
        x.fillStyle = '#5a3a14';
        x.beginPath();
        x.ellipse(180, 184, 5, 11, 0.3, 0, 7);
        x.fill();
        box(42, 230, 12, 46, '#a9713a');
        box(38, 262, 20, 14, '#e8dcc0');
      });
      return { cv, face: [50, 86, 120] };
    },
    blanket: async () => {
      const cv = canvas(260, 220, x => {
        x.fillStyle = '#5c5f6b';
        x.beginPath();
        x.moveTo(6, 218);
        x.bezierCurveTo(20, 120, 60, 30, 128, 22);
        x.bezierCurveTo(200, 18, 236, 120, 254, 218);
        x.closePath();
        x.fill();
        x.strokeStyle = '#3f414b';
        x.lineWidth = 6;
        for (const [a, b, c, d] of [
          [70, 216, 96, 70],
          [118, 216, 126, 40],
          [170, 216, 158, 78],
          [214, 216, 196, 120]
        ]) {
          x.beginPath();
          x.moveTo(a, b);
          x.quadraticCurveTo((a + c) / 2 - 14, (b + d) / 2, c, d);
          x.stroke();
        }
        x.strokeStyle = '#8d91a0';
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(8, 206);
        x.quadraticCurveTo(130, 190, 252, 206);
        x.stroke();
        // the dark gap she looks out of, and the end of the telescope
        x.fillStyle = '#15161d';
        x.beginPath();
        x.ellipse(150, 92, 26, 20, 0.2, 0, 7);
        x.fill();
        x.fillStyle = '#dfe6ff';
        x.beginPath();
        x.arc(143, 90, 4, 0, 7);
        x.arc(159, 92, 4, 0, 7);
        x.fill();
        x.save();
        x.translate(196, 128);
        x.rotate(-0.5);
        x.fillStyle = '#b98a35';
        x.fillRect(0, -9, 46, 18);
        x.fillStyle = '#e4bb5c';
        x.fillRect(42, -12, 9, 24);
        x.restore();
      });
      return { cv, face: [70, 20, 140] };
    },
    crate: async () => {
      const cv = canvas(200, 300, x => {
        x.fillStyle = '#5d3d1f';
        x.fillRect(16, 10, 168, 254);
        for (let i = 0; i < 5; i++) {
          x.fillStyle = i % 2 ? '#a87a45' : '#b98a52';
          x.fillRect(20 + i * 33, 14, 29, 246);
        }
        // the gap in the slats, and what's looking out of it
        x.fillStyle = '#1d130b';
        x.fillRect(50, 66, 100, 34);
        for (const a of [80, 122]) {
          const g = x.createRadialGradient(a, 83, 2, a, 83, 14);
          g.addColorStop(0, '#fff2b8');
          g.addColorStop(0.5, '#e2a63c');
          g.addColorStop(1, 'rgba(226,166,60,0)');
          x.fillStyle = g;
          x.fillRect(a - 14, 69, 28, 28);
        }
        x.fillStyle = '#7a5128';
        for (const y of [22, 128, 236]) x.fillRect(14, y, 172, 18);
        x.strokeStyle = '#e0d2ac';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(100, 10);
        x.lineTo(100, 262);
        x.moveTo(16, 180);
        x.lineTo(184, 180);
        x.stroke();
        x.fillStyle = '#3a3f4a';
        for (const a of [46, 154]) {
          x.beginPath();
          x.arc(a, 278, 19, 0, 7);
          x.fill();
        }
        x.fillStyle = '#c9973a';
        for (const a of [46, 154]) {
          x.beginPath();
          x.arc(a, 278, 7, 0, 7);
          x.fill();
        }
      });
      return { cv, face: [30, 20, 140] };
    },
    // two old dwarf figures, small and side by side, stand in for the gnomes
    gnomes: async () => {
      const both = await Promise.all([
        ExploreHero.def(look('Dibbin', 'm', 'old', 'dwarf_old_man_1', 'Forest', 'White', { race: 'dwarf' })),
        ExploreHero.def(look('Posy', 'f', 'old', 'dwarf_old_woman_1', 'Violet', 'White', { race: 'dwarf' }))
      ]);
      const [a, b] = await Promise.all(both.map(d => load(d.sprite)));
      const h = 600,
        wa = (a.naturalWidth * h) / a.naturalHeight,
        wb = (b.naturalWidth * h) / b.naturalHeight;
      const cv = canvas(Math.round(wa + wb * 0.72), h, x => {
        x.drawImage(a, 0, 0, wa, h);
        x.drawImage(b, wa * 0.72, 0, wb, h);
      });
      return { cv, faceSrc: both[1].face };
    }
  };
  function paint(k) {
    const e = entry(k);
    if (!e || art[k]) return Promise.resolve();
    return painting[k] || (painting[k] = paintNow(k, e).catch(err => console.error(err)));
  }
  async function paintNow(k, e) {
    if (PEOPLE[k] && PH()) {
      await PH().probe(['tr_' + k]);
      const real = PH().real('tr_' + k),
        f = PH().realFace('tr_' + k);
      if (real) {
        art[k] = { sprite: real, face: f || real };
        return;
      }
    }
    if (e.src) art[k] = { sprite: e.src, face: e.faceSrc };
    else if (e.paint) {
      const d = await DRAW[e.paint](),
        f = d.face;
      art[k] = {
        sprite: d.cv.toDataURL(),
        face:
          d.faceSrc ||
          canvas(256, 256, x => {
            x.fillStyle = '#221e1a';
            x.fillRect(0, 0, 256, 256);
            x.drawImage(d.cv, f[0], f[1], f[2], f[2], 0, 0, 256, 256);
          }).toDataURL()
      };
    } else if (window.ExploreHero) {
      const d = await ExploreHero.def(e.look);
      art[k] = { sprite: d.sprite, face: d.face };
    }
  }

  // ── on the map ──
  const roomIs = (api, st) => {
    const m = api.room();
    return st.room ? m.interior && m.type === st.room : !m.interior;
  };
  const dayAt = (h, [a, b]) => (a < b ? h >= a && h < b : h >= a || h < b);
  // paint whoever's in this town, before it's drawn
  async function prep(api, mapId) {
    const town = townOf(mapId),
      q = Q(api);
    if (/^(bt_|wood|delve)/.test(town)) return;
    if (q.town !== town) advance(api, town);
    const ks = Object.keys(ROUTES).filter(id => here(q)(id) && stopOf(q, id).map === town);
    if (ks.includes('ilva')) ks.push('ilva_day');
    if (ks.includes('pratt') && stopOf(q, 'pratt').crate) ks.push('crate');
    if (ks.includes('tobit')) ks.push('pilgrim', 'pilgrim2');
    if (town === 'cindergate' && lost(q)) ks.push('pilgrim', 'pilgrim2');
    if (mapId.startsWith('room:') && memOf(q, 'thimblewick').good >= TRUST) ks.push('thimblewick');
    await Promise.all(ks.map(paint));
  }
  const ROLE = 'tr_';
  function put(api, k, p, o) {
    api.addNpc(
      Object.assign({ role: ROLE + k, x: p.x, y: p.y, scale: (entry(k) || {}).scale, reach: 80 }, o)
    );
  }
  function onMap(api) {
    const q = Q(api),
      m = api.room(),
      town = townOf(api.mapId());
    let n = 0;
    for (const id of Object.keys(ROUTES)) {
      if (!here(q)(id)) continue;
      const st = stopOf(q, id);
      if (st.map !== town) continue;
      if (st.roof) {
        if (!m.interior)
          put(api, id, { x: ROOF.at[0] * T, y: ROOF.at[1] * T }, { lift: ROOF.lift, reach: 96 });
        else if (m.type === 'wayInn') put(api, 'ilva_day', api.floorSpot(31, true));
        continue;
      }
      if (!roomIs(api, st)) continue;
      const p = st.room ? api.floorSpot(11 + 7 * n++, st.room === 'lectures') : spotAt(api, st);
      put(api, id, p);
      if (st.crate) put(api, 'crate', { x: p.x + 40, y: p.y - 3 });
      if (id === 'tobit') {
        const a = st.room ? api.floorSpot(40) : api.freeAt(p.x + 58, p.y + 10),
          b = st.room ? api.floorSpot(53) : api.freeAt(p.x - 58, p.y + 14);
        put(api, 'pilgrim', a);
        put(api, 'pilgrim2', b);
      }
    }
    if (m.type === 'safehouse' && lost(q) && !api.kid()) {
      put(api, 'pilgrim', api.floorSpot(23));
      put(api, 'pilgrim2', api.floorSpot(37));
    }
    if (m.interior && !api.kid()) teaTable(api, q, m, town);
  }
  // the tile they want, or the nearest free one to it (never in a wall, or on top of somebody)
  const spotAt = (api, st) => api.freeAt(st.at[0] * T, st.at[1] * T);

  // ── the Thimblewicks: a table for two, just left, in whichever inn you walk into ──
  function teaTable(api, q, m, town) {
    if (!INNS.includes(m.type) && !(town === 'gilden' && m.type === 'tavern')) return;
    const w = memOf(q, 'thimblewick'),
      now = api.elapsed();
    if ((w.good || 0) >= TRUST) {
      // they've made up their minds: from now on you can see them, in one inn or another
      if (!w.inn || (w.inn !== town && now > w.until)) Object.assign(w, { inn: town, until: now + 2 * DAY });
      if (w.inn === town) put(api, 'thimblewick', api.floorSpot(67));
      return;
    }
    if (w.table && w.table.map === api.mapId() && now < w.table.t + DAY / 2) {
      if (!w.table.done) layTable(api);
      return;
    }
    if (now < (w.next || 0) || Math.random() > TABLE_ODDS) return;
    w.table = { map: api.mapId(), t: now };
    w.next = now + DAY / 2;
    layTable(api);
  }
  function layTable(api) {
    const p = api.floorSpot(67);
    api.addProp({ id: 'teatable', kind: 'roundTable', x: p.x, y: p.y, title: '', text: '', scale: 0.26 });
  }
  // who the note thanks: the people of that inn
  function inThanks(api) {
    const I = window.ExploreRoad && ExploreRoad.innOf(api.mapId()),
      P = I && ExploreRoad.INNS[I];
    if (P) return P.keeper.name + ', ' + P.winks.name + ', ' + P.dice.name;
    return townOf(api.mapId()) === 'wrenford' ? 'Mrs Pegg, Mr Squop' : 'the landlady, the pot-boy, the cat';
  }
  function inspect(o, api) {
    if (o.lore !== 'dq:teatable') return false;
    const q = Q(api),
      w = memOf(q, 'thimblewick'),
      W = PEOPLE.thimblewick.w;
    let text = fill(W['table.text'], { names: inThanks(api) });
    if (w.took) text += '\n\n' + W['table.taken'];
    else if (w.good) text += '\n\n' + fill(W['table.you'], { you: api.wizName() });
    q.seen.teatable = 1;
    const end = (re, good) => () => {
      w.good = Math.max(0, (w.good || 0) + good);
      w.took = good < 0;
      w.table.done = 1;
      api.dropProp('teatable');
      if (good < 0) api.addMoney(2);
      api.save();
      api.dialog(TABLE, W['table.' + re]);
    };
    const ch = [{ label: W['table.leave'], fn: end('leave-re', 1) }];
    if (q.tells.gimbaldry) ch.push({ label: W['table.excuse'], fn: end('excuse-re', TRUST) });
    ch.push({ label: W['table.coins'], fn: end('coins-re', -1) });
    api.dialog(TABLE, text, ch);
    return true;
  }
  const TABLE = 'A Table for Two';

  // ── talking ──
  const fill = (t, vars) => String(t).replace(/\{(\w+)\}/g, (a, k) => (k in vars ? String(vars[k]) : a));
  const idOf = role => (String(role).startsWith(ROLE) ? role.slice(ROLE.length) : null);
  const knows = role => !!entry(idOf(role));
  const who = k => (PEOPLE[k] ? k : EXTRAS[k].of);
  function title(n) {
    const k = idOf(n.role);
    if (k === 'crate') return 'A Crate';
    if (k === 'pilgrim' || k === 'pilgrim2') return 'A Pilgrim';
    if (k === 'ilva_day') return 'A Heap of Blanket';
    const P = PEOPLE[k];
    return P.name + ', ' + P.title;
  }
  const sprite = n => (art[idOf(n.role)] || {}).sprite || null;
  const face = n => (art[idOf(n.role)] || {}).face || null;
  const placeholder = n => !!PEOPLE[idOf(n.role)] && !!PH() && PH().standing(n.role);
  function absent(n, api) {
    const k = idOf(n.role),
      id = who(k),
      h = api.clock() / 60;
    if (k === 'thimblewick' || api.room().type === 'safehouse') return false;
    const st = stopOf(Q(api), id);
    if (st.roof) return dayAt(h, ROOF.hours) !== (k === 'ilva');
    return !!st.hours && !dayAt(h, st.hours);
  }
  function learn(api, c) {
    const q = Q(api);
    if (q.tells[c]) return;
    q.tells[c] = 1;
    api.toast(dlg('ui.learnt', { country: COUNTRIES[c] }));
  }
  const readBook = (id, api) => BOOKS[id] && !api.kid() && learn(api, BOOKS[id]);

  // Tobit's nine: what you say to them settles how many go through the gate
  const SWAY = { hurt: 3, dead: 2, work: 4, forbid: 0 };
  function persuade(c, opt) {
    if (opt === 'bless') {
      c.m.stay = 0;
      c.m.blessed = 1;
    } else c.m.stay = Math.min(9, (c.m.stay || 0) + SWAY[opt]);
    (c.m.said = c.m.said || {})[opt] = 1;
    c.m.truth = null; // you can say something else, another day
  }
  const went = q => 9 - (memOf(q, 'tobit').stay || 0);
  const lost = q => q.at.tobit && q.at.tobit.i > 0 && went(q) > 0 && !memOf(q, 'tobit').back;
  const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'all nine'];
  function lostTalk(api, q, n) {
    const W = PEOPLE.tobit.w,
      num = went(q) === 9 ? 'nine' : NUM[went(q)],
      t = title(n);
    api.dialog(t, fill(W['lost.text'], { went: num }), [
      {
        label: W['lost.home'],
        fn: () => {
          memOf(q, 'tobit').back = 1;
          api.save();
          api.dialog(t, W['lost.home-re'], [
            {
              label: dlg('ui.bye'),
              fn: () => ['pilgrim', 'pilgrim2'].forEach(k => api.dropNpc(ROLE + k))
            }
          ]);
        }
      },
      { label: W['lost.later'], fn: () => api.dialog(t, W['lost.later-re']) }
    ]);
  }

  function talk(n, api) {
    const k = idOf(n.role),
      id = who(k),
      q = Q(api),
      P = PEOPLE[id],
      W = P.w,
      m = memOf(q, id),
      day = k === 'ilva_day',
      now = api.elapsed();
    if (k.startsWith('pilgrim') && api.room().type === 'safehouse') return lostTalk(api, q, n);
    api.face((art[k === 'ilva_day' ? k : id] || {}).face);
    const s = q.at[id] || (q.at[id] = { i: 0, t: now, heard: 0 }),
      stop = id === 'thimblewick' ? { key: 'met', where: 'an inn' } : stopOf(q, id),
      c = { api, q, id, m, stop, day },
      key = day ? 'cellar' : stop.key,
      said = 'said:' + s.i + key,
      name = day ? title(n) : P.name + ', ' + P.title,
      grad = api.fullMagic();
    let text;
    if (!m[said]) {
      m[said] = 1;
      text = W[key + '.text'];
      // what you chose before comes back
      for (const tp of TOPICS[id]) {
        const more = m[tp.id] && W[key + '.' + tp.id + '-' + m[tp.id]];
        if (more) text += '\n\n' + more;
      }
      if (id === 'tobit' && key === 'kitchen')
        text +=
          '\n\n' +
          (went(q) === 0 ? W['kitchen.all-stayed'] : m.back ? W['kitchen.all-back'] : W['kitchen.some-went']);
      if (key === 'orrery' && q.right.ilva) text += '\n\n' + W['orrery.named'];
    } else if (id === 'tobit' && m.back && !m.backSaid) {
      text = W['kitchen.all-back'];
      m.backSaid = 1;
    } else if (grad && m.before && !m.grad) {
      text = W['about.grad'];
      m.grad = 1;
    } else {
      const L = W['about.lines'];
      m.n = ((m.n || 0) + 1) % L.length;
      text = L[m.n];
    }
    if (!grad)
      m.before = 1; // they knew you as a student
    else if (!m.before) m.grad = 1;
    if (!s.heard) s.heard = now;
    q.seen[id] = { where: stop.where, t: now };
    say(text);

    function say(t) {
      api.save();
      api.dialog(name, fill(t, { you: api.wizName(), went: NUM[went(q)] }), choices());
    }
    function choices() {
      const ch = [];
      const mate = PAIRS.find(
        ([a, b]) =>
          !q.pairs[a + b] &&
          (a === id || b === id) &&
          !day &&
          ROUTES[a === id ? b : a] &&
          here(q)(a === id ? b : a) &&
          stopOf(q, a === id ? b : a).map === stop.map
      );
      if (mate)
        ch.push({
          label: dlg('ui.listen'),
          fn: () => {
            q.pairs[mate[0] + mate[1]] = 1;
            const o = mate[0] === id ? mate[1] : mate[0];
            q.seen[o] = q.seen[o] || { where: stopOf(q, o).where, t: now };
            paint(o);
            say(mate[2]);
          }
        });
      for (const tp of TOPICS[id]) {
        if (tp.if && !tp.if(c)) continue;
        if (tp.daily ? q.day[id + tp.id] === Math.floor(now / DAY) : m[tp.id]) continue;
        const opts = (tp.opts || []).filter(o => !(m.said && m.said[o]));
        if (tp.run && (!opts.length || m.blessed || m.day === Math.floor(now / DAY))) continue;
        ch.push({ label: W[tp.id + '.label'], fn: () => topic(tp, opts) });
      }
      const tells = Object.keys(COUNTRIES).filter(x => q.tells[x]);
      if (!q.right[id] && tells.length && !(q.wrong[id] > now - DAY / 2))
        ch.push({ label: dlg('ui.guess'), fn: () => guess(tells) });
      if (GOSSIP[id] && !q.tells[GOSSIP[id]] && !m.gossip && Object.keys(m).length > 2)
        ch.push({
          label: dlg('ui.gossip'),
          fn: () => {
            m.gossip = 1;
            say(W['about.gossip']);
            learn(api, GOSSIP[id]);
          }
        });
      ch.push({ label: dlg('ui.bye'), fn: () => {} });
      return ch;
    }
    function topic(tp, opts) {
      if (tp.daily) q.day[id + tp.id] = Math.floor(now / DAY);
      if (!opts.length) {
        if (!tp.daily) m[tp.id] = 1;
        if (tp.after) tp.after(c);
        return say(W[tp.id + '.text']);
      }
      api.dialog(
        name,
        W[tp.id + '.text'],
        opts.map(o => ({
          label: W[tp.id + '.' + o],
          fn: () => {
            m[tp.id] = o;
            if (tp.run) {
              m.day = Math.floor(now / DAY);
              tp.run(c, o);
            }
            say(W[tp.id + '.' + o + '-re']);
          }
        }))
      );
    }
    function guess(tells) {
      api.dialog(
        name,
        dlg('ui.guess-ask', { who: day ? 'the blanket' : P.name }),
        tells
          .map(x => ({
            label: COUNTRIES[x].charAt(0).toUpperCase() + COUNTRIES[x].slice(1),
            fn: () => {
              if (x === P.from) {
                q.right[id] = 1;
                delete q.wrong[id];
                say(W['about.right']);
              } else {
                q.wrong[id] = now;
                say(WRONG[P.from]);
              }
            }
          }))
          .concat([{ label: dlg('ui.never-mind'), fn: () => {} }])
      );
    }
  }

  // ── met between towns (js/explore_road.js): whoever's on the road, once each ──
  function onRoad(api) {
    if (!api || api.kid()) return null;
    const q = Q(api),
      now = api.elapsed(),
      out = Object.keys(ROUTES).filter(id => allowed(id) && q.at[id].away > now && !memOf(q, id).road);
    return out.length && Math.random() < ROAD_ODDS ? out[Math.floor(Math.random() * out.length)] : null;
  }
  function road(api, id, where, done) {
    const q = Q(api),
      P = PEOPLE[id];
    memOf(q, id).road = 1;
    q.seen[id] = { where: 'on the road', t: api.elapsed() };
    api.save();
    paint(id).then(() => {
      api.face((art[id] || {}).face);
      api.dialog(P.name + ', ' + P.title, P.w['about.road'], [{ label: dlg('ui.on-your-way'), fn: done }]);
    });
  }

  // ── the Visitors' Book: their page of the Journal. `sel` is the face you've tapped; `redraw` when faces are in ──
  const esc = s =>
    String(s).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
  function book(api, sel, redraw) {
    if (api.kid()) return '';
    const q = Q(api),
      ids = IDS.filter(allowed),
      seen = ids.filter(id => q.seen[id]);
    if (!seen.length && !q.seen.teatable && !Object.keys(q.tells).length) return '';
    const want = seen.filter(id => !art[id]);
    if (want.length) Promise.all(want.map(paint)).then(() => want.some(id => art[id]) && redraw());
    let h = `<div class="ex-bag-sec">The Visitors’ Book · ${seen.length} / ${ids.length}</div><div class="ex-vb">`;
    for (const id of ids) {
      const f = q.seen[id] && art[id] && art[id].face;
      h += q.seen[id]
        ? `<button class="ex-vb-f${sel === id ? ' on' : ''}" data-visitor="${id}" type="button" title="${esc(PEOPLE[id].name)}">${f ? `<img src="${f}" alt="${esc(PEOPLE[id].name)}">` : '…'}</button>`
        : '<span class="ex-vb-f none"></span>';
    }
    h += '</div>';
    const s = q.seen[sel];
    if (s && PEOPLE[sel]) {
      const P = PEOPLE[sel],
        d = Math.floor((api.elapsed() - s.t) / DAY);
      h +=
        `<div class="ex-bag-task"><b>${esc(P.name)}</b> <small>${q.right[sel] ? 'from ' + esc(COUNTRIES[P.from]) : 'from who knows where'}</small><br>` +
        `${esc(P.w['about.note'])}<br><small>Last seen: ${esc(s.where)}, ${d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'}.</small></div>`;
    }
    const tells = Object.keys(COUNTRIES).filter(x => q.tells[x]);
    if (tells.length)
      h +=
        `<div class="ex-bag-note">How to tell</div>` +
        tells
          .map(
            x =>
              `<div class="ex-bag-task"><b>${esc(COUNTRIES[x].replace(/^the /, 'The '))}</b>: ${esc(TELLS[x])}</div>`
          )
          .join('');
    return h;
  }

  window.ExploreTravellers = {
    knows,
    title,
    sprite,
    face,
    talk,
    absent,
    placeholder,
    inspect,
    prep,
    onMap,
    readBook,
    onRoad,
    road,
    book,
    // for tests
    _: { PEOPLE, ROUTES, TOPICS, PAIRS, COUNTRIES, GOSSIP, BOOKS, Q, advance, PER_TOWN, TRUST, art, paint }
  };
})();
