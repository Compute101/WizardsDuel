# Art prompts and placeholders

Every prompt below is **complete and ready to paste**: on GitHub each grey block has a **copy button** in its
top-right corner. Above each block: what to attach as style references (that matters more than any wording)
and where to save the result. When art arrives, drop the file where it says and tell Claude; then its entry moves
to `docs/art-prompts-archive.md` (done art and the prompts that made it).

Two parts: **Placeholders** (art the game is using a stand-in for right now) and **More art** (ideas for new art).

# Part 1: Placeholders

**The placeholder registry** (`js/placeholders.js`, used by Gilden, the Ossuary Crusade and others): each entry names the exact file the real art goes to. Drop
the file there and the game uses it on the next load, with no code to change; a map piece is used once its sheet
is cut and the map rebuilt (`node tools/build_maps.js`). `node tools/placeholders.js todo` lists what's still
standing in; `?placeholders` on the game's URL tags stand-in people on the map in pink. Also wanted for Gilden's
hired mages' battle sprites: `sprites/gilden/gd_hire_<ashcombe|varenne|quarrender>.png` (facing right, like the
roster's stills).

Generate **one figure at a time**. People come on a **flat pure green (#00FF00) background**, which the cutting
tools key out (keep green off the figures); fighters and creatures on **black**.

---

## 1. People (sprites)

**Format:** full body, three-quarter view facing right, feet flat on the bottom edge, about 768 px tall, pixel
art in the house style, painted in their final colours. Save as `sprites/folk/source/<file>`; Claude cuts them.
Every person once listed here has arrived (prompts in the archive). A new person uses this prompt, with the
description where the brackets are:

**The people prompt** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is [DESCRIPTION]. A human, ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

The Bulldogs use the halberdier (`sprites/halberdier.png`), which fits.

---

## 1c. The Stoneheart Delve's battle figures

**Delivered (December 2026):** all six figures and the backdrop are the user's art and in the game
(`sprites/mine/`, `backgrounds/mine.jpg`). The prompts below are kept for reference.

The duels you lead in Durin's mine (`docs/mine-design.md`) use stand-ins: the Echoes' Earth and Fire art for the
elementals, the soldier shrunk for the warrior. **Attach** `sprites/echoes/earth_strong.png` and
`sprites/echoes/fire_strong.png`. **Save as** `sprites/fighters/source/<file>`; the game sets sizes in `fighters.json`.

**`mine_wight.png`** · stands in: `sprites/echoes/earth_weak.png`

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a shard-wight, a small earth
elemental: a hunched figure of split grey granite slabs held together by nothing, jagged shards for
fingers, two cold blue lights for eyes in a crack of a face, loose grit trickling from its joints.
Lurching forward, claws out. Hard pixel edges. Plain flat black background, nothing else in the
picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768 pixels
tall.
```

**`mine_stonewake.png`** · stands in: `sprites/echoes/earth_strong.png`

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a stonewake, a great earth
elemental, twice a dwarf's height: a hulking body of dark basalt boulders, moss and old tool marks
on its shoulders, a seam of glowing pale-blue ore running down its chest like a vein, a slab of a
head with deep-set glowing eyes, huge fists of rock. Stepping forward, one fist raised. Hard pixel
edges. Plain flat black background, nothing else in the picture, no text, no glow or shadow touching
the edges. Portrait image, the figure about 768 pixels tall.
```

**`mine_crystal.png`** · stands in: `sprites/echoes/earth_strong.png`

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a crystal wight of the
Glimmerdark: a tall, thin figure grown out of violet and white quartz, clusters of crystal points
along its back and arms, light caught and glinting inside it, a face of faceted stone with a cold
white glow. Arms spread, crystal claws. Hard pixel edges. Plain flat black background, nothing else
in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**`mine_ember.png`** · stands in: `sprites/echoes/fire_strong.png`

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is an ember-wake of the
Emberdeep: a bulky elemental of black cooling lava, its cracks glowing orange and yellow, smoke
curling off its shoulders, molten drips at its fingers, eyes like coals. Hunched, heavy, a fist
glowing hot. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no
glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**`mine_heart.png`** · stands in: `sprites/echoes/earth_strong.png` at 1.6 height

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is the Mountain's Heart, the
great elemental at the root of a mountain: a huge hunched figure of living rock veined with glowing
violet heartsilver, a slow pulse of light in its chest like a heartbeat, crystals and old roots
grown into its shoulders, eyes like deep amethyst lamps. Rising up, massive and ancient. Hard pixel
edges. Plain flat black background, nothing else in the picture, no text, no glow or shadow touching
the edges. Portrait image, the figure about 768 pixels tall.
```

**`mine_warrior.png`** · stands in: `sprites/soldier.png` at 0.72 height

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a dwarf warrior of the
Anvilfells: short, very broad, a braided red-brown beard tucked into his belt, a round iron helm
with a nose guard, a bronze scale hauberk over a padded jerkin, heavy boots; a big bronze war-hammer
held in both hands and a round shield with an anvil emblem on his back. Planted square, ready to
swing. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no glow
or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Backdrop `backgrounds/mine.jpg`** · attach `backgrounds/ruins.jpg`; then set `arena:'mine'` in `leadFight` in `js/mine.js` and in the five `mine_*` fighters

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: the
underground working of a dwarven mine by lantern light: a wide hewn gallery with square stone
pillars and smoothed walls carved with runes, rails and an ore cart, a rough tunnel mouth into raw
rock at one side, glints of ore in the walls, a floor wide enough for a fight in the foreground
```

## 1d. The Front Lines: the Tuskholders (and the Dominion)

> **Delivered (December 2026):** the user's art for every figure in this section is in `sprites/frontline/source/`, cut by `python3 tools/cut_frontline.py` (sprites and faces), the war-boar included; the Prefect's portrait is `portraits/prefect.png` (`tools/make_portrait_thumbs.py`). The Tusk March's land pieces arrived too (sheet 39, `ruins39`, placed by the three Tusk generators). The prompts are kept for redraws.

The Tuskholders (`docs/frontlines-design.md`) are settled orcs, pig and vegetable farmers, skilled smiths, with a
standing host of real soldiers in **good steel with bone and fur over it as ceremony, well made and well kept**
(the user's brief), not ragged raiders. They stand in with the Moriquende's raider orcs now. **Attach**
`sprites/frontline/source/urzog.png` (their captain, the user's art) and `sprites/folk/source/old_eldrin.png`.
**Save as** `sprites/frontline/<file>`, faces at `portraits/small/<id>.jpg`; the game uses each as soon as it's there.

**`tusk_warrior.png`** · stands in: `sprites/forest/orc_bigun.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Tuskhold warrior, a soldier of the standing host: a big green-skinned orc in a well-forged
steel hauberk, with carved boar-bone plates and dark furs worn over it as ceremony, everything
oiled, mended and well kept, a round steel-rimmed shield painted with a red spiral, a heavy bearded
steel axe, ancestor beads braided into his hair. Disciplined, steady, not snarling. An orc of the
Tuskholds. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figure. Portrait image, the figure about 768 pixels tall.
```

**`tusk_spear.png`** · stands in: `sprites/forest/orc.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Tuskhold spearman, a green-skinned orc: fine steel scale, a ceremonial wolf-fur cape
pinned with a bone clasp, a long steel-headed boar-spear with a crossbar, neat braids with beads.
Spear levelled, feet planted. An orc of the Tuskholds. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`tusk_hunter.png`** · stands in: `sprites/forest/orc.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Tuskhold hunter: a lean green-skinned orc woman in a fur hood over a steel-ringed jerkin,
a horn-and-steel bow drawn, a quiver of fletched arrows, a fine steel knife at her belt, a red
spiral painted on her cheek. An orc of the Tuskholds. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`tusk_guard.png`** · stands in: `sprites/forest/orc_bigun.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Hold-Warden, a veteran green-skinned orc woman of a walled hold: polished steel plate with
ceremonial boar-bone, a cloak of black bear fur, a steel helm crested with boar tusks, a tall shield
with a red spiral, a spear. Grey in her braids, calm eyes. An orc of the Tuskholds. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`tusk_militia.png`** · stands in: `sprites/forest/orc.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Tuskhold smallholder called out with the muster: a green-skinned orc pig-farmer, short
tusks, a tired weathered face, a linen smock under a quilted jerkin, muddy boots, a red family rag
tied round one arm, a boar-spear taken down from over the hearth. Standing his ground, not charging.
An orc of the Tuskholds. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`tusk_boar.png`** · no stand-in: it stays out of fights until it exists

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a war-boar of the holds, side on, facing right: a huge bristling black-brown boar with long
curved tusks, a leather harness studded with bone, a red spiral cloth over its back. Head down,
about to charge. As tall as an orc's waist. An animal, not a person. Hard pixel edges, no glow halo
around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text,
no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about 768
pixels tall.
```

**Prefect Corvel Sallow's face** · save as `portraits/small/prefect.jpg` (256 × 256); attach `sprites/folk/source/old_eldrin.png`

```text
A pixel-art character portrait, head and shoulders, three-quarter view facing right, in exactly the
same style as the attached figure, square 256 × 256, plain dark background. A Brazen Dominion
political officer: a thin pale man in a high-collared black coat with brass buttons and a brass
gorget engraved with crossed hammers, close-cropped grey hair, small round spectacles, a faint
polite smile. Cold, tidy, bureaucratic.
```

The Dominion's conscripts stand in with the soldier, archer and halberdier, which fit; Brazen Dominion versions
(brass-trimmed armour, crossed-hammer tabards) would be nice later.

## 1e. The Front Lines, Act II: Stillmark

> **Delivered (December 2026):** the user's art for every figure in this section is in `sprites/frontline/source/`, cut by `python3 tools/cut_frontline.py` (sprites and faces); the Stillwater Gaol's sheet 40 is in too, cut as `ruins40`. The prompts are kept for redraws.

Stillmark outlaws magic and shuts wizards in warded gaols, where they craft weapons against magic. Its soldiers
are sober, pious humans in grey surcoats with a white snuffed-candle badge, their gear black wood and steel bound
with silver wire and runes. **Attach** `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`. **Save as** `sprites/frontline/<file>`, faces
at `portraits/small/<id>.jpg`.

**`hm_warden.png`** · stands in: `sprites/halberdier.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stillmark warden: a stern human soldier in a grey surcoat with a white snuffed-candle
badge over mail, a plain steel cap, holding a silence staff: a tall iron-shod quarterstaff of black
wood wound with silver wire, faint pale runes along it that seem to dim the air round them. A small
glass potion vial at his belt. A human, ordinary proportions. Hard pixel edges, no glow halo around
the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
shadow on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels
tall.
```

**`hm_crossbow.png`** · stands in: `sprites/archer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stillmark crossbowman: grey surcoat with a white snuffed-candle badge and a padded jack,
a heavy steel crossbow, a quiver of enchanted bolts whose heads are etched with pale glowing
unweaving runes, a potion vial at his belt. Aiming, calm. A human, ordinary proportions. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`hm_captain.png`** · stands in: `sprites/knight.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stillmark captain in warded plate: full steel plate inlaid with lines of silver runes, a
grey tabard with a white snuffed candle, a kite shield, a longsword, two potion vials on a
bandolier. A gentleman officer, upright and courteous, utterly sure he's right. A human, ordinary
proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figure. Portrait image, the figure about 768 pixels tall.
```

**The Stillwater Gaol's pieces, sheet 40** · attach `sprites/ruins/tileset_source.png` and `tileset4_source.png`; save as `sprites/ruins/tileset40_source.png`; `tools/mapgen/hallow_gaol.js` uses low walls and an arch until they exist

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A grim, well-kept prison on an
island in a mere: grey stone, silver runes, no ruin. Loose separate pieces on a flat #101217
background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows
touching other pieces. The pieces: a length of grey curtain wall with silver runes set in some of
its blocks, about 220 px wide (hmGaolWall); a gatehouse with a portcullis and the words LET THE
FLAME BE STILL over the arch (hmGaolGate); a long low cell block with narrow silver-barred windows
(hmCellBlock); a standing stone carved with pale glowing runes, about as tall as a person
(hmWardStone); a stone workshop with a forge chimney and racks of black staves outside
(hmWorkhouse).
```

## 1f. The Front Lines, Act III: the Greatspine

> **Delivered (December 2026):** the user's art for every figure in this section is in `sprites/frontline/source/`, cut by `python3 tools/cut_frontline.py` (sprites and faces), plus the Thane-Warden in a noble's tricorn hood (`deep_thane`), and the Prefect's full figure (`prefect.png`). The Greatspine's pieces arrived too (sheet 41, `ruins41`). The prompts are kept for redraws.

The **deep dwarves** loathe daylight and set traps round their holds. Their look comes from the user's old game's
"Mole" dwarves, **in words only: don't attach the old pixel art** (it would pull the new art toward the old style).
Every prompt below carries the look. **Attach** `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`. **Save as** `sprites/frontline/<file>`,
faces at `portraits/small/<id>.jpg`.

**`deep_warden.png`** · stands in: `sprites/soldier.png` drawn dwarf-height

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is A deep dwarf: shorter and broader than a man, pale skin with a lilac-pink tinge that has
never seen the sun, pink eyes, black hair and beard. A warden: eyes narrowed against the light, a
pointed hood of drab brown, a cloth mask over mouth and nose, dark iron mail scribed with faintly
glowing blue runes, a great round shield and a war-hammer. A dwarf, short and broad. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`deep_bolter.png`** · stands in: `sprites/archer.png` drawn dwarf-height

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is A deep dwarf: shorter and broader than a man, pale skin with a lilac-pink tinge that has
never seen the sun, pink eyes, black hair and beard. A crossbowman in a pointed grey hood and cloth
face-mask, kneeling to aim a heavy steel crossbow whose bolts are cut with glowing blue runes, a
shuttered lantern at his belt. A dwarf, short and broad. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`deep_delver.png`** · stands in: `sprites/halberdier.png` drawn dwarf-height

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is A deep dwarf: shorter and broader than a man, pale skin with a lilac-pink tinge that has
never seen the sun, pink eyes, black hair and beard. A miner called up to fight, his beard grey: a
pointed brown hood over a lantern-helm, a leather apron over mail, a long-hafted war-mattock. A
dwarf, short and broad. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`deep_thane.png (optional)`** · stands in: `sprites/soldier.png`; the named Thane-Warden in `js/front_lines.js`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is A deep dwarf: shorter and broader than a man, pale skin with a lilac-pink tinge that has
never seen the sun, pink eyes, black hair and beard. A noble, the Thane-Warden: a long black beard
in iron rings, a black hood edged in grey whose top is stiffened into a tricorn built into the hood
(three upturned points, like an 18th-century judge's tricorn grown out of the cowl), a jewelled
clasp at the throat, rune-scribed black iron armour, a hammer raised to give an order. A dwarf,
short and broad. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figure. Portrait image, the figure about 768 pixels tall.
```

**`prefect.png`** · stands in: `sprites/folk/proctor.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is Prefect Corvel Sallow of the Brazen Dominion, standing to fight: a thin pale man in a high-
collared black coat with brass buttons and a brass gorget engraved with crossed hammers, close-
cropped grey hair, small round spectacles, a brass-plated vest under the coat, holding a silence
staff of black wood wound in silver wire. A human, ordinary proportions. Hard pixel edges, no glow
halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no
text, no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about 768
pixels tall.
```

> **Delivered (December 2026):** cut by `python3 tools/cut_ruins_tileset.py --sheet 41` into `ruins41`: the warning stone on the Low Pass, three spent trap-plates set into the Rune Stair, the hold's door in the Deepgate Gorge, and the plate drawn under every rune-mine your side senses in a field battle.

**The Greatspine's pieces, sheet 41** · attach `sprites/ruins/tileset_source.png` and `tileset18_source.png`; save as `sprites/ruins/tileset41_source.png`; `tools/mapgen/spine.js` leaves them out until they exist

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). High snowy mountains, grey
rock, the deep dwarves' carving: dark and plain, faint blue runes. Loose separate pieces on a flat
#101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no
shadows touching other pieces. The pieces: a standing stone with TURN BACK cut into it in four
different scripts, about one and a half times a person's height (spWarnStone); a round carved trap-
plate set into rock, half under dust, a faint blue glow in its grooves, flat on the ground
(spTrapRune); a hidden door in a cliff face, just a straight seam in the rock and a small carved
rune over it, about twice a person's height (spHoldDoor).
```

## 1g. The Front Lines' companions

The Front Lines' endings bring new companions (`docs/companions-design.md`, step 5). Three are wizards
with no art yet; they're registered in `js/placeholders.js` (`fl_*`) and their stand-ins are drawn till the
files are there. **Attach** `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`
(and `sprites/frontline/urzog.png` for the Spirit-Speaker). Cut them with `python3 tools/cut_frontline.py`
after adding each to its list and a face square to its `FACES`.

**Save as** `sprites/frontline/source/fl_speaker.png` · stands in: Urzog

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached wizards: three-quarter view facing right, feet flat at the bottom of the image. A young
orc woman, a Spirit-Speaker's apprentice from a walled hold of settled orc farmers: green-grey skin,
small tusks, dark braided hair threaded with bone beads, bright curious eyes. She wears the Spirit-
Speakers' traditional dress like the attached orc shaman's, simpler and newer: a hide mantle with a
painted red spiral, a woven sash, a necklace of carved boar teeth, a pack on her back. She holds a
staff of black bog-oak topped with a carved spiral, a faint green-gold glow of earth magic in the
spiral. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background,
nothing else in the picture, no text, no shadow on the ground. No pure green on the figure. Portrait
image, the figure about 768 pixels tall.
```

**Save as** `sprites/frontline/source/fl_staffmaker.png` · stands in: Mr Quill's figure

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached wizards: three-quarter view facing right, feet flat at the bottom of the image. An old
wizard just out of a warded prison: thin, stooped but defiant, a short white beard, burn-scarred
fingers, a grey prisoner's smock with a stencilled number under a patched brown coat, a leather
apron. Under one arm a bundle of black staffs broken in half, silver wire spiralling out of the
breaks. In his other hand a plain ash staff, a pale blue glow of unmaking magic at its tip. Hard
pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall.
```

**Save as** `sprites/frontline/source/fl_hedgewitch.png` · stands in: Widow Coyle's figure

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached wizards: three-quarter view facing right, feet flat at the bottom of the image. A
village hedge-witch in her forties: weathered and kind, auburn hair going grey under a wide felt hat
stuck with sprigs of yarrow and rosemary, a russet shawl over a homespun dress, a basket of herbs
and little stoppered bottles on her arm. In her other hand a crooked hawthorn staff with a candle
lantern hung from it, a warm orange glow inside. Hard pixel edges, no glow halo around the figure.
Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the
ground. No pure green on the figure (her herbs a muted olive). Portrait image, the figure about 768
pixels tall.
```

## 1h. Ability icons (the spell wheel)

**Stand-in now:** every ability on the spell wheel and in the spell book shows its element's line icon with a small
gold star (`js/wheel_art.js`). **Goes to:** `sprites/icons/abilities/<spell id>.png`, cut from one picture per
wizard saved as `sprites/icons/abilities/source/<wizard key>.png` by `python3 tools/cut_ability_icons.py`, which
also writes the `index.json` the game reads; an icon shows on the next load. **Used by:** `slotLook` and
`sbWheelSvg` in `js/game.js` (`WheelArt.abilityImg`).

One picture per wizard: their three abilities as three emblems in a row, left to right in the order given (the
cutter names them in that order; it keys out whatever flat colour the corners are, so the wizards with green
abilities use magenta). They're drawn about 26 px across on a phone, so each emblem needs a bold, simple
silhouette. **Attach as a style reference:** the first sheet you're happy with, for every sheet after it, so they
match; for the first, a screenshot of the spell wheel (so it suits the gold-and-purple frame).

**Eldrin, The Stalwart** → save as `sprites/icons/abilities/source/eldrin.png`

```text
Three fantasy game ability icons in a single row, for the wizard Eldrin, The Stalwart. Left to right:
1. "Shield": a tall kite shield of shimmering violet arcane light with a glowing rune at its heart; colours violet and blue.
2. "Counter": a small round buckler crackling with forked yellow-white lightning that leaps outward; colours bright yellow-white.
3. "Ward": a frost-blue sigil ring with an eye at its centre, rimed with ice crystals, unbroken and calm; colours pale icy cyan.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Malachar, The Relentless** → save as `sprites/icons/abilities/source/mal.png`

```text
Three fantasy game ability icons in a single row, for the wizard Malachar, The Relentless. Left to right:
1. "Empower": a clenched fist wreathed in rising orange flame, power gathering in it; colours fiery orange and red.
2. "Blood Pact": a dagger over an open palm, drops of dark blood falling into a violet glow; colours deep purple and black.
3. "Drain": a crimson-and-purple spiral of blood motes being drawn into a skeletal hand; colours deep purple and black.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Sylvara, The Verdant** → save as `sprites/icons/abilities/source/sylvara.png`

```text
Three fantasy game ability icons in a single row, for the wizard Sylvara, The Verdant. Left to right:
1. "Regen": a green sprouting seedling cradled in a leaf, soft healing glow; colours stone grey and earthy brown.
2. "Entangle": thorny green vines knotted round each other into a tight snare; colours stone grey and earthy brown.
3. "Vine Whip": a lashing thorned vine whip curling through the air; colours stone grey and earthy brown.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure magenta background (#FF00FF) everywhere else, with no magenta or pink in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Aurelia, The Radiant** → save as `sprites/icons/abilities/source/aurelia.png`

```text
Three fantasy game ability icons in a single row, for the wizard Aurelia, The Radiant. Left to right:
1. "Foresight": a golden all-seeing eye inside a starburst, rays of yellow light; colours bright yellow-white.
2. "Time Drain": a cracked hourglass with violet sand trickling out and fading; colours violet and blue.
3. "Rewind": a clock dial with its hands spinning backwards, violet light and a curved arrow; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Gnash, The Feral** → save as `sprites/icons/abilities/source/gnash.png`

```text
Three fantasy game ability icons in a single row, for the wizard Gnash, The Feral. Left to right:
1. "War Paint": a fierce tribal face-paint mark: three claw stripes in earthy ochre over a stone disc; colours stone grey and earthy brown.
2. "Savage Charge": a charging boar-tusked silhouette with dust trailing behind, earthy brown; colours stone grey and earthy brown.
3. "Frenzy": a snarling fanged maw framed by flickering red-orange flames; colours fiery orange and red.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Cinder, The Volatile** → save as `sprites/icons/abilities/source/cinder.png`

```text
Three fantasy game ability icons in a single row, for the wizard Cinder, The Volatile. Left to right:
1. "Fireball": a blazing fireball with a white-hot core and trailing orange flames; colours fiery orange and red.
2. "Flame Shield": a round shield made of swirling fire, flames licking off its rim; colours fiery orange and red.
3. "Candle": a single melting black candle with a sinister orange flame; colours fiery orange and red.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Skadi, The Permafrost** → save as `sprites/icons/abilities/source/skadi.png`

```text
Three fantasy game ability icons in a single row, for the wizard Skadi, The Permafrost. Left to right:
1. "Ice Lance": a long jagged spear of blue ice, frost trailing behind it; colours pale icy cyan.
2. "Frost Armor": a pale-blue breastplate of ice crystals with frost rising off it; colours pale icy cyan.
3. "Blizzard": a swirling snowstorm cloud spitting snowflakes and icy wind; colours pale icy cyan.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Zakkit, The Warpstorm** → save as `sprites/icons/abilities/source/zakkit.png`

```text
Three fantasy game ability icons in a single row, for the wizard Zakkit, The Warpstorm. Left to right:
1. "Warp-Charge": a sparking metal coil charged with sickly green-and-yellow warp lightning; colours bright yellow-white.
2. "Warp Lightning": a jagged green-tinged lightning bolt splitting into three forks; colours bright yellow-white.
3. "Warpstone Curse": a glowing green warpstone shard cracked with crackling energy; colours bright yellow-white.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure magenta background (#FF00FF) everywhere else, with no magenta or pink in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Mary, The Devoted** → save as `sprites/icons/abilities/source/mary.png`

```text
Three fantasy game ability icons in a single row, for the wizard Mary, The Devoted. Left to right:
1. "Heal": a pair of open hands beneath a radiant golden-white cross of light; colours violet and blue.
2. "Purge": a bright white flame burning away black wisps of curse; colours violet and blue.
3. "Radiant": a holy sunburst with a golden spear of light striking down from it; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Mordant, The Defiler** → save as `sprites/icons/abilities/source/mordant.png`

```text
Three fantasy game ability icons in a single row, for the wizard Mordant, The Defiler. Left to right:
1. "Agony": a screaming twisted face in black smoke with purple tears; colours deep purple and black.
2. "Silence": a sealed lips mark with a violet rune-lock across them; colours violet and blue.
3. "Corruption": a rotting leaf turning to black ooze, sickly brown-green; colours stone grey and earthy brown.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure magenta background (#FF00FF) everywhere else, with no magenta or pink in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Ponder, The Apprentice** → save as `sprites/icons/abilities/source/ponder.png`

```text
Three fantasy game ability icons in a single row, for the wizard Ponder, The Apprentice. Left to right:
1. "Vanish": a wizard hat fading into violet smoke and glittering motes; colours violet and blue.
2. "Mana Siphon": a funnel of blue mana motes being sucked into a small flask; colours violet and blue.
3. "Blink": a figure-silhouette splitting into two with a crackling yellow flash between them; colours bright yellow-white.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Durin, The Stoneheart** → save as `sprites/icons/abilities/source/durin.png`

```text
Three fantasy game ability icons in a single row, for the wizard Durin, The Stoneheart. Left to right:
1. "Bedrock": a massive square stone block carved with a dwarven rune, solid and grey; colours stone grey and earthy brown.
2. "Stonesoul": a heart carved of stone glowing faint violet in its cracks; colours violet and blue.
3. "Rockfall": a cluster of heavy boulders tumbling down with dust; colours stone grey and earthy brown.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Weizan, The Bladecaller** → save as `sprites/icons/abilities/source/weizan.png`

```text
Three fantasy game ability icons in a single row, for the wizard Weizan, The Bladecaller. Left to right:
1. "Conjure Blade": a single glowing steel sword hovering point down, surrounded by faint runes; colours stone grey and earthy brown.
2. "Bladestorm": a whirling ring of flying steel swords; colours stone grey and earthy brown.
3. "Iron Patience": a calm closed-eye face mask of iron, meditative and stern; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Gretch, The Festering** → save as `sprites/icons/abilities/source/gretch.png`

```text
Three fantasy game ability icons in a single row, for the wizard Gretch, The Festering. Left to right:
1. "Plague": a bubbling green plague flask with a skull-shaped cork, toxic fumes; colours deep purple and black.
2. "Maggot Cloud": a cloud of buzzing flies around a rotting mushroom, sickly green-brown; colours stone grey and earthy brown.
3. "Bone Totem": a crude totem pole of stacked skulls and bones, glowing green eyes; colours deep purple and black.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure magenta background (#FF00FF) everywhere else, with no magenta or pink in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Valdris, The Undying** → save as `sprites/icons/abilities/source/valdris.png`

```text
Three fantasy game ability icons in a single row, for the wizard Valdris, The Undying. Left to right:
1. "Raise Dead": a skeletal hand bursting up out of cracked earth, purple glow; colours deep purple and black.
2. "Necrotic Drain": a purple spiral of souls being drawn into a dark open hand; colours deep purple and black.
3. "Soul Tithe": a coin with a skull face on it, wisps of soul rising from it; colours deep purple and black.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Mirel, The Deceiver** → save as `sprites/icons/abilities/source/mirel.png`

```text
Three fantasy game ability icons in a single row, for the wizard Mirel, The Deceiver. Left to right:
1. "Simulacrum": two mirrored masks, one solid, one a violet ghostly copy; colours violet and blue.
2. "Bewitch": a heart pierced by a violet ribbon of enchantment, swirling hypnotic; colours violet and blue.
3. "Feint": a playing card turning into a violet dagger mid-air; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Thessaly, The Gilded** → save as `sprites/icons/abilities/source/thessaly.png`

```text
Three fantasy game ability icons in a single row, for the wizard Thessaly, The Gilded. Left to right:
1. "Enthral": a hypnotic golden spiral eye with a puppet string hanging from it; colours violet and blue.
2. "Arcane Weave": violet threads woven into a glowing knot over a spindle; colours violet and blue.
3. "Spellbind": a book bound tight with dark chains and a padlock; colours deep purple and black.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Korvath, The Wyrmlord** → save as `sprites/icons/abilities/source/korvath.png`

```text
Three fantasy game ability icons in a single row, for the wizard Korvath, The Wyrmlord. Left to right:
1. "Dragon Scales": overlapping red dragon scales forming a shield, ember glow between them; colours fiery orange and red.
2. "Wyrmfire Breath": a dragon head in profile breathing a jet of fire; colours fiery orange and red.
3. "Ancient Wrath": a huge dragon claw slashing with three gouges, earthy brown and red; colours stone grey and earthy brown.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Fizzwick, The Concoctor** → save as `sprites/icons/abilities/source/fizzwick.png`

```text
Three fantasy game ability icons in a single row, for the wizard Fizzwick, The Concoctor. Left to right:
1. "Caustic Bomb": a round glass bomb with a lit fuse, bubbling green poison inside; colours deep purple and black.
2. "Volatile Tonic": a corked potion bottle with swirling half-red half-blue liquid, sparking; colours stone grey and earthy brown.
3. "Unstable Concoction": a cracked flask erupting with chaotic violet-and-gold magic; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure magenta background (#FF00FF) everywhere else, with no magenta or pink in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Nyxara, The Hollow** → save as `sprites/icons/abilities/source/nyxara.png`

```text
Three fantasy game ability icons in a single row, for the wizard Nyxara, The Hollow. Left to right:
1. "Singularity": a tiny black hole with a purple rift tearing open around it; colours deep purple and black.
2. "Gravity Well": a downward spiral vortex pulling stones and light into darkness; colours deep purple and black.
3. "Event Horizon": a black sphere ringed by a blazing violet accretion halo; colours violet and blue.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Daveron, The Gravelord** → save as `sprites/icons/abilities/source/daveron.png`

```text
Three fantasy game ability icons in a single row, for the wizard Daveron, The Gravelord. Left to right:
1. "Raise Graveguard": an armoured skeleton knight helm with glowing purple eye slits; colours deep purple and black.
2. "Vanhal's Danse Macabre": two dancing skeletons hand in hand within a violet ring; colours violet and blue.
3. "Curse of the Years": a withered hand holding an ageing hourglass, sand turned to dust; colours deep purple and black.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Frederick, The Black** → save as `sprites/icons/abilities/source/frederick.png`

```text
Three fantasy game ability icons in a single row, for the wizard Frederick, The Black. Left to right:
1. "Doom Bolt": a purple-black fireball with a skull shape in the flames; colours deep purple and black.
2. "Infernal Gate": a burning arched portal of fire with darkness inside; colours fiery orange and red.
3. "Blue Fire": a fierce column of blue fire with white-hot core; colours fiery orange and red.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

**Nerissa, of the Deep** → save as `sprites/icons/abilities/source/nerissa.png`

```text
Three fantasy game ability icons in a single row, for the wizard Nerissa, of the Deep. Left to right:
1. "Summon Fathom": a sleek grey shark circling, sea-blue glow and drifting bubbles; colours deep sea blue and teal.
2. "Blood in the Water": a shark fin cutting through water with a red bloom of blood; colours deep sea blue and teal.
3. "Undertow": a dark whirlpool dragging down a hand reaching from the water; colours deep sea blue and teal.
Each icon is a single bold emblem with a strong, simple silhouette that still reads at 32 pixels: no circle, frame, border, badge or background shape behind it, no text or letters. Painted in a rich, slightly painterly high-fantasy style (like the spell icons of a classic fantasy RPG), lit from the top left, with crisp dark outlines, warm cream-and-gold highlights and a soft glow in the element's colour. All three the same size and style, each roughly square, centred in its third of the image, with wide empty gaps between them so they don't touch. Flat pure green background (#00FF00) everywhere else, with no green in the icons themselves, no shadows on the background, no gradient. Wide image, 3:1.
```

---

## 1i. The wayside inns' people

Each wayside inn (Eynham's Swan, the Last Lantern, the Smelter's Arms at Copperhythe, the Wheatsheaf at Chepstead;
`js/explore_road.js`, `INNS`) has a keeper, a winks player and a dice player in its taproom. **Standing in now:**
the peasants (`sprites/folk/peasant_<man|woman>_<n>.png`), so the four inns look alike. **Real art goes to:**
`sprites/folk/source/inn_<inn>_<role>.png` (Claude cuts it with `python3 tools/cut_townsfolk.py` into
`sprites/folk/inn_<inn>_<role>.png` and the face `portraits/small/inn_<inn>_<role>.jpg`, the files
`js/placeholders.js` names; the game uses them as soon as they're there).

**Abner Pruett, landlord of the Swan at Eynham** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_eynham_keeper.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a big, slow, kindly innkeeper in his fifties: rolled shirtsleeves, a leather apron over a brown waistcoat, a cloth over one shoulder, a pewter tankard in one hand, thinning sandy hair, a broad red face. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Hettie Lusk, a bargewoman who plays winks at the Swan** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_eynham_winks.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a sturdy river bargewoman in her forties: a man's blue coat with the sleeves pushed up over thick forearms, a knotted headscarf, a rope coiled over one shoulder, and a small clay pot of coloured winks held in one hand. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Coll Tindey, a young drover who plays Bones at the Swan** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_eynham_dice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a scruffy young drover with three days' beard: a smock and gaiters, a wide straw hat pushed back, a hazel stick under one arm, two little bone dice in his open palm. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Widow Ivett, landlady of the Last Lantern** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_lantern_keeper.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, sharp-eyed widow in her sixties: a black dress and grey shawl, a white cap, holding up a small brass lantern on a hook in one hand and a wick-trimmer in the other. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Old Gammer Tuck, a winks player at the Last Lantern** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_lantern_winks.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a very old, tiny, bent countrywoman with very bright eyes: a patched green shawl, a walking stick, a little leather cup of winks held carefully in one steady hand. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Dun Sooter, a charcoal-burner who plays Bones at the Last Lantern** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_lantern_dice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a charcoal-burner black with soot to the elbows: a battered leather jerkin and cap, a sack over one shoulder, rattling a horn dice cup in one hand. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Brannagh Kell, landlady of the Smelter's Arms at Copperhythe** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_copperhythe_keeper.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a broad, red-faced, loud landlady in her forties with copper-red hair in a knot: a soot-smudged apron over a rust-coloured dress, a big ladle in one hand, the other on her hip. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Ulla Greysdottir, a Varg miner who plays winks at the Smelter's Arms** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_copperhythe_winks.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a Varg (a wolf-headed person, upright, with grey fur and a greying muzzle) miner: a leather miner's apron and helmet with a candle stub, broad shoulders, a tiny wink balanced on one big clawed thumb. A Varg: a wolf-headed person, upright, the same height as a tall human. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Fergus Rudd, an ore carter who plays Bones at the Smelter's Arms** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_copperhythe_dice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a tough ore carter with a crooked, broken nose and a proud grin: a coat streaked with copper ore dust, a whip coiled at his belt, two bone dice held up between finger and thumb. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Josiah Marl, landlord of the Wheatsheaf at Chepstead** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_chepstead_keeper.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a neat, quick, watchful innkeeper in his forties: a well-kept green waistcoat, a white shirt, a ledger under one arm and a quill behind his ear, a ring of keys at his belt. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Prue Daggett, a Gilden clerk who plays winks at the Wheatsheaf** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_chepstead_winks.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a prim young clerk from the merchant city of Gilden: a dark blue coat with brass buttons, spectacles, a satchel of papers over one shoulder, a small ledger in one hand and a wink in the other. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Lucky Saul, a dice player at the Wheatsheaf who has never lost** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/folk/source/inn_chepstead_dice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a smiling gambler in a good coat gone shiny at the cuffs: a red silk neckerchief, a feather in a battered tricorn hat, one hand spread open and empty as if to show he isn't cheating, a pair of dice peeking out of his sleeve. Ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

---

## 1j. Gilden's apothecary

Ebenezer Quarle, the licensed apothecary on Exchange Square, Gilden's one seller of healing potions
(`gd_apothecary` in `js/explore_gilden.js`). **Standing in now:** a hero figure (old man 2) painted in green
robes (`look`). **Real art goes to:** `sprites/gilden/source/gd_apothecary.png` (Claude cuts it with
`python3 tools/cut_gilden_people.py`, adding a face square to its `FACES`, into `sprites/gilden/gd_apothecary.png`
and `portraits/small/gd_apothecary.jpg`, the files `js/placeholders.js` names).

**Ebenezer Quarle, Licensed Apothecary** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_apothecary.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, precise old apothecary of a rich merchant port: a long bottle-green coat with brass buttons
over a clean white apron, a leather bandolier of small stoppered glass vials across his chest, wire spectacles
pushed up on his forehead, neat silver hair tied back, holding up a little red potion bottle with a wax seal to
the light in one hand and a brass funnel in the other. Ordinary proportions. Hard pixel edges, no glow halo
around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except his bottle-green coat, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

## 1k. Anvilmoot's crowd (dwarves on the streets)

The dwarves who walk Anvilmoot's streets for bustle (`STROLL_FOLK.dwarf` in `js/explore.js`; the map's
`stroll: {n, folk:'dwarf'}` in `tools/mapgen/anvilmoot.js`). **Standing in now:** the miner is Torvi the smith
(`sprites/folk/hm_smith.png`), the guard the Delve's dwarf warrior (`sprites/mine/mine_warrior.png`), and the
merchant, carter, housewife and apprentice are dwarf hero figures painted in random robes (they carry staves).
**Real art goes to:** `sprites/folk/source/<id>.png` (Claude cuts it with `python3 tools/cut_townsfolk.py <id>`
into `sprites/folk/<id>.png`, the file `js/placeholders.js` names; the game uses it as soon as it's there).
Walkers need no face. They're drawn at Durin's height, so keep them as stocky as the references.

**A hold miner coming off shift** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_miner.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a stocky dwarf miner coming off shift: a leather cap with a candle-stub lamp on its brim, a soot-smudged face and a braided brown beard tucked into his belt, a heavy canvas smock and leather apron, a pick over one shoulder and a small brass lantern hanging from the other hand, mid-stride as if walking. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**A guard of the hold** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_guard.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf guard of the hold on his rounds: a round iron helm with a nasal guard, a mail shirt under a deep red surcoat with a gold anvil on it, a long-hafted axe held upright beside him, a round shield on his back, a grey beard in two thick plaits, mid-stride as if patrolling. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**An ore merchant** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_merchant.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a prosperous dwarf ore merchant: a fur-trimmed blue coat over a fine embroidered waistcoat, a heavy gold chain, rings on his fingers, a ledger tucked under one arm and a small sack of ore samples in the other hand, a neat black beard with gold beads in it, mid-stride as if walking. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**An ore carter** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_carter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a broad dwarf ore carter: a sleeveless leather jerkin over a rough wool shirt, thick forearms, a sack of rocks on his back held by a strap across his chest, a coil of rope at his belt, a short red beard and a bald head, mid-stride as if walking under the load. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**A dwarf housewife going to market** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_wife.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a stout dwarf woman going to market: a long dark green dress with an embroidered hem under a white apron, a knitted shawl, her hair in two thick plaits wound round her head, a wicker basket of loaves and turnips on one arm, mid-stride as if walking. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**A smith's apprentice** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_walk_crafter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a young dwarf woman, a smith's apprentice: a scorched leather apron over rolled shirtsleeves, heavy gauntlets tucked in her belt, red cheeks, copper hair tied back in a short braid, carrying three bronze ingots stacked in her arms, mid-stride as if walking. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```


### Varg from Varg's Delve

Varg's Delve is the mining town below Anvilmoot (`docs/world-design.md`, "The wider world"), so Varg come up to
trade. **Standing in now:** Hollowmere's Varg traders, Gunnulf (`sprites/folk/hm_furs.png`) and Hrafna
(`sprites/folk/hm_fish.png`), for both the two traders at the ore market (`am_varg_ore` Bjarki, `am_varg_coal`
Yrsa, `FOLK` in `js/explore_folk.js`) and the Varg walkers in the crowd (`am_walk_varg_*`). **Real art goes to:**
`sprites/folk/source/<id>.png`, cut with `python3 tools/cut_townsfolk.py <id>`; the two traders also need a face
(Claude sets the face box in the tool's `FACES`, writing `portraits/small/<id>.jpg`).

**Bjarki, a Varg ore-buyer (stands at the ore market)** · Attach `sprites/folk/hm_furs.png` and `sprites/folk/hm_fish.png` as style references · Save as `sprites/folk/source/am_varg_ore.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two Varg (wolf-headed folk): three-quarter view facing right, feet flat at the bottom of the image.
This is Bjarki, a big grey Varg ore-buyer from a mining town: a miner's thick leather apron over a rust-red wool tunic with rolled sleeves, a broad belt with a set of brass scales and a purse hanging from it, a lump of copper ore held up in one paw as if sniffing it, the other paw on his hip, a scarred ear, standing at ease. Varg proportions: a grey wolf's head on a tall, broad human body, a head taller than a man, like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**Yrsa, a Varg charcoal-seller (stands at the ore market)** · Attach `sprites/folk/hm_furs.png` and `sprites/folk/hm_fish.png` as style references · Save as `sprites/folk/source/am_varg_coal.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two Varg (wolf-headed folk): three-quarter view facing right, feet flat at the bottom of the image.
This is Yrsa, a Varg woman who sells charcoal: soot-blackened arms to the elbow, a dark brown work dress with a sacking apron, a red kerchief round her neck, a sack of charcoal over one shoulder and a small shovel in the other paw, grey fur with a pale throat, her ears pricked, standing as if calling out to customers. Varg proportions: a grey wolf's head on a tall, broad human body, a head taller than a man, like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**A Varg miner up from Varg's Delve (walker)** · Attach `sprites/folk/hm_furs.png` and `sprites/folk/hm_fish.png` as style references · Save as `sprites/folk/source/am_walk_varg_miner.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two Varg (wolf-headed folk): three-quarter view facing right, feet flat at the bottom of the image.
This is a Varg miner coming up the mountain road: a battered leather helm with a candle lamp, a patched canvas smock dusty with rock, a pick over one shoulder and a lunch bundle tied in cloth in the other paw, dark grey fur, mid-stride as if walking. Varg proportions: a grey wolf's head on a tall, broad human body, a head taller than a man, like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**A Varg woman carting charcoal (walker)** · Attach `sprites/folk/hm_furs.png` and `sprites/folk/hm_fish.png` as style references · Save as `sprites/folk/source/am_walk_varg_carter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two Varg (wolf-headed folk): three-quarter view facing right, feet flat at the bottom of the image.
This is a Varg woman hauling charcoal to the forges: a short wool cloak over a rough brown dress, a wicker back-basket heaped with black charcoal, a walking staff in one paw, light grey fur and a braided mane, mid-stride as if walking under the load. Varg proportions: a grey wolf's head on a tall, broad human body, a head taller than a man, like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

## 1l. Thessaly's quest (The Gilded Daughter)

**Absalom Fenn, Keeper of the Golden Ledger**, who sits at the Guildhall's door on Exchange Square while Act I
needs the archive (`gd_clerk` in `js/explore_gilden.js`, `js/explore_thessaly.js`). **Standing in now:** a hero
figure (old man 3) painted in ash-grey robes (`look`). **Real art goes to:** `sprites/gilden/source/gd_clerk.png`
(Claude cuts it with `python3 tools/cut_gilden_people.py`, adding a face square to its `FACES`, into
`sprites/gilden/gd_clerk.png` and `portraits/small/gd_clerk.jpg`).

**Absalom Fenn, Keeper of the Golden Ledger** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_clerk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, stooped old archivist of a rich merchant port: a long dusty grey gown with ink-stained cuffs,
a black skullcap, white wisps of hair, half-moon spectacles on the end of his nose, a large iron key on a chain
round his neck that he keeps one hand closed over, and a small brass-bound ledger tucked under the other arm.
Suspicious, guarded expression. Ordinary proportions. Hard pixel edges, no glow halo around the figure.
Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground.
No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**House Vellacourt's hired mage**, who fights for the restored house in charter ambushes and as its bravos
(`gd_hire_vellacourt`, `HOUSES.vellacourt.hire`). **Standing in now:** a hero figure (middle-aged woman 4)
painted in midnight blue and gold. **Real art goes to:** `sprites/gilden/gd_hire_vellacourt.png` and
`portraits/small/gd_hire_vellacourt.jpg` (facing right, feet on the bottom edge, like the roster's stills).

**Vellacourt's hired mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_hire_vellacourt.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a sharp-eyed mercenary witch in the pay of a merchant house: a midnight-blue coat cut like a
duellist's, gold buttons, a gold coin badge pinned at her collar (the house's mark), black hair in a tight
braid, a short ebony staff topped with a violet crystal held ready, a faint violet arcane glow in her other
hand. Ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on
the figure. Portrait image, the figure about 768 pixels tall.
```

Also wanted for the quest, no stand-in yet: a **gold-coin staff topper** (the Vellacourt mark, Thessaly's gift
at the end; for the toppers sheet, `tools/cut_toppers.py`), and Severin Vellacourt's portrait for a
counting-room when the palaces get rooms.

## 1m. The Arena: the Xangar fighting pit (Red Wallow?)

The **Xangar** (from the user's old game Elfhome, where their banner was red) are an older orc tribe pushed to the
edges of the Tuskholds by the moderate Urth. They keep the old ways in the Mire: blood, glory, and a good fight,
**fair and to the finish**, then share a drink with whoever's still standing. Not the Urth's neat ceremonial steel:
their gear is **pit trophies**, rust-red dyed leather and iron, plates and helms taken from beaten foes of every
people, red ochre war-paint, ritual scars, and a red cloth or strip of red on everyone. Furious but honourable.
Design: `docs/arena-design.md`. All of it is registered in `js/placeholders.js` (ids below), so dropping a file at
its path is enough.

**People and fighters** · **attach** `sprites/frontline/source/urzog.png` and `sprites/folk/source/old_eldrin.png`.
**Save as** `sprites/arena/source/<id>.png` (Claude cuts them to `sprites/arena/<id>.png` and faces
`portraits/small/<id>.jpg`).

**`xg_champion.png`** · the Pit Champion, **Haxx'rikk'xarr, the Red Tusk** (name a placeholder): the boss you
fight last, and a companion if you beat him · stands in: `sprites/forest/orc_warboss.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is the champion of an orc fighting pit: a huge, scarred grey-green orc warrior in his prime,
broad and powerful, one tusk capped in red-painted iron. He wears mismatched trophy armour taken
from beaten champions of many peoples (a dwarf's steel pauldron, a knight's dented breastplate, a
wolf-pelt over one shoulder), rust-red dyed leather, red ochre war-paint in bold stripes across his
face and chest, ritual scars, a red cloth sash. He carries a great two-handed iron cleaver-axe
notched from many fights, resting on his shoulder. A confident grin, fierce but good-humoured: he
loves a good fight. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`xg_pitboss.png`** · the Pit-Mother, **Tugg'rurr** (placeholder), who runs the pit, takes challengers and keeps
the betting honest · stands in: `sprites/frontline/tusk_guard.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is the old orc woman who runs a fighting pit: grey-haired, heavy-set and shrewd, a retired
champion with many old scars and one milky eye, red ochre handprints painted on her cheeks. She
wears a long rust-red leather coat hung with trophies (teeth, rings, little banners of beaten
fighters), iron bangles, and carries a heavy iron-shod staff topped with a ram's skull, which she
bangs to start bouts. A purse of coin and a slate of wagers at her belt. Hard pixel edges, no glow
halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about
768 pixels tall.
```

**`xg_healer.png`** · the pit's healer, **Mother Lagg'virr** (placeholder), who mends every fighter after a bout,
free, like Canon Marrow in Wrenford · stands in: `sprites/folk/chaplain.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is an orc healer-witch of a fighting pit: a lean middle-aged orc woman with long black braids
threaded with bone beads and red thread, a red ochre stripe down her chin, wearing a hooded cloak of
dark red wool over a leather apron stained with salves, pouches of herbs and bandages at her belt,
a necklace of small bones. In one hand a gnarled staff wound with red cloth; the other hand raised
and glowing softly with warm golden healing light (the only glow, held in her palm). Kindly but
no-nonsense. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figure. Portrait image, the figure about 768 pixels tall.
```

**`xg_bookie.png`** · **Yuxx'pukk**, the bookmaker who takes your bets on other people's bouts · stands in: `sprites/frontline/tusk_militia.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a wiry, sly orc bookmaker at a fighting pit: a small sharp-eyed orc with a gold ring through
one ear and a red bandana, a patched red waistcoat over a bare chest, a chalk slate of odds under one
arm, a stick of chalk behind his ear, a jingling strongbox on a strap. Grinning, one hand held out
for coin. Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figure. Portrait image, the figure about 768 pixels tall.
```

**`xg_brawler.png`** · a Xangar pit-brawler (fighter `xg_brawler`, fists and grapples) · stands in: `sprites/forest/orc.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is an orc pit-brawler: a stocky, heavily muscled grey-green orc, bare-chested with red ochre
war-paint in stripes and handprints, ritual scars, iron-studded leather wraps round both fists and
forearms, rust-red dyed leather breeches, a red cloth tied round his head, a broken nose. Fists up,
ready to box or grapple, grinning. Hard pixel edges, no glow halo around the figure. Plain flat pure
green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`xg_berserker.png`** · a Xangar blood-berserker (fighter `xg_berserker`, two axes) · stands in: `sprites/forest/orc_bigun.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is an orc berserker of a fighting pit: a tall, rangy grey-green orc woman with a wild red-dyed
mohawk, red ochre smeared across her eyes like a mask, trophy armour of mismatched plates strapped
over rust-red leather (one human vambrace, one dwarf greave), a necklace of teeth, an iron hand-axe
in each hand. Mid-charge, roaring with joy. Hard pixel edges, no glow halo around the figure. Plain
flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground.
No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`xg_gladiator.png`** · a Xangar pit-warrior (fighter `xg_gladiator`, net and trident) · stands in: `sprites/frontline/tusk_spear.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is an orc pit-fighter: a muscular grey-green orc in a battered iron helm with a red horsehair
crest, one big iron shoulder-guard, red ochre war-paint, rust-red leather kilt, holding a weighted
rope net in one hand and an iron trident in the other, feet planted wide. Hard pixel edges, no glow
halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about
768 pixels tall.
```

**`xg_bloodcaller.png`** · a Xangar blood-caller, the pit's war-shaman (a wizard of the old ways, no
University) · stands in: `sprites/frontline/urzog.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is an orc war-shaman of a fighting pit: a gaunt, intense old grey-green orc man, his body
painted with red ochre spirals and handprints, a cloak of red-dyed hide fringed with bones and
feathers, a boar-skull headdress, a drum slung at his hip, and a staff of black wood crowned with
tusks, its tip burning with a small flickering crimson flame. Chanting, eyes rolled up. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image,
the figure about 768 pixels tall.
```

**Battle backdrop `backgrounds/arena.jpg`** (placeholder `arena_pit`) · stands in: `ruins` · attach `backgrounds/ruins.jpg`

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: the
floor of an orc fighting pit sunk into a misty marsh at dusk: a ring of packed red-brown mud and
trampled reeds, walled with tarred timber stakes and old stone, a red ochre circle painted on the
ground, iron braziers burning with crimson-orange fire, tiered stands of rough timber rising behind
with red banners and trophy shields nailed to the posts, bones and broken weapons in the corners,
reed huts and the wet grey Mire fading into fog beyond.
```

**Tileset sheet `sprites/ruins/tileset49_source.png`** (placeholder `sheet_arena`; the walkable pit map and the
`bt_pit` battle map, both still to build) · attach `sprites/ruins/tileset39_source.png` and `tileset4_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). Loose separate pieces on a
flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text,
no shadows touching other pieces. The pieces, all for an orc tribe's fighting pit in a marsh, rough
and red: a 3x3 set of square ground tiles of packed red-brown pit mud with a painted red ochre ring
across them (centre, edges and corners, so a big ring can be built); a plain red-mud ground tile and
a trampled-reed marsh ground tile; a straight run of the pit wall (tarred timber stakes lashed
together with a stone footing, about 200 px long) and a corner piece; tiered timber stands, about
300 x 200 px, with benches; a big gate of stakes and bone, closed and open; an iron brazier with
crimson-orange fire; a tall pole with a red banner and trophy shields nailed to it; a rack of iron
weapons and nets; a pile of bones and broken weapons; the bookmaker's booth, a reed-thatched stall
with a chalk slate of odds; the healer's hut, small, round, reed-roofed, with herbs drying and a red
cloth over the door; the champion's tent, a big hide tent painted with a red tusk; a big feasting
cauldron on a fire; a long trestle table with ale barrels; a wooden scaffold with a gong made from a
battered round shield; three different reed huts of the Xangar camp.
```

## 2. Places (tilesets and backdrops)

### Tilesets

**Format:** loose pieces on one sheet, saved as `sprites/ruins/tileset<N>_source.png`; Claude cuts it and places
the pieces. Attach two of the earlier sheets as style references (named on each). For a new sheet, this prompt with
the pieces listed where the brackets are:

**The tileset prompt** · attach `sprites/ruins/tileset_source.png` and `tileset4_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). Loose separate pieces on a
flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text,
no shadows touching other pieces. The pieces: [PIECES]
```

#### Anvilmoot, the great hold (planned; the King Badgers' home)

The greatest of the three Anvilfells holds of Albra's dwarves (`docs/badger-design.md`): proud, prosperous, old,
not ruined. Its sheets 42–45 (and two extra sheets of ore-cart track, 46–47), its backdrop and the Badgermaster's
people have arrived (`docs/art-prompts-archive.md`, "Anvilmoot"); the Thane too. The map would be `tools/mapgen/anvilmoot.js`.

> **Delivered (December 2026):** cut by `python3 tools/cut_ruins_tileset.py --sheet 39` into `ruins39` (pieces `tusk*`, sizes in `KIND_SCALE`), with a palisade gatehouse (`tuskGate`) the prompt didn't ask for, now shut across the March Road in the Holdings.

**The Tusk March, sheet 39** · attach `sprites/ruins/tileset_source.png` and `tileset4_source.png`; save as `sprites/ruins/tileset39_source.png`; the Tusk generators place each piece once it's cut

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). The farms and soldiers' works
of settled orcs: well made and well kept, turf, oak, stone, red spirals. Loose separate pieces on a
flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text,
no shadows touching other pieces. The pieces: an orc farmhouse, low and thick-walled, rough stone
below and timber above, a turf roof with grass on it, a carved wooden boar's head over a round-
topped door, smoke from the chimney, a woodpile and a rain barrel (tuskFarmhouse); a small stone
pigsty with a turf roof and a low doorway (tuskSty); a fat pink-and-black sow lying in mud with six
piglets (tuskPigs); a big bristly boar rooting in the grass (tuskBoar); a waist-high cairn of fitted
stones with a big flat stone on top cut with a deep spiral, little offerings on it (bread, a carved
boar, beads, a lock of hair), small standing stones round it (tuskSpiralShrine); a straight length
of oak palisade, sharpened stakes as thick as a man bound with iron bands, a plank walkway behind, a
red spiral banner on one stake (tuskPalisade); the gatehouse of the hold in the same palisade, two
timber towers and a heavy gate (tuskGate); a short line of sharpened stakes in a bank of earth with
a breastwork of stitched hides and boar bones behind it (tuskStakes); a tall painted post topped
with a boar skull, hung with feathers and red cloth (tuskTotem); a soldiers' tent of stitched hides
on a frame of bone and poles, a red spiral painted on the flap (tuskTent); a hunters' way-marker, a
boar skull on a short post with a red spiral painted on it (tuskMarker).
```

#### Wrenford's own art (sheets 37, 38 and 48)

All arrived (December 2026) and in, so Wrenford borrows nothing now. Sheets 37 and 38: the Remnant Library,
the University Church, the college gate towers, the Examination Schools, the Proctors' office, the Warded
Laboratory, the town's houses from the front, back and side, the Great Orrery, the busts, the Orrin Memorial,
benches, urns, ward-posts, the testing circles, the punt stage and punts, the sundial, lamp posts, a
bookseller's stall and a handcart of books. Sheet 48 (`ruins48`): the college chapels (`wrChapel`, Founders',
Orrin, All Absent, Lantern), Carrefax Tower and Founders' corner tower (`wrTower`, with its brass orrery), the
Lantern (`wrTowerLantern`), the Wren's Nest (`wrInn`), the Bird and Bell (`wrPub`), the quad gateways in their
low walls (`wrArch`, you walk through the gate) and the University's blue banners (`wrBanner`). The towers
have no door drawn, so they no longer open into rooms. Prompts in the archive.

#### Wrenford's college staircases

Your rooms and the lecturers' rooms (`js/explore_colleges.js`, `DONS` / `MY_ROOMS`) are up staircases in the
college quads. **Stands in now:** nothing; the doors are unmarked spots at the foot of the quads' gable-end
houses (`wrSide*`), found by walking up to them or by asking a guide. **Real piece:** `wrStaircase`, a doorway
with a painted board of names, set against those gable ends at each door. When it arrives Claude cuts it, sizes it
beside a wizard (a door about 1.1 wizards tall, like `wrChapel`'s) and places it at each `DONS` / `MY_ROOMS` spot in
`tools/mapgen/wrenford.js`. **Attach** `sprites/ruins/tileset37_source.png` and `tileset48_source.png`.

**Sheet 49, college staircases** · save as `sprites/ruins/tileset49_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). An Oxford-style university town
in honey-coloured stone, well kept, with blue slate and black ironwork; nothing ruined, no moss. Keep
every piece in true proportion to the attached sheets' buildings. Loose separate pieces on a flat
#101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no
shadows touching other pieces. The pieces: four college staircase doorways, each a narrow arched
doorway in honey stone with a heavy oak door standing half open on a dark stair, a worn stone step,
and beside it a small painted black board with a row of names in white lettering (shown as tiny
illegible white lines) under a staircase letter (shown as one bold white mark); one with a
wrought-iron lamp over the arch, one with wisteria round it, one with a boot-scraper and a bucket,
one with a stack of books left on the step. Each doorway about 120 px tall, made to stand against the
end wall of a house; drawn as a flat wall section about 140 px wide with nothing behind it.
```

#### Gilden, third pass (sheets 35–36)

Sheet 35 (the Salt Purse, the Charterhouse, the Narrows Office) arrived and is in (prompt in the archive).

What Gilden still borrows or lacks, and what stands in now:

| Stand-in now (piece, from) | Meant to be | Real piece |
|---|---|---|
| nothing | the three houses' banners at their palace gates, and Vellacourt's bare pole | `bannerAshcombe`, `bannerVarenne`, `bannerQuarrender`, `bannerVellacourt` |
| nothing | the palaces' garden railings | `railing`, `railGate` |
| nothing | the gnomes' wind kites and wind gauge on the Skyport | `windKite`, `windGauge` |
| nothing | something kept up on the mole by the Harbour Light | `moleFigurehead` |
| a house-marked crate (`crateScale`) | the quintessence strongbox going south under guard | `quintBox` |
| nothing | the Charter Board, and the Narrows Office's sailings slate | `charterBoard`, `sailingsSlate` |
| the plain cart (`cart`) | copper ore come down the Ore Road | `oreWagon` |
| nothing | a well for Exchange Square | `gdWell` |

**Sheet 36, props** · attach `sprites/ruins/tileset33_source.png` and `tileset32_source.png`; save as `sprites/ruins/tileset36_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A rich, well-kept merchant
port: clean paint, gilt and brass, no moss, no ruin, no snow. Keep every piece in true proportion to
the attached sheets' buildings and props. Loose separate pieces on a flat #101217 background, 16 px
gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: three silk banners on tall gilt-topped poles, about twice a door's height, one
red with a gold flame over a hammer, one deep blue with a silver anchor, one violet with a gold
winged scale; a fourth pole, bare, with a scrap of torn gold cloth and a coin mark half scraped off;
a stretch of black wrought-iron railing with gilt spear-head finials on a low stone plinth, about
chest high to a person, between two stone gate piers topped with urns, and a matching double gate;
two gnome wind kites in brass and coloured silk flying from tether posts with winches, the kite high
above the post; a brass wind gauge on a pole with spinning cups and a little propeller; a ship's
figurehead (a crowned sea-queen) restored, painted and gilded, on a clean stone plinth with a brass
plaque; an iron-bound strongbox sealed with three red wax seals on a handcart, about knee high, a
glowing violet light through its keyhole, a halberd stand beside it; the Charter Board, a big notice
board under its own small slate roof, covered in charters with red and blue seals, about a man's
height; a slate on an easel listing sailings in chalk; a city well-head in pale stone with a gilt
wrought-iron crown, a pulley and a brass cup on a chain, a little brass coin-box on its rim, the rim
about waist high to a person; a heavy wagon of green-streaked copper ore with iron-tyred wheels,
about a man's height.
```

When they arrive: Claude sets each piece's size beside a wizard in a map render and swaps them in
`tools/mapgen/gilden.js` (registry ids `piece_gd3_*`).

#### Ships' decks (the Narrows' boardings)

A boarding in Run the Narrows is fought on a battle map, `bt_deck` (`tools/mapgen/battle.js`): the Kittiwake and a
Varg raider grappled side by side. **Stands in now:** Hollowmere's plank docks (`K` ground) on open water, with
crates, barrels and nets from the docks. Registry id `piece_deck` in `js/placeholders.js`; when it arrives Claude
cuts it, sizes it beside a wizard and swaps the decks in. **Attach** `sprites/ruins/tileset2_source.png` and
`tileset29_source.png` (the galleon).

**Sheet 46, two ships' decks from above** · save as `sprites/ruins/tileset46_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). Two sailing ships seen from
almost straight above, so their decks can be walked on and fought over, each about 14 tiles long and
7 tiles wide (about 1400 × 700 px), bow pointing right. Loose separate pieces on a flat #101217
background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows
touching other pieces. The pieces: a trim merchant ship's whole deck in blue paint and gold leaf,
pale scrubbed planking, a low rail all round, a hatch with a grating, the round foot of the mainmast
and of the foremast, a ship's wheel on a raised quarterdeck at the stern with two short stairs, coils
of rope, a ship's bell; a Varg raider's whole deck, longer and narrower, dark tarred planking, black
rail, a carved wolf's-head prow, rowers' benches along both sides with oars shipped, a round shield
hung on the rail every few feet, one mast; three grappling lines with iron hooks; a gangplank,
about two tiles long; a broken section of rail; a fallen spar with torn sail cloth; a coil of
smoking rope; a spilled barrel of fish; a sea-chest; a lantern hung on a short post.
```

### Battle backdrops

**Format:** a painting, 1672 × 941 JPEG, saved as `backgrounds/<name>.jpg`. Attach `backgrounds/ruins.jpg`. A new
one uses this prompt with the setting where the brackets are:

**The backdrop prompt** · attach `backgrounds/ruins.jpg`

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: [SETTING]
```

**`backgrounds/spine.jpg`** · stands in: Frostmarket's painting; the Spine expedition's fight against the Spine Sow (`spineFight` in `js/explore_badgers.js`, placeholder `arena_spine`)

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a high
snowfield in a vast mountain range at dusk: a den under an overhang of black rock, raked claw marks
and old bones in the snow by its mouth, a frozen tarn below, jagged peaks and drifting snow behind,
the trampled snow of the foreground churned by something very large
```

**`backgrounds/wound.jpg`** · for the Wound itself, once its map is built (then add it to `ARENA_MAPS`)

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: the edge
of the Wound: a glowing purple-white rift, floating rubble and inside-out houses, crystal spill in
all eight element colours, a huge barred gate far behind
```

Also: `backgrounds/mine.jpg` (1c) and `backgrounds/anvilmoot.jpg` (Anvilmoot, above).

---

## 3. The Ossuary Crusade (the catacomb squad game)

Everything in `js/catacomb.js` is drawn on the canvas until its art arrives; each piece in the game is in the
placeholder registry (`js/placeholders.js`, ids `cc_*`), and the game uses the real file once it's at the
registry's path. Figures come on flat green (or black, for the glowing dead): save them in
`sprites/catacomb/source/` and a cutter (written when the first arrive, like `tools/cut_fighters.py`) makes
the transparent file the game reads. Rows marked *planned* are for parts not built yet
(`docs/catacomb-design.md`, Build order). The same prompts, with copy buttons, are on the Ossuary Crusade
art page (an Artifact).

### The lance from above

**Format:** Seen from straight above, facing up (north), 512 × 512, on flat green. Saved in `sprites/catacomb/`; a cutter keys out the green when the first ones arrive. Drawn rotated to the knight's facing.

**Shared prompt** (attach `sprites/mary.png` and `sprites/fighters/source/knight.png`; replace `[DESCRIPTION]`, and `[BACKGROUND]` with the line below):

> Pixel-art game sprite for a top-down tactics game, seen from directly overhead (a bird's-eye view looking straight down on the top of the helmet and the shoulders, not a 3/4 view), in the same pixel-art style, palette and level of detail as the attached figures. This is [DESCRIPTION]. The figure faces UP, toward the top of the image, with the staff held out ahead of it. Centred on a square canvas, filling about 80% of it. Hard pixel edges, no drop shadow, no glow halo reaching the edges. [BACKGROUND] Square image, 512 × 512 pixels.

`[BACKGROUND]`: Plain flat pure green (#00FF00) background, nothing else in the picture, no text. No green anywhere on the figure.

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `sprites/catacomb/source/knight_top.png` → `sprites/catacomb/knight_top.png` (placeholder `cc_knight_top`) | Star-Knight from above: the two Star-Knights, Brother Cuthwin and Sister Ysmay | a canvas drawing (plate, helm, staff) | `ART.star` in `js/catacomb.js` | a Star-Knight in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man, a domed great helm with a low crest running front to back, a long wooden staff held forward in the right hand with a glowing blue-white crystal at its tip |
| `sprites/catacomb/source/mary_top.png` → `sprites/catacomb/mary_top.png` (placeholder `cc_mary_top`) | Mary the Devoted from above: the Preceptor, who carries the Reliquary | a canvas drawing with a gold box on her back | `ART.preceptor` in `js/catacomb.js` | Mary the Devoted (the attached white-and-gold priestess) as a knight of the Order in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man with richer gold, an open-faced helm showing the top of her black bob of hair, a gilded reliquary casket of a saint's bones strapped to her back, a long staff held forward in the right hand with a glowing blue-white crystal at its tip |
| `sprites/catacomb/source/censer_top.png` → `sprites/catacomb/censer_top.png` (placeholder `cc_censer_top`) | Censer-bearer from above: Brother Halloran, who swings the Holy Fire | a canvas drawing with a swinging orange ball | `ART.censer` in `js/catacomb.js` | the Censer-bearer, a knight in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man, with bronze trim instead of gold and no staff: a heavy brass censer on a chain held out ahead in the right hand, glowing orange coals and a curl of incense smoke |
| `sprites/catacomb/source/confessor_top.png` → `sprites/catacomb/confessor_top.png` (placeholder `cc_confessor_top`) | Your knight from above: you, the lance's Confessor (recoloured to your own robe and element) | a canvas drawing trimmed in your wizard's colour | `ART.confessor` in `js/catacomb.js` | a knight in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man, whose enamel trim and surcoat are PURPLE with gold edging and whose staff crystal glows BLUE (the game recolours the purple to each player's robe and the blue to their element, so keep those two colours pure) |

### The dead from above

**Format:** Seen from straight above, facing up, 512 × 512, on flat black (they glow). Saved in `sprites/catacomb/`.

**Shared prompt** (attach `sprites/echoes/dark_strong.png` and `sprites/skeleton2.png`; replace `[DESCRIPTION]`, and `[BACKGROUND]` with the line below):

> Pixel-art game sprite for a top-down tactics game, seen from directly overhead (a bird's-eye view, not a 3/4 view), in the same pixel-art style and level of detail as the attached figures. This is [DESCRIPTION]. It faces UP, toward the top of the image. Centred on a square canvas, filling about 75% of it. Hard pixel edges. [BACKGROUND] Square image, 512 × 512 pixels.

`[BACKGROUND]`: Plain flat black (#000000) background, nothing else in the picture, no text; any glow fades out well before the edges.

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `sprites/catacomb/source/shade_top.png` → `sprites/catacomb/shade_top.png` (placeholder `cc_shade_top`) | Shade from above: a shade, the swarm of the Unquiet | a canvas wisp with a tail and two dark eyes | `ART.shade` in `js/catacomb.js` | a shade, one of the Unquiet: a hunched, translucent ghost of pale green-white light, long clawed hands reaching forward, hollow dark eye-sockets, its lower body trailing away behind it into a wisp |
| `sprites/catacomb/source/wailer_top.png` → `sprites/catacomb/wailer_top.png` (*planned*) | Wailer from above: a wailer, whose Wail shakes knights | not in the game yet | planned (build step 2) | a wailer: a tall, thin female ghost of pale violet-white light, head thrown back and mouth open in a scream, long hair and rags streaming out to both sides |
| `sprites/catacomb/source/revenant_top.png` → `sprites/catacomb/revenant_top.png` (*planned*) | Revenant from above: a revenant, a dead knight's ghost | not in the game yet | planned (build step 2) | a revenant: the ghost of a knight in rusted, broken ghost-plate, pale green light leaking from the joints, a broken greatsword held forward, heavy and broad |
| `sprites/catacomb/source/gravelord_top.png` → `sprites/catacomb/gravelord_top.png` (*planned*) | Grave-lord from above: the Grave-lord, the campaign's last foe | not in the game yet | planned (mission 8) | the Grave-lord: an ancient necromancer bound into his own ghost, a crowned skull, a vast tattered robe spreading round him like a pool of shadow, violet witch-fire in both hands; twice the size of a shade |
| `sprites/catacomb/source/skeleton_top.png` → `sprites/catacomb/skeleton_top.png` (*planned*) | Bound dead from above: the necromancers' raised skeletons | not in the game yet | planned (build step 3) | a skeleton warrior raised by necromancers: a skull, bony shoulders in scraps of rusted mail, a rusty spear held forward, a round wooden shield on its left arm; dull bone colours, no glow |
| `sprites/catacomb/source/necro_top.png` → `sprites/catacomb/necro_top.png` (*planned*) | Necromancer from above: a necromancer of the Gravemarches | not in the game yet | planned (build step 3) | a necromancer of the Gravemarches: a hooded figure in black and bone-white robes with a high collar, a staff topped with a small skull held forward, a faint violet glow at the hands |

### The Order, front-on

**Format:** Battle-sprite format: full figure, facing right, feet on the bottom edge, about 768 px tall, on flat green. The faces for the squad bar are cropped from them (`FACES` in `tools/make_portrait_thumbs.py` → `portraits/small/<id>.jpg`).

**Shared prompt** (attach `sprites/mary.png` and `sprites/fighters/source/knight.png`; replace `[DESCRIPTION]`, and `[BACKGROUND]` with the line below):

> Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is [DESCRIPTION]. Hard pixel edges, no glow halo around the figure. [BACKGROUND] No shadow on the ground. Portrait image, the figure about 768 pixels tall.

`[BACKGROUND]`: Plain flat pure green (#00FF00) background, nothing else in the picture, no text. No green anywhere on the figure.

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `sprites/catacomb/source/plate.png` → `sprites/catacomb/plate.png` (placeholder `cc_plate`) | The plate, empty: the armour drawn over any wizard's own sprite, their head showing through | a steel helm frame round the face (`.cc-helm` in `css/catacomb.css`) | the squad bar and close-ups in `js/catacomb.js` | a suit of the Order of the Shooting Star's reliquary plate standing EMPTY in a wizard's pose, holding a long wooden staff with a glowing blue-white crystal tip: huge, bulky ivory-white enamelled plate with gold trim, enormous rounded pauldrons each with a gold eight-pointed star, a white tabard with a large gold star, the suit about one and a half times as wide as the attached young wizard and a little taller. The helm is open at the face and has NO HEAD in it: where the head and neck would be is flat pure green, the same as the background, so the game can show a wizard's own head through it **Also attach** `sprites/hero/young_man_1.png`. |
| `sprites/catacomb/source/cc_cuthwin.png` → `sprites/catacomb/cc_cuthwin.png` + `portraits/small/cc_cuthwin.jpg` (placeholder `cc_cuthwin`) | Brother Cuthwin: a Star-Knight of the lance | the knight's face (`portraits/small/knight.jpg`) in a helm frame | `LANCE` in `js/catacomb_engine.js`, `faceSrc()` in `js/catacomb.js` | Brother Cuthwin, a Star-Knight of the Order in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man, helm open, a broad weathered man of fifty with a shaved head and grey stubble, a calm hard face, a long staff with a glowing blue-white crystal tip |
| `sprites/catacomb/source/cc_ysmay.png` → `sprites/catacomb/cc_ysmay.png` + `portraits/small/cc_ysmay.jpg` (placeholder `cc_ysmay`) | Sister Ysmay: a Star-Knight of the lance | the soldier's face (`portraits/small/soldier.jpg`) in a helm frame | `LANCE` in `js/catacomb_engine.js`, `faceSrc()` in `js/catacomb.js` | Sister Ysmay, a Star-Knight of the Order in huge, bulky reliquary plate armour of the Order of the Shooting Star: ivory-white enamelled plate with gold trim, enormous rounded pauldrons each bearing a gold eight-pointed star, a broad back plate, the whole suit about one and a half times as wide as a man, helm open, a lean young woman of about twenty-five with a long dark braid over one pauldron and a thin scar through one eyebrow, fierce and eager, a long staff with a glowing blue-white crystal tip |
| `sprites/catacomb/source/cc_halloran.png` → `sprites/catacomb/cc_halloran.png` + `portraits/small/cc_halloran.jpg` (placeholder `cc_halloran`) | Brother Halloran: the lance's Censer-bearer | the halberdier's face (`portraits/small/halberdier.jpg`) in a helm frame | `LANCE` in `js/catacomb_engine.js`, `faceSrc()` in `js/catacomb.js` | Brother Halloran, the lance's Censer-bearer, in the Order's huge, bulky ivory-white reliquary plate with bronze trim instead of gold, helm open, a stout older man with a thick red beard going grey, swinging a heavy brass censer on a chain with glowing coals and a curl of incense smoke; no staff |
| `sprites/catacomb/source/revenant.png` → `sprites/catacomb/revenant.png` (*planned*) | Revenant, front-on: a revenant as a battle sprite | not in the game yet | planned (a fought-out duel or a close-up) | a revenant: the ghost of a dead knight in rusted, broken plate, pale green light leaking from the joints and the eye-slits, a broken greatsword in both hands, translucent and fraying at the edges **Background:** Plain flat black (#000000) background, nothing else in the picture, no text; any glow fades out well before the edges. |

### The catacomb's tiles

**Format:** One sheet of loose pieces, every tile square, seen from straight above. Save as `sprites/catacomb/tiles_source.png`; a cutter is written when it arrives.

**Shared prompt** (attach `sprites/ruins/tileset24_source.png` and `sprites/ruins/tileset10_source.png`; replace `[DESCRIPTION]`):

> Pixel-art game tiles for a top-down tactics game, seen from DIRECTLY ABOVE (not a 3/4 view), in the same pixel-art style, palette and stonework as the attached sheets. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other pieces. Every floor and wall tile exactly square, about 128 × 128 px. The pieces: [DESCRIPTION]

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `sprites/catacomb/tiles_source.png` (placeholder `cc_tiles`) | Catacomb tile sheet: floor, ossuary wall, rock, shafts, the shrine and more | drawn on the canvas (`buildMapCanvas` in `js/catacomb.js`) | `buildMapCanvas()` in `js/catacomb.js` | four catacomb floor flagstone tiles (worn, one cracked, one with a small drain); two tiles of solid rough black rock (the top of solid rock); four ossuary wall tiles seen from above (the tops of walls built of stacked bones, rows of skulls in niches); a grave shaft tile (a round black pit with a broken stone lip and faint green mist rising); a small shrine of the Hierarchy (a white stone altar slab inlaid with a gold eight-pointed star); a rubble tile; a heavy wooden door seen from above, shut, and the same door open; an iron brazier, unlit and lit; stone stairs going down; a flooded floor tile; a ring of glowing blue glyphs on the floor (the landing point) |

### Painting

**Format:** A painting, portrait 3:4, cut down to a 600 × 800 JPEG like the loading screens.

**Shared prompt** (attach `backgrounds/splash.jpg`; replace `[DESCRIPTION]`):

> A painterly dark-fantasy loading-screen illustration in the same style, palette and lighting as the attached image. Portrait, 3:4. [DESCRIPTION]. Leave the bottom fifth calm and dark (a progress bar and a line of text go there) and the top fifth fairly plain (a title may go there). No text, no logo, no UI, no border. Rich, atmospheric, a single clear focal point.

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `backgrounds/loading_catacomb.jpg` (placeholder `cc_loading`) | The lance in the bone corridor: the painting behind the setup screen (and a loading screen later) | a dark blue gradient | `showSetup()` in `js/catacomb.js` | Five huge knights in bulky ivory-white and gold plate, gold eight-pointed stars on their pauldrons, advance down a narrow catacomb corridor walled with skulls and stacked bones; the crystal tips of their staves throw cold blue-white light ahead, one bolt streaking away like a falling star; at the far end of the light, pale green-white ghosts with reaching hands gather in the dark, and a censer swings orange at the back of the line |

---

## 4. Other placeholders

- **The winks table** (`js/explore_pub.js`): drawn with CSS. Fine as it is; a prompt for a pixel-art table is in
  Part 2, 5f.
- **Wenna and the Lamplighter** (Cindergate, Gloamside) use Echo sprites: prompts in Part 2, section 1.
- **The four invented dons** (Dr Penhallow, Mr Quill, Canon Marrow, Widow Coyle) are recolours of two base figures
  (`tools/make_folk_sprites.py`); their own art would use the people prompt in section 1.
- **The field dressing** (`ITEMS.dressing` in `js/explore.js`): its icon is drawn in
  canvas (`drawDressing`, a rolled bandage). Real art: a piece called `dressing` on a loot sheet like sheet 13
  (`sprites/ruins/tileset13_source.png`, cut by `tools/cut_ruins_tileset.py`), then give the item `piece: 'dressing'`
  in place of `draw`. Attach `sprites/ruins/tileset13_source.png` as the style reference:

```text
A single pixel-art item in exactly the same style, scale and level of detail as the potions and loot on the
attached sheet: a field dressing, a tight roll of off-white linen bandage tied with a twist of red thread, a
small clay pot of green salve beside it. Seen from slightly above, as the potions are. Hard pixel edges, no
glow. Plain flat dark background (#101217), nothing else in the picture, no text, no shadow.
```

---

# Part 2: More art (prompts for image generation)

Nothing here is in the game yet. What's done is in `docs/art-prompts-archive.md`. **Still to do:** Wenna, the
Lamplighter, Old Marda and the wounded gleaners; duel backdrops per wizard; more fantasy races and creatures; the
hats sheet and the creator's parchment panel; familiars (owl, cat, toad, raven: the brief and prompts are in
`docs/world-design.md`, "Familiars").

### 1. Cheap, high-value first (one image each)

**Attach** a fighter sprite or two (e.g. `sprites/soldier.png`). **Save as** `sprites/fighters/source/<name>.png`.

**Wenna the baker (stands in with an Echo)**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a stout middle-aged woman
baker in a soot-stained apron, flour on her arms, holding a long bread peel, warm ember-lit, living
in a burnt fire-district. Hard pixel edges. Plain flat black background, nothing else in the
picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768 pixels
tall.
```

**The Lamplighter (stands in with an Echo)**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a thin old lamplighter in a
dark hooded coat, carrying a long brass lamp-pole with a pale violet flame, a lantern at the belt.
Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no glow or
shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Old Marda, the Gleaners' Rest landlady**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a tough grey-haired tavern
keeper, sleeves rolled, a ladle in one hand, a scar across the cheek. Hard pixel edges. Plain flat
black background, nothing else in the picture, no text, no glow or shadow touching the edges.
Portrait image, the figure about 768 pixels tall.
```

**A wounded gleaner**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a scavenger in patched
leathers and a satchel of glowing crystals, bandaged arm, kneeling and leaning on a crowbar. Hard
pixel edges. Plain flat black background, nothing else in the picture, no text, no glow or shadow
touching the edges. Portrait image, the figure about 768 pixels tall.
```

**A rival gleaner captain**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a mercenary captain in a dyed
tabard, sword on the shoulder, a pouch of glowing quintessence crystals at the belt. Hard pixel
edges. Plain flat black background, nothing else in the picture, no text, no glow or shadow touching
the edges. Portrait image, the figure about 768 pixels tall.
```

**Duel backdrops, one per wizard** (attach `backgrounds/ruins.jpg`; save as `backgrounds/<name>.jpg`, then set that
wizard's `arena` in `characters.json`):

**`forge.jpg` (Durin)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a dwarven
forge hall: great anvils, a river of molten metal in a stone channel, chains and hoists, carved
pillars
```

**`fjord.jpg` (Skadi)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a frozen
fjord shrine: an ice-bound wooden shrine on a rocky shore, frozen sea, northern lights
```

**`seatemple.jpg` (Nerissa)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a sunken
sea temple: drowned columns, kelp, shafts of green light from above, shells and coral
```

**`crypt.jpg` (Valdris, Daveron)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a
necromancer's crypt: stone tombs, bones in niches, green candles, an iron chandelier
```

**`gnomelab.jpg` (Fizzwick)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a
cluttered gnome alchemy lab: bubbling flasks, brass contraptions, shelves of jars, a little furnace
```

**`ballroom.jpg` (Thessaly)**

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a noble's
marble ballroom: chandeliers, tall windows, a polished floor, gilt mirrors
```

### 3. Character creation

**A sheet of wizard hats** · attach a hero figure (`sprites/hero/young_man_1.png`)

```text
A sheet of 12 pixel-art wizard hats and hoods, front-facing, in the same style as the attached
figure, on a flat pure green (#00FF00) background, spaced apart, no text.
```

**The creator's parchment panel**

```text
A parchment UI panel with an ornate gold-and-leather border and a blank centre, suitable for 9-slice
scaling, pixel-art fantasy style, no text.
```

### 4. Fantasy races (hero bases and NPCs)

**Hero figures** must keep the hero colours (purple robe, gold trim, silver hair, blue magic) so they recolour, and
human-range skin. One male and one female, young, middle-aged and old. **Attach** `sprites/hero/young_man_1.png`
(or the matching slot). **Save as** `sprites/hero/source/<slot>_<n>.png`.

**Gnome (attach `sprites/fizzwick.png` too)**

```text
Full-body pixel-art fantasy wizard, standing, facing right, 3/4 view, feet at the bottom, on a flat
pure green (#00FF00) background. Purple robe and hat, gold trim, silver-grey hair, blue magic glow
in one hand, a wooden staff in the other. Same style and proportions as the attached figure. Human-
range skin tone. This is a tiny gnome tinker-wizard, big nose, wild hair, goggles on the hat, potion
bottles on a bandolier, a staff with a brass gadget on top
```

**Halfling**

```text
Full-body pixel-art fantasy wizard, standing, facing right, 3/4 view, feet at the bottom, on a flat
pure green (#00FF00) background. Purple robe and hat, gold trim, silver-grey hair, blue magic glow
in one hand, a wooden staff in the other. Same style and proportions as the attached figure. Human-
range skin tone. This is a small barefoot halfling hedge-mage with curly hair, a pipe, a walking-
stick staff and a pack
```

**Fae-touched**

```text
Full-body pixel-art fantasy wizard, standing, facing right, 3/4 view, feet at the bottom, on a flat
pure green (#00FF00) background. Purple robe and hat, gold trim, silver-grey hair, blue magic glow
in one hand, a wooden staff in the other. Same style and proportions as the attached figure. Human-
range skin tone. This is a wizard with small curled horns, a long tail and gold eyes
```

**NPC and fighter races** (black background; attach a fighter sprite; save as `sprites/fighters/source/<name>.png`):

**Orc warrior**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a hulking green-skinned orc
warrior with a cleaver and spiked pauldrons. Hard pixel edges. Plain flat black background, nothing
else in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about
768 pixels tall.
```

**Orc shaman**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is an orc shaman with bone
fetishes and a smoking skull staff. Hard pixel edges. Plain flat black background, nothing else in
the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Orc archer**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is an orc archer with a crude
longbow. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no
glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Goblin scavenger**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a skinny goblin scavenger
with a sack of stolen crystals and a rusty knife. Hard pixel edges. Plain flat black background,
nothing else in the picture, no text, no glow or shadow touching the edges. Portrait image, the
figure about 768 pixels tall.
```

**Goblin firebomber**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a goblin firebomber holding a
lit bomb. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no
glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Goblin boss**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a goblin boss riding a giant
rat. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no glow or
shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Stone golem (make eight, one per element colour)**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a hulking stone golem, rune-
carved, glowing cracks in [ELEMENT COLOUR]. Hard pixel edges. Plain flat black background, nothing
else in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about
768 pixels tall.
```

**Clockwork golem**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a small clockwork brass golem
servant. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no
glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Ratman thief**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a hunched ratman thief with a
hooked dagger. Hard pixel edges. Plain flat black background, nothing else in the picture, no text,
no glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Ratman plague-priest**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a ratman plague-priest with a
censer. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no glow
or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Spill-mutated dog**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a spill-mutated stray dog
with glowing crystal growths. Hard pixel edges. Plain flat black background, nothing else in the
picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768 pixels
tall.
```

**Sewer eel-thing**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a lurking sewer eel-thing
rising from a grate. Hard pixel edges. Plain flat black background, nothing else in the picture, no
text, no glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Haunted armour**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a wandering animated suit of
armour, the echo of a dead city guard. Hard pixel edges. Plain flat black background, nothing else
in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Will-o'-wisp (one per element colour)**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a will-o'-wisp in [ELEMENT
COLOUR]. Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no
glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Spill-drunk troll**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a spill-drunk troll sleeping
under a bridge. Hard pixel edges. Plain flat black background, nothing else in the picture, no text,
no glow or shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

**Drowned harbourmaster**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a ghostly drowned
harbourmaster, dripping, a lantern of cold light. Hard pixel edges. Plain flat black background,
nothing else in the picture, no text, no glow or shadow touching the edges. Portrait image, the
figure about 768 pixels tall.
```

**Forge-imp**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a forge-imp made of embers.
Hard pixel edges. Plain flat black background, nothing else in the picture, no text, no glow or
shadow touching the edges. Portrait image, the figure about 768 pixels tall.
```

### 5. More prompts (round 2)

#### 5a. Arena backdrops for Explore fights

Every place's backdrop is done but `wound`: its prompt is in Part 1, "Battle backdrops".

#### 5c. The introduction scroll's drawings (replacing the SVG line art)

`js/explore_intro.js` draws them in code (`INK`) until these arrive. Landscape 3:2; **save as** `sprites/intro/<name>.png`.

**`wound.png`**

```text
A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old
natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft
vignette into the parchment at the edges. No text, no border. Landscape 3:2. Subject: a great walled
city seen from a hill, a jagged rift glowing through its centre, houses lifting into the air above
it
```

**`scales.png`**

```text
A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old
natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft
vignette into the parchment at the edges. No text, no border. Landscape 3:2. Subject: a merchant's
balance with a small glowing crystal far outweighing a heap of gold coins
```

**`finder.png`**

```text
A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old
natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft
vignette into the parchment at the edges. No text, no border. Landscape 3:2. Subject: a hooded
scholar with a lantern at a cottage door at night, a child peering out
```

**`wrenford.png`**

```text
A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old
natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft
vignette into the parchment at the edges. No text, no border. Landscape 3:2. Subject: a university
town's gate tower and a stone bridge over a river, a small wren on the parapet in the foreground
```

**`council.png`**

```text
A sepia ink illustration on aged parchment, in the style of a 17th-century woodcut or an old
natural-history engraving: fine hatched lines, a little ink wash, no colour except brown ink, a soft
vignette into the parchment at the edges. No text, no border. Landscape 3:2. Subject: seven robed
mages around a round table, the one standing at the head with an open book, light bursting from its
pages
```

#### 5e. Greater Elementals (bosses)

A boss at the heart of each inner district, about one and a half times the strong Echoes' height. **Attach**
`sprites/echoes/fire_strong.png` and `water_strong.png`. **Save as** `sprites/fighters/source/greater_<element>.png`.

**Fire**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the fire heart of a ruined district, shaped from molten slag and forge chains, with the faint
outline of the citizen it once was and a glowing core in the chest. In the same style as the
attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing else in
the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Air**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the air heart of a ruined district, shaped from a whirlwind of roof tiles and torn sails, with the
faint outline of the citizen it once was and a glowing core in the chest. In the same style as the
attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing else in
the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Lightning**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the lightning heart of a ruined district, shaped from copper rods, with a storm cloud for a head,
with the faint outline of the citizen it once was and a glowing core in the chest. In the same style
as the attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing
else in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about
768 pixels tall.
```

**Arcane**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the arcane heart of a ruined district, shaped from floating book pages and orbiting rune rings, with
the faint outline of the citizen it once was and a glowing core in the chest. In the same style as
the attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing else
in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Water**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the water heart of a ruined district, shaped from harbour water, with a sunken ship's figurehead for
a face, with the faint outline of the citizen it once was and a glowing core in the chest. In the
same style as the attached Echoes, half again as tall. Hard pixel edges. Plain flat black
background, nothing else in the picture, no text, no glow or shadow touching the edges. Portrait
image, the figure about 768 pixels tall.
```

**Earth**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the earth heart of a ruined district, shaped from cut quarry blocks and mine rails, with the faint
outline of the citizen it once was and a glowing core in the chest. In the same style as the
attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing else in
the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about 768
pixels tall.
```

**Ice**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the ice heart of a ruined district, shaped from icicles, with a frozen market awning as a cloak,
with the faint outline of the citizen it once was and a glowing core in the chest. In the same style
as the attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing
else in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about
768 pixels tall.
```

**Dark**

```text
Pixel-art full-body figure in exactly the same style and level of detail as the attached images:
three-quarter view facing right, feet flat on the bottom edge. This is a towering Greater Elemental,
the dark heart of a ruined district, shaped from grave soil and tattered shrouds, with violet eyes,
with the faint outline of the citizen it once was and a glowing core in the chest. In the same style
as the attached Echoes, half again as tall. Hard pixel edges. Plain flat black background, nothing
else in the picture, no text, no glow or shadow touching the edges. Portrait image, the figure about
768 pixels tall.
```

#### 5f. Smaller items

**Rank badges** · would replace the emoji in `RANKS` in `js/profiles.js`

```text
A row of 8 round pixel-art medallions on a flat pure green (#00FF00) background, spaced apart, from
plain to grand: a candle (Novice), a scroll (Apprentice), a crystal ball (Initiate), a four-point
star (Adept), a crescent moon (Magus), a flame (Sorcerer), a lightning bolt (Archmage), a crown over
a staff (Grand Archmage). No text.
```

**Tabletop card frame and card back**

```text
A blank fantasy trading-card frame, portrait 5:7, ornate gold-and-leather border, a parchment text
box in the lower half, an empty art window in the upper half, a small round gem socket top-left for
the mana cost; and beside it a matching card back with a circle of 12 mystic glyphs in gold on deep
purple. No text.
```

**A winks table** · for `js/explore_pub.js`

```text
Top-down pixel art of a green baize pub table on a dark wooden floor, a small brass cup in the
middle, a scatter of red, blue, green and yellow tiddlywinks, a tankard ring stain on the edge.
```

**Element icons** · could replace the emoji on the wheel and in the satchel

```text
A row of 8 round pixel-art icons with a thin gold rim on a flat black background, spaced apart: a
flame, a swirl of wind, a lightning bolt, a violet star rune, a wave, a rock, a snowflake, a
crescent moon with a skull. No text.
```

**Spell minigame backdrops** (optional polish; the code draws them now), one each, 9:16 portrait:

**Inferno**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a forge's fire pit.
```

**Lightning**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a storm sky.
```

**Ice**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a frozen lake seen from above.
```

**Arcane**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a starfield nebula.
```

**Rockfall**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a cracked, quaking stone floor.
```

**Shadow**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a purple moon circle.
```

**Gale**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a pale windy sky.
```

**Tide**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: a dark rippling pool.
```

**Dispel**

```text
A very dark, painterly 9:16 portrait background for a spell-casting minigame, dark enough that
bright glyphs drawn over it stand out, no text, no figures: an unravelling violet veil.
```

#### 5g. The Stoneheart Delve (Durin's mine, `js/mine.js`)

The Delve's map is square tiles seen **straight from above**, shown as small as 20 px, so the art wants bold shapes
and clear colours. **Attach** a screenshot of the Delve (for layout) and one Explore sheet (for the pixel style).
Claude cuts them into one Delve atlas.

**Delve sheet 1, stone and floor**

```text
Top-down, straight overhead pixel-art game tiles for an underground dwarf mine, each tile a square
of about 64 × 64 px, bold readable shapes and strong colour contrast (they are shown as small as 20
px). Loose separate pieces on a flat #101217 background, 16 px gaps, no labels, no grid lines, no
text, no perspective, no shadows touching other pieces. The pieces: raw rock in five tints (grey,
rusty, blue-black, red-brown, pale gold-flecked), each with two variants; the same five smoothed (a
polished face with a thin bright bevel); ore in rock (copper green-orange, tin silver-grey, coal
black, iron rust-red, silver, gems as coloured crystals, galestone pale blue with a swirl, gold,
heartsilver glowing white-blue); dug stone floor in two variants; loam soil floor; rubble from a
cave-in; a built masonry wall in dressed blocks; a round pillar, rough and smoothed; a wooden door
with iron bands, closed, seen from above; a stair going down and a stair going up; a stone well with
dark water; a damp patch; a crack across a floor tile; shallow and deep water over a stone floor;
molten magma, bright orange with a dark crust, two variants; obsidian rock, glassy black with violet
glints; a faint blue and a faint red shimmer in dark rock; a smoothed wall carved with one large
glyph in gold-lit relief in four versions (Δ, Ψ, Ω, ✸); a ring-stone, a dark smoothed block with a
thin glowing violet seam round its edge.
```

**Delve sheet 2, furniture**

```text
Top-down, straight overhead pixel-art game tiles for an underground dwarf mine, each tile a square
of about 64 × 64 px, bold readable shapes and strong colour contrast (they are shown as small as 20
px). Loose separate pieces on a flat #101217 background, 16 px gaps, no labels, no grid lines, no
text, no perspective, no shadows touching other pieces. The pieces: one tile each, seen from above:
a dwarf's bed with a blue blanket; a stone table with four stools; a mason's bench with chisels; a
brewing still with copper coils; a kitchen hearth with a pot; an anvil; a forge; a keg on a stand;
an infirmary cot; a weapon rack; a memorial plaque with a candle; stockpile crates; a mushroom bed,
sprouting and ripe; a barley bed, sprouting and ripe; a rune anvil (a small dark anvil with a
glowing blue rune on its face, silver wire coiled beside it); a runesmith's tool rack; a carved
rune-stone lying on the floor (a grey slab with a gold rune); a silver rune (the same, inlaid with
bright silver); a carpenter's bench (a trestle with a plank and a saw); a wooden door seen from
above (paler planks); a timber prop (a post with a head-beam); a drain grate in the floor;
timbercaps (thick woody brown stalks with flat dark caps), sprouting and ripe; a bucket; a stack of
planks; a pile of capwood.
```

**Delve sheet 3, figures on the map** · today they're drawn in code (`drawDwarf`, `drawFoe`)

```text
Tiny top-down-ish pixel-art figures for a dwarf colony game, seen from above and a little in front,
about 40 × 48 px each, a big head and beard so they read at 20 px, each facing down, loose on a flat
#101217 background with gaps, no text. Dwarves, one per trade, each with the tool that tells it
apart: a miner with a pick and a lantern on his helmet; a mason with a chisel and mallet; a farmer
with a hoe and a sack; a brewer with a foaming tankard; a smith with a hammer and leather apron; a
tavern keeper with a tray of mugs; a soldier in a round helm with a war-hammer and round shield; a
bonesetter with a bag and bandages; a runesmith in a blue hood with a glowing rune; an engraver with
a fine chisel. Then Durin: a white beard to his belt, a staff topped with a stone, a grey travelling
cloak. Then five elementals about the same size: a shard-wight (a hunched figure of grey granite
shards with two blue eye-lights); a stonewake (a hulking boulder body, larger, 64 × 64); a crystal
wight (violet quartz); an ember-wake (black lava with orange cracks); the Mountain's Heart (96 × 96,
rock veined with violet heartsilver, a glowing heart in its chest).
```

#### 5h. Stonedeep's gatehouse (planned walkable map)

Stonedeep (Durin's hold) is only a world-map stop now. A walkable gatehouse map would be built like the other
maps (`tools/mapgen/stonedeep.js`) with the guest-hall and the Delve's door as fixed rooms.

**Stonedeep's sheet** · attach `sprites/ruins/tileset_source.png` and `tileset4_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). An old, deep dwarf hold in
snowy mountains, worked stone, warm lantern light. Loose separate pieces on a flat #101217
background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows
touching other pieces. The pieces: a great dwarf gate cut into a mountainside (carved stone doors
with an anvil emblem, two huge bearded statues either side, braziers); a stone guest-hall with a
turf roof and a lantern; a covered smithy with a glowing forge; an ore-cart rail line with two
carts; a stack of timber props; barrels of ale; a stone well with a winch; a caravan wagon with an
ox; snowy boulders and pine trees for the edges; a rough stone road tile; a flagstone courtyard tile
with its edge pieces; a banner post with a red-and-gold anvil banner; a notice board of letters.
```

---

When art arrives: tilesets go in `sprites/ruins/` as `tileset<N>_source.png`, hero figures in `sprites/hero/source/`,
fighters and people in `sprites/fighters/source/` or `sprites/folk/source/`. Then ask Claude to cut them and wire them in.
