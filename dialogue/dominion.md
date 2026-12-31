# The Brazen Dominion

Brassmouth, its people, the noon bell, and what happens on the Dominion's roads. In the street people are careful; indoors, or on their own step, they aren't. Used by `js/explore_dominion.js`; how to read and edit this file: [README.md](README.md). The villages along the road are in [villages.md](villages.md).

## titles

- ↳ {title} `assessor` Assessor of Customs (Hedwig Sturm)
- ↳ {title} `recruiter` The Recruiting Officer (Captain Ulrich Falk)
- ↳ {title} `sergeant` A Friendly Sergeant (Otto Brandt)
- ↳ {title} `netmender` A Netmender (Old Liesl Marten)
- ↳ {title} `captain` Master of the Fair Copy (Captain Jorun Skae)
- ↳ {title} `docker` A Docker
- ↳ {title} `queue` Somebody in a Queue
- ↳ {title} `guard` The Sentry on the Mole
- ↳ {title} `ostler` The Post Ostler (Thilo Marsch)

## customs — The Customs Shed

**Assessor Sturm** `first`
"Stop there, please." A thin woman with a ledger has come out of the shed, though you'd have sworn she hadn't looked up. She turns to a clean page. "Name. Purpose. Spirits, tobacco, cheeses. And are you a wizard?"

She looks at your staff. She waits, with her pen in the air.

- ▸ `truth` Yes, I'm a wizard
- ▸ `lie` No. It's a walking stick

**Assessor Sturm** `after-truth`
She writes it down, blots it and stamps it. Behind her two soldiers stand up straight and salute. Not you, quite. The stick.

"Welcome to the Dominion, Magister. You'll find everybody very pleased to see you." She closes the ledger. "I'd be careful who's *most* pleased."

**Assessor Sturm** `after-lie`
"A walking stick," says the Assessor. She looks at the stick. The end of it is glowing slightly. She takes off her spectacles, polishes them for some time, and puts them on again facing the sea.

"One walking stick," she writes. "I expect you've a bad knee. I'd limp, if I were you. And I wouldn't point it at anything."

**Assessor Sturm** `again-truth`
"Magister." She doesn't look up. "Enjoying your stay? That's not a question. It's a box. I've ticked it."

**Assessor Sturm** `again-lie`
"How's the knee?" says Assessor Sturm.

**Assessor Sturm** `again-caught`
"It's come to my attention," says the Assessor, "that your walking stick has set fire to somebody." She turns back a great many pages, crosses out one word and writes another above it, very small. "I've bad eyes. It's in my file."

## recruiter — The Recruiting Hall

**Captain Falk** `hello`
"Magister!" He's handsome and upright, with one sleeve pinned up across his medals, and he means it. "I won't waste your time. A captain's pay. A captain's horse. Forty lads who'll look at you as if you'd hung the moon. I lost this at Kettle Ford, and I'd go back tomorrow."

- ▸ `contract` Read the contract
- ▸ `arm` Ask about the arm
- ▸ `no` Not today

`contract-text`
It's one page, and there's a good deal of white on it. *The Undersigned will serve until it is over.* You turn it over to see if it says what "it" is. It says *Mind the wet ink.*

"The wizards' desk is upstairs, and he's gone to the front to see how we're getting on," says Captain Falk. "He's been gone since March. But I'll keep your place."

`arm-text`
"A Tuskhold lad with an axe. Good steel, too, I'll say that for them." He looks at the sleeve as though it were somebody he used to know. "He came back for me that night with a lantern. Tied it off, gave me a drink of something terrible, and pointed me at our lines. I've never known what to put for that on the form."

**Captain Falk** `walking-stick`
"That's a fine walking stick," says Captain Falk, wistfully. "If you ever meet a wizard, tell them to come and see me."

## sergeant — The Brass Shilling: the coin in the tankard

**Sergeant Brandt** `hello`
"There you are! I said to Berta, somebody's off that boat with a thirst." A big red cheerful man has pulled out a chair with his boot. There are two tankards in front of him and only one of him. "Sit down, my dear, sit down. This one's yours. Paid for!"

At the bar, Berta Kolb coughs.

- ▸ `drink` Drink it
- ▸ `look` ✋ Look in the bottom of it first
- ▸ `no` You're not thirsty

