# The Gilded Daughter (Thessaly’s quest)

The fall and rise of House Vellacourt. Used by `js/explore_thessaly.js`; how to read and edit this file: [README.md](README.md).

## PAPERS

`quarrender`
the insurance policy: the fleet, insured three weeks before the night of the ships for twice its worth

`ashcombe`
the clerk's report on that policy, with a note in the margin: 'sent on to Varenne, as agreed'

`varenne`
a receipt in a Varg hand: two payments for one night's work off Gull Head, the larger from Gaspard Varenne, the smaller from a name that's been blotted out

## allyChoices

_her own choices, when you talk to her in your party_

- ▸ `your-house` 📜 Your house

**Thessaly** `my-house-is-a-ledger`
"My house is a ledger with a page cut out. One day I'll read the page." She looks at her hands. "When I can make a clerk forget his own name, wizard, we'll talk about the Guildhall. Not before."

- ▸ `the-guildhall` 📜 The Guildhall
- ▸ `lay-out-the-papers` 📜 Lay out the papers
- ▸ `lay-out-the-papers-in` 📜 Lay out the papers (in Gilden, after dark)
- ▸ `break-into-s-counting-room` 🌙 Break into {short}'s counting-room
- ▸ `what-we-still-need` 📒 What we still need
- ▸ `the-seal` 🔍 The seal

**Thessaly** `papers-are-only-paper-a`
"Papers are only paper. A house is a charter, and a charter is dead without its seal, and the seal went down with the Daughter." A pause. "Somebody has it. Somebody always has it. Whoever it is, I'll want more than a lullaby for them. A song can be seen through. I need one that can't."

- ▸ `take-the-papers-to-the` 🏛 Take the papers to the Exchange
- ▸ `take-the-papers-to-the-2` 🏛 Take the papers to the Exchange (in Gilden)

## need

_what's left, in her words_

`the-uncut-golden-ledger-in`
The uncut Golden Ledger, in the Guildhall. Its Keeper sits at the door on Exchange Square. I'll sing to him.

`s-paper-ask-or-we`
{short}'s paper. Ask {either}, or we go in at two in the morning.

- ↳ {either} `to-see-their-counting-room` to see their counting-room: they trust you
- ↳ {either} `nicely-once-they-trust-you` nicely, once they trust you

`mag-thrush-at-the-fish`
Mag Thrush, at the Fish Market. She remembers which crews came home.

`the-sea-witch-vigdis-tidegrim`
The sea-witch. Vigdis Tidegrim, on Varenne's drive.

`nothing-find-me-somewhere-quiet`
Nothing. Find me somewhere quiet in Gilden, after dark, and we'll read them.

`the-seal-the-boy-sleeps`
The seal. The boy sleeps by the Salt Purse. If he sees me, he'll vanish, so I won't let him.

`to-get-the-seal-home`
To get the seal home past every bravo on the Long Quay.

`pollock-has-the-charter-copied`
Pollock has the charter copied. Collect it at the Caravanserai.

`pollocks-copy-of-the-charter`
Pollock's copy of the charter: a week, he said.

`a-fair-copy-of-our`
A fair copy of our charter from Pollock at the Caravanserai. A crown, and a week.

`two-of-the-great-houses`
Two of the great houses who'll hear you out on the Exchange floor. Trusted, wizard: ride their charters.

`nothing-the-exchange-at-noon`
Nothing. The Exchange, at noon.

`nothing-for-now`
Nothing, for now.

## openAct1

_Act I_

**Thessaly** `thessaly-stops-in-the-street`
Thessaly stops in the street. "Seven years, wizard. Seven years of hearing who bought what, and not once who sank what." She draws a breath. "The Golden Ledger records every house's every ship. Ours has a chapter cut out with a razor. The uncut copy is in the Guildhall's archive, and its Keeper shows it to nobody."

A thin smile. "I can make a clerk forget his own name now. Shall we go and read?"

- ▸ `lets-find-out-who-sank` 📜 Let's find out who sank your ships
- ✦ `thessalys-quest-find-out-which` Thessaly's quest: find out which house sank the Vellacourt ships.
- ▸ `not-yet` Not yet

## clerkTalk

