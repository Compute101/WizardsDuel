# The Gravemarches

Status: **designed, nothing built (December 2026).** Part of the Mainland (`docs/mainland-design.md`). Already in the
game: the Ossuary Crusade's first step, under Barrowcourt (`docs/catacomb-design.md`), Daveron and Valdris, and three
skeleton sprites that will do for soldiers.

**The user's:**
- The necromancers raise the dead as soldiers. Everyone is frightened of them, and nobody dares rebel in case they're
  turned into skeletons. The necromancers may have made an example of a town before.
- The necromancers are always feuding, so there's money in it for you: with a magical item you take control of the undead
  you fight, a charge at a time, and bring them to your employer, Daveron or somebody like him.
- A mission to infiltrate a ziggurat and disrupt a ritual, like an old-fashioned dungeon crawl.
- Its own building style and land, blending near borders.

Everything else here is Claude's draft, and names are placeholders. **This replaces the older idea of an oddly polite
country.** The politeness stays, but it's what fear sounds like.

## The look

The quiet country. Nobody shouts, no dog barks, and the only bells belong to the lords.

- **Buildings:** tall, thin houses of black stone, crammed together, with steep lead roofs, pointed windows and iron
  spikes along every ridge. **The ground-floor windows are bricked up.** Doors have a slot to pay the tithe through. The lords'
  houses are the same thing grown enormous: black spires, one behind another, as in Daveron's portrait.
- **Under the black stone, pale stone.** Someone much older built stepped temples here, bone-white and worn smooth.
  Nobody knows who. The lords have built their spires on top of them. One was left alone, out in the fields: **the Pale
  Steps**, the ziggurat.
- **Land:** flat grey fields in perfect rows, worked day and night by the dead. Low mist to the knee, black leafless
  woods, crows, standing water. The living keep tiny back gardens, and those are the only colour in the country.
- **Light:** a white sun with no warmth in it by day. At night, small green lamps moving about in the fields.

### Near the borders

| Town | What creeps in |
|---|---|
| **Greyford** (Gimbaldry) | painted shutters, a pulley or two, one green terrace on the far bank that everybody looks at. It's on sheet 93, with `docs/gimbaldry-design.md` |
| **The Duskmoor road** (Velumbra) | the black woods thicken and begin to glow. Duskmoor is Velumbra's town (`docs/velumbra-design.md`; the border is on sheet 81) |
| **Mournmouth** (the sea) | tarred hulls, salt-white stone, green weed up to the first-floor windows |
| **Bleakhaven** (the Southlands across the strait) | sandy stone, flat roofs, painted coffins, the first warm wind |

## Fear, and how it shows

- **People step off the road for you.** You're a wizard, and the only wizards they know are the lords. They don't look up, and
  they answer every question with "whatever you please".
- **Shops won't take your money.** Everything is free, because they daren't ask. You can take it, or leave the price on the
  counter. The game never says which is right, but it counts, and so do they (**Trust**, below).
- **Everybody is worth something dead.** The tithe is a tenth of the crop, a tenth of the herd, and the tenant. When
  somebody dies a bailiff comes with a cart before the kettle's cold. So nobody admits to being ill.
- **You may know the soldiers.** Now and then someone on the street stops, looks at one of the dead, and says a name.

### Tansy Cross

Twelve years ago a village of three hundred and twelve refused the tithe. It's the only thing the four lords have
ever agreed about. They went there together, one night, and rang four bells.

**Tansy Cross is still there, and so is everyone in it.** They stand at their own front doors in their own clothes, in
rows, facing the road. The high road was moved to run through the middle, so that everybody travelling in the Gravemarches
walks past them. Nobody may bury them. Nobody touches the washing, which is still on the line.

It's a small map of its own, with no fight on it and no music. If you stop, you find that somebody has been leaving
flowers. **One person got out:** Barnaby Flax, who was seven and had been sent to his aunt's. He's nineteen now, he
lives in Greyford, and he knows who is standing at every door.

## The lords

The High Lord of Barrowcourt died nine years ago and, to everybody's surprise, didn't get up again. His chair, **the Pale
Seat**, is empty. Four people want it.