`looked`
You hold it up to the lamp. There's a brass shilling sitting in the bottom. Anybody who drinks up and finds it has taken the Creed's coin, and anybody who's taken the Creed's coin is in the army.

You fish it out and put it down in front of him. The whole room has gone very interested in its soup.

"Well, now!" says Sergeant Brandt, and he laughs until he has to wipe his eyes. "How did *that* get in there? You're a careful one. I like the careful ones. I'll be seeing you, my dear." He leaves the shilling. Berta puts it in a jar. The jar's nearly full.

`drunk`
It's good beer. Something clinks against your teeth.

"Oh, *well done*," says Sergeant Brandt, very warmly, and stands up, and goes on standing up for some time. "You've taken the coin. That's the law, my dear, that's you in the army. Lads! Come and meet the new Magister." Two large young men put down their dominoes.

- ▸ `fight` ⚔ Object
- ▸ `buy-out` Buy yourself out ({price})

- ✦ `bought-out` "A receipt? Oh, no, my dear," says the Sergeant. "Let's not have a receipt."

`won`
The Sergeant sits down among the dominoes. "Unfit," he says at last, feeling his jaw. "I'm putting down *unfit for service*. Bad temper." Berta brings you a fresh one, and there's nothing in it. It's on the house.

`lost`
You wake up under sacks in the back of a cart. It's got as far as the end of the street. Nobody's driving it. The driver has stopped to be scolded by Berta Kolb, who's very small up there against the sky, and very loud, and she keeps on until you've got one leg over the side.

They've had {took} out of your purse, for the uniform.

**Sergeant Brandt** `later`
"No hard feelings, my dear. There's always room in the cart." He's got two tankards in front of him again. He moves the full one an inch towards you, hopefully, like a man fishing.

## netmender — Netmenders' Row

**Old Liesl Marten** `hello`
"Nets," says the old woman, without stopping. "Mended while you wait. You'll wait a while. I'm slow." Her needle's a blur. She looks past you, up the lane, one way and then the other. "Penny to look. A shilling to buy one you don't need."

- ▸ `buy` Buy a net you don't need ({price})
- ▸ `boat` Ask about the blue boat
- ▸ `no` Leave her to it

`bought`
She folds it up small and puts it in your arms, and her head's very close to yours. "You've honest boots. If you ever meet anybody who'd like to be somewhere else," she says to the net, "tell them Liesl Marten says the eels are good at Fenwick. Only that. They'll know, or they won't."

She sits back. "No refunds!" she shouts, for the street.

`boat-text`
"She's not mine. Mine was called after me. They came and painted a number on every boat in the harbour, and I went down that night with a rag." She bites off a thread. "You can still feel it, if you put your thumb there. He did the letters. He never could do an S."

There's no S in it. She waits to see if you'll say so.

**Old Liesl Marten** `friend`
- "Eels," says Liesl, and nods. It seems to be going well.
- "Three sons at the front. Two of them can't write, so that's all right. It's the one who can."
- "They came to measure my house again. I told them it leans because it's listening."

## docker — By the Fleet Yard

**A Docker** `lines`
- "What ships?" says the docker. There are eleven of them, right behind him.
- "They're for the war." You say the war's inland. He thinks about it. "It might come round by sea," he says.
- "I used to build trawlers," he says. "You could tell what they were for."
- "I just do the left-hand sides," he says. "Ask the lads on the right."

## queue — Bell Square

**Somebody in a queue** `lines`
- "I don't know what it's for. But there's eleven people in it, so it must be good."
- "It was boots last week. I'd wanted boots. By the time I got there it was one boot."
- "Are you in the queue, or just near it?"
- "The turnips over there don't have a queue. That's how you know about the turnips."
- "I've met such nice people. I've been to two weddings out of this queue."

## guard — On the Mole

**The Sentry** `lines`
- "Barrier's down," says the sentry. You're both standing next to it, on the same side. "I'll say it's up, shall I?"
- "I'm to count everybody off and everybody on," he says. "It's never come out right. I put it down to the gulls."
- "First posting," he says. He can't be more than eighteen, and the hat's too big. "It's this or the front. I'm being *very* good at it."

## passage — The Fair Copy

