# Gilden: behind the doors

Who lives in Gilden's houses (`js/gilden_houses.js`), their stories, and the blind auction (`js/blind_auction.js`).

## home

_any house: coming in, and helping yourself_

- ✦ `asleep` Somebody is snoring upstairs, slowly, like money being counted.
- ✦ `nobody` Nobody in. In Gilden, people who are at home are losing money.
- ▸ `take` Take it
- ▸ `leave-it` Leave it
- ✦ `took` You pocket {what}. Nobody saw. Nobody ever does, in Gilden, until the end of the month.
- ▸ `bye` Good day to you

## caught

`caught`
"That," says {who}, "is on the inventory."

`caught-asleep`
A candle comes down the stairs with {who} behind it, in a nightcap, holding a receipt book. "Were you wanting to buy that?"

`caught-street`
You meet {who} coming in as you go out. Both of you look at what's in your hand. "Ah," says {who}. "A withdrawal."

- ▸ `sorry` Put it back and say you're sorry
- ▸ `pay` Pay for it, twice over ({price})
- ▸ `thessaly` Let Thessaly explain
- ▸ `keep` Keep it, and walk out

`sorry-said`
{who} ticks it off the list again, slowly, so that you can hear the pencil.

`paid`
"A hundred per cent," says {who}, looking at you with real warmth for the first time. "Do come again."

`thessaly-wins`
"Darling," says Thessaly, "we're from the insurers." By the time she has finished, {who} has thanked you both and is worried about the lock. You put it back. She keeps the pencil.

`thessaly-loses`
"Darling," says Thessaly, "we're from the insurers." {who} looks at her for some time. "You're a Vellacourt," says {who}. "Nobody would insure you to stand still." You put it back.

- ✦ `kept` You walk out with it. A window goes up behind you, and a clear, carrying voice begins to read out what you're wearing.

`barred`
{who} looks at you over a very long list with only one name on it. "We're closed. To you."

- ▸ `out` Leave

## fine

_the Watch in the street, once enough has gone missing_

**An officer of the Watch** `fine`
"Morning," says the officer. "Discrepancies." There are {n} of them, in a neat hand. "Now, prosecuting costs the city three crowns a time, and you're only worth {price}. So I'm authorised to be reasonable."

- ▸ `pay` Pay the {price}
- ▸ `deny` Say you know nothing about it

`paid`
The officer writes you a receipt. It says "Sundries".

`denied`
"Nor does anybody, sir, madam, wizard," says the officer, and writes it down. "It'll go on as a bad debt." It's odd how much that stings.

- ✦ `bad-debt` Gilden has you down as a bad debt. The three houses hear about it.

## knocking

_doors that stay shut_

`through-the-door`
- A voice behind the door: "We gave last week!"
- The letterbox opens. Two eyes look at you. "No wizards, no hawkers, no cousins." It shuts.
- "Is it about the drains?" says somebody. You wait. "Then we've nothing to say to each other."
- A small dog throws itself at the other side of the door, again and again. It sounds very happy in its work.
- A card in the window: BACK IN FIVE MINUTES. The ink has faded to brown.
- "If you're the bailiff, I'm out," calls a voice. "If you're anybody else, I'm out as well, but nicely."
- Somebody is practising the bassoon. They stop when you knock. They wait. You wait. They start again.
- A brass plate: APPOINTMENTS ONLY. Under it, a smaller one: NO APPOINTMENTS.
- "Leave it on the step!" You haven't got anything to leave on the step. You feel you've let somebody down.
- A child's voice: "Mother says she isn't in." A pause. "She says to say it louder."

_the great houses, the offices and the warehouses_

`ashcombe`
A footman opens the door, looks at your boots for a while, and closes it without a word. It opens again. "Tradesmen," he says, "round the back." It closes. There isn't a back.

`varenne`
"The house is at sea," says the porter. You point out that the house is behind him. "In spirit," he says, and shuts the door.

`quarrender`
A hatch opens. "Knocking is a penny," says a voice. You wait. "It's all right. We've put it on your account."

`vellacourt`
You knock. A long way off, in an empty hall, something falls over, and rolls, and stops.

`customs`
A clerk looks up from a very long queue with nobody in it. "Anything to declare?" You say no. "Then what are you doing here?" says the clerk, and puts up the shutter.

`charter`
"The Master's outside," says a boy with an armful of ledgers. "He says it's for the air. It's because of the accounts."

`shipping`
"Sailings are on the slate," says a voice. "If it isn't on the slate, it's sailed. If it's sailed, it's on the other slate."

`skyOffice`
"Don't open that!" shouts somebody. "It's just gone up!" You let go of the handle. Something bumps gently along the ceiling.

`cargo`
Locked, barred, chained, and sealed with the marks of three houses, none of whom trusts the other two with the key. A mouse goes in under the door.

## auction

