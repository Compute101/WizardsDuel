# Art prompts: Anvilmoot and Stonedeep

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

## Anvilmoot's runesmith and Varg

The dwarves who walk Anvilmoot's streets need nothing: they're the Delve crew's own figures by trade, each with
hair and skin of their own (`js/crew_looks.js`), and stay so. (The user's rule: ordinary people can share figures;
a named character gets their own art.) Their old prompts are in the archive.

### The runesmith (teaches companions)

Airkead Innal, the hold's runesmith, stands by the smithy inside the ore line's loop and teaches companions the
hide and Earth magic (`am_runesmith` in `FOLK`, `js/explore_folk.js`; `ph`). **Standing in now:** the Delve
crew's runesmith, white-haired. **Real art goes to:** `sprites/folk/source/am_runesmith.png`, cut with
`python3 tools/cut_townsfolk.py am_runesmith` into `sprites/folk/am_runesmith.png`; Claude sets the face box in the
tool's `FACES`, writing `portraits/small/am_runesmith.jpg`.

**Airkead Innal, the runesmith (stands by the smithy)** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_thane.png` as style references · Save as `sprites/folk/source/am_runesmith.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is Airkead Innal, an old dwarf runesmith: a long white beard braided with fine silver wire, bushy white eyebrows, a leather cap pushed back, round brass spectacles on his nose, a dark blue smock under a scorched leather apron covered in tiny tools in loops, silver wire wound round his fingers, one hand holding a small chisel and the other a square iron plate with a carved rune glowing pale blue in its groove, standing at ease. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, the only glow is the small pale blue light in the rune's groove, no halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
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

## Anvilmoot's householders

The people behind the doors at Anvilmoot (`PEOPLE` in `js/anvilmoot_houses.js`). **Standing in now:** dwarf hero
figures painted in each one's colours, their staff's head taken off so it's a walking stick (`plain` in
`js/explore_hero.js`); Dab Sculley is a peasant. **Real art goes to:** `sprites/folk/source/<id>.png` (Claude cuts
it with `python3 tools/cut_townsfolk.py <id>` into `sprites/folk/<id>.png` and a face, `portraits/small/<id>.jpg`,
the files `js/placeholders.js` names; the game uses them as soon as they're there). Attach
`sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` to every one as style references.

**Geale Knok, the knitter** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_geale.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a very old dwarf woman with a round, merry, wrinkled face, white hair in a bun with two knitting needles through it, a rose shawl over a grey dress, knitting an enormous striped jersey with four legs that hangs down to the floor. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Kobalt Krak, a brother not on speaking terms** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kobalt.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is an old dwarf mason with a big hooked nose, a white beard tucked into his belt and a midnight-blue working coat, standing with his arms folded and his chin up, pointedly looking away. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Kromeam Krak, the other brother** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kromeam.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is an old dwarf mason with the same big hooked nose as his brother, a white forked beard and a russet coat, leaning his weight off a bad knee on a plain stick, an empty mug in his other hand. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Kunif Glaodh, a small boy with a secret** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kunif.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf boy of about nine with untidy copper hair, no beard, soapsuds on his sleeves, a too-big tunic in dark forest green and a scrubbing brush held behind his back, looking guilty (child proportions, half as tall as an adult dwarf). Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Beril Glaodh, his mother, an ore-sorter** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_beril.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a tired, kind dwarf woman just off shift, brown hair under a dusty kerchief, a leather apron with ore dust on it, thick gloves tucked in her belt, one boot already off and held in her hand. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Zpekul Zaighead, clerk of the Moot** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_clerk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a solemn dwarf clerk in a long black gown with ink stains to the elbows, small round spectacles, a neat black beard, a quill behind one ear, holding an enormous iron-bound ledger open against the chest. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Peutar Hamma, the kettle-mender** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_peutar.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a gentle elderly dwarf with a silver beard and an ochre apron full of pockets, a soldering iron in one hand and a dented copper kettle in the other, two more kettles hanging from his belt. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Agate Klaidhav, the retired postmistress** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_agate.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is an upright old dwarf woman with silver hair in a tight braid round her head, a crimson coat with polished brass buttons, a worn leather post-bag across her shoulder and a bundle of letters tied in ribbon. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Zoldar Beinn, the model maker** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_zoldar.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a rumpled middle-aged dwarf with glue in his bushy auburn eyebrows, a magnifying lens strapped to his forehead, a teal waistcoat with stone chips in every pocket, holding a tiny stone house in a pair of tweezers. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Orainze Kradh, the baker** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_orainze.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a broad, strong dwarf woman with blonde plaits and floury forearms like bolsters, a white apron over an ochre dress, a dark round loaf like a boulder under one arm and a long wooden peel in the other hand. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Hemati Gova, a widow** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_hemati.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is an old dwarf widow in plain black with a lace collar, silver hair, a still, sad, sensible face, holding a small oil lamp up in one hand and a cup in the other. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Dolomi Meatailt, with the birthday cake** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_dolomi.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a small, warm-faced old dwarf woman with white curls, a teal dress and a flowered apron, carrying a honey cake stuck with candle-ends, lit. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Billon Meatailt, her husband** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_billon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a stooped old dwarf roofer with a silver beard and a russet jersey, his cap held in both hands in front of him, a hopeful, careful look. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Garnet Ruble, mother of three** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_garnet.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf mother in her thirties with escaping auburn hair, a crimson dress with small handprints on it, eating a very large sandwich with great calm. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Zink Ruble, a dwarf child** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kid0.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf boy of about seven with a gap-toothed grin, a wooden sword and a saucepan for a helmet (child proportions, no beard). Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Zeme Ruble, a dwarf child** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kid1.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf girl of about eight with two stiff copper plaits, a rose pinafore and skinned knees, mid-giggle with both hands over her mouth (child proportions). Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Uva Ruble, the smallest** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_kid2.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a dwarf toddler of about three with a blond tuft, in an ochre knitted suit, dragging a wooden badger on wheels by a string (child proportions). Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Brazz Armakhd, an old soldier** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_brazz.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is an old dwarf veteran with a silver moustache and beard parted by a scar, a crimson regimental coat with one medal, a long pointer stick held like a general, a tiny lead dwarf in his palm. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Duv Biodak, who paints the goblins** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_duv.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a round old dwarf veteran with a white beard flecked with paint, a dark forest-green coat, a brush with three hairs in one hand and a tiny painted lead goblin in the other, squinting at it lovingly. Dwarf proportions: short, broad and stocky like the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Dab Sculley, a burglar** · Attach `sprites/folk/hm_smith.png` and `sprites/folk/am_rider.png` as style references · Save as `sprites/folk/source/am_h_dab.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two dwarves: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin, cheerful human burglar in a patched brown jerkin, fingerless gloves and soft shoes, a lumpy sack over one shoulder with a silver candlestick sticking out of it, caught in mid-tiptoe with a hopeful smile. Human proportions, taller and slimmer than the references. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure except where stated, which must be a dark, desaturated
green clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

## Battle backdrops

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

## Stonedeep's gatehouse (planned walkable map)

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
