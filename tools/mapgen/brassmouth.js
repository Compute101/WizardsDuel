// Brassmouth, the Brazen Dominion's port on the Narrows: the first Mainland town (docs/dominion-design.md). Laid
// out from the Dominion's kit (tools/mapgen/town.js). The sea is to the north, Albra beyond it. Straight streets
// that meet at right angles, but for Netmenders' Row in the east, the old fishing town from before the Creed.
//   the Long Mole     where the ships tie up; the Customs Shed at its foot, and the Brass Shilling beside that
//   the Fleet Yard    the west: eleven hulls on the slips behind a fence, and nobody to say what they're for
//   Bell Square       the bell tower, the Prefecture, the Recruiting Hall, the Emperor, a market with nothing in it
//   the drill yard    barracks to the south-west; the smithy and the post stables by the Brass Road gate, south
// Its people and what they say: js/explore_dominion.js, dialogue/dominion.md.
'use strict';
const { town } = require('./town');

const COLS = 60,
  ROWS = 47,
  SEA = 9; // the first row of the quay
const LORE = {
  mole: [
    'The Long Mole',
    'Half a mile of granite with a line painted down the middle. Arrivals on the left. Departures on the right, when there are any.'
  ],
  ship: [
    'The Fair Copy',
    'The Gilden packet. The captain keeps her ready to leave, and has never once said why. She doesn’t have to say it so loudly.'
  ],
  customs: [
    'The Customs Shed',
    'A clock, a counter, a bench. The bench is bolted to the floor, exactly too far from the counter to lean on it.'
  ],
  tavern: [
    'The Brass Shilling',
    'The sign is one enormous coin. It’s the only big brass thing in the Dominion that isn’t polished. The landlady says it would only encourage people.'
  ],
  fleet: ['The Fleet Yard', 'You count eleven. They’re warships, or they will be. The war’s inland.'],
  hull: [
    'A Hull on the Slip',
    'She has a number chalked on her bow and no name yet. The dockers walk round her without looking up, the way you’d walk round a sleeping dog.'
  ],
  yardFence: ['Yard Railings', 'A sign says DO NOT COUNT THE SHIPS. So now you’ve counted the ships.'],
  timber: ['Ship’s Timber', 'Oak, a great deal of it. Somewhere there’s a very large field of stumps.'],
  crane: ['A Harbour Crane', 'Two men walk inside the wheel to turn it. They’re arguing about soup.'],
  crates: [
    'Stamped Crates',
    'Crossed hammers on every side, so you know which way up they are. That’s all of them.'
  ],
  tower: [
    'The Bell',
    'At noon it strikes, and everybody stops and says the Creed. The pigeons have learnt to leave at five to.'
  ],
  prefecture: [
    'The Prefecture',
    'The only polished roof in Brassmouth. Four people polish it. It’s thought to be the best job in town, because of the view.'
  ],
  recruit: [
    'The Recruiting Hall',
    'SEE THE WORLD, say the posters. There’s a drum on the step, and a tray of biscuits. The biscuits are real.'
  ],
  emperor: [
    'Emperor Aldemar',
    'Bronze, and about forty. He’d be past ninety now. Somebody comes every night and cleans the pigeons off him, and nobody’s ever seen who.'
  ],
  wanted: ['The Wanted Board', 'Faces, prices, and a space at the bottom right. The space has been dusted.'],
  stall: [
    'A Market Stall',
    'Six turnips, arranged to look like nine. There’s a queue. The queue is for the stall that isn’t open yet.'
  ],
  barracks: [
    'The Barracks',
    'Six hundred beds, made so tight you could bounce a shilling on them. The shillings go missing, so they’ve stopped testing.'
  ],
  drill: [
    'The Drill Yard',
    'Worn into straight lines by boots. There’s one curved line. It goes behind the shed and stops there, among some pipe ash.'
  ],
  gate: [
    'The Brass Road Gate',
    'South to Varrow, five days. The road’s so straight that on a clear morning you can see the first posthouse, and, they say, the back of your own head.'
  ],
  stable: [
    'The Post Stables',
    'Horses for hire, for sale and for the war, in that order of how much they get to eat.'
  ],
  nets: [
    'Nets, Drying',
    'Brown, tarred and mended more often than they’ve been used lately. The mends are beautiful.'
  ],
  boat: [
    'A Small Blue Boat',
    'Every other boat here has a number. This one has a name under the paint. You can just feel it with a thumb: Liesl.'
  ],
  cottage: [
    'Netmenders’ Row',
    'Blue, ochre and pink, and not a straight wall among them. They were here first. Twice a year somebody comes from the Prefecture to measure them, and goes away upset.'
  ],
  lane: [
    'A Doorstep',
    'Scrubbed white. There’s a saucer on it. There’s no cat. The saucer’s always empty by morning.'
  ]
};