`first`
A long, thin man in a violet coat is arranging a row of crates by some rule of his own. "Barnabas Gavell! Unclaimed Cargo! Sit anywhere that isn't Lot Two." He lowers his voice. "Ship comes in, nobody comes for it, ninety days, it's mine. I don't open 'em. Opening 'em spoils it. Four lots a sitting, sold as they stand, and you may give 'em a bit of a poke first."

`again`
"Ah! The wizard. Front row." Gavell pats a crate, and listens to it. "Four lots. None of 'em ticking."

- ▸ `bid` Take a seat
- ▸ `how` How does it work?
- ▸ `later` Another time

`rules`
"Every lot's a mystery with a lid on. You get four pokes a sitting: lift it, shake it, or sniff it, whichever you like on whichever you like. Then we bid, and when I've sold it I open it, and I'll buy back whatever's in there for what it's worth. Now." He nods at the front row. "Ashcombe's buyer knows metal. Varenne's knows anything that's been to sea. Quarrender's knows arithmetic. If one of them won't let go of a crate, ask yourself what they know. And if none of 'em wants it, ask yourself that as well."

- ✦ `tomorrow` Gavell only has four lots a day. Come back tomorrow.

`up`
"You're up {sum} on the sitting," says Gavell, sadly. "I do hate a customer who listens."

`down`
"You're {sum} down on the sitting," says Gavell. "Cheer up. Somebody has to be, and it's usually Quarrender's."

`level`
"Not a penny either way," says Gavell. "Remarkable. You've had a free hour in the warm."

- ✦ `best` Your best sitting yet: {sum} up.

`play-rules`
- Four crates come up, one after another. Nobody knows what's in them.
- You have four pokes for the whole sitting. Lift a crate, shake it or sniff it to learn about what's inside.
- Bid to go on, or Let it go. The last one bidding pays their price and gets what's inside, worth whatever it's worth.
- Ashcombe's buyer knows metal, Varenne's knows cargo from the sea, and Quarrender's only knows averages. Watch who won't let go.

## ghost

`fipps-first`
"You're a wizard," says Mrs Fipps, as if she'd been sent the wrong size. "Good. I've a gentleman upstairs back who hasn't paid his rent in thirty-one years, and I can't put him out, on account of he's got a lease. Ninety-nine years, it says. It doesn't say anything about him being dead." She folds her arms. "He keeps office hours. Nine to five. You can hear him sharpening pencils."

- ▸ `ill-talk-to-him` I'll talk to him
- ▸ `ill-move-him` I could move him on by force
- ▸ `not-my-line` It's not my line of work

`fipps-force`
"Ten shillings," says Mrs Fipps at once. "And I shan't ask how. He's at the desk from nine."

`fipps-waiting`
"Still up there. Still sharpening." Mrs Fipps looks at the ceiling. "Nine to five. You could set a clock by him, if he'd let go of the clock."

`fipps-unmade`
"Well, that's the back room let, then," says Mrs Fipps. She has the duster in her hand, but she isn't dusting. "It's very quiet, isn't it? I hadn't thought it'd be this quiet."

`fipps-after`
"He's left it to you. The lease. All sixty-eight years of what's left." Mrs Fipps reads it again, in case it says something else. "It's legal, too, drat him. Well, wipe your feet, then. It's your floor."

`tallow-first`
A thin gentleman in an old-fashioned collar is writing at the desk. You can see the inkwell through him. "Ambrose Tallow. Shipping, sundries, no credit." He doesn't look up. "I can't stop. I'm closing the books. I've been closing them since the night I fell down the stairs, and they will not close. There's an item outstanding."

- ▸ `what-item` What's the item?
- ▸ `unmake` Unmake him
- ▸ `leave-him` Leave him to it

`tallow-item`
He turns the ledger round. It is all ruled off, thirty-one years ago, in red. Under the line there is one entry. "M. Thrush, of the Fish Market. One eel pie, 3d. Owing." "I went out without my purse," says Mr Tallow. "I said I'd be straight back." He looks at the stairs. "Would you? I can't seem to get past the landing."

- ▸ `ill-pay-it` I'll see it's paid
- ✦ `go-to-mag` Mr Tallow owes threepence for an eel pie. Mag Thrush sells fish in the Fish Market, down by the docks.

`tallow-waiting`
"Is it paid?" says Mr Tallow. He has the red ink ready. "I should like a receipt."

- ▸ `heres-the-receipt` Here's your receipt

`tallow-receipt`
Mr Tallow reads it. He reads it for much longer than three words ought to take. "Paid. She waited." He takes off his spectacles and polishes them, though there's nothing on them, and nothing of them. "She was wearing a blue apron," he says. "I hadn't gone home for my purse, you know. I had my purse. I'd gone home for the ring."

He rules a line under the last item, very straight, and blots it, and closes the book. When you look up from the book there is only the chair.

- ✦ `lease-yours` The lease is on the desk, signed over to you: a room of your own in Gilden, rent free. (The bed is yours whenever you want it.)

