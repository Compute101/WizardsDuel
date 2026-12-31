# The travellers

People from the twelve countries of the Mainland who are a long way from home, met in Albra. Used by `js/explore_travellers.js`; the design is thread three of `docs/threads-design.md`. How to read and edit this file: [README.md](README.md).

How each person is laid out: one sub-section for every place they stop (`text` is what they say the first time you meet them there; an entry like `hook-worm` is added if that's what you chose earlier), then the things you can talk about (`label` is your choice, `text` their answer; where they ask you something, each choice has its answer under the same name with `-re`). `lines` are said in turn after that. `right` is said when you guess where they're from, `gossip` tells you how to spot somebody else, `grad` once if they knew you before Finals, `road` if you pass them between towns, `note` is their page in the Visitors' Book. `{you}` is your wizard's name.

## ui — the choices and notices everybody shares

- ▸ `guess` You're not from here, are you?
- ▸ `gossip` Who else have you run into?
- ▸ `listen` Listen to the pair of them
- ▸ `bye` Good day to you
- ▸ `never-mind` Never mind
- ▸ `on-your-way` On your way
- ✦ `learnt` 📖 In the Visitors' Book: how to tell when somebody's from {country}.

`guess-ask`
You've been watching {who}, and you think you know. Where are they from?

## tells — how each country gives its people away (kept in the Visitors' Book)

`dominion`
Squares up the cutlery. Stops when a drum does.

`stillmark`
Asks somebody else to light their candle, and looks away.

`tuskholds`
Shows you the empty plate, both sides.

`gravemarches`
Never says "when I'm dead". Says "when I've finished".

`lumen`
Thanks the lamp.

`velumbra`
Sits with their back to the window, and moves when the sun does.

`concord`
Asks for a receipt, and reads it.

`gimbaldry`
Says "excuse me" to an empty chair.

`greatspine`
Gloves. Wipes the door handle first, and again afterwards.

`wyrmreach`
Never quite says no.

`freeports`
Gives you a name after a very small pause.

`westmarch`
Looks up when they come indoors, to see if there's a hole.

## wrong — a wrong guess: how they take it depends on where they're really from

`dominion`
"No." He says it pleasantly, and moves his cup until its handle is in line with the edge of the table. "An easy mistake. It's eleven minutes past, by the way."

`stillmark`
He goes pink. "I'm sure I don't know what you mean. Is it hot in here? Would you mind seeing to that candle? No, I'll look over here while you do."

`tuskholds`
She laughs so hard that she has to take her spectacles off. "There? They can't cook! Look." She holds up her plate, and then the back of her plate. "Does that look like somebody who's from there?"

`gravemarches`
"Alas, no. I don't take offence. I've put down a good many things to do about being offended, for when I've finished."

`lumen`
"No, but what a lovely thing to be asked!" He turns and says thank you to the lamp for lighting up such a nice conversation.

`velumbra`
"No," she says, quite kindly, and moves her chair a foot to the left. The patch of sun on the floor has moved a foot to the left as well.

`concord`
"I'll have that in writing, if you don't mind. Date, time, nature of the insult. No? Then a receipt will do."

`gimbaldry`
There's a small, hurt silence. "Excuse us," somebody says, to a chair.

`greatspine`
The glove goes in. There's a sound of scrubbing. The glove comes out. "No," says the tube.

`wyrmreach`
"Well, now. I wouldn't say that." He scratches the back of his neck. "I wouldn't say that at all."

`freeports`
"No. Good guess, though. I'm from..." There's a very small pause. "...Lower Something. You won't know it."

`westmarch`
"There? Is that a place? Has it got one of those?" She points at the ceiling.

## hanno — Hanno Reiss, an angler (the Dominion; a spy)

### bridge — on Hollowmere's Banner Bridge

`text`
A tidy man in a new fishing coat is leaning on the parapet with a rod. There's a lamp by him, lit, in broad daylight. "Thank you, lamp," he tells it, as you come up.

"Good morning! Hanno. I'm on holiday. I'm fishing." He holds the rod up, in case you'd like to check. "They're not biting. They haven't bitten for eleven weeks. It's very restful."

He says thank you to the lamp again. It's exactly the same thank you.

### eynham — on the bank at Eynham

`text`
"Good morning! It's you, from the bridge." He looks really pleased. Then he looks as though he shouldn't have been. "I've come up for the fishing. They say it's better here."

He lets his line down, and feels it touch the bottom, and winds it in, and counts the knots in it under his breath. There's a knot at every foot. He's laid his lunch out on the wall beside him: knife, cheese, apple, all square to the edge.

Two boys come over the bridge with a toy drum. When they stop, so does he.

`hook-worm`
He's got a jar of worms. He's given some of them names, he says, and that's made it harder.

### quay — on Gilden's Long Quay

`text`
"Good morning! There isn't any fishing here at all, really, is there? It's mostly boats." He looks at them. "It's nineteen feet at the end of that pier. I just happened to notice."

He writes it down in a very small book. He looks at it for some time. Then he puts the book away without blotting it, and winces.

`hook-worm`
"I caught one, by the way. On Tuesday. It was that big." He holds up two fingers. "I'd no idea what to do. I apologised."

### home — back on the Banner Bridge

`text`
"Good morning!" He's got his elbows on the parapet and his coat's undone. There isn't a lamp. "They're used to me here. A lady called Bessie brings me a pie. She didn't want anything for it. I kept waiting for her to say what she wanted."

He leaves his line in the water. It hasn't got any knots in it.

### morning

- ▸ `label` Good morning

`text`
"Good morning," he says. It seems to take him a moment to get over it. "Do you know, I keep a list. You're the fourth today."

### hook

- ▸ `label` What are you using for bait?

`text`
"Bait," says Hanno. He turns the word over. He winds in his line, and you both look at the end of it. There's a lead weight on it, and nothing else.

- ▸ `worm` You'll want a hook. And a worm

`worm-re`
"A worm! On purpose?" He writes it down, and underlines it with a ruler. "Thank you. Nobody told me. They gave me a rod and a coat and a book about hats."

- ▸ `nothing` Say nothing

`nothing-re`
You look at the lead weight, and he looks at you looking at it. "It's a local method," says Hanno, after a while. Neither of you is sure which locals he means.

### orders

- ▸ `label` What do they want the depths for?

`text`
"A foot at a time," he says. "From the sea up to here. They don't tell me what for. It isn't my place to wonder." He watches the water. "I think it's so that they can bring something heavy.

"I was supposed to send in the last page a month ago. I keep finding things to check."

- ▸ `wrong` You could always get one of them wrong

`wrong-re`
He goes so still that a wagtail lands on his rod.

"I've never got one wrong," says Hanno. "Not in my life." The wagtail has a look round and goes. "It'd only have to be one," he says. "Wouldn't it?"

- ▸ `tell` I'll have to tell somebody

`tell-re`
"Yes. Quite right. I would." He looks better than he has all day. "The Harbourmaster at Gilden would be the proper person. I've written down how to spell my name." He really has. He gives it to you. "Will you still say good morning?"

- ▸ `stay` You could just stay here, and fish

`stay-re`
"That isn't one of the things one does," says Hanno. He thinks about it so hard that you can see it. "Is it?"

### about

`right`
He doesn't argue. He puts his rod down along the parapet, square to the edge, and breathes out, and it goes on for a long time.

"Brassmouth," he says. "Number nine, Foundry Row. You've no idea how nice it is to say that." He looks round for whoever's come to arrest him. There's only you. "It's the lamp, isn't it? I practised and practised that. I did it in the mirror."

`gossip`
"Real pilgrims, you mean? Oh, they do thank the lamp, they do it all the time. But they mean it, so it comes out different every time. That's what gave me away, I expect. I only learnt the one."

`grad`
"I heard you'd passed all your examinations! I was very glad. I nearly put it in my report, and then I thought, no, that's nobody's business but yours. I've never thought that before." He looks quite shaken.

`road`
A tidy man is walking along the exact middle of the road with a fishing rod over his shoulder like a musket. "Good morning!" says Hanno. "I'm moving on. For the fishing." When he thinks you're out of sight, he falls back into step.

`note`
An angler who has never caught anything. He counts the knots in his line, and he's always so pleased when people say good morning.

`lines`
- "Eleven weeks," says Hanno. "I've seen a heron. Does a heron count?"
- "Where I'm from you'd need a permit to stand still this long."
- "I had a letter from home. It said, Received." He folds it into quarters and puts it away.

## dawlish — Leopold Dawlish, a wool-buyer (Stillmark; a tourist)

### schools — the back row at Wrenford's Examination Schools

`text`
There's a man in the back row under the biggest hat you've ever seen indoors. He slides down when he sees you looking, and the hat stays where it was.

"Wool!" he whispers. "I'm in wool. I came in out of the rain." It isn't raining. "Is it Air today? I do like Air. I mean, I expect I would."

His candle's gone out. He asks the student next to him, very politely, if she'd mind, and studies the ceiling until it's lit.

### eynham — in the Swan at Eynham

`text`
"Oh, it's you! Leopold, from the back row. No, sit down, sit down, nobody knows me here." He pulls his hat down over his ears. "I'm on my way home with the wool. I'm nearly on my way home. I thought I'd just stop a day or two in case anybody did anything."

He asks the landlord to light the candle, and turns his chair round while he does.

`flame-hold`
He keeps looking at the palm of his own hand, and then putting it back in his pocket.

### market — Hollowmere's market

`text`
"I've bought some wool," says Leopold Dawlish, with the air of a man with an alibi. It's one ball. It's green. "My wife'll be so pleased. She thinks there's another woman, you know. I couldn't tell her. She's a very respectable person. She'd have to report me."

`flame-hold`
"I've told nobody," he says, and holds his palm up to you, empty, and grins like a boy of nine.

### back — in the back row again

`text`
The hat's in the back row. There's a notebook under it now. "I thought, well, they're about to do Water," whispers Leopold Dawlish. "It'd be a pity to miss Water. The wool'll keep. It's wool."

### trick

- ▸ `label` Go on, show me something

`text`
He looks over both shoulders, and gets out a pack of cards so worn that they're soft. "It isn't magic," he says, delighted. "It's quite legal. Take one. Don't tell me. Put it back." He shuffles. He drops some of them. "Now. Was it this one?"

- ▸ `yes` Yes!

`yes-re`
"It was?" He sits down on the floor. "It's never been the right one before," he says.

- ▸ `no` No

`no-re`
"No, it never is," says Leopold Dawlish happily. "But for a moment there, eh? You did wonder."

### flame

- ▸ `label` Would you like to hold some?

`text`
You both know what you mean. He looks at the door. He's gone quite white. Then he takes his glove off, one finger at a time, and holds out his hand, and shuts his eyes.

- ▸ `hold` Put a small light in his palm

`hold-re`
It's only a little one. It's no bigger than a hazelnut. It sits there and lights up the lines in his hand.

He opens one eye.

He doesn't say anything at all. When it's gone out he goes on holding his hand flat, as if it might come back. "Fifty-five," he says, in the end. "I'm fifty-five, you know. I needn't have waited."

- ▸ `dont` Think better of it

`dont-re`
"No. No, quite right. Best not." He puts his glove back on. He does up the button. "Thank you for asking, though," says Leopold Dawlish. "Nobody's ever asked."

### about

`right`
He looks round, and then takes off the hat. It's as if somebody else has arrived.

"Hale," he says. "Dawlish and Dawlish, by the weir. Oh dear. I come over every spring for the wool. There's perfectly good wool in Hale." He puts his hands over his face. You think he's crying, and then you see that he's laughing. "Nineteen years! And I've never once been asked!"

`gossip`
"There's a man selling something with wheels on up at Copperhythe. I bought him a drink. He asked for a receipt, and then he read it, and then he asked who'd signed it. I know where that is. They made me fill in a form to get off the boat."

`grad`
"I was there! I was at the back! When you did the last one I stood up and cheered, and then I had to pretend that I'd sat on something."

`road`
A very big hat is coming up the road with a man under it. He's leading a pony with one ball of wool on it. "Morning!" says Leopold Dawlish. "Commerce!"

`note`
A wool-buyer under an enormous hat, who buys hardly any wool. He's always at the back of a lecture. He knows one card trick.

`lines`
- "Do you suppose they'd mind if I came to the practical? I'd stand right behind something."
- "I say I'm looking at sheep. I've got quite good on sheep. I've had to."
- "I dreamt I floated," he says. "Only about so high. I didn't like to mention it at breakfast."

## hesba — Goody Hesba Tuffet (the Westmarch; the first person ever to go abroad from Mossgate)

### market — Wrenford's Covered Market

`text`
A square old woman in a hat with a small gutter on it is standing in everybody's way with her head tipped right back.

"There's folk up there," she says, and grabs your arm. "Look. There's one shaking a mat. How'd she get up there? Is she stuck?" She waves. The woman with the mat waves back, and Goody Tuffet nearly falls over. "Forty mile to the boat, and then the sea, and nobody ever said they'd put houses on the houses."

### eynham — in the Swan at Eynham

`text`
She comes in through the inn door, stops, looks up at the ceiling all the way to the corners, and lets out her breath.

"Not a drop," says Goody Tuffet. "They've a floor on top, see, to keep the rain off the floor. And there's a bed on it. I slept in it. I was over a man's head all night. I kept saying sorry."

`stairs-up`
"I do the stairs by myself now. Up and down. Down's the clever one."

### hill — on the Hill at Gilden

`text`
"Four," says Goody Tuffet hoarsely. She's looking at a palace. "I've counted it and counted it. There's four of 'em. What do they want with four? What's on the last one? Is it just more of the same?"

She's got mud up to the knee and she's having the best day of her life. A footman has asked her to move along, and she's asked him if he's been up.

`spoon-keep`
She's got the spoon on a string round her neck. A lady in a carriage asked her if it was an Order.

### wheatsheaf — in the Wheatsheaf at Chepstead

`text`
She's drawing on the back of a feed bill. It's a square with a square on it.

"I've nearly got it," says Goody Tuffet. "It's the stairs that I couldn't see how you'd do. You'd need a hole in the floor on purpose. In Mossgate we've always gone round the holes." She holds it at arm's length. "They'll say I'm getting above myself," she says, and then she hears what she's said, and laughs until the gutter on her hat drips.

### stairs

- ▸ `label` Have you never been up a staircase?

`text`
"Is that what it's called? I saw a lad go in at the bottom of one, and I waited for him to come out."

- ▸ `up` Come on, I'll take you up

`up-re`
It takes a while. She holds on to the wall and she counts out loud. At the top there's a landing, and a window, and she looks out of it at the tops of people's hats.

She doesn't say anything for so long that you ask if she's all right.

"I'm sixty-one," says Goody Tuffet. "I've never seen the top of a hat."

- ▸ `how` You just walk up it

`how-re`
"Just," says Goody Tuffet.

### spoon

- ▸ `label` What have you got there?

`text`
It's a spoon. It's an ordinary tin spoon, with a bit of a leaf stamped on the handle. "The man said it's for eating with," she says. "But there's a picture on it. So is it for best? You couldn't put that in porridge. The porridge wouldn't know where to look."

- ▸ `keep` It's for best

`keep-re`
"I thought so." She wraps it in a handkerchief, and that in a stocking, and puts it away somewhere in the middle of her skirts. "It'll go on the wall," she says.

- ▸ `use` It's only a spoon

`use-re`
"They've that many?" says Goody Tuffet.

### about

`right`
"Mossgate!" She's thrilled. "You've heard of it? Nobody's heard of it. The next valley hasn't heard of it! Oh, wait till I tell them somebody'd heard."

She pats your arm. "I'm the first that's ever been abroad. They had a meeting. They thought I'd most likely fall off."

`gossip`
"There's a woman does her stars from that inn at Eynham. I went out the back in the night, and she was on the roof. She sits in the cellar all day with her back to the window. Every time the sun shifts, she shifts. I said, are you poorly? She said no, she's just not from up here."

`grad`
"They say you've done all your learning. All of it?" She looks at your head with respect. "Is it heavy?"

`road`
Goody Tuffet's sitting on a milestone with her boots off. "It's got a number on it!" she calls out. "They've all got a number on! Somebody went along and counted!"

`note`
The first person from Mossgate who's ever been abroad. She can't get over the upstairs. There's a small gutter on her hat.

`lines`
- "And they've glass in all of 'em," she says, looking at the windows. "Even the ones where there's nothing to see."
- "I had a thing called a bun. It had a currant in. I thought it was a beetle, and I ate it anyway, so as not to be rude."
- "It's stopped raining," says Goody Tuffet. "Does it do that often?"

## tobit — Brother Tobit Cottle and his pilgrims (the Lumen Hierarchy)

### crow — in the Drowned Crow at Hollowmere

`text`
A small bald man with the biggest ears you've ever seen jumps up to shake your hand. Behind him nine people in patched yellow robes have got their feet in one long row of buckets.

"Eight hundred miles!" says Brother Tobit Cottle. "In sandals! And there's only the one day's walk left! We've come to see the Wound, where the holy city was taken up into the Weave." They all say ah. "Thank you, lamp," he adds, over his shoulder, and one of the nine says it too, a bit sleepily, to a different lamp.

They're so happy. You don't think that anybody's told them.

### kitchen — in Hollowmere's market

`text`
There's a big black pot steaming in the market, and a row of gleaners sitting on the wall with bowls. Brother Tobit's ladling. He's got soup on his ears.

"It was the oddest thing," he says. "We went to have one last look at the gate, and there was a crew coming out. They'd been in there three days. They looked so hungry. And Sister Annet said, well, we've got a kettle." He beams at the pot. "We got a bigger kettle."

`all-stayed`
All nine of them are here. One of them's chopping onions and crying and singing.

`some-went`
Then he says, more quietly, that {went} of them went in. "They were so sure. They sang all the way to the gate." He looks east. "Old Marda at the Gleaners' Rest is keeping an eye out. If you're ever in Cindergate..."

`all-back`
Every one of the nine is here. The ones you sent home have got bandages on, and the best places by the fire.

### truth

- ▸ `label` About the Wound

`text`
Ten faces look up at you. It's like being looked at by daisies.

- ▸ `hurt` It isn't holy. It's hurt. And it hurts whatever goes near

`hurt-re`
"Hurt," says Brother Tobit. The ah doesn't come this time. An old man at the end takes his feet out of the bucket and begins, slowly, to dry them. "Then it doesn't want visitors," he says. "It wants leaving be."

- ▸ `dead` A whole city died there

`dead-re`
"Taken up," says Brother Tobit.

"Died," you say.

It's very quiet. "My aunt went to Corvanthe," says one of them, a girl of about eighteen. "They told us she'd been taken up." She doesn't cry. She just goes and sits by the window.

- ▸ `work` There's people here who could do with you, more than it does

`work-re`
"Could they?" It's as if you'd given them a present. "Who? What sort of people? Are they hungry? Annet, did you hear? Are they cold?" Four of them have got their sandals on before you've finished telling them about the gleaners.

- ▸ `forbid` You mustn't go. I forbid it

`forbid-re`
They're terribly nice about it. One of them gives you a biscuit. You can tell they've been forbidden before, by experts.

- ▸ `bless` Then go, and good luck to you

`bless-re`
"Oh, thank you!" They sing something. It's got eight parts, and there are only ten of them. You go on hearing it after you've left the room, and you don't know why you feel so bad.

### soup

- ▸ `label` Have a bowl of soup

`text`
It's barley, and it's scalding hot, and somebody's put a sprig of something on it because you're company. You feel a good deal better. "Thank you, spoon," says Brother Tobit, on your behalf.

### faith

- ▸ `label` Do you mind, about the Wound?

`text`
He stirs for a bit.

"We'd a song about it," he says. "A lovely one. It took four hours. I don't think I'll sing it again." He tastes the soup, and puts more salt in. "But I'll tell you what it is. We walked all that way to find somewhere holy, and I think I've been standing in it since Thursday."

### about

`right`
"Under the Lampstair, second turning, blue door!" says Brother Tobit at once. "You must come! My mother will give you a bed. Oh, she'll give you hers. You mustn't say no, there'll be a contest."

`gossip`
"There was a dear man on the bridge who thanked his lamp, and I ran up to him with my arms out, because I thought he was from home! But he said it just the same every time. You'd never. You don't thank your mother the same every time." He looks worried. "And when that drum went by and stopped, he stopped. Like a clock. I don't think that he's from home at all."

`grad`
"You've finished your schooling! We all said thank you to a candle for you. It took a while. We each wanted to."

`road`
Somebody's singing on the road, in several parts, and not very fast. It's Brother Tobit, by himself, doing all of them.

`note`
A pilgrim with enormous ears, who came eight hundred miles in sandals to see the Wound, with nine friends.

`lines`
- "Thank you, door," says Brother Tobit.
- "We had eleven sandals between us by the end. It's surprising how far you can go on eleven."
- "Everyone's so kind here! A man took my purse, and he left me the string!"

### lost — the ones who went, at the Gleaners' Rest in Cindergate

`text`
There are {went} people in patched yellow robes on Marda's bench, in a row. They've got burns, and blankets round them. None of them's singing.

"It hummed," says one of them. "We hummed back." She looks at her hands. "Marda's people carried us. We'd like to go home now, please. Only we don't like to be a trouble."

- ▸ `home` Marda's next crew out is going by Hollowmere. Go with them

`home-re`
They get up, holding on to each other. At the door the smallest one turns round and thanks the lamp. She thinks about it first, and then she really does thank it.

- ▸ `later` Rest a while longer

`later-re`
"Yes," she says. "That'd be nice, too."

## xiva — Gunn'kipp'xiva, Factor of Redtusk (the Tuskholds; a merchant)

### exchange — Exchange Square, Gilden

`text`
A broad old orc woman in a very good coat is standing on a crate, correcting a map. It's painted on the wall of the Exchange and it's nine feet high. She's got a pencil.

"HERE BE ORCS," she reads out. She puts a line through it. She writes, in a small neat hand, Farms. "Gunn'kipp'xiva. Steel. Hinges, ploughshares, good knives, and no swords this year, so don't ask. Hold my lunch."

It's a clean plate. She shows you both sides of it before she gives it to you.

### wheatsheaf — in the Wheatsheaf at Chepstead

`text`
"You held my lunch," says Gunn'kipp'xiva. "Sit." She's got the inn's map of the world off its nail and flat on the table, and she's rubbing something out with a bit of bread.

"HERE BE ORCS, with a picture. He'd given us tails." She blows the crumbs off. "I don't mind a tail. But he'd put the pigs in the sea."

`map-told`
"I wrote to your University about the one in your library. I've had a letter from a Mr Quill. He says the chart is two hundred years old and must on no account be written on, and what exactly should it say?"

### anvil — in Anvilmoot's ore market

`text`
She's got a dwarf on either side of her, and they've all got the same expression. They're looking at a hinge.

"There's a flaw in it," says the dwarf on the left. "Where?" says Gunn'kipp'xiva. Nobody breathes. "No," he says, at last. "There isn't." He says it as other people would say I love you.

"Good people," she tells you, when they've gone. "They've got a map in the gatehouse. It only shows down."

### back — in Exchange Square again

`text`
There's a small crowd by the Exchange. The nine-foot map has got new bits on it: farms, a market, a road, three schools and somebody's pig. A clerk's copying it.

"The man came to paint it out," says Gunn'kipp'xiva. "He'd got the brush in his hand. Then he said, Is that right? Three? And he went and got a smaller brush."

`map-told`
"And I've seen the one at your University. Your Mr Quill stood over me the whole time. He'd pasted a slip in the corner, for me to write on. Correction, it says. By a resident."

### map

- ▸ `label` How many of these have you done?

`text`
"Eleven. There was one in a tavern where they'd set fire to it before I got there. I gave them half a mark for that." She licks her pencil. "Do you know of any?"

- ▸ `told` There's one at the University

`told-re`
"At the University," says Gunn'kipp'xiva, and she shuts her eyes for a moment. "Which wall? No. Don't tell me. I'll write first. One should always write first." She writes it on her cuff.

- ▸ `none` Not that I know of

`none-re`
"Then keep your eyes open. It'll have a sea-monster in one corner. They always know where the sea-monster is."

### steel

- ▸ `label` Why no swords this year?

`text`
"Because we need them." She closes one eye, and looks along a ruler at nothing. "There's a neighbour who's been measuring our fence. I sell hinges over here, and I talk to people, and they say, Oh! You're not what I thought. It's slower than swords. I'm told that it lasts."

### about

`right`
"Of course I am," says Gunn'kipp'xiva. "Which hold, though? They say the orcs as if we'd all been in the same kitchen." She waits. "Redtusk. By the salt pans. There are eleven kinds of sausage. Now you can tell somebody else."

She looks you over again. "You used your eyes instead of your map," she says. "I'll knock a tenth off hinges."

`gossip`
"I dined with a cooper up at Copperhythe. I asked was the pie good. He said, I wouldn't say it wasn't. I asked was it bad, then. He said, I wouldn't go that far. It took us until the cheese. I've done business there. They've got a king who might be listening, and he's forty feet long."

`grad`
"So you're a wizard with a paper. At home you'd learn a spell from your grandmother's drum, and if you got it wrong she'd hit you with the stick." She shakes your hand. "A paper's very nice, too."

`road`
A good strong cart comes by at a steady pace, with hinges in it. "You're on the wrong side," says Gunn'kipp'xiva. "The map says that this is a river." She doesn't stop. "I've written to them."

`note`
A steel merchant with a pencil. Wherever she finds a map that says HERE BE ORCS, she puts it right.

`lines`
- "The Tusk Wastes," she reads. "I was at school there."
- "My grandson wants to be an artist. I said, good. Do maps."
- She finishes a pie, and shows you the plate, front and back. "There. That's manners. What do you do? Nothing? And they let you out?"

## benedetta — Benedetta Swale, of the Mutual Underwriters (the Free Ports; a detective)

### saltpurse — in the Salt Purse at Gilden

`text`
A woman with a magnifying glass round her neck has got the corner table, and her back to the wall, and a book that's been in the sea.

"Sit down, you're in my light. The name's..." There's a very small pause. "...Swale. Benedetta Swale. Mutual Underwriters. I look for people who are dead." She turns a page. It makes a wet noise. "They mostly aren't. They've drowned, the widow's been paid, and there they are two countries off, keeping ducks. Forty-one so far. I'm very good."

### smelters — in the Smelter's Arms at Copperhythe

`text`
"You, again. Forty-two," says Benedetta Swale. "He was in the choir. Drowned twice, and there he was in the front row, singing bass." She opens the ledger, and shuts it again. "I'd show you the form he signed. It got wet."

`ducks-seen`
"Your man with the ducks. I went all the way out there. Do you know what I found? Ducks." She looks at you for some time over the glass. "Very well-looked-after ones," she says.

`ducks-not`
"I never found my man with the ducks. Somebody must have tipped him the wink." She looks at you for some time over the glass. "Not a question. I just like to look."

### crow — in the Drowned Crow at Hollowmere

`text`
"The Drowned Crow," says Benedetta Swale. "I thought that I'd better come and see. You never know."

She's got a clean new ledger. As you watch, a boy goes by with a bucket, and trips, and looks appalled. She lifts the ledger up without looking round, and the water goes underneath it, and she puts it down again in the wet. "Every time," she says. "It's every time."

### quay — on Gilden's Long Quay

`text`
She's sitting on a bollard and watching a ship go out. The ledger's shut.

"I've been doing this for eleven years," says Benedetta Swale. "They always cry. I thought it'd be because they'd been found. But they all say the same thing. They say, Did she get the money? Is she all right?" She throws a crust to a gull. "I'm paid by the head. I ought to be rich."

### ducks

- ▸ `label` Who are you looking for now?

`text`
"Jabez Finch. Purser. Went over the side off Wavecrest in a flat calm, with his good boots on. Whistles through his teeth. I've a letter that says he's in Albra, on a bit of land, with ducks." She taps the page. "You get about. Seen him?"

You think of a man you passed on the road once, who was whistling, and what he was carrying under each arm.

- ▸ `seen` Tell her

`seen-re`
She writes it down. She doesn't look as pleased as you'd expect. "Thank you," she says. "That was honest. It's a terrible habit, you want to watch it."

- ▸ `not` No. Never

`not-re`
She holds the magnifying glass up, and one enormous brown eye looks at you through it. "Never," she writes, saying it as she goes. "Said. Without. Being. Pressed." She rules a line under it. You could swear that she's trying not to smile.

### wet

- ▸ `label` What happened to your book?

`text`
"Rain. Tea. A whale. I'd every one of the forty-one signed and sealed, and there isn't a page of it that you can read." She holds it up, and something small swims off the end of it. "My employers think I'm careless."

"Are you?" you say.

"I've never spilt a drop in my life," says Benedetta Swale.

### about

`right`
She puts the glass down and looks at you the ordinary way.

"It's the pause, isn't it?" she says. "I can hear it myself. You grow up where half the street's officially at the bottom of the harbour, and you learn to give a person a moment, to remember who they are." She holds out her hand. "It really is Swale. I should think."

`gossip`
"There's a lady stops at Anvilmoot who never gets out of her box. I shook hands with the box. She wiped the handle before, and she wiped it after, and she was wearing gloves. That's not manners, that's mountains. The deep ones. They think we're catching."

`grad`
"Graduated, I hear. Congratulations. Did you see your name on the list yourself, with your own eyes? You did? You'd be surprised how few people check."

`road`
A woman under a straw hat is walking along with a wet book held out to dry in the wind. "Anyone been past?" says Benedetta Swale. "Whistling? No? Keep it that way," she says. "I mean, keep an eye out."

`note`
She looks for people who've drowned, and she's found forty-one of them alive. The paperwork always gets wet.

`lines`
- "If anybody asks you to hold his boots by the harbour, say no."
- "I found a man last year who'd been to his own funeral. He said it was mostly about his brother."
- "People think it's the money," she says. "It's hardly ever the money."

## pratt — Lysander Pratt, a salesman (the Concord)

### smelters — in the Smelter's Arms at Copperhythe

`text`
"Good day! Good day! Do you own a broom?" A springy man in a teal coat has got between you and the bar. Beside him there's a tall crate on two little wheels. There's something behind the slats, and it's got eyes.

"Lysander Pratt. Inside this crate is the Bickerstaff Patent Household Helper. It scrubs! It fetches! One owner! Wipes clean!" The landlady gives him his beer. He asks for a receipt, and reads it, both sides.

"It isn't on," he adds. The eyes follow you to the bar.

### wheatsheaf — in the Wheatsheaf yard at Chepstead

`text`
"Ah! You'll remember me!" says Lysander Pratt. The crate's behind him. It's got his bags on its head and his coat over one corner. It's got feet.

"It offered," he says. "I was having some trouble with the hill. I haven't had it out of the box yet, not officially, there's a seal. So as far as the warranty goes, it's still in there." He walks to the well and back, and the crate walks to the well and back.

`demo-look`
"It's asked after you. I say asked. It pointed at a chair."

### road — in Gilden, by the Charterhouse

`text`
Lysander Pratt's sitting on a box with no crate anywhere, reading a very long sheet of paper. His moustache has come unwaxed at one end.

"It says here, The Helper will help," he says. "That's all it says, about what it does. There are forty pages about what I'm not to do." He turns over. "It's gone to see a man about an order. It took the case. It said I looked tired."

He looks up. "I was tired," he says. "It's never been wrong yet."

`demo-look`
"It left you this," he says. It's a clean handkerchief, folded exactly into eight.

### demo

- ▸ `label` Let's see it, then

`text`
"See it! Yes! You could see it." He looks for the end of the cord. "Only I'd have to fill in a thing. It's just that once it's out it's out, you know. They're very keen."

- ▸ `look` Look through the slats

`look-re`
Two round brass eyes look back. They're not very bright. You find that you've said hello.

There's a click. Something the shape of a hand comes up on the other side of the slats, and straightens your collar.

- ▸ `cord` Best leave it shut

`cord-re`
"People do say that," says Lysander Pratt. He pats the crate. The crate pats him back, through the gap, and he doesn't notice.

### price

- ▸ `label` How much is it?

`text`
"Forty crowns! Or eleven easy payments, of five crowns!" You both do the sum. "It's the ease," says Lysander Pratt, "that you're paying for."

"How many have you sold?"

"I'm building up to it," he says.

### about

`right`
"Brassgate! Third Canal, over the button shop!" He's shaking your hand again. "How'd you know? Was it the coat? It's the coat. You'll never see that teal in nature.

"You want to go. Oh, you want to go now. It's all lit up, right through the night, and everything goes, and it's never late. My mother's got one of these to do the stairs." He pats his crate. "She says she hasn't touched a stair since spring."

`gossip`
"Funny thing. I sat down in an inn to do my accounts, and there was a table by the window with two cups on it, still warm. And a voice says Excuse us, ever so polite. There was nobody there! I tried to sell it a Helper. Gnomes, somebody told me. From Gimbaldry. They don't like to be a bother."

`grad`
"A qualified wizard! Splendid! They've got wizards at home who do nothing but hold a lever, and they've got pensions. Think about it. I get a commission."

`road`
Lysander Pratt's coming down the hill rather faster than he'd like, holding on to a crate, or being held on to by one. "Can't stop!" he says, and it's quite true.

`note`
He's selling the Bickerstaff Patent Household Helper, one owner, wipes clean. It's in the crate. It isn't on.

`lines`
- "Do you find that you're always doing things? Wouldn't you rather not?"
- "I sold one to my uncle. He's got so much time now. He just sits there."
- The crate's moved a bit to the left. "Uneven floor," says Lysander Pratt.

## aram — Aram Bezik, a cooper (Wyrmreach)

### yard — outside the Smelter's Arms at Copperhythe

`text`
A big man with a black beard and a new bucket is standing in the road, looking for whoever's in charge.

"Excuse me," he says. "Whose are you?"

You say that you're nobody's, really.

"Nobody's!" He's horrified. He takes his cap off. "But who comes, if your house burns down?"

### anvil — on Anvilmoot's Gate Square

`text`
"They've got a Thane," says Aram Bezik, with such relief that you almost feel it. "Somebody's looking after them. I asked if he breathes fire. They said, only on a Monday."

He puts his bucket down by the well and squints up at the Great Gate. "It's a good door," he says. "Is he very big?" You tell him. "Oh," says Aram. "Well. I wouldn't say that he was small."

`fire-neighbours`
"I've been thinking about your neighbours, though. What if you don't get on?"

### wheatsheaf — in the Wheatsheaf at Chepstead

`text`
"I asked them here," says Aram Bezik. "I said, who comes if your house burns down? And the man said Which time? They'd all come. The whole street. There was a fellow who came who hated him. He said, you don't stop to think about it. You just get your bucket."

He looks down at his own. He's still thinking about that.

### home — outside the Smelter's Arms again

`text`
There are eleven buckets in a row along the wall of the Smelter's Arms. They're all new, and they've all got a name on.

"I made one for everybody," says Aram Bezik. "It seemed to me they'd been managing with saucepans." The landlady comes out with a pie for him, and calls him our Aram, and goes in again.

He goes as red as his cap. "Did you hear that?" he says. "Our. So I suppose that's whose I am."

### fire

- ▸ `label` What happens where you're from?

`text`
"He comes," says Aram. "Himself. He puts his wing over the roof, and it goes out." He shows you, with his arms. "He came for my grandmother's. He only stood on the one goat. So I wondered. Here, I mean. Who is it?"

- ▸ `neighbours` The neighbours

`neighbours-re`
"The neighbours," says Aram Bezik. He tries it over again quietly. "And who tells them to?"

"Nobody tells them to," you say.

He has to sit down on his bucket.

- ▸ `me` Well, I would

`me-re`
He looks you up and down. He's trying to see where you'd keep the wings. "Would you?" he says. "All by yourself? Would you want a bucket?"

- ▸ `nobody` I don't know. Nobody, maybe

`nobody-re`
"Oh, you poor thing," says Aram. He means it so much that you're quite upset about it until supper.

### bucket

- ▸ `label` That's a good bucket

`text`
"I wouldn't say it was bad." He's gone pink to the ears. "It's chestnut. You bring the staves in off the terrace, and you bend them over steam. We're under a mountain that's on fire, so there's any amount of steam." He holds it up to the light. "You can't see through it," says Aram Bezik proudly. "Not anywhere."

### about

`right`
"I wouldn't say you were wrong," says Aram, and then he hears himself, and claps his hand over his mouth. "It's that, isn't it? It's just manners! You never say no at home, in case he's listening. He takes it so to heart."

He sits a bit closer. "I'm his," he says. "All the terrace is. He counts us, every night, before he goes to sleep. You can hear him doing it. I never can get off without it, here. It's too quiet."

`gossip`
"There's a man in grey who sat by me in the Wheatsheaf. I said, you look worn out, when d'you mean to retire? And he said, Oh, some while after I've finished. He didn't mean work. I moved my chair. I wouldn't say that he was unfriendly."

`grad`
"They tell me that you're a whole wizard now. So who's yours? Who've you got to look after?" He counts up on his fingers for you, and is pleased with how many there are.

`road`
Aram Bezik's put his bucket over a milestone to keep the rain off it. "It looked as if it was nobody's," he explains.

`note`
A cooper with a new bucket. He can't get over the fact that nobody's in charge of anybody here. "Whose are you?"

`lines`
- "Would I like it here? I wouldn't say I wouldn't."
- "I saw a dog by itself. By itself! I walked behind it for an hour in case."
- "There's a beam in there with worm in it," he says, nodding at the inn. "I've told them. Somebody ought to know."

## crale — Mr Crale of the Tithe Office (the Gravemarches; 8 and over)

### wheatsheaf — in the Wheatsheaf at Chepstead

`text`
A long pale man in grey stands up as you come in, and stays standing until you've sat down. He's got a black bag, and a beautiful voice.

"Crale. The Tithe Office. Do forgive me, I'm working." There's a form in front of him, filled in, with one line left. "My lords are owed a tenth. Of the wheat, of the wool, and of the people, once they've no more use for themselves. Some of them move away, you know. They forget. One simply comes and reminds the family."

He turns the form round to you and uncaps his pen. "I need a witness. It's only to say that you saw me ask nicely."

### eynham — in the Swan at Eynham

`text`
"How very pleasant," says Mr Crale, standing up. "I always say one meets the same people twice, if one waits." He pours you some of his tea. It's quite cold. He seems to like it so.

`sign-signed`
"The matter you were kind enough to witness was settled. The gentleman came along on Thursday. He'd been in the churchyard for nine years, and he's a splendid colour. He'll be on the turnips."

`sign-refused`
"The matter that you weren't able to help with has been let go. I wrote Witness declined on the form. In thirty years I'd never had to look up how that's spelt."

### lantern — in the Last Lantern

`text`
The black bag's on the floor. For once Mr Crale doesn't stand up. He's got a form in front of him and it isn't filled in, except for the name.

It's his.

"I had a moment this evening," he says. "And I thought that I'd just see where I'd got to." He puts the pen down exactly where he picked it up from. "I'm owed as well, you see. A tenth of us. It always comes out at a tenth."

`collect-asked`
"You did ask me," says Mr Crale. "I've been turning it over ever since. It's most irregular. I've been quite kept awake."

### sign

- ▸ `label` About that form

`text`
It's in wonderful handwriting. Received, with thanks: one (1) uncle.

- ▸ `signed` Sign it

`signed-re`
He blots it for you. He puts a shilling by your hand, for your trouble, and you find that you don't much want to pick it up. "You have a lovely clear signature," says Mr Crale. "It'll be so easy to look up."

- ▸ `refused` No

`refused-re`
"No?" says Mr Crale. He isn't angry. He's interested. He takes the form back, and looks at the empty line, and then at you. "Do you know, people hardly ever do," he says. "They've only to say it. I've often wondered why they don't."

### tea

- ▸ `label` Doesn't it trouble you?

`text`
"Trouble me? They're not unhappy. Nobody asks them for anything they can't do. They've no rent, and no rheumatism." He straightens his cuffs. "My own father does the gate at Barrowcourt. I say good morning to him when I'm passing. He was never much of a one for answering."

He looks into his tea for rather too long.

### collect

- ▸ `label` Who'll collect you?

`text`
"I beg your pardon?" says Mr Crale.

You ask him again.

The pen's stopped. "There'd be somebody from the Office," he says. "It'd be... Well, it'd be whoever has the bag." You both look at the bag. "How odd," he says. "When I've finished. I've got that down as a date. I don't believe I'd ever thought of it as something that I should be there for."

- ▸ `asked` Would you want to go?

`asked-re`
He's quiet for so long that the landlord comes to see if he's all right. It's a thing that people often have to check, with Mr Crale.

"Nobody's ever put it as a question," he says.

- ▸ `sorry` I shouldn't have asked

`sorry-re`
"Not at all, not at all." He gathers his papers. He gets them in the wrong order, and doesn't notice, and that's the only time you ever see him do it.

### about

`right`
"Barrowcourt," says Mr Crale, with a small bow. "You're well informed. Most people say that dreadful place. It's extremely tidy. We've the safest roads in the world. The patrols never sleep, and they've no interest in your purse."

`gossip`
"I shared this table with a gentleman in a large hat. When his candle went out he asked if I'd be so good as to light it, and looked the other way, as one does from an accident. They burn wizards there, I believe. Such a waste. You'd get forty years out of one."

`grad`
"I see that you've graduated. My warmest congratulations. Would you object if I made a small note? Only the date. We like to know how long people have been any good."

`road`
A long grey man is walking along the verge, so as not to be in anyone's way. He raises his hat to you. A bit farther on there's a graveyard, and he raises it to that.

`note`
He collects a tenth of everything for his lords in the Gravemarches, and that's people as well. He's got lovely manners.

`lines`
- "Do have the chair by the fire. I don't really feel it."
- "I never hurry anybody," says Mr Crale. "It isn't necessary."
- "You've very good bones, if I may say so. I meant it as a compliment."

## ilva — Ilva Evenlode, an astronomer (Velumbra; an explorer)

### roof — on the roof of the Swan at Eynham, after dark

`text`
There's somebody on the roof of the inn. She's got a blanket round her shoulders, a brass telescope, and very pale hair, and she's lying back on the slates as if they were a feather bed.

"Shh," she says, when you call up to her. "You'll frighten them." She points straight up. "There are so many. I read about it. I thought it was a way of putting things. I've counted as far as that chimney.

"Nobody at home believes in them, much," she says. "You can't see them from there. There's a mountain in the way."

### cellar — by day

`text`
There's a heap of blanket in the darkest corner of the taproom, with its back to the window. The sun's coming in across the floor. When it gets to the blanket, the blanket shuffles a foot to the left.

"Is it still up?" says a voice from inside.

You say that it is.

"What's it for?" says the blanket bitterly. "You can't see anything. Come back when it's dark. I've got something to show you."

### lantern — on the roof of the Last Lantern

`text`
"You found me!" There's a telescope leaning on the Last Lantern's chimney, and Ilva Evenlode's leaning on the telescope. "It's darker here. They said that nobody'd come this far for the view."

She moves along the ridge, and holds out the end of the blanket, in case you'd like to come up. "I've used up two notebooks," she says. "I've written home for more. I've told them that there are at least nine thousand, and that somebody had better come and help."

`name-goose`
"I've put the Goose in. Third page. I've drawn its feet."

`name-wheel`
"I've put the Broken Wheel in. Third page. It's got a spoke missing. That's how you find north."

`name-teapot`
"I've put the Teapot in, third page. My sister wrote back, What is a teapot?"

### orrery — in Radwell Square, Wrenford, by the Great Orrery

`text`
She's sitting on the ground in front of the Great Orrery with her arms round her knees. It turns. All its little brass stars go by, one after another, in order.

"Somebody made this," says Ilva Evenlode. "They'd looked up, and they'd counted, and they'd come in and made it, so that people could see it in the day. When it's cloudy." She wipes her nose on the blanket. "I'm going to ask if they need anybody to oil it."

`named`
Then she gets out her notebook, and finds you a page. There's a small dot in the corner of it, all by itself, and next to it, very neatly, there's {you}.

"It's rather a dim one," she says. "I'm sorry. I thought that those are the ones who need it."

### name

- ▸ `label` What's that lot over there called?

`text`
"I don't know!" says Ilva. "I don't know what any of them are called. I've been putting B, 114." She sits up. "You've had them all your life. What do you call it?"

You've never called it anything. But she's got her pencil ready.

- ▸ `goose` The Goose

`goose-re`
"The Goose," she writes. She tilts her head. "Oh, yes. It's cross about something."

- ▸ `wheel` The Broken Wheel

`wheel-re`
"The Broken Wheel," she writes. "Is that a sad one? It's all right if it is. There's room."

- ▸ `teapot` The Teapot

`teapot-re`
"The Teapot," she writes. "What's a teapot?" You explain. She looks up at the sky with new respect. "And it's been keeping warm up there all this time?"

### home

- ▸ `label` What did they say, when you left?

`text`
"My mother said, You'll burn. My teacher said, There's nothing up there, Ilva, that's what up means." She rubs a bit of the lens with her sleeve. "They aren't unkind. It's only that we've been under a roof for a very long time. After a while you think the roof is where it stops.

"I was a little bit frightened," she says. "The first night. I held on to the grass. I thought I'd fall in."

### about

`right`
She pushes her smoked glasses up, and you can see her eyes. They're huge, and there's a bit of moon in each of them.

"Umbral Hollow," she says. "The fourth cavern down. You're not going to be unpleasant about it? The elves in that wood were rather unpleasant. An old one shouted something about a tree." She pulls the blanket up. "I don't know anything about a tree. I only came for these."

`gossip`
"I had a visitor on the roof, a kind old woman with a gutter on her hat. She'd come up to see what it was like up here. When she came indoors again, she looked at the ceiling, all over, for the hole. She says that at home there's always a hole. She couldn't believe that somebody'd mended it."

`grad`
"Are you a proper scholar now? Then you can sign my notebook. It has to be seen by a proper scholar, or it's only looking."

`road`
It's a blanket, walking. It's got a telescope sticking out at the top. "Is that a tree or a person?" it says. "I've been apologising to both."

`note`
An astronomer from under the ground, who'd only ever read about stars. She's on a roof by night, and under a blanket by day.

`lines`
- "That one moved!" says Ilva. "Oh. No. It's a bat. They're nice too."
- "Do people just go to bed?" she says. "Every night? With all this on?"
- "I tried to tell one of them from the rest. It took me till morning. Then they all went out."

## ambassador — the Ambassador (the Greatspine; a diplomat)

### market — Anvilmoot's ore market

`text`
There's a tall black box standing in the ore market with silver corners and smoked-glass windows. It's a sedan chair. There's nobody carrying it. Somebody's scrubbed the ground in a ring all round it.

A brass tube uncurls from the side. "Stand there," it says. A white glove comes out above the window and shows you where. "Not there. There. Do you wash?"

You say that you do.

"When?" says the tube.

### inn — by the well at Copperhythe

`text`
The box is standing by the well at Copperhythe, on four clean planks. It's got a scrubbing brush on a hook, and the bristles are nearly gone.

"You," says the tube. "I remember you. You are the one who stood where I said." It sounds as if that's not happened very often. "This place has a smell. My bearers tell me that it is called hay. Is it catching?"

`hands-show`
The glove comes out. It turns over, palm up, and then shows you its back. It's doing what you did.

### grass — on the green at Chepstead

`text`
It's hot. The black box is standing out on the green in the middle of the Wheatsheaf's yard. It must be like an oven.

The door's open. It's only open a hand's breadth. As you watch, a small bare foot comes out of the bottom of it, very white, with all its toes curled up. It stops for a long time, an inch off the ground.

Then it stands on the grass.

"Hm," says the tube.

### hands

- ▸ `label` Would you like to see my hands?

`text`
There's a pause. A round window tilts. You can't see anything behind it but yourself.

- ▸ `show` Hold them out, both sides

`show-re`
The glove comes right out, as far as the wrist, and hovers over your palm. It doesn't touch you. It follows one of the lines, half an inch up, the whole way along.

"You have been picking something," says the tube. It's a good deal quieter. "There is green on your thumb. Was it alive?"

- ▸ `wash` Go and wash them at the pump first

`wash-re`
When you come back, there's a towel hanging on the door handle. It's still folded. "Nobody has ever gone and washed without being told," says the tube. "You may keep the towel."

### stone

- ▸ `label` What have you come to buy?

`text`
"Stone," says the tube. "Ours. It was taken out of our mountain, by weather, and it has rolled down into other people's. I have come to take it home." The glove points to a crate. Every lump in it is wrapped in a napkin.

"What will you do with it?"

"Put it back," says the tube, as though you were simple.

### out

- ▸ `label` Don't you ever get out?

`text`
"Out," says the tube.

You can hear somebody breathing in there. It isn't an old voice, once you listen for it.

"I have a window," she says. "I saw a child eat a berry off a hedge. With its mouth. I waited for it to die, and it had another one." The scrubbing brush swings on its hook. "I have thought about it since."

### about

`right`
The tube says nothing. One of the round windows comes down, about the width of a finger.

"Deepholds," it says. "Ninth Clean. It is forty-one days since I touched a wall that I knew." The glove's holding on to the edge of the glass. "You may say so quietly. If they know that I have spoken of it, they will ask me what I spoke it through."

`gossip`
"There was a large green woman in this market. She ate. She then showed me the plate. She showed me the other side of the plate. I have never in my life seen a plate so clean. I have written to the Tuskholds to ask who trains them."

`grad`
"You have become qualified," says the tube. The glove comes out and gives you something in a napkin. It's a small round pebble, and it's been washed. "It is not one of ours. It is only a nice one."

`road`
Two stout figures in white masks go by at a trot with a black box between them. A brush comes out of its window, and dusts a milestone, and goes in again.

`note`
You've only ever seen a glove. She's buying back her mountain's stone, and she won't touch a thing.

`lines`
- "You are breathing," says the tube. "Do it that way."
- "What is that?" You tell the tube that it's a sparrow. "Does it have somewhere to be?"
- "They offered me ale. In a horn. I asked them where the horn had been. It had been on a cow."

## thimblewick — Mr and Mrs Thimblewick (Gimbaldry; tourists)

### table — at any inn, a table for two that's just been left

`text`
There's a small table laid for two. The chairs are still warm. There are two cups, washed, and a coin under each saucer, and a note in tiny round writing:

Thank you for having us. The tea was just right. With particular thanks to {names}, and to whoever mended the step.

Mr & Mrs T.

`you`
And underneath, squeezed in: And to {you}, who looked tired. We do hope you'll have an early night.

`taken`
And underneath, squeezed in: We were so glad that the coins were useful to somebody last time.

- ▸ `leave` Leave it just as it is

`leave-re`
You push the chairs in. You can't see anybody. But as you turn round there's a very small sound, like somebody saying there, I told you so, dear.

- ▸ `coins` Take the coins (2 pennies)

`coins-re`
Tuppence. Nobody says anything. It's the way that they don't say it.

- ▸ `excuse` Say "excuse me" to the empty chair

`excuse-re`
There's a gasp.

"Did you hear that?" says the chair on the left, in a whisper.

"I did," whispers the one on the right. "Oh, Dibbin. What a nicely brought up young person."

### met — the day there's somebody sitting at it

`text`
There's somebody sitting at the little table.

There are two of them. They're about as high as your belt, very old, and very pink, and they're holding hands on the tablecloth. Nobody else in the room has noticed. They're looking at you as if they'd knocked at your door and weren't sure that it was the right day.

"We thought we'd like to," says Mrs Thimblewick. "If it's no trouble."

"You mustn't make a fuss," says Mr Thimblewick.

You say that you wouldn't dream of it. You sit down. There's a third cup. There always was.

### holiday

- ▸ `label` How's the holiday?

`text`
"Lovely," they say together.

"We've seen a market," says Mr Thimblewick. "I was trodden on."

"He wasn't hurt," says Mrs Thimblewick. "She'd such a kind face. I put a flower in her basket."

### vanish

- ▸ `label` Why don't you let people see you?

`text`
They look at one another.

"Well, they look, you see," says Mrs Thimblewick.

"There was a time when people from outside came and looked," says Mr Thimblewick, "and then went home, and came back with a cart." He straightens the spoon. "It's a long while ago. It's just got to be a habit. You go on doing it, and then one day there's somebody that you'd be sorry to have missed."

### about

`right`
"We never said," whispers Mrs Thimblewick, thrilled.

"It's Gimbal, dear," says Mr Thimblewick to you. "Fourteen Upper Teacup. The door's round the back, and it isn't there. You just walk at it as if you'd been asked."

`gossip`
"There's such a sad gentleman with a fishing rod," says Mrs Thimblewick. "He lays his lunch out like soldiers. Every time a drum stopped, he stopped. We left him a bun."

"He looked everywhere for who it was from," says Mr Thimblewick. "Under the bridge and all."

`grad`
"We came to your Finals," says Mrs Thimblewick. "We sat on the windowsill. We did clap, but we were wearing our gloves."

`road`
There's nobody on the road. "Good afternoon," says nobody, twice.

`note`
Two very polite people from Gimbaldry, on holiday. They let you see them. You don't mean to make a fuss about it.

`lines`
- "Have a biscuit, dear. They're in front of you. No, just there. There."
- "We don't like to be any trouble," says Mr Thimblewick, who's washed up everybody's cups.
- They wave you off from the door, and they go on waving, and you're nearly certain that you can still see them.

## pairs — two travellers in one place, each heard once

### dawlish-hesba

`text`
"It's got writing on it," says Goody Tuffet. She's found Leopold Dawlish in the market, and she's inspecting his hat.

"It's a label," he says. "Seven and a half."

"Seven and a half what?" They both look at the hat. "Mine's got a gutter," she says, to be kind.

"I say," says Leopold Dawlish, very much struck. "Does it work?" She tips her head, and about a cupful comes out over his boots. He's delighted. It's the first thing anyone's done in front of him all day that he's allowed to clap.

### hanno-tobit

`text`
"Thank you, lamp!" cries Brother Tobit.

"Thank you, lamp," says Hanno.

"Oh, but you don't sound well!" Brother Tobit takes him by both hands. "Is it your feet? With us, it's nearly always feet. Annet! The bucket!"

You come back that way an hour later. Hanno Reiss is sitting between two pilgrims with his boots off and his feet in warm water. The boots are side by side, toes in line. He's looking straight ahead, and he's holding a biscuit, and he looks like a man who's got nobody to report it to.

### benedetta-xiva

`text`
"Says here you were lost at sea," says Benedetta Swale. "One Gunn'kipp'xiva. Overboard, with a cargo of hinges."

"I was lost on a map," says Gunn'kipp'xiva. "He'd put Redtusk in the middle of the ocean."

There's a silence while they both think about it. "How much did they pay out?" says Gunn'kipp'xiva.

"Four hundred."

"For all of Redtusk?" She's put down her pie. "Give me that pencil," she says.

### aram-pratt

`text`
"But whose is it?" Aram Bezik's asking.

"It's yours!" says Lysander Pratt. "For forty crowns!"

"No, but who looks after it?"

"It looks after you! That's the beauty of it!"

Aram goes round to the front of the crate, and crouches down, and looks in through the slats. "Hello," he says. "Are you warm enough?"

The eyes look at him for a long time. Something behind the wood goes click, very softly. "It's never done that before," says Lysander Pratt.

### crale-hesba

`text`
"And there's nobody lives up there at all?" says Goody Tuffet, pointing at the ceiling of the inn.

"I believe there's an attic," says Mr Crale. "One might put one's grandparents in it."

"We put ours in the ground."

"So do we," says Mr Crale, "to begin with."

She thinks it over, and pats his hand. "You want feeding up," says Goody Tuffet. "You're freezing. Here, have my egg." He looks at the egg. You don't believe that anybody's ever given him anything without a form.

### dawlish-ilva

`text`
Leopold Dawlish has gone out to look at the weather, he says. He's been out there for two hours.

"And that one?" you can hear him saying, up on the roof.

"B, 212," says Ilva's voice.

"And you're allowed just to look at it?"

"Who'd stop me?" she says.

It's quiet for a bit. "I've lived under that all my life," says Leopold Dawlish. "I always thought there'd be somebody it belonged to."

### benedetta-hanno

`text`
"Name?" says Benedetta Swale.

"Reiss," says Hanno. "Hanno. Holiday."

"That was quick. Nobody's that quick, unless they've practised." She sits down next to him on the edge of the quay. "Nineteen foot off the end there, isn't it? I've had two men go in just about where your float is."

"Nineteen and a half," says Hanno, before he can stop himself.

She looks at him, and at the knots in his line, and at the sea. Then she takes out her ledger, and drops it in. "Oh dear," says Benedetta Swale. "Butterfingers. I was going to write something down."

### ambassador-xiva

`text`
The glove comes out of the black box, holding a hinge by one corner in a napkin. "This is well made," says the tube. "Who touched it?"

"Me," says Gunn'kipp'xiva. "My brother. Eleven smiths. A boy called Udd. It's been under a pig."

The glove shakes. It doesn't let go, though. The hinge opens, and shuts, without a sound, and opens again. It does that quite a few times.

"Two hundred," says the tube, very faintly. "Boiled."

"Boiled's extra," says Gunn'kipp'xiva.
