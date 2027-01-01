# Sylvara's and Durin's own quests (design, December 2026)

The user's brief: Thessaly has a quest you can only finish once she's levelled (The Gilded Daughter, gated by her
lessons, `docs/gilden-design.md`); Sylvara and Durin need quests as good. Sylvara's revolves around the
Moriquende, Durin's around Anvilmoot or the Delve. The user's ideas:

- **Sylvara:** once you've won the Moriquende year, you can walk about the Moriquende on a real map: talk to the
  Varg, fight the goblins. The worry: that fixes the wood, so the year can't really be replayed, unless a replay
  is understood as gaming out a scenario.
- **Durin:** a won Delve turns your mine into a real walkable map. Possibly tricky: is it possible?

The walkable Delve and the walkable wood are built ("As built"); the quests themselves aren't yet.

## Status and order of work (tracked on GitHub)

The user's order (December 2026), one at a time, each finished before the next:

1. **The walkable Delve** (a won Stoneheart Delve becomes a map per layer). Jobs 1–2 built (see "As built").
2. **Sylvara's quest, Galewood and Briar** (the living wood first, then the quest). The living wood and the Briar are
   built (see "As built"); the quest itself is next.
3. **Durin's quest, The Ledger of Grudges**. Not started.

Progress is ticked off on the GitHub tracking issue, [#384](https://github.com/Compute101/WizardsDuel/issues/384); the details stay here.
Keep both current: when a step lands, tick the issue and add an "As built" note here.

---

## Is it possible? (both: yes)

### The engine side

Every walkable map is data: ground letters per row, placed pieces, spawns, exits, blocks, glows, Echo groups
(`toJSON` in `tools/mapgen/builder.js`). Maps are normally built by Node generators, but rooms are already built
**at runtime** from a seed (`ExploreRooms.build` → an ordinary map object), so a map built in the browser from a
save is not new ground. `MapBuilder` needs only `js/explore_pieces.js`, which the game loads already, so it can be
wrapped to load in the browser too (one `module.exports` / `window` guard). The new maps get ids like
`delve:<z>` and `wood`, built on entry from the save and kept in `mapCache` like any other.

### The Moriquende → a walkable wood (the user's plan: a map per hex)

**Every hex is a map of its own, about Wrenford's size** (58 × 47 tiles), so the wood is big: 90 walkable maps
(the lake hexes aren't walkable; the Elfhome hex is Elfhome's own map, which exists). The maps aren't stored
per hex. **Each terrain has a few preset maps**, built once by a Node generator like every other map
(`tools/mapgen/wood_hex.js` → `maps/wd_<terrain>_<n>.json`: woodland, old growth, glade, hills, marsh and crags,
two or three of each, about 15 files). A hex's preset is picked from its key (a hash, so the same hex is
always the same map and nothing is saved for it), and **the year's features are painted on** when you walk in:

| The hex's state (from the year's snapshot) | Painted on the preset |
|---|---|
| `felled` | stumps and log piles in its `fell` areas, the trees there taken out |
| `burnt` | ash ground (`a` / `e`) and dead trees over part or all of it |
| `thicket` (a Ward) | bramble pieces that block, across its paths |
| `talan` (a sentry post) | `efTalan` at its `post` spot, with a Seer to talk to |
| one of the four ancient trees | the great tree at its `centre`, with lore and Sylvara's lines |
| a Varg den, goblin warren, orc camp left at the year's end | the den / warren / camp at its `lair` spot, and its people |
| deer, boar (`game`) | a herd grazing in its glades |
| the Briar (Sylvara's quest, Act III, below) | thorn ground and briar walls spreading in by stage |

Each preset marks those spots in its JSON (`slots`: `fell`, `post`, `centre`, `lair`, `herd`, the `briar`
fronts), so painting is placing pieces at marked places, not generating. What's saved is only the snapshot of
the year (about 91 small records, already in the save) and what the quest changes.

**Getting about:** hexes here are pointy-topped (`js/forest.js`), so each has six neighbours: east and west
exits on its side edges, north-east / north-west on its top edge's halves, south-east / south-west on its
bottom's. Walking off one edge enters the neighbour from the matching side (a lake or the wood's edge has no
exit there; the west edge of the outer hexes leads to the Wildwood, later). The wood is eleven hexes across,
so crossing it is a long walk; the **wood's map** (the forest screen's hex map, read only) shows where you are
on 🗺. You walk it: no shortcuts between hexes (the user's call, like the roads between towns).

So a year where you burnt the north-east and left a goblin warren by the marsh **looks like that**, and a
whole hex you burnt is a whole map of ash. That is the reward: the strategy game's consequences become a place.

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

**What makes it tricky:** art. The Delve is drawn in canvas until tile art arrives (it has since: `docs/art-prompts-archive.md`),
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

## Sylvara's quest: **Galewood and Briar** (the Moriquende)

### The hook

Gilden's airships need keels of light, strong wood, and the best is the Moriquende's old growth (galewood: the
heartwood of trees that grew where the wind never stops, near the ancient trees). **House Quarrender** (the
gnomes, airships, the Skyport) has hired a felling crew: orc axemen from the Harrow's roving bands (paid in
Gilden silver), a goblin warren they bought with iron once inside, and a gnome surveyor, Pellinor Gusk, with a
licence from the Charterhouse that the elves have never heard of. They come **from the east, up the West Road**
(the way the year's orcs came, and the way the timber will go: east to Wrenford, then down the Ore Road to
Gilden), and cut across the wood through the parts your year left weakest, making for its **western edge**,
where the best galewood grows in the sea wind off the Sunset Ocean.

