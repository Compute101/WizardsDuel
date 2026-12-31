// ═══════════════════════════════════════════════════════════════════════
// HOLLOWMERE'S HOUSES (docs/houses-design.md): the west bank's nine and the Chapel of the Watcher, laid out by hand.
// It's the last town before Corvanthe, so everybody here is going in, or waiting for somebody who did.
//   chapel   Brother Simmon's Book: sign it going in, and he ticks you off when you come out
//   crew     four gleaners the town is in mourning for, hiding from their own funeral (state: q.crew)
//   widows   next door: their wives, who can hear them through the wall
//   shelf    Bessie Hesketh's kitchen: a fresh pie every day for everyone who hasn't come out yet
//   lit      the Lit House: Dame Philippa, a duel you win by listening, and a last pass fifteen years late
//   beds     Mrs Tidy's, by the shift: two people who share a bed and have never met; the lamps across the river
//   deeds    Lorimer Tuck sells you a house in Cindergate, and is horrified when the tenant pays the rent
//   school   Ma Cutler's School for Gleaners: creep up on a man in a sheet
//   charms   one of these four is real: read the word on it
//   north    two dwarves, two Varg, one pot
// Across the river nothing has changed: the ruined houses open as they did. What's shared with the other towns
// (doors, hours, theft) is js/town_houses.js; what people say is dialogue/hollowmere-houses.md; what you can look at
// is in each house's `read`, below. State: quests.hmh.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('hollowmere-houses');
  const TOWN = 'hollowmere',
    T = 64,
    DAY = 24 * 60,
    STAND_IN = 'sprites/folk/peasant_man_1.png';
  const PRICE = { deed: Money.s(10), give: 6 };
  const PAY = {
    crew: Money.s(10),
    told: Money.s(5),
    tick: Money.s(2),
    song: Money.s(1),
    songFirst: Money.s(5),
    purse: Money.c(1),
    lettice: Money.s(5),
    beds: Money.s(5),
    school: Money.s(1),
    charm: Money.s(1),
    charmFirst: Money.s(5)
  };
  const FED = { pie: 0.05, yours: 0.25, bowl: 0.1 }; // of your full HP
  const RENT = { every: 3 * DAY, times: 5, elem: 'fire' }; // the tenant's a Cindergate one

  // ── the rooms ── (pieces: [kind, tiles across, tiles down, its `read` key, scale])
  const HOUSES = {
    smithy: {
      at: [24.8, 11.95], // Torvi's: he stands outside it by day (FOLK.hm_smith)
      name: 'Torvi’s Smithy',
      label: 'Enter the smithy',
      size: [7, 5],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['amForge', 3.4, 0.6, 'forge', 0.34],
        ['weaponRack', 6.1, 0.2, 'rack'],
        ['anvilBlock', 3.4, 2.6, 'anvil', 0.2],
        ['workbench', 5.8, 2.6, 'bench'],
        ['washtub', 1.4, 1.4],
        ['sacksGrain', 0.9, 4.5, 'coal', 0.28],
        ['grindstone', 1, 3, null, 0.26]
      ],
      who: [],
      read: {
        forge: [
          'The Forge',
          'He took out the old one and put in a proper one. He won’t say how he got it through the door. He looks at the door, though, when he says it.'
        ],
        rack: ['Crowbars', 'By size. The smallest is for letters, and the biggest is for churches.'],
        anvil: ['The Anvil', 'It’s set for somebody four feet tall. Bend your knees.'],
        bench: [
          'Suits in for Mending',
          'Each has a tag with a name on, and a day. Some of the days were a long time ago. He has kept those ones oiled.'
        ],
        coal: [
          'Charcoal',
          'Down from Varg’s Delve. There’s a note pinned to it: IT IS THE SAME CHARCOAL. YRSA.'
        ]
      }
    },
    north: {
      at: [2.8, 6.9],
      name: 'The Traders’ Lodging',
      label: 'Knock at a lodging (an argument about a window)',
      size: [8, 5],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['hearthPot', 3.9, 0.2, 'pot'],
        ['cupboard', 1.6, 0.2, 'shelf'],
        ['wardrobe', 6.4, 0.2],
        ['washtub', 7.2, 1.9, 'bath'],
        ['cot', 0.7, 1.9, 'cot'],
        ['cot', 0.7, 3.6],
        ['roundTable', 4, 2.9, 'tally'],
        ['rug', 4, 3.4],
        ['bedrolls', 6.8, 4.6],
        ['barrelsTrio', 5.2, 0.8, null, 0.24],
        ['pouch', 1.7, 4.6, 'purse']
      ],
      who: [
        ['hm_h_torvi', 2.9, 1.9],
        ['hm_h_grimma', 2.4, 3.3],
        ['hm_h_hrafna', 5.2, 2],
        ['hm_h_gunnulf', 5.8, 3.5]
      ],
      read: {
        pot: ['The Pot', ''],
        shelf: [
          'The Shelf',
          'There’s a chalk line down the middle. SALT and ALE this side; EEL and SEAL FAT that side. A jar of pickled something sits exactly on the line. Nobody will say whose.'
        ],
        bath: [
          'A Bath',
          'It’s full of furs. There’s a dent in them the shape of somebody very large, folded.'
        ],
        cot: ['A Bed', 'It’s four feet long. Somebody has tied a chair to the end of it, then given up.'],
        tally: [
          'Grimma’s Tally',
          'WINDOW OPENED: 212. WINDOW SHUT: 213. Under it, much smaller: SOCKS KNITTED, FOR TAIL: 1.'
        ],
        purse: ['A Purse', 'It says WINDOW GLASS on it. All four of them have been putting in.', { d: 16 }]
      }
    },
    beds: {
      at: [5.6, 6.9],
      name: "Mrs Tidy's",
      label: "Enter Mrs Tidy's (BEDS BY THE SHIFT)",
      size: [10, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['cot', 1, 1.5, 'pillow'],
        ['cot', 2.7, 1.5],
        ['cot', 4.4, 1.5, 'forty'],
        ['cot', 6.1, 1.5],
        ['cot', 1, 4.4],
        ['cot', 2.7, 4.4, 'chalk'],
        ['cot', 7.5, 4.4],
        ['cot', 9.2, 4.4],
        ['cot', 9.2, 1.7, 'boots'],
        ['wardrobe', 7.6, 0.2, 'left'],
        ['washtub', 4.3, 4.6],
        ['scrollPinned', 5.25, 0.05, 'rules'],
        ['pouch', 8.3, 2.1, 'tin']
      ],
      who: [
        ['hm_h_tidy', 5.4, 2.7],
        ['hm_h_lettice', 2, 2.3],
        ['hm_h_dunnock', 2, 2.3]
      ],
      read: {
        pillow: ['The Bed by the Wall', ''],
        forty: ['A Hump in a Bed', dlg('beds.forty-days')],
        chalk: ['Chalk on the Bedpost', '"NED, 6 TO 2. BIG NED, 2 TO 10. NOT NED, 10 TO 6."'],
        boots: ['Boots', 'Six pairs, in a row, and one odd one. The odd one has a flower in it.'],
        left: [
          'Things Left',
          'A cupboard of other people’s things, folded, with a ticket on each. Mrs Tidy says she’ll sell them after a year. Some of the tickets say eleven.'
        ],
        rules: [
          'The Rules',
          '"1. OUT WHEN THE BELL GOES. 2. NO ECHOES. 3. NO SAYING YOU’RE NOT ONE. 4. IF YOU’RE NOT COMING BACK, SAY."'
        ],
        tin: [
          'The Sheet Money',
          'A tin, rattling. A halfpenny a night, from people who’d sooner not owe.',
          { d: 14 }
        ]
      }
    },
    school: {
      at: [10.9, 6.9],
      name: "Ma Cutler's School for Gleaners",
      label: "Enter Ma Cutler's School (WIPE YOUR FEET, QUIETLY)",
      size: [9, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['weaponRack', 1.5, 0.2, 'rack'],
        ['bookcase', 3.3, 0.2, 'book'],
        ['jarShelf', 7.7, 0.2, 'ear', 0.26],
        ['scrollPinned', 5.45, 0.05, 'board'],
        ['barricade', 6.6, 4.5],
        ['pew', 1.2, 2.6],
        ['pew', 1.2, 3.8, 'pew'],
        ['potionRed', 4.3, 0.8, 'potion'],
        ['bedrolls', 8, 4.4]
      ],
      who: [['hm_h_cutler', 3, 1.9]],
      decor: [['sheet', 7.4, 2.3, {}, 'sheet']],
      read: {
        sheet: ['A Sheet', ''],
        rack: ['The Weapon Rack', 'It’s got one stick in it, and forty pairs of very soft slippers.'],
        book: ['The Library', 'Three books. "Running". "Running, Volume Two". "Sitting Very Still".'],
        ear: ['A Jar', 'There’s an ear in it. "MINE," says the label. "LET THAT BE A LESSON."'],
        board: [
          'Last Year’s Class',
          'Twenty-two names. She has written OUT beside nineteen of them, in gold paint. She’s left the brush by the other three.'
        ],
        pew: [
          'The Back Bench',
          'Somebody has carved I WANT TO GO HOME. Somebody has carved GO ON THEN. Below that: I DID. IT WAS NICE.'
        ],
        potion: ['The Prize Potion', '"For the first one to come back and thank me."', { potion: 1 }]
      }
    },
    lit: {
      at: [2.8, 15.9],
      name: 'The Lit House',
      label: 'Knock at the Lit House (somebody’s humming)',
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['wallHearth', 1.7, 0.25, 'medals', 0.36],
        ['bookcase', 4.5, 0.2, 'pupils'],
        ['weaponRack', 6.3, 0.2, 'sticks'],
        ['wardrobe', 8, 0.2, 'coat'],
        ['rug', 4.5, 2.5],
        ['rug', 4.5, 3.6],
        ['rockingChair', 0.8, 2.2, 'chair'],
        ['bed', 8, 3.2],
        ['roundTable', 1.2, 4, 'song'],
        ['coinsS', 5.4, 0.8, 'sill'],
        ['catSleeping', 7, 4.5, null, 0.34]
      ],
      who: [['hm_h_philippa', 4.5, 2]],
      decor: [['glove', 2.75, 0.3, {}, 'glove']],
      read: {
        medals: [
          'Over the Fire',
          'Midsummer medals, thirty of them, in purple and gold. Fifteen say SARN. Fifteen say REEVE. There’s a nail for the next one.'
        ],
        glove: [
          'A Glove',
          'A man’s, purple and gold. It’s been dusted every day for fifteen years. Nothing else in here has.'
        ],
        pupils: [
          'The Register',
          'Forty names a year. She has gone through it with a pencil, very gently, and written who’s where. A few say Wrenford.'
        ],
        sticks: [
          'Sticks',
          'Ash, for practice. They’re all worn on the same side but one. That one’s left-handed.'
        ],
        coat: [
          'A College Coat',
          'Purple. It’s been let in, not out. She has pinned a sprig of this year’s rosemary to it.'
        ],
        chair: ['A Chair', 'It isn’t facing the fire. It’s facing the bridge.'],
        song: [
          'The Song, Written Out',
          '"Lark, axe, pike: he’s going to strike. Gate, wall, ice: a ward, in a trice. Thread, snow, knot: he’ll undo what you’ve got." Underneath: "NOT TO BE SEEN BY PUPILS. OR JOCELYN."'
        ],
        sill: ['On the Sill', 'A little pile of money, for the lamp oil.', { d: 15 }]
      }
    },
    deeds: {
      at: [5.6, 15.9],
      name: 'Lorimer Tuck, Property',
      label: 'Enter LORIMER TUCK, PROPERTY',
      size: [7, 4],
      wall: 'panel',
      floor: 'y',
      pieces: [
        ['bookcase', 1, 0.2, 'files'],
        ['bookcase', 2.3, 0.2],
        ['scrollPinned', 3.75, 0.05, 'view'],
        ['wardrobe', 5.8, 0.2, 'coats'],
        ['readingDesk', 3.6, 2, 'desk'],
        ['rug', 3.6, 3],
        ['strongbox', 6.2, 1.7, 'box'],
        ['pew', 0.9, 3, 'pew'],
        ['ironBox', 5.6, 3.6, 'fees']
      ],
      who: [['hm_h_tuck', 3.6, 1.15]],
      read: {
        files: ['Files', 'SOLD. SOLD. SOLD (TWICE). SOLD (ON FIRE). RETURNED, WITH A BITE OUT.'],
        view: [
          'An Artist’s Impression',
          'A row of handsome houses in the sun. The artist was asked to leave out the sky, and has.'
        ],
        coats: ['Hats', 'Eleven, brand new, still in their paper. He seems to be thinking about something.'],
        desk: [
          'A Description',
          '"Deceptively spacious. Warm. Lively neighbours. Would suit somebody with their own river."'
        ],
        box: ['The Strongbox', 'It’s painted on.'],
        pew: ['A Waiting Bench', 'There’s nobody waiting. There’s a sign: QUEUE HERE.'],
        fees: [
          'A Tin Marked FEES',
          'He keeps it by the door. He seems a man who might leave quickly.',
          { d: 22 }
        ]
      }
    },
    crew: {
      at: [2.8, 25.9],
      name: 'A House in Mourning',
      label: 'Knock at a house (a black ribbon, and a smell of pie)',
      size: [7, 4],
      wall: 'plaster',
      floor: 'l',
      pieces: [
        ['hearthPot', 1.6, 0.2],
        ['cupboard', 3.6, 0.2, 'hide'],
        ['wardrobe', 5.4, 0.2, 'wardrobe'],
        ['roundTable', 3.5, 2.3, 'plate'],
        ['bedrolls', 0.9, 2],
        ['bedrolls', 6.2, 3.6, 'floor'],
        ['crateBooks', 6.4, 1.5, 'cards', 0.34],
        ['pouch', 0.6, 3.5, 'pay']
      ],
      who: [
        ['hm_h_gabe', 2.4, 2],
        ['hm_h_cobb', 4.6, 2],
        ['hm_h_alfie', 2.7, 3.1],
        ['hm_h_tom', 4.4, 3.1]
      ],
      read: {
        plate: ['A Pie Dish', dlg('crew.plate')],
        hide: ['A Cupboard', 'There’s a cushion in it, and a candle, and a note: TOM’S TURN.'],
        wardrobe: [
          'A Wardrobe',
          'Nothing in it. It’s where they go when somebody knocks. The bottom has given way.'
        ],
        floor: ['Bedrolls', 'Three of them have been slept in. The fourth has been slept near.'],
        cards: ['A Game of Cards', 'They’ve been playing for each other’s funerals. Cobb has won all four.'],
        pay: ['A Purse', 'Four men’s pay for a week’s gleaning in Corvanthe. It’s not very heavy.', { d: 11 }]
      }
    },
    widows: {
      at: [5.6, 25.9],
      name: "Dulcie Rudge's House",
      label: 'Knock at a house (black curtains, and humming)',
      size: [7, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['hearthPot', 5.2, 0.2, 'baking'],
        ['cupboard', 3, 0.2, 'cupboard'],
        ['roundTable', 3.5, 2.4, 'jar'],
        ['rockingChair', 1.4, 2.6],
        ['rug', 3.5, 3.2],
        ['bed', 6, 3.4, 'bed'],
        ['spinningWheel', 0.8, 4.3],
        ['catTabby', 4.9, 4.4, null, 0.34]
      ],
      also: ['hm_h_gabe', 'hm_h_cobb'],
      who: [
        ['hm_h_dulcie', 2.4, 1.9],
        ['hm_h_winnie', 4.6, 1.9]
      ],
      decor: [['tumbler', 0.5, 0.35, {}, 'wall']],
      read: {
        wall: [
          'A Glass Against the Wall',
          'There are two of them, and two stools. There’s a cushion on each stool.'
        ],
        jar: [
          'The Jar',
          '"FOR THE WIDOWS OF GABE RUDGE’S CREW", it says. Someone has pencilled a small question mark after WIDOWS.'
        ],
        baking: [
          'A Pie, Cooling',
          'It’s got a D on it in pastry. It seems a funny thing to put on a pie, if nobody’s going to see it.'
        ],
        cupboard: [
          'A Cupboard',
          'Black gloves, borrowed. Black hats, borrowed. A list of who lent what, and who cried on it.'
        ],
        bed: [
          'The Bed',
          'She’s sleeping right in the middle of it, like a star. It looks like the best week of her life.'
        ]
      }
    },
    shelf: {
      at: [10.9, 25.9],
      name: "Bessie Hesketh's Kitchen",
      label: 'Knock at a house (it smells wonderful)',
      size: [8, 5],
      wall: 'stone',
      floor: 'y',
      pieces: [
        ['hearthPot', 1.5, 0.2, 'oven'],
        ['diningTable', 4.6, 1.9],
        ['pantry', 7.1, 0.2, 'pantry'],
        ['sacksGrain', 0.7, 1.9, null, 0.28],
        ['sacksGrain', 0.7, 4.4, 'flour', 0.28],
        ['roundTable', 6.6, 3.6, 'flags'],
        ['washtub', 2.8, 3.6, 'dish'],
        ['catGinger', 4.7, 3.7, 'cat', 0.34],
        ['coinsS', 6.2, 0.8, 'takings']
      ],
      who: [['hm_h_bessie', 3.1, 2.5]],
      decor: [['pies', 3.55, 0.1, { n: 7 }, 'pies']],
      read: {
        pies: ['The Top Shelf', ''],
        oven: [
          'The Oven',
          'It goes in at three in the morning, and again at four. The first lot’s for selling.'
        ],
        pantry: ['The Pantry', 'Mutton, onions, pepper, and an eel, looking at you.'],
        flour: [
          'Flour',
          'Two sacks a week more than she needs. She’s never told anybody. The miller has never asked.'
        ],
        flags: [
          'Paper Flags',
          'A saucer of them, with names on, waiting. Next to it is another saucer, of flags that aren’t needed any more. You can’t tell from looking which sort of "any more" it is.'
        ],
        dish: [
          'The Washing-up',
          'One dish, already clean. Whoever washed it did it in the dark, and missed a bit.'
        ],
        cat: [
          'A Cat',
          'It’s called Crust. It’s been asked to keep an eye on the back step. It’s been bribed.'
        ],
        takings: ['The Takings', 'It’s going back into flour. It says so on the saucer.', { d: 18 }]
      }
    },
    charms: {
      at: [13.75, 25.9],
      name: "Zenobia Pym's Workshop",
      label: 'Enter a workshop (it smells of glue)',
      size: [8, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['jarShelf', 1.4, 0.2, 'jars', 0.26],
        ['cupboard', 6.8, 0.2, 'letters'],
        ['scrollPinned', 3.9, 0.05, 'chart'],
        ['counter', 4, 2.2, 'tray', 0.26],
        ['cauldron', 1, 2, 'glue', 0.22],
        ['sacksGrain', 0.8, 4.4, 'turnips', 0.28],
        ['crystalDisplay', 7.2, 2.4, 'locked'],
        ['roundTable', 6.6, 4.2, 'skull'],
        ['pouch', 5.4, 0.8, 'glueMoney']
      ],
      who: [
        ['hm_h_zenobia', 4, 1.25],
        ['hm_h_squib', 5.6, 3.6]
      ],
      decor: [['charms', 2.9, 0.9, { n: 5 }]],
      read: {
        tray: ['The Tray', ''],
        chart: ['Squib’s Chart', ''],
        jars: ['Jars', 'GRAVE DUST (FLOUR). BAT’S BLOOD (JAM). EYE OF NEWT (JAM, WITH BITS).'],
        letters: [
          'Letters',
          '"Dear Madam, I wore your charm in Corvanthe eleven days and was not eaten once." There’s a drawer full. She’s kept every one.'
        ],
        glue: [
          'Glue',
          'Something is stuck in it. It’s the spoon. Something is stuck to the spoon. It’s another spoon.'
        ],
        turnips: ['Skulls, Unfinished', 'They’re turnips.'],
        locked: [
          'A Locked Case',
          'A dozen little clay charms on velvet. If you hold your breath you can hear them holding theirs.'
        ],
        skull: ['A Skull', '"FROM THE NECROPOLIS," says the ticket. It has a sprout.'],
        glueMoney: ['Glue Money', 'It’s stuck to the bag. You could take the bag.', { d: 13 }]
      }
    },
    chapel: {
      at: [18, 30.8],
      name: 'The Chapel of the Watcher',
      label: 'Enter the Chapel of the Watcher',
      size: [9, 7],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['altar', 4.5, 0.6, 'altar'],
        ['candles', 3, 0.7, null, 0.22],
        ['candles', 6, 0.7, null, 0.22],
        ['lectern', 6.8, 2, 'book'],
        ['bookcase', 8.2, 0.2, 'old'],
        ['rug', 4.5, 2.2],
        ['pew', 2.6, 3.3, 'front'],
        ['pew', 6.4, 3.6],
        ['pew', 2.6, 4.6],
        ['pew', 6.4, 4.8],
        ['pew', 2.6, 5.9],
        ['pew', 6.4, 6],
        ['candles', 0.8, 1.9, 'candles', 0.22],
        ['ironBox', 8.2, 4.4, 'alms']
      ],
      who: [['hm_h_simmon', 5.7, 1.7]],
      read: {
        book: ['The Book', ''],
        altar: [
          'The Niche',
          'A hooded figure, the same as the one in the square. Somebody has put a scarf on it, because of the draught.'
        ],
        old: [
          'Older Books',
          'Fifteen years of them. The spines get thicker, and then, for the last few, a little thinner. It might be Ma Cutler.'
        ],
        front: [
          'The Front Pew',
          'Worn as smooth as a spoon. All the others are thick with dust. Whoever comes here comes on their own.'
        ],
        candles: [
          'Candles',
          'One for every name without a tick. He buys them himself. It’s why he wears the hood: he sold the hat.'
        ],
        alms: [
          'The Candle Box',
          '"FOR CANDLES", it says. There’s a feeling of being looked at, by somebody who never looks away from the road.',
          { d: 17 }
        ]
      }
    }
  };

  // ── who's in ──
  const PEOPLE = {};
  const P = (id, name, title, sex, age, fig, robe, hair, o) => {
    PEOPLE['hm_h_' + id] = Object.assign(
      { name, title: title ? name + ', ' + title : name, sex, age, fig, robe, hair, hours: [[8, 21]] },
      o
    );
  };
  // the market's people, at home once it's dark (FOLK, js/explore_folk.js: `night`), in their own art
  const EVENING = [[19.25, 24]];
  const trader = (id, name, title, art, h, hours) =>
    P(id, name, title, '', '', '', '', '', {
      hours: hours || EVENING,
      h,
      src: 'sprites/folk/hm_' + art + '.png',
      faceSrc: 'portraits/small/hm_' + art + '.jpg'
    });
  trader('torvi', 'Torvi Anvilson', 'An Anvilmoot Smith', 'smith', 0.72);
  trader('grimma', 'Grimma', 'A Coldforge Factor', 'tin', 0.7);
  trader('gunnulf', 'Gunnulf', 'A Varg Furrier', 'furs', 1.12);
  trader('hrafna', 'Hrafna', 'A Varg Fishwife', 'fish', 1.05);
  trader('dunnock', 'Dunnock', 'An Ore Carter', 'carter', 1);
  trader('bessie', 'Bessie Hesketh', 'A Pie-Seller', 'pies', 1, [
    [3, 6],
    [19.25, 23]
  ]);
  const ALWAYS = [[0, 24]];
  P('tidy', 'Mrs Tidy', 'Beds by the Shift', 'f', 'middle', 'mid_woman_4', 'Ash', 'Brown', { hours: ALWAYS });
  P('lettice', 'Lettice Wick', 'Lamplighter', 'f', 'young', 'young_woman_2', 'Ochre', 'Black', {
    trim: 'Black',
    hours: [
      [6, 9],
      [15, 18]
    ],
    sleepsLate: true
  });
  P('cutler', 'Ma Cutler', '', 'f', 'old', 'old_woman_4', 'Russet', 'Silver');
  P('philippa', 'Dame Philippa Sarn', '', 'f', 'old', 'old_woman_5', 'Violet', 'White', {
    trim: 'Gold',
    hours: [[7, 25]]
  });
  P('tuck', 'Lorimer Tuck', 'Property', 'm', 'middle', 'mid_man_3', 'Rose', 'Black', { trim: 'Gold' });
  P('gabe', 'Gabe Rudge', 'Deceased', 'm', 'middle', 'mid_man_6', 'Russet', 'Brown', {
    hours: ALWAYS,
    h: 1.08
  });
  P('cobb', 'Old Cobb', 'Deceased', 'm', 'old', 'old_man_4', 'Ash', 'White', { hours: ALWAYS });
  P('alfie', 'Alfie', 'Deceased', 'm', 'young', 'young_man_2', 'Ochre', 'Blonde', { hours: ALWAYS });
  P('tom', 'Little Tom', 'Deceased', 'm', 'young', 'young_man_4', 'Forest', 'Copper', {
    hours: ALWAYS,
    h: 1.1
  });
  P('dulcie', 'Dulcie Rudge', '', 'f', 'middle', 'mid_woman_1', 'Black', 'Auburn', {
    trim: 'Black',
    hours: [[7, 23]]
  });
  P('winnie', 'Winnie Cobb', '', 'f', 'old', 'old_woman_2', 'Black', 'Silver', {
    trim: 'Black',
    hours: [[7, 23]],
    h: 0.9
  });
  P('zenobia', 'Zenobia Pym', 'Charms', 'f', 'middle', 'mid_woman_8', 'Teal', 'Black', { trim: 'Copper' });
  P('squib', 'Squib', '', 'f', 'young', 'young_woman_1', 'Ochre', 'Copper', { h: 0.72 });
  P('simmon', 'Brother Simmon', '', 'm', 'old', 'old_man_5', 'Ash', 'White', {
    trim: 'Black',
    hours: [[5, 24]],
    h: 0.92
  });
  // the man on the bridge: only ever seen there, and only just
  P('reeve', 'Jocelyn Reeve', '', 'm', 'middle', 'mid_man_1', 'Violet', 'Blonde', { ghost: true, hours: [] });
  const CREW = ['gabe', 'cobb', 'alfie', 'tom'].map(r => 'hm_h_' + r);

  // ── what every town's houses share (js/town_houses.js) ──
  const H_ = TownHouses.make({
    town: TOWN,
    tag: 'hmh:',
    quest: 'hmh',
    HOUSES,
    PEOPLE,
    fronts: /^(house\d|chapel|forge)/,
    elem: 'water',
    standIn: STAND_IN,
    guard: 'The Market Reeve',
    minds: r => !CREW.includes(r), // they can hardly call out
    shame: api => api.toast(dlg('fine.talk')),
    marks,
    words: {
      asleep: () => dlg('home.asleep'),
      nobody: id =>
        id === 'shelf' ? dlg('shelf.nobody') : id === 'north' ? dlg('north.nobody') : dlg('home.nobody'),
      take: () => dlg('home.take'),
      leaveIt: () => dlg('home.leave-it'),
      took: v => dlg('home.took', { what: v.what }),
      caught: v => dlg('caught.caught', { who: v.who }),
      caughtAsleep: v => dlg('caught.caught-asleep', { who: v.who }),
      caughtStreet: v => dlg('caught.caught-street', { who: v.who }),
      sorry: () => dlg('caught.sorry'),
      sorrySaid: v => dlg('caught.sorry-said', { who: v.who }),
      pay: v => dlg('caught.pay', { price: v.price }),
      paid: v => dlg('caught.paid', { who: v.who }),
      keep: () => dlg('caught.keep'),
      kept: () => dlg('caught.kept'),
      thessaly: () => dlg('caught.thessaly'),
      thessalyWins: v => dlg('caught.thessaly-wins', { who: v.who }),
      thessalyLoses: v => dlg('caught.thessaly-loses', { who: v.who }),
      barred: v => dlg('caught.barred', { who: v.who }),
      out: () => dlg('caught.out'),
      fine: v => dlg('fine.fine', { n: v.n, price: v.price }),
      finePay: v => dlg('fine.pay', { price: v.price }),
      finePaid: () => dlg('fine.paid'),
      fineDeny: () => dlg('fine.deny'),
      fineDenied: () => dlg('fine.denied')
    }
  });
  const { Q, houseOf, rebuild } = H_;
  const knows = role => role in PEOPLE;
  const today = api => Math.floor(api.elapsed() / DAY);
  const pick = L => L[Math.floor(Math.random() * L.length)];
  const kind = api => (api.approve('house_kind'), api.compXp(15));
  const cards = api => api.kid() && window.Cards && Cards.give(api);
  // a prize once a day: money, or a pack of cards for a little explorer. False if today's is already had
  function daily(api, q, id, pay) {
    q.day = q.day || {};
    if (q.day[id] === today(api)) return false;
    q.day[id] = today(api);
    if (api.kid()) cards(api);
    else api.addMoney(pay);
    return true;
  }
  const later = (api, d) => d != null && today(api) > d;

  // the two who share a bed are both there the day after you've asked them, whatever the clock says
  const met = (q, api) => q.beds === 'met' || (q.beds === 'asked' && later(api, q.bedsDay));
  const crewDue = (q, api) => q.crew === 'ready' && later(api, q.crewDay);
  function absent(n, api) {
    const id = houseOf(api),
      q = Q(api);
    if (id === 'beds' && q.beds === 'asked' && met(q, api) && n.role !== 'hm_h_tidy') return false;
    return H_.whereIs(n.role, api) !== 'in';
  }
  function marks(id, L, q, api) {
    const move = (role, x, y) => (L.who = L.who.map(w => (w[0] === 'hm_h_' + role ? [w[0], x, y] : w)));
    if (id === 'beds' && met(q, api)) {
      move('lettice', 1.7, 2.1);
      move('dunnock', 2.45, 2.1);
    }
    if (id === 'crew' && (q.crew === 'done' || crewDue(q, api))) L.who = L.who.slice(1);
    if (id === 'widows' && (q.crew === 'done' || crewDue(q, api))) {
      L.who.push(['hm_h_gabe', 3.4, 3.6]);
      L.decor.push(['shelfUp', 0.8, 0.1, {}, 'shelfUp']);
      L.read = Object.assign({}, L.read, { shelfUp: ['A Shelf', ''] });
    }
    if (id === 'shelf') {
      // one with your name on it, while you're in the Book
      if (q.book) L.decor = [['pies', 3.55, 0.1, { n: 8, last: true }, 'pies']];
    }
    if (id === 'lit' && q.duel) L.decor = L.decor.filter(d => d[0] !== 'glove' || q.duel === 'story');
  }

  // ── coming and going ──
  const OUTER =
    /^(cindergate|heights|spirewatch|collegium|drowned_quarter|quarry_ward|frostmarket|gloamside)$/;
  function onMap(api) {
    const q = Q(api),
      id = api.mapId(),
      home = houseOf(api);
    if (q.book === 'in' && (OUTER.test(id) || (api.room() || {}).city)) {
      q.book = 'out'; // he can tick you off, once you're back to tell him
      api.save();
    }
    if (H_.arrive(api)) return;
    if (id === TOWN && q.duel === 'glove') {
      H_.paint('hm_h_reeve').catch(() => {});
      if (!api.kid()) api.showWay({ x: BRIDGE.west, y: BRIDGE.y, label: 'The Banner Bridge' });
    }
    // a story waiting for you to walk in on it, once the way in has settled
    const scene =
      home === 'widows' && crewDue(q, api)
        ? () => theReturn(api, q)
        : home === 'beds' && q.beds === 'asked' && met(q, api)
          ? () => theyMeet(api, q)
          : null;
    if (scene && !api.kid()) whenCalm(api, scene);
  }
  // … not over the top of anything else, and not if you've left
  function whenCalm(api, fn, tries = 40) {
    const at = api.mapId();
    setTimeout(() => {
      if (api.mapId() !== at || !tries) return;
      if (api.calm()) fn();
      else whenCalm(api, fn, tries - 1);
    }, 500);
  }

  // ── talking ──
  const bye = () => ({ label: dlg('home.bye') });
  function talk(n, api) {
    const r = n.role,
      q = Q(api),
      say = (t, ch) => api.dialog(H_.title(r), t, ch || []),
      new_ = !q.met[r],
      // a list's lines in turn
      next = L => L[(q.said = (q.said || 0) + 1) % L.length];
    if (r === 'hm_h_torvi') {
      // his talk is his own, stall or no stall (Durin's letter starts there)
      ExploreFolk.talk({ role: 'hm_smith', x: n.x, y: n.y }, api);
      return true;
    }
    ({
      hm_h_grimma: () => say(dlg('north.grimma')),
      hm_h_hrafna: () => say(dlg('north.hrafna')),
      hm_h_gunnulf: () => say(dlg('north.gunnulf')),
      hm_h_tidy: () => tidy(q, say, new_, api),
      hm_h_lettice: () => lettice(api, q, say, new_),
      hm_h_dunnock: () => dunnock(api, q, say, new_),
      hm_h_cutler: () =>
        say(new_ ? dlg('school.first') : dlg('school.again'), [
          { label: dlg('school.try'), fn: () => creep(api, q) },
          { label: dlg('school.ask-advice'), fn: () => say(next(dlg.list('school.advice'))) },
          ...[api.dressingChoice()].filter(Boolean),
          { label: dlg('school.not-now') }
        ]),
      hm_h_philippa: () => philippa(api, q, say, new_),
      hm_h_tuck: () => tuck(api, q, say),
      hm_h_dulcie: () => dulcie(api, q, say, new_),
      hm_h_winnie: () => dulcie(api, q, say, new_),
      hm_h_gabe: () => (q.crew === 'done' ? say(dlg('widows.gabe-after')) : crew(api, q)),
      hm_h_cobb: () => crew(api, q),
      hm_h_alfie: () => crew(api, q),
      hm_h_tom: () => crew(api, q),
      hm_h_bessie: () => bessie(api, q, say, new_),
      hm_h_zenobia: () =>
        say(new_ ? dlg('charms.first') : dlg('charms.again'), [
          { label: dlg('charms.look-tray'), fn: () => tray(api, q) },
          { label: dlg('charms.ask-how'), fn: () => say(dlg('charms.how')) },
          { label: dlg('charms.not-now') }
        ]),
      hm_h_squib: () => say(next(dlg.list('charms.squib'))),
      hm_h_simmon: () => simmon(api, q, say, new_)
    })[r]();
    q.met[r] = true;
    api.save();
    return true;
  }

  // ── Brother Simmon's Book: q.book = undefined | 'in' (signed) | 'out' (you've been in Corvanthe since) ──
  function simmon(api, q, say, new_) {
    if (q.book === 'out') return backAgain(api, q, say);
    say(q.book === 'in' ? dlg('chapel.signed-waiting') : new_ ? dlg('chapel.first') : dlg('chapel.again'), [
      ...(q.book ? [] : [signIt(api, q, say, dlg('chapel.sign'))]),
      ...(q.crew === 'done' ? [] : [{ label: dlg('chapel.ask-crew'), fn: () => say(dlg('chapel.crew')) }]),
      { label: dlg('chapel.ask-watcher'), fn: () => say(dlg('chapel.watcher')) },
      { label: dlg('chapel.not-today') }
    ]);
  }
  const signIt = (api, q, say, label) => ({
    label,
    fn: () => {
      q.book = 'in';
      api.save();
      api.toast(dlg('chapel.signed'));
      say(dlg('chapel.signs'));
    }
  });
  function backAgain(api, q, say) {
    q.book = null;
    q.back = (q.back || 0) + 1;
    q.pieDue = true;
    if (q.back === 1 && !api.kid()) {
      api.addPotions(1);
      kind(api);
    } else if (!api.kid()) api.addMoney(PAY.tick);
    cards(api);
    api.toast(dlg('chapel.ticked'));
    api.save();
    say(
      api.kid()
        ? dlg('chapel.kid-back')
        : q.back === 1
          ? dlg('chapel.back-first')
          : dlg('chapel.back-again', { n: String(q.back) })
    );
  }
  const theBook = (api, q) =>
    q.book
      ? dlg('book.page-you')
      : q.back
        ? dlg('book.page-ticked', { ticks: q.back === 1 ? 'one tick' : q.back + ' ticks' })
        : dlg('book.page');

  // ── the crew: q.crew = undefined | 'found' | 'ready' (coming back from the dead tomorrow) | 'done' ──
  // q.known: their wives have told you they know; q.right: how many of the three answers you taught them were so
  function crew(api, q) {
    const say = (t, ch) => api.dialog(q.crew ? 'Gabe Rudge' : 'Nobody', t, ch || []);
    if (q.crew === 'done') return api.dialog('Old Cobb', dlg('crew.after-quiet'));
    if (q.crew === 'ready') return say(dlg('crew.rehearsing'));
    const ask = () =>
      say(dlg('crew.how-much'), [
        { label: dlg('crew.why-not-go-home'), fn: () => say(dlg('crew.go-home'), offers()) },
        ...offers()
      ]);
    const offers = () => [
      { label: dlg('crew.help'), fn: () => lessons(api, q, say) },
      ...(q.known ? [{ label: dlg('crew.tell-you-wives'), fn: () => tellThem(api, q, say) }] : []),
      { label: dlg('crew.leave-them') }
    ];
    if (q.crew) return ask();
    say(dlg('crew.nobody-here'), [
      {
        label: dlg('crew.nobody-hello'),
        fn: () => {
          q.crew = 'found';
          api.save();
          api.dialog('Gabe Rudge', dlg('crew.who-we-are'), [
            { label: '▸', fn: ask } // he gets to the money in his own time
          ]);
        }
      },
      { label: dlg('crew.nobody-leave') }
    ]);
  }
  // what's really in there (Cindergate): the right answers are true
  function lessons(api, q, say) {
    let right = 0;
    const QS = [
      [
        dlg('crew.lesson-gate'),
        [[dlg('crew.gate-snow')], [dlg('crew.gate-ash'), true], [dlg('crew.gate-sea')]]
      ],
      [
        dlg('crew.lesson-echo'),
        [[dlg('crew.echo-blood')], [dlg('crew.echo-sorry')], [dlg('crew.echo-spill'), true]]
      ],
      [
        dlg('crew.lesson-river'),
        [[dlg('crew.river-boils'), true], [dlg('crew.river-stops')], [dlg('crew.river-up')]]
      ]
    ];
    const ask = i => {
      if (i === QS.length) {
        q.crew = 'ready';
        q.right = right;
        q.crewDay = today(api);
        api.save();
        api.toast(dlg('crew.ready'));
        return say(dlg('crew.lessons-over'));
      }
      say(
        (i ? '' : dlg('crew.lessons') + '\n\n') + QS[i][0],
        QS[i][1].map(([label, ok]) => ({
          label,
          fn: () => {
            if (ok) right++;
            ask(i + 1);
          }
        }))
      );
    };
    ask(0);
  }
  function tellThem(api, q, say) {
    q.crew = 'done';
    q.how = 'told';
    api.addMoney(PAY.told);
    kind(api);
    api.save();
    api.toast(dlg('crew.told-toast'));
    say(dlg('crew.told'));
  }
  function theReturn(api, q) {
    const good = q.right >= 2;
    q.crew = 'done';
    q.how = good ? 'heroes' : 'bird';
    api.addMoney(PAY.crew);
    kind(api);
    api.save();
    api.dialog('The Return of Gabe Rudge', good ? dlg('widows.return-good') : dlg('widows.return-bad'));
    api.toast(dlg('widows.return-toast', { prize: Money.say(PAY.crew) }));
  }
  function dulcie(api, q, say, new_) {
    const both = 'Dulcie Rudge and Winnie Cobb',
      two = (t, ch) => api.dialog(both, t, ch || []);
    if (q.crew === 'done') return say(dlg('widows.after'));
    if (q.crew === 'ready') return two(dlg('widows.waiting'));
    two((new_ && !q.wives ? dlg('widows.first') + '\n\n' : '') + dlg('widows.first-two'), [
      {
        label: dlg('widows.give'),
        disabled: api.purse() < PRICE.give,
        fn: () => {
          api.addMoney(-PRICE.give);
          api.save();
          two(dlg('widows.gave'));
        }
      },
      ...(q.crew
        ? [
            {
              label: dlg('widows.about-husband'),
              fn: () => {
                q.known = true;
                api.save();
                const more = () => [
                  { label: dlg('widows.what-money'), fn: () => two(dlg('widows.money'), more()) },
                  { label: dlg('widows.tell-them'), fn: () => two(dlg('widows.dont-you')) },
                  { label: dlg('widows.say-nothing') }
                ];
                two(dlg('widows.they-know'), more());
              }
            }
          ]
        : [{ label: dlg('widows.sorry-loss'), fn: () => two(dlg('widows.sorry-for')) }]),
      bye()
    ]);
    q.wives = true;
  }

  // ── Bessie's top shelf: q.pieDue is the one with your name on, once you've come out ──
  function fed(api, share) {
    const n = Math.max(1, Math.round(api.maxHp() * share));
    api.heal(n);
    return String(n);
  }
  function bessie(api, q, say, new_) {
    const fat = !q.crew && {
      label: dlg('shelf.ask-four'),
      fn: () => say(dlg('shelf.four') + '\n\n' + dlg('shelf.which-house'))
    };
    if (q.pieDue)
      return say(dlg('shelf.yours'), [
        {
          label: dlg('shelf.eat-yours'),
          fn: () => {
            q.pieDue = false;
            api.toast(dlg('shelf.ate-yours', { hp: fed(api, FED.yours) }));
            api.save();
          }
        }
      ]);
    say(q.book ? dlg('shelf.again-you') : new_ ? dlg('shelf.first') : dlg('shelf.again'), [
      {
        label: dlg('shelf.eat'),
        fn: () => {
          if (q.ate === today(api)) return say(dlg('shelf.had-one'));
          q.ate = today(api);
          api.toast(dlg('shelf.ate', { hp: fed(api, FED.pie) }));
          api.save();
        }
      },
      ...(fat ? [fat] : []),
      bye()
    ]);
  }

  // ── the song: every line says what's coming; answer it ──
  const BEATS = { ward: 'strike', unbind: 'ward', strike: 'unbind' }; // each beats …
  const LINES = {
    strike: dlg.list('lit.strike-lines'),
    ward: dlg.list('lit.ward-lines'),
    unbind: dlg.list('lit.unbind-lines')
  };
  const WHAT = { strike: dlg('lit.a-strike'), ward: dlg('lit.a-ward'), unbind: dlg('lit.an-unbinding') };
  const answers = fn => [
    { label: '⚔ ' + dlg('lit.strike'), fn: () => fn('strike') },
    { label: '🛡 ' + dlg('lit.ward'), fn: () => fn('ward') },
    { label: '✦ ' + dlg('lit.unbind'), fn: () => fn('unbind') }
  ];
  // four lines: one of each and one more, no line twice, in any order
  function verse() {
    const kinds = Object.keys(LINES),
      ks = kinds.concat(pick(kinds)).sort(() => Math.random() - 0.5),
      left = {};
    for (const k of kinds) left[k] = LINES[k].slice().sort(() => Math.random() - 0.5);
    return ks.map(k => ({ k, line: left[k].pop() }));
  }
  function fence(api, q) {
    const say = (t, ch) => api.dialog('Dame Philippa Sarn', t, ch || []),
      kid = api.kid(),
      sung = kid || api.diff() === 'easy'; // sung again at each pass: no need to remember it
    if (!kid && q.fenced === today(api)) return say(dlg('lit.tomorrow'));
    q.fenced = today(api);
    api.save();
    const V = verse(),
      nth = [dlg('lit.first-line'), dlg('lit.second-line'), dlg('lit.third-line'), dlg('lit.fourth-line')];
    let hits = 0;
    const pass = (i, said) => {
      if (i === 4) return over(said);
      say(
        (said ? said + '\n\n' : '') +
          (sung ? dlg('lit.pass-sung', { Nth: nth[i], line: V[i].line }) : dlg('lit.pass', { Nth: nth[i] })),
        answers(a => {
          const h = V[i].k,
            what = WHAT[h];
          if (BEATS[a] === h) {
            hits++;
            pass(i + 1, dlg('lit.you-hit', { what }));
          } else pass(i + 1, a === h ? dlg('lit.you-draw', { what }) : dlg('lit.you-miss', { what }));
        })
      );
    };
    const over = said => {
      const n = ['None', 'One', 'Two', 'Three', 'Four'][hits],
        won = hits >= 3;
      if (kid) {
        if (won) daily(api, q, 'song', 0);
        api.save();
        return say(said + '\n\n' + (won ? dlg('lit.kid-won', { n }) : dlg('lit.kid-lost', { n })));
      }
      if (!won) return say(said + '\n\n' + dlg('lit.lost', { n }));
      const first = !q.sung,
        pay = first ? PAY.songFirst : PAY.song;
      q.sung = true;
      api.addMoney(pay);
      api.toast(dlg('lit.prize', { prize: Money.say(pay) }));
      if (first) q.duel = 'story';
      api.save();
      say(
        said + '\n\n' + dlg('lit.won', { n }),
        q.duel === 'story' ? [{ label: '▸', fn: () => theGlove(api, q, say) }] : []
      );
    };
    if (sung) return pass(0, '');
    say(dlg('lit.verse', { a: V[0].line, b: V[1].line, c: V[2].line, d: V[3].line }), [
      { label: '▸', fn: () => pass(0, '') }
    ]);
  }
  // q.duel = undefined | 'story' (she's offered) | 'glove' | 'won' / 'lost' (fought; she's to be told) | 'done'
  function theGlove(api, q, say) {
    say(dlg('lit.story'), [
      {
        label: dlg('lit.take-glove'),
        fn: () => {
          q.duel = 'glove';
          api.toast(dlg('lit.glove-got'));
          api.save();
          Promise.resolve(rebuild(api)).then(() => say(dlg('lit.glove-tip')));
        }
      },
      { label: dlg('lit.leave-glove') }
    ]);
  }
  function philippa(api, q, say, new_) {
    if (q.duel === 'won' || q.duel === 'lost') {
      const won = q.duel === 'won';
      q.duel = 'done';
      api.addMoney(PAY.purse);
      kind(api);
      api.toast(dlg('bridge.purse'));
      api.save();
      return say(won ? dlg('bridge.tell-won') : dlg('bridge.tell-lost'));
    }
    if (q.duel === 'story') return theGlove(api, q, say);
    say(
      q.duel === 'glove'
        ? dlg('lit.glove-wait')
        : q.duel === 'done'
          ? dlg('bridge.after')
          : new_
            ? dlg('lit.first')
            : dlg('lit.again'),
      [
        { label: dlg('lit.fence'), fn: () => fence(api, q) },
        { label: dlg('lit.ask-rules'), fn: () => say(dlg('lit.rules')) },
        ...(q.duel ? [] : [{ label: dlg('lit.ask-college'), fn: () => say(dlg('lit.college')) }]),
        { label: dlg('lit.not-now') }
      ]
    );
  }
  // the Banner Bridge: the middle of the main street, over the river (tools/mapgen/hollowmere.js, columns 28–30)
  const BRIDGE = { west: 27.2 * T, mid: 29.5 * T, east: 32.4 * T, y: 17 * T };
  function bridge(api, q) {
    if (!api.night()) return api.toast(dlg('bridge.by-day'));
    api.dialog('The Banner Bridge', dlg('bridge.glove'), [
      { label: dlg('bridge.lay-it'), fn: () => lastPass(api, q) },
      { label: dlg('bridge.not-yet') }
    ]);
  }
  const play = (api, steps) =>
    window.ExploreCutscene ? ExploreCutscene.play(api, steps) : Promise.resolve(false);
  async function lastPass(api, q) {
    const { mid, east, y } = BRIDGE,
      line = pick(Object.values(LINES).flat()),
      h = Object.keys(LINES).find(k => LINES[k].includes(line)),
      him = { h: 64, face: -1, over: true, glow: '#9fd4ff' },
      blue = '#9fd4ff';
    await H_.paint('hm_h_reeve').catch(() => {});
    him.src = H_.sprite('hm_h_reeve'); // once he's painted
    api.walkTo(BRIDGE.west + 0.5 * T, y + 14);
    await play(api, [
      ['bars', true],
      ['cam', mid, y - 30, 1.35, 1.6],
      ['title', dlg('bridge.title'), dlg('bridge.title-sub'), 2.4],
      ['actor', 'reeve', Object.assign({ x: east, y: y + 14, alpha: 0 }, him)],
      ['afade', 'reeve', 0.85, 1.6, true],
      ['move', 'reeve', mid + 0.6 * T, y + 14, 4.2, true],
      ['fx', 'glow', { x: east - 0.6 * T, y: y - 20, r: 70, col: blue, dur: 4, a: 0.45 }],
      ['say', '', dlg('bridge.a-light')],
      ['fx', 'glow', { x: mid + 0.6 * T, y: y - 20, r: 90, col: blue, dur: 5, a: 0.5 }],
      ['say', '', dlg('bridge.stops')]
    ]);
    const after = async won => {
      q.duel = won ? 'won' : 'lost';
      api.save();
      await play(api, [
        ['bars', true],
        ['cam', mid, y - 30, 1.35, 0.4, true],
        ['actor', 'reeve', Object.assign({ x: mid + 0.6 * T, y: y + 14, alpha: 0.85 }, him)],
        ['flash', 0.5, blue],
        ['fx', 'burst', { x: won ? mid + 0.6 * T : BRIDGE.west + 0.5 * T, y: y - 24, col: blue, n: 40 }],
        ['fx', 'ring', { x: mid, y, col: blue }],
        ['say', '', won ? dlg('bridge.won') : dlg('bridge.lost')],
        // midsummer, for as long as it takes to cheer: the college's purple and gold in the air
        ['fx', 'aurora', { cols: ['#b48aff', '#ffd36a'], a: 0.4, dur: 8 }],
        ['fx', 'glow', { x: mid, y: y - 40, r: 190, col: '#ffd36a', dur: 8, a: 0.4 }],
        ['say', '', dlg('bridge.cheering')],
        ['say', '', dlg('bridge.laughs')],
        ['actor', 'reeve', { face: -1 }],
        ['say', '', dlg('bridge.bows')],
        ['actor', 'reeve', { face: 1 }],
        ['move', 'reeve', east + T, y + 14, 3.2, true],
        ['wait', 1.4],
        ['afade', 'reeve', 0, 1.8]
      ]);
      api.toast(dlg('bridge.gone'));
      const p = api.doorPos('h_lit');
      if (p) api.showWay({ x: p.x, y: p.y, label: 'The Lit House' });
    };
    // (walk off without answering, and he'll be there another night)
    api.dialog(
      'Jocelyn Reeve',
      dlg('bridge.sings', { line }),
      answers(a => after(BEATS[a] === h))
    );
  }

  // ── the bed by the wall: q.beds = undefined | 'asked' (both, on q.bedsDay) | 'met' ──
  function tidy(q, say, new_, api) {
    say(q.beds === 'met' ? dlg('beds.tidy-met') : new_ ? dlg('beds.first') : dlg('beds.again'), [
      ...(q.beds
        ? []
        : [
            {
              label: dlg('beds.ask-bed'),
              fn: () => {
                q.bedAsk = true;
                api.save();
                say(dlg('beds.bed-by-wall'));
              }
            }
          ]),
      { label: dlg('beds.sleeps'), fn: () => say(dlg('beds.forty-days')) },
      bye()
    ]);
  }
  function askThem(api, q, who, say, text) {
    q[who] = true;
    q.bedAsk = true;
    if (q.askL && q.askD) {
      q.beds = 'asked';
      q.bedsDay = today(api);
      api.toast(dlg('beds.both-asked'));
    } else api.toast(dlg('beds.one-asked'));
    api.save();
    say(text);
  }
  // q.lamps = undefined | 'letter' (for the Lamplighter of Gloamside) | 'cloth' (his answer) | 'done'
  function lettice(api, q, say, new_) {
    if (q.lamps === 'cloth') {
      q.lamps = 'done';
      api.addMoney(PAY.lettice);
      kind(api);
      api.save();
      return say(dlg('beds.from-him'));
    }
    const lamps = () =>
      say(dlg('beds.lamps'), [
        ...(q.lampMan && !q.lamps
          ? [
              {
                label: dlg('beds.met-him'),
                fn: () => {
                  q.lamps = 'letter';
                  api.toast(dlg('beds.note-got'));
                  api.save();
                  say(dlg('beds.who-he-is'));
                }
              }
            ]
          : []),
        bye()
      ]);
    say(
      q.beds === 'met'
        ? dlg('beds.lettice-after')
        : q.lamps === 'letter'
          ? dlg('beds.lettice-waiting')
          : new_
            ? dlg('beds.lettice-first')
            : dlg('beds.lettice-again'),
      [
        ...(q.beds
          ? []
          : [
              {
                label: dlg('beds.ask-dunnock'),
                fn: () =>
                  say(dlg('beds.about-dunnock'), [
                    ...(q.askL
                      ? []
                      : [
                          {
                            label: dlg('beds.lettice-early'),
                            fn: () => askThem(api, q, 'askL', say, dlg('beds.lettice-will'))
                          }
                        ]),
                    bye()
                  ])
              }
            ]),
        ...(q.lamps ? [] : [{ label: dlg('beds.ask-lamps'), fn: lamps }]),
        bye()
      ]
    );
  }
  function dunnock(api, q, say, new_) {
    say(
      q.beds === 'met'
        ? dlg('beds.dunnock-after')
        : new_
          ? dlg('beds.dunnock-first')
          : dlg('beds.dunnock-again'),
      [
        ...(q.beds
          ? []
          : [
              {
                label: dlg('beds.ask-lettice'),
                fn: () =>
                  say(dlg('beds.about-lettice'), [
                    ...(q.askD
                      ? []
                      : [
                          {
                            label: dlg('beds.dunnock-late'),
                            fn: () => askThem(api, q, 'askD', say, dlg('beds.dunnock-will'))
                          }
                        ]),
                    bye()
                  ])
              }
            ]),
        bye()
      ]
    );
  }
  function theyMeet(api, q) {
    api.dialog('The Bed by the Wall', dlg('beds.they-met'));
    q.beds = 'met';
    api.addMoney(PAY.beds);
    kind(api);
    api.toast(dlg('beds.met-toast'));
    api.save();
  }
  const pillow = q =>
    q.beds === 'met' ? dlg('beds.pillow-after') : dlg('beds.pillow-one') + '\n\n' + dlg('beds.pillow-two');
  // his letter, among the Lamplighter's own choices (js/explore.js); asking him about the lanterns is lampsAsked
  function extra(role, api) {
    const q = Q(api);
    if (role !== 'lamplighter' || q.lamps !== 'letter') return [];
    return [
      {
        label: '★ ' + dlg('lamplighter.give-letter'),
        fn: () => {
          q.lamps = 'cloth';
          api.toast(dlg('lamplighter.cloth'));
          api.save();
          api.dialog('The Lamplighter', dlg('lamplighter.reads-it'));
        }
      }
    ];
  }
  const lampsAsked = api => {
    Q(api).lampMan = true;
    api.save();
  };

  // ── a house in Corvanthe: q.deed = {n: rents so far, at: when the last came (or it was bought)} ──
  const rentDue = (q, api) => q.deed && q.deed.n < RENT.times && api.elapsed() >= q.deed.at + RENT.every;
  function tuck(api, q, say) {
    const L = dlg.list('deeds.letters');
    if (rentDue(q, api)) {
      const n = q.deed.n;
      return say(n ? dlg('deeds.rent-again') : dlg('deeds.rent-first'), [
        {
          label: dlg('deeds.open-it'),
          fn: () => {
            const pay = n === RENT.times - 1 ? 3 : 1;
            q.deed = { n: n + 1, at: api.elapsed() };
            api.addSpill(RENT.elem, pay);
            api.toast(dlg('deeds.rent', { n: String(pay), spill: api.spillNames()[RENT.elem][0] }));
            api.save();
            api.dialog('From Your Tenant', L[n]);
          }
        }
      ]);
    }
    if (q.deed) return say(q.deed.n >= RENT.times ? dlg('deeds.tuck-after') : dlg('deeds.no-rent'));
    const offer = () => [
      { label: dlg('deeds.where'), fn: () => say(dlg('deeds.its-where'), offer()) },
      { label: dlg('deeds.catch'), fn: () => say(dlg('deeds.its-catch'), offer()) },
      {
        label: dlg('deeds.buy', { price: Money.short(PRICE.deed) }),
        disabled: api.purse() < PRICE.deed,
        fn: () => {
          api.addMoney(-PRICE.deed);
          q.deed = { n: 0, at: api.elapsed() };
          api.toast(dlg('deeds.deed'));
          api.save();
          say(dlg('deeds.bought'));
        }
      },
      { label: dlg('deeds.no-house') }
    ];
    say(dlg('deeds.first'), offer());
  }

  // ── Barnaby: six paces in eight goes. He looks round mostly when he's stopped humming ──
  const CREEP = { paces: 6, goes: 8, quiet: 0.35, hum: { creep: 0.03, run: 0.25, freeze: 0.03 }, stop: 0.75 };
  function creep(api, q, rnd = Math.random) {
    const kid = api.kid(),
      say = (t, ch) => api.dialog('Barnaby', t, ch || []),
      again = [{ label: dlg('school.again-go'), fn: () => creep(api, q) }, { label: dlg('school.not-now') }];
    let left = CREEP.paces,
      goes = CREEP.goes;
    const turn = (lead, noisy) => {
      const start = !lead;
      // a creaking board makes him think
      const quiet = rnd() < (noisy ? 0.75 : CREEP.quiet),
        n = left + (left === 1 ? ' pace' : ' paces');
      lead = lead && lead + ' ';
      say(
        (start ? (kid ? dlg('school.kid-rules') : dlg('school.rules')) + '\n\n' : '') +
          (quiet ? dlg('school.quiet', { lead, n }) : dlg('school.hum', { lead, n })),
        [
          { label: dlg('school.creep'), fn: () => go('creep', quiet) },
          ...(kid ? [] : [{ label: dlg('school.run'), fn: () => go('run', quiet) }]),
          { label: dlg('school.freeze'), fn: () => go('freeze', quiet) }
        ]
      );
    };
    const go = (how, quiet) => {
      const looks = kid ? quiet : rnd() < (quiet ? CREEP.stop : CREEP.hum[how]);
      goes--;
      if (looks && how !== 'freeze') return say(kid ? dlg('school.kid-caught') : dlg('school.caught'), again);
      left -= { creep: 1, run: 2, freeze: 0 }[how];
      if (left <= 0) return won();
      if (!goes && !kid) return say(dlg('school.too-long'), again);
      turn(
        looks
          ? dlg('school.looked')
          : { creep: dlg('school.crept'), run: dlg('school.ran'), freeze: dlg('school.froze') }[how],
        how === 'run'
      );
    };
    const won = () => {
      const d = (api.room().decor || []).find(d => d.type === 'sheet');
      if (d) d.n.jump = performance.now();
      if (daily(api, q, 'school', PAY.school) && !kid) api.toast(dlg('school.prize'));
      api.save();
      say(kid ? dlg('school.kid-won') : dlg('school.won'), again);
    };
    turn('', false);
  }

  // ── the tray: one charm is a word of power (the same words the primers teach), three only look like it ──
  const SIGN = [
    'Bolt',
    'Peak',
    'Well',
    'Fork',
    'Arch',
    'Knot',
    'Moon',
    'Star',
    'Wheel',
    'Seal',
    'Eye',
    'Spindle'
  ];
  const wordOf = (api, w) => w.map(i => api.glyphs[i]).join(' ');
  function makeTray(sets, rnd = Math.random) {
    const els = Object.keys(sets).filter(e => e !== 'dispel'),
      real = new Set(Object.values(sets).map(w => w.join())),
      any = L => L[Math.floor(rnd() * L.length)],
      el = any(els),
      out = [{ el, w: sets[el].slice() }];
    while (out.length < 4) {
      const w = sets[any(els)].slice(),
        i = Math.floor(rnd() * 4);
      if (rnd() < 0.5) {
        const j = (i + 1 + Math.floor(rnd() * 3)) % 4; // two signs the wrong way round
        [w[i], w[j]] = [w[j], w[i]];
      } else w[i] = Math.floor(rnd() * 12); // one sign wrong
      if (new Set(w).size < 4 || real.has(w.join()) || out.some(o => o.w.join() === w.join())) continue;
      out.push({ w });
    }
    return out.sort(() => rnd() - 0.5);
  }
  const chart = api =>
    dlg('charms.chart', { key: SIGN.map((s, i) => api.glyphs[i] + '\u2009' + s).join(', ') });
  function tray(api, q) {
    const say = (t, ch) => api.dialog('Zenobia Pym', t, ch || []);
    if ((q.day || {}).charm === today(api)) return say(dlg('charms.tomorrow'));
    if (!q.tray) {
      q.tray = makeTray(api.glyphSets);
      api.save();
    }
    say(dlg('charms.tray'), [
      ...q.tray.map(c => ({
        label: dlg('charms.pick', { word: wordOf(api, c.w) }),
        fn: () => {
          const first = !q.charmed,
            pay = first ? PAY.charmFirst : PAY.charm;
          daily(api, q, 'charm', c.el ? pay : 0);
          q.tray = null;
          if (c.el) {
            q.charmed = true;
            api.toast(dlg('charms.prize', { prize: Money.say(pay) }));
          }
          api.save();
          say(c.el ? dlg('charms.right', { elem: c.el }) : dlg('charms.wrong'));
        }
      })),
      {
        label: dlg('charms.look-chart'),
        fn: () =>
          api.dialog(HOUSES.charms.read.chart[0], chart(api), [
            { label: dlg('charms.look-tray'), fn: () => tray(api, q) }
          ])
      }
    ]);
  }
  // … and for a little explorer: which one has the Moon on it?
  function kidTray(api, q, n = 0) {
    const say = (t, ch) => api.dialog('Squib', t, ch || []),
      ASK = [
        [6, dlg('charms.signs-moon')],
        [7, dlg('charms.signs-star')],
        [3, dlg('charms.signs-fork')],
        [5, dlg('charms.signs-knot')]
      ];
    if (n === ASK.length) {
      daily(api, q, 'charm', 0);
      api.save();
      return say(dlg('charms.kid-done'));
    }
    const [g, sign] = ASK[n],
      others = [0, 1, 4, 9, 10].sort(() => Math.random() - 0.5).slice(0, 3),
      ask = pre =>
        say(
          (pre ? pre + '\n\n' : '') + dlg('charms.kid-which', { sign }),
          others
            .concat(g)
            .sort(() => Math.random() - 0.5)
            .map(i => ({
              label: api.glyphs[i],
              fn: () => (i === g ? kidTray(api, q, n + 1) : ask(dlg('charms.kid-wrong')))
            }))
        );
    ask(n ? dlg('charms.kid-right') : '');
  }

  // ── the pot: q.pot = 'good' once ale and eel have met ──
  const POT = {
    ale: dlg('north.ale'),
    salt: dlg('north.salt'),
    eel: dlg('north.eel'),
    fat: dlg('north.fat')
  };
  const STEW = {
    'ale-eel': dlg('north.ale-eel'),
    'ale-salt': dlg('north.ale-salt'),
    'eel-salt': dlg('north.eel-salt'),
    'eel-fat': dlg('north.eel-fat'),
    'ale-fat': dlg('north.ale-fat'),
    'fat-salt': dlg('north.fat-salt')
  };
  function pot(api, q) {
    const say = (t, ch) => api.dialog(HOUSES.north.read.pot[0], t, ch || []);
    if (H_.whereIs('hm_h_grimma', api) !== 'in') return say(dlg('north.pot-empty'));
    if (q.pot === 'good')
      return say(dlg('north.pot-good'), [
        {
          label: dlg('north.bowl'),
          fn: () => {
            if (q.bowl === today(api)) return say(dlg('north.had-bowl'));
            q.bowl = today(api);
            api.toast(dlg('north.ate', { hp: fed(api, FED.bowl) }));
            api.save();
          }
        },
        bye()
      ]);
    if (q.potDay === today(api) && !api.kid()) return say(dlg('north.pot-tried'));
    const pickOne = (had, fn) =>
      Object.entries(POT)
        .filter(([k]) => k !== had)
        .map(([k, label]) => ({ label, fn: () => fn(k) }));
    say(dlg('north.pot'), [
      ...pickOne(null, a =>
        say(
          dlg('north.and-what'),
          pickOne(a, b => {
            const mix = [a, b].sort().join('-');
            q.potDay = today(api);
            if (mix === 'ale-eel') {
              q.pot = 'good';
              if (api.kid()) cards(api);
              else kind(api);
              api.toast(dlg('north.pot-won'));
            } else api.toast(dlg('north.pot-tomorrow'));
            api.save();
            say(STEW[mix]);
          })
        )
      ),
      { label: dlg('north.walk-away') }
    ]);
  }

  // ── looking at things ──
  function inspect(o, api) {
    const L = o.lore || '',
      q = Q(api);
    if (api.mapId() === TOWN) {
      if (L === 'bridgeBanner' && q.duel === 'glove' && !api.kid()) return (bridge(api, q), true);
      if (L === 'notices' && q.crew === 'done')
        return (api.dialog(api.lore('notices')[0], dlg('widows.board-lost')), true);
    }
    if (!L.startsWith('hmh:')) return false;
    const id = houseOf(api),
      key = L.slice(4);
    if (!id || !(HOUSES[id].read[key] || key === 'shelfUp')) return false;
    const show = t => api.dialog(HOUSES[id].read[key][0], t),
      S = {
        'north:pot': () => pot(api, q),
        'beds:pillow': () => show(pillow(q)),
        'school:sheet': () => {
          const L_ = dlg.list('school.barnaby-again');
          show(q.barnaby ? pick(L_) : dlg('school.barnaby'));
          q.barnaby = true;
        },
        'widows:shelfUp': () => api.dialog('A Shelf', dlg('widows.after')),
        'shelf:pies': () =>
          show(
            (q.book || q.pieDue
              ? dlg('shelf.pies-you', { NAME: api.wizName().toUpperCase() })
              : dlg('shelf.pies')) + (q.crew === 'done' ? '' : '\n\n' + dlg('shelf.pies-four'))
          ),
        'charms:tray': () =>
          H_.whereIs('hm_h_zenobia', api) === 'in' ? tray(api, q) : show(dlg('charms.tomorrow')),
        'charms:chart': () => show(chart(api)),
        'chapel:book': () => show(theBook(api, q))
      }[id + ':' + key];
    if (S) S();
    else H_.read(o, api, id, key);
    return true;
  }
  const KID = ['pot', 'sheet', 'pies', 'chart', 'wall', 'book'];
  const kidInspect = (o, api) => {
    const L = o.lore || '';
    if (!L.startsWith('hmh:') || !KID.includes(L.slice(4))) return false;
    if (L === 'hmh:sheet') return (creep(api, Q(api)), true);
    return inspect(o, api);
  };
  function kidChoices(n, api) {
    const q = Q(api),
      say = t => api.dialog(PEOPLE[n.role].name, t),
      one = (label, fn) => [{ label, fn }];
    if (!knows(n.role)) return [];
    if (n.role === 'hm_h_philippa') return one(dlg('lit.kid-fence'), () => fence(api, q));
    if (n.role === 'hm_h_cutler') return one(dlg('school.kid-sheet'), () => creep(api, q));
    if (n.role === 'hm_h_zenobia' || n.role === 'hm_h_squib')
      return one(dlg('charms.kid-charms'), () => kidTray(api, q));
    if (CREW.includes(n.role)) return one(dlg('widows.kid-crew'), () => say(dlg('widows.kid-boo')));
    if (n.role === 'hm_h_dulcie' || n.role === 'hm_h_winnie')
      return one(dlg('widows.sorry-loss'), () => say(dlg('widows.kid-widows')));
    if (n.role === 'hm_h_simmon')
      return q.book === 'out'
        ? one(dlg('chapel.im-back'), () => backAgain(api, q, say))
        : q.book
          ? []
          : [signIt(api, q, say, dlg('chapel.kid-sign'))];
    if (['torvi', 'grimma', 'gunnulf', 'hrafna'].some(r => n.role === 'hm_h_' + r))
      return one(dlg('north.kid-pot'), () => pot(api, q));
    return [];
  }

  function journal(api) {
    const q = Q(api);
    return [
      q.crew === 'found' && dlg('journal.j-crew'),
      q.crew === 'ready' && dlg('journal.j-return'),
      q.book === 'in' && dlg('journal.j-book'),
      q.book === 'out' && dlg('journal.j-back'),
      q.duel === 'glove' && dlg('journal.j-glove'),
      (q.duel === 'won' || q.duel === 'lost') && dlg('journal.j-tell'),
      q.lamps === 'letter' && dlg('journal.j-note'),
      q.lamps === 'cloth' && dlg('journal.j-cloth'),
      q.bedAsk && !q.beds && dlg('journal.j-beds'),
      q.beds === 'asked' && dlg('journal.j-met')
    ]
      .filter(Boolean)
      .join('\n');
  }

  window.HollowmereHouses = {
    town: TOWN,
    tag: 'hmh:',
    HOUSES,
    PEOPLE,
    doors: H_.doors,
    layout: H_.layout,
    prep: H_.prep,
    onMap,
    knows,
    absent,
    title: n => H_.title(n.role),
    sprite: n => H_.sprite(n.role),
    face: n => H_.face(n.role),
    placeholder: n => !PEOPLE[n.role].src && H_.placeholder(n),
    scaleOf: r => PEOPLE[r].h || 1,
    talk,
    inspect,
    kidInspect,
    kidChoices,
    interrupts: () => false,
    journal,
    extra,
    lampsAsked,
    // for tests
    _q: api => Q(api),
    _tray: makeTray,
    _verse: verse,
    _creep: creep,
    BEATS,
    BRIDGE,
    CREEP
  };
  TownHouses.add(window.HollowmereHouses);
})();
