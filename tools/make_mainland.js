// The Mainland's chart: node tools/make_mainland.js → maps/world_mainland.json (js/explore.js, a second world map
// beside maps/world.json, drawn by js/world_ink.js). The coast, borders, rivers, woods and the towns' places come
// from the world sketch (docs/world-map.html); what's said of each town, the roads, the stops along them and the
// passages by sea and air are here. Run it again after changing either.
//   A town opens to travellers in the ordinary game once it has a walkable map: give it `map` (and `spawn`) in TOWNS.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const R = path.join(__dirname, '..');

// ── the sketch ──
const html = fs.readFileSync(path.join(R, 'docs/world-map.html'), 'utf8');
const cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
const box = {
  document: { getElementById: () => ({ getContext: () => ({}) }) },
  Path2D: class {
    constructor() {
      this.polys = [];
    }
    moveTo(x, y) {
      this.polys.push([[x, y]]);
    }
    lineTo(x, y) {
      this.polys[this.polys.length - 1].push([x, y]);
    }
    closePath() {}
  }
};
vm.runInNewContext(
  cut('  const OX = 300', '  // legs longer than a day get inns') +
    cut('  const ZONES = [', '  const LABELS =') +
    '\n;out = { landR, waterPath, COUNTRIES, RIVERS, CANALS, N, ROUTES, ZONES };',
  box
);
const S = box.out;

// ── the parchment: sketch (X0, Y0) is its corner, K parchment units to a sketch unit ──
const X0 = -260,
  Y0 = 60,
  K = 0.8,
  W = 3040,
  H = 2288,
  DAY = 60; // sketch units to a day's walk, as the sketch counts them
const at = ([x, y]) => [Math.round((x - X0) * K), Math.round((y - Y0) * K)];
const line = ps => ps.map(at);
const near = p => {
  // a roughened outline, without the points that round to the same place
  const o = [];
  for (const q of p.map(at)) {
    const l = o[o.length - 1];
    if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) >= 5) o.push(q);
  }
  return o;
};
const onMap = p => p.some(([x, y]) => x > -40 && x < W + 40 && y > -40 && y < H + 40);

