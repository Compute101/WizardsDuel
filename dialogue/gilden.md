# Gilden

The merchant houses, charters, the docks and the Vellacourt run. Used by `js/explore_gilden.js`; how to read and edit this file: [README.md](README.md).

## HOUSES

_the houses rival: the house whose trade it fights hardest for (a job for X lowers rival-of-X most)_

### ashcombe — House Ashcombe

`mark`
a flame over a hammer

`trade`
copper, tin and quintessence down the Ore Road

### varenne — House Varenne

`mark`
a silver anchor

`trade`
the fleet, the sea-toll and the southern run

### quarrender — House Quarrender

`mark`
a winged scale

`trade`
banking, and the gnome airships

## vellacourt

_House Vellacourt: Thessaly's, the fourth great house again for good once her quest rebuilds it (the Gilded Return or the Open Ledger, js/explore\_thessaly.js). Until then it isn't in HKEYS (syncHouses)._

**House Vellacourt** `a-gold-coin`
a gold coin

**House Vellacourt** `ships-again-and-whatever-pays`
ships again, and whatever pays

## TIERS

_standing: -10..10_

`their-bravos-will-come-for`
their bravos will come for you in the streets, and they pay bandits to hit your caravans

`they-wont-hire-you-and`
they won't hire you, and they pay bandits to hit your caravans

`business-is-business`
business is business

`they-offer-you-their-better`
they offer you their better-paid runs

`their-house-wizard-may-ride`
their house wizard may ride with your caravan

## CARGO

`ashcombe`
- salt and silver for the mining towns
- smelted copper ingots
- a sealed quintessence strongbox

`varenne`
- bolts of Dominion cloth
- barrels of southern wine
- ship-chandlery for Hollowmere

`quarrender`
- a banker's chest of coin
- gnome clockwork in straw
- letters of credit under seal

`vellacourt`
- a first cargo under the gold coin
- salvaged brass from the old Vellacourt yards
- sealed letters to old friends of the house

## baseTalk

**A house guard** `a-nod`
"{me}." A nod.

### gd_guard1 — Brask

**A house guard** `a-broad-varg-in-a`
A broad Varg in a hired sash, halberd grounded, eyes on the street and not on you. "Brask. I watch the lady's left. Oddny watches her right. Nobody watches her back, because nobody gets behind her." He jerks his chin at the chained gate. "Paid to the end of the month. After that, we'll see."

### gd_guard2 — Oddny

**A house guard** `a-woman-in-a-battered`
A woman in a battered breastplate, a halberd over her shoulder. "Oddny. I've guarded richer people. I've never guarded anyone who knew what every man on this street had in his pockets." She almost smiles. "Including you."

## headTalk

**The head of the house** `a-small-upright-old-woman`
A small, upright old woman in red, with copper dust in the creases of her gloves. "Ashcombe. We bring the mountain down to the sea: copper, tin, and since the Unweaving, Corvanthe itself, a crystal at a time. Varenne wants a toll on every cart that reaches the quay. Quarrender wants to bank the lot. Neither of them has ever loaded a wagon."

**The head of the house** `a-sleek-man-in-midnight`
A sleek man in midnight blue, a silver anchor at his throat. "Varenne. Half the ships in that harbour are mine and the other half wish they were. I pay the Varg every spring so that Gilden sleeps at night, and Quarrender thinks gnome balloons will make the sea unnecessary." He smiles. "The sea has opinions about that."

**The head of the house** `a-woman-in-violet-counting`
A woman in violet counting something on her fingers that she does not explain. "Quarrender. We're the new money, and the only house honest enough to say so. The gnomes moor on our hill, the other houses bank with us whether they like it or not, and Ashcombe still thinks a wagon is the height of invention."

**The head of the house** `you-have-a-nerve-walking`
"You have a nerve, walking up my drive. My people know your face. So do some people who are not my people."

**The head of the house** `i-know-your-name-wizard`
"I know your name, wizard, and I don't like what's written next to it. The Charterhouse won't give you my wagons."

**The head of the house** `the-charterhouse-posts-our-runs`
"The Charterhouse posts our runs. Ride one well and I'll remember it."

**The head of the house** `youve-done-well-by-us`
"You've done well by us. The better runs are yours, when they come up."

**The head of the house** `youre-one-of-ours-now`
"You're one of ours now, as far as this street is concerned. That has a price, as well as a value."

