# The walkable Moriquende

The people of the wood, met on foot, hex by hex, once your year of the watch is kept: the Seers in their sentry
posts, the elves of the three hamlets, the Varg at their dens, what Sylvara says of what your year left behind,
and Olwen's Glass (`js/explore_wood.js`).

## ways

_the paths out of Elfhome, before there's a year to walk in_

- ✦ `shut-no-year` The path goes into the trees. Speak to Sylvara first: the wood is no place to walk without its Warden's leave.
- ✦ `shut-in-year` The wood is under the watch, and the watch is yours: you'll see more of it from the Watch Table.
- ✦ `shut-not-song` The wood is mending from its year, and Sylvara asks everyone to keep to Elfhome. It would open to someone who kept it in song.
- ✦ `open` The paths out of Elfhome are open. You can walk the wood you kept.

## seer

_a Seer (or a Talon) at a sentry post; {name} is theirs, {near} is what lies in the hexes next door_

**A Seer** `greeting`
- An elf comes down the ladder without using most of it. "{name}. I have the watch here. You walk loudly, wizard, but you walk well."
- "{name}," says the elf, not looking round. "One moment. A jay has just told a lie about me."
- {name} has a blanket, a horn, and a small pot of something hot. "Sit, if you like. There's nothing to see that isn't also worth hearing."

**A Talon** `greeting-talon`
- "{name}, of the Talons." The bow stays strung. "We hold the post when the Seers are short. I prefer it. Seers talk."
- "{name}. I heard you two hexes off." A pause. "That was a compliment. Orcs I hear at three."

**A Seer** `near`
"This is what I can tell you of the country round here." {near}

**A Seer** `near-nothing`
"All quiet round here: trees, and what lives in trees."

- ▸ `ask-near` What's about?
- ▸ `ask-year` How did the year look from up there?
- ▸ `goodbye` Keep well

- ↳ {near} `warren` Goblins to the {way}: a warren, and awake.
- ↳ {near} `orcs` Orcs to the {way}. {who}, or what's left of it, and none of it friendly.
- ↳ {near} `varg` Varg to the {way}. They won't trouble you if you don't trouble them.
- ↳ {near} `tree` To the {way} is {who}. Go and stand under it.
- ↳ {near} `hamlet` There's a kettle on to the {way}, at {who}.
- ↳ {near} `burnt` To the {way} it's burnt.
- ↳ {near} `lake` Water to the {way}, and no way over.

**A Seer** `year`
- "Long. I counted {pts} good omens and stopped. Olwen says you aren't supposed to stop."
- "From up there you were a very small figure with a very bright staff, running the wrong way, and then, mostly, the right one."
- "I saw the wood hold its breath in the spring and let it out in the winter. That was you, or it was the wood. I don't ask."

## elf

### garden — The Herb Garden

**An elf with a trowel** `lines`
- "Mind the rows. The hare has the lettuces, by agreement. Everything else is Essyllt's."
- "Mother Agathe sends seed from Wrenford. It comes up crooked. We like it."
- "You kept the goblins off the comfrey. You won't find that in a song, but I'll remember it."

### shrine — The Shrine

**An elf with a broom** `lines`
- "Nobody's god in particular. People kept coming here to be quiet, so somebody carved some seats."
- "Sylvara comes when she has lost a tree. She sat here less, your year."
- "If you leave something, leave something you'll miss. A pebble is just a pebble."

### lodge — The Lodge

**An off-duty Talon** `lines`
- "There's stew. Don't ask how old. It was here when I joined."
- "Gwilherm says we never lost a post in your year. We lost two. He counts them as lent."
- "Orcs burn green wood. You can smell it a hex away, if you've ever had to put it out."

## varg

_the pack at its den; {n} is how many run together_

