# Anvilmoot’s houses

Who lives behind the doors in the rock, and their six stories. Used by `js/anvilmoot_houses.js` and `js/lead_soldiers.js`; how to read and edit this file: [README.md](README.md). What you read off the furniture is in the script, by the piece it belongs to.

## home

_any house: coming in, and helping yourself_

- ✦ `asleep` Everybody's asleep, back in the alcoves. The floor is stone, at least. It doesn't creak.
- ✦ `nobody` Nobody's home. Dwarves only lock what they've got a grudge about.
- ▸ `take` Take it
- ▸ `leave-it` Leave it
- ✦ `took` You pocket {what}. Nobody saw.
- ▸ `bye` Good day to you

## caught

`caught`
"And what," says {who}, very quietly, "is that in your hand?"

`caught-asleep`
A lamp is lit behind you. {who} is standing there in a nightshirt with a poker. "I'd put that down," says the poker, more or less.

`caught-street`
You are half out of the door when a hand like a shovel comes down on your shoulder. {who}, home early. "Lost something?"

- ▸ `sorry` Put it back and say you're sorry
- ▸ `pay` Pay for it, twice over ({price})
- ▸ `thessaly` Let Thessaly explain
- ▸ `keep` Keep it, and walk out

`sorry-said`
{who} watches it go all the way back to where it was. "Hm," is all you get. But it's a dwarf's "Hm", and it will be all round the hold by supper.

`paid`
{who} counts it, bites one, and nods. "Next time, knock. And ask. I'd have given it you."

`thessaly-wins`
Thessaly laughs, lays two fingers on {who}'s sleeve, and explains that you're valuing it, for a collector, in Gilden, who must on no account be named. By the end of it {who} has offered you both a seat. You put it back where it was, and she winks at you.

`thessaly-loses`
Thessaly explains that you're valuing it for a collector in Gilden. {who} listens to the whole thing. "My brother-in-law's from Gilden," says {who}. "Put it back."

- ✦ `kept` You walk out with it. Behind you, someone starts shouting your description, and it's a good one. Anvilmoot thinks less of you.

`barred`
"You." {who} doesn't get up. "I've a long memory and a short temper. Out."

- ▸ `out` Leave

## fine

_a guard in the street, once enough has gone missing_

**A guard of the hold** `fine`
A guard of the hold steps into your way and unrolls a list. "Things have been going missing. {n} of them, and every one the day a wizard was in the street. Now, I don't say it was you. I say it comes to {price}, and that if somebody paid it, I'd stop looking."

- ▸ `pay` Pay the {price}
- ▸ `deny` Say you know nothing about it

`paid`
"Funny how these things turn up," says the guard, and puts a neat line through the list.

`denied`
"No," the guard agrees. "Nobody ever does." The list is folded and put away, somewhere it can be got at again. Anvilmoot thinks less of you.

## knit

**Geale Knok** `first`
A very old dwarf woman is knitting something the size of a tent. "Come in, come in, mind the wool. It's a jersey. It's for a badger. Everybody asks." The needles don't stop. "They feel the cold on the ears. Sit down, you look like somebody who wants to be told things."

- ▸ `news` What's the news in the street?
- ▸ `badgers` Do the badgers like them?

`they-eat-them`
"They eat them," says Geale, with great contentment. "Every one. So I'm never short of something to do."

**Geale Knok** `again`
"Same chair, dear, it's still warm." She holds the jersey up against you, for scale, and shakes her head. "What are you after?"

`gossip-grudge`
"Next door but nothing: the Krak brothers. Thirty years, one house, one line of chalk down the middle. They say it was over a hammer. Somebody ought to carry a message across. I would, but I'd only make it worse. I'd enjoy it."

`gossip-cub`
"Young Kunif, two doors along, bought soap. Soap! A boy that age. He's washing something, and it isn't him."

`gossip-cellar`
"Hemati Gova, down in the lower rows. She buys lamp oil for two. Her Kupro's been dead four years. And there's a knocking, of a night. I don't say more than that. Well. I do, but not about that."

`gossip-birthday`
"The Meatailts lay a place for their boy. Every year, this week. He went down at Stonedeep, and there was meant to be a letter. She still looks up when the door goes."

`gossip-model`
"Zoldar Beinn's made the whole town out of chips and glue. It's very like. I'm in it. He's got one thing wrong, and I haven't the heart."

`gossip-army`
"Brazz and Duv, lower rows, down by the lanterns. Grown dwarves, playing with lead soldiers. They want a third. They always want a third. Duv cheats."

`gossip-thief`
"There's a light in the empty house. Far end, by the pines. There oughtn't to be a light in an empty house, ought there?"

