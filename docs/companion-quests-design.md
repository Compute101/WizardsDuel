# Sylvara's and Durin's own quests (design, December 2026)

The user's brief: Thessaly has a quest you can only finish once she's levelled (The Gilded Daughter, gated by her
lessons, `docs/gilden-design.md`); Sylvara and Durin need quests as good. Sylvara's revolves around the
Moriquende, Durin's around Anvilmoot or the Delve. The user's ideas:

- **Sylvara:** once you've won the Moriquende year, you can walk about the Moriquende on a real map: talk to the
  Varg, fight the goblins. The worry: that fixes the wood, so the year can't really be replayed, unless a replay
  is understood as gaming out a scenario.
- **Durin:** a won Delve turns your mine into a real walkable map. Possibly tricky: is it possible?

Nothing here is built yet. Open questions for the user are at the end.

---

## Is it possible? (both: yes)

### The engine side

Every walkable map is data: ground letters per row, placed pieces, spawns, exits, blocks, glows, Echo groups
(`toJSON` in `tools/mapgen/builder.js`). Maps are normally built by Node generators, but rooms are already built
**at runtime** from a seed (`ExploreRooms.build` → an ordinary map object), so a map built in the browser from a
save is not new ground. `MapBuilder` needs only `js/explore_pieces.js`, which the game loads already, so it can be
wrapped to load in the browser too (one `module.exports` / `window` guard). The new maps get ids like
`delve:<z>` and `wood`, built on entry from the save and kept in `mapCache` like any other.

### The Moriquende → a walkable wood

The year's final state (`quests.forest.S`) holds everything a map needs:

| Forest state | On the map |
|---|---|
| 91 hexes, radius 5, terrain (`wood`, `old`, `glade`, `hill`, `marsh`, `crag`, `lake`, `home`) | each hex a patch of about 6 × 5 tiles on the offset hex layout (a map about 66 × 55, Wrenford-sized); `L` forest floor, `J` glade grass, `W` lake, hills and crags with rocks, marsh with reeds; trees scattered by terrain (old growth dense and huge) |
| `felled`, `burnt`, `thicket` | stumps; ash ground (`a`, `e` exist); bramble pieces that block |
| `talan` (sentry posts) | `efTalan` from Elfhome's sheet |
| the four ancient trees | landmarks with lore (the Heart Tree's art recoloured as a stand-in) |
| Varg packs, goblin warrens, orc camps still standing at the year's end | people and groups on the map (below) |
| Elfhome hex | the exit to Elfhome's own map |

So a year where you burnt the north-east and left a goblin warren by the marsh **looks like that**. That is the
reward: the strategy game's consequences become a place.

Patches don't need to be hex-shaped to the tile: a jittered blend at the borders (like `City`'s ragged squares)
reads better than hard hex edges. Lakes and crags block; the rest is walkable.

### The Delve → a walkable hold

The Delve's save (`quests.mine.S`) is already a tile grid: 36 × 26 per layer, five layers, every tile's kind
(`f` floor, `r` rock), walls, doors (stone or wooden), pillars, wells, drains, rubble, engraving, obsidian, water,
rooms with their type, stars and furniture (`t.fu`), stockpiles, the stair (`S.links`), the Heart's ring.

