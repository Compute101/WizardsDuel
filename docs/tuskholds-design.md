# The Tuskholds

Status: **designed, nothing built (December 2026).** Part of the Mainland (`docs/mainland-design.md`). Already in the
game: the three Tusk March maps and the Tuskholders' soldiers (`docs/frontlines-design.md`), the Xangar pit at the Red
Wallow (`docs/arena-design.md`), and sheets 39 and 51.

**The user's:** orcs who have settled down, in walled towns and family smallholdings (pigs, boars, vegetables); good
steel, well made, with ceremonial bone and fur over it; their own faith; magic is mystical and passed on by word of
mouth, never taught in a university; friends with Wyrmreach; attacked by the Dominion because they're orcs; six
tribes, none to be given up, with the moderate Urth on top; its own building style and land, blending near borders.
**The player should come to feel for the orcs.** Everything else here is Claude's draft, and names are placeholders.

## The look

The warm country. After the Dominion's ruled lines and Stillmark's closed shutters, this one is loud, muddy, smells of
bread and pigs, and leaves its doors open.

- **Buildings:** long, low houses of split logs on fieldstone, **turf roofs with flowers and the odd goat on them**, a
  carved boar's head over the door, tusk-shaped posts, iron bands. All of it matches sheet 39. Red spirals painted by
  the family who live there, a new one each year, so an old house is covered in them.
- **Every town is a spiral.** One street winds round and inward from the gate to the shrine at the middle, with the
  oldest houses furthest in. The Dominion builds a grid and Stillmark follows its rivers; here you're always walking
  round something. Steep **pig-stairs** cut across between the turns for anyone in a hurry.
- **Land:** dry gold steppe under an enormous sky. Smallholdings behind wattle fences near the towns, then grass to
  the horizon, burial mounds, tall ancestor-stones, herds and dust.
- **Light and sound:** long red evenings, cooking fires, frame drums. Someone is always singing the same tune as they
  work, one line further on.

### The six tribes

Looks come from the user's old game Moriquende Mardi (its orc colours, hats and attributes). There the Kold were the
quickest and the least sturdy; the Xangar the strongest, the toughest **and the cleverest**.

| Tribe | Look | Where | What they're like |
|---|---|---|---|
| **Urth** | green skin, brown eyes, brown and tan, fur hats and wolf pelts | **Grukmoot, Steppegate** and most farms | the moderates, in charge and a bit pleased about it. Patient, stubborn, slow to decide |
| **Xangar** | red skin, and horns on the men (the old game's, kept in the portraits, which the user wants; the painted men have them too), black cloaks, skull hats | **Redtusk**, and the Red Wallow | the old ways: a good fight, then a drink. People think they're stupid, and lose money to them |
| **Kold** | teal skin, pale blue eyes, light grey cloaks, turquoise shoulders, wolf pelts | **Tuskhaven** | lean, quick, quiet northerners: ice-fishers and sailors |
| **Xanthus** | fawn skin, dark grey eyes, mustard-yellow cloaks, skull hats | **Easthold** | the steppe drovers, who live in tents and think a wall is a sad thing to own |
| **Nekro** | bone-white skin, black hair, yellow eyes, pale cloaks and cream shoulders. **The vampires are the other way round:** black skin, white hair | **Saltmarket** | they keep their dead in salt and talk to them. Kind, formal, a little morbid |
| **Daimon** | purple skin, light green snake's eyes, magenta and burnt orange, skull hats | **Dawnport** | dreamers and lamp-keepers who say there's something past the Eastern Ocean, and that it's awake |

Only the **Xangar's men** have horns of their own (burnt orange; the user's, December 2026). On every other tribe the horns are on hats and helmets.

**Crowds:** the eight pit figures as first painted can be recoloured for any tribe, skin and cloth (`TRIBES` in
`tools/cut_arena.py`); the Xangar's men have their own horned pictures now.

### Orcs for hire