`gossip-kettle`
"Peutar Hamma mends kettles, and he's a locked box he can't open. His wife had the numbers. She'd have written it down, she wrote everything down. It's a wonder the post office stood it."

`gossip-none`
"Do you know," says Geale, and for once the needles stop, "I think you've been in more houses than I have." She sounds quite put out about it.

## grudge

`first`
A thick line of chalk runs down the middle of the floor, across the hearthstone and up the wall. On either side of it is half a house: one chair, one mug, one bed. Two old dwarves with the same nose are sitting with their backs to each other.

"You can tell my brother," says {me_}, not turning round, "that there's a stranger on his side."

"You can tell mine," says {him_}, "that it's on his."

- ▸ `whats-the-line` What's the line for?
- ▸ `sorry-wrong-house` Wrong house. Sorry.

`the-line`
"Thirty years," says {me_}. "He knows what he did." "Thirty-one," says {him_}. "*He* knows." There is a silence with a lot of practice behind it.

"You've legs," says {me_} at last. "And no side. Take him a message."

- ▸ `go-on-then` Go on, then

`m0`
Kobalt folds his arms. "Tell him his snoring's loosened a slate. Tell him I've had to lie and listen to it for thirty years, every night, to be sure it doesn't stop."

`m1`
Kromeam considers this. "Tell him his cooking smells. Tell him it smells like Mother's, and he's no business doing it that well on his own."

`m2`
Kobalt says nothing for a bit. "Ask him if his knee's any better. No. Don't ask him that. Tell him he limps too loud."

- ▸ `as-spoken` Say it word for word
- ▸ `soften` Leave out the insult
- ▸ `sharpen` Leave out the rest

`r0-word`
You say it word for word. Kromeam starts to be angry, and then you see him get to the end of it. "To be sure it doesn't stop," he says, to his mug.

`r0-soft`
"He says he listens for you at night," you tell Kromeam. "In case you stop." Kromeam's ears go red. "Well," he says. "Well. Tell him I don't."

`r0-sharp`
"He says you snore," you tell Kromeam, "and it's bringing the roof down." "TELL HIM," says Kromeam, loud enough that nobody needs telling, "that he can sleep in the STREET."

`r1-word`
You say it word for word. Kobalt opens his mouth and shuts it. "It's her receipt," he says. "The barley one. There's always too much for one."

`r1-soft`
"He says you cook like your mother," you tell Kobalt. Kobalt looks at the pot for quite a long time. "There's always too much for one," he says.

`r1-sharp`
"He says your cooking smells," you tell Kobalt. A ladle goes past your ear and across the line. It's the first thing to cross it in years.

`r2-word`
You say it word for word, and all of it, the knee as well. "It's worse in the wet," says Kromeam. He has nearly turned round.

`r2-soft`
"He's asking after your knee," you tell Kromeam. "It's worse in the wet," says Kromeam. He has nearly turned round.

`r2-sharp`
"He says you limp too loud," you tell Kromeam. Kromeam gets up, limps to the line as loudly as he can, and limps back.

`stuck`
They're almost looking at each other. Then Kobalt says, "He sold Father's hammer," and Kromeam says, "*You* sold Father's hammer," and you can hear thirty years come down again like a shutter.

"It hung there." They both point at the same nail. "It was gone the morning after we buried him. I never touched it. So it was him."

- ✦ `ask-the-ledger` Who sold the hammer? The Moot-Hall keeps a ledger of every bargain and every grudge.

`wall`
By the time you've delivered the last one, Kromeam has gone to the wall and Kobalt has gone to the other, and each of them has come back with a stone. "If he wants a line," says Kobalt, "he can have a proper one."

They're both good masons. It's a lovely piece of work, and it only takes them an hour.

- ✦ `wall-up` The Krak brothers have built a wall. That's… not a mend. (The Moot-Hall's ledger might say who really sold the hammer.)

`waiting`
"Has he said sorry?" says {me_}. "Has *he*?" says {him_}. The nail between them has nothing on it. The Moot-Hall would have it written down, if anyone's hand but theirs was in it.

`truth-0`
"Who sold it, then?" says Kobalt, and Kromeam says it with him.

- ▸ `your-father-did` Your father did. For your prentice-papers. Both of you.
- ▸ `say-later` Not now

`truth`
You tell them what the ledger says: the hammer, sold by their father's own hand the week he died, for forty shillings; and below it, forty shillings paid to the Masons' Lodge, for two sets of prentice-papers. In his writing. *For my boys. Don't tell them, they'll only argue over who owes it.*

Nobody says anything. Then Kromeam gets down on his bad knee with his sleeve pulled over his hand and starts to rub out the chalk, and after a moment Kobalt gets down beside him and starts from the other end.

