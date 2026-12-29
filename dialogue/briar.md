# The Briar

Ysbail’s thorns, coming through the Moriquende from the Wildwood, hex by hex (Sylvara’s quest, Act III): what you’re told
of it, what you can do about it, and what Sylvara says. Used by `js/explore_briar.js`; how to read and edit this
file: [README.md](README.md).

## news

_as you come into a hex, or as word reaches you; {way} is where it has come from_

- ✦ `here-1` There are thorns along the {way} side. They weren't here before.
- ✦ `here-2` The briar has come in from the {way}, half the way across. Nobody lives here now.
- ✦ `here-3` The briar has all of this. There's one path left through it.
- ✦ `crept` The briar has crept further in from the {way}.
- ✦ `lost` Horns, a long way off, and then no more horns. The briar has taken {where}.
- ✦ `lost-many` Horns, a long way off, from more than one side. The briar has taken {n} more parts of the wood, {where} among them.

## inspect

_at a heart, a wall or a clump of canes_

- ▸ `burn` 🔥 Burn it
- ▸ `unravel` ✂ Unravel it
- ▸ `hold` 🛡 Stand here and let them come
- ▸ `leave` Leave it

`hearts-left`
There are {n} of them beating in this part of the wood. You can hear the other answer.

`last-heart`
It's the only one you can hear. When it stops, the briar here will let go.

- ✦ `tired` You're too tired to cast. Sleep first.
- ✦ `holds` The canes flinch, and close up again.
- ✦ `burnt-through` It goes up like paper, and there's a way through.
- ✦ `unravelled` The canes come apart, one after another, like knitting. There's a way through.

## heart

`title`
A Briar Heart

`missed`
The spell slides off it. The heart misses a beat, and then doesn't, and all round you the ground starts to creak.

- ▸ `fight` Stand your ground
- ✦ `dead` The heart stops.
- ✦ `burnt` The heart goes up, and the trees round it go with it.
- ✦ `more` The other is still beating.
- ✦ `back` The thorns draw back toward where they came from.
- ✦ `clear` The thorns let go of this part of the wood.

## hold

`title`
Holding the Front

`win-title`
They Lie Down

`win`
What's left of them is only sticks.

- ✦ `lost` The thorns go over you, and on. When you can stand again they're no further back.
- ✦ `held` You held.

`wave-1`
Quiet. You get your breath back. Then the canes lean apart, all together, as people do for a procession.

`wave-2`
The ones you broke are being pulled back in under the thorns, quite gently. Something heavier is coming the other way.

- ▸ `stand` Stand
- ▸ `fall-back` Fall back

## seer

_added to what a Seer can tell you of the hexes next door_

- ↳ {near} `stage-1` There's briar at the edge of the wood to the {way}. It moves when you don't look at it. I've stopped not looking at it.
- ↳ {near} `stage-2` To the {way} the briar's half the way in, and whoever lived there has come here.
- ↳ {near} `stage-3` Don't go {way}. There's nobody there to tell you why.

## fled

_people from a hex it has taken, met in the next one east_

**A Seer** `seer`
{name} has thorn cuts to the elbow and is looking at the way you came in. "It came up the ladder. I've had that post eighty years. It came up the ladder, one rung at a time, like somebody's aunt."

**An elf** `elf`
"We banked the fire and shut the door. I don't know why we shut the door."

**A Varg** `varg`
"There is no hunting there. There is nothing there to hunt. It has tidied." The Varg says the word as if it had gone bad.

## sylvara

**Sylvara** `stage-1`
"I know this thorn. It doesn't grow here. It has never grown here."

**Sylvara** `stage-2`
"No birds. Listen. She has sent the birds away."

**Sylvara** `stage-3`
"Keep to the path. It isn't kindness that left us one."

**Sylvara** `tree-lost`
"I sat under that tree every spring for two hundred years. I can hear it. It thinks it is winter."

**Sylvara** `fire`
"That was quick." She is watching the trees that weren't briar. "It is always quick."

**Sylvara** `back`
"It let go. I didn't know it could be made to let go."

## map

_on the wood’s own map, after the name of the place_

- ↳ {note} `stage-1` There's briar at its edge.
- ↳ {note} `stage-2` The briar is half the way in.
- ↳ {note} `stage-3` The briar has it.

## ysbail

**Ysbail** `taunts`
- "Hush. You'll wake what I've put to sleep."
- "Three hundred years, and not one leaf out of place."
- "Stand still, dear. It only hurts if you go on being you."

## trial

_🧪 Test → 🌿 The Briar_

`title`
🌿 The Briar

`text`
A year in song, and the Briar nine days into it. Nothing here touches a real game.

- ▸ `stage-1` A hex it has just reached
- ▸ `stage-2` A hex it's half through
- ▸ `stage-3` A hex it holds
- ▸ `days` Let three days pass
- ▸ `queen` Fight Ysbail
- ▸ `walk` Just walk about
- ✦ `none` There isn't one like that yet. Let some days pass.
- ✦ `passed` Three days have passed. Hexes it has reached: {n}. Held: {held}.
