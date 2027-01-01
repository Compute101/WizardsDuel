# The World — design

The long-term plan for turning Explore mode into a large world to explore, in the spirit of
Baldur's Gate: countries, cities, towns and villages, with wizards stationed around the world.
You meet them, they start stories, and some join your party. Battles use the existing duel
screen. Nothing here is built yet beyond Hollowmere (see "Explore mode" in `CLAUDE.md`).

Status: **vision and names agreed; steps 1, 3, 4 and 6 built; step 2 has all eight outer rings and all eight inner districts (the centre, the Wound, waits); interiors built; Wrenford, the University town and tutorial, built; the University Year (learning magic): built end to end, awaiting a playthrough.**

## Decisions so far

| Question | Decision |
|---|---|
| Who is the player? | A wizard you create yourself. |
| Party? | Yes: wizards you meet can join you, Baldur's Gate style. |
| Battles | On the existing duel screen (wheel, minigames, picks). Not on the map. |
| Difficulty | Rises toward the centre of the accident city: easy at the edge, very hard near the centre. |
| What the element loot buys | Deferred. |
| Names | Chosen: see "Names" below. |

## The first city: Corvanthe and the Unweaving

**Corvanthe**, a great old university city, where magic went wrong in **the Unweaving**: a magical Chernobyl. Ground zero is **the Wound**. The city is in ruins and saturated with
magical energy. The citizens were turned into elementals, the **Echoes**. They can't die: when one is destroyed it
reforms at ground zero and walks back to where it stood when the accident happened. In the game they
simply respawn after a while; the lore doesn't need to be shown.

A destroyed Echo leaves raw elemental matter behind: **quintessence** officially, **spill** on the street. It's in high demand for potions, magic
items and spells, so warbands (**gleaners**) come into the ruins to hunt Echoes for it ("spilling"), and fight each other
over it.

### Eight sectors, one per element

The duel engine has eight elements in four opposite pairs (`ELEMENTS`, `opposedElem`). The blast
split the city into eight sectors, each steeped in one element, laid out round ground zero like the
spell wheel, so opposites face each other across the centre. Each sector looks different, and its
elementals fight in its element, resist it and take extra from its opposite, which the engine
already handles. Bringing the opposite element's magic into a sector pays.

The sectors (old districts):

| Element | Sector | What it was | Look now |
|---|---|---|---|
| Fire | Cindergate | forges and foundries | scorched, embers, lava cracks |
| Water | the Drowned Quarter | the old harbour | flooded streets |
| Ice | Frostmarket | the great market, frozen mid-trade | iced over, frozen stalls |
| Lightning | Spirewatch | towers and bell-spires | lightning crawling over roofs |
| Earth | the Quarry Ward | stonemasons and mines | heaved ground, rock spires |
| Air | the Heights | the wealthy hill houses | houses and rubble floating loose |
| Arcane | the Collegium | the university, where it began | arcane-lit, warped |
| Dark | Gloamside | temples and catacombs | shadow-choked |

Each sector is a dense city map: streets, terraces of houses, alleys, squares, plus the places a
real city has (market, guildhall, temple, baths, gaol, warehouses), abandoned and part ruined.

### Difficulty rings

Each sector runs from the city wall in to ground zero. Its outer streets are fairly easy, the
middle rings harder, and the streets round ground zero very hard. Elementals scale by ring, reusing
Survival's levels (`SURVIVAL_LEVELS`: recruit, veteran, elite, champion, plus whatever is needed
beyond). A fresh wizard can clear the edges and has to grow before pushing in.

### Elementals

- New fighter types (`fighters.json`, like the Survival soldier and archer), eight kinds, one per
  element, weak and strong versions.
- Seen roaming on the map; walking into one starts a battle on the duel screen.
- Its spot refills after a while (respawn timer per spawn point).
- Each one drops that element's matter.

### Warbands

Rival crews scavenging the city: groups of fighters (the Survival soldiers and archers are a start),
sometimes with a hired wizard. They patrol, fight elementals and fight you. Later: they can be
talked to, traded with or hired.

## The player and the party

### Create your own wizard

A created wizard is just another `characters.json` entry, built from your choices.

- **Look:** a set of base figures in the house style (young / old, builds, faces, human / elf /
  dwarf), recoloured robes and trim (the recolour tool in `tools/cut_ruins_tileset.py` already does
  roof colours this way), a matching portrait, a name. Figures assembled from separate hats, robes
  and staffs were ruled out: generated art rarely lines up layer to layer.
- **Magic:** a starting element (with a matching banned element, the engine's usual balancing
  lever) and three signature spells (one Damage, one Protection, one Dispel) from a pool built from
  the existing ones, so they come pre-balanced. More are learned along the way.
- **Growth:** starts weaker than the roster wizards and levels up.

### Party

The roster wizards become people in the world, stationed in its places. Talk to them to start
their stories; some join you. Their data already holds personality (`aiStyle`) and rivals
(`rivals`): rivals in the same party bicker, or refuse to travel together.

**Engine limit:** battles hold up to four seats today (3–4 wizard games, Survival). A party of
three against three elementals needs six, so the battle screen and seat code must grow. Companions
in battle: you pick for each, or set one to AI.

## Build order

1. **Maps as data, and travel.** *Done.* Maps are files (`maps/`, built by `tools/build_maps.js`
   from `tools/mapgen/`), with exits to other maps or the world map (`maps/world.json`).
   Hollowmere is the last town outside Corvanthe; the Corvanthe Road leads from it to the city's
   barred gate. See "Explore mode" in `CLAUDE.md`.
2. **City-block generator** for the sectors: streets, blocks filled with terraces (fronts, backs and
   sides of houses face the right way), squares, then hand-placed landmarks. *Started:*
   `tools/mapgen/city.js` and Cindergate's outer ring (`tools/mapgen/cindergate.js`), built from
   burnt recolours of the existing art. *All eight outer rings done* (`tools/mapgen/sector.js`), joined in a
   ring along Wallside in the wheel's order, each from recolours of the existing art plus its own
   weather. Next: the inner rings beyond each sector's north barrier, and sector-specific art
   (ice spires, floating rubble, rock spires, drowned streets) where recolours fall short. *Done:*
   each sector now has its own pieces from four sheets (`tools/mapgen/own.js`). *Done:* the eight inner
   districts (`tools/mapgen/inner.js`), joined by the Inner Circuit, from sheets 14–23. Next: the Wound itself (its sheet is cut).
3. **Elementals on the map:** roaming, battle on contact, loot, respawn. *Done for Cindergate* (see
   "Echoes" in `CLAUDE.md`); balancing the Echo numbers against created wizards waits for step 7.
4. **Inventory and save game**, per profile. *Done:* one Explore save per profile (Guest too), the satchel (pack, companions, journal with lore to reread), Start over, and a Corvanthe section on the profile page. What quintessence buys is still deferred.
5. **Characters, dialogue and quests:** wizards in places, conversations, quest state.
6. **Warbands.** *Done:* 17 named crews (`js/explore_bands.js`) walk the streets, hunt Echoes for spill, take tolls or attack, and can be robbed or rob you; the halberdier joins the soldiers and archers. Talking, trading and hiring them waits for step 5.
7. **Character creation and the party** (needs the 6-seat battle work) can start any time after 1. *Started:* the look (see "Character creation" below); the magic (a starting element's spells, the barred opposite, growth) and the party come next.

8. **The Moriquende (after Wrenford):** a hex-map strategy year in the forest west of Wrenford, where you meet Sylvara: limited watch, goblins, Varg (wolfmen) and incoming orcs kept in check against each other, while Sylvara tends four ancient trees. *Step 1 built* (the strategy layer on its own screen): `docs/forest-design.md`.

1 and 3 are the backbone.

## The wider world (sketch, not built)

The user's outline (November 2026), so the world feels like you could go anywhere. Everything built so
far (Wrenford, the Moriquende, Hollowmere, Corvanthe) is one region, **the Vale of the Hollow**, on a
home **island**. Names with "?" are placeholders. A tappable sketch was published as an artifact
("The Known World Sketch"); its source is `docs/world-map.html` (open it in a browser; edit that file and
republish it to change the map). **It stays a design map for now:** the game keeps its own world map of the
Vale (`maps/world.json`); the Remnant Library's wall charts are rendered from it (`tools/render_lore_maps.js`) and its Geography shelf has a book per region, so re-render the charts and check the books after changing it; later this chart could become the top level (long roads, sea voyages and
airships between regions), each region with its own walking map at today's scale.

**Decided:** the home island is **Albra** (the user's choice, November 2026). Home is an island, across **the Narrows** from the Mainland (a ferry from Ferryhythe?
lands in Stillmark). The Hollow was reversed (see "The Hollow"). The snakemen are **the Sythrae**,
Gnash's hyena people **the Hrakka**.

**Scale and geography (the second sketch):** the home isle is half its first size and the Mainland
about twice, roughly Britain beside Europe, so most of the world is the Mainland. Drawn by real
geography: rivers rise in high ground (the Anvilfells, the Greatspine, the Sunwall?, the isle's
western uplands), join into trees and end in estuaries or deltas; the Greatspine is the Mainland's
watershed (north to the Narrows, the Wolf Sea and the inland **Salt Sea?**, south to the Middle Sea),
crossed by two passes (the Deepgate on the western one); capitals sit on rivers, harbours and passes,
and roads follow valleys and coasts; the west is wet and wooded, the north-east dry steppe, the Middle
Sea coast scrub and olives, the Southlands' desert in the rain shadow of **the Sunwall?** (its Atlas).
New on it: **Westholm?** (an island west of the home isle, its Ireland), **the Westmarch** (the
Mainland's rainy west coast; `docs/westmarch-design.md`), **the Free Ports?** (a peninsula into the Middle Sea, open), three
peninsulas (Hierarchy, Free Ports, Wyrmreach), lakes at the Greatspine's feet, and a Nile-like river
with a delta in the Southlands. Rivers named so far: the Hale? (Stillmark), the Brass? (the
Dominion), the Holy River? (the Hierarchy), the Mourne? (the Gravemarches).

**Third sketch: coastline, the Inner Sea, towns and a day's travel.** Zoomed out so the Mainland
sits in open sea, with a varied coast: a north-western peninsula (Wavecrest?) and gulf (Gulfhaven?),
a western bay (Baymouth?), the Gravemarches as a great south-western block, the Hierarchy's long
peninsula, the Free Ports' peninsula, Wyrmreach's, an Eastern Ocean coast (Dawnport?), and **the Inner
Sea?** in the south: a sea reached from the Middle Sea only through a narrow channel, like the Black Sea
and the Bosporus, with the Free Ports' twin cities **Narrowgate?** and **Eastgate?** on either bank.
Borders wander and neighbours share them.
- **Travel rule:** a day by cart is about thirty miles. On the sketch Wrenford to Corvanthe is three
  days. Every road has a named town or an unnamed inn or hamlet at least every day's ride (283 stops
  in all; the longest leg is 1.08 days), and ferries link Ferryhythe to Halemouth, Narrowgate to
  Eastgate, Bleakhaven to Straitwatch and the Hierarchy's delta to the Southlands'.