`truth-wall`
You tell them what the ledger says: the hammer, sold by their father's own hand the week he died, to buy two sets of prentice-papers. *For my boys. Don't tell them, they'll only argue over who owes it.*

There's a long silence from both sides of the wall. Then a stone comes out of it, and there's an eye behind it, and the eye is wet. "You laid this course crooked," says Kobalt. "I was angry," says Kromeam. It comes down a good deal faster than it went up.

- ✦ `mended` The chalk line is gone. The Krak brothers press ten shillings on you and won't hear a word about it. Anvilmoot thinks better of you.

`after`
"Tell my brother," says {me_}, "that he's burnt the barley." "He can hear you," you say. "I know," says {me_}, with enormous satisfaction. "Isn't it grand?"

## cub

**Kunif Glaodh** `first`
A small dwarf boy is standing in front of a washtub with his arms spread out, hiding about a third of it. "There's nothing in the bath," he says. The bath sneezes.

- ▸ `look` Look in the bath
- ▸ `bless-you` Bless you

`look-in`
It's a King Badger cub, the smallest you've ever seen, soaked to the skin and covered in soap. It has a bubble on its nose.

"She's a runt," says Kunif, all in a rush. "She was the last one and there wasn't room at the sow, and I heard them say she wouldn't do, and in the stories when they say that they take it up the mountain. So I took her first." His chin is going. "She won't eat. I've tried porridge. Are you going to tell?"

- ▸ `wont-tell` I won't tell
- ▸ `have-to-tell` The Badgermaster has to know

`worms`
"Really?" He wipes his nose on the badger. "She needs worms. The fat ones, from the farm. I'm not allowed down there since the thing with the cart. *You* could get one."

- ✦ `fetch-a-worm` The cub needs a worm: a bucket stands by the worm shed, south of the pens.

`told-him`
He goes very white and doesn't argue, which is worse. "Tell her she likes her ears done," he says. "Tell her that, at least."

- ✦ `tell-ambare` Tell Ambare Ghrain, by her lodge, about the cub in the bath.

`take-a-worm`
You choose a fat one. It chooses not to go. After a short disagreement it's in your pocket.

- ▸ `take-worm` Take one for the cub
- ▸ `not-now` Not now
- ✦ `have-worm` One fat worm, for a very small badger. You can feel it thinking.

`no-worm`
"Did you get one? A fat one? They're in the bucket by the worm shed." He looks at the tub. "She's gone quiet."

`eats`
The worm goes in at one end like a bootlace. There's a pause. Then the cub sits up in the bath, looks at you as if you'd invented the world, and sneezes on your boots.

"She likes you!" Kunif is hopping. Then he stops. "She'll want another one tomorrow. And she'll get big. They get really big." It has only just occurred to him. "Will you talk to Ambare? She might shout less if it's you."

- ▸ `ill-ask-her` I'll ask her

`waiting`
"Have you asked her yet? Is she cross? Did she do the eyebrow?"

**Ambare Ghrain, the Badgermaster** `ambare`
"A cub in a bath," says Ambare. "At the Glaodhs'. The runt from the Smoke sow." She does the eyebrow. "I've known since the morning it went. Who do you think left the stall on the latch?"

She looks away across the paddock. "Nobody takes them up the mountain. Nobody ever has. But a runt won't thrive in a stall, she wants somebody to sit up with her all night, and I've forty badgers and two grooms. That boy hasn't slept in a week. I couldn't have paid for it." A cough. "Tell him he's a stall-boy, sixpence a week, and to use *less soap*."

- ▸ `ill-tell-him` I'll tell him

- ✦ `go-back` Good news for Kunif, back at his house.

`good-news`
You tell him. He doesn't say anything at all. He gets into the bath, in all his clothes, and puts his arms round the badger, and you hear a muffled "*sixpence*".

- ✦ `cub-done` The cub will be called {name}, after you. It's too late to object. Anvilmoot thinks better of you, and Kunif gives you his lucky sixpence.

`after`
"{name}'s had four worms and a sock! Ambare says when she's too big for the bath she can have her own stall, and I can paint the slate." The cub bites your sleeve in a friendly way.

`cub`
The cub looks up at you out of the bath with the soap still on its nose, and makes a noise like a very small door.

**Beril Glaodh** `mum`
A tired dwarf woman with ore-dust in her hair is taking her boots off. "Sit if you like. Has he told you what's in the bath?" She holds up a hand. "Don't tell me. I sort ore ten hours a day. If I don't know, I don't have to know."

`mum-after`
"Stall-boy," says Beril. "Sixpence a week. He's bought me a comb." She turns it over in her hand. It has badger hair in it already.