- ▸ `a-gift-to-mend-things` 🎁 A gift, to mend things ({gift})
- ✦ `accepts-your-gift` {h} accepts your gift. ({standLine})
- ▸ `the-houses-of-gilden` 🏛 The houses of Gilden
- ▸ `good-day` Good day

## magusTalk

**The house’s wizard** `a-huge-orc-in-a`
- A huge orc in a scorched leather apron, arms like ingots, knuckles scarred white. He's cracking walnuts with his fist. "Grozdak. Forge-mage. Ashcombe pays me to keep the wagons rolling." He opens his hand: the shells are glowing. "Bandits come, I don't throw fire at them. I walk up and hit them. Fire's in the hand. Saves mana."
- Grozdak doesn't get up. He just looks at you and closes his fist, slowly, until it glows. "Dame says your name a lot. I hope I meet you on the road."

**The house’s wizard** `a-grey-furred-varg-woman`
- A grey-furred Varg woman in a sea-coat hung with fish-bones and silver toll-coins, a wet rope at her belt. "Vigdis. I raided these waters till Varenne made me a better offer: I collect my own people's sea-toll now, and I keep a share." She grins, all teeth. "The ones who don't pay, I drown. Slow. They can't even scream a spell."
- Vigdis Tidegrim smells the air as you pass. "Gaspard's list has you on it, little wizard. I've drowned men from that list. They go quiet at the end."

**The house’s wizard** `a-small-gnome-in-a`
- A small gnome in a teal flight-coat and brass goggles, standing on a crate so he can look you in the eye. "Cogglesworth! Windwright, of Gimbaldry. No airship flies without an air mage aboard, holding up the wind under her, every hour of every crossing. I've done the Long Loop ninety times, the long way round the Dominion, and I'll do it ninety more before I let a Prefect see my face." He tugs a goggle strap. "Quarrender rents me between ships. Mostly to make the other houses nervous."
- Cogglesworth peers at you over his goggles. "Perpetua's cross with you. When I'm cross, the wind stops and starts and stops and starts on a person, until they can't stand up. It's called a gale. It's very unpleasant."

## housesExplain

**The Houses of Gilden** `ride-a-charter-for-one`
{HKEYS}

Ride a charter for one house and it thinks better of you; the others think worse, its rival most of all. A house that thinks little enough of you pays the bandits on the Ore Road to hit your caravans, and a house that hates you sends its own people.{either}

`feuds-hardest-with-you-stand`
• {houses} ({mark}): {trade}. Feuds hardest with {short}. You stand {TIER_NAME} with them.

- ↳ {either} `you-have-caught-paying-bandits` You have caught {keys} paying bandits.

## charterTalk

**Ezra Pollock** `your-wagons-are-still-in`
"Your {short} wagons are still in the yard, wizard. They won't drive themselves."

- ▸ `on-the-road` 🐎 On the road
- ▸ `not-yet` Not yet

**Ezra Pollock** `a-grey-man-with-a`
A grey man with a ledger the size of a door, chained to his wrist. "Pollock. The Charterhouse. Every house that sends a wagon up the Ore Road hires its escort through me, and pays me to remember who rode for whom." He licks a thumb and turns a page. "{either}"

- ↳ {either} `on-your-page-wizard` {done}{run} on your page, wizard{either}.
- ↳ {either} `cargo-lost` , {lost} cargo lost
- ↳ {either} `your-page-is-empty-lets` Your page is empty. Let's fill it.

**Ezra Pollock** `todays-charters-how-bad-the`
Today's charters (⚔ = how bad the road is):

**Ezra Pollock** `nothing-for-you-today-come`
"Nothing for you today. Come back tomorrow."

**Ezra Pollock** `have-you-on-their-wagons`
"{cold}{wont} have you on their wagons."

- ↳ {wont} `wont` won't
- ▸ `how-charters-work` 📒 How charters work
- ▸ `not-today` Not today

## charterHelp

**Ezra Pollock** `you-ride-with-the-wagons`
"You ride with the wagons there and back. You sleep where they sleep. If bandits come, you fight beside the house's guards, and if you lose, the cargo's gone and so is your pay."

"Every house has enemies, and every house knows a bandit who'll take its silver. Ride for Ashcombe and Varenne hears about it; ride for Varenne and Quarrender does. A house that thinks badly enough of you will pay to have your caravan hit. One that hates you will send its own people, on the road or in the street."

"A bigger road pays more. So does a meaner one."

- ▸ `back-to-the-board` Back to the board

