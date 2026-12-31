# The four companion fighters

How Kazt, Ponn, Iestyn and your badger come to walk with you, and Ponn's wages. What they say on the road is in [party.md](party.md) and [companions.md](companions.md). Used by `js/explore_fighters.js`; how to read and edit this file: [README.md](README.md).

## kazt — Kazt Zgiath, on the Ore Road

- ▸ `title` A Wagon on the Ore Road

**What you see** `wagon`
An ore wagon stands slewed across the road with its mules screaming. Three men have it surrounded. They would have it by now, but there is a dwarf in the way, and he does not seem to have noticed that he is outnumbered.

"One," he is saying, behind his shield. "Two, three. Three of you. You want to go home and fetch some more?" Then he sees you. "And who’s that? No. No, don’t come over here, it’s dangerous! Does nobody look where they’re going?"

**What you see** `wagon-again`
The same wagon, the same dwarf, and three new men. He looks round his shield at you. "Oh, it’s you. Going to walk past again? Good. Sensible. Somebody ought to be."

- ▸ `help` ⚔ Help him
- ▸ `walk-on` Walk on by
- ▸ `fight` The Ore Wagon
- ▸ `win` The last of them goes off across the fields without his boots.
- ▸ `lose` The dwarf stands over you till they give it up. You remember that much.

**Kazt Zgiath** `after`
He walks once round the wagon, then once round you. "One wagon. Four mules. One wizard, breathing." He nods, and starts again from the beginning.

"Kazt Zgiath. Nineteen years on this road and I’ve never lost a wagon. You came running at three men in a *robe*. Who looks after you? Nobody? I knew it. I could tell from the way you were standing."

He hands the reins to the carter. "Next one’s got a guard waiting at Chepstead. I’ll see you as far as where you’re going. Somebody has to."

- ▸ `come-along` Come along, then
- ▸ `another-day` Another day, perhaps

**Kazt Zgiath** `joins`
"Keep where I can see you. Not that side. *This* side." He falls in beside you, and you hear him under his breath: "One, two…"

**Kazt Zgiath** `waits`
"Suit yourself. I’ll be at the Wheatsheaf in Chepstead, not worrying about it." He watches you out of sight. He is still watching when you look back.

- ▸ `on` On your way

## ponn — Ponn'kupp'xogga, on Gilden's quay

**Ponn** `hello`
An orc woman is leaning on an axe as tall as you are, eating a raw onion with every sign of interest. "They told me it was an apple," she says. "I am going to finish it. Now I will know."

She looks you over. "You are a wizard. People want to hit wizards. I am Ponn’kupp’xogga, off the Tuskhold boat, and I stand in front of people for money. Would you like to be stood in front of?"

**Ponn** `back`
"Still not hit yet? Good for you. Bad for me." She has moved on to a pickled egg.

- ▸ `hire` Hire her ({fee}, then {wage} every dawn)
- ▸ `for-sale` And if someone pays you more?
- ▸ `no` Not today
- ▸ `go-on` I see

**Ponn** `honest`
"Then I tell you, and you pay me more. It is very simple." She thinks about it. "A man yesterday offered me three crowns to hit you. I said I had not met you. Now I have met you, and I am asking {fee}. You are saving two crowns. I would take it."

**Ponn** `hired`
She bites the coin, looks surprised, and bites it again. "I have not worked for a wizard before. This is a good day." She shoulders the axe and goes to stand exactly between you and everybody else on the quay. "{wage} every dawn. If you forget, I will not be angry. I will just be standing somewhere else."

- ✦ `takes-wage` 🪙 Ponn takes her {wage}. "Thank you. You were not hit."
- ✦ `unpaid` 🪙 Your purse can’t cover Ponn’s wage. She’ll stand and watch till she’s paid.
- ✦ `birthday` 🎁 Ponn hands you {sum}, wrapped in a cabbage leaf. "Happy birthday." It isn’t your birthday. "It is somebody’s."
- ▸ `pay-now` 🪙 Pay her ({wage})

**Ponn** `paid`
"Good. I had found a very nice place to watch from, but it is better work here."

**Ponn** `watching`
"I am not guarding you today. I am looking at that bird. If something hits you, I will be sorry, and I will tell you what it looked like."

## iestyn — Iestyn Hebog, at Elfhome

**Iestyn** `notes`
A tall elf with a longbow is waiting for you, and has the look of having been waiting correctly. He opens a small book.

"Iestyn Hebog, of the Talons. The Talon-Captain is my uncle. It has not been an advantage. I keep the record of disturbances in the Moriquende. There were eleven this year. You were at nine." He turns a page. "I looked into the other two. You had just left."

"I have stopped looking for the trouble. It is more efficient to stand next to you."

- ▸ `come` Come with me, then
- ▸ `see-the-notes` May I see the notes?
- ▸ `not-yet` Not yet
- ▸ `go-on` I see

**Iestyn** `reads`
He holds the book so that you can read it and he can still hold it. *Fire. Wizard present. Shouting. Wizard present. Drums, wizard present, wizard shouting. A quiet week. Wizard asleep.*

"I have been fair," he says.

**Iestyn** `joins`
"I have told my uncle I expect to be gone some time. He said, ‘Good.’" He considers this. "He was pleased for me."

He does not see why you are smiling, and makes a note of it.

## badger — your own King Badger, from the Badgermaster

- ▸ `keep-one` 🦡 Can I keep one of mine?
- ▸ `swap` 🦡 I’d like a different badger
- ▸ `yours` {badger}, a {coat} (yours)
- ▸ `buy` {badger}, a {coat} ({cost})
- ▸ `back` Never mind

**The Badgermaster** `which`
"One you reared yourself, and reared right? Aye. It’s only pining for you anyway. Give me back the {cost} I paid you for it and it’s yours for good. One at a time, mind. Two of them in one party and there’s no party."

**The Badgermaster** `kept`
She opens the gate, and {badger} comes through it, round it and slightly under it, and sits on your foot. "There. Cast what it likes near it and it’ll fight like three. Cast what it hates and it’ll sulk. You’ll have worked out which is which by now."
