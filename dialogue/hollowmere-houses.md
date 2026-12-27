# Hollowmere: behind the doors

Who lives on Hollowmere's west bank, and who's in the Chapel of the Watcher (`js/hollowmere_houses.js`). It's the last town before Corvanthe: everybody here is either going in, or waiting for somebody who did.

## home

_any house: coming in, and helping yourself_

- ✦ `asleep` Everyone's asleep. Somebody has left a lamp in the window all the same.
- ✦ `nobody` Nobody in. There's a cup by the fire, still warm. They'll be at the market.
- ▸ `take` Take it
- ▸ `leave-it` Leave it
- ✦ `took` You pocket {what}. Nobody saw.
- ▸ `bye` Good day to you

## caught

`caught`
"That's not how we do it here," says {who}. "Here you go and rob the dead, like honest people."

`caught-asleep`
{who} sits up in the dark. "Is somebody back?" says {who}. Then, a good deal colder: "Oh."

`caught-street`
You meet {who} on the step, coming in from the market with a loaf. The loaf comes up like a club.

- ▸ `sorry` Put it back and say you're sorry
- ▸ `pay` Pay for it, twice over ({price})
- ▸ `thessaly` Let Thessaly explain
- ▸ `keep` Keep it, and walk out

`sorry-said`
"Well," says {who}. "You'd be surprised how few do."

`paid`
{who} bites each coin. One of them gets bitten twice. "Boom town," says {who}, and lets you by.

`thessaly-wins`
"We're valuing it, darling," says Thessaly. By the end of it {who} is asking what the curtains would fetch. You put it back.

`thessaly-loses`
"We're valuing it, darling," says Thessaly. "Go on, then," says {who}. "What's it worth?" It's a long time since anybody has called that bluff. You put it back.

- ✦ `kept` You walk out with it. Behind you a door is bolted, and then the next one along, and the next.

`barred`
"Market's that way," says {who}, through the letterbox. "Go and be honest at it."

- ▸ `out` Leave

## fine

_the Market Reeve in the street, once enough has gone missing_

**The Market Reeve** `fine`
A big woman with a brass badge and a set of scales steps out in front of you. "Things missing," she says. "{n}. Out of {n} houses. I weigh things. That's my job. I've weighed it up, and it comes to {price}."

- ▸ `pay` Pay the {price}
- ▸ `deny` Say it must have been an Echo

`paid`
She weighs it. She takes a penny off, and gives it back. "Fair's fair," says the Reeve.

`denied`
"An Echo," says the Reeve. "In daylight. On the west bank. After a teapot." She writes it down slowly, with your description. "I'll tell folk to look out for it."

- ✦ `talk` Hollowmere knows. The next three people you pass all move their purses to the other side.

## chapel

_the Chapel of the Watcher: the Book of who goes in, and who comes back_

**Brother Simmon** `first`
A little old man in a grey hood is trimming the wick of a candle that doesn't need it. "Going in, or come to pray?" he says. "It's the same pew."

On the lectern is a very big book. "Everybody signs, going in," says Brother Simmon. "Then when they come out they tell me, and I tick them off." He turns some pages. There aren't many ticks. "Mostly they forget to tell me," he says. "They're tired. That'll be what it is."

`again`
"No news is only no news," says Brother Simmon, and straightens a candle.

`signed-waiting`
"You're down here," says Brother Simmon, with his finger on your name. "Going in. I've left a good space next to it."

- ▸ `sign` Sign the Book
- ▸ `im-back` I'm back
- ▸ `ask-crew` Did Gabe Rudge's crew sign it?
- ▸ `ask-watcher` Who is the Watcher?
- ▸ `not-today` Not today

`signs`
You write your name. The ink is good, and he has kept the pen sharp. "There," says Brother Simmon. "Now you've got to come out. I've only the one pen, and I'm not crossing anybody off."

- ✦ `signed` You're in the Book. Come back from Corvanthe and tell him.

`back-first`
He looks at you. He looks at the Book. He puts his finger on your name, and looks at you again, to be sure.

"Nobody ever comes and tells me," says Brother Simmon. He makes the tick very carefully, as if it might be used in evidence. Then he goes behind the altar for a while, and there's the sound of somebody blowing his nose. He comes back with a red bottle. "I'd been keeping it for the first one," he says.

`back-again`
"That's {n}," says Brother Simmon, and does the tick. "{n}! Same person, but I don't have to say so."

- ✦ `ticked` Ticked off. He has drawn a little sun next to it.

`crew`
"Rudge, Rudge." He goes down the page, and up it again. "No," says Brother Simmon. "Now that's odd. Four of them, and the road goes right past my door. They'd have had to climb over me." He frowns. "I did think I smelled pie."

`watcher`
"Nobody knows," says Brother Simmon. "He was here before the town. All we know is he's looking up the east road, and he's never once looked away." He lowers his voice. "I do his candles after dark. It's not a miracle. But don't tell them that; they like it."

`kid-back`
"You went IN?" says Brother Simmon. "And came OUT?" He does the biggest tick you've ever seen. It goes right off the page.

- ▸ `kid-sign` Write my name in the big Book

## book

_the Book itself, on the lectern_

`page`
Names, one to a line, in every sort of hand. Beside each is a space. Here and there is a tick.

Some of the names have a second name under them, in the same writing, that says who to tell.

