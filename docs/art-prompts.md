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
standing in; `?placeholders` on the game's URL tags stand-in people on the map in pink.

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


### The runesmith (teaches companions)

Airkead Innal, the hold's runesmith, stands by the smithy inside the ore line's loop and teaches companions the
hide and Earth magic (`am_runesmith` in `FOLK`, `js/explore_folk.js`; `ph`). **Standing in now:** Torvi the smith
(`sprites/folk/hm_smith.png`). **Real art goes to:** `sprites/folk/source/am_runesmith.png`, cut with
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

**Gilden's other three hired mages**, who fight for their houses in charter ambushes and as bravos (`gd_hire_<house>`,
`HOUSES.<house>.hire` in `js/explore_gilden.js`). **Standing in now:** hero figures painted in the house colours.
**Real art goes to:** `sprites/gilden/gd_hire_<house>.png` and `portraits/small/gd_hire_<house>.jpg` (cut by
`python3 tools/cut_gilden_people.py` from `sprites/gilden/source/`, adding a face square to its `FACES`).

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

Also wanted for the quest, no stand-in yet: a **gold-coin staff topper** (the Vellacourt mark, Thessaly's gift
at the end; for the toppers sheet, `tools/cut_toppers.py`), and Severin Vellacourt's portrait for a
counting-room when the palaces get rooms.

## 1m. The Arena: the Xangar fighting pit (Red Wallow?)

**Delivered (December 2026):** all eight figures, the backdrop and sheet 51. Kept for reference.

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

## 1n. The Slow Way (Wil / Nell's quest)

**Hester Ashby**, Wil / Nell's mum, a gleaner who sells the family's finds at Hollowmere's market
(`hm_hester` in `js/placeholders.js`, `js/explore_clemency.js`). **Standing in now:** a peasant woman
(`sprites/folk/peasant_woman_3.png`). **Real art goes to:** `sprites/folk/source/hm_hester.png` (Claude cuts it with
`python3 tools/cut_townsfolk.py hm_hester`, adding a face box to its `FACES`, into `sprites/folk/hm_hester.png` and
`portraits/small/hm_hester.jpg`).

**Hester Ashby** · Attach `sprites/folk/wil.png`, `sprites/folk/nell.png` and `sprites/folk/hm_pies.png` as style references · Save as `sprites/folk/source/hm_hester.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing the viewer, feet flat at the bottom of the image.
This is Hester Ashby, a tired, kind woman of about fifty who scavenges the ruined road outside a magically
destroyed city and sells what she finds at a market: a worn brown leather gleaner's apron over a faded green
dress, a grey wool shawl, sleeves rolled up, sturdy boots caked with road dust, greying auburn hair tied back
under a kerchief with loose strands, a lined, weathered face with the same features as the attached young
man and young woman (her children). She holds a bent old silver spoon in one hand, looking at it, and a canvas
sack hangs from her other shoulder. Ordinary proportions. Hard pixel edges, no glow halo around the figure.
Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow on the ground.
No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

## 1k2. Anvilmoot's householders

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

## 1k3. Gilden's householders

The people behind the doors at Gilden (`PEOPLE` in `js/gilden_houses.js`). **Standing in now:** hero figures
painted in each one's colours, with the staff's head and the magic in their hand taken off (`plain` in
`js/explore_hero.js`); Ambrose Tallow is turned into a ghost at runtime, and would be from his real art too. The
sixteen neighbours use the same or the peasants' art and need none of their own. **Real art goes to:**
`sprites/folk/source/<id>.png` (Claude cuts it with `python3 tools/cut_townsfolk.py <id>` into
`sprites/folk/<id>.png` and a face, `portraits/small/<id>.jpg`, the files `js/placeholders.js` names).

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

## 1q. Wrenford's householders

The people behind the doors at Wrenford (`PEOPLE` in `js/wrenford_houses.js`). Moll Kettle, Wat Hollis, Nan Pottle and
Goody Sparrow use their own art from the street and need nothing. **Standing in now:** hero figures painted in each
one's colours with the staff's magic taken off (`plain` in `js/explore_hero.js`). **Real art goes to:**
`sprites/folk/source/<id>.png` (Claude cuts it with `python3 tools/cut_townsfolk.py <id>` into
`sprites/folk/<id>.png` and a face, `portraits/small/<id>.jpg`, the files `js/placeholders.js` names).

**Everard Quince, in his nineteenth year** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_quince.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a cheerful, untidy man of forty with thinning brown hair, in an undergraduate’s black gown so old it has gone green at the edges, carpet slippers, a slice of toast in one hand.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Peregrine Tubb, whose essay a goose ate** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_tubb.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a round-faced, anxious student of nineteen with copper hair standing on end and ink on his nose, in a new midnight-blue gown with a bite out of the hem, both hands out as if a stack of papers had just been taken from them.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Granny Pottle, who irons** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_granny.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a tiny, very deaf old washerwoman with white hair in a bun and strong arms, in a teal dress and a starched white apron, a flat iron in one hand and the other hand cupped behind her ear.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Enoch Sparrow, the baker** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_enoch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a small, floury old man in a grey smock and a white baker’s cap, holding out a wooden board with three buns on it, each with a little paper flag stuck in it, looking sly.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Mrs Thrupp, who complains about the noise** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_thrupp.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is an upright, severe old lady in violet with silver hair and a black shawl, very strong forearms, a quill in one hand and a long letter in the other, and the end of a brass trombone just showing from behind her skirt.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Barney Stout, landlord of the Bird and Bell** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_barney.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a broad, copper-bearded landlord of fifty with his sleeves rolled up and a long brown apron, a cloth over his shoulder, setting down a full pewter tankard.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Dr Inkpen, half of a story** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_inkpen.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a round, rosy old don with wild white hair, in a dark forest-green (never bright) scholar’s gown over a tweed waistcoat, a pipe in one hand and a heap of loose manuscript under his arm, delighted.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Mr Brackley, the other half** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_brackley.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a long, thin don of fifty with a brown beard and round spectacles, in an ochre scholar’s gown, a pen held up in the middle of an objection.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Jethro Toll, the sexton** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_toll.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a wiry, stooped old sexton with silver whiskers in a grey belted cassock, a big ring of keys at his belt and one arm raised as if still holding a bell rope, cotton wool in his ears.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Mistress Ruddock, the Proctors’ clerk** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/wr_h_ruddock.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a brisk woman of forty-five with black hair pinned up tight, in a crimson jacket and a black skirt, a rubber-stamp-like brass seal in one hand and a thick ledger open on her arm, one eyebrow raised.
Ordinary townsfolk of an old university town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

## 1r. Hollowmere's householders

The people behind the doors on Hollowmere's west bank (`PEOPLE` in `js/hollowmere_houses.js`). The market's own people
(Torvi, Grimma, Gunnulf, Hrafna, Dunnock and Bessie) use the art they have, and Barnaby is a sheet, drawn in canvas.
**Standing in now:** hero figures painted in each one's colours with the staff's magic taken off (`plain` in
`js/explore_hero.js`). **Real art goes to:** `sprites/folk/source/<id>.png` (Claude cuts it with
`python3 tools/cut_townsfolk.py <id>` into `sprites/folk/<id>.png` and a face, `portraits/small/<id>.jpg`, the files
`js/placeholders.js` names).

**Mrs Tidy, who lets beds by the shift** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_tidy.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a brisk, tired landlady of fifty with brown hair coming out of its pins, sleeves rolled up, in a grey dress and apron, a great armful of folded sheets with a pillow gripped under her chin.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Lettice Wick, the west bank’s lamplighter** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_lettice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a thin young lamplighter with black hair tied back and soot on her nose, in a short ochre coat and leggings, a small ladder over one shoulder and a lit brass wick-lamp in her hand.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Ma Cutler, who teaches gleaners to run away** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_cutler.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a wiry old woman with cropped silver hair and only one ear, in a patched russet jacket and very soft slippers, a whistle on a string round her neck and one finger raised for silence.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Dame Philippa Sarn, last mistress of the duelling college** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_philippa.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a very upright old lady of about seventy-five with white hair swept up, in a well-cut violet college coat with gold frogging, holding an ash practice stick level in front of her like a sword.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Lorimer Tuck, who sells houses in Corvanthe** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_tuck.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a plump, delighted salesman of forty-five with oiled black hair and a curled moustache, in a rose-pink waistcoat and a coat with gold buttons, one very large ring, holding out a rolled deed with a wax seal.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Gabe Rudge, deceased** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_gabe.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is an enormous, sheepish gleaner of forty with a brown beard, in a russet coat with rope and hooks at the belt, soot smeared badly on his cheeks, a forkful of pie halfway to his mouth.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Old Cobb, deceased** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_cobb.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a bent old gleaner with a white beard and a flat cap, in a grey coat covered in pockets, a hand of playing cards held close to his chest.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Alfie, deceased** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_alfie.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a lanky, nervous young gleaner of twenty with blond hair, in an ochre jerkin too short in the arms, a pie dish hugged to his chest, looking over his shoulder.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Little Tom, deceased** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_tom.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a huge, gentle young gleaner with copper hair, much too big for his dark brown coat, a tiny candle in one hand and his other hand over his own mouth.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Dulcie Rudge, not a widow** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_dulcie.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a large, handsome woman of forty with auburn hair under a borrowed black lace bonnet, in full black mourning, knitting something red, with a look of private enjoyment.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Winnie Cobb, not a widow either** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_winnie.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a tiny, sharp old woman with silver hair, in borrowed black mourning too big for her, a stack of pennies in one palm and one eyebrow up.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Zenobia Pym, maker of genuine charms** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_zenobia.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a dramatic woman of forty with a cloud of black hair full of pins, in a teal shawl hung with little clay charms, a paste brush behind her ear, holding up a skull that is clearly a painted turnip.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Squib, who does the skulls** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_squib.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a cheerful girl of nine with untidy copper hair and a front tooth missing, in an ochre smock, paint to the elbows, holding a brush and a painted turnip skull.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Brother Simmon, who keeps the Book** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_simmon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a small, kind old man in a hooded grey robe, white eyebrows, no hat, holding a quill in one hand and a stub of candle in the other.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.
```

**Jocelyn Reeve, a duellist’s Echo (drawn alive: the game makes him pale)** · Attach `sprites/folk/hm_pies.png` and `sprites/folk/hm_carter.png` as style references · Save as `sprites/folk/source/hm_h_reeve.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two townsfolk: three-quarter view facing right, feet flat at the bottom of the image.
This is a dashing man of thirty-five with blond hair and a short beard, in a violet college duelling coat with gold braid and one glove, the other hand bare, saluting with a slim ash practice stick.
Ordinary townsfolk of a muddy market boom town, not a wizard: no staff, no magic. Hard pixel edges, no
glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the picture,
no text, no shadow on the ground. No green anywhere on the figure except a dark, desaturated one
clearly different from the background. Portrait image, the figure about 768 pixels tall.

## 1o. The Brazen Dominion's people (Brassmouth)

For the Mainland's first town (`docs/dominion-design.md`). **Nothing uses these yet**: Brassmouth isn't built, so no hurry, and
they'll be registered in `js/placeholders.js` along with the map. Real art goes to `sprites/dominion/source/<id>.png`.
Frederick, who is here too, already has his.

**Berta Kolb, landlady of the Brass Shilling** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/bm_landlady.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is the landlady of a dockside tavern in a harsh garrison country: a broad, strong woman of fifty,
fair-grey plaits pinned round her head, a dark red dress with rolled sleeves, a white apron, a ring of
keys, three pewter tankards in one fist and a cloth in the other. A warm face with watchful eyes.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Press Sergeant Otto Brandt (he fights too)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/bm_sergeant.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is the sergeant of a press gang: a big, barrel-chested, cheerful man of forty-five with a huge
waxed ginger moustache and red cheeks, the black coat strained over his belly, a brass helmet with a low
crest, sergeant's red sash, a heavy wooden cudgel in one hand and a brass coin held up temptingly between
finger and thumb of the other. A fatherly smile that is not to be trusted.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Captain Ulrich Falk, the recruiter** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/bm_recruiter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is a recruiting officer: a handsome, upright man of thirty-five with a neat blond beard and a scar
through one eyebrow, an immaculate black dress uniform with medals, his empty left sleeve pinned up
across his chest, white glove, a rolled enlistment paper held out in his right hand. Proud and sincere.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Assessor Hedwig Sturm, at the Customs Shed** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/bm_assessor.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is a customs assessor: a thin, exact woman of forty with iron-grey hair scraped into a bun and
round brass spectacles, a long black coat with narrow red piping and a small gorget, ink-stained
fingers, a brass-cornered ledger open on her forearm and a pen in the other hand, a rubber stamp
hanging from her belt. She has just looked up and noticed something.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Old Liesl Marten, netmender** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/bm_netmender.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is an old fisherwoman, not in uniform: small, wind-browned and wiry, about seventy, a faded blue
headscarf, a patched oilskin coat over a striped wool skirt, a black widow's ribbon on her arm, wooden
clogs, a brown fishing net gathered over one shoulder and a wooden netting needle in her hand. Stubborn,
sharp blue eyes.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**a press-gang man (a fighter)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/dom_presser.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is one of a press gang: a hard-faced young bruiser with a shaved head and a broken nose, a plain black
soldier's jacket with red cuffs worn open over a striped sailor's shirt, a short cudgel in his right hand
and a weighted rope net gathered in his left, ready to throw.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**street folk: a conscript** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/dom_walk_conscript.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is a raw conscript of eighteen in a black uniform a size too big, red cuffs down over his knuckles, a
brass helmet slipping over his ears, a long pike held upright and a heavy pack. Walking, trying to keep
step, tired and homesick.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**street folk: a foundry worker** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/dom_walk_foundry.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is a foundry worker, not in uniform: a sturdy woman of thirty with soot on her face, a brown leather
apron over a grey work shirt, thick gloves tucked in her belt, dark hair under a red kerchief, a lunch
pail in one hand. Walking home, worn out.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**street folk: a war widow** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `portraits/prefect.png` (for the uniform) · Save as `sprites/dominion/source/dom_walk_widow.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows this country's uniform: black coat, red facings, brass buttons, a brass gorget
with two crossed hammers.
This is a war widow, not in uniform: a pale, dignified woman of forty in a plain black dress and grey
shawl, a small brass medal pinned to it, a basket on her arm holding a loaf of dark bread. Walking,
looking straight ahead.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

## 1p. Stillmark's people (Halemouth and Hale)

For the Mainland's second country (`docs/stillmark-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/stillmark/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the map. The wardens, the
crossbowmen and the captain are in the game already. **Most wanted first:** the Witch-Finder, who can be tried out on the
Hale Marches map before any town is built.

**The Witch-Finder (a fighter: the leader of every patrol)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_finder.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a witch-finder: a lean, soft-spoken man of forty-five in a long, plain, pale grey coat to the
ankles over a warded waistcoat stitched with silver runes, a flat-brimmed black hat, black gloves. In
his right hand a tall black staff bound with silver wire, its foot shod in iron; in his left, held up in
front of him, a small brass candlestick whose candle burns with a thin, straight, blue-white flame. A
patient, courteous, rather sad face.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Joan Thirsk (a companion)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_joan.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a witch-finder who is beginning to doubt: a strong woman of thirty, short dark hair, a broken
nose, a long pale grey coat worn open over dark leather and boots, no hat, a black staff bound with
silver wire held low and ready in both hands like a fighter's quarterstaff. An unlit candle in a brass
holder hangs at her belt, half covered by her coat as if she were hiding it. A wary, honest face.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Temperance Orrell, the Listener** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_listener.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a very old woman who has been a prisoner for fifty years: thin, upright, long white hair to her
waist, a plain undyed grey wool gown, bare feet, a slim silver shackle on each wrist joined by a fine
silver chain. Her eyes are closed and her head is tilted, listening to something far away, with a small
private smile. One hand is raised, two fingers lifted, about to ring a bell that isn't there.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**Edony Marsh, landlady of the Snuffed Candle** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_landlady.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is an innkeeper in a quiet, devout country: a tall, thin, unhurried woman of fifty, brown hair
under a white linen cap, a dark slate-blue gown with a white collar and long apron, carrying an unlit
candlestick in one hand and a folded blanket over the other arm. One eyebrow slightly raised, a mouth
that gives nothing away, kind eyes.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**The harbour searcher** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_searcher.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a customs searcher at a ferry port: a round-shouldered, tired man of fifty-five in a grey tabard
with a white snuffed-candle badge, ink-stained cuffs, spectacles pushed up on his forehead, a ledger
under one arm and a snapped wizard's staff held in the other hand as if he wished somebody would take it
from him.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**A chapel snuffer (street folk)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_walk_snuffer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a lay brother of a quiet chapel: a young man with a plain round haircut in an ash-grey habit and
rope belt, carrying a long pole with a small brass cone-shaped candle snuffer at its end over his
shoulder and a basket of white candles, none lit. A mild, contented face.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**A goose-woman (street folk)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_walk_goose.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a countrywoman from a river valley: a sturdy woman of thirty-five in a slate-blue skirt, white
blouse, undyed wool shawl and straw hat, bare forearms, a long willow switch in one hand and one large
white goose tucked under the other arm, looking out crossly. Muddy boots.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