- **83 named places**, each where towns really grow (a ford, a bridge, a harbour, where rivers meet, a
  lakeshore, a pass or the foot of one, canal locks, an oasis, a border fort, a market crossroads);
  every name with a "?" is a placeholder. Tapping one on the sketch shows why it's there and the days
  to its neighbours. The main roads: Halemouth up the Hale to Lakemere, over **the Deepgate**, down to
  Lumen and the delta; Hale east to Varrow, the Tuskholds and Dawnport; Varrow over **Highwatch** (only a dangerous trail) to
  Brassgate, its canal (Lockford) and Sunquay; the Inner Sea's shores to Narrowgate; Lumen west through
  Velumbra to Barrowcourt and Mournmouth; Barrowcourt north through Gimbal to the Westmarch; Wyrmreach
  north over **Ashpass**; and the Southlands' caravan road from Straitwatch, oasis to oasis, to Sunmouth.

**The roads (built, December 2026).** The user's rule: you get between towns on foot or on horseback and brave
the road, never by teleporting. A journey plays out leg by leg on the world map; each leg may bring trouble
(highwaymen, wild Varg, goblins, a stone-wight on the Anvil Path, stray Echoes near Corvanthe) or something
quieter (a pedlar, a shrine, news, weather, a find, a stranger). The strangers are one-time meetings meant as
quest hooks, not fleshed out yet: a Finder walking a newly found child to Wrenford, a dwarf courier from
Anvilmoot with the Thane's seal, Sigga the Varg furrier in a ditch, a gleaner fleeing because the Wound sang, a
runaway Gilden apprentice with Varenne's real ledger, an old elf walking east out of the Moriquende for the
first time in three hundred years. The wayside inns are walkable hamlets, one layout reused with small changes,
each with a taproom where you can sleep, play winks and play Bones (dice). Details: `js/explore_road.js` and
CLAUDE.md, "The roads and the wayside inns".

### Albra and its seas

**Albra's towns** (added November 2026): **Gilden?**, Albra's richest city, a trading port on the
south-east coast where the Narrows meet the Wolf Sea (the Mainland's trade comes ashore there), home of
Thessaly's merchant house, where you meet her; a road north to Hollowmere and a coast road west to
Ferryhythe. **Mining towns** in the Anvilfells' foothills: Copperhythe?, Varg's Delve? and **Tinwell?**.
**Ulfvik?**, a Varg town on the Wolf coast north of Wolfmouth (longhouses, boat-sheds, smokehouses;
settled Varg, some of whom sail with the pirates), on a road from Corvanthe. Three **dwarf holds** high in
the Anvilfells, each with a mountain path up from a mining town: **Stonedeep?** (above Copperhythe),
**Anvilmoot?** (the greatest, which named the range; above Varg's Delve) and **Coldforge?** (over the Grey
Sea, above Tinwell). Outsiders get as far as their gatehouses.
**Anvilmoot is built** (December 2026) as a walkable map of what stands outside its Great Gate, with the King
Badger pens; its road runs up from Copperhythe until Varg's Delve is on the map (CLAUDE.md, "Anvilmoot").

**Gilden is built** (step 1, November 2026): the city with its docks, the three great houses and Thessaly's
fallen one, standing with each, caravan charters on the Ore Road with house-paid ambushes, and the passage
offices; Chepstead is a wayside inn on the world map. Design, numbers and open questions: `docs/gilden-design.md`.

**Gilden's trade** (the user's call): Albra's great export is **quintessence**, gleaned from Corvanthe; it comes
down **the Ore Road** with the Anvilfells' copper and tin (Copperhythe → Varg's Delve → **Harrowgate?**, now a
big walled ore market → Hollowmere → **Chepstead?**, a big market town where the ore road and the spill road
meet → Gilden), and goes out to **the Brazen Dominion** (the best customer, paying in silver for its war), on
**the gnome airships**, overland **through the Tuskholds**, and on **trading ships far and wide**. Never to
Stillmark, which would burn it. Gilden pays the Varg pirates a yearly sea-toll.
- **The gnome airships** never fly over Stillmark and come **no further north than Gilden**, Albra's only
  skyport (too dangerous for Wrenford): their northern run, **the Long Loop**, crosses the Greatspine to the Concord,
  goes north through the Tuskholds and over the Wolf Sea. **They never go near the Brazen Dominion** (the user,
  December 2026): it would conscript their air mages, so the Mainland's war has no airships.
- **The Pale of Ferryhythe:** Stillmark holds Ferryhythe and a few miles round it, on Albra's own coast, as a
  foothold (for two hundred years). Magic is banned inside the Pale, everyone off the ferry is searched, and no
  airship may land there, which is why they fly on to Gilden.


