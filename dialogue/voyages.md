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
The sky comes down to about the height of the mast. The captain shouts for a wizard. There isn't one: somebody forgot to hire one, and everybody looks at you.

`text-self`
The sky comes down to about the height of the mast. The captain shouts for a wizard. Everybody looks round, and then everybody looks at you, and you find you've already put your sandwich down.

- ▸ `try-water` Have a word with the sea
- ▸ `try-air` Take hold of the wind
- ▸ `below` Go below and hold on to something

`self-water`
You lean out over the side and tell the sea to lie down. It's so surprised at being asked that it does. There's a round flat place with the ship in the middle of it, and the storm going on all round the edge like people at a window. The crew give you the good chair.

`self-air`
You catch the wind by the end and pull. It comes in hand over hand, yards and yards of it, until there's a great roaring heap of it on the deck and not a breath anywhere else. You sit on it till morning. The captain asks if she can keep a bit.

`self-miss`
You very nearly have it. Then the sea notices which one of you is bigger.

`after-below`
You hold on to a bunk. The bunk lets go of the wall. It blows you half a morning off your course, and you come up {hurt} HP worse off, with a very good story.

`calmed-water`
The sky comes down to about the height of the mast. Your water wizard puts down her sandwich, leans over the side and has a word with the sea. It takes her a minute or two. The waves lie down one after another, like dogs. All round you it's still a storm. She picks up the sandwich.

`calmed-air`
The sky comes down to about the height of the mast. Your air wizard rolls up his sleeves, takes hold of the wind and ties it in a knot. The sails drop. Behind you the storm goes round and round, looking for the end of it.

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
There's a storm ahead, all the way up. The captain puts her goggles down, looks at it, and puts them up again. "Not without an air wizard," she says. "Round we go."

`text-self`
There's a storm ahead, all the way up. "Not without an air wizard," says the captain, and puts her goggles up, and then sees you, and puts them down again.

- ▸ `try` Part it down the middle
- ▸ `round` Go round

`self`
You go out along the rail and put your hands in the storm and pull it open. It's heavier than it looks. They fly through between two black walls with lightning running up and down them, and the whole crew leaning out to touch it. Nobody says a word till you're out the other side. Then everybody pays the cook, who'd bet on you.

`self-miss`
It opens about as far as a letterbox. A bird comes out. It shuts.

`after-round`
You go round. It's a big storm, and it takes half the day. Somebody pays somebody else a penny.

`calmed`
There's a storm ahead, all the way up, and the gnomes are taking bets on it. Your air wizard goes out along the rail, clears her throat and parts it down the middle like a pair of curtains. You fly through on a road of blue sky, with lightning on both sides. The captain says she'd have charged more for the ticket if she'd known.

## wizard — A Wizard for the Weather

*As you leave. If you hire them, they calm any storm on the way.*

`water`
There's a woman on the quay sitting on her bag, in a very large oilskin. "Water wizard," she says. "I calm storms. You pay me by the day, and most days I eat sandwiches. You'll be glad of me on the other one."

`air`
There's a man on the quay with his hat tied on. "Air wizard. If it blows up out there, I'll blow it down again. I'm cheaper than drowning. I've had that put on a card."

`sky`
A gnome with a rope round her middle is sitting on the mooring mast. "Air wizard. Storms, gusts, the odd goose. The captain'll go *round* bad weather if you haven't got one of us, and round's a long way."

- ▸ `hire` Hire them for the weather ({fee})
- ▸ `without` Go without
- ▸ `sail-on` Go on

## trial — Test: the Mainland

**The Mainland** `hello`
A trial of the Mainland's map. Every road, ship and airship on it is running, and you've eighty crowns.

Brassmouth, the Red Wallow and every village in the Brazen Dominion are there to walk about. The other towns aren't built yet: they're only places on the map where you can sleep and go on.

Captain Hask at the Narrows Office and Tibbet Quillaby at the Sky Office will sell you a passage here in Gilden, or you can go from the map.

- ▸ `look` 🗺 Look at the map
- ▸ `stay` Stay on the quay
