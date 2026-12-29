# The Ledger of Grudges (Durin’s quest)

One grudge in Anvilmoot’s Ledger is against Durin’s own family, and it’s three hundred years old. Three acts: your
hold, judged; the First Delve; and struck out, one way or another. Used by `js/explore_durin.js`; how to read and
edit this file: [README.md](README.md).

## his

_Durin, when you talk to him in your party_

- ▸ `ask` 📕 The grudge

**Durin** `quiet`
"There’s a matter at Anvilmoot. A page of a matter." He studies the head of his pick. "It’ll keep. I’ll not go in front of the Thane with half my craft. When I can bring a roof down on purpose, we’ll talk."

**Durin** `thane`
"The Thane’s in his hall and the book’s on its shelf. I’ve walked past that shelf for forty years looking at the ceiling. Take me in, wizard, before I think of a reason."

**Durin** `hold`
"She’ll be at the gate with that slate of hers. Dagna Tolvar. She once failed a bridge for being smug." He straightens his belt. "There’s three things want doing first. It’s marked in your book. Let’s have the place fit to be looked at."

**Durin** `verdict`
"That’s the lot. Let’s go and be judged."

**Durin** `below-not-yet`
"I know where the door is. I’ve always known where the door is." He flexes one hand. "It’s bad stone down there, old and awake. I’ll want Stonesoul before I put my name to it. Then we go."

**Durin** `below`
"Down, then. You go first. It’s a mark of respect, and also I’m behind you."

**Durin** `inside`
"Mind your head, mind the roof, and read everything. They were dwarves. They’ll have written it down."

**Durin** `kael`
"Nine signed it," says Durin. "Eight are lying down. So."

**Durin** `carry`
"We’ve a choice to make down there, and I’m not making it by myself. It’s the family’s fault I’m asking. That’s a joke. It’s a dwarf joke."

**Durin** `hall`
"To the Thane. Walk slowly. I want to have got there, more than I want to get there."

**Durin** `done-bones`
"I went and read it again. The line through it’s dead straight. She used a rule." He blows his nose, at length. "Good line, that."

**Durin** `done-kael`
"He says my binding’s sloppy. Three hundred years in a wall and he’s got *notes*." He doesn’t sound angry about it.

**Durin** `done-burnt`
"I sleep better," says Durin. "I don’t say I sleep well."

## hall

_The Thane’s hall in Anvilmoot, before and after_

- ✦ `come` 📕 Durin has stopped outside the Great Gate. He’s looking at it the way people look at a cold lake.

**The Thane** `hello`
"Durin of Stonedeep." The Thane doesn’t get up, but he does put down his fork. "Forty years I’ve watched you walk past that shelf. You’ve stopped."
"Read it out," says Durin. "I want the wizard to hear it."

- ▸ `read` Read it
- ▸ `later` Another time
- ▸ `other` Something else

**The Thane** `page`
It takes two of them to bring the book. The Thane turns the pages with the flat of his hand.
"*Against Hadrin of the Stoneheart, master of the first delve: that when the stone woke he shut the door with nine of ours below it, and set his mark on the door, and went home. Nine names, left below.* And in the margin, by my grandfather: *Not to be struck out but by a deed of equal weight. To stand against his line until it is.*"
Nobody in the hall is eating.
"His line’s me," says Durin.

**The Thane** `page-2`
"I built a hold," Durin says. "Me and this one here. It’s a good one. Weigh that."
"I might." The Thane shuts the book, gently, as you’d shut a door on someone sleeping. "I’ll send Dagna Tolvar. If she says it weighs nine, I’ll fetch the ruler myself."

- ▸ `agree` We’ll be ready for her
- ✦ `begun` 📕 The Ledger of Grudges. Dagna Tolvar will be at the gate of your own hold, at Stonedeep.

**The Thane** `still`
"It’s still in the book," says the Thane. "Take your time. It has."

**The Thane** `ready`
Durin puts his pack down on the Thane’s table. It’s the first time you’ve seen anybody put anything on the Thane’s table.
"I’ve been down," he says. "I opened the door."