## cellar

**Hemati Gova** `first`
"Shut the door, there's a draught." A dwarf widow in black has two cups out, and has filled them both. As she speaks there's a sound from under the floor: *knock, knock*. And then, after a moment: *knock.*

She sees you hear it. "Pipes," says Hemati.

- ▸ `pipes` Those aren't pipes
- ▸ `let-it-be` It's a cold night for pipes

`tells`
Her face doesn't change, but she sits down. "Two and one. It's how my Kupro knocked, when he'd forgotten his key. Every night for thirty years." *Knock, knock.* "He went four winters ago. And the spring after, that started, under the cellar." *Knock.*

"It's not him. I'm not soft. I've been down with a lamp, I've seen it: it's stone, with eyes like coals. I leave it a bit of gravel. It's never hurt me. But I can't shift it, and I can't sleep, and I can't," she says, and then doesn't finish. "You're a wizard. Go and look. Don't you hurt it if you don't have to."

- ✦ `look-below` The trapdoor in the corner goes down to Hemati Gova's cellar.

`about-kupro`
"What was he like? He was a waller. He was slow, and he never dropped a stone in his life. He dropped his wedding ring, though, the week before he took ill, walling up that cellar. Heard it go, down behind the footings. He had half the wall out again looking. 'The mountain's got it,' he says. 'I'll have to ask for it back.'"

- ▸ `ask-kupro` Ask about Kupro
- ▸ `ill-go-down` I'll go down

`trap-shut`
A trapdoor, barred on this side. Something under it goes *knock, knock*; and then *knock*. It doesn't seem to be your business. Yet.

`trap`
Cold air, and a ladder. At the bottom, in the light of your lamp, half of the cellar wall turns its head and looks at you.

It's a stonewake, one of the mountain's own, up to the waist in the footings. It lifts one great fist and very gently, as if it had been told to be careful with the house, it knocks on the underside of the floor. Two, and one. It doesn't open its other hand.

- ▸ `ring` Hold out your open palm, and ask for the ring
- ▸ `ward` Wrap it in a ward, and wait
- ▸ `fight` Strike it down
- ▸ `back-up` Go back up

`ring-only`
You hold out your hand. The stonewake looks at it. The coals of its eyes brighten, and it leans forward, and the whole house leans with it: plates go, upstairs. It wants to. It can't come to you without bringing the cellar down. Something will have to hold the wall up while it moves.

`ward-only`
You ask it what it wants, and it holds out its shut fist, and draws it back. Two, and one. It's waiting for something. Perhaps Hemati knows what a mountain might have of hers.

- ✦ `cant-ward` You'd need to know how to raise a ward.

`ward-fails`
The ward frays, a stone drops, and the stonewake sinks back up to its shoulders and shuts its eyes. It isn't angry. It has a great deal of time.

`given`
Your ward takes the weight. The stonewake comes up out of the wall as slowly as a tide and opens its hand, and there in the middle of a palm like a millstone is a gold ring, scratched, and quite small.

It had found it. It had come up all that way to bring it back, and knocked, the way it had heard him knock; and nobody had known what it was asking.

It waits till your fingers have closed. Then the light goes out of its eyes and there's only a wall, a good one, with not a stone out of place.

- ✦ `have-ring` Kupro's ring. Take it up to Hemati.

`ring-back`
You put the ring on the table. She looks at it for a long time without touching it. "Well," says Hemati. "He did ask for it back, then."

She puts it on, above her own. Then she picks up the second cup, and drinks it herself. "I'll sleep tonight," she says. "Go on with you. No, wait." And she gives you a stone from the mantel, round and heavy and humming. "He always said it was lucky. It's been no use to me. *You* go down holes."

- ✦ `ring-done` Two lodestones, and a quiet house. Anvilmoot thinks better of you.

`fought`
You come back up the ladder with stone-dust in your hair. It's very quiet. Hemati stands listening to it.

"It never hurt me," she says, after a while. "I did say." She pours one cup.

- ✦ `fought-done` Among the rubble: three lodestones, and a gold ring, scratched. You leave it on Hemati's table. She doesn't ask where it was.

`after`
"I sleep right through," says Hemati. She has a ring on each hand, and one cup on the table. "I miss it, you know. Isn't that daft?"

`after-fought`
"Quiet, isn't it?" says Hemati Gova.

## fight

`win`
The stonewake comes apart, block by block, not fighting very hard. The last piece to fall is a hand, shut tight on something.

`lose`
You wake on the kitchen floor with a cold cloth on your head. "It put you out through the trapdoor," says Hemati. "Ever so careful." From below: knock, knock. Knock.

## birthday