// ── the towns ──
// kind: capital / haven (a town on the sea) / town / village / pass; p: where, if the sketch has none
const TOWNS = {
  // Stillmark
  halemouth: [
    'haven',
    'Halemouth',
    'Where the Albra ferry lands, two days out of Gilden. White houses, black timber and a very clean quay. The witch-finders go through every bag, and they go through a wizard’s twice.'
  ],
  hale: [
    'capital',
    'Hale',
    'The capital of Stillmark, on both banks of its river: the Chapel of the Still Flame with its great cone spire, the King’s House, the Finders’ House and the long bridge. Magic is against the law here, and the law is quick.'
  ],
  coldwater: [
    'village',
    'Coldwater',
    'A bridge, a toll, and a ward-stone that hums. The toll-keeper says it doesn’t.'
  ],
  bramwell: [
    'village',
    'Bramwell',
    'The horse fair, and barley as far as you can see. Rue Hallam the hedge-witch comes from round here, and nobody will say so.'
  ],
  lakemere: [
    'town',
    'Lakemere',
    'Quarries and ferries on a lake under the mountains. The deep dwarves’ night market is a day up the road, and nobody here admits to going.'
  ],
  wickmoor: [
    'village',
    'Wickmoor',
    'Peat, heath and the truce line. On a clear day you can see Fenwick over the water, being the Dominion.'
  ],
  elmbridge: [
    'village',
    'Elmbridge',
    'Wool, timber and rain. It has cousins over the border and beliefs a good deal older than the Chapel’s.'
  ],
  // the Brazen Dominion
  brassmouth: [
    'haven',
    'Brassmouth',
    'The Brazen Dominion’s port, all dark brick and brass roofs. Everything is on time. Young men of any promise are advised to look at the ground.',
    null,
    null,
    { map: 'brassmouth', spawn: 'quay', gate: 'gate' }
  ],
  varrow: [
    'capital',
    'Varrow',
    'The Dominion’s capital: the Parade, the Prefecture and its Great Bell, the War College, and an Emperor’s palace with its shutters down.'
  ],
  ironford: [
    'town',
    'Ironford',
    'The foundries. New steel goes out to the front by the wagon, and the wounded come back in the same wagons.'
  ],
  fenwick: [
    'village',
    'Fenwick',
    'A causeway village in the fens: reed cutters, eel boats, fog, and more beds than people.'
  ],
  marchfield: [
    'village',
    'Marchfield',
    'A garrison at the foot of the Highwatch trail, waiting years now for an order to march up it. Very bored, and very well drilled.'
  ],
  // the Tuskholds
  steppegate: [
    'village',
    'Steppegate',
    'The Tuskholds’ fort town on the border: the gate, the stones, soldiers off duty and a very good bakery.'
  ],
  grukmoot: [
    'capital',
    'Grukmoot',
    'The Urth’s town, built in a spiral, and everybody’s meeting place. When the tribes have something to settle, this is where they come to shout.'
  ],
  saltmarket: [
    'town',
    'Saltmarket',
    'The Nekro’s town on the Salt Sea: salt pans, houses of salt, and a night market run by vampires, who are scrupulous about asking first.'
  ],
  redtusk: [
    'village',
    'Redtusk',
    'The Xangar’s market: weapons, wagers, and a small ring behind the tavern. The Red Tusk is from here, and owes several people money.'
  ],
  tuskhaven: [
    'haven',
    'Tuskhaven',
    'The Kold’s harbour on the Wolf Sea: smokehouses, ice-boats, and an airship mast on the shingle.'
  ],
  easthold: [
    'village',
    'Easthold',
    'The Xanthus’s winter camp: tents, herds, and boar races on feast days. In summer it isn’t there. It’s a day further east.'
  ],
  dawnport: [
    'haven',
    'Dawnport',
    'The Daimon’s town at the end of the road, the first in the world to see the sun. Lamps burn on poles all down the cliff, for ships to steer by. No ship has ever come.'
  ],
  // the Gravemarches
  barrowcourt: [
    'capital',
    'Barrowcourt',
    'Where the necromancer-lords keep court: tall black houses on much older white steps, over catacombs nobody has finished counting.'
  ],
  mournmouth: [
    'haven',
    'Mournmouth',
    'Lady Verrian’s port. Drowned sailors load the ships all night, in silence, in the rain. The one tavern is loud on purpose.'
  ],
  bleakhaven: [
    'haven',
    'Bleakhaven',
    'Lady Casimira’s town on the strait: embalmers, mask-painters, and coffins being shipped both ways.'
  ],
  greyford: [
    'village',
    'Greyford',
    'Daveron’s ford over the Mourne. The most ordinary village in the country, and working hard at it.'
  ],
  bonefield: [
    'village',
    'Bonefield',
    'Valdris’s farms. The dead outnumber the living by twenty to one and do all the digging. The living do the cooking, for themselves.'
  ],
  tansy: [
    'village',
    'Tansy Cross',
    'A village the lords made an example of. People go round it.',
    [300, 1998],
    'necro'
  ],
  // the Lumen Hierarchy
  lumen: [
    'capital',
    'Lumen',
    'The holy city: white leaning walls, gilded roofs, and wheels of words turning on every corner. Cast a spell here and somebody will bring you a cushion.'
  ],
  seaward: [
    'haven',
    'Seaward',
    'White houses on stilts among the reeds, where the holy river splits for the sea. Kites, and thunder every afternoon.'
  ],
  lastlight: [
    'haven',
    'Lastlight',
    'The end of the land: fishing boats, dry gold grass, and a lighthouse that’s the largest lamp in the world.'
  ],
  underfell: [
    'village',
    'Underfell',
    'Under the Deepgate, where the pilgrims start: a rest-house, a bootmaker, and the first long row of wheels.'
  ],
  twinwater: [
    'village',
    'Twinwater',
    'Two rivers meet here, one green and one blue, and don’t mix for half a mile.'
  ],
  vesper: [
    'village',
    'Vesper',
    'The western road. There’s a camp of knights at one end and a night market with Velumbra at the other, each pretending it can’t see the other.'
  ],
  saltmere: ['haven', 'Saltmere', 'Salt terraces going down to the Inner Sea like a staircase of mirrors.'],
  kestrel: [
    'village',
    'Kestrel',
    'A house of bells, kites and wheels on a windy shoulder of the hills. It never stops, and nobody can hear a word.'
  ],
  // Velumbra
  umbral: [
    'capital',
    'Umbral Hollow',
    'The night elves’ capital, somewhere under the black wood. The road goes to a ladder, and the ladder goes down.'
  ],
  duskmoor: [
    'town',
    'Duskmoor',
    'The hunters’ town at the edge of the wood: eight towers on stilts, a palisade, a lamp-oil shop, and a graveyard with more hats in it than people.'
  ],
  glasswater: [
    'town',
    'Glasswater',
    'Three days down from Umbral Hollow, a town of boats and glass-blowers on a lake so still nobody’s sure which half is the reflection.',
    [840, 2290],
    'velumbra'
  ],
  // the Concord
  brassgate: [
    'capital',
    'Brassgate',
    'The Concord’s capital: cream brick, picture tiles, and the Works lit up all night. Everything has a licence, and the licence has a number.'
  ],
  lockford: [
    'town',
    'Lockford',
    'Where the canal climbs a hill by itself. There’s usually a small crowd being proud of it.'
  ],
  sunquay: ['haven', 'Sunquay', 'Cranes, warehouses, vines and sun, on the Middle Sea.'],
  millbrook: ['village', 'Millbrook', 'A row of rune-mills on a fast river, and the smell of flour.'],
  easthaven: ['haven', 'Easthaven', 'Fishermen, and one lamp too many.'],
  gulfridge: ['haven', 'Gulfridge', 'Barges in from the Inner Sea, waiting for a man with a stamp.'],
  stonefoot: [
    'village',
    'Stonefoot',
    'Vines and soup at the foot of the Highwatch trail. Somebody with a clipboard will ask what you saw up there.'
  ],
  // Gimbaldry
  gimbal: [
    'capital',
    'Gimbal',
    'The gnomes’ capital, stacked up a mountainside above a turquoise lake, with airships moored over its roofs. If the streets look empty, they aren’t.'
  ],
  baymouth: [
    'haven',
    'Baymouth',
    'A harbour where you may land, and find nobody. Smoked fish, a lighthouse that minds itself, and an inn called the Empty Chair, which is full.'
  ],
  overcloud: [
    'village',
    'Overcloud',
    'A high pasture above the clouds, reached by basket. Cows, cheese, and a hay-barn.',
    [575, 1462],
    'gimbaldry'
  ],
  // the Greatspine
  deepgate: [
    'pass',
    'The Deepgate',
    'The western pass, and the deep dwarves’ night market, all of it outside the mountain. They’ll trade with you. They won’t shake hands.'
  ],
  highwatch: [
    'pass',
    'Highwatch',
    'A toll-fort on the middle pass, garrisoned by deep dwarves in disgrace. There’s no proper road over it, only a trail, and very few who take the trail recommend it.'
  ],
  lowsong: [
    'village',
    'Lowsong',
    'The Stonefriends’ valley: a green bowl among the peaks, with hot pools, humming stones and houses that are boulders. The only place in these mountains where nothing attacks you.',
    [1455, 1452],
    'deep'
  ],
  // Wyrmreach
  ember: [
    'capital',
    'The Ember Throne',
    'The dragon king’s seat, on the side of a volcano that isn’t asleep. The people are very fond of him. So, he’d like you to know, is he.'
  ],
  scalegate: [
    'town',
    'Scalegate',
    'A great wall across the valley, and a dragon on the ledge above it who decides who comes through.'
  ],
  cinderford: [
    'village',
    'Cinderford',
    'Twelve bath-houses and a warm river you cross on stepping stones. A soak here mends you as well as a night’s sleep.'
  ],
  ashpass: [
    'pass',
    'Ashpass',
    'The way into Wyrmreach from the north: an inn, a gate, and a dent in the road where a dragon lands.'
  ],
  // the Free Ports
  narrowgate: [
    'capital',
    'Narrowgate',
    'With Eastgate, the twin city on the channel into the Inner Sea, where every ship pays. The houses are half plaster and half shipwreck.'
  ],
  eastgate: [
    'haven',
    'Eastgate',
    'Narrowgate’s other half, over a bridge of moored hulks. Each bank says it’s the better one.'
  ],
  portis: ['haven', 'Portis', 'The shipyard: buy a ship, mend one, or have her stretched.'],
  capewatch: [
    'haven',
    'Capewatch',
    'The cape and its lighthouse, and a long white wall with a lamp in it for every ship at sea.'
  ],
  // the Westmarch
  gulfhaven: [
    'haven',
    'Gulfhaven',
    'The Westmarch’s largest town, which isn’t saying much: shaggy roofs down to the ground, black water, and rain.'
  ],
  wavecrest: [
    'haven',
    'Wavecrest',
    'The end of the land: black cliffs, and houses chained down with ship’s cable. Every seventh wave comes over the harbour wall, and everybody steps left.'
  ],
  mossgate: [
    'village',
    'Mossgate',
    'Deep in the forest, in a ring of old stones so mossy you can’t tell which ones are houses.'
  ],
  rainford: [
    'village',
    'Rainford',
    'A ferry over the river Rain, and a rope-basket up to the gnomes’ side that hasn’t come down in some time.'
  ],
  // the Xangar's pit, on the marsh where the Tuskholds' coast meets the front
  red_wallow: [
    'pit',
    'The Red Wallow',
    'Across the Narrows, in the Mire on the Tusk March: the Xangar’s fighting pit, where the red orcs fight fair to the finish and their healer mends everyone after. The pit-boat runs to it from Gilden every night.',
    [1948, 512],
    'tusk',
    { map: 'xangar_pit', spawn: 'sand' }
  ]
};
// how a label moves off what's under it: [dx, dy] from the mark (30 below, if not said)
const LABEL = {
  halemouth: [70, -4],
  varrow: [0, 34],
  brassmouth: [0, -20],
  fenwick: [0, 28],
  wickmoor: [0, 28],
  elmbridge: [0, 28],
  grukmoot: [-52, 30],
  steppegate: [-16, 28],
  ironford: [-10, 28],
  redtusk: [58, 5],
  tuskhaven: [66, 4],
  dawnport: [-54, 26],
  saltmarket: [40, 30],
  deepgate: [-72, 4],
  underfell: [56, 6],
  highwatch: [74, 4],
  lowsong: [48, 4],
  marchfield: [58, 4],
  stonefoot: [58, 6],
  gulfridge: [54, 5],
  brassgate: [-60, -12],
  lockford: [62, 2],
  easthaven: [58, 5],
  narrowgate: [-74, 6],
  eastgate: [58, -10],
  saltmere: [-54, -6],
  portis: [44, 6],
  capewatch: [58, 5],
  sunquay: [58, 4],
  millbrook: [54, 4],
  lumen: [-56, 6],
  seaward: [-52, 4],
  twinwater: [-62, 4],
  vesper: [0, -18],
  kestrel: [44, 6],
  lastlight: [-58, 2],
  umbral: [0, 34],
  glasswater: [0, 30],
  duskmoor: [-14, -18],
  greyford: [50, 2],
  barrowcourt: [-8, 34],
  tansy: [0, -16],
  bonefield: [0, 28],
  mournmouth: [-6, -18],
  bleakhaven: [-64, 4],
  gimbal: [-44, -16],
  baymouth: [-58, 4],
  overcloud: [52, -6],
  rainford: [48, 2],
  gulfhaven: [60, 4],
  mossgate: [0, 28],
  wavecrest: [4, 30],
  ember: [100, 6],
  cinderford: [58, 2],
  scalegate: [54, 4],
  ashpass: [-6, -20],
  bramwell: [52, 4],
  coldwater: [54, 4],
  lakemere: [54, 2],
  hale: [-46, 4],
  easthold: [0, 28],
  red_wallow: [84, 6]
};

