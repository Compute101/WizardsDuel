// The Delvepedia: everything there is to know about the Stoneheart Delve, looked up when it's wanted. The screen
// itself (js/mine.js) shows only what's needed now; its ⓘ buttons open a page here (data-pedia="<page id>").
//   DelvePedia.pages(M)  the pages, in order: { id, cat, icon, name, html, see } (numbers come from the engine, M)
//   DelvePedia.CATS      the chapters: [id, icon, name]
// The stores' and the patterns' pages are filled in by js/mine.js, which knows the stock and what's been found.
(() => {
  const CATS = [
    ['start', '⛏', 'First steps'],
    ['build', '🧱', 'Digging and building'],
    ['rooms', '🏠', 'Rooms'],
    ['crew', '👥', 'The crew'],
    ['danger', '⚔', 'Dangers'],
    ['thane', '📜', 'The Thane and trade']
  ];
  const ul = a => '<ul>' + a.map(s => '<li>' + s + '</li>').join('') + '</ul>';
  const p = (...a) => a.map(s => '<p>' + s + '</p>').join('');

  // each room's page; the first line of each is what it's for
  const ROOM_HELP = {
    stockpile: p('Hauls go here. The gate counts as one, but a stockpile nearer the work saves walking.'),
    bedroom: p(
      'One bed. A dwarf with a fine bedroom (2★) sleeps off a grudge.',
      'Dwarves pick the best free bed at bedtime, a bedroom over a dormitory. The Crew tab shows who has which; tap a dwarf or a room for more.'
    ),
    dorm: p('A bed for every 3 tiles. Cheaper than bedrooms, never as good.'),
    dining: p('A table for every 6 tiles. Eating anywhere else is a grudge after the first day and a half.'),
    farm: p(
      'Needs soil: the brown loam you dig out.',
      'The farmer grows deepcaps (food) and cave barley (for ale), turn about.'
    ),
    grove: p(
      'Needs damp floor: dig out the blue-flecked stone. A flood leaves floor damp too.',
      'The farmer grows timbercaps, a woody mushroom: slower than deepcaps, faster within 3 tiles of a well. Each harvest is 2 capwood.'
    ),
    carpentry: p(
      "One carpenter's bench, knocked together from capwood. Anyone with a spare moment saws capwood into planks here, and makes buckets for bailing.",
      'Planks make wooden doors, props and wooden furniture (tap a bedroom, dining hall or the like: 🪵 Furnish in wood).'
    ),
    brewery: p(
      'One still. The brewer turns a barley and a bucket of water into 3 ale.',
      'Water comes from a well on damp stone or, slowly, as meltwater from outside the gate.'
    ),
    workshop: p(
      '<b>Make this first.</b> Its bench is roughed out of rough stone, and here the mason cuts rough stone into dressed blocks. Every bed, table, still, wall, pillar and stone door takes a block; he cuts only as many as your building needs.',
      "Once the soldiers have come he also cuts rune-stones here, for Durin's bindings (silver runes from the Glimmerdark down)."
    ),
    kitchen: p(
      'One hearth. The farmer or brewer cooks 2 deepcaps into 3 meals.',
      'The food goes further, and a hot meal at a table settles grudges.'
    ),
    forge: p(
      'One anvil. The smith smelts a copper, a tin and a coal into 2 bronze, and forges a bronze pick from 1 bronze. With no coal he burns capwood into charcoal.',
      "The old iron picks wear out, and a miner with none digs at half pace. The smith makes the warriors' hammers and mail too."
    ),
    tavern: p(
      'A keg for every 8 tiles, and the crew drink here first. A pint leaves a dwarf merry for a day (works faster, shrugs off the next everyday grudge) and often strikes out a grudge.',
      'It wants a door on every way in, and a tavern keeper behind the bar: one comes up from Stonedeep when your first tavern is furnished. It closes while the keeper eats or sleeps.'
    ),
    taproom: p(
      'Kegs in an open room that serve themselves: no door or keeper needed.',
      'It only slakes thirst: no merriment, no grudges struck out. The crew go to an open tavern first.'
    ),
    runehall: p(
      "One rune anvil. A runesmith inlays silver runes here for Durin's big bindings. They only come by application, once the Glimmerdark is open.",
      'They also set Air in war-hammers: 2 iron, a galestone and a silver make an Air-runed hammer that tears elementals apart.'
    ),
    infirmary: p(
      'A cot for every 4 tiles. Hard rock and ore sometimes hurt a dwarf, who works at half pace until mended.',
      'That takes a quarter of a day in a cot, or a day and a half walking it off. A bonesetter halves the time in a cot.'
    ),
    barracks: p(
      'A weapon rack for every 4 tiles. Soldiers and drafted warriors train here when idle, getting better and tougher with every bout.'
    ),
    memorial: p(
      'A carved plaque. When a dwarf falls the rest mourn: here they carve a word for the dead and are the easier for it. Needs no door.'
    ),
    greathall: p(
      'The pride of the Delve: one only, at least 40 tiles (60 for its second star), with a table for every 6.',
      'The crew eat here before anywhere else, and every meal in it strikes out a grudge.'
    )
  };

  function pages(M) {
    const L = M.LAYERS;
    const P = [
      {
        id: 'first',
        cat: 'start',
        icon: '⛏',
        name: 'The first day',
        html:
          p("You're Durin's planner: you mark the work, and the crew do it.") +
          '<ol>' +
          [
            '<b>Dig</b> a passage and a few chambers. Follow any ore.',
            "Make a <b>mason's workshop</b>: he cuts the blocks that everything else is built from.",
            'Make a <b>dormitory</b> and a <b>dining hall</b>, so nobody sleeps or eats on the bare floor.',
            'Dig out brown loam for a <b>mushroom farm</b>.',
            'Dig out blue-flecked damp stone, sink a <b>well</b> in it, and make a <b>brewery</b>.'
          ]
            .map(s => '<li>' + s + '</li>')
            .join('') +
          '</ol>',
        see: ['dig', 'room:workshop', 'room:farm', 'well', 'soldiers']
      },
      {
        id: 'controls',
        cat: 'start',
        icon: '✋',
        name: 'Controls',
        html:
          ul([
            '<b>Look</b>: drag to move the map; tap a dwarf, Durin, a room or a tile to see about it.',
            '<b>Any other tool</b>: drag over the map to mark an area. Two fingers still move and zoom it.',
            '<b>Zoom</b>: pinch, the wheel, or + and −.',
            '<b>Layers</b>: ▲ and ▼ by the map, once there are two.',
            '<b>Stores</b>: tap the row of stock at the top to see it all, with names.'
          ]) +
          p(
            '<b>Keys</b>: Space pauses, D dig, B build, W wall, P pillar, O door, S smooth, R room, C clear, L look, [ and ] change layer.'
          )
      },
      {
        id: 'goal',
        cat: 'start',
        icon: '🪜',
        name: 'Going deeper',
        html: p(
          'The Thane sets each layer a quota of ore. Meet it, find the layer’s <b>deep spot</b>, and cut the stair down. The Quota tab keeps count.',
          'The deep spot is where the stone thins. Durin’s prospecting finds it if he’s near, or a miner digging beside it.',
          `There are ${L.length} layers, each of harder stone. At the bottom sleeps the Mountain’s Heart.`
        ),
        see: ['roof', 'assay', 'durin']
      },
      {
        id: 'dig',
        cat: 'build',
        icon: '⛏',
        name: 'Digging',
        html: p(
          'Drag over rock. Miners dig the nearest marked stone they can reach; ore and rough stone are hauled to a stockpile.',
          '<b>Dug too much?</b> Wall it back up. A built wall or pillar can be dug out again and you get the stone back. ✖ Clear takes off any mark, and takes out a door, well, prop or drain.'
        ),
        see: ['wall', 'roof', 'room:stockpile']
      },
      {
        id: 'wall',
        cat: 'build',
        icon: '🧱',
        name: 'Walls and pillars',
        html: p(
          'The mason builds each from a dressed block, on dug floor. They count as worked stone, so elementals can’t pass them.',
          'Drag the pillar tool over raw rock and you simply keep that rock as a pillar, for nothing. Pillars hold the roof up. Walls can’t go inside a room.'
        ),
        see: ['roof', 'smooth', 'room:workshop']
      },
      {
        id: 'door',
        cat: 'build',
        icon: '🚪',
        name: 'Doors',
        html: p(
          '<b>Stone doors</b> take a dressed block and the mason. They stop water, magma and elementals.',
          '<b>Wooden doors</b> take a plank, and anyone with a spare moment hangs them. They stop water, but an ember-wake burns one at once, magma burns it, and other elementals smash through in a while.',
          'Most rooms want a door on every way in for their second star.'
        ),
        see: ['stars', 'timber']
      },
      {
        id: 'well',
        cat: 'build',
        icon: '💧',
        name: 'Wells and water',
        html: p(
          'The brewer needs a bucket of water for every brew. Until there’s a well he fetches meltwater from outside the gate, which is slow.',
          'Damp stone shows as blue flecks, and a blue shimmer in the dark. Dig it out, then Build → Well. A well takes a dressed block and never runs dry.'
        ),
        see: ['room:brewery', 'room:grove']
      },
      {
        id: 'smooth',
        cat: 'build',
        icon: '✨',
        name: 'Smoothing',
        html: p(
          'The mason smooths walls and pillars. It makes rooms finer (their third star), and elementals can’t swim through worked stone.'
        ),
        see: ['stars', 'elementals']
      },
      {
        id: 'timber',
        cat: 'build',
        icon: '🪵',
        name: 'Timber',
        html: p(
          'Timbercaps are a woody mushroom, grown on damp floor in a Timbercap grove. A Carpenter’s shop saws the capwood into planks for wooden doors, props, buckets and furniture.',
          '<b>Wood is fast; stone is strong.</b> Anyone can build in wood, but a wooden room tops out at 2 stars, and wood burns.',
          'Beds, tables, kegs, cots and racks can be wood. Anvils, hearths, stills and the Wall of Remembrance are always stone.',
          'Every new pick needs a capwood haft.'
        ),
        see: ['room:grove', 'room:carpentry', 'door']
      },
      {
        id: 'stars',
        cat: 'rooms',
        icon: '★',
        name: 'Making a room finer',
        html:
          p('Tap a room to see what it lacks.') +
          ul([
            '<b>★</b> marked out.',
            '<b>★★</b> furnished, big enough, and a door on every way in (wall up any others). Ways in with no door show in red.',
            '<b>★★★</b> its walls smoothed too, and its furniture stone.'
          ]) +
          p(
            'Stockpiles, farms, workshops, the kitchen, the brewery, the forge and the taproom need no door.'
          ),
        see: ['door', 'smooth']
      },
      ...Object.keys(M.ROOMS).map(k => ({
        id: 'room:' + k,
        cat: 'rooms',
        icon: M.ROOMS[k].icon,
        name: M.ROOMS[k].name,
        html: ROOM_HELP[k] || '',
        see: {
          farm: ['well'],
          brewery: ['well'],
          tavern: ['grudges'],
          infirmary: ['letters'],
          barracks: ['soldiers']
        }[k] || ['stars']
      })),
      {
        id: 'trades',
        cat: 'crew',
        icon: '👥',
        name: 'Who does what',
        html:
          ul([
            '<b>Miners</b> dig.',
            '<b>The mason</b> cuts blocks, builds furniture, walls and doors, and smooths.',
            '<b>The farmer</b> grows food, barley and timbercaps.',
            '<b>The brewer</b> makes ale, and cooks with the farmer.',
            '<b>The smith</b> makes bronze, picks and arms.',
            '<b>The tavern keeper</b> serves behind the bar.'
          ]) + p('Everyone hauls, and digs when there’s nothing else to do.'),
        see: ['letters', 'soldiers']
      },
      {
        id: 'grudges',
        cat: 'crew',
        icon: '📕',
        name: 'Grudges',
        html:
          p(
            'Hungry, dry, floor-sleeping and floor-eating dwarves write grudges in Durin’s Ledger.',
            `At ${M.GRUMBLE} open grudges a dwarf grumbles and works slowly; at ${M.DOWN_TOOLS} they down tools.`
          ) +
          p('A grudge fades after 3 days, or is struck out by:') +
          ul([
            'a night in a fine bedroom (2★);',
            'a hot meal at a table, or any meal in the Great Hall;',
            'a pint at a proper tavern;',
            'a bound elemental, for pride.'
          ]),
        see: ['room:bedroom', 'room:kitchen', 'room:tavern', 'room:greathall']
      },
      {
        id: 'durin',
        cat: 'crew',
        icon: '🪨',
        name: 'Durin',
        html: p(
          'Tap him, then tap floor to send him there.',
          `<b>Prospecting</b>, once a day, reveals the stone ${M.PROSPECT_R} tiles round him.`,
          'He can bind elementals. If he’s struck down he’s carried to Stonedeep, and is back in half a day.'
        ),
        see: ['binding', 'goal']
      },
      {
        id: 'elementals',
        cat: 'danger',
        icon: '👹',
        name: 'Earth elementals',
        html: p(
          'They swim through raw rock and walk the floor, but can’t pass smoothed or built stone, pillars or doors. A worked, doored living quarter is safe.',
          'Some sleep in hidden hollows: digging close sends a tremor (purple rings), and breaking in wakes them. Others rise through the rock now and then (orange rings), more the deeper you go.',
          'Only soldiers and warriors fight. Everyone else runs.'
        ),
        see: ['soldiers', 'binding', 'lead']
      },
      {
        id: 'soldiers',
        cat: 'danger',
        icon: '🛡',
        name: 'Soldiers and warriors',
        html: p(
          'Once you’ve sown a farm, sunk a well and set up a brewery, the Thane sends two soldiers. The elementals start rising a day after they come. The Quota tab keeps the list.',
          'For more, tap a dwarf and ⚔ Draft them. A warrior keeps their trade, goes after elementals on their layer, falls back when badly hurt, and trains at a barracks when idle. Training and fighting toughen them.',
          'The smith forges their hammers (bronze, then iron) and iron mail.',
          '<b>🚩 Guard posts</b>: tap a warrior (or use the Crew tab for all of them), then the floor they should guard, on any layer. They stay, leaving only to eat and sleep, and go for anything that comes near. Good for a tremor, or the gate.'
        ),
        see: ['room:barracks', 'room:forge', 'elementals', 'goblins']
      },
      {
        id: 'goblins',
        cat: 'danger',
        icon: '👺',
        name: 'Goblin thieves',
        html: p(
          '<b>On hard only.</b> Once the soldiers have come, bands of goblins slip in at the gate now and then, more of them the better the Delve is doing.',
          'They make for your nearest stockpile, grab something worth having and run. Cut one down before it’s out of the gate and you get it back.',
          `Each door holds them up for ${M.THIEVES.lock} seconds. A warrior posted at the gate does the rest.`
        ),
        see: ['soldiers', 'door', 'hard']
      },
      {
        id: 'binding',
        cat: 'danger',
        icon: 'Ψ',
        name: "Durin's binding",
        html: p(
          'Tap Durin, then an awake elemental. Once it’s worn below half its strength (the gold notch on its bar) he sets a rune-stone and chants, while the warriors hold it for him.',
          'If it lands 10 or more on him meanwhile, it tears free, enraged. It’s quicker where the walls round it are worked; in a raw tunnel it may slip away into the stone.',
          'A bound elemental serves for two days, digging whatever you’ve marked.'
        ),
        see: ['room:workshop', 'durin', 'elementals']
      },
      {
        id: 'lead',
        cat: 'danger',
        icon: '⚔',
        name: 'Leading a fight yourself',
        html: p(
          'When a hollow wakes, or an elemental breaks into the quarters, the Delve stops and asks. Lead it and you fight as your own wizard, with Durin and maybe a warrior beside you.',
          'Air tears earth elementals apart; the ember-wake fears Water. Wear one to half and Durin binds it there and then, if there’s a rune. Your wizard’s wounds carry over.'
        ),
        see: ['binding']
      },
      {
        id: 'roof',
        cat: 'danger',
        icon: '⚠',
        name: 'Cave-ins',
        html:
          p(
            'Each stone spans only so far. Floor too far from rock, a wall or a pillar is unsound: red hairline cracks show, and after a while it comes down on whoever’s under it.'
          ) +
          ul(L.map(l => `<b>${l.name}</b>: ${l.roof} tiles`)) +
          p(
            'In a hurry, Build → <b>Prop</b>: a plank holds the roof round it for 3 days, and groans before it gives. Rubble is quick to dig out.'
          ),
        see: ['wall', 'timber', 'room:memorial']
      },
      {
        id: 'flood',
        cat: 'danger',
        icon: '🌊',
        name: 'Floods',
        html: p(
          'The deeper rock holds pockets of water. Dig near one and Durin hears it (it shimmers blue): go round, or get ready.',
          'Water spreads over the floor, stops at walls and doors, and runs away down a <b>Drain</b> (Build → Drain). Idle dwarves bail it, more at once with buckets. It leaves the floor damp.',
          '<b>⛏ Do what Durin says</b> marks the cure for you. Putting it right yourself earns renown. Nobody drowns.'
        ),
        see: ['door', 'magma', 'room:grove']
      },
      {
        id: 'magma',
        cat: 'danger',
        icon: '🌋',
        name: 'Magma',
        html: p(
          'Pockets of magma shimmer red. Break into one and it creeps out a tile at a time, burning anything wooden. Walls and stone doors stop it. Nobody burns to death.',
          'By the next day it sets into obsidian, which sells well. The pocket stays molten: a forge within 4 tiles of it needs no coal.'
        ),
        see: ['door', 'flood', 'room:forge']
      },
      {
        id: 'letters',
        cat: 'thane',
        icon: '📜',
        name: 'Letters and renown',
        html: p(
          'No one comes to the Delve unasked. Every two days from day 3, a letter from Stonedeep brings those who’d join. Take each on or turn them away before the next one.',
          '<b>Renown</b> draws more of them: the Mason’s Eye, named patterns, fine rooms, new layers, elementals bound and slain, engraved walls. Every death lowers it. Kin of the dead ask to take their place.',
          'Some trades only come this way: <b>soldiers</b>, a <b>bonesetter</b>, a <b>runesmith</b> and <b>engravers</b>, who carve your smoothed walls.',
          `Those you take on walk up in a few hours with a little food and ale, but wait while the road in isn’t safe. There’s room for ${M.LETTERS.max} dwarves, and ${M.LETTERS.deeper} more for every stair cut.`,
          'To make room, tap a dwarf and <b>🎒 Send home</b>. Even when the Delve is full, a trade you have none of may still write.'
        ),
        see: ['relief', 'eye', 'room:infirmary', 'room:runehall']
      },
      {
        id: 'caravan',
        cat: 'thane',
        icon: '🐴',
        name: 'Caravans',
        html: p(
          'Every three days from day 4 a trader comes up from Anvilmoot, and stays half a day at the gate. Trade on the Letters tab, which glows gold.',
          'They pay what a thing is worth and sell at twice that, on a running account. Forged gear and gems fetch most.'
        )
      },
      {
        id: 'levy',
        cat: 'thane',
        icon: '📜',
        name: 'The Thane’s levy',
        html: p(
          '<b>On hard only.</b> From the second layer down, every four days the Thane asks for some of your stores and some ore: the more you have, the more he wants. Send it from the Quota tab within three days.',
          'Sent, your renown goes up. Missed, it falls, and the next letter brings no applicants. Sending the next levy makes up for a missed one. He asks nothing of a hungry hold.'
        ),
        see: ['goal', 'letters', 'hard']
      },
      {
        id: 'hard',
        cat: 'start',
        icon: '⚖',
        name: 'Hard and gentle',
        html:
          p(
            'Players under 15 start on gentle, everyone else on hard. ☰ → Difficulty changes it at any time. On hard:'
          ) +
          ul([
            'the Thane’s quotas are bigger, and he takes every second piece of their ore;',
            'he also asks for a <b>levy</b>;',
            `the brewery and kitchen burn a capwood (or spare coal) a batch. With none, each batch makes ${M.RECIPES.brew.cold.ale} instead of ${M.RECIPES.brew.makes.ale};`,
            'the smith burns spare capwood into charcoal;',
            'the farmer stops sowing what you have plenty of;',
            'a caravan only buys so much of each thing;',
            'elementals rise where the crew are, and more of them the better you’re doing;',
            'goblin thieves come in at the gate.'
          ]),
        see: ['levy', 'goblins', 'timber']
      },
      {
        id: 'assay',
        cat: 'thane',
        icon: '⚖',
        name: "The Thane's Assay",
        html: p(
          'When a layer’s stair is cut the assayer judges it, 1 to 3 stars each for ore past the quota, the Mason’s Eye, the crew (lost, grudges) and the stone (cave-ins, elementals left loose).',
          'Stars add to renown, and 6 or more bring a gift.'
        ),
        see: ['goal', 'eye', 'letters']
      },
      {
        id: 'relief',
        cat: 'thane',
        icon: '🤝',
        name: 'If it goes wrong',
        html: p(
          'The Thane won’t let the Delve fail. If the crew falls below four, or the food or ale runs out, the next letter brings a relief party: supplies, and dwarves to fill the gaps.'
        ),
        see: ['letters']
      },
      {
        id: 'eye',
        cat: 'thane',
        icon: '👁',
        name: "The Mason's Eye",
        html: p(
          'Durin judges the look of the workings: straight passages that turn square, no shapeless holes (mark them as rooms), rooms mirrored, pillars in a lattice, walls smoothed.',
          'On the Eye tab, <b>👁 Show on the map</b> marks what he dislikes in red. He also names fine patterns when he sees them.'
        ),
        see: ['patterns', 'letters']
      }
    ];
    return P;
  }
  window.DelvePedia = { CATS, pages };
})();
