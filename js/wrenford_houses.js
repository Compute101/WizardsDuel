// ═══════════════════════════════════════════════════════════════════════
// WRENFORD'S HOUSES (docs/houses-design.md): six homes and the town's three big public rooms, laid out by hand, the
// rest of the street answering through the door. The town already has Matriculation, the Year and the colleges, so
// nothing here is a quest: no journal lines, nothing to follow outside its own street, nothing in term's way. Most
// of the people are the ones who point the way by day, at home once it's dark.
//   digs      a nineteenth-year student, and one whose essay was eaten by a goose
//   geese     Moll Kettle's; the goose. It goes to sleep if you read to it
//   sweeper   Wat Hollis, who keeps what people drop
//   laundry   Nan Pottle and her mother, who know the dons by their washing
//   buns      three buns, three flags, one of them true: a puzzle a day for sixpence
//   trombone  Mrs Thrupp, who writes to the Proctors about the noise
//   pub       two dons and a story: three evenings, three choices, and a book on the shelf
//   church    five bells and a ringer short
//   proctors  pay a fine before you've earned it
//   smithy    Hannah Nayle, next door to the stables: mends broken armour
// What's shared with the other towns (doors, hours, theft) is js/town_houses.js; what people say is
// dialogue/wrenford-houses.md; what you can look at is in each house's `read`, below. State: quests.wrh.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('wrenford-houses');
  const TOWN = 'wrenford',
    DAY = 24 * 60,
    LAST = 'sprites/folk/peasant_woman_1.png';
  const PRICE = { pint: 3, advance: Money.s(1) };

  // ── the rooms ── (pieces: [kind, tiles across, tiles down, its `read` key, scale])
  const HOUSES = {
    digs: {
      at: [12.2, 4.9],
      name: 'Student Digs',
      label: "Knock at a students' lodging",
      size: [8, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.4, 0.2, 'pot'],
        ['wardrobe', 3.4, 0.2, 'gown'],
        ['bookcase', 5, 0.2],
        ['tableBooks', 6.4, 0.7, null, 0.4],
        ['cot', 7.4, 1.7],
        ['cot', 7.4, 3.3, 'cot'],
        ['rug', 3.4, 2.8],
        ['rockingChair', 1.2, 2.2],
        ['roundTable', 2.3, 3.4, 'table'],
        ['bookPile', 0.6, 3.6],
        ['bookPile', 5.7, 2.2],
        ['bookPile', 5.9, 4.6, 'reading'],
        ['washtub', 0.7, 4.7, 'dishes'],
        ['crateBooks', 4.3, 1.1, null, 0.36],
        ['pouch', 6.6, 2.6, 'kitty'],
        ['catBlack', 2.9, 4.6, null, 0.34]
      ],
      who: [
        ['wr_h_quince', 1.9, 2.4],
        ['wr_h_tubb', 4.8, 3.2]
      ],
      read: {
        pot: ['A Pot', 'It was soup. It has moved on. Nobody likes to be the one to put the lid on.'],
        gown: [
          'The Gown',
          'One good gown, between three. There’s a rota pinned to the collar. Somebody called Bas has it on Thursdays, and has it underlined.'
        ],
        cot: ['An Unmade Bed', 'There’s a person-shaped dent in it, and a plate in the dent.'],
        table: [
          'Notes for an Essay',
          '"PLAN. 1: Start. 2: Middle (lots). 3: End." The first line has been ticked, and the tick has been rubbed out.'
        ],
        reading: [
          'The Reading List',
          'Forty books. There’s a cup ring on the top one, and a cup ring on the cup.'
        ],
        dishes: [
          'The Washing-up',
          'There’s a treaty floating on it, signed by four people, one of whom left in the spring.'
        ],
        kitty: ['The Kitty', 'A sock with money in it. "FOR COAL", it says. "NOT ALE. BAS."', { d: 9 }]
      }
    },
    geese: {
      at: [1.05, 23.9],
      name: "Moll Kettle's House",
      label: 'Knock at a house (honking)',
      size: [7, 5],
      wall: 'stone',
      floor: 'y',
      pieces: [
        ['hearthPot', 2, 0.2],
        ['cupboard', 4, 0.2, 'eggs'],
        ['rug', 3.4, 2.4],
        ['cot', 6.4, 1.6, 'bed'],
        ['washtub', 0.8, 1.7, 'tub'],
        ['sacksGrain', 0.8, 4.6, 'corn', 0.28],
        ['roundTable', 5.8, 3.9, 'table'],
        ['herbs', 5.4, 0.1],
        ['crockery', 3.1, 0.7]
      ],
      who: [['wr_h_moll', 5, 1.8]],
      decor: [
        ['goose', 3.4, 2.2, { sits: true, k: 1.15 }, 'goose'],
        ['goose', 1.5, 3.5, { left: true }, 'goose2'],
        ['goose', 5, 3.1, { k: 0.9 }],
        ['goose', 6.45, 1.62, { sits: true, left: true, k: 0.85, on: 20 }],
        ['goose', 2.4, 4.6, { k: 0.85 }]
      ],
      read: {
        goose: ['Duchess', ''],
        goose2: ['Another Goose', 'She isn’t in charge. She’d like you to know she could be.'],
        eggs: ['Eggs', 'Eleven, each with a name on it in pencil. They’re all called Duchess.'],
        bed: ['The Bed', 'A goose is in it. There’s a hollow at the foot, about the size of a goose-girl.'],
        tub: ['The Pond', 'It’s a washtub. There’s a small sign: DEEP END.'],
        corn: ['Corn', 'There’s a scoop, and a list of who’s had some. Everyone on it has lied.'],
        table: [
          'A Doctor’s Letter',
          '"Dear Miss Kettle, I must ask again for chapters four to nine." The bottom of it has been eaten.'
        ]
      }
    },
    sweeper: {
      at: [3.5, 23.9],
      name: "Wat Hollis's House",
      label: 'Knock at a house (very clean step)',
      size: [7, 4],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['jarShelf', 1.3, 0.2, 'jars', 0.26],
        ['jarShelf', 3.1, 0.2, 'jars2', 0.26],
        ['bookcase', 4.7, 0.2, 'notes'],
        ['cupboard', 6.2, 0.2, 'hats'],
        ['rug', 3.4, 2.4],
        ['roundTable', 1.4, 2.4, 'wishes'],
        ['rockingChair', 0.6, 3.5],
        ['basketApples', 5, 1.4, 'basket', 0.24],
        ['bed', 6, 2.8],
        ['pouch', 2.6, 3.6, 'purse'],
        ['crateBooks', 6.4, 3.7, null, 0.36]
      ],
      who: [['wr_h_wat', 3.9, 1.8]],
      read: {
        jars: [
          'Jars, First Shelf',
          'BUTTONS (PLAIN). BUTTONS (FANCY). TEETH (THEIRS). TEETH (SOMEBODY ELSE’S). EYEBROWS, LAB, VARIOUS.'
        ],
        jars2: [
          'Jars, Second Shelf',
          'GLASS EYES, LEFT. GLASS EYES, RIGHT. There’s one more of the left. It’s watching the door.'
        ],
        notes: [
          'Notes, Dropped',
          'Every love letter ever lost on Wide Street, in order of date. A few have been answered, in pencil, by somebody kind.'
        ],
        hats: [
          'Hats',
          'Pointed, thirty-eight. He has steamed them all back into shape, and turned them to face each other, for company.'
        ],
        wishes: [
          'A Saucer',
          'WISHES, says the ticket. DROPPED. It looks empty. You find you’ve put it down very gently.'
        ],
        basket: ['Yours', ''],
        purse: [
          'A Purse',
          '"Found by the Library, in the rain. She never came back. She’ll want it." The ticket is nineteen years old.',
          { d: 18 }
        ]
      }
    },
    laundry: {
      at: [5.9, 23.9],
      name: "Nan Pottle's Laundry",
      label: 'Enter a laundry',
      size: [8, 5],
      wall: 'plaster',
      floor: 'l',
      pieces: [
        ['hearthPot', 1.5, 0.2, 'irons'],
        ['washLine1', 4.6, 0.7, 'gowns', 0.42],
        ['wardrobe', 7.2, 0.2, 'hook'],
        ['washtub', 1, 2],
        ['washtub', 1, 3.2, 'blue'],
        ['cauldron', 0.8, 4.5, null, 0.24],
        ['workbench', 5.6, 2.3, 'board'],
        ['washLine2', 6.4, 4.3, null, 0.38],
        ['sacksPurple', 2.6, 4.6, 'sack', 0.3],
        ['crockery', 2.9, 0.6],
        ['pouch', 7.5, 2.9, 'tin']
      ],
      who: [
        ['wr_h_granny', 5.4, 1.5],
        ['wr_h_nan', 3.2, 2.5]
      ],
      read: {
        irons: ['The Irons', 'Six, in a row by the fire, biggest to smallest. The smallest is for bishops.'],
        gowns: [
          'Gowns, by College',
          'Founders’ on the left, then Orrin, then a gap, then Lantern. There used to be no gap. There were words, over a sleeve.'
        ],
        hook: ['A Gown on its Own', ''],
        blue: ['The Blue', 'For whites. There’s a note: NOT THE DEAN’S. Underlined, and dated, and blue.'],
        board: [
          'A Pair of Cuffs',
          'There’s writing on them, very small, washed almost to nothing: "…and if he asks about tides, SAY MOON."'
        ],
        sack: [
          'Dirty Linen',
          'Labelled HIGH TABLE. It’s mostly gravy, and one small burnt hole, still warm.'
        ],
        tin: ['The Button Tin', 'There’s a shilling in with the buttons. It has been sewn on.', { d: 12 }]
      }
    },
    buns: {
      at: [3.3, 29.9],
      name: "Sparrow's Bakehouse",
      label: 'Enter a bakehouse (smells of bread)',
      size: [7, 5],
      wall: 'stone',
      floor: 'y',
      pieces: [
        ['hearthPot', 1.5, 0.2, 'oven'],
        ['cupboard', 3.6, 0.2],
        ['pantry', 5.7, 0.2, 'pantry'],
        ['counter', 3.5, 2.7, 'board', 0.26],
        ['sacksGrain', 0.8, 1.7, 'flour', 0.28],
        ['sacksGrain', 6.3, 1.7, null, 0.28],
        ['barrelsTrio', 0.8, 3.3, null, 0.28],
        ['basketApples', 6.4, 3, null, 0.24],
        ['roundTable', 6, 4.4, 'cake'],
        ['catGinger', 1.2, 4.7, null, 0.34],
        ['coinsS', 2.1, 1.2, 'till']
      ],
      who: [
        ['wr_h_enoch', 3.5, 1.6],
        ['wr_h_goody', 3.5, 1.6]
      ],
      read: {
        oven: [
          'The Oven',
          'It has been lit since before the University. The University was told to keep it down.'
        ],
        pantry: [
          'Shelves',
          'CURRANTS. SEEDS. PLUMS. SIXPENCES. The last is a very small jar, a long way up.'
        ],
        board: ['Three Buns', ''],
        flour: [
          'Flour',
          'Somebody has drawn a face in it with a finger. Somebody else has drawn a better one.'
        ],
        cake: [
          'A Wedding Cake',
          'Four storeys. "PAID FOR, says a card. NOT COLLECTED. DON’T ASK." It’s last year’s.'
        ],
        till: ['The Till', 'It’s a saucer. It’s Queen Street’s honesty, in pennies.', { d: 24 }]
      }
    },
    trombone: {
      at: [5.8, 29.9],
      name: "Mrs Thrupp's House",
      label: 'Knock at a house (QUIET PLEASE)',
      size: [7, 4],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['wallHearth', 1.7, 0.25, 'band', 0.36],
        ['bookcase', 3.6, 0.2, 'letters'],
        ['cupboard', 5.2, 0.2],
        ['rug', 3.4, 2.3],
        ['readingDesk', 1.4, 2.2, 'desk'],
        ['bed', 6, 2.4],
        ['chestOld', 5.9, 3, 'case', 0.42],
        ['rockingChair', 0.7, 3.4],
        ['potionBlue', 4.3, 0.8, 'tonic'],
        ['catSleeping', 2.9, 3.5, 'cat', 0.36]
      ],
      who: [['wr_h_thrupp', 2.9, 1.8]],
      read: {
        band: [
          'A Small Drawing',
          'Nine people squinting in a square in the sun, with a great deal of brass. Behind them is a gate you’ve seen. It isn’t standing now.'
        ],
        letters: [
          'Copies of Letters',
          '"Sirs, AGAIN." "Sirs, YET AGAIN." "Sirs, today it was rather better, but."'
        ],
        desk: [
          'A Letter, Begun',
          '"Sirs, I am a woman of regular habits, and I am at a loss to know who could be"'
        ],
        case: ['A Long Black Case', ''],
        tonic: [
          'Nerve Tonic',
          'A bottle of something blue, by the bed. "FOR WHEN IT STARTS", it says.',
          { potion: 1 }
        ],
        cat: ['A Cat', 'It’s asleep. It has been deaf for years, and very happy.']
      }
    },
    pub: {
      at: [18.5, 4.9],
      name: 'The Bird and Bell',
      label: 'Enter the Bird and Bell',
      size: [11, 6],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['wineRack', 1.6, 0.2, null, 0.26],
        ['pantry', 3.5, 0.2],
        ['counter', 2.4, 1.7, 'bar', 0.26],
        ['barrelsTrio', 0.6, 1.4, null, 0.28],
        ['hearthPot', 5.6, 0.2, 'fire'],
        ['bookcase', 7.6, 0.2, 'shelf'],
        ['cupboard', 9.9, 0.2, 'bird'],
        ['rug', 9.1, 2.9],
        ['roundTable', 9.1, 2.6, 'heap'],
        ['bookPile', 10.4, 3.2],
        ['bookPile', 7.9, 3.4],
        ['diningTable', 2.1, 3.9, 'carved'],
        ['pew', 2.1, 4.8],
        ['roundTable', 8.6, 5.1, 'snug'],
        ['rockingChair', 10.2, 5.3],
        ['sacksGrain', 0.6, 5.6, null, 0.28],
        ['coinsS', 3.4, 1.9, 'tips'],
        ['catTabby', 6.4, 1.4, null, 0.34]
      ],
      who: [
        ['wr_h_barney', 2.6, 1.05],
        ['wr_h_inkpen', 8, 2.3],
        ['wr_h_brackley', 10.2, 2.3]
      ],
      read: {
        bar: ['The Slate', 'Who owes what. One name has gone all the way round and met itself.'],
        fire: ['The Fire', 'It’s a small one. There’s a line painted round it, and a bucket, and a date.'],
        shelf: ['The Shelf', ''],
        bird: [
          'The Bird',
          'It’s a stuffed one, in a glass case. Nobody knows which came first, the bird or the bell, and people have been barred for asking.'
        ],
        heap: [
          'A Great Heap of Paper',
          '"Chapter One," it says, and is crossed out. "Chapter One." "CHAPTER ONE."'
        ],
        carved: [
          'Names',
          'Cut into the table, a hundred years deep. The newest says BAS WAS HERE (THURSDAY).'
        ],
        snug: ['The Snug', 'It’s a bit charred. "It was a good argument, though," says a small brass plate.'],
        tips: ['The Tip Jar', '"For the Roof", it says. There’s nothing wrong with the roof.', { d: 14 }]
      }
    },
    church: {
      at: [31, 15],
      name: 'The University Church',
      label: 'Enter the University Church',
      size: [11, 8],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['altar', 5.5, 0.6, 'altar'],
        ['candles', 3.9, 0.7, null, 0.22],
        ['candles', 7.1, 0.7, null, 0.22],
        ['lectern', 7.7, 1.8, 'sermon'],
        ['rug', 5.5, 2.2],
        ['pew', 2.9, 3.6],
        ['pew', 4.3, 3.6],
        ['pew', 6.7, 3.6],
        ['pew', 8.1, 3.6],
        ['pew', 2.9, 4.8],
        ['pew', 4.3, 4.8, 'pew'],
        ['pew', 6.7, 4.8],
        ['pew', 8.1, 4.8],
        ['pew', 2.9, 6],
        ['pew', 4.3, 6],
        ['pew', 6.7, 6],
        ['pew', 8.1, 6],
        ['scrollPinned', 3.15, 0.05, 'card'],
        ['bookcase', 10.3, 0.2],
        ['ironBox', 10.2, 5.8, 'alms'],
        ['candles', 10.3, 3.2, 'names', 0.22]
      ],
      who: [['wr_h_toll', 1.5, 2]],
      decor: [
        ...['#a8322e', '#2f5d9c', '#a8322e', '#2f5d9c', '#7a3f9c'].map((col, i) => [
          'bellrope',
          0.5 + i * 0.5,
          0.95,
          { h: 148, col },
          i === 2 && 'ropes'
        ])
      ],
      read: {
        altar: [
          'The Altar',
          'Plain oak, from the first tree they cut here. The people who cut it had walked from Corvanthe, and hadn’t brought anything.'
        ],
        sermon: [
          'Next Week’s Sermon',
          '"On Brevity." It’s forty pages. Somebody has written "TIME THIS" on the front.'
        ],
        pew: ['A Pew', 'There’s a small cushion, and a smaller one hidden under it, for the long ones.'],
        card: ['A Card on the Wall', dlg('bells.card')],
        ropes: ['The Bell Ropes', ''],
        names: [
          'Candles',
          'One for anybody who wants one. A verger lights them by hand, one at a time, and says each name under his breath.'
        ],
        alms: ['The Alms Box', 'It rattles. It isn’t locked. That’s rather the point of it.', { d: 20 }]
      }
    },
    smithy: {
      at: [56.4, 23.9],
      name: 'Nayle’s Smithy',
      label: 'Enter the smithy',
      size: [7, 5],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['amForge', 3.4, 0.6, 'forge', 0.34],
        ['weaponRack', 6.2, 0.2, 'rack'],
        ['cupboard', 0.8, 0.2, 'nails'],
        ['anvilBlock', 3.4, 2.5, 'anvil', 0.24],
        ['washtub', 1.7, 1.5, 'quench'],
        ['workbench', 5.9, 2.5, 'bench'],
        ['grindstone', 1, 3.6, null, 0.26],
        ['barrelsTrio', 6.3, 4.5, null, 0.28],
        ['catGinger', 4.7, 0.95, 'cat', 0.34]
      ],
      who: [['wr_h_hannah', 4.5, 2.3]],
      read: {
        forge: [
          'The Forge',
          'Built by dwarves, and carried here from the Anvilfells in eleven pieces. There were twelve.'
        ],
        rack: [
          'Left to be Mended',
          'Two Bulldogs’ breastplates, a fencing mask, and a mortar-board. It’s steel. It has had to be.'
        ],
        nails: ['Drawers', 'NAILS. SHORT NAILS. LONG NAILS. NAYLES (FAMILY PAPERS).'],
        anvil: ['The Anvil', 'It rings a true D. The choir at Orrin sends somebody over to borrow it.'],
        quench: ['The Quenching Tub', 'There’s a duck in it. There’s been a word with the duck.'],
        bench: [
          'The Bench',
          'Rivets, in saucers, by size. One saucer says CURRANTS, and you’re glad you looked.'
        ],
        cat: ['A Cat', 'As near the fire as a cat can be and still be a cat.']
      }
    },
    proctors: {
      at: [9, 23.9],
      name: "The Proctors' Office",
      label: "Enter the Proctors' Office",
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['bookcase', 0.7, 0.2, 'ledger'],
        ['bookcase', 2, 0.2],
        ['jarShelf', 4.4, 0.2, 'taken', 0.26],
        ['wardrobe', 6.5, 0.2, 'hats'],
        ['cupboard', 8.2, 0.2, 'music'],
        ['counter', 4.5, 2.4, 'form', 0.26],
        ['rug', 4.5, 3.6],
        ['pew', 1.4, 3.6, 'bench'],
        ['readingDesk', 7.8, 2.4],
        ['bookPile', 0.6, 2],
        ['bookPile', 8.4, 4.4],
        ['strongbox', 7.6, 4.6, 'cell'],
        ['potionRed', 5.8, 0.8, 'potion']
      ],
      who: [['wr_h_ruddock', 4.5, 1.5]],
      read: {
        ledger: [
          'The Ledger',
          'Every fine since the University began. The first is "Singing". So is the second. The third is "Asking for it back".'
        ],
        taken: [
          'Confiscated',
          'A duck that says one word. A bag of holes. A love philtre, half gone. A very small thunderstorm in a jar, labelled BAS.'
        ],
        hats: [
          'Bulldogs’ Hats',
          'Eight, the same. In each one is written "NOT HOBBES’S", except one, which says "MINE".'
        ],
        music: [
          'A Drawer Marked Music',
          'Two hundred and fourteen letters in one hand, and a Bulldog’s notebook. The first page is times. The rest is "very fine", over and over.'
        ],
        form: [
          'A Form',
          '"Permission to Apply for a Form (Form)." Somebody has filled it in, and it’s been sent back for being in the wrong ink.'
        ],
        bench: ['The Bench', 'Worn smooth. It’s where everybody in Wrenford who’s anybody first met.'],
        cell: [
          'The Cells',
          'It’s a box. "We had a real one," says a note, "but the scholars kept getting in."'
        ],
        potion: [
          'Evidence',
          'A red potion, with a ticket tied to its neck. "EXHIBIT A. DO NOT DRINK EXHIBIT A."',
          { potion: 1 }
        ]
      }
    }
  };

  // who's in. The guides who stand about by day (FOLK, js/explore_folk.js) are home once they've left the street
  const HOME = [[19.25, 22.5]];
  const PEOPLE = {};
  const P = (home, id, name, title, sex, age, fig, robe, hair, o) => {
    PEOPLE['wr_h_' + id] = Object.assign(
      { home, name, title: title ? name + ', ' + title : name, sex, age, fig, robe, hair, hours: [[8, 21]] },
      o
    );
  };
  const guide = (home, id, name, art) =>
    P(home, id, name, '', '', '', '', '', '', {
      hours: HOME,
      src: 'sprites/folk/guide_' + art + '.png',
      faceSrc: 'portraits/small/guide_' + art + '.jpg'
    });
  guide('geese', 'moll', 'Moll Kettle', 'kettle');
  guide('sweeper', 'wat', 'Wat Hollis', 'wat');
  guide('laundry', 'nan', 'Nan Pottle', 'nan');
  guide('buns', 'goody', 'Goody Sparrow', 'sparrow');
  P('digs', 'quince', 'Everard Quince', 'Undergraduate', 'm', 'middle', 'mid_man_2', 'Black', 'Brown', {
    trim: 'Black',
    hours: [[10, 24]]
  });
  P('digs', 'tubb', 'Peregrine Tubb', 'Undergraduate', 'm', 'young', 'young_man_3', 'Midnight', 'Copper', {
    trim: 'Black',
    hours: [[8, 23]]
  });
  P('laundry', 'granny', 'Granny Pottle', '', 'f', 'old', 'old_woman_2', 'Teal', 'White', {
    hours: [[7, 19.25]]
  });
  P(
    'smithy',
    'hannah',
    'Hannah Nayle',
    'Smith and Farrier',
    'f',
    'middle',
    'mid_woman_2',
    'Russet',
    'Copper',
    {
      trim: 'Black',
      hours: [[0, 24]] // somebody always wants a shoe
    }
  );
  P('buns', 'enoch', 'Enoch Sparrow', 'Baker', 'm', 'old', 'old_man_3', 'Ash', 'White', {
    hours: [[3, 19.25]],
    h: 0.92
  });
  P('trombone', 'thrupp', 'Mrs Thrupp', '', 'f', 'old', 'old_woman_3', 'Violet', 'Silver', {
    trim: 'Black'
  });
  P('pub', 'barney', 'Barney Stout', 'Landlord', 'm', 'middle', 'mid_man_7', 'Russet', 'Copper', {
    hours: [[10, 24]]
  });
  const SITTING = [
    [12, 14],
    [17, 23]
  ];
  P('pub', 'inkpen', 'Dr Inkpen', 'All Absent', 'm', 'old', 'mid_man_8', 'Forest', 'White', {
    hours: SITTING
  });
  P('pub', 'brackley', 'Mr Brackley', 'Orrin', 'm', 'middle', 'mid_man_4', 'Ochre', 'Brown', {
    hours: SITTING
  });
  P('church', 'toll', 'Jethro Toll', 'Sexton', 'm', 'old', 'old_man_2', 'Ash', 'Silver', {
    trim: 'Black',
    hours: [[6, 22]]
  });
  P(
    'proctors',
    'ruddock',
    'Mistress Ruddock',
    "Proctors' Clerk",
    'f',
    'middle',
    'mid_woman_5',
    'Crimson',
    'Black',
    {
      trim: 'Black',
      hours: [[7, 22]]
    }
  );

  // ── what every town's houses share (js/town_houses.js) ──
  const H_ = TownHouses.make({
    town: TOWN,
    tag: 'wrh:',
    quest: 'wrh',
    HOUSES,
    PEOPLE,
    fronts: /^wr(House\d|Pub|Church|Proctors)$/,
    elem: 'air',
    standIn: LAST,
    guard: 'A Bulldog',
    minds: r => !['wr_h_inkpen', 'wr_h_brackley'].includes(r),
    shame: api => api.toast(dlg('fine.letter-home')),
    marks,
    words: {
      asleep: () => dlg('home.asleep'),
      nobody: id => (id === 'geese' ? dlg('geese.nobody') : dlg('home.nobody')),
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
  const { Q, houseOf, whereIs, rebuild } = H_;
  const knows = role => role in PEOPLE;
  const absent = (n, api) => whereIs(n.role, api) !== 'in';
  const today = api => Math.floor(api.elapsed() / DAY);

  // Duchess has her head under her wing once she's been read to, till you leave
  let asleep = false;
  function marks(id, L) {
    if (id === 'geese' && asleep)
      L.decor = L.decor.map((d, i) => (i ? d : [d[0], d[1], d[2], { asleep: true, k: 1.15 }, d[4]]));
  }
  function knock(o) {
    if (!/^wrHouse/.test(o.kind)) return null; // the inn, the Library, the chapels and the rest open as they did
    const L = dlg.list('knocking.through-the-door');
    return { label: '✊ Knock', text: L[Math.round(o.x / 7 + o.y * 3) % L.length] };
  }
  function onMap(api) {
    const q = Q(api);
    if (houseOf(api) !== 'geese') asleep = false;
    if (api.mapId() === TOWN && q.advance && q.unseen.length >= 3) {
      q.unseen = [];
      q.advance = false;
      api.save();
      api.toast(dlg('fine.in-advance'));
    }
    H_.arrive(api);
  }

  // ── talking ──
  function talk(n, api) {
    const r = n.role,
      q = Q(api),
      say = (t, ch) => api.dialog(H_.title(r), t, ch || []),
      new_ = !q.met[r],
      // a list's lines in turn
      next = L => L[(q.said = (q.said || 0) + 1) % L.length];
    ({
      wr_h_quince: () => say(new_ ? dlg('digs.everard-first') : next(dlg.list('digs.everard-again'))),
      wr_h_tubb: () => tubb(api, q, say),
      wr_h_moll: () =>
        say(
          new_
            ? dlg('geese.moll-first')
            : q.goose === 'asked'
              ? dlg('geese.moll-essay')
              : dlg('geese.moll-again')
        ),
      wr_h_wat: () => say(new_ ? dlg('sweeper.first') : dlg('sweeper.again')),
      wr_h_granny: () => say(new_ ? dlg('laundry.granny-first') : next(dlg.list('laundry.granny-again'))),
      wr_h_nan: () =>
        say(new_ ? dlg('laundry.nan-first') : dlg('laundry.nan-again'), [
          { label: dlg('laundry.ask-knees'), fn: () => say(knees(api)) },
          { label: dlg('home.bye') }
        ]),
      wr_h_hannah: () => say(new_ ? dlg('smithy.first') : next(dlg.list('smithy.again')), api.mendChoices()),
      wr_h_enoch: () => buns(api, q, say, new_ ? dlg('buns.first') : null),
      wr_h_goody: () => buns(api, q, say, new_ ? dlg('buns.goody') : null),
      wr_h_thrupp: () =>
        say(q.trombone ? dlg('trombone.after') : new_ ? dlg('trombone.first') : dlg('trombone.again')),
      wr_h_barney: () =>
        say(next(dlg.list('tale.barney')), [
          {
            label: dlg('tale.a-pint', { price: Money.short(PRICE.pint) }),
            disabled: api.purse() < PRICE.pint,
            fn: () => {
              api.addMoney(-PRICE.pint);
              api.save();
              api.toast(dlg('tale.pint'));
            }
          },
          { label: dlg('home.bye') }
        ]),
      wr_h_inkpen: () => tale(api, q),
      wr_h_brackley: () => tale(api, q),
      wr_h_toll: () =>
        say(new_ ? dlg('bells.first') : dlg('bells.again'), [
          { label: dlg('bells.ring'), fn: () => ring(api, q, 0) },
          { label: dlg('bells.not-now') }
        ]),
      wr_h_ruddock: () => ruddock(api, q, say, new_)
    })[r]();
    q.met[r] = true;
    api.save();
    return true;
  }
  // whose the chalky gown is: until the finale it's only something to wonder about (js/explore_year.js, plot)
  const solved = api => !!(api.quest('year').plot || {}).b6 || api.fullMagic();
  const knees = api => (solved(api) ? dlg('laundry.knees-after') : dlg('laundry.knees'));

  // ── the essay and the goose: q.goose = undefined | 'asked' | 'pages' | 'done' ──
  function tubb(api, q, say) {
    if (q.goose === 'done') return say(dlg('digs.tubb-after'));
    if (q.goose === 'pages') {
      q.goose = 'done';
      api.addMoney(Money.s(2));
      api.approve('house_kind');
      api.toast(dlg('digs.essay-done'));
      api.save();
      return say(dlg('digs.tubb-gets'));
    }
    if (q.goose === 'asked') return say(dlg('digs.tubb-waiting'));
    const go = {
      label: dlg('digs.ill-ask-the-goose'),
      fn: () => {
        q.goose = 'asked';
        api.save();
        say(dlg('digs.tubb-waiting'));
      }
    };
    say(dlg('digs.tubb-first'), [
      go,
      {
        label: dlg('digs.sounds-unlikely'),
        fn: () => say(dlg('digs.tubb-unlikely'), [go, { label: dlg('digs.bad-luck') }])
      },
      { label: dlg('digs.bad-luck') }
    ]);
  }
  function goose(api, q) {
    const name = HOUSES.geese.read.goose[0],
      say = (t, ch) => api.dialog(name, t, ch || []);
    if (q.goose === 'pages' || q.goose === 'done') return say(dlg('geese.goose-after'));
    const nip = t => () => {
      honk();
      api.toast(dlg('geese.honk'));
      say(t);
    };
    say(q.goose === 'asked' ? dlg('geese.goose-essay') : dlg('geese.goose'), [
      ...(q.goose === 'asked'
        ? [
            { label: dlg('geese.pull'), fn: nip(dlg('geese.pull-it')) },
            {
              label: dlg('geese.read-aloud'),
              fn: () => {
                q.goose = 'pages';
                asleep = true;
                api.save();
                api.toast(dlg('geese.got-pages'));
                Promise.resolve(rebuild(api)).then(() => say(dlg('geese.read-it')));
              }
            }
          ]
        : []),
      { label: dlg('geese.stare'), fn: nip(dlg('geese.stare-it')) },
      { label: dlg('geese.back-away') }
    ]);
  }

  // ── the buns: exactly one flag is true, and only one place for the sixpence makes that so ──
  const BUNS = ['plum', 'seed', 'plain'];
  // claims: each bun's flag, [is it "in" or "not in", which bun]
  const trueIf = (claims, at) => claims.filter(([is, b]) => is === (b === at)).length;
  function setBuns(rnd = Math.random) {
    for (;;) {
      const claims = BUNS.map(() => [rnd() < 0.5, Math.floor(rnd() * 3)]),
        fits = [0, 1, 2].filter(p => trueIf(claims, p) === 1);
      if (fits.length === 1) return { claims, at: fits[0] };
    }
  }
  const flag = ([is, b], i) => {
    const v = { bun: BUNS[i], other: BUNS[b] };
    if (b === i)
      return is ? dlg('buns.says-here', { bun: v.bun }) : dlg('buns.says-not-here', { bun: v.bun });
    return is
      ? dlg('buns.says-there', { bun: v.bun, other: v.other })
      : dlg('buns.says-not-there', { bun: v.bun, other: v.other });
  };
  function buns(api, q, say, first) {
    if (q.bunDay === today(api)) return say(dlg('buns.tomorrow'));
    if (!q.bunSet) {
      q.bunSet = setBuns();
      api.save();
    }
    const { claims, at } = q.bunSet,
      eat = i => {
        q.bunDay = today(api);
        q.bunSet = null;
        const won = i === at;
        if (won) api.addMoney(6);
        api.save();
        if (api.kid()) say(won ? dlg('buns.kid-won') : dlg('buns.kid-lost', { bun: BUNS[at] }));
        else say(won ? dlg('buns.won') : dlg('buns.lost', { bun: BUNS[at] }));
      };
    if (api.kid()) {
      const pick = () =>
        say(
          dlg('buns.kid-rules'),
          BUNS.map((b, i) => ({
            label: dlg('buns.kid-shake', { bun: b }),
            fn: () =>
              say(i === at ? dlg('buns.kid-rattle') : dlg('buns.kid-quiet'), [
                { label: dlg('buns.kid-eat'), fn: () => eat(i) },
                { label: dlg('buns.kid-next'), fn: pick }
              ])
          }))
        );
      return pick();
    }
    const flags = () =>
      say(
        dlg('buns.rules') +
          '\n\n' +
          dlg('buns.flags', { a: flag(claims[0], 0), b: flag(claims[1], 1), c: flag(claims[2], 2) }),
        [
          ...BUNS.map((b, i) => ({ label: dlg('buns.eat', { bun: b }), fn: () => eat(i) })),
          { label: dlg('buns.think') }
        ]
      );
    if (first) say(first, [{ label: dlg('buns.look-flags'), fn: flags }, { label: dlg('buns.think') }]);
    else flags();
  }

  // ── the long tale: q.tale = the choices so far, one an evening ──
  const TALE = [
    { small: dlg('tale.who-small'), troll: dlg('tale.who-troll'), hen: dlg('tale.who-hen') },
    { river: dlg('tale.way-river'), door: dlg('tale.way-door'), inn: dlg('tale.way-inn') },
    { nothing: dlg('tale.box-nothing'), box: dlg('tale.box-box'), home: dlg('tale.box-home') }
  ];
  const SHORT = {
    small: dlg('tale.short-who-small'),
    troll: dlg('tale.short-who-troll'),
    hen: dlg('tale.short-who-hen')
  };
  const PAGE = {
    small: dlg('tale.book-who-small'),
    troll: dlg('tale.book-who-troll'),
    hen: dlg('tale.book-who-hen'),
    river: dlg('tale.book-way-river'),
    door: dlg('tale.book-way-door'),
    inn: dlg('tale.book-way-inn'),
    nothing: dlg('tale.book-box-nothing'),
    box: dlg('tale.book-box-box'),
    home: dlg('tale.book-box-home')
  };
  function tale(api, q) {
    const T = q.tale || (q.tale = []),
      n = T.length,
      say = (t, ch) => api.dialog('Dr Inkpen and Mr Brackley', t, ch || []);
    if (n > 2) return say(dlg('tale.after'));
    if (n && q.taleDay === today(api) && !api.kid()) return say(dlg('tale.tomorrow'));
    say(
      [
        () => dlg('tale.first'),
        () => dlg('tale.next-two', { Who: SHORT[T[0]] }),
        () => dlg('tale.next-three', { Who: SHORT[T[0]] })
      ][n](),
      [
        ...Object.entries(TALE[n]).map(([id, label]) => ({
          label,
          fn: () => {
            T.push(id);
            q.taleDay = today(api);
            if (n === 2) {
              api.addMoney(Money.s(5));
              api.toast(dlg('tale.royalties'));
              api.toast(dlg('tale.finished'));
              if (api.kid() && window.Cards) Cards.give(api);
              else api.approve('house_kind');
            }
            api.save();
            say([dlg('tale.one-said'), dlg('tale.two-said'), dlg('tale.three-said')][n]);
          }
        })),
        { label: dlg('tale.not-now') }
      ]
    );
  }
  function shelf(api, q) {
    const T = q.tale || [];
    api.dialog(
      HOUSES.pub.read.shelf[0],
      T.length < 3
        ? dlg('tale.shelf-before')
        : dlg('tale.book', { name: api.wizName(), who: PAGE[T[0]], way: PAGE[T[1]], box: PAGE[T[2]] })
    );
  }

  // ── the bells: five in the card's order ──
  const ORDER = [1, 3, 2, 5, 4],
    NOTE = [587.33, 440, 349.23, 293.66, 146.83]; // one to five, little to big: D minor
  let ac = null;
  const audio = f => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      f(ac, ac.currentTime);
    } catch (e) {
      // no sound: the bells still ring in words
    }
  };
  // a bell's own overtones: the hum an octave down, the minor third that makes it a bell, the fifth, the octave
  const bong = n =>
    audio((a, t) => {
      for (const [r, v, len] of [
        [0.5, 0.35, 4.5],
        [1, 0.5, 3.2],
        [1.19, 0.3, 2.2],
        [1.5, 0.16, 1.6],
        [2, 0.3, 1.3],
        [2.74, 0.12, 0.7]
      ]) {
        const o = a.createOscillator(),
          g = a.createGain();
        o.frequency.value = NOTE[n - 1] * r;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v * 0.22, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + len);
      }
    });
  const honk = () =>
    audio((a, t) => {
      for (const at of [0, 0.2]) {
        const o = a.createOscillator(),
          g = a.createGain(),
          f = a.createBiquadFilter();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(at ? 330 : 300, t + at);
        o.frequency.exponentialRampToValueAtTime(at ? 210 : 260, t + at + 0.16);
        f.type = 'bandpass';
        f.frequency.value = 950;
        f.Q.value = 2.5;
        g.gain.setValueAtTime(0, t + at);
        g.gain.linearRampToValueAtTime(0.25, t + at + 0.02);
        g.gain.linearRampToValueAtTime(0, t + at + 0.17);
        o.connect(f).connect(g).connect(a.destination);
        o.start(t + at);
        o.stop(t + at + 0.2);
      }
    });
  function ring(api, q, n, text) {
    const RANG = dlg.list('bells.rang'),
      say = (t, ch) => api.dialog(HOUSES.church.read.ropes[0], t, ch || []);
    say(text || dlg('bells.ropes'), [
      ...ORDER.map((_, i) => ({
        label: dlg('bells.bell', { n: String(i + 1) }),
        fn: () => {
          bong(i + 1);
          const r = (api.room().decor || []).filter(d => d.type === 'bellrope')[i];
          if (r) r.n.pull = performance.now();
          const rang = RANG[i];
          if (i + 1 !== ORDER[n])
            return say(dlg('bells.muddle', { rang }), [
              { label: dlg('bells.start-again'), fn: () => ring(api, q, 0) },
              { label: dlg('bells.let-go') }
            ]);
          if (n < 4) return ring(api, q, n + 1, dlg('bells.ringing', { rang, n: String(n + 1) }));
          const first = !q.rung;
          q.rung = true;
          if (first) {
            api.addMoney(Money.s(1));
            if (api.kid() && window.Cards) Cards.give(api);
          }
          api.save();
          api.toast(dlg('bells.evening'));
          say(first ? dlg('bells.rung', { rang }) : dlg('bells.rung-again', { rang }));
        }
      })),
      { label: dlg('bells.let-go') }
    ]);
  }

  // ── a fine in advance: the next time the Bulldogs would come about what's missing, they don't ──
  function ruddock(api, q, say, new_) {
    say(new_ ? dlg('proctors.first') : dlg('proctors.again'), [
      {
        label: dlg('proctors.in-advance', { price: Money.short(PRICE.advance) }),
        disabled: !q.advance && api.purse() < PRICE.advance,
        fn: () => {
          if (q.advance) return say(dlg('proctors.have-one'));
          q.advance = true;
          api.addMoney(-PRICE.advance);
          api.toast(dlg('proctors.paid-up'));
          api.save();
          say(dlg('proctors.advance'));
        }
      },
      { label: dlg('proctors.noise'), fn: () => say(dlg('proctors.letters')) },
      { label: dlg('proctors.nothing') }
    ]);
  }

  // ── looking at things ──
  function inspect(o, api) {
    const L = o.lore || '';
    if (!L.startsWith('wrh:')) return false;
    const id = houseOf(api),
      key = L.slice(4),
      q = Q(api);
    if (!id || !HOUSES[id].read[key]) return false;
    const R = HOUSES[id].read[key],
      up = r => whereIs('wr_h_' + r, api) === 'in',
      S = {
        'geese:goose': () => goose(api, q),
        'geese:goose2': () => {
          honk();
          H_.read(o, api, id, key);
        },
        'pub:shelf': () => shelf(api, q),
        'church:ropes': () => ring(api, q, 0),
        'laundry:hook': () => api.dialog(R[0], knees(api)),
        'buns:board': () =>
          up('enoch') || up('goody')
            ? talk({ role: up('enoch') ? 'wr_h_enoch' : 'wr_h_goody' }, api)
            : api.dialog(R[0], dlg('buns.tomorrow')),
        'sweeper:basket': () => {
          if (q.yours) return api.dialog(R[0], dlg('sweeper.yours-empty'));
          q.yours = true;
          api.addMoney(1);
          api.toast(dlg('sweeper.yours'));
          api.save();
        },
        'trombone:case': () => {
          if (!up('thrupp') || q.trombone) return api.dialog(R[0], dlg('trombone.case'));
          q.trombone = true;
          api.toast(dlg('trombone.secret'));
          api.save();
          api.dialog(R[0], dlg('trombone.case') + '\n\n' + dlg('trombone.found'));
        }
      }[id + ':' + key];
    if (S) S();
    else H_.read(o, api, id, key);
    return true;
  }
  const KID = ['goose', 'goose2', 'ropes', 'basket', 'board', 'shelf'];
  const kidInspect = (o, api) =>
    (o.lore || '').startsWith('wrh:') && KID.includes(o.lore.slice(4)) ? inspect(o, api) : false;
  function kidChoices(n, api) {
    const more = label => [{ label, fn: () => talk(n, api) }];
    if (n.role === 'wr_h_enoch' || n.role === 'wr_h_goody') return more(dlg('buns.kid-buns'));
    if (n.role === 'wr_h_inkpen' || n.role === 'wr_h_brackley') return more(dlg('tale.kid-tale'));
    if (n.role === 'wr_h_toll') return more(dlg('bells.kid-bells'));
    if (n.role === 'wr_h_tubb') return more(dlg('digs.kid-goose'));
    return [];
  }

  window.WrenfordHouses = {
    town: TOWN,
    tag: 'wrh:',
    HOUSES,
    PEOPLE,
    doors: H_.doors,
    knock,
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
    // for tests
    _q: api => Q(api),
    _setBuns: setBuns,
    _trueIf: trueIf
  };
  TownHouses.add(window.WrenfordHouses);
})();