**Dolomi Meatailt** `first`
The table is laid for three: stew, black bread, and a honey cake with candle-ends stuck in it. There are two people. "It's our Nikil's birthday," says Dolomi. "He'd be forty. We do it every year. You'll have some cake."

"He went down to Stonedeep," says her husband, Billon, "when the old Delve was open. He was in the Topstone gang when the roof came in." He straightens the third fork. It was straight already.

- ▸ `sit-down` Sit down with them
- ▸ `sorry` I'm sorry. I'll leave you in peace

`sat`
You sit in the only empty chair, and nobody minds, and you hear about the time he put a badger in the Thane's bed.

"He wrote every week," says Dolomi, cutting the cake much too large. "The last one never came. They said there was one. A friend of his said, he was writing it, that night, he had it in his hand." She licks honey off the knife. "It'll be down there still. I'd have liked to know what he said."

- ✦ `letter-known` Nikil's last letter is somewhere in the Topstone, the first layer of the old Delve at Stonedeep.

`ask-again`
"No letter?" She says it lightly. "No. Well. It's a big place."

`no-delve`
"The Delve's been shut since," says Billon. "Durin's opening it up again, they say. He wants help with it. Torvi Anvilson's the one to ask, she's a stall at Hollowmere. If you were ever down there…" He doesn't finish.

`has-delve`
"You've been down there," says Billon slowly. "You've dug it out. They're saying it's a proper hold again." He takes hold of the edge of the table. "You can *walk* there."

- ▸ `ill-look` I'll look for it
- ▸ `write-one` Write one yourself, and say you found it
- ▸ `give-letter` Give them Nikil's letter

`forged`
You do your best. It's a kind letter. You bring it in and Dolomi reads it aloud to Billon, all of it, and when she gets to the end she folds it up small.

"It's lovely," she says. "It's spelt right." She pats your hand. "He never could spell. Thank you, dear. It was a kind thing to do."

- ✦ `forged-done` She knew. But she's put it on the shelf with the others.

- ✦ `near` The Topstone. The old gang worked by the head of the stair, Billon said.

**A letter, trodden into the floor of the Topstone** `letter`
*Dere Mam and Da, hop you are wel. I am wel. We are neer the good seem now. Iarrann snorz. I hav sum munny put by and I no you wil say keep it but I wantid to say it is for the roof. Do not let Da go up on it him self. I am comming home for my birfday so do not eat all the cak. Yor luving sun Nikil. PS it was me who put the bajer in the Thanes bed.*

- ▸ `take-letter` Take it to Anvilmoot
- ▸ `leave-letter` Leave it for now
- ✦ `have-letter` Nikil's letter. His mother and father are in the lower rows at Anvilmoot.

`read`
Dolomi reads it standing up. At "the roof", Billon makes a sound. At the end she starts to laugh, and it goes on, and she has to hold on to the chair, and it isn't all laughing.

"It *was* him," says Billon. "It *was* him! I told the Thane to his face it wasn't!"

"Coming home for his birthday," says Dolomi. She wipes her eyes, and takes the third plate, and cuts the cake, and puts it in front of you.

- ✦ `read-done` They give you Nikil's own flask, still full: the best remedy in the hold. Anvilmoot thinks better of you.

`after`
"The Thane came himself," says Billon. "I showed him the letter. He read the last bit twice. Then he had to go and stand outside." There are three plates out, and the letter has a frame.

**Billon Meatailt** `billon`
"She does the cake," says Billon. "I do the candles. I'm not to be trusted with the cake."

## model

**Zoldar Beinn** `first`
A dwarf with glue in his eyebrows is lying full length beside a town. It's this one: the whole of Anvilmoot in stone chips, on a table made for it. The badgers are the size of beans. There's a bean-sized wizard going in at a tiny door.

"Eleven years," says Zoldar. "I paced it all out myself. There's one thing in it that nobody's ever spotted. Go on. Have a good look. Go out and check if you like, they all do."

`again`
"Back for another look?" Zoldar blows dust off a chimney. "One thing that isn't out there. Or isn't *supposed* to be."

- ▸ `whats-odd` I've spotted it…
- ▸ `just-looking` Just looking

`which`
"Well?" says Zoldar. "What have I put in that you can't see from the street?"

- ▸ `lanterns` The four lanterns round Gate Square
- ▸ `door` A little door, between the Moot-Hall and the Great Gate
- ▸ `pool` A pool in the badgers' paddock
- ▸ `turntable` A round plate for turning carts

`wrong`
"That's there," says Zoldar kindly. "You've walked past it. Off you go and look."

`right`
He sits up. It takes a while, and some of a roof comes with him. "Eleven years," he says, "and it's a *wizard*."