**The pack's alpha** `alpha`
- A Varg taller than the doorway of anything you own looks you over. "Elf-friend. We know your smell. {n} of us ate through the winter, and that was partly your doing. Sit. Not there: that's where the bones go."
- "You left us the deer," says the grey-muzzled Varg, as if reading it off a list. "The one before you didn't. There isn't a one before you any more."

**A Varg** `pack`
- "You smell of lightning and biscuits." She thinks about it. "Mostly biscuits."
- "We ate goblin all autumn. Goblin is mostly gristle, and complaining."
- "Run with us some time. You'd be very bad at it. It would cheer everyone up."
- He's asleep with his eyes open, or pretending. One ear follows you.

- ▸ `goodbye` Good hunting

## sylvara

_what Sylvara says, if she's with you, the first time you come to something your year left; the trees in the
year's order_

**Sylvara** `first`
There. No table, no little wooden figures. This is it. Walk softly, and close your mouth: things fly in.

**Sylvara** `burnt`
You burnt this. It will be green in forty years. That isn't long.

**Sylvara** `felled`
Count the stumps with me. No, aloud. They like to be counted.

**Sylvara** `hedge`
Your thorns. They took. I've asked them to flower, and they're thinking about it.

**Sylvara** `warren`
Goblins. I don't hate them. I don't hate rain, either, but I like a roof.

**Sylvara** `orcs`
These ones never left. Somebody should ask them to. Politely, and then the other way.

**Sylvara** `varg`
Let them come to you. Hands low. If one of them yawns, that's a kindness: yawn back.

**Sylvara** `deer`
Look at the fat on them. That's a wood that slept well.

**Sylvara** `tree-0`
The Eldest. I was named under it. So was my grandmother, and it was already old, and it was already called that.

**Sylvara** `tree-1`
The Silver Yew. It doesn't care for company, so I tell it things quickly and go.

**Sylvara** `tree-2`
The Weeping Ash. It isn't sad. It's only paying attention.

**Sylvara** `tree-3`
Come back to the Moonbeech at night. I won't tell you why. You'd only say it couldn't be so.

**Sylvara** `tree-dead`
This one I didn't reach in time. Give me a moment. Then we'll go on.

## glass

_the Watch Table once your year is kept: the Seers play out years that might come_

**Olwen Derwen** `intro`
The carved wood on the table has stopped changing: that year is yours now, and it's kept. But a sheet of still water lies over it, and Olwen is leaning on the edge. "My glass. The Seers look into years that might come, so that we aren't surprised by them. You've an eye for it. Nothing you do in there leaves a mark out here."

**Olwen Derwen** `on`
"There's a year still running in the glass," says Olwen. "Week {week}. {what}"

- ▸ `carry-on` 🔮 Look again
- ▸ `look` 🔮 Look into the glass
- ▸ `leave` Leave the water still

**Olwen Derwen** `which`
"Which year shall we be afraid of?"

- ▸ `plain` A year like any other{best}
- ▸ `early` The orcs come in spring{best}
- ▸ `twin` Two warbands at once{best}
- ▸ `dry` A dry summer, and fires{best}

- ↳ {what} `plain-what` A year like any other.
- ↳ {what} `early-what` The orcs came in spring.
- ↳ {what} `twin-what` Two warbands, side by side.
- ↳ {what} `dry-what` No rain since May.

**Olwen Derwen** `offer`
"That one was better kept than the year that was." Olwen looks from the glass to the table and back. "The Seers can be persuaded that it's the one we remember. I shouldn't offer. I'm offering. Shall we call that the year that was?" The wood you walk would be that one instead.

- ▸ `take-offer` Let it be the year that was
- ▸ `keep-ours` Keep the year we had
- ✦ `taken` The carving on the table shifts, very slightly, and has always been like that.

**Olwen Derwen** `ended`
The water stills, and the year in it goes out like a lamp. {ending}. Nothing out here has changed.

## map

- ▸ `world-map` The world map
- ▸ `close` Close
- ↳ {line} `here` You are here.
- ↳ {line} `unwalked` You haven't walked here.