`mag-pie`
Mag Thrush looks at the three pennies in your hand and puts down her knife. "Tallow," she says. "That's the pie. That's the pie." She sits down on a herring barrel. "That wasn't me, love, that was Mam. She talked about that pie till the day she died. He'd come by every noon for a year, and he'd gone red as a lobster and said he'd be straight back. She never was owed thruppence. She was owed a question."

She takes the pennies, and writes on a bit of fish paper, slowly, and folds it.

- ▸ `ill-take-it-to-him` I'll take it to him
- ✦ `have-receipt` You have Mr Tallow's receipt. He's in from nine till five.

`unmade`
It isn't difficult. He's only thirty-one years of habit, held together with ink. "Oh," says Mr Tallow, coming apart at the cuffs, "but I hadn't fin—"

The pencil rolls off the desk. Mrs Fipps comes up with ten shillings and looks round the door, and for once has nothing to say.

- ✦ `unmake-fails` The weave slips. Mr Tallow brushes a spark off his ledger. "Please," he says. "I'm working."
- ✦ `cant-unmake` You haven't learnt to dispel anything yet.

## wardrobe

`bell-first`
"How kind of you to call," says Mrs Bellweather, who has pearls, a lace cap and the straightest back in Gilden. "I receive so few people since the Colonel passed over. You'll take tea." There is a neat line of wet sand across the carpet, from the wardrobe to the rug. She moves her chair until she is sitting on it.

- ▸ `the-sand` There's sand on your carpet
- ▸ `lovely-tea` Lovely tea

`bell-sand`
"Is there?" says Mrs Bellweather. She doesn't look. "The Colonel was very fond of the seaside."

`bell-again`
"More tea?" says Mrs Bellweather. The wardrobe says "Ow". "The wood," she says, "is settling."

`bell-knows`
"You've been in my wardrobe," says Mrs Bellweather. She doesn't put down the teapot, and you notice now how heavy it is. "Salt, dear. It's only salt. There's a duty on it of tuppence a pound, which is what it costs to keep a customs man in boots, and there are people on the Ropewalk who eat their fish without. My mother ran it before me. The Colonel thought I took in sewing." She pours. "What a very awkward position you find yourself in. Sugar?"

- ▸ `say-nothing` I haven't seen a thing
- ▸ `a-cut` My silence costs ten shillings
- ▸ `tell-hask` The Harbourmaster will want to know
- ▸ `think-about-it` I'll think about it

`bell-kind`
She looks at you for a moment as if you were a sum that had come out differently. "Well," she says. "The Colonel would have liked you. Do use the wardrobe whenever it's raining. And tell Jago you're to have the family price."

`bell-cut`
"How modern," says Mrs Bellweather, and counts it out of the sugar bowl. "You'll go far, dear. I should start now."

`bell-after`
"Mind the third stair," says Mrs Bellweather. "It's a trifle damp down there this evening."

`bell-shop-worry`
"To Captain Hask? Yes, I expect you must," says Mrs Bellweather, and she finishes her tea first.

- ✦ `mended` Mrs Bellweather's wardrobe is open to you, and so is Jago Tench's back shelf.
- ✦ `go-to-hask` Captain Hask, the Harbourmaster, is on the Long Quay.
- ✦ `cut-taken` +10 shillings. She counted them out as if she were counting you.

`into-wardrobe`
Coats. More coats. A bathing costume. Then a smell of salt and tar, and no back to the wardrobe at all, only a stair going down into the dark with a rope for a rail.

- ▸ `go-down` Go down
- ▸ `shut-it` Shut the door again

`through`
You come up, a good while later and a good way south, in a cupboard full of rope.

`tench-first`
A big, soft-spoken man looks up from splicing. He looks at you, and then at the cupboard you've just come out of. "Shop's round the front," says Jago Tench, carefully.

`tench-front`
"Rope, tar, lanterns, twine," says Jago Tench. "Mostly rope." He is standing in front of a cupboard. He goes on standing in front of it.

- ▸ `whats-in-the-cupboard` What's in the cupboard?
- ▸ `just-looking` Just looking

`tench-cupboard`
"Rope," says Jago Tench.

`tench-family`
"Mrs B says family price," says Jago Tench, and takes a loose board off the back shelf. "Never been near a licensed dealer, these. Never been near anybody."

- ▸ `buy-potion` A healing potion ({price})
- ▸ `buy-remedy` A lesser remedy ({price})
- ▸ `home-again` Back through the cupboard
- ▸ `nothing-today` Nothing today
- ✦ `sold` He wraps it in a chart of somewhere you're not supposed to know about.
- ✦ `sold-out` "That's the shelf bare. Tide's in again tomorrow."