"I paced that cliff. Forty-one paces outside. And I'm a guest at the Moot, I've paced it inside, and it's thirty-six. There's five paces of mountain nobody's accounting for. So I put a door in, where I'd have put one." He holds up one finger. "I'm too wide to go squeezing about after it. *You* go and lean on the rock. A bit left of the west banner. And if it opens, you come back and tell me what's in there, because it's going in the model."

- ✦ `find-the-door` Look for a hidden door in the cliff, between the Moot-Hall and the Great Gate.

`waiting`
"Lean on it," says Zoldar. "Left of the west banner. Did you *lean*?"

`tell`
You tell him: the little room, the two chisels, the letters over the bed. He writes it all down on his cuff. Then he takes a pair of tweezers and a chip no bigger than a crumb, and puts a very small light behind a very small window.

"The Sister's room," he says. "Well, I'm blowed. She never trusted him with the key."

- ✦ `model-done` Zoldar gives you a crown, and carves you into the model: just left of the west banner, leaning. Anvilmoot thinks better of you.

`after`
"You're in it for good now," says Zoldar. "I've given you a better hat."

## army

**Brazz Armakhd** `first`
Two old soldiers are bent over a table painted like a mountain pass. On it, rank on rank, are a hundred and more little lead figures, every one painted down to the buckles. "Grimscar," says Brazz. "We were *there*. He was behind a rock."

"I was *holding* the rock," says Duv.

"It wants three," says Brazz. "One for us, one for the goblins, and one to stop him cheating. I'm too close to it. *You* be us."

**Brazz Armakhd** `again`
"There's a chair," says Brazz. "Duv's been setting up since breakfast. He's moved that crag. I saw him."

- ▸ `play` 🎲 Command the dwarves
- ▸ `about-it` What happened at Grimscar?
- ▸ `maybe-later` Another time

`story`
"Goblins came through in the thaw," says Brazz. "Two hundred of us, a deal more of them. We'd the crags either side, and we stood, and stood, and let them come on to us. That was the trick of it. Old Thane Uva said, 'Anybody can run at a thing.'"

"Then the badgers went round the side," says Duv.

"Then the badgers went round the side," Brazz agrees. They both look at the table. There's one figure at the back, lying down, painted with more care than any of the others. Neither of them mentions it.

`won-first`
Duv takes his goblins off one at a time, grumbling. Brazz has gone quiet. Then he picks up the figure at the back, the one lying down, and stands it on its feet in the middle of the pass, among the others.

"There," he says gruffly. "He'd have liked that one." He counts ten shillings into your hand. "Winner's purse. It's been in the box since we made it. Nobody ever beat him."

- ✦ `won-toast` You held Grimscar Pass. Anvilmoot thinks better of you.
- ✦ `won-again` The pass holds. Duv says the crag was in the wrong place.
- ✦ `drew` A draw. Both of them claim it.
- ✦ `lost` The goblins have the pass. "Stand and *let* them come," Brazz says. "Anybody can run at a thing."

**Duv Biodak** `duv`
"I always have the goblins," says Duv. "Somebody's got to. You get fond of them." He straightens a very small spear. "I paint them all different. He does his all the same. That's dwarves for you."

## soldiers

_on the table itself: js/lead_soldiers.js_

`the-goblins-are-swept-off`
The pass is held! Brazz thumps the table and six goblins fall over.

`both-armies-limp-home`
Neither side can say they had it. Both sides will.

`the-pass-is-lost`
The goblins pour through. "Best of three?" says Duv.

`rules`
- Yours are the blue regiments, at the near edge. Tap one, then a gold square to march there, or a foe marked red to strike it.
- To shoot, a regiment of Crossbows must stand still. Everybody else has to get beside the foe.
- In a fight both sides strike at once, up to five figures each. A charge, more than five figures left, and friends beside the same foe each count for the side that has them.
- Whoever comes off worse tests their nerve on two dice. Fail, and the whole regiment runs.
- After seven rounds, the side with more of its army left has the day.

## hide

**Garnet Ruble** `first`
A dwarf woman is sitting with her feet up in a room full of toys, eating a sandwich in complete silence. "Hide and seek," she says, low. "I've three of them. I told them I'd count to a thousand." She takes another bite. "You can find them if you like. No hurry."

**Garnet Ruble** `again`
"They want to go again," says Garnet. "They always want to go again."

- ▸ `coming-ready-or-not` Ready or not…
- ▸ `let-them-hide` Give her five more minutes
- ✦ `start` Three small dwarves are hiding in this house. Look in the furniture!

`let-be`
"Bless you," says Garnet, with her mouth full.

`still`
"Not all of them yet," says Garnet. "Listen for the giggling."