- **Scale:** one Delve tile → **2 × 2 Explore tiles**, so a layer is 72 × 52 (about Cindergate's size). At one
  to one, a one-tile Delve corridor fits a wizard but no furniture, and a bed would be the size of a room.
- **Each layer is its own map** (`delve:1` … `delve:5`), joined by the stair as exits (the Remnant Library's
  `climb()` already does floors). Only dug layers are built.
- Rock is void with blocks (as rooms do); floor `h` / `g` granite (Anvilmoot's), engraved walls and smoothed
  floor get their own look; rooms become furnished areas, their furniture from the room sheets (10–13) and the
  Thane's hall (sheet 44): beds, tables, kegs, the forge, the anvil, the well, the memorial plaque.
- **Its people:** the crew who lived through it walk it as strollers (`STROLL_FOLK.dwarf` exists), each by
  name and trade, at their room's work by day, in their beds at night. Tap one and they tell you a grudge from
  the Ledger or something they liked. The dead are on the Wall of Remembrance, by name.
- Footprints come from tiles, not pieces, so collision is exact; every floor the crew could walk you can walk.

**What makes it tricky:** art. The Delve is drawn in canvas until tile art arrives (`docs/art-prompts.md`, 5g),
so a walkable Delve needs rock walls seen from above in the Explore style (a wall edge set like the quay's
`tr_*_rc`, in granite, basalt, glimmering, ember and heartstone versions), a few cave pieces (stalagmites,
ore glints, a dug-face) and dwarf furniture. Until then: Anvilmoot's ground, the Undercroft's brick walls
recoloured, room furniture. Workable, but it should get its own sheet; I'll add the prompts.

---

## Replaying: whose year is real?

The user's worry is right: if the wood on the map follows the minigame, a second year would rewrite it.

**Proposal: the first won run is the real one; everything after is a vision.**

- **The Moriquende:** the year you first win (The Wood in Song, which brings Sylvara) is history, and the
  living wood is built from it (a snapshot, `quests.forest.canon`). After that the Watch Table becomes
  **Olwen's Glass**: the Seers play out years that might come ("What if the orcs came in spring? Let us see"),
  with the year's harder variants as scenarios (early orcs, a dry summer of fires, two warbands). Replays pay
  nothing new beyond the best-ending prize (as now), and never touch the map. That's in keeping with an elven
  watch-house: they rehearse.
- **The Delve:** the hold you finish is Durin's **Stoneheart Hold**, and it stays. A replay is a new delve
  (`Mine.open` with a new seed): "Durin's plans for the next seam" at first, and later perhaps a second real
  hold. The finished hold keeps its save, read only (`quests.mine.canon`).
- **A choice before it's fixed:** until the companion's quest has begun, a later win at a higher rank can
  replace the snapshot ("Let this be the year that was?"). Once the quest starts, it's fixed.

---

## Sylvara's quest: **Galewood** (the Moriquende)

### The hook

Gilden's airships need keels of light, strong wood, and the best is the Moriquende's old growth (galewood: the
heartwood of trees that grew where the wind never stops, near the ancient trees). **House Quarrender** (the
gnomes, airships, the Skyport) has hired a felling crew from the Wildwood, west of the wood: orc woodcutters, a
goblin warren paid in iron, and a gnome surveyor, Pellinor Gusk, with a licence from the Charterhouse that the
elves have never heard of. They come in through the parts of the wood your year left weakest.

It ties the Moriquende to Gilden's trade (Thessaly has opinions, and will try to sell the licence back to
Quarrender), and it's Sylvara's subject: patience against haste, what lives against what sells.

### Gated by her growth (like Thessaly's)

Sylvara's path is Entangle, Oakhide, Vine Whip, the outer rings, Water, then any element and Cleanse
(`PATHS.sylvara`).

- **Act I** opens once she has learnt **Oakhide** (her second lesson), and you're at Elfhome: Olwen asks for
  her. Before that, Sylvara only says "The wood is quiet. Too quiet for the season." as a place line.
- **Act II** waits for **Vine Whip** (her third): the felling camp is a fight against woodcutters, and Vine
  Whip is her answer to blades.
- **Act III** needs nothing more of her, but it needs the Varg's trust or the orcs' (below).

### Act I: The Living Wood

1. **Walk it.** The living wood opens (the map built from your year). Sylvara leads you through it; she has
   lines for its scars ("You burnt this. It will be green in forty years. That is not long."), and for each of
   the four ancient trees.
2. **The signs**, now on foot: felled galewood with gnome survey marks on the stumps, a goblin snare line, orc
   boot prints, and a talan whose Seer saw lights in the west.
3. **The Varg.** If your year left a pack standing, they come to you (if you harried them hard, warily). The
   pack's alpha, **Hrothna Greyjaw**, talks: the felling crew has been driving the deer out, and her pack is
   hungry. She'll help if you feed the pack (a hunt with them on the map: a field fight against a boar's sounder
   or a goblin hunting party), or for a hide from the felling camp's stores later.