`page-you`
Names, one to a line. Yours is the last. Beside it is a space, and he's ruled the edges of it, so that it'll be neat.

`page-ticked`
Names, one to a line. Next to yours: {ticks}, and a small sun.

## crew

_Gabe Rudge's crew: four gleaners the town is in mourning for, and where they are_

`nobody-here`
"There's nobody here," say four voices.

There's a pause. "That was a good one," says somebody. "Say it again, only not all of us."

- ▸ `nobody-hello` Hello, nobody
- ▸ `nobody-leave` Leave them to it

**Gabe Rudge** `who-we-are`
Four large men are sitting round a small table, in the dark, sharing a pie. "All right," says the largest. "Gabe Rudge. This is my crew. We're dead."

He looks at the table. "We did go. We got right up to the Wardgate. And there was a bird on it. And it looked at us." The others nod. Nobody says anything about the bird. "So we came home. Only it'd taken us a while, because of not liking to say. And when we got to the bridge, they were having our funeral."

`how-much`
"There's a collection," says Gabe Rudge. "For our wives. It was up to two crowns when we got back, and we thought, well, let it get to three. It's at eleven. There's going to be a statue." He puts his head in his hands. "They've got a man coming about the statue."

- ▸ `why-not-go-home` Why not just go home?
- ▸ `help` I can teach you what it's like in there
- ▸ `tell-you-wives` Your wives know. They've known since Tuesday
- ▸ `leave-them` I was never here

`go-home`
"And say what? 'There was a bird'?" says Gabe Rudge. "No. If we go home, we've got to have been somewhere."

`lessons`
They find you the good chair. "It's what they'll ask," says Gabe. "Everybody who comes out gets asked. If we get it wrong we'll never hear the end of it. So. You're Bessie Hesketh, and I've just walked in. First thing you'd say is: What's inside the gate, Gabe?"

`lesson-gate`
"What's inside the gate?" The four of them look at you like very big schoolboys.

- ▸ `gate-ash` Ash and embers. A whole street of forges, still warm
- ▸ `gate-snow` Snow, and a frozen market
- ▸ `gate-sea` The sea, mostly

`lesson-echo`
"Ash," says Gabe, or whatever it was you said, moving his lips. "Next. What's an Echo do when you beat it?"

- ▸ `echo-blood` It bleeds, like anybody
- ▸ `echo-spill` It comes apart like thread, and leaves a bit of glass behind
- ▸ `echo-sorry` It says sorry and goes home

`lesson-river`
"Last one," says Gabe. "Somebody always asks about the river. What's it do, once it's under the wall?"

- ▸ `river-stops` It stops
- ▸ `river-up` It runs uphill
- ▸ `river-boils` It boils

`lessons-over`
"Right," says Gabe Rudge, standing up and hitting his head. They rub soot from the hearth on one another's faces. One of them has thought to tear a sleeve. "Give us till tomorrow, and then come next door. Bring your ears. It's going to be beautiful."

- ✦ `ready` Gabe Rudge's crew are coming back from the dead tomorrow. Next door, at Dulcie Rudge's

`rehearsing`
"Ash," Gabe is saying, with his eyes shut. "Forges. Glass. Tomorrow, wizard! We're dead till tomorrow!"

`told`
Nobody breathes. A bit of pie falls off a fork.

"Tuesday," says Gabe Rudge at last. "We only got back on Monday." You can see him going over it all: the humming through the wall. The pies on the step. The one with a D on it, in pastry. "She let me sleep on a floor," he says, with something very like pride.

He opens the door. It's about eleven steps. He takes them as if there were a bird at the end.

- ✦ `told-toast` The four of them go home. You can hear the whole lane laughing. Dulcie sends you round 5 shillings, and a pie

**The Other Three** `after-quiet`
"He's gone home," say the other three. "We're stopping on a bit. It's quiet, there's pie, and nobody's asked us to fix anything."

`plate`
Four forks and one pie dish. In the bottom of it somebody has written, in pastry, EAT SLOWER GABE.

## widows

_next door: Dulcie Rudge and Winnie Cobb, in very good black_

**Dulcie Rudge** `first`
Two women in black are at the table, with a big jar of money between them. The smaller one is counting it. The larger is knitting something, and humming. "Come to pay your respects?" says Dulcie Rudge. "That's kind. There's a slot in the lid."

`first-two`
"He was the best of men," says Dulcie Rudge.

"He was the biggest," says Winnie Cobb, not looking up from the pennies.

From the other side of the wall comes a crash, and a voice saying "SSH." Neither of them turns a hair. Dulcie hums a bit louder.

- ▸ `give` Put sixpence in the jar
- ▸ `about-husband` About your husband…
- ▸ `sorry-loss` I'm sorry for your loss

`gave`
"That's lovely," says Dulcie Rudge. "That'll go to people who need it." She says it straight at the wall.

`sorry-for`
"So are we," says Winnie Cobb. "Nineteen years, and he never once put a shelf up."

`they-know`
"Oh, he's next door," says Dulcie Rudge. "They all are. We've known since Tuesday. The wall's that thin, you can hear him chew." She turns her knitting. "Winnie takes the pies round. We thought we'd see how long."

"I've got Thursday week," says Winnie Cobb.