## offerDetail

**Ezra Pollock** `pollock-reads-it-off-the`
Pollock reads it off the board. "{h}, {r}: {cargo}. {legs_length} days on the road, {either}. {pay} when the wagons are home." He taps the margin. "{either2}"

Riding for {short} raises them {gain}, lowers {short2} {rivalLoss} and {short3} {otherLoss}.{either3}

- ↳ {either} `nights-at` nights at {stops}
- ↳ {either} `a-night-at` a night at {stops}
- ↳ {either2} `id-say-itll-be-hit` I'd say it'll be hit. More than once, maybe.
- ↳ {either2} `even-odds-you-meet-someone` Even odds you meet someone on the road.
- ↳ {either2} `a-quiet-road-if-youre` A quiet road, if you're lucky.
- ↳ {either3} `thessaly-vellacourt-rides-with-this` Thessaly Vellacourt rides with this one, as she asked: she, her guards and one iron-bound chest of hers. Every house will know a Vellacourt is on the road.
- ▸ `take-the-charter-leaves-at` ✅ Take the charter (leaves at dawn)
- ▸ `back-to-the-board` Back to the board

## startCharter

**The Caravan Leaves** `you-sleep-in-the-charterhouse`
You sleep in the Charterhouse loft{either}. In the grey before dawn the wagons roll out under the Ore Gate: {cargo}, {mark} painted on every tailboard, one of {short}'s guards on the box of the first one, and you.{either2}

- ↳ {either} `and-wake-at` and wake at {t}
- ↳ {either2} `thessaly-is-waiting-under-the` Thessaly is waiting under the gate, Brask and Oddny behind her with a chest between them: iron-bound, the lid sealed with a gold coin pressed into black wax. They heave it onto the third wagon. "Mine," she says. "You don't open it, you don't sell it, and you don't ask." Then she climbs onto the second wagon's box, takes out a little ledger and a pencil, and starts writing.
- ▸ `on-the-road` 🐎 On the road

## runLeg

`the-wagons-pull-into-at`
The wagons pull into {stop} at dusk. {either} You sleep{either2}.{either3}

- ↳ {either} `the-cargo-is-unloaded-at` The cargo is unloaded at the market, Master Orme counts it twice, and the return load goes on.
- ↳ {either} `the-wheatsheaf-puts-you-in` The Wheatsheaf puts you in the hayloft over the carters, which is warm, and loud.
- ↳ {either2} `and-wake-at` and wake at {t}
- ▸ `on-the-road` 🐎 On the road
- ▸ `ride-on` Ride on

**Ambush!** `among-them-a-mage-in`
Among them, a mage in {colour}, not even troubling to hide the house mark on the clasp: {mark}.

**Ambush!** `riding-with-the-caravan-steps`
{properName}, riding with the caravan, steps down beside you.

**Ambush!** `their-leader-points-his-sword`
Their leader points his sword at the third wagon. "The iron-bound one. Somebody says it's full of Vellacourt gold. Hand it down and the rest of you can go." Thessaly, on the second wagon, says, "Don't you dare."

- ▸ `give-them-thessalys-chest` 🎁 Give them Thessaly's chest

**The Chest** `brask-at-a-look-from`
Brask, at a look from you, heaves the chest down into the road. The bandits drag it into the hedge and the wagons roll on unharmed. Thessaly writes something in her little ledger and doesn't speak to you until dusk.

- ▸ `defend-the-wagons` ⚔ Defend the wagons

`the-bandits-break-and-run`
The bandits break and run. The wagons roll on.

`the-wagons-are-gone-and`
The wagons are gone, and the cargo with them.

**After the Fight** `you-go-through-the-bandits`
You go through the bandits' pockets: {loot}{either}

- ↳ {either} `and-a-purse-of-new` , and a purse of new coin stamped with {mark}. {houses} paid for this.
- ↳ {either} `and-nothing-to-say-who` , and nothing to say who sent them.

## P_QUIET

`a-long-day-on-the`
- A long day on the Ore Road: dust, oxen, a carter who sings the same verse over and over. Nobody comes out of the hedges.
- Rain all morning, the wagons in mud to the axles twice, and not a soul on the road but a pedlar going the other way.
- Riders on the skyline at noon, watching. They count the guards, and you, and turn away.
- A broken bridge, a two-hour detour by the ford, a lost wheel. Annoying. Not dangerous.

## P_AMBUSH