4. **The goblins.** A warren your year left (or a new one the crew brought) is raiding the wood for the crew.
   Fight them (a field battle at the warren mouth), or bargain: goblins can be bought, and the crew pays them in
   iron you could out-pay.

### Act II: The Felling Camp (the Wildwood edge)

A new map off the living wood's west edge (built by a normal generator): the crew's camp, sawpits, a timber
slide down to a river, a gnome surveyor's tent and an orc chieftain, **Grunna Barkcleaver**, who isn't evil:
her people were paid in good Gilden silver for trees no one seemed to own.

Three ways in, any order:
- **Fight** the camp (a field battle, woodcutters and goblins and the surveyor's clockwork guard).
- **Talk to Grunna**: she'll leave if someone pays what Quarrender would have, or if the elves' claim is
  proven (the licence's flaw, below).
- **Sylvara's way:** by night, Entangle the timber slide and Vine Whip the sawpit ropes, so the felled galewood
  slides into the river and away (a short dialog-beat sequence like Thessaly's break-ins).

The surveyor's papers show the licence was sold by the Charterhouse to Quarrender over land "uncharted and
unclaimed": nobody in Gilden knew the elves had a Warden.

### Act III: The Charter of Roots

At the Charterhouse in Gilden (with or without Thessaly), or at the camp itself with Quarrender's agent, the
ending is the player's choice:

| Ending | What you do | Result | Regard |
|---|---|---|---|
| **The Wood Unbroken** | drive the crew off and burn the licence | no galewood leaves the wood; Quarrender Cold; the Varg and the elves stand together | Sylvara Devoted, Durin +1, Thessaly −1 |
| **The Deadfall Licence** | broker a deal: Quarrender buys only fallen galewood, under the Warden's mark, and Grunna's people become the wood's paid foresters | the wood gets an income and orc foresters; Quarrender Trusted +1 | Sylvara Warm (+2), Thessaly +2 ("A deal, at last") |
| **The Sold Glade** | let them have the western glades for a fee to the elves | money; part of the living wood is felled on the map for good | Sylvara Bitter (−3); Thessaly +1 |

Either of the first two puts the **Wildwood** on the world map as a place you can travel to (its Varg and orc
tribes, `docs/world-design.md`, "The wider world"). Sylvara's reward: a lesson she couldn't learn before (the
seventh step on her path, a new signature: **Rootsong**, a ritual that heals the party over three rounds while
she can't move, in the spirit of tending the ancient trees), and a topper (a galewood staff head).

---

## Durin's quest: **The Ledger of Grudges** (Anvilmoot and the Delve)

### The hook

Every dwarf hold keeps a Ledger of Grudges; Durin's own family's is in the Thane's archive at Anvilmoot, and
one grudge in it is against **Durin himself**: three hundred years ago his grandfather sealed the Stoneheart's
first delve and left a crew below (the "first delve" the Mason's Eye books hint at). The Thane, **Or Khanvil**,
has never struck it out, and that's why Durin delves at Stonedeep and not at Anvilmoot. With your hold built and
renowned, Durin wants it struck out.

### Gated by his growth

Durin's path is Steelhide (Stonehide), Rockfall, Stonesoul, the outer rings, Water / Ice, then Cleanse /
Arcane (`PATHS.durin`).

- **Act I** opens once he has learnt **Rockfall** (his second lesson) and you're at Anvilmoot with your good
  name at Welcome (the Thane's hall open).
- **Act II** waits for **Stonesoul** (his third): the old delve is full of the stone that fights back.
- **Act III** needs your Stoneheart Hold to have been finished (any rank from Hold of Renown).

### Act I: Your Hold (walk the Delve)

1. **The hold you built**, walkable (the Delve maps above). Durin shows you round, proud and grumbling; your
   crew greet you by name. The Thane's assessor, **Brannagh Tolvar**, comes to judge it (your Assay stars and
   the Mason's Eye read aloud), because a grudge can only be struck out by a deed of equal weight, and Durin
   means the hold to be that deed.
2. She says it isn't enough: a hold, however fine, doesn't bring back the crew his grandfather sealed in. The
   grudge says "left below". So: go below.
3. **The crew's errands:** a few small things in your own hold first (a dwarf's grudge to settle, a flooded
   room to drain on foot, a loose elemental in an old tunnel to bind with Durin: a field fight, Durin binds at
   half HP as in the Delve's own fights).

### Act II: The First Delve

Under your Heartstone (or through the Greyhorn, if your Heart was sealed: the way in differs by your ending),
the old delve, three hundred years shut: a hand-made map (a normal generator, like `bt_cavern` grown into a
dungeon), its tunnels in the old style, collapsed in places, and the stone awake.
- Stonewakes and shard-wights (the Delve's fighters), cave-ins you see coming by the cracks, pockets of water.
- The sealed crew's **last camp**, their own small Ledger (who wronged whom while they waited), and their
  bones.
- **Not all dead:** one of them, **Kael Ironvein**, became a stonewake's binder and lives on in the rock,
  half dwarf and half stone. He hates the family that sealed him in. A duel (`screen:'duel'`), or Durin talks
  him down (regard Warm or better), or you bind him (Durin's binding at half HP, a hard fight).

### Act III: Struck Out

Back at the Thane's hall, with the bones (or Kael himself). The ending is the player's choice:

| Ending | What you do | Result | Regard |
|---|---|---|---|
| **The Bones Brought Home** | carry the crew up and give them a place on your hold's Wall of Remembrance | the grudge is struck out; Durin's family name is clean; Anvilmoot's good name +5 | Durin Devoted |
| **Kael's Grudge** | bring Kael up alive and let the Thane hear his side | the grudge stands, but a new one is written against the grandfather, not Durin; Kael joins your hold (a stroller there, who teaches the old binding) | Durin Warm (he grumbles, but "it was the truth, and the truth's a debt") |
| **The Ledger Burned** | have Durin tear the page out | a dwarf never forgives that: Anvilmoot's good name to Known, the hall closed for a while | Durin Steady (relieved and ashamed), Sylvara −1 |

Durin's reward: the Old Binding (he binds any Echo or elemental foe at half HP in field battles, not only in the
Delve's own fights), a seat for your hold on Anvilmoot's Moot, and a topper (a rune-stone staff head).

---

## Build order (when the user agrees)

1. **MapBuilder in the browser** (one guard) and runtime map ids (`wood`, `delve:<z>`), built from snapshots.
2. **The living wood**: hex-to-patch generator, its scars, the ancient trees, Varg / goblins / orcs from the
   final state; the canon snapshot and Olwen's Glass for replays.
3. **Sylvara's quest** (`js/explore_sylvara.js`, like `explore_thessaly.js`), the felling camp map, endings.
4. **The walkable Delve**: tile-to-map generator, furniture, the crew as strollers; stand-in art first, prompts in
   `docs/art-prompts.md`.
5. **Durin's quest** (`js/explore_durin.js`), the First Delve map, Kael.
6. Banter: Sylvara and Durin each have lines in the other's quest (stone and root).

## Open questions (the user's to answer)

1. **Replays:** first win fixed, later runs as visions (Olwen's Glass, Durin's next seam)? Or should a better
   later win be allowed to replace the map until the quest starts (as proposed), or always?
2. **Sylvara's antagonist:** a Gilden house (Quarrender) felling the wood, as above, or something older from the
   Wildwood (a sickness in the ancient trees, a rival elven Warden)?
3. **Durin's quest:** the family grudge and the sealed first delve, as above, or something tied more to
   Anvilmoot's badgers and the Moot?
4. **Size of the walkable Delve:** one map per layer at 2 × 2 (proposed), or the whole hold as one map with only
   the rooms?
5. Your message ended at "For"; was there a third quest you wanted (Wil / Nell's, perhaps)?
