# Art prompts: Gilden

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

## Gilden's apothecary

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

## Thessaly's quest (The Gilded Daughter)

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

## Gilden's householders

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