The user's idea (December 2026): plain, nameless-to-the-story orc fighters you can hire in the Tuskholds to join your
party. **As built:** `js/explore_hire.js`, at the Red Wallow until there are towns to put them in: three at a time from
any tribe, new faces every three days, 1 crown for a recruit, 32 shillings for a veteran, 2 crowns 10 for an elite, paid
once. They keep their wounds, never level, and die for good, like any hireling. Each says hello as their tribe would.
**When a town is built**, add its map to `PLACES` there with its spots and mostly its own tribe: Grukmoot and Steppegate
Urth (Grukmoot's Six Doors, every tribe), Redtusk Xangar, Tuskhaven Kold, Easthold Xanthus, Saltmarket Nekro, and
vampires at its night market, Dawnport Daimon.

The same seven sorts also search Corvanthe for spill as roaming warbands (`js/explore_bands.js`, `roam`).

### Near the borders, and across so much land

| Town | What creeps in |
|---|---|
| **Steppegate** (the Dominion) | dark brick patches in the log wall, taken from a Dominion fort that isn't there any more; a sheet of brass roof for a pig trough; mud and stakes toward the March. Its mirror is **Ironford**; the two share sheet 66 |
| **Tuskhaven** (the Wolf Sea) | tarred boards, boats turned over for roofs, grey shingle, pines, sea ice in winter; Varg traders ashore |
| **Redtusk** | red clay, thorn trees, thatch like the Wallow's |
| **Saltmarket** (the Salt Sea) | white salt flats, reed boats, houses built of salt blocks |
| **Easthold** | nothing but grass; more tents than houses |
| **Dawnport** (the Eastern Ocean) | cliffs, violet dusk, tall lamp-poles |
| **The road south** (Wyrmreach) | black and rose banded stone on the waystations. Wyrmreach's Ashpass is the border town: sheet 104 |

## Getting there

**Open after Finals, whether or not you've fought in the Front Lines** (the user, December 2026; they used to be shut until
the campaign was done). Two ways: **the Red Wallow's boat**, which already sails from Gilden, and then the road up from the
pit; or **the airship to Grukmoot** from Gilden's Sky Office. The road from the Dominion stays shut, as it crosses the front,
until the campaign is over.

- **Before the campaign,** you've had supper with these people when the press gang takes you. The first briefing calls
  them savages, and you know better. A few lines in the Front Lines should notice, your own above all (to write).
- **While you're conscripted** you can't come here: you're in the Dominion's camp.
- **After it,** your ending decides your welcome (below). After Hammer of the March the towns shut their doors to you until
  you've carried the stones.

## How they treat you

**You're a wizard, which here means a holy sort of person who was taught wrong.** Nobody minds you casting in the
street. Children ask for a light. Old women ask what your teacher sang to you, and are sorry for you when you say it
was in a book. **Writing a spell down is the one thing that shocks people.**

**And they remember the March.** If you fought in the Front Lines, what you did there decides your welcome:

| How your Act I ended | At Steppegate's gate |
|---|---|
| **The Turned Coat** | friends. Your squad farm here now. Your wanted poster is on a pigsty door |
| **The Furrow Truce** | a fair enemy, let in with a nod |
| **The Spirit-Speaker Goes Home** | Urzog comes down to the gate himself and says one sentence for you |
| **Hammer of the March** | nobody will say your name, or sell you bread, until you've carried the stones |
| **You never fought** | a stranger, and welcome to supper |