- ▸ `what-money` And the money?
- ▸ `tell-them` Shall I tell them you know?
- ▸ `say-nothing` I won't say a word

`money`
"That's not for us," says Dulcie Rudge. "There's real widows on this lane. There's one every week, some weeks. They don't get a collection, because it was only the one man, and it was raining." She pats the jar. "Four at once, with a statue. That's when folk put their hands in their pockets. So I'm in no hurry."

`dont-you`
"Don't you dare," says Dulcie Rudge. Then she thinks about it. "Well. It's up to you. He's got a bad back, and it's a stone floor." She counts a row. "But if he comes in here with a story, I want to enjoy it."

`waiting`
"He's practising," says Dulcie Rudge happily. "All last night. 'Forges.' 'Glass.' I had to put the pillow in my mouth."

**The Return of Gabe Rudge** `return-good`
The door bangs open. Half the lane is behind it. In the doorway stand four large men, black with soot, each with one sleeve torn off.

"Dulcie," says Gabe Rudge, in a terrible voice. "We have been… in there."

Nobody breathes. And then it all comes out: the ash and the embers, the street of forges with their fires still in; the thing that came at them and came apart like thread; the river, boiling. By the end Bessie Hesketh is crying. An old gleaner at the back takes off his hat. "That's it," he says. "That's just how it is. I never could tell it."

Dulcie Rudge puts her arms round as much of him as she can reach. Over his shoulder she looks at you, and very slowly shuts one eye.

**The Return of Gabe Rudge** `return-bad`
The door bangs open. Half the lane is behind it. In the doorway stand four large men, black with soot, each with one sleeve torn off.

"Dulcie," says Gabe Rudge, in a terrible voice. "We have been… in there."

He gets as far as the river. There's a silence. "It does what?" says an old gleaner at the back.

It starts with Bessie Hesketh. Then it goes all the way down the lane, like a wall falling over. Even the crew are at it in the end, holding one another up. "There was a bird," says Gabe Rudge, wiping his eyes, and that sets everybody off again.

Dulcie Rudge has to sit down. "Oh, that was worth it," she says. "I wouldn't have missed that for a statue."

- ✦ `return-toast` The jar goes round to the real widows of Hollowmere, all eleven crowns. Gabe Rudge gives you {prize} from his own pocket, "for the lessons"

`after`
"He's put a shelf up," says Dulcie Rudge. You all look at it. "I know," she says. "But he's put it up."

**Gabe Rudge** `gabe-after`
"I might go in, one day," says Gabe Rudge. "Properly. Just to see." He looks at the window. "If there's no bird."

`board-lost`
Carters wanted for Gilden, two days, good pay. Gleaners wanted, Cindergate, ask at the Crow. House Ashcombe buys quintessence.

LOST: one crew, four men, went in by the Wardgate a week since. Under it, in a different hand: "not lost." Under that, in a third: "FOUND. Next door. — D.R."

- ▸ `kid-crew` Boo!

`kid-boo`
All four of them jump. One of them goes right under the table. "It's only a wizard," says the biggest. "It's all right. It's only a small one." They're hiding, they tell you. It's a sort of game. They think they might be winning.

`kid-widows`
"Hide and seek," whispers the lady, and points at the wall. "They've been in there all week. Don't tell them we know."

## shelf

_Bessie Hesketh's kitchen: the pies she doesn't sell_

- ✦ `nobody` Nobody in: Bessie's at her stall. It smells wonderful, and there's a cloth over the top shelf.

`pies`
A long shelf of pies, each with a paper flag. They aren't for sale. The flags have names on. JOSS. BIG ANNA. THE LAD WITH THE CROWBAR. Every one of them was baked this morning.

`pies-you`
A long shelf of pies, each with a paper flag. JOSS. BIG ANNA. THE LAD WITH THE CROWBAR. And at the end, in fresh ink: {NAME}.

`pies-four`
There's a gap, with four flags lying in it: GABE. COBB. ALFIE. TOM. These pies go somewhere.

**Bessie Hesketh** `first`
"Mind the cloth," says Bessie Hesketh, out of her tray at last, with her feet in a basin. "Those aren't for selling. They buy two, going in. I bake a third, and I keep it here. It's for when they come out."

She has to bake them again every morning, to be fresh. She doesn't say so. You count the flags, and work it out.

`again`
"Yesterday's are for eating," says Bessie Hesketh. "I can't abide waste. Go on. It's a sad face you've got, for a mutton pie."

`again-you`
"That one's yours," says Bessie Hesketh. "Brother Simmon said you'd signed. You can't have it now. It's for when you come out."

`yours`
"There you are," says Bessie Hesketh, and takes down the pie with your name on. That's all she says. It's still hot.

- ▸ `eat` Eat one of yesterday's
- ▸ `eat-yours` Eat your pie
- ▸ `ask-four` Four of these go missing every day?
- ✦ `ate` Mutton, and something green, and a great deal of pepper. (+{hp} HP)
- ✦ `ate-yours` It's the best pie you have ever had. (+{hp} HP)

`had-one`
"One a day," says Bessie Hesketh. "I'm feeding the dead as it is."

`four`
"Gabe Rudge's lot," says Bessie Hesketh. "Gone off the back step every night, and the dish washed." She wrings out a foot. "I've been forty years in pies. I know a ghost from a big man in his socks. I put extra crust on."

