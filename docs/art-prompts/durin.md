# Art prompts: Durin's quest: the Ledger of Grudges

[All the art prompts](../art-prompts.md) (how to use them, and the shared prompts).

Two people and one staff topper for `js/explore_durin.js` (ids in `js/placeholders.js`). People go to
`sprites/folk/source/<id>.png`; Claude cuts them with `python3 tools/cut_townsfolk.py <id>` (adding a face box to its
`FACES`) into `sprites/folk/<id>.png` and `portraits/small/<id>.jpg`.

**Dagna Tolvar** · today: the Delve crew's mason, grey-haired · attach `sprites/folk/am_thane.png` and `sprites/folk/am_rider.png` · save as `sprites/folk/source/dur_tolvar.png`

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

**Kael Ironvein** · today: the Delve crew's miner, white-haired, half of him turned grey · attach `sprites/durin.png` and `sprites/mine/mine_stonewake.png` · save as `sprites/folk/source/dur_kael.png`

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