**Captain Skae** `hello`
"I've turned her round already," says the captain of the Fair Copy. "I always turn her round first. Gilden, five days, {fare}. I go when you like, and I'd like it to be soon."

- ▸ `go` ⛵ Sail home to Gilden ({fare})
- ▸ `why` Why the hurry?
- ▸ `no` Not yet

`why-text`
"I had a cook," says Captain Skae. "Lovely man. He went in the Shilling for one drink."

## wanted — The Prefecture's board

`none`
There are nine faces on it, with prices. In the bottom right corner there's a tenth pin, with nothing on it. Somebody has dusted round it.

`some`
There's a new one, bottom right. It's just possible that it's you. Whoever drew it had been told about the staff and nothing else.

`more`
Bottom right: that's you. They've got the nose wrong, but it's a better nose. {price}, it says, which you can't help thinking is low.

`most`
That's you. That's you to the life. Somebody has taken real trouble over the hands. {price}, *and the artist would like it back.*

## bell — Noon

- ✦ `first` The bell. Everybody in the street has stopped, turned round to face it, and started talking at once.
- ✦ `stood` The bell stops. The street breathes out and goes on where it left off. Nobody's looked at you at all.
- ✦ `walked` You're the only thing moving in the whole street. Somebody writes it down.

`creed`
- One Brass, One Will.
- What we strike, we own.
- One Brass…
- …we own.
- One Wi— sorry.

## road — On the Dominion's roads

- ▸ `on` On your way
- ▸ `run` Run for it ({odds})
- ▸ `ride` 🐎 Ride for it ({odds})
- ▸ `fight` ⚔ Fight

- ✦ `away` You run, and they stop to fill in a form about it.

`caught`
You don't get far. The road's dead straight and there's nowhere on it to hide.

### press — A press gang

`title`
The Press!

`text`
- There's a cart across the road and a sergeant sitting on the shaft, peeling an apple. "Now that," she says, pointing the knife at your staff, "is what I call a volunteer."
- Four boots stick out from behind a milestone. Then the rest of them comes out. "Good morning!" says the sergeant. "Have you ever thought about the army? No? Lads, help them think about it."

- ▸ `papers` Show a letter from {house} of Gilden
- ▸ `hide` Limp, and lean on the staff ({odds})
- ▸ `pay` Pay them to see somebody else ({price})

- ✦ `papers-ok` The sergeant reads it twice, with her finger. Gilden sells the Dominion its quintessence. She salutes the letter.
- ✦ `hide-ok` "Bless you, Granny," says the sergeant, and moves the cart.
- ✦ `paid` "Never saw you," says the sergeant. "Ugly fellow, was he?"

`hide-fail`
You limp very well for about ten steps. Then you go over a stone and the end of the staff lights up. "Ooh," says the sergeant.

`win`
They take themselves off, and leave the cart. There's half an apple on the shaft.

`lose`
Somebody puts a hat on you. It's the last thing you remember.

`lost`
They'd got you as far as the next milestone when the wheel came off. You wake up in the hedge in a hat with a crest on it, with a cart upside down on top of you and nobody about.

`friends`
The sergeant sees who's walking with you. She goes white, then red, and stands so straight she leaves the ground. "Beg pardon, sir. Didn't see you, sir. Nobody here, sir." The cart's already moving.

### patrol — A Prefecture patrol

`title`
Papers

`text`
Two grey horses and two grey riders. They want your papers, and nothing else. One reads. The other one looks at you, and then at something folded small in his glove.

`pass`
"In order," says the reader. He sounds disappointed. He stamps them, and stamps the back as well, and they ride on, exactly side by side.

`likeness`
He unfolds it. It's a drawing. He holds it up beside your head and moves it about a bit, looking for the angle.

- ▸ `bad-likeness` Say it's a terrible likeness ({odds})
- ▸ `sorry` Drop a purse by accident ({price})

- ✦ `bad-ok` "It's the ears," the other one agrees, at last. They ride on, arguing about ears.
- ✦ `sorry-ok` "You've dropped something," says the rider, and gets down and picks it up, and that's the last you see of it.

`bad-fail`
"Say *One Brass, One Will*," says the rider. You say it. "It *is*," he says, "that's the mouth exactly," and he reaches for his whistle.

`win`
The grey horses go home by themselves. They know the way.