// ── the countries ──
// name, how dangerous its roads are (1–3), what its roads are called, what one of its stops says, and the stops:
// a day's walk apart along the roads between towns, a bed and nothing else, so they have no map of their own
const LANDS = {
  hallowmark: {
    name: 'Stillmark',
    region: 'stillmark',
    danger: 1,
    road: 'the Hale Road',
    book: 'G8',
    stop: 'A coaching inn, white and black and very clean. The candle in your room has never been lit. The landlady asks to see your hands.',
    stops: [
      'The Snuffed Candle',
      'The Plain Loaf',
      'The Good Neighbour',
      'The Sensible Shoe',
      'The Two Willows',
      'The Quiet Goose',
      'The Covered Lamp',
      'The Early Bed',
      'The Closed Book',
      'The Water Meadow',
      'The Honest Pint',
      'The Reckoning',
      'The Lych Gate',
      'The Grey Mare',
      'The Last of the Barley',
      'The King’s Word',
      'The Three Buckets',
      'The Tidy Hedge',
      'The Sober Cat'
    ]
  },
  dominion: {
    name: 'the Brazen Dominion',
    region: 'dominion',
    danger: 2,
    road: 'the Brass Road',
    book: 'G9',
    stop: 'A posthouse of the Dominion, exactly a day from the last one. The beds are numbered. So is the soup.',
    stops: [
      'Posthouse Four',
      'Posthouse Five',
      'Posthouse Six',
      'Posthouse Seven',
      'Posthouse Nine (there is no Eight)',
      'Posthouse Ten',
      'Posthouse Eleven',
      'Posthouse Twelve',
      'Posthouse Thirteen',
      'Posthouse Fourteen',
      'Posthouse Fifteen',
      'Posthouse Sixteen',
      'Posthouse Seventeen',
      'Posthouse Eighteen',
      'Posthouse Nineteen (Improved)',
      'Posthouse Twenty'
    ]
  },
  tusk: {
    name: 'the Tuskholds',
    region: 'tusk',
    danger: 2,
    road: 'the Turf Road',
    book: 'G10',
    stop: 'A turf-roofed longhouse with a boar’s head over the door. They won’t take money for supper. They’ll take a story.',
    stops: [
      'Matt’s Hearth',
      'The Warm Sow',
      'Seven Sisters’ House',
      'Grandfather’s Fire',
      'The Old Boar',
      'Gudd’s Table',
      'Turnip Hall',
      'The Long Bench',
      'The Windward House',
      'The Spare Bed',
      'Aunt Raxx’s',
      'The Grass House',
      'The Lucky Trotter',
      'Halfway Fire',
      'The House with Two Doors',
      'The Last Turnip',
      'The Salt Lick',
      'The Drover’s Rest',
      'The Long Shadow',
      'The Sky House',
      'The Empty Saddle',
      'Morning’s House',
      'The Far Bench',
      'The Good Smoke',
      'Uncle’s Mistake',
      'The Boar’s Other Half',
      'The Dust House',
      'The Lending Fire',
      'The Sour Milk',
      'Three Dogs',
      'The Best Ladle',
      'The House That Walks',
      'The Herd’s Edge',
      'The Big Pot',
      'The Quiet Drum',
      'The Last Tree'
    ]
  },
  necro: {
    name: 'the Gravemarches',
    region: 'grave',
    danger: 2,
    road: 'the Tithe Road',
    book: 'G13',
    stop: 'A tall black inn with a light in one window. The porter who takes your bag has been dead for some time and is very careful with it.',
    stops: [
      'The Quiet Porter',
      'The Late Guest',
      'The Widow’s Mite',
      'The Tithe Barn',
      'The Second Sexton',
      'The Iron Railing',
      'The Cold Supper',
      'The Patient Man',
      'The Turned Bed',
      'The Lord’s Ribbon',
      'The Long Rest',
      'The Good Spade',
      'The Low Mist',
      'The Polite Knock',
      'The Crow and Candle',
      'The Unpaid Debt',
      'The Long Table',
      'The Spare Coffin',
      'The Black Swan',
      'The Careful Footman',
      'The Ninth Bell',
      'The Rusty Gate',
      'The Grey Loaf',
      'The Mourners’ Arms'
    ]
  },
  velumbra: {
    name: 'Velumbra',
    region: 'velumbra',
    danger: 3,
    road: 'the Lamp-road',
    book: 'G14',
    stop: 'A tower of pale bark with no door below the first floor and a shuttered lamp on the roof. The ladder goes up at nine, whoever’s still outside.',
    stops: [
      'The Third Lamp',
      'The Moth Tower',
      'The Drawn Ladder',
      'The Shuttered Lamp',
      'The Pale Tower',
      'The Lamp by the Ditch',
      'Nine O’Clock Tower',
      'The Lamp Nobody Lights',
      'The Hatter’s Tower',
      'The Last Oil',
      'The Lamp with the Moths'
    ]
  },
  hierarchy: {
    name: 'the Lumen Hierarchy',
    region: 'lumen',
    danger: 1,
    road: 'the Pilgrims’ Way',
    book: 'G15',
    stop: 'A pilgrims’ rest-house, white with a red band. There’s barley tea, a row of word-wheels to turn as you go in, and somebody already asleep in the good chair.',
    stops: [
      'The House of the First Word',
      'The House of Warm Feet',
      'The House of the Kind Dog',
      'The House of Barley',
      'The House of the Second Cushion',
      'The House of the Red Band',
      'The House of Many Kettles',
      'The House of the Mended Wheel',
      'The House of the Blue Water',
      'The House of Rest',
      'The House of the Long Breath',
      'The House of Loud Flags',
      'The House of One Lamp',
      'The House of the Shaggy Cow',
      'The House of the Lost Count',
      'The House of Small Bells',
      'The House of the Nearly There',
      'The House of Dry Grass',
      'The House of the Last Hill',
      'The House of the Knot',
      'The House of the Open Door',
      'The House of the Afternoon',
      'The House of Salt',
      'The House of the Wrong Turning',
      'The House of Green Water',
      'The House of the Patient Goat',
      'The House of the Long String',
      'The House of Yesterday',
      'The House of the Broken Sandal',
      'The House of the Hot Spring',
      'The House of the Third Kettle',
      'The House of the Sea Wind'
    ]
  },
  concord: {
    name: 'the Concord',
    region: 'concord',
    danger: 1,
    road: 'the Surveyed Road',
    book: 'G16',
    stop: 'A Concord way-station: cream brick, blue tiles, a lightning lamp, and a printed card telling you when you’ll be tired.',
    stops: [
      'Way-station A',
      'Way-station B',
      'Way-station C',
      'Way-station D',
      'Way-station E',
      'Way-station F',
      'Way-station G',
      'Way-station H',
      'Way-station J',
      'Way-station K',
      'Way-station L',
      'Way-station M',
      'Way-station N',
      'Way-station P',
      'Way-station Q',
      'Way-station R',
      'Way-station S',
      'Way-station T',
      'Way-station U',
      'Way-station V',
      'Way-station W',
      'Way-station X',
      'Way-station Y',
      'Way-station Z',
      'Way-station A2',
      'Way-station B2',
      'Way-station C2 (Reserved)',
      'Way-station D2'
    ]
  },
  gimbaldry: {
    name: 'Gimbaldry',
    region: 'gimbaldry',
    danger: 1,
    road: 'the Bench Road',
    book: 'G11',
    stop: 'A little carved house with a wide roof. Nobody’s in. There’s a hot supper on the table, a bed turned down, and somebody trying not to laugh.',
    stops: [
      'The Bench with a View',
      'The Empty Table',
      'The Second Helping',
      'The Nobody’s Inn',
      'The Blue Shutter',
      'The Warm Chair',
      'The Polite Cough'
    ]
  },
  deep: {
    name: 'the Greatspine',
    region: 'deep',
    danger: 3,
    road: 'the Deepgate road',
    book: 'G12',
    stop: 'A wayhouse of scrubbed granite, with a line of runes asking you to wipe your feet. Your supper comes through a hatch. So does the bill.',
    stops: [
      'The First Hatch',
      'The Wiped Feet',
      'The Lee Side',
      'The Boot-scraper',
      'The Snow Shed',
      'The Second Hatch',
      'The Other Side'
    ]
  },
  wyrm: {
    name: 'Wyrmreach',
    region: 'wyrmreach',
    danger: 2,
    road: 'the King’s Steps',
    book: 'G17',
    stop: 'A banded stone tower-house with a flat top and a hot spring in the cellar. The family insist on lunch, whatever the time is.',
    stops: [
      'The Hot Cellar',
      'The Apricot Tree',
      'The Flat Roof',
      'The Family Table',
      'The Black Terrace',
      'The Rose Tower',
      'The Singed Hat',
      'The Warm Step',
      'The Shadow’s Rest',
      'The Steam House',
      'The Fourth Terrace',
      'The Well-Fed Guest',
      'The Kettle Spring',
      'The Banded House',
      'The High Vine',
      'The Good Landing',
      'The Bad Landing',
      'The Ash Garden',
      'The Copper Bath',
      'The Second Lunch',
      'The Cooling Stone',
      'The Old Scale'
    ]
  },
  freeports: {
    name: 'the Free Ports',
    region: 'freeports',
    danger: 1,
    road: 'the Shore Road',
    book: 'G18',
    stop: 'An inn with a ship’s stern for a front and a hull for a roof. Nobody asks your name. They ask what you’d like to be called.',
    stops: [
      'The Upturned Hull',
      'The Goat on the Roof',
      'The Figurehead',
      'The Drowned Rat',
      'The Quiet Word',
      'The Half a Galleon',
      'The Good Riddance',
      'The Salted Name',
      'The Lucky Drowning'
    ]
  },
  westmarch: {
    name: 'the Westmarch',
    region: 'westmarch',
    danger: 2,
    road: 'the Boardwalk',
    book: null,
    stop: 'A house that’s nearly all roof, with a peat fire in the middle and the smoke finding its own way out. It’s dry. That’s the best that can be said, and it’s a great deal.',
    stops: [
      'The Dry Corner',
      'The Mushroom Stone',
      'The Wet Dog',
      'The Other Dry Corner',
      'The Peat Fire',
      'The Borrowed Door',
      'The Shaggy Roof',
      'The Leaning Pine',
      'The Lost Boot',
      'The Fern House',
      'The Second Bucket',
      'The Drip',
      'The Black Pool',
      'The Wrong Turning',
      'The Moss Bed',
      'The Rat’s Leavings',
      'The Long Drizzle',
      'The Heron',
      'The Dry Sock'
    ]
  }
};
// roads whose name or danger isn't their country's: 'a|b' (sorted)
const NAMED = {
  'ironford|varrow': { name: 'the March Road' },
  // the war's front: shut until the Front Lines are over
  'ironford|steppegate': { name: 'the March Road', danger: 3, shut: 'front' },
  'brassmouth|varrow': { name: 'the Brass Road' },
  'bonefield|tansy': { danger: 3 },
  'barrowcourt|tansy': { danger: 3 },
  'eastgate|narrowgate': { name: 'the Hulks', danger: 1 }
};
// the sketch's roads, with the towns it hasn't got
const ROUTES = S.ROUTES.filter(r => r.some(k => TOWNS[k])).map(r =>
  r.flatMap((k, i) => (k === 'barrowcourt' && r[i + 1] === 'bonefield' ? [k, 'tansy'] : [k]))
);
ROUTES.push(
  ['gimbal', 'overcloud'],
  ['umbral', 'glasswater'],
  ['red_wallow', 'tuskhaven'],
  ['narrowgate', 'eastgate']
);
// no proper road: a trail over the mountains, no inns, a camp at every night's end
const TRAILS = [
  {
    path: ['marchfield', 'highwatch', 'stonefoot'],
    name: 'the Highwatch trail',
    danger: 3,
    camps: [
      'The Cairn',
      'The Dry Cave',
      'The Lee of the Rock',
      'The Bones',
      'The Goat Ledge',
      'The First Vine',
      'The Last Snow'
    ]
  },
  {
    path: ['deepgate', 'lowsong'],
    name: 'the humming path',
    danger: 3,
    camps: ['The Leaning Stone', 'The Hot Pool', 'The Listening Stone']
  }
];