| Where | Who lives there | Notes |
|---|---|---|
| **The Wildwood?** (west of the Moriquende) | tribes of Varg, goblins, orcs and elves | more forest with no Warden; the West Road runs through it |
| **Saltreach?** (the West Road's end) | fisherfolk and traders | a port on **the Sunset Ocean?**; ships come from the west, from whoever lives over the water (not yet known) |
| **The Anvilfells?** (north of Wrenford) | dwarves in closed holds; humans and Varg in mining towns below | the dwarves trade with the towns and don't welcome outsiders |
| **The Harrow** (lowlands between Wrenford and the mountains) | roving orc bands | the lowlands are plagued with orcs |
| **The Grey Sea? and the Skerries?** (north of the mountains) | hardy humans, Varg and dwarves on small islands | a cold sea; not meant for travel beyond it |
| **The Wolf Sea?** (east of Corvanthe) | Varg pirates | cold; the Hollow reaches it east of the city (**Wolfmouth?** at the mouth); **the Reaver Isles?** to its north |

### The Mainland (south, across the Narrows)

**Being planned as walkable maps, a country at a time:** `docs/mainland-design.md`.

Deep, since a lot is planned to happen there. Like Europe, a different shape. North to south:

| Country | Who | The idea |
|---|---|---|
| **Stillmark** (just across the Narrows; capital Hale?; the user's name, December 2026). **Lore:** it was once **Hallowmark**, until the Chapel of the Still Flame rose to rule the region and renamed the land for its faith; the old name survives on older chapel lintels, half chiselled away, and old folk and foreigners still use it) | humans | **magic is illegal** as too dangerous; witch-finders watch the ferries, so your first step onto the Mainland is as a criminal. An **uneasy truce with the Brazen Dominion** to its east: they despise each other, but each is busy with its own ends (see "The Mainland's politics") |
| **The Brazen Dominion** (east of it; Varrow?) | humans, soldiers, battle-mages | **warlike, ruled by its creed** (the Brazen Creed, "One Brass, One Will", a Prefect at every officer's elbow); **hires and drafts wizards** into its armies; keeps attacking **the Tuskholds**, because they aren't human, and above all because they're orcs (the Front Lines, docs/frontlines-design.md); an uneasy truce with Stillmark; trades mostly within its own borders, and with Albra above all for quintessence. **Frederick the Black and Malachar the Relentless** work for it (the user's call, November 2026); Frederick for his own ends: he uses the Dominion to feed his lust for magical power, and it uses him because he gets results |
| **The Tuskholds** (the north-east arm, across the Wolf Sea; Grukmoot?) | **orcs who have settled down** | walled towns and family smallholdings (pigs, boars and vegetables more than grain); **skilled craftsmen who mine and smith, and make good steel**: no technological laggards; their own faith (the ancestors and the spiral), and **magic is mystical**, passed on by word of mouth from Spirit-Speaker to apprentice, never taught in a university; their bone and fur is ceremonial, worn over the steel. **Good relations with Wyrmreach**: they don't fight the dragon nation and trade freely with it. They call the Harrow's orcs savages |
| **Gimbaldry** (western foothills; the skyport Gimbal?) | **gnomes** | **magical airships** that fly all over the world (routes on the sketch); everyday magic, invisibility and no fighting, in high Swiss-like mountains (the user's, December 2026; `docs/gimbaldry-design.md`) |
| **The Greatspine** and **the Deepholds?** (the great central range; the Deepgate) | **deep dwarves** | live deep under the mountains, **loathe daylight**, come up only to trade. They look like the old Moriquende Mardi's **Mole** dwarves: pale lilac-white skin, pink eyes, black or grey hair, pointed hoods, drab grey or brown for the men and bright for the women (nobles black hoods with a jewelled clasp, their tops stiffened into a tricorn, the king a gold circlet), often a cloth mask over mouth and nose. The mountains south of the Dominion are theirs: hard country, with **traps set round their holds**, so the Dominion, which dislikes them too, doesn't think it worth crossing. Stonefriends, Tappers (underground gnomes), goblins, ratmen and many monsters too (the user's, December 2026; `docs/greatspine-design.md`) |
| **The Gravemarches?** (south-west; Barrowcourt?) | **necromancer-lords** like Daveron, the dead, tithe-paying peasants | the dead work the fields, guard the roads and serve as soldiers; the living are terrified and dare not rebel; the lords are always feuding (the user's, December 2026; `docs/gravemarches-design.md`) |
| **Velumbra?** (beside them, by the Middle Sea; Umbral Hollow?) | **night elves**: purple skin, pale hair | a monster-haunted twilight forest over deep caverns; designed in `docs/velumbra-design.md` |
| **The Lumen Hierarchy?** (the central river plain; holy city Lumen?) | priest-mages, pilgrims | **a theocracy that worships magic**; its priests are mages; at war with the necromancers; a warm, mystical highland country where you meet Mary (the user's, December 2026; `docs/lumen-design.md`) |
| **The Concord?** (south-east of the range; Brassgate?) | ruling wizards, engineers, clerks | **very orderly; magiscience and industry** (canals that run uphill, rune-mills, lightning lamps); designed in `docs/concord-design.md` |
| **Wyrmreach?** (the volcanic south-east; the Ember Throne?) | **a dragon king**, **half-dragon lizardmen nobles** like Korvath, human subjects | the nobles all do magic; friends and free trading partners of the Tuskholds; several proud dragons whom the people love, frightened of outsiders, with dangerous cults (the user's, December 2026; `docs/wyrmreach-design.md`) |
| **The Free Ports** (the channel into the Inner Sea) | a trade league, and pirates: the same people | half of them officially drowned; a trading-house minigame with ships and crews (the user's, December 2026; `docs/freeports-design.md`) |
| **The Westmarch** (the wet west coast) | nobody much | no cities, very backward, a great many ratmen, and a plague of private weather to cure (the user's, December 2026; `docs/westmarch-design.md`) |

### The Mainland's politics (the user's, November 2026)

Kept light on purpose: the user doesn't want to go deep into WW2-style politics, just enough realpolitik to give
the world a shape and a few quests.
- **The Brazen Dominion** attacks the Tuskholds whenever it can, because they aren't human and, above all, because
  they're orcs. It despises **Stillmark**, which despises it back, but the two keep an uneasy truce while each
  pursues its own ends. It dislikes the **deep dwarves** too, but their trapped mountains to its south aren't worth
  crossing. It trades mostly within its own borders, and with **Albra**, above all for quintessence.
- **The Tuskholds** and **Wyrmreach** are on good terms: no fighting, free trade.
- **Stillmark's gaols:** Stillmark shuts every wizard it finds in magically warded prisons (Stillwater, on a mere
  east of Hale, is the great one; like Spellhold in Baldur's Gate II) and makes them craft weapons against magic:
  silence staffs, enchanted crossbow bolts, warded plate and potions. It has no quarrel with magical *objects*, which
  it controls, only with wizards, which it can't: a bit hypocritical. Its faith is the **Still Flame** (magic is a
  fire that eats whoever holds it; the faithful keep their candles snuffed). If the Dominion wins ground from the Tuskholds (a victory, not
  their defeat) it gets carried away and breaks its truce with Stillmark over a slight (the Front Lines' Act II, `docs/frontlines-design.md`).
- **The Greatspine sortie:** carried further by its hubris, the Dominion marches an army south through the deep
  dwarves' Greatspine to seize a foothold in the **Concord**. The deep dwarves' traps and an earthquake-trap send
  most of it into a ravine (the Front Lines' Act III). Later plans: press gangs in the Dominion that conscript you
  into the campaign, a warmer welcome in the Tuskholds and Wyrmreach if you went over to the orcs (both are open after Finals anyway), and witch-finders and a
  prison-escape minigame in Stillmark after the Wardbreaker (`docs/frontlines-design.md`, "Later").
- **Albra** sells the Dominion quintessence and is uneasy about it. Many people there are worried by the trade, but
  nobody wants the Dominion as an enemy, in case it invades. More realpolitik.
- **Companions on each side of the Narrows** (the user, December 2026): companions met in Albra stay in Albra,
  and the Mainland has its own, so who you can take depends on where you are. Everyone gathers at Corvanthe in a
  later chapter, to go into the Wound together (`docs/frontlines-design.md`, "Companions: two sets").
- **A subplot for later (a quest, not a war):** the Dominion plans to invade Albra anyway, believing nobody will
  really resist. The player finds out and foils it somehow, for instance by **sinking their ships** (a fleet
  gathering in a Dominion port, or crossing the Narrows; Gilden, Captain Crake and the sailing minigame are the
  natural way in). One quest line, not a war campaign.

### From Moriquende Mardi (the user's old game, November 2026)

The user's old Java game *Moriquende Mardi* (`Compute101/moriquende-mardi`) had more peoples than the Moriquende
year uses. Its browser spin-off **Moriquendi Sums** (spells cast by solving sums) was the inspiration for
Wizards Duel. What carries over, in the user's words:
- **The sums:** left for now (the user's son wouldn't like it). **Some of its spells could be borrowed**, e.g.
  **Repel** (Repel Bubble: shoves foes away). The rest of its list, for ideas: Rock Levitate, Rock Smash,
  Stonebody, Mana Draw, Mana Bomb, Magic Runes, Magic Shield, Wind, Blizzard, Vampire Drain, Hemorrhage, and fire,
  stone and mana spirits.
- **King Badgers** (to port; their art has arrived, `sprites/badgers/`, docs/badger-design.md "Art"): huge war-badgers, a wooden two-seat saddle
  frame on the back, two dwarves riding each. Nine coats: Whitesoot, Whitesmoke, Whitetinder, Silversoot,
  Bluesmoke, Greytinder, Goldsoot, Goldsmoke, Goldtinder. **The badger riders are Albra's dwarves** (the old
  game's Metal dwarves), in an **established hold**, **Anvilmoot**, not the Delve; the badgers came from **the Greatspine**,
  brought over as young, with difficulty, and wild ones still live there, as the deep dwarves keep **giant
  moles**. A hold that breeds and rears them, badgers loose or gone wild to calm, a wild Spine King Badger as a
  boss: `docs/badger-design.md`.
- **The dwarf peoples:** the **Mole** dwarves are the deep dwarves of the Greatspine (see the Mainland table); the
  **Stonefriends** (grey-skinned, rust and brown cloaks) live in the Greatspine too; the old game's **Machinists**
  (red hair, goggles and masks) are **the gnomes** in this game (Gimbaldry); the **Wyrdtechnicians** (the old
  Technocracy: hoods with caps, spiked helms and crowns, green-and-bronze plate) **work for the Concord**. The
  **Inquisition** dwarves wore red cardinal's hats over tan cloaks with teal plate; they were a gag, so they're
  left out (the user, December 2026; the deep dwarves' inspectors are the White Gloves instead). The Stonefriends are the magical ones:
  Wyrd 30 in the old game's numbers, as much as an elf, where other dwarves have 0 (the Inquisition 10), and jewels that circle
  their heads. All of them: `docs/greatspine-design.md`.
- **Names** (the user was proud of them; ported in `js/names.js`, `Names`): dwarf names are old-tongue words with
  meanings, men's given names metals and alloys, women's gems, surnames stone and smithing words (Iarann Khanvil,
  "iron anvil"); orc names are three words, first'middle'last, from two families: **Gudd** for the Urth and **Axx**
  for the Xangar and the older tribes (Gudd'matt'xorr, Raxx'tukk'xenn); the last word marks men and women. The
  Front Lines name their unnamed Tuskholders and deep dwarves from them (`foeName` in `js/front_lines.js`). Never
  for roster wizards; names the hero creator uses are left out.
- **The orc tribes:** **Urth, Xangar, Kold, Xanthus, Nekro (and Nekro vampires) and Daimon**. The Tuskholds are
  where orcs come from and all the tribes are still there, but the **Urth**, the moderate tribe, are in the
  ascendant: they're the Tuskholders the Front Lines fight. Orc land is big and could hold many regions, and orcs
  live elsewhere too: the **Nekro** in the necromancer lands (the Gravemarches), and small orc countries or regions
  (think Luxembourg or Switzerland). The user doesn't want to give any of them up.
  Each tribe's looks and nature, read out of the old game's code, are in `docs/tuskholds-design.md`.
- **Fighting techniques** (Stunning Blow, Cleaving, Felling Blow, Severing Cut, Piercing Lunge, Whirlwind, Flurry,
  Double Attack; weapon quality, armour materials): welcome for fighters, as long as **the wizards stay the point**
  and they never overshadow magic.
- **Life histories** (life stage, mood, childhood, traits): only for **generated henchmen and minions**, never the
  roster wizards, who are written by hand.
- **Music:** the old game used Komiku's tracks; the user prefers this game's own, written for it.

### The Southlands (over **the Middle Sea?**)

Desert along the north coast, savannah in the middle, jungle in the south: **the Sythrae** (snakemen,
temple-cities in the jungle), humans, and **the Hrakka** (hyenamen like Gnash, clans on the savannah).

**Still open:** the countries' names; who trades with Saltreach from the west; the southern coast;
whether the gnome airships become the way to travel between regions.

## Art needed

- City pieces: terraced and two-storey houses, a city wall and gate, alleys, a market square, a
  guildhall, a temple; each also in ruined form.
- Eight elemental creatures as battle sprites (stills like the character sprites, facing right,
  feet on the bottom edge), weak and strong versions.
- Each sector's look. The recolour tool can make frosted or scorched versions of every building,
  and night lighting and map effects can add embers, frost mist and sparks; some sectors want their
  own pieces (ice formations, lava cracks, floating rocks, drowned streets).
- Base wizard figures and portraits for character creation.
- From the earlier labelled sheet, not yet cut: cemetery, market stalls, well, rune circles,
  campfire, tent, cage, portal, braziers, mill and waterwheel, rowing boat, fog. Several suit warband
  camps and ground zero, so they wait for the city.

Prompt rules that worked for generated sheets are in `CLAUDE.md` (Explore mode, Art).

## Names

Chosen (all from the earlier candidates). Keep names our own: the idea of warbands scavenging a
ruined city is generic, but nothing should be borrowed from an existing setting.

| Thing | Name |
|---|---|
| The city | Corvanthe |
| The accident | the Unweaving (survivors also say "the Bright Hour") |
| Ground zero | the Wound |
| The elementals | Echoes |
| The element matter | quintessence; "spill" on the street, "spilling" for the hunt |
| Per element | cinderglass (Fire), tideglass (Water), rimeheart (Ice), stormglass (Lightning), lodestone (Earth), galesilk (Air), aether (Arcane), nightglass (Dark) |
| The warbands | gleaners |
| The sectors | Cindergate, the Drowned Quarter, Frostmarket, Spirewatch, the Quarry Ward, the Heights, the Collegium, Gloamside (table above) |

## Echo art brief

An Echo is a citizen remade in one element, still roughly human-shaped and carrying traces of who
they were (an apron, a guard's helmet, a lamplighter's pole). The weak kind is an ordinary citizen;
the strong kind is bigger and more monstrous, someone who was powerful or near the Wound. Battle
sprites in the same format as the character stills: full body, facing right, feet on the bottom
edge, about 512 × 768 for the weak kind (taller for the strong kind), detailed pixel art like
`sprites/eldrin.png` and `sprites/gretch.png`.

## Wrenford, the University town

Far west of Corvanthe (as far as two English cities apart), on the river Wren: the new University,
founded by the scholars of Corvanthe who weren't in the city on the day. As if Oxford had blown up
and its survivors had founded the next university somewhere quiet; Oxford-coded throughout, with the names bent a little so they aren't the real ones (the
Hythe, Carrefax, Wide Street, quads behind gate towers, Bulldogs and Proctors, the Meadow and punts).
It is not ruined, and it is chastened: the Statutes of Caution (no working larger than its maker,
none without a witness, none that can't be undone, none in the street, no Word not understood; "VI.
Don't be clever" in pencil), a memorial to Magister Orrin (the one councillor who voted against the
Word), All Absent College (Fellows who keep the work of the lost), a bell rung nightly for the dead.

It is the safe zone and the giant tutorial: a new game starts here, the dons (roster wizards) teach
the basics through the Matriculation quest, and later it is where you make spells (a workshop at
Lantern College, not built yet). Built: see "Wrenford" in `CLAUDE.md`. Next: more quests and
colourful characters, the spell workshop, and a road map between Wrenford and Hollowmere.

## The University Year: learning magic

**Brief from the user:** at the start you can't do any magic; learning it is why you're at the University.
A series of quests like university life (the Library to learn glyphs before you can pick them, sparring
with a tutorial partner, lectures on the elements, practising in the Laboratory, a club with fighters
whose patterns you learn, a pub game, a final exam where spells are called out, retakes without limit),
and every one unlocks part of your wheel. The worry: it could feel like school. So there is a mystery
running underneath, real fights, incidents that break into the timetable, the sewers, and the country
round the town once you can defend yourself.

### The rule that keeps it from being school

**Nothing is taught that you don't use in a real fight within the next quarter of an hour.** Every
lesson ends in a reason to use it: the boxing club ends in a brawl in the street, the Fire lecture ends
in a bin fire in the Covered Market that turns out to be an Echo, the ward lecture comes the week the
sewers open. And **the plot interrupts the timetable**, never the other way round: about every second
lesson, something happens.

Second rule: **you can skip it.** Every exam can be sat early, with as many retakes as you like, so a
player can test out of one term's lessons. And on day one, like telling Gorion you're ready to leave
Candlekeep, the Senior Tutor offers the whole Year:

> "You've the look of someone who's done this before. If you like, you can sit Finals this afternoon."

- **Sit Finals now:** the Finals exam and viva straight away (retakes without limit). Pass and you
  graduate with the standard knowledge (home + 3 electives you pick on the spot, all glyphs, all three
  wheels, every ring), your BA hood, and the starting kit only. The Proctors' licence comes with it, so
  the country and the road east are open. Good for returning players and for playtesting.
- **A debug grant** (Test menu / `Explore.knowAll()`) does the same with no exam, for testing only.
- **What skipping costs:** the Year's quests are where the loot is. Every lesson, club rung, incident and
  plot beat pays (table below), and a skipper misses all of it, plus the Boxing Club's prize and
  the tutorial partner as an ally. The mystery doesn't vanish: a skipper hears rumours of the Echo in
  the market, and All Absent's plot can still be played after graduating (the Undercroft grate stays
  there), as a side story with its rewards. The Tutor's offer says so plainly ("you'll miss a good deal,
  mind"), so nobody skips by accident.

**What the Year pays** (rough targets, to be tuned; a full Year should leave you clearly better off than
a skipper, about 250 gold, 12–15 potions and 20 spill all told):

| Source | Pays |
|---|---|
| Each Library primer passed | 5 gold (the Keeper's "book prize") |
| Each lecture's questions right | a potion |
| Each Laboratory practical | 2 spill of that element (Fizzwick's leftovers) |
| Each Boxing Club rung | 10 gold purse; the champion: a title and the club's prize (+1 Attack) |
| Each spar won against your tutorial partner | 5 gold (a wager); they join you in Trinity |
| Collections (each) | 30 gold, 2 potions; a First (no retakes) adds a trinket |
| Incidents | 5–20 gold, spill from the Echo, sometimes a clue |
| Plot beats | the smugglers' cache: spill of every kind, potions, gold |
| Winks at the pub | stakes (small, rising with the rule set) |
| Finals passed the long way | 50 gold, and the College's gift (a choice of a staff or a charm, once items exist) |

### What you know (the hero's magic)

A made wizard starts knowing **only the Actions** (Attack, Guard, Grapple): fists and a staff. The hero
record gets `magic`, saved with it:

| Field | Starts | Unlocked by |
|---|---|---|
| `glyphs` | none | the Library: each primer teaches 2–3 of the 12 |
| `elems` | none | a lecture on that element **and** its 4 glyphs **and** a Laboratory practical |
| `cats` | none | Damage (Michaelmas), Protection (Hilary), Dispel (Trinity); Seal Ward and Cleanse Self come with their category |
| `rings` | 1 (inner) | middle ring: Collections (end of Michaelmas); outer ring: Finals |
| `skin` | no | Hilary, with Protection: the Master of the Schools' practical on blows (wards stop magic; Steelhide stops fists and blades). Core, not optional |

**In battle** (`js/duel`): a seat's `cfg.known` (only the hero has one; the roster is unaffected).
An unknown element's sector draws like a forbidden one but with a 📖 instead of ⛔, and its hover says
where it's taught; an unknown category's whole wheel is locked; unknown rings don't take taps. The
minigame keyboard blanks glyphs you haven't learnt (the hard-mode "nothing greyed out" still only shows
the ones you know). Dispel needs ∞ ⊕ ∇ θ, glyphs from three other elements' sets, so it's naturally
last.

**Elements and the ban.** Your **home element** (picked at creation) is your first lecture, and its
opposite is **barred** for good, as the engine's bans already work: Fire ↔ Water, Air ↔ Earth,
Lightning ↔ Ice, Arcane ↔ Dark. So there's no compulsory element: a Dark student can never cast Arcane,
and an Arcane student never Dark. A graduate knows **home + 3 electives**, chosen from the six elements
that are neither home nor barred (the lecture list offers exactly those; the barred one's lecture hall
door says why: "Not for you, I'm afraid. Your gift runs the other way."). The other three of the six come
later, from teachers out in the world.

**Glyphs are never barred.** A glyph isn't owned by one element (∇ is in five sets), and Dispel needs
∞ ⊕ ∇ θ whatever your element, so every student can learn all 12. The ban stops the element's *sector*,
not its runes.

### The three terms

Oxford-coded, like the rest of Wrenford: **Michaelmas, Hilary, Trinity.** Each term has the same shape,
so players learn the rhythm: **lessons → a club rung → an incident → a plot beat → an exam.** Days move
with the existing clock; lectures happen at set hours (the timetable in the satchel's Journal), but a
missed lecture just comes round again the next day, so nothing is lost by exploring.

**Michaelmas: "Fists, then fire."** You can't cast. Matriculation (built) becomes its first week.
- Boxing Club (Actions only) and the first sparring partner.
- Library: primers for your home element's 4 glyphs.
- Lecture: your home element. Laboratory practical: cast it at a dummy 3 times. **Damage unlocked, inner ring, one element.**
- Incident: the market fire (a weak Echo, in Wrenford, which should be impossible). Plot starts.
- Collections (the term exam): middle ring.

**Hilary: "Walls."** Protection, a second element, Seal Ward.
- Lecture on wards (and on opposites: why the opposite element unravels a ward).
- The Duelling Society opens (wizard spars, a ladder).
- The **Proctors' licence**: once you can ward, you're allowed out of bounds — the countryside round Wrenford opens.
- The Undercroft (sewers) opens through the plot.

**Trinity: "Unmaking."** Dispel, Cleanse, the third element, Arcane; then Finals.
- **The Schools' field trip** (built, December 2026): undergraduates may go as far as the Corvanthe Road, but
  the Proctors keep a post at the Wardgate (the Senior Proctor) and no gownsman passes without a Master's chit.
  The first time you try, Weizan is there and turns you back. In Trinity he offers the trip at the Schools: you
  meet him and your tutorial partner at the Wardgate (you walk the roads yourself), they walk with you and fight
  beside you through Cindergate to Forge Square, where Echoes come at the party, then by the Gleaners' Rest
  (Marda's safe house: "Never alone. Never without a way out.") and out. It's part of Trinity's work, before the
  finale. Lose the fight and he pulls you out to try again.
- Finals: graduation, the outer ring, and Corvanthe opens for good.
- **The Laboratory's samples** (built, December 2026): the first outing after graduation, teaching the spill
  trade. Fizzwick's field work is approved; you meet him at the Wardgate and he follows you in and fights beside
  you (his whole kit, unlike the Master). Four stops in Cindergate, each a different piece of your craft: boiling
  water from the Hollow by the Wallside bridge, held in a ward (the ward minigame); fresh spill from the Echoes on
  the Chapel of the Hearth's steps (a fight: bottled fresh, spill "keeps its temper"); cinderglass from a lava
  crack, its half-finished working unpicked first (the dispel minigame); and Wenna's Bakehouse, where he explains
  who pays what for spill. Out through the Wardgate for 20 shillings and 2 cinderglass. Leave mid-way, or lose the
  fight, and he comes out with you, samples kept.

### The activities

- **The Library (glyphs).** The Remnant Library's primers each teach glyphs. Reading isn't enough:
  Mr Quill tests you at the desk with a short flash-card round (a glyph is shown, pick its name or the
  element it belongs to; or the reverse). Pass and the glyphs are yours. Uses the glyph glow colours and
  the keyboard from the minigames, so it's practice for them. Lore books stay optional.
- **Lectures (elements).** In the lecture theatre (a new room type: tiered benches, a lectern, a
  demonstration bench). Short: the lecturer gives four or five lines with a live demonstration (the
  element's strike VFX on a dummy), then asks two questions (its opposite; what its rider does). Right
  answers give a small bonus (a potion, a better grade), wrong ones cost nothing. Each lecturer is a
  character: the Fire lecturer singes the front row, the Ice one lectures in a fur hat, the Air one
  never stops pacing. Lecturers can be the dons who are still to be invented.
- **The Laboratory (practicals).** Fizzwick's Warded Laboratory, inside: cast the new element's
  minigame at a target dummy until you've succeeded 3 times (retakes free, on the difficulty you play).
  This is where people learn the minigames without a fight on. Later practicals: hold a ward against a
  bottled Echo for 3 rounds; dispel a ward off a dummy.
- **Your tutorial partner.** A fellow first-year (invented; a rival-friend, Ron to your Harry or Draco
  to it, picked by your element), sparred at the end of each term's lessons. They learn as you do:
  their wheel unlocks on the same schedule, so each spar shows what the new thing is for. They turn up
  in the plot and fight beside you in it (the first ally you get).
- **A club: the Boxing Club** (the Schools, evenings). Actions only, a ladder of named boxers, each with
  a **pattern** you can learn to read: one always Guards after two Attacks, one Grapples whenever you
  Guarded last, one mirrors your last pick, the champion changes pattern when hurt. These are fighters
  (`fighters.json`) with a scripted `pattern` instead of `fighterAIChoose`'s reading; the ring is the
  duel screen with only Actions. Beating the ladder: a title and **+1 Attack** for good (`phys.atk`), the one
  thing only the club gives; clubs are optional, so nothing core is locked behind one. Later clubs (one is enough
  to start): the **Duelling Society** (wizard spars, Hilary) and the **Boat Club** (a rowing timing
  minigame on the Wren; optional, for the rhythm crowd).
- **The pub game: Winks at the Wren's Nest.** The regulars play the Tabletop version of Wizard's Duel
  with tiddlywinks for small stakes. It's `js/tabletop.js`, already written with its own AI, played
  Beginner rules first; the regulars get tougher (Normal, then Advanced rules) as you win. Teaches the
  rules of the table game by playing it, earns gold, and the pub is where you overhear plot clues.
- **Exams.** In the Examination Schools (a big hall room). An examiner calls a spell ("Lesser ward,
  Ice." "Greater strike, Fire." "Cleanse."), you cast it through its minigame against the clock, 6 to 10
  calls, pass mark 70%. Fail and you may sit again at once, as often as you like; each retake reshuffles
  the calls. Collections (Michaelmas, Hilary) are short; Finals cover everything and end with a viva:
  a spar against an examiner. Gowns: Commoner, then Scholar, then a BA hood on graduation.

### The mystery: All Absent

The plot that runs under the timetable, tied to lore that already exists (All Absent College, the
Statutes of Caution, the Orrin Memorial, Ponder's lost satchel).

**What's really happening:** a Fellow of All Absent College, who lost everyone on the day of the
Unweaving, has been smuggling spill into Wrenford to finish a Word that would **undo** the Unweaving
and bring the Echoes back as people. Sympathetic, and wrong: the Word is the same kind of working that
caused the disaster. The spill is cached in the Undercroft, and it's leaking: that's why Echoes keep
turning up in a town that should have none.

**The beats** (one per half-term or so, each with a fight):
1. *Michaelmas.* The market fire is an Echo. The Bulldogs call it a prank. Ponder's satchel (built)
   holds a receipt for spill bought in bulk, not by him. Someone breaks into the Laboratory's spill store.
2. *Michaelmas end.* A night-time chase over the rooftops of Founders' Quad (walk the map at night with
   the Bulldogs after you: being out after the bell is against the Statutes); you lose them at the Memorial.
3. *Hilary.* The Library's slips show a forbidden book borrowed under a dead Fellow's name. Mr Quill helps.
   The Undercroft is found under the Covered Market: the sewers open.
4. *Hilary end.* Smugglers (a gleaner crew with Wrenford connections) in the Undercroft: a real fight.
5. *Trinity.* Aurelia's Foresight shows Radwell Square on fire on the night of the Encaenia (the
   graduation feast). The Proctors don't believe a student.
6. *Trinity end.* The night before Finals: the Word is spoken in the Undercroft beneath the Orrery.
   The final fight, with your tutorial partner beside you; stop it (or, later, an ending where you
   don't quite). Then Finals, for real, the morning after.

### Incidents (things that happen)

Small events on the clock, a few a term, none of them required: a loose Echo in a quad (any element:
fight it with what you know, Actions if that's all you have); a Town v Gown brawl outside the pub (Actions
only, and a Bulldog fines you if you cast in the street — the Statutes again); a student's familiar
escaped up the University Church; a ward on a college gate failing (hold it with your own ward, once you
have one); a punt adrift in the flood. Each pays a little and some carry plot clues. They get stronger
and more frequent as the plot builds. Engine: a timed `incidents` table per map, rolled by the clock like
`rollEvent` rolls rooms.

### Places to build

- **The Undercroft** (Wrenford's sewers and the old culverts of the Wren): a dungeon below the town,
  entered from a grate in the Covered Market (and later from All Absent's cellar). Interior maps built
  with the rooms code, a new `sewer` type (water channels, walkways, grates, side vaults), rats and
  leaking Echoes, the smugglers' cache. **Needs art:** a sewer tileset sheet (brick tunnel floors and
  walls, water channel, iron grates, ladders, rat sprites).
- **Out of bounds** (Hilary on): the countryside round Wrenford, opened by the Proctors' licence once
  you can ward: Wrenford Meadow and the river path, a chalk down with an old barrow (a crypt room), a
  wood with poachers (soldiers and archers), the road toward Hollowmere (already planned). Fights here
  are bandits and strays, the step between town and Corvanthe.
- **New rooms in town:** the lecture theatre, the Examination Schools hall, the boxing ring (the Schools'
  court already exists outside), the Wren's Nest's winks table.

### Pacing target

About 45–60 minutes a term, 2½–3 hours to graduation, with a fight (real or sparring) at least every
10 minutes and a plot beat every 20. If testing shows long stretches of lessons, cut lessons, not plot.

### Build order for the Year

1. *Done.* **`magic` on the hero and the battle locks** (sectors, categories, rings, glyphs on the keyboard),
   the debug grant, and **Sit Finals now** (at first as a plain grant from the Tutor, the exam once step 4
   exists), so playtesting can skip the Year from day one. Matriculation rewires to grant the first unlocks.
2. *Done.* **Library flash-cards** and **Laboratory practicals** (glyphs and elements become learnable).
3–8. *Done* (all in `js/explore_year.js` and `js/explore_pub.js`; see "As built" below): the Boxing Club,
   the partner, lectures, exams, every plot beat, incidents, the Undercroft, the Proctors' licence, the
   finale, Finals and the viva, and winks at the Wren's Nest. Next: the user's playthrough and bug list.

### As built (where it differs from the plan above)

- **Lectures are played live** in the Examination Schools' lecture theatre (`js/explore_lecture.js`): the
  students file in and sit on seven tiers of benches either side of a stepped aisle, you take your seat
  (Wil / Nell beside you once met), and the lecturer walks the stage talking in timed speech bubbles,
  chalks the board, traces the element's four glyphs in the air and casts it at a straw dummy (each
  element its own effect; Dr Crowe puts the lamps out). Students mutter, gasp, laugh and take notes;
  your partner whispers. Then the lecturer asks the two questions. Tap to hurry a line; Skip jumps to
  the questions. About a minute and a half each.
- **Timetable:** once you've matriculated, lectures can be heard any time, not at set hours; a term just limits how many electives
  you may have heard (one by Michaelmas, two by Hilary, three by Trinity). Your own element's lecture is
  a bonus (a potion for answering well), since Matriculation already taught it.
- **Members only:** the lecture list, the Boxing Club and Mr Quill's reading-ahead primers all wait until you've
  finished Matriculation (stage 2), not just begun it. A tutorial you miss is gone with its term, and the later
  ones know you weren't there (`c.been(n)` in `TUTORIALS`).
- **The terms' work** (what Professor Thorley wants before the exam, `termNeeds`): Michaelmas, an
  elective and beat 2; Hilary, wards (On Wards, then Fizzwick's practical), Steelhide (the Master of the
  Schools' practical), a second elective and beat 4; Trinity, dispels (Dispel's primer, On Unmaking, then
  Fizzwick's practical), a third elective and the finale. Collections: 6 calls, 5 to pass; Finals: 10
  calls, 7 to pass, then a viva against the Master holding back nothing you've been taught. Collections I
  unlock the middle ring, Finals the outer ring. A pass at the first sitting (a First) pays 20 extra gold.
- **Beat 2** is a night scene, not a rooftop chase (Wil / Nell offers to keep watch, which moves the clock
  to 22:00, so it never waits on the clock): after dark a hooded figure in Founders' Quad runs, and
  two Bulldogs take you for the culprit (a fists fight). Win or lose, you end up with the key stamped
  UNDERCROFT (losing costs a 5 gold fine).
- **Beat 3** gives the Undercroft door (a trapdoor by the Covered Market); **beat 4** is a smugglers' crew
  in it (a room fight), paying spill of every kind and potions and finding the A.A. ledger.
- **The finale** (beneath the Orrery, a trapdoor in Radwell Square, at 22:00 once Trinity's work is
  done and Aurelia has spoken): you have two things to say to Wil / Nell from four; two good ones turn
  them, and they fight beside you (a wizard ally, team A) against Ashgrove and Clemency's Echo, then join
  your party. Otherwise they fight for Ashgrove, and leave Wrenford after.
- **Incidents** (never two at once): a loose Echo in a quad, a Town v Gown brawl outside the Bird and
  Bell (fists), a failing college gate ward (cast a ward). Each happens once on a trigger, so nobody misses
  it (`FIRST`: your first elective, Collections I passed, learning to ward); after all three, more come
  on the clock as extras, at least 6 game hours apart.
- **Out of bounds:** a new wizard can't leave Wrenford until they can ward (the Proctors' licence).
- **The pub:** Old Squop plays the tabletop duel (`js/tabletop.js`): you pick one of four wizard cards,
  pick a spell each round and flick for it (a marker sweeps over a cup; tap in time); Beginner rules for
  5 gold, Normal rules for 10 once you've beaten him twice.
- **Rewards** come to about 350 gold, 15 potions and 20 spill over a full Year, against the starting
  kit for someone who sits Finals on day one.

Decided: a graduate knows home + 3 electives (never the barred opposite; glyphs are never barred);
anyone can skip the Year on day one by sitting Finals, missing its rewards but not the plot; Steelhide is
a core Hilary lesson, the Boxing Club gives +1 Attack.

### When it happened

**The Unweaving was 15 years ago,** on Midsummer's Eve; the intro scroll says so (`js/explore_intro.js`), and that Wrenford's University was founded twelve years ago. Long enough for the gleaner trade to
be an industry and for Wrenford to have grown a University in an old river town's buildings; recent
enough that its founders (the scholars who were away on the day) still teach there, the bell is still
rung for the dead every night, and the grief is still raw, which is what the villain runs on. Mages
live long (the intro says so), so the Fellows haven't aged much since.

### Tutorials

Once a term you and your partner see Dr Penhallow in her rooms (Staircase III, Founders' Quad): a short
cutscene, not a task. A little talk with a choice or two (they change only what's said), a piece of
lore, "Right. Let's get to the work.", and an hour later you come down with next term's essay title.
Michaelmas: the Statutes of Caution, and why partners are opposites (each can always undo the other's
working: the third Statute in a gown). Hilary: what spill is (the thread that comes away when an Echo
is unwoven, or only magic?), and Dr Ashgrove asking whether anyone kept Orrin's papers. Trinity: the
Word going out through the city like a wheel, and the partner asking whether it could be undone.
**Reading round the essay** (optional; chosen over a graded reading list, which the user worried could
be boring): if you've read a Remnant or Cabinet book that fits the essay title, the next tutorial has a
few lines about it (`READING` in `js/explore_year.js`, the first that fits; nothing if none). Michaelmas:
the Statutes with Commentary (the angry margin note is hers), Orrin's letter, or anything from the
Cabinet. Hilary ("None that cannot be undone"): Orrin's letter, On Opposites (your partner as proof),
the Commentary, the Founding minutes. Trinity ("Is spill a commodity, or a remains?"): the Roll of the
Absent (Clemency is in volume nine), On Echoes, Stone and Spill, On Quintessence. Built: `TUTORIALS`.

### Colleges

The user: at Oxford your college was a big part of who you were, so every scholar has one, and so do
you. Four colleges (`js/explore_colleges.js`, `COLLEGES`): **Founders'** (the first, the bell for the
dead, Dr Penhallow's), **Orrin** (careful and insufferable, by the bridge), **Lantern** (the newest,
Wrenford's own, the workshop to come) and **All Absent** (Fellows only, elected to remember).

| College | Members |
|---|---|
| Founders' | Dr Penhallow, Professor Thorley, Canon Marrow, the Head Porter, Professor Rime (Ice), Dr Barrow (Earth), Corin, Rook |
| Orrin | Mr Quill, the Master of the Schools, Dr Nightingale (Arcane), Miss Wells (Water), Marigold, Aurelia |
| Lantern | Dr Wrexley, the Master of the Laboratory, Dr Pyle (Fire), Dr Fulmer (Lightning), Isla, Ponder |
| All Absent | Dr Ashgrove, Dr Crowe (Dark), Professor Drift (Air) |

Your college is chosen when you matriculate (or sit Finals): Dr Penhallow asks which has offered you a
place (Founders', Orrin or Lantern), and an older save is asked the next time you speak to her. Your
tutorial partner is in your college. Every scholar's name carries their college ("Mr Quill, Orrin"),
the first time you speak to each one says something about your college and theirs, a college's own
lore says "Your college", and your rooms are up a staircase in its quad: a free bed. **The lecturers
after graduation:** each of the eight is in their rooms in their college (Founders' and Orrin and All
Absent's quads, Lantern's), with talk about their element's district of Corvanthe and one commission
(4 spill of their element for 30 shillings). The guides point the way to your rooms and to theirs.
Every staircase has its own doorway in the quad (the user's sheet 49), its letter or number on the board.


#### The lecturers' errands (built)
After a lecturer's commission (4 spill of their element), each has one errand in their outer district of Corvanthe, themed on them, the user's list of kinds spread across the eight:
| Lecturer | District | Errand | Kind |
|---|---|---|---|
| Dr Pyle (Fire) | Cindergate | The Ember Lens: Kiln Hartop's gleaner gang at the old camp has his predecessor Dr Septimus Blaise's lens | a gleaner gang with a relic (buy, barter, a Lantern member's word, or fight) |
| Professor Drift (Air) | the Heights | The Last Page: Dr Euphemia Vantage's last page whirls in an Air Echo by the weathervane | retrieve a manuscript |
| Dr Fulmer (Lightning) | Spirewatch | Catch a Bolt: a ward in his chalk circle by the fallen bell holds a bolt that writes glyphs (a name, repeated) | a ritual in the ruins |
| Dr Nightingale (Arcane) | the Collegium | The Borrowed Thesis: his student Imelda Lisle has read in the Collegium Library for eleven years, and lights its lamps | talk to someone studying there |
| Miss Wells (Water) | the Drowned Quarter | The Ferryman's Echo: hail the ferry; nobody gets in, so bottle him | capture an Echo |
| Dr Barrow (Earth) | the Quarry Ward | The Waking Stone: a listening ward at the stone yard wakes the stone, then sack it | a ritual, then a capture |
| Professor Rime (Ice) | Frostmarket | An Apple from Frostmarket: leave a penny, or take one and fight the market | something to fetch, with a choice |
| Dr Crowe (Dark) | Gloamside | A Question for the Lamplighter: what does he light the lamps for? "For the ones coming home" | a word with someone |
Each pays 50 shillings and a potion. The fights are meant for a party, not a lone wizard (the user: you shouldn't go into Corvanthe alone): with the AI playing a new graduate, Sylvara and Durin beat Kiln's crew 8 of 8 and the market's Echoes 7 of 8 (the loss had a passing crew join in); alone it lost 0 of 2 and 0 of 4. Ideas for later: lecturers who remember what you did across both errands.

#### The second errands (built)
Once the first errand is handed in, each lecturer has a second, deeper in, in the inner district behind their outer one (`ERRANDS2`, state `st.q2` / `st.k2` on the same record, placed by `PLACE2` on entering the map, things on the ground under lore `dq:2_<element>`):

| Lecturer | District | Errand | Kind |
|---|---|---|---|
| Dr Pyle (Fire) | the Crucible | The Smith-Father's Ember: the forge-master's Echo at the Molten Well, for Lantern's workshop's first fire | Echo fight (a strong and two weak, level 2) |
| Professor Drift (Air) | the Drift | The Letter on the Desk: ride a ward up the updraught by the rope bridge to his drifting rooms | ritual (ward, middle ring) |
| Dr Fulmer (Lightning) | the Conductory | Say It Back: strike the great coil with the whole name; the sky answers "here" | ritual (strike, outer ring) |
| Dr Nightingale (Arcane) | the Old Schools | The Unshelved Lectures: Professor Lumley's notes among the flying books at the scroll racks | Echo fight |
| Miss Wells (Water) | the Sunken Harbour | Where the Ferry Went: tell Ysella Brine (painted figure) by the Sea-God about the ferryman; her chart shows he ran families to the ships | talk |
| Dr Barrow (Earth) | the Deep Cut | The Fallen Face's Eye: Mother Greer's crew (the earth hedge-witch, `rogue_1`) chiselling its lodestone eye | pay 2 crowns, 4 lodestone, Barrow's regards (her college only), or fight her crew (level 2) |
| Professor Rime (Ice) | the Winter Fair | Professor Rime's Shawl, on a sled of furs by the fur tent | leave a potion or 2 cinderglass, or take it and fight (she answers differently) |
| Dr Crowe (Dark) | the Necropolis | The Fellow's Last Chapter, chained to the grand tomb's door by a woven chain | ritual (dispel, middle ring) |

Each pays 4 crowns, 2 potions and companion XP. A ward or strike in an element you never studied uses your home element, as in the first errands. Like the first, they're meant for a full party.

**Cutscenes** (the user: the hard ones should be rewarded with cutscenes, VFX and cool visuals, much cooler than text and fighting; `js/explore_errand_scenes.js` on the general engine `js/explore_cutscene.js`): an intro the first time you reach the district with the errand on, a payoff when you get the thing, a flourish at the hand-in.

| Errand | Payoff |
|---|---|
| The Smith-Father's Ember | the Molten Well erupts in a column of fire; the forge-master's ghost strikes his anvil twice ("Forty years at this well…", "Take it, then. Light it well.") and the coal's light streams to you |
| The Letter on the Desk | a ward's bubble and the updraught lift you about six tiles; a drifting house comes alongside, its window open; papers burst out and the letter flies to you; you float down among falling pages |
| Say It Back | a storm cloud gathers over the great coil; your bolt, the coil charging in rings, then the sky's own bolt with a white flash and a quake; ∇ ⊗ written in the sky; a lump of glass glowing in the circle |
| The Unshelved Lectures | the books orbit and spiral in; Lumley's words written in light: "Gentlemen, and Miss Agnes," / "there is no such thing" / "as a single element." |
| Where the Ferry Went | dusk mist; Coble's ghost ferry (poler, lantern, passengers) crosses the harbour leaving ripples; Ysella: "Well rowed, Coble."; the chart's course drawn in dotted light |
| The Fallen Face's Eye | dust falls from the Face; its left eye wakes, takes the chip's light, and its beam turns north toward the Wound |
| Professor Rime's Shawl | paid: the sled warms, the Fair's lanterns light one by one under a warm aurora; taken: a cold aurora, snow on empty stalls, the shawl slowly warming in your hands |
| The Fellow's Last Chapter | the chain unravels into purple threads and Dark runes; *On What Comes After* glows over the tomb; braziers light along the path back to you |

### The cast of the Year

**Your tutorial partner: Wil Ashby** if you're playing a woman, **Nell Ashby** if a man (same
story, same lines). About 19, from a gleaner family on the Corvanthe Road. Their older sister **Clemency
Ashby** was a first-year at Corvanthe on the day, when Wil / Nell was four; she's an Echo now (Water,
the Drowned Quarter) and the family turned to gleaning to look for her. Practical, cheerful, a
scrapper who can't sit still in lectures. **Their home element is your barred one** (you're Fire,
they're Water), so each can cast what the other never can, and in spars their strikes unravel your
wards and yours theirs. Wil / Nell are the reason the plot matters: Ashgrove's promise to bring the
Echoes back as people is aimed at them, they're tempted in Trinity, and the finale is talking them down
as much as stopping him. Won back, they're your first companion. (If your barred element is Water,
Clemency is still Water: she's their sister, not yours; only their own element changes.)

**The villain: Dr Edwin Ashgrove, Sub-Warden of All Absent College.** Kindly; gives you tea and good
advice in Michaelmas. The forbidden book was borrowed in the name of **Dr Margery Ashgrove**, a
Fellow lost on the day: his wife.

**Names:** nobody in the cast shares a name with the creator's name lists (`NAMES` in
`js/explore_hero.js`), so your wizard is never mistaken for one of them; check new characters against it.

**Lecturers** (each student meets their home element's and their three electives'):

| Element | Lecturer | Quirk |
|---|---|---|
| Fire | Dr Ignatius Pyle | no eyebrows; the front row is always empty |
| Water | Miss Perpetua Wells | everything's damp; teaches from the punt stage in summer |
| Air | Professor Halcyon Drift | never stops pacing; his notes blow away mid-sentence |
| Earth | Dr Agnes Barrow | an archaeologist; lectures among crates of rocks she won't let you touch |
| Lightning | Dr Erasmus Fulmer | hair on end (*fulmen*, lightning) |
| Ice | Professor Ingrid Rime | fur hat indoors; the inkwells freeze |
| Arcane | Dr Oriel Nightingale | speaks almost entirely in footnotes |
| Dark | Dr Lavinia Crowe | lectures with the lights off; the only Fellow who went into Corvanthe after the Unweaving and came back |

**The Wrenford Fancy** (the Boxing Club), coached by the Head Porter: Two-Step Tolley (Attack, Attack,
Guard, again), Mirror Meg (copies your last pick), Horace "the Clinch" Webb (Grapples when you Guarded
last), Gentleman Jem, the champion (changes pattern below half HP).

**Others:** Mrs Dorcas Pegg, landlady of the Wren's Nest; Old Bartholomew "Squop" Finch, undefeated at
winks; Mr Ravel, the Senior Proctor (chases you over the rooftops, later grants the licence).

### Art brief: the cast of the Year

Moved to `docs/art-prompts.md`, with every other placeholder and a ready-to-paste prompt for each.

## Wrenford's people

About half of Wrenford is roster wizards; the rest are its own people, who stay there so the town
feels the same each time you come back. Roster wizards here follow one of two threads.

| Person | Who | Thread |
|---|---|---|
| The Head Porter | local (an old Wardgate soldier) | stays |
| The Bulldogs | local (the Proctors' constables) | stay |
| Dr Penhallow, Senior Tutor | local (invented) | stays; runs Matriculation, later the spell workshop |
| Mr Quill, Keeper of the Library | local (invented) | stays |
| Canon Marrow, Chaplain | local (invented) | stays; heals |
| Widow Coyle, licensed dealer | local (invented) | stays; buys spill, sells potions |
| Weizan, Master of the Schools | roster | **field trip**: stays, joins you on a University quest (a Schools party walking the Corvanthe Road) |
| Fizzwick, Master of the Laboratory | roster | **field trip**: stays, joins you on a University quest (collecting samples in Cindergate) |
| Aurelia, doctoral student | roster | **met at uni**: met again later, further east (her reading says so) |
| Ponder, a student who keeps putting off Finals | roster | **met at uni**: met again later elsewhere |

Still to do: their own art for the four invented dons (for now, recolours of Eldrin's old sprite and a female wizard in the same style: Dr Penhallow in a black gown and Widow Coyle in bottle green on the female figure, Mr Quill in russet and Canon Marrow in crimson on Eldrin's; `tools/make_folk_sprites.py`); the field
trip quests (the party work, step 7, lets these two fight beside you); the later meetings, which can
check `ExploreFolk.metAtUni(key)` to say "we met at uni"; and more townsfolk, not yet invented
(students, a rival, the landlady of the Wren's Nest, the Proctors themselves).

## The Hollow

The river of Hollowmere rises in the western uplands, runs east past Wrenford (where the Wren joins
it) and Hollowmere (just outside the walls), and through the city: in under the wall in Cindergate, boiling by the next bridge, through
the Wound, and out through the Drowned Quarter, the old harbour, then east to the Wolf Sea. Hollowmere's
folk say it runs the other way at night. (Until November 2026 it ran the other way, from the north,
out of Cindergate to Hollowmere; the user reversed it so the river reaches the sea east of the city.)
Only those two sectors (opposites, Fire and Water) and their inner districts carry it.

## Interiors

Houses can be entered; each room is generated from its seed and holds one encounter, rolled by how
near the Wound it is: nothing, treasure, spill, Echoes, a rival gleaner crew (sometimes led by a
wizard; they always fight), or wounded gleaners who won't fight (one may join you, one may ask you to
fetch help from the safe house). Lore books, short stories, turn up anywhere. Fixed places: the
Gleaners' Rest safe house (Cindergate), the Drowned Crow (Hollowmere), the Collegium Library, and the
homes of named Echoes you can talk and trade with (Wenna the Baker in Cindergate, the Lamplighter in
Gloamside). Built (see "Interiors" in `CLAUDE.md`); floors, walls, furniture and loot art in; the
character art is still to come: gleaner adventurers, wounded gleaners, the safe-house keeper, a
trader, and the named Echoes (sheets 5–10 of the interior brief).

## Character creation

Built so far (`js/explore_hero.js`): a new game asks who you are. Name, man or woman, young / middle-aged
/ old (humans only for now), a figure, robes (10 colours), trim (8), hair (7), skin (7 tones) and an element, whose colour
your magic takes. The look is a recolour of a base figure, done in the browser. A new wizard fights with
the plain wheel and the Actions; their element's first spells, the barred opposite and levelling up are
the next part of step 7.

### Base figures (the art brief, delivered)

All twelve are in: eleven from the brief below plus the old witch (`tools/cut_hero_figures.py`).

Twelve figures, two for each sex and age, so the Figure choice has something to choose between:

| Slot | Figure 1 | Figure 2 |
|---|---|---|
| Young man | slim, clean-shaven, short hair, pointed hat | broader, different skin tone, hair tied back, hood instead of a hat |
| Young woman | long loose hair, pointed hat | darker skin, a braid over one shoulder, hood |
| Middle-aged man | short beard, pointed hat | balding, moustache, no hat |
| Middle-aged woman | hair in a bun, wide-brimmed hat | shoulder-length hair, a circlet, no hat |
| Old man | long beard, pointed hat (a human, not Eldrin's elf) | short beard, stooped, hood |
| Old woman | (have: the old witch) | hunched, shawl over the head, walking stick |

The game recolours three things, so they must be painted in **key colours**: robes and hat in purple
(only), the magic in blue (only), and hair and beard in silver-grey (only), even on the young figures.
No other purple, blue or grey anywhere on them. The trim must be gold (it is recoloured too, as gold on the robe), and skin can be any natural tone (it is recoloured inside face and hand boxes set per figure). Put
each file in `sprites/hero/source/` and they get cut, sized and added to `BASES` with their hair and
face boxes.

Prompt for ChatGPT (one figure at a time; attach `sprites/folk/source/old_eldrin.png` and
`old_witch.png` as references):

> Pixel-art full-body wizard sprite in exactly the same style, scale, pose and level of detail as the
> attached two wizards: three-quarter view facing right, holding a gnarled wooden staff in the hand on
> the left of the picture with a small magic flame at its top, the other hand raised with a swirl of
> magic above the palm, feet flat at the bottom of the image. This one is a [YOUNG MAN: slim,
> clean-shaven, short hair, pointed wizard hat]. A human, ordinary proportions. Colour rules, very
> important: the robes, sleeves and hat (or hood) are purple and only purple, in its light and dark
> shades, with gold trim; the magic (staff flame and hand swirl) is bright blue and only blue; the hair
> and any beard are silver-grey and only silver-grey, even though the character is young. Use no other
> purple, blue or grey anywhere. Leather belt and pouches brown, skin natural. Hard pixel edges, no glow
> halo around the figure or the magic. Plain flat pure green (#00FF00) background, nothing else in the
> picture, no text, no shadow on the ground. Portrait image, the figure about 768 pixels tall.

Change the bracketed part for each slot in the table.

### Base figures, round 2 (more variety)

Four figures per slot, so the Figure choice is a real choice; the middle-aged man first (the user
plays one, and had only a bearded man in a hat and a bald man with a moustache). New figures vary
the **head and face**, not the body: same pose, staff hand, robe cut and key colours as round 1.

Use the round 1 prompt above, with two changes:

- Attach two of round 1's figures as the style references instead of the old sprites:
  `sprites/hero/source/mid_man_1.png` and `sprites/hero/source/old_man_2.png` (the hooded one).
- Add this after the colour rules: *A hood, hat, scarf or shawl is part of the robe: purple only.
  Jewellery, circlets, buckles and spectacle frames are gold. No grey metal, no blue gems, no
  coloured headwear.*

Name the files `<slot>_<n>.png`, carrying on from the numbers already used (`old_woman_1` is the
witch, so the old woman's new ones are 3 and 4). Then run `python3 tools/cut_hero_figures.py` and check
`--preview`.

| File | Bracketed part |
|---|---|
| `mid_man_3.png` | MIDDLE-AGED MAN: hood up and shadowing the brow, short full beard, weathered face, a small scar across one cheek |
| `mid_man_4.png` | MIDDLE-AGED MAN: no hat, long hair tied back, a forked beard, sharp features |
| `mid_man_5.png` | MIDDLE-AGED MAN: wide-brimmed wizard hat, a neat goatee, lean face, high cheekbones |
| `mid_man_6.png` | MIDDLE-AGED MAN: stocky and broad-shouldered, no hat, close-cropped hair, a thick full beard, a battle-mage look |
| `young_man_3.png` | YOUNG MAN: no hat, messy curly hair, light stubble, cheerful face |
| `young_man_4.png` | YOUNG MAN: wide-brimmed wizard hat, long straight hair to the shoulders, clean-shaven |
| `young_woman_3.png` | YOUNG WOMAN: no hat, short cropped hair, freckles, determined face |
| `young_woman_4.png` | YOUNG WOMAN: wide-brimmed wizard hat, hair in a high ponytail |
| `mid_woman_3.png` | MIDDLE-AGED WOMAN: hood up, hair in a long braid over the shoulder, stern face |
| `mid_woman_4.png` | MIDDLE-AGED WOMAN: pointed wizard hat, hair in two braids, laugh lines |
| `old_man_3.png` | OLD MAN: bald, no hat, a very long beard to the belt, bushy eyebrows |
| `old_man_4.png` | OLD MAN: wide-brimmed wizard hat, a big drooping moustache, no beard, upright and wiry |
| `old_woman_3.png` | OLD WOMAN: no hat, hair in a bun, small round gold-framed spectacles, kindly face |
| `old_woman_4.png` | OLD WOMAN: pointed wizard hat, long loose hair, tall and upright, sharp-eyed |

**Delivered (round 2):** all fourteen are in: 14 male figures, 12 female (the old witch counts as old
woman 1). **Equal for both sexes** (the user's rule): the next two figures are middle-aged women, which evens it at 14 each.
Prompts for them:

| File | Bracketed part |
|---|---|
| `mid_woman_5.png` | MIDDLE-AGED WOMAN: no hat, short practical hair swept back, a strong jaw, a battle-mage look, broad-shouldered |
| `mid_woman_6.png` | MIDDLE-AGED WOMAN: wide-brimmed wizard hat, long hair tied in a low knot, a sharp knowing smile |

Old man 4 and old woman 4's hat brims (gold-orange underneath) fooled the skin finder, so their face
and neck boxes are set by hand (`FIX` in `tools/cut_hero_figures.py`).

### Base figures, round 3: bandit wizards (eyepatch)

Rough hedge-mages and gleaner bosses, so the figures can also serve as bandit and warband wizards.
They come as pairs, one man and one woman, so the sexes stay even. Same round 1 prompt and the round 2 colour lines,
plus: *A bandit wizard: the robe is worn and patched, with ragged hems and a frayed hood or hat, but
still purple. The eyepatch and its strap are dark brown leather. No knives, swords or steel.*

| File | Bracketed part |
|---|---|
| `mid_man_7.png` | MIDDLE-AGED MAN: a leather eyepatch over his right eye, hood down on his shoulders, shaved head, a short rough beard, a scar running out from under the patch, a sly sneer |
| `mid_woman_7.png` | MIDDLE-AGED WOMAN: a leather eyepatch over her left eye, a frayed hood up, a long braid down the front, a cold stare, a thin scar on the chin |
| `old_man_5.png` | OLD MAN: a leather eyepatch, a battered pointed hat with a torn brim, a long unkempt beard with a few small gold rings tied in it, a missing tooth in a crooked grin |
| `old_woman_5.png` | OLD WOMAN: a leather eyepatch, wild tangled hair, a tattered shawl over the head and shoulders, gold hoop earrings, a hard and cunning face |

**Delivered (round 3):** six. `mid_man_7` (bald, scarred), `mid_man_8` (grey hair, patched hood),
`old_man_5` (torn hat, ringed beard), `mid_woman_7` (hooded, braid, robe whole), `mid_woman_8` (the
same look, tattered and patched) and `old_woman_5` (wild hair, hoops, in rags). Then `mid_woman_5` (short swept-back hair, scar, hoops) and
`mid_woman_6` (wide-brimmed hat with a buckled band, loose hair) evened the sexes at 17 each. The staff hand of
`mid_woman_8` is boxed by hand (`FIX`): a brown robe patch passed for skin. Patches and eyepatches are
brown leather and fall inside the skin boxes, so they take a darker shade of the chosen skin.

All six eyepatched bandits (`mid_man_7`, `mid_man_8`, `old_man_5`, `mid_woman_7`, `mid_woman_8`, `old_woman_5`) are for NPCs only
(`NPC_ONLY` in the cutter, `npc` in `figures.json`): the creator doesn't offer them, which leaves 14 figures of each
sex there (the old witch included).

Idea (not built): the base figures, recoloured, as Explore's NPC wizards (gleaner bosses, townsfolk),
leaving out the figure and colours the player picked so no NPC looks like you.

### Staff toppers (built: all five sheets in, the creator's Topper row)

Alternative heads for the hero's staff. The plan is that a topper replaces the painted head: the staff
mask hides the original above the hand, and the topper is drawn at an anchor point and angle per
figure, found from the masks. Toppers are recoloured like the figures: glow in blue → the element's
colour, metal in gold → the Trim colour, wood in the staff's orange-brown → the Staff wood.

One ChatGPT chat per sheet, four toppers a sheet. Attach `sprites/hero/source/mid_man_1.png` and
`sprites/hero/source/old_woman_3.png` as style references. Save as `sprites/hero/toppers/source/sheet_<n>.png`.

> Pixel-art sprite sheet of four wizard staff heads (toppers) in exactly the same style, pixel scale,
> shading and outline as the staffs held by the attached wizards. Each topper stands upright, seen
> from the front, about 130 pixels tall, with a short plain section of staff (a "neck") at its
> bottom, about 14 pixels wide and 20 pixels long, ending in a straight horizontal cut so it can join
> a staff. The four toppers sit in a row, well apart, none touching. They are: [LIST]. Colour rules,
> very important: anything that glows (orbs, crystals, flames, eyes, sparks) is bright blue and only
> blue; all metal (rings, claws, bands, cages, caps) is gold and only gold; wood is the same
> orange-brown as the attached staffs. No other blue, no grey or silver metal, no gems of other
> colours. Bone and feathers may be off-white or brown. Hard pixel edges, no glow halo spilling past
> the topper. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
> shadows. Landscape image.

| Sheet | [LIST] |
|---|---|
| 1 Classic | a raw blue crystal gripped by four gold claws; a blue glass orb floating inside an upright gold hoop; a gold crescent moon cupping a small blue orb; a wooden shepherd's crook with a small gold lantern hanging from it, blue flame inside |
| 2 The world | a jagged blue quintessence shard bound to the wood with gold wire; a small gold orrery, three thin rings around a blue glowing core; a cage of bent gold bars with a blue wisp trapped inside; a gold lantern with a blue flame, like a Finder's |
| 3 Glyphs | the glyph Ω cut in gold with a blue flame behind it; the glyph Ψ as a gold trident with blue sparks on its tines; the glyph ⊕ as a gold ring and cross with a blue orb at the centre; the glyph ✸ as an eight-pointed gold star with a blue core |
| 4 Bandit | an off-white skull with blue light in its eye sockets; a broken sword stump lashed on with brown rope, a blue glow along the break; a pair of brown antlers with blue sparks between them; a bundle of brown feathers and small bones on leather thongs around a blue orb |
| 5 Scholar | a gold hourglass with blue glowing sand; a gold hand with closed fingers holding a blue orb; a small brown wren perched on a gold ring around a blue spark; an ornate gold key-head with a blue light in its bow |

Checks when a sheet comes back: every glow blue, every metal gold, no grey, flat green background,
and each topper has its straight-cut neck at the bottom. Regenerate a sheet that breaks a rule.

### Familiars (art brief, not built)

A small companion that follows your wizard round Explore and sits at their feet in battle, like
Nerissa's Fathom. Four to choose in the creator, later more as rewards. One ChatGPT chat per sheet;
attach `sprites/fathom.png` and `sprites/hero/source/mid_man_1.png` as style references. Save as
`sprites/familiars/source/sheet_<n>.png`.

> Pixel-art sprite sheet of a small magical familiar in exactly the same style, pixel scale, shading and
> outline as the attached shark familiar and wizard. The familiar is [FAMILIAR]. Draw it four times in a
> row, well apart: sitting, walking (two frames, legs or wings in different positions) and a
> "casting" pose with its eyes and markings glowing. Facing right, three-quarter view, feet (or lowest
> point) at the same baseline in every pose. About 200 pixels tall. Colour rules, very important: any
> glow, eyes and magical markings are bright blue and only blue (the game recolours them to the
> wizard's element); no other blue anywhere. Natural fur, feather or skin colours otherwise. Hard pixel
> edges, no glow halo past the outline. Plain flat pure green (#00FF00) background, nothing else, no
> text, no shadow. Landscape image.

| Sheet | [FAMILIAR] |
|---|---|
| 1 | a tawny owl with tufted ears and wise, glowing eyes, faint rune markings on its wing feathers |
| 2 | a sleek black cat with a long tail, glowing eyes and a small rune-shaped mark on its forehead |
| 3 | a warty toad, fat and pleased with itself, with glowing spots down its back and glowing eyes |
| 4 | a raven with ragged feathers, glowing eyes and glowing runes along its beak |

Checks: blue only where it glows, flat green, the same baseline and size in all four poses.