**A bargeman (street folk)** · Attach `sprites/folk/source/old_eldrin.png`, `sprites/folk/source/old_witch.png` and `sprites/frontline/source/hm_warden.png` (for the country's look) · Save as `sprites/stillmark/source/sm_walk_barge.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached two wizards: three-quarter view facing right, feet flat at the bottom of the image. The
attached soldier shows this country's look: grey cloth, a white snuffed-candle badge, black wood bound
with silver.
This is a river bargeman: a weathered, stocky man of sixty with a short white beard, a dark grey knitted
cap, a cream wool jersey, a long brown leather waistcoat and tall boots, a coil of rope over one
shoulder and a boat pole upright in his hand.
A human, ordinary proportions. Hard pixel edges, no glow halo around the figure. Plain flat pure green
(#00FF00) background, nothing else in the picture, no text, no shadow on the ground. No green anywhere
on the figure. Portrait image, the figure about 768 pixels tall.
```

## 1q2. The Tuskholds' people

For the Mainland's third country (`docs/tuskholds-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/tuskholds/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. The soldiers,
Urzog, the young Spirit-Speaker, the hold-warden and the Xangar are in the game already. The tribes' colours are from the
user's old game. Claude recolours the four street folk's skin and cloaks to make crowds of all six tribes.

**Bann'kupp'xepa, the Moot-Mother (Grukmoot)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_mootmother.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
She is of the Urth tribe: a very old, broad, short orc woman with olive-green skin and brown eyes, white
hair in two thick plaits, a brown wool dress and a tan wolf-pelt shawl embroidered with red spirals. She
leans on nothing. In both hands she holds a huge old carved boar's tusk, as long as her arm, bound with
red cord. A patient, unreadable face.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Gudd'mutt'xitt, master of the Grukmoot forges** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_forgemaster.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
He is of the Urth tribe: a heavy orc smith of fifty with olive-green skin, brown eyes and a close grey
beard, a scorched leather apron over a good brown shirt with rolled sleeves, a hammer through his belt.
In one hand he holds a plain, beautiful steel sword blade with no hilt, and in the other a short length
of broken chain. A tired, honest, troubled face.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Kold ice-pilot (Tuskhaven)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_kold.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
She is of the Kold tribe: a lean, quick orc woman of thirty-five with deep teal skin and pale blue eyes,
black hair cut short, a light grey hooded sealskin cloak over a turquoise padded coat, a wolf-pelt
collar, tall tarred boots with iron ice-spikes. She holds a long ice-pole with a hook and has a coil of
rope over one shoulder. Calm, narrowed eyes, half a smile.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Xanthus drover (Easthold)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_xanthus.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
He is of the Xanthus tribe: a wiry orc man of sixty with fawn-brown skin and dark grey eyes, black hair
going grey under a small horned skull cap, a long mustard-yellow riding cloak faded by the sun, loose
trousers, soft boots, a long drover's goad with a red tassel in one hand and a small black piglet asleep
in the crook of the other arm. Weathered, amused.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Nekro salt-keeper (Saltmarket)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_nekro.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
She is of the Nekro tribe: a tall, thin, gentle orc woman of fifty with bone-white skin, yellow eyes and
long straight black hair, a pale grey robe with cream shoulder-pieces, white salt dust on her hands and
hem. She holds a small covered lantern in one hand and in the other a neat bundle of letters tied with
dark red ribbon. Kind and formal, as if visiting someone.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The vampire who keeps the night market (Saltmarket)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_vampire.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
He is a vampire of the Nekro tribe, whose colours are the other way round: a slender, elegant orc man of
no particular age with coal-black skin, long white hair tied back and yellow eyes, neat small fangs
beside his tusks, a cream coat with dark red cuffs, very old-fashioned and perfectly pressed. One hand
is on his heart, the other holds out an open account book as if asking permission. Scrupulously polite.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Daimon lamp-keeper, a Spirit-Speaker (Dawnport)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_daimon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
She is of the Daimon tribe: an orc woman of forty with purple skin and light green eyes with slit pupils
like a snake's, black hair in many thin braids, a carved skull headdress with a small lamp burning
violet inside it, magenta shoulder-pieces edged with burnt-orange fur over a dark robe. In one hand a
flat frame drum painted with a spiral, in the other a drumstick. She looks past you, far off, listening.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Xangar weigher (Redtusk)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_weigher.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
She is of the Xangar tribe: a strong, sharp-eyed orc woman of thirty with grey-green skin and red ochre
stripes painted across her cheeks, black hair in a high knot, a short black cloak, a rust-red leather
waistcoat with many pockets. In one hand she holds up a brass balance scale, in the other a sword with a
mark on its blade ground away. An expression of someone who has done the sum three times.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A farmer (street folk, recoloured for all six tribes)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_walk_farmer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
A stout orc man of forty with plain mid-green skin, a sleeveless tan smock, rolled trousers, a straw hat
with two holes cut for his ears, a wooden rake over one shoulder and a basket of turnips on his hip. His
cloak is one plain flat colour, brown, with no pattern on it, so it can be recoloured. Cheerful.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A mother and baby (street folk, recoloured for all six tribes)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_walk_mother.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
A sturdy orc woman of thirty with plain mid-green skin and black plaits, a long tan dress with a red
spiral at the hem, a shawl of one plain flat colour, brown, with no pattern on it, so it can be
recoloured, and a round-faced baby orc with one tooth tied on her back. She carries a round loaf under
one arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A soldier off duty (street folk, recoloured for all six tribes)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_walk_soldier.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
A big young orc man with plain mid-green skin, a good steel mail shirt over a quilted coat, his helmet
hanging from his belt, no weapon but a knife, a short cloak of one plain flat colour, brown, with no
pattern on it, so it can be recoloured. He's eating a large sausage in bread.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**An old grandfather with a drum (street folk, recoloured for all six tribes)** · Attach `sprites/frontline/source/fl_speaker.png` and `sprites/frontline/source/tusk_militia.png` · Save as `sprites/tuskholds/source/tk_walk_drummer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is an orc
of a settled, civilised country of farmers and smiths: small tusks, pointed ears, no horns on the head.
A small, bent, very old orc man with plain mid-green skin, a long white beard with beads in it, a fur
hat, a long coat of one plain flat colour, brown, with no pattern on it, so it can be recoloured, and a
small round frame drum painted with a red spiral that he's tapping with two fingers. Eyes shut, singing.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

## 1r2. The Gravemarches' people

For the Mainland's fourth country (`docs/gravemarches-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/gravemarches/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. Daveron and Valdris
are in the game already, and `sprites/skeleton1.png`, `2` and `3` serve as the levy, the spearman and the crowned wight.
**Most wanted first:** the dead archer and the dead knight, for trying out the bell in a fight.

**Lady Verrian Wrack (Mournmouth)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_verrian.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
She is a necromancer-lord who rules the drowned: a tall, weathered woman of fifty with wet-looking iron-
grey hair to her waist, a high-collared sea-green-black captain's coat crusted with salt, black pearls,
tall boots. In one hand a ship's bell of tarnished silver held by its crown, in the other a boathook
staff wound with dark weed. A cold, level, seafaring stare.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Lady Casimira Drane (Bleakhaven)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_casimira.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
She is a necromancer-lord who embalms her dead beautifully: a slender, elegant woman of forty with dark
brown skin and close-cropped white hair, a narrow gown of ivory and black silk with gold thread, long
white gloves. She holds a white porcelain mask with a painted sleeping face up beside her own, and has a
small gold bell on a chain at her waist. An amused, critical look.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ottoline Vesk, the bellfounder (Barrowcourt)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_bellfounder.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
She is a stout, unafraid craftswoman of sixty-five: short grey hair under a knotted black scarf, a burnt
leather apron over a dark red dress with the sleeves rolled, strong scarred forearms. She has a tuning
fork in one hand and holds an unfinished bronze hand-bell up to her ear with the other, head tilted,
listening.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Jessamy Loam, the gravedigger (Greyford)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_gravedigger.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
She is a quiet, kind, sturdy woman of thirty-five who buries people in secret at night: muddy boots, a
patched brown coat with the collar up, a wide hat, brown hair in a plait. A spade over one shoulder and
a shuttered lantern in the other hand, held low. A small bunch of yellow tansy flowers in her hatband,
the only bright colour on her.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Barnaby Flax, from Tansy Cross (Greyford)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_barnaby.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
He is a thin, watchful young man of nineteen, the only one left of his village: sandy hair, a grey farm
smock too big for him, a rope belt, bare forearms. He holds a small worn notebook shut against his chest
with both hands. A serious face, frightened and stubborn at once.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Humphrey Stull, the bailiff (Barrowcourt)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_bailiff.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
He is a living clerk who collects the tithe for the lords: a round, pale, sweating man of fifty in a
black coat with silver buttons and a purple sash, a tall black hat with a mourning ribbon. He holds a
long thin ledger open on one arm and a quill in the other hand, with a folding measuring rule and a
small iron bell on his belt. A nervous, helpful smile.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Nekro salt-father (Barrowcourt's Salt Stairs)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style), and `sprites/frontline/source/fl_speaker.png` (for how orcs look) · Save as `sprites/gravemarches/source/gm_saltfather.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
He is an orc of the Nekro tribe, gentle people who look after their own dead: a tall, broad old orc man
with bone-white skin, yellow eyes, black hair going grey tied back, small tusks, pointed ears and no
horns. A pale cream cloak over a clean black coat, a cloth bag of salt at his hip. He holds a bowl of
soup with steam rising from it, offering it. A warm, formal, sorrowful face.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A tenant (street folk, recoloured for crowds)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_walk_man.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
An ordinary frightened farmer: a lean man of forty hurrying with his head down and his shoulders
hunched, a sack over one shoulder, a felt cap pulled low, a long coat of one plain flat colour, brown,
with no pattern on it, so it can be recoloured, wooden clogs.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A tenant's wife (street folk, recoloured for crowds)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_walk_woman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
An ordinary frightened townswoman: a woman of thirty walking fast with her eyes on the ground, a basket
of cabbages held tight in both arms, a white cap, a shawl and a long skirt of one plain flat colour,
brown, with no pattern on it, so they can be recoloured.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A man of Tansy Cross (stands at his door)** · Attach `sprites/skeleton2.png` and `sprites/skeleton1.png` · Save as `sprites/gravemarches/source/gm_tansy_man.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
He was a village baker, twelve years ago: a skeleton standing perfectly straight with his arms at his
sides, in his own faded, neatly buttoned clothes, a striped apron and a flour-white cap. Somebody has
put a sprig of yellow flowers in his apron pocket. Not a soldier, no weapon, no armour.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A woman of Tansy Cross (stands at her door)** · Attach `sprites/skeleton2.png` and `sprites/skeleton1.png` · Save as `sprites/gravemarches/source/gm_tansy_woman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
She was a village grandmother, twelve years ago: a small, slightly stooped skeleton standing still with
her hands folded, in her own faded blue dress, a clean white bonnet and a knitted shawl. Not a soldier,
no weapon, no armour.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A dead archer (a fighter)** · Attach `sprites/skeleton2.png` and `sprites/skeleton1.png` · Save as `sprites/gravemarches/source/gm_archer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
A skeleton soldier with a longbow of black yew, an arrow on the string but not yet drawn, a rusted
kettle helmet, a rotted quilted jacket with a tattered purple sash, a quiver of black-feathered arrows.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A dead knight, one of Daveron's graveguard (a fighter)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) and `sprites/skeleton2.png` · Save as `sprites/gravemarches/source/gm_knight.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
A big skeleton knight in complete, beautifully kept black plate armour with thin gold edges, oiled and
spotless, a deep red cloak with gold trim like the wizard's in the attached portrait, a closed helmet
with the visor raised over a clean white skull. A great two-handed sword held upright in front of the
face in salute.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A drowned sailor, one of Lady Verrian's (a fighter)** · Attach `sprites/skeleton2.png` and `sprites/skeleton1.png` · Save as `sprites/gravemarches/source/gm_drowned.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
A drowned sailor: grey-blue skin, long wet hair over the face, a torn striped shirt and canvas trousers
hung with dark weed and barnacles, a rope round the waist, a heavy boarding axe held low in both hands,
water dripping from the sleeves.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A porcelain guard, one of Lady Casimira's (a fighter)** · Attach `sprites/skeleton2.png` and `sprites/skeleton1.png` · Save as `sprites/gravemarches/source/gm_porcelain.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached figures: three-quarter view facing right, feet flat at the bottom of the image. This is one of
the walking dead, raised by a necromancer as a servant. Eerie and sad, not gory: dry bone or grey skin,
no blood, no wounds.
An embalmed guard wrapped from neck to foot in clean, narrow ivory linen under a short black and gold
breastplate, a smooth white porcelain mask painted with a calm sleeping face, a tall thin glaive with a
crescent blade held upright. Elegant, exact, quite still.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**An acolyte of the Pale Steps (a fighter)** · Attach `portraits/daveron.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gravemarches/source/gm_acolyte.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached portrait shows the country this person comes from: a cold gothic land of black stone, ruled by
feuding necromancers, where ordinary people are frightened.
A living apprentice necromancer, bored and self-important: a young man of twenty-two in a hooded robe of
undyed grave-linen, with black ink marks on his forehead, a cheap bone-topped staff leaning in the crook
of his arm. In one hand a small iron hand-bell, in the other a half-eaten apple.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

## 1s. The Lumen Hierarchy's people

For the Mainland's fifth country (`docs/lumen-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/lumen/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. Mary is in the game already,
and the Order's knights and their plate are in section 3. **Most wanted first:** Brother Clement and the two pilgrims, for
Underfell.

**Mother Dimity Lark, the First Voice (Lumen)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_dimity.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is the head of the whole faith and doesn't look it: a tiny, bent, barefoot woman of eighty-one with
a brown, deeply wrinkled, laughing face and cropped white hair, in a plain undyed wool robe with a
patched deep red shawl, one small silver eight-pointed star on a cord. A pair of dice in one hand, a
steaming wooden cup in the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Marshal Ignace Corviser (the Order of the Shooting Star)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_marshal.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is the commander of an order of mage-knights: a lean, upright man of sixty with tired kind eyes,
light brown skin and a short grey beard, in a long white coat with deep red facings and gold star
buttons over one ivory-white enamelled shoulder plate bearing a gold eight-pointed star. One hand rests
on a tall plain staff with a blue-white crystal, the other holds a folded letter.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Brother Clement Mossop, Keeper of Earth (Underfell)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_earth.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is a master of earth magic: an enormous, broad, placid man of fifty, bald, with a thick brown beard,
in a heavy brown and ochre wool robe with one shoulder bare and a wide leather belt, standing as if
rooted. A few round pebbles float in a slow ring above his open palm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Sister Winifred Rill, Keeper of Water (Twinwater)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_water.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is a master of water magic and still a working ferrywoman: a sturdy woman of forty-five with a long
wet black plait and strong arms, a blue-green wool tunic kilted up to the knee, bare feet, a coil of
rope over one shoulder. She leans on a long ferry pole with a ribbon of clear water winding up it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Sister Lettice Umber, Keeper of Dark (Vesper)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_dark.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is a master of dark magic, and gentle: a tall, sleepy-eyed woman of thirty-five with dark brown skin
and a cloud of black hair with one white streak, in a flowing plum and midnight-blue robe embroidered
with small silver moons, yawning slightly. A paper lantern in one hand gives off soft purple dusk
instead of light.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Brother Swithin Larch, Keeper of Air (Kestrel)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_air.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is a master of air magic: a wiry, weather-beaten, delighted man of seventy-four with wild white hair
and beard all blown to one side, in a pale sky-blue and white robe streaming in a wind, one foot barely
touching the ground. He holds the string of a kite, its spool in his other hand.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Brother Jerome Frore, Keeper of Ice (Saltmere)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_ice.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is a master of ice magic and a salt-raker: a thin, very straight, deadpan man of forty with pale
brown skin, straight dark hair and frost on his eyebrows, in a grey-white quilted wool coat with ice-
blue edging, salt-crusted boots. He holds a long wooden salt rake upright, a perfect six-armed snowflake
turning above it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Brother Lambert Clapp, Keeper of Lightning (Seaward)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_lightning.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is a master of lightning magic: a loud, round, merry man of fifty-five with red cheeks and grey hair
standing straight up on end, singed at the tips, in a saffron and violet robe scorched at the hem, a
cotton plug in one ear. His two hands are just coming apart from a great clap with small forked sparks
between them.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Sister Candida Burr, Keeper of Fire (Lastlight)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_keeper_fire.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is a master of fire magic who keeps a great lighthouse: a strong, calm woman of sixty with a
sunburnt face and iron-grey hair in a bun, in a deep red and orange wool robe with a sooty leather apron
and heavy gloves. She holds a long brass lamplighter's pole with a small bright flame at its tip.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Perrin Wick, the novice who can't cast (Lumen)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_perrin.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is an eleven-year-old novice, shorter than the others, about 560 pixels tall: a thin, serious boy
with ears that stick out and short dark hair, in a white novice's robe a size too big with the sleeves
rolled and grease on them. He hugs a small bronze drum with a broken axle to his chest and holds
a spanner.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Saint Osyth, the Kept Saint** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_osyth.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is the ghost of a saint three hundred years dead, and she is annoyed: a short, square, middle-aged
woman with a strong nose, sleeves pushed up and hands on her hips, in an old-fashioned plain robe and a
pilgrim's stout boots, hair coming out of its knot. All of her in translucent pale gold and warm white
light with solid clear outlines, the hem of the robe fading a little. Not frightening.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The tea-seller of the Butter Row (Lumen)** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_tea.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is a market tea-seller: a plump, beaming woman of fifty with rosy brown cheeks and two long black
plaits, a deep red wool dress, a brightly striped apron and strings of coral and amber beads. A tall
copper kettle in one hand and four wooden cups balanced along her other arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a pilgrim man** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_walk_pilgrim_man.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is a pilgrim on a long walk: a cheerful, dusty man of thirty with a sunburnt nose and a short black
beard, an undyed wool coat tied round the waist by its sleeves, patched trousers, worn boots, a bedroll
on his back and a knotted red cord round one wrist. A walking staff hung with small plain coloured
flags.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a pilgrim woman** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_walk_pilgrim_woman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is a pilgrim on a long walk: a tall woman of sixty with grey plaits and a brown lined face, a deep
blue wool dress, a saffron headscarf, felt boots, a big wicker basket on her back with a kettle tied to
it and a knotted red cord round one wrist. One hand turns a small bronze hand-held drum on a stick.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a brother of the house** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_walk_brother.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
He is an ordinary young priest on an errand: a man of twenty-five with a shaved head and glasses, a deep
red wool robe over a white undershirt, a tasselled white cap pushed back, sandals, hurrying, with a
stack of folded cloth and two brass lamps in his arms.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a sister of the house** · Attach `sprites/mary.png` (for the country's look), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/lumen/source/lu_walk_sister.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image. The
attached priestess in white shows the country this person comes from: a warm, sunlit highland country
where magic is the religion, with white, undyed wool, deep red and saffron cloth, tasselled caps and
eight-pointed stars. It is an invented faith: no real religion's symbols, robes of office or writing.
She is an ordinary priest on her way to work in the fields: a woman of forty with cropped black hair and
strong shoulders, a white wool robe tucked up into a saffron sash, rolled sleeves, muddy boots, a
tasselled white cap, carrying a hoe over one shoulder and a bunch of barley.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A Follower (a lost shade on the Hierarchy's roads), a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/skeleton2.png` · Save as `sprites/lumen/source/lu_follower.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached figures:
three-quarter view facing right, standing at the bottom of the image. This is a Follower: the ghost of
an ordinary farm labourer, translucent pale green-white light with firm outlines, hollow dark eyes,
ragged work clothes, a rope belt, long reaching hands, the legs trailing away into mist. Lost and
confused more than wicked, but dangerous.
Hard pixel edges. Plain flat black (#000000) background, nothing else in the picture, no text; any glow
fades out well before the edges. Portrait image, the figure about 768 pixels tall.
```

## 1t. Velumbra's people and monsters

For the Mainland's sixth country (`docs/velumbra-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/velumbra/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. Nyxara, Mirel and Sylvara
are in the game already. **Most wanted first:** the Candlemoth and the Gloamhound, then Jago and Keziah, for the first test and Duskmoor.

**Loveday, the Nightwarden (Umbral Hollow)** · Attach `portraits/sylvara.png` (for the family face), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_loveday.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. She rules them, and she is Sylvara's cousin: the same fine-boned face and the same
long, thick, wavy hair as the attached portrait of Sylvara, but with violet skin and hair of pale ash-
gold, very upright, amused and sad. A high-collared floor-length gown of midnight-blue silk with a cloak
patterned like a great moth's folded wings, and a thin circlet of bare silver twigs. One hand holds a
small glass lamp with a blue flame, its shutter half closed.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Jago Nightjar, a hunter and a companion** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_jago.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. He is a monster hunter and a talkative one: a lean, quick young man with dusky violet
skin, a crooked grin and silver hair tied back badly, in a patched dark teal hooded coat, soft boots and
many small belts of glass oil flasks. A pair of round smoked-glass spectacles pushed up on his forehead.
A dark longbow in one hand, a shuttered iron lantern hanging from the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Captain Gerren Zennor, of the Quiet Hands** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_gerren.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. He is the captain of the city's silent guard: a tall, severe, handsome man of middle
years with deep plum skin and a short white beard, close-fitting layered armour of lacquered black bark
and dark violet silk, a grey half-mask pulled down round his neck. A slim curved sword at his side, a
weighted net over one arm, one finger raised as if asking for quiet.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A Quiet Hand, a fighter** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_hand.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. She is a soldier of the city's silent guard: a slender, wary woman with violet skin,
white hair in a tight braid, a grey cloth mask over nose and mouth, layered armour of lacquered black
bark over dark grey-violet silk, felt-soled boots. She crouches slightly, a weighted throwing net
gathered in one hand and a short curved blade in the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Pasco Merryn, who remembers the sun (Umbral Hollow)** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_pasco.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. He is the oldest person in the city: a very old, stooped, gentle man with faded lilac
skin, thin white hair to his waist and milky pale eyes, in several old silk robes one over another and a
knitted shawl. He holds a glass jar up in both hands and golden morning light shines out of it onto his
delighted face.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Kerra, a small girl (Umbral Hollow)** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_kerra.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. She is a curious child of seven, shorter than the others, about 480 pixels tall: round
violet face, a cloud of untidy white hair, a rose-coloured quilted silk coat too long in the sleeves,
felt boots. A fat fluffy cream-coloured moth the size of a kitten sits on top of her head, and she
points at the viewer's side of the picture, fascinated.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The porter of the Long Ladder (Umbral Hollow)** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_porter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. He is a doorkeeper: a stout, elderly, very correct man with plum skin and neat silver
side-whiskers, a long buttoned teal silk coat with a row of tiny glass lamps hanging from the belt. He
offers one of them forward on his flat palm, its little flame blue, with a slight bow.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a moth-herd** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_walk_mothherd.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. She is a moth-herd: a sturdy, cheerful woman with violet skin and silver plaits pinned
up, a brown quilted silk jacket dusted with pale wing-powder, wide trousers and felt boots, a long light
pole with a tuft of white flowers on its end over one shoulder, and two small brown moths riding on the
other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a silk-seller** · Attach `sprites/velumbra/source/ve_loveday.png` (once it exists, for the people), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_walk_silk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf, from an old, courteous, secretive people who live in cities hung in caverns under a
forest where it is always evening: violet to deep plum skin, pointed ears, silver, white or ash-gold
hair, large pale eyes, long layered silk in dark plum, teal and rose with moth-wing patterns, small
glass lamps. No spiders, no webs, no skulls, no spikes, no revealing clothes: they are elegant and
warmly dressed. He is a shopkeeper on his way to market: a slim man of fifty with deep plum skin, a
trimmed white beard and half-moon glasses, a rose and plum striped silk robe, with rolls of folded silk
in teal, plum and gold stacked in a frame on his back and a small shuttered lamp hanging from his sash.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Keziah Tangye, landlady of the Last Rung (Duskmoor)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_keziah.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
She is a human innkeeper in a frightened town at the edge of a monster-haunted forest: a big, scarred,
unflappable woman of fifty-five with short iron-grey hair and one ear missing, a leather apron over a
dark red wool dress, sleeves rolled over strong arms, heavy boots, a ring of ladder-hooks and keys at
her belt. A tray of tankards in one hand, a long boar spear held upright in the other as if it were a
broom.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a hunter of Duskmoor** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/velumbra/source/ve_walk_hunter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
He is a human monster hunter who has been doing it slightly too long: a gaunt, stubbled man of forty
with a bandaged hand and a hat with a bite out of the brim, a long dark oilskin coat with claw-marks
sewn up in red thread, tall muddy boots, a crossbow on his back, and an iron shuttered lantern in his
hand, its shutter nearly closed.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A Candlemoth, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_candlemoth.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A furry moth the size of a
pony, hovering just off the ground with its wings half open: thick cream and ash-grey fur, feathery
antennae, dull gold eye-spots on dusky wings that look a little like a tired human face, and a fine grey
dust falling from the wing edges. Beautiful, and wrong at that size.
Hard pixel edges. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
shadow on the ground. No green on the creature. Landscape image, about 768 pixels wide.
```

**A Gloamhound, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_gloamhound.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A long, lean, hairless hound,
tall as a man's chest, slate-black with a violet sheen, with no eyes at all, only smooth skin, and
enormous delicate bat-like ears turned forward. Its head is tilted, listening, one forepaw lifted, thin
lips just showing long pale teeth.
Hard pixel edges. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
shadow on the ground. No green on the creature. Landscape image, about 768 pixels wide.
```

**A Longshank, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_longshank.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A very tall, thin creature that
hides by looking like a stand of birch trees: four long, straight, jointed legs covered in peeling white
bark with black marks, bare twigs at the knees, and high up between them a small folded body like a
heron's with a long bark-covered beak and two tiny orange eyes. About five times as tall as it is wide.
Hard pixel edges. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
shadow on the ground. No green on the creature. Portrait image, 1024 pixels tall.
```

**The Beckoner, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_beckoner.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A stooped thing the size of a
child in a cloak made of dead leaves and scraps of other people's clothes, its face hidden in the hood
except for a wide, friendly, human-looking smile. One very long thin arm is stretched out, beckoning
with one finger. A lost hat and a single child's mitten hang from its belt.
Hard pixel edges. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no
shadow on the ground. No pure bright green on the creature. Portrait image, the figure about 640 pixels
tall.
```

**The Hush, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_hush.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A colossal old bear, twice a
man's height at the shoulder, on all fours: matted dark fur almost hidden under moss, shelf fungus and
clumps of pale mushrooms that give off a faint blue-green light, a small dead tree growing from its
back, its mouth closed and its small eyes quite white. Heavy, slow, patient and completely silent.
Hard pixel edges. Plain flat black (#000000) background, nothing else in the picture, no text, no shadow
on the ground. Any glow fades out well before the edges. Landscape image, about 900 pixels wide.
```

**The Evening Stag, a fighter** · Attach `sprites/echoes/dark_strong.png` and `sprites/daveron.png` (for the style) · Save as `sprites/velumbra/source/ve_stag.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, standing at the bottom of the image. A monster of a forest
where it is always evening. Eerie rather than gory: no blood, no wounds. A stag as tall as a tower,
noble and terrible: a gaunt body of black wood and dark hide with the rings of a tree showing at the
chest, where there is an empty hollow; long legs like roots; and immense spreading antlers like a
leafless oak in which dozens of small warm lamp flames hang burning. Its head is lowered a little,
looking straight at the viewer. Majestic and sad more than evil.
Hard pixel edges. Plain flat black (#000000) background, nothing else in the picture, no text, no shadow
on the ground. The lamps' glow fades out well before the edges. Portrait image, 1024 pixels tall, the
whole of the antlers in the picture.
```

## 1u. The Concord's people and golems

For the Mainland's seventh country (`docs/concord-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/concord/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. **Most wanted first:** Sundry
and the working golem (the Orders puzzle needs only those two), then Araminta and Peverell. Make Sundry before the other golems: they're drawn from him.

**Horatio Peverell, First Commissioner (Brassgate)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_peverell.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He rules it, and has never wondered whether he was wrong: a tall, splendid,
broad-chested man of sixty with a magnificent white moustache and silver hair brushed back, chin up. A
long cream coat with wide slate-blue lapels, a blue sash, a chain of small enamelled blue-and-white
tiles. A rolled plan under one arm and a brass-tipped wizard's staff topped with a small glass lightning
lamp.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Araminta Threlkeld, Commissioner of Works (Brassgate)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_araminta.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. She is the inventor: a thin, bright-eyed, untidy woman of fifty with dark brown
skin and a cloud of greying black hair with two pencils lost in it, spectacles pushed up. A cream work-
coat with clay and glaze stains, sleeves rolled, pockets overflowing with folded paper and copper wire.
She holds a small blue-and-white tiled hand, a golem's, and is looking at it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Gideon Tansley, Commissioner of Weights and Measures (Brassgate)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_gideon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He is a small, round, precise man of fifty-five, bald with neat grey side-
whiskers and very small spectacles. A mustard coat buttoned exactly, three brass meters on his belt, a
folding brass measuring rule in one hand and a ledger in the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ottaline Marchbanks, Commissioner of Lamps (Brassgate)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_ottaline.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. She is a tall, dry, elegant woman of sixty-five with pale skin, white hair in a
high smooth roll and one raised eyebrow. A slate-blue coat to the floor with a narrow pattern of
lightning along the hem, long waxed black gloves, a lamp-lighter's pole topped with a glass globe
holding a tiny violet spark.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Winstanley Whitlock, magistrate (Stonefoot)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_whitlock.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He is a kind, exact, stooping man of forty-five with brown skin and round
spectacles, a mustard scarf, a cream coat a size too big and muddy boots. He holds a wooden clipboard
with a thick stack of blank papers and a pencil on a string, and looks delighted to see you.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Tolliver Ledbetter, meter inspector** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_ledbetter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He is a tall, droopy, patient man of fifty with a long face, a long slate-blue
coat, a peaked cap and a satchel. A folding wooden stool under one arm, a large brass meter in the other
hand. He looks as though he is about to sigh.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Isadora Fairweather, lock-keeper (Lockford)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_isadora.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. She is a small, tough, weather-brown woman of seventy-four with short white hair
under a knitted cap, a short mustard oilskin coat, rolled trousers and big boots. She leans on a long
iron-shod boat-hook, amused by everything.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Hodge Wetherby, miller (Millbrook)** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_hodge.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He is a big, soft-shouldered miller of fifty with a reddish beard, floury
forearms and a clean apron he has had no reason to dirty. A hand of blank-faced playing cards in one
fist. He looks well fed, comfortable and a bit lost.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Epidote Kruadhtan, master of the Wyrdtechnicians (Brassgate)** · Attach `sprites/durin.png` (for the build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_epidote.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
She is a dwarf, short, very broad and strong, a master engineer of sixty: heavy bronze plate armour with
dark blackish-green enamel panels over a leather apron, a brown hood with a spiked bronze crown-helm
over it, a thick grey plait, a square stubborn face. A long-handled bronze spanner like a mace over one
shoulder and a tankard in the other hand. About 560 pixels tall.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a clerk** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_walk_clerk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. She is a brisk young office clerk with black hair in a tight bun, a cream coat,
a mustard scarf, a tall stack of blank forms held to her chest and a pen behind her ear.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a bargeman** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_walk_barge.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. He is a sunburnt, cheerful bargeman of thirty-five in a striped blue-and-white
jersey, a short slate-blue jacket, clogs and a flat cap, a coil of rope over one shoulder.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a housewife with shopping** · Attach `sprites/concord/source/co_peverell.png` (once it exists, for the country's clothes), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_walk_shopper.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a person of a neat, clever, canal-building country run by wizards who are engineers: sensible
long coats in cream, slate blue and mustard, spectacles, ink on the cuffs, a small round brass meter
clipped to the belt. Pre-industrial, tidy, a little old-fashioned. No goggles, no top hats, no cogs worn
as decoration, no guns. She is a plump, comfortable woman of forty with a rose-brown face, a mustard
cloak, a white cap and a wicker basket of bread and leeks, walking home.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Sundry, the first golem and a companion, a fighter** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_sundry.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. He is the
first ever made and the most loved: a little lopsided, shorter than a man and as wide as a stove, his
tiles hand-painted in blue with tiny windmills, sailing ships and, low on his front, one small wobbly
duck. Several chips and cracks are mended with fine gold lines. His lid is tipped up a little as if
surprised, his head is tilted, and he holds a small blue-and-white cup of tea carefully in both hands.
The chest lamp is clear, very pale white glass, so that it can be coloured later. Kind and curious.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure about 640 pixels tall.
```

**A working golem, a fighter** · Attach `sprites/concord/source/co_sundry.png` (once it exists, for the golems) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_golem.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. One of
thousands made alike: neat and regular, plain cream tiles with one blue band, standing up straight with
its arms at its sides, waiting politely. The chest lamp is a soft amber.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure about 700 pixels tall.
```

**A hauler golem, for barges and quays, a fighter** · Attach `sprites/concord/source/co_sundry.png` (once it exists, for the golems) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_hauler.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. A bigger,
broader one for heavy work: enormous shoulders and forearms, short legs, slate-blue tiles with a cream
band, a coil of thick rope over one shoulder, wet to the knees. The chest lamp is a soft amber.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure about 860 pixels tall.
```

**Teaspoon, a house-golem who chairs the New Board, a fighter** · Attach `sprites/concord/source/co_sundry.png` (once it exists, for the golems) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_teaspoon.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. A small slim
one made for kitchens: cream tiles painted with tiny blue flowers, a lid shaped like a teapot's, a
spotless white apron, and a wooden gavel held up in one hand. Calm, brisk and completely in charge. The
chest lamp is a soft rose.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure about 520 pixels tall.
```

**Mind-the-Step, porter of the Boardhouse, a fighter** · Attach `sprites/concord/source/co_sundry.png` (once it exists, for the golems) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_mindthestep.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. A stout,
dignified one: blue-and-white checked tiles, a folded slate-blue porter's sash across the chest, a ring
of large brass keys, one arm held out courteously to show the way. The chest lamp is a soft gold.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure about 700 pixels tall.
```

**The Regulator, a boss, a fighter** · Attach `sprites/concord/source/co_sundry.png` (once it exists, for the golems) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/concord/source/co_regulator.png`

```text
Pixel-art full-body character sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a golem from a
country of glazed-tile houses: a round, heavy, stove-like body covered in cream and blue-and-white
painted picture tiles with thin copper seams, a domed copper lid for the top of its head, two round
window-pane eyes with warm light behind, no mouth, thick tiled arms and legs with simple three-fingered
hands, and one big round glass lamp set in its chest. It is crockery and copper, homely and solid. An
original design: not a metal robot, no rivets, no antennae, no gears, no wires, no visor. But this one
is wrong: a colossal, square, towering one, three times a man's height, plain dead-white tiles with
heavy black iron bands, no picture on any tile, no window eyes at all, only a smooth iron plate where a
face should be, and a long slot across its chest holding a row of five blank square cards. Huge flat
hands. It is not evil, only empty. The chest lamp is a cold hard white.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text or numbers, no shadow on the ground. No pure bright green anywhere on the
figure; copper is warm brown, not green. Portrait image, the figure filling 1024 pixels of height.
```

## 1v. Gimbaldry's people

For the Mainland's eighth country (`docs/gimbaldry-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/gimbaldry/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. Gnomes are drawn full height
here and shrunk to 0.6 in the game, as Fizzwick is. **Most wanted first:** the market woman, the porter and the old man (Peep needs
only those), then Hopkirk, Tuppence and Ambrosine. The gnomes already in the game (Fizzwick, Cogglesworth, Tibbet Quillaby) fit as they are.

**Tuppence Nettlefold, air mage and companion** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_tuppence.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is a young air mage: a quick,
freckled gnome woman with a great wind-blown mane of copper-red hair, bright grey eyes and a crooked
grin. A patched teal flight-coat to the knee over a cream jersey, a long mustard scarf lifting in a
breeze of its own, brass flying goggles pushed up on her forehead instead of a hat, soft boots with only
the toes touching the ground. One hand is raised with a finger up, testing the wind, a small pale curl
of air round it; a slim wooden staff topped with a little brass weather-vane in the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ambrosine Figgis, Keeper of the Deposit (Gimbal)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_ambrosine.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is the oldest and wisest
person in the country: a tiny, upright, unhurried gnome woman with light brown, deeply lined skin and
snow-white hair in a neat crown of plaits, no hat. A plain, beautifully made dove-grey felt gown with
fine silver embroidery at the cuffs, a grey shawl, a single small brass key on a ribbon round her neck.
Both hands rest on a short walking stick. A kind, very patient look that misses nothing.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Bartleby Pomfret, doorman (Gimbal)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_bartleby.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is the doorman of a very
discreet building: a stout, dignified, clean-shaven gnome of fifty with grey side-whiskers, eyes
politely lowered. A long charcoal-grey coat with two rows of small plain buttons, white gloves, a tall
grey felt hat. One gloved finger is raised gently, as if about to say he would rather not.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Hopkirk Twiddle, harbourmaster and innkeeper (Baymouth)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_hopkirk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is the first friendly face you
see: a round, rosy, bald-topped gnome of sixty with a big red beard going grey, delighted with himself.
A navy felt jacket with red embroidered cuffs, a white apron, rolled sleeves, a lit clay pipe in one
hand and a brass telescope tucked under the other arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Captain Dilys Gantry, airship captain** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_dilys.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is a gnome airship captain of
sixty: square, solid, weathered, dark brown skin and cropped iron-grey hair. A heavy deep-teal flight-
coat with a sheepskin collar and brass buttons, goggles hanging round her neck, big gauntlets, legs
planted wide as if on a moving deck. A brass pocket watch open in one hand; she is not late.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Nimmo Birdwhistle, cowherd (Overcloud)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_nimmo.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is a thin, sunburnt, talkative
gnome cowherd of forty with a ginger moustache. A faded blue smock embroidered with tiny white flowers,
a tall straw-coloured felt hat with a feather, bare knees, thick socks. A very long wooden mountain horn
rests on the ground beside him, curved at the end, one hand on it, and a wreath of flowers for a cow
hangs on his arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Posy Winnow, aged six (Gimbal)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_posy.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is a gnome child of six, much
smaller: a round serious face, two short red plaits that stick straight out, a red felt jacket a size
too big, striped stockings, one coming down. She holds up a plain candle in a holder with one hand; a
small calm flame has just lit by itself. Unimpressed. The figure about 480 pixels tall.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Merriwether Wimple, postmistress (Mislaid)** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_merriwether.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is a gentle, surprised-
looking gnome woman of forty-five who has not been seen by anyone for her whole life: very pale skin, a
soft cloud of bright red hair, large hazel eyes. Old-fashioned clothes two hundred years out of date: a
long plum-coloured gown with a square white collar and a white cap. A leather satchel of letters, one
letter held out.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A Deposit warden, an Evasion opponent** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_warden.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is one of the wardens who
never hurt anybody: a nimble gnome of thirty-five with light brown skin, a small black beard and a
perfectly straight face. A close dove-grey felt jacket and breeches, soft grey slippers, a tall grey hat
he is just lifting politely with one hand. The other hand is behind his back. He looks as if he is about
to not be there.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a market woman** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_walk_market.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. She is a cheerful middle-aged
gnome woman with brown skin and black curls under a red headscarf, a dark green felt jacket with white
embroidered cuffs, a striped apron, and a whole round cheese under one arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a porter** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_walk_porter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is a strong young gnome with a
flat brown felt cap and red hair, a tall wooden carrying-frame on his back stacked with parcels, a clock
and a birdcage, twice his own height. Nothing is tied on.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: an old man out for a walk** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_walk_elder.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a gnome of a peaceful high-mountain country: very small in the story, so give gnome proportions,
a slightly large head, big nose and small sturdy body. Mountain dress: a short felt jacket with bright
embroidered cuffs, a white shirt, a tall soft felt hat, stout boots. Neat, homely, handmade. No goggles
unless described, no cogs or gears, no weapons, not a garden ornament. He is a contented old gnome with
a long white beard tucked into his belt, a mustard felt jacket with blue embroidered cuffs, knee
breeches, a stick with a bird carved on the end, and a small tabby cat sitting on his hat.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Comptroller Strake, auditor of the Dominion** · Attach `portraits/prefect.png` (for the Dominion's officials), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_strake.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human official from a stern, drilled empire of dark cloth and polished brass: a tall, thin,
exact woman of fifty with pale skin, iron-grey hair scraped back into a tight knot, and tired eyes
behind small steel spectacles. A severe black high-collared greatcoat to the ankle with narrow brass
piping, black gloves, a brass chain of office with a plain square plate. A locked ledger under one arm,
a leather satchel at her hip, a pen held like a blade. One boot is on the wrong foot, and she has not
yet admitted it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Kettleby, the gnomes' one golem** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/gimbaldry/source/gi_kettleby.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a very old, gentle golem who keeps cows: a broad, slow, rounded figure a little taller than a
man, made of silvery weathered larch planks pegged together over smooth round river stones, with a tuft
of green-grey moss and three small white flowers growing on one shoulder. A simple carved wooden face
with two deep-set eyes holding a faint warm light, and a mild expression. A big cow-bell on a leather
strap in one hand, and a felt hat much too small for him, clearly a present. Homely, carpentered,
peaceful. An original design: no metal, no tiles, no cogs, no runes.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A lammer, a giant vulture** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/gimbaldry/source/gi_lammer.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a bone-eating
mountain vulture the size of a cart: a rust-orange feathered neck and breast, slate-grey wings half
raised, a black mask and a stiff black beard of bristles under a heavy hooked beak, red-rimmed pale
eyes, huge scaly feet, one gripping a long bleached bone. Clever and ill-tempered rather than horrible.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**The Warm Wind, a wild Air elemental** · Attach `sprites/echoes/source/air.png` (for the style) · Save as `sprites/gimbaldry/source/gi_warmwind.png`

```text
Pixel-art creature in the same style and level of detail as the attached figures, three-quarter view
facing right. It is a bad-tempered spring wind off a snowy mountain, come alive: a tall leaning swirl of
warm apricot and pale gold air with darker rose edges, a suggestion of a long scowling face and two
sweeping arms, carrying along melting snow, loose petals, a felt hat, a sheet of washing and some roof
straw. No legs, only a narrowing whirl at the bottom. Cross, not evil.
Plain flat pure black (#000000) background, nothing else in the picture, no text. The creature may glow
softly. Portrait image, about 900 pixels tall.
```

## 1w. The Greatspine's people and monsters

For the Mainland's ninth country (`docs/greatspine-design.md`). **Nothing uses these yet.** Real art goes to
`sprites/greatspine/source/<id>.png`; they'll be registered in `js/placeholders.js` along with the maps. Dwarves are drawn full
height here and shrunk to 0.72 in the game, Tappers to 0.5. **Most wanted first:** the drift-eel, the troll, the ratman and
the sledder (a crossing needs only those, with what's here already), then Plat, Danburi and Gabbro. The game already has the deep
dwarf warden, bolter, delver and thane (Ostra), the stonewake, the shard-wight, the king badger and the giant mole. **These ratmen
replace the two ratman prompts in section 4.** The Sleeper is a piece on sheet 98, and the empty box you ride in is on 96.

**Lady Lapize Marmor, Keeper of the Doors (the Deepgate)** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_lapize.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. She is the king's daughter and guards every door between him and the world: an
upright, severe, tired noblewoman whose hair is iron-grey. A long black robe with one band of deep blue
at the hem, a black hood stiffened into three points with a lapis clasp, a white cloth mask, long white
gloves. A ring of nine long keys at her waist. One hand holds the end of a brass speaking-tube, as if
about to say goodnight.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Lord Zpekul Kwortz, Master of the Market (the Deepgate)** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_zpekul.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is a rich, charming, untrustworthy nobleman of middle age: plump,
twinkling, with a black beard oiled into two neat points under a mask of white silk pushed a little to
one side so his smile shows. A black robe lined in rose, a black hood stiffened into three points with a
rose-quartz clasp, rings worn over grey gloves. One hand held out palm up, the other holding a pair of
small silver tongs with a coin in them.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Plat, the soup-seller, who is the king (the Deepgate)** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_plat.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is the exception: a cheerful, very old dwarf with no hood and no mask,
wind-reddened lilac cheeks, a big loose white beard and bright pink eyes. A shapeless old brown coat
with a patched elbow, a stained apron, a woollen cap. He holds a steaming ladle over a small black pot.
His hands are perfectly clean and there is something oddly grand about how he stands.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Klakh, the king's page (behind the Ninth Door)** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_klakh.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is a page of twenty-six who has lived alone in one clean room for eleven
years: slight for a dwarf, short black beard, very pale, clever and guilty-looking. A plain white tunic
to the knee, a small grey hood pushed back, soft white slippers, no mask. A thick book is held shut in
one hand with a finger keeping the place.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Inspector Gipzume Aoil of the White Gloves** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_gipzume.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. She is an inspector whose office decides who is clean: a lean, exact woman of
fifty with grey plaits. Instead of a hood she wears a close-fitting dark cap, a long buttoned coat of
waxed slate-blue cloth to the ankles, a white mask and spotless white gloves to the elbow. Severe and
serious, someone people are afraid of. She holds up a round lens on a handle; a small silver bell and a
blue ink stamp hang at her belt.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A White Glove, the office's officers** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_whiteglove.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is an officer who keeps unclean people at a distance: stout, grey-bearded,
watchful and grim. A close-fitting dark cap, a long buttoned coat of waxed slate-blue cloth to the
ankles, a white mask, spotless white gloves to the elbow. He holds a tall plain silver-tipped staff
level in both hands, to bar the way; a small silver bell hangs at his belt.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Danburi Zkleat, hatch-keeper (the Deepgate)** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_danburi.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. She is a brisk, dry market woman of forty who has never touched a stranger: a
bright turquoise pointed hood and cloak, a white mask, a spotless apron, sleeves tied at the wrist, long
pale leather gloves. Long wooden tongs in one hand hold out a wrapped parcel; a shallow bowl is balanced
in the other. Her pink eyes are kind.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Captain Muzhet Bazalt of Highwatch** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_muzhet.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is an officer posted into the daylight thirty years ago as a punishment:
weather-beaten, the lilac skin freckled, a wild grey beard escaping his mask, round spectacles of black
smoked glass. A drab grey hood and a heavy sheepskin coat over rune-scribed mail, a hammer hung at his
belt and never used. He looks up and to the right, at a sunset, trying not to seem interested.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A mole-rider, a fighter** · Attach `sprites/badgers/mole.png`, `sprites/frontline/deep_warden.png` and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_molerider.png`

```text
Pixel-art full-body sprite in exactly the same style and level of detail as the attached figures, side
view facing right, feet flat at the bottom of the image. A giant mole like the attached one, dark velvet
fur, huge pale digging claws, pink star-shaped nose, wearing a plain leather harness hung with small
bells and a padded saddle; on its back sits a deep dwarf warden like the attached one, with a pointed
drab hood, a white cloth mask, rune-scribed mail and a long lance with a blue-white lamp hung near its
tip.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**Street folk: a woman of the Deepholds** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_walk_woman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. She is out on market night and hurrying a little: a bright rose-red pointed
hood and long cloak, a white mask embroidered with one small flower, a covered basket hugged to her side
so that it touches nobody.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a man of the Deepholds** · Attach `sprites/frontline/deep_warden.png` and `sprites/frontline/deep_thane.png` (for the deep dwarves' look and build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_walk_man.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a deep dwarf, from a people who live far under a mountain and never see the sun: short, broad
and sturdy, pale lilac-white skin, pink eyes, black or grey hair. They are extremely clean and afraid of
catching illnesses: every garment is spotless and plain, with a pointed hood and usually a neat cloth
mask over mouth and nose. He is a stolid craftsman on market night: a drab brown pointed hood and cloak,
a black beard tucked inside his mask, a small blue-white lamp of thick glass held up in one hand, and
under the other arm a folded stool he has wiped twice.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Gabbro, a Stonefriend and companion (Lowsong)** · Attach `sprites/durin.png` (for a dwarf's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_gabbro.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stonefriend, a rare, gentle, magical kind of dwarf who lives in the open mountains in
friendship with living stones: short, very broad, slow and calm, slate-grey skin like wet stone, sand-
blond hair, grey eyes, homespun cloak in rust and brown. Small cut gems hang in the air and circle the
head by themselves. No armour, no metal, no weapons. He is about a hundred, which is young: a broad,
kindly, thoughtful man with a thick sand-coloured beard braided with bits of moss, bare grey forearms, a
rust-brown cloak over a plain brown tunic, bare feet. One amber gem hangs in the air beside his temple.
He leans on a tall smooth staff that is one natural piece of stone. One hand is held low, palm down, as
if resting on a dog's head.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Tump, a very small stonewake** · Attach `sprites/fighters/source/mine_stonewake.png` (for what it will grow up into) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_tump.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figures: three-quarter view facing right, feet flat at the bottom of the image. This is a baby earth
elemental about the size of a sheepdog: a cluster of round mossy grey boulders with four stumpy legs,
two small warm amber lights for eyes, a tuft of grass and one yellow flower on its head. It sits looking
up hopefully. Friendly and solid.
Plain flat pure green (#00FF00) background, moss and grass in dull olive only, nothing else in the
picture, no text, no shadow on the ground. Square image, the creature about 700 pixels tall.
```

**Chert, the oldest Stonefriend (Lowsong)** · Attach `sprites/durin.png` (for a dwarf's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_chert.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stonefriend, a rare, gentle, magical kind of dwarf who lives in the open mountains in
friendship with living stones: short, very broad, slow and calm, slate-grey skin like wet stone, sand-
blond hair, grey eyes, homespun cloak in rust and brown. Small cut gems hang in the air and circle the
head by themselves. No armour, no metal, no weapons. She is the oldest of them, over three hundred:
small, weathered as a standing stone, long almost-white blonde hair, a heavy brown shawl patterned like
lichen, a rust-red gown. A blue gem and a green gem hang in the air at either side of her head; a third,
dull and grey, hangs on a cord at her neck. Hands folded, a look that has forgiven a great deal.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a Stonefriend of Lowsong** · Attach `sprites/durin.png` (for a dwarf's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_walk_stone.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a Stonefriend, a rare, gentle, magical kind of dwarf who lives in the open mountains in
friendship with living stones: short, very broad, slow and calm, slate-grey skin like wet stone, sand-
blond hair, grey eyes, homespun cloak in rust and brown. Small cut gems hang in the air and circle the
head by themselves. No armour, no metal, no weapons. She is a cheerful young woman of Lowsong: two thick
sand-blonde plaits, a brown pinafore over a cream shirt, bare feet, carrying a warm loaf on a flat
stone. One small green-blue gem hangs in the air above her brow.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Nubbin, a Tapper** · Attach `sprites/fizzwick.png` (for a gnome's build), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_nubbin.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a Tapper, a tiny underground gnome who lives in the gaps between tunnels: small and thin, skin
dark as slate, soft white hair like moth fur, very large ears, big dark eyes, soft wrapped feet. Quiet,
shy and quick. An original design: no bald head, no mining helmet, no cogs. He wears a close brown
jacket covered in pockets with folded letters sticking out, a little lantern with a live pale moth in
it, and holds a small wooden mallet just touching his ear, listening.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Big Latch, a goblin chief** · Attach `sprites/fighters/source/goblin.png` (for the goblins of this game) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_latch.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a mountain goblin of the high scree: small, wiry, long-nosed, grey-green skin chapped red with
cold, wrapped in mismatched scarves and stolen blankets, wild with glee. He is their chief, big for a
goblin and extremely proud: a robe of stolen curtains, a necklace of door-knobs, a heavy iron door-
knocker worn on his head like a crown. He leans one arm on an upright carved wooden door, taller than he
is, as if showing it to a guest.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A goblin sledder, a fighter** · Attach `sprites/fighters/source/goblin.png` (for the goblins of this game) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_sledder.png`

```text
Pixel-art full-body sprite in exactly the same style and level of detail as the attached figures, side
view facing right.
This is a mountain goblin of the high scree: small, wiry, long-nosed, grey-green skin chapped red with
cold, wrapped in mismatched scarves and stolen blankets, wild with glee. It sits on a stolen round
shield as a sledge, both feet up, leaning back and screaming with joy, scarf streaming behind, a
snowball with a stone in it raised in one hand, a spray of snow under the shield.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A ratman, a fighter** · Attach `sprites/zakkit.png` (for a ratman's size and head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_ratman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman scavenger, one of the unlovely thieves who live under every country in the world: a
thin, wet, wiry man-sized rat walking upright, matted brown-grey fur, long bare tail, yellow teeth,
dressed in patched, badly fitting clothes stolen from several different people. Shabby and sly. An
original design: no hooded assassin, no horned helmet, no armour plates, no glowing green rock, no
machinery, no religious symbols. He is the common sort: crouched, one shoulder forward, a bent kitchen
knife in one hand and somebody's purse already in the other, looking for the way out.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A ratman slinger, a fighter** · Attach `sprites/zakkit.png` (for a ratman's size and head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_ratslinger.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman scavenger, one of the unlovely thieves who live under every country in the world: a
thin, wet, wiry man-sized rat walking upright, matted brown-grey fur, long bare tail, yellow teeth,
dressed in patched, badly fitting clothes stolen from several different people. Shabby and sly. An
original design: no hooded assassin, no horned helmet, no armour plates, no glowing green rock, no
machinery, no religious symbols. He whirls a sling made from a stocking, loaded with a small cracked
clay pot of filth; more pots hang from a rope over his chest. He wears a lady's straw hat.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The biggest ratman, a fighter** · Attach `sprites/zakkit.png` (for a ratman's head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_ratbig.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman scavenger, one of the unlovely thieves who live under every country in the world: a
thin, wet, wiry man-sized rat walking upright, matted brown-grey fur, long bare tail, yellow teeth,
dressed in patched, badly fitting clothes stolen from several different people. Shabby and sly. An
original design: no hooded assassin, no horned helmet, no armour plates, no glowing green rock, no
machinery, no religious symbols. He is the largest of the band and the rest do what he says: a head
taller, heavy, one ear gone, grey round the muzzle, a butcher's apron, a coat with no sleeves, and an
iron stove-door held as a shield. A cudgel made from a table leg.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The old ratman with the blanket, met once** · Attach `sprites/zakkit.png` (for a ratman's head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/greatspine/source/gs_ratold.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman scavenger, one of the unlovely thieves who live under every country in the world: a
thin, wet, wiry man-sized rat walking upright, matted brown-grey fur, long bare tail, yellow teeth,
dressed in patched, badly fitting clothes stolen from several different people. Shabby and sly. An
original design: no hooded assassin, no horned helmet, no armour plates, no glowing green rock, no
machinery, no religious symbols. He is very old and quite polite: almost white fur, small round
spectacles with one lens, a clerk's waistcoat, sitting cross-legged on the ground behind a spread grey
blanket on which purses, a boot, bottles, spoons and a clock are laid out in perfectly straight rows.
One paw is raised in greeting.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the figure and blanket about 760 pixels wide.
```

**A drift-eel, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/greatspine/source/gs_drifteel.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a long, thick,
snow-white hunting creature that swims through deep snow as an eel swims in water: smooth hide with
faint blue-grey bars, small deep black eyes, a wide underslung jaw of glassy teeth, a low ridge of fin
along its back. The front third is rearing up out of a burst of snow, the rest shows as two humped coils
behind it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A Spine troll, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/greatspine/source/gs_troll.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a mountain troll:
hugely tall, stooping, long-armed, blue-grey skin as rough as frozen ground, old wounds closing up as
pale pink scars, a long sad face with a great nose, icicles in his shaggy grey hair, a kilt of goat
hides. He is chewing the end of a wooden signpost with a blank board, which he also uses as a club. Dim,
hungry, dangerous. An original design.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A cragback, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/greatspine/source/gs_cragback.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a wingless
mountain drake disguised as a rocky path: long, low and heavy, its whole back and head plated in flat
grey stone slabs with snow, tufts of dry grass and even two worn paving stones on them, thick crouching
legs, a heavy tail like a scree slope. The jaw is just opening and the soft throat beneath is bare and
pale orange. No wings, no spikes.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A griffon, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/greatspine/source/gs_griffon.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a griffon of the
high crags: the head, wings and front claws of a great snow-dusted eagle in slate and cream, the body of
a grey mountain lion with a thick winter coat. Wings half raised, hackles up, beak open, one foreclaw
lifted, guarding something behind it. Magnificent and wild.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A lodewight, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/greatspine/source/gs_lodewight.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a spirit of
magnetic rock: a tall hunched man-shape of jagged black lodestone with a dull blue sheen, no face but
one deep hollow, its whole body bristling with iron things it has pulled to itself: swords, horseshoes,
nails, a buckled helmet, a cooking pot, half a suit of armour. One great hand is held out open, and a
few nails hang in the air in front of it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

## 1x. Wyrmreach's people and dragons

For the Mainland's tenth country (`docs/wyrmreach-design.md`). Real art goes to `sprites/wyrmreach/source/<id>.png`, and
**nothing uses it yet**, except that **Korvath's new battle figure can go straight into the duel**: he still has the old small sprite, so
save him as `sprites/korvath_source.png` and he'll be cut out and put in. **Most wanted first:** Korvath, then Perrivax (an
Audience needs only him), then Tamra, Arrek and the street folk. Dragons are drawn as big as the picture allows; the game sets their size.

**Korvath, the Wyrmlord: a new battle figure** · Attach `portraits/korvath.png` (for the dragon men's heads and scales), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/korvath_source.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a wyrmlord, a half-dragon noble like the attached portrait: a tall, powerful, upright lizard-
like humanoid with a western dragon's head, swept-back horns, fine scales, clawed hands, digitigrade
feet and a heavy tail. Dignified, richly dressed. A western fantasy dragon, not an oriental one: no
whiskers, no mane, no antlers. He is the very man in the attached portrait: gold-bronze scales, black
horns, amber eyes, a proud, bitter, patient expression. A long torn crimson robe with gold embroidery
over dark scale mail, great gilded shoulder plates, a dragon's-head belt clasp. One hand grips a tall
black staff topped with a snarling black metal dragon's head with ember eyes; the other is held out,
palm up, with a small coil of fire in it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Arrek Varn, dragon man and companion** · Attach `portraits/korvath.png` (for the dragon men's heads and scales), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_arrek.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a wyrmlord, a half-dragon noble like the attached portrait: a tall, powerful, upright lizard-
like humanoid with a western dragon's head, swept-back horns, fine scales, clawed hands, digitigrade
feet and a heavy tail. Dignified, richly dressed. A western fantasy dragon, not an oriental one: no
whiskers, no mane, no antlers. But he was brought up by goatherds and is not used to it: a gentle, worried young
dragon man of twenty-six, bronze scales up to the jaw and a softer, more human face above them, brown
eyes, shaggy black hair between two short blunt horns, one of them chipped. Plain dark steel breastplate
over a madder-red coat, no jewels, a halberd held upright and close so as not to knock anything over,
tail tucked in. A little carved wooden goat hangs at his belt.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Lady Yevane Sarkh, head of the Listeners (Scalegate)** · Attach `portraits/korvath.png` (for the dragon men's heads and scales), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_yevane.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a wyrmlord, a half-dragon noble like the attached portrait: a tall, powerful, upright lizard-
like humanoid with a western dragon's head, swept-back horns, fine scales, clawed hands, digitigrade
feet and a heavy tail. Dignified, richly dressed. A western fantasy dragon, not an oriental one: no
whiskers, no mane, no antlers. She is a spymaster of the old nobility: slender, iron-grey and pale-
throated, small neat black horns capped with silver, pale yellow eyes half closed as she listens. A
severe high-collared slate-grey coat to the ankle with a thin line of silver, grey gloves with holes for
the claws, a slate tablet and chalk held behind her back.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A scaleguard, a fighter** · Attach `portraits/korvath.png` (for the dragon men's heads and scales), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_scaleguard.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a wyrmlord, a half-dragon noble like the attached portrait: a tall, powerful, upright lizard-
like humanoid with a western dragon's head, swept-back horns, fine scales, clawed hands, digitigrade
feet and a heavy tail. Dignified, richly dressed. A western fantasy dragon, not an oriental one: no
whiskers, no mane, no antlers. He is a soldier: broad, rust-red scales, thick horns, black iron scale
armour with one rose-coloured stripe, a tall black shield shaped like a dragon's scale and a heavy short
spear. The end of his tail is cased in iron rings.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Osanna, the Teacher** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_osanna.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She was a village schoolmistress and now leads four hundred rebels: a warm, brilliant, tired woman of
sixty with iron-grey hair in a loose knot and ink on her sleeve. A plain black coat, no scale at her
neck, only the bare cord. Her right hand holds a stick of chalk; her left arm, its long glove pulled
off, is grey and scaled with claws from the elbow down, and holds an open tattered book over which a
wild, crooked violet flame is burning.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ketta Varn, a wild mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_ketta.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She is a lean, fierce, freckled goatherd of twenty-three with cropped black hair standing on end as if
in a wind, and a scorched saffron coat with one sleeve burnt off. No scale at her neck. Both hands are
raised, not quite touching, with a ragged ball of light between them shot with orange, blue and white,
too bright, and she is grinning and frightened at once.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Tamra Arpi, innkeeper (Ashpass)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_tamra.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She keeps an inn on a snowy pass and has just done something brave: a stout, handsome woman of fifty
with a white streak in her black hair, a madder-red coat, a big apron, sleeves rolled. In one hand a
steaming bowl of soup; the other holds out a white dragon scale on a cord, offering to hang it on
someone.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Levo Arpi, innkeeper (Ashpass)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_levo.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
He is her husband: thin, tall, stooped, with an enormous drooping grey moustache and frightened kind
eyes, a black coat, a small round felt cap held in both hands against his chest.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Shushan, keeper of the baths (Cinderford)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_shushan.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She knows where everybody was last night: a large, serene, bare-armed woman of forty-five, damp black
curls tied up in a sea-green scarf, a sea-green belted robe with the sleeves pinned back, wooden
sandals, a stack of folded towels on one hip, one eyebrow raised. Her scale is sea-green.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Old Zorab, the king's upholsterer (the Ember Throne)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_zorab.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
He mends a dragon's cushions: a tiny, bent, sharp-eyed man of eighty with a white beard, spectacles, a
leather apron stuck with enormous needles, carrying on his back a huge scorched red-and-gold cushion
twice his own size.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Nare, aged seven (Ashpass)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_nare.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She is a bold, solemn little girl of seven in a red coat too long for her, two black plaits, a white
scale at her neck nearly as big as her face. She clutches one of a dragon's presents to her chest, a
very large dented helmet full of apricots. The figure about 480 pixels tall.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a woman of the terraces** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_walk_woman.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She is a young farmer in a saffron coat and a white headscarf, with a deep wicker basket of apricots on
her back and a red-gold scale at her neck, looking up at the sky with a smile.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a man of the terraces** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_walk_man.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
He is a bearded shepherd of forty in a huge square-shouldered black felt cloak and a tall curly
sheepskin hat, a crook in one hand, a small lamb under his arm.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a mason** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_walk_mason.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
He is a broad young stonemason in a dusty rose-grey coat with the sleeves tied round his waist, a mallet
on his shoulder, a block of black stone held on the other as if it weighed nothing.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A cultist, a fighter** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_cultist.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
He has a secret: a perfectly ordinary, pleasant-looking man of thirty in a brown coat, a plain sack hood
just being pulled up over his head with one hand, a heavy bread-peel sharpened to a blade in the other.
The cord at his neck has no scale on it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A wildcaster, a cult mage** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_wildcaster.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a human villager of a hot, high volcanic country of stone tower-houses and stepped hills: warm
brown skin, black hair, a strong nose, a long belted wool coat with silver buttons and narrow woven
borders, soft leather boots. Round the neck, on a cord, hangs one single large shed dragon scale like a
pendant. Prosperous, warm-hearted, a little anxious. An invented country: no turbans, no oriental robes.
She is a middle-aged weaver in a sack hood with the face showing, who taught herself magic from three
stolen pages: eyes shut tight, a torn page in one hand, the other arm flung out with a crooked fork of
pink and yellow light leaping from it in the wrong direction, singeing her own sleeve.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**One of the Botched, a fighter** · Attach `portraits/korvath.png` (for the dragon men's heads and scales), `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/wyrmreach/source/wy_botched.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is an unlucky villager who drank stolen dragon's blood and was changed wrongly: a big hunched
figure, half human and half covered in patches of dull uneven red scales, one curling horn, one huge
clawed arm and one ordinary one, a stub of tail, the torn remains of a wool coat. The face is still
human on one side, and sad. Pitiable and frightening, not gory.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ignavar the Unextinguished, the king** · Attach `sprites/nerissa.png` (for the level of detail) and `portraits/korvath.png` (for the scales) · Save as `sprites/wyrmreach/source/wy_ignavar.png`

```text
Pixel-art creature sprite in exactly the same level of detail and finish as the attached sprite, three-
quarter view facing right. A great western fantasy dragon: four strong legs, two huge bat-like wings, a
deep chest, a long neck, horns, thick overlapping scales, a long tail. Highly intelligent, proud,
unmistakably a person. Not an oriental dragon: no whiskers, no mane, no antlers, no snake-like body, no
pearl. He is immensely old and immense in size: red-gold scales dulled like old coins, darker at the
edges, a crown of many broken black horns, a pale scarred chest, tattered folded wings like banners. He
lies along a black rock as on a couch, one foreclaw sunk deep into a groove in the stone that has worn
to fit it, head raised on the long neck, looking down with magnificent bored contempt and, about the
eyes, great tiredness. A few scorched cushions under one elbow.
Hard pixel edges, no glow halo, no smoke touching the edges. Plain flat pure green (#00FF00) background,
nothing else in the picture, no people, no text, no shadow on the ground. No pure bright green anywhere
on the dragon. Landscape image, 1536 × 1024, the dragon filling it with a small margin all round.
```

**Serrathune the Watchful** · Attach `sprites/nerissa.png` (for the level of detail) and `portraits/korvath.png` (for the scales) · Save as `sprites/wyrmreach/source/wy_serrathune.png`

```text
Pixel-art creature sprite in exactly the same level of detail and finish as the attached sprite, three-
quarter view facing right. A great western fantasy dragon: four strong legs, two huge bat-like wings, a
deep chest, a long neck, horns, thick overlapping scales, a long tail. Highly intelligent, proud,
unmistakably a person. Not an oriental dragon: no whiskers, no mane, no antlers, no snake-like body, no
pearl. She is a war-leader: iron-grey, lean, hard, criss-crossed with pale old scars, two straight
swept-back horns, one torn wing mended with stitches, cold white eyes. She sits bolt upright like a cat,
tail wrapped round her feet, wings tight, looking intently ahead as if counting.
Hard pixel edges, no glow halo, no smoke touching the edges. Plain flat pure green (#00FF00) background,
nothing else in the picture, no people, no text, no shadow on the ground. No pure bright green anywhere
on the dragon. Landscape image, 1536 × 1024, the dragon filling it with a small margin all round.
```

**Lissivane of the Waters** · Attach `sprites/nerissa.png` (for the level of detail) and `portraits/korvath.png` (for the scales) · Save as `sprites/wyrmreach/source/wy_lissivane.png`

```text
Pixel-art creature sprite in exactly the same level of detail and finish as the attached sprite, three-
quarter view facing right. A great western fantasy dragon: four strong legs, two huge bat-like wings, a
deep chest, a long neck, horns, thick overlapping scales, a long tail. Highly intelligent, proud,
unmistakably a person. Not an oriental dragon: no whiskers, no mane, no antlers, no snake-like body, no
pearl. She is a wit and a gossip: plump, glossy sea-green shading to cream beneath, small curling horns,
long-lashed amused violet eyes, fin-like frills at the elbows. She lounges on her side, chin propped on
one foreclaw, tail trailing, wearing a wide straw hat with a ribbon that is much too small for her.
Hard pixel edges, no glow halo, no smoke touching the edges. Plain flat pure green (#00FF00) background,
nothing else in the picture, no people, no text, no shadow on the ground. No pure bright green anywhere
on the dragon. Landscape image, 1536 × 1024, the dragon filling it with a small margin all round.
```

**Perrivax the Dreadful** · Attach `sprites/nerissa.png` (for the level of detail) and `portraits/korvath.png` (for the scales) · Save as `sprites/wyrmreach/source/wy_perrivax.png`

```text
Pixel-art creature sprite in exactly the same level of detail and finish as the attached sprite, three-
quarter view facing right. A great western fantasy dragon: four strong legs, two huge bat-like wings, a
deep chest, a long neck, horns, thick overlapping scales, a long tail. Highly intelligent, proud,
unmistakably a person. Not an oriental dragon: no whiskers, no mane, no antlers, no snake-like body, no
pearl. He is an adolescent and trying very hard: smaller, gangling, snow-white with pale blue shading,
wings and feet too big for him, short horns just coming in, bright blue eyes. He is rearing up with
wings spread and one claw raised in what he believes is a terrifying pose, with a puff of frost at one
nostril, checking out of the corner of his eye whether anybody is impressed.
Hard pixel edges, no glow halo, no smoke touching the edges. Plain flat pure green (#00FF00) background,
nothing else in the picture, no people, no text, no shadow on the ground. No pure bright green anywhere
on the dragon. Landscape image, 1536 × 1024, the dragon filling it with a small margin all round.
```

**A salamander, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/wyrmreach/source/wy_salamander.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a wild fire-
lizard the size of a big dog: low, quick, black cracked hide with glowing orange between the plates, a
fat tail, wide flat head, white-hot mouth, little angry eyes. No wings: an animal, not a dragon.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A steam-wight, a monster** · Attach `sprites/echoes/source/air.png` (for the style) · Save as `sprites/wyrmreach/source/wy_steamwight.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right. This is a scalding ghost from a volcanic vent: a tall, bent,
half-formed man-shape of rolling white and sulphur-yellow steam with a dark hollow face and long
trailing hands, a scatter of small hot stones whirling inside it, thinning to nothing at the bottom.
Plain flat pure black (#000000) background, nothing else in the picture, no text. Portrait image, about
900 pixels tall.
```

## 1y. The Free Ports' people

For the Mainland's eleventh country (`docs/freeports-design.md`). Real art goes to `sprites/freeports/source/<id>.png`, and
**nothing uses it yet**. **Most wanted first:** Dorrit, Tolla and Beck, and the sheet of sailors' faces at the end: they're all the
Counting House needs, and it could be built before any map.

**Ines Halloway, ship's master and companion** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_ines.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a calm, broad-shouldered
woman of forty-four, brown and weathered, a thick grey plait over one shoulder, level grey eyes and the
beginning of a smile. A long faded navy coat with mismatched buttons, its collar turned back to show
several name-tapes sewn inside, and a very small plain black hat. A cutlass sheathed at her hip; in her
hands an iron boarding hook on a coil of rope.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Dorrit Pascoe, your clerk** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_dorrit.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a tiny, upright, exact
woman of sixty with white hair skewered by two quills, half-moon spectacles, ink stains to both elbows,
black sleeve-guards over a yellow linen dress. She hugs an enormous ledger to her chest and looks over
the top of it, unimpressed.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ma Corvo, keeper of the Muster** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_corvo.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She keeps a sailors' tavern and
hires out crews: an enormous, tender-faced woman of fifty with black curls in a scarlet headscarf, gold
hoops, a rose-coloured dress with the sleeves rolled, a string of brass name-tags round her neck. One
arm is flung wide, as if introducing somebody wonderful; the other hand hides two crossed fingers behind
her back.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Tolla Rudd, a ship's master** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_tolla.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a wiry, freckled, sandy-
haired sea captain of thirty-five with a sunburnt nose and a dry look, a patched blue jacket, a brass
spyglass under one arm, a logbook under the other and a pencil behind her ear.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Beck, a new hand** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_beck.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a lanky lad of nineteen on
his very first voyage: dark skin, close-cropped hair, big ears, brave and slightly seasick, one hand on
his stomach and the other giving a thumbs-up. A striped jersey much too large, rolled canvas trousers,
bare feet, a brand-new sailor's knife he is proud of.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Baltasar Quillon, the League's accountant** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_quillon.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a kind, precise, exhausted
man of fifty-five: olive skin, thinning grey hair combed flat, shadows under gentle eyes, an immaculate
dove-grey coat, a small round grey hat. He clasps a large old sea-stained leather book with a brass lock
to himself with both arms, as if someone might be cross.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Cosima Teague, in the chair of the League (and the Pirate King)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_cosima.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a brisk merchant of forty
with short copper hair and a sensible sea-green business coat, an abacus at her belt, and on her head,
far too big, a colossal ancient black tricorne pirate hat heaped with moulting red plumes. She holds its
brim up with one finger so as to see, with an expression of long-suffering dignity.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Zeno Lowen, the auctioneer** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_zeno.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a spotless, very upright
man of seventy: dark brown skin, a neat white beard, a black tailcoat, snow-white gloves and neckcloth,
an ivory gavel raised in one hand and a small, much-thumbed rule book open in the other, eyes alight at
having found something in it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Tibor Slack, shipwright (Portis)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_tibor.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a barrel-chested man of
fifty with a sawdusted ginger beard and an expression of tremendous innocence, a leather apron full of
chisels, a dripping brush of wet blue paint half hidden behind his back, blue paint on his nose.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Rosalba, the lampkeeper (Capewatch)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_rosalba.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She has kept the ships' lamps for
nineteen years: a straight-backed, quiet, handsome woman of fifty, wind-blown dark hair going grey, a
white shawl and a long indigo dress, carrying one small lit brass lantern in both hands, held close and
sheltered from the wind.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Renzo, the chandler** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_renzo.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He keeps a ship's-chandler shop
and a secret: a stocky, bald, anxious man of fifty-two with a grey moustache, a canvas apron with coils
of cord and candles in its pockets, standing up straight with one hand half raised, as if about to speak
in front of a great many people for the first time in his life.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a deserter** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_walk_deserter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a cheerful young man in a
long black foreign army greatcoat with the brass buttons cut off and replaced by shells, worn open over
bare chest and yellow trousers, a fishing rod on his shoulder, a string of sardines in his hand.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a woman of the quays** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_walk_quay.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a strong, laughing dock
porter of thirty, brown skin, a turquoise headcloth, a sleeveless shirt, a big crate stencilled with a
plain anchor carried on one shoulder.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a respectable widow** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_walk_widow.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a plump lady of sixty in
full black mourning with a black lace veil thrown back, a large glass of red wine in one hand and a huge
bunch of bright flowers in the other, plainly having a lovely afternoon.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a retired pirate** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_walk_oldsalt.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He is a tiny, leathery man of
eighty with a white beard to his belt, a red knitted cap, faded tattoos of ships on both arms, sitting-
down-shaped trousers, a walking stick carved as a mermaid and a small brown goat on a string beside him.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A wrecker, a fighter** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_wrecker.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. She is a wrecker who lures ships
onto rocks: gaunt, hard, thirty, wet black hair, a long oilskin cape the colour of rock over dark
leathers, a shuttered lantern in one hand and a long barbed boathook in the other.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A thief-taker, a fighter** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/freeports/source/fp_thieftaker.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from a sunny free port on a warm sea, a harbour full of runaways from every country,
dressed in good-humoured odds and ends: loose linen, bright sashes, sea-worn wool, canvas shoes or bare
feet, sun-browned whatever their colouring. An invented fantasy harbour of about 1700: no modern
clothes, no skulls, no eyepatches, no hooks for hands, no wooden legs. He hunts runaways for money: a
heavy, patient, clean-shaven man of forty in a dusty brown greatcoat and a flat wide hat, a studded
truncheon in one fist, manacles and a rolled list of names at his belt, a net over his shoulder.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A harpoon crab, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/freeports/source/fp_crab.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a giant shore
crab the size of a cart: a broad, low, barnacled shell of dull red and slate blue, eight stout legs,
small angry eyes on stalks, one ordinary heavy claw and one long, straight, spear-pointed claw drawn
back to strike. A rusty anchor chain is tangled over its shell.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**A drowned man, a ghostly sailor** · Attach `sprites/echoes/source/water.png` (for the style) · Save as `sprites/freeports/source/fp_drowned.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached figure,
three-quarter view facing right. This is the ghost of a sailor lost at sea, dignified and sad and not
gory: a pale blue-green, half-transparent man in an old-fashioned sea coat streaming with water, weed on
his shoulders, bare feet not quite touching the ground, a dark unlit lantern in one hand, the other
shading his eyes as he looks for something far off.
Plain flat pure black (#000000) background, nothing else in the picture, no text. Portrait image, about
900 pixels tall.
```

**Sailors' faces, twenty-four humans** (for the Muster and the logs) · Attach `portraits/small/guide_wat.jpg` and `portraits/small/guide_dilly.jpg` (for the style) · Save as `sprites/freeports/source/fp_faces_1.png`

```text
A sheet of 24 pixel-art portrait busts of ordinary sailors, in the same style and finish as the attached
faces: head and shoulders, three-quarter view facing right, all exactly the same size, in a regular grid
of 6 across and 4 down, each about 220 px square with a plain flat dark blue-grey (#2a3440) square
behind it and 16 px gaps on a flat #101217 background. No text, no numbers, no frames.
A fantasy harbour of about 1700 where people from everywhere sign on: twelve women and twelve men, every
one a different, likeable, particular person, with a wide mix of ages from eighteen to seventy, skin
tones, builds, noses and hair.
These are humans: headscarves, knitted caps, earrings, sunburn, a broken nose, spectacles mended with
twine, a gap-toothed grin, a very serious boy, a grandmother, twins who aren't sitting together,
somebody asleep. No eyepatches, no skulls. Landscape image, 1536 × 1024.
```

**Sailors' faces, everyone else** (for the Muster and the logs) · Attach `portraits/small/guide_wat.jpg` and `portraits/small/guide_dilly.jpg` (for the style) · Save as `sprites/freeports/source/fp_faces_2.png`

```text
A sheet of 24 pixel-art portrait busts of ordinary sailors, in the same style and finish as the attached
faces: head and shoulders, three-quarter view facing right, all exactly the same size, in a regular grid
of 6 across and 4 down, each about 220 px square with a plain flat dark blue-grey (#2a3440) square
behind it and 16 px gaps on a flat #101217 background. No text, no numbers, no frames.
A fantasy harbour of about 1700 where people from everywhere sign on: half of them women and half men,
every one a different, likeable, particular person, with a wide mix of ages from eighteen to seventy,
skin tones, builds, noses and hair.
This second sheet has the less usual ones: six dwarves (three women, three men, the men bearded), six
tall wolf-headed northerners, four small gnomes, four broad green-skinned orcs with short tusks and
kindly faces, three sea elves with blue-green hair, and one young half-dragon with bronze scales and
very short horns. Sailors' caps, scarves and earrings. Each a likeable, particular person. No skulls.
Landscape image, 1536 × 1024.
```

## 1z. The Westmarch's people

For the Mainland's twelfth and last country (`docs/westmarch-design.md`). Real art goes to `sprites/westmarch/source/<id>.png`, and
**nothing uses it yet**. The ordinary ratmen are in 1w. **Most wanted first:** the sheet of patients at the end (the patient game
could be built from it before any map), then Oswin, Mabel, Tatter and the hob-toad.

**Oswin Sedge, companion (his cloud is the next one)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_oswin.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. He is a very large, gentle young
thatcher of twenty-six with a round kind face, fair hair plastered flat, completely soaked and used to
it, water dripping from his nose, cuffs and hat brim. A thatcher's long hooked pole held upright in one
hand, a bundle of split shingles on his back. He looks up over his own left shoulder with a small fond
smile.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Marget Yarrow, Reeve of Gulfhaven** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_marget.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is the headwoman of a very small
town because nobody else would do it: a broad, solid, stubborn woman of fifty-five, grey-brown plaits, a
wooden chain of office, sleeves rolled. She wears one boot, and the other foot is bare. She stands very
heavily, as though she weighed three times what she does.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ebba Withy, wise woman of Mossgate** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_ebba.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a tiny, bright-eyed woman of
eighty who spends most of her time in a bog: wrapped shoulders to shins in thick living green-brown moss
like a shawl, a fern growing out of her hat, bare muddy feet, a handful of moss held out as if she were
offering you cake.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Cador Gannet, smoker of Wavecrest** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_cador.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. He keeps a smokehouse on a wild coast:
a lean, upright man of sixty, brown and shiny as a kipper, eyebrows singed off, a leather apron, a long
pole of smoked fish over his shoulder and a smouldering bundle of dried kelp in his other hand,
extremely proud of his own health.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Hedra Lannock, ferrywoman at Rainford** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_hedra.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a strong, private woman of
forty with black hair in one thick rope, a long steering oar in one hand and a small blackened kettle in
the other, eyes half shut, humming to it. A little carved gnome toy hangs from her belt.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A pupil, one (a girl)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_pupil_girl.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a fierce, clever girl of
sixteen with freckles and cropped red-brown hair, nobody has ever asked her anything before and she has
a great deal to say: a case of small stoppered bottles held tight under one arm, a candle-end and a
feather stuck in her hatband.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A pupil, two (a grandfather)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_pupil_old.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. He is a shy, big-handed grandfather of
seventy with a white beard tucked into his belt, a satchel of bottles across his chest, one bottle held
up close to his eyes as he tries very hard to get it right.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Captain Edda Stroud, witch-finder at the bridge** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_stroud.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a weary, fair-minded officer of fifty from a strict neighbouring kingdom that forbids magic:
iron-grey hair pulled back tight, a long dark slate-grey coat with plain white collar, a tall plain hat
under her arm, polished boots, thick buttoned gloves. Fine frost edges her cuffs and collar and one lock
of her hair, a few snowflakes lie on her shoulders, her breath smokes, and her face dares anyone to
mention it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**"Doctor" Tatter, a ratman quack** · Attach `sprites/zakkit.png` (for a ratman's size and head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_tatter.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman, one of the unlovely thieves who live under every country in the world: a hunched,
wiry, person-shaped rat about chest-high to a human, mangy grey-brown fur, a long bare tail, yellow
teeth, small sharp eyes. Shabby and cunning and a little funny, not horrifying. No runes, no symbols, no
bandages, no gas mask, no glowing green anything, no bells. This one is in business: a battered tall hat
with somebody else's feather, a much-too-large stolen velvet coat, and a pedlar's tray hung from his
neck crammed with odd stolen bottles of murky pond-brown water. One paw is on his heart, the other holds
out a bottle, with a delighted, wounded, wholly dishonest smile.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**A banger, a ratman fighter** · Attach `sprites/zakkit.png` (for a ratman's size and head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_ratbanger.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman, one of the unlovely thieves who live under every country in the world: a hunched,
wiry, person-shaped rat about chest-high to a human, mangy grey-brown fur, a long bare tail, yellow
teeth, small sharp eyes. Shabby and cunning and a little funny, not horrifying. No runes, no symbols, no
bandages, no gas mask, no glowing green anything, no bells. This one is a fighter who throws stolen
magic crystals: scorched whiskers, one ear missing, a singed leather apron, a bulging patched sack on
his back out of which crystals of eight different colours poke, and one crackling blue crystal held at
arm's length in his raised paw while he looks the other way and grits his teeth.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Topmost, king of the ratmen, the last boss** · Attach `sprites/zakkit.png` (for a ratman's size and head) and `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_topmost.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a ratman, one of the unlovely thieves who live under every country in the world: a hunched,
wiry, person-shaped rat about chest-high to a human, mangy grey-brown fur, a long bare tail, yellow
teeth, small sharp eyes. Shabby and cunning and a little funny, not horrifying. No runes, no symbols, no
bandages, no gas mask, no glowing green anything, no bells. This one has sat on top of a mountain of
stolen things for nine years and is their king: bigger and very lean, wild-eyed and blissfully pleased,
a crown made from a birdcage, forks and other people's wedding rings, a cape sewn from flags and
bedspreads of every country, a bent street lamp for a sceptre. Magic weather has got into him: one side
of his fur smokes and has embers in it, the other is furred with frost, his whiskers spark, and water
runs from his cape hem.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a woman with the Frosts** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_walk_frost.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a sturdy, cross woman of forty
carrying a basket of turnips, and snow lies thick on her hat, shoulders and basket and hangs in small
icicles from her sleeves, while she takes no notice of it whatever.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a man with the Lifts** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_walk_lift.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. He is a thin, anxious man of thirty
floating about a hand's breadth off the ground, toes pointed down, his coat and hair drifting upward,
pockets bulging with large stones, a stout rope tied round his middle that he holds coiled in both
hands.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a girl with the Crackles** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_walk_crackle.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a cheerful girl of twelve with
all her long brown hair standing straight out from her head like a dandelion, tiny blue-white sparks
between her fingertips, two wooden spoons stuck to her sleeve for no reason, one boot.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a one-booted farmer** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_walk_farmer.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. He is a stout, contented farmer of
fifty in one boot, with a small wet pig under one arm, looking at the sky with an expert's disapproval.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Street folk: a grandmother in both boots** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/westmarch/source/wm_walk_boots.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as the
attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is someone from the wettest and most old-fashioned country in the world, a small, proud, good-
humoured people of a mossy rainforest who have no glass, no money and hardly any metal: thick greased
brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a shingled bark
cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and damp. An
invented fantasy country: no tartan, no kilts, no horns, no rags. She is a beaming, round woman of
sixty-five caught in the act of stamping, one foot raised, proudly wearing two mismatched boots, arms
out, a smoked eel in one hand.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Mabel, the cloud** · Attach `sprites/echoes/source/water.png` (for the style) · Save as `sprites/westmarch/source/wm_mabel.png`

```text
Pixel-art creature sprite in exactly the same style and level of detail as the attached figure, three-
quarter view facing right. This is a small living raincloud about the size of a sheep: plump, rounded,
soft dove-grey above and slate-blue beneath, with a fine curtain of rain falling from its underside. It
has no eyes, mouth or limbs, but its shape is unmistakably friendly and attentive, one side leaning
forward as if listening.
Plain flat pure black (#000000) background, nothing else in the picture, no text. Square image, about
900 pixels wide.
```

**Somebody gone to weather, a monster** · Attach `sprites/echoes/source/air.png` (for the style) · Save as `sprites/westmarch/source/wm_squall.png`

```text
Pixel-art full-body sprite in exactly the same style, scale and level of detail as the attached figure,
three-quarter view facing right. This is a person who has turned into a storm: a tall, whirling column
of grey rain, torn leaves, twigs and mist, narrowing at the foot, in which you can just make out the
head, one shoulder and one reaching hand of a frightened, ordinary middle-aged man, made of rain, and an
old wide bark hat turning round and round at the top. Sad rather than horrible.
Plain flat pure black (#000000) background, nothing else in the picture, no text. Portrait image, about
900 pixels tall.
```

**A hob-toad, a monster** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/westmarch/source/wm_toad.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a colossal toad
the size of a cow: broad, squat and lumpy, mottled moss-brown and stone-grey like a wet boulder, ferns
and small mushrooms growing on its back, gold eyes with slot pupils, a very wide mouth just opening, a
calm, self-satisfied look.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**Rain-leeches, monsters** · Attach `sprites/fighters/source/varg.png` (for the style of a fighter) · Save as `sprites/westmarch/source/wm_leech.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a cluster of five
giant leeches rearing up together, each as long as an arm, glistening plum-black with a faint blue
shimmer along their bellies where they have drunk magic, round blunt heads swaying toward the right.
Unpleasant but not gory: no blood, no rings of teeth.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 900 pixels of width.
```

**The hen** · Attach `sprites/fighters/source/varg.png` (for the style) · Save as `sprites/westmarch/source/wm_hen.png`

```text
Pixel-art full-body creature sprite in exactly the same style and level of detail as the attached
figure: three-quarter view facing right, feet flat at the bottom of the image. This is a small, round,
speckled brown hen with a crooked red comb, damp, dignified and determined, one foot forward, looking
straight ahead as though she had an appointment.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Square image, the creature filling about 600 pixels of width.
```

**The patients' faces** (for the porch) · Attach `portraits/small/guide_wat.jpg` and `portraits/small/guide_dilly.jpg` (for the style) · Save as `sprites/westmarch/source/wm_faces_1.png`

```text
A sheet of 24 pixel-art portrait busts of country people, in the same style and finish as the attached
faces: head and shoulders, three-quarter view facing right, all exactly the same size, in a regular grid
of 6 across and 4 down, each about 220 px square with a plain flat dark blue-grey (#2a3440) square
behind it and 16 px gaps on a flat #101217 background. No text, no numbers, no frames.
These are twenty-four people from the wettest and most old-fashioned country in the world, a small,
proud, good-humoured people of a mossy rainforest who have no glass, no money and hardly any metal:
thick greased brown and grey wool, an enormously wide flat hat of layered bark that sheds the rain, a
shingled bark cape, wooden toggles, bare knees, one or two stout leather boots, everything handmade and
damp. An invented fantasy country: no tartan, no kilts, no horns, no rags.
Twelve men and boys, twelve women and girls, from six to ninety, every one a different, likeable,
particular person, some worried, some pretending nothing is wrong. Sixteen of them have caught magic
weather, two of each kind: two steaming with ember-red cheeks; two being rained on by a tiny cloud of
their own; two whose hair and hat drift upward; two with a heavy grey, stone-flecked look and moss on
one ear; two with their hair standing on end and small sparks; two with snow on their heads and frosted
eyebrows; two with spoons and buttons floating round their heads; two in deep shadow though everyone
else is well lit. The other eight look perfectly well, but one is wrapped in onions, one is buried in
moss up to the chin and one is being hidden behind by somebody. Landscape image, 1536 × 1024.
```

## 1z2. The travellers (people from one country met in another)

For the people on the road (`docs/threads-design.md`, thread three): the first twelve, one from each Mainland country, who turn up in
Albra as it is now. Real art goes to `sprites/folk/source/tr_<id>.png`, to be cut by `tools/cut_townsfolk.py` into `sprites/folk/`.
**All twelve are in the game now with stand-ins** (`js/explore_travellers.js`). Any order will do; the ones a stand-in would do worst for are the Thimblewicks, the Ambassador's chair,
Gunn'kipp'xiva, Ilva and Pratt with his crate.

**Hanno Reiss, angler (the Dominion)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_hanno.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a quiet foreigner on a long fishing holiday, dressed a little too neatly for it. An invented
fantasy country of about 1750. He is a lean, tidy man of forty with cropped fair hair, a neat
moustache and lonely, watchful grey eyes. A new brown fishing coat buttoned right to the neck with
every button polished brass, a spotless wide hat with fishing flies in an exact straight row, high
black boots with a parade-ground shine. A long rod upright in one hand like a musket at the shoulder,
its line wound on the rod and tied with small knots at even distances; an empty wicker fish basket on
his hip.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Leopold Dawlish, wool-buyer (Stillmark)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_dawlish.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a respectable merchant from a strict, devout, quiet country, secretly having the time of his
life. An invented fantasy country of about 1700. He is a round, pink, clean-shaven man of fifty-five
with a delighted, guilty expression. A sober grey-lilac wool coat and plain white collar, and on his
head an enormous wide black hat, much too big, pulled low as a disguise. A sample book of wool
swatches under one arm, and in his raised hand a playing card he has just managed to make appear.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Gunn'kipp'xiva, Factor of Redtusk (the Tuskholds)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_xiva.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a civilised orc merchant from a land of walled towns, good steel and family farms: a
prosperous, well-spoken woman of business, no savage. An invented fantasy country. She is a broad,
upright orc woman of fifty with grey-green skin, small neat tusks with a silver cap on one, and
iron-grey hair in a coiled braid with carved bone pins. A long, well-cut russet wool coat with a fur
collar and fine polished steel clasps, a good leather satchel of rolled maps on her back, small
spectacles low on her nose. A pencil held up in one hand, a folded map in the other, and the look of
somebody about to correct it.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Mr Crale of the Tithe Office (the Gravemarches)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_crale.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a clerk from a misty country ruled by necromancers, alive and well and very polite. An
invented fantasy country of about 1700: no skulls, no gore, no weapons. He is a tall, thin, stooping
man of sixty with a long pale kind face, lank grey hair and a patient smile. A narrow black coat gone
slightly green with age, buttoned gaiters, black cotton gloves, a small black hat held respectfully
against his chest. A flat leather case of forms strapped at his side, and one form and a pen held out
in his other hand, as if you might care to sign.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Brother Tobit Cottle, pilgrim (the Lumen Hierarchy)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_tobit.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a pilgrim from a warm, joyful mountain country where magic is holy. An invented faith: no
crosses, no real-world religious symbols. He is a small, sunburnt, beaming man of thirty-five with a
shaved head and enormous ears. A quilted saffron and cream robe tucked up for walking, faded prayer
ribbons in eight colours knotted along his sash, worn-out sandals with bandaged toes, a rolled blanket
on his back with a dented kettle swinging from it. A walking staff with a small lit brass lamp hung on
top; his free hand is raised to wave.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ilva Evenlode, astronomer (Velumbra)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_ilva.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a night elf scholar from a city deep underground, above ground for the first time and
enchanted by it. An invented fantasy country. She is a slim night elf woman with purple skin, long
pointed ears and very pale silver hair coming loose from its pins, her large pale eyes turned up to
the sky, her mouth a little open. A long dark indigo coat with small silver buttons in no pattern, a
thick grey blanket round her shoulders like a shawl, smoked-glass spectacles pushed up on her
forehead, soft boots. A brass telescope held to her chest in one arm, a notebook full of dots in the
other hand.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Lysander Pratt, salesman (the Concord)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_pratt.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a travelling salesman from a clever, orderly country of canals and inventions. An invented
fantasy country of about 1750: no modern clothes. He is a springy, over-confident man of thirty-five
with slicked chestnut hair, a waxed moustache and a dazzling smile. A bright teal frock coat with
brass piping, a yellow waistcoat, a watch on a chain, striped stockings, buckled shoes. He stands with
one hand flung out in presentation and the other on the handle of a tall wooden packing crate on two
small wheels beside him, about as high as his chest, tied with a cord; two round brass eyes glow
faintly through a gap in its slats.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Mr and Mrs Thimblewick (Gimbaldry)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_thimblewick.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This picture is of two people standing side by side, touching, on one line of ground: a very old gnome
husband and wife on holiday, from a shy, magical mountain country. An invented fantasy country. They
are tiny, stout and rosy, he with a fluffy white beard and she with white hair in a bun, both in stout
walking boots, thick felt jackets in moss and plum embroidered with small flowers, and small felt hats
with a feather. He carries a rolled umbrella and a guidebook, she a neat picnic basket with a checked
cloth. They hold hands, and they look shyly out, pleased and embarrassed at being seen. Draw the pair
about 600 pixels tall.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The Ambassador in her sedan chair (the Greatspine)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_ambassador.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This picture is of a sealed sedan chair carried by two bearers, not of a single person. An invented
fantasy country of deep dwarves who are terrified of dirt. The chair is a tall narrow box of black
lacquer with polished silver corners, a little domed roof, round windows of dark smoked glass and one
brass speaking-tube curling out beside the door; it is spotless, and a scrubbing brush hangs from a
hook on its side. The bearers, one before and one behind, are stocky deep dwarves with pale
lilac-white skin, pointed grey hoods, white cotton gloves, and white cloth masks over nose and mouth.
From the gap at the top of one window a single small white-gloved hand emerges, one finger raised.
Side three-quarter view facing right.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Landscape image, the chair about 700 pixels tall.
```

**Aram Bezik, cooper (Wyrmreach)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_aram.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is an ordinary working man from a rugged volcanic country of terraced hills, on his first journey
abroad. An invented fantasy country. He is a big, soft-hearted man of forty with olive skin, a thick
black curly beard and worried brown eyes. A rust-red woollen tunic with a black and gold woven border,
baggy dark trousers, a wide sash with a cooper's mallet and drawknife tucked into it, sturdy boots, a
round red felt cap. A new wooden bucket he has made himself in one hand, his other hand scratching the
back of his neck as he looks about for whoever is in charge.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Benedetta Swale, of the Mutual Underwriters (the Free Ports)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_benedetta.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is an insurance investigator from a sunny free port on a warm sea. An invented fantasy harbour of
about 1700: no modern clothes, no skulls, no eyepatch. She is a compact, sharp-eyed woman of
forty-five with brown skin, short black hair with one white streak, and an unconvinced expression. A
crisp cream linen coat with ink on one cuff, a dark red sash, a broad straw hat hanging down her back
by its cord, flat canvas shoes. A magnifying glass on a ribbon round her neck, a thick damp-stained
ledger open on her forearm, and a pencil pointing out at the viewer.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Goody Hesba Tuffet (the Westmarch)** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` (for the style) · Save as `sprites/folk/source/tr_hesba.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached full-body figures: three-quarter view facing right, feet flat at the bottom of the image.
This is a countrywoman from the wettest and most old-fashioned country in the world, abroad for the
first time. An invented fantasy country: no tartan, no kilts, no rags. She is a short, square,
weatherbeaten woman of sixty with bright blue eyes and a gap-toothed look of complete astonishment,
her head tipped back to stare at something high above her. A thick greased brown wool dress with
wooden toggles, a shingled bark cape, bare knees, stout boots that don't match, and an enormously wide
flat hat of layered bark with a small wooden gutter and a spout at the back. A basket of moss on one
arm; with her other hand she holds her hat on.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing
else in the picture, no text, no shadow on the ground. No pure bright green anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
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

The walkable Delve's stone and furniture (sheets 52 and 53) arrived and are in (prompts in the archive).

**The walkable Moriquende** (sheet 54, pieces `wdTree1`–`4`, `wdDen`, `wdWarren`, `wdFetish`, `wdTent`,
`wdTotem`, `wdThorns`; `js/wood_map.js` uses each as soon as it's cut) · today: Elfhome's Heart Tree for all four
ancient trees, boulders for the den and the warren, the Tuskholders' tent, totem and way-marker for the roving orcs
and the goblins, garden bushes for the thorn hedge · attach `sprites/ruins/tileset27_source.png` and
`tileset28_source.png` · save as `sprites/ruins/tileset54_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, an elven cottage about 220 × 265 px). An ancient elven forest
and the wild things that live in it. Loose separate pieces on a flat #101217 background, 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text, no people, no shadows touching other
pieces. The pieces:
four ancient trees, each about 520 × 520 px, each a living tree with no doors, windows, stairs or
lanterns, its whole root spread showing at the foot: (1) an enormously old, broad oak with a hollow,
folded trunk and mossy limbs propped on the ground; (2) a silver-barked yew, narrow and twisted, with
very dark needles and pale berries, a ring of white pebbles round its roots; (3) a weeping ash whose
long branches hang right to the ground like a curtain, dripping, with a small pool at its foot; (4) a
tall smooth-trunked beech whose pale leaves each hold a faint silver-blue glow;
a den of the wolf-folk, about 360 × 240 px: a low dark cave mouth under a rock shelf, a hide hung
over half of it, deer bones stacked very neatly to one side, a flat worn stone in front;
a goblin warren, about 360 × 220 px: a muddy mound of earth and stones with five or six small round
holes in it, crooked twig props, scraps of stolen cloth, a cooking pot;
a goblin fetish, about 90 × 150 px: a crooked stick with bones, feathers and a bent spoon tied to it;
a roving orc band's tent, about 300 × 230 px: patched travelling hides over bent poles, a cold fire
and a rack of drying meat beside it, plain and shabby, no banners;
a roving orc band's war-totem, about 130 × 230 px: a rough pole of skulls, horns and torn red cloth,
a hide drum at its foot;
a section of living thorn hedge, about 170 × 130 px, dense dark brambles with long pale thorns and a
few small white flowers, both ends ragged so sections can overlap in a row, in three variations.

**The Brazen Dominion's kit (sheets 55, 56 and 117)** · for Brassmouth and then the country's other towns
(`docs/dominion-design.md`). Nothing uses them yet. **Attach** `sprites/ruins/tileset33_source.png` and
`tileset34_source.png` (Gilden's civic buildings and houses) for style and scale. Sheet 117 is the one to make first: once
it's right, attach it too when making the other two, so all three match.

**Sheet 117, Brassmouth's landmarks** · Save as `sprites/ruins/tileset117_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the
attached sheets. A strict garrison country in the manner of old Prussia: dark brown-black brick on grey stone,
plain and exact, small windows in even rows, steep metal roofs, long red banners with two crossed brass
hammers. Well kept, wet from drizzle, nothing ruined, no snow. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
a dockside tavern, front view: old timber and dark brick, warm lit windows, a hanging sign that is one
big brass coin, barrels by the door; a long low customs shed in dark brick with a wide barred doorway, a
brass roof gone green and a small clock; a recruiting hall with polished brass double doors, two red
banners and a drum on the step; a small severe government building with a polished brass roof, a stone
balcony and a pair of crossed brass hammers over the door; a tall square bell tower with a great bronze
bell showing in its open top; a town gate, two square brick towers with an arch between and a
black-and-red striped barrier pole.
```

**Sheet 55, the Dominion's houses** · Save as `sprites/ruins/tileset55_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the
attached sheets. A strict garrison country in the manner of old Prussia: dark brown-black brick on grey stone,
plain and exact, small windows in even rows, steep metal roofs, long red banners with two crossed brass
hammers. Well kept, wet from drizzle, nothing ruined, no snow. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
four different terraced town houses, front view, three storeys, narrow, dark brick with a plain door at
the street, one with a polished brass roof and three with brass roofs gone green; the same kind of house seen
from behind, two versions, with a back door and a washing line hook; the same kind of house seen from the
side, two versions, a plain gable wall with one small window; a long two-storey barracks, front view; a
small shop with an empty window; three older, crooked fishermen's cottages, front view, in faded blue,
ochre and red plaster with tiled roofs, clearly from a happier time; one of those cottages from behind.
```

**Sheet 56, streets and harbour** · Save as `sprites/ruins/tileset56_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the
attached sheets. A strict garrison country in the manner of old Prussia: dark brown-black brick on grey stone,
plain and exact, small windows in even rows, steep metal roofs, long red banners with two crossed brass
hammers. Well kept, wet from drizzle, nothing ruined, no snow. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
a sentry box in black and red stripes; a striped barrier pole, lowered; a tall red banner on a pole
with crossed brass hammers; an iron street lamp, lit; a bronze statue of an old emperor on horseback on a
granite plinth; a notice board covered in blank posters and drawn faces; a drill dummy on a post; a rack of
pikes; a cannon on a wheeled carriage; a stack of iron cannonballs; a hand-cart of coal; a stack of steel
ingots; a covered army wagon; a market stall, nearly bare, with a few turnips; a park bench; a clipped
square hedge; an iron fence section and an iron gate; a big wooden warship hull half built on a
slipway with scaffolding, about 600 px long; a stack of ship's timber; an iron harbour crane; a mooring
bollard; crates marked with crossed hammers; a rack of brown fishing nets; an upturned small blue fishing boat.
```

### Stillmark, and the borders

**Every country has its own style of building and its own land, and a town near a border blends a little with the
neighbour** (the user's rule; `docs/mainland-design.md`). Sheets 57–59 are Stillmark's own kit, sheets 60 and 61 are border
sheets, each shared by a town on either side. Make 57 first: the later ones are drawn from it. Nothing uses them yet.

**Sheet 57, Stillmark's houses** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset34_source.png` · Save as `sprites/ruins/tileset57_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A quiet, clean, devout river country: grey-lilac fieldstone ground floors, white limewash and
black timber above, steep blue-grey slate roofs, leaded lattice windows with plain grey shutters, chapel
spires that are smooth cones like candle-snuffers, grey banners with a white snuffed candle. Neat and
mended, soft pale light, nothing ruined, no snow. No candle or lamp is lit. Loose separate pieces on a
flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
text or lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
five different town houses, front view, two and three storeys, each a different width, stone below and
limewashed timber above, a plain grey door at the street, one with an overhanging upper floor, one with
a stepped gable limewashed white; the same kind of house seen from behind, three versions, with a back
door, a water butt or a bean row; the same kind of house seen from the side, two versions, a limewashed
gable wall with one small shuttered window; a low country cottage with a slate roof and a goose pen,
front view; the same cottage from behind; a stone barn with wide doors.
```

**Sheet 58, Stillmark's landmarks (Halemouth)** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset34_source.png` · Save as `sprites/ruins/tileset58_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A quiet, clean, devout river country: grey-lilac fieldstone ground floors, white limewash and
black timber above, steep blue-grey slate roofs, leaded lattice windows with plain grey shutters, chapel
spires that are smooth cones like candle-snuffers, grey banners with a white snuffed candle. Neat and
mended, soft pale light, nothing ruined, no snow. No candle or lamp is lit. Loose separate pieces on a
flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
text or lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
a riverside inn, front view, wide and low with a long slate roof, a bench by the door and a hanging sign
that is a snuffed candle; a chapel, front view, grey stone with tall plain windows, a smooth tall cone-
shaped slate spire and a white snuffed candle carved over the door; a long, low customs shed with a wide
doorway and benches outside; a severe, very tidy grey stone house with every shutter closed, a silver-
inlaid black door and one window box of geraniums; a candle-maker's shop with hundreds of white candles
hanging in its open front; a town gate, two round stone towers with cone roofs and an arch between; a
small stone bridge gatehouse.
```

**Sheet 59, Stillmark's streets and country** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset34_source.png` · Save as `sprites/ruins/tileset59_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A quiet, clean, devout river country: grey-lilac fieldstone ground floors, white limewash and
black timber above, steep blue-grey slate roofs, leaded lattice windows with plain grey shutters, chapel
spires that are smooth cones like candle-snuffers, grey banners with a white snuffed candle. Neat and
mended, soft pale light, nothing ruined, no snow. No candle or lamp is lit. Loose separate pieces on a
flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
text or lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
a tall grey banner on a pole with a white snuffed candle; an iron street lamp, unlit, with a small cone
cap over it; a roadside standing stone carved with pale silver runes; a small wayside shrine holding a
dead candle; a heap of snapped wizards' staffs behind a low rail; a notice board with blank papers; a
stone well with a slate roof; a horse trough; a market stall with cheeses and apples under a grey
awning; a stall of unlit candles; a barrow of barley sacks; a covered prison cart with silver bars;
three white geese; a pollard willow; a second, leaning pollard willow; a clump of bulrushes; a wooden
footbridge section; a flat-bottomed river barge, seen from above and to one side; a stack of peat; a
length of low dry-stone wall and a gate in it; a beehive; a row of six dead candles on an iron stand;
the same iron stand with all six candles lit; a single window with grey shutters open and one lit candle
on the sill.
```

**Sheet 60, the fen border, for Wickmoor and Fenwick** · Attach `sprites/ruins/tileset57_source.png` and `sprites/ruins/tileset55_source.png` (once both exist) · Save as `sprites/ruins/tileset60_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Two countries meet in a fen, and the first attached sheet shows one's houses (white limewash,
black timber, grey-lilac stone, slate) and the second the other's (dark brown-black brick, small windows
in exact rows, steep brass roofs gone green). These are the houses of villages in between, built half in
each way, by people with cousins on both sides. Damp, misty, well kept but poor, nothing ruined. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text or lettering anywhere, no shadows touching other pieces. Landscape image,
1536 × 1024. The pieces:
two houses, front view, with a dark brick ground floor and a limewashed timber upper floor under a slate
roof; two houses, front view, of dark brick with the brick limewashed halfway up, one with a patched
roof of slate and green brass sheets; one of each kind from behind; one of each kind from the side; a
reed-thatched fen cottage on short stilts; a small stone toll house with a black-and-red striped barrier
pole on one side and a grey snuffed-candle banner on the other; an old boundary stone with a different
worn carving on each face; an eel smokehouse; a reed cutter's punt; a stack of cut reeds; a stack of
peat; eel traps; a length of timber causeway seen from above; a dead willow; a clump of tall reeds; a
post with a rope and a hand bell with its clapper tied up.
```

**Sheet 61, under the Greatspine, for Lakemere and Marchfield** · Attach `sprites/ruins/tileset57_source.png`, `sprites/ruins/tileset55_source.png` and `sprites/ruins/tileset41_source.png` (the first two once they exist) · Save as `sprites/ruins/tileset61_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Two lowland countries whose towns climb toward the same great snowy mountains. The first
attached sheet shows one country's houses (white limewash, black timber, slate), the second the other's
(dark brick, exact rows of small windows, brass roofs), the third the dwarves' mountain stonework. Near
the mountains both build in heavy grey granite with thick stone-slab roofs held down by boulders, deep
small windows and wide eaves. A dusting of snow on roofs and ledges, nothing ruined. Loose separate
pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no
dividers, no text or lettering anywhere, no shadows touching other pieces. Landscape image, 1536 × 1024.
The pieces:
two houses, front view, granite below and white limewash and black timber above, stone-slab roofs; the
same kind from behind and from the side; two severe granite houses, front view, with small windows in
exact rows and a stone-slab roof edged in green brass; the same kind from behind and from the side; a
granite chapel with a short cone spire; a granite barracks with snow shovelled into two exact heaps by
the door; an ancient carved stone doorway set in a boulder, much older than anything else, shut; a
quarry crane with a block of stone in its sling; a sledge of cut stone; a lake ferry with a square sail
furled; a boat shed; a stack of firewood under a stone lean-to; a snow-covered pine; a bare rowan with
red berries; two groups of grey boulders with snow on them; a cairn with a pole on top; a mountain
milestone.
```

### The Tuskholds, and the border with the Dominion

Sheets 39 and 51 are used as they are; these add the towns. Make 62 first: the later ones are drawn from it. Sheet 66 also
needs the Dominion's sheet 55. Nothing uses them yet (`docs/tuskholds-design.md`).

**Sheet 62, the Tuskholds' houses** · Attach `sprites/ruins/tileset39_source.png` · Save as `sprites/ruins/tileset62_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A warm, lived-in country of settled orcs, farmers and smiths: long low houses of split logs on
grey fieldstone, thick turf roofs with grass and wild flowers, carved boars' heads, tusk-shaped posts,
iron bands, red spirals painted on the walls, red cloth. Cosy, muddy and well mended, nothing ruined, no
snow. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels,
no grid lines, no dividers, no text or lettering anywhere, no people, no shadows touching other pieces.
Landscape image, 1536 × 1024. The pieces:
five different town houses, front view, each a different width and one of them two storeys, with a lit
window and a door at the street, one old one covered all over in painted spirals, one with a goat on its
roof, one with a bread oven built into its wall; the same kind of house seen from behind, three
versions, mostly turf roof, with a wood pile, a vegetable patch or a pig trough; the same kind of house
seen from the side, two versions, a log gable wall with one small window; a long guest-house, front
view, twice as long as the others, with a row of small windows and benches outside; a barn with wide
open doors and hay; a small round grain store on stone feet.
```

**Sheet 63, Grukmoot's landmarks** · Attach `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset62_source.png` (the second once it exists) · Save as `sprites/ruins/tileset63_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A warm, lived-in country of settled orcs, farmers and smiths: long low houses of split logs on
grey fieldstone, thick turf roofs with grass and wild flowers, carved boars' heads, tusk-shaped posts,
iron bands, red spirals painted on the walls, red cloth. Cosy, muddy and well mended, nothing ruined, no
snow. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels,
no grid lines, no dividers, no text or lettering anywhere, no people, no shadows touching other pieces.
Landscape image, 1536 × 1024. The pieces:
a great forge hall, front view, log and fieldstone with three glowing open hearths under one long turf
roof and three stone chimneys; a round drum house, front view, with a high conical turf roof and a
doorway shaped like a spiral shell, frame drums hanging from its eaves; a tavern, front view, with an
open front and a boar-shaped sign; a bakery with loaves cooling on its sill; seven tall standing stones,
separate pieces, each about as tall as a door and each different: one carved with furrows, one painted
with red stripes, one of pale blue-grey stone with ice patterns, one yellow with a herd carved round it,
one white as salt, one dark with a violet eye painted on it, and one quite blank; a low round stone dais
with a spiral cut in it, seen from above; a tall ancestor post of carved boars; a great iron
fire-basket, lit; a flight of steep log steps cut into a grass bank, seen from the front.
```

**Sheet 64, the Tuskholds' streets and steppe** · Attach `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset62_source.png` (the second once it exists) · Save as `sprites/ruins/tileset64_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A warm, lived-in country of settled orcs, farmers and smiths: long low houses of split logs on
grey fieldstone, thick turf roofs with grass and wild flowers, carved boars' heads, tusk-shaped posts,
iron bands, red spirals painted on the walls, red cloth. Cosy, muddy and well mended, nothing ruined, no
snow. Outside the towns lies a dry golden steppe. Loose separate pieces on a flat #101217 background, at
least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere,
no people, no shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
four square seamless ground tiles, each about 120 px: golden dry steppe grass, the same grass with small
flowers and bare earth, a trodden earth street with straw, a street of half-buried split logs; a wattle
fence, a length of it and an open gate; a market stall of vegetables under a red awning; a stall of
sausages and hams; a stall of plain steel tools and blades; a pig pen of hurdles with four pigs; a cart
of turnips; a two-wheeled ox-cart loaded with wrapped steel; a saddled riding boar standing patiently, a
big shaggy one with a sheepskin saddle; a row of cabbages; a bean row on poles; a beehive in a log; a
washing line of red and tan cloth; a well with a boar's-head spout; a grassy burial mound with a small
stone door; two tall grey ancestor-stones with worn spirals; a lone thorn tree; a clump of tall golden
grass; a small spiral of knee-high memorial stones laid on the ground, seen from above.
```

**Sheet 65, the other tribes' towns** · Attach `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset62_source.png` (the second once it exists) · Save as `sprites/ruins/tileset65_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Five more tribes of the same orc country, each with its own way of building, all sharing the
same logs, tusks and painted spirals. Loose separate pieces on a flat #101217 background, at least 16 px
gaps between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no people, no
shadows touching other pieces. Landscape image, 1536 × 1024. The pieces:
for the northern ice-fishers (teal and grey): a house roofed with an upturned tarred boat, front view
and side view, a fish-smoking shed, and an ice-boat with runners; for the steppe drovers (mustard
yellow): a large round felt tent with a wooden door, a smaller tent on a wheeled cart, and a rail with
saddles; for the keepers of the dead (white and dark red): a house of white salt blocks with a cream
awning, front view and side view, a low salt-block cellar entrance with a lit lantern, a heap of salt
with a wooden rake, and a reed boat; for the lamp-keepers of the eastern cliffs (purple, magenta and
burnt orange): a tall narrow log house with a lamp-room on its roof, front view, and two very tall
carved lamp-poles with violet flames; for the red warrior tribe: a red clay house with a thatched roof
and a skull over the door, front view and side view, and a weapon market stall with a wagers slate.
```

**Sheet 66, the border with the Dominion, for Steppegate and Ironford** · Attach `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset55_source.png` (the second once it exists) · Save as `sprites/ruins/tileset66_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Two countries that have fought over the same river for a hundred years, each building with what
the other left behind. The first attached sheet shows one's houses (split logs, fieldstone, turf roofs,
red spirals), the second the other's (dark brown-black brick, small windows in exact rows, steep brass
roofs gone green). Trodden, patched and stubborn, nothing burning, dry yellowish ground. Loose separate
pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no
dividers, no text or lettering anywhere, no people, no shadows touching other pieces. Landscape image,
1536 × 1024. The pieces:
two log and fieldstone houses, front view, with whole walls patched in dark brick and a sheet of green
brass let into the turf roof; one of these from behind and one from the side; two severe dark brick
houses, front view, with log lean-tos and hide awnings added on, one with its brass roof mended with
turf; one of these from behind and one from the side; a length of tall log palisade on a dark brick
footing; a squat fort gate with one log tower and one brick tower, its doors open; a market stall under
a stretched hide with swords laid out in exact rows; a pig trough made from a folded brass roof sheet; a
heap of broken grey brick with a pig asleep on it; a line of old sharpened stakes with washing hung on
them; an iron-railed footbridge end with a spiral painted on it; a boundary post with a brass plate on
one face and a red spiral on the other; a bare poplar; a thorn bush; a clump of dry yellow grass.
```

### The Gravemarches

Make 67 first: the others are drawn from it. The border sheet for Greyford (Gimbaldry) is 93, under Gimbaldry;
the Duskmoor road's (Velumbra) is sheet 81. Nothing uses these yet (`docs/gravemarches-design.md`).

**Sheet 67, the Gravemarches' houses** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset34_source.png` · Save as `sprites/ruins/tileset67_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A cold, silent gothic country ruled by necromancers: tall, thin houses of black stone with steep
dark lead roofs, narrow pointed windows and iron spikes along the ridges, some of it standing on much
older, smooth, bone-white stone. Everything in good repair, nothing ruined, no snow. Grey daylight, a
few dim yellow windows high up. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no shadows
touching other pieces, no people. Landscape image, 1536 × 1024. The pieces:
five different town houses, front view, three and four storeys, each very narrow and a different width,
the ground-floor windows bricked up, an iron-bound door with a small slot in it, one with a pointed
turret, one leaning slightly on its neighbour; the same kind of house seen from behind, three versions,
each with a tiny walled garden of bright flowers and cabbages; the same kind of house seen from the
side, two versions, a blank black gable with one small high window; a low black-stone farm cottage with
a turf bank against it, front view; the same cottage from behind; a long, windowless stone barn with
wide doors, where the dead are kept.
```

**Sheet 68, Barrowcourt's landmarks** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset67_source.png` (once it exists) · Save as `sprites/ruins/tileset68_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A cold, silent gothic country ruled by necromancers: tall, thin houses of black stone with steep
dark lead roofs, narrow pointed windows and iron spikes along the ridges, some of it standing on much
older, smooth, bone-white stone. Everything in good repair, nothing ruined, no snow. Grey daylight, a
few dim yellow windows high up. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no shadows
touching other pieces, no people. Landscape image, 1536 × 1024. The pieces:
a huge gothic mansion of black spires standing on three wide steps of old bone-white stone, front view,
about 620 px wide; a smaller, perfectly kept black mansion with dark red banners edged in gold and a
polished door, front view; a tall slender bell tower with an open top and a big bronze bell; a second
bell tower of a different shape with a silver bell; a bellfounder's workshop with an open front, a
furnace and bells of every size hanging inside; a quiet inn, front view, with a hanging sign shaped like
a sleeping lamb; a white-washed house with a white door and a warm lit window; a town gate of two black
towers with an iron portcullis; a heavy iron door in a black stone arch, wrapped in chains, with steps
going down behind it.
```

**Sheet 69, the Gravemarches' streets, fields and Tansy Cross** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset67_source.png` (once it exists) · Save as `sprites/ruins/tileset69_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A cold, silent gothic country ruled by necromancers: tall, thin houses of black stone with steep
dark lead roofs, narrow pointed windows and iron spikes along the ridges, some of it standing on much
older, smooth, bone-white stone. Everything in good repair, nothing ruined, no snow. Grey daylight, a
few dim yellow windows high up. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no shadows
touching other pieces, no people. Landscape image, 1536 × 1024. The pieces:
an iron street lamp with a small pale green flame; four tall banners on poles, one dark red and gold,
one ragged purple, one sea-green and silver, one ivory and black; a stone tithe box with an iron slot; a
black covered cart for carrying the dead, with a lantern; a length of spiked iron railing and an iron
gate; a tidy row of small gravestones; a stone tomb like a little house; a fresh, hidden grave with
yellow flowers on it; a leafless black tree; a second, bent, leafless black tree with crows; a clump of
dead reeds in a grey puddle; three strips of ploughed grey field with thin pale crops, seen from above,
each a different length; a wooden plough; a scarecrow made of bones; a stone well; a market stall,
nearly bare, with turnips and black bread; a stack of plain coffins; a small cheerful village cottage
with a thatched roof, faded paint and a door standing open, front view; a second such cottage; a washing
line with old, faded, tattered clothes on it; a village signpost with blank boards; a small village
cross of stone with yellow flowers laid at its foot.
```

**Sheet 70, inside the Pale Steps (the dungeon)** · Attach `sprites/ruins/tileset24_source.png` and `sprites/ruins/tileset13_source.png` · Save as `sprites/ruins/tileset70_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. The inside of an immensely old stepped temple of smooth, worn, bone-white stone, taken over by
necromancers: carved bands of circles and crescent moons, black iron added later, small pale green
lamps. An old-fashioned dungeon. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no shadows
touching other pieces, no people. Landscape image, 1536 × 1024. The pieces:
eight square floor tiles, seamless, each about 100 px: four of pale worn flagstones, two cracked, one
with a carved circle, one with shallow dark water; six back-wall pieces about 200 px wide and 200 px
tall, seen from the front: plain blocks, blocks with a carved frieze, a niche with a pale skull, a wall
with a green lamp, a wall with a drain and trickling water, and a wall with a very faint outline of a
hidden door; a side-wall strip; a stone doorway, open; the same doorway shut with an iron door with a
blue lock; the same with a red lock; a portcullis; a wide stone stair going up; a floor pressure plate,
raised; the same plate, pressed down; a wall lever, up; the same lever, down; an open pit, square, very
dark; a rope ladder hanging down; an iron-bound chest, shut; the same chest, open, with gold; a stone
sarcophagus, shut; the same sarcophagus with its lid pushed aside; a rack of grey hooded robes; a table
with ledgers, ink and a half-eaten supper; a tall stone obelisk with a glowing green ring round it; the
same obelisk broken, dark; a brass key; a silver key; a pile of old bones; a great bronze bell in a
black iron frame, about 260 px tall; a round floor carving of the moon's phases, seen from above, about
400 px across.
```

**Sheet 71, the Pale Steps outside, Mournmouth and Bleakhaven** · Attach `sprites/ruins/tileset40_source.png` and `sprites/ruins/tileset67_source.png` (once it exists) · Save as `sprites/ruins/tileset71_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A cold, silent gothic country ruled by necromancers: tall, thin houses of black stone with steep
dark lead roofs, narrow pointed windows and iron spikes along the ridges, some of it standing on much
older, smooth, bone-white stone. Everything in good repair, nothing ruined, no snow. Grey daylight, a
few dim yellow windows high up. This sheet is for the temple in the fields and for two ports: one wet,
northern and salt-stained, one facing a hot southern shore. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces, no people. Landscape image, 1536 × 1024. The
pieces:
a huge stepped ziggurat of worn bone-white stone, five steps high, with a long stair up the front and a
small open black iron frame with bells at the very top, front view, about 640 px wide; a round drain
mouth in a low white stone wall with a broken iron grate; a white standing stone carved with crescent
moons; a tall, narrow black harbour house with green weed and a tide line up to its first-floor windows,
front view; a loud sailors' tavern with every window brightly lit, front view; a black ship with furled
grey sails and no crew, seen from above and to one side, about 420 px long; an iron harbour lamp with a
green flame; a stack of wet crates and barrels; a coil of weed-hung rope and an anchor; a flat-roofed
house of sandy stone with black gothic windows, front view; a second flat-roofed house with a roof
awning; an embalmer's shop with white porcelain masks hanging in its open front; a row of four painted,
gilded coffins standing upright; a ferry landing stage of pale stone.
```

### The Lumen Hierarchy

Make 72 first: the others are drawn from it. The border sheet for Saltmere (the Inner Sea) is 87, under the Concord,
and Vesper's (Velumbra) is sheet 81; Underfell's granite houses are on 76. Nothing uses these yet (`docs/lumen-design.md`).

**Sheet 72, the Hierarchy's houses** · Attach `sprites/ruins/tileset34_source.png` and `sprites/ruins/tileset48_source.png` · Save as `sprites/ruins/tileset72_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A bright, high, sunlit country whose religion is magic: thick whitewashed walls that lean inward
as they rise, flat roofs with a band of deep red under the eaves, black-framed windows wider at the
bottom, gilded roofs and silver eight-pointed stars on the great houses, strings of small flags in
twelve bright colours. Warm, well kept and cheerful, nothing ruined. An invented faith: no real
religion's symbols, statues or writing. Clear warm daylight. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces, no people. Landscape image, 1536 × 1024. The
pieces:
five different town houses, front view, two and three storeys, each a different width, with a painted
wooden door, pleated cloth awnings over the windows and firewood stacked along the flat roof, one with a
wooden balcony, one with marigolds in pots; the same kind of house seen from behind, three versions; the
same kind of house seen from the side, two versions, with small windows; a small low farmhouse with a
yard wall, front view; the same farmhouse from behind; a tall white pilgrims' rest-house with a long
bench and a boot rack by its open door; a round white granary.
```

**Sheet 73, Lumen's landmarks** · Attach `sprites/ruins/tileset34_source.png` and `sprites/ruins/tileset72_source.png` (once it exists) · Save as `sprites/ruins/tileset73_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A bright, high, sunlit country whose religion is magic: thick whitewashed walls that lean inward
as they rise, flat roofs with a band of deep red under the eaves, black-framed windows wider at the
bottom, gilded roofs and silver eight-pointed stars on the great houses, strings of small flags in
twelve bright colours. Warm, well kept and cheerful, nothing ruined. An invented faith: no real
religion's symbols, statues or writing. Clear warm daylight. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces, no people. Landscape image, 1536 × 1024. The
pieces:
a great white temple of four inward-stepping storeys with a gilded curving roof and a large silver
eight-pointed star on top, front view, about 640 px wide; a knights' hall of white stone with a tall
arched door, blue banners each with one gold eight-pointed star, front view; a library with rows of
narrow windows and a gilded porch, front view; a windowless round white tower with warm lamplight
glowing out of its open door and from slits all the way up; an inn, front view, with a hanging sign
shaped like a kettle with steam; an infirmary with wide doors and white curtains; a city gate of two
leaning white towers with a deep red upper band and a bridge of coloured flags between them; a wide
flight of white steps with a narrow stream running down the middle, in three pieces that join: bottom,
middle, top; a paved court with low walls and tiers of benches on three sides, seen from above.
```

**Sheet 74, the Hierarchy's streets, wheels and land** · Attach `sprites/ruins/tileset34_source.png` and `sprites/ruins/tileset72_source.png` (once it exists) · Save as `sprites/ruins/tileset74_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A bright, high, sunlit country whose religion is magic: thick whitewashed walls that lean inward
as they rise, flat roofs with a band of deep red under the eaves, black-framed windows wider at the
bottom, gilded roofs and silver eight-pointed stars on the great houses, strings of small flags in
twelve bright colours. Warm, well kept and cheerful, nothing ruined. An invented faith: no real
religion's symbols, statues or writing. Clear warm daylight. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering except the simple shapes named below, no shadows touching other pieces, no people. Landscape
image, 1536 × 1024. The pieces:
a row of four bronze drums the size of a child, upright on spindles in a painted wooden frame, each
embossed with one simple shape (a zigzag, a triangle, a crescent, a ring with a cross in it); a single
such drum turned by a small water-wheel in a stream; a single such drum with wind vanes on top; a long
string of small plain flags in twelve different colours hung between two poles, front view; the same
string running away up the picture; a short pole with one tall white banner; a cairn of white stones
with flags; a stone shelf holding twenty little brass lamps, lit; one tall brass lamp on a white stone
pedestal with a very bright, steady golden flame; a paper lantern on a wooden float; a market stall with
a striped awning, kettles and wooden cups; a market stall with barley cakes and butter; a market stall
with caps, cords and coloured flags; a well with a white kerb; a wheelwright's bench with a broken
bronze drum on it; two different shaggy long-horned brown cattle, one standing, one lying down; a stack
of barley sheaves; three patches of golden barley field seen from above, each a different size; a clump
of blue poppies; a low white field wall, straight, corner and end; a wind-bent juniper; a tall poplar
with golden leaves; a tawny boulder; six square seamless ground tiles, each about 100 px, seen from
above: short golden grass, bare tawny earth, pale flagstones, pale cobbles, white gravel path, barley
stubble.
```

**Sheet 75, indoors: the Lamp House, the Psalter House and the Font** · Attach `sprites/ruins/tileset11_source.png` and `sprites/ruins/tileset12_source.png` · Save as `sprites/ruins/tileset75_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A bright, high, sunlit country whose religion is magic: thick whitewashed walls that lean inward
as they rise, flat roofs with a band of deep red under the eaves, black-framed windows wider at the
bottom, gilded roofs and silver eight-pointed stars on the great houses, strings of small flags in
twelve bright colours. Warm, well kept and cheerful, nothing ruined. An invented faith: no real
religion's symbols, statues or writing. Warm lamplight indoors. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces, no people. Landscape image, 1536 × 1024. The
pieces:
four back-wall pieces about 200 px wide and 200 px tall, seen from the front: whitewash with a deep red
band, the same with a black-framed window, the same with a painted frieze of clouds and stars, the same
with a deep niche; a side-wall strip; a doorway with a pleated red curtain; four square seamless floor
tiles about 100 px: dark polished boards, pale flagstone, a red woven rug, flagstone inlaid with a
silver eight-pointed star; two very tall shelves holding hundreds of tiny lit brass lamps, one with a
few of the lamps dark; a high single shelf with one large golden lamp; a worn wooden chair with a
blanket over it; a round spring in a stone floor, its water glowing soft blue-white from below, seen
from above, about 300 px across; a stone rim with cushions round it; a gilded casket about the size of a
small chest on carrying straps, shut; the same casket open, empty; a stand holding a huge suit of ivory-
white and gold plate armour with an eight-pointed star on the chest; a rack of tall staves with blue-
white crystals; bookshelves with long narrow books wrapped in coloured cloth; a low reading desk with a
cushion; a long low table with cups and a copper kettle; an iron stove; a pilgrim's bed with a striped
blanket; a sickbed with white curtains; a row of felt boots; a tall brass horn on a stand; a hanging
bronze gong; a big drum in a painted frame.
```

**Sheet 76, the Hierarchy's other towns** · Attach `sprites/ruins/tileset34_source.png`, `sprites/ruins/tileset41_source.png` and `sprites/ruins/tileset72_source.png` (once it exists) · Save as `sprites/ruins/tileset76_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A bright, high, sunlit country whose religion is magic: thick whitewashed walls that lean inward
as they rise, flat roofs with a band of deep red under the eaves, black-framed windows wider at the
bottom, gilded roofs and silver eight-pointed stars on the great houses, strings of small flags in
twelve bright colours. Warm, well kept and cheerful, nothing ruined. An invented faith: no real
religion's symbols, statues or writing. Clear warm daylight. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text or
lettering anywhere, no shadows touching other pieces, no people. Landscape image, 1536 × 1024. The
pieces:
two mountain-foot houses with rough grey granite lower walls, white upper walls and stone-slab roofs
held down with boulders, front view; the same kind of house from behind; a heap of grey boulders with a
little snow; a tall white bell-and-kite tower, windmill vanes on its sides, kites flying from its roof;
two small white houses on wooden stilts with ladders and a mooring post, front view; the same kind of
house from behind; a wooden boardwalk, straight, corner and end, seen from above; a flat reed boat; a
clump of tall golden reeds; a kite on a long string; a very big white lighthouse with a deep red band
and a huge golden lamp behind glass at the top, front view, about 480 px tall; a small beached fishing
boat painted with a star; fish drying on a rack; three square shallow salt pools with white rims
reflecting the sky, seen from above, each a different size; a heap of white salt with a wooden rake; a
ferry raft on a rope; a knights' white tent with a gold eight-pointed star; a second, smaller tent; a
rack of tall staves; a campfire with a kettle.
```

### Velumbra

Make 77 and 78 first: the others are drawn from them. 81 is the border sheet both Duskmoor (with the Gravemarches) and Vesper (with the
Hierarchy) were waiting for. Nothing uses these yet (`docs/velumbra-design.md`).

**Sheet 77, the wood and its towers** · Attach `sprites/ruins/tileset27_source.png` and `sprites/ruins/tileset28_source.png` · Save as `sprites/ruins/tileset77_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A vast black forest where it is always evening: huge black trunks, wet dark leaves, pale
birches, blue-green glowing fungus, a dull rose light from one side. The few buildings are round towers
of pale birch bark banded with iron, no door on the ground floor, a ladder instead, and a big shuttered
lamp on the roof. Loose separate pieces on a flat #101217 background, at least 16 px gaps between
pieces, no labels, no grid lines, no dividers, no text or lettering anywhere, no shadows touching other
pieces, no people, no spiders or webs. Dark pieces need a lighter rim so they stand out from the
background. Landscape image, 1536 × 1024. The pieces:
two round pale-bark towers with a raised door, a ladder let down and a shuttered lamp on the roof, front
view, one slim, one broad; the same broad tower with its ladder pulled up and its lamp shut; a much
taller tower-inn of the same make with three galleries, warm windows and the longest ladder, front view,
about 460 px tall; a piece of palisade of sharpened black trunks, straight, corner, and a gate; a tall
iron road lamp, lit; the same lamp out; a wooden notice board covered in small blank papers; three huge
black tree trunks with roots and their dark leaf canopy, each different; a clump of pale birch trees,
two versions; a fallen black trunk; shelf fungus glowing blue-green on a stump; a patch of white glowing
bell-flowers; a ring of small orange glowing mushrooms; a bush covered in grey dust; a trunk rubbed
smooth and pale at one height; a wide ring of clean pale bones; a lost hat on a stick; a painted wooden
door in its frame standing by itself, slightly open, light behind it; a small graveyard plot with hats
hung on posts; six square seamless ground tiles, each about 100 px, seen from above: black leaf litter,
dark moss, dark earth path, worn plank walk, root-tangled ground, pale-mushroom ground.
```

**Sheet 78, Umbral Hollow's hanging houses** · Attach `sprites/ruins/tileset27_source.png` and `sprites/ruins/tileset28_source.png` · Save as `sprites/ruins/tileset78_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. An underground city of elves hung in an enormous cavern, warm, bright and colourful in the dark:
houses hanging from above like lanterns, with ribs of pale root, walls of oiled silk in plum, teal and
rose lit from inside, little round windows of bubbled glass, rope bridges. Elegant and well kept. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text or lettering anywhere, no shadows touching other pieces, no people, no
spiders or webs. Dark pieces need a lighter rim so they stand out from the background. Landscape image,
1536 × 1024. The pieces:
six different hanging houses, front view, each like a tall silk lantern with a small round door, a
doorstep platform and thick pale roots going up out of the top of the picture piece: two plum, two teal,
two rose, of different heights and widths; the same kind of house seen from behind, three versions; the
same kind of house seen from the side, two versions; a double house joined by a silk-roofed bridge; a
shop with its silk front rolled up and shelves of glass jars inside; a shop hung with folded coloured
silks; a round platform of pale planks, seen from above; a rope bridge with pale planks, running across,
in three pieces that join: left end, middle, right end; the same bridge running up the picture, in three
pieces: bottom end, middle, top end; a silk ladder; a spiral stair of root; a railing of woven root,
straight, corner and end; a string of small coloured glass lamps.
```

**Sheet 79, Umbral Hollow's landmarks and street things** · Attach `sprites/ruins/tileset28_source.png` and `sprites/ruins/tileset78_source.png` (once it exists) · Save as `sprites/ruins/tileset79_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. An underground city of elves hung in an enormous cavern, warm, bright and colourful in the dark:
houses hanging from above like lanterns, with ribs of pale root, walls of oiled silk in plum, teal and
rose lit from inside, little round windows of bubbled glass, rope bridges. Elegant and well kept. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text or lettering anywhere, no shadows touching other pieces, no people, no
spiders or webs. Dark pieces need a lighter rim so they stand out from the background. Landscape image,
1536 × 1024. The pieces:
the ruler's great hanging hall, front view, midnight-blue silk with silver twig patterns and a wide lit
doorway, about 520 px wide; a giant water clock: a stone bowl the size of a pond with one falling drop,
a tall thin wheel and a glass bell, about 320 px wide; a stable for giant moths with high open arches
and straw, front view; a hanging inn of deep blue silk with a sign shaped like a drooping bell-flower; a
library of root shelves full of hanging knotted silk cords, front view; a plain grey silk hall with no
windows and a guard's lamp; the foot of an enormously long ladder with a porter's booth; a saddled
riding moth the size of a horse, wings folded, cream and brown; two sheep-sized grey fluffy moths; a
moth perch with a post bag; a market stall with glass jars, three of them glowing gold with daylight; a
market stall with plum-coloured fruit and mushrooms; a market stall with lamps and oil flasks; a rack of
silk drying in long strips; a round low table with floor cushions; a hammock in a root frame; a small
glass lamp on a stand with a blue flame; a loom; a bench of polished root; a pot of white glowing bell-
flowers; a long dinner table laid for twenty, seen from the front.
```

**Sheet 80, the land below, Glasswater and Overmorrow** · Attach `sprites/ruins/tileset28_source.png` and `sprites/ruins/tileset53_source.png` · Save as `sprites/ruins/tileset80_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. An underground city of elves hung in an enormous cavern, warm, bright and colourful in the dark:
houses hanging from above like lanterns, with ribs of pale root, walls of oiled silk in plum, teal and
rose lit from inside, little round windows of bubbled glass, rope bridges. Elegant and well kept. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text or lettering anywhere, no shadows touching other pieces, no people, no
spiders or webs. Dark pieces need a lighter rim so they stand out from the background. Landscape image,
1536 × 1024. The pieces:
two tall pale stone pillars that join floor to roof; a group of short stalagmites; a cavern wall of
violet-grey rock, front view, in three pieces that join: left, middle, right; the vast cut-off end of
one enormous pale root coming out of a rock face; stepped farm terraces of blue-lit mushrooms, straight
and corner; a cluster of man-high blue mushrooms; a crystal seam; four square seamless ground tiles,
each about 100 px, seen from above: smooth violet-grey rock, pale planking, black still water with a
faint reflection, dark moss; the edge of a bottomless drop, straight, inner corner and outer corner,
seen from above; two silk-roofed houseboats, front view; a slim black rowing boat with a lamp; a glass-
blower's furnace house with a bright orange mouth, front view; a rack of blown glass lamps and jars; a
jetty of pale planks, straight and end; then pieces of a dead, lost city of the same people, silk rotted
to grey rags and lamps out: two ruined hanging houses fallen on the ground, a tall double door of black
bark barred and nailed shut from this side, a broken bridge end, a bricked archway, a toppled glass
bell, a stone plate set in the floor, a lever, a bear-sized hole through a wall with moss round it.
```

**Sheet 81, Velumbra's borders: Duskmoor and Vesper** · Attach `sprites/ruins/tileset67_source.png`, `sprites/ruins/tileset72_source.png` and `sprites/ruins/tileset77_source.png` (whichever exist) · Save as `sprites/ruins/tileset81_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Two towns at the edges of a vast black forest where it is always evening. The first half of the
pieces mix the forest's round pale-bark towers with a grim country's tall, thin black-stone houses, lead
roofs and iron spikes. The second half mix the forest's edge and coloured elf silks with a cheerful
country's leaning whitewashed walls, deep red band and flat roofs. Loose separate pieces on a flat
#101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text
or lettering anywhere, no shadows touching other pieces, no people, no spiders or webs. Dark pieces need
a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
first town: three houses with a black-stone spiked ground floor and a round pale-bark upper storey with
an outside ladder, front view, each different; the same kind of house from behind, two versions; one
from the side; a black-stone gatehouse with a big shuttered lamp on top; a lamp-oil shop with barrels
and iron lanterns hung outside; a strip of grey ploughed field ending at black tree roots; an iron fence
with small lanterns. Second town: three leaning white houses with a deep red band and violet or teal
silk awnings, front view, each different; the same kind of house from behind, two versions; one from the
side; a night-market stall of white poles and plum silk lit by blue glass lamps; a night-market stall of
jars, one glowing gold; a night-market stall of silks; a bronze drum in a wooden frame with four small
moths asleep on it; a patch of barley, half golden in sunlight and half blue in dusk; a hedge with small
glowing flowers; a waystone with a lamp on it; two square seamless ground tiles, each about 100 px, seen
from above: pale cobbles in blue dusk light, short grass fading from gold to dark blue.
```

### The Concord

Make 82 first: the others are drawn from it. The country changes between visits but keeps its houses, so 85 is the only sheet the story adds. 87 is the border
sheet Saltmere (the Hierarchy's), Gulfridge, Easthaven and Stonefoot were waiting for. Nothing uses these yet (`docs/concord-design.md`).

**Sheet 82, the Concord's houses** · Attach `sprites/ruins/tileset34_source.png` and `sprites/ruins/tileset37_source.png` · Save as `sprites/ruins/tileset82_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A neat, bright, clever canal country run by wizard engineers: tall narrow houses of shiny cream
glazed brick with bands of blue-and-white painted picture tiles, huge windows of many small panes, flat
roofs with a glass lantern on top, warm copper pipes climbing the fronts like ivy. Everything straight,
clean and well lit. No stepped gables, no half-timbering, no gears stuck on as decoration. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text, numbers or lettering anywhere, no shadows touching other pieces, no people,
no golems. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
six different houses, front view, two to four storeys, each with a door at street level: two narrow, two
medium, one double-fronted, one corner house, with different blue-and-white tile bands and pipe runs and
front doors in slate blue, mustard and dark red; the same kind of house seen from behind, four versions,
with drainpipes and washing lines; the same kind of house seen from the side, three versions; a small
shop with a wide window and a slate-blue awning; a baker's; a coffee-house with a glass front; an inn
with four floors of exactly identical windows; a low brick workshop with a big glass roof; a garden wall
of cream brick with a tiled top, straight, corner and gateway; a tile stove-bench; an enamelled blank
house plate; a glass roof-lantern.
```

**Sheet 83, Brassgate's landmarks and street things** · Attach `sprites/ruins/tileset33_source.png` and `sprites/ruins/tileset82_source.png` (once it exists) · Save as `sprites/ruins/tileset83_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A neat, bright, clever canal country run by wizard engineers: tall narrow houses of shiny cream
glazed brick with bands of blue-and-white painted picture tiles, huge windows of many small panes, flat
roofs with a glass lantern on top, warm copper pipes climbing the fronts like ivy. Everything straight,
clean and well lit. No stepped gables, no half-timbering, no gears stuck on as decoration. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text, numbers or lettering anywhere, no shadows touching other pieces, no people,
no golems. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
the ruling board's hall, front view, very grand and symmetrical, cream and blue tile with a copper dome,
wide steps and a long blank carved stone band over the great double door, about 520 px wide; a vast
glasshouse workshop, front view, lit from inside, with a tall copper chimney, about 480 px wide; a lamp
hall like a small cathedral with one enormous glass jar of violet lightning in its middle; an exchange
hall with a row of tall arched windows and glowing crystals behind them; an office building with a very
long counter window; a dwarf engineers' hall of granite and bronze with one tiled wall; a lightning lamp
on a tall iron post, a glass globe with a tiny violet bolt, lit; the same unlit; a double lightning
lamp; a brass ticket machine on a post; a newspaper stand; a bench; a round iron table and two chairs; a
clipped willow in a tile tub; a tiled drinking fountain; a row of thick copper pipes along the ground,
straight, corner, tee and valve wheel; a statue of a proud man holding a plan; a stack of glazed tiles;
crates of blue-glowing crystals; a queue rope on brass posts, straight and corner.
```

**Sheet 84, canals, mills and the polder** · Attach `sprites/ruins/tileset31_source.png` and `sprites/ruins/tileset82_source.png` (once it exists) · Save as `sprites/ruins/tileset84_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A neat, bright, clever canal country run by wizard engineers: tall narrow houses of shiny cream
glazed brick with bands of blue-and-white painted picture tiles, huge windows of many small panes, flat
roofs with a glass lantern on top, warm copper pipes climbing the fronts like ivy. Everything straight,
clean and well lit. No stepped gables, no half-timbering, no gears stuck on as decoration. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text, numbers or lettering anywhere, no shadows touching other pieces, no people,
no golems. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
a canal that climbs a hill: water flowing upward in smooth wide glassy blue steps between brick walls,
seen from in front, in pieces that join: foot, middle step, top, each about 300 px wide; brick canal
bank tiles about 100 px seen from above: straight, inner corner, outer corner, steps down to the water;
a flat brick bridge crossing left to right, seen from above; the same bridge running up the picture; an
iron lifting bridge, down; the same, up; a long painted barge with a cabin, seen from the side; the same
barge seen from the front; a mooring post; a pair of heavy wooden lock gates, shut; the same, open; a
lock-keeper's small tiled cottage, front view; a tall cream-brick windmill with glowing blue marks along
its four sails, front view; a smaller one, side view; a brick sluice with a wheel; a row of cropped
willow trees; a clump of reeds; a square plot of cabbages; a square plot of wheat; a square plot of
tulips; two rows of grape vines on wires; a grassy dike with a path on top, straight and corner; a
milestone, blank; a duck house on a post; three ducks; five square seamless ground tiles, each about 100
px, seen from above: cream paving brick laid herringbone, blue-grey cobble, short wet grass, dark
ploughed soil, pale gravel path.
```

**Sheet 85, the golem years** · Attach `sprites/ruins/tileset82_source.png` (once it exists) and `sprites/concord/source/co_golem.png` (once it exists) · Save as `sprites/ruins/tileset85_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A neat, bright, clever canal country run by wizard engineers: tall narrow houses of shiny cream
glazed brick with bands of blue-and-white painted picture tiles, huge windows of many small panes, flat
roofs with a glass lantern on top, warm copper pipes climbing the fronts like ivy. Everything straight,
clean and well lit. No stepped gables, no half-timbering, no gears stuck on as decoration. Loose
separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid
lines, no dividers, no text, numbers or lettering anywhere, no shadows touching other pieces, no people,
no golems. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
things added to the streets when tiled golems do all the work, then when they rule. First: a golem's
stand, a round tiled base with a copper hood where one would rest, empty; the same with a row of four; a
street rack of brooms, trays and umbrellas; a big shop window displaying three unlit golem bodies like
china in a cabinet; an open wooden crate packed with straw and one tiled arm showing; a stack of closed
crates; a cold iron-fenced yard gate; a long wall of cream brick covered in rows and rows of tiny soot
scribbles, not real letters; a shelf of blank paper labels on strings; a barrow with a slumped tiled
body in it, lamp out. Then: a broken canal wall with water pouring through; the same place mended with a
patch of brand new bright blue tiles; a long meeting table with mixed chairs, half ordinary, half wide
tiled stools; a brass bell on a stand; a flower bed planted in a broken tiled bathtub; a garden gate
with climbing roses on an old iron fence; a tiled mosaic of a duck; a line of washing with both coats
and aprons; a houseboat, cream and blue, slightly shabby, with a flag, a washing line and one armchair
on its roof, seen from the side, about 420 px wide.
```

**Sheet 86, the workshop and the boardroom, inside** · Attach `sprites/ruins/tileset10_source.png`, `sprites/ruins/tileset11_source.png` and `sprites/ruins/tileset82_source.png` (once it exists) · Save as `sprites/ruins/tileset86_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a neat, bright, clever canal country run by wizard engineers: cream glazed walls with
a band of blue-and-white picture tiles, warm copper pipes, big windows of many small panes, polished
wooden floors. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces,
no labels, no grid lines, no dividers, no text, numbers or lettering anywhere, no shadows touching other
pieces, no people, no golems. Dark pieces need a lighter rim so they stand out from the background.
Landscape image, 1536 × 1024. The pieces:
a back wall in pieces that join, each about 200 px wide: plain, with a big window, with copper pipes and
dials, with a tile stove built in, with a door; a low front wall piece; a side wall piece; three square
seamless floor tiles, each about 100 px: polished boards, blue-and-white checked tile, oil-stained
brick; a workbench with a half-built tiled golem arm; a workbench of brushes and pots of blue glaze; a
kiln with an orange mouth; a hoist holding an empty tiled golem body; a glass case with one glowing
crystal on a cushion; a drawing-board with a large plan; a wall rack of square cards marked with simple
blank symbols; a mountain of crumpled paper; a cold cup of tea on a stack of books; a very long polished
boardroom table; a tall carved chair; a plain chair; a wide low tiled stool; a grandfather clock; a
filing cabinet with one drawer overflowing; a portrait in a gold frame of four blurred people round a
small tiled golem; a narrow iron bed exactly made; a writing desk; a copper bath; a hat-stand.
```

**Sheet 87, the Concord's borders: the Inner Sea and Stonefoot** · Attach `sprites/ruins/tileset41_source.png`, `sprites/ruins/tileset72_source.png` and `sprites/ruins/tileset82_source.png` (once it exists) (whichever exist) · Save as `sprites/ruins/tileset87_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Border towns of a neat canal country of cream glazed brick, blue-and-white picture tiles, big
many-paned windows and warm copper pipes. The first part mixes that with a warm southern sea coast:
painted plaster in faded apricot, white and sea-blue, awnings, terracotta. The second part mixes it with
a mountain dwarf country of grey granite slabs, carved stone doorways and snow. Loose separate pieces on
a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
text, numbers or lettering anywhere, no shadows touching other pieces, no people, no golems. Dark pieces
need a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
seaside: three houses with a cream-and-blue tiled ground floor and a painted plaster upper storey with
awnings and shutters, front view, each different; the same kind from behind, two versions; one from the
side; a harbour office with a copper roof; a small tiled lighthouse; a net-drying rack; a stall of fish
on blue tiles; an olive tree in a big tile pot; a stone quay edge, straight and corner, seen from above;
a small fishing boat with a rust-red sail; a stack of salt sacks; a leaning whitewashed house with a
deep red band and one copper pipe up its side, with an unlit lightning lamp by the door. Mountain foot:
three houses with a heavy granite ground floor, a carved stone doorway and a tiled upper storey, snow on
the roof edge, front view, each different; the same kind from behind, two versions; one from the side; a
customs post with a striped barrier pole; a terrace wall with grape vines and a dusting of snow,
straight and corner; a tall snow-marker pole; a rough granite boulder beside a neat brick kerb; a soup
kettle on a tripod with a ladle.
```

### Gimbaldry

Make 88 first: the others are drawn from it. **Doors matter most here:** gnome doors are about 60 px and the blue ones for tall visitors about
85 px, and every building's scale is set from them. 93 is the border sheet Greyford (the Gravemarches') was waiting for;
Rainford's waits for the Westmarch. Nothing uses these yet (`docs/gimbaldry-design.md`).

**Sheet 88, Gimbaldry's houses** · Attach `sprites/ruins/tileset4_source.png` and `sprites/ruins/tileset37_source.png` · Save as `sprites/ruins/tileset88_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A peaceful, magical gnome country in high green mountains: broad wooden houses of sun-browned,
toffee-coloured larch on a white stone ground floor, under wide, low, overhanging shingle roofs held
down by rows of stones; balconies carved like lace, every shutter painted in a different bright pattern,
flower boxes everywhere. Storeys are only gnome height, about half the usual, so there are many of them,
with rows of small windows. Handmade and homely. No black-and-white half-timbering, no log walls, no
turf roofs, no copper pipes, no gears. Loose separate pieces on a flat #101217 background, at least 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, numbers or lettering anywhere,
no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the
background. Landscape image, 1536 × 1024. The pieces:
seven different houses, front view, three to six low storeys, each with one small round-topped front
door at street level about 60 px high: two narrow and tall, two broad with two rows of balconies, one
leaning on another, one with an outside staircase zigzagging up its front, one built into a grassy bank;
the same kind of house seen from behind, four versions, with stacked firewood and washing; the same kind
of house seen from the side, three versions; an inn with a small door and beside it a second, taller,
bright blue door about 85 px high; a shop with the same pair of doors and an open counter; a cheese-
maker's; a bakery with a crooked chimney; a hay-barn on short stone legs; an outside wooden staircase,
straight, turning and landing; a flower box; a carved bench; a stack of firewood; a tiny wooden bird-
house shaped like a house.
```

**Sheet 89, Gimbal's landmarks and street things** · Attach `sprites/ruins/tileset29_source.png` and `sprites/ruins/tileset88_source.png` (once it exists) · Save as `sprites/ruins/tileset89_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A peaceful, magical gnome country in high green mountains: broad wooden houses of sun-browned,
toffee-coloured larch on a white stone ground floor, under wide, low, overhanging shingle roofs held
down by rows of stones; balconies carved like lace, every shutter painted in a different bright pattern,
flower boxes everywhere. Storeys are only gnome height, about half the usual, so there are many of them,
with rows of small windows. Handmade and homely. No black-and-white half-timbering, no log walls, no
turf roofs, no copper pipes, no gears. Loose separate pieces on a flat #101217 background, at least 16
px gaps between pieces, no labels, no grid lines, no dividers, no text, numbers or lettering anywhere,
no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the
background. Landscape image, 1536 × 1024. The pieces:
a plain, perfect grey stone doorway set in a mountain cliff, with one step, one small brass lamp and no
sign, the cliff about 420 px wide; a round council house of carved toffee-coloured wood under a wide
conical shingle roof with twelve small windows, about 440 px wide; a tall wooden clock tower on a white
stone base with a large blank clock face with two hands and a ring of twelve little shut doors round it;
a small schoolhouse with a bell; a tall airship mooring mast of pale wood and iron with a round platform
and a spiral stair; a ticket kiosk with a striped awning; a rope-basket station, a wooden shed with a
big wheel; a wicker travelling basket on a rope, empty; the same full of parcels; a rope pylon of
crossed timbers; a carved fountain with a stone trough, still water; an honesty stall, a table of jars
and cheeses with a small open money box and nobody there; a stall of flowers; a stall of chocolate; a
notice board, blank; a kettle floating with a wisp of steam; a broom sweeping by itself; an umbrella
walking on its point; a clay pipe hanging in the air with a curl of smoke; a table laid for tea with
steaming cups; a letter with small wings of folded paper; a striped wind-kite; a red post box; a snowman
with a real hat; three cats: sitting, asleep, walking.
```

**Sheet 90, the high meadows and the lake** · Attach `sprites/ruins/tileset31_source.png` and `sprites/ruins/tileset88_source.png` (once it exists) · Save as `sprites/ruins/tileset90_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Steep green mountain meadows cut into neat steps, with a turquoise lake, waterfalls, dark firs
and snow higher up. Bright, clean and airy. Loose separate pieces on a flat #101217 background, at least
16 px gaps between pieces, no labels, no grid lines, no dividers, no text, numbers or lettering
anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out
from the background. Landscape image, 1536 × 1024. The pieces:
six square seamless ground tiles seen from above, each about 100 px: short emerald meadow grass, meadow
with gentians and white flowers, pale flagstone path, white-grey cobble, packed snow, clear turquoise
shallow water over pebbles; a grassy terrace step about 60 px high with a dry-stone face, in pieces that
join: straight, outer corner, inner corner, end; stone stairs up through the terrace; a grassy lake
shore, straight, inner corner and outer corner, seen from above; a wooden jetty seen from above; a small
painted rowing boat; a waterfall in pieces that join: top, middle, splashing foot; a wooden footbridge
crossing left to right, seen from above, and one running up the picture; a dark fir tree, three sizes;
the same tree with snow; a grey boulder; a rocky outcrop with a goat path; a tuft of alpine flowers,
three versions; a split-rail fence, straight, corner, and a gate open and shut; a round haystack on a
pole; a cream-and-brown cow with a big bell, standing, grazing and lying down; the same cow in a crown
of flowers; the same cow floating with all four feet off the ground; a hen; a puddle; a water trough; a
low cloud bank seen from above, in pieces that join.
```

**Sheet 91, a gnome home and the Deposit, inside** · Attach `sprites/ruins/tileset10_source.png`, `sprites/ruins/tileset11_source.png` and `sprites/ruins/tileset88_source.png` (once it exists) · Save as `sprites/ruins/tileset91_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a peaceful, magical mountain gnome country. The first part is a snug home of carved
toffee-coloured wood; the second part is a hushed, rich, very discreet strongroom inside a mountain, of
smooth pale grey stone, dark polished wood and small brass drawers. Loose separate pieces on a flat
#101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text,
numbers or lettering anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter
rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
Home: a back wall in pieces that join, each about 200 px wide: plain carved panelling, with a row of
small windows and flower boxes, with a large painted stove, with a box bed built in behind a curtain,
with a small round-topped door; a low front wall piece; a side wall piece; a square seamless floor tile
of scrubbed boards; a rag rug; a small table and four small chairs; one much bigger chair; a dresser of
painted plates; a wooden wall clock shaped like a house; a hanging rack of cow-bells; a workbench of
mended toys; a child's desk; a shelf of cheeses. Deposit: a back wall in pieces that join, each about
200 px wide: smooth stone, a tall wall of rows and rows of small brass drawers with blank plates, the
same with one drawer open and empty, a heavy round stone door shut, the same door open; a square
seamless floor tile of thick dark blue carpet and one of pale polished stone; a long low desk with a
green-shaded lamp and a closed ledger; a rolling library ladder; a brass bell under a glass dome; a
waiting-room armchair; a round polished table with a mirror-bright top and twelve small carved chairs
round it, about 380 px wide; a glass case with a sleeping tortoise; a glass case with a single silver
bolt; a heavy iron-bound chest, shut; the same open, full of silver coins; a window looking on
mountains.
```

**Sheet 92, the airship's deck and cabins** · Attach `sprites/ruins/tileset50_source.png`, `sprites/ruins/tileset29_source.png` (for the airship) and `sprites/ruins/tileset88_source.png` (once it exists) · Save as `sprites/ruins/tileset92_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Parts of a homely gnome airship: a long wooden ship's deck hung by ropes under a great patched
silk gasbag, pale scrubbed boards, carved toffee-coloured rails, teal and cream paint, brass fittings.
The deck is seen from above at the usual 3/4 angle. Loose separate pieces on a flat #101217 background,
at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, numbers or lettering
anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out
from the background. Landscape image, 1536 × 1024. The pieces:
a whole airship deck, empty and clear to walk on, pointed at the right end, with a carved rail all round
and rope stays rising from the edges, about 1100 px wide and 330 px tall; a ship's wheel on a small
platform; a big brass weather instrument with spinning cups; a hatch, shut and open; a deck cabin with a
round window and a low door; a coil of rope; a crate lashed down; a sandbag; a bench with a blanket; a
brass telescope on a stand; a hanging lantern; a boarding ramp; a wooden propeller seen from the side;
then inside: a narrow cabin back wall with two bunks and a round window full of clouds, about 300 px
wide; a galley back wall with a stove and swinging pans, about 300 px wide; a cabin side wall; a square
seamless floor tile of narrow pale boards; a table with a raised edge; a hammock; a washstand; a map
table; a mirror in a brass frame.
```

**Sheet 93, the border at Greyford** · Attach `sprites/ruins/tileset67_source.png` and `sprites/ruins/tileset88_source.png` (once it exists) (whichever exist) · Save as `sprites/ruins/tileset93_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. The two banks of a grey river, where a poor, frightened country of tall thin black-stone houses
with lead roofs and iron spikes faces a cheerful mountain gnome country of toffee-coloured carved wood,
white stone and painted shutters. Loose separate pieces on a flat #101217 background, at least 16 px
gaps between pieces, no labels, no grid lines, no dividers, no text, numbers or lettering anywhere, no
shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the
background. Landscape image, 1536 × 1024. The pieces:
on the grim side, but beginning to borrow: three tall thin black-stone houses, front view, one with a
single brightly painted shutter, one with a small flower box half hidden behind a chimney, one with a
wooden pulley and basket at its top window; one of them from behind and one from the side; a black iron
river-gate; a low black-stone wall, straight, corner and gap; a small graveyard gate with a pot of
flowers left at its foot; a flat-bottomed black boat hidden under branches; a mooring post with a scrap
of coloured cloth tied to it. On the cheerful side: two small carved gnome houses, front view, with
lamps in every window and shutters painted blue and red; a bright green terrace step with a dry-stone
face, straight and corner, covered in flowers; a jetty with a lit lantern and a pile of folded blankets;
a rope-basket pylon at the river's edge; a table with soup and bread and nobody there; a big brass bell
on a post. Between: a wide stony ford in grey water, seen from above, crossing up the picture, about 300
px wide; a grey river bank half dead grass and half green, straight, inner corner and outer corner, seen
from above; a dead black tree; the same tree with one green branch.
```

### The Greatspine

Make 94 first: the Deepgate's other sheets are drawn from it. 97 is a different people and shouldn't match it. The pass pieces of sheet 41 stay in use. Nothing uses these yet (`docs/greatspine-design.md`).

**Sheet 94, the Deepgate: the cliff and the Long Sill** · Attach `sprites/ruins/tileset41_source.png` and `sprites/ruins/tileset42_source.png` · Save as `sprites/ruins/tileset94_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. The outside of a deep dwarf city: a grey granite cliff cut dead straight and scrubbed spotless,
low square openings with shutters, sills and drains, a single thin line of simple angular runes as the
only ornament, small blue-white lamps behind thick glass, neat snow. Cold, exact, secretive and very
clean. No statues, no gold, no warm brown timber, no torches. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or
numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they
stand out from the background. Landscape image, 1536 × 1024. The pieces:
a colossal plain square granite gate set in a cliff, shut, about 460 px wide and 400 px tall; the same
gate open by the width of one cart, blue-white light inside; cliff wall in pieces that join, each about
200 px wide and 260 px tall: plain, with one hatch shut, with one hatch open and lit, with two hatches,
with a row of small slit windows, with a barred grille in shadow; a cliff corner and a cliff end; a
hatch counter with a stone shelf, a long tray and a shallow bowl; a bathing place of stone steps with a
steaming trough, about 260 px wide; a rack of very long-handled brushes; a row of buckets; a long low
rest-house of granite with a slab roof, front view, its door about 85 px high; a row of six narrow lit
cells with thick glass windows, about 420 px wide; a rune-carved bell on a post; a drain grating; a lamp
post with a blue-white glass lamp, lit and unlit; a snow shovel leaning on a heap of snow; a stone
bench; a low granite wall, straight, corner, end and gap; three square seamless ground tiles seen from
above, each about 100 px: scrubbed granite paving, the same with a rune line, swept snow over paving.
```

**Sheet 95, the Deepgate on market night** · Attach `sprites/ruins/tileset30_source.png`, `sprites/ruins/tileset29_source.png` and `sprites/ruins/tileset94_source.png` (once it exists) · Save as `sprites/ruins/tileset95_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A secret night market in the snow, before a grey dwarf cliff: hushed, strange, beautiful, lit
only by small blue-white and amber lamps of thick glass, dark cloth awnings, everything laid out in
straight rows on clean white cloth. No torches or open flames. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or
numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they
stand out from the background. Landscape image, 1536 × 1024. The pieces:
eight different market stalls, front view, each about 180 px wide: rune-carved stones, pale blind fish
on ice in glass tanks, folded silks as black as night with tiny lights in them, rolled blank maps,
humming crystals under glass domes, small rune-work boxes and locks, white mushrooms and dark honey,
brass lenses and lamps; a cosy soup stall with a patched brown awning, a black pot, stacked bowls and
two short benches, warmer and shabbier than all the others; a stall of Albran dwarf tools and a barrel
of ale in warm brown wood; an empty stall frame; a low handcart covered in cloth; crates and sealed
jars; a long pair of wooden tongs on a stand; a shallow vinegar bowl with coins at the bottom; a string
of small glass lamps in pieces that join: end, middle, end; a lamp on a tall hook; a folding screen of
white cloth; a pair of scales; a caged pale moth lantern; a snow-covered notice board, blank; a sleeping
giant mole in harness, curled up, about 260 px wide; a mole-drawn cart, empty.
```

**Sheet 96, the White Room, the halls and the Ninth Door** · Attach `sprites/ruins/tileset44_source.png`, `sprites/ruins/tileset12_source.png` and `sprites/ruins/tileset94_source.png` (once it exists) · Save as `sprites/ruins/tileset96_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a deep dwarf city: spotless white and pale grey stone, dead straight edges, thin rune
lines, thick glass, small blue-white lamps. Rich but bare, hushed and very clean. Loose separate pieces
on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers,
no lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a
lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
a back wall in pieces that join, each about 200 px wide: plain white stone, with a rune line, with a
lamp niche, with a deep square doorway about 90 px high, with a speaking-grille; a wall of thick clear
glass in pieces that join, seen from the front: middle, end, with a small sliding drawer; a side wall
piece and a low front wall piece; three square seamless floor tiles, each about 100 px: white stone,
pale grey stone, dark grey stone with a drain channel; nine different heavy square doors in a matching
set, each plainer than the one before, the last perfectly blank, each about 90 px wide; a tall sealed
box of glass and brass with carrying poles front and back, a cork in the top and a small seat inside,
empty, about 200 px wide; a plain white bed, neatly made, with a folded note on the pillow; a chair
beside a brass speaking-tube in the wall; a small shelf crammed with worn books; a stone washstand; a
giant carved pillar; a stair as wide as a river seen from the front, about 420 px wide; a bed of tall
pale mushrooms; a hanging cluster of blue lamps; a statue niche with nothing in it; an old infirmary cot
with a grey blanket; a doctor's desk with an open daybook of blank scribbles; a round stone cistern of
black water with a rusted cover, about 220 px wide.
```

**Sheet 97, Lowsong, the Stonefriends' valley** · Attach `sprites/ruins/tileset7_source.png`, `sprites/ruins/tileset31_source.png` and `sprites/ruins/tileset94_source.png` (once it exists) · Save as `sprites/ruins/tileset97_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A gentle green bowl high among snowy peaks where a kindly, magical dwarf people live inside
living boulders. Nothing is cut or squared: every house is one huge smooth natural rock that has opened
itself a round door and a window or two, with moss, grass and small flowers on top. Rust-red and brown
cloth, warm amber light. Peaceful, ancient, homely. Loose separate pieces on a flat #101217 background,
at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or numbers
anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out
from the background. Landscape image, 1536 × 1024. The pieces:
six different boulder houses, front view, 200 to 340 px wide, each with one rounded doorway about 70 px
high hung with a rust-coloured curtain; two of them seen from behind and one from the side; a larger
meeting-house of three boulders leaning together; four tall standing stones, one with a faint amber line
of light down it; a ring of small singing stones, about 260 px wide; a stone table and round stone
stools that grew there; a hot spring pool with steam, about 240 px wide; a small stone oven with a loaf;
a bed of moss with a woven blanket; a loom; a washing line of brown and rust cloth; a goat; a resting
earth elemental made of mossy boulders, curled up asleep with grass on its back, about 260 px wide; the
same standing and grazing; three small gems hanging in the air, amber, blue and green; a low wall of
stones that has arranged itself, straight, corner and gap; a wind-bent pine; a clump of mountain
flowers; three square seamless ground tiles seen from above, each about 100 px: soft short alpine grass,
the same with small flowers, smooth warm bare rock; a grassy bank down to clear water, straight, inner
corner and outer corner.
```

**Sheet 98, the high passes and Highwatch** · Attach `sprites/ruins/tileset41_source.png`, `sprites/ruins/tileset46_source.png` and `sprites/ruins/tileset94_source.png` (once it exists) · Save as `sprites/ruins/tileset98_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A savage, snowbound mountain pass: grey rock, deep snow, bones, wind-bent black pines, a paved
old dwarf road breaking up at the edges. Dangerous and lonely. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or
numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they
stand out from the background. Landscape image, 1536 × 1024. The pieces:
a squat granite toll-fort with slit windows under heavy shades and a slab roof, front view, about 440 px
wide, its gate shut; the same gate open; a round watch-tower with a glass lamp room and thick blinds; a
small stone mountain hut with a chimney and a stacked woodpile, door about 85 px high; the same hut with
no wood and a broken shutter; a griffon's nest of branches and bones with two speckled eggs, about 260
px wide; a cow's skull lodged high in a dead pine; a neat pile of dented helmets; a signpost with its
boards bitten off; an overturned cart; a long scratch-marked boulder; a snowdrift with a smooth
burrowing trail through it, straight and curved, seen from above; a goblin sledge-run marker of rags on
a stick; a row of stolen doors standing upright in the snow, each a different style; the vast mossy,
snow-covered stone shoulder and ear of a sleeping giant, looking almost like a hillside, with an old
paved road running over it, about 620 px wide; cliff edge with a drop, straight, inner corner, outer
corner, seen from above; a rope bridge crossing left to right, seen from above, whole and broken; a
cairn; black pines, three sizes, with snow; three jagged rocks; four square seamless ground tiles seen
from above, each about 100 px: deep snow, wind-packed snow over rock, broken paved road, bare ice.
```

**Sheet 99, the low way under the mountain** · Attach `sprites/ruins/tileset24_source.png`, `sprites/ruins/tileset52_source.png` and `sprites/ruins/tileset94_source.png` (once it exists) · Save as `sprites/ruins/tileset99_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. An old underground road, shut up for two hundred years: once spotless straight-cut dwarf
granite, now cracked, wet and dark, with nests of rubbish where scavengers have moved in. Uneasy, not
gory. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels,
no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces, no
people. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
a back wall in pieces that join, each about 200 px wide: straight-cut granite, cracked and leaning,
burrowed through by a huge claw-marked round hole, with a bricked-up doorway painted with a plain white
ring, with an old hatch rusted shut; a side wall piece and a low front wall piece; a square stone
pillar, whole and broken; four square seamless floor tiles, each about 100 px: worn granite road, the
same cracked with puddles, loose rubble, trodden rubbish and straw; a rockfall blocking a tunnel, about
300 px wide; an old stone mile-post with one rune; a dead glass lamp and the same lamp lit blue; a line
of small infirmary cots under dust; a heap of old white masks; a ratmen's nest of rags, spoons, boots
and candle ends; a shelter made from a wardrobe; a rope ladder; a plank bridge over a crack, seen from
above; a crack in the floor in pieces that join, seen from above; a heap of fresh earth from a giant
mole; a tiny round gnome door in a wall no more than 40 px high with a moth-lantern beside it; a small
wooden mallet hung on a peg; a row of little letters pinned to a string; an immense rod of black iron
covered in glowing red-orange runes, driven down into the rock with cracks spreading round it, about 180
px wide and 420 px tall; the same rod dark and pulled loose.
```

### Wyrmreach

Make 100 first: the others are drawn from it. Doors about 85 px for people and half as big again for wyrmlords. The towers are tall, so their
footprints will need setting by hand, like Wrenford's backs. Nothing uses these yet (`docs/wyrmreach-design.md`).

**Sheet 100, Wyrmreach's houses** · Attach `sprites/ruins/tileset4_source.png` and `sprites/ruins/tileset37_source.png` · Save as `sprites/ruins/tileset100_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A proud, prosperous, high volcanic country ruled by dragons: tall square stone tower-houses of
four or five floors in alternating bands of black and dusty-rose volcanic stone, small round-arched
windows, plain flat tops with a low parapet and a bare swept platform for a dragon to land on; carved
stone, dark wood doors, madder-red and saffron cloth. A bit like the old towers of the high Caucasus.
Lived-in and cared for, nothing ruined. No curved oriental roofs, no pagodas, no red lacquer, no skulls
or spikes. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no
labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces,
no people. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
seven different tower-houses, front view, 180 to 280 px wide and 340 to 460 px tall, each with one
arched door about 85 px high: tall and narrow, broad, a pair joined by a small bridge, one with a wooden
balcony hung with drying apricots, one with a long rug airing from a window, one with an outside stone
stair, one built into a terrace; the same kind of house from behind, four versions; from the side, three
versions; a two-storey inn with a wide arched door and a covered porch; a bakery with a domed clay oven
beside it; a silversmith's with an open arch; a round-domed little shrine; a flat-roofed barn; a flat
tower roof seen from above with a parapet and fresh claw scratches, about 260 px wide; a wooden door; a
stack of vine-wood; a grape press; a clay wine jar as tall as a man, buried to the shoulder.
```

**Sheet 101, the Ember Throne's landmarks** · Attach `sprites/ruins/tileset29_source.png` and `sprites/ruins/tileset100_source.png` (once it exists) · Save as `sprites/ruins/tileset101_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A proud, prosperous, high volcanic country ruled by dragons: tall square stone tower-houses of
four or five floors in alternating bands of black and dusty-rose volcanic stone, small round-arched
windows, plain flat tops with a low parapet and a bare swept platform for a dragon to land on; carved
stone, dark wood doors, madder-red and saffron cloth. A bit like the old towers of the high Caucasus.
Lived-in and cared for, nothing ruined. No curved oriental roofs, no pagodas, no red lacquer, no skulls
or spikes. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no
labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces,
no people. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
a monumental gate of black and rose stone with two seated western stone dragons on its pillars, one wing
each spread over the arch, about 460 px wide; a grand bath-house of five round brick domes with steam
holes, about 440 px wide; a beautiful quiet hall with a very tall narrow door and a cup carved over it,
about 360 px wide; a nobleman's palace with extra-wide, extra-high doorways and a ramp in place of
steps, about 420 px wide; a long low hall with slate-lined arcades, about 380 px wide; a wide public
staircase of black stone going up, about 340 px wide, in two joining pieces; a seated stone dragon on a
plinth; a standing bronze brazier, lit and unlit; a long crimson banner with a plain gold western dragon
on it, hanging; a carved landing-pillar, tall and flat-topped with claw marks; market stalls, each about
180 px wide: apricots and grapes, wool and rugs, silver buttons and belts, black volcanic glass,
flatbread; a public fountain of steaming water; a large swept circular landing-place of patterned black
and rose paving, seen from above, about 380 px wide; a brass gong in a frame; a heap of enormous
cushions; three cats asleep on warm stone.
```

**Sheet 102, the terraces, the springs and the roads** · Attach `sprites/ruins/tileset31_source.png`, `sprites/ruins/tileset9_source.png` and `sprites/ruins/tileset100_source.png` (once it exists) · Save as `sprites/ruins/tileset102_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Rugged, steep volcanic hills cut into farmed steps: rich black soil, very green crops, hot
springs, yellow sulphur, dark lava rock. Hot, bright and fertile. Loose separate pieces on a flat
#101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter
rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
eight square seamless ground tiles seen from above, each about 100 px: black volcanic soil with short
green grass, green barley, fine grey ash, black gravel road, worn black-and-rose paving, warm bare black
rock, pale blue-green hot-spring water with steam, sulphur-crusted yellow rock; a terrace step about 70
px high faced in black dry stone, in pieces that join: straight, outer corner, inner corner, end; stone
stairs up through it; a row of vines on poles; an apricot tree, three versions: in fruit, in blossom,
small; a black walnut tree; a thorn bush; a spire of twisted black lava, two sizes; a steaming crack in
the ground, straight and bent; a lava stream seen from above in pieces that join: straight, bend, end; a
hot pool with a stone rim, about 240 px wide; a river bank of black sand, straight, inner corner, outer
corner; a line of big flat stepping stones, seen from above; an arched stone bridge, seen from above,
crossing up the picture and one crossing left to right; an old carved standing stone with a worn western
dragon on it and apricots at its foot, and two others different; a beehive; a black sheep; a goat,
standing and lying; an ox-cart with solid wheels, full of grapes; a large shallow crater in a road
shaped like something heavy landed there; a watch-post with a big iron bell.
```

**Sheet 103, baths, cellars, the House of the Hushed and the Roll, inside** · Attach `sprites/ruins/tileset10_source.png`, `sprites/ruins/tileset12_source.png` and `sprites/ruins/tileset100_source.png` (once it exists) · Save as `sprites/ruins/tileset103_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a rich volcanic country of dragons: vaulted rooms of black and dusty-rose stone,
brass lamps, thick rugs, warm steam. Loose separate pieces on a flat #101217 background, at least 16 px
gaps between pieces, no labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows
touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the background.
Landscape image, 1536 × 1024. The pieces:
a back wall in pieces that join, each about 200 px wide: banded stone, with an arched window, with a
fireplace, with a rug hung on it, with an arched door, of plain rough cellar stone, of cellar stone with
a bread oven swung open like a door on a dark passage; a side wall piece and a low front wall piece;
four square seamless floor tiles, each about 100 px: banded stone, patterned blue-green bath tiles,
rough cellar flags, packed earth; a sunken steaming bath, about 300 px wide; a warm stone bench; a shelf
of towels; a hat-stand crowded with hats, one of them enormous; a big copper boiler with a glowing
firebox, about 240 px wide; rows of upturned crates facing a chalked cellar wall; a lectern made from a
barrel with loose torn pages; a candle that burns in three colours; a jagged tear hanging in the air,
thin and violet-white, about 120 px tall; a hidden chest of sack hoods; a long polished table laid
for a splendid tea, with small child-sized chairs down both sides and a plain silver collar lying on
each folded napkin, about 420 px wide; a child's folded coat on a chair; a wall of small blank slates in pieces that
join, each about 200 px wide; a rolling ladder; a low table with flatbread, cheese, herbs and a jug;
floor cushions; two patterned rugs, seen from above; a comfortable cell with a barred arch, a bed and a
blanket; a huge empty black throne-rock in a ring of lava, one deep claw-groove worn in it, about 520 px
wide.
```

**Sheet 104, Ashpass and the northern border** · Attach `sprites/ruins/tileset39_source.png`, `sprites/ruins/tileset41_source.png` and `sprites/ruins/tileset100_source.png` (once it exists) (whichever exist) · Save as `sprites/ruins/tileset104_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A snowy mountain pass where three countries meet: tall square tower-houses banded in black and
dusty rose, the long log houses under turf roofs of a settled farming people, and a little scrubbed grey
dwarf granite. Black volcanic sand showing through snow. Loose separate pieces on a flat #101217
background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or
numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they
stand out from the background. Landscape image, 1536 × 1024. The pieces:
three tower-houses with a turf roof in place of the flat top, front view, one with a carved wooden
boar's head over the door; one of them from behind and one from the side; an inn, half banded stone and
half log, with a covered porch and snow on its roof, about 340 px wide; a fortified border gate of
banded black and rose stone with two seated western stone dragons and a big bell, about 460 px wide,
shut, and the same open; a great curtain wall in pieces that join, each about 200 px wide and 240 px
tall: plain, with a stair, with a tower, end; a very broad ledge built out from a wall-top, scored by
claws, about 300 px wide; four market tents and booths of felt, hide and logs, each about 180 px wide,
clearly there to stay, with flower pots; a small square dwarf hatch in a rock, shut; a customs table
with a box of dragon scales on cords; a road shrine with a spiral carved on one side and a dragon on the
other; a snow pole tied with red wool; a dented, repaired, re-dented stretch of stone road seen from
above; a crushed cart with an apologetic heap of gold coins left on it; black pines with snow; a drift
of snow over black sand, straight, inner corner, outer corner, seen from above.
```

### The Free Ports

Make 105 first: the others are drawn from it. Sheet 110 is separate: it's for the Counting House's own screen and can be made any time.
Nothing uses these yet (`docs/freeports-design.md`).

**Sheet 105, the Free Ports' houses** · Attach `sprites/ruins/tileset4_source.png` and `sprites/ruins/tileset34_source.png` · Save as `sprites/ruins/tileset105_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A sunny, crowded, cheerful free port on white limestone above a bright blue sea, where every
building has a piece of an old wooden ship built into it: plaster walls in faded apricot, sea-blue,
rose, lemon and white, three or four floors high, ship's timbers, stern windows, cabin doors, rope,
brass portholes, striped awnings, pots of geraniums, a carved ship's figurehead over each door in place
of a number. Scruffy, handmade and cared for. No skulls, no black flags, no brick gables. Loose separate
pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no
dividers, no lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces
need a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
seven different houses, front view, 180 to 280 px wide and 260 to 380 px tall, each a different colour
with one door about 85 px high under its own figurehead (a mermaid, a bishop, a swan, a lion, a lady
with a lamp, a stag, a fish): two with an upturned ship's hull for a roof, one with a whole carved
galleon stern with windows as its upper floors, one with a mast through the middle of it and washing on
the rigging, one tall and thin, one with a balcony made from a ship's boat, one low with a flat roof and
an awning; the same kind of house from behind, four versions; from the side, three versions; a
chandler's shop with coils of rope and lanterns outside, about 240 px wide; a tavern made from the whole
hull of a beached galleon with a door cut in its side, about 460 px wide; a bakery; a small white chapel
with a ship's bell in its gable; a stair up between houses; an awning on poles, striped blue and white,
and another striped rose; a wooden door; a balcony of geraniums; a row of clay water jars.
```

**Sheet 106, the twin cities' landmarks and the Boat Bridge** · Attach `sprites/ruins/tileset29_source.png`, `sprites/ruins/tileset31_source.png` and `sprites/ruins/tileset105_source.png` (once it exists) · Save as `sprites/ruins/tileset106_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A sunny, crowded, cheerful free port on white limestone above a bright blue sea, where every
building has a piece of an old wooden ship built into it: plaster walls in faded apricot, sea-blue,
rose, lemon and white, three or four floors high, ship's timbers, stern windows, cabin doors, rope,
brass portholes, striped awnings, pots of geraniums, a carved ship's figurehead over each door in place
of a number. Scruffy, handmade and cared for. No skulls, no black flags, no brick gables. Loose separate
pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no
dividers, no lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces
need a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
a bridge made of old wooden ship hulks moored side by side, seen from above and running left to right,
in pieces that join, each about 240 px wide with a flat plank walkway along the middle: a hulk with
stalls and awnings at the edges, a hulk with a little deckhouse shop, a plain hulk, and a narrow
swinging hulk with heavy chains; the bridge's shore end with a stone gatehouse arch and a small brass
cannon; a merchants' hall of white stone with seven tall windows and seven hat-shaped weather-vanes,
about 440 px wide; an old customs house with a clock and wide double doors, about 420 px wide; a
warehouse in three sizes, a leaking shed about 200 px wide, a sound stone one about 300 px wide, and a
fine one with a crane, a loading door and an empty painted sign-board, about 380 px wide; a long white
wall of small blank bronze plates in pieces that join, each about 180 px wide; a great bronze bell in a
frame made from a ship's ribs; a flight of broad stone steps going down into the water with a table, a
parasol and an iron cash-box on it; a row of six old carved figureheads standing on the ground on posts,
each different; four market stalls each about 180 px wide: spices, clocks and tiles, silk, a stall of
very odd hats; a public fountain with stone dolphins.
```

**Sheet 107, quays, coast, Portis and Capewatch** · Attach `sprites/ruins/tileset31_source.png`, `sprites/ruins/tileset32_source.png` and `sprites/ruins/tileset105_source.png` (once it exists) · Save as `sprites/ruins/tileset107_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A dry white limestone coast by a warm bright blue sea, with fishing coves, a busy old shipyard
and a lighthouse on a cape. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows
touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the background.
Landscape image, 1536 × 1024. The pieces:
seven square seamless ground tiles seen from above, each about 100 px: worn white limestone paving, pale
cobbles with grass in the cracks, dry thin yellow-green grass, pale dust road, white sand, weathered
quay planks, clear turquoise shallow water; a white stone quay edge in pieces that join, seen from
above: straight, inner corner, outer corner, with steps, with a mooring post; a low white cliff in
pieces that join: straight, inner corner, outer corner; an olive tree, three versions; a stone pine; a
cypress; thyme and lavender clumps; a prickly pear; a dry stone wall in pieces that join, straight,
corner, end; a brown goat and a white goat; a slipway with a half-built ship's bare ribs on it, about
420 px wide; a great tent of patched sailcloth on poles hiding a ship whose freshly painted blue bow
sticks out, about 440 px wide; a stack of curved timbers; a steaming tar pot; a heap of old figureheads;
a sawpit; a white lighthouse about 380 px tall; a long white wall with rows of little arched niches in
pieces that join, each about 200 px wide, one with all its niches holding small lit lamps, one half lit,
one all dark; a lampkeeper's cottage; three small fishing boats pulled up on sand; nets on a rack;
lobster pots; a wreck's ribs on a beach; a wayside bench facing the sea.
```

**Sheet 108, the borders: the Hierarchy, the Concord and the Southlands** · Attach `sprites/ruins/tileset72_source.png`, `sprites/ruins/tileset82_source.png` and `sprites/ruins/tileset105_source.png` (once it exists) (whichever exist) · Save as `sprites/ruins/tileset108_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A free port of brightly plastered houses with ships' timbers built into them, where it meets
three neighbours: a holy country of leaning white walls, dark red bands under flat roofs, small gilded
finials and little flags of plain glyph-like shapes; a neat canal country of cream glazed brick, blue-
and-white picture tiles and copper pipes; and a hot southern country of tawny mud-brick, palm thatch and
striped cloth. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces,
no labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other
pieces, no people. Dark pieces need a lighter rim so they stand out from the background. Landscape
image, 1536 × 1024. The pieces:
the first neighbour: three houses with leaning white walls and a red band above, a ship's hull for a
roof and a figurehead over the door, front view, each different, one from behind, one from the side; a
large carved prayer-wheel turned by a paddle in the water; a string of small coloured flags on a mast.
The second neighbour: three houses of coloured plaster with a ground floor of blue-and-white picture
tiles, big many-paned windows and a copper drainpipe, front view, each different, one from behind, one
from the side; a blue-white glass lamp on a copper post, obviously moved here from somewhere else, wired
with rope. The third neighbour: three low mud-brick and white plaster houses with palm-thatch awnings,
front view, each different, one from behind, one from the side; a rack of drying dates; a date palm, two
versions; a striped tent; a tethered camel lying down; a long, low southern sailing boat with one
slanting sail, seen from the side, about 340 px wide.
```

**Sheet 109, counting house, tavern, saleroom and hold, inside** · Attach `sprites/ruins/tileset10_source.png`, `sprites/ruins/tileset12_source.png` and `sprites/ruins/tileset105_source.png` (once it exists) · Save as `sprites/ruins/tileset109_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a sunny old free port where rooms are half building and half ship: white plaster,
ship's timbers, brass, rope, slanting light. Loose separate pieces on a flat #101217 background, at
least 16 px gaps between pieces, no labels, no grid lines, no dividers, no lettering or numbers
anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter rim so they stand out
from the background. Landscape image, 1536 × 1024. The pieces:
a back wall in pieces that join, each about 200 px wide: white plaster with ship's timbers, with a
galleon's stern window looking on blue sea, with a porthole, with a fireplace, with a door, of curved
hull planks, of hull planks with hammocks, of warehouse stone; a side wall piece and a low front wall
piece; four square seamless floor tiles, each about 100 px: scrubbed deck planks, white stone,
terracotta, dusty warehouse boards; a clerk's high desk and stool with ledgers and an abacus, about 200
px wide; a large sea-chart table with coloured pins, about 260 px wide; warehouse shelving, empty and
full; a pile of sacks, of barrels, of tea chests, of rolled cloth, of cheeses, and a crate gently
glowing blue at the seams; a set of brass scales as tall as a person; a row of ten different hats on
pegs; a cat asleep on a ledger, the same cat awake; a bar made from a ship's rail; barrel tables with
stools; a small stage with a slate; seven matching chairs in a half circle, about 420 px wide; a row of
seven very small black hats on pegs; a tall locked cupboard, and the same open with one gigantic plumed
hat inside; an auctioneer's rostrum; rows of benches; a large old sea-stained book with a brass lock on
a velvet cushion; a ship's galley stove; a table laid for a crew's supper; a rope ladder; a hanging
lantern.
```

**Sheet 110, the Counting House screen: goods, tools and ships** · Attach `sprites/ruins/tileset12_source.png` and `sprites/ships/merchant_side.png` (for the ships) · Save as `sprites/ruins/tileset110_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Clear, chunky, readable game icons of trade goods, seen straight on or slightly from above, each
filling a square of about 140 px, meant to be recognised when small. Loose separate pieces on a flat
#101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter
rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
twenty goods: a sack of barley, a tub of butter, a block of grey salt, a side of bacon, a brass gear and
pipe tied together, a stack of steel breastplates, a white china teapot in straw, a roll of violet silk
in dark cloth, a stack of blue-and-white tiles, a carved wooden wall clock, a basket of apricots, a lump
of black volcanic glass, a crystal glowing blue in a padded box, a jar of red spice, a coil of rope, a
barrel of water, a crate of fish, a cheese, a tea chest, a crate marked with only a picture of a hat;
eight small signs: a sun, a snowflake, a drop of water, a closed eye, a nose with wavy lines, a cracked
glass, a rat, a bell. Then four merchant ships seen exactly from the side, facing right, each with a
horizontal white load line painted on its hull: a small patched one-masted ship about 260 px wide, a
two-masted trader about 340 px wide, a big broad three-master about 420 px wide, a slim fast cutter
about 320 px wide. Then the big three-master's hull cut away from the side to show an empty hold of
three decks, about 460 px wide.
```

### The Westmarch

Make 111 first: the others are drawn from it. The items on 116 are for the patient game's own screen. Nothing uses these yet
(`docs/westmarch-design.md`).

**Sheet 111, the Westmarch's houses** · Attach `sprites/ruins/tileset4_source.png` and `sprites/ruins/tileset39_source.png` · Save as `sprites/ruins/tileset111_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A small, very wet, very old-fashioned town in a mossy rainforest, where a house is nearly all
roof: tall, shaggy, steep roofs of split silver-grey wooden shingles coming down almost to the ground on
every side, thick with moss and ferns, held up by whole crooked tree trunks with the bark still on,
raised off the mud on big mushroom-shaped stones. No glass, no brick, no nails, no turf, no thatch of
straw, no carving, no straight lines: oiled-hide shutters, wooden pegs, rope. Warm, homely, dripping.
Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no
grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces, no people.
Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The
pieces:
seven different houses, front view, 200 to 320 px wide and 240 to 340 px tall, each with one low wooden
door about 85 px high under a deep dripping porch: a small one, a tall pointed one, a long low one, one
with two peaks, one built round a living tree, one patched in three colours of shingle, one with a small
lean-to for a pig; the same kind of house from behind, four versions, nearly all roof; from the side,
three versions; a house with a stout rope tied from its smoke-hole up to nothing; a gatepost with a
leather boot upside down on top of it, three versions, and the same post without its boot; boardwalk
seen from above in pieces that join, each about 100 px: straight across, straight up, corner, crossing,
end, a broken one; steps down from a boardwalk; a water butt overflowing; a rack of bark hats and capes;
a pig asleep under a mushroom-shaped stone; a stack of split shingles with a mallet; a moss-covered
bench; a basket of eggs; a wooden bucket under a drip.
```

**Sheet 112, the towns' landmarks** · Attach `sprites/ruins/tileset29_source.png`, `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset111_source.png` (once it exists) · Save as `sprites/ruins/tileset112_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A small, very wet, very old-fashioned town in a mossy rainforest, where a house is nearly all
roof: tall, shaggy, steep roofs of split silver-grey wooden shingles coming down almost to the ground on
every side, thick with moss and ferns, held up by whole crooked tree trunks with the bark still on,
raised off the mud on big mushroom-shaped stones. No glass, no brick, no nails, no turf, no thatch of
straw, no carving, no straight lines: oiled-hide shutters, wooden pegs, rope. Warm, homely, dripping.
Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no labels, no
grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces, no people.
Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 × 1024. The
pieces:
a very long covered porch, one shaggy shingled roof on crooked trunk posts open at the front, in pieces
that join, each about 240 px wide: left end, middle, middle with a bench, right end with a small counter
and a shelf of bottles; an inn under one huge drooping roof with a real pear tree growing through it and
a bucket hanging over the door, about 420 px wide; a small shed on tall stones with a grand little roof,
meant to hold one precious thing, about 180 px wide; a barter market of four low stalls, each about 180
px wide: eels and eggs, bark hats, carved spoons, odd buttons and bits; a stone well with a heavy wooden
lid held down by a rock; a round steaming pond with a kettle on a fire at its edge, about 300 px wide; a
tall black smokehouse with kelp and fish on racks and smoke leaking from every shingle, about 280 px
wide; a house chained down to rocks with ship's cable; a harbour wall of black rock with a big wave just
breaking over it, about 420 px wide; a wide peat bog pool ringed with thick moss and two empty hats
beside it, about 340 px wide; a ring stone as tall as a house, completely furred with moss, three
versions; a flat wooden ferry on a rope across a river, about 260 px wide; two small fishing boats
sitting on mud; a big iron cauldron on a tree stump.
```

**Sheet 113, forest, bog, coast and road** · Attach `sprites/ruins/tileset28_source.png`, `sprites/ruins/tileset39_source.png` and `sprites/ruins/tileset111_source.png` (once it exists) · Save as `sprites/ruins/tileset113_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. The land of the wettest country in the world: an ancient temperate rainforest in soft rain, all
moss, ferns, black peat water and grey rock, running out to black sea cliffs. Greens and silver-greys,
no flowers, nothing glowing. Loose separate pieces on a flat #101217 background, at least 16 px gaps
between pieces, no labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows
touching other pieces, no people. Dark pieces need a lighter rim so they stand out from the background.
Landscape image, 1536 × 1024. The pieces:
eight square seamless ground tiles seen from above, each about 100 px: deep green moss, moss with ferns,
black peat mud, wet brown leaf litter, a muddy footpath, grey shingle beach, black wet rock, still black
peat water; a peat-water bank in pieces that join, seen from above: straight, inner corner, outer
corner; four enormous mossy trees, each different, about 300 to 380 px tall, with hanging moss; a fallen
giant trunk with ferns growing along it, about 380 px wide; a hollow stump big enough to stand in; five
clumps of fern of different sizes, one taller than a person; three mossy boulders shaped rather like
sleeping cattle; a stone with an old boot on top; a clump of brown mushrooms; a rope bridge seen from
above, running left to right; stepping stones; a wooden shelter with a bench; a signpost with four arms
pointing four ways and no writing; a black sea cliff in pieces that join: straight, inner corner, outer
corner; two black sea stacks with white water round them; heaps of brown kelp; a drying rack of kelp; a
small stream with an odd rainbow sheen to it, straight and bend, seen from above; the same stream clean.
```

**Sheet 114, the borders: Elmbridge, Gulfhaven and Rainford** · Attach `sprites/ruins/tileset57_source.png`, `sprites/ruins/tileset88_source.png` and `sprites/ruins/tileset111_source.png` (once it exists) (whichever exist) · Save as `sprites/ruins/tileset114_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. A wet, mossy forest country of shaggy silver-shingle houses on crooked trunks, where it meets
two neighbours: a strict, tidy kingdom of white limewash and black timber on grey-lilac stone with slate
roofs; and a cheerful mountain gnome country of toffee-brown carved wood on white stone with painted
shutters. Loose separate pieces on a flat #101217 background, at least 16 px gaps between pieces, no
labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching other pieces,
no people. Dark pieces need a lighter rim so they stand out from the background. Landscape image, 1536 ×
1024. The pieces:
the first neighbour: three houses with white limewashed walls and black timbers under a shaggy, mossy
silver-shingle roof, front view, each different, one from behind, one from the side; one shaggy shingle
house with a single prim, straight, limewashed stone chimney; a small plain white chapel with moss up
one side and a shingled spire, about 260 px wide; a stone bridge in two halves that join, seen from
above and running left to right, one half neat and swept, the other mossy with ferns in the cracks, with
a small barrier pole and guard hut to stand at the middle; a stack of unlit torches and tar barrels
under a neat canvas; two tall elm trees. The second neighbour: three shaggy shingle houses with a carved
toffee-brown balcony and flower boxes full of ferns, front view, each different, one from behind, one
from the side; a wooden pylon with a rope running out from it and a large passenger basket hanging,
pulled up tight; the same basket lowered, with a fruit cake in it; a tiny house, half the usual height,
with a shingle roof far too big for it; a wide brown stony ford seen from above, crossing up the
picture, about 300 px wide; a mossy river bank, straight, inner corner and outer corner.
```

**Sheet 115, rat ends and the Heap** · Attach `sprites/ruins/tileset14_source.png`, `sprites/ruins/tileset24_source.png` and `sprites/ruins/tileset111_source.png` (once it exists) · Save as `sprites/ruins/tileset115_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. The den of thieving ratmen who have been stealing small things from every country in the world
for four hundred years: everything is somebody else's, propped, jammed and stacked. Cluttered, comic and
dim, lit by odd stolen lamps. No skulls, no symbols, no green glow. Loose separate pieces on a flat
#101217 background, at least 16 px gaps between pieces, no labels, no grid lines, no dividers, no
lettering or numbers anywhere, no shadows touching other pieces, no people. Dark pieces need a lighter
rim so they stand out from the background. Landscape image, 1536 × 1024. The pieces:
four ratman shacks built entirely out of other people's doors, front view, each about 200 px wide and
different: brass doors, painted shutters, a red gate, a cupboard; a cave mouth in a mossy hill, framed
with a dozen mismatched doors, about 340 px wide; earth tunnel wall in pieces that join, each about 180
px wide: plain, shored up with bedsteads, covered in clocks all telling different times, with a hole and
eyes in the dark; two seamless floor tiles, trodden earth and earth strewn with buttons and spoons; a
toll barrier made from a broom; a heap of odd boots; a heap of spoons and pans; a heap of letters; a
heap of bells; a heap of clocks; a heap of crystals in eight colours, wet and faintly steaming; the
great pile itself in pieces that join to make a hill, each about 260 px wide: left slope, right slope,
middle with a church organ sticking out, middle with a carriage wheel and nine gauntlets, top with a
throne of stacked chairs; a spring of water welling from under the pile with a rainbow sheen; the same
spring running clear; a sorted row of baskets each holding one kind of thing; a small old sack with a
black academic gown wrapped round something, tied with cord.
```

**Sheet 116, houses, surgery and the physic case, inside** · Attach `sprites/ruins/tileset10_source.png`, `sprites/ruins/tileset12_source.png` and `sprites/ruins/tileset111_source.png` (once it exists) · Save as `sprites/ruins/tileset116_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, perspective and scale as the attached
sheets. Indoors in a shaggy shingle house in a rainy forest: crooked bark-covered posts, plaited wattle
walls, a fire in the middle of the floor, drips caught in bowls, warm and smoky. No glass, no brick,
hardly any metal. Loose separate pieces on a flat #101217 background, at least 16 px gaps between
pieces, no labels, no grid lines, no dividers, no lettering or numbers anywhere, no shadows touching
other pieces, no people. Dark pieces need a lighter rim so they stand out from the background. Landscape
image, 1536 × 1024. The pieces:
a back wall in pieces that join, each about 200 px wide: wattle, wattle with an open hide shutter and
rain outside, with a low door, with shelves of wooden bowls, with hanging smoked eels, with bark capes
on pegs; a side wall piece and a low front wall piece; three square seamless floor tiles, each about 100
px: worn planks, rush matting, trodden earth; a round open hearth with a hanging kettle; a bed like a
big nest of furs in a wooden frame; a table and stools with a pig under it; a loom; barrels of cider and
a bucket; a doctor's porch bench with a rug; a shelf nearly empty, and the same shelf crammed with odd
presents: carved spoons, eggs, knitted things, a smoked eel; a large wall chart of plaited reeds with
little wooden boots pegged to it; a reading stand with one old damp book under a cloth; a chair with
somebody's shape broken through it. Then clear, chunky, readable items for a game screen, each filling a
square of about 140 px: an open leather case with loops for bottles, about 300 px wide; a feather, a lit
candle, the same candle just gone out, a wet nail on a string, a smooth pebble, a chalk slate with a
simple tally on it; a ladle; a pot of jam; eight small stoppered clay bottles, each with a differently
coloured wax seal: red, blue, white, brown, yellow, pale ice-blue, violet, black; a handful of moss, a
bundle of smouldering kelp, a jug of cider, a small singing kettle; a boot upside down, a boot the right
way up.
```

### The Briar (Sylvara's quest, Act III)

**The Briar's thorns** (sheet 55, pieces `wdBriar1`–`3`, `wdBriarWall`, `wdBriarHeart`, `wdBriarRoots1`–`2`,
`wdBriarStain1`–`2`; `overgrow()` in `js/wood_map.js` uses each as soon as it's cut) · today: canes drawn by
`tools/make_briar_placeholders.py` (`sprites/ruins/briar.png`) · attach `sprites/ruins/tileset27_source.png` and
`tileset28_source.png` · save as `sprites/ruins/tileset55_source.png`

```text
Top-down 3/4 view pixel-art game assets in exactly the same style, palette and scale as the attached
sheets (a ground tile is about 100 px, an elven cottage about 220 × 265 px). An enchanted briar that is
swallowing an elven forest: canes as thick as a wrist, dark plum-brown and almost black, long pale
bone-coloured thorns, a few curled dark red leaves, no flowers, no berries. It should look deliberate
and tidy, as if it had been told where to grow. Loose separate pieces on a flat #101217 background,
16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no people, no faces, no
shadows touching other pieces. The pieces:
three clumps of briar growing out of the ground: (1) low and wide, about 190 × 130 px; (2) tall and
narrow, about 150 × 170 px; (3) wide, its canes arching over and rooting again, about 230 × 150 px;
a wall of briar grown straight across a forest path, about 300 × 230 px, seen from the front, so dense
nothing shows through it, its top edge quite level;
a briar heart, about 200 × 220 px: a swollen crimson bulb the size of a barrel, veined, faintly glowing
from inside, held up off the ground in a cradle of thorny canes;
two flat tangles of briar root lying on the ground, seen from above, about 230 × 130 px and
190 × 110 px, thin at the ends, with gaps between the roots;
two flat patches of soured ground, seen from above, about 250 × 170 px and 210 × 150 px: dark damp
earth and dead leaves with a soft, ragged edge that fades to nothing.
```

**A thornling** · today: the goblin recoloured and wound in canes (`sprites/briar/thornling.png`) · attach
`sprites/forest/goblin.png` · save as `sprites/fighters/source/thornling.png` (cut with `python3
tools/cut_fighters.py`, its output folder `sprites/briar/`)

```text
Pixel-art full-body game character in exactly the same style, line weight and shading as the attached
image, on a plain flat black background, nothing else in the picture. Facing right, both feet on the
ground, whole figure visible. A thornling: a goblin-sized creature made of living briar, nobody inside
it. Thin plum-brown canes plaited into arms, legs and a narrow chest, long pale thorns for fingers and
along its back, a small head that is only a knot of canes with two dim red points deep in it, a few
curled dark red leaves. Crouched to run, light on its feet. It should look neatly made, like a basket.
No clothes, no weapon, no text.
```

**A briar-hulk** · today: the orc brute recoloured and wound in canes (`sprites/briar/briar_hulk.png`) · attach
`sprites/forest/orc_bigun.png` · save as `sprites/fighters/source/briar_hulk.png` (cut the same way)

```text
Pixel-art full-body game character in exactly the same style, line weight and shading as the attached
image, on a plain flat black background, nothing else in the picture. Facing right, whole figure
visible, feet on the ground. A briar-hulk: a huge slow creature of living briar, half as tall again as
a man and very broad. Trunk-thick twisted plum-brown canes for arms and legs, its feet spreading into
roots, its hands great knots of thorn, a whole dead sapling caught up in its back, moss and dark red
leaves in the hollows, a dim crimson glow deep in its chest behind the canes. No face, only a dark
gap where one would be. One arm drawn back for a slow heavy blow. No clothes, no weapon, no text.
```

**Ysbail, the Briar Queen** · today: an elf hero figure in midnight and bone (`LOOK` in `js/explore_briar.js`) ·
attach `sprites/sylvara.png` · save as `sprites/briar/ysbail.png` (background removed, 768 px tall, feet on the
bottom edge), with a 256 × 256 close-up of the face as `portraits/small/ysbail.jpg`

```text
Pixel-art full-body game character in exactly the same style, line weight and shading as the attached
image, on a plain flat black background, nothing else in the picture. Facing right, whole figure
visible, feet on the ground. Ysbail, an elf woman, once the Warden of a great wood, three hundred
years rooted in its heart. Tall, very thin, still beautiful, very tired. Silver hair grown into the
thorns behind her so that they make a high crown. A Warden's long coat that was once green, gone the
colour of old bark, mended over and over with thorn for a needle. Plum-brown briar canes run from her
hem into the ground and up one arm; the other hand is quite bare and held out, palm up, as if to quiet
a child. Pale green eyes, wide awake. She is not cruel. She looks like someone who has not been able to
put a thing down. No text.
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

**`backgrounds/brassmouth.jpg`** · for Brassmouth, once its map is built (then add it to `ARENA_MAPS`)

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: a wet
cobbled quay in a severe garrison port, in the manner of old Prussia: rows of dark brick houses with
steep brass roofs gone green, a square bell tower, long red banners with two crossed brass hammers,
black-and-red striped sentry boxes, and beyond them, in the harbour mist, the bare ribs of many
warships being built side by side; foundry smoke, a flat grey dusk, a few warm lamps
```

**`backgrounds/halemouth.jpg`** · for Stillmark's towns, once Halemouth's map is built (then add it to `ARENA_MAPS`): the moment the finders come

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image.
Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand
at the left and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the
middle distance, a calm clear area in the centre for spell effects. Setting: a flagstoned riverside
street in a quiet, devout town at dusk: white limewashed houses with black timbers and steep slate
roofs, every shutter closed, a grey chapel with a smooth cone-shaped spire like a candle-snuffer,
willows and a misty river behind; and along every step and sill, rows of white candles that have all
just lit by themselves with thin, straight, blue-white flames
```

**`backgrounds/grukmoot.jpg`** · for the Tuskholds' towns, once Grukmoot's map is built (then add it to `ARENA_MAPS`)

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image.
Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand
at the left and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the
middle distance, a calm clear area in the centre for spell effects. Setting: a wide ring of trodden
earth on a hilltop at the end of a long red sunset, seven tall standing stones around it, each carved
and painted differently and one of them blank; below, a round town of long log houses with turf roofs
winds down the hill in a spiral of lit windows and cooking smoke; beyond its log walls, endless golden
steppe with burial mounds, and on the far horizon a thin smear of foundry smoke
```

**`backgrounds/gravemarches.jpg`** · for the Gravemarches' towns and roads, once their maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image.
Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand
at the left and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the
middle distance, a calm clear area in the centre for spell effects. Setting: a wide paved road through
flat grey fields ploughed in perfectly straight rows, knee-deep in white mist, under a pale cold moon;
tiny green lamps far off among the rows; leafless black trees with crows; behind them a silent city of
tall, narrow, black gothic houses and spires standing on steps of old bone-white stone, with one or two
dim yellow windows.
```

**`backgrounds/palesteps.jpg`** · for the roof of the Pale Steps, the ziggurat · Attach `backgrounds/ruins.jpg`

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached image.
Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand
at the left and right. No people, no creatures, no text. Moody, slightly dim, the most detail in the
middle distance, a calm clear area in the centre for spell effects. Setting: the flat roof of an ancient
ziggurat of worn bone-white stone on a night with no moon and a great many stars; a carved ring of the
moon's phases in the floor; at the back, a tall black iron frame with four great bronze bells in it,
faint green light running along their rims; low broken white pillars at the edges, and far below, misty
grey fields to the horizon.
```

**`backgrounds/lumen.jpg`** · for the Hierarchy's towns, and the Meetings in the Court of Meetings, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image, but
BRIGHTER and warmer. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two
duelling wizards will stand at the left and right. No people, no creatures, no text, no real religion's
symbols. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: the paved duelling court of a holy city high in the mountains, early golden light; low white
walls with rows of bronze drums on either side, strings of small flags in twelve bright colours
overhead; beyond them a white city climbing a single great hill in steps, with leaning whitewashed
walls, deep red bands, black-framed windows and one gilded roof with a silver eight-pointed star at the
very top; tawny hills, far snow peaks and an enormous clear blue sky.
```

**`backgrounds/lampriver.jpg`** · for the Night of Lamps, and the delta at Seaward, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image, but
BRIGHTER and warmer. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two
duelling wizards will stand at the left and right. No people, no creatures, no text, no real religion's
symbols. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a wide stone landing by a calm broad river after sunset, deep blue dusk with the first stars;
thousands of small paper lamps floating away on the dark water in a slow golden curve toward the
horizon, their light doubled in it; tall reeds and white houses on stilts with lit windows along the far
bank, strings of small flags still in the air.
```

**`backgrounds/duskwood.jpg`** · for the wood above, and Duskmoor, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no creatures, no
spiders or webs, no text. The most detail in the middle distance, a calm clear area in the centre for
spell effects. Setting: a clearing in a vast black forest where it is always evening: trunks as wide as
houses, a few very pale straight birches, blue-green shelf fungus and white glowing bell-flowers along
the edges, low mist; one iron road lamp burning warm at the left, a round pale-bark tower with a lit
lamp far back; and a band of dull rose sunset low between the trees that looks as though it has been
there for ever.
```

**`backgrounds/umbral.jpg`** · for Umbral Hollow and the duel in the Hollow, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no creatures, no
spiders or webs, no text. The most detail in the middle distance, a calm clear area in the centre for
spell effects. Setting: a wide pale plank platform in an immense cavern; behind it tiers of tall hanging
houses like silk lanterns, glowing plum, teal and rose, joined by rope bridges with tiny lamps; in the
centre between them a huge dark empty space in the shape of a vanished tree's roots, edged with pale
root ends, with one soft shaft of rose evening light falling down it from far above.
```

**`backgrounds/concord.jpg`** · for the Concord's towns and roads, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no golems, no
text or numbers. The most detail in the middle distance, a calm clear area in the centre for spell
effects. Setting: a wide pale-brick quayside in a neat, clever canal city at dusk: tall narrow cream-
glazed houses with bands of blue-and-white tiles, huge lit windows and copper pipes, all perfectly
straight, along both sides of a still canal; lightning lamps, glass globes with a tiny violet bolt, just
coming on; and behind, impossibly, the canal climbing a hill in broad glassy blue steps, with a barge
halfway up. A big clean evening sky.
```

**`backgrounds/lockford.jpg`** · for the fight with the Regulator at Lockford, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no golems, no
text or numbers. The most detail in the middle distance, a calm clear area in the centre for spell
effects. Setting: a broad brick lock-side in the grey light of early morning, wet and strewn with weed:
behind it a huge canal of stepped water that ought to climb the hill has begun to fall down it, white
water pouring over the brick steps and through a wide broken wall; heavy wooden lock gates straining;
unlit glass street lamps; tiled houses at the foot of the hill in danger below. Dramatic, but clear
rather than dark.
```

**`backgrounds/gimbaldry.jpg`** · for Gimbaldry's towns and roads, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a broad flagstone lakeside in a high mountain town of gnomes, clear bright morning: a still
turquoise lake that mirrors everything; beyond it carved toffee-coloured wooden houses with painted
shutters and flower boxes stacked up a steep green mountainside in terraces, joined by stairs and
baskets on ropes; waterfalls, snow peaks above, one airship moored at a mast at the very top. Kettles
steam on the café tables and there is nobody at all about, though in the lake's reflection the terraces
look faintly crowded.
```

**`backgrounds/airdeck.jpg`** · for fights aboard an airship, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: the long scrubbed wooden deck of a gnome airship high above the clouds at sunset, seen from the
side: a carved rail along the back, ropes rising out of the top of the picture to the shadowed belly of
a huge patched silk gasbag, a small brass-fitted ship's wheel to one side, lanterns swinging; beyond the
rail an ocean of gold and rose cloud with a few dark mountain tops standing up out of it like islands.
```

**`backgrounds/greatspine.jpg`** · for fights on the Greatspine's crossings, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a high mountain pass in hard grey light: a broad shelf of wind-packed snow and broken dwarf
paving; behind it a gorge full of cloud, black pines, a ruined signpost, and range after range of
enormous jagged peaks, one of which, if you look for a while, is the shoulder of something asleep.
Spindrift blowing off the ridges.
```

**`backgrounds/deepgate.jpg`** · for the Deepgate, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a wide paved shelf before an immense grey granite cliff at night, lightly falling snow, a full
moon: dozens of small square hatches in the cliff glow blue-white in dead straight rows, one colossal
plain stone gate stands open by a cart's width, and along the foot of the cliff runs a hushed night
market of dark awnings and little glass lamps. No torches. The snow on the ground is pale and swept
clean.
```

**`backgrounds/lowway.jpg`** · for the low way under the mountain, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a vast abandoned underground road of straight-cut dwarf granite: a pale, worn stone floor;
behind it square pillars marching off into the dark, one huge round claw-marked burrow broken through
the side wall, a few old lamps glimmering blue, a white ring painted on a bricked-up door, and far back
many small yellow pairs of eyes. Lit well enough in the foreground to see by.
```

**`backgrounds/wyrmreach.jpg`** · for Wyrmreach's towns and roads, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a broad circular landing-place of black and dusty-rose paving on a high terrace in warm late
sunlight: beyond it steep hills cut into hundreds of green steps of vines and apricot trees, tall square
banded stone towers on every shoulder, bath-house domes steaming, a great smoking volcano at the end of
the view, and far off, small against the sky, one western dragon gliding.
```

**`backgrounds/emberthrone.jpg`** · for the Ember Throne, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a colossal cavern inside a volcano, open to the evening sky far above: a wide smooth ledge of
pale warm stone in front; beyond it a glowing lake of fire and in its middle a huge black rock, and on
the rock, half in shadow and as big as a cathedral, an ancient red-gold western dragon lying with head
raised and wings folded, watching. Tall seated stone dragons along the walls, crimson banners stirring
in the heat, scorched giant cushions.
```

**`backgrounds/freeports.jpg`** · for the Free Ports' towns and roads, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a broad white limestone quay in bright morning light: beyond it a narrow channel of brilliant
blue water with sails going through, crossed by a street of old wooden hulks moored side by side with
awnings and little shops on their decks, and on the far bank a steep city of apricot, blue, rose and
lemon houses with upturned hulls for roofs and galleon sterns built into their fronts.
```

**`backgrounds/saleroom.jpg`** · for the Old Customs House, for the sale, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a grand, shabby old customs hall by afternoon light through tall salt-stained windows: a wide
clear floor of worn white stone, benches pushed back to the sides, a high carved auctioneer's rostrum at
the far end with one large old sea-stained book on a velvet cushion before it, ships' figureheads
leaning out from the walls between the windows as if listening, dust in the sunbeams.
```

**`backgrounds/westmarch.jpg`** · for the Westmarch's towns and roads, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a broad clearing of pale wet planks and moss in soft silver rain light: beyond it a tiny old
town of tall shaggy silver-shingle roofs that come down nearly to the ground, thick with moss and ferns
and raised on mushroom-shaped stones, smoke seeping through them, a line of gateposts each with a boot
upside down on top, and behind, colossal moss-hung trees fading into mist.
```

**`backgrounds/heap.jpg`** · for the ratmen's Heap, once the maps are built (then add it to `ARENA_MAPS`) · Attach `backgrounds/ruins.jpg`

```text
Painterly fantasy battle backdrop in the same style and level of finish as the attached image. Wide
16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards will stand at
the left and right, light enough that dark-robed figures show up against it. No people, no text or
numbers. The most detail in the middle distance, a calm clear area in the centre for spell effects.
Setting: a vast earthen cavern under a hill with a trampled floor of pale dust, buttons and spoons:
behind it, rising out of sight into the dark, a mountain of stolen things from every country, boots,
bells, clocks, chairs, flags, letters, a church organ, a carriage wheel, with crystals of eight colours
smouldering, frosting, sparking and dripping among them, small private storms drifting round its upper
slopes, and at the very top a throne of stacked chairs. Lit by dozens of mismatched stolen lamps. No
skulls.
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
