// ═══════════════════════════════════════════════════════════════════════
// ANVILMOOT'S HOUSES: who lives behind the doors in the rock, and what goes on in there (docs/houses-design.md).
// Each house is laid out by hand (HOUSES: its size, its pieces in tiles from the back-left corner, what you can
// read or take); js/explore_rooms.js builds the room from it (`home` on the door's spec). Its people (PEOPLE)
// keep hours: out at work, home, or asleep in the alcoves (`hours`, when they're up and in).
// Helping yourself (a piece's `loot`): the owner may catch you, more likely awake than asleep; what you get away
// with is noticed all the same, and a guard comes about it.
// The stories, each a stage in quests.amh: the Krak brothers' chalk line, the cub in the bath, the knocking in
// the cellar, the birthday letter, the model town's extra door, the lead soldiers (js/lead_soldiers.js); and the
// kettle-mender's box, the burglar, hide and seek and the Moot's ledger. Good deeds move Anvilmoot's good name
// (ExploreBadgers.name). Hooked into ExploreFolk's dispatcher (knows / talk / inspect / absent), its Badgermaster
// (`first`), Explore's findDoors (doors), enterMap (prep, onMap) and the satchel's journal.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('anvilmoot-houses'); // the words: dialogue/anvilmoot-houses.md
  const T = 64;
  const TOWN = 'anvilmoot';
  const DAY = 24 * 60;
  const SEEN = { awake: 0.75, thessaly: 0.5, asleep: 0.25, out: 0.08 }; // the odds you're caught taking something
  const WARY = 3; // things gone before the guard comes about them
  const BAR = 2 * DAY; // how long somebody you robbed to their face won't have you in
  const BREAD = 4; // pennies

  // ── the people: painted dwarves of the hold (their magic and staff heads taken off: `plain`) ──
  const DAYTIME = [[7, 22]];
  const P = (home, name, sex, age, fig, robe, hair, o = {}) =>
    Object.assign({ home, name, sex, age, fig: 'dwarf_' + fig, robe, hair, hours: DAYTIME }, o);
  const PEOPLE = {
    am_h_geale: P('knit', 'Geale Knok', 'f', 'old', 'old_woman_1', 'Rose', 'White'),
    am_h_kobalt: P('grudge', 'Kobalt Krak', 'm', 'old', 'old_man_1', 'Midnight', 'White', {
      hours: [[6, 23]]
    }),
    am_h_kromeam: P('grudge', 'Kromeam Krak', 'm', 'old', 'mid_man_1', 'Russet', 'White', {
      hours: [[6, 23]]
    }),
    am_h_kunif: P('bath', 'Kunif Glaodh', 'm', 'young', 'young_man_1', 'Forest', 'Copper', {
      h: 0.58,
      hours: [[7, 21]]
    }),
    am_h_beril: P('bath', 'Beril Glaodh', 'f', 'middle', 'mid_woman_1', 'Ash', 'Brown', {
      hours: [
        [18, 23],
        [5, 7]
      ]
    }),
    am_h_clerk: P('moot', 'Zpekul Zaighead', 'm', 'middle', 'mid_man_2', 'Black', 'Black', {
      title: 'Zpekul Zaighead, clerk of the Moot',
      hours: [[8, 19]]
    }),
    am_h_peutar: P('kettle', 'Peutar Hamma', 'm', 'old', 'young_man_2', 'Ochre', 'Silver', {
      title: 'Peutar Hamma, kettle-mender'
    }),
    am_h_agate: P('post', 'Agate Klaidhav', 'f', 'old', 'mid_woman_2', 'Crimson', 'Silver', {
      title: 'Agate Klaidhav, postmistress (retired)'
    }),
    am_h_zoldar: P('model', 'Zoldar Beinn', 'm', 'middle', 'mid_man_1', 'Teal', 'Auburn', {
      hours: [[9, 24]]
    }),
    am_h_orainze: P('oven', 'Orainze Kradh', 'f', 'middle', 'young_woman_1', 'Ochre', 'Blonde', {
      title: 'Orainze Kradh, baker',
      hours: [[3, 18]]
    }),
    am_h_dab: P('empty', 'Dab Sculley', 'm', 'young', '', '', '', {
      title: 'A Man in a Window',
      src: 'sprites/folk/peasant_man_3.png',
      faceSrc: 'portraits/small/peasant_man.jpg',
      h: 1,
      hours: [[0, 24]]
    }),
    am_h_hemati: P('cellar', 'Hemati Gova', 'f', 'old', 'old_woman_1', 'Black', 'Silver', {
      hours: [[6, 24]]
    }),
    am_h_dolomi: P('birthday', 'Dolomi Meatailt', 'f', 'old', 'mid_woman_1', 'Teal', 'White'),
    am_h_billon: P('birthday', 'Billon Meatailt', 'm', 'old', 'old_man_1', 'Russet', 'Silver'),
    am_h_garnet: P('hide', 'Garnet Ruble', 'f', 'middle', 'young_woman_2', 'Crimson', 'Auburn'),
    am_h_kid0: P('hide', 'Zink', 'm', 'young', 'young_man_2', 'Teal', 'Brown', { h: 0.52 }),
    am_h_kid1: P('hide', 'Zeme', 'f', 'young', 'young_woman_1', 'Rose', 'Copper', { h: 0.56 }),
    am_h_kid2: P('hide', 'Uva', 'm', 'young', 'young_man_1', 'Ochre', 'Blonde', { h: 0.46 }),
    am_h_brazz: P('army', 'Brazz Armakhd', 'm', 'old', 'mid_man_2', 'Crimson', 'Silver', {
      hours: [[7, 24]]
    }),
    am_h_duv: P('army', 'Duv Biodak', 'm', 'old', 'old_man_1', 'Forest', 'White', { hours: [[7, 24]] })
  };
  const KIDS = ['am_h_kid0', 'am_h_kid1', 'am_h_kid2'];

  // ── the houses ── at: the front on the map (tiles, tools/mapgen/anvilmoot.js). Pieces: [kind, x, y, key, scale];
  // x and y in tiles from the room's back-left corner, y the piece's base. A key is its entry in `read`:
  // [title, text, loot?] (loot: {d: pennies} or {potion: 1}). `who`: [role, x, y].
  const HOUSES = {
    knit: {
      at: [2.2, 7.3],
      name: "Geale Knok's House",
      label: 'Knock at a house (a clicking of needles)',
      size: [7, 5],
      pieces: [
        ['amHearth', 1.8, 0.2, 'fire', 0.32],
        ['cupboard', 3.7, 0.2],
        ['amAlcoveBeds', 5.7, 0.2, null, 0.32],
        ['amRug', 3.5, 3.4, null, 0.44],
        ['rockingChair', 1.9, 2.3],
        ['spinningWheel', 0.7, 2.5, 'wheel'],
        ['roundTable', 5.5, 2.7, 'jersey'],
        ['herbs', 0.5, 0.1],
        ['pouch', 0.5, 3.4],
        ['ironBox', 6.5, 3.6, 'tin'],
        ['pouch', 0.7, 4.6],
        ['cradle', 6.1, 4.8, 'kits']
      ],
      who: [['am_h_geale', 2.9, 2.4]],
      decor: [
        ['wool', 1.3, 3.5],
        ['wool', 4.3, 4.3],
        ['wool', 1.6, 4.6]
      ],
      read: {
        fire: [
          'The Fire',
          'A row of tiny ear-warmers is drying along the mantel. They come in pairs, black on one side and white on the other.'
        ],
        wheel: [
          'A Spinning Wheel',
          'The basket beside it is full of badger combings, sorted by coat: smoke, soot, tinder, and one small bag marked "Thane\'s own. DO NOT ASK."'
        ],
        kits: ['A Cradle', 'Full of finished jerseys, folded. The tooth-marks are on the collars, mostly.'],
        jersey: ['Half a Jersey', 'Six sleeves. No: four legs, a neck, and a place for the tail.'],
        tin: ['A Tin', '"Wool money", says the lid, in a shaky hand. It rattles.', { d: 14 }]
      }
    },
    grudge: {
      at: [5.8, 7.3],
      name: "The Krak Brothers' House",
      size: [8, 5],
      pieces: [
        ['cupboard', 0.7, 0.2, 'left'],
        ['amHearth', 4, 0.2, 'fire', 0.36],
        ['cupboard', 7.3, 0.2, 'right'],
        ['wineRack', 2, 0.2],
        ['bookcase', 6, 0.2],
        ['bed', 0.8, 2.3],
        ['bed', 7.2, 2.3],
        ['roundTable', 1.9, 3.9, 'mugL'],
        ['roundTable', 6.1, 3.9, 'mugR'],
        ['ironBox', 0.6, 4.6, 'save'],
        ['bookPile', 7.4, 4.5]
      ],
      who: [
        ['am_h_kobalt', 2.5, 2.3],
        ['am_h_kromeam', 5.5, 2.3]
      ],
      chalk: 4,
      read: {
        fire: [
          'The Hearth',
          'The line runs up the middle of it. Two pots on two hooks. Each brother has banked exactly half the fire. Above the mantel there is a bent nail, with a hammer-shaped patch of cleaner stone under it.'
        ],
        left: [
          "Kobalt's Cupboard",
          'One plate, one knife, one spoon. Behind them, wrapped in a cloth, a second plate, a second knife and a second spoon.'
        ],
        right: [
          "Kromeam's Cupboard",
          'One plate, one knife, one spoon. Pushed to the back, a jar labelled "Barley, for two".'
        ],
        mugL: [
          'A Table for One',
          'The chair has been turned so that its back is to the line. The arms are worn on that side, as if somebody often leaned round.'
        ],
        mugR: [
          'A Table for One',
          "A game of draughts, half played, dust on every piece. It is Kobalt's move."
        ],
        save: ['A Savings Box', '"For when he\'s sorry." There is quite a bit in it.', { d: 20 }]
      }
    },
    bath: {
      at: [9.4, 7.3],
      name: "The Glaodhs' House",
      label: 'Knock at a house (somebody is splashing)',
      size: [7, 5],
      pieces: [
        ['hearthPot', 1.3, 0.2, 'pot'],
        ['pantry', 3.2, 0.2, 'soap'],
        ['amAlcoveBeds', 5.6, 0.2, null, 0.33],
        ['amRug', 4.6, 4.1, null, 0.44],
        ['diningTable', 1.2, 2.8, 'slate'],
        ['washtub', 4.7, 2.9, 'tub', 0.42],
        ['pouch', 6.5, 2.2, 'box'],
        ['crockery', 6.1, 3.6, 'puddle'],
        ['herbs', 2.2, 0.1],
        ['cradle', 6.2, 4.8],
        ['bookPile', 0.5, 4.4]
      ],
      who: [
        ['am_h_kunif', 3.6, 2.8],
        ['am_h_beril', 2.4, 2.1],
        ['am_h_cub', 4.6, 2.2]
      ],
      read: {
        pot: ['A Pot of Porridge', 'There is a paw-print in it.'],
        soap: ['The Pantry', 'Oats, onions, a cheese, and eleven bars of soap.'],
        slate: [
          'A Slate',
          'Drawings of a badger. In the last one it is as big as the house and wearing a crown, and a small dwarf is riding on it.'
        ],
        tub: ['The Bath', 'Warm water, a great many bubbles, and somebody.'],
        puddle: [
          'A Saucer of Porridge',
          'Untouched. Somebody has put a sprig of heather in it, to make it nice.'
        ],
        box: [
          "A Boy's Treasures",
          'A cart-bolt, a blue feather, a tooth (not his), and some pennies.',
          { d: 6 }
        ]
      }
    },
    moot: {
      at: [14.6, 7.3],
      name: 'The Moot-Hall',
      label: 'Enter the Moot-Hall',
      size: [10, 6],
      pieces: [
        ['bookcase', 0.6, 0.2, 'shelf'],
        ['bookLadder', 1.8, 0.2, 'shelf'],
        ['amTapestry', 5, 0.15, 'tapestry', 0.34],
        ['bookcase2', 8, 0.2, 'shelf'],
        ['bookcase', 9.4, 0.2, 'shelf'],
        ['amRug', 5, 5.6, null, 0.5],
        ['amRug', 5, 3.7, null, 0.5],
        ['readingDesk', 5, 2.3, 'ledger', 0.36],
        ['pew', 2.2, 2.9, 'benches', 0.44],
        ['pew', 2.2, 4, 'benches', 0.44],
        ['pew2', 7.8, 2.9, 'benches', 0.44],
        ['pew2', 7.8, 4, 'benches', 0.44],
        ['bookPile', 3.8, 1.3],
        ['bookPile', 6.7, 1.1],
        ['strongbox', 9.3, 5.6, 'poor'],
        ['amAleTap', 0.7, 5.6, 'ale', 0.34],
        ['lectern', 3.2, 2],
        ['bookPile', 0.5, 1.9]
      ],
      who: [['am_h_clerk', 6.2, 2.1]],
      read: {
        shelf: [
          'The Rolls of the Moot',
          'Bargains on the lower shelves, grudges on the upper. The upper shelves have been extended. Twice.'
        ],
        tapestry: [
          'The Founding',
          'The brother and the sister who cut the first stone of Anvilmoot, riding out. If you look closely, he is pointing one way and she is going the other.'
        ],
        ledger: [
          'The Ledger',
          'Open at today. "Bargain: one goat for one goat. Both parties satisfied." The clerk will look things up for you, if you ask. You are not to touch it.'
        ],
        benches: [
          'The Clan Benches',
          'Every clan has its place, and every place has been carved with remarks about the clan opposite.'
        ],
        ale: [
          'The Peace Barrel',
          'By law nobody may shout in the Moot with a mug in their hand. It works very well. It gets through a barrel a week.'
        ],
        poor: [
          "The Widows' Box",
          'For those the mountain has left behind. The lock is a bit of string. Nobody has ever needed more.',
          { d: 30 }
        ]
      }
    },
    kettle: {
      at: [39.4, 7.3],
      name: "Peutar Hamma's House",
      label: "Enter the kettle-mender's",
      size: [7, 5],
      pieces: [
        ['amForge', 1.1, 0.2, 'forge', 0.34],
        ['workbench', 3.1, 0.3, 'bench', 0.36],
        ['wardrobe', 4.8, 0.2, 'coat'],
        ['bed', 6.2, 1.5],
        ['amRug', 3.5, 3.3, null, 0.4],
        ['roundTable', 1.4, 3],
        ['strongbox', 5.7, 3.2, 'box'],
        ['amIngots', 0.5, 1.9],
        ['coinsS', 0.6, 2.1, 'coins'],
        ['amAleBarrels', 6.4, 4.7, null, 0.3]
      ],
      who: [['am_h_peutar', 4.7, 2.8]],
      decor: [
        ['kettles', 1.7, 0, 5],
        ['kettle', 1.2, 4.4, 'kettles'],
        ['kettle', 1.7, 4.5],
        ['kettle', 0.8, 4.6],
        ['kettle', 2.2, 1.7]
      ],
      read: {
        forge: ['A Small Forge', 'Just hot enough for solder and toast. There is toast.'],
        bench: [
          'The Bench',
          'Nine kettles, each with a label tied to it: whose it is, where it leaks, and what they said about it.'
        ],
        coat: [
          'The Wardrobe',
          "Half of it is a woman's things, brushed and hung. There are lavender bags in the pockets, and they are this year's."
        ],
        box: [
          'A Strongbox',
          'Two dials, from nought to twelve. The paint has been worn off all the numbers by somebody trying.'
        ],
        kettles: ['Spare Lids', 'Lids for every kettle in the world but the one you have.'],
        coins: ['Pennies in a Saucer', 'Change, for customers.', { d: 8 }]
      }
    },
    post: {
      at: [43, 7.3],
      name: "Agate Klaidhav's House",
      size: [7, 5],
      pieces: [
        ['amHearth', 1.5, 0.2, 'fire', 0.32],
        ['bookcase2', 3.6, 0.2, 'pigeon'],
        ['amAlcoveBeds', 5.8, 0.2, null, 0.3],
        ['amRug', 3.4, 3.4, null, 0.44],
        ['readingDesk', 5.6, 2.8, 'drawer', 0.36],
        ['rockingChair', 1, 2.5],
        ['roundTable', 1.3, 4],
        ['letter', 6, 3.9, 'dropped'],
        ['letter', 4.5, 1.5, null, 0.14],
        ['scroll', 6.5, 4.4],
        ['pouch', 0.5, 4.5, 'stamps'],
        ['strongbox', 0.6, 1.4, null, 0.24]
      ],
      who: [['am_h_agate', 4.5, 2.6]],
      read: {
        fire: ['The Fire', 'No paper is burned in it. A card on the mantel says so, underlined.'],
        pigeon: [
          'Pigeonholes',
          'One for every house in Anvilmoot, with a name on each. The names have not been in use for six years, and are dusted daily.'
        ],
        drawer: [
          'The Dead Letter Drawer',
          'Locked, but the key is in it. "Undelivered. Not undeliverable", says the label.'
        ],
        dropped: [
          'A Postcard',
          '"Dear Agate, it is very flat here, you would hate it. All the hills are other people\'s. Muntz." The picture is of Gilden.'
        ],
        stamps: [
          'The Stamp Money',
          'It was never handed in. It is all in there, to the penny, with a note of how much, and an apology.',
          { d: 10 }
        ]
      }
    },
    model: {
      at: [46.6, 7.3],
      name: "Zoldar Beinn's House",
      size: [8, 5],
      pieces: [
        ['workbench', 1, 0.3, 'chips', 0.36],
        ['jarShelf', 2.8, 0.2, 'jars'],
        ['bookcase', 4.3, 0.2, 'paces'],
        ['amAlcoveBeds', 6.6, 0.2, null, 0.33],
        ['potionBlue', 7.5, 2.3, 'glue'],
        ['bookPile', 7.3, 3.6],
        ['scroll', 5.6, 1.4],
        ['amIngots', 6.9, 4.5],
        ['pouch', 0.4, 1.4]
      ],
      who: [['am_h_zoldar', 6, 2.9]],
      board: { type: 'town', x: 2.7, y: 3.9, w: 4.4, h: 2.2, key: 'town' }, // the model itself (js/home_art.js)
      read: {
        chips: [
          'Chips and Glue',
          'Every colour of stone in the mountain, sorted by grain into forty saucers. A magnifying glass on a stand. A cold pie.'
        ],
        jars: [
          'Jars',
          '"Moss (lawns)." "Moss (roofs)." "Moss (the Badgermaster\'s step)." "Badgers, spare."'
        ],
        paces: [
          'Notebooks',
          'Eleven years of footsteps. "Moot-Hall to Gate, outside: 41. Moot-Hall to Gate, inside: 36. Again: 41, 36. AGAIN."'
        ],
        glue: [
          'A Blue Bottle',
          'For the headaches he gets from the glue. A perfectly good healing potion.',
          { potion: 1 }
        ],
        town: [
          'Anvilmoot, in Little',
          "The whole hold on a table: the cliff, the Gate and its banners, four lanterns round the square no bigger than pins, the ore line and its turning-plate, the pens with their pool. Between the Moot-Hall and the Great Gate, a very small door stands in the rock. Every step has been swept. There's a dwarf the size of a pea at the well, and if you look long enough you're sure he's cross about something."
        ]
      }
    },
    oven: {
      at: [50.2, 7.3],
      name: "Orainze Kradh's Bakehouse",
      label: 'Enter the bakehouse',
      size: [7, 5],
      pieces: [
        ['amForge', 1.2, 0.2, 'oven', 0.38],
        ['pantry', 3.3, 0.2, 'flour'],
        ['cupboard', 5, 0.2, 'tins'],
        ['cot', 6.4, 1.2],
        ['counter', 1.9, 3, 'loaves', 0.36],
        ['amAleBarrels', 6.2, 3.1, 'yeast', 0.36],
        ['pouch', 0.5, 1.7, null, 0.26],
        ['pouch', 1.1, 1.6, null, 0.24],
        ['coinsM', 0.6, 4.3, 'till'],
        ['safeTable', 5.6, 4.5, null, 0.3]
      ],
      who: [['am_h_orainze', 4, 2.7]],
      decor: [
        ['loaves', 1.9, 2.3, 5],
        ['loaves', 5.6, 3.95, 3]
      ],
      read: {
        oven: ['The Oven', "It was the hold's first forge. Nobody has ever quite got the taste of iron out."],
        flour: ['Flour', 'Rye, barley, and a sack marked simply "Mountain".'],
        tins: ['Loaf Tins', 'Dented, every one, from the inside.'],
        loaves: [
          'Stonebread',
          "Dated. The one at the end is from the last Thane's wedding, and there is nothing wrong with it."
        ],
        yeast: [
          'The Mother',
          'A barrel of live yeast, two hundred years old. It has a name (Gertie) and a vote in the Moot, which nobody has ever dared to test.'
        ],
        till: ['The Till', 'A dish of coins, with a note: "I know how much is in this."', { d: 18 }]
      }
    },
    empty: {
      at: [53.8, 7.3],
      name: 'A House to Let',
      label: 'Try the door of a house to let',
      size: [7, 5],
      bare: true,
      pieces: [
        ['brokenChair', 1, 2.4, 'chair'],
        ['rug', 3, 3, null, 0.32],
        ['scrollPinned', 5.6, 0.2, 'notice']
      ],
      sack: ['coinSack', 4.9, 2.6, 'sack', 0.36],
      who: [['am_h_dab', 5.8, 1.6]],
      read: {
        chair: ['A Chair With Three Legs', 'Left behind by the last tenants, along with a smell of cabbage.'],
        notice: [
          'A Notice',
          '"TO LET. Dry, quiet, four rooms (three behind the plaster). Apply the Moot. No bagpipes. NO BAGPIPES. This means you, Gorm."'
        ],
        sack: [
          'A Sack',
          "Candlesticks, spoons, somebody's christening mug, a very small lead soldier. It isn't all from one house."
        ]
      }
    },
    cellar: {
      at: [31.4, 31.3],
      name: "Hemati Gova's House",
      label: 'Knock at a house (something knocks back)',
      size: [7, 5],
      pieces: [
        ['amHearth', 1.7, 0.2, 'mantel', 0.32],
        ['cupboard', 3.7, 0.2, 'oil'],
        ['amAlcoveBeds', 5.7, 0.2, null, 0.32],
        ['amRug', 3.3, 3.4, null, 0.42],
        ['roundTable', 1.9, 2.8, 'cups'],
        ['rockingChair', 0.7, 2.4],
        ['trapdoor', 5.6, 3.5, 'trap', 0.42],
        ['amAleBarrels', 6.5, 2.1, null, 0.28],
        ['pouch', 0.6, 4.4, 'spoons'],
        ['herbs', 2.8, 0.1]
      ],
      who: [['am_h_hemati', 3, 2.5]],
      read: {
        mantel: [
          'The Mantel',
          'A round stone that hums if you put your ear to it, and a sketch of a broad, slow-looking dwarf holding a very straight wall.'
        ],
        oil: ['Lamp Oil', 'Enough for two houses. And a bucket of good clean gravel, with a spoon in it.'],
        cups: [
          'Two Cups',
          'One has been drunk. The other has been poured, and gone cold, and by the ring on the table it happens every night.'
        ],
        trap: ['A Trapdoor', 'Down to the cellar.'],
        spoons: [
          'A Bag of Silver Spoons',
          'A wedding present, by the pattern. There are eleven, and a space.',
          { d: 16 }
        ]
      }
    },
    birthday: {
      at: [35, 31.3],
      name: "The Meatailts' House",
      label: 'Knock at a house (candles in the window)',
      size: [8, 5],
      pieces: [
        ['hearthPot', 1.3, 0.2, 'stew'],
        ['amOreCabinet', 3.2, 0.2, 'stones', 0.28],
        ['bookcase', 4.6, 0.2, 'letters'],
        ['amAlcoveBeds', 6.6, 0.2, 'bed3', 0.33],
        ['amRug', 3, 3.8, null, 0.5],
        ['amFeastTable', 2.6, 3, 'table', 0.42],
        ['rockingChair', 7.2, 2.6],
        ['coinSack', 7.4, 4.5, 'roof'],
        ['pantry', 0.8, 4.7, null, 0.26],
        ['bookPile', 5.7, 1.4]
      ],
      who: [
        ['am_h_dolomi', 4.5, 2.6],
        ['am_h_billon', 6.1, 2.8]
      ],
      read: {
        stew: ['The Stew', 'Badger-shaped dumplings. They were his favourite.'],
        stones: [
          "A Boy's Collection",
          'Every stone is labelled in a round, careful hand. "Granit." "Kwortz." "Not shur."'
        ],
        letters: [
          'A Shelf of Letters',
          'Tied up by the year, in blue wool. The last bundle is thinner than the others.'
        ],
        bed3: ['The Alcoves', 'Three beds, and all three are made.'],
        table: ['A Table Laid for Three', 'The third plate is the good one.'],
        roof: ['A Bag of Coins', 'The tag says "For the roof". The roof does need doing.', { d: 42 }]
      }
    },
    hide: {
      at: [45.6, 36.3],
      name: "The Rubles' House",
      label: 'Knock at a house (somebody is giggling)',
      size: [9, 5],
      pieces: [
        ['hearthPot', 1.2, 0.2, 'h_pot'],
        ['wardrobe', 2.9, 0.2, 'h_wardrobe'],
        ['pantry', 4.6, 0.2, 'h_pantry'],
        ['amAlcoveBeds', 7.3, 0.2, 'h_bed', 0.38],
        ['amRug', 2.9, 3.2, null, 0.44],
        ['amRug', 6.4, 3.2, null, 0.44],
        ['cradle', 0.8, 2.3, 'h_cradle'],
        ['washtub', 8.3, 2.4, 'h_tub', 0.34],
        ['amAleBarrels', 0.8, 4.6, 'h_barrel', 0.42],
        ['diningTable', 7.4, 4.4, 'h_table'],
        ['pouch', 2.4, 4.7, 'pig'],
        ['bookPile', 5.6, 1.3],
        ['brokenChair', 4, 1.6, null, 0.22]
      ],
      who: [['am_h_garnet', 3, 2.4]],
      decor: [
        ['toys', 5.4, 2.6],
        ['toys', 3.4, 3.4]
      ],
      read: {
        h_pot: ['The Big Pot', 'Soup. Only soup.'],
        h_wardrobe: ['A Wardrobe', 'The door is open a crack.'],
        h_pantry: ['The Pantry', 'There is jam on the handle.'],
        h_bed: ['The Alcove Beds', 'Lumpy blankets. Beds in this house are always lumpy.'],
        h_cradle: ['A Cradle', 'Full of wooden badgers, tucked in, in order of size.'],
        h_tub: ['A Washtub', 'Turned upside down.'],
        h_barrel: ['Barrels', 'One has air-holes in the lid.'],
        h_table: ['The Table', 'The cloth goes right down to the floor.'],
        pig: ['A Stocking', '"SEEKRIT", says the label. It clinks.', { d: 5 }]
      }
    },
    army: {
      at: [49.2, 36.3],
      name: "The Old Soldiers' House",
      label: 'Knock at a house (somebody shouts "Charge!")',
      size: [8, 5],
      pieces: [
        ['amWeaponRack', 1, 0.2, 'rack', 0.34],
        ['amHearth', 3.1, 0.2, 'fire', 0.34],
        ['bookcase', 4.8, 0.2, 'books'],
        ['amAlcoveBeds', 6.7, 0.2, null, 0.33],
        ['workbench', 7.1, 2.8, 'paints', 0.34],
        ['amAleTap', 0.6, 4.7, 'ale', 0.32],
        ['pouch', 7.5, 4.3, 'purse'],
        ['bookPile', 6.1, 1.3],
        ['amBannerPole', 5.6, 1, null, 0.5],
        ['amRug', 5.4, 4.2, null, 0.4]
      ],
      who: [
        ['am_h_brazz', 4.7, 2.9],
        ['am_h_duv', 5.9, 2.5]
      ],
      board: { type: 'pass', x: 2.2, y: 3.4, w: 3.2, h: 1.7, key: 'table' }, // the painted pass
      read: {
        rack: [
          'The Rack',
          'Two war-hammers, two shields, oiled. The third set of pegs has nothing on it, and is oiled as well.'
        ],
        fire: ['The Fire', 'Lead is melting in a ladle. There are always more goblins to cast.'],
        books: [
          'Army Books',
          '"The Order of Battle at Grimscar." "Grimscar: A Correction." "Grimscar: A Reply to the Correction." They have been writing to each other. They live in the same house.'
        ],
        table: [
          'The Painted Army',
          'The pass is plaster and real moss, and the snow is flour. The dwarves have faces, all different. Somebody has painted the eyes.'
        ],
        paints: [
          'The Painting Bench',
          'Brushes with three hairs in them. A row of goblins, undercoated. A half-painted badger has a tiny apology on its base.'
        ],
        ale: ['The Barrel', '"Regimental funds", it says.'],
        purse: ['The Lead Money', 'For more goblins.', { d: 12 }]
      }
    },
    sister: {
      at: [20.3, 7.3],
      hidden: true,
      name: "The Sister's Room",
      label: 'Lean on the rock',
      size: [5, 5],
      pieces: [
        ['cot', 0.9, 1.7, 'bed'],
        ['scrollPinned', 2.5, 0.2, 'words'],
        ['strongbox', 4.3, 1.6, 'hoard'],
        ['amLanternPost', 3.6, 0.7, 'lamp', 0.42],
        ['amIngots', 0.8, 3.6, 'chisels', 0.4]
      ],
      who: [],
      read: {
        bed: ['A Narrow Bed', 'Eleven hundred years old, and the blanket is folded. She was tidy.'],
        lamp: [
          'A Lamp',
          'Still burning, after all this time. There is no oil in it, and no smoke. Whatever she knew about lamps, she never wrote it down.'
        ],
        words: [
          'Letters Cut Over the Bed',
          '"He wanted a gate, so I cut him a gate. This is mine. If you have found it you have been counting, and I like you already. Take what is in the box. Leave the door as you found it. And don\'t tell my brother."'
        ],
        chisels: [
          'Two Chisels',
          "Lying side by side on a block. One is worn to a stub. The other is quite new. It's the brother's."
        ],
        hoard: [
          "The Sister's Box",
          'Coins with two faces on them, a brother and a sister, looking opposite ways.',
          { d: 480, free: true }
        ]
      }
    }
  };

  // ── state ──
  const Q = api => {
    const q = api.quest('amh');
    if (!q.took) Object.assign(q, { took: {}, bar: {}, unseen: [], met: {} });
    return q;
  };
  const houseOf = api => {
    const id = String(api.mapId() || '');
    return id.startsWith('room:' + TOWN + '#h_') ? id.split('#h_')[1] : null;
  };
  const hour = api => api.clock() / 60;
  const upAt = (p, h) => p.hours.some(([a, b]) => h >= a && h < b);
  // up and in / asleep in the back / out
  function whereIs(role, api) {
    const p = PEOPLE[role],
      h = hour(api);
    if (upAt(p, h)) return 'in';
    return h >= 21 || h < 7 || role === 'am_h_orainze' ? 'asleep' : 'out';
  }
  const folkOf = id => HOUSES[id].who.map(w => w[0]).filter(r => PEOPLE[r]);
  const name = (api, d) => window.ExploreBadgers && ExploreBadgers.name(api, d); // Anvilmoot's good name
  const kind = api => api.approve('house_kind');
  const first = s => s.split(' ')[0];

  // ── doors (js/explore.js, findDoors) ──
  function doors(api, objs) {
    if (api.mapId() !== TOWN) return [];
    const q = Q(api),
      fronts = objs.filter(o => /^am(House\d|MootHall)$/.test(o.kind)),
      out = [];
    for (const [id, H] of Object.entries(HOUSES)) {
      if (H.hidden && !(q.model >= 2 && !api.kid())) continue;
      const at = { x: H.at[0] * T, y: H.at[1] * T },
        o = H.hidden
          ? at
          : fronts.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0];
      if (!o || Math.hypot(o.x - at.x, o.y - at.y) > 2 * T) continue;
      out.push({
        x: o.x,
        y: o.y + 14,
        obj: H.hidden ? undefined : o,
        label: H.hidden && q.door ? "Enter the Sister's room" : H.label || 'Knock at a house',
        spec: {
          id: 'room:' + TOWN + '#h_' + id,
          home: id,
          base: 'hall',
          outside: { map: TOWN, x: o.x, y: o.y + 6 },
          el: 'earth',
          depth: 0,
          city: false,
          ruined: false,
          fixed: 'home',
          wizards: [],
          safe: true
        }
      });
    }
    return out;
  }
  // the room as it is now, for js/explore_rooms.js: the layout, less what's been taken, with the stories' marks
  function layout(id) {
    const H = HOUSES[id];
    if (!H || !A) return H;
    const q = Q(A),
      L = Object.assign({}, H, {
        pieces: H.pieces.filter(p => !(p[3] && q.took[id + ':' + p[3]])),
        who: H.who.slice()
      });
    if (id === 'grudge') {
      L.line = q.grudge === 'done' ? null : q.grudge === 'wall' ? 'wall' : 'chalk';
    }
    if (id === 'empty' && !q.thief && !A.kid()) L.pieces.push(H.sack);
    if (id === 'bath') L.who = H.who;
    return L;
  }

  // ── people ──
  let A = null; // folkApi, from the first prep: layout() is asked for by the room builder, which hasn't one
  const art = {};
  let cubArt = null;
  async function paint(role) {
    const p = PEOPLE[role],
      E = window.ExploreHero;
    if (!p || art[role]) return;
    if (p.src) {
      art[role] = { sprite: p.src, face: p.faceSrc };
      return;
    }
    if (!E) return;
    const d = await E.def({
      name: p.name,
      sex: p.sex === 'f' ? 'f' : 'm',
      race: 'dwarf',
      age: p.age,
      fig: p.fig,
      robe: p.robe,
      trim: 'Bone',
      hair: p.hair,
      skin: 'Natural',
      eyes: 'Grey',
      staff: 'Oak',
      elem: 'earth',
      plain: true
    });
    art[role] = { sprite: d.sprite, face: d.face };
  }
  async function prep(api, mapId) {
    A = api;
    const id = String(mapId).split('#h_')[1];
    if (!HOUSES[id]) return;
    const PH = window.Placeholders,
      who = folkOf(id).concat(id === 'hide' ? KIDS : []);
    if (PH) await PH.probe(who).catch(() => {});
    for (const r of who) await paint(r).catch(e => console.warn('house', r, e));
    if (id === 'bath' && !cubArt && window.ExploreBadgers)
      cubArt = await ExploreBadgers._paint('grey', 'soot', true, true).catch(() => null);
  }
  const knows = role => !!PEOPLE[role] || role === 'am_h_cub';
  function absent(n, api) {
    if (n.role === 'am_h_cub') return false;
    if (KIDS.includes(n.role)) return false;
    if (n.role === 'am_h_dab') return !!Q(api).thief || api.kid();
    return whereIs(n.role, api) !== 'in';
  }
  const cubName = api => api.wizName();
  function title(n, api) {
    if (n.role === 'am_h_cub') return Q(api).cub === 5 ? cubName(api) + ', a badger' : 'A Very Small Badger';
    const p = PEOPLE[n.role];
    return p.title || p.name;
  }
  const PHreal = (role, f) => (window.Placeholders && Placeholders[f] && Placeholders[f](role)) || null;
  function sprite(n) {
    if (n.role === 'am_h_cub') return (cubArt && cubArt.sprite) || 'sprites/badgers/cub.png';
    return PHreal(n.role, 'real') || (art[n.role] || {}).sprite || 'sprites/folk/hm_smith.png';
  }
  function face(n) {
    if (n.role === 'am_h_cub') return (cubArt && cubArt.face) || null;
    return PHreal(n.role, 'realFace') || (art[n.role] || {}).face || null;
  }
  const placeholder = n => !!(window.Placeholders && Placeholders.standing(n.role));
  const scaleOf = role => (role === 'am_h_cub' ? 0.42 : PEOPLE[role].h || 0.72);

  // ── coming in ──
  let seek = null; // hide and seek: {spots: {key: role}, found}
  function onMap(api) {
    A = api;
    seek = null;
    const id = houseOf(api),
      q = Q(api);
    if (id && !api.kid()) {
      const H = HOUSES[id],
        who = folkOf(id).filter(r => r !== 'am_h_dab' && !(r === 'am_h_beril'));
      if (id === 'sister' && !q.door) {
        q.door = true;
        api.save();
      }
      if (who.length) {
        const up = folkOf(id).find(r => (PEOPLE[r].src !== undefined ? false : whereIs(r, api) === 'in'));
        if (up && q.bar[id] > api.elapsed()) {
          api.dialog(PEOPLE[up].name, dlg('caught.barred'), [
            { label: dlg('caught.out'), fn: () => out(api, H) }
          ]);
          return;
        }
        if (!up)
          api.toast(who.some(r => whereIs(r, api) === 'asleep') ? dlg('home.asleep') : dlg('home.nobody'));
      }
    }
    if (api.mapId() === TOWN && !api.kid() && q.unseen.length >= WARY) guard(api, q);
    if (api.mapId() === 'delve:0' && q.birthday === 1) dropLetter(api);
  }
  const out = (api, H) => api.go(TOWN, [H.at[0] * T, H.at[1] * T + 40]);
  function guard(api, q) {
    const worth = q.unseen.reduce((a, n) => a + n, 0) * 2,
      n = q.unseen.length;
    q.unseen = [];
    api.save();
    // once the way in has settled
    setTimeout(() => {
      if (api.mapId() !== TOWN || api.busy() || api.dialogOpen()) {
        q.unseen = q.unseen.concat(Array(n).fill(worth / 2 / n));
        return;
      }
      api.dialog('A Guard of the Hold', dlg('fine.fine', { n: String(n), price: Money.say(worth) }), [
        {
          label: dlg('fine.pay', { price: Money.short(worth) }),
          disabled: api.purse() < worth,
          fn: () => {
            api.addMoney(-worth);
            api.save();
            api.dialog('A Guard of the Hold', dlg('fine.paid'));
          }
        },
        {
          label: dlg('fine.deny'),
          fn: () => {
            name(api, -2);
            api.save();
            api.dialog('A Guard of the Hold', dlg('fine.denied'));
          }
        }
      ]);
    }, 900);
  }

  // ── helping yourself ──
  function takeIt(o, api, id, key, R) {
    const q = Q(api),
      loot = R[2],
      worth = loot.d || Money.s(9),
      what = loot.d ? Money.say(loot.d) : 'a potion';
    const get = () => {
      q.took[id + ':' + key] = true;
      if (loot.d) api.addMoney(loot.d);
      if (loot.potion) api.addPotions(loot.potion);
      api.removeObj(o);
    };
    if (loot.free) {
      get();
      api.toast('+' + what);
      api.save();
      return;
    }
    if (q.thiefDay !== Math.floor(api.elapsed() / DAY)) {
      q.thiefDay = Math.floor(api.elapsed() / DAY);
      api.approve('theft'); // once a day: they've said what they think
    }
    const folk = folkOf(id).filter(r => r !== 'am_h_kunif' && r !== 'am_h_dab'),
      up =
        folk.find(r => whereIs(r, api) === 'in') ||
        (id === 'bath' && whereIs('am_h_kunif', api) === 'in' ? 'am_h_kunif' : null),
      abed = folk.find(r => whereIs(r, api) === 'asleep'),
      tw = api.withYou('thessaly'),
      odds = up ? (tw ? SEEN.thessaly : SEEN.awake) : abed ? SEEN.asleep : SEEN.out;
    if (Math.random() >= odds) {
      get();
      q.unseen.push(worth);
      api.toast(dlg('home.took', { what }));
      api.save();
      return;
    }
    const role = up || abed || folk[0],
      who = first(PEOPLE[role].name),
      say = (t, ch) => api.dialog(PEOPLE[role].name, t, ch || []);
    const ch = [
      { label: dlg('caught.sorry'), fn: () => say(dlg('caught.sorry-said', { who })) },
      {
        label: dlg('caught.pay', { price: Money.short(worth * 2) }),
        disabled: api.purse() < worth * 2,
        fn: () => {
          api.addMoney(-worth * 2);
          if (loot.potion) api.addPotions(loot.potion);
          q.took[id + ':' + key] = true;
          api.removeObj(o);
          api.save();
          say(dlg('caught.paid', { who }));
        }
      },
      {
        label: dlg('caught.keep'),
        fn: () => {
          get();
          q.bar[id] = api.elapsed() + BAR;
          name(api, -2);
          api.toast(dlg('caught.kept'));
          api.save();
          out(api, HOUSES[id]);
        }
      }
    ];
    if (tw)
      ch.splice(2, 0, {
        label: dlg('caught.thessaly'),
        fn: () =>
          say(
            Math.random() < 0.6 ? dlg('caught.thessaly-wins', { who }) : dlg('caught.thessaly-loses', { who })
          )
      });
    say(
      up
        ? dlg('caught.caught', { who })
        : abed
          ? dlg('caught.caught-asleep', { who })
          : dlg('caught.caught-street', { who }),
      ch
    );
  }

  // ── things: what you can read, take, hide in and go down ──
  function inspect(o, api) {
    const L = o.lore || '';
    if (L === 'dq:amh_letter') return letterThere(o, api);
    if (L === 'bucket' && api.mapId() === TOWN && Q(api).cub === 1) {
      const B = api.lore(L);
      api.dialog(B[0], B[1], [
        {
          label: dlg('cub.take-worm'),
          fn: () => {
            Q(api).cub = 2;
            api.save();
            api.dialog(B[0], dlg('cub.take-a-worm'));
            api.toast(dlg('cub.have-worm'));
          }
        },
        { label: dlg('cub.not-now') }
      ]);
      return true;
    }
    if (!L.startsWith('amh:')) return false;
    const id = houseOf(api),
      key = L.slice(4),
      R = HOUSES[id] && HOUSES[id].read[key];
    if (!R) return false;
    if (seek && seek.spots && /^h_/.test(key)) return look(o, api, key);
    if (key === 'trap') return trap(api);
    if (key === 'box' && id === 'kettle' && !Q(api).kettle) {
      const n = { role: 'am_h_peutar' };
      if (whereIs(n.role, api) === 'in' && Q(api).post) return talk(n, api);
    }
    if (R[2]) {
      api.dialog(R[0], R[1], [
        { label: dlg('home.take'), fn: () => takeIt(o, api, id, key, R) },
        { label: dlg('home.leave-it') }
      ]);
      return true;
    }
    api.dialog(R[0], R[1]);
    return true;
  }
  // a little explorer: hide and seek works for him too, and everything else is only to look at
  function kidInspect(o, api) {
    const L = o.lore || '';
    if (!L.startsWith('amh:') || !seek) return false;
    return /^h_/.test(L.slice(4)) ? look(o, api, L.slice(4)) : false;
  }

  // what a little explorer can do with them, beside their cards (js/explore_kids.js)
  const kidChoices = (n, api) =>
    n.role === 'am_h_garnet' && !seek
      ? [{ label: dlg('hide.coming-ready-or-not'), fn: () => startSeek(api) }]
      : [];

  // ── talk ──
  function talk(n, api) {
    const r = n.role,
      q = Q(api),
      say = (t, ch) => api.dialog(title(n, api), t, ch || []),
      bye = { label: dlg('home.bye') },
      new_ = !q.met[r];
    q.met[r] = true;
    const F = {
      am_h_geale: () => gealeTalk(api, q, say, bye, new_),
      am_h_kobalt: () => krakTalk(n, api, q, say),
      am_h_kromeam: () => krakTalk(n, api, q, say),
      am_h_kunif: () => kunifTalk(api, q, say),
      am_h_cub: () => (q.cub ? say(dlg('cub.cub')) : kunifLook(api, q)),
      am_h_beril: () => say(q.cub === 5 ? dlg('cub.mum-after') : dlg('cub.mum')),
      am_h_clerk: () => clerkTalk(api, q, say, new_),
      am_h_peutar: () => peutarTalk(api, q, say, new_),
      am_h_agate: () => agateTalk(api, q, say, new_),
      am_h_zoldar: () => zoldarTalk(api, q, say, new_),
      am_h_orainze: () => orainzeTalk(api, q, say, new_),
      am_h_dab: () => dabTalk(api, q, say, new_),
      am_h_hemati: () => hematiTalk(api, q, say),
      am_h_dolomi: () => dolomiTalk(api, q, say),
      am_h_billon: () =>
        q.birthday === 3 || q.birthday === 1 || q.birthday === 2
          ? say(dlg('birthday.billon'))
          : dolomiTalk(api, q, (t, ch) => api.dialog(PEOPLE.am_h_dolomi.name, t, ch || [])),
      am_h_garnet: () => garnetTalk(api, q, say, new_),
      am_h_brazz: () => brazzTalk(api, q, say, new_),
      am_h_duv: () => say(dlg('army.duv'))
    }[r];
    if (KIDS.includes(r)) say(dlg('hide.kid', { who: PEOPLE[r].name }));
    else if (F) F();
    api.save();
    return true;
  }

  // Geale: the street's news is whichever stories you haven't come across yet
  function gealeTalk(api, q, say, bye, new_) {
    const news = () => {
      const L = [
        [q.grudge, dlg('knit.gossip-grudge')],
        [q.cub, dlg('knit.gossip-cub')],
        [q.cellar, dlg('knit.gossip-cellar')],
        [q.birthday, dlg('knit.gossip-birthday')],
        [q.model, dlg('knit.gossip-model')],
        [q.army, dlg('knit.gossip-army')],
        [q.thief, dlg('knit.gossip-thief')],
        [q.kettle || q.post, dlg('knit.gossip-kettle')]
      ].filter(x => !x[0]);
      q.news = (q.news || 0) + 1;
      say(
        L.length ? L[q.news % L.length][1] : dlg('knit.gossip-none'),
        L.length > 1 ? [{ label: dlg('knit.news'), fn: news }, bye] : []
      );
    };
    say(new_ ? dlg('knit.first') : dlg('knit.again'), [
      { label: dlg('knit.news'), fn: news },
      { label: dlg('knit.badgers'), fn: () => say(dlg('knit.they-eat-them')) },
      bye
    ]);
  }

  // ── the Krak brothers: q.grudge = undefined | 0..2 (messages carried) | 'stuck' | 'wall' | 'done'; q.sharp; q.hammer ──
  function krakTalk(n, api, q, say) {
    const me_ = first(PEOPLE[n.role].name),
      him_ = me_ === 'Kobalt' ? 'Kromeam' : 'Kobalt',
      H = "The Krak Brothers' House",
      both = (t, ch) => api.dialog(H, t, ch || []);
    if (q.grudge === 'done') return say(dlg('grudge.after', { me_ }));
    if (q.grudge === 'stuck' || q.grudge === 'wall') {
      if (!q.hammer) return both(dlg('grudge.waiting', { me_, him_ }));
      return both(dlg('grudge.truth-0'), [
        {
          label: dlg('grudge.your-father-did'),
          fn: () => {
            const wall = q.grudge === 'wall';
            q.grudge = 'done';
            both(wall ? dlg('grudge.truth-wall') : dlg('grudge.truth'), [
              {
                label: dlg('home.bye'),
                fn: () => {
                  api.addMoney(Money.s(10));
                  name(api, 2);
                  kind(api);
                  api.compXp(40);
                  api.toast(dlg('grudge.mended'));
                  api.save();
                  rebuild(api);
                }
              }
            ]);
          }
        },
        { label: dlg('grudge.say-later') }
      ]);
    }
    if (q.grudge != null) return krakMessage(api, q, both);
    both(dlg('grudge.first', { me_, him_ }), [
      {
        label: dlg('grudge.whats-the-line'),
        fn: () =>
          both(dlg('grudge.the-line', { me_, him_ }), [
            {
              label: dlg('grudge.go-on-then'),
              fn: () => {
                q.grudge = 0;
                q.sharp = 0;
                krakMessage(api, q, both);
              }
            }
          ])
      },
      { label: dlg('grudge.sorry-wrong-house') }
    ]);
  }
  function krakMessage(api, q, both) {
    const i = q.grudge,
      M = [dlg('grudge.m0'), dlg('grudge.m1'), dlg('grudge.m2')],
      R = [
        [dlg('grudge.r0-word'), dlg('grudge.r0-soft'), dlg('grudge.r0-sharp')],
        [dlg('grudge.r1-word'), dlg('grudge.r1-soft'), dlg('grudge.r1-sharp')],
        [dlg('grudge.r2-word'), dlg('grudge.r2-soft'), dlg('grudge.r2-sharp')]
      ];
    const carry = how => {
      if (how === 2) q.sharp++;
      q.grudge = i + 1;
      api.save();
      both(R[i][how], [
        { label: '▸', fn: () => (q.grudge < 3 ? krakMessage(api, q, both) : krakEnd(api, q, both)) }
      ]);
    };
    both(M[i], [
      { label: dlg('grudge.as-spoken'), fn: () => carry(0) },
      { label: dlg('grudge.soften'), fn: () => carry(1) },
      { label: dlg('grudge.sharpen'), fn: () => carry(2) }
    ]);
  }
  function krakEnd(api, q, both) {
    if (q.sharp >= 2) {
      q.grudge = 'wall';
      api.approve('house_cruel');
      both(dlg('grudge.wall'), [
        {
          label: dlg('home.bye'),
          fn: () => {
            api.passTime(60);
            api.toast(dlg('grudge.wall-up'));
            api.save();
            rebuild(api);
          }
        }
      ]);
    } else {
      q.grudge = 'stuck';
      both(dlg('grudge.stuck'));
      if (!q.hammer) api.toast(dlg('grudge.ask-the-ledger'));
    }
    api.save();
  }
  // the room as it is now, with you standing where you were
  function rebuild(api) {
    const w = api.wizPos();
    api.go(api.mapId(), [w.x, w.y]);
  }

  // ── the cub in the bath: q.cub = undefined | 1 (needs a worm) | 2 (have it) | 3 (ask Ambare) | 4 (tell him) | 5 ──
  const say_ = (api, t, ch) => api.dialog(PEOPLE.am_h_kunif.name, t, ch || []);
  function kunifLook(api, q) {
    say_(api, dlg('cub.look-in'), [
      {
        label: dlg('cub.wont-tell'),
        fn: () => {
          q.cub = 1;
          say_(api, dlg('cub.worms'));
          api.toast(dlg('cub.fetch-a-worm'));
          api.save();
        }
      },
      {
        label: dlg('cub.have-to-tell'),
        fn: () => {
          q.cub = 3;
          say_(api, dlg('cub.told-him'));
          api.toast(dlg('cub.tell-ambare'));
          api.save();
        }
      }
    ]);
  }
  function kunifTalk(api, q, say) {
    if (!q.cub)
      return say(dlg('cub.first'), [
        { label: dlg('cub.look'), fn: () => kunifLook(api, q) },
        { label: dlg('cub.bless-you') }
      ]);
    if (q.cub === 1) return say(dlg('cub.no-worm'));
    if (q.cub === 2) {
      q.cub = 3;
      return say(dlg('cub.eats'), [
        { label: dlg('cub.ill-ask-her'), fn: () => api.toast(dlg('cub.tell-ambare')) }
      ]);
    }
    if (q.cub === 3) return say(dlg('cub.waiting'));
    if (q.cub === 4) {
      q.cub = 5;
      api.addMoney(6);
      name(api, 2);
      kind(api);
      api.compXp(40);
      say(dlg('cub.good-news'));
      api.toast(dlg('cub.cub-done', { name: cubName(api) }));
      return;
    }
    say(dlg('cub.after', { name: cubName(api) }));
  }
  // somebody else's talk a story comes into: true if it did (js/explore_folk.js asks before their own lines)
  function interrupts(n, api) {
    if (n.role !== 'am_badgermaster' || api.kid()) return false;
    const q = Q(api);
    if (q.cub !== 3) return false;
    api.dialog('Ambare Ghrain, the Badgermaster', dlg('cub.ambare'), [
      {
        label: dlg('cub.ill-tell-him'),
        fn: () => {
          q.cub = 4;
          api.toast(dlg('cub.go-back'));
          api.save();
        }
      }
    ]);
    return true;
  }

  // ── the knocking: q.cellar = undefined | 1 (told) | 2 (you have the ring) | 'ring' | 'fought'; q.kupro ──
  function hematiTalk(api, q, say) {
    if (q.cellar === 'ring') return say(dlg('cellar.after'));
    if (q.cellar === 'fought') return say(dlg('cellar.after-fought'));
    if (q.cellar === 2) {
      q.cellar = 'ring';
      api.addSpill('earth', 2);
      name(api, 2);
      kind(api);
      api.compXp(60);
      say(dlg('cellar.ring-back'));
      api.toast(dlg('cellar.ring-done'));
      return;
    }
    const kupro = {
      label: dlg('cellar.ask-kupro'),
      fn: () => {
        q.kupro = true;
        api.save();
        say(dlg('cellar.about-kupro'), [{ label: dlg('cellar.ill-go-down') }]);
      }
    };
    const tells = () => {
      if (!q.cellar) api.toast(dlg('cellar.look-below'));
      q.cellar = 1;
      api.save();
      say(dlg('cellar.tells'), [kupro, { label: dlg('cellar.ill-go-down') }]);
    };
    if (q.cellar) return tells();
    say(dlg('cellar.first'), [{ label: dlg('cellar.pipes'), fn: tells }, { label: dlg('cellar.let-it-be') }]);
  }
  function trap(api) {
    const q = Q(api),
      T0 = "Hemati Gova's Cellar",
      say = (t, ch) => api.dialog(T0, t, ch || []);
    if (api.kid() || q.cellar !== 1) {
      const R = HOUSES.cellar.read.trap;
      if (q.cellar) api.dialog(R[0], R[1]);
      else say(dlg('cellar.trap-shut'));
      return true;
    }
    const ward = {
      label: dlg('cellar.ward'),
      fn: () => {
        const m = api.magic();
        if (m && !(m.cats || []).includes('protect')) return api.toast(dlg('cellar.cant-ward'));
        api
          .practise({ cat: 'protect', elem: (api.homeElem && api.homeElem()) || 'arcane', tier: 1 })
          .then(ok => {
            if (!ok) return say(dlg('cellar.ward-fails'));
            if (!q.kupro) return say(dlg('cellar.ward-only'));
            q.cellar = 2;
            api.save();
            say(dlg('cellar.given'));
            api.toast(dlg('cellar.have-ring'));
          });
      }
    };
    say(dlg('cellar.trap'), [
      ...(q.kupro
        ? [
            {
              label: dlg('cellar.ring'),
              fn: () => say(dlg('cellar.ring-only'), [ward, { label: dlg('cellar.back-up') }])
            }
          ]
        : []),
      ward,
      {
        label: dlg('cellar.fight'),
        fn: () =>
          api.battle({
            title: 'The Knocking',
            foes: [{ key: 'mine_stonewake', level: 0 }],
            text: {
              winTitle: 'Quiet',
              win: dlg('fight.win'),
              loseTitle: 'Put Out',
              lose: dlg('fight.lose')
            },
            onWin: () => {
              q.cellar = 'fought';
              api.addSpill('earth', 3);
              api.approve('house_cruel');
              api.compXp(60);
              api.dialog(PEOPLE.am_h_hemati.name, dlg('cellar.fought'));
              api.toast(dlg('cellar.fought-done'));
            }
          })
      },
      { label: dlg('cellar.back-up') }
    ]);
    return true;
  }

  // ── the birthday: q.birthday = undefined | 1 (find the letter) | 2 (have it) | 3 (read); q.forged ──
  function dolomiTalk(api, q, say) {
    if (q.birthday === 3) return say(dlg('birthday.after'));
    const give = {
        label: dlg('birthday.give-letter'),
        fn: () => {
          q.birthday = 3;
          api.addItem('remedyGreater', 1);
          name(api, 3);
          kind(api);
          api.compXp(80);
          api.save();
          say(dlg('birthday.read'));
          api.toast(dlg('birthday.read-done'));
        }
      },
      forge = {
        label: dlg('birthday.write-one'),
        fn: () => {
          q.forged = true;
          api.approve('theft');
          api.save();
          say(dlg('birthday.forged'));
          api.toast(dlg('birthday.forged-done'));
        }
      },
      canon = !!api.quest('mine').canon,
      where = () =>
        say(canon ? dlg('birthday.has-delve') : dlg('birthday.no-delve'), [
          { label: dlg('birthday.ill-look') },
          ...(q.forged ? [] : [forge])
        ]);
    if (q.birthday === 2) return say(dlg('birthday.ask-again'), [give]);
    if (q.birthday === 1) return say(dlg('birthday.ask-again'), [{ label: '▸', fn: where }]);
    say(dlg('birthday.first'), [
      {
        label: dlg('birthday.sit-down'),
        fn: () => {
          q.birthday = 1;
          api.passTime(40);
          api.save();
          say(dlg('birthday.sat'), [{ label: '▸', fn: where }]);
          api.toast(dlg('birthday.letter-known'));
        }
      },
      { label: dlg('birthday.sorry') }
    ]);
  }
  // the letter on the Topstone's floor: by the head of the stair down, which can always be walked to
  function dropLetter(api) {
    const sp = (api.room() || {}).spawns || {},
      k = Object.keys(sp).find(k => /^st\d/.test(k)),
      g = sp[k] || sp.gate || sp.start,
      p = api.streetNear(g[0] + T, g[1]);
    api.addProp({
      id: 'amh_letter',
      kind: 'letter',
      x: p.x,
      y: p.y,
      scale: 0.2,
      title: 'A Letter',
      text: dlg('birthday.letter')
    });
    api.toast(dlg('birthday.near'));
  }
  function letterThere(o, api) {
    const q = Q(api);
    api.dialog('A Letter', dlg('birthday.letter'), [
      {
        label: dlg('birthday.take-letter'),
        fn: () => {
          q.birthday = 2;
          api.dropProp('amh_letter');
          api.toast(dlg('birthday.have-letter'));
          api.save();
        }
      },
      { label: dlg('birthday.leave-letter') }
    ]);
    return true;
  }

  // ── the model town: q.model = undefined | 1 (seen) | 2 (spotted it) | 3 (told him); q.door (been in) ──
  function zoldarTalk(api, q, say, new_) {
    if (q.model === 3) return say(dlg('model.after'));
    if (q.model === 2) {
      if (!q.door) return say(dlg('model.waiting'));
      q.model = 3;
      api.addMoney(Money.c(1));
      name(api, 2);
      api.compXp(40);
      say(dlg('model.tell'));
      api.toast(dlg('model.model-done'));
      return;
    }
    q.model = 1;
    const wrong = () => say(dlg('model.wrong'));
    say(new_ ? dlg('model.first') : dlg('model.again'), [
      {
        label: dlg('model.whats-odd'),
        fn: () =>
          say(dlg('model.which'), [
            { label: dlg('model.lanterns'), fn: wrong },
            {
              label: dlg('model.door'),
              fn: () => {
                q.model = 2;
                api.save();
                say(dlg('model.right'));
                api.toast(dlg('model.find-the-door'));
              }
            },
            { label: dlg('model.pool'), fn: wrong },
            { label: dlg('model.turntable'), fn: wrong }
          ])
      },
      { label: dlg('model.just-looking') }
    ]);
  }

  // ── the painted army (js/lead_soldiers.js): q.army = {wins, played} ──
  function brazzTalk(api, q, say, new_) {
    q.army = q.army || { wins: 0, played: 0 };
    const menu = t =>
      say(t, [
        { label: dlg('army.play'), fn: () => battle(api) },
        {
          label: dlg('army.about-it'),
          fn: () =>
            say(dlg('army.story'), [
              { label: dlg('army.play'), fn: () => battle(api) },
              { label: dlg('army.maybe-later') }
            ])
        },
        { label: dlg('army.maybe-later') }
      ]);
    menu(new_ ? dlg('army.first') : dlg('army.again'));
  }
  function battle(api) {
    api.hold(true);
    return LeadSoldiers.play({ kid: api.kid(), foeName: 'Duv' })
      .finally(() => api.hold(false))
      .then(r => {
        if (!r) return r;
        const q = Q(api);
        q.army = q.army || { wins: 0, played: 0 };
        q.army.played++;
        api.passTime(45);
        if (api.kid()) {
          api.save();
          return r;
        }
        if (r.won && !q.army.wins++) {
          api.addMoney(Money.s(10));
          name(api, 1);
          api.dialog(PEOPLE.am_h_brazz.name, dlg('army.won-first'));
          api.toast(dlg('army.won-toast'));
        } else api.toast(r.won ? dlg('army.won-again') : r.draw ? dlg('army.drew') : dlg('army.lost'));
        api.save();
        return r;
      });
  }

  // ── hide and seek ──
  function garnetTalk(api, q, say, new_) {
    if (seek) return say(dlg('hide.still'));
    say(new_ ? dlg('hide.first') : dlg('hide.again'), [
      { label: dlg('hide.coming-ready-or-not'), fn: () => startSeek(api) },
      { label: dlg('hide.let-them-hide'), fn: () => say(dlg('hide.let-be')) }
    ]);
  }
  function startSeek(api) {
    KIDS.forEach(r => api.dropNpc(r));
    const keys = Object.keys(HOUSES.hide.read).filter(k => /^h_/.test(k) && k !== 'h_pot');
    seek = { spots: {}, found: 0 };
    for (const r of KIDS) seek.spots[keys.splice(Math.floor(Math.random() * keys.length), 1)[0]] = r;
    api.toast(dlg('hide.start'));
  }
  function look(o, api, key) {
    const r = seek.spots[key];
    if (!r) {
      api.toast(dlg('hide.nobody-here'));
      return true;
    }
    delete seek.spots[key];
    seek.found++;
    const w = api.wizPos();
    // out they come, beside you: never in the way
    api.addNpc({ role: r, x: w.x + (seek.found - 2) * 30, y: w.y + 10, scale: scaleOf(r) });
    api.toast(dlg('hide.found', { who: PEOPLE[r].name, n: String(seek.found) }));
    if (seek.found < 3) return true;
    seek = null;
    const q = Q(api),
      today = new Date().toDateString();
    if (q.hid === today) api.toast(dlg('hide.tomorrow'));
    else {
      q.hid = today;
      const kid = api.kid() && window.Cards;
      if (kid) Cards.give(api);
      else api.addMoney(9);
      api.toast(dlg('hide.all-found', { prize: kid ? 'a pack of cards' : Money.say(9) + ', and a button' }));
      if (!q.hidOnce) {
        q.hidOnce = true;
        name(api, 1);
      }
    }
    api.save();
    return true;
  }

  // ── the Moot's ledger, the kettle-mender's box, the post, the bakehouse, the burglar ──
  function clerkTalk(api, q, say, new_) {
    const swear = whom => () => {
      q.sworn = whom;
      api.save();
      say(dlg('moot.sworn', { me: api.wizName(), whom }));
    };
    const krak = (q.grudge === 'stuck' || q.grudge === 'wall') && !q.hammer;
    say(new_ ? dlg('moot.first') : dlg('moot.again'), [
      ...(krak
        ? [
            {
              label: dlg('moot.krak'),
              fn: () => {
                q.hammer = true;
                api.save();
                say(dlg('moot.hammer'));
                api.toast(dlg('moot.know-hammer'));
              }
            }
          ]
        : []),
      {
        label: dlg('moot.swear'),
        fn: () =>
          q.sworn
            ? say(dlg('moot.sworn-already', { whom: q.sworn }))
            : say(dlg('moot.swear-who'), [
                { label: dlg('moot.squop'), fn: swear('Squop') },
                { label: dlg('moot.proctors'), fn: swear('the Proctors') },
                { label: dlg('moot.stairs'), fn: swear('staircases') },
                { label: dlg('moot.nobody'), fn: () => say(dlg('moot.none')) }
              ])
      },
      {
        label: dlg('moot.read-one'),
        fn: () => {
          const L = dlg.list('moot.old-ones');
          q.old = (q.old || 0) + 1;
          say(L[(q.old - 1) % L.length]);
        }
      },
      { label: dlg('moot.no-thank-you') }
    ]);
  }
  function peutarTalk(api, q, say, new_) {
    if (q.kettle) return say(dlg('kettle.after'));
    q.box = true;
    say(new_ ? dlg('kettle.first') : dlg('kettle.again'), [
      ...(q.post
        ? [
            {
              label: dlg('kettle.the-numbers'),
              fn: () => {
                q.kettle = true;
                api.addMoney(Money.c(1));
                name(api, 1);
                kind(api);
                api.compXp(30);
                api.save();
                say(dlg('kettle.opens'));
                api.toast(dlg('kettle.kettle-done'));
              }
            }
          ]
        : []),
      {
        label: dlg('kettle.whats-in-it'),
        fn: () => {
          say(dlg('kettle.dont-know'));
          if (!q.post) api.toast(dlg('kettle.ask-post'));
        }
      },
      { label: dlg('kettle.good-luck') }
    ]);
  }
  function agateTalk(api, q, say, new_) {
    if (q.kettle) return say(dlg('post.after'));
    say(new_ ? dlg('post.first') : dlg('post.again'), [
      {
        label: dlg('post.see-them'),
        fn: () => {
          say(dlg('post.the-letters'));
          if (!q.post) api.toast(dlg('post.know-numbers'));
          q.post = true;
          api.save();
        }
      },
      { label: dlg('post.never-mind') }
    ]);
  }
  function orainzeTalk(api, q, say, new_) {
    const today = Math.floor(api.elapsed() / DAY),
      had = q.bread === today;
    say(new_ ? dlg('oven.first') : dlg('oven.again'), [
      {
        label: had ? dlg('oven.had-one') : dlg('oven.buy', { price: Money.short(BREAD) }),
        disabled: had || api.purse() < BREAD,
        fn: () => {
          const n = Math.max(1, Math.round(api.maxHp() * 0.06));
          q.bread = today;
          api.addMoney(-BREAD);
          api.heal(n);
          api.passTime(20);
          api.save();
          say(dlg('oven.eat'));
          api.toast(dlg('oven.ate', { n: String(n) }));
        }
      },
      { label: dlg('oven.no-bread') }
    ]);
  }
  function dabTalk(api, q, say, new_) {
    const gone = how => {
      q.thief = how;
      api.dropNpc('am_h_dab');
      const o = api.findObj(/^amh:sack$/);
      if (o) rebuildSoon = true;
      api.save();
    };
    let rebuildSoon = false;
    const end = (text, note) =>
      say(text, [{ label: dlg('home.bye'), fn: () => (api.toast(note), rebuildSoon && rebuild(api)) }]);
    say(new_ ? dlg('thief.first') : dlg('thief.stuck'), [
      {
        label: dlg('thief.turn-in'),
        fn: () => {
          gone('guard');
          api.addMoney(Money.s(5));
          name(api, 1);
          end(dlg('thief.turned-in'), dlg('thief.turned-in-done'));
        }
      },
      {
        label: dlg('thief.let-go'),
        fn: () => {
          gone('freed');
          api.addMoney(Money.s(1));
          kind(api);
          end(dlg('thief.let-gone'), dlg('thief.let-gone-done'));
        }
      },
      {
        label: dlg('thief.split'),
        fn: () => {
          gone('split');
          api.addMoney(Money.s(12));
          Q(api).unseen.push(Money.s(4));
          api.approve('theft');
          end(dlg('thief.splits'), dlg('thief.splits-done'));
        }
      },
      { label: dlg('thief.leave-him') }
    ]);
  }

  // ── the satchel's journal ──
  function journal(api) {
    const q = Q(api),
      out = [];
    if (q.grudge === 'stuck' || q.grudge === 'wall')
      out.push(q.hammer ? dlg('journal.j-grudge2') : dlg('journal.j-grudge'));
    if (q.cub === 1) out.push(dlg('journal.j-worm'));
    if (q.cub === 2) out.push(dlg('journal.j-worm2'));
    if (q.cub === 3) out.push(dlg('journal.j-ambare'));
    if (q.cub === 4) out.push(dlg('journal.j-news'));
    if (q.cellar === 1) out.push(dlg('journal.j-cellar'));
    if (q.cellar === 2) out.push(dlg('journal.j-ring'));
    if (q.birthday === 1) out.push(dlg('journal.j-letter'));
    if (q.birthday === 2) out.push(dlg('journal.j-letter2'));
    if (q.model === 2) out.push(q.door ? dlg('journal.j-door2') : dlg('journal.j-door'));
    if (q.box && !q.kettle) out.push(q.post ? dlg('journal.j-box2') : dlg('journal.j-box'));
    return out.join('\n');
  }

  window.AnvilmootHouses = {
    HOUSES,
    PEOPLE,
    doors,
    layout,
    prep,
    onMap,
    knows,
    absent,
    title,
    sprite,
    face,
    placeholder,
    scaleOf,
    talk,
    inspect,
    kidInspect,
    kidChoices,
    interrupts,
    journal,
    playArmy: battle, // Kids' games (js/explore_kids.js)
    // for tests
    _q: api => Q(api),
    _odds: SEEN,
    _seek: () => seek
  };
})();
