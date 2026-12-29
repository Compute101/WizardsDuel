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

## 1o. Anvilmoot's householders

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

## 1p. Gilden's householders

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
```

## 1s. The Stoneheart Delve's painted graphics (the minigame)

The Delve's painted look (☰ → Graphics, `js/mine_art.js`) already has its rock, walls, doors, stairs, furniture,
Durin, the soldiers and the elementals. This is what's still missing. Best value first: **the crew**, then **the
goods**, then **the diggings**. The crew walk about your finished Delve in Explore too, so they'd be seen up close
there. When art arrives Claude cuts it and joins it up (`ITEM`, `crop`, `ore` and `dwarfImg` in `js/mine_art.js`).

### The crew

**Standing in now:** the character creator's dwarf figures in a robe of the trade's colour, so miners look like
wizards in grey robes. They're shown small (about 30 to 60 px), so each trade needs one **big, obvious tool** and one
main colour. Each picture holds a man and a woman; Claude splits them, and changes hair and skin for variety.
Soldiers already have their art.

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

### The goods (sheet 56)

**Standing in now:** a coloured dot for most of them; ale, barley, planks, logs, stone and mushrooms borrow big
Explore pieces. Shown as small as 12 px, so each needs one clear shape and one strong colour. **Pieces, in order:**
`dvItemBlock`, `dvItemStone`, `dvItemCopper`, `dvItemTin`, `dvItemCoal`, `dvItemIron`, `dvItemLimestone`, `dvItemSilver`, `dvItemGems`, `dvItemGalestone`, `dvItemGold`, `dvItemHeartsilver`, `dvItemObsidian`, `dvItemBronze`, `dvItemBarley`, `dvItemFood`, `dvItemMeal`, `dvItemAle`, `dvItemWater`, `dvItemBucket`, `dvItemCapwood`, `dvItemPlank`, `dvItemPick`, `dvItemHammer`, `dvItemIronhammer`, `dvItemAirhammer`, `dvItemMail`, `dvItemRune`, `dvItemSilverrune`.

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

### The diggings (sheet 57)

**Standing in now:** barley, props, water and magma are the plain graphics drawn on the painted map; ore is cut-gem
shapes in code; soil is tinted stone; the well is Anvilmoot's and the drain a town drain. **Pieces, in order:**
`dvBarleyYoung`, `dvBarley`, `dvDeepcapsYoung`, `dvTimbercapYoung`, `dvProp`, `dvPropOld`, `dvWell`, `dvDrain`, `dvSoil1`, `dvSoil2`, `dvObsidian1`, `dvObsidian2`, `dvFloorSoil`, `dvFloorRough`, `dvWater`, `dvMagma1`, `dvMagma2`, then the ore veins `dvOreCopper`, `dvOreTin`, `dvOreCoal`, `dvOreIron`, `dvOreLimestone`, `dvOreSilver`, `dvOreGems`, `dvOreGalestone`, `dvOreGold`, `dvOreHeartsilver`.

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

---

## 1t. Galewood and Briar (Sylvara's quest)

Four people and one staff topper for `js/explore_sylvara.js` (ids in `js/placeholders.js`). People go to
`sprites/folk/source/<id>.png`; Claude cuts them with `python3 tools/cut_townsfolk.py <id>` (adding a face box to its
`FACES`) into `sprites/folk/<id>.png` and `portraits/small/<id>.jpg`.

**Grunna Barkcleaver** · today: the orc warchief · attach `sprites/forest/orc_warboss.png` and `sprites/forest/orc_bigun.png` · save as `sprites/folk/source/syl_grunna.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Grunna Barkcleaver, an orc woman of about fifty who runs a band of tree-fellers: broad, heavy
in the shoulder, green-skinned, iron-grey hair in one thick plait, small tusks, one of them capped in brass. A
scarred leather apron over a sleeveless wool shirt, a coil of rope at her hip, sawdust to the elbow, a stub of
carpenter's pencil behind her ear. A long two-handed felling axe, well kept, rests on her shoulder. She is a
working gang boss, not a warrior: shrewd, tired, waiting for you to finish talking.
Hard pixel edges, no glow halo around the figure. Plain flat pure magenta (#FF00FF) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Pellinor Gusk** · today: Gilden's gnome at the Sky Office · attach `sprites/gilden/gd_sky.png` and `sprites/gilden/gd_harbour.png` · save as `sprites/folk/source/syl_gusk.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Pellinor Gusk, a gnome surveyor in a merchant house's pay, very small, thin and precise, about
sixty: a neat burgundy frock coat with muddy hems, a waistcoat with too many pockets, wire spectacles pushed up on
a bald head with white tufts over the ears, tall gaiters. He hugs a clipboard to his chest with one arm and holds a
folding brass measuring rule in the other hand like a sword. He looks as if he has not slept in a tent before.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Old Skrit** · today: the goblin · attach `sprites/forest/goblin.png` · save as `sprites/folk/source/syl_skrit.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Old Skrit, a goblin grandmother of about a hundred who runs a warren: tiny, bent, very wrinkled
green skin, enormous ears with notches in them, two teeth. A battered felt hat with a big wooden spoon stuck
through it, layers of patched sacking and a stolen lace collar, a string of odd keys round her neck. She holds a
brand new shining steel hatchet in both hands, proudly, like a baby. Sly, pleased with herself, not frightening.
Hard pixel edges, no glow halo around the figure. Plain flat pure magenta (#FF00FF) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Ysbail, freed** · today: the Briar Queen as painted in js/explore_briar.js · attach `sprites/sylvara.png`, and `sprites/briar/ysbail.png` if that is done · save as `sprites/folk/source/syl_ysbail.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Ysbail, an elf woman who was the Warden of a great wood and has just been cut out of its heart
after three hundred years: very thin and frail, long silver hair cut roughly short, a borrowed green wool shawl over
a plain linen gown, bare feet, thin pale scars like bramble scratches round her wrists and throat. Pale green eyes.
One hand holds the shawl closed; a blackbird sits on the other. She looks very tired and very interested.
Hard pixel edges, no glow halo around the figure. Plain flat pure magenta (#FF00FF) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The galewood staff topper** · today: a slice drawn by `tools/make_galewood_topper.py` · attach
`sprites/hero/toppers/crystal.png` and `sprites/hero/toppers/crook.png` · save as
`sprites/hero/toppers/source/galewood.png` (then `python3 tools/cut_toppers.py`)

```text
Pixel-art game item in exactly the same style, scale and level of detail as the attached staff heads: the
head of a wizard's staff, seen straight on, nothing else in the picture. A thick round slice of galewood, a
rare dark-gold timber with growth rings as fine as thread, the bark still on its edge, held upright between two
living roots that curl up from the staff's neck and round it. A small bright blue light burns at the very centre of
the rings and catches the inner ones. Below it a plain gold collar, then a short straight brown wooden neck running
to the bottom edge of the image. Hard pixel edges, plain flat pure green (#00FF00) background, no green on the
item, no text, no shadow. Portrait image, the item about 650 pixels tall.
```

## 1u. The Ledger of Grudges (Durin's quest)

Two people and one staff topper for `js/explore_durin.js` (ids in `js/placeholders.js`). People go to
`sprites/folk/source/<id>.png`; Claude cuts them with `python3 tools/cut_townsfolk.py <id>` (adding a face box to its
`FACES`) into `sprites/folk/<id>.png` and `portraits/small/<id>.jpg`.

**Dagna Tolvar** · today: a painted dwarf figure · attach `sprites/folk/am_thane.png` and `sprites/folk/am_rider.png` · save as `sprites/folk/source/dur_tolvar.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Dagna Tolvar, a dwarf woman of about sixty who judges other people's
work for a living: short, square and very upright, steel-grey hair scraped into two tight coiled plaits, small round
spectacles, a face that has just found something. A plain, spotless charcoal wool coat to the knee with bone
buttons, a leather belt hung with a plumb line, a set square and a folding rule, stout polished boots. She holds a
large writing slate against one forearm and a stick of chalk poised over it. Severe, fair, not unkind.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**Kael Ironvein** · today: a painted old dwarf, half of him turned grey · attach `sprites/durin.png` and `sprites/mine/mine_stonewake.png` · save as `sprites/folk/source/dur_kael.png`

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached figures: three-quarter view facing right, whole figure visible, feet flat at the bottom of
the image. This is Kael Ironvein, a dwarf miner and rune-binder shut under a mountain
for three hundred years until the rock grew into him: broad and taller than a dwarf should be. The half of him
nearer us is an old dwarf, pale, long white beard in worn plaits, the rags of an ancient miner's leather coat. The
other half, split down a ragged line through face, beard and chest, is dark basalt: one arm a heavy stone fist, one
eye a small steady amber light, the beard on that side carved and still, with thin seams of dull gold and a few pale
crystals at the shoulder. Bare feet, one flesh, one stone. Patient, wary and very sad, not a monster.
Hard pixel edges, no glow halo around the figure. Plain flat pure green (#00FF00) background, nothing else in the
picture, no text, no shadow on the ground, and none of the background's colour anywhere on the figure.
Portrait image, the figure about 768 pixels tall.
```

**The rune-stone staff topper** · today: a stone drawn by `tools/make_runestone_topper.py` · attach
`sprites/hero/toppers/crystal.png` and `sprites/hero/toppers/crook.png` · save as
`sprites/hero/toppers/source/runestone.png` (then `python3 tools/cut_toppers.py`)

```text
Pixel-art game item in exactly the same style, scale and level of detail as the attached staff heads: the
head of a wizard's staff, seen straight on, nothing else in the picture. A thick rough round of dark basalt, chipped
at the edges because it was broken out of the middle of an old stone door. Cut deep in its face is a dwarven maker's
mark: a heart with a single stroke running down through the bottom of it and splitting like a root. Bright blue
light lies in the cut. A three-fingered claw of black iron grips the stone from below. Under it a plain gold collar,
then a short straight brown wooden neck running to the bottom edge of the image. Hard pixel edges, plain flat pure
green (#00FF00) background, no green on the item, no text, no shadow. Portrait image, the item about 650 pixels tall.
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

Replaced by **1s** in Part 1: the Delve now has a painted look in Explore's style, so the old straight-overhead
sheets asked for here no longer fit.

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