**The stones.** Outside the gate is a spiral of small stones, one for each Tuskholder who fell on the March. Whoever
fought them, on any ending, may carry some up to the shrine: one for each skirmish you won. It takes a few minutes,
nobody speaks, and nothing can go wrong. **The last few have your own conscripts' names on them.** The orcs buried
them too. (The campaign's save already keeps those names.) After it, any door in the town will open to you.

**They aren't saints.** They call the Harrow's orcs savages and turn their families away at the wall. The Urth decide
things and tell the others afterwards. Everything takes a week and a meal. And a child with the gift whom no Speaker
picks has nowhere to go at all.

## The thing to do there: Tellings

Orc spells are taught by ear, so you learn them by ear. **Each tribe has one Telling, a spell nobody else in the world
can teach you,** and a Spirit-Speaker who may let you hear it.

1. **Pay with a story.** They won't take money. You tell one of your deeds (the game already keeps them: graduating,
   the Moriquende, Durin's mine, the March). Each tribe likes a different kind, and you can tell it straight or make it bigger.
   The Xangar enjoy a lie, the Nekro check with somebody who was there.
2. **Learn it at the drum.** The Speaker scatters red sand on a big spiral-painted drum and strikes it, and the sand leaps
   into a shape: one of the twelve signs you already know. Then the next. You answer on the drum. Do it right three times
   (as in Fizzwick's practicals) and the Telling is yours. To an orc the shapes aren't writing: the drum makes them, and
   they're gone at the next beat.
3. **Cast it the same way: the minigames we already have, in tribal dress** (the user, December 2026: a rhythm game was too
   confusing). No timing and no new rules. A Telling is cast in its element's own glyph game (a ward in the tile match), at
   your own difficulty, with the same lengths, keyboard and partly-woven rule. Only the look and sound change: a stretched
   hide for the background, signs in red sand that jump at each beat, firelight, a deep drum on every right answer in place
   of the chime, a low men's drone under it. In the tile match the tiles are small drums. It's one theme laid over all the
   games, so every Telling uses it.
4. **Your satchel never explains it.** It only says who told it to you.

Six new abilities, each taking a sector in the spell book like any other. First drafts, to be costed and balanced when
built:

| Tribe | Telling | Element, wheel | What it does |
|---|---|---|---|
| Urth | **The Long Furrow** | Earth, Protection | a ward shared out between you and every friend beside you |
| Xangar | **The Red Word** | Fire, Damage | a strike that's stronger the more hurt you are |
| Kold | **Still Water** | Ice, Dispel | a small dispel that freezes their feet: they can't move next round |
| Xanthus | **The Long Wind** | Air, Protection | your side moves twice as far next round |
| Nekro | **The Kept Guest** | Dark, Protection | somebody's grandfather gets up and stands in front of you |
| Daimon | **The Other Eye** | Arcane, Dispel | see what one foe has picked before you choose |

Your barred element stays barred. Each Telling drums its own phrase when it goes off, and **all six played one after another are a single tune,** and only someone who has all six
will ever notice. The Daimon Speaker has been waiting for someone to notice.

## The trouble: the captured steel

The Dominion's Ironford sells good Tuskhold steel and says it was captured. **It wasn't.**

1. **Redtusk.** A Xangar weigher shows you a Dominion sword with a hold's mark ground off it. She has counted the wagons,
   and more leave than arrive. Nobody listens to a Xangar about sums.
2. **The ford, by night.** You follow a wagon to the river below Ironford. It goes over full of steel, and comes back
   with ten or so orcs in it who were in chains that morning.
3. **Who.** **Gudd'mutt'xitt**, master of the Grukmoot forges, has been buying prisoners out of Ironford's foundries for
   three years. So far, four hundred and six. He knows what the swords are for. If you sent Urzog away in chains, he's
   on the list, and the price is high.
4. **The Moot.** It can't be kept quiet, so all six tribes come to Grukmoot, and each has one voice. **You speak to
   them, and each tribe listens as well as you've earned.** Four voices carry it:
   - **The Red Road:** march on Ironford and break the foundries open. Everyone comes home, by way of two hard battles, and
     the Dominion gets the war it always said the orcs wanted.
   - **The Closed Gate:** not one more wagon. The March gets safer from that day, and the ones still in chains stay there.
   - **The Long Table:** sell it openly, a fixed weight for a fixed number of people, with Wyrmreach's nobles holding the scales.
     It needs **five** voices, and the Dominion side needs someone who can carry a letter (Liesl's people on the deserters' road,
     if you've worked it). Everyone comes home, slowly, and the Dominion is still armed by it.
5. **Afterwards** Ironford, Steppegate and the roads between them change to match.

No choice is the right one, and Gudd'mutt'xitt will thank you for whichever you pick.

## Who rules

- **Nobody.** The Moot meets each autumn. **Bann'kupp'xepa**, the Moot-Mother, holds the tusk that lets you speak, and is
  the only person in the country who never gives an opinion.
- **The Spirit-Speakers** choose their own apprentices, one at a time, for reasons they don't explain. Urzog is one of many.
- **The seventh stone.** The Moot ring has seats for seven tribes. Everyone will tell you why one is empty, and no two
  reasons match. (Left open on purpose: the Harrow's orcs back on Albra would be a good answer.)

## The towns

| Town | Size | What's there |
|---|---|---|
| **Grukmoot** | City | the Urth's town and everybody's meeting place; below |
| **Tuskhaven** | Town | the Kold's harbour on the Wolf Sea: smokehouses, ice-boats, an airship mast on the shingle. Ships from Albra come here once the campaign's done |
| **Saltmarket** | Town | the Nekro on the Salt Sea: pans, salt-block houses, and the Quiet Cellars where grandparents sit in rows and are told the news. **The night market** is run by vampires, who are scrupulous about asking first |
| **Dawnport** | Town | the Daimon at the end of the road, the first town in the world to see the sun. Lamp-poles down the cliff, for something to steer by. No ship has ever come |
| **Steppegate** | Small | the fort town: the gate, the stones, soldiers off duty and a very good bakery |
| **Redtusk** | Small | the Xangar's market: weapons, wagers, a small ring behind the tavern. The Red Tusk is from here and owes several people money |
| **Easthold** | Small | the Xanthus's winter camp: tents, herds, boar races on feast days. In summer it isn't there; it's a day further east |

## Grukmoot

About 72 × 60 tiles, round, the street winding three times from the gate to the ring on top of the hill.

| Place | What it's for |
|---|---|
| **The Boar Gate** | log towers, tusks, and a guard who asks who your mother was |
| **The Outer Turn** | the pig market, vegetable stalls, carts. The guards wave the pigs through first |
| **The Guest-house** | a longhouse with thirty beds and one table. You sleep free, and wash up |
| **The Middle Turn** | the forges, Gudd'mutt'xitt's among them: the best plain steel on the Mainland, for your fighter companions |
| **The Six Doors** | a house for each tribe, in its own style, where the ones away from home stay |
| **The Inner Turn** | the oldest houses, more spiral than wall |
| **The Drum House** | the Speakers. Where the Urth's Telling is learnt |
| **The turnip field** | outside the walls, where the gnomes' airship from Gilden comes down (once the campaign's done). The pigs have never got used to it |
| **The Moot Ring** | seven stones and the sky. You can see all the way to the foundry smoke at Ironford |

## Companions

**No new one is needed:** the Red Tusk, the Hollin Spirit-Speaker and the hold-warden are all from here, so they get
things to say in every town and people who know them. The Red Tusk's debts are in Redtusk. The young Spirit-Speaker
will be asked, in Grukmoot, why Urzog let her teach a book-wizard.

## The roads

Region `tusk` in `js/explore_road.js`. **The toll here is a story:** patrols stop you, share their supper and want one. Dangers: Dominion
foragers in the west, wild boars, a grass fire, dust. People: a Harrow family who've walked and swum here and been
turned away from three towns; a drover who has lost one pig out of four hundred and knows which; an apprentice
who's got one beat wrong and can't find it. **Horses hate boars,** so yours is stabled at the border and you're lent a
saddle-boar: the same speed, and nothing on it can be made to turn left.

## Music

Frame drums, bone flute, jaw harp, a low men's drone. **One tune that grows:** each time round it's a phrase longer. Each
town plays it on its own tribe's instrument, and Grukmoot's has all of them.

**A little explorer (under 8)** can come here: pigs, drums, no war, and nobody scary.

## Building it

1. **Tellings:** the drum theme over the existing minigames, one ability (the Long Furrow). Testable at the Red Wallow, which already exists, with
   the Red Word.
2. **Steppegate**, the welcome by ending, the stones.
3. **Grukmoot**, then Redtusk and the wagon.
4. Tuskhaven, Easthold, Saltmarket, Dawnport, each with its Telling.
5. The Moot and its three endings.

**Art** (`docs/art-prompts.md`, 1q2 and 2): sheets 62 (houses), 63 (Grukmoot), 64 (streets and steppe), 65 (the other
tribes' towns), 66 (the border with the Dominion), one backdrop, eight people, and four street folk recoloured for all
six tribes. Sheets 39 and 51 are used as they are.

## Still open

1. *Answered:* the Tuskholds are open after Finals ("Getting there").
2. *Answered:* the six tribes keep the old game's colours, and have no horns.
3. *Answered:* no rhythm minigame. Tellings use the existing minigames in a tribal drum theme ("Tellings").
