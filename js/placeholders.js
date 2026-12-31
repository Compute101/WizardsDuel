// ═══════════════════════════════════════════════════════════════════════
// PLACEHOLDERS: every piece of art the game is standing in for, in one list.
// Each entry names the file the real art goes to (`file`, and `face` for a dialog / HUD face). The game
// looks for that file (`probe`, a HEAD request) and uses it when it's there; until then it uses the stand-in
// the entry describes. So swapping in real art is: drop the file at its path, reload. Nothing else to edit.
//   node tools/placeholders.js          what's still a stand-in, and where each real file goes
//   ?placeholders on the URL (or localStorage wd-show-ph = 1) tags stand-ins on the map in pink
// kinds: 'person' (a map figure; also its battle sprite when it fights), 'sprite' (any other drawn figure),
// 'sheet' (a tile sheet still to cut), 'painting' (a loading or menu painting), 'arena' (a battle backdrop,
// backgrounds/<name>.jpg), 'piece' (a map piece from a tileset sheet: the generator checks for the piece
// name in the atlases, `piece`, at build time; re-run tools/build_maps.js after cutting the sheet).
// Prompts for each are in docs/art-prompts.md (the row names the placeholder's id).
// Loaded by index.html before the Explore scripts; also require()-able from Node.
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const LIST = [
    // ── the Brazen Dominion: Brassmouth (docs/dominion-design.md; prompts in docs/art-prompts.md 1o, sheets 117 to 119) ──
    ...[
      ['bm_landlady', 'Berta Kolb, landlady of the Brass Shilling'],
      ['bm_sergeant', 'Press Sergeant Otto Brandt', 'the fat halberdier (sprites/halberdier_fat.png)'],
      ['bm_recruiter', 'Captain Ulrich Falk, the recruiting officer'],
      ['bm_assessor', 'Hedwig Sturm, Assessor of Customs'],
      ['bm_netmender', 'Old Liesl Marten, netmender'],
      ['bm_captain', 'Captain Jorun Skae, master of the Gilden packet'],
      ['bm_smith', 'Jutta Eisen, the smith'],
      ['bm_ostler', 'Thilo Marsch, the post ostler'],
      ['bm_winks', 'Anton Riemer, a docker who plays winks'],
      ['bm_dice', 'Thekla Brandis, a widow who plays dice'],
      ['bm_docker', 'a docker by the Fleet Yard'],
      ['bm_guard', 'the sentry on the mole', 'the soldier (sprites/soldier.png)'],
      ['dom_presser', 'a press-gang man (fighters.json)', 'the soldier (sprites/soldier.png)'],
      ['dom_walk_conscript', 'street folk: a conscript', 'the soldier (sprites/soldier.png)'],
      ['dom_walk_foundry', 'street folk: a foundry worker', 'a peasant (sprites/folk/peasant_man_3.png)'],
      ['dom_walk_wife', 'street folk: a townswoman', 'a peasant (sprites/folk/peasant_woman_2.png)'],
      ['dom_walk_widow', 'street folk: a war widow', 'a peasant (sprites/folk/peasant_woman_4.png)']
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/dominion/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: standIn || 'painted from the hero figures (`look` in PEOPLE / INN, js/explore_dominion.js)',
      usedBy: /^dom_walk/.test(id) ? 'STROLL_FOLK.dominion in js/explore.js' : 'js/explore_dominion.js'
    })),
    {
      id: 'arena_brassmouth',
      kind: 'arena',
      name: 'brassmouth',
      what: "Brassmouth's quay, the bell tower and the hulls on the slips (1672×941 JPEG)",
      file: 'backgrounds/brassmouth.jpg',
      standIn: "the Corvanthe Road's painting",
      usedBy: 'ARENA_MAPS in js/explore.js'
    },
    {
      id: 'dominion_sheets',
      kind: 'sheet',
      what: "the Dominion's building kit: its landmarks, its houses, its streets and harbour (sheets 117, 118 and 119)",
      file: 'sprites/ruins/tileset117_source.png',
      standIn: "Gilden's and Wrenford's pieces recoloured (tools/make_dominion_placeholders.py, pieces dm*)",
      usedBy: 'tools/mapgen/town.js (KITS.dominion), tools/mapgen/brassmouth.js'
    },
    // ── the travellers from the Mainland, met in Albra (docs/threads-design.md, thread three) ──
    ...[
      ['hanno', 'Hanno Reiss, an angler from the Brazen Dominion'],
      ['dawlish', 'Leopold Dawlish, a wool-buyer from Stillmark'],
      ['hesba', 'Goody Hesba Tuffet of Mossgate, in the Westmarch'],
      ['tobit', 'Brother Tobit Cottle, a pilgrim from the Lumen Hierarchy'],
      [
        'xiva',
        "Gunn'kipp'xiva, Factor of Redtusk, in the Tuskholds",
        'the Spirit-Speaker (sprites/frontline/fl_speaker.png)'
      ],
      ['benedetta', 'Benedetta Swale of the Mutual Underwriters, from the Free Ports'],
      ['pratt', 'Lysander Pratt, a salesman from the Concord'],
      ['aram', 'Aram Bezik, a cooper from Wyrmreach'],
      ['crale', 'Mr Crale of the Tithe Office, from the Gravemarches'],
      ['ilva', 'Ilva Evenlode, a night-elf astronomer from Velumbra'],
      [
        'ambassador',
        "the Ambassador of the Greatspine's sealed sedan chair",
        'a chair drawn in canvas (DRAW.chair)'
      ],
      [
        'thimblewick',
        'Mr and Mrs Thimblewick, gnomes from Gimbaldry',
        'two old dwarf hero figures side by side, small'
      ]
    ].map(([id, what, standIn]) => ({
      id: 'tr_' + id,
      kind: 'person',
      what,
      file: 'sprites/folk/tr_' + id + '.png',
      face: 'portraits/small/tr_' + id + '.jpg',
      standIn: standIn || 'painted from the hero figures (`look` in PEOPLE, js/explore_travellers.js)',
      usedBy: 'PEOPLE.' + id + ' in js/explore_travellers.js'
    })),
    // ── the Counting House (docs/freeports-design.md; prompts in docs/art-prompts.md 1y, sheet 110 in section 2) ──
    ...[
      ['fp_dorrit', 'Dorrit Pascoe, the clerk'],
      ['fp_corvo', 'Ma Corvo, keeper of the Muster'],
      ['fp_tolla', "Tolla Rudd, your first ship's master"],
      ['fp_beck', 'Beck, your first hand']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: what + ' (the Counting House uses the face only)',
      file: 'sprites/freeports/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'a face from the portrait generator (LOOKS in js/house_art.js, js/portraits.js)',
      usedBy: 'faceOf in js/house_art.js'
    })),
    // ── Gilden (docs/gilden-design.md) ──
    // people: real art is a full figure facing the viewer (or right), feet on the bottom edge, transparent
    // background, about 768 px tall, plus a 256×256 face crop
    ...[
      ['gd_charter', 'Ezra Pollock, Master of the Charterhouse'],
      ['gd_ashcombe', 'Dame Constance Ashcombe, head of House Ashcombe'],
      ['gd_varenne', 'Gaspard Varenne, head of House Varenne'],
      ['gd_quarrender', 'Perpetua Quarrender, head of House Quarrender'],
      ['gd_harbour', 'Captain Morwen Hask, Harbourmaster of Gilden'],
      ['gd_fishwife', 'Mag Thrush, a fishwife on the quay'],
      ['gd_apothecary', 'Ebenezer Quarle, the licensed apothecary on Exchange Square'],
      ['gd_crake', 'Captain Nan Crake of the Kittiwake, an independent sea-captain'],
      ['gd_sky', 'Tibbet Quillaby, the gnome at the Sky Office (drawn at scale 0.6 on the map)']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/gilden/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'painted from the hero figures (`look` in PEOPLE, js/explore_gilden.js)',
      usedBy: 'PEOPLE.' + id + ' in js/explore_gilden.js'
    })),
    {
      id: 'gd_guard1',
      kind: 'person',
      what: "Brask, Thessaly's Varg bodyguard",
      file: 'sprites/gilden/gd_guard1.png',
      face: 'portraits/small/gd_guard1.jpg',
      standIn: 'the halberdier (sprites/halberdier.png)',
      usedBy: 'PEOPLE.gd_guard1 in js/explore_gilden.js'
    },
    {
      id: 'gd_guard2',
      kind: 'person',
      what: "Oddny, Thessaly's bodyguard",
      file: 'sprites/gilden/gd_guard2.png',
      face: 'portraits/small/gd_guard2.jpg',
      standIn: 'the halberdier (sprites/halberdier.png)',
      usedBy: 'PEOPLE.gd_guard2 in js/explore_gilden.js'
    },
    // the house wizards (MAGI in js/explore_gilden.js): battle sprite (facing right) and a face
    ...[
      [
        'gd_magus_quarrender',
        'Nimble Cogglesworth, the Windwright: a gnome air mage, House Quarrender',
        'a dwarf hero figure painted teal, drawn small'
      ],
      [
        'gd_magus_varenne',
        'Vigdis Tidegrim, the Sea-Witch: a Varg pirate witch, House Varenne',
        "the forest's Varg (sprites/forest/varg.png)"
      ],
      [
        'gd_magus_ashcombe',
        'Grozdak Emberfist, the Forge-Mage: an orc warrior wizard, House Ashcombe',
        "the forest's big orc (sprites/forest/orc_bigun.png)"
      ]
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn,
      usedBy: 'MAGI / prep() in js/explore_gilden.js'
    })),
    // the houses' hired mages: battle sprites (facing right, feet on the bottom edge, like the roster's stills)
    {
      id: 'gd_clerk',
      kind: 'person',
      what: "Absalom Fenn, Keeper of the Golden Ledger at Gilden's Guildhall (Thessaly's quest)",
      file: 'sprites/gilden/gd_clerk.png',
      face: 'portraits/small/gd_clerk.jpg',
      standIn: 'painted from the hero figures (PEOPLE.gd_clerk.look)',
      usedBy: 'PEOPLE.gd_clerk in js/explore_gilden.js, js/explore_thessaly.js'
    },
    ...['ashcombe', 'varenne', 'quarrender', 'vellacourt'].map(h => ({
      id: 'gd_hire_' + h,
      kind: 'person',
      what: 'the hired mage of House ' + h.charAt(0).toUpperCase() + h.slice(1) + ' (fights for it)',
      file: 'sprites/gilden/gd_hire_' + h + '.png',
      face: 'portraits/small/gd_hire_' + h + '.jpg',
      standIn: 'painted from the hero figures (`hire` in HOUSES, js/explore_gilden.js)',
      usedBy: 'prep() in js/explore_gilden.js'
    })),
    {
      id: 'arena_deck',
      kind: 'arena',
      name: 'deck',
      what: "a ship's deck at sea, for boarding fights in Run the Narrows (1672×941 JPEG)",
      file: 'backgrounds/deck.jpg',
      standIn: "the Drowned Quarter's painting",
      usedBy: "fight() in js/sailing.js, when the deck's battle map can't start"
    },
    {
      id: 'arena_spine',
      kind: 'arena',
      name: 'spine',
      what: "the Greatspine's high snowfields by a King Badger's den, for the Spine expedition (1672×941 JPEG)",
      file: 'backgrounds/spine.jpg',
      standIn: "Frostmarket's painting",
      usedBy: 'spineFight() in js/explore_badgers.js'
    },
    {
      id: 'arena_gilden',
      kind: 'arena',
      map: 'gilden',
      name: 'gilden',
      what: "Gilden's battle backdrop (1672×941 JPEG)",
      file: 'backgrounds/gilden.jpg',
      standIn: "Hollowmere's painting (ARENA_MAPS.gilden in js/explore.js)",
      usedBy: 'arenaHere() in js/explore.js'
    },
    // ── The Ossuary Crusade? (docs/catacomb-design.md; js/catacomb.js draws a canvas stand-in for each) ──
    // top-down figures: seen from straight above, facing UP (north), transparent background, about 256 px
    ...[
      ['cc_knight_top', 'knight_top', 'a Star-Knight from above (the two Star-Knights)', 'ART.star'],
      ['cc_mary_top', 'mary_top', 'Mary the Devoted from above, the Reliquary on her back', 'ART.preceptor'],
      ['cc_censer_top', 'censer_top', 'the Censer-bearer from above, censer on its chain', 'ART.censer'],
      ['cc_confessor_top', 'confessor_top', 'your knight from above (the Confessor)', 'ART.confessor'],
      ['cc_shade_top', 'shade_top', 'a shade (the Unquiet) from above', 'ART.shade']
    ].map(([id, file, what, key]) => ({
      id,
      kind: 'sprite',
      what,
      file: 'sprites/catacomb/' + file + '.png',
      standIn: 'drawn on the canvas (drawKnight / drawGhost in js/catacomb.js)',
      usedBy: key + ' in js/catacomb.js'
    })),
    // the Order's knights: an armoured figure (front-on, facing right, feet on the bottom edge) and a face
    ...[
      ['cc_cuthwin', 'Brother Cuthwin, Star-Knight', 'portraits/small/knight.jpg'],
      ['cc_ysmay', 'Sister Ysmay, Star-Knight', 'portraits/small/soldier.jpg'],
      ['cc_halloran', 'Brother Halloran, Censer-bearer', 'portraits/small/halberdier.jpg']
    ].map(([id, what, face]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/catacomb/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'the face ' + face + ' in a steel helm frame',
      usedBy: 'LANCE in js/catacomb_engine.js (face), faceSrc() in js/catacomb.js'
    })),
    {
      id: 'cc_plate',
      kind: 'sprite',
      what: "the Order's reliquary plate, front-on, with an empty head window, drawn over a wizard's sprite",
      file: 'sprites/catacomb/plate.png',
      standIn: 'a steel helm frame round the face (.cc-helm in css/catacomb.css)',
      usedBy:
        'the squad bar and close-ups in js/catacomb.js (fitting the head window is written when it arrives)'
    },
    {
      id: 'cc_tiles',
      kind: 'sheet',
      what: "the catacomb's top-down tiles (floor, ossuary wall, rock, shaft, shrine, …)",
      file: 'sprites/catacomb/tiles_source.png',
      standIn: 'drawn on the canvas (buildMapCanvas in js/catacomb.js)',
      usedBy: 'buildMapCanvas() in js/catacomb.js (a cutter is written when the sheet arrives)'
    },
    {
      id: 'cc_loading',
      kind: 'painting',
      what: 'a lance of Star-Knights in a bone corridor, staff light ahead (600×800 JPEG, like the loading paintings)',
      file: 'backgrounds/loading_catacomb.jpg',
      standIn: 'a dark blue radial gradient',
      usedBy: 'showSetup() in js/catacomb.js (behind the setup panel)'
    },
    {
      id: 'piece_deck',
      kind: 'piece',
      piece: 'deckMerchant',
      what: "two ships' decks from above, grappled side by side, for the Narrows' boardings (battle map bt_deck)",
      file: 'sprites/ruins/tileset50_source.png (cut as pieces `deckMerchant` and `deckRaider`)',
      standIn: "Hollowmere's plank docks on open water, with the docks' cargo",
      usedBy: 'tools/mapgen/battle.js (bt_deck), fight() in js/sailing.js'
    },
    {
      id: 'piece_airship',
      kind: 'piece',
      piece: 'airship',
      what: 'a gnome airship moored at the Skyport mast',
      file: 'sprites/ruins/tileset29_source.png (cut as piece `airship`)',
      standIn: 'nothing: the Mooring Mast stands empty',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_palace',
      kind: 'piece',
      piece: 'palace',
      what: "a merchant palace (the Hill's great houses)",
      file: 'sprites/ruins/tileset29_source.png (cut as piece `palace`)',
      standIn: 'the townhouse and the hall',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_warehouse',
      kind: 'piece',
      piece: 'warehouse',
      what: 'a dockside warehouse with a hoist beam',
      file: 'sprites/ruins/tileset29_source.png (cut as piece `warehouse`)',
      standIn: 'ordinary houses along the quay',
      usedBy: 'tools/mapgen/gilden.js'
    },
    // Gilden, second pass (docs/art-prompts.md, "Gilden, second pass")
    {
      id: 'piece_gd_lighterRed',
      kind: 'piece',
      piece: 'lighterRed',
      what: 'a lighter (rowing boat) in House Ashcombe red',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `lighterRed`)',
      standIn: 'the mossy Sunken Harbour rowboat',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_lighterBlue',
      kind: 'piece',
      piece: 'lighterBlue',
      what: 'a lighter in House Varenne blue',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `lighterBlue`)',
      standIn: 'the mossy Sunken Harbour rowboat',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_lighterViolet',
      kind: 'piece',
      piece: 'lighterViolet',
      what: 'a lighter in House Quarrender violet',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `lighterViolet`)',
      standIn: 'the mossy Sunken Harbour rowboat',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_pierPiles',
      kind: 'piece',
      piece: 'pierPiles',
      what: 'mooring piles at a pier end',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `pierPiles`)',
      standIn: 'pilesRope (drowned piles)',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_bollard',
      kind: 'piece',
      piece: 'bollard',
      what: 'an iron bollard',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `bollard`)',
      standIn: 'postRing',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_dockCrane',
      kind: 'piece',
      piece: 'dockCrane',
      what: 'a treadwheel dock crane',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `dockCrane`)',
      standIn: 'the small sheet-2 crane',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_fishStall',
      kind: 'piece',
      piece: 'gdFishStall',
      what: 'the Fish Market stall',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `gdFishStall`)',
      standIn: 'torn burnt awnings from Cindergate',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_netRack',
      kind: 'piece',
      piece: 'netRack',
      what: 'nets drying on a rack',
      file: 'sprites/ruins/tileset32_source.png (cut as piece `netRack`)',
      standIn: 'mossy nets from the Drowned Quarter',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_slipHull',
      kind: 'piece',
      piece: 'slipHull',
      what: "a hull on the slipway at Fettle's Yard",
      file: 'sprites/ruins/tileset32_source.png (cut as piece `slipHull`)',
      standIn: 'a boat and scaffolds',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_exchange',
      kind: 'piece',
      piece: 'exchange',
      what: 'the Gilded Exchange',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `exchange`)',
      standIn: 'the gothic temple',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_customsHouse',
      kind: 'piece',
      piece: 'customsHouse',
      what: 'the Customs House',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `customsHouse`)',
      standIn: 'the hall',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_guildhall',
      kind: 'piece',
      piece: 'guildhall',
      what: 'the Guildhall',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `guildhall`)',
      standIn: 'the hall',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_harbourLight',
      kind: 'piece',
      piece: 'harbourLight',
      what: 'the Harbour Light (lighthouse)',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `harbourLight`)',
      standIn: 'a ruined watchTower',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_skyOffice',
      kind: 'piece',
      piece: 'skyOffice',
      what: 'the Sky Office',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `skyOffice`)',
      standIn: 'a watchTower',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_oreGate',
      kind: 'piece',
      piece: 'oreGate',
      what: 'the Ore Gate',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `oreGate`)',
      standIn: 'a stone arch',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_seaGodStatue',
      kind: 'piece',
      piece: 'seaGodStatue',
      what: 'the Old Man of the Narrows',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `seaGodStatue`)',
      standIn: 'the mossy drowned seaGod',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_palaceShut',
      kind: 'piece',
      piece: 'palaceShut',
      what: 'Vellacourt House, shut up',
      file: 'sprites/ruins/tileset33_source.png (cut as piece `palaceShut`)',
      standIn: 'house3_dusk',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_gdHouse1',
      kind: 'piece',
      piece: 'gdHouse1',
      what: 'a Gilden merchant house (stepped gable)',
      file: 'sprites/ruins/tileset34_source.png (cut as piece `gdHouse1`)',
      standIn: "Hollowmere's cottages",
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd_countingHouse',
      kind: 'piece',
      piece: 'countingHouse',
      what: 'a counting-house',
      file: 'sprites/ruins/tileset34_source.png (cut as piece `countingHouse`)',
      standIn: "Hollowmere's cottages",
      usedBy: 'tools/mapgen/gilden.js'
    },
    // Gilden, third pass (docs/art-prompts.md, "Gilden, third pass")
    {
      id: 'piece_gd3_saltPurse',
      kind: 'piece',
      piece: 'saltPurse',
      what: 'the Salt Purse tavern',
      file: 'sprites/ruins/tileset35_source.png (cut as piece `saltPurse`)',
      standIn: 'tavern (the Drowned Crow)',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_charterhouse',
      kind: 'piece',
      piece: 'charterhouse',
      what: 'the Charterhouse',
      file: 'sprites/ruins/tileset35_source.png (cut as piece `charterhouse`)',
      standIn: 'townhouse',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_narrowsOffice',
      kind: 'piece',
      piece: 'narrowsOffice',
      what: 'the Narrows Office',
      file: 'sprites/ruins/tileset35_source.png (cut as piece `narrowsOffice`)',
      standIn: 'townhouse',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_bannerAshcombe',
      kind: 'piece',
      piece: 'bannerAshcombe',
      what: 'House Ashcombe banner',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `bannerAshcombe`)',
      standIn: 'bannerAnvil',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_bannerVarenne',
      kind: 'piece',
      piece: 'bannerVarenne',
      what: 'House Varenne banner',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `bannerVarenne`)',
      standIn: 'bannerFrame',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_bannerQuarrender',
      kind: 'piece',
      piece: 'bannerQuarrender',
      what: 'House Quarrender banner',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `bannerQuarrender`)',
      standIn: 'bannerP',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_bannerVellacourt',
      kind: 'piece',
      piece: 'bannerVellacourt',
      what: 'Vellacourt\u2019s bare banner pole',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `bannerVellacourt`)',
      standIn: 'post',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_railing',
      kind: 'piece',
      piece: 'railing',
      what: 'palace garden railing',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `railing`)',
      standIn: 'lowwall',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_windKite',
      kind: 'piece',
      piece: 'windKite',
      what: 'a gnome wind kite',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `windKite`)',
      standIn: 'kite1-3',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_windGauge',
      kind: 'piece',
      piece: 'windGauge',
      what: 'the Skyport wind gauge',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `windGauge`)',
      standIn: 'rodTall',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_moleFigurehead',
      kind: 'piece',
      piece: 'moleFigurehead',
      what: 'the figurehead on the mole',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `moleFigurehead`)',
      standIn: 'figurehead',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_quintBox',
      kind: 'piece',
      piece: 'quintBox',
      what: 'the quintessence strongbox',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `quintBox`)',
      standIn: 'chestOld and swordRack',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_charterBoard',
      kind: 'piece',
      piece: 'charterBoard',
      what: 'the Charter Board',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `charterBoard`)',
      standIn: 'noticeBoard',
      usedBy: 'tools/mapgen/gilden.js'
    },
    {
      id: 'piece_gd3_oreWagon',
      kind: 'piece',
      piece: 'oreWagon',
      what: 'a copper ore wagon',
      file: 'sprites/ruins/tileset36_source.png (cut as piece `oreWagon`)',
      standIn: 'oreCart',
      usedBy: 'tools/mapgen/gilden.js'
    },
    // Wrenford's own art (docs/art-prompts.md, "Wrenford's own art")
    {
      id: 'piece_wr_wrLibrary',
      kind: 'piece',
      piece: 'wrLibrary',
      what: 'the Remnant Library',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrLibrary`)',
      standIn: 'hall',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrChurch',
      kind: 'piece',
      piece: 'wrChurch',
      what: 'the University Church',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrChurch`)',
      standIn: 'temple',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrGateTower',
      kind: 'piece',
      piece: 'wrGateTower',
      what: 'a college gate tower',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrGateTower`)',
      standIn: 'bellTower',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrSchools',
      kind: 'piece',
      piece: 'wrSchools',
      what: 'the Examination Schools',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrSchools`)',
      standIn: 'townhouse',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrProctors',
      kind: 'piece',
      piece: 'wrProctors',
      what: 'the Proctors\u2019 office',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrProctors`)',
      standIn: 'townhouse',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrLab',
      kind: 'piece',
      piece: 'wrLab',
      what: 'the Warded Laboratory',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrLab`)',
      standIn: 'watchTower',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrHouse1',
      kind: 'piece',
      piece: 'wrHouse1',
      what: 'a Wrenford town house',
      file: 'sprites/ruins/tileset37_source.png (cut as piece `wrHouse1`)',
      standIn: 'house1 (Hollowmere)',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrOrrery',
      kind: 'piece',
      piece: 'wrOrrery',
      what: 'the Great Orrery',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrOrrery`)',
      standIn: 'orrery',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrBust',
      kind: 'piece',
      piece: 'wrBust',
      what: 'a Founder\u2019s bust',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrBust`)',
      standIn: 'scholarStatue',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrMemorial',
      kind: 'piece',
      piece: 'wrMemorial',
      what: 'the Orrin Memorial',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrMemorial`)',
      standIn: 'scholarStatue',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrBench',
      kind: 'piece',
      piece: 'wrBench',
      what: 'a quad bench',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrBench`)',
      standIn: 'bench',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrUrn',
      kind: 'piece',
      piece: 'wrUrn',
      what: 'a garden urn',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrUrn`)',
      standIn: 'urn',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrWardPost',
      kind: 'piece',
      piece: 'wrWardPost',
      what: 'a Laboratory ward-post',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrWardPost`)',
      standIn: 'lightningRod',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrTestCircle',
      kind: 'piece',
      piece: 'wrTestCircle',
      what: 'the Laboratory testing circle',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrTestCircle`)',
      standIn: 'runeCircle',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrPuntStage',
      kind: 'piece',
      piece: 'wrPuntStage',
      what: 'the punt stage',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrPuntStage`)',
      standIn: 'jetty',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    {
      id: 'piece_wr_wrPunt',
      kind: 'piece',
      piece: 'wrPunt',
      what: 'a punt',
      file: 'sprites/ruins/tileset38_source.png (cut as piece `wrPunt`)',
      standIn: 'boat',
      usedBy: 'tools/mapgen/wrenford.js'
    },
    // ── The Front Lines: the Tusk March (js/front_lines.js, docs/frontlines-design.md) ──
    // the Tuskholders: settled orcs, skilled smiths, with a standing host of real soldiers in good steel under
    // ceremonial bone and fur, well made and well kept (not the Moriquende's raiders, whose art stands in). Their captain Urzog's tribal dress is the
    // traditional garb of a Spirit-Speaker.
    ...[
      [
        'tusk_warrior',
        'a Tuskhold warrior: a soldier of the standing host in a well-forged steel hauberk, with ceremonial boar-bone plates and furs over it, a round steel-rimmed shield painted with a red spiral, a heavy bearded steel axe',
        'the Moriquende orc brute (sprites/forest/orc_bigun.png)'
      ],
      [
        'tusk_spear',
        'a Tuskhold spearman: steel scale with a ceremonial wolf-fur cape and bone beads, a long steel-headed boar-spear with a crossbar',
        'the Moriquende orc (sprites/forest/orc.png)'
      ],
      [
        'tusk_hunter',
        'a Tuskhold hunter: a lean orc woman in a fur hood over a steel-ringed jerkin, a horn-and-steel bow, a quiver of fletched arrows, a fine steel knife',
        'the Moriquende orc (sprites/forest/orc.png)'
      ],
      [
        'tusk_guard',
        'a Hold-Warden: a veteran orc woman of a walled hold in polished steel plate with ceremonial boar-bone, a cloak of black bear fur, a boar-crested steel helm, a tall shield and a spear',
        'the Moriquende orc brute (sprites/forest/orc_bigun.png)'
      ],
      [
        'tusk_militia',
        'a Tuskhold smallholder called out with the muster: a pig-farmer in a smock and quilted jerkin, a red family rag round one arm, a boar-spear taken down from over the hearth',
        'the Moriquende orc (sprites/forest/orc.png)'
      ],
      [
        'tusk_boar',
        'a war-boar of the holds: a huge tusked boar, bristling black-brown, a leather harness with bone studs and a red spiral cloth on its back',
        'none: it only joins a fight once its art exists'
      ]
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/frontline/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn,
      usedBy: 'fighters.json ' + id + ', js/front_lines.js'
    })),
    // their land's own pieces (sheet 39): each goes in once it's cut
    ...[
      [
        'tuskFarmhouse',
        'a Tuskhold farmhouse: thick-walled, turf-roofed, a carved boar over the door',
        null,
        'tusk_march'
      ],
      ['tuskSty', 'a stone pigsty with a turf roof', null, 'tusk_march'],
      ['tuskPigs', 'a sow and her piglets in a muddy pen', null, 'tusk_march'],
      ['tuskBoar', 'a big boar rooting in the grass', null, 'tusk_march'],
      [
        'tuskSpiralShrine',
        'the spiral shrine: a cairn with a deep-cut spiral, offerings on it',
        'shrine',
        'tusk_march'
      ],
      ['tuskPalisade', "a length of Hollin Hold's oak palisade with a walkway behind", null, 'tusk_march'],
      [
        'tuskStakes',
        'a line of sharpened stakes and a bone-and-hide breastwork',
        'logs and stones',
        'tusk_mire'
      ],
      ['tuskTotem', 'a boar-skull war-totem on a tall painted post', null, 'tusk_mire'],
      ['tuskTent', "a Tuskhold soldiers' tent of stitched hides on a bone frame", null, 'tusk_mire'],
      [
        'tuskMarker',
        "a hunters' way-marker: a boar skull on a post, a red spiral painted on it",
        null,
        'tusk_scrub'
      ]
    ].map(([piece, what, standIn, map]) => ({
      id: 'piece_tm_' + piece,
      kind: 'piece',
      piece,
      what,
      file: 'sprites/ruins/tileset39_source.png (cut as piece `' + piece + '`)',
      standIn: standIn || 'left out until it exists',
      usedBy: 'tools/mapgen/' + map + '.js'
    })),
    // ── The Front Lines, Act II: Stillmark's soldiers and the Stillwater Gaol (docs/art-prompts.md 1e) ──
    ...[
      [
        'hm_warden',
        'a Stillmark warden in a grey surcoat with a snuffed-candle badge, holding a silence staff of black wood bound in silver wire',
        'the halberdier (sprites/halberdier.png)'
      ],
      [
        'hm_crossbow',
        'a Stillmark crossbowman with a quiver of rune-etched enchanted bolts',
        'the archer (sprites/archer.png)'
      ],
      [
        'hm_captain',
        'a Stillmark captain in warded plate: steel inlaid with silver runes, a grey tabard, two potion vials',
        'the knight (sprites/knight.png)'
      ]
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/frontline/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn,
      usedBy: 'fighters.json ' + id + ', js/front_lines.js'
    })),
    ...[
      ['hmGaolWall', 'a length of grey curtain wall with silver runes', 'wallLow1 / wallLow2 / lowwall'],
      ['hmGaolGate', 'the gatehouse of Stillwater, LET THE FLAME BE STILL over the arch', 'arch'],
      ['hmCellBlock', 'a long low cell block with silver-barred windows', 'backSlate'],
      ['hmWardStone', 'a standing stone carved with glowing runes', 'stone'],
      ['hmWorkhouse', 'the Workhouse, a stone workshop with a forge chimney', 'house2_slate']
    ].map(([piece, what, standIn]) => ({
      id: 'piece_hm_' + piece,
      kind: 'piece',
      piece,
      what,
      file: 'sprites/ruins/tileset40_source.png (cut as piece `' + piece + '`)',
      standIn,
      usedBy: 'tools/mapgen/hallow_gaol.js'
    })),
    // ── The Front Lines, Act III: the Greatspine (deep dwarves, the Prefect; docs/art-prompts.md 1f) ──
    ...[
      [
        'deep_warden',
        'a deep dwarf warden: pale lilac-white skin, pink eyes, a black beard, a pointed drab-brown hood and a cloth face-mask, rune-scribed mail, a great shield and a hammer',
        'the soldier, drawn dwarf-height (sprites/soldier.png)'
      ],
      [
        'deep_bolter',
        'a deep dwarf crossbowman in a pointed grey hood and face-mask, pale lilac skin, rune-cut bolts',
        'the archer, drawn dwarf-height (sprites/archer.png)'
      ],
      [
        'deep_delver',
        'a deep dwarf miner: pale lilac skin, pink eyes, grey beard, pointed brown hood over a lantern-helm, a long war-mattock',
        'the halberdier, drawn dwarf-height (sprites/halberdier.png)'
      ],
      [
        'prefect',
        'Prefect Corvel Sallow: a thin pale man in a high-collared black coat with brass buttons and a crossed-hammer gorget, a silver-wound silence staff',
        'the Senior Proctor (sprites/folk/proctor.png)'
      ]
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/frontline/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn,
      usedBy: 'fighters.json ' + id + ', js/front_lines.js'
    })),
    ...[
      ['spWarnStone', 'a standing stone cut with TURN BACK in four scripts', 'spine_pass'],
      ['spTrapRune', 'a carved rune-trap plate half under the dust, glowing faintly', 'spine_pass'],
      [
        'spHoldDoor',
        "a deep dwarves' hidden door: a straight seam in a rock face, a rune over it",
        'spine_gorge'
      ]
    ].map(([piece, what, map]) => ({
      id: 'piece_sp_' + piece,
      kind: 'piece',
      piece,
      what,
      file: 'sprites/ruins/tileset41_source.png (cut as piece `' + piece + '`)',
      standIn: 'left out until it exists',
      usedBy: 'tools/mapgen/spine.js'
    })),
    // the wayside inns' people (js/explore_road.js, INNS): the peasants stand in for them
    ...[
      ['inn_eynham_keeper', 'Abner Pruett, landlord of the Swan at Eynham'],
      ['inn_eynham_winks', 'Hettie Lusk, a bargewoman who plays winks at the Swan'],
      ['inn_eynham_dice', 'Coll Tindey, a young drover who plays Bones at the Swan'],
      ['inn_lantern_keeper', 'Widow Ivett, landlady of the Last Lantern'],
      ['inn_lantern_winks', 'Old Gammer Tuck, a winks player at the Last Lantern'],
      ['inn_lantern_dice', 'Dun Sooter, a charcoal-burner who plays Bones at the Last Lantern'],
      ['inn_copperhythe_keeper', "Brannagh Kell, landlady of the Smelter's Arms at Copperhythe"],
      ['inn_copperhythe_winks', "Ulla Greysdottir, a Varg miner who plays winks at the Smelter's Arms"],
      ['inn_copperhythe_dice', "Fergus Rudd, an ore carter who plays Bones at the Smelter's Arms"],
      ['inn_chepstead_keeper', 'Josiah Marl, landlord of the Wheatsheaf at Chepstead'],
      ['inn_chepstead_winks', 'Prue Daggett, a Gilden clerk who plays winks at the Wheatsheaf'],
      ['inn_chepstead_dice', 'Lucky Saul, a dice player at the Wheatsheaf who has never lost'],
      ['inn_eynham_smith', 'Nat Colliver, the smith at Eynham'],
      ['inn_lantern_smith', 'Meg Blacklock, the smith at the Last Lantern'],
      ['inn_copperhythe_smith', 'Enid Tarn, the smith at Copperhythe, who shouts'],
      ['inn_chepstead_smith', 'Rufus Tyre, the smith at Chepstead']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'a peasant (sprites/folk/peasant_<man|woman>_<n>.png)',
      usedBy: 'INNS in js/explore_road.js'
    })),
    // Anvilmoot's Varg traders from Varg's Delve (FOLK in js/explore_folk.js, `ph`)
    ...[
      ['am_varg_ore', "Bjarki, a Varg ore-buyer from Varg's Delve, at Anvilmoot's ore market"],
      ['am_varg_coal', "Yrsa, a Varg charcoal-seller from Varg's Delve, at Anvilmoot's ore market"]
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: "Hollowmere's Varg traders Gunnulf and Hrafna (sprites/folk/hm_furs.png / hm_fish.png)",
      usedBy: 'FOLK in js/explore_folk.js, tools/mapgen/anvilmoot.js'
    })),
    // The Slow Way (js/explore_clemency.js): Wil / Nell's mum, at Hollowmere's market
    {
      id: 'hm_hester',
      kind: 'person',
      what: "Hester Ashby, Wil / Nell's mum, a gleaner selling the family's finds at Hollowmere's market",
      file: 'sprites/folk/hm_hester.png',
      face: 'portraits/small/hm_hester.jpg',
      standIn: 'a peasant woman (sprites/folk/peasant_woman_3.png)',
      usedBy: 'ClemencyQuest in js/explore_clemency.js'
    },
    // Anvilmoot's runesmith, who teaches companions the hide and Earth (FOLK.am_runesmith, `ph`)
    {
      id: 'am_runesmith',
      kind: 'person',
      what: 'Airkead Innal, the runesmith of Anvilmoot, by the smithy (teaches companions the hide and Earth)',
      file: 'sprites/folk/am_runesmith.png',
      face: 'portraits/small/am_runesmith.jpg',
      standIn: 'the Delve crew’s runesmith, white-haired (js/crew_looks.js)',
      usedBy: 'FOLK in js/explore_folk.js, tools/mapgen/anvilmoot.js'
    },
    // the Varg in Anvilmoot's crowd (STROLL_FOLK.dwarf in js/explore.js; its dwarves are the Delve crew's figures,
    // for good): walkers on its streets, no face needed
    ...[
      ['am_walk_varg_miner', "a Varg miner up from Varg's Delve"],
      ['am_walk_varg_carter', "a Varg woman carting charcoal up from Varg's Delve"]
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: 'Anvilmoot: ' + what,
      file: 'sprites/folk/' + id + '.png',
      standIn: "Hollowmere's Varg traders (sprites/folk/hm_furs.png / hm_fish.png)",
      usedBy: 'STROLL_FOLK.dwarf in js/explore.js'
    })),
    // Anvilmoot's householders (js/anvilmoot_houses.js, docs/art-prompts.md 1o)
    ...[
      ['am_h_geale', 'Geale Knok, very old, knitting a jersey for a badger'],
      ['am_h_kobalt', 'Kobalt Krak, one of two brothers not on speaking terms'],
      ['am_h_kromeam', 'Kromeam Krak, the other one, with a bad knee'],
      ['am_h_kunif', 'Kunif Glaodh, a small boy with a badger in the bath'],
      ['am_h_beril', 'Beril Glaodh, his mother, an ore-sorter just off shift'],
      ['am_h_clerk', 'Zpekul Zaighead, clerk of the Moot, inky, with the ledger'],
      ['am_h_peutar', 'Peutar Hamma, the kettle-mender, a widower'],
      ['am_h_agate', 'Agate Klaidhav, postmistress, retired'],
      ['am_h_zoldar', 'Zoldar Beinn, the model maker, glue in his eyebrows'],
      ['am_h_orainze', 'Orainze Kradh, the baker'],
      ['am_h_hemati', 'Hemati Gova, a widow in black'],
      ['am_h_dolomi', 'Dolomi Meatailt, with a honey cake'],
      ['am_h_billon', 'Billon Meatailt, her husband'],
      ['am_h_garnet', 'Garnet Ruble, mother of three, with a sandwich'],
      ['am_h_kid0', 'Zink Ruble, a dwarf child'],
      ['am_h_kid1', 'Zeme Ruble, a dwarf child'],
      ['am_h_kid2', 'Uva Ruble, the smallest dwarf child'],
      ['am_h_brazz', 'Brazz Armakhd, an old soldier'],
      ['am_h_duv', 'Duv Biodak, an old soldier who paints goblins'],
      ['am_h_dab', 'Dab Sculley, a human burglar stuck in a window']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: 'Anvilmoot: ' + what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: id === 'am_h_dab' ? 'a peasant man' : 'a painted dwarf hero figure with a plain stick',
      usedBy: 'PEOPLE in js/anvilmoot_houses.js'
    })),
    // ── Gilden's householders (js/gilden_houses.js; prompts in docs/art-prompts.md 1k3) ──
    ...[
      ['gd_h_ferrow', 'Lambert Ferrow, an armourer by the Ore Gate'],
      ['gd_h_gavell', 'Barnabas Gavell, auctioneer of unclaimed cargo'],
      ['gd_h_fipps', 'Mrs Fipps, a landlady'],
      ['gd_h_tallow', 'Ambrose Tallow, a clerk’s ghost'],
      ['gd_h_bell', 'Mrs Bellweather, a very respectable smuggler'],
      ['gd_h_tench', 'Jago Tench, who sells rope'],
      ['gd_h_nance', 'Nance Perrin, a housekeeper in mourning'],
      ['gd_h_kit', 'Kit Sprake, a seasick nephew'],
      ['gd_h_love', 'Mr Lovelock, covered in biscuit'],
      ['gd_h_daube', 'Ottoline Daube, a painter'],
      ['gd_h_tansy', 'Tansy Whirligig, a gnome inventor'],
      ['gd_h_quibley', 'Mr Quibley, an accountant'],
      ['gd_h_penn', 'Miss Penn, an accountant'],
      ['gd_h_boy', 'their junior'],
      ['gd_h_annis', 'Big Annis, of the seamen’s lodging'],
      ['gd_h_noll', 'Noll Tregear, an old salt with maps'],
      ['gd_h_pinch', 'Miss Pinchbeck, headmistress'],
      ['gd_h_dot', 'Dot, a young person'],
      ['gd_h_tib', 'Tib, a young person'],
      ['gd_h_pry', 'Mistress Pry, with a spyglass']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: 'Gilden: ' + what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'a painted hero figure with a plain stick',
      usedBy: 'PEOPLE in js/gilden_houses.js'
    })),
    // ── Wrenford's householders (js/wrenford_houses.js; prompts in docs/art-prompts.md 1q) ──
    ...[
      ['wr_h_hannah', 'Hannah Nayle, smith and farrier'],
      ['wr_h_quince', 'Everard Quince, in his nineteenth year'],
      ['wr_h_tubb', 'Peregrine Tubb, whose essay a goose ate'],
      ['wr_h_granny', 'Granny Pottle, who irons'],
      ['wr_h_enoch', 'Enoch Sparrow, a baker'],
      ['wr_h_thrupp', 'Mrs Thrupp, who complains about the noise'],
      ['wr_h_barney', 'Barney Stout, landlord of the Bird and Bell'],
      ['wr_h_inkpen', 'Dr Inkpen, half of a story'],
      ['wr_h_brackley', 'Mr Brackley, the other half'],
      ['wr_h_toll', 'Jethro Toll, sexton of the University Church'],
      ['wr_h_ruddock', 'Mistress Ruddock, the Proctors’ clerk']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: 'Wrenford: ' + what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'a painted hero figure with a plain stick',
      usedBy: 'PEOPLE in js/wrenford_houses.js'
    })),
    // ── Hollowmere's householders (js/hollowmere_houses.js; prompts in docs/art-prompts.md 1r) ──
    ...[
      ['hm_h_tidy', 'Mrs Tidy, who lets beds by the shift'],
      ['hm_h_lettice', 'Lettice Wick, the west bank’s lamplighter'],
      ['hm_h_cutler', 'Ma Cutler, who teaches gleaners to run away'],
      ['hm_h_philippa', 'Dame Philippa Sarn, last mistress of the duelling college'],
      ['hm_h_tuck', 'Lorimer Tuck, who sells houses in Corvanthe'],
      ['hm_h_gabe', 'Gabe Rudge, deceased'],
      ['hm_h_cobb', 'Old Cobb, deceased'],
      ['hm_h_alfie', 'Alfie, deceased'],
      ['hm_h_tom', 'Little Tom, deceased'],
      ['hm_h_dulcie', 'Dulcie Rudge, not a widow'],
      ['hm_h_winnie', 'Winnie Cobb, not a widow either'],
      ['hm_h_zenobia', 'Zenobia Pym, maker of genuine charms'],
      ['hm_h_squib', 'Squib, who does the skulls'],
      ['hm_h_simmon', 'Brother Simmon, who keeps the Book'],
      ['hm_h_reeve', 'Jocelyn Reeve, a duellist’s Echo (drawn alive: the game makes him pale)']
    ].map(([id, what]) => ({
      id,
      kind: 'person',
      what: 'Hollowmere: ' + what,
      file: 'sprites/folk/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn: 'a painted hero figure with a plain stick',
      usedBy: 'PEOPLE in js/hollowmere_houses.js'
    })),
    // ── The Arena: the Xangar fighting pit (js/arena.js, docs/arena-design.md) ──
    // the Xangar: an older, fight-loving orc tribe of the Mire, red trophy gear, war-paint (docs/art-prompts.md 1m)
    ...[
      [
        'xg_champion',
        "Haxx'rikk'xarr, the Red Tusk, champion of the pit (a companion if beaten)",
        'sprites/forest/orc_warboss.png'
      ],
      ['xg_pitboss', "Tugg'rurr the Pit-Mother, who runs the pit", 'sprites/frontline/tusk_guard.png'],
      [
        'xg_healer',
        "Mother Lagg'virr, the pit's healer (mends everyone after a bout)",
        'sprites/folk/chaplain.png'
      ],
      ['xg_bookie', "Yuxx'pukk, the pit's bookmaker", 'sprites/frontline/tusk_militia.png'],
      ['xg_brawler', 'a Xangar pit-brawler: fists and grapples', 'sprites/forest/orc.png'],
      ['xg_berserker', 'a Xangar blood-berserker: two hand-axes', 'sprites/forest/orc_bigun.png'],
      ['xg_gladiator', 'a Xangar pit-warrior: net and trident', 'sprites/frontline/tusk_spear.png'],
      [
        'xg_bloodcaller',
        'a Xangar blood-caller, the war-shaman of the old ways',
        'sprites/frontline/urzog.png'
      ]
    ].map(([id, what, standIn]) => ({
      id,
      kind: 'person',
      what,
      file: 'sprites/arena/' + id + '.png',
      face: 'portraits/small/' + id + '.jpg',
      standIn,
      usedBy:
        'the Arena (js/arena.js): fighters.json (xg_brawler, xg_berserker, xg_gladiator, xg_champion), the Pit tab (faces)'
    })),
    {
      id: 'xg_smith',
      kind: 'person',
      what: "Gruxx'tann, the Red Wallow's pit-smith, who mends armour",
      file: 'sprites/arena/xg_smith.png',
      face: 'portraits/small/xg_smith.jpg',
      standIn: 'the Xangar pit-warrior (sprites/arena/xg_gladiator.png)',
      usedBy: 'PEOPLE in js/explore_pit.js, tools/mapgen/xangar_pit.js'
    },
    {
      id: 'arena_pit',
      kind: 'arena',
      name: 'arena',
      what: 'the Xangar fighting pit in the Mire at dusk (1672×941 JPEG)',
      file: 'backgrounds/arena.jpg',
      standIn: 'the ruins painting',
      usedBy: "js/arena.js (liveBout's arena), the xg_* fighters' arena"
    },
    {
      id: 'sheet_arena',
      kind: 'sheet',
      what: "the fighting pit's tiles and props (pit ring, stake walls, stands, braziers, booths, huts)",
      file: 'sprites/ruins/tileset51_source.png',
      standIn: 'nothing yet: the walkable pit and bt_pit are still to build',
      usedBy: 'tools/cut_ruins_tileset.py (sheet 51, to add), the pit map generator (to write)'
    },
    // ── the walkable Delve (js/delve_map.js, ART / STONES): your hold as a map per layer. Sheet 52 is its
    // stone (rock faces per layer, walls, pillars, stairs, doors), sheet 53 its furniture and crops. Each piece
    // is used by DelveMap.build as soon as it's in the atlases; until then the stand-in named here ──
    ...[
      [
        'dvFaceGranite1',
        'a rough granite rock face (the Topstone), five variants (…1 to …5)',
        'boulders and rock spires'
      ],
      [
        'dvFaceBasalt1',
        'a rough basalt rock face (the Ironroots), five variants',
        'boulders and rock spires'
      ],
      [
        'dvFaceQuartz1',
        'a quartz-shot rock face (the Glimmerdark), five variants',
        'boulders and rock spires'
      ],
      ['dvFaceHot1', 'a hot, cracked rock face (the Emberdeep), five variants', 'boulders and rock spires'],
      ['dvFaceLiving1', 'a living-rock face (the Heartstone), five variants', 'boulders and rock spires'],
      ['dvWall', 'a dressed-stone dwarf wall section', 'wallStone (a ruined town wall)'],
      ['dvWallEngraved', 'the same wall carved with knotwork', "Anvilmoot's wall niche (amWallNiche)"],
      ['dvPillar', 'a dwarf pillar, carved base and capital', 'pillar1 (a broken temple pillar)'],
      ['dvStairDown', 'a stair cut down into the floor', "Anvilmoot's outdoor stair (amStair)"],
      ['dvStairUp', 'a stair rising out of the floor', "Anvilmoot's outdoor stair (amStair)"],
      ['dvDoor', 'a stone-framed iron-bound door standing open', 'nothing: the doorway is plain floor'],
      ['dvDoorWood', 'a capwood plank door standing open', 'nothing: the doorway is plain floor']
    ].map(([piece, what, standIn]) => ({
      id: 'piece_' + piece,
      kind: 'piece',
      piece,
      what: 'the walkable Delve: ' + what,
      file: 'sprites/ruins/tileset52_source.png (cut as piece `' + piece + '`)',
      standIn,
      usedBy: 'DelveMap.build in js/delve_map.js (ART / STONES)'
    })),
    ...[
      ['dvBed', "a dwarf's box bed", 'the house bed (bed)'],
      ['dvBunk', 'a row of stone bunks for the dormitory', 'bedrolls'],
      ['dvTable', 'a stone table with stools', 'the round table (roundTable)'],
      ['dvLongTable', 'a long feast table with benches', "Anvilmoot's feast table (amFeastTable)"],
      ['dvMasonBench', "a mason's bench", 'masonBench'],
      ['dvSawbench', "a carpenter's trestle", 'the workbench'],
      ['dvStill', 'a copper brewing still', "the alchemist's alembic"],
      ['dvHearth', 'a kitchen hearth with a pot', 'hearthPot'],
      ['dvAnvil', 'a forge and anvil', 'the anvil'],
      ['dvKegs', 'kegs on a stand', "Anvilmoot's ale barrels (amAleBarrels)"],
      ['dvCot', 'an infirmary cot', 'cot'],
      ['dvRack', 'a dwarf weapon rack', 'weaponRack'],
      ['dvRuneAnvil', 'a rune anvil', 'anvilBlock'],
      ['dvPlaque', 'the Wall of Remembrance plaque', "the Greatspine's warning stone (spWarnStone)"],
      ['dvTimbercap', 'a clump of timbercaps', "Elfhome's toadstools (efToadstools2)"],
      ['dvDeepcaps', 'a bed of deepcaps on soil (flat)', "Elfhome's toadstools (efToadstools1)"]
    ].map(([piece, what, standIn]) => ({
      id: 'piece_' + piece,
      kind: 'piece',
      piece,
      what: 'the walkable Delve: ' + what,
      file: 'sprites/ruins/tileset53_source.png (cut as piece `' + piece + '`)',
      standIn,
      usedBy: 'DelveMap.build in js/delve_map.js (ART / FURN)'
    })),
    ...[
      ['wdTree1', 'the Eldest Oak', "Elfhome's Heart Tree (efHeartTree)"],
      ['wdTree2', 'the Silver Yew', "Elfhome's Heart Tree (efHeartTree)"],
      ['wdTree3', 'the Weeping Ash', "Elfhome's Heart Tree (efHeartTree)"],
      ['wdTree4', 'the Moonbeech', "Elfhome's Heart Tree (efHeartTree)"],
      ['wdDen', 'a Varg den', 'four boulders'],
      ['wdWarren', 'a goblin warren', 'boulders and a mossy stump'],
      ['wdFetish', 'a goblin fetish', "the Tuskholds' way-marker (tuskMarker)"],
      ['wdTent', "a roving orc band's tent", "the Tuskholds' hide tent (tuskTent)"],
      ['wdTotem', "a roving orc band's war-totem", "the Tuskholds' war-totem (tuskTotem)"],
      ['wdThorns', 'a grown thorn hedge, one section', 'garden bushes']
    ].map(([piece, what, standIn]) => ({
      id: 'piece_' + piece,
      kind: 'piece',
      piece,
      what: 'the walkable Moriquende: ' + what,
      file: 'sprites/ruins/tileset54_source.png (cut as piece `' + piece + '`)',
      standIn,
      usedBy: 'WoodMap.build in js/wood_map.js'
    })),
    // Sylvara's quest (js/explore_sylvara.js)
    {
      id: 'syl_grunna',
      kind: 'person',
      what: 'Grunna Barkcleaver, chief of the orc fellers out of the Harrow',
      file: 'sprites/folk/syl_grunna.png',
      face: 'portraits/small/syl_grunna.jpg',
      standIn: "the forest's orc warchief (sprites/forest/orc_warboss.png)",
      usedBy: 'PEOPLE.syl_grunna in js/explore_sylvara.js'
    },
    {
      id: 'syl_gusk',
      kind: 'person',
      what: "Pellinor Gusk, House Quarrender's gnome surveyor",
      file: 'sprites/folk/syl_gusk.png',
      face: 'portraits/small/syl_gusk.jpg',
      standIn: "Gilden's gnome at the Sky Office (sprites/gilden/gd_sky.png)",
      usedBy: 'PEOPLE.syl_gusk in js/explore_sylvara.js'
    },
    {
      id: 'syl_skrit',
      kind: 'person',
      what: 'Old Skrit, who runs the goblin warren',
      file: 'sprites/folk/syl_skrit.png',
      face: 'portraits/small/syl_skrit.jpg',
      standIn: "the forest's goblin (sprites/forest/goblin.png)",
      usedBy: 'PEOPLE.syl_skrit in js/explore_sylvara.js'
    },
    {
      id: 'syl_ysbail',
      kind: 'person',
      what: 'Ysbail freed: old, frail, in a shawl, at Elfhome',
      file: 'sprites/folk/syl_ysbail.png',
      face: 'portraits/small/syl_ysbail.jpg',
      standIn: 'the Briar Queen as painted in js/explore_briar.js (LOOK)',
      usedBy: 'PEOPLE.syl_ysbail in js/explore_sylvara.js, in Elfhome after the Unbinding'
    },
    {
      id: 'topper_galewood',
      kind: 'piece',
      piece: 'galewood',
      what: 'the galewood staff topper: a slice of the wood, held in a fork',
      file: 'sprites/hero/toppers/source/galewood.png',
      standIn: 'a slice drawn by tools/make_galewood_topper.py',
      usedBy: 'sprites/hero/toppers/toppers.json (galewood)'
    },
    // The Ledger of Grudges (Durin's quest)
    {
      id: 'dur_tolvar',
      kind: 'person',
      what: "Dagna Tolvar, the Thane's assessor, with her slate",
      file: 'sprites/folk/dur_tolvar.png',
      face: 'portraits/small/dur_tolvar.jpg',
      standIn: 'the Delve crew’s mason, grey-haired (js/crew_looks.js)',
      usedBy: 'PEOPLE.dur_tolvar in js/explore_durin.js'
    },
    {
      id: 'dur_kael',
      kind: 'person',
      what: 'Kael Ironvein, the ninth of the nine: half dwarf, half stone',
      file: 'sprites/folk/dur_kael.png',
      face: 'portraits/small/dur_kael.jpg',
      standIn: 'the Delve crew’s miner, white-haired, half of him turned to stone (js/explore_durin.js)',
      usedBy: 'PEOPLE.dur_kael and the battle character kael in js/explore_durin.js'
    },
    {
      id: 'topper_runestone',
      kind: 'piece',
      piece: 'runestone',
      what: "the rune-stone staff topper: the middle of the First Delve's door, with the Stoneheart's mark",
      file: 'sprites/hero/toppers/source/runestone.png',
      standIn: 'a stone drawn by tools/make_runestone_topper.py',
      usedBy: 'sprites/hero/toppers/toppers.json (runestone)'
    },
    // the Briar (Sylvara's quest, Act III)
    {
      id: 'thornling',
      kind: 'person',
      what: 'a thornling, the small creature of the Briar',
      file: 'sprites/fighters/source/thornling.png',
      face: 'portraits/small/thornling.jpg',
      standIn: 'the goblin sprite recoloured and wound in thorns (sprites/briar/thornling.png)',
      usedBy: 'fighters.json (thornling), and the thornlings Ysbail raises (SKELETON_SPRITES in js/game.js)'
    },
    {
      id: 'briar_hulk',
      kind: 'person',
      what: 'a briar-hulk, the big slow creature of the Briar',
      file: 'sprites/fighters/source/briar_hulk.png',
      face: 'portraits/small/briar_hulk.jpg',
      standIn: 'the orc brute sprite recoloured and wound in thorns (sprites/briar/briar_hulk.png)',
      usedBy: 'fighters.json (briar_hulk)'
    },
    {
      id: 'ysbail',
      kind: 'person',
      what: 'Ysbail, the Briar Queen, once Warden of the Wildwood',
      file: 'sprites/briar/ysbail.png',
      face: 'portraits/small/ysbail.jpg',
      standIn: 'an elf hero figure painted in midnight and bone (LOOK in js/explore_briar.js)',
      usedBy: 'queen() in js/explore_briar.js'
    },
    ...[
      ['wdBriar1', 'a low clump of briar canes'],
      ['wdBriar2', 'a tall clump of briar canes'],
      ['wdBriar3', 'a wide arching clump of briar canes'],
      ['wdBriarWall', 'a wall of briar grown across a path'],
      ['wdBriarHeart', 'a briar heart, a red bulb hung in thorns'],
      ['wdBriarRoots1', 'briar roots over the ground (flat)'],
      ['wdBriarRoots2', 'briar roots over the ground, smaller (flat)'],
      ['wdBriarStain1', 'a patch of soured dark ground (flat)'],
      ['wdBriarStain2', 'a patch of soured dark ground, smaller (flat)']
    ].map(([piece, what]) => ({
      id: 'piece_' + piece,
      kind: 'piece',
      piece,
      what: 'the Briar: ' + what,
      file: 'sprites/ruins/tileset55_source.png (cut as piece `' + piece + '`)',
      standIn: 'canes drawn by tools/make_briar_placeholders.py (sprites/ruins/briar.png)',
      usedBy: 'overgrow() in js/wood_map.js'
    })),
    // the Stoneheart Delve minigame's painted graphics (js/mine_art.js): the crew by trade, a man and a woman each
    ...[
      'miner',
      'mason',
      'farmer',
      'brewer',
      'smith',
      'keeper',
      'bonesetter',
      'runesmith',
      'engraver'
    ].flatMap(t =>
      ['m', 'f'].map(sex => ({
        id: 'mine_crew_' + t + '_' + sex,
        kind: 'sprite',
        what: 'the Delve’s crew: a ' + t + (sex === 'm' ? ' (man)' : ' (woman)'),
        file: 'sprites/mine/crew/' + t + '_' + sex + '.png',
        standIn: 'nothing: the art is in',
        usedBy: 'js/crew_looks.js (mine_art.js, delve_crew.js); cut again → paint its marks again'
      }))
    ),
    ...['m', 'f'].map(sex => ({
      id: 'mine_crew_warrior_' + sex,
      kind: 'sprite',
      what: 'the Delve’s soldiers and drafted dwarves' + (sex === 'm' ? ' (man)' : ' (woman)'),
      file: 'sprites/mine/crew/warrior_' + sex + '.png',
      standIn: 'the one dwarf warrior (sprites/mine/mine_warrior.png)',
      usedBy: 'dwarfImg in js/mine_art.js'
    })),
    ...[
      ['dvItemBlock', 'sheet 56: a neat stack of three square-cut pale stone blocks'],
      ['dvItemStone', 'sheet 56: a heap of rough grey broken stone'],
      ['dvItemCopper', 'sheet 56: a heap of copper ore, dull orange metal with blue-green crust'],
      ['dvItemTin', 'sheet 56: a heap of tin ore, silvery grey lumps'],
      ['dvItemCoal', 'sheet 56: a heap of shiny black coal'],
      ['dvItemIron', 'sheet 56: a heap of iron ore, rust-red lumps'],
      ['dvItemLimestone', 'sheet 56: a heap of chalky cream-white limestone'],
      ['dvItemSilver', 'sheet 56: a heap of silver ore, dark rock with bright white metal threads'],
      ['dvItemGems', 'sheet 56: a small heap of uncut gems, sea-green, red and violet'],
      ['dvItemGalestone', 'sheet 56: a heap of galestone, pale sky-blue stones with white swirls like wind'],
      ['dvItemGold', 'sheet 56: a heap of gold nuggets'],
      [
        'dvItemHeartsilver',
        'sheet 56: a heap of heartsilver, silver-violet crystals glowing softly from inside'
      ],
      ['dvItemObsidian', 'sheet 56: a heap of obsidian, glassy black shards with violet glints'],
      ['dvItemBronze', 'sheet 56: a stack of four warm brown-gold bronze ingots'],
      ['dvItemBarley', 'sheet 56: a tied sheaf of golden barley'],
      ['dvItemFood', 'sheet 56: a shallow basket of pale round cave mushrooms'],
      ['dvItemMeal', 'sheet 56: a wooden bowl of steaming brown stew with a spoon'],
      ['dvItemAle', 'sheet 56: one small oak ale cask with iron hoops'],
      ['dvItemWater', 'sheet 56: a wooden bucket full of bright blue water'],
      ['dvItemBucket', 'sheet 56: an empty wooden bucket lying on its side'],
      ['dvItemCapwood', 'sheet 56: a bundle of thick brown woody mushroom stalks tied with rope'],
      ['dvItemPlank', 'sheet 56: a stack of pale sawn planks'],
      ['dvItemPick', 'sheet 56: a pickaxe with a bronze head, lying flat'],
      ['dvItemHammer', 'sheet 56: a war-hammer with a bronze head, lying flat'],
      ['dvItemIronhammer', 'sheet 56: a heavier war-hammer with a dark iron head, lying flat'],
      ['dvItemAirhammer', 'sheet 56: a war-hammer with a silver head and a pale blue glowing rune'],
      ['dvItemMail', 'sheet 56: a folded shirt of iron mail'],
      ['dvItemRune', 'sheet 56: a grey stone tablet carved with a gold rune'],
      ['dvItemSilverrune', 'sheet 56: a dark stone tablet inlaid with a bright silver rune'],
      ['dvBarleyYoung', 'sheet 57: a bed of dark tilled soil with short pale green barley shoots in rows'],
      ['dvBarley', 'sheet 57: the same bed with tall ripe golden barley'],
      ['dvDeepcapsYoung', 'sheet 57: the same bed with tiny white mushroom buttons just showing'],
      ['dvTimbercapYoung', 'sheet 57: the same bed with three knee-high woody brown mushroom sprouts'],
      [
        'dvProp',
        'sheet 57: a timber roof prop: a thick upright post with a short cross-beam on top and wedges, about 100 px wide and 170 px tall'
      ],
      ['dvPropOld', 'sheet 57: the same prop bent and splitting, about to give way'],
      [
        'dvWell',
        'sheet 57: a round stone well with a wooden windlass, rope and bucket, dark water inside, about 170 px wide'
      ],
      [
        'dvDrain',
        'sheet 57: a square iron drain grate set in a stone surround, lying flat, about 130 px square'
      ],
      ['dvSoil1', 'sheet 57: a square rock face of packed brown earth with roots and pebbles'],
      ['dvSoil2', 'sheet 57: a second version of the earth face'],
      ['dvObsidian1', 'sheet 57: a square rock face of glassy black obsidian with violet glints'],
      ['dvObsidian2', 'sheet 57: a second version of the obsidian face'],
      ['dvFloorSoil', 'sheet 57: a square of dug earth floor, seen flat from above'],
      [
        'dvFloorRough',
        'sheet 57: a square of rough dug grey stone floor with chisel marks, seen flat from above'
      ],
      [
        'dvWater',
        'sheet 57: a square of clear blue-green water over a stone floor, seen flat from above, with soft ripples'
      ],
      [
        'dvMagma1',
        'sheet 57: a square of molten magma, bright orange with a broken dark crust, seen flat from above'
      ],
      ['dvMagma2', 'sheet 57: a second version of the magma'],
      ['dvOreCopper', 'sheet 57: an ore vein, copper, orange metal with blue-green crust'],
      ['dvOreTin', 'sheet 57: an ore vein, tin, silvery grey'],
      ['dvOreCoal', 'sheet 57: an ore vein, coal, shiny black'],
      ['dvOreIron', 'sheet 57: an ore vein, iron, rust red'],
      ['dvOreLimestone', 'sheet 57: an ore vein, limestone, chalky cream'],
      ['dvOreSilver', 'sheet 57: an ore vein, silver, bright white metal'],
      ['dvOreGems', 'sheet 57: an ore vein, gems, sea-green, red and violet crystals'],
      ['dvOreGalestone', 'sheet 57: an ore vein, galestone, pale sky blue with white swirls'],
      ['dvOreGold', 'sheet 57: an ore vein, gold, rich yellow nuggets'],
      ['dvOreHeartsilver', 'sheet 57: an ore vein, heartsilver, softly glowing silver-violet crystal']
    ].map(([piece, what]) => ({
      id: 'piece_' + piece,
      kind: 'piece',
      piece,
      what: 'the Delve’s ' + what,
      file: 'sprites/ruins/tileset' + what.slice(6, 8) + '_source.png (cut as piece `' + piece + '`)',
      standIn: 'nothing: the art is in',
      usedBy: 'js/mine_art.js'
    }))
  ];
  const BY = Object.fromEntries(LIST.map(e => [e.id, e]));
  const found = {}; // url → true / false once probed
  async function exists(url) {
    if (url in found) return found[url];
    try {
      const r = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      found[url] = r.ok;
    } catch (e) {
      found[url] = false;
    }
    return found[url];
  }
  const Placeholders = {
    LIST,
    get: id => BY[id] || null,
    // look for the real files of these placeholders (all of them if none given)
    probe: ids =>
      Promise.all(
        (ids || LIST.map(e => e.id))
          .map(id => BY[id])
          .filter(e => e && e.kind !== 'piece')
          .flatMap(e => [exists(e.file), e.face ? exists(e.face) : null])
      ),
    // the real sprite / face once it's there (after probe), else null: use the stand-in
    real: id => (BY[id] && found[BY[id].file] ? BY[id].file : null),
    realFace: id => (BY[id] && BY[id].face && found[BY[id].face] ? BY[id].face : null),
    // a map's backdrop name when its real painting is in
    arena: mapId => {
      const e = LIST.find(x => x.kind === 'arena' && x.map === mapId);
      return e && found[e.file] ? e.name : null;
    },
    // is the stand-in still being used? (probed placeholders only)
    standing: id => !!(BY[id] && BY[id].file in found && !found[BY[id].file]),
    show: () => {
      try {
        return /[?&]placeholders\b/.test(location.search) || localStorage.getItem('wd-show-ph') === '1';
      } catch (e) {
        return false;
      }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Placeholders;
  else root.Placeholders = Placeholders;
})(typeof window !== 'undefined' ? window : this);
