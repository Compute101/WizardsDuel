# The Front Lines

Briefings, choices, endings and the camp, Acts I to III. Used by `js/front_lines.js`; how to read and edit this file: [README.md](README.md).

## URZOG

_the orcs' captain: a Spirit-Speaker of Hollin Hold (the user's art: sprites/frontline/urzog.png, portrait portraits/urzog.png). Registered as a character at runtime, so he stays off the duel roster and its balance._

**URZOG** `taunts`
- You march on our fields with torches. Go home, conscript.
- Every furrow here has a name. Ours.
- The ancestors remember. So will I.

## JOIN_TEXT

_how each comes to you, said when they join_

**The Spirit-Speaker** `fl_speaker`
{name}, Urzog’s apprentice, is waiting at the gate with a pack and a staff of bog-oak. “The Spirit-Speaker says you will need someone who knows the names of things here. He says I talk too much. He says you will not mind.”

**The Hold-Warden** `fl_warden`
A hold-warden walks back with you from the verge, in polished steel and a black bear cloak: {name}, sworn to Hollin Hold and sent with you as the truce’s witness. “Where you go, I go, until the Greywater forgets this. It is a long-memoried river.”

**Malachar** `mal`
Malachar finds you at the medal-giving. “You did what was needed, Captain, and you didn’t flinch. I’ve asked for you. Where the Dominion sends you, I’ll be at your shoulder.” It isn’t clear whether that’s a reward.

**Frederick** `frederick`
A wizard in black steps down from a Varrow coach with the Prefecture’s seal on its door: Frederick the Black, sent to watch you. “Don’t mistake me for one of Sallow’s clerks. The Creed is a ladder. I intend to climb it. So, I think, do you.”

**Abner Quist** `fl_staffmaker`
On the causeway an old man with burnt fingers catches you up: Abner Quist, whose initials were under the grip of the first silence staff you picked up. “Eleven hundred bolts and more staffs than I can count. I want to spend what’s left of me unmaking them. I’m told you’re the one to follow for that.”

**Rue Hallam** `fl_hedgewitch`
At the edge of the mere a woman with herbs in her hat is waiting: Rue Hallam of Sedgecombe, Nettle’s mother. “She’s in Hollin, safe among the pigs, they tell me. I owe you a daughter. I pay my debts, Captain, and I can dress a wound better than any Dominion surgeon.”

**Corra** `fl_corra`
Corra stands at the top of the Deep Stair on her crutch while the others go down into the light. “The mountain can spare me. It says it would rather I watched you.” She taps a rune on her glove. “I lay traps. Don’t step where I tell you not to.”

**Your sergeant** `fl_sergeant`
{name} falls in beside you as if nothing else had been possible. “Somebody has to keep you alive, Captain. Might as well be the one who’s had the practice.”

## SQUAD_START

_your conscripts. Keys are the fighters in fighters.json; their names stay clear of the hero creator's name lists (js/explore\_hero.js NAMES), so your wizard is never mistaken for one of them_

### soldier-1 — Sergeant Odo Varrick

`line`
Twenty years a soldier. First time I’ve been told to burn barley.

### halberdier — Dace Ironwright

`line`
Smith’s boy from Varrow. They took the whole street.

### archer — Kit Fell

`line`
I can hit a crow at a hundred paces. I’d rather not hit anything.

### soldier-2 — Pip Larkin

`line`
I’m seventeen. I told them sixteen, they wrote eighteen.

## PREFECT

_the Dominion's political officer, who stands beside Malachar and reads the Creed (no portrait yet)_

`prefect-corvel-sallow`
Prefect Corvel Sallow

## MISSIONS

_the seven skirmishes, pushing east: the Mire (no-man's land, the Tuskhold line), the Hollin Scrub (forest and scrub, the Tuskhold soldiers falling back), the Hollin Holdings (the orcs' own farms)._

### overthetop — Over the Top

**(on arriving)** `enter`
The Mire. Three weeks of rain on a border nobody had fought over for a hundred years, until the Dominion decided it should be further east. The trench smells of wet wool and lamp oil. Over the top, a waste of mud, and beyond it the Tuskhold line: earthworks, well built, well kept, and behind them the smoke of cookfires.

**The briefing** `brief`
Captain. You are a conscript, and a wizard, so the Dominion has given you a commission. Do not mistake it for trust.

Prefect Sallow will read the Creed.

“One Brass, One Will. What we strike, we own. The orc is a weed in the Dominion’s garden, and a garden is not asked whether it wants weeding.”

Thank you, Prefect. At the whistle you go over the top and take their line. Anyone who turns back, the Prefect will deal with.

**(aside)** `aside`
Through a gap in the sandbags: orc soldiers behind their earthworks, in mail of good Tuskhold steel with bone and fur over it, the old way. Better steel than yours. One is mending a strap. One is eating an apple. One looks straight at you through the rain and doesn’t look away.

