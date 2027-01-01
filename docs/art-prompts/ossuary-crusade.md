# Art prompts: The Ossuary Crusade

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

Everything in `js/catacomb.js` is drawn on the canvas until its art arrives; each piece in the game is in the
placeholder registry (`js/placeholders.js`, ids `cc_*`), and the game uses the real file once it's at the
registry's path. Figures come on flat green (or black, for the glowing dead): save them in
`sprites/catacomb/source/` and a cutter (written when the first arrive, like `tools/cut_fighters.py`) makes
the transparent file the game reads. Rows marked *planned* are for parts not built yet
(`docs/catacomb-design.md`, Build order). The same prompts, with copy buttons, are on the Ossuary Crusade
art page (an Artifact).

## The lance from above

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

## The dead from above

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

## The Order, front-on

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

## The catacomb's tiles

**Format:** One sheet of loose pieces, every tile square, seen from straight above. Save as `sprites/catacomb/tiles_source.png`; a cutter is written when it arrives.

**Shared prompt** (attach `sprites/ruins/tileset24_source.png` and `sprites/ruins/tileset10_source.png`; replace `[DESCRIPTION]`):

> Pixel-art game tiles for a top-down tactics game, seen from DIRECTLY ABOVE (not a 3/4 view), in the same pixel-art style, palette and stonework as the attached sheets. Loose separate pieces on a flat #101217 background, 16 px gaps between pieces, no labels, no grid lines, no dividers, no text, no shadows touching other pieces. Every floor and wall tile exactly square, about 128 × 128 px. The pieces: [DESCRIPTION]

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `sprites/catacomb/tiles_source.png` (placeholder `cc_tiles`) | Catacomb tile sheet: floor, ossuary wall, rock, shafts, the shrine and more | drawn on the canvas (`buildMapCanvas` in `js/catacomb.js`) | `buildMapCanvas()` in `js/catacomb.js` | four catacomb floor flagstone tiles (worn, one cracked, one with a small drain); two tiles of solid rough black rock (the top of solid rock); four ossuary wall tiles seen from above (the tops of walls built of stacked bones, rows of skulls in niches); a grave shaft tile (a round black pit with a broken stone lip and faint green mist rising); a small shrine of the Hierarchy (a white stone altar slab inlaid with a gold eight-pointed star); a rubble tile; a heavy wooden door seen from above, shut, and the same door open; an iron brazier, unlit and lit; stone stairs going down; a flooded floor tile; a ring of glowing blue glyphs on the floor (the landing point) |

## Painting

**Format:** A painting, portrait 3:4, cut down to a 600 × 800 JPEG like the loading screens.

**Shared prompt** (attach `backgrounds/splash.jpg`; replace `[DESCRIPTION]`):

> A painterly dark-fantasy loading-screen illustration in the same style, palette and lighting as the attached image. Portrait, 3:4. [DESCRIPTION]. Leave the bottom fifth calm and dark (a progress bar and a line of text go there) and the top fifth fairly plain (a title may go there). No text, no logo, no UI, no border. Rich, atmospheric, a single clear focal point.

| File | What | Stands in now | Used by | [DESCRIPTION] |
|---|---|---|---|---|
| `backgrounds/loading_catacomb.jpg` (placeholder `cc_loading`) | The lance in the bone corridor: the painting behind the setup screen (and a loading screen later) | a dark blue gradient | `showSetup()` in `js/catacomb.js` | Five huge knights in bulky ivory-white and gold plate, gold eight-pointed stars on their pauldrons, advance down a narrow catacomb corridor walled with skulls and stacked bones; the crystal tips of their staves throw cold blue-white light ahead, one bolt streaking away like a falling star; at the far end of the light, pale green-white ghosts with reaching hands gather in the dark, and a censer swings orange at the back of the line |