`a-tree-across-the-road`
- A tree across the road, and men coming out of the ditches on both sides.
- Arrows from the hedge. The lead ox goes down, the wagons jam, and the bandits come over the bank.
- At the ford, with the wagons half across, they come out of the reeds.
- A 'toll-gate' that wasn't there last week, and the toll-keepers have swords.

## finishCharter

**Home Through the Ore Gate / The Cargo Is Lost** `the-wagons-roll-in-under`
The wagons roll in under the Ore Gate at dusk. Pollock counts the crates, signs your page and pays you: {pay}.{either}

{HKEYS}{vrText}

**Home Through the Ore Gate / The Cargo Is Lost** `you-come-round-in-a`
You come round in a ditch, the wagons gone. A carter finds you and brings you home to Gilden in the back of a turnip cart. {h} will hear of it before you reach the Ore Gate.

{standLine}{vrText}

## SAILINGS

_passage: by sea, and by air fares in pennies (js/money.js)_

`magic-is-banned-they-search`
magic is banned: they search the baggage

`brassmouth-the-brazen-dominion`
Brassmouth, the Brazen Dominion

`they-draft-wizards-there-mind`
they draft wizards there, mind

`the-reaver-isles`
the Reaver Isles

`the-varg-sea-toll-covers`
the Varg sea-toll covers Varenne ships only

## FLIGHTS

`grukmoot-the-tuskholds`
Grukmoot, the Tuskholds

`gimbal-gimbaldry-by-the-long`
Gimbal, Gimbaldry, by the Long Loop

## harbourTalk

**Captain Hask** `a-weathered-woman-with-a`
A weathered woman with a spyglass and a slate of tides. "Hask, Harbourmaster. The quay is the city's, whatever the houses think; the ships are mostly Varenne's, and they set the prices." She runs a finger down the slate. "Passage south, on the next tide that suits:"

{SAILINGS}{either}

One more, chalked small at the bottom: "And the red boat, the Xangar's, to the Red Wallow in the Mire. It runs the betting crowd across every night. Not Varenne's, so not Varenne's prices."

