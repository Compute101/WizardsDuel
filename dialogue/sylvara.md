# Galewood and Briar (Sylvara’s quest)

Somebody is felling the Moriquende’s galewood, and the galewood was holding something shut. Three acts: the living
wood, the felling camp, the Briar Queen. Used by `js/explore_sylvara.js`; the thorns themselves are in
[briar.md](briar.md); how to read and edit this file: [README.md](README.md).

## hers

_Sylvara, when you talk to her in your party_

- ▸ `ask` 🌳 The wood

**Sylvara** `quiet`
"The wood is quiet. Too quiet for the season." She has her head on one side, the way you'd listen at a door. "It will keep till I've learnt to grow a better skin. Trees have the right idea about that."

**Sylvara** `olwen`
"Olwen has sent for me. She used the good paper. Take me home, wizard, and don't dawdle on the way."

**Sylvara** `signs`
"We walk, and we look. Stumps, snares, and whatever the watch has seen. A wood tells you what's wrong with it if you're slow enough. It's marked on the wood's map, for those who aren't."

**Sylvara** `goblins`
"Goblins don't buy iron. Somebody is buying goblins. Find out who runs the warren and ask, with whatever sort of asking you prefer. And if there are Varg about, see how thin they are."

**Sylvara** `camp-not-yet`
"I know where they are now. I also know there are a dozen axes and one of me." She turns her hand over. "Roots hold a foot. I want something that answers a blade. When I can whip a vine across a clearing, we'll go and be rude to them."

**Sylvara** `camp`
"The western edge, past the last of our trees. Fight them, talk to them or drown their timber, I don't mind which. Only stop them."

**Sylvara** `after`
"Back to Olwen. She knew what was over there, wizard. I saw her face when I said it. I've known that face four hundred years and I've not seen it do that."

**Sylvara** `rally-not-yet`
"She was the best Warden there ever was, and I'm to walk up to her with what I've got?" It isn't quite a question. "Let me learn the outer rings. Meanwhile we hold what we can hold."

**Sylvara** `rally`
"Ask everyone. The Varg, the axes, the goblins, all of them. That's what she never did." She looks west. "Then through the camp and on, until it's tidy."

**Sylvara** `fallen`
"She's waiting," says Sylvara. "She has had a good deal of practice. Come on."

**Sylvara** `done-unbinding`
"She's asked for a chair by the window. She tells the blackbirds they're early." Sylvara is trying not to look happy, and it's going badly. "They are not early."

**Sylvara** `done-burnt`
"It will be green in forty years." She doesn't say whether that is a long time.

**Sylvara** `done-bound`
"I walked the edge at dawn. A Varg, two orcs and a goblin, arguing about a ditch. Balance is not peace. It will do."

## olwen

_Olwen Derwen, Eldest of the Elders, in Elfhome_

**Olwen** `begin`
"Sit down, Sylvara. No? Then I shall." Olwen puts a slice of wood on the table between you, dark gold, with rings as fine as thread. "This came down the Galewater. Sawn, and not by us. Somebody is felling the galewood."
Sylvara has gone very still.
"I can hear a tree fall from here," says Olwen. "I've heard none. So it's being done far off, or it's being done well, and I don't care for either."

- ▸ `begin-go` We'll walk the wood and find them
- ▸ `begin-later` Not today
- ▸ `other` Something else

- ✦ `begun` Galewood and Briar: find what the fellers have left behind them. Look for the gold stars on the wood's map (🗺).
- ✦ `come` Olwen has a chair out for Sylvara, and isn't in it.

**Olwen** `where-is-she`
"I can see from your face that it's bad," says Olwen, "so I'll wait and hear it with Sylvara in the room. Fetch her, would you?"

**Olwen** `who`
Olwen listens to all of it, and then she tells you a thing the Watch Table doesn't show.
"There was a Warden of the Wildwood too. Ysbail. She and Sylvara tended trees together, before the University had a roof. When the elves over there dwindled, she wouldn't leave the wood untended, so she bound herself to its roots, to keep it by herself." She straightens the slice of galewood on the table. "She did keep it. For three hundred years she kept it, with nobody to tell her when to stop."

