# Art prompts and placeholders

Two parts: **Placeholders** (art the game is using a stand-in for right now) and **More art** (ideas and house rules for new art).
Only what's still wanted is here: when art arrives and is in the game, move its entry (and its prompt, if worth keeping) to
`docs/art-prompts-archive.md`.

# Part 1: Placeholders

Every piece of art the game is using a stand-in for, what stands in now, and a ready-to-paste
prompt for ChatGPT (or any image tool) to make the real thing. When a new placeholder goes into the
game, add it here. When the real art arrives, drop the file where the table says, tell Claude, and
strike the row (the code points at the stand-in in one place, named in the "Used by" column).

**The placeholder registry** (`js/placeholders.js`, used by Gilden so far): each entry names the exact file the
real art goes to. Drop the file there and the game uses it on the next load, with no code to change; a map
piece is used once its sheet is cut and the map rebuilt (`node tools/build_maps.js`). `node tools/placeholders.js
todo` lists what's still standing in; `?placeholders` on the game's URL tags stand-in people on the map in pink.
Also wanted for Gilden's hired mages' battle sprites: `sprites/gilden/gd_hire_<ashcombe|varenne|quarrender>.png`
(facing right, like the roster's stills).

Prompts that have worked: attach the reference images named, generate **one figure at a time**, and
ask for a **flat pure green (#00FF00) background**, which the cutting tools key out. Keep green off
the figures themselves. Each section below opens with its **shared prompt**: section 1 for people,
section 2 for tilesets and battle backdrops.

---

## 1. People (sprites)

**Format:** full body, three-quarter view facing right, feet flat on the bottom edge, about 768 px
tall, pixel art in the house style. Painted in their **final colours** (nothing is recoloured, unlike
the hero base figures). Save as `sprites/folk/source/<file>`; a cutter (green keyed out, cropped,
768 px tall into `sprites/folk/<file>`, like `tools/cut_hero_figures.py`) is written when the first
files arrive.

**Shared prompt** (attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`
as style references; replace `[DESCRIPTION]`):

> Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
> the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. This
> is [DESCRIPTION]. A human, ordinary proportions. Hard pixel edges, no glow halo around the figure.
> Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the
> ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.

Every person once listed here has arrived (Wrenford's guides, the ostler, Hollowmere's market folk, the Year's
people, the Boxing Club, Gilden's people and house wizards). Add a row here for any new stand-in:

| File | Who | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|

The Bulldogs use the halberdier (`sprites/halberdier.png`), which fits. Clemency's Echo in the finale
is done (`sprites/echoes/clemency.png`, fighter `echo_clemency`).

The fat Bulldogs, the seated students, the lecturers and the examiner are done (prompts in the archive).

---

## 1c. The Stoneheart Delve's battle figures

The duels you lead in Durin's mine (`docs/mine-design.md`, "As built (step 4)") use stand-ins: the
Echoes' Earth art for the elementals, the Echoes' Fire art for the ember-wake, the soldier shrunk to a
dwarf's height for the warrior, and the Quarry Ward's painting (an open quarry in daylight, not a mine)
for the backdrop. Same format and shared prompt as 1b above (black background, facing right, the figure
filling the height; the game sets the sizes in `fighters.json`).

| File | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|
| `mine_wight.png` | `sprites/echoes/earth_weak.png` | `fighters.json` `mine_wight` (sprite, face) | a shard-wight, a small earth elemental: a hunched figure of split grey granite slabs held together by nothing, jagged shards for fingers, two cold blue lights for eyes in a crack of a face, loose grit trickling from its joints. Lurching forward, claws out |
| `mine_stonewake.png` | `sprites/echoes/earth_strong.png` | `fighters.json` `mine_stonewake` | a stonewake, a great earth elemental, twice a dwarf's height: a hulking body of dark basalt boulders, moss and old tool marks on its shoulders, a seam of glowing pale-blue ore running down its chest like a vein, a slab of a head with deep-set glowing eyes, huge fists of rock. Stepping forward, one fist raised |
| `mine_crystal.png` | `sprites/echoes/earth_strong.png` | `fighters.json` `mine_crystal` | a crystal wight of the Glimmerdark: a tall, thin figure grown out of violet and white quartz, clusters of crystal points along its back and arms, light caught and glinting inside it, a face of faceted stone with a cold white glow. Arms spread, crystal claws |
| `mine_ember.png` | `sprites/echoes/fire_strong.png` | `fighters.json` `mine_ember` | an ember-wake of the Emberdeep: a bulky elemental of black cooling lava, its cracks glowing orange and yellow, smoke curling off its shoulders, molten drips at its fingers, eyes like coals. Hunched, heavy, a fist glowing hot |
| `mine_heart.png` | `sprites/echoes/earth_strong.png` at 1.6 height | `fighters.json` `mine_heart` | the Mountain's Heart, the great elemental at the root of a mountain: a huge hunched figure of living rock veined with glowing violet heartsilver, a slow pulse of light in its chest like a heartbeat, crystals and old roots grown into its shoulders, eyes like deep amethyst lamps. Rising up, massive and ancient |
| `mine_warrior.png` | `sprites/soldier.png` at 0.72 height | `fighters.json` `mine_warrior` | a dwarf warrior of the Anvilfells: short, very broad, a braided red-brown beard tucked into his belt, a round iron helm with a nose guard, a bronze scale hauberk over a padded jerkin, heavy boots; a big bronze war-hammer held in both hands and a round shield with an anvil emblem on his back. Planted square, ready to swing |

**Backdrop:** `backgrounds/mine.jpg` (1672 × 941, like the other arena paintings): *the underground
working of a dwarven mine by lantern light: a wide hewn gallery with square stone pillars and smoothed
walls carved with runes, rails and an ore cart, a rough tunnel mouth into raw rock at one side, glints of
ore in the walls, a floor wide enough for a fight in the foreground. Painted, moody, no people.* Then set
`arena:'mine'` in `leadFight` in `js/mine.js` and in the five `mine_*` entries in `fighters.json`.

## 1d. The Front Lines: the Tuskholders (and the Dominion)

The Front Lines (`docs/frontlines-design.md`) pits your Dominion squad against the **Tuskholders**: settled
orcs, pig and vegetable farmers on family holdings, with walled towns and their own faith (the ancestors and the
spiral), skilled miners and smiths who make good steel, and a standing host of real soldiers. **Their soldiers wear good
steel, with bone and fur over it as ceremony, well made and well kept** (the user's brief): not ragged raiders. Their captain is the user's art (Urzog, `sprites/frontline/urzog.png`),
whose more tribal look is the Spirit-Speakers' traditional dress. Everyone else stands in with the Moriquende's
raider orcs, who look like what the Tuskholders are not. Same format as the people above, with Urzog's sprite
attached as the style reference (`sprites/frontline/source/urzog.png`), black or green background; drop the files
at `sprites/frontline/<file>`, faces at `portraits/small/<id>.jpg` (registry: `js/placeholders.js`; the game uses
each as soon as it's there).

| File | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|
| `tusk_warrior.png` | `sprites/forest/orc_bigun.png` | `fighters.json` `tusk_warrior` | a Tuskhold warrior, a soldier of the standing host: a big green-skinned orc in a well-forged steel hauberk, with carved boar-bone plates and dark furs worn over it as ceremony, everything oiled, mended and well kept, a round steel-rimmed shield painted with a red spiral, a heavy bearded steel axe, ancestor beads braided into his hair. Disciplined, steady, not snarling |
| `tusk_spear.png` | `sprites/forest/orc.png` | `fighters.json` `tusk_spear` | a Tuskhold spearman: fine steel scale, a ceremonial wolf-fur cape pinned with a bone clasp, a long steel-headed boar-spear with a crossbar, neat braids with beads. Spear levelled, feet planted |
| `tusk_hunter.png` | `sprites/forest/orc.png` | `fighters.json` `tusk_hunter` | a Tuskhold hunter: a lean orc woman in a fur hood over a steel-ringed jerkin, a horn-and-steel bow drawn, a quiver of fletched arrows, a fine steel knife at her belt, a red spiral painted on her cheek |
| `tusk_guard.png` | `sprites/forest/orc_bigun.png` | `fighters.json` `tusk_guard` | a Hold-Warden, a veteran orc woman of a walled hold: polished steel plate with ceremonial boar-bone, a cloak of black bear fur, a steel helm crested with boar tusks, a tall shield with a red spiral, a spear. Grey in her braids, calm eyes |
| `tusk_militia.png` | `sprites/forest/orc.png` | `fighters.json` `tusk_militia` | a Tuskhold smallholder called out with the muster: a pig-farmer, short tusks, a tired weathered face, a linen smock under a quilted jerkin, muddy boots, a red family rag tied round one arm, a boar-spear taken down from over the hearth. Standing his ground, not charging |
| `tusk_boar.png` | none (it stays out of fights until it exists) | `fighters.json` `tusk_boar` | a war-boar of the holds, side on, facing right: a huge bristling black-brown boar with long curved tusks, a leather harness studded with bone, a red spiral cloth over its back. Head down, about to charge. As tall as an orc's waist |

**Prefect Corvel Sallow** (`portraits/small/prefect.jpg`, a 256 × 256 face; his lines show no face until it
exists): *a Brazen Dominion political officer: a thin pale man in a high-collared black coat with brass buttons and a
brass gorget engraved with crossed hammers, close-cropped grey hair, small round spectacles, a ledger under his arm,
a faint polite smile. Cold, tidy, bureaucratic.*

The Dominion's conscripts stand in with the soldier, archer and halberdier, which fit; Brazen Dominion versions
(brass-trimmed armour, crossed-hammer tabards) would be nice later.

## 1e. The Front Lines, Act II: Hallowmark

Act II (`docs/frontlines-design.md`, "Act II: the Hallowmark war") sends your squad west against **Hallowmark**,
which outlaws magic and shuts every wizard it catches in warded gaols, where they're made to craft weapons against
magic. Its soldiers are sober, pious humans in **grey surcoats** with a **snuffed-candle** badge (the Still Flame),
their gear **black wood and steel bound with silver wire and silver runes** (the prisoners' work). They stand in with
the halberdier, archer and knight now. Same format as the people above; drop the files at
`sprites/frontline/<file>`, faces at `portraits/small/<id>.jpg` (registry: `js/placeholders.js`).

| File | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|
| `hm_warden.png` | `sprites/halberdier.png` | `fighters.json` `hm_warden` | a Hallowmark warden: a stern human soldier in a grey surcoat with a white snuffed-candle badge over mail, a plain steel cap, holding a **silence staff**: a tall iron-shod quarterstaff of black wood wound with silver wire, faint pale runes along it that seem to dim the air round them. A small glass potion vial at his belt |
| `hm_crossbow.png` | `sprites/archer.png` | `fighters.json` `hm_crossbow` | a Hallowmark crossbowman: grey surcoat and padded jack, a heavy steel crossbow, a quiver of **enchanted bolts** whose heads are etched with pale glowing unweaving runes, a potion vial at his belt. Aiming, calm |
| `hm_captain.png` | `sprites/knight.png` | `fighters.json` `hm_captain` | a Hallowmark captain in **warded plate**: full steel plate inlaid with lines of silver runes, a grey tabard with the snuffed candle, a kite shield, a longsword, two potion vials on a bandolier. A gentleman officer, upright and courteous, utterly sure he's right |

**Their pieces** (one sheet, `sprites/ruins/tileset40_source.png`, the house rules for tilesets in section 2):
`hmGaolWall` (a length of grey curtain wall with silver runes in some blocks, about 220 px wide), `hmGaolGate` (a
gatehouse with a portcullis, LET THE FLAME BE STILL over the arch), `hmCellBlock` (a long low cell block with narrow
silver-barred windows), `hmWardStone` (a standing stone carved with pale glowing runes, about as tall as a wizard),
`hmWorkhouse` (a stone workshop with a forge chimney, racks of black staves outside). The Stillwater Gaol
(`tools/mapgen/hallow_gaol.js`) uses low walls, an arch, slate house backs and plain stones until they exist.

## 1f. The Front Lines, Act III: the Greatspine

The deep dwarves of the Greatspine (`docs/world-design.md`, the Mainland): they live deep under the mountains,
**loathe daylight** and set traps round their holds. **Their look comes from the old Moriquende Mardi's "Mole" dwarves**
(the user's, `Compute101/moriquende-mardi`: `DwarfColors.java`'s mole colours, the `CloakMole*` portrait hoods), put
into words:
**pale skin with a lilac-pink tinge** (#e29be3 in the old palette) that has never seen the sun, **pink eyes**,
**black hair and beards** (some grey), and **hoods**: ordinary deep dwarves wear a **pointed hood**, the men's in a
**drab colour** (grey, yellow-brown, light, mid or dark brown; the old game kept black back for nobles), the women's
in a **bright one** (red, blue, blue-green, green or white); nobles a **black hood edged in grey with a jewelled
clasp**, its top **stiffened into a tricorn built into the hood** (three upturned points, like an 18th-century
judge's tricorn grown out of the cowl; the user's favourite, from the old game's noble and royal hoods), the king
the same with a **gold circlet and a stone** across the brow (the old game drew every hood as a white template and
recoloured it, so white is rare: underground, white robes aren't practical); about
half wear a **cloth mask over mouth and nose** below the hood. Dark iron gear cut with faintly glowing blue runes;
shorter than a man (drawn at dwarf height, `spriteHeight` 0.72, like Durin). **Describe them in the prompt; don't
attach the old game's pixel art as a reference** (the user's call: it would pull the new art toward the old style).
The usual style references for the people above still apply. Same format as the people above; drop the files at `sprites/frontline/<file>`,
faces at `portraits/small/<id>.jpg` (registry: `js/placeholders.js`).

| File | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|
| `deep_warden.png` | `sprites/soldier.png` (dwarf height) | `fighters.json` `deep_warden` | a deep dwarf warden: pale lilac-white skin, pink eyes narrowed against the light, a black beard, a pointed drab-brown hood and a cloth mask over mouth and nose, dark iron mail scribed with glowing blue runes, a great round shield and a war-hammer |
| `deep_bolter.png` | `sprites/archer.png` (dwarf height) | `fighters.json` `deep_bolter` | a deep dwarf crossbowman in a pointed grey hood and face-mask, pale lilac skin, kneeling to aim a heavy steel crossbow whose bolts are cut with runes, a shuttered lantern at his belt |
| `deep_delver.png` | `sprites/halberdier.png` (dwarf height) | `fighters.json` `deep_delver` | a deep dwarf miner called up to fight: pale lilac skin, pink eyes, a grey beard, a pointed brown hood over a lantern-helm, leather apron over mail, a long-hafted war-mattock |
| `deep_thane.png` (optional) | `sprites/soldier.png` (dwarf height) | the named Thane-Warden in `js/front_lines.js` | a deep dwarf noble, the Thane-Warden: pale lilac skin, pink eyes, a long black beard in iron rings, a **black hood edged in grey whose top is stiffened into a built-in tricorn**, a jewelled clasp at the throat, rune-scribed black iron armour, a hammer raised to give an order |
| `prefect.png` | `sprites/folk/proctor.png` | `fighters.json` `prefect` | **Prefect Corvel Sallow** standing to fight: the thin pale man of the portrait prompt above (black high-collared coat, brass buttons, crossed-hammer gorget, round spectacles), holding a Stillwater **silence staff** of black wood wound in silver wire, a brass-plated vest under the coat |

**Their pieces** (one sheet, `sprites/ruins/tileset41_source.png`): `spWarnStone` (a standing stone with TURN
BACK cut in four scripts, about a wizard's height and a half), `spTrapRune` (a round carved trap-plate in the
rock, half under dust, faint blue glow, flat on the ground), `spHoldDoor` (a hidden door in a cliff face: a
straight seam and a small rune over it, about two wizards tall). The maps (`tools/mapgen/spine.js`) leave them
out until they exist.

## 1g. King Badgers (Albra's dwarves ride them)

From the user's old game, to be redrawn: a **King Badger** is a war-badger as big as a carthorse, side on, facing
right, the house style of the people above. A **wooden two-seat saddle frame** (a little railed howdah, iron
fittings) is strapped on its back, and **two Albra dwarves** ride it (Anvilfells mail, beards in iron rings): one
steers with reins at the front, the other sits behind with a crossbow or a hammer. The badger is broad, low and
heavy-shouldered, with the striped face, long claws and small fierce eyes. Nine coats, one picture each or one
picture recoloured, from the old game's two genes (colour by pattern). **Draw only the three patterns** (the user's
call: colours are swapped at runtime): **Soot** (heavy, deep-chested, strong), **Smoke** (lean, long-legged, quick),
**Tinder** (bright-eyed, alert, a brown belly), each in **plain neutral greys** (a mid-grey back, a light stripe, a
dark belly, mid hair) so the game can recolour White, Silver / Blue / Grey and Gold from them. Each pattern with the
saddle frame and riders, and without (for the pens); one **cub**. Files to come: `sprites/badgers/<pattern>.png`
(`soot`, `smoke`, `tinder`, `cub`); nothing uses them yet. The
plan (an established hold that breeds them, the Greatspine they came from) is `docs/badger-design.md`.

**Wild Spine badgers:** the same beast untamed in the Greatspine's snow, scarred, shaggier, no saddle; a huge old
boar badger for a boss.

**The deep dwarves' giant mole:** a mole the size of a King Badger, near-blind with tiny eyes, a pink star-shaped
nose, enormous spade-claws, velvety black fur, a harness of dark iron with blue rune-plates; a pale hooded deep
dwarf (see 1f) riding on its shoulders with a lantern.

## 2. Places (tilesets and backdrops)

### Tilesets

**Format:** loose pieces on one sheet, cut by `tools/cut_ruins_tileset.py`. Save as
`sprites/ruins/tileset<N>_source.png` (the next free number), then ask Claude to cut it and place the pieces.

**Shared tileset prompt** (attach two of the earlier sheets as style references, e.g.
`sprites/ruins/tileset_source.png` and `tileset4_source.png`; replace `[PIECES]`):

> Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
> sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). Loose separate pieces on a flat
> #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no
> shadows touching other pieces. The pieces: [PIECES]

| Sheet / pieces | What | Stands in now | Used by | [PIECES] |
|---|---|---|---|---|

Every earlier sheet has arrived (the Undercroft, the lecture theatre, Elfhome; prompts in the archive). Wrenford's own
sheet is still wanted: its piece list is in Part 2, 5b.

**Anvilmoot, the great hold** (planned; the King Badgers' home, `docs/badger-design.md`). The greatest of the three
Anvilfells holds of Albra's dwarves, the one the range is named for, where the holds meet: proud, prosperous, old,
**not ruined**. Grey granite dressed in big square blocks, carved knotwork and anvil emblems, bronze and copper
fittings gone green, red-and-gold banners, braziers and lanterns, snow on the high ledges, pines. Four sheets in the
shared tileset prompt's style (attach `tileset_source.png` and `tileset4_source.png`; a cottage is about 220 × 265,
a ground tile about 100 px), then a backdrop and the people. Nothing exists yet; the map would be
`tools/mapgen/anvilmoot.js`.

- **Sheet 42, the hold's face** (`sprites/ruins/tileset42_source.png`). [PIECES]: *the Great Gate: a huge pair of
  carved stone doors in a cliff face, an anvil and crossed hammers over them, two giant stone dwarf kings either side
  holding hammers, braziers burning, about four cottages wide; a length of cliff face (plain), a length of cliff face
  with a carved window row (lit at night), a cliff corner; a stone stair cut into the rock going up, and a landing; a
  terrace wall with a parapet; three dwarf houses built into the rock (a carved doorway and windows in the face,
  a turf-roofed porch, a chimney cut through the rock above); the Moot-Hall's front (a pillared hall cut into the
  mountain, a great round window, banners); a smithy with a forge glowing under a stone hood, an anvil, a quench
  trough; an ore-cart rail track (straight, curve, end) with two carts; a stone well with a bronze winch; a market
  stall with a striped awning; barrels of ale, a stack of ingots, crates of ore; a red-and-gold anvil banner on a
  pole; a carved standing stone of the founders; a bronze lantern post; snowy boulders, pines and a dead pine for the
  edges.*
- **Sheet 43, the badger pens** (`tileset43_source.png`): the stables of the King Badgers, **sized for beasts as big
  as a carthorse** (a stall door about 1.6 cottage-doors tall). [PIECES]: *a long stone stable range with three big
  stall doors (arched, iron-banded, one open showing straw inside), its end and its back; a single big stall, door
  open and door shut; a fenced paddock: stout timber rails with stone posts (straight, corner, gate open, gate
  shut); a straw-floored pen tile and its edges; a muddy pen tile; a feeding trough (stone), a water trough (stone,
  water in it), a hay rack; a muck heap with a fork stuck in it, a wheelbarrow of straw, a stack of straw bales;
  **the worm farm**: long stone beds of dark earth with fat pink giant worms (as long as a man's arm) poking out, a
  bed being dug, a bucket of worms, a covered worm shed; a saddle rack holding a two-seat badger saddle frame
  (a small railed wooden seat for two, iron fittings); a harness peg wall with reins and collars; a badger-sized
  bathing pool; the Badgermaster's lodge (a small stone house with a badger's head carved over the door); a notice
  board of cub records; a bucket of potions (green and red bottles in a crate).*
- **Sheet 44, inside the hold** (`tileset44_source.png`): rooms are built from the room sheets (10–13), so this is
  the dwarf furniture they lack. [PIECES]: *a carved stone throne for the Moot; a long feasting table with benches;
  a great hearth with an anvil carved over it; a row of dwarf beds in stone alcoves; a forge-hearth for a room; an
  ale barrel on a stand with a tap; a rack of hammers and axes; a cabinet of ore specimens; a tapestry of badger
  riders; a stone floor tile (dressed granite), a floor tile with a carved knotwork border, a red-and-gold rug; a
  wall piece of dressed granite, the same with a carved niche and a lamp, the same with a tapestry.*
- **Sheet 45, ground** (`tileset45_source.png`): *dressed granite paving and its edges and corners (a 3 × 3 set like
  the cobble set on sheet 3), snowy rock ground and its edges onto grass, a rough mountain path.*

**The Anvilmoot backdrop** (`backgrounds/anvilmoot.jpg`, 1672 × 941, the shared backdrop prompt, attach
`backgrounds/ruins.jpg`): *the badger paddocks of a great dwarf hold at the foot of a mountain: a cliff face cut with
carved windows and a huge carved gate behind, timber-and-stone paddock fences, straw and churned mud, stone troughs,
braziers, snow on the high ledges, a cold clear morning; no figures.* Where badgers get loose and are calmed.

**Anvilmoot's people** (the format of the people above; drop them at `sprites/folk/<id>.png`, faces
`portraits/small/<id>.jpg`): *`am_badgermaster`: the Badgermaster, an old broad dwarf woman with a grey braided
beard-plait and a leather apron over mail, a long goad in one hand and a bucket of worms in the other, scarred
forearms, a proud kind face; `am_groom`: a young dwarf stable hand with a pitchfork and straw in his hair; `am_rider`:
a badger rider in red-and-gold over mail, a crossbow on her back, a riding helm with a badger-stripe crest;
`am_thane`: the Thane of Anvilmoot, a stately dwarf lord in a gold-trimmed red cloak, a crown of anvils, a great
hammer of office.*

The King Badgers themselves are in 1g above (three pattern sprites in greys, recoloured by the game, a cub).

**The Tusk March** (`sprites/ruins/tileset39_source.png`; the generators `tools/mapgen/tusk_mire.js`, `tusk_scrub.js`
and `tusk_march.js` place each piece once it's cut, registry ids `piece_tm_*`): the Tuskholders' own things. Until
then their line is logs and stones, their farms are plots, pens and harvest, and the shrine stands in with the
wayside shrine. [PIECES]: *`tuskFarmhouse`: an orc farmhouse, low and thick-walled, rough stone below and timber
above, a turf roof with grass on it, a carved wooden boar's head over a round-topped door, smoke from the chimney, a
woodpile and a rain barrel; `tuskSty`: a small stone pigsty with a turf roof and a low doorway; `tuskPigs`: a fat
pink-and-black sow lying in mud with six piglets; `tuskBoar`: a big bristly boar rooting in the grass; `tuskSpiralShrine`:
a waist-high cairn of fitted stones with a big flat stone on top cut with a deep spiral, little offerings on it (bread,
a carved boar, beads, a lock of hair), small standing stones round it; `tuskPalisade`: a straight length of oak
palisade, sharpened stakes as thick as a man bound with iron bands, a plank walkway behind, a red spiral banner on one
stake; `tuskGate`: the gatehouse of Hollin Hold in the same palisade, two timber towers and a heavy gate; `tuskStakes`:
a short line of sharpened stakes in a bank of earth with a breastwork of stitched hides and boar bones behind it;
`tuskTotem`: a tall painted post topped with a boar skull, hung with feathers and red cloth; `tuskTent`: a soldiers'
tent of stitched hides on a frame of bone and poles, a red spiral painted on the flap; `tuskMarker`: a hunters'
way-marker, a boar skull on a short post with a red spiral painted on it.*

#### Wrenford's own art (sheets 37–38)

The rule: never reuse art that doesn't fit a place; make new art for it. Wrenford is a prosperous, well-kept
university town (Oxford in honey limestone), but most of its landmarks are Corvanthe's ruined-city pieces, mossy,
ivy-hung and bannered in the Collegium's purple. They stay on the map until their own art arrives (the town would
be empty without its library and church); this is what each is meant to be:

| Stand-in now (piece, from) | Meant to be | Real piece |
|---|---|---|
| `hall` (the Collegium's, purple banners) | the Remnant Library on Wide Street | `wrLibrary` |
| `temple` (Gloamside's, purple glass) | the University Church on Radwell Square | `wrChurch` |
| `bellTower` (mossy, purple banners) | the college gate towers (Founders', Orrin) | `wrGateTower` |
| `townhouse` (Spirewatch's, ivy) | the Examination Schools, and the Proctors' office | `wrSchools`, `wrProctors` |
| `watchTower` (burnt, smoking) | the Warded Laboratory in the Parks | `wrLab` |
| `lightningRod` (Spirewatch's, crackling) | the Laboratory's ward-posts | `wrWardPost` |
| `runeCircle` (glowing purple, floating stones) | the Laboratory's chalked testing circle | `wrTestCircle` |
| `orrery` (cracked, in rubble) | the Great Orrery on Radwell Square, kept wound and polished | `wrOrrery` |
| `scholarStatue` (mossy) | the Founders' busts and the Orrin Memorial | `wrBust`, `wrMemorial` |
| `bench`, `urn` (weathered, mossy) | benches and urns in the quads and gardens | `wrBench`, `wrUrn` |
| `jetty`, `boat` (the Drowned Quarter's, rotting) | the punt stage on the Wren | `wrPuntStage`, `wrPunt` |
| Hollowmere's cottages | the town's houses (still wanted from 5b): honey stone, slate roofs | `wrHouse*`, `wrBack*`, `wrSide*` |

**Prompt.** Attach `sprites/ruins/tileset_source.png` and `tileset34_source.png` (Gilden's houses) for the style and
scale. Replace `[PIECES]` with one sheet's list:

> Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached sheets. A
> prosperous, well-kept English university town in honey-coloured limestone with grey slate and lead roofs, like
> Oxford: clean stone, crisp carving, a little wisteria at most, no ruin, no moss, no purple banners, no glowing
> magic. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no grid lines,
> no dividers, no text, no shadows touching other pieces. The pieces: [PIECES]

- **Sheet 37, buildings** (`tileset37_source.png`): the Remnant Library, a domed round library like a rotunda with a
  columned porch and a lantern on the dome, about as wide as the attached palace; the University Church, a gothic
  church front with a tall traceried window of clear and amber glass and a slender spire; a college gate tower,
  square, three storeys, an arched gateway through the bottom with oak doors, a clock face and battlements; the
  Examination Schools, a grand two-storey hall with tall arched windows and steps up to the door; the Proctors'
  office, a narrow stone house with a lamp over the door and a notice of fines beside it; the Warded Laboratory, a
  small round stone tower with a copper roof, big leaded windows and brass vents, standing alone; three town houses
  in honey stone with slate roofs and painted doors, from the front, and the same three from behind and from the
  side.
- **Sheet 38, props** (`tileset38_source.png`): the Great Orrery, a large polished brass orrery of planets on arms
  on a carved stone plinth, taller than a man, the size of a small cottage; a stone bust of a scholar on a
  plinth; the Orrin Memorial, a tall stone figure of a robed magister with a staff on a stepped base and a bronze
  plaque; a wooden bench with iron ends; a stone urn of flowers; a brass ward-post, waist high, with a crystal on
  top; a testing circle of chalk glyphs on flagstones (flat, for the ground); a wooden landing stage with mooring
  posts; a punt with a long pole, moored; a sundial; a wrought-iron lamp post; a bookseller's stall; a handcart of
  books.

When they arrive: cut them with `python3 tools/cut_ruins_tileset.py` (`RECTS37` / `RECTS38`), set their sizes from a
map render with a test wizard (see `CLAUDE.md`, "Placeholder art"), and swap them in `tools/mapgen/wrenford.js`
where the table says. Each is a `piece` placeholder in `js/placeholders.js` (`piece_wr_*`).

#### Gilden, third pass (sheets 35–36)

Never reuse art that doesn't fit a place (the user's rule): if nothing suits, leave it out and ask for art here.
Gilden takes only the first town sheets (1–5), less the pieces that don't suit a rich port, and its own (29–34);
`tools/mapgen/gilden.js` refuses to build otherwise. What's still missing, and what stands in now:

| Stand-in now (piece, from) | Meant to be | Real piece |
|---|---|---|
| a slate merchant house (`gdHouse3`) | the Salt Purse, the dockers' tavern on the Ropewalk | `saltPurse` |
| a counting-house (`countingHouse`) | the Charterhouse in the Caravanserai | `charterhouse` |
| a blue merchant house (`gdHouse5`) | the Narrows Office, House Varenne's shipping office on the quay | `narrowsOffice` |
| nothing (Corvanthe's banners were taken out) | the three houses' banners at their palace gates | `bannerAshcombe`, `bannerVarenne`, `bannerQuarrender` |
| nothing | Vellacourt's bare banner pole | `bannerVellacourt` |
| nothing (the rubble walls were taken out) | the palaces' garden railings | `railing`, `railGate` |
| nothing (the Drift's kites were taken out) | the gnomes' wind kites and wind gauge on the Skyport | `windKite`, `windGauge` |
| nothing | something kept up on the mole by the Harbour Light | `moleFigurehead` |
| a house-marked crate (`crateScale`) | the quintessence strongbox going south under guard | `quintBox` |
| nothing (the Master stands by the Charterhouse) | the Charter Board, and the Narrows Office's sailings slate | `charterBoard`, `sailingsSlate` |
| the plain cart (`cart`, sheet 2) | copper ore come down the Ore Road | `oreWagon` |
| nothing (a Corvanthe well, far too big, was taken out) | a well for Exchange Square | `gdWell` |

**Prompt.** Attach `sprites/ruins/tileset33_source.png` and `tileset32_source.png` for the style. Replace `[PIECES]`:

> Top-down 3/4 view pixel-art game assets in exactly the same style and palette as the attached sheets. A rich,
> well-kept merchant port: clean paint, gilt and brass, no moss, no ruin, no snow. Keep every piece in true
> proportion to the attached sheets' buildings and props. Loose separate pieces on a flat #101217
> background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
> pieces. The pieces: [PIECES]

- **Sheet 35, buildings** (`tileset35_source.png`): the
  Salt Purse, a low two-storey dockside tavern, wider than a merchant house, tarred timber over a stone ground
  floor, small leaded windows, a hanging sign of a leather purse spilling salt, a coil of rope and a bench by the
  door; the Charterhouse, a solid three-storey stone hall with a wide arched cart gate, iron-studded doors, a
  balcony where the Master reads out the charters, a carved caravan wagon over the gate and the three houses'
  small shields under it; the Narrows Office, a narrow two-storey shipping office painted deep blue with a silver
  anchor sign and a bow window full of ship models.
- **Sheet 36, props** (`tileset36_source.png`): three silk
  banners on tall gilt-topped poles, about twice a door's height, one red with a gold flame over a hammer,
  one deep blue with a silver anchor, one violet with a gold winged scale; a fourth pole, bare, with a scrap of
  torn gold cloth and a coin mark half scraped off; a stretch of black wrought-iron railing with gilt spear-head
  finials on a low stone plinth, about chest high to a person, between two stone gate piers topped with urns, and a matching
  double gate; two gnome wind kites in brass and coloured silk flying from tether posts with winches, the kite
  high above the post; a brass wind gauge on a pole with spinning cups and a little propeller; a ship's
  figurehead (a crowned sea-queen) restored, painted and gilded, mounted on a clean stone plinth with a brass
  plaque; an iron-bound strongbox sealed with three red wax seals on a handcart, about knee high, with a glowing
  violet light through its keyhole, and a halberd stand beside it; the Charter Board, a big notice board under its
  own small slate roof, covered in charters with red and blue seals, about a man's height; a slate on an easel
  listing sailings in chalk; a city well-head in pale stone with a gilt wrought-iron crown, a pulley and a
  brass cup on a chain, a little brass coin-box on its rim, the rim about waist high to a person; a heavy wagon of green-streaked copper ore with iron-tyred wheels, about a man's
  height.

When they arrive: set each piece's `KIND_SCALE` by checking it beside a wizard in a map render (see `CLAUDE.md`,
"Placeholder art"), and swap them in
`tools/mapgen/gilden.js`. Each is a `piece` placeholder in `js/placeholders.js` (`piece_gd3_*`).

#### Gilden, second pass (sheets 32–34): arrived

All three sheets have arrived and are in the game (see `docs/gilden-design.md`, "As built"). The table and prompt are
kept as a record and as a model for the next city's set. Still borrowed in Gilden: the Salt Purse (Hollowmere's
tavern), the Charterhouse and the Narrows Office (the townhouse), the Skyport's kites and the mole's figurehead.

Gilden's first art is in (sheets 29–31: palaces, airship, warehouses, ships, stalls). Most of the rest of the city
still borrows pieces from Corvanthe's ruined districts, so its harbour looks abandoned, and some pieces are far too
big for it. What each stand-in is meant to be:

| Stand-in now (piece, sheet) | Meant to be | Real piece |
|---|---|---|
| the mossy, slime-hung `rowboat` from the Sunken Harbour (sheet 19), 3½ tiles long | the houses' lighters and jolly-boats, painted in house colours (`LORE.boats`) | `lighterRed`, `lighterBlue`, `lighterViolet` |
| `pilesRope` (drowned piles with a rope, sheet 19), as wide as a cottage | mooring piles at a pier's end | `pierPiles` |
| `postRing` (a tiny ring post, sheet 2) | iron bollards on the quay and piers | `bollard` |
| the small gallows-like `crane` (sheet 2) at each pier's root | a treadwheel dock crane (`LORE.crane`: two men walk inside the wheel) | `dockCrane` |
| the torn, burnt `awningRed` / `awningCream` / `awningPurple` (Cindergate) | the Fish Market's stalls | `gdFishStall`, `gdEelStall` |
| `lobsterPots1`, `netFrame1/2`, `nets` (mossy, from the Drowned Quarter) | clean nets drying on racks, lobster pots, fish crates | `netRack`, `lobsterPots`, `fishCrates`, `herringBarrels` |
| `watchTower` (ruined and smoking) on the mole | the Harbour Light, a working lighthouse | `harbourLight` |
| `hall` (purple banners, a book crest) | the Customs House, and the Guildhall | `customsHouse`, `guildhall` |
| `temple` (a purple gothic church) | the Gilded Exchange, gilt-domed | `exchange` |
| `seaGod` (mossy, half drowned) | the Old Man of the Narrows, a kept-up statue with coins in his basin | `seaGodStatue` |
| `watchTower` on Beacon Hill | the Sky Office | `skyOffice` |
| `stoneArch` | the Ore Gate, a city gate with towers | `oreGate` |
| `house3_dusk` (a broken cottage) | Vellacourt House, a palace shut up and stripped | `palaceShut` |
| `boat`, `scaffold1/2`, `rowboatWreck` | Fettle's Yard: a hull on the slipway | `slipHull`, `timberStack`, `tarBarrels` |
| Hollowmere's cottages on every street | Gilden's own merchant houses (tall, narrow, stepped gables) | `gdHouse*`, `gdBack*`, `gdSide*`, `countingHouse` |

**Prompt for sheets 32–34.** Attach `sprites/ruins/tileset29_source.png` and `tileset30_source.png` (Gilden's palace,
warehouse and stalls) so the new pieces come out in the same style and at the same scale. Replace `[PIECES]` with
one sheet's list:

> Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached sheets (the
> palace is about 760 px wide, the warehouse about 750 px, a market stall about 460 px). A rich, well-kept merchant
> port: clean paint, gilt and brass, no moss, no ruin, no snow. Loose separate pieces on a flat #101217 background,
> 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other pieces.
> The pieces: [PIECES]

- **Sheet 32, the harbour** (`tileset32_source.png`): three small rowing boats (lighters) afloat, each about 240 px
  long, hulls painted red, blue and violet with a house mark on the bow, oars shipped, no moss; a pair of tarred
  mooring piles bound with rope, about 120 px wide; a single iron bollard, about 50 px tall; a wooden treadwheel
  dock crane with a jib and a hook, about 300 px tall; a capstan; a big iron anchor laid on the stones; two fish
  stalls with blue-and-white awnings, one with herring, cod and a big crab on ice, one with eels in buckets; nets
  drying on a wooden rack; a stack of lobster pots; three fish crates; herring barrels; coils of rope; crates
  stencilled with house marks (an anchor, a flame over a hammer, a winged scale); a gangplank; a ship's hull half
  planked on a slipway; a stack of timber; tar barrels by a small fire.
- **Sheet 33, the civic buildings** (`tileset33_source.png`): the Gilded Exchange, a domed marble hall with a gilt
  dome, columns and four niches with statues, one niche empty, about 760 px wide; the Customs House, a broad grey
  stone building with a clock and the city's arms over the door; the Guildhall, half-timbered on a stone ground
  floor with guild banners; the Harbour Light, a tall white-and-red lighthouse on rocks with a lit lamp room; the
  Sky Office, a small brass-and-glass gnome booth with a ticket window and a propeller weathervane; the Ore Gate, a
  city gate with two round towers and a portcullis, about 500 px wide; the Old Man of the Narrows, a bearded
  sea-god statue with a trident over a basin of coins, clean stone; Vellacourt House, the same palace as the
  attached one but shut up: shutters closed, banners torn down, the gate chained, weeds on the steps, the gilt
  scraped off.
- **Sheet 34, Gilden's houses** (`tileset34_source.png`): tall narrow merchant houses with stepped gables facing
  the street (Hanseatic, like Lübeck or Bruges), three to four storeys, a hoist beam in each gable, in five colour
  ways (red brick, cream render, slate grey, ochre, pale blue), each about 220 px wide; the same houses seen from
  behind; their gable ends from the side; a counting-house with iron shutters and a brass plate by the door.

When they arrive: cut them with `python3 tools/cut_ruins_tileset.py` (new `RECTS32`–`RECTS34`, `KIND_SCALE` like
sheet 29's), then swap them in `tools/mapgen/gilden.js` where the table says. The main ones are registered as
`piece` placeholders in `js/placeholders.js` (`piece_gd_*`), so `node tools/placeholders.js` lists what's still
missing.

### Battle backdrops

**Format:** a painting, 1672×941 or 1920×1080 JPEG, saved as `backgrounds/<name>.jpg`.

**Shared backdrop prompt** (attach `backgrounds/ruins.jpg` as the style reference; replace `[SETTING]`):

> Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image.
> Wide 16:9. A flat, open floor across the bottom third where two duelling wizards will stand at the left
> and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the middle
> distance, a calm clear area in the centre for spell effects. Setting: [SETTING]

| File | What | Stands in now | Used by | [SETTING] |
|---|---|---|---|---|
| `backgrounds/deck.jpg` (1672×941; placeholder `arena_deck`) | the boarding fights in Run the Narrows (`js/sailing.js`) | the Drowned Quarter's painting | `fight()` in `js/sailing.js` | the deck of a blue-and-gold merchant ship at sea in grey daylight: mainmast and rigging, a rail with grappling hooks biting into it, a black-sailed Varg raider with a wolf's-head prow grinding alongside, spray; open planking in the foreground for the fighters to stand on |

Also wanted: `wound` (Part 2, 5a) and the duel wizards' own grounds (Part 2, section 1, item 6).

---

## 3. Other placeholders

- **The winks table** (`js/explore_pub.js`): drawn with CSS (a green felt bar, a dashed cup, a red
  wink). Fine as it is; a pixel-art felt table, cup and counters would be a nice touch.
- **Wenna and the Lamplighter** (Cindergate, Gloamside) use Echo sprites as stand-ins: see "Echo art
  brief" in `docs/world-design.md`.
- **The Moriquende:** all its art is in (hex tiles, map figures, battle fighters, backdrop, Elfhome; see the archive).
- **The four invented dons** (Dr Penhallow, Mr Quill, Canon Marrow, Widow Coyle) are recolours of two
  base figures (`tools/make_folk_sprites.py`); their own art would replace them, with the shared people
  prompt above.

---

# Part 2: More art (prompts for image generation)

Written to match the pipelines already in the repo, so the cutting tools work on the results with little or no code change. Attach 1–2 of the existing sheets or sprites as style references every time, which matters more than any wording.

### Status (what's in the game)

What's done is in `docs/art-prompts-archive.md`. **Still to do:**
- Wenna and the Lamplighter, who still use Echo faces (`NPC_FACE` in `js/explore.js`), plus Old Marda and the wounded gleaners (section 1, items 1–4).
- Duel arena backdrops per wizard: only `library`, `ruins` and `forest` are used by the duel characters (section 1, item 6). Explore's places are done but for `wound` (5a).
- Fantasy races other than elves and dwarves as hero figures, and more creatures as fighters (section 4).
- The hats sheet and the creator's parchment panel (section 3).
- **Familiars:** owl, cat, toad and raven. The brief and prompts are in `docs/world-design.md`, "Familiars"; they aren't built yet.

### House rules (paste into every prompt)

- **Tilesets** (`tools/cut_ruins_tileset.py`; the full shared prompt is in Part 1, section 2): "Top-down 3/4 view pixel-art game assets, same scale as the attached sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no text, no shadows touching other pieces."
- **Hero base figures** (`tools/cut_hero_figures.py`, drop them in `sprites/hero/source/<slot>_<n>.png`): "Full-body pixel-art fantasy wizard, standing, facing right, 3/4 view, feet at the bottom, on a flat pure green (#00FF00) background. **Purple robe and hat, gold trim, silver-grey hair, blue magic glow** in one hand, a wooden staff in the other. Same style and proportions as the attached figure." The recolouring needs those exact colours: purple becomes the robe colour, blue the element, silver the hair and gold the trim.
- **Fighters / creatures** (`tools/cut_fighters.py`): "Full-body pixel-art, facing right, feet at the bottom edge, on a flat black background, no glow touching the edge, about 768 px tall."

---

### 1. Cheap, high-value first (one image each)

1. **Wenna the baker** (she currently uses an Echo sprite as a stand-in): fighter rules + "a stout middle-aged woman baker in a soot-stained apron, flour on her arms, holding a long bread peel, warm ember-lit, living in a burnt fire-district."
2. **The Lamplighter** (also a stand-in): fighter rules + "a thin old lamplighter in a dark hooded coat, carrying a long brass lamp-pole with a pale violet flame, a lantern at the belt."
3. **Old Marda** (Gleaners' Rest landlady): fighter rules + "a tough grey-haired tavern keeper, sleeves rolled, a ladle in one hand, a scar across the cheek."
4. **Wounded gleaner**: fighter rules + "a scavenger in patched leathers and a satchel of glowing crystals, bandaged arm, kneeling and leaning on a crowbar."
5. **Rival gleaner captain** (warband leader): fighter rules + "a mercenary captain in a dyed tabard, sword on the shoulder, a pouch of glowing quintessence crystals at the belt."
6. **Arena backdrops** (`backgrounds/<name>.jpg`, one per wizard is the plan): "Painterly dark-fantasy battle backdrop, wide 16:9, a flat floor across the bottom third, no figures, moody lighting." Then add the setting: *a dwarven forge hall* (Durin), *a frozen fjord shrine* (Skadi), *a sunken sea temple with kelp* (Nerissa), *a necromancer's crypt with green candles* (Valdris / Daveron), *a cluttered gnome alchemy lab* (Fizzwick), *a noble's marble ballroom* (Thessaly).

### 2. Corvanthe: more unique tileset art

Done (sheets 6–9 and 14–23; prompts in the archive). Still wanted: the Wound's centre map isn't built, though its sheet (15) is cut.

### 3. Character creation

The base figures and staves are done (33 figures, 20 staff toppers; prompts in the archive). Still wanted:
- "A sheet of 12 pixel-art wizard hats and hoods, front-facing, on a flat green background."
- "A parchment UI panel with an ornate gold-and-leather border, a blank centre, 9-slice friendly" (for the creator's background).


### 4. Fantasy races (hero bases and NPCs)

Make each one with the hero rules (purple / gold / silver / blue), one male and one female, young, middle-aged and old. Ask for **human-range skin tones** (pale to dark brown), because the recolouring tells skin from the rest by its warm hue. Green or grey skin (orcs, goblins, golems) won't recolour until the code learns a per-race skin range, so treat those as NPCs or fighters for now.

- **Gnomes, in Fizzwick's style** (attach `sprites/fizzwick.png`): "…a tiny gnome tinker-wizard, big nose, wild hair, goggles on the hat, potion bottles on a bandolier, a staff with a brass gadget on top."
- **Halflings**: "…a small barefoot halfling hedge-mage with curly hair, a pipe, a walking-stick staff and a pack."
- **Tieflings / fae-touched** (keep the skin human-range): "…small curled horns, a long tail, gold eyes."

**NPC and fighter races** (fighter rules, black background):
- **Orcs**: "a hulking green-skinned orc warrior with a cleaver and spiked pauldrons" / "an orc shaman with bone fetishes and a smoking skull staff" / "an orc archer with a crude longbow."
- **Goblins**: "a skinny goblin scavenger with a sack of stolen crystals and a rusty knife" / "a goblin firebomber holding a lit bomb" / "a goblin boss riding a giant rat."
- **Golems** (if "golly" meant golem): "a hulking stone golem, rune-carved, glowing cracks in the element colour" (make 8: fire, air, lightning, arcane, water, earth, ice, dark) / "a small clockwork brass golem servant."
- **Ratmen** (like Zakkit): "a hunched ratman thief with a hooked dagger" / "a ratman plague-priest with a censer."
- **Corvanthe creatures**: "a spill-mutated stray dog with glowing crystal growths", "a giant crow pecking at crystals", "a lurking sewer eel-thing rising from a grate", "a wandering animated suit of armour (an Echo of a dead guard)", "a will-o'-wisp in each element colour", "a spill-drunk troll sleeping under a bridge", "a ghostly drowned harbourmaster (Drowned Quarter)", "a forge-imp made of embers (Cindergate)".
- **Townsfolk for Wrenford** (fighter rules, a calm pose): "a university porter in a bowler hat", "a student in a gown with an armful of books", "a market trader", "a punt-poler", "a college cook", "a street urchin", "a city watchman with a lantern".


### 5. More prompts (round 2)

Nothing in this section is in the game yet. Use the house rules above, plus the extra notes on each item.

#### 5a. Arena backdrops for Explore fights (`backgrounds/<name>.jpg`)

Every place's backdrop is done but one (the done ones and their settings are in the archive). Still to make: `wound` (for the Wound itself, once it's built). When one arrives, add it to `ARENA_MAPS`. Attach `backgrounds/ruins.jpg` as the style reference and use this base prompt:

> Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image. Wide 16:9, 1920×1080. A flat, open floor across the bottom third where two duelling wizards will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the middle distance, a calm clear area in the centre for spell effects. Setting: [SETTING]

| Name | [SETTING] |
|---|---|
| `wound` | the edge of the Wound: a glowing purple-white rift, floating rubble and inside-out houses, crystal spill in all eight element colours, a huge barred gate (the Last Gate) far behind |

#### 5b. Wrenford's own tileset (one sheet, tileset house rules)

Superseded by "Wrenford's own art (sheets 37–38)" in Part 1, which covers these and every Corvanthe piece Wrenford borrows. Kept for the record.

> …pieces for a prosperous Oxford-style university town, honey-coloured limestone, slate and lead roofs, nothing ruined: a college gate tower with an arched gateway and a clock (front view), a stretch of college wall with a small door, a cloister walk segment, a domed round library (like a rotunda), a gothic chapel front with a tall window, a quad lawn tile with a 3×3 stone-kerb edge set, a stone bust on a plinth, a sundial, a wrought-iron lamp post, a bench, a bookseller's stall, a covered-market arcade front, glasshouse frames for a physic garden, raised herb beds, a punt moored at a wooden landing stage, a boathouse, a notice board covered in lecture lists, a pile of books on a handcart.

#### 5c. The introduction scroll's drawings (replacing the SVG line art)

`js/explore_intro.js` draws its five illustrations as SVG code (`INK`) "until drawn art arrives". These would replace them. Make them one at a time, landscape 3:2, and save as `sprites/intro/<name>.png`.

> A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft vignette into the parchment at the edges. No text, no border. Subject: [SUBJECT]

- `wound`: a great walled city seen from a hill, a jagged rift glowing through its centre, houses lifting into the air above it
- `scales`: a merchant's balance with a small glowing crystal far outweighing a heap of gold coins
- `finder`: a hooded scholar with a lantern at a cottage door at night, a child peering out
- `wrenford`: a university town's gate tower and a stone bridge over a river, a small wren on the parapet in the foreground
- `council`: seven robed mages around a round table, the one standing at the head with an open book, light bursting from its pages

#### 5e. Greater Elementals (bosses, fighter rules, black background)

The Echoes are the citizens. Each inner district could have a boss at its heart. Make all eight in one style and attach two Echo sprites (`sprites/echoes/fire_strong.png`, `water_strong.png`) as references. They should be about one and a half times the height of the strong Echoes.

> …a towering Greater Elemental, the [ELEMENT] heart of a ruined district, shaped from [MATERIAL], with the faint outline of the citizen it once was, a glowing core in the chest.

Fire: molten slag and forge chains · Air: a whirlwind of roof tiles and torn sails · Lightning: copper rods and a storm cloud for a head · Arcane: floating book pages and orbiting rune rings · Water: harbour water with a sunken ship's figurehead for a face · Earth: cut quarry blocks and mine rails · Ice: icicles and a frozen market awning as a cloak · Dark: grave soil and tattered shrouds with violet eyes.

#### 5f. Smaller items

- **Rank badges** for the profile page (one sheet, green background, 8 round pixel-art medallions in a row, from plain to grand): Novice (candle), Apprentice (scroll), Initiate (crystal ball), Adept (four-point star), Magus (crescent moon), Sorcerer (flame), Archmage (lightning bolt), Grand Archmage (crown over a staff). They would replace the emoji in `RANKS` in `js/profiles.js`.
- **Tabletop card frame and card back**: "a blank fantasy trading-card frame, portrait 5:7, ornate gold-and-leather border, a parchment text box in the lower half, an empty art window in the upper half, a small round gem socket top-left for the mana cost; and a matching card back with the 12-glyph Arcana circle in gold on deep purple." Use them in the Tabletop tutorial and for printing cards.
- **A winks table** (`js/explore_pub.js`, drawn in CSS now): "top-down pixel art of a green baize pub table on a dark wooden floor, a small brass cup in the middle, a scatter of red, blue, green and yellow tiddlywinks, a tankard ring stain on the edge."
- **Element icons** (one sheet, black background, 8 round pixel-art icons with a thin gold rim: flame, swirl of wind, lightning bolt, violet star rune, wave, rock, snowflake, crescent moon with a skull). They could replace the emoji on the wheel and in the satchel.
- **Spell minigame backdrops** (one each, 9:16 portrait, very dark so the glyphs show up): a forge's fire pit (Inferno), a storm sky (Lightning), a frozen lake from above (Ice), a starfield nebula (Arcane), a cracked quaking stone floor (Rockfall), a purple moon circle (Shadow), a pale windy sky (Gale), a dark rippling pool (Tide), an unravelling violet veil (Dispel). The code draws these now, so they're optional polish.

#### 5g. The Stoneheart Delve (Durin's mine, `js/mine.js`)

The Delve is drawn in canvas now. Its map is a grid of square tiles seen **straight from above** (not the towns' 3/4 view), shown at about 20–48 px a tile, so the art wants bold shapes and clear colours that still read small; fine detail is lost. Two sheets, cut like the tilesets (`tools/cut_ruins_tileset.py`, hand-set rects) into one Delve atlas; every piece is drawn from it with `drawImage` into the terrain cache (see `drawTile`), so the art costs nothing per frame. Attach a crop of the current Delve (a screenshot) for layout and one Explore sheet for the pixel style.

House rules for both: "Top-down, straight overhead pixel-art game tiles for an underground dwarf mine, each tile a square of about 64 × 64 px, bold readable shapes and strong colour contrast (they're shown as small as 20 px). Loose separate pieces on a flat #101217 background, 16 px gaps, no labels, no grid lines, no text, no perspective, no shadows touching other pieces."

1. **Delve sheet 1, stone and floor:** "Raw rock in five tints (grey Topstone, rusty Ironroots, blue-black Glimmerdark, red-brown Emberdeep, pale gold-flecked Heartstone), each with two variants; the same five smoothed (a polished face with a thin bright bevel); ore in rock (copper green-orange, tin silver-grey, coal black, iron rust-red, silver, gems as coloured crystals, galestone pale blue with a swirl, gold, heartsilver glowing white-blue); dug stone floor in two variants; loam soil floor; rubble from a cave-in; a built masonry wall in dressed blocks; a round pillar rough and smoothed; a wooden door with iron bands, closed, seen from above; a stair going down and a stair going up; a stone well with dark water; a damp patch; a crack across a floor tile."
2. **Delve sheet 2, furniture:** "One tile each, seen from above: a dwarf's bed with a blue blanket, a stone table with four stools, a mason's bench with chisels, a brewing still with copper coils, a kitchen hearth with a pot, an anvil, a forge, a keg on a stand, an infirmary cot, a weapon rack, a memorial plaque with a candle, stockpile crates, a mushroom bed (sprouting and ripe), a barley bed (sprouting and ripe)."

   Add to sheet 2 (pieces built since): "a rune anvil (a small dark anvil with a glowing blue rune on its face, silver wire coiled beside it), a runesmith's tool rack, a carved rune-stone lying on the floor (a grey slab with a gold rune), a silver rune (the same, inlaid with bright silver)."
   Add to sheet 2 (timber, built since): "a carpenter's bench (a trestle with a plank and a saw), a wooden door seen from above (paler planks than the stone door's slab), a timber prop (a post with a head-beam), a drain grate in the floor, timbercaps (thick woody brown stalks with flat dark caps, sprouting and ripe), a bucket, a stack of planks, a pile of capwood."
   Add to sheet 1 (water and magma): "shallow and deep water over a stone floor (two tiles), molten magma (bright orange with a dark crust, two variants), obsidian rock (glassy black with violet glints), and a faint blue and a faint red shimmer in dark rock, for water and magma heard behind it."
   Add to sheet 1: "a smoothed wall carved with one large Greek-style glyph in gold-lit relief (four versions, different glyphs: Δ, Ψ, Ω, ✸), and a ring-stone of the Mountain's Heart (a dark smoothed block with a thin glowing violet seam round its edge)."
3. **Delve sheet 3, figures on the map:** "Tiny top-down-ish figures for a dwarf colony game (seen from above and a little in front, about 40 × 48 px each, a big head and beard so they read at 20 px), each facing down. Dwarves, one per trade, each with the tool that tells it apart: a miner with a pick and a lantern on his helmet; a mason with a chisel and mallet; a farmer with a hoe and a sack; a brewer with a foaming tankard; a smith with a hammer and leather apron; a tavern keeper with a tray of mugs; a soldier in a round helm with a war-hammer and round shield; a bonesetter with a bag and bandages; a runesmith in a blue hood with a glowing rune; an engraver with a fine chisel. Then Durin (white beard to his belt, a staff topped with a stone, a grey travelling cloak). Then five elementals, one each, about the same size: a shard-wight (a hunched figure of grey granite shards with two blue eye-lights), a stonewake (a hulking boulder body, larger, 64 × 64), a crystal wight (violet quartz), an ember-wake (black lava with orange cracks) and the Mountain's Heart (96 × 96, rock veined with violet heartsilver, a glowing heart in its chest)." Today they're code-drawn (`drawDwarf`, `drawFoe` in `js/mine.js`) with trade icons; the code keeps the HP bars, the bound servants' gold glow and the enraged red eyes over the art.

Lit hearths, the memorial candle and the well's ripple stay animated in code over the art.

#### 5h. Stonedeep's gatehouse (planned walkable map)

Stonedeep is only a world-map stop now (`kind:'hold'` in `maps/world.json`, ⛏ Go down into the Delve and 🛏 the guest-hall from its panel). A walkable gatehouse map would follow the Explore towns' 3/4 view at the first sheets' scale (a cottage about 220 × 265). Prompt: "Pixel-art game pieces, 3/4 top-down like the attached town sheets, same scale, loose on a flat #101217 background, 16 px gaps, no labels: a great dwarf gate cut into a mountainside (carved stone doors with an anvil emblem, two huge bearded statues either side, braziers), a stone guest-hall with a turf roof and a lantern, a covered smithy with a glowing forge, an ore-cart rail line with two carts, a stack of timber props, barrels of ale, a stone well with a winch, a caravan wagon with an ox, snowy boulders and pine trees for the edges, a rough stone road tile, a flagstone courtyard tile with its edge pieces, a banner post with a red-and-gold anvil banner, a notice board of letters." Once it arrives it would be built like the other maps (`tools/mapgen/stonedeep.js`) with the guest-hall and the Delve's door as fixed rooms.

---

When you're back with usage: drop new tilesets in `sprites/ruins/` as `tileset<N>_source.png`, hero figures in `sprites/hero/source/`, and fighters / NPCs in `sprites/fighters/source/`, then ask Claude to cut them and wire them in.