| Lord | Holds | Their dead |
|---|---|---|
| **Daveron, the Gravelord** | Greyford, and Barrowcourt's west bank | few and perfect: the graveguard, armoured, oiled and drilled. Exact, dry, courteous, and never breaks his word, which is the frightening part |
| **Valdris, the Undying** | Bonefield | thousands, and he couldn't tell you how many. Farm levies in rags. He thinks Daveron is a snob |
| **Lady Verrian Wrack** | Mournmouth | the drowned. Her ships have no living crew and are never late |
| **Lady Casimira Drane** | Bleakhaven | the embalmed, in porcelain masks painted to look as they did. She buys from the Southlands and thinks the other three have no taste |

Daveron and Valdris already taunt each other in duels ("The dead are mine, Gravelord."), so the feud is in the game.
**Daveron is your main employer. The user has other plans for him,** so nothing here uses him up: he's alive, in place
and himself on every ending.

**The Nekro orcs** have a quarter in Barrowcourt, and nobody troubles them. They keep their own dead too, but
they ask first. They can't look at a levy without wanting to apologise to it.

## The thing to do there: the bell

Every lord rules their dead with a bell, each with its own note. **Daveron lends you a hand-bell that can steal them.**

### In a fight

A field battle, with a new thing to pick: **🔔 Ring.** It takes your turn and **one charge**. Aim it at one of the dead within three tiles.

| Its health | Does it change sides? |
|---|---|
| half or less | always |
| more than half | sometimes: 10% at full health, rising to 50% as it nears half |

- If it works, the soldier stops, turns round and **fights for you from the next round**, with the health it has left. If it
  doesn't, the charge is gone.
- **A captain blocks the bell.** While a crowned wight is standing, none of the dead near it can be taken. Put it down first.
- They can ring too. An enemy bailiff with a bell of his own can take yours **back**.
- The dead take ×1.5 from Arcane and half from Dark, as Dark Echoes already do.

Durin's binding of elementals (`exploreBind`: half health, one rune) already does most of this. The new parts are
choosing the target, the odds, and changing sides in the middle of a fight.

### On the road home

- **They follow you on the map, up to three,** in step. They aren't companions: they don't take a place in the party, don't talk,
  don't mend and don't learn. If one falls, it's gone.
- **They fight for you all the way back.** Foes scale up for them as they do for anyone, so a string of three is a help and not a
  free win.
- **Each night's sleep costs a charge for each of them.** With no charges left, you wake up and they've walked home.
- **Everyone who sees you with them is afraid of you.** Streets empty, shutters close, inns are suddenly full. You get to
  find out what it's like to be a lord. Your companions have opinions as well.

### What you do with them

| | Pays | And |
|---|---|---|
| **Take them to Daveron** | best, exactly as agreed, and he refills the bell | whoever you took them from remembers |
| **Sell them to another lord** | more, haggled | Daveron finds out. He's not angry. He writes it down |
| **Keep one** | nothing | a charge a night |
| **Give them back** | nothing | Jessamy Loam, the gravedigger, buries them at night, where the bailiffs won't look. She asks if you know their names. **Trust goes up** |

First prices, to be tested: the bell holds 3 charges (5 once Daveron relies on you). A levy 4 shillings, a spearman 10, a dead knight 30.
Crowned wights can't be taken.

### Where they come from

1. **Strays:** dead whose lord has died, still ploughing or guarding a bridge that fell down. Nobody's property. Daveron's
   first job for you, and the easy way to learn.
2. **Poaching:** a rival's patrols on the roads and in the fields by night. They're on the map like Corvanthe's crews
   (`js/explore_bands.js`), each in its lord's colours.
3. **The feud:** two lords' patrols already fighting. Wait, and take what's left.

### Two things the game keeps

- **Favour** with each of the four lords. Working for one costs you with the one you robbed. At the bottom, their patrols
  come for you on sight.
- **Trust** among the living. It starts at nothing. It grows from paying in shops, burying, and never bringing
  the dead into a village. At first nobody will talk to you. Later there's a light left in a window. In the end, somebody
  tells you about the boats at Greyford. **There's no bar for it.** You notice because people begin to look up.

## The Pale Steps: the dungeon