`which-house`
"Bottom lane," says Bessie Hesketh. "The one with the black ribbon on the door. And the smell of pie."

## lit

_the Lit House: Dame Philippa Sarn, last mistress of the duelling college, and the song_

**Dame Philippa Sarn** `first`
The humming stops. "You've a duellist's walk," says a voice. "It wants work." A very upright old woman is standing in the middle of the room with a stick in her hand. She isn't leaning on it. "Philippa Sarn. I had the college across the water, when there was one."

She looks you up and down. "Do you know the song? No. Nobody does now. We taught them with it. A strike, a ward, an unbinding: every line is one of the three. You sing what you're about to do, straight in the other fellow's face, and he has to be clever enough to hear it."

`again`
"Back again," says Dame Philippa Sarn, and up comes the stick. "Good. I was getting stiff."

- ▸ `fence` Sing it, then
- ▸ `ask-rules` What beats what?
- ▸ `ask-college` Tell me about the college
- ▸ `not-now` Not now

`rules`
"Goodness," says Dame Philippa. "A ward stops a strike. An unbinding undoes a ward. And a strike goes straight through a man who's busy unbinding. If they've taught you anything else, ask for your money back."

`college`
"Forty at a time, from all over," says Dame Philippa. "Every midsummer we fought on the bridge, with banners, and the whole town came. Purple and gold." She straightens a cushion with the stick. "It's a nice bridge," she says, and doesn't say anything else.

`verse`
She sings it through, once, tapping it out on the floor:

{a}
{b}
{c}
{d}

"Four lines, four passes," says Dame Philippa Sarn. "Guard."

`pass`
"{Nth} line," she says, and the stick begins to move.

`pass-sung`
"{Nth} line," she says, and sings it for you again: "{line}"

- ▸ `strike` Strike
- ▸ `ward` Ward
- ▸ `unbind` Unbind

- ↳ {Nth} `first-line` First
- ↳ {Nth} `second-line` Second
- ↳ {Nth} `third-line` Third
- ↳ {Nth} `fourth-line` Last

**A line that means a strike** `strike-lines`
- Up goes the lark in the eye of the day
- Down comes the axe on the elder tree
- Out jumps the pike where the minnows play

**A line that means a ward** `ward-lines`
- Shut stands the gate with the frost on the pin
- Round goes the wall and the sheep lie within
- Thick lies the ice on the top of the mere

**A line that means an unbinding** `unbind-lines`
- Loose runs the thread when the weaver is gone
- Slow melts the snow from the foot of the stone
- Off slips the knot and the boat floats free

`you-hit`
It was {what}. You were there before it. The end of the stick clatters off across the floor. "Ha!" says Dame Philippa Sarn.

`you-miss`
It was {what}. The stick touches you, quite gently, just over the heart. "Dead," she says. "Next."

`you-draw`
It was {what}, and so was yours. You both end up looking a bit silly. "That's nobody's," she says. "Next."

- ↳ {what} `a-strike` a strike
- ↳ {what} `a-ward` a ward
- ↳ {what} `an-unbinding` an unbinding

`won`
"{n} of four," says Dame Philippa Sarn. She's pink in the face, and looks about thirty. "You listen. You wouldn't believe how rare it is. They all watch the hands."

`lost`
"{n} of four," says Dame Philippa Sarn. "Three to pass. Don't watch my hands, watch the words. What do larks do? What do gates do? Come tomorrow."

`tomorrow`
"Once a day," says Dame Philippa. "I've had these knees a long time. Come tomorrow."

- ✦ `prize` Dame Philippa pays up: {prize}. "The college always did"

`story`
She puts the stick down, and for the first time you notice the glove: a man's, purple and gold, on a hook by the fire where you'd hang a hat.

"Jocelyn Reeve," says Dame Philippa Sarn. "Midsummer's Eve, fifteen years ago. Best of five, on the bridge, and we'd two each. He was on that side, and I was on this one. He'd just started to sing." She looks at the window. It faces the river. "And then the sky went white. On that side."

She takes the glove down. "I hear him go by, some nights. He stops in the middle. He's waiting for the last pass, you see. Well, I can't. I've tried. I get as far as the banner." She holds it out. "It's his. You've a good ear. Go after dark, and put it on the parapet, and finish it for me."

- ▸ `take-glove` I'll finish it
- ▸ `leave-glove` I'm not ready for that

`glove-tip`
"He'll sing first. He always did," says Dame Philippa. "He was the most dreadful show-off."

`glove-wait`
"The Banner Bridge, after dark," says Dame Philippa Sarn. She has moved her chair to the window.

- ✦ `glove-got` You have Jocelyn Reeve's glove. The Banner Bridge, after dark

- ▸ `kid-fence` Have a pretend duel!

`kid-won`
"{n} of four! I'm beaten!" says Dame Philippa Sarn, and falls into her chair with her hand on her heart. Then she opens one eye, to see if you're laughing.

`kid-lost`
"{n} of four," says Dame Philippa. "Ooh, that was close. Again?"

## bridge

_the Banner Bridge, after dark, with the glove: a short scene, the last pass, and the end of the scene_

`glove`
You have Jocelyn Reeve's glove. The parapet here is worn into a dip, just the width of a hand.

- ▸ `lay-it` Lay the glove on the parapet
- ▸ `not-yet` Not yet
- ✦ `by-day` It's only a bridge, by day. Come back with the glove after dark