**The Thane** `ready-bones`
He unwraps them one at a time, eight bundles and the little ledger, and says each name as he does it. He doesn’t need to read them any more.

**The Thane** `ready-kael`
Kael Ironvein has to duck under a lintel no dwarf has ever ducked under. He leaves footprints in the flagstones. The Thane, who has not stood up for a king, stands up.

- ▸ `strike` Strike it out: they’ve come home
- ▸ `hear` Hear Kael’s side of it
- ▸ `tear` Tell Durin to tear the page out
- ▸ `wait` Give us a moment

**The Thane** `tear-sure`
You say it quietly. Durin hears it, and so does everyone else: it’s that sort of hall.
"That’s never been done," says Durin. He is looking at the book. "Not by anybody. Not *once*."

- ▸ `tear-go` It’s only paper. You’ve paid it
- ▸ `tear-back` No. Leave it

**The Thane** `after-bones`
"There’s a chair on the Moot," says the Thane, "with no name on it. Your hold’s, if you’ll sit in it. The meetings are very long." A pause. "You’ll be good at them. You’ve the face for it."

**The Thane** `after-kael`
"Your grandfather dug for forty days and told nobody he’d failed," the Thane says to Durin. "That’s the grudge. Not that he shut the door. That he let us think he’d never gone back." He pats the book. "It’s a better grudge. It’s the right size."

## tolvar

_Dagna Tolvar, the Thane’s assessor, at the gate of the hold you built_

**Dagna Tolvar** `hello`
She’s as wide as the slate she’s carrying, and she has already written something on it.
"Dagna Tolvar, for the Thane. I assess things. That’s your gate? Hm." She writes something else.

**Dagna Tolvar** `reads`
"It says here the Thane named this place {name}. {stars} stars, out of fifteen. {dead}" She looks up, past you, at the roof. "I’ll need an hour, and I’ll need nobody to tell me anything. While I’m about it, you might see to a few things I could *hear* from the road."

**Dagna Tolvar** `dead-none`
Nobody lost. I’ve read that line twice. I don’t often get to.

**Dagna Tolvar** `dead-some`
Lost: {n}. Their names are kept, I see. Good.

**Dagna Tolvar** `list`
She tears a strip off the bottom of a sheet. It says: *Two of your crew are shouting about a mug. One drain wants clearing. And there’s a stonewake loose, lower down, which I expect you knew.*

- ▸ `list-go` We’ll see to it
- ✦ `list-toast` 📜 Dagna’s list: the mug, the drain, and the stonewake. It’s in your journal.

**Dagna Tolvar** `not-yet`
"I’m still assessing," says Dagna Tolvar, "and I can still hear it." By her list you’ve seen to {n} of three.

**Dagna Tolvar** `verdict`
"It’s a good hold." She says it as if it had been got out of her with pliers. "I’ve put my hand on every wall. There’s one door I’d have hung the other way. I’ll be telling people about it."
Durin has stopped breathing.
"And it isn’t enough. I’m sorry. I turned it over every way there is. A hold’s a hold and nine’s nine. It doesn’t say *killed*, Durin. Read what it says. It says *left below*."

**Durin** `verdict-durin`
Durin doesn’t say anything for a while. Then he says, "I know where the door is."

- ▸ `verdict-go` Then we go below
- ✦ `verdict-toast` 📕 *Left below.* The way down to the First Delve is {where}.
- ✦ `verdict-wait` 📕 *Left below.* Durin wants Stonesoul before he opens that door.

**Dagna Tolvar** `after-below`
"I’ll wait," says Dagna Tolvar. "I’ve brought a pie."

**Dagna Tolvar** `after-bones`
"I ruled that line myself," she says. "I’m told it’s being admired."

**Dagna Tolvar** `after-kael`
"He’s told me what’s wrong with my slate," says Dagna Tolvar. "He may be right. I’m staying another week."

**Dagna Tolvar** `after-burnt`
"I’m not here," says Dagna Tolvar. "The Thane says nobody from Anvilmoot’s to come here. So I’m not." She has brought two pies.

## mug

_The mug: two of your own crew, by day on the layer you’ll find them on_