// ── passage: by sea and by air ──
// days: how long; hours: a crossing shorter than a day; fare in pennies (12 to the shilling, 20 shillings to the crown);
// by: 'sea' or 'air'; via: sketch points between; party: Albra's companions may come too
const S_ = 12,
  C = 240;
const LANES = [
  {
    id: 'pitboat',
    by: 'sea',
    a: 'gilden@',
    b: 'red_wallow',
    hours: 5,
    fare: 15 * S_,
    party: true,
    ship: 'the Xangar pit-boat',
    via: [
      [1470, 470],
      [1700, 500],
      [1860, 480]
    ]
  },
  {
    id: 'hale',
    by: 'sea',
    a: 'gilden@',
    b: 'halemouth',
    days: 2,
    fare: 2 * C,
    ship: 'the Prudent Aunt',
    via: [
      [1400, 480],
      [1320, 520]
    ]
  },
  {
    id: 'brass',
    by: 'sea',
    a: 'gilden@',
    b: 'brassmouth',
    days: 5,
    fare: 3 * C + 10 * S_,
    ship: 'the Fair Copy',
    via: [
      [1500, 430],
      [1640, 460],
      [1740, 560]
    ]
  },
  {
    id: 'kold',
    by: 'sea',
    a: 'gilden@',
    b: 'tuskhaven',
    days: 5,
    fare: 4 * C,
    ship: 'the Kold ice-boat',
    via: [
      [1560, 400],
      [1780, 350],
      [1980, 330]
    ]
  },
  {
    id: 'loop3',
    by: 'air',
    a: 'gilden@',
    b: 'grukmoot',
    days: 3,
    fare: 12 * C + 10 * S_,
    ship: 'the Marginal Note',
    via: [
      [1700, 330],
      [2110, 330],
      [2360, 700]
    ]
  },
  {
    id: 'loop6',
    by: 'air',
    a: 'gilden@',
    b: 'gimbal',
    days: 6,
    fare: 20 * C,
    ship: 'the Marginal Note',
    via: [
      [1700, 330],
      [2110, 330],
      [2430, 800],
      [2420, 1300],
      [2300, 1760],
      [1700, 1640],
      [1000, 1560]
    ]
  },
  {
    id: 'air_lumen',
    by: 'air',
    a: 'gimbal',
    b: 'lumen',
    days: 2,
    fare: 4 * C,
    ship: 'the Second Opinion',
    via: [[950, 1760]]
  },
  {
    id: 'air_brass',
    by: 'air',
    a: 'gimbal',
    b: 'brassgate',
    days: 3,
    fare: 6 * C,
    ship: 'the Second Opinion',
    via: [[1300, 1560]]
  },
  {
    id: 'air_narrow',
    by: 'air',
    a: 'gimbal',
    b: 'narrowgate',
    days: 3,
    fare: 6 * C,
    ship: 'the Second Opinion',
    via: [[1200, 2000]]
  },
  {
    id: 'air_ember',
    by: 'air',
    a: 'gimbal',
    b: 'ember',
    days: 5,
    fare: 9 * C,
    ship: 'the Second Opinion',
    via: [
      [1700, 1700],
      [2300, 2000]
    ]
  },
  {
    id: 'air_gruk',
    by: 'air',
    a: 'brassgate',
    b: 'grukmoot',
    days: 2,
    fare: 4 * C,
    ship: 'the Marginal Note',
    via: [[2420, 1300]]
  }
];

