// ═══════════════════════════════════════════════════════════════════════
// GILDEN'S HOUSES (docs/houses-design.md): eleven rooms laid out by hand, each with somebody in it and something
// going on, sixteen neighbours with their doors open, and the rest of the street answering through the letterbox.
//   gavell   the Blind Auction (js/blind_auction.js), once a game day
//   fipps    a clerk who died with threepence owing, and still keeps office hours; Mag Thrush had his answer
//   bell     Mrs Bellweather, whose wardrobe goes down to the docks; tench, the shop it comes up in
//   sprake   a dead captain's parrot, his three heirs, and who's been at the bird with ginger biscuits
//   daube    sit for your portrait; it hangs on her wall ever after
//   tansy    a gnome with galestone under the floor: settle the house, or let it go
//   quibley  three accountants, a missing penny and a cat
//   lodging  Noll Tregear sells everybody the same treasure map; it's good
//   academy  Miss Pinchbeck's Academy for Young Persons, and the removal of things
//   pry      a spyglass, and what she's seen of whichever of these you haven't
// What's shared with the other towns (doors, hours, theft) is js/town_houses.js; what people say is
// dialogue/gilden-houses.md; what you can look at is in each house's `read`, below. State: quests.gdh.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('gilden-houses');
  const TOWN = 'gilden',
    T = 64,
    DAY = 24 * 60,
    LAST = 'sprites/folk/peasant_man_1.png';
  const PRICE = {
    portrait: Money.s(8),
    map: Money.s(1),
    lesson: Money.s(5),
    cut: Money.s(10),
    potion: Money.s(6),
    remedy: Money.s(4)
  };
  const SHELF = 2; // draughts on Jago Tench's back shelf a day

  // ── the rooms ── (pieces: [kind, tiles across, tiles down, its `read` key, scale])
  const HOUSES = {
    gavell: {
      at: [14.0, 23.9],
      name: "Gavell's Sale Room",
      label: 'Enter: Unclaimed Cargo, Sold As It Stands',
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['bookcase', 0.7, 0.2, 'ledgers'],
        ['strongbox', 8.3, 0.2, 'box'],
        ['cupboard', 7, 0.2],
        ['lectern', 4.5, 1.2, 'stand'],
        ['crateAnchor', 2.2, 1.3, 'lots', 0.4],
        ['crateForge', 3.1, 1.2, null, 0.36],
        ['crateScale', 6, 1.3, null, 0.4],
        ['crateBooks', 6.9, 1.4, 'lot2', 0.36],
        ['rug', 4.5, 3],
        ['pew', 2.2, 3.4],
        ['pew', 6.8, 3.4],
        ['pew', 2.2, 4.5],
        ['pew', 6.8, 4.5],
        ['bannerAshcombe', 2, 0.15, null, 0.26],
        ['bannerVarenne', 3.1, 0.15, null, 0.26],
        ['bannerQuarrender', 5.5, 0.15, null, 0.26],
        ['handcartSacks', 0.8, 1.9, null, 0.34],
        ['cratesProduce', 8.1, 1.9, null, 0.3],
        ['chestOld', 8.4, 3.2, null, 0.42],
        ['windKite', 0.6, 3.3, null, 0.2]
      ],
      who: [['gd_h_gavell', 5.2, 1.5]],
      read: {
        ledgers: [
          'Ninety Days',
          'A register of everything nobody came back for. The entries are short and rather sad. "One trunk. One trunk. One umbrella, damp. One trunk, ticking." The last has been crossed out in a hurry.'
        ],
        box: [
          'The Strongbox',
          'It has six locks and a small label: NOT FOR SALE. Under that, in the same hand, on a different day: OFFERS?'
        ],
        stand: [
          "The Auctioneer's Stand",
          'The gavel has worn a dent in the wood the shape of an egg. Somebody has put an egg in it.'
        ],
        lots: [
          "Today's Lots",
          'Four crates with the lids nailed down. One of them has been turned to face the wall.'
        ],
        lot2: ['Lot Two', 'Don’t sit on it.']
      }
    },
    fipps: {
      at: [18.0, 23.9],
      name: "Mrs Fipps's Rooms",
      label: 'Knock at a house (ROOMS, in the window)',
      size: [9, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.4, 0.2, 'pot'],
        ['cupboard', 3.1, 0.2],
        ['roundTable', 1.6, 2.8, 'table'],
        ['rockingChair', 0.6, 3.9],
        ['rug', 2.2, 4.2],
        ['sidePlaster', 4.7, 1, null, 0.5],
        ['sidePlaster', 4.7, 2, null, 0.5],
        ['readingDesk', 6.4, 1.4, 'desk'],
        ['bookcase', 8.2, 0.2, 'books'],
        ['bed', 7.9, 3.6, 'bed'],
        ['bookPile', 5.4, 0.8, 'pencils'],
        ['washtub', 3.9, 3.1],
        ['herbs', 2.2, 0.1],
        ['wardrobe', 5.6, 0.2],
        ['catTabby', 3.6, 4.6, null, 0.34],
        ['crockery', 0.5, 1.5]
      ],
      who: [
        ['gd_h_fipps', 2.7, 2.3],
        ['gd_h_tallow', 6.4, 2]
      ],
      read: {
        pot: ['Something Boiling', 'Cabbage. It has been cabbage for some time.'],
        table: [
          'House Rules',
          '"No cooking. No whistling. No visitors after nine. No visitors before nine. No haunting outside office hours." The last is in fresher ink.'
        ],
        desk: [
          "Mr Tallow's Desk",
          'A ledger, ruled off in red. Everything in it balances but one line: M. Thrush, of the Fish Market. One eel pie, 3d. Owing.'
        ],
        books: [
          'Shipping Lists',
          'Thirty-one years out of date. Between two of them, pressed quite flat, there’s a sprig of something that was blue.'
        ],
        bed: ['A Narrow Bed', 'Made with hospital corners. Nobody has slept in it since the night he fell.'],
        pencils: ['Forty Pencils', 'All of them very sharp. The shavings go halfway up the wall.']
      }
    },
    bell: {
      at: [54.3, 17.9],
      name: "Mrs Bellweather's House",
      label: 'Knock at a very respectable house',
      size: [8, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['wallHearth', 2, 0.25, 'colonel', 0.36],
        ['bookcase', 4, 0.2, 'sermons'],
        ['wardrobe', 6.6, 0.3, 'wardrobe', 0.36],
        ['rug', 5.4, 2.4],
        ['roundTable', 2.6, 2.7, 'tea'],
        ['rockingChair', 1.2, 2.6],
        ['spinningWheel', 0.8, 4.4, 'sewing'],
        ['crockery', 7.4, 3.4, 'sugar'],
        ['crockery', 5.2, 0.5],
        ['bookPile', 0.5, 1.2],
        ['chest', 7.5, 4.6],
        ['catSleeping', 3.2, 4, null, 0.36]
      ],
      who: [['gd_h_bell', 3.7, 2.3]],
      read: {
        colonel: [
          'The Late Colonel',
          'A portrait over the fire: whiskers, medals, and the look of a man who has never once asked where the money came from.'
        ],
        sermons: [
          'Sermons, in Twelve Volumes',
          'The first volume is hollow. So are the others. They smell of tea.'
        ],
        wardrobe: ['A Large Wardrobe', 'There’s wet sand under the door.'],
        tea: [
          'The Tea Things',
          'Very thin china, and a plate of very small cakes. One of the cups is a tin mug.'
        ],
        sewing: ['Her Sewing', 'A sail.'],
        sugar: [
          'The Sugar Bowl',
          'It’s full of silver. There’s a lump of sugar on top, for the look of it.',
          { d: 48 }
        ]
      }
    },
    tench: {
      at: [36.0, 29.9],
      name: 'Tench, Ropes and Tar',
      label: 'Enter a rope shop',
      size: [7, 5],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['ropeCoils', 1, 0.8, 'rope', 0.34],
        ['cupboard', 3.4, 0.2, 'cupboard'],
        ['tarBarrels', 5.7, 0.8, 'tar', 0.3],
        ['counter', 3.6, 2.6, null, 0.26],
        ['netRack', 0.9, 3.4, null, 0.3],
        ['cratesProduce', 6.1, 3.6, 'fish', 0.26],
        ['ropeCoils', 6, 4.7, null, 0.3],
        ['timberStack', 0.9, 4.7, null, 0.24],
        ['lobsterPots', 5.2, 4.7, null, 0.3],
        ['gdAnchor', 2.2, 1, null, 0.24],
        ['sacksGrain', 4.9, 1.2, null, 0.28]
      ],
      who: [['gd_h_tench', 3.4, 1.4]],
      read: {
        rope: ['Rope', 'It’s rope.'],
        cupboard: [
          'A Cupboard',
          'It’s full of rope, hung on hooks, all the way to the back. There’s no back.'
        ],
        tar: ['Tar', 'Two of these are full of tar. The third one, when you knock on it, is full of salt.'],
        fish: [
          'A Box of Groceries',
          'Flour, onions, a twist of tea. There’s a name on it, and it isn’t his. There are nine more under the bench.'
        ]
      }
    },
    sprake: {
      at: [48.0, 29.9],
      name: "Captain Sprake's House",
      label: 'Knock at a house (black ribbon on the door)',
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.4, 0.2, 'fire'],
        ['pantry', 3.6, 0.2, 'pantry'],
        ['bookcase', 8.3, 0.2, 'logs'],
        ['rug', 4.6, 3.2],
        ['roundTable', 2.2, 3, 'cards'],
        ['chestOld', 7.9, 2.2, 'chest', 0.42],
        ['rockingChair', 7.2, 4.4, 'chair'],
        ['bookPile', 0.6, 4.5],
        ['crockery', 0.5, 1.4],
        ['cupboard', 7.3, 0.2],
        ['herbs', 2.4, 0.1],
        ['netRack', 8.2, 4.7, null, 0.26],
        ['wineRack', 4.7, 0.2, null, 0.26]
      ],
      who: [
        ['gd_h_nance', 3.2, 1.7],
        ['gd_h_kit', 6.8, 3],
        ['gd_h_love', 5.8, 1.6]
      ],
      decor: [
        ['portrait', 6, 0.05, { look: 'sea', w: 46, h: 36 }, 'light'],
        ['parrot', 4.7, 1.9, 'bird']
      ],
      read: {
        fire: [
          'The Fire',
          'Low. There’s a pan of milk by it, with a biscuit going soft in it. Plain, not ginger.'
        ],
        pantry: [
          'The Pantry',
          'Tins, in order of size. "PLAIN — for the bird. NOT GINGER, it makes him sing." The ginger tin says "KIT, when he writes". It’s empty.'
        ],
        logs: [
          "The Captain's Logs",
          'Thirty years of weather. On the last page: "Told Polly. Safe as houses. Must stop talking to the damned bird."'
        ],
        cards: [
          'Black-Edged Cards',
          '"With deepest sympathy", from every ship in the harbour. One from the Fish Market says "He owed me for a crab."'
        ],
        chest: [
          'A Sea Chest',
          'A dress coat, a telescope with no glass in it, and twelve letters to "My Nephew Christopher", none of them sent.'
        ],
        chair: ['His Chair', 'Nobody’s sitting in it. Everybody is walking round it.'],
        light: ['A Painting', ''],
        bird: ['A Grey Parrot', '']
      }
    },
    daube: {
      at: [10.9, 17.9],
      name: "Ottoline Daube's Studio",
      label: "Enter a painter's studio",
      size: [8, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['bookLadder', 0.8, 0.4],
        ['workbench', 7, 0.4, 'paints'],
        ['jarShelf', 5.4, 0.2, null, 0.26],
        ['rug', 4, 3.4],
        ['rockingChair', 4, 2.6, 'sitter'],
        ['crateBooks', 0.8, 3.3, 'stack', 0.36],
        ['washtub', 7.4, 3.6, 'tub'],
        ['catSleeping', 6.2, 4.4, 'cat', 0.36],
        ['tableBooks', 1.2, 2, null, 0.4],
        ['bookPile', 2.2, 4.6],
        ['crockery', 3.1, 1.5],
        ['pouch', 5, 1.4],
        ['cupboard', 7.4, 2],
        ['crateBooks', 1.5, 3.6, null, 0.36]
      ],
      who: [['gd_h_daube', 5.6, 2.3]],
      decor: [
        ['portrait', 1.9, 0.05, { src: 'portraits/small/gd_ashcombe.jpg', look: 'rich', w: 34 }, 'three'],
        ['portrait', 2.75, 0.05, { src: 'portraits/small/gd_varenne.jpg', look: 'rich', w: 35, h: 45 }],
        ['portrait', 3.65, 0.05, { src: 'portraits/small/gd_quarrender.jpg', look: 'rich', w: 36, h: 48 }],
        ['portrait', 4.6, 3.05, { blank: true, w: 26 }]
      ],
      read: {
        paints: [
          'Her Paints',
          'Ochre, umber, madder, a sandwich. There’s a thumbprint in the sandwich, in blue.'
        ],
        sitter: [
          "The Sitter's Chair",
          'Somebody has carved into the arm, very small, over what must have been hours: "may I scratch it".'
        ],
        stack: [
          'Unfinished',
          'A stack of canvases with their faces to the wall. "Paid half," says a ticket. The one behind it is half a man.'
        ],
        tub: ['A Washtub', 'The water is every colour there is, which comes out brown.'],
        cat: ['A Cat', 'Asleep. It has one green paw. There are green paw-prints up the curtain.'],
        three: [
          'The Three Houses',
          'Ashcombe, Varenne and Quarrender. Each one’s frame is a little bigger than the last. The wall has been measured for a fourth, and a fifth, and a ladder.'
        ],
        mine: ['A Wizard', '']
      }
    },
    tansy: {
      at: [56.3, 17.9],
      name: "Tansy Whirligig's Lodgings",
      label: 'Knock at a house (it knocks back)',
      size: [8, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.5, 0.2],
        ['windGauge', 6.9, 0.7, 'gauge', 0.24],
        ['workbench', 4, 0.4, 'bench'],
        ['chest', 7.3, 3.2, 'bag'],
        ['rug', 4, 3.4],
        ['jarShelf', 2.8, 0.2, null, 0.26],
        ['windKite', 0.7, 1.4, null, 0.2],
        ['windKiteBlue', 6.5, 4.6, null, 0.2],
        ['crateScale', 7.3, 4.5, null, 0.34],
        ['tableBooks', 1.4, 4.4, null, 0.4]
      ],
      floats: [
        ['roundTable', 2, 2.9, 'chairs'],
        ['rockingChair', 5.8, 2.6],
        ['cupboard', 0.7, 3.5],
        ['bookPile', 4.8, 4.5],
        ['crockery', 3.2, 2]
      ],
      who: [['gd_h_tansy', 4, 2.2]],
      read: {
        gauge: ['A Wind Gauge', 'Indoors. It’s going round.'],
        bench: [
          'Plans',
          '"KETTLE LIFTER, Mark 1 (up). Mark 2 (up, and stays). Mark 3 (up, stays, comes DOWN?)." Mark 3 is only a drawing of a question mark, with measurements.'
        ],
        bag: ['An Empty Bag', '"GALESTONE. Keep in a cool, HEAVY place." It’s got a hole in it.'],
        chairs: [
          'The Furniture',
          'You push it. It drifts off, bumps the wall, and comes back with an air of having been spoken to.'
        ]
      }
    },
    quibley: {
      at: [41.0, 23.9],
      name: 'Quibley and Penn, Accountants',
      label: 'Enter a counting-house (the lamps are still lit)',
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['bookcase', 0.7, 0.2, 'years'],
        ['bookcase2', 2.5, 0.2],
        ['strongbox', 7.6, 0.4, 'box'],
        ['readingDesk', 2, 2.4, 'q'],
        ['readingDesk', 4.9, 2.4, 'p'],
        ['readingDesk', 7.4, 2.4, 'j'],
        ['bookPile', 3.4, 3.6],
        ['bookPile', 6.1, 4.2],
        ['bookPile', 0.6, 3.4],
        ['catGinger', 8.1, 4.5, 'cat', 0.34],
        ['coinsS', 7.4, 4.6, null, 0.06],
        ['bookcase', 4.3, 0.2],
        ['bookcase', 5.7, 0.2],
        ['bookPile', 1.6, 4.4],
        ['bookPile', 3, 4.6],
        ['bookPile', 5, 3.8],
        ['ironBox', 8.4, 1.3],
        ['crateBooks', 0.6, 4.6, null, 0.36],
        ['bookPile', 3.4, 1.4],
        ['bookPile', 6, 1.5]
      ],
      who: [
        ['gd_h_quibley', 2, 2.8],
        ['gd_h_penn', 4.9, 2.8],
        ['gd_h_boy', 6.3, 2.7]
      ],
      read: {
        years: [
          'Forty Years of Books',
          'Balanced, balanced, balanced, balanced. You begin to see how it might matter to a person.'
        ],
        box: [
          'The Petty Cash',
          'There’s a slip inside the lid: "Tues. Tibbles, 1d." Nobody has looked at the lid.'
        ],
        q: [
          "Mr Quibley's Desk",
          'A page of sums. The same page of sums. The same page of sums, with a tear on it.'
        ],
        p: [
          "Miss Penn's Desk",
          'She’s drawn the penny. She has drawn it four hundred times. In the later ones it’s got a face.'
        ],
        j: [
          "The Junior's Desk",
          'A pen, a bun, and a notice he’s been practising: "Payable in advance". He’s spelt it right on the third go.'
        ],
        cat: ['A Fat Cat', '']
      }
    },
    smithy: {
      at: [5.9, 23.9],
      name: "Ferrow's Smithy",
      label: "Enter Ferrow's (ARMOUR, ANCHORS, HINGES)",
      size: [8, 5],
      wall: 'stone',
      floor: 'l',
      pieces: [
        ['amForge', 3.7, 0.6, 'forge', 0.34],
        ['weaponRack', 1.2, 0.2, 'rack'],
        ['strongbox', 7.2, 0.2, 'box'],
        ['anvilBlock', 3.7, 2.5, 'anvil', 0.24],
        ['washtub', 5.4, 1.2],
        ['workbench', 6.5, 2.7, 'bench'],
        ['crateForge', 0.8, 2.2, 'crate', 0.36],
        ['grindstone', 1.2, 4.1, null, 0.26],
        ['gdAnchor', 7.1, 4.6, 'anchor', 0.24]
      ],
      who: [['gd_h_ferrow', 4.8, 2.3]],
      read: {
        forge: [
          'The Forge',
          'Anvilfells work, on hire. There’s a small brass plate: PROPERTY OF HOUSE ASHCOMBE. Somebody has scratched out PROPERTY.'
        ],
        rack: [
          'Collected, or Not',
          'Bravos’ steel, in three rows, a house to a row. There’s a plank down between each, so that nothing touches.'
        ],
        box: ['The Strongbox', 'It’s for the rivets. In Gilden you lock up the rivets.'],
        anvil: [
          'The Anvil',
          'There’s a price on it. There’s a price on the hammer. There’s one on the stool.'
        ],
        bench: ['The Bench', 'A bill, half written: "To one dent, removed. To the dent, 2d."'],
        crate: ['A Crate', 'Ashcombe iron. It says THIS WAY UP on all six sides.'],
        anchor: [
          'An Anchor',
          'It’s in for repair. You’d like to know what an anchor hit. So would the insurers.'
        ]
      }
    },
    lodging: {
      at: [5.1, 29.9],
      name: "Big Annis's Seamen's Lodging",
      label: "Enter a seamen's lodging",
      size: [9, 5],
      wall: 'stone',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.4, 0.2, 'stew'],
        ['wineRack', 3.5, 0.2],
        ['cot', 5.4, 1.1, 'cots', 0.28],
        ['cot', 6.6, 1.1, null, 0.28],
        ['cot', 7.8, 1.1, null, 0.28],
        ['diningTable', 2.6, 3.1, 'table'],
        ['roundTable', 6.7, 3.3, 'noll'],
        ['chestOld', 0.7, 4.5, 'sea', 0.42],
        ['barrelsTrio', 8.2, 4.7, null, 0.3],
        ['ropeCoils', 2.6, 4.7, null, 0.28],
        ['lobsterPots', 0.6, 1.6, null, 0.28],
        ['bedrolls', 5.6, 4.7],
        ['crockery', 2.8, 0.8],
        ['gdAnchor', 8.4, 2.2, null, 0.22]
      ],
      who: [
        ['gd_h_annis', 1.7, 1.7],
        ['gd_h_noll', 7.9, 3]
      ],
      decor: [['maps', 6.7, 2.6, 5]],
      read: {
        stew: ["Annis's Stew", 'It looks back.'],
        cots: ['The Beds', '3d. a night, 2d. if you don’t mind who had it last, 1d. if they’re still in it.'],
        table: [
          'The Table',
          'Forty years of initials, and one very good carving of a whale. Somebody has added a hat.'
        ],
        noll: [
          'A Pot of Cold Tea',
          'He isn’t drinking it. There’s a brush in it, and it’s just the brown that paper goes.'
        ],
        sea: [
          "Somebody's Sea Chest",
          'Spare socks, a wooden duck, and four pennies tied up in a corner of a handkerchief with a knot that says "don’t".',
          { d: 4 }
        ]
      }
    },
    academy: {
      at: [50.1, 17.9],
      name: "Miss Pinchbeck's Academy",
      label: 'Enter: Academy for Young Persons (wipe your feet)',
      size: [9, 5],
      wall: 'panel',
      floor: 'w',
      pieces: [
        ['bookcase', 0.7, 0.2, 'books'],
        ['bookcase2', 2.5, 0.2],
        ['lectern', 4.6, 1, 'motto'],
        ['wardrobe', 6.5, 0.2, 'coats'],
        ['cupboard', 8, 0.2, 'silver'],
        ['pew2', 2.3, 3.3],
        ['pew2', 2.3, 4.4],
        ['rug', 5.9, 3.2],
        ['roundTable', 7.9, 3.2, 'homework'],
        ['tableBooks', 0.7, 1.8, null, 0.4],
        ['bookPile', 3.4, 1.4],
        ['strongbox', 8.4, 4.6],
        ['crockery', 7, 1.3],
        ['rockingChair', 7, 4.6]
      ],
      who: [
        ['gd_h_pinch', 5.6, 1.7],
        ['gd_h_dot', 5.2, 3.3],
        ['gd_h_tib', 6.6, 3.7]
      ],
      read: {
        books: [
          'The School Library',
          '"Manners for All Occasions." "The Art of Conversation." "Locks." "More Locks."'
        ],
        motto: ['The School Motto', 'In gold, over the lectern: A LADY LEAVES NO TRACE.'],
        coats: [
          "Visitors' Coats",
          'All their pockets have been turned out, and then turned very neatly back.'
        ],
        silver: ['The School Silver', 'Every spoon has a different crest on it.', { d: 60 }],
        homework: [
          'Homework',
          '"For Monday: one button, brass, from an officer of the Watch. NOT the same officer."'
        ]
      }
    },
    pry: {
      at: [36.6, 17.9],
      name: "Mistress Pry's House",
      label: 'Knock at a house (the curtain has just moved)',
      size: [7, 5],
      wall: 'plaster',
      floor: 'w',
      pieces: [
        ['hearthPot', 1.3, 0.2],
        ['bookcase', 5.7, 0.2, 'notes'],
        ['readingDesk', 3.5, 1.2, 'glass'],
        ['rockingChair', 2, 2.9],
        ['rug', 3.6, 3.6],
        ['bookPile', 5.8, 2.4, 'more'],
        ['bookPile', 6.3, 3.4],
        ['bookPile', 0.6, 4.2],
        ['catBlack', 5, 4.4, 'cat', 0.34],
        ['cupboard', 2.6, 0.2],
        ['bookPile', 4.9, 1.3],
        ['bookPile', 0.6, 1.5],
        ['bookPile', 4.4, 4.7],
        ['tableBooks', 0.8, 3.1, null, 0.4],
        ['crockery', 1.6, 1.2]
      ],
      who: [['gd_h_pry', 3.2, 2.1]],
      read: {
        notes: [
          'Notebooks',
          '"Number Nine: washing out, 8.04. Two sheets. THREE pillowcases." It’s underlined.'
        ],
        glass: [
          'A Brass Spyglass',
          'You look. Across the street, somebody is looking back at you with a spyglass. They wave.'
        ],
        more: ['More Notebooks', '"Self: in, all day." There’s one like it for every day of the year.'],
        cat: ['A Black Cat', 'It’s looking out of the window. It’s got a small notebook. No. It’s a mouse.']
      }
    }
  };

  // ── the neighbours: [front, name, their thing, its words, look, hours] ── (what they say is street.n0 …)
  const N = [
    [
      [38.7, 17.9],
      'Humphrey Curd',
      'm',
      'old',
      'peasant_man_1',
      'Ochre',
      'White',
      'barrelsTrio',
      'Cheese',
      'It’s cheese. There are eleven more in the bedroom. They’ve got the good mattress.'
    ],
    [
      [46, 17.9],
      'Mercy Scale',
      'f',
      'young',
      'peasant_woman_2',
      'Rose',
      'Brown',
      'cradle',
      'A Cradle',
      'There’s a price ticket on it. It’s been marked down.'
    ],
    [
      [20.8, 17.9],
      'Percival Quill-Low',
      'm',
      'middle',
      'mid_man_4',
      'Midnight',
      'Black',
      'readingDesk',
      'Half a Letter',
      '"Sir, I have the honour to inform you that you are a"'
    ],
    [
      [8, 23.9],
      'Old Gamaliel Dunn',
      'm',
      'old',
      'old_man_3',
      'Crimson',
      'Silver',
      'amLess',
      'A Handbell',
      'You ring it. He doesn’t look round.'
    ],
    [
      [52.2, 17.9],
      'Constance Vane',
      'f',
      'middle',
      'mid_woman_7',
      'Black',
      'Black',
      'letter',
      'A Letter in Cipher',
      'It’s not a very good cipher. It says "BUY EGGS".'
    ],
    [
      [22.1, 23.9],
      'Mistress Hobb',
      'f',
      'middle',
      'peasant_woman_3',
      'Forest',
      'Auburn',
      'cauldron',
      'A Cauldron',
      'New, with a ribbon on. "To our Nat. Do NOT melt this one."'
    ],
    [
      [46, 23.9],
      'Walter Plank',
      'm',
      'middle',
      'mid_man_6',
      'Russet',
      'Brown',
      'windKiteBlue',
      'A Share Certificate',
      'One plank, oak, third from the front. He’s had it framed in oak.'
    ],
    [
      [56.3, 23.9],
      'Judith Tumble',
      'f',
      'young',
      'young_woman_3',
      'Teal',
      'Copper',
      'crockery',
      'The Crockery',
      'It’s all chipped, and all in the same place.'
    ],
    [
      [10, 23.9],
      'Widow Pence',
      'f',
      'old',
      'old_woman_3',
      'Ash',
      'White',
      'coinsS',
      'Two Piles of Coins',
      'Heads this side. Tails that side. One in the middle, on its own, under a glass.',
      { d: 9 }
    ],
    [
      [60.9, 23.9],
      'Augustus Lack',
      'm',
      'middle',
      'mid_man_2',
      'Violet',
      'Brown',
      'scrollPinned',
      'A Receipt, Framed',
      '"Received with thanks: one clock, two hams, his good hat."'
    ],
    [
      [3, 29.9],
      'Mistress Lark',
      'f',
      'middle',
      'mid_woman_5',
      'Crimson',
      'Blonde',
      'wardrobe',
      'A Wardrobe',
      'Two of everything. One of each is wanted in four towns.'
    ],
    [
      [25, 29.9],
      'Bartholomew Rise',
      'm',
      'young',
      'young_man_3',
      'Ochre',
      'Blonde',
      'bookPile',
      'The System',
      'Four hundred pages, and the last one says "Therefore: turnips."'
    ],
    [
      [40.1, 29.9],
      'Martha Dram',
      'f',
      'old',
      'old_woman_2',
      'Midnight',
      'Silver',
      'strongbox',
      'A Tray of Little Weights',
      'You can’t tell which one it is. You weigh them all, and feel oddly cheated.'
    ],
    [
      [50.1, 29.9],
      'Crispin Flutter',
      'm',
      'old',
      'mid_man_8',
      'Teal',
      'White',
      'roundTable',
      'A House of Cards',
      'You don’t breathe.'
    ],
    [
      [58, 29.9],
      'Sukey Brush',
      'f',
      'young',
      'peasant_woman_4',
      'Russet',
      'Black',
      'workbench',
      'Price Tickets',
      '"A penny." "Tuppence." "Ask."'
    ],
    [
      [60, 36.9],
      'Hamnet Trotter',
      'm',
      'middle',
      'peasant_man_3',
      'Forest',
      'Copper',
      'pantry',
      'An Empty Sty, Indoors',
      'Clean straw, a blue ribbon, and a small framed picture of a pig.'
    ]
  ];
  // what they say: the first the first time, the other after
  const STREET = [
    dlg.list('street.n0'),
    dlg.list('street.n1'),
    dlg.list('street.n2'),
    dlg.list('street.n3'),
    dlg.list('street.n4'),
    dlg.list('street.n5'),
    dlg.list('street.n6'),
    dlg.list('street.n7'),
    dlg.list('street.n8'),
    dlg.list('street.n9'),
    dlg.list('street.n10'),
    dlg.list('street.n11'),
    dlg.list('street.n12'),
    dlg.list('street.n13'),
    dlg.list('street.n14'),
    dlg.list('street.n15')
  ];
  const PEOPLE = {};
  const P = (home, name, sex, age, fig, robe, hair, o) => {
    PEOPLE['gd_h_' + (o.id || home)] = Object.assign(
      { home, name, sex, age, fig, robe, hair, hours: [[8, 21]] },
      o
    );
  };
  P('gavell', 'Barnabas Gavell', 'm', 'middle', 'mid_man_8', 'Violet', 'Silver', {
    trim: 'Gold',
    title: 'Barnabas Gavell, Auctioneer',
    hours: [[9, 22]]
  });
  P('fipps', 'Mrs Fipps', 'f', 'old', 'old_woman_2', 'Russet', 'White', {
    trim: 'Black',
    title: 'Mrs Fipps, Landlady',
    hours: [[7, 22]]
  });
  P('fipps', 'Ambrose Tallow', 'm', 'middle', 'mid_man_4', 'Black', 'Black', {
    id: 'tallow',
    title: 'Ambrose Tallow, the Late',
    hours: [[9, 17]],
    ghost: true
  });
  P('smithy', 'Lambert Ferrow', 'm', 'middle', 'mid_man_2', 'Ash', 'Black', {
    id: 'ferrow',
    trim: 'Black',
    title: 'Lambert Ferrow, Armourer',
    hours: [[0, 24]]
  });
  P('bell', 'Mrs Bellweather', 'f', 'old', 'mid_woman_5', 'Violet', 'White', {
    trim: 'Silver',
    hours: [[9, 22]]
  });
  P('tench', 'Jago Tench', 'm', 'middle', 'mid_man_7', 'Ash', 'Brown', {
    trim: 'Black',
    title: 'Jago Tench, Ropes and Tar',
    hours: [[7, 23]]
  });
  P('sprake', 'Nance Perrin', 'f', 'middle', 'mid_woman_7', 'Black', 'Brown', {
    trim: 'Black',
    id: 'nance',
    title: 'Nance Perrin, Housekeeper'
  });
  P('sprake', 'Kit Sprake', 'm', 'young', 'young_man_3', 'Teal', 'Auburn', {
    id: 'kit',
    title: "Kit Sprake, the Captain's Nephew"
  });
  P('sprake', 'Mr Lovelock', 'm', 'middle', 'mid_man_2', 'Rose', 'Silver', {
    trim: 'Gold',
    id: 'love',
    title: "Mr Lovelock, the Captain's Partner"
  });
  P('daube', 'Ottoline Daube', 'f', 'middle', 'mid_woman_2', 'Ochre', 'Auburn', {
    trim: 'Scarlet',
    title: 'Ottoline Daube, Painter',
    hours: [[8, 20]]
  });
  P('tansy', 'Tansy Whirligig', 'f', 'young', 'young_woman_4', 'Teal', 'Copper', {
    h: 0.62,
    hours: [[7, 23]]
  });
  P('quibley', 'Mr Quibley', 'm', 'old', 'old_man_3', 'Black', 'White', { trim: 'Black', hours: [[0, 24]] });
  P('quibley', 'Miss Penn', 'f', 'middle', 'mid_woman_5', 'Midnight', 'Brown', {
    trim: 'Black',
    id: 'penn',
    hours: [[0, 24]]
  });
  P('quibley', 'The Junior', 'm', 'young', 'young_man_3', 'Ash', 'Brown', {
    trim: 'Black',
    id: 'boy',
    h: 0.86,
    hours: [[0, 24]]
  });
  P('lodging', 'Big Annis', 'f', 'middle', 'mid_woman_3', 'Russet', 'Copper', {
    trim: 'Black',
    id: 'annis',
    h: 1.12,
    hours: [[6, 23]]
  });
  P('lodging', 'Noll Tregear', 'm', 'old', 'old_man_2', 'Midnight', 'White', {
    trim: 'Copper',
    id: 'noll',
    title: 'Noll Tregear, Old Salt',
    hours: [[8, 23]]
  });
  P('academy', 'Miss Pinchbeck', 'f', 'old', 'old_woman_3', 'Black', 'Silver', {
    trim: 'Silver',
    id: 'pinch',
    hours: [[8, 21]]
  });
  P('academy', 'Dot', 'f', 'young', 'young_woman_3', 'Rose', 'Blonde', {
    trim: 'Bone',
    id: 'dot',
    title: 'Dot, a Young Person',
    h: 0.68,
    hours: [[8, 20]]
  });
  P('academy', 'Tib', 'f', 'young', 'young_woman_4', 'Forest', 'Black', {
    trim: 'Bone',
    id: 'tib',
    title: 'Tib, a Young Person',
    h: 0.62,
    hours: [[8, 20]]
  });
  P('pry', 'Mistress Pry', 'f', 'old', 'old_woman_2', 'Forest', 'Silver', {
    trim: 'Copper',
    hours: [[6, 23]]
  });

  // a neighbour's room: a hearth, a table, a bed, and their one thing, each in its own order
  const BACK = [
    ['hearthPot', 'cupboard', 'bookcase'],
    ['wardrobe', 'hearthPot', 'pantry'],
    ['cupboard', 'jarShelf', 'hearthPot'],
    ['bookcase', 'hearthPot', 'wardrobe']
  ];
  const SPARE = [
    [
      ['rockingChair', 0.6, 3.2],
      ['herbs', 2.1, 0.1],
      ['catTabby', 4.7, 3.7, 0.34],
      ['bookPile', 5.6, 3]
    ],
    [
      ['spinningWheel', 0.6, 3.4],
      ['sacksGrain', 5.5, 3.6, 0.28],
      ['crockery', 4.4, 0.7]
    ],
    [
      ['washtub', 0.6, 3.4],
      ['crateBooks', 5.5, 3.6, 0.36],
      ['pouch', 1.7, 0.6],
      ['herbs', 4, 0.1]
    ],
    [
      ['barrelsTrio', 0.7, 3.5, 0.28],
      ['rockingChair', 5.4, 3.5],
      ['catSleeping', 4.2, 3.4, 0.36],
      ['bookPile', 2, 0.6]
    ]
  ];
  const HOURS = [
    [[7, 21]],
    [
      [7, 12],
      [14, 22]
    ],
    [[16, 23]],
    [[8, 20]]
  ];
  N.forEach(([at, name, sex, age, fig, robe, hair, kind, title, text, loot], i) => {
    const id = 'n' + i,
      flip = i % 2,
      x = u => (flip ? 6 - u : u),
      thing = kind === 'amLess' ? 'crockery' : kind,
      big = ['readingDesk', 'wardrobe', 'pantry', 'workbench', 'roundTable'].includes(thing);
    HOUSES[id] = {
      at,
      name: name + "'s House",
      size: [6, 4],
      wall: ['plaster', 'panel', 'plaster', 'stone'][i % 4],
      floor: ['w', 'w', 'y', 'l'][(i * 3) % 4],
      pieces: [
        ...BACK[i % 4].map((k, j) => [k, x(1.1 + j * 1.9), 0.2, null, k === 'jarShelf' ? 0.26 : undefined]),
        ['rug', 3.1, 2.7],
        ['bed', x(5.3), 2.2],
        ...(thing === 'roundTable' ? [] : [['roundTable', x(1), 2.1]]),
        [
          thing,
          x(big ? 2.7 : 2),
          big ? 1.5 : 3.6,
          'thing',
          { barrelsTrio: 0.3, windKiteBlue: 0.2, coinsS: 0.2, letter: 0.13, cauldron: 0.24 }[thing]
        ],
        ...SPARE[i % 4].map(([k, u, y, sc]) => [k, x(u), y, null, sc])
      ],
      who: [['gd_h_' + id, x(3.9), 2.2]],
      read: { thing: loot ? [title, text, loot] : [title, text] }
    };
    PEOPLE['gd_h_' + id] = { home: id, name, sex, age, hours: HOURS[(i * 3) % 4] };
    // some in the peasants' own art, the rest painted
    Object.assign(
      PEOPLE['gd_h_' + id],
      /^peasant/.test(fig)
        ? { src: 'sprites/folk/' + fig + '.png' }
        : { fig, robe, hair, trim: ['Black', 'Copper', 'Bone'][i % 3] }
    );
  });

  // ── what every town's houses share (js/town_houses.js) ──
  const H_ = TownHouses.make({
    town: TOWN,
    tag: 'gdh:',
    quest: 'gdh',
    HOUSES,
    PEOPLE,
    fronts: /^(gdHouse\d|countingHouse)$/,
    elem: 'water',
    standIn: LAST,
    guard: 'An Officer of the Watch',
    minds: r => !['gd_h_tallow', 'gd_h_dot', 'gd_h_tib', 'gd_h_boy', 'gd_h_love', 'gd_h_kit'].includes(r),
    shame: api => {
      const G = window.ExploreGilden && ExploreGilden._core;
      if (G) for (const h of ['ashcombe', 'varenne', 'quarrender']) G.shift(api, h, -1);
      api.toast(dlg('fine.bad-debt'));
    },
    marks,
    words: {
      asleep: () => dlg('home.asleep'),
      nobody: () => dlg('home.nobody'),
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
  const kind = api => (api.approve('house_kind'), api.compXp(15));
  const crown = 240;

  // the stories' marks on a room, as it's laid out
  function marks(id, L, q, api) {
    if (id === 'daube' && q.portrait && api.heroImg && api.heroImg())
      L.decor.push(['portrait', 6.7, 4.5, { hero: api.heroImg(), look: q.portrait, w: 40 }, 'mine']);
    if (id === 'daube' && q.portrait) L.decor = L.decor.filter(d => !d[3].blank);
    if (id === 'tansy') {
      const up = !q.tansy || q.tansy === 'up';
      const ups = q.tansy === 'up' ? L.floats.slice(-1) : L.floats;
      L.pieces = L.pieces.concat(
        L.floats.map(p => (up && ups.includes(p) ? [p[0], p[1], p[2], p[3], p[4], { float: 26 }] : p))
      );
      // she's off the floor with the rest of it, and still hopping once it's down
      L.who = L.who.map(w => [w[0], w[1], w[2], q.tansy ? { hop: 7 } : { hover: 14 }]);
      if (!q.tansy) for (const p of L.floats.slice(0, 3)) L.decor.push(['rope', p[1] + 0.25, p[2] + 0.1, 34]);
    }
    if (id === 'fipps' && (q.ghost === 'free' || q.ghost === 'gone'))
      L.who = L.who.filter(w => w[0] !== 'gd_h_tallow');
    if (id === 'sprake' && q.parrot === 'done') L.who = L.who.filter(w => w[0] !== 'gd_h_love');
    if (id === 'sprake' && q.parrot === 'known') L.who = L.who.filter(w => w[0] !== 'gd_h_love');
    if ((id === 'bell' || id === 'tench') && q.salt === 'told') L.who = [];
  }

  const absent = (n, api) => {
    if (n.role === 'gd_h_love' && Q(api).parrot === 'known') return true;
    return whereIs(n.role, api) !== 'in';
  };

  // the great houses, the offices and the warehouses do their business outside
  const SHUT = {
    ashcombe: dlg('knocking.ashcombe'),
    varenne: dlg('knocking.varenne'),
    quarrender: dlg('knocking.quarrender'),
    vellacourt: dlg('knocking.vellacourt'),
    customs: dlg('knocking.customs'),
    charterhouse: dlg('knocking.charter'),
    shipping: dlg('knocking.shipping'),
    skyOffice: dlg('knocking.skyOffice'),
    cargo: dlg('knocking.cargo')
  };
  // the doors that only answer through the letterbox: every front nobody above lives behind
  function knock(o) {
    if (o.lore === 'saltpurse') return null;
    if (o.lore in SHUT) return { label: '✊ Knock', text: SHUT[o.lore] };
    const L = dlg.list('knocking.through-the-door'),
      n = Math.round(o.x / 7 + o.y * 3);
    return { label: '✊ Knock', text: L[n % L.length] };
  }

  // ── coming in ──
  function onMap(api) {
    const q = Q(api);
    if (houseOf(api) && api.mapId().endsWith('#h_bell') && q.salt === 'told')
      api.toast(dlg('wardrobe.nailed-up'));
    else if (H_.arrive(api)) return;
    if (api.mapId() === TOWN && q.map === 1) stones(api);
  }

  // ── things ──
  function inspect(o, api) {
    const L = o.lore || '';
    if (L.startsWith('dq:gs_')) return stone(api, L.slice(6));
    if (!L.startsWith('gdh:')) return false;
    const id = houseOf(api),
      key = L.slice(4),
      q = Q(api);
    if (!id || !HOUSES[id].read[key]) return false;
    const at = id + ':' + key,
      S = {
        'sprake:bird': () => bird(api, q),
        'sprake:light': () => painting(api, q),
        'bell:wardrobe': () => wardrobe(api, q),
        'tench:cupboard': () => cupboard(api, q),
        'quibley:cat': () => cat(api, q),
        'daube:mine': () => admire(api, q, dlg('painter.seen')),
        'fipps:bed': () => (q.ghost === 'free' ? bed(api) : H_.read(o, api, id, key))
      }[at];
    if (S) S();
    else H_.read(o, api, id, key);
    return true;
  }
  // a little explorer: the parrot, the loose stones and your own picture; the rest is to look at
  function kidInspect(o, api) {
    const L = o.lore || '';
    return L.startsWith('dq:gs_') || (L.startsWith('gdh:') && ['bird', 'mine'].includes(L.slice(4)))
      ? inspect(o, api)
      : false;
  }
  const kidChoices = (n, api) => {
    const q = Q(api);
    if (n.role === 'gd_h_daube') return [{ label: dlg('painter.sit-free'), fn: () => sit(api, q, true) }];
    if (n.role === 'gd_h_tansy' && !q.tansy)
      return [
        {
          label: dlg('tansy.let-go'),
          fn: () =>
            api.dialog(PEOPLE.gd_h_tansy.name, dlg('tansy.kid'), [
              { label: dlg('tansy.kid-yes'), fn: () => letGo(api, q) },
              { label: dlg('tansy.kid-no') }
            ])
        }
      ];
    if (n.role === 'gd_h_noll' && !q.map)
      return [{ label: dlg('lodging.have-map'), fn: () => giveMap(api, q) }];
    if (n.role === 'gd_h_gavell')
      return [
        { label: dlg('auction.bid'), fn: () => window.ExploreKids && ExploreKids.run(api, 'auction', {}) }
      ];
    return [];
  };

  // ── talk ──
  function talk(n, api) {
    const r = n.role,
      q = Q(api),
      say = (t, ch) => api.dialog(H_.title(r), t, ch || []),
      bye = { label: dlg('home.bye') },
      new_ = !q.met[r];
    const ns = /^gd_h_n(\d+)$/.exec(r);
    if (ns) {
      const L = STREET[ns[1]]; // the first the first time, and the other after
      say(new_ ? L[0] : L[1]);
    } else
      ({
        gd_h_gavell: () => gavell(api, q, say, bye, new_),
        gd_h_ferrow: () => ferrow(api, q, say, new_),
        gd_h_fipps: () => fipps(api, q, say),
        gd_h_tallow: () => tallow(api, q, say),
        gd_h_bell: () => bell(api, q, say, new_),
        gd_h_tench: () => tench(api, q, say),
        gd_h_nance: () => heir(api, q, say, r, new_),
        gd_h_kit: () => heir(api, q, say, r),
        gd_h_love: () => heir(api, q, say, r),
        gd_h_daube: () => daube(api, q, say, new_),
        gd_h_tansy: () => tansy(api, q, say),
        gd_h_quibley: () => quibley(api, q, say, new_),
        gd_h_penn: () => (q.penny === 'done' ? say(dlg('penny.after')) : say(dlg('penny.penn'))),
        gd_h_boy: () => (q.penny === 'done' ? say(dlg('penny.after')) : say(dlg('penny.boy'))),
        gd_h_annis: () => say(dlg('lodging.annis')),
        gd_h_noll: () => noll(api, q, say, bye),
        gd_h_pinch: () => pinch(api, q, say, new_),
        gd_h_dot: () => say(dlg('academy.pupil', { who: 'Dot' })),
        gd_h_tib: () => say(dlg('academy.pupil', { who: 'Tib' })),
        gd_h_pry: () => pry(api, q, say, new_)
      })[r]();
    q.met[r] = true;
    api.save();
    return true;
  }

  // ── Ferrow, by the Ore Gate: mends broken armour ──
  function ferrow(api, q, say, new_) {
    const L = dlg.list('smithy.again');
    say(new_ ? dlg('smithy.first') : L[(q.ferrow = (q.ferrow || 0) + 1) % L.length], api.mendChoices());
  }

  // ── the Blind Auction: q.sale = the game day of your last sitting, q.best ──
  const today = api => Math.floor(api.elapsed() / DAY);
  function gavell(api, q, say, bye, new_) {
    const shut = q.sale === today(api);
    say(new_ ? dlg('auction.first') : dlg('auction.again'), [
      {
        label: dlg('auction.bid'),
        disabled: shut || api.purse() < 6,
        fn: () => {
          api.hold(true);
          BlindAuction.play({ purse: api.purse() })
            .finally(() => api.hold(false))
            .then(r => {
              if (!r) return;
              q.sale = today(api);
              api.addMoney(r.sum);
              const sum = Money.say(Math.abs(r.sum));
              if (r.sum > (q.best || 0)) {
                q.best = r.sum;
                api.toast(dlg('auction.best', { sum }));
              }
              api.passTime(60);
              api.save();
              say(
                r.sum > 0
                  ? dlg('auction.up', { sum })
                  : r.sum < 0
                    ? dlg('auction.down', { sum })
                    : dlg('auction.level')
              );
            });
        }
      },
      { label: dlg('auction.how'), fn: () => say(dlg('auction.rules'), [{ label: dlg('auction.later') }]) },
      { label: dlg('auction.later') }
    ]);
    if (shut) api.toast(dlg('auction.tomorrow'));
  }

  // ── the lodger: q.ghost = undefined | 'told' (his item) | 'receipt' | 'free' | 'gone' (unmade) ──
  function fipps(api, q, say) {
    if (q.ghost === 'free') return say(dlg('ghost.fipps-after'));
    if (q.ghost === 'gone') return say(dlg('ghost.fipps-unmade'));
    if (q.asked) return say(dlg('ghost.fipps-waiting'));
    q.asked = true;
    say(dlg('ghost.fipps-first'), [
      { label: dlg('ghost.ill-talk-to-him') },
      {
        label: dlg('ghost.ill-move-him'),
        fn: () => {
          q.force = true;
          api.save();
          say(dlg('ghost.fipps-force'));
        }
      },
      { label: dlg('ghost.not-my-line') }
    ]);
  }
  function tallow(api, q, say) {
    const unmake = q.force
      ? [
          {
            label: dlg('ghost.unmake'),
            fn: () =>
              unweave(api, ok => {
                if (!ok) return api.toast(dlg('ghost.unmake-fails'));
                q.ghost = 'gone';
                api.addMoney(PRICE.cut);
                api.approve('house_cruel');
                api.save();
                api.dialog(PEOPLE.gd_h_tallow.name, dlg('ghost.unmade'));
                rebuildSoon(api);
              }) || api.toast(dlg('ghost.cant-unmake'))
          }
        ]
      : [];
    if (q.ghost === 'receipt')
      return say(dlg('ghost.tallow-waiting'), [
        {
          label: dlg('ghost.heres-the-receipt'),
          fn: () => {
            q.ghost = 'free';
            kind(api);
            api.save();
            api.dialog(PEOPLE.gd_h_tallow.name, dlg('ghost.tallow-receipt'));
            api.toast(dlg('ghost.lease-yours'));
            rebuildSoon(api);
          }
        }
      ]);
    if (q.ghost === 'told')
      return say(dlg('ghost.tallow-waiting'), unmake.concat({ label: dlg('ghost.leave-him') }));
    say(dlg('ghost.tallow-first'), [
      {
        label: dlg('ghost.what-item'),
        fn: () =>
          say(dlg('ghost.tallow-item'), [
            {
              label: dlg('ghost.ill-pay-it'),
              fn: () => {
                q.ghost = 'told';
                api.save();
                api.toast(dlg('ghost.go-to-mag'));
              }
            }
          ])
      },
      ...unmake,
      { label: dlg('ghost.leave-him') }
    ]);
  }
  // a dispel cast for real, in whatever you know; false if you know none
  function unweave(api, cb) {
    const m = api.magic();
    if (m && !(m.cats || []).includes('dispel')) return false;
    api.practise({ cat: 'dispel', elem: api.homeElem() || 'arcane', tier: 1 }).then(cb);
    return true;
  }
  // once the box is closed: the room as it is now
  function rebuildSoon(api) {
    const at = api.mapId(),
      t = setInterval(() => {
        if (api.mapId() !== at) return clearInterval(t);
        if (!api.calm()) return;
        clearInterval(t);
        rebuild(api);
      }, 250);
  }
  const bed = api =>
    api.dialog('Your Room', dlg('ghost.fipps-after'), [api.bedChoice(0, ''), { label: dlg('home.bye') }]);

  // ── the wardrobe: q.salt = undefined | 'seen' | 'kind' | 'cut' | 'told'; q.shelf = {day, n} ──
  function through(api, q, to) {
    if (!q.salt) q.salt = 'seen';
    api.save();
    const spec = H_.specOf(api, to);
    api
      .fadeThrough(() => api.passTime(20), 300)
      .then(() =>
        api.enterHome(spec).then(() => {
          if (to === 'tench') api.toast(dlg('wardrobe.through'));
        })
      );
  }
  function wardrobe(api, q) {
    if (q.salt === 'told') return api.dialog('A Large Wardrobe', dlg('wardrobe.nailed-up'));
    api.dialog('A Large Wardrobe', dlg('wardrobe.into-wardrobe'), [
      { label: dlg('wardrobe.go-down'), fn: () => through(api, q, 'tench') },
      { label: dlg('wardrobe.shut-it') }
    ]);
  }
  function cupboard(api, q) {
    if (!q.salt || q.salt === 'told') return api.dialog(...HOUSES.tench.read.cupboard);
    api.dialog(...HOUSES.tench.read.cupboard, [
      { label: dlg('wardrobe.home-again'), fn: () => through(api, q, 'bell') },
      { label: dlg('wardrobe.shut-it') }
    ]);
  }
  function bell(api, q, say, new_) {
    if (q.salt === 'kind' || q.salt === 'cut') return say(dlg('wardrobe.bell-after'));
    if (q.salt !== 'seen')
      return say(new_ ? dlg('wardrobe.bell-first') : dlg('wardrobe.bell-again'), [
        { label: dlg('wardrobe.the-sand'), fn: () => say(dlg('wardrobe.bell-sand')) },
        { label: dlg('wardrobe.lovely-tea') }
      ]);
    say(dlg('wardrobe.bell-knows'), [
      {
        label: dlg('wardrobe.say-nothing'),
        fn: () => {
          q.salt = 'kind';
          kind(api);
          api.save();
          api.toast(dlg('wardrobe.mended'));
          say(dlg('wardrobe.bell-kind'));
        }
      },
      {
        label: dlg('wardrobe.a-cut'),
        fn: () => {
          q.salt = 'cut';
          api.addMoney(PRICE.cut);
          api.approve('house_cruel');
          api.save();
          api.toast(dlg('wardrobe.cut-taken'));
          say(dlg('wardrobe.bell-cut'));
        }
      },
      {
        label: dlg('wardrobe.tell-hask'),
        fn: () => {
          api.toast(dlg('wardrobe.go-to-hask'));
          say(dlg('wardrobe.bell-shop-worry'));
        }
      },
      { label: dlg('wardrobe.think-about-it') }
    ]);
  }
  function tench(api, q, say) {
    if (q.salt === 'kind') return shop(api, q, say);
    if (q.salt && !q.tenchMet) {
      q.tenchMet = true;
      return say(dlg('wardrobe.tench-first'));
    }
    say(dlg('wardrobe.tench-front'), [
      { label: dlg('wardrobe.whats-in-the-cupboard'), fn: () => say(dlg('wardrobe.tench-cupboard')) },
      { label: dlg('wardrobe.just-looking') }
    ]);
  }
  function shop(api, q, say) {
    if (!q.shelf || q.shelf.day !== today(api)) q.shelf = { day: today(api), n: SHELF };
    const buy = (item, price) => () => {
      api.addMoney(-price);
      api.addItem(item, 1);
      q.shelf.n--;
      api.save();
      api.toast(q.shelf.n ? dlg('wardrobe.sold') : dlg('wardrobe.sold-out'));
      if (q.shelf.n) shop(api, q, say);
    };
    const off = p => q.shelf.n < 1 || api.purse() < p;
    say(dlg('wardrobe.tench-family'), [
      {
        label: dlg('wardrobe.buy-potion', { price: Money.short(PRICE.potion) }),
        disabled: off(PRICE.potion),
        fn: buy('potion', PRICE.potion)
      },
      {
        label: dlg('wardrobe.buy-remedy', { price: Money.short(PRICE.remedy) }),
        disabled: off(PRICE.remedy),
        fn: buy('remedyLesser', PRICE.remedy)
      },
      { label: dlg('wardrobe.nothing-today') }
    ]);
  }
  // what comes into other people's talk: the pie (Mag Thrush), the salt (the Harbourmaster)
  function interrupts(n, api) {
    if (api.kid()) return false;
    const q = Q(api);
    if (n.role === 'gd_fishwife' && q.ghost === 'told') {
      if (api.purse() < 3) return false;
      api.dialog('Mag Thrush', dlg('ghost.mag-pie'), [
        {
          label: dlg('ghost.ill-take-it-to-him'),
          fn: () => {
            q.ghost = 'receipt';
            api.addMoney(-3);
            api.toast(dlg('ghost.have-receipt'));
            api.save();
          }
        }
      ]);
      return true;
    }
    if (n.role === 'gd_harbour' && q.salt === 'seen' && q.hask !== today(api)) {
      q.hask = today(api);
      const name = 'Captain Hask, the Harbourmaster';
      api.dialog(name, dlg('wardrobe.about-the-salt'), [
        {
          label: dlg('wardrobe.tell-salt'),
          fn: () => {
            q.salt = 'told';
            api.addMoney(crown);
            if (window.ExploreGilden) ExploreGilden._core.shift(api, 'varenne', 1);
            api.toast(dlg('wardrobe.told-done'));
            api.save();
            api.dialog(name, dlg('wardrobe.hask-told'));
          }
        },
        {
          label: dlg('wardrobe.never-mind-salt'),
          fn: () => window.ExploreGilden && ExploreGilden.talk(n, api)
        }
      ]);
      return true;
    }
    return false;
  }

  // ── the parrot: q.parrot = undefined | 'met' | 'known' (who) | 'done' (the will); q.clue ──
  function heir(api, q, say, r, new_) {
    const P_ = q.parrot;
    if (P_ === 'done') return say(r === 'gd_h_kit' ? dlg('parrot.kit-after') : dlg('parrot.nance-after'));
    if (!P_) q.parrot = 'met';
    const word =
      r === 'gd_h_nance'
        ? new_
          ? dlg('parrot.nance-first')
          : dlg('parrot.perrin-word')
        : r === 'gd_h_kit'
          ? dlg('parrot.kit-word')
          : dlg('parrot.love-word');
    if (P_ === 'known') {
      api.toast(dlg('parrot.now-the-will'));
      return say(word);
    }
    say(word, [
      ...(q.heard ? [{ label: dlg('parrot.i-know-who'), fn: () => accuse(api, q) }] : []),
      { label: dlg('parrot.ill-ask-the-bird') }
    ]);
  }
  function bird(api, q) {
    const name = HOUSES.sprake.read.bird[0];
    if (!q.parrot) q.parrot = 'met';
    if (q.parrot === 'done') return api.dialog(name, dlg('parrot.bird-after'));
    const ask = t =>
      api.dialog(
        name,
        t,
        [
          ['say-will', dlg('parrot.say-will'), dlg('parrot.bird-will')],
          ['say-kit', dlg('parrot.say-kit'), dlg('parrot.bird-kit')],
          ['say-nance', dlg('parrot.say-nance'), dlg('parrot.bird-nance')],
          ['say-lovelock', dlg('parrot.say-lovelock'), dlg('parrot.bird-lovelock')],
          ['say-biscuit', dlg('parrot.say-biscuit'), dlg('parrot.bird-biscuit')]
        ]
          .map(([id, label, says]) => ({
            label,
            fn: () => {
              if (!api.kid()) q.heard = true;
              if (id === 'say-lovelock' && !q.clue && !api.kid()) {
                q.clue = true;
                api.toast(dlg('parrot.clue'));
              }
              api.save();
              ask(says);
            }
          }))
          .concat({ label: dlg('parrot.enough') })
      );
    ask(dlg('parrot.bird'));
  }
  function accuse(api, q) {
    const say = (t, ch) => api.dialog("Captain Sprake's Parlour", t, ch || []);
    const done = t => {
      q.parrot = 'known';
      api.save();
      api.toast(dlg('parrot.now-the-will'));
      say(t);
      rebuildSoon(api);
    };
    say(dlg('parrot.accuse'), [
      { label: dlg('parrot.accuse-nance'), fn: () => done(dlg('parrot.wrong', { who: 'Nance' })) },
      { label: dlg('parrot.accuse-kit'), fn: () => done(dlg('parrot.wrong', { who: 'Kit' })) },
      {
        label: dlg('parrot.accuse-lovelock'),
        fn: () => {
          q.sharp = true;
          kind(api);
          done(dlg('parrot.right'));
        }
      },
      { label: dlg('parrot.not-sure') }
    ]);
  }
  function painting(api, q) {
    const name = 'The Harbour Light';
    if (q.parrot === 'done') return api.dialog(name, dlg('parrot.painting'));
    api.dialog(name, dlg('parrot.painting'), [
      {
        label: dlg('parrot.look-behind'),
        fn: () => {
          if (q.parrot !== 'known') return api.dialog('Mr Lovelock', dlg('parrot.painting-early'));
          q.parrot = 'done';
          api.addMoney(crown);
          api.compXp(15);
          api.save();
          api.toast(dlg('parrot.will-done'));
          api.dialog("The Captain's Will", dlg('parrot.will'));
        }
      },
      { label: dlg('parrot.leave-the-picture') }
    ]);
  }

  // ── your portrait: q.portrait = the look it was done in ──
  function daube(api, q, say, new_) {
    say(new_ ? dlg('painter.first') : q.portrait ? dlg('painter.kept') : dlg('painter.again'), [
      {
        label: dlg('painter.sit', { price: Money.short(PRICE.portrait) }),
        disabled: api.purse() < PRICE.portrait,
        fn: () => sit(api, q)
      },
      { label: dlg('painter.those-three'), fn: () => say(dlg('painter.three')) },
      { label: dlg('painter.no-thanks') }
    ]);
  }
  function admire(api, q, said) {
    api.hold(true);
    return HomeArt.show({ hero: api.heroImg(), look: q.portrait }, said, dlg('painter.step-back')).finally(
      () => api.hold(false)
    );
  }
  function sit(api, q, free) {
    const say = (t, ch) => api.dialog(PEOPLE.gd_h_daube.name, t, ch || []);
    const as = (look, label, said) => ({
      label,
      fn: () => {
        if (!free) api.addMoney(-PRICE.portrait);
        q.portrait = look;
        api.toast(dlg('painter.sitting'));
        api
          .fadeThrough(() => api.passTime(120), 900)
          .then(() => rebuild(api))
          .then(() => new Promise(r => setTimeout(r, 1200)))
          .then(() => {
            api.save();
            api.toast(dlg('painter.hung'));
            admire(api, q, said);
          });
      }
    });
    say(dlg('painter.how'), [
      as('heroic', dlg('painter.heroic'), dlg('painter.done-heroic')),
      as('wise', dlg('painter.wise'), dlg('painter.done-wise')),
      as('rich', dlg('painter.rich'), dlg('painter.done-rich')),
      as('honest', dlg('painter.honest'), dlg('painter.done-honest'))
    ]);
  }

  // ── the house that wants to be up: q.tansy = undefined | 'down' (settled) | 'up' (flown) ──
  function tansy(api, q, say) {
    if (q.tansy) return say(q.tansy === 'up' ? dlg('tansy.after-up') : dlg('tansy.after-down'));
    say(dlg('tansy.first'), [
      {
        label: dlg('tansy.whats-happening'),
        fn: () =>
          say(dlg('tansy.explains'), [
            {
              label: dlg('tansy.settle-it'),
              fn: () =>
                unweave(api, ok => {
                  if (!ok) return api.toast(dlg('tansy.settle-fails'));
                  q.tansy = 'down';
                  api.addMoney(Money.s(10));
                  kind(api);
                  api.save();
                  say(dlg('tansy.settled'));
                  rebuildSoon(api);
                }) || api.toast(dlg('tansy.cant-settle'))
            },
            { label: dlg('tansy.let-go'), fn: () => letGo(api, q) },
            { label: dlg('tansy.let-me-think') }
          ])
      },
      { label: dlg('tansy.lovely-home') }
    ]);
  }
  function letGo(api, q) {
    const say = (t, ch) => api.dialog(PEOPLE.gd_h_tansy.name, t, ch || []);
    say(dlg('tansy.goes-up'), [
      {
        label: dlg('tansy.look-out'),
        fn: () => {
          api.hold(true);
          HomeArt.flight(dlg('tansy.up-there'), dlg('tansy.come-down'))
            .finally(() => api.hold(false))
            .then(() => {
              q.tansy = 'up';
              api.addSpill('air', 3);
              api.passTime(60);
              if (api.kid() && window.Cards) Cards.give(api);
              api.compXp(15);
              api.save();
              rebuild(api).then(() =>
                setTimeout(() => {
                  say(dlg('tansy.comes-down'));
                  api.toast(dlg('tansy.up-done'));
                }, 900)
              );
            });
        }
      }
    ]);
  }

  // ── the penny: q.penny = undefined | 'met' | 'cat' (read the saucer) | 'over' (yours slipped in) | 'done' ──
  function quibley(api, q, say, new_) {
    if (q.penny === 'done') return say(dlg('penny.after'));
    if (!q.penny) q.penny = 'met';
    const answer = {
      label: dlg('penny.found-it'),
      fn: () => {
        q.penny = 'done';
        api.addMoney(Money.s(5) + (q.slipped ? 1 : 0)); // and your own back
        kind(api);
        api.save();
        api.toast(dlg('penny.penny-done'));
        say(dlg('penny.the-answer'));
      }
    };
    if (q.slipped && q.penny === 'over')
      return say(dlg('penny.over'), [
        {
          label: dlg('penny.take-it-back'),
          fn: () => {
            q.slipped = false;
            q.penny = q.cat ? 'cat' : 'met';
            api.addMoney(1);
            api.save();
            say(dlg('penny.took-back'));
          }
        },
        ...(q.cat ? [answer] : [])
      ]);
    say(new_ ? dlg('penny.first') : dlg('penny.again'), [
      ...(q.cat ? [answer] : []),
      { label: dlg('penny.whats-out'), fn: () => say(dlg('penny.checked')) },
      {
        label: dlg('penny.slip'),
        disabled: api.purse() < 1,
        fn: () => {
          api.addMoney(-1);
          q.slipped = true;
          q.penny = 'over';
          api.save();
          quibley(api, q, say);
        }
      },
      { label: dlg('penny.good-luck') }
    ]);
  }
  function cat(api, q) {
    if (!q.cat) {
      q.cat = true;
      api.toast(dlg('penny.the-cat'));
      api.save();
    }
    api.dialog(HOUSES.quibley.read.cat[0], dlg('penny.cat-saucer'));
  }

  // ── the treasure map: q.map = undefined | 1 (bought) | 2 (found) ── three loose stones about the city
  const STONES = { anchor: [12.6, 39.4], well: [36.6, 21.9], right: [37.9, 34.4] };
  function noll(api, q, say, bye) {
    if (q.map === 2) return say(dlg('lodging.after'));
    if (q.map === 1) return say(dlg('lodging.map-again'));
    const ch = [
      {
        label: dlg('lodging.buy-map', { price: Money.short(PRICE.map) }),
        disabled: api.purse() < PRICE.map,
        fn: () => {
          api.addMoney(-PRICE.map);
          giveMap(api, q);
        }
      },
      { label: dlg('lodging.no-map') }
    ];
    say(dlg('lodging.first'), [
      { label: dlg('lodging.is-it-real'), fn: () => say(dlg('lodging.real'), ch) },
      ...ch
    ]);
  }
  function giveMap(api, q) {
    q.map = 1;
    api.save();
    api.toast(dlg('lodging.go-dig'));
    api.dialog('A Treasure Map', dlg('lodging.the-map'));
  }
  function stones(api) {
    for (const [id, [x, y]] of Object.entries(STONES)) {
      const p = api.streetNear(x * T, y * T);
      if (p)
        api.addProp({
          id: 'gs_' + id,
          kind: 'floorFlag3',
          x: p.x,
          y: p.y,
          title: 'A Loose Stone',
          text: 'It rocks when you tread on it.',
          scale: 0.32,
          decal: true
        });
    }
  }
  function stone(api, id) {
    const q = Q(api),
      name = 'A Loose Stone';
    if (id === 'anchor') api.dialog(name, dlg('lodging.slab-anchor'));
    if (id === 'well') api.dialog(name, dlg('lodging.slab-well'));
    if (id !== 'right') return true;
    const sign = fn => () => {
      fn();
      q.map = 2;
      for (const s in STONES) api.dropProp('gs_' + s);
      api.toast(dlg('lodging.signed'));
      api.save();
    };
    if (api.kid()) {
      sign(() => window.Cards && Cards.give(api))();
      api.dialog(name, dlg('lodging.kid-slab'));
      return true;
    }
    api.dialog('The Box Behind the Old Man', dlg('lodging.slab-right'), [
      {
        label: dlg('lodging.take-potion'),
        disabled: api.purse() < 1,
        fn: sign(() => (api.addMoney(-1), api.addItem('potion', 1)))
      },
      {
        label: dlg('lodging.take-coin'),
        disabled: api.countItem('potion') < 1,
        fn: sign(() => (api.addPotions(-1), api.addMoney(crown)))
      },
      {
        label: dlg('lodging.leave-something'),
        disabled: api.purse() < 12,
        fn: sign(() => (api.addMoney(-12), kind(api)))
      }
    ]);
    return true;
  }

  // ── the Academy: three lifts; she's watching when she looks away. api.quest('houses').light once passed ──
  function pinch(api, q, say, new_) {
    const light = api.quest('houses');
    if (light.light) {
      api.toast(dlg('academy.after-toast'));
      return say(dlg('academy.after'));
    }
    say(new_ ? dlg('academy.first') : dlg('academy.again'), [
      {
        label: dlg('academy.teach-me', { price: q.paid ? 'paid' : Money.short(PRICE.lesson) }),
        disabled: !q.paid && api.purse() < PRICE.lesson,
        fn: () => {
          if (!q.paid) api.addMoney(-PRICE.lesson);
          q.paid = true; // the first lesson pays for the second
          api.save();
          say(dlg('academy.lesson'), [{ label: dlg('academy.begin'), fn: () => lift(1, 0, null) }]);
        }
      },
      { label: dlg('academy.the-watch'), fn: () => say(dlg('academy.watch')) },
      { label: dlg('academy.excuse-me') }
    ]);
    const again = [
      { label: dlg('academy.try-again'), fn: () => lift(1, 0, null) },
      { label: dlg('academy.enough-bells') }
    ];
    // round n, how often you've waited in it, and where she was looking last
    function lift(n, waits, last) {
      const v = { n: String(n) },
        away = [
          dlg('academy.tell-window', { n: v.n }),
          dlg('academy.tell-pot', { n: v.n }),
          dlg('academy.tell-child', { n: v.n })
        ];
      const at = Math.random() < (waits > 1 ? 0.7 : 0.4),
        list = away.filter(t => t !== last),
        t = at ? dlg('academy.tell-you', { n: v.n }) : list[Math.floor(Math.random() * list.length)];
      say(t, [
        {
          label: dlg('academy.now'),
          fn: () => {
            if (!at) return say(dlg('academy.rang'), again);
            if (n < 3) return lift(n + 1, 0, t);
            light.light = true;
            api.approve('theft');
            api.save();
            api.toast(dlg('academy.light'));
            say(dlg('academy.passed'));
          }
        },
        {
          label: dlg('academy.wait'),
          fn: () => {
            if (waits >= 4) return say(dlg('academy.too-slow'), again);
            api.toast(dlg('academy.waited'));
            lift(n, waits + 1, t);
          }
        }
      ]);
      talk._lift = at; // for tests
    }
  }

  // ── Mistress Pry: whichever of the stories you haven't come across yet ──
  function pry(api, q, say, new_) {
    say(new_ ? dlg('spyglass.first') : dlg('spyglass.again'), [
      {
        label: dlg('spyglass.anything-odd'),
        fn: () => {
          const L = [
            [q.met.gd_h_gavell, dlg('spyglass.gossip-auction')],
            [q.asked || q.ghost, dlg('spyglass.gossip-ghost')],
            [q.salt, dlg('spyglass.gossip-wardrobe')],
            [q.parrot, dlg('spyglass.gossip-parrot')],
            [q.tansy, dlg('spyglass.gossip-tansy')],
            [q.penny, dlg('spyglass.gossip-penny')],
            [q.map, dlg('spyglass.gossip-lodging')],
            [api.quest('houses').light, dlg('spyglass.gossip-academy')]
          ].filter(g => !g[0]);
          q.told = (q.told || 0) + 1;
          api.save();
          say(L.length ? L[q.told % L.length][1] : dlg('spyglass.none'));
        }
      },
      { label: dlg('spyglass.whats-about-me'), fn: () => say(dlg('spyglass.about-me')) },
      { label: dlg('home.bye') }
    ]);
  }

  function journal(api) {
    const q = Q(api);
    return [
      q.ghost === 'told' && dlg('journal.j-pie'),
      q.ghost === 'receipt' && dlg('journal.j-receipt'),
      q.salt === 'seen' && dlg('journal.j-salt'),
      q.parrot === 'met' && dlg('journal.j-parrot'),
      q.parrot === 'known' && dlg('journal.j-will'),
      q.penny && q.penny !== 'done' && dlg('journal.j-penny'),
      q.map === 1 && dlg('journal.j-map'),
      q.met.gd_h_tansy && !q.tansy && dlg('journal.j-tansy')
    ]
      .filter(Boolean)
      .join('\n');
  }

  window.GildenHouses = {
    town: TOWN,
    tag: 'gdh:',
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
    placeholder: H_.placeholder,
    scaleOf: r => PEOPLE[r].h || 1,
    talk,
    inspect,
    kidInspect,
    kidChoices,
    interrupts,
    journal,
    // for tests
    _q: api => Q(api),
    _odds: TownHouses.SEEN,
    _lift: () => talk._lift,
    STONES
  };
  TownHouses.add(window.GildenHouses);
})();