**The first dwarf** `first`
"Eleven days," says {a}. "Eleven days {b} has been drinking out of my mug. In front of me. *Slurping*. It’s going in the Ledger, and I’m using the good ink."

**The second dwarf** `second`
"*{a}’s* mug?" {b} holds it to their chest with both arms. "It’s mine! I’ve had it since the first seam. It’s got the chip in it. Ask anybody. Ask the mug!"

- ▸ `turn-over` Turn it over
- ▸ `leave` Leave them to it

**Durin** `underneath`
You turn it over. Cut in the base, small and neat, is a heart with a stroke through the bottom like a root.
There’s a long silence.
"I’ve been looking for that since *spring*," says Durin.
He takes it out of {b}’s hands, looks inside, winces, and puts it in his pack. Behind you two dwarves who haven’t spoken in eleven days are getting on extremely well. They’re starting a new page. It’s against Durin.

**The second dwarf** `find-first`
"Mug?" says {b}, moving a mug behind their back. "What’s {a} been saying?"

- ✦ `done` 🍺 The mug is settled. Two grudges struck out, one opened.

## drain

_The drain, on the top layer_

- ▸ `name` A Blocked Drain

**The drain** `look`
Something is stuck a long way down it, and the water has nowhere to go but your boots.

- ▸ `arm` Put your arm down it
- ▸ `cast` Blow it clear with a spell
- ▸ `later` Leave it for now

**The drain** `arm-done`
It takes your sleeve, some skin, and all of your dignity. What comes up is a boot. Then, with a sort of sigh, the drain takes the rest.
"That’s a left," says Durin, turning the boot round. "I know a man with a right."

**The drain** `cast-done`
There’s a thump you feel in your teeth. A boot goes past your ear and sticks to the ceiling. The water spins, thinks about it, and goes.
"That," says Durin, looking up, "is now a feature."

**The drain** `cast-miss`
The drain burps. It’s hard not to take it personally.

- ✦ `done` 🕳 The drain runs clear.

## wake

_The stonewake loose in your own hold_

- ▸ `name` A Stonewake

**Durin** `look`
It’s standing with its face to the wall, like someone who has walked into a room and forgotten why.
"Came through the rock in the night," says Durin, low. "Don’t kill it if you can help it. Wear it down by half and I’ll do the rest."

- ▸ `fight` Wear it down
- ▸ `later` Not yet

- ▸ `title` A Loose Stonewake

**The Delve** `win`
It goes back into the wall it came out of. By evening somebody has hung a coat on it.

- ✦ `lose` The stonewake goes back to looking at the wall. It didn’t seem to enjoy it either.
- ✦ `done` 🪨 The stonewake is settled.

## way

_The way down to the First Delve_

- ▸ `heart` at the bottom of your hold, by the Heart’s hollow
- ▸ `greyhorn` up by your own gate, in the Greyhorn’s side
- ▸ `door-title` The Sealed Door

**The door** `door`
A slab of the mountain, cut to fit and dropped in its place. In the middle, as deep as a thumb, somebody has cut a heart with a stroke through the bottom like a root.
Durin puts his hand flat on it. His fingers fit the mark. He gives it a small push, almost politely, and it opens with no noise at all.

- ▸ `open` Go down

**The stair** `stair`
Old steps, worn in the middle. The air coming up them has been waiting a long time.

- ▸ `stay` Stay here
- ▸ `up` Up: your own hold
- ✦ `alone` That’s Durin’s door. You’ll want him with you.
- ✦ `card` The First Delve, shut three hundred years.

**Durin** `arrive`
Nobody’s to say anything clever. Not till I’ve had a minute.

**Sylvara** `arrive-sylvara`
The stone here is listening. I thought only trees did that.

## roof

- ✦ `warn` ⚠ Dust in your eyes. The roof’s moving!
- ✦ `hit` 🪨 The roof comes down where you were standing. −{n} HP

## camp

_The last camp of the nine_

**Durin** `arrive`
They swept up. Look at it. At the end of everything, somebody swept up.

- ▸ `ledger-title` A Small Ledger

