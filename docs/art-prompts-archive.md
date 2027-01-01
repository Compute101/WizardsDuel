# Art prompts: archive

Art that has arrived and is in the game, moved out of `docs/art-prompts.md` so that file only lists what's
still wanted. The prompts are kept here because they worked: reuse them when you want more of the same
(another variant, another sheet in the same style). House rules and shared prompts are in `docs/art-prompts.md`.

---

## People (sprites), done

| File | Who | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| ~~`lect_fire.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Dr Ignatius Pyle, Fire lecturer | | |
| ~~`lect_water.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Miss Perpetua Wells, Water | | |
| ~~`lect_air.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Professor Halcyon Drift, Air | | |
| ~~`lect_earth.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Dr Agnes Barrow, Earth | | |
| ~~`lect_lightning.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Dr Erasmus Fulmer, Lightning | | |
| ~~`lect_ice.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Professor Ingrid Rime, Ice (also On Wards) | | |
| ~~`lect_arcane.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Dr Oriel Nightingale, Arcane (also On Unmaking) | | |
| ~~`lect_dark.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Dr Lavinia Crowe, Dark | | |
| ~~`examiner.png`~~ | **Done:** the art arrived (cut by `python3 tools/cut_lecturers.py` into `sprites/folk/`) | Professor Thorley, Chair of Examiners | | |
| ~~`student_seated_1.png` … `_8.png`~~ | ~~the students at a lecture~~ | **Done:** the art arrived (`sprites/folk/source/student_seated_<n>.png`, cut by `python3 tools/cut_students.py` with two gown recolours each) | `STUDENTS` / `drawStudent` in `js/explore_lecture.js` | the prompt below, kept for more |