**Absalom Fenn** `absalom-fenn-keeper-of-the`
Absalom Fenn, Keeper of the Golden Ledger

**Absalom Fenn, Keeper of the Golden Ledger** `a-thin-old-man-on`
A thin old man on a stool at the Guildhall door, a key on a chain round his neck. "The archive is closed to the public, the private, and the curious. Good day."

- ▸ `thessaly-sirens-song` 🎵 Thessaly: Siren's Song

**The Guildhall Archive** `the-guildhall-archive`
The Guildhall Archive

**The Guildhall Archive** `thessaly-sits-on-the-step`
Thessaly sits on the step beside him and hums, low, like a mother over a cradle. Fenn's eyes go soft. "Lovely," he says, and then he says nothing at all, and she lifts the key from his neck.

The uncut Golden Ledger is chained to a lectern in the dark. Her fingers find the chapter at once: House Vellacourt, the year of the ships. One line has been underlined twice by someone, long ago: "the fleet insured beyond its worth".

Thessaly reads it, and closes the book, and puts the key back round the sleeping man's neck. "The houses will each have a paper on this," she says, quite calmly. "Quarrender wrote the policy. Ashcombe kept the clerks. Varenne kept the sea-witch." She changes the subject. "Is it me, or is the Exchange clock fast?"

- ▸ `go-on` Go on
- ▸ `youd-need-thessaly-to-sing` You'd need Thessaly to sing him to sleep
- ▸ `leave-him-be` Leave him be

**Absalom Fenn, Keeper of the Golden Ledger** `a-thin-old-man-on-2`
A thin old man on a stool at the Guildhall door, a key on a chain round his neck. "The Golden Ledger? Uncut? To nobody. Not to the houses, not to the Master of the Charterhouse, and not to you." He folds his arms over the key.

## headTalk

_a house's head: by the door, if they trust you_

- ▸ `ask-to-see-the-counting` 🚪 Ask to see the counting-room on house business

`they-show-you-up-as`
They show you up as a friend of the house. The counting-room is all brass rails and green lamps, a dozen clerks scratching away. While the head clerk fetches the run you asked about, you find the press marked with the year of the ships, and {papers}. It goes inside your robe.{either}