**The small ledger** `ledger`
Nine hands have written in it. The first pages are what you’d expect. *Bruni Oakhand, against Tosk: snores. Tosk, against Bruni: sings.* Then the food gets shorter and so do the grudges, and then there’s a page where somebody has ruled a line, very straight, through every one of them. *Struck out by all. It seemed silly.*

**The small ledger** `ledger-2`
On the last page there’s one line left. *Against Hadrin of the Stoneheart: that he left us below.* Under it are nine names, to agree to strike it out. Eight have signed.
The ninth has written, in letters cut nearly through the paper: *No. K. Ironvein.*

- ▸ `ledger-shut` Close it
- ✦ `ledger-toast` 📕 Nine in the crew. Eight signed. There are eight to find.

- ▸ `bones-title` Laid Out Neatly

**The camp** `bones-1`
Three of them side by side, boots together, hands folded over their picks. Whoever was left did it for whoever went. *Bruni Oakhand. Tosk Oakhand. Maddoc Reed-of-Iron.* The names are chalked on the wall over each.

**The camp** `bones-2`
Three more. One has a carved wooden badger tucked in the crook of her arm. *Ottla Quernfoot. Perrin Quernfoot. Stodd Lanternjaw.*

**The camp** `bones-3`
*Vesna Underhay*, laid out like the others. And one sitting up against the wall beside her with a stick of chalk in her hand, because there was nobody left to do it for her. She’d written her own name first. *Yrla Brightpick.*
Durin takes his helmet off.

- ▸ `gather` Wrap them, to carry home
- ✦ `gathered` 🦴 {n} of eight, wrapped and ready to carry.
- ✦ `all` 🦴 All eight.

- ▸ `tap-title` The East Wall

**The east wall** `tap`
The wall by the last cot is covered in marks. It’s tapping: rows of five, day after day of it. And then, three rows from the end, the marks change. Somebody has written beside them, very small: *it tapped back.*

- ▸ `tap-dig` Durin?
- ▸ `tap-leave` Leave it

**Durin** `tap-through`
He’s already got his pick off his back. It takes him four strokes. On the other side of one yard of rock there’s a tunnel, one dwarf wide, dead straight, coming in from the mountainside. It stops here. It’s been dug by one man, badly, in a hurry, with a pick that broke.
He’s still holding it. There’s a heart on the haft with a stroke through the bottom.

**Durin** `tap-through-2`
"Forty days," says Durin at last. He’s counting the lamp-niches. "He came back. He never told anybody. He shut the door because the stone was up and there was a whole hold asleep behind him, and then he came round the *side*." He sits down on the floor of the tunnel, next to his grandfather. "One yard, you stupid old man. One *yard*."

- ▸ `tap-sit` Sit with him a while
- ✦ `tap-toast` ⛏ Hadrin of the Stoneheart went back for them.

**Sylvara** `sylvara`
We plant a tree. You write it down. I used to think ours was the kinder way.

## kael

_Kael Ironvein, the ninth_

**Kael** `hello`
You take him for a pillar until he turns his head. Half of him is a dwarf. The other half started as a dwarf, some time ago, and the rock has been patient.
"I know that step," says the ninth of the nine. "That’s a Stoneheart. You all walk as if the floor was lucky to have you."

**Kael** `hello-2`
"There were nine of us. I was the binder. I could put a stonewake to sleep with my hand, and he shut the door on me *first*." The walls are moving a little, in and out. "I sat with every one of them. Then I sat with the stone. It’s very good company. It never says it’s sure someone will come."

- ▸ `talk` Durin, tell him about the tunnel
- ▸ `talk-no-tunnel` Durin, talk to him (he doesn’t know what to say)
- ▸ `talk-cold` Durin, talk to him (he won’t, for you)
- ▸ `duel` Settle it with me, one against one
- ▸ `bind` Wear him down, and let Durin bind him
- ▸ `leave` Leave him be, for now

**Kael** `again`
"Still here," says Kael. "I’m not the one who leaves."

**Kael** `alone`
"I’ve nothing to say to you," says Kael. "Fetch me the Stoneheart."