**Why:** Greyford has been sending people over the river by night, and the lords have noticed. Three of them have voted to make an
example of it, as with Tansy Cross. Daveron voted against. "They are my tenants. I have a use for them alive." The
bells to do it are being tuned at the top of the ziggurat, on the night of the new moon, and he'd like that not
to happen. He can't be seen to send anybody, so he's sending you.

**How it plays:** an old-fashioned dungeon crawl on the ordinary walking map. Five floors, going **up**. You and your
party walk it, with fights on the battlescape where you stand.

- **The map draws itself.** A sheet of squared paper in the corner, inked in room by room as you walk, with your own notes: *pit*,
  *locked, blue*, *don't*. (The world map's ink, `js/world_ink.js`, on a grid.)
- **Keys, levers, pressure plates, secret doors, trapped chests.** Traps use the Greatspine's (`TRAPS`): a wizard close by
  senses them. A secret door always has a tell: a draught in the torches, a row of tiles that's one short.
- **The bell opens the place.** The dead can be taken here too, and are worth more than soldiers: one can stand on a plate
  for you, walk through gas, or knock at a door that only opens to its own kind.
- **Being quiet.** You wear grave-linen. The dead don't notice you unless you cast, ring or run. The living acolytes do, if
  they get a good look. You can fight your way through, but the noise travels, and the next room is ready.
- **No sleeping.** Wounds stay, as everywhere. There's one safe room, with one draught of water for each of you.
- **Shortcuts stay open.** Fall, and you're dragged out and wake in Greyford, but the ladder you let down is still down.

| Floor | What's there |
|---|---|
| **1. The Drain** | in through the water channel, in the dark. Rats, a rusted grate, the first key, on a man who came in the same way and didn't get far |
| **2. The Robing Rooms** | living acolytes, bored and gossiping. Steal the grave-linen. A corridor with a pit in it, and a second pit for people who are pleased about the first |
| **3. The Counted** | one enormous hall with nine hundred soldiers standing in ranks, asleep. You go through on foot, between the rows. **Touch one, and that row wakes** |
| **4. The Old Lords** | the tombs of the pale stone's builders. Doors that ask questions, a secret library, the best treasure in the country, and a chest with a notice on it in a neat hand: *This one is a trap. D.* It is |
| **5. The Open Roof** | the new moon, four great bells in a frame, and Valdris |

**Three anchors** hold the ritual, one each on floors 2, 3 and 4, all of them off the shortest way. Each one you break takes something
from the last fight: a bell, a rank of his guards, or two rounds of his time.

**The last fight:** Valdris and what's left of his guard, with the bells ringing. You have **eight rounds**. Beating him ends it;
so does a dispel from the outer ring on each bell, or getting the bells to change hands, with your own.

### What you do with the bells

| | What happens |
|---|---|
| **Break them** | Greyford is safe. Daveron pays in full. The lords go back to hating each other, and everything is as it was, except that people know it can be done |
| **Ring them backwards** | (needs Trust, and Barnaby to say the names.) Every bell in the country goes dead for a night. **At Tansy Cross, three hundred and twelve people lie down.** Soldiers fall over in the road. By morning the lords have most of theirs back, but not Greyford or Bonefield, who used the night well. The roads are dangerous now. The living are on them |
| **Give them to Daveron** | he takes the Pale Seat. No more feud, no more examples, bread for everyone, and he keeps every promise he made you. And nobody will ever be free of him. By far the best paid |

Afterwards Tansy Cross, Greyford, Bonefield and the patrols change to match.

**It stays:** the Steps can be walked again for strays and treasure. And the dungeon rules (squared-paper map, keys, plates,
secret doors) are built to be used again for the Deepholds and the Southlands.

## The towns

| Town | Size | What's there |
|---|---|---|
| **Barrowcourt** | City | the capital; below |
| **Mournmouth** | Town | Lady Verrian's port. Drowned sailors load ships in silence, all night, in the rain. The one tavern is loud on purpose |
| **Bleakhaven** | Town | Lady Casimira's, on the strait. Embalmers, mask-painters, coffins being shipped both ways. The Southlands' ferry, later |
| **Greyford** | Small | Daveron's ford over the Mourne. The most ordinary village in the country, and working hard at it. Jessamy's graves; the boats |
| **Bonefield** | Small | Valdris's farms. More dead than living by twenty to one. The living do the cooking, for themselves |
| **Tansy Cross** | Small | **new, not on the sketch:** on the road between Barrowcourt and Bonefield, with the Pale Steps in sight behind it |

