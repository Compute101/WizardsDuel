# The Stoneheart Delve — design

Step 1 is built (see "As built (step 1)" at the end); the rest is plan. The user's answers so far are under "Decided". A light Dwarf-Fortress-style mining game for **Durin**, played in Explore the
way the Moriquende is: its own screen, its own engine, your wizard's HP and gold carried in and out.

## The pitch in one line

Carve a dwarf mine down through five layers of a mountain: dig handsome halls and straight galleries,
house and feed your dwarves, forge their gear, and deal with the earth elementals sleeping in the
stone — and make it *look* like dwarves built it.

## What makes it fun (the design pillars)

1. **Digging is drawing.** The heart of the game is laying out a mine on a grid and watching it get
   carved. Good patterns are rewarded (see "The Mason's Eye"), so the player has a reason to make a
   cloister of pillars instead of a ragged hole.
2. **Every pattern is also a decision.** Pillars hold the roof up, worked walls keep elementals out,
   short walks keep dwarves fed and rested. A beautiful plan and a sound plan should mostly be the
   same plan, with just enough tension to make greed tempting.
3. **The stone is alive.** Earth elementals swim through raw rock. You hear them before you see them
   (tremors, like the Moriquende's signs), and where you dig decides where they can reach.
4. **Greed is the enemy.** The richest ore is in the pillars, under the lake, next to the sleeping
   chamber. Taking it is always possible, and always a risk.
5. **Dwarves are characters.** Each has a name, a trade, a mood and a grudge or two. Losing one is felt.
6. **Light, not Dwarf Fortress.** No z-level spaghetti, no 40 needs, no wiki required. A layer should
   be understandable in a minute and finished in 10–15.

## Where it sits in the world

- **Place:** **Stonedeep?**, the oldest and deepest of the three holds in the Anvilfells, above
  Copperhythe in copper country: the delvers' hold, Durin's home (called **the hold** below). Outsiders get only as far as the gatehouse — you're
  the exception, because Durin asks for you.
- **The mountain:** a peak the hold has never worked, called **the Greyhorn?**. The
  mine is **the Stoneheart Delve** after Durin's title.
- **Lore hook:** since the Unweaving, spilt magic has seeped down through the deep stone, and the earth
  elementals that slept in the roots of the mountains are waking (*stonewakes*). Stonedeep's old
  workings were the first the stonewakes overran, so Durin is digging to win his hold back. The Thane wants a new delve dug, and the hold's runesmiths are too few to
  hold the elementals off. Durin, the Stoneheart, has the Thane's leave to dig it and wants a wizard
  beside him: someone who can fight with elements the stone doesn't shrug off.
- **How you get there:** Torvi Anvilson, the Anvilmoot smith who trades in Hollowmere's market, carries
  Durin's letter (the holds' traders all pass through Hollowmere) once you've graduated (like Mother Agathe and Sylvara's letter). The hold goes on the
  world map, up the mountain path from Copperhythe.