**Sylvara** `who-sylvara`
"The galewood on our edge was the other end of the knot," says Sylvara. "They've cut it. She's coming to help us." You have never heard anyone say *help* like that.
"Then you'll want friends," says Olwen, "and more than one sort. It's the thing she never had. The Varg, if any will come. The axes, if you were decent to them. Even goblins, stars forgive me. They're to have the run of Elfhome till it's done, and I've put the spoons away."

- ▸ `who-go` We'll ask them all

- ▸ `goodbye` We'll find her

- ✦ `rally` Galewood and Briar: ask for help in Elfhome, hold back the briar, and go west through the felling camp to its heart.

**Olwen** `rally-again`
"She'll be in the oldest tree," says Olwen, "and she'll be very pleased to see you both. Don't let that worry you. No, do."

## signs

_the three things to find, on foot in the wood_

`stump-title`
A Numbered Stump

`stump`
The cut is clean and flat, and somebody has painted 114 on it in neat white figures, with a small tick. There's a stub of pencil in the grass. It's a very small pencil, for a very small hand.

**Sylvara** `stump-sylvara`
"Orcs did the cutting. Orcs don't do arithmetic at a tree." She puts her palm on the rings. "Nor do they tick it."

`snare-title`
A Line of Snares

`snare`
Forty wire snares, all along the run the deer use, and every one of them new. Goblins make snares out of gut and spite. This is good Gilden wire.

**Sylvara** `snare-sylvara`
"They're feeding a lot of people," says Sylvara. She takes the first one up, and the second, and it's some time before she's ready to go.

- ▸ `ask-lights` Seen anything out west?

**The watch** `lights`
"Lights. Past the last hex, where there's nobody to have one. Every night for three weeks, and hammering, and somebody singing the same song badly." A pause. "And two nights ago the trees behind the lights moved. I put it in the book as wind."

**Sylvara** `lights-sylvara`
"Was there a wind?"
"No, Warden."

- ✦ `found` Found: {n} of 3.
- ✦ `all` That's all three: a gnome who counts, goblins with Gilden wire, and lights in the west. The goblins are nearest. Somebody runs their warren.

## skrit

_Old Skrit, who runs the warren. She's small, and has a spoon through her hat_

**Old Skrit** `hello`
"No spears! We is talking!" The goblin in front of you is about a hundred, with a spoon through her hat and a brand new hatchet. "Them's lovely wizard clothes. Skrit runs this hole. Skrit has a *contract*." She says it the way other people say *dragon*. "Iron for deer. Iron for not saying who. So Skrit isn't saying."

- ▸ `buy` Better iron, for saying who ({cost})
- ▸ `thessaly` Let Thessaly read the contract
- ▸ `fight` We'll take the hatchets, then
- ▸ `leave` Leave her to it

**Old Skrit** `bought`
She bites the money, which is a good sign. "Orcs, with axes, right over the west edge. Big lady in charge, Grunna, very polite, very big. And a gnome that measures. He measured *Skrit*." She's still upset about it. "No more snares. No more biting you. Skrit's hole is Skrit's friends' hole now, that's the law, Skrit just made it."

**Thessaly** `thessaly-reads`
Thessaly holds the contract by one corner. "Darling, it isn't signed. It isn't even spelled. They needn't ever pay you a nail." She lets that sink in, and then the price drops a good deal, and Skrit tells you everything.

**Old Skrit** `beaten`
"All right! All right! West edge! Orcs and a gnome and a big lady!" The goblins are going down their holes like water down a drain. The last thing to go is the hat. "Skrit is telling *everyone* about you!"

`fight-title`
The Warren

`fight-win`
They've gone to ground, and left you eleven hatchets, a cooking pot and the way west.

`fight-lose`
You come to on the path with your boots tied together. They've been careful about the knots.

**Old Skrit** `after`
"Skrit is keeping an eye on the deer. Not like that. Skrit is keeping an eye on them *nicely*."

- ✦ `west` The fellers are past the western edge of the wood: {where}. It's on the wood's map.

**Old Skrit** `elfhome`
"They let us in the tree town! They counted the spoons first, Skrit heard them." She lowers her voice, which makes no difference. "Thorns came down our hole. We went out the back. We has a *lot* of back. One bit comes up right in the big lady's camp."

- ▸ `rally` Will you fight?
- ▸ `tunnel` Take us through the tunnel, to the camp
- ▸ `goodbye` Mind the spoons