`hask-told`
Captain Hask listens to all of it. "Honoria Bellweather," she says. "I've had tea there. I've complimented her on the carpet." She writes a chit, hard enough to go through the paper. "A crown, for information. I'll send some people round." She doesn't look as pleased as she might. "My gran used to bring us salt," she says. "I never asked where from."

`about-the-salt`
"Something on your mind?" says Captain Hask. She looks down. "You've wet sand on your boots, and it isn't from my side of the wall."

- ▸ `tell-salt` Tell her about Mrs Bellweather's wardrobe
- ▸ `never-mind-salt` Something else
- ✦ `told-done` +1 crown. By evening there is a board over Mrs Bellweather's door, and fish on the Ropewalk is a penny dearer. House Varenne is obliged to you.

- ✦ `nailed-up` Dust sheets, and a teapot. They've nailed up the wardrobe.

## parrot

`nance-first`
"You've come about the captain?" The housekeeper has a black armband and flour on her hands. "He's dead a week, and there's a will somewhere in this house, and none of us can find it. If it isn't found by quarter-day it all goes to his partner, by the old agreement. And the only soul he told was that." On its perch, a grey parrot looks at you as if you owed it something.

`perrin-word`
"Thirty years I kept house for him," says Nance Perrin. "He never said thank you, not once. Said it to the bird, though. I used to hear him through the wall."

`kit-word`
"I sailed with him till I was twenty, and then I told him I was seasick," says Kit Sprake. "Every day for eight years. He didn't speak to me after. He used to send me ginger, though. No letter. Just ginger, in a tin." He looks at the bird. "It said something about me just now. I'd rather not repeat it."

`love-word`
"A sad business," says Mr Lovelock, brushing a crumb from his waistcoat. "Dear old Sprake. We were like brothers. I visit the bird every day, you know. Somebody must. It has some very hard things to say about the boy, poor creature. Straight from the captain's own lips."

- ▸ `i-know-who` I think I know what's going on here
- ▸ `ill-ask-the-bird` I'll ask the bird

`bird`
The parrot puts its head on one side. "Sprake's the name," it says, in a voice like a gate. "What d'ye want?"

- ▸ `say-will` "Will"
- ▸ `say-kit` "Kit"
- ▸ `say-nance` "Nance"
- ▸ `say-lovelock` "Lovelock"
- ▸ `say-biscuit` "Biscuit"
- ▸ `enough` Leave it in peace

`bird-will`
"Safe as houses!" says the parrot. "Light on the mole! Light on the mole! Mind yer fingers." It laughs, coughs, and spits, all in somebody else's voice.

`bird-kit`
"Not a penny to the boy!" says the parrot promptly. Then it looks at its feeding dish, and then at you, and then at its feeding dish.

`bird-nance`
"Best woman in Gilden," the parrot mutters, very low, like a man talking to himself. "Never told her. Daft old fool."

`bird-lovelock`
"Again, Polly!" says the parrot, in quite a different voice: smooth, and a little out of breath. "Not a penny to the boy. There's a good bird. Again."

`bird-biscuit`
The parrot goes rigid with hope. "NOT A PENNY TO THE BOY!" it says. "Not a penny to the boy not a penny to the boy not a penny to the boy." It holds out a foot.

- ✦ `clue` That wasn't the captain's voice.

`accuse`
Three people look at you. The parrot looks at its dish. "Go on, then," says the housekeeper. "Who's been at the bird?"

- ▸ `accuse-nance` Nance Perrin
- ▸ `accuse-kit` Kit Sprake
- ▸ `accuse-lovelock` Mr Lovelock
- ▸ `not-sure` I'm not sure yet

`wrong`
There is a dreadful silence. "I see," says {who}, and goes a dull red, and then goes, and the front door shuts. "Well," says Mr Lovelock, brushing off another crumb, "how very sharp of you."

"Again, Polly!" says the parrot. "Not a penny to the boy!" It says it in Mr Lovelock's voice. It says it several times. Nobody moves.

"Ah," says Mr Lovelock. And he goes, and rather faster.

`right`
"I hardly think—" says Mr Lovelock.

"Again, Polly!" says the parrot, in Mr Lovelock's voice. "Not a penny to the boy! There's a good bird!"

Everybody looks at Mr Lovelock's waistcoat, which is covered in ginger biscuit. He leaves by the shortest way, which is through the pantry.

- ✦ `now-the-will` So where's the will? "Light on the mole…"

`painting`
The Harbour Light, in oils, by somebody with more feeling than skill. The frame sticks out from the wall further than it should.

- ▸ `look-behind` Look behind it
- ▸ `leave-the-picture` Leave it

`painting-early`
You get a finger behind the frame. "I'd leave that, if I were you," says Mr Lovelock pleasantly, at your elbow. "Till things are settled." He's standing very close, and smells of ginger.

`will`
There's a hole in the plaster, and a paper in the hole. The house to Nance Perrin, who has earned it, and thank you, there, I've said it. The ship to my nephew Christopher, to sell, and never set foot on the damned thing. The bird to whoever had the patience to listen to it.