**Which way is which** (so the story stays straight): the Moriquende sits between Wrenford (east) and the
Wildwood (west, the wild forest with no Warden; `docs/world-design.md`, "The wider world"). People, axes and
money come **from the east**; the danger that wakes in Act II comes **from the west**. The crew are fellers,
not refugees: they came for the trees.

It ties the Moriquende to Gilden's trade (Thessaly has opinions, and will try to sell the licence back to
Quarrender), and it's Sylvara's subject: patience against haste, what lives against what sells.

### Gated by her growth (like Thessaly's)

Sylvara's path is Entangle, Oakhide, Vine Whip, the outer rings, Water, then any element and Cleanse
(`PATHS.sylvara`).

- **Act I** opens once she has learnt **Oakhide** (her second lesson), and you're at Elfhome: Olwen asks for
  her. Before that, Sylvara only says "The wood is quiet. Too quiet for the season." as a place line.
- **Act II** waits for **Vine Whip** (her third): the felling camp is a fight against woodcutters, and Vine
  Whip is her answer to blades.
- **Act III** waits for **the outer rings** (her fourth): the Briar Queen is the strongest foe in either quest.

**Upping the ante** (the user's): the felling crew is only the first threat. The galewood on the wood's
western edge isn't just good timber: its roots are the last thing holding back what lives in the Wildwood
beyond. The crew's felling breaks that, without anyone meaning it to. Act II ends with the crew's camp overrun
by the briar, and Act III is the real danger.

### Act I: The Living Wood

1. **Walk it.** The living wood opens (a map per hex, painted from your year). Sylvara leads you through it; she has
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

### Act II: The Felling Camp (the wood's western edge)

A map of its own in one of the western hexes, where the wood meets the Wildwood (a normal generator): the crew's camp, sawpits, a timber slide down to a
river, the surveyor's tent and an orc chieftain, **Grunna Barkcleaver**, who isn't evil: her band were paid
in good Gilden silver for trees no one seemed to own, and the Harrow has nothing left worth felling.

Three ways to stop the felling, any one will do:
- **Fight** the camp (a field battle: woodcutters, goblins and the surveyor's clockwork guard).
- **Talk to Grunna**: she'll leave if the elves' claim is proven (the surveyor's papers show Quarrender's
  licence was sold over land "uncharted and unclaimed"; nobody in Gilden knew the wood had a Warden), or if
  someone pays what Quarrender would.
- **Sylvara's way:** by night, Entangle the timber slide and Vine Whip the sawpit ropes, so the felled galewood
  slides into the river and away (dialog beats, like Thessaly's break-ins).

**The turn.** However it goes, the stumps of the westernmost galewood have been bleeding sap all week, and the
Seers on the west side have seen the Wildwood move. Sylvara knows what it means before anyone else: "Those
trees were holding something. We have let it go." That night the camp is overrun: thorns burst out of the felled galewood's stumps, and
briar-things (thornlings: goblin-sized, fast; a briar-hulk: slow, huge, roots you) come for everyone. A
three-way field battle becomes one side: you, the crew and Grunna against the briar. Survivors (Grunna
among them, if you treated her fairly) flee into the living wood.

### Act III: The Briar Queen

**Who she is.** **Ysbail**, once Warden of the Wildwood, as Sylvara is of the Moriquende, and Sylvara's elder
in the old house: the two tended trees together four hundred years ago. When the Wildwood's elves dwindled she
would not leave it untended, and she bound herself to its roots to hold it alone. She held it for three
centuries, and it changed her. Now she is the wood's will with nothing to check it: no Varg, no goblins, no
orcs, no axes, no fire, only the briar, everywhere. The galewood the felling took near the west edge were the
roots that held her binding; she is coming east to "keep" the Moriquende as she kept her own.

She is Sylvara's dark mirror: a Warden who wouldn't let the balance happen. That's what the Moriquende year was
about, so the quest closes the loop.

**How the Briar spreads (per hex, then within each hex's map).** The wood is still the year's hex grid
underneath, and the Briar is tracked there: each hex has a **briar stage**, 0 to 3, the only thing saved for it
(`briar` on the hex's record in the snapshot). Because every hex is a whole walkable map, the stage says **how
far into that map** the briar has come, and from **which side**:

- **Which side:** the briar comes in across the edges a hex shares with briar-held neighbours (stage 3), or with
  the Wildwood for the westernmost hexes. On the map those are its exits: a hex with briar to its west and
  south-west is overgrown from its left side and bottom-left.
- **How far:** each preset map knows every tile's distance from each of its six edges (worked out when the map
  is built, not saved). Stage 1 paints thorn ground and a few briar clumps on tiles within a quarter of the map
  of the briar's edges; stage 2 the half nearest them, with briar walls across the paths (you can still go
  round, or burn or dispel a way through) and the hex's people gone (they turn up in the next hex east, if
  there's room); stage 3 the whole map but one narrow path: the exits on its far side are shut, thornlings
  roam it, and the hex counts as briar-held for its neighbours.
- **The clock:** every **3 game days** spent in the Moriquende (only while you're in the wood; elsewhere it
  waits), each hex touching the briar goes up a stage. So it grows along a front, a few hexes at a time, rather
  than racing down one line. A hex never jumps a stage while you're standing in it: it changes on your way in
  (a toast says so: "The briar has crept further in from the west.").
- **Pushing it back:** stage 1 and 2 hexes can be pushed back a stage by hand: burn or dispel the **briar
  hearts** on that map (one per stage, painted at the front's deepest point; Fire works, but sets the wood
  alight round it, as in the year), or win the field battle when thornlings come out of the front (**Hold a
  front**, below). A stage 3 hex can only be taken back by beating Ysbail.
- **What's lost:** hexes the Briar held at the end stay scarred (dead trees, thorn stumps) in every ending
  except the Unbinding, where they green again over game weeks.

1. **Rally the wood.** The things your year left alive are your allies now, and how you played the year shows:
   - **The Varg** (if a pack stands): Hrothna's pack fights in the last battle and scouts the briar's fronts.
   - **Grunna's band** (if you treated her fairly in Act II): orc axes, the only thing briar-hulks fear.
   - **The goblins** (if a warren stands and you bargained): they know the Wildwood's tunnels, a way in that
     skips one briar front.
   - **The Talons** and Seers from your sentry posts: a ranged seat each.
   - Each one you win over is a seat in the final fight. A year that wiped out the Varg and the goblins leaves
     you few friends: the extermination you didn't need comes back to bite.
2. **Hold a front.** In any hex at stage 1 or 2, thornlings come out of the briar's side of the map in waves
   (a field battle on that hex's map); win and the hex goes back a stage and its clock restarts.
3. **The heart of the briar.** Into the Wildwood (a new map: the briar's heart, a dead grove of galewood ringed
   by thorns, the bound Warden grown into the oldest tree). The fight: Ysbail (a wizard: Earth and Dark,
   Entangle that holds two, a briar ward that regrows each round unless burnt or dispelled, and thornlings
   rising round her) with your rallied allies. Fire burns her briar but spreads (as in the forest game:
   Fire in the wood has a price).

**The endings** (the player's choice at her fall, Sylvara beside you):

| Ending | What you do | Result | Regard |
|---|---|---|---|
| **The Unbinding** | Sylvara and you cut Ysbail free of the roots (a ritual cast while the briar fights back) | she lives, old and frail, and comes to Elfhome to rest; the Briar withers; the lost hexes slowly green (painted back over game weeks); the Wildwood opens on the world map, its tribes free to come home | Sylvara Devoted |
| **The Wildwood Burns** | burn the heart grove | the Briar dies with Ysbail; the Wildwood is ash for a generation, the lost Moriquende hexes stay scarred; Grunna's band go back to the Harrow | Sylvara Bitter (−2), Durin +1 ("Fire's honest work"), Thessaly +1 |
| **Bound Anew** | bind Ysbail again, this time not alone: the Wildwood's tribes (the Varg you rallied, Grunna's band, the goblins) settle on its edge as her check, the way the year's balance worked | the Briar draws back to the Wildwood and stays there, a dangerous neighbour (a hook for later); the lost hexes stay scarred but stop spreading; Grunna's band stay as the wood's foresters | Sylvara Warm ("Balance is not peace. It will do.") |

**Sylvara never leaves** (the user's rule: she's a key character). No ending costs her as a companion.

Before the ending, the felling crew's question comes back: with the galewood gone, will Quarrender still buy?
After the Unbinding or Bound Anew, the **Deadfall Licence** can be struck at the Charterhouse (Quarrender buys
only fallen galewood under the Warden's mark, Grunna's band become paid foresters; Quarrender +1, Thessaly +2).

Sylvara's reward: a seventh lesson on her path, **Rootsong** (a ritual that heals the party over three rounds
while she can't move, as she tended the ancient trees), and a galewood staff topper.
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

## Build order (the user's order)

**1. The walkable Delve**
1. `MapBuilder` loadable in the browser (one guard), and runtime map ids (`delve:<z>`) built on entry and kept in
   `mapCache`.
2. The canon snapshot: the finished Delve's save kept read only (`quests.mine.canon`); a later, better win may
   replace it until Durin's quest starts; replays become Durin's next seam.
3. The tile-to-map generator: 2 × 2 tiles a Delve tile, rock as void with blocks, floors, walls, doors, pillars,
   wells, drains, rubble, engraving, the stair between layers as exits, rooms furnished from sheets 10–13 and 44,
   the Wall of Remembrance with the dead's names.
4. The crew as strollers (by name and trade, at work by day, in bed at night, a line each from the Ledger).
5. A way in: Stonedeep's panel (⛏ Walk your hold) alongside Go down into the Delve.
6. Art: stand-ins first; prompts for a cave-wall edge set per stone and dwarf furniture in `docs/art-prompts.md`,
   registered in `js/placeholders.js`.
7. QA: the sweep over every layer (every room and the stair reachable).

**2. Sylvara's quest**
1. The preset hex maps per terrain with their `slots` and edge distances (`tools/mapgen/wood_hex.js`).
2. Painting a hex from the snapshot (felling, ash, thickets, posts, ancient trees, lairs, herds); the six-way
   exits; the wood's map on 🗺; the canon snapshot and Olwen's Glass for replays.
3. The Briar: thornlings, the briar-hulk and Ysbail (stand-in art first), the briar stages and clock, briar
   hearts, holding a front.
4. `js/explore_sylvara.js` (like `explore_thessaly.js`): the three acts, the felling camp and the briar's heart
   maps, rallying, the endings, Rootsong and the topper.

**3. Durin's quest**
1. `js/explore_durin.js`: the assessor at your hold, the crew's errands, the First Delve map, Kael, the endings,
   the Old Binding and the topper.
2. Banter: Sylvara and Durin each have lines in the other's quest (stone and root).

## As built

**The walkable Delve, jobs 1–2 (December 2026):**
- **Maps built at runtime.** `tools/mapgen/builder.js` loads in the browser too (a UMD wrapper: `window.MapBuilder`
  = `{MapBuilder, T, P}`, after `js/explore_pieces.js` in `index.html`); the Node generators are unchanged and every
  map rebuilds byte for byte. `js/explore.js` keeps a registry of runtime maps by id prefix (`runtimeMap(prefix,
  build)`, `runtimeOf`, `forgetMaps(prefix)`): `getMap` builds one the first time (`build(id, rects)` returns a map
  object like a `maps/*.json` file) and keeps it in `mapCache`. `delve` is registered: `delve:<z>` (0 the Topstone … 4 the Heartstone) is built by
  `window.DelveMap.build(canon, z, rects)` (`js/delve_map.js`, job 3) from `quests.mine.canon`. Test hooks
  `Explore._runtimeMap`, `_forgetMaps`.
- **The hold that was.** `MineEngine.canon(S)` (`js/mine_engine.js`, `CANON_V` 1) is a read-only snapshot of a
  finished Delve: every tile with the fields that aren't its default (passing state such as `cr` left out, so
  rock keeps its ore, worked walls, engraving, pillars and rubble), the gate, the stair links and deep spots, the rooms with their stars, the crew living (name,
  sex, trade, bed, a few grudges), the dead, the Heart's centre and how it ended, and the ending. A 20-day sim hold
  is 24 KB against its 865 KB live save (`node tools/mine_sim.js 20 7 --canon <file>` writes one). `mineEnd` in
  `js/explore/world/minigames.js` keeps the first finished Delve as `quests.mine.canon` (`keepCanon`); a later one the Thane names
  higher is held as `quests.mine.canonOffer`, and Stonedeep's panel gets a third button, 📜 Let this be the hold
  that was (`#ex-wp-more`, `holdMore` / `worldMore` / `takeCanonOffer`), until Durin's quest has started
  (`canonFixed`: `quests.durin.started`). A worse finish is ignored. The Delve's ↺ says "Durin's next seam?" once a
  hold is kept (the hold stays walkable). Test hooks `Explore._canon`, `_keepCanon`, `_takeCanon`.

**The walkable Delve, job 3 (December 2026): the layers.** `js/delve_map.js` (`DelveMap.build(canon, z, rects)`,
loaded after the builder; runs in Node too) turns one layer of the canon into an Explore map, 2 × 2 Explore tiles a
Delve tile (`TILE`), so 72 × 52. Only floor joined to the gate (the Topstone) or a stair is part of the hold: a
hollow never broken into stays rock, and a layer nobody reached has no map (`build` returns null). Raw rock is void
and blocked (row runs merged into `blocks`), with boulders and spires along its faces (`ROCKS`); dug floor is ash
dirt `e`, a room's floor Anvilmoot flags `h`, soil a dirt lane `D`, standing water a pond `O`. Worked walls facing
the floor are `wallStone` (engraved: `amWallNiche`), pillars `pillar1`, rubble, crystal seams (glowing), cooling
magma as a lava crack with a glow. Built furniture by `FURN` (beds, cots, tables (a feast table in a dining hall,
tavern or the Great Hall), the mason's bench, saw bench, still, hearth, anvil, kegs, racks, the rune anvil, the
plaque), wells, drains, deepcaps on farm tiles and timbercaps on a grove's checkerboard (stand-ins: toadstools),
crates and sacks in a stockpile, a lantern in every room and here and there in the tunnels; each room's lore is
its name and stars (`ROOM_NAME`, `ROOM_LORE`), and the Wall of Remembrance's lists the dead by name and day. The
stair is an `amStair` on the link's centre with an exit to the other layer (`Down to` / `Up to`, spawns `st<i>a`
above and `st<i>b` below, on the nearest clear floor off its 3 × 3 well); the Topstone's gate is an exit to the
world map (spawn `gate`). The Heart (Heartstone) is a big crystal, its lore and glow by how it ended (`HEART_LORE`;
slain: rubble). Dark 0.75, dust, `arena:'mine'`, the Delve's quiet music below the Ironroots. A layer builds in about
2 ms. QA: `node tools/qa/delve.js <canon.json>` enters every layer in the game and checks the exits, spawns and every
floor tile can be walked to from where you arrive (sim holds of seeds 1, 3, 5 and 7 and a five-layer test hold:
all reachable, no errors). Test hook `Explore._setCanon(c)`. Doors are only a flagstone threshold, and rock edges are
straight until the cave-wall art (job 6).

**The walkable Delve, job 4 (December 2026): the crew.** Every living dwarf of the kept hold walks it, by name and
trade (`js/delve_crew.js`, `DelveCrew`). `DelveMap.crewLayers` gives each one a layer by day and one by night: by day
their trade's rooms (`TRADE_ROOMS`: the mason's workshop, the brewery, the forge, the tavern, the barracks…, on
their bed's layer if they have rooms there, else the shallowest), the miners spread over the reached layers from the
deepest; at night their bed's layer (no bed: they curl up by their work). A layer's map carries `crew` (each one's
work spots on it, beside their furniture or at the rock faces, their bed, trade and grudges) and `delve` (`floor`, a
row string per Delve tile, `exits` with the layer each leads to, `meals`). In Explore they're map people (role
`delve_crew`, `n.dw`, `n.src`): placed by `DelveCrew.place` in `setupMap`, moved by `DelveCrew.tick` each frame
(BFS over the Delve tiles; nobody blocks anybody). The day shift is 06:00–22:00 (`SHIFT`): by day they move between
their own few spots (picked by name) with a pause at each, now and then to the dining hall; when the shift turns
they hurry off: to bed, where they lie down on it and sleep (drawn lying, z z z), or to the stair and away to
their other layer, while those coming the other way walk in from it. A jump in the clock (sleep, a load) puts
everyone straight where they'd be (`settle`). Talking to one gives their name and trade and a line from the
Ledger: one of their grudges in their own words (`GRUDGE`), or a line of their trade (`SAY`); asleep, a snore. Their
faces are Anvilmoot's crowd (`dwarfSprite` in `js/explore/people/strollers.js`: by sex, the same one for a name, soldiers in the
guard's armour), so they use that crowd's art once it's drawn. `node tools/qa/delve.js` now also counts who's out
and moving by day, puts the clock over the end of the shift and checks everyone gets to bed, and talks to one
(sim holds: 15–16 of 16–19 out by day, all in bed by night).

**The walkable Delve, job 5 (December 2026): the way in.** At Stonedeep on the world map, once there's a hold
that was (`quests.mine.canon`), the panel has ⛏ Walk your hold beside the Delve and the guest-hall (`#ex-wp-walk`,
`canWalkHold` / `walkHold` in `js/explore/world/travel.js`): it enters `delve:0` at its gate. The gate's way out (`to:'world'`)
leaves you standing at Stonedeep on the world map (`roadAt`, as if you'd come by road), from where you can walk
in again, go down into the Delve or travel on. While you're inside, `hereLoc` is Stonedeep (`locationOfMap` maps
every `delve:` map to it), so a save there is at Stonedeep and loads back into the hold; the hold's buttons only
show when you stand at its gate (`atHold`), not on a look at the map from inside.

**The walkable Delve, job 6 (December 2026): its art, ready to drop in.** Every piece the Delve's maps borrow is
registered in `js/placeholders.js` (`piece_dv*`: a rock face per layer's stone in two variants, `dvFace<Stone>1/2`,
the worked wall and its engraved version, the pillar, the stairs down and up, stone and wooden doors on sheet 52;
the beds, bunks, tables, benches, still, hearth, forge, kegs, cot, rack, rune anvil, the memorial plaque,
timbercaps and deepcaps on sheet 53), with ready-to-paste prompts in `docs/art-prompts-archive.md` ("The walkable Delve
(sheets 52–53)"). `DelveMap.build` asks for each real piece first (`ART`, `STONES`, `art(id, standIn)`) and uses
the stand-in until it's in the atlases, so swapping in the art is cutting the sheets (`tools/cut_ruins_tileset.py`,
`ATLAS_NAMES`) and giving the pieces footprints in `js/explore_pieces.js`. Rock faces are drawn a whole Delve tile
wide so a row joins into one wall (the stand-in boulders leave the straight void edge showing between them).
Doors stand open in their doorway as a decal once the art is in; until then a doorway is plain floor. The crew's
figures are Anvilmoot's crowd (`am_walk_*`, already registered). Checked with fake pieces in every slot: all 29
real pieces get used on the five-layer test hold, and `tools/qa/delve.js` is unchanged with the stand-ins.

**The walkable Delve's art (December 2026): in.** The user's sheets 52 and 53, cut by `tools/cut_ruins_tileset.py`
(`RECTS52` / `RECTS53`), are used on every layer, with footprints and lights in `js/explore_pieces.js` and drawn
widths in `WIDTH` in `js/delve_map.js`. The sheet has **five** faces a stone, cut square and opaque so each fills
its tile; `ownFace` never puts the same one beside or below itself, and rock at a corner gets one too. Walls are
capped with their top course (`CAPPED`) so they fill the tile. A pillar stands on the room's floor and only its foot
blocks. A doorway walked north–south is the arch with its opening cut out (`CUT_OUT`), so people show through it;
one walked east–west has the leaf folded back against its north wall (`dvDoorSide`, `dvDoorWoodSide`, cut from the
same door with `KEEP`). Sleepers lie along the bed they're in (`bedKind`). `tools/qa/delve.js` on three sim holds
and a made-up five-layer one using all 50 pieces: no errors, every exit and floor tile reachable, everyone to bed.

**The Delve's goods and diggings on foot (December 2026).** The Delve screen's sheets 56 and 57 now draw the
walkable Delve and the First Delve too (`ruins56` / `ruins57` in `ATLAS_NAMES`). New ground letters: `r` rough rock,
`s` soil, `t` standing water, `x` magma (`delveTile` / `drawDelveTile` in `js/explore/map/ground.js`). The one rock, soil or water
square repeated showed as wallpaper, and turned over on every other tile it made ink-blot patterns, so each is laid
as feathered patches over 8 × 8 tiles (`delvePatch`); a pool has round banks you can stand on (`POOL_RIM`), the rock
throws a shadow on the floor, and a map's `wash` tints the rock to its layer. The rock shows its real ore veins
(`ORES` in `js/delve_map.js`; coal used to be drawn as a crystal seam), soil and obsidian faces; farms grow by crop and
age; stockpiles hold the hold's goods (`GOODS`); props, wells and drains have their own pieces. The First Delve's
cracked roof has three broken props under it, so it can be told from the door. The crew's figures (`js/crew_looks.js`)
are Anvilmoot's crowd for good, and stand in for Airkead, Dagna and Kael (`CrewLooks.person`) until theirs are drawn:
the user's rule is that ordinary people can share figures but a named character gets their own art.

### As built: the Briar

🧪 Test → 🌿 The Briar (`Explore.open({briar:true})`, its own save slot): a kept year (`maps/trial/briar.json`) nine
days after the Briar came, with Sylvara and Durin, and a menu: a hex at each stage, three more days, Ysbail.

- **The clock** (`js/briar.js`, pure; state `quests.sylvara.briar`): a hex the briar touches goes up a stage every three
  game days, only while you're in the Moriquende or Elfhome. The breach is in the middle of the western rim and widens a
  hex each way every six days. By day 21 about ten hexes are touched, by day 36 about 23, and it reaches the hexes round
  Elfhome about day 42–57, where it stops at stage 2. Elfhome itself is never taken.
- **On the map** (`overgrow()` in `js/wood_map.js`): stage 1 a quarter of the way in, 2 half with walls across the paths,
  3 all of it but the paths. Soured ground, canes, dying trees, thornlings on the paths (a hulk from stage 2). A hex at
  stage 2 is empty of its own people; those with a name (Seers, hamlet elves, the Varg) are in the next hex east and say
  what happened. Between two held hexes the way is grown shut, unless it's the way home of either.
- **Never walled in:** a hex thins its own thorns if they'd shut off a way out, a heart or a person.
  `node tools/qa/wood.js --briar <canon>` walks every hex at every stage over ten weeks (about 1,000 for three years).
- **Hearts:** one at stage 1, two at stage 2, none at 3 (so a held hex has to be won back from the hex beside it, or
  waited for: the quest's business). 🔥 Burn it (Fire) or ✂ Unravel it (a dispel), the real minigame; a miss brings three
  thornlings. All of a hex's hearts dead, it goes back a stage. Burning leaves the briar's side of the hex ash for good
  and costs one regard with Sylvara, once.
- **Holding a front** (🛡 on any thorns at stage 1 or 2): two waves at stage 1, three at stage 2, out of the briar's side,
  with a breath between to fall back. AI-played, a graduate with Sylvara and Durin: stage 1 won 4 of 4, stage 2 2 of 3.
- **Creatures** (`BRIAR_RULES` in `js/duel/fighters/creatures.js`, `kin:'briar'`): fire ×1.5, earth ×0.5, an orc's axe ×1.5 (`axe` on the
  Harrow's fighters). Thornlings move 4 tiles, hulks 2 (`move` in `fighters.json`); a hulk's blow roots 60% of the time,
  never two rounds running.
- **Ysbail** (`YSBAIL` in `js/explore_briar.js`): Strangleroot holds two who stand together, thornlings rise as her
  minions, her briar ward grows 5 a round up to 15 unless fire or a dispel found her that round. She fights with a hulk
  and two thornlings (`COURT`): alone she was no threat and fights ran to the round limit. Her numbers on the heart map are below.
- In any field battle, whatever stands in front of a fighter now turns see-through, not only what's in front of you.
- `node tools/qa/briar.js [walk|heart|front|queen]`, `sim <1|2|3> <fights>`.

### As built: Galewood and Briar

`js/explore_sylvara.js` (`SylvaraQuest`, state `quests.sylvara`), words in `dialogue/sylvara.md`, maps
`tools/mapgen/galewood.js`. It opens with Olwen once the year in song is kept, Sylvara is with you and has learnt
Oakhide; the camp needs her Vine Whip and the last march her outer rings.

- **Where things are** (`places`): worked out from the kept year. The camp lies west of the hex in the middle of the
  western rim; a numbered stump, empty snares and a Seer who's seen lanterns lie on the way to it, starred on the
  wood's map (🗺). Old Skrit's warren is the nearest your year left (or the snares' hex).
- **Act I:** the three signs in any order, then Old Skrit: outbid Quarrender (15 shillings, 5 with Thessaly reading her
  contract) or fight. Bought, the goblins let you be. A hungry Varg pack, if the year left one, wants a boar hunt.
- **Act II, the camp** (`wood:camp`): fight Grunna's band; show her what the licence really says (Pellinor Gusk will
  let you read it); pay her 4 crowns; or cut the slide loose by night (two choices, and wrong is a fight). The briar
  comes up through the stumps that night whichever it was. Get the fellers out first and Grunna owes you; hold the path
  and she's gone. The camp is grown over for good.
- **Act III:** the Briar's clock runs. Up to four sorts of friend in Elfhome: the Talons always, Grunna, the Varg and
  the goblins if you earned them (`RALLY`; seven more fighters at most). Skrit knows a tunnel straight to the camp. The
  camp's west side leads to the heart (`wood:heart`).
- **Ysbail's court** is a hulk and two thornlings, a little bigger with two friends or more. Played by the AI, rested
  (a graduate, Sylvara, Durin, no draughts; small samples): with no friends 5 wins in 8 finished fights (one more
  ran out of time), 18–33 rounds; with one, two or four friends 7 of 7, 7–17 rounds. A lost fight costs the usual
  wounds and she waits.
- **Act II's fights**, the same way: Grunna's band 6 of 6 (all recruits; 5 of 6 once orcs wore armour), the night's thorns 3 of 3 with her people
  got out first and 3 of 3 holding the path.
- **The endings:** cut her free (dispel, ward, dispel, a miss costs HP, not the ritual), and she sits by a window in
  Elfhome; burn the grove, and she's gone; or bind her again with the four peoples as neighbours, whose names on the
  treaty depend on who came. Regard +5 / −2 / +1. Whichever it is, Olwen gives the galewood topper and Sylvara
  learns Rootsong.
- **Scars** (`Briar.end`, `weeks`, `scarOf`): the briar withers everywhere at once. Hexes it held stay dead trees and
  bare ground: after the Unbinding they grow back week by week, after the fire or the binding they don't.
- **Rootsong** (`compSpells` in `characters.json`, `aiRootsong` in `js/duel/ai/signatures.js`): Earth, Protection, 4 mana and
  upkeep: everyone on her side heals 4 a round (by ring) for three rounds, and she can't move meanwhile.
- **The Deadfall Licence:** afterwards (not if it burned) the Charterhouse in Gilden will strike an honest licence for
  fallen galewood: 3 crowns from Quarrender and a point of standing.
- **Left out:** the Wildwood isn't put on the world map after the Unbinding, as there's no map for it past the grove.
- `node tools/qa/sylvara.js [one|two|three|ends|song]`, `sim <fights> <friends>`, `camp|night|path <fights>`; `Explore._syl(stage)` jumps.

### As built: The Ledger of Grudges

`js/explore_durin.js` (`DurinQuest`, state `quests.durin`: `stage` none 0, hold 1, below 2, carry 3, hall 4, ended 5),
words in `dialogue/durin.md`. What differs from the plan above, or was settled in building it:

- **Names:** the assessor is **Dagna Tolvar** (Brannagh keeps the inn at Copperhythe). The nine are Bruni and Tosk
  Oakhand, Maddoc Reed-of-Iron, Ottla and Perrin Quernfoot, Stodd Lanternjaw, Vesna Underhay, Yrla Brightpick and Kael
  Ironvein; Durin's grandfather is Hadrin.
- **Gates:** Act I needs Rockfall, the Great Gate open (Welcome) and Durin with you; Act II needs Stonesoul. Once it
  has started, the hold you built is fixed (`canonFixed` in `js/explore/world/minigames.js`).
- **Act I:** Dagna at your gate, then her list: the mug (two of your own crew, by name, on the layers they work by day;
  it's Durin's), a drain (3 HP or a cast) and a stonewake on the second layer.
- **The door** (`dq:dur_door`) stands near the Heart if it was bound or slain, by your gate if it was sealed
  (`doorLayer`, `spotAt`). `delve:old` is `maps/first_delve.json` (`tools/mapgen/first_delve.js`, a letter plan run through
  `js/delve_map.js`), its stair leading back to that door.
- **The First Delve:** five groups of shard-wights and stonewakes; cracked floor where a roof comes down on you if you
  stand about (`FALL`: about 2 s, 5 HP; move on and it misses); the camp (the ledger, three places to wrap the eight,
  the tallied east wall and Hadrin's tunnel behind it).
- **Kael** (HP 45 before `MAIN_WIZ_HP`): a duel on the battle screen (an AI-played fresh graduate wins about 40%; losing
  puts you back in the camp), talk (the tunnel found and regard Warm), or a field fight where Durin can bind him.
- **Endings:** bones (good name +5, regard +5, a stone by your gate, a chair on the Moot), Kael's grudge (+2, +2, Kael at
  your gate) and burnt (good name to 3 and the Great Gate shut till you're Welcome again; Sylvara −1). All give the
  `runestone` topper.
- **The Old Binding** (`bindOf`, put on every field fight by `questBind`): two runes a fight, a weak Echo or an elemental
  one, a strong Echo two; one rune in your hold before Kael teaches him. Two free bindings of anything took two strong
  Echoes against you and Durin from 28% to 93% won; as adopted, about 30% to 66% (`node tools/qa/durin.js sim binding`).
- **Each other's quests:** Sylvara speaks in the First Delve, Durin at the felling camp and the Briar's heart; both have
  lines about the other's endings, and two more banter threads.
- **Art:** Dagna (the crew's mason), Kael (their miner, half turned to stone) and the topper are stand-ins (prompts `docs/art-prompts/durin.md`).
- 🧪 Test → 📕 The Ledger of Grudges (`maps/trial/hold.json`, a finished hold) starts any act. QA:
  `node tools/qa/durin.js [one|two|kael|ends|bind]`, `sim wake|kael|echo|duel|binding <n>`.

## Decided (the user's answers, December 2026)

1. **Replays:** the first win is fixed; later runs are visions (Olwen's Glass, Durin's next seam), and a better
   win may replace the snapshot until the companion's quest starts.
2. **Sylvara's threat:** the Gilden felling crew first, then a new, more dangerous threat to up the ante (the
   Briar Queen, above).
3. **Durin's quest:** the grudge story, as above.
4. **The walkable Delve:** one map per layer.
5. **A third quest** (Wil / Nell's): left for now.
6. **Sylvara stays:** no ending takes her out of the party (A New Warden, which did, became Bound Anew).
7. **The Moriquende's maps** (the user's plan): every hex a Wrenford-sized map from a preset for its terrain, with
   the year's features painted on, so little is stored.
8. **Walking the wood:** you walk hex to hex; the Talons don't lead you between sentry posts (that was only to
   save time on a long walk, and the user prefers walking).
9. **The year's orcs** are roving bands from the Harrow, come west for the wood's game and timber and going back
   east when harried (Sylvara's greeting and `docs/forest-design.md` changed; the minigame's rules unchanged).

## Still open

Nothing at the moment.


**The walkable Delve, job 7 (December 2026): the QA sweep.** `node tools/qa/delve.js` over ten kept holds (the
five from building it, the synthetic five-layer hold, and four fresh ones from `node tools/mine_sim.js 40 <seed>
--canon <file>`, seeds 11–14): 22 layers in all, from the Topstone alone to all five. Every layer built and entered
with no errors; every exit and spawn reachable from where you arrive, and every Delve floor tile walkable to
(25–408 a layer, none missed); talking to the crew worked in all ten. By day 11–19 of each crew were out and
walking (the rest on other layers); at night every dwarf out was asleep in a bed or by their work. The first run
counted only a third to a half asleep in five holds: not a fault, the check gave them 60 s and a layer is up to 36
Delve tiles across, over a minute's brisk walk. The check now waits until nobody is still on the way (up to 4
minutes) and reports who is. That completes the walkable Delve.

**The living wood (Sylvara's quest, jobs 1–2, December 2026):**
- **The presets.** `tools/mapgen/wood_hex.js` → 15 maps `maps/wd_<terrain>_<n>.json` (woodland 4, old growth 3, glade,
  hills, marsh and crags 2 each), 58 × 47 tiles, a way out on all six sides, and `slots` in the JSON: `exits`,
  `centre`, `post`, `lair`, `herds`, `fell`, `road` (the header of the generator says what each is). The distance
  from each side isn't stored: `WoodMap.edgeDist(map, side, x, y)` works it out (0 on that side, 1 right across),
  ready for the Briar.
- **The snapshot.** `ForestEngine.canon(S)` (about 3 KB: every hex's terrain, scars, posts and who stands in them,
  hamlets, trees, herds, packs, warrens, orc bands) is kept as `quests.forest.canon` at the first Wood in Song. A
  save that had already won gets it on its next visit to Elfhome.
- **Painting.** `js/wood_map.js` (`WoodMap`, no DOM, runs in Node) builds `wood:<q>,<r>`: the preset from the key
  (half of them mirrored; neighbours in a row never match), then stumps, ash and dead trees, thorn hedges, sentry
  posts, the four trees, the hamlets (the Herb Garden, the Shrine, the Lodge), dens, warrens, camps and herds. The
  West Road is flagged across the row it runs through and leads out to the world map from its eastern edge. A lake
  next door shows as its shore across the end of the path; the wood's own edge is overgrown.
- **Who's there** (`js/explore_wood.js`, words in `dialogue/wood.md`): Seers and Talons at their posts, who tell you
  what's in the hexes round about; hamlet elves; the Varg, who only talk so far; deer that graze and bolt; goblins
  and orcs, who chase you and are fought where they stand (back after `ECHO.respawnMs`). Sylvara, if she's with you,
  has a line for the first of each thing your year left, and one for each tree.
- **Ways in.** Elfhome has six paths out, one a side (`gates`); before there's a kept year they're shut, and say why.
- **The wood's map** opens on 🗺 / M in the wood: the year's hexes, brighter where you've walked, with a button for the
  world map. Read only.
- **Olwen's Glass** is the Watch Table once the year is kept: a year like any other, or three scenarios (`SCENARIOS`
  in `js/forest_engine.js`: orcs in spring, two warbands at once, a dry summer of fires). It pays nothing, costs no
  HP and never touches the wood; the best ending of each kind is shown. A plain year that ends in song with a better
  score is offered as the year that was, until `quests.sylvara.started`. The sim's `balance` bot gets The Wood in
  Song 46% of the time in a normal year, 46 / 51 / 60% in the three scenarios (200 games each), so the scenarios
  differ in kind more than in difficulty; the dry summer is a little easier for a bot that burns nothing.
- **Checks:** `node tools/qa/wood.js <canon>` builds every hex and flood-fills it (all exits, spawns, people and
  lairs reachable); `node tools/qa/wood_walk.js <canon> [part/of]` does it in the game. Both take a year from
  `node tools/forest_sim.js --canon <file> [seed]`. Three years, 263 hexes: no problems; one year walked in the
  browser: 87 hexes, no errors.
- **Not done yet:** the wood's own art (sheet 54, `docs/art-prompts/sylvara.md`).
