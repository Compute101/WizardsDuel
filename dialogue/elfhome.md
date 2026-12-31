# Elfhome

Sylvara and the leaders of the six elven houses. Used by `js/explore_elfhome.js`; how to read and edit this file: [README.md](README.md).

## weekLine

_the year, as Elfhome sees it_

`week-of-the-year-of`
{seasons}, week {weekOf} of the year ({turn} of {year})

## treesLine

`of-ancient-trees-tended`
{done} of {trees_length} ancient trees tended{either}

## talk

- ▸ `to-the-watch-table` 🗺 To the Watch Table

### warden — Sylvara

`a-tall-woman-in-bark`
A tall woman in bark-brown robes takes Mother Agathe's letter from your hand and reads it twice. "So Agathe sent me a wizard." Sylvara, the Warden of the Moriquende, looks you over. "Good. I asked for one. Orc bands from the Harrow are coming west for my game and my timber, and they will be in my wood by midsummer, and I can't watch for them: the four eldest trees must be tended before the year turns, or they die, and only I can tend them." She nods at the great table under the Heart Tree. "Keep Elfhome standing. Keep the wood in balance. And keep me alive while I walk. The Watch Table is yours."

- ▸ `ill-keep-the-watch` I'll keep the watch
- ▸ `not-yet` Not yet

`come-back-in-the-spring`
"Come back in the spring. We'll build it again."

- ▸ `try-another-year` Try another year
- ▸ `not-now` Not now

`sylvara-is-lying-on-a`
Sylvara is lying on a pallet in the Healing House doorway, a bandage round her ribs. "{either} The trees won't wait. Neither will I." {treesLine}.

- ↳ {either} `more-weeks-essyllt-says` {wounded} more weeks, Essyllt says.
- ↳ {either} `next-week-essyllt-says` Next week, Essyllt says.

`sylvara-is-back-between-trees`
Sylvara is back between trees, washing the moss from her hands at the spring. "{treesLine}. {either} Watch the road for me, {me}."

- ↳ {either} `thats-all-of-them-now` That's all of them. Now we only have to hold.
- ↳ {either} `i-go-out-again-as` I go out again as soon as the way is clear.

### elf_elder — Olwen Derwen

`an-old-elf-with-a`
An old elf with a face like folded paper sits on the worn bench. "The Council of Elders. Six houses, one Elfhome. We don't expand, wizard: that's the first thing the young ones forget. We keep. The wood keeps us."

`the-goblins-breed-the-varg`
{intro} "The goblins breed, the Varg eat goblins, the orcs eat everything. Keep each in check by the others and the wood will thank you."

`the-wood-is-food-in`
{weekLine}. The wood is {either}. Food in the stores: {food}.

- ↳ {either} `content-the-old-trees-will` content: the old trees will fight for us
- ↳ {either} `uneasy-paths-shift-and-mist` uneasy: paths shift, and mist sits where it shouldn't
- ↳ {either} `angry-our-hunters-come-home` angry: our hunters come home empty
- ▸ `ask-for-counsel` 🌿 Ask for counsel

### elf_seer — Calybride Seren

`a-young-elf-with-frost`
A young elf with frost-pale hair and a lantern that burns blue. "We are the Seers. We can't watch the whole wood, nobody can. So we choose. Put a Seer up a sentry post and she sees a ring of hexes clearly and two dimly; on a hill, more. Old growth hides what's inside it from everyone outside."

`and-listen-smoke-drums-howling`
{intro} "And listen. Smoke, drums, howling, birds starting up: the wood tells you what your eyes can't. Goblin shamans light false fires, though."

`of-us-on-watch-this`
{intro} "{seers} of us on watch this week, and we see {coverage}% of the wood clearly, {coverage2}% at all."

### elf_talon — Gwilherm Hebog

`a-lean-elf-restringing-a`
A lean elf restringing a longbow, a row of notches on the door behind him. "Talons. We fight, we hunt, we hold the sentry posts: a Talon in a post shoots whatever walks past it at night. And we harry. An orc camp with Talons in the trees all round it doesn't sleep, and orcs who don't sleep move on."