**Old Skrit** `rallied`
"Fight the tree lady?" Skrit looks at her goblins. Her goblins look at each other. "Two of them will," she says at last. "They is the stupidest, but they's very keen."

## varg

_Hrothna Greyjaw, the pack’s alpha_

- ▸ `ask` The deer are going

**Hrothna Greyjaw** `hungry`
"Hrothna Greyjaw. I'd offer you meat." The alpha's ribs show, and she sees you see them. "There are wires on the deer-runs and hammering in the west, and the deer have gone where a deer goes. There's a sounder of boar still, in the thick of it. Big ones. We have tried them twice. With a wizard, a third time might go differently."

- ▸ `hunt` Hunt the boar with them
- ▸ `not-now` Not now

`hunt-title`
The Sounder

`hunt-win`
The pack eats, and the smallest eat first. Nobody says anything for some time. Then the alpha brings you a haunch, and puts it at your feet, and waits until you've picked it up.

`hunt-lose`
A boar has gone over you, and then, as far as you can tell, come back to do it again.

**Hrothna Greyjaw** `fed`
"You fed my pack. It isn't a debt. It's only that we'll know your smell now, and be glad of it."

**Hrothna Greyjaw** `elfhome`
The alpha is sitting very upright by the elves' gate, with her back to a wall. "The briar came over our den in the night. It moved the bones. We'd had them in order." Her ears are flat. "It put them in a different order."

**Hrothna Greyjaw** `elfhome-hungry`
"We came because there's nowhere else that has a smell. There's nothing to hunt out there. It has all been put away." Behind her somebody small is trying not to whimper. "I won't beg, wizard. I'm only telling you what's so."

- ▸ `feed` Buy them the Lodge's venison ({cost})
- ▸ `rally` Will you come west with us?

**Hrothna Greyjaw** `rallied`
"You could have cleared us out, the year you kept the watch. Many would." She shakes herself, nose to tail. "I'll come. One other with me. The rest must stay, or there's no pack."

## calybride

**Calybride** `hello`
"I've had to do the west watch myself, this month," says Calybride, who isn't built for ladders. "Nobody's been posted out there since your year. I've a stiff neck and a strange story, if you want either."

- ▸ `ask` We'll have the story

## gwilherm

_the Talon-Captain, in Elfhome, once the briar is loose_

**Gwilherm Hebog** `hello`
Gwilherm is oiling a bowstring that was perfectly well oiled already. "The briar's in the west hexes. I've had to pull my Talons in from their posts. I've never done that before." He doesn't look up. "I didn't care for it."

- ▸ `ask` We're going into the Wildwood

**Gwilherm Hebog** `rallied`
"I thought you might be." He's already taken down his second-best bow, and he gives you the best one's owner. "This is Derrien. Never missed, never mentions it. Bring them back."

## camp

_the felling camp, on the western edge_

- ✦ `arrive` The felling camp. Nobody stops you. Somebody waves.

**Sylvara** `sylvara-arrive`
"Eleven. Twelve. Thirteen." She's counting stumps. "That one was older than my mother."

**Durin** `durin-arrive`
Six hundred years growing, and they’ve left the good end in the mud. That’s not felling. That’s spilling.

**A feller** `feller`
- "Mind the slide. Bogdun didn't mind the slide." There's a pause, while everyone remembers Bogdun. "He's all right. He's just very far away."
- "Sap's been wrong all week. Warm. You put your hand on it and it's like somebody's neck."
- "We go home in a month. My girl's six. I'm bringing her a plank."
- "Good axes, these. Gilden steel. First thing anybody's *given* us since the Harrow went bad."

**Grunna Barkcleaver** `no-warden`
"There's an elf these trees belong to, isn't there?" says the orc with the axe. She has gone rather quiet. "I'll say what I've got to say to her. Bring her, if she'll come."

**A goblin** `goblin`
"I is guarding the biscuits." There are no biscuits. "I *was* guarding the biscuits."

## gusk

_Pellinor Gusk, surveyor, a gnome with a very long tape_

**Pellinor Gusk** `hello`
"One moment. Eleven and three quarters. Yes? Pellinor Gusk, surveyor, for House Quarrender." He shakes your hand and, you realise, measures it. "Marvellous stuff, galewood. You could put a keel of it through a thunderstorm and the thunderstorm would apologise. Are you with the wages?"