`title`
The Last Pass

`title-sub`
fifteen years late

`a-light`
A light comes up the bridge from the far side, at an easy walk, like a man who knows he's being looked at.

`stops`
It stops in the middle, where it always stops. It sees the glove.

**Jocelyn Reeve** `sings`
You're plainly not who he was expecting. But he's very polite. He salutes. And, quite softly, showing off, he begins to sing:

"{line}"

`won`
You're there before it. There's no stick this time: only cold, and light.

`lost`
Something touches you, very lightly, just over the heart. It's as cold as a key.

`cheering`
A great many people are cheering, a long way off, on a summer night.

`laughs`
Jocelyn Reeve laughs. It's the only word for it. He picks up the glove, and puts it on, and does up the button.

`bows`
He bows: not to you. It's over your shoulder, to a lit window on the west bank. And this time he doesn't stop in the middle.

- ✦ `gone` The last pass is fought. Dame Philippa will want to know

`tell-won`
She has seen it. She has seen all of it, from the window. "Three–two," says Dame Philippa Sarn. "To me." She blows her nose like a trumpet. "He did sing first. Didn't he? He always did."

She gives you a gold crown, on a purple ribbon. "That's the midsummer purse," she says. "It's been in the drawer. There was nobody to give it to."

`tell-lost`
She has seen it. She has seen all of it, from the window. "Three–two," says Dame Philippa Sarn. "To him." She blows her nose like a trumpet. "Fifteen years! He'll be unbearable." You've never seen anybody look so happy.

She gives you a gold crown, on a purple ribbon. "That's the midsummer purse," she says. "You'd better have it. He won't come for it now."

`after`
"I sleep now," says Dame Philippa Sarn. "It's a great waste of time. Shall we?" And up comes the stick.

- ✦ `purse` +1 crown: the midsummer purse

## beds

_Mrs Tidy's: beds let by the shift, and two people who share one and have never met_

**Mrs Tidy** `first`
"Nine beds, twenty-seven lodgers," says Mrs Tidy, going past with a sheet. "It's perfectly simple. When one gets out, the next gets in. It keeps them warm." She comes back the other way with a pillow. "There's no vacancy till Thursday, and that's only if somebody doesn't come back. I don't mean to be hard. I do say a prayer. But I say it with the sheets in my hands."

`again`
"Can't stop," says Mrs Tidy. "It's the changeover."

- ▸ `ask-bed` Who has the bed by the wall?
- ▸ `sleeps` Is somebody still asleep in that one?

`bed-by-wall`
"Lettice Wick by day, she does the lamps," says Mrs Tidy. "Dunnock the carter by night. Never set eyes on each other in a year. He's out by six and she's in by seven." She folds something, crossly. "It's the only one that's ever made when I come to make it."

`forty-days`
"Forty days, he's been in there," says Mrs Tidy, very low. "He's paid up. He's breathing. He said 'don't wake me till it's over', and I've never liked to ask what."

**Under the Pillow** `pillow-one`
There's a scrap of paper. "To the Gentleman who has this bed nights. You've mended the leg. Thank you. It used to tip. L."

Under it, in a hand like a cart going over a ditch: "To the Lady. no trouble. you left it warm. D."

`pillow-two`
There are a lot more of them, underneath, tied up with lamp-wick. "What do you think about, on the road?" "I count the lamps coming in. I like it when there's one lit already." "That's me. That's mine." "I know it is."

`pillow-after`
There's a new scrap. It says "Back at six. There's stew. D." It doesn't need to be under the pillow at all, really. It's a habit.

**Lettice Wick** `lettice-first`
A thin woman with soot on her nose is hanging a ladder on a hook. "Lettice Wick," she says. "I do the lamps. Not that anybody looks at them. They only look when there's one out." She yawns. "I'm just off to bed. Or just out of it. I lose track."

`lettice-again`
"Forty-one lamps," says Lettice Wick. "Forty-one good evenings."

- ▸ `ask-dunnock` Who's got the bed at night?
- ▸ `ask-lamps` Who lights the lamps across the river?
- ▸ `lettice-early` Come in early tomorrow. Before six

`about-dunnock`
"I've never seen him," says Lettice Wick, very quickly. "He folds the blanket in three. He leaves me the good side." She's gone red under the soot. "He might have a beard. I think he's got a beard. It doesn't matter."

`lettice-will`
"Before six," says Lettice Wick. "In the morning. Just to… see about the blanket." She starts to wipe the soot off her nose, and makes it a great deal worse.

`lamps`
"Not me," says Lettice Wick. "I do up to the middle of the bridge. But they're lit every night, the whole far bank, and lovely work, too: trimmed square, glass wiped. I leave a can of oil on the parapet for whoever it is. It's always empty by morning. And it's always been polished."

- ▸ `met-him` I know who it is. I've met him

`who-he-is`
You tell her: the tall man made of light, with his pole still in his hand, walking all that way out in the dark because somebody has to.

She doesn't say anything for a bit. "He's not on the Guild list," says Lettice Wick. Then she goes to the shelf, and writes something, and wraps it round a new wick. "Give him that," she says. "Tell him it's from the west bank."

- ✦ `note-got` A letter for the Lamplighter, wrapped round a wick. He's in Gloamside