- ↳ {either} `a-few-days-later-mag` A few days later Mag Thrush tells you a clerk at {short} was flogged for losing a paper, and that the house has started asking who was in the counting-room that week. ({standLine})
- ▸ `go-on` Go on
- ▸ `their-counting-room-theyd-need` 🚪 Their counting-room (they'd need to trust you)
- ▸ `something-else` Something else

**The head of the house** `you-could-ask-to-see`
You could ask to see {short}'s counting-room. Somewhere in it is the paper Thessaly wants.

## breakIn

_a break-in at two in the morning: three beats, each a choice with a risk of raising the house_

**House, 2 a.m.** `house-2-a-m`
{short} House, 2 a.m.

**House, 2 a.m.** `a-side-door-off-the`
A side door off the mews, and a watchman on a stool beside it with a lantern and a cudgel. Thessaly draws her Veil about the three of you: his eyes slide off you like rain off oilcloth. But he's sitting in the doorway.

- ▸ `thessaly-sings-him-to-sleep` 🎵 Thessaly sings him to sleep
- ▸ `bribe-him-5-shillings` 💰 Bribe him (5 shillings)
- ▸ `brask-knocks-him-down` 👊 Brask knocks him down

**House, the back stair** `house-the-back-stair`
{short} House, the back stair

**House, the back stair** `up-the-servants-stair-somewhere`
Up the servants' stair. Somewhere above, a house guard walks his round: boots, a pause at every door, boots again.

- ▸ `wait-in-the-linen-press` ⏳ Wait in the linen press for his round to pass
- ▸ `slip-past-him-under-the` 🌫 Slip past him under the Veil
- ▸ `oddny-shutters-the-lamp-and` 🏮 Oddny shutters the lamp, and you run for it

`green-lamps-turned-low-brass`
Green lamps turned low, brass rails, the smell of ink. The strongbox for the year of the ships is under the head clerk's desk, and locked.

- ▸ `brask-picks-it` 🔓 Brask picks it
- ▸ `unpick-its-ward-with-a` ✨ Unpick its ward with a whisper of Dispel

**Out Through the Mews** `out-through-the-mews`
Out Through the Mews

**Out Through the Mews** `inside-thessaly-reads-it-by`
Inside: {papers}. Thessaly reads it by the lamp, once, and folds it into her bodice. Back down the stair, out past the door, into the mews. Nobody shouts. Nobody will know till morning, and by then it could have been anyone.

- ▸ `go-on` Go on

**Caught!** `a-shout-a-bell-doors`
A shout, a bell, doors banging all over the house. {short}'s guards come pounding down the stair, and their hired mage with them. You go out of the window and they come out of the door, and the street is suddenly full of {colour} sashes. ({standLine})

- ▸ `fight-your-way-out` ⚔ Fight your way out

`the-guards-break-you-go`
The guards break. You go over the wall with the paper.

`they-take-the-paper-back`
They take the paper back and throw you in the gutter.

- ✦ `you-have-s-paper-they` You have {short}'s paper. They know you took it.
- ✦ `no-paper-will-be-watching` No paper. {short} will be watching its counting-room now.

**Thessaly** `sleeps-at-two-everybody-sleeps`
"{short} sleeps at two. Everybody sleeps at two, except clerks and thieves, and tonight we're thieves." She smiles. "If they catch us, wizard, it's war with {short}. So don't let them."

- ▸ `tonight-then` 🌙 Tonight, then
- ▸ `not-tonight` Not tonight

## fishwifeTalk

**Mag Thrush** `mag-thrush-wipes-her-knife`
Mag Thrush wipes her knife. "The night of the ships? I was a girl on the quay at Gull Head. Every Vellacourt crew came ashore there before midnight, in their boats, dry as you like. Laughing, some of them. Somebody'd told them to row for Gull Head and say nothing." She looks at the sea. "All of them but the Daughter's. The Daughter's crew never came. That's all there is to say about that."

"There was a Varg ship off the Head that night, no lights. Ask that sea-witch of Varenne's where she was. Go on. I dare you."

- ▸ `thank-you` Thank you

**Mag Thrush** `the-night-of-the-vellacourt`
"The night of the Vellacourt ships?" Mag Thrush doesn't stop gutting. "Gossip's free, dear. Memory costs."

- ▸ `a-shilling-for-her-memory` 🪙 A shilling for her memory
- ▸ `stand-her-a-pint-at` 🍺 Stand her a pint at the Salt Purse ({PINT})
- ▸ `something-else` Something else

## vigdisTalk

**Vigdis Tidegrim** `vigdis-tidegrim-hears-the-name`
Vigdis Tidegrim hears the name Vellacourt and laughs, a bark like a seal's. "So the girl wants to know. Fine. I don't lie, little wizard: lying is for people who are afraid of the sea." She counts on her claws. "I was paid twice. Once by Severin Vellacourt, to sink his own ships empty on a calm night so Quarrender's underwriters would pay him. Once by Gaspard, more, to sink the Daughter as well, with the charter and the seal aboard." She shrugs. "The Daughter went down with her crew. I was paid for that too.

I sank what I was paid for. If you want my word on paper, you'll have to earn it."

- ▸ `earn-it-a-duel` ⚔ Earn it: a duel

**Vigdis Tidegrim** `vigdis-sits-down-in-a`
Vigdis sits down in a puddle and laughs. "Fine. Fine! Give me the pen."

**Vigdis Tidegrim** `vigdis-leaves-you-coughing-up`
Vigdis leaves you coughing up seawater on Varenne's drive.

- ✦ `vigdis-puts-her-word-on` Vigdis puts her word on paper.
- ✦ `vigdis-wont-sign-for-a` Vigdis won't sign for a loser. Come back when you can stand.
- ▸ `a-deal-a-share-of` 🤝 A deal: a share of what Thessaly gets back

**Vigdis Tidegrim** `a-twentieth-of-whatever-she`
"A twentieth of whatever she wins back. In silver, not promises." Vigdis signs with a claw dipped in ink.{either}

- ↳ {either} `thessaly-watches-her-do-it` Thessaly watches her do it with a face like a shut door, and pays the first coin herself without a word.
- ▸ `go-on` Go on
- ▸ `crake-keeps-the-sea-tolls` 📒 Crake keeps the sea-toll's books

**Captain Crake** `crake-keeps-a-copy-of`
Crake keeps a copy of every toll the Varg ever wrote down, to spite Varenne. The year of the ships has one entry for a Varg ship off Gull Head on the night: "paid twice, sank nine and one". She hands it over with a grin. "Tell the sea-witch I said hello."

- ▸ `something-else` Something else

## reveal

_the reveal, at night: she reads her father's hand_

**Thessaly** `theres-one-more-thing-a`
{x}

"There's one more thing a house needs, and it isn't in any counting-room."

**Thessaly** `dont-she-steps-back-from`
"Don't." She steps back from your hand. "Don't be kind to me, wizard. I don't know what to do with it." She folds the papers very small.

**Thessaly** `a-long-silence-then-slowly`
A long silence. Then, slowly, the smile comes back. "Yes. It is, isn't it? Every house on the Hill has a hand in this, and every hand can be squeezed." She tucks the papers away. "Thank you. You're the first person in seven years to tell me something useful."

**Thessaly** `out-all-of-it-she`
"Out? All of it?" She laughs, short and unhappy. "My father's name would be dirt." She looks at the papers a long time. "It's dirt already. Maybe dirt is honest." She doesn't say yes. She doesn't say no.

- ▸ `go-on` Go on

**The Chained Gate, at Night** `the-chained-gate-at-night`
The Chained Gate, at Night

**The Chained Gate, at Night** `you-lay-the-papers-out`
You lay the papers out on the step of the chained gate by a borrowed lantern: the Ledger's line, Quarrender's policy, Ashcombe's report, Vigdis's receipt, and the Gull Head crews.

Thessaly reads them in order. Her voice stays cold and short. "Insured beyond its worth. Since the ships. Sent on to Varenne. Paid twice." She stops on the receipt. The first payment is in a hand she knows. "…Since the ships," she says again, and then, quite quietly: "…He sank them himself."

Brask looks at his boots. Oddny looks at the sea.

- ▸ `put-a-hand-on-her` Put a hand on her shoulder
- ▸ `it-doesnt-matter-who-its` "It doesn't matter who. It's leverage."
- ▸ `the-truth-should-come-out` "The truth should come out. All of it."

## openAct2

_Act II_

**Thessaly** `the-salvors-from-ferryhythe-raised`
"The salvors from Ferryhythe raised the Daughter's strongbox years ago, and squabbled over it on the quay. While they squabbled, a boy pocketed the seal off their table, and has told everyone since that he paid a penny for it." Her lip curls. "A docker's son. He went off to Wrenford to be a wizard and never came home." {either}

"He's back. He's asleep outside the Salt Purse, hiding from his Finals, with my seal on a string round his neck. And if he sees me coming he'll vanish: it's the one spell he's any good at."

- ↳ {either} `she-looks-at-you-sidelong` She looks at you sidelong. "You know him. Ponder. You met at uni."
- ↳ {either} `his-name-is-ponder` "His name is Ponder."
- ▸ `lets-get-your-seal` 🔍 Let's get your seal

**Thessaly** `its-round-your-neck-isnt`
"…It's round your neck, isn't it." She holds out her hand. "Hand it over. Thief."

- ▸ `hand-it-over` Hand it over
- ✦ `thessalys-quest-get-the-vellacourt` Thessaly's quest: get the Vellacourt seal back from Ponder, by the Salt Purse.
- ▸ `not-yet` Not yet

## ponderTalk

**Ponder** `ponder-home-from-wrenford`
Ponder, Home from Wrenford

**Ponder, Home from Wrenford** `ponder-opens-one-eye-sees`
Ponder opens one eye, sees Thessaly, and blinks out of the world like a snuffed candle. A moment later he's leaning on a bollard far down the Long Quay, pretending to look at a ship.

"He'll do that all day," Thessaly says through her teeth.

- ▸ `keep-out-of-sight-thessaly` 🌫 "Keep out of sight, Thessaly. Let me talk to him."
- ✦ `thessaly-keeps-out-of-sight` Thessaly keeps out of sight, with Brask and Oddny. Ponder won't see her now.
- ▸ `leave-it` Leave it

**Ponder, Home from Wrenford** `a-rumpled-young-wizard-on`
{either}A rumpled young wizard on a coil of rope, a book over his face, a brass seal on a string round his neck. He doesn't move the book. "If you're from the Proctors, I'm revising. If you're from the Vellacourt girl, I paid a penny for it, fair and square, and I've kept it seven years, so by now it's practically mine."

- ↳ {either} `oh-its-you-we-met` "Oh. It's you. We met at uni."
- ▸ `ill-lend-you-my-finals` 📚 "I'll lend you my Finals notes. Mr Quill's."

**Ponder, Home from Wrenford** `the-book-comes-off-his`
The book comes off his face. "Quill's notes? The real ones? With the bits he says aren't on the paper?" He has the string over his head before you finish. "Done. Done! Tell her she can have it. Tell her I'm sorry. No: don't tell her I'm sorry, she'll charge me for it."

- ▸ `take-the-seal` Take the seal
- ▸ `sit-his-practice-paper-with` 📝 Sit his practice paper with him (3 hours)

**Ponder, Home from Wrenford** `three-hours-on-a-coil`
Three hours on a coil of rope with a past paper and a stub of pencil. He knows more than he thinks; he just panics. By the end he's got the glyph question right twice running. "Huh," he says. "Huh." He takes the seal off and holds it out. "Here. I don't need it to feel like I'm somebody. Apparently."

- ▸ `buy-it-back` 💰 Buy it back ({PONDER_PRICE})

**Ponder, Home from Wrenford** `what-i-paid-and-seven`
"What I paid, and seven years' keep." He counts it twice and hands it over. Somewhere behind a stack of crates you hear Thessaly say, quite clearly, "He paid nothing."

- ▸ `take-it-from-him` ⚔ Take it from him

**Ponder** `ponder-flickers-back-into-sight`
Ponder flickers back into sight flat on his back. "Fine. Fine! Take it."

**Ponder** `ponder-vanishes-and-the-seal`
Ponder vanishes, and the seal with him, for an hour or two.

- ✦ `ponder-got-away-hell-be` Ponder got away. He'll be back on his rope by the Salt Purse.
- ▸ `leave-him-be` Leave him be

## sealGot

_the seal is yours: word gets round, and the houses' bravos come for it on the Long Quay_

- ✦ `you-have-the-vellacourt-seal` You have the Vellacourt seal. Word will be all round the quay within the hour.

## brawl

**The Long Quay** `the-long-quay`
The Long Quay

**The Long Quay** `its-mag-thrushs-fault-or`
It's Mag Thrush's fault, or the Exchange's, or nobody's: within the hour every house on the Hill knows the Vellacourt seal has come up. You hear them before you see them: red sashes from one end of the street, blue from the other, violet down off the hill, and each lot sees the others at the same moment you do.

"Oh, good," says Thessaly. "They've all come."

- ▸ `hold-the-seal` ⚔ Hold the seal

`the-last-bravo-limps-off`
The last bravo limps off up the hill. The seal is still round your neck.

`you-come-round-in-the`
You come round in the fish guts. Oddny had the seal down her boot the whole time. They'll be back.

- ✦ `12-shillings-from-the-bravos` +12 shillings from the bravos' purses. The seal is safe.
- ✦ `the-bravos-took-theyll-try` The bravos took {tk}. They'll try again.

## charterTalk

_Pollock's fair copy of the charter_

**Ezra Pollock** `pollock-lays-a-long-parchment`
Pollock lays a long parchment on the board: the charter of House Vellacourt, fair copied from the Charterhouse roll, every clause and witness. "Seal it with the real seal and it's as good as the one at the bottom of the harbour. Better: this one's dry."

- ▸ `take-it` Take it
- ▸ `and-the-charters` And the charters?

**Ezra Pollock** `the-copy-a-week-i`
"The copy? A week, I said, and a week I meant. {x} more days."

- ▸ `fine` Fine

**Ezra Pollock** `pollock-sees-the-seal-round`
Pollock sees the seal round your neck and goes very still. "Well, well. The Charterhouse roll has every house's charter, wizard. A fair copy, sealed with that, would stand on the Exchange floor."

- ▸ `a-fair-copy-of-the` 📜 A fair copy of the Vellacourt charter ({COPY_PRICE}, ready in a week)
- ✦ `pollock-will-have-the-charter` Pollock will have the charter copied in a week.
- ▸ `the-charters` The charters

## exchange

_Act III: the Exchange at noon_

**Thessaly** `the-heads-are-on-the`
"The heads are on the floor at noon, when the bell goes. Not before, not after."

- ▸ `wait-for-noon` ⏳ Wait for noon
- ▸ `later` Later

## floor

- ▸ `the-gilded-return-each-house` 🪙 The Gilded Return: each house pays to keep its part quiet
- ▸ `the-open-ledger-lay-all` 📖 The Open Ledger: lay all of it before the Exchange
- ▸ `the-fourth-chair-sell-the` 🤝 The Fourth Chair: sell the papers to one house
- ▸ `not-yet` Not yet

**The Gilded Exchange, Noon** `the-gilded-exchange-noon`
The Gilded Exchange, Noon

**The Gilded Exchange, Noon** `the-noon-bell-the-floor`
The noon bell. The floor fills: factors, clerks, runners, and in the middle, on the three raised chairs, Dame Constance Ashcombe, Gaspard Varenne and Perpetua Quarrender. The fourth chair has been empty seven years. Somebody uses it to stack ledgers.

Thessaly walks across the floor with the seal at her throat and the papers under her arm, and the floor goes quiet from the middle outwards. Gaspard Varenne sees the receipt in her hand and stops smiling.

"Well, wizard," she says, low. "It's your hand on the papers as much as mine. What do we do with them?"

## chairPick

**The Fourth Chair** `the-fourth-chair`
The Fourth Chair

**The Fourth Chair** `sell-everything-to-one-house`
Sell everything to one house, quietly: Vellacourt under its banner, the other two ruined by what it now knows. Which house?

- ▸ `back` Back

## ending

`nobody-says-anything-on-the`
Nobody says anything on the floor. Afterwards, in three back rooms, everybody says a great deal. Ashcombe gives back the quay. Quarrender writes off the debts, in a ledger nobody will see. Varenne gives back the ships' names, and Gaspard smiles the whole time and never once meets her eye.

The chain comes off the gate that evening. Thessaly stands in her own doorway for the first time in seven years and doesn't cry. "Five crowns to you," she says, "in three parts, because I haven't got five crowns. Yet." The houses will smile at her on the street, and hate her in their counting-rooms, which is how Gilden says welcome back.

`you-read-it-all-out`
You read it all out. The policy, the clerk's note, the two payments, the Daughter's crew, and the first payment in Severin Vellacourt's own hand. The floor goes from silent to roaring. By evening all three houses have lost a chair on the Exchange committee, and House Vellacourt has its charter back and a name worth nothing.

Thessaly doesn't speak to you all the way to the gate. When the chain comes off it she says, without turning round: "You cost me everything. It was mine to lose, apparently." Then: "A crown for your trouble, and a share in whatever this house is worth. Which is nothing, today."

{GREAT}

`a-quiet-word-in-s`
A quiet word in {h}'s ear, and the papers change hands in a back room for a partnership. Vellacourt will trade again, under {mark}, and the other two houses will spend years wondering exactly what {short} knows. They know you know.

"A good deal," Thessaly says, counting the two crowns into your hand. "Just not mine." The chain stays on her gate.

{GREAT}

**The Fourth Chair / The Open Ledger / The Gilded Return** `the-fourth-chair`
The Fourth Chair

**The Fourth Chair / The Open Ledger / The Gilded Return** `the-open-ledger`
The Open Ledger

**The Fourth Chair / The Open Ledger / The Gilded Return** `the-gilded-return`
The Gilded Return

- ▸ `go-on` Go on

## wages

_Brask and Oddny's back wages, at the rebuilding_

- ▸ `go-on` Go on

**Back Wages** `before-the-gates-even-open`
Before the gate's even open, Brask and Oddny are standing in front of it with a slate. Oddny's side has a sum in a neat clerk's hand. Brask's side has seven years of tally marks, some of them very angry.

"Seven years, my lady," Brask says. "To the end of the month. Every month."

- ▸ `pay-them-yourself` 💰 Pay them yourself ({WAGES})

`you-count-it-into-their`
You count it into their hands. Brask stares at the coins, then at you, and bows from the waist. Oddny salutes. "You'll spoil them," says Thessaly, and doesn't speak to you till supper.

- ▸ `make-thessaly-pay` 👛 Make Thessaly pay

`thessaly-pays-them-to-the`
Thessaly pays them, to the penny, and then docks a fine "for familiarity" from each. Brask's tally gets a new column, headed FINES.

- ▸ `let-it-ride` Let it ride

`next-month-says-thessaly-brask`
"Next month," says Thessaly. Brask adds a mark to the slate. The grumbling will go on for ever.

## ledgerBook

_the uncut Golden Ledger: hers to keep, and the chapter's story to read_

**The Uncut Golden Ledger** `the-uncut-golden-ledger`
The Uncut Golden Ledger

**The Uncut Golden Ledger** `fenn-the-keeper-sends-the`
Fenn the Keeper sends the uncut Ledger round, with a note: "It seems to belong to you now." The chapter on House Vellacourt reads, in a clerk's copperplate:

"The fleet insured beyond its worth with Quarrender, the policy shown to Ashcombe's clerks and by them to Varenne. Nine hulls lost empty off Gull Head in a calm sea; their crews ashore by midnight. The Gilded Daughter lost with all hands. The house's charter, seal and accounts lost with her. Severin Vellacourt died the year after. His daughter, Thessaly, being fourteen, could not claim."

Underneath, in a different, older hand: "Struck out by order of the Exchange."

- ▸ `close-the-book` Close the book

## vellacourtNews

_a restored Vellacourt (the Gilded Return or the Open Ledger)_

- ✦ `a-vellacourt-runner-brings-you` A Vellacourt runner brings you {p}: "On account. The lady says not to spend it all at once."

**The Vellacourt Banner** `the-vellacourt-banner`
The Vellacourt Banner

**The Vellacourt Banner** `a-gold-coin-on-a`
A gold coin on a blue field goes up over the Hill, the first new banner there in seven years. Thessaly finds you in the street afterwards. "The house stands. Mostly thanks to you, which I resent." {either}

- ↳ {either} `your-share-stands-too-a` "Your share stands too: a shilling in every twenty on every Vellacourt run."
- ↳ {either} `so-a-share-a-shilling` "So: a share. A shilling in every twenty on every Vellacourt run, for as long as you ride them. Don't argue, I'll only make it smaller."
- ▸ `accept` Accept

## afterVellRun

_after a Vellacourt charter: your share, and (the Open Ledger) she comes round after two_

`your-share-of-the-run`
Your share of the run: {cut}.

`thessaly-meets-the-wagons-herself`
Thessaly meets the wagons herself. "Two runs, and the house paid its way both times. Honestly." She seems surprised. "Thank you."

## talk

_talk hooks: true if the quest took the conversation_

### gd_ponder

**Ponder** `go-away-im-revising`
"Go away. I'm revising."

## journal

`the-gilded-daughter-her-father`
The Gilded Daughter: her father sank his own fleet. Now a house needs its seal{either}

- ↳ {either} `ask-thessaly` : ask Thessaly.
- ↳ {either} `and-thessaly-needs-more-than` , and Thessaly needs more than a song for whoever has it.

`the-gilded-daughter-find-out`
The Gilded Daughter: find out which house sank the Vellacourt ships ({x}).

`the-gilded-daughter`
The Gilded Daughter: {either}

- ↳ {either} `get-the-seal-back-from` get the seal back from Ponder, by the Salt Purse.
- ↳ {either} `get-the-seal-home-past` get the seal home past the houses' bravos.
- ↳ {either} `pollocks-copy-of-the-charter` Pollock's copy of the charter.
- ↳ {either} `two-great-houses-must-trust` two great houses must trust you before the Exchange will hear you.
- ↳ {either} `the-exchange-at-noon` the Exchange, at noon.

`the-gilded-daughter-2`
The Gilded Daughter: {x}{either}

`the-gilded-return`
the Gilded Return.

`the-open-ledger`
the Open Ledger.

`the-fourth-chair`
the Fourth Chair.

- ↳ {either} `house-vellacourt-stands-again` House Vellacourt stands again.