(The rest of the Mainland isn't built yet: only the pit-boat sails for now.)

- ↳ {either} `varennes-friends-sail-cheaper` "Varenne's friends sail cheaper."
- ↳ {either} `varennes-ships-charge-their-enemies` "Varenne's ships charge their enemies double. Near enough."
- ▸ `pit-boat` ⛵ The Red Wallow, by the pit-boat ({fare})
- ▸ `not-today` Not today

## pitBoat

**The Xangar pit-boat** `the-xangar-pit-boat`
The Xangar pit-boat

**Captain Hask** `not-for-little-ones`
"The pit-boat? Not for little ones, lovey. Go and watch the gulls."

**Captain Hask** `short`
"{fare}, to the Xangar's purser, and he doesn't haggle. Come back when your purse is heavier."

- ✦ `you-come-ashore` A night below deck among the betting crowd; at dawn you wade ashore at the Red Wallow

## skyTalk

**Tibbet Quillaby** `a-gnome-on-a-tall`
A gnome on a tall stool behind a brass counter, goggles pushed up, a pencil behind each ear. "Quillaby, Sky Office, at your service, Quarrender's agency, Gimbaldry's ships. No further north than here, never over Stillmark, never within a day's flight of the Dominion, and the price is the price." He spins a little brass globe and taps the long way round it, east over the Wolf Sea and down through the Tuskholds. "The Dominion drafts anyone useful, and a gnome who can hold up an airship is very useful. So we go the long way. Next ship due in from Tuskhaven on the east wind."

{FLIGHTS}

"You have {purse}. {either}"

(The Mainland isn't built yet: no ship flies for now.)

**Tibbet Quillaby** `days-aloft`
• {to}: {days} days aloft, {fare}

- ↳ {either} `thats-a-ticket` That's a ticket!
- ↳ {either} `keep-saving` Keep saving.
- ▸ `not-today` Not today

## fishwifeTalk

_the fishwife hears everything said on the quay: how the houses think of you, and who paid the bandits_

**Mag Thrush** `a-broad-woman-gutting-herring`
A broad woman gutting herring at a speed that makes you step back. "Thrush. Fish. Gossip's free." She points the knife up the hill. "Here's how the houses talk about you, dear:"

{HKEYS}

{either} "And the Vellacourt girl's still up there at her own gate with her two hired lumps. Proud as a gull."

- ↳ {either} `s-men-have-been-drinking` "{short}'s men have been drinking with bandits at the Salt Purse. Your name came up."
- ↳ {either} `pollock-says-you-ride-a` "Pollock says you ride a fair escort. That'll get round."
- ↳ {either} `nobody-knows-you-yet-enjoy` "Nobody knows you yet. Enjoy it."
- ▸ `thank-you` Thank you

## apothecaryTalk

- ▸ `buy` Buy {item} ({price})
- ✦ `quarle-wraps-the-in-paper` Quarle wraps the {item} in paper and writes the dose on it.
- ▸ `not-today` Not today

**Ebenezer Quarle** `a-thin-old-man-behind`
A thin old man behind a counter of little stoppered bottles, each with a wax seal and a number. He taps a framed paper on the post: the Charterhouse's licence, three seals deep. "Quarle. Licensed. Everything here is what it says on the label, which is more than you'll get on the quay." He holds one up to the light. "Healing draught, {APOTHECARY_PRICE} shillings. Dear? You're going east, I'd guess. Nobody in Corvanthe sells these, so buy them here or go without."

## crakeTalk

**Captain Crake** `word-gets-round-the-quay`
Word gets round the quay: Varenne is not pleased (Varenne {either}{v}).

**Captain Crake** `a-lean-woman-in-a`
A lean woman in a tarred coat, mending a sheet with a sailmaker's palm, one eye on the harbour mouth. "Crake. Nan Crake, master of the Kittiwake." She nods out at the harbour, where a trim blue ship rides at anchor. "Fettle built her, so she's nobody's but mine. No anchor on my flag, no flame, no scale."

"Here's my trouble. The Varg keep a picket at the Teeth, down the Narrows, and take a tenth of every hold that passes. Unless it flies Varenne's anchor: Varenne pays them off each spring and sends the bill to the rest of us." She bites off the thread. "I don't pay. I run. A Halemouth lugger waits off Gull Head, no names asked. I want a wizard on my deck. Interested?"

**Captain Crake** `the-kittiwakes-loaded-again-crake`
"{wizName}! The Kittiwake's loaded again." Crake grins. "{won} run{s} past the Teeth, and the Varg have started to know her sails. They'll be keener this time."

**Captain Crake** `still-here-the-lugger-waits`
"Still here? The lugger waits for nobody, but she'll wait one more tide." Crake jerks her head at the Kittiwake.

- ▸ `run-the-narrows-with-her` ⛵ Run the Narrows with her
- ▸ `the-sea-toll` 📜 The sea-toll?

**Captain Crake** `the-varg-have-taken-toll`
"The Varg have taken toll in the Narrows since before Gilden had a wall. Varenne cut a deal: a chest of gold each spring, and their anchor sails free. Everyone else pays a tenth, or loses the lot." She shrugs. "So Varenne's ships are cheapest, and Varenne owns most of the ships. Funny, that. Every hull that runs the picket and gets through is a hole in their bargain. They hate it. I like it."

"Pay: the lugger's fee, more for a sound hull and for not being boarded. Your magic helps: wind in the sails, a bolt through a raider's rigging, a bit of fog."

- ▸ `lets-go` ⛵ Let's go
- ▸ `not-now` Not now
- ▸ `anything-else-aboard` 🐍 Anything else aboard?

**Captain Crake** `she-lifts-a-loose-plank`
Crake glances along the quay, then lifts a loose plank by her feet. Underneath, in straw: little stoppered bottles, green and grey. "Varg poisons, off the last boat I boarded. Nobody in Albra sells them, and you didn't buy them from me. The licence-stamp men can whistle. And the venom wants an edge: a blade or an arrowhead. It won't cling to a wizard's stick."

- ✦ `never-had-it-from-me` Crake drops it in your hand without looking. "Never had it from me."

## VR_ADVICE

_her advice for a leg: `truth` good roads are safer and cheaper; the others are for her_

### fallow

`says`
"Take the Fallow lane. The carters won't, they say it's haunted, so the bandits don't bother watching it."

`after`
The Fallow lane is overgrown, silent and empty. Not a soul on it, haunted or otherwise. She doesn't say I told you so. She doesn't need to.

### tenpenny

`says`
"Cross at Tenpenny ford, not the bridge. The bridge has eyes on it, and the ford has no toll."

`after`
The ford's cold and the oxen complain, but there's no toll-keeper and nobody watching. Thessaly keeps her skirts dry by sitting on Brask's shoulders.

### night

`says`
"Push on through Gallow Copse after dark. Bandits like their supper as much as anyone."

`after`
You pass Gallow Copse by lantern-light. A fire burns in the trees, and men laugh round it, and nobody looks up from their supper.

### yards

`says`
"Go by the Saltmarsh road, past the old yards. It's quicker."

`after`
It isn't quicker. The road runs past the old Vellacourt yards, empty slipways and a crane with no rope, and Thessaly sits on the wagon-tail and watches them go by and says nothing for an hour. The oxen need extra fodder at the end of it: 8 pennies.

### copley

`says`
"Stop at the Wheel in Copley. I know the landlord; we'll eat well."

`after`
You eat well. Thessaly takes her wine in the back room with a man in a grey coat, and lets you pay for both: a shilling. A rider leaves the Wheel before you do, going the way you're going. "Business," she says.

### chapel

`says`
"There's a chapel at Drownhithe. We should stop. The road's safer by daylight anyway."

`after`
The Drowned Chapel is a sailors' shrine, its walls covered in the names of the lost. Thessaly buys a candle, 6 pennies of yours, and lights it under a long list of Vellacourt crews, and comes back with her face set. The road's no safer for it.

## vrAdvise

_before a leg: her advice, and which road you take_

- ▸ `her-road` 🧭 Her road
- ▸ `the-carters-road-in-tolls` 🐂 The carters' road ({toll} in tolls)

## vrHunters

_the hunters: the house that wants her sends its own, on the leg after you refused its man_

**They Came for Her** `on-every-clasp-they-want`
{either} {mark} on every clasp. They want her alive.

- ↳ {either} `thessaly-was-ready-for-them` Thessaly was ready for them. When the riders in {colour} come out of the willows at the ford, Oddny has already cut the rope of the ferry they meant to cross by, and there are only {n} of them on this bank.
- ↳ {either} `at-the-ford-riders-in` At the ford, riders in {colour} come out of the willows, and they ride straight past the wagons for Thessaly. "Wizard," she says, very calmly, "I believe this is the part where you earn your pay."
- ▸ `stand-by-her` ⚔ Stand by her

`the-riders-break-one-of`
The riders break. One of them won't be telling {short} anything.

`they-take-the-wagons-and`
They take the wagons, and they take her.

**After the Fight** `thessaly-wipes-her-knife-on`
Thessaly wipes her knife on a {colour} sash. "You told me. Most people would have taken the money." A pause. "I would have."

**After the Fight** `thessaly-kneels-by-the-one`
Thessaly kneels by the one who's still breathing and asks him a question, quietly. When she stands up she gives you a long look. "They offered you money for me. He says you said no." Another look. "You didn't mention it."

- ▸ `ride-on` Ride on

## vrTaken

_she's taken on the bribe leg: you looked away_

**At the Ford** `you-stop-to-see-to`
You stop to see to an ox. It takes you longer than it should. When you look up, riders in {colour} are going away across the water at a canter, Thessaly across a saddle-bow, Brask and Oddny running after them through the shallows and losing ground with every step.

The man by the well was as good as his word: {bribe} in a purse on the wagon-seat. The carters don't look at you for the rest of the day.

- ▸ `ride-on` Ride on

## vrBuyer

**A Man in the Hayloft** `late-when-the-carters-are`
Late, when the carters are asleep, a man climbs into the loft and squats beside you. "The iron-bound chest on the third wagon. The one with the gold coin in the wax. {price} for it, tonight, and no questions either way."

- ▸ `no` No

**A Man in the Hayloft** `he-shrugs-climbs-down-and`
He shrugs, climbs down and is gone.

- ▸ `sleep` Sleep
- ▸ `sell-it` 💰 Sell it ({price})

**A Man in the Hayloft** `he-counts-the-coins-into`
He counts the coins into your hand, lifts the chest as if it were nothing much, and is gone. In the morning Thessaly looks at the third wagon for a long moment, then at you, and says nothing at all.

- ▸ `ride-on` Ride on

## vrPeek

**The Chest** `thessalys-chest-sits-on-the`
Thessaly's chest sits on the third wagon under a tarpaulin: iron-bound, the lid sealed with a gold coin pressed into black wax. Everyone's asleep.

- ▸ `leave-it-be` Leave it be
- ▸ `look-inside` 🔓 Look inside

**The Chest** `you-lift-the-coin-out`
You lift the coin out of the wax with a knife. Inside: river stones, packed in straw, and a folded note in a neat, hard hand. "You opened it. I did wonder. T.V."

There is no way to put the wax back.

- ▸ `sleep` Sleep

## vrBribe

**A Word by the Well** `in-the-morning-while-the`
In the morning, while the oxen are being yoked, a man in a {colour} coat with {mark} on the clasp falls into step beside you at the well. "{h} would like a word with Miss Vellacourt. A private one. Tomorrow, at the ford, you stop to look at an ox, for as long as it takes." He lets a purse clink. "{bribe}. Nobody gets hurt. She'll be home in a week, a little wiser."

- ▸ `no` No

**A Word by the Well** `pity-he-says-and-walks`
"Pity," he says, and walks off towards the ford.

- ▸ `ride-on` Ride on
- ▸ `tell-thessaly` 🗣 Tell Thessaly

**A Word by the Well** `thessaly-hears-you-out-without`
Thessaly hears you out without a flicker. "{short}. Of course." She calls Oddny over and says something short. "Tomorrow, then. We'll be ready for them at the ford."

- ▸ `take-it` 💰 Take it ({bribe})

**A Word by the Well** `sensible-he-says-tomorrow-then`
"Sensible," he says. "Tomorrow, then. At the ford."

## vrGrade

_the end of her run: her ledger, read out_

`nobody-mentions-thessaly-vellacourt`
Nobody mentions Thessaly Vellacourt. Her gate on the Hill stands chained, and her guards are not outside it.

`the-cargo`
The cargo: {delivered}

`my-chest`
My chest: {x}

`opened-i-know-the-wax`
opened. I know; the wax.

`sold-to-brasks-cousin-who`
sold, to Brask's cousin, who brought it straight back to me.

`handed-to-the-first-man`
handed to the first man with a sword who asked for it.

`brask-and-oddny-of`
Brask and Oddny: {reduce} of {n}.

`what-the-road-cost-against`
What the road cost: {spent}, against the {target} it should have.

`not-yet-i-think-she`
"Not yet, I think." She snaps the little ledger shut. "Next run, perhaps. I'll choose the roads myself."

`well-she-snaps-the-little`
"Well." She snaps the little ledger shut. "You kept my people whole, my chest shut and my money in my purse. I have hired worse. I have married into worse, nearly." She takes off a glove, finger by finger, and offers her hand like a contract. "We have an arrangement, wizard."

`adequate-she-snaps-the-little`
"Adequate." She snaps the little ledger shut, not quite satisfied. "I have hired better. I have also hired a great deal worse." A glove comes off, finger by finger. "Very well. We have an arrangement. I'll be keeping the ledger."

`thessaly-has-kept-a-little`
Thessaly has kept a little ledger of the whole run, and now she reads it out to you in the Charterhouse yard:
{lines}{either}

{said}

- ↳ {either} `and-s-money-not-taken` And {short}'s money: not taken.

## vrJoin

_she joins once the graded run is over (called after finishCharter's own dialog)_

- ✦ `thessaly-vellacourt-joins-your` Thessaly Vellacourt joins your companions.

## thessalyTalk

**Thessaly** `thessaly-is-back-at-her`
Thessaly is back at her gate, a bruise yellowing on one cheekbone. Brask won't look at you; Oddny looks at nothing else. "{houses} kept me a week in a counting-house attic, asking about my father, and then let me go, because I had nothing they wanted. Brask and Oddny got me as far as the Ore Gate." A thin smile. "You sold me for {bribe}. If you want me to ride with you again, wizard, you can pay me what they paid you, and three times that again for the insult. I am a Vellacourt. I do not come cheap twice."

- ▸ `pay-her-price` 💰 Pay her price ({price})

**Thessaly** `she-counts-it-twice-slowly`
She counts it twice, slowly, in front of you. "Next run, then. I'll be at the Ore Gate. And this time, wizard, look at the ox before we reach the ford."

- ▸ `good-day` Good day
- ▸ `not-now` Not now
- ▸ `about-the-run` 🐎 About the run

**Thessaly** `take-a-charter-at-pollocks`
{either}"Take a charter at Pollock's board, any house's, any road. I'll be at the Ore Gate when the wagons roll, with Brask, Oddny and a chest of mine. Keep my people whole, my chest shut and my money in my purse, and we'll talk about an arrangement."

- ↳ {either} `i-said-not-yet-i` "I said not yet. I didn't say never."
- ▸ `travel-together` 🤝 Travel together

**Thessaly** `trusts-you-they-let-you`
"{houses} trusts you. They let you into the yard, they let you see the ledgers upside down. Soon they'll let you into the counting-room." She closes her ledger, which isn't hers. "Seven years I've stood at this gate waiting for someone the houses would let in. You might do. But I don't hire a wizard on a house's word." A cool look. "Take me with you on your next run. As cargo, if you must. Brask and Oddny come too, and so does a chest of mine. Every house on the Hill will know a Vellacourt is on the road, and some of them would like me off it. Let's see what you're worth."

- ▸ `agreed-the-next-charter` 🐎 Agreed: the next charter

**Thessaly** `pollocks-board-then-ill-be`
"Pollock's board, then. I'll be at the Ore Gate." She makes a note in her little ledger. You get the feeling it's about you.

- ▸ `not-yet` Not yet
- ▸ `what-happened-to-your-house` 📜 What happened to your house?

**Thessaly** `every-ship-we-had-one`
"Every ship we had, one night, in a calm sea. Nobody drowns a whole fleet by accident." She doesn't say who. "Ashcombe bought our quay. Varenne bought our ships' names and sailed new hulls under them. Quarrender bought our debts, which was the cleverest of the three. One of them did it. Possibly all of them. I mean to know which, and then I mean to have it all back." A cool smile. "When you've earned enough of their trust to be let into their counting-rooms, come and see me. I'll have work for you."

- ▸ `good-luck` Good luck

**Thessaly** `a-young-woman-in-a`
A young woman in a gold-threaded gown, not a hair out of place, standing outside a chained gate as if she owned it. She does. "Thessaly Vellacourt. Of House Vellacourt, which you won't find in the Golden Ledger: somebody cut us out with a razor." She glances at the chain. "Seven years ago we were the fourth great house of Gilden. Then my father's ships went down in one night, all of them, and by morning the other three had our debts, our quay and our name. I have kept two things. This gate, and a list."

**Thessaly** `thessaly-looks-up-from-a`
Thessaly looks up from a ledger that isn't hers. "Wizard. I hear a great house has started to trust you. Come here, we should talk."

**Thessaly** `thessaly-is-reading-a-ledger`
Thessaly is reading a ledger that isn't hers, upside down, from across the street. "Still here, wizard? Good."

**Thessaly** `youve-been-riding-charters-for`
"You've been riding charters for the houses. I know: I know everything that crosses Pollock's ledger. That makes you useful."

**Thessaly** `her-eyes-narrow-you-were`
Her eyes narrow. "You were at Wrenford. Did you meet a boy there called Ponder? He has something of mine. Tell him I'm coming for it."

## onMap

_an Enemy house's bravos jump you in Gilden, at most once a day_

- ✦ `gilden-the-charter-board-is` Gilden. The charter board is in the Caravanserai, just inside the Ore Gate.

**Your Caravan** `the-wagons-are-waiting-for`
The {short} wagons are waiting for you in the Caravanserai.

- ▸ `on-the-road` 🐎 On the road

**Bravos of** `three-men-in-sashes-step`
Three men in {colour} sashes step out of an alley and spread across the street. "{h} sends its regards, wizard. You were warned."

- ▸ `fight` ⚔ Fight

`the-bravos-limp-off-to`
The bravos limp off to tell {short} what happened.

`they-leave-you-in-the`
They leave you in the gutter with a bruise in {colour}.

- ✦ `8-shillings-from-the-bravos` +8 shillings from the bravos' purses. {short} will not like this.
- ✦ `s-bravos-took-from-you` {short}'s bravos took {t} from you.

## journal

_a line for the satchel's journal_

`charters-run`
Charters: {done} run{s}{either}.

`thessaly-vellacourt-rides-on-your`
Thessaly Vellacourt rides on your next charter: keep her guards whole, her chest shut and the road cheap.

`you-sold-thessaly-vellacourt-to`
You sold Thessaly Vellacourt to {short}. She will want her price.

`a-great-house-trusts-you`
A great house trusts you now: Thessaly Vellacourt wants a word at her gate.

`thessaly-vellacourt-wants-work-done`
Thessaly Vellacourt wants work done once a great house trusts you.

`the-narrows-run-past-the`
The Narrows: {won} run{s} past the Teeth with Captain Crake{either}.

`captain-crake-of-the-kittiwake`
Captain Crake of the Kittiwake wants a wizard to help her run the Varg picket.