- ✦ `nobody-here` Nobody in there. Somebody giggles, somewhere else.
- ✦ `found` {who}! "How did you KNOW?" ({n} of 3)
- ✦ `all-found` All three! They've clubbed together for a prize: {prize}.
- ✦ `tomorrow` All three! "Again! AGAIN!"

`kid`
"We've got badgers under our bed," says {who}. "Pretend ones. They're allowed."

## moot

**Zpekul Zaighead, clerk of the Moot** `first`
"Quiet, please, this is a place of argument." The clerk has ink to the elbows and a ledger as big as a door. "Every bargain struck in Anvilmoot, and every grudge sworn, since the Gate was hung. The bargains are the front half. The grudges are the *rest*."

**Zpekul Zaighead, clerk of the Moot** `again`
"Bargain, grudge, or merely cold?" says the clerk, without looking up.

- ▸ `krak` Look up the Krak brothers' hammer
- ▸ `swear` I want to swear a grudge
- ▸ `read-one` Read me an old one
- ▸ `no-thank-you` Just warming my hands

`hammer`
The clerk turns back thirty years without having to look for it, and runs a finger down. "Krak. One war-hammer, sold by Ztaoin Krak, father, in his own hand, the week he died. Forty shillings. And below it: forty shillings, to the Masons' Lodge, two sets of prentice-papers, Kobalt and Kromeam." The finger stops. "There's a note. *For my boys. Don't tell them, they'll only argue over who owes it.*"

The clerk takes off their glasses. "Thirty years," they say. "And nobody *asked*."

- ✦ `know-hammer` Their father sold the hammer himself, for the brothers' own prentice-papers. They ought to hear it.

`swear-who`
The pen is dipped. "Against whom? Think about it. It doesn't come out."

- ▸ `squop` Squop, who plays winks at the Wren's Nest
- ▸ `proctors` The Proctors of Wrenford
- ▸ `stairs` Staircases
- ▸ `nobody` Actually, nobody

`sworn`
"*{me}*," the clerk writes, saying it aloud, "*swears a grudge against {whom}, to be settled in full, with interest.*" The ink is sanded. The page is turned. You feel oddly better. "That's how it works," says the clerk.

`sworn-already`
"You've one open," says the clerk. "Against {whom}. The Moot allows visitors one. Settle it first."

`none`
The clerk looks at you over their glasses for some time. "Then what," they ask, "do you *do* of an evening?"

`old-ones`
- "*Year 212. Against the River Hollow, for being wet. Unsettled.*"
- "*Year 640. Against my cousin Muntz, for whistling. Year 641: against my cousin Muntz, for stopping, so that I was left waiting for the end of it. Both settled by pie.*"
- "*Year 877. Against the Thane, for sitting on my hat. Settled: the Thane sat on it again, on purpose, and it came right.*"
- "*Year 903. By a badger. No name given. There's a paw-print, and a sum of money. We never got to the bottom of it.*"
- "*Year 1021. Against whoever wrote the entry above, for the handwriting. Unsettled. We think it was himself.*"

## kettle

**Peutar Hamma** `first`
Kettles hang from every inch of the ceiling, and a dwarf with a soldering iron looks out between them. "If it's a hole, a penny. If it's a spout, twopence. If it's that," and he nods at an iron strongbox on the table, "I can't help you. I can't help me. It was Zeude's. She set the numbers, and then she went and died on me, and never said."

- ▸ `whats-in-it` What's in it?
- ▸ `the-numbers` Second of the Thaw. Try two, and three
- ▸ `good-luck` Good luck with it

`dont-know`
"Don't know! That's what's driving me up the wall. I've tried her birthday. I've tried mine. I've tried hitting it." He looks at it, not angrily. "She was a great one for writing things down. I've looked all through the house."

- ✦ `ask-post` Peutar's wife wrote everything down. Who would she have written to?

`again`
"Still shut," says Peutar. "Tried it on the badgers' birthday yesterday. Nothing."

`opens`
He turns the dials: two, and three. "Second day of the third month. That's nothing, that's only the day we…" The lid comes up by itself.

It's full to the top with little coins, and lying on them there's a card. *For a kettle of our own, with no holes in it. You great soft lump. Z.*

Peutar sits down among the kettles. He blows his nose for a long time on something he was meant to be polishing. "She *said* I'd forget the day," he says.

- ✦ `kettle-done` Peutar counts a crown into your hand, and won't take it back. "She'd have liked you. She liked anybody who read other people's post."

`after`
A new copper kettle is singing on the hearth, with not a hole in it. "Tea?" says Peutar.

## post