`watch-for-the-drums-ten`
{intro} "Watch for the drums. Ten orcs or more with a war-totem beat them, and three weeks later they march on Elfhome. Break the totem and the drums stop."

`theyre-marching-on-us-every`
They're marching on us. Every bow to Elfhome.

`war-drums-somewhere-a-warhost`
War drums, somewhere. A Warhost is gathering. Find the totem.

`orc-band-in-sight`
{seen_length} orc band{s} in sight.

- ↳ {s} `s` s

`there-are-orcs-in-the`
There are orcs in the wood. We just can't see them.

`no-orcs-yet-theyll-come`
No orcs yet. They'll come from the east by summer.

`no-orcs-in-the-wood`
No orcs in the wood that we know of.

### elf_healer — Essyllt Celyn

`a-calm-elf-with-stained`
A calm elf with stained hands and a sprig of woundwort behind one ear. "The Healing House. Lie down, wizard. Everyone who walks through that door thinks they're fine."

- ▸ `sleep-in-the-healing-house` 🛏 Sleep in the Healing House ({hp} → {maxHp} HP)

`in-my-beds-this-week`
"{hurt} in my beds this week. I'm doing what I can."

### elf_guild — Kennan Saer

`a-broad-elf-in-a`
A broad elf in a leather apron with rope over both shoulders. "Guild. We build. A sentry post takes two weeks, and a Seer in it sees twice as far. A thorn hedge takes one, and anything that walks into it stops a week to cut its way out. We've a small forge at the back, too, for whatever you've let them do to your armour."

`hills-for-the-posts-if`
{intro} "Hills for the posts, if you can. And not where the orcs will chop the tree down under you."

`sentry-post-up-in-the`
{intro} "{posts} sentry post{s} up in the wood{either}."

- ↳ {s} `s` s
- ↳ {either} `and-going-up` , and {building} going up

### elf_charm — Ifan Bedw

`a-young-elf-with-antlers`
A young elf with antlers sewn onto his hood is feeding something you can't see under the cart. "Beast-speakers. I can walk a herd of deer a hex at a time, and sing a Varg pack quiet for a few weeks. The Varg belong here, wizard. They're the only thing keeping the goblins down."

`feed-the-varg-and-they`
{intro} "Feed the Varg and they leave us be. Starve them, by hunting the deer out, and they come for us."

`deer-in-the-wood-varg`
{intro} "{game} deer in the wood, {either}. {packs_length} Varg pack{s}{either2}."

- ↳ {either} `too-few-the-varg-will` too few: the Varg will go hungry
- ↳ {either} `too-many-theyre-stripping-the` too many: they're stripping the glades
- ↳ {either} `about-right` about right
- ↳ {s} `s` s
- ↳ {either2} `of-them-hungry` , {hungry} of them hungry

## counsel

**Olwen Derwen** `olwen-spreads-her-thin-hands`
Olwen spreads her thin hands on the bench as if it were the Watch Table. "Here is how the wood looks from where I sit."

**Olwen Derwen** `theres-more-if-youve-the`
"There's more, if you've the patience for an old woman."

**Olwen Derwen** `thats-all-i-have-the`
"That's all I have. The rest is yours to judge."

- ▸ `what-else` 📜 What else?
- ▸ `to-the-watch-table` 🗺 To the Watch Table
- ▸ `thank-you` Thank you

## rest

`you-sleep-among-the-herbs`
You sleep among the herbs and wake whole{either}.

`essyllt-and-her-healers-work`
Essyllt and her healers work through the night: {k} of the wounded will be back on their feet sooner.

## inspect

_the Watch Table opens the year (only once Sylvara has given you the watch)_

`sylvara-will-want-to-give`
{l} Sylvara will want to give you the watch herself. She's by the Heart Tree.

`the-year-is-done`
The year is done.

- ▸ `take-the-watch` 🗺 Take the watch
- ▸ `not-now` Not now

## onMap

_arriving: Sylvara is waiting_

- ✦ `sylvara-is-waiting-for-you` Sylvara is waiting for you by the Heart Tree.