// ── put together ──
const P = {}; // where every place is, on the sketch
for (const k in TOWNS) {
  P[k] = TOWNS[k][3] || (S.N[k] && S.N[k].p);
  if (!P[k]) throw new Error('no place for ' + k);
}
const landOf = k => TOWNS[k][4] || S.N[k].r;
const locations = [],
  roads = [],
  used = {};
const nextStop = c => {
  const L = LANDS[c],
    i = (used[c] = (used[c] || 0) + 1) - 1;
  if (!L.stops[i]) throw new Error('more stops wanted in ' + c + ' (' + (i + 1) + ')');
  return L.stops[i];
};
const nb = {}; // neighbours by road, for what you can see from where
const join = (a, b) => ((nb[a] = nb[a] || new Set()).add(b), (nb[b] = nb[b] || new Set()).add(a));
function leg(a, b, o) {
  join(a, b);
  const A = P[a],
    B = P[b],
    len = Math.hypot(B[0] - A[0], B[1] - A[1]),
    days = Math.max(1, Math.ceil(len / (DAY * 1.08))),
    key = [a, b].sort().join('|');
  if (a === 'narrowgate' && b === 'eastgate') o = Object.assign({ days: 1 }, o);
  const n = o.days || days,
    N = NAMED[key] || {};
  let prev = a;
  for (let k = 1; k <= n; k++) {
    const c = (k - 0.5) / n < 0.5 ? landOf(a) : landOf(b), // whose road this stretch is
      L = LANDS[c];
    let id = b;
    if (k < n) {
      id = 'st:' + key.replace('|', '-') + ':' + k;
      const sc = k / n < 0.5 ? landOf(a) : landOf(b),
        [x, y] = at([A[0] + ((B[0] - A[0]) * k) / n, A[1] + ((B[1] - A[1]) * k) / n]);
      locations.push({
        id,
        name: o.camps ? o.camps.shift() : nextStop(sc),
        kind: o.camps ? 'camp' : 'stage',
        x,
        y,
        land: sc,
        between: [a, b],
        blurb: o.camps
          ? 'Somewhere out of the wind where people have lit fires before. There’s no inn on this trail, and nobody to ask.'
          : LANDS[sc].stop
      });
    }
    const R = {
      name: N.name || o.name || L.road,
      danger: N.danger || o.danger || L.danger,
      region: L.region
    };
    if (N.shut) R.shut = N.shut;
    if (o.camps) R.trail = true;
    roads.push([prev, id, R]);
    prev = id;
  }
}
for (const r of ROUTES)
  for (let i = 1; i < r.length; i++) if (TOWNS[r[i - 1]] && TOWNS[r[i]]) leg(r[i - 1], r[i], {});
