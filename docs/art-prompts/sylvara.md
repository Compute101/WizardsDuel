# Art prompts: The Moriquende and Sylvara's quest

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

## The walkable wood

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

## Galewood and Briar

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

## The Briar (Act III)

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