module.exports = function brassmouth(rects) {
  const H = town(rects, {
      id: 'brassmouth',
      name: 'Brassmouth',
      cols: COLS,
      rows: ROWS,
      seed: 1862,
      land: 'dominion'
    }),
    { m, city, put, drop, road, reserve } = H;
  Object.assign(m.lore, LORE);
  m.wayside = 'brassmouth'; // the Brass Shilling's an inn like any other (js/explore_road.js)
  m.flow = 'S'; // the swell comes in from the Narrows
  m.stroll = { n: 14, folk: 'dominion' };
  m.greet = m.greet.concat([
    'Off the boat, are you?',
    'It’s five to. I’d stand still if I were you.',
    'Turnips?',
    'I haven’t counted them either.',
    'Don’t drink anything he buys you.',
    'My boy’s at the front. He writes.'
  ]);

  // ── the sea, the quay and the mole ──
  m.fill(0, 0, COLS - 1, SEA - 1, 'W');
  m.fill(0, SEA, 40, SEA + 2, 'P');
  m.fill(29, 2, 31, SEA, 'P'); // the Long Mole
  m.fill(25, 1, 35, 2, 'P');
  // the old harbour: planks, and a bit of beach
  m.fill(41, SEA, COLS - 1, SEA + 1, 'd');
  m.fill(45, SEA - 3, 46, SEA, 'K');
  m.fill(53, SEA - 4, 54, SEA, 'K');

  // ── the streets ──
  const line = (a, b, w) => road([a, b], w);
  line([24, 13], [40, 13], 2); // Harbour Street
  line([0, 23], [COLS - 1, 23], 2); // Hammer Street
  line([0, 35], [COLS - 1, 35], 2); // Drill Street
  line([30, SEA], [30, ROWS - 1], 2); // the Brass Road, off the mole and out of the gate
  line([24, 13], [24, 35], 1);
  line([40, 13], [40, 35], 2);
  line([13, 23], [13, 35], 1);
  line([50, 23], [50, 35], 1);
  line([41, 35], [41, ROWS - 4], 1);
  line([20, 35], [20, ROWS - 4], 1);
  m.fill(25, 25, 38, 31, 'P'); // Bell Square

  // Netmenders' Row: the one street in Brassmouth with a bend in it
  city.street = 'D';
  for (const [a, b, c] of [
    [42, 13, 1],
    [44, 12, 1],
    [47, 14, 2],
    [50, 12, 1],
    [53, 13, 1],
    [56, 15, 1]
  ])
    m.fill(a, b, a + 3, b + c, 'D');
  m.fill(51, 14, 52, 22, 'D');
  m.fill(45, 14, 46, 18, 'D');
  m.fill(45, 18, 51, 18, 'D');
  city.street = 'R';

  // ── the Fleet Yard: eleven hulls ──
  m.fill(0, SEA + 3, 22, 21, 'D');
  reserve(0, 23.4, 0, 22.6);
  let n = 0;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      if (r === 2 && c === 3) continue;
      put('dmHull', 2.9 + c * 5.6, SEA + 5.3 + r * 3.3, 'hull');
      n++;
    }
  if (n !== 11) throw new Error('eleven hulls: the whole point of the yard');
  put('dmTimber', 19.2, 20.9, 'timber');
  put('dmCrane', 21.4, 18.6, 'crane');
  for (let x = 1.2; x < 23; x += 2.6) put('dmFence', x, 22.6, 'yardFence');
  for (let y = 13.4; y < 22; y += 1.9) put('dmSentry', 23.3, y + 0.3, 'fleet');
  put('dmCrane', 5, SEA + 1.9, 'crane');
  put('dmCrane', 16, SEA + 1.9, 'crane');
  for (const [x, y] of [
    [9, SEA + 1.4],
    [10.2, SEA + 1.8],
    [20, SEA + 1.3]
  ])
    put('dmCrates', x, y, 'crates');
  m.blocks.push({ x: 0, y: (SEA + 3) * 64, w: 22.6 * 64, h: 0.6 * 64 }); // no way in from the quay

  // ── the waterfront: the packet, customs, the Brass Shilling ──
  if (rects.shipSide) put('shipSide', 38.4, 4.9, 'ship', { scale: 0.62 });
  put('dmBanner', 28.6, 3.1, 'banner');
  put('dmBanner', 32.4, 3.1, 'banner');
  put('dmCustoms', 26.6, 12.9, 'customs');
  reserve(24, 29.6, 8, 13);
  put('dmBarrier', 31.9, 9.6, 'barrier');
  put('dmSentry', 33.4, 10, 'sentry');
  put('dmTavern', 35.7, 12.9, 'tavern');
  reserve(33.6, 38, 8.6, 13);
  for (const [k, x, y] of [
    ['bollard', 24.4, SEA + 0.4],
    ['bollard', 36, SEA + 0.4],
    ['dmCrates', 39.2, SEA + 1.5],
    ['ropeCoils', 38.4, SEA + 2.3],
    ['bollard', 27, 2.6],
    ['bollard', 33.6, 2.6]
  ])
    drop(k, x, y, /Crate/.test(k) ? 'crates' : null);

  // ── Bell Square ──
  put('dmPrefecture', 34.8, 24.94 - 2, 'prefecture');
  reserve(32.4, 37.2, 18, 23.2);
  put('dmRecruit', 27, 24.94 - 2, 'recruit');
  reserve(24.8, 29.2, 18, 23.2);
  put('dmBellTower', 37.6, 29.2, 'tower');
  reserve(36.6, 39, 25, 31);
  put('dmStatue', 34.2, 28.4, 'emperor');
  put('dmBoard', 32.8, 25.7, 'wanted');
  put('dmBanner', 36.6, 25.4, 'banner');
  put('dmBanner', 25.6, 25.4, 'banner');
  put('stallCloth', 26.6, 28.4, 'stall');
  put('stallTools', 26.6, 30.6, 'stall');
  put('gdWell', 28.9, 30.6, 'well');

  // ── the south: barracks and the drill yard, the smithy, the gate ──
  m.fill(1, 25, 11, 33, 'D');
  put('dmBarracks', 6.2, 28.3, 'barracks');
  reserve(0, 12.6, 22.8, 34.4);
  for (const [x, y] of [
    [2.6, 31.4],
    [4.4, 31.4],
    [6.2, 31.4],
    [8, 31.4]
  ])
    drop('post', x, y, 'drill');
  drop('dmBanner', 10.4, 31, 'banner');
  drop('halberdStand', 10.9, 33, 'drill');
  put('dmSmithy', 26, 34.94, 'smithy');
  reserve(24.2, 27.8, 31.4, 35);
  put('dmSide1', 34.4, 41.4, 'stable');
  put('dmSide2', 36.4, 41.4, 'stable');
  m.fill(33, 41, 38, 42, 'D');
  drop('cart', 38.4, 42.2);
  drop('sacks', 33.6, 42.4);
  reserve(32.6, 40, 37, 43.6);
  put('dmGate', 31, 46.1, 'gate');
  for (const x of [28, 34]) put('dmFence', x - 1.4 + (x > 30 ? 2.6 : -1), 46, 'yardFence');
  m.blocks.push(
    { x: 0, y: 45.4 * 64, w: 29.4 * 64, h: 64 },
    { x: 32.6 * 64, y: 45.4 * 64, w: 28 * 64, h: 64 }
  );
  reserve(27, 35, 42.6, 47);
  reserve(18.8, 22.2, 42.6, 45.4); // the two side lanes run on to the wall
  reserve(39.8, 43.2, 42.6, 45.4);

  // ── Netmenders' Row: the houses, by hand, none of them level with the next ──
  reserve(41.6, COLS, 0, 22.7);
  for (const [k, x, y] of [
    ['dmCottage2', 43.6, 12.6],
    ['dmCottage1', 49, 13.4],
    ['dmCottage3', 52.8, 11.9],
    ['dmCottage1', 57.2, 14.1],
    ['dmCottage3', 48.4, 17.7],
    ['dmCottageBack', 43.2, 18.6],
    ['dmCottage2', 55, 19.4],
    ['dmCottageBack', 48.4, 21.4]
  ])
    put(k, x, y, 'cottage');
  for (const [k, x, y, l] of [
    ['dmNets', 46.6, 10.5, 'nets'],
    ['dmNets', 56.4, 10.4, 'nets'],
    ['dmBoat', 48, 7.6, 'boat'],
    ['lobsterPots', 50, 10.6, 'nets'],
    ['dmNets', 57.6, 17.4, 'nets'],
    ['fishCrates', 44.2, 14.9, null],
    ['barrel', 54.4, 14.9, null],
    ['flowerbush', 50.6, 14.6, null],
    ['flowerbush', 47.2, 18.9, null],
    ['bush', 53.6, 21.2, null],
    ['flowerbush', 58, 20.2, null]
  ])
    drop(k, x, y, l);

  H.lamps([
    [29.4, 13.1],
    [33.2, 15.4],
    [39.4, 22.9],
    [25.2, 31.9],
    [32.4, 32.2],
    [29.5, 34.8],
    [32.6, 41.6],
    [14.6, 35],
    [47, 35],
    [47, 22.9]
  ]);

  H.terraces({ gap: 0.06, yards: 0 });
  // what's kept behind the houses, tidily
  for (const o of m.objs.slice())
    if (/^dmHouse/.test(o.kind) && m.r() < 0.35)
      m.tryPlace('crate1', o.x + (m.r() - 0.5) * 40, o.y - m.size(o.kind).h * 0.45, 4);
  H.rank(1, 44.6, 27, 44.6, 1.6);
  H.rank(36, 44.6, 59, 44.6, 1.6);
  m.wornPatches(40);
  m.scatter(70, H.K.scatter);

  // ── who stands where (js/explore_dominion.js) ──
  const at = (role, x, y, o) => Object.assign({ role, x: x * 64, y: y * 64 }, o || {});
  m.npcs = [
    at('bm_assessor', 28.6, 13.7),
    at('bm_captain', 35.2, 2.4), // the Fair Copy's, and the way home
    at('bm_recruiter', 28.4, 23.8),
    at('way_smith', 24.4, 35.5),
    at('bm_ostler', 33.4, 41.9),
    at('bm_netmender', 47.9, 11.3),
    at('bm_docker', 22.2, 23.6),
    at('bm_queue', 27.6, 28.9),
    at('bm_queue', 28.4, 28.6, { v: 1 }),
    at('bm_queue', 29.2, 28.8, { v: 2 }),
    at('bm_queue', 30, 28.5, { v: 3 }),
    at('bm_guard', 32.2, 9.9)
  ];
  m.spawns = {
    quay: [30.5 * 64, 4 * 64],
    gate: [31 * 64, 44.6 * 64],
    square: [31 * 64, 32.6 * 64]
  };
  m.exits = [{ x: 29.6 * 64, y: 46 * 64, w: 2.8 * 64, h: 64, label: 'The Brass Road', to: 'world' }];
  return m;
};