for (const t of TRAILS) {
  const camps = t.camps.slice();
  for (let i = 1; i < t.path.length; i++)
    leg(t.path[i - 1], t.path[i], { camps, name: t.name, danger: t.danger });
}
const towns = Object.keys(TOWNS).map(id => {
  const [kind, name, blurb, , , extra] = TOWNS[id],
    [x, y] = at(P[id]),
    L = LANDS[landOf(id)];
  const o = { id, name, kind, x, y, land: landOf(id), blurb, seenFrom: [...(nb[id] || [])] };
  if (LABEL[id]) [o.labelDx, o.labelDy] = LABEL[id];
  if (kind === 'capital' && L.book) o.book = L.book; // read of in the Remnant's Geography shelf: it's on your chart
  return Object.assign(o, extra || {});
});
// Gilden, across the Narrows: the same town as Albra's (its twin), where the ships sail from
const g = at(S.N.gilden.p);
towns.push({
  id: 'gilden@',
  twin: 'gilden',
  name: 'Gilden',
  kind: 'haven',
  x: g[0],
  y: g[1],
  known: true,
  labelDx: -46,
  labelDy: -8,
  blurb: 'Home, or at least the way there: Gilden’s harbour, on Albra, where the ships sail from.'
});
// a place the rounding put in the water comes ashore
{
  const inPoly = (x, y, p) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (
        p[i][1] > y !== p[j][1] > y &&
        x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
      )
        c = !c;
    return c;
  };
  const land = S.landR.map(near).filter(onMap),
    water = S.waterPath.polys.map(near),
    dry = (x, y) => land.filter(p => inPoly(x, y, p)).length % 2 && !water.some(p => inPoly(x, y, p));
  for (const l of locations.concat(towns)) {
    let best = dry(l.x, l.y) ? null : [];
    for (let r = 4; best && !best.length && r < 90; r += 4)
      for (let a = 0; a < 24; a++) {
        const x = Math.round(l.x + Math.cos((a / 12) * Math.PI) * r),
          y = Math.round(l.y + Math.sin((a / 12) * Math.PI) * r);
        if (dry(x, y) && !best.length) best = [x, y];
      }
    if (best && best.length) [l.x, l.y] = best;
  }
}
const lanes = LANES.map(l => {
  const o = Object.assign({}, l, { via: line(l.via) });
  return o;
});
// what a voyage reaches is on the chart from the start: the offices in Gilden will tell you of it
for (const l of towns) if (lanes.some(q => q.a === 'gilden@' && q.b === l.id)) l.known = true;