- **Your part and Durin's:** you're the **Delve-planner** (Durin's "you've a straight eye for a
  wizard"). Durin is the mine's master on the map, a piece like Sylvara: he walks the workings,
  prospects, and fights. At the end, if the Delve does him proud, he joins your companions
  (`allies`, `wizard:true`).
- **Why Durin needs you in fights:** an elemental is an Earth Echo in battle (own element ×0.5,
  opposite ×1.5, `ECHO_RULES`). Durin's best spells are Earth, and he's **banned from Air and
  Lightning** — so he can't use Earth's opposite. Your wizard can. That's the reason he wrote to you.

## The map: five layers

Each layer is a top-down grid, about **36 × 26 tiles**, generated from a seed (like the forest and the
city maps). You start at the top layer's entrance tunnel; a layer's **shaft** leads down to the next.
Earlier layers stay live: your dwarves sleep, eat and work across all of them, so where you put
things matters.

| # | Layer | Stone | Ores and finds | New trouble |
|---|---|---|---|---|
| 1 | **The Topstone** | granite | copper, tin, coal | weak elementals (shard-wights); learning the ropes |
| 2 | **The Ironroots** | dark basalt | iron, more coal, limestone (for mortar) | an **underground stream**: water for farms, floods if you break into it badly |
| 3 | **The Glimmerdark** | quartz-shot stone | silver, gems, **galestone** (air-touched ore) | gas pockets? (optional); **geodes**: crystal chambers with stronger elementals |
| 4 | **The Emberdeep** | hot stone | gold, **magma veins** (a free forge fire) | heat: tiles by magma tire dwarves; fire-touched elementals wander in |
| 5 | **The Heartstone** | living rock | **heartsilver?** (the best metal) | **the Mountain's Heart**, the great elemental at the bottom (see "The end") |

- **Tile kinds:** raw stone (soft / hard / very hard: dig time), ore veins, water, magma, soil (the
  only ground farms take, found near water), chambers (hidden voids), and the things you make: floor,
  smoothed wall, engraved wall, pillar, built wall, door, stair.
- **Ore lies in veins:** a vein is a wandering line or blob, so a few exposed ore tiles hint where it
  runs. Following a vein in a straight gallery is the dwarf way, and good for the Mason's Eye.
- **Fog:** you see only tiles your dwarves have dug beside. Unknown stone is dark. **Stone-sense**
  (your miners' skill) shows a faint shimmer one tile into the dark: ore colour, damp, warmth, a
  hollow ring. **Prospecting** (Durin's job, once a day) reveals a circle around him.

## Going down a layer

- The Thane sets each layer a **quota** (copper and tin for the first, iron for the second, …): the ore
  the hold needs, carried to the stockpile. Meet it and the stair down can be cut.
- The shaft must be dug in the layer's **deep spot** (marked by Durin's prospecting: the stone thins
  there). It's a 3 × 3 stair, so it's another thing to place well.
- Layers don't close behind you. You can keep mining an upper layer for its rest, and you'll want to:
  a layer is never mined out by the quota alone.
- Rough length: 5 layers × 10–15 minutes, about an hour for the whole Delve.

## Dwarves

- Start with **6**, up to about **20**. New dwarves arrive from the hold when the quota is met and
  when the Delve's **renown** is high (see the end of each layer).
- Each has a name (dwarf names, never the creator's list or Durin), a **trade** (miner, mason, farmer,
  brewer, smith, warrior) and can haul. Trades level up by use (Novice → Journeyman → Master).
- **Needs, kept to four:** **food**, **ale**, **sleep** (in a bed, or grumpily on the floor), and **a
  hall** (a dining hall to eat in together). That's it.
- **Mood** comes from needs met, the rooms they use (quality, see below), and what happens to them.
- **The Ledger of Grudges** (Durin's: "Fetch the big grudge book!"): bad things go in the ledger by
  name — a friend killed, a cave-in, a meal missed, sleeping on the floor, digging into a flood. A
  dwarf with 3 open grudges **grumbles** (works slowly); with 5 he **downs tools**. Grudges are struck
  out by **settling** them: kill the elemental that killed his kin, a feast in the hall, a fine
  room, a mug of the good ale, a promotion. It's the mood system with a face on it, and very dwarf.
- Dwarves you lose are lost. They get a carved name on a **Wall of Remembrance** if you build one
  (and it settles the grudges of their friends).

## Digging and designating (the controls)

- **Drag a rectangle to dig** (or tap tiles); drag a line for a corridor. Designations queue and dwarves
  take the nearest. Undo before it's dug.
- **Leave pillars:** dig a room and tap tiles to keep as pillars, or use the **pillar brush** (every
  2nd / 3rd tile in a grid).
- **Smooth / engrave walls:** a mason's job, after digging. Smoothed walls raise room quality and are
  **worked stone** (see the elementals). Engraved walls are finer still and slower.
- **Mark rooms:** drag over dug floor and pick a room. Rooms need furniture the smith or mason makes
  from stone blocks (mined stone isn't wasted: it's the building material).
- Pause any time; speed ×1 / ×2 / ×4. Big buttons for phones, as everywhere else.

### Rooms

| Room | Needs | Does |
|---|---|---|
| **Bedrooms** (1 dwarf, 2 × 2 up) or **a dormitory** (cheaper, worse) | beds | sleep; a private room settles grudges faster |
| **Dining hall** | tables, benches | the "hall" need; feasts are held here |
| **Mushroom farm** | **soil** + water within a few tiles | food (deepcaps), and **cave barley** for ale; bigger farms, more food |
| **Brewery** | a still, barley | ale (no ale: a grudge a day) |
| **Stockpiles** | floor | ore, stone, food; long hauls are the hidden cost of a spread-out mine |
| **Forge** | anvil, fire (coal; magma on layer 4 and below needs none) | tools, armour, weapons |
| **Barracks** | weapon racks, beds | warriors train and live there; the alarm sends them from here |
| **Masons' workshop** | a bench | furniture, doors, built walls |
| **Runesmith's hall** (layer 3 on) | an anvil, galestone | Air-runed weapons (see Equipment) |
| **Wall of Remembrance** | an engraved wall | names of the dead; mood |
| **The Great Hall** (one per Delve, optional) | a room of 12 × 8 up with a pillar colonnade | renown and a big mood lift; the showpiece |

**Room quality** is its size, shape (a clean rectangle beats a blob), smoothed / engraved walls,
pillars in a regular grid, and furniture. Shown as stars on the room.

## The Mason's Eye (scoring patterns)

The bit that makes it about *designing a nice mine*. Durin judges the workings as you go (a live
score, and a comment when you do something he likes or hates):

- **True lines:** corridors that run straight and turn at right angles. A jagged tunnel loses marks.
- **Square rooms:** rectangles, or deliberate shapes (cross, octagon), not blobs.
- **Symmetry:** a hall or a hub mirrored about an axis scores well. A four-way symmetric hub is
  **the Thane's Cross**, named in the ledger.
- **Pillars in rhythm:** a regular grid or colonnade.
- **No waste:** digging that leads nowhere costs a little (but prospecting tunnels into the dark are
  forgiven once they find ore).
- **Worked stone:** smoothed and engraved walls.

**Named patterns** (achievements Durin spots on his own; the player discovers them, the help lists only
their names): the Thane's Cross, the Long Gallery (a straight corridor of 20+), the Colonnade, the
Spiral Stair (the shaft dug as a spiral), the Cloister (a square of rooms around a pillared court),
the Ninefold Hall (3 × 3 rooms), the Vein-follower (a straight gallery along a whole vein).

The Mason's Eye feeds **renown** (more dwarves join), dwarves' mood (they like fine halls) and the
layer's stars.

## The stone fights back

### Cave-ins (why pillars matter)

- An open span wider than **5 tiles** without a pillar or wall is **unsound**: a crack hairline shows
  on the map, and each day it may come down (falls of rock, injuries, a grudge, buried ore).
- Better stone holds more: granite spans 5, basalt 6, quartz 4, the hot stone 3. So the right
  pattern changes as you go down.
- **The greed rule:** an ore vein often runs through where a pillar should be. Mine the pillar and you
  get the ore and an unsound roof. Dwarves can **shore** a span with timber (bought, not mined: wood is
  scarce underground) — a temporary fix.

### Water and magma

Built (see "As built (timber, floods and magma, the relief party)"). The rule, from the user: dwarves can die,
but **no disaster may ruin a Delve beyond recovery, and the way to recover must be easy to work out** (a 9-year-old
should manage it). So water and magma give warning, never kill, stop at a limit, and Durin always says what to do.

### Earth elementals

- **They swim through raw stone, but not through worked stone.** Smoothed and engraved walls, built
  walls and pillars stop them. So working the walls of your living quarters is defence as well as
  beauty — the two pillars of the game meet here. Unworked corridors are where they come in.
- **Sleeping chambers:** each layer has a few hidden voids (geodes on layer 3) with elementals asleep
  in them. Digging close sends **tremors** (a shaking marker in the dark, stronger as you get closer,
  like the Moriquende's signs); breaking in wakes them.
- **Wanderers:** stonewakes rise through the rock now and then, more on lower layers and more the more
  noise you make (lots of digging at once). The tremor marker shows roughly where.
- **Three choices** with a chamber: **leave it** (dig round it, keep a worked wall between you),
  **fight it** (send the barracks; or lead the fight, below), or **have Durin bind it** (see "Durin's
  binding").
- **Kinds** (all Earth fighters with `ECHO_RULES`): shard-wight (weak), stonewake (strong), crystal
  wight (layer 3, reflects some magic?), ember-wake (layer 4, a Fire stray, as Echoes stray between
  sectors), and the Mountain's Heart.

## Durin's binding (decided: Durin binds)

Binding is Durin's alone: the old runecraft of the holds, and the thing that makes him the most
valuable piece on the map. It's the answer that keeps the mountain whole rather than killing it.

- **How:** select Durin, tap an elemental. He walks there and starts the binding, a channel of a
  few seconds (longer for bigger elementals) shown as a ring of runes filling round him. While he
  binds he can't move or fight, and the elemental fights back at him, so **someone has to hold it**:
  warriors in front of him, or your wizard.
- **It must be worn down first:** a binding only takes on an elemental below half its strength
  (shown on its bar). So it's a team job: warriors (or your wizard's Air strikes) beat it down, Durin
  binds it before they finish it off. Kill it by accident and the chance is gone.
- **Worked stone helps:** binding inside a room with smoothed walls is quicker (the elemental can't
  sink back into the rock to escape). In a raw tunnel it may slip away into the stone mid-binding.
- **Runes:** each binding uses a rune-stone (cut from the layer's stone at the mason's bench; from
  layer 3 the bigger elementals need **silver** runes). A cheap, steady cost, so you can't bind
  everything.
- **Interrupted:** if Durin is struck hard enough while binding (or the elemental's friends join in),
  the binding breaks and the elemental is enraged (stronger for a while). If Durin is downed he's out
  of the Delve until he's rested in his bed, and no bindings happen meanwhile: protect him.
- **What you get:** a bound elemental becomes a **stone-servant** for a while (a few days of game
  time): it digs very fast and can't be hurt by cave-ins, then sinks back into the mountain at
  peace. Each binding also settles a grudge (the dwarves are proud of it) and counts toward the
  Assay's "stone" stars. A bound guardian leaves its chamber safe to work.
- **In a duel you lead:** Durin is a seat beside your wizard; binding is a signature-like pick
  (a Dispel-category action against an elemental at or below half HP, if the duel engine can carry
  it), which ends the fight as a binding instead of a kill.
- **The Mountain's Heart** is the last binding: the finale (see "The end").

## Equipment

The smith turns ore into gear, and gear is what lets warriors survive. Kept to a few lines:

| Metal | From | Makes |
|---|---|---|
| **Bronze** | copper + tin (layer 1) | picks, axes, shields, scale |
| **Iron / steel** | iron + coal (layer 2) | better picks (dig faster), mail, hammers |
| **Silver** | layer 3 | runes hold in it: needed for runed gear |
| **Air-runed** | steel + galestone, at the Runesmith's hall | weapons that strike as **Air**: ×1.5 on elementals |
| **Heartsilver?** | layer 5 | the best of everything; Durin's own gear at the end |

- **Hammers beat axes** against elementals (stone shrugs off edges): a simple, learnable rule.
- **Picks wear out.** A miner without a pick digs with his hands, slowly. Keeping tools stocked is a
  quiet pressure on the forge.
- **The equipment plan:** each warrior has a loadout slot (weapon, shield, armour); the barracks screen
  shows them all and what each warrior's gear is worth against the next layer's elementals (a simple
  bar: "ready for the Ironroots" / "outmatched"). Planning gear before you dig into a geode is the
  point.
- In battle, gear maps onto the fighter levels (`SURVIVAL_LEVELS`: bronze recruit, steel veteran,
  runed elite, heartsilver champion).

## Battles

As in the Moriquende (`docs/forest-design.md`, "Leading a fight yourself"):
- **Small fights play out on the map:** warriors and an elemental trade blows by the numbers (gear,
  numbers, hammers, Air runes). Quick and readable, with a log line.
- **Big fights** (a chamber's guardian, a breach into the quarters, the Heart) pause the Delve and
  offer **⚔ Lead it yourself**: a real duel through `startExploreBattle`, your wizard with Durin and up
  to two dwarf warriors as seats, against the elementals. Or let it play out at the odds shown.
- New fighters: **dwarf warrior** (Shield Wall like the soldier, a hammer), the elementals above.
  Placeholder art: the Echo Earth sprites (`sprites/echoes/earth_*.png`) for elementals, the dwarf
  hero figures for warriors.
- One HP pool with Explore, as the forest does: your wizard's wounds come in and go out.

## Trade and the outside

- **Caravans** come up from Varg's Delve every few days: sell ore and gems for food, ale (until your
  farms and brewery manage), timber and new picks. Prices favour finished goods (a bronze shield sells
  for more than its copper), so the forge is worth running.
- The Thane's share of the quota goes to the hold; what's over is the Delve's to trade, and some of
  it pays you in gold back in Explore.

## The end of each layer: the Thane's Assay

When the quota's met and the stair's cut, the Thane's assayer comes down and gives the layer **1–3
stars** on four things: ore (quota and over), the Mason's Eye, the dwarves (alive, mood, open grudges)
and the stone (cave-ins, floods, elementals loose). Stars bring renown (more dwarves), a gift (a
blueprint, a rune, a topper for your staff?), and Durin's verdict in his own voice.

## The end: the Mountain's Heart

At the bottom of the Heartstone sleeps the great elemental whose waking stirs all the others. You
choose: **fight it** (the hardest battle; Air-runed warriors and your wizard), **have Durin bind it**
(needs a chamber of engraved walls built round it first, a construction puzzle under pressure as it
stirs, then the battle of your life to wear it down while Durin binds), or
**leave it sealed** (wall it in with worked stone and go no further; the Delve ends without
heartsilver but the mountain stays quiet). Binding is the best ending, like the forest's Wood in Song.

**Endings:** the Delve's total stars name it (a Hole in the Hill → a Fair Working → a Hold of Renown →
**a Wonder of the Hammerfells**). The best ending puts Durin in your companions and carves your name
in the hold's Hall of Delvers (and a stair from the gatehouse is now open to you).

## Difficulty curve

- **Layer 1** teaches: dig, rooms, farms, the first quota, one sleeping chamber easy to avoid.
- **Layer 2** adds water and the first real elemental fight; iron gear.
- **Layer 3** adds geodes, binding and runes; spans get shorter.
- **Layer 4** adds magma, heat and stray Fire elementals; long hauls start to bite (build new
  quarters lower down?).
- **Layer 5** is the finale.

## Testing it (the same way as the duel game and the forest)

A pure engine in Node (`js/mine_engine.js`) and `node tools/mine_sim.js [games] [bots]` with bots:
- **idle** (does nothing useful): must fail on layer 1 or 2.
- **greedy** (mines every ore tile, pillars included, no smoothing): must get cave-ins and breaches,
  and score worse than balanced despite more ore.
- **turtle** (smooths everything, digs little): safe but misses quotas.
- **balanced** (pillared rooms, worked quarters, follows veins): about 2 stars a layer, reaches the
  Heart most games.

Targets get written here once the first numbers are in.

## Build order

1. **One layer, no enemies:** the grid, fog, digging, dwarves walking and hauling, stockpiles, rooms,
   food, sleep, ale. The Mason's Eye score. Test menu ⛏ entry, saved in `localStorage`.
2. **Cave-ins and pillars**, the quota and the stair, all five layers' stone and ore.
3. **Elementals:** tremors, chambers, worked stone stopping them, map fights, barracks and gear.
4. **Lead it yourself** (`startExploreBattle`), the new fighters, binding.
5. **Grudges, renown, caravans, the Assay.**
6. **The story:** Torvi's letter, the hold on the world map (gatehouse map), Durin, the Heart, the
   endings; one HP pool and gold with Explore (`quests.mine`).
7. Art, sound. (Music is done: see "Music" under As built; sound effects too, "As built (step 7)"; the art is in too, its prompts in `docs/art-prompts-archive.md`; only Stonedeep's gatehouse is left, `docs/art-prompts/anvilmoot.md`.)

Files (planned): `js/mine_engine.js`, `js/mine.js`, `css/mine.css`, `tools/mine_sim.js`; a gatehouse map
`tools/mapgen/hammerhall.js` later.

## Art needed (later, briefs to `docs/art-prompts.md`)

Until then the map is drawn in canvas (as the forest was at first).
Prompts for the two tile sheets (stone and floor, furniture), now in: `docs/art-prompts-archive.md`. Performance is no reason to hold back: the layer's tiles are drawn once into a cached canvas and only changed tiles are repainted (`drawTerrain` in `js/mine.js`), so tile art costs nothing per frame.
- **Tiles (top-down, the Explore tilesets' scale):** raw stone in five colours, ore veins (copper,
  tin, coal, iron, silver, gems, galestone, gold, heartsilver), dug floor, smoothed and engraved
  walls, pillars, water, magma, soil, mushroom farm, doors, the stair.
- **Furniture:** bed, table, bench, still, anvil and forge, weapon rack, mason's bench, rune anvil,
  stockpile crates.
- **Dwarves on the map:** small figures per trade (pick, trowel, hoe, mug, hammer, shield).
- **Elementals:** shard-wight, stonewake, crystal wight, ember-wake, the Mountain's Heart (battle
  sprites in the Echo style).
- **A battle backdrop:** a pillared dwarf hall underground.

## Foreshadowing in Wrenford

The Geological Cabinet, up the Remnant Library's stair, teases the Delve before Torvi's letter: the
Geology shelf (`lib:'stone'` books S1–S9 in `js/explore_rooms.js`: the Greyhorn's five depths, stonewakes,
spans, the Mason's Eye, the dwarves' needs, the Ledger of Grudges, galestone and why the Stoneheart needs a
wizard who can cast Air, heartsilver), the specimen cases (ores, the Greyhorn bores, soils) and a wall chart
of the Greyhorn in section (`tools/render_lore_maps.js`, `drawSection`). Keep them in step with this doc.

## Decided (the user's answers)

1. **Real time** (with pause and speed buttons).
2. **A top-down grid** for each layer.
3. **Stonedeep.** The great hold was renamed **Anvilmoot** (the user didn't like *Hammerhall*, too
   close to Age of Sigmar's Hammerhal) and the range **the Anvilfells** (*the Hammerfells* was too close
   to the Elder Scrolls' Hammerfell), everywhere.
4. **You plan the Delve; Durin is a piece** on the map, and he's the one who binds elementals.
5. **Durin binds** (see "Durin's binding").

## The three holds

- **Stonedeep?** (above Copperhythe; copper): the oldest and deepest hold, the delvers' hold. **The
  Delve's hold**, and Durin's.
- **Anvilmoot** (above Varg's Delve; the greatest, where the holds meet, which named the range): the biggest and the
  proudest, its smiths sell in Hollowmere (Torvi).
- **Coldforge?** (above Tinwell, over the Grey Sea; tin): cold, sea-facing and mercantile, its
  factors count the Ore Road's trade (Grimma).

## As built (step 1)

One layer, no enemies. ⛏ Stoneheart Delve in the title screen's Test menu (`Mine.open()`), saved on the
device in `localStorage` `wd-mine-save`; not joined to Explore yet.

- **Files:** `js/mine_engine.js` (`MineEngine`: pure, runs in Node, every number at the top), `js/mine.js`
  (the screen, drawn on a canvas), `css/mine.css`, `tools/mine_sim.js` (`node tools/mine_sim.js [days] [seed]`
  plays a scripted plan: a gallery, a pillared dining hall, bedrooms, a stockpile, a brewery, farms on
  whatever loam gets dug, and prints the stock, rooms, the Mason's Eye and each dwarf).
- **The layer:** 36 × 26 tiles from a seed: rock soft / firm / hard (dig 2.5 / 4 / 6 s, ore ×1.5) from a
  noise field that hardens further in, copper and tin veins, coal blobs, two loam pockets (the first always
  within reach of the gate), the gate tunnel on the west edge with the wagon's supplies (36 food, 28 ale,
  4 stone). Fog: you see stone beside dug floor; ore glints faintly one tile further into the dark.
- **Time:** real time, a day is 4 minutes at ×1, ⏸ ▶ ×2 ×4 (Space pauses).
- **Tools:** ✋ Look (tap a dwarf, Durin, a room or a tile; drag pans), ⛏ Dig, 🏛 Pillar, ✨ Smooth, 🏠 Room
  (stockpile, bedroom, dormitory, dining hall, mushroom farm, brewery; more below), ✖ Clear; drag a rectangle; pinch,
  wheel or + / − to zoom (a phone opens zoomed in on the gate). Keys D P S R C L.
- **The crew:** six dwarves (three miners, a mason, a farmer, a brewer; names from their own list, none
  shared with the hero creator's dwarf names). Each picks its own work: needs first (sleep below 25, food
  and ale below 35), then its trade (miners dig; the mason builds furniture from stone blocks and smooths;
  the farmer plants and harvests soil tiles, deepcaps and cave barley turn about; the brewer turns a barley
  into 3 ale at a still), then hauling, then digging at 0.6 speed. Paths are a breadth-first search over
  floor. Skill: Novice → Journeyman (40 xp, ×1.3) → Master (140, ×1.6).
- **Rooms:** must be dug floor and pillars, no overlap, a farm needs soil. Furniture is placed on a 2-tile
  grid (a bed per bedroom, one per 3 tiles in a dormitory, a table per 6 in a dining hall, a still per
  brewery). Stars: 1, +1 furnished and big enough (`good`), +1 with 80% of its walls and pillars smoothed.
- **The Ledger of Grudges:** hungry, dry, a floor meal or a floor bed (the last two only after a day and a
  half) puts a grudge in; one a day of each kind. 3 open: grumbling (×0.6 speed); 5: downs tools. A grudge
  fades after 3 days, or a meal in a 2★ hall (half the time) or a night in a 2★ bedroom strikes one out.
- **Durin:** a piece; tap him, then tap floor to send him. 🔍 Prospect reveals 5 tiles round him once a day.
- **The Mason's Eye** (score 0–100 once 30 floor tiles are dug): true lines (corners per passage tile),
  order (passage in 3 × 3 open blobs), symmetry (each room mirrored either way), pillars in rhythm (a full
  even lattice), worked stone (room walls smoothed); −3 for each dead end that found no ore (most 15). 👁
  marks corners, blobs and dead ends on the map. Named patterns found so far: the Long Gallery, the
  Thane's Cross, the Colonnade, the Ninefold Hall (rooms 2 × 2 and up with a wall between); the Cloister,
  the Spiral Stair and the Vein-follower are names only.
- **Last sim** (8 days, seed 7): every marked tile dug, 85 food and 91 ale in store, 3 / 3 dining hall,
  2★ bedrooms, Mason's Eye 69–81, the Long Gallery and the Colonnade.
- **Music** (ahead of step 7, the user asked for it): six loops, the first three from `python3 tools/music/delve.py
  [work|deep|halls] [--check] [--x3]` (FluidR3 like the other music) into `audio/delve/<name>.mid / .mp3`:
  **Pick and Lantern** (`work`, D minor, 96 bpm, 80 s: picks on 1 and 3 over a tuba ostinato, bassoons,
  then the men's chorus sings the Corvanthe theme over trombones, horn calls answered by bassoons, and the
  theme tutti with the anvil), **Lamplight in the Deep** (`deep`, A minor, 66 bpm, 116 s, the quiet one: a
  low drone, kalimba and celesta drips, a far-off pick, cor anglais over the men humming, a glint of
  C major on clarinet and harp, the cello's tune), **Halls of the Stoneheart** (`halls`, C minor, 80 bpm,
  96 s, the grand one: the Corvanthe theme down a tone on trombones and tubas over the forge rhythm 3+3+2,
  an E♭ major horn tune, the choir over tremolo strings and a timpani roll, the theme tutti). `Music` in
  `js/mine.js` plays each twice round (a gapless Web Audio loop), then crossfades into the next, in that
  order, while the Delve is open; ♪ in the top bar turns it off (`localStorage` `wd-mine-music`), and the
  title theme makes way (`titleMusic` in `js/explore/core/music.js` checks `#mn-screen`). Each builds from a quiet
  start to a loud end, so the loop point drops back down by about 7 dB. Not heard yet: listen before
  trusting it.
  Three more, original (the user asked for tunes without the Corvanthe theme, upbeat, with dwarves
  singing as they mine): **Hammer and Hold** (`hammer`, G major, 116 bpm, 66 s: picks on 2 and 4 like a
  backbeat, tuba oom-pah, the horn's tune, a sung verse with trombone answers, a two-part chorus, a trumpet
  descant), **The Deep Seam Jig** (`jig`, A minor, 12/8 at 112, 69 s: flute and bassoon, tambourine
  triplets, "Hey!" shouts, a C major turn on the horn, then the dwarves sing the tune), **Ale at the
  Shift's End** (`ale`, B♭ major, 100 bpm, 77 s: stamp, clap and tankard clink, one dwarf starts and all
  join in two parts, a quiet tale in G minor on bassoon, the last round tutti). The playlist alternates
  upbeat and calm: Hammer and Hold, Pick and Lantern, the Jig, Lamplight, Ale, Halls.
- **After the user's first play (November 2026):**
  - *"I can't build walls, doors or pillars, so I can't correct mistakes."* The mason now builds on dug floor,
    a stone block each: 🧱 **Wall** (not inside a room; worked stone, drawn as masonry), 🚪 **Door** (stays
    walkable; later it'll stop elementals) and 🏛 **Pillar**, which now works on both rock (keep it) and dug
    floor (build one). He stands beside the tile, never on it; anything lying there goes to the stock and
    anyone standing there steps aside. To undo: dig a built wall or pillar out (the stone comes back), and
    ✖ Clear takes out a door or any mark. Engine: `BUILDS`, `t.b` (ordered), `construct`, `t.bt` (built),
    `t.dr` (a door); the mason's work order is furniture, then building, then smoothing.
  - *"Most of the patterns Durin wants, I don't know what they are."* The Mason's Eye tab has
    📖 **The Delve-book**: every named pattern, what makes it, and a little plan of one (`BOOK` in
    `js/mine.js`). The user suggested a lore book; this is it, Durin's own. The Cloister (a pillared court
    with a room on each side) and the Vein-follower (a straight passage along a vein of ore) are now
    spotted too; the Spiral Stair waits for the stair.
  - *"The helper message doesn't go away."* A tool's instructions are now a steady line over the tool bar
    that changes with the tool (`#mn-hint`), not a toast. Toasts (the log's news) are shorter (2.2 s + 25 ms a
    character, 6 s at most), at most three wait, the same message never queues twice, and a tap dismisses
    one.
  - *"The UI won't work for mobile, so you need a build menu where you can select the subtype."* The tool
    bar is down to six buttons: Look, Dig, 🧱 **Build ▴**, Smooth, 🏠 **Room ▴**, Clear. Build and Room each open
    a menu of big buttons over the tool bar (Wall / Pillar / Door; the six rooms with their colours), and the
    button then shows what it's set to ("🧱 Wall", "🏠 Dining"). Tapping it again closes the menu without
    changing the tool; only the open menu's button is lit. The room list left the side panel. Keys: B and R
    open the menus, W / P / O pick a build straight away (`BUILD_MENU`, `ui.menu`, `pickFromMenu`,
    `#mn-menu`).
  - *"I made some dormitories, then some nice bedrooms, but the dwarves don't use the bedrooms."* A dwarf
    used to keep the first bed they got for good, and took the nearest one. Now at bedtime each takes the best
    free bed (`bedWorth`: a bedroom 100, a dormitory 50, +10 a star; `BED_NEAR` 0.2 a tile of walk against it)
    and moves out of the one they have for a clearly better one (`BED_MOVE` 5), with a line in the log.
    Checked: six dwarves in two dormitories all moved into six new bedrooms within a night.
  - *"We need more rooms, like a mason's workshop that allows you to do the actual building."* A new room,
    the **Mason's workshop** (one bench, `ROOMS.workshop`). Digging gives **rough stone**; at the bench the
    mason cuts it into **dressed blocks** (`cut`, `CUT_S` 3 s), and every bed, table, still, wall, pillar and
    door takes a block (`matOf`); only the bench itself is roughed out of rough stone, so the first one can
    be made. He cuts only what the building ordered needs, plus `BLOCK_SPARE` (3) ahead (`blocksWanted`).
    Built walls and pillars dug out, doors cleared and rooms removed give their blocks back. The stock bar
    shows 🪨 rough stone and 🧱 blocks; marking a room or a build with no blocks says what's missing (no
    workshop, no bench yet, no rough stone; `blockNews`), and Durin's opening line says to make one early.
    Room names now sit on the wall just above the room, so they don't cover its corner furniture.
  - *"Yes, do all of them"* (the rooms proposed above). Six more rooms, each with work to do now
    (`ROOMS` in `js/mine_engine.js`; their help is `ROOM_HELP` in `js/mine.js`), and a **smith**, a seventh
    dwarf (an older save gets him at the gate, `migrate`). Crafts are one job now, `craft`, driven by
    `RECIPES` (what it's made at, what it takes from the stock, what it makes, how long, and when it's
    wanted): the dwarf takes the inputs, carries them to the furniture, works, and leaves the goods to be
    hauled. Cutting and brewing moved onto it too. If the job's dropped, its inputs go back (`j.took`).
    - **Kitchen** (one hearth): the farmer or brewer cooks 2 deepcaps into 3 meals 🍲 while there are fewer
      than two a dwarf. Meals are eaten before raw deepcaps; a meal at any table strikes out a grudge 40% of
      the time (on top of a 2★ hall's 50%).
    - **Forge** (one anvil): the smith smelts a copper, a tin and a coal into 2 bronze 🟫 (while under 2)
      and forges a bronze pick ⛏ from one (while under 2 in the stock). **Picks wear out:** the crew arrive
      with old iron picks (speed 1, 70 tiles); a bronze pick digs at 1.4 for 90 tiles (`PICKS`); a miner with
      none digs at 0.45 (`NO_PICK`) and fetches a bronze one from the stock as soon as there is one
      (`getpick`, also swapping out an old iron pick). The log says when a pick wears out. 70 because at 45
      every seed's old picks were gone on day 2, before anyone could have found three ores and built an anvil.
    - **Tavern hall** (a keg every 8 tiles): the crew drink at a keg before anywhere else; a pint there
      strikes out a grudge 40% of the time (`TAVERN_SETTLE`).
    - **Infirmary** (a cot every 4 tiles): digging hard rock (hardness 3) or ore hurts a dwarf 4% of the time
      (`HURT_CHANCE`): half pace (`HURT_SPEED`) until mended. A hurt dwarf goes to a free cot after eating and
      drinking and is mended in a quarter of a day (`HEAL_COT`); with no cot they walk it off in a day and a
      half (`HEAL_WALK`), and, after the first day and a half, with no cot built anywhere, hold a grudge for
      it. Hurt dwarves wear a bandage on the map. The cave-ins of step 2 will hurt dwarves too.
    - **Barracks** (a weapon rack every 4 tiles): nothing to guard against yet; it's where the warriors of
      step 3 will stand.
    - **The Great Hall:** one a Delve, at least 40 tiles (`GREAT_HALL_MIN`; `one` and `min` on a room type,
      checked in `makeRoom`), a table every 6, 2★ only at 60 tiles. The crew eat there before anywhere else,
      and every meal in it strikes out a grudge.
    - **The Wall of Remembrance** waits for step 2: it needs dwarves who die.
    - The stock bar adds 🍲 meals, 🟫 bronze and ⛏ picks; a dwarf's panel shows their pick and any hurt;
      on a phone the room menu runs four across, the map's width.
    - **Sim** (`tools/mine_sim.js` now also digs a kitchen, forge, tavern, infirmary, a Great Hall, barracks
      and a dormitory for the seventh dwarf, and keeps its auto-farms off every planned room, which used to
      steal seed 7's dining hall): 10 days, seed 7: every room made, 2★ but the Great Hall, picks forged,
      every grudge but one struck out, Mason's Eye 81, three patterns. Across seeds 1–9 (7 days) the old picks
      wear out around day 4 and bronze picks reach the miners on most seeds; where they don't, coal is short
      (prospect for it). Wounds come mostly in the first days, while the hard rock is dug, so in the sim they
      are walked off before an infirmary is furnished; a dwarf hurt later goes to a cot and is mended
      (checked). Seed 3 runs out of food by day 8, as before: its loam lies where the script never farms.
  - *"If rooms don't have a door they shouldn't be considered good."* A room's second star now also needs
    a door on every way in (`roomOpenings`: floor outside the room beside its floor, where neither tile is a
    built door; a door can hang on the room's edge or just outside it). Anything else must be walled up or
    left undug. Stockpiles and farms (`open` on the room type) need no door. Tapping a room marks its open
    ways in red on the map and its panel counts them. Since bed choice and grudge-settling go by stars, an
    open-sided bedroom or hall is now worth less to the crew too. The sim was relaid out the way a player
    would build: every room set back from the gallery behind a one-tile doorway, where it orders a door
    (14 doors; with the old layout, rooms open along whole sides of the gallery wanted 54). 10 days, seed 7:
    every room 2★ (the dining hall 3★), but the Great Hall, at 40 tiles short of its 60; seeds 1, 2 and 5
    run short of food (their loam is outside the script's farms), seed 2 so badly that the grudging crew
    built only one door.
    *"Do workshops have that? They're generally quite open."* No longer: the mason's workshop, brewery, kitchen
    and forge are `open` too, like the stockpile and farms. Rooms to live, eat, drink, heal and muster in still
    need their doors.
    *"No, taverns should have doors too. Although I guess you could have a taproom, but they won't be as
    good!"* (I'd first misread it as "no taverns should have doors".) The tavern hall needs its doors again,
    and there's a new room, the **Taproom** (`ROOMS.taproom`: kegs, `open`, so no door wanted, `good` 6), which
    is never as good: a pint there strikes out a grudge 20% of the time (`TAPROOM_SETTLE`) against the
    tavern's 40%, and the crew go to a tavern's keg before a taproom's.
    *"The tavern needs a dwarf to serve, I guess, but the taproom doesn't."* A new trade, the **Tavern keeper**
    (`TRADES.keeper`, 🍻): when the first tavern is furnished, one comes up from Stonedeep (`hireKeeper`; an
    older save with a furnished tavern gets one, `migrate` v5). The keeper's work is to stand behind the bar
    (`serve`: a floor tile of the tavern beside a keg, `SERVE_S` 30 s a stint), else haul. A tavern pours only
    while its keeper is there (`served`), so it shuts while they eat or sleep and the crew drink at a taproom or
    a table instead; a taproom's kegs serve themselves.
    *"Are taverns all that good? I'd hope they improve mood and wellbeing, but the taproom just meets their
    needs."* They weren't, much (40% against 20% to strike a grudge). Now a **taproom only slakes thirst**
    (no grudges struck out), and a pint at an open **tavern** leaves the dwarf **merry** for a day (`d.merry`,
    `MERRY`): 15% faster at everything, and the next everyday grudge is shrugged off (and the merriment with
    it; grief and cave-ins still go in the Ledger, `DEEP_GRUDGES`), as well as the 40% chance to strike one
    out. 🍻 shows in the crew list and the dwarf's panel.
    The sim's Great Hall was only 40 tiles (10 × 4), the minimum, so it never earned a second star; there was
    room for 10 × 6 (rows 1–6), so it's 60 tiles now and reaches 2★ on seeds 7 and 9 in 10 days.

## As built (step 2: the layers, the quota and the stair, cave-ins)

- **Five layers in one grid:** each layer is 36 × 26 (`LH`), stacked in one tall grid with a row of bedrock
  between layers (`STRIDE` 27; bedrock is tile kind `x`, never dug, never shown), so a tile's x and y mean
  the same everywhere and a layer is a band of rows (`layerOf`, `topOf`). All five are made from the seed at
  the start (`genLayer`, from `LAYERS[z].gen`); you see one at a time (▲ ▼ by the map, or [ ]; the layer's
  name over the map). Older saves get layers 2–5 appended below (`migrate`, v3), so nothing on the first
  layer moves.
- **`LAYERS`:** the Topstone (granite, roof 3, copper, tin, coal, loam; quota copper 8, tin 6), the
  Ironroots (basalt, roof 4, harder, iron, coal, limestone, a little loam; iron 10), the Glimmerdark
  (quartz-shot, roof 2, silver, gems, galestone; silver 6, gems 3), the Emberdeep (hot stone, roof 2, gold,
  coal; gold 6) and the Heartstone (living rock, roof 3, heartsilver, a little gold; heartsilver 3). Deeper
  is harder rock (`hard`). Each has its own stone colours on the map (`ROCKS` in `js/mine.js`).
- **The quota:** ore carried into the stock counts, all told (`S.got`, `addStock`), so the smith using
  copper doesn't set you back. The Quota tab shows the deepest layer's bars.
- **The deep spot and the stair:** each layer but the last has a 3 × 3 deep spot of undug rock
  (`placeDeep`, `S.deep`). It's found when Durin prospects within 7 tiles of it, or anyone digs beside it
  (`deepKnown`), and then shows on the map as a pulsing dashed square. With the quota met, 🪜 Cut the stair
  down (Quota tab; `cutStair`, `stairWhy` says what's missing) marks the nine tiles; once the miners have
  dug them all (`stairCheck`), the landing below is carved out, the two middles are linked (`S.links`) and
  the next layer opens (`S.depth`). Paths and hauls run through stairs (`distMap`, a stair is
  `STAIR_STEPS` 6 tiles of walking), so the crew still go up to eat, drink and sleep, and long hauls start
  to tell. Stair tiles take no rooms, building or marks.
- **Cave-ins:** the roof holds `roof` tiles (king's moves) from anything that isn't floor: rock, a pillar, a
  wall, the stair, bedrock (`roofDist`). Floor further than that is unsound. Every 10 s (`CAVE.check`) the
  roof is looked over: unsound floor shows red hairline cracks that darken as its timer runs (`t.cr`), and
  a span unsound for half a day (`CAVE.grace`) comes down 8% of each look (`CAVE.chance`), never before
  three quarters of the first day. It becomes rubble (`t.rb`: quick to dig, all rough stone; dig it out and
  the span is open again), burying what lay there (items, furniture, a door, a crop); anyone under it dies
  30% of the time (`CAVE.kill`), else is hurt and thrown clear; everyone holds a grudge ("The roof came
  down"). A 9 × 9 hall comes down at its middle in about a day; five pillars hold it. The long, narrow
  halls of the sim never do (a hall six wide on the Topstone is sound however long).
- **The fallen and the Wall of Remembrance:** a dwarf who dies is gone for good (`killDwarf`, `S.dead`,
  listed under 🕯 The fallen in the Ledger); every other dwarf mourns ("Mourning X", a grudge). The **Wall
  of Remembrance** (`ROOMS.memorial`, one carved plaque, open) is where a mourner goes to carve a word for
  the dead (`mourn`, 5 s), striking that grudge out. No new dwarves come yet (renown and migrants are
  step 5).
- **The Mason's Eye** judges the layer on screen (`masonEye(S, z)`); named patterns count on any layer.
- **Not built (later steps):** water (the Ironroots' stream, floods, channels) and magma, shoring with timber,
  the Thane's Assay of each layer, the Mountain's Heart.
- **Sim** (`tools/mine_sim.js` now follows any ore it can see, cuts a passage to the deep spot, and cuts the
  stair when it can): 14 days, seed 7 reaches layer 3 with silver met; seeds 1–9 reach layers 1–3. It
  stalls at iron on layer 2 on most seeds: it only digs to the deep spot and follows ore it already sees, so
  it rarely finds a vein (a player would explore). No cave-ins in its halls.
- **Water and wells** (the user asked where the brewer's water comes from, and didn't want Dwarf Fortress's
  well that freezes in winter and kills everyone of thirst): brewing now takes a barley **and a bucket of
  water** (`RECIPES.brew`). Water never fails: the Delve has no winter, and the crew drink ale, not water, so
  a dry spell only slows the brewery. Sources: the wagon's 6 buckets (`START_STOCK.water`); **meltwater**
  fetched from outside the gate (`RECIPES.melt`, 30 s a bucket, only while there's no well); and a **well**
  (`RECIPES.draw`, 2 buckets in 3 s), which the mason sinks on dug **damp** floor (🧱 Build ▴ → 💧 Well,
  `BUILDS.well` with `damp`, a dressed block; ✖ Clear takes it out; a cave-in buries it). Each layer has
  `DAMP` (4) small damp patches (`t.dm`, `damp`): blue flecks on the map, a faint blue shimmer one tile into
  the dark (stone-sense), and Durin's prospecting shows them. Water is drawn only while the brewery has fewer
  than 4 buckets (`waterWanted`). A recipe with nothing to carry goes straight to its tile (`atTile`). New
  named pattern: **the Wellhead Court** (a room odd-sized both ways, 3 × 3 or more, a well on its middle
  tile). Sim (10 days): seed 7 makes 143 ale with a well and 77 without (barley piles up waiting for water);
  at 9 s a meltwater bucket the well made no difference, so it's 30 s. Older saves get damp patches in stone
  not yet dug, and the 6 buckets (`migrate`, v4). The Ironroots' stream (a free well along its bank, floods
  if broken into badly) is still to come.

## As built (step 3: earth elementals on the map, warriors, gear)

The user asked to skip dead dwarves' replacements for now (they come with step 5's migrants) and move on.

- **Kinds** (`FOES`): shard-wight (HP 30, hits 3), stonewake (80, 9), crystal wight (55, 7) and ember-wake
  (70, 10). Each layer has its own sleepers (`CHAMBER_FOES`) and wanderers (`WANDER_FOES`): only shard-wights
  on the Topstone.
- **They swim through raw rock and walk the floor** (`foePass`: floor without a door, or rock that isn't
  smoothed, built or a pillar), slower in rock (`FOE_ROCK`). Worked stone and doors stop them, so a worked,
  doored living quarter is safe, and nobody panics at an elemental that can't reach anyone (`danger` only
  counts one that has found a path).
- **Hollows** (`S.chambers`, `placeChambers`, `CHAMBERS` 2 / 2 / 3 / 3 / 3 a layer): hidden 3 × 3-ish pockets
  of floor (`t.vd`, unseen) with one or two sleepers, away from the gate and the deep spot. Digging within 3
  tiles sends a **tremor** (purple rings on the map and a log line, `TREMOR`); breaking in wakes them
  (`chamberNews`). The Mason's Eye ignores floor nobody has seen.
- **Wanderers** (`wanderer`, `WANDER`): from day 2.5, about one every two days (sooner the deeper the
  Delve), rising in raw rock 3–7 tiles from the workings on a layer you've reached (orange rings). One that
  finds no way in for half a day sinks back.
- **Fights on the map** (`fights`, every 1.5 s): an elemental beside dwarves strikes one (a warrior first);
  the warriors beside it hit back (`hitOf`: fists 1, a miner's pick 2, a warrior 4 unarmed, a bronze war-hammer 8,
  iron 12; ×1.3 / ×1.6 for blooded / veteran warriors, `fx` 30 / 90). Dwarves have 30 HP (`DWARF_HP`); a
  warrior's training and fighting toughen them (`maxHp`: up to `WARRIOR_HP` 50 at the veteran's `fx` 90,
  kept if stood down). *"Make the soldiers tougher rather than all dwarves... they can raise their HP to 50
  through training."* (40 for everyone was tried first.) They mend
  slowly away from a fight, fully in an infirmary cot; a blow also leaves them hurt. A dwarf killed is gone
  (the dead), and when the elemental that killed them falls, their mourners are avenged (the grudge struck
  out). A fallen elemental leaves 2 rough stone.
- **Only soldiers fight; the Thane's soldiers come first.** *"Make civilians run away, only soldiers fight"*
  and *"when you get up and running but before you encounter enemies, you are given two soldiers, whose job
  it is to train and guard, like a scripted event."* Only drafted dwarves strike back in `fights`. A civilian
  runs from an elemental within `FLEE_R` 7, up to `FLEE_RUN` 24 steps: to floor it can't reach (behind
  worked stone or a door, from `foeDist`) if any, else away from it and towards a fit warrior. A new trade,
  **Soldier** (`TRADES.soldier`, 🛡): `soldiersArrive` brings two from Stonedeep at `SOLDIERS.at` (day 1.5),
  or at once if a hollow sends a tremor or wakes first, so always before the first wanderer (day 2.5), with
  bronze war-hammers, blooded (`fx` 30, so 37 HP), and Durin asks for a barracks and two more beds. Their
  only work is `train` and `guard` (stand two or three tiles from one of the crew, the deepest first, for
  `GUARD_S` 20 s, following them if they move off); they can't be stood down. A save past day 1.5 gets them
  (`migrate` v7). Sim (10 days, 8 seeds): with the soldiers, 0–4 dead (civilians, mostly to a stonewake),
  depth 1–3; with none (`NOARMS=1`) a single shard-wight kills 5–7 of the crew and nobody leaves layer 1.
  `DRAFT=1` drafts two miners as well.
- **Soldiers wait until the hold can feed them.** *"If they arrive before the farm, well and brewery are
  established they'll be a drain; they should only arrive after you have those up."* `soldiersReady` ticks
  off a farm sown (a planted soil tile in a farm), a well sunk and a brewery's still furnished (each
  remembered once done, `S.ready`); the soldiers come when all three are, or at `SOLDIERS.late` (day 7) if
  you never manage it, or at once if something wakes in a hollow (an emergency; a tremor alone no longer
  calls them). Wanderers rise only `WANDER.first` (a day) after the soldiers come (`S.soldiersT`), so the
  soldiers always come first. The Quota tab lists the three until they arrive; Durin says so at the start.
  `migrate` v8. In the sim's scripted plan a hollow wakes on days 1.2–2.8 and brings them early, since it digs
  without minding tremors; the plan only has all three by day 8 on one seed of six.
- **Warriors:** tap a dwarf and ⚔ Draft them (`draft`). A warrior keeps their trade but first arms
  themselves from the stock (`arm`), goes after any elemental within 15 tiles on their layer (`hunt`,
  `WAR_R`), falls back below 40% health (`FIGHT.retreat`), and trains at the barracks' racks when idle
  (`train`, +4 fighting experience). Everyone else runs from an elemental within 5 tiles (`flee`).
- **Gear** (`GEAR`, forged at the anvil while a warrior lacks it, `gearWanted`): bronze war-hammer (2 bronze),
  iron war-hammer (2 iron, a coal), iron mail (3 iron, a coal: takes 40% less).
- **Tuning** (10 days, the sim drafting two miners on day 1, `NOARMS=1` for none): with warriors, one death
  in six seeds and seed 7 reaches layer 3; without, seed 7 stays on layer 1 and seed 1 loses two. First try
  (dwarves 30 HP, wights hitting 4, civilians hitting as hard as warriors, wanderers every 1.4 days) killed
  warriors faster than civilians and stalled the digging.
- **On screen:** elementals as craggy lumps of stone with glowing eyes (shut while asleep), half sunk when in
  the rock, a strength bar once hurt; tap one for its panel. Tremor rings. A dwarf's panel has a health bar,
  their warrior line and the Draft / Stand down button; the crew list marks warriors ⚔ and low health ❤.
  Stock shows hammers and mail once there are some.
- **Step 4** (binding, leading fights) is built: see the next section.

## As built (step 4: Durin's binding, leading a fight yourself)

- **Rune-stones:** the mason cuts them at the workshop bench (`RECIPES.rune`: a dressed block, 6 s) once
  the soldiers have come, keeping `RUNES.keep` (2) in stock; from the Glimmerdark down he inlays **silver
  runes** too (`silverrune`: a block and a silver, keeps 1), which the crystal wight and ember-wake need
  (`BIND.silver`). Runes come first on his list (at first they came after building and cutting blocks,
  which never ran out, so the sim made none). Stock icons Ψ and ✸ (Arcana glyphs, no emoji risk).
- **Durin** now has health (`DURIN.hp` 60, mends like the crew) and fights: elementals hunt him like a
  dwarf, and when he isn't chanting he answers with his runes (`DURIN.hit` 6). Struck down, he's carried
  up to Stonedeep and back in half a day (`DURIN.rest`, `D.down`), every dwarf takes a grudge for it, and no
  bindings happen meanwhile.
- **Binding** (`bind`, `bindWhy`, `durinStep`): select Durin and tap an awake elemental, or its 🪨 Have
  Durin bind it button. He goes towards it but keeps `BIND.standOff` (3.5 tiles) off until it's worn below
  half (`BIND.at`, a gold notch on its strength bar), then closes in, sets the rune and chants:
  `BIND.s` seconds by kind (wight 6, crystal 10, stonewake 12, ember 14), ×0.6 where no raw rock touches it
  (`boxedIn`); in a raw tunnel it may slip into the stone (`BIND.slip` 4% a second), breaking the chant.
  While Durin's set on it and it's worn down, **the warriors hold it rather than strike** (`spared`): the
  first test had two soldiers kill a wight in two blows, long before Durin got there. While he chants it
  can't move (`heldBy`), and it strikes at him unless a warrior stands over it; 10 or more on him
  (`BIND.breakAt`) tears it free, **enraged** for a quarter day (×1.5, red eyes). Killed by accident, the
  chance is gone. The rune is spent when the chant starts. A glyph ring fills round Durin as he chants;
  Call off the binding on his panel.
- **Stone-servants** (`boundNow`, `servantsStep`, `SERVANT`): a bound elemental glows gold and serves for
  two days, swimming through the rock to the nearest marked tile (beside dug floor first) and digging it
  out every 3 s (2 s dug 24 tiles in two minutes: too much), then sinks back at peace. Every dwarf strikes
  out a grudge for pride, and its victims' kin count it as justice. `S.bound` counts them.
- **Leading a fight yourself** (`askLead`, `leadSetup`, `resolvePending`; `leadPrompt` / `leadFight` in
  `js/mine.js`): when a hollow wakes, or an elemental walks into a room that wants doors (living space, not
  a workshop; once per elemental, `f.breached`), the Delve stops (`S.pending`; `tick` does nothing) and
  asks: ⚔ Lead it yourself, Let it play out, or Don't ask again (`S.handFights`). Only on screen
  (`S.canLead`), so the sim never pauses. The duel goes through `startExploreBattle` like the forest's:
  your wizard (picked in the prompt from the roster, remembered in `localStorage` `wd-mine-wiz`; its HP
  carries in `S.wiz` and mends over a day, `LEAD.mend`), Durin as an ally wizard seat (left out if you play
  him, and he binds from your seat), a warrior if there's a seat, against the two strongest elementals
  (`LEAD.foes`; the rest stay on the map). New fighters (`fighters.json`, `explore:true`, `trait:'echo'`
  so Air tears them apart): `mine_wight` 26 / 4, `mine_stonewake` 58 / 8, `mine_crystal` 46 / 7,
  `mine_ember` 54 / 9 (a Fire echo), and `mine_warrior` 40 / 6 (Shield Wall, a dwarf's height). Their HP in
  the duel is their share left on the map. **Durin binds in the duel too** (`bind` option of
  `startExploreBattle`, `exploreBind` in `js/duel/modes/explore_battle.js` at the top of `eliminateSeats`): while he stands on
  your side, an Echo foe at half its HP or less is bound, one a round, a rune each (silver for
  `mine_crystal` / `mine_ember`), "✨ Bound by Durin!"; the result's `info.bound`, `foeHp` and
  `runesUsed` come back, and `resolvePending` binds those on the map, sets the rest's strength, spends the
  runes and gives Durin and the warrior the wounds they took. A win settles a grudge for everyone; a loss
  leaves your wizard at a quarter and the elementals loose. **Art (the user's):** the four elementals, the
  Mountain's Heart and the dwarf warrior (`sprites/fighters/source/mine_*.png`, cut by
  `python3 tools/cut_fighters.py` into `sprites/mine/<key>.png`, faces `portraits/small/<key>.jpg` from its
  `FACES`; their falling grit, crystal flecks and molten drips are kept, `SPECK_FOR`), and the backdrop
  `backgrounds/mine.jpg` (lantern-lit gallery, pillars, winch and ore cart; `arena:'mine'` in `leadFight`
  and the six fighters).
- **Sim** (10 days; Durin binds whatever's awake and within reach, `NOBIND=1` for none): binding on 6 of
  8 seeds (up to 3 a run); seed 7 lost no one with binding and two without, seed 4 one bound and the same
  result. Seeds 1 and 2 never make a rune: the scripted plan starves there (no food or ale, one block).
- **Next (step 5):** migrants and replacements for the dead, renown, caravans, the Assay.

## As built (step 5, part 1: applications and renown)

*"Let's do newcomers."* Then: *"I seemed to be able to do everything with just 6 dwarfs on level 1. What do you
need the newcomers for?"* Four options were put to the user; they chose **trades only newcomers bring** and
**you choose who comes**, with a rule: *"dwarfs should have to apply to live there, they shouldn't be able to
just turn up unexpectedly."* (A first version had parties simply arrive every two days; it was replaced.)
- **Renown** (`renown`, live, so it falls as well as rises): the best layer's Mason's Eye × 0.12, 3 a
  named pattern, 1 a room star past the first (16 at most), 6 a layer opened, 3 an elemental bound, 1 an
  elemental slain (12 at most), 1 for every six walls engraved (14 at most), −4 for each of the crew lost
  (`RENOWN_W`). Each of `RENOWN_TIERS` (12, 28, 48, 72) it passes draws one more applicant a letter.
- **Letters from Stonedeep** (`letterStep`, `LETTERS`): every two days from day 3. A letter brings kin of
  the dead (a day after they fell, two a letter at most, the dead's surname and a line about them,
  `KIN_LINES` / `KIN` by sex; `S.owed` from `killDwarf`), then one applicant a renown tier (the trade the
  Delve most needs first, `neededTrade`, then a spread from `ORDINARY`), then one **specialist** whose
  trade is open (`SPECIAL`, `specialWhy`). Each has a name, a trade and a line (`PITCH`). The Letters tab
  (a red badge with the count) has ✓ Take them on and Turn away for each (`acceptApp` / `declineApp`).
  Unanswered applicants find work elsewhere when the next letter comes (kin ask again). Taken on, they walk
  up in a quarter day (`S.coming`, `LETTERS.road`), waiting at Stonedeep while an elemental is near the gate
  or one that has killed is loose (`roadUnsafe`), and bring 4 food and 3 ale. At most 20 dwarves.
- **Trades that only come by application** (`SPECIAL`): **soldiers** (renown 12, up to 4 in all, armed
  but green); a **bonesetter** (renown 12 and an infirmary; `tend`: keeps to the infirmary, where the hurt
  mend twice as fast, `tended`); a **runesmith** (renown 20 and the Glimmerdark open; works a new
  **Runesmith's hall**, `ROOMS.runehall` with a rune anvil: silver runes moved to him from the mason, and
  the **Air-runed war-hammer**, `RECIPES.airhammer`: 2 iron, a galestone and a silver, `GEAR.airhammer`
  hit 18, rank 3); **engravers** (renown 28, up to 2; `engrave`: carve smoothed walls bordering a room,
  `t.en`, `ENGRAVE_S` 25 s, drawn as a gold-lit Arcana glyph panel; `S.engraved` feeds renown). The Letters
  tab lists each specialist and what it still needs.
- `migrate` v10: no one's on the road, the next letter in half a day, the dead so far owed.
- **Sim** (12 days, 8 seeds; the sim takes on every specialist and kin and others while the crew is under
  16, `NOAPPS=1` none): crews of 16–19 on seven seeds (7–9 arrivals: 4 soldiers, a bonesetter, a runesmith
  on the two seeds that reach the Glimmerdark, engravers where renown passed 28), renown 23–63. Seed 5's
  early stonewakes still kill 13 (no player leading fights). Without applications seed 7 ends with 8
  dwarves and two dead, against 17 and none.

## As built (step 5, part 2: caravans and the Thane's Assay)

*"Continue."* The design doc's caravans came from "Varg's Delve"; the Varg are the Moriquende's wolfmen
now, so the traders come from **Anvilmoot**.
- **Caravans** (`caravanStep`, `CARAVAN`): a trader's cart every three days from day 4, at the gate for half a
  day (`S.caravan`; it waits while the road in isn't safe, `roadUnsafe`). On the Letters tab (the tab glows
  gold while one's here): sell one of anything in the stock at its worth (`VALUE`: ores 1–2, bronze 3,
  silver and galestone 4, gems and gold 6, heartsilver 10, a pick 5, hammers 7–18, mail 10, food and ale
  1), buy from `SELLS` (food, ale, coal, copper, tin, iron, picks, bronze hammers) at twice their worth, on
  a running account with Stonedeep (`S.credit`, kept between caravans; `trade`, `tradeList`). Bought goods
  go straight into the stock and don't count toward a quota.
- **The Thane's Assay** (`assay`, `ASSAY`): when a layer's stair is finished, 1–3 stars each for **ore**
  (the least of the quota's kinds carried, 1× / 1.5× / 2×), **the Mason's Eye** (under 45 / 45 / 70),
  **the crew** (none lost and under 1 grudge each: 3; at most one lost and under 2: 2) and **the stone** (no
  cave-ins and no elementals left loose: 3; one cave-in: 2), counted since the last Assay (`S.mark`). Each
  star is a point of renown; 6+ stars bring two rune-stones, 9+ an iron war-hammer and a cask of ale, 12 iron
  mail, a silver rune and a feast; Durin gives his verdict in four grades. It opens as a scroll over the map
  (`showAssay`) and the Quota tab keeps every one (`assaysHtml`). `migrate` v11: layers already opened go
  unassayed.
- **Sim** (12 days; it sells gems, gold, silver and copper / tin past 12, and buys food and ale when short):
  8–12 stars a layer (seed 3: 12 on the Topstone), 21–42 worth traded. Seed 4 now loses 10 to stonewakes
  (the sim never leads fights or drafts more), which costs it most of its renown.
- **Next:** the story (step 6): Torvi's letter, the hold on the world map, the Heart, one HP pool with Explore.

## As built (step 6: the Mountain's Heart, the endings, and the way in from Explore)

*"Let's do it."*
- **The Mountain's Heart** (`FOES.heart`, `HEART`, `placeHeart`): the Heartstone gets a deep spot too
  (`placeDeep` for every layer; other hollows keep clear of it and its ring), and it's the Heart's 3 × 3
  hollow, with the Heart asleep in the middle (`S.heart`, a chamber with `heart:true`; `f.home`: it never
  strays more than `HEART.roam` (4) from home and goes back when no one's near). 260 strength, hits 10, slow.
  Durin's prospecting says where it sleeps ("slow, like a drum under the floor"). Name "Mountain's Heart"
  with `proper:true`, so messages say "the Mountain's Heart" (`theName`, `aName`), never "a".
- **Its ring** (`heartRing`: the 16 tiles two from its middle; `heartState`: worked, engraved, doors, raw,
  open) is the puzzle: dig a passage round it (digging into the ring wakes it, a tremor warns you) and work
  it from outside. The Quota tab's Heart panel counts it, and the ring is drawn on the map in gold (dashed
  until engraved or a door, `drawRingMark`). Engravers carve ring walls as well as room walls.
- **Three ends** (`endDelve`):
  - **Seal it away** (`sealHeart`): all 16 worked stone (smoothed or built), no door. It sleeps on; no
    heartsilver.
  - **Bind it**: all ring walls engraved, at most `HEART.doors` (2) doors in it for the warriors (doors stop
    elementals, so it can't come out; the warriors go after it anyway, `danger` lets a homed foe count with
    no path); 🫀 Rouse the Heart (`rouseHeart`, a confirm first), wear it below half, and Durin binds it
    with `HEART.runes` (2) silver runes over 24 s (×0.6 inside worked stone). Durin waits outside its reach
    till then (`HEART.roam` + 1.5). Bound, every elemental in the mountain goes to sleep. The best end.
  - **Slay it**: it leaves `HEART.silver` (3) heartsilver.
  A first test had the Heart hit 14 and the chant take 30 s: two veteran soldiers in mail fell back hurt in
  seconds and it beat Durin down mid-chant. At 10 and 24 s three veterans held it and he bound it.
- **The endings** (`ENDINGS`): the last layer is assayed when the Heart's done, and the Delve is named by
  every Assay's stars plus the Heart (`HEART.bonus`: bound 12, slain 6, sealed 0): **a Hole in the Hill**,
  **a Fair Working** (24), **a Hold of Renown** (42), **a Wonder of the Anvilfells** (58). A scroll says so
  (`showEnding`) with Durin's word; the Delve stays open to dig on. `S.ending`. In a duel the Heart is
  `mine_heart` (150 / 11, the Earth Echo art at 1.6 for now); Durin can bind it there only inside an
  engraved ring (`startExploreBattle`'s `bind.never` / `bind.cost`).
- **The way in from Explore:** after Finals, **Torvi Anvilson** in Hollowmere's market has ★ Ask about the
  holds (`durinLetter` in `js/explore_folk.js`, `quests.mine.asked`): Durin's letter puts **Copperhythe**
  (an inn stop, a copper town) and **Stonedeep** (`kind:'hold'`, drawn as a door in the mountain's flank)
  on the world map, up the Ore Road from Hollowmere. Stonedeep has no walkable map yet (no gatehouse art):
  arriving keeps the world map open like an inn, with ⛏ Go down into the Delve and 🛏 Sleep in the
  guest-hall. The Delve opens with your own wizard (`openMine` in `js/explore/world/minigames.js` → `Mine.open({explore})`,
  `ctx` in `js/mine.js`): its save is `quests.mine.S`, its duels are fought by your wizard from your Explore
  HP and write wounds back (one HP pool; no roster picker), and closing it leaves you at Stonedeep on the map.
  An ending pays once, only when it beats your best (`MINE_PRIZE`: 10 / 30 / 60 / 100 gold, 0–8 earth
  spill), and a Hold of Renown or better brings **Durin** into your companions (`mineEnd`). Torvi then
  knows what the Thane named it.
- Also fixed: the world map's fog drew a canvas that didn't exist yet on its first frame when the fog's key
  was empty (`drawFog` in `js/world_ink.js`).
- `migrate` v12: an older save gets the Heart if the Heartstone's deep spot is still untouched.

## As built (step 7: sound effects; art briefed)

- **21 sound effects**, synthesised from scratch with numpy like the forest's (`python3 tools/sfx/delve_sfx.py [name] [--wav]`, reusing `tools/sfx/forest_sfx.py`'s building blocks, each sound its own fixed random stream) into `audio/sfx/delve/*.mp3` (876 KB in all). Every room is stone, so the reverbs are short and dark (`cave`). Work: `pick`, `dig` (a face gives way and stones tumble), `chisel`, `anvil` (with the quench), `build` (a block set in place). The mountain: `creak` (the roof complains), `cavein`, `tremor`, `roar` (an elemental breaks out), `clash` (a war-hammer on stone hide). The crew: `toll` (a death, one low bell twice), `letter` (a messenger knocking three times at the gate door, three identical evenly spaced knocks, as the user asked, then the seal snaps and the paper unfolds; it was a gate bell, which the user said sounded like a modern electric doorbell), `arrive` (a two-note dwarf horn), `caravan` (iron tyres, harness bells, a horn), `coins`. Durin: `chant` (a sung drone on D in fifths, runes ringing), `bound` (a stone gong and every rune at once), `heart` (three staff blows, then a slow huge heartbeat). Milestones: `pattern` (a rising chime), `stair` (a horn call down the shaft, answered from below), `assay` (horns in the forge rhythm 3+3+2, then a held D major chord).
- **How they play:** the engine queues them (`sound(S, name, tile)` → `S.snd`, capped at 24) where things happen: `dig`, `build` (walls, pillars, doors, wells), a roof span starting to crack (15% of new cracks, so a long gallery doesn't groan at every tile), `caveIn`, tremors (hollows and wanderers), a hollow waking or an elemental breaking into the quarters, a warrior's blow, Durin's chant beginning and a binding (`boundNow`), a death (`killDwarf`), each letter, arrivals and the Thane's soldiers, a caravan, a stair finished, a pattern named, the Heart roused. `drainSfx` in `js/mine.js` plays each frame's queue: a sound at a tile only if it's on the layer you're looking at, news (a tile of null) wherever you are. `MINE_SFX` gives each a volume and a least gap between two (picks 260 ms, a cave-in 1.5 s, a creak 6 s); picks, digs and clashes vary their pitch a little. Picks, the mason's chisel and the forge are ambience (`ambience`): from what the crew on this layer are doing (their `act`), more hands more often, held back at ×3 speed. The screen plays `coins` on a trade, `assay` with the Assay's scroll (after the stair's horn) and the ending. 🔊 in the top bar turns them off (`wd-mine-sfx`); `S.snd` is cleared on opening and after a led fight, so nothing stale plays.
- **Music in a led fight:** the Delve's music stops for the battle (which has its own) and comes back after.
- Checked by spectrogram and loudness, not by ear (as the forest's were): listen before trusting a change.
- **Art:** only briefs at this step; the battle figures, backdrop, tiles, furniture and crew have all arrived since (prompts in `docs/art-prompts-archive.md`). Stonedeep's gatehouse as a walkable map is still wanted (`docs/art-prompts/anvilmoot.md`).

## As built (timber, floods and magma, the relief party)

The user's rule for disasters: dwarves can die, but nothing may ruin a Delve beyond recovery, and the way back must
be easy to work out (they asked how a 9-year-old would build a sump or a floodgate). So: a door is the floodgate, a
drain is the sump, Durin says what to do and a button does it for you.

- **Timbercaps** (`TIMBER`): a woody mushroom the farmer grows in a **Timbercap grove** (`ROOMS.grove`) on damp
  floor, not soil, so it never competes with food (the user worried it would; soil was 9–21 tiles on the Topstone,
  5–17 on the Ironroots, none deeper, and damp is about 21–30 tiles a layer in four patches). Slower than deepcaps
  (×1.6) but as quick within 3 tiles of a well (`nearWell`, `t.wn`), so wells and groves go together; a well can
  still be sunk on a grove tile. A harvest is 2 capwood (`CROP_ITEM`, `growTile`). A flood leaves floor damp, so a
  disaster turns into timber ground.
- **The carpenter's shop** (`ROOMS.carpentry`, its `sawbench` knocked together from capwood): **anyone** with a
  spare moment saws capwood into planks (`RECIPES.saw`, `planksWanted`) and makes buckets (`RECIPES.bucket`): the
  timber work is `CARPENTRY` (`buildwood`, `constructwood`, `saw`, `bucket`) at the end of every trade's list, so
  it takes load off the mason. Planks make **wooden doors** (`BUILDS.wooddoor`, `t.wd`), **props** and **wooden
  furniture**: tap a room, 🪵 Furnish in wood (`woodRoom`, `r.wood`, `t.fw`; `matOf` gives plank): quick, but a
  room with wooden furniture tops out at 2 stars (`roomStars`). Only beds, tables, kegs, cots and racks can be
  wood (`WOOD_FURN`, `canWood`; the user spotted a wooden anvil): forge, runesmith's hall, kitchen, brewery and
  Wall of Remembrance are always stone, and an older save's wooden ones turn to stone on loading (`stoneOnly`). An ember-wake burns a wooden door at once and other
  elementals smash through one in `TIMBER.bash` (15 s) (`foePass` lets them path through, `f.bash`); stone doors
  hold. The smith burns capwood into charcoal (coal) when there's none (`RECIPES.charcoal`), and every new pick takes
  a capwood haft (`RECIPES.forge`). The wagon brings 6 capwood and 2 planks; the caravan sells both. "Wood is fast,
  stone is strong."
- **Props** (`BUILDS.prop`, `PROP`): a plank wedged under a cracking roof holds it like a pillar for 3 days
  (`t.pr` is when it gives; `roofDist` counts it as support), doesn't block the way and isn't worked stone; it
  groans half a day before (`t.prw`, one warning a check) and gives way (one message for all that go together).
  Miners, farmers, brewers, the smith and the keeper put props up before their other timber work (`prop` in their
  lists). Durin's tip when a roof first cracks (`S.crackTipT`, not more than every half day).
- **Pockets** (`POCKETS`, `placePockets`, `S.pockets`, `t.pk`): water on the Ironroots and Glimmerdark (2 each),
  magma on the Emberdeep (2) and Heartstone (1), 3 × 3-ish, in untouched rock clear of the deep spot, the Heart's
  ring and the hollows. Dug within `POCKET.warn` (2) Durin hears it and it shimmers on the map (`pocketNews`,
  `p.near`; blue or red ripples in the dark, `drawPocket`); dug beside, it breaks in (`breach`) with a sound
  (`flood` / `magma`), a log line and **Durin's alert** (`S.alert`).
- **Water** (`FLOOD`): the pocket pours `vol` 45 over 40 s; water (`t.wa`, a depth) flows between floor tiles
  (`waterStep`, every half second, only while there's water: `S.wet` lists the wet tiles), stopped by walls and
  any door, and no shallower than `still` (0.45) spreads further, so a flood stops at a limit (about 35 tiles in a
  test). Drains (`BUILDS.drain`, `t.dn`, a block, the mason) and the gate take it away; every idle dwarf bails
  (`bail` job, `FLOOD.bail`, two at once per bucket in the stock, double with a bucket) and it slowly dries
  (`dry`); what dries leaves the floor damp. Wading is slow (`wade` ×0.55) and a flood drowns the crops it covers.
  Nobody drowns.
- **Magma** (`LAVA`): the pocket stays molten for good (`t.lv = -1`); it spreads one tile every `creep` (12 s) up
  to `reach` (10), onto floor (never through walls or stone doors, `lavaFront`), burning wooden doors, props,
  wooden furniture, crops and items that aren't stone or ore (`lavaOnto`); nobody is caught: a dwarf on a tile it
  reaches is moved aside and scorched (hurt). Spilt magma sets into **obsidian** rock after `cool` (a day; ore
  `ob`, worth 3 to the caravan). A forge within `forgeR` (4) of molten rock needs no coal (`hotForge`, `takesOf`).
  Dwarves can't walk on it (`distMap`, `walk`).
- **Durin's alert** (`durinAdvice`, `chokeRing`, `durinSays`; the banner `#mn-alert`, `renderAlert` in
  `js/mine.js`): what to do in his words, the spots glowing gold on the map, **⛏ Do what Durin says** (marks a
  drain where water breaks in and **doors**, never walls, so nobody is shut in, across the narrowest ring of floor
  up to `CHOKE.far` (4) tiles ahead of the edge, at most `CHOKE.max` (5) tiles wide: further off when it's as
  narrow, so there's time to build; refreshed as magma spreads) and **👁 Show me**. It clears when the water's
  gone or the magma can't spread (`alertStep`); set right without asking, it's `SELF_FIX` (2) renown
  (`S.selfFix`).
- **The relief party** (`RELIEF`, `relief` in `letterStep`): when the crew (soldiers aside, counting those on the
  road) is below 4, or food or ale has run out, the next letter brings 20 food, 15 ale and up to 3 dwarves of the
  trades most needed, free (not more often than every 3 days, `S.reliefs`). So nothing can leave a Delve stuck.
- Also: a third loam pocket on the Topstone (so no map starts as short of soil), a second farmer asks to join once
  the crew is 12 (`neededTrade`), and the Runesmith's hall got its icon. `migrate` v13 adds pockets to rock nobody
  has seen, and 6 capwood and 4 planks. The sim (`tools/mine_sim.js`) makes a carpenter's shop and groves, props
  cracking roofs and does what Durin says; it prints props, floods and reliefs. Tests: a water breach in a corridor
  spread to about 35 tiles and drained with Durin's drain, leaving 36 damp tiles; a magma breach crept 10 tiles,
  Durin's door was 4 tiles ahead of the edge, the spill set to obsidian and the pocket stayed molten; five props held
  a 9 × 11 hall's 15 cracked tiles for 3 days, warned once, then gave way together.

## As built (the test sim fixed; wells first; Durin's rally)

`tools/mine_sim.js` never sank a well, on any seed. Four causes, three of them the sim's and one the game's:
- **The sim picked unreachable damp floor:** a sleeping hollow's floor is damp sometimes, and the sim took the
  first damp floor tile anywhere, so it believed it had a well spot and never dug out a real damp patch. Now only
  seen, reachable floor (`distMap` from the gate, not `vd`). It also digs an L-shaped passage to the nearest damp
  patch early on day 1, as a player who has seen the blue shimmer would, follows loam until there's a farm, and
  only makes groves once there's a well.
- **The mason built furniture before the well:** his list had furniture (`build`) before anything marked
  (`construct`), and of what's marked he took the nearest, so the well, far off by the damp patch, waited behind
  every bed, table and door. That's the game's, not the sim's: now `urgent` comes first in his list, a well or a
  drain (`BUILD_FIRST`) before any furniture, as the brewery waits on one and a flood on the other.
- **The deep spot under the plan:** on some maps the Topstone's deep spot falls inside the planned workshop, the
  stair gets cut there and the workshop can never be laid out, so there are no blocks at all. The sim now digs any
  planned room the stair took fresh off the gallery further east (`elsewhere`).
- **Downed tools for good (a soft-lock in the game):** with no workshop, no blocks, so no beds; the crew slept on
  the floor, piled up grudges and downed tools, miners included, so nothing was ever dug again. Against the rule
  that no Delve may be lost beyond recovery. Now **Durin's rally** (`RALLY`, `rallyCheck`): when half the crew
  (soldiers aside) have downed tools, once a day he talks them round: everyone strikes out their two oldest
  grudges and works through the rest for half a day (`d.rallied`), and he names the crew's commonest grudge so you
  know what to fix. The sim prints `rallies`.

Last run (10 days, seeds 1–12): every seed sinks its well and is ready for the soldiers (farm, well, brewery) on
day 3–7 (it was never, on all but one); rallies 0–2 a run. Seeds 10 and 12 still lose miners to stonewakes: the
sim never leads a fight.

## As built (the screen made simpler; the Delvepedia)

The user, on a phone: the Room menu's top row and the room card's buttons were off the screen with no way to scroll,
and a new Delve opened with a wall of text. Now the screen shows only what's needed, and the rest is looked up.
- **The Delvepedia** (`js/mine_pedia.js`, `DelvePedia.pages(M)`; shown by `openPedia(id)` in `js/mine.js`): 📖 in the
  top bar. Chapters, a search box and one short page a subject, with See also links; the stores (live counts) and the
  named patterns (the old Delve-book) are chapters filled in by `js/mine.js`. `info('<page>')` puts an ⓘ anywhere that
  opens its page (`data-pedia`). A new Delve opens with three lines (`welcome`).
- **Top bar:** day and time, speed, 📖, ☰ (music, sounds, a new Delve), ✕, and five stocks (`STOCK_TOP`; food and ale
  turn red below one a dwarf). A tap on the stock opens the whole of it, with names.
- **Phones:** the tabs are a bar along the bottom and their panel is shut until one is tapped (again to shut it). A card
  replaces the panel and scrolls inside itself. After a tap the map moves to keep what was tapped in sight.
- **Menus** never outgrow the map (`placeOverBar`; past that they scroll). Rooms are in three groups (`ROOM_GROUPS`);
  the Runesmith's hall and Wall of Remembrance wait until they're some use (`roomReady`).
- **Cards** list what a room lacks as a checklist. The Mason's Eye overlay is turned on from the Eye tab.
- **Fixed:** the Wood door, Prop and Drain tools marked nothing (the screen named them wrongly to the engine). The side
  panel was redrawn every frame, which could swallow a tap: now every `SIDE_MS`, and never under a finger.
- Check: `node tools/qa/mine_ui.js [width] [height]`.

## Painted graphics

The Delve is drawn with the walkable Delve's art (the default since the user judged the trial; ☰ → **Graphics**
goes back to the plain canvas drawing; `wd-mine-art`). `js/mine_art.js` (`MineArt`) loads sheets 1, 44, 52, 53, 56 and 57
and is asked first for each thing `js/mine.js` draws (`Art()`): floors (washed with the layer's stone), rock
faces by layer (lighter soft, darker hard), worked and engraved walls, pillars, doors, stairs, furniture,
wells, drains, crops, props, flood water, magma, ore veins and every loose good. Dwarves are the user's crew art, a man and a woman of
each trade (`sprites/mine/crew/`, cut by `tools/cut_mine_crew.py`), on a ring of the trade's colour (soldiers and the drafted are the `warrior` figures, a man and a woman in armour), Durin and the elementals their
battle sprites. Until its pictures have loaded, everything keeps the
canvas drawing; marks and the pockets' shimmer always do. Pieces are scaled once per size and stamped (`stamp`); the
terrain cache runs to `ART_CAP` device px a tile. The goods (sheet 56, `dvItem<Kind>`, named after the engine's item
kinds) and the diggings (sheet 57) are the user's. Squares of ground, water and magma are turned over on every other
tile (`ground`), so their edges always meet; the floors are calmed by the cutter (`CALM`), as the rough one was painted
as boldly as the rock and dug ground didn't read as ground. Magma breathes between its two pictures.

**The flood and magma box** has a ✕ (the user couldn't put it away): it shrinks to a tag under the zoom
buttons (`A.shut`, kept in the save) till it's tapped or something new breaks in.

**Hard and gentle** (the user, on layer 3 with 1,000 capwood and 400 food: "it's not difficult enough"; then "keep the
current setting for junior players"). `S.hard` (`setHard`), set by `hardNow` in `js/mine.js`: a profile under 15 plays
gentle (the numbers as they were), everyone else, guests included, plays hard; ☰ → Difficulty overrides it for that Delve
(`S.hardSet`). On hard:
- **Quotas** are each layer's `stern` (copper 14 + tin 10, iron 16, silver 10 + gems 4, gold 10), and until one is met every
  second piece of its ore goes to the Thane (`addStock`, `S.sent`).
- **The levy** (`LEVY`, `levyStep`, `payLevy`): from the second layer, every 4 days, a quarter of the biggest store (at
  least 10 + 4 a layer) and some ore, sent from the Quota tab within 3 days. Sent +2 renown; missed −3 and no applicants
  in the next letter, and the next one sent makes up for it. Nothing is asked of a hungry hold.
- **Fires** (`FIRE`, a recipe's `cold`): the still and the hearth burn a capwood (or spare coal) a batch; with none the batch
  is 2, not 3. The smith banks up to 4 coal as charcoal while there's capwood to spare.
- **Plenty** (`PLENTY`, `cropFor`): the farmer leaves ground fallow past so much a dwarf.
- **Caravans** buy only `CARAVAN.wants` (12) worth of each thing a visit.
- **More trouble the better it goes** (`threat`: renown's tier, or 0 for two days after a death or with fewer than two fit
  warriors): wanderers come sooner and sometimes in company, and rise on a layer where someone is (they used to pick any
  layer reached, often an empty one, and sink back unseen; gentle still does).
- **Goblin thieves** (`THIEVES`, `goblinStep`): 2 to 5 at the gate about every 2½ days or sooner, to the nearest stockpile and
  out again with about 15 worth of something (never over half of it); each door holds one up for 8 s, they fight only
  warriors, and drop what they took when struck down. Their picture is the forest's goblin.

For everyone: **guard posts** (`post`, `d.post`; 🚩 on a warrior's card or the Crew tab, then a tap on any layer's floor),
**sending a dwarf home** (`sendHome`; never below 7 working dwarves or the Thane's two soldiers), **room for 20 dwarves
and 3 more a stair** (`crewMax`), a full Delve still gets a letter from a trade it has none of (and those come first), a
lost tavern keeper can be replaced, and **no quota asks for more than the mountain holds** (`quotaOf`, `oreLeft`: some
Glimmerdarks had fewer than 3 gems and could never be finished). Tests: `node tools/qa/mine_hard.js`; the sim plays it with
`HARD=1 node tools/mine_sim.js 20 1`.

**Who sleeps where** (the user's request): `bedOf` in `js/mine.js`. A bedroom's or dormitory's card names its sleepers
and the beds free, a dwarf's card their bed (each a tap to the other), the Crew tab says Bedroom, Dorm or No bed for
everyone with a count over the list, and a bedroom's label on the map is its dwarf's name (`shortName`).

**The deep spot and the stair in** (the user's save had one under the other; about a third of Delves did): a layer's
deep spot is now at least `DEEP_GAP` (6) from where the stair lands, so the landing never lies in the ring round the
Mountain's Heart, which could then be neither sealed nor bound. An older save's moves to the nearest whole rock on
loading (`deepApart`, from `migrate`), unless its stair down is already marked, or the Heart is awake.

**The stone door** was painted on the sheet with brown planks (the user spotted it): `stone_leaf` in
`tools/cut_ruins_tileset.py` makes its leaf one slab of the sheet's own stone, with its iron kept and the post's gold
knotwork set into it, for the Delve's screen and the walkable hold alike. The wooden door is as painted.

**Craft rooms, dressed** (the user's: Dwarf Fortress's workshops are one bench in a bare 3 × 3, and look boring): once
its bench is built, a mason's workshop, carpenter's shop, brewery, kitchen, forge or runesmith's hall is filled with
props of its trade round the walls, and chips, sawdust or soot on the floor (`DRESS`, `room` in
`js/delve_dressing.js`, drawn by `js/mine_art.js`; `dressLayer` in `js/mine.js`). Only for show: the engine knows nothing of them. Every way in and the
bench stay joined up on foot, and a tile with a crack, damp, a flood, a well or a build on it is left bare. Don't
use the loose goods' pictures (`dvItem*`) or a second bench as props: they'd read as real ones. The pictures are
copied from Explore's sheets into `sprites/mine/dressing.png` by `python3 tools/pack_mine_dressing.py`. Painted
graphics only. The finished hold you walk has the same props in the same places (`js/delve_map.js`; solid there, and
the room's lantern stands on a free tile). The map zooms in to `CLOSE_TILE` (150 px a tile) on any screen (`maxZoom`).

**Every dwarf their own hair and skin** (`js/crew_looks.js`, `CrewLooks`; the user wanted brown dwarves too, and
no more twins): one of six skins (pale, fair, olive, tan, brown, deep) and seven hair colours, drawn from the
dwarf's name (`lookOf`), so a dwarf looks the same in the Delve, in the walkable hold and in every later visit.
Nothing is saved. `SKIN` and `HAIR` hold the colours and how common each is; `DARK_HAIR` the hair of the two
darkest skins. Which pixels are hair and which skin the user painted by hand on a page made for it, since a
beard and a leather strap are the same brown: the marks are `sprites/mine/source/marks/`, and
`python3 tools/cut_crew_masks.py` grows them into the shading and glints the brush skipped
(`sprites/mine/crew/<trade>_<m|f>_look.png`). Cutting a figure again at another size means painting it again.
Soldiers and the drafted wear the `warrior` figures, in the same hair and skin as before they took up arms.