### redoubt — The Bone Redoubt

**The briefing** `brief`
You have their line, Captain. Now keep it. They will come back tonight; orcs always do, they are sentimental about mud.

The Prefect reminds you that a position given up is a crime against the Creed.

**(aside)** `aside`
After midnight. The rain has stopped. From the scrub to the east, horns, low and slow, answering each other.

### thornwood — The Thornwood

**(on arriving)** `enter`
The line broke, and the Dominion pushed on into the Hollin Scrub: birch and thorn and bracken, boar wallows, a hunters’ track kept clear by someone who loved it. The Tuskhold soldiers fall back through it, slowly, making you pay for every glade.

**The briefing** `brief`
Their rearguard is in the Thornwood, Captain: hunters with bows, a few spears. They are buying time. For what, the Prefect would like to know, and so would I.

Clear the glade.

### ford — The Greywater Ford

**The briefing** `brief`
The Greywater, Captain. Over that old bridge is the Hollin Salient: their farms, and beyond them Hollin Hold. Their soldiers have made a stand on the far bank.

You are wondering why the Dominion bothers. The witch-finders of Stillmark would burn every mage in this camp, and we would hang theirs, but for now we each have better things to do. The orcs are not human, Captain. The Prefect will tell you that is reason enough. The Dominion does not stop at rivers.

### holdings — The Smallholdings

**(on arriving)** `enter`
Over the river, the Hollin Holdings. Not great fields: small family holdings, a kitchen plot each, turnips and kale and beans on hazel poles, a pig pen, a well, washing on the line. The soldiers are spent. The people waiting for you on the road are pig-farmers with boar-spears.

**The briefing** `brief`
Farmers, Captain. Pig-farmers. Their soldiers have run out, so they send their grandmothers.

The Prefect’s instructions are these: the holdings are to be burnt and the herds destroyed. A hold that is hungry in spring opens its gates.

#### choice — The holdings

`text`
Your orders: burn the holdings, kill the pigs. A sow with eleven piglets watches you over her pen. On the washing line, a baby’s blanket.

- ▸ `burn-and-slaughter-as-ordered` 🔥 Burn and slaughter, as ordered
- ▸ `turn-the-pigs-loose-into` 🐖 Turn the pigs loose into the scrub and burn an empty barn for the Prefect’s smoke

### shrine — The Spiral Shrine

**The briefing** `brief`
Their priest has come down from the hold. Urzog, they call him: a Spirit-Speaker. He has gathered wardens at the spiral shrine on the rise.

Wizards break wizards, Captain. That is why the Dominion keeps us. Break him, and then pull that shrine down. The Prefect says a people who see their gods fall, fall after them.

**(aside)** `aside`
On the rise, an old orc in a ragged hooded robe, the dress of the Spirit-Speakers since before the holds had walls, a bone staff hung with feathers and beads. No college taught him: Spirit-Speakers learn at the knee of the one before, by word of mouth, and the orcs say the magic is the ancestors’, only lent. He isn’t shouting. He is talking quietly to the wardens beside him, and they are nodding.

### road — The Hollin Road

**The briefing** `brief`
The road to Hollin Hold is open, but for one thing: the Spirit-Speaker has drawn up the last of the hold’s wardens across it.

Bring me Urzog, in chains or otherwise. Then the hold will open, and you, Captain, can go home with a medal instead of in a box. The Prefect has already written your citation. He can as easily write something else.

**(aside)** `aside`
At the end of the road, the walls of Hollin Hold. On them, small figures. Children, watching.

## MISSIONS2