Nobody says anything for a bit. "He wrote it down," says Nance. "He could have just said."

- ✦ `will-done` +1 crown, from the captain's estate. The parrot has decided to stay with Nance, who has better biscuits.

`nance-after`
"I let the front room to Kit," says Nance Perrin. "He's a good lad. He's going to open a shop that doesn't move." The parrot says "Best woman in Gilden", and she tells it to hush, and gives it a biscuit.

`kit-after`
"I sold the ship," says Kit Sprake. "I went aboard to sign for it. Tied up, flat calm." He goes slightly green. "Never again."

`bird-after`
"Thank you, Nance," says the parrot, in a voice like a gate. It has been practising.

## painter

`first`
"Don't move," says the woman at the easel. She has paint on both elbows and a brush in her hair. "No. You moved. Never mind, the nose is settled." She sticks out a hand, looks at it, and wipes it on her apron. "Ottoline Daube. Portraits. Eight shillings a head, and I don't do hands."

`again`
"The light's good," says Ottoline Daube, meaning sit down.

- ▸ `sit` Have your portrait painted ({price})
- ▸ `sit-free` Have your picture painted
- ▸ `those-three` Who are those three?
- ▸ `no-thanks` Not today

`three`
"Ashcombe, Varenne, Quarrender," says Ottoline, pointing. "Ashcombe sat first. Then Varenne came, and wanted to be an inch taller than Ashcombe. Then Quarrender sent a woman with a ruler." She sighs. "Then Ashcombe came back. I shall be needing a ladder."

`how`
"Now. How do you want to look?" She squints. "You can have the truth, but it's the same price."

- ▸ `heroic` Heroic, in a storm
- ▸ `wise` Wise, among books
- ▸ `rich` Rich
- ▸ `honest` As I am

`sitting`
Two hours is a long time to have a nose. She hums. At one point she says "Oh dear", and won't say why.

`done-heroic`
"There," says Ottoline. The lightning is very good. You look as if you had arranged it yourself.

`done-wise`
"There," says Ottoline. There are a great many books. You look as if you had read them, and were being nice about it.

`done-rich`
"There," says Ottoline. "It's real gold leaf. Well, it's real leaf." You look like somebody who owns a bridge.

`done-honest`
She turns it round, and says nothing, and watches you look at it. It's you. You hadn't known your face did that. "People don't often ask," she says.

- ▸ `step-back` Step back
- ✦ `hung` Your portrait is up on Ottoline Daube's wall, for all Gilden to see.

`seen`
It's you. Somebody has already stood close enough to leave a nose-print on the varnish.

`kept`
"People keep asking who it is," says Ottoline, nodding at your picture. "I say it's a friend. Puts sixpence on the price."

## tansy

`first`
You open the door and a chair goes past at head height. "Shut it, shut it, there's a draught!" A gnome is standing on the table, or she would be, if the table were on the floor. "Tansy Whirligig! How do you do! Would you hold this rope?"

You hold the rope. The dresser stops trying to leave.

- ▸ `whats-happening` What's happening?
- ▸ `lovely-home` I'll come back later

`explains`
"Galestone!" says Tansy. "I only wanted to lift the kettle. You put a chip of it under a thing and it goes up, and I thought, one under the kettle, and one under the other end so it's level, and then I dropped the bag." She points down. "They've gone under the floor. The landlord says the house has started leaning on its nails. If it goes, it goes. I've always wanted to see the sea from the top." She looks at the ropes, and at you. "I suppose it ought to be stopped."

- ▸ `settle-it` I can unmake it (Dispel)
- ▸ `let-go` Or we could let go of the ropes
- ▸ `let-me-think` Let me think

`settled`
The unweaving goes down through the boards like cold water. One by one the chairs remember what they weigh. Something under the floor goes tick, and stops.

"Oh," says Tansy, standing on her table, on the floor. "Well, that's much better. That's very sensible." She looks at the kettle. "Thank you," she says, and gives you ten shillings from a jar marked UP.

- ✦ `settle-fails` The weave slips. A footstool goes by, faster.
- ✦ `cant-settle` You haven't learnt to dispel anything yet.

`goes-up`
"Really?" says Tansy. She unties the last rope as if it were a present.

Nothing happens. Then all the nails let go at once, with a noise like applause, and the window fills with sky.

- ▸ `look-out` Look out of the window
- ▸ `come-down` Come down

`up-there`
From up here Gilden is a handful of coins that somebody has dropped by the water. You can see the Harbour Light, and past it the Narrows, and past that, a long way off and very flat, somewhere else. A gull lands on the sill, looks in, and thinks better of it.

"It's so big," says Tansy. She doesn't say anything else for ten minutes, which you later learn is a record.

`comes-down`
Galestone gets tired, it turns out. The house comes down as gently as a hen, two feet to the left of where it started. There is a knock. "Miss Whirligig," says the landlord's voice, "have you moved the house?"