**Durin** `talked-1`
"He came back," says Durin.
"He did *not*."
"He came in from the side. By himself, forty days. You tapped, and somebody tapped back. That was him." Durin holds the broken pick out, haft first. "He was a yard off. He’s still there. I’ve just been sitting with him."

**Kael** `talked-2`
Kael takes the pick. It’s very small in his hand. He turns it to the light and finds the mark.
"Yrla said it tapped back," he says. "I told her it was the water." And then, after longer than you’d think anyone could go without breathing, "I told her it was the *water*."
The walls stop moving.

**Kael** `beaten`
He goes down on one knee, and the floor goes down with him a little way.
"Well," says Kael. "Nobody’s done that before. There’s been nobody to." He looks at his hand as if somebody had just given it back.

**Kael** `bound`
Durin’s hand is flat on Kael’s chest, where the stone starts. There’s a light under it, and it isn’t Durin’s.
"That’s *my* binding," says Kael, astonished. "That’s my own binding, you’re doing it all wrong, where did you *get* that?"
"Written on the wall of our privy," says Durin. "Hadrin cut it there. We thought it was a recipe."

**Durin** `then-tunnel`
"There’s a tunnel you’ll want to see," says Durin. "I’ll take you. It isn’t far. That’s rather the point of it."

**Durin** `then-look`
"I’ve a feeling we’ve not seen all of that camp," Durin mutters. "There’s an east wall I didn’t like the look of."

- ▸ `on` Go on
- ▸ `duel-title` Kael Ironvein

**The First Delve** `duel-win`
The rock lets go of the walls, one after another, all the way up the mountain.

**The First Delve** `duel-lose`
You wake in the camp, on a cot, with the blanket pulled up. Somebody has folded your cloak square as a book.

- ▸ `bind-title` The Ninth of the Nine

**Kael** `choice`
"So," says Kael. "What happens to us now? You’ll be taking them up." It isn’t quite a question.
"And you?" says Durin.
"I don’t know that I fit through a door."

- ▸ `bones` We carry the eight home. Kael keeps the stone quiet
- ▸ `bones-not-yet` We carry the eight home (there are some you haven’t wrapped)
- ▸ `up` Come up, Kael. Tell the Thane yourself
- ▸ `think` Let us think about it

**Kael** `chose-bones`
"Someone should sit with it," Kael agrees. "It’s only bad-tempered when it’s lonely." He folds a blanket that was already folded. "Say their names properly. Stodd’s got two Ds. He was particular."

**Kael** `chose-up`
He looks at the stair for a long time.
"Is there still weather?" says Kael.

**Kael** `binding`
"Give me your hand, Stoneheart. No, the other one, the one you hit things with. *There*. You’ve been asking it to stop. You don’t ask it to stop. You ask it what it wants to be instead."

- ✦ `binding-toast` ✨ The Old Binding: Durin can bind an Echo or an elemental worn to half its strength, anywhere. Two a fight, or one of the strong ones.
- ✦ `hall-toast` 📕 Back to the Thane’s hall in Anvilmoot, with Durin.

**Kael** `below-after`
"Mind the third step," says Kael. "I haven’t done anything to it. I just like people to mind it."

**Kael** `home-1`
Kael is standing in the gate of your hold with his face turned up. It’s raining on him.
"It’s doing it *again*," he says, delighted.

**Kael** `home-2`
"They’ve given me a bed," says Kael. "I went through it. They’ve given me a bigger one. I went through that. They’re very determined people. I’d forgotten."

**Kael** `home-3`
"I told your miners there’s a roof wants a pillar. They asked how I knew. I said it told me. They put in two." He nods slowly. "Good crew."

**Kael** `taunts`
- "Nine of us."
- "You’ve a lamp. How nice."
- "I had it on good authority someone would come."
- "I’ve been leant on by a mountain. Push."
- "It tapped back."

## endings

- ▸ `card-bones` The Bones Brought Home
- ▸ `card-kael` Kael’s Grudge
- ▸ `card-burnt` The Ledger Burned

**The Thane** `bones-1`
"Bruni Oakhand," says the Thane. "Tosk Oakhand." He reads all eight, and Stodd with two Ds, and at the back of the hall someone very old says one of them again, quietly, as if to see how it felt.