_Act II: the Stillmark war. Win the Dominion its ground on the Tusk March (the chains or spared endings; the Tuskholds aren't beaten, but the Dominion has its victory and a slice of the March) and it gets carried away._

### trucestone — The Truce-Stone

**(on arriving)** `enter`
The Dominion took a slice of the Tusk March and has been drunk on it since. Six months ago it signed a truce with Stillmark under the crossed hammers. Then Stillmark’s envoy sat through the Creed at the victory feast, and a Hale broadsheet called the March “a squabble over pigsties”. Now the Prefecture prints a broadsheet every morning: STILLMARK HARBOURS WITCHES, STILLMARK SHORTS OUR GRAIN, STILLMARK MOCKS THE CREED. The army turns west.

You know what Stillmark does to wizards. Everyone does. It shuts them away in warded gaols and calls it care.

**The briefing** `brief`
Captain. You are wondering why a nation of farmers who hate magic should worry a battle-mage. Here is why.

Stillmark keeps every wizard it catches in its gaols, and makes them work: staffs that silence a mage when they strike, bolts that unpick a ward, plate that magic slides off, and potions, which Stillmark is happy enough to drink. Wizards’ work, in the hands of people who would hang you.

Their wardens carry silence staffs. Do not let one touch you. The Prefect will read the Creed.

“One Brass, One Will. Stillmark broke faith with the Dominion the day it was born.”

The border patrol is at the truce-stone. Take it.

**(aside)** `aside`
On the road ahead, a squad in grey surcoats round a carved stone: the truce-stone, with both nations’ seals on it, the wax still bright. Their wardens carry quarterstaves of black wood bound in silver. Even from here you can feel them: a faint dullness in your magic, like a hand over a candle.

### sedgecombe — Sedgecombe Green

**The briefing** `brief`
Sedgecombe. A village on the Hale Road with a chapel and a green. Their captain has drawn up on the green: a gentleman of the Hale in warded plate. Your fire will slide off him, Captain; the wizards who made that armour made it well. Strike his wardens, and let your squad’s steel find the captain.

The Prefect wishes it known that the villagers are not to be harmed, as they will be Dominion subjects by spring. He is having a broadsheet printed to tell them so.

**(aside)** `aside`
The village is shuttered. On the green the captain is talking to his wardens, then he turns and raises a hand to you, almost courteously. By the crossroads, the witch-finders’ gallows, newer than anything else in Sedgecombe.

#### foes

`captain-isembard-thorne`
Captain Isembard Thorne

### witchroad — The Witch-Finders’ Road

**The briefing** `brief`
A column has left Hale by night, heading east for Stillwater, the gaol on the mere. Witch-finders, Captain, with a prison cart. Three wizards in it, in silver shackles. The Dominion has a use for wizards. Stop the column.

**(aside)** `aside`
Lanterns on the road, and a cart with a canvas hood. From inside it, someone humming, very quietly, the way you do to keep from screaming.

#### foes

`witch-finder-roderick-vane`
Witch-Finder Roderick Vane

### causeway — The Causeway

**(on arriving)** `enter`
Stillwater. A black mere, a stone causeway, and on the island the gaol: a grey curtain wall with silver in it, ward-stones at the corners humming in the dark. As you come close your magic goes heavy and slow, like wading. Behind the Dominion’s lines, a wagon of empty shackles has come up from the rear. Nobody will say who they’re for.

**The briefing** `brief`
Stillwater, Captain. Stillmark’s great gaol. Behind those walls, two hundred wizards, making silence staffs by the gross. Take the gate. The Prefect is most anxious that the prisoners be kept safe. They are Dominion property now.

**(aside)** `aside`
The causeway is narrow: three abreast. At the gate, crossbows. On the water, mist. Somewhere inside, a bell starts to ring.

#### foes

`sergeant-warden-margery-pike`
Sergeant-Warden Margery Pike

### yard — The Yard

**The briefing** `brief`
You hold the gate. In the yard, the Gaol-Master and the last of his wardens. Finish it, Captain. Then the Dominion has two hundred wizards, and you will have a promotion.

**(aside)** `aside`
The yard, worn into a ring by a hundred years of prisoners walking it. At every barred window, faces. The Gaol-Master stands in front of the chapel in plate that shines with runes, a ledger under his arm, as if he were going to take a register.

#### foes

`gaol-master-obed-ketch`
Gaol-Master Obed Ketch

## MISSIONS3

_Act III: the Greatspine. After Stillwater (New Chains or the Open Gaol: you're still the Dominion's), its hubris runs on._

### scree — The Scree

**(on arriving)** `enter`
The Greatspine. The Dominion’s maps show nothing south of the foothills but a row of little skulls. The Prefect had a broadsheet printed before the sortie left Varrow: THE GREATSPINE IS OURS. Four thousand men, mules, a battery of brass, and you.

The track climbs into snow. On the second day the scouts stop coming back.

**The briefing** `brief`
Captain. Something in the scree ahead has killed two scouting parties: the men say the rocks got up. Mountain goblins too, in the cracks.

The Prefect says the Dominion does not fear stones. Clear the scree.

**(aside)** `aside`
Loose stone, sliding under your boots. Then, ahead, a heap of it stands up, and keeps standing up, until it’s taller than a man. In the cracks either side, small yellow eyes.

### runestair — The Rune Stair

**The briefing** `brief`
A shelf of flat rock below the pass, swept clean. The engineers call it the Rune Stair, for the marks under the dust. More of those things are on it, and goblins.

The Prefect has been told the marks are dwarf-work, and traps. He says they are a primitive superstition. Lead the way, Captain. A wizard can feel such things, I am told.

**(aside)** `aside`
The dust on the shelf has been swept into little spirals. Under it, here and there, a carved line catches the light. Your magic pricks, faintly, like a limb waking up. Walk carefully: you’ll feel a rune-trap when you come within a couple of strides of it.

### ambush — The Deepgate Ambush

**(on arriving)** `enter`
The Deepgate Gorge. The track runs along the lip of a ravine so deep it’s dusk at the bottom at noon, the Spinewater a grey thread far below. The whole army is strung out along it, four thousand men in single file, the brass battery groaning on its mules.

The men have stopped singing.

**The briefing** `brief`
We are through the worst of it, Captain. Beyond this gorge the track drops to the Concord, and the Prefect will plant the hammers on its first canal.

Your squad has the rearguard of the vanguard. Keep the column moving.

**(aside)** `aside`
Dusk. The sun goes behind the peaks and the gorge goes blue. Then, all along the rocks above the track, small lanterns open, one after another, dozens of them, and under each one a pointed hood of grey or brown and a face as pale as a cave-fish, pink eyes narrowed against what’s left of the light. Among them, in a black hood stiffened into a tricorn, a jewel at the throat, one who gives the orders.

#### foes

`thane-warden-ostra-gloomhelm`
Thane-Warden Ostra Gloomhelm

### reckoning — The Prefect’s Reckoning

**(aside)** `aside`
The ledge, where the track drops south. Far below, through a gap in the cloud, a flat country of straight canals and smoke: the Concord. Between you and it, the Prefect, his brass-collared guards, and a Stillwater silence staff.

#### foes

`prefect-corvel-sallow`
Prefect Corvel Sallow

## QUAKE

_the quake: the deep dwarves' earthquake-trap takes the army (a scene that shakes the map, then the story)_

`the-thane-warden-is-down`
The Thane-Warden is down, and the deep dwarves melt back into the rock as fast as they came. The column starts moving again. Nobody cheers.

Then the ground hums.

`it-comes-up-through-your`
It comes up through your boots: a note too low to hear, and every rune on every rock along the gorge lights at once, a line of fire running the length of the ravine’s lip. The Prefect is shouting something.

The track goes.

`a-mile-of-it-all`
A mile of it, all at once, and four thousand men with it: the column, the mules, the brass battery, the standards, down into the dusk of the ravine. The noise goes on for a long time. Then it stops, and the Spinewater goes on, a grey thread far below, exactly as it did before.

`where-you-stood-the-lip`
Where you stood the lip held: a stretch of track no longer than a street, your squad on it, and a few dozen others. Among them, white with dust, the Prefect.

He looks at the ravine, and then at you.

“You led us onto that shelf. You said you could feel their traps. You walked us into this. This failure has a name, Captain, and it is going in my report.” He raises his hand to his guards. “Arrest the battle-mage.”

## AFTER

_what happened after each skirmish, from the other side (and the choice it asks of you)_

### overthetop — The Tuskhold line

`text`
The line is yours. In the last of the fighting a Tuskhold boy, no older than Pip, threw down his spear and ran, and Pip lowered his own and let him go.

The Prefect saw. He wants a name for his report.

- ▸ `give-him-pips-name` 📜 Give him Pip’s name
- ▸ `tell-him-you-called-the` 🙋 Tell him you called the halt

### redoubt — Dawn on the redoubt

`text`
They came, and they went back, carrying their wounded with them. In the mud by the earthworks Kit finds a letter on a fallen warrior, in the orcs’ angular hand. Dace can read a little orcish; his grandmother was from the border. “Dear Da,” it says. “The old sow had eleven. I named the smallest after you.”

The Prefect wants all enemy papers burned.

- ▸ `burn-it` 🔥 Burn it
- ▸ `keep-it-and-say-nothing` ✉ Keep it, and say nothing

### thornwood — What they were buying time for

`text`
Beyond the Thornwood the track is full of them: families, handcarts piled with bedding and pots, old orcs leaning on young ones, children driving pigs. The hunters held the glade so they could get away.

Malachar’s runner: “Cut them off. Fugitives become soldiers.”

- ▸ `cut-them-off-as-ordered` ⚔ Cut them off, as ordered
- ▸ `let-the-column-pass-and` 🚶 Let the column pass, and report the track was empty

### ford — On the bridge

`text`
The bridge is yours. Bridge-Warden Hrog lies on the far end with two of his soldiers, wounded. He is trying to tie a tourniquet with his teeth.

The Prefect: “No prisoners to feed. March them back for the work gangs.”

- ▸ `march-them-back-as-ordered` ⛓ March them back, as ordered
- ▸ `bind-their-wounds-and-let` 🩹 Bind their wounds and let them limp home

### holdings

#### text — Smoke over the holdings

`burnt`
The holdings burn all afternoon. You can see the smoke from Hollin’s walls; so can they. Nobody in your squad eats that night. In the ashes of a pen Pip, or whoever is in Pip’s place now, finds a child’s carved wooden boar.

`spared`
An empty barn makes a fine black smoke for the Prefect. The pigs are deep in the scrub by dusk, and the sow’s family will find her. The Prefect looks at the smoke, and then at you, for a long time.

### trucestone — The truce-stone

`text`
The patrol falls back on Sedgecombe, carrying their wounded and leaving a silence staff in the road. You pick it up: black wood, silver wire, and under the grip, scratched very small, initials and a date. Whoever made it signed it, the way a craftsman does.

The Prefect wants the truce-stone broken up and its pieces sent to Varrow for the broadsheets.

- ▸ `break-it-up-as-ordered` ⚒ Break it up, as ordered
- ▸ `leave-it-standing-in-the` 🪨 Leave it standing in the road

### sedgecombe — The shuttered cottage

`text`
Captain Thorne yields his sword on the green. Afterwards a woman comes out of a shuttered cottage with herbs under its eaves, and kneels in the road in front of you. Her daughter, Nettle, is eleven. Last week the girl’s fever lit the room. The witch-finders are due on Thursday.

The Prefect has heard. The Dominion drafts every mage it finds, he says, as it drafted you. She will make a fine battle-mage in ten years.

- ▸ `give-the-girl-to-the` 📜 Give the girl to the Prefect
- ▸ `hide-her-in-a-wagon` 🐖 Hide her in a wagon going back east, to Hollin: the orcs take in strays

### witchroad — The prison cart

`text`
The witch-finder lies in the road. In the cart, three wizards in silver shackles: an old man with burnt fingers, a woman who keeps her eyes shut, a boy younger than Pip was. The shackles hum. Your squad stands round, and nobody knows what to say.

The Prefect has the wagon of empty shackles brought up. “Dominion property. Change their irons for ours.”

- ▸ `change-their-irons-as-ordered` ⛓ Change their irons, as ordered
- ▸ `strike-off-the-shackles-and` 🔓 Strike off the shackles and point them at the woods

### causeway — The gate of Stillwater

`text`
The gate is yours. Sergeant-Warden Pike drinks the last of her potions and is still fighting when they drag her off the causeway. Over the arch, LET THE FLAME BE STILL. Under it, scratched small: “it isn’t”.

In the gatehouse, the gaol’s ledger: every prisoner, what they were taken for, and what they’ve made since. One name has made eleven hundred bolts.

### scree — The scree

`text`
The stonewake falls apart into scree again, and the goblins scatter into the cracks, screeching. In the rubble of the thing, a stone carved with a rune you don’t know, still faintly warm. Somebody made it get up.

The Prefect has the stone thrown down the slope, and the army marches on.

### runestair — A warning

`text`
At the bottom of the Rune Stair, a standing stone, cut with the same words in four languages, Dominion among them: TURN BACK. THE MOUNTAIN IS SPOKEN FOR. THIS IS THE ONLY WARNING.

The Prefect has his engineers chisel the Dominion line off it, and orders the army on through the Deepgate Gorge, “the quickest way down”.

- ▸ `say-nothing-orders-are-orders` 📜 Say nothing: orders are orders
- ▸ `tell-him-in-front-of` 🗣 Tell him, in front of his officers, that it’s a trap

### ambush — A captive

`text`
Among the fallen at the gorge’s edge, a young deep dwarf, a trap-warden by the runes on her gloves, her leg broken: a pointed hood of bright blue-green, the cloth mask pulled down off a face so pale it’s almost lilac, pink eyes screwed shut against the sky. Corra, she says her name is, and nothing else.

The Prefect wants her hanged from the nearest spire, as a lesson to the mountain.

- ▸ `let-the-prefect-have-his` ⚒ Let the Prefect have his lesson
- ▸ `splint-her-leg-and-let` 🩹 Splint her leg and let her crawl back into the dark

### shrine — The Spiral Shrine

`text`
The wardens carry Urzog off down the far side of the rise. He is alive; you saw him look back.

The shrine stands over you, a spiral cut deep in the stone. Bread on it. A lock of grey hair. A child’s carved boar. The Prefect’s orders were plain.

- ▸ `pull-it-down-as-ordered` ⚒ Pull it down, as ordered
- ▸ `leave-it-standing` 🌀 Leave it standing

## PREFECT_TAKES

_the Prefecture watches for softness: the second mercy you show costs you a conscript, taken "for re-education"_

`text`
The Prefect arrives at your fire with two of his brass-collared guards. “Captain. Your company shows a lack of zeal. It is not your fault, I am sure. It is bad influences.”

He takes {who}, for re-education. They don’t look back as they’re marched away. Nobody in the squad says anything until morning.

## ENDINGS

### turncoat — The Turned Coat

`text`
You walk down the road to Urzog, and you take off the brass. Behind you, after a long moment, your squad does the same, all who are left of them.

Hollin Hold opens its gate to you. You teach their young Spirit-Speakers what the Dominion taught you about war, and they teach you the names of the ancestors. The Prefecture prints your face on a poster with a price under it. The children of Hollin pin it to the pigsty door, for luck.

### truce — The Furrow Truce

`text`
You walk out under a green branch, alone, and you and Urzog sit on the verge of the Hollin Road and talk until dark. The Greywater becomes the border again. The Tuskholders bring their harvest in and drive their pigs home.

The Prefect has your commission torn up in front of the camp and sends you, under guard, to a garrison on the edge of the Greatspine, where the deep dwarves’ traps are the only enemy and nobody is ever relieved. Your squad salute you as you go. So, from the walls of Hollin Hold, does a child.

### spared — The Spirit-Speaker Goes Home

`text`
Urzog is on his knees on the road, his staff broken. You tell your squad to let him go. Nobody moves to stop him.

Hollin Hold doesn’t open that spring, nor the next. The Prefect writes you up for “softness” and moves you to the supply wagons. Your squad, all that’s left of it, ask to come with you.

### deepstair — The Deep Stair

`text`
The Prefect is down on the ledge, his staff broken. As you stand over him there’s a scrape of stone behind you: a door in the rock face that wasn’t there before, and in it a young deep dwarf on a crutch, her blue-green hood up. Corra. She doesn’t say anything; she just jerks her head at the dark.

The Deep Stair goes down inside the mountain for a day and a night, lit by blue lanterns, past halls the Dominion will never see. It comes out at dawn among vineyards above a straight canal, where a Concord magistrate in spectacles is waiting with a clipboard to ask your business, and nobody, for the first time in years, is wearing brass.

### concord — The Far Side

`text`
The Prefect is down on the ledge, his staff broken, and his guards have thrown theirs down. You take the track south.

It takes four days, roped together, down ice and scree, and not everyone you set out with reaches the bottom. But at the foot of the Greatspine the snow gives way to vineyards and a straight canal running, impossibly, uphill, and a Concord patrol in sensible coats takes your names, gives you soup, and asks, with great interest, about your magic.

### newchains — New Chains

`text`
The Prefect’s wagon of shackles is emptied into Stillwater’s cells. The ward-stones stay up; the Dominion has a use for them. By midsummer the Workhouse is turning out silence staffs again, stamped now with the crossed hammers, for the Dominion’s own witch-finders.

You are made a Battle-Mage of the Second Rank. On your first visit to the Workhouse an old man with burnt fingers looks up from his bench and doesn’t look away.

### opengaol — The Open Gaol

`text`
You break the ward-stones yourself, one by one; your magic comes back into your hands like blood into a numb arm. The cells are opened before the Prefect’s guards can reach them. Two hundred wizards walk out across the causeway in the dawn, and the Dominion, which needs every soldier it has to hold the Hale, can’t catch more than a handful.

The Prefect has you stripped of your rank in front of the army. Your squad are split up and sent to the Tusk March. Months later, a letter finds you, with no name on it: “Eleven hundred bolts. Not one more.”

### wardbreaker — The Wardbreaker

`text`
You don’t wait for the Prefect. You break the ward-stones, open the cells, and walk out at the head of two hundred wizards, with your squad round you and your brass in the mere. Stillmark and the Dominion both hunt you all the way west to the coast, and the Narrows, and the boats.

Albra takes them in, more or less. Wrenford grumbles and finds them rooms. In Hollowmere, they say, there’s a smith who makes silence staffs for nobody at all, and hangs one over his forge to remind him. The Dominion prints your face on a broadsheet. Stillmark prints it too. It’s the only thing they have ever agreed on.

### chains — Hammer of the March

`text`
You bring Urzog to Malachar in chains. Hollin Hold opens its gates a week later; the hungry ones always do. The Prefect reads the Creed from its walls.

You are given a brass medal with crossed hammers on it, a promotion, and a new squad, because hardly anyone in the old one will serve under you. The orcs of the Tusk March have a name for you now. Nobody will tell you what it means.

## showTab

_a small button to bring the camp back while you walk the March_

`the-front-lines-your-squad`
The Front Lines: your squad and your orders

## openCamp

`badly-wounded-sits-out-the`
🩹 Badly wounded: sits out the next skirmish

- ▸ `mend-armour` 🔨 Mend the {suit}

`choose-technique`
Choose a weapon technique

`techniques`
Techniques

`armour-broken`
{suit} broken: the armourer has his hands full till after the next skirmish

## onCamp

`fresh-off-the-wagons-from`
Fresh off the wagons from Varrow. Doesn’t know anyone’s name yet.

- ✦ `joins-the-squad` {pick} joins the squad.
- ✦ `learns-technique` {who} has learnt {tech}.
- ✦ `the-armourer-mends` The armourer hammers {who}’s armour straight. That’s his night gone.

**The Front Lines** `the-front-lines`
The Front Lines

**The Front Lines** `you-command-a-squad-of`
You command a squad of Dominion conscripts in skirmishes on the Tusk March. Each skirmish is fought where it happens, on the map: move, pick off the wheel, aim; your squad follows the AI and your orders (⚔ Advance, 🛡 Hold, ↩ Fall back, 🎯 Focus on your target), given each round.

A conscript who goes down may die, or be carried off badly wounded and miss the next skirmish. Survivors grow into Veterans, Elites and Champions. A night in camp after each skirmish heals everyone a good deal. 🏳 Withdraw pulls your side out of a fight that’s going badly: you lose the skirmish, but nobody else falls.

Armour takes a little off every blow, but any blow may break it. The camp’s armourer can mend one suit between skirmishes: choose whose.

The front pushes east: through the Mire, where the Tuskhold line is dug in, into the Hollin Scrub, where their soldiers fall back fighting, and on into the Hollin Holdings, their farms.

Your orders come from Battle-Mage Malachar and Prefect Sallow of the Brazen Creed. You can carry them out to the letter, or show the Tuskholders a little mercy. They notice. So does the Prefecture.

Win the Dominion its ground on the March and, emboldened by the victory and stung by a slight, it turns west on Stillmark (Act II). Stillmark hates magic, and arms its soldiers with what its gaoled wizards are made to craft: a warden’s silence staff Silences you when it lands (your spells may fail), enchanted bolts unpick your ward, a captain’s warded plate takes 40% off magic strikes, and they all drink potions when they’re hurt. Let your squad’s steel deal with the captains.

- ▸ `back-to-camp` Back to camp

## briefing

_a skirmish: briefing, (a choice), the fight, what came after_

**The ledge** `the-ledge`
The ledge

- ▸ `fight` ⚔ Fight
- ▸ `not-yet` Not yet
- ▸ `march-out` ⚔ March out
- ▸ `on` On
- ▸ `go-on` Go on

**Under a green branch** `under-a-green-branch`
Under a green branch

**Under a green branch** `before-you-can-form-up`
Before you can form up, Urzog walks down the road alone, a green branch held high. He stops twenty paces off.

"Captain. My people talk about you. You let a column of families through the Thornwood. You let our wounded go home. You left my shrine standing. I think you are not a hammer. So: we can talk, or we can do what your Prefect wants."

- ▸ `talk` 🌿 Talk
- ▸ `take-off-the-brass-and` 🪶 Take off the brass, and go over to him
- ▸ `do-what-malachar-wants` ⚔ Do what Malachar wants
- ▸ `understood` Understood
- ▸ `understood-2` ⚔ Understood
- ▸ `back-to-camp` Back to camp

## march

_squad and Tuskholders on the map, and the field battle_

- ✦ `urzog-furrowkeeper-steps-out-of` Urzog Furrowkeeper steps out of the rocks with his staff. “You let me go home. I came to see you home too.”
- ✦ `in-the-workhouse-the-prisoners` In the Workhouse the prisoners have heard what you did on the road. They turn their own staffs on the wardens.

`your-squad-forms-up-give`
Your squad forms up. 📣 Give them an order each round; tap anyone to see what they carry.

`the-front-lines`
⚔ The Front Lines

## afterFight

`is-carried-off-badly-wounded`
{c} is carried off, badly wounded

**You pull back / Driven back** `you-pull-back`
You pull back

**You pull back / Driven back** `driven-back`
Driven back

**You pull back / Driven back** `malachar-says-nothing-at-all`
{either}{lossNote}

Malachar says nothing at all, which is worse. You’ll go again when you’re ready.

- ↳ {either} `you-sound-the-withdrawal-and` You sound the withdrawal and your squad falls back over the March to the camp.
- ↳ {either} `your-squad-drags-you-back` {either} Your squad drags you back to the camp.
- ↳ {either} `the-mountain-holds` The mountain holds.
- ↳ {either} `stillmark-holds` Stillmark holds.
- ↳ {either} `the-tuskholders-hold` The Tuskholders hold.
- ▸ `to-the-camp` To the camp

`reported-by-you`
reported by you

- ▸ `onward` Onward

## prefectCalls

_once your mercy reaches 2, the Prefect comes for your most seasoned conscript_

- ▸ `to-the-camp` To the camp

## finalChoice

_Urzog beaten on the Hollin Road: what you do with him decides the ending_

**The Hollin Road** `the-hollin-road`
The Hollin Road

**The Hollin Road** `urzog-is-down-on-the`
Urzog is down on the road, his staff in two pieces. He looks up at you, then past you, at the walls of Hollin Hold.

"Well, Captain?"

- ▸ `take-him-to-malachar-in` ⛓ Take him to Malachar in chains
- ▸ `let-him-go-home` 🚶 Let him go home

## startAct2

_Act II: the Dominion turns west. The squad marches with you; the orcs are behind you, one way or another._

`hollin-hold-opened-its-gates`
Hollin Hold opened its gates to the Dominion, and the March up to the Greywater is Dominion land now. The Tuskholds are far from beaten (they have other holds and other hosts, and they’ll be back), but in Varrow the broadsheets call it the greatest victory in a hundred years.

`urzog-went-home-and-hollin`
Urzog went home, and Hollin Hold never opened, but the March up to the Greywater is Dominion land now. The Tuskholds are far from beaten, but the Prefect’s report calls it a famous victory; yours calls it something else, and nobody reads it.

**Westward** `westward`
Westward

**Westward** `the-dominion-is-drunk-on`
{was}

The Dominion is drunk on it. At the victory feast in Varrow, Stillmark’s envoy would not stand for the Creed, and left before the toasts; a week later a broadsheet in Hale called the Tusk March “a squabble over pigsties”. The Prefecture has taken it very personally. By midsummer the army that took the Tusk March is marching the other way, west, to the border of Stillmark, where they hate magic and keep every wizard they catch behind wards. Supply wagons, Captain, or not, every mage is needed. Your squad is still yours. Your orders come from the same tent.

- ▸ `march-west` March west

## finalChoice2

_the Gaol-Master beaten in the Yard: what you do with Stillwater's prisoners decides Act II's ending_

- ▸ `hand-them-to-the-prefect` ⛓ Hand them to the Prefect, as ordered
- ▸ `break-the-ward-stones-and` 🔓 Break the ward-stones and open the cells
- ▸ `lead-them-out-yourself-west` 🌊 Lead them out yourself, west to the sea and Albra

**Stillwater** `stillwater`
Stillwater

**Stillwater** `the-gaol-master-yields-his`
The Gaol-Master yields his keys and his ledger. In the Workhouse two hundred wizards have stopped work; the benches are covered in silver wire and black staves, and the alembics are still bubbling. They are watching you. You are a wizard in a brass collar, and they know exactly what that means.

Behind you, the Prefect’s guards bring up the wagon of shackles.

## startAct3

_Act III: the sortie into the Greatspine_

`stillwater-makes-silence-staffs-for`
Stillwater makes silence staffs for the Dominion now. The Prefect has a medal for it, and a taste for more.

`youre-stripped-of-your-rank`
You’re stripped of your rank, and your squad was to be split up; but the Prefect has thought of something better. “A battle-mage who knows so much about wards and traps,” he says, “is exactly what the Greatspine needs.”

**The Greatspine** `the-greatspine`
The Greatspine

**The Greatspine** `the-dominion-has-its-slice`
{was}

The Dominion has its slice of the Tusk March, and the Hale Road, and a war it can’t stop winning. So, says the Creed, it shall have the Concord too: the rich magiscience country south of the mountains, with its canals that run uphill. Nobody has ever marched an army through the deep dwarves’ Greatspine. The Prefect will lead the sortie himself, so the credit isn’t wasted on a general.

Your squad is still yours.

- ▸ `march-south` March south

## quake

**The Deepgate Gorge** `the-deepgate-gorge`
The Deepgate Gorge

- ▸ `stand-your-ground` ⚔ Stand your ground

## finalChoice3

_the Prefect beaten on the ledge: the way south, and what's left of the Dominion's report_

**The ledge** `the-ledge`
The ledge

**The ledge** `the-prefect-is-on-his`
The Prefect is on his knees, his Stillwater staff in two pieces, his report blowing away page by page over the ravine. His guards have thrown down their weapons.

“They will hear of this in Varrow,” he says. “Every word of it. Your name on every broadsheet.”

- ▸ `leave-him-to-the-mountain` 🚶 Leave him to the mountain, and go south
- ▸ `send-him-north-with-the` 🧭 Send him north with the survivors: let him tell Varrow

## endCampaign

- ▸ `go-on` Go on

## newCompanions

**joins you** `joins-you`
{rec} joins you

- ▸ `go-on` Go on

## offerSergeant

_whatever the ending, your best conscript may walk on with you as your sergeant (once)_

**Your sergeant** `your-sergeant`
Your sergeant

**Your sergeant** `finds-you-by-the-fire`
{c} finds you by the fire that night. “The squad’s talking, Captain. Wherever they send you next, they reckon you’ll want someone at your back who knows how you fight.” A shrug. “I said I’d ask.”

- ▸ `make-your-sergeant` Make {c} your sergeant
- ▸ `go-on` Go on
- ▸ `keep-them-with-the-squad` Keep them with the squad