- ▸ `licence` May I see your licence?
- ▸ `warden` This is Sylvara. It's her wood
- ▸ `leave` Leave him measuring

**Pellinor Gusk** `licence-shown`
"With pleasure. Nobody ever asks." It's a handsome thing, with a seal: leave to House Quarrender to fell *in the lands west of Wrenford, being uncharted and unclaimed*. You read the last word twice, and so, slowly, does he. "Ah," says Pellinor Gusk. "There's a town back there, isn't there? With curtains." He takes his hat off. "You'd better show that to Grunna. I'd rather you did it than me."

**Pellinor Gusk** `warden-met`
"The Warden?" He looks up at her, and up. "Of what, madam? The Charterhouse says—" He stops. He is, after all, a man who counts things for a living, and he's just counted the stumps. "How many had you?" he says, in a smaller voice.
"All of them," says Sylvara.

**Pellinor Gusk** `after`
"I've written it all down," he says. "I've written *I was wrong* and underlined it. I've never had to rule that line before."

## grunna

_Grunna Barkcleaver, chief of a band out of the Harrow_

**Grunna Barkcleaver** `hello`
She's the biggest person you've ever seen sharpen anything, and she gets up to talk to you, which not everybody does. "Grunna Barkcleaver. If you're hungry there's stew." She sees Sylvara, and the axe goes down on the block, gently. "Ah. I wondered if these were somebody's."

**Grunna Barkcleaver** `why`
"There's nothing left worth cutting in the Harrow. There's nothing left worth *burying* someone under. The gnome came with silver, and said nobody owned it. I asked him twice." She looks at the stumps. "I've forty mouths, Warden. I'd do it again. I'd not enjoy it again."

- ▸ `papers` Show her the licence: "uncharted and unclaimed"
- ▸ `pay` Pay her what Quarrender would ({cost})
- ▸ `fight` Put down the axes, or we'll put them down for you
- ▸ `leave` Leave it for now

**Grunna Barkcleaver** `papers-shown`
She reads slowly, with a finger under the words, and when she gets to *unclaimed* the finger stops.
"So we're thieves," says Grunna. Nobody in the camp is sawing any more. "I didn't walk forty people over the mountains to be thieves. We'll be gone by morning. He can carry his own planks."

**Grunna Barkcleaver** `paid`
She counts it once, and gives you back a shilling. "You've paid for the ones that are down as well. I don't take money for a thing I'm ashamed of." She whistles through her teeth, and all over the clearing the sawing stops. "We'll go in the morning. Stay for the stew."

`fight-title`
The Felling Camp

`fight-win`
Grunna sits down heavily on a stump and puts her axe across her knees. "That's that, then," she says. "We'd have gone if you'd asked, you know. Probably." She thinks about it. "Possibly."

`fight-lose`
They've put you out at the edge of the trees with a blanket over you, and a bowl of stew, gone cold. It's quite hard to go on being angry at a bowl of stew.

**Grunna Barkcleaver** `elfhome`
"They've given us a *lawn*," says Grunna. She's been put in a guest-house for elves and she's holding very still in it. "You came for my people before you saw to yourself. I had forty when I walked in here and I've forty now. You want something chopped, wizard, you say what."

- ▸ `rally` The briar's heart
- ▸ `rest` Rest while you can

**Grunna Barkcleaver** `rallied`
"Thorns." She tests the axe on her thumb, and for the first time since you met her she looks cheerful. "Do you know how long it's been since somebody asked me to cut a thing down and it *deserved* it?"

**Grunna Barkcleaver** `done`
"Foresters," says Grunna. She has it on a card. "Fallen wood only, under the Warden's mark. My girl can tell a sick beech from a well one, and she's seven." She turns the card round so that you can see the other side, where she's written it again, in case.

**Grunna Barkcleaver** `done-burnt`
"We're for the Harrow. There's grass coming up there, somebody said." She doesn't quite look at you. "I've seen a wood burn before, wizard. That's why we left the last place."

## night

_Sylvara’s way: the slide, after dark_

`slide-title`
The Timber Slide

`slide`
Everything they've cut is stacked at the top of it, chained and numbered. Sylvara is looking at the chain, and then at the river, and then at the chain.

**Sylvara** `slide-sylvara`
"No blood, and no speeches," she says. "The river takes it all, and they've no reason to stay. After dark. You carry the bucket."