`lettice-waiting`
"Have you seen him?" says Lettice Wick. "Is he all right? Is he getting enough oil?"

`from-him`
You give her the cloth. It's a lamp cloth, folded very small, and it glows a little. She holds it up to her own lamp, and rubs the glass, and it comes up like the moon.

"He says the third one from the crane sticks," you tell her.

"It does!" says Lettice Wick. "It DOES stick!" She gives you what she's got in her pocket, which is five shillings and a stub of candle, and won't take it back.

`dunnock-first`
"You again," says Dunnock the carter, with his boots off. He looks smaller without the cart. He's moving a pillow about, half an inch this way, half an inch that. "It's nothing," he says. "I only like to leave it nice."

`dunnock-again`
"Gilden and back, Gilden and back," says Dunnock. "It's not so bad. There's always a lamp lit, coming in."

- ▸ `ask-lettice` Who has the bed by day?
- ▸ `dunnock-late` Stay late tomorrow. Till seven

`about-lettice`
"Never met her," says Dunnock, to his boots. "She's got small writing. She leaves the window open a crack, because I said about the smell of ore." He thinks. "She smells of lamps," says Dunnock. "It's the best smell there is."

`dunnock-will`
"I've a load for Gilden," says Dunnock. "At six." You can see him thinking about it. "The ore can wait," he says, slowly, like a man who has never once said it before. "It's rocks."

- ✦ `one-asked` That's one of them. Now for the other
- ✦ `both-asked` They'll both be there tomorrow. Neither of them knows

`they-met`
They're both there. They're sitting on the edge of the bed, about a foot apart, each with one hand on the blanket. It looks as though it has been like that for some time.

"She hasn't said anything," says Dunnock.

"He has got a beard," says Lettice Wick.

`tidy-met`
"That's double for the bed, now it's two at once," says Mrs Tidy. She's crying into a pillowcase. "And I'll have to find somebody for the afternoons."

- ✦ `met-toast` The ore goes to Gilden a day late. Nobody at Ashcombe's ever finds out why. (+5 shillings, from Mrs Tidy, "for the sheets")

`dunnock-after`
"She's put a lamp in the window," says Dunnock. "For me. It's not even on her round."

`lettice-after`
"Forty-two lamps," says Lettice Wick.

## lamplighter

_the Lamplighter of Gloamside, with a letter from Lettice Wick_

- ▸ `give-letter` Give him Lettice Wick's letter

**The Lamplighter** `reads-it`
He reads it holding it up to his own light. It takes him a long while. It says "Dear Sir, Yours are better than mine. L. Wick, Lamplighter, West Bank."

"She has seen them," says the Lamplighter. He grows so bright that you have to look away. "All this time I thought I was only keeping them for myself." He takes the cloth from his belt and folds it, very small. "Tell her the third one from the crane sticks."

- ✦ `cloth` A lamp cloth, for Lettice Wick in Hollowmere

## deeds

_Lorimer Tuck, who sells houses in Corvanthe_

**Lorimer Tuck** `first`
"Come in, come in! Sit down! Mind the paint!" A man with a very large ring shakes your hand and goes on shaking it. "Lorimer Tuck. Property. You've seen what they're asking for a cupboard on this bank? Now. What would you say to a four-storey house in the greatest city in the world, with its own forge, for ten shillings?"

- ▸ `where` Where is it?
- ▸ `catch` What's the catch?
- ▸ `buy` Buy a house ({price})
- ▸ `no-house` I'll think about it

`its-where`
"It's central," says Lorimer Tuck.

`its-catch`
"There is some weather," says Lorimer Tuck.

`bought`
He stamps it before you've let go of the money. DEED, it says. NUMBER NINE, KILN ROW, CINDERGATE. "Sold as seen," says Lorimer Tuck. "I should say, I haven't seen it."

- ✦ `deed` You own a house in Corvanthe

`no-rent`
"Early days!" says Lorimer Tuck. "It's a long-term sort of an investment."

`rent-first`
Lorimer Tuck is standing behind his desk. He seems to want it between him and something. On the desk is an envelope. It's scorched round the edges, and it's humming.

"It came under the door," he says. "In the night. It's for you. It says… it says it's the rent."

`rent-again`
"There's another," says Lorimer Tuck. He's pushing it across the desk with a ruler.

- ▸ `open-it` Open it

**From Your Tenant** `letters`
- "Dear Landlord. I hope this finds you well. Please find enclosed the rent. The roof has gone. It is much lighter. Yours, No. 9."
- "Dear Landlord. Rent enclosed. Somebody came to the door with a crowbar. I made them tea. They did not stop for it. Yours, No. 9."
- "Dear Landlord. Rent enclosed. I have been trying to remember who had this house before me. She had a blue jug. I have the same jug. Is that not odd? Yours, No. 9."
- "Dear Landlord. Rent enclosed. It is Thursday again. I baked. I do not know for whom, but I have laid two places, and it felt right. Yours, No. 9."
- "Dear Landlord. I have found the deeds, behind the jug. It seems this is my house. I think it always was. Thank you for letting me stay in it till I remembered. This is the last of the rent. Yours, No. 9."

- ✦ `rent` +{n} {spill}, still warm

`tuck-after`
"I've gone into hats," says Lorimer Tuck. "You know where you are with a hat."

## school