// the land's symbols: the sketch's zones, as the parchment draws them
const T = {
  tree: 'wood',
  dark: 'wood',
  hill: 'hill',
  plain: 'grass',
  dead: 'dead',
  olive: 'olive',
  volc: 'volc'
};
const zones = S.ZONES.filter(z => T[z[0]] && z[0] !== 'mtn')
  .map(([t, x, y, rx, ry, n]) => {
    const [px, py] = at([x, y]),
      o = { t: T[t], x: px, y: py, rx: Math.round(rx * K), ry: Math.round(ry * K) };
    if (o.t === 'wood') o.gap = t === 'dark' ? 13 : 17;
    else o.n = Math.round(n * (o.t === 'grass' ? 0.8 : 0.7));
    if (t === 'dark') o.dark = 1;
    return o;
  })
  .filter(z => z.x > -100 && z.x < W + 100 && z.y > -100 && z.y < H + 60);
const label = (text, x, y, style, size, rot) => {
  const [px, py] = at([x, y]);
  return Object.assign({ text, x: px, y: py, style }, size && { size }, rot && { rot });
};
const world = {
  name: 'The Mainland',
  chart: 'mainland',
  w: W,
  h: H,
  note: 'Made by tools/make_mainland.js from docs/world-map.html: change it there. Towns open to travellers once they have a `map`. `between` (a day’s stop on a road) shows once both its towns do; `lanes` are the passages by sea and air; `twin` is the same town on Albra’s chart; a road’s third item is its name, danger, region and whether it’s `shut`.',
  speed: Math.round(((DAY * K) / 8.5) * 100) / 100, // parchment units an hour on foot: a day's stop is 8½ hours
  view: [720, 520],
  locations: locations.concat(towns),
  roads,
  lanes,
  lands: Object.fromEntries(
    Object.keys(LANDS).map(k => [k, { name: LANDS[k].name, region: LANDS[k].region }])
  ),
  features: {
    lands: S.landR.map(near).filter(onMap),
    waters: S.waterPath.polys.map(near),
    borders: S.COUNTRIES.filter(c => c.id !== 'pale').map(c => ({
      id: c.id,
      tint: c.tint,
      poly: near(c.path.polys[0])
    })),
    ranges: [
      {
        name: 'the Greatspine',
        spine: line([
          [700, 1450],
          [900, 1470],
          [1100, 1455],
          [1350, 1440],
          [1600, 1430],
          [1850, 1435],
          [2100, 1445],
          [2350, 1440],
          [2620, 1415]
        ]),
        h: 56,
        band: 104,
        gap: 13
      },
      {
        name: 'the Throne range',
        spine: line([
          [3060, 1830],
          [3120, 2000],
          [3080, 2200],
          [3040, 2340]
        ]),
        h: 44,
        band: 70,
        gap: 16
      },
      {
        name: 'the Dawn hills',
        spine: line([
          [3150, 1420],
          [3210, 1510],
          [3190, 1610]
        ]),
        h: 34,
        band: 40,
        gap: 17
      },
      {
        name: 'the Anvilfells',
        spine: line([
          [1040, 232],
          [1190, 222],
          [1350, 236]
        ]),
        h: 26,
        band: 16,
        gap: 14
      }
    ],
    zones,
    rivers: S.RIVERS.slice(8)
      .concat(S.CANALS.map(p => ({ pts: p })))
      .map(r => line(r.pts))
      .filter(onMap),
    labels: [
      label('Stillmark', 1000, 930, 'land', 34),
      label('The Brazen\nDominion', 1990, 830, 'land', 32),
      label('The Tuskholds', 2830, 520, 'land', 38),
      label('Gimbaldry', 600, 1650, 'land', 24),
      label('The Greatspine', 1650, 1530, 'land', 26),
      label('The Gravemarches', 210, 2260, 'land', 30),
      label('Velumbra', 945, 1622, 'land', 26),
      label('The Lumen\nHierarchy', 1390, 2030, 'land', 26),
      label('The Concord', 2370, 1970, 'land', 30),
      label('Wyrmreach', 3000, 1880, 'land', 32),
      label('The Free Ports', 2070, 2450, 'land', 20),
      label('The Westmarch', 220, 1140, 'land', 32),
      label('Albra', 1170, 335, 'land', 24),
      label('the Wolf Sea', 1660, 330, 'sea', 24),
      label('the Narrows', 1130, 512, 'sea', 15),
      label('the Sunset Ocean', -205, 1480, 'sea', 24, -90),
      label('the Middle Sea', 720, 2690, 'sea', 24),
      label('the Middle Sea', 2420, 2700, 'sea', 24),
      label('the Eastern Ocean', 3470, 720, 'sea', 20, 90),
      label('the Inner Sea', 1900, 2030, 'sea', 17),
      label('the Salt Sea', 2650, 950, 'sea', 16),
      label('the Reaver Isles', 1830, 262, 'note', 13),
      label('the Southlands:\nnobody here has been', 980, 2872, 'note', 14),
      label('(nothing here)', 660, 1530, 'note', 12),
      label('no ship has ever come', 3405, 1120, 'note', 12, 90),
      label('wolves of the sea', 1560, 250, 'rednote', 13),
      label('here the war is', 2215, 1000, 'rednote', 13)
    ],
    title: {
      x: 44,
      y: 42,
      w: 420,
      h: 112,
      lines: [
        ['A Chart of', 'note', 15, 24],
        ['The Mainland', 'region', 28, 58],
        ['being all of it that anyone will vouch for', 'note', 14, 92]
      ]
    },
    compass: at([-120, 2790]).concat(40),
    scale: { x: 60, y: 210, league: DAY * K, n: 5, marks: 5, numbers: 5, label: 'Days on foot' }
  }
};
fs.writeFileSync(path.join(R, 'maps/world_mainland.json'), JSON.stringify(world));
console.log(
  towns.length,
  'towns,',
  locations.length,
  'stops,',
  roads.length,
  'stretches of road,',
  lanes.length,
  'passages,',
  Math.round(fs.statSync(path.join(R, 'maps/world_mainland.json')).size / 1024) + ' KB'
);
console.log(
  Object.keys(used)
    .map(c => c + ' ' + used[c] + '/' + LANDS[c].stops.length)
    .join(', ')
);
