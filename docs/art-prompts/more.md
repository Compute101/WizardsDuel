# Art prompts: More art

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

## Other placeholders

- **The winks table** (`js/explore_pub.js`): drawn with CSS. Fine as it is; a prompt for a pixel-art table is in
  "Smaller items" below.
- **Wenna and the Lamplighter** (Cindergate, Gloamside) use Echo sprites: prompts below.
- **The four invented dons** (Dr Penhallow, Mr Quill, Canon Marrow, Widow Coyle) are recolours of two base figures
  (`tools/make_folk_sprites.py`); their own art would use the people prompt in `docs/art-prompts.md`.
- **The field dressing** (`ITEMS.dressing` in `js/explore/items/items.js`): its icon is drawn in
  canvas (`drawDressing`, a rolled bandage). Real art: a piece called `dressing` on a loot sheet like sheet 13
  (`sprites/ruins/tileset13_source.png`, cut by `tools/cut_ruins_tileset.py`), then give the item `piece: 'dressing'`
  in place of `draw`. Attach `sprites/ruins/tileset13_source.png` as the style reference:

```text
A single pixel-art item in exactly the same style, scale and level of detail as the potions and loot on the
attached sheet: a field dressing, a tight roll of off-white linen bandage tied with a twist of red thread, a
small clay pot of green salve beside it. Seen from slightly above, as the potions are. Hard pixel edges, no
glow. Plain flat dark background (#101217), nothing else in the picture, no text, no shadow.
```

Nothing here is in the game yet. What's done is in `docs/art-prompts-archive.md`. **Still to do:** Wenna, the
Lamplighter, Old Marda and the wounded gleaners; duel backdrops per wizard; more fantasy races and creatures; the
hats sheet and the creator's parchment panel; familiars (owl, cat, toad, raven: the brief and prompts are in
`docs/world-design.md`, "Familiars").

## Cheap, high-value first (one image each)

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

## Battle backdrops

**`backgrounds/wound.jpg`** · for the Wound itself, once its map is built (then add it to `ARENA_MAPS`)

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: the edge
of the Wound: a glowing purple-white rift, floating rubble and inside-out houses, crystal spill in
all eight element colours, a huge barred gate far behind
```

## Character creation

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

## The introduction scroll's drawings (replacing the SVG line art)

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

## Smaller items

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