## Barrowcourt

About 72 × 60 tiles, on both banks of the Mourne. **Each lord has a quarter, and their dead stand guard at the edges of
it,** in their own colours, looking at each other across the street. The living hurry along the middle.

| Place | What it's for |
|---|---|
| **The Tithe Gate** | the way in. A bailiff, Humphrey Stull, writes down your name and guesses your height |
| **The High Lord's Hall** | the biggest house, on the biggest pale steps. The Pale Seat is in it, dusted daily |
| **The Gravelord's House** | Daveron's, on the west bank. Not a cobweb. Where you take your string |
| **The Four Bells** | the square in the middle, a bell tower on each corner. They never agree what time it is |
| **The Bellfounder's** | Ottoline Vesk casts bells for all four lords and is the safest person in the city. She'll refill yours, for a crown, and ask no questions |
| **The Salt Stairs** | the Nekro quarter: white doors, warm kitchens, the only laughter in the city |
| **The Quiet Lamb** | the inn. Nobody talks. A slate goes round instead, and gets wiped |
| **The Ossuary Gate** | the way down to the catacombs, chained since the Star-Knights came. Where the Ossuary Crusade joins on |

## The roads

Region `grave` in `js/explore_road.js`. By day these really are the safest roads in the world: a dead patrol stops you, looks
for a lord's ribbon, and lets you go. Without one, you're taken to a bailiff. **By night the feud is out.** People you
meet: a family walking very fast with a grandfather who's obviously been dead for two days; a bailiff's cart with a knocking
from inside it; a Star-Knight who has lost the others and would rather you didn't mention it; a levy ploughing a straight line
across the road and off into the distance.

## Companions

No new one is needed. Some have a lot to say: Mary (a Star-Knight, whom Barrowcourt would like a word with),
Frederick, who's at home here, Sylvara, who won't walk beside the dead, and the young Spirit-Speaker, who'll talk to
them.

## Music

One slow tune for low strings, a cracked organ and a single bell. Each town has the bell in its own lord's note, and in Barrowcourt all
four are slightly out of tune with each other. Tansy Cross has only wind. In the Pale Steps: a pulse, and the four notes,
closer on each floor.

**For 8 and over, Tansy Cross for 15 and over.** Anyone younger, or whose age isn't known, finds an empty village and a road sign
there, and Barnaby only says that everybody left; the ending that lets them lie down is told without them. A little explorer (under 8) can walk about and meet a skeleton or two, without the story
(`docs/mainland-design.md`).

## Building it

1. **The bell:** 🔔 Ring in a field battle, changing sides, a string of three following you. It can be tried on a battle map with
   the skeleton sprites we already have.
2. **Greyford and Tansy Cross**, strays, Daveron's first job, Jessamy.
3. **Barrowcourt**, the four lords' favour, patrols by night, Trust.
4. **The Pale Steps**: the dungeon rules first, then the five floors and the endings.
5. Bonefield, Mournmouth, Bleakhaven.
6. The library's *Tithe Receipt from the Gravemarches* calls the lords "not cruel, exactly. Thrifty." Keep it, and add
   a note in another hand: *The author was their guest at the time.*

**Art** (`docs/art-prompts/gravemarches.md`): sheets 67 (houses), 68 (Barrowcourt), 69 (streets, fields and Tansy Cross), 70 (inside the
Pale Steps), 71 (the Pale Steps outside, Mournmouth and Bleakhaven), two backdrops, seven people, two street folk, two villagers
of Tansy Cross and five fighters. `skeleton1`, `2` and `3` serve as levy, spearman and crowned wight.

## Still open

All answered (the user, December 2026):

1. Daveron is your employer, and may take the Pale Seat.
2. Valdris is at the top of the ziggurat, and lives.
3. Tansy Cross stays as designed, for 15 and over.
