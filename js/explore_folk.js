// ═══════════════════════════════════════════════════════════════════
//  EXPLORE FOLK — the people standing about in a town (a map's `npcs`),
//  what they say, and the quests they give. Wrenford's dons and the
//  Matriculation quest live here. js/explore.js asks this module for an
//  NPC's title and sprite, and hands talk() an `api` to act through
//  (dialogs, money, potions, spill, healing, practice duels, quest state).
//  Three kinds of people (FOLK[role].kind), so the town has continuity:
//   - 'local': Wrenford's own people (the dons, the Porter, the Bulldogs),
//     who stay here for good (the invented dons use recolours of Eldrin's old art, sprites/folk/).
//   - 'roster' with fate 'metLater': a roster wizard who is here now, doesn't
//     join you, and turns up later elsewhere ("we met at uni"). Absent if
//     you're playing them.
//   - 'roster' with fate 'fieldTrip': a roster wizard who stays at the
//     University and joins you later, on University quests (field trips).
//     The job is what matters, so if you're playing them the next in
//     `cast` stands in.
//  Talking to a roster wizard here records it in quests.met[key]
//  (metAtUni), for those later meetings to remember.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);

  // the Matriculation quest: the Senior Tutor sends you to the Schools, the Library and the Laboratory
  const MATRIC = {
    tasks: [
      // in the order they're best done: glyphs, then a first working, then a bout that uses it
      ['library', "Read three books in the Remnant Library (Wide Street), and take your element's primer"],
      [
        'lab',
        "Learn your first working and pass the Laboratory's safety test (the Warded Laboratory, in the Parks)"
      ],
      [
        'schools',
        'Pass a bout at the Schools (the Master of the Schools, the duelling court off Penbrook Street)'
      ]
    ],
    reward: { purse: Money.s(30), potions: 2 },
    booksNeeded: 3
  };
  const LAB_BREW = 2;
  const SHARD_SPILL = 6; // spill Fizzwick fuses into the quintessence shard topper                  // spill (any kind) the Laboratory takes to distil a potion
  // money is in pennies (js/money.js): 12 to the shilling, 240 to the crown
  const SPILL_PRICE = Money.s(4); // what the licensed dealer pays a piece
  const MARKET_POTION = Money.s(8);
  // remedies (docs/potions-design.md, "Remedies"): slow mending, cheaper than a draught for what they mend
  const MARKET_REMEDY = Money.s(6), // Widow Coyle's Lesser remedy
    HM_REMEDY = Money.s(11); // Master Orme's Remedy
  const buyRemedy = (api, id, price, line) => ({
    label: 'Buy a ' + api.itemName(id).toLowerCase() + ' (' + Money.say(price) + ')',
    disabled: api.purse() < price,
    fn: () => {
      api.addMoney(-price);
      api.addItem(id, 1);
      api.save();
      api.toast(line);
    }
  });
  // where each element's Echoes come from (the bottled one in the Laboratory says so)
  const SECTOR_OF = {
    fire: 'Cindergate',
    air: 'the Heights',
    lightning: 'Spirewatch',
    arcane: 'the Collegium',
    water: 'the Drowned Quarter',
    earth: 'the Quarry Ward',
    ice: 'Frostmarket',
    dark: 'Gloamside'
  };
  const WHO_WAS = {
    fire: "a baker's boy",
    air: 'a weathervane-mender',
    lightning: 'a bell-ringer',
    arcane: 'an under-librarian',
    water: 'a ferryman',
    earth: 'a quarryman',
    ice: "an iceman's daughter",
    dark: 'a lamplighter'
  };
  // the University Year (docs/world-design.md): what the hero knows; null when walking as a roster wizard
  const mg = api => api.magic && api.magic();
  const knowsSet = (api, set) => {
    const m = mg(api);
    return !m || set.every(g => m.glyphs.includes(g));
  };
  const knowsElem = (api, e) => {
    const m = mg(api);
    return !m || m.elems.includes(e);
  };

  const FOLK = {
    // Wrenford's own: they stay
    porter: { kind: 'local', title: 'The Head Porter', fighter: 'soldier' },
    bulldog: { kind: 'local', title: 'A Bulldog', sprite: 'sprites/halberdier.png', face: 'halberdier' },
    bulldog2: { kind: 'local', title: 'A Bulldog', sprite: 'sprites/halberdier.png', face: 'halberdier' },
    tutor: {
      kind: 'local',
      title: 'The Senior Tutor',
      name: 'Dr Penhallow',
      sprite: 'sprites/folk/tutor.png'
    },
    keeper: {
      kind: 'local',
      title: 'The Keeper of the Library',
      name: 'Mr Quill',
      sprite: 'sprites/folk/keeper.png'
    },
    chaplain: {
      kind: 'local',
      title: 'The University Chaplain',
      name: 'Canon Marrow',
      sprite: 'sprites/folk/chaplain.png'
    },
    dealer: {
      kind: 'local',
      title: 'A Licensed Dealer',
      name: 'Widow Coyle',
      sprite: 'sprites/folk/dealer.png'
    },
    // roster wizards who stay, and join you later on University quests (field trips)
    weizan: {
      kind: 'roster',
      fate: 'fieldTrip',
      title: 'The Master of the Schools',
      cast: ['weizan', 'durin', 'skadi']
    },
    fizzwick: {
      kind: 'roster',
      fate: 'fieldTrip',
      title: 'The Master of the Laboratory',
      cast: ['fizzwick', 'zakkit', 'cinder']
    },
    // roster wizards you meet here, and again later somewhere else
    aurelia: { kind: 'roster', fate: 'metLater', title: 'A Doctoral Student', cast: ['aurelia'] },
    ponder: { kind: 'roster', fate: 'metLater', title: 'A Sleeping Student', cast: ['ponder'] },
    // Wrenford's townsfolk, painted from the hero figures (look: a creator look; js/explore.js nudges it off
    // yours and sets _sprite / _face). Four men, four women. `lines`: what they say, in turn; `shop`, `heal`: extras.
    corin: {
      kind: 'local',
      title: 'A Student',
      name: 'Corin',
      look: {
        name: 'Corin',
        sex: 'm',
        age: 'young',
        fig: 'young_man_3',
        robe: 'Forest',
        trim: 'Gold',
        hair: 'Brown',
        skin: 'Fair',
        eyes: 'Green',
        elem: 'earth',
        staff: 'Ash',
        topper: 'hoop'
      },
      lines: [
        'A student sits on the Library steps with a book on Dispel open on his knees, mouthing the glyphs. "The Knot, the Wheel, the Well, the Eye. The Knot, the Wheel…" He looks up. "Sorry. Exams. Do you know if the Keeper lets you take books out? I\'ve asked four times and I still don\'t know."',
        '"Second year, Founders\'." Corin grins. "My mother wanted me to be a cooper. I said a cooper never made a barrel float. She said a wizard never made a barrel at all."',
        '"Have you been east? Properly east, past Hollowmere?" He lowers his voice. "They say the crews out there have mages with them now. Real ones, with staves. Hedge-wizards who never matriculated anywhere."'
      ]
    },
    isla: {
      kind: 'local',
      title: 'A Student',
      name: 'Isla',
      look: {
        name: 'Isla',
        sex: 'f',
        age: 'young',
        fig: 'young_woman_3',
        robe: 'Crimson',
        trim: 'Silver',
        hair: 'Black',
        skin: 'Brown',
        eyes: 'Amber',
        elem: 'fire',
        staff: 'Mahogany',
        topper: 'crescent'
      },
      lines: [
        'Two students are arguing under the Great Orrery. "Fire is the first element," says Isla, short-haired and certain. "Everything burns. Even water, if you\'re rude enough to it."',
        '"Marigold says I\'m reckless." Isla shrugs. "Marigold once spent a week warding a sandwich."',
        '"I\'m going to the Schools next term. The Master says I fight like a forest fire. I think it was a compliment."'
      ]
    },
    marigold: {
      kind: 'local',
      title: 'A Student',
      name: 'Marigold',
      look: {
        name: 'Marigold',
        sex: 'f',
        age: 'young',
        fig: 'young_woman_4',
        robe: 'Midnight',
        trim: 'Bone',
        hair: 'Blonde',
        skin: 'Pale',
        eyes: 'Blue',
        elem: 'water',
        staff: 'Silverwood',
        topper: 'crystal'
      },
      lines: [
        '"Nothing is first," says the other, ponytailed and patient. "Every element has its answer across the wheel. Fire\'s is Water. Mine." She smiles. "Strike a fire ward with a wave and watch it come apart. She hates that." A sigh. "Isla never listens to the second half of anything."',
        '"It was a very good sandwich," Marigold says, with dignity. "And nobody took it."',
        '"If you\'re going east, ward first and ward often. And seal it. A sealed ward takes two dispels to break. The Master taught us that, and the Master was right."'
      ]
    },
    rook: {
      kind: 'local',
      title: 'A Duellist of the Schools',
      name: 'Rook',
      look: {
        name: 'Rook',
        sex: 'm',
        age: 'young',
        fig: 'young_man_4',
        robe: 'Black',
        trim: 'Scarlet',
        hair: 'Black',
        skin: 'Tan',
        eyes: 'Dark',
        elem: 'lightning',
        staff: 'Blackthorn',
        topper: 'crook'
      },
      lines: [
        'A lean young man in a wide hat is practising guards on the edge of the court, slowly, over and over. "Guard beats Attack. Grapple beats Guard. Attack beats Grapple." He doesn\'t stop. "Say it a thousand times and your feet learn it."',
        '"Rook. I failed my viva last summer, so I\'m sitting the Year again. I\'ve lost to the Master forty-one times." A pause in the drill. "I\'m counting up, not down."',
        '"Watch for archers out there. They shoot past a guard, and you can\'t grapple a man who\'s forty paces off."'
      ]
    },
    agathe: {
      kind: 'local',
      title: 'The Herbwife',
      name: 'Mother Agathe',
      heal: 15,
      healCost: Money.s(1), // a stoppered bottle of something green
      look: {
        name: 'Agathe',
        sex: 'f',
        age: 'old',
        fig: 'old_woman_3',
        robe: 'Forest',
        trim: 'Bone',
        hair: 'White',
        skin: 'Olive',
        eyes: 'Brown',
        elem: 'earth',
        staff: 'Oak',
        topper: 'crescent'
      },
      lines: [
        'An old woman in round spectacles keeps a stall of bundled herbs, the smell of mint and something stranger. "Feverfew for the head, comfrey for the bones, and this one for when you\'ve been arguing with an Echo." A wink. "No licence needed for weeds, dearie."',
        '"I grew herbs for the Collegium kitchens for thirty years. Then one day there was no Collegium and no kitchen, and I still had the herbs." She ties a bundle. "So here I am."',
        '"Mind you eat. Wizards forget. You\'ll cast a thing the size of a house and then fall over for want of a biscuit."'
      ]
    },
    joss: {
      kind: 'local',
      title: 'A Gleaner, Back from the East',
      name: 'Joss Hale',
      look: {
        name: 'Joss',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_3',
        robe: 'Ash',
        trim: 'Copper',
        hair: 'Brown',
        skin: 'Natural',
        eyes: 'Grey',
        elem: 'water',
        staff: 'Driftwood',
        topper: ''
      },
      lines: [
        "A hooded man with a fresh scar sits on a crate at Carrefax, a pack at his feet that smells of smoke. \"Just in from Corvanthe. Don't ask what's in the pack. Don't ask what was in it this morning, either.\"",
        '"The crews have changed." Joss rubs the scar. "Used to be soldiers and archers, gone sour. Now the worst of them have a mage at the front. Eyepatches, rags, stolen staves. Hedge-wizards. Brannoc in Spirewatch. Saltjaw Meg in the Drowned Quarter. A Proctor in the Collegium who never noticed the University ended."',
        '"Beat one, if you can, and take their staff. Every gleaner in Cindergate would buy you a drink to see Brannoc\'s stick over your shoulder."'
      ]
    },
    wrexley: {
      kind: 'local',
      title: 'Fellow of Lantern College',
      name: 'Dr Wrexley',
      shop: 'glyphs',
      look: {
        name: 'Wrexley',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_6',
        robe: 'Rose',
        trim: 'Gold',
        hair: 'Auburn',
        skin: 'Fair',
        eyes: 'Hazel',
        elem: 'arcane',
        staff: 'Mahogany',
        topper: 'star'
      },
      lines: [
        'A woman in a wide-brimmed hat is sketching the gate of Lantern College, the paper covered in glyphs. "Dr Wrexley. I make staff heads: the twelve glyphs of the Arcana, cast in gold. A glyph on your staff is a promise you can see." A smile. "And they\'re very handsome."',
        '"We\'re building the workshop here, for writing your own workings. Slowly. The Senior Tutor checks every nail."',
        '"The Arch for endings, the Fork for the forked path, the Seal for what\'s bound, the Star for what bursts." She taps each sketch. "Choose the one you mean."'
      ]
    },
    benedek: {
      kind: 'local',
      title: 'The Punt-Keeper',
      name: 'Old Benedek',
      look: {
        name: 'Benedek',
        sex: 'm',
        age: 'old',
        fig: 'old_man_3',
        robe: 'Ochre',
        trim: 'Gold',
        hair: 'White',
        skin: 'Tan',
        eyes: 'Blue',
        elem: 'water',
        staff: 'Oak',
        topper: ''
      },
      lines: [
        'A bald old man with a beard to his belt leans on a punt-pole by the water. "Punts by the hour, a penny a time, and the river does the rest." He squints at you. "The Wren runs east, you know. Down to the Hollow, and the Hollow runs through Corvanthe. Everything in this town floats that way in the end."',
        '"Fished the Hollow sixty years. Since the white day, the fish come up shining." He shakes his head. "I throw them back. Seems polite."',
        '"Students fall in twice a term, regular. I keep a pole for it."'
      ]
    },
    // Hollowmere's west bank, the boom town before Corvanthe (tools/mapgen/hollowmere.js places them)
    hm_factor: {
      kind: 'local',
      title: 'A Factor of House Ashcombe',
      name: 'Master Orme',
      sprite: 'sprites/folk/hm_factor.png',
      face: 'hm_factor'
    },
    hm_carter: {
      kind: 'local',
      title: 'An Ore Carter',
      name: 'Dunnock',
      sprite: 'sprites/folk/hm_carter.png',
      face: 'hm_carter',
      lines: [
        'A carter with a face full of copper dust sits on the tail of his cart. "Down from Varg\'s Delve, three days, on to Gilden, two more. Ore one way, salt and silver back. Hollowmere\'s the halfway house." He spits. "Halfway to everywhere, and nobody\'s home on the far bank."',
        '"See the east bank? My gran was born over there. Nobody\'s slept on that side since the white day. You can hear them walking, nights. The Echoes."',
        '"The gleaners buy everything, and the factors buy everything the gleaners bring back. And the inn charges like it\'s a palace. Boom town, they call it. Boom for some."'
      ]
    },
    hm_pies: {
      kind: 'local',
      title: 'A Pie-Seller',
      name: 'Bessie Hesketh',
      sprite: 'sprites/folk/hm_pies.png',
      face: 'hm_pies',
      lines: [
        'A broad woman with a tray of pies on a strap round her neck. "Mutton or eel? Hot! Gleaners going in eat like they won\'t eat again." A look. "Some of them won\'t. Mutton, then."',
        '"Hollowmere was a dead town, after. Then the gleaners came, and the factors after the gleaners, and the carts after the factors. Now look at it. Can\'t move for money, this side of the water."',
        '"Don\'t cross the bridges after dark, love. Not the east bank. The town stops at the river."'
      ]
    },
    // traders from the north at Hollowmere's market: dwarves of the Anvilfells holds, Varg from Ulfvik
    // (Hollowmere's folk and the ostler are the user's art, cut by tools/cut_townsfolk.py)
    // (scale: drawn at that share of a person's height; dwarves stand as short as Durin, Varg a head taller)
    hm_smith: {
      kind: 'local',
      title: 'An Anvilmoot Smith',
      name: 'Torvi Anvilson',
      scale: 0.72,
      sprite: 'sprites/folk/hm_smith.png',
      face: 'hm_smith',
      lines: [
        'A dwarf stands over a table of knives, hinges, lamp-brackets and crowbars, every one of them better made than it needs to be. "Anvilmoot work. Price is on the tag." He doesn\'t look up. "Tag doesn\'t move."',
        '"Gleaners buy crowbars. Then they come back and buy more crowbars." A grunt that might be a laugh. "The city eats iron."',
        '"You want to see Anvilmoot? Nobody sees Anvilmoot. You see the gatehouse, and you see it from outside." He turns a hinge over in his hands. "It\'s a good gatehouse."'
      ]
    },
    hm_tin: {
      kind: 'local',
      title: 'A Coldforge Factor',
      name: 'Grimma',
      scale: 0.7, // sitting on her strongbox
      sprite: 'sprites/folk/hm_tin.png',
      face: 'hm_tin',
      lines: [
        'An old dwarf woman sits on a strongbox, counting ingots of tin into rows with a stick, and keeping the stick between the rows and you. "Coldforge tin. Bound for Gilden, by the Ore Road, by the end of the week. Not for sale here. I am only resting."',
        '"Anvilmoot sends smiths down to sell. Coldforge sends me, to count." She taps an ingot. "Smiths can\'t count."',
        '"The Varg at the other end of the square sell fish. We do not speak of the fish." She sniffs. "But their furs are good."'
      ]
    },
    hm_furs: {
      kind: 'local',
      title: 'A Varg Furrier from Ulfvik',
      name: 'Gunnulf',
      sprite: 'sprites/folk/hm_furs.png',
      face: 'hm_furs',
      scale: 1.12,
      lines: [
        'A great grey wolfman sits on a handcart piled with pelts, ears turning at every voice in the square. "Furs from the Wolf coast. Bear, seal, white fox. Warm for the city at night." His lip lifts over a fang: a smile, probably. "Warmer than the Echoes are."',
        '"Not all Varg sail with the black ships. Most of us fish, and trap, and come down the coast road to sell. The pirates are cousins." A shrug that ripples the fur on his shoulders. "Everyone has cousins."',
        '"The dwarf woman counts her tin and does not look at me. I count my furs and do not look at her. We get on very well."'
      ]
    },
    hm_fish: {
      kind: 'local',
      title: 'A Varg Fishwife from Ulfvik',
      name: 'Hrafna',
      sprite: 'sprites/folk/hm_fish.png',
      face: 'hm_fish',
      scale: 1.05,
      lines: [
        'A Varg with a salt-stiff apron and a voice that carries across the whole square: "Smoked herring! Wolf-coast cod! Eels from the Hollow mouth, caught this morning, two days ago!"',
        '"Gleaners going in want something that keeps. Smoked fish keeps. Gleaners do not." She wraps a fish in a leaf for someone and takes his coin. "That is the trade."',
        '"Ulfvik is four days up the coast road, past Wolfmouth. Come with gifts, if you come. And not with a sword out. We remember."'
      ]
    },
    // Anvilmoot's folk, outside the Great Gate and at the King Badger pens (the user's art, cut by
    // tools/cut_townsfolk.py; names are old-tongue words from js/names.js: Ambare amber, Kopar copper, Rubi ruby,
    // Or gold, Khanvil anvil). The badger game itself is still to build (docs/badger-design.md).
    am_thane: {
      kind: 'local',
      title: 'The Thane of Anvilmoot',
      name: 'Or Khanvil',
      scale: 0.75,
      sprite: 'sprites/folk/am_thane.png',
      face: 'am_thane',
      lines: [
        'An old dwarf in a crown worked like an anvil stands before the Great Gate, hammer of office on his shoulder, hearing a quarrel about a cart. He settles it in four words and turns to you. "A wizard. At my gate. Say what you came for, and say it short."',
        '"The hold is shut to outsiders, as it has been since the first stone was cut. That is not unfriendliness." He considers. "It is partly unfriendliness."',
        '"Since the white day the stone has been restless. Stonedeep has it worst: elementals in the old workings. My cousin there has given young Durin leave to dig a new delve. If you are the wizard he wrote for, go up the path to Stonedeep and make yourself useful."',
        '"Look at the badgers, if you like. Every hold has ponies. Only Anvilmoot has King Badgers." The beard moves; it may be a smile. "Do not touch them."'
      ]
    },
    am_badgermaster: {
      kind: 'local',
      title: 'The Badgermaster',
      name: 'Ambare Ghrain',
      scale: 0.72,
      sprite: 'sprites/folk/am_badgermaster.png',
      face: 'am_badgermaster',
      lines: [
        'A grey-haired dwarf woman with a goad in one hand and a bucket of something moving in the other. "Worms. Don\'t look so sorry for them. A King Badger eats forty of these a day, and a cub eats more." She jerks her head at the paddock. "Mind the gate."',
        '"Soot, Smoke and Tinder. Strong, swift and clever, and each line has its own colours. White, silver, blue, grey, gold. Nine coats in the book, back nine generations." She taps the lodge door. "The book is not for reading."',
        '"Every badger has a favourite element. Fire, ice, water, whatever. Cast it near them and they settle like a cat by a hearth. Cast the opposite and you had better have a skin on." She looks you over. "You\'d last about a minute."',
        '"Cubs take a week to grow, and they need you every day of it. Feed, water, muck out, keep them with their mother. Miss a day and they remember." A grunt. "Come back when I\'ve need of a wizard. I will have."'
      ]
    },
    am_groom: {
      kind: 'local',
      title: 'A Badger Groom',
      name: 'Kopar',
      scale: 0.72,
      sprite: 'sprites/folk/am_groom.png',
      face: 'am_groom',
      lines: [
        'A young dwarf with a copper beard and straw in it leans on his fork. "Mucking out. Every day. They\'re very clean animals, King Badgers." He looks at the heap. "It\'s just there\'s a lot of them."',
        '"The Smoke sow bit me last week. Not hard. That\'s how you know she likes you." He shows you a scar like a crescent moon. "That\'s the one that didn\'t like me."',
        '"Wild ones, up in the Spine, they\'re twice the size. Nobody grooms those."'
      ]
    },
    am_rider: {
      kind: 'local',
      title: 'A Badger Rider',
      name: 'Rubi Zmuid',
      scale: 0.74,
      sprite: 'sprites/folk/am_rider.png',
      face: 'am_rider',
      lines: [
        'A dwarf in mail with a badger-crested helm and red braids checks the straps on a saddle frame as wide as a door. "Badger riders of Anvilmoot. We ride the Smoke line: swift. You can\'t outrun one, and you can\'t hide from its nose."',
        '"A crossbow, because you can\'t swing an axe from up there without taking your own badger\'s ear off. Ask me how I know."',
        '"Ponies are for Coldforge." She sniffs. "They\'ve got the sea. We\'ve got these."'
      ]
    },
    // Varg traders from Varg's Delve, the mining town below Anvilmoot (docs/world-design.md, "The wider world"):
    // they sell the hold its charcoal and buy its ore at the ore market. `ph`: still stand-ins (Gunnulf's and
    // Hrafna's sprites from Hollowmere) until their own art is at the file js/placeholders.js names.
    am_varg_ore: {
      kind: 'local',
      title: "A Varg Ore-Buyer from Varg's Delve",
      name: 'Bjarki',
      ph: true,
      sprite: 'sprites/folk/hm_furs.png',
      face: 'hm_furs',
      scale: 1.12,
      lines: [
        'A big grey Varg in a miner\'s leather apron stands by the ore stalls, weighing a lump of copper in one paw and sniffing it. "Good ore. Too good to sell to me, they say. Then they sell it to me." His ears go flat with pleasure. "Every week."',
        '"Varg\'s Delve is down the mountain, where the river turns. Humans and Varg dig the low seams; the dwarves keep the high ones." He jerks a thumb at the Great Gate. "They named our town for us. We took it as a compliment. I am still not sure it was."',
        '"The hold won\'t let a Varg past the gate. Fair enough: I wouldn\'t let a dwarf in my den either. They snore." A grin full of teeth. "So we do business out here, in the cold, like friends."'
      ]
    },
    am_varg_coal: {
      kind: 'local',
      title: "A Varg Charcoal-Seller from Varg's Delve",
      name: 'Yrsa',
      ph: true,
      sprite: 'sprites/folk/hm_fish.png',
      face: 'hm_fish',
      scale: 1.05,
      lines: [
        'A Varg woman with soot to the elbows and a voice like a crow\'s calls across the square: "Charcoal! Beech and oak, burnt slow in the Delve woods! A forge without charcoal is a cold stone with opinions!"',
        '"Every smith in Anvilmoot buys from me, and every one of them tells me it\'s worse than last year\'s." She shrugs. "It is the same charcoal. Dwarves like to complain while they pay."',
        '"Since the white day the deep seams sing at night, my brother says, and he won\'t go below the third gallery." She lowers her voice. "If you\'re the wizard for Stonedeep, tell young Durin the Delve folk are listening for news."'
      ]
    },
    // the ostler by the East Road: sells you a horse (api.buyHorse), which halves your time on the world map's roads
    ostler: {
      kind: 'local',
      title: 'The Ostler',
      name: 'Abel Coppin',
      sprite: 'sprites/folk/ostler.png',
      face: 'ostler'
    },
    // townsfolk who stand about by day and point the way (guide): the place you need next comes first;
    // asking leaves a gold trail to it (api.showWay). Not out at night (night: absent once it's dark).
    // Art from the user, cut by tools/cut_townsfolk.py (sprites/folk/guide_<name>.png, faces portraits/small/guide_<name>.jpg).
    guide_tull: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Carter',
      name: 'Tull',
      sprite: 'sprites/folk/guide_tull.png',
      face: 'guide_tull',
      hello: 'A carter idles his whip, chewing a straw. "Lost, are you? Everyone is, first week. Where to?"'
    },
    guide_dilly: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Flower-Seller',
      name: 'Dilly Marsh',
      sprite: 'sprites/folk/guide_dilly.png',
      face: 'guide_dilly',
      hello:
        'A girl with a basket of violets bobs at you. "Flowers for your tutor? No? Directions, then. They\'re free."'
    },
    guide_nan: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Washerwoman',
      name: 'Nan Pottle',
      sprite: 'sprites/folk/guide_nan.png',
      face: 'guide_nan',
      scale: 1.2, // her laundry basket sits on her head
      hello:
        "A washerwoman steadies the laundry basket on her head. \"I've done the colleges' linen thirty years. I know every gate in this town. Where d'you want?\""
    },
    guide_hob: {
      kind: 'local',
      guide: true,
      night: true,
      title: "A Lamplighter's Boy",
      name: 'Hob Ferris',
      sprite: 'sprites/folk/guide_hob.png',
      face: 'guide_hob',
      hello:
        'A lad with a ladder over his shoulder grins. "Not lit till dusk, so I\'ve time. Where are you after?"'
    },
    guide_sparrow: {
      kind: 'local',
      guide: true,
      night: true,
      title: "A Baker's Wife",
      name: 'Goody Sparrow',
      sprite: 'sprites/folk/guide_sparrow.png',
      face: 'guide_sparrow',
      hello:
        'A woman with flour to the elbows stops you. "You\'ve that look, love. Found nothing and asked nobody. Go on, ask."'
    },
    guide_wat: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Road-Sweeper',
      name: 'Wat Hollis',
      sprite: 'sprites/folk/guide_wat.png',
      face: 'guide_wat',
      hello:
        'A sweeper leans on his broom outside the Library. "Sweep this street every morning. Know where it goes, too. Where\'s it you want?"'
    },
    guide_kettle: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Goose-Girl',
      name: 'Moll Kettle',
      sprite: 'sprites/folk/guide_kettle.png',
      face: 'guide_kettle',
      hello:
        'A goose-girl in from the west road shoos her birds aside. "Mind the geese. They bite scholars special. Where you going?"'
    },
    guide_ned: {
      kind: 'local',
      guide: true,
      night: true,
      title: 'A Cowherd',
      name: 'Ned Pike',
      sprite: 'sprites/folk/guide_ned.png',
      face: 'guide_ned',
      hello:
        'A cowherd in off the Meadow touches his cap. "Cows know their way home. Students never do. Where to?"'
    }
  };
  // what the townsfolk with `lines` say, in turn (quest 'folk' keeps each one's count)
  function townTalk(n, api) {
    const F = FOLK[n.role],
      st = api.quest('folk'),
      i = st[n.role] || 0;
    st[n.role] = (i + 1) % F.lines.length;
    api.save();
    const ch = [];
    if (F.heal)
      ch.push({
        label: 'Buy a herbal tonic (+' + F.heal + ' HP, ' + Money.say(F.healCost) + ')',
        disabled: api.purse() < F.healCost || api.hp() >= api.maxHp(),
        fn: () => {
          api.addMoney(-F.healCost);
          api.heal(F.heal);
          api.save();
          api.toast('Bitter, then warm. +' + F.heal + ' HP');
        }
      });
    if (F.shop) ch.push({ label: 'Look at her staff heads', fn: () => topperShop(n, api, F.shop) });
    if (n.role === 'hm_smith') {
      const mq = api.quest('mine');
      ch.unshift({
        label: (mq.asked ? '' : '★ ') + 'Ask about the holds',
        fn: () => durinLetter(n, api)
      });
    }
    if (n.role === 'agathe') {
      // herbs for the Laboratory bench's balance (a healing draught weighs one out with its spill)
      ch.push({ label: 'Buy herbs for brewing', fn: () => herbStall(n, api) });
      const fq = api.quest('forest');
      ch.unshift({
        label: (fq.asked ? '' : '★ ') + 'Ask about the wood to the west',
        fn: () => westWood(n, api)
      });
    }
    api.dialog(title(n, api), F.lines[i], ch);
  }
  // Mother Agathe's herbs, by the bunch (HERB_PRICE pennies each)
  const HERB_PRICE = 4;
  const HERB_SAY = {
    feverfew: 'Feverfew, for a hot head: it goes in with fire and lightning spill.',
    mint: 'Mint, for a cool one: air and ice.',
    comfrey: 'Comfrey, knitbone: arcane and dark.'
  };
  function herbStall(n, api) {
    const ids = ['feverfew', 'mint', 'comfrey'];
    api.dialog(
      title(n, api),
      '"Herbs for brewing? Now you\'re talking." She lays out three bunches on the cloth. "' +
        ids.map(h => HERB_SAY[h]).join(' ') +
        ' ' +
        Money.say(HERB_PRICE) +
        ' the bunch, and they keep."',
      ids
        .map(h => ({
          label:
            'A bunch of ' + h + ' (' + Money.short(HERB_PRICE) + ', have ' + api.countItem('herb_' + h) + ')',
          disabled: api.purse() < HERB_PRICE,
          fn: () => {
            api.addMoney(-HERB_PRICE);
            api.addItem('herb_' + h, 1);
            api.save();
            api.toast('A bunch of ' + h + '.');
            herbStall(n, api);
          }
        }))
        .concat({ label: "That's all" })
    );
  }
  // ── asking the way: Wrenford's guides (FOLK guide:true). Each place: who or what the trail leads to (a
  // person's role, or a fixed room's door), and how a local would put it. The next place your quest
  // needs comes first, starred (nextPlace).
  const PLACES = [
    {
      id: 'tutor',
      who: 'tutor',
      ask: "Where's Dr Penhallow, in Founders' Quad?",
      name: "Founders' Quad",
      say: "\"Dr Penhallow, the Senior Tutor? She's in Founders' Quad. Get yourself down to Merrow Street, the long road along the south, and look for the tall bell tower, the Exiles' Tower. The arch beside it is Founders' gate. The Head Porter stands there; he'll wave you through. She's on the path in the quad. And keep off the grass.\""
    },
    {
      id: 'library',
      who: 'keeper',
      ask: "Where's the Remnant Library?",
      name: 'The Remnant Library',
      say: '"The Remnant Library\'s up on Wide Street, in the north: the big domed place with the stone heads along the front. Up Cornmart from Carrefax and turn right. Mr Quill, the Keeper, is on the steps."'
    },
    {
      id: 'lab',
      who: 'fizzwick',
      ask: "Where's the Warded Laboratory?",
      name: 'The Warded Laboratory',
      say: '"The Laboratory? Right up in the Parks, top of the Parkway, north-east, as far from anything as they could put it. Coloured smoke out the chimney. The Master waits at the door."'
    },
    {
      id: 'schools',
      who: 'weizan',
      ask: 'Where are the Schools?',
      name: 'The Schools',
      say: '"The Schools are south-west, off Penbrook Street: a duelling court of flagstones in front of the examination halls. Down St Aldric\'s from Carrefax and right along Penbrook. You\'ll hear the bangs before you see it."'
    },
    {
      id: 'market',
      who: 'dealer',
      ask: "Where's the Covered Market?",
      name: 'The Covered Market',
      say: '"The Covered Market\'s just west of Cornmart, a step from Carrefax. Widow Coyle buys quintessence, and Mother Agathe sells her herbs there."'
    },
    {
      id: 'stable',
      who: 'ostler',
      ask: 'Where can I buy a horse?',
      name: "Coppin's Stables",
      say: '"A horse? Abel Coppin, by the East Road where it leaves town, past the bridge. Mind his prices and mind his mare, she bites."'
    },
    {
      id: 'inn',
      door: 'wrenInn',
      ask: 'Where can I get a bed?',
      name: "The Wren's Nest",
      say: '"The Wren\'s Nest is on Gorse Street, off Cornmart, north of the market. A good fire and a bed, and the landlady\'s seen worse than you."'
    }
  ];
  function nextPlace(api) {
    const s = q(api);
    if (!s.stage) return 'tutor';
    if (s.stage === 1) {
      const left = tasksLeft(api);
      return left.length ? left[0][0] : 'tutor';
    }
    return 'schools'; // after Matriculation: the lectures, in the Examination Schools
  }
  function placePos(P, api) {
    return P.door ? api.doorPos(P.door) : api.npcPos(P.who);
  }
  const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  function bearing(n, pos) {
    const dx = pos.x - n.x,
      dy = pos.y - n.y,
      d = Math.hypot(dx, dy) / 64;
    const dir = COMPASS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
    return d < 6
      ? 'Just there, ' + dir + ' of here.'
      : d < 18
        ? 'A short walk ' + dir + '.'
        : 'A good walk ' + dir + '.';
  }
  function guideTalk(n, api) {
    const F = FOLK[n.role],
      nx = nextPlace(api);
    // and, once you have rooms or have graduated, your rooms and the lecturers' (js/explore_colleges.js)
    const more = Colleges() ? Colleges().fellows(api) : [];
    const order = PLACES.slice()
      .sort((a, b) => (b.id === nx) - (a.id === nx))
      .concat(more.filter(P => P.door === 'myrooms'));
    if (more.length > 1)
      order.push({
        ask: "Where are the lecturers' rooms?",
        list: more.filter(P => P.door !== 'myrooms')
      });
    const go = P => {
      const pos = placePos(P, api);
      if (!pos) {
        api.dialog(title(n, api), P.say, []);
        return;
      }
      api.showWay({ x: pos.x, y: pos.y, label: P.name });
      api.dialog(
        title(n, api),
        P.say + '\n\n' + bearing(n, pos) + ' (The way is marked in gold on the street and on your map.)',
        []
      );
    };
    const ch = order.map(P => ({
      label: (P.id === nx ? '★ ' : '') + P.ask,
      fn: () => {
        if (P.list) {
          api.dialog(
            title(n, api),
            '"Which one? They\'re all over the town, in their colleges."',
            P.list.map(Q => ({ label: Q.ask.replace(/^Where are /, '').replace(/\?$/, ''), fn: () => go(Q) }))
          );
          return;
        }
        const pos = placePos(P, api);
        if (!pos) {
          api.dialog(title(n, api), P.say, []);
          return;
        }
        api.showWay({ x: pos.x, y: pos.y, label: P.name });
        api.dialog(
          title(n, api),
          P.say + '\n\n' + bearing(n, pos) + ' (The way is marked in gold on the street and on your map.)',
          []
        );
      }
    }));
    api.dialog(title(n, api), F.hello, ch);
  }

  // ── Mother Agathe's errand: the Moriquende (js/forest.js, opened from the world map by js/explore.js) ──
  // She buys her best herbs from Elfhome's healers; their last bundle came with Sylvara's letter asking for a
  // wizard. Offered once you've graduated (sat Finals, or the Year's own Finals): api.fullMagic().
  const FOREST_ENDS = {
    song: 'The Wood in Song',
    endures: 'The Wood Endures',
    scarred: 'The Wood Scarred',
    fallen: 'Elfhome Falls'
  };
  // Torvi carries Durin's letter (docs/mine-design.md, "Where it sits in the world"): after Finals it puts
  // Stonedeep on the world map, up the mountain road from Copperhythe; the Delve opens from there.
  function durinLetter(n, api) {
    const mq = api.quest('mine'),
      say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    if (!api.fullMagic()) {
      say(
        '"The holds?" Torvi sets down a hinge. "Three of them up in the Anvilfells. Anvilmoot, Coldforge, Stonedeep. Closed to your kind." He looks you over. "There\'s a dwarf at Stonedeep asking after wizards, mind. Not students. Come back with your Finals behind you."'
      );
      return;
    }
    if (!mq.asked) {
      say(
        'Torvi wipes his hands and takes a letter from inside his apron, sealed with a hammer pressed into grey wax. "From Durin of Stonedeep. The Stoneheart, they call him." He holds onto it a moment. "Since the Unweaving the stone\'s been waking. Elementals, under the holds. Stonedeep\'s old workings were the first they took. The Thane wants a new delve dug in the Greyhorn, and Durin has his leave to dig it. He wants a planner with a straight eye, and someone who can throw the one element the stone can\'t shrug off."',
        [
          {
            label: "I'll go",
            fn: () => {
              mq.asked = true;
              api.reveal('copperhythe');
              api.reveal('stonedeep');
              api.reveal('anvilmoot');
              api.save();
              say(
                '"Good." He hands it over. "North up the Ore Road to Copperhythe, then the mountain path. Show the letter at the gatehouse. Don\'t touch anything you didn\'t dig." He picks up the hinge again. "And Durin\'s banned from Air. You\'re not. That\'s why he wrote."'
              );
              api.toast('Stonedeep is on your map, up the mountain path from Copperhythe.');
            }
          },
          {
            label: 'Not yet',
            fn: () => say("\"The stone's waited a long while. It'll wait a bit longer. Durin won't.\"")
          }
        ]
      );
      return;
    }
    if (mq.best) {
      say(
        '"Heard from Stonedeep." Torvi doesn\'t look up, but he\'s smiling. "They\'re calling the Delve ' +
          mq.best +
          '. Not bad for a wizard." (Stonedeep is still on your map.)'
      );
      return;
    }
    say('"Durin\'s waiting on you at Stonedeep. North to Copperhythe, then up the mountain path."');
  }
  function westWood(n, api) {
    const fq = api.quest('forest'),
      say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const yr = fq.S,
      F = window.ForestEngine;
    if (!api.fullMagic()) {
      say(
        '"There\'s a wood out past the end of the West Road, older than anything. The Moriquende. The elves of Elfhome live in it, and their healers sell me my best herbs." She lowers her voice. "The last bundle came with a letter in it. It\'s no errand for a student, dearie. Sit your Finals, and come and ask me again."'
      );
      return;
    }
    if (!fq.asked) {
      say(
        'Agathe takes a folded letter from under the comfrey, sealed in green wax with a leaf pressed into it. "From Elfhome. From Sylvara, the Warden of the Moriquende." She doesn\'t hand it over yet. "Orcs, dearie. The Unweaving drove the nomad bands out of the east, and they\'re coming west, with axes, and the wood is in their way. Sylvara has the old trees to tend this year, the four eldest, or they die. She can\'t tend them and watch for orcs both. She asked me to send her a wizard."',
        [
          {
            label: "I'll go",
            fn: () => {
              fq.asked = true;
              api.reveal('moriquende');
              api.save();
              say(
                '"Good." She gives you the letter. "Take the West Road out of town and keep going when it stops. The elves will find you. Don\'t burn anything." A pause. "Even if you\'re a fire one. Especially then."'
              );
              api.toast('The Moriquende is on your map. Take the West Road out of Wrenford to Elfhome.');
            }
          },
          { label: 'Not yet', fn: () => say('"It\'ll keep a little while. Not long. Orcs don\'t."') }
        ]
      );
      return;
    }
    if (fq.best) {
      const lines = {
        song: '"The elves sent word of you." Agathe beams. "Sylvara says the wood is singing. I\'ve never heard her say that about anyone."',
        endures:
          '"The wood still stands, they tell me. Scarred, but standing." She pats your arm. "That\'s more than most could do."',
        scarred:
          '"I heard the orcs got at the trees." She shakes her head. "Sylvara will mend them. She mends everything, eventually. You could go back and help her next spring."',
        fallen:
          '"Elfhome fell?" Agathe goes pale, then sets her jaw. "Then they\'ll need you more, not less. Go back, dearie."'
      };
      say(lines[fq.best] + (fq.best !== 'song' ? ' (The Moriquende is still on your map.)' : ''));
      return;
    }
    if (yr && !yr.over && F)
      say(
        '"How is it out there? Week ' +
          yr.turn +
          ', is it? ' +
          yr.trees.filter(t => t.done).length +
          " of the old trees tended.\" She nods. \"Don't dawdle here, then. The orcs won't. And if you're hurt, let Essyllt at the Healing House see to you, not me. She's better.\""
      );
    else
      say(
        '"Take the West Road out of town and keep going when it stops," Agathe says. "The elves will walk you in to Elfhome."'
      );
  }
  // staff toppers for sale (js/explore.js earnTopper fits them): Dr Wrexley's glyphs, Widow Coyle's curiosities
  const SHOPS = {
    glyphs: {
      pitch: '"Each one cast here in Lantern, from a sketch of my own."',
      items: [
        ['omega', Money.s(25)],
        ['psi', Money.s(25)],
        ['cross', Money.s(25)],
        ['star', Money.s(25)]
      ]
    },
    curios: {
      pitch: '"Curiosities, out of the Collegium, all with papers. Mostly with papers."',
      items: [
        ['wren', Money.s(30)],
        ['hourglass', Money.c(2)],
        ['hand', Money.c(2)],
        ['key', Money.s(50)]
      ]
    }
  };
  function topperShop(n, api, id) {
    const S = SHOPS[id];
    api.dialog(
      title(n, api),
      S.pitch + '\n\nYou have ' + Money.say(api.purse()) + '.',
      S.items
        .map(([t, price]) => {
          const have = api.hasTopper(t);
          return {
            label: api.topperName(t) + (have ? ' (yours)' : ' (' + Money.say(price) + ')'),
            disabled: have || api.purse() < price,
            fn: () => {
              api.addMoney(-price);
              api.save();
              api.earnTopper(t, 'Wrapped in brown paper and string');
            }
          };
        })
        .concat([{ label: 'Not today' }])
    );
  }

  // who plays a role, given the wizard you are
  function castOf(role, api) {
    const F = FOLK[role];
    if (!F || !F.cast) return null;
    return F.cast.find(k => k !== api.wizKey() && api.chars[k]) || F.cast[0];
  }
  function nameOf(role, api) {
    const F = FOLK[role];
    if (F && F.name) return F.name;
    const k = castOf(role, api);
    return k ? cap(api.chars[k].name) : '';
  }
  // a 'metLater' wizard isn't here if you're playing them
  function absent(n, api) {
    const F = FOLK[n.role];
    if (!F && Elf() && Elf().knows(n.role)) return Elf().absent(n, api);
    if (F && window.ExploreBadgers && ExploreBadgers.away(n, api)) return true; // the Thane: at his gate or in his hall
    if (F && F.night && api.night() && !api.interior()) return true;
    if (F && Year() && Year().away && Year().away(n, api)) return true; // the Master is away on the field trip
    return !!(F && F.fate === 'metLater' && F.cast.includes(api.wizKey()));
  }
  // did you meet this roster wizard at the University? (for later meetings: "we met at uni")
  function metAtUni(key, api) {
    return !!api.quest('met')[key];
  }
  const PH = () =>
    window.Placeholders || {
      probe: async () => {},
      real: () => null,
      realFace: () => null,
      standing: () => false
    };
  const Year = () => window.ExploreYear || null; // the University Year's own people (js/explore_year.js)
  // Elfhome's people (js/explore_elfhome.js) and Gilden's (js/explore_gilden.js): whichever knows the role
  const Elf = () => {
    const xs = [
      window.ExploreElfhome,
      window.ExploreGilden,
      window.ExploreRoad,
      window.ExploreBadgers,
      window.ExploreColleges // the lecturers in their rooms, once you've graduated
    ].filter(Boolean);
    return {
      knows: r => xs.some(x => x.knows(r)),
      of: r => xs.find(x => x.knows(r)),
      absent: (n, a) => Elf().of(n.role).absent(n, a),
      title: (n, a) => Elf().of(n.role).title(n, a),
      sprite: (n, a) => Elf().of(n.role).sprite(n, a),
      face: (n, a) => Elf().of(n.role).face(n, a),
      talk: (n, a) => Elf().of(n.role).talk(n, a),
      inspect: (o, a) => xs.some(x => x.inspect && x.inspect(o, a)),
      placeholder: n => {
        const x = Elf().of(n.role);
        return !!(x && x.placeholder && x.placeholder(n));
      }
    };
  };
  // every scholar's title carries their college (js/explore_colleges.js): "The Keeper of the Library (Mr Quill, Orrin)"
  const Colleges = () => window.ExploreColleges || null;
  function title(n, api) {
    const t = title0(n, api),
      C = Colleges();
    return C && !C.knows(n.role) ? C.withCollege(t, n.role, api) : t;
  }
  function title0(n, api) {
    const F = FOLK[n.role];
    if (!F) return Elf() && Elf().knows(n.role) ? Elf().title(n, api) : Year() ? Year().title(n, api) : null;
    const nm = nameOf(n.role, api);
    return nm ? F.title + ' (' + nm + ')' : F.title;
  }
  function sprite(n, api) {
    const F = FOLK[n.role];
    if (!F)
      return Elf() && Elf().knows(n.role) ? Elf().sprite(n, api) : Year() ? Year().sprite(n, api) : null;
    if (F.look) return F._sprite || null;
    if (F.ph) return PH().real(n.role) || F.sprite;
    if (F.sprite) return F.sprite;
    if (F.fighter) return (api.fighters[F.fighter] || {}).sprite || null;
    const k = castOf(n.role, api),
      c = k && api.chars[k];
    return c && c.sprite && !/mage-/.test(c.sprite) ? c.sprite : null;
  }
  // their face in the dialog box: portraits/small/<key>.jpg (a fighter's or roster wizard's thumbnail;
  // the dons' are cropped from their sprites by tools/make_folk_sprites.py, FACES)
  function face(n, api) {
    const F = FOLK[n.role];
    if (!F)
      return Elf() && Elf().knows(n.role)
        ? Elf().face(n, api)
        : Year() && Year().face
          ? Year().face(n, api)
          : null;
    if (F.look) return F._face || null;
    if (F.ph && PH().realFace(n.role)) return PH().realFace(n.role);
    const k = F.face || F.fighter || (F.cast ? castOf(n.role, api) : n.role);
    return k ? 'portraits/small/' + k + '.jpg' : null;
  }
  function knows(role) {
    return !!FOLK[role] || !!(Elf() && Elf().knows(role)) || !!(Year() && Year().knows(role));
  }

  // ── the Matriculation quest's state (saved by explore.js under quests.wren) ──
  function q(api) {
    return api.quest('wren');
  }
  function libBooks(api) {
    return api.booksRead().filter(id => /^W/.test(id)).length;
  }
  // the Library counts once you have your reader's ticket and have passed your element's primer
  function taskDone(k, api) {
    const s = q(api),
      h = mg(api) && api.homeElem();
    return k === 'library' ? !!s.library && (!h || knowsSet(api, api.glyphSets[h])) : !!s[k];
  }
  function tasksLeft(api) {
    return MATRIC.tasks.filter(([k]) => !taskDone(k, api));
  }
  // the Year's own state (quests.year): primers passed, practical casts, lectures heard
  function year(api) {
    const y = api.quest('year');
    y.primers = y.primers || {};
    y.prac = y.prac || {};
    y.lect = y.lect || {};
    return y;
  }
  const PRIMER_PRIZE = Money.s(5); // the Keeper's book prize, the first time each primer is passed
  const PRAC_CASTS = 3; // successful casts at the dummy to pass a practical
  const PRAC_SPILL = 2; // Fizzwick's leftovers, the first time
  // a line for the inventory: where you are with it
  function journal(api) {
    const s = q(api),
      out = [];
    if (!s.stage) out.push("Matriculation: see the Senior Tutor in Founders' Quad, Wrenford.");
    else if (s.stage === 1) {
      const left = tasksLeft(api);
      out.push(
        left.length
          ? 'Matriculation: ' +
              left
                .map(
                  t =>
                    t[1] +
                    (t[0] === 'library'
                      ? ' (' +
                        (s.library
                          ? "pass the Keeper's primer test"
                          : Math.min(libBooks(api), MATRIC.booksNeeded) +
                            ' of ' +
                            MATRIC.booksNeeded +
                            ' books') +
                        ')'
                      : t[0] === 'lab' && mg(api) && !knowsElem(api, api.homeElem())
                        ? ' (practical: ' +
                          Math.min(year(api).prac[api.homeElem()] || 0, PRAC_CASTS) +
                          ' of ' +
                          PRAC_CASTS +
                          ' casts)'
                        : '')
                )
                .join('; ') +
              '.'
          : 'Matriculation: everything done. Go back to the Senior Tutor.'
      );
    } else
      out.push(
        s.finals
          ? 'Graduated from the University of Wrenford (sat Finals on the first day).'
          : 'Matriculated at the University of Wrenford.'
      );
    if (s.satchel && !s.satchelDone)
      out.push("Ponder's satchel: take it back to its owner, asleep on the Meadow.");
    const yj = Year() && s.stage >= 2 ? Year().journal(api) : '';
    if (yj) out.push(yj);
    const fq = api.quest('forest');
    if (fq.best)
      out.push(
        'The Moriquende: ' +
          FOREST_ENDS[fq.best] +
          (fq.sylvara ? '. Sylvara travels with you.' : '. You could try another year.')
      );
    else if (fq.S && !fq.S.over)
      out.push(
        'The Moriquende: week ' +
          fq.S.turn +
          ' of 24, ' +
          fq.S.trees.filter(t => t.done).length +
          ' of 4 ancient trees tended. The Watch Table is under the Heart Tree in Elfhome.'
      );
    else if (fq.asked)
      out.push(
        "The Moriquende: take Mother Agathe's letter to Sylvara in Elfhome. The West Road out of Wrenford, then on past where it stops."
      );
    const cj = Colleges() && s.stage >= 1 ? Colleges().journal(api) : '';
    if (cj) out.push(cj);
    const gj = window.ExploreGilden ? window.ExploreGilden.journal(api) : '';
    if (gj) out.push(gj);
    const bj = window.ExploreBadgers ? window.ExploreBadgers.journal(api) : '';
    if (bj) out.push(bj);
    return out.join('\n');
  }

  // ── what they say ──
  const HM_SPILL_PRICE = Money.s(5),
    HM_POTION = Money.s(9); // Hollowmere's factor pays better than Widow Coyle and charges more
  const HORSE_PRICE = Money.c(2),
    STABLE_FEE_SAY = 6; // pennies: STABLE_FEE in js/explore.js
  function talk(n, api) {
    const s = q(api),
      me = api.wizName(),
      say = (_, x, ch) => api.dialog(title(n, api), x, ch || []);
    const nm = r => nameOf(r, api),
      F_ = FOLK[n.role],
      home0 = () => mg(api) && api.homeElem();
    if (Colleges()) Colleges().meet(n, api); // the first time: a word about their college and yours
    if (!F_) {
      if (Elf() && Elf().knows(n.role)) Elf().talk(n, api);
      else if (Year()) Year().talk(n, api);
      return;
    }
    if (F_ && F_.kind === 'roster') {
      const k = castOf(n.role, api),
        met = api.quest('met');
      if (k && !met[k]) {
        met[k] = true;
        api.save();
      }
    }
    // Anvilmoot's badger folk (false: not in the badger game yet, so their own lines)
    if (
      window.ExploreBadgers &&
      window.ExploreBadgers.talks(n.role) &&
      window.ExploreBadgers.talk(n, api) !== false
    )
      return;
    if (F_ && F_.lines) {
      townTalk(n, api);
      return;
    }
    if (F_ && F_.guide) {
      guideTalk(n, api);
      return;
    }
    switch (n.role) {
      case 'porter': {
        const where = [
          {
            label: 'Where is the Library?',
            fn: () =>
              say(
                0,
                '"The Remnant? Up Cornmart to Wide Street, the big domed place with the stone heads outside. Wipe your feet. The Keeper notices."',
                dirs()
              )
          },
          {
            label: 'Where are the Schools?',
            fn: () =>
              say(
                0,
                "\"West along Merrow Street, then up St Aldric's and left at Penbrook Street. The duelling court's in front of the examination halls. You'll hear it.\"",
                dirs()
              )
          },
          {
            label: 'Where is the Laboratory?',
            fn: () =>
              say(
                0,
                '"In the Parks, top of the Parkway, past the Library. As far from the colleges as the Statutes allow. If the smoke\'s white, come back tomorrow."',
                dirs()
              )
          },
          {
            label: 'Where can I sleep?',
            fn: () =>
              say(
                0,
                '"The Wren\'s Nest, on Gorse Street off Cornmart. Tell them the Lodge sent you. It won\'t make any difference, but they like to hear it."',
                dirs()
              )
          }
        ];
        function dirs() {
          return where;
        }
        if (!s.stage)
          say(
            0,
            'A broad old man in a bowler hat, with a soldier\'s back and a sword he plainly still knows how to use. "Morning. New, are you? Everyone new comes in from the east road looking like that." He nods at the arch. "You\'ll want to matriculate. The Senior Tutor, ' +
              nm('tutor') +
              ', in Founders\' Quad, through there. Keep off the grass."',
            where
          );
        else if (s.stage === 1) {
          const left = tasksLeft(api);
          say(
            0,
            '"Getting on all right, ' +
              me +
              '? ' +
              (left.length
                ? "You've still to see to: " +
                  left
                    .map(t =>
                      t[0] === 'schools'
                        ? 'the Schools'
                        : t[0] === 'library'
                          ? 'the Library'
                          : 'the Laboratory'
                    )
                    .join(', ') +
                  '."'
                : 'That\'s the lot, is it? Back to the Senior Tutor with you, then."') +
              ' He taps the side of his nose. "And keep off the grass."',
            where
          );
        } else
          say(
            0,
            '"Morning, ' +
              me +
              '." The Porter almost smiles. "Most of the Porters here held the Wardgate at Corvanthe, you know. We held it from the wrong side, as it turned out. Mind how you go out there."',
            where
          );
        return;
      }

      case 'hm_factor': {
        const n0 = api.spillTotal(),
          P = HM_SPILL_PRICE;
        say(
          0,
          'A sharp man in a good coat that has seen too much mud, with a ledger, a strongbox and two hired guards leaning on the wall behind him. "Orme, factor to House Ashcombe of Gilden. Quintessence, any element, any quantity, ' +
            Money.say(P) +
            ' a piece. Better than the University\'s licensed lot pay, and no questions about where it came from." He taps the strongbox. "It goes to Gilden by the Ore Road and from there to people who pay in silver. Where it goes after that is none of yours, nor mine."',
          [
            {
              label: 'Sell your spill (' + n0 + ' × ' + Money.short(P) + ' = ' + Money.say(n0 * P) + ')',
              disabled: n0 < 1,
              fn: () => {
                const g = api.sellSpill(P);
                api.save();
                api.toast('+' + Money.say(g) + '. Orme writes it in the ledger without looking up.');
              }
            },
            {
              label: 'Buy a potion (' + Money.say(HM_POTION) + ')',
              disabled: api.purse() < HM_POTION,
              fn: () => {
                api.addMoney(-HM_POTION);
                api.addPotions(1);
                api.save();
                api.toast('A potion, Gilden-made, the seal a gold coin stamped in wax.');
              }
            },
            buyRemedy(
              api,
              'remedy',
              HM_REMEDY,
              'A Remedy in a squat blue bottle. "Drink it and keep walking," says Orme. "It works by the mile."'
            ),
            { label: 'Not today' }
          ]
        );
        return;
      }

      case 'ostler': {
        const H = api.horse(),
          price = HORSE_PRICE;
        if (H)
          say(
            0,
            '"' +
              H.name +
              ' doing all right by you?" Abel runs a hand down her neck. "Feed her, water her, don\'t let the gleaners talk you into the Corvanthe Road after dark. She\'s got more sense than they have."'
          );
        else
          say(
            0,
            'A wiry man in a leather apron, with straw in his hair and a mare\'s nose resting on his shoulder. "Going far? You\'ll want legs better than your own. Bramble here: sound in wind and limb, steady on a road, and she doesn\'t mind a spell going off, which is more than I can say for most." He names his price. "' +
              Money.say(price) +
              ', saddle and all. Halves your time on the road, near enough. Mind, every inn will want ' +
              Money.say(STABLE_FEE_SAY) +
              ' a night to stable her, and a hungry horse is no quicker than your own feet."',
            [
              {
                label: 'Buy Bramble (' + Money.say(price) + ')',
                disabled: api.purse() < price,
                fn: () => {
                  api.addMoney(-price);
                  api.buyHorse({ name: 'Bramble' });
                  api.save();
                  api.toast('Bramble is yours. Your journeys on the roads take about half the time.');
                }
              },
              { label: api.purse() < price ? 'Not enough money' : 'Not today' }
            ]
          );
        return;
      }

      case 'bulldog':
        say(
          0,
          'One of the Proctors\' constables, in a bowler and a dark coat, with a halberd that has never been used on a student, quite. "Afternoon. Statute the Fourth: no working in the street. That includes lights, that includes warming your hands, that includes \'only a little one\'." He looks at you hard. "We had a little one, once. It took a city."'
        );
        return;
      case 'bulldog2':
        say(
          0,
          '"Welcome to Wrenford." The Bulldog at the bridge looks you up and down. "Wands, staves and familiars are permitted. Spells in the street are not. Quintessence is to be sold only to licensed dealers, Covered Market, off the Hythe. Enjoy your stay."'
        );
        return;

      case 'tutor': {
        const D = nm('tutor');
        // Like telling Gorion you're ready to leave Candlekeep: sit Finals now and skip the Year. You graduate
        // knowing everything a graduate does, but miss what the Year pays (docs/world-design.md). Until the
        // exam exists (build step 4) it's taken on the Tutor's word.
        function sitFinals() {
          const m = mg(api);
          if (!m || m.grad) return null;
          return {
            label: 'Sit Finals now',
            fn: () =>
              say(
                0,
                '"You\'ve the look of someone who\'s done this before." ' +
                  D +
                  ' studies you over the book. "If you like, you can sit Finals this afternoon, and go east with a degree in your pocket."\n\n"You\'ll miss a good deal, mind. The lectures, the clubs, the prizes and purses that go with them, the friends you\'d have made. And whatever else is going on in this town that nobody tells the Senior Tutor." A dry look. "Most people stay."',
                [
                  {
                    label: 'Sit Finals',
                    fn: () =>
                      !s.college && Colleges()
                        ? Colleges().choose(api, title(n, api), () => pickElectives([]))
                        : pickElectives([])
                  },
                  { label: "On reflection, I'll stay" }
                ]
              )
          };
        }
        function pickElectives(chosen) {
          const home = api.homeElem(),
            ban = api.barred(),
            left = api.elems.filter(e => e !== home && e !== ban && !chosen.includes(e));
          if (chosen.length >= 3) {
            graduateNow(chosen);
            return;
          }
          say(
            0,
            (chosen.length
              ? '"' + chosen.map(up).join(', ') + '. And?"'
              : 'The papers are long, and the viva is longer, and at the end of it ' +
                D +
                ' asks: "Your own element is ' +
                up(home) +
                '. ' +
                up(ban) +
                " you'll never have, and there's no shame in that. Which three more did you read for?\"") +
              ' (' +
              (3 - chosen.length) +
              ' to choose)',
            left.map(e => ({ label: up(e), fn: () => pickElectives(chosen.concat(e)) }))
          );
        }
        function graduateNow(els) {
          api.graduate(els);
          s.stage = 2;
          s.finals = true;
          s.library = s.lab = s.schools = s.spar1 = true;
          api.save();
          api.toast(
            'Graduated! You know ' +
              [api.homeElem()].concat(els).map(up).join(', ') +
              ', every glyph, wheel and ring.'
          );
          say(
            0,
            '"Then by the authority of the University, ' +
              me +
              ', you are a graduate of it." The lamp on the bench lights itself, softly, and goes out. "There. You saw nothing."\n\n"The east road goes to Hollowmere, and past Hollowmere to Corvanthe. Bring back what you can. Books, if you find them. Names, if you find those."'
          );
        }
        if (!s.stage) {
          say(
            0,
            D +
              ', small and grey and very upright, is reading on the bench by the chapel, an unlit lamp alongside. The book closes on a finger. "Another one from the east road. Sit." A long look at you for a long moment, as if reading the end of the story first.\n\n"Everyone who teaches here was away from Corvanthe on the day. A visit, a dig, a funeral. We came here because it was far, and small, and nobody had ever done anything dangerous in it. We teach what we should have been taught: that a working is a promise you make to the world, and the world holds you to it."\n\n"Matriculate, and we will teach you to keep it."',
            [
              {
                label: 'Matriculate',
                fn: () =>
                  !s.college && Colleges() ? Colleges().choose(api, title(n, api), matric) : matric()
              },
              sitFinals(),
              { label: 'Not yet' }
            ].filter(Boolean)
          );
          function matric() {
            s.stage = 1;
            api.save();
            say(
              0,
              '"Good." ' +
                D +
                ' writes your name in a ledger, slowly, in ink. "Three things before you are one of us. First, the Remnant Library: the Keeper will tell you what we lost, and give you your first glyphs, because you cannot cast what you cannot write. Then the Laboratory: the Master there will show you your first working, and what a working really is, which nobody ever believes until they see it. And last, a bout at the Schools: the Master will teach you to fight, because you will be fought." A card with a crest on it is pressed into your hand. "Come back when it\'s done."'
            );
            api.toast('Matriculation begun: the Library, the Laboratory and the Schools.');
          }
          return;
        }
        // a save from before colleges: she asks, then carries on as before
        if (!s.college && Colleges()) {
          Colleges().choose(api, title(n, api), () => talk(n, api));
          return;
        }
        if (s.stage === 1) {
          const left = tasksLeft(api);
          if (left.length) {
            say(
              0,
              '"Still to do: ' +
                left.map(t => t[1]).join('; ') +
                '." Back to the book, then, without looking up: "There\'s no hurry. Hurry is how we got here."',
              [sitFinals(), { label: 'Thank you' }].filter(Boolean)
            );
            return;
          }
          say(
            0,
            D +
              ' reads the card back, each mark on it, and nods. "The Master of the Schools says you fight like someone who means to come home. The Keeper says you read like someone who is listening. And the Laboratory says you are still alive, which from them is high praise."\n\n"Then by the authority of the University, ' +
              me +
              ', you are matriculated." For a moment the lamp on the bench lights itself, very softly, and goes out again. "There. You saw nothing."',
            [
              {
                label: 'Take your gown',
                fn: () => {
                  s.stage = 2;
                  api.addMoney(MATRIC.reward.purse);
                  api.addPotions(MATRIC.reward.potions);
                  api.save();
                  api.toast(
                    'Matriculated! +' +
                      Money.say(MATRIC.reward.purse) +
                      ' and ' +
                      MATRIC.reward.potions +
                      ' potions.'
                  );
                  setTimeout(
                    () =>
                      api.earnTopper(
                        'lantern',
                        'The Senior Tutor adds something from a drawer: a little gold lantern, made to sit on a staff. "Every Finder carries one. You\'ll be finding things now"'
                      ),
                    1800
                  );
                  say(
                    0,
                    '"The east road goes to Hollowmere, and past Hollowmere to Corvanthe. You\'ll go, I expect. They all go." A quiet moment. "Bring back what you can. Books, if you find them. Names, if you find those. And when you are ready to write workings of your own, come and find me: we are building a workshop for it, at Lantern College. It isn\'t ready. Neither are you."'
                  );
                }
              }
            ]
          );
          return;
        }
        const yt = Year() && mg(api) && !mg(api).grad ? Year()._Y(api).term : 0;
        if (yt >= 1 && yt <= 3) {
          const left = Year().termNeeds(api),
            names = ['', 'Michaelmas', 'Hilary', 'Trinity'];
          say(
            0,
            '"' +
              me +
              '." ' +
              D +
              ' marks a place in the book. "' +
              names[yt] +
              ' term. ' +
              (left.length
                ? 'Before ' + (yt === 3 ? 'Finals' : 'Collections') + ': ' + left.join('; ') + '.'
                : "You're ready for " +
                  (yt === 3 ? 'Finals' : 'Collections') +
                  '. Professor Thorley, in the Examination Schools.') +
              '" A pause. "Lectures are in the Schools, by the court. The Fancy box in the yard in the evenings, and they\'ll tell you it\'s good for the character."' +
              (Year().tutorialDue(api)
                ? ' "And I\'ll see you and your partner for a tutorial this term: my rooms, Staircase III, in the corner there."'
                : '') +
              ' Back to the book. "Hurry is how we got here. But do get on."',
            [sitFinals(), { label: 'Thank you' }].filter(Boolean)
          );
          return;
        }
        say(
          0,
          '"' +
            me +
            '." ' +
            D +
            ' marks a place in the book. "The workshop at Lantern College is not ready yet. When it is, you\'ll write your own workings there, and we\'ll see whether you\'ve listened." A pause. "Have you been east?"',
          [
            {
              label: 'Ask about Corvanthe',
              fn: () =>
                say(
                  0,
                  '"It was the greatest university in the world, and it knew it. That was the trouble. Every one of us here could have been in the Collegium that day. Some of us were meant to be." The book opens again. "I was meant to be."'
                )
            },
            {
              label: 'Ask about the Statutes',
              fn: () =>
                say(
                  0,
                  '"Five rules, and a sixth in pencil. No working larger than its maker; none without a witness; none that cannot be undone; none in the street; no Word spoken that is not understood. The sixth says don\'t be clever. That one\'s mine."'
                )
            }
          ]
        );
        return;
      }

      case 'weizan': {
        const M = nm('weizan'),
          mk = castOf('weizan', api);
        if (!s.stage) {
          say(
            0,
            M +
              ' is drilling three students on the court, slowly, over and over. "Not matriculated? Then you\'re not mine to teach yet. Founders\' Quad: the Senior Tutor. Go on."'
          );
          return;
        }
        const sparHobbes = {
          label: s.spar1 ? 'Spar with Bulldog Hobbes again' : 'Spar with Bulldog Hobbes',
          fn: () =>
            api.spar({
              foes: [{ key: 'soldier', level: 0, name: 'Bulldog Hobbes' }],
              text: {
                winTitle: 'A Clean Bout',
                win: 'Hobbes picks himself up and shakes your hand. "Not bad. You looked at my feet."',
                loseTitle: 'Down in the Chalk',
                lose: 'Hobbes helps you up. "Again. Watch my feet, not my sword."'
              },
              onWin: () => {
                if (!s.spar1) {
                  s.spar1 = true;
                  api.save();
                  api.toast('The Master nods. Now a bout with the Master.');
                }
              }
            })
        };
        // the Master holds back with a new student: the inner ring only, a strike and a ward, both in the
        // student's barred element, so the ward is the opposite of what the student strikes with (the lesson)
        // (his own bans win: Weizan can't cast Dark, so against an Arcane student he takes the next element he can)
        const m = mg(api),
          bar = api.barred(),
          banned = (api.chars[mk] || {}).forbidden || [],
          wardEl = [
            bar,
            api.homeElem(),
            'fire',
            'air',
            'lightning',
            'arcane',
            'water',
            'earth',
            'ice',
            'dark'
          ].find(e => e && !banned.includes(e)),
          wardName = wardEl ? wardEl[0].toUpperCase() + wardEl.slice(1) : '',
          onBar = wardEl === bar,
          holdBack =
            m && !m.grad
              ? {
                  elems: [wardEl],
                  cats: ['damage', 'protect'],
                  rings: 1,
                  glyphs: api.glyphs.map((_, i) => i),
                  skin: false
                }
              : null;
        const duelMaster = {
          label: s.schools ? 'Duel the Master again' : 'Duel the Master',
          fn: () =>
            api.spar({
              foes: [
                holdBack ? { key: mk, wizard: true, known: holdBack, hp: 36 } : { key: mk, wizard: true }
              ],
              text: {
                winTitle: 'Bout to You',
                win:
                  M +
                  ' lowers ' +
                  'the guard' +
                  '. "Good. You struck the ward with its opposite, you guarded when I meant to strike, and you didn\'t do anything clever. Pass."',
                loseTitle: 'Not Yet',
                lose:
                  '"Again, when you\'re ready," says ' +
                  M +
                  '. "There\'s no shame on this court. The shame is out there, if you go before you\'re ready."'
              },
              onWin: () => {
                if (!s.schools) {
                  s.schools = true;
                  api.save();
                  api.toast('The Schools: passed.');
                }
              }
            })
        };
        if (!s.spar1) {
          say(
            0,
            M +
              ' looks you over. "Most wizards die to a man with a stick. You\'re clever, so you think about the spell, and he\'s already hit you." ' +
              M +
              ' taps the court with a foot.\n\n"Three things you can always do, free, and they always go off: Attack, Guard, Grapple. Guard beats Attack, and hits back. Grapple beats Guard. Attack beats Grapple. They sit in the middle of your three wheels. Learn them before you learn anything else."\n\n"Bulldog Hobbes has kindly volunteered. He hasn\'t, but he will. Inside the circle nothing you do will last past the bout, and the University\'s healers will patch you up after."',
            [sparHobbes, { label: 'Not now' }]
          );
          return;
        }
        if (!s.schools && m && !m.cats.length) {
          say(
            0,
            '"Good. Now go and learn to cast something." ' +
              M +
              " nods toward the Parkway. \"The Laboratory. I'm not duelling a wizard with no spells: that's not a bout, it's an assault. Come back when you can strike.\"",
            [sparHobbes, { label: 'Not now' }]
          );
          return;
        }
        if (!s.schools) {
          say(
            0,
            '"Now me." ' +
              M +
              ' steps into the circle.' +
              (holdBack
                ? " \"I'll hold back to the inner ring: a strike, a ward and the Actions, nothing else. Fair's fair. " +
                  (onBar
                    ? 'And my ward will be ' +
                      wardName +
                      ', the one element you can\'t cast. Think about what that means."'
                    : 'Your barred element is barred to me too, so my ward will be ' +
                      wardName +
                      ', your own. It shrugs off your strikes. But a ward stops magic and nothing else. Think about that."')
                : '') +
              ' "The wheel: Damage, Protection, Dispel, chosen in secret, and they meet. A ward stops a strike; a dispel tears a ward; a strike punishes a dispel. Each element has its opposite across the wheel: Fire and Water, Air and Earth, Lightning and Ice, the Arcane and the Dark. Strike a ward with its opposite and it comes apart in your hands."\n\n"Show me you were listening."',
            [duelMaster, sparHobbes, { label: 'Not now' }]
          );
          return;
        }
        if (Year() && Year().skinDue(api)) {
          const Yr = year(api),
            did = Yr.prac.skin || 0;
          const skin = {
            label: 'Steelhide at the dummy (' + did + ' of ' + PRAC_CASTS + ')',
            fn: async () => {
              const ok = await api.practise({
                cat: 'protect',
                elem: 'earth',
                theme: 'stoneskin',
                tier: 3, // a skin's ritual is 4 pairs (SKIN_MG_TIER)
                name: 'Steelhide'
              });
              const n = (Yr.prac.skin || 0) + (ok ? 1 : 0);
              Yr.prac.skin = n;
              if (n >= PRAC_CASTS) {
                api.learn({ skin: true });
                api.save();
                api.toast('You can cast Steelhide.');
                say(
                  0,
                  '"Good." ' +
                    M +
                    ' raps your sleeve with a knuckle: it rings like a pot. "A ward stops a spell. That stops a blade. Know which you\'re facing, and remember it costs you a little every round you keep it up."'
                );
                return;
              }
              api.save();
              say(
                0,
                ok
                  ? 'Your skin greys and hardens, and the training blade skids off it. "' +
                      n +
                      ' of ' +
                      PRAC_CASTS +
                      '."'
                  : 'It flickers and is gone. "Again."',
                [skin_(), { label: 'Enough for now' }]
              );
            }
          };
          const skin_ = () => {
            const d = Yr.prac.skin || 0;
            return Object.assign({}, skin, {
              label: 'Steelhide at the dummy (' + d + ' of ' + PRAC_CASTS + ')'
            });
          };
          say(
            0,
            '"Hilary term. Walls." ' +
              M +
              ' sets a straw dummy with a wooden sword in the circle. "Wards stop magic and nothing else. A man with a blade walks straight through your best ward. So: Steelhide. Your own skin, made hard as a breastplate. It soaks blows until it\'s worn through, and it costs you a little mana every round you keep it." A nod at the dummy. "Three good casts."',
            [skin, duelMaster, sparHobbes, { label: 'Not now' }]
          );
          return;
        }
        if (Year() && Year().tripTalk && Year().tripTalk(api, M)) return;
        say(
          0,
          '"' +
            me +
            '." ' +
            M +
            ' doesn\'t stop the drill. "The court is open whenever you want it. Use it. The Echoes in Corvanthe don\'t give second bouts."' +
            (s.stage >= 2
              ? "\n\n\"And keep yourself sharp. When the Schools next take a party east, to walk the Corvanthe Road and see what we're training for, I'll want students who can hold a line. I'll be going. You might be.\""
              : ''),
          [duelMaster, sparHobbes]
            .concat(api.teachChoices ? api.teachChoices({ rings: true, who: M }) : []) // companions' lessons
            .concat([{ label: 'Not now' }])
        );
        return;
      }

      case 'keeper': {
        const K = nm('keeper'),
          read = libBooks(api);
        // the primers (js/explore_study.js): study a set's four glyphs, then the Keeper's flash-card test
        const Y = year(api),
          primerName = id => (id === 'dispel' ? 'Dispel' : up(id));
        async function sitPrimer(id) {
          const r = await api.primer(id);
          if (!r || !r.passed) {
            api.save();
            return;
          }
          const set = api.glyphSets[id],
            fresh = !Y.primers[id];
          api.learn({ glyphs: set });
          Y.primers[id] = true;
          if (fresh) api.addMoney(PRIMER_PRIZE);
          api.save();
          api.toast(
            'Learnt the glyphs of ' +
              primerName(id) +
              ': ' +
              set.map(i => api.glyphs[i]).join(' ') +
              (fresh ? ' · book prize, ' + Money.say(PRIMER_PRIZE) : '')
          );
        }
        const studyBtn = id => ({ label: 'Study the primer of ' + primerName(id), fn: () => sitPrimer(id) });
        function givePrimer() {
          const home = api.homeElem(),
            set = home && api.glyphSets[home];
          if (!mg(api) || !set || knowsSet(api, set)) {
            api.toast('The Library: done.');
            return;
          }
          say(
            0,
            '"And this." ' +
              K +
              ' slides a thin, much-mended book across the desk: A Primer of ' +
              up(home) +
              '. "Four glyphs. Learn them by heart, in order: you cannot cast what you cannot write. When you know them, I\'ll test you at the desk. Fail and you study it again. Nobody has ever run out of tries in this library."',
            [studyBtn(home), { label: 'Later' }]
          );
        }
        // after Matriculation: read ahead. Every primer but your barred element's (and Dispel's)
        function readAhead() {
          const ban = api.barred(),
            ids = api.elems
              .filter(e => e !== ban)
              .concat('dispel')
              .filter(id => !knowsSet(api, api.glyphSets[id]));
          return ids.map(studyBtn);
        }
        if (!s.stage) {
          say(
            0,
            K +
              ' stands on the Library steps with a ring of keys, watching readers in and out like a shepherd counting sheep. "The Remnant is open to members of the University. You are not one yet. The Senior Tutor, in Founders\' Quad, can mend that."'
          );
          return;
        }
        if (!s.library) {
          if (read >= MATRIC.booksNeeded) {
            say(
              0,
              '"You read them." ' +
                K +
                ' looks almost surprised. "Most skim. You can tell: they come out talking." A long breath. "Every book in there came out of Corvanthe in somebody\'s arms, or was written here since by somebody who should have been there. That is what a library is, now. A list of the people who were carrying things."',
              [
                {
                  label: "Take your reader's ticket",
                  fn: () => {
                    s.library = true;
                    api.save();
                    givePrimer();
                  }
                }
              ]
            );
          } else
            say(
              0,
              '"Inside, through the doors behind me. The reading room is at the front; the stacks go back further than they should. Read ' +
                MATRIC.booksNeeded +
                ' of the Remnant books and come and tell me about them." ' +
                (read
                  ? K + ' checks a slip. "You\'ve read ' + read + '."'
                  : '"No candles. No reading aloud."')
            );
          return;
        }
        if (home0() && !knowsSet(api, api.glyphSets[home0()])) {
          givePrimer();
          return;
        }
        if (read >= 7 && !api.hasTopper('orrery')) {
          say(
            0,
            '"All seven." ' +
              K +
              ' looks at you over the keys for a long moment. "Nobody reads all seven." A small gold orrery comes out of a coat pocket, three rings round a little glowing heart. "This sat on the Collegium librarian\'s staff. She would want a reader to have it."',
            [
              {
                label: 'Take it',
                fn: () => api.earnTopper('orrery', 'Its rings turn on their own, very slowly')
              }
            ]
          );
          return;
        }
        const ahead = mg(api) ? readAhead() : [],
          beat = Year() && Year().keeperBeat(api, K);
        if (beat) {
          say(
            0,
            '"' +
              me +
              '." ' +
              K +
              ' has been waiting for you on the steps, which he never does. "A word. Inside."',
            [beat]
          );
          return;
        }
        say(
          0,
          '"' +
            me +
            '." ' +
            K +
            ' unlocks a door for someone without looking. "Forty years I\'ve kept libraries, and I never kept one that was all lost property before." A sniff. "If you find books in Corvanthe, bring them here. If you find a Collegium seal on them, bring them here faster. Some of our colleagues\' last work is still lying in those streets."' +
            (ahead.length
              ? '\n\n"Reading ahead? The primers are on the desk. A glyph learnt early is never wasted, though the Laboratory won\'t let you near an element until you\'ve heard its lecture."'
              : ''),
          ahead.length ? ahead.concat({ label: 'Not now' }) : []
        );
        return;
      }

      case 'fizzwick': {
        const F = nm('fizzwick');
        if (!s.stage) {
          say(
            0,
            F +
              ' is sitting on an upturned bucket outside the Laboratory, eyebrows singed, drinking tea that smokes. "No, no. Matriculate first. The Statutes won\'t let me blow up anyone who isn\'t a member of the University." A beam. "Founders\' Quad."'
          );
          return;
        }
        // the bench (js/explore_lab.js): once his samples are in, you brew your own; it replaced his old
        // "two spill for a potion". A brew gone wrong is a muddle, which he unweaves back into its spill.
        const benchOpen = !!(Year() && Year().samplesStage(api) === 'done' && window.ExploreLab),
          fk = castOf('fizzwick', api),
          fface = fk ? 'portraits/small/' + fk + '.jpg' : '';
        const SP = api.spillNames ? api.spillNames() : {};
        // a healing draught weighs out a bunch of its herb with the spill (js/explore_lab.js HERBS)
        const HERB_OF = {
          fire: 'feverfew',
          lightning: 'feverfew',
          air: 'mint',
          ice: 'mint',
          arcane: 'comfrey',
          dark: 'comfrey'
        };
        function bench() {
          const wq = api.quest('wren');
          if (!wq.herbGift) {
            wq.herbGift = 1;
            for (const h of ['feverfew', 'mint', 'comfrey']) api.addItem('herb_' + h, 2);
            api.save();
            api.toast('Fizzwick gives you two bunches each of feverfew, mint and comfrey.');
          }
          const have = Object.keys(SP).filter(e => api.spillOf(e) >= LAB_BREW);
          if (!have.length) {
            say(
              0,
              '"Two pieces of one kind, that\'s the recipe. You haven\'t got two of anything." ' +
                F +
                ' looks almost hurt. "Corvanthe\'s full of it."'
            );
            return;
          }
          say(
            0,
            '"Which spill shall we brew from?" ' +
              F +
              ' is already lighting the burner. "Any kind makes a healing draught, but Water and Earth make a remedy: slow, it mends you over hours, not in a fight. And every kind has its own elixir, if you know the trick of it. The heart comes over in its own colour."',
            have
              .map(e => ({
                label: SP[e][0] + ' (' + api.spillOf(e) + ')',
                fn: () => recipeFor(e)
              }))
              .concat({ label: 'Not now' })
          );
        }
        // heal or elixir: what the spill becomes (docs/potions-design.md, "What each spill brews")
        function recipeFor(e) {
          const elx = api.elixirFor && api.elixirFor(e),
            herb = HERB_OF[e],
            noHerb = herb && api.countItem('herb_' + herb) < 1,
            heal =
              e === 'water' || e === 'earth'
                ? 'A remedy'
                : 'A healing draught' + (noHerb ? ' (needs ' + herb + ': Mother Agathe sells it)' : '');
          if (!elx && !noHerb) return brewWith(e);
          if (!elx)
            return say(
              0,
              '"A healing draught wants a bunch of ' +
                herb +
                ' weighed out with it, and you haven\'t any." ' +
                F +
                ' shrugs. "Mother Agathe sells it, by the Covered Market."',
              [{ label: 'Back', fn: bench }]
            );
          say(
            0,
            '"' +
              SP[e][0][0].toUpperCase() +
              SP[e][0].slice(1) +
              '! Healing, or the elixir?" ' +
              F +
              ' taps the card. "' +
              elx.name +
              ': ' +
              elx.text +
              '"',
            [
              { label: heal, disabled: noHerb, fn: () => brewWith(e) },
              { label: elx.name, fn: () => brewWith(e, elx) },
              { label: 'Not now' }
            ]
          );
        }
        function brewWith(e, elixir) {
          const herb = !elixir && HERB_OF[e];
          if (herb && api.countItem('herb_' + herb) < 1) return recipeFor(e);
          api.takeSpillOf(e, LAB_BREW);
          if (herb) api.takeItem('herb_' + herb, 1);
          api.save();
          api.hold && api.hold(true);
          window.ExploreLab.brew(api, {
            elem: e,
            spillName: SP[e][0],
            elixir: elixir || null,
            herb: herb ? { key: herb, name: herb[0].toUpperCase() + herb.slice(1) } : null,
            name: F,
            face: fface,
            again: () => api.spillOf(e) >= LAB_BREW && (!herb || api.countItem('herb_' + herb) > 0)
          }).then(res => {
            api.hold && api.hold(false);
            api.save();
            if (res && res.again) brewWith(e, elixir);
          });
        }
        function unweave() {
          const m = api.muddles();
          say(
            0,
            '"A muddle? Easily mended. It\'s still all there, only tangled." ' +
              F +
              ' stands it on a ward-plate. "Cast a dispel at it, a small one, and it\'ll come undone into the spill it was. Miss, and we try again. It\'s only time."',
            m
              .map(x => ({
                label:
                  'Unweave the ' +
                  api.itemName('muddle_' + x.e).toLowerCase() +
                  (x.n > 1 ? ' (' + x.n + ')' : ''),
                fn: async () => {
                  const ok = await api.practise({ cat: 'dispel', elem: x.e, tier: 1 });
                  api.passTime(30);
                  if (ok) {
                    api.takeItem('muddle_' + x.e, 1);
                    api.addSpill(x.e, LAB_BREW);
                    api.save();
                    say(
                      0,
                      'The cloudy brew shivers, untwists, and settles in the bottom of the bottle as ' +
                        LAB_BREW +
                        ' clean pieces of ' +
                        SP[x.e][0] +
                        '. "There. Good as new, and nothing lost but the afternoon."',
                      [{ label: 'To the bench', fn: bench }, { label: 'Thank you' }]
                    );
                  } else {
                    api.save();
                    say(0, 'It fizzles. The muddle sits there looking smug. "Again!" says ' + F + '.', [
                      { label: 'Try again', fn: unweave },
                      { label: 'Later' }
                    ]);
                  }
                }
              }))
              .concat({ label: 'Not now' })
          );
        }
        const brew = benchOpen
          ? { label: 'Brew a draught at the bench (' + LAB_BREW + ' spill of a kind)', fn: bench }
          : null;
        const muddled = benchOpen && api.muddles().length ? [{ label: 'Unweave a muddle', fn: unweave }] : [];
        // a practical: cast at the dummy until it's landed PRAC_CASTS times (retakes free); then grant and go on
        const Y = year(api);
        function practical(e, cat, onPass) {
          const key = cat + ':' + e,
            did = Y.prac[key] || Y.prac[e] || 0;
          return {
            label: 'Cast at the dummy (' + did + ' of ' + PRAC_CASTS + ')',
            fn: async () => {
              const ok = await api.practise({ cat, elem: e, tier: 1 });
              const n = (Y.prac[key] || Y.prac[e] || 0) + (ok ? 1 : 0);
              Y.prac[key] = n;
              if (cat === 'damage') Y.prac[e] = n;
              if (n >= PRAC_CASTS) {
                const fresh = !Y.prac['done:' + key];
                Y.prac['done:' + key] = true;
                api.learn({ elems: [e], cats: [cat] });
                if (fresh) api.addSpill(e, PRAC_SPILL);
                api.save();
                onPass();
                return;
              }
              api.save();
              say(
                0,
                ok
                  ? 'The dummy smoulders. ' +
                      F +
                      ' makes a mark on a slate. "' +
                      n +
                      ' of ' +
                      PRAC_CASTS +
                      '. Again!"'
                  : 'It fizzles, with a smell like a snuffed candle. ' +
                      F +
                      ' is unbothered. "That\'s what the dummy\'s for. Again!"',
                [practical(e, cat, onPass), { label: 'Enough for now' }]
              );
            }
          };
        }
        const shard =
          s.lab && !api.hasTopper('shard')
            ? [
                {
                  label: 'Fuse a quintessence shard for your staff (' + SHARD_SPILL + ' spill)',
                  disabled: api.spillTotal() < SHARD_SPILL,
                  fn: () => {
                    api.takeSpill(SHARD_SPILL);
                    api.save();
                    api.earnTopper(
                      'shard',
                      'The spill runs together in the crucible into one long crystal, and Fizzwick binds it in gold wire'
                    );
                  }
                }
              ]
            : [];
        // the bottled Echo is of your barred element, so your own is its opposite (×1.5): the lesson
        const home = home0(),
          eEl = home ? api.barred() : 'fire',
          sector = SECTOR_OF[eEl],
          wasWho = WHO_WAS[eEl];
        const echoFight = {
          label: 'Face the bottled Echo',
          fn: () =>
            api.spar({
              foes: [{ key: 'echo_' + eEl + '_weak', level: 0, name: 'The Bottled Echo' }],
              text: {
                winTitle: 'Back in the Bottle',
                win:
                  'It flickers and shrinks and pours itself back into the bottle like a sulking cat. ' +
                  F +
                  ' corks it, delighted. "Passed! It always reforms. It leaves a little behind, though; here, keep that."',
                loseTitle: 'Singed',
                lose:
                  'The wards flare and the Echo is back in its bottle, sulking. ' +
                  F +
                  ' pats out your sleeve. "Everybody fails the first time. Except the ones who fail the second."'
              },
              onWin: () => {
                if (!s.lab) {
                  s.lab = true;
                  api.addSpill(eEl, 1);
                  api.save();
                  api.toast('The Laboratory: passed. +1 spill');
                  setTimeout(
                    () =>
                      api.earnTopper(
                        'cage',
                        'Fizzwick hands over a little gold cage with a wisp inside. "A souvenir! It\'s quite safe. Mostly"'
                      ),
                    1800
                  );
                }
              }
            })
        };
        if (!s.lab) {
          if (home && !knowsSet(api, api.glyphSets[home])) {
            say(
              0,
              F +
                " bounds up, then stops. \"Oh. You can't write yet, can you? Not a single glyph.\" A sympathetic wince. \"Can't cast what you can't write. Library first, there's a dear: the Keeper has a primer for your element. Then come back and I'll show you something marvellous.\""
            );
            return;
          }
          if (home && !knowsElem(api, home)) {
            const did = Y.prac[home] || 0;
            const intro = did
              ? F +
                ' has set up a fresh dummy. "' +
                did +
                ' of ' +
                PRAC_CASTS +
                '! Again: four glyphs, in order, quick and clean."'
              : F +
                ' bounds up. "The primer! You\'ve learnt it? Show me." You trace the four glyphs of ' +
                up(home) +
                ' in the air, a little shakily. "Good! Now: a glyph is a word. A working is a sentence, and the world is listening." You are led into the Laboratory, to a scorched bench and a straw dummy in a warded ring.\n\n"Watch the glyphs as they come, then write them, quick and clean, and let it go at the dummy. Small: the smallest ring. The Statutes are very firm about small. Land it ' +
                PRAC_CASTS +
                ' times and you\'ve passed the practical."';
            say(0, intro, [
              practical(home, 'damage', () => {
                api.toast('You can cast: ' + up(home) + ' strikes, inner ring.');
                say(
                  0,
                  'The third one comes out of you all at once, and the dummy is suddenly a smoking ruin. ' +
                    F +
                    ' claps. "Marvellous! Disgraceful! Exactly right." The dummy is swept into a bucket.\n\n"Now the safety test. Everyone here thinks a spell is a thing you do. It isn\'t. It\'s a thing you let loose, and this is what it looks like when it won\'t go back." A bottle is set on the bench. Inside it something small is pacing: an Echo, out of ' +
                    sector +
                    '. ' +
                    up(wasWho) +
                    ', we think. "' +
                    up(eEl) +
                    '. And what\'s its opposite, across the wheel? Yes. Yours."\n\n' +
                    F +
                    ' unstoppers it before you can answer.',
                  [echoFight, { label: 'Not now' }]
                );
              }),
              { label: 'Not now' }
            ]);
            return;
          }
          say(
            0,
            F +
              ' bounds up. "The safety test! Wonderful. Nobody\'s failed it in weeks." You are led to a warded ring in the grass, where a bottle sits on a stone. Inside it something small is pacing.\n\n"An Echo. A little one, out of ' +
              sector +
              ': ' +
              wasWho +
              ", we think. Everyone here thinks a spell is a thing you do. It isn't. It's a thing you let loose, and this is what it looks like when it won't go back. " +
              up(eEl) +
              ', so: what\'s its opposite? Yes. And a strong ward, and a quick dispel. Ready?"\n\n' +
              F +
              ' unstoppers it before you can answer.',
            [echoFight, { label: 'Not now' }]
          );
          return;
        }
        const ready = mg(api)
          ? api.elems.filter(e => e !== api.barred() && !knowsElem(api, e) && knowsSet(api, api.glyphSets[e]))
          : [];
        const later = (Year() ? Year().labPracticals(api) : []).map(p => {
          const b = practical(p.elem, p.cat, () => {
            api.toast(
              'You can cast: ' +
                (p.cat === 'protect' ? 'wards, and Seal Ward' : 'dispels, and Cleanse Self') +
                '.'
            );
            say(
              0,
              F +
                ' claps. "' +
                (p.cat === 'protect'
                  ? 'A wall! Lovely. Now go and stand behind it.'
                  : 'Unmade, neat as a seam. Lovely.') +
                '"'
            );
          });
          b.label = 'Practical: ' + p.name + ' (' + b.label.replace(/^Cast at the dummy \(|\)$/g, '') + ')';
          return b;
        });
        const pracs = later.concat(
          ready
            .filter(e => Y.lect[e])
            .map(e => {
              const b = practical(e, 'damage', () => {
                api.toast('You can cast: ' + up(e) + ' strikes.');
                say(
                  0,
                  F +
                    ' beams at the scorch marks. "' +
                    up(e) +
                    '! Passed. Take these, I\'ve no use for them." A twist of paper with something glittering in it.'
                );
              });
              b.label =
                'Practical: ' + up(e) + ' (' + b.label.replace(/^Cast at the dummy \(|\)$/g, '') + ')';
              return b;
            })
        );
        // after graduation the Laboratory's field work is approved (js/explore_year.js, the sample trip)
        const samples =
          Year() && Year().samplesStage && mg(api) && mg(api).grad
            ? Year().samplesStage(api) === 'done'
              ? 'done'
              : 'offer'
            : '';
        const readAheadNote =
          ready.length && !pracs.length
            ? '\n\n"Been reading ahead, have you? ' +
              ready.map(up).join(', ') +
              '! Good. Hear the lecture first, then come to me. The Statutes, you know."'
            : '';
        say(
          0,
          '"' +
            me +
            '! Still in one piece, I see." ' +
            F +
            ' waves at the smoking chimney. ' +
            (benchOpen
              ? '"The bench is yours whenever you like: bring two pieces of spill of a kind and brew your own draught. Titration and the alembic, the real thing. I\'ll stand well back."'
              : '"I\'d brew you potions, but the Statutes won\'t let me teach anyone the bench who hasn\'t done proper field work. The samples, you know. I never do anything they say I mustn\'t." A pause. "Lately."') +
            (samples === 'offer'
              ? '\n\n"And, oh! The field work is approved! Samples from Cindergate! Ask me, ask me."'
              : s.stage >= 2 && !samples
                ? "\n\n\"Oh! And the Laboratory wants fresh samples from Cindergate, properly collected, by somebody with a licence and an escort. Field work. I've put my name down. When it's approved, I'll want a pair of hands that has passed the safety test.\""
                : '') +
            readAheadNote,
          (samples === 'offer'
            ? [{ label: 'The samples from Cindergate', fn: () => Year().samplesTalk(api, F) }]
            : []
          ).concat(
            pracs,
            brew ? [brew] : [],
            muddled,
            shard,
            api.teachChoices ? api.teachChoices({ cleanse: true, who: F }) : [], // companions' lessons
            [
              {
                label: 'Ask about spill',
                fn: () =>
                  say(
                    0,
                    '"Quintessence. What\'s left when a working is unmade: pure element, settled out like frost. Every bit of it in Corvanthe was a person, once, more or less." A sip of tea. "We try not to think about it. We\'re very good at not thinking about things, here. It\'s the one thing we learned."',
                    brew ? [brew] : []
                  )
              }
            ]
          )
        );
        return;
      }

      case 'chaplain': {
        const C = nm('chaplain'),
          hurt = api.hp() < api.maxHp();
        say(
          0,
          C +
            ' is laying fresh flowers at the foot of the Memorial, one bunch at a time, reading the cards. "There\'s a card for every one of them, in the end." "Some years it takes a while."\n\n' +
            (hurt
              ? C + ' sees how you are standing. "You\'ve been hurt. Kneel a moment."'
              : '"Go gently out there. And come back."'),
          [
            {
              label: hurt
                ? 'Kneel and be healed (' + api.hp() + ' → ' + api.maxHp() + ' HP)'
                : 'Light a candle',
              fn: () => {
                if (hurt) {
                  api.healFull();
                  api.toast('A warmth, very quiet, nothing anyone could call a spell. You are whole.');
                } else api.toast('You light a candle for the Absent. It does not go out.');
              }
            },
            {
              label: 'Ask about the Memorial',
              fn: () =>
                say(
                  0,
                  '"Magister Orrin. He voted against the Word, and lost the vote, and stayed in the Collegium anyway because his students were there." A wreath is set straight. "We put up a statue of the one man who said no. It\'s a poor sort of apology, but it\'s the one we could afford."'
                )
            }
          ]
        );
        return;
      }

      case 'dealer': {
        const D = nm('dealer'),
          n = api.spillTotal();
        say(
          0,
          D +
            ' keeps a stall hung with oilcloth and a licence in a gilt frame, and a ledger chained to the counter. "Quintessence bought, by licence of the University, at a fair price, ' +
            Money.say(SPILL_PRICE) +
            ' a piece, which is to say mine." A smile like a ledger. "And potions, for those who\'d rather not brew."',
          [
            {
              label:
                'Sell your spill (' +
                n +
                ' × ' +
                Money.short(SPILL_PRICE) +
                ' = ' +
                Money.say(n * SPILL_PRICE) +
                ')',
              disabled: n < 1,
              fn: () => {
                const g = api.sellSpill(SPILL_PRICE);
                api.save();
                api.toast('+' + Money.say(g) + '. The spill vanishes into a lead-lined box.');
              }
            },
            {
              label: 'Buy a potion (' + Money.say(MARKET_POTION) + ')',
              disabled: api.purse() < MARKET_POTION,
              fn: () => {
                api.addMoney(-MARKET_POTION);
                api.addPotions(1);
                api.save();
                api.toast('A potion, sealed with the University crest.');
              }
            },
            buyRemedy(
              api,
              'remedyLesser',
              MARKET_REMEDY,
              'A Lesser remedy. "Slow," says the Widow, "but it mends for good. Not two at once, mind."'
            ),
            { label: 'Look at her curiosities (staff heads)', fn: () => topperShop(n, api, 'curios') },
            { label: 'Not today' }
          ]
        );
        return;
      }

      case 'aurelia': {
        const A = nm('aurelia');
        if (Year() && Year().aureliaBeat(api, A)) return;
        if (s.aureliaMet) {
          say(
            0,
            A +
              ' looks up from the cards spread on the bench before you can speak. "You\'re about to ask whether I\'ll still be here next term." A small smile. "No. I\'m going east, when the reading says so. And so are you." The top card is turned over: a tower, standing. "We\'ll meet again, further along. I\'ve seen it. You looked tired. I looked worse."'
          );
          return;
        }
        s.aureliaMet = true;
        api.save();
        say(
          0,
          'A scholar in a doctoral gown sits on a bench in Radwell Square, laying out cards in rows under the Great Orrery and frowning at them. "Sit, if you like. Doctoral student: Foresight, which is the study of what hasn\'t happened yet, which the Statutes are very nervous about." ' +
            A +
            ' taps a card. "This one is you. It isn\'t supposed to be in this reading at all. It turns up in a much later one."',
          [
            {
              label: 'Ask about Foresight',
              fn: () => {
                say(
                  0,
                  '"Everyone in Corvanthe who could see the future saw the Unweaving coming. Every one. And they all thought someone else would stop it." The cards are swept up. "So here we read the future the way you\'d read a weather glass. Carefully, and then you take a coat." A pause. "Take a coat, ' +
                    me +
                    '."'
                );
              }
            },
            { label: 'Leave the cards be' }
          ]
        );
        return;
      }

      case 'ponder': {
        const P_ = nm('ponder');
        if (s.satchelDone) {
          say(
            0,
            P_ +
              ' is asleep again, a book open face-down on top. Under the book the sleeper is very slightly see-through, and murmuring: "…three hundred words on invisibility, by Friday…"'
          );
          return;
        }
        if (s.satchel) {
          say(
            0,
            'You hand back the satchel. ' +
              P_ +
              ' clutches it as if it might vanish too. "My notes! I\'ve been invisible on and off for a week trying to find them, which, I can tell you, does not help." Something is pressed into your hand. "My tutor gave me this for emergencies. This is the emergency I\'d have had."',
            [
              {
                label: 'Take it',
                fn: () => {
                  s.satchelDone = true;
                  s.satchel = false;
                  api.addPotions(1);
                  api.addMoney(Money.s(10));
                  api.save();
                  api.toast('+1 potion, +10 shillings');
                }
              }
            ]
          );
          return;
        }
        say(
          0,
          'A student is asleep under the tree, gown for a pillow. As you come near the student wakes with a start, and for a moment you can see the grass through the sleeper. "I\'m not here. I mean, I am. Sorry. Lantern. I keep putting off Finals." ' +
            P_ +
            ' rubs at both eyes. "I\'ve lost my satchel. All my notes. I was in the Parks, practising, and I vanished, and when I came back it hadn\'t. Somewhere near the Laboratory. If you see it…"',
          [
            {
              label: "I'll keep an eye out",
              fn: () => {
                s.satchelAsked = true;
                api.save();
              }
            }
          ]
        );
        return;
      }
    }
  }

  // inspecting a quest object on the map; returns true if handled
  function inspect(o, api) {
    if (Elf() && Elf().inspect(o, api)) return true;
    if (o.lore !== 'q:satchel') return false;
    const s = q(api),
      L = api.lore(o.lore);
    if (s.satchel || s.satchelDone) {
      api.removeObj(o);
      return true;
    }
    api.dialog(L[0], L[1], [
      {
        label: 'Take it to Ponder',
        fn: () => {
          s.satchel = true;
          api.removeObj(o);
          api.save();
          api.toast('Ponder was asleep on the Meadow, by the river.');
        }
      },
      { label: 'Leave it' }
    ]);
    return true;
  }
  // things already taken stay taken
  function hidden(o, api) {
    const s = q(api);
    return o.lore === 'q:satchel' && (s.satchel || s.satchelDone);
  }

  // is this person still drawn with stand-in art? (js/placeholders.js; only the extension modules say so yet)
  const placeholder = n => (FOLK[n.role] ? !!FOLK[n.role].ph && PH().standing(n.role) : Elf().placeholder(n));
  // townsfolk still standing in (FOLK entries with `ph`): ask js/placeholders.js whether their own art is in yet
  async function prep(npcs) {
    const ids = (npcs || []).map(n => n.role).filter(r => FOLK[r] && FOLK[r].ph);
    if (ids.length)
      await PH()
        .probe(ids)
        .catch(() => {});
  }
  window.ExploreFolk = {
    placeholder,
    prep,
    knows,
    title,
    sprite,
    face,
    talk,
    inspect,
    hidden,
    absent,
    metAtUni,
    journal,
    MATRIC,
    FOLK
  };
})();