- ▸ `wait` Wait for dark (Sylvara's way)
- ▸ `leave` Leave it

- ✦ `tired` You're all in, and it's going to be a long night.

`first`
It's gone eleven. There's one fire, one watchman, and one very small lantern going back and forth where Pellinor Gusk is checking his figures. You need to get to the sawpits.

- ▸ `first-river` Up the bank, from the river side
- ▸ `first-tents` Round behind the tents

`first-good`
You come up out of the reeds with wet boots. The noise of the water covers the rest of you. Sylvara lays one hand on the ground, and the roots begin, quite quietly, to undo the chain.

`first-bad`
There's a boot sticking out of a tent. You tread on what's in it.

`second`
Now the ropes. There are two sets, and both of them are holding something up. A vine is coiling round Sylvara's wrist like a cat that wants to go out.

- ▸ `second-low` The low ropes, by the stakes
- ▸ `second-high` The high rope, over the block

`second-good`
The vine cracks once. For a moment nothing happens, and then all of it does: three weeks of galewood goes down the bank in the dark with a noise like a cathedral sitting down, and the Galewater has it, and it's gone.
Into the silence a voice says, from one of the tents: "Bogdun?"

`second-bad`
The low ropes were holding the bucket. It's a loud bucket.

**Grunna Barkcleaver** `caught`
Torches, and axes, and Grunna in a nightshirt you could rig a ship with. "You could have *asked*," she says, and she sounds really hurt. It's too late to say so.

**Grunna Barkcleaver** `done`
Grunna stands at the top of the slide with a torch and looks at where her wages were. Then she looks at Sylvara. She begins to laugh, and it goes on for some time. "Well," she says, wiping her eyes, "I'd have done the same. We'll go in the morning."

## turn

_the night it comes up through the stumps_

**Sylvara** `sap`
Sylvara isn't listening. She's kneeling by the westernmost stump with sap to the wrist, and it's running faster than it was, and all one way.
"It isn't bleeding," she says. "It's *letting go*. Those trees were holding something. Get everyone up. Get them up now."

- ▸ `sap-on` Wake the camp

`card`
The Letting Go

`cut-1`
It begins at the western stumps, as a sound like a great many people cracking their knuckles.

`cut-2`
Then every stump in the clearing opens, and the briar comes up through them, all at once, like an audience standing.

**Sylvara** `cut-3`
"She's awake. Oh, my dear. Who woke you?"

`choice`
Grunna's people are down at the sawpits, thirty or more of them, with the thorns already between you and them. The path east is still open. It won't be for long.

- ▸ `them` Get them out first
- ▸ `path` Hold the path, and shout

`them-go`
You run at it. After a moment there's somebody very large running next to you, still in her nightshirt, with an axe.

`path-go`
Some of them hear you. You see them go north and east into the dark, by twos and threes, and then you've no time to look.

- ▸ `stand` Stand and fight

`fight-title`
Up Through the Stumps

`fight-win`
You've made a gap, and everybody left goes through it. Behind you the tents are folding themselves up, one after another, as neat as napkins.

`fight-lose`
Somebody has you by the collar and is running. The last thing you see is the tents, folding up one after another, as neat as napkins.

- ✦ `loose` The Briar is loose in the Moriquende. Olwen will want to know, and you'll want to know what Olwen knows.

## ysbail

_the heart of the briar_

- ✦ `arrive` Everything here grows the same way round.

**Durin** `durin-arrive`
I’ve gone into worse holes than this. They didn’t usually lean.

**Ysbail** `hello`
She's grown into the tree, or the tree has grown up round her. She's been waiting for company, and she has swept.
"Sylvara! You've let your hair go. Come here where I can see you. And you've brought…" She looks at you as you'd look at something on a shoe. "Never mind. We'll find somewhere to put it."

**Sylvara** `hello-2`
"Ysbail. Let go of my wood."
"*Your* wood," says Ysbail fondly. "I've been through it, dear. There were *wolves*. There were holes with goblins in. There were leaves simply lying about. I've made a start."

**Sylvara** `hello-3`
"Where are your blackbirds?" says Sylvara.
There's a silence. It's the first time you've seen Ysbail look as if she's lost something. Then all the canes in the grove turn over at once.
"They were untidy," she says.

**Ysbail** `no-warden`
"You're not Sylvara," says the woman in the tree, politely. "I'll wait for Sylvara. Do wipe your feet on the way out."

**Ysbail** `again`
"Back again! And you've brought mud." She's smiling at Sylvara. "Sit by me, dear. There's your place. I've kept it dusted."

- ▸ `fight` Stand with Sylvara
- ▸ `not-yet` Back away, slowly

**Ysbail** `not-yet-said`
"Run along, then. I'll be there by winter."

`fight-title`
The Briar Queen

`fight-win`
The canes come down all round the grove, like rain stopping. Ysbail is on her knees among the roots, and they've still got hold of her.

`fight-lose`
You wake at the edge of the trees. You've been put there, in a row, by size.

**Ysbail** `fallen`
"I'm so tired," says Ysbail, in quite a different voice. "I only wanted it kept."
The roots run into her at the wrists and the heart. Already, at the edge of the grove, one cane is getting up again. Sylvara doesn't say anything. She looks at you.

- ▸ `unbind` Cut her free (a ritual: dispel, ward, dispel)
- ▸ `burn` Burn the grove
- ▸ `bind` Bind her again, and not alone this time
- ▸ `bind-no` Bind her again (nobody here to be her check)
- ▸ `think` A moment

`ritual-1`
Sylvara takes hold of the root at Ysbail's heart with both hands. "Unpick it," she says. "Not cut. *Unpick*. I'll hold her, and you mustn't stop."

`ritual-2`
The first knot goes, and all round you the briar wakes up and understands what you're doing. It comes over the ground at you like a tide. You need a ward up, now, over all three of you.

`ritual-3`
It breaks on the ward and climbs. There's one root left, as thick as your arm, and it's three hundred years long. Ysbail has shut her eyes. "Oh, do it," she says. "Do it before I tidy you."

- ▸ `ritual-cast` Cast
- ▸ `ritual-stop` Let go

`ritual-miss`
It slips. A cane has you across the back before you can get your hands up again. "Again," says Sylvara, through her teeth. "She's still here. Again."

- ✦ `ritual-tired` You're too tired to cast. Sleep first: she isn't going anywhere.

## endings

_the captions at the end, and what Olwen says after_

`unbinding-card`
The Unbinding

`unbinding-1`
The last root parts. All the way from the Wildwood to the hexes round Elfhome, the briar lets out a breath and lies down.

**Ysbail** `unbinding-2`
"Is that a blackbird?" says Ysbail.

**Sylvara** `unbinding-3`
"It's late," says Sylvara, who has her arms round her. "They're always late. You've got to let them."

`burnt-card`
The Wildwood Burns

`burnt-1`
It goes up from the middle. Three hundred years of keeping everything dry has seen to that.

`burnt-2`
You think you hear her, once. It might have been the wood.

**Sylvara** `burnt-3`
Sylvara watches until there's nothing to watch. "That was quick," she says.

`bound-card`
Bound Anew

**Sylvara** `bound-1`
"Listen to me," says Sylvara. "You'll keep it. But there will be wolves in it, and they'll answer you back. There'll be axes on the edge that take what's fallen. There may be goblins. You'll hate it."

**Ysbail** `bound-2`
"And if I tidy them?"

**Sylvara** `bound-3`
"Then they'll fetch me."
It takes till morning. At the end of it the briar goes back over the edge of the wood, hex by hex, grumbling.

**Olwen** `unbinding-olwen`
Ysbail sleeps for two days. When she wakes she asks for tea, and whether anyone's seen to the leaves. "I told her they're meant to be there," says Olwen. "She's thinking it over."
The hexes the briar took will green again, a little each week. "And you, wizard. We don't do medals. This was the slice on my table. The Guild have made it into something you can hold up."

**Olwen** `burnt-olwen`
The smoke stands over the west for nine days. "It's over," says Olwen, "and I'm grateful, and I'd like you to know that it's possible to be both." She doesn't say what the other one is. What the briar took will stay as it is, for longer than you will.
"This was the slice on my table. The Guild have made it into something. It's the last galewood there is, so be careful with it."

**Olwen** `bound-olwen`
"I've had a letter from the Wildwood," says Olwen. "From a *committee*. It has a paw-print on it." She folds it up with great care. "What the briar took is scarred, and it'll stay scarred, and it'll go no further. I've signed worse treaties.
"And this was the slice on my table. The Guild have made it into something you can hold up."

**Sylvara** `rootsong`
That evening Sylvara stands in the grove with her feet bare and her eyes shut, and sings, and doesn't move at all. It's what she did for the ancient trees, all the year you kept the watch. Your cuts close while you're listening.
"I didn't know it worked on people," she says after. "I suppose you're only quick trees."

- ▸ `on` Take it with both hands
- ▸ `thank` Thank her
- ✦ `learnt` Sylvara has learnt Rootsong: the whole party mends for three rounds, while she stands rooted.

**Ysbail** `old`
- "There's a leaf on that path. I'm not going to do anything about it. I'm only telling you it's there."
- "Your Varg came to see me. It sat down on my foot. I believe that's a compliment."
- "I was very good at it, you know," says Ysbail, watching the children run through the flower beds. "That was what was wrong."

## licence

_Ezra Pollock, at the Charterhouse in Gilden: the Deadfall Licence_

**Ezra Pollock** `terms`
Pollock reads Gusk's report twice, and winces both times in the same place. "*Unclaimed.* My predecessor's hand, I'm glad to say. House Quarrender still wants its keels, though, and it'll buy them from someone." He looks over his spectacles at Sylvara. "Fallen wood only, I take it. Under the Warden's mark. At the Warden's *price*."

**Sylvara** `terms-sylvara`
"What falls, falls," says Sylvara. "They can have that. They can come and ask for it."

- ▸ `sign` Sign the Deadfall Licence
- ▸ `other` Something else

**Ezra Pollock** `signed`
It has a new seal, and the word *Warden* in it four times. Quarrender's advance is on the table before the wax is hard. "They're delighted," says Pollock. "A thing you've got to ask for is worth twice as much. I'd have thought elves knew that."

- ✦ `done` The Deadfall Licence is struck: {pay} from House Quarrender, and nobody fells another galewood.

## journal

- ✦ `signs` Galewood and Briar: find what the fellers left in the Moriquende ({n} of 3; the gold stars on the wood's map).
- ✦ `goblins` Galewood and Briar: ask whoever runs the goblin warren who's paying them (the gold star on the wood's map).
- ✦ `camp-not-yet` Galewood and Briar: the fellers are past the western edge. Sylvara wants Vine Whip first.
- ✦ `camp` Galewood and Briar: stop the felling, past the western edge of the wood.
- ✦ `night` Galewood and Briar: something is coming up through the stumps at the felling camp.
- ✦ `after` Galewood and Briar: the Briar is loose. Tell Olwen, in Elfhome.
- ✦ `rally-not-yet` Galewood and Briar: gather help in Elfhome and hold the briar back. Sylvara wants the outer rings before she faces Ysbail.
- ✦ `rally` Galewood and Briar: go through the felling camp to the heart of the briar. With you: {who}.
- ✦ `nobody` nobody yet
- ✦ `fallen` Galewood and Briar: Ysbail is beaten, and waiting for what you'll do.
- ✦ `unbinding` Galewood and Briar: Ysbail is free, and in Elfhome, by a window.
- ✦ `burnt` Galewood and Briar: the Wildwood burned, and Ysbail with it.
- ✦ `bound` Galewood and Briar: Ysbail keeps the Wildwood again, with neighbours.
- ✦ `licence` The Charterhouse in Gilden might make an honest trade of fallen galewood.

## marks

_the gold stars on the wood’s map_

- ↳ {note} `stump` Something felled here?
- ↳ {note} `snare` Something set here?
- ↳ {note} `seer` The watch here may have seen something.
- ↳ {note} `skrit` Somebody runs this warren.
- ↳ {note} `varg` The pack here is hungry.
- ↳ {note} `camp` The way to the felling camp.
- ↳ {note} `heart` The way to the heart of the briar.

## jump

_🧪 Test → 🌿 The Briar: Sylvara’s quest from any point_

- ▸ `menu` Sylvara's quest…

`title`
🌳 Galewood and Briar

`text`
Start the quest from any of these. Sylvara knows what she needs to.

- ▸ `one` Act I: the living wood
- ▸ `two` Act II: the felling camp
- ▸ `three` Act III: gather help
- ▸ `heart` Act III: the heart of the briar
- ▸ `ending` Ysbail beaten: choose an ending
- ▸ `back` Back