`lose`
You go down in the road. They're very tidy about it.

`lost`
You wake up sitting against a milestone with a label tied to your button: *COLLECT.* Whoever was supposed to collect you hasn't come. You take the label off and go.

### deserters — Hungry men

`title`
Three Men in a Ditch

`text`
Three of them come up out of the ditch with pikes. Their buttons have been cut off. "Money," says the oldest, who's about twenty. "Or food. Food, really. Have you got any food?" The one at the back says *please*.

- ▸ `food` Share your dinner
- ▸ `money` Give them {price}

`fed`
You sit in the ditch with them and share it out. The one at the back eats a whole onion like an apple. They tell you which bridges are watched, and then they go off over the fields, not walking in step. You can see them working at it.

`paid`
The oldest counts it, gives you back a penny, and says it wouldn't be right. "If you see my mum at Ironford," he says, and then he can't think what comes next.

`win`
They run, not very fast. One of them has left a boot. You put it on the milestone where he'll see it.

`lose`
They hit you with the wrong ends of the pikes, saying sorry.

`lost`
You come round with your head on a rolled-up coat. The coat's got no buttons. They've taken what they needed.

### quiet — Nothing much

`hospital`
You stand on the verge to let a long line of wagons go by, going the other way. They've red canvas and the wheels are wrapped in cloth, so there's hardly any noise. Somebody in the fourth one is whistling. It's a good tune.

`singing`
A column of new recruits comes by, singing, in step, with their hats down over their ears. It's a song about coming home. The sergeant has made them change the last verse, so they hum that one.

`paper`
A boy's selling broadsheets at a crossroads with nobody at it. GREAT VICTORY, it says. "It's yesterday's," he says. "Today's says the same, but it's a penny more."

`crow`
A crow's been sitting on the ninth poplar, and a man with a ladder has been sent to see about it. They've been looking at each other since breakfast. He's given it a bit of his sandwich.

`news`
- A carter says the front's moved a mile, and won't say which way.
- "There was a fair at Posthouse Nine," says a woman with a goose. "There wasn't an Eight, but there was a fair."
- A pedlar says a wizard was pressed out of a coach last month, and by the time they reached the front the horses were lizards. He says it as if he was there, and hopes it's true.
- "Ironford's where the wagons start from," says a wheelwright. "I've mended the same wagon going out and coming back. It's lighter coming back."

- ▸ `whistle` Whistle it back
- ▸ `buy-paper` Buy yesterday's ({price})

- ✦ `whistled` Somebody in the wagon laughs, and tries it again with the twiddly bit.
- ✦ `papers-read` The victory's on the front. On the back there's a recipe for soup without anything in it.

## inn — The Brass Shilling's own people

**Berta Kolb** `keeper`
"Welcome to the Brass Shilling. One Brass, One Will, wipe your feet." The door shuts behind you and she lets her breath go. "Right. That's them told. Sit where I can see you, drink what I pour you, and if I cough, my love, put the cup *down*."

- ✦ `bed` You sleep over the tap-room. All night somebody downstairs is coughing.

**Anton Riemer** `winks`
He's a docker with hands like shovels, and he flicks a wink into the cup from where he's sitting without seeming to look. "I'm not to talk about work," he says. "So I got good at this."

**Thekla Brandis** `dice`
She's in black, with three brass medals on, none of them hers. "They send a medal," she says. "I'd sooner have had the boots back. Do you play? He taught me to cheat. I won't. I'd just like you to know I could."

**Jutta Eisen** `smith`
"I did horseshoes," says the smith. "Then I did pike-heads. Now they want nails, long ones, barrels of them, for *boats*." She stops. "For nothing. For shoes. Have you anything that needs mending? I'd like to mend something."

**Thilo Marsch** `ostler`
"The good ones go to the front," says the ostler. "So I tell them she bites." He looks at the mare. The mare looks at him, with love. "She's never bitten anything in her life."

## doors — Doors nobody opens to you

`barracks`
"Not tonight, thank you," says six hundred voices.

`prefecture`
A slot opens. Two eyes look at you, and then at something out of sight, and then at you. "Nose is different," somebody says. The slot shuts.

`recruit`
It's never locked. That's why you don't go in.

`customs`
Through the window there's a bench with four people on it, sitting up very straight. One of them waves.