"No!" says Tansy, and puts something small and very light into your hand.

- ✦ `up-done` +3 Air spill: the chips that were left. The house at the end of the row now has a slight lean, and the best view in Gilden.

`after-down`
"It's very convenient, everything staying where you put it," says Tansy Whirligig. She has drawn a chalk ring on the ceiling, at about chair height. "I'm not going to do anything. I'm just looking at it."

`after-up`
"The landlord's put the rent up," says Tansy Whirligig, "for the view!" A teacup goes by. "I kept one chip. Just the one. For the kettle."

`kid`
"It's a flying house!" says Tansy Whirligig. "Nearly! Shall we let go of the ropes?"

- ▸ `kid-yes` Yes! Let go!
- ▸ `kid-no` Not yet

## penny

`first`
Three people are asleep at three desks. The oldest one wakes, says "four and six", and looks at you with red eyes. "Quibley and Penn, accountants. I'd get up, but I've lost the use of it. We're a penny out." He turns over a page with great care. "We've been a penny out since Tuesday. We can't close the quarter. We can't go home. Miss Penn has started seeing it."

`penn`
"It's behind you," whispers Miss Penn. "It's always behind you."

`boy`
"I've been here eleven days," says the junior. "Not on this. In the job."

`again`
"Still a penny out," says Mr Quibley. "We've counted the chairs."

- ▸ `slip` Quietly leave a penny on the desk
- ▸ `found-it` I've found your penny
- ▸ `whats-out` What have you checked?
- ▸ `good-luck` Good luck

`checked`
"Everything that comes in, everything that goes out. Every supplier. Every wage." He counts them off on his fingers. "Quibley, Penn, the boy. That's everybody who's paid here. That's everybody who's ever been paid here."

`over`
There is a silence, and then a scream. "We're a penny OVER!" Mr Quibley has gone the colour of his ledger. "It was one out and now it's one in! There are two of them!" Miss Penn puts her head down on the desk, quite slowly.

- ▸ `take-it-back` Take your penny back

`took-back`
You take it back when nobody's looking. "It's gone," says Miss Penn. "It's gone back behind him."

`cat-saucer`
A ginger cat, fat and sleek, next to a saucer. In the saucer there's a penny. On the wall above, in a round, junior hand, is a notice: Tibbles. Mice, 1d. the quarter. Payable in advance.

- ✦ `the-cat` The cat's on the staff. You wonder if anybody has told the ledger.

`the-answer`
"The cat," says Mr Quibley.

"I gave him his wages on Tuesday," says the junior. "Out of the box. Was I meant to write it down?"

Nobody speaks. Mr Quibley picks up his pen, and in the finest hand you have ever seen he writes: T. Tibbles, Esq. Mice. 1d. He draws a double line under it. Miss Penn begins to cry. The junior gets his hat.

- ✦ `penny-done` +5 shillings, properly receipted. The cat has been made a partner.

`after`
"Quibley, Penn and Tibbles," says Mr Quibley. "He's very sound on mice."

## lodging

`first`
"A map, is it?" says the old man in the corner, though you haven't said a word. "Noll Tregear. I sailed with Black Anne. This here's the very last one, and I'd not sell it to just anybody." There are quite a lot of them behind him, drying on a string.

- ▸ `buy-map` Buy a treasure map ({price})
- ▸ `have-map` Have a treasure map
- ▸ `is-it-real` Is it real?
- ▸ `no-map` No, thank you

`real`
"Real?" says Noll Tregear. "It's paper, isn't it? It's got an X?" He leans in. "I'll tell you something for nothing. Everybody asks me if it's real. In forty years there's nobody asked me if it's good."

`the-map`
It shows Gilden, more or less, with a sea-serpent in the Exchange. Along the bottom, in brown ink:

"Not where the iron never sailed. Not where the city drinks. Go where the Old Man turns his back, and lift the stone he doesn't see."

- ✦ `go-dig` A treasure map! There are loose stones about the city, if you look for them.

`map-again`
"Found it yet?" says Noll Tregear. "'Course you haven't, you'd be smiling. Where the Old Man turns his back. Down the docks way, that'd be, if I were to say."

`after`
"Well?" says Noll Tregear. "Was it good?" He sees your face, and nods, and goes back to drying maps.

`annis`
"I cook," says Big Annis. "They eat it. We don't discuss it." She looks at the maps on the string. "Three hundred and forty of those he's sold. I've never had one back. You'd think I would."

`slab-anchor`
The stone comes up. Underneath, in chalk: NOT HERE EITHER. — A Friend. Under that, in a different hand: Nor here. I looked twice.

`slab-well`
The stone comes up. There's a very surprised frog.

`slab-right`
Behind the Old Man of the Narrows, where the whole harbour can't see you, the stone lifts as if it had been lifted often. There's a tin box, and in it a book, and a great many odd things: a brass button, a doll's shoe, a silver thimble, somebody's tooth.

