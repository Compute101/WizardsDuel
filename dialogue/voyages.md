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
The sky comes down to about the height of the mast. The captain shouts for a wizard, and everybody looks at you. You haven't got as far as storms yet. You say so. It's a long walk back below.

`text-self`
The sky comes down to about the height of the mast. The captain shouts for a wizard. Everybody looks round, and then everybody looks at you, and you find you've already put your sandwich down.

- ▸ `try-water` Have a word with the sea
- ▸ `try-air` Take hold of the wind
- ▸ `try-ward` Put a ward round the ship
- ▸ `below` Go below and hold on to something
- ▸ `on` Sail on

`self-water`
You lean out over the side and tell the sea to lie down. It's so surprised at being asked that it does. There's a round flat place with the ship in the middle of it, and the storm going on all round the edge like people at a window. The crew give you the good chair.

`self-air`
You catch the wind by the end and pull. It comes in hand over hand, yards and yards of it, until there's a great roaring heap of it on the deck and not a breath anywhere else. You sit on it till morning. The captain asks if she can keep a bit.

`self-miss`
You very nearly have it. Then the sea notices which one of you is bigger.

`ward`
You stand at the mast and put a ward round the whole ship, bowsprit to rudder. The storm comes down on it like a drunk on a shut door. It leans on it all night. Inside, somebody lights a pipe, and the smoke goes straight up.

`ward-miss`
The ward gets about as far as the galley. The galley's fine. The rest of the ship has a storm in it.

`after-below`
You hold on to a bunk. The bunk lets go of the wall. It blows you half a morning off your course, and you come up {hurt} HP worse off, with a very good story.

### lightning — Lightning

*A Lightning ward drinks it, and leaves a piece of stormglass. Any other ward holds most of it off.*

`text`
No wind at all. The sea's gone the colour of a slate, and everybody's hair is standing up. A bolt comes down a mile off. Then half a mile. The captain looks at the mast, which is the tallest thing for sixty miles, and then she looks at you.

- ▸ `own` Put a Lightning ward round the ship
- ▸ `ward` Put a ward round the ship
- ▸ `hope` Lie down flat and hope

`drunk`
The bolt comes straight down on the mast, and your ward opens its mouth and drinks it. It has three more. When it's over the whole ship is humming very faintly, and there's a piece of stormglass on the deck, still warm. The captain says you're to have the good cabin.

`held`
The ward isn't made for this, and it knows it. It holds. It sheds the big ones over the side, where they boil a few fish, and lets one little one in, which runs up the mast and sets fire to the flag. They spend two hours up there with a bucket and a needle.

`struck`
It hits the mast. There's a white noise, and then you're sitting down, {hurt} HP worse off, and somebody's putting your hat out. The mast is in two pieces. They've got rope. They've got a great deal of rope. It takes five hours.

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

### lightning — Lightning

`text`
The clouds have started to flicker, on the inside, like somebody looking for something with a candle. The captain taps the brass on the rail, and it bites her. She looks up at the balloon, which is very large, and then at you. "Any thoughts?" she says.

- ▸ `hope` Say you haven't

`drunk`
The first bolt goes for the balloon. Your ward gets there before it, and swallows it whole. After that they come one after another, like dogs that have heard a plate. The gnomes run round the deck with a jar. They fill the jar. They give you the piece of stormglass from the bottom.

`held`
Your ward was meant for other things, but it does its best. The bolts slide off it, all but one, which gets a rope. You all hang a bit to the left for two hours, while a very small gnome with a very large needle goes up and sees to it.

`struck`
It gets the balloon. It's not a big hole. It's a big *noise*. You come down through the clouds a good deal quicker than you went up, and spend five hours on a hillside holding a patch while a gnome sits on it. A shepherd watches. He doesn't ask.

### storm — The Storm Ahead

`text`
There's a storm ahead, all the way up. The captain puts her goggles down, looks at it, and puts them up again. She looks at you. You shake your head. "Round we go," she says.

`text-self`
There's a storm ahead, all the way up. "Round we go," says the captain, and puts her goggles up, and then remembers you're a wizard, and puts them down again.

- ▸ `try` Part it down the middle
- ▸ `try-ward` Put a ward round the ship, and go straight through
- ▸ `round` Go round

`self`
You go out along the rail and put your hands in the storm and pull it open. It's heavier than it looks. They fly through between two black walls with lightning running up and down them, and the whole crew leaning out to touch it. Nobody says a word till you're out the other side. Then everybody pays the cook, who'd bet on you.

`self-miss`
It opens about as far as a letterbox. A bird comes out. It shuts.

`ward`
You put a ward round the whole ship, balloon and all, and she goes straight in. The lightning finds you and runs all over the outside, looking for the way in. The gnomes put their noses up against it from the other side. "Again!" says the cook, when you're through.

`ward-miss`
The ward goes on nicely, and then slides off the balloon like a hat.

`after-round`
You go round. It's a big storm, and it takes half the day. Somebody pays somebody else a penny.

## trial — Test: the Mainland

**The Mainland** `hello`
A trial of the Mainland's map. Every road, ship and airship on it is running, and you've eighty crowns.

Brassmouth, the Red Wallow and every village in the Brazen Dominion are there to walk about. The other towns aren't built yet: they're only places on the map where you can sleep and go on.

Captain Hask at the Narrows Office and Tibbet Quillaby at the Sky Office will sell you a passage here in Gilden, or you can go from the map.

- ▸ `look` 🗺 Look at the map
- ▸ `stay` Stay on the quay