**The Thane** `bones-2`
Then he holds out his hand, and Dagna Tolvar puts a ruler in it.

**Durin** `bones-3`
"Three hundred years," says Durin, "and it’s one line."

**Kael** `kael-1`
"I was there," says Kael Ironvein, and tells it. It takes him until the candles are down. He leaves nothing out, not the chair-leg, not the water that wasn’t water.

**The Thane** `kael-2`
The Thane turns to a clean page. "*Against Hadrin of the Stoneheart*," he says, writing, "*that he came back, and was a yard short, and told nobody, and let his own blood carry it. To stand against Hadrin, and no other.*"

**Durin** `kael-3`
"That’s worse," says Durin. Then, "No. It’s true. The truth’s a debt." His beard is wet. "I can owe that."

**The Hall** `burnt-1`
It comes out with a sound like a very small tree.

**The Hall** `burnt-2`
Durin holds it in the fire until it’s gone and his glove is smoking. In all that hall there isn’t one word. Then, one table at a time, starting with the oldest, the dwarves of Anvilmoot turn their backs.

**Durin** `burnt-3`
"Come on," says Durin. "I know the way out."

**Durin** `topper`
Later, he puts something heavy in your hand, wrapped in a bit of sacking. It’s a piece of the door: the middle of it, with the heart.
"I’d no more use for it as a door," says Durin.

- ▸ `thank` Thank you, Durin
- ✦ `learnt` ✨ Durin has the Old Binding for good.

**The Nine** `stone`
*Bruni Oakhand · Tosk Oakhand · Maddoc Reed-of-Iron · Ottla Quernfoot · Perrin Quernfoot · Stodd Lanternjaw · Vesna Underhay · Yrla Brightpick.* And, on a line of its own, *Hadrin of the Stoneheart, who was a yard short.* Somebody has left a wooden badger.

- ▸ `stone-title` The Eight, and One

## journal

- ✦ `hold-meet` 📕 The Ledger of Grudges: meet Dagna Tolvar at the gate of your hold, at Stonedeep.
- ✦ `hold` 📕 The Ledger of Grudges: Dagna’s list, in your own hold. {left}
- ✦ `left-mug` 🍺 The mug ({a} on {la}, {b} on {lb}, by day).
- ✦ `left-drain` 🕳 The blocked drain (the top layer).
- ✦ `left-wake` 🪨 The stonewake ({l}).
- ✦ `verdict` 📕 The Ledger of Grudges: hear Dagna Tolvar’s verdict at your gate.
- ✦ `below-not-yet` 📕 *Left below.* Durin wants Stonesoul before he opens the First Delve.
- ✦ `below` 📕 *Left below.* The First Delve’s door is {where}.
- ✦ `inside` 📕 The First Delve: find what became of the nine. {n} of eight wrapped to carry home.
- ✦ `carry` 📕 The First Delve: decide with Kael who goes up to the Thane. {n} of eight wrapped to carry home.
- ✦ `hall` 📕 The Ledger of Grudges: go to the Thane’s hall in Anvilmoot, with Durin.
- ✦ `done-bones` 📕 The grudge against Durin’s line is struck out. Your hold has a chair on the Moot.
- ✦ `done-kael` 📕 The grudge stands against Hadrin and no other. Kael Ironvein lives in your hold.
- ✦ `done-burnt` 📕 The page is burnt. Anvilmoot has turned its back: earn your good name again to get the gate open.

## fights

- ✦ `wights` 🪨 The stone goes quiet.

**The First Delve** `won`
What’s left of them is only rock.

## jump

_🧪 Test → 📕 The Ledger of Grudges_

- ▸ `title` The Ledger of Grudges

**The menu** `text`
A finished hold, Durin with everything he’s learnt, and Sylvara. Start anywhere.

- ▸ `one` Act I: the Thane’s hall
- ▸ `hold` Act I: your hold
- ▸ `two` Act II: the First Delve
- ▸ `kael` Act II: Kael
- ▸ `three` Act III: the Thane, with the bones
- ▸ `three-kael` Act III: the Thane, with Kael
- ▸ `close` Just walk about
