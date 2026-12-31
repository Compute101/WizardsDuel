# Voyages, by sea and by air

Going over the Narrows to the Mainland and back: what the ship's people say, what happens on the way, and what the Mainland's map tells you. Used by `js/explore_sea.js`; how to read and edit this file: [README.md](README.md).

## panel — On the map, while you travel

`aboard`
Day {day} of {days}, bound for {to}.

`aboard-night`
A night's crossing, bound for {to}.

- ↳ {label} `berth-sea` ⛵ Take ship ({days}, {fare})
- ↳ {label} `berth-air` 🎈 Fly there ({days}, {fare})

`no-road`
There's no road to it that you know of. The road goes by way of the towns between.

`from-gilden`
Ships sail from the Narrows Office here, and airships from the Sky Office on Beacon Hill.

`shut-front`
The March Road crosses the front, and nobody crosses the front.

`nights`
There's a bed at the end of each day.

`nights-trail`
There's no inn on the trail: you'd camp, and you wouldn't be alone up there.

`slept`
You sleep at {place}. You wake at {time}.

`camped`
You camp at {place}. You wake at {time}.

## quay — Leaving, and coming home

- ✦ `see-off` {who} can't come over the Narrows. They will be on the quay when you land again.
- ✦ `meet-you` {who} {are} waiting on the quay, as promised.
- ✦ `ashore-sea` {ship} ties up. {place}, and solid ground.
- ✦ `ashore-air` {ship} comes down to her mast. {place}, and you can feel your ears again.
- ✦ `beaten-robbed` They take {took} and go back over the side. The ship sails on.
- ✦ `beaten` You're carried below, hurt. The ship sails on.

## sea — What happens at sea

### dolphins — Company

`text`
Dolphins, eleven of them, keeping pace with the bow as if there's a prize for it. The whole crew has stopped work. The mate says it's luck, and that it's also the only thing on this run worth looking at.

- ▸ `go` Watch till they go

### cook — The Cook's Opinion

`text`
The cook has heard you're a wizard and would like the stove lit without matches, as a favour, because the matches are wet and so is the stove, and so is the cook.

- ▸ `light` Light the stove
- ▸ `sorry` Say you're off duty

`after`
You get the first bowl, the big spoon, and a seat with its back to the warm side. It's fish. It's been fish since Gilden. It's very good fish.

### song — The Night Watch

`text`
You can't sleep, so you go up. The man at the wheel is singing to keep awake, a very long song about a girl in every port. He's on the ninth port. He says there are thirty-one, and he's only met two of them.

- ▸ `go` Stay for the tenth

### bottle — A Bottle

`text`
Somebody hauls up a bottle with a letter in it. It says: *Dear Finder, I have thrown this in to see how far it goes. I am seven. Please throw it back.*

- ▸ `throw` Write where you are on the back, and throw it back
- ▸ `keep` Give it to the captain

`after-throw`
You write the day and the sea on the back, and your name, and throw it as far as you can. The whole crew watches it go.

`after-keep`
The captain reads it, writes something on the back, and throws it further than you'd have thought she could.

### wreck — Something in the Water

`text`
Broken spars, a hatch cover, a coat with nobody in it. No ship. The captain takes hers through it slowly, and everybody takes their hats off. There's a small chest among the ropes, and a man with a boathook who looks at you to see what you think.

- ▸ `haul` Haul it in
- ▸ `leave` Let it go down with them

`after-haul`
It's a purser's box: {found}, and a list of eighteen names. The captain keeps the list. "For the wall at Capewatch," she says. "They like to know."

`after-leave`
The captain nods. The chest turns over once and goes.

### storm — Weather

`text`
The sky comes down to about the height of the mast. The captain's voice comes from somewhere above you: "If there's a wizard aboard, now would be the time!"

- ▸ `ward` Put a ward round the ship
- ▸ `below` Go below and hold on to something

`after-ward`
Your ward goes up round the hull like a bell jar, and for a quarter of an hour the sea breaks on nothing at all, ten feet off, all the way round. Nobody says a word. Afterwards the captain gives you back {thanks} of your fare and won't discuss it.

`after-fail`
The ward's up for a moment, and then there's a great deal of sea in it. You're all right. You've a bruise the shape of a bucket.

`after-below`
You hold on to a bunk. The bunk lets go of the wall. By the morning it's a fine day, and you've {hurt} fewer HP and a very good story.

### varg — Red Sails

`title`
Reavers!

`text`
Two red sails, and they've had the wind of you for an hour. The Varg come alongside without any hurry. Their chief leans over the rail. "Sea-toll," she says. "You're not on Varenne's list. That's not a threat, it's only how it works. The other thing's the threat."

- ▸ `pay` Pay the toll ({toll})
- ▸ `fight` Fight them on the deck

- ✦ `paid` They count it twice, and wish you a dry passage.

`win`
The Varg go back over the rail, the ones who can carrying the ones who can't.

`lose`
They step over you to get to the hold. It's nothing personal.

`after`
They've left {loot} on the deck in their hurry, and somebody's boot. The captain says you can have both.

- ▸ `on` Sail on

## air — What happens in the air

### tea — The Captain's Tea

`text`
The captain is about up to your belt and pours the tea herself, from a height, without looking, while the whole cabin leans. It all goes in the cup. "Forty years," she says. "I've never once spilt it. I've dropped *cups*."

- ▸ `go` Hold your cup very still

### geese — Geese

`text`
Geese go by at the window, in a line, on the same road as you. The last one looks in at your breakfast.

- ▸ `go` Eat it a bit quicker

### clouds — Over the Clouds

`text`
You come up through the grey and out of the top, and there's nobody up here at all. White hills as far as you can see, all of them moving. The gnomes have stopped talking. They do this every week and they still stop talking.

- ▸ `go` Look till you're cold

### ice — Ice on the Ropes

`text`
The ropes have iced over in the night, and one of the crew is going along them with a small hammer. There are three hundred ropes. He looks at your staff, and then very politely doesn't look at it.

- ▸ `melt` Thaw the ropes for him
- ▸ `sorry` Wish him luck

`after`
It takes you a minute and a half. He hangs up the little hammer, sits down on a coil of rope and tells you about his grandchildren until lunch.

### hammock — Whose Hammock

`text`
There's a passenger list of two: you, and someone you haven't seen. Every night the other hammock has somebody in it. Every morning it's been made. On the last page of the captain's book there's a line in small neat writing: *Lovely trip. The wizard snores.*

- ▸ `go` Write that you do not

### storm — Lightning

`text`
There's a storm ahead, and the gnomes are taking bets on it. The captain puts her goggles down. "We can go round, or you can hold a ward on the gasbag and we'll go *through*. Up to you. I know which I'd like."

- ▸ `ward` Hold a ward on the gasbag
- ▸ `below` Go round

`after-ward`
Lightning walks up one side of your ward and down the other like somebody looking for the door. The gnomes cheer it. The captain gives you {thanks}, which she says is her winnings.

`after-fail`
The ward goes at the second bolt. So does your hat. The gnomes are delighted: nobody's ever had a hat go before.

`after-below`
You go round. Somebody pays somebody else a penny.

## trial — Test: the Mainland

**The Mainland** `hello`
A trial of the Mainland's map. Every road, ship and airship on it is running, and you've eighty crowns.

None of the towns has been built yet, except the Red Wallow. The others are only places on the map where you can sleep and go on.

Captain Hask at the Narrows Office and Tibbet Quillaby at the Sky Office will sell you a passage here in Gilden, or you can go from the map.

- ▸ `look` 🗺 Look at the map
- ▸ `stay` Stay on the quay