_Ma Cutler's School for Gleaners: a sheet, and how not to be seen by it_

**Ma Cutler** `first`
"Feet!" shouts somebody. You look at your feet. "That's how they get you!" says an old woman with one ear and a whistle. "Ma Cutler. Thirty-one times in, thirty-one times out. This is my school. First lesson: anybody can fight an Echo. I teach them to not."

At the end of the room stands a tall white sheet with two holes in it. "Woo," it says, without much hope.

"That's Barnaby," says Ma Cutler. "He's an Echo. You start here. You touch him before he sees you move."

`again`
"Feet!" says Ma Cutler. "Better."

- ▸ `try` Have a go
- ▸ `ask-advice` Any advice?
- ▸ `not-now` Not now

`rules`
"He hums when he's not thinking," says Ma Cutler. "When the humming stops, he's thinking. Six paces. Eight goes. Off you trot."

`hum`
{lead}Barnaby has his back to you. He's humming. It's not a good tune. ({n} to go)

`quiet`
{lead}Barnaby has stopped humming. The sheet has gone very still. ({n} to go)

- ▸ `creep` Creep a pace
- ▸ `run` Take two, quickly
- ▸ `freeze` Stand quite still

- ↳ {lead} `crept` You put a foot down like a feather. 
- ↳ {lead} `ran` Two quick ones. A board creaks. 
- ↳ {lead} `froze` You stand like a hatstand. 
- ↳ {lead} `looked` Round he comes! The two holes look at you. You're a hatstand. They go away again. 

`caught`
Round he comes! "Woo!" says Barnaby. You've one foot in the air.

"Dead," says Ma Cutler. "And you'd have dropped the sandwiches."

`too-long`
"Time!" says Ma Cutler, and blows the whistle. "It's got dark, it's got cold, and there's three more of them. You want to be careful. You don't want to be a coat."

`won`
You reach out one finger and prod the sheet. Barnaby goes straight up in the air. "She always does that," he says from inside it. "Nobody ever says they've started."

"There," says Ma Cutler. "Now do it with your heart going like a drum, and something on fire."

- ✦ `prize` Ma Cutler pays a shilling to anybody who gets to Barnaby. "It's cheaper than a funeral"

- ▸ `again-go` Another go

`advice`
- "Never go in alone," says Ma Cutler. "Take somebody you'd be sorry to lose. It makes you careful."
- "They walk where they always walked," says Ma Cutler. "Learn the road, and stand off it."
- "What's fire hate? Water. What's water hate? Fire. If you can't remember it, don't go in. If you can, go in with the right friend."
- "Sleep before," says Ma Cutler. "I've never lost anybody who was brave. I've lost a lot who were tired."

**Barnaby** `barnaby`
"I wanted to be an actor," says the sheet.

`barnaby-again`
- "Woo," says Barnaby. "Was that better? I tried to think about something sad."
- "It's quite nice in here," says Barnaby. "It's like being in bed, but at work."

- ▸ `kid-sheet` Creep up on the ghost!

`kid-rules`
"When he hums, you creep!" says Ma Cutler. "When he stops, YOU stop! Shh!"

`kid-caught`
"WOO!" says Barnaby. He saw you! Back to the start!

`kid-won`
Got him! Barnaby jumps right out of his sheet. He's got spotty pants on.

## charms

_Zenobia Pym's workshop, behind the charm stall: one of these is real_

**Zenobia Pym** `first`
"Genuine charms!" says Zenobia Pym, before she sees where you are, which is in the back room, with the glue. "Ah," she says. A child with paint to the elbows is putting the teeth in a skull.

"All right," says Zenobia Pym. "They're turnips, mostly. But listen. I buy in job lots of old ones, off the gleaners, to copy. And every so often one of them's real. I can't tell. It keeps me up at night. There's somebody out there with a real one round their neck, and they paid fourpence."

`again`
"Another tray," says Zenobia Pym. "Is it one of these? It's one of these, isn't it."

- ▸ `look-tray` Look at the tray
- ▸ `ask-how` How would I know?
- ▸ `not-now` Not now

`how`
"It's the writing," says Zenobia Pym. "Four signs, and they've got to be the right four, in the right order. That's a word, that is. Anything else is just a nice pattern. We've a chart up. Squib copied it off a wall in the Collegium."

"I ran all the way," says Squib.

`tray`
Four clay charms on a tray. Each has four signs scratched in it.

- ▸ `pick` {word}
- ▸ `look-chart` Look at the chart first

`right`
You hold it up, and say the word that's written on it, under your breath. The {elem} in it wakes, and looks at you, and goes back to sleep.

Zenobia Pym puts that one in a box, and the box in a drawer, and locks it. "I'll sell that one to somebody I like," she says.

`wrong`
You hold it up, and say what's written on it. Nothing happens. It's a turnip.

"It was that one," says Squib, pointing. It has just rolled over by itself.

`tomorrow`
"That's the lot for today," says Zenobia Pym. "The glue's got to dry."

- ✦ `prize` Zenobia Pym gives you {prize}. It's sticky

**Squib** `squib`
- "I do the skulls," says Squib. "That one's my best. It's got my own tooth in."
- "People ask if they work," says Squib. "I say, are you dead? And they say no. And I say, there you are."

**The Chart** `chart`
Squib's writing, with the tongue sticking out. The old gleaners' names for the signs:

Fire: Bolt, Peak, Wheel, Arch.
Air: Peak, Bolt, Star, Spindle.
Lightning: Fork, Well, Seal, Star.
Arcane: Arch, Knot, Fork, Eye.
Water: Well, Knot, Arch, Spindle.
Earth: Peak, Well, Fork, Wheel.
Ice: Eye, Spindle, Moon, Knot.
Dark: Moon, Seal, Well, Arch.

Under it are the signs: {key}.

- ▸ `kid-charms` Can I see the charms?

`kid-which`
"Which one's got the {sign} on it?" says Squib.

`kid-right`
"That's it!" says Squib.

`kid-wrong`
"That's not it," says Squib kindly. "Try again."

`kid-done`
"You got them all!" says Squib. "You can come and work here. You have to bring your own teeth."

- ↳ {sign} `signs-moon` Moon
- ↳ {sign} `signs-star` Star
- ↳ {sign} `signs-fork` Fork
- ↳ {sign} `signs-knot` Knot

## north

_the traders' lodging: two dwarves, two Varg, one stove, one pot. They're at the market by day_

- ✦ `nobody` Nobody in: they're all at the market. The window is open, and it's also nailed shut.

**Grimma** `grimma`
"It is a matter of the window," says Grimma. "They open it. We shut it. They open it. I have written down how many times." She has.

**Hrafna** `hrafna`
"They are good small people," says Hrafna. "But they cook like masons." She leans down to you, which takes a while. "The old one has knitted a sock for my brother's tail. We do not speak of it."

**Gunnulf** `gunnulf`
"I sleep in the bath," says Gunnulf. "The beds are for dwarves. The bath is also for dwarves." He considers. "My feet sleep in the kitchen."

`pot`
One big pot, over one small stove. On the wall there's a line down the middle of a shelf: SALT, ALE on one side; EEL, SEAL FAT on the other. Nobody has started. They're all looking at you.

"You're nobody's cousin," says Torvi Anvilson. "You do it. Two things. Then we all eat it, and nobody can say."

`pot-empty`
One big pot, over one small stove. It has been scrubbed on one side.

- ▸ `salt` Salt
- ▸ `ale` Ale
- ▸ `eel` Smoked eel
- ▸ `fat` Seal fat
- ▸ `walk-away` Back slowly away

`and-what`
In it goes. Four pairs of eyes. "And?" says Grimma.

`ale-eel`
It goes in, and it goes brown, and it goes quiet. They each take a spoon. Nobody says anything for such a long time that you look for the door.

"That," says Torvi Anvilson.

"Yes," says Gunnulf.

Grimma holds out her bowl again. Hrafna fills it. Somebody has shut the window halfway.

`ale-salt`
"That is a proper stew," says Grimma. "It's beer," says Hrafna. "It's hot beer." The Varg go and sit in the street.

`eel-salt`
It's very like the sea. It's so like the sea that Torvi Anvilson, who has never seen it, goes a funny colour and has to lie down.

`eel-fat`
"Like home!" cries Hrafna. The dwarves have gone. You didn't see them go. The window's open, and there's a small boot on the sill.

`ale-fat`
There's a blue flame, and then there's no pot lid. "Ah," says Gunnulf. It's in the ceiling.

`fat-salt`
It sets. Torvi Anvilson taps it with a spoon, then with a hammer. "I could sell that," he says.

- ✦ `pot-won` The Pot is agreed on. There'll be a bowl of it for you, any evening
- ✦ `pot-tomorrow` There's always tomorrow's supper

`pot-tried`
"Tomorrow," says Grimma. "The pot must rest. We must all rest."

`pot-good`
The pot is on. Ale and eel, and a great deal of it.

- ▸ `bowl` Have a bowl
- ✦ `ate` It tastes of four different places. (+{hp} HP)

`had-bowl`
"One bowl!" says Grimma. "I have written it down."

- ▸ `kid-pot` Help with the cooking!

## journal

- ✦ `j-crew` Hollowmere: Gabe Rudge's crew aren't dead. They're in the house with the black ribbon, bottom lane, and can't think how to come home.
- ✦ `j-return` Hollowmere: Gabe Rudge's crew are to come back from the dead at Dulcie Rudge's, next door to where they've been hiding.
- ✦ `j-book` Hollowmere: you've signed Brother Simmon's Book. Go into Corvanthe, come out again, and tell him.
- ✦ `j-back` Hollowmere: you came out of Corvanthe. Tell Brother Simmon, at the Chapel of the Watcher.
- ✦ `j-glove` Hollowmere: lay Jocelyn Reeve's glove on the Banner Bridge after dark, and fight the last pass.
- ✦ `j-tell` Hollowmere: tell Dame Philippa Sarn how the last pass went, at the Lit House.
- ✦ `j-note` A letter from Lettice Wick, of Hollowmere, for the Lamplighter in Gloamside.
- ✦ `j-cloth` The Lamplighter's cloth, for Lettice Wick at Mrs Tidy's in Hollowmere (she's up first thing in the morning, and again from three).
- ✦ `j-beds` Hollowmere: Lettice Wick has the bed by the wall by day, and Dunnock the carter by night. Get one to come early and the other to stay late.
- ✦ `j-met` Hollowmere: look in at Mrs Tidy's tomorrow.