**Agate Klaidhav** `first`
"I was postmistress forty years," says Agate. "Up the mountain, down the mountain. Never lost one." She taps a drawer. "I've eleven in there I couldn't deliver, though. No address. People will do it. *To my love*, they put. *To the fat one*. I can't throw them out. It'd be like drowning something."

**Agate Klaidhav** `again`
"Still eleven," says Agate. "I read them to the cat. There's no cat. I read them."

- ▸ `see-them` May I see them?
- ▸ `never-mind` I'll leave you to it

`the-letters`
She spreads them out like cards. Most are about the weather. One's in a round, firm hand: *P. You will forget, so I am putting it down. The box opens on the day we met, and if you've forgotten THAT, you great soft lump, you may ask at the post office. Second of the Thaw. It was the third month. You had a hole in your bucket. Z.*

"I never found out who P. was," says Agate. "I asked every Platanam in the hold."

- ✦ `know-numbers` "P.", who has a box, and mends holes… The numbers are two and three.

`after`
"Ten," says Agate, counting the drawer again. "*Ten*. The kettle man! He's walked past my door every day for six years."

## oven

**Orainze Kradh** `first`
The heat meets you at the door. A baker with forearms like bolsters slaps a loaf on the table, and the table complains. "Stonebread. It'll keep a year. It'll stop a crossbow bolt. If you want *soft*, there's Hollowmere."

**Orainze Kradh** `again`
"You've still got your teeth, then," says Orainze. "Another?"

- ▸ `buy` A loaf ({price})
- ▸ `no-bread` No, thank you
- ▸ `had-one` You've had one today

`eat`
You work at it for a while. It's like eating a very good building. By the end you feel as though somebody had put you back up on proper foundations.

- ✦ `ate` Stonebread. +{n} HP, and an ache in the jaw.

## thief

**Dab Sculley** `first`
The house is empty: bare walls, a dust-sheet, and a man halfway through the window with a sack. He's human, and he has stuck.

"Evening," says the man. "I'm the, ah. I'm the new tenant." Something in the sack goes *clonk*, and a silver candlestick looks out of it. "All right," he says. "I'm not the new tenant."

- ▸ `turn-in` Call the guard
- ▸ `let-go` Put it all back, and I never saw you
- ▸ `split` I'll have half
- ▸ `leave-him` Say nothing, and shut the door

`turned-in`
You put your head out and shout. It takes four guards to get him out of the window, and none of them hurries. "Fair enough," says Dab Sculley, going by. "You want to watch that sill, though. It's a shocker."

- ✦ `turned-in-done` The goods go home, and the guard-sergeant stands you a reward: five shillings. Anvilmoot thinks better of you.

`let-gone`
"What, *all* of it?" He sees your face. "All of it. Right." It takes him most of an hour, and at each door you hear him wipe his feet. The last you see of him he's going down the mountain path with an empty sack, whistling, and lighter altogether.

- ✦ `let-gone-done` Everything's back where it was. In the window-sill you find what he left for you: a shilling, and a very good lockpick you've no idea how to use.

`splits`
"A *professional*," says Dab, delighted. He counts it out on the dust-sheet, one for you, one for him, and shakes your hand, and is gone. It's some time before you notice that he had two shares.

- ✦ `splits-done` Twelve shillings' worth of other people's silver. It's heavier than it looks.

`stuck`
"Still here," says Dab, from the window. "I don't suppose you've some butter?"

## journal

`j-grudge`
Anvilmoot: the Krak brothers' line. Who sold their father's hammer? The Moot-Hall's ledger may say.

`j-grudge2`
Anvilmoot: the Krak brothers' father sold the hammer himself. Tell them.

`j-worm`
Anvilmoot: Kunif's badger cub needs a worm, from the bucket by the worm shed.

`j-worm2`
Anvilmoot: take the worm to Kunif's cub.

`j-ambare`
Anvilmoot: speak to the Badgermaster about the cub in the bath.

`j-news`
Anvilmoot: Kunif is to be a stall-boy. Tell him.

`j-cellar`
Anvilmoot: something knocks in Hemati Gova's cellar.

`j-ring`
Anvilmoot: take Kupro's ring up to Hemati Gova.

`j-letter`
Anvilmoot: Nikil Meatailt's last letter lies in the Topstone, in the walkable Delve at Stonedeep.

`j-letter2`
Anvilmoot: take Nikil's letter to his mother and father.

`j-door`
Anvilmoot: a hidden door in the cliff, a bit left of the Great Gate's west banner?

`j-door2`
Anvilmoot: tell Zoldar Beinn what was behind the door.

`j-box`
Anvilmoot: Peutar Hamma's box opens to numbers his late wife wrote down for somebody.

`j-box2`
Anvilmoot: try two and three on Peutar Hamma's strongbox.