The book is full of names. The first is forty years old. Black Anne. Took: the pearls. Left: this box. Take something, leave something, and don't tell Noll we know it's him.

- ▸ `take-potion` Take the little blue bottle, and leave a penny
- ▸ `take-coin` Take the old gold coin, and leave a potion
- ▸ `leave-something` Take nothing, and leave a shilling
- ✦ `signed` You sign your name under all the others, and put the stone back.

`kid-slab`
You lift the stone, and there's a tin box! Inside is a book full of names, a brass button, and something with your name on it.

## smithy

_Lambert Ferrow, by the Ore Gate: he mends broken armour_

`first`
"Armour, is it?" says a long, sad man, and walks all the way round you. "Lambert Ferrow. I do bravos, mostly. An Ashcombe man comes in with a dent, and a Varenne man comes in with a dent, and I put the two together." He fits one fist into the other. "I never say anything. I just charge them both."

`again`
- "Same price as anywhere," says Lambert Ferrow. "I know. In Gilden. The Guild's had me in twice about it."
- "A dwarf looked at my work once," he says. "He said, 'Hm.'" He gets on with it for a while. "I've thought about that a good deal."
- "They tell me what I ought to do is let it break again a bit sooner." He turns a rivet over. "It's a good city for advice."

## academy

`first`
"Shoulders," says a crisp voice. Two children with books on their heads turn and curtsey, and your purse is in the taller one's hand. "Return it, Dot," says Miss Pinchbeck. "One doesn't take from callers. It isn't polite, and they notice." She gives you a wintry smile. "Miss Pinchbeck's Academy for Young Persons. Deportment, conversation, and the removal of things."

`again`
"You're slouching," says Miss Pinchbeck, without turning round.

- ▸ `teach-me` Teach me ({price})
- ▸ `the-watch` Does the Watch know about this?
- ▸ `excuse-me` I'll see myself out

`watch`
"The Captain of the Watch," says Miss Pinchbeck, "was a pupil. Competent. Heavy on his feet."

`lesson`
She puts on a coat with a silver bell on every button, and hangs a purse at the back of it. "Take it. Three times, without ringing. I'll tell you one thing and I'll tell you once. When I look at you, my mind's on something else. When I look at something else, my mind's on you."

`tell-you`
({n} of 3) Miss Pinchbeck is looking straight at you. She doesn't blink.

`tell-window`
({n} of 3) Miss Pinchbeck has gone to the window. "What a lot of weather," she says.

`tell-pot`
({n} of 3) Miss Pinchbeck is giving the teapot her whole attention.

`tell-child`
({n} of 3) "Dot, elbows," says Miss Pinchbeck, with her back to you.

- ▸ `begin` Go for the purse
- ▸ `now` Now
- ▸ `wait` Wait

`waited`
You wait. A clock ticks. She moves.

`rang`
Every bell in the room rings, and one in the hall. "No," says Miss Pinchbeck. "You did what everybody does. You went when I wasn't looking." She holds out a hand for the purse. "The first lesson pays for the second. Try again."

- ▸ `try-again` Try again
- ▸ `enough-bells` That's enough bells

`too-slow`
"I've had time to go out, my dear," says Miss Pinchbeck, "and come back, and be robbed by somebody else. Try again."

`passed`
The purse is in your hand and there isn't a sound. Miss Pinchbeck feels behind her, and for a moment she's almost human. "Oh, well done," she says. "Shoulders."

- ✦ `light` You're light-fingered now: you're much less likely to be caught helping yourself, in any town.

`after`
"You'll find it's chiefly a matter of posture," says Miss Pinchbeck.

- ✦ `after-toast` Dot curtseys. You check your purse. Tib curtseys. You check it again.

`pupil`
{who} curtseys beautifully. You count your buttons.

## spyglass

`first`
"Ten and four minutes, a wizard," says Mistress Pry, writing it down. She has a brass spyglass on the sill and a stack of notebooks as high as the table. "Don't mind me. Some people knit. I like to know who goes in where, and when they come out, and what they were carrying."

`again`
"You again," says Mistress Pry, and writes it down.

- ▸ `anything-odd` Seen anything odd?
- ▸ `whats-about-me` What have you got about me?

`about-me`
She licks a finger and turns back. "'Wizard, new. Boots want mending. Talks to everybody. Goes into houses.'" She looks up. "I put a question mark."

`none`
"Not a thing," says Mistress Pry, bitterly. "You've been everywhere. You've used the street up."

`gossip-auction`
"Gavell's. Counting-house Row. Four crates go in every day, and people come out either laughing or not. I've not seen him once look in a box."

`gossip-ghost`
"Mrs Fipps, Counting-house Row, lets rooms. There's a light in the back one from nine to five, and nobody's gone up those stairs in years."

