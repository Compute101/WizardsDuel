# Art prompts

Art the game still wants, a file for each place in `docs/art-prompts/`. Every prompt is **complete and ready to
paste**: on GitHub each grey block has a **copy button** in its top-right corner. Above each block: what to attach as
style references (that matters more than any wording) and where to save the result. When art arrives, drop the file
where it says and tell Claude; then its entry moves to [the archive](art-prompts-archive.md) (done art and the prompts
that made it).

## The game now (something is standing in)

| File | What's in it | Prompts |
|---|---|---|
| [The wayside inns](art-prompts/inns.md) | the inns' keepers and players, and the smiths | 19 |
| [Spelljacks and companion fighters](art-prompts/companions.md) | nothing wanted now (all six are in; the next Spelljacks go here) | 0 |
| [Wrenford](art-prompts/wrenford.md) | its householders | 10 |
| [Hollowmere](art-prompts/hollowmere.md) | its householders, and Hester Ashby | 16 |
| [Gilden](art-prompts/gilden.md) | nothing wanted now but Thessaly's quest's topper and a portrait (no prompts yet) | 0 |
| [Anvilmoot and Stonedeep](art-prompts/anvilmoot.md) | the runesmith, the Varg traders, its householders, the Spine expedition's backdrop, Stonedeep's gatehouse | 27 |
| [The Arena: the Xangar's women](art-prompts/arena.md) | the three women repainted | 3 |
| [The Moriquende and Sylvara's quest](art-prompts/sylvara.md) | the walkable wood's sheet, the quest's people and topper, the Briar | 10 |
| [Durin's quest: the Ledger of Grudges](art-prompts/durin.md) | its people and topper | 3 |
| [The travellers](art-prompts/travellers.md) | people from one country met in another | 12 |
| [The Ossuary Crusade](art-prompts/ossuary-crusade.md) | the lance, the dead, the plate, tiles, painting | 17 |

## The Mainland (not built yet, except the Free Ports' Counting House)

| File | What's in it | Prompts |
|---|---|---|
| [The Brazen Dominion](art-prompts/dominion.md) | people, tilesets, backdrops | 13 |
| [Stillmark](art-prompts/stillmark.md) | people, tilesets, backdrops | 14 |
| [The Tuskholds](art-prompts/tuskholds.md) | people, tilesets, backdrops | 18 |
| [The Gravemarches](art-prompts/gravemarches.md) | people, tilesets, backdrops | 23 |
| [The Lumen Hierarchy](art-prompts/lumen.md) | people, tilesets, backdrops | 24 |
| [Velumbra](art-prompts/velumbra.md) | people and monsters, tilesets, backdrops | 24 |
| [The Concord](art-prompts/concord.md) | people and golems, tilesets, backdrops | 26 |
| [Gimbaldry](art-prompts/gimbaldry.md) | people, tilesets, backdrops | 24 |
| [The Greatspine](art-prompts/greatspine.md) | people and monsters, tilesets, backdrops | 36 |
| [Wyrmreach](art-prompts/wyrmreach.md) | people and dragons, tilesets, backdrops | 30 |
| [The Free Ports](art-prompts/free-ports.md) | people, tilesets, backdrops | 27 |
| [The Westmarch](art-prompts/westmarch.md) | people, tilesets, backdrops | 30 |

## Ideas

| File | What's in it | Prompts |
|---|---|---|
| [More art](art-prompts/more.md) | odd stand-ins, Wenna and the gleaners, duel backdrops, the Wound, the creator, the introduction, badges, minigame backdrops | 32 |
| [Races, creatures and Greater Elementals](art-prompts/creatures.md) | new races, monsters and bosses; not in the game yet | 24 |

## How it works

**The placeholder registry** (`js/placeholders.js`, used by Gilden, the Ossuary Crusade and others): each entry names the exact file the real art goes to. Drop
the file there and the game uses it on the next load, with no code to change; a map piece is used once its sheet
is cut and the map rebuilt (`node tools/build_maps.js`). `node tools/placeholders.js todo` lists what's still
standing in; `?placeholders` on the game's URL tags stand-in people on the map in pink.

Generate **one figure at a time**. People come on a **flat pure green (#00FF00) background**, which the cutting
tools key out (keep green off the figures); fighters and creatures on **black**.

When art arrives: tilesets go in `sprites/ruins/` as `tileset<N>_source.png`, hero figures in `sprites/hero/source/`,
fighters and people in `sprites/fighters/source/` or `sprites/folk/source/`. Then ask Claude to cut them and wire them in.

**Tileset numbers:** `tileset<N>_source.png` must be a number nobody has. **55, 56 and 57 clash:** the Dominion's kit
asks for 55 (the Briar's too) and 56, and Stillmark's for 57, but 56 and 57 are the Delve's sheets, in the game already.
Give those three new numbers before making them.

**Adding a prompt:** put it in the file for its place (a new file goes in the tables above), whole, in its own
` ```text ` block, and register the stand-in in `js/placeholders.js`.

## The shared prompts

### A person

**Format:** full body, three-quarter view facing right, feet flat on the bottom edge, about 768 px tall, pixel
art in the house style, painted in their final colours. Save as `sprites/folk/source/<file>`; Claude cuts them.
A new person uses this prompt, with the description where the brackets are:

**The people prompt** · Attach `sprites/folk/source/old_eldrin.png` and `sprites/folk/source/old_witch.png` as style references

```text
Pixel-art full-body sprite in exactly the same style, scale, pose conventions and level of detail as
the attached two wizards: three-quarter view facing right, feet flat at the bottom of the image.
This is [DESCRIPTION]. A human, ordinary proportions. Hard pixel edges, no glow halo around the
figure. Plain flat pure green (#00FF00) background, nothing else in the picture, no text, no shadow
on the ground. No green anywhere on the figure. Portrait image, the figure about 768 pixels tall.
```

### A tileset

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

### A battle backdrop

**Format:** a painting, 1672 × 941 JPEG, saved as `backgrounds/<name>.jpg`. Attach `backgrounds/ruins.jpg`. A new
one uses this prompt with the setting where the brackets are:

**The backdrop prompt** · attach `backgrounds/ruins.jpg`

```text
Painterly dark-fantasy battle backdrop in the same style, palette and lighting as the attached
image. Wide 16:9, 1672 × 941. A flat, open floor across the bottom third where two duelling wizards
will stand at the left and right. No people, no creatures, no text. Moody, slightly dim, the most
detail in the middle distance, a calm clear area in the centre for spell effects. Setting: [SETTING]
```

## Old section numbers

The prompts used to be one long file, and comments in the code still give its section numbers. Any not here (1c to 1h,
1s for the Delve, 5a, 5g) are in the archive.

| Section | Now in |
|---|---|
| 1i, 1i2 | `art-prompts/inns.md` |
| 1i2b, 1i3 | `art-prompts/companions.md` |
| 1q | `art-prompts/wrenford.md` |
| 1r, 1n | `art-prompts/hollowmere.md` |
| 1j, 1l, 1k3 | `art-prompts/gilden.md` |
| 1k, 1k2, 5h | `art-prompts/anvilmoot.md` |
| 1m | `art-prompts/arena.md` |
| 1t (Galewood), 2 | `art-prompts/sylvara.md` |
| 1u (Ledger) | `art-prompts/durin.md` |
| 1z2 | `art-prompts/travellers.md` |
| 1o, 2 | `art-prompts/dominion.md` |
| 1p, 2 | `art-prompts/stillmark.md` |
| 1q2, 2 | `art-prompts/tuskholds.md` |
| 1r2, 2 | `art-prompts/gravemarches.md` |
| 1s, 2 | `art-prompts/lumen.md` |
| 1t (Velumbra), 2 | `art-prompts/velumbra.md` |
| 1u (Concord), 2 | `art-prompts/concord.md` |
| 1v, 2 | `art-prompts/gimbaldry.md` |
| 1w, 2 | `art-prompts/greatspine.md` |
| 1x, 2 | `art-prompts/wyrmreach.md` |
| 1y, 2 | `art-prompts/free-ports.md` |
| 1z, 2 | `art-prompts/westmarch.md` |
| 3 | `art-prompts/ossuary-crusade.md` |
| Part 2: 4, 5e | `art-prompts/creatures.md` |
| 4; Part 2: 1, 3, 5c, 5f | `art-prompts/more.md` |