**Seated students** (a different pose from the other people, so a prompt of its own; attach the same two
references, one student per image, and ask for four men and four women, varied in hair, skin and gown
colour, mostly black commoners' gowns):

> Pixel-art sprite in exactly the same style, scale and level of detail as the attached two wizards: a
> university student of about 19 SITTING on a bench we can't see, seen in three-quarter view facing right
> as if watching a lecture below and to the right. Upper body to mid-thigh only, the bottom edge of the
> image cuts across the lap. A short black student's gown over [CLOTHES], a quill in the right hand and a
> small open notebook on the lap, a short student's staff leaning on the left shoulder. [HAIR AND FACE].
> Hard pixel edges, no glow halo. Plain flat pure green (#00FF00) background, nothing else in the
> picture, no text. No green anywhere on the figure. The figure about 460 pixels tall (the same scale as
> the references' upper bodies).

A second pose of each (writing, head down) would let them take notes for real; the code bobs them now.

**Fat Bulldogs** (requested by the user's son): ~~done~~, the art arrived. About half the Bulldogs,
picked at random, are the fat halberdier (`sprites/halberdier_fat.png`, cut by `tools/cut_fighters.py`
from `sprites/fighters/source/halberdier_fat.png`, HUD face `portraits/small/halberdier_fat.jpg`):
`fatBulldog` / `FAT_BULLDOG` in `js/explore/people/townsfolk.js` on the map, and in `startExploreBattle` in `js/duel/modes/explore_battle.js`
(a halberdier named "Bulldog …"; a soldier Bulldog such as Hobbes is stretched at most 1.3× instead).
The prompt that made it, for more variants. Attach `sprites/fighters/source/halberdier.png` as the reference:

> Pixel-art full-body sprite in exactly the same style, scale, pose, colours and level of detail as
> the attached halberdier, the same man's uniform: the same round steel kettle helmet, mail coif and
> sleeves, cream tabard with blue trim, brown leather belt, pouch, gauntlets and boots, holding the
> same halberd the same way. But this guard is **very fat**: a huge round belly pushing the tabard
> out and straining the belt, wide hips, thick legs, broad sloping shoulders, chubby red cheeks and a
> double chin under the coif. His head, helmet and halberd stay the **normal size**; only his body is
> fat. A cheerful, well-fed town watchman, comic but not grotesque. Three-quarter view facing right,
> mid-stride like the reference, feet flat at the bottom of the image. Hard pixel edges, the same
> black outline as the reference. Plain flat pure black background, nothing else in the picture, no
> text, no shadow on the ground. Portrait image, the figure about 768 pixels tall.

---

## The Moriquende's battle figures

**Done:** all seven arrived (`sprites/fighters/source/<key>.png`), cut by `python3 tools/cut_fighters.py`
into `sprites/forest/<key>.png` with hand-set faces (`FACES`). The prompts are kept below for more.

The creatures and elves you fight beside in the forest year (`fighters.json`; `docs/forest-design.md`).
Until these arrive the game uses recolours of other art (`python3 tools/make_forest_placeholders.py`:
Gretch for goblins and orcs, Gnash greyed for the Varg, the Archer in green for the Talons), and the
recolours never overwrite real art once it's there.

**Format:** like the soldier, archer and knight: full body, three-quarter view **facing right**, feet
flat on the bottom edge, on a **flat pure black background** (not green: these go through the fighter
cutter, which keys out black). Painted in their final colours. **Every figure fills the height of its
picture**, the little goblin as much as the warchief: the game sets their sizes (goblin 0.7, Varg 1.05,
alpha 1.15, orc 1.0, brute 1.05, warchief 1.2 of a wizard's height, `spriteHeight` in `fighters.json`).
Keep weapons, banners and horns inside the picture.

**Shared prompt** (attach `sprites/fighters/source/soldier.png` and `sprites/fighters/source/knight.png`
as style references; replace `[DESCRIPTION]`):

> Pixel-art full-body battle sprite in exactly the same style, scale, pose conventions and level of
> detail as the attached two figures: three-quarter view facing right, a ready fighting stance, feet
> flat at the bottom of the image. This is [DESCRIPTION]. An original design. Hard pixel edges, a dark
> outline round the figure, no glow, halo or magic effects around it. Plain flat pure black (#000000)
> background, nothing else in the picture, no text, no shadow on the ground. Keep the figure's own
> darkest shadows dark grey or dark brown, never pure black. Portrait image, the figure filling the
> whole height, about 768 pixels tall.

**After:** save each as `sprites/fighters/source/<file>`, run `python3 tools/cut_fighters.py` (it cuts
it into `sprites/forest/<key>.png` and makes a first-guess HUD face in `portraits/small/<key>.jpg`),
then tell Claude, who sets the face crop by hand (`FACES` in the tool) and strikes the row.

| File | Who | Trait to show | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `goblin.png` | Goblin of the Moriquende | **Swarm**: they come in threes | `fighters.json` `goblin` | a scrawny forest goblin with mottled yellow-green skin, huge pointed ears with notches cut in them, a long hooked nose, a wide grin of needle teeth and small red eyes; a stolen elven cloak far too big for him, moss green, torn and dragging, tied on with string; a necklace of acorns and little bird bones; a crude spear made from a sharpened branch with a flint head bound in sinew; bare clawed feet. Crouched low and eager, spear jabbing forward |
| `varg.png` | Varg (a wolfman) | **Pack Hunter**: goes for the wounded | `fighters.json` `varg` | a Varg, a hulking wolfman of the deep forest, standing upright on long wolf legs, a head taller than a man: a true wolf's head (long narrow snout, tall pointed ears, a thick ruff at the neck, not a hyena), shaggy grey fur darker along the back, pale yellow eyes, bared fangs; a hide loincloth and a belt hung with bone charms and a pouch, leather wraps round the forearms; a heavy stone axe lashed to an antler haft in one clawed hand, the other hand open with long claws. Hunched forward, snarling |
| `varg_alpha.png` | Varg Alpha, leader of the pack | **Pack Hunter** | `fighters.json` `varg_alpha` | the leader of a Varg pack: an older, bigger wolfman with near-black fur and a streak of silver down the muzzle and spine, one ear torn, three long scars across the chest, one eye clouded white; a whole deer hide worn as a cloak with the antlered head as a hood thrown back; a necklace of orc tusks; a great two-handed stone maul. Upright and broad-chested, head raised as if about to howl, proud and menacing |
| `orc.png` | Orc nomad of the east | **Brute**: grapples through a guard | `fighters.json` `orc` | an orc nomad driven west from the eastern plains: taller and much broader than a man, dark olive-green skin, a jutting jaw with two lower tusks, small fierce eyes, a shaved head with a black topknot; travel-worn furs over a patched leather jerkin, rag wraps on the forearms, heavy dusty boots; a big woodsman's felling axe held in both hands, its blade notched from chopping trees; a coil of rope and a waterskin at his belt. A wanderer, not a soldier. Axe raised to swing |
| `orc_bigun.png` | Orc brute, chief of a band | **Brute** | `fighters.json` `orc_bigun` | the chief of an orc nomad band, the biggest of them: dark green skin covered in scars and rough tattooed bands, long tusks capped with bronze, a horned iron helm, a bear-fur mantle over the shoulders, a studded leather hauberk and iron bracers; a heavy cleaver-bladed war axe in one hand and a round wooden shield painted with a red hand print in the other. A swaggering, confident stance, grinning |
| `orc_warboss.png` | Warchief, leader of a Warhost | **Brute** | `fighters.json` `orc_warboss` | an orc warchief, huge and hulking, the strongest orc in the warband: very dark green skin, a massive jaw crowded with tusks, a spiked iron crown-helm, mismatched scavenged armour (a knight's dented breastplate, a cart-wheel rim worn as a shoulder guard, a chainmail skirt), a cloak of wolf pelts; a tall war-totem pole strapped to his back, hung with skulls, feathers and a ragged red banner, all inside the picture; a gigantic two-handed axe held high. Roaring |
| `elf_talon.png` | Talons, the wardens of Elfhome (your ally) | **At Range**: a longbow | `fighters.json` `elf_talon` | an elf woman, a Talon, a warden of the Moriquende: tall and slender, pointed ears, long auburn hair in a warrior's braid, a calm, hard face; a hooded cloak in mottled leaf greens and browns over close-fitting brown leather armour tooled like bark, bracers, soft boots; drawing a tall, elegant pale-yew longbow with a green-fletched arrow nocked and aimed right, a quiver at her hip, a curved long knife at her belt |

The elves you talk to in Elfhome need no art: they're painted from the elf hero figures
(`PEOPLE` in `js/explore_elfhome.js`), and Sylvara is her own sprite.

---

## King Badgers, the giant mole and Anvilmoot's badger folk, done

From the user's old game, redrawn (`docs/badger-design.md`). **Draw only the three patterns, in plain neutral
greys**: the game swaps the coat colours (White, Silver / Blue / Grey, Gold) at runtime. No player-ridden art.
**Attach** `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` for the style. **Arrived** (December 2026): saved as `sprites/badgers/source/<file>` and cut by `python3 tools/cut_badgers.py` into `sprites/badgers/` (one common scale, sizes in `badgers.json`); the Badgermaster, the groom and the rider by `python3 tools/cut_townsfolk.py` into `sprites/folk/am_*.png` with faces. Nothing uses them yet.

**`soot.png`** · the Soot pattern

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a King Badger, a war-badger as big as a carthorse, side on, facing right: broad and low and
heavy-shouldered, the striped face, long claws, small fierce eyes. Coloured only in plain neutral
greys (a mid-grey back, a light grey face stripe, a dark grey belly, mid-grey hair) so its colours
can be swapped later. This one is a Soot: heavy, deep-chested and strong, thick neck, massive
forelegs. No saddle, no riders. An animal, drawn to the scale of the attached figures. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`smoke.png`** · the Smoke pattern

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a King Badger, a war-badger as big as a carthorse, side on, facing right: broad and low and
heavy-shouldered, the striped face, long claws, small fierce eyes. Coloured only in plain neutral
greys (a mid-grey back, a light grey face stripe, a dark grey belly, mid-grey hair) so its colours
can be swapped later. This one is a Smoke: leaner and longer-legged, built for speed, alert ears. No
saddle, no riders. An animal, drawn to the scale of the attached figures. Hard pixel edges, no glow
halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no
text, no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about 768
pixels tall.
```

**`tinder.png`** · the Tinder pattern

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a King Badger, a war-badger as big as a carthorse, side on, facing right: broad and low and
heavy-shouldered, the striped face, long claws, small fierce eyes. Coloured only in plain neutral
greys (a mid-grey back, a light grey face stripe, a dark grey belly, mid-grey hair) so its colours
can be swapped later. This one is a Tinder: bright-eyed and watchful, a clever face, a paler belly.
No saddle, no riders. An animal, drawn to the scale of the attached figures. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the
picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`cub.png`** · a cub

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a King Badger cub, side on, facing right: a round fluffy young badger about a third of a
grown one's size, big paws, the striped face, curious. Coloured only in plain neutral greys so its
colours can be swapped later. An animal, drawn to the scale of the attached figures. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

**`wild.png`** · the wild Spine badger (a boss)

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a wild King Badger of the Greatspine mountains, side on, facing right: a huge old boar
badger bigger than a carthorse, scarred and shaggy, snow caught in its fur, a torn ear, long
yellowed claws, snarling. No saddle. Natural colours: grey back, black and white striped face. An
animal, drawn to the scale of the attached figures. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`mole.png`** · the deep dwarves' giant mole

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a giant mole the size of a carthorse, side on, facing right: near-blind with tiny eyes, a
pink star-shaped nose, enormous spade-like front claws, velvety black fur, a harness of dark iron
with blue glowing rune-plates, and a deep dwarf riding on its shoulders (short, pale lilac skin,
pink eyes, black beard, a pointed brown hood, a lantern held up). An animal, drawn to the scale of
the attached figures. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`am_badgermaster.png`** · save as `sprites/folk/source/am_badgermaster.png`; attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is the Badgermaster: an old broad dwarf woman with a grey braided beard-plait, a leather apron
over mail, a long goad in one hand and a bucket of fat pink worms in the other, scarred forearms, a
proud kind face. A dwarf of Albra's Anvilfells, short and very broad. Hard pixel edges, no glow halo
around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text,
no shadow on the ground. No green anywhere on the figure. Portrait image, the figure about 768
pixels tall.
```

**`am_groom.png`** · save as `sprites/folk/source/am_groom.png`; attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a young dwarf stable hand with a pitchfork, straw in his hair, sleeves rolled up. A dwarf of
Albra's Anvilfells, short and very broad. Hard pixel edges, no glow halo around the figure. Plain
flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground.
No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

**`am_rider.png`** · save as `sprites/folk/source/am_rider.png`; attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf badger rider in red-and-gold over mail, a crossbow on her back, a riding helm with a
black-and-white badger-stripe crest. A dwarf of Albra's Anvilfells, short and very broad. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```


## Anvilmoot, done

**Arrived** (December 2026), with two sheets nobody asked for: ore-cart track (sheet 46: straights, diagonals,
curves) and the turntable, a points switch, buffers and the cart shed (sheet 47). Cut by
`python3 tools/cut_ruins_tileset.py --sheet <42..47>` into `sprites/ruins/ruins42..47` (pieces `am*`, edge sets
`tr_granite_*`, `tr_snowrock_*`, `tr_mpath_*`); the backdrop is `backgrounds/anvilmoot.jpg`. Attach
`sprites/ruins/tileset_source.png` and `tileset4_source.png` to each sheet.

**Sheet 42, the hold's face** · save as `sprites/ruins/tileset42_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A great dwarf hold in the
mountains, proud, prosperous and old, not ruined: grey granite dressed in big square blocks, carved
knotwork and anvil emblems, bronze and copper fittings gone green, red-and-gold banners, braziers
and lanterns, snow on the high ledges, pines. Loose separate pieces on a flat #101217 background, 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: the Great Gate: a huge pair of carved stone doors in a cliff face, an anvil and
crossed hammers over them, two giant stone dwarf kings either side holding hammers, braziers
burning, about four cottages wide; a length of cliff face (plain); a length of cliff face with a row
of carved windows; a cliff corner; a stone stair cut into the rock going up, and a landing; a
terrace wall with a parapet; three dwarf houses built into the rock (a carved doorway and windows in
the face, a turf-roofed porch, a chimney cut through the rock above); the Moot-Hall's front (a
pillared hall cut into the mountain, a great round window, banners); a smithy with a forge glowing
under a stone hood, an anvil, a quench trough; an ore-cart rail track (straight, curve, end) with
two carts; a stone well with a bronze winch; a market stall with a striped awning; barrels of ale; a
stack of ingots; crates of ore; a red-and-gold anvil banner on a pole; a carved standing stone of
the founders; a bronze lantern post; snowy boulders; pines; a dead pine.
```

**Sheet 43, the badger pens** · save as `sprites/ruins/tileset43_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A great dwarf hold in the
mountains, proud, prosperous and old, not ruined: grey granite dressed in big square blocks, carved
knotwork and anvil emblems, bronze and copper fittings gone green, red-and-gold banners, braziers
and lanterns, snow on the high ledges, pines. Loose separate pieces on a flat #101217 background, 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: stables for war-badgers as big as carthorses, so every stall door is about one
and a half times a cottage door's height: a long stone stable range with three big arched iron-
banded stall doors (one open showing straw inside), its end and its back; a single big stall, door
open and door shut; stout timber paddock rails with stone posts (straight, corner, gate open, gate
shut); a straw-floored pen tile and its edges; a muddy pen tile; a stone feeding trough; a stone
water trough with water in it; a hay rack; a muck heap with a fork stuck in it; a wheelbarrow of
straw; a stack of straw bales; a worm farm: long stone beds of dark earth with fat pink giant worms
as long as a man's arm poking out, a bed being dug, a bucket of worms, a covered worm shed; a saddle
rack holding a two-seat badger saddle frame (a small railed wooden seat for two riders, iron
fittings); a harness peg wall with reins and collars; a badger-sized bathing pool; the
Badgermaster's lodge (a small stone house with a badger's head carved over the door); a notice board
of records; a crate of green and red potion bottles.
```

**Sheet 44, inside the hold** · save as `sprites/ruins/tileset44_source.png`; the dwarf furniture the room sheets lack

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A great dwarf hold in the
mountains, proud, prosperous and old, not ruined: grey granite dressed in big square blocks, carved
knotwork and anvil emblems, bronze and copper fittings gone green, red-and-gold banners, braziers
and lanterns, snow on the high ledges, pines. Loose separate pieces on a flat #101217 background, 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: a carved stone throne; a long feasting table with benches; a great hearth with
an anvil carved over it; a row of dwarf beds in stone alcoves; a forge-hearth for a room; an ale
barrel on a stand with a tap; a rack of hammers and axes; a cabinet of ore specimens; a tapestry of
dwarves riding giant badgers; a stone floor tile of dressed granite; a floor tile with a carved
knotwork border; a red-and-gold rug; a wall piece of dressed granite; the same with a carved niche
and a lamp; the same with a tapestry.
```

**Sheet 45, ground** · save as `sprites/ruins/tileset45_source.png`; attach `tileset3_source.png` as well (its edge sets)

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A great dwarf hold in the
mountains, proud, prosperous and old, not ruined: grey granite dressed in big square blocks, carved
knotwork and anvil emblems, bronze and copper fittings gone green, red-and-gold banners, braziers
and lanterns, snow on the high ledges, pines. Loose separate pieces on a flat #101217 background, 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: dressed granite paving as a 3 × 3 set of a centre tile and its edges and corners
onto grass (like the cobble set on the attached ground sheet); snowy rock ground and its edges onto
grass; a rough mountain path.
```

**The Anvilmoot backdrop** · save as `backgrounds/anvilmoot.jpg`; attach `backgrounds/ruins.jpg`; where badgers get loose and are calmed

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: the
badger paddocks of a great dwarf hold at the foot of a mountain: a cliff face cut with carved
windows and a huge carved gate behind, timber-and-stone paddock fences, straw and churned mud, stone
troughs, braziers, snow on the high ledges, a cold clear morning
```

**`am_thane.png`** · save as `sprites/folk/source/am_thane.png`; attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is the Thane of Anvilmoot: a stately dwarf lord in a gold-trimmed red cloak, a crown of little
anvils, a great hammer of office. A dwarf of Albra's Anvilfells, short and very broad. Hard pixel
edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in
the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait image, the
figure about 768 pixels tall.
```

## Places (tilesets), done

**Format:** loose pieces on a flat #101217 background, no labels or dividers, 16 px gaps, the same
scale as the earlier sheets (a floor tile about 100 px). Attach `sprites/ruins/tileset10_source.png`
(floors and walls) and `tileset12_source.png` (special furnishings) as references. Save as
`sprites/ruins/tileset14_source.png`; the cutter (`tools/cut_ruins_tileset.py`) gets a `RECTS14`.

| Sheet | Stands in now | Used by |
|---|---|---|
| ~~The Undercroft: sewers and culverts~~ | **Done:** sheet 24 (`ruins24`), see below | `TYPES.undercroft` in `js/explore_rooms.js` |
| ~~The lecture theatre~~ | **Done:** sheets 25 (furniture) and 26 (back wall) arrived, cut into `ruins25` / `ruins26` (`RECTS25` / `RECTS26`, pieces `lt_*`). Not used yet: `lt_candelabra` (a wall sconce) and `lt_chandelier` (seen from below) | `theatre()` in `js/explore_rooms.js`, `props` in `js/explore_lecture.js` |

**Sewer sheet prompt** (done: `tileset24_source.png`, the Undercroft; kept for reference):

> A sprite sheet of top-down pixel-art pieces for an underground sewer and culvert level, in exactly
> the same style, scale and palette as the attached sheets: brick tunnel floor tiles (dry, and wet with
> puddles), a straight water channel tile and its two edges, a channel corner, brick back-wall pieces
> with NO windows (plain, cracked, with a pipe outlet trickling water, with an iron grille), a side-wall
> piece, an iron ladder going up, a round iron drain grate, a narrow plank walkway over the channel,
> stacked smugglers' crates with straw spilling out, an open crate glowing with coloured crystals, a
> chalk ritual circle drawn on the floor, a cluster of candles on the floor, rats (two small poses).
> Loose pieces with 16 pixel gaps on a flat #101217 background, no labels, no dividers, no text.

**Lecture theatre prompt** (the room is seen from above and slightly in front, like the other interiors;
the stage is at the bottom of the screen and the benches face down towards it, the way the pews on
sheet 12 face; attach `tileset10_source.png` and `tileset12_source.png`):

> A sprite sheet of pixel-art furniture for a university lecture theatre, in exactly the same style,
> scale, palette and top-down-slightly-in-front viewpoint as the attached sheets. Everything faces DOWN
> the picture, towards the viewer: a long tiered lecture bench in three lengths (2, 4 and 6 seats) made of
> dark oak, a backrest with a narrow writing ledge on top for the row behind, inkwells and a few books on
> the ledge; a carved bench end panel; a tier step strip (the edge of a raised wooden floor, a dark
> riser with a lit oak nosing) that tiles left to right; aisle steps with a worn red runner, which tile
> upwards; the stage's front edge: a low stone step with a brass rail on short posts, tiling left to
> right; a raised lecturer's dais; a carved lectern with an open book; a long scorched stone
> demonstration bench with burn marks, a brass brazier, a bowl of water and a stack of rocks on it; a
> large blackboard on an oak easel with chalk glyphs on it; a blank version of the same blackboard; a straw
> training dummy on a wooden stand (pristine), the same dummy charred black and smoking, and the same
> dummy frosted white; a notice board on two posts covered in pinned lecture lists; a tall wall candelabra;
> an iron chandelier with candles seen from below. Loose pieces with 16 pixel gaps on a flat #101217
> background, no labels, no dividers, no text.

**Lecture theatre back wall** (sheet 10's wall pieces are about 150 px wide; ask for the same height):

> Pixel-art back-wall pieces for a grand university lecture theatre, in exactly the same style, scale
> and height as the attached wall pieces: a panelled oak wall with a tall arched leaded window and
> stone mullions, a plain panelled oak wall, a panelled wall with a painted crest of an open book and a
> wren, and a panelled wall with a framed portrait of a stern old scholar. Loose pieces with 16 pixel
> gaps on a flat #101217 background, no labels, no text.


### Elfhome's tileset (sheets 27 and 28)

**Done:** both sheets arrived (`tileset27_source.png`, `tileset28_source.png`), cut into `ruins27` / `ruins28`
(`RECTS27` / `RECTS28`, pieces `ef*`, ground `elfFloor` / `elfGrass` / `elfPath` and the path's
`tr_elfpath_*` set) and built into Elfhome. The prompts are kept below for more.

Elfhome is the elves' town in the Moriquende (`maps/elfhome.json`, `tools/mapgen/elfhome.js`): a glade
round the Heart Tree with the Watch Table under it, and a place for each of the six houses round the
edge. It's built from human town pieces for now (a watchtower, a chapel, mossy cottages; see "Elfhome"
under 3 below). Two sheets replace them, one of buildings and one of props and ground, at the
**outdoor** scale (not the interiors'): the same as `tileset_source.png` and `tileset4_source.png`, where
a cottage is about 220 × 265 px and a ground tile about 100 px.

**Attach:** `sprites/ruins/tileset_source.png` and `sprites/ruins/tileset4_source.png` (for scale, view
and style), and `sprites/forest/source/hexes_source.png` (for the elven look: the tree-town and hamlet
hexes are the town to match). **Save as** `sprites/ruins/tileset27_source.png` and
`tileset28_source.png`; Claude adds `RECTS27` / `RECTS28` to `tools/cut_ruins_tileset.py`, swaps the
pieces into the generator and strikes this entry.

**The look, for both:** wood elves who grow their town rather than build it: living trees shaped into
walls and roofs, curving lines, roofs of overlapping leaf-shaped shingles or living moss, pointed
leaf-shaped windows glowing warm gold, round-arched doors, carved leaf and antler motifs, rope bridges
and ladders, hanging lanterns, moss and ferns everywhere. Greens, browns, warm gold light, a touch of
pale blue for the Seers. No stone castles, nothing human-looking.

**Sheet 27, the buildings** (sizes are rough, in the sheet's own pixels):

> A sprite sheet of top-down three-quarter-view pixel-art buildings for a wood-elf town in an ancient
> forest, in exactly the same style, scale, palette and viewpoint as the attached town sheets, and in
> the elven look of the attached hex tiles (the tree-town and the hamlet). Each a separate piece, its
> base at the bottom, standing on a small patch of mossy ground:
> (1) the Heart Tree, an enormous ancient oak about 550 px tall and 480 px wide, with roots spreading at
> its foot, small round doors and windows in the trunk, a spiral stair round it, walkways and hanging
> gold lanterns in its branches;
> (2) the Seers' talan, a lookout platform high up a tall slender tree (about 300 px tall), a rope ladder
> down to the ground, pale blue lanterns, a green banner with a white leaf;
> (3) the Healing House, a low house grown from two living trees whose branches meet as its roof (about
> 260 × 240), a round-arched door, bundles of herbs hanging under the eaves, warm windows;
> (4) the Talons' lodge, a long timber hall with a curving leaf-shingled roof and carved hawk heads on
> the gable ends (about 280 × 220), longbows racked under the eaves;
> (5) the Guild's workshop, an open-fronted workshop under a broad tree (about 260 × 220), a half-built
> wooden platform on trestles, coils of rope, ladders and a pole-lathe;
> (6) the Beast-speakers' lodge, a round lodge of hide and woven wicker (about 220 × 200), antlers over
> the door, a water trough beside it;
> (7) the Elders' Stone, a ring of mossy stone with six carved seats round a flat stone table, under a
> low arch of living branches (about 260 × 170);
> (8) two small elven cottages, different from each other, with leaf-shingled roofs and pointed
> gold-lit windows (about 200 × 220 each).
> Loose pieces with at least 16 pixel gaps between them on a flat #101217 background. No labels, no
> dividers, no text, no shadows touching other pieces.

**Sheet 28, props and ground:**

> A sprite sheet of top-down three-quarter-view pixel-art props and ground tiles for a wood-elf town in
> an ancient forest, in exactly the same style, scale, palette and viewpoint as the attached town
> sheets, and in the elven look of the attached hex tiles:
> (1) the Watch Table, a round oak table about 150 px across with a map of hexagons carved into its top
> and little wooden figures standing on it;
> (2) three elven lantern posts: a slender carved post with a gold lantern, a curved shepherd's-crook
> post with a hanging lantern, and a short post with a pale blue lantern (each about 60 × 110);
> (3) a plaited-straw archery target on a wooden stand, and a rack of longbows;
> (4) a wooden drying rack hung with herbs, a stone mortar and pestle, and a straw beehive skep;
> (5) coils of rope with a stack of ladders and planks;
> (6) a small spring: a clear pool ringed with mossy stones (about 200 × 140, flat on the ground);
> (7) nature: a mossy fallen log, three clumps of ferns, two rings of red-capped toadstools, two kinds of
> flowering bush (white blossom, purple foxgloves), a tree stump with toadstools on it, and a standing
> stone carved with a leaf rune;
> (8) ground tiles, each exactly 100 × 100 px and seamless when repeated: a mossy forest floor with
> fallen leaves, a soft grass tile, and a mossy flagstone path tile;
> (9) a 3 × 3 set of 100 × 100 tiles for the edges and corners of that mossy flagstone path where it
> meets the forest floor (centre, four edges, four outer corners), the tiles butting together with no
> gaps between them.
> Everything except the 3 × 3 set as loose pieces with at least 16 pixel gaps between them on a flat
> #101217 background. No labels, no dividers, no text.

Tips that worked for the earlier sheets: make one sheet at a time, and if a piece comes out at the
wrong scale, ask for that one again on its own with the cottage from `tileset_source.png` attached.

---

## Other placeholders, done

  - ~~**Hex tiles**~~ and ~~**map figures**~~: **Done.** The user's two sheets
    (`sprites/forest/source/hexes_source.png`: 13 pointy-top tiles; `tokens_source.png`: 10 figures) are
    cut by `python3 tools/cut_forest_art.py` (`--preview out.png`) into `sprites/forest/hex_<kind>.png`
    (old, wood, glade, hill, marsh, crag, lake, felled, burnt, home, hamlet, talan, ancient) and
    `tok_<kind>.png` (goblin, shaman, varg, orc, totem, deer, seer, talon, charm, guild), 256 colours.
  - ~~**Battle backdrop**~~: **Done**, `backgrounds/forest.jpg` (the user's painting: an elven forest clearing with talans, a rope bridge and a waterfall), used by the forest duels (`leadFight`), Elfhome's fights (`ARENA_MAPS.elfhome`) and the forest fighters' `arena`.
- ~~**Elfhome**~~: **Done**, its own sheets 27 and 28 (see section 2). The six house leaders are painted from the elf hero
  figures (`PEOPLE` in `js/explore_elfhome.js`) and need no art.

---

## More art: done

**Done:**
- **Corvanthe tilesets (section 2):** sheets 14–23 (`tileset14..23_source.png`). Sheet 14 holds town props for every district (signs, carts, washing lines, wells, notice boards, cats, crows), sheet 15 the Wound (ground edge set, drifting rocks and houses, a big crystal per element), and the rest are one sheet per district. They build the eight inner districts (`tools/mapgen/inner.js`), joined by the Inner Circuit. The Wound's centre map isn't built yet; its sheet is already cut.
- **Staff toppers** (they replace section 3's staves sheet): 20 toppers from five sheets (`sprites/hero/toppers/`, `tools/cut_toppers.py`), the creator's Topper row and staff wood (`STAVES`), with a living glow on the staff (`js/staff_glow.js`). The prompts are in `docs/world-design.md`, "Staff toppers".
- **More hero figures (section 3):** 33 base figures. Bandit mages, rogues and eight Wrenford townsfolk (students, a herbwife, a gleaner, a don, a punt-keeper) are painted from them, so section 4's Wrenford townsfolk are largely covered.

### Corvanthe: more unique tileset art (done: sheets 6–9 and 14–23)

One sheet per prompt, using the tileset house rules. Each district already has a palette, so ask for the *base colours* below.

- **Cindergate (Fire)**: "slag-heap piles, a cooling-lava channel tile set (straight, corner, end), a smashed smithy with an open furnace glowing, anvil stand, bellows, coal carts, chain hoists, a burnt market stall, a well with a red-hot rim, scorched banners."
- **The Heights (Air)**: "broken wind-mill sails, rope bridges seen from above, kite-shrines, weathervanes in three sizes, floating stepping-stones with shadows, a toppled bell-tower top, cloth awnings torn by wind."
- **Spirewatch (Lightning)**: "copper lightning rods, cracked glass-glazed cobble tiles, a fallen spire tip, Tesla-like coil pylons, burnt-out street lamps, rain barrels, scorched cart, a lookout tower with a broken roof."
- **The Collegium (Arcane)**: "floating books, a broken orrery, rune-circle floor decals in three sizes, lecture-hall benches, a shattered portal arch, scroll racks, glowing blue crystal clusters, a statue of a robed scholar missing its head."
- **The Drowned Quarter (Water)**: "half-sunk rowing boats, mooring posts, fishing nets on frames, barnacled statues, flooded-street tiles with ripples (3×3 edge set), a sunken shrine, crab traps, a capsized market barge."
- **The Quarry Ward (Earth)**: "boulders in five sizes, mine-cart rails (straight, curve, crossing), a pit-head winch, stone-cutters' benches, cracked-ground chasm decals, scaffolds, a toppled giant stone head."
- **Frostmarket (Ice)**: "frozen market stalls, icicle-hung lamp posts, snow-drift tiles (3×3 edge set), a frozen fountain, ice-crystal growths in four sizes, sleds, frozen barrels, a fur trader's tent."
- **Gloamside (Dark)**: "black iron gates, mausoleums, gravestones (8 kinds), dead trees, violet-flame lamps, a collapsed catacomb entrance, raven perches, shadow-pool ground decals."
- **The Wound (centre, not built yet)**: "a rift in the ground glowing purple-white (3×3 edge set), floating rubble with shadows, inside-out houses, a broken stair going into the sky, crystallised spill formations in all eight element colours."
- **Street life (all districts)**: "market crates, sacks, hanging signs (tavern, apothecary, smith, bakery, bookshop, temple), washing lines, carts, barrels, a well, benches, a notice board, broken lanterns, cats and crows."

### Character creation: new base figures (done: 33 base figures; staves replaced by staff toppers)

Hero figure rules. The sexes must stay even (one of each per prompt). The slots are `young_man`, `young_woman`, `mid_man`, `mid_woman`, `old_man`, `old_woman`. Vary the silhouette, not the colours:

- "…wearing a wide-brimmed pointed hat, hair in a long braid, a satchel of scrolls."
- "…hooded with a short cape, a staff topped by a crystal, a lantern at the hip."
- "…a battle-mage with a breastplate under the robe, a short staff and a buckler."
- "…a scholar with spectacles and a book chained to the belt, no hat, curly hair."
- "…a hedge-witch with a feather-and-bone staff, bare feet, a herb pouch."
- "…an elegant court mage with a high collar and a long sweeping robe."


- "A sheet of 12 pixel-art wizard staves standing upright, side by side, on a flat #101217 background: crooked wood, crystal-topped, bone, iron, a forked branch, a serpent, a crescent, a lantern-staff…" (for a future staff choice).

### Fantasy races: elves and dwarves (done: 14 elf and 10 dwarf hero figures)

- **Elves**: "…a tall slender elf wizard with long pointed ears, almond eyes, an elegant leaf-embroidered robe, a slim silver-wood staff."
- **Dwarves**: "…a short broad dwarf wizard (about 0.72 the height of a human), a huge braided beard with metal rings, a heavy rune-carved staff, stout boots." (The game already has `spriteHeight` for short races.)

### Arena backdrops for Explore fights, done (`backgrounds/<name>.jpg`)

| Name | [SETTING] |
|---|---|
| `wren_schools` | an Oxford-style college duelling court: a sanded square ringed by honey-coloured stone cloisters, a gothic window behind, chalked circles on the sand, a few spectator benches, late afternoon sun |
| `wren_quad` | a moonlit college quadrangle: a neat lawn, gothic stone walls with lit leaded windows, a gate tower with a clock, mist on the grass |
| `wren_undercroft` | a brick sewer culvert under a university town: a channel of dark water, an iron ladder, smugglers' crates with glowing crystals, a chalk ritual circle on the floor, lanterns |
| `wren_orrery` | a vast vaulted chamber under a great brass orrery: planets on arms overhead, crystal lamps, a cracked mosaic floor with a summoning circle, violet light |
| `hollowmere` | a half-ruined riverside market town at dusk: timbered houses, a stone bridge, a gallows and broken cranes in the distance, crows |
| `road` | a lonely old road under a stormy sky: broken milestones, a burnt-out cart, far off on the horizon the great wall of a ruined city with a purple glow above it |
| `cindergate` | a burnt forge street: glowing cracks of lava in the cobbles, charred timber houses, falling embers, an orange sky |
| `heights` | a ruined cliff-top street with houses and stairs floating overhead, torn awnings, pale wind-swept sky |
| `spirewatch` | a ruined street of copper spires in a thunderstorm, rain, lightning rods crackling, glazed cobbles shining |
| `collegium` | a ruined academic plaza: floating books, a broken orrery, blue rune circles on the paving, a headless scholar statue |
| `drowned` | a flooded harbour street, knee-deep water, half-sunk boats, barnacled statues, green-blue gloom |
| `quarry` | a dusty quarry district: cut stone, mine-cart rails, a pit-head winch, a giant toppled stone face |
| `frost` | a frozen market square: icicle-hung stalls, snowdrifts, a frozen fountain, pale blue light |
| `gloam` | a graveyard district: mausoleums, black iron gates, violet-flame lamps, drifting shade |

### The world map (superseded: `js/world_ink.js` now inks the map in code, Tolkien-style)

> A hand-drawn fantasy map on aged parchment, 1000×700 (landscape), sepia ink with faint watercolour washes, no text or labels at all (the game adds them). West: a small university town on a river with a bridge. Centre: a market town where the river bends, rolling farmland and woods. East: a great walled city, round, with a dark star-shaped scar at its centre. A river runs from the north, through the city, down past the market town. Hills and a forest to the north, marsh to the south. A compass rose in a corner, sea monsters and decorative flourishes in the margins.

### Loading screens (`backgrounds/loading_<name>.jpg`)

**Done:** all seven arrived (one 3:4 portrait shape each, 1086×1448) and are in as `backgrounds/loading_<name>.jpg`, shrunk to 600×800 (about 125 KB each, so they show at once). Explore shows one (`showLoading` / `hideLoading`, `loadingPicFor`, `TIPS` in `js/explore/core/loading.js`) when it opens and when a map isn't cached yet or is slow. The original brief follows.

Before, Explore showed a plain "Loading…" (`#ex-loading` in `js/explore.js`) while a map's sheets loaded, and the game has only the splash (`backgrounds/splash.jpg` / `splash_portrait.jpg`). A few loading paintings, one picked at random (or one per region), with a progress bar and a tip drawn on top by the code. Make each in **two shapes**, landscape 16:9 (1920×1080) and portrait 9:16 (1080×1920) for phones, saved as `loading_<name>.jpg` and `loading_<name>_portrait.jpg`. Attach `backgrounds/splash.jpg` as the style reference.

> A painterly dark-fantasy loading-screen illustration in the same style, palette and lighting as the attached image. [SUBJECT]. Leave the bottom fifth calm and dark (a progress bar and a line of text go there) and the top fifth fairly plain (a title may go there). No text, no logo, no UI, no border. Rich, atmospheric, a single clear focal point.

| Name | [SUBJECT] |
|---|---|
| `duel` | two wizards facing each other across a ruined hall at the moment of casting, one with fire, one with ice, their spells meeting in the centre in a burst of light, glowing glyphs hanging in the air between them |
| `wrenford` | a university town at dawn seen across a river: honey-stone towers and spires, a stone bridge, punts on the water, mist, a wren on a branch in the foreground |
| `corvanthe` | a great ruined city at night seen from the road, its wall broken, houses floating up from a glowing purple-white rift at its heart, small figures of gleaners with lanterns on the road |
| `gleaners` | a band of gleaners in patched leathers prising a glowing crystal from rubble in a burnt street, an Echo made of fire watching from a doorway |
| `wound` | standing on the rim of the Wound looking in: a vast glowing chasm, inside-out houses and stairs drifting in the air, crystals in eight colours, a huge barred gate on the far side |
| `library` | a gothic library at night, a lone young wizard reading by a floating light, books drifting off the shelves, glyphs glowing on the open page |
| `tabletop` | a pub table seen from above at a slant: tiddlywinks, spell cards, a tankard, a candle, two players' hands mid-flick (warm, cosy, lighter in mood) |

The tip under the bar comes from `TIPS` in `js/explore/core/loading.js` (rules, lore, controls).

---

### Gilden, second pass (sheets 32–34), done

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


### Wrenford's first tileset brief (5b), Wrenford's own tileset (one sheet, tileset house rules)

Superseded by "Wrenford's own art (sheets 37–38)" in Part 1, which covers these and every Corvanthe piece Wrenford borrows. Kept for the record.

> …pieces for a prosperous Oxford-style university town, honey-coloured limestone, slate and lead roofs, nothing ruined: a college gate tower with an arched gateway and a clock (front view), a stretch of college wall with a small door, a cloister walk segment, a domed round library (like a rotunda), a gothic chapel front with a tall window, a quad lawn tile with a 3×3 stone-kerb edge set, a stone bust on a plinth, a sundial, a wrought-iron lamp post, a bench, a bookseller's stall, a covered-market arcade front, glasshouse frames for a physic garden, raised herb beds, a punt moored at a wooden landing stage, a boathouse, a notice board covered in lecture lists, a pile of books on a handcart.



## Done in December 2026: Wrenford's sheets 37–38 and Gilden's sheet 35

These arrived and are cut (`RECTS35`, `RECTS37`, `RECTS38` in `tools/cut_ruins_tileset.py`). Kept for the record.

### Wrenford's own art (sheets 37–38)

Wrenford is a prosperous university town (Oxford in honey limestone), but most of its landmarks are Corvanthe's
ruined-city pieces. They stay until these arrive. What each stands in for:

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
| Hollowmere's cottages | the town's houses: honey stone, slate roofs | `wrHouse*`, `wrBack*`, `wrSide*` |

**Sheet 37, buildings** · attach `sprites/ruins/tileset_source.png` and `tileset34_source.png`; save as `sprites/ruins/tileset37_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A prosperous, well-kept
English university town in honey-coloured limestone with grey slate and lead roofs, like Oxford:
clean stone, crisp carving, a little wisteria at most, no ruin, no moss, no purple banners, no
glowing magic. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no
labels, no grid lines, no dividers, no text, no shadows touching other pieces. The pieces: the
Remnant Library, a domed round library like a rotunda with a columned porch and a lantern on the
dome, about as wide as a palace; the University Church, a gothic church front with a tall traceried
window of clear and amber glass and a slender spire; a college gate tower, square, three storeys, an
arched gateway through the bottom with oak doors, a clock face and battlements; the Examination
Schools, a grand two-storey hall with tall arched windows and steps up to the door; the Proctors'
office, a narrow stone house with a lamp over the door and a notice of fines beside it; the Warded
Laboratory, a small round stone tower with a copper roof, big leaded windows and brass vents,
standing alone; three town houses in honey stone with slate roofs and painted doors, from the front;
the same three from behind; the same three from the side.
```

**Sheet 38, props** · attach `sprites/ruins/tileset_source.png` and `tileset34_source.png`; save as `sprites/ruins/tileset38_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A prosperous, well-kept
English university town in honey-coloured limestone with grey slate and lead roofs, like Oxford:
clean stone, crisp carving, a little wisteria at most, no ruin, no moss, no purple banners, no
glowing magic. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no
labels, no grid lines, no dividers, no text, no shadows touching other pieces. The pieces: the Great
Orrery, a large polished brass orrery of planets on arms on a carved stone plinth, taller than a
man, the size of a small cottage; a stone bust of a scholar on a plinth; the Orrin Memorial, a tall
stone figure of a robed magister with a staff on a stepped base and a bronze plaque; a wooden bench
with iron ends; a stone urn of flowers; a brass ward-post, waist high, with a crystal on top; a
testing circle of chalk glyphs on flagstones, flat on the ground; a wooden landing stage with
mooring posts; a punt with a long pole, moored; a sundial; a wrought-iron lamp post; a bookseller's
stall; a handcart of books.
```

When they arrive: Claude cuts them (`RECTS37` / `RECTS38`), sets their sizes beside a wizard in a map render, and
swaps them in `tools/mapgen/wrenford.js` (registry ids `piece_wr_*`).


**Sheet 35, buildings** · attach `sprites/ruins/tileset33_source.png` and `tileset32_source.png`; save as `sprites/ruins/tileset35_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). A rich, well-kept merchant
port: clean paint, gilt and brass, no moss, no ruin, no snow. Keep every piece in true proportion to
the attached sheets' buildings and props. Loose separate pieces on a flat #101217 background, 16 px
gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other
pieces. The pieces: the Salt Purse, a low two-storey dockside tavern, wider than a merchant house,
tarred timber over a stone ground floor, small leaded windows, a hanging sign of a leather purse
spilling salt, a coil of rope and a bench by the door; the Charterhouse, a solid three-storey stone
hall with a wide arched cart gate, iron-studded doors, a balcony where the Master reads out the
charters, a carved caravan wagon over the gate and three small shields under it; the Narrows Office,
a narrow two-storey shipping office painted deep blue with a silver anchor sign and a bow window
full of ship models.
```

---

## Done in December 2026: the Delve, the Front Lines and the Tusk March

Moved here from `docs/art-prompts.md` once the art was in (December 2026). Kept for redraws and more of the same.

### 1c. The Stoneheart Delve's battle figures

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

### 1d. The Front Lines: the Tuskholders (and the Dominion)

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

### 1e. The Front Lines, Act II: Stillmark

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

### 1f. The Front Lines, Act III: the Greatspine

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

### The Tusk March, sheet 39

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


---

## Superseded ideas

Prompts from the old "More art" list whose need was met another way.

**Orc warrior, orc shaman, orc archer, goblin scavenger:** covered by the Moriquende's orcs and goblin (`sprites/forest/`) and the Front Lines' Tuskholders (`sprites/frontline/`, Urzog for the shaman, `tusk_hunter` for the archer). The old generic prompts:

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

**Element icons:** the wheel and spell book draw the elements as line art now (`ICONS` in `js/wheel_art.js`). The old prompt:

**Element icons** · could replace the emoji on the wheel and in the satchel

```text
A row of 8 round pixel-art icons with a thin gold rim on a flat black background, spaced apart: a
flame, a swirl of wind, a lightning bolt, a violet star rune, a wave, a rock, a snowflake, a
crescent moon with a skull. No text.
```

## Done in December 2026: the Front Lines' companions

Delivered: the Spirit-Speaker, Rue Hallam, and Abner Quist in two looks (rescued from the gaol, `fl_staffmaker_gaol`, shown at his join; cleaned up on the road, `fl_staffmaker`, his companion figure). Cut by `python3 tools/cut_frontline.py`.

### The Front Lines' companions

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

### The walkable Delve (sheets 52–53), done

Your finished Stoneheart Delve is walkable, one map per layer (`js/delve_map.js`, `DelveMap.build`; issue #384).
It's built at runtime from the hold you dug, so its pieces must join up along any shape of tunnel: every rock
face and wall section is drawn **one Delve tile wide** (two ground tiles, about 200 px on the sheet) so a row of
them makes a continuous wall. **Stood in before:** boulders and rock spires along the rock faces, a ruined town wall
for worked walls, a temple pillar, Anvilmoot's outdoor stair, Elfhome's toadstools for deepcaps and timbercaps, and
furniture borrowed from the house interiors and the Thane's hall; doorways are plain floor. Each piece is
registered as `piece_<name>` in `js/placeholders.js`, and `DelveMap.build` uses it the moment it's cut into the
atlases (`ART` / `STONES` in `js/delve_map.js`). When a sheet arrives Claude cuts it (names as in the prompt) and
checks the sizes beside a wizard on a walked layer.

| Stood in before | Real piece (sheet) |
|---|---|
| boulders and rock spires | `dvFace<Stone>1` to `5` for Granite, Basalt, Quartz, Hot, Living, one stone a layer (52) |
| a ruined town wall (`wallStone`), Anvilmoot's niche | `dvWall`, `dvWallEngraved` (52) |
| a broken temple pillar (`pillar1`) | `dvPillar` (52) |
| Anvilmoot's outdoor stair (`amStair`) | `dvStairDown`, `dvStairUp` (52) |
| nothing (plain floor) | `dvDoor`, `dvDoorWood` (52) |
| household furniture, the Thane's feast table, bedrolls | `dvBed`, `dvBunk`, `dvTable`, `dvLongTable`, `dvMasonBench`, `dvSawbench`, `dvStill`, `dvHearth`, `dvAnvil`, `dvKegs`, `dvCot`, `dvRack`, `dvRuneAnvil`, `dvPlaque` (53) |
| Elfhome's toadstools | `dvTimbercap`, `dvDeepcaps` (53) |

**Sheet 52, the Delve's stone** · attach `sprites/ruins/tileset42_source.png` and `tileset_source.png`; save as `sprites/ruins/tileset52_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px). The inside of a dwarf mine deep
under a mountain: raw rock, dressed stone and dwarf craftsmanship, lit by lanterns. Keep every piece in
true proportion to the attached sheets. Loose separate pieces on a flat #101217 background, 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other pieces. The
pieces: rough rock faces of a tunnel wall seen from the tunnel floor, each exactly 200 px wide and
about 170 px tall, a craggy face with a dark top so a row of them joins into one continuous cave wall,
two variants each in five stones: grey granite with pale flecks; dark blue-black basalt in columns;
grey rock shot through with glinting white quartz veins; red-brown hot rock with thin glowing orange
cracks; and ancient dark green-grey living rock with faint gold veins that seem to pulse. Then: a
section of dressed dwarf stonework wall in big square-cut grey blocks, 200 px wide, about 170 px tall,
made to join in a row; the same section carved all over with dwarf knotwork and a band of runes; a
thick dwarf pillar with a carved square base and capital, about 60 px wide and 190 px tall; a wide
stone stair cut down into the floor, seen from above, steps descending into darkness with a lantern
on a post at its head, about 280 × 280 px; a stair rising up out of the floor into an arched opening
in the rock, about 280 × 280 px; a heavy stone-framed doorway with an iron-bound oak door standing open
against the frame, 200 px wide; the same doorway with a paler plank door of mushroom wood standing
open.
```

**Sheet 53, the Delve's furniture** · attach `sprites/ruins/tileset11_source.png` and `tileset44_source.png`; save as `sprites/ruins/tileset53_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, a cottage about 220 × 265 px; a bed about the size of the
attached bed). Dwarf furniture for rooms cut out of a mountain: heavy, low, built of stone and dark
wood with iron bands and brass, plain but well made. Keep every piece in true proportion to the
attached sheets' furniture. Loose separate pieces on a flat #101217 background, 16 px gaps between
pieces, no labels, no grid lines, no dividers, no text, no shadows touching other pieces. The pieces:
a short dwarf box bed with a carved stone headboard and a blue wool blanket; a row of three stone
bunks with straw mattresses and grey blankets; a square stone table with four stone stools; a long
feast table of dark wood with benches down both sides, tankards and a candle; a mason's bench, a
stone block on trestles with chisels, a mallet and a square; a carpenter's trestle with a plank, a
saw and pale shavings; a copper brewing still with coiled pipes over a little fire; a kitchen hearth
built into a stone block with a hanging iron pot; a forge with a glowing coal bed and bellows beside
an anvil; three ale kegs on a wooden stand with a brass tap; a narrow infirmary cot with a white
sheet and a basin; a weapon rack with war-hammers and axes; a small dark rune anvil with a glowing
blue rune on its face and silver wire coiled beside it; a memorial wall plaque of polished stone with
rows of small carved names (shown as tiny illegible lines) and three candles burning on a ledge
below; a clump of timbercaps, tall woody brown mushroom stalks with flat dark caps, about 160 px
tall; a flat bed of pale deepcap mushrooms growing in rows in dark soil, about 100 × 70 px, lying
flat on the ground.
```

## Done in December 2026: Wrenford's college staircases

Sheet 49 arrived and is in: four doorways (`RECTS49` / `STAIR_BOARDS` in `tools/cut_ruins_tileset.py`, which also
repaints the boards for the numbered staircases), placed by `STAIR_AT` in `tools/mapgen/wrenford.js`.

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

## Done in December 2026: Gilden's sheet 36

In the game as `ruins36` (sizes in `KIND_SCALE`, placed by `tools/mapgen/gilden.js`).

### Gilden, third pass: the props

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

## Done in December 2026: sheet 50, the ships' decks

In the game as `ruins50`, laid out by `bt_deck` in `tools/mapgen/battle.js`. `railBroken` is cut but not placed.

**Sheet 50, two ships' decks from above** · save as `sprites/ruins/tileset50_source.png` (not 46: that's Anvilmoot's ore-cart track)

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

## Done in December 2026: the Stoneheart Delve's crew

In the game as `sprites/mine/crew/<trade>_<m|f>.png`, cut by `python3 tools/cut_mine_crew.py`, in the Delve's
painted graphics and the walkable Delve.

**Warriors** · Attach `sprites/mine/source/crew_miner.png` and `sprites/mine/mine_warrior.png` as style references · Save as `sprites/mine/source/crew_warrior.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached picture of two dwarf miners: three-quarter view facing right, feet flat at the bottom of
the image. Two dwarf warriors standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They wear the same armour as the
attached dwarf warrior with the war-hammer: a round iron helm with a bronze band and cheek guards that
leaves the whole face showing, a bronze scale hauberk over a quilted dark red jerkin, iron-bound
forearm guards, heavy iron-shod boots, and a dark red cloth with a gold mountain emblem hanging from the
belt. Each holds a big bronze-and-iron war-hammer across the body in both bare hands, with no gloves and
no shield, planted square and ready to swing. The man has a braided brown beard; the woman has no beard
and two thick brown plaits hanging down in front of her shoulders, and is just as broad, strong and
heavily armoured as he is. Their main colour is dark red. They will be shown very small, so keep the
outline simple and the hammers large, held clear of the body and the face, and easy to recognise. Dwarf
proportions: short, broad and stocky like the references, both the same height. Hard pixel edges, no
glow halo around the figures. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figures. Landscape image, each figure about
768 pixels tall.
```

**Miners** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_miner.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: sturdy canvas smocks in stone grey over leather, soot-smudged faces, round leather caps with a lit candle-stub lamp on the brim, each holding a big iron pickaxe across the body in both hands. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is grey. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Masons** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_mason.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: sandy ochre tunics white with stone dust, thick leather aprons, a folded cloth cap, each holding a wooden mallet in one hand and a broad steel chisel in the other, a brass set-square hanging from the belt. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is sandy yellow. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Mushroom farmers** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_farmer.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: earth-brown tunics with rolled sleeves, wide straw hats, muddy boots, each with a wicker basket of pale cave mushrooms on one arm and a short hoe in the other hand. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is brown and straw. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Brewers** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_brewer.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: amber-gold shirts, long stained linen aprons, rosy cheeks, each with a small oak ale cask held under one arm and a long wooden mash paddle in the other hand. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is amber. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Smiths** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_smith.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: burnt-orange shirts with the sleeves torn off thick arms, long scorched leather aprons, heavy gauntlets, each holding a big square-headed smithing hammer in one hand and tongs gripping a glowing orange bar in the other. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is burnt orange. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Tavern keepers** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_keeper.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: wine-red waistcoats or bodices over clean white shirts, a towel over one shoulder, welcoming grins, each carrying a round tray crowded with foaming pewter tankards. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is wine red. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Bonesetters** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_bonesetter.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: long cream-white smocks with rolled sleeves, a brown leather satchel of bottles and splints slung across the body, each holding a thick roll of white bandage, calm and kindly. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is cream. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Runesmiths** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_runesmith.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: deep blue hooded robes edged with silver knotwork, silver rings plaited into their hair, each holding a fine silver hammer in one hand and a small grey stone tablet carved with one softly glowing pale blue rune in the other. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is deep blue. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

**Engravers** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/mine/source/crew_engraver.png`

```text
Pixel-art full-body sprites in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
Two dwarves of the same trade standing side by side, a man on the left and a woman on the right, with a
wide empty gap between them so that nothing touches or overlaps. They work in a mine deep under a
mountain: lilac-grey tunics, a brass magnifying lens on a headband pushed up on the brow, a leather roll of fine tools at the belt, each holding a slender engraving chisel and a small hammer. The man has a braided brown beard; the woman has no beard and thick brown plaits.
Their main colour is lilac. They will be shown very small, so keep the outline simple and the tools
large, held clear of the body and easy to recognise. Dwarf proportions: short, broad and stocky like
the references, both the same height. Hard pixel edges, no glow halo around the figures. Plain flat pure green (#00FF00)
background, nothing else in the picture, no text, no shadow on the ground. No green anywhere on the
figures. Landscape image, each figure about 768 pixels tall.
```

## Done in December 2026: the Stoneheart Delve's goods and diggings

In the game as `ruins56` (pieces `dvItem*`) and `ruins57` (crops, prop, well, drain, soil, obsidian, floors, water,
magma, `dvOre*`), cut by `python3 tools/cut_ruins_tileset.py --sheet 56` / `57`, in the Delve's painted graphics.

**Sheet 56, the Delve's goods** · Attach `sprites/ruins/tileset13_source.png` and `sprites/ruins/tileset53_source.png` as style references · Save as `sprites/ruins/tileset56_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style and palette as the attached sheets.
The goods and tools of a dwarf mine, lying loose on the ground. Every piece is about 140 × 140 px, whatever
its real size, because they are shown very small as icons: one simple bold shape each, strong colour,
a crisp dark outline, and no two alike. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no numbers, no
grid lines, no dividers, no text, no people, no shadows touching other pieces. Lay the pieces out in
rows, in this order. The 29 pieces:
(1) a neat stack of three square-cut pale stone blocks;
(2) a heap of rough grey broken stone;
(3) a heap of copper ore, dull orange metal with blue-green crust;
(4) a heap of tin ore, silvery grey lumps;
(5) a heap of shiny black coal;
(6) a heap of iron ore, rust-red lumps;
(7) a heap of chalky cream-white limestone;
(8) a heap of silver ore, dark rock with bright white metal threads;
(9) a small heap of uncut gems, sea-green, red and violet;
(10) a heap of galestone, pale sky-blue stones with white swirls like wind;
(11) a heap of gold nuggets;
(12) a heap of heartsilver, silver-violet crystals glowing softly from inside;
(13) a heap of obsidian, glassy black shards with violet glints;
(14) a stack of four warm brown-gold bronze ingots;
(15) a tied sheaf of golden barley;
(16) a shallow basket of pale round cave mushrooms;
(17) a wooden bowl of steaming brown stew with a spoon;
(18) one small oak ale cask with iron hoops;
(19) a wooden bucket full of bright blue water;
(20) an empty wooden bucket lying on its side;
(21) a bundle of thick brown woody mushroom stalks tied with rope;
(22) a stack of pale sawn planks;
(23) a pickaxe with a bronze head, lying flat;
(24) a war-hammer with a bronze head, lying flat;
(25) a heavier war-hammer with a dark iron head, lying flat;
(26) a war-hammer with a silver head and a pale blue glowing rune;
(27) a folded shirt of iron mail;
(28) a grey stone tablet carved with a gold rune;
(29) a dark stone tablet inlaid with a bright silver rune.
```

**Sheet 57, the Delve's diggings** · Attach `sprites/ruins/tileset52_source.png` and `sprites/ruins/tileset53_source.png` as style references · Save as `sprites/ruins/tileset57_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style and palette as the attached sheets.
The workings of a dwarf mine deep under a mountain, made to sit beside the attached rock faces and
furniture. Every piece called a square, a bed or a rock face is exactly 200 × 200 px, fills its square
right to the edges with no border, rim or frame, and joins on to copies of itself on every side. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no numbers, no
grid lines, no dividers, no text, no people, no shadows touching other pieces. Lay the pieces out in
rows, in this order. The 27 pieces:
(1) a bed of dark tilled soil with short pale green barley shoots in rows;
(2) the same bed with tall ripe golden barley;
(3) the same bed with tiny white mushroom buttons just showing;
(4) the same bed with three knee-high woody brown mushroom sprouts;
(5) a timber roof prop: a thick upright post with a short cross-beam on top and wedges, about 100 px
wide and 170 px tall;
(6) the same prop bent and splitting, about to give way;
(7) a round stone well with a wooden windlass, rope and bucket, dark water inside, about 170 px
wide;
(8) a square iron drain grate set in a stone surround, lying flat, about 130 px square;
(9) a square rock face of packed brown earth with roots and pebbles;
(10) a second version of the earth face;
(11) a square rock face of glassy black obsidian with violet glints;
(12) a second version of the obsidian face;
(13) a square of dug earth floor, seen flat from above;
(14) a square of rough dug grey stone floor with chisel marks, seen flat from above;
(15) a square of clear blue-green water over a stone floor, seen flat from above, with soft ripples;
(16) a square of molten magma, bright orange with a broken dark crust, seen flat from above;
(17) a second version of the magma.
Then ten ore veins to lay over a rock face, each one tight cluster of five or six chunky nuggets joined
together by a jagged seam, about 150 × 150 px, with no rock drawn around it, each a colour that cannot
be mistaken for another:
(18) copper, orange metal with blue-green crust;
(19) tin, silvery grey;
(20) coal, shiny black;
(21) iron, rust red;
(22) limestone, chalky cream;
(23) silver, bright white metal;
(24) gems, sea-green, red and violet crystals;
(25) galestone, pale sky blue with white swirls;
(26) gold, rich yellow nuggets;
(27) heartsilver, softly glowing silver-violet crystal.
```

## Dropped in December 2026: ability icons for the spell wheel

Once section 1h: a painted icon for each wizard's abilities. **Not wanted:** the user decided it was a lot of work
for little gain, so an ability keeps its element's line icon and a small gold star (`js/wheel_art.js`) for good.
None were made. If it's ever picked up again, the code is still there: save a wizard's picture as
`sprites/icons/abilities/source/<wizard key>.png` and run `python3 tools/cut_ability_icons.py`, which writes the
icons and the `index.json` the game reads.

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

## Not needed: Anvilmoot's crowd (dwarves on the streets)

The Delve crew's figures walk its streets instead (`STROLL_FOLK.dwarf` in `js/explore/people/strollers.js`), for good.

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

## Done in December 2026: the Arena, the Xangar fighting pit

All eight figures, the backdrop and sheet 51, in the game as `sprites/arena/xg_*.png` (cut by
`python3 tools/cut_arena.py`), `backgrounds/arena.jpg` and `ruins51`. The Xangar are
red-skinned in black cloth now (`redden` in `tools/cut_arena.py`): ask for that in any new prompt, not the grey-green
and red below.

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

**Tileset sheet `sprites/ruins/tileset51_source.png`** (placeholder `sheet_arena`; not 49 or 50, taken by the college staircases and the ships' decks; the walkable pit map and the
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

### Horns for the Xangar's men

The user's: only the Xangar's men have horns (burnt orange, bigger the manlier; as in the old game and
`js/portraits.js`), and the figures above were painted without. These five replace the men. The women (the Pit-Mother,
the healer, the berserker) have none, so theirs stay. The old pictures then become **generic orcs**: `TRIBES` in
`tools/cut_arena.py` recolours any of the eight for every tribe (`--tribes out.png` shows them all).

Attach the file named and save to `sprites/arena/source/horned/<id>.png` (a new folder, so the old pictures are kept).
They came red already, so they skip the tool's `redden` (`HORNED` in the tool, with their face boxes).

**`horned/xg_champion.png`** · **The Red Tusk**, champion of the pit and a companion (the biggest horns) · Attach `sprites/arena/xg_champion.png` · Save as `sprites/arena/source/horned/xg_champion.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached orc:
three-quarter view facing right, feet flat at the bottom of the image. He is a man of the Xangar, the
red orcs: deep brick-red skin (the same red as the attached orc), black hair, fierce red eyes, big
tusks, pointed ears, and a pair of huge, thick bull's horns growing from his forehead, burnt orange at
the root and darkening to black tips, one with an iron ring round it.
This is the Red Tusk, champion of an orc fighting pit: enormous, broad, scarred, in his prime, with
one tusk capped in red-painted iron (the only red thing he wears). His black hair is tied back in a
warrior's tail behind the horns. Trophy armour from beaten champions: a dwarf's square steel pauldron,
a knight's dented breastplate, a black wolf-pelt across his back, a black sash. He stands square with
both hands on the head of a great notched two-handed axe, its blade resting on the ground in front of
him. A broad, good-humoured grin: he loves a good fight, and he likes you for coming.
His cloth is charcoal black, his leather dark brown, his war-paint black: no red cloth
anywhere. This is a new figure, not a copy of the attached orc: a different pose, face and outfit.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall, with the horns completely inside the picture.
```

**`horned/xg_brawler.png`** · the pit-brawler (big horns, one broken) · Attach `sprites/arena/xg_brawler.png` · Save as `sprites/arena/source/horned/xg_brawler.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached orc:
three-quarter view facing right, feet flat at the bottom of the image. He is a man of the Xangar, the
red orcs: deep brick-red skin (the same red as the attached orc), black hair, fierce red eyes, big
tusks, pointed ears, and two short, thick horns curving forward from his forehead, burnt orange
darkening to black tips, the left one snapped off halfway.
This is an orc pit-brawler: stocky and hugely muscled, bare-chested, a shaved head with a black
topknot between the horns, a broken nose, old scars across his knuckles and ribs, black war-paint in
broad bands round his arms. Iron-studded leather wraps on both fists, a wide belt with an iron buckle,
black breeches, bare feet. Crouched low like a wrestler, both arms spread wide and hands open, ready
to grab somebody. Tongue between his teeth, delighted.
His cloth is charcoal black, his leather dark brown, his war-paint black: no red cloth
anywhere. This is a new figure, not a copy of the attached orc: a different pose, face and outfit.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall, with the horns completely inside the picture.
```

**`horned/xg_gladiator.png`** · the pit-warrior with net and trident (horns through the helmet) · Attach `sprites/arena/xg_gladiator.png` · Save as `sprites/arena/source/horned/xg_gladiator.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached orc:
three-quarter view facing right, feet flat at the bottom of the image. He is a man of the Xangar, the
red orcs: deep brick-red skin (the same red as the attached orc), black hair, fierce red eyes, big
tusks, pointed ears, and two long horns sweeping up and back, burnt orange darkening to black tips.
This is an orc pit-fighter: tall and muscular, in a battered open-faced iron helmet with two holes cut
in it, so that his own horns come up through it (they are his horns, not part of the helmet). One big
iron shoulder-guard, a leather harness across a bare chest, black war-paint, a black cloth kilt under
iron-studded leather strips, one iron greave. A weighted rope net thrown over his left shoulder and
hanging down his back, an iron trident held low in both hands with the points forward, one foot ahead
of the other. A cold, careful, watching face.
His cloth is charcoal black, his leather dark brown, his war-paint black: no red cloth
anywhere. This is a new figure, not a copy of the attached orc: a different pose, face and outfit.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall, with the horns completely inside the picture.
```

**`horned/xg_bloodcaller.png`** · the blood-caller, the pit's war-shaman (old, curling horns) · Attach `sprites/arena/xg_bloodcaller.png` · Save as `sprites/arena/source/horned/xg_bloodcaller.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached orc:
three-quarter view facing right, feet flat at the bottom of the image. He is a man of the Xangar, the
red orcs: deep brick-red skin (the same red as the attached orc), black hair, fierce red eyes, big
tusks, pointed ears, and a pair of old ram's horns curling right round past his ears, burnt orange, ridged
and chipped, hung with small bones and black feathers on cords.
This is an old orc war-shaman of a fighting pit: gaunt and intense, long white hair and a thin plaited
white beard, black spirals painted over his bare chest and arms, a ragged black hide cloak fringed
with bones and feathers, and a boar's skull hanging on his chest (nothing on his head but the horns).
A round hide drum on a strap at his hip, one hand flat on the drumskin, and the other holding up a
staff of black wood crowned with tusks, its tip burning with a small crimson flame. Leaning forward,
eyes rolled up white, mouth open in a chant.
His cloth is charcoal black, his leather dark brown, his war-paint black: no red cloth
anywhere. This is a new figure, not a copy of the attached orc: a different pose, face and outfit.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall, with the horns completely inside the picture.
```

**`horned/xg_bookie.png`** · **Yuxx'pukk**, the bookmaker (small horns he's vain about) · Attach `sprites/arena/xg_bookie.png` · Save as `sprites/arena/source/horned/xg_bookie.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached orc:
three-quarter view facing right, feet flat at the bottom of the image. He is a man of the Xangar, the
red orcs: deep brick-red skin (the same red as the attached orc), black hair, fierce red eyes, big
tusks, pointed ears, and two small, neat horns poking up through his hair, burnt orange, polished, with a
thin gold ring round each.
This is a sly orc bookmaker at a fighting pit: small and wiry for an orc, sharp-eyed, forty, with
oiled black hair and a gold ring in one ear. A black waistcoat embroidered in gold over a bare chest,
black trousers patched at both knees, a strongbox on a strap, a chalk behind his ear between ear and
horn. He holds a slate of tallied wagers up in one hand for you to read and rubs the finger and thumb
of the other together. A salesman's smile with too many teeth in it.
His cloth is charcoal black, his leather dark brown, his war-paint black: no red cloth
anywhere. This is a new figure, not a copy of the attached orc: a different pose, face and outfit.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No green anywhere on the figure. Portrait
image, the figure about 768 pixels tall, with the horns completely inside the picture.
```

## Done in January 2027: the Spelljacks and Albra's companion fighters

All six arrived, with a second Beacon in brigandine (`beacon_brigandine.png`), which he wears once his Oath gives him
that armour (`oathLook` in `fighters.json`). Worth reusing for the Spelljacks still to come.

### Spelljacks

Part fighter, part mage (`docs/spelljacks-design.md`). The art is in `sprites/fighters/`, cut by `python3 tools/cut_fighters.py <key>`.

**The Quietblade** · Attach `sprites/soldier.png` and `sprites/forest/elf_talon.png` as style references · Save as `sprites/fighters/source/quietblade.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a slim, neat woman of about thirty, light on her feet and quietly amused. She wears fitted
dark plum leather over a charcoal shirt, soft grey boots, close gloves and a short hooded cape in
dusty violet with the hood up, her face clearly visible under it. A plain straight knife in each
hand, held low and relaxed, points down. A few small wisps of soft violet shadow curl from the hem
of the cape. Tidy, polite and hard to notice; not frightening. No blood, no skulls, no mask.
Hard pixel edges, no glow halo around the figure. A clean black outline round the figure. Plain flat
pure black background, nothing else in the picture, no text, no shadow on the ground, and no large
pure black areas on the figure itself. Portrait image, the whole figure in the picture, about 768
pixels tall.
```

**The Balladeer** · Attach `sprites/frontline/hm_crossbow.png` and `sprites/soldier.png` as style references · Save as `sprites/fighters/source/balladeer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a cheerful, slightly theatrical man of about thirty-five with a neat pointed beard, caught
mid-song with his mouth open. He wears a worn russet leather jerkin over a mustard shirt with full
sleeves, patched green hose, soft brown boots and a wide hat with one long bent feather. A light
crossbow rests easily over his right shoulder; a small battered lute hangs on his back, its neck
showing. His left hand is thrown out as if to an audience. Good company, and he knows it.
Hard pixel edges, no glow halo around the figure. A clean black outline round the figure. Plain flat
pure black background, nothing else in the picture, no text, no shadow on the ground, and no large
pure black areas on the figure itself. Portrait image, the whole figure in the picture, about 768
pixels tall.
```

**The Beacon** · Attach `sprites/soldier.png` and `sprites/gilden/gd_guard1.png` as style references · Save as `sprites/fighters/source/beacon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a weathered, kind-faced man of about forty-five with short greying hair and a few days'
stubble, tired but steady. He wears a plain mended mail shirt over a faded ochre gambeson, an old
gleaner's satchel across his body, patched dark trousers and heavy dusty boots. A plain sword is
held low in his right hand, point down. His left hand is open in front of him, palm up, with a small
warm golden light resting in it like a candle flame, lighting his face a little. No helmet, no
shield, no religious symbols. Somebody you'd follow out of a bad place.
Hard pixel edges, no glow halo around the figure. A clean black outline round the figure. Plain flat
pure black background, nothing else in the picture, no text, no shadow on the ground, and no large
pure black areas on the figure itself. Portrait image, the whole figure in the picture, about 768
pixels tall.
```

### Albra's companion fighters

Kazt, Ponn and Iestyn (`docs/companion-fighters-design.md`). The art is in `sprites/fighters/`, cut by `python3 tools/cut_fighters.py <key>`.

**Kazt Zgiath, wagon guard** · Attach `sprites/mine/mine_warrior.png` and `sprites/soldier.png` as style references · Save as `sprites/fighters/source/kazt.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a stout, broad dwarf man of about sixty with a big grey-brown beard tucked into his belt,
heavy worried eyebrows and a bald head under a plain open iron helmet. He wears well-kept half plate
over a brown coat, a thick knitted mustard-yellow scarf, and sturdy muddy road boots. A one-handed
bearded axe in his right hand and a big round wooden shield, iron-rimmed and much mended, painted
with a wagon wheel, held forward to cover somebody else. He looks cross because he is worried.
A fighter, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the figure.
A clean black outline round
the figure. Plain flat pure black background, nothing else in the picture, no text, no shadow on the
ground, and no large pure black areas on the figure itself. Portrait image, the whole figure and weapon in
the picture, about 768 pixels tall.
```

**Ponn'kupp'xogga, bodyguard** · Attach `sprites/frontline/tusk_guard.png` and `sprites/soldier.png` as style references · Save as `sprites/fighters/source/ponn.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a tall, strong, cheerful orc woman of about thirty with green skin, small neat tusks, bright
curious eyes and black hair in a thick plait. She wears a good brigandine of dark red leather with
brass studs, sleeves rolled up over big arms, wide grey trousers and sea boots, and odd things she
has picked up on her travels: a gnomish brass earring, a string of holy charms from many different
faiths, a spoon in her belt. A long two-handed axe rests on her shoulder. She stands squarely,
feet apart, as if between you and somebody else, with a pleased, open, friendly face.
A fighter, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the figure.
A clean black outline round
the figure. Plain flat pure black background, nothing else in the picture, no text, no shadow on the
ground, and no large pure black areas on the figure itself. Portrait image, the whole figure and weapon in
the picture, about 768 pixels tall.
```

**Iestyn Hebog, Talon archer** · Attach `sprites/forest/elf_talon.png` and `sprites/archer.png` as style references · Save as `sprites/fighters/source/iestyn.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two fighters: three-quarter view facing right, feet flat at the bottom of the image.
This is a tall, lean elf man, young-looking and very upright, with long pale ash-blond hair tied
back without a strand out of place, long pointed ears and a stern, level, unsmiling face. He wears
finely made dark green leather armour with a silver hawk clasp and a grey cloak, a full quiver of
grey-feathered arrows on his back and a small neat black notebook strapped to his belt. He holds a
great elven longbow with an arrow on the string, half drawn, pointing low, waiting. No quiver or
bow cut off by the edge of the picture.
A fighter, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the figure.
A clean black outline round
the figure. Plain flat pure black background, nothing else in the picture, no text, no shadow on the
ground, and no large pure black areas on the figure itself. Portrait image, the whole figure and weapon in
the picture, about 768 pixels tall.
```

## Done in January 2027: Gilden's apothecary, the Keeper of the Golden Ledger and the houses' hired mages

Ebenezer Quarle (`gd_apothecary` in `js/explore_gilden.js`): cut by `python3 tools/cut_gilden_people.py gd_apothecary`
from `sprites/gilden/source/gd_apothecary.png` into `sprites/gilden/gd_apothecary.png`, with his face in
`portraits/small/gd_apothecary.jpg`.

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

Absalom Fenn (`gd_clerk`, at the Guildhall's door in Thessaly's quest): cut by the same tool from
`sprites/gilden/source/gd_clerk.png` into `sprites/gilden/gd_clerk.png` and `portraits/small/gd_clerk.jpg`.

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

House Vellacourt's hired mage (`gd_hire_vellacourt`): cut by the same tool from
`sprites/gilden/source/gd_hire_vellacourt.png` into `sprites/gilden/gd_hire_vellacourt.png` and
`portraits/small/gd_hire_vellacourt.jpg`. Her hand's painted glow blends into the green, so it has a box in the
tool's `MAGIC`, which strips the teal fringe; where the live staff glow sits is `hireGlow` in `HOUSES`.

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

House Ashcombe's hired mage (`gd_hire_ashcombe`), cut the same way. His fire needed no `MAGIC` box (it's all
redder than it is green); his live glow (`hireGlow`) is on the flame in his hand, as his staff has an iron head.

**Ashcombe's hired mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_hire_ashcombe.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a middle-aged mercenary fire mage in the pay of a merchant house of smiths and foundries: a crimson
coat over a leather jerkin, a brass flame badge pinned at his collar (the house's mark), a short dark beard, scarred
forearms, an iron-shod oak staff, a small flame curling over his free hand. Ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure
green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

House Varenne's hired mage (`gd_hire_varenne`), cut the same way; her glow is on the glass float on her staff.
(Never give her a `MAGIC` box: her water is greener than it is red, so the tool would strip it.)

**Varenne's hired mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_hire_varenne.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a young mercenary sea-witch in the pay of a shipping house: a teal coat with silver buttons, a silver
anchor badge at her collar (the house's mark), salt-bleached hair tied back, a driftwood staff topped with a
blue-green glass float, a twist of water swirling round her free hand. Ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure
green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

House Quarrender's hired mage (`gd_hire_quarrender`), cut the same way; his glow is on the wind in his hand, as his
staff has a brass propeller for a head. The wind has a box in the tool's `COOL`, which turns its greened edges blue.

**Quarrender's hired mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references · Save as `sprites/gilden/source/gd_hire_quarrender.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is a young mercenary air mage in the pay of a house that runs airships: a violet coat with brass buckles,
flying goggles pushed up on his head, a gold winged-scale badge at his collar (the house's mark), a slim
ash staff with a little brass propeller at its tip, a pale gust of wind curling round his free hand. Ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure
green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green
anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

## Done in January 2027: Gilden's householders

Cut by `python3 tools/cut_townsfolk.py <id>` into `sprites/folk/<id>.png` and `portraits/small/<id>.jpg`.

**Barnabas Gavell, the auctioneer** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_gavell.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a long, thin man of fifty with a silver beard and a violet tailcoat with too many pockets, a small wooden gavel raised in one hand and the other hand cupped to his ear, listening. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Mrs Fipps, the landlady** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_fipps.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a stout, elderly landlady in a brown dress and a white apron, a ring of keys at her belt and a feather duster held like a sword, disapproving. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Ambrose Tallow, the late** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_tallow.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, polite clerk of forty in an old-fashioned black coat and a high white collar, a quill behind his ear and a ledger under his arm, painted all in pale grey-blue as a ghost (the game makes him see-through). Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Mrs Bellweather, a respectable widow** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_bell.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is an upright old lady in violet silk with a lace cap and pearls, holding a teacup with her little finger out, wet sand on the hem of her skirt. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Jago Tench, ropes and tar** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_tench.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a big, soft-faced man in a tarred grey smock with a coil of rope over his shoulder, standing as if to hide something behind him. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Nance Perrin, the housekeeper** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_nance.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a sensible woman of fifty in a black dress with a black armband, flour on her hands and forearms, a plain biscuit in one hand. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Kit Sprake, the nephew** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_kit.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a gangling young man with auburn hair in a teal coat that was cut for a sailor, one hand on his stomach, slightly green in the face. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Mr Lovelock, the partner** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_love.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a smooth, plump, bald man in a rose waistcoat covered in biscuit crumbs, a paper bag of ginger biscuits half hidden behind his back, smiling. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Ottoline Daube, the painter** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_daube.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a cheerful woman of forty with auburn hair and a brush stuck in it, an ochre smock covered in paint, a palette on one arm, squinting along her raised thumb. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Tansy Whirligig, the gnome** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_tansy.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a tiny gnome woman with wild copper hair and brass goggles pushed up on it, a teal boiler suit full of tools, both feet slightly off the floor and delighted about it. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Mr Quibley, accountant** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_quibley.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is an old bald man with a long white beard, a black coat and red-rimmed eyes, ink on his nose, holding up a sheet of sums. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Miss Penn, accountant** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_penn.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a neat woman of forty in midnight blue whose hair has started to come down on one side, clutching an abacus and staring over her shoulder. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**the junior** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_boy.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a boy of fifteen in a grey coat too big for him, a pen behind each ear and a bun in his hand. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Big Annis of the seamen’s lodging** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_annis.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a very tall, broad woman with rolled sleeves, tattooed forearms and a russet apron, a ladle in one fist. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Noll Tregear, an old salt** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_noll.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a bent, crafty old sailor with a white beard, a midnight-blue coat and a wooden pipe, holding out a rolled treasure map as if doing you a favour. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Miss Pinchbeck, headmistress** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_pinch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, very upright old lady in black with silver hair in a tight bun and spectacles on a chain, a pointer in one hand and, not quite hidden in the other, somebody’s pocket watch. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Dot, a young person** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_dot.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a girl of ten in a rose school dress with a white pinafore and fair plaits, curtseying, a book balanced on her head and a silver spoon up her sleeve. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Tib, a young person** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_tib.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a small girl of eight in a dark school dress with short black hair and a missing tooth, a book balanced on her head, looking innocent. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```

**Mistress Pry, with a spyglass** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/gd_h_pry.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a small, bent old woman in a shawl, one eye screwed up at a long brass spyglass, a notebook and pencil in her other hand. Ordinary townsfolk of a rich merchant port, not a wizard: no staff, no magic. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except a dark, desaturated one clearly different from
the background. Portrait image, the figure about 768 pixels tall.
```