`gossip-wardrobe`
"Mrs Bellweather, on the top street. A widow, a very respectable woman. Goes in at her door dry and comes out of a rope shop on the docks. I've written it down three times, and I still don't care for it."

`gossip-parrot`
"Captain Sprake's, by the docks. Dead a week. There's a man goes in every day with a bag of biscuits, and comes out with a bag of nothing. For a parrot."

`gossip-tansy`
"The gnome, out by the Skyport. Her chimney was level with Number Nine's last month. I've a line on the glass. It isn't level now."

`gossip-penny`
"Quibley and Penn. Their lamps have been lit since Tuesday. Nobody's gone home. Nobody's gone anywhere, but the cat."

`gossip-lodging`
"The seamen's lodging, west end of the Ropewalk. They go in with a shilling and come out with a map, and then they walk about looking at the ground."

`gossip-academy`
"Miss Pinchbeck's young persons, top street. Lovely manners. I had two spyglasses, before they came to tea."

## street

_Gilden's other open doors: who's in_

`n0`
- "I'm in cheese," says the man, with quiet pride. "Wholesale."
- "My wife's in cheese as well. It's how we met. There was a fire at the cheese."

`n1`
- "Come in, mind the scales. Everything's for sale but the baby," says the woman. She thinks. "Make me an offer."
- "He's teething. I've knocked off tuppence."

`n2`
- "I write letters for the house of Ashcombe to the house of Varenne," says the clerk. "And my cousin next door writes them back. We've saved a fortune in stamps."
- "It's a rude one today. I've had to look some of it up."

`n3`
- "Thirty years I've rung the bell at the Exchange," says the old man. "I'll say this for being deaf. It's quiet."
- "PARDON?" says the old man.

`n4`
- "I'm not a spy," says the woman at once. "Who said I was? Which house sent you?"
- "I'm still not a spy. If you hear otherwise, do let me know who from."

`n5`
- "My son's a wizard, up at Wrenford," says the woman. "Second year. He's written to say he needs money for a new cauldron. How many cauldrons do you people go through?"
- "He's written again. It's melted."

`n6`
- "I bought a share in a ship," says the man. "The third plank from the front. I go down and look at it on Sundays."
- "It's come home! My plank's been to Halemouth. It looks tanned."

`n7`
- "We're having a quiet evening in," says the woman, over the noise of somebody falling down some stairs with a tray.
- "That's my husband. He's a juggler. He's between balls."

`n8`
- "I sort coins," says the old woman. "Heads this side, tails that side. Then somebody spends them, and I have to start again."
- "One landed on its edge last year. I had to lie down."

`n9`
- "I was robbed last night!" says the man. "They left a receipt." He's framed it.
- "I've had the bill, as well. For the lock they broke. It was their lock."

`n10`
- "You'll want the other Mistress Lark," says the woman. "I'm the one who isn't wanted for anything."
- "She was here, just now. You've just missed me. Her."

`n11`
- "I've got a system," says the man, among a great many bits of paper. "I buy when it's low and I sell when it's high." He looks at the walls, which are bare. "I had it upside down."
- "I've turned the chart the other way up. We'll be rich by Friday. I've got the chair back already."

`n12`
- "I make the little weights that go in the scales," says the woman. "One of them's a tiny bit heavy. I'm not saying whose."
- "I'm still not saying. But if you're buying from Quarrender's, bring your own thumb."

`n13`
- "Shh!" says the man. "It's nearly done." There's a card house on the table, eleven storeys high. "I'm only in it for the rent."
- There's a card house on the table, two storeys high. "Somebody," says the man, "sneezed."

`n14`
- "I'm the one who paints the prices on things," says the woman. "I did 'a crown' this morning. I've never held a crown. It's a lovely word to paint."
- "I did a 'sold' today. That's always a good day, a 'sold'."

`n15`
- "You haven't seen a pig?" says the man. He looks along the street, both ways, and lowers his voice. "If you do see a pig, she's a loan."
- "She came back. She's been repaid with interest." There are nine of them, now.

## journal

- ✦ `j-pie` Gilden: Mr Tallow owes threepence for an eel pie; Mag Thrush, in the Fish Market.
- ✦ `j-receipt` Gilden: take Mag's receipt to Mr Tallow, at Mrs Fipps's on Counting-house Row, between nine and five.
- ✦ `j-salt` Gilden: there's a stair in Mrs Bellweather's wardrobe. Talk to her about it, or to Captain Hask.
- ✦ `j-parrot` Gilden: somebody has been teaching Captain Sprake's parrot what to say. Who?
- ✦ `j-will` Gilden: Captain Sprake's will is somewhere in his house. "Light on the mole."
- ✦ `j-penny` Gilden: Quibley and Penn are a penny out.
- ✦ `j-map` Gilden: "Go where the Old Man turns his back, and lift the stone he doesn't see."
- ✦ `j-tansy` Gilden: Tansy Whirligig's house wants to leave the ground.
